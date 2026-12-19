# Kho cước thấp, cước bay và cước trồng chuối cho tay không, theo 11 ảnh thức 11 đến 21 trong anh/ThieuLam/LaHanQuyen (người dùng đưa 17/12/2026).
# Đá đứng nằm ở da.py. Mỗi hàm trả danh sách mốc, t là lúc chạm, x là chỗ của hông lúc chạm, y là độ cao bay. dang bắt đầu bằng 'dc_' thì uyen.py không đụng vào tay.
# Cú nào cũng đủ khâu: nhún, co gối, bung 2 đến 3 khung, giữ, thu gối. Chân dài 256, tay 180, thân 150.
import math
from than import quay
D=dict
def _ra(H,cao): return round((250**2-(cao-H)**2)**.5,1)
def nhun(t,x,**q):
    """Nhún sâu, hai tay vung ra sau, sắp bật."""
    return D(t=t,x=x,y=0,f=1,H=146,l=.46,hd=-.16,hF=[-70,64],hB=[-120,30],fF=[84,0],fB=[-70,0],face='grit',dang='dc_nhun',**q)
def dap(t,x,H=140,**q):
    """Đáp đất chùng gối."""
    return D(t=t,x=x,y=0,f=1,H=H,l=.34,hd=0,nhin=0,duoi=0,goi=0,hF=[120,-10],hB=[-70,40],fF=[96,0],fB=[-84,0],dang='dc_dap',**q)
def quet(t,x,cao=24,**them):
    """Tảo Đường Cước (người dùng đưa tài liệu 19/12/2026, thay cú quét nằm cũ). Năm pha: bước áp sát và nén, chống tay vặn lò xo, xoay hông quét sát đất, quá đà thu chân, ấn tay bật dậy.
    Cả người xoay quanh bàn tay trước ghim cứng trên sàn: f đi từ 1 sang -1, chân sau kéo lê nên tự vòng qua phía ống kính ra trước. Chạm bằng footB ở x+238. Vào từ x-250.
    Chỗ ghim tay và quãng vẽ chân đè lên thân do cham_xoay (la_han_quyen.py) tự thêm, đọc từ dang 'dc_tao'."""
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=0,dang='dc_tao'+str(dt),**q)
    return [
     m(-.4,-250,f=1,H=182,l=.36,hd=-.1,nhin=0,hF=[96,20],hB=[-50,50],fF=[110,0],fB=[-100,0],face='grit'),        # 1: bước dài lên
     m(-.27,-186,f=1,H=108,l=.74,hd=-.2,nhin=1,hF=[90,110],hB=[-90,10],fF=[100,0],fB=[-120,0]),                   #    hông tụt sâu, vươn tay xuống
     m(-.17,-160,f=1,H=68,l=.95,hd=-.36,nhin=1,hF=[100,140],hB=[-70,10],fF=[85,0],fB=[-112,0]),                   # 2: tay ấn sàn, đùi ép ngực
     m(-.1,-150,f=1,H=62,l=.96,hd=-.36,nhin=1,hF=[96,140],hB=[-96,-10],fF=[75,0],fB=[-104,20]),                   #    vặn lò xo
     m(-.035,-52,f=-.5,H=66,l=.92,hd=-.3,nhin=1,hF=[40,150],hB=[40,30],fF=[48,0],fB=[-150,22]),                   # 3: hông quay trước, gối còn gập
     m(0,0,f=-1,H=72,l=.9,hd=-.1,nhin=1,hF=[60,150],hB=[70,20],fF=[75,0],fB=[-238,cao],face='shout',**them),      #    chân bung thẳng
     m(.07,8,f=-1,H=74,l=.88,hd=-.1,nhin=1,hF=[66,150],hB=[70,20],fF=[83,0],fB=[-232,cao+8]),
     m(.16,16,f=-.4,H=86,l=.8,nhin=1,hF=[60,140],hB=[60,10],fF=[90,0],fB=[-130,36]),                              # 4: quá đà, gối gập lại
     m(.25,26,f=.9,H=120,l=.62,nhin=1,hF=[70,110],hB=[50,10],fF=[92,0],fB=[-96,0]),                               # 5: ấn tay bật dậy
     m(.38,38,f=1,H=180,l=.22,hd=0,nhin=0,hF=[108,-34],hB=[52,10],fF=[94,0],fB=[-92,0])]
