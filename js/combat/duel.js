'use strict';
/* ================= combat/duel.js — NHỊP ĐẤU TAY ĐÔI (học từ video mẫu Supreme Duelist) =================
   Bật bằng `pace: 'duel'` ở đầu kịch bản (combat v2). Phần lõi nằm rải rác (đánh dấu "duel" trong code):
     vfx.impact (khựng ≤2 frame, flash nhỏ), timeline (huỷ đòn nối combo ở 45%, ra đòn ×1.2, nhịp crossOver),
     physics (bị đánh bay → lộn lại đáp bằng chân; quật / `down` → nằm 0.22s rồi tự lăn dậy), camera khung rộng.
   File này thêm các NHỊP mới cho exchange (dùng được cả khi không bật duel):
     { do:'sceneCut', variant:'dusk'|'night'|'mist'|'day', seed }  cắt sang khu khác của bối cảnh (bố cục mới + tông màu), chớp trắng
     { do:'throwBlade', hit:'chest', strength, react, range, speed } phóng luân/phi tiêu bay vòng (boomerang), va chạm v2 thật
     { do:'airDash', speed, lift }                                   phụt phản lực lướt về phía đối thủ (trên không / bật lên từ đất)
   Mọi nhịp ghi vào beatLog như nhịp thường. */

/* ---------- 1. CẮT CẢNH: sang khu khác của rừng ---------- */
const SCENE_TINT = {
  day:   null,
  dusk:  { op: 'multiply', col: 'rgba(255,170,120,0.55)', add: 'rgba(255,120,60,0.10)' },
  night: { op: 'multiply', col: 'rgba(80,100,170,0.75)', add: 'rgba(120,160,255,0.06)' },
  mist:  { op: 'screen', col: 'rgba(190,215,225,0.22)', add: null },
};
function sceneCut(w, beat) {
  const old = w.scene;
  w.scene = new Scene({ ...w.sc, scene: beat.scene || w.sc.scene, sceneSeed: beat.seed ?? ((old && old.seed) || 4242) + 977 });
  w.scene.tint = SCENE_TINT[beat.variant] || null;
  const mid = w.actors.reduce((s, a) => s + a.x, 0) / w.actors.length, dx = W / 2 - mid;   // 2 người về giữa khung mới (giữ khoảng cách + vận tốc)
  for (const a of w.actors) { shiftActor(a, dx); if (a.hist) a.hist.length = 0; if (a.wtr) a.wtr.length = 0; if (a.prevJ) for (const k in a.prevJ) { const p = a.prevJ[k]; if (p && p.x != null && k !== 'wDir' && k !== 'wDirB') p.x += dx; } }
  for (const p of w.particles) if (p.x != null) p.x += dx;
  for (const b of (w.blades || [])) b.x += dx;
  w.cam.fx = W / 2; w.cam.fxv = 0; w._cutFrame = w.frame;            // đánh dấu frame cắt (test không tính là giật)
  if (!beat.quiet) w.flash = Math.max(w.flash, 1.2);                     // cắt thường: chớp nhẹ (chuyến đi dùng đẩy khung)
  w.sfx && w.sfx('dash', w.actors[0], 1);
}
function drawSceneTint(w) {                                              // gọi sau drawSceneBack (trong camera)
  const T = w.scene && w.scene.tint; if (!T) return;
  ctx.save(); ctx.globalCompositeOperation = T.op; ctx.fillStyle = T.col; ctx.fillRect(-3000, -3000, 8000, 8000);
  if (T.add) { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = T.add; ctx.fillRect(-3000, -3000, 8000, 8000); }
  ctx.restore();
}

/* ---------- 2. LUÂN / PHI TIÊU BAY VÒNG ---------- */
function throwBlade(w, me, other, beat) {
  const dir = Math.sign(other.x - me.x) || Math.sign(me.fx) || 1, d = MOVES.bladeThrow;
  me.fTarget = me.fx = dir;
  me.motion = { type: 'move', def: d, start: w.t, dur: d.dur, fx: me.x, tx: me.x + (d.root ? d.root.dx * dir : 0), fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'bladeThrow' } };
  (w.bladeQ || (w.bladeQ = [])).push({ at: w.t + d.dur * 0.42, me, other, beat, dir });
}
function spawnBlade(w, q) {
  const { me, other, beat, dir } = q, h = me.J ? me.J.handF : { x: me.x + dir * 80, y: me.ground - 300 };
  const ty = other.J ? (beat.hit === 'legs' ? other.J.kneeF.y : beat.hit === 'face' ? other.J.head.y : other.J.neck.y + 60) : h.y;
  const sp = beat.speed ?? 1500, dist = Math.abs(other.x - h.x) || 1, T = dist / sp;
  (w.blades || (w.blades = [])).push({ x: h.x, y: h.y, vx: dir * sp, vy: (ty - h.y) / T, owner: me, tgt: other, beat, life: 0, ret: false, range: beat.range ?? Math.max(dist + 260, 520), x0: h.x, rot: 0, hit: false, trail: [] });
  w.sfx && w.sfx('slash', me, 0.8);
}
function updateBlades(w) {
  for (const q of (w.bladeQ || []).splice(0)) { if (w.t >= q.at) spawnBlade(w, q); else w.bladeQ.push(q); }
  const keep = [];
  for (const b of (w.blades || [])) {
    b.life += DT; b.rot += 28 * DT;
    b.trail.push({ x: b.x, y: b.y }); if (b.trail.length > 9) b.trail.shift();
    if (!b.ret) {
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (Math.abs(b.x - b.x0) > b.range || b.life > 1.6) { b.ret = true; b.vy = 0; }
    } else {                                                            // bay vòng về tay chủ
      const h = b.owner.J ? b.owner.J.handF : { x: b.owner.x, y: b.owner.ground - 300 };
      const dx = h.x - b.x, dy = h.y - b.y, L = Math.hypot(dx, dy) || 1, sp = 1700;
      b.vx += (dx / L * sp - b.vx) * 0.12; b.vy += (dy / L * sp - b.vy) * 0.12;
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (L < 60 || b.life > 3.5) continue;                             // bắt lại
    }
    if (!b.hit && !b.ret && b.tgt.J) {                                  // va chạm v2: tay đang thủ chắn trước, rồi mới tới thân
      const T = b.tgt, dot = { A: { x: b.x - b.vx * DT, y: b.y - b.vy * DT }, B: { x: b.x, y: b.y }, r: 22, part: 'blade' };
      const guard = isGuarding(T);
      const gC = guard ? closestContact([dot], getCapsules(T, ['foreArmF', 'foreArmB', 'upperArmF', 'upperArmB'])) : null;
      const bC = closestContact([dot], getCapsules(T, ['head', 'torso', 'thighF', 'thighB', 'shinF', 'shinB']));
      if (gC && gC.d <= 0) {
        b.hit = true; b.ret = true; b.vx = -b.vx * 0.6; b.vy = -500;
        w.applyHit({ attacker: b.owner, target: T, region: b.beat.hit || 'chest', strength: b.beat.strength || 'medium', P: IMPACT_PRESET.light, blockFx: true, point: gC.q, result: 'block', part: gC.cap.part });
      } else if (bC && bC.d <= 0) {
        b.hit = true; b.ret = true;
        const region = regionOf(T, bC.cap, bC.q);
        w.applyHit({ attacker: b.owner, target: T, region, strength: b.beat.strength || 'medium', P: IMPACT_PRESET[b.beat.strength || 'medium'], react: b.beat.react, geo: true, point: bC.q, part: bC.cap.part, limb: 'blade', strike: 'blade',
                     vel: { x: b.vx, y: b.vy }, vs: Math.hypot(b.vx, b.vy) * 0.5, physics: b.beat.physics, recover: b.beat.recover, force: b.beat.force, big: b.beat.big, down: b.beat.down });
      }
    }
    keep.push(b);
  }
  w.blades = keep;
}
function drawBlades(w) {
  for (const b of (w.blades || [])) {
    const col = b.owner.color || '#ffb347';
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 1; i < b.trail.length; i++) {                          // vệt bay
      const A = b.trail[i - 1], B = b.trail[i]; ctx.globalAlpha = (i / b.trail.length) * 0.6;
      ctx.strokeStyle = col; ctx.lineWidth = 6 + 18 * (i / b.trail.length);
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
    ctx.restore();
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.rot);
    ctx.shadowColor = col; ctx.shadowBlur = 18;
    for (let k = 0; k < 4; k++) {                                       // 4 lưỡi cong
      ctx.rotate(Math.PI / 2); ctx.fillStyle = k % 2 ? '#f6d36b' : '#ffe9a8';
      ctx.beginPath(); ctx.moveTo(6, -5); ctx.quadraticCurveTo(34, -20, 40, 6); ctx.quadraticCurveTo(26, -2, 6, 5); ctx.closePath(); ctx.fill();
    }
    ctx.shadowBlur = 0; ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.arc(0, 0, 8, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

/* ---------- 3. LƯỚT PHẢN LỰC ---------- */
function airDash(w, me, other, beat) {
  const dir = Math.sign(other.x - me.x) || Math.sign(me.fx) || 1, P = profOf(w, beat.physics);
  const sp = beat.speed ?? 1350, lift = beat.lift ?? (isAir(me) ? 250 : 750);
  me.upper = null; me.stance = 'stand'; me.fTarget = me.fx = dir;
  const old = me.phys;
  me.phys = { air: true, ctrl: true, vx: dir * sp, vy: -lift + (old && old.air ? Math.min(0, old.vy) * 0.3 : 0), w: 0, ang: 0, bounces: 0, P, recover: false, rest: 0, jetUntil: w.t + (beat.time ?? 0.35) };
  me.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: me.x, tx: me.x, fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'airJump' } };
  physLog(w, me, 'airDash', { vx: Math.round(me.phys.vx), vy: Math.round(me.phys.vy) });
  w.sfx && w.sfx('dash', me, 1);
}
function jetFx(w) {                                                      // lửa phản lực ở bàn chân khi đang lướt
  for (const a of w.actors) {
    const ph = a.phys; if (!ph || !ph.jetUntil || w.t > ph.jetUntil || !a.J) continue;
    const back = Math.atan2(-ph.vy, -ph.vx);
    for (const f of ['footF', 'footB']) w.burst(a.J[f].x, a.J[f].y, back, 0.5, 2, ['#ffffff', '#7fe3ff', a.color], 500, 1100, 0.22, 7, 0, 0.9);
    if (w.step % 3 === 0) bolt(w, a.J.footF.x, a.J.footF.y, back + (w.rng() - 0.5) * 0.6, 140 + w.rng() * 80, w.rng() < 0.5 ? '#ffffff' : (a.color || '#7fe3ff'));   // tia điện bám giày
  }
}


