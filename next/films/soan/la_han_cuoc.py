# La Hán Quyền phần cước: thức 11 đến 21 theo 11 ảnh người dùng đưa ngày 17/12/2026 (anh/ThieuLam/LaHanQuyen). Dựng chung khuôn với la_han_quyen.py.
#   python -X utf8 films/soan/la_han_cuoc.py films/la_han_cuoc.json [--chi quet_dia,xoay_than]
# Số thức trùng với bộ quyền cũ nhưng là chiêu khác, nên tên chiêu bắt đầu bằng 'lc_'. Mỗi thức ba đòn: hai đòn mở, vận hổ, đòn kết hất Đỏ bay hay đập sàn.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import la_han_quyen as Q
from la_han_quyen import A,B,C,c,D,P,van,roi,xong,PI2
from da import da_dep,da_sau,da_xoay,da_y,_quay
from cuoc import nhun,dap,quet,phi_cuoc,len_goi,bo_got,chong
from than import quay
def day(t,x,kieu,xa=70):
    """Đỏ ăn một đòn ở giờ t, chỗ x: khựng tại chỗ rồi lùi thêm xa px. kieu: mat, bung, nguc, tay (bị phá thế thủ)."""
    a,b={'mat':('nga_nhe','nga'),'bung':('gap','gap_sau'),'nguc':('nga_nhe','nga_thu'),'tay':('nga_nhe','nga')}[kieu]
    q=dict(hF=[120,-120],hB=[-130,-110]) if kieu=='tay' else {}
    return [B(t-.02,x,'thu'),D(B(t+.09,x+16,a),**q),D(B(t+.27,x+xa,b),**q)]
def sap(T,x,xa=90):
    """Đỏ bị nện xuống sàn: đập lưng, nảy nhẹ, nằm, chống dậy."""
    return [B(T,x,'nga_nhe'),D(B(T+.09,x+xa*.3,'bay_v'),H=120,l=-1.1,y=0,fF=[220,130],fB=[180,30]),B(T+.17,x+xa*.6,'nam'),D(B(T+.27,x+xa*.8,'nam'),y=42,hF=[60,-130],hB=[90,-110],fF=[170,150],fB=[200,60]),B(T+.4,x+xa,'nam'),B(T+1.0,x+xa,'nam'),B(T+1.2,x+xa,'chong_tay'),B(T+1.5,x+xa-6,'day')]
def don(t,part,to,k=.8,ang=0): return [P('khi','a',round(t-.2,3),round(t+.2,3),part=part,k=1.2),P('no','a',t,round(t+.36,3),part=to,k=k,ang=ang)]
def ho(t0,T,part,to='neck',ang=0,k=1.35):
    """Vận hổ từ t0, đòn kết ở T."""
    return [P('tran','a',t0,round(T+.1,3),k=1.1),P('an','a',t0,round(T-.1,3),n=7),P('ho','a',round(t0+.04,3),round(T+.16,3),kieu='hien',sfx='ho_gam'),P('khi','a',round(t0+.1,3),round(T+.3,3),part=part,k=1.6),P('no','a',T,T+.5,part=to,k=k),P('song','a',round(T+.04,3),round(T+.55,3),part=to,ang=ang,k=1.2)]
def thu(t0,t1): return [P('tran','a',t0,t1,k=.9),P('khi','a',t0,t1,part='than',k=.7)]
def H(t,to,part,**q): return C(t,'a',to,part=part,**{**dict(short=30,low=-44,freeze=3,ang=0,kick=14,tudo=True),**q})
def K(t,to,part,**q): return H(t,to,part,**{**dict(power='heavy',freeze=5,kick=32,zoom=.06),**q})
def vut(*ds): return [c(t,'a',sfx='vut',k=k) for t,k in ds]
def cham(T): return c(T,'a',slow=[.12,.35])

