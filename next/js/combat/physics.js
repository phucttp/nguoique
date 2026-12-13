/* ================= combat/physics.js — Phase 5: VẬT LÝ VĂNG + PHẢN ỨNG =================
   Chỉ dùng khi combat:'v2'. Vật lý thân cứng 2D cho GỐC + GÓC XOAY toàn thân; tay chân vẫn theo tư thế (lò xo).
   - Lực từ cú đánh: độ mạnh × hồ sơ, hướng = ra xa người đánh, góc nâng theo vùng trúng + vận tốc THẬT của bề mặt đánh
     (cú móc ngược đi lên → hất dốc; cú đá thẳng → bay ngang).
   - Mô-men xoay = r × F (r: trọng tâm → điểm trúng): trúng đầu → ngửa ra sau; quét chân → lộn đầu xuống.
   - Trọng lực, nảy đất (theo hệ số nảy, tối đa N lần), trượt có ma sát, đập tường (mép sân), nằm → (tuỳ chọn) lăn dậy.
   - Tích phân theo bước mô phỏng (đồng hồ kịch bản): slow-mo / hitstop KHÔNG làm lệch quỹ đạo.
   Hồ sơ: realistic | cinematic (mặc định v2) | anime | superhuman — theo kịch bản (`physics`) hoặc từng sự kiện (`physics` trên đòn). */

const PHYS = {
  realistic:  { g: 2800, launch: 0.75, spin: 0.6, bounce: 0.12, maxB: 1, friction: 2600, down: 0.8, wall: 0.15, hitstop: 1.0 },
  cinematic:  { g: 2300, launch: 1.0,  spin: 1.0, bounce: 0.28, maxB: 2, friction: 1700, down: 0.6, wall: 0.2, hitstop: 1.0 },
  anime:      { g: 1700, launch: 1.55, spin: 1.5, bounce: 0.42, maxB: 3, friction: 1000, down: 0.45, wall: 0.25, hitstop: 1.4 },
  superhuman: { g: 1500, launch: 2.2,  spin: 2.0, bounce: 0.5,  maxB: 3, friction: 750,  down: 0.35, wall: 0.3,  hitstop: 1.6 },
};
const LAUNCH_REACTS = new Set(['airKnockback', 'launch', 'launchUp', 'knockdown', 'legSweep']);
const BASE_ANGLE = { face: 22, chest: 18, body: 12, side: 15, legs: 10 };   // độ nâng (độ) theo vùng trúng
const LAUNCH_SPEED = 1000;                                                  // đòn nặng, hồ sơ cinematic (px/s)
const ARENA_WALL = 250;                                                     // mép sân = tường (x < -250 | x > W+250)

const profOf = (w, name) => PHYS[name] || PHYS[w.sc.physics] || PHYS.cinematic;
const physLog = (w, a, ev, extra = {}) => (w.physLog || (w.physLog = [])).push({ t: w.t, id: a.id, ev, x: Math.round(a.x), h: Math.round(-(a.yOff || 0)), ...extra });

