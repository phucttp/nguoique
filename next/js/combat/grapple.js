/* ================= combat/grapple.js — Phase 4: NẮM, GIẰNG CO, QUĂNG =================
   Chỉ dùng khi combat:'v2'. Dựng trên contacts.js (ghim tay bằng IK, người bị nắm chịu ràng buộc).

   Sự kiện kịch bản:
     { actor:'A', action:'grab', target:'B', part:'wrist'|'forearm'|'shoulder'|'neck'|'chest'|'waist'|'leg'|'ankle', hand:'handF'|'handB'|'both', duration }
         nắm (A làm chủ): tay vươn tới 0.12s rồi khoá. Nắm CHI (cổ tay/cẳng tay/ống chân/cổ chân) → chi của B đi theo tay A;
         nắm THÂN → B chịu ràng buộc tại điểm nắm. Ngoài tầm → 'failed'. Tối đa 3s rồi tự tuột.
     { actor:'A', action:'pull', target:'B' }        A lùi + giật tay về → B bị kéo theo (loạng choạng tới trước)
     { actor:'B', action:'breakFree' }              B giật tay thoát mọi cú nắm đang giữ mình, lùi ra; A mất đà
     { actor:'A', action:'hipThrow'|'shoulderThrow'|'liftSlam', target:'B' }   quăng ghép đôi (cần B trong ~260px)
     { actor:'B', action:'counterThrow', target:'A', variant:'hipThrow' }      B phản đòn khi A đang VÀO thế quăng (trước 45% đòn) → đổi thế
   Mỗi đòn quăng định nghĩa: khoảng cách vào đòn, điểm nắm (tay → bộ phận), lúc xoay người, quỹ đạo người bị quăng
   (so với người quăng, theo hướng mặt ban đầu), lúc buông tay, lúc chạm đất (đập + bụi), tư thế 2 bên theo thời gian. */

