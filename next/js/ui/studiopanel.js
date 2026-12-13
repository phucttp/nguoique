'use strict';

(() => {
  const root = $('studio'), key = 'next/' + Studio.format + '/draft';
  const undo = [], redo = [];
  let p = Studio.generate(Studio.project(),127,10), ix = 0, frames = [], active = false;
  let restored = true;
  try {
    const saved = localStorage.getItem(key);
    if (saved) { const draft = JSON.parse(saved); Studio.compile(draft); p = draft; }
  } catch { restored = false; }
  root.innerHTML = `
    <div class="stBar"><strong>Dựng phim</strong>
      <button id="stUndo" title="Hoàn tác">↶</button><button id="stRedo" title="Làm lại">↷</button>
      <button id="stNew">Mới</button><button id="stImport">Mở</button>
      <input type="file" id="stFile" accept=".json" hidden><button id="stSave">Lưu JSON</button>
    </div>
    <button id="stReturn" class="primary">Trở về dự án đang dựng</button>
    <div id="stEditor" hidden>
      <details id="stSettings">
        <summary id="stName"></summary>
        <div class="stGrid">
          <label class="stWide">Tên dự án<input id="stTitle" maxlength="80"></label>
          <label>Vai A<input type="color" id="stColorA"><select id="stPropA"></select></label>
          <label>Vai B<input type="color" id="stColorB"><select id="stPropB"></select></label>
          <label>Bối cảnh<select id="stScene"></select></label>
          <label>Nhạc · BPM, 0 tắt<input id="stBpm" type="number" min="0" max="200"></label>
          <label>Tốc độ phim<input id="stTempo" type="number" min=".5" max="2" step=".05"></label>
          <label>Phóng đại 2D<input id="stScale" type="number" min="0" max="1.25" step=".05"></label>
          <label>Mã tạo phim<input id="stSeed" type="number" min="0" max="2147483647"></label>
          <label>Số pha tạo tự động<input id="stCount" type="number" min="1" max="80"></label>
          <button id="stGenerate">Dựng theo mã</button><button id="stRandom">Đổi mã và dựng</button>
        </div>
      </details>
      <div class="stBar"><span class="lbl" id="stCountLabel"></span>
        <button id="stAdd">+ Pha</button><button id="stCopy">Nhân đôi</button>
        <button id="stUp" title="Đưa lên">↑</button><button id="stDown" title="Đưa xuống">↓</button>
        <button id="stDelete">Xóa</button>
      </div>
      <div id="stList"></div>
      <div class="stGrid">
        <label>Vai dẫn<select id="stBy"><option>A</option><option>B</option></select></label>
        <button class="primary" id="stPreview">▶ Xem pha</button>
        <label class="stWide">Diễn xuất<select id="stMove"></select></label>
        <label class="stWide">Vai còn lại<select id="stReply"></select></label>
        <label>Camera<select id="stCam"></select></label>
        <label>Chuyển cảnh<select id="stPlace"></select></label>
      </div>
      <details id="stKeys" hidden><summary>Sửa dáng theo khung hình</summary>
        <div id="stRows"></div>
        <button id="stResetPose">Khôi phục dáng gốc</button>
      </details>
      <details><summary>Canh nhịp và độ cao</summary>
        <div class="stGrid">
          <label>Lệch vai phụ · frame<input type="number" id="stDelay" min="-60" max="60"></label>
          <label>Nghỉ cuối pha · giây<input type="number" id="stPause" min="0" max="4" step=".01"></label>
          <label>Độ cao trên không<input type="number" id="stHeight" min=".5" max="1.5" step=".05"></label>
          <label>Di chuyển mocap<input type="number" id="stTravel" min="0" max="1" step=".05"></label>
          <label>Cường độ nhạc<select id="stLevel"><option>1</option><option>2</option><option>3</option></select></label>
        </div>
      </details>
      <div class="stBar"><small id="stDraft"></small><button id="stEvents">Xuất events</button></div>
    </div>`;
  function options(id, items) {
    for (const [value, text] of Object.entries(items)) $(id).add(new Option(text,value));
  }
  options('stScene',Studio.places);
  options('stPlace',{ keep:'Giữ cảnh', grove:'Rừng trúc', falls:'Thác nước' });
  options('stPropA',Studio.props); options('stPropB',Studio.props);
  options('stCam',Studio.cameras); options('stReply',Studio.replies);
  for (const id of ['stMove','stReply']) {
    const groups = new Map();
    for (const m of Studio.moves.values()) {
      if (!m.event && id==='stReply') continue;
      if (!groups.has(m.group)) {
        const group = document.createElement('optgroup');
        group.label = m.group;
        groups.set(m.group,group); $(id).append(group);
      }
      groups.get(m.group).append(new Option(m.name,m.id));
    }
  }
  const fields = { By:'by', Move:'move', Reply:'reply', Cam:'camera', Place:'place',
    Delay:'delay', Pause:'pause', Height:'height', Level:'level', Travel:'travel' };
  const settings = { Title:'title', Scene:'scene', Tempo:'tempo', Scale:'scale', Bpm:'bpm' };
  const poses = ['Thân trúc','Thu thấp','Cánh cung','Xòe quạt','Đỉnh sóng','Lượn sóng','Duỗi dài',
    'Ngả sau','Gập thấp','Cuộn tròn','Dang cánh','Sao chổi','Vành xe','Vươn cao','Che mặt',
    'Mở rộng','Với tay','Trôi','Nghỉ','Ngoái lại','Tỏa sáng','Ghì thấp'];
  const shapes = Object.fromEntries(Object.keys(Ink.poses).map((k,i)=>[k,poses[i] || k]));
  function keyEditor(c) {
    const panel=$('stKeys'), rows=$('stRows');
    panel.hidden=!MOVES[c.move]?.ink;
    if (panel.hidden) return;
    const keys=c.keys || Studio.keys(c.move);
    rows.replaceChildren();
    function view(frame) {
      const start=world.sc.cuts[ix].t, end=world.sc.cuts[ix+1]?.t ?? world.duration;
      const ev=world.sc.events.find(e=>e.actor===c.by && e.action===c.move && e.t>=start && e.t<end);
      if (!ev) return;
      seek(false);
      const t=ev.t + frame*ev.duration/MOVES[c.move].ink.frames;
      const step=Math.ceil(t/DT-1e-9);
      while (world.step<=step && !world.done) world.tick();
      world.cues.length=0; updateTimeUI();
    }
    function change(mutate,frame) {
      edit((q,b)=>{ b.keys=structuredClone(keys); mutate(b.keys); });
      view(frame);
    }
    keys.forEach((k,i)=>{
      const row=document.createElement('div');
      row.innerHTML='<button title="Xem khung">▶</button><input type="number" aria-label="Frame"><select aria-label="Dáng"></select><select aria-label="Nội suy"></select><button title="Chèn khung">+</button><button title="Xóa khung">−</button>';
      const [go,num,shape,ease,add,del]=row.children;
      const next=keys[i+1], prev=keys[i-1];
      num.value=k.frame; num.disabled=del.disabled=!prev || !next;
      if (prev && next) { num.min=prev.frame+1; num.max=next.frame-1; }
      go.onclick=()=>view(k.frame);
      num.onchange=()=>change(a=>{a[i].frame=+num.value;},+num.value);
      for (const [id,label] of Object.entries(shapes)) shape.add(new Option(label,id));
      for (const [id,label] of Object.entries({linear:'Đều',easeInOutSine:'Êm',easeOutCubic:'Chậm dần',easeInOutCubic:'Nhấn'})) ease.add(new Option(label,id));
      shape.value=k.shape; ease.value=k.ease; ease.disabled=!prev;
      shape.onchange=()=>change(a=>{a[i].shape=shape.value;},k.frame);
      ease.onchange=()=>change(a=>{a[i].ease=ease.value;},k.frame);
      add.disabled=!next || next.frame-k.frame<2;
      add.onclick=()=>{
        const frame=Math.floor((k.frame+next.frame)/2);
        change(a=>a.splice(i+1,0,{...k,frame,rot:(k.rot+next.rot)/2}),frame);
      };
      del.onclick=()=>change(a=>a.splice(i,1),k.frame);
      rows.append(row);
    });
    $('stResetPose').disabled=!c.keys;
  }
  $('stResetPose').onclick=()=>edit((q,c)=>{delete c.keys;});
  function display() {
    $('stReturn').hidden = active;
    $('stEditor').hidden = !active;
    $('stUndo').disabled = !undo.length || !active;
    $('stRedo').disabled = !redo.length || !active;
    $('stSave').disabled = !active;
    if (!active) return;
    const c = p.clips[ix], n = p.clips.length;
    $('stCountLabel').textContent = 'Pha '+(ix+1)+' / '+n;
    $('stName').textContent = (p.title || 'Dự án')+' · '+Studio.places[p.scene]+' · Vai & tự dựng';
    for (const [id,k] of Object.entries(settings)) $('st'+id).value = p[k];
    for (const role of ['A','B']) {
      $('stColor'+role).value = p.cast[role].color;
      $('stProp'+role).value = p.cast[role].prop;
    }
    for (const [id,k] of Object.entries(fields)) $('st'+id).value = c[k];
    $('stReply').disabled = $('stDelay').disabled = !Studio.moves.get(c.move).event;
    $('stPlace').disabled = p.scene==='rooftop';
    $('stTravel').value=c.travel ?? .7;
    $('stTravel').disabled=![c.move,c.reply].some(id=>Studio.moves.get(id)?.event?.action==='mocap');
    keyEditor(c);
    $('stDelete').disabled = n===1;
    $('stUp').disabled = ix===0; $('stDown').disabled = ix===n-1;
    $('stAdd').disabled = $('stCopy').disabled = n>=80;
    const list = $('stList');
    list.replaceChildren();
    p.clips.forEach((b,i) => {
      const button = document.createElement('button');
      button.setAttribute('aria-pressed',String(i===ix));
      button.style.setProperty('--role',p.cast[b.by].color);
      const time = document.createElement('time'), name = document.createElement('span');
      time.textContent = (frames[i]*DT).toFixed(2);
      name.textContent = b.by+'   '+Studio.moves.get(b.move).name;
      button.append(time,name);
      button.onclick = () => { ix=i; display(); seek(false); };
      list.append(button);
    });
    const row = list.children[ix], y = row.offsetTop;
    if (y<list.scrollTop || y+row.offsetHeight>list.scrollTop+list.clientHeight)
      list.scrollTop = Math.max(0,y-list.clientHeight/2);
  }
  function seek(preview) {
    world.seek(frames[ix]*DT);
    acc=0; playing=preview;
    world.previewEnd = preview ? frames[ix+1] ?? Math.round(videoLen/DT) : null;
    updatePauseBtn(); updateTimeUI();
  }
  function persist() {
    if (!restored) { $('stDraft').textContent='Bản nháp cũ lỗi · hãy lưu JSON'; return; }
    try { localStorage.setItem(key,JSON.stringify(p)); $('stDraft').textContent='Đã lưu nháp trên máy'; }
    catch { $('stDraft').textContent='Hãy lưu JSON để giữ dự án'; }
  }
  const snapshot = () => ({ p, ix });
  let pending = null;
  document.addEventListener('engine-loaded', ({ detail }) => {
    active = !!detail.project;
    if (active) {
      if (!pending && JSON.stringify(detail.project)!==JSON.stringify(p)) { undo.push(snapshot()); redo.length=0; }
      p=detail.project; ix=Math.min(pending?.ix ?? 0,p.clips.length-1); frames=detail.frames;
      $('stSeed').value=p.seed; $('stCount').value=p.clips.length;
      persist();
    }
    display();
  });
  function open(next, index=0, play=false, record=true) {
    if (Exporter.active) return false;
    const before=snapshot(), old=ta.value;
    pending={ ix:index };
    ta.value=JSON.stringify(next,null,2);
    const ok=load(play);
    pending=null;
    if (!ok) { ta.value=old; display(); return false; }
    if (record) {
      undo.push(before); if (undo.length>50) undo.shift();
      redo.length=0;
    }
    if (!play) seek(false);
    display();
    return true;
  }
  function edit(fn) {
    const next=structuredClone(p);
    const index=fn(next,next.clips[ix]);
    open(next,index ?? ix);
  }
  function restore(a,b) {
    if (!a.length || !active) return;
    const before=snapshot(), state=a.at(-1);
    if (open(state.p,state.ix,false,false)) { a.pop(); b.push(before); display(); }
  }
  $('stUndo').onclick=()=>restore(undo,redo);
  $('stRedo').onclick=()=>restore(redo,undo);
  $('stReturn').onclick=()=>open(p,ix,false,false);
  $('stPreview').onclick=()=>seek(true);
  $('stNew').onclick=()=>open(Studio.project());
  $('stAdd').onclick=()=>edit((q,c)=>{q.clips.splice(ix+1,0,Studio.clip('inkSweep',c.by==='A'?'B':'A'));return ix+1;});
  $('stCopy').onclick=()=>edit((q,c)=>{q.clips.splice(ix+1,0,structuredClone(c));return ix+1;});
  $('stDelete').onclick=()=>edit(q=>{q.clips.splice(ix,1);});
  for (const [id,d] of [['stUp',-1],['stDown',1]]) $(id).onclick=()=>edit(q=>{
    const [c]=q.clips.splice(ix,1); q.clips.splice(ix+d,0,c); return ix+d;
  });
  for (const [mapping,global] of [[fields,false],[settings,true]]) {
    for (const [id,k] of Object.entries(mapping)) {
      const el=$('st'+id);
      el.onchange=()=>edit((q,c)=>{
        const obj=global?q:c;
        obj[k]=el.type==='number' || typeof obj[k]==='number' ? (el.value==='' ? null : Number(el.value)) : el.value;
        if (k==='move') { c.reply='auto'; c.delay=0; delete c.keys; }
      });
    }
  }
  for (const role of ['A','B']) for (const name of ['Color','Prop']) {
    const input=$('st'+name+role);
    input.onchange=()=>edit(q=>{ q.cast[role][name.toLowerCase()]=input.value; });
  }
  function generate(seed) {
    try { open(Studio.generate(p,seed,Number($('stCount').value)),0,true); }
    catch(e) { setStatus(e.message,'err'); }
  }
  $('stGenerate').onclick=()=>generate(Number($('stSeed').value));
  $('stRandom').onclick=()=>generate(Math.floor(Math.random()*2147483647));
  function save(data,ext) {
    const a=document.createElement('a');
    a.download='stickman_'+stamp()+'.'+ext+'.json';
    a.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
    a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  }
  $('stSave').onclick=()=>save(p,'studio');
  $('stEvents').onclick=()=>save(Studio.compile(p),'events');
  $('stImport').onclick=()=>$('stFile').click();
  $('stFile').onchange=async e=>{
    const file=e.target.files[0]; if (!file) return;
    e.target.value='';
    try {
      const next=JSON.parse(await file.text());
      Studio.compile(next);
      open(next);
    } catch(err) { setStatus('Không mở được dự án. '+err.message,'err'); }
  };
  if (location.hash==='#studio') { $('manual').open=true; open(p,0,true,false); }
  else display();
})();
