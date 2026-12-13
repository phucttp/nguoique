/* ================= combat/timeline.js — Phase 6: TIMELINE PHỐI HỢP 2 NGƯỜI =================
   Chỉ dùng khi combat:'v2'. Thay vì ghi mốc giây cho từng đòn, kịch bản ghi CHUỖI NHỊP; mỗi nhịp chạy khi điều kiện THẬT
   trong mô phỏng đã thoả (đòn trước đã chạm/hụt, đối thủ đã tiếp đất, đã đứng dậy, đã đủ gần…). Ngoài tầm → tự áp sát.

   { t, actor:'blue', action:'exchange', with:'red', beats:[
       { by:'a', do:'jab', hit:'block' },                        // a = actor, b = with
       { by:'a', do:'lowKick', hit:'jump' },                     // cùng người đánh tiếp: chờ đòn trước gần xong (≥75%)
       { by:'b', do:'roundKick', hit:'face', strength:'heavy', react:'airKnockback' },   // người kia phản công: chờ đòn trước chạm/hụt
       { by:'a', do:'kipUp', after:'land' },                     // chờ chính mình tiếp đất
       { by:'b', do:'cross', hit:'face', with:true },            // CÙNG LÚC với nhịp trước
   ] }
   Trường của nhịp: by, do, + mọi trường sự kiện (hit, strength, react, part, hand, variant, physics, recover, gap, duration…)
     (mọi mốc tính từ lúc ĐÒN của nhịp trước có kết quả — chạm/hụt/đỡ; nhịp trước không có đòn → từ lúc nó chạy)
     after: 'contact' (mặc định) | 'free' (chính mình rảnh: hết động tác, đứng đất) | 'end' (động tác nhịp trước xong) | 'land' | 'up' | 'near' | số giây
     wait: giây chờ thêm (mặc định 0.04) · approach:false tắt tự áp sát · maxWait (mặc định 2.5s, quá → vẫn chạy + audit)
   Không trung: { by:'a', do:'airJump', chase:true } nhảy đuổi theo vị trí ĐOÁN TRƯỚC của đối thủ;
     nhịp tiếp theo do người đang bay ra đòn (vd { do:'cross', after:'near' }) → lấy lại thăng bằng, ra đòn, vẫn bay theo quán tính,
     tiếp đất bằng chân. Người đang bị đánh bay cũng phản công được giữa không trung (lấy lại thăng bằng). */

