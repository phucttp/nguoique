# Tuyệt chiêu hai phái, dựng theo ảnh mẫu trong anh/ThieuLam và anh/TinhTuc. Mỗi hàm trả một chiêu cho dao_dien.TranDau.nhip().
# Trục: Xanh ở x=0 nhìn phải, Đỏ bên phải nhìn trái. Giờ bắt đầu từ 0. Mỗi chiêu chỉ giữ một hình nhận diện và một hậu quả.
# Tầm với lúc chạm (cách nhau bao nhiêu px): côn đâm 440, đao chém vào côn 430, đá 290, chưởng 285, gối 150.
from nhay import bay,noi,D,PI2
from than import quay
# ---------- dáng ----------
THU =D(H=172,l=.1,hd=0,hF=[104,0],w=-.6,fF=[124,0],fB=[-144,0],g='giua')
NAP =D(H=158,l=.06,hF=[-44,24],w=0,fF=[130,0],fB=[-140,0],g='duoi')
DAM =D(H=148,l=.52,hd=-.1,hF=[164,6],w=0,fF=[178,0],fB=[-195,0],g='duoi')
VUNG=D(H=196,l=-.2,hd=0,hF=[10,-140],w=-2.7,fF=[120,0],fB=[-110,0],g='duoi')
BO  =D(H=146,l=.52,hd=-.1,hF=[150,-10],w=.25,fF=[180,0],fB=[-190,0],g='duoi')
RU  =D(hF=[-30,20],w=-2.5,g='mot')      # tay tê: côn vắt ra sau vai, chừa khoảng trống trước ngực để thấy đòn của Đỏ
DAU =D(H=172,l=-.3,hd=.3,hF=[60,10],w=-.9,fF=[96,0],fB=[-130,0],face='hurt')
LUOT=D(H=134,l=.74,hd=-.42,hF=[-70,50],hB=[-96,28],w=-3.0,v=-3.0,fF=[150,0],fB=[-160,0])
GIAT=D(H=176,l=-.05,hd=-.1,hF=[10,-150],hB=[80,20],w=-1.95,v=-2.8,fF=[124,0],fB=[-120,0])
CHEO=D(H=154,l=.44,hd=-.1,hF=[148,-8],hB=[-70,40],w=.3,v=-2.9,fF=[160,0],fB=[-170,0])       # đao phải bổ chéo
NGANG=D(H=146,l=.5,hd=-.1,hF=[-60,50],hB=[154,10],w=-2.9,v=.05,fF=[170,0],fB=[-170,0])       # đao trái rạch ngang
MOC =D(H=168,l=.24,hd=-.2,hF=[148,-30],hB=[-50,30],w=-.5,v=-2.8,fF=[150,0],fB=[-150,0])        # đao phải móc lên
RAN =D(H=110,l=.6,hd=-.3,hF=[-60,40],hB=[90,40],w=-3.0,v=-2.7,fF=[140,0],fB=[-150,0])           # thủ thấp như rắn
CHUONG=D(H=150,l=.6,hd=-.15,hF=[-110,10],hB=[174,-24],w=-2.9,v=-2.9,fF=[185,0],fB=[-200,0])
TRUNG=D(H=168,l=.05,hd=.1,hF=[96,10],hB=[70,40],w=-2.4,v=-2.6,fF=[90,0],fB=[-80,0],face='hurt')
def a(t,x,*p,**q):
    o=D(t=t,x=x,y=0)
    for d in p:o.update(d)
    o.update(q);return o
b=a
def C(t,by,to,**q): return D(t=t,by=by,to=to,**q)
def c(t,by,**q): return D(t=t,by=by,**q)
def ve(L,**q):
    """Gán w, v cho cả một cú bay."""
    for p in L:
        for m,v in q.items():p.setdefault(m,v)
    return L
def phi(t,hit,s,hand='handB',**q): return D(by='b',hand=hand,draw=round(max(0,t-.08),3),t=t,hit=hit,to='weapon',s=s,result='deflect',bat=-1,**q)
def xong(ten,A,B,contacts=(),cues=(),throws=(),**q):
    for L,f in ((A,1),(B,-1)):
        L.sort(key=lambda p:p['t']);L[0].setdefault('f',f);L[0].setdefault('r',0);L[0].setdefault('face','angry')
    return D(ten=ten,a=A,b=B,contacts=list(contacts),cues=list(cues),throws=list(throws),**q)
def nga(t,px,ph,th,**q): return quay(t,px,ph,th,f=-1,**q)      # Đỏ ngửa người rơi hay nằm

# ================= TINH TÚC =================
def hoa_cot():
    """Hóa Cốt Mạn Độc: lướt tới chém hất đầu côn lên, độc bắt vào côn, trượt rạp dưới chân Xanh đang nhảy rồi đứng dậy sau lưng."""
    return xong('hoa_cot_man_doc',
     [a(0,0,THU),a(.16,-6,THU,H=164,hF=[126,4],w=-.2,face='grit'),a(.32,-10,THU,H=160,hF=[128,0],w=-.12),a(.41,-14,H=186,l=-.06,hd=.1,hF=[70,-90],w=-.95,fF=[110,0],fB=[-100,0]),a(.5,-12,H=200,y=130,l=.1,hF=[80,-120],w=-.5,fF=[96,130],fB=[-70,120],g='rong'),a(.62,0,H=186,y=250,l=.24,hF=[84,-126],w=-.28,fF=[104,150],fB=[-90,150],g='rong',face='shout'),a(.74,10,H=196,y=170,l=.3,hF=[90,-110],w=-.3,fF=[120,70],fB=[-110,60]),a(.86,14,THU,H=128,y=0,w=-.9),a(.96,6,f=0,H=170,hF=[40,-40],w=-1.1,fF=[50,0],fB=[-50,0]),a(1.1,-10,THU,f=-1,H=150)],
     [b(0,620,RAN),b(.14,545,LUOT,fF=[-50,30],fB=[130,10]),b(.24,520,H=140,l=.5,hd=-.3,hF=[60,70],hB=[-90,20],w=.5,v=-3,fF=[160,0],fB=[-150,0],face='shout'),b(.32,495,H=134,l=.5,hF=[140,-40],w=-.6),b(.42,410,H=96,l=.8,hF=[40,-40],hB=[-90,30],w=-2.4,v=-3,fF=[165,0],fB=[-180,0]),b(.56,160,LUOT,w=-4.1,v=-4.1,H=66,l=1.1,z=50,fF=[165,0],fB=[-190,0]),b(.72,-150,LUOT,w=-4.1,v=-4.1,H=70,l=1.05,z=50,fF=[165,0],fB=[-190,0]),b(.88,-340,RAN,z=20,f=0,H=130),b(1.04,-430,RAN,f=1,z=0)],
     [C(.32,'b','weapon',s=110,guard=False,freeze=3,ang=-1.2,kick=12)],[c(.05,'b',sfx='dash',k=1),c(.12,'b',dust=.9),c(.28,'b',sfx='slash',k=1),c(.33,'b',fx='docKhi'),c(.48,'a',sfx='jump',dust=.8),c(.6,'b',dust=.9),c(.86,'a',land=.7),c(.9,'b',dust=.8)],taint=[D(by='a',t0=.33,t1=2.6)],tatvet=[D(by='b',t0=.38,t1=1.04)])
def phan_con():
    """Tử Độc Phản Côn: nghiêng đao gạt côn ghim sàn, đạp lên thân côn chạy tới, gối bay vào cằm."""
    return xong('tu_doc_phan_con',
     [a(0,0,NAP),a(.16,60,DAM,face='shout'),a(.26,74,DAM,H=132,l=.62,hF=[140,70],w=.42),a(.42,74,DAM,H=126,l=.6,hF=[130,80],w=.46,face='grit'),a(.6,66,H=176,l=.1,hd=-.1,hF=[90,50],w=.3,fF=[130,0],fB=[-150,0]),a(.68,40,DAU,l=-.5,hd=-.5,H=190,hF=[50,-20],w=-.6),a(.86,-40,DAU,l=-.36,H=160,fF=[140,9],fB=[-90,9]),a(1.06,-80,THU,H=146,l=.2,face='grit')],
     [b(0,600,RAN,H=140),b(.16,520,H=158,l=.2,hF=[132,-20],hB=[40,20],w=-.9,v=-2.8,fF=[130,0],fB=[-150,0],face='grit'),b(.27,500,H=140,l=.35,hF=[130,50],hB=[60,20],w=.5,v=-2.8,fF=[120,0],fB=[-130,0]),
      b(.36,440,y=40,H=176,l=.4,hF=[-40,-40],hB=[-80,20],w=-2.4,v=-2.8,fF=[90,60],fB=[-100,0]),b(.48,330,y=120,H=196,l=.35,hF=[-70,-60],hB=[90,-40],w=-2.6,fF=[-50,30],fB=[110,110]),b(.6,300,y=190,H=200,l=.1,hd=-.2,hF=[-90,-40],hB=[-70,-70],fF=[120,170],fB=[-60,30],face='shout'),b(.68,270,y=170,H=200,l=-.35,hd=.15,fF=[222,170],fB=[-70,60]),
      b(.86,290,y=150,H=190,l=.2,hF=[70,-60],hB=[-80,-60],w=-2.2,v=-2.4,fF=[90,110],fB=[-60,90]),b(1.04,380,y=0,H=116,l=.5,hd=-.2,hF=[90,30],hB=[-60,30],w=-2.6,v=-2.8,fF=[130,0],fB=[-130,0]),b(1.16,400,RAN)],
     [C(.17,'a','cross',s=170,freeze=2,ang=0),C(.66,'b','neck',part='footF',short=24,low=0,power='heavy',freeze=4,ang=3.6,kick=20)],[c(.14,'a',sfx='slash',k=1),c(.3,'a',fx='nutDat',part='footF',dust=.8),c(.36,'b',sfx='jump'),c(1.04,'b',land=.8)])
def lien_hoan_tram():
    """Bích Lân Liên Hoàn Trảm: bốn nhát dồn, nhát thứ ba xoay như con quay, nhát thứ tư hất côn lên, móc gót đá Xanh lộn ngược."""
    A=[a(0,0,THU),a(.17,-20,THU,H=164),a(.34,-80,THU,H=156,w=-.2),a(.52,-140,THU,H=156,w=-.9),a(.62,-160,THU,w=-.4),a(.74,-180,THU,H=170,l=0,hF=[110,-40],w=-.7),a(.84,-190,H=206,l=-.3,hd=-.3,hF=[40,-140],w=-1.9,fF=[100,0],fB=[-120,0],face='hurt')]
    A+=ve(bay('vang',1.02,1.6,-200,-560,170,r=0),w=-1.6);A+=[a(1.66,-585,H=108,l=.5,hF=[70,40],w=-1.4,r=-PI2,fF=[140,9],fB=[-120,9],face='grit'),a(1.82,-600,THU,H=150)]
    return xong('bich_lan_lien_hoan_tram',A,
     [b(0,480,GIAT),b(.16,420,CHEO),b(.24,392,CHEO,H=146,hF=[60,60],hB=[-110,-30],w=1.1,v=-1.6),b(.34,348,NGANG),b(.42,320,f=0,H=170,l=.1,hF=[30,-60],hB=[40,20],w=-1.5,v=-1.5,fF=[50,0],fB=[-50,0]),b(.47,300,f=.9,H=164,l=.1,w=-1.5,v=-1.5,fF=[60,0],fB=[-60,0]),b(.505,290,f=0,w=-1.2,v=-1.2),b(.54,284,CHEO,f=-1,w=.1),
      b(.64,262,H=118,l=.5,hF=[70,90],hB=[-60,40],w=1.2,v=-2.8,fF=[140,0],fB=[-150,0]),b(.74,246,MOC,H=176,hF=[150,-60],w=-.9),b(.84,200,f=0,H=196,l=.1,hF=[40,-40],hB=[40,-20],w=-1.6,v=-1.6,fF=[40,0],fB=[-40,60]),b(.92,130,f=.8,H=220,l=-.2,fF=[60,120],fB=[-40,0]),b(.97,100,f=-.4,H=228,l=-.4,fF=[130,240],fB=[-30,0]),
      b(1.02,82,f=-1,H=236,l=-.7,hd=.3,hF=[-60,10],hB=[-120,-20],w=-2.4,v=-2.6,fF=[222,296],fB=[-40,0],face='shout'),b(1.1,74,H=232,l=-.6,fF=[200,300],fB=[-40,0]),b(1.24,60,H=180,l=.1,hF=[50,20],hB=[-40,20],w=-2.8,v=-2.8,fF=[110,40],fB=[-60,0]),b(1.5,20,LUOT,H=140),b(1.82,-60,RAN)],
     [C(.17,'b','weapon',s=130,guard='cheo',freeze=1,xa=90,ang=3.5),C(.35,'b','weapon',hand='B',s=130,guard='cheo',freeze=1,xa=90,ang=3.1),C(.55,'b','weapon',s=130,guard='cheo',freeze=2,xa=90,ang=3.1),C(.75,'b','weapon',s=130,guard='cheo',freeze=2,xa=90,ang=4.2),C(1.03,'b','neck',part='footF',short=30,low=10,power='heavy',freeze=4,ang=4.0,kick=24)],
     [c(.0,'b',fx='bichLan'),*[c(x,'b',sfx='slash',k=1) for x in (.12,.3,.5,.7,.96)],c(.55,'b',fx='bichLan'),c(1.62,'a',land=1.2),c(.9,'b',dust=.8)],after=[D(by='b',t0=.36,t1=1.0)])
def thien_la_chuong():
    """Thiên La Độc Chưởng: hai châm mở đường, bám theo đường châm, chưởng trái đập vào thân côn, Xanh trượt dài."""
    return xong('thien_la_doc_chuong',
     [a(0,0,THU),a(.16,0,THU,hF=[110,-10],w=-1.6),a(.3,0,THU,hF=[104,6],w=-3.7),a(.42,-4,THU,w=-5.4),a(.56,-8,THU,w=-PI2-.6),a(.7,-12,THU,H=150,w=-PI2-.9,face='grit'),a(.84,-60,THU,H=150,l=-.15,hF=[70,-10],w=-PI2-.9,fF=[150,9],fB=[-120,9]),a(1.1,-250,THU,H=134,l=.1,hF=[80,0],w=-PI2-.8,fF=[150,9],fB=[-140,9]),a(1.3,-290,THU,H=156,w=-PI2-.6)],
     [b(0,640,RAN),b(.1,630,H=150,l=.5,hF=[-60,30],hB=[158,-30],w=-2.9,v=-2.8,fF=[150,0],fB=[-150,0],face='shout'),b(.2,600,H=150,l=.3,hF=[40,-60],hB=[40,30],w=-2.6,v=-2.8),b(.28,570,H=142,l=.6,hF=[156,-10],hB=[-60,30],w=-2.9,fF=[150,0],fB=[-160,0]),b(.42,470,LUOT,fF=[-50,24],fB=[130,10]),b(.56,360,H=138,l=.2,hF=[40,20],hB=[-90,10],w=-2.8,v=-2.9,fF=[140,0],fB=[-140,0]),b(.7,282,CHUONG,face='shout'),b(.86,262,CHUONG,H=144),b(1.06,270,H=160,l=.3,hF=[80,20],hB=[60,-20],w=-2.6,v=-2.6,fF=[130,0],fB=[-130,0]),b(1.3,290,RAN)],
     [C(.70,'b','weapon',part='handB',guard='cheo',xa=50,power='heavy',freeze=4,ang=3.14,brace=.12,kick=22)],[c(.4,'b',sfx='dash'),c(.4,'b',dust=.8),c(.5,'b',fx='tuDoc'),c(.71,'b',fx='docKhi'),c(.72,'b',fx='bichLan'),*[c(.8+i*.09,'a',dust=.7) for i in range(4)]],
     [phi(.1,.34,110,kind='cham'),phi(.28,.5,-90,hand='handF',kind='cham')])
def doc_cham():
    """Hủ Thi Độc Châm: mưa châm, trượt sàn quét gót, đạp lưng Xanh bật lên, phóng châm từ trên đầu."""
    B=[b(0,900,RAN),b(.08,890,H=160,l=.4,hF=[156,-40],hB=[-60,40],w=-2.9,v=-2.9,fF=[140,0],fB=[-150,0],face='shout'),b(.16,880,H=164,l=.2,hF=[40,-90],hB=[154,-20],v=-2.9),b(.24,870,H=156,l=.46,hF=[158,0],hB=[20,-60]),b(.32,850,H=150,l=.5,hF=[-40,30],hB=[158,10]),
       b(.46,700,LUOT,fF=[-60,30],fB=[130,10]),b(.6,480,H=70,l=-.5,hd=.3,hF=[-30,-50],hB=[-110,60],w=-2.4,v=-2.8,fF=[190,12],fB=[20,10]),b(.74,262,H=62,l=-.6,hF=[20,-50],hB=[-110,66],w=-2.2,fF=[222,14],fB=[40,10],face='shout'),b(.86,90,z=110,H=70,l=-.3,fF=[180,10],fB=[10,10]),b(1.0,-140,z=60,H=96,l=.5,hF=[40,50],hB=[-40,50],w=-2.8,v=-2.8,fF=[110,0],fB=[-90,0],f=0),b(1.08,-170,z=0,H=104,l=.5,f=1,fF=[80,0],fB=[-90,0]),
       b(1.2,-110,y=90,H=196,l=.3,hF=[-40,-90],hB=[60,-70],w=-2.6,v=-2.4,fF=[90,120],fB=[-60,10]),b(1.3,30,y=170,H=150,l=.3,hF=[-70,-60],hB=[90,-50],fF=[40,6],fB=[-60,70]),b(1.46,60,y=400,H=200,l=.1,hF=[60,-110],hB=[-60,-100],fF=[70,110],fB=[-30,80]),b(1.62,170,y=470,H=196,l=.5,hd=.2,hF=[150,60],hB=[-60,-60],w=-2.8,fF=[60,130],fB=[20,120],f=0),b(1.66,200,y=470,f=-1,H=196,l=.5,hF=[130,70],hB=[-40,-60],w=-2.8,fF=[60,130],fB=[20,120]),b(1.76,260,y=430,l=.5,hF=[20,-40],hB=[150,74],v=-2.9),b(2.0,400,y=200,H=206,l=.1,hF=[60,-60],hB=[-60,-70],w=-2.4,v=-2.4,fF=[80,60],fB=[-50,70]),b(2.16,470,y=0,H=100,l=.55,hd=-.2,hF=[90,40],hB=[-60,40],w=-2.8,v=-2.8,fF=[140,0],fB=[-130,0]),b(2.3,490,RAN)]
    return xong('hu_thi_doc_cham',
     [a(0,0,THU),*[a(.12+.11*i,-4*i,THU,H=176-4*i,hF=[106+6*(i%2),-10+14*(i%2)],w=-.6-1.25*(i+1)) for i in range(5)],a(.68,-20,THU,w=-PI2-1.0,H=160),a(.76,-16,H=150,l=.5,hd=.2,hF=[110,30],w=-PI2+.1,fF=[60,40],fB=[-110,0],face='hurt'),a(.92,30,H=128,l=.7,hd=.1,hF=[120,50],w=-PI2+.2,fF=[130,0],fB=[-120,0]),a(1.2,60,H=122,l=.74,hd=.2,hF=[110,60],w=-PI2+.3,fF=[120,0],fB=[-130,0],face='grit'),a(1.3,70,H=96,l=.86,hd=.3,hF=[120,70],w=-PI2+.4),a(1.5,90,H=150,l=.2,hd=-.3,hF=[70,-40],w=-PI2-.6,fF=[110,0],fB=[-120,0]),a(1.7,80,THU,l=-.06,hd=-.35,hF=[90,-80],w=-PI2-2.4),a(1.84,74,THU,l=-.06,hd=-.3,hF=[96,-70],w=-PI2-4.4),a(2.0,66,THU,w=-2*PI2-.6),a(2.3,60,THU,w=-2*PI2-.6)],
     B,[C(.74,'b','footF',part='footF',freeze=2,ang=3.1,quiet=True),C(1.29,'b','pelvis',part='footF',short=1,low=-60,guc=True,freeze=2,quiet=True,ang=1.57)],[c(.4,'b',sfx='dash'),*[c(.5+i*.1,'b',dust=.8) for i in range(4)],c(.72,'b',sfx='slash',k=.7),c(1.16,'b',sfx='jump'),c(1.3,'a',dust=1),c(2.15,'b',land=.9),c(1.7,'a',sfx='slash',k=1)],
     [phi(.08,.3,130,hand='handF',kind='cham'),phi(.16,.4,-80,kind='cham'),phi(.24,.48,120,hand='handF',kind='cham'),phi(.32,.56,-70,kind='cham'),phi(1.62,1.82,100,hand='handF',kind='cham'),phi(1.76,1.95,-80,kind='cham')])
def tam_tieu():
    """Tam Tiếu Độc Vụ: zíc-zắc để lại bóng, Xanh quét trúng bóng, chân thân hiện sau gáy, đuôi côn đỡ ngược, rồi rạch nhượng chân."""
    return xong('tam_tieu_doc_vu',
     [a(0,0,THU),a(.2,-6,THU,H=160,hF=[20,-40],w=-2.2,g='duoi'),a(.36,30,H=154,l=.3,hF=[150,10],w=-.1,fF=[160,0],fB=[-160,0],g='duoi',face='shout'),a(.5,40,H=160,l=.2,hF=[100,40],w=1.1),a(.62,30,THU,H=170,w=.6,face='grit'),a(.7,20,f=0,H=170,l=.1,hF=[40,-40],w=-1.2,fF=[40,0],fB=[-50,0]),a(.8,10,THU,f=-1,H=150,w=-.8),a(.96,30,THU,H=160,w=-.7),a(1.08,40,H=140,l=.4,hd=.3,hF=[100,20],w=-.3,fF=[60,0],fB=[-130,0],face='hurt'),a(1.3,46,THU,H=132,l=.3,face='grit')],
     [b(0,620,RAN),b(.12,540,LUOT,z=-120,fF=[-40,30],fB=[130,10]),b(.24,430,LUOT,z=170),b(.36,250,LUOT,z=240,H=120,fF=[-60,26],fB=[140,10]),b(.5,-60,LUOT,z=240,H=120),b(.6,-300,H=150,l=.2,z=90,f=0,hF=[20,-60],hB=[40,10],w=-2.0,v=-2.8,fF=[80,0],fB=[-80,0]),b(.68,-390,GIAT,f=1,z=0),b(.8,-400,CHEO,face='shout'),b(.92,-360,CHEO,H=120,hF=[40,80],w=1.4),b(.98,-320,H=96,l=.7,hd=-.3,hF=[-60,40],hB=[40,60],w=-2.9,v=-1.2,fF=[140,0],fB=[-140,0]),b(1.07,-300,H=84,l=.86,hF=[-80,30],hB=[158,66],w=-2.9,v=.2,fF=[170,0],fB=[-180,0],face='shout'),b(1.2,-350,LUOT,H=110,l=.3),b(1.34,-440,RAN)],
     [C(.81,'b','weapon',s=140,guard='cheo',freeze=3,xa=90,ang=0),C(1.08,'b','kneeF',hand='B',s=110,freeze=2,ang=.2)],[c(.02,'b',sfx='dash'),c(.06,'b',fx='docKhi'),c(.32,'a',sfx='slash',k=1.3),c(.36,'b',fx='docKhi'),c(.76,'b',sfx='slash',k=1),c(1.04,'b',sfx='slash',k=.9)],after=[D(by='b',t0=.04,t1=.6)],dark=[D(t0=0,t1=1.1,k=.2)])
