# Đầu côn có lòi qua người trúng đòn không. python -X utf8 tools/film/do_xuyen.py films/a.json
# In ở đúng lúc chạm và 2 bước sau: đầu côn vượt quá điểm trúng bao nhiêu px theo hướng côn (trên 45 là lòi ra lưng).
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright
GOC=Path(__file__).resolve().parents[2]
JS='''([t])=>{const w=new World(parseScript(t)),o=[],C=w.sc.flow.contacts.filter(c=>!c.part&&(c.to!=='weapon'&&c.to!=='cross')&&WEAPON_DEFS[w.byId[c.by].weapon].twoHand);let f=0;while(!w.done&&f++<5000){const s=w.step;w.tick();if(w.step===s)continue;for(const c of C){const n=Math.round((w.t-c.t)/DT);if(n===0||n===2){const G=weaponGeom(w.byId[c.by]),b=w.actors.find(x=>x.id!==c.by),p=b.J[c.to],u=(p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,k=c.s>0?1:-1;o.push([c.t.toFixed(2),c.to,'buoc',n,'s',c.s,'vuot',Math.round(k>0?G.D.seg.to-u:u-G.D.seg.from),'tay truot',Math.round(w.byId[c.by]._slide)].join(' '))}}}return o}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LOI',e));g.goto((GOC/'index.html').as_uri()+'#render');print(*g.evaluate(JS,[Path(sys.argv[1]).read_text(encoding='utf8')]),sep='\n')