const THROWS = {
  hipThrow: {
    name: 'Quăng qua hông', dur: 1.15, maxGap: 260, turn: 0.3, release: 0.72, land: 0.82,
    grips: [['handF', 'torso', 0.15], ['handB', 'foreArmB', 0.8]],
    // [t, dx (trước mặt +), cao] — điểm đầu = vị trí thật lúc vào đòn
    path: [[0.25, 90, 20], [0.42, 30, 90], [0.55, -40, 130], [0.7, -170, 90], [0.82, -240, 0], [1, -245, 0]],
    flip: true, impact: { hitstop: 5, shake: 26 },
    att: [
      [0.2, { pelvisH: 195, lean: 0.35, headTilt: 0.1, hFx: 130, hFy: 20, hBx: 110, hBy: 40, fFx: 100, fBx: -100 }],
      [0.34, { pelvisH: 165, lean: 0.55, headTilt: 0.2, hFx: -40, hFy: -60, hBx: -60, hBy: -30, fFx: 70, fBx: -90 }],
      [0.56, { pelvisH: 175, lean: 0.95, headTilt: 0.4, hFx: 60, hFy: 40, hBx: 40, hBy: 60, fFx: 110, fBx: -120 }],
      [0.85, { pelvisH: 185, lean: 0.7, headTilt: 0.3, hFx: 120, hFy: 90, hBx: 90, hBy: 100, fFx: 110, fBx: -120 }],
    ],
  },
  shoulderThrow: {
    name: 'Quăng qua vai (seoi nage)', dur: 1.2, maxGap: 260, turn: 0.28, release: 0.74, land: 0.84,
    grips: [['handF', 'upperArmF', 0.6], ['handB', 'torso', 0.1]],
    path: [[0.25, 70, 40], [0.45, 0, 170], [0.58, -70, 190], [0.72, -190, 100], [0.84, -250, 0], [1, -255, 0]],
    flip: true, impact: { hitstop: 6, shake: 30 },
    att: [
      [0.2, { pelvisH: 195, lean: 0.35, headTilt: 0.1, hFx: 125, hFy: 0, hBx: 110, hBy: 30, fFx: 100, fBx: -100 }],
      [0.32, { pelvisH: 160, lean: 0.5, headTilt: 0.2, hFx: -20, hFy: -150, hBx: -40, hBy: -130, fFx: 70, fBx: -90 }],
      [0.58, { pelvisH: 170, lean: 1.0, headTilt: 0.45, hFx: 80, hFy: 60, hBx: 60, hBy: 80, fFx: 115, fBx: -125 }],
      [0.86, { pelvisH: 182, lean: 0.75, headTilt: 0.3, hFx: 130, hFy: 100, hBx: 100, hBy: 110, fFx: 115, fBx: -125 }],
    ],
  },
  toss: {
    name: 'Nhấc lên ném văng', dur: 0.9, maxGap: 230, turn: null, release: 0.42, land: 2,
    grips: [['handF', 'torso', 0.3], ['handB', 'torso', 0.85]],
    path: [[0.25, 115, 30], [0.42, 140, 95], [1, 140, 95]],
    flip: false, impact: { hitstop: 3, shake: 14 },
    launch: { at: 0.42, angle: 38, speed: 1150, w: -5 },
    att: [
      [0.18, { pelvisH: 180, lean: 0.45, headTilt: 0.1, hFx: 120, hFy: 50, hBx: 105, hBy: 70, fFx: 100, fBx: -110 }],
      [0.42, { pelvisH: 215, lean: -0.15, headTilt: -0.3, hFx: 150, hFy: -150, hBx: 130, hBy: -130, fFx: 110, fBx: -100 }],
      [0.7, { pelvisH: 205, lean: 0.2, headTilt: 0, hFx: 160, hFy: -60, hBx: 140, hBy: -40, fFx: 110, fBx: -110 }],
    ],
  },
  liftSlam: {
    name: 'Nhấc bổng rồi đập xuống', dur: 1.4, maxGap: 240, turn: null, release: 0.84, land: 0.86,
    grips: [['handF', 'torso', 0.85], ['handB', 'thighF', 0.3]],
    path: [[0.2, 130, 0], [0.45, 110, 180], [0.7, 120, 200], [0.86, 190, 0], [1, 195, 0]],
    flip: false, impact: { hitstop: 7, shake: 34 },
    att: [
      [0.2, { pelvisH: 185, lean: 0.4, headTilt: 0.1, hFx: 120, hFy: 40, hBx: 105, hBy: 60, fFx: 100, fBx: -105 }],
      [0.45, { pelvisH: 215, lean: -0.25, headTilt: -0.4, hFx: 70, hFy: -200, hBx: 50, hBy: -190, fFx: 95, fBx: -100 }],
      [0.7, { pelvisH: 222, lean: -0.3, headTilt: -0.45, hFx: 80, hFy: -220, hBx: 60, hBy: -210, fFx: 95, fBx: -100 }],
      [0.86, { pelvisH: 170, lean: 0.7, headTilt: 0.3, hFx: 170, hFy: 120, hBx: 150, hBy: 130, fFx: 115, fBx: -120 }],
    ],
  },
};