/* ---------- 4. QUAY PHIM TỰ ĐỘNG (duel) ----------
   Học từ video mẫu: cái cuốn là CAMERA ĐỔI ĐIỂM NHÌN LIÊN TỤC + SỨC NẶNG đòn văng xa.
   - FOLLOW: cú văng mạnh → camera lia theo NGƯỜI BỊ VĂNG (zoom gần, nghiêng theo hướng bay, bám cả độ cao) tới khi đáp; rồi CẮT sang khung mới.
   - CLOSE: đòn lớn (tụ lực / lao người / xoay) → cận người ra đòn lúc lấy đà.
   - COMPOSE: khi đánh áp sát, cứ ~1.4s đổi bố cục (tâm lệch trái/phải, độ nghiêng, độ rộng) — không giữ 1 khung lâu.
   w.shot = { mode, a (nhân vật), until, rot, z } ; w.shotLog ghi lại để test / xem lại. */
const CLOSEUP_MOVES = new Set(['chargedPunch', 'supermanPunch', 'meteorKick', 'tornadoKick', 'kick540', 'dropkick', 'flyingKick', 'flyingKnee', 'uppercutPunch', 'axeKick', 'spinHeelKick']);
const COMPOSE = [{ ox: -150, rot: 0.035, zk: 1.0 }, { ox: 130, rot: -0.03, zk: 0.9 }, { ox: -60, rot: 0, zk: 1.12 }, { ox: 170, rot: 0.045, zk: 0.95 }, { ox: 0, rot: -0.04, zk: 1.05 }];
function setShot(w, shot) {
  if (w.sc.pace !== 'duel') return;
  w.shot = { t0: w.t, ...shot };
  (w.shotLog || (w.shotLog = [])).push({ t: +w.t.toFixed(2), mode: shot.mode, a: shot.a ? shot.a.id : null });
}
function duelShot(w, base) {
  const S = w.shot, G = w.sc.ground;
  if (S && w.t < S.until) {
    const a = S.a;
    if (S.mode === 'follow' && a) {                                     // theo người bị văng: 0.25s đầu CẬN điểm va chạm, rồi lia theo (dẫn trước, bám độ cao)
      const vx = a.phys ? a.phys.vx : 0, h = -(a.yOff || 0);
      const o = w.actors.find(q => q !== a), sep = o ? Math.abs(o.x - a.x) : 0;
      if (w.t - S.t0 < 0.25 && S.hit) return { x: S.hit.x, y: S.hit.y - G + 120, z: 1.02, rot: S.rot * 1.5, cut: S.cutIn && w.t - S.t0 < DT * 1.5 };
      const z = clamp(S.z ?? (sep > 700 ? 0.6 : 0.72), 0.45, 0.9);
      return { x: a.x + clamp(vx * 0.18, -260, 260), y: -h * 0.75, z, rot: S.rot ?? 0, cut: !S.hit && S.cutIn && w.t - S.t0 < DT * 1.5 };
    }
    if (S.mode === 'hold') return { x: S.x, y: 0, z: S.z ?? base.z, rot: S.rot ?? 0 };                               // GIỮ KHUNG (người văng vụt ra khỏi khung)
    if (S.mode === 'wide') return { x: base.x, y: -120, z: clamp(base.z * 0.72, 0.45, 0.6), rot: 0 };                 // GÓC RỘNG: toàn cảnh + không gian
    if (S.mode === 'high') return { x: base.x, y: -420, z: clamp(base.z * 0.7, 0.45, 0.58), rot: S.rot ?? 0.02, sy: 0.82, cut: w.t - S.t0 < DT * 1.5 };   // GÓC CAO: nhìn xuống
    if (S.mode === 'close' && a) return { x: a.x + (Math.sign(a.fx) || 1) * 90, y: -170, z: 0.98, rot: S.rot ?? 0, cut: S.cutIn && w.t - S.t0 < DT * 1.5 };
  }
  if (S && w.t >= S.until) {                                            // hết pha → cắt sang bố cục mới
    w.shot = null; w.compI = (w.compI || 0) + 1; w.compT = w.t; w.cutNext = S.mode === 'follow';
  }
  const blade = (w.blades || []).find(q => !q.ret);                   // có vật bay → bám theo nó
  if (blade) return { x: (blade.x + blade.owner.x) / 2, y: blade.y - G + 200, z: clamp(base.z * 0.9, 0.45, 0.8), rot: Math.sign(blade.vx) * 0.04 };
  const len = SHOTS[(w.compI || 0) % SHOTS.length].len;
  if (w.compT == null || w.t - w.compT > len) { w.compI = (w.compI || 0) + 1; w.compT = w.t; w.cutNext = w.cutNext || ((w.compI % 3) === 0); }
  const C = SHOTS[(w.compI || 0) % SHOTS.length], u = clamp((w.t - w.compT) / C.len, 0, 1);
  const att = w.lastActor && w.actors.includes(w.lastActor) ? w.lastActor : w.actors[0], def = w.actors.find(q => q !== att) || att;
  const subj = C.subj === 'att' ? att : C.subj === 'def' ? def : null;
  const sx = subj ? subj.x + (Math.sign((subj === att ? def : att).x - subj.x) || 1) * 110 : base.x - (C.ox || 0) / Math.max(base.z, 0.45) * 0.5;
  const out = { x: sx, y: (C.y0 ?? 0) + ((C.y1 ?? C.y0 ?? 0) - (C.y0 ?? 0)) * u, z: clamp(subj ? C.z : base.z * C.zk, 0.45, 1.0), rot: C.rot, sy: C.sy || 1 };
  if (w.cutNext) { out.cut = true; w.cutNext = false; }
  return out;
}
/* DANH SÁCH CẢNH QUAY luân phiên (học mau3): đổi CHỦ THỂ (người ra đòn ↔ người chịu đòn), cỡ cảnh (cận ↔ xa), độ cao góc máy (thấp nhìn lên ↔ cao nhìn xuống), camera nâng/hạ.
   subj: 'att' người vừa ra đòn · 'def' người kia · null = 2 người. y: tâm dọc (âm = nâng khung lên, dương = hạ thấp) · sy > 1 góc thấp, < 1 góc cao. len: giây. */
