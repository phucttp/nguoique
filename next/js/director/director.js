'use strict';
/* Stickman Shorts Engine — director.js: ĐẠO DIỄN TỰ ĐỘNG
   Dịch "kịch bản cấp cao" (beats) → events chi tiết: tự lướt vào đúng tầm, canh giờ đỡ/né/trúng đòn,
   giữ nhân vật trong khung hình, tự đứng dậy sau khi gục, gắn hitstop. Định dạng: xem KICHBAN.md.

   {
     "title": "...", "subtitle": "...", "seed": 7,
     "fighters": [ { "id": "blue", "color": "#00d2ff", "weapon": "sword", "boots": true },
                   { "id": "orange", "color": "#ff6b00", "weapon": "chakram" } ],
     "beats": [
       { "type": "standoff", "dur": 0.8 },
       { "type": "exchange", "attacker": "blue", "move": "thrust", "result": "block" },
       { "type": "combo", "attacker": "orange", "moves": ["doublePunch", "auto"], "results": ["block", "hit"] },
       { "type": "clash" },
       { "type": "auto", "count": 4 },
       { "type": "finisher", "attacker": "blue" },
       { "type": "victory", "who": "blue" }
     ]
   } */

/* chiêu đạo diễn được dùng: gap = khoảng cách 2 nhân vật lúc bắt đầu ra đòn (px), w = vũ khí phù hợp, wt = độ ưu tiên khi tự chọn */
const DIRECTOR_MOVES = {
  slash:        { gap: 255, w: ['sword', 'chakram', 'none'], wt: 3 },
  uppercut:     { gap: 255, w: ['sword', 'none'], wt: 2 },
  flipSlash:    { gap: 330, w: ['sword'], wt: 2 },
  overhead:     { gap: 290, w: ['sword'], wt: 2 },
  thrust:       { gap: 400, w: ['sword', 'chakram'], wt: 2 },
  spinSlash:    { gap: 330, w: ['sword'], wt: 1.5 },
  flyingKick:   { gap: 430, w: ['sword', 'chakram', 'none'], wt: 1.5 },
  doublePunch:  { gap: 300, w: ['chakram', 'none'], wt: 3 },
  throwChakram: { gap: 580, w: ['chakram'], wt: 2, ranged: true },
  finisher:     { gap: 420, w: ['sword', 'chakram', 'none'], wt: 0 },
};
const RESULTS = ['block', 'hit', 'dodge', 'launch', 'whiff'];
const X_MIN = 140, X_MAX = 940;

function moveDur(m) { return MOVES[m] ? MOVES[m].dur : ACTIONS[m]; }
/* thời điểm va chạm (tỉ lệ 0..1 thời lượng chiêu) */
function impactFrac(m) {
  if (MOVES[m]?.ink) return MOVES[m].ink.peak / MOVES[m].ink.frames;
  if (m === 'slash') return SLASH_IMPACT;
  const d = MOVES[m]; if (!d) return 0.5;
  const th = (d.cues || []).find(c => c.do === 'throw');
  if (th) return th.t + (th.dur ?? 0.55) * 0.5;                 // luân bay tới đỉnh quỹ đạo
  const c = (d.cues || []).find(c => c.main);
  return c ? c.t : 0.5;
}
const hasOwnImpact = m => !!(MOVES[m] && MOVES[m].impact && (MOVES[m].impact.hitstop || MOVES[m].impact.shake));

