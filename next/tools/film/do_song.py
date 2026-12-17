"""Đo độ sống của chuyển động: bao nhiêu phần thời gian tay và thân gần như đứng yên so với vai, hông (người còn đứng trên đất).
python -X utf8 tools/film/do_song.py films/la_han_quyen.json [phim khác...]
tay trước, tay sau: % bước bàn tay dời dưới 1 px so với vai. thân: % bước hông, vai, đầu đều dời dưới 0,7 px. lặng: quãng dài nhất cả người đứng yên, giây."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''t=>{const w=new World(parseScript(t)),P=[null,null],R=[0,1].map(()=>({n:0,F:0,B:0,T:0,q:0,max:0,at:0,giat:0,v:[0,0]}));let f=0;
while(!w.done&&f<12000){const t0=w.t;w.tick();f++;if(w.t-t0<1e-4)continue;w.actors.forEach((a,i)=>{const J=a.J,s=J.shoulderF,p=J.pelvis,h=J.head||J.neck,
 o={F:[J.handF.x-s.x,J.handF.y-s.y],B:[J.handB.x-J.shoulderB.x,J.handB.y-J.shoulderB.y],T:[p.y,J.neck.x-p.x,h.x-p.x]},q=P[i],r=R[i];
 if(q&&p.y<a.ground-95){r.n++;const d=k=>Math.hypot(o[k][0]-q[k][0],o[k][1]-q[k][1]),F=d('F'),B=d('B'),T=Math.max(...o.T.map((v,j)=>Math.abs(v-q.T[j])));
  if(F<1)r.F++;if(B<1)r.B++;if(T<.7)r.T++;if(Math.abs(F-r.v[0])>60||Math.abs(B-r.v[1])>60)r.giat++;r.v=[F,B];
  if(F<1&&B<1&&T<.7){r.q+=w.t-t0;if(r.q>r.max){r.max=r.q;r.at=w.t}}else r.q=0}else if(r)r.q=0;P[i]=o})}return R}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:
        print(f)
        for ten,r in zip(('Xanh','Đỏ'),g.evaluate(JS,Path(f).read_text(encoding='utf8'))):
            n=max(1,r['n']);print(f"  {ten:5} tay trước {100*r['F']/n:3.0f}%  tay sau {100*r['B']/n:3.0f}%  thân {100*r['T']/n:3.0f}%  lặng {r['max']:.2f} giây (tới {r['at']:.2f})  giật tay {r['giat']} bước")
