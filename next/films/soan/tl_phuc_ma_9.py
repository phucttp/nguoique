# Thiếu Lâm Phục Ma Côn, thức thứ chín: Tiềm Long Xuất Uyên. Mười khung theo kho_bang_phai.json (tl_phuc_ma_9).
#   python -X utf8 films/soan/tl_phuc_ma_9.py films/tl_phuc_ma_9.json
# Ý cả thức: rồng nấp dưới vực rồi vọt lên. Xanh nằm rạp né nhát chém cao, luồn tới, hất Đỏ lên trời, đánh bồi hai côn giữ Đỏ trên không,
# bật theo, vượt qua đầu rồi quật ngược xuống. Máy đi theo lên cao để thấy Đỏ lao xuống sàn.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import noi
from than import quay,giu
k=dict
A=noi(
 # 1. Phác bộ ẩn thân: sụp xuống sát đất, chân sau duỗi dài
 k(t=0,x=40,y=0,H=182,l=.1,hd=0,hF=[84,10],hB=[40,30],w=-.3,fF=[100,0],fB=[-120,0],f=1,r=0,face='angry'),
 k(t=.22,x=46,H=112,l=.45,hd=-.2,hF=[80,40],w=.1,fF=[100,0],fB=[-190,0]),
 k(t=.42,x=60,H=70,l=.95,hd=-.5,hF=[110,50],w=.12,fF=[110,0],fB=[-225,0]),
 # 2-3. nhát chém lướt qua đầu, luồn thấp tới dưới thân Đỏ
 k(t=.60,x=85,H=62,l=1.15,hd=-.7,hF=[110,40],w=.05,fF=[110,0],fB=[-230,0],face='grit'),
 k(t=.78,x=170,H=68,l=1.0,hd=-.6,hF=[90,50],w=.0,fF=[150,0],fB=[-215,0]),
 k(t=.92,x=215,H=74,l=.75,hd=-.5,hF=[40,90],w=-.25,fF=[160,0],fB=[-200,0]),
 # 4. Tiềm long thăng thiên: cả người bật dậy theo mũi côn
 k(t=1.02,x=232,H=112,l=.45,hd=-.4,hF=[126,70],w=-.95,fF=[150,0],fB=[-200,0],face='shout'),
 k(t=1.14,x=262,H=206,l=.0,hd=-.45,hF=[110,-130],w=-1.15,fF=[90,0],fB=[-130,0]),
 k(t=1.28,x=290,H=196,l=-.15,hd=-.5,hF=[40,-120],w=-1.9,fF=[110,0],fB=[-110,0],face='angry'),
 # 6. Liên côn truy kích: hất ngược lên, rồi guồng trọn vòng bồi côn nữa
 k(t=1.40,x=310,H=142,l=.15,hd=-.4,hF=[10,60],w=-4.2,fF=[130,0],fB=[-150,0]),
 k(t=1.54,x=345,H=210,l=.12,hd=-.5,hF=[110,-134],w=-7.2,fF=[130,0],fB=[-150,0],face='shout'),
 k(t=1.66,x=362,H=196,l=-.12,hF=[40,-130],w=-8.6,fF=[110,0],fB=[-120,0],face='angry'),
 k(t=1.76,x=395,H=150,l=.1,hd=-.4,hF=[20,50],w=-10.6,fF=[120,0],fB=[-140,0]),
 k(t=1.90,x=465,H=216,l=.12,hd=-.5,hF=[104,-140],w=-13.55,fF=[130,30],fB=[-130,0],face='shout'),
 # 7. Đạp đất xoay người bật theo
 k(t=2.04,x=490,H=150,l=.2,hd=-.4,hF=[50,-20],w=-14.0,fF=[90,0],fB=[-100,0],face='angry'),
 k(t=2.14,x=510,y=0,H=112,l=.4,hd=-.5,hF=[20,30],w=-14.14,fF=[80,0],fB=[-80,0]),
 k(t=2.23,x=530,y=0,H=222,l=.0,hd=-.4,hF=[30,-140],w=-14.14,fF=[50,60],fB=[-30,4]),
 k(t=2.31,y=230,f=0,w=-14.14),
 k(t=2.35,x=565,y=325,H=200,l=.12,hd=-.2,hF=[40,-140],w=-14.14,fF=[110,130],fB=[-90,50],f=-1),
 k(t=2.42,y=455,f=0,w=-14.14),
 k(t=2.48,x=600,y=540,H=202,l=-.25,hd=.1,hF=[-10,-164],w=-14.9,fF=[100,130],fB=[-100,110],f=1),
 # 8. vượt lên trên, quật thẳng xuống lưng
 k(t=2.60,x=622,y=610,H=204,l=-.3,hd=.2,hF=[-20,-164],w=-15.3,fF=[90,140],fB=[-120,130],face='shout'),
 k(t=2.74,x=630,y=585,H=196,l=.75,hd=.1,hF=[130,40],w=-11.9,fF=[70,90],fB=[-140,150]),
 k(t=2.84,x=640,y=520,H=190,l=.95,hd=.2,hF=[90,100],w=-11.3,fF=[70,110],fB=[-130,160]),
 # 10. rơi nhẹ, hạ bộ, rồi đứng một chân thu côn
 k(t=3.04,x=645,y=285,H=204,l=.25,hd=.2,hF=[80,20],w=-12.2,fF=[80,60],fB=[-90,100],face='angry'),
 k(t=3.24,x=648,y=0,H=206,l=.1,hd=.1,hF=[90,-30],w=-12.6,fF=[90,0],fB=[-90,0]),
 k(t=3.38,x=650,H=92,l=.4,hd=0,hF=[110,20],w=-12.4,fF=[150,0],fB=[-150,0]),
 k(t=3.62,x=645,H=120,l=.3,hd=.1,hF=[80,30],w=-12.9,fF=[130,0],fB=[-130,0]),
 k(t=3.92,x=630,H=214,l=-.05,hd=.05,hF=[40,90],hB=[-30,-20],w=-13.2,fF=[60,60],fB=[-10,0]),
 k(t=4.16,x=625,H=236,l=-.08,hd=.05,hF=[30,96],hB=[84,-74],w=-13.3,fF=[74,128],fB=[-4,0]),
 k(t=4.5,x=625,H=230,l=-.03,hd=.1,hF=[34,98],hB=[100,-50],w=-13.26,fF=[70,120],fB=[-4,0]),
 k(t=5.0,x=625,H=238,l=-.07,hd=.06,hF=[30,96],hB=[92,-64],w=-13.32,fF=[76,130],fB=[-4,0]),
)
B=noi(
 k(t=0,x=720,y=0,H=140,l=.45,hd=-.2,hF=[-70,10],hB=[90,0],w=2.3,fF=[130,0],fB=[-140,0],f=-1,r=0,face='angry'),
 k(t=.18,x=680,H=118,l=.65,hd=-.3,hF=[-100,0],hB=[90,20],w=2.6,fF=[140,0],fB=[-140,0]),
 k(t=.32,x=590,H=150,l=.6,hd=-.2,hF=[-90,-60],hB=[100,0],w=2.9,fF=[80,30],fB=[-150,0]),
 # 2. lướt tới chém ngang tầm cao, lưỡi dao đi trên đầu Xanh
 k(t=.40,x=530,y=0,H=196,l=.4,hd=0,hF=[-80,-110],hB=[110,-30],w=-2.9,fF=[90,90],fB=[-110,0]),
 k(t=.50,x=462,y=62,H=190,l=.5,hd=.1,hF=[60,-70],hB=[-60,-40],w=-.5,fF=[110,100],fB=[-150,70],face='shout'),
 k(t=.60,x=420,y=50,H=188,l=.6,hd=.25,hF=[140,-10],hB=[-110,-30],w=.1,fF=[100,60],fB=[-150,90]),
 k(t=.71,x=402,y=0,H=170,l=.7,hd=.3,hF=[60,50],hB=[-110,-60],w=1.1,fF=[110,0],fB=[-130,10],face='grit'),
 # 3. chém hụt, hẫng đà, cúi xuống thì Xanh đã ở dưới
 k(t=.80,x=410,y=0,H=112,l=.5,hd=.4,hF=[-10,40],hB=[-70,-70],w=1.8,fF=[110,0],fB=[-120,0],face='hurt'),
 k(t=1.02,x=476,y=0,H=196,l=.1,hd=.1,hF=[50,-60],hB=[-60,-90],w=.2,fF=[70,0],fB=[-70,0],r=0),
 # 4-5. bị hất bổng, lộn ngược
 quay(1.12,505,300,-.5,l=.6,cF=(120,170),cB=(60,200),f=-1,hF=[110,20],hB=[110,0],w=.3,hd=.4),
 quay(1.30,545,520,-1.8,l=-.2,cF=(110,170),cB=(20,220),f=-1,hF=[60,-130],hB=[-40,-140],w=-.4,hd=-.2),
 quay(1.54,600,610,-3.0,l=.1,cF=(110,130),cB=(50,190),f=-1,hF=[90,-90],hB=[-70,-120],w=-.6),
 # 6. hai côn bồi, mỗi côn nảy cao thêm
 quay(1.66,625,690,-3.5,l=.6,cF=(140,110),cB=(100,150),f=-1,hF=[110,0],hB=[100,30],w=.2,hd=.4),
 quay(1.78,655,690,-4.2,l=.1,cF=(110,150),cB=(20,210),f=-1,hF=[80,-110],hB=[-60,-120],w=-.4),
 quay(1.90,690,615,-4.9,l=-.1,cF=(120,130),cB=(10,210),f=-1,hF=[60,-130],hB=[-80,-110],w=-.6),
 quay(2.02,720,735,-5.8,l=.5,cF=(140,120),cB=(90,160),f=-1,hF=[110,0],hB=[100,20],w=.2,hd=.3),
 quay(2.22,785,815,-7.2,l=-.3,cF=(120,150),cB=(0,220),f=-1,hF=[50,-140],hB=[-90,-110],w=-.7,hd=-.2),
 quay(2.46,880,790,-8.8,l=-.2,cF=(100,160),cB=(-20,215),f=-1,hF=[60,-130],hB=[-70,-120],w=-.5),
 quay(2.66,950,700,-10.4,l=0,cF=(90,170),cB=(-10,210),f=-1,hF=[80,-110],hB=[40,-130],w=-.4),
 quay(2.74,968,668,-10.99,l=.0,cF=(80,170),cB=(-20,200),f=-1,hF=[90,-90],hB=[60,-120],w=-.4,face='hurt'),
 # 8-9. gập ngược quanh đầu côn rồi lao sấp xuống sàn
 quay(2.82,985,520,-10.95,l=-.5,cF=(-70,180),cB=(-130,140),f=-1,hF=[-60,-130],hB=[-90,-110],w=-1.0,hd=-.4),
 quay(2.96,1005,42,-11.0,l=-.1,cF=(-60,190),cB=(-120,160),f=-1,hF=[70,-120],hB=[20,-140],w=-.4,hd=-.3),
 quay(3.08,1014,92,-10.9,l=-.3,cF=(-90,160),cB=(-150,110),f=-1,hF=[30,-130],hB=[-30,-130],w=-.6,hd=-.2),
 quay(3.22,1022,34,-11.0,l=0,cF=(-50,200),cB=(-100,170),f=-1,hF=[20,-150],hB=[-20,-140],w=-.5,hd=-.1),
 quay(3.45,1026,38,-11.0,l=-.08,cF=(-20,215),cB=(-60,190),f=-1,hF=[16,-160],hB=[-20,-140],w=-.5,hd=-.2),
 quay(3.8,1026,32,-11.0,l=0,cF=(-8,222),cB=(-20,214),f=-1,hF=[14,-165],hB=[-14,-120],w=-.5,hd=0),
 quay(5.0,1026,32,-11.0,l=0,cF=(-8,222),cB=(-16,216),f=-1,hF=[14,-165],hB=[-14,-110],w=-.5,hd=0),
)
giu(A);giu(B)
contacts=[
 k(t=1.02,by='a',s=170,to='pelvis',short=10,low=-10,power='heavy',freeze=6,zoom=.12,ang=-1.3,slow=[.08,.4]),
 k(t=1.54,by='a',s=165,to='pelvis',short=10,low=20,freeze=3,ang=-1.3),
 k(t=1.90,by='a',s=165,to='pelvis',short=10,low=20,power='heavy',freeze=4,ang=-1.3),
 k(t=2.74,by='a',s=150,to='pelvis',short=10,low=-20,power='heavy',freeze=8,ang=1.5,slow=[.2,.35]),
]
# Máy vòng lên cao nhìn xuống lúc quật, để thấy Đỏ lao thẳng xuống sàn, rồi hạ về góc nghiêng nhẹ.
views=[k(t0=2.28,t1=3.62,**{'in':.4,'out':.4},yaw=.62,pitch=.92,zoom=.82,x=900,up=-150)]
free=[k(by='a',t0=3.8,t1=9)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.24,'b',sfx='dash'),c(.4,'a',dust=.7),c(.36,'a',slow=[.12,.4]),c(.4,'b',sfx='jump'),c(.5,'b',sfx='slash',k=1.2),c(.54,'b',slow=[.07,.4]),c(.72,'b',dust=.6),c(.8,'a',sfx='dash',dust=1),c(.9,'a',dust=.8),c(.96,'a',sfx='slash',k=1),
 c(1.04,'a',fx='kimQuang'),c(1.46,'a',sfx='slash',k=1),c(1.82,'a',sfx='slash',k=1.2),c(2.23,'a',sfx='jump',dust=1.3),c(2.3,'a',sfx='slash',k=.7),c(2.56,'a',slow=[.1,.5]),c(2.68,'a',sfx='slash',k=1.5),
 c(2.96,'b',land=2),c(2.97,'b',slow=[.2,.3]),c(3.02,'b',fx='nutDat',part='neck'),c(3.22,'b',dust=1),c(3.24,'a',land=.8),c(4.1,'a',sfx='punch',k=.5)]
film=dict(title='',titleFor=0,duration=5.0,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=40,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=720,y=1400,style='blade')],
 events=[],flow=dict(a=A,b=B,contacts=contacts,cues=cues,views=views,free=free,sect=k(a='thieulam',b='tinhtuc'),tall=k(steady=True,side=560,min=.5,max=.9),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=12))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
