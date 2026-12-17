# Cự ly hai người, hai đầu cách nhau và tay chân vươn tới đâu ở từng điểm chạm: python -X utf8 tools/film/do_cu_ly.py films/a.json
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    for q in g.evaluate("""t=>{const w=new World(parseScript(t)),o=[],C=w.sc.flow.contacts;let n=0,i=0;while(!w.done&&n++<9000){w.tick();while(i<C.length&&w.t>=C[i].t-1e-3){const c=C[i++],a=w.byId[c.by],b=w.actors.find(x=>x!==a),J=a.J[c.part]||a.J.handF;o.push([c.t.toFixed(2),c.by,c.part,'cự ly',Math.abs(a.x-b.x)|0,'đầu cách',Math.abs(a.J.head.x-b.J.head.x)|0,'tay-hông',((J.x-a.J.pelvis.x)*a.fTarget)|0,'hở',((w.flowLog||[]).find(q=>Math.abs(q.t-c.t)<.01)||{}).gap].join(' '))}}return o}""",Path(sys.argv[1]).read_text(encoding='utf8')):print(q)