Object.assign(MOVES, {
  airJump: { handsBusy: false, name: 'Nhảy (vật lý, tự chủ)', dur: 10, lockFacing: true,
    keys: [{ t: 0, pose: 'crouch' }, { t: 0.02, ease: 'easeOutCubic', pose: 'tuck' }, { t: 1, pose: 'tuck' }], face: 'angry', cues: [{ t: 0, do: 'sfx', sfx: 'jump' }] },
  airLand: { name: 'Tiếp đất bằng chân', dur: 0.35, lockFacing: true,
    keys: [{ t: 0, pose: 'crouch' }, { t: 0.4, pose: 'crouch' }, { t: 1, ease: 'easeInOutCubic', pose: 'idle' }], face: 'angry', cues: [{ t: 0, do: 'land', k: 0.8 }] },
  resist: { handsBusy: true, name: 'Chống cự (bị nắm)', dur: 0.7, lockFacing: true,
    keys: [{ t: 0, pose: 'idle' },
           { t: 0.2, ease: 'easeOutCubic', pose: { pelvisH: 190, lean: -0.35, headTilt: -0.2, hFx: 40, hFy: 40, hBx: -40, hBy: 50, fFx: 60, fBx: -140 } },
           { t: 0.85, pose: { pelvisH: 192, lean: -0.32, headTilt: -0.15, hFx: 45, hFy: 35, hBx: -35, hBy: 45, fFx: 60, fBx: -140 } },
           { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
    face: 'grit', tremble: [0.2, 0.85, 6], cues: [] },
});
for (const k of ['airJump', 'airLand', 'resist']) MOVES[k].key = k;

const NO_TARGET = new Set(['sceneCut', 'airDash', 'chase', 'overdrive', 'ko', 'stalkJump', 'weaponDrop', 'crossOver', 'slideIn', 'wallJump', 'frontFlip', 'aerialFlip', 'backLeap', 'backflip', 'crossBlock', 'kipUp', 'getup', 'struggleUp', 'backstep', 'victory', 'breakFree', 'resist', 'idle', 'slowmo', 'duck', 'duckV2', 'slip', 'block', 'roll', 'airJump', 'jump']);
const isAir = a => !!(a.phys && a.phys.air);
const beingThrown = a => !!(a.motion && a.motion.victim && a.motion.throwPartner && (a.motion.start + a.motion.dur) > (a.motion.def ? 0 : 0));
const settled = a => !isAir(a) && !beingThrown(a) && ((!a.phys && !isDown(a) && Math.abs(a.yOff || 0) < 20) || Math.abs(a.yOff || 0) < 4);   // vừa đáp chân (gốc còn cao) = chưa yên   // đang bị quăng (theo quỹ đạo) = chưa tiếp đất   // đứng: chỉ cần không bay · nằm / còn trượt: gốc đã về sát đất

const DUEL_SPEED = 1.2;
/* chuẩn hoá 1 sự kiện qua parseScript (REAL_KICKS → clip CMU thật, thời lượng, mặc định) */
function normEvent(w, e) {
  const sc = parseScript(JSON.stringify({ actors: w.sc.actors.map(a => ({ id: a.id, x: a.x, y: a.y })), events: [e], duration: 999, realKicks: !e.air }));
  return sc.events[0];
}

function startExchange(w, ev) {
  const a = w.byId[ev.actor], b = w.byId[ev.with || ev.target];
  if (!a || !b || !Array.isArray(ev.beats)) return;
  (w.exchanges || (w.exchanges = [])).push({ a, b, beats: ev.beats, i: 0, prev: null, since: w.t, id: (w.exchanges.length + 1) });
}

/* điều kiện nhịp đã sẵn sàng chưa */
function beatReady(w, X, beat) {
  const P = X.prev, t = w.t;
  if (Number.isFinite(beat.atVideo) && w.videoT + 1e-9 < beat.atVideo) return false;
  if (beat.with && P) return true;
  if (!P) return t >= X.since + (beat.wait ?? 0);
  const me = beat.by === 'b' ? X.b : X.a, other = me === X.a ? X.b : X.a;
  const tags = [P.ev && P.ev._beat, ...(P.also || [])];
  const att = (w.attacks || []).some(r => r.ev === P.ev || (r.ev && tags.includes(r.ev._beat)));   // còn đòn nào của nhịp trước (kể cả đòn 'with') chưa có kết quả
  if (P.hadAtt && !att && P.resT == null) P.resT = t;                 // đòn của nhịp trước vừa có kết quả (chạm / hụt / đỡ)
  const base = P.hadAtt ? P.resT : P.t;                              // mốc: lúc đòn trước có kết quả (không có đòn → lúc nhịp trước chạy)
  const waitOK = base != null && t >= base + (beat.wait ?? 0.04);
  let ok;
  const after = beat.after ?? 'contact';
  if (typeof after === 'number') ok = base != null && t >= base + after;
  else if (after === 'free') { const mm = me.motion; ok = !isAir(me) && (!mm || (t - mm.start) >= mm.dur - 1e-6) && !isDown(me); }   // quỳ đau vẫn ra lệnh được (lệnh mới tự đứng dậy); nằm/bay thì chờ
  else if (after === 'end') ok = !P.actor.motion || (t - P.actor.motion.start) >= P.actor.motion.dur - 1e-6;
  else if (after === 'land') ok = base != null && t >= base + 0.1 && settled(me) && settled(other) && !isAir(me) && !isAir(other) && !(P.target && isAir(P.target));
  else if (after === 'up') ok = !me.phys && me.stance === 'stand' && !beingThrown(me) && Math.abs(me.yOff || 0) < 20 && !(me.motion && me.motion.def && /kipUp|getup|struggleUp|recoverRoll|getUpFront|physLand|airLand/.test(me.motion.def.key));
  else if (after === 'near') {
    // người đang bay: so vị trí DỰ ĐOÁN lúc đòn sắp ra chạm (vận tốc + trọng lực), không phải vị trí hiện tại
    const tImp = (typeof impactFrac === 'function' ? impactFrac(beat.do) : 0.4) * ((MOVES[beat.do] && MOVES[beat.do].dur) || 0.4);
    const pr = X2 => { const ph = X2.phys; return ph && ph.air ? { x: X2.x + ph.vx * tImp, y: (X2.yOff || 0) + ph.vy * tImp + 0.5 * ph.P.g * tImp * tImp } : { x: X2.x, y: X2.yOff || 0 }; };
    const pm = pr(me), po = pr(other);
    const dx = Math.abs(po.x - pm.x), dh = Math.abs(po.y - pm.y);
    const air2 = isAir(me) || isAir(other);
    ok = air2 && dx <= (beat.near ?? 230) && dh <= (isAir(other) ? 110 : 220) &&   // đánh xuống người đang đứng: lệch cao tới 220px
         (isAir(me) ? -(me.yOff || 0) > 50 : true);   // cùng độ cao trên không, đủ gần
    if (!ok && isAir(me) && me.phys.vy > 250 && -(me.yOff || 0) < 80) ok = true;                       // sắp chạm đất mà chưa gặp → ra đòn luôn
  } else {                                                          // 'contact'
    const m = P.actor.motion, prog = m ? (t - m.start) / m.dur : 1;
    const mine = me.motion, busyJump = mine && mine.type === 'jump' && (t - mine.start) < mine.dur;   // đang nhảy né (không phải vật lý) → chờ đáp xong
    const cancel = w.sc.pace === 'duel' ? 0.45 : 0.75;              // duel: huỷ đòn nối combo khi đòn trước đạt 45%
    ok = P.actor === me ? (!att && (prog >= cancel || !m || m.ev !== P.ev)) || prog >= 0.95   // cùng người: đòn trước đã chạm/hụt và gần xong
                        : !att && t >= P.t + 0.08 && !busyJump;                             // người kia đáp trả: sau khi đòn trước chạm/hụt
  }
  const upright = X2 => !X2.phys && X2.stance === 'stand' && !isDown(X2) && Math.abs(X2.yOff || 0) < 20 && !(X2.motion && X2.motion.def && /kipUp|getup|getUpFront|struggleUp|recoverRoll|physLand|airLand/.test(X2.motion.def.key));
  if (ok && (THROWS[beat.do] || beat.do === 'grab') && !upright(other)) ok = false;
  if (ok && (THROWS[beat.do] || beat.do === 'grab') && Math.abs(other.slideV || 0) > 40) ok = false;   // đối thủ còn đang trượt (đà tiếp đất / cú trúng): chờ dừng rồi mới ôm   // quăng / nắm: chờ đối thủ ĐỨNG VỮNG (không quăng người đang nằm / đang dậy)
  if (ok && waitOK) return true;
  // Thời gian chờ đến mốc dựng không tính là trễ vì điều kiện đối diễn.
  const waiting = Number.isFinite(beat.atVideo) ? Math.min(t - P.t, w.videoT - beat.atVideo) : t - P.t;
  if (waiting > (beat.maxWait ?? 2.5)) {
    if (w.auditLog && beat.maxWait == null) w.auditLog.push(`${t.toFixed(2)} exchange#${X.id} nhịp ${X.i + 1} (${beat.do}) chờ quá ${beat.maxWait ?? 2.5}s (after:${after}) → chạy luôn`);
    return true;
  }
  return false;
}

/* chạy 1 nhịp */
function fireBeat(w, X, beat) {
  const me = beat.by === 'b' ? X.b : X.a, other = me === X.a ? X.b : X.a;
  const e = { ...beat, t: w.t, actor: me.id };
  delete e.by; delete e.do; delete e.after; delete e.with; delete e.wait; delete e.approach; delete e.maxWait; delete e.chase; delete e.near; delete e.height; delete e.time;
  e.action = beat.do;
  if (!NO_TARGET.has(beat.do) && !MOVES[beat.do]?.acting && e.target == null && e.partner == null) e.target = other.id;
  e.air = isAir(me) || undefined;
  // đòn đánh trên mặt đất mà ngoài tầm → tự áp sát trước (nhịp tách 2 pha)
  const grappling = !!THROWS[beat.do] || beat.do === 'grab';
  if (X.approached && grappling && THROWS[beat.do] && Math.abs(other.x - me.x) > THROWS[beat.do].maxGap - 15 && (X.reApp = (X.reApp || 0) + 1) <= (w.sc.pace === 'duel' ? 1 : 2)) X.approached = false;   // duel: áp sát 1 lần rồi quăng (không nhích tới lui)   // quăng: áp sát xong mà khoảng cách giãn ra → áp sát lại
  if (!X.approached && beat.approach !== false && (e.hit || grappling) && !isAir(me) && !isAir(other) && me.stance === 'stand') {
    const need = beat.gap ?? (MOVE_GAP[beat.do] != null && w.sc.pace === 'duel' ? MOVE_GAP[beat.do] + 30 : MOVE_GAP[beat.do]) ?? (THROWS[beat.do] ? THROWS[beat.do].maxGap - 50 : beat.do === 'grab' ? 160 : null)   /* quăng: dừng ở tầm ôm vật (thân vừa chạm) — gần hơn thì tách thân đẩy đối thủ lùi */ ?? 220;
    const gap = Math.abs(other.x - me.x);
    let snapMax = 0;                                              // quãng 'tự canh tầm' engine cho phép (giống fire: theo tốc độ người thật)
    if (e.snap !== false && !grappling && MOVES[beat.do]) {
      const d = MOVES[beat.do], hp = typeof impactFrac === 'function' ? clamp(impactFrac(beat.do), 0.15, 1) : 0.5, sp = AIR_TAKEOFF[beat.do] ?? hp * 0.85;
      snapMax = (AIR_TAKEOFF[beat.do] != null ? 1000 : 700) * sp * (e.duration || d.dur) + 20;
    }
    const lunge = MOVES[beat.do] && MOVES[beat.do].root && (MOVES[beat.do].root.dx || 0) > 100;
    if (lunge && gap < need - snapMax - 30) {                      // đòn LAO NGƯỜI mà đứng quá gần → lùi lấy đà về đúng tầm
      X.approached = true;
      const dir = Math.sign(other.x - me.x) || Math.sign(me.fx) || 1, tx = clamp(other.x - dir * need, -ARENA_WALL + 30, W + ARENA_WALL - 30);
      (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: 'step(lùi lấy đà)' });
      w.fire(normEvent(w, { t: w.t, actor: me.id, action: 'step', to: [tx, me.ground] }));
      X.waitRun = me;
      return false;
    }
    if (gap > need + snapMax - 10) {
      X.approached = true;
      (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: 'run(áp sát)' });
      const run = normEvent(w, { t: w.t, actor: me.id, action: 'run', target: other.id, gap: need });
      if (grappling) me.gripT = w.t;                                // áp sát để ÔM/QUĂNG: tạm bỏ khe hở duel (đầu 2 người đổ tới chạm khe 70px → chân cách ~330px, ngoài tầm quăng)
      w.fire(run); X.waitRun = me;
      return false;                                                 // chưa xong nhịp: chờ chạy tới
    }
  }
  // Chỉ đổi cảnh và phát âm sau khi đã chạy tới đúng vị trí, kể cả với nhịp đặc biệt.
  if (typeof duelBeatCamera === 'function') duelBeatCamera(w, beat, me, other);
  if (beat.cue === 'breakBeat') w.sfx('breakBeat', null);
  if (beat.cue === 'exhale' && beat.do !== 'ko') w.sfx('exhale', me);
  if (typeof DUEL_BEATS !== 'undefined' && DUEL_BEATS[beat.do]) {   // nhịp duel: cắt cảnh / phóng luân / lướt phản lực
    DUEL_BEATS[beat.do](w, me, other, beat, X); (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: beat.do });
    if (beat.do !== 'sceneCut') X.prev = { t: w.t, ev: { _beat: X.id + ':' + X.i }, actor: me, hadAtt: false };
    X.approached = false; return true;
  }
  if (beat.do === 'crossOver') { crossOver(w, me, other, beat); (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: 'crossOver' }); X.prev = { t: w.t, ev: { _beat: X.id + ':' + X.i }, actor: me, hadAtt: false }; X.approached = false; return true; }
  if (beat.do === 'wallJump') { const ok = typeof wallJump === 'function' && wallJump(w, me, other, beat); (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: ok ? 'wallJump' : 'wallJump(failed)' }); X.prev = { t: w.t, ev: { _beat: X.id + ':' + X.i }, actor: me, target: other }; X.approached = false; return true; }
  if (beat.chase && beat.do === 'airJump') { airJump(w, me, other, beat); (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: 'airJump' }); X.prev = { t: w.t, ev: { _beat: X.id + ':' + X.i }, actor: me, target: other }; X.approached = false; return true; }
  const ev = normEvent(w, e);
  if (w.sc.pace === 'duel' && !THROWS[beat.do] && !GRAPPLE_ACTIONS[beat.do] && beat.do !== 'slowmo' && ev.duration > 0 && beat.duration == null) ev.duration /= DUEL_SPEED * (w.od && w.od.a === me && w.t < w.od.until && !beat.special ? (w.od.speed || 1.1) : 1);   // duel: ra đòn nhanh hơn
  ev._beat = `${X.id}:${X.i}`;
  ev.cue = beat.cue;
  ev.verifyMiss = beat.expect === 'miss';
  if (isAir(me)) ev.air = true;
  w.fire(ev);
  (w.beatLog || (w.beatLog = [])).push({ t: w.t, x: X.id, i: X.i, by: me.id, do: beat.do, air: !!ev.air });
  const hadAtt = (w.attacks || []).some(r => r.ev && r.ev._beat === ev._beat);
  if (beat.do === 'slowmo') { /* hiệu ứng: không thay 'nhịp trước' */ }
  else if (beat.with && X.prev) { (X.prev.also || (X.prev.also = [])).push(ev._beat); X.prev.hadAtt = X.prev.hadAtt || hadAtt; if (hadAtt) X.prev.resT = null; }   // cùng lúc: gộp, chờ tất cả
  else X.prev = { t: w.t, ev, actor: me, target: ev.target ? w.byId[ev.target] : null, hadAtt };
  X.reApp = 0;
  X.approached = false;
  return true;
}

