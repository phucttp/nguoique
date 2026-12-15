# Đo từng điểm chạm: khựng và giật máy chạy thật so với số ghi trong kịch bản.
#   python -X utf8 tools/film/do_khung.py films/a.json [từ_giây tới_giây]
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''([t,t0,t1])=>{const w=new World(parseScript(t));let f=0,o={},k={};while(!w.done&&f<9000){w.tick();f++;for(const c of w.sc.flow.contacts){if(c.t<t0||c.t>t1)continue;if(w.freeze&&Math.abs(w.t-c.t)<.03)o[c.t]=Math.max(o[c.t]||0,w.freeze);if(Math.abs(w.t-c.t)<.15&&w._kick)k[c.t]=Math.max(k[c.t]||0,Math.hypot(w._kick.x,w._kick.y))}}
return w.sc.flow.contacts.filter(c=>c.t>=t0&&c.t<=t1).map(c=>[c.t,'spec',c.freeze,'do',o[c.t]||0,'giat',+(k[c.t]||0).toFixed(1),'spec',c.kick??'-'].join(' '))}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    print('\n'.join(g.evaluate(JS,[Path(sys.argv[1]).read_text(encoding='utf8'),*(map(float,sys.argv[2:4]) if len(sys.argv)>3 else (0,999))])))
