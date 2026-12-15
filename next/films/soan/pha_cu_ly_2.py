# Phá Cự Ly, giây 10–21.
# A (xanh) lực lưỡng, đòn nặng, luôn giữ B ngoài tầm dao: đạp chặn, lăn thoát, quật rộng, hất văng.
# B (đỏ) nhanh, có chiến thuật: giả đau, phóng ám khí mở đường, áp sát đâm và chém cổ, mạn sườn.
#   python -X utf8 films/soan/pha_cu_ly_2.py films/pha_cu_ly_2.json
# Nối từ cú va trên không ở cuối giây 0–10: A ở phải quay mặt trái, B ở trái quay mặt phải.
# Không có dáng thủ: dáng thoát của đòn này là lấy đà của đòn sau.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import bay,noi,keo,doi,the,chong_day,chen,tay_san,tu_the,di_chuyen,do_chay,thay_doan
from da import da
k=dict;N=6.283
# Pha ám khí và cú đấm chèn vào giữa: các mốc sau đó viết theo giờ cũ rồi dời đi.
DT=lambda t:.85+(.22 if t>5.3 else 0)+(.1 if t>5.6 else 0)
DX=lambda t:480+(60 if t>5.3 else 0)
# Luật đòn (người dùng chốt 13/12): đá duỗi hết chân, giữ một nhịp, thu gối về rồi mới hạ. Đấm, đâm vươn cả người.
# Đỡ bằng cả thân: chân sau chống xa, hai tay vươn ra hứng, rồi thụng người xuống nuốt lực.
A=noi(
 # rơi xuống lộn ngược ra sau
 bay('lonsau',-.12,.5,540,770,150,y0=560,r=0,sua={0:k(f=-1,w=.3,hF=[60,-40],face='grit'),.46:k(w=-1.0,hF=[40,20]),.9:k(w=-1.9,hF=[30,-60])}),
 k(t=.56,x=785,y=0,H=84,l=.5,hd=-.1,hF=[-40,20],hB=[80,70],w=-2.6,fF=[120,0],fB=[-110,0],r=-N),
 tu_the('thu_danh',.72,805,-6.3,face='angry'),
 k(t=.86,x=815,y=0,H=130,l=.25,hF=[60,10],w=-7.0,g='tu',fF=[110,0],fB=[-100,0]),
 # đỡ cú đá bật lên từ cú lăn
 k(t=1.02,x=855,H=150,l=.3,hF=[158,0],w=-7.8,fF=[120,0],fB=[-200,0],face='grit'),
 k(t=1.11,x=880,H=108,l=.12,hF=[58,20],w=-7.7,fF=[110,0],fB=[-170,0]),
 k(t=1.19,x=900,H=164,l=-.2,hd=-.2,hF=[60,-40],w=-7.6,fF=[110,0],fB=[-110,0]),
 # mượn lực xoay trọn người quét thấp
 k(t=1.28,x=925,H=120,l=.2,hF=[40,-40],w=-7.8,fF=[110,0],fB=[-110,0],f=-1),
 k(t=1.36,f=0,w=-7.85,fF=[40,0],fB=[-40,0]),k(t=1.44,x=930,H=120,l=.3,hF=[30,-60],w=-7.85,f=.9,fF=[50,0],fB=[-50,0]),k(t=1.52,f=0,w=-7.85,fF=[60,0],fB=[-50,0]),
 k(t=1.63,x=890,H=94,l=.78,hd=-.2,hF=[126,76],w=-5.8,f=-1,fF=[175,0],fB=[-165,0],face='shout'),
 k(t=1.77,x=905,H=150,l=.1,hF=[60,-70],w=-7.1,fF=[110,0],fB=[-120,0]),
 k(t=1.98,x=930,H=132,l=.05,hd=-.2,hF=[72,-124],w=-6.4,fF=[150,0],fB=[-185,0],face='grit'),
 k(t=2.05,x=940,H=84,l=.1,hF=[70,-60],w=-6.5,fF=[150,0],fB=[-150,0]),
 # bị đạp khuỵu, ngã ngửa trượt lưng, co gối chờ
 k(t=2.10,x=970,y=0,H=66,l=-.35,hF=[70,-50],w=-6.7,fF=[140,12],fB=[0,10],r=-N),
 k(t=2.22,x=1015,H=-8,l=-.1,hd=.3,hF=[60,10],hB=[40,60],w=-7.0,fF=[130,-60],fB=[80,-110],r=-N-1.3),
 k(t=2.34,x=1075,H=-24,l=.15,hd=.4,hF=[50,40],w=-7.3,fF=[92,-40],fB=[80,-30],r=-N-1.5,face='angry'),
 # đạp hai chân từ dưới đất
 k(t=2.41,x=1084,H=-4,l=.25,fF=[86,-34],fB=[74,-22],r=-N-1.5),
 k(t=2.46,x=1072,H=78,l=-.05,hd=.3,hF=[40,60],w=-7.4,fF=[176,-108],fB=[120,-172],r=-N-1.35,face='shout'),
 k(t=2.53,x=1066,H=92,l=-.2,fF=[196,-124],fB=[138,-192],r=-N-1.3),
 k(t=2.64,x=1118,y=0,H=-10,l=.35,hF=[40,20],w=-7.3,fF=[92,10],fB=[76,-6],r=-N-1.9),
 # (chống tay ngồi dậy được chèn ở cuối tệp) rồi giậm hai bước nặng, đạp chặn
 k(t=3.08,x=1000,H=186,l=.5,hd=-.1,hF=[10,74],hB=[90,10],w=-6.6,g='keo',face='angry',fF=[100,100],fB=[-120,0]),
 k(t=3.20,x=965,H=172,l=.58,hF=[-20,82],hB=[110,-20],w=-6.66,fF=[140,0],fB=[-110,90]),
 k(t=3.33,x=930,H=194,l=.5,hF=[14,76],hB=[-70,40],w=-6.6,fF=[-90,0],fB=[100,100]),
 k(t=3.46,x=895,H=176,l=.55,hF=[-24,80],hB=[104,-20],w=-6.8,fF=[-100,90],fB=[120,0]),
 k(t=3.58,x=868,y=0,H=136,l=.4,hF=[-60,50],hB=[60,0],w=-7.7,g='tu',fF=[-60,40],fB=[60,0]),
 [dict(q,x=round(745-168*u if (u:=(q['t']-3.64)/.5)<.6 else 850-343*u,1)) for q in bay('dap',3.64,4.14,745,507,233,y1=90,bo=(.62,.82),sua={0:k(hF=[40,-30],w=-7.1,face='shout',g='tu'),.56:k(H=206,l=-.15,hF=[10,20],w=-6.9,fF=[58,190],fB=[10,130]),.64:k(H=212,l=-.35,fF=[80,206],fB=[50,120]),.72:k(H=212,l=-.85,hd=.4,hF=[-60,10],hB=[-120,-20],w=-7.0,fF=[244,180],fB=[56,120]),.86:k(H=214,l=-.95,hd=.42,hF=[-70,0],fF=[250,184],fB=[40,110])})],   # bật từ xa để có đà, nửa sau giữ nguyên đường bay cho chân tới đích
 # mượn ngực B làm điểm tựa, lộn ra xa khỏi tầm dao
 bay('lonsau',4.07,4.66,555,790,150,y0=212,r=-N,sua={0:k(fF=[190,170],fB=[50,110],H=212,l=-.95),.1:k(fF=[84,140],fB=[56,130],H=196,l=-.8,r=-N-.2),.22:k(r=-N-1.05,hF=[0,-120],w=-7.2),.7:k(hF=[40,20],w=-6.8)}),
 k(t=4.71,x=815,y=0,H=96,l=.5,hF=[-60,20],w=-9.6,hB=[70,80],g='mot',fF=[120,0],fB=[-110,0],r=-2*N,face='grit'),
 # đã ở ngoài tầm: múa côn lùi thêm, chĩa côn chặn đường
 k(t=4.83,x=850,H=200,l=-.08,hF=[20,-80],hB=[90,-20],w=-10.9,fF=[80,0],fB=[-100,0]),
 k(t=4.92,x=885,H=176,l=.2,hF=[112,-6],w=-12.5,g='duoi',fF=[120,0],fB=[-130,0],face='angry'),
 k(t=5.12,x=905,H=196,l=.02,hF=[100,10],w=-12.6,fF=[90,0],fB=[-120,0]),
 # giật mình ngửa người gạt lưỡi thứ nhất, côn bị kéo lên cao, hở chân
 k(t=5.22,g='tu'),
 k(t=5.30,x=925,H=158,l=-.2,hd=-.25,hF=[152,-74],w=-13.9,fF=[140,0],fB=[-190,0],face='grit'),
 k(t=5.42,x=935,H=206,l=-.3,hF=[40,-130],w=-14.7,fF=[100,0],fB=[-110,0]),
 # dính lưỡi thứ hai vào gối, sụm xuống
 k(t=5.56,x=925,H=176,l=.1,hF=[70,-60],w=-14.4,fF=[110,0],fB=[-120,0],face='hurt'),
 k(t=5.68,x=895,H=118,l=.55,hd=.3,hF=[80,10],w=-14.1,fF=[60,0],fB=[-140,0]),
 k(t=6.29,x=1045,H=154,l=.28,hd=-.1,hF=[160,-36],w=-14.14,fF=[130,0],fB=[-205,0],face='grit'),
 k(t=6.38,x=1050,H=108,l=.15,hF=[62,10],w=-14.0,fF=[120,0],fB=[-180,0]),
 *doi(DT,DX,
 # gạt mũi đâm vào cổ, đỡ chém, dính đạp vào bụng
 k(t=5.0,x=410,H=152,l=.26,hF=[158,-16],w=-14.1,fF=[130,0],fB=[-200,0],face='grit'),
 k(t=5.10,x=435,H=106,l=.12,hF=[58,20],w=-13.9,fF=[120,0],fB=[-170,0]),
 k(t=5.22,x=482,H=160,l=.2,hF=[150,-70],w=-14.2,fF=[110,0],fB=[-190,0]),
 # (giờ thật) hai tay đẩy côn ra hứng cú đấm rồi thụng xuống
 k(t=5.30,x=500,H=116,l=.12,hF=[60,10],w=-13.9,fF=[110,0],fB=[-170,0]),
 k(t=5.34,x=470,H=150,l=.1,hF=[80,0],w=-13.8),
 k(t=5.44,x=478,y=0,H=222,l=.5,hd=.4,hF=[110,40],hB=[90,50],w=-13.2,fF=[80,0],fB=[-150,0],r=-2*N,face='hurt'),
 # lăn ngược ra sau theo lực đạp
 k(t=5.51,x=535,H=186,l=.8,hd=.5,hF=[130,50],hB=[120,60],w=-13.3,fF=[120,0],fB=[30,0],r=-2*N),
 k(t=5.59,x=600,H=128,l=.7,hd=.4,hF=[120,40],hB=[100,50],w=-13.5,fF=[140,0],fB=[40,0],r=-2*N),
 k(t=5.605,x=640,H=84,l=.4,hF=[70,20],hB=[50,60],w=-13.8,fF=[150,40],fB=[60,12],r=-2*N-.7),
 k(t=5.69,x=700,H=134,l=.8,hd=.6,hF=[40,50],hB=[40,60],w=-14.1,fF=[70,10],fB=[50,20],r=-2*N-2.6),
 k(t=5.80,x=765,H=170,l=.8,hd=.6,hF=[40,50],w=-14.1,fF=[70,10],fB=[50,20],r=-2*N-4.5),
 k(t=5.87,x=812,H=142,r=-2*N-5.5),
 k(t=5.92,x=835,H=92,l=.6,hF=[30,-40],hB=[60,70],w=-14.14,fF=[110,0],fB=[-90,0],r=-3*N,f=-1,face='angry'),
 # bật dậy thành vòng xoay, quật ngang
 k(t=6.0,f=0,w=-14.14,fF=[50,0],fB=[-40,0]),k(t=6.06,x=825,H=176,l=-.1,hF=[30,-90],w=-14.14,f=.9,fF=[50,0],fB=[-50,0]),k(t=6.12,f=0,w=-14.14,fF=[60,0],fB=[-50,0]),
 k(t=6.22,x=775,H=148,l=.55,hd=-.2,hF=[140,-30],w=-12.5,f=-1,fF=[175,0],fB=[-160,0],face='shout'),
 k(t=6.36,x=770,H=176,l=.1,hF=[60,60],w=-11.0,fF=[90,0],fB=[-110,0]),
 k(t=6.54,x=800,H=140,l=-.2,hF=[-40,-40],hB=[110,-30],w=-13.8,g='mot',fF=[110,0],fB=[-110,0]),
 k(t=6.74,x=850,H=180,l=.2,hF=[20,-60],hB=[104,-40],w=-17.0,fF=[80,0],fB=[-110,0]),
 k(t=6.92,x=885,H=130,l=.3,hF=[50,20],w=-19.4,g='tu',fF=[120,0],fB=[-110,0]),
 # đỡ cú đá xoay, bị nhấc lên khỏi đất
 k(t=7.1,x=965,y=0,H=152,l=.3,hF=[156,-40],w=-20.4,fF=[130,0],fB=[-205,0],face='grit'),
 k(t=7.20,x=990,y=0,H=98,l=.15,hF=[56,10],w=-20.2,fF=[130,0],fB=[-180,0]),
 bay('lui',7.23,7.37,1000,1075,46,sua={0:k(w=-20.1),.45:k(w=-19.5),.85:k(w=-19.1)}),
 k(t=7.39,x=1078,y=0,H=104,l=.35,hF=[-60,20],w=-18.95,fF=[120,0],fB=[-130,0]),
 # chọc đầu côn vào bụng
 k(t=7.46,x=1050,H=118,l=.62,hd=-.2,hF=[156,92],w=-18.5,fF=[190,0],fB=[-200,0],face='shout'),
 k(t=7.52,x=1035,H=114,l=.7,hF=[164,92],w=-18.5,fF=[195,0],fB=[-210,0]),
 k(t=7.62,x=1000,H=120,l=.4,hF=[60,40],w=-19.4,fF=[130,0],fB=[-130,0]),
 # phá thế: móc chân, hất côn từ dưới lên
 k(t=7.73,x=965,H=100,l=.78,hd=-.2,hF=[100,110],w=-18.1,fF=[165,0],fB=[-160,0]),
 k(t=7.85,x=850,H=124,l=.25,hF=[70,10],w=-20.0),
 k(t=7.90,x=820,H=116,l=.15,hF=[-30,50],w=-22.9,fF=[120,0],fB=[-130,0],face='angry'),
 k(t=8.03,x=765,H=178,l=.3,hd=-.25,hF=[138,-34],w=-25.5,fF=[150,0],fB=[-150,0],face='shout'),
 k(t=8.15,x=725,H=176,l=-.2,hd=-.2,hF=[80,-130],w=-26.9,fF=[145,0],fB=[-155,0]),
 # đuổi: chống sào bay theo
 k(t=8.28,x=630,H=168,l=.5,hF=[40,-20],w=-25.2,fF=[150,0],fB=[-140,0]),
 k(t=8.40,x=560,y=0,H=140,l=.45,hF=[100,10],w=-24.2,fF=[120,0],fB=[-100,0],face='angry'),
 k(t=8.50,x=520,y=0,H=104,l=.35,hF=[96,40],w=-23.9,fF=[90,0],fB=[-110,0]),
 bay('sao',8.56,9.14,492,-20,265,r=-3*N,sua={0:k(hF=[96,60],w=-23.75),.3:k(hF=[50,120],w=-23.4),.46:k(hF=[40,110],w=-23.2),.62:k(hF=[0,-120],w=-25.6),.82:k(hF=[10,-130],w=-27.0,face='shout')}),
 k(t=9.18,x=-35,y=0,H=76,l=.75,hd=-.1,hF=[130,40],w=-24.7,fF=[160,0],fB=[-150,0],r=-3*N),
 k(t=9.31,x=-85,y=0,H=150,l=.35,hF=[40,-70],w=-26.8,fF=[130,0],fB=[-130,0]),
 k(t=9.43,x=-140,y=0,H=120,l=.5,hF=[-50,30],w=-28.2,fF=[130,0],fB=[-120,0]),
 k(t=9.58,x=-260,H=150,l=.62,hF=[-70,30],w=-28.3,fF=[150,0],fB=[-150,0]),),
)
B=noi(
 # chúi đầu lao xuống, lăn vai
 k(t=0,x=70,y=590,H=206,l=.1,hd=-.1,hF=[80,-40],hB=[-70,-60],w=-.4,fF=[90,60],fB=[-90,120],f=1,r=0,face='angry'),
 k(t=.14,x=100,y=500,H=204,l=.35,hF=[110,-70],hB=[80,-90],w=-.6,fF=[10,10],fB=[-60,40],r=.7,face='shout'),
 k(t=.28,x=145,y=270,H=206,l=.2,hF=[40,-130],hB=[60,-130],w=-1.2,fF=[-10,0],fB=[-60,30],r=1.6),
 k(t=.39,x=195,y=75,H=120,l=.7,hd=.5,hF=[60,-60],hB=[80,-40],w=-1.0,fF=[60,10],fB=[10,-20],r=2.4,face='grit'),
 k(t=.46,x=235,y=0,H=108,l=.85,hd=.6,hF=[50,40],hB=[50,50],w=.4,fF=[70,10],fB=[50,20],r=3.2),
 k(t=.60,x=320,H=84,l=.85,hd=.6,w=.6,fF=[70,10],fB=[50,20],r=4.9),
 k(t=.72,x=362,H=74,l=.6,hd=-.2,hF=[-50,50],hB=[70,70],w=1.8,fF=[110,0],fB=[-60,0],r=N,face='angry'),
 # từ lăn bật lên đá
 k(t=.80,x=385,H=118,l=-0.35,hF=[20,20],hB=[-70,110],w=1.6,fF=[70,60],fB=[-10,0]),
 *da('cao',1.02,450,nen=.135,w=.8,face='shout'),
 k(t=1.33,x=520,y=0,H=96,l=.6,hd=-.2,hF=[-70,10],hB=[-90,30],w=2.4,fF=[60,0],fB=[-50,0],face='angry'),
 k(t=1.43,x=524,y=0,H=78,l=.7,hd=-.1,hF=[-100,0],hB=[-110,20],w=2.6,fF=[40,0],fB=[-40,0]),
 # nhún hai chân bật qua cú quét, vung chân bổ gót
 bay('dam',1.5,2.07,526,690,300,sua={0:k(H=176,l=.25,hF=[0,-60],hB=[-60,-50],w=.4),.1:k(H=224,l=-.05,hd=-.2,hF=[40,-130],hB=[-30,-130],w=-1.3,fF=[16,4],fB=[-14,4]),.46:k(hF=[70,40],w=1.0),
  .68:k(H=212,l=-.5,hd=.2,hF=[-40,-40],w=-.8,fF=[120,335],fB=[-40,40],face='shout'),.84:k(H=212,l=-.1,hF=[-70,-40],w=.3,fF=[240,186],fB=[-40,60]),.9:k(H=212,l=.15,fF=[150,40],fB=[-40,20])}),
 k(t=2.1,x=702,y=0,H=104,l=.4,hF=[-30,-30],hB=[70,40],w=-1.6,fF=[80,0],fB=[-70,0]),
 k(t=2.17,x=712,y=0,H=112,l=.75,hd=-.3,hF=[-90,-40],hB=[-100,20],w=-2.2,fF=[60,0],fB=[-90,0]),
 # dậm một chân chồm lên người đang nằm
 bay('vo',2.2,2.52,720,888,125,bo=(.16,.3,.58,.86),sua={0:k(w=-2.3,fF=[100,90]),.18:k(H=210,l=.5,hd=-.3,hF=[-50,-125],hB=[110,-10],w=-2.6,fF=[170,110],fB=[-190,70]),.36:k(H=204,l=.75,hd=-.4,hF=[0,-150],hB=[90,-60],w=-2.2,fF=[70,130],fB=[-210,130]),.54:k(H=202,l=1.05,hd=-.5,hF=[90,-120],hB=[100,-40],w=-1.0,fF=[-50,120],fB=[-190,170],face='shout'),.72:k(H=196,l=1.0,hd=-.35,hF=[165,30],hB=[60,20],w=.8,fF=[20,60],fB=[-150,130]),.86:k(H=190,l=.75,fF=[-10,40],fB=[-110,90])}),
 # dính hai chân đạp, văng vòng cầu thật cao
 bay('vang',2.47,3.34,872,240,490,y0=92,r=N,sua={0:k(w=.4,face='hurt'),.42:k(w=-1.4),.62:k(w=.2,face='angry'),.82:k(w=-.8)}),
 k(t=3.39,x=215,y=0,H=80,l=.6,hd=-.1,hF=[-60,30],hB=[70,90],w=2.2,fF=[140,9.5],fB=[-120,9.5],r=0,face='grit'),
 k(t=3.54,x=175,H=100,l=.5,hF=[-60,20],hB=[60,80],w=2.3,fF=[110,0],fB=[-110,0]),
 k(t=3.68,x=240,y=0,H=128,l=.45,hF=[-40,0],hB=[50,20],w=1.6,fF=[90,0],fB=[-70,0],face='angry'),
 # phóng lên cắm dao từ trên xuống, bị đạp chặn vào ngực trước khi dao tới
 bay('vo',3.72,4.2,258,403,104,y1=80,bo=(.16,.3,.58),sua={0:k(w=-1.6),.16:k(H=212,l=.35,hd=-.3,fF=[150,120],fB=[-180,50],hF=[-40,-120],hB=[100,-20]),.34:k(H=200,l=.6,hd=-.35,fF=[70,140],fB=[-90,170],hF=[-50,-130],hB=[90,-50],w=-2.2),.52:k(w=-1.2,H=202,l=.45,hd=-.3,fF=[92,120],fB=[-150,120],hF=[-10,-140],hB=[90,20],face='shout')}),
 bay('banhxe',4.0,4.5,343,-360,150,y0=154,r=0,sua={0:k(w=-.9,f=1,face='hurt'),.48:k(w=-.6),.92:k(w=.6)}),
 k(t=4.55,x=-385,y=0,H=74,l=.35,hd=.05,hF=[30,60],hB=[-90,100],w=1.4,fF=[160,9.5],fB=[-60,9.5],f=1,face='hurt'),
 # giả gục ôm ngực, tay sau lần ra hông rút phi đao
 k(t=4.68,x=-412,H=80,l=.6,hd=.45,hF=[60,60],hB=[-75,112],w=1.9,fF=[130,0],fB=[-110,0]),
 k(t=4.82,x=-418,H=92,l=.5,hd=.3,hF=[70,50],hB=[-84,116],w=1.9),
 # vung lên quá vai, nhấc chân trước, bước dài rồi quăng
 k(t=4.93,x=-415,H=136,l=-.05,hd=0,hF=[90,0],hB=[-140,0],w=.6,fF=[110,0],fB=[-90,0],face='angry'),
 k(t=5.03,x=-400,H=180,l=-.42,hd=-.1,hF=[115,-40],hB=[-96,-112],w=-.2,fF=[130,70],fB=[-70,0]),
 k(t=5.12,x=-345,H=150,l=.55,hd=-.1,hF=[-60,40],hB=[152,-40],w=1.2,fF=[170,0],fB=[-150,0],face='shout'),
 # lao theo lưỡi dao, quay lưng giấu tay rút lưỡi thứ hai, vung thấp
 k(t=5.21,x=-240,H=118,l=.75,hF=[-50,40],hB=[40,110],w=1.57,fF=[140,0],fB=[-150,0],face='angry'),
 k(t=5.27,f=0,w=1.57,H=140,l=.3,hB=[-30,110],fF=[60,0],fB=[-60,0]),
 k(t=5.32,x=-70,f=-.9,w=1.57,H=150,l=.1,hB=[-70,60],fF=[50,0],fB=[-60,0]),
 k(t=5.37,f=0,w=1.57,H=130,l=.2,hB=[-60,60],fF=[60,0],fB=[-50,0]),
 k(t=5.43,x=80,f=1,H=104,l=.55,hd=-.25,hF=[-90,-20],hB=[152,50],w=2.0,fF=[180,0],fB=[-150,0],face='shout'),
 k(t=5.56,x=240,H=140,l=.7,hF=[-70,10],hB=[60,30],w=1.2,fF=[150,0],fB=[-150,0],face='angry'),
 # (giờ thật) rút dao về, tung cú đấm thẳng vươn cả người, giữ rồi thu
 k(t=6.14,x=625,H=136,l=.1,hF=[70,50],hB=[-100,10],w=.9,fF=[110,0],fB=[-110,0]),
 k(t=6.235,hB=[172,-34]),
 k(t=6.29,x=668,H=150,l=.66,hd=-.1,hF=[-100,20],hB=[175,-34],w=1.8,fF=[195,0],fB=[-205,0],face='shout'),
 k(t=6.34,x=690,H=148,l=.72,hB=[175,-34],fF=[195,0],fB=[-215,0]),
 *doi(DT,DX,
 # dao đã vào tầm: đâm cổ, chém vòng, thúc gối, đạp
 k(t=4.88,x=-150,H=136,l=.5,hF=[-80,0],hB=[80,10],w=.2,fF=[150,0],fB=[-140,0],face='shout'),
 k(t=4.925,hB=[-120,40]),
 k(t=5.0,x=-58,H=158,l=.62,hF=[174,-40],hB=[-128,44],w=-.1,fF=[195,0],fB=[-205,0]),
 k(t=5.11,x=20,H=156,l=-.1,hF=[-60,-90],hB=[70,10],w=-2.2,fF=[110,0],fB=[-120,0]),
 k(t=5.15,hB=[-124,40]),
 k(t=5.22,x=78,H=158,l=.5,hF=[172,-44],hB=[-128,44],w=-.3,fF=[180,0],fB=[-190,0]),
 *da('thang',5.44,250,w=.8),
 k(t=5.79,x=375,H=136,l=.62,hF=[-70,20],hB=[60,20],w=2.2,fF=[150,0],fB=[-150,0],face='angry'),
 k(t=5.92,x=490,H=150,l=.55,hF=[-30,-60],hB=[60,20],w=-1.8),
 # ngửa người trượt gối dưới đường côn
 k(t=6.08,x=560,H=110,l=-.5,hd=.1,hF=[30,-60],hB=[-80,20],w=-1.4,fF=[150,0],fB=[10,0],face='grit'),
 k(t=6.22,x=600,y=0,H=80,l=-1.22,hd=.35,hF=[20,-70],hB=[-90,50],w=-1.0,fF=[180,0],fB=[40,0],r=0),
 # chống tay ra sau, búng chân lộn về
 k(t=6.33,x=575,y=0,H=130,l=-.7,hd=-.3,hF=[-30,-130],hB=[-40,-135],w=-1.4,fF=[120,60],fB=[40,4],r=-1.5),
 k(t=6.43,x=535,y=0,H=236,l=-.1,hd=-.2,hF=[-16,-136],hB=[16,-136],w=-1.5,fF=[80,50],fB=[-70,70],r=-2.8),
 k(t=6.51,x=505,y=10,H=236,l=0,hd=-.1,hF=[-16,-136],hB=[16,-136],w=-1.5,fF=[60,0],fB=[-60,60],r=-3.6),
 k(t=6.60,x=470,y=40,H=200,l=.2,hF=[10,-110],hB=[20,-110],w=-.6,fF=[70,60],fB=[10,100],r=-5.0),
 k(t=6.67,x=445,y=0,H=94,l=.6,hd=-.1,hF=[-60,20],hB=[70,90],w=1.2,fF=[110,0],fB=[-90,0],r=-N,face='angry'),
 k(t=6.76,x=450,y=0,H=128,l=.3,hF=[-50,20],hB=[50,10],w=1.57,fF=[90,0],fB=[-80,0],f=1),
 # dậm một chân xoay trọn vòng, đá vòng
 bay('goi',6.8,7.3,470,700,210,bo=(.58,.86),sua={0:k(hF=[30,-60],w=1.57),.2:k(f=0,w=1.57,l=.4,H=204,fF=[30,120],fB=[-60,20],hF=[-30,-60],hB=[70,-30]),.28:k(f=-.6,H=206,l=.05,fF=[70,150],fB=[-60,110],hF=[40,40],hB=[40,20],w=1.57),
  .45:k(f=.1,w=1.57,H=204,l=-.05,fF=[60,200],fB=[10,60],hF=[60,-40],hB=[-70,-60],face='shout'),.49:k(f=.95,H=210,l=-.3,fF=[78,222],fB=[4,50]),.6:k(f=1,w=1.2,H=212,l=-.85,hd=.4,hF=[-60,20],hB=[-120,-10],fF=[246,238],fB=[0,50]),.76:k(H=212,l=-.95,hd=.42,fF=[248,246],fB=[-10,40],hF=[-70,20],hB=[-130,0]),.88:k(H=204,l=.05,w=1.0,fF=[86,190],fB=[-30,20],hF=[-20,10],hB=[40,0])}),
 k(t=7.35,x=730,y=0,H=112,l=.3,hF=[0,20],hB=[60,20],w=.8,fF=[100,0],fB=[-90,0]),
 # bị chọc gập người
 k(t=7.46,x=672,H=168,l=.3,hd=.5,hF=[110,50],hB=[100,60],w=.9,fF=[60,0],fB=[-70,0],r=-N,face='hurt'),
 k(t=7.59,x=600,y=0,H=150,l=.35,hd=.2,hF=[60,60],hB=[70,40],w=1.2,fF=[110,0],fB=[-90,0]),
 k(t=7.73,x=505,y=0,H=186,l=.2,hF=[80,-30],hB=[-90,-60],w=.6,fF=[120,0],fB=[-110,0],r=-N),
 # mất chân, nằm ngang trên không rồi dính cú hất
 k(t=7.85,x=492,y=130,H=202,l=-.1,hd=-.3,hF=[90,-90],hB=[30,-120],w=.2,fF=[60,40],fB=[-60,80],r=-N-.7),
 bay('vang',8.03,9.08,478,-640,520,y0=250,r=-N-1.2,sua={0:k(w=.3,l=.5,r=-N-1.5),.1:k(r=-N-2.7,l=0),.2:k(r=-N-3.9,w=-.8,l=.05,hF=[120,-60],hB=[-100,-90],fF=[125,120],fB=[-80,20]),.42:k(w=-1.5,r=-N-6.5),.62:k(w=.1,r=-N-9.0,face='angry'),.82:k(w=-.6,r=-N-11.6),1:k(r=-3*N)}),
 k(t=9.13,x=-665,y=0,H=74,l=.5,hd=.05,hF=[-50,40],hB=[60,96],w=1.9,fF=[150,9.5],fB=[-120,9.5],r=-3*N,face='grit'),
 k(t=9.27,x=-750,y=0,H=112,l=.35,hF=[30,-30],hB=[-70,40],w=.4,fF=[130,0],fB=[-90,0]),
 k(t=9.40,x=-800,y=0,H=100,l=.6,hF=[-80,10],hB=[70,80],w=2.3,fF=[130,0],fB=[-120,0],face='angry'),
 k(t=9.58,x=-770,H=124,l=.66,hF=[-90,10],hB=[60,50],w=2.5,fF=[150,0],fB=[-160,0]),),
)
contacts=[
 k(t=1.02,by='b',part='footF',to='weapon',freeze=1),
 k(t=1.98,by='b',part='footF',to='weapon',power='heavy',freeze=2,ang=1.4,brace=.02),
 k(t=2.47,by='a',part='footF',to='pelvis',power='heavy',freeze=3,kick=10,slow=[.08,.4],ang=-2.2),
 k(t=4.0,by='a',part='footF',to='neck',power='heavy',freeze=3,kick=8,best=True,slow=[.05,.42],ang=3.14),
 *doi(DT,DX,
 k(t=5.0,by='b',s=62,to='weapon'),
 k(t=5.22,by='b',s=62,to='weapon'),
 k(t=5.44,by='b',part='footF',to='pelvis',short=38,power='heavy',freeze=2,kick=8,ang=0,slow=[.06,.5]),
 k(t=7.1,by='b',part='footF',to='weapon',power='heavy',freeze=2,kick=0,brace=.045,ang=0,slow=[.03,.6]),
 k(t=7.46,by='a',s=135,to='pelvis',freeze=2,ang=3.14),
 k(t=7.73,by='a',s=150,to='footF',freeze=2),
 k(t=8.03,by='a',s=135,to='pelvis',power='heavy',freeze=4,zoom=.08,ease=.25,kick=12,slow=[.04,.6],ang=-2.3)),
 k(t=6.29,by='b',part='handB',to='weapon',quiet=True,ang=0,slow=[.04,.42]),
]
contacts.sort(key=lambda c:c['t'])
throws=[k(by='b',hand='handB',draw=4.84,t=5.15,hit=5.32,to='weapon',s=60,result='deflect',slow=[.16,.45]),
 k(by='b',hand='handB',draw=5.26,t=5.46,hit=5.60,to='kneeF',result='cut',slow=[.12,.5])]