const SHOTS = [
  { subj: 'att', z: 0.95, y0: -120, rot: -0.03, sy: 1.06, len: 1.0 },            // cận người ra đòn, hơi thấp nhìn lên
  { subj: null, zk: 0.95, ox: -120, y0: 0, rot: 0.02, len: 1.1 },                 // trung cảnh 2 người
  { subj: 'def', z: 0.92, y0: -140, rot: 0.04, len: 0.9 },                        // cận người chịu đòn
  { subj: null, zk: 0.9, ox: 140, y0: -60, rot: -0.02, sy: 1.08, len: 1.0 },      // GÓC THẤP nhìn lên (giữ đầu trong khung)
  { subj: 'att', z: 0.85, y0: -260, y1: -60, rot: 0.03, len: 1.2 },               // camera HẠ dần theo người ra đòn
  { subj: null, zk: 0.84, ox: 0, y0: -260, rot: 0.02, sy: 0.88, len: 1.0 },       // GÓC CAO nhìn xuống
  { subj: 'def', z: 0.9, y0: -40, y1: -240, rot: -0.04, len: 1.1 },               // camera NÂNG dần theo người kia
];

/* VFX năng lượng ở điểm va chạm (đòn nặng / chiêu): tia toả + tàn lửa + vòng màu người đánh */
function energyBurst(w, x, y, color, k = 1) {
  const R = w.rng;
  w.particles.push({ type: 'rays', x, y, n: Math.round(10 * k), seed: (R() * 1e9) | 0, life: 0.2 * k, max: 0.2 * k, color });
  w.ring(x, y, '#ffffff', 1300 * k, 0.16, 5);                              // 1 vòng mảnh, nhanh (bớt quầng to)
  for (let i = 0; i < 18 * k; i++) { const an = R() * TAU, v = 400 + R() * 1300;
    w.particles.push({ type: 'ember', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 300, life: 0.5, max: 0.5, r: 6 + R() * 7, g: 1200 }); }
  w.sfx && w.sfx('hit', w.actors[0], 1.2);
}
/* tín hiệu: cú văng (physics.launchPhys) + đòn lớn (World.fire) */
function duelOnLaunch(w, T, S) {
  if (w.sc.pace !== 'duel' || S < 650) return;
  const heavy = S > 900, hp = T.J ? { x: T.J.neck.x, y: T.J.neck.y + 40 } : { x: T.x, y: w.sc.ground - 300 };
  if (w.shot && w.shot.mode === 'close' && w.focus) w.shot = null;          // chiêu đặc biệt vừa bung → nhường cho pha theo
  setShot(w, { mode: 'follow', a: T, until: w.t + (heavy ? 1.6 : 1.1), rot: (T.phys && T.phys.vx > 0 ? 1 : -1) * (heavy ? 0.07 : 0.045), cutIn: true, hit: hp });
  energyBurst(w, hp.x, hp.y, (T.phys && T.phys.by && w.byId[T.phys.by]) ? w.byId[T.phys.by].color : '#ffffff', heavy ? 1.25 : 0.85);
  w.freeze = Math.max(w.freeze, heavy ? 4 : 3);                          // SỨC NẶNG: cú văng mạnh khựng 3–4 frame + rung + giật camera
  w.shake = Math.max(w.shake, heavy ? 30 : 20); w.punch = Math.max(w.punch, heavy ? 0.07 : 0.045);
}
function duelOnLand(w, a) {                                              // người đang được theo đã đáp → kết thúc pha theo sau 0.25s
  if (w.shot && w.shot.mode === 'follow' && w.shot.a === a) w.shot.until = Math.min(w.shot.until, w.t + 0.25);
}
function duelOnFire(w, ev, a) {
  if (a && ev.target && w.sc.pace === 'duel') w.lastActor = a;             // chủ thể cho camera luân phiên
  if (w.sc.pace === 'duel' && ev.cam && a) {                            // BIÊN KỊCH chỉ định góc: cam:'wide'|'high'|'close'|'follow' (+ camFor giây)
    setShot(w, { mode: ev.cam, a, until: w.t + (ev.camFor ?? Math.max(0.6, ev.duration || 0.8)), rot: ev.cam === 'close' ? (Math.sign(a.fx) || 1) * -0.04 : 0.02, cutIn: true });
    if (!ev.special) return;
  }
  if (duelSpecial(w, ev, a)) return;
  if (w.sc.pace !== 'duel' || !a || !CLOSEUP_MOVES.has(ev.action)) return;
  if (w.shot && w.shot.mode === 'follow' && w.t < w.shot.until) return;  // đang theo cú văng: không cắt ngang
  setShot(w, { mode: 'close', a, until: w.t + Math.min(0.4, (ev.duration || 0.5) * 0.45), rot: (Math.sign(a.fx) || 1) * -0.03 });
}


