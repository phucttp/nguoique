# Canh điểm chạm theo chiêu: chỉ canh chiêu mới hay vừa sửa, mỗi khúc diễn trên phim mini của nó, các khúc chạy song song; chiêu không đổi giữ số đã canh.
#   python -X utf8 tools/film/chinh_cham_chieu.py films/soan/phim.py films/phim.json [số vòng=6] [--lai]
# Kịch bản phải ghi film['so'] = [{khoa, t0, t1, h}] (h: dấu vân tay nội dung chiêu, xem dao_dien.TranDau.nhip) và đọc tệp chỉnh bằng dao_dien.ap_chinh.
# Tệp films/soan/<phim>_chinh.json bản 2: {"v":2, "h":{khoa:h}, "a":[[khoa, giờ trong chiêu, dx, dy, {khóa: lượng}]...], "b":[...]}.
# Cách canh mỗi vòng y như chinh_cham.py: dời người đánh, xoay vũ khí quanh tay, nâng hạ tay chân quanh lúc chạm. --lai: canh lại hết.
import sys,json,subprocess,time
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parent))
from cat_phim import cat
GOC=Path(__file__).resolve().parents[2];MAX=150;XA=320;XOAY=.75;DAI=10;THO=8      # DAI: khúc dài nhất (giây), THO: số trình duyệt chạy cùng lúc
JS='''t=>{const w=new World(parseScript(t));let n=0;while(!w.done&&n++<8000)w.tick();return (w.flowLog||[]).map(q=>({...q}))}'''
_g=None
def _mo():                                       # mỗi tiến trình con mở một trình duyệt, giữ suốt các vòng
    global _g,_p
    _p=sync_playwright().start();b=_p.chromium.launch(channel='msedge',headless=True);_g=b.new_page();_g.on('pageerror',lambda e:print('LỖI',e));_g.goto((GOC/'index.html').as_uri()+'#render')
def _dien(M):return _g.evaluate(JS,M)

def canh(J,L,C):
    """Một vòng canh: L là khe hở đo được (giờ tuyệt đối), C là contacts của phim; cộng dồn vào J."""
    xong=set()
    for q in L:
        c=next((c for c in C if abs(c['t']-q['t'])<.006 and id(c) not in xong),None)
        if c is None:continue
        xong.add(id(c))
        hai=c.get('hand')=='B' and any(d is not c and abs(d['t']-c['t'])<.005 for d in C)      # hai đao cùng lúc: người dời theo đao trước, đao sau chỉ tự xoay
        o=J[c['by']].setdefault(round(c['t'],4),[0,0,{}])
        m=o[2];dx,dy=q['dx'],q['dy'];B=c.get('hand')=='B';part=c.get('part')
        them=lambda k,d,gh:m.__setitem__(k,round(max(-gh,min(gh,m.get(k,0)+d)),3))
        if not part:                                    # vũ khí: xoay quanh bàn tay để hết lệch dọc, phần xoay không nổi thì nâng hạ tay
            dai=(q['lx']**2+q['ly']**2)**.5 or 1
            if abs(q['lx'])>.45*dai:
                d=max(-.3,min(.3,.7*dy/q['lx']));k='v' if B else 'w';cu=m.get(k,0)
                if hai:them(k,d*q['f'],XOAY);continue
                them(k,d*q['f'],XOAY);d=(m[k]-cu)*q['f'];dx+=d*q['ly'];dy-=d*q['lx']
            if abs(dy)>12:them('hB' if B else 'hF',.5*dy,75)
        elif part[:4] in('hand','elbo'):them('h'+part[-1],.8*dy,75)
        elif part[:4] in('foot','knee'):them('f'+part[-1],-.8*dy,130)
        if c['by']=='a' and not part:                  # côn: Đỏ lùi ra cho vừa tầm côn (giữ cự ly), Xanh đứng yên; chỉ nâng hạ thì vẫn ở Xanh
            r=J['b'].setdefault(round(c['t'],4),[0,0,{}]);r[0]=max(-XA,min(XA,r[0]-.8*dx));o[1]=max(-MAX,min(MAX,o[1]-.5*dy));continue
        o[0]=max(-MAX,min(MAX,o[0]+.8*dx));o[1]=max(-MAX,min(MAX,o[1]-.5*dy))

