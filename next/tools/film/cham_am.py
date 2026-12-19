"""Chấm âm thanh một phim, lấy tập 2 làm tâm, có vùng sáng tạo quanh tâm. Tài liệu: docs/guides/CHAM_AM_THANH.md.
python -X utf8 tools/film/cham_am.py films/x.json out/x.mp4        chấm bản đã có nhạc
python -X utf8 tools/film/cham_am.py films/x.json                  chấm riêng tiếng đòn, dùng lúc chưa có nhạc
Thêm --lech=1.2 nếu video có đoạn mở đầu dài 1,2 giây. --lam-chuan: ghi số của phim này làm tâm mới (chỉ khi người dùng bảo).
Ba vùng: GIỐNG (gần tập 2), SÁNG TẠO (khác tập 2 nhưng còn trong mức an toàn), COI LẠI (ra ngoài).
Máy chỉ đo được tiếng có rõ, có lực, có khớp không. Hay hay dở vẫn phải nghe bằng tai."""
import sys,json,base64,subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfiltfilt,sosfilt,bilinear_zpk
SR=48000;HOP=240;GOC=Path(__file__).resolve().parents[2];CHUAN=GOC/'films'/'chuan_am.json'
JS='''async([t,tieng])=>{const w=new World(parseScript(t)),C=[...w.sc.flow.contacts].sort((a,b)=>a.t-b.t),V=(w.sc.flow.cues||[]).filter(q=>q.sfx==='vut'&&!C.some(c=>c.by===q.by&&c.t-q.t>=-.02&&c.t-q.t<.24)).map(q=>q.t+.07).sort((a,b)=>a-b),o=[],h=[];let n=0,i=0,j=0;
while(!w.done&&n<12000){w.tick();n++;while(i<C.length&&w.t>=C[i].t-.005){o.push([n/60,!!(C[i].power==='heavy'||C[i].nang)]);i++}while(j<V.length&&w.t>=V[j]){h.push(n/60);j++}}
let pcm='';if(tieng){const au=await AudioFX.renderOffline(w.cues,w.frame/60,48000,{...w.sc.music,vol:0}),P=new Float32Array(au.length*2);for(let k=0;k<2;k++){const d=au.getChannelData(k);for(let i=0;i<d.length;i++)P[2*i+k]=d[i]}let z='';const b=new Uint8Array(P.buffer);for(let i=0;i<b.length;i+=8192)z+=String.fromCharCode(...b.subarray(i,i+8192));pcm=btoa(z)}
return {cham:o,hut:h,giay:n/60,pcm}}'''
# khóa: (tên, vì sao, nửa rộng vùng GIỐNG, nửa rộng vùng SÁNG TẠO, chiều xấu: -1 thấp, 1 cao, 0 cả hai, trọng số, đơn vị)
TC={
 'mo':      ('Giây đầu to','Khung 0 phải có tiếng mạnh, người lướt quyết định ngay ở đây',2,6,-1,3,'dB so với cả phim'),
 'hon_nhac':('Nhạc không át đòn','Nghe cả bản trộn vẫn phải theo được từng cú đánh',6,16,-1,3,'% bản trộn lên xuống theo tiếng đòn'),
 'noi':     ('Đòn nổi trên nền','Tiếng đòn phải to hơn nhạc, nghe bằng loa điện thoại',2,5,-1,3,'dB'),
 'noi_yeu': ('Đòn yếu nhất vẫn nghe ra','Một phần năm số cú yếu nhất không được chìm',2,5,-1,2,'dB'),
 'cap':     ('Cú nặng to hơn cú nhẹ','Cú nào cũng to thì cú lớn hết nổi',1.5,4,-1,2,'dB'),
 'no':      ('Hút rồi nổ','Trước cú nặng có khoảng lặng, rồi bung',3,9,-1,2,'dB'),
 'doi_mau': ('Các cú khác màu nhau','Hai cú liền giống hệt nhau thì chán tai',.5,1.1,-1,2,'dB khác nhau giữa hai cú liền'),
 'hut':     ('Đòn hụt có tiếng gió','Đánh hụt mà im thì như lỗi',2.5,7,-1,1,'dB'),
 'len_xuong':('Có lúc to lúc nhỏ','Đều một mức thì mệt và phẳng',2,5,0,1,'dB giữa lúc to và lúc nhỏ'),
 'cuoi':    ('Phần sau to hơn phần trước','Phim phải dâng lên, không xẹp về cuối',1.5,4,-1,1,'dB, 40% cuối so với phần đầu'),
 'im':      ('Quãng không có gì mới','Lâu không có tiếng mới thì người xem lướt',.3,.9,1,2,'giây'),
 'dien_thoai':('Còn lại gì trên loa nhỏ','Loa điện thoại phát trầm kém, tiếng chỉ có trầm là mất',2,5,-1,2,'dB mất đi'),
}
def loc(x,f,kieu):return sosfiltfilt(butter(4,f,kieu,fs=SR,output='sos'),x,axis=0)
db=lambda v:20*np.log10(np.maximum(v,1e-7))
def muc(x,cua=.025):
    """Độ to theo từng bước 5 ms."""
    n=round(cua*SR);c=np.concatenate([[0],np.cumsum(x**2)]);i=np.arange(0,len(x),HOP);a=np.clip(i-n//2,0,len(x));b=np.clip(i+n//2,0,len(x));return db(np.sqrt((c[b]-c[a])/np.maximum(1,b-a)))
def lufs(x):
    """Độ to cảm nhận theo BS.1770, có cổng lọc chỗ im."""
    def kw(y):
        f0,G,Q=1681.974450955533,3.999843853973347,.7071752369554196;K=np.tan(np.pi*f0/SR);Vh=10**(G/20);Vb=Vh**.4996667741545416;a0=1+K/Q+K*K
        y=sosfilt([[(Vh+Vb*K/Q+K*K)/a0,2*(K*K-Vh)/a0,(Vh-Vb*K/Q+K*K)/a0,1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0]],y)
        f0,Q=38.13547087602444,.5003270373238773;K=np.tan(np.pi*f0/SR);a0=1+K/Q+K*K;return sosfilt([[1,-2,1,1,2*(K*K-1)/a0,(1-K/Q+K*K)/a0]],y)
    z=np.stack([kw(x[:,k]) for k in(0,1)],1)**2;L=int(.4*SR);P=np.array([z[i:i+L].mean(0).sum() for i in range(0,max(1,len(z)-L),L//4)]);lk=lambda p:-.691+10*np.log10(np.maximum(p,1e-12))
    P=P[lk(P)>-70];
    if not len(P):return -70.
    return float(lk(P[lk(P)>lk(P.mean())-10].mean()))
def do(x,S):
    """x: âm thanh stereo 48 kHz. S: {'cham':[[giây, nặng]], 'hut':[giây]}. Trả số đo từng tiêu chí và số kỹ thuật."""
    m=x.mean(1);p=loc(loc(m,180,'highpass'),12000,'lowpass');L=muc(p);T=len(m)/SR;k=lambda t:int(np.clip(round(t*SR/HOP),0,len(L)-1));tren=lambda t0,t1:L[k(t0):max(k(t0)+1,k(t1))]
    C=[(t,n) for t,n in S['cham'] if t<T-.1];nen=lambda t:np.percentile(tren(t-.7,t+.7),25);dinh=lambda t:tren(t-.03,t+.13).max()
    no=np.array([dinh(t)-nen(t) for t,_ in C]);D=np.array([dinh(t) for t,_ in C]);nang=np.array([n for _,n in C])
    n=1024;W=np.hanning(n);ii=np.arange(0,len(p)-n,HOP);F=np.log1p(80*np.abs(np.fft.rfft(np.stack([p[i:i+n]*W for i in ii]),axis=1)));fl=np.concatenate([[0],np.maximum(0,np.diff(F,axis=0)).sum(1)])      # độ bật tiếng mới
    j=lambda t:np.clip(np.round((np.asarray(t)*SR-n/2)/HOP).astype(int),0,len(fl)-1);flm=np.convolve(fl,np.ones(3)/3,'same');Tc=np.array([t for t,_ in C]);B=np.arange(-40,41)      # trượt cả dãy cú chạm tới lui 200 ms, chỗ nào khớp tiếng nhất là độ trễ chung
    tim=lambda T_:float(B[int(np.argmax([np.minimum(flm[np.clip(j(T_)+b,0,len(fl)-1)],np.percentile(fl,99)).mean() for b in B]))]*HOP/SR*1000) if len(T_) else None
    khoi=[tim(q) for q in np.array_split(Tc,4) if len(q)>7]                  # bốn khúc phim: khúc sớm khúc trễ là giờ bị trôi
    V=[]
    for t,_ in C:
        q=p[int(t*SR):int((t+.12)*SR)];E=np.abs(np.fft.rfft(q*np.hanning(len(q)),8192))**2;fr=np.fft.rfftfreq(8192,1/SR);v=np.array([10*np.log10(E[(fr>=a)&(fr<a*1.5)].sum()+1e-9) for a in 200*1.5**np.arange(9)]);V.append(v-v.mean())
    V=np.array(V);to=muc(p,.4)[::20];tb=db(np.sqrt((p**2).mean()));moi=np.flatnonzero(fl>np.percentile(fl,90))*HOP/SR;moi=np.concatenate([[0],moi,[T]])
    theo=None
    if S.get('fx') is not None:                                              # tương quan giữa độ to bản trộn và độ to riêng tiếng đòn
        u,v=np.maximum(L[:len(S['fx'])],L.max()-45),np.maximum(S['fx'][:len(L)],S['fx'].max()-45);theo=100*np.corrcoef(u,v)[0,1]
    i4=int(.6*len(p));rm=lambda q:db(np.sqrt((q**2).mean()));nh=[t for t,n_ in C if n_]
    o={'mo':db(np.sqrt((p[:int(.6*SR)]**2).mean()))-tb,'hon_nhac':theo,'noi':np.median(no),'noi_yeu':np.percentile(no,20),'cap':np.median(D[nang])-np.median(D[~nang]) if nang.any() and (~nang).any() else 0,
       'no':np.median([dinh(t)-tren(t-.6,t-.05).min() for t in nh]) if nh else 0,'doi_mau':np.mean(np.sqrt(((V[1:]-V[:-1])**2).mean(1))),'hut':np.median([tren(t-.12,t+.1).max()-nen(t) for t in S['hut'] if t<T-.1]) if S['hut'] else None,
       'len_xuong':np.percentile(to,95)-np.percentile(to,15),'cuoi':rm(p[i4:])-rm(p[:i4]),'im':np.diff(moi).max(),'dien_thoai':tb-db(np.sqrt((m**2).mean()))}
    g=np.abs(x);kt={'lufs':lufs(x),'dinh_song':float(db(g.max())),'vo':int((g>=.999).sum()),'tre':tim(Tc),'tre_rong':max(khoi)-min(khoi) if len(khoi)>1 else None,'mono':float(db(np.sqrt((m**2).mean()))-db(np.sqrt((x**2).mean()))),'cham':len(C),'giay':T}
    return {a:None if b is None else round(float(b),2) for a,b in o.items()},{a:round(b,2) if isinstance(b,float) else b for a,b in kt.items()}
def cham(o,c):
    """Điểm từng tiêu chí: 100 trong vùng giống, 100 xuống 70 trong vùng sáng tạo, dưới 70 khi ra ngoài."""
    R=[]
    for k,(ten,vi,g,s,d,w,dv) in TC.items():
        if o.get(k) is None or c.get(k) is None:R.append((k,ten,None,o.get(k),c.get(k),'không có',w,dv,vi));continue
        v=o[k]-c[k];xa=max(0,-v) if d<0 else max(0,v) if d>0 else abs(v)
        diem=100 if xa<=g else 100-30*(xa-g)/(s-g) if xa<=s else max(0,70-70*(xa-s)/(1.2*s));vung='COI LẠI' if xa>s else 'GIỐNG' if abs(v)<=g else 'SÁNG TẠO'
        R.append((k,ten,round(diem),o[k],c[k],vung,w,dv,vi))
    return R
def diem_tong(R,loi):
    """Trung bình có trọng số. Một chỗ hỏng nặng không được các chỗ tốt che: rớt một mục thì tối đa 84, rớt mục nặng ký, hai mục trở lên, hoặc lỗi kỹ thuật thì tối đa 69."""
    n=[q for q in R if q[2] is not None];cl=[q for q in n if q[5]=='COI LẠI'];d=sum(q[2]*q[6] for q in n)/sum(q[6] for q in n)
    return round(min(d,69 if loi or len(cl)>1 or any(q[6]==3 for q in cl) else 84 if cl else 100))
def ky_thuat(t,c):
    """Lỗi kỹ thuật, không có vùng sáng tạo."""
    L=[]
    if t['vo']>20:L.append(f"tiếng bị vỡ: {t['vo']} mẫu chạm trần")
    if None not in(t['tre'],c['tre']) and abs(t['tre']-c['tre'])>35:L.append(f"tiếng {'trễ' if t['tre']>c['tre'] else 'sớm'} hơn hình so với tập 2: {t['tre']-c['tre']:+.0f} ms")
    if None not in(t['tre_rong'],c['tre_rong']) and t['tre_rong']>c['tre_rong']+60:L.append(f"tiếng lúc sớm lúc trễ, các khúc lệch nhau {t['tre_rong']:.0f} ms")
    if t['lufs']<c['lufs']-4:L.append(f"cả phim nhỏ hơn tập 2 {c['lufs']-t['lufs']:.0f} dB")
    if t['mono']<-4:L.append('hai kênh triệt nhau, nghe một loa sẽ mất tiếng')
    return L
def lay(phim,video=None,lech=0.):
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((GOC/'index.html').as_uri()+'#render');g.wait_for_timeout(400);r=g.evaluate(JS,[Path(phim).read_text('utf8'),True])
    goc=x=np.frombuffer(base64.b64decode(r['pcm']),np.float32);fx=None
    if video:
        e=np.concatenate([np.zeros(round(lech*SR)),goc.reshape(-1,2).mean(1)]);fx=muc(loc(loc(e,180,'highpass'),12000,'lowpass'))
        from imageio_ffmpeg import get_ffmpeg_exe
        x=np.frombuffer(subprocess.run([get_ffmpeg_exe(),'-v','error','-i',str(video),'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32)
    S={'cham':[[t+lech,n] for t,n in r['cham']],'hut':[t+lech for t in r['hut']],'fx':fx};x=x.reshape(-1,2).astype(float)
    if video and abs(len(x)/SR-r['giay']-lech)>1:print(f"CHÚ Ý: video dài {len(x)/SR:.1f} giây, phim dài {r['giay']:.1f}. Không cùng bản, hoặc thiếu --lech. Điểm có thể sai.")
    return x,S
def in_bang(o,t,c,ct):
    R=cham(o,c);n=[q for q in R if q[2] is not None];loi=ky_thuat(t,ct);tong=diem_tong(R,loi)
    print(f"{'tiêu chí':30} {'điểm':>4}  {'phim':>7} {'tập 2':>7}  vùng")
    for k,ten,d,a,b,vung,w,dv,vi in R:print(f"{ten:30} {'-' if d is None else d:>4}  {'-' if a is None else a:>7} {'-' if b is None else b:>7}  {vung:9} {dv}")
    print(f"\nKỹ thuật: {t['lufs']:.1f} LUFS, đỉnh {t['dinh_song']:.1f} dB, {t['cham']} cú chạm | {'; '.join(loi) or 'không lỗi'}")
    st=[q[1] for q in n if q[5]=='SÁNG TẠO'];cl=[q for q in n if q[5]=='COI LẠI'];print(f"ĐIỂM {tong}/100 | giống {sum(q[5]=='GIỐNG' for q in n)}, sáng tạo {len(st)}, coi lại {len(cl)}")
    for q in cl:print(f'  coi lại: {q[1]}. {q[8]}.')
    return tong
def main():
    A=[a for a in sys.argv[1:] if a[:2]!='--'];lech=float(next((a[7:] for a in sys.argv if a[:7]=='--lech='),0));kieu='day_du' if len(A)>1 else 'hieu_ung'
    x,S=lay(A[0],A[1] if len(A)>1 else None,lech);o,t=do(x,S);K=json.loads(CHUAN.read_text('utf8')) if CHUAN.exists() else {}
    if '--lam-chuan' in sys.argv:K[kieu]={'nguon':[Path(a).name for a in A],'so':o,'kt':t};CHUAN.write_text(json.dumps(K,ensure_ascii=False,indent=1),'utf8');print('đã ghi tâm',kieu,CHUAN)
    if kieu not in K:sys.exit(f'chưa có tâm {kieu}')
    print(f"{A[-1]} so với {K[kieu]['nguon'][-1]}\n");in_bang(o,t,K[kieu]['so'],K[kieu]['kt'])
if __name__=='__main__':main()