plants=[k(by='a',part='weapon',t0=8.44+DT(7),t1=8.70+DT(7),x=390+DX(7)),k(by='b',part='handB',t0=6.40+DT(7),t1=6.53+DT(7),x=505+DX(7)),k(by='b',part='handF',t0=6.40+DT(7),t1=6.53+DT(7),x=545+DX(7))]
# Độ dời B để chạm đúng chỗ: (giờ, ngang, cao)
BUOU=[(1.02,-38,0),(5.85,-41,0),(6.07,-10,0),(6.29,-42,0),(8.27,-63,0)]
keo(B,BUOU,.16);keo(A,[(4,23,0),(8.63,-8,0),(9.2,37,0)],.16)
for q in B:
    if q['t']<4 and 'r' in q: q['r']=round(q['r']+N,3)
    elif 4<=q['t']<=4.5 and 'r' in q: q['r']=round(q['r']+N,3)
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(4.82,'b',slow=[.13,.45]),c(.46,'b',land=.7),c(.56,'a',land=.9),c(.6,'b',dust=.6),c(.98,'b',sfx='slash',k=.6),c(1.14,'a',dust=.7),c(1.36,'b',sfx='jump'),c(1.36,'b',dust=.6),c(1.58,'a',sfx='slash',k=1.1),c(1.64,'a',dust=.8),
 c(1.86,'b',sfx='slash',k=.6),c(2.17,'a',land=1.1),c(2.22,'a',dust=.9),c(2.2,'b',sfx='jump'),c(2.2,'b',dust=.7),c(3.39,'b',land=1),c(3.46,'b',dust=.9),c(3.1,'a',sfx='dash'),c(3.64,'a',sfx='jump'),c(3.64,'a',dust=1),c(3.72,'b',sfx='jump'),
 c(4.55,'b',land=.9),c(4.6,'b',dust=1),c(4.61,'a',land=.8),c(3.2,'a',land=.5),c(5.16,'b',sfx='dash'),c(5.2,'b',dust=.9),c(5.45,'b',dust=.7),c(5.7,'a',land=.5),
 *doi(DT,0,c(5.18,'b',sfx='slash'),c(5.4,'b',sfx='slash',k=.5),c(5.62,'a',land=.8),c(5.7,'a',dust=.8),c(6.17,'a',sfx='slash',k=1.2),c(6.2,'b',dust=.8),
 c(6.67,'b',land=.6),c(6.8,'b',sfx='jump'),c(7.05,'b',sfx='slash',k=.6),c(7.32,'a',land=.6),c(7.42,'a',sfx='slash',k=.8),c(7.69,'a',sfx='slash',k=.9),c(7.99,'a',sfx='slash',k=1.2),c(8.44,'a',sfx='punch',k=.6),c(8.56,'a',sfx='jump'),c(8.56,'a',dust=1),c(8.45,'a',slow=[.15,.5]),c(6.4,'b',dust=.9),c(6.41,'b',slow=[.09,.55]),c(9.13,'b',land=1.3),c(9.17,'a',land=1.2,fx='nutDat',stop=2),c(9.2,'b',dust=1.1))]
