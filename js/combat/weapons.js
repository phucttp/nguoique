/* ================= combat/weapons.js — VŨ KHÍ v2 =================
   Thay kiếm năng lượng / song luân cũ (v1, chỉ còn cho kịch bản cũ). Vũ khí = VẬT CỨNG gắn tay chính:
     grip = J.handF, hướng = J.wDir (trường tư thế wAng: 0 = thẳng trước, −1.57 = chĩa lên, +1.57 = chúc xuống, ±3.14 = ra sau)
     vũ khí 2 tay: tay phụ được ghim vào cán bằng IK (handF − hướng × spacing) → vũ khí không "lơ lửng" theo 2 tay.
   Mỗi vũ khí: hình học (đoạn đánh / chắn), khối lượng (lực văng), tầm với, thế thủ, cách vẽ.
   Va chạm v2: bề mặt đánh = thân vũ khí + quỹ đạo mũi từ frame trước; đang THỦ → vũ khí là vật chắn; 2 vũ khí chạm nhau = đụng. */

const WEAPON_DEFS = {
  katana: {
    name: 'Katana (kiếm 2 tay)', twoHand: true, spacing: 34, mass: 0.08, reach: 165,
    seg: { from: 10, to: 165, r: 6 },                     // lưỡi: từ chắn tay tới mũi (tính dọc hướng từ tay chính)
    handle: [-44, 8],
    idle: (b, b2) => ({ hFx: 78, hFy: 62 + b2 * 4, hBx: 50, hBy: 80, wAng: -0.38 + b2 * 0.03, lean: 0.12, pelvisH: 216 + b * 4, fFx: 96, fBx: -92 }),   // trung đoạn: mũi kiếm chĩa cổ đối thủ
  },
  staff: {
    name: 'Gậy dài (bo)', twoHand: true, spacing: 70, mass: 0.18, reach: 140,
    seg: { from: -190, to: 140, r: 9 },                   // cả cây gậy đều đánh / chắn được
    handle: null,
    idle: (b, b2) => ({ hFx: 92, hFy: 40 + b2 * 4, hBx: 30, hBy: 70, wAng: -0.22 + b2 * 0.03, lean: 0.1, pelvisH: 214 + b * 4, fFx: 100, fBx: -96 }),
  },
  knife: {
    name: 'Dao găm', twoHand: false, spacing: 0, mass: 0.08, reach: 72,
    seg: { from: 8, to: 72, r: 5 },
    handle: [-20, 8],
    idle: (b, b2) => ({ hFx: 108, hFy: 20 + b2 * 4, hBx: 70, hBy: 30 + b2 * 3, wAng: -0.25 + b2 * 0.03, lean: 0.16, pelvisH: 214 + b * 5, fFx: 92, fBx: -90 }),
  },
};
const isWeaponV2 = a => !!(a && WEAPON_DEFS[a.weapon]);

/* hình học vũ khí từ khung xương (J có thể là khung nội suy khi vẽ) */
function weaponGeom(a, J = a.J) {
  const D = WEAPON_DEFS[a.weapon]; if (!D || !J || !J.handF || !J.wDir) return null;
  const g = J.handF, L = Math.hypot(J.wDir.x, J.wDir.y) || 1, d = { x: J.wDir.x / L, y: J.wDir.y / L };
  const at = s => ({ x: g.x + d.x * s, y: g.y + d.y * s });
  return { D, grip: g, dir: d, tip: at(D.seg.to), base: at(D.seg.from), at };
}
/* capsule đánh / chắn của vũ khí (spatial.js dùng cùng định dạng) */
function weaponCapsules(a, J) {
  const G = weaponGeom(a, J); if (!G) return [];
  return [{ A: G.base, B: G.tip, r: G.D.seg.r, part: 'weapon', group: 'weapon' }];
}

