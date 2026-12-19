'use strict';
/* Stickman Shorts Engine — world.js: World, mô phỏng bước cố định 60 FPS */

/* ---------------- World (deterministic sim) ----------------
   frame = đồng hồ video (luôn tăng)
   t     = đồng hồ kịch bản (đứng yên trong lúc hitstop) */
class World extends WorldFX {
  constructor(sc) { super(); this.sc = sc; this.duration = sc.duration; this.reset(); }

  reset() {
    this.t = 0; this.step = 0; this.frame = 0; this.freeze = 0; this.ev = 0;
    this.cutFrames = [];
    this.boardIndex=0; this.boardLog=[]; this.boardDrop=null;
    this.previewEnd = null;
    this.rng = mulberry32(20241124);
    this.particles = []; this.shake = 0; this.punch = 0; this.flash = 0;
    this.cues = [];                                   // cue âm thanh (xem audio.js)
    // Tua lại phải cho cùng nhịp, camera và âm thanh như lúc mới nạp.
    this.exchanges = []; this.beatLog = []; this.shotLog = []; this.physLog = [];
    this.koAt = null; this.od = null; this.focus = null; this.lastActor = null;
    this.shot = null; this.compT = null; this.compI = 0; this.cutNext = false;
    this.drops = []; this.blades = []; this.travel = null; this.trans = null; this.impF = null;
    this.bladeQ = [];
    this.airStaffClash = this.releasedKnife = null;
    this.flowLost = this.flowLog = this._white = this._am = this._linh = this._phep = this._dat = null;   // trạng thái của Flow: tua lại phải sạch
    this.projectiles = []; this.lockDomeFrame = -1; this.zapFrame = -1;
    this.scene = new Scene(this.sc);
    this.landscape = this.sc.landscape ? { name: this.sc.landscape, start: 0, from: null } : null;
    this.hitLog = []; this.attacks = []; this.contacts = []; this.contactLog = []; this.activeContacts = []; this.pendingHits = []; this.injected = []; this.slowLeft = 0; this.slowAcc = 0; this.subAlpha = null;                  // bối cảnh sống (gió, cây, chướng ngại...)
    this.cam = { x: 0, y: 0, zoom: 1, fx: W / 2, fz: 1, fxv: 0, fzv: 0, fy: 0, fyv: 0, rot: 0, rotv: 0, sy: 1 };   // fy / rot: quay phim duel (duel.js)   // fx/fz: camera bám theo nhân vật
    this.actors = this.sc.actors.map((d, i) => new Actor(d, i));
    this.byId = {};
    for (const a of this.actors) this.byId[a.id] = a;
    if (this.sc.pace === 'duel') this.sc.actors.forEach((d, i) => { const a = this.actors[i]; if (a) { a.duelStyle = d.style || (i === 0 ? 'brawler' : 'kungfu'); a.stanceI = 0; } });   // duel: phong cách thế đứng
    for (const a of this.actors) {
      if (!a.explicitFacing) a.fx = a.fTarget = a.towardOpp(this);
      a.solve(); a.prevJ = a.J;
    }
    const ct = this.camTarget(); this.cam.fx = ct.x; this.cam.fz = ct.z; this.cam.zoom = ct.z;
  }

  get done() {
    if(this.sc.board)return this.frame>=FrameBoard.tickAt(this.sc.board.frames,this.sc.fps);
    return this.t >= this.duration - 1e-9;
  }
  get videoT() { return this.frame * DT; }