/* ---------- 5. CHIÊU ĐẶC BIỆT: KHOẢNH KHẮC DỪNG TẬP TRUNG ----------
   Sự kiện / nhịp có `special: true` (bật duel):
   1) LẤY ĐÀ: thời gian chậm 0.3× tới sát lúc chạm, camera CẬN + nghiêng vào người ra chiêu,
      nền tối đi (chỉ nhân vật sáng), tia tập trung kiểu anime toả quanh, vòng năng lượng hút vào người.
   2) BUNG: đòn được đánh dấu `big` → khựng dài, flash lớn, sóng xung kích sàn + vòng sáng; camera theo người bị văng. */
function duelSpecial(w, ev, a) {
  if (w.sc.pace !== 'duel' || !ev.special || !a) return false;
  const hp = typeof impactFrac === 'function' ? clamp(impactFrac(ev.action), 0.2, 0.9) : 0.5;
  const wind = Math.max(0.14, hp * (ev.duration || 0.6) - 0.04);        // thời gian MÔ PHỎNG tới sát lúc chạm
  ev.big = true;
  w.focus = { a, t0: w.t, until: w.t + wind, color: a.color || '#ffffff' };
  w.slowLeft = Math.round(wind / DT); w.slowScale = 0.3; w.slowAcc = 0;
  setShot(w, { mode: 'close', a, until: w.t + wind + 0.05, rot: (Math.sign(a.fx) || 1) * -0.06, cutIn: true });
  w.sfx && w.sfx('dash', a, 1);
  (w.shotLog || (w.shotLog = [])).push({ t: +w.t.toFixed(2), mode: 'special', a: a.id, move: ev.action });
  return true;
}
function focusK(w) {                                                     // 0..1: mức "dừng tập trung" (vào nhanh, ra mềm)
  const F = w.focus; if (!F) return 0;
  if (w.t <= F.until) return clamp((w.t - F.t0) / 0.05, 0, 1);
  const k = 1 - (w.t - F.until) / 0.18; if (k <= 0) { w.focus = null; return 0; } return k;
}
function focusFx(w) {                                                    // mỗi bước: vòng năng lượng hút vào người ra chiêu
  const F = w.focus; if (!F || w.t > F.until || !F.a.J) return;
  if (w.step % 3 === 0) w.particles.push({ type: 'ring', x: F.a.J.pelvis.x, y: F.a.J.pelvis.y - 60, r: 340, vr: -1300, life: 0.22, max: 0.22, color: F.color, lw: 7 });
  const R = w.rng, an = R() * TAU, L = 380 + R() * 200, p = F.a.J.neck;
  w.particles.push({ type: 'spark', x: p.x + Math.cos(an) * L, y: p.y + Math.sin(an) * L, vx: -Math.cos(an) * 2200, vy: -Math.sin(an) * 2200, life: 0.16, max: 0.16, color: R() < 0.5 ? '#ffffff' : F.color, w: 5, g: 0, drag: 1 });
}
function drawFocus(w) {                                                  // gọi trước khi vẽ nhân vật (trong camera)
  const k = focusK(w); if (k <= 0) return;
  const F = w.focus, a = F.a, c = a.J ? a.J.neck : { x: a.x, y: w.sc.ground - 300 };
  ctx.save();
  ctx.fillStyle = `rgba(0,0,8,${0.62 * k})`; ctx.fillRect(-3000, -3000, 8000, 8000);           // nền tối: chỉ nhân vật sáng
  const R = mulberry32((w.frame / 2 | 0) * 7919 + 13);                                       // tia tập trung (đổi mỗi 2 frame)
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 46; i++) {
    const an = R() * TAU, r0 = 260 + R() * 220, r1 = 1500 + R() * 900, wd = (4 + R() * 14) * k;
    const nx = -Math.sin(an), ny = Math.cos(an);
    ctx.fillStyle = i % 4 ? `rgba(255,255,255,${0.18 * k})` : rgba(a.rgb || [255, 255, 255], 0.3 * k);
    ctx.beginPath(); ctx.moveTo(c.x + Math.cos(an) * r0, c.y + Math.sin(an) * r0);
    ctx.lineTo(c.x + Math.cos(an) * r1 + nx * wd, c.y + Math.sin(an) * r1 + ny * wd); ctx.lineTo(c.x + Math.cos(an) * r1 - nx * wd, c.y + Math.sin(an) * r1 - ny * wd);
    ctx.closePath(); ctx.fill();
  }
  const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 420);                            // hào quang sau lưng
  g.addColorStop(0, rgba(a.rgb || [255, 255, 255], 0.45 * k)); g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, 420, 0, TAU); ctx.fill();
  ctx.restore();
}
function duelBigImpact(w, x, y, color) {                                  // cú chạm của chiêu đặc biệt / big
  if (w.sc.pace !== 'duel') return;
  w.particles.push({ type: 'shock', x, y: w.sc.ground, r: 30, vr: 2200, life: 0.45, max: 0.45, color: '#ffffff' });
  w.ring(x, y, color || '#ffffff', 2400, 0.4, 16); w.ring(x, y, '#ffffff', 1500, 0.3, 9);
  w.flash = Math.max(w.flash, 1.6);
  if (w.scene && w.scene.bump) w.scene.bump(x, y, 2.2);
}


/* ---------- 6. HIỆU ỨNG ĐÒN ĐÁNH (duel) ----------
   Vệt vung: dải lưỡi liềm DÀY từ khuỷu/gối tới mũi tay/chân khi vung nhanh (màu nhân vật, mép trắng).
   Va chạm phân cấp: nhẹ → vừa → nặng → đặc biệt (khói, cầu nổ, tia điện, mảnh vỡ, vệt cắt cong theo hướng đòn). */