def main():
    arg=[x for x in sys.argv[1:] if not x.startswith('--')];LAI='--lai' in sys.argv
    kb,ra=Path(arg[0]),Path(arg[1]);VONG=int(arg[2]) if len(arg)>2 else 6;tep=kb.with_name(kb.stem+'_chinh.json')
    def dung(): subprocess.run([sys.executable,'-X','utf8',str(kb),str(ra)],check=True)
    cu=json.loads(tep.read_text(encoding='utf8')) if tep.exists() and not LAI else {}
    if cu.get('v')!=2:cu={}
    H0=cu.get('h',{});bd=time.time()
    dung();SO=json.loads(ra.read_text(encoding='utf8')).get('so')
    if not SO:sys.exit('kịch bản chưa ghi film["so"], dùng chinh_cham.py')
    HS={s['khoa']:s['h'] for s in SO}
    doi=[s for s in SO if H0.get(s['khoa'])!=s['h']]
    giu={n:[e for e in cu.get(n,[]) if H0.get(e[0])==HS.get(e[0])] for n in 'ab'}      # số cũ của chiêu không đổi
    print(f'{len(doi)}/{len(SO)} chiêu cần canh:',' '.join(s['khoa'] for s in doi) or 'không',flush=True)
    def ghi(J):
        """J: {người: {giờ tuyệt đối: [dx,dy,{..}]}} của các chiêu đang canh → tệp bản 2 (giờ trong chiêu), gộp với số giữ lại."""
        o={'v':2,'h':HS,'a':[],'b':[]}
        for n in 'ab':
            o[n]=list(giu[n])
            for t,(x,y,m) in sorted(J[n].items()):
                s=min(SO,key=lambda s:0 if s['t0']<=t<=s['t1'] else min(abs(t-s['t0']),abs(t-s['t1'])))
                o[n].append([s['khoa'],round(t-s['t0'],4),round(x,1),round(y,1),m])
        tep.write_text(json.dumps(o,ensure_ascii=False),encoding='utf8')
    J={'a':{},'b':{}};ghi(J)
    if not doi:print('không chiêu nào đổi, giữ số cũ');return
    KH=[]                                               # gộp chiêu cần canh liền nhau thành khúc, dài nhất DAI giây
    for s in sorted(doi,key=lambda s:s['t0']):
        if KH and s['t0']-KH[-1][1]<.8 and s['t1']-KH[-1][0]<DAI:KH[-1][1]=s['t1']
        else:KH.append([s['t0'],s['t1']])
    print(len(KH),'khúc, chạy song song',min(THO,len(KH)),'trình duyệt',flush=True)
    with ProcessPoolExecutor(min(THO,len(KH)),initializer=_mo) as X:
        for v in range(VONG+1):
            dung();P=json.loads(ra.read_text(encoding='utf8'));L=[]
            MM=[cat(P,t0,t1) for t0,t1 in KH]
            for (t0,t1),M,R in zip(KH,MM,X.map(_dien,[json.dumps(M) for M in MM])):
                o=M['flow']['cat'];L+=[dict(q,t=round(q['t']+o,4)) for q in R if t0-.02<=q['t']+o<=t1+.02]
            print('vòng',v,f'({time.time()-bd:.0f}s)',' '.join(f"{q['t']:.2f}:{q['gap']}" for q in L),flush=True)
            if v==VONG:break
            canh(J,L,P['flow']['contacts']);ghi(J)
    print(f'xong {time.time()-bd:.0f} giây')

if __name__=='__main__':main()