  tick() {
    this.frame++;
    const before=this.hitLog.length;
    if (this.freeze > 0) {                       // HITSTOP: nhân vật + hạt khựng lại, chỉ camera rung
      this.freeze--;
      for (const a of this.actors) { a.prevJ = a.J; a.prevRest = a.rest; }
      Puppet.hold(this);
      this.updateCam(true);
      return;
    }
    if (this.slowLeft > 0) {                      // SLOW MOTION: mô phỏng chạy chậm, hình nội suy giữa 2 bước
      this.slowAcc += this.slowScale;
      this.subAlpha = this.slowAcc % 1;
      if (this.slowAcc < 1) { this.updateCam(true); return; }
      this.slowAcc -= 1; this.slowLeft--;
      if (this.slowLeft <= 0) this.subAlpha = null;
    }
    const cuts = this.sc.cuts;
    while (cuts && this.cutFrames.length < cuts.length && cuts[this.cutFrames.length].t <= this.t + 1e-9) {
      const cut = cuts[this.cutFrames.length], a = this.byId[cut.actor];
      this.cutFrames.push(this.frame - 1);
      duelBeatCamera(this, cut, a, this.actors.find(b => b !== a));
    }
    const evs = this.sc.events;
    if(this.sc.board)FrameBoard.prepare(this);
    else while (this.ev < evs.length && evs[this.ev].t <= this.t + 1e-9) this.fire(evs[this.ev++]);
    this.injected.sort((a, b) => a.t - b.t);
    while (this.injected.length && this.injected[0].t <= this.t + 1e-9) this.fire(this.injected.shift());
    for (let i = 0; i < this.pendingHits.length;) {
      if (this.pendingHits[i].time <= this.t + 1e-9) this.applyHit(this.pendingHits.splice(i, 1)[0]); else i++;
    }
    if (this.sc.combat === 'v2') physStep(this);                // v2: vật lý văng (gốc + góc xoay) theo đồng hồ kịch bản
    if (this.sc.flow) { Flow.step(this); if (this.sc.flow.linh) Linh.ghi(this); if (this.sc.flow.phep) Phep.step(this); if (this.sc.flow.canh) Dat.buoc(this); } else for (const a of this.actors) a.update(this);
    if (this.sc.combat === 'v2' && !this.sc.flow) { combatPostUpdate(this); runExchanges(this); if (typeof duelPostUpdate === 'function') duelPostUpdate(this); }   // v2: sân → tách thân → tiếp xúc → chân trụ → va chạm → chống xuyên → nhịp phối hợp
    if (this.sc.combat !== 'v2') for (const a of this.actors) {   // sân: không cho văng quá xa (camera vẫn giữ được 2 người)
      const lo = -260, hi = W + 260;
      if (a.x < lo) a.x += (lo - a.x) * 0.12; else if (a.x > hi) a.x -= (a.x - hi) * 0.12;   // kéo về êm, không giật
    }
    if (this.sc.combat !== 'v2') this.separate();
    this.updateProjectiles();
    if(this.sc.board)FrameBoard.observe(this);
    for(let i=before;i<this.hitLog.length;i++)this.hitLog[i].videoFrame=FrameBoard.frameAt(this);
    this.updateParticles();
    this.scene.update(this);
    this.updateCam(false);
    this.step++;
    this.t = this.step * DT;
  }

  seek(vt) {
    this.reset();
    const n = Math.round(Math.max(0, vt) / DT);
    while (this.frame < n && !this.done) this.tick();
    for (const a of this.actors) { a.prevJ = a.J; a.prevRest = a.rest; }
    this.cues.length = 0;                             // tua thì không phát lại tiếng
  }

