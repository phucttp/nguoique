# Thiếu Lâm Phục Ma Côn, thức thứ tám: Thái Sơn Áp Đỉnh. Mười khung theo kho_bang_phai.json (tl_phuc_ma_8).
#   python -X utf8 films/soan/tl_phuc_ma_8.py films/tl_phuc_ma_8.json
# Ý cả thức: sức nặng dồn lên. Ba côn bổ ba kiểu (bổ thẳng, guồng trọn vòng, kéo sau vai lao tới), mỗi côn ép Đỏ thấp hơn và lùi xa hơn,
# côn thứ tư nện sàn hất Đỏ nảy lên, rồi cú nhảy duy nhất giáng cả người xuống.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi,keo
from than import quay,giu
k=dict
A=noi(
 # 1. Tụ lực đại khai: nén xuống rồi nâng côn ngang quá đầu
 k(t=0,x=60,y=0,H=190,l=.04,hd=0,hF=[84,0],hB=[40,30],w=-.6,fF=[100,0],fB=[-110,0],f=1,r=0,face='angry'),
 k(t=.26,x=62,H=142,l=.22,hd=.1,hF=[80,40],w=-.9,fF=[130,0],fB=[-140,0]),
 k(t=.58,x=72,H=212,l=-.18,hd=-.2,hF=[30,-164],w=-2.9,fF=[120,0],fB=[-120,0]),
 k(t=.84,x=92,H=224,l=-.32,hd=-.15,hF=[-6,-166],w=-2.6,fF=[120,50],fB=[-110,0]),
 # 2. Nhất côn áp đỉnh: bổ thẳng
 k(t=1.00,x=210,H=164,l=.44,hd=0,hF=[122,-134],w=.2,fF=[175,0],fB=[-175,0],face='shout'),
 k(t=1.18,x=216,H=140,l=.52,hF=[126,-92],w=.22,fF=[165,0],fB=[-190,0],face='grit'),
 # 3. Nhị côn liên áp: guồng côn trọn vòng, bổ tiếp không nghỉ
 k(t=1.34,x=240,H=200,l=.1,hF=[96,-70],w=1.6,fF=[110,0],fB=[-130,0],face='angry'),
 k(t=1.46,x=262,H=216,l=-.2,hF=[30,-140],w=3.3,fF=[90,30],fB=[-110,0]),
 k(t=1.55,x=285,H=222,l=-.28,hd=-.1,hF=[0,-164],w=4.1,fF=[130,40],fB=[-110,0]),
 k(t=1.68,x=345,H=152,l=.5,hd=0,hF=[130,-110],w=6.45,fF=[180,0],fB=[-185,0],face='shout'),
 k(t=1.82,x=350,H=136,l=.56,hF=[130,-76],w=6.5,fF=[170,0],fB=[-195,0],face='grit'),
 # 4. Tam côn phá thủ: kéo côn ra sau vai, lao một bước dài phạt chéo
 k(t=2.00,x=352,H=150,l=-.3,hd=.1,hF=[-60,-50],w=4.2,fF=[130,0],fB=[-140,0],face='angry'),
 k(t=2.12,x=392,H=186,l=-.15,hF=[-40,-120],w=3.9,fF=[150,50],fB=[-130,0]),
 k(t=2.26,x=465,H=138,l=.62,hd=-.1,hF=[154,-60],w=6.2,fF=[190,0],fB=[-205,0],face='shout'),
 k(t=2.37,x=490,H=126,l=.7,hF=[130,50],w=6.95,fF=[180,0],fB=[-205,0]),
 # 5. Chấn địa lún sàn: rướn hết người, nện đầu côn xuống trước chân Đỏ
 k(t=2.56,x=525,H=214,l=-.15,hF=[10,-150],w=4.3,fF=[110,30],fB=[-110,0],face='angry'),
 k(t=2.67,x=545,H=226,l=-.36,hd=-.1,hF=[-10,-162],w=3.75,fF=[120,70],fB=[-100,0]),
 k(t=2.82,x=590,H=104,l=.88,hd=-.2,hF=[140,90],w=6.73,fF=[180,0],fB=[-190,0],face='shout'),
 k(t=2.96,x=594,H=98,l=.86,hF=[138,88],w=6.73,fF=[180,0],fB=[-195,0]),
 # 6. Tung người nâng côn: rút côn, nhún sâu, bật thẳng lên
 k(t=3.12,x=650,H=128,l=.5,hd=-.3,hF=[60,40],w=5.6,fF=[110,0],fB=[-110,0],face='angry'),
 k(t=3.22,x=690,H=112,l=.55,hd=-.4,hF=[20,20],w=5.0,fF=[90,0],fB=[-90,0]),
 bay('vo',3.32,4.06,725,922,400,bo=(.16,.3,.58,.86),sua={
  0:k(H=222,l=.15,hd=-.3,hF=[40,-130],w=4.5,fF=[70,110],fB=[-70,2]),
  .22:k(H=208,l=0,hd=-.15,hF=[10,-160],w=4.0,fF=[110,150],fB=[-100,60]),
  .46:k(H=204,l=-.35,hd=.1,hF=[-20,-164],w=3.55,fF=[90,140],fB=[-120,130]),
  .62:k(H=202,l=-.3,hd=.2,hF=[-20,-164],w=3.6,fF=[80,140],fB=[-110,140],face='shout'),
  .78:k(H=206,l=.2,hd=0,hF=[90,-130],w=5.6,fF=[80,110],fB=[-130,130]),
  .905:k(H=200,l=.6,hd=0,hF=[134,-20],w=6.4,fF=[90,60],fB=[-130,100],r=.1)})[:-1],
 # 8-9. Thái Sơn giáng hạ, Địa liệt phục ma: cả người đè theo côn
 # chúi đầu, hai tay chống trên côn, chân vổng lên trời, rồi bật ngược về đứng tấn
 quay(4.18,1062,262,1.75,l=.1,cF=(70,190),cB=(-10,235),hF=[150,-60],w=5.2,H=150,hd=-.5,face='shout'),
 quay(4.27,1066,274,1.8,l=.05,cF=(90,170),cB=(-20,240),hF=[150,-60],w=5.2,H=150,hd=-.4),
 k(t=4.46,x=985,y=0,r=0,H=100,l=.95,hF=[144,86],w=6.52,fF=[170,0],fB=[-175,0],face='grit'),
 # 10. Đứng thẳng định tâm: thu côn, dộng xuống, lập chưởng
 k(t=4.72,x=965,H=132,l=.5,hd=.1,hF=[100,40],w=6.7,fF=[140,0],fB=[-150,0],face='angry'),
 k(t=5.02,x=965,H=206,l=-.06,hd=-.1,hF=[90,20],hB=[-40,40],w=7.7,fF=[70,0],fB=[-70,0]),
 k(t=5.24,x=960,H=232,l=-.05,hd=0,hF=[90,-10],hB=[20,10],w=7.85,fF=[56,0],fB=[-56,0]),
 k(t=5.36,x=960,H=228,l=.02,hd=.06,hF=[84,140],hB=[96,10],w=7.85,fF=[44,0],fB=[-44,0]),
 k(t=5.56,x=960,H=236,l=.05,hd=.1,hF=[84,146],hB=[60,30],w=7.85),
 k(t=5.8,x=960,H=236,l=-.03,hd=.0,hF=[84,150],hB=[104,-6],w=7.85),
 k(t=6.3,x=960,H=233,l=0,hd=.12,hF=[84,148],hB=[100,-2],w=7.85),
)
L=-1.52
B=noi(
 # nhử hai bên, rình lúc Xanh giơ côn hở bụng thì lao vào
 k(t=0,x=690,y=0,H=136,l=.45,hd=-.25,hF=[-70,20],hB=[90,0],w=2.3,fF=[130,0],fB=[-140,0],f=-1,r=0,face='angry'),
 k(t=.26,x=722,H=118,l=.55,hd=-.3,hF=[-90,0],hB=[100,20],w=2.5,fF=[150,0],fB=[-130,0]),
 k(t=.56,x=715,H=108,l=.72,hd=-.35,hF=[-100,0],hB=[80,50],w=2.6,fF=[130,0],fB=[-160,0]),
 k(t=.80,x=640,H=140,l=.55,hd=-.3,hF=[-60,-20],hB=[90,-20],w=1.8,fF=[130,40],fB=[-150,0]),
 # đỡ côn một: hai tay nâng dao, khuỵu một gối
 k(t=1.00,x=606,H=146,l=.08,hd=-.1,hF=[30,-118],hB=[148,-100],w=-.06,fF=[130,0],fB=[-180,0],face='grit'),
 k(t=1.18,x=622,H=88,l=.06,hd=-.1,hF=[26,-112],hB=[146,-96],w=-.12,fF=[130,0],fB=[-160,0]),
 k(t=1.36,x=668,H=142,l=.1,hd=-.1,hF=[30,-40],hB=[80,-20],w=-.6,fF=[110,0],fB=[-130,0]),
 k(t=1.52,x=720,H=150,l=-.05,hd=-.1,hF=[70,-60],hB=[60,0],w=-1.0,fF=[120,0],fB=[-150,0]),
 # đỡ côn hai: một dao dựng trước mặt, tay kia chống sống dao, cày lùi
 k(t=1.68,x=736,H=140,l=.0,hd=.1,hF=[92,-70],hB=[84,-40],w=-.95,fF=[130,0],fB=[-200,0],face='hurt'),
 k(t=1.82,x=768,H=104,l=-.12,hd=.2,hF=[74,-50],hB=[70,-20],w=-.8,fF=[140,0],fB=[-180,0]),
 k(t=2.02,x=838,H=136,l=.15,hd=0,hF=[40,-10],hB=[60,10],w=-.7,fF=[110,0],fB=[-130,0],face='grit'),
 # đỡ côn ba: vỡ thế, hai tay bung, ngửa người một chân nhấc
 k(t=2.26,x=896,H=146,l=.12,hd=0,hF=[96,-40],hB=[70,-10],w=-.8,fF=[120,0],fB=[-170,0],face='hurt'),
 k(t=2.37,x=925,H=184,l=-.5,hd=-.3,hF=[-70,-130],hB=[120,-110],w=-2.2,fF=[150,70],fB=[-60,0]),
 k(t=2.54,x=975,H=166,l=-.35,hd=0,hF=[-110,-50],hB=[90,-90],w=-2.6,fF=[90,0],fB=[-120,0]),
 k(t=2.70,x=1000,H=150,l=.2,hd=-.1,hF=[-50,10],hB=[80,-20],w=-1.8,fF=[120,0],fB=[-120,0],face='grit'),
 k(t=2.81,x=1005,y=0,H=142,l=.15,hd=-.1,hF=[40,0],hB=[70,0],w=-1.2,fF=[110,0],fB=[-110,0],r=0),
 # sàn nứt hất nảy lên, quờ tay chân giữa trời
 k(t=2.90,x=1030,y=90,H=196,l=.3,hd=.3,hF=[90,-100],hB=[110,-70],w=-.9,fF=[110,60],fB=[60,20],r=-.15,face='hurt'),
 k(t=3.05,x=1085,y=190,H=200,l=-.2,hd=-.1,hF=[60,-140],hB=[-90,-110],w=-1.5,fF=[130,90],fB=[-40,70],r=-.45),
 k(t=3.20,x=1145,y=170,H=200,l=0,hF=[20,-130],hB=[-110,-70],w=-1.8,fF=[120,60],fB=[-70,60],r=-.35),
 k(t=3.36,x=1200,y=0,H=196,l=.25,hd=0,hF=[40,-50],hB=[-90,-40],w=-1.0,fF=[90,0],fB=[-80,0],r=0,face='grit'),
 k(t=3.46,x=1218,y=0,H=92,l=.55,hd=-.1,hF=[70,30],hB=[-60,70],w=-.4,fF=[140,0],fB=[-130,0],r=0),
 # ngước lên thấy bóng côn, lùi không kịp, dựng dao đỡ
 k(t=3.64,x=1262,H=124,l=-.2,hd=-.5,hF=[50,10],hB=[-70,10],w=-.6,fF=[130,0],fB=[-120,0],face='hurt'),
 k(t=3.82,x=1308,H=142,l=-.1,hd=-.4,hF=[60,-90],hB=[90,-60],w=-.3,fF=[130,0],fB=[-160,0]),
 k(t=4.01,x=1322,y=0,H=138,l=.04,hd=-.25,hF=[66,-112],hB=[126,-104],w=-.12,fF=[130,0],fB=[-185,0],r=0,face='shout'),
 # bị ép sập, lưng nện sàn
 quay(4.10,1318,96,-.7,l=.1,cF=(130,140),cB=(-90,110),f=-1,hF=[70,-90],hB=[110,-80],w=-.4,hd=.1,face='hurt'),
 quay(4.20,1322,36,L,l=-.04,cF=(150,140),cB=(40,180),f=-1,hF=[40,-130],hB=[70,-120],w=-1.0,hd=.3),
 quay(4.30,1328,36,L,l=.02,cF=(160,130),cB=(120,155),f=-1,hF=[110,-70],hB=[100,-60],w=-1.3,hd=.4),
 quay(4.42,1338,32,L,l=.08,cF=(120,150),cB=(60,180),f=-1,hF=[50,-110],hB=[60,-60],w=-1.5,hd=.2),
 quay(4.62,1342,40,L,l=.14,cF=(120,130),cB=(50,190),f=-1,hF=[30,-120],hB=[70,-30],w=-1.55,hd=.25),
 quay(4.95,1342,32,L,l=.02,cF=(90,160),cB=(20,205),f=-1,hF=[-10,-140],hB=[60,10],w=-1.6,hd=.05),
 quay(5.5,1342,32,L,l=.0,cF=(100,150),cB=(10,210),f=-1,hF=[-20,-140],hB=[40,30],w=-1.6,hd=0),
 quay(6.3,1342,32,L,l=.0,cF=(60,190),cB=(6,212),f=-1,hF=[-20,-140],hB=[36,40],w=-1.6,hd=-.05),
)
giu(A);giu(B)
contacts=[
 k(t=1.00,by='a',s=135,to='weapon',power='heavy',freeze=4,hold=.1,brace=.14,zoom=.08,ang=1.57),
 k(t=1.68,by='a',s=135,to='weapon',power='heavy',freeze=3,hold=.06,brace=.12,ang=1.2),
 k(t=2.26,by='a',s=135,to='weapon',power='heavy',freeze=5,ang=.2,slow=[.06,.45]),
 k(t=4.01,by='a',s=135,to='weapon',power='heavy',freeze=3,ang=1.57),
 k(t=4.18,by='a',s=130,to='pelvis',short=10,low=-20,power='heavy',freeze=9,zoom=.1,ang=1.57,slow=[.4,.3]),
]
# Khung 8 của bảng hình: từ đỉnh nhảy máy xoay ra chính diện, Xanh giáng thẳng về phía người xem, rồi xoay về.
views=[k(t0=3.60,t1=4.74,**{'in':.3,'out':.28},yaw=1.5,pitch=.42,zoom=1.2,x=1330,up=120,cross='a',reach=70)]
plants=[k(by='a',part='weapon',t0=5.36,t1=9,x=1046),k(by='a',part='weapon',t0=2.82,t1=2.99,x=975)]
free=[k(by='a',t0=4.95,t1=9)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.2,'a',dust=.8),c(.56,'a',fx='kimQuang',sfx='punch',k=.7),c(.5,'b',fx='docKhi'),c(.66,'b',sfx='dash'),c(.92,'a',sfx='slash',k=1.2),c(1.18,'b',land=.7),
 c(1.4,'a',sfx='slash',k=.8),c(1.6,'a',sfx='slash',k=1.2),c(1.76,'b',dust=1),c(1.86,'b',dust=.8),c(2.18,'a',sfx='slash',k=1.3),c(2.2,'a',dust=.9),c(2.42,'b',dust=.8),
 c(2.75,'a',sfx='slash',k=1.3),c(2.82,'a',land=1.8,fx='nutDat'),c(2.83,'a',slow=[.06,.4]),c(3.46,'b',land=.9),c(3.32,'a',sfx='jump',dust=1.2),c(3.66,'a',slow=[.22,.4]),c(3.92,'a',sfx='slash',k=1.5),
 c(4.18,'a',land=2,fx='nutDat'),c(4.2,'b',land=1.6),c(4.42,'b',dust=1),c(5.36,'a',sfx='punch',k=.8,fx='kimQuang'),c(5.36,'a',dust=.8)]
film=dict(title='',titleFor=0,duration=6.3,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=60,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=690,y=1400,style='blade')],
 events=[],flow=dict(a=A,b=B,contacts=contacts,cues=cues,plants=plants,views=views,depth=k(yaw=.3,pitch=.17),free=free,sect=k(a='thieulam',b='tinhtuc'),tall=k(steady=True,side=560,min=.55,max=.9),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=12))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
