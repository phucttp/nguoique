# Giáng Long Chưởng, Cái Bang tay không: thức 1, 2, 3, 4, 6 theo ảnh anh/CaiBang_TayKhong (người dùng duyệt 17/12/2026). Thức 5, 7, 8, 9, 10 chờ ảnh.
#   python -X utf8 films/soan/giang_long.py films/giang_long.json [--chi khang_long,phi_long]
# Trong bộ này nhân vật 'a' (bên trái, ra chiêu) là Đỏ Cái Bang, 'b' là Xanh. Mỗi thức ba đòn: hai đòn mở, vận rồng, đòn kết.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import la_han_quyen as Q
from la_han_quyen import A,B,C,c,D,P,van,roi,xong,PI2,rut
from la_han_cuoc import day,sap,don,thu,H,K,vut,cham
from da import da_xoay,_quay
from cuoc import nhun,dap,quet,len_goi
from chuong import chuong,thuc_goi,song_khong
from than import quay
# Vỗ ngực sườn thì nhắm 'neck' với low 70 tới 90: ngang vai Đỏ, tay mới duỗi thẳng được. Nhắm 'pelvis' là tay chúc xuống và hai đầu chụm vào nhau.
def T_(t,to,part,**q): return H(t,to,part,**{**dict(short=40,low=-40),**q})
def rong(t0,T,part,to='neck',ang=0,k=1.,kh=1.45):
    """Vận rồng từ t0: rồng hiện sau lưng uốn mình, tan ngay trước đòn kết rồi phóng xuyên qua người Xanh ở giờ T theo hướng ang."""
    return [P('tran','a',t0,round(T+.1,3),k=1.1),P('an','a',t0,round(T-.14,3),n=6),P('rong','a',round(t0+.04,3),round(T-.1,3),kieu='hien',k=k,sfx='rong_gam'),P('khi','a',round(t0+.1,3),round(T+.25,3),part=part,k=1.6),
            P('rong','a',round(T-.2,3),round(T+.42,3),kieu='vo',den=.2,ang=ang,part=to,k=k*1.06),P('no','a',T,round(T+.5,3),part=to,k=kh),P('song','a',round(T+.04,3),round(T+.55,3),part=to,ang=ang,k=1.2)]
def khang_long():
    """Thức 1, Kháng Long Hữu Hối: gạt quyền vỗ sườn, ghì vai thúc gối, dồn lực rồi một chưởng đẩy văng."""
    T=2.5
    return xong('gl_khang_long',
     [A(0,0,'chuong_thu',r=0)]+chuong(.5,96,'gat_suon')+thuc_goi(1.16,312)+[A(1.62,230,'ho'),A(2.06,222,'ho')]+chuong(T,322,'day',vao=.24,lui=120,giu=.16,thu=False,stt=1,ghim=.44)+[A(T+.7,320,'chuong_thu'),A(T+1.4,320,'chuong_thu')],
     [B(0,420,'thu'),B(.32,394,'dam'),B(.47,392,'dam'),D(B(.6,404,'nga_nhe'),hF=[110,-120],hB=[-90,60]),B(.78,440,'nga'),B(1.0,456,'thu')]+day(1.16,462,'bung',120)+[B(1.72,606,'gap_sau'),B(2.0,664,'nga_thu'),B(2.26,662,'thu'),B(T-.02,622,'thu')]+van(T,T+.78,622,1180,250),
     [T_(.5,'neck','handB',low=44),H(1.16,'pelvis','kneeB',short=20,low=-50,freeze=4,kick=20),K(T,'neck','handB',short=40,low=84,ang=-.1)],
     vut((.42,1),(1.08,1),(T-.08,1.5))+[c(.34,'b',sfx='vut',k=.8),c(1.0,'a',dust=.8),c(T-.1,'a',dust=1.6),cham(T),roi(T+.78,1.8)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.5,'handB','neck')+don(1.16,'footB','pelvis',.9)+rong(1.5,T,'handB')+thu(T+.7,T+1.4))
