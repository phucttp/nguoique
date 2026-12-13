/* ================= combat/contacts.js — Phase 3: TIẾP XÚC + CHỐNG XUYÊN =================
   Chỉ dùng khi combat:'v2'. Chạy SAU khi các nhân vật cập nhật & giải khung xương, trong CÙNG frame:
     1. sân (soft clamp)
     2. tách thân theo capsule (đầu/thân không lồng nhau; có tính người nằm) — thay luật "gốc ≥150px"
     3. điểm tiếp xúc: tay nắm / chân giậm ghim đúng điểm trên thân đối thủ bằng IK (không trễ 1 frame → không tuột)
        - nắm quá tầm tay → kéo gốc người nắm theo (không tuột, không duỗi tay quá dài)
     4. khoá chân trụ: bàn chân đã chạm đất đứng yên khi xoay/đổi tư thế; nhấc lên mới nhả (hoà dần, không giật)
     5. va chạm đòn (hit.js) — trước bước 6 để đòn vẫn được phát hiện
     6. chống chi xuyên thân: nắm đấm/bàn chân lọt vào đầu/thân đối thủ → đẩy ra bề mặt (IK lại)
   Mỗi tiếp xúc: { kind, src, srcPart, tgt, tgtPart, u, n, t0, t1, state } — n = hướng pháp tuyến cục bộ phía người nắm. */

const LIMB_CHAIN = {
  handF: ['shoulderF', 'elbowF', DIM.upper, DIM.fore], handB: ['shoulderB', 'elbowB', DIM.upper, DIM.fore],
  footF: ['pelvis', 'kneeF', DIM.thigh, DIM.shin],     footB: ['pelvis', 'kneeB', DIM.thigh, DIM.shin],
};
const TIP_R = { handF: 14, handB: 14, footF: 14, footB: 14 };
const HOLD_PARTS = {                                         // bộ phận nắm → (capsule, u dọc capsule)
  wrist: ['foreArm', 0.9], forearm: ['foreArm', 0.5], elbow: ['upperArm', 1], shoulder: ['torso', 0.06], neck: ['torso', 0.0],
  chest: ['torso', 0.3], torso: ['torso', 0.4], waist: ['torso', 0.92], leg: ['thigh', 0.6], knee: ['thigh', 1], ankle: ['shin', 0.88], head: ['head', 0],
};

/* đặt đầu chi `end` của a tới `target` bằng IK 2 khúc; giữ hướng gập gần khớp giữa hiện tại. Trả điểm thật đạt được + phần thiếu */
function reachTo(a, end, target) {
  const J = a.J, [root, mid, l1, l2] = LIMB_CHAIN[end], R = J[root];
  const s1 = ik2(R.x, R.y, target.x, target.y, l1, l2, 1), s2 = ik2(R.x, R.y, target.x, target.y, l1, l2, -1);
  const cur = J[mid], d1 = Math.hypot(s1.j.x - cur.x, s1.j.y - cur.y), d2 = Math.hypot(s2.j.x - cur.x, s2.j.y - cur.y);
  const k = d1 <= d2 ? s1 : s2;
  J[mid] = k.j; J[end] = k.e;
  const AS = a.arm && (end === 'handF' ? a.arm.F : end === 'handB' ? a.arm.B : null);
  if (AS) { AS.x = k.e.x; AS.y = k.e.y; AS.vx = AS.vy = 0; }     // lò xo quán tính tay bắt đầu lại từ chỗ đang nắm → nhả ra không giật
  return { at: k.e, short: Math.hypot(target.x - k.e.x, target.y - k.e.y) };
}
/* dời cả người (gốc + khung xương + gốc chuyển động) theo phương ngang */
function shiftActor(a, dx) {
  if (!dx) return;
  a.x += dx; const m = a.motion; if (m) { if (m.fx != null) m.fx += dx; if (m.tx != null) m.tx += dx; if (m.x0 != null) m.x0 += dx; }
  if (a.J) for (const k in a.J) { const p = a.J[k]; if (p && p.x != null && k !== 'wDir' && k !== 'wDirB') p.x += dx; }
  if (a._fl) for (const s of ['footF', 'footB']) if (a._fl[s] && a._fl[s].pin != null) a._fl[s].pin += dx;
}

