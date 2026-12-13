'use strict';

// Mỗi bản dựng có lịch chọn riêng. Không dùng Math.random trong khi tua hoặc xuất phim.
const MotionCast = (() => {
  const families = {
    backflip:['backflip'],
    sideflip:['sideflip'],
    handspring:['handspring_front','handspring_back'],
    springFront:['handspring_front'],
    springBack:['handspring_back'],
    flip:['backflip','sideflip','handspring_front','handspring_back'],
    leap:['run_leap'],
    run:['run','runjog','jog'],
    walk:['walk','walk2'],
    duck:['duck'],
    sidestep:['dodge_side','duck_run'],
    stumble:['hit_smallstumble','hit_stagger'],
    rise:['getup_floor','getup_floor2'],
    jumpKick:['kick_jump2','kick_jump','kick_jump3'],
    spinKick:['kick_round_1','kick_round_2','kick_spin_jump'],
    flurry:['punch_combo','punch_seq_1','punch_seq_2'],
  };
  const patterns = [
    [/\b(?:bat|lon|nhay)?\s*chong tay(?: lon)? (?:ve )?(?:sau|nguoc)\b/,'springBack'],
    [/\bchong tay(?: lon)? (?:ve )?truoc\b/,'springFront'],
    [/\bchong tay\b/,'handspring'],
    [/\b(?:lon|santo|somersault) (?:ra |ve |nguoc )?sau\b|\bbackflip\b/,'backflip'],
    [/\blon (?:sang )?(?:ngang|ben)|\bsideflip\b/,'sideflip'],
    [/\b(?:chay (?:lay da )?(?:roi )?(?:bat |lay da )?nhay|chay (?:lay da )?bat|nhay xa|bat nhay qua)\b/,'leap'],
    [/\b(?:nhao lon|lon nguoi|santo)\b/,'flip'],
    [/\b(?:da bay|phi cuoc|nhay da)\b/,'jumpKick'],
    [/\b(?:da xoay|da vong)\b/,'spinKick'],
    [/\b(?:dam lien hoi|dam lien hoan|dam nhanh)\b/,'flurry'],
    [/\b(?:cui (?:thap |nguoi )?(?:ne|tranh)|cui rap|sup xuong)\b/,'duck'],
    [/\b(?:lach (?:qua |sang )?(?:ben|ngang)|nghieng nguoi ne|ne sang ben)\b/,'sidestep'],
    [/(?:loang choang|choang vang)/,'stumble'],
    [/\b(?:dung day|gom nguoi dung len|bat day)\b/,'rise'],
    [/\b(?:chay|tang toc)\b/,'run'],
    [/\b(?:buoc toi|di bo|buoc di|tien buoc|buoc cham)\b/,'walk'],
  ];
  const air = new Set(['backflip','sideflip','springFront','springBack','handspring','flip','leap']);
  const active = new Set(['jumpKick','spinKick','flurry']);
  const packs=new Map(MOTION_PACKS.map(pack=>['pack/'+pack.id,pack]));
  const phrases=[...packs].flatMap(([key,pack])=>pack.phrases.map(phrase=>[
    ' '+phrase.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
      .replace(/[^\p{L}\d]+/gu,' ').trim()+' ',key
  ])).sort(([a],[b])=>b.length-a.length);
  const intent = s => phrases.find(([word])=>(' '+s+' ').includes(word))?.[1] ??
    patterns.find(([re])=>re.test(s))?.[1];
  function create() {
    const choices = new Map(), recent = [];
    const byFamily = {};
    for(const [key,pack] of packs) byFamily[key]=pack.tracks.map(src=>'track/'+src);
    for (const [family, names] of Object.entries(families)) {
      byFamily[family]=names.map(n=>'track/cmu_'+n).filter(id=>Studio.moves.has(id));
    }
    if (hasMocap()) for (const [src,tr] of Object.entries(MOCAP.tracks)) {
      const key=tr.meta?.intent, id='track/'+src;
      if (Object.hasOwn(byFamily,key) && Studio.moves.has(id) && !byFamily[key].includes(id))
        byFamily[key].push(id);
    }
    function choose(family) {
      const pool=byFamily[family];
      if (!pool?.length) return null;
      const first=choices.get(family) || 0;
      const ordered=pool.slice(first).concat(pool.slice(0,first));
      const move=ordered.find(id=>!recent.includes(id)) || ordered.find(id=>id!==recent.at(-1)) || pool[first];
      choices.set(family,(pool.indexOf(move)+1)%pool.length);
      recent.push(move);
      if (recent.length>3) recent.shift();
      return move;
    }
    return {choose};
  }
  function tune(clip,family) {
    if (!family || !clip.move.startsWith('track/')) return clip;
    if (packs.has(family)) clip.camera=packs.get(family).camera;
    if (air.has(family) || family==='jumpKick') {
      clip.camera='rise';
      clip.height=family==='leap'?1.42:1.12;
    }
    if (!active.has(family) && clip.reply==='auto') clip.reply='whiff';
    if (family==='walk' || family==='run' || air.has(family)) clip.travel=1;
    return clip;
  }
  return {intent,create,tune};
})();
