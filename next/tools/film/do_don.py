"""Đo độ đơ: cả người đứng sững bao nhiêu, và các phần thân có dừng cùng lúc không. python -X utf8 tools/film/do_don.py films/a.json [films/b.json ...]
sững: % bước mà tay, đầu, hông, thân đều dời dưới 1,5 px (tính so với hông, hông tính theo sàn). cùng dừng: mỗi lần một tay giảm tốc về đáy, có bao nhiêu % lần tay kia, đầu và thân cũng tới đáy trong vòng 1 bước. Càng thấp càng mềm.
giật: số lần một khớp đổi vận tốc quá 60 px trong một bước, mỗi 10 giây. chờ: những quãng từ 0,25 giây trở lên mà một người đứng sững."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import nhe  # noqa: F401
JS=r'''t=>{const w=new World(parseScript(t)),R=w.actors.map(()=>({n:0,s:0,g:0,dung:0,cung:0,run:0,cho:[],V:[]})),P=[],L=[];let f=0;
while(!w.done&&f++<12000){const s0=w.step;w.tick();if(w.step===s0)continue;w.actors.forEach((a,i)=>{const J=a.J,p=J.pelvis,h=J.head,n=J.neck,
 o={p:[p.x,p.y],n:[n.x-p.x,n.y-p.y],h:[h.x-n.x,h.y-n.y],F:[J.handF.x-n.x,J.handF.y-n.y],B:[J.handB.x-n.x,J.handB.y-n.y]},q=P[i],r=R[i];
 if(q){r.n++;const v={};for(const k in o)v[k]=[o[k][0]-q[k][0],o[k][1]-q[k][1]];const m={};for(const k in v)m[k]=Math.hypot(...v[k]);
  if(L[i])for(const k of ['p','F','B','h'])if(Math.hypot(v[k][0]-L[i][k][0],v[k][1]-L[i][k][1])>60)r.g++;L[i]=v;
  const im=Object.values(m).every(x=>x<1.5);if(im){r.s++;r.run++}else{if(r.run>=15)r.cho.push([+(w.t-r.run/60).toFixed(1),+(r.run/60).toFixed(2)]);r.run=0}
  r.V.push(m)}P[i]=o})}
return R.map(r=>{const V=r.V,day=(k,i)=>V[i-1]&&V[i+1]&&V[i][k]<=V[i-1][k]&&V[i][k]<V[i+1][k]&&V[i][k]<4;let d=0,c=0;
 for(let i=2;i<V.length-2;i++)if(day('F',i)){d++;const g=k=>[-1,0,1].some(j=>day(k,i+j));c+=(g('B')+g('h')+g('n'))/3}
 return {sung:100*r.s/r.n,cung:100*c/(d||1),giat:r.g*600/r.n,cho:r.cho}})}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LOI',e));g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:
        for ai,r in zip(('Xanh','Đỏ  '),g.evaluate(JS,Path(f).read_text(encoding='utf8'))):
            print(f"{Path(f).stem:16} {ai} sững {r['sung']:5.1f}%  cùng dừng {r['cung']:5.1f}%  giật {r['giat']:5.1f}/10s  chờ {len(r['cho'])}: "+' '.join(f'{a}({d})' for a,d in r['cho'][:12]))