  fire(ev) {
    if (typeof ev.to === 'string') {                     // "to": "tank" → nhảy/lướt lên mặt chướng ngại
      const tgt = this.scene.propTarget(ev.to);
      ev = { ...ev, to: tgt || null, prop: ev.to };
    }
    const a = this.byId[ev.actor], d = ev.duration, st = ev.t;
    if (this.sc.combat === 'v2' && ev.action === 'exchange') { startExchange(this, ev); return; }
    if (typeof duelOnFire === 'function') duelOnFire(this, ev, a);         // duel: cận cảnh người ra đòn lớn
    if (this.sc.combat === 'v2' && a && a.phys && a.phys.air && ev.air && ev.action !== 'slowmo') {   // ra đòn GIỮA KHÔNG TRUNG: lấy lại thăng bằng, vẫn bay theo quán tính
      if (ev.target && this.byId[ev.target]) { const d0 = Math.sign(this.byId[ev.target].x - a.x) || Math.sign(a.fx) || 1; a.fTarget = a.fx = d0; }   // đòn trên không: quay về đối thủ
      if (!a.phys.ctrl) { const s = a.sp.rot; s.x = ((s.x % TAU) + TAU + Math.PI) % TAU - Math.PI; s.v = 0; a.phys.ctrl = true; physLog(this, a, 'airControl'); }
    } else if (this.sc.combat === 'v2' && a && a.phys && ev.action !== 'slowmo' && !ev._auto) {   // v2: lệnh mới của kịch bản → tắt vật lý văng
      if (a.phys.air && this.auditLog) this.auditLog.push(`${this.t.toFixed(2)} ${a.id} ra lệnh ${ev.action} khi còn đang BAY do lực (đợi tiếp đất)`);
      a.phys = null;
    }
    if (this.sc.combat === 'v2' && a && a.stance === 'lieFront' && /^(kipUp|getup|struggleUp)$/.test(ev.action) && MOVES.getUpFront) {   // nằm SẤP → đứng dậy bằng chống tay (kipUp là bật lưng, chỉ khi nằm ngửa)
      ev = { ...ev, action: 'getUpFront', duration: MOVES.getUpFront.dur };
    }
    if (ev.action === 'hold') { startHold(this, ev); return; }
    if (this.sc.combat === 'v2' && GRAPPLE_ACTIONS[ev.action] != null && grappleEvent(this, ev)) return;
    if ((ev.action === 'groundRoll' || ev.action === 'legCatch' || ev.action === 'stepVault') && this.byId[ev.partner]) { this.firePair(this.byId[ev.actor], this.byId[ev.partner], ev); return; }
    if (ev.action === 'slowmo') { this.slowLeft = Math.round(d / DT); this.slowScale = ev.scale || 0.35; this.slowAcc = 0; return; }
    if (ev.target && ev.hit && ev.action !== 'slowmo') this.scheduleHit(a, ev);
    const imp = (ev.target && ev.hit) ? { hitstop: 0, shake: 0 } : impactOf(ev);      // va chạm do hệ thống hit lo
    const tg = Array.isArray(ev.to) && ev.to[1] != null ? ev.to[1] : a.ground;

    /* --- chiêu trong thư viện (moves.js) --- */
    if (ev.action === 'pose' && !POSES[ev.pose]) ev = { ...ev, pose: 'standAlert' };
    const def = ev.action === 'mocap' ? mocapDef(ev) : ev.action === 'pose' ? {
      key: 'pose:' + ev.pose, name: ev.pose, dur: ev.duration, handsBusy: true, lockFacing: !!ev.lockFacing,
      endStance: ev.hold ? ev.pose : undefined,
      keys: [{ t: 0, pose: 'idle' }, { t: Math.min(0.35, 0.3 / ev.duration), ease: 'easeOutBack', pose: ev.pose }, { t: 1, pose: ev.pose }],
      face: ev.face || (/Defeat|chest/.test(ev.pose) ? 'hurt' : 'normal'), cues: [],
    } : ev.poseKeys ? { ...MOVES[ev.action], keys:ev.poseKeys } : MOVES[ev.action];
    if (def) {
      if (!def.fromDown && a.stance !== 'stand') a.stance = 'stand';           // đang nằm/ăn mừng mà ra chiêu → tự đứng
      if (def.startStance) a.stance = def.startStance;
      const dx = def.root ? (def.root.dx || 0) * a.towardOpp(this) : 0;
      const tx = Array.isArray(ev.to) ? ev.to[0] : a.x + dx;
      const mv = { type: 'move', def, start: st, dur: d, fx: a.x, tx, fg: a.ground, tg: def.root ? tg : a.ground, ci: 0, imp, ev, y0: a.yOff < -5 ? a.yOff : 0 };
      if (ev.reverse) { const ddx = mv.tx - mv.fx; mv.tx = a.x; mv.fx = a.x - ddx; mv.rev = true; mv.ci = 1e9; }   // phát NGƯỢC: bắt đầu tại chỗ đang đứng, đi ngược quãng của động tác
      if (def.hang) {                                    // bám mép: đứng phía gần, quay mặt vào chướng ngại
        const E = this.scene.propEdge(ev.prop || 'tank', a);
        if (E) { mv.tx = E.x; mv.hangTop = E.top; mv.propName = ev.prop || 'tank'; a.fTarget = E.face; }
      }
      if (ev.target && this.byId[ev.target]) {                  // ra đòn: quay mặt NGAY về mục tiêu (không chờ lò xo quay người)
        const d0 = Math.sign(this.byId[ev.target].x - a.x) || Math.sign(a.fx) || 1;
        a.fTarget = d0; a.fx = d0; a.fv = 0; if (ev.action === 'mocap') mv.dir = d0;
      }
      if (ev.action !== 'mocap' && ev.target && ev.snap !== false && MOVE_GAP[ev.action] && this.byId[ev.target] && !(a.phys && a.phys.air)) {   // đang bay: không canh tầm mặt đất   // tự canh tầm chiêu engine
        const T = this.byId[ev.target], dir = Math.sign(T.x - a.x) || Math.sign(a.fx) || 1;
        const hitP = clamp(typeof impactFrac === 'function' ? impactFrac(ev.action) : 0.5, 0.15, 1);
        const G0 = ev.gap ?? MOVE_GAP[ev.action];                     // nhịp có gap riêng → canh tầm theo gap đó
        mv.snapOff = clamp((T.x - dir * G0) - a.x, -420, 420); mv.snapP = AIR_TAKEOFF[ev.action] ?? hitP * 0.85; mv.snapMax = (AIR_TAKEOFF[ev.action] != null ? (this.sc.combat === 'v2' ? 1000 : 1400) : 700) * mv.snapP * ev.duration + 20;   // bước thường ~700px/s; đòn bay có lấy đà ~1000px/s
        if (this.auditLog && ev.hit !== 'miss' && !/^(slip|duck|duckV2|backstep|jump|block|parry|crossBlock|highBlock|lowBlock|roll|dive|sideStep)$/.test(ev.hit || '') && Math.abs(mv.snapOff) > mv.snapMax + 40) this.auditLog.push(`${this.t.toFixed(2)} ${a.id} ${ev.action}→${T.id} thiếu tầm ${Math.round(Math.abs(mv.snapOff) - mv.snapMax)}px (cần tiếp cận trước)`);   // né / đỡ có chủ ý: không cần chạm tới
        mv.snapOff = clamp(mv.snapOff, -mv.snapMax, mv.snapMax);
        mv.snapT = T; mv.snapKind = 'gap'; mv.snapGap = G0; mv.snapDir = dir;
        a.fTarget = dir;
      }
      if (ev.action === 'mocap' && ev.target && ev.snap !== false && def.mocap.tr.meta && def.mocap.tr.meta.reach != null && this.byId[ev.target]) {
        const T = this.byId[ev.target], meta = def.mocap.tr.meta, dir = Math.sign(T.x - a.x) || Math.sign(a.fx) || 1;
        const predLimb = a.x + (meta.rootAtHit * (ev.travel ?? 1) + meta.reach) * dir;
        mv.snapOff = clamp((T.x - dir * 40) - predLimb, -420, 420);
        mv.snapT = T; mv.snapKind = 'mocap'; mv.snapReach = meta.rootAtHit * (ev.travel ?? 1) + meta.reach; mv.snapDir = dir;
        mv.snapP = clamp(((meta.takeoff != null && meta.takeoff < meta.hit ? meta.takeoff : meta.hit) - ev.from) / (ev.to - ev.from), 0.05, 1);
        a.fTarget = a.fx = dir; mv.dir = dir;
      }
      if (ev.action === 'mocap' && mv.dir == null) { const d0 = a.towardOpp(this); mv.dir = d0; a.fTarget = d0; a.fx = d0; }
      if (def.layer === 'upper') a.upper = mv;
      else { a.motion = mv; a.upper = null; if (!def.root && !mv.y0) a.yOff = 0; }
      return;
    }
    if (a.stance !== 'stand' && ev.action !== 'idle') a.stance = 'stand';
    switch (ev.action) {
      case 'idle': a.motion = null; a.upper = null; a.yOff = 0; break;
      case 'dash': {
        const tx = ev.to ? ev.to[0] : a.x + a.towardOpp(this) * 250;
        a.motion = { type: 'dash', start: st, dur: d, fx: a.x, tx, fg: a.ground, tg };
        a.yOff = 0; break;
      }
      case 'run':
      case 'sneak':
      case 'walk':
      case 'step': {                                   // bước chân: ~420px/s (walk thả lỏng ~260px/s), mỗi bước ~110px
        const TT = !ev.to && ev.target && this.byId[ev.target];          // tiếp cận: dừng cách mục tiêu 'gap' px
        const tx = ev.to ? ev.to[0] : TT ? TT.x - (Math.sign(TT.x - a.x) || 1) * (ev.gap ?? 190) : a.x + a.towardOpp(this) * 120, dist = Math.abs(tx - a.x);
        const relaxed = ev.action === 'walk', gait = ev.action === 'run' ? 'run' : ev.action === 'sneak' ? 'sneak' : null;
        const spd = (gait === 'run' ? 720 : gait === 'sneak' ? 180 : relaxed ? 260 : 420) * (this.sc.tempo || 1) * (this.sc.pace === 'duel' ? 1.35 : 1);   // duel: chạy áp sát nhanh hơn
        a.motion = { type: 'step', relaxed, gait, start: st, dur: ev.duration > 0.05 ? ev.duration : Math.max(0.25, dist / spd), fx: a.x, tx, fg: a.ground, tg,
                     cycles: Math.max(1, Math.round(dist / (gait === 'run' ? 330 : gait === 'sneak' ? 120 : relaxed ? 180 : 220))) };
        a.yOff = 0; break;
      }
      case 'jump': {
        const tx = ev.to ? ev.to[0] : a.x;
        a.motion = { type: 'jump', start: st, dur: d, fx: a.x, tx, fg: a.ground, tg, h: ev.height || 240 };
        break;
      }
      case 'knockback': {
        const tx = ev.to ? ev.to[0] : a.x - a.towardOpp(this) * 200;
        a.upper = null;
        a.motion = { type: 'knockback', start: st, dur: d, fx: a.x, tx, fg: a.ground, tg, h: 50 };
        this.hit(a, Math.sign(tx - a.x) || -a.towardOpp(this), imp);
        return;
      }
      case 'block':
        a.upper = { type: 'block', start: st, dur: d, done: false, imp };
        if (!a.motion && a.stance === 'stand' && (ev.push ?? 28) !== 0)   // đỡ xong bị dội lùi nhẹ (như video)
          a.motion = { type: 'slide', start: st + d * BLOCK_IMPACT, dur: 0.22, fx: a.x, tx: a.x - a.towardOpp(this) * (ev.push ?? 28), fg: a.ground, tg: a.ground };
        return;
      case 'slash':
        a.upper = { type: 'slash', start: st, dur: d, done: false, imp: hasImpact(ev) ? imp : null };
        return;
    }
    if (hasImpact(ev)) { const c = a.chest(); this.impact(c.x, c.y, imp, a.color, 140); }
  }

