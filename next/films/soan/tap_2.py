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
def P_(L):
    """Đòn của người đứng bên phải, nhìn trái."""
    for q in L:
        if 'x' in q:q['x']=-q['x'];q['f']=-q.get('f',1)
    return L
def doi_vai(m):
    """Viết với Đỏ bên trái ở chỗ 'a', trả về đúng vai: Xanh là a, Đỏ là b."""
    m['a'],m['b']=m['b'],m['a'];L={'a':'b','b':'a'}
    for k in('contacts','cues','phep'):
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
    """Khung đầu Đỏ đang lộn vòng trên không cùng rồng, bổ song chưởng xuống. Xanh hạ tấn đỡ, tay sụp lệch, gót cày bụi trượt dài."""
    T=.52;r=PI2+1.95
    return doi_vai(xong('phi_long',
     [quay(0,-40,640,PI2+.75,cF=(60,170),cB=(-60,120),hF=[60,-150],hB=[-30,-150],dang='dc_lon2',face='grit'),quay(.16,50,640,PI2+1.05,cF=(60,170),cB=(-70,130),hF=[40,-120],hB=[-60,-130],dang='dc_lon3'),quay(.34,146,560,PI2+1.45,cF=(40,180),cB=(-40,150),hF=[40,-70],hB=[10,-80],dang='dc_bo0'),
      quay(T-.045,206,440,r-.06,cF=(20,236),cB=(-50,214),hF=[14,-150],hB=[-10,-174],dang='dc_bo1'),quay(T,222,420,r,cF=(16,240),cB=(-60,212),hF=[12,-176],hB=[-10,-174],hd=-.5,dang='dc_bo2',face='shout'),
      quay(T+.1,232,396,r+.04,cF=(16,236),cB=(-70,200),hF=[14,-170],hB=[-10,-168],dang='dc_bo3'),quay(T+.26,250,300,PI2+.8,cF=(70,130),cB=(-30,120),hF=[110,-20],hB=[-60,-60],dang='dc_bo4'),dap(T+.42,262,r=PI2),A(T+.62,372,'chay',r=PI2)],
     [A(0,600,'ma',f=-1,hF=[110,-60],hB=[70,-40]),A(.26,606,'cung',H=178,hF=[104,-104],hB=[84,-96]),A(.42,604,'cheo',H=166,hF=[110,-96],hB=[92,-92]),A(T,606,'cheo',H=160,hF=[104,-84],hB=[88,-80]),A(T+.12,650,'cheo',H=128,l=.3,hF=[70,90],hB=[-60,60]),A(T+.34,880,'quy'),A(T+.5,950,'quy'),A(T+.62,982,'gap',H=150)],
     [G(T,'a','handF',freeze=7,kick=34,quiet=False,ang=.9,zoom=.04)],
     vut((.36,'a',1.5))+[c(T,'b',dust=1.8),c(T+.2,'b',dust=1.8),c(T+.42,'a',land=1)],
     phep=[P('khi','a',-.1,.7,part='handF',k=1.3,vao=.01),P('khi','a',-.1,.7,part='handB',k=1.1,vao=.01),P('rong','a',-.3,T+.42,kieu='vo',den=T+.36,vao=.01,ang=.75,part='handF',k=1.35,sfx='rong_gam'),P('no','a',T,T+.4,part='handF',k=.8,ang=.9)]))
