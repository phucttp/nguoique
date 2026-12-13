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
    seg: { from: -210, to: 200, r: 11 },                   // cả cây gậy đều đánh / chắn được
    handle: null,
    idle: (b, b2) => ({ hFx: 92, hFy: 40 + b2 * 4, hBx: 30, hBy: 70, wAng: -0.22 + b2 * 0.03, lean: 0.1, pelvisH: 214 + b * 4, fFx: 100, fBx: -96 }),
  },
  knife: {
    name: 'Dao găm', twoHand: false, spacing: 0, mass: 0.08, reach: 100,
    seg: { from: 8, to: 100, r: 6 },
    handle: [-24, 8],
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
    H.push({ tip: { ...G.tip }, mid: G.at(Math.max(G.D.seg.from, G.D.seg.to * 0.35)) }); if (H.length > 10) H.shift();
  }
}

/* ---------- vẽ (gọi trong drawActor, trước tay trước để tay che chuôi) ---------- */
function drawWeaponV2(a, J) {
  const G = weaponGeom(a, J); if (!G) return;
  const D = G.D, c = ctx;
  c.save(); c.shadowBlur = 0; c.lineCap = 'round';
  // VỆT CHÉM kiểu game 2D: dải lưỡi liềm từ 35% lưỡi tới mũi, màu nhân vật, viền mũi trắng sáng; đậm theo tốc độ
  const H = a.wtr || [], n0 = H.length;
  const sp = n0 >= 2 ? Math.hypot(H[n0 - 1].tip.x - H[n0 - 2].tip.x, H[n0 - 1].tip.y - H[n0 - 2].tip.y) : 0;
  if (n0 >= 3 && sp > 10) {
    const k = Math.min(1, (sp - 10) / 26), col = a.color || '#9fd8ff';
    c.globalCompositeOperation = 'lighter';
    c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 24 * k;
    for (let i = 1; i < n0; i++) {                                     // dải màu: mờ dần về cuối vệt
      c.globalAlpha = (i / n0) ** 1.6 * 0.55 * k;
      c.beginPath(); c.moveTo(H[i - 1].tip.x, H[i - 1].tip.y); c.lineTo(H[i].tip.x, H[i].tip.y); c.lineTo(H[i].mid.x, H[i].mid.y); c.lineTo(H[i - 1].mid.x, H[i - 1].mid.y); c.closePath(); c.fill();
    }
    c.shadowBlur = 0; c.strokeStyle = '#ffffff'; c.lineCap = 'round';
    for (let i = 1; i < n0; i++) {                                     // mép sắc: đường mũi trắng, dày dần
      c.globalAlpha = (i / n0) ** 1.3 * 0.95 * k; c.lineWidth = 2 + 7 * (i / n0) * k;
      c.beginPath(); c.moveTo(H[i - 1].tip.x, H[i - 1].tip.y); c.lineTo(H[i].tip.x, H[i].tip.y); c.stroke();
    }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
  }
  if (sp > 18) { c.shadowColor = a.color || '#9fd8ff'; c.shadowBlur = Math.min(30, sp * 0.8); }   // lưỡi phát sáng khi đang vung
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
  } else if (a.weapon === 'staff') {
    line(G.base, G.tip, 15, '#8a5a2b'); c.shadowBlur = 0; line(G.at(D.seg.from + 6), G.at(D.seg.to - 6), 4, 'rgba(255,220,170,0.35)');   // gân sáng
    line(G.base, G.at(D.seg.from + 24), 17, '#4e3218'); line(G.at(D.seg.to - 24), G.tip, 17, '#4e3218');    // 2 đầu bọc
  } else if (a.weapon === 'knife') {
    line(G.at(D.handle[0]), G.at(D.handle[1]), 11, '#3a2a1a');
    const b0 = G.at(9), b1 = G.tip;
    c.fillStyle = '#e6ecf2'; c.beginPath();
    c.moveTo(b0.x + n.x * 8, b0.y + n.y * 8); c.lineTo(b1.x, b1.y); c.lineTo(b0.x - n.x * 6, b0.y - n.y * 6); c.closePath(); c.fill();
    c.shadowBlur = 0; line(b0, b1, 1.5, '#ffffff');
  }
  c.restore();
}
