# phat_thu.py phim.json: phát như người xem: vẽ xen khung (alpha lẻ), có tiếng, từng bước; in lỗi đầu tiên kèm dòng mã
import sys,json
from pathlib import Path
from playwright.sync_api import sync_playwright
JS='''async t=>{const ac=AudioFX.ensure();await ac.resume();const sc=parseScript(t),pr=new World(sc);while(!pr.done)pr.tick();const w=new World(sc),E={};let n=0;
while(!w.done){w.tick();n++;for(const [k,f] of [['vẽ .0',()=>render(w,0)],['vẽ .37',()=>render(w,.37)],['vẽ 1',()=>render(w,1)],['tiếng',()=>{if(n%60===0)AudioFX.bgmSync(sc.music,w.videoT,true);for(const c of w.cues.splice(0))AudioFX.play(c)}]]){if(k==='vẽ .0'&&n%3)continue;try{f()}catch(e){const s=k+' | '+e.message+' | '+(e.stack||'').split('\\n').slice(1,4).map(x=>x.trim().split('/').pop()).join(' < ');(E[s]=E[s]||[]).push(+(w.frame/60).toFixed(2))}}}
return {khung:n,giay:w.frame/60,loi:Object.entries(E).map(([s,L])=>[s,L.length,L[0],L[L.length-1]])}}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True,args=['--autoplay-policy=no-user-gesture-required','--mute-audio']);g=b.new_page();g.on('pageerror',lambda e:print('LỖI TRANG',e));g.on('console',lambda m:m.type=='error' and print('console',m.text,m.location));g.goto((Path.cwd()/'index.html').as_uri());r=g.evaluate(JS,open(sys.argv[1],encoding='utf8').read())
    print(json.dumps(r,ensure_ascii=False));sys.exit(bool(r['loi']))