def u_minh():
    """U Minh Ám Sát: hất cát độc, lộn qua đầu đáp không tiếng, đâm sườn từ sau lưng rồi đạp lưng đẩy đi."""
    L=ve(bay('lonsau',.34,.9,440,-250,430),w=-2.6,v=-2.7)
    for q in L:
        q.pop('r',None);u=(q['t']-.34)/.56;q['r']=round(PI2*u,3)          # mặt hướng trái mà lộn tới: góc dương
    return xong('u_minh_am_sat',
     [a(0,0,NAP),a(.16,50,DAM,face='shout'),a(.3,54,DAM,H=160,l=.2,hF=[90,0],w=-.1),a(.42,40,H=176,l=-.2,hd=.3,hF=[60,-80],w=-1.0,fF=[110,0],fB=[-120,0],face='hurt'),a(.7,20,THU,H=168,hd=.2,hF=[90,-30],w=-.8),a(.96,26,THU,H=168,hd=0),a(1.06,54,H=196,l=-.34,hd=-.4,hF=[90,-60],w=-1.1,fF=[110,0],fB=[-90,0],face='hurt'),a(1.24,70,H=184,l=-.2,hF=[80,-10],w=-.8),a(1.34,110,H=160,l=.5,hd=.3,hF=[120,20],w=-.3,fF=[150,0],fB=[-60,30]),a(1.52,290,H=122,l=.8,hd=.2,hF=[130,50],w=.1,fF=[160,0],fB=[-150,0]),a(1.68,340,THU,H=140,l=.3,f=0),a(1.78,350,THU,H=150,f=-1,face='grit')],
     [b(0,560,RAN),b(.14,520,H=120,l=-.3,hF=[20,-60],hB=[-60,30],w=-2.6,v=-2.7,fF=[130,0],fB=[-120,0]),b(.22,510,H=150,l=-.4,hF=[-30,-20],hB=[-90,30],fF=[190,70],fB=[-60,0],face='shout'),b(.3,470,H=104,l=.4,hF=[-40,40],hB=[-60,40],fF=[50,0],fB=[-50,0])]+L+
     [b(.94,-262,H=92,l=.6,r=PI2,f=1,hF=[-50,50],hB=[60,60],w=-2.9,v=-2.9,fF=[110,0],fB=[-90,0]),b(1.05,-208,H=146,l=.56,r=PI2,hF=[150,60],hB=[-90,10],w=0,v=-2.9,fF=[170,0],fB=[-180,0],face='shout'),b(1.18,-196,H=150,l=.5,hF=[130,60],w=0),b(1.26,-210,H=190,l=.05,hF=[-30,20],hB=[40,10],w=-2.6,fF=[80,150],fB=[-60,0]),b(1.34,-196,H=206,l=-.22,hF=[-60,10],hB=[-110,0],w=-2.8,fF=[218,190],fB=[-60,0]),b(1.46,-190,H=200,l=-.1,fF=[90,160],fB=[-60,0]),b(1.62,-200,H=140,l=.4,hF=[80,20],hB=[-40,20],w=-2.7,v=-2.8,fF=[130,0],fB=[-120,0]),b(1.78,-190,RAN)],
     [C(1.06,'b','pelvis',s=130,short=20,low=-50,power='heavy',freeze=4,ang=0),C(1.35,'b','neck',part='footF',short=24,low=50,freeze=3,ang=0,kick=18)],[c(.12,'a',sfx='slash',k=1),c(.22,'b',dust=1.4),c(.24,'b',fx='docKhi'),c(.34,'b',sfx='jump'),c(1.02,'b',sfx='slash',k=1),c(1.07,'b',fx='tuDoc')],dark=[D(t0=.3,t1=1.3,k=.3)])
def truu_tuy():
    """Trừu Tủy Đoạt Mệnh: chui dưới cú quét, chưởng độc vào cổ tay, thúc gối, hai chưởng vào ngực đẩy lùi."""
    return xong('truu_tuy_chuong',
     [a(0,0,THU),a(.12,-6,THU,H=160,hF=[10,-70],w=-2.5,g='duoi'),a(.26,40,H=154,l=.3,hF=[148,-40],w=-.1,fF=[160,0],fB=[-160,0],g='duoi',face='shout'),a(.38,44,H=160,l=.2,hF=[90,20],w=1.1),a(.5,36,H=172,l=-.05,hd=.2,hF=[110,20],w=.2,fF=[110,0],fB=[-120,0],face='hurt'),a(.62,30,RU,H=170,l=.1,hd=.2,w=-1.6),a(.74,24,RU,H=168,l=.1,hd=.2,fF=[90,0],fB=[-110,0]),a(.94,10,RU,H=176,l=-.1,hd=.1),a(1.06,0,RU,H=166,l=.1,hd=.3),a(1.2,-20,RU,H=170,l=-.1,hd=0,fF=[130,9],fB=[-90,9]),a(1.46,-250,RU,H=118,l=.5,hd=.3,w=-2.0,fF=[150,9],fB=[-110,9]),a(1.64,-290,THU,H=130,l=.3,hd=.15,face='grit')],
     [b(0,500,RAN,H=140),b(.2,430,LUOT,H=74,l=1.0),b(.34,330,LUOT,H=80,l=.95),b(.42,306,H=130,l=.4,hF=[-60,30],hB=[-60,10],w=-2.9,v=-2.9,fF=[140,0],fB=[-130,0]),b(.5,300,CHUONG,hB=[170,10],face='shout'),b(.64,290,H=160,l=.3,hF=[-80,-20],hB=[60,0],w=-2.7,v=-2.8,fF=[150,0],fB=[-140,0]),b(.8,286,H=166,l=.1,hF=[-90,10],hB=[40,0],fF=[130,0],fB=[-120,0]),b(.94,262,H=150,l=.56,hF=[172,-20],hB=[-100,10],w=-2.9,v=-2.9,fF=[170,0],fB=[-180,0]),b(1.05,284,H=150,l=.2,hF=[-90,20],hB=[-110,0]),b(1.18,282,CHUONG,hB=[176,-20],face='shout'),b(1.34,276,CHUONG,H=146),b(1.64,250,RAN)],
     [C(.51,'b','handF',part='handB',freeze=3,quiet=True,ang=3.4),C(.95,'b','neck',part='handF',short=55,low=60,freeze=2,ang=3.1,kick=12),C(1.19,'b','neck',part='handB',short=60,low=60,power='heavy',freeze=4,ang=3.1,kick=30)],
     [c(.22,'a',sfx='slash',k=1.2),c(.1,'b',sfx='dash'),c(.52,'b',fx='tuDoc'),c(1.2,'b',fx='bichLan'),*[c(1.26+i*.07,'a',dust=.8) for i in range(3)]],taint=[D(by='a',t0=.5,t1=3.2)])
def kep_con():
    """Hóa Công Phá Côn, nửa đầu: Xanh bổ, Đỏ chéo song đao kẹp cứng, trượt theo thân côn vào, đá xoay vào hàm."""
    return xong('kep_con_truot',
     [a(0,0,THU),a(.14,4,VUNG,H=204),a(.3,40,BO,H=160,hF=[146,-80],w=-.2,face='shout'),a(.5,46,BO,H=140,w=.2,face='grit'),a(.62,44,H=160,l=.1,hF=[70,-70],w=-1.0,fF=[130,0],fB=[-140,0]),a(.74,36,H=170,l=0,hF=[10,-70],w=-1.8),a(.88,20,DAU,RU,l=-.3,hd=-.3),a(1.06,-90,H=130,l=.3,hd=.2,hF=[100,40],w=0,fF=[140,9],fB=[-120,9],face='grit')],
     [b(0,560,RAN),b(.16,490,H=160,l=.1,hF=[100,-60],hB=[20,-60],w=-1.9,v=-1.0,fF=[130,0],fB=[-140,0]),b(.3,452,H=140,l=.2,hF=[130,-40],hB=[50,-50],w=-2.3,v=-.8,fF=[130,0],fB=[-170,0],face='grit'),b(.48,400,H=136,l=.4,hF=[140,-20],hB=[70,-30],w=-2.3,v=-.8,fF=[-40,20],fB=[130,0]),b(.6,300,H=150,l=.4,hF=[110,-10],hB=[60,-10],w=-2.2,v=-.9,fF=[130,0],fB=[-120,0]),b(.7,270,f=0,H=200,l=.1,hF=[30,0],hB=[30,0],w=-1.6,v=-1.6,fF=[40,0],fB=[-40,50]),b(.78,262,f=.7,H=222,l=-.2,fF=[70,140],fB=[-40,0]),b(.87,262,f=-1,H=238,l=-.8,hd=.35,hF=[-40,10],hB=[-120,-10],w=-2.5,v=-2.7,fF=[214,322],fB=[-40,0],face='shout'),b(.95,256,H=234,l=-.7,fF=[200,318],fB=[-40,0]),b(1.08,250,H=160,l=.2,hF=[60,10],hB=[-40,20],w=-2.8,v=-2.8,fF=[120,0],fB=[-110,0])],
     [C(.31,'a','cross',s=175,guard='cao',power='heavy',freeze=4,brace=.2,ang=1.3),C(.88,'b','neck',part='footF',short=26,low=-6,power='heavy',freeze=3,ang=3.5)],[c(.26,'a',sfx='slash',k=1.3),c(.5,'b',sfx='slash',k=.7),c(.84,'b',sfx='slash',k=.8)])
def phi_thien():
    """Bích Lân Độc Vụ Phi Thiên: lốc độc quanh thân, vọt lên đỉnh, ba đao từ trên trời, bổ xuống bị côn chặn, đạp côn lộn ra."""
    B=[b(0,760,RAN),b(.16,760,H=96,l=.6,hF=[70,70],hB=[-40,60],w=-2.8,v=-2.8,fF=[90,0],fB=[-84,0])]
    B+=[b(.28,750,y=20,H=222,l=.05,hd=-.2,hF=[50,-130],hB=[-40,-130],w=-2.0,v=-1.4,fF=[20,0],fB=[-16,0]),b(.5,700,y=470,H=194,l=.1,hF=[80,-90],hB=[-80,-80],w=-2.4,v=-2.6,fF=[90,130],fB=[-40,110]),b(.62,670,y=560,H=192,l=.45,hF=[-40,-60],hB=[150,50],fF=[70,130],fB=[30,120],face='shout'),b(.74,640,y=590,H=194,l=.4,hF=[152,40],hB=[-50,-50]),b(.86,600,y=580,H=194,l=.5,hF=[-40,-70],hB=[154,66]),b(1.02,520,y=500,H=200,l=.1,hd=-.2,hF=[70,-130],hB=[-20,-140],w=-2.0,v=-1.0,fF=[50,90],fB=[-80,110],r=.3),b(1.2,370,y=400,H=204,l=.3,hF=[120,110],hB=[110,70],w=.75,v=.95,fF=[0,60],fB=[-110,110],r=.3),b(1.34,340,y=360,H=190,l=.3,hF=[112,104],hB=[100,66],w=.75,v=.95,fF=[40,90],fB=[-60,110],r=.2),b(1.44,350,y=430,H=200,l=-.1,hF=[60,-60],hB=[-60,-60],w=-2.0,v=-2.2,fF=[40,10],fB=[-40,80],r=-.1)]
    L=ve(bay('lonsau',1.48,2.04,360,760,60,y0=430,r=-.1),w=-2.4,v=-2.6);B+=L;B+=[b(2.1,770,H=108,l=.55,hd=-.3,hF=[90,30],hB=[-60,40],w=-2.8,v=-2.8,r=-PI2,fF=[140,0],fB=[-130,0]),b(2.24,780,RAN)]
    return xong('phi_thien',
     [a(0,0,THU),a(.4,-10,THU,hd=-.3),a(.72,-14,THU,hd=-.35,hF=[90,-70],w=-2.4),a(.86,-18,THU,hd=-.35,hF=[100,-80],w=-4.4),a(1.0,-20,THU,hd=-.35,hF=[90,-80],w=-PI2-.6),a(1.2,-24,H=176,l=.02,hd=-.25,hF=[84,-128],w=-PI2-.24,fF=[130,0],fB=[-150,0],g='rong',face='grit'),a(1.38,-26,H=140,l=.08,hF=[86,-118],w=-PI2-.2),a(1.5,-30,H=192,l=.06,hF=[100,-130],w=-PI2-.3,face='shout'),a(1.8,-20,THU,w=-PI2-.6),a(2.24,0,THU,w=-PI2-.6)],
     B,[C(1.21,'b','weapon',s=150,guard='cao',power='heavy',freeze=4,brace=.14,ang=1.57),],
     [c(.02,'b',fx='tuDoc'),c(.28,'b',sfx='jump'),c(.28,'b',dust=1.2),c(1.14,'b',sfx='slash',k=1.2),c(1.22,'a',fx='nutDat',part='footB'),c(2.08,'b',land=.9),c(.8,'a',sfx='slash',k=1)],[phi(.62,.84,110),phi(.74,.95,-70,hand='handF'),phi(.86,1.06,100)],twist=[D(by='b',t0=0,t1=.4)])
def xuyen_tam():
    """Vạn Độc Xuyên Tâm: bốn phi đao, nấp sau mũi cuối lao tới húc vai, rồi song đao xoáy thẳng vào thân côn đẩy Xanh cày lùi."""
    return xong('van_doc_xuyen_tam',
     [a(0,0,THU),*[a(.2+.12*i,-5*i,THU,hF=[104,(-40,30,-20,40)[i%4]],w=-.6-1.5*(i+1)) for i in range(4)],a(.74,-24,THU,w=-PI2-.6),a(.84,-40,DAU,H=176,l=-.2,w=-PI2-.9),a(1.02,-90,THU,H=160,w=-PI2-.9,face='grit'),a(1.24,-96,THU,H=146,w=-PI2-.8),a(1.4,-170,THU,H=140,l=-.1,hF=[66,-6],w=-PI2-.9,fF=[156,9],fB=[-120,9]),a(1.7,-420,THU,H=126,l=.15,hF=[80,10],w=-PI2-.8,fF=[156,9],fB=[-146,9]),a(1.9,-450,THU,H=140,w=-PI2-.6)],
     [b(0,960,RAN),b(.08,950,H=160,l=.4,hF=[-60,30],hB=[156,-60],w=-2.9,v=-2.9,fF=[150,0],fB=[-150,0],face='shout'),b(.2,930,H=150,l=.5,hF=[158,20],hB=[-40,-20]),b(.32,890,H=160,l=.4,hF=[-50,-20],hB=[158,-30]),b(.44,800,H=146,l=.6,hF=[156,30],hB=[-70,20],fF=[150,0],fB=[-160,0]),b(.56,560,LUOT,fF=[-60,30],fB=[140,10]),b(.7,300,LUOT,H=126),b(.82,262,CHUONG,face='shout'),b(.94,256,CHUONG,H=158),b(1.1,290,H=118,l=.2,hF=[-90,30],hB=[-110,10],w=-.2,v=-.1,fF=[140,0],fB=[-110,0]),b(1.25,240,H=146,l=.72,hF=[168,-6],hB=[150,20],w=-.05,v=.02,fF=[190,0],fB=[-205,0],face='shout'),b(1.45,150,H=140,l=.76,hF=[168,-4],hB=[150,22],fF=[-60,20],fB=[140,0]),b(1.68,-50,H=144,l=.7,hF=[160,0],hB=[140,20],fF=[170,0],fB=[-180,0]),b(1.9,0,RAN)],
     [C(.83,'b','pelvis',part='handB',short=30,low=-110,freeze=3,ang=3.1),C(1.26,'b','weapon',s=150,guard='cheo',power='heavy',freeze=4,brace=.4,xa=96,ang=3.1,kick=26)],
     [c(.44,'b',sfx='dash',k=1.1),c(.5,'b',dust=1),c(1.1,'b',fx='tuDoc'),c(1.26,'b',fx='bichLan'),*[c(1.34+i*.08,'a',dust=.9) for i in range(5)]],[phi(.08,.3,120),phi(.2,.42,-80,hand='handF'),phi(.32,.54,110),phi(.44,.66,-60,hand='handF')],after=[D(by='b',t0=.46,t1=.8),D(by='b',t0=1.2,t1=1.7)])

# ================= THIẾU LÂM =================
def thac_thap():
    """Thiên Vương Thác Tháp: Đỏ bổ song đao từ trời, côn nâng ngang đỡ trọn, nền nứt, duỗi gối hất Đỏ ngược lên trời."""
    B=[b(0,560,RAN),b(.12,540,H=100,l=.6,hF=[60,70],hB=[-40,60],w=-2.8,v=-2.8,fF=[90,0],fB=[-84,0]),b(.24,500,y=30,H=220,l=.05,hd=-.2,hF=[60,-130],hB=[-30,-130],w=-2.1,v=-1.2,fF=[20,0],fB=[-16,0]),b(.46,420,y=420,H=198,l=-.15,hF=[70,-140],hB=[-20,-146],w=-2.2,v=-1.0,fF=[70,120],fB=[-80,120],face='shout'),b(.62,360,y=400,H=202,l=.3,hF=[120,-90],hB=[90,-120],w=-1.2,v=-.6,fF=[30,60],fB=[-90,100],r=.5),b(.74,318,y=390,H=200,l=.3,hF=[120,110],hB=[110,70],w=.75,v=.95,fF=[0,60],fB=[-110,110],r=.3),b(.92,312,y=350,H=190,l=.34,hF=[112,104],hB=[100,66],w=.75,v=.95,fF=[40,90],fB=[-70,110],r=.25)]
    L=ve(bay('vang',1.0,1.72,320,700,260,y0=350,r=0),w=-2.2,v=-2.0);B+=L+[b(1.78,725,H=104,l=.5,hF=[90,40],hB=[-40,50],w=-2.6,v=-2.6,r=-PI2,fF=[144,9],fB=[-130,9],face='grit'),b(1.94,740,RAN)]
    return xong('thien_vuong_thac_thap',
     [a(0,0,THU),a(.4,-8,THU,H=168,hd=-.3,hF=[92,-60],w=-.3,g='rong'),a(.64,-10,H=184,l=.02,hd=-.3,hF=[84,-128],w=-.2,fF=[130,0],fB=[-146,0],g='rong',face='grit'),a(.9,-10,H=122,l=.1,hd=-.2,hF=[88,-112],w=-.18),a(1.0,-12,H=230,l=-.02,hd=-.3,hF=[94,-156],w=-.2,fF=[100,0],fB=[-110,0],face='shout'),a(1.2,-10,H=216,hF=[96,-130],w=-.3),a(1.5,0,THU),a(1.94,0,THU)],
     B,[C(.75,'b','weapon',s=160,guard='cao',power='heavy',freeze=4,brace=.2,ang=1.57),C(.75,'b','weapon',hand='B',s=160,guard='cao',freeze=4,brace=.2,quiet=True,ang=1.57)],
     [c(.24,'b',sfx='jump'),c(.24,'b',dust=1),c(.68,'b',sfx='slash',k=1.3),c(.78,'a',fx='nutDat',part='footB',dust=1.2),c(1.0,'a',song='kinh',k=.8,sfx='slam'),c(1.75,'b',land=1.3)])
def o_long():
    """Ô Long Bàn Trụ: côn xoay quanh thân quấn lệch tay đao, đuôi côn quất ngược vào sườn, bồi một côn hất ngã."""
    L=ve(bay('banhxe',.98,1.52,444,790,170,r=0),w=-2.2,v=-2.0)
    return xong('o_long_ban_tru',
     [a(0,0,THU),a(.14,0,THU,H=166,hF=[96,-20],w=-2.3),a(.28,6,THU,H=160,hF=[100,20],w=-4.2),a(.4,14,THU,H=156,hF=[110,0],w=-PI2-.5),a(.52,30,H=160,l=.1,hF=[60,10],w=-PI2+1.6,fF=[130,0],fB=[-130,0],g='giua'),a(.64,60,H=152,l=.3,hF=[110,30],w=-PI2+2.95,fF=[160,0],fB=[-150,0],face='shout'),a(.8,66,H=140,l=.2,hF=[0,50],w=-PI2+2.3,g='duoi'),a(.97,110,H=156,l=.36,hF=[152,10],w=-PI2-.1,fF=[178,0],fB=[-190,0]),a(1.1,116,H=190,l=0,hF=[110,-90],w=-PI2-1.0),a(1.34,100,THU,w=-PI2-.6,face='angry'),a(1.66,90,THU,w=-PI2-.6)],
     [b(0,470,GIAT),b(.18,430,CHEO,w=.1),b(.3,420,CHEO,H=150,hF=[110,50],w=.9),b(.42,400,NGANG),b(.54,390,H=160,l=.2,hF=[90,60],hB=[120,40],w=.8,v=.9,fF=[120,0],fB=[-120,0]),b(.65,392,TRUNG),b(.8,440,TRUNG,H=160,l=.2,hF=[80,10],hB=[60,20],fF=[120,9],fB=[-100,9]),b(.97,444,TRUNG,l=.1)]+L+[b(1.56,805,H=100,l=.5,hF=[90,40],hB=[-40,50],w=-2.6,v=-2.6,r=-PI2,fF=[140,9],fB=[-120,9],face='grit'),b(1.68,820,RAN)],
     [C(.19,'b','weapon',s=130,guard='cheo',freeze=1,xa=90,ang=3.4),C(.43,'b','weapon',hand='B',s=130,guard='cheo',freeze=2,xa=90,ang=3.1),C(.65,'a','pelvis',s=-190,short=24,low=-60,freeze=3,ang=0),C(.98,'a','pelvis',s=180,short=24,low=-50,power='heavy',freeze=4,ang=-.4,kick=24)],
     [*[c(x,'a',sfx='slash',k=1) for x in (.1,.3,.58,.92)],c(.2,'a',fx='kimQuang'),c(1.54,'b',land=1)])
