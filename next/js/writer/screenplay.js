'use strict';

// Chuyển lời kể thành chỉ dẫn diễn xuất. Không thực thi mã trong tệp lời kể.
const Screenplay = (() => {
  const fold = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('đ','d')
    .replace(/[^\p{L}\d]+/gu,' ').trim();
  const palette = { xanh:'#00d2ff', cam:'#ff711c', do:'#ff414e', tim:'#a26aff', vang:'#ffd342', trang:'#ecf7ff', den:'#293047' };
  const other = who => who==='A'?'B':'A';
  const locationOf = s => /mai nha|san thuong|mai ngoi/.test(s)?'rooftop':
    /\bsan da\b/.test(s)?'court':/\bthac\b/.test(s)?'falls':/\b(rung|truc|tre)\b/.test(s)?'grove':null;
  const props = s => /song luan|vong lua|phi luan/.test(s)?'chakram':
    /\b(con|gay)\b/.test(s)?'staff':/\bdao\b/.test(s)?'knife':
    /tay khong/.test(s)?'none':/kiem|nguyet/.test(s)?'sword':null;
  const response = s => /\b(ne|tranh|luon qua)\b/.test(s)?'dodge':
    /\b(chan don|gat|dung khien|phong thu|chan lai)\b/.test(s)?'block':
    /vang xa|hat tung|nga guc|bat tung/.test(s)?'launch':
    /bat lui|day lui|trung|loang choang|vang/.test(s)?'hit':/hut|truot/.test(s)?'whiff':null;
  const actions = [
    [/doi ben|luot qua nhau|vuot qua dau|lon qua dau/,'cross'],
    [/bat len|nhay len|dap truc|dap than|bac may/,'summit'],
    [/giang co|khoa kiem|va nhau|dung do|cham kiem|doi dau|va cham/,'clash'],
    [/lien hoan|ba nhat|tam nguyet|ba lan/,'inkTriple'],
    [/bay chem|phi nguyet|chem tu tren|lao xuong/,'inkDive'],
    [/hoi ma|ngoai lai|quay phat/,'inkReturn'],
    [/nhat thuc|ket hop|combo/,'inkMix'],
    [/tinh vu|ban sao|phong sao|mua sao/,'inkPulse'],
    [/nem luan|phong luan|vong lua/,'throwChakram'],
    [/lon nguoi|nhao lon|nhay vuot/,'inkVault'],
    [/xoay nguoi|xoay vong|kiem xoay/,'spinSlash'],
    [/chem|vung kiem|rut kiem|nguyet anh/,'inkSweep'],
    [/sao bang|chop sang|dam sang/,'inkSpark'],
    [/phi cuoc|da bay|da xoay|tung cuoc|tung da|da vong/,'flyingKick'],
    [/bay len|tren khong|khong chien/,'inkDive'],
    [/vat|quat|quang|cuon song/,'inkLift'],
    [/dam doi|tung dam|dam nhanh/,'doublePunch'],
    [/ket thuc|ket lieu|don cuoi|ha guc|k o|tuyet chieu/,'finisher'],
    [/dung lai|ngung|lang di|khoang lang|chung lai|giu im|cho doi/,'wait'],
    [/hoa no|bung sang|song tinh/,'inkBloom'],
    [/lao vao|lao toi|ap sat|cung lao|xong vao/,'rush'],
  ];
  const staffActions = [[/quet thap|quet chan/,'sSweepLow'], [/bo con|dap con/,'sStrikeOver'],
    [/quet con|quay con|xoay con/,'sSwing'], [/day con|choc con|thoc con/,'sThrust']];
  const knifeActions = [[/chem lien hoan/,'knifeCombo'], [/chem nguoc/,'nBackSlash'],
    [/chem hat/,'nRising'], [/\b(chem|vung dao)\b/,'nSlash']];
  function actionOf(text, prop, classic) {
    if (classic && /nem am khi|phong am khi|phong dom sang/.test(text)) return 'magicSpark';
    const named = prop === 'staff' ? staffActions : prop === 'knife' ? knifeActions : [];
    if (classic) {
      const action = named.find(([pattern])=>pattern.test(text))?.[1];
      if (action) return action;
    }
    return actions.find(([pattern])=>pattern.test(text))?.[1];
  }
  function parse(text, classic=true) {
    const motion=MotionCast.create();
    const p=Studio.project(), notes=[], chunks=[], cast=[], plan=[], sections=[];
    p.clips=[]; p.title='';
    let target=null, arc='', arcLine=0, winner=null;
    const fail=(i,msg)=>{throw Error('Dòng '+i+' · '+msg);};
    function declare(value,line) {
      for (const part of value.split(/[,;|]/)) {
        const [name,desc='']=part.trim().split(/\s*[=:–—]\s*/,2);
        const key=fold(name);
        if (!key || cast.includes(key) || cast.length>=2) fail(line,'Cần hai vai khác tên.');
        const role=cast.length?'B':'A';
        const color=palette[key] || palette[fold(desc).split(' ')[0]];
        p.cast[role]={color:color||p.cast[role].color, prop:props(fold(desc)) || p.cast[role].prop};
        cast.push(key);
      }
    }
    const lines=text.replace(/\r/g,'').split('\n');
    lines.forEach((raw,index)=>{
      const i=index+1;
      let line=raw.trim().replace(/^([-*•]|\d+[.)])\s*/,'');
      if (!line || line.startsWith('#')) return;
      const duration=line.match(/(?:độ dài|thời lượng|do dai|thoi luong)\s*:\s*~?(\d+(?:[.,]\d+)?)\s*(?:giây|giay|s)?/iu);
      if (duration) {
        target=Number(duration[1].replace(',','.'));
        if (!(target>=1 && target<=600)) fail(i,'Độ dài phải từ 1 đến 600 giây.');
        line=line.replace(duration[0],'').trim();
        if (!line) return;
      }
      const colon=line.indexOf(':'), head=colon>=0?fold(line.slice(0,colon)):'', value=line.slice(colon+1).trim();
      if (['ten phim','ten','tua de'].includes(head)) { p.title=value; return; }
      if (head==='nhan vat' || head==='vai') { declare(value,i); return; }
      if (head==='mach' || head==='cot truyen') { arc=value; arcLine=i; return; }
      if (head==='nguoi thang') { chunks.push({line:value+' thắng',i}); return; }
      if (head==='boi canh' || head==='dia diem') {
        p.scene=locationOf(fold(value));
        if (!p.scene) fail(i,'Chưa có bối cảnh '+value);
        return;
      }
      if (head==='bpm' || head==='nhac') { p.bpm=fold(value)==='tat'?0:Number(value); return; }
      if (['dien bien','kich ban','canh muon nhan','ket','ket thuc'].includes(head)) line=value;
      if (line) chunks.push({line,i});
    });
    if (cast.length===1) throw Error('Hãy khai báo đủ hai vai trong dòng Nhân vật.');
    if (!cast.length) {
      const colors=Array.from(new Set([arc,...chunks.map(x=>x.line)].join(' ').toLowerCase()
        .split(/[^\p{L}]+/u).filter(s=>['xanh','cam','đỏ','tím','vàng','trắng','đen'].includes(s)).map(fold)));
      if (colors.length>2) throw Error('Có hơn hai màu. Khai báo rõ hai vai ở dòng Nhân vật.');
      if (!colors.length) colors.push('xanh');
      if (colors.length===1) colors.push(colors[0]==='cam'?'xanh':'cam');
      declare(colors.join(','),1);
      for (const [i,name] of cast.entries()) {
        if (name==='cam' || name==='xanh') p.cast[i?'B':'A'].prop=name==='cam'?'chakram':'sword';
      }
    }
    const roles=['A','B'];
    function actor(s) {
      const at=cast.map(name=>(' '+s+' ').indexOf(' '+name+' '));
      if(at.every(x=>x<0)) return null;
      return at[0]>=0 && (at[1]<0 || at[0]<at[1])?'A':'B';
    }
    let last='A', pending=null;
    function add(move,by,i,reply='auto') {
      const c=Studio.clip(move,by);
      c.reply=reply;
      if (pending) { c.place=pending; pending=null; }
      if (move==='wait') c.pause=.6;
      if (move==='finisher') { c.reply='launch'; c.camera='decision'; }
      p.clips.push(c);
      plan.push({line:i,by:cast[roles.indexOf(by)],move});
      last=by;
      return c;
    }
    function end(by,i) {
      if (winner && winner!==by) fail(i,'Có hai người thắng khác nhau.');
      if (p.clips.at(-1)?.move==='victory' && last===by) return;
      if (p.clips.at(-1)?.move!=='finisher' || last!==by) add('finisher',by,i);
      add('victory',by,i);
      winner=by;
    }
    function expand(by,i,turn) {
      if (classic) {
        add(turn?'counter':'pressure',by,i);
        return;
      }
      const prop=p.cast[by].prop;
      const feature=prop==='sword'?'inkTriple':prop==='chakram'?'throwChakram':'inkMix';
      if (turn) add('cross',by,i);
      else if (!p.clips.length) add('rush',by,i);
      add(feature,by,i,feature==='inkTriple'?'auto':'block');
      sections.push({index:p.clips.length, by, line:i});
      add(turn?'inkLift':'flyingKick',by,i,turn?'auto':'hit');
    }
    function read({line,i}) {
      // Chia câu trước khi bỏ dấu để phân biệt Đỏ, đỡ và đổi.
      for (const part of line.split(/(?:[.!?;,\n→]+|\s+(?:rồi|sau đó|tiếp theo|nhưng|roi|sau do)\s+)/iu)) {
        let s=fold(part.replace(/đỡ|chặn/giu,'chan don'));
        if (!s) continue;
        const who=actor(s), prev=p.clips.at(-1);
        const by=who || (/phan cong|lat keo|dap tra/.test(s)?other(last):last);
        for (const name of cast) {
          if (s.startsWith(name+' ')) { s=s.slice(name.length+1); break; }
        }
        const place=locationOf(s);
        if (place) {
          if (!prev) p.scene=place;
          else if (place!==p.scene && [place,p.scene].includes('rooftop')) fail(i,'Mái nhà cần một phim riêng.');
          else if (place!=='rooftop') pending=place;
        }
        if (/\bthang\b/.test(s) && !/thẳng/iu.test(part)) {end(by,i); continue;}
        const simple=actionOf(s,p.cast[by].prop,classic);
        const family=MotionCast.intent(s);
        // Nếu câu sau mô tả cách vai kia né, ghép đúng lúc vào pha trước.
        if (['duck','sidestep'].includes(family) && prev && Studio.moves.get(prev.move)?.event && who && by!==prev.by && prev.reply==='auto') {
          prev.reply=motion.choose(family)||'dodge';
          continue;
        }
        const move=motion.choose(family) || simple;
        if (!move && /lat keo|dao chieu|phan cong|dap tra|ap dao|don ep|chiem uu the/.test(s)) {
          expand(by,i,!/ap dao|don ep|chiem uu the/.test(s)); continue;
        }
        const react=response(s);
        if (move) {
          const c=add(move,by,i,['duck','sidestep','stumble'].includes(family)?'whiff':react||'auto');
          MotionCast.tune(c,family);
          if (/can canh|nhan manh/.test(s)) c.camera='decision';
          if (/toan canh|goc rong/.test(s)) c.camera='stage';
          if (/tren cao|giua troi/.test(s)) c.camera='rise';
          if (/cham lai|giu nhip/.test(s)) c.pause=.45;
        } else if (react && prev && (Studio.moves.get(prev.move)?.event ||
          (classic && ['knifeCombo','magicSpark','sSweepLow','sSwing','sThrust','sStrikeOver','nSlash','nRising','nBackSlash'].includes(prev.move))) &&
          (!who || by!==prev.by)) {
          prev.reply=react;
        } else if (place) continue;
        else if (react==='block' || react==='dodge') add(react==='block'?'inkGuard':'inkVault',by,i);
        else fail(i,'Chưa hiểu “'+part.trim()+'”. Hãy tách thành một hành động hoặc một phản ứng.');
      }
    }
    if (chunks.length) chunks.forEach(read);
    else if (arc) read({line:arc,i:arcLine});
    if (pending) add('wait',last,lines.length);
    if (arc && chunks.length) {
      const clauses=arc.split(/[,.;→]/).map(fold);
      const ending=clauses.find(x=>/\bthang\b/.test(x));
      const desired=ending && actor(ending);
      if (desired && winner && desired!==winner) throw Error('Người thắng ở Mạch và Diễn biến khác nhau.');
      if (desired && !winner) end(desired,lines.length);
      if (clauses.some(x=>x!==ending)) notes.push('Ưu tiên diễn biến chi tiết. Mạch chỉ bổ sung người thắng.');
    }
    if (!p.clips.length) throw Error('Cần ít nhất một câu diễn biến hoặc mạch phim.');
    // Các đoạn "áp đảo" và "lật kèo" cho phép đạo diễn bổ sung diễn biến.
    // Với danh sách hành động cụ thể, giữ nguyên số pha tác giả viết.
    if (sections.length && target) {
      const before=p.clips.length;
      let remaining=target-Studio.compile(p).duration;
      for (let k=0; remaining>1.4 && p.clips.length<80; k++) {
        const j=k%sections.length, section=sections[j], index=section.index;
        const {by,line}=section, turn=Math.floor(k/sections.length);
        const prop=p.cast[by].prop;
        const feature=prop==='sword'?'inkDive':prop==='chakram'?'inkPulse':'inkMix';
        const [lead,baseMove,reply,family]=[
          [other(by),'flyingKick','dodge','jumpKick'], [by,feature,'hit'], [by,'inkVault','auto','flip'],
          [by,'cross','auto'], [other(by),'inkSweep','block','spinKick'], [by,'inkLift','auto'],
          [by,'clash','auto'], [by,'inkMix','auto','leap']
        ][turn%8];
        const move=motion.choose(family)||baseMove;
        const c=Studio.clip(move,lead); c.reply=reply;
        MotionCast.tune(c,family);
        p.clips.splice(index,0,c);
        plan.splice(index,0,{line,by:cast[roles.indexOf(lead)],move});
        for (let z=j;z<sections.length;z++) sections[z].index++;
        remaining=target-Studio.compile(p).duration;
      }
      if (p.clips.length>before) notes.push('Đã triển khai thêm '+(p.clips.length-before)+' pha từ mạch truyện.');
    }
    p.clips.forEach((c,i)=>{ c.level=c.move==='wait'||c.move==='victory'?1:i<p.clips.length*.55?2:3; });
    return {project:p,target,notes,plan};
  }
  function compileStudio(text) {
    const {project,target,notes,plan}=parse(text,false);
    function measure() {
      const script=Studio.compile(project);
      script.titleFor=project.title?1.05:0;
      const w=new World(parseScript(JSON.stringify(script)));
      while(!w.done) w.tick();
      if(w.cutFrames.length!==project.clips.length) throw Error('Thiếu pha khi mô phỏng.');
      if(script.music) {
        script.music.acts=w.cutFrames.map((f,i)=>({t:f*DT,lvl:project.clips[i].level}));
        script.music.end=w.videoT;
      }
      return {script,seconds:w.videoT,frames:w.cutFrames};
    }
    let result=measure();
    if (target) {
      const best=clamp(result.seconds/target,.65,1.55);
      project.tempo=best;
      result=measure();
      if (Math.abs(result.seconds-target)>.25) notes.push('Giữ đủ diễn biến. Thời lượng '+result.seconds.toFixed(2)+'s so với yêu cầu '+target+'s.');
    }
    return {...result,plan,notes,project};
  }
  function compile(text) { return NextDirector.compile(NextWriter.write(text)); }
  return {parse,compile,compileStudio};
})();
