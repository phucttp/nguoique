# Tìm chỗ chớp sáng: khung nào cả hình sáng vọt lên rồi tắt trong vài khung.
#   python -X utf8 tools/film/do_chop.py films/phim.json [...]
# vọt: độ sáng trung bình (0-255) tăng quá 10 so với trung vị 12 khung quanh đó. trắng: phần điểm ảnh gần trắng của cả khung tăng quá 4%.
import sys
from pathlib import Path
from statistics import median
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS='''t=>{const w=new World(parseScript(t)),c=document.createElement('canvas'),R=[];c.width=54;c.height=96;const g=c.getContext('2d',{willReadFrequently:true});
while(!w.done&&R.length<12000){w.tick();render(w,1);g.drawImage(mainCtx.canvas,0,0,54,96);const d=g.getImageData(0,0,54,96).data;let s=0,n=0;for(let i=0;i<d.length;i+=4){const l=.3*d[i]+.59*d[i+1]+.11*d[i+2];s+=l;if(l>215)n++}R.push([s/5184,n/51.84])}return R}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for f in sys.argv[1:]:
        g=b.new_page();g.goto((GOC/'index.html').as_uri()+'#render');R=g.evaluate(JS,Path(f).read_text(encoding='utf8'));L=[];cu=-99
        for i,(s,n) in enumerate(R):
            q=R[max(0,i-12):i]+R[i+1:i+13];a,bb=s-median(x[0] for x in q),n-median(x[1] for x in q)
            if a>10 or bb>4:
                if i-cu>8:L.append([i/60,a,bb])
                else:L[-1][1]=max(a,L[-1][1]);L[-1][2]=max(bb,L[-1][2])
                cu=i
        print(f'{Path(f).name}: {len(L)} chỗ chớp, {len(R)/60:.1f} giây video');print('\n'.join(f'  {t:6.2f}s  vọt {a:5.1f}  trắng {bb:5.1f}%' for t,a,bb in L));g.close()
