'use strict';
/* Stickman Shorts Engine — main.js: đọc timeline JSON, World (fixed-step 60 FPS), vòng lặp + UI */

/* ---------------- Script parsing ---------------- */
const ACTIONS = { idle: 0.01, dash: 0.3, jump: 0.7, slash: 0.3, block: 0.35, knockback: 0.45, step: 0, walk: 0, run: 0, sneak: 0, pose: 1.0, slowmo: 0.5, groundRoll: 1.3, legCatch: 0.8, stepVault: 1.15, hold: 1.0 };
if (typeof GRAPPLE_ACTIONS !== 'undefined') Object.assign(ACTIONS, GRAPPLE_ACTIONS);
Object.assign(ACTIONS, { exchange: 0.01 });          // Phase 6: timeline phối hợp (chỉ v2)   // Phase 4: nắm / kéo / thoát / quăng (chỉ chạy khi combat:'v2')
const WEAPONS = ['sword', 'chakram', 'none', 'katana', 'staff', 'knife'];   // katana / staff / knife = vũ khí v2 (js/combat/weapons.js)
const IMPACT_DEFAULT = { knockback: { hitstop: 5, shake: 26 }, block: { hitstop: 3, shake: 14 }, mocap: { hitstop: 3, shake: 14 } };
function impactOf(ev) {
  const d = (MOVES[ev.action] && MOVES[ev.action].impact) || IMPACT_DEFAULT[ev.action] || { hitstop: 0, shake: 0 };
  return { hitstop: ev.hitstop ?? d.hitstop, shake: ev.shake ?? d.shake };
}
const hasImpact = ev => ev.hitstop != null || ev.shake != null;

