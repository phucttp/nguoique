# Đo máy quay: giật lớn nhất mỗi khung (px) và số khung có người lọt ra ngoài hình.
#   python -X utf8 tools/film/do_may.py films/a.json [films/b.json]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''t=>{const w=new World(parseScript(t)),o=[];let f=0,p=null,mx=0,tm=0,g5=0,out=0,n=0,at=[];while(!w.done&&f<9000){const s0=w.step;w.tick();f++;const c=w.cam;if(w.step!==s0){const d=p?c.fx-p.fx:0,a=p?Math.abs(d-p.d):0;if(a>5&&f>5)g5++;if(a>mx&&f>5){mx=a;tm=w.t}p={fx:c.fx,d}}
const V=Orbit.view(w);n++;let bad=false;if(w.t>6||w.sc.duration<10)for(const a of w.actors)for(const k of ['head','pelvis','handF','footF','footB']){const j=a.J[k],q=V.at(j.x,V.g-j.y,0),x=W/2+(q.x-c.fx)*c.zoom+c.x,y=V.g+(q.y-V.g)*c.zoom+c.y;if(x<0||x>W||y<0||y>H)bad=true}if(bad){out++;at.push(w.t.toFixed(1))}}
return {khung:n,giatTren5px:g5,giatMax:mx.toFixed(1),luc:tm.toFixed(2),ngoaiKhung:out,at:[...new Set(at)].join(' ')}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:print(Path(f).stem,g.evaluate(JS,Path(f).read_text(encoding='utf8')),er)
