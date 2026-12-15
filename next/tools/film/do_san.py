"""do_san.py phim.json: khớp nào chìm dưới mặt sàn quá 12 px, lúc nào, sâu bao nhiêu (DC-61)."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''t=>{const w=new World(parseScript(t)),o=[];let f=0;while(!w.done&&f<9000){w.tick();f++;for(const a of w.actors){const J=a.J;let m=-1e9,k0='';for(const k of ['head','neck','pelvis','handF','handB','kneeF','kneeB','footF','footB'])if(J[k]&&J[k].y-a.ground>m){m=J[k].y-a.ground;k0=k}if(m>12)o.push([a.id,w.t,Math.round(m),k0])}}return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    R=g.evaluate(JS,open(sys.argv[1],encoding='utf8').read())
for n in 'ab':
    L=[r for r in R if r[0]==n];G=[]
    for r in L:
        if G and r[1]-G[-1][-1][1]<.06:G[-1].append(r)
        else:G.append([r])
    for q in G:
        m=max(q,key=lambda r:r[2]);print(n,f'{q[0][1]:.2f}-{q[-1][1]:.2f}',len(q),'khung, sâu',m[2],m[3])
print(f'{len(R)} khung có khớp chìm sàn')