def khoa_con():
    """Khóa Côn Đột Kích: đỡ trái phải từng nhát, dấn một bước ép thân côn khóa cổ tay, rồi đầu côn điểm ngắn ba nhịp."""
    return xong('khoa_con_dot_kich',
     [a(0,0,THU),a(.17,-14,THU,H=160),a(.34,-30,THU,H=160,w=-.2),a(.5,-36,THU,w=-.7),a(.62,10,H=152,l=.36,hF=[150,-16],w=-1.0,fF=[160,0],fB=[-170,0],g='rong',face='shout'),a(.86,20,H=146,l=.42,hF=[150,-10],w=-1.0),a(.98,10,H=160,l=.05,hF=[-30,20],w=-.1,fF=[130,0],fB=[-140,0],g='duoi'),a(1.08,26,DAM,hF=[140,40],g='giua'),a(1.17,16,DAM,l=.2,hF=[50,20]),a(1.27,60,DAM,hF=[158,-6],w=-.1),a(1.36,50,DAM,l=.2,hF=[50,20],w=.1),a(1.48,110,DAM,hF=[164,10],w=-.2),a(1.66,100,THU)],
     [b(0,460,GIAT),b(.16,410,CHEO),b(.25,400,H=160,l=.2,hF=[40,60],hB=[-100,-30],w=1.0,v=-1.6,fF=[130,0],fB=[-130,0]),b(.34,372,NGANG),b(.46,370,GIAT,H=164),b(.6,330,CHEO,w=-.1),b(.74,318,CHEO,H=146,w=-.3,hB=[120,-30],v=-.6,face='grit'),b(.9,330,CHEO,H=150,l=.2,w=-.5),b(1.08,372,TRUNG),b(1.18,398,TRUNG,l=.2,H=168),b(1.27,420,TRUNG,l=-.1,hd=-.2),b(1.38,446,TRUNG,l=-.1,H=160),b(1.48,474,TRUNG,l=-.35,hd=-.4,hF=[70,-60],hB=[-60,-40]),b(1.66,640,H=120,l=.3,hF=[90,40],hB=[-40,40],w=-2.6,v=-2.6,fF=[150,9],fB=[-120,9],face='grit'),b(1.8,670,RAN)],
     [C(.17,'b','weapon',s=130,guard='cheo',freeze=1,xa=90,ang=3.4),C(.35,'b','weapon',hand='B',s=130,guard='cheo',freeze=1,xa=90,ang=3.1),C(.62,'b','weapon',s=70,guard='cheo',freeze=3,brace=.22,xa=100,ang=3.1),C(1.08,'a','pelvis',s=150,short=30,low=-30,freeze=2,ang=0),C(1.27,'a','neck',s=150,short=30,low=50,freeze=2,ang=0),C(1.48,'a','neck',s=170,short=30,low=40,power='heavy',freeze=4,ang=-.3,kick=22)],
     [c(.12,'b',sfx='slash',k=.9),c(.3,'b',sfx='slash',k=.9),c(1.04,'a',sfx='slash',k=.6),c(1.22,'a',sfx='slash',k=.6),c(1.42,'a',sfx='slash',k=1),c(1.6,'b',dust=1)])
def gian_nhip(c,t0,cu,moi,n):
    """Giãn một chuỗi n đòn đều nhau bắt đầu ở t0: khoảng cách cu thành moi, mọi mốc phía sau lùi theo. Đòn liên hoàn quá 6 mũi mỗi giây thì mắt không theo kịp đường côn."""
    het=t0+cu*n;d=(moi-cu)*n
    f=lambda t:t if t<t0-1e-6 else round(t0+(t-t0)*moi/cu,3) if t<het-1e-6 else round(t+d,3)
    for L in c.values():
        if not isinstance(L,list):continue
        for q in L:
            if isinstance(q,dict):
                for k in ('t','t0','t1','draw'):
                    if isinstance(q.get(k),(int,float)):q[k]=f(q[k])
    return c
def van_phat():
    """Vạn Phật Triều Tông: bị ghì quỵ, Phật quang nổ bật Đỏ, rồi đâm liên hồi thành vạn ảnh, mũi cuối phóng luồng kình."""
    A=[a(0,0,H=112,l=.36,hd=.4,hF=[-30,30],w=-2.5,fF=[110,0],fB=[-130,0],g='mot',face='hurt'),a(.4,0,H=104,l=.3,hd=.5,hF=[-30,34],w=-2.5,face='grit'),a(.56,0,H=214,l=-.2,hd=-.4,hF=[80,-70],w=-1.3,fF=[100,0],fB=[-110,0],face='shout'),a(.78,10,THU,H=176,w=-.6),a(.9,30,NAP)]
    t=1.0
    for i in range(5):
        A+=[a(round(t,3),70+i*34,DAM,hF=[164,(-20,30,-34,16,0)[i]],w=(-.12,.1,-.2,.06,0)[i],face='shout'),a(round(t+.06,3),66+i*34,DAM,l=.3,hF=[30,10],w=0)];t+=.125
    A+=[a(1.74,220,NAP,H=144,l=-.06),a(1.9,220,NAP,H=138,l=-.1),a(2.0,330,DAM,H=144,l=.58,hF=[168,0]),a(2.2,340,DAM,H=150),a(2.4,330,THU)]
    B=[b(0,310,CHUONG,H=160,l=.46),b(.4,304,CHUONG,H=164,l=.4),b(.58,390,H=196,l=-.3,hd=.2,hF=[80,-90],hB=[60,-110],w=-2.0,v=-1.8,fF=[130,70],fB=[40,30],y=90,face='hurt'),b(.8,600,y=0,H=110,l=.5,hF=[90,40],hB=[-50,40],w=-2.4,v=-2.4,fF=[150,9],fB=[-130,9],face='grit'),b(.96,590,H=150,l=.2,hF=[100,-20],hB=[40,-20],w=-2.0,v=-1.0,fF=[130,0],fB=[-140,0]),
       b(1.12,600,H=150,l=.1,hF=[120,-40],hB=[50,10],w=-2.0,v=-.8),b(1.25,620,H=150,l=.14,hF=[110,20],hB=[60,-30],w=-1.8,v=-1.2),b(1.38,640,TRUNG,l=-.1),b(1.5,676,TRUNG,H=160,l=.2),b(1.8,740,H=150,l=.1,hF=[110,-20],hB=[50,-10],w=-2.2,v=-.9,fF=[130,0],fB=[-140,0]),b(2.0,790,H=160,l=-.2,hF=[110,-20],hB=[50,-20],w=-2.2,v=-.9,fF=[140,9],fB=[-110,9],face='hurt')]
    B+=ve(bay('vang',2.03,2.56,800,1180,150,r=0),w=-2.2,v=-2.0)+[b(2.62,1200,H=104,l=.5,hF=[90,40],hB=[-40,50],w=-2.6,v=-2.6,r=-PI2,fF=[140,9],fB=[-120,9],face='grit')]
    return gian_nhip(xong('van_phat_trieu_tong',A,B,[C(1.0,'a','cross',s=185,freeze=0,ang=0),C(1.125,'a','cross',s=185,freeze=0,ang=0),C(1.25,'a','cross',s=185,freeze=0,ang=0),C(1.375,'a','neck',s=185,short=34,low=50,freeze=1,ang=0),C(1.5,'a','pelvis',s=185,short=34,low=-20,freeze=2,ang=0),C(2.0,'a','neck',s=200,short=40,low=50,power='heavy',freeze=4,ang=0,kick=28)],
     [c(.1,'b',fx='docKhi'),c(.5,'a',fx='kimQuang'),c(.56,'a',song='kinh',k=1.1,fx='kimQuang',sfx='slam',dust=1.2),*[c(.97+i*.125,'a',sfx='slash',k=.6) for i in range(5)],c(1.76,'a',song='loe',k=.6),c(1.78,'a',fx='kimQuang'),c(2.0,'a',song='kinh',k=1.2,lech=240),c(2.58,'b',land=1.1)],
     drain=[D(by='b',part='handB',t0=0,t1=.44)],after=[D(by='a',t0=.96,t1=1.62)],bongcon=[D(by='a',t0=.96,t1=2.12)]),1.0,.125,.16,5)
def phong_quyen():
    """Phong Quyển Tàn Vân: côn xoay thành bánh gió cuốn khói, lướt tới quét phải, quét trái, xoay trọn người hất Đỏ bay."""
    A=[a(0,0,THU)]+[a(round(.1+.085*i,3),26*i,THU,H=178-2*i,l=.16,hF=[108,-12+10*(i%2)],w=round(-.6-1.45*(i+1),2),fF=[130 if i%2 else -20,0 if i%2 else 24],fB=[-130 if i%2 else 90,0]) for i in range(5)]
    W=-PI2-.6
    A+=[a(.64,180,VUNG,w=W-2.1),a(.76,230,BO,w=W+.6,face='shout'),a(.86,240,BO,H=150,l=.3,hF=[90,60],w=W+1.8),a(.97,290,H=152,l=.3,hF=[148,20],w=W+.3,fF=[170,0],fB=[-170,0],g='duoi'),a(1.06,310,f=0,H=164,l=.1,hF=[40,-30],w=W-.97,fF=[50,0],fB=[-50,0]),a(1.13,330,f=-.9,H=150,l=.1,w=W-.97,fF=[60,0],fB=[-60,0]),a(1.19,350,f=0,H=140,w=W-.97),a(1.3,380,DAM,f=1,H=134,hF=[156,24],w=W+.5,face='shout'),a(1.42,390,H=176,l=0,hd=-.2,hF=[110,-110],w=W-.6,fF=[150,0],fB=[-150,0]),a(1.66,390,THU,w=W)]
    return xong('phong_quyen_tan_van',A,
     [b(0,560,RAN),b(.3,600,H=160,l=-.1,hF=[90,-60],hB=[50,-40],w=-2.0,v=-1.4,fF=[140,0],fB=[-110,0],face='grit'),b(.62,650,H=158,l=0,hF=[100,-50],hB=[40,-20],w=-2.1,v=-1.0,fF=[130,0],fB=[-140,0]),b(.77,664,H=134,l=.2,fF=[130,0],fB=[-160,0]),b(.96,724,H=150,l=.2,hF=[110,20],hB=[50,20],w=-1.6,v=-.6,fF=[130,0],fB=[-150,0]),b(1.12,770,H=166,l=0,hF=[70,-30],hB=[-60,-30],w=-2.2,v=-2.4,fF=[120,0],fB=[-120,0]),b(1.3,808,TRUNG)]
     +ve(bay('vang',1.34,1.98,812,1240,330,r=0),w=-2.2,v=-2.0)+[b(2.04,1260,H=100,l=.5,hF=[90,40],hB=[-40,50],w=-2.6,v=-2.6,r=-PI2,fF=[144,9],fB=[-130,9],face='grit'),b(2.16,1265,RAN)],
     [C(.77,'a','cross',s=180,power='heavy',freeze=2,ang=.3),C(.98,'a','cross',s=180,freeze=2,ang=3.0),C(1.31,'a','pelvis',s=185,short=26,low=-20,power='heavy',freeze=4,ang=-.8,kick=26)],
     [*[c(.08+i*.11,'a',sfx='slash',k=.8) for i in range(5)],c(.2,'a',song='kinh',k=.7),c(.72,'a',sfx='slash',k=1.1),c(.93,'a',sfx='slash',k=1.1),c(1.24,'a',sfx='slash',k=1.4,dust=1),c(2.0,'b',land=1.2)])
def do_giang():
    """Đạt Ma Độ Giang: sóng độc sát sàn, Xanh chống côn vọt qua, lướt trên đầu sóng, giáng cước vào vai rồi đáp quét trụ."""
    S=[q for q in ve(bay('sao',.4,.98,60,470,250,r=0),w=.9) if q['t']<.86]
    for q in S:
        if q['t']>.66:q['w']=.1
    return xong('dat_ma_do_giang',
     [a(0,0,THU),a(.2,10,H=150,l=.3,hF=[100,-30],w=.1,fF=[120,0],fB=[-130,0]),a(.32,40,H=128,l=.3,hF=[96,50],w=1.0,fF=[90,0],fB=[-100,0],face='angry')]+S+[a(.9,400,y=190,H=212,l=-.5,hd=.2,hF=[40,-30],w=-.4,fF=[214,170],fB=[40,120],r=0,face='shout'),a(1.0,430,y=120,H=210,l=-.3,hF=[40,-40],w=-.8,fF=[180,120],fB=[30,90]),a(1.12,450,H=122,l=.4,hF=[90,20],w=-.9,fF=[150,0],fB=[-150,0],g='duoi'),a(1.26,470,H=96,l=.6,hF=[-10,40],w=-1.9,g='duoi'),a(1.4,510,H=92,l=.74,hF=[140,80],w=.16,fF=[180,0],fB=[-180,0],face='shout'),a(1.52,516,H=130,l=.3,hF=[90,60],w=1.2),a(1.74,510,THU)],
     [b(0,760,RAN),b(.1,750,H=180,l=-.05,hF=[60,-140],hB=[-20,-140],w=-1.9,v=-1.2,fF=[130,0],fB=[-120,0]),b(.22,730,H=120,l=.7,hF=[120,80],hB=[150,50],w=.9,v=.5,fF=[150,0],fB=[-150,0],face='shout'),b(.5,724,H=150,l=.1,hd=-.4,hF=[80,40],hB=[-40,40],w=-2.6,v=-2.6,fF=[130,0],fB=[-130,0],face='angry'),b(.76,712,H=164,l=0,hd=-.5,hF=[100,-40],hB=[20,-40],w=-2.1,v=-1.0),b(.9,704,H=170,l=.1,hF=[104,-40],hB=[30,-40]),b(1.02,740,H=150,l=-.4,hd=.3,hF=[60,-70],hB=[-60,-40],w=-2.2,v=-2.4,fF=[140,9],fB=[-90,9],face='hurt'),b(1.26,850,H=150,l=.2,hF=[90,10],hB=[-40,20],w=-2.6,v=-2.6,fF=[130,0],fB=[-120,0]),b(1.36,862,H=110,l=.4,hF=[60,40],hB=[-60,30],fF=[80,0],fB=[-80,0])]
     +ve(bay('lonsau',1.42,1.94,868,1120,200,r=0),w=-2.6,v=-2.6)+[b(2.0,1130,H=104,l=.55,hF=[90,40],hB=[-50,40],w=-2.8,v=-2.8,r=-PI2,fF=[140,0],fB=[-130,0])],
     [C(.91,'a','neck',part='footF',short=30,low=20,power='heavy',freeze=4,ang=.3,kick=22)],[c(.16,'b',sfx='slash',k=1.2),c(.22,'b',fx='bichLan'),c(.38,'a',sfx='jump',dust=1),c(1.12,'a',land=.8),c(1.34,'a',sfx='slash',k=1.2),c(1.42,'b',sfx='jump'),c(1.98,'b',land=.7)],
     waves=[D(by='b',t0=.24,t1=.8,x0=640,x1=-160)],free=[D(by='a',t0=.34,t1=.62)],plants=[D(by='a',part='weapon',t0=.36,t1=.5,x=230)])
def hoi_thu():
    """Bàn Long Hồi Thủ: quay lưng kéo côn chạy, đầu côn lê sau lưng chĩa về Đỏ. Đỏ đuổi lao vào, Xanh dừng phắt đâm ngược ra sau mà không quay mặt lại, rồi xoay người đạp thẳng."""
    KEO=D(f=-1,hB=[90,0],g='mot')
    return xong('ban_long_hoi_thu',
     [a(0,0,THU),a(.14,-14,f=0,H=172,l=.05,hF=[0,10],hB=[60,0],w=-1.9,fF=[50,0],fB=[-50,0],g='mot'),a(.28,-80,KEO,H=170,l=.32,hd=.15,hF=[-70,50],w=-3.35,fF=[140,0],fB=[-120,12],face='grit'),a(.44,-190,KEO,H=166,l=.36,hF=[-74,52],w=-3.38,fF=[-50,22],fB=[120,0]),a(.58,-270,KEO,H=160,l=.22,hF=[-60,44],w=-3.3,fF=[140,0],fB=[-130,0]),a(.7,-285,KEO,H=142,l=.1,hF=[10,30],w=-3.2,fF=[150,0],fB=[-140,0]),
      a(.8,-262,KEO,H=150,l=.42,hd=.2,hF=[-166,-4],w=-3.14,fF=[170,0],fB=[-200,0],face='shout'),a(.9,-258,KEO,H=150,l=.42,hF=[-162,0],w=-3.14,fF=[170,0],fB=[-200,0]),a(.98,-250,KEO,H=158,l=.2,hF=[-20,34],w=-3.3,fF=[140,0],fB=[-150,0]),a(1.07,-205,f=0,H=186,l=.05,hd=0,hF=[-20,10],hB=[70,10],w=-2.6,fF=[50,0],fB=[-50,0],g='motduoi'),a(1.17,-110,RU,g='motduoi',hF=[-70,0],w=-1.8,f=1,H=208,l=-.12,hB=[90,-20],fF=[84,186],fB=[-40,0]),a(1.28,-12,RU,g='motduoi',w=-1.75,H=212,l=-.46,hd=.3,hF=[-80,0],hB=[110,-10],fF=[228,196],fB=[-56,0],face='shout'),a(1.38,-4,RU,g='motduoi',w=-1.75,H=210,l=-.44,hF=[-80,0],fF=[224,196],fB=[-60,0]),a(1.54,-20,THU),a(1.8,-20,THU)],
     [b(0,480,RAN),b(.2,465,LUOT,fF=[-50,26],fB=[130,10]),b(.4,405,LUOT,fF=[150,0],fB=[-150,20]),b(.6,320,LUOT,fF=[-50,26],fB=[130,10]),b(.79,222,LUOT,H=164,l=.3,hd=-.1,face='hurt'),b(.88,250,TRUNG,H=144,l=.62,hd=.4,hF=[70,70],hB=[50,80],w=-3.6,v=-3.6,fF=[60,0],fB=[-120,0]),b(1.08,286,TRUNG,H=150,l=.5,hd=.3,hF=[60,70],hB=[40,80],w=-3.5,v=-3.5),b(1.28,290,TRUNG,H=164,l=.2),b(1.46,460,H=140,l=.6,hd=.3,hF=[130,40],hB=[120,50],w=-2.2,v=-2.2,fF=[150,9],fB=[-60,9]),b(1.66,580,H=112,l=.4,hF=[90,40],hB=[-40,40],w=-2.6,v=-2.6,fF=[144,9],fB=[-120,9],face='grit'),b(1.8,600,RAN)],
     [C(.8,'a','pelvis',g='mot',s=380,short=34,low=-40,power='heavy',guc=True,freeze=5,ang=0,kick=24),C(1.28,'a','pelvis',part='footF',short=34,low=-10,power='heavy',freeze=4,ang=0,kick=22)],
     [c(.2,'a',sfx='dash',k=.6),c(.3,'b',sfx='dash'),c(.44,'a',dust=.7),c(.6,'a',dust=1),c(.75,'a',sfx='slash',k=1.2),c(1.23,'a',sfx='slash',k=.8),*[c(1.34+i*.08,'b',dust=.8) for i in range(4)]])
def nhi_long():
    """Nhị Long Hí Hải: cầm giữa côn. Đầu trước bổ chéo xuống rồi khựng, đầu sau luồn dưới hất ngược lên rồi khựng, nghỉ một nhịp, đâm một mũi nặng hất Đỏ bay.
    Nhịp nhanh, nhanh, nặng. Côn chỉ quay một chiều (âm) suốt chiêu, không lúc nào quá 30 độ mỗi khung, để mắt theo được hai đầu côn (DC-21)."""
    G=D(g='giua')
    A=[a(0,0,THU),
       a(.08,6,G,H=178,l=-.06,hd=.05,hF=[64,-46],w=-2.0,fF=[120,0],fB=[-140,0],face='angry'),          # đầu trước giơ cao sau vai
       a(.2,26,G,H=150,l=.32,hd=-.05,hF=[122,8],w=.3,fF=[166,0],fB=[-156,0],face='shout'),            # bổ chéo xuống
       a(.28,28,G,H=148,l=.34,hF=[124,10],w=.32,fF=[166,0],fB=[-156,0]),                               # khựng: thấy rõ đầu nào vừa đánh
       a(.4,38,G,H=150,l=.16,hF=[90,42],w=-2.2,fF=[150,0],fB=[-150,0]),                                # đầu sau luồn dưới ra trước
       a(.48,54,G,H=146,l=.22,hd=-.1,hF=[104,24],w=-3.55,fF=[160,0],fB=[-150,0],face='shout'),         # hất ngược lên
       a(.6,56,G,H=148,l=.2,hF=[104,22],w=-3.6,fF=[160,0],fB=[-150,0]),                               # khựng
       a(.74,80,NAP,w=-6.45),a(.9,210,DAM,w=-6.28,face='shout'),a(1.04,216,DAM,H=154,l=.4,w=-6.28),a(1.6,210,THU,w=-6.88)]
    x=650
    B=[b(0,430,H=160,l=.1,hF=[110,-30],hB=[40,-10],w=-2.1,v=-.9,fF=[130,0],fB=[-140,0],face='grit'),
       b(.2,446,H=150,l=.1,hF=[112,-50],hB=[46,-30],w=-2.2,v=-.9,fF=[130,0],fB=[-150,0]),
       b(.48,470,H=150,l=.34,hF=[112,-50],hB=[46,-30],w=-2.2,v=-.9,fF=[70,30],fB=[-150,0]),
       b(.74,610,H=160,l=-.1,hF=[70,-60],hB=[-60,-30],w=-2.2,v=-2.4,fF=[130,0],fB=[-120,0],face='hurt'),
       b(.9,x,TRUNG,y=0,z=0)]
    B+=ve(bay('vang',.92,1.38,x+10,x+430,120,r=0),w=-2.2,v=-2.0)+[b(1.44,x+470,H=38,l=-1.5,hd=-.15,hF=[-70,-40],hB=[-120,-10],w=-2.6,v=-2.6,fF=[176,40],fB=[150,14],face='hurt'),
       b(1.8,x+540,H=38,l=-1.5,hd=-.15,hF=[-70,-30],hB=[-120,-6],fF=[176,26],fB=[150,10]),b(1.98,x+546,H=84,l=.5,hd=-.1,hF=[90,60],hB=[60,70],fF=[110,8],fB=[-110,8],face='grit'),b(2.14,x+546,RAN)]
    CT=[C(.2,'a','cross',s=170,freeze=1,ang=-.4),C(.48,'a','kneeF',s=-170,freeze=1,ang=.6),C(.9,'a','pelvis',s=195,short=34,low=-40,power='heavy',freeze=4,ang=0,kick=22)]
    return xong('nhi_long_hi_hai',A,B,CT,[c(.15,'a',sfx='slash',k=.9),c(.43,'a',sfx='slash',k=.9),c(.86,'a',sfx='slash',k=1.2),c(1.38,'b',land=1.8,dust=1.8,fx='nutDat',part='pelvis',sfx='slam',k=.8),*[c(1.42+i*.06,'b',dust=1) for i in range(4)]])
