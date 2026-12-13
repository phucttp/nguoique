/* ================= combat/spatial.js — Phase 1: NHẬN THỨC KHÔNG GIAN =================
   Chỉ ĐỌC khung xương đã giải (a.J sau solve) → không đổi hành vi engine.
   Mọi hệ sau (va chạm, đỡ/né, tiếp xúc, vật lý) dựng trên các hàm ở đây.

   Hệ toạ độ: canvas (x phải, y XUỐNG). a.x = gốc (giữa 2 chân), a.ground = mặt đất, a.yOff < 0 = đang bay.
   Thân người = tập CAPSULE (đoạn thẳng + bán kính) khớp với nét vẽ: đầu (tròn), thân, 2 cánh tay × 2 khúc, 2 chân × 2 khúc. */

/* bán kính ≈ nửa nét vẽ + 2px (xem drawActor: thân 23, tay 19, chân 21, đầu headR) */
const BODY_PARTS = {
  head:      { a: 'head',      b: 'head',   r: DIM.headR, group: 'head' },
  torso:     { a: 'neck',      b: 'pelvis', r: 14,        group: 'torso' },
  upperArmF: { a: 'shoulderF', b: 'elbowF', r: 11,        group: 'armF' },
  foreArmF:  { a: 'elbowF',    b: 'handF',  r: 11,        group: 'armF' },
  upperArmB: { a: 'shoulderB', b: 'elbowB', r: 11,        group: 'armB' },
  foreArmB:  { a: 'elbowB',    b: 'handB',  r: 11,        group: 'armB' },
  thighF:    { a: 'pelvis',    b: 'kneeF',  r: 12,        group: 'legF' },
  shinF:     { a: 'kneeF',     b: 'footF',  r: 12,        group: 'legF' },
  thighB:    { a: 'pelvis',    b: 'kneeB',  r: 12,        group: 'legB' },
  shinB:     { a: 'kneeB',     b: 'footB',  r: 12,        group: 'legB' },
};
const CORE_PARTS = ['head', 'torso'];                         // "cơ thể" để đo khoảng cách thân–thân / chống chồng

/* tầm với tối đa tính từ gốc chi (vai / hông) */
const REACH = { arm: DIM.upper + DIM.fore, leg: DIM.thigh + DIM.shin };
const LIMB_ORIGIN = { handF: 'shoulderF', handB: 'shoulderB', footF: 'pelvis', footB: 'pelvis', kneeF: 'pelvis', kneeB: 'pelvis' };
const LIMB_REACH = { handF: REACH.arm, handB: REACH.arm, footF: REACH.leg, footB: REACH.leg, kneeF: DIM.thigh, kneeB: DIM.thigh };

/* ---------- hình học cơ bản ---------- */
/* khoảng cách gần nhất giữa 2 đoạn thẳng P1P2 và Q1Q2 → { d, p, q } (p trên đoạn 1, q trên đoạn 2) */
function segSegClosest(P1, P2, Q1, Q2) {
  const ux = P2.x - P1.x, uy = P2.y - P1.y, vx = Q2.x - Q1.x, vy = Q2.y - Q1.y, wx = P1.x - Q1.x, wy = P1.y - Q1.y;
  const a = ux * ux + uy * uy, b = ux * vx + uy * vy, c = vx * vx + vy * vy, d = ux * wx + uy * wy, e = vx * wx + vy * wy;
  const D = a * c - b * b, EPS = 1e-9;
  let s, t;
  if (a < EPS && c < EPS) { s = 0; t = 0; }
  else if (a < EPS) { s = 0; t = clamp01(e / c); }
  else if (c < EPS) { t = 0; s = clamp01(-d / a); }
  else {
    s = D > EPS ? clamp01((b * e - c * d) / D) : 0;
    t = (b * s + e) / c;
    if (t < 0) { t = 0; s = clamp01(-d / a); } else if (t > 1) { t = 1; s = clamp01((b - d) / a); }
  }
  const p = { x: P1.x + ux * s, y: P1.y + uy * s }, q = { x: Q1.x + vx * t, y: Q1.y + vy * t };
  return { d: Math.hypot(p.x - q.x, p.y - q.y), p, q };
}
function pointSegClosest(P, A, B) { return segSegClosest(P, P, A, B); }