/* ĐỔI BÊN: bật lộn qua đầu đối thủ, đáp phía sau (quỹ đạo vật lý tự chủ → tiếp đất bằng chân, tự quay lại).
   beat: { do:'crossOver', height (đỉnh, mặc định 360), gap (đáp cách đối thủ, 170), time (tổng thời gian bay, tự tính) } */
function crossOver(w, me, other, beat) {
  const P0 = profOf(w, beat.physics), P = { ...P0, g: P0.g * 1.6 }, g = P.g, H = beat.height ?? 360;   // trọng lực riêng ×1.6: cú lộn gắt ~0.9s (không bồng bềnh)
  const dir = Math.sign(other.x - me.x) || Math.sign(me.fx) || 1;
  const tx = clamp(other.x + dir * (beat.gap ?? 170), -ARENA_WALL + 60, W + ARENA_WALL - 60);
  const vy0 = Math.sqrt(2 * g * H), T = 2 * vy0 / g;
  me.upper = null; me.stance = 'stand'; me.fTarget = me.fx = dir;
  me.motion = { type: 'move', def: MOVES.flipOver, start: w.t, dur: T, fx: me.x, tx: me.x, fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'flipOver' } };
  me.phys = { air: true, ctrl: true, vx: (tx - me.x) / T, vy: -vy0, w: 0, ang: 0, bounces: 0, P, recover: false, rest: 0 };
  physLog(w, me, 'crossOver', { tx: Math.round(tx), T: +T.toFixed(2) });
}

