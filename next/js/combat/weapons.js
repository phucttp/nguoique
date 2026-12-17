/* ================= combat/weapons.js — VŨ KHÍ v2 =================
   Thay kiếm năng lượng / song luân cũ (v1, chỉ còn cho kịch bản cũ). Vũ khí = VẬT CỨNG gắn tay chính:
     grip = J.handF, hướng = J.wDir (trường tư thế wAng: 0 = thẳng trước, −1.57 = chĩa lên, +1.57 = chúc xuống, ±3.14 = ra sau)
     vũ khí 2 tay: tay phụ được ghim vào cán bằng IK (handF − hướng × spacing) → vũ khí không "lơ lửng" theo 2 tay.
   Mỗi vũ khí: hình học (đoạn đánh / chắn), khối lượng (lực văng), tầm với, thế thủ, cách vẽ.
   Va chạm v2: bề mặt đánh = thân vũ khí + quỹ đạo mũi từ frame trước; đang THỦ → vũ khí là vật chắn; 2 vũ khí chạm nhau = đụng. */

const WEAPON_DEFS = {
  katana: {
    name: 'Katana (kiếm 2 tay)', twoHand: true, spacing: 40, mass: 0.1, reach: 215,   // cường điệu 2D: lưỡi > cả cánh tay
    seg: { from: 12, to: 215, r: 8 },                     // lưỡi: từ chắn tay tới mũi (tính dọc hướng từ tay chính)
    handle: [-56, 8],
    idle: (b, b2) => ({ hFx: 78, hFy: 62 + b2 * 4, hBx: 50, hBy: 80, wAng: -0.38 + b2 * 0.03, lean: 0.12, pelvisH: 216 + b * 4, fFx: 96, fBx: -92 }),   // trung đoạn: mũi kiếm chĩa cổ đối thủ
  },
  staff: {
    name: 'Gậy dài (bo)', twoHand: true, spacing: 75, mass: 0.2, reach: 200,
    seg: { from: -390, to: 260, r: 10 },   // dài 650 = 1,42 lần chiều cao người đứng tấn (người dùng chốt 14/12/2026). Tay trước nằm ở 60% tính từ đuôi                   // cả cây gậy đều đánh / chắn được
    handle: null,
    idle: (b, b2) => ({ hFx: 92, hFy: 40 + b2 * 4, hBx: 30, hBy: 70, wAng: -0.22 + b2 * 0.03, lean: 0.1, pelvisH: 214 + b * 4, fFx: 100, fBx: -96 }),
  },
  knife: {
    name: 'Dao găm', twoHand: false, spacing: 0, mass: 0.08, reach: 100,
    seg: { from: 8, to: 100, r: 6 },
    handle: [-24, 8],
    idle: (b, b2) => ({ hFx: 108, hFy: 20 + b2 * 4, hBx: 70, hBy: 30 + b2 * 3, wAng: -0.25 + b2 * 0.03, lean: 0.16, pelvisH: 214 + b * 5, fFx: 92, fBx: -90 }),
  },
  quyen: {                                                // tay không trong phim `flow`: vũ khí rỗng nằm trong nắm đấm, không vẽ, để phần tính điểm chạm dùng chung
    name: 'Quyền cước', twoHand: false, spacing: 0, mass: 0.1, reach: 40,
    seg: { from: 0, to: 14, r: 10 }, handle: [0, 0],
    idle: (b, b2) => ({ hFx: 104, hFy: 6 + b2 * 4, hBx: 58, hBy: 34 + b2 * 3, wAng: 0, lean: 0.12, pelvisH: 206 + b * 4, fFx: 100, fBx: -100 }),
  },
};
const isWeaponV2 = a => !!(a && WEAPON_DEFS[a.weapon]);