/* capsule của 1 bộ phận từ khung xương J (J mặc định = a.J; truyền J nội suy khi vẽ) */
function getCapsule(a, part, J = a.J) {
  const d = BODY_PARTS[part]; if (!d || !J || !J[d.a] || !J[d.b]) return null;
  return { part, group: d.group, A: J[d.a], B: J[d.b], r: d.r };
}
function getCapsules(a, parts = Object.keys(BODY_PARTS), J = a.J) { return parts.map(p => getCapsule(a, p, J)).filter(Boolean); }

/* khoảng cách BỀ MẶT giữa 2 capsule (âm = lồng vào nhau, độ sâu xuyên) */
function capsuleDistance(c1, c2) {
  const k = segSegClosest(c1.A, c1.B, c2.A, c2.B);
  return { d: k.d - c1.r - c2.r, p: k.p, q: k.q, a: c1.part, b: c2.part };
}

/* ---------- vị trí bộ phận ---------- */
/* khớp trong J (head, neck, shoulderF, handF, kneeB, footF…) hoặc điểm tổng hợp:
   face, chest, body/belly, legs, com (trọng tâm), root (gốc trên đất), groundF/groundB (điểm chân chạm đất) */
function getBodyPartPosition(a, part, J = a.J) {
  if (!J) return { x: a.x, y: a.ground + (a.yOff || 0) };
  if (J[part] && J[part].x != null) return { x: J[part].x, y: J[part].y };
  switch (part) {
    case 'face': return { x: J.head.x, y: J.head.y + 10 };
    case 'chest': return { x: lerp(J.neck.x, J.pelvis.x, 0.25), y: lerp(J.neck.y, J.pelvis.y, 0.25) };
    case 'body': case 'belly': return { x: lerp(J.neck.x, J.pelvis.x, 0.6), y: lerp(J.neck.y, J.pelvis.y, 0.6) };
    case 'legs': return { x: (J.kneeF.x + J.kneeB.x) / 2, y: (J.kneeF.y + J.kneeB.y) / 2 };
    case 'com': return getCenterOfMass(a, J);
    case 'root': return { x: a.x, y: a.ground };
    case 'side': return { x: lerp(J.neck.x, J.pelvis.x, 0.5), y: lerp(J.neck.y, J.pelvis.y, 0.5) };
  }
  return null;
}

/* trọng tâm gần đúng theo tỉ lệ khối lượng người (đầu 8%, thân 50%, mỗi tay 5%, mỗi chân 16%) */
function getCenterOfMass(a, J = a.J) {
  const mid = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const parts = [
    [J.head, 0.08], [mid(J.neck, J.pelvis), 0.50],
    [mid(J.shoulderF, J.handF), 0.05], [mid(J.shoulderB, J.handB), 0.05],
    [mid(J.pelvis, J.footF), 0.16], [mid(J.pelvis, J.footB), 0.16],
  ];
  let x = 0, y = 0; for (const [p, m] of parts) { x += p.x * m; y += p.y * m; }
  return { x, y };
}