# Té ngửa xong phải mất thì giờ mới dậy: thu chân, ngồi lên, chống tay sau đẩy hông, rồi mới bước. Đỏ đáp đất cũng gượng lâu hơn đúng chừng ấy.
THEM=.6
A=noi(*chen(A,2.7,THEM),*chong_day(2.80,.8,1046,-1,r=-N,vong=-1))
for q in A:   # đang nằm: côn rạp sát sàn trong một tay, không cắt ngang người và chừa chỗ cho hai chân đạp
    if 2.2<q['t']<2.7: q.update(tay_san(-N-q['r'],q['H'],q['l'],-50,16,vong=-1))
B=chen(B,3.45,THEM)
B=noi(*B,k(t=3.72,x=172,y=0,H=84,l=.66,hd=.3,hF=[112,40],hB=[60,88],w=.55,fF=[130,0],fB=[-120,0],face='hurt'),k(t=3.98,x=170,y=0,H=92,l=.6,hd=.05,hF=[104,46],hB=[50,80],w=.7,fF=[120,0],fB=[-116,0],face='grit'))
# Xanh chỉ làm động tác có việc: đứng dậy → nhìn Đỏ, hạ thấp → chạy lấy đà → đạp bay. Không múa côn lúc lùi, lùi trong thế thủ đánh.
A=thay_doan(A,3.61,4.20,[k(t=4.17,x=752,y=0,H=128,l=.5,hF=[40,-90],w=-7.3,g='chay',fF=[70,0],fB=[-60,0],face='angry')])
A=thay_doan(A,5.30,5.74,[k(t=5.31,x=815,y=0,H=96,l=.46,hF=[70,30],w=-6.5,fF=[120,0],fB=[-110,0],r=-2*N,face='grit',g='thu_danh'),tu_the('thu_danh',5.47,858,-6.3,H=150,face='angry'),tu_the('thu_danh',5.60,888,-6.3),tu_the('thu_danh',5.74,900,-6.3,H=170)])
A=thay_doan(A,8.28,8.72,di_chuyen('thu_danh',8.32,8.66,1338,1418,-1,1,next(q['w'] for q in reversed(A) if q['t']<8.28 and 'w' in q))+[k(t=8.72,g='tu')])
# Đỏ bay trên đầu: nâng côn ngang quá đỉnh đầu, tấn rộng, rồi hất thẳng lên. Không dựng côn, không xoay thừa vòng.
A=thay_doan(A,9.58,9.70,[k(t=9.62,x=next(q['x'] for q in A if abs(q['t']-9.62)<.02 and 'x' in q),y=0,H=142,l=.04,hd=-.35,hF=[90,-158],w=-6.54,g='do_cao',fF=[140,0],fB=[-140,0]),k(t=9.70,g='tu')])
# Đáp đất xong Xanh đứng giữ tầm, không đuổi theo. Đỏ phải tự lao vào quãng GAN2.
_w=next(q['w'] for q in reversed(A) if q['t']<10.99 and 'w' in q);A=[q for q in A if q['t']<10.99]+[tu_the('thu_danh',11.17,500,_w,face='angry'),tu_the('thu_danh',11.45,506,_w,H=188),tu_the('thu_danh',11.62,500,_w),tu_the('thu_danh',11.76,500,_w,hF=[70,-50],l=.02)]
A[-1]['w']=round(A[-1]['w']-.55,3)   # Đỏ sắp vào tầm: bắt đầu nâng côn lấy đà
B=[dict(q,x=round(q['x']+190,1)) if 'x' in q and q['t']>11.18 else q for q in chen(B,11.18,.45)]
_x=[q['x'] for q in B if 'x' in q and q['t']<=11.18][-1]
B=thay_doan(B,11.24,11.62,do_chay(11.26,11.60,_x+20,_x+185,2,2.3))
next(q for q in B if q['t']>11.62 and 'x' in q)['y']=0   # chạy xong thì chân chạm sàn
for q in contacts+throws+plants+cues: q.update(chen([q],2.95 if q.get('by')=='a' else 3.45,THEM)[0])
# Xanh giữ cự ly (người dùng chốt 14/12/2026): Đỏ lao tới thì Xanh lùi trong thế thủ, rồi chạy lấy đà hai bước mà đạp chặn.
# Quãng chèn DI phải tròn số khung. GAN: chỗ hai người gặp nhau dời về phía Xanh.
DI=1.2167;GAN=330
cues=[q for q in cues if not(q['by']=='a' and 3.6<q['t']<4.0)]
A=chen(A,3.62,DI);B=chen(B,3.99,DI)
for q in contacts+throws+plants+cues: q.update(chen([q],3.62 if q.get('by')=='a' else 4.0,DI)[0])
for L,t in ((A,5.3),(B,5.3)):
    for q in L:
        if 'x' in q and q['t']>t: q['x']=round(q['x']+GAN,1)