def tiem_long():
    """Đỏ đuổi theo, phẩy cao hất tay đỡ ra rồi hụp dưới vai thọc sườn. Xanh gập người, lùi chéo."""
    return doi_vai(xong('tiem_long',
     [A(0,0,'chay'),A(.14,120,'chay',fF=[-60,30],fB=[90,0])]+chuong(.4,318,'nhu',vao=.16,lui=80,thu=False)+chuong(.8,362,'thoc',vao=.2,lui=40,giu=.14,stt=1),
     [A(0,610,'thu',f=-1),A(.26,600,'thu',hF=[84,-90],hB=[60,-70]),A(.4,598,'thu',hF=[84,-100],hB=[74,-88]),A(.56,612,'thu',hF=[40,-150],hB=[-60,-120],l=-.16),A(.78,640,'thu',hF=[20,-140],hB=[-70,-100],l=-.12)]+trung(.8,642,'bung',150,1)[1:],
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
def truy_kich():
    """Xanh đuổi, ba quyền liền tay rồi đá cao. Đỏ đỡ ba, ngửa người tránh cú đá."""
    return xong('truy_kich',
     [A(0,0,'chay'),A(.16,170,'chay',fF=[-60,30],fB=[90,0])]+lien_tay([(.44,420,'B','cheo'),(.66,470,'F','thang'),(.9,520,'B','moc')],vao=.16,lui=80)+[q for q in da_dep('mat',1.42,640) if q['t']>1.1],
     [A(0,760,'cheo',f=-1,H=160),A(.34,742,'cheo'),A(.44,746,'cheo'),A(.66,800,'cheo'),A(.82,820,'thu'),A(.9,810,'thu'),A(.98,822,'gap'),A(1.18,880,'gap_sau'),A(1.34,930,'thu',l=-.3,H=176),A(1.42,946,'thu',l=-.62,hd=-.2,H=150,hF=[120,20],hB=[-110,60],fF=[130,0],fB=[-90,0]),A(1.6,990,'thu',l=-.4,H=150,hF=[110,0],hB=[-120,40]),A(1.8,1040,'nap')],
     [G(.44,'a','handB'),G(.66,'a','handF',quiet=False),H(.9,'a','pelvis','handB',short=40,freeze=5,kick=22)],
     vut((.36,'a',.9),(.58,'a',.9),(.82,'a',1),(1.34,'a',1.4))+[c(.08,'a',sfx='dash',dust=1.2),c(.92,'b',dust=1.1)],
     phep=sang(.44,'a','handB','handF',.35)+sang(.66,'a','handF','handF',.35)+sang(.9,'a','handB','pelvis',.6)+[P('khi','a',1.24,1.6,part='footF',k=1.1)],gian=[(1.56,1.8,.5)])
def bai_vi():
    """Thần Long Bãi Vĩ: Xanh đấm tới, Đỏ rạp sát sàn một tay chống, chân quét vòng hất tung hai chân Xanh. Xanh đập lưng xuống sàn."""
    T=.72
    return doi_vai(xong('bai_vi',
     [A(0,0,'nap')]+quet(T,86)[1:]+[A(T+.5,104,'ma'),A(T+.66,110,'nap')],
     [A(0,400,'cung',f=-1),A(.3,390,'nap'),A(.56,352,'dam'),A(T,350,'dam'),A(T+.1,344,'bay_v',H=176,l=-.5,y=90,fF=[190,170],fB=[130,150]),A(T+.26,380,'bay_v',H=160,l=-.95,y=110,fF=[190,170],fB=[120,120]),A(T+.42,420,'nam',H=44),A(T+.54,436,'chong_tay'),A(T+.66,440,'chong_tay')],
     [H(T,'a','footF','footF',short=12,low=0,freeze=6,kick=20)],
     vut((.48,'b',1),(T-.1,'a',1.5))+[c(T,'a',dust=1.6),c(T+.44,'b',land=1.3,dust=1.4)],
     phep=[P('khi','a',T-.34,T+.2,part='footF',k=1.2),P('no','a',T,T+.26,part='footF',k=.6,vong=False)],gian=[(0,.3,.45)]))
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
     [G(.42,'a','handF',quiet=False),H(T,'a','neck','handF',short=40,low=-40,ang=-1.35,power='heavy',freeze=7,kick=32,zoom=.05)],
     vut((.34,'a',.9),(T-.08,'a',1.6))+[c(T-.2,'a',dust=1.5),c(T+.92,'b',land=1.7,dust=1.7,sfx='slam',k=.7)],
     phep=sang(.42,'a','handF','handF',.4)+[P('khi','a',T-.2,T+.3,part='handF',k=1.2),P('khi','a',T-.2,T+.3,part='handB',k=1.2)]+sang(T,'a','handF','neck',.8,-1.35,True),gian=[(T+.94,T+1.26,.5)]))
