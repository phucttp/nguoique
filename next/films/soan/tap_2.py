# Tập 2, bản 2: Thiếu Lâm (Xanh, 'a') đấu Cái Bang (Đỏ, 'b'), tay không. Viết lại 17/12/2026 sau khi người dùng chê bản 1 dở, góc máy dở, chiêu Giáng Long đơn giản.
#   Khung kịch bản của Codex, lỗi hình do Gemini chỉ: films/soan/tap_2.md. Bản 1 để so: films/tap_2_v1.json.
#   python -X utf8 tools/film/lam_phim.py tap_2          (danh sách nhịp: python -X utf8 films/soan/tap_2.py --soat)
# Cách viết: người ra đòn chính luôn đứng bên TRÁI, nhìn phải; người kia bên phải, mốc đầu ghi f=-1. Đỏ là người ra đòn thì bọc doi_vai(). nhip() tự lật trái phải cho khớp chỗ đứng.
#   Đòn của người bên phải bọc P_() (lật hướng, x truyền số âm).
# Luật của bản này: hai nhịp liền nhau phải khác cự ly hoặc độ cao; vòng ấn to chỉ dành cho năm cú đắt; máy mở rộng trước khi người bay.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import la_han_quyen as Q
from la_han_quyen import A,C,c,D,P,van,xong,PI2
from da import da_dep,da_sau,da_xoay,_quay
from cuoc import nhun,dap,quet,phi_cuoc
from chuong import chuong
from tay import lien_tay
from than import quay
from cuoc import chong
def P_(L):
    """Đòn của người đứng bên phải, nhìn trái."""
    for q in L:
        if 'x' in q:q['x']=-q['x'];q['f']=-q.get('f',1)
    return L
def doi_vai(m):
    """Viết với Đỏ bên trái ở chỗ 'a', trả về đúng vai: Xanh là a, Đỏ là b."""
    m['a'],m['b']=m['b'],m['a'];L={'a':'b','b':'a'}
    for k in('contacts','cues','phep','grips'):
        for q in m.get(k,[]):q['by']=L[q['by']]
    return m
def toi(L,t): return [q for q in L if q['t']<=t+1e-6]
def trung(t,x,kieu,xa,d):
    """Ăn đòn ở giờ t, chỗ x, bị đẩy xa px về phía d."""
    u,v={'mat':('nga_nhe','nga'),'bung':('gap','gap_sau'),'nguc':('nga_nhe','nga_thu')}[kieu]
    return [A(t-.02,x,'thu'),A(t+.08,x+18*d,u),A(t+.28,x+xa*d,v)]
def do(t,x,xa,d,lau=.34,**q):
    """Bắt chéo hai tay đỡ rồi trượt lùi xa px."""
    return [A(t-.1,x-6*d,'cheo',**q),A(t,x,'cheo',**q),A(t+lau*.5,x+xa*.72*d,'cheo',H=154,l=.34),A(t+lau,x+xa*d,'cheo',H=172)]
def H(t,by,to,part,**q): return C(t,by,to,part=part,**{**dict(short=30,low=-40,freeze=4,ang=0,kick=16,tudo=True),**q})
def V(t,by,to,part,**q): return H(t,by,to,part,**{**dict(short=40,low=60),**q})
def G(t,by,part,**q): return H(t,by,'handF',part,**{**dict(short=14,low=0,freeze=3,kick=12,quiet=True),**q})
def sang(t,by,part,to,k=.5,ang=0,to_=False):
    """Vệt khí quanh tay chân ra đòn và tia nổ nhỏ ở chỗ chạm. to_: cú đắt, có vòng ấn và sóng."""
    L=[P('khi',by,round(max(0,t-.16),3),round(t+.12,3),part=part,k=.9),P('no',by,t,round(t+(.42 if to_ else .24),3),part=to,k=k,ang=ang,vong=to_)]
    return L+([P('song',by,round(t+.03,3),round(t+.4,3),part=to,ang=ang,k=k*.8)] if to_ else [])
def vut(*ds): return [c(t,by,sfx='vut',k=k) for t,by,k in ds]
def xoay_lay_da(t,x0,x1,ten):
    """Đỏ xoay một vòng giấu tay rồi sấn tới: hai tay khoanh về hông, lưng lướt qua mặt đối thủ. Dài 0,5 giây, hết ở giờ t."""
    def m(dt,u,**q): return D(t=round(t+dt,3),x=round(x0+(x1-x0)*u,1),y=0,dang=f'dc_{ten}{dt}',**q)
    return [m(-.5,0,f=1,H=164,l=.2,nhin=1,hF=[96,40],hB=[-90,50],fF=[110,0],fB=[-110,0],face='grit'),m(-.36,.2,f=.9,H=150,l=.26,nhin=1,hF=[40,96],hB=[-60,90],fF=[92,0],fB=[-110,0]),
            m(-.22,.5,f=-.95,H=150,l=.12,nhin=1,duoi=.4,hF=[40,84],hB=[10,96],fF=[96,0],fB=[-100,0]),m(-.1,.8,f=-1,H=146,l=.2,nhin=1,duoi=.4,hF=[36,90],hB=[0,104],fF=[90,0],fB=[-110,0]),m(0,1,f=.95,H=142,l=.4,nhin=1,duoi=0,hF=[90,10],hB=[-60,104],fF=[84,0],fB=[-116,0])]