def phuc_ho():
    """Kim Cang Phục Hổ: Đỏ liều ôm khóa, Xanh hạ tấn lấy côn móc sau gối quật ngửa, đè côn xuống, Đỏ lăn thoát sát nút."""
    f=nga
    return xong('kim_cang_phuc_ho',
     [a(0,0,THU),a(.2,-6,THU,H=150,g='rong'),a(.36,-4,H=138,l=.14,hF=[110,-10],w=-1.0,fF=[140,0],fB=[-160,0],g='rong',face='grit'),a(.52,20,H=128,l=.3,hF=[120,60],w=.5,fF=[150,0],fB=[-150,0],g='duoi'),a(.66,10,H=170,l=-.1,hF=[90,-40],w=-.5,face='shout'),a(.82,30,H=206,l=-.25,hF=[20,-150],w=-2.6,fF=[120,40],fB=[-110,0]),a(1.0,70,H=100,l=.86,hF=[140,86],w=.36,fF=[180,0],fB=[-190,0],face='shout'),a(1.16,74,H=98,l=.84,hF=[138,86],w=.36,face='grit'),a(1.34,80,H=150,l=.3,hF=[100,30],w=-.2,fF=[130,0],fB=[-140,0]),a(1.6,90,THU)],
     [b(0,520,RAN),b(.16,400,LUOT,fF=[-50,26],fB=[130,10]),b(.32,250,H=150,l=.5,hF=[150,-30],hB=[150,10],w=-2.6,v=-2.6,fF=[150,0],fB=[-150,0],face='shout'),b(.5,236,H=160,l=.3,hF=[130,-30],hB=[130,10],fF=[110,0],fB=[-110,0]),
      f(.64,290,150,-.7,l=-.2,cF=(120,150),cB=(60,190),hF=[60,-120],hB=[-40,-120],w=-2.2,v=-2.0,face='hurt'),f(.78,350,40,-1.5,l=0,cF=(110,150),cB=(60,180),hF=[60,-120],hB=[-40,-120]),f(.9,372,32,-1.52,l=.1,hd=.3,cF=(120,130),cB=(90,120),hF=[70,-60],hB=[40,-90]),
      f(1.0,590,60,-2.4,l=.6,cF=(110,110),cB=(80,110),hF=[60,40],hB=[50,50]),f(1.14,700,90,-4.2,l=.7,cF=(90,90),cB=(60,90),hF=[50,50],hB=[50,50]),b(1.3,790,H=98,l=.5,hF=[80,40],hB=[-40,50],w=-2.8,v=-2.8,r=-PI2,fF=[130,0],fB=[-120,0],face='angry'),b(1.6,830,RAN)],
     [C(.33,'b','weapon',s=40,guard='cheo',freeze=3,brace=.16,xa=96,ang=3.1),C(.54,'a','kneeF',s=60,freeze=2,ang=3.0)],[c(.12,'b',sfx='dash'),c(.5,'a',sfx='slash',k=1),c(.78,'b',land=1.4),c(.94,'a',sfx='slash',k=1.4),c(1.0,'a',fx='nutDat',sfx='slam',dust=1.3),c(1.0,'a',song='kinh',k=.6)])
def trich_tinh():
    """Trích Tinh Hoán Nguyệt: Đỏ bay bổ xuống, Xanh giấu côn sát sàn rồi bật lên đón, móc ngược đánh bật song đao, đè côn đập Đỏ rơi lưng."""
    f=nga
    return xong('trich_tinh_hoan_nguyet',
     [a(0,0,THU),a(.22,20,H=100,l=.5,hd=-.4,hF=[-20,70],w=.5,fF=[120,0],fB=[-130,0],g='duoi'),a(.36,50,H=92,l=.5,hd=-.5,hF=[-30,76],w=.6),a(.46,90,y=30,H=222,l=.1,hd=-.3,hF=[60,40],w=.3,fF=[40,90],fB=[-30,0],face='shout'),a(.6,170,y=300,H=204,l=.1,hd=-.3,hF=[140,-60],w=-.9,fF=[90,130],fB=[-50,90]),a(.72,220,y=430,H=202,l=-.2,hF=[40,-140],w=-2.4,fF=[90,120],fB=[-60,110]),a(.86,270,y=470,H=202,l=-.1,hF=[10,-146],w=-2.8),a(.98,310,y=430,H=200,l=.5,hF=[146,20],w=.3,fF=[70,120],fB=[-90,110]),a(1.12,330,y=330,H=200,l=.4,hF=[120,50],w=.9),a(1.34,340,y=0,H=100,l=.5,hF=[90,50],w=.4,fF=[140,0],fB=[-140,0],face='angry'),a(1.6,340,THU)],
     [b(0,680,RAN),b(.12,660,H=100,l=.6,hF=[60,70],hB=[-40,60],w=-2.8,v=-2.8,fF=[90,0],fB=[-84,0]),b(.22,630,y=20,H=220,l=.05,hF=[60,-130],hB=[-30,-130],w=-2.1,v=-1.2,fF=[20,0],fB=[-16,0]),b(.42,560,y=400,H=198,l=-.1,hF=[70,-140],hB=[-20,-146],w=-2.2,v=-1.0,fF=[70,120],fB=[-80,120],face='shout'),b(.6,520,y=400,H=202,l=.4,hF=[146,0],hB=[130,-40],w=-.3,v=.4,fF=[30,60],fB=[-80,90],r=.4),b(.74,560,y=430,H=204,l=-.3,hd=-.3,hF=[60,-140],hB=[-60,-130],w=-1.8,v=-2.0,fF=[90,70],fB=[-40,70],r=0,face='hurt'),b(.97,640,y=390,H=204,l=-.1,hF=[90,-80],hB=[-80,-90],fF=[100,70],fB=[-50,80],r=-.4),
      f(1.12,680,250,-1.3,l=.4,cF=(120,150),cB=(70,180),hF=[90,-90],hB=[40,-120],w=-2.2,v=-2.2),f(1.24,710,32,-1.52,l=.05,cF=(90,150),cB=(40,190),hF=[60,-130],hB=[-30,-130]),f(1.36,760,76,-1.7,l=-.2,cF=(60,170),cB=(80,150),hF=[50,-130],hB=[10,-130]),f(1.48,800,40,-2.3,l=.5,cF=(100,110),cB=(80,110),hF=[60,40],hB=[50,50]),f(1.6,860,90,-4.3,l=.7,cF=(90,90),cB=(60,90),hF=[50,50],hB=[50,50]),b(1.74,920,H=98,l=.5,hF=[80,40],hB=[-40,50],w=-2.8,v=-2.8,r=-PI2,fF=[130,0],fB=[-120,0],face='angry')],
     [C(.61,'a','cross',s=170,power='heavy',freeze=3,ang=-1.3,kick=18),C(.98,'a','pelvis',s=170,short=26,low=-40,power='heavy',freeze=4,ang=1.1,kick=24)],[c(.22,'b',sfx='jump'),c(.44,'a',sfx='jump',dust=1.2),c(.54,'a',sfx='slash',k=1.3),c(.92,'a',sfx='slash',k=1.4),c(1.24,'b',land=1.7),c(1.34,'a',land=.7)])

# ================= HỒI CUỐI =================
def doc_long():
    """Vạn Độc Quy Tông rồi Độc Long giáng thế: hút hết khói thành lốc, lao tới để lại tàn ảnh, vọt lên đỉnh, chúc đầu như mũi khoan vào chuông vàng."""
    B=[b(0,640,H=110,l=.5,hd=-.2,hF=[100,50],hB=[-80,40],w=-1.2,v=-2.9,fF=[130,0],fB=[-130,0]),b(.3,640,H=150,l=-.1,hd=-.4,hF=[80,-110],hB=[-80,-100],w=-1.6,v=-2.4,fF=[110,0],fB=[-110,0],face='shout'),b(.62,640,H=100,l=.6,hF=[40,60],hB=[-60,60],w=-2.6,v=-2.8,fF=[90,0],fB=[-90,0]),b(.74,610,y=40,H=222,l=.1,hd=-.3,hF=[70,-140],hB=[40,-140],w=-1.7,v=-1.5,fF=[20,0],fB=[-20,0]),b(1.0,500,y=560,H=200,l=0,hF=[60,-150],hB=[30,-150],w=-1.7,v=-1.5,fF=[70,120],fB=[-60,120],r=.2),b(1.2,420,y=650,H=200,l=-.1,hd=-.2,hF=[50,-150],hB=[30,-150],w=-1.7,v=-1.5,fF=[40,20],fB=[-40,40],r=1.5),
       b(1.4,330,y=720,H=206,l=.1,hF=[40,-165],hB=[10,-160],w=-1.5,v=-1.5,fF=[14,-24],fB=[-18,-14],r=2.45),b(1.56,190,y=560,H=206,l=.1,hF=[40,-165],hB=[10,-160],w=-1.5,v=-1.5,fF=[14,-24],fB=[-18,-14],r=2.6),b(1.9,180,y=530,H=202,l=.2,hF=[40,-150],hB=[10,-145],w=-1.5,v=-1.5,fF=[20,0],fB=[-30,20],r=2.55)]
    B+=ve(bay('vang',2.0,2.6,220,720,90,y0=500,r=0),w=-2.2,v=-2.0)+[b(2.66,750,H=100,l=.5,hF=[90,40],hB=[-40,50],w=-2.6,v=-2.6,r=-PI2,fF=[144,9],fB=[-130,9],face='grit'),b(2.8,760,RAN)]
    return xong('doc_long_giang_the',
     [a(0,0,THU,H=160),a(.5,-20,THU,H=150,hd=-.2,fF=[140,0],fB=[-160,0],face='grit'),a(.9,-24,H=170,l=.02,hd=-.4,hF=[96,10],hB=[60,-40],w=-1.4,fF=[130,0],fB=[-146,0],g='mot'),a(1.3,-26,H=172,l=.02,hd=-.4,hF=[40,50],hB=[50,-150],w=-.7,fF=[136,0],fB=[-156,0],g='mot',face='shout'),a(1.6,-28,H=140,l=.06,hd=-.3,hF=[40,56],hB=[54,-140],w=-.66,face='grit'),a(1.9,-30,H=106,l=.14,hd=-.2,hF=[40,40],hB=[60,-120],w=-.62,fF=[140,0],fB=[-170,0]),a(2.02,-30,H=214,l=-.1,hd=-.4,hF=[70,0],hB=[70,-160],w=-.9,fF=[110,0],fB=[-120,0],face='shout'),a(2.3,-20,H=196,l=-.3,hd=-.4,hF=[90,-40],w=-.6),a(2.5,10,H=150,l=.46,hd=-.35,hF=[70,40],w=-.9,fF=[160,0],fB=[-170,0],g='rong',face='shout'),a(2.8,14,H=146,l=.46,hF=[70,44],w=-.9)],
     B,[C(1.57,'b','head',s=170,short=1,low=-130,power='heavy',freeze=5,hold=.3,ang=1.57,kick=30)],
     [c(.0,'b',fx='tuDoc'),c(.3,'b',fx='docKhi'),c(.74,'b',sfx='jump',dust=1.4),c(1.2,'b',slow=[.2,.35]),c(1.45,'a',fx='kimChung'),c(1.6,'a',fx='nutDat',part='footB',dust=1.4),c(1.62,'a',fx='chuongNut',part='dinh'),c(1.85,'a',fx='chuongNut',part='dinh'),c(2.0,'a',song='kinh',k=1.3,sfx='slam',fx='chuongVo'),c(2.46,'a',fx='suTuHong'),c(2.6,'a',fx='suTuHong'),c(2.64,'b',land=1.2),c(2.72,'a',fx='suTuHong')],
     free=[D(by='a',t0=.8,t1=2.3)],twist=[D(by='b',t0=0,t1=.62,k=.6)],dark=[D(t0=0,t1=2.1,k=.42)],dragon=[D(by='b',t0=.72,t1=1.9)],tatvet=[D(by='b',t0=1.98,t1=2.7)])
XDAU=D(H=160,l=-.34,hd=.3,hF=[70,-20],w=-1.1,fF=[104,0],fB=[-136,0],face='hurt')        # Xanh trúng đao, ngả ra sau
def dao_ep():
    """Độc đao ép sát: tay trái gạt côn, đao rạch ngay vào khoảng hở; lặp lần hai lên ngực, rồi lấy đà chém một nhát nặng hất Xanh trượt dài (DC-52)."""
    GATT=D(H=158,l=.34,hF=[-60,-110],hB=[150,-10],w=-2.2,fF=[150,0],fB=[-150,0],face='shout')      # tay trái gạt côn, đao đã giơ sẵn sau vai
    A=[a(0,0,THU),a(.2,-10,THU,H=160),a(.28,-14,THU,H=160,hF=[90,-60],w=-1.5),a(.42,-24,XDAU),a(.6,-120,THU,H=150,face='grit'),a(.76,-140,THU,H=156,w=-.2),a(.84,-144,THU,hF=[80,30],w=.4),a(.98,-156,XDAU),a(1.16,-260,THU,H=146,face='grit'),a(1.34,-280,THU,H=160,hF=[96,-30],w=-.7),
       a(1.46,-290,XDAU,H=170,l=-.5,hd=.4),a(1.68,-680,H=132,l=.3,hd=.3,hF=[100,20],w=-.7,fF=[150,9],fB=[-140,9],face='hurt'),a(1.93,-790,THU,H=140,face='grit'),a(2.08,-800,THU)]
    B=[b(0,470,GIAT),b(.2,290,GATT),b(.42,196,CHEO,hB=[-80,20],face='shout'),b(.54,200,CHEO,H=146,hF=[70,90],hB=[-90,-10],w=1.3),b(.76,150,GATT,H=162),b(.86,90,GATT,H=166,l=.2,hB=[110,10]),b(.98,-20,NGANG,hF=[154,-20],hB=[-80,30],w=-.1,face='shout'),b(1.1,-14,NGANG,hF=[60,70],hB=[-90,0],w=1.1),
       b(1.3,20,H=182,l=-.1,hF=[-40,-140],hB=[90,-40],w=-2.5,fF=[120,40],fB=[-120,0],face='angry'),b(1.46,-110,CHEO,H=136,l=.6,hB=[-100,-30],w=.35,fF=[195,0],fB=[-195,0],face='shout'),b(1.6,-112,CHEO,H=130,l=.6,hF=[80,96],hB=[-110,-50],w=1.5,fF=[195,0],fB=[-195,0]),b(1.88,-60,RAN),b(2.08,-70,RAN)]
    return xong('dao_ep',A,B,[C(.2,'b','weapon',part='handB',guard='cheo',freeze=1,xa=70,ang=3.3),C(.42,'b','pelvis',s=130,short=20,low=-50,freeze=3,ang=2.6),C(.76,'b','weapon',part='handB',guard='cheo',freeze=1,xa=70,ang=3.3),C(.98,'b','neck',s=130,short=20,low=60,freeze=3,ang=3.1),C(1.46,'b','neck',s=130,short=20,low=70,power='heavy',freeze=5,ang=2.8,kick=26)],
     [*[c(x,'b',sfx='slash',k=1) for x in (.37,.93)],c(1.38,'b',sfx='slash',k=1.5),*[c(round(1.52+i*.06,3),'a',dust=.9) for i in range(4)]],after=[D(by='b',t0=.3,t1=.45),D(by='b',t0=.88,t1=1.0)])
def doc_xa_mo():
    """Mở màn: Đỏ lao sát đất từ xa, hai nhát Xanh còn đỡ kịp, nhát móc thứ ba rạch trúng, Xanh trượt về sát mép khung."""
    d=doc_xa();d['ten']='doc_xa_mo'
    d['a']=[q for q in d['a'] if q['t']<.8]+[a(.88,-60,XDAU,H=176,l=-.45,hd=.4),a(1.12,-330,H=130,l=.3,hd=.3,hF=[100,20],w=-.7,fF=[150,9],fB=[-140,9],face='hurt'),a(1.35,-400,THU,H=142,face='grit'),a(1.5,-404,THU)]
    d['b']=[q for q in d['b'] if q['t']<.8]+[b(.88,110,MOC,face='shout'),b(1.0,116,MOC,H=176,hF=[120,-110],w=-1.4),b(1.25,230,RAN),b(1.5,260,RAN)]
    d['contacts']=[q for q in d['contacts'] if q['t']<1]+[C(.88,'b','pelvis',s=130,short=20,low=-70,power='heavy',freeze=5,ang=-2.4,kick=24)]
    d['cues']=[q for q in d['cues'] if q['t']<.95]+[c(round(.95+i*.06,3),'a',dust=1) for i in range(4)];d['ne']=[];return d
def van_kinh(ai,xa=520):
    """Vận kình trước tuyệt kỹ, không chữ (DC-47). Xanh nhấc côn rồi dộng đuôi xuống sàn, côn rực đỏ. Đỏ rùn thấp, dựng đao trước mặt, tay trái miết sống đao."""
    if ai=='a':
        DUNG=D(l=.02,hd=.02,hF=[108,20],hB=[-70,50],w=-1.6,g='mot')
        A=[a(0,0,THU),a(.24,-10,DUNG,H=206,hF=[104,-56],fF=[84,0],fB=[-96,0],face='angry'),a(.38,-10,DUNG,H=212,hF=[104,-64],fF=[84,0],fB=[-96,0]),a(.5,-10,DUNG,H=158,hF=[112,22],fF=[150,0],fB=[-160,0],face='shout'),a(.9,-10,DUNG,H=154,hF=[112,20],fF=[150,0],fB=[-160,0],face='angry'),a(1.12,-10,DUNG,H=158,hF=[112,16],fF=[140,0],fB=[-150,0],face='angry'),a(1.35,-6,THU)]
        B=[b(0,xa,H=110,l=.5,hd=.1,hF=[80,40],hB=[-60,60],w=-.4,v=2.6,fF=[130,0],fB=[-130,0],face='hurt'),b(.4,xa+24,H=136,l=.34,hF=[96,20],fF=[130,0],fB=[-130,0],face='grit'),b(1.35,xa+30,RAN)]
        return xong('van_kinh_a',A,B,[],[c(.38,'a',sfx='slash',k=.6)],danh=[D(t=.5,by='a',hinh=1.5,sat=1.48)])
    A=[a(0,0,THU,H=150,face='hurt'),a(.4,-20,THU,H=150,face='grit'),a(1.2,-24,THU,H=158,face='grit')]
    THAP=D(l=.42,hd=-.3,hF=[104,-6],hB=[70,-60],w=-1.5,v=-2.0,fF=[172,0],fB=[-196,0])
    B=[b(0,xa,RAN),b(.2,xa+14,H=170,l=0,hF=[60,-120],hB=[-70,-90],w=-1.6,v=-2.2,fF=[120,0],fB=[-130,0],face='grit'),b(.46,xa+20,THAP,H=98,face='shout'),b(.9,xa+26,THAP,H=86,l=.5,face='angry'),b(1.2,xa+26,THAP,H=80,l=.56,face='angry')]
    return xong('van_kinh_b',A,B,[],[c(.2,'b',fx='docKhi')],danh=[D(t=.5,by='b',sat=1.45)],gac=[D(by='b',t0=.2,t1=1.26)],twist=[D(by='b',t0=.05,t1=.4,k=.4)])
KEO_BAT=D(H=150,l=-.18,hd=-.15,hF=[-70,-90],hB=[150,-6],w=-2.3,fF=[150,0],fB=[-140,0],face='grit')      # tay trái nắm thân côn kéo về, đao giơ sau vai
def giao_phong(ket):
    """Đối công dồn dập khúc đầu: Đỏ chém liền tay, Xanh đỡ từng nhát rồi phản ngay. ket 'da': đạp trúng bụng đẩy Đỏ ra. ket 'con': bổ côn, Đỏ đỡ được nhưng trượt lùi."""
    n=4 if ket=='da' else 3;LAY=(GIAT,D(CHEO,H=122,l=.5,hF=[60,90],w=1.2),D(GIAT,hF=[-30,-90],w=-2.4));CHEM=(CHEO,MOC,CHEO)
    A,B,K=[a(0,0,THU)],[b(0,480,GIAT)],[]
    for i in range(n):
        t=round(.17+.17*i,3);xa=-24*i;B+=[b(round(t-.075,3),xa+438,LAY[i%3]),b(t,xa+408,CHEM[i%3],face='shout')];A+=[a(t,xa,THU,H=164-4*i,face='grit')]
        K.append(C(t,'b','weapon',s=130,guard='cheo',freeze=1 if i<n-1 else 2,xa=90,ang=(3.5,4.2,1.6)[i%3]))
    T=t;cu=[c(round(q['t']-.05,3),'b',sfx='slash',k=1) for q in K]+[c(round(q['t']+.02,3),'a',dust=.5) for q in K]
    if ket=='da':
        x=xa+120;A+=[a(T+.12,xa+30,H=204,l=-.05,hF=[50,-30],w=-1.0,fF=[80,170],fB=[-60,0],g='mot',face='angry'),a(T+.24,x,H=214,l=-.5,hd=.2,hF=[40,-30],w=-1.1,fF=[228,200],fB=[-60,0],g='mot',face='shout'),a(T+.34,x+6,H=208,l=-.4,hF=[50,-30],w=-1.0,fF=[200,170],fB=[-60,0],g='mot'),a(T+.5,x+20,THU),a(T+.7,x+30,THU,face='angry')]
        B+=[b(T+.12,xa+420,CHEO,H=158,l=.3),b(T+.24,x+288,TRUNG),b(T+.34,x+370,H=160,l=-.35,hd=.35,hF=[110,-10],hB=[100,0],w=-2.2,fF=[120,40],fB=[-60,10],face='hurt'),b(T+.5,x+560,H=118,l=.5,hF=[70,40],hB=[60,60],w=-2.6,fF=[150,9],fB=[-120,9],face='grit'),b(T+.7,x+600,RAN)]
        K.append(C(round(T+.24,3),'a','pelvis',part='footF',short=28,low=-20,power='heavy',freeze=5,ang=0,kick=28));cu+=[c(T+.18,'a',sfx='slash',k=1.2)]+[c(round(T+.3+i*.05,3),'b',dust=.9) for i in range(4)]
    else:
        x=xa+70;A+=[a(T+.12,xa+10,VUNG,H=198,face='angry'),a(T+.24,x,BO,face='shout'),a(T+.34,x+10,BO,H=142,w=.35),a(T+.55,x+10,THU,face='angry')]
        DO=D(H=140,l=.12,hF=[104,-80],hB=[70,-60],w=-2.0,fF=[130,0],fB=[-150,0],face='grit');B+=[b(T+.12,x+440,DO,H=150),b(T+.24,x+458,DO),b(T+.38,x+580,DO,H=122,l=.3,fF=[150,9],fB=[-120,9]),b(T+.55,x+640,RAN)]
        K.append(C(round(T+.24,3),'a','weapon',s=180,power='heavy',freeze=4,ang=1.3,kick=24));cu+=[c(T+.16,'a',sfx='slash',k=1.3)]+[c(round(T+.3+i*.05,3),'b',dust=.8) for i in range(3)]
    for q in A+B+cu:q['t']=round(q['t'],3)
    return xong('giao_phong_'+ket,A,B,K,cu)
