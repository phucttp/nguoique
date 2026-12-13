/* ================= combat/hit.js — Phase 2: VA CHẠM HÌNH HỌC + ĐỠ / NÉ =================
   Chỉ dùng khi kịch bản có combat:'v2'. Kịch bản cũ vẫn đi đường cũ (pendingHits nổ đúng giờ).

   Mỗi đòn có target → 1 "attack" với KHUNG TIẾP XÚC quanh lúc ra đòn (anticipation → contact window → follow-through).
   Mỗi frame (sau khi giải khung xương) quét BỀ MẶT ĐÁNH (khúc chi cuối + quỹ đạo nắm đấm/bàn chân từ frame trước)
   với capsule đối thủ:
     - đối thủ đang THỦ (block/parry/highBlock/lowBlock/clip đỡ CMU): 2 cánh tay là vật chắn → chạm tay trước = ĐỠ (parry → người đánh bị bật)
     - chạm đầu/thân/chân = TRÚNG, vùng trúng lấy theo chỗ chạm thật (đầu→face, ngực, bụng, chân)
     - 2 đòn ngược chiều cùng khung mà bề mặt đánh chạm nhau = ĐỤNG ĐÒN (clash, cả 2 bật lại)
     - hết khung không chạm = HỤT (ghi "dodged" nếu đối thủ đang né) → không nổ, không phản ứng.
   Ý định trong kịch bản (hit:'slip', 'block'…) chỉ ra lệnh cho đối thủ né/đỡ ĐÚNG LÚC; kết quả do hình học quyết. */

const STRIKE_R = { hand: 16, foot: 18, knee: 18, blade: 8 };
const DODGE_KEYS = /^(duck|duckV2|slip|backstep|jump|roll|dive|backflip|slideLow|sideStep|leanBack)$/;
const GUARD_KEYS = /^(parry|highBlock|lowBlock|block|crossBlock|catchPunch)$/;
const REACT_KEYS = /(Recoil|Snap|Knockback|hitBody|Heavy|Buckle|Sweep|Stagger|fall)/;

function isGuarding(T) {
  const u = T.upper, m = T.motion;
  if (u && (u.type === 'block' || (u.def && (GUARD_KEYS.test(u.def.key) || u.def.guard)))) return u.type === 'block' ? 'block' : u.def.key;
  if (m && m.def && m.def.guard) return m.def.key;
  if (m && m.def && GUARD_KEYS.test(m.def.key)) return m.def.key;
  const src = m && m.ev && (m.ev.src || '');
  if (m && m.type === 'mocap' && /block|guard/i.test(src)) return 'block';
  return null;
}
function isDodging(T) {
  const m = T.motion; if (!m) return null;
  if (m.type === 'jump') return 'jump';
  if (m.def && DODGE_KEYS.test(m.def.key)) return m.def.key;
  return null;
}