def phi_cuoc(t,x,y,chan='F',cao=250,nga=-.78,da=330,xoay=False,pha='12345',**them):
    """Phi cước đủ năm pha, theo bảng sửa người dùng gửi 17/12/2026: 1 nhún chúi tới rồi đạp chân đá vào sàn lao chéo, 2 cuộn (gối chân phụ giật cao, gót chân đá sát mông, hai đùi luôn tách),
    3 bung và giữ (thân ngả 45 độ thẳng với chân đá), 4 nảy lùi, rút gối, duỗi chân phụ tìm đất, 5 chạm đất một chân rồi nhún. Bay lên chỉ 0,17 giây, thân không lúc nào dựng đứng.
    da: quãng lao tới tính từ chỗ nhún. xoay: quay 360 độ quanh trục thân đang chúi. pha: lấy riêng vài pha để nối hai cú trên không. Đáp ở x-112."""
    H=200;ra=_ra(H,cao);F=chan=='F';a,b=('fF','fB') if F else ('fB','fF');ten='dc_phi'+chan+('x' if xoay else '')
    tru=-da+(30 if F else -50);bat=-da*(.72 if F else .78);som=.12 if xoay else 0          # bàn chân đạp đà ghim ở `tru`
    def m(dt,dx,cy,h=H,chan_da=None,phu=None,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=round(y*cy,1),H=h,dang=ten+str(dt),**({a:chan_da,b:phu} if chan_da else {}),**q)
    che,vung=([62,-36],[-64,100]) if F else ([64,-38],[-104,78])                         # tay che mặt, tay cùng bên chân đá kéo xuôi theo hông
    tay=lambda c,v:dict(hB=c,hF=v) if F else dict(hF=c,hB=v)
    K=[]
    if '1' in pha:
        K+=[m(-.29-som,-da,0,148,[tru+da,0],[-84,0] if F else [84,0],f=1,l=.56,hd=-.2,nhin=0,hF=[-84,44],hB=[-134,10],face='grit'),
            m(-.17-som,bat,0,198,[round(tru-bat),0],[70,104],f=1,l=.6 if not xoay else .3,hd=-.2,nhin=0,r=.34 if xoay else 0,hF=[-60,66],hB=[-120,-20],face='grit')]
    if xoay:
        K+=[m(-.215,bat*.8,.5,H,[-70,H-160],[74,H-24],f=-1,l=-.16,nhin=1,r=.5,hF=[50,20],hB=[-40,50]),
            m(-.14,bat*.55,.8,H,[-70,H-84],[78,H-34],f=1,l=-.1,nhin=1,r=.1,hF=[60,10],hB=[-70,30])]
    if '2' in pha:
        K+=[m(-.085,-118 if not xoay else bat*.36,.8,H,[-66,H-58],[70,H-64],f=1,l=-.26,hd=0,nhin=1 if xoay else 0,r=0,**tay([70,-30],[-40,40]),face='grit')]
    if '3' in pha:
        K+=[m(-.035,-34,.97,H,[round(ra*.62),round(H+(cao-H)*.4)],[6,H-84],l=nga*.72),
            m(0,0,1,H,[ra,cao],[-34,H-82],f=1,l=nga,hd=.16,nhin=1 if xoay else 0,r=0,**tay(che,vung),face='shout',**them),
            m(.08,8,.96,H,[round(ra*.99),cao+6],[-38,H-84],f=1,l=nga-.04,hd=.2,nhin=0,**tay(che,[vung[0]-12,vung[1]-12]))]
    if '4' in pha:
        K+=[m(.15,-22,.72,H,[92,H-30],[-20,H-170],f=1,l=-.22,hd=.04,**tay([90,-20],[-110,20])),
            m(.22,-66,.3,H,[84,H-84] if F else [50,H-84],[-6,H-240],f=1,l=.1,hF=[120,0],hB=[-110,10])]
    if '5' in pha:
        K+=[m(.285,-98,0,192,[86,40] if F else [-30,60],[-26,0],f=1,l=.22,hd=0,hF=[124,-10],hB=[-100,20]),
            m(.38,-112,0,146,[96,0] if F else [-100,0],[-40,0] if F else [44,0],f=1,l=.4,hd=0,nhin=0,duoi=0,goi=0,hF=[112,-20],hB=[-50,40])]
    return K