def ep_lui():
    """Trường côn giữ cự ly: đâm thẳng, quét ngang, bổ xuống, cả ba từ đúng tầm đầu côn. Đỏ đỡ được nhưng mỗi côn bị đẩy lùi một quãng, không vào nổi tầm đao."""
    DO=D(H=142,l=.15,hF=[112,-40],hB=[70,-30],w=-2.0,fF=[130,0],fB=[-150,0],face='grit')
    return xong('ep_lui',
     [a(0,0,THU),a(.1,-10,NAP),a(.2,60,DAM,face='shout'),a(.27,64,DAM,H=144),a(.34,50,H=166,l=.05,hF=[-30,10],w=-.5,fF=[130,0],fB=[-140,0],g='duoi',q=-2.2,face='angry'),a(.44,130,H=144,l=.5,hF=[160,0],w=0,q=0,fF=[196,0],fB=[-196,0],g='duoi',face='shout'),a(.51,136,H=146,l=.46,hF=[150,6],w=0,q=.9,fF=[196,0],fB=[-196,0],g='duoi'),
      a(.62,150,VUNG,H=206,q=0,w=-2.5,face='angry'),a(.74,230,BO,face='shout'),a(.82,236,BO,H=138,w=.34),a(1.0,236,THU)],
     [b(0,600,RAN),b(.12,580,DO),b(.2,566,DO),b(.32,650,DO,H=136),b(.44,640,DO,H=148),b(.56,730,DO,H=134,fF=[150,9],fB=[-120,9]),b(.66,735,DO,hF=[104,-80],hB=[70,-60]),b(.74,735,DO,H=136,hF=[104,-84],hB=[70,-62]),b(.86,860,DO,H=118,l=.35,fF=[150,9],fB=[-120,9]),b(1.0,890,RAN)],
     [C(.2,'a','weapon',s=300,freeze=2,ang=0,kick=16),C(.44,'a','weapon',s=300,freeze=2,ang=.2,kick=18),C(.74,'a','weapon',s=300,power='heavy',freeze=4,ang=1.3,kick=26)],
     [c(.16,'a',sfx='slash',k=1),c(.4,'a',sfx='slash',k=1.1),c(.68,'a',sfx='slash',k=1.4)]+[c(x,'b',dust=.8) for x in (.24,.3,.48,.54,.78,.84,.9)])
def hoi_ma():
    """Bàn Long Hồi Thủ: Xanh lê chân bỏ chạy như đã thua, kéo côn sau lưng; Đỏ ham đuổi sát thì Xanh quay phắt lại đâm hết tầm côn, trúng bụng, Đỏ văng xa."""
    CHAY=D(H=158,l=.62,hd=-.1,hF=[-70,40],hB=[90,-30],w=.12,g='mot',face='hurt')
    return xong('ban_long_hoi_thu',
     [a(0,0,THU),a(.1,-20,f=0,H=160,l=.1,hF=[-10,20],w=-.3,fF=[50,0],fB=[-50,0],g='mot'),a(.2,-70,CHAY,f=-1,fF=[160,0],fB=[-150,30]),a(.33,-180,CHAY,f=-1,fF=[-50,40],fB=[140,0]),a(.46,-290,CHAY,f=-1,fF=[160,0],fB=[-150,30]),a(.59,-390,CHAY,f=-1,H=146,fF=[-40,24],fB=[150,0],face='angry'),a(.69,-410,f=0,H=132,l=.1,hF=[-30,20],w=0,fF=[80,0],fB=[-80,0],g='mot'),
      a(.79,-340,DAM,f=1,face='shout'),a(.9,-332,DAM,H=146,hF=[170,8]),a(1.14,-332,THU,face='angry')],
     [b(0,680,RAN),b(.14,600,LUOT,fF=[-50,26],fB=[130,10]),b(.3,460,LUOT,fF=[150,0],fB=[-150,10]),b(.46,330,LUOT,fF=[-40,24],fB=[130,0]),b(.62,235,LUOT,H=160,l=.4,hF=[20,-130],w=-2.0,fF=[150,0],fB=[-140,20],face='shout'),b(.79,205,TRUNG,hF=[30,-110],w=-2.0),b(.88,300,y=40,H=176,l=.6,hd=.3,hF=[120,30],hB=[110,20],w=-2.2,fF=[130,50],fB=[90,40],face='hurt'),b(1.0,520,y=20,H=150,l=.2,hF=[90,0],hB=[90,10],w=-2.4,fF=[130,30],fB=[-60,10],face='hurt'),b(1.1,660,H=104,l=.5,hF=[70,40],hB=[60,60],w=-2.6,fF=[150,9],fB=[-120,9],face='grit'),b(1.2,700,RAN)],
     [C(.79,'a','pelvis',s=300,short=26,low=-30,power='heavy',freeze=6,ang=0,kick=32)],[c(.12,'b',sfx='dash',k=1),c(.2,'a',dust=.7),c(.33,'a',dust=.7),c(.46,'a',dust=.7),c(.72,'a',sfx='slash',k=1.5),c(1.08,'b',land=.8),*[c(round(1.08+i*.04,3),'b',dust=.9) for i in range(3)]],free=[D(by='a',t0=.04,t1=.86)])
def phong_quyen_tien():
    """Phong Quyển Tàn Vân, bản tiến công: Xanh nhảy tới bổ, chạm đất là loan côn như chong chóng vừa xoay vừa bước ép Đỏ lùi liên tục, chốt bằng một côn quét ngang hất Đỏ ra xa."""
    DO=D(H=142,l=.1,hF=[112,-40],hB=[70,-30],w=-2.0,fF=[130,0],fB=[-150,0],face='grit')
    A=[a(0,0,THU),a(.09,20,H=128,l=.4,hF=[60,-20],w=-.9,fF=[110,0],fB=[-130,0],g='giua',face='angry'),a(.2,130,y=130,H=202,l=-.15,hd=-.2,hF=[30,-140],w=-2.5,fF=[110,130],fB=[-70,60],g='duoi',face='shout'),a(.3,230,y=120,H=200,l=.1,hF=[60,-130],w=-4.2,fF=[120,110],fB=[-100,90],g='duoi',face='shout'),a(.41,310,BO,y=0,w=-6.03,face='shout')]
    A+=[a(round(.5+.08*i,3),345+68*i,THU,H=160-2*i,l=.36,hF=[114,-8+12*(i%2)],w=round(-7.2-1.4*i,2),fF=[170 if i%2 else 40,0 if i%2 else 22],fB=[-170 if i%2 else 70,0],face='shout') for i in range(7)]
    A+=[a(1.06,790,H=122,l=.3,hF=[-20,50],w=-16.9,fF=[170,0],fB=[-170,0],g='duoi',face='angry'),a(1.15,830,H=150,l=.2,hF=[140,-10],w=-18.75,fF=[190,0],fB=[-190,0],g='duoi',face='shout'),a(1.24,840,H=168,l=-.1,hF=[96,-90],w=-20.0,fF=[180,0],fB=[-180,0],g='duoi',face='shout'),a(1.42,840,THU,w=-19.95)]
    B=[b(0,690,RAN),b(.2,860,DO,hF=[104,-80],hB=[70,-60]),b(.41,960,DO,H=132,hF=[104,-84],hB=[70,-62]),b(.54,1030,DO,H=120,l=-.1,fF=[150,9],fB=[-110,9]),b(.66,1120,DO,l=-.3,hd=.2,fF=[-30,30],fB=[-160,0]),b(.78,1210,DO,H=128,l=-.2,hd=.2,fF=[130,0],fB=[-60,26]),b(.9,1300,DO,l=-.3,hd=.2,fF=[-30,30],fB=[-160,0]),b(1.04,1380,DO,H=134),b(1.15,1400,DO,H=146),b(1.23,1500,y=120,H=180,l=-.5,hd=-.4,hF=[100,-60],hB=[60,-90],w=-2.6,fF=[150,120],fB=[100,60],face='hurt'),b(1.33,1640,y=150,H=180,l=-.9,hd=-.4,hF=[80,-100],hB=[40,-110],w=-2.9,fF=[160,150],fB=[120,110],face='hurt'),b(1.45,1780,y=0,H=100,l=.5,hF=[90,40],hB=[60,60],w=-2.4,fF=[150,9],fB=[-120,9],face='grit'),b(1.54,1810,RAN)]
    return xong('phong_quyen_tien',A,B,[C(.41,'a','weapon',s=300,power='heavy',freeze=4,ang=1.4,kick=20),C(1.15,'a','weapon',s=300,power='heavy',freeze=6,ang=-.5,kick=28)],
     [c(.1,'a',sfx='jump',dust=1),c(.34,'a',sfx='slash',k=1.4),c(.42,'a',land=1,dust=1.2),c(.5,'a',song='kinh',k=.8),c(.8,'a',song='kinh',k=.9),*[c(round(.52+i*.12,3),'a',sfx='slash',k=.9,dust=.7) for i in range(4)],*[c(x,'b',dust=.8) for x in (.48,.66,.84,1.02)],c(1.07,'a',sfx='slash',k=1.5),c(1.45,'b',land=1,dust=1.2)])
def khoa_dao():
    """Khóa đao: Đỏ chém bổ, Xanh lăn côn đè lưỡi đao xuống sàn, ghì, rồi hất mạnh cho Đỏ trượt lùi. Không trúng người."""
    DE=D(H=136,l=.42,hd=-.1,hF=[128,56],w=.5,fF=[170,0],fB=[-170,0],g='rong')
    KET=D(H=102,l=.72,hd=-.3,hF=[128,84],hB=[60,60],w=-3.7,fF=[150,0],fB=[-170,0],face='hurt')
    return xong('khoa_dao',
     [a(0,0,THU),a(.17,-6,THU,H=160,face='grit'),a(.32,24,DE,face='angry'),a(.46,30,DE,H=124,l=.5),a(.58,34,DE,H=128,l=.46,face='grit'),a(.7,90,H=158,l=.36,hF=[158,-20],w=-.5,fF=[180,0],fB=[-190,0],g='rong',face='shout'),a(.82,104,H=160,l=.3,hF=[150,-20],w=-.5,fF=[170,0],fB=[-180,0],g='rong'),a(1.0,100,THU)],
     [b(0,470,GIAT),b(.16,402,CHEO),b(.32,396,KET),b(.46,398,KET,H=94,l=.78),b(.58,394,KET,H=104),b(.7,430,H=168,l=-.3,hd=.3,hF=[60,-90],hB=[40,-60],w=-2.0,fF=[110,30],fB=[-110,0],face='hurt'),b(.84,600,H=140,l=.3,hF=[60,-20],hB=[60,20],w=-2.4,fF=[150,9],fB=[-120,9],face='grit'),b(1.0,650,RAN)],
     [C(.17,'b','weapon',s=130,guard='cheo',freeze=2,xa=90,ang=3.5),C(.33,'a','weapon',s=110,khoa=1,freeze=3,ang=1.4),C(.7,'a','weapon',s=90,khoa=1,power='heavy',freeze=4,ang=0,kick=24)],
     [c(.12,'b',sfx='slash',k=1),c(.34,'a',dust=.9),c(.66,'a',sfx='slash',k=1.3),*[c(round(.74+i*.05,3),'b',dust=.8) for i in range(4)]])
def quet_dai():
    """Xanh vừa bị chém vai, cắn răng xoay người quét một côn dài hết tầm. Đỏ kịp dựng đao đỡ nhưng bị côn hất trượt ra xa."""
    DO=D(H=142,l=.1,hF=[112,-30],hB=[70,-20],w=-2.0,fF=[130,0],fB=[-150,0],face='grit')
    return xong('quet_dai',
     [a(0,0,THU,H=140,l=.3,hd=.2,face='hurt'),a(.16,10,H=158,l=0,hF=[-44,10],w=-.6,q=-2.4,fF=[120,0],fB=[-140,0],g='duoi',face='angry'),a(.3,80,H=140,l=.5,hF=[160,0],w=0,q=0,fF=[194,0],fB=[-194,0],g='duoi',face='shout'),a(.4,90,H=142,l=.46,hF=[150,8],w=.05,q=.9,fF=[194,0],fB=[-194,0],g='duoi'),a(.64,76,THU,H=134,l=.4,hd=.3,hF=[112,-10],w=-1.2,q=0,face='hurt')],
     [b(0,560,RAN),b(.18,570,DO),b(.3,574,DO),b(.44,680,DO,H=124,l=.3,fF=[150,9],fB=[-120,9]),b(.64,700,RAN)],
     [C(.3,'a','weapon',s=300,power='heavy',freeze=5,ang=.1,kick=28)],[c(.22,'a',sfx='slash',k=1.5)]+[c(x,'b',dust=.9) for x in (.34,.4,.46)])
def tham_don():
    """Đỏ tham đòn: thấy Xanh quỵ liền nhảy tới bổ bồi. Xanh đang quỳ nâng côn chịu, lăn côn ghim chặt độc đao rồi đứng bật dậy hất Đỏ đi. Đây là lý do thế trận lật (luật T5)."""
    QUY=D(fF=[120,0],fB=[-130,40]);KET=D(H=100,l=.74,hd=-.2,hF=[128,84],hB=[70,50],w=-3.7,fF=[150,0],fB=[-170,0],face='hurt')
    return xong('tham_don',
     [a(0,0,QUY,H=78,l=.46,hd=.35,hF=[116,-30],w=-1.45,g='giua',face='hurt'),a(.2,0,QUY,H=80,l=.4,hd=0,hF=[110,-40],w=-1.2,g='giua',face='grit'),a(.36,4,QUY,H=86,l=.1,hd=-.3,hF=[84,-120],w=-.22,g='rong',face='grit'),a(.56,0,QUY,H=74,l=.12,hd=-.25,hF=[84,-104],w=-.2,g='rong',face='grit'),a(.72,0,QUY,H=80,l=.1,hd=-.3,hF=[84,-108],w=-.2,g='rong',face='angry'),
      a(.88,24,H=124,l=.44,hd=-.1,hF=[128,56],w=.5,fF=[170,0],fB=[-160,0],g='rong',face='angry'),a(1.02,30,H=122,l=.46,hF=[128,60],w=.5,fF=[170,0],fB=[-160,0],g='rong',face='angry'),a(1.14,100,H=168,l=.34,hF=[160,-30],w=-.6,fF=[184,0],fB=[-194,0],g='rong',face='shout'),a(1.26,112,H=168,l=.26,hF=[150,-24],w=-.6,fF=[170,0],fB=[-180,0],g='rong'),a(1.42,108,THU,face='angry')],
     [b(0,640,RAN),b(.14,560,LUOT),b(.24,490,y=70,H=200,l=-.1,hd=-.2,hF=[10,-150],hB=[90,10],w=-1.95,fF=[110,110],fB=[-90,60],face='shout'),b(.38,392,y=0,H=146,l=.5,hF=[146,-30],hB=[110,-40],w=.1,fF=[170,0],fB=[-170,0],face='shout'),b(.56,384,CHEO,H=132,l=.6,hB=[120,-10],face='angry'),b(.72,386,CHEO,H=138,l=.56,hB=[120,-10],face='angry'),
      b(.88,390,KET),b(1.02,392,KET,H=92,l=.8),b(1.14,430,H=170,l=-.35,hd=.35,hF=[60,-90],hB=[40,-70],w=-2.0,fF=[110,40],fB=[-110,0],face='hurt'),b(1.28,620,H=140,l=.25,hF=[60,-20],hB=[60,20],w=-2.4,fF=[150,9],fB=[-120,9],face='hurt'),b(1.42,690,RAN)],
     [C(.38,'b','weapon',s=130,guard='cao',power='heavy',freeze=4,brace=.2,ang=1.57),C(.89,'a','weapon',s=110,khoa=1,freeze=4,ang=1.4),C(1.14,'a','weapon',s=90,khoa=1,power='heavy',freeze=5,ang=0,kick=30)],
     [c(.04,'b',sfx='dash',k=1.1),c(.22,'b',sfx='slash',k=1.2),c(.4,'a',dust=1.2),c(.56,'a',dust=.7),c(.84,'a',slow=[.2,.45]),c(.9,'a',dust=1),c(1.08,'a',fx='kimQuang',sfx='slash',k=1.3),*[c(round(1.18+i*.05,3),'b',dust=.9) for i in range(4)]])
def phan_am_khi():
    """Phản đòn bằng ám khí: tay trái chụp thân côn, giật Xanh chúi tới rồi đạp, mượn lực lộn lùi ra xa; đáp thấp quay lưng như muốn chạy, tay trái giấu trong tay áo trước ngực;
    Xanh tưởng thật lao theo, vào đúng tầm thì Đỏ xoay phắt, hạ tấn, vung thẳng tay phóng chùm ba phi đao: một bị gạt, một găm vai, một găm gối. Xanh quỵ (DC-53)."""
    NUP=D(H=104,l=.5,hd=.1,hF=[60,50],hB=[34,30],w=.5,fF=[130,0],fB=[-120,0])                 # quay lưng, người cuộn lại che bàn tay rút đao
    PHONG=D(H=112,l=.52,hd=-.25,hF=[-120,10],hB=[174,-10],w=-2.8,fF=[190,0],fB=[-190,0],face='shout')      # cung bộ thấp, tay trái duỗi hết về đích, đao kéo ra sau giữ thăng bằng
    CHAY=D(H=160,l=.4,hd=-.1,hF=[60,-90],w=-1.9,g='duoi',face='angry')
    A=[a(0,0,NAP),a(.2,60,DAM,face='shout'),a(.34,80,DAM,H=150,l=.5,hF=[160,10]),a(.46,170,DAM,H=146,l=.72,hd=.25,hF=[170,10],face='hurt'),a(.56,214,DAM,H=148,l=.6,hd=.25,hF=[150,10],face='hurt'),a(.66,205,H=168,l=-.3,hd=.3,hF=[80,0],w=-.5,fF=[96,0],fB=[-110,0],g='giua',face='hurt'),a(.94,-40,THU,H=136,l=.3,hd=.2,fF=[150,9],fB=[-130,9]),a(1.14,-70,THU,H=146,face='hurt'),a(1.42,-74,THU,H=158,face='angry'),
       a(1.62,-40,CHAY,fF=[140,0],fB=[-150,20]),a(1.8,40,CHAY,fF=[-50,26],fB=[130,0]),a(1.98,120,CHAY,fF=[150,0],fB=[-150,20]),a(2.16,195,CHAY,fF=[-40,24],fB=[130,0]),a(2.36,255,CHAY,H=154,l=.12,hd=-.25,hF=[84,-60],w=-1.5,fF=[160,0],fB=[-130,0]),a(2.48,272,H=150,l=-.05,hd=-.1,hF=[104,-20],w=-1.2,fF=[150,0],fB=[-130,0],g='giua',face='grit'),
       a(2.62,262,H=156,l=-.45,hd=.35,hF=[70,-40],w=-.9,fF=[120,0],fB=[-130,0],g='giua',face='hurt'),a(2.78,250,H=112,l=.3,hd=.3,hF=[100,10],w=-1.3,fF=[110,0],fB=[-130,30],g='giua',face='hurt'),a(2.98,244,H=84,l=.42,hd=.35,hF=[114,-30],w=-1.5,fF=[120,0],fB=[-130,40],g='giua',face='hurt'),a(3.3,242,H=120,l=.3,hd=.1,hF=[108,-16],w=-1.2,fF=[124,0],fB=[-130,10],g='giua',face='grit'),a(3.46,240,THU,H=150)]
    B=[b(0,690,RAN),b(.14,625,H=150,l=.1,hF=[-50,-70],hB=[60,-20],w=-2.2,fF=[140,0],fB=[-130,0]),b(.24,588,KEO_BAT,l=.25),b(.34,590,KEO_BAT,l=.1),b(.48,600,KEO_BAT,H=138,l=-.5,hB=[40,20]),b(.56,560,H=190,l=-.1,hF=[-60,-60],hB=[50,20],w=-2.4,fF=[70,170],fB=[-60,0]),b(.66,478,H=212,l=-.5,hd=.3,hF=[-70,10],hB=[-60,-60],w=-2.6,fF=[228,196],fB=[-60,0],face='shout')]      # giật: tay trái co từ duỗi thẳng về sát hông, Xanh chúi theo
    L=ve(bay('lonsau',.74,1.26,490,900,230,r=0),w=-2.6)
    for q in L:q.setdefault('hB',[40,40])
    GIAU=D(NUP,hB=[46,74],hF=[-56,60],w=2.6)      # tay trái giấu sát thắt lưng, khuất sau thân
    B+=L+[b(1.32,915,GIAU,H=88,r=-PI2,f=0),b(1.4,925,GIAU,r=-PI2,f=1,face='angry'),
       b(1.54,945,GIAU,r=-PI2,H=108,hd=-.5,fF=[-30,16],fB=[110,0],f=1),b(1.74,960,GIAU,r=-PI2,H=104,hd=-.6,fF=[130,0],fB=[-120,0],f=1),      # rút: lưng che, đầu ngoái lại canh cự ly
       b(1.94,966,GIAU,r=-PI2,H=92,l=.42,hd=-.65,hB=[96,74],fF=[140,0],fB=[-130,0],f=1),b(2.06,966,GIAU,r=-PI2,H=90,l=.44,hd=-.65,hB=[126,60],fF=[140,0],fB=[-130,0],f=1),      # vặn hết vai, nén lại một nhịp
       b(2.17,952,r=-PI2,f=0,H=98,l=.4,hd=-.3,hB=[30,84],hF=[-70,40],w=-2.6,fF=[110,0],fB=[-110,0]),      # xoay hông trước, tay còn ở sau
       b(2.25,930,PHONG,r=-PI2,f=-1,H=120,l=.25,hB=[90,60]),b(2.31,912,PHONG,r=-PI2,H=110,l=.5),b(2.46,906,PHONG,r=-PI2,H=100,l=.66,hB=[160,-50]),      # vung tay từ hông lên, đao rời tay ở 2.31, tay đi tiếp qua đích
       b(2.66,900,PHONG,r=-PI2,H=104,l=.56,hB=[110,-70]),b(2.84,892,PHONG,r=-PI2,H=124,l=.35,hB=[60,30],hF=[-70,-60],w=-2.4,face='angry'),b(3.0,880,RAN,r=-PI2),b(3.16,830,LUOT,r=-PI2,fF=[-50,26],fB=[130,10]),b(3.34,790,LUOT,r=-PI2,fF=[140,0],fB=[-140,10]),b(3.46,775,RAN,r=-PI2)]
    P=lambda hit,to,i,**q:D(by='b',hand='handB',draw=1.9,t=round(hit-(hit-2.31)*1.6,3),hit=hit,to=to,chum=i,dang=True,**q)      # engine cho rời tay đúng 2.31, cách đích chừng 650 px
    return xong('phan_am_khi',A,B,[C(.24,'b','weapon',part='handB',s=150,freeze=4,hold=.28,ang=3.1),C(.66,'b','pelvis',part='footF',short=30,low=-20,power='heavy',freeze=4,ang=3.14,kick=22)],
     [c(.16,'a',sfx='slash',k=1),c(.4,'a',dust=1),c(.46,'b',dust=.8),c(.6,'b',sfx='slash',k=.8),c(.76,'b',sfx='jump'),c(1.28,'b',land=.9),c(1.62,'a',sfx='dash',k=1),c(1.8,'a',dust=.8),c(1.98,'a',dust=.8),c(2.17,'b',dust=1),c(2.26,'b',sfx='slash',k=1.3),*[c(round(.72+i*.07,3),'a',dust=.8) for i in range(3)],c(2.96,'a',land=.8,dust=.8)],
     [P(2.52,'weapon',-1,s=60,result='deflect',bat=-1),P(2.56,'neck',0,result='cam',giu=.8),P(2.6,'kneeF',1,result='cam',giu=.75)],grips=[D(by='b',part='handB',to='weapon',s=150,t0=.24,t1=.54)],free=[D(by='a',t0=.24,t1=.6)])