function shiftActorXY(a, dx, dy) {
  shiftActor(a, dx);
  if (!dy) return;
  a.yOff = (a.yOff || 0) + dy;
  if (a.J) for (const k in a.J) { const p = a.J[k]; if (p && p.y != null && k !== 'wDir' && k !== 'wDirB') p.y += dy; }
}
/* điểm tiếp xúc trên capsule của đích: dọc trục theo u, lệch ra bề mặt theo pháp tuyến n (±1) phía người nắm */
function contactPoint(c) {
  const cap = getCapsule(c.tgt, c.tgtPart); if (!cap) return null;
  const ax = cap.A.x, ay = cap.A.y, bx = cap.B.x, by = cap.B.y;
  const px = lerp(ax, bx, c.u), py = lerp(ay, by, c.u);
  let nx, ny;
  const L = Math.hypot(bx - ax, by - ay);
  if (L < 1) { nx = c.dir.x; ny = c.dir.y; }                   // đầu (tròn): hướng cố định lúc nắm
  else { nx = -(by - ay) / L * c.n; ny = (bx - ax) / L * c.n; }
  const off = cap.r + (TIP_R[c.srcPart] || 12) * 0.6;          // nắm: bàn tay ôm bề mặt (lún nhẹ)
  return { x: px + nx * off, y: py + ny * off };
}
/* tạo tiếp xúc: chọn bên F/B gần tay người nắm, pháp tuyến phía người nắm */
function makeContact(w, kind, src, srcPart, tgt, part, t0, t1) {
  const hp = HOLD_PARTS[part] || [part, 0.5];
  let capName = hp[0];
  if (capName === 'foreArm' || capName === 'upperArm' || capName === 'thigh' || capName === 'shin') {
    const tip = src.J[srcPart], cF = getCapsule(tgt, capName + 'F'), cB = getCapsule(tgt, capName + 'B');
    const dF = cF ? pointSegClosest(tip, cF.A, cF.B).d : Infinity, dB = cB ? pointSegClosest(tip, cB.A, cB.B).d : Infinity;
    capName += dF <= dB ? 'F' : 'B';
  }
  const cap = getCapsule(tgt, capName); if (!cap) return null;
  const tip = src.J[srcPart], ax = cap.A.x, ay = cap.A.y, bx = cap.B.x, by = cap.B.y;
  const cross = (bx - ax) * (tip.y - ay) - (by - ay) * (tip.x - ax);
  const c = { kind, src, srcPart, tgt, tgtPart: capName, u: hp[1], n: cross >= 0 ? 1 : -1, t0, t1, state: 'active', err: 0 };
  const hd = Math.hypot(tip.x - ax, tip.y - ay) || 1; c.dir = { x: (tip.x - ax) / hd, y: (tip.y - ay) / hd };
  return c;
}

