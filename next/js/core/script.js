'use strict';
/* Stickman Shorts Engine — script.js: đọc và chuẩn hoá timeline JSON */

/* ---------------- Script parsing ---------------- */
const ACTIONS = { idle: 0.01, dash: 0.3, jump: 0.7, slash: 0.3, block: 0.35, knockback: 0.45, step: 0, walk: 0, run: 0, sneak: 0, pose: 1.0, slowmo: 0.5, groundRoll: 1.3, legCatch: 0.8, stepVault: 1.15, hold: 1.0 };
if (typeof GRAPPLE_ACTIONS !== 'undefined') Object.assign(ACTIONS, GRAPPLE_ACTIONS);
Object.assign(ACTIONS, { exchange: 0.01 });          // Phase 6: timeline phối hợp (chỉ v2)   // Phase 4: nắm / kéo / thoát / quăng (chỉ chạy khi combat:'v2')
const WEAPONS = ['sword', 'chakram', 'none', 'katana', 'staff', 'knife', 'quyen'];   // katana / staff / knife = vũ khí v2 (js/combat/weapons.js)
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
  if (s.ban > (window.ENGINE_BAN || 0)) throw new Error('Trang này đang chạy engine cũ hơn phim. Bấm Ctrl+F5 rồi mở lại tệp.');   // ban: dấu giờ của engine lúc dựng phim (DC-51)
  const ids = new Set();
  const actors = s.actors.map((a, i) => {
    if (a.id == null) throw new Error(`actors[${i}] thiếu "id".`);
    const id = String(a.id);
    if (ids.has(id)) throw new Error(`actors[${i}]: id "${id}" bị trùng.`);
    ids.add(id);
    const color = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(a.color || '') ? a.color : '#ffffff';
    const weapon = WEAPONS.includes(a.weapon) ? a.weapon : (a.weapon == null ? 'none' : 'sword');
    return { id, color, weapon, x: Number.isFinite(+a.x) ? +a.x : 540, y: Number.isFinite(+a.y) && a.y != null ? +a.y : 1400,
             facing: a.facing ? Math.sign(a.facing) : 0, boots: !!a.boots, style: typeof a.style === 'string' ? a.style : null, da: Da.doc(a.da, color) };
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
      if (!hasMocap()) throw new Error(`events[${i}]: chưa có js/motion/mocap.js`);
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
           flow:s.flow?{...s.flow,feel:s.flow.feel!==false}:null, board:s.board||null,fadeAt: num(s.fadeAt) ? Math.max(0, +s.fadeAt) : null,
           landscape: s.scene === 'bamboo' && ['grove', 'falls', 'court'].includes(s.landscape) ? s.landscape : null,
           inkStage: !!s.inkStage, inkScale: num(s.inkScale) ? clamp(+s.inkScale, 0, 1.25) : 1,
           inkSilhouette: !!s.inkSilhouette,
           inkRelic: ['moon','star','plain'].includes(s.inkRelic) ? s.inkRelic : 'auto',
           ground: num(s.ground) ? +s.ground : actors[0].y, fps: [24, 25, 30, 50, 60].includes(+s.fps) ? +s.fps : 60, titleFor: num(s.titleFor) ? +s.titleFor : null, music: s.music && typeof s.music === 'object' ? s.music : null,
           pace: s.pace === 'duel' ? 'duel' : null, open: !!s.open, grabReach: num(s.grabReach) ? +s.grabReach : 0, soft: !!s.soft };   // soft: xem điện thoại — không chớp sáng, đòn nặng = slow-mo + phản lực 2 người   // open: KHÔNG tường mép sân — văng ra khỏi khu → chuyển cảnh qua cảnh trung gian (duel.js §9)   // pace 'duel': nhịp đấu tay đôi kiểu Supreme Duelist (combat v2) — xem DAODIEN §19   // fps = khung hình VIDEO XUẤT (mô phỏng luôn 60 Hz)
}