def phi_long():
    """Khung đầu Đỏ đang lộn vòng trên không, bổ song chưởng xuống. Xanh hạ tấn đỡ, tay sụp lệch, gót cày bụi trượt dài."""
    T=.52;r=PI2+1.95
    return doi_vai(xong('phi_long',
     [quay(0,-40,640,PI2+.75,cF=(60,170),cB=(-60,120),hF=[60,-150],hB=[-30,-150],dang='dc_lon2',face='grit'),quay(.16,50,640,PI2+1.05,cF=(60,170),cB=(-70,130),hF=[40,-120],hB=[-60,-130],dang='dc_lon3'),quay(.34,146,560,PI2+1.45,cF=(40,180),cB=(-40,150),hF=[40,-70],hB=[10,-80],dang='dc_bo0'),
      quay(T-.045,206,440,r-.06,cF=(20,236),cB=(-50,214),hF=[14,-150],hB=[-10,-174],dang='dc_bo1'),quay(T,222,420,r,cF=(16,240),cB=(-60,212),hF=[12,-176],hB=[-10,-174],hd=-.5,dang='dc_bo2',face='shout'),
      quay(T+.1,232,396,r+.04,cF=(16,236),cB=(-70,200),hF=[14,-170],hB=[-10,-168],dang='dc_bo3'),quay(T+.26,250,300,PI2+.8,cF=(70,130),cB=(-30,120),hF=[110,-20],hB=[-60,-60],dang='dc_bo4'),dap(T+.42,262,r=PI2),A(T+.62,372,'chay',r=PI2)],
     [A(0,600,'ma',f=-1,hF=[110,-60],hB=[70,-40]),A(.26,606,'cung',H=178,hF=[104,-104],hB=[84,-96]),A(.42,604,'cheo',H=166,hF=[110,-96],hB=[92,-92]),A(T,606,'cheo',H=160,hF=[104,-84],hB=[88,-80]),A(T+.12,650,'cheo',H=128,l=.3,hF=[70,90],hB=[-60,60]),A(T+.34,880,'quy'),A(T+.5,950,'quy'),A(T+.62,982,'gap',H=150)],
     [G(T,'a','handF',freeze=7,kick=34,quiet=False,ang=.9,zoom=.04)],
     vut((.36,'a',1.5))+[c(T,'b',dust=1.8),c(T+.2,'b',dust=1.8),c(T+.42,'a',land=1)],
     phep=[P('khi','a',-.1,.7,part='handF',k=1.3,vao=.01),P('khi','a',-.1,.7,part='handB',k=1.1,vao=.01),P('no','a',T,T+.4,part='handF',k=.8,ang=.9)]))
def phan_cuoc():
    """Đỏ chạm đất là bồi luôn một chưởng. Xanh gạt, mượn chính lực gạt xoay người tống gót trúng ngực. Đỏ văng cả khúc sân nhưng không té: lộn ngửa trọn một vòng theo đà văng, đáp chân, cày gót, hạ thế phản công. Xanh sấn theo."""
    T=1.12;K=dict(cF=(84,96),cB=(44,124))
    return xong('phan_cuoc',
     [A(0,0,'gap',H=150),A(.22,-6,'ma',H=168),A(.5,-14,'cheo',H=168),A(.56,-16,'cheo',H=164),A(.66,-58,'cheo',H=146,hF=[70,-120],hB=[60,-90])]+da_xoay(T,96,cao=318)[:-1]
      +[A(T+.62,170,'cung',f=1),A(T+.84,330,'chay',fF=[-60,30],fB=[90,0]),A(T+1.04,500,'chay')],
     [A(0,470,'chay',f=-1),A(.2,430,'nap',H=140)]+P_(chuong(.56,-330,'an_F',vao=.2,lui=80,thu=False))+[A(.82,372,'cung',f=-1,H=176),A(T-.04,420,'thu'),A(T+.03,432,'nga_nhe')]
      +P_([quay(T+.12,-520,262,-.6,hF=[130,-60],hB=[90,-90],cF=(120,170),cB=(80,190),dang='dc_lv1',face='hurt'),
           quay(T+.25,-660,372,-1.95,hF=[110,60],hB=[90,80],dang='dc_lv2',face='grit',**K),
           quay(T+.38,-800,398,-3.5,hF=[110,66],hB=[92,84],dang='dc_lv3',**K),
           quay(T+.5,-920,330,-4.9,hF=[90,30],hB=[-60,-60],dang='dc_lv4',cF=(96,130),cB=(20,160)),
           quay(T+.6,-1010,222,-5.85,hF=[110,-30],hB=[-110,-40],dang='dc_lv5',cF=(90,180),cB=(-40,200))])
      +[A(T+.69,1080,'ma_kep',y=0,H=112,l=.52,r=-PI2,hF=[96,150],hB=[-120,-60]),A(T+.86,1176,'ma_kep',H=118,l=.5,r=-PI2,hF=[104,140],hB=[-124,-40]),A(T+1.04,1200,'nap',r=-PI2,H=150)],
     [G(.56,'b','handF',quiet=False,ang=3.14),H(T,'a','neck','footB',short=30,low=34,power='heavy',freeze=7,kick=36,zoom=.06,nang=True)],
     vut((.48,'b',1),(T-.2,'a',.9),(T-.05,'a',1.6),(T+.25,'b',1))+[c(T,'a',slow=[.12,.34]),c(T+.69,'b',land=1.1,dust=1.8),c(T+.8,'b',dust=1.6),c(T+.84,'a',dust=1.3)],
     phep=sang(.56,'b','handF','handF',.35,3.14)+[P('khi','a',T-.4,T+.07,part='footB',k=1.4)]+sang(T,'a','footB','neck',.9,0,True))
