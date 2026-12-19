# La Hán Quyền tay không, dựng theo ảnh mẫu anh/ThieuLam/LaHanQuyen. Mỗi hàm trả một chiêu cho dao_dien.TranDau.nhip().
#   python -X utf8 films/soan/la_han_quyen.py films/la_han_quyen.json [--chi ten1,ten2]
# Trục: Xanh ở x=0 nhìn phải, Đỏ bên phải nhìn trái. Giờ từ 0. Cả hai đánh tay không (vũ khí 'quyen').
# Hiệu ứng huyền thuật nằm trong lớp `phep` (js/render/phep.js). Điểm chạm ghi tudo=True để đạo diễn không nắn lại thế đòn.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tuyet_chieu import a,C,c,xong
from nhay import D,PI2
from dang_quyen import DQ
from than import giu
from uyen import uyen
from da import da_dep,da_sau,da_xoay,da_y
from tay import lien_tay
# Mọi dáng lấy từ dang_quyen.DQ, đo trên ảnh mẫu. A(t,x,'tên',...) là mốc của Xanh, B(...) của Đỏ.
def A(t,x,ten,**q): return a(t,x,DQ[ten],dang=ten,**q)
LAY={'ma','cung','nap','ho','ho_tay','ma_kep','chap_ma','co_goi','chan_vong','chuong_thu'}        # dáng lấy đà và dáng thủ
def gian(m,ra=50,lui=70,nghi=90):
    """Giãn cự ly theo ảnh mẫu: Đỏ đứng xa thêm `ra` để tay chân vừa tới người; lúc lấy đà Xanh lùi thêm `lui`; đầu chiêu Đỏ đứng xa thêm `nghi` nữa."""
    cham=[q['t'] for q in m['contacts']];cuoi=max(cham)
    for q in m['b']:
        if 'x' in q:q['x']=round(q['x']+ra+nghi*max(0,1-q['t']/max(.15,min(cham)-.06)),1)
    for q in m['a']:
        if 'x' in q and q.get('dang') in LAY and q['t']<cuoi and min(abs(q['t']-c) for c in cham)>.07:q['x']=round(q['x']-lui,1)
    return m
def cu_ly(m,muon):
    """Đổi cự ly lúc chạm: muon = {giờ chạm: px}. Người đánh bước vào hay dừng xa hơn, thế chân và thân do uyen.the_dam lo."""
    for t,d in muon.items():
        c=min(m['contacts'],key=lambda c:abs(c['t']-t));me,o=(m['a'],m['b']) if c['by']=='a' else (m['b'],m['a'])
        i=min((i for i in range(len(me)) if 'x' in me[i]),key=lambda i:abs(me[i]['t']-c['t']));P=[q for q in o if 'x' in q];xo=next((p['x']+(q['x']-p['x'])*(c['t']-p['t'])/max(1e-6,q['t']-p['t']) for p,q in zip(P,P[1:]) if p['t']<=c['t']<=q['t']),P[-1]['x'])
        dx=xo+(d if me[i]['x']>xo else -d)-me[i]['x'];g=me[i]['dang']
        for q in me[i:]:
            if 'x' not in q:continue
            if q['dang']!=g or q['t']-c['t']>.4:break
            q['x']=round(q['x']+dx,1)
    return m
B=A
def HAI(t,toi=(174,-30)):
    """Đòn tay sau chen ngay trước cú đấm tay trước (chạm ở giờ t). Chỉ ghi tay, thân và chân giữ nguyên dáng đang có. Trừ sẵn 0,045 giây trễ của tay sau."""
    return [D(t=round(t+d-.045,3),hB=list(h)) for d,h in ((-.12,(10,-10)),(0,toi),(.04,toi),(.14,(-40,70)))]
P=lambda loai,by,t0,t1,**q:D(loai=loai,by=by,t0=t0,t1=t1,**q)
def van(t0,t1,x0,x1,cao,nam=.5,dau='nga',**q):
    """Đỏ bay chữ V như ảnh: bật khỏi đất, ngửa người, tay chân xòe về trước, đập lưng, trượt, chống khuỷu rồi quỳ dậy."""
    X=lambda u:round(x0+(x1-x0)*u,1);t=lambda u:round(t0+(t1-t0)*u,3);d=1 if x1>x0 else -1;h=lambda u:round(cao*(1-(2*u-.95)**2)+30*(1-u),1)
    L=[B(t0,x0,dau,**q),B(t(.14),X(.16),'bay_v',y=h(.14),l=-.34,hF=[150,10],hB=[140,44]),B(t(.34),X(.4),'bay_v',y=h(.34),l=-1.02,hd=-.35,hF=[158,-74],hB=[104,96],fF=[196,150],fB=[120,44]),B(t(.56),X(.62),'bay_v',y=h(.56),l=-.92,hF=[70,-158],hB=[-30,-160],fF=[150,130],fB=[210,190]),
       B(t(.82),X(.85),'bay_v',y=round(h(.8)*.45,1),l=-1.15,H=170,fF=[236,196],fB=[190,120]),B(t1,x1,'nam'),B(t1+.07,x1+d*26,'nam',y=26,hF=[40,-120],hB=[90,-90]),B(t1+.16,x1+d*56,'nam')]
    return L+[B(t1+nam,x1+d*70,'nam'),B(t1+nam+.2,x1+d*70,'chong_tay'),B(t1+nam+.42,x1+d*64,'day'),B(t1+nam+.66,x1+d*56,'thu')]
def roi(t,k=1.5): return c(t,'b',land=k,dust=k,sfx='slam',k=.8)

