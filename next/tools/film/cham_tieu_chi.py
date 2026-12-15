# Chấm phim `flow` theo docs/guides/TIEU_CHI_FLOW.md. python -X utf8 tools/film/cham_tieu_chi.py films/a.json [films/b.json]
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS=r'''([txt])=>{
const w=new World(parseScript(txt)),C=w.sc.flow.contacts||[],D=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),K=['pelvis','head','handF','handB','kneeF','kneeB','footF','footB'];
const H={a:[],b:[]},cham=[],vuon=[],giat=[],khung=[],P={},V={};const tayT=[],dat15=[],N5={},nam=a=>{const J=a.J,h=g5-J.pelvis.y,r=Math.atan2(Math.sin(a.pose.rot),Math.cos(a.pose.rot)),q=N5[a.id]||={n:0,om:0,ti:0,t:0,tr:0};if(r<-.9&&h<75&&a.yOff>-25&&Math.abs(r-q.r)<.15){if(!q.n)q.t=w.t;q.n++;const G=weaponGeom(a),e=J.handB,d=Math.abs((e.x-G.grip.x)*G.dir.y-(e.y-G.grip.y)*G.dir.x);if(G.D.twoHand&&d<8&&!(a._one>.5))q.om++;if(g5-e.y<16)q.ti++;q.cuoi=w.t}else if(q.n&&Math.abs(r)<.25&&h>100){const l=w.t-q.cuoi;if(q.n>5){if(q.om>6)dat15.push([q.t,a.id+' ôm hai tay',(q.om*DT).toFixed(2)+'s']);if(!q.lan&&l<.28)dat15.push([q.t,a.id+' dậy trong',l.toFixed(2)+'s'])}N5[a.id]={n:0,om:0,ti:0}}if(q.n&&Math.abs(r-q.r)>.17)q.lan=1;q.r=r},g5=w.sc.ground;let f=0,tay=0,yen=0,y0=0,dai=[];const le=[],truot=[],rung=[],chong=[],phan=[],S={},GO=w.sc.flow.intro?.go?.[0]||0;let mc=null;
while(!w.done&&f<9000){const s=w.step;w.tick();f++;const c=w.cam,g=w.sc.ground;
 for(const a of w.actors)for(const k of ['head','pelvis','handF','handB','footF','footB']){const p0=a.J[k],V9=typeof Orbit!=='undefined'&&Orbit.view(w),p=V9?V9.at(p0.x,V9.g-p0.y,0):p0,x=540+(p.x-c.fx)*c.zoom,y=g+(p.y-g-(c.fy||0))*c.zoom,r=k==='head'?42*c.zoom:8,d=Math.max(r-x,x+r-1080,r-y);if(d>20)khung.push([w.t,a.id+' '+k,Math.round(d)])}
 // 10: đầu và hông cách mép ít nhất 12% bề ngang, tính theo hình đã chiếu
 const VV=typeof Orbit!=='undefined'&&Orbit.view(w);if(w.t>GO)for(const a of w.actors)for(const k of ['head','pelvis']){const p=a.J[k],q=VV?VV.at(p.x,VV.g-p.y,0):p,x=540+(q.x-c.fx)*c.zoom+c.x,d=130-Math.min(x,1080-x);if(d>0)le.push([w.t,a.id+' '+k,Math.round(d)])}
 // 13: lúc khựng thì cả máy cũng phải đứng yên
 const mn=[c.fx*c.zoom-c.x,c.fy*c.zoom-c.y,c.zoom*540];if(w.freeze>0&&w.step===s&&mc){const d=Math.hypot(mn[0]-mc[0],mn[1]-mc[1],mn[2]-mc[2]);if(d>1.5)rung.push([w.t,'máy',+d.toFixed(1)])}mc=mn;
 if(w.step===s)continue;let dong=0;
 for(const a of w.actors){const J=a.J;H[a.id].push({t:w.t,h:g-J.pelvis.y,y:-a.yOff,chay:a._grip==='chay'});
  for(const k of K){const p=J[k],l=P[a.id+k];if(l){const v=[p.x-l.x,p.y-l.y],q=V[a.id+k];dong=Math.max(dong,Math.hypot(...v));if(q){const d=Math.hypot(v[0]-q[0],v[1]-q[1]);if(d>110)giat.push([w.t,a.id+' '+k,Math.round(d)])}V[a.id+k]=v}P[a.id+k]={...p}}
  // 12: bàn chân đang trụ mà vẫn trôi trên sàn. Bước chân, cày lùi vì trúng đòn và xuống tấn thì không tính
  for(const n of ['F','B']){const p=J['foot'+n],q=S[a.id+n]||={x:p.x,n:0,d:0},st=w._flow?.[a.id].feet[n],tru=p.y>g-5&&a.yOff>-6&&st&&!st.swing&&!st.air&&!(a._skid&&w.t-a._skid.t<.2)&&!(a._brace?.e>.05),v=Math.abs(p.x-q.x);if(tru&&v>4){q.n++;q.d+=v}else{if(q.n>=4&&q.d>45)truot.push([w.t,a.id+' chân'+n,Math.round(q.d)]);q.n=0;q.d=0}q.x=p.x}
  // lướt: cả hai chân cùng rời sàn mà người không nhảy
  {const K=w._flow?.[a.id].feet,q=S[a.id+'L']||={n:0},hai=K?.F?.swing&&K?.B?.swing&&a.yOff>-6;if(hai)q.n++;else{if(q.n*DT>.07)truot.push([w.t,a.id+' lướt hai chân',(q.n*DT).toFixed(2)+'s']);q.n=0}}
  const G=weaponGeom(a);if(G.D.twoHand&&!a._free){const h=J.handB,d=Math.abs((h.x-G.grip.x)*G.dir.y-(h.y-G.grip.y)*G.dir.x);if(d>6){tay++;tayT.push([+w.t.toFixed(2),a.id,Math.round(d)])}}
  // 15: nằm hay ngồi trên sàn mà vẫn ôm vũ khí hai tay, hoặc bật dậy quá nhanh mà không chống tay
  nam(a)}
 for(const q of phan)if(w.t>q.t&&w.t<q.t+.17){const j=w.byId[q.id].J.pelvis;q.m=Math.max(q.m,Math.hypot(j.x-q.x,j.y-q.y))}
 if(dong<3&&w.t>(w.sc.flow.intro?.go?.[0]||0))yen++;else{if(yen*DT>.12)dai.push([w.t,'',+(yen*DT).toFixed(2)]);yen=0}
 for(const c of C)if(w.step!==s&&Math.abs(s*DT-c.t)<DT*.51){const a=w.byId[c.by],b=w.actors.find(x=>x!==a),part=c.part||'vk',p=c.part?a.J[part]:(c.hand==='B'&&offGeom(a)||weaponGeom(a)).at(c.s*(weaponGeom(a).D.twoHand?Math.cos(a._q||0):1));let q=c.short?{x:b.J[c.to]?.x+Math.sign(a.x-b.x)*c.short,y:b.J[c.to]?.y+(c.low||0)}:b.J[c.to];
  if((c.to==='weapon'||c.to==='cross')){const G=weaponGeom(b);q=G.at(clamp((p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,G.D.seg.from,G.D.seg.to))}
  const dd=D(a.J.head,b.J.head);if(dd<100)chong.push([c.t,'hai đầu cách',Math.round(dd)]);
  if((c.to!=='weapon'&&c.to!=='cross'))phan.push({t:c.t,id:b.id,x:b.J.pelvis.x,y:b.J.pelvis.y,ten:b.id+' trúng '+c.to,m:0});
  const d=Math.round(D(p,q)),ten=c.by+' '+part+'>'+c.to;if(d>(c.short?35:25))cham.push([c.t,ten,d]);
  const foot=/foot/.test(part),m=foot?part:c.part?part:c.hand==='B'?'handB':'handF',u=foot?D(a.J[m],a.J.pelvis)/(DIM.thigh+DIM.shin):D(a.J[m],a.J['shoulder'+m.slice(-1)])/(DIM.upper+DIM.fore);
  if(!c.step&&u<(foot?.88:!c.part&&weaponGeom(a).D.twoHand?.65:.85))vuon.push([c.t,ten,Math.round(u*100)+'%'])}}
const gan=(id,t0,t1)=>H[id].filter(q=>q.t>=t0&&q.t<=t1),thap=L=>Math.min(...L.map(q=>q.h)),cao=L=>Math.max(...L.map(q=>q.h)),do_=[],nhun=[],dap=[];
let nd=0;for(const c of C)if((c.to==='weapon'||c.to==='cross')){const o=c.by==='a'?'b':'a',L=gan(o,c.t-.001,c.t+.15);if(!L.length||L.some(q=>q.y>6))continue;nd++;const h=thap(L);if(h>(weaponGeom(w.byId[o]).D.twoHand?172:140))do_.push([c.t,o+' đỡ',Math.round(h)])}
let nn=0,nl=0;for(const id of ['a','b']){const L=H[id];for(let i=1;i<L.length;i++){
 if(L[i-1].y<=6&&L[i].y>6){const t=L[i].t,top=Math.max(...gan(id,t,t+.3).map(q=>q.y)),nem=C.some(c=>c.by!==id&&Math.abs(c.t-t)<.2);if(top>35&&!nem){nn++;const T=gan(id,t-.2,t);const g=1-thap(T)/Math.max(cao(gan(id,t-.3,t)),190);if(g<.15)nhun.push([t,id,Math.round(g*100)+'%'])}}
 if(L[i-1].y>6&&L[i].y<=6&&!L[i].chay){const t=L[i].t;if(Math.max(...gan(id,t-.4,t).map(q=>q.y))>60){nl++;const h=thap(gan(id,t,t+.15));if(h>125)dap.push([t,id,Math.round(h)])}}}}
const gop=L=>{const o=[];for(const q of L){const p=o.find(r=>r[1]===q[1]&&q[0]-r[3]<.2);if(p){p[3]=q[0];p[2]=Math.max(p[2],q[2])}else o.push([q[0],q[1],q[2],q[0]])}return o.map(q=>q.slice(0,3))};
return {giay:f/60,muc:[['1 chạm thật',C.length,cham],['2 vươn hết',C.length,vuon],['3 đỡ cả thân',nd,do_],['4 tay bám côn','bước',tayT.length?[[tayT[0][0],'rời côn',tay+' bước, '+tayT[0][2]+'px']]:[]],['5 nhún lấy đà',nn,nhun],['6 đáp nặng',nl,dap],['7 đứng hình','-',dai],['8 giật khớp','-',gop(giat)],['9 trong khung','-',gop(khung)],['10 lề an toàn','-',gop(le)],['11 tách đầu',C.length,chong],['12 chân trụ','-',truot],['13 thấy khựng','-',gop(rung)],['14 có phản lực',phan.length,phan.filter(q=>q.m<35).map(q=>[q.t,q.ten,Math.round(q.m)])],['15 ngã và dậy','-',dat15]]}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for tep in sys.argv[1:]:
        pg=b.new_page();pg.set_default_timeout(0);pg.on('pageerror',lambda e:print('LỖI',e));pg.goto((GOC/'index.html').as_uri()+'#render')
        r=pg.evaluate(JS,[Path(tep).read_text(encoding='utf8')]);dat=sum(not m[2] for m in r['muc']);print(f"\n{Path(tep).stem} ({r['giay']:.1f} giây video): đạt {dat}/{len(r['muc'])} mục")
        for ten,n,loi in r['muc']:print(f"  {'ĐẠT ' if not loi else 'CHƯA'} {ten:15} {'' if n in('-','bước') else str(n)+' lần, '}{len(loi)} lỗi  "+'; '.join(f"{q[0]:.2f}s {q[1]} {q[2]}" for q in loi[:14]))
        pg.close()
    b.close()