/* hình học vũ khí từ khung xương (J có thể là khung nội suy khi vẽ) */
function weaponGeom(a, J = a.J) {
  let D = WEAPON_DEFS[a.weapon]; if (!D || !J || !J.handF || !J.wDir) return null;
  if (a._len) D = { ...D, seg: { ...D.seg, to: a._len - 28 } };   // flow.blade: lưỡi dài riêng cho phim, phần vẽ nhô thêm 28 px
  if (a._slide) D = { ...D, seg: { ...D.seg, from: D.seg.from + a._slide, to: D.seg.to + a._slide } };   // tay trước trượt về phía đuôi côn (thế cầm trong flow.js)
  const g = J.handF, L = Math.hypot(J.wDir.x, J.wDir.y) || 1, d = { x: J.wDir.x / L, y: J.wDir.y / L }, k = J.wK || 1;   // wK: côn chĩa vào hay ra ống kính thì ngắn lại, chỉ có ở khung xương đã chiếu
  const at = s => ({ x: g.x + d.x * s * k, y: g.y + d.y * s * k });
  return { D, grip: g, dir: d, tip: at(D.seg.to), base: at(D.seg.from), at };
}
/* đao ở tay sau (flow.dual): cùng hình với đao tay trước, hướng riêng là J.vDir */
function offGeom(a, J = a.J) {
  const G = weaponGeom(a, J); if (!G || !J.vDir) return null;
  const g = J.handB, L = Math.hypot(J.vDir.x, J.vDir.y) || 1, d = { x: J.vDir.x / L, y: J.vDir.y / L }, k = J.vK || 1, at = s => ({ x: g.x + d.x * s * k, y: g.y + d.y * s * k });
  return { D: G.D, grip: g, dir: d, tip: at(G.D.seg.to), base: at(G.D.seg.from), at };
}
/* capsule đánh / chắn của vũ khí (spatial.js dùng cùng định dạng) */
function weaponCapsules(a, J) {
  const G = weaponGeom(a, J); if (!G) return [];
  return [{ A: G.base, B: G.tip, r: G.D.seg.r, part: 'weapon', group: 'weapon' }];
}

/* ---------- ĐỘNG TÁC VŨ KHÍ ----------
   Đòn chém = MOCAP THẬT (CMU 02_07 kiếm 2 tay, 02_08/02_09 kiếm 1 tay; tools/bvh/weapon_clips.py): hướng lưỡi từng frame
   lấy từ trục khuỷu → tay. Cơ chế như REAL_KICKS: event "kSlashDown" tự đổi sang clip, "real": false → tư thế đứng yên (không còn keyframe).
   Đòn đâm / thủ: CMU không có → keyframe (đâm là chuyển động thẳng, keyframe đủ thật). */