def da_ho():
    """Thức 4, La Hán Đả Hổ: bắt chéo tay chặn cước, móc tay sau vào bụng, phục thấp có hổ hiện, đấm móc lên cằm hất Đỏ bay."""
    T=1.62
    return cu_ly(gian(xong('lh_da_ho',
     [A(0,0,'ma'),A(.2,0,'ma'),A(.3,0,'cheo'),A(.4,-14,'cheo'),A(.52,10,'nap'),A(.64,76,'moc_bung'),A(.69,78,'moc_bung')]+lien_tay([(.86,100,'F','moc')],vao=.1,lui=20)+[A(1.08,10,'ho_tay'),A(1.22,6,'ho_tay')]+lien_tay([(1.42,84,'B','moc')],vao=.1,lui=34,stt=1)+[A(T,118,'moc_cam'),A(T+.14,124,'moc_cam',H=176,hF=[120,-132]),A(T+.36,122,'theo_cam'),A(T+.62,116,'gio'),A(T+1.5,116,'gio')],
     [B(0,330,'thu'),B(.18,300,'thu_da',H=230,fF=[110,170]),B(.31,276,'da_truoc'),B(.4,282,'da_truoc'),B(.52,308,'thu_da'),B(.64,322,'thu'),B(.72,330,'gap'),B(.86,350,'gap_sau'),B(1.4,338,'thu',l=.3),B(1.5,346,'gap'),B(T-.02,344,'gap')]+
     van(T,T+.7,344,740,300,dau='nhac',H=236,fF=[30,0],fB=[-20,0]),
     [C(.31,'b','handF',part='footF',freeze=3,quiet=True,ang=3.14),C(1.42,'a','pelvis',part='handB',short=40,low=-40,freeze=3,ang=0,kick=8,tudo=True),C(.64,'a','pelvis',part='handB',short=40,low=-36,freeze=4,ang=0,kick=16,tudo=True),C(.86,'a','pelvis',part='handF',short=40,low=-50,freeze=3,ang=0,kick=12,tudo=True),C(T,'a','neck',part='handF',short=40,low=-40,power='heavy',freeze=4,ang=-1.35,kick=30,tudo=True,zoom=.06)],
     [c(.22,'b',sfx='vut',k=.8),c(.58,'a',sfx='vut',k=.8),c(.8,'a',sfx='vut',k=.8),c(1.1,'a',dust=1),c(1.36,'a',sfx='vut',k=.9),c(1.55,'a',sfx='vut',k=1.2),c(T,'a',dust=1.2,slow=[.1,.35]),roi(T+.7)],
     phep=[P('tran','a',.02,.5,k=.9),P('khi','a',.02,.3,part='handF',k=.9),P('no','a',.31,.5,part='footF',k=.5,vong=False),P('khi','a',.46,.9,part='handB',k=1.1),P('no','a',.64,.9,part='pelvis',k=.8),P('khi','a',.74,.98,part='handF',k=1),P('no','a',.86,1.16,part='pelvis',k=.8),
           P('tran','a',.86,2.3),P('ho','a',.92,T+.16,kieu='hien',sfx='ho_gam'),P('khi','a',.94,T+.5,part='handF',k=1.3),P('an','a',.94,1.5,n=7),P('khi','a',1.24,1.54,part='handB',k=1.2),P('no','a',1.42,1.64,part='pelvis',k=.8,vong=False),P('no','a',T,T+.5,part='neck',k=1.35),P('song','a',T+.04,T+.5,part='neck',ang=-1.1),P('tran','a',T+.82,T+1.5)])),{.64:252,.86:268,1.42:272,T:228})
def thoai():
    """Thức 5, La Hán Thoái: đá vòng vào bụng, xoay lưng ngoái đầu đá chữ Y vào mặt, vận hổ rồi xoay 180 độ đạp gót hất Đỏ bay."""
    T=2.34
    return gian(xong('lh_thoai',
     [A(0,0,'cung')]+da_dep('bung',.42,70)+da_y(1.24,170)+[A(1.78,168,'ho')]+da_xoay(T,268)+[A(T+.84,310,'chuong_thu'),A(T+1.5,310,'chuong_thu')],
     [B(0,330,'thu'),B(.2,320,'thu'),B(.4,326,'thu'),B(.48,342,'gap'),B(.64,380,'gap',H=196),B(1.0,410,'thu'),B(1.22,432,'thu'),B(1.3,444,'nga_nhe'),B(1.46,482,'nga'),B(1.7,512,'nga_thu'),B(1.95,520,'thu'),B(T-.02,512,'thu')]+van(T,T+.74,512,990,260),
     [C(.42,'a','pelvis',part='footF',short=26,low=-46,freeze=3,ang=0,kick=14,tudo=True),C(1.24,'a','neck',part='footB',short=34,low=-52,freeze=5,ang=-.2,kick=20,tudo=True,zoom=.04),C(T,'a','neck',part='footB',short=30,low=34,power='heavy',freeze=5,ang=0,kick=32,tudo=True,zoom=.06)],
     [c(.34,'a',sfx='vut',k=.9),c(1.16,'a',sfx='vut',k=1.2),c(T-.2,'a',sfx='vut',k=.9,dust=1),c(T-.05,'a',sfx='vut',k=1.4),c(T,'a',slow=[.12,.35]),roi(T+.74,1.7)],
     phep=[P('tran','a',.04,.5,k=.8),P('khi','a',.2,.62,part='footF',k=1.1),P('no','a',.42,.76,part='pelvis',k=.75),P('khi','a',1.04,1.5,part='footB',k=1.4),P('no','a',1.24,1.66,part='neck',k=1),
           P('tran','a',1.66,2.52),P('ho','a',1.7,T+.16,kieu='hien',sfx='ho_gam'),P('an','a',1.7,2.16,n=7),P('khi','a',1.92,T+.4,part='footB',k=1.6),P('no','a',T,T+.5,part='neck',k=1.35),P('song','a',T+.04,T+.55,part='neck',ang=0,k=1.2),P('tran','a',T+.74,T+1.5),P('khi','a',T+.74,T+1.4,part='handF',k=.9)]),lui=20)
def dao_chung():
    """Thức 7, La Hán Đảo Chung: ngả né quyền, thúc chỏ vào ngực, hạ tấn có chuông khí và hổ, húc vai hất Đỏ đi."""
    T=1.66
    return gian(xong('lh_dao_chung',
     [A(0,0,'cung'),A(.2,-10,'ngua_ne'),A(.36,-14,'ngua_ne',hF=[110,90]),A(.5,40,'nap'),A(.64,140,'cho'),A(.7,142,'cho')]+lien_tay([(.88,176,'B','cheo')],vao=.11,lui=24)+[A(1.1,40,'ma_kep'),A(1.48,36,'ma_kep'),A(T,200,'huc'),A(T+.2,212,'huc'),A(T+.6,200,'xoe'),A(T+1.4,200,'xoe')],
     [B(0,330,'thu'),B(.16,310,'thu',hF=[60,30]),B(.27,250,'dam'),*HAI(.16),B(.4,256,'dam'),B(.54,296,'thu'),B(.63,300,'thu'),B(.72,318,'nga_nhe'),B(.86,344,'nga_nhe',l=-.14,fF=[90,0],fB=[-70,0]),B(.95,366,'nga_nhe'),B(1.16,390,'thu'),B(T-.02,386,'thu')]+van(T,T+.72,386,850,250),
     [C(.33,'a','handF',part='handB',freeze=2,quiet=True,ang=.4),C(.64,'a','neck',part='elbowF',low=104,freeze=4,ang=0,kick=16,tudo=True),C(.88,'a','neck',part='handB',short=40,low=-36,freeze=3,ang=0,kick=14,tudo=True),C(T,'a','neck',part='shoulderF',low=96,power='heavy',freeze=4,ang=0,kick=30,tudo=True,zoom=.06)],
     [c(.22,'b',sfx='vut',k=1),c(.58,'a',sfx='vut',k=.8),c(1.04,'a',fx='kimChung',dust=1.2),c(T-.07,'a',sfx='vut',k=1.3),c(T,'a',dust=1.4,slow=[.1,.35]),roi(T+.72,1.7)],
     phep=[P('tran','a',.02,.44,k=.9),P('khi','a',.4,.84,part='handF',k=1),P('no','a',.64,.9,part='neck',k=.8),P('khi','a',.72,1.0,part='handB',k=1.1),P('no','a',.88,1.2,part='neck',k=.9),P('tran','a',.96,1.9,k=1.1),P('ho','a',1.02,T+.15,kieu='hien',sfx='ho_gam'),P('an','a',1.02,1.54,n=6),P('khi','a',1.02,T+.2,part='than',k=1.1),P('no','a',T,T+.5,part='neck',k=1.35),P('song','a',T+.04,T+.55,part='neck',ang=0,k=1.2),P('tran','a',T+.6,T+1.4)]),ra=24)