const SMEAR_LIMBS = [['handF', 'elbowF'], ['handB', 'elbowB'], ['footF', 'kneeF'], ['footB', 'kneeB']];
function smearTrack(w) {
  for (const a of w.actors) {
    if (!a.J) continue;
    const H = a.smear || (a.smear = []);
    H.push(SMEAR_LIMBS.map(([t, m]) => ({ t: { x: a.J[t].x, y: a.J[t].y }, m: { x: (a.J[t].x * 2 + a.J[m].x) / 3, y: (a.J[t].y * 2 + a.J[m].y) / 3 } })));
    if (H.length > 7) H.shift();
  }
}
function drawSmears(w) {
  if (w.sc.pace !== 'duel') return;
  for (const a of w.actors) {
    const H = a.smear; if (!H || H.length < 3) continue;
    const col = a.color || '#ffffff';
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let L = 0; L < SMEAR_LIMBS.length; L++) {
      const n = H.length, sp = Math.hypot(H[n - 1][L].t.x - H[n - 2][L].t.x, H[n - 1][L].t.y - H[n - 2][L].t.y);
      if (sp < 22) continue;
      const k = Math.min(1, (sp - 22) / 30);
      ctx.shadowColor = col; ctx.shadowBlur = 22 * k; ctx.fillStyle = col;
      for (let i = 1; i < n; i++) {
        const A = H[i - 1][L], B = H[i][L], age = i / n;
        ctx.globalAlpha = age * age * 0.7 * k;
        ctx.beginPath(); ctx.moveTo(A.t.x, A.t.y); ctx.lineTo(B.t.x, B.t.y); ctx.lineTo(B.m.x, B.m.y); ctx.lineTo(A.m.x, A.m.y); ctx.closePath(); ctx.fill();
      }
      ctx.shadowBlur = 0; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round';
      for (let i = 1; i < n; i++) {
        const A = H[i - 1][L].t, B = H[i][L].t, age = i / n;
        ctx.globalAlpha = age * 0.9 * k; ctx.lineWidth = 2 + 8 * age * k;
        ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      }
    }
    ctx.restore();
  }
}
function bolt(w, x, y, an, L, color) {                                   // tia điện zigzag
  const R = w.rng, pts = [[x, y]]; let px = x, py = y;
  for (let i = 1; i <= 7; i++) { const u = i / 7; px = x + Math.cos(an) * L * u + (R() - 0.5) * 60; py = y + Math.sin(an) * L * u + (R() - 0.5) * 60; pts.push([px, py]); }
  w.particles.push({ type: 'bolt', pts, life: 0.14, max: 0.14, color });
}
/* gọi sau mỗi cú TRÚNG (main.applyHit) — p: điểm chạm, dir: hướng lực (+1/-1), vel: vận tốc chi đánh */
function scratches(w, x, y, ang, spread, n, L, cols, wd = 4) {
  const R = w.rng;
  for (let i = 0; i < n; i++) {
    const a = ang + (R() - 0.5) * spread, lf = 0.07 + R() * 0.08;
    w.particles.push({ type: 'scratch', x, y, ang: a, L: L * (0.5 + R() * 0.8), w: wd * (0.5 + R()), life: lf, max: lf, color: cols[(R() * cols.length) | 0] });
  }
}
function duelHitFx(w, h, p, A, T, strength, dir) {
  if (w.sc.pace !== 'duel') return;
  const R = w.rng, col = A.color || '#ffffff', lv = h.big ? 3 : strength === 'heavy' ? 2 : strength === 'medium' ? 1 : 0;
  const vel = h.vel && Math.hypot(h.vel.x, h.vel.y) > 50 ? h.vel : { x: dir * 1000, y: -150 }, va = Math.atan2(vel.y, vel.x);
  const W3 = ['#ffffff', '#fff6c8', '#ffe27a'];
  // 1) NÉT CÀO: chùm chính theo hướng lực + vài nét toả mọi phía — sắc, tắt sau 2–4 frame
  scratches(w, p.x, p.y, va, 1.5, 10 + 6 * lv, 150 + 50 * lv, W3, 3 + lv);
  scratches(w, p.x, p.y, 0, TAU, 4 + 3 * lv, 90 + 30 * lv, ['#ffffff', col], 2.5);
  // 2) tia lửa mảnh theo hướng đòn
  w.burst(p.x, p.y, va, 0.7, 6 + 6 * lv, W3, 900, 1700 + 400 * lv, 0.22, 3, 1800, 0.9);
  if (lv >= 1 && p.y > w.sc.ground - 260) w.dust(T, 0.5 + 0.3 * lv);
  if (lv >= 2) {                                                         // nặng: thêm vệt cắt + bụi/mảnh vỡ sát đất + ít khói
    w.particles.push({ type: 'cut', x: p.x, y: p.y, ang: va, L: 220 + 60 * lv, life: 0.16, max: 0.16, color: col });
    if (p.y > w.sc.ground - 300) for (let i = 0; i < 4 * lv; i++) { const an = -Math.PI / 2 + (R() - 0.5) * 2.2, v = 500 + R() * 800;
      w.particles.push({ type: 'debris', x: p.x, y: w.sc.ground - 8, vx: Math.cos(an) * v + dir * 200, vy: Math.sin(an) * v, rot: R() * TAU, vr: (R() - 0.5) * 20, s: 5 + R() * 8, life: 0.8, max: 0.8 }); }
    for (let i = 0; i < 3; i++) { const an = va + Math.PI + (R() - 0.5) * 1.6, v = 120 + R() * 200;
      w.particles.push({ type: 'smoke', x: p.x, y: p.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v, r: 16, gr: 110, a: 0.22, life: 0.45, max: 0.45, color: '#9aa3b8' }); }
  }
  if (lv >= 3) {                                                         // chiêu đặc biệt: nổ + tia điện
    w.particles.push({ type: 'boom', x: p.x, y: p.y, r: 20, R: 200, life: 0.18, max: 0.18, color: col });
    for (let i = 0; i < 4; i++) bolt(w, p.x, p.y, va + (R() - 0.5) * 2.2, 200 + R() * 200, i % 2 ? '#ffffff' : col);
    scratches(w, p.x, p.y, 0, TAU, 18, 320, ['#ffffff', col], 5);
    w.sfx && w.sfx('fall', A, 1);
  }
}
function duelBlockFx(w, p, A, T) {                                       // đỡ đòn: mưa tia lửa + vòng chắn
  if (w.sc.pace !== 'duel') return;
  const dir = Math.sign(T.x - A.x) || 1;
  w.burst(p.x, p.y, dir > 0 ? Math.PI : 0, 1.6, 22, ['#ffffff', '#ffe27a', T.color || '#ffffff'], 500, 1500, 0.32, 4, 2000, 0.93);
  w.ring(p.x, p.y, T.color || '#ffffff', 1100, 0.2, 8);
}


/* ---------- 7. TOÀN THÂN RA CHIÊU (duel) — kiểu kiếm hiệp, không "giữ thế" kiểu karate ----------
   Học mau3: ra đòn là CẢ NGƯỜI lao theo — thân đổ hẳn, hông hạ, chân sau duỗi thành đường chéo dài, tay kia vung ngược,
   chạm xong người còn TRÔI theo quán tính rồi mới thu. Áp lên MỌI đòn (keyframe + mocap) quanh thời điểm chạm:
   env: 0 → tăng dần (dồn lực) → 1 lúc chạm → giữ/vượt đà → về 0 sau ~0.45 thời lượng. */
