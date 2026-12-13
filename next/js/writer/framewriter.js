'use strict';

// Mỗi ô vẫn còn nguyên trong bản phân cảnh kể cả khi chưa có clip phù hợp.
const FrameWriter = (() => {
  const plain=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/gi,'d').toLowerCase().trim();
  const cells=line=>line.trim().replace(/^\||\|$/g,'').split(/(?<!\\)\|/).map(s=>s.trim().replace(/\\\|/g,'|'));
  const range=/^(\d+)\s*[-–—]\s*(\d+)$/;
  const prop=s=>/\bcon\b/.test(s)?'staff':/\bdao\b/.test(s)?'knife':/\bkiem\b/.test(s)?'katana':'none';
  function identify(s,weapon) {
    const x=plain(s);
    if(!x||/^(-+|—|giu nguyen|tiep tuc)$/.test(x))return 'continue';
    if(/khong con duoi|van o phia sau|khong con tu the/.test(x))return 'continue';
    if(/ngoi xuong/.test(x))return 'sitDown';
    if(/khuỵu/i.test(s)||/khuyu (mot |dau )?goi/.test(x))return 'oneKnee';
    if(/khuyu tay/.test(x)&&/do |chiu luc/.test(x))return WEAPON_GUARD[weapon]||'highBlock';
    if(/cham vai/.test(x))return 'touchShoulder';
    if(/ep lui/.test(x))return 'skidStop';
    if(/bat lech|hat lech/.test(x))return 'sideStagger';
    if(/xoay than theo/.test(x))return 'readPause';
    if(/co thu nguoi/.test(x))return 'highLowShift';
    if(/xoay nguoi tren khong|xoay tren khong/.test(x))return 'aerialFlip';
    if(/(con thang|con dam thang)/.test(x)&&weapon==='staff')return 'sThrust';
    if(/gat (am khi|vat the)/.test(x))return WEAPON_GUARD[weapon]||'highBlock';
    if(/chuan bi lao/.test(x))return 'standCrouch';
    if(/(ket thuc|chuan bi).*quet/.test(x))return 'standGuard';
    if(/don huong dap/.test(x))return 'standGuard';
    if(/chong tay ngoi day|guong day/.test(x))return 'riseToKnee';
    if(/quay lung/.test(x))return 'turnAway';
    if(/sau vai|bong do dai/.test(x))return 'walkAway';
    if(/bat day o ben|chong (mot )?tay|tay .*cham dat/.test(x))return /tiep dat|dung day/.test(x)?'oneFootRise':'plantTurn';
    if(/zic.?zac|zig.?zag|doi huong hai lan|doi huong lien tuc/.test(x))return 'doubleVeer';
    if(/doi huong thap/.test(x))return 'highLowShift';
    if(/gia vo|gia don|gia lao/.test(x))return 'feint';
    if(/dung dot ngot/.test(x))return 'skidStop';
    if(/mat theo|quan sat|cho doi|dung yen/.test(x))return 'readPause';
    if(/nem .*?(am khi|dom sang)/.test(x))return /hai |2 /.test(x)?'twoSparks':'spark';
    if(/ba nhip|hai dong tac chem/.test(x))return /ba nhip/.test(x)?'ribbonFlurry':'doubleRibbon';
    if(/bat lui|nhay lui/.test(x))return 'backLeap';
    if(/lon nguoc|lon mot vong/.test(x))return 'backflip';
    if(/bay lui|bi (day|hat|day bat) (bat |lui|ra)|bi phan luc/.test(x))return 'floatBack';
    if(/le[ch]+ vai|lech huong|chech truc|mat (diem tua|thang bang)/.test(x))return 'sideStagger';
    if(/truot lui/.test(x))return 'skidStop';
    if(/lan vai/.test(x))return 'roll';
    if(/tiep dat|dap xuong/.test(x))return 'airLand';
    if(/da (day|ngang|manh|vong|xuong)|tung cu da/.test(x))return /tren khong|nhay/.test(x)?'flyingKick':'sideKick';
    if(/nhay|bat len/.test(x))return /xoay nguoi|nhay ngang/.test(x)?'aerialFlip':'jump';
    if(/truot vao|luot duoi|lach qua|lao thap|luot sat/.test(x))return weapon==='knife'?'knifeSlipIn':'sneak';
    if(/lao |chay |tien vao|luot |ap sat lan/.test(x))return 'run';
    if(/nghieng .*ne|ne sang/.test(x))return 'slip';
    if(/quet|danh vong/.test(x)&&weapon==='staff')return /thap/.test(x)?'sSweepLow':'staffHeavySweep';
    if(/vong|xoay con/.test(x)&&weapon==='staff')return 'circleGlow';
    if(/chan duong|chan don| chan truoc| chan ngang| do |phong thu|gat |chan cu|chan bang|chan dau/.test(' '+x))
      return WEAPON_GUARD[weapon]||'highBlock';
    if(/chem|vung dao/.test(x))return weapon==='knife'?'nSlash':weapon==='katana'?'kSlashDiag':null;
    if(/lui |buoc lui/.test(x))return 'backstep';
    if(/buoc|dich chan|tien len/.test(x))return 'step';
    if(/ha thap|cui thap|cui dau|dung thap|ha trong tam/.test(x))return 'standCrouch';
    if(/dung thang|ha con|buong long/.test(x))return 'standRelax';
    if(/dung |nhin |chuan bi|giu |dung vung|dung lai/.test(x))return 'standAlert';
    if(/con|dao/.test(x)&&/dua|nang|keo|thu |ngang|xoay|ha |huong|day/.test(x))return 'standGuard';
    return null;
  }
  function validate(rows,fps,total) {
    if(![24,25,30,50,60].includes(fps))throw Error('FPS bảng cần là 24, 25, 30, 50 hoặc 60.');
    if(!Array.isArray(rows)||!rows.length)throw Error('Bảng chưa có mốc hình.');
    let next=0;
    for(const r of rows) {
      if(!Number.isSafeInteger(r.start)||!Number.isSafeInteger(r.end)||r.start!==next||r.end<r.start)
        throw Error('Dòng '+r.line+' · Mốc thiếu, trùng hoặc đảo thứ tự. Cần bắt đầu ở F'+next+'.');
      if(![r.a,r.b,r.camera].every(x=>typeof x==='string'))throw Error('Dòng '+r.line+' · Thiếu nội dung hai vai hoặc máy.');
      next=r.end+1;
    }
    if(total!=null&&total!==next)throw Error('Bảng có '+next+' hình, khác tổng đã ghi '+total+'.');
    if(next>fps*3600)throw Error('Khoảng hình quá lớn để duyệt trong một lần mô phỏng.');
    return next;
  }
  function read(text) {
    if(!/^\s*\|?\s*(?:frame|khung(?: hình)?)\s*\|/im.test(text))return null;
    const lines=text.split(/\r?\n/),sections=[];
    let header=null,active=false,act='',goal='';
    for(const [i,line] of lines.entries()) {
      if(!line.includes('|')) {
        active=false;
        if(/^##\s/.test(line)){act=line.replace(/^##\s*/,'');goal=''}
        if(/^\**Mục tiêu/i.test(line))goal=line.replace(/^.*?:\**\s*/,'');
        continue;
      }
      const c=cells(line);
      if(/^(frame|khung( hinh)?)$/i.test(plain(c[0]))) {
        active=c.length===4;
        if(active)header??=c;
        continue;
      }
      if(!active||/^:?-{2,}:?$/.test(c[0]))continue;
      const match=c[0].match(range);
      if(!match||c.length!==4)throw Error('Dòng '+(i+1)+' · Cần khoảng hình, A, B, máy quay.');
      sections.push({line:i+1,start:+match[1],end:+match[2],act,goal,a:c[1],b:c[2],camera:c[3]});
    }
    if(!header)throw Error('Bảng phân cảnh cần bốn cột Frame, A, B, Camera.');
    const meta=plain(text.replace(/\*/g,''));
    const fps=Number(meta.match(/\bfps\s*:\s*(\d+)|(\d+)\s*fps\b/)?.slice(1).find(Boolean)||30);
    const total=meta.match(/tong (?:frame|khung(?: hinh)?)\s*:\s*([\d.,]+)/)?.[1];
    const frames=validate(sections,fps,total?Number(total.replace(/[.,]/g,'')):null);
    const title=text.match(/(?:Tên trận|Tên phim)\s*:\s*([^\r\n]+)/i)?.[1]?.replace(/\*/g,'').trim()||'Bảng phân cảnh';
    const cast=header.slice(1,3).map((label,i)=>({id:i?'b':'a',label,weapon:prop(plain(label)),color:i?'#ff4368':'#459dff'}));
    for(const r of sections) {
      r.moves=cast.map(c=>identify(r[c.id],c.weapon));
      // Phân biệt cái nhìn và cúi đầu sau khi nhân vật đã khuỵu với tư thế đứng.
      for(const [i,c] of cast.entries()){
        const x=plain(r[c.id]);
        if(r.moves[i]==='riseToKnee'||r.moves[i]==='oneKnee')c.kneeling=true;
        if(c.kneeling && /nhin |nguoc/.test(x))r.moves[i]='lookAgain';
        if(c.kneeling && /cui dau/.test(x))r.moves[i]='bowHead';
        if(r.moves[i]==='sitDown'||/dung day|dung thang/.test(x))c.kneeling=false;
      }
    }
    for(const c of cast)delete c.kneeling;
    const tempo=Number(meta.match(/nhip phim\s*:\s*(\d+)\s*%/)?.[1]||0)/100;
    if(tempo&&(tempo<.4||tempo>1.5))throw Error('Nhịp phim cần từ 40% đến 150%.');
    // “Nhịp F394–412: 45%” làm chậm riêng một đoạn.
    const paces=[...text.matchAll(/^[ \t]*Nhịp F(\d+)\s*[–-]\s*F?(\d+)\s*:\s*(\d+)\s*%/gim)].map(m=>({start:+m[1],end:+m[2],tempo:m[3]/100}))
      .sort((x,y)=>x.start-y.start);
    for(const [i,p] of paces.entries()) {
      const name='Nhịp F'+p.start+'–'+p.end;
      if(p.tempo<.4||p.tempo>1.5)throw Error(name+' cần từ 40% đến 150%.');
      if(p.end<p.start||p.end>=frames)throw Error(name+' nằm ngoài bảng hoặc đảo đầu đuôi.');
      if(paces[i-1]?.end>=p.start)throw Error(name+' chồng lên đoạn nhịp trước đó.');
    }
    const puppet=PuppetScript.read(text,{a:cast[0].weapon,b:cast[1].weapon},frames);
    return {format:'stickman-next/1',mode:'frames',title,source:text,fps,frames,cast,sections,
      landscape:/san da/.test(meta)?'court':'grove',...(/kieu dung\s*:\s*cau don/.test(meta)?{staging:'phrases'}:{}),...(puppet.length?{puppet}:{}),...(tempo?{tempo}:{}),...(paces.length?{paces}:{})};
  }
  // Cắt một đoạn bảng để dựng thử, khung đầu của đoạn thành khung 0.
  function slice(story,from,to) {
    const part=story.sections.filter(r=>r.start>=from&&r.end<=to);
    if(!part.length||part[0].start!==from||part.at(-1).end!==to)throw Error('Đoạn F'+from+'–'+to+' cần trùng mốc của các hàng.');
    const sections=part.map(r=>({...r,start:r.start-from,end:r.end-from}));
    const puppet=story.puppet?.filter(k=>k.frame>=from&&k.end<=to).map(k=>({...k,frame:k.frame-from,end:k.end-from}));
    const paces=story.paces?.filter(p=>p.end>=from&&p.start<=to).map(p=>({...p,start:Math.max(p.start,from)-from,end:Math.min(p.end,to)-from}));
    return {...story,sections,frames:to-from+1,...(puppet?{puppet}:{}),...(paces?{paces}:{})};
  }
  return {read,validate,slice,plain};
})();
