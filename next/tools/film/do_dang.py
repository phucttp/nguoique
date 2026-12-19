"""Soi hình thể: người có bị méo, co cục hay lưng cứng không (DC-100). python -X utf8 tools/film/do_dang.py films/a.json [films/b.json ...]
co cục: hai khớp xa nhau nhất của thân và chân cách dưới 275 px (đứng chừng 450, quỳ chừng 310) từ 3 bước liền. lưng thẳng: % bước độ cong dưới .08. lệch lưng: hai người chênh nhau quá 25 điểm % là một bên cứng hơn.
cờ kẹt: nhin, duoi, goi của cú đá xoay còn bật quá 1 giây liền, lưng thành que và gối sau gập ngược."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
import nhe  # noqa: F401
JS=r'''t=>{const w=new World(parseScript(t)),R=w.actors.map(()=>[]);let g=0;while(!w.done&&g++<12000){const s=w.step;w.tick();if(w.step===s)continue;w.actors.forEach((a,i)=>{const J=a.J,h=J.head;
 R[i].push([w.t,Math.max(...['head','neck','pelvis','kneeF','kneeB','footF','footB'].flatMap((p,i,L)=>L.slice(i+1).map(q=>Math.hypot(J[p].x-J[q].x,J[p].y-J[q].y)))),a.spine||0,Math.max(a._duoi||0,a._goi||0),a.yOff,Math.abs(a.fx)])})}return R}'''
def khoi(L,dk,n):
    ra=[];d=None
    for q in L+[None]:
        if q and dk(q):d=d or [q[0],q[0],q[1]];d[1]=q[0];d[2]=min(d[2],q[1])
        elif d:
            if d[1]-d[0]>=n:ra.append(d)
            d=None
    return ra
hong=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:
        R=g.evaluate(JS,Path(f).read_text(encoding='utf8'));th=[]
        for ten,L in zip(('Xanh','Đỏ'),R):
            co=khoi(L,lambda q:q[1]<275 and q[4]>-6,.03);ket=khoi(L,lambda q:q[3]>.3,1);t=100*sum(abs(q[2])<.08 for q in L)/len(L);th.append(t);hong+=len(co)+len(ket)
            print(f"{Path(f).stem:14} {ten:4} lưng thẳng {t:3.0f}%  co cục {len(co)}: {'; '.join(f'{a:.2f}–{c:.2f}s còn {m:.0f} px' for a,c,m in co)}  cờ kẹt {len(ket)}: {'; '.join(f'{a:.2f}–{c:.2f}s' for a,c,_ in ket)}")
        if abs(th[0]-th[1])>25:hong+=1;print(f"  LỆCH LƯNG: {'Xanh' if th[0]>th[1] else 'Đỏ'} cứng hơn hẳn")
sys.exit(bool(hong))
