# Dải khung phóng to quanh hai người, cách 0,05 giây, tắt hiệu ứng để soi dáng. In thêm hướng mặt.
#   python -X utf8 tools/film/chup_dai.py films/a.json out/khung/a ten:t0:t1 [ten2:t0:t1]
import sys,io,base64,json
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
f,ra=sys.argv[1:3]
d=json.load(open(f,encoding='utf8'))
for k in (d,d.get('flow',{})): k.pop('phep',None)
T=json.dumps(d)
JS='''([t,ts])=>{const w=new World(parseScript(t)),o=[];buildVignette?.();let f=0;while(!w.done&&f<12000&&ts.length){w.tick();f++;if(w.t<ts[0]-.3)continue;render(w,1);if(w.t>=ts[0]-1e-6){ts.shift();const a=w.actors.a||w.a||Object.values(w.actors)[0];o.push([mainCtx.canvas.toDataURL('image/jpeg',.9),a.fx,a.ngoai,a.J&&Math.atan2(a.J.head.y-a.J.neck.y,a.J.head.x-a.J.neck.x)*57.3+90])}}return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for q in sys.argv[3:]:
        ten,t0,t1=q.split(':');t0,t1=float(t0),float(t1);ts=[round(t0+.05*i,3) for i in range(int((t1-t0)/.05)+1)]
        R=g.evaluate(JS,[T,ts]);W=360;n=6;s=Image.new('RGB',(W*n,W*((len(R)+n-1)//n)))
        for i,r in enumerate(R):
            z=Image.open(io.BytesIO(base64.b64decode(r[0].split(',')[1]))).convert('RGB');w,h=z.size
            z=z.crop((0,int(h*.22),w,int(h*.22+w))).resize((W,W));ImageDraw.Draw(z).text((6,5),f'#{i+1}  {ts[i]:.2f}s',fill='yellow',font_size=22)
            s.paste(z,(i%n*W,i//n*W));print(ten,i+1,ts[i],[None if v is None else round(v,2) for v in r[1:]])
        s.save(f'{ra}_{ten}.jpg',quality=90)
