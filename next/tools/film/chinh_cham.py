# Canh cho vũ khí gặp nhau khít ở mọi điểm chạm: chạy phim, đo khe hở, dời người đánh, xoay vũ khí, nâng hạ tay chân quanh lúc chạm, lặp lại.
#   python -X utf8 tools/film/chinh_cham.py films/soan/phim.py films/phim.json [số vòng]
# Ghi films/soan/<phim>_chinh.json = {"a":[[giờ,dx,dy,{khóa:lượng}],...],"b":[...]}. Kịch bản đọc tệp này rồi gọi nhay.keo(). Người đang đứng đất chỉ dời ngang.
import sys,json,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2];kb,ra=Path(sys.argv[1]),Path(sys.argv[2]);VONG=int(sys.argv[3]) if len(sys.argv)>3 else 5
tep=kb.with_name(kb.stem+'_chinh.json');MAX=150;XOAY=.75
JS='''t=>{const w=new World(parseScript(t));let n=0;while(!w.done&&n++<8000)w.tick();return (w.flowLog||[]).map((q,i)=>({...q}))}'''
def dung(): subprocess.run([sys.executable,'-X','utf8',str(kb),str(ra)],check=True)
J={'a':{},'b':{}}
if tep.exists(): tep.unlink()
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((GOC/'index.html').as_uri()+'#render')
    for v in range(VONG+1):
        dung();P=json.loads(ra.read_text(encoding='utf8'));C=P['flow']['contacts'];L=g.evaluate(JS,json.dumps(P))
        print('vòng',v,' '.join(f"{q['t']:.2f}:{q['gap']}" for q in L))
        if v==VONG: break
        xong=set()
        for q in L:
            c=next(c for c in C if abs(c['t']-q['t'])<.005 and id(c) not in xong);xong.add(id(c))
            doi=c.get('hand')=='B' and any(d is not c and abs(d['t']-c['t'])<.005 for d in C)      # hai đao cùng lúc thì người dời theo đao trước, đao sau chỉ tự xoay
            o=J[c['by']].setdefault(round(c['t'],4),[0,0,{}])
            m=o[2];dx,dy=q['dx'],q['dy'];B=c.get('hand')=='B';part=c.get('part')
            them=lambda k,d,gh:m.__setitem__(k,round(max(-gh,min(gh,m.get(k,0)+d)),3))
            if not part:                                        # vũ khí: xoay quanh bàn tay để hết lệch dọc, phần xoay không nổi thì nâng hạ tay
                dai=(q['lx']**2+q['ly']**2)**.5 or 1
                if abs(q['lx'])>.45*dai:
                    d=max(-.3,min(.3,.7*dy/q['lx']));k='v' if B else 'w';cu=m.get(k,0)
                    if doi:them(k,d*q['f'],XOAY);continue
                    them(k,d*q['f'],XOAY);d=(m[k]-cu)*q['f'];dx+=d*q['ly'];dy-=d*q['lx']
                if abs(dy)>12:them('hB' if B else 'hF',.5*dy,75)
            elif part[:4] in('hand','elbo'):them('h'+part[-1],.8*dy,75)
            elif part[:4] in('foot','knee'):them('f'+part[-1],-.8*dy,130)
            o[0]=max(-MAX,min(MAX,o[0]+.8*dx));o[1]=max(-MAX,min(MAX,o[1]-.5*dy))
        tep.write_text(json.dumps({n:[[t,round(x,1),round(y,1),m] for t,(x,y,m) in sorted(D.items())] for n,D in J.items()}),encoding='utf8')
    b.close()