const REAL_WEAPON = {
  kSlashDown:  ['Katana: bổ dọc qua đầu (men)', 'katana', 'cmu_katana_down'],
  kSlashDiag:  ['Katana: chém xéo (kesa)', 'katana', 'cmu_katana_diag'],
  kSlashDiagR: ['Katana: chém xéo ngược, theo đà ra sau', 'katana', 'cmu_katana_diag2'],
  kSlashSide:  ['Katana: chém ngang (do)', 'katana', 'cmu_katana_side'],
  kSlashLow:   ['Katana: chém ngang thấp (chân)', 'katana', 'cmu_katana_low'],
  sStrikeOver: ['Gậy: bổ từ trên', 'staff', 'cmu_staff_over'],
  sSwing:      ['Gậy: quét ngang', 'staff', 'cmu_staff_swing'],
  sSweepLow:   ['Gậy: quét chân', 'staff', 'cmu_staff_low'],
  nSlash:      ['Dao: chém ngang thuận tay', 'knife', 'cmu_knife_slash'],
  nBackSlash:  ['Dao: chém trái tay', 'knife', 'cmu_knife_back'],
  nRising:     ['Dao: chém hất từ dưới lên', 'knife', 'cmu_knife_rise'],
};
/* đâm (5 pha: lấy đà → tăng tốc → chạm → theo đà → thu thế) */
const WM = (name, dur, keys, main, extra = {}) => ({ handsBusy: true, name, dur, impact: { hitstop: 4, shake: 16 },
  keys: [{ t: 0, pose: 'idle' }, ...keys, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
  face: [[0, 'angry'], [main - 0.15, 'shout'], [main + 0.25, 'angry']], ghost: [main - 0.2, main + 0.12],
  cues: [{ t: main - 0.14, do: 'sfx', sfx: 'slash', k: 0.7 }, { t: main, do: 'strike', main: true }], ...extra });
const WEAPON_MOVES = {
  /* ---- katana ---- */
  kThrust: WM('Katana: đâm (tsuki)', 0.48, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0, hFx: 40, hFy: 45, hBx: 15, hBy: 60, wAng: -0.08, fFx: 95, fBx: -100 } },
    { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.35, headTilt: 0.05, hFx: 175, hFy: 5, hBx: 145, hBy: 15, wAng: -0.02, fFx: 150, fBx: -120 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 200, lean: 0.33, hFx: 165, hFy: 8, hBx: 135, hBy: 18, wAng: 0, fFx: 150, fBx: -120 } }],
    0.4, { root: { dx: 90, t0: 0.24, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'katana' }),
  kGuard: { handsBusy: true, name: 'Katana: thủ chặn', layer: 'upper', dur: 0.45, guard: true, weapon: 'katana', impact: { hitstop: 3, shake: 12 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.05, hFx: 95, hFy: -10, hBx: 70, hBy: 10, wAng: -1.35, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 208, lean: 0.05, hFx: 95, hFy: -10, hBx: 70, hBy: 10, wAng: -1.35, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },

  /* ---- gậy ---- */
  sThrust: WM('Gậy: thọc', 0.46, [
    { t: 0.24, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0, hFx: 25, hFy: 45, hBx: -35, hBy: 55, wAng: 0, fFx: 95, fBx: -100 } },
    { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.3, hFx: 160, hFy: 20, hBx: 95, hBy: 25, wAng: 0.04, fFx: 145, fBx: -120 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 200, lean: 0.28, hFx: 150, hFy: 22, hBx: 85, hBy: 28, wAng: 0.05, fFx: 145, fBx: -120 } }],
    0.4, { root: { dx: 80, t0: 0.22, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'staff' }),
  sGuard: { handsBusy: true, name: 'Gậy: thủ chặn', layer: 'upper', dur: 0.45, guard: true, weapon: 'staff', impact: { hitstop: 3, shake: 12 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.05, hFx: 100, hFy: -30, hBx: 95, hBy: 40, wAng: -1.4, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 208, lean: 0.05, hFx: 100, hFy: -30, hBx: 95, hBy: 40, wAng: -1.4, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },

  /* ---- dao găm ---- */
  nStab: WM('Dao: đâm', 0.36, [
    { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: 0.05, hFx: 30, hFy: 40, hBx: 90, hBy: 20, wAng: 0, fFx: 95, fBx: -95 } },
    { t: 0.42, ease: 'easeOutExpo', pose: { pelvisH: 202, lean: 0.4, hFx: 175, hFy: 10, hBx: 50, hBy: 40, wAng: 0.02, fFx: 140, fBx: -115 } },
    { t: 0.6, ease: 'linear', pose: { pelvisH: 202, lean: 0.38, hFx: 165, hFy: 12, hBx: 50, hBy: 40, wAng: 0.02, fFx: 140, fBx: -115 } }],
    0.42, { root: { dx: 60, t0: 0.22, t1: 0.44, ease: 'easeOutCubic' }, weapon: 'knife' }),
  nGuard: { handsBusy: true, name: 'Dao: thủ chặn', layer: 'upper', dur: 0.4, guard: true, weapon: 'knife', impact: { hitstop: 2, shake: 10 },
    keys: [{ t: 0, pose: 'idle' }, { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 206, lean: 0.1, hFx: 110, hFy: -40, hBx: 90, hBy: -10, wAng: -1.3, fFx: 95, fBx: -105 } },
           { t: 0.8, pose: { pelvisH: 206, lean: 0.1, hFx: 110, hFy: -40, hBx: 90, hBy: -10, wAng: -1.3, fFx: 95, fBx: -105 } }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', cues: [] },
};
const _mocapOk = typeof hasMocap === 'function' && hasMocap();
for (const k in REAL_WEAPON) {
  const [name, weapon, src] = REAL_WEAPON[k], M = _mocapOk && MOCAP.tracks[src] && MOCAP.tracks[src].meta;
  const dur = M ? M.duration : 1.2, hit = M ? M.hit / M.duration : 0.5;
  WEAPON_MOVES[k] = { handsBusy: true, name, dur, weapon, mocapSrc: src, impact: { hitstop: 4, shake: 16 },
    keys: [{ t: 0, pose: 'idle' }, { t: 1, pose: 'idle' }], cues: [{ t: hit, do: 'strike', main: true }] };   // dự phòng khi thiếu mocap
  if (M) REAL_KICKS[k] = { src, pre: 99, post: 99 };                       // cả clip (đã cắt sẵn quanh nhát chém)
}
for (const k in WEAPON_MOVES) { MOVES[k] = WEAPON_MOVES[k]; MOVES[k].key = k; if (!MOVES[k].guard) ATTACK_LIMB_OVERRIDE[k] = 'handF'; }
Object.assign(MOVE_GAP, { kThrust: 380, sThrust: 350, nStab: 270 });   // đòn mocap: canh tầm theo meta.reach (mũi vũ khí)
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
    H.push({ tip: { ...G.tip }, mid: G.at(Math.max(G.D.seg.from, G.D.seg.to * 0.35)), g: { ...G.grip } }); if (H.length > 10) H.shift();
  }
}

/* ---------- VỆT VŨ KHÍ: cung mượt quanh tay cầm ----------
   P: các mốc đã chiếu lên màn hình, cũ trước mới sau, mỗi mốc {t: mũi, m: điểm giữa, g: tay cầm}. Giữa hai mốc nội suy theo góc quanh tay
   nên cung tròn chứ không gãy khúc. Chỉ vẽ cung cuối dài tới 110 độ, thân vệt mờ, mép mũi sáng thuôn về đuôi (DC-21). */
