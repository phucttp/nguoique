# Chấm phim `flow` theo docs/guides/TIEU_CHI_FLOW.md. python -X utf8 tools/film/cham_tieu_chi.py films/a.json [films/b.json]
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS=r'''([txt])=>{
const w=new World(parseScript(txt)),C=w.sc.flow.contacts||[],D=(p,q)=>Math.hypot(p.x-q.x,p.y-q.y),K=['pelvis','head','handF','handB','kneeF','kneeB','footF','footB'];
const H={a:[],b:[]},cham=[],vuon=[],giat=[],khung=[],P={},V={};let f=0,tay=0,yen=0,y0=0,dai=[];
while(!w.done&&f<4000){const s=w.step;w.tick();f++;const c=w.cam,g=w.sc.ground;
 for(const a of w.actors)for(const k of ['head','pelvis','handF','handB','footF','footB']){const p=a.J[k],x=540+(p.x-c.fx)*c.zoom,y=g+(p.y-g-(c.fy||0))*c.zoom,r=k==='head'?42*c.zoom:8,d=Math.max(r-x,x+r-1080,r-y);if(d>20)khung.push([w.t,a.id+' '+k,Math.round(d)])}
 if(w.step===s)continue;let dong=0;
 for(const a of w.actors){const J=a.J;H[a.id].push({t:w.t,h:g-J.pelvis.y,y:-a.yOff});
  for(const k of K){const p=J[k],l=P[a.id+k];if(l){const v=[p.x-l.x,p.y-l.y],q=V[a.id+k];dong=Math.max(dong,Math.hypot(...v));if(q){const d=Math.hypot(v[0]-q[0],v[1]-q[1]);if(d>110)giat.push([w.t,a.id+' '+k,Math.round(d)])}V[a.id+k]=v}P[a.id+k]={...p}}
  const G=weaponGeom(a);if(G.D.twoHand&&!a._free){const h=J.handB,d=Math.abs((h.x-G.grip.x)*G.dir.y-(h.y-G.grip.y)*G.dir.x);if(d>6)tay++}}
 if(dong<3&&w.t>(w.sc.flow.intro?.go?.[0]||0))yen++;else{if(yen*DT>.12)dai.push([w.t,'',+(yen*DT).toFixed(2)]);yen=0}
 for(const c of C)if(Math.abs(w.t-c.t)<DT*.51){const a=w.byId[c.by],b=w.actors.find(x=>x!==a),part=c.part||'vk',p=c.part?a.J[part]:weaponGeom(a).at(c.s);let q=b.J[c.to];
  if(c.to==='weapon'){const G=weaponGeom(b);q=G.at(clamp((p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,G.D.seg.from,G.D.seg.to))}
  const d=Math.round(D(p,q)),ten=c.by+' '+part+'>'+c.to;if(d>(c.short?55:25))cham.push([c.t,ten,d]);
  const foot=/foot/.test(part),m=foot?part:c.part?part:'handF',u=foot?D(a.J[m],a.J.pelvis)/(DIM.thigh+DIM.shin):D(a.J[m],a.J['shoulder'+m.slice(-1)])/(DIM.upper+DIM.fore);
  if(!c.step&&u<(foot?.88:!c.part&&weaponGeom(a).D.twoHand?.65:.85))vuon.push([c.t,ten,Math.round(u*100)+'%'])}}
const gan=(id,t0,t1)=>H[id].filter(q=>q.t>=t0&&q.t<=t1),thap=L=>Math.min(...L.map(q=>q.h)),cao=L=>Math.max(...L.map(q=>q.h)),do_=[],nhun=[],dap=[];
let nd=0;for(const c of C)if(c.to==='weapon'){const o=c.by==='a'?'b':'a',L=gan(o,c.t-.001,c.t+.15);if(!L.length||L.some(q=>q.y>6))continue;nd++;const h=thap(L);if(h>140)do_.push([c.t,o+' đỡ',Math.round(h)])}
let nn=0,nl=0;for(const id of ['a','b']){const L=H[id];for(let i=1;i<L.length;i++){
 if(L[i-1].y<=6&&L[i].y>6){const t=L[i].t,top=Math.max(...gan(id,t,t+.3).map(q=>q.y)),nem=C.some(c=>c.by!==id&&Math.abs(c.t-t)<.2);if(top>35&&!nem){nn++;const T=gan(id,t-.2,t);const g=1-thap(T)/Math.max(cao(gan(id,t-.3,t)),190);if(g<.15)nhun.push([t,id,Math.round(g*100)+'%'])}}
 if(L[i-1].y>6&&L[i].y<=6){const t=L[i].t;if(Math.max(...gan(id,t-.4,t).map(q=>q.y))>60){nl++;const h=thap(gan(id,t,t+.15));if(h>125)dap.push([t,id,Math.round(h)])}}}}
const gop=L=>{const o=[];for(const q of L){const p=o.find(r=>r[1]===q[1]&&q[0]-r[3]<.2);if(p){p[3]=q[0];p[2]=Math.max(p[2],q[2])}else o.push([q[0],q[1],q[2],q[0]])}return o.map(q=>q.slice(0,3))};
return {giay:f/60,muc:[['1 chạm thật',C.length,cham],['2 vươn hết',C.length,vuon],['3 đỡ cả thân',nd,do_],['4 tay bám côn','bước',tay?[[0,'rời côn',tay]]:[]],['5 nhún lấy đà',nn,nhun],['6 đáp nặng',nl,dap],['7 đứng hình','-',dai],['8 giật khớp','-',gop(giat)],['9 trong khung','-',gop(khung)]]}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for tep in sys.argv[1:]:
        pg=b.new_page();pg.set_default_timeout(0);pg.on('pageerror',lambda e:print('LỖI',e));pg.goto((GOC/'index.html').as_uri()+'#render')
        r=pg.evaluate(JS,[Path(tep).read_text(encoding='utf8')]);dat=sum(not m[2] for m in r['muc']);print(f"\n{Path(tep).stem} ({r['giay']:.1f} giây video): đạt {dat}/9 mục")
        for ten,n,loi in r['muc']:print(f"  {'ĐẠT ' if not loi else 'CHƯA'} {ten:15} {'' if n in('-','bước') else str(n)+' lần, '}{len(loi)} lỗi  "+'; '.join(f"{q[0]:.2f}s {q[1]} {q[2]}" for q in loi[:14]))
        pg.close()
    b.close()