def lien_hoan():
    """Thức 8, La Hán Liên Hoàn: đấm mặt, đấm bụng, tay trước thọc mặt, tay sau xốc cằm, chân sau đạp bụng, rồi vung rộng tay trái móc vào má làm Đỏ xoay một vòng trên không."""
    T=2.4;y=lambda u:round(210*(1-(2*u-1)**2),1);v=D(r=-round(PI2,3))
    return cu_ly(gian(xong('lh_lien_hoan',
     [A(0,0,'ma'),A(.16,10,'ma'),A(.25,70,'dam_mat'),A(.36,74,'dam_mat'),A(.46,84,'nap'),A(.58,120,'dam_bung'),A(.63,122,'dam_bung')]+lien_tay([(.8,150,'F','thang'),(1.0,186,'B','xoc')],vao=.1,lui=22)+da_sau(1.36,236)+[A(1.74,180,'ho'),A(2.0,176,'ho')]+lien_tay([(2.2,262,'F','thang')],vao=.1,lui=40,stt=2)+[A(T,290,'moc_ma'),A(T+.12,296,'moc_ma',hB=[150,40]),A(T+.36,290,'dam_mat'),A(T+.7,280,'nghi'),A(T+1.4,280,'nghi')],
     [B(0,310,'thu'),B(.24,308,'thu'),B(.32,322,'nga_nhe'),B(.46,344,'nga'),B(.57,352,'thu'),B(.66,362,'gap'),B(.78,374,'thu',l=.3),B(.86,388,'nga_nhe',fF=[96,0],fB=[-70,0]),B(.98,402,'thu'),B(1.07,414,'nga_nhe',H=242,hd=-.5),B(1.2,434,'nga_nhe',l=-.16,fF=[90,0],fB=[-70,0]),B(1.34,444,'thu'),
      B(1.43,462,'gap'),B(1.6,512,'gap_sau'),B(1.95,524,'gap_sau'),B(2.16,518,'thu'),B(2.27,528,'nga_nhe'),B(T-.02,524,'thu',hd=.1),B(T,524,'nga_nhe',r=0),
      B(T+.1,560,'bay_v',y=y(.2),l=-.5,r=-.6),B(T+.24,620,'lon',y=y(.45),r=-2.2,l=-.6),B(T+.38,700,'lon',y=y(.7),r=-4.2,l=-.3),B(T+.52,780,'bay_v',y=y(.93),r=-5.9,l=-.5),B(T+.6,810,'nam',**v),B(T+.74,840,'nam',**v),B(T+1.1,846,'nam',**v),B(T+1.3,846,'chong_tay',**v),B(T+1.5,840,'day',**v),B(T+1.7,834,'thu',**v)],
     [C(.25,'a','neck',part='handF',short=40,low=-40,freeze=2,ang=0,tudo=True),C(.58,'a','pelvis',part='handB',short=40,low=-40,freeze=3,ang=0,kick=14,tudo=True),C(.8,'a','neck',part='handF',short=40,low=-40,freeze=2,ang=0,kick=10,tudo=True),
      C(1.0,'a','neck',part='handB',short=34,low=-30,freeze=3,ang=-1.2,kick=14,tudo=True),C(1.36,'a','pelvis',part='footB',short=30,low=-40,freeze=4,ang=0,kick=20,tudo=True),
      C(2.2,'a','neck',part='handF',short=40,low=-40,freeze=2,ang=0,kick=8,tudo=True),
      C(T,'a','neck',part='handB',short=40,low=-40,power='heavy',freeze=4,ang=-.3,kick=30,tudo=True,zoom=.06)],
     [c(.2,'a',sfx='vut',k=.7),c(.53,'a',sfx='vut',k=.8),c(.75,'a',sfx='vut',k=.7),c(.95,'a',sfx='vut',k=.8),c(1.28,'a',sfx='vut',k=1,dust=.8),c(2.14,'a',sfx='vut',k=.8),c(T-.06,'a',sfx='vut',k=1.3),c(T,'a',slow=[.1,.35]),roi(T+.6,1.5)],
     phep=[P('tran','a',.02,.5,k=.9),P('khi','a',.04,.96,part='handF',k=1),P('khi','a',.38,1.14,part='handB',k=1.1),P('no','a',.25,.5,part='neck',k=.65,vong=False),P('no','a',.58,.84,part='pelvis',k=.8,vong=False),P('no','a',.8,1.02,part='neck',k=.6,vong=False),P('no','a',1.0,1.28,part='neck',k=.75,vong=False,ang=-1.2),P('khi','a',1.14,1.56,part='footB',k=1.2),P('no','a',1.36,1.78,part='pelvis',k=1),P('song','a',1.38,1.74,part='pelvis',ang=0,k=.8),
           P('tran','a',1.66,2.66),P('ho','a',1.7,T+.2,kieu='hien',sfx='ho_gam'),P('an','a',1.7,2.2,n=7),P('khi','a',1.7,T+.4,part='handB',k=1.6),P('khi','a',2.0,2.3,part='handF',k=1.1),P('no','a',2.2,2.42,part='neck',k=.7,vong=False),P('no','a',T,T+.5,part='neck',k=1.3),P('song','a',T+.04,T+.5,part='neck',ang=-.4),P('tran','a',T+.7,T+1.4,k=.8)])),{.25:316,.58:250,.8:310,1.0:262,1.36:312,2.2:312,T:290})