const ARC = { sub: 8, max: 1.92, fill: 0.34, edge: 0.92 };
function arcTrail(c, P, col, k, edgeCol = '#ffffff', wide = 1, fill = ARC.fill) {
  const n = P.length; if (n < 2 || k <= 0) return;
  const S = [];                                                 // mới trước, cũ sau
  // Catmull-Rom qua bốn mốc quanh đoạn i → i-1: đường tay đi cong liền, vệt không gãy khúc ở từng khung (DC-45)
  const cr = (i, u, f) => { const p1 = f(P[i]), p2 = f(P[i - 1]), p0 = f(P[Math.min(n - 1, i + 1)]), p3 = f(P[Math.max(0, i - 2)]), v = u * u; return .5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * v + (3 * p1 - p0 - 3 * p2 + p3) * v * u); };
  let tong = 0, chieu = 0;                                      // chiều xoay của nhát hiện tại: gặp đoạn xoay ngược (pha lấy đà) thì dừng, vệt không gập thành lưỡi hái (DC-21)
  for (let i = n - 1; i > 0 && tong < ARC.max; i--) {
    const B = P[i], A = P[i - 1], gA = A.g || A.m, gB = B.g || B.m;
    const aT = Math.atan2(A.t.y - gA.y, A.t.x - gA.x), bT = Math.atan2(B.t.y - gB.y, B.t.x - gB.x), d = Math.atan2(Math.sin(aT - bT), Math.cos(aT - bT));
    const rT = [Math.hypot(B.t.x - gB.x, B.t.y - gB.y), Math.hypot(A.t.x - gA.x, A.t.y - gA.y)], rM = [Math.hypot(B.m.x - gB.x, B.m.y - gB.y), Math.hypot(A.m.x - gA.x, A.m.y - gA.y)];
    if (A.lui) break;                                           // điểm của pha lấy đà: không nối vào vệt nhát bổ
    if (Math.abs(d) > .08) { if (chieu && Math.sign(d) !== chieu) break; chieu = Math.sign(d); }
    const cu = Math.abs(d) > .05 && A.g && B.g;                  // xoay thì đi theo cung, đâm thẳng thì đi theo đường thẳng
    for (let s = (i === n - 1 ? 0 : 1); s <= ARC.sub; s++) {
      const u = s / ARC.sub; if (tong + Math.abs(d) * u > ARC.max) break;
      const g = { x: cr(i, u, q => (q.g || q.m).x), y: cr(i, u, q => (q.g || q.m).y) }, a = bT + d * u;
      const pt = cu ? { x: g.x + Math.cos(a) * (rT[0] + (rT[1] - rT[0]) * u), y: g.y + Math.sin(a) * (rT[0] + (rT[1] - rT[0]) * u) } : { x: cr(i, u, q => q.t.x), y: cr(i, u, q => q.t.y) };
      const pm = cu ? { x: g.x + Math.cos(a) * (rM[0] + (rM[1] - rM[0]) * u), y: g.y + Math.sin(a) * (rM[0] + (rM[1] - rM[0]) * u) } : { x: cr(i, u, q => q.m.x), y: cr(i, u, q => q.m.y) };
      S.push({ t: pt, m: pm });
    }
    tong += Math.abs(d);
  }
  const m = S.length; if (m < 3) return;
  const G = (a0, a1) => { const g = c.createLinearGradient(S[0].t.x, S[0].t.y, S[m - 1].t.x, S[m - 1].t.y); g.addColorStop(0, a0); g.addColorStop(1, a1); return g; };
  c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = k;
  c.fillStyle = G(col, 'rgba(0,0,0,0)');                         // thân vệt: một mảng liền giữa mép mũi và điểm giữa côn, tắt dần về đuôi
  c.beginPath(); S.forEach((q, j) => j ? c.lineTo(q.t.x, q.t.y) : c.moveTo(q.t.x, q.t.y)); for (let j = m - 1; j >= 0; j--) c.lineTo(S[j].m.x, S[j].m.y); c.closePath();
  c.globalAlpha = Math.min(1, k * fill); c.fill();
  const L = [], R = [];                                          // mép mũi: một dải liền thuôn nhọn, không vẽ từng đoạn nên không thành chuỗi hạt
  for (let j = 0; j < m; j++) {
    const p = S[Math.max(0, j - 1)].t, q = S[Math.min(m - 1, j + 1)].t, d = Math.hypot(q.x - p.x, q.y - p.y) || 1, nx = -(q.y - p.y) / d, ny = (q.x - p.x) / d, r = (1 + 5 * (1 - j / (m - 1))) * wide;
    L.push([S[j].t.x + nx * r, S[j].t.y + ny * r]); R.push([S[j].t.x - nx * r, S[j].t.y - ny * r]);
  }
  c.fillStyle = G(edgeCol, 'rgba(0,0,0,0)'); c.globalAlpha = k * ARC.edge;
  c.beginPath(); L.forEach(([x, y], j) => j ? c.lineTo(x, y) : c.moveTo(x, y)); for (let j = m - 1; j >= 0; j--) c.lineTo(R[j][0], R[j][1]); c.closePath(); c.fill();
  const dx = S[0].t.x - S[m - 1].t.x, dy = S[0].t.y - S[m - 1].t.y, dai = Math.hypot(dx, dy);
  const ax = S[0].t.x - S[0].m.x, ay = S[0].t.y - S[0].m.y, doc = dai && Math.abs(dx * ax + dy * ay) / (dai * (Math.hypot(ax, ay) || 1));   // mũi đi dọc trục côn = đâm
  if (doc > .76 && dai > 50 && wide > 1.2 && P.slice(-3).some(q => q.toi)) {                     // đâm thẳng: cung trùng thân côn nên thêm hai luồng gió dọc đường đâm và vành sóng khí trước mũi (DC-21)
    const ux = dx / dai, uy = dy / dai, nx = -uy, ny = ux, T0 = S[0].t, r = 13 * wide, L0 = Math.min(dai * 2.4, 200 * wide);
    const nem = (x, y, back, w0, a0, f) => {                        // dải thuôn: đầu (x,y) rộng w0, vuốt nhọn về sau `back` px, mờ dần
      const g = c.createLinearGradient(x, y, x - ux * back, y - uy * back); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.globalAlpha = Math.min(1, k * a0); c.beginPath(); c.moveTo(x + nx * w0, y + ny * w0); c.lineTo(x - ux * back, y - uy * back); c.lineTo(x - nx * w0, y - ny * w0); c.closePath(); c.fill();
    };
    c.shadowColor = col; c.shadowBlur = 10 * wide;                  // đâm thẳng: chóp khí chữ V vượt qua mũi, hai tia gió dài thuôn dọc thân, elip sóng khí mảnh lùi sau mũi (DC-21)
    nem(T0.x, T0.y, L0 * .9, r * .9, .35, col);
    for (const o of [1, -1]) nem(T0.x - ux * r * .6 + nx * r * 1.25 * o, T0.y - uy * r * .6 + ny * r * 1.25 * o, L0 * (o > 0 ? 1.15 : .9), 1.2 * wide, 1, edgeCol);
    const V = { x: T0.x + ux * r * 1.1, y: T0.y + uy * r * 1.1 };
    c.strokeStyle = edgeCol; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 2.2 * wide; c.globalAlpha = Math.min(1, k * 1.1);
    c.beginPath(); c.moveTo(V.x - ux * r * 2.4 + nx * r * 1.5, V.y - uy * r * 2.4 + ny * r * 1.5); c.lineTo(V.x, V.y); c.lineTo(V.x - ux * r * 2.4 - nx * r * 1.5, V.y - uy * r * 2.4 - ny * r * 1.5); c.stroke();
    c.lineWidth = 1 * wide; c.globalAlpha = Math.min(1, k * .35); c.beginPath(); c.ellipse(T0.x - ux * r * 1.8, T0.y - uy * r * 1.8, r * .4, r * 1.5, Math.atan2(uy, ux), -1.25, 1.25); c.stroke();   // nửa elip hở, mờ
    c.shadowBlur = 0;
  }
  c.restore();
}