/* chọn điểm nắm gần tay nhất (thân/đùi/ống chân) lúc bắt đầu, rồi GIỮ nguyên bộ phận + u cho tới khi nhả */
function nearestGrip(w, a, hand, B) {
  const key = a.id + ':' + hand + ':' + B.id, mem = w._grips || (w._grips = {});
  const old = mem[key];
  if (old && old.seen === w.step - 1) { old.seen = w.step; return old.c; }
  const tip = a.J[hand]; let best = null;
  for (const cap of getCapsules(B, ['torso', 'thighF', 'thighB', 'shinF', 'shinB'])) {
    const k = pointSegClosest(tip, cap.A, cap.B), L = Math.hypot(cap.B.x - cap.A.x, cap.B.y - cap.A.y) || 1;
    const u = clamp01(((k.q.x - cap.A.x) * (cap.B.x - cap.A.x) + (k.q.y - cap.A.y) * (cap.B.y - cap.A.y)) / (L * L));
    if (!best || k.d < best.d) best = { d: k.d, part: cap.part, u };
  }
  const c = makeContact(w, 'grab', a, hand, B, best.part, w.t, w.t); if (!c) return null;
  c.tgtPart = best.part; c.u = best.u;
  mem[key] = { c, seen: w.step };
  return c;
}
/* tiếp xúc suy ra từ các pha ghép đôi cũ (quăng, chụp chân, giậm người, bế) — dựng lại mỗi frame */
function derivedContacts(w) {
  const out = [], t = w.t;
  for (const a of w.actors) {
    const m = a.motion;
    if (a.grabTarget && a.grabTarget.J && t < a.grabUntil) {             // người quăng: 2 tay nắm chỗ GẦN NHẤT trên người bị quăng lúc bắt đầu
      out.push(nearestGrip(w, a, 'handF', a.grabTarget)); out.push(nearestGrip(w, a, 'handB', a.grabTarget));
    }
    if (m && m.type === 'move' && m.partner && m.def) {
      const B = m.partner, p = clamp01((t - m.start) / m.dur);
      if (m.def.key === 'catchLeg') {                                      // chụp chân: 2 tay ôm cổ chân
        out.push(makeContact(w, 'touch', a, 'handF', B, 'ankle', t, t));
        out.push(Object.assign(makeContact(w, 'touch', a, 'handB', B, 'ankle', t, t) || {}, { u: 0.7 }));
      }
      if (m.def.vault && a.footGrab) out.push(Object.assign(makeContact(w, 'plant', a, 'footF', B, 'chest', t, t) || {}, { u: 0.45 }));   // chân giậm ngực
    }
    if (m && m.ev && m.ev.follow && w.byId[m.ev.follow] && !(m.def && m.def.pathFollow)) {     // bị bế: tay người bế ôm thân + đùi
      const L = w.byId[m.ev.follow], lk = L.motion && L.motion.def ? L.motion.def.key : '';
      if (/grapple|throwDown/.test(lk)) {
        out.push(makeContact(w, 'touch', L, 'handF', a, 'waist', t, t));
        out.push(makeContact(w, 'touch', L, 'handB', a, 'leg', t, t));
      }
    }
  }
  if (typeof throwContacts === 'function') out.push(...throwContacts(w));
  if (typeof reapContacts === 'function') out.push(...reapContacts(w));     // chân móc/quét chạm ống chân
  return out.filter(c => c && c.src).map(c => (c.derived = true, c));
}

