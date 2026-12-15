# Tìm động tác thừa của người cầm côn: những quãng côn quay nhiều mà không để đánh, không để đỡ, người cũng không đang lộn.
#   python -X utf8 tools/film/do_thua.py films/a.json
# In từng quãng giữa hai lần côn có việc: từ giây, tới giây, côn quay tổng bao nhiêu độ, số lần đổi chiều, quãng đường của người.
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS=r'''([txt])=>{const w=new World(parseScript(txt)),F=w.sc.flow,ra=[];
const viec={};for(const a of w.actors)viec[a.id]=[...F.contacts.filter(c=>(c.by===a.id&&!c.part)||(c.by!==a.id&&c.to==='weapon')).map(c=>[c.t-.3,c.t+.15]),...(F.throws||[]).filter(c=>c.by!==a.id&&c.to==='weapon').map(c=>[c.hit-.3,c.hit+.15]),...(F.plants||[]).filter(c=>c.by===a.id&&c.part==='weapon').map(c=>[c.t0-.3,c.t1+.1]),...(F.cues||[]).filter(c=>c.by===a.id&&c.sfx==='slash').map(c=>[c.t-.35,c.t+.25])];
const L={};let f=0;while(!w.done&&f++<5000){const s=w.step;w.tick();if(w.step===s)continue;for(const a of w.actors){const G=weaponGeom(a);if(!G.D.twoHand)continue;const q=L[a.id]||={};const g=Math.atan2(G.dir.y,G.dir.x),lon=a.yOff<-8||Math.abs(Math.atan2(Math.sin(a.pose.rot),Math.cos(a.pose.rot)))>.25||Math.abs(a.fx)<.9,ban=viec[a.id].some(v=>w.t>=v[0]&&w.t<=v[1])||lon;
 if(!ban){if(!q.mo)q.mo={id:a.id,t0:w.t,d:0,dao:0,x:a.x,di:0,sg:0,xt:a.x};const m=q.mo,d=Math.atan2(Math.sin(g-q.g),Math.cos(g-q.g));m.d+=Math.abs(d);if(Math.abs(d)>.03){const z=Math.sign(d);if(m.sg&&z!==m.sg)m.dao++;m.sg=z}m.di+=Math.abs(a.x-m.xt);m.xt=a.x;m.t1=w.t}
 else if(q.mo){if(q.mo.t1-q.mo.t0>.05)ra.push(q.mo);q.mo=null}q.g=g}}return ra}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True)
    for tep in sys.argv[1:]:
        g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((GOC/'index.html').as_uri()+'#render');R=g.evaluate(JS,[Path(tep).read_text(encoding='utf8')]);tong=0
        print(Path(tep).stem)
        for q in R:
            d=q['d']*57.3;tong+=d;co=d>150 or q['dao']>1
            print(f"  {'THỪA' if co else '    '} {q['id']} {q['t0']:6.2f}-{q['t1']:6.2f}  quay {d:4.0f}°  đổi chiều {q['dao']}  đi {q['di']:.0f}px")
        print(f"  tổng {tong:.0f}°")
    b.close()
