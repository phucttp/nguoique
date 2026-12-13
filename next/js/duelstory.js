'use strict';

// Bộ chuyển lời kể sang đúng định dạng exchange của phim Python.
// Combat V2 tự quyết định lúc áp sát, tiếp xúc, phản ứng và tiếp đất.
const NextDirector = {compile(story) {
  if(story?.format!=='stickman-next/1' || !story.sections?.length)
    throw Error('Cần bản phân cảnh stickman-next/1 hoặc lời kể tiếng Việt.');
  if(story.mode==='frames')return FrameBoard.compile(story);
  const {project:p, plan, notes, target, sections}=story;
  const other=by=>by==='a'?'b':'a';
  const block=(key,by)=>FILM_BLOCKS[key].map(b=>({...b,by:b.by==='a'?by:other(by)}));
  function translate(c,motif) {
    const by=c.by.toLowerCase(), second=other(by);
    const prop=p.cast[c.by].prop;
    const step=(action,opts={})=>({by,do:action,...opts});
    const reaction={block:'block',dodge:'backstep',whiff:'miss',hit:'body',launch:'chest',
      'track/cmu_duck':'duck','track/cmu_dodge_side':'slip','track/cmu_duck_run':'duck'}[c.reply];
    const strike=(action,hit='body')=>step(action,{hit:reaction||hit,strength:'medium',
      ...(c.reply==='launch'?{strength:'heavy',react:'airKnockback'}:{})});
    switch(c.move) {
      case 'combo3': case 'counter': case 'lowhigh': case 'swap': case 'knock_rush': case 'air_clash':
        return block(c.move,by);
      case 'echo': {
        const repeated=block(motif,by);
        repeated[0].after='land';
        repeated.at(-1).hit='body';
        return repeated;
      }
      case 'breath': return [step('idle',{after:'land',cue:'breakBeat',maxWait:4})];
      case 'rush': return [step('run',{gap:235,after:'free'}),{by:second,do:'run',gap:235,with:true}];
      case 'cross': return block('swap',by);
      case 'clash': return block('air_clash',by);
      case 'wait': return [step('idle',{after:'land',cue:'breakBeat'})];
      case 'summit': return [step(p.scene==='rooftop'?'wallJump':'stalkJump',{after:'free'})];
      case 'inkLift': return [step('hipThrow',{after:'free'})];
      case 'inkVault': return [step('aerialFlip',{after:'free'})];
      case 'inkGuard': return [step(WEAPON_GUARD[prop] || 'crossBlock',{after:'free'})];
      case 'inkBloom': return [step('overdrive',{after:'free',for:3})];
      case 'inkMix': case 'doublePunch': return block('combo3',by);
      case 'inkTriple': return [strike('kSlashDiag','block'),strike('kSlashSide','block'),strike('kSlashDown')];
      case 'knifeCombo': return [strike('nSlash','block'),strike('nBackSlash','block'),strike('nRising')];
      case 'inkSweep': return [strike('kSlashDiag')];
      case 'inkSpark': return [strike('kThrust')];
      case 'inkReturn': case 'spinSlash': return [strike('spinHeelKick')];
      case 'inkDive': return [{...strike('flyingKick'),after:'free'}];
      case 'throwChakram': case 'inkPulse': case 'magicSpark': {
        const spark = c.move==='magicSpark';
        const seq=[step('throwBlade',{after:'free',...(spark?{spark:true}:{})})];
        const defend={block:'crossBlock',backstep:'jump',duck:'duckV2',slip:'slip'}[reaction];
        if (defend) seq.push({by:second,do:spark && reaction==='block' ?
          (WEAPON_GUARD[p.cast[second.toUpperCase()].prop] || defend) : defend,with:true});
        return seq;
      }
      case 'finisher': return [step(prop==='staff'?'sStrikeOver':prop==='knife'?'nRising':'chargedPunch',
        {after:'free',hit:'body',strength:'heavy',react:'airKnockback',down:true,big:true})];
      case 'victory': return [step('ko',{after:'land',maxWait:3})];
      default:
        if (c.move.startsWith('track/')) {
          const src=c.move.slice(6);
          if (/^cmu_(kick|punch)/.test(src)) return [strike(src)];
          return [step(src,{after:'free',travel:.32,snap:false})];
        }
        return [strike(c.move)];
    }
  }
  const optional=sections.flatMap(s=>s.scenes).filter(s=>s.priority).sort((a,b)=>a.priority-b.priority);
  const wide=new Set(['swap','cross','rush','throwChakram','air_clash','clash']);
  const high=new Set(['knock_rush','inkVault','inkDive','summit']);
  function assemble(count) {
    const beats=[],shots=[], selected=new Set(optional.slice(0,count));
    let pause=0, complete=false;
    for(const section of sections) {
      let start=true;
      for(const scene of section.scenes) {
        if(scene.priority && !selected.has(scene)) continue;
        const {clip}=section, move=scene.action;
        const c={...clip,move,reply:scene.reply};
        const seq=translate(c,section.motif), first=seq[0];
        if(complete) first.after='end';
        if(pause) first.wait=pause;
        pause=move==='breath' ? .32 : move==='wait' ? c.pause : 0;
        complete=move.startsWith('track/') || ['run','stalkJump','wallJump'].includes(seq.at(-1).do)
          || (seq.length===1 && first.do==='throwBlade');
        let camera=wide.has(move)?'stage':high.has(move)?'rise':
          pause || move==='finisher'?'decision':'pair';
        if(scene.camera && scene.camera!=='auto') camera=scene.camera;
        if(c.camera!=='auto' && move!=='echo') camera=c.camera;
        if(p.scene==='rooftop' && camera==='rise') camera='stage';
        first.cam=camera;
        if(start && c.place!=='keep') first.landscape=c.place;
        if(move==='knock_rush') seq[1].cam=camera;
        first.music=pause?0:move==='victory'?1:move==='echo'||move==='counter'?3:c.level;
        shots.push({beat:beats.length,line:section.line,actor:section.actor,label:scene.label,camera,move});
        beats.push(...seq);
        start=false;
      }
    }
    for(let i=1;i<beats.length;i++) {
      if (beats[i-1].do==='crossOver' && [undefined,'free','up','contact'].includes(beats[i].after))
        beats[i].after='land';
    }
    return {beats,shots};
  }
  const actors=['A','B'].map((key,i)=>{
    const {color,prop}=p.cast[key];
    return {id:key.toLowerCase(),color,weapon:prop==='sword'?'katana':prop,x:i?780:300,y:1400,
      style:i?'kungfu':'brawler',boots:!!i};
  });
  const script={title:p.title,fps:60,titleFor:1.05,scene:p.scene==='rooftop'?'rooftop':'bamboo',
    landscape:p.scene==='rooftop'?null:p.scene,actors,combat:'v2',physics:'cinematic',pace:'duel',
    open:true,soft:true};
  // Đo theo đồng hồ video. Chỉ thay số khối ở đoạn kể khái quát.
  const goal=target||15;
  let best, low=0, highCount=optional.length;
  while(low<=highCount) {
    const count=Math.floor((low+highCount)/2);
    const {beats,shots}=assemble(count);
    const draft={...script,music:p.bpm?{bpm:p.bpm}:null,
      events:[{t:.2,actor:'a',with:'b',action:'exchange',beats}]};
    const candidate=finishDuel({script:draft,project:p,plan,shots,notes:notes.slice(),target});
    if(!best || Math.abs(candidate.seconds-goal)<Math.abs(best.seconds-goal)) best=candidate;
    if(Math.abs(candidate.seconds-goal)<.45) break;
    if(candidate.seconds<goal) low=count+1;
    else highCount=count-1;
  }
  return best;
}};