def tiem_long():
    """Đỏ đuổi theo, phẩy cao hất tay đỡ ra rồi hụp dưới vai thọc sườn. Xanh gập người, lùi chéo."""
    return doi_vai(xong('tiem_long',
     [A(0,0,'chay'),A(.14,120,'chay',fF=[-60,30],fB=[90,0])]+chuong(.4,318,'nhu',vao=.16,lui=80,thu=False)+chuong(.8,362,'thoc',vao=.2,lui=40,giu=.14,stt=1),
     [A(0,610,'thu',f=-1),A(.26,600,'thu',hF=[84,-90],hB=[60,-70]),A(.4,598,'thu',hF=[84,-100],hB=[74,-88]),A(.48,618,'thu',hF=[10,-176],hB=[-70,-150],l=-.26),A(.58,628,'thu',hF=[0,-170],hB=[-80,-140],l=-.22),A(.78,640,'thu',hF=[20,-140],hB=[-70,-100],l=-.12)]+trung(.8,642,'bung',150,1)[1:],
     [G(.4,'a','handF',quiet=False),V(.8,'a','neck','handB',low=92,freeze=6,kick=26,zoom=.03)],
     vut((.32,'a',1),(.72,'a',1.3))+[c(.1,'a',sfx='dash',dust=1.2),c(.84,'b',dust=1.3)],
     phep=sang(.4,'a','handF','handF',.4)+sang(.8,'a','handB','neck',.6)))
def phi_cuoc_pha_vay():
    """Đỏ bồi một chưởng, Xanh khép tay đỡ rồi lấy đà phi cước xuyên tay đỡ. Đỏ cày gót trượt dài, sân mở toang."""
    T=1.24
    return xong('phi_cuoc_pha_vay',
     [A(0,0,'gap_sau'),A(.24,-10,'cheo'),A(.36,-12,'cheo'),A(.52,-60,'cheo',H=160),A(.76,-140,'cung')]+phi_cuoc(T,196,150,'F',270,da=330)+[A(T+.56,150,'cung')],
     [A(0,430,'thu',f=-1)]+P_(chuong(.36,-300,'an_F',vao=.2,lui=90))+[A(.72,330,'cung'),A(1.0,420,'thu',hF=[90,-60],hB=[60,-40])]+do(T,486,460,1,lau=.5),
     gian=[(T+.3,T+.56,.6)],contacts=[G(.36,'b','handF',quiet=False,ang=3.14),G(T,'a','footF',freeze=7,kick=32,quiet=False,zoom=.04)],
     cues=vut((.28,'b',1),(T-.1,'a',1.5))+[c(T-.17,'a',sfx='jump',dust=1.5),c(T+.06,'b',dust=1.8),c(T+.28,'b',dust=1.6),c(T+.29,'a',land=.8)],
     phep=sang(.36,'b','handF','handF',.4,3.14)+[P('anh','a',T-.28,T+.06,n=3,cach=3)]+sang(T,'a','footF','handF',.8,0,True))
def dan_ban_phach():
    """Dẫn, Bạn, Phách. Xanh dồn quyền nặng: cú đầu sạt qua ngực Đỏ, cú hai bay qua đầu. Cú ba bị Đỏ lách ra chộp cổ tay kéo luôn theo đà, Xanh chúi qua mất thế. Đỏ móc gót vào chân đang bước, Xanh khuỵu; Đỏ nhảy theo chặt cạnh tay xuống gáy."""
    def X(t,x,H_,l,**q): return D(t=t,x=x,y=0,H=H_,l=l,dang='dc_dn'+str(t),**q)
    return xong('dan_ban_phach',
     [A(0,0,'chay'),A(.16,180,'chay',fF=[-60,30],fB=[90,0])]+lien_tay([(.42,400,'B','cheo'),(.72,470,'F','thang'),(1.04,540,'B','cheo')],vao=.16,lui=90)
      +[X(1.18,640,176,.66,hd=-.1,hF=[40,80],hB=[176,14],fF=[150,0],fB=[-150,0],face='hurt'),X(1.34,780,160,.84,hd=-.2,hF=[120,70],hB=[160,40],fF=[130,0],fB=[-120,0]),
        X(1.52,890,150,.9,hF=[140,70],hB=[60,120],fF=[120,0],fB=[-92,0]),X(1.64,930,120,.98,hF=[130,110],hB=[-60,90],fF=[96,0],fB=[-190,70]),
        X(1.82,968,92,.74,hd=-.2,hF=[96,138],hB=[60,120],fF=[100,0],fB=[-150,0]),X(1.98,976,96,.66,hF=[96,134],hB=[40,130],fF=[100,0],fB=[-150,0]),
        X(2.1,1012,76,1.12,hd=.2,hF=[120,96],hB=[70,110],fF=[96,0],fB=[-176,0],face='hurt'),X(2.34,1040,84,.9,hF=[110,120],hB=[50,120],fF=[100,0],fB=[-160,0]),
        A(2.58,1060,'day',f=-1),A(2.76,1066,'thu',f=-1)],
     [A(0,700,'nap',f=-1,H=150),A(.24,640,'ma',f=-1),A(.42,632,'thu',l=-.5,hd=-.1,H=178,hF=[90,30],hB=[-60,-60]),A(.54,650,'thu',l=-.3,H=170),
      A(.72,700,'ma_kep',H=108,l=.5,hd=-.3,hF=[60,60],hB=[-90,20]),A(.84,726,'ma_kep',H=122,l=.4,z=60),
      A(1.04,752,'thu',H=178,l=-.1,z=140,hF=[120,-40],hB=[40,-20],nhin=1),A(1.2,652,'thu',H=160,l=-.3,z=130,f=.3,nhin=1,hB=[-80,40])]
      +[q for q in da_dep('ha',1.52,604,z=20) if q['t']>1.3]
      +[D(t=1.72,x=700,y=70,H=196,l=-.16,f=1,hF=[90,-30],hB=[-30,-172],fF=[84,70],fB=[-60,60],dang='dc_ph1',face='grit'),D(t=1.86,x=800,y=96,H=196,l=.06,f=1,hF=[80,-20],hB=[10,-176],fF=[90,80],fB=[-70,70],dang='dc_ph2'),
        D(t=1.955,hB=[130,40]),D(t=2.0,x=868,y=0,H=158,l=.5,f=1,hF=[-80,60],hB=[140,66],fF=[110,0],fB=[-130,0],dang='dc_ph3',face='shout'),D(t=2.12,x=872,y=0,H=146,l=.58,f=1,hF=[-90,50],hB=[130,90],fF=[112,0],fB=[-132,0],dang='dc_ph4'),
        A(2.36,790,'cung',f=1),A(2.6,690,'ma',f=1),A(2.76,640,'nap',f=1)],
     [C(1.04,'b','handB',part='handF',freeze=2,quiet=True,ang=0,kick=6,tudo=True),H(1.52,'b','footB','footF',short=12,low=0,freeze=4,kick=16),V(2.0,'b','neck','handB',low=20,freeze=5,kick=30,ang=1.2,guc=True,zoom=.03)],
     vut((.34,'a',1.1),(.64,'a',1.1),(.96,'a',1.2),(1.44,'b',1),(1.92,'b',1.2))+[c(.08,'a',sfx='dash',dust=1.2),c(1.04,'b',sfx='catch',k=1),c(1.2,'a',dust=1.3),c(1.64,'a',dust=1.4),c(2.02,'a',dust=1.5)],
     grips=[D(by='b',part='handF',to='handB',t0=1.04,t1=1.32)],
     phep=[P('anh','b',.5,1.2,n=2,cach=3)]+sang(1.52,'b','footF','footB',.5)+sang(2.0,'b','handB','neck',.7,1.2))