Object.assign(MOVES, {
  physAir: {                                                    // đang bay do lực: tay quơ, chân co (góc xoay do vật lý)
    handsBusy: true, name: 'Bị đánh bay (vật lý)', dur: 10, lockFacing: true,
    keys: [{ t: 0, pose: 'hit' },
           { t: 0.02, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.15, headTilt: -0.3, hFx: 60, hFy: -110, hBx: -50, hBy: -80, fFx: 60, fFy: -70, fBx: -40, fBy: -30, piv: 80 } },
           { t: 1, pose: { pelvisH: 205, lean: 0.15, headTilt: -0.3, hFx: 70, hFy: -100, hBx: -40, hBy: -90, fFx: 50, fFy: -80, fBx: -30, fBy: -40, piv: 80 } }],
    face: 'hurt', ghost: [0, 0.1], cues: [],
  },
  physLandBack: { handsBusy: true, name: 'Rơi nằm ngửa', dur: 0.6, lockFacing: true, endStance: 'down',
    keys: [{ t: 0, pose: 'lying' }, { t: 1, pose: 'lying' }], face: 'hurt', cues: [] },
  physLandFront: { handsBusy: true, name: 'Rơi nằm sấp', dur: 0.6, lockFacing: true, endStance: 'lieFront',
    keys: [{ t: 0, pose: 'lieFront' }, { t: 1, pose: 'lieFront' }], face: 'hurt', cues: [] },
  recoverRoll: {                                                // nằm → lăn lộn ra sau → đứng thủ
    handsBusy: true, name: 'Lăn lộn đứng dậy', dur: 0.75, lockFacing: true, startStance: 'stand', endStance: 'stand',
    root: { dx: -150, t0: 0.05, t1: 0.75, ease: 'easeInOutCubic' },
    keys: [{ t: 0, pose: 'lying' },
           { t: 0.35, ease: 'easeInOutCubic', pose: { base: 'tuck', pelvisH: 120, rot: -3.1, piv: 60 } },
           { t: 0.7, ease: 'easeInOutCubic', pose: { base: 'crouch', rot: -6.28, piv: 40 } },
           { t: 1, ease: 'easeInOutCubic', pose: { base: 'idle', rot: -6.28, piv: 0 } }],
    face: 'grit', cues: [{ t: 0.1, do: 'dust', k: 0.6 }, { t: 0.7, do: 'dust', k: 0.5 }],
  },
});
for (const k of ['physAir', 'physLandBack', 'physLandFront', 'recoverRoll']) MOVES[k].key = k;