const V2_DEFENSE = { duck: 'duckV2' };
const PHYSICS_PROFILES = ['realistic', 'cinematic', 'anime', 'superhuman'];
function parseScript(text) {
  let s;
  try { s = JSON.parse(text); } catch (e) { throw new Error('JSON lỗi cú pháp: ' + e.message); }
  if (!s || !Array.isArray(s.actors) || !s.actors.length) throw new Error('Thiếu mảng "actors" (cần ít nhất 1 nhân vật).');
  const ids = new Set();
  const actors = s.actors.map((a, i) => {
    if (a.id == null) throw new Error(`actors[${i}] thiếu "id".`);
    const id = String(a.id);
    if (ids.has(id)) throw new Error(`actors[${i}]: id "${id}" bị trùng.`);
    ids.add(id);
    const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(a.color || '') ? a.color : '#ffffff';
    const weapon = WEAPONS.includes(a.weapon) ? a.weapon : (a.weapon == null ? 'none' : 'sword');
    return { id, color, weapon, x: Number.isFinite(+a.x) ? +a.x : 540, y: Number.isFinite(+a.y) && a.y != null ? +a.y : 1400,
             facing: a.facing ? Math.sign(a.facing) : 0, boots: !!a.boots, style: typeof a.style === 'string' ? a.style : null };
  });
  const num = v => v != null && Number.isFinite(+v);
  const events = (s.events || []).map((e, i) => {
    if (!num(e.t)) throw new Error(`events[${i}] thiếu "t" (giây).`);
    if (!ids.has(String(e.actor))) throw new Error(`events[${i}]: actor "${e.actor}" không tồn tại.`);
    if (s.realKicks !== false && e.real !== false && REAL_KICKS[e.action] && hasMocap() && MOCAP.tracks[REAL_KICKS[e.action].src]) {
      const K = REAL_KICKS[e.action], M = MOCAP.tracks[K.src].meta, h = M.hit ?? M.duration / 2;
      const from = Math.max(0, h - K.pre), to = Math.min(M.duration, h + K.post);
      e = { ...e, action: K.src, from, to, duration: num(e.duration) ? +e.duration : undefined };
    }
    if (hasMocap() && MOCAP.tracks[e.action] && MOCAP.tracks[e.action].meta) {      // gọi clip mocap như 1 chiêu
      const M = MOCAP.tracks[e.action].meta;
      e = { ...e, src: e.action, action: 'mocap', from: num(e.from) ? +e.from : 0, to: num(e.to) ? +e.to : M.duration, travel: num(e.travel) ? +e.travel : 1 };
    }
    if (e.action === 'mocap') {
      if (!hasMocap()) throw new Error(`events[${i}]: chưa có js/mocap.js`);
      if (!(e.src in MOCAP.tracks)) throw new Error(`events[${i}]: mocap "src" phải là ${Object.keys(MOCAP.tracks).join(' | ')}`);
      if (!num(e.from) || !num(e.to) || +e.to <= +e.from) throw new Error(`events[${i}]: mocap cần "from" < "to" (giây trong video)`);
      return { t: +e.t, actor: String(e.actor), action: 'mocap', src: e.src, from: +e.from, to: +e.to,
               duration: num(e.duration) ? Math.max(0.05, +e.duration) : +e.to - +e.from, travel: num(e.travel) ? +e.travel : 0.5,
               hits: Array.isArray(e.hits) ? e.hits.map(Number).filter(Number.isFinite) : [], to_: null,
               hitstop: num(e.hitstop) ? clamp(Math.round(+e.hitstop), 0, 60) : null, shake: num(e.shake) ? Math.max(0, +e.shake) : null, _i: i,
               loop: !!e.loop, snap: e.snap !== false,
               target: e.target != null ? String(e.target) : null, hit: typeof e.hit === 'string' ? e.hit : null,
               strength: ['light', 'medium', 'heavy'].includes(e.strength) ? e.strength : 'medium', react: typeof e.react === 'string' ? e.react : null,
               physics: typeof e.physics === 'string' ? e.physics : null, recover: !!e.recover, big: !!e.big, down: !!e.down, special: !!e.special, exit: typeof e.exit === 'string' ? e.exit : null, cam: typeof e.cam === 'string' ? e.cam : null, camFor: num(e.camFor) ? +e.camFor : null, hScale: num(e.hScale) ? +e.hScale : null, rotScale: num(e.rotScale) ? +e.rotScale : null, yawTurns: num(e.yawTurns) ? +e.yawTurns : null, force: num(e.force) ? +e.force : null, reverse: !!e.reverse, };
    }
    if (!(e.action in ACTIONS) && !(e.action in MOVES))
      throw new Error(`events[${i}]: action "${e.action}" chưa hỗ trợ.\nCơ bản: ${Object.keys(ACTIONS).join(', ')}\nThư viện: ${Object.keys(MOVES).join(', ')}`);
    let to = null;
    if (typeof e.to === 'string') to = e.to;          // tên chướng ngại: tank | ac | crates
    else if (e.to != null) {
      if (!Array.isArray(e.to) || !num(e.to[0])) throw new Error(`events[${i}]: "to" phải là [x, y] hoặc tên chướng ngại (tank | ac | crates).`);
      to = [+e.to[0], num(e.to[1]) ? +e.to[1] : null];
    }
    const duration = num(e.duration) ? Math.max(0.05, +e.duration) : (MOVES[e.action] ? MOVES[e.action].dur : ACTIONS[e.action] ?? (typeof GRAPPLE_ACTIONS !== 'undefined' ? GRAPPLE_ACTIONS[e.action] : undefined));
    if (e.action === 'step' && !num(e.duration)) e._autoDur = true;
    return { t: +e.t, actor: String(e.actor), action: e.action, duration, to, height: +e.height || null, push: num(e.push) ? +e.push : null, prop: typeof e.prop === 'string' ? e.prop : null,
             dist: num(e.dist) ? +e.dist : null, gap: num(e.gap) ? +e.gap : null, variant: typeof e.variant === 'string' ? e.variant : null, part: typeof e.part === 'string' ? e.part : null, beats: Array.isArray(e.beats) ? e.beats : null, with: e.with != null ? String(e.with) : null, physics: typeof e.physics === 'string' ? e.physics : null, recover: !!e.recover, big: !!e.big, down: !!e.down, special: !!e.special, exit: typeof e.exit === 'string' ? e.exit : null, cam: typeof e.cam === 'string' ? e.cam : null, camFor: num(e.camFor) ? +e.camFor : null, hScale: num(e.hScale) ? +e.hScale : null, rotScale: num(e.rotScale) ? +e.rotScale : null, yawTurns: num(e.yawTurns) ? +e.yawTurns : null, force: num(e.force) ? +e.force : null, reverse: !!e.reverse, hand: typeof e.hand === 'string' ? e.hand : null, partner: e.partner != null ? String(e.partner) : null, turns: num(e.turns) ? +e.turns : 1, follow: e.follow != null ? String(e.follow) : null, followAt: typeof e.followAt === 'string' ? e.followAt : 'shoulderF', fdx: num(e.fdx) ? +e.fdx : 40, fdy: num(e.fdy) ? +e.fdy : -30, pose: typeof e.pose === 'string' ? e.pose : null, hold: !!e.hold, face: typeof e.face === 'string' ? e.face : null,
             hitstop: num(e.hitstop) ? clamp(Math.round(+e.hitstop), 0, 60) : null, big: !!e.big, down: !!e.down, special: !!e.special, exit: typeof e.exit === 'string' ? e.exit : null, cam: typeof e.cam === 'string' ? e.cam : null, camFor: num(e.camFor) ? +e.camFor : null,
             poseKeys: e.keyframes ? Studio.poseKeys(e.action,e.keyframes) : null,
             shake: num(e.shake) ? Math.max(0, +e.shake) : null, _i: i,
             target: e.target != null ? String(e.target) : null, hit: typeof e.hit === 'string' ? e.hit : null,
             strength: ['light', 'medium', 'heavy'].includes(e.strength) ? e.strength : 'medium', react: typeof e.react === 'string' ? e.react : null,
             scale: num(e.scale) ? clamp(+e.scale, 0.1, 1) : 0.35 };
  }).sort((a, b) => a.t - b.t || a._i - b._i);
  const tempo = +s.tempo > 0 ? +s.tempo : 1;                 // tempo < 1 = chậm lại (dãn đều t + duration)
  if(s.board) {
    if(!Number.isSafeInteger(s.board.frames))throw Error('Thiếu tổng số khung trong bảng.');
    FrameWriter.validate(s.board.rows,s.fps,s.board.frames);
    if(tempo!==1||actors.length!==2||actors[0].id!=='a'||actors[1].id!=='b')
      throw Error('Bảng dùng hai vai a, b và thời gian video gốc.');
    for(const e of events) {
      const {frame,line,sparks}=s.events[e._i];
      if(!Number.isInteger(frame)||frame<0||frame>=s.board.frames||Math.abs(e.t-frame/s.fps)>1e-6)
        throw Error('Dòng '+line+' · Thời gian và số hình không khớp.');
      Object.assign(e,{frame,line,sparks:sparks===2?2:sparks===1?1:0});
    }
  }
  if (tempo !== 1) for (const e of events) {
    e.t /= tempo;
    if (!(e.action === 'step' || e.action === 'walk') || e._autoDur !== true) e.duration /= tempo;
    if (e.action === 'mocap') e.duration = (e.to - e.from) / tempo;
  }
  const lastEnd = events.reduce((m, e) => Math.max(m, e.t + e.duration), 0);
  const duration = +s.duration > 0 ? +s.duration / tempo : Math.ceil(lastEnd + 1);
  for (const e of events) if (e.target && !ids.has(e.target)) throw new Error(`events: target "${e.target}" không tồn tại.`);
  const combat = s.combat === 'v2' ? 'v2' : null;
  const physics = combat ? (PHYSICS_PROFILES.includes(s.physics) ? s.physics : 'cinematic') : null;
  const cuts = (s.cuts || []).map(c => {
    if (!ids.has(c.actor) || !num(c.t)) throw Error('Mốc dựng sai vai hoặc thời gian.');
    return { ...c, t:+c.t / tempo };
  });
  return { title: s.title || '', subtitle: s.subtitle || '', duration, actors, events, tempo, scene: s.scene || 'rooftop', combat, physics, cuts,
           board:s.board||null,fadeAt: num(s.fadeAt) ? Math.max(0, +s.fadeAt) : null,
           landscape: s.scene === 'bamboo' && ['grove', 'falls', 'court'].includes(s.landscape) ? s.landscape : null,
           inkStage: !!s.inkStage, inkScale: num(s.inkScale) ? clamp(+s.inkScale, 0, 1.25) : 1,
           inkSilhouette: !!s.inkSilhouette,
           inkRelic: ['moon','star','plain'].includes(s.inkRelic) ? s.inkRelic : 'auto',
           ground: num(s.ground) ? +s.ground : actors[0].y, fps: [24, 25, 30, 50, 60].includes(+s.fps) ? +s.fps : 60, titleFor: num(s.titleFor) ? +s.titleFor : null, music: s.music && typeof s.music === 'object' ? s.music : null,
           pace: s.pace === 'duel' ? 'duel' : null, open: !!s.open, grabReach: num(s.grabReach) ? +s.grabReach : 0, soft: !!s.soft };   // soft: xem điện thoại — không chớp sáng, đòn nặng = slow-mo + phản lực 2 người   // open: KHÔNG tường mép sân — văng ra khỏi khu → chuyển cảnh qua cảnh trung gian (duel.js §9)   // pace 'duel': nhịp đấu tay đôi kiểu Supreme Duelist (combat v2) — xem DAODIEN §19   // fps = khung hình VIDEO XUẤT (mô phỏng luôn 60 Hz)
}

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
    for (const a of this.actors) a.update(this);
    if (this.sc.combat === 'v2') { combatPostUpdate(this); runExchanges(this); if (typeof duelPostUpdate === 'function') duelPostUpdate(this); }   // v2: sân → tách thân → tiếp xúc → chân trụ → va chạm → chống xuyên → nhịp phối hợp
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

