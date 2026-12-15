# dai_khung.py phim.json ten t0 t1 n : 16 khung đều + 1 ảnh chồng (onion) cho thấy đường côn
import sys,io,base64
from pathlib import Path
from PIL import Image,ImageDraw,ImageChops
from playwright.sync_api import sync_playwright
f,ten,t0,t1,n=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]),int(sys.argv[5])
ts=[round(t0+(t1-t0)*i/(n-1),3) for i in range(n)]
JS='''([t,ts])=>{const w=new World(parseScript(t)),o=[];buildVignette?.();let f=0;while(!w.done&&f<9000&&ts.length){w.tick();f++;if(w.t<ts[0]-.5)continue;render(w,1);if(w.t>=ts[0]-1e-6){ts.shift();o.push(mainCtx.canvas.toDataURL('image/jpeg',.85))}}return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    r=g.evaluate(JS,[open(f,encoding='utf8').read(),ts])
I=[Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB') for d in r]
W,H=360,640;sh=Image.new('RGB',(W*8,H*((len(I)+7)//8)))
for i,z in enumerate(I):
    z=z.resize((W,H));ImageDraw.Draw(z).text((6,6),f'{ts[i]:.2f}',fill='yellow');sh.paste(z,(i%8*W,i//8*H))
sh.save(f'out/phong-phim/{ten}_day.jpg',quality=88)
o=I[0]
for z in I[1:]:o=ImageChops.lighter(o,z)
o.resize((540,960)).save(f'out/phong-phim/{ten}_chong.jpg',quality=88)
