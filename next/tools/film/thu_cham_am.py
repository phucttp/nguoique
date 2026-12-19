# Kiểm bộ chấm âm thanh: cố tình làm hỏng tiếng tập 2 theo từng kiểu, xem cham_am.py có bắt được không. Sửa cham_am.py xong thì chạy lại.
#   python -X utf8 tools/film/thu_cham_am.py       (cần out/tap_2_c_ban28.mp4)
import sys,json;sys.path.insert(0,'tools/film')
import numpy as np, cham_am as A
from scipy.signal import fftconvolve
SR=48000;x,S=A.lay('films/tap_2_c.json','out/tap_2_c_ban28.mp4');K=json.loads(A.CHUAN.read_text('utf8'))['day_du']
rng=np.random.default_rng(1);N=len(x);t=np.arange(N)/SR
def chay(ten,y):
    o,k=A.do(y,S);R=A.cham(o,K['so']);loi=A.ky_thuat(k,K['kt']);n=[q for q in R if q[2] is not None];d=A.diem_tong(R,loi)
    print(f"{ten:28} {d:4.0f} | {', '.join(q[1]+f'({q[2]})' for q in n if q[2]<100) or '-'} | {'; '.join(loi)}")
m=np.repeat(x,1,0);print('mẫu chạm trần',(np.abs(x)>=.999).sum(),'đỉnh',np.abs(x).max())
chay('nguyên bản',x);chay('nhỏ đi 2 dB',x*.79)
dr=np.zeros(N);
for b in np.arange(0,N/SR,.4):
    i=int(b*SR);n=min(N-i,int(.3*SR));u=np.arange(n)/SR;dr[i:i+n]+=np.sin(2*np.pi*400*u)*np.exp(-u*9)+.5*rng.standard_normal(n)*np.exp(-u*14)

for a in(.35,.7,1.):chay(f'thêm nhạc dồn, mức {a}',(x+a*dr[:,None])*.45)
chay('thêm ù nền',x*.6+.35*A.loc(rng.standard_normal((N,2)),3000,'lowpass'))
chay('tiếng trễ 80 ms',np.roll(x,int(.08*SR),0));chay('tiếng sớm 70 ms',np.roll(x,-int(.07*SR),0));chay('tiếng trễ 20 ms',np.roll(x,int(.02*SR),0))
L=A.muc(x.mean(1),.05);g=10**((-14-np.maximum(L,-45))/20*.8);G=np.interp(np.arange(N),np.arange(len(L))*A.HOP,g);chay('nén phẳng lì',x*G[:,None]*.5)
y=x.copy();y[:int(1.*SR)]*=.15;chay('giây đầu im',y)
y=x.copy()
for q,_ in S['cham'][::3]:
    i=int((q-.04)*SR);y[i:i+int(.2*SR)]*=.08
chay('mất tiếng 1/3 số cú',y)
y=x.copy();i0=int(S['cham'][6][0]*SR)-480;mau=x[i0:i0+int(.13*SR)].copy()
for q,_ in S['cham']:
    i=int(q*SR)-480;n=min(len(mau),N-i);y[i:i+n]=mau[:n]
chay('mọi cú cùng một tiếng',y);chay('chỉ còn tiếng trầm',A.loc(x,200,'lowpass'));chay('vỡ tiếng',np.clip(x*4,-1,1))
y=x.copy();y[int(12*SR):int(14*SR)]*=.01;chay('im 2 giây giữa phim',y)
y=x.copy()
for q in S['hut']:i=int((q-.15)*SR);y[i:i+int(.28*SR)]*=.1
chay('đòn hụt không có gió',y)