/* ============================================================
   UI + MAIN LOOP (fixed timestep accumulator)
   ============================================================ */
const $ = id => document.getElementById(id);
const ta = $('script'), scrub = $('scrub'), tCur = $('tCur'), tTot = $('tTot'), statusEl = $('status');
const btnPause = $('btnPause'), optLoop = $('optLoop'), optDebug = $('optDebug'), optSpeed = $('optSpeed'), optRefl = $('optRefl'), optCDebug = $('optCDebug');
const optSound = $('optSound'), optVol = $('optVol'), btnExport = $('btnExport'), optBitrate = $('optBitrate'),
      optMonitor = $('optMonitor'), expBar = $('expBar'), expInfo = $('expInfo');

let world = null, playing = false, acc = 0, last = performance.now(), scrubbing = false, videoLen = 0;

function setStatus(msg, cls) { statusEl.textContent = msg; statusEl.className = 'status ' + (cls || ''); }
function stringifyScript(o) {
  // gọn: mỗi actor / event 1 dòng
  const head = JSON.stringify({ ...o, events: undefined, actors: undefined }, null, 2).slice(0, -2);
  const actors = o.actors.map(a => '    ' + JSON.stringify(a)).join(',\n');
  const events = o.events.map(e => '    ' + JSON.stringify(e)).join(',\n');
  return `${head},\n  "actors": [\n${actors}\n  ],\n  "events": [\n${events}\n  ]\n}`;
}

let lastCompiled = null;
function load(play = true) {
  try {
    // kịch bản đạo diễn (có "beats") → dựng thành events chi tiết trước
    let text = ta.value, directed = null;
    let project = null;
    try {
      const o = JSON.parse(text);
      if (o?.format === 'stickman-studio/1') { project = o; directed = Studio.compile(o); }
      else if (o?.format === 'stickman-next/1') directed = NextDirector.compile(o).script;
      else if (Array.isArray(o?.beats)) directed = directScript(o);
      if (directed) text = JSON.stringify(directed);
    }
    catch (e) { if (!(e instanceof SyntaxError)) throw e; }
    const sc = parseScript(text);
    // chạy thử 1 lượt để biết độ dài video thật (duration + tổng frame hitstop)
    const probe = new World(sc);
    while (!probe.done) probe.tick();
    if(sc.board && probe.boardDrop && Array.isArray(sc.music?.acts)) {
      const t=probe.boardDrop.frame/sc.fps;
      for(const cue of sc.music.acts) {
        if(cue.sync==='beforeAir')cue.t=Math.max(0,t-.1);
        if(cue.sync==='afterAir')cue.t=t+.18;
      }
      sc.music.acts.sort((a,b)=>a.t-b.t);
    }
    if (sc.cuts.length && sc.music && !sc.board) {
      sc.music.acts = probe.cutFrames.map((f,i) => ({ t:f*DT, lvl:sc.cuts[i].lvl }));
      sc.music.end = probe.videoT;
    }
    lastCompiled = directed;
    videoLen = probe.frame * DT;
    const stopFrames = probe.frame - Math.round(sc.duration / DT);

    world = new World(sc);
    bgCanvas = sc.scene === 'bamboo' ? buildBambooBackground(sc.ground) : buildBackground(sc.ground);
    scrub.max = videoLen; scrub.value = 0;
    tTot.textContent = `/ ${videoLen.toFixed(2)}s`;
    acc = 0; playing = play; updatePauseBtn();
    document.dispatchEvent(new CustomEvent('engine-loaded', { detail:{ project, frames:probe.cutFrames, review:FrameBoard.report(probe) } }));
    if (project) setStatus(`${sc.cuts.length} pha · ${sc.events.length} sự kiện · ${probe.frame} khung · ${videoLen.toFixed(2)} s`, 'ok');
    else setStatus(`✓ ${directed ? '🎬 Đạo diễn đã dựng · ' : ''}Đã nạp: ${sc.actors.length} nhân vật · ${sc.events.length} sự kiện · kịch bản ${sc.duration.toFixed(2)}s + hitstop ${stopFrames}f = video ${videoLen.toFixed(2)}s`, 'ok');
  } catch (e) {
    setStatus('✗ ' + e.message, 'err');
    return false;
  }
  return true;
}

