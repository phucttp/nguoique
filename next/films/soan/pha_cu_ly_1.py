# Phá Cự Ly, giây 0–10, bản 6: soạn lại từ đầu vì các cú nhảy ở bản cũ không có mục đích.
#   python -X utf8 films/soan/pha_cu_ly_1.py films/pha_cu_ly_1.json
# Chuyện: Xanh (A) giữ cự ly bằng đầu côn, Đỏ (B) tìm đường vào. Vào được thì bị đẩy ra, mỗi lần một cách khác.
# Mỗi nhịp có một mục đích. Chỉ có một cú nhảy tự phát (tránh quét chân) và một lần bị quăng.
# Cuối đoạn đúng dáng giây .72 của pha_cu_ly_2 để nối liền dưới đất.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi,keo,tu_the,di_chuyen,thay_doan,chong_day,chen
from than import quay,giu
from thu_vien import tai,phim
k=dict;N=6.283
CUOI,NOI=8.95,.72
# Giãn nhịp cần nhìn rõ (giẫm côn), rút nhịp giằng co. Mốc bên dưới viết theo giờ gốc.
GIAN=[(4.50,4.84,1.45),(5.42,5.92,.72),(5.92,6.20,1.15)]
def g(t): return round(t+sum((min(max(t,a),b)-a)*(h-1) for a,b,h in GIAN),3)
def gian(ds): return [{q:(g(v) if q in('t','t0','t1') else v) for q,v in d.items()} for d in ds]
_P=phim('pha_cu_ly_2')['flow'];XA=-60
def dang_cuoi(n):
    q=tai(_P[n],NOI);q.pop('r');q['x']=round(q['x']-tai(_P['a'],NOI)['x']+XA,1);q['t']=CUOI;q['y']=0
    return q
