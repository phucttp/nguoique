"""Dàn trống Nhật tự viết, tự tạo tiếng (không dùng bài hay mẫu của ai). Ô nhịp chia đều từ cú mở màn tới KO nên hai cú đó luôn rơi vào phách mạnh.
python -X utf8 tools/film/dung_trong_dan.py films/x_trong.json out/nhac/x_trong.wav
JSON (giây đã tính tốc độ phát): dai, dau, ko, o (số ô nhịp 4 phách), muc [mỗi ô một mức 0 tới 4], nghi [[im từ, cú đánh]] : trống ngừng, dồn lên, im hẳn 0,3 giây rồi nổ"""
import sys,json,wave,numpy as np
from scipy.signal import butter,sosfiltfilt,fftconvolve
R=48000;K=json.load(open(sys.argv[1],encoding='utf8'));N=int(K['dai']*R);rng=np.random.default_rng(21);BEAT=(K['ko']-K['dau'])/K['o']/4;o=np.zeros((N+5*R,2))
loc=lambda x,a,b:sosfiltfilt(butter(2,(a,b),'band',fs=R,output='sos'),x,axis=0)
def da(f,dai,tut,dui,sang):                                                  # mặt da: bồi âm của màng tròn, cao độ tụt, tiếng dùi
    n=int(dai*R);u=np.arange(n)/R;p=2*np.pi*np.cumsum(f*(1+tut*np.exp(-u/.022)))/R;x=np.zeros(n)
    for r,a,d in((1,1,.28),(1.594,.55,.15),(2.136,.34,.1),(2.296,.26,.09),(2.653,.2,.07),(3.6,.12,.05)):x+=a*np.sin(p*r+rng.uniform(0,.5))*np.exp(-u/(dai*d))
    return x+dui*loc(rng.standard_normal(n),500,sang)*np.exp(-u/.009)+.45*dui*loc(rng.standard_normal(n),140,1400)*np.exp(-u/.05)
def go(n=int(.12*R)):                                                        # gõ vành gỗ
    u=np.arange(n)/R;f=rng.uniform(.97,1.03);return (np.sin(2*np.pi*1150*f*u)+.6*np.sin(2*np.pi*1870*f*u)+.5*loc(rng.standard_normal(n),1500,9000))*np.exp(-u/.016)
KHO={'to':[da(56*k,1.25,.8,3.2,6500) for k in(1,1.02,.985)],'vua':[da(104*k,.5,.5,4,9000) for k in(1,1.05,.95,1.09,.98)],'nho':[da(330*k,.16,.25,3.5,14000) for k in(1,1.03,.97,1.06)],'go':[go() for _ in range(4)]}
NGUOI={'to':1,'vua':4,'nho':2,'go':3}                                        # số người cùng đánh, lệch nhau vài phần nghìn giây
def dat(t,loai,k):
    for i in range(NGUOI[loai]):
        x=KHO[loai][rng.integers(len(KHO[loai]))];s=int((t+abs(rng.normal(0,.005))*(i>0))*R);p=0 if loai=='to' else rng.uniform(-.55,.55)
        if 0<=s<N:o[s:s+len(x)]+=x[:,None]*k*rng.uniform(.85,1.1)/NGUOI[loai]**.6*np.array([1-p,1+p])
MAU=[                                                                         # mỗi ô 16 bước; số là độ to
 {'to':'9...............','nho':'4.......3.......'},
 {'to':'9.........6.....','nho':'5..3..4...5.3...'},
 {'to':'9.....5.7.......','nho':'6..36..35..36.4.','vua':'8..5......5.7...'},
 {'to':'9..6..7.8..6..6.','nho':'7346734673467467','vua':'9..6.67..6.69.67','go':'....7.......7...'},
 {'to':'9..7..8.9..7.78.','nho':'8467846784678678','vua':'9.679.679.679878','go':'..7...7...7...7.'}]
cam=[(a,b) for a,b in K['nghi']]
DAN={}
def day(nua,dai=.9):                                                          # đàn gảy kiểu shamisen tự tạo: bồi âm dây, tiếng rè, miếng gảy đập mặt da. nua: số nửa cung tính từ Rê
    if nua not in DAN:
        n=int(dai*R);u=np.arange(n)/R;f=146.83*2**(nua/12);p=2*np.pi*np.cumsum(f*(1+.012*np.exp(-u/.03)))/R;x=np.zeros(n)
        for h in range(1,19):
            if f*h<11000:x+=np.sin(np.pi*h*.13)/h**.75*np.sin(p*h*(1+.00012*h*h))*np.exp(-u*(3.2+.75*h))
        re=np.tanh(3*x)*np.exp(-u*7);DAN[nua]=x+.28*loc(re,1800,7000)+.5*loc(rng.standard_normal(n),700,6000)*np.exp(-u/.006)+.5*np.sin(2*np.pi*205*u)*np.exp(-u/.03)
    return DAN[nua]