/* ---------- 2. tách thân theo capsule ---------- */
const isDown = a => a.stance !== 'stand' && /lie|down/i.test(a.stance);
function pairedWith(w, a, b) {
  const tied = (x, y) => { const m = x.motion; return !!(m && (m.partner === y || m.throwPartner === y || (m.ev && (m.ev.follow === y.id || m.ev.partner === y.id)) || (m.def && m.def.pathFollow) || x.grabTarget === y)); };
  if (tied(a, b) || tied(b, a)) return true;
  return false;                                                       // nắm/giữ thường KHÔNG miễn tách thân: ôm ghì sát nhưng không xuyên đầu
}
function separateV2(w) {
  const L = w.actors;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
    const a = L[i], b = L[j]; a.sepX = b.sepX = 0;
    if (!a.J || !b.J || pairedWith(w, a, b)) continue;
    if ((a.yOff < -70) !== (b.yOff < -70)) continue;                   // 1 người bay qua đầu người kia: không chặn ngang (cả 2 cùng bay: vẫn tách)
    const dA = isDown(a), dB = isDown(b);
    const pa = dB && !dA ? ['head', 'torso', 'thighF', 'thighB', 'shinF', 'shinB'] : CORE_PARTS;   // đứng cạnh người nằm: chân cũng không được giẫm lên thân
    const pb = dA && !dB ? ['head', 'torso', 'thighF', 'thighB', 'shinF', 'shinB'] : CORE_PARTS;
    const gripping = X => X.gripT != null && w.t - X.gripT < 1.6;     // đang áp sát để quăng: cho thân lại gần
    if (w.sc.pace === 'duel' && (gripping(a) || gripping(b))) continue;   // áp sát để ôm/quăng: không tách (đầu 2 thế đứng duel đổ tới chạm nhau khi chân còn cách ~260px)
    const duelGap = w.sc.pace === 'duel' && !dA && !dB && Math.abs((a.yOff || 0) - (b.yOff || 0)) < 120 && !gripping(a) && !gripping(b);   // duel: giữ KHE HỞ giữa 2 thân (bóng đen không dính thành 1 khối)
    const lunge = X => !!(X.motion && X.motion.def && X.motion.def.root && (X.motion.def.root.dx || 0) > 100), lA = duelGap && lunge(a), lB = duelGap && lunge(b);
    const MARGIN = duelGap ? 70 : 4, wa = dA && !dB ? 0 : dB && !dA ? 1 : lA && !lB ? 1 : lB && !lA ? 0 : 0.5;   // duel: người đang LAO NGƯỜI tự dừng ở thân đối thủ (không đẩy người bị đánh ra khỏi tầm)          // người nằm "nặng": người đứng tự bước ra
    let budget = duelGap ? 22 : 30;                                     // duel: lùi kịp bước lao của đòn (không giật)                                                    // tối đa 30px/frame: người bị lấn BƯỚC ra, không bị văng tức thời
    for (let it = 0; it < 3 && budget > 0.5; it++) {                    // chạm chéo (đầu–đầu) → đẩy ngang chưa đủ 1 lần
      let best = null;
      for (const c1 of getCapsules(a, pa)) for (const c2 of getCapsules(b, pb)) { const k = capsuleDistance(c1, c2); if (!best || k.d < best.d) best = k; }
      if (!best || best.d >= MARGIN) break;
      if (it === 0 && duelGap && best.d < 25) budget = 34;               // duel: thân sắp dính hẳn (đòn lao người) → tách mạnh hơn
      const push = Math.min(budget, MARGIN - best.d), s = Math.sign(b.x - a.x) || (Math.sign(a.fx) || 1);
      budget -= push;
      shiftActor(a, -s * push * wa); shiftActor(b, s * push * (1 - wa));
    }
  }
}

