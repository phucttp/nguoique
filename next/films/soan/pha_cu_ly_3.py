# Phá Cự Ly, giây 21–31: nối combo theo bảng "Hệ thống combo liên hoàn" người dùng gửi 13/12/2026: combo 5 → combo 2 → combo 4.
#   python -X utf8 films/soan/pha_cu_ly_3.py films/pha_cu_ly_3.json   (rồi chạy noi.py để ghép sau giây 10–21)
# Đòn K.O. của bảng đều cho hụt sát nút: trận còn dài, chỉ kết liễu một lần ở cuối phim.
import json,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi,doi,keo,tay_san,tu_the
from da import da
from thu_vien import phim
from than import quay,giu
k=dict;N=6.283
# Từ cú quét chân trở đi viết theo giờ cũ, dời đi để chèn cú chống côn đu người đá.
DT,DX=.6,-260
# Giãn những nhịp cần nhìn rõ: xoay người trước cú đá, chụp cổ tay, đập lưng. Mốc bên dưới viết theo giờ gốc.
GIAN=[(2.38,2.62,1.65),(3.06,3.34,1.55),(3.66,3.90,1.9)]
def g(t): return round(t+sum((min(max(t,a),b)-a)*(h-1) for a,b,h in GIAN),3)
def gian(ds): return [{q:(g(v) if q in('t','t0','t1') else v) for q,v in d.items()} for d in ds]
DAU=dict(phim('pha_cu_ly_2')['flow']['a'][-1],t=0,x=250,f=-1,r=0,face='angry');DAU['w']=round(DAU['w']-round(DAU['w']/N)*N,3)
A=noi(
 # COMBO 5. Xoay côn quật thấp, Đỏ lộn qua đầu
 DAU,   # đang chạy tới, nối từ đoạn 2
 k(t=.18,x=248,y=0,H=172,l=.36,hd=-.2,hF=[-50,-110],hB=[130,-40],w=-1.9,g='tu',fF=[140,0],fB=[-140,0]),   # chân trước đạp hãm, tay sau vẩy côn từ vai vòng qua đầu
 k(t=.29,x=245,H=128,l=.46,hd=-.25,hF=[30,-120],w=-1.25,g='tu',fF=[155,0],fB=[-160,0],face='shout'),   # tay trước chộp thân côn
 k(t=.42,x=225,H=96,l=.72,hd=-.2,hF=[136,70],w=.3,fF=[170,0],fB=[-180,0],face='shout'),
 k(t=.54,x=218,H=112,l=.5,hd=-.35,hF=[90,70],w=1.1,fF=[160,0],fB=[-170,0]),
 k(t=.72,x=222,H=164,l=-.12,hd=-.5,hF=[90,30],w=.15,g='thu_danh',fF=[120,0],fB=[-130,0],face='angry'),
 tu_the('thu_danh',.95,218,-.1,face='angry'),
 tu_the('thu_danh',1.16,215,-.1,H=160,hd=-.15),
 # bị đá vào kheo chân, quỳ chúi tới
 k(t=1.30,x=212,H=188,l=-.1,hd=-.1,hF=[90,10],w=-.25,g='tu',fF=[90,0],fB=[-105,0],face='hurt'),
 k(t=1.37,x=190,H=150,l=-.4,hd=-.35,hF=[70,-90],w=-.9,fF=[110,0],fB=[-120,0]),
 k(t=1.47,x=150,H=104,l=.35,hd=.25,hF=[70,20],w=-1.3,fF=[110,0],fB=[-150,0]),
 k(t=1.54,x=125,H=100,l=.3,hF=[50,-30],w=-1.57,fF=[70,0],fB=[-110,0],face='grit'),
 k(t=1.59,f=0,w=-1.57,fF=[60,0],fB=[-60,0]),
 # xoay trên gối, dựng côn chặn mũi dao
 k(t=1.70,x=105,H=106,l=.12,hd=-.1,hF=[112,-30],w=-1.35,fF=[120,0],fB=[-160,0],f=1),
 k(t=1.80,x=95,H=96,l=-.08,hF=[70,-10],w=-1.2,fF=[120,0],fB=[-160,0]),
 # COMBO 2. Vùng dậy bổ côn
 k(t=1.98,x=130,H=205,l=-.3,hd=-.1,hF=[0,-150],w=-2.7,fF=[90,0],fB=[-130,0],face='angry'),
 k(t=2.08,x=150,H=222,l=-.2,hF=[20,-160],w=-2.5,fF=[110,60],fB=[-120,0]),
 k(t=2.20,x=212,H=166,l=.42,hd=0,hF=[122,-134],w=.2,fF=[170,0],fB=[-170,0],face='shout'),
 k(t=2.34,x=215,H=146,l=.5,hF=[126,-92],w=.2,fF=[160,0],fB=[-185,0],face='grit'),
 k(t=2.46,x=212,H=176,l=.25,hF=[100,-110],w=-.2,fF=[130,0],fB=[-160,0]),
 # dính đá xoay vào ngực
 k(t=2.66,x=205,H=190,l=.12,hd=.2,hF=[70,-90],w=-.7,fF=[110,0],fB=[-120,0],face='hurt'),
 k(t=2.76,x=130,H=150,l=.1,hd=.3,hF=[110,0],w=-.5,fF=[130,0],fB=[-90,0]),
 k(t=2.90,x=85,H=124,l=.35,hF=[-20,30],w=-.2,fF=[120,0],fB=[-130,0],face='angry'),
 # nổi nóng đâm côn dài, Đỏ chui dưới côn vào nách
 k(t=3.08,x=205,H=160,l=.5,hd=-.1,hF=[168,-70],w=-.04,fF=[180,0],fB=[-190,0],face='shout'),
 k(t=3.20,x=225,H=166,l=.42,hF=[160,-40],w=-.75,fF=[130,0],fB=[-170,0]),
 k(t=3.28,x=250,y=0,H=192,l=.35,hd=.1,hF=[155,-40],w=-.8,fF=[70,0],fB=[-110,0],r=0,face='hurt'),
 # bị quật qua vai
 quay(3.37,320,285,.75,l=.35,cF=(10,225),cB=(-70,200),hF=[140,-70],w=-.4),
 quay(3.46,430,410,1.75,l=.1,cF=(40,225),cB=(-60,220),hF=[100,-130],w=.55,hd=-.2),
 quay(3.55,560,440,2.75,l=-.2,cF=(60,220),cB=(-70,215),hF=[50,-160],w=.39,hd=-.3),
 quay(3.64,725,285,3.85,l=-.25,cF=(70,215),cB=(-60,220),hF=[40,-160],w=-.71,hd=-.2),
 quay(3.71,775,118,4.35,l=.2,cF=(60,215),cB=(-30,220),hF=[70,-130],w=-1.21,hd=.35,face='hurt'),
 quay(3.76,784,40,4.66,l=-.05,cF=(60,205),cB=(0,215),hF=[110,-90],w=-1.52,hd=.2),
 quay(3.82,792,92,4.45,l=.5,cF=(150,170),cB=(80,200),hF=[120,-60],w=-1.46,hd=.45),
 quay(3.90,802,34,4.74,l=.12,cF=(120,110),cB=(90,140),hF=[90,-40],w=-1.5,hd=.3,face='grit'),
 # lăn thoát mũi dao cắm xuống
 k(t=3.99,x=875,y=0,H=44,l=.5,hd=.4,hF=[70,20],w=-.8,fF=[120,0],fB=[70,0],r=5.4),
 k(t=4.07,x=955,y=0,H=96,l=.8,hd=.6,hF=[60,50],w=.3,fF=[80,0],fB=[20,0],r=N+.5),
 k(t=4.18,x=1045,y=0,H=134,l=.85,hd=.6,hF=[50,50],w=.8,fF=[70,10],fB=[50,20],r=N+2.6),
 k(t=4.32,x=1125,y=0,H=110,l=.8,hd=.6,hF=[50,40],w=1.2,fF=[70,10],fB=[50,20],r=N+4.7),
 k(t=4.46,x=1170,y=0,H=90,l=.5,hF=[40,20],w=1.57,fF=[110,0],fB=[-80,0],r=2*N,face='angry'),
 k(t=4.54,x=1185,H=124,l=.2,hF=[30,-30],w=1.57,fF=[50,0],fB=[-50,0],f=0),
 k(t=4.64,x=1190,H=176,l=-.1,hd=-.3,hF=[60,-70],w=1.4,fF=[100,0],fB=[-110,0],f=-1),
 # COMBO 4. Dựng côn đỡ cú bổ từ trên xuống
 k(t=4.85,x=1185,H=150,l=.2,hd=-.25,hF=[130,-90],w=1.05,fF=[140,0],fB=[-200,0],face='grit'),
 k(t=4.94,x=1195,H=112,l=.05,hF=[90,-40],w=1.0,fF=[130,0],fB=[-180,0]),
 k(t=5.06,x=1185,H=130,l=-.15,hF=[-50,20],w=.15,fF=[120,0],fB=[-130,0],face='angry'),
 # chọc thẳng vào bụng
 k(t=5.20,x=1160,H=150,l=.6,hd=-.2,hF=[168,36],w=.08,fF=[195,0],fB=[-205,0],face='shout'),
 k(t=5.28,x=1120,H=146,l=.64,hF=[170,38],w=.06,fF=[190,0],fB=[-215,0]),
 # chống côn xuống sàn, đu cả người đá vào ngực (bảng trường côn, khung 10–11)
 k(t=5.39,x=1010,H=160,l=.4,hF=[30,-60],w=.9,fF=[110,0],fB=[-110,0],face='angry'),
 k(t=5.50,x=905,y=0,H=172,l=.3,hF=[110,0],w=1.35,fF=[120,0],fB=[-110,0]),
 k(t=5.57,x=875,y=0,H=206,l=.1,hF=[80,60],w=1.5,fF=[90,90],fB=[-60,0]),
 k(t=5.65,x=825,y=40,H=196,l=-.55,hF=[80,110],w=1.6,fF=[110,190],fB=[60,120]),
 k(t=5.72,x=783,y=50,H=190,l=-1.0,hd=.4,hF=[90,120],w=1.7,fF=[238,252],fB=[60,170],face='shout'),
 k(t=5.78,x=772,y=50,H=190,l=-1.0,hd=.4,hF=[90,120],w=1.7,fF=[244,254],fB=[60,170]),
 k(t=5.88,x=800,y=0,H=170,l=-.1,hF=[90,40],w=1.5,fF=[90,60],fB=[-40,0],face='angry'),
 # xoay trọn người, hạ thấp quét chân
 *doi(DT,DX,
 k(t=5.40,x=1085,H=170,l=.1,hF=[40,-40],w=-1.4,fF=[90,0],fB=[-100,0],face='angry'),
 k(t=5.45,f=0,w=-1.57,fF=[40,0],fB=[-40,0]),k(t=5.51,x=1060,H=130,l=.25,hF=[30,-50],w=-1.57,f=.9,fF=[50,0],fB=[-50,0]),k(t=5.57,f=0,w=-1.57,fF=[60,0],fB=[-50,0]),
 k(t=5.69,x=1015,H=92,l=.78,hd=-.2,hF=[130,106],w=.45,f=-1,fF=[175,0],fB=[-170,0],face='shout'),
 k(t=5.80,x=1000,H=104,l=.6,hF=[70,70],w=1.3,fF=[160,0],fB=[-170,0]),
 # bước dài giơ côn quá đầu, bổ xuống sàn
 k(t=5.96,x=960,H=190,l=.1,hF=[30,-60],w=-.6,fF=[100,0],fB=[-120,0],face='angry'),
 k(t=6.12,x=935,H=226,l=-.35,hd=-.1,hF=[-10,-160],w=-2.5,fF=[110,70],fB=[-90,0]),
 k(t=6.20,x=920,H=222,l=-.3,hF=[0,-164],w=-2.5,fF=[130,60],fB=[-110,0]),
 k(t=6.33,x=885,H=104,l=.88,hd=-.2,hF=[140,90],w=.45,fF=[180,0],fB=[-190,0],face='shout'),
 k(t=6.48,x=880,H=98,l=.85,hF=[138,88],w=.45,fF=[180,0],fB=[-195,0]),
 k(t=6.72,x=890,H=170,l=.3,hd=-.1,hF=[110,0],w=.0,fF=[130,0],fB=[-150,0],face='angry'),
 k(t=7.0,x=905,H=146,l=.25,hd=-.1,hF=[60,20],w=-.25,fF=[130,0],fB=[-160,0])),
)
B=noi(
 k(t=0,x=-275,y=0,H=123,l=.66,hd=.05,hF=[-90,10],hB=[64,62],w=2.5,fF=[148,0],fB=[-158,0],f=1,r=0,face='angry'),
 k(t=.14,x=-205,H=168,l=.5,hF=[-60,0],hB=[80,-20],w=2.4,fF=[-50,50],fB=[110,0]),
 k(t=.28,x=-125,H=130,l=.6,hd=-.2,hF=[-100,30],hB=[-90,40],w=2.2,fF=[110,0],fB=[-60,20]),
 # lộn nhào qua đầu Xanh: duỗi vọt, co tròn ngay trên đầu, mở ra đáp sau lưng
 *[dict(q,**p) for q,p in zip(bay('dam',.36,1.0,-70,545,330,bo=(0,.22,.46,.68,.9)),[
  k(H=224,l=.25,hd=-.3,hF=[60,-150],hB=[40,-150],w=-1.2,fF=[10,0],fB=[-40,4],r=.1),
  k(H=222,l=.35,hF=[90,-140],hB=[70,-150],w=-.9,fF=[-10,0],fB=[-70,30],r=.55),
  k(H=212,l=.3,hd=.2,hF=[80,-90],hB=[60,-100],w=-.6,fF=[10,10],fB=[-90,60],r=1.3),
  k(H=196,l=.6,hd=.5,hF=[70,10],hB=[60,0],w=.2,fF=[70,80],fB=[30,90],r=2.2),
  k(H=186,l=.7,hd=.6,hF=[70,40],hB=[60,40],w=.5,fF=[80,120],fB=[50,120],r=3.05),
  k(H=186,l=.7,hd=.6,hF=[70,40],hB=[60,40],w=.5,fF=[80,120],fB=[50,120],r=3.55),
  k(H=190,l=.6,hd=.5,hF=[60,30],hB=[50,20],w=.4,fF=[80,110],fB=[40,110],r=4.1),
  k(H=200,l=.3,hd=.2,hF=[40,-40],hB=[-60,-50],w=0,fF=[80,60],fB=[0,70],r=4.95),
  k(H=212,l=.05,hd=0,hF=[40,-110],hB=[-90,-90],w=-.6,fF=[70,20],fB=[-40,50],r=5.6),
  k(H=216,l=.05,hF=[60,-100],hB=[-100,-80],w=-.8,fF=[60,6],fB=[-50,20],r=6.05),
  k(H=210,l=.15,hF=[70,-50],hB=[-90,-50],w=-.6,fF=[70,0],fB=[-60,4],r=N)])],
 k(t=1.06,x=562,y=0,H=88,l=.6,hd=-.1,hF=[50,40],hB=[-70,50],w=.8,fF=[100,0],fB=[-90,0],r=N,face='grit'),
 k(t=1.12,x=570,H=120,l=.3,hF=[20,20],hB=[-30,20],w=1.57,fF=[40,0],fB=[-40,0],f=0),
 # đá gót vào kheo chân Xanh
 *da('thap',1.30,438,huong=-1,f=-1,w=1.2,face='shout'),
 # lùi một nhịp rồi đâm thẳng vào lưng
 k(t=1.53,x=575,H=124,l=.35,hF=[-100,10],hB=[90,-10],w=.3,fF=[120,0],fB=[-130,0],face='angry'),
 k(t=1.64,hB=[-110,40]),
 k(t=1.70,x=520,H=144,l=.66,hd=-.1,hF=[174,10],hB=[-126,40],w=.05,fF=[195,0],fB=[-205,0],face='shout'),
 k(t=1.79,x=512,H=146,l=.6,hF=[150,0],w=.0,fF=[180,0],fB=[-200,0]),
 # đưa dao lên quá đầu, tay kia đỡ sống dao, khóa côn
 k(t=2.0,x=590,H=150,l=.0,hd=-.2,hF=[60,-30],hB=[70,20],w=-.5,fF=[110,0],fB=[-130,0],face='grit'),
 k(t=2.20,x=605,H=104,l=.08,hd=-.15,hF=[58,-100],hB=[134,-96],w=-.65,fF=[130,0],fB=[-195,0]),
 k(t=2.34,x=634,H=70,l=.02,hF=[58,-96],hB=[134,-92],w=-.65,fF=[130,0],fB=[-185,0]),
 # hất côn ra, xoay người đá ngang vào ngực
 k(t=2.40,x=608,H=160,l=.1,hF=[40,-120],hB=[60,-60],w=-1.3,fF=[60,0],fB=[-70,0],face='angry'),
 k(t=2.42,f=0,w=-1.57),k(t=2.45,f=1,w=-1.57),k(t=2.48,x=602,H=206,l=.12,hd=-.2,hF=[90,-60],hB=[-110,-30],w=-1.57,f=1,fF=[80,90],fB=[-20,0]),k(t=2.525,f=1,w=-1.57),k(t=2.55,f=0,w=-1.57),
 *da('ngang',2.66,530,huong=-1,f=-1,w=-1.0,face='shout'),
 k(t=2.90,x=520,H=140,l=.4,hF=[-60,10],hB=[80,0],w=-.2,fF=[130,0],fB=[-130,0],face='angry'),
 # chui dưới côn, tay sau chụp cổ tay Xanh, quay lưng vào
 k(t=3.08,x=500,H=92,l=.85,hd=-.1,hF=[-70,30],hB=[90,-60],w=1.0,fF=[150,0],fB=[-150,0],face='grit'),
 k(t=3.11,x=500,H=100,l=.5,hd=-.3,hF=[-70,40],hB=[40,-160],w=1.2,fF=[130,0],fB=[-150,0]),
 k(t=3.18,x=490,H=104,l=.42,hd=-.35,hF=[-60,40],hB=[40,-160],w=1.5,fF=[120,0],fB=[-140,0]),
 k(t=3.21,f=0,w=1.57,fF=[50,0],fB=[-50,0]),
 k(t=3.28,x=432,H=122,l=.62,hd=.1,hF=[-40,60],hB=[30,-100],w=1.7,fF=[110,0],fB=[-110,0],f=1),
 # hất hông, gập người quật
 k(t=3.37,x=420,H=160,l=.75,hF=[-60,60],hB=[-20,-120],w=1.9,fF=[110,0],fB=[-100,0],face='shout'),
 k(t=3.47,x=405,H=190,l=.85,hd=.1,hF=[-90,40],hB=[60,-120],w=2.2,fF=[130,0],fB=[-110,0]),
 k(t=3.58,x=415,H=160,l=1.05,hd=.1,hF=[-110,20],hB=[150,0],w=2.4,fF=[150,0],fB=[-130,0]),
 k(t=3.72,x=430,H=122,l=1.1,hd=0,hF=[-110,10],hB=[110,90],w=2.4,fF=[160,0],fB=[-150,0]),
 # nắm dao hai tay giơ cao, cắm xuống
 k(t=3.86,x=500,H=186,l=.05,hF=[0,-130],hB=[10,-120],w=-2.2,fF=[110,0],fB=[-120,0],face='angry'),
 k(t=3.95,x=545,H=206,l=-.28,hd=.15,hF=[-10,-162],hB=[0,-150],w=-2.0,fF=[120,40],fB=[-120,0]),
 k(t=4.07,x=580,H=96,l=1.0,hd=-.1,hF=[70,112],hB=[60,100],w=1.4,fF=[170,0],fB=[-180,0],face='shout'),
 k(t=4.17,x=582,H=92,l=1.0,hF=[68,112],hB=[60,100],w=1.4,fF=[170,0],fB=[-180,0],face='grit'),
 # giật dao lên, chạy đà, nhảy bổ
 k(t=4.28,x=640,H=150,l=.45,hF=[-30,40],hB=[70,-10],w=1.9,fF=[110,0],fB=[-130,0],face='angry'),
 k(t=4.40,x=705,H=130,l=.55,hF=[-80,20],hB=[-60,30],w=2.4,fF=[120,0],fB=[-80,40]),
 bay('vo',4.47,4.94,735,852,180,bo=(.16,.58,.86),sua={0:k(w=-2.2),.3:k(H=206,l=.1,hd=-.3,hF=[-50,-140],hB=[90,-60],w=-2.6,fF=[110,130],fB=[-170,120]),.5:k(H=204,l=-.1,hF=[-40,-160],hB=[60,-120],w=-2.5,fF=[70,110],fB=[-130,170],face='shout'),.8:k(H=206,l=.75,hd=-.2,hF=[150,-40],hB=[-70,10],w=.1,fF=[60,60],fB=[-120,120])}),
 k(t=5.0,x=890,y=0,H=100,l=.5,hF=[60,50],hB=[-60,40],w=.7,fF=[120,0],fB=[-110,0],face='grit'),
 k(t=5.11,x=865,H=160,l=.1,hF=[-20,-60],hB=[60,10],w=-1.0,fF=[100,0],fB=[-100,0]),
 # dính chọc, gập người bật lùi
 k(t=5.20,x=700,H=182,l=.3,hd=.4,hF=[110,40],hB=[100,50],w=.2,fF=[80,0],fB=[-80,0],face='hurt'),
 k(t=5.34,x=600,H=160,l=.55,hd=.3,hF=[120,50],hB=[100,60],w=.6,fF=[130,0],fB=[-60,0]),
 k(t=5.50,x=545,H=140,l=-.1,hd=-.1,hF=[50,-20],hB=[-80,-30],w=-.2,fF=[110,0],fB=[-110,0],face='grit'),
 k(t=5.63,x=530,H=172,l=.05,hF=[80,-70],hB=[-60,10],w=-.9,fF=[100,0],fB=[-110,0]),
 k(t=5.72,x=528,H=178,l=-.05,hF=[70,-60],hB=[40,-40],w=-.9,fF=[90,0],fB=[-100,0],face='hurt'),
 k(t=5.84,x=430,H=160,l=-.1,hd=.2,hF=[100,20],hB=[90,-20],w=-.5,fF=[130,0],fB=[-60,0]),
 k(t=6.0,x=335,H=126,l=.45,hd=.2,hF=[60,50],hB=[-60,20],w=.5,fF=[110,0],fB=[-120,0]),
 *doi(DT,DX,
 k(t=5.69,x=535,y=0,H=176,l=-.05,hF=[70,-20],hB=[-70,-40],w=-.4,fF=[95,0],fB=[-100,0],r=N,face='hurt'),
 # mất chân, ngã ngửa đập lưng
 quay(5.77,520,190,N-.6,l=-.2,cF=(140,170),cB=(60,180),hF=[60,-110],hB=[-60,-120],w=-.8,hd=-.1),
 quay(5.86,490,130,N-1.15,l=-.1,cF=(150,160),cB=(90,170),hF=[70,-120],hB=[-30,-140],w=-.9),
 quay(5.94,460,34,N-1.52,l=.05,cF=(110,180),cB=(40,200),hF=[90,-90],hB=[60,-120],w=-.6,hd=.3),
 quay(6.10,455,34,N-1.52,l=.15,cF=(120,100),cB=(90,130),hF=[90,-20],hB=[90,10],w=-.4,hd=.35,face='grit'),
 # lộn ngược ra sau, côn đập sát gót
 quay(6.20,430,70,N-1.9,l=.5,cF=(130,60),cB=(110,90),hF=[60,40],hB=[70,40],w=0,hd=.5),
 k(t=6.31,x=330,y=0,H=134,l=.8,hd=.6,hF=[40,50],hB=[40,60],w=.2,fF=[70,10],fB=[50,20],r=N-3.1),
 k(t=6.42,x=240,y=0,H=160,l=.8,hd=.6,hF=[40,50],hB=[40,60],w=.2,fF=[70,10],fB=[50,20],r=N-4.7),
 k(t=6.52,x=175,y=0,H=88,l=.55,hd=-.1,hF=[-60,20],hB=[70,90],w=1.6,fF=[130,0],fB=[-110,0],r=0,face='angry'),
 k(t=6.70,x=130,H=100,l=.6,hd=-.2,hF=[-90,10],hB=[70,70],w=2.4,fF=[150,0],fB=[-150,0]),
 k(t=7.0,x=140,H=128,l=.62,hd=-.25,hF=[-90,0],hB=[70,30],w=2.5,fF=[150,0],fB=[-160,0])),
)
# bị quật đập lưng: côn rạp sàn trong một tay (xem tay_san), không chắn ngang chân Đỏ
for q in A:
    if 3.74<q['t']<3.95:q.update(tay_san(N-q['r'],q['H']+q['y'],q['l'],-50,18,ngoc=3.1416))
