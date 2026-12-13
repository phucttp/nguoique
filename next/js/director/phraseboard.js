'use strict';

// Chạy câu đòn theo đồng hồ hình xuất. Trước khi trả phim, diễn thử nhiều lượt để điểm chạm rơi đúng khung.
const PhraseBoard = (() => {
  const {STRIKE} = Phrases;
  const PASSES = 20;       // số lượt diễn thử tối đa
  const TOLERANCE = 2;     // khung xuất, lệch quá mức này thì báo
  const NUDGE = [0,-45,45,-90,90,-135];   // px thử thêm vào tầm đòn khi kết quả sai ý
  const NUDGE_DODGE = [0,-150,-200,-250,-300,-350];   // đòn phải hụt thì chỉ đánh xa hơn
  const SLIDE = {before:23, len:.8};      // nhịp mô phỏng trước lúc côn qua đầu, giây
  const TOUCH_GAP = 205;                  // px giữa hai gốc chân để tay chạm được vai
  const DODGE_LEAD = 14;                  // nhịp mô phỏng từ lúc bật lùi tới lúc đòn qua
  const SLOW = {before:.05, sim:.16, scale:.38};

  const AERIAL = new Set(['airSpinKick','tornadoKick','butterflyKick','flyingKick']);
  // Cách né thay thế khi cách biên kịch chọn không tránh được đòn.
  const DODGES = {slip:['slip','backstep'], jump:['jump','backstep']};
  // Lướt dưới đường côn cần hạ người sâu và giữ thấp suốt lúc côn đi qua đầu.
  const deepSlide = () => {
    const low = {...MOVES.knifeSlipIn.keys[2].pose, pelvisH:88, lean:1.02, fFx:142, fBx:-172};
    return [{t:0,pose:'idle'}, {t:.24,ease:'easeOutCubic',pose:low}, {t:.74,pose:{...low,fFx:120,fBx:-180}},
      {t:.9,ease:'easeOutCubic',pose:MOVES.knifeSlipIn.keys[4].pose}, {t:1,pose:'idle'}];
  };

  const tick = (frame,fps) => Math.round(frame*60/fps);
  const clipOf = name => {
    const real = REAL_KICKS[name], meta = real && MOCAP.tracks[real.src]?.meta;
    return meta ? {src:real.src, meta} : null;
  };
  // Giây từ lúc phát động tới lúc chạm.
  function timing(name,room) {
    const s = STRIKE[name] || {speed:1}, clip = clipOf(name);
    if (clip) {
      const pre = Math.min(s.pre ?? .5, clip.meta.hit, Math.max(.16, room*s.speed));
      const post = Math.min(s.post ?? .4, clip.meta.duration-clip.meta.hit);
      return {lead:pre/s.speed, total:(pre+post)/s.speed, clip, pre, post};
    }
    const total = MOVES[name].dur/s.speed, part = impactFrac(name);
    const scale = clamp(room/(total*part), .72, 1);
    return {lead:total*part*scale, total:total*scale};
  }

  function schedule(plan,fps,frames,weapons) {
    const cues = [], busy = {a:[], b:[]};
    const last = {a:-99, b:-99};
    for (const [n,p] of plan.phrases.entries()) for (const [k,s] of p.strikes.entries()) {
      const contact = tick(s.contact,fps), room = Math.max(.2,(contact-last[p.by])/60);
      const t = timing(s.name,room), at = Math.max(0,Math.round(contact-t.lead*60));
      const id = 'cau:'+n+'.'+k;
      cues.push({id, at, contact, kind:'strike', by:p.by, to:p.to, do:s.name, strength:s.strength, hit:p.hit, expect:p.expect,
        react:p.react, zone:Duet.zoneOf(s.name,p.air && plan.phrases.slice(0,n).some(q => q.air) ? 2 : 1), more:k < p.strikes.length-1, row:p.row, line:p.line, bias:-(STRIKE[s.name]?.stay || 0), total:t.total, stop:k === p.strikes.length-1 ? p.stop : 0,
        ...(t.clip ? {src:t.clip.src, from:t.clip.meta.hit-t.pre, end:t.clip.meta.hit+t.post} : {})});
      if (p.expect === 'block' && Duet.guardName(weapons[p.to],cues.at(-1).zone))
        cues.push({id:id+'g', at:Math.max(0,contact-Duet.PRE), after:id, kind:'brace', by:p.to, to:p.by, do:Duet.guardName(weapons[p.to],cues.at(-1).zone), row:p.row, line:p.line});
      if (p.slow && k === p.strikes.length-1)
        cues.push({id:id+'s', at:contact-Math.round(SLOW.before*60), after:id, kind:'slow', by:p.by, row:p.row, line:p.line});
      const air = AERIAL.has(s.name), slow = p.slow && k === p.strikes.length-1;
      busy[p.by].push([at,air ? at+Math.ceil(t.total*60)+8+(slow ? Math.round(SLOW.sim*60*(1/SLOW.scale-1)) : 0) : contact+10]);
      last[p.by] = contact+6;
      if (p.hit !== 'miss') busy[p.to].push([contact-18,contact+10]);
    }
    // Di chuyển chỉ dùng khoảng trống giữa các đòn.
    const dropped = [];
    for (const m of plan.moves) {
      let at = tick(m.at,fps), end = tick(m.until,fps)+20;
      // Lướt dưới đòn quét: thấp nhất đúng lúc vũ khí đi qua.
      const over = m.do === 'knifeSlipIn' && cues.find(c => c.expect === 'miss' && c.row === m.row && c.to === m.by);
      if (over) at = Math.max(0,over.contact-SLIDE.before);
      for (const [x,y] of busy[m.by].sort((p,q) => p[0]-q[0])) {
        if (at >= x && at < y) at = y;
        else if (x > at && x < end) end = x;
      }
      if (end-at < Math.max(9,(MOVES[m.do]?.dur || 0)*60*.5) || at > tick(m.until,fps)) { dropped.push(m); continue; }
      cues.push({id:'di:'+m.row+m.by, at, end, kind:m.kind, by:m.by, to:m.by === 'a' ? 'b' : 'a', do:m.do, row:m.row, line:m.line, ...(over ? {len:SLIDE.len} : {})});
      busy[m.by].push([at,Math.min(end,at+14)]);
    }
    const max = tick(frames,fps)-1;
    return {cues:cues.filter(c => c.at < max).sort((x,y) => x.at-y.at), dropped};
  }

  function nextStrike(w,cue) {
    return w.sc.board.cues.find(c => c.kind === 'strike' && c.contact > cue.at && c.by === cue.by || c.kind === 'strike' && c.contact > cue.at);
  }

  function strike(w,cue,a,o) {
    const paired = cue.expect === 'block' && !!Duet.guardName(o.weapon,cue.zone);
    // Nhảy lùi được canh để người còn trên không đúng lúc vũ khí quét qua.
    const leap = cue.expect === 'dodged' && cue.hit === 'backstep';
    if (leap) w.injected.push({...normEvent(w,{t:Math.max(w.t,w.t+(cue.contact-w.frame+1-DODGE_LEAD)/60), actor:o.id, action:'backstep', duration:.42,
      to:[o.x+(Math.sign(o.x-a.x) || 1)*150,o.ground], hitstop:0, shake:0}), _auto:true});
    const base = {t:w.t, actor:a.id, target:o.id, hit:paired || leap ? 'miss' : cue.hit, strength:cue.strength, react:cue.react || undefined,
      duration:cue.total, physics:'cinematic'};
    const ev = normEvent(w, cue.src ? {...base, action:'mocap', src:cue.src, from:cue.from, to:cue.end, travel:1} : {...base, action:cue.do});
    ev._beat = cue.id;
    ev.verifyMiss = paired || leap || cue.expect === 'miss';
    if (paired) {
      ev.window = [.034,.1];
      if (cue.zone === 'high' && cue.do === 'airSpinKick') ev.hScale = 1.7;
      Duet.begin(w,cue,a,o);
    }
    w.fire(ev);
    const m = a.motion;
    // Vài đòn côn chưa khai tầm nên engine không canh khoảng cách. Canh theo bảng STRIKE.
    if (m && !m.snapT && STRIKE[cue.do]?.reach)
      Object.assign(m,{snapT:o, snapKind:'gap', snapGap:STRIKE[cue.do].reach, snapDir:Math.sign(o.x-a.x) || 1, snapP:.45, snapMax:200, snapOff:0});
    if (m && cue.bias) {
      if (m.snapReach != null) m.snapReach -= cue.bias;
      if (m.snapGap != null) m.snapGap -= cue.bias;
    }
  }

  function travel(w,cue,a,o) {
    const dir = Math.sign(o.x-a.x) || 1, gap = Math.abs(o.x-a.x);
    const next = nextStrike(w,cue), room = Math.max(.16,(cue.end-cue.at)/60);
    // Sắp ném ám khí thì cả hai giữ xa nhau, dù sau đó còn đòn cận.
    const toss = w.sc.board.cues.find(c => c.kind === 'spark' && c.at > cue.at && c.at < cue.at+90 && (!next || c.at < next.contact));
    const want = toss ? Staging.GAP.throw+(toss.by === cue.by ? 0 : 70) : next ? STRIKE[next.do]?.reach || Staging.rest(a.weapon,o.weapon) : Staging.rest(a.weapon,o.weapon);
    const go = (action,distance,duration,poseKeys) => w.fire(Object.assign(normEvent(w,{t:w.t, actor:a.id, action, duration:Math.max(.16,duration),
      to:[a.x+dir*clamp(distance,gap-Staging.GAP.max,Math.max(0,gap-Staging.GAP.min)),a.ground], hitstop:0, shake:0}),poseKeys ? {poseKeys} : {}));
    const full = MOVES[cue.do]?.dur || .45;
    switch (cue.do) {
      case 'step': return go('step',clamp(gap-want,-120,120),Math.min(room,.45));
      case 'run': case 'sneak': case 'walk': {
        // Chạy là để áp sát, không bao giờ lùi ra lấy lại tầm.
        const near = gap-Math.min(want,next && next.contact-cue.at < 60 ? want : Staging.GAP.close);
        return near < 30 ? go('step',Math.max(0,near),Math.min(room,.4)) : go('run',near,Math.min(room,Math.max(.26,near/900)));
      }
      case 'doubleVeer': return go('doubleVeer',gap-want,Math.min(room,full));
      case 'knifeSlipIn': return go('knifeSlipIn',Math.max(40,gap-(cue.gap || Staging.GAP.close)),cue.len || Math.min(Math.max(room,.5),.8),deepSlide());
      case 'roll': return go('shoulderRoll',Math.min(240,gap-want),Math.min(Math.max(room,.7),MOVES.shoulderRoll.dur));
      case 'backstep': return go('backstep',-110,full);
      case 'backLeap': return go('backLeap',-210,full);
      case 'skidStop': return go('skidStop',-90,Math.min(room,full));
      case 'floatBack': return go('floatBack',-260,Math.min(Math.max(room,.6),full));
      case 'aerialFlip': return go('aerialFlip',gap-want,full);
    }
    w.fire(normEvent(w,{t:w.t, actor:a.id, action:MOVES[cue.do] ? cue.do : ACTIONS[cue.do] != null ? cue.do : 'pose', pose:cue.do,
      duration:Math.min(Math.max(room,full*.7),full), hitstop:0, shake:0}));
  }

  function throwSpark(w,cue,a,o) {
    w.fire(normEvent(w,{t:w.t, actor:a.id, action:'bladeThrow', duration:.5, hitstop:0, shake:0}));
    const dir = Math.sign(o.x-a.x) || 1, count = cue.do === 'twoSparks' ? 2 : 1;
    const k = w.sc.board.tempo || 1;                          // ám khí bay chậm theo nhịp phim, đường cong giữ nguyên
    for (let j=0; j<count; j++) w.bladeQ.push({at:w.t+(.19+j*.16)/k, me:a, other:o, dir,
      beat:{spark:true, arc:(j ? 900 : 245)*k, speed:(j ? 720 : 1120)*k, ...(j ? {aim:-60} : {}),   // viên sau bay vồng ngang tầm đầu, phải cúi mới tránh được
      sourceLine:cue.line}});
  }

  function prepare(w) {
    const now = w.frame-1, {cues,shots,rows} = w.sc.board;
    while (w.boardIndex < rows.length && tick(rows[w.boardIndex].start,w.sc.fps) <= now)
      w.boardLog[w.boardIndex++] = {frame:Math.ceil(now*w.sc.fps/60), played:[], warnings:[]};
    w.shotIndex ??= 0;
    while (w.shotIndex < shots.length && tick(shots[w.shotIndex].at,w.sc.fps) <= now) {
      const s = shots[w.shotIndex++], a = w.byId[s.by];
      duelBeatCamera(w,{cam:s.cam},a,w.actors.find(x => x !== a));
      if (w.shot) w.shot.z = Staging.ZOOM[s.cam];
    }
    while (w.ev < cues.length && cues[w.ev].at <= now) {
      const cue = cues[w.ev++], a = w.byId[cue.by], o = w.actors.find(x => x !== a);
      const log = w.boardLog[cue.row] || w.boardLog.at(-1);
      log.played.push(cue.by+' '+(cue.do || cue.kind));
      if (cue.kind === 'slow') { w.fire({t:w.t, actor:a.id, action:'slowmo', duration:SLOW.sim, scale:SLOW.scale}); continue; }
      if (a.phys?.air) { log.warnings.push(cue.by.toUpperCase()+' còn đang bay khi tới '+cue.do+'.'); continue; }
      if (cue.kind === 'brace') { w.fire(normEvent(w,{t:w.t, actor:a.id, action:cue.do, duration:MOVES[cue.do].dur, hitstop:0, shake:0})); continue; }
      if (cue.kind === 'strike') strike(w,cue,a,o);
      else if (cue.kind === 'spark') throwSpark(w,cue,a,o);
      else if (cue.kind === 'touch') {                        // áp vào tầm tay rồi mới đặt tay lên vai
        const gap = Math.abs(o.x-a.x), dir = Math.sign(o.x-a.x) || 1;
        w.fire(normEvent(w,{t:w.t, actor:a.id, action:'step', to:[a.x+dir*Math.max(0,gap-TOUCH_GAP),a.ground], duration:.22, hitstop:0, shake:0}));
        w.injected.push({...normEvent(w,{t:w.t+.2, actor:a.id, action:'hold', target:o.id, part:'shoulder', hand:'handB', duration:.4}), _auto:true});
      }
      else travel(w,cue,a,o);
    }
  }

  // Nhịp khựng theo số hình ghi trong bảng.
  function observe(w) {
    w.hitSeen ??= 0;
    for (; w.hitSeen < w.hitLog.length; w.hitSeen++) {
      const h = w.hitLog[w.hitSeen], cue = h.beat && w.sc.board.cues.find(c => c.id === h.beat);
      h.tick = w.frame;
      if (cue) Duet.landed(w,cue,h);
      if (!cue || ['whiff','dodged'].includes(h.result)) continue;
      const min = cue.strength === 'heavy' ? 6 : cue.strength === 'medium' ? 4 : 2;
      w.freeze = Math.max(w.freeze, cue.stop ? Math.round(cue.stop*60/w.sc.fps) : min);
    }
  }

  const matches = (cue,result) => result === cue.expect || cue.expect === 'miss' && ['whiff','dodged'].includes(result) ||
    cue.expect === 'dodged' && result === 'whiff';
  function outcomes(w) {
    const found = new Map(w.hitLog.filter(h => h.beat).map(h => [h.beat,h]));
    return w.sc.board.cues.filter(c => c.kind === 'strike').map(cue => {
      const h = found.get(cue.id), result = h?.result || 'chưa có';
      // Đòn hụt được ghi khi hết khung chạm, nên lấy mốc dự tính của clip.
      const real = h && !['whiff','dodged'].includes(result) ? h.tick : null;
      return {cue, result, ok:matches(cue,result), late:real == null ? 0 : real-1-cue.contact};
    });
  }

  function rehearse(script) {
    let best = null;
    const {cues} = script.board;
    for (let pass=0; pass<PASSES; pass++) {
      const w = new World(parseScript(JSON.stringify(script)));
      while (!w.done) w.tick();
      const result = outcomes(w);
      const score = result.reduce((s,r) => s + (r.ok ? 0 : 100) + Math.min(40,Math.abs(r.late)),0);
      if (!best || score < best.score) best = {score, pass, cues:JSON.stringify(cues)};
      if (!score) break;
      for (const r of result) {
        const cue = cues.find(c => c.id === r.cue.id);
        if (!r.ok) {
          const n = cue.tries = (cue.tries || 0)+1, ways = DODGES[cue.want ??= cue.hit] || [cue.hit];
          cue.hit = ways[n % ways.length];
          const list = cue.expect === 'block' || cue.expect === 'hit' ? NUDGE : NUDGE_DODGE;
          cue.bias = list[Math.floor(n/ways.length) % list.length];
        }
        else if (Math.abs(r.late) > 1) {
          cue.at = Math.max(0,cue.at-Math.round(r.late*.7));
          const slow = cues.find(c => c.after === cue.id);
          if (slow) slow.at = Math.max(0,slow.at);
        }
      }
      cues.sort((x,y) => x.at-y.at);
    }
    script.board.cues = JSON.parse(best.cues);
    return best;
  }

  // “Nhịp phim: 75%” giãn cả bảng, “Nhịp F394–412: 45%” giãn riêng một đoạn. Kịch bản giữ nguyên số khung, phim dài ra.
  function stretch(story,frames) {
    const k = 1/(story.tempo || 1), paces = story.paces || [];
    // Đoạn có nhịp riêng cộng thêm phần chênh so với nhịp chung.
    const at = n => Math.round(paces.reduce((t,p) => t+clamp(n-p.start,0,p.end+1-p.start)*(1/p.tempo-k),n*k));
    if (k === 1 && !paces.length) return {story, frames, at:n => n};
    return {frames:at(frames), at, story:{...story, frames:at(frames),
      sections:story.sections.map(s => ({...s, start:at(s.start), end:at(s.end+1)-1})),
      ...(story.puppet ? {puppet:story.puppet.map(p => ({...p, label:p.frame, frame:at(p.frame), end:at(p.end),
        ...(p.in != null ? {in:p.in*k} : {}), ...(p.out != null ? {out:p.out*k} : {})}))} : {})}};
  }

  function compile(source,length) {
    const {story,frames,at} = stretch(source,length);
    const {cast,fps} = story;
    const rows = story.sections.map(s => ({start:s.start, end:s.end, line:s.line, a:s.a, b:s.b, camera:s.camera, moves:s.moves.slice(),
      goal:s.goal, act:s.act, stop:Number(FrameWriter.plain(s.camera).match(/hit\s*stop\s*(\d+)/)?.[1] || 0), warnings:[]}));
    // Xếp đòn theo khung gốc của kịch bản rồi mới giãn, để điểm chạm khớp với mốc đặt điểm.
    const plan = Phrases.plan(rows.map((r,i) => ({...r, start:source.sections[i].start, end:source.sections[i].end})),cast);
    for (const p of plan.phrases) for (const s of p.strikes) s.contact = at(s.contact);
    for (const m of plan.moves) { m.at = at(m.at); m.until = at(m.until); }
    const {cues,dropped} = schedule(plan,fps,frames,{a:cast[0].weapon, b:cast[1].weapon});
    for (const m of dropped) rows[m.row].warnings.push(m.by.toUpperCase()+' · “'+rows[m.row][m.by]+'” gộp vào câu đòn bên cạnh.');
    // Ám khí rời tay là đối thủ đã giơ đỡ, không đợi tới lúc nó chạm người.
    for (const s of cues.filter(c => c.kind === 'spark')) {
      const g = cues.find(c => c.kind === 'guard' && c.by !== s.by && c.at > s.at && c.at < s.at+60);
      if (g) g.at = Math.min(g.at,s.at+Math.round(12/(story.tempo || 1)));
    }
    cues.sort((x,y) => x.at-y.at);
    const start = Staging.rest(cast[0].weapon,cast[1].weapon)/2 + 30;
    const acts = [{t:0, lvl:2}], seconds = frames/fps;
    const script = {title:story.title, titleFor:0, events:[], fps, duration:seconds, scene:'bamboo', landscape:story.landscape || 'grove',
      actors:cast.map((c,i) => ({id:c.id, weapon:c.weapon, color:c.color, x:540+(i ? start : -start), y:1400, style:i ? 'blade' : 'brawler'})),
      board:{rows, frames, cues, ...(story.tempo ? {tempo:story.tempo} : {}), shots:Staging.shots(plan.phrases,rows,fps), ...(story.puppet?.length ? {puppet:story.puppet} : {})}, combat:'v2', pace:'duel', physics:'cinematic', soft:true,
      music:{bpm:132, acts, end:seconds}};
    const tuned = rehearse(script);
    const shots = plan.phrases.map(p => ({time:p.strikes[0].contact/fps, line:p.line, actor:'F'+p.strikes[0].contact,
      label:p.by.toUpperCase()+' '+p.strikes.map(s => s.name).join(' + ')+' → '+p.expect}));
    return {script, seconds, shots, notes:['Dựng theo câu đòn · '+plan.phrases.length+' câu, diễn thử '+(tuned.pass+1)+' lượt.']};
  }

  function report(w) {
    const rows = w.sc.board.rows.map((r,i) => ({...r, ...w.boardLog[i], warnings:[...r.warnings,...(w.boardLog[i]?.warnings || [])]}));
    for (const {cue,result,ok,late} of outcomes(w)) {
      const off = Math.round(late*w.sc.fps/60);
      if (!ok) rows[cue.row].warnings.push('Đòn '+cue.do+' cần '+cue.expect+', thực tế '+result+'.');
      else if (Math.abs(off) > TOLERANCE) rows[cue.row].warnings.push('Đòn '+cue.do+' chạm lệch '+off+' khung.');
    }
    for (const {frame,text} of Puppet.report(w)) rows.findLast(r => r.start <= frame)?.warnings.push(text);
    return rows;
  }
  return {compile, prepare, observe, report, outcomes};
})();