/* bề mặt đánh hiện tại của a cho chi `limb` → mảng capsule {A,B,r,part} (part 'strike') */
function strikeShapes(a, limb, rec) {
  const J = a.J; if (!J) return [];
  const out = [];
  if (typeof WEAPON_DEFS !== 'undefined' && WEAPON_DEFS[a.weapon] && /^hand/.test(limb)) {   // vũ khí v2: thân vũ khí + quỹ đạo mũi
    const G = weaponGeom(a), D = G.D;
    out.push({ A: G.base, B: G.tip, r: D.seg.r, part: 'weapon' });
    if (rec && rec.prevTip) out.push({ A: rec.prevTip, B: G.tip, r: D.seg.r + 2, part: 'weaponSweep' });
    if (rec) { rec.vel = rec.prevTip ? { x: (G.tip.x - rec.prevTip.x) / DT, y: (G.tip.y - rec.prevTip.y) / DT } : null; rec.nextTip = { ...G.tip };
               rec.vmax = Math.max(rec.vel ? Math.hypot(rec.vel.x, rec.vel.y) : 0, (rec.vmax || 0) * 0.85); }
    return out;
  }
  if (a.weapon === 'sword') {
    const tip = { x: J.handF.x + J.wDir.x * SWORD_LEN, y: J.handF.y + J.wDir.y * SWORD_LEN };
    out.push({ A: J.handF, B: tip, r: STRIKE_R.blade, part: 'blade' });
    if (rec && rec.prevTip) out.push({ A: rec.prevTip, B: tip, r: STRIKE_R.blade, part: 'bladeSweep' });
    if (rec) rec.nextTip = tip;
    return out;
  }
  const kind = /^hand/.test(limb) ? 'hand' : /^knee/.test(limb) ? 'knee' : 'foot';
  const base = { handF: 'elbowF', handB: 'elbowB', footF: 'kneeF', footB: 'kneeB', kneeF: 'pelvis', kneeB: 'pelvis' }[limb];
  const tip = J[limb];
  // bề mặt đánh: tay = nắm đấm + 35% cẳng tay phía cổ tay (khuỷu quẹt qua không phải cú đấm); chân = cả ống chân (đá bằng ống chân là đòn thật)
  const from = kind === 'hand' ? { x: lerp(J[base].x, tip.x, 0.65), y: lerp(J[base].y, tip.y, 0.65) } : J[base];
  out.push({ A: from, B: tip, r: kind === 'hand' ? 12 : 13, part: 'distal' });
  out.push({ A: rec && rec.prevTip ? rec.prevTip : tip, B: tip, r: STRIKE_R[kind], part: 'tip' });   // nắm đấm / bàn chân quét từ frame trước
  if (a.duelStyle && rec && rec.prevTip && kind !== 'knee') {                   // duel: phần SMEAR (chi vẽ dài ra khi vung nhanh) cũng chạm — thấy chạm là trúng
    const sp = Math.hypot(tip.x - rec.prevTip.x, tip.y - rec.prevTip.y);
    if (sp > 20) { const k = Math.min(0.55, (sp - 20) / 50), ext = { x: tip.x + (tip.x - J[base].x) * k, y: tip.y + (tip.y - J[base].y) * k };
      out.push({ A: tip, B: ext, r: STRIKE_R[kind], part: 'smear' }); }
  }
  if (rec) {
    rec.vel = rec.prevTip ? { x: (tip.x - rec.prevTip.x) / DT, y: (tip.y - rec.prevTip.y) / DT } : null; rec.nextTip = { x: tip.x, y: tip.y };
    const sp = rec.vel ? Math.hypot(rec.vel.x, rec.vel.y) : 0;
    rec.vmax = Math.max(sp, (rec.vmax || 0) * 0.85);                 // đỉnh tốc độ cú vung gần đây
  }
  return out;
}

function closestContact(shapes, caps) {
  let best = null;
  for (const s of shapes) for (const c of caps) {
    const k = capsuleDistance({ A: s.A, B: s.B, r: s.r, part: s.part }, c);
    if (!best || k.d < best.d) best = { ...k, cap: c };
  }
  return best;
}
/* vùng trúng theo capsule + điểm chạm */
function regionOf(T, cap, pt) {
  if (cap.part === 'head') return 'face';
  if (cap.part === 'torso') {
    const J = T.J, L = Math.hypot(J.pelvis.x - J.neck.x, J.pelvis.y - J.neck.y) || 1;
    const s = ((pt.x - J.neck.x) * (J.pelvis.x - J.neck.x) + (pt.y - J.neck.y) * (J.pelvis.y - J.neck.y)) / (L * L);
    return s < 0.45 ? 'chest' : 'body';
  }
  return 'legs';
}