/* ---------- hướng, vận tốc, độ cao ---------- */
function getFacingDirection(a) {
  const J = a.J, P = a.prevJ;
  const vx = J && P ? (J.pelvis.x - P.pelvis.x) / DT : 0, vy = J && P ? (J.pelvis.y - P.pelvis.y) / DT : 0;
  return { facing: Math.sign(a.fx) || 1, moving: Math.abs(vx) > 30 ? Math.sign(vx) : 0, vx, vy };
}
/* độ cao so với đất: gốc (yOff) và bàn chân thấp nhất */
function getAirHeight(a) {
  const J = a.J;
  const footY = J ? Math.max(J.footF.y, J.footB.y) : a.ground;
  return { root: Math.max(0, -(a.yOff || 0)), feet: Math.max(0, a.ground - footY), airborne: (a.yOff || 0) < -25 };
}
/* chân trụ: bàn chân chạm đất (≤ 14px). Trả 'both' | 'footF' | 'footB' | null (đang bay) */
function getSupportFoot(a) {
  const J = a.J; if (!J) return 'both';
  const f = J.footF.y >= a.ground - 14, b = J.footB.y >= a.ground - 14;
  return f && b ? 'both' : f ? 'footF' : b ? 'footB' : null;
}

/* ---------- khoảng cách & vị trí tương đối ---------- */
/* mode 'root': |Δx| gốc · 'body': bề mặt đầu+thân gần nhất · 'parts': bề mặt 2 bộ phận bất kỳ gần nhất */
function getDistance(a, b, mode = 'root') {
  if (mode === 'root') return Math.abs(b.x - a.x);
  const pa = mode === 'body' ? CORE_PARTS : Object.keys(BODY_PARTS), pb = pa;
  let best = null;
  for (const c1 of getCapsules(a, pa)) for (const c2 of getCapsules(b, pb)) {
    const k = capsuleDistance(c1, c2); if (!best || k.d < best.d) best = k;
  }
  return best;                                                // { d, p, q, a: partA, b: partB }
}
function getRelativePosition(a, b) {
  const ca = a.J ? getCenterOfMass(a) : { x: a.x, y: a.ground }, cb = b.J ? getCenterOfMass(b) : { x: b.x, y: b.ground };
  const dx = b.x - a.x, side = Math.sign(dx) || 1, f = Math.sign(a.fx) || 1;
  return {
    dx, dy: cb.y - ca.y, side,                                  // side: +1 = b ở bên phải a
    inFront: side === f,                                        // b nằm trước mặt a
    facingEachOther: side === f && -side === (Math.sign(b.fx) || 1),
    heightDiff: getAirHeight(b).root - getAirHeight(a).root,    // > 0: b cao hơn a
  };
}

/* ---------- tầm đánh ---------- */
/* chi tấn công của 1 đòn: clip mocap có meta.limb; chiêu engine suy ra từ tư thế lúc ra đòn (chi duỗi xa nhất) */
const ATTACK_LIMB_OVERRIDE = { knee: 'kneeF', flyingKnee: 'kneeF', push: 'handF', grapple: 'handF' };
const _limbCache = {};
function getAttackSpec(action) {
  if (_limbCache[action]) return _limbCache[action];
  let spec = null;
  if (typeof hasMocap === 'function' && hasMocap() && MOCAP.tracks[action] && MOCAP.tracks[action].meta) {
    const M = MOCAP.tracks[action].meta;
    spec = { limb: M.limb || 'footF', impact: M.hit != null ? M.hit / M.duration : 0.5, travel: Math.abs(M.rootAtHit || 0), mocap: true };
  } else if (MOVES[action] && MOVES[action].keys) {
    const d = MOVES[action], p = typeof impactFrac === 'function' ? impactFrac(action) : 0.5;
    let limb = ATTACK_LIMB_OVERRIDE[action];
    if (!limb) {
      const I = idlePose(0, 0, 'none'), P = sampleKeys(d.keys, p, I);
      const ext = {
        handF: Math.hypot(P.hFx, P.hFy) - Math.hypot(I.hFx, I.hFy),
        handB: Math.hypot(P.hBx, P.hBy) - Math.hypot(I.hBx, I.hBy),
        footF: (P.fFx - I.fFx) + (I.fFy - P.fFy) * 0.6,
        footB: (P.fBx - I.fBx) + (I.fBy - P.fBy) * 0.6,
      };
      limb = Object.keys(ext).reduce((m, k) => ext[k] > ext[m] ? k : m, 'handF');
    }
    spec = { limb, impact: p, travel: d.root ? Math.abs(d.root.dx || 0) : 0, mocap: false };
  }
  return (_limbCache[action] = spec);
}
function getReachDistance(a, limb) {
  const o = a.J ? getBodyPartPosition(a, LIMB_ORIGIN[limb] || 'shoulderF') : { x: a.x, y: a.ground - 300 };
  const wr = typeof WEAPON_DEFS !== 'undefined' && /^hand/.test(limb) && WEAPON_DEFS[a.weapon] ? WEAPON_DEFS[a.weapon].reach : 0;   // vũ khí nối dài tầm tay
  return { origin: o, reach: (LIMB_REACH[limb] || REACH.arm) + wr, limb };
}
/* đòn `action` (hoặc tên chi) của a có tới vùng `region` của b không?
   opts.travel: quãng gốc được phép tiến thêm (mặc định = quãng của chính đòn); opts.tol: dung sai px (mặc định 20).
   → { ok, dist, reach, gap (>0 = còn thiếu bao nhiêu px), limb, point } */