def len_goi(t,x,y=70,**them):
    """Bay lên gối sau: gối B húc thẳng, chân trước duỗi đạp về sau. Chạm bằng kneeB."""
    H=212
    def m(dt,dx,cy,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=round(y*cy,1),f=1,dang='dc_goi'+str(dt),**q)
    return [m(-.1,-76,.4,H=196,l=.3,hF=[110,-60],hB=[90,-50],fF=[-20,0],fB=[-70,70],face='grit'),
            m(0,0,1,H=H,l=-.16,hd=-.1,hF=[60,30],hB=[-90,70],fF=[-96,20],fB=[66,H-104],face='shout',**them),
            m(.08,14,.9,H=H,l=-.22,hd=-.08,hF=[50,40],hB=[-100,60],fF=[-104,24],fB=[60,H-110])]
def bo_got(t,x,y,xuong,H=214,**them):
    """Bổ gót: chân trước giơ thẳng quá đầu rồi chém xuống. xuong: độ cao bàn chân lúc chạm so với sàn."""
    cao=xuong-y;ra=_ra(H,cao)
    def m(dt,dx,cy,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=round(cy,1),H=H,f=1,dang='dc_bo'+str(dt),**q)
    return [m(-.2,-96,y+90,l=-.1,hd=-.1,nhin=0,hF=[90,-60],hB=[-60,-90],fF=[96,H+60],fB=[-50,H-150],face='grit'),
            m(-.1,-44,y+84,l=-.42,hd=-.2,hF=[60,-40],hB=[-110,20],fF=[70,H+236],fB=[-60,H-160]),
            m(-.04,-14,y+34,fF=[round(ra*.94),round(H+60)]),
            m(0,0,y,l=-.14,hd=-.3,hF=[-40,80],hB=[-130,30],fF=[ra,round(cao)],fB=[-70,H-150],face='shout',**them),
            m(.08,10,y*.8,l=-.04,hd=-.3,hF=[-50,80],hB=[-130,20],fF=[round(ra*.97),round(max(-y*.8,cao-16))],fB=[-74,H-156])]
def chong(t,px,ph,r,tay,cF,cB,**q):
    """Trồng chuối: hông ở (px, cao ph), thân lộn góc r (pi là chổng ngược), hai bàn tay đặt đúng chỗ `tay` trên sàn. cF, cB: bàn chân so với hông tính theo màn hình (sang phải, lên trên)."""
    sx,sy=px+150*math.sin(r),ph+150*math.cos(r);c,s=math.cos(r),math.sin(r)
    def vao(vx,vy): return c*vx+s*vy,-s*vx+c*vy                      # véc tơ màn hình (y xuống) về trục thân
    def h(tx):
        x,y=vao(tx-sx,sy-8);L=math.hypot(x,y);k=min(1,178/max(L,1));return [round(x*k),round(y*k)]
    def ch(v):
        x,y=vao(v[0],-v[1]);return (round(x),round(y))
    return quay(t,px,ph,r,cF=ch(cF),cB=ch(cB),hF=h(tay[0]),hB=h(tay[1]),dang='dc_chong'+str(t),**q)