/* bắt đầu bay do lực. opt: { dir, region, strength, react, point, vel, physics, recover, vx, vy, w } */
function launchPhys(w, T, opt) {
  const P = profOf(w, opt.physics), s = Math.sign(T.fx) || 1;
  let vx = opt.vx, vy = opt.vy, om = opt.w;
  if (vx == null) {
    const k = opt.strength === 'heavy' ? 1 : opt.strength === 'medium' ? 0.6 : 0.3;     // nhãn = hệ số Ý ĐỒ, lực thật lấy từ cú đánh
    let S;
    if (opt.vs != null && opt.limb) {                                     // XUNG LỰC từ cú đánh: khối lượng chi × tốc độ chi + đà thân người đánh
      const WD = typeof WEAPON_DEFS !== 'undefined' && opt.weapon && WEAPON_DEFS[opt.weapon];
      const m = WD && /^hand/.test(opt.limb) ? WD.mass : /^hand/.test(opt.limb) ? 0.2 : /^knee/.test(opt.limb) ? 0.35 : 0.22;   // vũ khí: khối lượng riêng
      S = (m * Math.min(opt.vs, 4000) + 0.5 * Math.max(0, opt.av || 0)) * k;   // tốc độ chi tối đa 4000px/s (đòn xoay ngang đo vọt phi thực tế)
    } else S = LAUNCH_SPEED * k;
    const old0 = T.phys && T.phys.air;
    if (w.sc.pace === 'duel' && opt.special && opt.big) S = Math.max(S, opt.react === 'launchUp' ? 1500 : 1100);   // CÚ CHỐT duel: luôn đủ lực (hất lên trăng / văng xa)
    if (S < 260 && !old0) { physLog(w, T, 'tooWeak', { S: Math.round(S), vs: Math.round(opt.vs || 0) }); return null; }   // không đủ lực → không bay
    S *= P.launch * (opt.force || 1);                                     // force: hệ số lực (trình duyệt kỹ thuật)
    let ang = BASE_ANGLE[opt.region] ?? 18;
    if (opt.vel) {                                                         // bề mặt đánh đi lên → hất dốc hơn
      const L = Math.hypot(opt.vel.x, opt.vel.y) || 1, up = clamp(-opt.vel.y / L, -1, 1);
      ang += up * 30;
    }
    if (opt.react === 'launchUp' || opt.react === 'launch') { ang = 75; S *= 1.1; }
    if (w.sc.pace === 'duel' && opt.special && opt.big && opt.react === 'launchUp') S = clamp(S, 1700, 1950);   // hất lên trăng nhưng vẫn trong tầm đuổi theo (đỉnh ~1000px)
    if (opt.react === 'knockdown') { S *= 0.7; ang = Math.max(ang, 25); }
    if (opt.react === 'legSweep') { S *= 0.55; ang = 10; }
    ang = clamp(ang, 5, 80) * Math.PI / 180;
    vx = opt.dir * S * Math.cos(ang); vy = -S * Math.sin(ang);
  }
  if (om == null) {                                                        // mô-men: r × F (trọng tâm → điểm trúng)
    const c = T.J ? getCenterOfMass(T) : { x: T.x, y: T.ground - 200 }, p = opt.point || c;
    const S = Math.hypot(vx, vy) || 1, rx = p.x - c.x, ry = p.y - c.y;
    om = clamp((rx * vy - ry * vx) / S * 0.06, -12, 12) * P.spin;
    if (opt.react === 'legSweep') om *= 1.6;
  }
  const old = T.phys && T.phys.air ? T.phys : null;                        // bị đánh tiếp khi đang bay (juggle): cộng dồn
  if (old) { vx += old.vx * 0.3; vy = Math.min(vy, vy + old.vy * 0.3); om += old.w * 0.3; }
  T.upper = null; T.stance = 'stand';
  T.fTarget = T.fx = -opt.dir || T.fx;                                     // nhìn về phía người đánh (bay giật lùi)
  const ang0 = (T.sp && T.sp.rot ? T.sp.rot.x : 0) * (Math.sign(T.fx) || 1);
  T.motion = { type: 'move', def: MOVES.physAir, start: w.t, dur: 10, fx: T.x, tx: T.x, fg: T.ground, tg: T.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: T.id, action: 'physAir' } };
  T.phys = { air: true, vx, vy, w: om, ang: old ? old.ang : ang0, bounces: 0, P, recover: !!opt.recover, rest: 0, by: opt.by };
  if (opt.exit && typeof duelStartTravel === 'function') duelStartTravel(w, T, opt.exit);   // đòn 'exit': mở chuyến đi sang khu khác
  if (w.sc.pace === 'duel') {                                       // duel: không nằm lâu — bị đánh bay thì lộn lại đáp bằng chân; bị quật/`down` thì nằm 0.22s rồi tự lăn dậy
    T.phys.P = { ...P, down: Math.min(P.down, 0.22) }; T.phys.recover = true;
    if (opt.special && opt.big && opt.down) T.koLoser = true;           // CÚ CHỐT (chiêu đặc biệt + big + down): người trúng nằm luôn (K.O.)
    if (opt.point && !opt.down && !opt.big && (opt.strength !== 'heavy' || opt.react === 'launchUp') && ['airKnockback', 'launch', 'launchUp'].includes(opt.react)) T.phys.airRec = w.t;   // đòn NẶNG: ngã thật, trượt, nước bắn rồi mới lăn dậy
  }
  if (typeof duelOnLaunch === 'function') duelOnLaunch(w, T, Math.hypot(vx, vy));   // duel: camera theo người bị văng + sức nặng
  physLog(w, T, 'launch', { vx: Math.round(vx), vy: Math.round(vy), w: +om.toFixed(2), angle: Math.round(Math.atan2(-vy, Math.abs(vx)) * 180 / Math.PI), S: Math.round(Math.hypot(vx, vy)), recover: !!opt.recover, vs: opt.vel ? Math.round(Math.hypot(opt.vel.x, opt.vel.y)) : null, av: opt.av != null ? Math.round(opt.av) : null });
  return T.phys;
}

