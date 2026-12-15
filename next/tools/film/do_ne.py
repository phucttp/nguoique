# Đo đòn né của phim `flow`: côn có hụt người thật không, và tỷ lệ né / đỡ / trúng. python -X utf8 tools/film/do_ne.py films/a.json
#   hở: khoảng cách nhỏ nhất từ thân côn tới đầu, cổ, hông, thân và hai đùi người né (đùi, thân thêm 15/12: Gemini thấy côn xuyên đùi mà số cũ không bắt) từ 0,05 giây trước tới 0,1 giây sau lúc né (gồm cả nhịp vung quá đà). Dưới 22 px là trông như trúng. với: côn vươn quá người hay còn thiếu bao nhiêu px, âm là đánh vào chỗ trống. Tính cả hai đầu côn (cầm giữa thì đầu sau cũng đánh).
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS=r'''t=>{const w=new World(parseScript(t)),N=(w.sc.flow.ne||[]).map(q=>({...q,ho:1e9,voi:-1e9})),C=w.sc.flow.contacts;let f=0;
const kc=(p,a,b)=>{const x=b.x-a.x,y=b.y-a.y,u=clamp01(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1));return Math.hypot(p.x-a.x-x*u,p.y-a.y-y*u)};
while(!w.done&&f++<9000){const s=w.step;w.tick();if(s===w.step)continue;for(const q of N)if(w.t>q.t-.05&&w.t<q.t+.1){const b=w.byId[q.by],a=w.actors.find(x=>x!==b),G=weaponGeom(a),A=G.at(G.D.seg.from),B=G.tip,J=b.J;{const seg=([P,Q])=>Math.min(...[0,.25,.5,.75,1].map(u=>kc({x:P.x+(Q.x-P.x)*u,y:P.y+(Q.y-P.y)*u},A,B)))-8,M=[['đầu',kc(J.head,A,B)-36],['cổ',kc(J.neck,A,B)],['hông',kc(J.pelvis,A,B)],['thân',seg([J.neck,J.pelvis])],['đùi trước',seg([J.pelvis,J.kneeF])],['đùi sau',seg([J.pelvis,J.kneeB])]].sort((x,y)=>x[1]-y[1])[0],h=Math.hypot(Math.max(0,M[1]),(b.dep||0)-(a.dep||0));if(h<q.ho){q.ho=h;q.bo=M[0];q.dt=w.t-q.t}}const d=Math.sign(b.x-a.x);q.voi=Math.max(q.voi,(B.x-J.pelvis.x)*d,(A.x-J.pelvis.x)*d)}}
const X=C.filter(c=>c.by==='a'),tr=X.filter(c=>c.to!=='weapon'&&c.to!=='cross').length,xau=N.filter(q=>q.ho<22||q.voi<-60);
return `né ${N.length}, đỡ ${X.length-tr}, trúng ${tr}: né ${Math.round(100*N.length/(N.length+tr||1))}% | né chưa sạch ${xau.length}: `+xau.map(q=>`${q.t.toFixed(2)} ${q.kieu} hở ${q.ho|0} với ${q.voi|0} (${q.bo} ${q.dt>=0?'+':''}${(q.dt||0).toFixed(2)}s)`).join('; ')}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LOI',e));g.goto((GOC/'index.html').as_uri()+'#render')
    for f in sys.argv[1:]:print(Path(f).stem,g.evaluate(JS,Path(f).read_text(encoding='utf8')))