/* nhảy đuổi theo: nhắm vị trí ĐOÁN TRƯỚC của đối thủ sau T giây (đối thủ đang bay theo vật lý → tính theo trọng lực của nó) */
function airJump(w, me, other, beat) {
  const T = beat.time ?? 0.38, P = profOf(w, beat.physics);
  let px = other.x, ph = -(other.yOff || 0);
  if (other.phys && other.phys.air) {
    const o = other.phys, g = o.P.g;
    px = other.x + o.vx * T; ph = Math.max(0, -(other.yOff || 0) - (o.vy * T + 0.5 * g * T * T));
  }
  ph = Math.max(ph, beat.height || 0);                              // height: độ cao tối thiểu muốn gặp nhau (2 người cùng nhảy)
  const dir = Math.sign(px - me.x) || Math.sign(me.fx) || 1;
  const tx = px - dir * (beat.gap ?? 150);                         // dừng trước mặt đối thủ (tầm tay/chân)
  const vx = clamp((tx - me.x) / T, -1400, 1400), vy = -((ph + 0.5 * P.g * T * T) / T);
  me.upper = null; me.stance = 'stand'; me.fTarget = me.fx = dir;
  me.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: me.x, tx: me.x, fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'airJump' } };
  me.phys = { air: true, ctrl: true, vx, vy: clamp(vy, beat.time ? -2800 : -1900, -500), w: 0, ang: 0, bounces: 0, P, recover: false, rest: 0 };
  physLog(w, me, 'airJump', { vx: Math.round(vx), vy: Math.round(me.phys.vy), px: Math.round(px), ph: Math.round(ph) });
}

