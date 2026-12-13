# Thử chiêu "Đỏ áp sát, leo người" theo ảnh người dùng gửi 13/12/2026.
#   python -X utf8 films/soan/thu_leo_nguoi.py films/thu_leo_nguoi.json
# A (xanh) ở phải quay mặt trái, B (đỏ) ở trái. Bốn nhịp: luồn côn đạp gối → bám khóa côn → cưỡi vai → bổ dao rồi đạp bật ra.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi
k=dict;N=6.283
# Giãn giờ ở những nhịp cần nhìn rõ. Mốc bên dưới viết theo giờ gốc.
GIAN=[(.55,.72,1.9),(.78,1.12,1.8),(1.12,2.0,1.25),(2.08,2.26,1.9)]
def g(t): return round(t+sum((min(max(t,a),b)-a)*(h-1) for a,b,h in GIAN),3)
def gian(ds): return [{q:(g(v) if q in('t','t0','t1') else v) for q,v in d.items()} for d in ds]
A=noi(
 k(t=0,x=420,y=0,H=196,l=-.1,hd=0,hF=[-20,-110],hB=[40,60],w=-2.5,fF=[110,0],fB=[-110,0],f=-1,r=0,face='angry'),
 k(t=.16,x=430,H=206,l=-.28,hF=[-50,-120],w=-3.0,fF=[90,0],fB=[-120,0]),
 # quật ngang tầm đầu, Đỏ trượt lọt bên dưới
 k(t=.36,x=385,H=158,l=.42,hd=-.1,hF=[150,-30],w=-.15,fF=[165,0],fB=[-185,0],face='shout'),
 k(t=.48,x=375,H=150,l=.5,hF=[110,40],w=1.0,fF=[165,0],fB=[-185,0]),
 # gối trước bị đạp, khuỵu
 k(t=.60,x=378,H=142,l=.35,hF=[100,10],w=.5,fF=[160,0],fB=[-185,0],face='hurt'),
 k(t=.70,x=392,H=122,l=.2,hd=-.2,hF=[96,-30],w=.2,fF=[150,0],fB=[-190,0]),
 # côn bị khóa, giật lùi
 k(t=.88,x=425,H=158,l=-.12,hd=-.25,hF=[84,-70],w=-.1,fF=[120,0],fB=[-160,0],face='grit'),
 k(t=1.06,x=455,H=176,l=.18,hd=.15,hF=[80,-90],w=-.2,fF=[100,0],fB=[-140,0]),
 # Đỏ đã ngồi trên vai: loạng choạng, hất trái hất phải, đẩy côn lên gỡ
 k(t=1.24,x=430,H=140,l=.62,hd=.3,hF=[70,-60],w=-.1,fF=[140,0],fB=[-120,0]),
 k(t=1.44,x=350,H=184,l=-.3,hF=[60,-120],w=-.35,fF=[110,0],fB=[-110,0],face='shout'),
 k(t=1.62,x=300,H=150,l=.62,hF=[90,-70],w=.15,fF=[150,0],fB=[-130,0]),
 k(t=1.82,x=385,H=180,l=-.42,hd=-.15,hF=[50,-130],w=-.4,fF=[90,0],fB=[-140,0],face='grit'),
 k(t=2.00,x=392,H=172,l=-.1,hd=-.2,hF=[64,-110],w=-.2,fF=[120,0],fB=[-130,0]),
 # dính dao, sụm rồi bị đạp chúi về trước
 k(t=2.10,x=388,H=160,l=.1,hd=.1,hF=[80,-40],w=.2,fF=[120,0],fB=[-120,0],face='hurt'),
 k(t=2.20,x=372,H=116,l=.6,hd=.5,hF=[90,40],w=.7,fF=[130,0],fB=[-120,0]),
 k(t=2.32,x=300,y=0,H=112,l=.95,hd=.6,hF=[130,60],w=1.2,fF=[60,0],fB=[-150,12],r=.25),
 k(t=2.44,x=205,y=0,H=128,l=.9,hd=.7,hF=[70,60],w=1.5,fF=[70,10],fB=[-30,60],r=1.7),
 k(t=2.56,x=110,y=0,H=136,l=.9,hd=.7,hF=[50,50],w=1.5,fF=[70,10],fB=[50,20],r=3.3),
 k(t=2.68,x=20,y=0,H=120,l=.85,hd=.6,hF=[50,50],w=1.5,fF=[70,10],fB=[50,20],r=4.9),
 k(t=2.80,x=-45,y=0,H=92,l=.5,hd=.1,hF=[60,30],w=1.55,fF=[120,0],fB=[-80,0],r=N,face='grit'),
 # xoay lại, quét côn mở cự ly, quỳ một gối
 k(t=2.90,x=-70,H=112,l=.2,hF=[40,-30],w=1.57,fF=[60,0],fB=[-60,0],f=0),
 k(t=3.00,x=-80,H=104,l=.35,hF=[120,-10],w=.6,fF=[150,0],fB=[-150,0],f=1,face='shout'),
 k(t=3.14,x=-95,H=92,l=.3,hF=[128,10],w=-.2,fF=[150,0],fB=[-170,0]),
 k(t=3.50,x=-120,H=124,l=.22,hd=-.1,hF=[104,0],w=-.1,fF=[130,0],fB=[-170,0],face='angry'),
)
B=noi(
 k(t=0,x=-420,y=0,H=150,l=.72,hd=-.3,hF=[-80,10],hB=[60,10],w=2.6,fF=[150,0],fB=[-160,0],f=1,r=0,face='angry'),
 k(t=.14,x=-230,H=136,l=.82,hd=-.35,hF=[-95,10],hB=[70,20],w=2.8,fF=[160,0],fB=[-170,0]),
 # trượt gối ngửa người lọt dưới côn
 k(t=.28,x=-20,H=84,l=-.7,hd=.3,hF=[-70,30],hB=[-90,60],w=2.4,fF=[190,0],fB=[30,0],face='grit'),
 k(t=.38,x=110,H=76,l=-.85,hd=.4,hF=[-60,20],hB=[-90,70],w=2.2,fF=[180,0],fB=[20,0]),
 k(t=.48,x=165,y=0,H=112,l=.4,hd=-.2,hF=[-90,-10],hB=[80,-40],w=2.4,fF=[110,60],fB=[-90,0],face='shout'),
 # đạp gối Xanh, vọt lên
 k(t=.58,x=205,y=60,H=176,l=.45,hd=-.25,hF=[-80,-30],hB=[110,-80],w=2.2,fF=[56,50],fB=[-110,-40]),
 k(t=.68,x=250,y=118,H=222,l=.2,hd=-.1,hF=[-90,-50],hB=[120,-90],w=2.0,fF=[20,0],fB=[-110,50]),
 # bám côn, gối lên ngực
 k(t=.82,x=285,y=165,H=190,l=.45,hd=.1,hF=[-60,-120],hB=[110,0],w=-1.9,fF=[80,90],fB=[-70,30],face='grit'),
 k(t=.96,x=330,y=265,H=180,l=.8,hd=.2,hF=[-30,-130],hB=[70,60],w=-1.7,fF=[70,130],fB=[-60,120]),
 k(t=1.03,f=0,w=-1.6,fF=[20,110],fB=[-20,120]),
 # ngồi gọn trên vai, cùng hướng với Xanh
 k(t=1.12,x=440,y=350,H=120,l=.15,hd=.2,hF=[-30,-120],hB=[50,50],w=-1.7,fF=[78,-5],fB=[58,-25],f=-1,face='angry'),
 k(t=1.30,H=120,l=.55,hd=.2,hF=[-70,-90],hB=[60,70],w=-2.2,fF=[80,-10],fB=[60,-30]),
 k(t=1.50,H=120,l=-.3,hd=-.1,hF=[10,-120],hB=[50,90],w=-1.2,fF=[84,0],fB=[60,-30]),
 k(t=1.68,H=120,l=.35,hF=[-80,-100],hB=[60,70],w=-2.3,fF=[80,-20],fB=[62,-34],face='shout'),
 # giơ dao cao, dồn cả lưng
 k(t=1.90,H=122,l=-.4,hd=.1,hF=[-40,-160],hB=[50,90],w=-1.9,fF=[84,0],fB=[64,-20]),
 k(t=2.00,H=124,l=-.42,hd=.15,hF=[-30,-165],w=-1.8),
 k(t=2.08,x=395,y=330,H=116,l=.42,hd=.4,hF=[0,104],hB=[-80,-40],w=1.75,fF=[70,-10],fB=[50,-30]),
 # rút chân, đạp lưng bật ngược ra
 k(t=2.17,x=420,y=330,H=140,l=.3,hd=.1,hF=[60,40],hB=[-90,-60],w=1.2,fF=[50,50],fB=[34,40]),
 bay('lonsau',2.24,2.86,425,930,170,y0=275,r=0,sua={0:k(H=224,l=-.2,hF=[70,-60],w=.4,fF=[60,6],fB=[40,0]),.22:k(w=-.6,hF=[40,-120]),.46:k(w=-1.2,hF=[40,20]),.9:k(w=.4,hF=[80,-20])}),
 k(t=2.91,x=955,y=0,H=84,l=.5,hd=-.1,hF=[-50,30],hB=[70,90],w=1.6,fF=[140,9.5],fB=[-120,9.5],r=-N,face='angry'),
 k(t=3.10,x=1000,H=96,l=.55,hF=[-80,10],hB=[60,80],w=2.3,fF=[140,0],fB=[-140,0]),
 k(t=3.50,x=985,H=124,l=.6,hd=-.2,hF=[-90,0],hB=[70,40],w=2.5,fF=[150,0],fB=[-160,0]),
)
contacts=[
 k(t=.60,by='b',part='footF',to='kneeF',freeze=2,quiet=True,ang=2.6),
 k(t=2.08,by='b',s=80,to='shoulderB',power='heavy',freeze=5,quiet=True,zoom=.16,slow=[.05,.5],ang=1.2),
]
rides=[k(by='b',to='neck',t0=1.12,t1=2.12,dx=-44,dy=44,ease=.12)]
grips=[k(by='b',part='handB',to='weapon',s=70,t0=.80,t1=1.10),k(by='b',part='handB',to='head',t0=1.2,t1=2.0),
 k(by='b',part='footF',to='kneeF',t0=.60,t1=.66),k(by='b',part='footF',to='shoulderB',t0=2.14,t1=2.235),k(by='b',part='footB',to='shoulderB',t0=2.14,t1=2.235)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.05,'b',sfx='dash'),c(.1,'b',dust=.7),c(.3,'a',sfx='slash',k=1.2),c(.34,'b',dust=.9),c(.66,'b',sfx='jump'),c(.84,'b',sfx='catch',k=.7),c(1.16,'a',dust=.6),c(1.46,'a',dust=.6),c(1.64,'a',dust=.6),
 c(1.96,'b',slow=[.07,.5]),c(2.03,'b',sfx='slash',k=1),c(2.24,'b',sfx='jump'),c(2.5,'a',land=.7),c(2.8,'a',dust=.7),c(2.97,'a',sfx='slash',k=1),c(3.02,'a',dust=.8)]
film=dict(title='',titleFor=0,duration=g(3.6),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=420,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=-420,y=1400,style='blade')],
 events=[],flow=dict(a=gian(A),b=gian(B),contacts=gian(contacts),cues=gian(cues),rides=gian(rides),grips=gian(grips),tall=k(steady=True,side=520,min=.62,max=.95),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=6))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