def diep_anh():
    """Đỏ lao tới vỗ trúng tàn ảnh. Xanh lướt ra sau lưng đánh một chưởng. Đỏ không quay lại, đạp hậu trúng bụng Xanh."""
    return xong('diep_anh',
     [A(0,0,'day',z=0),A(.24,10,'cung',z=0),A(.4,70,'chay',z=110),A(.54,270,'chay',z=190,fF=[-60,30],fB=[90,0]),A(.7,510,'chay',z=120),A(.84,690,'nap',f=-1,z=0),A(1.04,600,'chuong_lung',f=-1),A(1.16,596,'chuong_lung',f=-1),A(1.36,628,'cung',f=-1),A(1.56,618,'nap',f=-1),A(1.66,628,'gap',f=-1),A(1.86,760,'gap_sau',f=-1),A(2.1,860,'quy',f=-1)],
     [A(0,760,'cung',f=-1),A(.2,640,'chay'),A(.36,470,'chay',fF=[-60,30],fB=[90,0])]+P_(chuong(.62,-300,'gat_suon',vao=.18,thu=False))+[A(.9,300,'thu',f=-1),A(1.04,296,'quay_lung',f=-1),A(1.2,236,'quay_lung',f=-1)]+[A(1.32,300,'thu',f=.1,H=190)]+toi(da_sau(1.62,352),1.83)+[A(2.06,350,'cung',f=1)],
     [V(1.04,'a','neck','handF',low=50,freeze=5,ang=3.14,kick=20,guc=True),H(1.62,'b','pelvis','footB',low=-44,freeze=7,kick=30,zoom=.04)],
     vut((.54,'b',1.1),(.96,'a',1),(1.54,'b',1.4))+[c(.1,'b',sfx='dash',dust=1.2),c(.48,'a',sfx='dash',k=1,dust=1),c(1.9,'a',dust=1.4)],
     phep=[P('anh','a',.42,.84,n=3,cach=5)]+sang(1.04,'a','handF','neck',.55,3.14)+sang(1.62,'b','footB','pelvis',.6),gian=[(0,.2,.6),(1.88,2.1,.6)])
def rong_nuot_ho():
    """Xa nhau cả sân, hai bên cùng vận công. Đỏ xoay một vòng đẩy Kháng Long, Xanh phóng hổ đón. Hổ vỡ, rồng xuyên qua, Xanh văng xa, quỵ gối."""
    T=1.5
    return doi_vai(xong('rong_nuot_ho',
     [A(0,0,'cung'),A(.22,-40,'ma_kep'),A(.46,-60,'ma',hF=[70,-150],hB=[-80,-140]),A(.78,-62,'ho')]+xoay_lay_da(T-.16,-60,80,'kl')[1:]+chuong(T,190,'day',vao=.12,lui=90,giu=.16,thu=False,stt=1,ghim=.5)+[A(T+.62,200,'nap'),A(T+.9,270,'chay',fF=[-60,30],fB=[90,0]),A(T+1.2,390,'chay')],
     [A(0,760,'quy',f=-1),A(.22,776,'day'),A(.5,790,'ma'),A(.74,794,'ho_tay'),A(1.16,790,'ho_tay'),A(1.34,776,'nap'),A(T-.02,720,'song_chuong',H=164,l=.34),A(T+.14,726,'song_chuong',H=160,l=.36)]+toi(van(T+.2,T+.88,736,1120,240,nam=.3),T+1.06)+[A(T+1.2,1190,'chong_tay')],
     [],
     vut((T-.1,'a',1.6),(T-.08,'b',1.3))+[c(.5,'a',dust=1.2),c(T-.14,'a',dust=1.8),c(T-.14,'b',dust=1.4),c(T,'a',stop=8,sfx='slam',k=1.4,slow=[.14,.34]),c(T+.2,'b',dust=1.6,sfx='hit',k=1),c(T+.88,'b',land=1.8,dust=1.8,sfx='slam',k=.7)],
     phep=[P('tran','a',.2,T+.2,k=1.1),P('rong','a',.24,T-.06,kieu='hien',k=1.25,sfx='rong_gam'),P('khi','a',.6,T+.2,part='handB',k=1.3),P('ho','b',.5,T-.2,kieu='hien',k=1.1,sfx='ho_gam'),P('khi','b',1.,T+.1,part='handF',k=1.1),
       P('ho','b',T-.24,T+.1,kieu='vo',den=.24,k=.95,giua=True),P('rong','a',T-.12,T+.62,kieu='vo',den=.32,ang=0,part='neck',k=1.25),P('no','a',T,T+.4,k=1,giua=True,ang=0),P('song','a',T+.2,T+.6,part='neck',ang=0,k=.9)],gian=[(.1,.46,.7),(T+.92,T+1.2,.4)]))