/* ---------- HÌNH VŨ KHÍ, dùng chung cho góc ngang và góc xoay ----------
   q(s) → {x, y, s} là điểm cách tay trước s px dọc vũ khí, đã chiếu lên màn hình; .s là cỡ theo xa gần. s0..s1: chỉ vẽ một khúc côn.
   Côn theo bảng Thiếu Lâm: gỗ sáng viền than, hai đầu bịt đồng, hai đai mảnh. Đoản đao Tinh Túc: lưỡi cong, chắn tay chữ S, cán quấn đỏ, gân lục. */
function weaponArt(c, kind, D, q, side = 1, s0 = D.seg.from, s1 = D.seg.to) {
  if (kind === 'quyen') return;
  const seg = (a, b, wd, col, off = 0, cap = 'butt') => {
    const A = q(a), B = q(b), L = Math.hypot(B.x - A.x, B.y - A.y) || 1, k = ((A.s ?? 1) + (B.s ?? 1)) / 2;
    let nx = -(B.y - A.y) / L, ny = (B.x - A.x) / L; if (ny > 0) { nx = -nx; ny = -ny; }          // mép sáng luôn ở phía trên
    c.lineCap = cap; c.strokeStyle = col; c.lineWidth = wd * k;
    c.beginPath(); c.moveTo(A.x + nx * off * k, A.y + ny * off * k); c.lineTo(B.x + nx * off * k, B.y + ny * off * k); c.stroke();
  };
  if (kind === 'staff') {
    const F = D.seg.from, T = D.seg.to, len = T - F, e0 = s0 <= F + 1, e1 = s1 >= T - 1, j = 1.5;
    const part = (a, b, f) => { const x = Math.max(a, s0), y = Math.min(b, s1); if (y > x) f(x, y); };
    seg(s0 - (e0 ? 0 : j), s1 + (e1 ? 0 : j), 19, '#2a211b');
    if (e0) seg(F, F + 3, 19, '#2a211b', 0, 'round'); if (e1) seg(T - 3, T, 19, '#2a211b', 0, 'round');
    seg(s0 - (e0 ? 0 : j), s1 + (e1 ? 0 : j), 13, '#d3bd92');
    c.shadowBlur = 0;
    seg(s0 - (e0 ? 0 : j), s1 + (e1 ? 0 : j), 4, '#a58a5f', -4.5); seg(s0 - (e0 ? 0 : j), s1 + (e1 ? 0 : j), 3, '#f7edd6', 3.2);
    for (const [a, b] of [[F, F + 38], [T - 38, T]]) part(a, b, (x, y) => { seg(x, y, 14.5, '#8f5a22'); seg(x, y, 4, '#f0c06a', 4); });   // bịt đồng
    for (const u of [.2, .8]) part(F + len * u - 6.5, F + len * u + 6.5, (x, y) => { seg(x, y, 17.5, '#4a1f1a'); seg(x, y, 4, '#b0523c', 5); });      // đai
    return;
  }
  // đoản đao: điểm cách trục o px về phía lưng lưỡi
  const P = (s, o) => { const A = q(s - 1), B = q(s + 1), L = Math.hypot(B.x - A.x, B.y - A.y) || 1, k = ((A.s ?? 1) + (B.s ?? 1)) / 2; return { x: (A.x + B.x) / 2 + (B.y - A.y) / L * o * side * k, y: (A.y + B.y) / 2 - (B.x - A.x) / L * o * side * k, k }; };
  const path = (L, close) => { c.beginPath(); L.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); if (close) c.closePath(); };
  const h0 = D.handle[0] - 4, b0 = 9, b1 = D.seg.to + 28, N = 10, bow = u => 15 * u * u - 2 * Math.sin(Math.PI * u), wide = u => (7 + 4.2 * Math.sin(Math.PI * Math.min(1, u * .85))) * (u < .5 ? 1 : 1 - ((u - .5) / .5) ** 1.5);   // lưỡi mảnh, thuôn dài, mũi nhọn (DC-47)
  const line = f => Array.from({ length: N + 1 }, (_, i) => { const u = i / N; return P(b0 + (b1 - b0) * u, f(u)); });
  const back = line(u => bow(u) + wide(u) * .55), edge = line(u => bow(u) - wide(u)), vein = line(u => bow(u) + wide(u) * .1).slice(1, -2), k = P(0, 0).k;
  c.lineJoin = 'round'; path([...back, ...edge.slice().reverse()], true);
  c.strokeStyle = '#1b1c22'; c.lineWidth = 4 * k; c.stroke(); c.fillStyle = '#7d8794'; c.fill(); c.shadowBlur = 0;
  path([...edge, ...vein.slice().reverse()], true); c.fillStyle = '#c9d2d9'; c.fill();                 // mảng lưỡi mài sáng
  c.lineCap = 'round'; path(vein); c.strokeStyle = '#39e06c'; c.lineWidth = 2.6 * k; c.stroke();         // gân độc
  seg(h0, 8, 10, '#1b1c22', 0, 'round'); seg(h0, 7, 6, '#8b1e24');
  for (let s = h0 + 5; s < 5; s += 8) seg(s, s + 2.5, 6, '#4d1014');
  const ring = P(h0 - 6, 0); c.beginPath(); c.arc(ring.x, ring.y, 3.8 * k, 0, Math.PI * 2); c.strokeStyle = '#c9a15a'; c.lineWidth = 2.6 * k; c.stroke();
  path([P(13, 15), P(9, 10), P(9, -10), P(4, -16)]); c.strokeStyle = '#1b1c22'; c.lineWidth = 8 * k; c.stroke(); c.strokeStyle = '#d9ae5c'; c.lineWidth = 4.2 * k; c.stroke();
}