const _commitCache = {};
function commitInfo(key, d, M) {
  if (_commitCache[key] !== undefined) return _commitCache[key];
  let hp = null, limb = null;
  if (M && M.tr && M.tr.meta && M.tr.meta.hit != null) { hp = M.tr.meta.hit / M.tr.meta.duration; limb = M.tr.meta.limb || 'footF'; }
  else if (d && d.cues) { const c = d.cues.find(q => q.main && (q.do === 'strike' || q.do === 'punch' || q.do === 'kick')); if (c) hp = c.t; }
  if (hp != null && !limb && typeof getAttackSpec === 'function') { const S = getAttackSpec(key); limb = S ? S.limb : 'handF'; }
  return (_commitCache[key] = hp == null ? null : { hp, foot: /^foot|^knee/.test(limb || '') });
}
function duelCommit(a, w, m, p, P) {
  if (!w.sc || w.sc.pace !== 'duel' || !m.ev || !m.ev.target || (a.phys && a.phys.air)) return;
  const d = m.def; if (!d || d.guard) return;
  const M = d.mocap, key = M ? (m.ev.src || d.key) : d.key;
  const C = commitInfo(key, d, M); if (!C) return;
  const pp = M ? (M.from + p * (M.to - M.from)) / (M.tr.meta.duration || 1) : p;    // mocap: tiến độ theo clip gốc
  const hp = C.hp;
  const env = pp < hp ? Math.pow(clamp((pp - (hp - 0.35)) / 0.35, 0, 1), 1.6)      // dồn lực
                      : 1 - Math.pow(clamp((pp - hp - 0.08) / 0.4, 0, 1), 1.3);     // chạm → vượt đà → thu
  if (env <= 0.001) return;
  if (!C.foot) {                                                         // đòn TAY: đổ cả thân theo nắm đấm
    P.lean += 0.38 * env; P.pelvisH -= 30 * env; P.headTilt = (P.headTilt || 0) + 0.12 * env;
    P.fFx += 28 * env; P.fBx -= 62 * env; P.fBy = Math.min(P.fBy || 0, -12 * env * env);   // chân sau duỗi dài, gót nhấc
    P.hBx -= 55 * env; P.hBy += 18 * env;                               // tay kia vung ngược giữ đà
  } else {                                                               // đòn CHÂN: thân ngả đối trọng, tay quăng mở, chân trụ khuỵu
    P.lean -= 0.2 * env; P.pelvisH -= 18 * env;
    P.hFx -= 45 * env; P.hFy -= 25 * env; P.hBx += 35 * env; P.hBy -= 30 * env;
  }
}


/* ---------- 8. THẾ ĐỨNG + PHẢN ỨNG TRÚNG ĐÒN (duel, học mau3) ----------
   Thế: mỗi phong cách 3 thế, nhân vật TỰ ĐỔI THẾ sau mỗi pha / mỗi ~2s đứng; nhún nhẹ (lò xo tư thế làm chuyển mượt).
     kungfu (Xanh mau3): chân dang rộng, gối khuỵu sâu, thân đổ trước, tay trước duỗi xoè, tay sau giơ cao ra sau.
     brawler: thấp, thân lao tới, nắm đấm cao / tay sau cong chờ.
     blade (Cam mau3): đứng cao hông lệch, 2 tay dang ngang.
   Gán bằng actor.style ('kungfu' | 'brawler' | 'blade'); mặc định Đỏ = brawler, Xanh = kungfu. */
const DUEL_STANCES = {
  kungfu: [
    { pelvisH: 178, lean: 0.36, headTilt: 0.08, hFx: 150, hFy: -12, hBx: -70, hBy: -95, fFx: 132, fBx: -142 },   // hạc: tay trước xoè, tay sau giơ cao
    { pelvisH: 165, lean: 0.48, headTilt: 0.12, hFx: 122, hFy: 42, hBx: 58, hBy: 18, fFx: 150, fBx: -122 },       // rắn: thấp, 2 tay chụm trước
    { pelvisH: 212, lean: 0.16, headTilt: 0.0, hFx: 104, hFy: -44, hBx: 42, hBy: -64, fFx: 72, fBx: -74, bounce: 12 },   // nhảy chờ
  ],
  brawler: [
    { pelvisH: 190, lean: 0.3, headTilt: 0.12, hFx: 112, hFy: -22, hBx: 72, hBy: 2, fFx: 112, fBx: -122 },
    { pelvisH: 198, lean: 0.06, headTilt: 0.16, hFx: 132, hFy: 8, hBx: -42, hBy: 28, fFx: 122, fBx: -132 },       // nghiêng sườn, tay sau cong chờ
    { pelvisH: 170, lean: 0.52, headTilt: 0.2, hFx: 72, hFy: 58, hBx: 30, hBy: 70, fFx: 122, fBx: -152 },         // khuỵu lao
  ],
  blade: [
    { pelvisH: 214, lean: 0.08, headTilt: 0.0, hFx: 130, hFy: 30, hBx: -110, hBy: 20, fFx: 96, fBx: -92 },
    { pelvisH: 196, lean: 0.22, headTilt: 0.06, hFx: 150, hFy: -30, hBx: -60, hBy: -40, fFx: 120, fBx: -110 },
    { pelvisH: 186, lean: 0.34, headTilt: 0.1, hFx: 90, hFy: 70, hBx: -130, hBy: 60, fFx: 130, fBx: -130 },
  ],
};
function duelStance(a, t) {
  const L = DUEL_STANCES[a.duelStyle] || DUEL_STANCES.brawler, S = L[(a.stanceI || 0) % L.length];
  const bo = Math.abs(Math.sin(t * TAU * 1.5 + a.phase)), sw = Math.sin(t * TAU * 0.7 + a.phase);
  return { pelvisH: S.pelvisH + bo * (S.bounce || 7), lean: S.lean + sw * 0.03, headTilt: S.headTilt,
           hFx: S.hFx + sw * 8, hFy: S.hFy - bo * 5, hBx: S.hBx - sw * 6, hBy: S.hBy - bo * 4, fFx: S.fFx + sw * 5, fBx: S.fBx + sw * 5, fFy: 0, fBy: 0 };
}
function stanceTick(w) {                                                 // đổi thế: sau mỗi pha (vừa hết động tác) hoặc đứng ≥2s
  for (const a of w.actors) {
    if (!a.duelStyle) continue;
    const busy = !!a.motion;
    if (a._busy && !busy) { a._shift = (a._shift || 0) + 1; if (a._shift % 2 === 0) { a.stanceI = (a.stanceI || 0) + 1; } a._idleT = w.t; }
    if (!busy && a._idleT != null && w.t - a._idleT > 2) { a.stanceI = (a.stanceI || 0) + 1; a._idleT = w.t; }
    a._busy = busy;
    if (a.slideV) {                                                        // trượt lùi sau cú trúng (không văng)
      if (!a.phys) shiftActor(a, a.slideV * DT);
      a.slideV *= 0.86; if (Math.abs(a.slideV) < 30) a.slideV = 0;
      if (w.step % 3 === 0 && Math.abs(a.slideV) > 200) w.dust(a, 0.35);
    }
  }
}
const REACT_STYLE = { headSnap: 'face', faceHitHeavy: 'face', chestRecoil: 'chest', chestKnockback: 'chest', hitBody: 'gut', stomachHeavy: 'gut', legBuckle: 'legs', sideStagger: 'side' };
function duelReact(a, w, m, p, P) {                                       // phóng đại phản ứng trúng đòn: cả người gập / ưỡn theo vùng trúng
  if (!w.sc || w.sc.pace !== 'duel' || !m.def) return;
  const kind = REACT_STYLE[m.def.key]; if (!kind) return;
  const env = p < 0.18 ? Math.pow(p / 0.18, 0.6) : 1 - Math.pow(clamp((p - 0.3) / 0.7, 0, 1), 1.4);
  if (env <= 0) return;
  if (kind === 'face') { P.lean -= 0.5 * env; P.headTilt = (P.headTilt || 0) - 0.6 * env; P.hFy -= 95 * env; P.hBy -= 80 * env; P.hFx -= 40 * env; P.pelvisH -= 12 * env; P.fFx += 30 * env; }
  else if (kind === 'chest') { P.lean -= 0.35 * env; P.headTilt = (P.headTilt || 0) + 0.25 * env; P.hFx -= 60 * env; P.hBx -= 70 * env; P.hFy -= 30 * env; P.pelvisH -= 15 * env; }
  else if (kind === 'gut') { P.lean += 0.8 * env; P.headTilt = (P.headTilt || 0) + 0.55 * env; P.pelvisH -= 55 * env; P.hFx = lerp(P.hFx, 35, env); P.hFy = lerp(P.hFy, 120, env); P.hBx = lerp(P.hBx, 20, env); P.hBy = lerp(P.hBy, 125, env); P.fFx -= 25 * env; }
  else if (kind === 'legs') { P.pelvisH -= 75 * env; P.lean += 0.28 * env; P.fFx += 45 * env; P.fFy = Math.min(P.fFy || 0, -45 * env); P.hFy -= 40 * env; }
  else if (kind === 'side') { P.lean -= 0.3 * env; P.headTilt = (P.headTilt || 0) - 0.35 * env; P.hFy -= 60 * env; P.fBx -= 40 * env; }
}
function duelHitPush(w, T, A, strength) {                                 // trúng mà không văng → trượt lùi có bụi
  if (w.sc.pace !== 'duel' || T.phys) return;
  const dir = Math.sign(T.x - A.x) || 1;
  T.slideV = dir * (strength === 'heavy' ? 900 : strength === 'medium' ? 620 : 380);
}


