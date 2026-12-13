# Phá Cự Ly, cảnh mở đầu: thẻ đấu Tinh Túc – Thiếu Lâm, rồi hai người ra thế riêng trong lúc đếm 3, 2, 1.
#   python -X utf8 films/soan/pha_cu_ly_0.py films/pha_cu_ly_0.json
# Học cách dựng của video mẫu: vệt quét → thẻ VS → hai nửa tách ra lộ sân → đếm ngược → vào đánh. Không chép hình.
# Cuối cảnh đúng dáng đầu của pha_cu_ly_1.
import json,sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from nhay import noi
from than import giu
from thu_vien import tai,phim
k=dict;N=6.283
CUOI=6.5
_P=phim('pha_cu_ly_1')['flow']
def dang_cuoi(n,**q): return dict(tai(_P[n],0),t=CUOI,**q)
A=noi(
 # Vi Đà lập chưởng: côn dựng thẳng, chưởng trái trước ngực
 k(t=0,x=-240,y=0,H=228,l=-.04,hd=0,hF=[70,30],hB=[96,-40],w=1.55,fF=[60,0],fB=[-60,0],f=1,r=0,face='angry'),
 k(t=3.1,x=-240,H=230,l=-.05,hF=[70,28],hB=[96,-44],w=1.55),
 k(t=3.55,x=-240,H=224,l=0,hF=[70,32],hB=[110,-56],w=1.55),
 # nhấc côn dộng xuống sàn, kim quang tỏa ra
 k(t=3.82,x=-236,H=236,l=-.08,hF=[70,-40],hB=[60,-110],w=1.56,fF=[70,60],fB=[-60,0]),
 k(t=3.96,x=-226,H=176,l=.12,hF=[84,56],hB=[118,-20],w=1.55,fF=[120,0],fB=[-120,0],face='shout'),
 k(t=4.34,x=-226,H=170,l=.14,hF=[84,60],hB=[124,-26],w=1.55,face='angry'),
 # vung côn một vòng trước ngực, hạ tấn chĩa thẳng
 k(t=4.62,x=-230,H=206,l=-.06,hF=[70,-30],hB=[20,10],w=.5,fF=[80,0],fB=[-110,0]),
 k(t=4.80,x=-226,H=214,l=-.1,hF=[40,-110],w=-1.6,fF=[70,0],fB=[-110,0]),
 k(t=4.98,x=-276,H=190,l=.05,hF=[60,-50],w=-4.2,fF=[110,0],fB=[-130,0]),
 k(t=5.16,x=-262,H=142,l=.34,hd=-.1,hF=[140,0],w=-6.35,fF=[165,0],fB=[-180,0],face='shout'),
 k(t=5.62,x=-264,H=136,l=.36,hF=[144,2],w=-6.3,fF=[165,0],fB=[-185,0],face='angry'),
 # bước vào trận, côn bắt đầu xoay
 k(t=5.92,x=-250,H=166,l=.12,hF=[60,-10],w=-7.6,fF=[110,0],fB=[-130,0]),
 k(t=6.2,x=-205,H=180,l=.12,hF=[40,-50],w=-10.4,fF=[-40,50],fB=[110,0]),
 dang_cuoi('a',w=-6.6-N),
)
B=noi(
 # Quỳ thấp, lưỡi đao quệt đất, khói độc bò quanh chân
 k(t=0,x=916,y=0,H=92,l=.5,hd=.35,hF=[70,90],hB=[-60,70],w=.5,fF=[120,0],fB=[-110,0],f=-1,r=0,face='grit'),
 k(t=3.1,x=916,H=90,l=.54,hd=.4,hF=[76,92],hB=[-64,70],w=.45),
 k(t=3.5,x=916,H=96,l=.5,hd=.2,hF=[30,100],hB=[-60,60],w=.5),
 # ngẩng đầu, kéo lê đao rồi vuốt độc dọc lưỡi
 k(t=3.86,x=912,H=120,l=.3,hd=-.25,hF=[-70,60],hB=[70,60],w=1.9,fF=[130,0],fB=[-120,0],face='angry'),
 k(t=4.16,x=908,H=172,l=.05,hd=-.1,hF=[60,-70],hB=[100,-60],w=.0,fF=[100,0],fB=[-110,0]),
 k(t=4.46,x=908,H=176,l=.0,hF=[20,-76],hB=[150,-66],w=.0),
 # hai nhát chém gió chéo, sà xuống thế rắn
 k(t=4.66,x=904,H=196,l=-.25,hF=[-30,-140],hB=[100,-20],w=-1.8,fF=[90,0],fB=[-110,0]),
 k(t=4.82,x=896,H=140,l=.5,hF=[130,60],hB=[-90,-30],w=.8,fF=[150,0],fB=[-150,0],face='shout'),
 k(t=4.96,x=896,H=150,l=.35,hF=[-40,70],hB=[40,-40],w=2.6),
 k(t=5.12,x=892,H=110,l=.72,hd=-.45,hF=[132,-40],hB=[-112,-70],w=-.5,fF=[165,0],fB=[-160,0],face='angry'),
 k(t=5.60,x=895,H=96,l=.8,hd=-.5,hF=[126,-30],hB=[-118,-80],w=-.4,fF=[160,0],fB=[-165,0]),
 # nén người rồi phóng đi
 k(t=5.88,x=906,H=88,l=.86,hd=-.5,hF=[-60,30],hB=[60,70],w=2.0,fF=[110,0],fB=[-150,0]),
 k(t=6.06,x=891,H=130,l=.9,hd=-.5,hF=[-90,10],hB=[90,10],w=2.4,fF=[130,60],fB=[-170,0],face='shout'),
 k(t=6.28,x=850,H=146,l=.8,hd=-.45,hF=[-60,30],hB=[60,20],w=2.2,fF=[-90,50],fB=[130,0],face='angry'),
 dang_cuoi('b'),
)
giu(A);giu(B)
def c(t,by,**q): return dict(t=t,by=by,**q)
cues=[c(.02,'a',sfx='slash',k=1.2),c(.62,'a',sfx='slam',k=1),c(.74,'a',sfx='clash',k=.9),c(2.75,'a',sfx='dash',k=1),
 c(2.5,'b',fx='docKhi'),c(3.2,'b',fx='docKhi'),c(3.5,'a',sfx='punch',k=.6),c(3.96,'a',fx='kimQuang',sfx='slam',k=1.1),c(3.97,'a',dust=1.2),
 c(4.30,'b',fx='tuDoc',sfx='charge',k=.6),c(4.46,'b',fx='bichLan'),c(4.6,'b',sfx='slash',k=.8),c(4.76,'b',sfx='slash',k=1),c(4.7,'a',sfx='slash',k=.8),c(5.1,'a',sfx='slash',k=1),c(5.16,'a',dust=.8),
 c(5.14,'b',fx='docKhi'),c(5.72,'a',sfx='slam',k=1),c(6.0,'b',sfx='dash'),c(6.02,'b',dust=1),c(6.1,'a',sfx='slash',k=.8)]
intro=k(card=[0,3.15],a=k(phai='THIẾU LÂM',chieu='PHỤC MA CÔN',chu='少林',size=112),b=k(phai='TINH TÚC',chieu='ĐỘC ĐAO',chu='星宿',size=136),
 count=[[3.45,'3'],[4.2,'2'],[4.95,'1']],go=[5.7,'CHIẾN!'])
film=dict(title='',titleFor=0,duration=CUOI,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[k(id='a',weapon='staff',color='#459dff',x=-240,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=916,y=1400,style='blade')],
 events=[],flow=dict(a=A,b=B,contacts=[],cues=cues,free=[k(by='a',t0=-1,t1=4.62)],intro=intro,sect=k(a='thieulam',b='tinhtuc'),
  tall=k(steady=True,side=540,min=.53,max=.9),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96)),music=dict(bpm=132,acts=[k(t=0,lvl=1)],end=12))
json.dump(film,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