/* tích phân (TRƯỚC khi nhân vật cập nhật) — đồng hồ kịch bản */
function physStep(w) {
  for (const a of w.actors) {
    const ph = a.phys; if (!ph) continue;
    const P = ph.P;
    if (ph.air && ph.wallJump && ph.wallJump.cling && typeof wallKickOff === 'function') { wallKickOff(w, a); continue; }   // đang bám tường
    if (ph.air && a.J && ph.vy > 0) {                                     // sắp chạm đất: vai/lưng chạm trước → vòng xoay bị hãm (không lộn cắm đầu xuyên đất)
      const J = a.J, low = Math.max(J.head.y + DIM.headR, J.footF.y, J.footB.y, J.handF.y, J.handB.y, J.pelvis.y);
      if (a.ground - low < 90) ph.w *= 0.8;
    }
    if (ph.air) {
      ph.vy += P.g * DT; a.x += ph.vx * DT; a.yOff = (a.yOff || 0) + ph.vy * DT; ph.ang += ph.w * DT;
      if (ph.ctrl && ph.wallJump && ((a.x < -ARENA_WALL && ph.vx < 0) || (a.x > W + ARENA_WALL && ph.vx > 0)) && typeof wallKickOff === 'function') { wallKickOff(w, a); }   // tự chủ chạm tường → bám, đạp bật
      else if (!w.sc.open && ((a.x < -ARENA_WALL && ph.vx < 0) || (a.x > W + ARENA_WALL && ph.vx > 0))) {   // đập tường (mép sân) — open: không có tường (rừng vô tận)
        ph.vx = -ph.vx * P.wall; ph.w *= -0.5;
        w.impact(a.x, a.ground + a.yOff - 150, { hitstop: 3, shake: 22 }, '#ffffff', 160); w.sfx('hit', a, 1);
        physLog(w, a, 'wall', { vx: Math.round(ph.vx) });
      }
      if (ph.airRec != null && !ph.ctrl && ph.vy > -150 && w.t - ph.airRec > 0.22) {   // duel: qua đỉnh quỹ đạo → lộn người lấy lại thăng bằng, đáp bằng chân
        const s = a.sp.rot; s.x = ((s.x % TAU) + TAU + Math.PI) % TAU - Math.PI; s.v = 0; ph.ctrl = true; ph.w = 0; ph.vx *= 0.8;
        a.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'airJump' } };
        physLog(w, a, 'airRecover');
      }
      if (a.motion && a.motion.def === MOVES.physAir) a.motion.fx = a.motion.tx = a.x;
      if (ph.ctrl && (!a.motion || (w.t - a.motion.start) >= a.motion.dur) && MOVES.airJump)   // ra đòn xong mà còn bay → co người chờ tiếp đất
        a.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'airJump' } };
    } else {                                                              // trượt trên đất rồi nằm yên
      a.x += ph.vx * DT;
      const dv = P.friction * DT;
      ph.vx = Math.abs(ph.vx) <= dv ? 0 : ph.vx - Math.sign(ph.vx) * dv;
      a.yOff = (a.yOff || 0) * 0.82;                                     // gốc thân nằm hoà dần về đất (mượt, không giật)
      if (a.motion && a.motion.def && /physLand/.test(a.motion.def.key)) a.motion.fx = a.motion.tx = a.x;
      if (Math.abs(ph.vx) > 150 && w.step % 4 === 0) w.dust(a, 0.4);
      if (w.sc.pace === 'duel' && ph.recover && !a.koLoser && Math.abs(ph.vx) < 260) ph.vx = 0;   // duel: trượt chậm lại là lăn dậy luôn (không nằm chờ)
      if (ph.vx === 0) {
        ph.rest += DT;
        if (ph.rest === DT) physLog(w, a, 'rest');
        if (ph.recover && !a.koLoser && ph.rest >= P.down && Math.abs(a.yOff || 0) < 1) {                          // lăn lộn đứng dậy (ra xa người đánh)
          a.phys = null;
          const d = a.stance === 'lieFront' && MOVES.getUpFront ? MOVES.getUpFront : MOVES.recoverRoll, f = Math.sign(a.fx) || 1;   // nằm sấp → chống tay đứng dậy
          a.motion = { type: 'move', def: d, start: w.t, dur: d.dur * (w.sc.pace === 'duel' ? 0.6 : 1), fx: a.x, tx: a.x + d.root.dx * f, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'recoverRoll' } };
          a.stance = 'stand'; physLog(w, a, 'recover');
        } else if (!ph.recover && ph.rest >= 0.05 && Math.abs(a.yOff || 0) < 1) { a.yOff = 0; a.phys = null; }   // chỉ tắt khi gốc đã về sát đất
      }
    }
  }
}