def phan_doc():
    """Phản đòn bằng độc: nghiêng người cho mũi côn trượt qua, tay trái chụp thân côn giữ chặt; độc theo côn bò sang, hai tay Xanh tê dại giật mãi không ra;
    Đỏ buông, hít một hơi rồi hất bột độc vào mặt. Xanh ôm mắt lảo đảo lùi (DC-53)."""
    MU=D(H=160,l=-.2,hd=.35,hF=[-30,30],hB=[50,-76],w=-2.5,fF=[110,0],fB=[-120,0],g='mot',face='hurt')      # một tay che mắt, một tay kéo lê côn
    A=[a(0,0,NAP),a(.2,70,DAM,face='shout'),a(.36,74,DAM,H=150,l=.46,hF=[156,6]),a(.5,44,DAM,H=146,l=-.1,hF=[130,0],face='grit'),a(.62,64,DAM,H=150,l=.2,hF=[146,4],face='grit'),a(.76,36,DAM,H=140,l=-.2,hF=[126,6],face='hurt'),a(.9,40,RU,H=150,l=.1,hd=.3,hF=[60,40],w=-.3,fF=[110,0],fB=[-120,0],face='hurt'),a(1.06,30,RU,H=158,l=0,hd=.1,w=-1.6,fF=[110,0],fB=[-120,0],face='hurt'),a(1.2,0,MU,l=-.45),a(1.4,-130,MU,H=150,l=.3,fF=[60,20],fB=[-160,0]),a(1.6,-250,MU,H=164,l=-.4,fF=[150,0],fB=[-60,24]),a(1.8,-340,MU,H=136,l=.4),a(1.95,-360,THU,H=150,hd=.2,face='hurt')]
    B=[b(0,660,RAN),b(.14,590,H=160,l=-.2,hF=[-60,-60],hB=[70,-10],w=-2.3,fF=[140,0],fB=[-130,0],z=60),b(.24,548,KEO_BAT,z=60),b(.5,548,KEO_BAT,H=144,l=-.3,hB=[110,0],z=50,face='angry'),b(.62,552,KEO_BAT,H=148,l=-.1,z=40),b(.78,540,KEO_BAT,H=140,l=-.34,z=20),b(.88,520,H=158,l=-.3,hd=.15,hF=[-90,0],hB=[40,-50],w=-2.7,fF=[120,0],fB=[-130,0],z=0,face='grit'),b(.98,500,H=164,l=-.36,hd=.2,hF=[-100,10],hB=[-90,40],w=-2.7,fF=[110,0],fB=[-130,0]),
       b(1.1,410,H=132,l=.55,hd=-.25,hF=[-110,20],hB=[174,-40],w=-2.8,fF=[190,0],fB=[-190,0],face='shout'),b(1.3,400,H=134,l=.5,hF=[-110,20],hB=[168,-30],w=-2.8,fF=[190,0],fB=[-190,0],face='angry'),b(1.6,330,LUOT,fF=[-50,24],fB=[130,10]),b(1.95,160,RAN)]
    return xong('phan_doc',A,B,[C(.24,'b','weapon',part='handB',s=165,freeze=4,hold=.5,ang=3.1)],
     [c(.16,'a',sfx='slash',k=1),c(.34,'b',fx='docKhi'),*[c(round(.3+i*.05,3),'b',fx='docCon',k=round(i/10,2)) for i in range(11)],c(.52,'a',dust=.6),c(.78,'a',dust=.6),c(.94,'b',fx='tuDoc'),c(.98,'b',slow=[.2,.4]),c(1.08,'b',fx='phunDoc',dust=1),c(1.24,'a',fx='docKhi')],
     grips=[D(by='b',part='handB',to='weapon',s=165,t0=.24,t1=.84)],taint=[D(by='a',t0=.32,t1=5.5)],dark=[D(t0=.3,t1=1.8,k=.3)],free=[D(by='a',t0=.24,t1=.86)])
def luoi_dao(xa=546):
    """Lưới đao: Đỏ biến mất, ba vệt tím xé ngang khung hình: côn đỡ nhát đầu, nhát hai rạch trúng bụng, nhát ba chạm côn (DC-59), Đỏ hiện lại sau lưng Xanh, cúi người như vừa lướt qua (DC-47)."""
    T5=(.2,.38,.54);G=(.32,2.75,-.5);A=[a(0,0,THU,H=158,face='grit')]
    for i,t in enumerate(T5):A+=[a(round(t-.05,3),(-12,10,-16,8,-6)[i],THU,H=168,hF=[104,(-40,20,-50,10,-30)[i]],w=-.5),a(round(t+.04,3),(16,-18,20,-14,30)[i],H=150,l=(.25,-.3,.3,-.25,.4)[i],hd=.25,hF=[96,(-30,30,-44,20,0)[i]],w=(-.7,-.45,-.75)[i],fF=[130,0],fB=[-140,0],face='hurt')]
    A+=[a(1.1,24,f=0,H=160,l=.1,hF=[40,-20],w=-1.2,fF=[50,0],fB=[-50,0]),a(1.24,20,THU,f=-1,H=156,w=-.6,face='grit')]
    B=[b(0,xa,H=84,l=.6,hd=-.3,hF=[80,-10],hB=[70,0],w=-1.1,v=-2.0,fF=[170,0],fB=[-190,0],face='angry'),b(.08,xa-60,LUOT,H=96),b(.2,400,LUOT,H=110),b(.38,250,LUOT,H=120),b(.52,180,LUOT,H=120),b(.72,-380,LUOT,H=90,f=-1),b(.84,-470,H=78,l=.8,hd=.1,hF=[130,40],hB=[-120,-40],w=.1,v=-2.9,fF=[170,0],fB=[-200,0],face='angry'),b(1.0,-500,H=84,l=.7,hF=[120,50],hB=[-120,-20],w=.1,v=-2.9,fF=[170,0],fB=[-200,0]),b(1.14,-510,f=0,H=140,l=.2,hF=[40,20],hB=[40,20],w=-1.6,v=-1.6,fF=[50,0],fB=[-50,0]),b(1.24,-520,RAN,f=1)]
    A+=[a(.64,10,H=128,l=.5,hd=.35,hF=[96,40],w=-.2,fF=[130,0],fB=[-130,0],face='hurt')]
    return xong('luoi_dao',A,B,[C(.2,'b','weapon',s=130,freeze=2,ang=.3),C(.38,'b','pelvis',s=130,short=20,low=-50,power='heavy',freeze=5,ang=2.9,kick=30),C(.54,'b','weapon',s=130,freeze=2,ang=2.8)],[c(.06,'b',sfx='dash',k=1.2,dust=1.2)]+[c(t,'b',fx='luoi',k=g) for t,g in zip(T5,G)]+[c(round(t-.05,3),'b',sfx='slash',k=1.4) for t in T5]+[c(.86,'b',dust=1.2)],an=[D(by='b',t0=.1,t1=.84)],dark=[D(t0=0,t1=.95,k=.55)])
def doc_long_pha():
    """Độc Long khoan vỡ chuông vàng: Xanh văng ngược, quỵ một gối chống côn, suýt thua."""
    d=doc_long();T=1.92
    d['ten']='doc_long_pha_chuong'
    d['a']=[q for q in d['a'] if q['t']<1.62]+[a(1.86,-30,H=96,l=.14,hd=-.2,hF=[40,40],hB=[60,-120],w=-.62,fF=[140,0],fB=[-170,0],face='grit'),a(2.0,-90,y=30,H=160,l=-.55,hd=.3,hF=[90,-50],w=-1.5,fF=[140,40],fB=[-40,30],face='hurt'),a(2.2,-330,y=110,H=160,l=-.7,hd=.3,hF=[80,-70],w=-1.7,fF=[150,50],fB=[-10,60],g='mot',face='hurt'),
          a(2.42,-590,H=104,l=.5,hd=.3,hF=[110,10],w=-1.3,fF=[130,0],fB=[-130,0],face='hurt'),a(2.62,-690,H=78,l=.46,hd=.35,hF=[116,-30],w=-1.45,fF=[120,0],fB=[-130,40],g='giua',face='hurt'),a(3.0,-700,H=82,l=.36,hd=.15,hF=[114,-34],w=-1.45,fF=[120,0],fB=[-130,40],g='giua',face='grit')]
    d['b']=[q for q in d['b'] if q['t']<1.95]+[b(2.04,90,y=300,H=196,l=.2,hF=[60,-120],hB=[-40,-90],w=-1.5,v=-1.5,fF=[40,40],fB=[-40,50],r=1.3),b(2.2,20,y=70,H=170,l=.4,hF=[100,20],hB=[-90,60],w=-.6,v=2.6,fF=[110,30],fB=[-90,40],r=.2),b(2.28,10,H=84,l=.7,hd=-.2,hF=[110,30],hB=[-100,70],w=-.5,v=2.6,fF=[150,0],fB=[-170,0],r=0,face='shout'),b(2.6,0,H=120,l=.4,hd=-.2,hF=[104,20],hB=[-96,90],w=-.6,v=2.6,fF=[140,0],fB=[-150,0]),b(3.0,-30,RAN),b(3.4,-90,RAN,H=170,l=.1,hd=.05,fF=[-30,16],fB=[110,0]),b(3.8,-160,RAN,H=172,l=.1,hd=.05,fF=[120,0],fB=[-60,16]),b(4.2,-215,RAN),b(4.4,-225,RAN)]
    d['contacts'].append(C(T,'b','neck',s=130,short=20,low=40,power='heavy',freeze=5,ang=2.6,kick=34))
    QUY=D(fF=[120,0],fB=[-130,40],g='giua');d['a']+=[a(3.5,-700,QUY,H=78,l=.46,hd=.45,hF=[114,-30],w=-1.45,face='hurt'),a(3.85,-698,QUY,H=92,l=.34,hd=.1,hF=[112,-30],w=-1.5,face='grit'),a(4.2,-690,H=170,l=.12,hd=-.05,hF=[108,-6],w=-1.3,fF=[124,0],fB=[-130,0],g='giua',face='angry'),a(4.4,-684,THU)]
    d['cues']=[q for q in d['cues'] if q['t']<1.9 and not q.get('slow')]+[c(T,'a',fx='chuongVo',sfx='slam'),c(2.29,'b',land=1.6,dust=1.6),c(2.43,'a',dust=1.2,land=1),c(3.9,'a',fx='kimQuang'),c(4.0,'a',dust=1)]
    d['free']=[D(by='a',t0=.8,t1=2.0)];d['tatvet']=[D(by='b',t0=1.98,t1=2.25)]
    return d
QUYGUC=D(H=96,l=.84,hd=1.2,hF=[92,168],hB=[-40,70],w=-2.6,v=-2.6,fF=[84,0],fB=[-78,16],face='hurt')      # quỳ một gối, một tay chống sàn, đầu gục
def quy_nhat():
    """Phục Ma Quy Nhất: song thủ thôi sơn phá đao cuối, hất lên trời, hai côn giữ trên không, vượt qua đầu, treo, lưu tinh giáng xuống nứt đất. Rồi thu thế quy nguyên."""
    f=nga
    A=[a(0,0,THU),a(.16,40,H=136,l=-.04,hF=[50,0],w=-1.0,fF=[134,0],fB=[-150,0],g='rong'),a(.36,250,H=152,l=.3,hF=[166,0],w=-1.28,fF=[170,0],fB=[-190,0],face='shout'),a(.52,262,H=156,l=.26,hF=[164,0],w=-1.25),a(.66,330,H=120,l=.3,hF=[-30,70],w=.7,fF=[140,0],fB=[-140,0],g='duoi',face='angry'),a(.82,400,H=186,l=.2,hd=-.3,hF=[146,10],w=-.2,fF=[150,0],fB=[-150,0],face='shout'),a(.94,420,H=176,l=.1,hF=[60,-130],w=-2.2,fF=[110,0],fB=[-110,0]),
       a(1.04,450,H=100,l=.4,hd=-.5,hF=[40,30],w=-1.4,fF=[90,0],fB=[-90,0]),a(1.14,450,y=40,H=224,l=.05,hd=-.4,hF=[70,-90],w=-1.0,fF=[30,60],fB=[-20,0]),a(1.28,450,y=330,H=214,l=.2,hF=[150,-40],w=-.5,fF=[70,60],fB=[-110,30],face='shout'),a(1.39,470,y=430,H=200,l=.1,hF=[60,30],w=-3.9),a(1.5,490,y=540,H=214,l=.2,hF=[150,-50],w=-PI2-0.6,fF=[70,60],fB=[-120,30]),a(1.66,540,y=700,H=200,l=-.1,hF=[30,-140],w=-PI2-2.2,fF=[80,120],fB=[-50,110]),
       a(1.86,590,y=850,H=196,l=-.3,hd=.1,hF=[0,-156],w=-PI2-2.9,fF=[90,130],fB=[-60,120],face='angry'),a(2.06,580,y=880,H=196,l=-.36,hd=.15,hF=[-6,-158],w=-PI2-3),a(2.2,580,y=800,H=204,l=.1,hF=[100,-110],w=-PI2-1.4,fF=[60,60],fB=[-100,90],face='shout'),a(2.34,580,y=520,H=200,l=.6,hF=[140,30],w=-PI2+0.75,fF=[30,60],fB=[-120,90],r=.25),a(2.5,580,y=170,H=200,l=.6,hF=[138,40],w=-PI2+0.8,fF=[40,70],fB=[-110,90],r=.2),a(2.6,575,H=96,l=.8,hF=[140,88],w=-PI2+0.5,fF=[170,0],fB=[-180,0],r=0,face='grit'),a(2.95,570,H=96,l=.8,hF=[140,88],w=-PI2+0.5),
       a(3.3,540,H=150,l=.3,hd=.05,hF=[104,30],w=-PI2+0.1,fF=[140,0],fB=[-140,0],face='angry'),a(3.62,470,H=196,l=.06,hF=[104,-10],hB=[90,0],w=-PI2+1.8,g='mot',fF=[104,0],fB=[-104,0]),a(3.84,440,H=210,l=.04,hF=[70,-50],hB=[112,-16],w=-PI2+3.8,fF=[90,0],fB=[-88,0]),a(4.06,430,H=216,l=.04,hF=[104,56],hB=[70,4],w=-1.75),
       *[a(round(4.3+.4*i,2),430,H=220 if i%2 else 212,l=.04,hd=.06,hF=[112,62-8*(i%2)],hB=[66-8*(i%2),4+14*(i%2)],w=-1.64,fF=[82,0],fB=[-80,0],g='mot') for i in range(5)]]
    B=[b(0,690,RAN),b(.2,560,H=150,l=.3,hF=[60,-60],hB=[-60,-20],w=-2.0,v=-2.6,fF=[140,0],fB=[-130,0],face='angry'),b(.36,500,H=164,l=.2,hd=.1,hF=[126,0],hB=[60,10],w=-1.0,v=-2.6,fF=[130,0],fB=[-130,0],face='hurt'),b(.5,560,H=170,l=-.36,hd=.2,hF=[60,-130],hB=[-90,-100],fF=[140,9],fB=[-90,9]),b(.7,690,H=176,l=-.1,hF=[100,-40],hB=[-100,-40],fF=[100,0],fB=[-110,0]),b(.82,712,H=186,l=.5,hd=.4,hF=[110,20],hB=[100,40],fF=[90,30],fB=[-30,10],y=10),
       b(1.0,760,y=260,H=204,l=-.2,hd=-.3,hF=[90,-90],hB=[-60,-110],fF=[100,50],fB=[-30,40],r=-.5),b(1.28,830,y=400,H=202,l=.5,hd=.4,hF=[110,10],hB=[90,30],fF=[120,90],fB=[40,70],r=-.5),b(1.4,850,y=480,H=204,l=-.3,hF=[80,-100],hB=[-70,-110],fF=[100,50],fB=[-40,50],r=-.8),b(1.5,868,y=560,H=202,l=.5,hd=.4,hF=[110,10],hB=[90,30],fF=[120,90],fB=[40,70],r=-.8),b(1.72,890,y=650,H=206,l=-.3,hd=-.3,hF=[80,-110],hB=[-80,-110],fF=[90,30],fB=[-50,40],r=-1.1),b(2.06,900,y=640,H=208,l=-.2,hd=-.3,hF=[70,-120],hB=[-90,-110],fF=[80,20],fB=[-40,30],r=-1.3),
       f(2.34,906,690,-1.45,l=.5,hd=.4,cF=(130,120),cB=(100,140),hF=[110,-60],hB=[60,-90]),f(2.5,916,260,-1.5,l=.4,cF=(130,130),cB=(90,150),hF=[110,-80],hB=[50,-110]),f(2.6,930,30,-1.54,l=.02,cF=(80,170),cB=(40,200),hF=[60,-130],hB=[-40,-130],face='hurt'),f(2.74,950,74,-1.6,l=-.2,cF=(60,180),cB=(80,160),hF=[50,-140],hB=[10,-140]),f(2.9,970,30,-1.52,l=.03,cF=(20,240),cB=(0,244),hF=[60,-100],hB=[-46,-120])]+[f(t,980,30,-1.54,l=.02,cF=(12,248),cB=(-6,250),hF=[64,-84],hB=[-44,-112]) for t in (3.2,3.7)]+[b(4.15,1000,H=70,l=.95,hd=.4,hF=[60,150],hB=[40,130],w=-2.6,v=-2.6,r=0,fF=[70,20],fB=[-120,30],face='hurt'),b(4.6,1010,QUYGUC,r=0),b(5.2,1010,QUYGUC,H=98,l=.8,r=0),b(6.0,1010,QUYGUC,H=94,r=0)]
    return xong('phuc_ma_quy_nhat',A,B,
     [C(.36,'a','weapon',s=-40,guard=False,power='heavy',freeze=5,ang=0,kick=28),C(.82,'a','pelvis',s=170,short=24,low=-20,power='heavy',freeze=4,ang=-1.3,kick=22),C(1.5,'a','pelvis',s=170,short=26,low=-20,freeze=2,ang=-.9),C(2.36,'a','pelvis',s=170,short=10,low=-10,power='heavy',freeze=5,ang=1.4,kick=34)],
     [c(.3,'a',sfx='slash',k=1.2),c(.36,'a',song='kinh',k=1,lech=20),c(.78,'a',sfx='slash',k=1.4),c(1.12,'a',sfx='jump',dust=1.4),c(1.24,'a',sfx='slash',k=1),c(1.46,'a',sfx='slash',k=1),c(1.86,'a',song='loe',k=.7),c(1.94,'a',slow=[.16,.28]),c(2.28,'a',sfx='slash',k=1.6),c(2.37,'a',white=.14),c(2.6,'a',fx='nutDat',sfx='slam',land=2,song='kinh',k=1.4,lech=150),c(2.6,'b',land=2),c(2.9,'b',land=.6),c(3.6,'a',sfx='slash',k=.6),c(3.84,'a',sfx='slash',k=.5),c(4.7,'a',ring='handB')],
     lose=[D(by='b',hand='F',t=.40,t1=3.95,x1=640,cao=1500,vong=5,nghieng=-.22,z=-50)],free=[D(by='a',t0=3.5,t1=60)],after=[D(by='a',t0=1.2,t1=1.6),D(by='a',t0=2.2,t1=2.5)],dark=[D(t0=1.7,t1=2.45,k=.4)])
def chan_da():
    """Vạn Phật Triều Tông, đâm chặn đà: Đỏ phóng châm mở đường rồi lao vào ba lần, lần cuối dùng Thiên La Độc Chưởng. Xanh trụ tấn, mỗi lần Đỏ vào tới đầu côn là bị đâm bật ra, chưa lần nào chạm được người."""
    GOM=D(H=160,l=.02,hF=[-40,14],w=0,fF=[130,0],fB=[-150,0],g='duoi',face='angry');RA=D(DAM,H=142,l=.56,hF=[172,0],fF=[196,0],fB=[-205,0],face='shout')
    BAT=D(H=160,l=-.3,hd=.3,hF=[50,-70],hB=[-50,-60],w=-2.2,v=-2.4,fF=[110,30],fB=[-110,0],face='hurt')
    return xong('chan_da_van_phat',
     [a(0,0,THU),a(.14,0,THU,w=-1.9),a(.26,0,THU,w=-4.4),a(.36,-6,THU,w=-PI2-.3),a(.46,-16,GOM,w=-PI2),a(.56,24,RA,w=-PI2),a(.66,26,RA,w=-PI2,H=146),a(.84,0,GOM,w=-PI2),a(.94,-6,GOM,w=-PI2+.04),a(1.04,44,RA,w=-PI2+.1,H=128),a(1.14,46,RA,w=-PI2+.1,H=130),a(1.34,10,GOM,w=-PI2,H=154),a(1.5,0,GOM,w=-PI2,H=150,hF=[-56,14]),a(1.6,66,RA,w=-PI2,H=136),a(1.76,72,RA,w=-PI2,H=136),a(2.0,64,THU,w=-PI2-.6)],
     [b(0,960,RAN),b(.1,950,H=150,l=.5,hF=[-60,30],hB=[158,-30],w=-2.9,v=-2.8,fF=[150,0],fB=[-150,0],face='shout'),b(.2,930,RAN),b(.34,780,LUOT),b(.48,560,LUOT,fF=[-50,26],fB=[130,10]),b(.56,466,TRUNG,H=150,l=.3),b(.66,560,BAT),b(.78,690,RAN),
      b(.9,620,LUOT,H=110),b(1.04,486,LUOT,H=112,l=.5,hF=[120,-20],w=-1.6,fF=[160,0],fB=[-150,0]),b(1.14,600,BAT,H=130),b(1.26,720,RAN),b(1.38,700,H=150,l=.2,hd=-.2,hF=[-60,10],hB=[-90,-30],w=-2.9,v=-2.9,fF=[140,0],fB=[-140,0],face='shout'),b(1.5,600,CHUONG,hB=[60,-20],face='shout'),b(1.6,506,CHUONG,H=150,l=.4,hB=[140,-20],face='shout'),
      b(1.7,680,BAT,y=90,l=-.6),b(1.84,900,BAT,y=60,H=150,l=-.4),b(1.94,1010,H=104,l=.5,hF=[80,50],hB=[60,70],w=-2.6,fF=[150,9],fB=[-120,9],face='grit'),b(2.1,1060,RAN,face='hurt')],
     [C(.56,'a','pelvis',s=300,short=20,low=-30,power='heavy',freeze=4,ang=0,kick=18),C(1.04,'a','weapon',s=300,freeze=3,ang=.1),C(1.6,'a','pelvis',s=300,short=24,low=-30,power='heavy',freeze=6,ang=0,kick=28)],
     [c(.4,'b',sfx='dash',k=1),c(.5,'a',sfx='slash',k=1.3),c(.86,'b',sfx='dash',k=1),c(.98,'a',sfx='slash',k=1.2),c(1.36,'b',fx='tuDoc'),c(1.44,'b',sfx='dash',k=1.2),c(1.54,'a',sfx='slash',k=1.6),*[c(t,'b',dust=.8) for t in (.42,.7,.96,1.2,1.48)],c(1.94,'b',land=1,dust=1.3)],
     [phi(.1,.34,110,kind='cham')])