/* mỗi tick (v2), sau va chạm: chạy các nhịp đã sẵn sàng */
function runExchanges(w) {
  for (const X of (w.exchanges || [])) {
    let guard = 0;
    while (X.i < X.beats.length && guard++ < 8) {
      const beat = X.beats[X.i];
      if (X.waitRun) {                                              // đang chạy tới cho nhịp này
        const m = X.waitRun.motion;
        if (m && m.type === 'step' && w.t - m.start < m.dur && w.t - X.since < 3) break;
        X.waitRun = null;
      } else if (!beatReady(w, X, beat)) break;
      if (!fireBeat(w, X, beat)) break;
      const entry = w.beatLog[w.beatLog.length - 1];
      entry.videoT = w.videoT;
      if (Number.isInteger(beat.music) && beat.music >= 0 && beat.music <= 3) entry.music = beat.music;
      X.i++; X.since = w.t;
      if (!(X.beats[X.i] && X.beats[X.i].with)) break;              // 'with' → chạy cùng frame
    }
  }
}

// Các nhịp có expect giữ ý đồ biên kịch kể cả khi bộ sinh phim tự chữa lỗi.
function beatMismatches(w) {
  const results = new Map(w.hitLog.filter(h => h.beat).map(h => [h.beat, h.result]));
  const errors = [];
  for (const exchange of w.exchanges) {
    for (let i = 0; i < exchange.i; i++) {
      const beat = exchange.beats[i];
      if (!beat.expect) continue;
      const actual = results.get(`${exchange.id}:${i}`) || 'chưa có kết quả';
      if (beat.expect === 'miss' && (actual === 'whiff' || actual === 'dodged')) continue;
      if (actual !== beat.expect) {
        errors.push(`exchange#${exchange.id} nhịp ${i + 1} (${beat.do}) cần ${beat.expect}, thực tế ${actual}`);
      }
    }
  }
  return errors;
}