/* góc xoay toàn thân do vật lý (gọi trong Actor.update sau lò xo tư thế) */
function physPose(a) {
  const ph = a.phys; if (!ph || !ph.air || ph.ctrl) return;          // tự chủ: tư thế (lò xo) đưa người thẳng lại
  const s = Math.sign(a.fx) || 1, r = ph.ang * s;
  a.pose.rot = r; a.sp.rot.x = r; a.sp.rot.v = ph.w * s;
  a.pose.piv = 80; a.sp.piv.x = 80;
}

/* va chạm mặt đất (SAU khi giải khung xương): điểm thấp nhất của thân không xuống dưới đất → nảy / tiếp đất */
function physGround(w) {
  for (const a of w.actors) {
    const ph = a.phys; if (!ph || !ph.air || !a.J) continue;
    const J = a.J; let low = J.head.y + DIM.headR;
    for (const k of ['pelvis', 'neck', 'handF', 'handB', 'footF', 'footB', 'kneeF', 'kneeB', 'elbowF', 'elbowB']) low = Math.max(low, J[k].y + 10);
    const pen = low - a.ground;
    if (pen <= 0 || ph.vy < 0) continue;
    shiftActorXY(a, 0, -pen);
    const P = ph.P; let sp = ph.vy;
    if (ph.landCue && ph.bounces === 0) w.sfx(ph.landCue, a);
    if (ph.ctrl) {                                                          // tự chủ → tiếp đất bằng chân
      a.phys = null; a.stance = 'stand';
      a.motion = { type: 'move', def: MOVES.airLand, start: w.t, dur: MOVES.airLand.dur, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'airLand' }, y0: a.yOff || 0 };   // gốc hoà dần về đất cùng lúc tư thế duỗi ra (không giật)
      w.dust(a, clamp(sp / 900, 0.4, 1)); physLog(w, a, 'landFeet', { vy: Math.round(sp) }); if (typeof duelOnLand === 'function') duelOnLand(w, a);
      continue;
    }
    if (w.sc.pace === 'duel' && a.koLoser && !a.finaleDone && sp > 900 && typeof finaleSplash === 'function') { a.finaleDone = true; finaleSplash(w, a); sp *= 0.45; }   // CÚ KẾT nện xuống nước: cột nước + nước nuốt đà (nảy thấp)
    if (ph.bounces < P.maxB && sp * P.bounce > 220) {                        // nảy
      ph.vy = -sp * P.bounce; ph.vx *= 0.8; ph.w *= 0.55; ph.bounces++;
      w.dust(a, clamp(sp / 900, 0.4, 1.4)); w.impact(a.x, a.ground - 30, { hitstop: 0, shake: clamp(sp / 60, 4, 22) }, '#ffffff', 90); w.sfx('land', a, 0.8);
      physLog(w, a, 'bounce', { vy: Math.round(sp) });
    } else {                                                                // tiếp đất: nằm (ngửa/sấp theo góc), trượt tiếp
      const s = Math.sign(a.fx) || 1;
      let r = (ph.ang * s) % TAU; if (r > Math.PI) r -= TAU; if (r < -Math.PI) r += TAU;
      a.sp.rot.x = r; a.sp.rot.v = 0;
      const front = Math.abs(r - Math.PI / 2) < Math.abs(r + Math.PI / 2);
      const d = front ? MOVES.physLandFront : MOVES.physLandBack;
      a.motion = { type: 'move', def: d, start: w.t, dur: d.dur, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: d.key } };
      ph.air = false; ph.vy = 0; ph.vx *= 0.85;
      w.dust(a, clamp(sp / 700, 0.6, 1.6)); w.impact(a.x, a.ground - 30, { hitstop: 0, shake: clamp(sp / 50, 6, 28) }, '#ffffff', 110); w.sfx('land', a, 1);
      physLog(w, a, 'land', { vy: Math.round(sp), face: front ? 'front' : 'back' }); if (typeof duelOnLand === 'function') duelOnLand(w, a);
      if (w.sc.pace === 'duel' && sp > 700 && typeof splashAt === 'function') splashAt(w, a.x, clamp(sp / 1200, 0.6, 1.4));   // ngã nặng: cột nước bắn
    }
  }
}