function updatePauseBtn() { btnPause.textContent = playing ? '⏸ Pause' : '▶ Resume'; }

function togglePause() {
  if (!world) return;
  if (!playing && world.done) world.seek(0);
  playing = !playing; acc = 0; updatePauseBtn();
}

function updateTimeUI() {
  if (!world) return;
  const list = $('stList');
  if (list && world.sc.cuts?.length) {
    const row=list.children[Math.max(0,world.cutFrames.length-1)];
    if (row && !row.classList.contains('current')) {
      list.querySelector('.current')?.classList.remove('current');
      row.classList.add('current');
    }
  }
  const txt = world.videoT.toFixed(2) + 's';
  if (tCur.textContent !== txt) tCur.textContent = txt;
  if (!scrubbing) scrub.value = world.videoT;
}

const HEADLESS_TEST = /[#&](test=|audit|render)/.test(location.hash);   // Bộ kiểm thử và xuất offline tự điều khiển từng frame.
function frame(now) {
  const el = Math.min((now - last) / 1000, 0.1); last = now;
  if (HEADLESS_TEST) return;
  if (Exporter.active) {                         // đang xuất: exporter lái đồng hồ theo audio
    Exporter.step();
    render(world, world.subAlpha != null ? world.subAlpha : 1, false, optRefl.checked);
    updateTimeUI();
    requestAnimationFrame(frame);
    return;
  }
  if (world && playing && !scrubbing) {
    acc += el * +optSpeed.value;
    while (acc >= DT) {
      world.tick(); acc -= DT;
      if (world.previewEnd != null && world.frame >= world.previewEnd) {
        world.previewEnd=null; playing=false; acc=0; updatePauseBtn(); break;
      }
      if (world.done) {
        if (optLoop.checked) { world.seek(0); }
        else { playing = false; acc = 0; updatePauseBtn(); break; }
      }
    }
  }
  if (world) AudioFX.bgmSync(world.sc.music, world.videoT, playing && optSound.checked);   // nhạc nền (kịch bản có music)
  if (world && world.cues.length) {              // phát SFX trực tiếp
    if (playing && optSound.checked) for (const c of world.cues) AudioFX.play(c);
    world.cues.length = 0;
  }
  render(world, world && world.subAlpha != null ? world.subAlpha : (playing ? acc / DT : 1), optDebug.checked, optRefl.checked, optCDebug.checked);
  updateTimeUI();
  requestAnimationFrame(frame);
}

/* ---------------- Âm thanh ---------------- */
AudioFX.setVolume(+optVol.value);
// trình duyệt chỉ cho bật âm thanh sau 1 thao tác của người dùng
const unlockAudio = () => { if (optSound.checked) AudioFX.ensure(); };
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);
optSound.onchange = () => { AudioFX.enabled = optSound.checked; if (optSound.checked) AudioFX.ensure(); };
optVol.oninput = () => AudioFX.setVolume(+optVol.value);

/* ---------------- Xuất video ---------------- */
function setExportUI(on) {
  $('writer').inert=on;
  $('studio').inert = on;
  btnExport.textContent = on ? '✕ Huỷ xuất' : '⬇ Xuất video';
  btnExport.classList.toggle('danger', on);
  for (const el of document.querySelectorAll('#inkPanel input, #inkPanel select, #inkPanel button')) el.disabled = on;
  for (const el of [$('btnLoad'), btnPause, $('btnRestart'), scrub, optBitrate, $('btnTry'), moveSel, ...presetBox.querySelectorAll('button'), ...$('myScripts').querySelectorAll('button')]) el.disabled = on;
}
function stamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
btnExport.onclick = async () => {
  if (Exporter.active) { Exporter.cancel(); return; }
  if (!world) return;
  setExportUI(true); expBar.style.width = '0%'; expInfo.className = 'status';
  try {
    const res = await Exporter.run(world.sc, world, {
      audio: optSound.checked, monitor: optMonitor.checked, bitrate: +optBitrate.value,
      onProgress: (txt, f) => { expInfo.textContent = txt; expBar.style.width = (f * 100).toFixed(1) + '%'; },
    });
    if (!res) { expInfo.textContent = 'Đã huỷ xuất video.'; expBar.style.width = '0%'; }
    else {
      const url = URL.createObjectURL(res.blob), name = `stickman_${stamp()}.${res.ext}`;
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      expBar.style.width = '100%';
      expInfo.className = 'status ok';
      expInfo.textContent = `✓ Đã tải ${name} · ${(res.blob.size / 1048576).toFixed(1)} MB · ${res.seconds.toFixed(2)}s · ${res.mime}`;
    }
  } catch (e) {
    expInfo.className = 'status err'; expInfo.textContent = '✗ ' + e.message;
  } finally {
    setExportUI(false);
    world.seek(0); playing = false; updatePauseBtn();
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && Exporter.active) { expInfo.className = 'status err'; expInfo.textContent = '⚠ Tab bị ẩn khi đang xuất — video sẽ bị đứng hình. Huỷ và xuất lại nhé.'; }
});
expInfo.textContent = `Định dạng: ${Exporter.pickMime() || 'không hỗ trợ'}`;