/* ---------- 3. ghim tiếp xúc ---------- */
const LIMB_END = { foreArmF: 'handF', foreArmB: 'handB', shinF: 'footF', shinB: 'footB' };   // nắm chi này → điều khiển đầu chi
const GRAB_MAX = 3.0;                                          // nắm tối đa 3s rồi tự tuột (không khoá vô hạn)
function endContact(w, c, state) {
  c.state = state; w.contactLog.push({ t: w.t, kind: c.kind, src: c.src.id, tgt: c.tgt.id, srcPart: c.srcPart, tgtPart: c.tgtPart, state });
}
function applyContacts(w) {
  const all = (w.contacts || []).filter(c => c.state === 'active').concat(derivedContacts(w));
  const pinned = new Set();
  for (const c of all) {
    if (!c.derived) {
      if (w.t > c.t1 + 1e-9) { endContact(w, c, 'released'); continue; }            // hết giờ nắm → nhả
      if (w.t - c.t0 > GRAB_MAX) { endContact(w, c, 'timeout'); continue; }         // nắm quá lâu → tuột
    }
    const T0 = c.src.tgt && c.src.tgt[{ handF: 'tHF', handB: 'tHB', footF: 'tFF', footB: 'tFB' }[c.srcPart]];
    const free = T0 ? { x: T0.x, y: T0.y } : { x: c.src.J[c.srcPart].x, y: c.src.J[c.srcPart].y };   // ý đồ của người nắm = ĐÍCH IK của tư thế (chưa qua lò xo, không dính điểm ghim cũ)
    if (!c.h0) c.h0 = free;
    // nắm CHI (cổ tay/cẳng tay/ống chân/cổ chân) đã khoá: người nắm điều khiển → đầu chi bị nắm đi theo tay người nắm
    const lend = c.kind === 'grab' && c.eng && LIMB_END[c.tgtPart];
    if (lend) {
      const root = c.tgt.J[LIMB_CHAIN[lend][0]], L = LIMB_CHAIN[lend][2] + LIMB_CHAIN[lend][3];
      const ext = Math.hypot(free.x - root.x, free.y - root.y) - L * 0.85;          // tay/chân bị giật căng quá 85% → thân bị kéo bước theo
      if (ext > 0 && !isDown(c.tgt)) shiftActor(c.tgt, clamp(Math.sign(free.x - root.x) * ext, -40, 40));
      const rb = reachTo(c.tgt, lend, free);
      if (rb.short > 2) {                                                         // chi bị kéo thẳng mà vẫn thiếu → kéo cả người (≤30px/frame)
        shiftActorXY(c.tgt, clamp(free.x - rb.at.x, -40, 40), clamp(free.y - rb.at.y, -40, 40) * (c.tgt.yOff < -10 || isDown(c.tgt) ? 1 : 0));
        reachTo(c.tgt, lend, free);
      }
      pinned.add(c.tgt.id + ':' + lend);
    }
    let pt = contactPoint(c); if (!pt) continue;
    // vươn tay: 0.12s đầu tay đi từ tư thế tới điểm nắm (không dịch tức thời)
    const k = c.t0 != null && !c.derived ? Ease.easeInOutCubic(clamp01((w.t - c.t0) / 0.12)) : 1;
    const aim = k < 1 ? { x: lerp(c.h0.x, pt.x, k), y: lerp(c.h0.y, pt.y, k) } : pt;
    let r = reachTo(c.src, c.srcPart, aim);
    c.reaching = k < 1;
    if (k < 1) { c.err = Math.hypot(pt.x - r.at.x, pt.y - r.at.y); c.at = r.at; c.pt = pt; pinned.add(c.src.id + ':' + c.srcPart); continue; }
    if (r.short > 2 && c.kind === 'hold' && c.src.yOff > -20) {         // giữ: quá tầm tay → người nắm bị kéo theo (không tuột)
      shiftActor(c.src, clamp(pt.x - r.at.x, -40, 40)); r = reachTo(c.src, c.srcPart, pt);
    } else if (c.kind === 'grab' && !c.eng) {                           // chưa chạm: tay đang vươn tới, chưa kéo ai
      if (r.short <= 4) { c.eng = true; if (!c.derived) w.contactLog.push({ t: w.t, kind: c.kind, src: c.src.id, tgt: c.tgt.id, srcPart: c.srcPart, tgtPart: c.tgtPart, state: 'engaged' }); }
    } else if (r.short > 2 && c.kind === 'grab' && !lend) {             // đã khoá thân: người BỊ nắm chịu ràng buộc tại điểm bị nắm (độ kéo đổi ≤30px/frame)
      const o = c.tgt._cOff || (c.tgt._cOff = { x: 0, y: 0, step: -1 });
      const px = o.step === w.step - 1 ? o.x : 0, py = o.step === w.step - 1 ? o.y : 0;
      const dx = clamp(r.at.x - pt.x, px - 30, px + 30), dy = clamp(r.at.y - pt.y, py - 30, py + 30);
      shiftActorXY(c.tgt, dx, dy);
      o.x = dx; o.y = dy; o.step = w.step;
      const p2 = contactPoint(c); if (p2) { r = reachTo(c.src, c.srcPart, p2); pt = p2; }
    } else if (r.short > 2 && c.kind === 'plant') {                     // giậm: người giậm áp sát vào điểm đặt chân
      shiftActorXY(c.src, pt.x - r.at.x, pt.y - r.at.y); r = reachTo(c.src, c.srcPart, pt);
    }
    c.err = r.short; c.at = r.at; c.pt = pt;
    pinned.add(c.src.id + ':' + c.srcPart);
  }
  for (const a of w.actors) {                                          // vừa buông: độ lệch do ràng buộc tắt dần (không giật về quỹ đạo cũ)
    const o = a._cOff; if (!o || o.step === w.step) continue;
    o.x *= 0.85; o.y *= 0.85;
    if (Math.abs(o.x) + Math.abs(o.y) < 1) { a._cOff = null; continue; }
    if (a.motion && a.motion.def && (a.motion.def.pathFollow || a.motion.def.throwV)) shiftActorXY(a, o.x, o.y); else a._cOff = null;
  }
  w.activeContacts = all;
  return pinned;
}