def bai_vi():
    """Thần Long Bãi Vĩ: Xanh đấm tới, Đỏ xoay người lách rồi quật một chưởng ngang như đuôi rồng, trúng sườn Xanh. Xanh gập người bay ngang, đập lưng xuống sàn."""
    T=.72
    return doi_vai(xong('bai_vi',
     [A(0,0,'nap')]+chuong(T,86,'day',vao=.2,lui=86,giu=.1,thu=False)[1:]+[A(T+.5,104,'ma'),A(T+.66,110,'nap')],
     [A(0,400,'cung',f=-1),A(.3,390,'nap'),A(.56,352,'dam'),A(T,350,'dam')]+[A(T+.06,392,'gap'),A(T+.26,462,'gap_sau')]+[A(T+.42,500,'nam',H=44),A(T+.54,516,'chong_tay'),A(T+.66,520,'chong_tay')],
     [H(T,'a','pelvis','handB',short=40,low=20,freeze=4,kick=30,zoom=.04)],
     vut((.48,'b',1),(T-.1,'a',1.5))+[c(T,'a',dust=1.6),c(T+.44,'b',land=1.3,dust=1.4)],
     phep=[P('khi','a',T-.34,T+.2,part='handB',k=1.2),P('no','a',T,T+.26,part='pelvis',k=.6,vong=False)],gian=[(0,.3,.45)]))
def quet_tra():
    """Đỏ sấn tới định bồi, Xanh đang chống tay quét luôn một vòng sát đất. Đỏ co gối nhảy qua, vừa đáp thì ăn cú xoay lưng đạp hậu, phải bắt chéo tay đỡ, trượt dài."""
    T=1.36
    return xong('quet_tra',
     [A(0,0,'chong_tay')]+quet(.46,30)[1:]+_quay('da_y',T,134,250,270,-.7,-46)+[A(T+.5,130,'cung',f=1)],
     [A(0,330,'nap',f=-1),A(.16,322,'nap',H=126),D(t=.34,x=330,y=110,H=190,f=-1,l=.3,hF=[110,-60],hB=[-90,-70],fF=[60,96],fB=[-40,80],dang='dc_nh1',face='grit'),D(t=.48,x=344,y=176,H=190,f=-1,l=.42,hF=[120,-50],hB=[-110,-60],fF=[66,120],fB=[-30,110],dang='dc_nh2'),
      D(t=.64,x=366,y=110,H=190,f=-1,l=.2,hF=[110,-20],hB=[-110,-30],fF=[70,60],fB=[-60,40],dang='dc_nh3'),A(.78,392,'nap',y=0,H=126),A(1.0,404,'thu')]+do(T,414,164,1,lau=.42)+[A(T+.5,580,'cheo',H=176)],
     [G(T,'a','footB',freeze=6,kick=28,quiet=False,zoom=.04)],
     vut((.36,'a',1.3),(T-.1,'a',1.5))+[c(.46,'a',dust=1.5),c(.24,'b',sfx='jump',dust=1.2),c(.76,'b',land=.8,dust=1),c(T+.06,'b',dust=1.8)],
     phep=[P('khi','a',.16,.64,part='footF',k=1.2)]+sang(T,'a','footB','handF',.7))
def kien_long():
    """Kiến Long Tại Điền: Đỏ lao vào ấn bụng rồi hai chưởng hất từ đất lên cằm, Xanh bay ngửa lên cao."""
    T=.84
    return doi_vai(xong('kien_long',
     [A(0,-102,'chay'),A(.14,-30,'chay',fF=[-60,30],fB=[90,0])]+chuong(.42,66,'an_F',lui=80,thu=False)+chuong(T,158,'hat',vao=.24,lui=60,giu=.1,thu=False,stt=2,ghim=.3)+[A(T+.6,164,'cung')],
     [A(0,348,'cung',f=-1),A(.26,356,'thu'),A(.41,358,'cheo'),A(.52,384,'cheo',H=160),A(.72,430,'thu',hF=[50,60],hB=[-60,50]),A(T-.02,438,'thu')]+toi(van(T,T+.92,438,960,440,dau='nhac',H=236,fF=[30,0],fB=[-20,0],nam=.12),T+1.26),
     [G(.42,'a','handF',quiet=False),H(T,'a','neck','handF',short=40,low=-40,ang=-1.35,power='heavy',freeze=7,kick=32,zoom=.05,nang=True)],
     vut((.34,'a',.9),(T-.08,'a',1.6))+[c(T-.2,'a',dust=1.5),c(T+.92,'b',land=1.7,dust=1.7,sfx='slam',k=.7)],
     phep=sang(.42,'a','handF','handF',.4)+[P('khi','a',T-.2,T+.3,part='handF',k=1.2),P('khi','a',T-.2,T+.3,part='handB',k=1.2)]+sang(T,'a','handF','neck',.8,-1.35,True),gian=[(T+.94,T+1.26,.5)]))