// presets
const presetBox = $('presets') || document.createElement('div');   // (đã bỏ khỏi giao diện)
Object.keys(PRESETS).forEach(name => {
  const b = document.createElement('button'); b.textContent = name;
  b.onclick = () => { const P = PRESETS[name]; ta.value = P.beats ? JSON.stringify(P, null, 2) : stringifyScript(P); load(true); };
  presetBox.appendChild(b);
});

/* ---------------- Thử chiêu: dựng nhanh 1 cảnh demo cho chiêu đang chọn ---------------- */
const moveSel = $('moveSel');
for (const k in MOVES) {
  const o = document.createElement('option'); o.value = k;
  o.textContent = `${MOVES[k].name} — ${k}${MOVES[k].who === 'orange' ? ' (luân)' : ''}`;
  moveSel.appendChild(o);
}
function demoScript(key) {
  if (MOVES[key].ink) return inkPreview(key);
  const d = MOVES[key], dm = d.demo || {}, who = d.who || 'blue', opp = who === 'blue' ? 'orange' : 'blue';
  const pos = { blue: 330, orange: 760, ...(dm.pos || {}) };
  const events = [];
  let T0 = 0.5;
  if (d.fromDown) { events.push({ t: 0.2, actor: who, action: 'launch', to: [who === 'blue' ? 260 : 900, 1400] }); T0 = 1.6; }
  events.push({ t: T0, actor: who, action: key, ...(dm.prop ? { prop: dm.prop } : {}) });
  const at = T0 + (dm.at || 0) * d.dur;
  const r = (n) => Math.round(n * 1000) / 1000;
  if (dm.react === 'knockback') events.push({ t: r(at), actor: opp, action: 'knockback', hitstop: 0 });   // hitstop đã nằm ở cú đánh
  else if (dm.react === 'block') events.push({ t: r(at - 0.28 * 0.3), actor: opp, action: 'block', duration: 0.3 });
  else if (dm.react === 'launch') events.push({ t: r(at), actor: opp, action: 'launch', to: [opp === 'orange' ? 1000 : 80, 1400], hitstop: 0 });
  else if (dm.react === 'jump') events.push({ t: r(at), actor: opp, action: 'jump', height: 300, duration: 0.7 });
  else if (dm.react === 'clashLock') { pos.blue = 320; pos.orange = 760; events.push({ t: T0, actor: opp, action: 'clashLock' }); }   // cần cách ~440px để 2 vũ khí chạm nhau
  if (dm.attacker) {                                     // chiêu phòng thủ: đối thủ tấn công đúng lúc đỡ
    const A = MOVES[dm.attacker], hitP = (A.cues.find(c => c.main) || { t: 0.5 }).t;
    events.push({ t: r(T0 + dm.at * d.dur - hitP * A.dur), actor: opp, action: dm.attacker });
  }
  events.sort((a, b) => a.t - b.t);
  const end = Math.max(...events.map(e => e.t + (MOVES[e.action] ? MOVES[e.action].dur : 0.5)));
  return {
    title: d.name.toUpperCase(), subtitle: `"action": "${key}"`, duration: Math.ceil((end + 1.2) * 10) / 10,
    actors: [
      { id: 'blue', color: '#00d2ff', x: pos.blue, y: 1400, weapon: 'sword', boots: true },
      { id: 'orange', color: '#ff6b00', x: pos.orange, y: 1400, weapon: 'chakram' },
    ],
    events,
  };
}
$('btnTry').onclick = () => { ta.value = stringifyScript(demoScript(moveSel.value)); load(true); };

/* ---------------- Kịch bản Claude viết (js/scripts.js) ---------------- */
const myBox = $('myScripts');
if (typeof SCRIPTS !== 'undefined' && Object.keys(SCRIPTS).length) {
  myBox.innerHTML = '';
  for (const name of Object.keys(SCRIPTS)) {
    const b = document.createElement('button'); b.textContent = '▶ ' + name;
    b.onclick = () => { const P = SCRIPTS[name]; ta.value = P.beats ? JSON.stringify(P, null, 2) : stringifyScript(P); load(true); };
    myBox.appendChild(b);
  }
}

$('btnLoad').onclick = () => load(true);
btnPause.onclick = togglePause;
$('btnRestart').onclick = () => { if (world) { world.seek(0); acc = 0; } };

/* ---------------- Đạo diễn tự động ---------------- */
if ($('btnAuto')) $('btnAuto').onclick = () => {
  const seedEl = $('autoSeed'), seed = (+seedEl.value || 1);
  ta.value = JSON.stringify(randomScreenplay(seed, clamp(+$('autoCount').value || 6, 1, 20)), null, 2);
  load(true);
  seedEl.value = seed + 1;                                  // lần bấm sau ra trận khác
};
if ($('btnCompiled')) $('btnCompiled').onclick = () => {
  if (!lastCompiled) { setStatus('Kịch bản hiện tại không phải kịch bản đạo diễn (không có "beats").', ''); return; }
  ta.value = stringifyScript(lastCompiled); load(true);
};