/* đăng ký đòn (gọi từ World.scheduleHit khi v2) */
function registerAttack(w, a, T, ev, time, P) {
  const key = ev.action === 'mocap' ? ev.src : ev.action;
  const spec = getAttackSpec(key) || { limb: 'handF' };
  const D = ev.duration || 0.4;
  const pre = ev.window ? ev.window[0] : Math.max(0.05, 0.12 * D), post = ev.window ? ev.window[1] : Math.max(0.06, 0.18 * D);   // khung tiếp xúc: hơi trước → sau lúc ra đòn (đòn đang duỗi)
  const intended = REGIONS_SET.has(ev.hit) ? ev.hit : null;
  (w.attacks || (w.attacks = [])).push({
    a, T, ev, limb: spec.limb, t0: time - pre, t1: time + post, time,
    P: (typeof PHYS !== 'undefined' && (PHYS[ev.physics] || PHYS[w.sc.physics])) ? { ...P, hitstop: Math.round(P.hitstop * (PHYS[ev.physics] || PHYS[w.sc.physics]).hitstop) } : P,
    strength: ev.strength || 'medium', react: ev.react, intended, intent: ev.hit, prevTip: null, done: false,
  });
}
const REGIONS_SET = new Set(['face', 'chest', 'body', 'legs', 'side']);

/* quét mọi đòn đang trong khung (gọi mỗi tick SAU khi giải khung xương) */
function resolveAttacks(w) {
  const L = w.attacks; if (!L || !L.length) return;
  const t = w.t;
  for (const r of L) {
    if (r.done) continue;
    if (t < r.t0 - 1e-9) {                                                 // trước khung: vẫn theo dõi vận tốc chi đánh
      if (t >= r.t0 - 0.15 && r.a.J) { strikeShapes(r.a, r.limb, r); r.prevTip = r.nextTip; }
      continue;
    }
    const { a, T } = r;
    if (t > r.t1 + 1e-9 || !a.J || !T.J) {                                   // hết khung, không chạm → hụt
      r.done = true;
      const dodge = isDodging(T);
      w.hitLog.push({ t, a: a.id, b: T.id, beat: r.ev._beat, result: dodge ? 'dodged' : 'whiff', limb: r.limb, dodge, intent: r.intent });
      if (w.auditLog && !dodge && REGIONS_SET.has(r.intent)) w.auditLog.push(`${t.toFixed(2)} ${a.id}→${T.id} đòn không chạm (v2, ${r.limb})`);
      // Nhịp nhử đã có tiếng vung trong chuyển động. Phép kiểm hụt chỉ ghi kết quả.
      if (!r.ev.verifyMiss) w.sfx('slash', a, 0.35);
      continue;
    }
    const shapes = strikeShapes(a, r.limb, r);
    // đụng đòn: đòn ngược chiều đang trong khung, 2 bề mặt đánh chạm nhau
    const opp = L.find(o => !o.done && o !== r && o.a === T && o.T === a && t >= o.t0 && t <= o.t1);
    if (opp) {
      const os = strikeShapes(T, opp.limb, null);
      let k = null;
      for (const s1 of shapes) for (const s2 of os) { const c = capsuleDistance({ A: s1.A, B: s1.B, r: s1.r }, { A: s2.A, B: s2.B, r: s2.r }); if (!k || c.d < k.d) k = c; }
      if (k && k.d <= 0) {
        r.done = opp.done = true;
        const pt = { x: (k.p.x + k.q.x) / 2, y: (k.p.y + k.q.y) / 2 };
        const mirror = r.ev.cue === 'mirror' || opp.ev.cue === 'mirror';
        w.applyHit({ attacker: a, target: T, region: 'chest', strength: 'light', P: IMPACT_PRESET.medium, blockFx: true, point: pt, result: 'clash', mirror });
        for (const attack of [r, opp]) {
          w.hitLog.push({ t, a: attack.a.id, b: attack.T.id, beat: attack.ev._beat, result: 'clash', x: Math.round(pt.x), y: Math.round(pt.y) });
        }
        for (const X of [a, T]) w.fire({ t, actor: X.id, action: 'chestRecoil', duration: 0.4, _auto: true });
        r.prevTip = r.nextTip; opp.prevTip = opp.nextTip;
        continue;
      }
    }
    const guard = isGuarding(T);
    const gC = guard ? closestContact(shapes, [...getCapsules(T, ['foreArmF', 'foreArmB', 'upperArmF', 'upperArmB']), ...(typeof weaponCapsules === 'function' ? weaponCapsules(T) : [])]) : null;   // đang thủ: tay + VŨ KHÍ là vật chắn
    const bC = closestContact(shapes, getCapsules(T, ['head', 'torso', 'thighF', 'thighB', 'shinF', 'shinB']));
    r.prevTip = r.nextTip;
    const gHit = gC && gC.d <= 0, bHit = bC && bC.d <= 0;
    if (gHit && (!bHit || gC.d <= bC.d + 10)) {                              // chạm tay thủ trước → ĐỠ
      r.done = true;
      const pt = gC.q, parry = guard === 'parry';
      w.applyHit({ attacker: a, target: T, beat: r.ev._beat, region: r.intended || 'chest', strength: r.strength, P: r.P, blockFx: true, point: pt, result: parry ? 'parry' : 'block', part: gC.cap.part });
      if (parry) w.fire({ t, actor: a.id, action: 'sideStagger', duration: MOVES.sideStagger ? MOVES.sideStagger.dur : 0.45, _auto: true });   // gạt → người đánh mất thăng bằng
      continue;
    }
    if (bHit) {                                                               // TRÚNG
      r.done = true;
      const pt = bC.q, region = regionOf(T, bC.cap, pt);
      w.applyHit({ attacker: a, target: T, region, strength: r.strength, P: r.P, react: region === r.intended || r.react === 'floatBack' || (typeof LAUNCH_REACTS !== 'undefined' && LAUNCH_REACTS.has(r.react)) ? r.react : undefined,   // phản ứng 'kết quả' (hất/văng/ngã) áp cho mọi chỗ trúng
                   geo: true, point: pt, part: bC.cap.part, limb: r.limb, strike: bC.a, vel: r.vel, vs: Math.max(r.vel ? Math.hypot(r.vel.x, r.vel.y) : 0, (r.vmax || 0) * 0.8), physics: r.ev.physics, recover: r.ev.recover, force: r.ev.force, weapon: a.weapon, big: r.ev.big, down: r.ev.down, exit: r.ev.exit, special: r.ev.special, beat: r.ev._beat });
    }
  }
  w.attacks = L.filter(r => !r.done);
}