// Giữ đuôi phim sau K.O. theo phim.py, chờ pha cuối diễn xong.
function finishDuel(film) {
  const {script,target,notes}=film;
  const beats=script.events[0].beats;
  script.duration=beats.length*12+20;
  const w=new World(parseScript(JSON.stringify(script)));
  while (!w.done && w.exchanges[0]?.i!==beats.length) w.tick();
  if (w.exchanges[0]?.i!==beats.length) throw Error('Combat V2 chưa diễn hết các nhịp.');
  const last=w.beatLog.at(-1);
  const end=Math.max(...w.actors.map(a=>a.motion ? a.motion.start+a.motion.dur : 0));
  script.duration=+(w.koAt?w.koAt.t+3:Math.max(last.t+2,Math.min(last.t+5,end+.25))).toFixed(3);
  w.duration=script.duration;
  while (!w.done) w.tick();
  if(film.shots) {
    const times=new Map(w.beatLog.filter(b=>b.videoT!=null).map(b=>[b.i,b.videoT]));
    for(const shot of film.shots) shot.time=times.get(shot.beat);
  }
  if(script.music) {
    script.music.acts=w.beatLog.filter(b=>b.music!=null).map(b=>({t:b.videoT,lvl:b.music}));
    script.music.end=w.videoT;
  }
  if(target && Math.abs(w.videoT-target)>1)
    notes.push('Giữ nhịp Combat V2 · thời lượng yêu cầu '+target+' giây.');
  return {...film,seconds:w.videoT};
}