/* ---------- vẽ (gọi trong drawActor, trước tay trước để tay che chuôi) ---------- */
function drawOffhand(a, J) {
  const G = a._lost?.B ? null : offGeom(a, J); if (!G) return;
  ctx.save(); ctx.shadowBlur = 0; bladeTrail(ctx, a, a.wtrB || []); ctx.globalAlpha = nhoa(a.wtrB); weaponArt(ctx, a.weapon, G.D, G.at, Math.sign(a.fx) || 1); ctx.restore();
}
// đao quất quá nhanh thì lưỡi nhòa vào vệt sáng, chậm lại mới hiện rõ (DC-47)
const nhoa = H => { const n = H ? H.length : 0; return n < 2 ? 1 : 1 - .78 * Math.min(1, Math.max(0, (Math.hypot(H[n - 1].tip.x - H[n - 2].tip.x, H[n - 1].tip.y - H[n - 2].tip.y) - 62) / 46)); };
function bladeTrail(c, a, H) {
  if (a._gon) { const g = a._gon, m = H.length, q = m >= 3 ? Math.hypot(H[m - 1].tip.x - H[m - 2].tip.x, H[m - 1].tip.y - H[m - 2].tip.y) : 0; if (q > 14) arcTrail(c, H.map(h => ({ t: h.tip, m: h.mid, g: h.g })), g.col, Math.min(1, (q - 14) / 26) * g.k, g.edge, g.wide, g.fill); return; }
  if (H.length >= 3 && H[0].g) { const m = H.length, q = Math.hypot(H[m - 1].tip.x - H[m - 2].tip.x, H[m - 1].tip.y - H[m - 2].tip.y); if (q > 14) arcTrail(c, H.map(h => ({ t: h.tip, m: h.mid, g: h.g })), a._vet || a.color, Math.min(1, (q - 14) / 26) * (a._mo ?? 1), '#ffffff', 1, .2); return; }   // gọn: cung mượt như đao tay trước, không ghép từng mảnh tứ giác (DC-37)
  const n = H.length, v = n >= 2 ? Math.hypot(H[n - 1].tip.x - H[n - 2].tip.x, H[n - 1].tip.y - H[n - 2].tip.y) : 0; if (n < 3 || v <= 10) return;
  const k = Math.min(1, (v - 10) / 26); c.save(); c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; c.fillStyle = a.color;
  for (let i = 1; i < n; i++) {
    c.globalAlpha = (i / n) ** 1.6 * .5 * k; c.beginPath(); c.moveTo(H[i - 1].tip.x, H[i - 1].tip.y); c.lineTo(H[i].tip.x, H[i].tip.y); c.lineTo(H[i].mid.x, H[i].mid.y); c.lineTo(H[i - 1].mid.x, H[i - 1].mid.y); c.closePath(); c.fill();
    c.globalAlpha = (i / n) ** 1.3 * .9 * k; c.strokeStyle = '#ffffff'; c.lineWidth = 2 + 6 * (i / n) * k; c.beginPath(); c.moveTo(H[i - 1].tip.x, H[i - 1].tip.y); c.lineTo(H[i].tip.x, H[i].tip.y); c.stroke();
  }
  c.restore();
}
const VET_K = {};                                               // độ đậm vệt côn khung trước, theo mã người: lúc vẽ chỉ có bản sao của người
function drawWeaponV2(a, J) {
  const G = a._lost?.F ? null : weaponGeom(a, J); if (!G) return;
  const D = G.D, c = ctx;
  c.save(); c.shadowBlur = 0; c.lineCap = 'round';
  // VỆT CHÉM kiểu game 2D: dải lưỡi liềm từ 35% lưỡi tới mũi, màu nhân vật, viền mũi trắng sáng; đậm theo tốc độ
  const H = a.wtr || [], n0 = H.length;
  const sp = n0 >= 2 && !H[n0 - 1].dung ? Math.hypot(H[n0 - 1].tip.x - H[n0 - 2].tip.x, H[n0 - 1].tip.y - H[n0 - 2].tip.y) : 0;
  const con = WEAPON_DEFS[a.weapon]?.twoHand, kv = con && H[n0 - 1]?.lui ? 0 : Math.max(Math.min(1, Math.max(0, sp - 14) / 26), con ? (VET_K[a.id] || 0) * .9 : 0); VET_K[a.id] = kv;   // côn lấy đà: tắt vệt; ra đòn: phai chậm      // côn: vệt phai dần 4-5 khung sau nhát, không tắt ngay lúc đầu côn dừng (DC-21)
  if (n0 >= 3 && kv > .03 && a._gon) { const g = a._gon; arcTrail(c, H.map(q => ({ t: q.tip, m: q.mid, g: q.g, lui: q.lui, toi: q.toi })), g.col, kv * g.k, g.edge, g.wide, g.fill); }
  else if (n0 >= 3 && kv > .03) arcTrail(c, H.map(q => ({ t: q.tip, m: q.mid, g: q.g, lui: q.lui, toi: q.toi })), a._vet || a.color || '#9fd8ff', kv * (a._mo ?? 1), a.weapon === 'staff' ? '#fff4d0' : '#ffffff', a.weapon === 'staff' ? 2.3 : 1, a.weapon === 'staff' ? .5 : ARC.fill);
  if (a._bong && n0 >= 3) {                                     // bóng côn (flow.bongcon): 2-3 cây côn mờ ở chỗ cũ, ra chất vạn ảnh (DC-23)
    const tl = (a._dau ?? 1) > 0 ? -D.seg.from / D.seg.to : D.seg.to / -D.seg.from;
    for (const [j, al] of [[n0 - 3, .34], [n0 - 5, .2], [n0 - 2, .45]]) {
      const q = H[j]; if (!q || !q.g || q.lui) continue;
      const L = Math.hypot(q.tip.x - q.g.x, q.tip.y - q.g.y) || 1, ux = (q.tip.x - q.g.x) / L, uy = (q.tip.y - q.g.y) / L, e = { x: q.g.x - ux * L * tl, y: q.g.y - uy * L * tl };
      c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = al * (a._bong.k ?? 1); c.lineCap = 'round'; c.shadowColor = a._vet || a.color || '#9fd8ff'; c.shadowBlur = 14;
      c.strokeStyle = a._vet || a.color || '#9fd8ff'; c.lineWidth = 13; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(q.tip.x, q.tip.y); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3; c.globalAlpha *= .8; c.beginPath(); c.moveTo(e.x, e.y); c.lineTo(q.tip.x, q.tip.y); c.stroke(); c.restore();
    }
  }
  if (sp > 18) { c.shadowColor = a._gon?.col || a.color || '#9fd8ff'; c.shadowBlur = Math.min(a._gon ? 18 : 30, sp * 0.8); }   // lưỡi phát sáng khi đang vung
  const line = (p, q, wd, col) => { c.strokeStyle = col; c.lineWidth = wd; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); };
  const n = { x: -G.dir.y, y: G.dir.x };                       // pháp tuyến (độ cong lưỡi)
  if (a.weapon === 'katana') {
    line(G.at(D.handle[0]), G.at(D.handle[1]), 11, '#24242a');                                  // chuôi quấn
    for (let s = D.handle[0] + 8; s < D.handle[1]; s += 10) line(G.at(s), G.at(s + 3), 11, '#5b4630');
    const tb = G.at(9); line({ x: tb.x - n.x * 15, y: tb.y - n.y * 15 }, { x: tb.x + n.x * 15, y: tb.y + n.y * 15 }, 7, '#c9a227');   // chắn tay
    const b0 = G.at(12), b1 = G.tip, mid = G.at((12 + D.seg.to) / 2), bend = 10 * (Math.sign(a.fx) || 1);
    const gr = c.createLinearGradient(b0.x, b0.y, b1.x, b1.y); gr.addColorStop(0, '#aab8c8'); gr.addColorStop(1, '#f2f6fb');
    c.strokeStyle = gr; c.lineWidth = 10; c.beginPath(); c.moveTo(b0.x, b0.y);
    c.quadraticCurveTo(mid.x - n.x * bend, mid.y - n.y * bend, b1.x, b1.y); c.stroke();
    c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(b0.x - n.x * 3, b0.y - n.y * 3);   // mép lưỡi sáng
    c.quadraticCurveTo(mid.x - n.x * (bend + 3), mid.y - n.y * (bend + 3), b1.x, b1.y); c.stroke();       // lưỡi cong nhẹ
  } else {
    if (!D.twoHand) c.globalAlpha = nhoa(H);
    weaponArt(c, a.weapon, D, G.at, Math.sign(a.fx) || 1); c.globalAlpha = 1;
    if (D.twoHand && a._nung > .02) {                          // flow.nung: nội công dồn vào, cả cây côn rực như thanh sắt nung
      c.save(); c.lineCap = 'round'; c.shadowColor = '#ff3a08'; c.shadowBlur = 46 * a._nung;
      for (const [wd, col, al] of [[26, '#b81400', .5], [15, '#f0300a', 1], [5, '#ffa03c', 1]]) { c.globalAlpha = al * a._nung; line(G.at(D.seg.from), G.at(D.seg.to), wd, col); }
      c.restore();
    }
    if (a._off) {                                              // đao thứ hai ở tay sau, bắt chéo để đỡ (flow.offhand)
      const h = J.handB, f = Math.sign(a.fx) || 1, d = { x: -Math.cos(a._off) * f, y: -Math.sin(a._off) };
      weaponArt(c, a.weapon, D, s => ({ x: h.x + d.x * s, y: h.y + d.y * s }), -f);
    }
  }
  c.restore();
}