  /* ================= HỆ THỐNG VA CHẠM =================
     event tấn công có "target" + "hit": vùng (face|chest|body|legs|side) hoặc kết quả phòng thủ
     (block|parry|duck|slip|backstep|jump|highBlock|lowBlock|miss). "strength": light|medium|heavy, "react": ép phản ứng. */
  scheduleHit(a, ev) {
    const T = this.byId[ev.target]; if (!T || T === a) return;
    const meta = ev.action === 'mocap' && MOCAP.tracks[ev.src] ? MOCAP.tracks[ev.src].meta || {} : null;
    if (ev.hit === 'auto') ev = { ...ev, hit: (meta && meta.region) || 'chest' };
    const frac = meta ? clamp(((meta.hit ?? (ev.to - ev.from) / 2) - ev.from) / (ev.to - ev.from), 0, 1)
               : ev.action === 'slash' ? SLASH_IMPACT : (typeof impactFrac === 'function' ? impactFrac(ev.action) : 0.5);
    const time = ev.t + frac * ev.duration;
    const P = IMPACT_PRESET[ev.strength] || IMPACT_PRESET.medium;
    const v2 = this.sc.combat === 'v2';
    const dTr = hasMocap() && MOCAP.tracks[ev.hit];
    if (dTr && dTr.meta) {                                      // phòng thủ bằng clip CMU (vd "cmu_block_left_1"): canh frame đỡ trùng frame đòn
      const dm = dTr.meta, lead = dm.hit ?? dm.duration / 2;
      this.injected.push({ t: Math.max(ev.t, time - lead), actor: T.id, action: 'mocap', src: ev.hit, from: 0, to: dm.duration, duration: dm.duration, travel: 0.4, _auto: true });
      if (v2) { registerAttack(this, a, T, ev, time, P); return; }
      this.pendingHits.push({ time, attacker: a, target: T, region: 'chest', strength: 'light', blockFx: true, P: IMPACT_PRESET.light });
      return;
    }
    if (DEFENSE_LEAD[ev.hit] != null) {                       // phòng thủ: tự cho mục tiêu đỡ/né đúng lúc
      const act = v2 && V2_DEFENSE[ev.hit] ? V2_DEFENSE[ev.hit] : ev.hit;   // v2 dùng biến thể né/đỡ đúng hình học
      // v2: né/đỡ phải XONG tư thế khi khung tiếp xúc mở (sớm hơn lúc ra đòn ~0.12·dur) + trễ lò xo tư thế ~0.05s
      const lead = DEFENSE_LEAD[ev.hit] + (v2 && act !== 'jump' ? Math.max(0.05, 0.12 * (ev.duration || 0.4)) + 0.05 : 0);
      const dEv = { t: Math.max(ev.t, time - lead), actor: T.id, action: act, _auto: true,
        duration: act === 'block' ? 0.3 : act === 'jump' ? 0.7 : (MOVES[act] ? MOVES[act].dur : 0.35), to: null,
        height: act === 'jump' ? 300 : null, hitstop: act === 'block' || /Block|parry/.test(act) ? P.hitstop - 1 : 0, shake: P.shake * 0.7,
        push: act === 'block' ? (ev.strength === 'heavy' ? 70 : ev.strength === 'light' ? 20 : 40) : null };
      if (act === 'jump') { const dir = Math.sign(T.x - a.x) || 1; dEv.to = [T.x + dir * 90, T.ground]; }
      this.injected.push(dEv);
      if (v2) registerAttack(this, a, T, ev, time, P);
      return;
    }
    // Nhịp nhử cũ bỏ qua va chạm. Khi cần xác nhận hụt, vẫn đo trên tư thế thật.
    if (ev.hit === 'miss' && !(v2 && ev.verifyMiss)) return;
    if (v2) { registerAttack(this, a, T, ev, time, P); return; }
    this.pendingHits.push({ time, attacker: a, target: T, region: ev.hit, strength: ev.strength, react: ev.react, P });
  }
  /* động tác ghép đôi: cả 2 nhân vật cùng chạy 1 bộ điều khiển chung */
  firePair(A, B, ev) {
    const mk = (X, key, extra) => {
      X.upper = null; if (X.stance !== 'stand') X.stance = 'stand';
      X.motion = { type: 'move', def: MOVES[key], start: ev.t, dur: ev.duration, fx: X.x, tx: X.x, fg: X.ground, tg: X.ground, ci: 0,
                   imp: { hitstop: 0, shake: 0 }, ev, ...extra };
    };
    if (ev.action === 'groundRoll') {
      const st = { c: (A.x + B.x) / 2, turns: ev.turns || 1 };
      const a0 = A.x < B.x ? Math.PI : 0;                       // A ở bên trái → góc π
      mk(A, 'groundRoll', { pair: st, phase0: a0, partner: B }); mk(B, 'groundRoll', { pair: st, phase0: a0 + Math.PI, partner: A });
      this.shake = Math.max(this.shake, 10); this.sfx('fall', A, 0.8);
    } else if (ev.action === 'stepVault') {                    // A lao tới, giậm lên ngực B, bật lên: lộn ra (flip) / đá xoay (kick)
      const kick = ev.variant === 'kick', D = ev.duration;
      const side = Math.sign(A.x - B.x) || -1;                   // A ở phía nào của B
      A.upper = null; if (A.stance !== 'stand') A.stance = 'stand';
      A.motion = { type: 'move', def: MOVES[kick ? 'stepVaultKick' : 'stepVault'], start: ev.t, dur: D, fx: A.x, tx: A.x, fg: A.ground, tg: A.ground,
                   ci: 0, imp: { hitstop: 0, shake: 0 }, ev, partner: B, side, x0: A.x };
      A.fTarget = A.fx = -side;
      // B bị giậm vào ngực: bật lùi đúng lúc chân đặt lên
      this.injected.push({ t: ev.t + 0.34 * D, actor: B.id, action: 'chestRecoil', duration: 0.45, _auto: true });
      this.pendingHits.push({ time: ev.t + 0.34 * D, attacker: A, target: B, region: 'chest', strength: 'light', blockFx: false, P: IMPACT_PRESET.light, noReact: true });
      if (kick) this.pendingHits.push({ time: ev.t + 0.62 * D, attacker: A, target: B, region: 'face', strength: ev.strength || 'heavy',
                                        react: ev.react || 'airKnockback', P: IMPACT_PRESET[ev.strength || 'heavy'] });
    } else {                                                    // legCatch: A chụp chân B
      mk(A, 'catchLeg', { partner: B }); mk(B, 'caughtLeg', { partner: A });
      this.sfx('punch', A, 0.6);
    }
  }
  regionPoint(T, region) {
    const J = T.J;
    if (region === 'face') return { x: J.head.x, y: J.head.y + 10 };
    if (region === 'chest') return { x: lerp(J.neck.x, J.pelvis.x, 0.25), y: lerp(J.neck.y, J.pelvis.y, 0.25) };
    if (region === 'legs') return { x: (J.kneeF.x + J.kneeB.x) / 2, y: (J.kneeF.y + J.kneeB.y) / 2 };
    return { x: lerp(J.neck.x, J.pelvis.x, 0.6), y: lerp(J.neck.y, J.pelvis.y, 0.6) };
  }
  applyHit(h) {
    const { attacker: A, target: T, region, strength, P } = h;
    if (h.blockFx) {                                            // đỡ bằng clip: tia lửa tại tay gần đối thủ nhất
      const J = T.J, p = h.point || (Math.abs(J.handF.x - A.x) < Math.abs(J.handB.x - A.x) ? J.handF : J.handB);
      this.burst(p.x, p.y, -Math.PI / 2, 2.6, 22, ['#ffd35a', '#ffffff'], 500, 1500, 0.4, 5);
      if (this.sc.pace !== 'duel') { this.ring(p.x, p.y, '#ffe9a8', 1100, 0.24, 9); this.impact(p.x, p.y, P, '#ffd35a', 130); }
      else this.impact(p.x, p.y, { hitstop: strength === 'heavy' ? 2 : 1, shake: strength === 'heavy' ? 8 : 4 }, '#ffd35a', 40);   // duel: không cục nổ / vòng khiên
      if (h.mirror) this.sfx('mirror', null);
      else this.sfx('clash', T, 0.7);
      this._lastBlockResult = h.result;
      if (typeof duelBlockFx === 'function') duelBlockFx(this, p, A, T, strength);   // duel: tia hất về sau + trượt lùi + khuỵu + vỡ thủ
      if (h.result !== 'clash') this.hitLog.push({ t: this.t, a: A.id, b: T.id, beat: h.beat, result: h.result || 'block', region, part: h.part, x: Math.round(p.x), y: Math.round(p.y) });
      return;
    }
    if (T.stance !== 'stand' && /lie|down/i.test(T.stance)) { this.hitLog.push({ t: this.t, a: A.id, b: T.id, beat: h.beat, result: 'ignored', region }); return; }   // đang nằm: không phản ứng lại
    const dir = Math.sign((T.x + (T.sepX || 0)) - (A.x + (A.sepX || 0))) || -Math.sign(T.fx) || 1;
    let p = h.geo ? h.point : this.regionPoint(T, region);
    if (h.geo) this.hitLog.push({ t: this.t, a: A.id, b: T.id, result: 'hit', region, part: h.part, limb: h.limb, strike: h.strike, tip: A.J[h.limb] && { x: Math.round(A.J[h.limb].x), y: Math.round(A.J[h.limb].y) }, head: { x: Math.round(T.J.head.x), y: Math.round(T.J.head.y) }, x: Math.round(p.x), y: Math.round(p.y), bx: Math.round(T.x), beat: h.beat });
    else {                                                           // chi gần mục tiêu nhất (tay/chân/mũi kiếm)
      const J = A.J, c = [J.handF, J.handB, J.footF, J.footB, J.kneeF, J.kneeB];
      if (A.weapon === 'sword') c.push({ x: J.handF.x + J.wDir.x * SWORD_LEN, y: J.handF.y + J.wDir.y * SWORD_LEN });
      if (A.weapon === 'chakram') c.push(J.c1, J.c2);
      let best = null, bd = Infinity;
      for (const q of c) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < bd) { bd = d; best = q; } }
      if (bd > 200) { this.hitLog.push({ t: this.t, a: A.id, b: T.id, result: 'whiff', region, dist: Math.round(bd) }); if (this.auditLog) this.auditLog.push(`${this.t.toFixed(2)} ${A.id}→${T.id} đòn không tới (${Math.round(bd)}px)`); this.sfx('slash', A, 0.4); return; }          // hụt thật sự: không nổ, không phản ứng
      p = { x: lerp(p.x, best.x, 0.5), y: lerp(p.y, best.y, 0.5) }; // nổ tại điểm tiếp xúc
      this.hitLog.push({ t: this.t, a: A.id, b: T.id, result: 'hit', region, dist: Math.round(bd), x: Math.round(p.x), y: Math.round(p.y) });
    }
    const ang = dir > 0 ? 0 : Math.PI;
    const k = strength === 'heavy' ? 1.3 : strength === 'light' ? 0.6 : 1;
    this.burst(p.x, p.y, ang, 1.5, P.sparks, ['#ffffff', '#ffe27a', A.color], 600 * k, 1900 * k, 0.45, 6 * k);
    this.burst(p.x, p.y, ang, TAU, Math.round(P.sparks / 3), ['#ffffff'], 250, 800, 0.25, 3);
    this.ring(p.x, p.y, '#ffffff', 1500 * k, 0.28, 12 * k);
    if (strength === 'heavy') { this.ring(p.x, p.y, A.color, 1000, 0.4, 8); this.particles.push({ type: 'shock', x: T.x, y: T.ground, r: 20, vr: 1400, life: 0.35, max: 0.35, color: '#ffffff' }); }
    this.impact(p.x, p.y, h.big ? { ...P, big: true } : P, strength === 'heavy' ? '#ffffff' : '#ffe27a', P.size);
    if (h.big && typeof duelBigImpact === 'function') duelBigImpact(this, p.x, p.y, A.color);   // chiêu đặc biệt: sóng xung kích + vòng sáng lớn
    if (typeof duelHitFx === 'function' && !h.blockFx) duelHitFx(this, h, p, A, T, strength, dir);   // duel: hiệu ứng va chạm phân cấp
    if (typeof duelHitPush === 'function') duelHitPush(this, T, A, strength);   // duel: trượt lùi (phản ứng văng sẽ ghi đè bằng vật lý)
    if (typeof WEAPON_DEFS !== 'undefined' && WEAPON_DEFS[h.weapon]) {          // vũ khí v2: VẾT CẮT sáng xuyên qua người theo hướng lưỡi quét
      const ca = h.vel && Math.hypot(h.vel.x, h.vel.y) > 50 ? Math.atan2(h.vel.y, h.vel.x) : ang;
      this.particles.push({ type: 'cut', x: p.x, y: p.y, ang: ca, L: 260 + 160 * k, life: 0.32, max: 0.32, color: A.color });
      this.shake = Math.max(this.shake, 18 * k);
    }
    this.sfx(region === 'legs' || strength === 'light' ? 'punch' : 'hit', A, 0.5 + k * 0.4);
    if (this.scene) this.scene.bump(p.x, p.y, k);
    if (h.noReact) return;
    let react = h.react || (REACTIONS[region] || REACTIONS.chest)[strength];
    if (T.yOff < -40 && !h.react) react = 'airKnockback';                     // trúng khi đang bay
    if (this.sc.combat === 'v2' && (LAUNCH_REACTS.has(react) || (T.phys && T.phys.air))) {   // v2: văng theo VẬT LÝ (lực, hướng, chỗ trúng)
      const ph = launchPhys(this, T, { dir, region, strength, react, point: p, vel: h.vel, vs: h.vs, force: h.force, weapon: h.weapon, av: A.J && A.prevJ ? (A.J.pelvis.x - A.prevJ.pelvis.x) / DT * dir : 0, limb: h.limb, physics: h.physics, down: h.down, big: h.big, exit: h.exit, special: h.special, recover: h.recover, by: A.id });
      if (ph) return;
      react = (REACTIONS[region] || REACTIONS.chest).medium;               // cú đánh không đủ lực để hất bay → chỉ giật lùi tại chỗ
    }
    const rTr = hasMocap() && MOCAP.tracks[react];
    const rEv = rTr && rTr.meta
      ? { t: this.t, actor: T.id, action: 'mocap', src: react, from: 0, to: rTr.meta.duration, duration: rTr.meta.duration, travel: -0.35, _auto: true }   // lùi về sau
      : { t: this.t, actor: T.id, action: react, duration: MOVES[react] ? MOVES[react].dur : 0.45, to: null, hitstop: 0, shake: 0, _auto: true };
    if (react === 'knockback') rEv.to = [T.x + dir * 200, T.ground];
    this.fire(rEv);
  }
  /* chống xuyên người: đẩy VỊ TRÍ THẬT (kèm gốc chuyển động) → đòn đánh, tầm đánh, hướng mặt đều tính trên cùng 1 vị trí */
  separate() {
    const L = this.actors; if (L.length < 2) return;
    const pass = a => (a.motion && a.motion.ev && a.motion.ev.follow) || (a.motion && a.motion.partner) || (a.motion && a.motion.def && a.motion.def.pathFollow) ||
      a.stance !== 'stand' || a.yOff < -70 || (a.motion && a.motion.type === 'move' && PASS_MOVES.has(a.motion.def.key)) || (a.motion && a.motion.type === 'jump');
    const shift = (a, d) => { a.x += d; const mv = a.motion; if (mv) { if (mv.fx != null) mv.fx += d; if (mv.tx != null) mv.tx += d; } };
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
      const a = L[i], b = L[j]; a.sepX = 0; b.sepX = 0;
      const dx = b.x - a.x, ad = Math.abs(dx), MIN = 150;
      if (ad >= MIN || pass(a) || pass(b)) continue;
      const s = Math.sign(dx) || (a.fx >= 0 ? 1 : -1), push = (MIN - ad) * 0.35;
      shift(a, -s * push); shift(b, s * push);
    }
  }


}