def lat_the():
    """Đỏ thừa thắng lao cả sân, xoay giấu chưởng rồi vọt lên. Xanh chỉ đưa một tay gạt, chui dưới tay Đỏ ra sau. Đỏ lỡ đà, quay lại thì ăn móc bụng và đấm thẳng."""
    T=.76
    return doi_vai(xong('lat_the',
     [A(0,314,'chay'),A(.14,430,'chay',fF=[-60,30],fB=[90,0])]+xoay_lay_da(T-.14,470,690,'vl')[1:]+chuong(T,790,'vot_len',vao=.1,lui=80,giu=.08,thu=False,stt=2)+[A(T+.24,1010,'chay',l=.7),A(T+.42,1130,'cung',l=.5),A(T+.56,1170,'quay_lung',f=.2,l=.2),A(T+.68,1176,'thu',f=-1,l=-.1)]+trung(T+.82,1180,'bung',60,1)[1:]+trung(T+1.16,1250,'mat',190,1)[1:]+[A(T+1.7,1460,'nga_thu')],
     [A(0,1084,'chong_tay',f=-1),A(.2,1080,'quy'),A(.44,1080,'quy',H=110),A(.6,1084,'thu',H=160),A(T-.06,1080,'cung',H=170,hF=[110,-50],hB=[40,70]),A(T+.02,1074,'cung',H=150,hF=[110,-100],hB=[40,70]),
      A(T+.12,1010,'nap',H=104,l=.66,z=150,hF=[90,60],hB=[-80,40],fF=[130,0],fB=[-150,0]),A(T+.26,860,'nap',H=110,l=.5,z=190,fF=[120,0],fB=[-150,0]),A(T+.42,820,'ma',H=150,z=90,f=.3),A(T+.56,850,'nap',f=1,z=0)]+lien_tay([(T+.82,922,'B','moc'),(T+1.16,988,'F','thang')],vao=.18,lui=70)+[A(T+1.5,990,'cung',f=1)],
     [G(T,'a','handB',ang=-.5,quiet=False),H(T+.82,'b','pelvis','handB',short=40,freeze=7,kick=28,zoom=.05),H(T+1.16,'b','neck','handF',short=36,low=-34,freeze=5,kick=26)],
     vut((T-.08,'a',1.4),(T+.74,'b',1.3),(T+1.08,'b',1.2))+[c(.04,'a',sfx='dash',dust=1.4),c(T+.1,'b',sfx='dash',dust=1.1),c(T+.46,'a',dust=1.7),c(T+1.3,'a',dust=1.4)],
     phep=[P('khi','a',T-.4,T+.14,part='handB',k=1.2)]+sang(T,'a','handB','handF',.4,-.5)+sang(T+.82,'b','handB','pelvis',.8,0,True)+sang(T+1.16,'b','handF','neck',.5),gian=[(T+1.36,T+1.7,.6)]))