/* ---------- 4. khoá chân trụ ---------- */
function footLock(w, pinned) {
  for (const a of w.actors) {
    if (!a.J) continue;
    const fl = a._fl || (a._fl = { footF: { pin: null, off: 0 }, footB: { pin: null, off: 0 } });
    const m = a.motion;
    const free = a.stance !== 'stand' || a.yOff < -6 || !!a.phys || (m && (m.type === 'jump' || m.type === 'dash' ||
                 (m.def && (m.def.pathFollow || m.def.vault || m.def.key === 'thrown' || /Knockback|airKnock|kipUp|roll|backflip|flip/i.test(m.def.key))) ||
                 (m.ev && m.ev.follow) || m.partner || m.throwPartner));
    for (const k of ['footF', 'footB']) {
      const F = fl[k], foot = a.J[k];
      if (pinned.has(a.id + ':' + k)) { F.pin = null; F.off = 0; continue; }
      const planted = !free && foot.y >= a.ground - 5;
      if (planted) {
        if (F.pin == null) { F.pin = foot.x + F.off; F.off = 0; }            // ghim tại chỗ ĐANG HIỂN THỊ
        const pull = foot.x - F.pin, legFar = Math.hypot(F.pin - a.J.pelvis.x, foot.y - a.J.pelvis.y) > (DIM.thigh + DIM.shin) * 0.995;
        if (Math.abs(pull) > 70 || legFar) {                                // bị kéo xa (xoay trên chân trụ / dời gốc): điểm ghim trượt DẦN theo
          const sp = Math.max(3, (Math.abs(pull) - 70) * 0.5);
          F.pin += clamp(pull, -sp, sp);
        }
        reachTo(a, k, { x: F.pin, y: foot.y });
        continue;
      } else if (F.pin != null) { F.off = F.pin - foot.x; F.pin = null; }   // nhấc chân → nhả, hoà dần về tư thế
      if (Math.abs(F.off) > 1) { reachTo(a, k, { x: foot.x + F.off, y: foot.y }); F.off *= 0.6; } else F.off = 0;
    }
  }
}

/* ---------- 6. chống chi xuyên thân ---------- */
function limbPenetration(w, pinned) {
  for (const a of w.actors) for (const b of w.actors) {
    if (a === b || !a.J || !b.J) continue;
    const caps = getCapsules(b, isDown(b) ? ['head', 'torso'] : ['head', 'torso']);
    for (const end of ['handF', 'handB', 'footF', 'footB']) {
      if (pinned.has(a.id + ':' + end)) continue;
      const tip = a.J[end], tr = TIP_R[end];
      for (const c of caps) {
        const k = pointSegClosest(tip, c.A, c.B), d = k.d - c.r - tr;
        if (d >= 0) continue;
        const L = k.d || 1, nx = (tip.x - k.q.x) / L || (Math.sign(a.x - b.x) || 1), ny = (tip.y - k.q.y) / L;
        reachTo(a, end, { x: k.q.x + nx * (c.r + tr + 1), y: k.q.y + ny * (c.r + tr + 1) });
        (w.penLog || (w.penLog = [])).push(-d);
      }
    }
  }
}