def kim_than():
    """Thức 10, Kim Thân: chắp tay dựng khiên ấn cho quyền Đỏ dội lại, chộp nắm tay vặn quỵ, tung chưởng có hổ đánh Đỏ văng xa."""
    T=2.28
    return cu_ly(gian(xong('lh_kim_than',
     [A(0,0,'chap_ma'),A(.66,0,'chap_ma'),A(.84,0,'cung',hF=[178,-30]),A(1.0,10,'bat_tay'),A(1.12,12,'bat_tay'),A(1.3,6,'van_tay'),D(t=1.31,hB=[-70,36]),D(t=1.375,hB=[168,30]),D(t=1.42,hB=[170,34]),D(t=1.5,hB=[40,-40]),A(1.53,4,'van_tay',hB=[30,-30]),A(1.68,-20,'ho'),A(1.88,-24,'ho')]+lien_tay([(2.08,50,'B','cheo')],vao=.1,lui=40)+[A(T,90,'chuong'),A(T+.24,96,'chuong'),A(T+.7,80,'chap_ma'),A(T+1.5,80,'chap_ma')],
     [B(0,400,'thu'),B(.3,350,'thu',hF=[60,20]),B(.41,290,'dam'),*HAI(.28),B(.5,330,'nga_thu'),B(.64,362,'nga_thu'),B(.84,360,'thu'),B(1.0,300,'dam',hF=[174,-30]),B(1.12,300,'dam',hF=[170,-20]),B(1.3,300,'quy'),B(1.54,306,'quy'),B(1.8,330,'day'),B(2.0,334,'thu'),B(2.15,346,'nga_nhe'),B(T-.02,350,'thu')]+van(T,T+.8,352,920,270,nam=.8),
     [C(1.42,'a','neck',part='handB',short=36,low=-34,freeze=3,ang=.3,kick=12,tudo=True),C(2.08,'a','neck',part='handB',short=40,low=-40,freeze=3,ang=0,kick=10,tudo=True),C(T,'a','neck',part='handF',short=40,low=60,power='heavy',freeze=4,ang=0,kick=34,tudo=True,zoom=.06)],
     [c(.36,'b',sfx='vut',k=1),c(.41,'a',sfx='chuongchua',k=1,stop=3,dust=.8),c(.94,'b',sfx='vut',k=.9),c(1.04,'a',sfx='catch',k=1),c(1.3,'b',land=.8),c(2.02,'a',sfx='vut',k=.9),c(T-.07,'a',sfx='vut',k=1.3),c(T,'a',dust=1.4,slow=[.1,.35]),roi(T+.8,1.8)],
     grips=[D(by='a',part='handF',to='handF',t0=1.02,t1=1.54)],
     phep=[P('tran','a',.02,.9),P('khi','a',.02,.8,part='than',k=1),P('an','a',.04,.8,n=6),P('rao','a',.2,.74,k=1),P('khi','a',.86,1.56,part='handF',k=1.1),P('khi','a',1.24,1.52,part='handB',k=1.1),P('no','a',1.42,1.68,part='neck',k=.75,vong=False),P('tran','a',1.6,T+.6,k=1.1),P('ho','a',1.64,T+.2,kieu='hien',sfx='ho_gam'),P('an','a',1.64,2.14,n=8),P('khi','a',1.64,T+.3,part='handF',k=1.6),
           P('khi','a',1.84,2.18,part='handB',k=1.2),P('no','a',2.08,2.3,part='neck',k=.8,vong=False),P('no','a',T,T+.5,part='neck',k=1.5),P('song','a',T+.04,T+.6,part='neck',ang=0,k=1.35),P('tran','a',T+.7,T+1.5),P('khi','a',T+.8,T+1.5,part='than',k=.8)]),nghi=60),{2.08:290,T:314})
def diep_anh():
    """Thức 11, Diệp Ảnh Công: lướt để lại tàn ảnh, Đỏ đánh trúng bóng, hiện sau lưng vỗ chưởng, nhảy vồ cùng hổ."""
    T=1.98
    return cu_ly(xong('lh_diep_anh',
     [A(0,0,'cung',z=0),A(.16,60,'chay',z=0),A(.3,240,'chay',z=150,fF=[-60,30],fB=[90,0]),A(.46,560,'chay',z=90),A(.58,640,'nap',f=-1,z=0),A(.76,560,'chuong_lung',f=-1),A(.81,556,'chuong_lung',f=-1)]+lien_tay([(.97,500,'B','song')],vao=.1,lui=24,f=-1)+[A(1.28,566,'ho',f=-1),A(1.54,560,'ho',f=-1),
      A(1.7,500,'vot',y=150,f=-1),A(1.84,430,'vo_ho',y=170,f=-1,hF=[50,-140],hB=[-30,-120]),D(t=T-.045,hB=[168,24]),A(T,372,'vo_ho',y=110,f=-1,l=.58,hB=[168,24]),A(T+.12,340,'vo_ho',y=60,f=-1,hB=[160,50]),A(T+.26,320,'ho_tay',f=-1),A(T+.5,320,'cung',f=-1),A(T+.76,320,'chap',f=-1),A(T+1.5,320,'chap',f=-1)],
     [B(0,360,'thu'),B(.24,350,'thu',hF=[60,30]),B(.37,310,'dam'),*HAI(.26),B(.54,306,'dam'),B(.72,320,'thu',hd=.4),B(.75,318,'thu'),B(.82,296,'quay_lung'),B(.95,254,'quay_lung'),B(1.14,190,'quay_lung'),B(1.34,160,'thu_da',f=0),B(1.48,150,'nga_nhe',f=1),B(1.7,146,'thu',f=1),B(T-.02,146,'thu',f=1)]+van(T,T+.72,144,-300,230),
     [C(.76,'a','neck',part='handF',short=40,low=50,freeze=4,ang=3.14,kick=16,tudo=True,guc=True),C(.97,'a','neck',part='handB',short=40,low=50,freeze=3,ang=3.14,kick=18,tudo=True,guc=True),C(T,'a','pelvis',part='handB',short=36,low=-60,freeze=1,quiet=True,ang=3.14,tudo=True),C(T,'a','neck',part='handF',short=40,low=40,power='heavy',freeze=4,ang=3.14,kick=30,tudo=True,zoom=.06)],
     [c(.14,'a',sfx='dash',k=1,dust=1),c(.33,'b',sfx='vut',k=1),c(.7,'a',sfx='vut',k=.9),c(.9,'a',sfx='vut',k=.9),c(1.6,'a',sfx='jump',dust=1.2),c(T-.06,'a',sfx='vut',k=1.2),c(T,'a',slow=[.1,.35]),c(T+.26,'a',land=.9),roi(T+.72,1.7)],
     phep=[P('tran','a',.02,.4,k=.9),P('anh','a',.1,.8,n=5,cach=4),P('khi','a',.54,1.0,part='handF',k=1.1),P('no','a',.76,.98,part='neck',k=.8),P('khi','a',.8,1.14,part='handB',k=1.2),P('no','a',.97,1.32,part='neck',k=.95),P('song','a',.99,1.34,part='neck',ang=3.14,k=.7),P('tran','a',1.22,1.74),P('ho','a',1.34,T+.25,kieu='hien',sfx='ho_gam'),P('anh','a',1.6,T+.1,n=4,cach=4),P('khi','a',1.44,T+.2,part='handF',k=1.5),P('khi','a',1.44,T+.2,part='handB',k=1.3),
           P('no','a',T,T+.5,part='neck',k=1.35),P('song','a',T+.04,T+.55,part='neck',ang=3.14,k=1.2),P('tran','a',T+.76,T+1.5),P('khi','a',T+.8,T+1.5,part='than',k=.7)]),{.97:268})
