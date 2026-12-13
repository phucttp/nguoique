'use strict';

// Dự án lưu quyết định dựng. Chỉ compiler mới sinh lịch sự kiện chi tiết.
const Studio = (() => {
  const format = 'stickman-studio/1';
  const props = { sword:'Kiếm sáng', chakram:'Song luân', staff:'Côn', knife:'Dao', none:'Tay không' };
  const cameras = { auto:'Tự chọn', stage:'Toàn cảnh', pair:'Hai người', rise:'Theo độ cao', decision:'Nhấn vai chính' };
  const places = { grove:'Rừng trúc', falls:'Thác nước', court:'Sân đá', rooftop:'Mái nhà' };
  const replies = { auto:'Tự phối', block:'Chặn', dodge:'Né trên không', hit:'Bật lùi', launch:'Văng xa', whiff:'Lỡ nhịp' };
  const specials = { rush:'Cùng lao vào', cross:'Lướt đổi bên', summit:'Bật lên điểm cao', clash:'Giằng co', wait:'Ngắt nhịp', victory:'Hạ màn' };
  const moves = new Map();
  function register(id, name, group, event, peak = .5, kind = null) {
    moves.set(id, { id, name, group, event, peak, kind });
  }
  for (const [id, name] of Object.entries(specials)) register(id, name, 'Dàn cảnh');
  for (const id of Object.keys(DIRECTOR_MOVES)) {
    register(id, MOVES[id]?.name || 'Vệt kiếm', 'Đối diễn', { action:id, get duration() { return moveDur(id); } }, impactFrac(id));
  }
  for (const d of Ink.clips) {
    register(d.key, d.ink.name, 'Nét vẽ 2D', { action:d.key, duration:d.dur }, d.ink.peak / d.ink.frames);
  }
  if (hasMocap()) {
    for (const [src, tr] of Object.entries(MOCAP.tracks)) {
      const meta = tr.meta;
      if (!meta?.duration) continue;
      register('track/'+src, meta.name || src, src.startsWith('cmu_')?'Mocap · CMU':'Mocap · Nhập thêm',
        { action:'mocap', src, from:0, to:meta.duration, duration:meta.duration, travel:0 },
        meta.hit != null ? meta.hit / meta.duration : .5);
    }
    for (const c of MOCAP.clips || []) {
      const duration = c.to - c.from;
      if (duration < .05) continue;
      register('ref/'+c.src+'/'+c.from+'-'+c.to, c.from.toFixed(2)+'–'+c.to.toFixed(2)+'s · '+c.kind,
        c.src === 'blue' ? 'Clip gốc · Xanh' : 'Clip gốc · Cam',
        { action:'mocap', src:c.src, from:c.from, to:c.to, duration, travel:0 }, clamp01(c.hit / duration), c.kind);
    }
  }
  function clip(move = 'rush', by = 'A') {
    return { by, move, reply:'auto', camera:'auto', place:'keep', delay:0, pause:.08, height:1, level:2, travel:.7 };
  }
  function project() {
    return { format, title:'Dự án mới', seed:1, tempo:1, bpm:144, scale:1, scene:'grove',
      cast:{ A:{ color:'#00d2ff', prop:'sword' }, B:{ color:'#ff711c', prop:'chakram' } },
      clips:[clip()] };
  }
  function generate(p, seed, count) {
    if (!Number.isInteger(count) || count<1 || count>80) throw Error('Chọn từ 1 đến 80 pha.');
    const rng = mulberry32(seed), pick = a => a[Math.floor(rng()*a.length)];
    const clips = [];
    let by = rng() < .5 ? 'A' : 'B';
    for (let i=0; i<count; i++) {
      const prop = p.cast[by].prop;
      const pool = Object.keys(DIRECTOR_MOVES).filter(k => DIRECTOR_MOVES[k].wt && DIRECTOR_MOVES[k].w.includes(prop));
      pool.push(...(prop === 'sword' ? ['inkDive','inkTriple','inkSweep'] : prop === 'chakram' ? ['inkPulse','inkReturn'] : ['inkMix','inkLift']));
      const prev = clips.at(-1)?.move;
      let move = pick(pool.filter(k => k!==prev));
      if (i===0 && count>=4) move='rush';
      else if (i===count-1 && count>=3) move='finisher';
      else if (i===Math.floor(count/2) && count>=6) move=pick(['cross','summit','clash','inkVault']);
      const c = clip(move, by);
      // Một nhịp di chuyển từ tư liệu gốc sau khi đổi không gian.
      if (count>=8 && i===Math.floor(count/2)+1 && prop!=='none') {
        const src=prop==='sword'?'blue':'orange';
        const refs=Array.from(moves.values()).filter(m=>m.event?.src===src && m.kind==='air' && m.event.duration>=.5);
        if (refs.length) {
          c.move=refs[seed%refs.length].id;
          c.reply='whiff';
          c.camera='stage';
        }
      }
      if (c.move==='finisher') c.reply='launch';
      else if (Object.hasOwn(DIRECTOR_MOVES,c.move)) c.reply=pick(['block','dodge','hit','block']);
      if (['cross','summit','inkVault'].includes(move)) c.place=p.scene==='rooftop'?'keep':p.scene==='grove'?'falls':'grove';
      c.level = i<count*.25 ? 1 : i<count*.7 ? 2 : 3;
      c.pause = c.reply==='hit' ? .22 : .05;
      clips.push(c);
      if (rng()<.68 || c.reply==='block') by=by==='A'?'B':'A';
    }
    return { ...p, seed, clips };
  }
  const pairs = { inkTriple:'inkRipple', inkMix:'inkRipple', inkLift:'inkRoll', inkRoll:'inkLift',
    inkVault:'inkGuard', inkPulse:'inkGuard', inkStar:'inkMoon', inkMoon:'inkStar',
    inkRipple:'inkMix', inkGuard:'inkSweep', inkBloom:'inkGuard' };
  const timing = { inkPulse:.64, inkTriple:.59, inkDive:.68 };
  // Tọa độ và đường cong của từng pha thuộc dự án, không ghi đè thư viện dùng chung.
  function keys(id) {
    const d = MOVES[id];
    return d.keys.map(k => ({ frame:Math.round(k.t*d.ink.frames), shape:k.shape, ease:k.ease, rot:k.pose.rot }));
  }
  function poseKeys(id, rows) {
    const last = MOVES[id]?.ink?.frames;
    if (!last || !Array.isArray(rows) || rows.length<2 || rows.length>last+1 ||
        rows[0]?.frame!==0 || rows.at(-1)?.frame!==last)
      throw Error('Cần giữ khung đầu và cuối của động tác 2D.');
    return rows.map((r,i) => {
      if (!r || !Number.isInteger(r.frame) || (i && rows[i-1].frame>=r.frame) ||
          !Object.hasOwn(Ink.poses,r.shape) || !['linear','easeOutCubic','easeInOutSine','easeInOutCubic'].includes(r.ease) ||
          !Number.isFinite(r.rot) || Math.abs(r.rot)>TAU*3) throw Error('Kiểm tra dáng và thứ tự khung số '+(i+1));
      return { t:r.frame/last, ease:r.ease, pose:{ ...Ink.poses[r.shape], rot:r.rot } };
    });
  }
  function beat(c, p) {
    const move = moves.get(c.move);
    const auto = c.reply==='auto';
    const reply = auto ? pairs[c.move] || (move.event?.action==='mocap' ? 'inkGuard' : 'block') : c.reply;
    const base = { who:c.by, attacker:c.by, pause:c.pause, hScale:c.height, lvl:c.level, landscape:c.place,
      cam:c.camera==='auto' ? (['inkDive','inkRoll','inkLift','inkVault','cross','flipSlash'].includes(c.move) || reply==='launch' ? 'rise'
        : ['clash','victory'].includes(c.move) ? 'decision' : ['rush','inkPulse','throwChakram'].includes(c.move) ? 'stage' : 'pair') : c.camera };
    if (c.move==='summit' && c.camera==='auto') base.cam='rise';
    if (p.scene==='rooftop' && base.cam==='rise') base.cam='stage';
    if (c.keys) {
      poseKeys(c.move,c.keys);
      base.keyframes=c.keys;
    }
    if (c.move==='summit') return { ...base, type:'summit', roof:p.scene==='rooftop' };
    if (c.move==='wait') return { ...base, type:'standoff', dur:.25+c.pause };
    if (Object.hasOwn(specials,c.move)) return { ...base, type:c.move };
    if (move.event.action!=='mocap' && Object.hasOwn(replies,reply)) {
      return { ...base, type:'exchange', move:c.move, result:reply, spacing:c.move==='inkPulse'?680:undefined,
        contact:timing[c.move], offset:c.delay/60 };
    }
    const primary = { ...move.event, hScale:c.height };
    if (c.keys) primary.keyframes=c.keys;
    const companion = moves.get(reply);
    let secondary = companion?.event && { ...companion.event, hScale:c.height };
    for (const track of [primary,secondary]) if (track?.action==='mocap') track.travel=c.travel ?? .7;
    const peak = (timing[c.move] ?? move.peak) * primary.duration;
    let offset = 0;
    if (secondary) {
      offset = peak - companion.peak * secondary.duration;
      if (auto && ['inkLift','inkRoll','inkTriple','inkMix','inkRipple'].includes(c.move)) {
        offset = 0;
        secondary.duration = primary.duration;
      }
    } else if (reply !== 'whiff') {
      if (reply==='block') secondary = { action:'block', duration:.4 };
      if (reply==='dodge') secondary = { action:'jump', height:410*c.height, duration:.72 };
      if (reply==='hit' || reply==='launch') secondary = { action:reply==='launch'?'launch':'knockback', duration:reply==='launch' ? 1 : .4 };
      offset = peak - (reply==='block' ? .12 : reply==='dodge' ? .33 : 0);
    }
    if (secondary) {
      offset += c.delay / 60;
      primary.delay = Math.max(0,-offset);
      secondary.delay = Math.max(0,offset);
    }
    const solo = primary.action==='mocap' && !secondary;
    return { ...base, type:'duet', spacing:solo ? 0 : c.move==='inkPulse' ? 680 : c.move==='inkLift' || c.move==='inkRoll' ? 390 : 455,
      tracks:[primary,secondary] };
  }
  function compile(p) {
    const range = (v,a,b) => Number.isFinite(v) && v>=a && v<=b;
    if (p?.format!==format) throw Error('Cần tệp dự án '+format+'.');
    if (typeof p.title!=='string' || p.title.length>80 || !Object.hasOwn(places,p.scene) ||
        !Number.isInteger(p.seed) || !range(p.seed,0,2147483647) || !range(p.tempo,.5,2) || !range(p.scale,0,1.25) ||
        !(p.bpm===0 || range(p.bpm,60,200))) throw Error('Kiểm tra tên, bối cảnh, mã, tốc độ, độ phóng đại và nhạc.');
    const fighters = ['A','B'].map((id,i) => {
      const a = p.cast?.[id];
      if (!a || !/^#[\da-f]{6}$/i.test(a.color) || !Object.hasOwn(props,a.prop)) throw Error('Kiểm tra vai '+id);
      return { id, color:a.color, weapon:a.prop, x:i?907:173 };
    });
    if (!Array.isArray(p.clips) || !range(p.clips.length,1,80)) throw Error('Dự án cần 1–80 pha.');
    const beats = p.clips.map((c,i) => {
      if (!c || !['A','B'].includes(c.by) || !moves.has(c.move) ||
          !(Object.hasOwn(replies,c.reply) || moves.get(c.reply)?.event) ||
          !Object.hasOwn(cameras,c.camera) || !['keep','grove','falls'].includes(c.place) ||
          !range(c.pause,0,4) || !Number.isInteger(c.delay) || !range(c.delay,-60,60) ||
          !range(c.travel ?? .7,0,1) || !range(c.height,.5,1.5) || ![1,2,3].includes(c.level))
        throw Error('Pha '+(i+1)+' có thông số hoặc động tác không hợp lệ.');
      return beat(c,p);
    });
    const cuts = [];
    const sc = directScript({ title:p.title, seed:p.seed, fighters, beats, start:0, mocap:0 },cuts);
    return { ...sc, cuts, tempo:p.tempo, pace:'duel', fps:60, soft:true, titleFor:0, realKicks:false,
      scene:p.scene==='rooftop'?'rooftop':'bamboo', landscape:p.scene, inkScale:p.scale,
      music:p.bpm ? { bpm:p.bpm, acts:[] } : null };
  }
  return { format, moves, props, places, cameras, replies, specials, clip, project, generate, compile, keys, poseKeys };
})();