/* trạng thái combat (suy ra) — dùng cho debug/test; Phase sau thay bằng máy trạng thái đầy đủ */
function combatStateOf(a, w) {
  const m = a.motion, key = m && m.def ? m.def.key : m ? (m.ev && m.ev.src) || m.type : '';
  if (a.phys) return a.phys.air ? 'AIRBORNE' : 'FALLING';
  if (a.stance !== 'stand' && /lie|down/i.test(a.stance)) return 'GROUNDED';
  if (m && m.def && /^(recoverRoll|getUpFront)$/.test(m.def.key)) return 'RECOVERING';
  if (m && m.throwPartner) return m.victim ? (a.yOff < -30 ? 'AIRBORNE' : 'GRABBED') : 'THROWING';
  if (w && (w.contacts || []).some(c => c.state === 'active' && c.tgt === a && c.kind === 'grab' && c.eng)) return 'GRABBED';
  if (w && (w.contacts || []).some(c => c.state === 'active' && c.src === a && (c.kind === 'grab' || c.kind === 'hold'))) return 'GRABBING';
  if (/kipUp|struggleUp|getUp|getup/.test(key)) return 'RECOVERING';
  if (m && (m.partner || (m.ev && m.ev.follow))) return m.def && m.def.pathFollow ? 'AIRBORNE' : (m.ev && m.ev.follow ? 'GRABBED' : 'GRAPPLING');
  if (/grapple|throwDown/.test(key)) return /throw/.test(key) ? 'THROWING' : 'GRABBING';
  if (REACT_KEYS.test(key)) return a.yOff < -40 ? 'AIRBORNE' : 'HIT_REACTION';
  if (w && (w.attacks || []).some(r => r.a === a && w.t >= r.t0 - 0.25 && w.t <= r.t1)) return 'ATTACKING';
  if (isGuarding(a)) return 'BLOCKING';
  if (isDodging(a)) return 'DODGING';
  if (a.yOff < -40) return 'AIRBORNE';
  if (m && (m.type === 'step' || m.type === 'dash')) return 'APPROACH';
  return 'IDLE';
}