def cach_khong():
    """Thức 12, Cách Không Thần Quyền: quyền lửa bay phá thế thủ, song chưởng bắn kình có ấn, hổ phóng ra từ nắm đấm quét Đỏ đi."""
    T=2.3
    return xong('lh_cach_khong',
     [A(0,0,'ma'),A(.28,-10,'nap'),A(.44,40,'quyen_xa'),A(.53,36,'quyen_xa'),A(.69,58,'quyen_xa',hF=[-100,90],hB=[176,-18],l=.4),A(.84,52,'quyen_xa',hF=[-90,90],hB=[178,-18],l=.36),A(.98,30,'doi_chuong'),A(1.06,28,'doi_chuong'),A(1.21,70,'song_chuong'),A(1.46,62,'song_chuong'),A(1.6,20,'ho'),A(1.72,16,'ho'),A(1.85,60,'quyen_xa',hF=[-100,90],hB=[176,-18],l=.4),A(2.0,56,'quyen_xa',hF=[-90,90],hB=[178,-18],l=.36),A(2.18,90,'quyen_xa',H=200,l=.4),A(2.48,82,'quyen_xa',H=200,l=.4),A(2.8,84,'chuong_thu'),A(3.15,80,'chap'),A(3.9,80,'chap')],
     [B(0,1060,'thu'),B(.53,1060,'thu'),B(.62,1080,'nga_nhe'),B(.76,1106,'thu'),B(.87,1120,'nga_nhe'),B(1.04,1140,'thu'),B(1.31,1140,'thu'),B(1.4,1160,'gap'),B(1.6,1210,'gap_sau'),B(1.86,1210,'gap_sau'),B(2.0,1206,'thu'),B(2.08,1218,'nga_nhe'),B(T-.02,1222,'thu')]+van(T,T+.76,1224,1740,260,nam=.7),
     [],[c(.44,'a',sfx='vut',k=1),c(.47,'a',dust=.9),c(1.2,'a',sfx='vut',k=1.2),c(1.24,'a',dust=1.1),c(1.9,'a',sfx='vut',k=1.1),c(2.1,'a',sfx='vut',k=1.3),c(2.2,'a',dust=1.4),roi(T+.76,1.8)],
     phep=[P('tran','a',.02,.5),P('khi','a',.02,.5,part='handF',k=1.3),P('dan','a',.3,.55,part='handF',toi='neck',hinh='quyen',k=1),P('no','a',.55,.8,part='neck',k=.8),P('khi','a',.5,.84,part='handB',k=1.2),P('dan','a',.64,.84,part='handB',toi='neck',hinh='quyen',k=1),P('no','a',.84,1.18,part='neck',k=.9),
           P('tran','a',.9,1.5),P('an','a',.9,1.26,n=4,k=1.2),P('khi','a',.76,1.36,part='than',k=1),P('dan','a',1.04,1.32,part='handF',toi='pelvis',hinh='chuong',k=1.15),P('no','a',1.32,1.76,part='pelvis',k=1.1),
           P('tran','a',1.54,2.7),P('ho','a',1.56,2.1,kieu='hien',k=.9),P('khi','a',1.56,2.02,part='handB',k=1.5),P('dan','a',1.74,2.0,part='handB',toi='neck',hinh='quyen',k=1.1),P('no','a',2.0,2.28,part='neck',k=.9),P('khi','a',1.7,2.3,part='handF',k=1.6),P('ho','a',2.1,2.56,kieu='vo',den=.2,sfx='ho_gam'),P('no','a',T,T+.5,part='neck',k=1.4),P('song','a',T+.03,T+.5,part='neck',ang=0),P('tran','a',3.15,3.9),P('khi','a',3.15,3.9,part='than',k=.7)])