def phi_long():
    """Thức 2, Phi Long Tại Thiên: chạy đà gối bay, chạm đất bật tiếp vỗ hai chưởng, lộn vòng rồi bổ song chưởng từ trời xuống."""
    T=2.86;r=PI2+1.95
    return xong('gl_phi_long',
     [A(0,-190,'cung',r=0),A(.16,-120,'chay'),nhun(.32,10)]+len_goi(.58,224)+[D(dap(.8,262,H=176),hF=[-60,40],hB=[-120,10])]+song_khong(1.12,262,84)+[dap(1.46,276),A(1.68,250,'ho'),A(2.06,240,'ho'),nhun(2.2,250,r=0),
      quay(2.34,300,330,1.4,cF=(60,90),cB=(16,70),hF=[70,60],hB=[50,80],dang='dc_lon1',face='grit'),quay(2.46,356,470,3.5,cF=(64,84),cB=(20,66),hF=[70,60],hB=[50,80],dang='dc_lon2'),quay(2.6,384,500,5.7,cF=(50,130),cB=(-10,110),hF=[60,-60],hB=[20,-70],dang='dc_lon3'),
      quay(2.74,402,440,r-.7,cF=(40,180),cB=(-40,150),hF=[40,-70],hB=[10,-80],dang='dc_bo0'),
      quay(T-.045,424,352,r-.06,cF=(20,236),cB=(-50,214),hB=[-10,-174],dang='dc_bo1'),quay(T,436,330,r,cF=(16,240),cB=(-60,212),hF=[12,-176],hB=[-10,-174],hd=-.5,dang='dc_bo2',face='shout'),
      quay(T+.08,442,318,r+.02,cF=(16,236),cB=(-70,200),hF=[14,-170],hB=[-10,-168],dang='dc_bo3'),quay(T+.2,444,286,PI2+.9,cF=(70,120),cB=(-30,110),hF=[110,-20],hB=[-60,-60],dang='dc_bo4'),dap(T+.36,440,r=PI2),A(T+.62,436,'quy_dap',r=PI2),A(T+1.05,434,'chuong_thu',r=PI2),A(T+1.5,434,'chuong_thu',r=PI2)],
     [B(0,440,'thu')]+day(.58,420,'nguc',80)+[B(1.02,516,'thu'),B(1.1,518,'thu'),B(1.2,528,'nga_nhe'),B(1.27,540,'thu'),B(1.38,562,'nga_nhe'),B(1.52,630,'nga'),B(1.76,664,'quy'),B(2.0,700,'quy_om'),B(2.2,726,'chong_tay'),B(2.42,748,'day'),B(T-.2,768,'gap_sau'),B(T-.02,774,'quy')]+sap(T,778,90)[1:],
     [H(.58,'neck','kneeB',short=20,low=60,freeze=4,kick=18),T_(1.12,'neck','handF',freeze=2,low=-10),T_(1.27,'neck','handB',freeze=3,low=-10,kick=18),K(T,'neck','handF',short=20,low=20,ang=.8)],
     vut((.5,1),(1.04,.9),(1.2,1),(T-.12,1.4))+[c(.4,'a',sfx='jump',dust=1.2),c(.8,'a',land=.6),c(.9,'a',sfx='jump',dust=.9),c(1.46,'a',land=.8),c(2.24,'a',sfx='jump',dust=1.5),cham(T),roi(T+.17,2.1),c(T+.36,'a',land=1)],
     phep=[P('tran','a',.02,.4,k=.9)]+don(.58,'footB','neck')+don(1.12,'handF','neck',.7)+don(1.27,'handB','neck',.85)+rong(1.62,T,'handF',ang=.7)+thu(T+.9,T+1.5))