def quat_khong():
    """Trích Tinh, quất rụng trên không: Đỏ bị bịt đường dưới đất nên vọt lên cao bổ xuống. Xanh hạ tấn kéo côn ra sau, vung một vòng cung lớn từ sát sàn lên, quất Đỏ rụng giữa trời."""
    CO=D(H=118,l=.34,hd=-.35,hF=[-40,50],w=2.5,fF=[160,0],fB=[-170,0],g='duoi',face='angry')
    ROI=D(H=170,l=-.6,hd=.4,hF=[-40,-80],hB=[-90,-50],w=-2.4,v=-2.6,fF=[90,90],fB=[-50,70],face='hurt')
    return xong('trich_tinh_quat_khong',
     [a(0,0,THU,w=.6),a(.3,-6,THU,w=1.3,hd=-.2),a(.55,-20,CO),a(.8,-30,CO,H=110,w=2.6,hd=-.45),a(.92,-10,CO,H=112,w=2.3,hd=-.4),a(1.02,30,H=160,l=.2,hF=[130,40],w=.4,fF=[180,0],fB=[-180,0],g='duoi',face='shout'),a(1.07,46,H=190,l=.05,hd=-.3,hF=[140,-90],w=-.72,fF=[170,0],fB=[-180,0],g='duoi',face='shout'),a(1.18,50,H=204,l=-.15,hd=-.3,hF=[70,-150],w=-1.7,fF=[150,0],fB=[-160,0],g='duoi',face='shout'),a(1.42,50,H=196,l=-.1,hd=-.1,hF=[60,-140],w=-2.1,fF=[140,0],fB=[-150,0],g='duoi',face='angry'),a(1.95,56,THU,w=-.6)],
     [b(0,900,RAN),b(.16,890,H=96,l=.6,hF=[70,70],hB=[-40,60],w=-2.8,v=-2.8,fF=[90,0],fB=[-84,0],face='angry'),b(.28,870,y=20,H=222,l=.05,hd=-.2,hF=[50,-130],hB=[-40,-130],w=-2.0,v=-1.4,fF=[20,0],fB=[-16,0]),b(.5,760,y=420,H=194,l=.1,hF=[80,-90],hB=[-80,-80],w=-2.4,v=-2.6,fF=[90,130],fB=[-40,110]),b(.72,620,y=530,H=196,l=.1,hd=-.2,hF=[60,-130],hB=[-40,-100],w=-2.2,v=-2.4,fF=[60,120],fB=[-70,110],face='shout'),b(.9,500,y=430,H=200,l=.2,hd=-.1,hF=[80,-120],hB=[40,-60],w=-1.8,v=-2.2,fF=[50,90],fB=[-80,110],face='shout'),b(1.07,410,y=270,H=190,l=.3,hF=[120,-20],hB=[60,10],w=-.6,v=-2.2,fF=[60,80],fB=[-80,110],face='shout'),
      b(1.16,520,ROI,y=400,r=-.4),b(1.3,720,ROI,y=480,r=-1.8),b(1.46,960,ROI,y=360,r=-3.6),b(1.6,1130,ROI,y=120,r=-5.2),b(1.68,1200,y=0,H=86,l=.6,hd=.2,hF=[90,60],hB=[70,70],w=-2.6,r=-PI2,fF=[140,9],fB=[-120,9],face='hurt'),b(1.82,1280,H=84,l=.66,hd=.2,hF=[90,66],hB=[60,70],w=-2.6,r=-PI2,fF=[140,0],fB=[-120,0],face='hurt'),b(2.0,1300,RAN,r=-PI2,face='hurt')],
     [C(1.07,'a','pelvis',s=300,short=20,low=-20,power='heavy',freeze=7,ang=-.9,kick=34)],
     [c(.28,'b',sfx='jump',dust=1.2),c(.94,'b',sfx='slash',k=1),c(.6,'a',dust=.7),c(1.0,'a',sfx='slash',k=1.8,dust=1.3),c(.8,'a',slow=[.16,.35]),c(1.68,'b',land=1.8,dust=1.8,sfx='slam',k=.9)]+[c(round(1.74+i*.05,3),'b',dust=1) for i in range(3)],twist=[D(by='b',t0=0,t1=.4)])
def dam_bay(trung=False):
    """Đâm văng rồi phi thân bổ: Xanh đâm thẳng trúng ngực, Đỏ văng xa trượt dài; Xanh vọt lên không, côn giơ sau đầu, bổ từ trời; Đỏ lách vào chiều sâu trong tích tắc, côn nện nứt sàn chỗ Đỏ vừa đứng (DC-28)."""
    HURT=D(H=170,l=-.6,hd=.3,hF=[-40,-60],hB=[-90,-40],w=-2.4,v=-2.6,fF=[60,80],fB=[-60,60],face='hurt')
    A=[a(0,0,THU),a(.14,-16,H=168,l=-.08,hd=0,hF=[-50,10],w=0,fF=[120,0],fB=[-160,0],g='duoi',face='angry'),
       a(.24,40,DAM,hF=[172,0],w=0,fF=[196,0],fB=[-205,0],face='shout'),a(.36,48,H=154,l=.45,hF=[166,6],w=0,fF=[196,0],fB=[-205,0]),
       a(.56,90,H=118,l=.55,hd=-.1,hF=[30,40],w=-.5,fF=[160,0],fB=[-170,0],face='angry'),
       a(.66,170,y=110,H=214,l=.05,hd=-.2,hF=[0,-150],w=-2.6,fF=[50,90],fB=[-30,40],face='shout'),
       a(.82,380,y=320,H=200,l=-.15,hd=-.3,hF=[-20,-160],w=-2.95,fF=[80,130],fB=[-60,110]),
       a(.98,560,y=150,H=192,l=.45,hd=0,hF=[150,-70],w=-.7,fF=[130,90],fB=[-90,70]),
       a(1.06,610,y=0,H=118,l=.78,hd=.1,hF=[172,84],w=.58,fF=[195,0],fB=[-205,0],face='grit'),
       a(1.3,612,H=132,l=.55,hF=[166,80],w=.55,fF=[195,0],fB=[-205,0]),a(1.62,600,THU,H=168)]
    B=[b(0,470,RAN),b(.16,440,H=150,l=.5,hd=-.2,hF=[40,10],hB=[-30,30],w=-2.6,v=-2.7,fF=[150,0],fB=[-150,0]),b(.24,430,TRUNG,y=0,z=0),
       b(.34,560,HURT,y=110),b(.46,720,HURT,y=140),b(.58,860,HURT,y=40,H=150,l=-.3),
       b(.66,920,y=0,H=110,l=.4,hd=-.1,hF=[80,60],hB=[50,70],w=-2.8,v=-2.8,fF=[120,0],fB=[-120,0],face='grit'),
       b(.84,990,H=104,l=.55,hd=-.2,hF=[70,60],hB=[40,70],fF=[120,0],fB=[-120,0]),b(.96,1000,RAN,y=0,z=0),
       b(1.0,1000,H=118,l=.62,hd=-.3,hF=[-40,40],hB=[-70,30],w=-3.0,v=-2.9,fF=[140,0],fB=[-150,0],z=0),
       b(1.06,1060,H=150,l=.3,hd=.3,hF=[-60,10],hB=[-40,-20],w=-3.4,v=-3.0,fF=[100,0],fB=[-140,0],y=0,z=200,face='shout'),
       b(1.3,1070,H=146,l=.35,hF=[-50,20],hB=[-50,0],w=-3.2,v=-3.0,fF=[110,0],fB=[-140,0],y=0,z=180,face='angry'),b(1.62,1040,RAN,y=0,z=0)]
    C_=[C(.24,'a','pelvis',s=185,short=30,low=-40,power='heavy',freeze=5,ang=-.2,kick=28)]
    cu=[c(.18,'a',sfx='slash',k=1.4),c(.62,'a',sfx='jump',dust=1.4),c(.66,'b',land=1.2,dust=1.4,sfx='slam',k=.6)]+[c(round(.7+i*.05,3),'b',dust=1) for i in range(3)]+[c(.98,'a',sfx='slash',k=1.6),c(1.06,'a',fx='nutDat',k=1.2,stop=3,dust=1.4,sfx='slam')]
    if trung:                                        # Đỏ vừa rơi xuống, không còn sức né: cú bổ trúng vai, sụm gối
        B=[q for q in B if q['t']<1.0]+[b(1.0,1020,TRUNG,H=150,z=0),b(1.06,1050,TRUNG,H=140,l=.1,z=0),b(1.16,1070,H=92,l=.4,hd=.3,hF=[70,50],hB=[50,70],w=-2.6,v=-2.8,fF=[130,0],fB=[-130,20],face='hurt',z=0),b(1.34,1130,H=86,l=.5,hd=.2,hF=[80,60],hB=[60,70],w=-2.6,v=-2.8,fF=[140,9],fB=[-120,9],face='hurt',z=0),b(1.62,1150,RAN,y=0,z=0,face='grit')]
        C_.append(C(1.06,'a','pelvis',s=300,short=16,low=-60,power='heavy',freeze=6,ang=1.2,kick=30));cu=[q for q in cu if q.get('fx')!='nutDat']+[c(1.16,'b',land=1.2,dust=1.4,sfx='slam',k=.8)]
        return xong('dam_van_phi_than',A,B,C_,cu)
    return xong('dam_van_phi_than',A,B,C_,cu,ne=[D(by='b',t=1.06,kieu='lach_bay')],after=[D(by='b',t0=.98,t1=1.12)])
NAM_DO=D(H=38,l=-1.5,hd=-.15,hF=[-70,-40],hB=[-120,-10],w=-2.6,v=-2.6,fF=[176,40],fB=[150,14],face='hurt')     # Đỏ nằm ngửa sau cú văng
def phong_quyen_tron():
    """Phong Quyển Tàn Vân trọn 10 khung (ảnh mẫu user 15/12): Bích Lân hỏa lao tới; côn vung tụ phong rồi xoay thành lốc dập lửa, gió đẩy Đỏ lùi;
    vừa xoay vừa lướt áp sát; quét ngang trái, quét ngang phải; Đỏ lao đâm, Xanh ngả lưng đảo côn vòng sau lưng; lùi giữ tầm, xoay trọn 360 quét thấp hất Đỏ tung xoay trên không;
    quất ngang một côn cực mạnh lúc Đỏ rơi, Đỏ văng xa; gió lặng, Xanh gác côn lên vai (DC-35)."""
    W0=-18.85                                                         # -6π: côn nằm ngang chĩa tới sau ba vòng xoay
    A=[a(0,0,THU),a(.22,-10,H=176,l=-.1,hF=[60,-20],w=-.9,fF=[120,0],fB=[-150,0],g='duoi',face='angry'),
       a(.36,0,VUNG,w=-2.4),a(.48,10,H=170,l=.1,hF=[120,-40],w=-4.0,fF=[130,0],fB=[-150,0],g='giua')]
    A+=[a(round(.56+.085*i,3),20+12*i,THU,H=176-2*i,l=.16,hF=[112,-10+10*(i%2)],w=round(-4.0-1.45*(i+1),2),fF=[130 if i%2 else 20,0 if i%2 else 20],fB=[-130 if i%2 else 70,0],face='angry') for i in range(7)]
    A+=[a(round(1.18+.075*i,3),110+70*i,THU,H=150,l=.4,hF=[118,-6+10*(i%2)],w=round(-14.15-1.3*(i+1),2),fF=[170 if i%2 else 60,0],fB=[-170 if i%2 else -60,0],face='shout') for i in range(4)]
    A+=[a(1.48,330,H=152,l=.2,hd=0,hF=[60,10],w=W0,q=-2.4,fF=[160,0],fB=[-170,0],g='duoi',face='angry'),a(1.58,360,H=144,l=.5,hd=-.05,hF=[160,4],w=W0,q=0,fF=[196,0],fB=[-200,0],g='duoi',face='shout'),a(1.66,366,H=146,l=.48,hF=[150,6],w=W0,q=.9,fF=[196,0],fB=[-200,0]),
        a(1.72,370,H=150,l=.3,hF=[80,10],w=W0,q=2.0,fF=[180,0],fB=[-190,0],face='angry'),a(1.80,400,H=144,l=.52,hF=[162,0],w=W0,q=0,fF=[200,0],fB=[-205,0],face='shout'),a(1.88,404,H=146,l=.5,hF=[150,6],w=W0,q=-.9,fF=[200,0],fB=[-205,0])]
    A+=[a(1.96,396,H=168,l=-.1,hF=[40,-20],w=W0-1.2,q=0,fF=[130,0],fB=[-150,0]),a(2.04,380,H=160,l=-.45,hd=.3,hF=[-60,-30],w=W0-2.6,fF=[100,0],fB=[-170,0],face='angry'),a(2.14,350,H=164,l=.2,hF=[-40,-50],w=W0-4.0,fF=[120,0],fB=[-150,0]),
        a(2.22,330,f=0,H=140,l=.2,hF=[40,40],w=W0-4.7,fF=[60,0],fB=[-60,0]),a(2.30,310,f=-.9,H=128,l=.3,hF=[80,60],w=W0-5.4,fF=[70,0],fB=[-70,0]),a(2.38,300,f=0,H=124,l=.3,hF=[100,60],w=W0-5.9,fF=[60,0],fB=[-60,0]),
        a(2.46,300,f=1,H=150,l=.35,hd=-.05,hF=[150,60],w=-24.83,fF=[190,0],fB=[-200,0],face='shout'),a(2.56,310,H=196,l=-.1,hF=[110,-110],w=-26.13,fF=[160,0],fB=[-170,0])]
    A+=[a(2.70,330,H=204,l=-.2,hd=0,hF=[10,-150],w=-27.33,fF=[130,0],fB=[-140,0],face='angry'),a(2.86,390,H=140,l=.6,hd=-.1,hF=[164,0],w=-25.13,q=0,fF=[205,0],fB=[-212,0],face='shout'),a(3.0,400,H=136,l=.62,hF=[170,30],w=-24.8,fF=[205,0],fB=[-212,0],face='grit'),
        a(3.4,420,THU,w=-25.4),a(3.8,420,H=180,l=-.05,hd=-.05,hF=[30,-60],w=-27.73,fF=[110,0],fB=[-120,0]),a(4.35,420,H=180,l=-.05,hd=-.05,hF=[30,-60],w=-27.73,fF=[110,0],fB=[-120,0])]
    LUI=D(H=160,l=-.4,hd=.3,hF=[40,-80],hB=[-60,-60],w=-2.0,v=-1.4,fF=[100,0],fB=[-140,0],face='hurt')
    B=[b(0,640,RAN),b(.18,620,CHUONG,face='shout'),b(.4,630,CHUONG),b(.9,700,LUI),b(1.12,800,LUI,H=150,l=-.2),b(1.3,840,RAN),b(1.45,850,GIAT),
       b(1.58,860,TRUNG),b(1.68,900,TRUNG,H=160),b(1.80,920,TRUNG),b(1.9,940,LUI,H=150,l=-.3),
       b(1.98,760,LUOT),b(2.04,650,H=150,l=.55,hd=-.1,hF=[170,-10],hB=[-60,30],w=0,v=-2.9,fF=[190,0],fB=[-200,0],face='shout'),b(2.14,650,H=156,l=.4,hF=[150,0],hB=[-60,30],w=-.2,v=-2.9,fF=[180,0],fB=[-190,0]),
       b(2.3,760,y=60,H=150,l=-.2,hF=[60,-60],hB=[-30,40],w=-2.4,v=-2.6,fF=[110,40],fB=[-110,40]),b(2.42,800,GIAT,y=0),b(2.46,800,TRUNG,y=0),
       b(2.56,830,LUI,y=150,r=-1.6),b(2.66,860,LUI,y=240,r=-3.2),b(2.76,880,LUI,y=260,r=-4.8),b(2.86,890,TRUNG,y=200,r=-PI2)]
    B+=ve(bay('vang',2.88,3.45,900,1500,120,y0=200,r=-PI2),w=-2.2,v=-2.0)+[b(3.5,1550,NAM_DO,r=-2*PI2),b(3.75,1640,NAM_DO,r=-2*PI2),b(4.1,1650,NAM_DO,r=-2*PI2),b(4.35,1640,RAN,r=-2*PI2)]
    C_=[C(1.58,'a','pelvis',s=300,short=26,low=-10,freeze=3,ang=-.3,kick=14),C(1.80,'a','pelvis',s=300,short=26,low=-40,freeze=3,ang=.3,kick=16),
        C(2.46,'a','pelvis',s=300,short=26,low=10,power='heavy',freeze=4,ang=-1.2,kick=22),C(2.86,'a','pelvis',s=300,short=26,low=-20,power='heavy',freeze=6,ang=0,kick=32)]
    cu=[c(.2,'b',fx='bichLan',k=1.2),c(.26,'b',fx='docKhi'),c(.32,'b',fx='bichLan'),c(.36,'a',sfx='slash',k=1),c(.9,'a',song='kinh',k=.9)]+[c(round(.6+.17*i,3),'a',sfx='slash',k=.8) for i in range(4)]
    cu+=[c(1.2,'a',fx='dash',k=1),c(1.56,'a',sfx='slash',k=1.2),c(1.78,'a',sfx='slash',k=1.2),c(2.0,'b',sfx='slash',k=1),c(2.32,'a',dust=1.2,part='footF'),c(2.42,'a',sfx='slash',k=1.4,dust=1),c(2.82,'a',sfx='slash',k=1.8),c(3.48,'b',land=1.8,dust=1.8,sfx='slam',k=.8)]+[c(round(3.55+i*.06,3),'b',dust=1) for i in range(4)]
    return xong('phong_quyen_tron',A,B,C_,cu,ne=[D(by='a',t=2.04,kieu='vong_lung')])
def bat_lai():
    """Bật lại không trung: đao chém trúng côn, cả hai bật văng trượt ra sát hai mép màn hình; cùng hạ thấp nhún, cùng phóng vào, côn bổ gặp đao bắt chéo giữa trời,
    Đỏ bật ngược, Xanh xoay côn quất tiếp ngay trên không trúng hông, Đỏ văng xa trượt quỳ chống tay, Xanh mới đáp (DC-35, góp ý Gemini g41)."""
    A=[a(0,0,THU),a(.2,0,H=150,l=.2,hF=[110,-20],w=-.9,fF=[140,0],fB=[-160,0],face='grit'),a(.5,-330,H=130,l=-.1,hF=[90,0],w=-.6,fF=[160,0],fB=[-170,0],face='grit'),a(.7,-420,H=118,l=.2,hF=[80,20],w=-.6,fF=[160,0],fB=[-170,0]),
       a(.8,-420,H=98,l=.55,hd=-.1,hF=[60,50],w=-.5,fF=[160,0],fB=[-180,0],g='duoi',face='angry'),a(.9,-410,H=96,l=.6,hF=[50,50],w=-.5,fF=[160,0],fB=[-180,0],g='duoi'),
       a(1.0,-260,y=150,H=200,l=0,hF=[0,-150],w=-2.6,fF=[60,90],fB=[-40,60],face='shout'),a(1.15,0,y=320,H=206,l=-.15,hF=[-20,-160],w=-2.95,fF=[80,120],fB=[-60,100]),
       a(1.25,110,y=330,H=190,l=.45,hF=[150,-70],w=-.7,fF=[120,90],fB=[-80,70],face='shout'),a(1.32,130,y=330,H=196,l=.1,hF=[60,-120],w=-2.4,fF=[110,100],fB=[-70,90]),
       a(1.42,170,y=310,H=180,l=.55,hF=[166,10],w=0,fF=[130,90],fB=[-80,70],face='shout'),a(1.5,190,y=250,H=184,l=.5,hF=[160,20],w=.1,fF=[120,90],fB=[-80,70]),
       a(1.62,220,y=0,H=136,l=.45,hF=[150,40],w=.2,fF=[190,0],fB=[-200,0],face='grit'),a(2.0,230,THU),a(2.6,240,THU)]
    B=[b(0,520,RAN),b(.12,330,LUOT),b(.2,270,CHEO,face='shout'),b(.5,720,H=120,l=.3,hF=[-40,40],hB=[-70,30],w=-3.0,v=-2.9,fF=[150,0],fB=[-160,0],face='grit'),b(.7,880,RAN),
       b(.8,880,H=92,l=.65,hF=[70,60],hB=[40,70],w=-2.8,v=-2.8,fF=[130,0],fB=[-130,0],face='grit'),b(.9,870,H=92,l=.65,hF=[70,60],hB=[40,70],w=-2.8,v=-2.8,fF=[130,0],fB=[-130,0]),
       b(1.0,760,y=150,H=150,l=.5,hd=-.2,hF=[70,-70],hB=[-80,-90],w=-2.3,v=-2.5,fF=[90,142],fB=[-60,154]),
       b(1.15,560,y=320,H=150,l=.3,hF=[90,-60],hB=[-110,-50],w=-2.1,v=-2.9,fF=[90,120],fB=[-60,130],face='shout'),b(1.25,420,y=330,H=166,l=.1,hF=[60,-130],hB=[90,-110],w=-2.2,v=-2.4,fF=[90,120],fB=[-60,130]),
       b(1.32,520,y=330,H=160,l=-.3,hd=.2,hF=[40,-80],hB=[-60,-60],w=-2.0,v=-1.4,fF=[80,110],fB=[-60,120],face='grit'),b(1.42,570,TRUNG,y=310)]
    TRUOT=D(H=88,l=.75,hd=-.3,hF=[-70,70],hB=[100,60],w=-3.0,v=-2.7,fF=[150,0],fB=[-160,0],face='hurt')     # trượt quỳ chống tay
    B+=ve(bay('vang',1.44,1.9,580,1260,110,y0=310,r=0),w=-2.2,v=-2.0)+[b(1.96,1320,TRUOT,y=0,r=-PI2),b(2.3,1480,TRUOT,y=0,r=-PI2),b(2.6,1490,RAN,y=0,r=-PI2)]
    C_=[C(.2,'b','weapon',s=130,guard='cheo',power='heavy',freeze=4,ang=3.0,kick=20),C(1.25,'a','cross',s=175,guard='cao',power='heavy',freeze=5,brace=.2,ang=1.3),C(1.42,'a','pelvis',s=300,short=26,low=-20,power='heavy',freeze=5,ang=-.4,kick=30)]
    cu=[c(.16,'b',sfx='slash',k=1.2)]+[c(round(.24+i*.08,3),w_,dust=1) for i in range(5) for w_ in 'ab']+[c(.92,'a',sfx='jump',dust=1.6),c(.92,'b',dust=1.6),c(1.2,'a',sfx='slash',k=1.4),c(1.38,'a',sfx='slash',k=1.6),c(1.62,'a',dust=1.2,sfx='slam',k=.4)]
    cu+=[c(1.92,'b',dust=1.8,sfx='slam',k=.8)]+[c(round(1.98+i*.06,3),'b',dust=1.2) for i in range(6)]
    return xong('bat_lai_khong_trung',A,B,C_,cu)
