# Chụp khung dọc 9:16 đầy đủ như người xem thấy, ghép thành lưới ra_1.jpg, ra_2.jpg... Soi cái này TRƯỚC, khung cắt quanh người che mất lỗi góc máy (DC-82).
#   python -X utf8 tools/film/chup_khung.py films/a.json out/khung/a 0 25 .25 8 4     (từ giây, tới giây, bước, số cột, số hàng)
import sys,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
f,ra=sys.argv[1:3];t0,t1,b=map(float,sys.argv[3:6]);c,h=map(int,sys.argv[6:8])
JS='''([t,ts])=>{const w=new World(parseScript(t)),o=[];buildVignette?.();let f=0;while(!w.done&&f<12000&&ts.length){w.tick();f++;if(w.t<ts[0]-.3)continue;render(w,1);if(w.t>=ts[0]-1e-6){ts.shift();o.push(mainCtx.canvas.toDataURL('image/jpeg',.85))}}return o}'''
ts=[round(t0+b*i,3) for i in range(int((t1-t0)/b)+1)]
with sync_playwright() as p:
    B=p.chromium.launch(channel='msedge',headless=True);g=B.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    I=g.evaluate(JS,[open(f,encoding='utf8').read(),ts])
W,H=270,480;n=c*h
for k in range(0,len(I),n):
    s=Image.new('RGB',(W*c,H*h))
    for i,d in enumerate(I[k:k+n]):
        z=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W,H));ImageDraw.Draw(z).text((6,5),f'{ts[k+i]:.2f}s',fill='yellow',font_size=20);s.paste(z,(i%c*W,i//c*H))
    s.save(f'{ra}_{k//n+1}.jpg',quality=88)