function directScript(sp, cuts = null) {
  const R = mulberry32((sp.seed ?? 1) * 9973 + 17);
  const pick = arr => arr[(R() * arr.length) | 0];
  const wpick = (items, wf) => { const tot = items.reduce((s, x) => s + wf(x), 0); let r = R() * tot; for (const x of items) { r -= wf(x); if (r <= 0) return x; } return items[items.length - 1]; };
  const F = (sp.fighters || []).slice(0, 2);
  if (F.length < 2) throw new Error('Kịch bản đạo diễn cần đúng 2 "fighters".');
  const ids = F.map(f => String(f.id));
  const st = {};
  F.forEach((f, i) => { const x = f.x ?? (i ? 780 : 300); st[ids[i]] = { x, x0: x, down: false, weapon: f.weapon || 'sword' }; });
  const events = [];
  let T = sp.start ?? 0.4, lastMove = {};
  const r3 = n => Math.round(n * 1000) / 1000;
  const push = e => events.push({ ...e, t: r3(e.t) });
  const other = id => ids[0] === id ? ids[1] : ids[0];
  const dirTo = (a, b) => Math.sign(st[b].x - st[a].x) || 1;
  const cx = x => Math.round(clamp(x, X_MIN, X_MAX));
  const valid = id => { if (!st[id]) throw new Error(`Không có fighter "${id}".`); return id; };

  const SC = new Scene({ ground: 1400 });                 // để biết vị trí chướng ngại
  function drop(id) {                                    // đang đứng trên chướng ngại → nhảy xuống sàn
    if (!st[id].elev) return;
    const p = SC.props[st[id].elev], away = st[id].x < 540 ? 1 : -1;
    const x = cx((away > 0 ? p.x1 : p.x0) + away * 170);
    push({ t: T, actor: id, action: 'jump', to: [x, 1400], height: 140, duration: 0.6 });
    st[id].x = x; st[id].elev = null; T += 0.62;
  }
  function standUp(id) {
    drop(id);
    if (!st[id].down) return;
    push({ t: T, actor: id, action: 'getup' }); T += 0.85; st[id].down = false;
  }
  /* đưa 2 người về đúng khoảng cách gap: ưu tiên kẻ tấn công lướt tới; nếu tràn mép thì cả hai dạt về giữa */
  function approach(att, def, gap, room = 0) {
    const dir = dirTo(att, def), d = Math.abs(st[def].x - st[att].x);
    const roomOk = x => { const e = x + dir * room; return e >= X_MIN && e <= X_MAX; };
    if (Math.abs(d - gap) < 50 && roomOk(st[def].x)) return;
    let ax = st[def].x - dir * gap, dx = st[def].x;
    if (ax < X_MIN || ax > X_MAX) { const mid = clamp((st[att].x + st[def].x) / 2, X_MIN + gap / 2, X_MAX - gap / 2); ax = mid - dir * gap / 2; dx = mid + dir * gap / 2; }
    if (!roomOk(dx)) {                                    // chừa chỗ phía sau cho cú văng/bật lùi
      const e = dx + dir * room, sh = clamp(e, X_MIN, X_MAX) - e;
      ax = clamp(ax + sh, X_MIN, X_MAX); dx = clamp(dx + sh, X_MIN, X_MAX);
    }
    const moves = [[att, ax], [def, dx]].filter(([id, x]) => Math.abs(x - st[id].x) > 20);
    let dur = 0;
    for (const [id, x] of moves) {
      const dd = 0.22 + Math.min(Math.abs(x - st[id].x), 600) / 600 * 0.18;
      push({ t: T, actor: id, action: 'dash', to: [cx(x), 1400], duration: r3(dd) }); st[id].x = cx(x); dur = Math.max(dur, dd);
    }
    T += dur + 0.06;
  }
  const styleOf = id => st[id].weapon === 'chakram' ? 'orange' : 'blue';     // kiếm/tay không học từ Xanh, luân học từ Cam
  const vidClips = (id, kinds) => (hasMocap() && MOCAP.clips) ? MOCAP.clips.map((c, i) => ({ ...c, i })).filter(c => c.src === styleOf(id) && kinds.includes(c.kind)) : [];
  const vidRatio = sp.mocap ?? 0.4;
  function chooseMove(att) {
    const va = vidClips(att, ['attack']);
    if (va.length && R() < vidRatio) return 'vid#' + pick(va).i;
    const w = st[att].weapon;
    const pool = Object.keys(DIRECTOR_MOVES).filter(m => DIRECTOR_MOVES[m].wt > 0 && DIRECTOR_MOVES[m].w.includes(w) && m !== lastMove[att]);
    return wpick(pool, m => DIRECTOR_MOVES[m].wt);
  }
  function chooseResult(att, def, move) {
    const c = [['block', 0.36], ['hit', 0.3], ['dodge', 0.14], ['launch', 0.12], ['whiff', 0.08]];
    if (DIRECTOR_MOVES[move] && DIRECTOR_MOVES[move].ranged) c[2][1] = 0.3;
    return wpick(c, x => x[1])[0];
  }

  function exchange(att, def, move, result, opts = {}) {
    standUp(att); standUp(def);
    if (!move || move === 'auto') move = chooseMove(att);
    if (move === 'vid') { const va = vidClips(att, ['attack']); if (!va.length) throw new Error('Chưa có đoạn video "attack" cho nhân vật này.'); move = 'vid#' + pick(va).i; }
    if (move.startsWith('vid#')) return exchangeVid(att, def, MOCAP.clips[+move.slice(4)], result, opts);
    if (!(move in DIRECTOR_MOVES) && !MOVES[move] && !ACTIONS[move]) throw new Error(`Chiêu "${move}" không có trong thư viện.`);
    if (!result || result === 'auto') result = chooseResult(att, def, move);
    if (!RESULTS.includes(result)) throw new Error(`Kết quả "${result}" không hợp lệ (${RESULTS.join(' | ')}).`);
    const M = DIRECTOR_MOVES[move] || { gap: 300 };
    approach(att, def, opts.spacing ?? M.gap, result === 'launch' ? 380 : result === 'hit' ? 200 : 0);
    const dir = dirTo(att, def), dur = moveDur(move);
    const offset = result === 'whiff' ? 0 : opts.offset ?? 0;
    const lead = (opts.contact ?? impactFrac(move)) * dur;
    // Không để vai phụ bắt đầu trong pha trước khi kéo sớm mốc phản ứng.
    if (opts.offset != null) {
      const pre = result==='block' ? .18 : result==='dodge' ? .26 : 0;
      T += Math.max(0,pre-lead-offset);
    }
    const tHit = T + lead + offset;
    const own = hasOwnImpact(move) || (move === 'throwChakram');
    const ae = { t: T, actor: att, action: move };
    if (opts.keyframes) ae.keyframes = opts.keyframes;
    if (opts.hScale != null) ae.hScale = opts.hScale;
    if (move === 'throwChakram') { ae.dist = Math.round(Math.abs(st[def].x - st[att].x) - 40); if (result === 'hit') { ae.hitstop = 4; ae.shake = 18; } }
    if (result === 'block' || result === 'dodge' || result === 'whiff') { if (own && move !== 'throwChakram') { ae.hitstop = 0; ae.shake = 6; } }
    if (opts.hitstop != null) ae.hitstop = opts.hitstop;
    if (opts.shake != null) ae.shake = opts.shake;
    push(ae);
    const d = MOVES[move];
    if (d && d.root && d.root.dx) st[att].x = cx(st[att].x + d.root.dx * dir);
    let end = T + dur;
    if (result === 'block') {
      if (st[def].weapon === 'chakram' && R() < 0.6) { push({ t: tHit - 0.3 * 0.6, actor: def, action: 'spinGuard' }); end = Math.max(end, tHit + 0.42); }
      else { push({ t: tHit - 0.28 * 0.3, actor: def, action: 'block', duration: 0.3, hitstop: 3, shake: 14 }); end = Math.max(end, tHit + 0.22); }
    } else if (result === 'hit') {
      const kx = cx(st[def].x + dir * 200);
      push({ t: tHit, actor: def, action: 'knockback', to: [kx, 1400], duration: 0.45, hitstop: own ? 0 : 5, shake: own ? 0 : 26 });
      st[def].x = kx; end = Math.max(end, tHit + 0.45);
    } else if (result === 'launch') {
      const kx = cx(st[def].x + dir * 380);
      push({ t: tHit, actor: def, action: 'launch', to: [kx, 1400], hitstop: own ? 0 : 6 });
      st[def].x = kx; st[def].down = true; end = Math.max(end, tHit + 1.0);
    } else if (result === 'dodge') {
      const jx = cx(st[def].x + dir * 110);
      push({ t: tHit - 0.26, actor: def, action: 'jump', to: [jx, 1400], height: 300*(opts.hScale ?? 1), duration: 0.7 });
      st[def].x = jx; end = Math.max(end, tHit + 0.5);
    }
    lastMove[att] = move;
    T = end + (opts.pause ?? (0.12 + R() * 0.18));
    return { move, result };
  }

  /* đòn lấy từ video: khoảng cách + thời điểm va chạm đúng như video */
  function exchangeVid(att, def, c, result, opts = {}) {
    if (!c) throw new Error('Không tìm thấy đoạn video.');
    if (!result || result === 'auto') result = chooseResult(att, def, 'slash');
    const TR = 0.5, dur = c.to - c.from;
    const gap = clamp(c.gap != null ? c.gap * TR : 300, 200, 600);
    approach(att, def, gap, result === 'launch' ? 380 : result === 'hit' ? 200 : 0);
    const dir = dirTo(att, def), tHit = T + c.hit;
    const ae = { t: T, actor: att, action: 'mocap', src: c.src, from: c.from, to: c.to, travel: TR };
    if (result === 'hit' || result === 'launch') { ae.hits = [c.hit]; if (opts.hitstop != null) ae.hitstop = opts.hitstop; if (opts.shake != null) ae.shake = opts.shake; }
    push(ae);
    st[att].x = cx(st[att].x + c.dx * TR * dir);
    let end = T + dur;
    if (result === 'block') {
      if (st[def].weapon === 'chakram' && R() < 0.6) { push({ t: tHit - 0.18, actor: def, action: 'spinGuard' }); end = Math.max(end, tHit + 0.42); }
      else { push({ t: tHit - 0.084, actor: def, action: 'block', duration: 0.3, hitstop: 3, shake: 14 }); end = Math.max(end, tHit + 0.22); }
    } else if (result === 'hit') {
      const kx = cx(st[def].x + dir * 200);
      push({ t: tHit, actor: def, action: 'knockback', to: [kx, 1400], duration: 0.45, hitstop: 0, shake: 0 }); st[def].x = kx; end = Math.max(end, tHit + 0.45);
    } else if (result === 'launch') {
      const kx = cx(st[def].x + dir * 380);
      push({ t: tHit, actor: def, action: 'launch', to: [kx, 1400], hitstop: 0 }); st[def].x = kx; st[def].down = true; end = Math.max(end, tHit + 1.0);
    } else if (result === 'dodge') {
      const jx = cx(st[def].x + dir * 110);
      push({ t: tHit - 0.26, actor: def, action: 'jump', to: [jx, 1400], height: 300, duration: 0.7 }); st[def].x = jx; end = Math.max(end, tHit + 0.5);
    }
    T = end + (opts.pause ?? (0.12 + R() * 0.18));
    return { move: 'vid#' + MOCAP.clips.indexOf(c), result };
  }
  /* "múa" theo motion graph: nối liên tiếp các đoạn video nối mượt được */
  function flow(id, dur) {
    standUp(id);
    const pool = vidClips(id, ['idle', 'motion', 'move', 'air', 'attack']);
    if (!pool.length) { T += dur; return; }
    let c = pick(pool.filter(x => x.kind !== 'attack').length ? pool.filter(x => x.kind !== 'attack') : pool);
    const tEnd = T + dur, def = other(id);
    while (T < tEnd - 0.2) {
      push({ t: T, actor: id, action: 'mocap', src: c.src, from: c.from, to: c.to, travel: 0.5 });
      st[id].x = cx(st[id].x + c.dx * 0.5 * dirTo(id, def));
      T += c.to - c.from;
      const nx = (c.next || []).map(j => ({ ...MOCAP.clips[j], i: j })).filter(x => x.src === c.src);
      c = nx.length ? pick(nx) : pick(pool);
    }
  }

  for (const b of sp.beats || []) {
    if (cuts) cuts.push({ t: r3(T), actor: b.who || b.attacker || ids[0], cam: b.cam, landscape: b.landscape, lvl: b.lvl });
    switch (b.type) {
      case 'duet': {
        const lead = valid(b.who), second = other(lead);
        standUp(lead); standUp(second);
        if (b.spacing) approach(lead, second, b.spacing);
        // Chừa cả khoảng lấy đà và khoảng đáp. Dịch hai vai trước khi phát
        // để tránh ép toàn bộ hành trình về 0 khi vai dẫn đang sát biên.
        if (!b.spacing && !b.tracks[1] && b.tracks[0]?.action==='mocap') {
          const track=b.tracks[0], {X,fv0}=mocapDef(track).mocap;
          let lo=0, hi=0;
          for (const x of X) {
            const d=(x-X[0])*fv0;
            lo=Math.min(lo,d); hi=Math.max(hi,d);
          }
          const gap=355, span=X_MAX-X_MIN;
          track.travel=Math.min(track.travel,(span-gap)/Math.max(1,hi-lo));
          const sign=dirTo(lead,second), edge=sign>0?X_MIN:X_MAX;
          const x=clamp((st[lead].x-edge)*sign,-lo*track.travel,span-gap-hi*track.travel);
          const y=Math.max((st[second].x-edge)*sign,x+hi*track.travel+gap);
          let reposition=false;
          for (const [id,d] of [[lead,x],[second,y]]) {
            const dest=cx(edge+sign*d);
            if (Math.abs(dest-st[id].x)<2) continue;
            push({t:T,actor:id,action:'dash',duration:.32,to:[dest,1400]});
            st[id].x=dest; reposition=true;
          }
          if (reposition) T+=.36;
        }
        let end = T;
        for (const [i, track] of b.tracks.entries()) {
          if (!track) continue;
          const id = i ? second : lead;
          const { delay = 0, ...event } = track;
          if (event.action === 'mocap') {
            // X bỏ qua dịch chuyển do đổi góc máy. Giới hạn cả quỹ đạo, không chỉ điểm cuối.
            const { X, fv0 }=mocapDef(event).mocap;
            const sign=fv0*dirTo(id,other(id));
            const solo=!b.spacing && !b.tracks[1];
            if (!solo) for (const x of X) {
              const dx=(x-X[0])*sign;
              if (!dx) continue;
              const room=dx>0 ? X_MAX-st[id].x : st[id].x-X_MIN;
              event.travel=Math.min(event.travel,Math.max(0,Math.min(145,room))/Math.abs(dx));
            }
            st[id].x=cx(st[id].x+(X.at(-1)-X[0])*sign*event.travel);
          } else if (event.action === 'knockback' || event.action === 'launch') {
            st[id].down = event.action === 'launch';
            st[id].x = cx(st[id].x - dirTo(id, other(id)) * (st[id].down ? 340 : 180));
            event.to = [st[id].x, 1400];
          } else if (MOVES[event.action]?.root?.dx) {
            st[id].x = cx(st[id].x + MOVES[event.action].root.dx * dirTo(id, other(id)));
            event.to = [st[id].x, 1400];
          }
          push({ ...event, actor:id, t:T + delay });
          end = Math.max(end, T + delay + event.duration);
        }
        T = end + (b.pause ?? .1);
        break;
      }
      case 'summit': {
        const id=valid(b.who), target=other(id);
        standUp(id); standUp(target);
        const side=st[id].x < 540 ? 'cloudLeft':'cloudRight';
        const perch=b.roof?'tank':side;
        const x=st[id].x;
        push({t:T, actor:id, action:'inkVault', to:perch, duration:1.5, hScale:b.hScale});
        push({t:T+.54, actor:target, action:'inkGuard', duration:1.28});
        push({t:T+1.65+b.pause, actor:id, action:'jump', to:[x,1400], height:120, duration:.78});
        T += 2.48+b.pause;
        break;
      }
      case 'rush':
      case 'cross': {
        const a = valid(b.who), c = other(a);
        standUp(a); standUp(c);
        const cross = b.type === 'cross', sign = dirTo(a,c);
        const duration = cross ? .94 : .46;
        for (const id of [a,c]) {
          const up = cross && id===a;
          const x = 540 + (id===a ? sign : -sign) * (cross ? 305 : -170);
          push({ t:T, actor:id, action:up?'jump':'dash', to:[x,1400],
            height:up ? 790*b.hScale : 0, duration });
          st[id].x = x;
        }
        T += duration + b.pause;
        break;
      }
      case 'standoff': T += b.dur ?? 0.8; break;
      case 'flow': flow(valid(b.who), b.dur ?? 2); break;
      case 'perch': {                                    // nhảy lên đứng trên chướng ngại
        const id = valid(b.who), p = SC.props[b.prop || 'tank']; if (!p) throw new Error(`Không có chướng ngại "${b.prop}" (tank | ac | crates).`);
        standUp(id);
        push({ t: T, actor: id, action: 'jump', to: b.prop || 'tank', height: 220, duration: 0.8 });
        st[id].x = Math.round((p.x0 + p.x1) / 2); st[id].elev = b.prop || 'tank'; T += 0.85 + (b.hold ?? 0.6);
        break;
      }
      case 'drop': drop(valid(b.who)); break;
      case 'hang': {                                     // nhảy lên bám mép, đu rồi buông
        const id = valid(b.who), name = b.prop || 'tank', p = SC.props[name]; if (!p) throw new Error(`Không có chướng ngại "${name}".`);
        standUp(id);
        const left = st[id].x < (p.x0 + p.x1) / 2;
        push({ t: T, actor: id, action: 'hang', prop: name });
        st[id].x = left ? p.x0 - 26 : p.x1 + 26; T += MOVES.hang.dur + 0.1;
        break;
      }
      case 'exchange': exchange(valid(b.attacker), other(b.attacker), b.move, b.result, b); break;
      case 'combo': {                                           // chuỗi đòn liên tục, nghỉ rất ngắn giữa các đòn
        const att = valid(b.attacker), def = other(att);
        (b.moves || ['auto', 'auto']).forEach((m, i) => exchange(att, def, m, (b.results || [])[i] || (i < b.moves.length - 1 ? 'block' : 'auto'), { pause: 0.04 }));
        break;
      }
      case 'clash': {                                           // khoá vũ khí: dạt về giữa, cách 440px
        const [a, c] = ids; standUp(a); standUp(c);
        const dir = dirTo(a, c), mid = clamp((st[a].x + st[c].x) / 2, X_MIN + 220, X_MAX - 220);
        const tgt = { [a]: mid - dir * 220, [c]: mid + dir * 220 };
        let dd = 0;
        for (const id of ids) if (Math.abs(tgt[id] - st[id].x) > 20) { push({ t: T, actor: id, action: 'dash', to: [cx(tgt[id]), 1400], duration: 0.28 }); st[id].x = cx(tgt[id]); dd = 0.28; }
        T += dd + 0.06;
        const dur = b.dur ?? MOVES.clashLock.dur;
        for (const id of ids) push({ t: T, actor: id, action: 'clashLock', duration: dur });
        T += dur + (b.pause ?? 0.2);
        break;
      }
      case 'finisher': exchange(valid(b.attacker), other(b.attacker), 'finisher', b.result || 'launch', b); break;
      case 'recover': standUp(valid(b.who)); break;
      case 'victory': { const id = valid(b.who); standUp(id); push({ t: T, actor: id, action: 'victory' }); T += 1.2 + (b.pause ?? 0); break; }
      case 'auto': {                                            // đạo diễn tự chọn pha
        let att = b.first ? valid(b.first) : pick(ids);
        for (let i = 0; i < (b.count ?? 4); i++) {
          if (R() < 0.15 && i > 0 && !st[ids[0]].down && !st[ids[1]].down) {
            const [a, c] = ids; const dir = dirTo(a, c), mid = clamp((st[a].x + st[c].x) / 2, X_MIN + 220, X_MAX - 220);
            for (const id of ids) { const x = cx(id === a ? mid - dir * 220 : mid + dir * 220); if (Math.abs(x - st[id].x) > 20) push({ t: T, actor: id, action: 'dash', to: [x, 1400], duration: 0.28 }); st[id].x = x; }
            T += 0.34; for (const id of ids) push({ t: T, actor: id, action: 'clashLock' }); T += MOVES.clashLock.dur + 0.2;
          } else if (R() < 0.3) {
            const n = 2 + ((R() * 2) | 0);
            for (let k = 0; k < n; k++) exchange(att, other(att), 'auto', k < n - 1 ? (R() < 0.7 ? 'block' : 'dodge') : 'auto', { pause: 0.04 });
          } else exchange(att, other(att), 'auto', 'auto');
          if (R() < 0.7) att = other(att);
        }
        break;
      }
      default: throw new Error(`Loại pha "${b.type}" không hỗ trợ (standoff | flow | exchange | combo | clash | auto | finisher | recover | victory | perch | drop | hang).`);
    }
  }
  return {
    title: sp.title || '', subtitle: sp.subtitle || '', duration: r3(T + 1.0),
    actors: F.map((f, i) => ({ id: ids[i], color: f.color || (i ? '#ff6b00' : '#00d2ff'), x: Math.round(st[ids[i]].x0 ?? (f.x ?? (i ? 780 : 300))),
                               y: 1400, weapon: f.weapon || 'sword', boots: !!f.boots })),
    events: events.sort((a, b) => a.t - b.t),
  };
}

/* kịch bản đạo diễn ngẫu nhiên (nút 🎲) */
function randomScreenplay(seed, count) {
  return {
    title: 'AUTO DUEL', subtitle: `seed ${seed}`, seed, mocap: 0.5,
    fighters: [
      { id: 'blue', color: '#00d2ff', weapon: 'sword', boots: true },
      { id: 'orange', color: '#ff6b00', weapon: 'chakram' },
    ],
    beats: [
      { type: 'standoff', dur: 0.6 },
      { type: 'auto', count },
      { type: 'finisher', attacker: 'blue' },
      { type: 'victory', who: 'blue' },
    ],
  };
}
