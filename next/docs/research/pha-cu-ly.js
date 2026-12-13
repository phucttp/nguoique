'use strict';
const el=id=>document.getElementById(id);
const put=(id,s)=>el(id).textContent=s;
const acts=['Thăm dò','B áp sát','A lấy lại khoảng trống','B tăng tốc','A đọc nhịp','A thắng'];
const categories={X:'Lệch tình tiết',T:'Thiếu cụm diễn',D:'Có sẵn, chưa ghép',M:'Đạt một phần',Y:'Đúng ý chính'};
const player=el('movie');
let shown=[],current,trial=false,stopAt=null,queued=null;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('đ','d');
const frame=()=>Math.floor(player.currentTime*30+0.0001);
const focusFrame=()=>trial?current.test:current.f;
function seek(f) {
  player.pause();
  stopAt=null;
  queued=Math.min(trial?479:1799,Math.max(0,f));
  if(player.readyState>=1) {
    player.currentTime=(queued+.25)/30;
    queued=null;
  }
}
player.onloadedmetadata=()=>{if(queued!==null) seek(queued)};
player.onerror=()=>{el('missing').hidden=false};
player.onloadeddata=()=>{el('missing').hidden=true};
function time() {
  put('clock','F'+frame());
  if(stopAt!==null && frame()>=stopAt)seek(stopAt-1);
  if(!player.paused) requestAnimationFrame(time);
}
player.onplay=time;
player.ontimeupdate=()=>put('clock','F'+frame());
el('back').onclick=()=>seek(frame()-1);
el('forward').onclick=()=>seek(frame()+1);
el('speed').onchange=()=>player.playbackRate=Number(el('speed').value);
el('play').onclick=async()=>{
  seek(focusFrame()-15);
  stopAt=focusFrame()+30;
  player.playbackRate=Number(el('speed').value);
  try{await player.play()} catch(e){if(e.name!=='AbortError')el('missing').hidden=false}
};
function showClip(short) {
  if(short!==trial) {
    trial=short;
    player.src=trial?'../../out/Pha-Cu-Ly-Ba-Doan.mp4':'../../out/Pha-Cu-Ly.mp4';
  }
  el('short').hidden=current.test==null;
  put('short',trial?'Về bản dài · F'+current.f:'So với bản thử · F'+current.test);
  put('cut',trial?'Bản thử · 16 giây':'Bản dài · 60 giây');
  seek(focusFrame());
}
el('short').onclick=()=>showClip(!trial);
function choose(r) {
  current=r;
  const i=shown.indexOf(r),act=Math.floor(r.f/300);
  put('range','F'+r.f+'–'+(r.f+14)+' · '+(r.f/30).toFixed(1)+' s');
  put('act','Hồi '+(act+1)+' · '+acts[act]);
  ['roleA','roleB','camera'].forEach((id,k)=>put(id,r.src[k]));
  put('kind',categories[r.kind]+' · Bản dài');
  el('kind').dataset.kind=r.kind;
  put('note',r.note);
  put('issues',r.issues.map(s=>'⚠ '+s).join('\n'));
  put('events',r.events.join('  ·  ')||'Không có sự kiện mới trong ô này.');
  put('poses',r.poses.join(' → ')+'　|　'+r.gap.join(' → ')+' px');
  el('prev').disabled=i<=0;
  el('next').disabled=i<0||i===shown.length-1;
  const buttons=el('list').children;
  for(let n=0;n<buttons.length;n++) buttons[n].setAttribute('aria-pressed',String(n===i));
  if(i>=0) {
    const box=el('list'),rect=buttons[i].getBoundingClientRect(),outer=box.getBoundingClientRect();
    if(rect.top<outer.top||rect.bottom>outer.bottom) box.scrollTop+=rect.top-outer.top-outer.height/3;
  }
  if(location.hash!=='#'+r.f) location.replace('#'+r.f);
  showClip(false);
}
el('prev').onclick=()=>choose(shown[shown.indexOf(current)-1]);
el('next').onclick=()=>choose(shown[shown.indexOf(current)+1]);
acts.forEach((s,i)=>el('part').add(new Option((i+1)+' · '+s,i)));
for(const [k,s] of Object.entries({...categories,warn:'⚠ Khác JSON',trial:'Có bản thử'}))el('filter').add(new Option(s,k));
function selectRows() {
  const act=el('part').value,k=el('filter').value,q=norm(el('search').value.trim());
  const numeric=/^f?\d+$/.test(q)?Number(q.replace('f','')):null;
  shown=reviewRows.filter(r=>{
    if(act!==''&&Math.floor(r.f/300)!==Number(act))return false;
    if(k==='warn'?!r.issues.length:k==='trial'?!r.test:k&&k!==r.kind)return false;
    return numeric===null?norm([...r.src,r.note,...r.issues,...r.events,...r.poses].join(' ')).includes(q)
      :numeric>=r.f&&numeric<r.f+15;
  });
  put('count',shown.length+'/120 mốc');
  el('list').replaceChildren(...shown.map(r=>{
    const b=document.createElement('button'),f=document.createElement('b'),s=document.createElement('small');
    b.dataset.kind=r.kind;
    f.textContent='F'+r.f;
    s.textContent=r.note;
    b.append(f,categories[r.kind]+(r.issues.length?' ⚠':'')+(r.test?' • 16s':''),s);
    b.onclick=()=>choose(r);
    return b;
  }));
  if(shown.length)choose(shown.includes(current)?current:shown[0]);
  else {
    put('list','Không có mốc phù hợp. Đang giữ cảnh vừa xem.');
    el('prev').disabled=el('next').disabled=true;
  }
}
for(const id of ['search','filter','part'])el(id).oninput=selectRows;
const initial=Number(location.hash.substring(1));
current=reviewRows.find(r=>r.f<=initial&&initial<r.f+15);
selectRows();
