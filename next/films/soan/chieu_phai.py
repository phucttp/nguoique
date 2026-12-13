# Chiêu riêng của hai phái, dựng liền một dải để cắt vào thư viện: Tinh Túc (Đỏ, đoản đao) và Thiếu Lâm (Xanh, côn).
#   python -X utf8 films/soan/chieu_phai.py films/chieu_phai.json
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi
from than import quay,giu
k=dict;N=6.283
A=noi(
 # Xoay côn hộ thể
 k(t=0,x=0,y=0,H=170,l=.1,hF=[80,0],hB=[40,30],w=-.2,fF=[120,0],fB=[-130,0],f=1,r=0,face='angry'),
 k(t=.22,x=-6,H=160,l=.1,hd=-.1,hF=[110,-30],w=-1.57,fF=[130,0],fB=[-150,0],face='shout'),
 k(t=.46,H=150,l=.14,hF=[116,-26],w=-6.0),k(t=.72,x=-14,H=146,l=.12,hF=[118,-30],w=-12.4),k(t=.98,x=-22,H=144,l=.14,hF=[116,-24],w=-18.8),k(t=1.2,x=-26,H=150,l=.1,hF=[100,-20],w=-23.4),
 k(t=1.42,x=-24,H=172,l=-.05,hF=[70,0],w=-23.56,fF=[90,0],fB=[-100,0],face='angry'),
 # Kim Chung Tráo: cắm côn, xuống trung bình tấn, đẩy chưởng
 k(t=1.72,x=-20,H=200,l=-.1,hF=[64,-30],hB=[60,-60],w=-23.56,fF=[90,0],fB=[-90,0]),
 k(t=1.92,x=-20,H=138,l=0,hd=.05,hF=[70,66],hB=[90,-10],w=-23.56,fF=[130,0],fB=[-130,0],face='grit'),
 k(t=2.08,x=-20,H=124,l=.08,hF=[74,76],hB=[164,-30],w=-23.56,fF=[140,0],fB=[-150,0],face='shout'),
 k(t=2.34,x=-20,H=122,l=.08,hF=[74,78],hB=[168,-30],w=-23.56),
 # Sư Tử Hống: hít sâu ưỡn ngực, rồi đổ cả người mà hét
 k(t=2.62,x=-24,H=196,l=-.3,hd=-.35,hF=[60,10],hB=[-90,-20],w=-23.56,fF=[90,0],fB=[-110,0],face='angry'),
 k(t=2.86,x=-28,H=206,l=-.42,hd=-.45,hF=[60,14],hB=[-120,-40],w=-23.56),
 k(t=3.00,x=6,H=136,l=.5,hd=-.35,hF=[60,50],hB=[-130,40],w=-23.56,fF=[170,0],fB=[-185,0],face='shout'),
 k(t=3.50,x=12,H=130,l=.54,hd=-.38,hF=[60,54],hB=[-134,46],w=-23.56),
 k(t=3.72,x=20,H=160,l=.2,hF=[40,10],hB=[0,40],w=-24.6,fF=[110,0],fB=[-130,0],face='angry'),
 # Xuyên tâm liên côn: ba mũi, mỗi mũi một bước, mũi cuối hất lên
 k(t=3.92,x=110,H=150,l=.4,hF=[-50,10],w=-25.1,fF=[150,0],fB=[-130,0]),
 k(t=4.08,x=260,H=146,l=.6,hF=[164,66],w=-25.13,fF=[185,0],fB=[-200,0],face='shout'),
 k(t=4.19,x=250,H=166,l=.1,hF=[-50,0],w=-25.2,fF=[120,0],fB=[-160,0]),
 k(t=4.30,x=364,H=158,l=.56,hF=[166,30],w=-25.25,fF=[180,0],fB=[-190,0]),
 k(t=4.42,x=340,H=124,l=.25,hF=[-56,50],w=-25.0,fF=[130,0],fB=[-160,0]),
 k(t=4.56,x=446,H=150,l=.5,hd=-.2,hF=[158,84],w=-25.28,fF=[170,0],fB=[-190,0]),
 k(t=4.70,x=440,H=206,l=.05,hd=-.3,hF=[110,-130],w=-26.1,fF=[110,0],fB=[-130,0]),
 k(t=5.0,x=430,H=170,l=.05,hF=[70,0],w=-25.4,fF=[110,0],fB=[-120,0],face='angry'),
 # Hóa Công Đại Pháp: quật trượt, bị chưởng dính vào ngực, rút lực quỵ dần
 k(t=5.34,x=430,H=196,l=-.2,hF=[-10,-120],w=-27.2,fF=[90,0],fB=[-110,0]),
 k(t=5.52,x=480,H=156,l=.5,hF=[150,-60],w=-25.2,fF=[170,0],fB=[-185,0],face='shout'),
 k(t=5.68,x=484,H=166,l=.2,hF=[90,20],w=-24.4,fF=[130,0],fB=[-150,0]),
 k(t=5.80,x=470,H=184,l=-.1,hd=-.2,hF=[70,30],w=-24.2,fF=[100,0],fB=[-120,0],face='hurt'),
 k(t=6.04,x=464,H=176,l=-.28,hd=-.4,hF=[60,60],w=-23.9,fF=[110,0],fB=[-110,0]),
 k(t=6.34,x=462,H=148,l=-.1,hd=.1,hF=[40,80],w=-23.7,fF=[110,0],fB=[-120,0]),
 k(t=6.66,x=456,H=112,l=.12,hd=.45,hF=[50,70],w=-23.6,fF=[100,0],fB=[-150,0]),
 k(t=6.80,x=420,H=104,l=-.35,hd=-.2,hF=[80,-20],w=-23.9,fF=[130,0],fB=[-120,0]),
 k(t=6.96,x=300,H=112,l=.55,hd=.4,hF=[120,30],w=-24.2,fF=[150,9.5],fB=[-60,9.5]),
 k(t=7.2,x=170,H=100,l=.5,hd=.35,hF=[70,60],w=-23.8,fF=[130,9.5],fB=[-130,9.5],face='grit'),
 k(t=7.5,x=140,H=116,l=.4,hd=.1,hF=[70,50],w=-23.6,fF=[120,0],fB=[-150,0]),
)
B=noi(
 # Liên châu ám khí: xoay người ném ba lưỡi, mỗi lần một dáng
 k(t=0,x=760,y=0,H=130,l=.5,hd=-.3,hF=[70,30],hB=[-70,100],w=-.2,fF=[130,0],fB=[-140,0],f=-1,r=0,face='angry'),
 k(t=.16,x=772,H=176,l=-.35,hF=[110,-20],hB=[-110,-110],w=-.3,fF=[120,60],fB=[-90,0]),
 k(t=.26,x=724,H=148,l=.55,hF=[-50,30],hB=[160,-50],w=1.2,fF=[170,0],fB=[-160,0],face='shout'),
 k(t=.38,x=716,H=130,l=.5,hF=[-60,30],hB=[-60,110],w=1.4,fF=[160,0],fB=[-150,0]),
 k(t=.50,x=712,H=132,l=.62,hF=[-90,10],hB=[168,20],w=1.6),
 k(t=.62,x=716,H=150,l=.2,hF=[-60,30],hB=[-90,-80],w=1.57,fF=[110,0],fB=[-120,0]),
 k(t=.76,x=690,H=120,l=.78,hd=-.3,hF=[-100,0],hB=[166,60],w=1.8,fF=[180,0],fB=[-180,0]),
 k(t=.96,x=690,H=118,l=.7,hd=-.3,hF=[-90,20],hB=[60,50],w=2.2,fF=[150,0],fB=[-160,0],face='angry'),
 # lao tới nhảy bổ, đập vào chuông khí rồi bật ngược
 k(t=1.36,x=690,H=110,l=.8,hd=-.4,hF=[-90,20],hB=[70,50],w=2.4,fF=[130,0],fB=[-150,0]),
 k(t=1.56,x=570,H=140,l=.8,hd=-.4,hF=[-80,20],hB=[80,10],w=2.3,fF=[-90,60],fB=[130,0]),
 bay('vo',1.74,2.2,500,330,120,y1=60,bo=(.58,.86),sua={0:k(w=-2.2),.5:k(H=204,l=.1,hF=[-40,-155],hB=[70,-100],w=-2.4,fF=[90,120],fB=[-120,150],face='shout')}),
 bay('vang',2.13,2.80,356,820,190,y0=118,r=0,sua={0:k(w=-1.6,face='hurt',H=204,l=.3,hd=0,hF=[20,-130],hB=[70,-90],fF=[90,110],fB=[-100,130]),.1:k(H=198,l=.5,hF=[90,-60],w=-1.2,r=-.35),.2:k(r=-1.0,w=-.9),.42:k(w=-.6),.82:k(w=.2)}),
 k(t=2.83,x=820,y=0,H=86,l=.6,hd=-.1,hF=[-40,40],hB=[90,80],w=1.4,fF=[140,0],fB=[-120,0],r=-N,face='grit'),
 # bịt tai, bị sóng âm đẩy cày lùi
 k(t=2.98,x=800,H=140,l=.4,hF=[30,10],hB=[50,20],w=.6,fF=[120,0],fB=[-120,0],face='angry'),
 k(t=3.10,x=850,H=160,l=-.35,hd=.1,hF=[34,-92],hB=[-30,-88],w=-1.9,fF=[140,9.5],fB=[-90,9.5],face='hurt'),
 k(t=3.34,x=1010,H=128,l=.2,hd=.3,hF=[56,-84],hB=[-4,-88],w=-1.9,fF=[150,9.5],fB=[-100,9.5]),
 k(t=3.56,x=1090,H=104,l=.4,hd=.35,hF=[70,-72],hB=[10,-80],w=-1.8,fF=[130,0],fB=[-110,0]),
 k(t=3.84,x=910,H=150,l=.3,hd=0,hF=[60,10],hB=[60,20],w=-.4,fF=[110,0],fB=[-120,0],face='grit'),
 # ăn ba mũi côn
 k(t=4.08,x=708,H=178,l=.2,hd=.3,hF=[100,30],hB=[90,50],w=.3,fF=[80,0],fB=[-90,0],face='hurt'),
 k(t=4.19,x=820,H=164,l=.6,hd=.5,hF=[120,50],hB=[110,60],w=.6,fF=[130,0],fB=[-50,0]),
 k(t=4.30,x=822,H=180,l=.1,hd=.1,hF=[80,0],hB=[70,20],w=.2,fF=[90,0],fB=[-80,0]),
 k(t=4.42,x=900,H=168,l=.5,hd=.3,hF=[110,20],hB=[100,40],w=.4,fF=[110,0],fB=[-60,0]),
 bay('vang',4.58,5.18,880,1120,270,y0=8,r=-N,sua={0:k(w=.4),.1:k(r=-N-.2),.2:k(r=-N-.9),.42:k(w=-.4),.82:k(w=.2)}),
 k(t=5.23,x=1110,y=0,H=84,l=.6,hd=-.1,hF=[-60,30],hB=[80,80],w=1.8,fF=[140,0],fB=[-120,0],r=-2*N,face='angry'),
 k(t=5.36,x=960,H=116,l=.85,hd=-.4,hF=[-90,10],hB=[60,50],w=2.4,fF=[150,0],fB=[-160,0]),
 # chui dưới cú quật, áp chưởng trái vào ngực
 k(t=5.52,x=830,H=86,l=1.0,hd=-.3,hF=[-90,20],hB=[-40,60],w=2.4,fF=[160,0],fB=[-170,0]),
 k(t=5.64,x=800,H=110,l=.6,hF=[-80,30],hB=[-110,10],w=2.2,fF=[130,0],fB=[-150,0]),
 k(t=5.76,hB=[170,-20]),
 k(t=5.80,x=764,H=148,l=.6,hd=-.15,hF=[-110,10],hB=[174,-30],w=2.3,fF=[185,0],fB=[-200,0],face='shout'),
 k(t=6.04,x=738,H=152,l=.5,hd=-.1,hF=[-120,-40],hB=[172,-30],w=2.2,fF=[180,0],fB=[-205,0]),
 k(t=6.34,x=726,H=160,l=.46,hF=[-120,-70],hB=[170,0],w=2.0,fF=[170,0],fB=[-200,0]),
 k(t=6.66,x=716,H=164,l=.5,hd=.05,hF=[-118,-90],hB=[170,40],w=1.9,fF=[165,0],fB=[-200,0]),
 # tống chưởng đẩy ra, thu đao
 k(t=6.80,x=700,H=150,l=.66,hF=[-110,10],hB=[178,0],w=2.2,fF=[190,0],fB=[-205,0]),
 k(t=7.1,x=690,H=124,l=.5,hd=-.2,hF=[-80,20],hB=[110,-50],w=2.4,fF=[140,0],fB=[-150,0],face='angry'),
 k(t=7.5,x=700,H=112,l=.6,hF=[-90,10],hB=[120,-60],w=2.5),
)
giu(A);giu(B)
contacts=[
 k(t=4.08,by='a',s=185,to='pelvis',short=34,freeze=2,ang=0),k(t=4.30,by='a',s=185,to='neck',short=30,low=45,freeze=2,ang=0),
 k(t=4.56,by='a',s=185,to='pelvis',short=30,power='heavy',freeze=5,zoom=.14,ang=-1,slow=[.05,.45]),
 k(t=5.80,by='b',part='handB',to='neck',short=30,low=45,freeze=3,quiet=True),
 k(t=6.80,by='b',part='handB',to='neck',short=30,low=45,power='heavy',freeze=3,ang=3.14),
]
throws=[k(by='b',hand='handB',draw=.06,t=.26,hit=.50,to='weapon',s=110,result='deflect'),k(by='b',hand='handB',draw=.36,t=.50,hit=.74,to='weapon',s=-90,result='deflect'),k(by='b',hand='handB',draw=.60,t=.76,hit=.99,to='weapon',s=110,result='deflect')]
grips=[k(by='b',part='handB',to='neck',t0=5.84,t1=6.6)]
drain=[k(by='b',part='handB',t0=5.82,t1=6.74)]
free=[k(by='a',t0=1.62,t1=3.7)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.3,'a',sfx='slash',k=1),c(.55,'a',sfx='slash',k=1),c(.8,'a',sfx='slash',k=1),c(.6,'a',fx='kimQuang'),c(1.4,'b',fx='docKhi'),c(1.5,'b',sfx='dash'),c(1.74,'b',sfx='jump'),
 c(1.92,'a',sfx='punch',k=.8,fx='kimQuang'),c(2.12,'a',fx='kimChung',slow=[.07,.4]),c(2.83,'b',land=1),c(3.0,'a',fx='suTuHong'),c(3.14,'a',fx='suTuHong'),c(3.28,'a',fx='suTuHong'),c(3.1,'b',dust=1),c(3.2,'b',dust=1),c(3.3,'b',dust=1),c(3.42,'b',dust=.8),
 c(4.02,'a',sfx='slash',k=.8),c(4.26,'a',sfx='slash',k=.8),c(4.5,'a',sfx='slash',k=1.1),c(4.56,'a',fx='kimQuang'),c(5.23,'b',land=1),c(5.3,'b',sfx='dash'),c(5.48,'a',sfx='slash',k=1),c(5.8,'b',fx='bichLan'),c(6.3,'b',fx='docKhi'),c(6.8,'b',fx='bichLan'),c(6.94,'a',dust=1),c(7.06,'a',dust=.9)]
# Giãn nhịp ở quãng cần đọc rõ: (từ, đến, hệ số). Mọi mốc phía trên vẫn ghi theo giờ gốc.
GIAN=[(.26,1.2,1.35),(2.62,2.95,1.6),(4.08,4.56,1.45),(6.66,6.96,1.3)]
def gio(t): return round(t+sum((min(max(t,a),b)-a)*(h-1) for a,b,h in GIAN),3)
def doi(L):
    for q in L:
        for m in ('t','draw','hit','t0','t1'):
            if m in q:q[m]=gio(q[m])
for L in (A,B,contacts,throws,grips,drain,free,cues):doi(L)
film=dict(title='',titleFor=0,duration=gio(7.5),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=0,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=760,y=1400,style='blade')],
 events=[],flow=dict(a=A,b=B,contacts=contacts,cues=cues,throws=throws,grips=grips,drain=drain,free=free,sect=k(a='thieulam',b='tinhtuc'),tall=k(steady=True,side=540,min=.6,max=.9),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=12))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