/* ---------- 9. CHUYỂN CẢNH QUA CẢNH TRUNG GIAN (open: true) ----------
   Đòn có `exit: 'dusk'` văng người → mở chuyến đi:
   A) người bị văng bay khỏi khu (cách tâm > 700px) → vào BỤI TRE DÀY (cảnh trung gian) + thân tre lớn quét qua ống kính.
      Toạ độ 2 người + camera cùng dời → mắt không thấy giật. Camera theo người bị văng.
   Nhịp `chase`: người kia bật nhảy phản lực đuổi theo (đáp cách đối thủ ~240px) — CHỈ khi cả 2 cùng ở bụi tre:
   B) 2 người gần nhau (< 500px), cùng đứng đất → quét sang KHU ĐÍCH (sceneCut variant). */
function recenterAll(w, dx) {
  for (const a of w.actors) { shiftActor(a, dx); if (a.prevJ) for (const k in a.prevJ) { const p = a.prevJ[k]; if (p && p.x != null && k !== 'wDir' && k !== 'wDirB') p.x += dx; } if (a.smear) for (const fr of a.smear) for (const L of fr) { L.t.x += dx; L.m.x += dx; } }
  for (const p of w.particles) if (p.x != null) p.x += dx;
  for (const b of (w.blades || [])) { b.x += dx; b.x0 += dx; for (const q of b.trail) q.x += dx; }
  w.cam.fx += dx; w._cutFrame = w.frame;
}
function duelStartTravel(w, T, to) {
  if (!w.sc.open || w.travel) return;
  w.travel = { to, who: T, phase: 'go', t0: w.t };
  if (T.phys && Math.abs(T.phys.vx) < 1500) T.phys.vx = (Math.sign(T.phys.vx) || 1) * 1500;   // đủ lực bay vụt khỏi khung
  if (T.phys) T.phys.airRec = null;                                     // bay thẳng ra (không lộn lại giữa khung)
  setShot(w, { mode: 'hold', x: w.cam.fx, z: w.cam.fz, until: w.t + 2.5, rot: 0 });   // camera GIỮ YÊN: người bị văng vụt ra khỏi khung
}
function screenX(w, x) { return W / 2 + (x - w.cam.fx) * w.cam.zoom; }
function wipe(w, dir, dur = 0.65) { w.wipe = { t0: w.t, dir: dir || 1, dur }; w.sfx && w.sfx('dash', w.actors[0], 1); }
/* CHUYỂN CẢNH ĐẨY KHUNG: chụp khung cũ → khung cũ trượt ra theo hướng bay, khung mới trượt vào từ phía kia (2 khung NỐI LIỀN),
   chỗ nối là dải thân tre lớn + vệt gió (như camera lia vụt qua rừng). Chạy theo frame video (không theo đồng hồ mô phỏng). */