def linh_anh():
    """Thức 13, Linh Ảnh: ba tàn ảnh lao tới gạt tay, chớp lên cao đạp vai quỵ gối, tụ hổ rồi lướt xuyên qua người Đỏ."""
    T=2.24
    return gian(xong('lh_linh_anh',
     [A(0,-160,'cung'),A(.14,-100,'chay'),A(.26,0,'chay',fF=[-60,30],fB=[90,0]),A(.38,90,'chuong_thu',hF=[150,-60])]+lien_tay([(.57,130,'B','cheo')],vao=.09,lui=30)+[A(.82,90,'ho_tay',H=130),A(.96,120,'nhay_goi',y=230),A(1.1,140,'nhay_goi',y=290),A(1.2,140,'dap_vai',y=210),A(1.3,130,'dap_vai',y=200),
      A(1.42,90,'roi_xuong',y=90),A(1.54,40,'roi_xuong',H=236),A(1.72,-80,'ho_tay'),A(T-.12,-90,'ho_tay'),D(t=T-.045,hB=[168,24]),A(T,120,'vo_ho',l=.6,hB=[168,24]),A(T+.05,300,'vo_ho',l=.6,z=70),A(T+.16,640,'quyen_xa',H=190,z=40),A(T+.44,690,'dam_mat',z=0),A(T+.8,696,'chap'),A(T+1.5,696,'chap')],
     [B(0,360,'thu'),B(.24,350,'thu',hF=[60,30]),B(.36,330,'dam'),*HAI(.25),B(.48,340,'nga_nhe'),B(.55,346,'thu'),B(.66,362,'nga'),B(.8,372,'nga'),B(1.0,372,'thu',hd=-.4),B(1.19,370,'thu',hd=-.3),B(1.3,368,'quy_om'),B(1.64,368,'quy_om'),B(1.9,370,'day'),B(T-.02,368,'thu')]+van(T,T+.76,366,130,320,nam=.7),
     [C(.37,'a','handF',part='handF',freeze=2,ang=-.6,quiet=True),C(.57,'a','neck',part='handB',short=40,low=-40,freeze=3,ang=0,kick=14,tudo=True),C(1.2,'a','neck',part='footF',low=10,freeze=4,ang=1.4,kick=18,tudo=True),C(T,'a','pelvis',part='handB',short=36,low=-60,freeze=1,quiet=True,ang=0,tudo=True),C(T,'a','neck',part='handF',low=104,power='heavy',freeze=4,ang=0,kick=34,tudo=True,zoom=.06)],
     [c(.1,'a',sfx='dash',k=1,dust=1),c(.51,'a',sfx='vut',k=.9),c(.88,'a',sfx='jump',dust=1),c(1.16,'a',sfx='vut',k=1),c(1.32,'b',dust=1.4),c(T-.08,'a',sfx='dash',k=1.2,dust=1.4),c(T+.2,'a',dust=1.3),roi(T+.76,1.8)],
     phep=[P('anh','a',.06,.64,n=3,cach=5),P('tran','a',.02,.5,k=.8),P('no','a',.37,.55,part='handF',k=.6,vong=False),P('khi','a',.4,.7,part='handB',k=1.1),P('no','a',.57,.84,part='neck',k=.8,vong=False),P('khi','a',.86,1.36,part='footF',k=1.2),P('anh','a',.88,1.3,n=3,cach=5),P('no','a',1.2,1.6,part='neck',k=.95),
           P('tran','a',1.66,T,k=1.1),P('ho','a',1.68,T-.02,kieu='hien',sfx='ho_gam'),P('an','a',1.68,2.18,n=7),P('khi','a',1.72,T+.2,part='handF',k=1.5),P('khi','a',1.72,T+.2,part='handB',k=1.3),P('ho','a',T-.14,T+.34,kieu='vo',den=.14,giatlui=False),P('anh','a',T-.12,T+.5,n=6,cach=2),P('no','a',T,T+.5,part='neck',k=1.45),P('song','a',T+.04,T+.55,part='neck',ang=3.6,k=1.2),P('tran','a',T+.7,T+1.5,k=.8),P('khi','a',T+.8,T+1.5,part='than',k=.7)]),lui=20)
def phi_cuoc():
    """Thức 14, Phi Cước: đá xoay phóng trăng kình vào gối, bay đạp phóng cước ấn, tung người có hổ rồi bổ gót đánh Đỏ sập sàn."""
    T=2.14
    return xong('lh_phi_cuoc',
     [A(0,-92,'cung')]+da_xoay(.46,60,cao=262)[:10]+[A(.78,84,'cung',H=168,f=1),A(.86,96,'bay_goi',y=90),A(.93,110,'bay_goi',y=120),A(1.0,130,'bay_cuoc',y=110),A(1.14,160,'bay_cuoc',y=70),A(1.28,180,'cung',H=170),
      A(1.46,186,'ho_tay'),A(1.6,186,'ho_tay'),A(1.74,240,'tung',y=190,nhin=1),A(1.88,330,'tung',y=262,f=-1,nhin=1,H=150,l=.5,fF=[70,110],fB=[-20,70],hF=[70,20],hB=[40,60]),A(1.98,440,'tung',y=262,f=1,nhin=1,H=150,l=.62,fF=[84,130],fB=[-24,60],hF=[84,10],hB=[40,60]),A(2.06,500,'phong_cuoc',y=170,H=220,l=-.5,nhin=1,fF=[90,436],hF=[60,-40],hB=[-90,40]),A(T,530,'phong_cuoc',y=60,H=220),A(T+.12,540,'phong_cuoc',fF=[200,90]),A(T+.26,542,'quy_dap',nhin=0),A(T+.56,542,'quy_dap'),A(T+.84,538,'chuong_thu'),A(T+1.5,538,'chuong_thu')],
     [B(0,720,'thu'),B(.53,720,'thu'),B(.61,728,'nga_nhe'),B(.78,750,'nga'),B(.98,756,'thu'),B(1.08,756,'thu'),B(1.16,768,'nga_nhe'),B(1.38,800,'nga'),B(1.62,800,'thu',hF=[110,90],hB=[-60,110]),B(T-.02,792,'thu',hF=[110,90],hB=[-60,110],hd=-.3),
      B(T,794,'nga_nhe'),B(T+.1,820,'bay_v',H=130,l=-.9,fF=[220,130],fB=[190,30]),B(T+.18,840,'nam'),B(T+.28,860,'nam',y=44,hF=[60,-130],hB=[90,-110],fF=[170,150],fB=[200,60]),B(T+.42,874,'nam'),B(T+1.0,878,'nam'),B(T+1.2,878,'chong_tay'),B(T+1.5,872,'day')],
     [C(T,'a','neck',part='footF',low=10,power='heavy',freeze=4,ang=1.0,kick=34,tudo=True,zoom=.06)],
     [c(.32,'a',sfx='vut',k=1),c(.74,'a',sfx='jump',dust=1),c(.96,'a',sfx='vut',k=1),c(1.26,'a',land=.7),c(1.64,'a',sfx='jump',dust=1.4),c(T-.08,'a',sfx='vut',k=1.4),roi(T+.18,2),c(T+.26,'a',land=1)],
     phep=[P('tran','a',.02,.5,k=.8),P('khi','a',.04,.56,part='footF',k=1.2),P('dan','a',.38,.55,part='footB',toi='kneeF',hinh='nguyet',k=1),P('no','a',.55,.85,part='kneeF',k=.75,vong=False),P('khi','a',.7,1.16,part='footF',k=1.3),P('dan','a',.9,1.1,part='footF',toi='neck',hinh='cuoc',k=1.15),P('no','a',1.1,1.5,part='neck',k=1),P('song','a',1.11,1.46,part='neck',ang=0,k=.8),
           P('tran','a',1.36,1.9,k=1.1),P('an','a',1.38,1.84,n=7),P('khi','a',1.56,T+.2,part='footF',k=1.6),P('ho','a',1.46,T+.2,kieu='hien',sfx='ho_gam'),P('no','a',T,T+.5,part='neck',k=1.4),P('song','a',T+.02,T+.5,part='neck',ang=.9,k=1.1),P('tran','a',T+.8,T+1.5),P('khi','a',T+.8,T+1.4,part='handF',k=.9)])