def kien_long():
    """Thức 3, Kiến Long Tại Điền: bắt chéo tay chặn cước rồi hất, lướt sát ấn bụng vỗ hông, hai chưởng nâng từ đất hất cằm lên trời."""
    T=2.56
    return xong('gl_kien_long',
     [A(0,0,'ma',r=0),A(.18,0,'ma'),A(.31,0,'cheo'),A(.42,-12,'cheo'),D(A(.54,-4,'cheo'),hF=[130,-124],hB=[104,-120],H=214,l=.06)]+chuong(1.06,122,'an_F',lui=90,thu=False)+chuong(1.24,148,'an_B',noi=True,lui=30,stt=1)+[A(1.7,190,'ho_tay'),A(2.14,190,'ho_tay')]+chuong(T,340,'hat',vao=.22,lui=70,giu=.1,thu=False,stt=2,ghim=.26)+[A(T+.52,344,'theo_cam'),A(T+.8,340,'chuong_thu'),A(T+1.5,340,'chuong_thu')],
     [B(0,400,'thu'),B(.18,360,'thu_da',H=230,fF=[110,170]),B(.31,328,'da_truoc'),B(.41,334,'da_truoc'),D(B(.56,366,'nga'),hF=[90,-110],hB=[-120,-90]),B(.84,402,'nga_thu'),B(1.04,406,'thu'),B(1.14,420,'nga_nhe'),B(1.23,438,'thu'),B(1.34,458,'nga_nhe'),B(1.52,520,'nga'),B(1.82,590,'gap_sau'),B(2.2,616,'thu'),B(T-.02,578,'thu')]+van(T,T+.88,578,900,430,dau='nhac',H=236,fF=[30,0],fB=[-20,0]),
     [C(.31,'b','handF',part='footF',freeze=4,quiet=True,ang=3.14),T_(1.06,'neck','handF',low=76),T_(1.24,'neck','handB',low=76,freeze=4,kick=20),K(T,'neck','handF',short=40,low=-40,ang=-1.35)],
     [c(.24,'b',sfx='vut',k=.9)]+vut((.98,.9),(1.18,1),(T-.08,1.5))+[c(.31,'a',dust=.8),c(.9,'a',dust=1),c(T-.2,'a',dust=1.6,sfx='slam',k=.5),cham(T),roi(T+.88,1.8)],
     phep=[P('tran','a',.02,.6,k=.95),P('khi','a',.1,.5,part='handF',k=1),P('no','a',.31,.6,part='footF',k=.7)]+don(1.06,'handF','neck',.7)+don(1.24,'handB','neck',.9)+rong(1.58,T,'handF',ang=-1.35)+thu(T+.8,T+1.5))
def xoay_bay(T,x):
    """Xanh văng xoay tròn."""
    L=[B(T,x,'nga_nhe',r=0),D(B(T+.1,x+44,'bay_v'),y=130,l=-.5,r=-.7),D(B(T+.26,x+150,'lon'),y=250,r=-2.5,l=-.5),D(B(T+.42,x+270,'lon'),y=220,r=-4.4,l=-.3),D(B(T+.56,x+370,'bay_v'),y=70,r=-5.9,l=-.5)]
    return L+[B(T+d,x+dx,k,r=-round(PI2,3)) for d,dx,k in((.66,410,'nam'),(.8,440,'nam'),(1.2,450,'nam'),(1.4,450,'chong_tay'),(1.6,444,'day'))]
