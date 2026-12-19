# Đếm tay lắc như con lắc: bàn tay (so với vai) đi ra rồi quay ngược lại mà không phải đang đánh, đỡ hay nắm.
#   python -X utf8 tools/film/do_lac.py films/a.json [--chi-tiet]      In số lần đảo chiều thừa mỗi giây của từng tay.
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
BIEN=55      # px: biên độ một nhịp lắc, nhỏ hơn thì mắt không thấy
JS='''([s,tat])=>{const j=JSON.parse(s);for(const k of tat)delete j.flow[k];const w=new World(parseScript(JSON.stringify(j))),o=[];let n=0;while(!w.done&&n++<9000){const s0=w.step;w.tick();if(w.step===s0)continue;
 const r={t:w.t};for(const a of w.actors)for(const h of 'FB'){const p=a.J['hand'+h],v=a.J['shoulder'+h]||a.J.neck;r[a.id+h]=[(p.x-v.x)*(a.facing||1),p.y-v.y]}o.push(r)}return o}'''
def lac(H,C,G,key,U=()):
    """Điểm đảo chiều có biên độ từ BIEN px ở cả hai phía, theo phương chính của nhịp đi."""
    P=[(q['t'],*q[key]) for q in H];D=[];goc=P[0];xa=P[0];d=lambda a,b:((a[1]-b[1])**2+(a[2]-b[2])**2)**.5
    for p in P[1:]:
        if d(p,goc)>=d(xa,goc):xa=p
        elif d(p,xa)>BIEN and d(xa,goc)>BIEN:
            u=(xa[1]-goc[1],xa[2]-goc[2]);v=(p[1]-xa[1],p[2]-xa[2])
            if (u[0]*v[0]+u[1]*v[1])/(d(xa,goc)*d(p,xa))<-.5:D.append((xa[0],round(d(xa,goc))))
            goc=xa;xa=p
    ban=lambda t:any(-.3<t-c['t']<.14 for c in C) or any(g['t0']-.1<t<g['t1']+.1 for g in G)      # nạp tay trước đòn, đỡ và ghìm là có việc
    return [q for q in D if not ban(q[0]) and not any(-.16<q[0]-u<.2 for u in U)]      # U: giờ các tiếng vút, đòn hụt cũng là đòn
def do(tep,tat=()):
    s=open(tep,encoding='utf8').read();F=json.loads(s)['flow']
    with sync_playwright() as p:
        g=p.chromium.launch(channel='msedge',headless=True).new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render');H=g.evaluate(JS,[s,list(tat)])
    return {k:lac(H,F['contacts'],F.get('grips',[]),k,[c['t'] for c in F.get('cues',[]) if c.get('sfx')=='vut' and c['by']==k[0]]) for k in('aF','aB','bF','bB')},H[-1]['t']
if __name__=='__main__':
    for f in [a for a in sys.argv[1:] if a[:1]!='-']:
        R,T=do(f);n=sum(map(len,R.values()));print(f"{Path(f).stem:12} tay lắc thừa {n} lần, {n/T:.2f} lần mỗi giây   "+' '.join(f"{'Xanh' if k[0]=='a' else 'Đỏ'}.{k[1]}={len(v)}" for k,v in R.items()))
        if '--chi-tiet' in sys.argv:
            for k,v in R.items():print('  ',k,' '.join(f'{t:.2f}({a})' for t,a in v))