def van_phap():
    """Thức 15, Vạn Pháp Quy Tông: vòng ấn, mưa chưởng vàng, quyền phóng đầu hổ, song chưởng phóng hổ khổng lồ, cột kim quang thu thế."""
    T=3.24
    return xong('lh_van_phap',
     [A(0,0,'chuong_thu'),A(.46,0,'chuong_thu'),A(.58,30,'song_chuong'),A(.72,32,'song_chuong',hB=[60,10]),A(.84,34,'song_chuong',hF=[70,0]),A(.96,36,'song_chuong',hB=[60,10]),A(1.08,38,'song_chuong'),A(1.2,36,'chuong'),A(1.42,10,'nap'),A(1.54,8,'nap'),A(1.69,60,'quyen_xa',H=205),A(1.73,56,'quyen_xa',H=205),A(1.88,84,'quyen_xa',hF=[-100,90],hB=[176,-18],l=.4),A(2.12,76,'quyen_xa',hF=[-90,90],hB=[178,-18],l=.36),
      A(2.3,20,'ma',hF=[70,-150],hB=[-80,-140]),A(2.6,16,'ma_kep'),A(2.94,8,'ho'),A(3.13,80,'song_chuong',H=160,l=.3),A(3.54,70,'song_chuong',H=160,l=.3),A(4.0,72,'chap'),A(5.2,72,'chap')],
     [B(0,1040,'thu'),B(.68,1040,'thu'),B(.8,1050,'nga_thu'),B(.92,1058,'thu',hF=[70,-60]),B(1.04,1068,'nga_thu'),B(1.2,1090,'nga'),B(1.4,1102,'thu'),B(1.76,1102,'thu'),B(1.84,1112,'nga_nhe'),B(2.0,1130,'thu'),B(2.1,1146,'nga_nhe'),B(2.26,1180,'gap'),B(2.8,1188,'gap_sau'),B(T-.02,1186,'thu')]+van(T,T+.88,1186,1840,320,nam=1.0),
     [],[c(.54,'a',sfx='vut',k=.8),c(.7,'a',sfx='vut',k=.7),c(.84,'a',sfx='vut',k=.7),c(.98,'a',sfx='vut',k=.7),c(1.68,'a',sfx='vut',k=1.2),c(1.93,'a',sfx='vut',k=1.2),c(2.7,'a',im=.3),c(3.12,'a',sfx='vut',k=1.4,dust=1.6),c(T+.02,'a',slow=[.14,.3]),roi(T+.88,2)],
     phep=[P('tran','a',.02,1.2),P('an','a',.04,1.1,n=9,k=1.1),P('khi','a',.04,.6,part='than',k=1),P('dan','a',.58,1.12,part='handF',toi='neck',hinh='chuong',n=5,k=1.15,khung=2),P('dan','a',.63,1.16,part='handB',toi='neck',hinh='chuong',n=4,k=1.15,khung=3),P('no','a',1.16,1.42,part='neck',k=.8),P('khi','a',1.26,1.68,part='handF',k=1.6),P('dan','a',1.56,1.79,part='handF',toi='neck',hinh='dauho',k=1.2,sfx='ho_gam'),P('no','a',1.79,2.03,part='neck',k=.9),P('khi','a',1.6,2.05,part='handB',k=1.5),P('dan','a',1.78,2.04,part='handB',toi='neck',hinh='dauho',k=1.25),P('no','a',2.04,2.4,part='neck',k=1.1),P('song','a',2.06,2.38,part='neck',ang=0,k=.9),
           P('tran','a',2.2,3.9,k=1.35),P('an','a',2.25,3.0,n=10,k=1.25,hat=20),P('ho','a',2.25,3.08,kieu='hien',k=1.5,sfx='ho_gam'),P('khi','a',2.3,3.1,part='than',k=1.3),P('ho','a',3.04,3.54,kieu='vo',den=.2,k=1.7,sfx='ho_gam'),P('no','a',T,T+.5,part='neck',k=1.7),P('song','a',T+.03,T+.6,part='neck',ang=0,k=1.5),P('tran','a',4.0,5.2),P('cot','a',4.0,5.2,vao=.4,ra=.4),P('an','a',4.05,5.2,n=8)])
BO=[da_ho,thoai,dao_chung,lien_hoan,kim_than,diep_anh,cach_khong,linh_anh,phi_cuoc,van_phap]
XA={'lh_cach_khong':2.2,'lh_van_phap':3.15}                                           # chiêu đánh xa: máy bớt lùi tới giây này của chiêu
# Đoạn xoay người trước cú đá, giây so với lúc chạm, và số lần giãn (người dùng xin chậm lại một xíu 17/12/2026). Khúc bung chân nằm ngoài đoạn này nên vẫn nhanh.
XOAY=[('da_y',-.44,-.085,1.45),('da_xoay',-.44,-.085,1.45),('dc_phiFx',-.41,-.1,1.3),('dc_phiBx',-.41,-.1,1.3)]
def cham_xoay(m):
    """Giãn thời gian của cả chiêu ở các đoạn xoay: mốc hai người, điểm chạm, tiếng và hiệu ứng cùng giãn nên vẫn khớp nhau."""
    K=[]
    for L,q in [(m[n],q) for n in 'ab' for q in m[n]]:
        for ten,d0,d1,k in XOAY:
            if q.get('dang')==ten+'0':
                t=q['t'];dau=min(p['t'] for p in L if t+d0-.01<=p['t']<=t and str(p.get('dang','')).startswith(ten));K.append((dau,t+d1,k-1))
    K+=[(a,b,k-1) for a,b,k in m.pop('gian',[])]                                          # chiêu tự khai đoạn giãn hay rút: (từ, tới, số lần)
    W=lambda t:round(t+sum(g*max(0,min(t,b)-a) for a,b,g in K),4)
    for n in 'ab':                                                                         # Tảo Đường Cước: ghim tay xuống sàn và cho chân quét vẽ đè lên thân ở nửa vòng phía ống kính
        for q in m[n]:
            if q.get('dang')=='dc_tao0':
                g=[p for p in m[n] if p.get('dang')=='dc_tao-0.17' and 0<q['t']-p['t']<.3];d=1 if not g or g[0]['f']>0 else -1;t=q['t']
                m.setdefault('plants',[]).append(D(by=n,part='handF',t0=t-.17,t1=t+.17,x=round(q['x']-55*d,1)));m.setdefault('chantruoc',[]).append(D(by=n,t0=t-.1,t1=t+.1))
    for q in m.get('plants',[])+m.get('chantruoc',[]):q['t0'],q['t1']=W(q['t0']),W(q['t1'])
    for n in ('a','b','contacts','cues'):
        for q in m[n]:q['t']=W(q['t'])
    for q in m.get('phep',[]):
        if 'den' in q:q['den']=round(W(q['t0']+q['den'])-W(q['t0']),4)
        q['t0'],q['t1']=W(q['t0']),W(q['t1'])
    return m