let _snapCv = null;
function transitionFrame(w) {
  if (w._snapReq) {                                                     // chụp khung cũ (đã vẽ xong, trước khi đổi cảnh)
    if (!_snapCv) { _snapCv = document.createElement('canvas'); _snapCv.width = W; _snapCv.height = H; }
    _snapCv.getContext('2d').drawImage(cv, 0, 0); w._snapReq = false; w._snapDone = true;
  }
  const Tr = w.trans; if (!Tr || !_snapCv) return;
  const k = (w.frame - Tr.f0) / Tr.dur; if (k >= 1) { w.trans = null; return; }
  const e = k < 0 ? 0 : 1 - Math.pow(1 - k, 2.2), dir = Tr.dir, off = -dir * e * W;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(_snapCv, off, 0);                                        // khung cũ trượt ra
  const seam = dir > 0 ? W + off : off;                                  // mép nối giữa 2 khung
  const R = mulberry32(911);
  for (let i = 0; i < 6; i++) {                                          // dải thân tre lớn che chỗ nối
    const wd = 70 + R() * 110, x = seam + (R() - 0.5) * 260;
    ctx.globalAlpha = 0.95; ctx.fillStyle = i % 2 ? '#081a10' : '#0f2c1b'; ctx.fillRect(x - wd / 2, 0, wd, H);
    ctx.fillStyle = 'rgba(170,230,190,.12)'; ctx.fillRect(x - wd * 0.3, 0, wd * 0.08, H);
  }
  ctx.globalCompositeOperation = 'lighter';                              // vệt gió (motion blur) qua chỗ nối
  for (let i = 0; i < 26; i++) {
    const y = R() * H, L = 200 + R() * 500;
    ctx.globalAlpha = 0.25 * (1 - k); ctx.fillStyle = '#ffffff'; ctx.fillRect(seam - dir * L * 0.5 - L / 2, y, L, 2 + R() * 3);
  }
  ctx.restore();
}
function startTransition(w, dir, frames = 36) { w.trans = { f0: w.frame, dir: dir || 1, dur: frames }; w.sfx && w.sfx('dash', w.actors[0], 1.2); }
function travelTick(w) {
  const V = w.travel; if (!V) return;
  const T = V.who, o = w.actors.find(q => q !== T);
  const sx = screenX(w, T.x);
  if (V.phase === 'go' && (sx < -40 || sx > W + 40 || w.t - V.t0 > 2.2)) {   // A: văng RA KHỎI KHUNG → chụp khung cũ
    V.dir = Math.sign(T.phys ? T.phys.vx : sx - W / 2) || 1;
    w._snapReq = true; w._snapDone = false; V.phase = 'snap'; V.ts = w.frame;
    (w.shotLog || (w.shotLog = [])).push({ t: +w.t.toFixed(2), mode: 'travel-exit', a: T.id });
  } else if (V.phase === 'snap' && (w._snapDone || w.frame - V.ts > 2)) {   // đã chụp (hoặc không có hình: test headless) → đổi sang BỤI TRE + đẩy khung
    recenterAll(w, W / 2 - T.x);
    w.scene = new Scene({ ...w.sc, sceneSeed: ((w.scene && w.scene.seed) || 4242) + 331, dense: true });
    w.scene.tint = { op: 'multiply', col: 'rgba(70,120,80,0.72)', add: null };
    w.cam.fx = T.x - V.dir * 260; w.cam.fxv = 0;                         // người bị văng vào từ phía khung mới → camera lia theo (nối quỹ đạo)
    if (T.phys && T.phys.air) T.phys.airRec = w.t - 0.3;                 // trong bụi tre: lộn lại, đáp chân
    w.slowLeft = Math.round(0.12 / DT); w.slowScale = 0.25; w.slowAcc = 0;   // KHOẢNH KHẮC CHẬM: xem được 2 khung nối nhau
    startTransition(w, V.dir, 38);
    setShot(w, { mode: 'follow', a: T, until: w.t + 1.4, rot: V.dir * 0.05 });
    V.phase = 'mid'; V.tm = w.t;
    (w.shotLog || (w.shotLog = [])).push({ t: +w.t.toFixed(2), mode: 'travel-mid', a: T.id });
  } else if (V.phase === 'mid' && o && Math.abs(o.x - T.x) < 500 && !isAir(o) && !isAir(T) && w.t - V.tm > 0.5) {   // B: cả 2 đã tới → khu đích
    w._snapReq = true; V.phase = 'snap2'; V.ts = w.frame; w._snapDone = false;
  } else if (V.phase === 'snap2' && (w._snapDone || w.frame - V.ts > 2)) {
    sceneCut(w, { variant: V.to, quiet: true });
    startTransition(w, V.dir, 34);
    w.slowLeft = Math.round(0.08 / DT); w.slowScale = 0.3; w.slowAcc = 0;      // chậm nhẹ khi vào khu mới
    setShot(w, { mode: 'high', a: T, until: w.t + 1.0, rot: 0.02 });         // góc cao toàn cảnh: "đọc" bối cảnh mới
    (w.shotLog || (w.shotLog = [])).push({ t: +w.t.toFixed(2), mode: 'travel-arrive', to: V.to });
    w.travel = null;
  }
}
/* dời gốc thế giới: camera trôi xa tâm → dời mọi thứ (cả bối cảnh, quấn vòng) → toạ độ luôn quanh khung, rừng vô tận */
function floatingOrigin(w) {
  if (!w.sc.open || w.travel && /^snap/.test(w.travel.phase)) return;   // đang chụp khung cũ: không dời
  const dx = W / 2 - w.cam.fx; if (Math.abs(dx) < 700) return;
  recenterAll(w, dx); if (w.scene && w.scene.shift) w.scene.shift(dx);
  if (w.shot && w.shot.x != null) w.shot.x += dx;
}
/* duel: bị quăng nằm xuống (không qua vật lý) → 0.25s sau tự lăn dậy (không cần nhịp kipUp) */
function autoRecover(w) {
  for (const a of w.actors) {
    if (a.phys || a.motion || !/down|lieFront/.test(a.stance)) { a._downT = null; continue; }
    if (a._downT == null) { a._downT = w.t; continue; }
    if (w.t - a._downT < 0.25) continue;
    const d = a.stance === 'lieFront' && MOVES.getUpFront ? MOVES.getUpFront : MOVES.recoverRoll, f = Math.sign(a.fx) || 1;
    a.motion = { type: 'move', def: d, start: w.t, dur: d.dur, fx: a.x, tx: a.x + d.root.dx * f, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'recoverRoll' } };
    a.stance = 'stand'; a._downT = null; physLog(w, a, 'recover');
  }
}
function chase(w, me, other, beat) {                                     // nhịp 'chase': bật nhảy phản lực đuổi tới đối thủ ở xa
  const P0 = profOf(w, beat.physics), P = { ...P0, g: P0.g * 1.3 }, dir = Math.sign(other.x - me.x) || 1;
  const tx = other.x - dir * (beat.gap ?? 240), T = clamp(Math.abs(tx - me.x) / 1800, 0.45, 0.9);
  me.upper = null; me.stance = 'stand'; me.fTarget = me.fx = dir;
  me.phys = { air: true, ctrl: true, vx: (tx - me.x) / T, vy: -P.g * T / 2, w: 0, ang: 0, bounces: 0, P, recover: false, rest: 0, jetUntil: w.t + T * 0.6 };
  me.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: me.x, tx: me.x, fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'airJump' } };
  physLog(w, me, 'chase', { vx: Math.round(me.phys.vx) });
  setShot(w, { mode: 'follow', a: me, until: w.t + T, rot: dir * -0.04 });
}
function drawWipe(w) {                                                   // màn hình: thân tre lớn + lá lướt ngang 0.35s
  const Wp = w.wipe; if (!Wp) return;
  const k = (w.t - Wp.t0) / (Wp.dur || 0.35); if (k >= 1 || k < 0) { if (k >= 1) w.wipe = null; return; }
  const R = mulberry32(977), dir = Wp.dir;
  ctx.save();
  for (let i = 0; i < 7; i++) {
    const wd = 120 + R() * 160, x0 = (R() * 1.6 - 0.3) * W, x = x0 - dir * (k * 2.4 - 1.2) * W;
    ctx.fillStyle = i % 2 ? '#081a10' : '#0e2a1a'; ctx.globalAlpha = 0.92;
    ctx.fillRect(x - wd / 2, 0, wd, H);
    ctx.fillStyle = 'rgba(170,230,190,.10)'; ctx.fillRect(x - wd / 2 + wd * 0.18, 0, wd * 0.1, H);
    for (let j = 0; j < 5; j++) { ctx.fillStyle = '#123a22'; ctx.beginPath(); ctx.ellipse(x + (R() - 0.5) * wd * 2, R() * H, 90, 16, R() * 3, 0, TAU); ctx.fill(); }
  }
  ctx.restore();
}

/* ---------- đăng ký nhịp + hook ---------- */
const DUEL_BEATS = {
  sceneCut: (w, me, other, beat) => sceneCut(w, beat),
  throwBlade: throwBlade,
  airDash: airDash,
  chase: chase,
};
function duelPostUpdate(w) { updateBlades(w); jetFx(w); focusFx(w); smearTrack(w); stanceTick(w); travelTick(w); floatingOrigin(w); if (w.sc.pace === 'duel') autoRecover(w); }

Object.assign(LIB_MOVES, {
  bladeThrow: {                                                // vung tay ngang phóng luân
    handsBusy: true, name: 'Phóng luân', dur: 0.42, lockFacing: true,
    root: { dx: 30, t0: 0.2, t1: 0.6, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: -0.15, hFx: -90, hFy: -10, hBx: 60, hBy: 40, fFx: 100, fBx: -100 } },
      { t: 0.5, ease: 'easeInExpo', pose: { pelvisH: 200, lean: 0.35, hFx: 160, hFy: -20, hBx: -40, hBy: 40, fFx: 120, fBx: -110 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', ghost: [0.3, 0.6], cues: [{ t: 0.4, do: 'sfx', sfx: 'slash', k: 0.6 }],
  },
});
for (const k of ['bladeThrow']) { MOVES[k] = LIB_MOVES[k]; MOVES[k].key = k; }