function isWithinAttackRange(a, b, action, region = 'chest', opts = {}) {
  const spec = LIMB_REACH[action] ? { limb: action, travel: 0 } : getAttackSpec(action);
  if (!spec) return { ok: false, gap: Infinity, reason: 'không rõ đòn' };
  const { origin, reach } = getReachDistance(a, spec.limb);
  const pt = getBodyPartPosition(b, region) || getBodyPartPosition(b, 'chest');
  const travel = opts.travel ?? spec.travel ?? 0, tol = opts.tol ?? 20;
  const dx = pt.x - origin.x, dy = pt.y - origin.y, side = Math.sign(dx) || 1;
  const dist = Math.hypot(Math.max(0, Math.abs(dx) - travel), dy);   // gốc tiến thêm `travel` theo phương ngang
  const gap = dist - reach;
  return { ok: gap <= tol, dist: Math.hypot(dx, dy), reach, gap, travel, limb: spec.limb, point: pt, side };
}
/* tay a có túm được bộ phận `part` của b không (wrist→handF/handB, neck, shoulder, waist→pelvis, leg→kneeF, ankle→footF) */
const GRAB_PARTS = { wrist: 'handF', forearm: 'elbowF', shoulder: 'shoulderF', neck: 'neck', waist: 'pelvis', leg: 'kneeF', ankle: 'footF', head: 'head' };
function isWithinGrabRange(a, b, part = 'shoulder', opts = {}) {
  const tp = getBodyPartPosition(b, GRAB_PARTS[part] || part); if (!tp) return { ok: false, gap: Infinity };
  let best = null;
  for (const h of ['handF', 'handB']) {
    const { origin, reach } = getReachDistance(a, h);
    const dist = Math.hypot(tp.x - origin.x, tp.y - origin.y), gap = dist - reach * 0.95;   // túm cần tay hơi gập
    if (!best || gap < best.gap) best = { ok: gap <= (opts.tol ?? 10), dist, reach, gap, hand: h, point: tp };
  }
  return best;
}

/* ảnh chụp toàn bộ quan hệ không gian của 2 nhân vật (debug + test) */
function getSpatialSnapshot(a, b) {
  return {
    root: getDistance(a, b, 'root'), body: getDistance(a, b, 'body'), parts: getDistance(a, b, 'parts'),
    rel: getRelativePosition(a, b), facingA: getFacingDirection(a), facingB: getFacingDirection(b),
    airA: getAirHeight(a), airB: getAirHeight(b), supportA: getSupportFoot(a), supportB: getSupportFoot(b),
    comA: getCenterOfMass(a), comB: getCenterOfMass(b),
  };
}

