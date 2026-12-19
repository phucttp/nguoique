'use strict';

/* Auto-Camera cho phim `flow`: một máy liền, không cắt, không nhảy qua trục, không nghiêng khung.
   Mọi trận dùng chung, tự đọc từ dải mốc và điểm chạm. Kịch bản chỉ ghi tay `flow.views` cho một hai đòn đắt nhất.
   flow.auto = {lead}: đổi mức đón trước tối đa. Tắt: flow.auto = false. Phim ghi flow.depth = false (2D) cũng không dùng.
     lead  : đón trước hướng chạy, px
     push  : 0..1, nhích vào chậm và hạ máy trước đòn nặng hay lúc tụ lực
     sway  : thở nhẹ khi hai bên dò nhau
     kick  : giật theo đúng hướng đòn rồi nảy về, thay cho rung loạn */
const AutoCam = (() => {
  const LEAD = 90, CHARGE = ['kimQuang','tuDoc','docKhi'], SPRING = {k:1500, c:34}, PX = 137,   // PX: lực đẩy lò xo để máy lệch 1 px
    smooth = u => u*u*(3-2*u);
  const on = w => !!w.sc.flow && w.sc.flow.auto !== false && w.sc.flow.depth !== false;

  function mood(w) {
    if (w._mood?.step === w.step) return w._mood;
    const F = w.sc.flow, T = w._autoT ||= {a:Flow.track(F.a,k => k.x), b:Flow.track(F.b,k => k.x)}, t = w.t;
    const mid = q => { let s = 0, n = 0; for (let i = -6; i <= 6; i++) { const u = clamp(q+i*.06,0,w.sc.duration), k = 7-Math.abs(i); s += k*(T.a(u)+T.b(u))/2; n += k; } return s/n; };
    const v = (mid(t+.3)-mid(t-.1))/.4;                                   // px mỗi giây, đã mượt
    let push = 0;
    // nén căng thẳng: vào chậm nửa giây trước đòn có `zoom`, nhả nhanh sau khi chạm
    for (const c of F.contacts || []) if (c.zoom) { const d = t-c.t; push = Math.max(push,d < 0 ? smooth(clamp01(1+d/.55)) : smooth(clamp01(1-d/.35))); }
    for (const c of F.cues || []) if (CHARGE.includes(c.fx)) { const d = t-c.t; push = Math.max(push,.7*(d < 0 ? smooth(clamp01(1+d/.5)) : smooth(clamp01(1-d/.45)))); }
    const calm = clamp01(1-Math.abs(v)/260);
    return (w._mood = {step:w.step, lead:clamp(v*.14,-(F.auto?.lead ?? LEAD),F.auto?.lead ?? LEAD), push, sway:calm*Math.sin(t*1.5)*7, turn:clamp(v/900,-1,1)*.07+Math.sin(t*.55)*.025});
  }
  /* Đòn đắt nhất (`best` ở điểm chạm): máy tự vòng sang góc 3/4 thấp rồi trở về, một lần liền, không cắt (MQ-08).
     best: true dùng số mặc định, hoặc {yaw, pitch, zoom, in, hold, out} để chỉnh. Phim đã ghi `views` ở quãng đó thì theo `views`. */
  function best(w) {
    if (w._best) return w._best;
    const F = w.sc.flow, B = F.depth || {yaw:.3, pitch:.17};
    return (w._best = !on(w) || F.lens ? [] : (F.contacts || []).filter(c => c.best).map(c => {
      const o = {yaw:B.yaw+.52, pitch:.09, zoom:1.1, soft:true, in:.2, hold:.34, out:.48, ...(c.best === true ? {} : c.best)}, x = k => Flow.track(F[k],q => q.x)(c.t);
      return {...o, t0:c.t-o.in-.02, t1:c.t+o.hold+o.out, x:(x('a')+x('b'))/2};
    }).filter(c => !(F.views || []).some(v => v.t0 < c.t1 && v.t1 > c.t0)));
  }
  // đòn theo hướng nào thì máy giật theo hướng đó
  function kick(w,ang,force) { if (!on(w)) return; const q = w._kick ||= {x:0, y:0, vx:0, vy:0}; q.vx += Math.cos(ang)*force; q.vy += Math.sin(ang)*force; q.hit = w.step; }
  function shake(w) {
    const q = w._kick ||= {x:0, y:0, vx:0, vy:0};
    // Đang khựng thì máy đứng yên để mắt thấy cú dừng. Lực giật để dành, hết khựng mới bung (MQ-06).
    if (w.freeze > 0) { w.cam.x = q.x; w.cam.y = q.y; return; }
    // người hay côn nện sàn (không phải điểm chạm): giật dọc
    if (w.shake > (q.last || 0)+5 && q.hit !== w.step) q.vy += Math.min(w.shake,26)*34;
    q.last = w.shake;
    for (const [p,v] of [['x','vx'],['y','vy']]) { q[v] += (-SPRING.k*q[p]-SPRING.c*q[v])*DT; q[p] = clamp(q[p]+q[v]*DT,-46,46); }
    w.cam.x = q.x+w.cam.x*.12; w.cam.y = q.y+w.cam.y*.12;
  }
  /* tiền cảnh: thân tre mờ sát ống kính, lướt nhanh hơn hậu cảnh. Vào giữa khung thì mờ hẳn để không che đòn */
  function front(w,V) {
    if (Canh.la(w)) return;                                             // thân trúc lướt qua ống kính: chỉ hợp rừng trúc
    const D = -1150, GAP = 1650, i0 = Math.floor(w.cam.fx/GAP); ctx.save();
    for (let i = i0-2; i <= i0+3; i++) {
      const R = mulberry32(i*7919+11), p = V.at(i*GAP+R()*700,0,D), wd = (52+R()*34)*p.s, x = W/2+(p.x-w.cam.fx)*w.cam.zoom, side = Math.abs(x-W/2)/(W/2), a = .35*clamp01((side-.5)/.4);
      if (a <= 0 || side > 1.5) continue;
      ctx.globalAlpha = a*(1-V.e); const lean = (R()-.5)*160, g = ctx.createLinearGradient(p.x-wd,0,p.x+wd,0);
      g.addColorStop(0,'rgba(5,16,12,0)'); g.addColorStop(.32,'rgba(6,20,14,.95)'); g.addColorStop(.6,'rgba(12,34,23,.95)'); g.addColorStop(1,'rgba(5,16,12,0)');
      ctx.fillStyle = g; ctx.save(); ctx.transform(1,0,lean/2600,1,-lean/2600*V.g,0); ctx.fillRect(p.x-wd,V.g-2600,wd*2,4200); ctx.restore();
    }
    ctx.restore();
  }
  /* `flow.lens`: bảng máy quay theo giờ cho cả phim, [{t, yaw, pitch, zoom, focus}]. Một máy liền: các mốc nối bằng đường cong mượt, góc xoay không quá 1,1 rad nên không qua trục.
     focus 0 nhìn Xanh, 1 nhìn Đỏ, .5 ở giữa. zoom nhân thêm vào cỡ khung tự tính. */
  function lens(w,t) {
    const L = w.sc.flow.lens; if (!L) return null;
    const T = w._lens ||= Object.fromEntries(['yaw','pitch','zoom','focus'].map(k => [k,Flow.track(L,q => q[k])]));
    return {yaw:clamp(T.yaw(t),-1.1,1.1), pitch:T.pitch(t), zoom:T.zoom(t), focus:T.focus(t)};
  }
  return {on, lens, mood, kick, shake, front, best, PX};
})();