/* ---------- ĐỘNG TÁC VŨ KHÍ (đủ 5 pha: lấy đà → tăng tốc → chạm → theo đà → thu thế) ---------- */
const WM = (name, dur, keys, main, extra = {}) => ({ handsBusy: true, name, dur, impact: { hitstop: 4, shake: 16 },
  keys: [{ t: 0, pose: 'idle' }, ...keys, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
  face: [[0, 'angry'], [main - 0.15, 'shout'], [main + 0.25, 'angry']], ghost: [main - 0.2, main + 0.12],
  cues: [{ t: main - 0.14, do: 'sfx', sfx: 'slash', k: 0.7 }, { t: main, do: 'strike', main: true }], ...extra });
const WEAPON_MOVES = {
  /* ---- katana ---- */
  kSlashDown: WM('Katana: bổ đầu (men)', 0.58, [
    { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 220, lean: -0.12, headTilt: -0.1, hFx: 5, hFy: -175, hBx: -15, hBy: -150, wAng: -2.25, fFx: 100, fBx: -95 } },
    { t: 0.48, ease: 'easeInExpo', pose: { pelvisH: 205, lean: 0.35, headTilt: 0.1, hFx: 135, hFy: 25, hBx: 105, hBy: 50, wAng: 0.45, fFx: 135, fBx: -110 } },
    { t: 0.64, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.4, headTilt: 0.1, hFx: 115, hFy: 80, hBx: 85, hBy: 100, wAng: 1.1, fFx: 135, fBx: -115 } }],
    0.48, { root: { dx: 70, t0: 0.28, t1: 0.52, ease: 'easeInOutCubic' }, weapon: 'katana' }),
  kSlashDiag: WM('Katana: chém chéo (kesa)', 0.58, [
    { t: 0.28, ease: 'easeOutCubic', pose: { pelvisH: 218, lean: -0.15, headTilt: -0.05, hFx: -15, hFy: -125, hBx: -35, hBy: -95, wAng: -2.6, fFx: 95, fBx: -100 } },
    { t: 0.46, ease: 'easeInExpo', pose: { pelvisH: 205, lean: 0.35, headTilt: 0.1, hFx: 130, hFy: 30, hBx: 100, hBy: 50, wAng: 0.4, fFx: 130, fBx: -110 } },
    { t: 0.64, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.4, hFx: 70, hFy: 120, hBx: 45, hBy: 135, wAng: 2.0, fFx: 130, fBx: -115 } }],
    0.46, { root: { dx: 60, t0: 0.26, t1: 0.5, ease: 'easeInOutCubic' }, weapon: 'katana' }),
  kSlashSide: WM('Katana: chém ngang (do)', 0.52, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 210, lean: -0.05, hFx: -45, hFy: 25, hBx: -65, hBy: 40, wAng: 3.0, fFx: 95, fBx: -100 } },
    { t: 0.42, ease: 'easeInExpo', pose: { pelvisH: 200, lean: 0.3, hFx: 145, hFy: 15, hBx: 115, hBy: 30, wAng: 0.12, fFx: 135, fBx: -105 } },
    { t: 0.6, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.25, hFx: 95, hFy: 5, hBx: 70, hBy: 20, wAng: -0.7, fFx: 135, fBx: -110 } }],
    0.42, { root: { dx: 60, t0: 0.22, t1: 0.46, ease: 'easeInOutCubic' }, weapon: 'katana' }),
  kThrust: WM('Katana: đâm (tsuki)', 0.48, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0, hFx: 40, hFy: 45, hBx: 15, hBy: 60, wAng: -0.08, fFx: 95, fBx: -100 } },
    { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.35, headTilt: 0.05, hFx: 175, hFy: 5, hBx: 145, hBy: 15, wAng: -0.02, fFx: 150, fBx: -120 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 200, lean: 0.33, hFx: 165, hFy: 8, hBx: 135, hBy: 18, wAng: 0, fFx: 150, fBx: -120 } }],
    0.4, { root: { dx: 90, t0: 0.24, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'katana' }),
  kRising: WM('Katana: chém hất lên (kiriage)', 0.52, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 196, lean: 0.25, hFx: 10, hFy: 140, hBx: -10, hBy: 150, wAng: 2.45, fFx: 105, fBx: -110 } },
    { t: 0.42, ease: 'easeInExpo', pose: { pelvisH: 215, lean: 0, headTilt: -0.1, hFx: 135, hFy: -55, hBx: 110, hBy: -30, wAng: -0.95, fFx: 125, fBx: -100 } },
    { t: 0.6, ease: 'easeOutCubic', pose: { pelvisH: 218, lean: -0.1, hFx: 90, hFy: -140, hBx: 70, hBy: -115, wAng: -1.8, fFx: 125, fBx: -100 } }],
    0.42, { root: { dx: 50, t0: 0.22, t1: 0.46, ease: 'easeInOutCubic' }, weapon: 'katana' }),
  kGuard: { handsBusy: true, name: 'Katana: thủ chặn', layer: 'upper', dur: 0.45, guard: true, weapon: 'katana', impact: { hitstop: 3, shake: 12 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.05, hFx: 95, hFy: -10, hBx: 70, hBy: 10, wAng: -1.35, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 208, lean: 0.05, hFx: 95, hFy: -10, hBx: 70, hBy: 10, wAng: -1.35, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },

  /* ---- gậy ---- */
  sStrikeOver: WM('Gậy: bổ từ trên', 0.6, [
    { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 220, lean: -0.12, hFx: 25, hFy: -160, hBx: -30, hBy: -150, wAng: -2.35, fFx: 100, fBx: -95 } },
    { t: 0.48, ease: 'easeInExpo', pose: { pelvisH: 205, lean: 0.35, hFx: 125, hFy: 25, hBx: 70, hBy: 40, wAng: 0.55, fFx: 135, fBx: -110 } },
    { t: 0.64, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.4, hFx: 105, hFy: 70, hBx: 55, hBy: 75, wAng: 1.1, fFx: 135, fBx: -115 } }],
    0.48, { root: { dx: 60, t0: 0.28, t1: 0.52, ease: 'easeInOutCubic' }, weapon: 'staff' }),
  sSwing: WM('Gậy: quét ngang', 0.56, [
    { t: 0.26, ease: 'easeOutCubic', pose: { pelvisH: 210, lean: -0.05, hFx: -40, hFy: 30, hBx: -95, hBy: 35, wAng: 2.95, fFx: 95, fBx: -100 } },
    { t: 0.44, ease: 'easeInExpo', pose: { pelvisH: 200, lean: 0.3, hFx: 135, hFy: 15, hBx: 70, hBy: 25, wAng: 0.12, fFx: 135, fBx: -105 } },
    { t: 0.62, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.25, hFx: 80, hFy: 10, hBx: 20, hBy: 30, wAng: -0.9, fFx: 135, fBx: -110 } }],
    0.44, { root: { dx: 50, t0: 0.22, t1: 0.48, ease: 'easeInOutCubic' }, weapon: 'staff' }),
  sThrust: WM('Gậy: thọc', 0.46, [
    { t: 0.24, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0, hFx: 25, hFy: 45, hBx: -35, hBy: 55, wAng: 0, fFx: 95, fBx: -100 } },
    { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.3, hFx: 160, hFy: 20, hBx: 95, hBy: 25, wAng: 0.04, fFx: 145, fBx: -120 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 200, lean: 0.28, hFx: 150, hFy: 22, hBx: 85, hBy: 28, wAng: 0.05, fFx: 145, fBx: -120 } }],
    0.4, { root: { dx: 80, t0: 0.22, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'staff' }),
  sSweepLow: WM('Gậy: quét chân', 0.58, [
    { t: 0.26, ease: 'easeOutCubic', pose: { pelvisH: 160, lean: 0.3, hFx: -25, hFy: 120, hBx: -80, hBy: 110, wAng: 2.75, fFx: 115, fBx: -120 } },
    { t: 0.45, ease: 'easeInExpo', pose: { pelvisH: 150, lean: 0.45, hFx: 125, hFy: 150, hBx: 65, hBy: 140, wAng: 0.45, fFx: 135, fBx: -130 } },
    { t: 0.62, ease: 'easeOutCubic', pose: { pelvisH: 155, lean: 0.4, hFx: 90, hFy: 140, hBx: 35, hBy: 135, wAng: -0.2, fFx: 135, fBx: -130 } }],
    0.45, { root: { dx: 40, t0: 0.22, t1: 0.48, ease: 'easeInOutCubic' }, weapon: 'staff' }),
  sGuard: { handsBusy: true, name: 'Gậy: thủ chặn', layer: 'upper', dur: 0.45, guard: true, weapon: 'staff', impact: { hitstop: 3, shake: 12 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.05, hFx: 100, hFy: -30, hBx: 95, hBy: 40, wAng: -1.4, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 208, lean: 0.05, hFx: 100, hFy: -30, hBx: 95, hBy: 40, wAng: -1.4, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },

  /* ---- dao găm ---- */
  nSlash: WM('Dao: cứa ngang', 0.38, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0.05, hFx: 15, hFy: 5, hBx: 80, hBy: 30, wAng: 2.6, fFx: 95, fBx: -95 } },
    { t: 0.45, ease: 'easeInExpo', pose: { pelvisH: 205, lean: 0.35, hFx: 165, hFy: -15, hBx: 60, hBy: 40, wAng: 0.2, fFx: 125, fBx: -105 } },
    { t: 0.62, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.3, hFx: 120, hFy: 30, hBx: 60, hBy: 40, wAng: -0.8, fFx: 125, fBx: -105 } }],
    0.45, { root: { dx: 45, t0: 0.22, t1: 0.48, ease: 'easeInOutCubic' }, weapon: 'knife' }),
  nStab: WM('Dao: đâm', 0.36, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0.05, hFx: 30, hFy: 40, hBx: 90, hBy: 20, wAng: 0, fFx: 95, fBx: -95 } },
    { t: 0.42, ease: 'easeOutExpo', pose: { pelvisH: 202, lean: 0.4, hFx: 175, hFy: 10, hBx: 50, hBy: 40, wAng: 0.02, fFx: 140, fBx: -115 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 202, lean: 0.38, hFx: 165, hFy: 12, hBx: 50, hBy: 40, wAng: 0.02, fFx: 140, fBx: -115 } }],
    0.42, { root: { dx: 60, t0: 0.22, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'knife' }),
  nIcepick: WM('Dao: đâm ngược tay từ trên', 0.42, [
    { t: 0.28, ease: 'easeOutCubic', pose: { pelvisH: 218, lean: -0.1, hFx: 40, hFy: -150, hBx: 80, hBy: 20, wAng: -1.45, fFx: 95, fBx: -95 } },
    { t: 0.46, ease: 'easeInExpo', pose: { pelvisH: 205, lean: 0.4, hFx: 145, hFy: 30, hBx: 60, hBy: 40, wAng: 1.35, fFx: 130, fBx: -105 } },
    { t: 0.62, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.35, hFx: 120, hFy: 70, hBx: 60, hBy: 40, wAng: 1.55, fFx: 130, fBx: -105 } }],
    0.46, { root: { dx: 50, t0: 0.24, t1: 0.5, ease: 'easeInOutCubic' }, weapon: 'knife' }),
  nGuard: { handsBusy: true, name: 'Dao: thủ chặn', layer: 'upper', dur: 0.4, guard: true, weapon: 'knife', impact: { hitstop: 2, shake: 10 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 206, lean: 0.1, hFx: 110, hFy: -40, hBx: 90, hBy: -10, wAng: -1.3, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 206, lean: 0.1, hFx: 110, hFy: -40, hBx: 90, hBy: -10, wAng: -1.3, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },
};
for (const k in WEAPON_MOVES) { MOVES[k] = WEAPON_MOVES[k]; MOVES[k].key = k; if (!MOVES[k].guard) ATTACK_LIMB_OVERRIDE[k] = 'handF'; }
Object.assign(MOVE_GAP, { kSlashDown: 330, kSlashDiag: 320, kSlashSide: 320, kThrust: 380, kRising: 310,
                          sStrikeOver: 300, sSwing: 300, sThrust: 350, sSweepLow: 290, nSlash: 240, nStab: 270, nIcepick: 240 });