A=noi(
 # 1. Giữ cự ly: chĩa côn vào mặt Đỏ, thọc dọa một cái
 k(t=0,x=-130,y=0,H=196,l=-.08,hd=-.05,hF=[20,-90],hB=[40,30],w=-6.6,fF=[90,0],fB=[-120,0],f=1,r=0,face='angry'),
 k(t=.16,x=-85,H=176,l=.2,hF=[60,-20],w=-3.6,fF=[120,0],fB=[-90,0]),
 k(t=.30,x=-30,H=150,l=.42,hF=[130,10],w=-.5,fF=[160,0],fB=[-150,0],face='shout'),
 k(t=.40,x=-16,H=142,l=.4,hF=[128,14],w=-.04,fF=[155,0],fB=[-160,0]),
 k(t=.62,x=-34,H=168,l=.05,hF=[34,4],w=-.1,fF=[120,0],fB=[-130,0],face='angry'),
 k(t=.80,x=34,H=146,l=.56,hd=-.1,hF=[168,-6],w=.0,fF=[185,0],fB=[-195,0],face='shout'),
 k(t=.98,x=22,H=158,l=.2,hF=[60,20],w=-.12,fF=[130,0],fB=[-150,0],face='angry'),
 k(t=1.16,x=10,H=174,l=-.06,hF=[6,-20],w=-.14,fF=[110,0],fB=[-130,0]),
 # 2. Đỏ lao vào thấp: Xanh đâm ngang đầu nhưng trượt, phải dựng côn che bụng
 k(t=1.34,x=44,H=150,l=.55,hd=-.1,hF=[168,-56],w=-.06,fF=[185,0],fB=[-195,0],face='shout'),
 k(t=1.46,x=-10,H=176,l=.05,hF=[70,-10],w=-.8,fF=[100,0],fB=[-120,0]),
 k(t=1.62,x=-66,H=150,l=.1,hd=.1,hF=[104,24],w=-1.35,fF=[120,0],fB=[-190,0],face='grit'),
 k(t=1.72,x=-70,H=118,l=.05,hF=[64,20],w=-1.6,fF=[120,0],fB=[-170,0]),
 # hất đuôi côn từ dưới lên vào bụng, đẩy Đỏ ra
 k(t=1.86,x=-14,H=152,l=.42,hd=-.1,hF=[112,10],w=-2.88,fF=[160,0],fB=[-185,0],face='shout'),
 k(t=1.94,x=0,H=158,l=.4,hF=[116,0],w=-3.0,fF=[155,0],fB=[-190,0]),
 # 3. Thừa thắng: quật ngang đầu, rồi hạ thấp quét chân
 k(t=2.10,x=40,H=200,l=-.25,hd=-.05,hF=[-20,-130],w=-2.6,fF=[100,0],fB=[-120,0],face='angry'),
 k(t=2.28,x=110,H=158,l=.48,hF=[152,-60],w=-.15,fF=[175,0],fB=[-185,0],face='shout'),
 k(t=2.40,x=130,H=150,l=.5,hF=[100,30],w=.9,fF=[160,0],fB=[-170,0]),
 k(t=2.53,x=140,H=120,l=.25,hF=[-50,50],w=2.5,fF=[130,0],fB=[-140,0],face='angry'),
 k(t=2.72,x=172,H=94,l=.76,hd=-.25,hF=[134,102],w=.4,fF=[175,0],fB=[-170,0],face='shout'),
 k(t=2.84,x=165,H=116,l=.4,hF=[90,40],w=-.1,fF=[160,0],fB=[-170,0]),
 k(t=2.99,x=130,H=150,l=.1,hd=-.2,hF=[116,-84],w=-.35,fF=[140,0],fB=[-195,0],face='grit'),
 k(t=3.08,x=112,H=112,l=.05,hF=[80,-50],w=-.4,fF=[130,0],fB=[-175,0]),
 # 4. Đỏ đã lọt vào trong: Xanh lùi đỡ cổ, dính một nhát vào đùi
 k(t=3.28,x=32,H=152,l=.08,hd=-.15,hF=[104,-46],w=-1.3,fF=[120,0],fB=[-190,0]),
 k(t=3.37,x=10,H=122,l=0,hF=[66,-40],w=-1.4,fF=[115,0],fB=[-170,0]),
 k(t=3.50,x=-22,H=172,l=-.08,hd=.15,hF=[56,-70],w=-1.5,fF=[112,0],fB=[-120,0],face='hurt'),
 k(t=3.62,x=-40,H=128,l=.45,hd=.3,hF=[50,10],w=-1.5,fF=[80,0],fB=[-150,0]),
 # nghiến răng, hai tay tống ngang thân côn vào ngực, hất Đỏ ra khỏi tầm dao
 k(t=3.80,x=46,H=156,l=.52,hd=-.15,hF=[154,-12],w=-1.45,fF=[175,0],fB=[-200,0],face='shout'),
 k(t=3.89,x=66,H=154,l=.56,hF=[160,-10],w=-1.4,fF=[170,0],fB=[-215,0]),
 # 5. Bổ côn hết sức, hụt, đầu côn cắm xuống sàn
 k(t=4.06,x=86,H=212,l=-.28,hF=[0,-158],w=-2.6,fF=[100,0],fB=[-120,0],face='angry'),
 k(t=4.17,x=104,H=218,l=-.32,hF=[-8,-162],w=-2.7,fF=[110,60],fB=[-130,0]),
 k(t=4.31,x=160,H=108,l=.85,hd=-.2,hF=[142,90],w=.46,fF=[180,0],fB=[-190,0],face='shout'),
 k(t=4.46,x=156,H=110,l=.78,hF=[134,86],w=.45,fF=[178,0],fB=[-190,0],face='grit'),
 # côn bị Đỏ giẫm giữ: giật không ra, ngửa người tránh nhát chém
 k(t=4.62,x=120,H=128,l=.25,hd=-.1,hF=[150,80],w=.4,fF=[165,0],fB=[-170,0]),
 k(t=4.78,x=96,H=122,l=-.32,hd=-.3,hF=[168,40],w=.34,fF=[170,0],fB=[-160,0]),
 # dồn cả lưng giật tung côn lên, Đỏ mất thăng bằng
 k(t=4.94,x=70,H=206,l=-.3,hd=-.2,hF=[70,-90],w=-.55,fF=[110,0],fB=[-130,0],face='shout'),
 k(t=5.06,x=80,H=176,l=.05,hF=[-10,-20],w=-.2,fF=[110,0],fB=[-130,0],face='angry'),
 # 6. Đâm tới, Đỏ né sang và chụp được côn: giằng nhau
 k(t=5.26,x=186,H=146,l=.58,hF=[166,-6],w=.0,fF=[185,0],fB=[-200,0],face='shout'),
 k(t=5.42,x=226,H=160,l=.6,hd=.1,hF=[168,-10],w=-.02,fF=[120,0],fB=[-180,0],face='grit'),
 k(t=5.62,x=186,H=118,l=-.34,hd=-.1,hF=[130,-10],w=-.02,fF=[170,0],fB=[-150,0]),
 k(t=5.76,x=204,H=128,l=-.1,hF=[130,0],w=-.02,fF=[165,0],fB=[-150,0]),
 # sức mạnh: chui hông xuống, xốc cả người Đỏ lên bằng côn, quăng qua đầu
 k(t=5.90,x=250,H=104,l=.3,hF=[110,40],w=-.1,fF=[140,0],fB=[-150,0]),
 k(t=6.04,x=262,H=190,l=-.1,hd=-.2,hF=[80,-110],w=-.85,fF=[110,0],fB=[-130,0],face='shout'),
 k(t=6.13,x=262,H=222,l=-.2,hd=-.3,hF=[30,-160],w=-1.45,fF=[70,0],fB=[-80,0]),
 k(t=6.17,f=0,w=-1.57),
 k(t=6.23,x=256,H=200,l=.1,hF=[60,-140],w=-1.3,fF=[90,0],fB=[-90,0],f=-1),
 k(t=6.36,x=236,H=130,l=.7,hd=-.1,hF=[150,40],w=.3,fF=[170,0],fB=[-180,0]),
 k(t=6.52,x=230,H=126,l=.6,hF=[120,50],w=.4,fF=[165,0],fB=[-180,0],face='grit'),
 # 7. Bước nặng tới, đâm kết liễu
 k(t=6.76,x=205,H=178,l=.2,hF=[50,-10],w=-.1,fF=[110,0],fB=[-110,0],face='angry'),
 k(t=6.98,x=150,H=160,l=.35,hF=[10,-10],w=-.12,fF=[140,0],fB=[-120,0]),
 k(t=7.16,x=120,H=168,l=.1,hF=[-60,0],w=-.06,fF=[110,0],fB=[-140,0]),
 k(t=7.35,x=40,H=146,l=.6,hd=-.1,hF=[168,-4],w=.0,fF=[190,0],fB=[-200,0],face='shout'),
 k(t=7.46,x=36,H=138,l=.62,hF=[150,60],w=.4,fF=[180,0],fB=[-200,0],face='grit'),
 k(t=7.60,x=52,H=166,l=.1,hd=-.15,hF=[70,30],w=.5,fF=[120,0],fB=[-130,0]),
 # ăn một cú đấm vào mặt, ghì chân lại
 k(t=7.70,x=62,H=182,l=-.02,hd=-.2,hF=[60,40],w=.6,fF=[100,0],fB=[-130,0],face='hurt'),
 k(t=7.82,x=112,H=146,l=-.2,hd=-.6,hF=[30,30],w=.2,fF=[130,0],fB=[-150,0]),
 k(t=7.96,x=122,H=150,l=-.22,hF=[-60,-40],w=-2.3,fF=[130,0],fB=[-160,0],face='angry'),
 # xoay hông quật ngang mạn sườn
 k(t=8.12,x=74,H=148,l=.52,hd=-.1,hF=[146,50],w=.02,fF=[185,0],fB=[-200,0],face='shout'),
 k(t=8.24,x=50,H=146,l=.6,hF=[120,60],w=.9,fF=[175,0],fB=[-210,0]),
 k(t=8.48,x=10,H=144,l=.25,hF=[90,40],w=-.3,g='thu_danh',fF=[110,0],fB=[-120,0],face='angry'),
 k(t=8.72,x=-40,H=170,l=.12,hF=[112,26],w=-.6,fF=[110,0],fB=[-110,0]),
 dict(dang_cuoi('a'),w=-.63),
)
B=noi(
 # 1. Dò đường: rón thấp, thử bước vào, ngửa tránh đầu côn
 k(t=0,x=800,y=0,H=136,l=.85,hd=-.5,hF=[-80,20],hB=[80,40],w=2.4,fF=[150,0],fB=[-160,0],f=-1,r=0,face='angry'),
 k(t=.16,x=690,H=150,l=.7,hd=-.4,hF=[-60,30],hB=[90,10],w=2.2,fF=[-60,50],fB=[120,0]),
 k(t=.32,x=598,H=106,l=-.3,hd=0,hF=[-40,50],hB=[120,-20],w=1.4,fF=[160,0],fB=[-110,0],face='grit'),
 k(t=.52,x=580,H=96,l=.7,hd=-.4,hF=[40,60],hB=[96,10],w=.5,fF=[140,0],fB=[-140,0],face='angry'),
 k(t=.68,x=548,H=132,l=.5,hF=[80,20],w=-.2),
 k(t=.81,x=590,H=142,l=-.42,hd=-.1,hF=[50,-70],hB=[-90,10],w=-1.1,fF=[140,0],fB=[-130,0],face='grit'),
 k(t=.98,x=606,H=104,l=.4,hd=-.2,hF=[-60,40],hB=[70,60],w=2.1,fF=[110,0],fB=[-130,0],face='angry'),
 # 2. Chui dưới mũi côn, đâm bụng
 k(t=1.16,x=560,H=110,l=.85,hd=-.4,hF=[-90,20],hB=[60,60],w=2.5,fF=[120,0],fB=[-170,0]),
 k(t=1.34,x=462,H=90,l=1.02,hd=-.4,hF=[-90,10],hB=[40,80],w=2.5,fF=[170,0],fB=[-190,0]),
 k(t=1.48,x=410,H=122,l=.6,hF=[-60,40],hB=[90,10],w=.8,fF=[130,0],fB=[-150,0]),
 k(t=1.56,hB=[-100,40]),
 k(t=1.62,x=366,H=146,l=.64,hd=-.1,hF=[176,20],hB=[-126,40],w=-.05,fF=[190,0],fB=[-205,0],face='shout'),
 k(t=1.71,x=356,H=146,l=.6,hF=[140,10],w=0,fF=[170,0],fB=[-200,0]),
 # dính đuôi côn vào bụng
 k(t=1.86,x=372,H=178,l=.2,hd=.2,hF=[90,30],hB=[60,40],w=.3,fF=[80,0],fB=[-90,0],face='hurt'),
 k(t=1.98,x=430,H=150,l=.6,hd=.4,hF=[110,50],hB=[90,60],w=.7,fF=[140,0],fB=[-50,0]),
 k(t=2.12,x=490,H=130,l=.35,hF=[30,30],hB=[70,60],w=1.0,fF=[120,0],fB=[-110,0],face='grit'),
 # 3. Hụp đầu dưới cú quật, rồi nhảy qua cú quét và bổ dao ngay khi còn trên không
 k(t=2.28,x=500,H=84,l=.95,hd=.1,hF=[40,50],hB=[50,70],w=1.2,fF=[150,0],fB=[-150,0]),
 k(t=2.44,x=520,H=112,l=.45,hd=-.2,hF=[20,20],hB=[-50,40],w=.6,fF=[100,0],fB=[-100,0],face='angry'),
 k(t=2.54,x=528,H=92,l=.6,hd=-.3,hF=[-70,50],hB=[-80,50],w=1.6,fF=[60,0],fB=[-70,0]),
 *[dict(q,**p) for q,p in zip(bay('dam',2.60,3.06,530,505,150,bo=(0,.22,.46,.68,.9)),[
  k(H=222,l=.1,hd=-.2,hF=[0,-110],hB=[-40,-110],w=-.8,fF=[20,0],fB=[-30,4],face='shout'),
  k(H=204,l=.25,hF=[-10,-140],hB=[40,-90],w=-1.6,fF=[60,70],fB=[0,60]),
  k(H=188,l=.3,hF=[-30,-155],hB=[70,-60],w=-2.1,fF=[80,130],fB=[10,120]),
  k(H=184,l=.25,hd=-.1,hF=[-40,-160],hB=[90,-60],w=-2.3,fF=[90,140],fB=[20,130]),
  k(H=184,l=.2,hF=[-44,-162],hB=[96,-60],w=-2.35,fF=[90,140],fB=[20,130]),
  k(H=184,l=.2,hF=[-44,-162],hB=[96,-60],w=-2.35,fF=[90,138],fB=[10,130]),
  k(H=190,l=.35,hF=[0,-160],hB=[80,-50],w=-1.9,fF=[90,110],fB=[-30,120]),
  k(H=200,l=.6,hd=-.2,hF=[110,-120],hB=[-60,-10],w=-.9,fF=[90,60],fB=[-80,100]),
  k(H=206,l=.75,hd=-.25,hF=[172,-20],hB=[-110,10],w=.1,fF=[100,30],fB=[-110,70]),
  k(H=200,l=.75,hF=[174,10],hB=[-120,20],w=.25,fF=[110,10],fB=[-120,30]),
  k(H=180,l=.7,hF=[160,30],w=.3,fF=[130,0],fB=[-130,0])])],
 k(t=3.12,x=495,y=0,H=100,l=.65,hd=-.2,hF=[-30,40],hB=[90,30],w=1.0,fF=[140,0],fB=[-120,0],face='angry'),
 # 4. Đã vào trong: đâm cổ làm mồi, cắt đùi
 k(t=3.21,hB=[-110,30]),
 k(t=3.28,x=446,H=154,l=.64,hd=-.1,hF=[176,-40],hB=[-126,40],w=-.1,fF=[190,0],fB=[-205,0],face='shout'),
 k(t=3.38,x=410,H=136,l=.5,hF=[10,-60],hB=[60,20],w=-1.2,fF=[140,0],fB=[-160,0]),
 k(t=3.50,x=372,H=106,l=.86,hd=-.3,hF=[164,78],hB=[-110,-30],w=.25,fF=[180,0],fB=[-200,0]),
 k(t=3.61,x=330,H=124,l=.5,hF=[30,90],hB=[80,10],w=1.7,fF=[130,0],fB=[-150,0],face='angry'),
 k(t=3.72,x=318,H=160,l=.25,hd=-.1,hF=[-50,-30],hB=[70,10],w=-2.0,fF=[110,0],fB=[-120,0]),
 k(t=3.80,x=348,H=176,l=.1,hd=.1,hF=[10,-40],hB=[70,10],w=-1.3,fF=[90,0],fB=[-100,0],face='hurt'),
 k(t=3.92,x=420,H=158,l=-.1,hd=.3,hF=[120,0],hB=[110,-20],w=-.2,fF=[150,0],fB=[-70,0]),
 k(t=4.08,x=520,H=132,l=.3,hF=[50,20],hB=[-70,20],w=.4,fF=[130,0],fB=[-130,0],face='grit'),
 # 5. Rút chân lùi đúng một bước cho côn bổ hụt, giẫm lên côn, chém theo thân côn
 k(t=4.20,x=590,H=160,l=-.1,hd=.1,hF=[60,-50],hB=[-80,-40],w=-.7,fF=[60,60],fB=[-110,0]),
 k(t=4.31,x=652,H=152,l=-.25,hd=.15,hF=[70,-70],hB=[-100,-40],w=-.8,fF=[110,0],fB=[-140,0]),
 k(t=4.44,x=628,H=190,l=.2,hd=-.1,hF=[-20,-60],hB=[70,-40],w=-1.6,fF=[100,110],fB=[-70,0],face='angry'),
 k(t=4.54,x=612,H=178,l=.4,hd=-.15,hF=[-50,-70],hB=[90,-10],w=-2.0,fF=[78,34],fB=[-120,0]),
 k(t=4.66,hB=[-90,30]),
 k(t=4.76,x=586,H=158,l=.86,hd=-.35,hF=[176,10],hB=[-124,20],w=.05,fF=[84,28],fB=[-190,0],face='shout'),
 k(t=4.84,x=584,H=160,l=.84,hF=[150,50],w=.6,fF=[84,30],fB=[-185,0]),
 # côn bật lên hất tung chân
 k(t=4.95,x=606,H=204,l=-.4,hd=-.2,hF=[90,-110],hB=[-60,-120],w=-.9,fF=[150,170],fB=[-30,0],face='hurt'),
 k(t=5.08,x=652,H=148,l=-.15,hF=[60,-40],hB=[-110,-30],w=-.3,fF=[130,40],fB=[-90,0]),
 k(t=5.17,x=650,H=134,l=.2,hF=[-20,10],hB=[60,0],w=.8,fF=[120,0],fB=[-120,0],face='grit'),
 # 6. Nghiêng người cho côn lướt qua, tay sau chụp lấy, kéo
 k(t=5.27,x=606,H=146,l=.1,hd=-.1,hF=[-80,20],hB=[130,20],w=1.9,fF=[130,0],fB=[-140,0]),
 k(t=5.43,x=640,H=118,l=-.36,hd=-.1,hF=[-90,10],hB=[160,0],w=2.2,fF=[170,0],fB=[-150,0],face='shout'),
 k(t=5.62,x=586,H=158,l=.5,hd=.1,hF=[-70,30],hB=[160,0],w=2.0,fF=[120,0],fB=[-180,0],face='grit'),
 k(t=5.76,x=598,H=124,l=-.2,hF=[-90,20],hB=[160,0],w=2.1,fF=[170,0],fB=[-150,0]),
 k(t=5.90,x=580,y=0,H=150,l=.3,hd=-.2,hF=[-60,20],hB=[160,-20],w=2.0,fF=[90,0],fB=[-130,0],r=0),
 # bị xốc khỏi đất, vắt qua đầu Xanh, rơi lưng xuống rồi lăn
 quay(5.99,540,290,.35,l=.1,cF=(40,225),cB=(-70,210),f=-1,hF=[-60,-20],hB=[150,-60],w=1.6,hd=.1,face='hurt'),
 quay(6.08,455,480,1.0,l=-.1,cF=(50,225),cB=(-80,215),f=-1,hF=[-90,-60],hB=[140,-100],w=1.4),
 quay(6.17,300,610,2.0,l=-.2,cF=(70,220),cB=(-80,220),f=-1,hF=[-90,-90],hB=[110,-130],w=1.2),
 quay(6.26,110,590,3.0,l=-.15,cF=(90,210),cB=(-70,215),f=-1,hF=[-60,-130],hB=[90,-130],w=1.0),
 quay(6.36,-60,410,3.9,l=.1,cF=(110,190),cB=(0,220),f=-1,hF=[30,-140],hB=[90,-110],w=.8),
 quay(6.45,-185,170,4.5,l=.2,cF=(100,200),cB=(20,215),f=-1,hF=[60,-120],hB=[100,-80],w=.6),
 quay(6.51,-240,50,4.70,l=-.02,cF=(60,210),cB=(10,215),f=-1,hF=[100,-90],hB=[110,-60],w=.4,hd=.2),
 quay(6.57,-275,84,4.66,l=.4,cF=(130,170),cB=(80,190),f=-1,hF=[110,-40],hB=[110,-20],w=.4,hd=.4),
 quay(6.66,-310,36,4.74,l=.15,cF=(120,120),cB=(90,140),f=-1,hF=[90,-10],hB=[80,10],w=.5,hd=.35,face='grit'),
 k(t=7.00,x=-455,H=112,l=.35,hF=[-10,40],hB=[20,40],w=1.57,fF=[50,0],fB=[-50,0],f=0),
 k(t=7.10,x=-480,H=116,l=.5,hd=-.2,hF=[-60,-40],hB=[80,30],w=-.9,fF=[120,0],fB=[-130,0],f=1),
 # 7. Gạt mũi côn xuống, trượt theo thân côn vào, đấm thẳng mặt
 k(t=7.23,x=-490,H=150,l=.1,hd=-.1,hF=[-30,-120],hB=[80,0],w=-2.0,fF=[110,0],fB=[-130,0]),
 k(t=7.35,x=-452,H=132,l=.55,hF=[172,10],hB=[-110,20],w=.3,fF=[170,0],fB=[-180,0],face='shout'),
 k(t=7.47,x=-390,H=110,l=.7,hd=-.2,hF=[100,90],hB=[-90,20],w=1.0,fF=[140,0],fB=[-170,0]),
 k(t=7.60,x=-275,H=134,l=.35,hF=[90,50],hB=[-110,10],w=.6,fF=[130,0],fB=[-150,0]),
 k(t=7.645,hB=[174,-50]),
 k(t=7.70,x=-200,H=156,l=.62,hd=-.1,hF=[-90,30],hB=[177,-50],w=2.0,fF=[190,0],fB=[-205,0]),
 k(t=7.78,x=-180,H=152,l=.64,hB=[176,-44],fF=[190,0],fB=[-215,0]),
 k(t=7.94,x=-190,H=150,l=.3,hF=[-70,-20],hB=[50,10],w=2.4,fF=[130,0],fB=[-140,0],face='angry'),
 # dính côn vào sườn, gập đôi, lộn ngược ra sau về thế thấp
 k(t=8.12,x=-196,y=0,H=176,l=.1,hd=.2,hF=[60,10],hB=[60,20],w=1.0,fF=[90,0],fB=[-90,0],r=N,face='hurt'),
 k(t=8.22,x=-285,H=150,l=.75,hd=.5,hF=[130,40],hB=[120,50],w=.8,fF=[150,0],fB=[0,0],r=N),
 k(t=8.34,x=-372,y=14,H=124,l=.7,hd=.5,hF=[80,40],hB=[70,50],w=.8,fF=[120,40],fB=[70,30],r=N-1.2),
 k(t=8.46,x=-420,y=0,H=130,l=.8,hd=.6,hF=[50,50],hB=[50,60],w=.8,fF=[70,10],fB=[50,20],r=N-2.6),
 k(t=8.58,x=-470,y=0,H=160,l=.8,hd=.6,hF=[40,50],hB=[50,60],w=1.0,fF=[70,10],fB=[50,20],r=N-4.6),
 k(t=8.70,x=-508,y=0,H=84,l=.6,hd=-.1,hF=[-50,40],hB=[70,80],w=1.7,fF=[120,0],fB=[-90,0],r=0,face='grit'),
 dang_cuoi('b'),
)
# Đỏ bị quăng đập lưng: phải chống tay mới dậy nổi. Xanh không vội, cầm côn ngang hông bước tới ép.
THEM=.5
A=noi(*thay_doan(chen(A,6.7,THEM),6.6,7.55,di_chuyen('di',6.82,7.50,230,118,-1,1,0)+[k(t=7.56,g='tu',face='angry')]))
B=noi(*chen(B,6.7,THEM),*chong_day(6.76,.66,-322,-1,r=N))
giu(A);giu(B)
contacts=[
 k(t=1.62,by='b',s=66,to='weapon',freeze=2),
 k(t=1.86,by='a',s=-165,to='pelvis',short=46,power='heavy',freeze=4,zoom=.1,ang=0),
 k(t=2.99,by='b',s=60,to='weapon',power='heavy',freeze=3,brace=.05),
 k(t=3.28,by='b',s=66,to='weapon',freeze=1),
 k(t=3.50,by='b',s=72,to='kneeF',freeze=3,ang=3.14,slow=[.05,.5]),
 k(t=3.80,by='a',s=24,to='neck',short=42,low=40,power='heavy',freeze=4,zoom=.12,ang=0),
 k(t=7.35,by='b',s=64,to='weapon',freeze=2,brace=0),
 k(t=7.70,by='b',part='handB',to='neck',short=26,low=-40,power='heavy',freeze=3,kick=6,ang=0,slow=[.04,.5]),
 k(t=8.12,by='a',s=110,to='pelvis',short=30,power='heavy',freeze=4,zoom=.05,kick=9,ang=3.14,slow=[.05,.45]),
]
grips=[k(by='b',part='footF',to='weapon',s=150,t0=4.52,t1=4.86),k(by='b',part='handB',to='weapon',s=78,t0=5.30,t1=6.18)]
plants=[k(by='a',part='weapon',t0=4.31,t1=4.86,x=585)]
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.06,'a',sfx='slash',k=.8),c(.08,'b',sfx='dash'),c(.26,'a',sfx='slash',k=.8),c(.3,'a',dust=.7),c(.32,'b',dust=1),c(.74,'a',sfx='slash',k=.6),c(.84,'b',dust=.5),c(1.18,'b',sfx='dash'),c(1.22,'b',dust=.8),c(1.3,'a',sfx='slash',k=.8),c(1.94,'b',dust=.8),c(2.22,'a',sfx='slash',k=1.1),
 c(2.6,'b',sfx='jump'),c(2.66,'a',sfx='slash',k=1.1),c(2.7,'a',dust=.8),c(2.72,'b',slow=[.06,.5]),c(3.44,'b',sfx='slash',k=.7),c(3.50,'b',fx='bichLan'),c(3.80,'a',fx='kimQuang'),c(3.9,'b',dust=1),
 c(4.24,'a',sfx='slash',k=1.3),c(4.31,'a',land=1.5,fx='nutDat',stop=2),c(4.54,'b',sfx='punch',k=.8,ring='footF'),c(4.72,'b',sfx='slash',k=.8),c(4.92,'a',sfx='slash',k=.7),c(5.1,'b',dust=.6),
 c(5.2,'a',sfx='slash',k=.8),c(5.3,'b',sfx='catch',k=1.1,ring='handB'),c(5.44,'a',dust=.6),c(5.62,'b',dust=.6),c(5.98,'a',sfx='slash',k=.9),c(6.17,'b',slow=[.06,.5]),
 c(6.51,'b',land=1.6),c(6.52,'b',slow=[.05,.4]),c(6.58,'b',dust=.9),c(6.98,'a',dust=.6),c(7.3,'a',sfx='slash',k=.9),c(7.5,'b',sfx='dash'),c(8.06,'a',sfx='slash',k=1.2),c(8.2,'b',dust=1),c(8.46,'b',dust=.6)]
for q in contacts+cues: q.update(chen([q],6.7,THEM)[0])
BUOU_A,BUOU_B=[],[(1.62,4,0),(3.5,17,0),(7.35+THEM,-18,0),(7.7+THEM,-11,0)]
keo(A,BUOU_A,.16);keo(B,BUOU_B,.16)
tall=k(steady=True,side=540,min=.62,max=.9)
film=dict(title='PHÁ CỰ LY',subtitle='THIẾT CÔN ĐỊNH THẮNG',titleFor=1.0,duration=g(CUOI+THEM),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=0,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=650,y=1400,style='blade')],
 events=[],flow=dict(a=gian(A),b=gian(B),contacts=gian(contacts),cues=gian(cues),grips=gian(grips),plants=gian(plants),tall=tall,softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=1),k(t=1,lvl=2),k(t=5.5,lvl=3)],end=14))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