def tiem_long():
    """Thức 4, Tiềm Long Vật Dụng: phẩy mặt nhử cho Xanh giơ tay, hụp xuống thọc bụng, quay lưng giấu chưởng rồi đánh vọt từ dưới lên."""
    T=2.62
    def m(t,x,**q): return D(t=round(t,3),x=x,y=0,dang=f'dc_giau{t:.2f}',**q)
    return xong('gl_tiem_long',
     [A(0,0,'chuong_thu',r=0)]+chuong(.46,116,'nhu',lui=50,thu=False)+chuong(.98,150,'thoc',vao=.2,lui=44,giu=.14,stt=1)+[A(1.48,200,'ho'),A(1.74,196,'ho'),
      m(1.92,200,f=.95,H=176,l=.3,hd=-.1,nhin=1,hF=[60,40],hB=[-60,80],fF=[70,0],fB=[-96,0],face='grit'),m(2.06,214,f=-.95,H=164,l=.16,hd=-.1,nhin=1,duoi=.3,hF=[50,70],hB=[20,90],fF=[80,0],fB=[-80,0]),m(2.3,220,f=-1,H=150,l=.3,hd=-.14,nhin=1,duoi=.4,hF=[40,84],hB=[10,96],fF=[86,0],fB=[-92,0]),
      m(2.44,236,f=.95,H=142,l=.46,hd=-.1,nhin=1,duoi=0,hF=[70,30],hB=[-40,118],fF=[70,0],fB=[-110,0])]+[q for q in chuong(T,334,'vot_len',vao=.12,lui=74,giu=.18,thu=False,stt=2,ghim=.44)]+[A(T+.7,332,'nghi',nhin=0),A(T+1.4,332,'nghi')],
     [B(0,410,'thu'),B(.3,392,'thu'),D(B(.42,388,'thu'),hF=[84,-96],hB=[70,-84],l=-.04),D(B(.6,398,'thu'),hF=[80,-104],hB=[70,-92],l=-.12),D(B(.96,442,'thu'),hF=[84,-96],hB=[74,-84])]+day(.98,444,'nguc',120)[1:]+[B(1.58,600,'nga_thu'),B(2.1,650,'thu'),B(T-.02,612,'thu')]+xoay_bay(T,612),
     [T_(.46,'handF','handF',short=10,low=0,freeze=2,kick=8),T_(.98,'neck','handB',low=92,freeze=4,kick=20),K(T,'neck','handB',short=40,low=10,ang=-.45)],
     vut((.4,.8),(.9,1.1),(T-.08,1.5))+[c(.8,'a',dust=.8),c(2.1,'a',dust=.8),c(T-.06,'a',dust=1.5),cham(T),roi(T+.66,1.8)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.46,'handF','handF',.55)+don(.98,'handB','neck',.95)+rong(1.46,T,'handB',ang=-.45)+thu(T+.7,T+1.4))
def bai_vi():
    """Thức 6, Thần Long Bãi Vĩ: quay lưng đạp hậu vào bụng, hạ người quét cổ chân, bật dậy xoay đá ngang ngực như rồng quật đuôi."""
    T=2.74
    return xong('gl_bai_vi',
     [A(0,-20,'chuong_thu',r=0)]+_quay('da_y',.6,98,248,250,.56,-46)+quet(1.42,226)+[A(1.9,220,'ho'),A(2.14,214,'ho')]+da_xoay(T,346,cao=340)+[A(T+.84,384,'chuong_thu'),A(T+1.5,384,'chuong_thu')],
     [B(0,410,'thu')]+day(.6,400,'bung',70)+[B(1.16,484,'thu'),B(1.4,492,'thu'),D(B(1.5,506,'bay_v'),H=176,l=-.42,y=46,fF=[190,170],fB=[120,130]),D(B(1.64,546,'bay_v'),H=160,l=-.7,y=52,fF=[190,130],fB=[110,60]),B(1.8,600,'nam'),B(2.0,608,'nam'),B(2.2,612,'chong_tay'),B(T-.22,616,'day'),B(T-.02,614,'thu')]+van(T,T+.78,614,1150,270),
     [H(.6,'pelvis','footB',freeze=4,kick=18),H(1.42,'kneeF','footB',short=16,low=86,freeze=4),K(T,'neck','footB',low=10,ang=-.1)],
     vut((.52,1.1),(1.34,1.1),(T-.2,.9),(T-.05,1.4))+[c(1.42,'a',dust=1.5),c(1.8,'b',land=.7,dust=.8),cham(T),roi(T+.78,1.8)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.6,'footB','pelvis')+don(1.42,'footB','footF',.75)+rong(1.8,T,'footB')+thu(T+.8,T+1.5))
BO=[khang_long,phi_long,kien_long,tiem_long,bai_vi]
BO=[rut(f,*q) for f,q in zip(BO,((1.6,2.22),(1.6,2.18),(1.55,2.3),(1.36,1.9),(1.86,2.28)))]
if __name__=='__main__':
    if sys.argv[1]=='--soat':sys.exit('bộ chiêu, không có kịch bản trận để soát')
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    json.dump(Q.phim([f for f in BO if not chi or f.__name__ in chi],chinh=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json',phai='caibang',mau=('#ff4368','#459dff')),open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