def diep_anh():
    """Xanh lao tới tống chưởng, chỉ trúng tàn ảnh. Đỏ đã lướt ra sau lưng vỗ vào gáy. Xanh chúi một bước mà tấn không vỡ, không cần quay lại, đạp hậu trúng bụng Đỏ bật văng."""
    return doi_vai(xong('diep_anh',
     [A(0,0,'cung',z=0),A(.24,10,'nap',z=0),A(.4,70,'chay',z=110),A(.54,270,'chay',z=190,fF=[-60,30],fB=[90,0]),A(.7,510,'chay',z=120),A(.84,690,'nap',f=-1,z=0),A(1.04,600,'chuong_lung',f=-1),A(1.16,596,'chuong_lung',f=-1),A(1.36,628,'cung',f=-1),A(1.56,618,'nap',f=-1),A(1.66,628,'gap',f=-1),A(1.86,790,'gap_sau',f=-1),A(2.1,930,'quy',f=-1)],
     [A(0,760,'day',f=-1),A(.2,660,'chay'),A(.36,480,'chay',fF=[-60,30],fB=[90,0])]+P_(chuong(.62,-300,'day',vao=.18,thu=False))+[A(.9,300,'ma',f=-1),A(1.04,296,'quay_lung',f=-1),A(1.2,252,'quay_lung',f=-1)]+[A(1.32,300,'ma',f=.1,H=178)]+toi(da_sau(1.62,352),1.83)+[A(2.06,350,'cung',f=1)],
     [V(1.04,'a','neck','handF',low=50,freeze=4,ang=3.14,kick=14,guc=True),H(1.62,'b','pelvis','footB',low=-44,freeze=7,kick=32,zoom=.05,power='heavy')],
     vut((.54,'b',1.1),(.96,'a',1),(1.54,'b',1.4))+[c(.1,'b',sfx='dash',dust=1.4),c(.48,'a',sfx='dash',k=1,dust=1),c(1.9,'a',dust=1.6)],
     phep=[P('anh','a',.42,.84,n=3,cach=5)]+sang(1.04,'a','handF','neck',.55,3.14)+sang(1.62,'b','footB','pelvis',.7,0,True),gian=[(0,.2,.6),(1.88,2.1,.6)]))
def rong_nuot_ho():
    """Xa nhau cả sân. Đỏ hạ tấn vận kình rồi bật cao bằng khinh công, rồng cuộn quanh người, lao chéo xuống đánh cận chiến. Xanh cắm tấn vững, hổ hiện sau lưng rồi thu thành vệt cuộn quanh thân, bung song chưởng đón nhưng bị xuyên qua, văng xa, quỵ gối."""
    T=1.9
    def bay(dt,x,y,**q): return D(t=round(dt,3),x=x,y=y,**q)
    return doi_vai(xong('rong_nuot_ho',
     [A(0,0,'quy'),A(.2,-30,'day'),A(.46,-52,'ma',hF=[70,-150],hB=[-80,-140]),A(.74,-56,'ho'),A(.96,-44,'ma_kep',H=116,l=.5,hF=[-84,44],hB=[-134,10]),
      bay(1.1,60,170,H=188,f=1,l=.34,hF=[56,-136],hB=[-66,-126],fF=[86,66],fB=[-96,44],dang='dc_rk1',face='grit'),
      bay(1.3,190,360,H=196,f=1,l=.44,hF=[36,-152],hB=[-48,-150],fF=[62,114],fB=[-74,92],dang='dc_rk2'),
      bay(1.46,300,430,H=200,f=1,l=.18,hF=[92,-124],hB=[18,-142],fF=[72,82],fB=[-82,62],dang='dc_rk3',face='shout'),
      bay(T-.26,420,300,H=190,f=1,l=-.22,hF=[150,-44],hB=[118,-62],fF=[112,34],fB=[-62,22],dang='dc_rk4'),
      bay(T-.1,500,130,H=184,f=1,l=-.36,hF=[176,8],hB=[150,-12],fF=[132,0],fB=[-80,0],dang='dc_rk5',face='shout'),
      bay(T,536,34,H=180,f=1,l=-.3,hF=[180,16],hB=[162,2],fF=[140,0],fB=[-92,0],dang='dc_rk6',face='shout'),
      A(T+.22,552,'nap',y=0,H=150,l=.3),A(T+.5,560,'ma'),A(T+.92,610,'chay',fF=[-60,30],fB=[90,0]),A(T+1.24,700,'chay')],
     [A(0,760,'cung',f=-1),A(.24,776,'cung'),A(.5,792,'ma'),A(.84,796,'ho_tay'),A(1.36,794,'ho_tay'),A(1.64,788,'nap',H=176),
      A(T-.06,784,'song_chuong',H=164,l=.34),A(T+.1,788,'song_chuong',H=160,l=.36)]
      +toi(van(T+.16,T+.86,792,1180,240,nam=.3),T+1.04)+[A(T+1.24,1250,'chong_tay')],
     [H(T,'a','neck','handF',short=40,low=24,power='heavy',freeze=8,kick=38,zoom=.07,nang=True,best=True)],
     vut((.62,'a',1.2),(T-.12,'a',1.7),(T-.2,'b',1.4))+[c(.5,'a',dust=1.2),c(.96,'a',sfx='jump',dust=1.6),c(T-.16,'b',dust=1.5),
       c(T,'a',stop=8,sfx='slam',k=1.4,slow=[.14,.36]),c(T+.22,'a',land=1.4,dust=1.7),c(T+.86,'b',land=1.8,dust=1.8,sfx='slam',k=.7)],
     phep=[P('tran','a',.2,1.15,k=1.1),
       P('rong','a',.3,1.12,kieu='hien',k=1.2,mo=.46,phai=True,sfx='rong_gam'),          # báo cường hóa TRƯỚC bí kỹ, rồi tắt
       P('khi','a',1.0,T+.22,part='footB',k=2.0),                 # rồng thu lại thành vệt, xoáy quanh một chân
       P('khi','a',1.06,T+.28,part='handF',k=1.4),
       P('tran','b',.6,1.6,k=1.05),
       P('ho','b',.84,1.56,kieu='hien',k=1.05,mo=.42,sfx='ho_gam'),
       P('khi','b',1.46,T+.14,part='than',k=1.55,thu='ho'),                   # hổ thu lại thành vệt, cuộn quanh thân như khiên
       P('khi','b',1.5,T+.12,part='handF',k=1.3,thu='ho'),
       P('no','a',T,T+.44,part='neck',k=.85,ang=.5,vong=False),P('song','a',T+.16,T+.6,part='neck',ang=.2,k=.95)],
     gian=[(.1,.5,.7),(T+.9,T+1.24,.4)]))

