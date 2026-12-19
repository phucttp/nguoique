"""Tiếng đánh có một màu không: so phổ các cú chạm liền nhau, độ to tiếng vung so với cú chạm.
python -X utf8 tools/film/do_tieng.py films/a.json [films/b.json]"""
import sys,base64,numpy as np
from pathlib import Path
from collections import Counter
from playwright.sync_api import sync_playwright
JS='''async t=>{const w=new World(parseScript(t));while(!w.done)w.tick();const au=await AudioFX.renderOffline(w.cues,(w.frame)/60,48000,{...w.sc.music,vol:0}),P=au.getChannelData(0).slice();const R=au.getChannelData(1);for(let i=0;i<P.length;i++)P[i]=(P[i]+R[i])/2;let z='';const b=new Uint8Array(P.buffer);for(let i=0;i<b.length;i+=8192)z+=String.fromCharCode(...b.subarray(i,i+8192));return [btoa(z),w.cues.map(q=>[q.frame/60,q.type])]}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e))
    for f in sys.argv[1:]:
        g.goto((Path.cwd()/'index.html').as_uri()+'#render');z,C=g.evaluate(JS,open(f,encoding='utf8').read());x=np.frombuffer(base64.b64decode(z),np.float32).astype(float);print(f,Counter(c[1] for c in C))
        H=[c for c in C if c[1][:3]=='dam' or c[1] in('v_dam','v_mat','v_da','v_do_tay','v_do_da','v_nang','v_cho','v_ko')];V=[];E=[]
        for t,k in H:
            q=x[int(t*48000):int((t+.12)*48000)];F=np.abs(np.fft.rfft(q*np.hanning(len(q)),8192))**2;fr=np.fft.rfftfreq(8192,1/48000);v=np.array([10*np.log10(F[(fr>=a)&(fr<a*1.5)].sum()+1e-9) for a in 200*1.5**np.arange(9)]);V.append(v-v.mean());E.append(20*np.log10(np.sqrt((q**2).mean())+1e-9))
        V=np.array(V);D=[np.sqrt(((V[i]-V[i+1])**2).mean()) for i in range(len(V)-1)];print(f"  {len(H)} cú: hai cú liền nhau khác nhau {np.mean(D):.1f} dB (chỉ tính phần loa điện thoại nghe được), to nhỏ {min(E):.0f} tới {max(E):.0f} dB, đỉnh cả phim {abs(x).max():.2f}")
        Z=[20*np.log10(np.sqrt((x[int(t*48000):int((t+.1)*48000)]**2).mean())+1e-9) for t,k in C if (k=='vut' or k[:5]=='v_gio') and all(abs(t-h[0])>.12 for h in H)];print(f"  tiếng vung {np.median(Z):.0f} dB, cú chạm {np.median(E):.0f} dB")