def chong_con():
    """Chống côn phi thân (Phục Ma Côn thức hai, khung 5): Đỏ đứng xa ngoài tầm, Xanh chạy hai bước, cắm mũi côn xuống sàn, bật người vọt qua, đạp bay trúng ngực, Đỏ trượt lùi xa về đúng tầm côn (DC-35)."""
    A=[a(0,0,THU),a(.14,120,H=150,l=.5,hF=[140,40],w=.5,fF=[170,0],fB=[-150,0],face='angry'),a(.28,250,H=146,l=.55,hF=[150,60],w=.7,fF=[60,0],fB=[-200,0]),a(.38,330,H=160,l=.3,hF=[130,-40],w=1.1,fF=[120,0],fB=[-170,0]),
       a(.5,420,y=200,H=200,l=-.2,hF=[90,90],w=1.6,fF=[100,150],fB=[-40,120]),a(.62,540,y=330,H=190,l=-.3,hF=[40,60],w=2.2,fF=[150,60],fB=[-30,110],face='shout'),
       a(.72,640,y=280,H=196,l=-.45,hd=.2,hF=[-40,40],w=2.6,fF=[232,60],fB=[-40,120],face='shout'),a(.9,700,y=0,H=130,l=.4,hF=[120,20],w=.4,fF=[170,0],fB=[-170,0],face='grit'),a(1.3,720,THU),a(1.9,730,THU)]
    B=[b(0,950,RAN),b(.4,940,GIAT,face='grit'),b(.66,900,H=166,l=0,hF=[70,-30],hB=[-60,-30],w=-2.2,v=-2.4,fF=[120,0],fB=[-120,0]),b(.72,880,TRUNG),
       b(.9,1100,H=120,l=-.2,hd=.3,hF=[40,-40],hB=[-60,-20],w=-2.2,v=-2.0,fF=[150,0],fB=[-160,0],face='hurt'),b(1.15,1240,RAN),b(1.9,1240,RAN)]
    C_=[C(.72,'a','pelvis',part='footF',short=34,low=-10,power='heavy',freeze=5,ang=0,kick=24)]
    cu=[c(.36,'a',sfx='jump',dust=1.2,part='footF'),c(.38,'a',fx='nutDat',k=.4,stop=1),c(.68,'a',sfx='slash',k=1.2),c(.9,'a',land=1,dust=1.2)]+[c(round(.78+i*.07,3),'b',dust=1) for i in range(5)]
    return xong('chong_con_phi_than',A,B,C_,cu)
def doc_xa():
    """Độc Xà Xuyên Vân: Đỏ đứng xa nạp độc, lao sát đất như rắn một hơi vào tầm đao, ba nhát chéo, ngang, móc; Xanh đỡ hai, lùi né một, đâm côn đẩy Đỏ văng về xa (DC-35)."""
    A=[a(0,0,THU),a(.5,-10,H=166,l=-.05,hF=[90,-30],w=-1.2,fF=[120,0],fB=[-150,0],face='angry'),a(.58,-20,H=160,l=-.1,hF=[100,-40],w=-1.0,fF=[120,0],fB=[-150,0]),a(.72,-40,H=156,l=-.15,hF=[90,10],w=-.4,fF=[120,0],fB=[-160,0]),
       a(.86,-70,H=150,l=-.3,hd=.2,hF=[70,-20],w=-.9,fF=[110,0],fB=[-170,0],face='grit'),a(.95,-80,H=184,l=-.14,hd=0,hF=[40,6],w=.04,fF=[110,0],fB=[-150,0],g='duoi',face='angry'),
       a(1.05,-20,H=146,l=.55,hd=-.05,hF=[184,-8],w=.02,fF=[206,0],fB=[-206,0],g='duoi',face='shout'),a(1.15,-24,H=148,l=.5,hF=[176,-4],w=.02,fF=[204,0],fB=[-206,0],g='duoi'),a(1.4,0,THU),a(1.9,0,THU)]
    B=[b(0,1000,RAN),b(.25,1010,H=96,l=.8,hd=-.4,hF=[-80,60],hB=[-110,40],w=-3.1,v=-3.1,fF=[170,0],fB=[-170,0],face='angry'),b(.4,700,LUOT),b(.52,380,LUOT),
       b(.58,330,CHEO,face='shout'),b(.65,320,GIAT),b(.72,310,NGANG,face='shout'),b(.79,300,GIAT),b(.86,300,MOC,face='shout'),b(.95,380,RAN),b(1.05,420,TRUNG),
       b(1.2,640,TRUNG),b(1.45,880,H=120,l=-.2,hd=.3,hF=[40,-40],hB=[-60,-20],w=-2.2,v=-2.0,fF=[150,0],fB=[-160,0],face='hurt'),b(1.7,940,RAN),b(1.9,940,RAN)]
    C_=[C(.58,'b','weapon',s=130,guard='cheo',freeze=2,xa=90,ang=3.5),C(.72,'b','weapon',hand='B',s=130,guard='cheo',freeze=2,xa=90,ang=3.1),C(1.05,'a','pelvis',s=300,short=30,low=-10,power='heavy',freeze=5,ang=0,kick=28)]
    cu=[c(.25,'b',fx='docKhi'),c(.32,'b',fx='dash',k=1),c(.56,'b',sfx='slash',k=1),c(.70,'b',sfx='slash',k=1),c(.84,'b',sfx='slash',k=1.1),c(1.0,'a',sfx='slash',k=1.3)]+[c(round(1.1+i*.07,3),'b',dust=1) for i in range(5)]
    return xong('doc_xa_xuyen_van',A,B,C_,cu,ne=[D(by='a',t=.86,kieu='lui')],after=[D(by='b',t0=.3,t1=.6)])
def ap_sat(ten,don,ket='trung',nhip=.3,xa=460,vao=300,nhom=3,nghi=.14,cum=None,tien=False,day=(),giu=None,kieu_day=('da',)):
    """Đỏ luồn qua mưa côn để vào sát. don: các kiểu né lần lượt (xem NE trong dao_dien). ket='trung': tham quá nên ăn một côn văng xa. ket='da': vào được, đạp Xanh bật lùi. nhom/nghi: chia côn thành cụm nhanh-nhanh-nặng, nghỉ nghi giây giữa cụm cho mắt kịp đọc (DC-21). giu: Đỏ đứng đúng cự ly côn (px) suốt chuỗi, không vào gần. kieu_day: cách Xanh đẩy Đỏ ra ở cuối cụm, xoay vòng: da đạp, dam đâm côn (DC-29)."""
    from dao_dien import NE,chon_ne,chon_hut,BIEN
    LAY=D(hup=D(hF=[30,-110],w=-1.35),ngua=D(hF=[-6,-96],w=-1.7),nhay=D(hF=[20,-30],w=-.95),lach=D(hF=[60,-110],w=-1.1),lui=D(hF=[-50,10],w=-.05))
    dc=[];A=[a(0,0,THU)];B=[b(0,xa+90,RAN),b(.1,xa+20,LUOT,fF=[-50,26],fB=[130,10])];n=len(don);cu=[];ne=[];af=[];t=.2;xA=0
    cum=cum or ([nhom]*((n+nhom-1)//nhom) if nhom else [n]);het=set();s_=0      # cum: số côn mỗi cụm, mỗi chuỗi một nhịp riêng (DC-23)
    for g_ in cum:s_+=g_;het.add(s_-1)
    dau={0}|{e+1 for e in het}
    for i,k in enumerate(don):
        dang,lui,con,kd=chon_ne(k);xA+=0 if tien else -34;D_=giu-(0,30,10)[i%3] if giu else xa-(0,40,15)[i%3] if tien else xa+(vao-xa)*(i+1)/n;ph=1 if i%2 else -1      # tien: Xanh bước tới ép, Đỏ bị dồn lùi
        goc=k in NE and con is NE[k][2];cn={k_:v for k_,v in con.items() if k_ not in('H','l','hd','fF','fB')}
        duoi=(i-1) in dau and k in('ngua','lui') and kd=='bo'      # nhát giữa cụm hất từ dưới lên cho khác góc (DC-21)
        lay=D(hF=[-40,70],w=round(con['w']+1.25,3)) if duoi else D(hF=[con['hF'][0]-110,con['hF'][1]],w=con['w']) if kd=='dam' else LAY[k] if goc else D(hF=[con['hF'][0]-70,con['hF'][1]-80],w=round(con['w']-1.2,3))
        if kd=='quet':lay=D(hF=[-20,70],w=round(-con['w'],3),q=-2.6)      # quét sàn: côn nằm sau lưng sát sàn, vòng ngang qua phía ống kính ra trước (DC-26)
        lon=i in het      # đòn chót cụm: giơ côn qua đầu, nhón cao rồi bổ như Tam côn; đòn thường cũng lấy đà rộng hơn, có ngả người (DC-24)
        if not duoi and kd!='quet':lay=D(hF=[lay['hF'][0]-(50 if lon else 20),lay['hF'][1] if kd=='dam' else min(lay['hF'][1]-60,-150) if lon else lay['hF'][1]-25],w=lay['w'] if kd=='dam' else round(lay['w']-(.7 if lon else .3),3))   # đâm thì rút côn về, quét/bổ thì giơ lên
        A+=[a(round(t-(.095 if lon else .075),3),xA+24,THU,H=170 if duoi else 212 if lon else 190,l=.04 if duoi else -.22 if lon else -.12,fF=[120,0] if ph>0 else [96,0],fB=[-120,0],face='angry',**lay),a(round(t,3),xA,**{**D(H=158,l=.32,hd=-.05,fF=[164,0],fB=[-170,0]),**con,'g':'duoi','face':'shout'})]
        if not(i in het and i+1<n):                       # đánh hụt mỗi nhát một kiểu (DC-23)
            h='qua' if kd=='quet' else chon_hut(kd,99 if k=='hup' else con['w']) if k!='hup' else chon_hut('dam',0);T7=round(t+.05,3)      # vung gắt, theo đà ngắn, để thời gian cho côn thu về mềm (DC-24)
            if h=='qua':A.append(a(T7,xA+10,H=146,l=.5,hd=.05,fF=[180,0],fB=[-182,0],g='duoi',face='shout',**{**cn,'hF':[con['hF'][0]+14,con['hF'][1]+16],'w':round(con['w']+(-.2 if duoi or k=='hup' else .2),3)}))
            elif h=='chui':A.append(a(round(t+.06,3),xA+18,H=128,l=.8,hd=.28,fF=[214,0],fB=[-188,0],g='duoi',face='shout',**{**cn,'w':round(con['w']+(.1 if kd=='bo' and k!='hup' else 0),3)}));cu.append(c(round(t+.06,3),'a',dust=.7,part='footF'))
            elif h=='giat':A.append(a(T7,xA-22,H=172,l=-.12,hd=-.1,fF=[186,0],fB=[-148,0],g='duoi',face='angry',hF=[con['hF'][0]-60,con['hF'][1]],w=con['w']))
            else:A.append(a(T7,xA+12,H=130,l=.62,hd=.2,fF=[186,0],fB=[-182,0],g='duoi',face='grit',**{**cn,'w':round(con['w']+.62,3)}));cu.append(c(round(t+.05,3),'a',fx='nutDat',stop=1,dust=.8,k=.4))
        x=(min(xA+max(425,giu or 0),xA+D_+lui*.5) if k!='lui' else xA+max(535,(giu or 0)+80))+(45 if kd=='dam' else 0)      # đâm thì Đỏ lùi thêm, mũi côn dừng trước người cho rõ là hụt
        B+=[b(round(t-.04,3),round(x+14,1),face='angry',**{k_:v for k_,v in dang.items() if k_!='y'},y=dang['y']),b(round(t+.09,3),round(x-12,1),**{k_:v for k_,v in dang.items() if k_!='y'},y=dang['y'])]
        for q in B[-2:]:q.setdefault('z',0)
        cu+=[c(round(t-.04,3),'a',sfx='slash',k=1.2),c(round(t,3),'b',dust=.6)];ne.append(D(by='b',t=round(t,3),kieu=BIEN[0]));af.append(D(by='b',t0=round(t-.1,3),t1=round(t+.07,3)))
        if k=='lach':cu.append(c(round(t+.02,3),'a',dust=.8,stop=2))
        cuoi=i in het and i+1<n
        if cuoi:A[-1].update(H=140,l=.46,fF=[184,0],fB=[-186,0]);A.append(a(round(t+nghi*.6,3),xA+6,H=134,l=.5,hd=.02,fF=[186,0],fB=[-188,0],g='duoi',face='grit',**{**cn,'hF':[con['hF'][0]+20,con['hF'][1]+30],'w':round(con['w']+.3,3)}));cu[-2]['k']=1.6;cu.append(c(round(t+.02,3),'a',dust=1.2,part='footF'))
        if kd=='quet':A[-1]['q']=.7                                     # quét quá đà: côn vòng tiếp vào hậu cảnh
        da=cuoi and len([e for e in het if e<i]) in day
        if da:                                                           # Đỏ lọt vào sát: Xanh co gối đạp thẳng, Đỏ trượt lùi xa, Xanh về thế giữ tầm (DC-26)
            bay_=.22 if dang.get('y',0)>50 else 0                         # né nhảy còn trên không: chờ Đỏ đáp rồi mới lao vào, khỏi giật xuống đất 2 khung (DC-31)
            Tk=round(t+nghi*.6+.24+bay_,3);xk=xA+255
            if bay_:B.append(b(round(t+.3,3),round(x+60,1),RAN,y=0,z=0))
            kd_=kieu_day[len([e for e in het if e<i])%len(kieu_day)]
            if kd_=='dam':                                               # Đỏ lao vào, Xanh đâm thẳng mũi côn vào bụng, Đỏ văng ra lại đúng tầm côn (DC-29)
                xk=xA+430
                A+=[a(round(Tk-.12,3),xA-14,H=184,l=-.14,hd=0,hF=[40,6],w=.04,fF=[110,0],fB=[-150,0],g='duoi',face='angry'),a(Tk,xA+46,H=146,l=.55,hd=-.05,hF=[184,-8],w=.02,fF=[206,0],fB=[-206,0],g='duoi',face='shout'),a(round(Tk+.1,3),xA+42,H=148,l=.5,hF=[176,-4],w=.02,fF=[204,0],fB=[-206,0],g='duoi'),a(round(Tk+.3,3),xA,THU,g='duoi')]
                B+=[b(round(Tk-.2,3),xk+170,LUOT,y=0,z=0),b(round(Tk-.07,3),xk+40,H=170,l=.45,hd=-.1,hF=[60,-60],hB=[-30,40],w=-2.4,v=-2.6,fF=[160,0],fB=[-150,0],y=0,z=0,face='angry'),b(Tk,xk,TRUNG,y=0,z=0),b(round(Tk+.16,3),xk+230,TRUNG,y=0,z=0),b(round(Tk+.34,3),xk+330,RAN,y=0,z=0)]
                dc.append(C(Tk,'a','pelvis',s=300,short=30,low=-10,power='heavy',freeze=5,ang=0,kick=28));cu+=[c(round(Tk-.05,3),'a',sfx='slash',k=1.1)]+[c(round(Tk+.06+j*.06,3),'b',dust=1) for j in range(4)]
            else:
                A+=[a(round(Tk-.1,3),xA,H=196,l=.1,hd=0,hF=[-10,-50],w=-2.3,fF=[70,170],fB=[-130,0],g='duoi',face='angry'),a(Tk,xA-6,H=212,l=-.5,hd=.25,hF=[-40,-30],w=-2.5,fF=[228,196],fB=[-124,0],g='duoi',face='shout'),a(round(Tk+.1,3),xA-8,H=206,l=-.4,hF=[-30,-30],w=-2.4,fF=[220,190],fB=[-122,0],g='duoi'),a(round(Tk+.26,3),xA,THU,H=168,fB=[-130,0])]
                B+=[b(round(Tk-.2,3),xk+150,LUOT,y=0,z=0),b(round(Tk-.07,3),xk+30,H=150,l=.5,hd=-.2,hF=[20,20],hB=[-40,30],w=-2.6,v=-2.7,fF=[150,0],fB=[-150,0],y=0,z=0),b(Tk,xk,TRUNG,y=0,z=0),b(round(Tk+.3,3),xk+260,RAN,y=0,z=0)]
                dc.append(C(Tk,'a','pelvis',part='footF',short=30,low=-20,power='heavy',freeze=4,ang=0,kick=24));cu+=[c(round(Tk-.05,3),'a',sfx='slash',k=.8)]+[c(round(Tk+.04+j*.06,3),'b',dust=1) for j in range(4)]
        if cuoi and tien and not da:                                                # tiến ép: bước tới thật trong khoảng nghỉ, nhấc chân trước, chân sau giữ sàn
            bu=26*(i+1-max(e for e in dau if e<=i));A.append(a(round(t+nghi*.6+(nhip-.095)*.45,3),xA+6+bu,H=150,l=.3,hd=0,fF=[200,40],fB=[-188-bu,0],g='duoi',face='angry',**cn));xA+=bu
        if cuoi and not da:                                              # Đỏ lướt lùi ra rồi lao vào lại trong khoảng nghỉ giữa cụm: đổi vị trí ngang, không chỉ nhún tại chỗ
            B.append(b(round(t+(nhip+(nghi if cuoi else 0))*.5,3),round(x+165,1),LUOT,y=0,z=0))
        t+=nhip+(nghi if cuoi else 0)+((.52+bay_) if da else 0)
    xB=xA+vao
    if ket=='trung':
        T_=round(t+.3,3);NEN=D(H=122,l=-.3,hd=.15,hF=[-90,84],w=-.02,fF=[110,0],fB=[-190,0],g='duoi',face='grit');A+=[a(round(T_-.27,3),xA-24,NEN),a(round(T_-.12,3),xA-30,NEN),a(T_,xA+10,H=146,l=.52,hd=-.1,hF=[164,78],w=-.02,fF=[190,0],fB=[-200,0],g='duoi',face='shout'),a(round(T_+.6,3),xA+20,THU),a(round(T_+1.2,3),xA+20,THU)]
        x=xA+(giu-40 if giu else 385)
        B+=[b(round(T_-.08,3),x-40,CHEO,H=160,hF=[60,-120],w=-2.0,y=0,z=0),b(T_,x,TRUNG,y=0,z=0)]
        B+=ve(bay('vang',round(T_+.02,3),round(T_+.56,3),x+10,x+640,120,r=0),w=-2.2,v=-2.0)+[b(round(T_+.6,3),x+690,H=38,l=-1.5,hd=-.15,hF=[-70,-40],hB=[-120,-10],w=-2.6,v=-2.6,r=-PI2,fF=[176,40],fB=[150,14],face='hurt'),b(round(T_+.86,3),x+800,H=38,l=-1.5,hd=-.15,hF=[-70,-30],hB=[-120,-6],fF=[176,26],fB=[150,10],face='hurt'),b(round(T_+1.04,3),x+806,H=84,l=.5,hd=-.1,hF=[90,60],hB=[60,70],fF=[110,8],fB=[-110,8],face='grit'),b(round(T_+1.2,3),x+806,RAN)]
        C_=[C(T_,'a','pelvis',s=185,short=30,low=-40,power='heavy',freeze=8,ang=-.35,kick=30)];cu+=[c(round(T_-.05,3),'a',sfx='slash',k=1.6),c(round(T_+.56,3),'b',land=1.8,dust=1.8,fx='nutDat',part='pelvis',sfx='slam',k=.8)]+[c(round(T_+.6+i*.06,3),'b',dust=1) for i in range(4)]
    else:
        T_=round(t+.06,3);x=xA+255
        B+=[b(round(T_-.1,3),x+20,H=196,l=.1,hF=[60,-40],hB=[40,-20],w=-2.2,v=-2.2,fF=[70,170],fB=[-40,0],y=0,z=0),b(T_,x,H=212,l=-.5,hd=.3,hF=[-70,10],hB=[-110,-10],w=-2.6,v=-2.8,fF=[228,196],fB=[-60,0],y=0,z=0,face='shout'),b(round(T_+.1,3),x+4,H=208,l=-.45,fF=[224,194],fB=[-60,0]),b(round(T_+.3,3),x+30,RAN),b(round(T_+.5,3),x+30,RAN)]
        A+=[a(round(T_-.06,3),xA-4,THU,H=176,w=-1.4),a(T_,xA-10,DAU,RU,l=0,hd=.1),a(round(T_+.16,3),xA-210,H=140,l=.5,hd=.3,hF=[90,40],w=-.8,fF=[170,0],fB=[-90,0],face='hurt'),a(round(T_+.34,3),xA-260,THU,H=140),a(round(T_+.5,3),xA-264,THU)]
        C_=[C(T_,'b','pelvis',part='footF',short=30,low=-20,power='heavy',freeze=4,ang=3.14,kick=22)];cu+=[c(round(T_-.05,3),'b',sfx='slash',k=1)]+[c(round(T_+.04+i*.06,3),'a',dust=1) for i in range(4)]
    for q in A:q.setdefault('q',0)
    return xong(ten,A,B,C_+dc,cu,ne=ne,after=af)
