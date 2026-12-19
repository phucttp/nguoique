"""Dựng bộ tiếng võ tay không theo video mẫu (Video/mau1.mp4): gió dồn lên trước cú chạm 0,2 giây, cú chạm phủ từ trầm tới trên 10 kHz, đuôi dài, có tiếng hét ra đòn. Ra js/audio/tieng_vo.js.
python -X utf8 tools/film/dung_tieng_vo.py <37 hits> <swishes> <RPG Kenney> <giọng HaelDB> js/audio/tieng_vo.js
Không lấy âm thanh của video mẫu, chỉ học cách dựng. Vì sao ghép lớp: xem DC-128, DC-129."""
import sys,subprocess,base64,numpy as np
from pathlib import Path
from imageio_ffmpeg import get_ffmpeg_exe
R=32000;hit,sw,rp,giong,ra=[Path(a) for a in sys.argv[1:6]];KHO={};RNG=np.random.default_rng(12)
def mau(ten):
    if ten not in KHO:
        f=next((hit if ten[:3]=='hit' else sw if ten[:3]=='swi' else giong if ten[0] in '123y' else rp).rglob(ten+'.*'))
        KHO[ten]=np.frombuffer(subprocess.run([get_ffmpeg_exe(),'-v','error','-i',str(f),'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    return KHO[ten]
def loc(x,a,b):                                                            # giữ dải a..b Hz, mép dốc mềm
    F=np.fft.rfft(np.r_[x,np.zeros(2048)]);f=np.fft.rfftfreq(len(x)+2048,1/R)+1e-9;return np.fft.irfft(F/np.sqrt(1+(a/f)**6)/np.sqrt(1+(f/b)**6))[:len(x)]
def cao(x,k):n=int(len(x)/k);return np.interp(np.arange(n)*k,np.arange(len(x)),x)      # k>1 cao và ngắn hơn
def lop(ten,db,a=20,b=15500,k=1,tre=0,dai=.4,tu_dinh=True,tat=.5):
    """Một lớp: cắt sát đỉnh, lọc dải, chỉnh cao độ, cân độ to rồi hạ db."""
    x=loc(cao(mau(ten),k),a,b);e=np.sqrt(np.convolve(x**2,np.ones(88)/88,'same'))
    i=max(0,int(np.argmax(e>e.max()*(.5 if tu_dinh else .08)))-int(.004*R));x=x[i:i+int(dai*R)].copy();h=min(44,len(x));x[:h]*=np.linspace(0,1,h);h=int(len(x)*tat);x[-h:]*=np.cos(np.linspace(0,np.pi/2,h))**2
    n=min(len(x),int(.09*R));return np.r_[np.zeros(int(tre*R)),x*10**(db/20)/(np.sqrt((x[:n]**2).mean())+1e-9)]
def rung(f0,f1,dai,db):                                                    # thân người cộng hưởng: nốt ngắn tụt giọng
    n=int(dai*R);u=np.arange(n)/R;f=f1+(f0-f1)*np.exp(-u/(dai*.22));return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-u/(dai*.28))*1.4*10**(db/20)
def chat(db,tat1=.012,tat2=.09):                                             # rắc sáng: nhiễu rất cao, nổ rồi tan, thứ làm cú đánh nghe sắc trên loa điện thoại
    n=int(.32*R);u=np.arange(n)/R;x=loc(RNG.standard_normal(n),2600,15500)*(np.exp(-u/tat1)+.28*np.exp(-u/tat2));return x*10**(db/20)/(np.sqrt((x[:int(.03*R)]**2).mean())+1e-9)
def ram(db,dai=.9,b=120):                                                    # rền đất sau đòn nặng
    n=int(dai*R);u=np.arange(n)/R;x=loc(RNG.standard_normal(n),34,b)*np.exp(-u/(dai*.3))*np.minimum(1,u/.01);return x*10**(db/20)/(np.sqrt((x[:int(.15*R)]**2).mean())+1e-9)
def gio(dinh,f0,f1,duoi=.09,q=.55):                                           # gió dồn: tần số và độ to cùng dâng tới `dinh` giây rồi tắt nhanh
    n=int((dinh+duoi*2.2)*R);N=1024;h=256;m=n//h+6;z=np.zeros(n+N*3);w=np.hanning(N);fr=np.fft.rfftfreq(N,1/R)+1
    for i in range(m):
        t=i*h/R;u=min(1,t/dinh);f=f0*(f1/f0)**(u**1.6) if t<=dinh else f1*np.exp(-(t-dinh)/duoi*.7);a=u**2.2 if t<=dinh else np.exp(-(t-dinh)/duoi*1.6)
        S=np.fft.rfft(RNG.standard_normal(N)*w)*(np.exp(-.5*(np.log2(fr/f)/q)**2)+.16*np.exp(-.5*(np.log2(fr/(f*4.5))/.8)**2));z[i*h:i*h+N]+=np.fft.irfft(S)*w*a
    return z[N//2:N//2+n]
def rung(f0,f1,dai,db):                                                    # thân người cộng hưởng: nốt ngắn tụt giọng
    n=int(dai*R);u=np.arange(n)/R;f=f1+(f0-f1)*np.exp(-u/(dai*.22));return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-u/(dai*.28))*1.4*10**(db/20)
def ghep(dich,*L):
    x=np.zeros(max(map(len,L)))
    for q in L:x[:len(q)]+=q
    e=max(np.sqrt((x[i:i+1600]**2).mean()) for i in range(0,max(1,len(x)-1600),220));x*=dich/e;return np.tanh(x*1.25)/1.25
B={}
def them(nhom,x):B.setdefault(nhom,[]).append(x)
DAM=['hit12','hit13','hit16','hit18','hit23','hit06'];DA=['hit20','hit34','hit26','hit25','hit01','hit24'];DO=['hit14','hit15','hit17','hit10'];NANG=['hit19','hit37','hit03','hit31']
S=['bookPlace1','bookPlace2','bookPlace3','bookClose'];V=['cloth1','cloth2','cloth3','cloth4']
for i in range(5):them('dam',ghep(.23,lop(DAM[i],0,60,15000,1+.05*(i%3),dai=.34),lop(S[i%4],0,170,1800,[.8,.92,.74,1.02,.86][i],dai=.18),chat(-5),rung([190,230,170,210,250][i],70,.2,-1)))
for i in range(5):them('mat',ghep(.23,lop(DAM[(i+1)%6],1,150,15500,1.12+.06*i,dai=.3),lop(S[(i+1)%4],-3,260,2400,1.2+.08*i,dai=.14),chat(0,.016,.11),lop('chop',-8,700,9000,.8+.1*i,tre=.004,dai=.1),rung(260+20*i,110,.14,-4)))
for i in range(5):them('da',ghep(.26,lop(DA[i],1,38,9000,.92,dai=.5),lop('footstep0'+str([0,1,2,3,7][i]),0,160,1600,.7+.05*(i%3),dai=.24),lop(V[i%4],-9,800,12000,1.15,dai=.26,tu_dinh=False),chat(-6,.014,.1),rung([150,170,140,160,145][i],48,.34,0)))
for i in range(5):them('do_tay',ghep(.19,lop(DO[i%4],0,180,14000,1.15+.07*i,dai=.22),lop('chop',-5,500,6000,[.55,.66,.78,.6,.72][i],dai=.1),lop(S[(i+2)%4],-2,240,1800,1.2+.08*(i%3),dai=.12),chat(-4,.009,.06),rung([250,290,230,270,310][i],120,.11,-4)))
for i in range(5):them('do_da',ghep(.23,lop('footstep0'+str([6,7,0,8,3][i]),0,140,2200,.82+.06*i,dai=.2),lop(DO[i%4],-2,120,14000,1,dai=.28),lop(DA[i],-3,40,260,dai=.34),chat(-7),rung([200,175,220,185,210][i],66,.24,-1)))
for i in range(4):them('nang',ghep(.32,lop(NANG[i],2,32,15000,.9,dai=.7),lop(S[i],-1,160,1700,.62+.05*i,dai=.26),lop('hit22',-2,30,150,.8,dai=.6),lop(DAM[i],-3,900,15000,tre=.004,dai=.24),chat(-2,.018,.15),ram(-9),rung([140,155,130,148][i],40,.5,1)))
them('cho',ghep(.4,lop('hit37',-3,32,14000,.84,dai=.6),lop('chop',4,350,9000,.5,dai=.2),lop('bookClose',6,180,2200,.62,dai=.3),lop('hit12',3,300,15000,.9,tre=.003,dai=.3),lop('footstep02',2,200,2500,.6,tre=.03,dai=.3),chat(3,.022,.2),ram(-7,1.2),rung(150,40,.5,-2)))
them('ko',ghep(.37,lop('hit19',1,32,15000,.8,dai=.9),lop('hit36',-1,32,500,.72,tre=.025,dai=.8),lop('chop',-4,700,9000,.68,dai=.14),lop('bookClose',-1,150,1500,.52,dai=.3),lop('hit12',-2,900,15000,tre=.002,dai=.26),chat(0,.022,.24),ram(-2,1.6,140),rung(125,32,.9,2)))
for i in range(4):them('gio_tay',ghep(.1,gio(.2,200+25*i,[1000,1250,850,1100][i])))
for i in range(4):them('gio_chan',ghep(.12,gio(.2,130+15*i,[620,740,540,680][i],.12),.5*lop(V[i],-24,500,12000,1.05,tre=.05,dai=.26,tu_dinh=False)))
for i in range(4):them('gio_ngan',ghep(.09,gio(.1,300,[1300,1600,1150,1450][i],.06)))
for i in range(3):them('gio_nang',ghep(.15,gio(.3,90,[560,680,480][i],.14,.7)))
for i in range(6):them('buoc',ghep(.14,lop('footstep0'+str([0,1,3,4,6,9][i]),0,60,6000,.85+.05*(i%3),dai=.2),rung(120,60,.1,-5)))
for i in range(3):them('roi',ghep(.28,lop('dropLeather',0,50,9000,.6+.08*i,dai=.45),lop(['hit02','hit21','hit35'][i],0,34,900,.8,dai=.6),lop('footstep0'+str(2+i),-3,150,3000,.65,tre=.05,dai=.28),lop(V[i],-9,700,12000,.9,tre=.03,dai=.35,tu_dinh=False),ram(-8,.8)))
# giọng: Xanh trầm, Đỏ cao hơn. Chỉ dùng ở vài cú lớn
for ten,f,k,dai in(('het_x1','1yell1',.9,.5),('het_x2','1yell16',.88,.5),('het_x3','1yell4',.86,.8),('het_d1','3yell3',1.02,.45),('het_d2','3yell4',1.04,.5),('het_d3','3yell5',1.0,.6),('dau_x','3grunt1',.85,.45),('dau_d1','3grunt4',1.05,.35),('dau_d2','3grunt5',1.0,.45)):them(ten,ghep(.16,lop(f,0,130,11000,k,dai=dai,tu_dinh=False,tat=.35)))
# linh thú (DC-134): cú chỏ rồng và cú chốt hổ. Bản cũ ghép tiếng chặt gỗ với gập sách nên nghe cộp, đơn giản. Nay: trống lớn + đất nứt + đá vụn rơi + rền dài, có vang riêng.
RNG=np.random.default_rng(77)
def chuan(x,db,ms=.15):n=max(1,int(ms*R));e=max(np.sqrt((x[i:i+n]**2).mean()) for i in range(0,max(1,len(x)-n),n//3));return x*10**(db/20)/(e+1e-9)
def trong(f0,dai,db):                                                        # mặt trống lớn: cao độ tụt lúc vừa gõ, các âm riêng của màng tròn, tiếng dùi ở đầu
    n=int(dai*R);u=np.arange(n)/R;x=sum(g*np.sin(2*np.pi*np.cumsum(f0*m*(1+.55*np.exp(-u/.035)))/R)*np.exp(-u/(dai*d)) for m,g,d in((1,1,.3),(1.59,.7,.2),(2.14,.5,.14),(2.65,.36,.1),(3.5,.26,.06),(4.9,.2,.035)))
    return chuan(x+.5*loc(RNG.standard_normal(n),500,5000)*np.exp(-u/.012),db)
def vun(db,so=34,dai=1.5):                                                   # đá vụn rơi lộp độp, thưa và nhỏ dần
    x=np.zeros(int((dai+.3)*R))
    for i in range(so):
        g=loc(cao(mau('footstep0'+str(RNG.integers(0,9))),RNG.uniform(.75,1.7)),380,8000);j=int(np.argmax(np.abs(g)));g=g[max(0,j-60):j+int(RNG.uniform(.03,.09)*R)].copy();g*=np.linspace(1,0,len(g))**1.5/(np.abs(g).max()+1e-9);t=.07+dai*RNG.random()**1.7;a=int(t*R);x[a:a+len(g)]+=g*np.exp(-t/(dai*.45))*RNG.uniform(.35,1)
    return chuan(x,db)
def chieng(f0,dai,db):                                                       # chuông đồng chùa: âm lệch nhau, ngân dài
    n=int(dai*R);u=np.arange(n)/R;return chuan(sum(g*np.sin(2*np.pi*f0*m*u+i)*np.exp(-u/(dai*d)) for i,(m,g,d) in enumerate(((1,1,.42),(1.003,.8,.42),(1.52,.6,.34),(2.01,.75,.3),(2.67,.45,.22),(3.34,.4,.16),(4.1,.3,.11),(5.3,.22,.07))))*np.minimum(1,u/.004),db)
def vang_(x,dai,db,cat=3200):                                                # vang sân rộng
    n=int(dai*R);u=np.arange(n)/R;h=loc(RNG.standard_normal(n),90,cat)*np.exp(-u*5.5/dai)*np.minimum(1,u/.02);N=len(x)+n;z=np.fft.irfft(np.fft.rfft(x,N)*np.fft.rfft(h,N),N);x=np.r_[x,np.zeros(n)];return x+z*np.sqrt((x**2).sum()/((z**2).sum()+1e-9))*10**(db/20)
def gam(L,duong,rung_,dai,db):                                               # gầm: giọng người thật kéo trầm xuống nhiều lớp, rung cổ họng, vỡ tiếng, thêm hơi thở. duong: [(giây, độ to)]
    n=int(dai*R);u=np.arange(n)/R;x=np.zeros(n)
    for ten,k,g,tre in L:
        v=loc(mau(ten),90,9000);e=np.sqrt(np.convolve(v**2,np.ones(800)/800,'same'));i=np.flatnonzero(e>e.max()*.12);v=cao(v[i[0]:i[-1]],k);v=v/(np.sqrt((v**2).mean())+1e-9)
        while len(v)<n:m=int(.12*R);w=np.linspace(0,1,m);v=np.r_[v[:-m],v[-m:]*(1-w)+v[len(v)//3:len(v)//3+m]*w,v[len(v)//3+m:]]      # nối vòng phần giữa cho đủ dài
        a=int(tre*R);x[a:]+=g*v[:n-a]
    ph=np.cumsum(rung_*(1+.16*np.sin(2*np.pi*2.3*u)+.1*loc(RNG.standard_normal(n),1,9)/.02*.02))/R;x*=1-.62*(ph%1)**1.4
    x=np.tanh(x*1.9)+.34*loc(RNG.standard_normal(n),260,3400)*(1-.5*(ph%1));return chuan(loc(x,48,8500)*np.interp(u,*zip(*duong)),db)
def linh(dich,tat,*L):x=ghep(dich,*L);h=int(tat*R);x[-h:]*=np.cos(np.linspace(0,np.pi/2,h))**2;return x
B['cho']=[linh(.4,1.1,vang_(sum_,2.0,-9)[:int(2.9*R)]) for sum_ in [ghep(.4,trong(52,1.5,1),trong(112,1.1,2),lop('hit19',1,40,9000,.62,dai=.9),lop('hit37',0,70,15000,.74,dai=.6),chat(1,.02,.24),ram(0,1.8,170),vun(-9),rung(170,38,.9,2))]]
B['ko']=[linh(.4,1.3,vang_(sum_,2.4,-8)[:int(3.3*R)]) for sum_ in [ghep(.4,trong(46,1.7,2),trong(96,1.2,2),trong(150,.8,-3),lop('hit19',2,34,12000,.58,dai=.9),lop('hit36',0,40,900,.66,tre=.02,dai=.8),lop('hit12',-1,900,15000,tre=.002,dai=.26),chat(1,.024,.28),ram(1,2.2,150),vun(-8,44,1.8),chieng(98,2.6,-7),rung(150,30,1.1,2))]]
them('rong',linh(.3,.9,vang_(gam([('1yell4',.4,1,0),('3yell5',.52,.6,.03),('2yell4',.3,.8,0),('3yell5',.95,.16,.1)],[(0,0),(.16,.5),(.5,1),(.75,.8),(1.3,.35),(2.0,0)],24,2.0,0),1.5,-10)[:int(2.9*R)]))
them('ho',linh(.32,.7,vang_(gam([('1yell16',.46,1,0),('1yell4',.34,1,0),('2yell7',.6,.45,.04)],[(0,0),(.09,.75),(.3,1),(.62,.9),(1.0,.4),(1.6,0)],33,1.6,0),1.2,-11)[:int(2.3*R)]))
ma=lambda x:base64.b64encode((np.clip(x,-.99,.99)*32767).astype('<i2').tobytes()).decode()
o=["'use strict';","// Bộ tiếng võ tay không, dựng bằng tools/film/dung_tieng_vo.py từ mẫu CC0: Independent.nu (37 hits), artisticdude (swishes), Kenney (RPG audio). Mono PCM16LE 32000 Hz.",'const TIENG_VO_THAT = {']
for k,L in B.items():o.append(f"  {k}: [\n"+",\n".join(f"    '{ma(x)}'" for x in L)+"\n  ],")
o.append('};');ra.write_text('\n'.join(o)+'\n','utf8',newline='\n')
for k,L in B.items():
    P=[];
    for x in L:F=np.abs(np.fft.rfft(x))**2;f=np.fft.rfftfreq(len(x),1/R);P.append([100*F[(f>=a)&(f<b)].sum()/F.sum() for a,b in((0,150),(150,600),(600,2500),(2500,16000))])
    print(f"{k:10}{len(L)} mẫu, trầm/giữa thấp/giữa cao/cao "+' '.join(f'{v:3.0f}' for v in np.mean(P,0)))
print(ra,ra.stat().st_size)