/* ---------------- Mocap: dựng cảnh phát lại 1 đoạn video ---------------- */
function mocapScript(src, from, to, travel = 0.75) {
  const fi = t => clamp(Math.round((t - MOCAP.t0) * MOCAP.fps), 0, MOCAP.tracks.blue.f.length - 1);
  const X = k => (MOCAP.tracks[k].f[fi(from)] || [])[12];
  let bx = 300, ox = 780;
  if (src === 'both' && X('blue') != null && X('orange') != null) {   // giữ khoảng cách tương đối như trong video
    const sep = clamp((X('orange') - X('blue')) * travel, -700, 700);
    bx = 540 - sep / 2; ox = 540 + sep / 2;
  }
  if (src !== 'both' && src !== 'blue' && src !== 'orange') {          // track BVH (CMU…): 1 nhân vật tay không, travel 1 = chân không trượt
    const tr = MOCAP.tracks[src], meta = tr.meta || {};
    return {
      title: (meta.name || src).toUpperCase(), subtitle: meta.source || src, duration: +(to - from + 0.8).toFixed(2),
      actors: [{ id: 'blue', color: '#00d2ff', x: 300, y: 1400, weapon: 'none', facing: 1 }],
      events: [{ t: 0.3, actor: 'blue', action: 'mocap', src, from, to, travel: 1 }],
    };
  }
  const ev = (who) => ({ t: 0.3, actor: who, action: 'mocap', src: who, from, to, travel });
  return {
    title: 'MOCAP', subtitle: `mau1.mp4  ${from}–${to}s`, duration: +(to - from + 1).toFixed(2),
    actors: [
      { id: 'blue', color: '#00d2ff', x: Math.round(bx), y: 1400, weapon: 'sword', boots: true },
      { id: 'orange', color: '#ff6b00', x: Math.round(ox), y: 1400, weapon: 'chakram' },
    ],
    events: src === 'both' ? [ev('blue'), ev('orange')] : [ev(src)],
  };
}
// danh sách clip BVH (CMU…) theo nhóm, tự sinh từ MOCAP.tracks
if (hasMocap()) {
  const GN = { guard: 'Thủ thế', locomotion: 'Đi/chạy', punch: 'Đấm', kick: 'Đá', block: 'Đỡ đòn', defense: 'Né', hit: 'Trúng đòn', acro: 'Nhào lộn/bay', fall: 'Ngã/dậy' };
  const sel = $('mcSrc'), groups = {};
  for (const k in MOCAP.tracks) { const g = (MOCAP.tracks[k].meta || {}).group; if (g) (groups[g] = groups[g] || []).push(k); }
  for (const g of Object.keys(GN)) if (groups[g]) {
    const og = document.createElement('optgroup'); og.label = 'CMU · ' + GN[g];
    for (const k of groups[g].sort()) { const o = document.createElement('option'); o.value = k; o.textContent = k.replace('cmu_', ''); og.appendChild(o); }
    sel.appendChild(og);
  }
  sel.addEventListener('change', () => {                      // chọn clip BVH → điền sẵn độ dài
    const tr = MOCAP.tracks[sel.value]; if (tr && tr.meta) { $('mcFrom').value = 0; $('mcTo').value = tr.meta.duration; }
  });
}
$('btnMocap').onclick = () => {
  if (!hasMocap()) { setStatus('✗ Chưa có js/mocap.js', 'err'); return; }
  const from = +$('mcFrom').value, to = +$('mcTo').value;
  if (!(to > from)) { setStatus('✗ "đến" phải lớn hơn "từ"', 'err'); return; }
  ta.value = stringifyScript(mocapScript($('mcSrc').value, from, to)); load(true);
};

scrub.addEventListener('pointerdown', () => { scrubbing = true; });
window.addEventListener('pointerup', () => { if (scrubbing) { scrubbing = false; acc = 0; } });
scrub.addEventListener('input', () => { if (world) { world.seek(+scrub.value); acc = 0; } });