/* điểm vào: gọi mỗi tick (v2) ngay sau khi các nhân vật cập nhật */
function combatPostUpdate(w) {
  for (const a of w.actors) {                                          // sân (giống bản cũ)
    const lo = -260, hi = W + 260;
    if (w.sc.open) continue;                                          // open: không giới hạn sân (rừng vô tận — duel.js floatingOrigin)
    if (a.x < lo) shiftActor(a, (lo - a.x) * 0.12); else if (a.x > hi) shiftActor(a, -(a.x - hi) * 0.12);
  }
  if (typeof updateThrows === 'function') updateThrows(w);          // Phase 4: đặt người bị quăng theo quỹ đạo
  if (typeof physGround === 'function') physGround(w);               // Phase 5: nảy / tiếp đất
  separateV2(w);
  const pinned = applyContacts(w);
  const flow = Blend.on(w);
  if (!flow) footLock(w, pinned);
  else if (!Puppet.on(w)) { Blend.feet(w, pinned); Duet.meet(w, pinned); }
  else { Duet.meet(w, pinned); Puppet.apply(w, pinned); Blend.feet(w, pinned); }   // rối dời hông và chân, nên ghim chân trụ sau cùng
  if (typeof weaponGrip === 'function') weaponGrip(w, pinned);        // vũ khí 2 tay: tay phụ nắm cán + vệt chém
  resolveAttacks(w);
  limbPenetration(w, pinned);
  groundClamp(w, pinned);
  if (flow) Blend.settle(w, pinned);
}

/* ---------- 7. tiếp xúc mặt đất: bàn chân / bàn tay không bao giờ xuống dưới đất (mọi tư thế, kể cả khi đang xoay) ---------- */
function groundClamp(w, pinned) {
  for (const a of w.actors) {
    if (!a.J) continue;
    for (const end of ['footF', 'footB', 'handF', 'handB']) {
      if (pinned.has(a.id + ':' + end)) continue;
      const p = a.J[end], lim = a.ground - 2;
      if (p.y > lim) reachTo(a, end, { x: p.x, y: lim });
      const mid = a.J[LIMB_CHAIN[end][1]];                            // gối / khuỷu lọt đất → nâng cả chi
      if (mid.y > a.ground + 4) {                                     // chọn hướng gập cho khớp giữa CAO hơn (không cắm đất)
        const [root, m, l1, l2] = LIMB_CHAIN[end], R = a.J[root], E = a.J[end];
        const s1 = ik2(R.x, R.y, E.x, E.y, l1, l2, 1), s2 = ik2(R.x, R.y, E.x, E.y, l1, l2, -1), k = s1.j.y <= s2.j.y ? s1 : s2;
        a.J[m] = k.j; a.J[end] = k.e;
      }
    }
  }
}

/* sự kiện kịch bản 'hold': { actor:A, action:'hold', target:B, part:'wrist'|'forearm'|'shoulder'|'neck'|'chest'|'waist'|'leg'|'ankle'|'head', hand:'handF'|'handB'|'both', duration }
   Chỉ nắm khi TRONG TẦM (isWithinGrabRange); ngoài tầm → ghi 'failed'. */
function startHold(w, ev, kind = 'hold') {
  const A = w.byId[ev.actor], B = w.byId[ev.target]; if (!A || !B || !A.J || !B.J) return;
  const part = ev.part || 'wrist', hands = ev.hand === 'both' ? ['handF', 'handB'] : [ev.hand || 'handF'];
  const rng = isWithinGrabRange(A, B, part, { tol: 30 });
  if (!rng.ok) { w.contactLog.push({ t: w.t, kind, src: A.id, tgt: B.id, part, state: 'failed', gap: Math.round(rng.gap) }); return; }
  for (const h of hands) {
    const c = makeContact(w, kind, A, h, B, part, w.t, w.t + (ev.duration || 1.5));
    if (c) { w.contacts.push(c); w.contactLog.push({ t: w.t, kind, src: A.id, tgt: B.id, srcPart: h, tgtPart: c.tgtPart, state: 'active' }); }
  }
}
