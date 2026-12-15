# Đo cách cầm song đao và độ liền mạch của vũ khí trên phim `flow`.
#   python -X utf8 tools/film/do_cam_dao.py films/phim.json [phim khác.json ...] [--moc]     --moc: in giờ từng chỗ lỗi
# tai thỏ: hai lưỡi gần song song, cùng chĩa lên, hai tay sát nhau. xuyên đầu: lưỡi cắt qua hình tròn đầu. cổ tay ngược: lưỡi lệch cẳng tay quá 100 độ.
# đổi kiểu cầm: số lần lưỡi lật từ thuận sang ngược (quá 130 độ) hay về (dưới 60 độ). nhanh: số khung vũ khí xoay quá 20 độ. giật: số khung vận tốc xoay đổi quá 14 độ.
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
sys.path.insert(0,str(Path(__file__).resolve().parent))
import nhe
GOC=Path(__file__).resolve().parents[2]
JS='''t=>{const w=new World(parseScript(t)),R={dai:0,khung:0,tai:[],dau:[],co:[],doi:[],ducon:[],vt:{}},D=180/Math.PI,wr=x=>Math.atan2(Math.sin(x),Math.cos(x));let n=0,cu={},st=-1;
const seg=(p,a,b)=>{const dx=b.x-a.x,dy=b.y-a.y,u=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(dx*dx+dy*dy||1)));return Math.hypot(a.x+dx*u-p.x,a.y+dy*u-p.y)};
while(!w.done&&n++<12000){w.tick();if(w.step===st)continue;st=w.step;R.khung++;const t=+((w.step-1)*DT).toFixed(2);
 for(const a of w.actors){const G=weaponGeom(a),B=offGeom(a),L=[];if(G&&!a._lost?.F)L.push(['F',G]);if(B&&!a._lost?.B)L.push(['B',B]);
  for(const [h,g] of L){const k=a.id+h,an=Math.atan2(g.dir.y,g.dir.x),c=cu[k]||(cu[k]={}),v=c.a==null?0:wr(an-c.a)*D,V=R.vt[k]||(R.vt[k]={v:[],j:[]});V.v.push([t,v]);if(c.v!=null)V.j.push([t,v-c.v]);c.v=v;c.a=an;
   if(!B&&a.id!=='b')continue;if(!w.sc.flow.dual?.includes(a.id)&&!w.sc.flow.motdao?.includes(a.id))continue;
   const E=a.J['elbow'+h],H=a.J['hand'+h],d=Math.abs(wr(an-Math.atan2(H.y-E.y,H.x-E.x)))*D;if(d>100)R.co.push(t);const m=c.ng?d>60:d>130;if(c.ng!=null&&m!==c.ng)R.doi.push(t);c.ng=m;
   if(seg(a.J.head,g.at(-24),g.at(g.D.seg.to+28))<40)R.dau.push(t);}
  if(B&&L.length===2){const x=Math.abs(wr(Math.atan2(G.dir.y,G.dir.x)-Math.atan2(B.dir.y,B.dir.x)))*D;if(x<35&&G.dir.y<-.35&&B.dir.y<-.35&&Math.hypot(G.grip.x-B.grip.x,G.grip.y-B.grip.y)<130)R.tai.push(t)}}}
R.dai=w.t;return R}'''
def gop(L):
    o=[]
    for t in L:
        if o and t-o[-1][1]<.06:o[-1][1]=t
        else:o.append([t,t])
    return ' '.join(f'{a:.2f}' if a==b else f'{a:.2f}-{b:.2f}' for a,b in o)
F=[x for x in sys.argv[1:] if x[:2]!='--']
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((GOC/'index.html').as_uri()+'#render')
    for f in F:
        R=g.evaluate(JS,Path(f).read_text(encoding='utf8'));K=R['khung'];print(f"{Path(f).name}: {R['dai']:.1f} giây, {K} bước")
        for k,t in (('tai','tai thỏ'),('dau','xuyên đầu'),('co','cổ tay ngược')):
            L=sorted(set(R[k]));print(f"  {t:14}{len(L):5} khung {100*len(L)/K:5.1f}%",gop(L) if '--moc' in sys.argv else '')
        print(f"  đổi kiểu cầm  {len(R['doi']):5} lần",gop(R['doi']) if '--moc' in sys.argv else '')
        for k,V in R['vt'].items():
            v=[(abs(x),t) for t,x in V['v']];j=[(abs(x),t) for t,x in V['j']];s=sorted(x for x,_ in v)
            print(f"  xoay {k}: nhanh {sum(x>20 for x,_ in v):4}  giật {sum(x>14 for x,_ in j):4}  p95 {s[int(len(s)*.95)]:.0f}  lớn nhất {s[-1]:.0f} độ/khung",gop([t for x,t in j if x>14]) if '--moc' in sys.argv else '')