window.addEventListener('keydown', e => {
  if (['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName) || Exporter.active) return;
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  if (!world || playing) return;
  if (e.code === 'ArrowRight') { world.tick(); for (const a of world.actors) a.prevJ = a.J; }
  if (e.code === 'ArrowLeft') world.seek(world.videoT - DT);
});

// fit canvas 9:16 vào khung, không méo
const stage = $('stage');
function fit() {
  const r = stage.getBoundingClientRect(), pad = 32;
  const s = Math.min((r.width - pad) / W, (r.height - pad) / H);
  cv.style.width = Math.max(1, W * s) + 'px';
  cv.style.height = Math.max(1, H * s) + 'px';
}
new ResizeObserver(fit).observe(stage); fit();

window.addEventListener('error', e => setStatus('✗ JS: ' + e.message, 'err'));
vignette = buildVignette();
{ const S0 = SCRIPTS['Cuồng chiến – Rừng tre'] ?? Object.values(SCRIPTS).find(s=>s.combat==='v2') ?? Object.values(PRESETS)[0];
  ta.value = S0.beats ? JSON.stringify(S0, null, 2) : stringifyScript(S0); }   // mở sẵn kịch bản đầu tiên
if (location.hash && !['#render','#story'].includes(location.hash)) load(true);
// index.html#move=flipSlash → mở sẵn cảnh demo của chiêu
const mMv = /move=(\w+)/.exec(location.hash);
if (mMv && MOVES[mMv[1]]) { moveSel.value = mMv[1]; ta.value = stringifyScript(demoScript(mMv[1])); load(true); }
// index.html#script=Tên → mở kịch bản Claude viết
const mSc = /script=([^&]+)/.exec(location.hash);
if (mSc && typeof SCRIPTS !== 'undefined' && SCRIPTS[decodeURIComponent(mSc[1])]) { ta.value = stringifyScript(SCRIPTS[decodeURIComponent(mSc[1])]); load(true); }
// index.html#auto=5 → đạo diễn tự dựng trận với seed 5
const mAu = /auto=(\d+)/.exec(location.hash);
if (mAu) { ta.value = JSON.stringify(randomScreenplay(+mAu[1], 6), null, 2); load(true); }
// index.html#mocap=both:0-6 → phát lại đoạn video
const mMc = /mocap=(\w+):([\d.]+)-([\d.]+)/.exec(location.hash);
if (mMc && hasMocap()) { ta.value = stringifyScript(mocapScript(mMc[1], +mMc[2], +mMc[3])); load(true); }
// index.html#t=2.2 → mở sẵn tại 2.2s (thời gian video), đang pause
const mT = /t=([\d.]+)/.exec(location.hash);
if (mT && world) { world.seek(+mT[1]); playing = false; updatePauseBtn(); if (/debug/.test(location.hash)) optDebug.checked = true; }
// #st=12.3 → mở tại thời điểm KỊCH BẢN 12.3s (bỏ qua chênh lệch do hitstop) — dùng khi kiểm tra
const mSt = /[#&]st=([\d.]+)/.exec(location.hash);
if (mSt && world) { world.reset(); while (world.t < +mSt[1] - 1e-9 && !world.done) world.tick(); for (const a of world.actors) a.prevJ = a.J; world.cues.length = 0; playing = false; updatePauseBtn(); }
if (/cdebug/.test(location.hash)) optCDebug.checked = true;
// #test=all | #test=P1 | #test=P1-03 → chạy bộ test combat, kết quả ở dòng trạng thái + tiêu đề trang
const mTest = /[#&]test=([\w-]+)/.exec(location.hash);
if (mTest && typeof runCombatTests === 'function') {
  const R = runCombatTests(mTest[1]);
  document.title = `TEST ${R.pass}/${R.total}`;
  setStatus(`TEST ${R.pass}/${R.total} đạt` + String.fromCharCode(10) + R.lines.join(String.fromCharCode(10)), R.pass === R.total ? 'ok' : 'err');
}
// #audit → chạy hết kịch bản, ghi các lỗi HƯỚNG (ra đòn không quay về mục tiêu / đứng quay lưng đối thủ)
function auditMovie(sc) {
  const W2 = new World(sc), bad = []; let guard = 0; W2.auditLog = bad;
  const air = {}, ov = { n: 0 };
  while (!W2.done && guard++ < 200000) {
    W2.tick();
    if (W2.step % 6 === 0) (W2.posLog || (W2.posLog = [])).push([+W2.t.toFixed(2), ...W2.actors.map(a => [Math.round(a.x), Math.round(a.yOff || 0), Math.sign(a.fx), a.motion ? (a.motion.def ? a.motion.def.key : a.motion.ev && (a.motion.ev.src || a.motion.ev.action) || a.motion.type) : (a.koPant ? 'PANT' : a.stance), Math.round(a.slideV || 0), a.phys ? Math.round(a.phys.vx) : null])]);
    if (W2.freeze > 0) continue;
    for (const a of W2.actors) {
      const mv = a.motion, f = Math.sign(a.fx);
      if (mv && mv.ev && mv.ev.target && W2.byId[mv.ev.target] && !mv.throwPartner && !(mv.def && mv.def.yaw)) {   // đòn xoay (yaw): quay lưng giữa chừng là chủ ý   // đòn quăng: quay lưng là chủ ý
        const T = W2.byId[mv.ev.target], p = (W2.t - mv.start) / mv.dur, want = Math.sign(T.x - a.x);
        if (p > 0.15 && p < 0.7 && Math.abs(T.x - a.x) > 40 && f !== want) bad.push(`${W2.t.toFixed(2)} ${a.id} ${mv.def ? mv.def.key : mv.type}→${T.id} quay sai`);
      } else if (!mv && a.stance === 'stand' && Math.abs(a.fx) > 0.9) {
        const o = W2.actors.find(q => q !== a); if (o && Math.abs(o.x - a.x) > 90 && f !== Math.sign(o.x - a.x)) bad.push(`${W2.t.toFixed(2)} ${a.id} đứng quay lưng`);
      }
      // KHOẢNG CÁCH RỜI ĐẤT: đòn bay nhắm đối thủ phải giậm nhảy ở xa ≥140px (trừ giậm lên người đối thủ)
      const up = a.yOff < -25;
      if (up && !air[a.id] && mv && mv.ev && mv.ev.target && W2.byId[mv.ev.target] && !(mv.def && mv.def.vault)) {
        const gap = Math.abs(W2.byId[mv.ev.target].x - a.x);
        if (gap < 140 && !(W2.byId[mv.ev.target].yOff < -40)) bad.push(`${W2.t.toFixed(2)} ${a.id} ${mv.def ? mv.def.key : mv.ev.src || mv.type} rời đất quá gần (${Math.round(gap)}px)`);
      }
      air[a.id] = up;
      // BÁM VÀO NGƯỜI CHƯA ĐỨNG VỮNG (đang nằm / bật dậy) → không thể bế/quăng
      if (mv && mv.ev && mv.ev.follow && W2.byId[mv.ev.follow]) {
        const L = W2.byId[mv.ev.follow], lk = L.motion && L.motion.def ? L.motion.def.key : '';
        if (/^(kipUp|struggleUp|getUp)$/.test(lk) || /lie|down/i.test(L.stance)) bad.push(`${W2.t.toFixed(2)} ${a.id} bám vào ${L.id} khi ${L.id} chưa đứng vững (${lk || L.stance})`);
      }
      // GIẬT VỊ TRÍ: dịch > 60px trong 1 frame
      if (a._ax != null && Math.abs(a.x - a._ax) > 60 && !(W2._cutFrame > (a._auF ?? -1))) bad.push(`${W2.t.toFixed(2)} ${a.id} giật vị trí ${Math.round(a._ax)}→${Math.round(a.x)}`);
      a._auF = W2.frame;
      a._ax = a.x;
    }
    // CHỒNG NGƯỜI: 2 người cùng đứng, không ghép đôi, cách nhau < 80px quá 0.15s
    const [p1, p2] = W2.actors;
    const paired = q => (q.gripT != null && W2.t - q.gripT < 1.6) || q.motion && (q.motion.partner || q.motion.throwPartner || q.motion.follow || (q.motion.ev && (q.motion.ev.follow || q.motion.ev.partner)) || /thrown|carried|grapple|throwDown/.test(q.motion.def ? q.motion.def.key : ''));
    const close = W2.sc.combat === 'v2' ? (p1 && p2 && p1.J && p2.J && getDistance(p1, p2, 'body').d < -6) : (p1 && p2 && Math.abs(p1.x - p2.x) < 80);   // v2: chồng = capsule thân lồng nhau
    if (p1 && p2 && close && p1.yOff > -25 && p2.yOff > -25 && !paired(p1) && !paired(p2) && p1.stance === 'stand' && p2.stance === 'stand') {
      if (++ov.n === 9) bad.push(`${W2.t.toFixed(2)} chồng người (${Math.round(Math.abs(p1.x - p2.x))}px)`);
    } else ov.n = 0;
  }
  bad.push(...beatMismatches(W2));
  const uniq = []; let last = '';
  for (const b of bad) { const k = b.split(' ').slice(1).join(' '); if (k !== last) uniq.push(b); last = k; }
  {
    const XS = W2.exchanges || [];
    const hitBeats = [...new Set(W2.hitLog.filter(h => h.result === 'hit' && h.beat).map(h => h.beat))];
    const beats = W2.beatLog.map(b => ({
      t: +b.t.toFixed(3), videoT: b.videoT == null ? undefined : +b.videoT.toFixed(4),
      i: b.i, by: b.by, do: b.do, music: b.music,
    }));
    return {
      video: +W2.videoT.toFixed(1), nb: XS.reduce((n, X) => n + X.beats.length, 0),
      nd: XS.reduce((n, X) => n + X.i, 0), bad: uniq, beats, hitBeats, review:FrameBoard.report(W2), pos: W2.posLog || [],
      phys: W2.physLog.map(e => ({ ...e, t: +e.t.toFixed(3) })),
      contacts: W2.contactLog.map(c => ({ t: +c.t.toFixed(3), kind: c.kind, src: c.src, tgt: c.tgt, part: c.part, state: c.state, result: c.result, gap: c.gap })),
    };
  }
}
if (/audit/.test(location.hash) && world) {
  const report=auditMovie(world.sc), uniq=report.bad;
  document.title = 'AUDIT ' + uniq.length;
  const pre=document.createElement('pre'); pre.id='auditjson'; pre.style.display='none';
  pre.textContent=JSON.stringify(report);
  document.body.appendChild(pre);
  setStatus('AUDIT ' + uniq.length + ' lỗi' + String.fromCharCode(10) + uniq.slice(0, 60).join(String.fromCharCode(10)), uniq.length ? 'err' : 'ok');
}
// #audiotest → đo thời gian tổng hợp âm thanh xuất video (kiểm tra treo 'Đang tổng hợp âm thanh…')
if (/audiotest/.test(location.hash) && world) {
  (async () => { const P = new World(world.sc); while (!P.done) P.tick(); const t0 = performance.now();
    const pre = document.createElement('pre'); pre.id = 'audiotest'; document.body.appendChild(pre);
    try { const b = await AudioFX.renderOffline(P.cues.slice(), P.frame * DT + 0.8, 48000, world.sc.music); pre.textContent = `OK cues=${P.cues.length} dur=${b.duration.toFixed(1)}s render=${((performance.now() - t0) / 1000).toFixed(1)}s`; }
    catch (e) { pre.textContent = 'ERR ' + e; } })();
}
// #trace=t0,t1 → bảng vị trí 2 nhân vật mỗi 0.05s (kiểm tra khoảng cách)
const mTr = /trace=([\d.]+),([\d.]+)/.exec(location.hash);
if (mTr && world) {
  const W3 = new World(world.sc), rows = []; let g = 0;
  while (!W3.done && W3.t < +mTr[2] && g++ < 200000) {
    W3.tick();
    if (W3.t >= +mTr[1] && W3.step % (+(/every=(\d+)/.exec(location.hash) || [0, 3])[1]) === 0) rows.push(W3.t.toFixed(2) + ' ' + W3.actors.map(a => a.id + ' x=' + Math.round(a.x) + ' y=' + Math.round(a.yOff) + ' f=' + Math.sign(a.fx) + ' ' + (a.motion ? (a.motion.def ? a.motion.def.key : a.motion.ev && a.motion.ev.src || a.motion.type) : '-')).join(' | '));
  }
  document.title = 'TRACE'; setStatus(rows.join(String.fromCharCode(10)), 'ok');
}
requestAnimationFrame(frame);