/* sinh MOVES cho người quăng (…A) và người bị quăng (…V) từ bảng trên */
(function buildThrowMoves() {
  for (const [k, S] of Object.entries(THROWS)) {
    MOVES[k + 'A'] = {
      handsBusy: true, name: S.name, dur: S.dur, lockFacing: true, throwA: k, impact: S.impact,
      keys: [{ t: 0, pose: 'idle' }, ...S.att.map(([t, pose], i) => ({ t, ease: i === 0 ? 'easeOutExpo' : 'easeInOutCubic', pose })), { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: [[0, 'angry'], [0.15, 'shout'], [S.land + 0.05, 'angry']],
      cues: [{ t: 0.15, do: 'sfx', sfx: 'punch', k: 0.5 }, { t: S.turn ?? 0.35, do: 'sfx', sfx: 'jump' }, { t: S.land, do: 'slam', main: true }],
    };
    const up = S.flip
      ? [{ t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: 0.4, headTilt: 0.2, hFx: 90, hFy: -40, hBx: 50, hBy: -70, fFx: 50, fFy: -80, fBx: -20, fBy: -50, rot: -0.7, piv: 80 } },
         { t: (S.path[1][0] + S.path[2][0]) / 2 + 0.04, ease: 'linear', pose: { pelvisH: 230, lean: 0.0, headTilt: -0.3, hFx: 80, hFy: -120, hBx: 30, hBy: -140, fFx: 40, fFy: -60, fBx: 0, fBy: -30, rot: -2.9, piv: 80 } }]
      : [{ t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: 0.35, headTilt: 0.2, hFx: 90, hFy: -30, hBx: 60, hBy: -50, fFx: 60, fFy: -70, fBx: -10, fBy: -40, rot: -0.6, piv: 80 } },
         { t: 0.5, ease: 'easeInOutCubic', pose: { pelvisH: 228, lean: 0.1, headTilt: -0.2, hFx: 100, hFy: -60, hBx: 60, hBy: -80, fFx: 60, fFy: -50, fBx: 10, fBy: -30, rot: -1.57, piv: 80 } },
         { t: S.land - 0.08, ease: 'linear', pose: { pelvisH: 228, lean: 0.1, headTilt: -0.25, hFx: 110, hFy: -70, hBx: 70, hBy: -90, fFx: 60, fFy: -50, fBx: 10, fBy: -30, rot: -1.7, piv: 80 } }];
    MOVES[k + 'V'] = {
      handsBusy: true, name: S.name + ' (bị quăng)', dur: S.dur, lockFacing: true, endStance: 'down', throwV: k,
      keys: [{ t: 0, pose: 'hit' }, ...up,
             { t: S.land, ease: 'easeInCubic', pose: { base: 'lying', rot: -1.9, pelvisH: 60 } },
             { t: Math.min(0.97, S.land + 0.1), ease: 'easeOutCubic', pose: 'lying' }, { t: 1, pose: 'lying' }],
      face: 'hurt', ghost: [0.1, S.land], cues: [{ t: S.land, do: 'fall' }],
    };
    MOVES[k + 'A'].key = k + 'A'; MOVES[k + 'V'].key = k + 'V';
  }
  Object.assign(MOVES, {
    pullBack: {
      handsBusy: true, name: 'Giật kéo về', dur: 0.6, lockFacing: true,
      root: { dx: -120, t0: 0.1, t1: 0.8, ease: 'easeInOutCubic' },
      keys: [{ t: 0, pose: 'idle' },
             { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 195, lean: -0.3, headTilt: -0.15, hFx: 50, hFy: 20, hBx: 30, hBy: 30, fFx: 70, fBx: -130 } },
             { t: 0.8, ease: 'linear', pose: { pelvisH: 198, lean: -0.25, headTilt: -0.1, hFx: 45, hFy: 25, hBx: 30, hBy: 35, fFx: 75, fBx: -125 } },
             { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: 'grit', cues: [{ t: 0.12, do: 'sfx', sfx: 'dash', k: 0.5 }],
    },
    stumbleForward: {
      name: 'Bị kéo loạng choạng', dur: 0.6, lockFacing: true,
      root: { dx: 70, t0: 0.05, t1: 0.6, ease: 'easeOutCubic' },
      keys: [{ t: 0, pose: 'idle' },
             { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 195, lean: 0.6, headTilt: 0.3, hFx: 120, hFy: 20, hBx: -40, hBy: 60, fFx: 120, fBx: -60 } },
             { t: 0.7, ease: 'linear', pose: { pelvisH: 200, lean: 0.45, headTilt: 0.2, hFx: 110, hFy: 30, hBx: -30, hBy: 50, fFx: 60, fBx: -100 } },
             { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: 'hurt', cues: [],
    },
    breakFree: {
      handsBusy: true, name: 'Giật tay thoát khoá', dur: 0.5, lockFacing: true,
      root: { dx: -80, t0: 0.2, t1: 0.85, ease: 'easeOutCubic' },
      keys: [{ t: 0, pose: 'idle' },
             { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: -0.3, headTilt: -0.1, hFx: -30, hFy: 30, hBx: 60, hBy: -20, fFx: 80, fBx: -120 } },
             { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: 'shout', cues: [{ t: 0.2, do: 'sfx', sfx: 'punch', k: 0.6 }],
    },
  });
  for (const k of ['pullBack', 'stumbleForward', 'breakFree']) MOVES[k].key = k;
})();

/* spline Hermite đi qua các điểm (t, v) — mượt, không gãy khúc */
function hermite(P, t) {
  if (t <= P[0][0]) return P[0][1];
  for (let i = 0; i < P.length - 1; i++) {
    const [t0, v0] = P[i], [t1, v1] = P[i + 1];
    if (t > t1 && i < P.length - 2) continue;
    const u = clamp01((t - t0) / ((t1 - t0) || 1)), h = t1 - t0;
    const m0 = i > 0 ? (v1 - P[i - 1][1]) / (t1 - P[i - 1][0]) * h : (v1 - v0);
    const m1 = i < P.length - 2 ? (P[i + 2][1] - v0) / (P[i + 2][0] - t0) * h : (v1 - v0);
    const u2 = u * u, u3 = u2 * u;
    return (2 * u3 - 3 * u2 + 1) * v0 + (u3 - 2 * u2 + u) * m0 + (-2 * u3 + 3 * u2) * v1 + (u3 - u2) * m1;
  }
  return P[P.length - 1][1];
}

/* bắt đầu 1 đòn quăng A → B */
function fireThrow(w, A, B, name, ev) {
  const S = THROWS[name]; if (!S || !A.J || !B.J) return false;
  const gap = Math.abs(B.x - A.x);
  if (gap > S.maxGap + (w.sc.grabReach || 0) || isDown(B) || B.yOff < -60) {   // grabReach (kịch bản): chụp-giật từ xa hơn — đường quăng kéo B vào từ vị trí thật
    w.contactLog.push({ t: w.t, kind: 'throw', src: A.id, tgt: B.id, part: name, state: 'failed', gap: Math.round(gap) });
    return false;
  }
  for (const c of w.contacts) if (c.state === 'active' && ((c.src === A && c.tgt === B) || (c.src === B && c.tgt === A))) endContact(w, c, 'released');
  const dir = Math.sign(B.x - A.x) || Math.sign(A.fx) || 1, D = ev.duration || S.dur, t = w.t;
  A.upper = null; B.upper = null; A.stance = 'stand'; B.stance = 'stand';
  A.fTarget = A.fx = dir; B.fTarget = B.fx = -dir;
  const aRoot = MOVES[name + 'A'].root;                              // người vật có bước/lao vào (vd double-leg)
  A.motion = { type: 'move', def: MOVES[name + 'A'], start: t, dur: D, fx: A.x, tx: A.x + (aRoot ? (aRoot.dx || 0) * dir : 0), fg: A.ground, tg: A.ground, ci: 0, imp: S.impact, ev, throwPartner: B, spec: S, name, dir };
  B.motion = { type: 'move', def: MOVES[name + 'V'], start: t, dur: D, fx: B.x, tx: B.x, fg: B.ground, tg: B.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: ev.t, actor: B.id, action: name + 'V', physics: ev.physics, force: ev.force }, throwPartner: A, victim: true, spec: S, name, dir,
               path: [[0, (B.x - A.x) * dir, -(B.yOff || 0)], ...S.path.map(([pt, dx, h]) => [pt, dx, h])] };
  w.contactLog.push({ t, kind: 'throw', src: A.id, tgt: B.id, part: name, state: 'active' });
  return true;
}

/* mỗi frame (v2): đặt người bị quăng theo quỹ đạo, người quăng xoay người, ghi lúc chạm đất */
function updateThrows(w) {
  for (const B of w.actors) {
    const m = B.motion; if (!m || !m.victim || !m.throwPartner) continue;
    const A = m.throwPartner, S = m.spec, p = clamp01((w.t - m.start) / m.dur);
    const dx = hermite(m.path.map(q => [q[0], q[1]]), p), h = Math.max(0, hermite(m.path.map(q => [q[0], q[2]]), p));
    shiftActorXY(B, (A.x + m.dir * dx) - B.x, -h - (B.yOff || 0));
    B.fTarget = B.fx = -m.dir;
    const am = A.motion;
    if (am && am.throwPartner === B && S.turn != null && p >= S.turn) { A.fTarget = A.fx = -m.dir; }   // xoay lưng vào đối thủ (quăng qua hông/vai)
    if (S.launch && !m.launched && p >= S.launch.at && typeof launchPhys === 'function') {   // thả ra bằng VẬT LÝ (bay theo quỹ đạo thật)
      m.launched = true;
      const o = B._cOff; if (o && o.step === w.step - 1) { shiftActorXY(B, o.x, o.y); B._cOff = null; }   // giữ độ lệch do tay nắm tại chỗ buông → không bật về quỹ đạo cũ
      const L = S.launch, P = profOf(w, m.ev && m.ev.physics), an = L.angle * Math.PI / 180, sp = L.speed * P.launch * ((m.ev && m.ev.force) || 1);
      launchPhys(w, B, { vx: m.dir * sp * Math.cos(an), vy: -Math.abs(sp) * Math.sin(an),   // speed âm = ném ngược ra sau, vẫn hất LÊN
                         w: L.w * m.dir * P.spin, physics: m.ev && m.ev.physics, by: A.id });
      continue;
    }
    if (!m.landed && p >= S.land) {
      m.landed = true;
      w.hitLog.push({ t: w.t, a: A.id, b: B.id, result: 'slam', x: Math.round(B.x), y: Math.round(B.ground) });
      w.impact(B.x, B.ground - 40, { hitstop: 0, shake: S.impact.shake * 0.5 }, '#ffffff', 120);
    }
  }
}
/* tay người quăng ôm điểm nắm (tới lúc buông) */
function throwContacts(w) {
  const out = [];
  for (const A of w.actors) {
    const m = A.motion; if (!m || m.victim || !m.throwPartner || !m.spec) continue;
    const p = clamp01((w.t - m.start) / m.dur); if (p >= m.spec.release || p < (m.spec.gripFrom ?? 0.08)) continue;   // gripFrom: chỉ nắm khi đã áp sát
    for (const [hand, part, u] of m.spec.grips) { const c = makeContact(w, 'grab', A, hand, m.throwPartner, part, w.t, w.t); if (c) { c.u = u; c.eng = true; c.throwGrip = true; out.push(c); } }
  }
  return out;
}

/* chạy 1 chiêu MOVES cho X ngay bây giờ (gốc dời theo root.dx × hướng mặt, như engine) */
function startMove(w, X, key, ev, dur) {
  const d = MOVES[key], f = Math.sign(X.fx) || 1, dx = d.root ? (d.root.dx || 0) * f : 0;
  X.upper = null;
  X.motion = { type: 'move', def: d, start: w.t, dur: dur || d.dur, fx: X.x, tx: X.x + dx, fg: X.ground, tg: X.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev };
}
/* ---------- sự kiện nắm / kéo / thoát / phản đòn ---------- */
function grappleEvent(w, ev) {
  const A = w.byId[ev.actor], B = ev.target ? w.byId[ev.target] : null;
  switch (ev.action) {
    case 'grab': startHold(w, ev, 'grab'); return true;
    case 'airThrow': if (typeof airThrow === 'function') airThrow(w, A, B, ev); return true;
    case 'pull': {
      if (!B) return true;
      startMove(w, A, 'pullBack', ev, ev.duration);
      if (w.contacts.some(c => c.state === 'active' && c.src === A && c.tgt === B) && !isDown(B))
        w.injected.push({ t: w.t + 0.08, actor: B.id, action: 'stumbleForward', duration: MOVES.stumbleForward.dur, _auto: true });
      return true;
    }
    case 'breakFree': {
      const held = w.contacts.filter(c => c.state === 'active' && c.tgt === A);
      for (const c of held) endContact(w, c, 'broken');
      startMove(w, A, 'breakFree', ev, ev.duration);
      const srcs = new Set(held.map(c => c.src));
      for (const S of srcs) w.injected.push({ t: w.t + 0.1, actor: S.id, action: 'sideStagger', duration: MOVES.sideStagger ? MOVES.sideStagger.dur : 0.45, _auto: true });
      if (!held.length) w.contactLog.push({ t: w.t, kind: 'break', src: A.id, state: 'nothing' });
      return true;
    }
    case 'counterThrow': {
      const name = ev.variant && THROWS[ev.variant] ? ev.variant : 'hipThrow';
      const am = B && B.motion;
      const p = am ? (w.t - am.start) / am.dur : 1;
      if (B && am && am.throwPartner === A && !am.victim && p < 0.45) {               // B đang vào thế quăng A → A đổi thế
        w.contactLog.push({ t: w.t, kind: 'throw', src: B.id, tgt: A.id, part: am.name, state: 'countered' });
        B.motion = null; A.motion = null; A.yOff = 0; B.yOff = 0;
        fireThrow(w, A, B, name, { ...ev, duration: THROWS[name].dur });
      } else w.contactLog.push({ t: w.t, kind: 'throw', src: A.id, tgt: B ? B.id : '-', part: name, state: 'counterFailed' });
      return true;
    }
  }
  if (THROWS[ev.action] && B) { fireThrow(w, A, B, ev.action, ev); return true; }
  return false;
}
const GRAPPLE_ACTIONS = { toss: 0.9, grab: 1.5, pull: 0.6, breakFree: 0.5, counterThrow: 1.15, hipThrow: 1.15, shoulderThrow: 1.2, liftSlam: 1.4 };
