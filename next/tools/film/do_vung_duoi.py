# Đo phần khung bị chữ của YouTube Shorts che: 1/4 dưới khung dọc (từ 75% chiều cao). In % khung có bàn chân, hông, điểm chạm rơi vào đó và chỗ mặt sàn nằm trên hình.
#   python -X utf8 tools/film/do_vung_duoi.py films/a.json [films/b.json ...]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''t=>{const w=new World(parseScript(t)),C=w.sc.flow.contacts;let f=0,n=0,chan=0,hong=0,san=[],cham=0,nc=0,i=0;const Y=H*.75;
while(!w.done&&f<12000){w.tick();f++;const c=w.cam,V=Orbit.view(w);n++;const sy=j=>{const q=V.at(j.x,V.g-j.y,0);return V.g+(q.y-V.g)*c.zoom+c.y};
 let a=false,b=false;for(const p of w.actors){if(Math.max(sy(p.J.footF),sy(p.J.footB))>Y)a=true;if(sy(p.J.pelvis)>Y)b=true;san.push(sy({x:p.x,y:p.ground}))}if(a)chan++;if(b)hong++;
 while(i<C.length&&w.t>=C[i].t-1e-3){const k=C[i++],p=w.byId[k.by],j=p.J[k.part]||p.J.handF;nc++;if(sy(j)>Y)cham++}}
san.sort((x,y)=>x-y);return {n,chan:(100*chan/n).toFixed(0),hong:(100*hong/n).toFixed(0),cham:cham+'/'+nc,san:(100*san[san.length>>1]/H).toFixed(0)}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:
        r=g.evaluate(JS,Path(f).read_text(encoding='utf8'))
        print(f"{Path(f).stem}: chân ở 1/4 dưới {r['chan']}% khung, hông {r['hong']}%, điểm chạm {r['cham']}, mặt sàn ở {r['san']}% chiều cao (trung vị)")
