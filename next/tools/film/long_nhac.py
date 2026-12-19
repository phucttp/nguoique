"""Lồng nhạc có sẵn vào phim: dựng riêng tiếng đòn + gió, ghép các đoạn nhạc theo mốc phim, hạ nhạc khi trúng đòn nặng, rồi gắn vào hình đã xuất (không dựng lại hình).
python -X utf8 tools/film/long_nhac.py films/x.json films/x_nhac.json out/hinh-co-mo-dau.mp4 out/ra.mp4 [--khong-mo-dau]
--toc=0.9: cả phim chạy 0,9 tốc độ
--khong-het: bỏ tiếng người
--khong-mo-dau: hình vào là phim trần, chưa gắn đoạn mở đầu của lam_mo_dau.py"""
import sys,json,base64,subprocess,tempfile
from pathlib import Path
import numpy as np
from playwright.sync_api import sync_playwright
from imageio_ffmpeg import get_ffmpeg_exe
FF=get_ffmpeg_exe();SR=48000
JS='''async([t,mo,toc])=>{const w=new World(parseScript(t));while(!w.done)w.tick();
const c=w.cues.map(q=>({...q,frame:Math.round((q.frame+mo)/toc)})),m=(frame,type,k)=>({frame,type,k,pan:0,w:'staff',seed:frame+3});
if(mo)c.push(m(0,'slash',1.3),m(3,'slash',1.1),m(13,'slam',1),m(14,'chuongchua',.9),m(mo,'slash',1.5));
const s=(w.frame+mo)/60/toc,au=await AudioFX.renderOffline(c,s,48000,{...w.sc.music,vol:0});
const P=new Int16Array(au.length*2);for(let k=0;k<2;k++){const d=au.getChannelData(k);for(let i=0;i<d.length;i++)P[2*i+k]=Math.max(-1,Math.min(1,d[i]))*32767}
let z='';const b=new Uint8Array(P.buffer);for(let i=0;i<b.length;i+=8192)z+=String.fromCharCode(...b.subarray(i,i+8192));
return {pcm:btoa(z),giay:s,don:c.filter(q=>/^(dam|v)_(nang|ko|cho)$/.test(q.type)||q.type==='hit'&&q.k>=1.1||q.type==='slam'&&q.k>=1.2||q.type==='clash'&&q.k>=1.25).map(q=>[q.frame/60,/^v_(cho|ko)$/.test(q.type)?2:q.k]),nhe:c.filter(q=>/^v_(dam|mat|da|do_tay|do_da)$/.test(q.type)).map(q=>[q.frame/60,q.k])}}'''
db=lambda v:20*np.log10(max(1e-9,float(v)))
rms=lambda x:np.sqrt((x**2).mean())
def doc(f,nhanh=1):
    r=subprocess.run([FF,'-v','error','-i',f,*(['-af',f'atempo={nhanh}'] if nhanh!=1 else []),'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,2).astype(np.float64)
def nay(x,h=256):                                                          # độ nảy của nhịp theo từng bước 5 ms
    m=x.mean(1);n=len(m)//h;F=np.log1p(50*np.abs(np.fft.rfft(np.stack([m[i*h:i*h+1024]*np.hanning(1024) for i in range(n-4)]),axis=1)))
    o=np.maximum(0,np.diff(F,axis=0)).sum(1);return o-o.mean()
def main(phim,kh,hinh,ra,mo,toc=1):
    K=json.loads(Path(kh).read_text('utf8'));D=mo/60/toc
    for k in('to','duc'):K[k]=[[a/toc,b] for a,b in K.get(k,[])]           # toc: phát chậm hay nhanh cả phim, tiếng đòn giữ nguyên cao độ, nhạc giữ nguyên nhịp
    K['giu']=[[a/toc,b/toc] for a,b in K.get('giu',[])]
    if K.get('vang'):K['vang'][0]/=toc
    for d in K['doan']:
        d['luc']/=toc;d['den']/=toc
        if 'moc' in d:d['tu']=d['moc'][0]-(d['moc'][1]/toc-d['luc'])*1      # moc: [giây trong bài, giây phim] phải rơi trùng nhau
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((Path.cwd()/'index.html').as_uri()+'#render');g.wait_for_timeout(500)
        r=g.evaluate(JS.replace('w.cues.map',"w.cues.filter(q=>!/^v_(het|dau)/.test(q.type)).map") if '--khong-het' in sys.argv else JS,[Path(phim).read_text('utf8'),mo,toc])
    fx=np.frombuffer(base64.b64decode(r['pcm']),np.int16).reshape(-1,2)/32768*10**(K.get('don',0)/20);N=len(fx);nh=np.zeros((N,2));X={};truoc=None
    for d in K['doan']:
        v=d.get('nhanh',1);m=(d['bai'],v)
        if m not in X:X[m]=doc(*m)
        x=X[m];tu=d['tu']/v
        if d.get('khop') and truoc:                                        # trùng nhịp: đoạn mới phải nảy cùng lúc với đoạn trước nếu đoạn trước cứ chạy tiếp
            px,ptu,pl=truoc;a=ptu+d['luc']-pl;L=3.;k=d['khop'];A=nay(px[int(max(0,a-L)*SR):int((a+1)*SR)]);best=(-9,0)
            for s in np.arange(-k,k+.001,.005):
                q=x[int((tu+s-L)*SR):int((tu+s+1)*SR)]
                if len(q)<SR:continue
                B=nay(q);n=min(len(A),len(B));c=float((A[-n:]*B[-n:]).sum()/np.sqrt((A[-n:]**2).sum()*(B[-n:]**2).sum()));best=max(best,(c,s))
            tu+=best[1];print(f"  khớp nhịp {best[0]:.2f}, dời {best[1]*1000:+.0f} ms")
        i0=round((d['luc']+D)*SR);n=min(N-i0,round((d['den']-d['luc'])*SR));j=round(tu*SR);q=x[j:j+n].copy()
        if i0<0:q=q[-i0:];i0=0
        n=len(q);f=np.ones(n);v,o=round(d['vao']*SR),round(d['ra']*SR);f[:v]*=np.sin(np.linspace(0,np.pi/2,v));f[n-o:]*=np.cos(np.linspace(0,np.pi/2,o))
        nh[i0:i0+n]+=q*f[:,None]*10**(d.get('db',0)/20);truoc=(x,tu,d['luc']);print(f"{Path(d['bai']).name} {tu:6.2f}-{tu+n/SR:6.2f} -> phim {d['luc']:6.2f}-{d['den']:6.2f}  {db(rms(q)):.1f} dB")
    e=np.sqrt((nh[:N//4800*4800].reshape(-1,9600)**2).mean(1));nh*=10**((K['to_nhac']-db(np.percentile(e[e>.01],75)))/20)
    ph=np.arange(N)/SR-D;duong=lambda k:np.interp(ph,*zip(*K[k]))
    if K.get('tram'):                                                      # [Hz, dB]: hạ phần trầm của nhạc, nhường chỗ đó cho sức nặng của cú đánh
        from scipy.signal import butter,sosfiltfilt
        f0,g=K['tram'];nh+=(10**(g/20)-1)*sosfiltfilt(butter(2,f0,fs=SR,output='sos'),nh,axis=0)
    if K.get('duc'):                                                       # bịt tiếng: nhạc như nghe qua cửa, rồi mở bung ra ở cao trào
        from scipy.signal import butter,sosfiltfilt
        c=duong('duc')[:,None];nh=nh*(1-c)+sosfiltfilt(butter(2,420,fs=SR,output='sos'),nh,axis=0)*c
    if K.get('to'):
        c=duong('to');c[ph<K['to'][0][0]]=0;nh*=10**(c/20)[:,None]
    if K.get('vang'):                                                      # cú dứt ngân dài ra hết phim thay vì tắt cụt
        from scipy.signal import fftconvolve
        t,L,g=K['vang'];i=int((t+D-.05)*SR);q=nh[i:i+int(.55*SR)].copy();q[-4800:]*=np.linspace(1,0,4800)[:,None]
        u=np.arange(int(L*SR))/SR;R=np.random.default_rng(5).standard_normal((len(u),2));R=np.stack([np.convolve(R[:,k],np.ones(6)/6,'same') for k in (0,1)],1)*np.exp(-u*6.9/L)[:,None]
        z=np.stack([fftconvolve(q[:,k],R[:,k]) for k in (0,1)],1);z*=rms(q)/max(1e-9,rms(z[:len(q)]))*10**(g/20);z=z[:N-i];h=SR//2;z[-h:]*=np.linspace(1,0,h)[:,None];nh[i:i+len(z)]+=z
    duck=np.ones(N)
    for t,k,s in [(*q,1) for q in r['don']]+[(*q,K.get('lui_nhe',0)) for q in r['nhe']]:                                                   # đòn nặng: nhạc lùi xuống ngay rồi nổi lại trong 0,3 giây
        i=int(t*SR);dl=1.3 if k==2 else .32;n=min(N-i,int(dl*SR))      # cú linh thú: nhạc lùi lâu hơn cho tiếng vang còn chỗ
        if any(a<=t-D<=b for a,b in K.get('giu',[])):continue
        if n>0:u=np.arange(n)/SR;duck[i:i+n]=np.minimum(duck[i:i+n],1-s*K.get('lui',.38 if k<1.4 else .5)*np.minimum(1,u/.006)*np.clip((dl-u)/(dl*.75),0,1))
    mix=(fx+nh*duck[:,None])*10**(K.get('tong',0)/20);v=np.abs(mix);mix=np.where(v>.7,np.sign(mix)*(.7+.25*np.tanh((v-.7)/.25)),mix)      # chặn đỉnh mềm, không cho vượt trần mà rè
    print(f"tiếng đòn {db(rms(fx)):.1f} dB đỉnh {db(np.abs(fx).max()):.1f} | nhạc {db(rms(nh)):.1f} dB | trộn {db(rms(mix)):.1f} dB đỉnh {db(np.abs(mix).max()):.1f} | {len(r['don'])} đòn nặng | {N/SR:.2f} giây")
    for a in range(0,int(N/SR),4):print(f"{a:3}s đòn {db(rms(fx[a*SR:(a+4)*SR])):6.1f}  nhạc {db(rms(nh[a*SR:(a+4)*SR])):6.1f}")
    with tempfile.TemporaryDirectory() as T:
        f=Path(T)/'a.f32';f.write_bytes(mix.astype(np.float32).tobytes())
        subprocess.run([FF,'-v','error','-y','-i',hinh,'-f','f32le','-ar',str(SR),'-ac','2','-i',str(f),'-map','0:v','-map','1:a',*(['-c:v','copy'] if toc==1 else ['-vf',f'setpts=PTS/{toc}','-r',str(round(60*toc)),'-c:v','libx264','-crf','15','-preset','medium','-pix_fmt','yuv420p']),'-af','alimiter=limit=.89:level=0:attack=2:release=60','-c:a','aac','-b:a','256k','-movflags','+faststart',ra],check=True)
    print('xong',ra)
if __name__=='__main__':
    sys.path.insert(0,str(Path(__file__).parent));a=[x for x in sys.argv[1:] if x[:2]!='--'];mo=0
    if '--khong-mo-dau' not in sys.argv:from lam_mo_dau import MO as mo
    main(*a,mo,float(next((x[6:] for x in sys.argv if x[:6]=='--toc='),1)))
