# Đo giật: khớp nào đổi vận tốc đột ngột giữa hai bước (gia tốc lớn), không tính quanh điểm chạm và lúc khựng.
#   python -X utf8 tools/film/do_giat.py films/a.json [films/b.json ...]     in số lần giật mỗi giây và 12 chỗ nặng nhất
import sys,os
from pathlib import Path
from playwright.sync_api import sync_playwright
K=['pelvis','neck','head','handF','handB','elbowF','elbowB','footF','footB','kneeF','kneeB']
JS='''([t,K])=>{const w=new World(parseScript(t)),C=w.sc.flow.contacts.map(c=>c.t),P=w.actors.map(()=>null),o=[];let f=0,n=0;
while(!w.done&&f<12000){const t0=w.t;w.tick();f++;const dt=w.t-t0;if(dt<1e-4){P.fill(null);continue}n++;const gan=C.some(c=>Math.abs(c-w.t)<.07);
 w.actors.forEach((a,i)=>{const p=a.J.pelvis,q=K.map(k=>[a.J[k].x-p.x,a.J[k].y-p.y]),v=q.map((x,j)=>P[i]&&P[i].q?[(x[0]-P[i].q[j][0])/dt,(x[1]-P[i].q[j][1])/dt]:null);
  if(P[i]&&P[i].v[0]&&v[0]&&!gan)K.forEach((k,j)=>{const g=Math.hypot(v[j][0]-P[i].v[j][0],v[j][1]-P[i].v[j][1])*dt;if(g>18)o.push([+w.t.toFixed(2),i,k,+g.toFixed(0)])});P[i]={q,v}})}
return {n,dur:w.t,o}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:
        r=g.evaluate(JS,[Path(f).read_text(encoding='utf8'),K]);o=r['o'];giay={}
        for t,i,k,v in o:giay.setdefault((round(t,1),i),[]).append((v,k))
        nang={k for k,L in giay.items() if max(L)[0]>40}
        print(f"{Path(f).stem}: nặng (quá 40 px) {len(nang)} chỗ = {len(nang)/r['dur']:.2f}/giây; {len(giay)} chỗ giật trong {r['dur']:.1f} giây = {len(giay)/r['dur']:.2f} chỗ/giây (khớp đổi vận tốc quá 18 px trong 1 bước, so với hông)")
        for (t,i),L in sorted(giay.items(),key=lambda x:-max(x[1])[0])[:None if os.environ.get('HET') else 12]:print(f"   {t:6.1f}s {'Xanh' if i==0 else 'Đỏ ':4} {max(L)[1]:7} {max(L)[0]:4} px  ({len(L)} khớp)")
