"""Bảng hình thư viện đòn: mỗi đòn một hàng sáu khung, nền sáng, kèm tên.
python -X utf8 tools/film/bang_don.py docs/guides/thu-vien-don"""
import sys,io,base64,json
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parents[2]/'films'/'soan'))
import kho_don as K
JS='''([t,ts])=>{const w=new World(parseScript(t)),o=[];buildVignette?.();let n=0;while(!w.done&&n++<3000&&ts.length){w.tick();if(w.t>=ts[0]-1e-6){render(w,1);ts.shift();o.push(mainCtx.canvas.toDataURL('image/jpeg',.9))}}return o}'''
W,H,N=250,300,6;F=ImageFont.truetype('arial.ttf',20);ten=list(K.DON);R=[]
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for t in ten:
        J=K.ghep([t],canh='vodang',vat=[]);d=K.DON[t][3]-K.DON[t][2];C=sorted({round(c['t'],2) for c in J['flow']['contacts']});moc=[round(d*(i+.5)/N,3) for i in range(N)]
        for c in C:                                        # kéo khung gần nhất về đúng lúc chạm
            i=min(range(N),key=lambda i:abs(moc[i]-c))
            if abs(moc[i]-c)<d/N/2:moc[i]=c+.017
        s=Image.new('RGB',(W*N,H+30),'#1b1f27');ImageDraw.Draw(s).text((8,3),f"{t}   {d:.2f} giây   {K.DON[t][7]}",fill='white',font=F)
        for i,u in enumerate(g.evaluate(JS,[json.dumps(J),sorted(moc)])):
            z=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB');w_,h_=z.size;s.paste(z.crop((0,int(h_*.03),w_,int(h_*.03+w_*H/W))).resize((W,H)),(i*W,30))
        R.append(s)
for k in range(0,len(R),8):
    L=R[k:k+8];o=Image.new('RGB',(W*N,(H+30)*len(L)))
    for i,s in enumerate(L):o.paste(s,(0,i*(H+30)))
    o.save(f'{sys.argv[1]}-{k//8+1}.jpg',quality=80);print(f'{sys.argv[1]}-{k//8+1}.jpg')