def rut(f,a,b,k=.66):
    """Rút ngắn khúc vận công từ giây a tới b của chiêu để người kia khỏi đứng đợi."""
    def g(): return {**f(),'gian':[(a,b,k)]}
    g.__name__,g.__doc__=f.__name__,f.__doc__;return g
def phim(ds,xa=430,chinh=None,phai='thieulam',mau=('#459dff','#ff4368'),nhip=None,xa_may=None,khung=None):
    """nhip: ghi thì đây là một trận liền, mỗi chiêu một dict(ma,luc,the,hoi); hai chiêu nối sát nhau. phai có thể là dict(a=...,b=...). khung: đổi số của máy quay, ví dụ dict(side=820,max=1.1) cho người nhỏ lại."""
    from dao_dien import TranDau,ap_chinh,ban_engine
    T=TranDau(xa=xa,a=dict(DQ['cung'],w=0),b=dict(DQ['thu'],w=0,v=0))
    for i,f in enumerate(ds if nhip else ()):
        m=cham_xoay(f());g=dict(nhip[i])
        if not i:                                         # khung đầu phim đã ở giữa đòn, không có thế chờ
            for n in 'ab':                                # mốc hB ghi sớm có thể rơi trước giờ 0: gộp vào mốc đầu
                som=[q for q in m[n] if 'x' not in q and q['t']<=0];m[n]=[q for q in m[n] if q not in som]
                for q in som:m[n][0].update({k:v for k,v in q.items() if k!='t'})
                getattr(T,n)[0].update({k:v for k,v in m[n][0].items() if k not in('t','x')})
            T.b[0]['x']=m['b'][0]['x']-m['a'][0]['x']
        T.nhip(g.pop('ma'),m,g.pop('luc'),g.pop('the'),(f.__doc__ or '').strip(),cho=.03,phan=.5,**g)
    for f in () if nhip else ds:T.nhip('LHQ',cham_xoay(f()),4,1,(f.__doc__ or '').strip(),cho=.5)
    T.cham_chuan(3 if nhip else 9)
    F=T.flow(gon=True,lien=True,thuong=True,ruc=True,lua=.5,sect=phai if isinstance(phai,dict) else dict(a=phai),tall=D(**{**D(steady=True,side=540,min=.6,max=1.7,cao=470,khit=True),**(khung or {})}),softSpine=True,feel=True,dem=True,song=D(a=1,b=1),footSpeed=140,tan=20,bulk=D(a=1.5,b=1.5),auto=D(lead=45))
    for q in F['phep']:                                   # vành nổ đi cùng hướng với sóng kình của cùng một đòn
        if q['loai']=='no' and 'ang' not in q:
            g=next((v['ang'] for v in F['phep'] if v['loai']=='song' and v['by']==q['by'] and 0<=v['t0']-q['t0']<.09 and 'ang' in v),None)
            if g is not None:q['ang']=g
    for n in 'ab':
        d={}
        for q in F[n]:d.setdefault(round(q['t'],3),{}).update(q,t=round(q['t'],3))
        F[n]=[d[t] for t in sorted(d)];giu(F[n])
    F.setdefault('contacts',[]);F.setdefault('cues',[])
    goc={n:[dict(q) for q in F[n]] for n in 'ab'}
    for n in 'ab':
        F[n]=uyen(F[n],F['contacts'],n,[(g['t0'],g['t1']) for g in F.get('grips',[])],[(q['t1']-(.133 if q.get('part')=='handB' else .083) if q['loai']=='dan' and q.get('n',1)<2 else q['t0']+q['den']-.1 if 'den' in q else q['t0'],q.get('part','handF')) for q in F['phep'] if q['by']==n and (q['loai']=='dan' or q['loai'] in('ho','rong') and q.get('kieu')=='vo' and not any(abs(c['t']-q['t0'])<.25 for c in F['contacts']))],goc['b' if n=='a' else 'a'])
        for q in F[n]:q['w']=0;q.pop('dang',None)
    for q in F['contacts']:q['t']=round(round(q['t']*60)/60,4)
    for q in F['phep']:
        for g in('t0','t1'):q[g]=round(round(q[g]*60)/60,4)
    ap_chinh(F,T.so,chinh or os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json',.14);T.a,T.b=F['a'],F['b']          # số canh điểm chạm do lam_phim.py đo
    F['lens']=T.may_quay(can=.18)
    # chiêu đánh xa: hai người cách hơn hai thân, máy bớt lùi để người không bé tí trên điện thoại
    F['tall']['wide']=[]
    XA=globals()['XA'] if xa_may is None else xa_may
    for b in T.so:
        if b['ten'] not in XA:continue
        F['tall']['wide'].append(D(t0=round(b['t0'],3),t1=round(b['t0']+XA[b['ten']],3),add=-190))
        for q in F['lens']:
            if b['t0']-.01<=q['t']<=b['t1']:q['zoom']=round(min(1.02,q['zoom']*1.45),3);q['yaw']=round(min(q['yaw'],.36),3)
    print([(q['ten'],q['t0'],q['t1']) for q in T.so])
    return D(ban=ban_engine(),title='',titleFor=0,duration=round(T.t+.6,3),fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
     so=[D(khoa=q['khoa'],t0=q['t0'],t1=q['t1'],h=q['h']) for q in T.so],actors=[D(id='a',weapon='quyen',color=mau[0],x=0,y=1400,style='brawler'),D(id='b',weapon='quyen',color=mau[1],x=xa,y=1400,style='brawler')],events=[],flow=F,
     music=D(bpm=132,kieu='co',vol=.8,gio=.13,acts=[D(t=0,lvl=3)]))
if __name__=='__main__':
    if sys.argv[1]=='--soat':sys.exit('bộ chiêu, không có kịch bản trận để soát')          # phe_binh.py gọi kiểu này
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    json.dump(phim([f for f in BO if not chi or f.__name__ in chi]),open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
