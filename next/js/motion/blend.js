'use strict';

// Nối động tác cho luồng câu đòn: bước chân thay cho kéo lê, khớp không nhảy chỗ, thế thủ sẵn sàng.
// Phim cũ không đi qua đây. Khoảng cách px, thời gian tính bằng bước mô phỏng 1/60 giây.
const Blend = (() => {
  const STEP = {
    at: 46,          // thân lệch khỏi chân ghim quá mức này thì bước
    slack: 14,       // chân đã duỗi hết thì lệch chừng này cũng phải bước
    both: 120,       // chân kia đang bước mà lệch quá mức này thì bước luôn
    time: 9, fast: 6,
    lift: 34,
  };
  const JUMP = 95;        // khớp đổi vận tốc quá mức này trong một bước là nhảy chỗ
  const FADE = .74;       // phần lệch còn lại sau mỗi bước khi hòa dần
  const BEND = .2;        // độ gập gối, khuỷu đổi tối đa mỗi bước
  const READY = {pelvisH:-24, lean:.1, fFx:24, fBx:-26};
  const CLOSE = {from:500, to:350, ahead:12, pose:{hFx:66,hFy:6,hBx:40,hBy:72,wAng:-1.3}};
  const SLIDES = new Set(['knifeSlipIn','skidStop','floatBack','slideLow','sweep','spinSweep']);
  const FEET = ['footF','footB'], ENDS = ['footF','footB','handF','handB'];

  const on = w => !!w.sc.board?.cues && w.sc.board.flow !== false;

  // Thế thủ hạ trọng tâm. Động tác nào kết thúc ở "idle" cũng về thế này.
  function ready(I,a,w) {
    if (a.stance !== 'stand' || a.phys) return I;
    for (const k in READY) I[k] += READY[k];
    // Đối thủ vào sát thì dựng côn lên trước ngực, không để côn nằm ngang xuyên người.
    if (a.weapon === 'staff') {
      const gap = Math.min(...w.actors.filter(o => o !== a).map(o => Math.abs(o.x-a.x)));
      const rush = Math.min(0,gap-(a._gap ?? gap))*CLOSE.ahead;       // đối thủ lao vào thì dựng côn từ trước
      a._gap = gap;
      const k = clamp01((CLOSE.from-gap-rush)/(CLOSE.from-CLOSE.to));
      for (const q in CLOSE.pose) I[q] = lerp(I[q],CLOSE.pose[q],k);
    }
    return I;
  }

  // Động tác mới cắt ngang một vòng lộn: đưa góc về vòng gần nhất để không quay ngược.
  function begin(a) {
    if (a.motion === a._blendMotion) return;
    a._blendMotion = a.motion;
    const s = a.sp.rot;
    s.x -= Math.round(s.x/TAU)*TAU;
  }

  function airborne(a) {
    const m = a.motion, d = m?.def;
    return a.stance !== 'stand' || a.yOff < -6 || !!a.phys || Math.abs(a.pose.rot) > .25 || m?.type === 'jump' || m?.type === 'dash' ||
      !!(d && (d.pathFollow || d.vault || /Knockback|airKnock|kipUp|roll|flip/i.test(d.key))) || !!(m?.partner || m?.throwPartner);
  }

  function feet(w,pinned) {
    for (const a of w.actors) {
      if (!a.J) continue;
      const L = a._steps || (a._steps = {footF:{pin:null,n:0}, footB:{pin:null,n:0}});
      const free = airborne(a), slide = !!a.slideV || SLIDES.has(a.motion?.def?.key);
      for (const k of FEET) {
        const F = L[k], O = L[k === 'footF' ? 'footB' : 'footF'], foot = {...a.J[k]};
        if (free || pinned.has(a.id+':'+k)) { F.pin = null; F.n = 0; continue; }
        const down = foot.y >= a.ground-5;
        if (F.n) {                                              // đang bước: đáp vào chỗ tư thế cần
          const u = ++F.t/F.n, e = Ease.easeInOutCubic(clamp01(u));
          reachTo(a,k,{x:lerp(F.from,foot.x,e), y:Math.min(foot.y, a.ground-2-F.lift*Math.sin(Math.PI*clamp01(u)))});
          if (u >= 1) { F.n = 0; F.pin = down ? a.J[k].x : null; }
          continue;
        }
        if (!down) { F.pin = null; continue; }                   // tư thế tự nhấc chân
        if (F.pin == null) { F.pin = foot.x; continue; }
        const pull = foot.x-F.pin;
        if (slide) {                                            // trượt có chủ ý: chân đi theo thân, có độ trễ
          F.pin += clamp(pull,-Math.max(3,Math.abs(pull)*.35),Math.max(3,Math.abs(pull)*.35));
          reachTo(a,k,{x:F.pin,y:foot.y});
          continue;
        }
        const far = Math.hypot(F.pin-a.J.pelvis.x,foot.y-a.J.pelvis.y) > (DIM.thigh+DIM.shin)*.99;
        const due = Math.abs(pull) > STEP.at || far && Math.abs(pull) > STEP.slack;
        if (due && (!O.n || far || Math.abs(pull) > STEP.both)) {
          F.from = F.pin; F.t = 0; F.n = Math.abs(pull) > 90 ? STEP.fast : STEP.time;
          F.lift = STEP.lift*clamp(Math.abs(pull)/70,.5,1.4);
        }
        reachTo(a,k,{x:F.pin,y:foot.y});
      }
    }
  }

  // Gối và khuỷu đi qua trục chi khi đổi bên gập. Đầu chi nhảy chỗ thì giữ đà cũ rồi hòa dần về tư thế.
  function settle(w,pinned) {
    for (const a of w.actors) {
      if (!a.J) continue;
      const J = a.J, S = a._settle || (a._settle = {}), fixed = a._steps || {};
      for (const k of ENDS) {
        const s = S[k] || (S[k] = {ox:0,oy:0}), [root,mid] = LIMB_CHAIN[k];
        const x = J[k].x-J.pelvis.x, y = J[k].y-J.pelvis.y;       // theo hông, để dời gốc không bị tính là nhảy
        const held = pinned.has(a.id+':'+k) || fixed[k] && (fixed[k].pin != null || fixed[k].n);
        if (held) s.ox = s.oy = 0;
        else if (s.x != null) {
          s.ox *= FADE; s.oy *= FADE;
          const nx = s.x+s.vx, ny = s.y+s.vy;
          if (Math.hypot(x+s.ox-nx,y+s.oy-ny) > JUMP) { s.ox = nx-x; s.oy = ny-y; }
          if (Math.abs(s.ox)+Math.abs(s.oy) > 1)
            reachTo(a,k,{x:J[k].x+s.ox, y:Math.min(J[k].y+s.oy, k.startsWith('foot') && Math.abs(a.pose.rot) < .25 ? a.ground-2 : Infinity)});
        }
        const ex = J[k].x-J.pelvis.x, ey = J[k].y-J.pelvis.y;
        s.vx = s.x == null ? 0 : (ex-s.x)*.8; s.vy = s.y == null ? 0 : (ey-s.y)*.8;
        s.x = ex; s.y = ey;
        // Độ gập có dấu: khoảng cách khớp giữa tới trục gốc–ngọn.
        const R = J[root], E = J[k], M = J[mid], dx = E.x-R.x, dy = E.y-R.y, len = Math.hypot(dx,dy);
        if (len < 20) continue;
        const ux = dx/len, uy = dy/len, h = (M.x-R.x)*-uy+(M.y-R.y)*ux, along = (M.x-R.x)*ux+(M.y-R.y)*uy;
        const side = Math.sign(h) || 1;
        if (s.bend == null) s.bend = side;
        s.bend += clamp(side-s.bend,-BEND,BEND);
        if (Math.abs(s.bend-side) > .01) {
          const g = Math.abs(h)*s.bend;
          J[mid] = {x:R.x+ux*along-uy*g, y:R.y+uy*along+ux*g};
        }
        if (J[k].y > a.ground-2) reachTo(a,k,{x:J[k].x,y:a.ground-2});
      }
    }
  }
  return {on, ready, begin, feet, settle, STEP};
})();