def lat_the():
    """Xanh thôi đuổi: gượng dậy rồi cắm tấn giữa sân, không nhích nửa bước. Đỏ lướt vờn đổi hướng hai lần, Xanh không xoay theo. Đỏ đành đánh thẳng một chưởng trúng ngực — Xanh chịu nguyên, gót không xê một pixel. Đỏ khựng, biết dưới đất đẩy không nổi, lùi hẳn ra lấy đà."""
    T=1.6;X=700
    return doi_vai(xong('lat_the',
     [A(0,0,'cung'),A(.26,110,'chay',fF=[-60,30],fB=[90,0]),A(.46,230,'chay'),A(.64,300,'nap',f=-1,H=168),
      A(.82,262,'chay',f=1,fF=[-60,30],fB=[90,0]),A(1.02,360,'chay'),A(1.2,432,'nap',H=166)]
      +chuong(T,X-292,'day',vao=.18,lui=0,giu=.24,thu=False,stt=1,ghim=.7)
      +[A(T+.3,X-296,'cung',H=176),A(T+.52,X-306,'thu',H=168,face='grit'),A(T+.78,X-350,'chay',f=-1,fF=[-60,30],fB=[90,0]),
        A(T+.98,X-440,'ma_kep',f=1,H=134,l=.36,face='grit')],
     [A(0,X,'chong_tay',f=-1),A(.3,X,'quy'),A(.58,X,'quy',H=122),A(.84,X,'ma',f=-1,H=172),A(1.14,X,'ma_kep',f=-1,H=166,l=.3),A(T-.1,X,'ma_kep',f=-1,H=164,l=.32),
      A(T,X,'cheo',f=-1,H=158,l=.36),A(T+.18,X,'cheo',f=-1,H=152,l=.4),A(T+.46,X,'ma_kep',f=-1,H=162,l=.32),A(T+.98,X,'ma',f=-1,H=170)],
     [H(T,'a','neck','handB',short=40,low=20,freeze=6,kick=0,zoom=.05)],
     vut((.58,'a',1.1),(T-.1,'a',1.6))+[c(.26,'a',sfx='dash',dust=1.3),c(.82,'a',sfx='dash',dust=1.2),
       c(T,'b',dust=1.9,sfx='slam',k=.9),c(T+.04,'b',dust=1.6)],
     phep=[P('khi','a',T-.5,T+.16,part='handB',k=1.4),P('tran','b',T-.46,T+.6,k=.92),P('khi','b',T-.3,T+.42,part='than',k=1.25,thu='ho')]
       +sang(T,'a','handB','neck',.7,0),
     gian=[(T+.02,T+.3,.5)]))