def quet_dia():
    """Thức 11, Đào Địa Quét: quét sát đất hất chân Đỏ, bật dậy đạp bụng, vận hổ đá vòng tầm cao."""
    T=2.5
    return xong('lc_quet_dia',
     [A(0,0,'cung',r=0)]+quet(.5,118)+da_sau(1.24,216)+[A(1.74,206,'ho'),A(2.1,202,'ho')]+da_dep('mat',T,322)+[A(T+.7,352,'chuong_thu'),A(T+1.4,352,'chuong_thu')],
     [B(0,420,'thu'),B(.3,390,'dam'),B(.48,384,'dam'),D(B(.6,396,'nga_nhe'),H=176,l=.4,hd=-.3,hF=[120,80],hB=[-100,-80],fF=[-96,84],fB=[30,0]),D(B(.76,446,'gap'),H=146,l=.7,hF=[110,120],hB=[60,130],fF=[-70,30],fB=[70,0]),B(1.0,500,'thu')]+day(1.24,512,'bung',80)+[B(1.9,604,'gap_sau'),B(T-.02,612,'thu')]+van(T,T+.74,612,1070,290),
     [H(.5,'kneeF','footF',short=16,low=86,freeze=4),H(1.24,'pelvis','footB'),K(T,'neck','footF',ang=-.35)],
     vut((.42,1),(1.16,1),(T-.08,1.4))+[c(.2,'a',dust=1),c(.5,'a',dust=1.4),cham(T),roi(T+.74,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.5,'footF','footF',.75)+don(1.24,'footB','pelvis',.9)+ho(1.66,T,'footF',ang=-.35)+thu(T+.7,T+1.4))
def xoay_than():
    """Thức 12, Xoay Thần Cước: đá vòng vào cổ, xoay lưng đạp hậu vào ngực, vận hổ xoay lái gót trúng cằm."""
    T=2.56
    return xong('lc_xoay_than',
     [A(0,0,'cung')]+da_dep('mat',.44,90)+_quay('da_y',1.26,200,250,296,.7,-46)+[A(1.8,190,'ho')]+da_xoay(T,310,cao=372)+[A(T+.84,350,'chuong_thu'),A(T+1.5,350,'chuong_thu')],
     [B(0,400,'thu')]+day(.44,352,'mat',80)+[B(.94,450,'thu')]+day(1.26,486,'bung',90)+[B(1.96,584,'gap_sau'),B(2.2,582,'thu'),B(T-.02,578,'thu')]+van(T,T+.76,578,1060,270),
     [H(.44,'neck','footF'),H(1.26,'neck','footB',low=20,freeze=4,kick=20),K(T,'neck','footB')],
     vut((.36,1),(1.18,1.2),(T-.2,.9),(T-.05,1.4))+[cham(T),roi(T+.76,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.44,'footF','neck')+don(1.26,'footB','neck',.95)+ho(1.72,T,'footB',ang=-.2)+thu(T+.8,T+1.5))
def phi_thien():
    """Thức 13, Phi Thiên Đạp: chạy đà bay đạp ngực, chưa chạm đất đổi chân đạp tiếp, lộn vòng có hổ rồi bổ gót."""
    T=2.3
    L=phi_cuoc(.62,150,110,'F',236,da=300,pha='123')+phi_cuoc(.9,238,124,'B',250,pha='2345')
    return xong('lc_phi_thien',
     [A(0,-230,'cung',r=0),A(.16,-200,'chay')]+L+
     [A(1.44,200,'ho'),A(1.56,200,'ho'),nhun(1.66,246,r=0),
      quay(1.82,280,330,1.5,cF=(60,90),cB=(20,80),hF=[70,70],hB=[50,80],dang='dc_lon1',face='grit'),quay(1.94,336,440,3.7,cF=(60,80),cB=(30,74),hF=[70,70],hB=[50,80],dang='dc_lon2'),quay(2.06,400,460,5.6,cF=(60,130),cB=(10,120),hF=[80,0],hB=[-20,30],dang='dc_lon3')]+
      [D(q,r=PI2) for q in bo_got(T,500,130,232)]+[D(t=T+.2,x=462,y=96,H=176,f=1,l=.2,hd=-.1,hF=[90,-60],hB=[-110,-20],fF=[70,70],fB=[-40,50],r=PI2,dang='dc_lui'),dap(T+.38,404,r=PI2),A(T+.6,396,'quy_dap',r=PI2),A(T+.95,396,'chap_ma',r=PI2),A(T+1.5,396,'chap_ma',r=PI2)],
     [B(0,450,'thu')]+day(.62,440,'nguc',60)+[B(.88,518,'thu')]+day(.9,520,'mat',100)[1:]+[B(1.3,670,'quy'),B(1.7,690,'quy_om'),B(T-.02,700,'quy_om')]+sap(T,702,70)[1:],
     [H(.62,'neck','footF',low=36,freeze=3),H(.9,'neck','footB',low=10,freeze=4,kick=20),K(T,'neck','footF',low=-30,short=16,ang=1.1)],
     vut((.54,1),(.83,1),(T-.08,1.4))+[c(.46,'a',sfx='jump',dust=1.2),c(1.19,'a',land=.8),c(1.68,'a',sfx='jump',dust=1.4),cham(T),roi(T+.17,2),c(T+.38,'a',land=1)],
     phep=[P('tran','a',.02,.34,k=.9)]+don(.62,'footF','neck')+don(.9,'footB','neck',.95)+ho(1.24,T,'footF',ang=1.1)+thu(T+.8,T+1.5))
def nhao_lon():
    """Thức 14, Nhào Lộn Liên Cước: trồng chuối đá ngược lên cằm, đánh đà trên tay bồi cú nữa vào cổ, lộn tròn có hổ, đáp đất đá chém ngực."""
    T=2.6;pi=PI2/2;t1=(206,150);t2=(258,198)
    return xong('lc_nhao_lon',
     [A(0,0,'ma',r=0),D(t=.16,x=30,y=0,f=1,H=150,l=.8,hd=-.2,r=.1,hF=[60,90],hB=[10,120],fF=[60,0],fB=[-110,0],dang='dc_cui',face='grit'),
      chong(.3,70,236,2.0,t1,(-120,110),(-210,-40),face='grit'),
      chong(.42,150,306,2.8,t1,(-60,230),(-190,120)),
      chong(.5,172,312,pi,t1,(244,50),(-150,190),face='shout'),chong(.58,178,312,pi+.06,t1,(242,64),(-160,180)),
      chong(.78,140,290,2.5,t1,(-40,220),(-200,120),face='grit'),chong(.94,110,262,2.2,t1,(-150,170),(-110,60)),
      chong(1.08,188,308,2.85,t2,(-190,140),(60,236)),
      chong(1.16,218,312,pi,t2,(-170,170),(240,66),face='shout'),chong(1.25,224,312,pi+.08,t2,(-180,160),(238,80)),
      quay(1.44,232,330,3.9,cF=(60,100),cB=(30,90),hF=[60,-60],hB=[40,-40],dang='dc_lon1',face='grit'),quay(1.6,250,320,5.2,cF=(60,90),cB=(30,80),hF=[80,60],hB=[60,70],dang='dc_lon2'),
      dap(1.78,262,r=PI2),A(1.96,250,'ho',r=PI2),A(2.2,248,'ho',r=PI2)]+[D(q,r=PI2) for q in da_dep('suon',T,352)]+[A(T+.7,372,'chap_ma',r=PI2),A(T+1.4,372,'chap_ma',r=PI2)],
     [B(0,460,'thu')]+day(.5,446,'mat',56)+[B(.98,498,'thu')]+day(1.16,490,'mat',110)+[B(1.6,610,'nga_thu'),B(1.9,620,'thu'),B(T-.02,624,'thu')]+van(T,T+.76,624,1100,270),
     [H(.5,'neck','footF',ang=-1.1),H(1.16,'neck','footB',low=-20,freeze=4,kick=20),K(T,'neck','footF',low=40)],
     vut((.42,1),(1.08,1.1),(T-.08,1.4))+[c(.3,'a',dust=1.2,land=.5),c(1.3,'a',sfx='jump',dust=1),c(1.78,'a',land=.9),cham(T),roi(T+.76,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.5,'footF','neck',.85,-1.1)+don(1.16,'footB','neck',.95)+ho(1.4,T,'footF')+thu(T+.7,T+1.4))
def pha_the():
    """Thức 15, Phá Thế Cách Không: cước ấn bay chặn quyền Đỏ, lưỡi liềm vàng dội bụng, tống cước cho hổ lao vút."""
    T=2.7;b=.083
    return xong('lc_pha_the',
     [A(0,0,'cung')]+da_dep('suon',.46,40)+da_sau(1.2,96)+[A(1.72,60,'ho'),A(2.24,56,'ho')]+da_dep('suon',T-.1,130)+[A(T+.66,150,'chap'),A(T+1.5,150,'chap')],
     [B(0,1060,'thu'),B(.4,1040,'dam'),B(.53,1040,'dam'),D(B(.64,1064,'nga_nhe'),hF=[110,-120],hB=[-130,-60]),B(.86,1110,'nga'),B(1.1,1130,'thu'),B(1.27,1130,'thu'),B(1.36,1146,'gap'),B(1.62,1200,'gap_sau'),B(2.3,1204,'gap_sau'),B(T-.02,1200,'thu')]+van(T,T+.78,1200,1760,280,nam=.7),
     [],vut((.38,1),(1.12,1.1),(T-.18,1.4))+[c(.46,'a',dust=.8),c(T-.1,'a',dust=1.4),roi(T+.78,1.8)],
     phep=[P('tran','a',.02,.6),P('khi','a',.1,.56,part='footF',k=1.4),P('dan','a',.3,round(.46+b,3),part='footF',toi='handF',hinh='cuoc',k=1.15),P('no','a',.543,.86,part='handF',k=.9),
           P('khi','a',.9,1.3,part='footB',k=1.5),P('dan','a',1.02,round(1.2+b,3),part='footB',toi='pelvis',hinh='nguyet',k=1.25),P('no','a',1.283,1.7,part='pelvis',k=1.05),
           P('tran','a',1.6,T+.2,k=1.2),P('an','a',1.62,2.4,n=8),P('ho','a',1.64,T-.26,kieu='hien',k=1.1),P('khi','a',1.7,T,part='footF',k=1.6),P('ho','a',T-.2,T+.3,kieu='vo',den=.2,k=1.2,sfx='ho_gam'),P('no','a',T,T+.5,part='neck',k=1.5),P('song','a',T+.03,T+.55,part='neck',ang=0,k=1.2)]+thu(T+.7,T+1.5))
def luan_chuyen():
    """Thức 16, Luân Chuyển Cước: đá vòng gạt văng tay đỡ, bật nhảy xoay 360 đá trúng cằm, xoay vòng nữa cùng hổ lốc."""
    T=2.78
    return xong('lc_luan_chuyen',
     [A(0,0,'cung',r=0)]+da_dep('mat',.44,80)[:9]+[A(.8,-10,'ho',y=0)]+phi_cuoc(1.36,250,130,'F',250,da=300,xoay=True)+[A(1.92,130,'ho'),A(2.2,120,'ho')]+phi_cuoc(T,424,80,'F',290,da=330,xoay=True)+[A(T+.7,306,'chap_ma'),A(T+1.4,306,'chap_ma')],
     [B(0,400,'thu')]+day(.44,352,'tay',70)+[B(.92,440,'thu'),B(1.2,490,'thu')]+day(1.36,502,'mat',100)+[B(1.95,626,'nga_thu'),B(2.4,660,'thu'),B(T-.02,680,'thu')]+van(T,T+.78,680,1180,320),
     [H(.44,'handF','footF',short=10,low=0),H(1.36,'neck','footF',freeze=5,kick=20),K(T,'neck','footF',ang=-.3)],
     vut((.36,1),(1.14,.9),(1.29,1.2),(T-.22,1),(T-.06,1.4))+[c(1.08,'a',sfx='jump',dust=1.2),c(1.65,'a',land=.8),c(T-.28,'a',sfx='jump',dust=1.4),cham(T),c(T+.29,'a',land=.8),roi(T+.78,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.44,'footF','handF',.7)+[P('khi','a',1.05,1.32,part='than',k=1)]+don(1.36,'footF','neck',1)+ho(1.76,T,'footF',ang=-.3)+[P('khi','a',T-.4,T,part='than',k=1.2)]+thu(T+.7,T+1.4))
def tam_tang():
    """Thức 17, Tam Tầng Cước: một chân đá thấp vào khoeo rồi đá giữa vào sườn, đổi chân đạp chữ Y tầm cao trúng cằm."""
    T=2.5
    return xong('lc_tam_tang',
     [A(0,0,'cung')]+da_dep('ha',.42,118)[:8]+da_dep('suon',.84,150)[2:]+[A(1.4,144,'ho'),A(1.9,140,'ho')]+da_y(T,296)+[A(T+.9,330,'chap_ma'),A(T+1.5,330,'chap_ma')],
     [B(0,400,'thu'),B(.4,380,'thu'),D(B(.52,384,'gap'),H=150,l=.6,fF=[40,0],fB=[-110,0]),D(B(.7,420,'thu'),H=180,l=.3)]+day(.84,446,'bung',80)+[B(1.5,540,'gap_sau'),B(1.9,560,'thu'),B(T-.02,584,'thu')]+van(T,T+.78,584,1070,320),
     [H(.42,'kneeF','footF',short=20,low=0),H(.84,'neck','footF',low=90,freeze=4),K(T,'neck','footB',ang=-.5)],
     vut((.34,1),(.77,1.1),(T-.08,1.4))+[cham(T),roi(T+.78,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.42,'footF','kneeF',.65)+don(.84,'footF','pelvis',.9)+ho(1.34,T,'footB',ang=-.5)+thu(T+.8,T+1.5))
def song_phi():
    """Thức 18, Song Phi Cước: đạp bụng, áp sát bay lên gối vào ngực, bật cắt kéo hai chân đạp thẳng."""
    T=2.42
    return xong('lc_song_phi',
     [A(0,0,'cung',r=0)]+da_dep('bung',.44,68)[:9]+[nhun(.86,156)]+len_goi(1.06,312)+[dap(1.28,290),A(1.5,200,'ho'),A(1.86,130,'ho')]+phi_cuoc(T,452,140,'F',250,da=330)+[A(T+.7,336,'chuong_thu'),A(T+1.4,336,'chuong_thu')],
     [B(0,400,'thu')]+day(.44,378,'bung',60)+[B(.86,470,'gap'),D(B(1.04,478,'gap'),l=.2),B(1.16,496,'nga_nhe'),B(1.34,560,'nga'),B(1.7,620,'nga_thu'),B(2.0,690,'thu'),B(T-.02,716,'thu')]+van(T,T+.8,716,1250,330),
     [H(.44,'pelvis','footF',short=26),H(1.06,'neck','kneeB',short=20,low=60,freeze=5,kick=22),K(T,'neck','footF',low=30)],
     vut((.36,1),(1.0,1),(T-.08,1.4))+[c(.9,'a',sfx='jump',dust=1.1),c(1.28,'a',land=.7),c(T-.17,'a',sfx='jump',dust=1.4),cham(T),c(T+.29,'a',land=.8),roi(T+.8,1.8)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.44,'footF','pelvis')+[P('khi','a',.8,1.2,part='footB',k=1.2),P('no','a',1.06,1.46,part='neck',k=1)]+ho(1.36,T,'footF')+[P('khi','a',T-.2,T+.2,part='footB',k=1.3)]+thu(T+.7,T+1.4))
def phong_bao():
    """Thức 19, Phong Bạo Cước: đá vạt tung tay thủ, quét chân hất Đỏ ngã ngửa, bật lên cùng hổ bổ gót nện trúng ngực."""
    T=2.36
    return xong('lc_phong_bao',
     [A(0,0,'cung',r=0)]+da_dep('mat',.44,80)[:9]+quet(1.06,186)[1:7]+[A(1.42,180,'ho'),A(1.66,180,'ho'),nhun(1.78,196),D(t=1.96,x=280,y=150,H=200,f=1,l=.2,hF=[100,-90],hB=[-60,60],fF=[90,160],fB=[-80,60],dang='dc_vot',face='grit')]+bo_got(T,470,60,62)+[D(t=T+.2,x=412,y=100,H=176,f=1,l=.2,hd=-.1,hF=[90,-60],hB=[-110,-20],fF=[70,70],fB=[-40,50],dang='dc_lui'),dap(T+.38,336),A(T+.6,326,'quy_dap'),A(T+.95,322,'chuong_thu'),A(T+1.5,322,'chuong_thu')],
     [B(0,400,'thu')]+day(.44,352,'tay',60)+[D(B(.9,430,'thu'),hF=[110,-90],hB=[-90,-60]),B(1.04,444,'thu'),D(B(1.14,462,'bay_v'),H=170,l=-.5,y=40,fF=[190,190],fB=[150,120]),D(B(1.3,510,'bay_v'),H=150,l=-1.1,y=70,fF=[220,190],fB=[190,120]),B(1.46,570,'nam'),B(1.56,590,'nam',y=26),B(1.66,604,'nam'),B(T-.02,610,'nam')]+
      [D(B(T+.08,614,'nam'),H=26,hF=[60,-150],hB=[90,-130],fF=[190,130],fB=[210,80]),D(B(T+.2,622,'nam'),y=34,fF=[170,120]),B(T+.34,628,'nam'),B(T+1.0,628,'nam'),B(T+1.2,628,'chong_tay'),B(T+1.5,622,'day')],
     [H(.44,'handF','footF',short=10,low=0),H(1.06,'kneeF','footF',short=16,low=86,freeze=4),K(T,'pelvis','footF',short=10,low=-24,ang=1.3)],
     vut((.36,1),(.98,1.1),(T-.07,1.4))+[c(1.06,'a',dust=1.4),roi(1.46,.8),c(1.82,'a',sfx='jump',dust=1.4),cham(T),c(T,'b',land=2,dust=2,sfx='slam',k=1),c(T+.38,'a',land=.8)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.44,'footF','handF',.7)+don(1.06,'footF','footF',.8)+ho(1.36,T,'footF','pelvis',ang=1.2)+thu(T+.8,T+1.5))
def hoi_ma():
    """Thức 20, Hồi Mã Liên Cước: chân sau đá vòng vào sườn, xoay lưng ngoái đầu đạp hậu vào bụng, xoay tiếp gót lái trúng thái dương."""
    T=2.3
    return xong('lc_hoi_ma',
     [A(0,0,'cung')]+da_sau(.42,86,cao=300,nga=-.46)+_quay('da_y',1.14,150,248,250,.56,-46)+da_xoay(T,278,cao=392)+[A(T+.84,318,'chuong_thu'),A(T+1.5,318,'chuong_thu')],
     [B(0,400,'thu',r=0)]+day(.42,362,'nguc',70)+[B(.96,440,'thu')]+day(1.14,452,'bung',110)+[B(1.8,572,'gap_sau'),B(2.1,570,'thu'),B(T-.02,566,'thu')]+
     [B(T,566,'nga_nhe',r=0),D(B(T+.1,610,'bay_v'),y=120,l=-.5,r=-.7),D(B(T+.26,700,'lon'),y=230,r=-2.5,l=-.5),D(B(T+.42,800,'lon'),y=200,r=-4.4,l=-.3),D(B(T+.56,880,'bay_v'),y=60,r=-5.9,l=-.5)]+[B(T+d,x,k,r=-round(PI2,3)) for d,x,k in((.66,910,'nam'),(.8,940,'nam'),(1.2,950,'nam'),(1.4,950,'chong_tay'),(1.6,944,'day'))],
     [H(.42,'neck','footB',low=70),H(1.14,'pelvis','footB',freeze=4,kick=20),K(T,'neck','footB',ang=.2)],
     vut((.34,1),(1.06,1.2),(T-.2,.9),(T-.05,1.4))+[cham(T),roi(T+.66,1.7)],
     phep=[P('tran','a',.02,.5,k=.9)]+don(.42,'footB','neck')+don(1.14,'footB','pelvis',.95)+ho(1.5,T,'footB')+thu(T+.8,T+1.5))
def lien_khong():
    """Thức 21, Liên Không Cước: lao chéo phi cước vào vai, mũi chân vừa chạm đất bật tiếp chân kia vào ngực, lùi lấy đà cùng hổ rồi phi cước dài đập Đỏ xuống sàn."""
    T=2.76
    return xong('lc_lien_khong',
     [A(0,-150,'cung',r=0)]+phi_cuoc(.48,176,110,'F',262,da=310)+phi_cuoc(1.2,312,110,'B',240,da=240)+[A(1.8,130,'ho'),A(2.3,120,'ho')]+phi_cuoc(T,476,170,'F',246,da=340)+[A(T+.6,356,'quy_dap'),A(T+.95,352,'chap_ma'),A(T+1.5,352,'chap_ma')],
     [B(0,420,'thu')]+day(.48,428,'tay',80)+[B(1.02,530,'thu')]+day(1.2,564,'nguc',90)+[B(1.75,670,'nga'),B(2.3,710,'thu'),B(T-.02,736,'thu')]+sap(T,738,130),
     [H(.48,'neck','footF',freeze=4,kick=18),H(1.2,'neck','footB',low=30,freeze=4,kick=20),K(T,'neck','footF',ang=.7)],
     vut((.4,1.1),(1.12,1.1),(T-.07,1.4))+[c(.31,'a',sfx='jump',dust=1.1),c(.77,'a',land=.6),c(1.03,'a',sfx='jump',dust=.8),c(1.49,'a',land=.8),c(T-.17,'a',sfx='jump',dust=1.4),cham(T),roi(T+.17,2),c(T+.29,'a',land=.9)],
     phep=[P('tran','a',.02,.3,k=.9)]+don(.48,'footF','neck')+don(1.2,'footB','neck',.95)+ho(1.66,T,'footF',ang=.7)+thu(T+.8,T+1.5))
BO=[quet_dia,xoay_than,phi_thien,nhao_lon,pha_the,luan_chuyen,tam_tang,song_phi,phong_bao,hoi_ma,lien_khong]
BO=[Q.rut(f,*q) for f,q in zip(BO,((1.6,2.15,.45),(1.58,2.08,.45),(1.15,1.6,.5),(1.8,2.26,.45),(1.55,2.35,.45),(1.75,2.32,.45),(1.2,2.04,.4),(1.45,1.95,.5),(1.42,1.76,.75),(1.48,1.85,.5),(1.62,2.32,.45)))]      # người dùng xin rút khoảng chờ 17/12/2026
Q.XA['lc_pha_the']=2.6
if __name__=='__main__':
    if sys.argv[1]=='--soat':sys.exit('bộ chiêu, không có kịch bản trận để soát')
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    json.dump(Q.phim([f for f in BO if not chi or f.__name__ in chi],chinh=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json'),open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