/* ---------- lớp DEBUG va chạm (ô "va chạm" / #cdebug) ---------- */
function drawCombatDebug(w, Js) {
  const A = w.actors; if (!A.length) return;
  ctx.save();
  ctx.font = '600 24px ui-monospace,Consolas,monospace'; ctx.textAlign = 'center'; ctx.lineCap = 'round';
  A.forEach((a, i) => {
    const J = Js[i]; if (!J) return;
    // capsule hitbox
    for (const c of getCapsules(a, undefined, J)) {
      ctx.strokeStyle = c.group === 'head' || c.group === 'torso' ? 'rgba(255,80,80,.75)' : 'rgba(120,200,255,.6)';
      ctx.lineWidth = 2;
      const dx = c.B.x - c.A.x, dy = c.B.y - c.A.y, L = Math.hypot(dx, dy), an = Math.atan2(dy, dx);
      ctx.beginPath();
      if (L < 1) ctx.arc(c.A.x, c.A.y, c.r, 0, TAU);
      else { ctx.arc(c.A.x, c.A.y, c.r, an + Math.PI / 2, an + 3 * Math.PI / 2); ctx.arc(c.B.x, c.B.y, c.r, an - Math.PI / 2, an + Math.PI / 2); ctx.closePath(); }
      ctx.stroke();
    }
    // tầm với (tay trước từ vai, chân từ hông)
    ctx.setLineDash([5, 9]); ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,235,59,.45)'; ctx.beginPath(); ctx.arc(J.shoulderF.x, J.shoulderF.y, REACH.arm, 0, TAU); ctx.stroke();
    ctx.strokeStyle = 'rgba(118,255,3,.35)'; ctx.beginPath(); ctx.arc(J.pelvis.x, J.pelvis.y, REACH.leg, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    // gốc + trọng tâm + chân trụ
    const com = getCenterOfMass(a, J), sup = getSupportFoot(a);
    ctx.fillStyle = '#ff00ff'; ctx.beginPath(); ctx.arc(com.x, com.y, 9, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#ff00ff'; ctx.beginPath(); ctx.moveTo(com.x, com.y); ctx.lineTo(com.x, a.ground); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a.x - 22, a.ground); ctx.lineTo(a.x + 22, a.ground); ctx.moveTo(a.x, a.ground - 12); ctx.lineTo(a.x, a.ground + 12); ctx.stroke();
    for (const k of ['footF', 'footB']) if (sup === 'both' || sup === k) { ctx.fillStyle = '#00e676'; ctx.fillRect(J[k].x - 14, a.ground - 4, 28, 8); }
    // hướng mặt + trạng thái
    const f = Math.sign(a.fx) || 1, air = getAirHeight(a);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(J.head.x, J.head.y - 64); ctx.lineTo(J.head.x + f * 40, J.head.y - 64); ctx.lineTo(J.head.x + f * 30, J.head.y - 72); ctx.stroke();
    const st = typeof combatStateOf === 'function' ? combatStateOf(a, w) : (a.motion ? (a.motion.def ? a.motion.def.key : a.motion.type) : a.stance);
    ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillText(`${a.id} · ${st}${air.airborne ? ` · bay ${Math.round(air.root)}` : ''}`, J.head.x, J.head.y - 112);
  });
  // Phase 2: bề mặt đánh trong khung tiếp xúc (cam) + nhãn kết quả va chạm gần đây tại điểm chạm
  for (const r of (w.attacks || [])) {
    if (w.t < r.t0 || w.t > r.t1 || typeof strikeShapes !== 'function') continue;
    for (const c of strikeShapes(r.a, r.limb, null)) {
      ctx.strokeStyle = 'rgba(255,145,0,.95)'; ctx.lineWidth = 2 * c.r; ctx.globalAlpha = 0.45;
      ctx.beginPath(); ctx.moveTo(c.A.x, c.A.y); ctx.lineTo(c.B.x + 0.01, c.B.y); ctx.stroke(); ctx.globalAlpha = 1;
    }
  }
  // Phase 3: điểm tiếp xúc (nắm = xanh lơ, giữ = vàng, giậm = xanh lá) + sai số
  for (const c of (w.activeContacts || [])) {
    if (!c.pt || !c.at) continue;
    const col = c.kind === 'plant' ? '#00e676' : c.kind === 'hold' ? '#ffd600' : '#18ffff';
    ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(c.pt.x, c.pt.y, 12, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(c.at.x, c.at.y); ctx.lineTo(c.pt.x, c.pt.y); ctx.stroke();
    if (c.err > 3) { ctx.fillStyle = '#ff1744'; ctx.fillText(`hụt ${Math.round(c.err)}px`, c.pt.x, c.pt.y + 34); }
  }
  for (const a of A) if (a._fl) for (const k of ['footF', 'footB']) if (a._fl[k].pin != null) {   // chân trụ đang khoá
    ctx.strokeStyle = '#00e676'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(a._fl[k].pin - 16, a.ground + 10); ctx.lineTo(a._fl[k].pin + 16, a.ground + 10); ctx.stroke();
  }
  const LBL = { hit: ['TRÚNG', '#ff1744'], block: ['ĐỠ', '#40c4ff'], parry: ['GẠT', '#40c4ff'], dodged: ['NÉ', '#00e676'], whiff: ['HỤT', '#bdbdbd'], clash: ['ĐỤNG', '#ffd600'] };
  for (const e of (w.hitLog || [])) {
    if (w.t - e.t > 0.6 || !LBL[e.result]) continue;
    const [txt, col] = LBL[e.result], at = e.x != null ? { x: e.x, y: e.y } : (w.byId[e.b] && w.byId[e.b].J ? w.byId[e.b].J.head : null);
    if (!at) continue;
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(at.x, at.y, 22, 0, TAU); ctx.stroke();
    ctx.fillStyle = col; ctx.fillText(`${txt}${e.region ? ' ' + e.region : ''}`, at.x, at.y - 34);
  }
  // khoảng cách 2 người: gốc + bề mặt thân gần nhất
  if (A.length >= 2 && Js[0] && Js[1]) {
    const a = A[0], b = A[1];
    const body = (() => { let best = null; for (const c1 of getCapsules(a, CORE_PARTS, Js[0])) for (const c2 of getCapsules(b, CORE_PARTS, Js[1])) { const k = capsuleDistance(c1, c2); if (!best || k.d < best.d) best = k; } return best; })();
    const gy = Math.max(a.ground, b.ground) + 60;
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(a.x, gy); ctx.lineTo(b.x, gy); ctx.moveTo(a.x, gy - 10); ctx.lineTo(a.x, gy + 10); ctx.moveTo(b.x, gy - 10); ctx.lineTo(b.x, gy + 10); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.fillText(`gốc ${Math.round(Math.abs(b.x - a.x))}px`, (a.x + b.x) / 2, gy + 34);
    if (body) {
      const tied = typeof pairedWith === 'function' && pairedWith(w, a, b), pen = body.d < 0 && !tied;
      ctx.strokeStyle = pen ? '#ff1744' : tied && body.d < 0 ? '#18ffff' : '#ffeb3b'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(body.p.x, body.p.y); ctx.lineTo(body.q.x, body.q.y); ctx.stroke();
      ctx.fillStyle = pen ? '#ff1744' : tied && body.d < 0 ? '#18ffff' : '#ffeb3b';
      ctx.fillText(pen ? `XUYÊN ${Math.round(-body.d)}px` : tied && body.d < 0 ? 'chạm (ghép đôi)' : `thân ${Math.round(body.d)}px`, (body.p.x + body.q.x) / 2, (body.p.y + body.q.y) / 2 - 14);
    }
  }
  ctx.restore();
}