for q in plants:
    if 'x' in q and q['t0']>4.5: q['x']+=GAN
_w=next(q['w'] for q in reversed(A) if q['t']<3.62 and 'w' in q);_r=next(q['r'] for q in reversed(A) if q['t']<3.62 and 'r' in q)
A=thay_doan(A,3.70,5.34,[dict(q,r=_r) for q in di_chuyen('thu_danh',4.02,4.74,965,1326,-1,3,_w)+di_chuyen('chay',4.86,5.31,1322,1106,-1,2,_w)])
for q in A:
    if 5.30<q['t']<5.47: q['r']=_r
    if 5.43<q['t']<5.47: q.update(H=226,l=.42,fF=[84,96],fB=[-96,2]);q.pop('w',None);q.pop('hF',None)   # bật lên bằng chân sau, gối trước thúc
for q in B:   # đang đà lao thì chỉ nhún, không quỳ xuống
    if 5.30<q['t']<5.53 and 'H' in q: q['H']=max(q['H'],158);q['l']=.6
B=thay_doan(B,4.15,5.30,[k(t=4.18,x=186,y=0,H=150,l=.5,hd=-.3,hF=[-40,50],hB=[80,50],w=1.6,fF=[110,0],fB=[-110,0],face='angry')]+do_chay(4.36,5.24,215,490,3,2.3))
next(q for q in B if q['t']>5.30 and 'x' in q)['y']=0   # chạy xong thì chân chạm sàn
cues+=[c(4.24,'b',sfx='dash'),c(4.32,'b',dust=.8),c(4.84,'a',dust=.6)]
tall=k(steady=True,side=590,min=.53,max=.86,wide=[k(t0=4.5+THEM+DI,t1=5.7+THEM+DI,add=260)])
film=dict(title='',titleFor=0,duration=round(9.56+DT(9)+THEM+DI+.45,3),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=560,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=70,y=1400,style='blade')],
 events=[],flow=dict(a=A,b=B,contacts=contacts,cues=cues,throws=throws,plants=plants,tall=tall,softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=3)],end=15))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