def da_xoay_chan_khong():
    """Lần thứ ba Đỏ bật cao bổ xuống, đúng thói quen đã gieo ở nhịp 1 và nhịp 9. Xanh không đuổi, cắm tấn ngước nhìn. Rời đất rồi thì đường bay khóa cứng: Xanh xoay 180 độ đá gót bắt trúng giữa trời. Đỏ văng, lộn ngửa chống hai tay xuống sàn lăn qua, bật dậy thế thấp."""
    T=1.5
    def bay(t,x,y,l,hF,hB,fF,fB,**q): return D(t=round(t,3),x=x,y=y,H=198,f=-1,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_bt'+str(round(t,2)),**q)
    return xong('da_xoay_chan_khong',
     [A(0,0,'ma',H=170),A(.36,0,'ma_kep',H=164,l=.1,hd=-.3),A(.72,0,'ma',H=168,l=-.06,hd=-.34),A(.94,2,'ma_kep',H=158,l=.2,hd=-.2)]+da_xoay(T,36,cao=404),
     [A(0,470,'ma_kep',f=-1,H=112,l=.5,hF=[-84,44],hB=[-134,10],face='grit'),bay(.14,458,90,.24,[60,-140],[-50,-130],[40,-10],[-60,-30]),bay(.36,440,330,.1,[70,-160],[-70,-120],[86,110],[-66,60],face='shout'),
      bay(.66,420,446,.16,[40,-166],[10,-172],[92,130],[-40,110]),bay(.96,402,424,.34,[10,-176],[-10,-170],[80,120],[-80,80]),bay(1.22,374,286,.5,[30,-172],[10,-176],[60,100],[-104,70],face='shout'),
      bay(T-.04,338,122,.52,[150,-40],[140,-30],[40,90],[-120,60]),bay(T+.05,344,112,-.3,[130,-50],[70,-100],[110,110],[-10,80],face='hurt')]
      +P_([quay(T+.18,-456,318,-.9,hF=[140,-70],hB=[90,-100],cF=(130,160),cB=(90,180),dang='dc_bl0',face='hurt'),
           quay(T+.32,-570,262,-2.1,hF=[120,40],hB=[100,60],cF=(90,110),cB=(50,130),dang='dc_bl1',face='grit'),
           chong(T+.45,-660,262,-3.2,(-640,-700),(-70,90),(30,120)),chong(T+.55,-720,232,-4.2,(-690,-740),(-120,20),(-60,60))])
      +[A(T+.72,800,'ma_kep',y=0,H=104,l=.5,r=-PI2,hF=[100,140],hB=[-90,60]),A(T+.9,836,'ma_kep',H=126,l=.44,r=-PI2)],
     [H(T,'a','neck','footB',low=-10,freeze=8,kick=36,ang=-.1,zoom=.06,nang=True,best=True)],
     vut((1.16,'b',1),(T-.1,'a',1.7))+[c(.06,'b',sfx='jump',dust=1.8),c(T,'a',slow=[.15,.36]),c(T+.47,'b',dust=1.4),c(T+.72,'b',land=1,dust=1.6)],
     phep=[P('khi','b',.8,T,part='handF',k=1.1),P('khi','a',T-.4,T+.05,part='footB',k=1.4)]+sang(T,'a','footB','neck',.9,-.1,True),gian=[(.3,.7,.8)])
def kim_than():
    """Đỏ gượng dậy, dốc nốt một chưởng tuyệt vọng. Xanh KHÔNG né, chỉ đưa một tay chặn gọn — lần thứ hai Đỏ đẩy không nổi. Tay kia vận hổ, hổ hiện sau lưng rồi thu thành vệt cuộn quanh thân. Một chưởng Kim Thân tống thẳng ngực, Đỏ bay hết khung. Xanh thu thế chắp tay, giữ nguyên dáng."""
    T=1.62;X=0
    return xong('kim_than',
     [A(0,X,'cung'),A(.3,X-6,'ma'),A(.6,X-10,'ma',hF=[130,-40],hB=[-70,70]),A(.78,X-12,'bat_tay',hB=[-80,70]),A(1.0,X-12,'bat_tay',hB=[-80,70],H=170),
      A(1.2,X-14,'ho'),A(1.44,X-16,'ho'),A(T,X+46,'chuong'),A(T+.34,X+58,'chuong'),A(T+.6,X+54,'chuong',H=180),
      A(T+.88,X+44,'chap_ma'),A(T+1.16,X+38,'chap_ma'),A(T+1.5,X+36,'chap')],
     [A(0,606,'ma_kep',f=-1,H=136,l=.36),A(.2,598,'ma',f=-1,H=164),A(.44,542,'chay',fF=[-60,30],fB=[90,0])]
      +P_(chuong(.78,-264,'an_B',vao=.2,lui=110,giu=.1,thu=False))
      +[A(1.02,330,'nga_nhe'),A(1.18,420,'nga_thu')]
      +P_(toi(chuong(T+.08,-346,'day',vao=.42,lui=68,thu=False,stt=1),T-.2))+[A(T-.02,360,'thu',hF=[60,40])]
      +toi(van(T,T+.96,360,980,330,nam=.8),T+1.44)+[A(T+1.5,1010,'nam',y=0)],
     [G(.78,'b','handB',freeze=4,kick=14,quiet=False,ang=3.14),H(T,'a','neck','handF',short=40,low=60,power='heavy',freeze=10,kick=42,zoom=.08,nang=True,best=True)],
     vut((.7,'b',1.1),(T-.08,'a',1.7))+[c(.2,'b',dust=1.1),c(1.16,'a',dust=1.2),c(T-.12,'a',dust=1.8),c(T,'a',slow=[.18,.38]),c(T+.96,'b',land=2.1,dust=2.1,sfx='slam',k=1)],
     phep=sang(.78,'b','handB','handF',.4,3.14)+[P('tran','a',.86,T+.4,k=1.1),
       P('ho','a',.9,T-.3,kieu='hien',k=1.08,mo=.56,sfx='ho_gam'),
       P('khi','a',T-.52,T+.36,part='than',k=1.6,thu='ho'),P('khi','a',1.0,T+.34,part='handF',k=1.75,thu='ho')]
       +sang(T,'a','handF','neck',1,0,True)[1:],
     gian=[(.9,1.4,.64)])

#    hàm, mã thức, lực, thế (dương: Xanh lên), hồi, góc máy nền. Bốn hồi: mở, Đỏ áp đảo, tuyệt lộ, lật. Không đổi chỗ nhịp tùy tiện: nhịp sau mở bằng đúng dáng nhịp trước để lại.
#    Luật nền: khinh công đổi hướng được khi còn chạm đất; bật lên rồi thì đường bay khóa cứng. Hồi 2 gieo, hồi 4 trả.
#    Máy quay để Auto-Camera lo (RANG_BUOC_PHIM.md). `moc` chỉ dùng ở mở màn, pha cường hóa và đòn kết. focus 0 nhìn Xanh, 1 nhìn Đỏ.
BO=[(phi_long,['GL2'],5,-1,1,dict(yaw=.5,pitch=.18,moc=[(0,dict(zoom=.86,focus=.62)),(.56,dict(zoom=1.0,focus=.46))])),
    (phan_cuoc,['LC12'],5,1,1,dict(yaw=-.34,pitch=.14)),
    (dan_ban_phach,['GL5'],4,-2,2,dict(yaw=-.3,pitch=.13)),
    (tiem_long,['GL4'],4,-1,2,dict(yaw=.2,pitch=.15)),
    (bai_vi,['GL6'],4,-1,2,dict(yaw=-.1,pitch=.2)),
    (quet_tra,['LC11'],3,1,2,dict(yaw=-.36,pitch=.2)),
    (kien_long,['GL3'],4,-2,2,dict(yaw=.3,pitch=.15)),
    (diep_anh,['LC11'],3,1,3,dict(yaw=.48,pitch=.2)),
    (rong_nuot_ho,['GL1','LH15'],5,-2,3,dict(yaw=.36,pitch=.15,moc=[(1.1,dict(zoom=.78,focus=.54)),(1.9,dict(zoom=.96,focus=.5))])),
    (lat_the,['GL4','LH8'],5,-1,4,dict(yaw=-.3,pitch=.16)),
    (da_xoay_chan_khong,['LC12'],4,2,4,dict(yaw=-.1,pitch=.15)),
    (kim_than,['LH10'],5,2,4,dict(yaw=.3,pitch=.16,moc=[(1.6,dict(zoom=1.02,focus=.4)),(3.0,dict(zoom=.92,focus=.3))]))]
if __name__=='__main__':
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    L=[q for q in BO if not chi or q[0].__name__ in chi]
    if sys.argv[1]=='--soat':
        import json as _j                                 # mốc giờ lấy từ bản đã dựng: phe_binh.py đọc cột này để chấm T1 và T2
        _p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','tap_2.json')
        _t={q['khoa'].split('#')[0]:(q['t0'],q['t1']) for q in _j.load(open(_p,encoding='utf8'))['so']} if os.path.exists(_p) else {}
        for i,(f,ma,luc,the,hoi,may) in enumerate(L):
            t0,t1=_t.get(f.__name__,(0,0))
            print(f"{i+1:2} | {t0:.1f}– {t1:.1f} | hồi {hoi} | {'+'.join(ma):12} | {f.__name__:22} | lực {luc} | thế {the:+d} | {f.__doc__}")
        sys.exit()
    J=Q.phim([q[0] for q in L],chinh=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json',phai=dict(a='thieulam',b='caibang'),
     nhip=[dict(ma=q[1],luc=q[2],the=q[3],hoi=q[4],may=q[5]) for q in L],xa_may={},khung=dict(side=745,max=1.25,min=.6,cao=520,y=400))      # max 1.16 chặn mọi cú dí cận: flow.js kẹp lens.zoom trong [min,max]. Nới lên 1.7 cho cận cảm xúc đọc được
    W=J['flow']['tall']['wide']                              # rồng hổ to gấp ba người: nới khung quanh lúc chúng hiện; hạ màn thì máy lại gần
    W+=[dict(t0=round(q['t0']-.1-u,3),t1=round(q['t1']+u*1.6,3),add=37) for u in(0,.2,.4) for q in J['flow']['phep'] if q['loai']=='rong' and q['t0']>1 or q['loai']=='ho' and q['by']=='a' and q['t0']>J['duration']-6]
    W.append(dict(t0=round(J['duration']-1.2,3),t1=J['duration'],add=-90))
    J['muc']=dict(dai=[22,32],motchieu=6)                               # combat ~30 giây theo quyết định 17/12, không phải phim 60 giây
    J['duration']=round(J['duration']+.85,3)                # đuôi giữ dáng kết: phim() chỉ cho 0,6 giây, luật DC-62 đòi >= 1,2
    J['flow']['mem']=True                                   # lớp thủ tục: tay, đầu tới trễ hơn hông và lưng bị đà kéo, xem MEM trong js/motion/flow.js
    J['flow']['datda']=True                                  # vết nứt lấy tông đá sàn thay vì ánh vàng Thiếu Lâm: sân đá đêm, nứt phải ra khe đá chứ không phải tia sáng
    J['flow']['banTay']=False                                # Đỏ vẽ đầu nét tròn như Xanh, không vẽ bàn tay mở có ngón
    # Nhạc theo đường căng, không chạy đều một mức. Bảng mức của kieu='co' (js/audio/audio.js dòng 389):
    #   0 nghỉ hẳn, còn gió và chuông · 1 thưa, dạo · 2 giục, dồn · 3 cao trào · 4 BI, chỉ đàn kéo · 5 dâng dần · 6 bung hết cỡ
    if not chi:                                              # giờ lấy từ bản dựng nên đổi nhịp thì nhạc tự theo. lvl 0 chỉ 0,6 giây: tắt lâu hơn nghe bị lãng (DC-65)
        N={q['khoa'].split('#')[0]:q['t0'] for q in J['so']};cham=lambda ten:max(q['t'] for q in J['flow']['contacts'] if N[ten]-.01<=q['t']<=next((v for v in sorted(N.values()) if v>N[ten]),99))
        J['music']['acts']=[D(t=round(t,2),lvl=l) for t,l in((0,1),(J['flow']['contacts'][0]['t'],2),(N['bai_vi'],3),(N['rong_nuot_ho']+.3,5),(cham('rong_nuot_ho')-.6,0),(cham('rong_nuot_ho'),6),(N['lat_the'],4),(N['da_xoay_chan_khong'],5),(cham('da_xoay_chan_khong'),6),(cham('kim_than')-.6,0),(cham('kim_than'),6),(cham('kim_than')+1.3,1))]
    json.dump(J,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