def da_xoay_chan_khong():
    """Đỏ hết đường dưới đất nên bật cao bổ xuống. Xanh ngoái qua vai, xoay 180 độ đá cao bắt trúng giữa trời. Đỏ rơi, chống tay gượng."""
    T=1.5
    return xong('da_xoay_chan_khong',
     [A(0,0,'cung')]+lien_tay([(.3,120,'B','cheo'),(.52,170,'F','thang')],vao=.16,lui=80)+[A(.84,60,'ma')]+toi(da_xoay(T,116,cao=404),T+.34)+[A(T+.52,128,'cung',f=1,H=176),A(T+.8,132,'cung',f=1)],
     [A(0,440,'nga_thu',f=-1),A(.2,440,'cheo'),A(.3,446,'cheo'),A(.52,500,'cheo'),A(.66,560,'thu'),A(.8,580,'nap',H=130),A(.9,566,'nap',H=120),D(t=1.05,x=520,y=170,H=200,f=-1,l=.3,hF=[60,-150],hB=[20,-160],fF=[40,110],fB=[-70,70],dang='dc_bt1',face='grit'),D(t=1.26,x=456,y=250,H=200,f=-1,l=.46,hF=[60,-160],hB=[20,-166],fF=[60,130],fB=[-90,80],dang='dc_bt2'),D(t=T-.04,x=416,y=120,H=200,f=-1,l=.4,hF=[150,-70],hB=[140,-60],fF=[60,110],fB=[-100,70],dang='dc_bt3',face='shout')]
      +[D(t=T+.06,x=424,y=124,H=200,f=-1,l=-.3,hF=[120,-60],hB=[60,-110],fF=[90,110],fB=[-30,80],dang='dc_bt4',face='hurt'),D(t=T+.24,x=560,y=150,H=180,f=-1,l=-.95,hF=[130,-70],hB=[70,-100],fF=[180,120],fB=[120,60],dang='dc_bt5'),A(T+.46,690,'nam',y=0),A(T+.66,740,'nam',y=0),A(T+.86,750,'chong_tay',y=0)],
     [G(.3,'a','handB'),G(.52,'a','handF',quiet=False),H(T,'a','neck','footB',low=-10,freeze=8,kick=34,ang=-.1,zoom=.05)],
     vut((.22,'a',.9),(.44,'a',.9),(1.2,'b',1),(T-.08,'a',1.6))+[c(.9,'b',sfx='jump',dust=1.5),c(T+.46,'b',land=1.6,dust=1.6,sfx='slam',k=.7)],
     phep=sang(.3,'a','handB','handF',.35)+sang(.52,'a','handF','handF',.35)+[P('khi','b',.98,T,part='handF',k=1.1),P('khi','a',T-.36,T+.26,part='footB',k=1.4)]+sang(T,'a','footB','neck',.9,-.1,True),gian=[(T+.52,T+.86,.45)])
