'use strict';

(() => {
  const field=$('story'), result=$('storyResult'), file=$('storyFile');
  const key='stickman/next/screenplay/1';
  let review=[],onlyWarnings=false;
  function download(data,name) {
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    link.download=name;
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  }
  function showReview() {
    const panel=$('reviewPanel'),n=review.filter(r=>r.warnings.length).length;
    panel.hidden=!review.length;
    $('reviewTitle').textContent='Duyệt kịch bản · '+n+' mốc cần xem';
    $('reviewOnly').textContent=onlyWarnings?'Hiện mọi mốc':'Chỉ cảnh cần xem';
    $('reviewOnly').disabled=!n;
    $('reviewRows').replaceChildren(...review.filter(r=>!onlyWarnings||r.warnings.length).map(r=>{
      const btn=document.createElement('button');
      btn.className=r.warnings.length?'warning':'';
      const timing='F'+r.start+(r.end!=null?'–'+r.end:'')+(r.line?' · dòng '+r.line:'');
      const lines=[timing,r.goal,r.a&&'A · '+r.a,r.b&&'B · '+r.b,r.camera,
        'Dựng · '+(r.played?.join(' / ')||'tiếp diễn')+(r.cam?' · '+r.cam:''),
        r.air&&'Chạm F'+r.air.frame+' · cao '+r.air.a+' / '+r.air.b+' px',
        r.touch!=null?'Giao hình F'+r.touch:'',...r.warnings.map(s=>'⚠ '+s)];
      btn.textContent=lines.filter(Boolean).join('\n');
      btn.onclick=()=>{
        if(!world||Exporter.active)return;
        playing=false; acc=0; updatePauseBtn();
        world.seek((FrameBoard.tickAt(r.start,world.sc.fps)+1)/60);
        scrub.value=world.videoT;
        render(world,1,false,false);
      };
      return btn;
    }));
  }
  document.addEventListener('engine-loaded',event=>{
    review=event.detail.review||[];
    onlyWarnings=review.some(r=>r.warnings.length);
    showReview();
  });
  /* Chọn màu từng người: đổi thẳng trên hình đang chạy, ghi luôn vào kịch bản nên Lưu JSON và Xuất MP4 đều theo. Chỉ cho phim JSON có sẵn. */
  document.addEventListener('engine-loaded',()=>{
    const box=$('mauNguoi'); let phim=null;
    try { phim=field.value.trimStart().startsWith('{')?JSON.parse(field.value):null; } catch {}
    box.hidden=!(phim?.flow && Array.isArray(phim.actors)); if(box.hidden) return;
    box.replaceChildren(...phim.actors.map((q,i)=>{
      const sel=document.createElement('select'); sel.id='mau_'+q.id; sel.title='Màu nhân vật '+(i+1);
      const them=(v,t)=>{const o=document.createElement('option');o.value=v;o.textContent=t;sel.append(o)};
      them('','Người '+(i+1)+': kiểu cũ'); for(const k in Da.BO) them(k,'Người '+(i+1)+': '+Da.BO[k].ten);
      const bo=typeof q.da==='string'?q.da:q.da&&typeof q.da==='object'?'*':''; if(bo==='*') them('*','Người '+(i+1)+': tự pha'); sel.value=bo;
      sel.onchange=()=>{
        if(Exporter.active){sel.value=bo;return;}
        const d=JSON.parse(field.value), t=d.actors[i]; if(sel.value==='*') t.da=q.da; else if(sel.value) t.da=sel.value; else delete t.da;
        field.value=ta.value=JSON.stringify(d,null,2);
        const s=world.sc.actors[i], a=world.actors[i]; s.da=Da.doc(t.da,s.color); a.da=s.da; a._dm=null; a.color=a.da?a.da.chinh:s.color; a.rgb=hexToRgb(a.color); a.darkCss=rgba(a.rgb.map(c=>c*.74),1);
        if(!playing) render(world,1,false,false);
      };
      return sel;
    }));
  });
  $('reviewOnly').onclick=()=>{onlyWarnings=!onlyWarnings;showReview()};
  $('reviewSave').onclick=()=>download({title:world.sc.title,fps:world.sc.fps,rows:review},'duyet-kich-ban.json');
  const example=`Tên phim: Dư ảnh
Nhân vật: Xanh = kiếm sáng, Cam = song luân
Bối cảnh: Rừng trúc
Độ dài: 18s
Diễn biến:
Xanh áp đảo.
Cam khinh công.
Chuyển sang thác nước.
Cam lật kèo.
Cam thắng.`;
  function list(id,lines) {
    $(id).replaceChildren(...lines.map(line=>{
      const li=document.createElement('li');
      li.textContent=line;
      return li;
    }));
  }
  list('motionList',MOTION_PACKS.map(p=>p.phrases.join(' / ')+' · '+p.tracks.length+' biến thể'));
  function report(message,error=false) {
    result.textContent=message;
    result.className='status '+(error?'err':'');
  }
  function outline() {
    return field.value.trimStart().startsWith('{') ? JSON.parse(field.value) : NextWriter.write(field.value);
  }
  function run(play) {
    if (Exporter.active) return false;
    try {
      review=[]; showReview();
      const input=outline();
      const film=input.format==='stickman-next/1' ? NextDirector.compile(input) : null;
      ta.value=JSON.stringify(film?.script ?? input,null,2);
      if (!load(play)) throw Error(statusEl.textContent);
      try { localStorage.setItem(key,field.value); } catch {}
      const shots=film?.shots.map(s=>s.time.toFixed(2)+'s · '+s.actor+' · '+s.label+' · '+Studio.cameras[s.camera]) ??
        world.sc.events.flatMap(e=>(e.beats ?? []).filter(b=>Number.isFinite(b.atVideo) && b.cam)
          .map(b=>b.atVideo.toFixed(2)+'s · '+(Studio.cameras[b.cam] || b.cam)));
      list('shotList',shots);
      const title=world.sc.title || 'Next';
      const warnings=review.filter(r=>r.warnings.length).length;
      const summary=world.sc.board?'Biên kịch · '+review.length+' hàng gốc. Đạo diễn · '+world.sc.board.frames+' khung.':'';
      report([title+' · '+videoLen.toFixed(2)+' giây · '+world.sc.fps+' fps',summary,...(film?.notes ?? []),
        warnings?'⚠ '+warnings+' mốc cần xem. Bấm vào từng dòng bên dưới để tua.':''].filter(Boolean).join('\n'));
      return true;
    } catch(e) {
      report(e.message,true);
      return false;
    }
  }
  field.value=example;
  try {field.value=localStorage.getItem(key)||example;} catch {}
  field.oninput=()=>{review=[];showReview();list('shotList',[]); report('Đã sửa kịch bản. Xem thử để cập nhật khung hình.');};
  $('storyOpen').onclick=()=>file.click();
  $('storySave').onclick=()=>{
    try {
      const data=outline();
      download(data,data.format==='stickman-next/1' ? 'phan-canh.json' : 'kich-ban.json');
    } catch(e) { report(e.message,true); }
  };
  file.onchange=async()=>{
    const f=file.files[0]; if(!f) return;
    file.value='';
    try { field.value=await f.text(); tenPhim=f.name.replace(/\.[^.]+$/,''); list('shotList',[]); run(true); }
    catch(e) { report(e.message,true); }
  };
  $('storyPlay').onclick=()=>run(true);
  $('storyRender').onclick=async()=>{
    if (!run(false)) return;
    const summary=result.textContent;
    report(summary+'\nĐang xuất phim, xem tiến độ ở mục Xuất video.');
    await btnExport.onclick();
    report(summary+'\n'+expInfo.textContent,expInfo.classList.contains('err'));
  };
  if (!location.hash || location.hash==='#story') {
    $('writer').open=true;
    run(true);
  }
})();
