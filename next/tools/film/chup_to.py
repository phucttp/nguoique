# Chụp vài khung độ phân giải đầy đủ, cắt vùng giữa (bỏ trời, bỏ 1/4 dưới), ghép ngang để soi chi tiết hiệu ứng.
#   python -X utf8 tools/film/chup_to.py films/a.json ra.jpg 2.5 4.2 5.8      (giây cần chụp, thêm --du để lấy đủ khung 9:16)
import sys,io,base64
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
du='--du' in sys.argv;A=[a for a in sys.argv[1:] if a!='--du'];f,ra=A[:2];ts=sorted(map(float,A[2:]))
JS='''([t,ts])=>{const w=new World(parseScript(t)),o=[];buildVignette?.();let f=0;while(!w.done&&f<12000&&ts.length){w.tick();f++;if(w.t<ts[0]-.3)continue;render(w,1);if(w.t>=ts[0]-1e-6){ts.shift();o.push(mainCtx.canvas.toDataURL('image/jpeg',.9))}}return o}'''
with sync_playwright() as p:
    B=p.chromium.launch(channel='msedge',headless=True);g=B.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    I=g.evaluate(JS,[open(f,encoding='utf8').read(),list(ts)])
C=[Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').crop((0,0,1080,1920) if du else (0,640,1080,1500)) for d in I]
s=Image.new('RGB',(540*len(C),960 if du else 430))
for i,z in enumerate(C):
    z=z.resize((540,s.height));ImageDraw.Draw(z).text((8,6),f'{ts[i]:.2f}s',fill='yellow',font_size=24);s.paste(z,(i*540,0))
s.save(ra,quality=90)