def gay(t,nua,k,p=0):
    x=day(nua);s=int(t*R)
    if 0<=s<N:o[s:s+len(x)]+=x[:,None]*k*np.array([1-p,1+p])
CAU=[[0,None,0,12,None,0,8,None,7,None,8,7,None,5,1,None],[0,None,0,12,None,0,8,None,7,5,7,8,12,None,13,12],      # câu nhạc bốn ô, âm giai Nhật Rê Mi giáng Son La Si giáng, lặp lại cho nhớ (DC-140)
     [0,None,0,12,None,0,8,None,7,None,8,7,None,5,1,None],[12,None,13,12,None,8,7,None,8,7,5,None,1,None,0,None]]
if K.get('dan'):
    for b,m in enumerate(K['muc']):
        for i,n_ in enumerate(CAU[b%4]):
            t=K['dau']+(b*4+i/4)*BEAT
            if n_ is None or any(a<=t<e+.05 for a,e in cam):continue
            k=K['dan']*(1 if i%4==0 else .78)*(.8 if m<2 else 1);gay(t,n_,k,-.2)
            if i in(0,3,6,8,12):gay(t,n_-12,k*.8,.2)                          # dây trầm đi kèm, giữ nhịp
            if m>=4:gay(t+.006,n_+12,k*.4,.4)
for b,m in enumerate(K['muc']):
    for loai,d in MAU[m].items():
        for i,c in enumerate(d):
            t=K['dau']+(b*4+i/4)*BEAT
            if c!='.' and not any(a<=t<e+.05 for a,e in cam):dat(t,loai,int(c)/9*{'to':1.1,'vua':.62,'nho':.22,'go':.2}[loai]*(1+.1*(i%4==0)))
    if b+1<len(K['muc']) and K['muc'][b+1]>m:                                # báo lên mức: hai phách dồn
        for i in range(8):
            t=K['dau']+(b*4+2+i/4)*BEAT
            if not any(a<=t<e+.05 for a,e in cam):dat(t,'vua',.2+.05*i)
if .4<K['dau']<1.5:                                                           # móc tai giây đầu (DC-136): nổ ngay khung 0, dồn nhanh dần, im một hơi rồi nổ đúng cú chạm đầu
    dat(.0,'to',1.7);dat(.004,'to',1.2);dat(.0,'vua',1.0);dat(.0,'go',.25);t=.2;b=.11
    while t<K['dau']-.13:u=t/K['dau'];dat(t,'vua',.2+.5*u);dat(t,'nho',.1+.14*u);t+=b;b*=.86
    dat(K['dau'],'to',1.6);dat(K['dau'],'vua',.95)
    def tram(t,f,dai,k):                                                     # tiếng kèn trầm điện ảnh tự tạo: nhiều dây răng cưa lệch nhau, mở sáng rồi đục dần, có nền siêu trầm tụt xuống
        n=int(dai*R);u=np.arange(n)/R;x=sum(2*((f*m*d*u+j*.37)%1)-1 for j,(m,d) in enumerate((m,d) for m in(1,2,3) for d in(.993,1,1.008)))/5
        sang=loc(x,60,1500)*np.exp(-u*5)[:]+loc(x,60,420);sau=np.sin(2*np.pi*np.cumsum(42+70*np.exp(-u/.09))/R)
        y=np.tanh(1.6*sang*np.minimum(1,u/.012)*np.exp(-u*2.6/dai)+1.1*sau*np.exp(-u*3/dai))*np.minimum(1,(dai-u)/.12);s=int(t*R);o[s:s+n]+=y[:,None]*k
    tram(0,73.42,K['dau']-.1,1.1);tram(K['dau'],73.42,1.5,1.0)               # nặng ngay khung đầu, im một hơi rồi nổ theo cú đá (DC-140)
for a,e in cam:                                                               # dồn rồi im rồi nổ
    t=a;j=0
    while t<e-.3:u=(t-a)/(e-.3-a);dat(t,'vua',.16+.5*u**1.6);dat(t,'nho',.05+.14*u);t+=BEAT/(4 if u<.6 else 6)
    dat(e,'to',1.5);dat(e,'vua',.8)
o=o[:N];L=int(2.2*R);u=np.arange(L)/R;ir=loc(rng.standard_normal((L,2)),180,7500)*np.exp(-u*4.2)[:,None]*np.minimum(1,u/.02)[:,None];ir/=np.sqrt((ir**2).sum(0))
v=o+.24*np.stack([fftconvolve(o[:,k],ir[:,k])[:N] for k in(0,1)],1)
v=np.tanh(v/np.percentile(np.abs(v),99.7)*.9)*.8
w=wave.open(sys.argv[2],'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(R);w.writeframes((v*32767).astype('<i2').tobytes());w.close();print('xong',sys.argv[2],f'{60/BEAT:.1f} bpm')