def kim_than():
    """Đỏ gượng dậy đánh nốt một chưởng. Xanh chặn bằng một tay, tay kia vận hổ, rồi một chưởng cùng hổ xuyên qua. Đỏ văng hết khung, nằm yên. Xanh thu thế."""
    T=1.66
    return xong('kim_than',
     [A(0,0,'cung'),A(.3,-10,'ma'),A(.56,-12,'ma',hF=[130,-40],hB=[-70,70]),A(.74,-14,'bat_tay',hB=[-80,70]),A(.92,-40,'bat_tay',hB=[-80,70],H=170),A(1.12,-50,'ho'),A(1.38,-54,'ho'),A(T,46,'chuong'),A(T+.34,58,'chuong'),A(T+.6,54,'chuong',H=180),A(T+.86,44,'chap_ma'),A(T+1.3,40,'chap_ma'),A(T+1.55,36,'chuong_thu'),A(T+1.75,36,'chuong_thu')],
     [A(0,590,'chong_tay',f=-1),A(.24,580,'day'),A(.42,500,'chay')]+P_(chuong(.74,-264,'an_B',vao=.2,lui=110,giu=.1,thu=False))+[A(.96,330,'nga_nhe'),A(1.12,420,'nga_thu')]+P_(toi(chuong(T+.08,-346,'day',vao=.42,lui=68,thu=False,stt=1),T-.2))+[A(T-.02,360,'thu',hF=[60,40])]+toi(van(T,T+.86,360,820,330,nam=.8),T+1.6),
     [G(.74,'b','handB',freeze=4,kick=16,quiet=False,ang=3.14),H(T,'a','neck','handF',short=40,low=60,power='heavy',freeze=10,kick=40,zoom=.08)],
     vut((.66,'b',1.1),(T-.08,'a',1.7))+[c(1.1,'a',dust=1.2),c(T-.12,'a',dust=1.8),c(T,'a',slow=[.16,.35]),c(T+.86,'b',land=2.1,dust=2.1,sfx='slam',k=1)],
     phep=sang(.74,'b','handB','handF',.4,3.14)+[P('tran','a',.8,T+.4,k=1.1),P('ho','a',.86,T-.02,kieu='hien',k=.95,sfx='ho_gam'),P('khi','a',.9,T+.3,part='handF',k=1.4),P('ho','a',T-.06,T+.56,kieu='vo',den=.3,k=1.25,sfx='ho_gam')]+sang(T,'a','handF','neck',1,0,True)[1:],gian=[(0,.4,.7),(1.0,1.4,.6)])
#    hàm, mã thức, lực, thế, hồi, góc máy (yaw rad, pitch rad, zoom tối đa)
BO=[(phi_long,['GL2'],5,-1,1,dict(yaw=.5,pitch=.15)),(tiem_long,['GL4'],4,-2,1,dict(yaw=.2,pitch=.15)),(phi_cuoc_pha_vay,['LC21'],4,1,1,dict(yaw=-.3,pitch=.15)),
    (truy_kich,['LH5','LC12'],3,2,1,dict(yaw=-.42,pitch=.12)),(bai_vi,['GL6'],4,-1,2,dict(yaw=-.1,pitch=.24)),(quet_tra,['LC11'],3,1,2,dict(yaw=-.36,pitch=.2)),(kien_long,['GL3'],4,-2,2,dict(yaw=.3,pitch=.15)),
    (diep_anh,['LH11'],3,-1,2,dict(yaw=.48,pitch=.2)),(rong_nuot_ho,['GL1','LH15'],5,-2,3,dict(yaw=.36,pitch=.15)),(lat_the,['GL4','LH8'],5,2,3,dict(yaw=-.3,pitch=.16)),
    (da_xoay_chan_khong,['LC12'],4,2,4,dict(yaw=-.1,pitch=.15)),(kim_than,['LH10'],5,2,4,dict(yaw=.3,pitch=.16))]
if __name__=='__main__':
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    L=[q for q in BO if not chi or q[0].__name__ in chi]
    if sys.argv[1]=='--soat':
        for i,(f,ma,luc,the,hoi,may) in enumerate(L):print(f"{i+1:2} | hồi {hoi} | {'+'.join(ma):12} | {f.__name__:22} | lực {luc} | thế {the:+d} | {f.__doc__}")
        sys.exit()
    J=Q.phim([q[0] for q in L],chinh=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json',phai=dict(a='thieulam',b='caibang'),
     nhip=[dict(ma=q[1],luc=q[2],the=q[3],hoi=q[4],may=q[5]) for q in L],xa_may={},khung=dict(side=700,max=1.16,min=.6,cao=520))
    W=J['flow']['tall']['wide']                              # rồng hổ to gấp ba người: nới khung quanh lúc chúng hiện; hạ màn thì máy lại gần
    W+=[dict(t0=round(q['t0']-.1-u,3),t1=round(q['t1']+u*1.6,3),add=37) for u in(0,.2,.4) for q in J['flow']['phep'] if q['loai']=='rong' and q['t0']>1 or q['loai']=='ho' and q['by']=='a' and q['t0']>J['duration']-6]
    W.append(dict(t0=round(J['duration']-1.2,3),t1=J['duration'],add=-90))
    json.dump(J,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