Object.assign(DEFENSE_LEAD, { kGuard: 0.09, sGuard: 0.09, nGuard: 0.08 });
const WEAPON_GUARD = { katana: 'kGuard', staff: 'sGuard', knife: 'nGuard' };

/* ---------- mỗi frame (v2): tay phụ nắm cán + vệt chém ---------- */
function weaponGrip(w, pinned) {
  for (const a of w.actors) {
    const D = WEAPON_DEFS[a.weapon]; if (!D || !a.J) continue;
    if (D.twoHand && !pinned.has(a.id + ':handB') && !(a.motion && (a.motion.throwPartner || a.motion.victim)) && !isDown(a)) {
      const G = weaponGeom(a), t = G.at(-D.spacing), sh = a.J.shoulderB;
      if (Math.hypot(t.x - sh.x, t.y - sh.y) <= (DIM.upper + DIM.fore) * 1.02) reachTo(a, 'handB', t);   // với tới cán → nắm; không tới → buông 1 tay
    }
    const G = weaponGeom(a); if (!G) continue;
    const H = a.wtr || (a.wtr = []);
    H.push({ tip: { ...G.tip }, mid: G.at((G.D.seg.from + G.D.seg.to) / 2) }); if (H.length > 7) H.shift();
  }
}

/* ---------- vẽ (gọi trong drawActor, trước tay trước để tay che chuôi) ---------- */
function drawWeaponV2(a, J) {
  const G = weaponGeom(a, J); if (!G) return;
  const D = G.D, c = ctx;
  c.save(); c.shadowBlur = 0; c.lineCap = 'round';
  // vệt chém (mũi vũ khí di chuyển nhanh)
  const H = a.wtr || [];
  if (H.length >= 3) {
    const n = H.length, sp = Math.hypot(H[n - 1].tip.x - H[n - 2].tip.x, H[n - 1].tip.y - H[n - 2].tip.y);
    if (sp > 14) {
      c.globalCompositeOperation = 'lighter';
      for (let i = 1; i < n; i++) {
        const al = (i / n) * Math.min(1, (sp - 14) / 30) * 0.35;
        c.fillStyle = `rgba(230,240,255,${al})`;
        c.beginPath(); c.moveTo(H[i - 1].tip.x, H[i - 1].tip.y); c.lineTo(H[i].tip.x, H[i].tip.y); c.lineTo(H[i].mid.x, H[i].mid.y); c.lineTo(H[i - 1].mid.x, H[i - 1].mid.y); c.closePath(); c.fill();
      }
      c.globalCompositeOperation = 'source-over';
    }
  }
  const line = (p, q, wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); };
  const n = { x: -G.dir.y, y: G.dir.x };                       // pháp tuyến (độ cong lưỡi)
  if (a.weapon === 'katana') {
    line(G.at(D.handle[0]), G.at(D.handle[1]), 9, '#24242a');                                  // chuôi quấn
    for (let s = D.handle[0] + 8; s < D.handle[1]; s += 10) line(G.at(s), G.at(s + 3), 9, '#5b4630');
    const tb = G.at(9); line({ x: tb.x - n.x * 12, y: tb.y - n.y * 12 }, { x: tb.x + n.x * 12, y: tb.y + n.y * 12 }, 5, '#c9a227');   // chắn tay
    const b0 = G.at(12), b1 = G.tip, mid = G.at((12 + D.seg.to) / 2), bend = 7 * (Math.sign(a.fx) || 1);
    const gr = c.createLinearGradient(b0.x, b0.y, b1.x, b1.y); gr.addColorStop(0, '#aab8c8'); gr.addColorStop(1, '#f2f6fb');
    c.strokeStyle = gr; c.lineWidth = 6; c.beginPath(); c.moveTo(b0.x, b0.y);
    c.quadraticCurveTo(mid.x - n.x * bend, mid.y - n.y * bend, b1.x, b1.y); c.stroke();       // lưỡi cong nhẹ
  } else if (a.weapon === 'staff') {
    line(G.base, G.tip, 11, '#8a5a2b');
    line(G.base, G.at(D.seg.from + 18), 13, '#4e3218'); line(G.at(D.seg.to - 18), G.tip, 13, '#4e3218');    // 2 đầu bọc
  } else if (a.weapon === 'knife') {
    line(G.at(D.handle[0]), G.at(D.handle[1]), 9, '#3a2a1a');
    const b0 = G.at(9), b1 = G.tip;
    c.fillStyle = '#e6ecf2'; c.beginPath();
    c.moveTo(b0.x + n.x * 5, b0.y + n.y * 5); c.lineTo(b1.x, b1.y); c.lineTo(b0.x - n.x * 4, b0.y - n.y * 4); c.closePath(); c.fill();
  }
  c.restore();
}