giu(A);giu(B)
contacts=[
 k(t=1.30,by='b',part='footF',to='kneeB',freeze=4,ang=3.14,zoom=.12,slow=[.04,.5]),
 k(t=1.70,by='b',s=70,to='weapon',freeze=2),
 k(t=2.20,by='a',s=135,to='weapon',power='heavy',freeze=4,hold=.12,brace=.14,zoom=.12,ang=1.57),
 k(t=2.66,by='b',part='footF',to='neck',short=24,low=45,power='heavy',freeze=4,ang=3.14,slow=[.05,.5]),
 k(t=4.85,by='b',s=70,to='weapon',power='heavy',freeze=4,brace=.06,zoom=.1),
 k(t=5.20,by='a',s=180,to='pelvis',short=42,power='heavy',freeze=4,ang=3.14,slow=[.05,.5]),
 k(t=5.72,by='a',part='footF',to='neck',short=24,low=45,power='heavy',freeze=4,zoom=.14,ang=3.14,slow=[.05,.5]),
 k(t=5.69+DT,by='a',s=170,to='footF',freeze=4,ang=3.14),
]
offhand=[k(by='b',t0=1.98,t1=2.42,ang=.65)]   # đỡ liều mạng: rút đao thứ hai bắt chéo chữ X
grips=[k(by='b',part='handB',to='handF',t0=3.10,t1=3.66)]
plants=[k(by='a',part='weapon',t0=6.33+DT,t1=6.5+DT,x=500+DX),k(by='a',part='weapon',t0=5.52,t1=5.80,x=745)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.1,'b',sfx='dash'),c(.2,'b',dust=.7),c(.32,'a',sfx='slash',k=1.1),c(.36,'b',sfx='jump'),c(.36,'b',dust=.8),c(.42,'a',dust=.9),c(.66,'b',slow=[.06,.55]),c(1.02,'b',dust=.7),c(1.47,'a',land=.6),c(1.62,'b',sfx='slash',k=.6),
 c(2.1,'a',sfx='slash',k=1.2),c(2.34,'b',dust=.7),c(2.56,'b',sfx='slash',k=.6),c(3.02,'a',sfx='slash',k=1),c(3.11,'b',sfx='catch',k=1.2,ring='handB'),c(3.11,'b',slow=[.07,.35]),c(3.3,'b',sfx='jump'),c(3.54,'a',slow=[.07,.5]),c(3.72,'a',land=1.7),c(3.72,'a',slow=[.05,.35]),c(3.77,'a',dust=1),
 c(4.0,'b',sfx='slash',k=1),c(4.07,'b',sfx='punch',k=1,fx='bichLan'),c(4.07,'b',dust=1),c(4.46,'a',dust=.6),c(4.47,'b',sfx='jump'),c(5.14,'a',sfx='slash',k=.8),c(5.36,'b',dust=.8),c(5.52,'a',sfx='punch',k=.6),c(5.52,'a',dust=.8),c(5.86,'b',dust=.8),c(5.89,'a',dust=.6),*doi(DT,0,c(5.62,'a',sfx='slash',k=1),c(5.66,'a',dust=.9),
 c(5.94,'b',land=1.2),c(6.18,'a',slow=[.07,.5]),c(6.26,'a',sfx='slash',k=1.3),c(6.33,'a',land=1.7,fx='nutDat',stop=2),c(6.34,'a',slow=[.05,.4]),c(6.52,'b',dust=.7))]
film=dict(title='',titleFor=0,duration=g(7.6),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=250,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=-420,y=1400,style='blade')],
 events=[],flow=dict(a=keo(gian(A),[(6.246,25,0)],.16),b=keo(gian(B),[(1.3,-36,0),(1.7,35,0),(2.816,-26,0),(5.376,-80,0)],.16),contacts=gian(contacts),cues=gian(cues),plants=gian(plants),grips=gian(grips),offhand=gian(offhand),tall=k(steady=True,side=560,min=.6,max=.92),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=12))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
