# Bộ kiểu nhảy cho kịch bản `flow`. Mỗi kiểu: cách dậm quyết định các dáng trên không.
#   bay(kieu, t0, t1, x0, x1, cao, y0=0, y1=0, r=góc lúc rời đất, sua={u: dict}) → danh sách mốc
# Mỗi cú nhảy phải có lý do: tấn công ('vo','dap','goi','sao'), né ('dam','lonsau'), giữ cự ly ('lui'). 'vang','banhxe' là bị đánh văng.
# u chạy 0..1 trong lúc bay. Độ cao không đối xứng: vọt lên nhanh, treo ở đỉnh vài khung, rơi nhanh và nặng (hàm doc).
# H trừ lift là độ dài chân đang duỗi: khoảng 215 là thẳng, 60 là co hết.
import math
PI2=2*math.pi
D=dict
KIEU={
 # vồ tới: thấp và dài, thân đổ trước, vũ khí nạp trên đầu, gối trước làm mũi lao, chân sau kéo dài
 'vo':[(0,D(H=212,l=.5,hd=-.25,fF=[80,120],fB=[-110,4],hF=[-40,-110],hB=[90,-20])),
       (.16,D(H=208,l=.45,hd=-.3,fF=[70,160],fB=[-150,40],hF=[-50,-120],hB=[100,-10])),
       (.3,D(H=204,l=.5,hd=-.35,fF=[100,150],fB=[-190,110],hF=[-50,-130],hB=[110,0])),
       (.58,D(H=202,l=.8,hd=-.4,fF=[40,130],fB=[-130,170],hF=[-10,-140],hB=[90,20])),
       (.86,D(H=212,l=.5,fF=[110,24],fB=[-90,70],hF=[110,-20],hB=[-80,20]))],
 # lùi giữ cự ly: thấp, ngắn, mặt vẫn hướng địch, vũ khí thủ trước ngực, chân sau tìm đất trước
 'lui':[(0,D(H=196,l=.12,fF=[110,6],fB=[10,30],hF=[96,-20],hB=[50,10])),
        (.45,D(H=190,l=.2,hd=-.1,fF=[96,70],fB=[-60,60],hF=[104,-30],hB=[50,0])),
        (.85,D(H=188,l=.3,fF=[90,60],fB=[-130,6],hF=[100,-20],hB=[50,0]))],
 # chạy đà, dậm một chân: gối trước thúc lên, xoạc giữa trời, thu chân đáp
 'goi':[(0,D(H=218,l=.12,hd=-.1,fF=[70,130],fB=[-70,4],hB=[70,-90])),
        (.28,D(H=212,l=.05,fF=[150,120],fB=[-150,95],hB=[-110,-60])),
        (.58,D(H=205,l=.3,fF=[90,130],fB=[-110,150],hB=[-60,-100])),
        (.86,D(H=214,l=.15,fF=[70,10],fB=[-60,70],hB=[-90,-30]))],
 # nhún hai chân, bật thẳng: duỗi như lò xo, co gối, bung hình sao, duỗi xuống
 'dam':[(0,D(H=224,l=-.05,hd=-.2,fF=[16,0],fB=[-14,0],hB=[-30,-130])),
        (.22,D(H=188,l=.45,hd=-.05,fF=[66,132],fB=[40,124],hB=[66,30])),
        (.46,D(H=186,l=.42,hd=-.1,fF=[64,140],fB=[30,128],hB=[70,50])),
        (.68,D(H=208,l=-.28,fF=[130,90],fB=[-120,80],hB=[-120,-50])),
        (.9,D(H=218,l=.05,fF=[50,4],fB=[-40,20],hB=[-70,-60]))],
 # lộn ngược: ưỡn, duỗi thẳng khi chúc đầu, co vòng qua, mở ra đáp
 'lonsau':[(0,D(H=220,l=-.32,hd=-.4,fF=[40,0],fB=[10,0],hB=[-20,-140],r=-.2)),
        (.22,D(H=214,l=-.5,hd=-.4,fF=[30,4],fB=[-30,20],hB=[-40,-140],r=-1.5)),
        (.46,D(H=190,l=.2,fF=[80,110],fB=[50,130],hB=[60,20],r=-3.3)),
        (.7,D(H=180,l=.5,fF=[70,130],fB=[40,135],hB=[70,40],r=-4.9)),
        (.9,D(H=212,l=.1,fF=[90,20],fB=[-30,40],hB=[-60,-60],r=-6.1))],
 # đạp bay: thúc gối, ép hai gối sát ngực, bung một chân ngang
 'dap':[(0,D(H=232,l=.28,hd=-.15,fF=[40,10],fB=[-70,2],hB=[60,-80])),
        (.2,D(H=222,l=.2,fF=[130,110],fB=[-140,50],hB=[90,-70])),
        (.44,D(H=200,l=.05,fF=[100,150],fB=[-40,140],hB=[50,20])),
        (.62,D(H=212,l=-.42,hd=.2,fF=[120,160],fB=[60,125],hB=[-60,10])),
        (.82,D(H=214,l=-.72,hd=.35,fF=[222,178],fB=[56,120],hB=[-120,-20]))],
 # chống sào: treo người, hất chân lên quá đầu, gập người qua sào, thả
 'sao':[(0,D(H=226,l=.1,hd=-.2,fF=[90,130],fB=[-70,2])),
        (.13,D(H=214,l=-.25,hd=0,fF=[190,120],fB=[-60,20],r=-.3)),
        (.21,D(H=208,l=-.35,fF=[195,270],fB=[130,170],r=-.55)),
        (.3,D(H=204,l=-.3,fF=[130,410],fB=[110,340],r=-.75)),
        (.46,D(H=200,l=.6,fF=[232,230],fB=[205,130],r=-.4)),
        (.54,D(H=206,l=.62,fF=[205,160],fB=[40,30],r=-.15)),
        (.62,D(H=212,l=.6,hd=-.2,fF=[150,110],fB=[-200,110],r=0)),
        (.82,D(H=220,l=.35,fF=[130,24],fB=[-130,90],r=0))],
 # bị đánh văng: gập quanh chỗ trúng, ưỡn thả tay chân, vặn, gom người, mở ra
 'vang':[(0,D(H=196,l=.75,hd=.4,fF=[130,70],fB=[90,50],hF=[130,30],hB=[120,10],r=0)),
        (.2,D(H=208,l=-.35,hd=-.4,fF=[130,40],fB=[70,10],hF=[90,-110],hB=[50,-130],r=-1.0)),
        (.42,D(H=214,l=-.55,hd=-.3,fF=[60,0],fB=[-90,50],hF=[40,-140],hB=[-120,-70],r=-2.5)),
        (.62,D(H=186,l=.5,fF=[70,130],fB=[30,120],hF=[60,30],hB=[70,40],r=-4.5)),
        (.82,D(H=212,l=.1,fF=[110,60],fB=[-80,70],hF=[60,-70],hB=[-100,-60],r=-6.0))],
 # văng xoay bánh xe: tay chân bung hình sao, quay trọn vòng rồi gom lại
 'banhxe':[(0,D(H=200,l=-.3,fF=[130,90],fB=[70,60],hF=[90,-60],hB=[60,-80],r=0)),
        (.22,D(H=212,l=-.12,fF=[115,30],fB=[-115,30],hF=[110,-120],hB=[-110,-120],r=-1.5)),
        (.48,D(H=214,l=.1,fF=[125,40],fB=[-105,24],hF=[120,-100],hB=[-100,-130],r=-3.3)),
        (.72,D(H=208,l=.2,fF=[100,50],fB=[-110,50],hF=[90,-120],hB=[-120,-70],r=-4.9)),
        (.92,D(H=196,l=.35,fF=[110,40],fB=[-40,50],hF=[40,10],hB=[-60,-30],r=-6.15))],
}
DINH=.46                              # đỉnh đến sớm hơn giữa đường
def doc(u):
    """Độ cao 0..1. Số mũ lớn hơn 2 làm đỉnh phẳng ra (treo), hai đầu dốc hơn (vọt, rơi nặng)."""
    return 1-(1-u/DINH)**2.5 if u<DINH else 1-((u-DINH)/(1-DINH))**2.9
def bay(kieu,t0,t1,x0,x1,cao,y0=0,y1=0,r=None,sua=None,bo=()):
    g=[(u,p) for u,p in KIEU[kieu] if u not in bo];xoay=any('r' in p for _,p in g);out=[]
    us=sorted({round(i/10,3) for i in range(11)}|{DINH}|{u for u,_ in g}|set(sua or {}))
    for u in us:
        q=dict(t=round(t0+(t1-t0)*u,3),x=round(x0+(x1-x0)*u,1),y=round(max(0,y0+(y1-y0)*u+cao*doc(u)),1))
        p=next((p for v,p in g if v==u),None)
        if p:q.update({k:v for k,v in p.items() if k!='r'})
        if p and 'r' in p and r is not None:q['r']=round(r+p['r'],3)
        if sua and u in sua:q.update(sua[u])
        out.append(q)
    if xoay and r is not None and 'r' not in out[-1]: out[-1]['r']=round(r+(0 if kieu=='sao' else -PI2),3)
    return out
def noi(*phan):
    """Ghép các đoạn, mốc trùng giờ thì gộp, đoạn sau đè đoạn trước."""
    d={}
    for p in phan:
        if isinstance(p,list):                       # cú bay mới cắt ngang cú bay cũ
            for t in [t for t in d if t>=p[0]['t']-.001]: del d[t]
        for q in (p if isinstance(p,list) else [p]): d.setdefault(round(q['t'],3),{}).update(q)
    return [d[t] for t in sorted(d)]
def doi(dt,dx,*phan):
    """Dời cả một đoạn theo giờ và theo chiều ngang. dt, dx là số hoặc hàm của giờ cũ."""
    f=lambda v,t:v(t) if callable(v) else v
    def d(q):
        s=q['t'];q=dict(q,t=round(s+f(dt,s),3))
        if 'x' in q:q['x']=round(q['x']+f(dx,s),1)
        return q
    return [[d(q) for q in p] if isinstance(p,list) else d(p) for p in phan]
def keo(keys,buou,rong=.2):
    """Dời người quanh các điểm chạm để vũ khí gặp nhau: buou là [(t,dx,dy)]. Thêm mục thứ tư {khóa: lượng} thì dời luôn góc vũ khí (w, v) hay cao thấp của tay chân (hF, hB, fF, fB)."""
    for q in keys:
        for t,dx,dy,*them in buou:
            u=abs(q['t']-t)/(rong+max(0,abs(dx)-70)/900)
            if u<1:
                e=.5+.5*math.cos(math.pi*u)
                for m,d in (them[0] if them else {}).items():
                    if m not in q:continue
                    if m in 'wv':q[m]=round(q[m]+d*e,3)
                    else:q[m]=[q[m][0],round(q[m][1]+d*e,1)]
                if 'x' in q:q['x']=round(q['x']+dx*e,1)
                if q.get('y',0)>25:q['y']=round(max(0,q['y']+dy*e),1)
    return keys

# ---------- thế cầm côn ----------
# the(tầng, kiểu) → phần tay của một mốc. Tầng: 'thuong' trên vai, 'trung' ngang ngực và eo, 'ha' chúc xuống chân.
# Kiểu (khóa `g`, engine đọc): 'giua' nắm giữa, 'rong' hai tay dang rộng, 'duoi' nắm gần đuôi, 'mot' một tay, 'motduoi' một tay gần đuôi, 'tu' để máy tự chọn.
# Không ghi `g` thì engine tự chọn: đánh bằng côn thì gần đuôi, đỡ thì dang rộng, đá hay ngã thì một tay, còn lại nắm giữa.
# w là góc quanh 0, cộng thêm vòng cho khớp với mốc trước bằng the(...,vong=n).
THE={('thuong',2):D(hF=[40,-120],w=-.25),('thuong',1):D(hF=[10,-130],hB=[138,-26],w=-.45),
     ('trung',2):D(hF=[104,-8],w=-.06),('trung',1):D(hF=[70,20],hB=[138,-40],w=-.1),
     ('ha',2):D(hF=[96,62],w=.5),('ha',1):D(hF=[40,60],hB=[140,-34],w=.6)}
def the(tang,g='giua',vong=0,**q):
    p=dict(THE[tang,1 if g.startswith('mot') else 2],g=g);p['w']=round(p['w']+vong*PI2,3);p.update(q);return p
# ---------- ngồi dậy có chống tay ----------
def tay_san(th,H,l,X,Y,ngoc=0,vong=0):
    """Tay cầm vũ khí khi thân ngửa góc th: bàn tay cách vai X về trước, cao Y trên sàn, vũ khí ngóc lên góc `ngoc` so với mặt sàn. Trả về hF và w."""
    vai=H+60-60*math.cos(th)+140*math.cos(th-l);Y-=vai;n=max(1,math.hypot(X,Y)/172);X/=n;Y/=n
    return D(hF=[round(X*math.cos(th)+Y*math.sin(th),1),round(X*math.sin(th)-Y*math.cos(th),1)],w=round(th-ngoc+vong*PI2,3))
def chong_day(t0,dai,x,f,r=0,vong=0):
    """Từ nằm ngửa tới ngồi tấn thấp, tay sau chống sàn suốt. x là chỗ của hông lúc nằm, r là góc đứng thẳng của đoạn phim. Nên để dai từ .7 giây.
    Engine tự cho tay sau chống sàn (xem `palm` trong flow.js), ở đây chỉ lo thân, chân và tay cầm côn. Hai bàn chân ghi theo chỗ trên sàn nên không trượt."""
    from than import quay
    out=[]
    #   u, ngửa, cao hông, hông tiến, chân trước (tiến, cao), chân sau, cúi, đầu, tay cầm vũ khí (trước vai, cao), vũ khí ngóc lên
    for u,th,h,d,F,B,l,hd,M,v in (
        (.0,1.42,32,0,(146,64),(112,40),.15,.35,(-50,16),0),
        (.26,1.2,30,4,(124,2),(92,10),.3,.5,(10,30),.06),      # hạ chân, gót bám sàn, gập bụng ngóc đầu
        (.54,.66,34,14,(118,0),(62,0),.2,.3,(120,118),.3),        # ngồi lên, dồn lực vào tay chống
        (.78,.42,84,34,(118,0),(16,0),.25,.1,(116,170),.22),       # đẩy tay, hông rời sàn, rút chân sau về dưới
        (1,0,116,56,(124,0),(-40,0),.4,-.05,(86,196),.05)):         # tay rời sàn, ngồi tấn thấp
        c=lambda P:(round((P[0]-d)*math.cos(th)+(P[1]-h)*math.sin(th),1),round((P[0]-d)*math.sin(th)-(P[1]-h)*math.cos(th),1))
        q=quay(round(t0+dai*u,3),x+f*d,h,-th,l=l,cF=c(F),cB=c(B),f=f,hd=hd);q.update(tay_san(th,q['H']+q['y'],l,*M,ngoc=v,vong=vong));q['r']=round(r-th,3);out.append(q)
    return out
def chen(keys,moc,dt):
    """Chèn thêm dt giây: mọi mốc sau `moc` dời lại. Dùng khi một động tác cần lâu hơn."""
    return [dict(q,**{m:round(q[m]+dt,3) for m in ('t','t0','t1','draw','hit') if m in q}) if q.get('t',q.get('t0',0))>moc else q for q in keys]

# ---------- năm tư thế cầm côn chuẩn (người dùng chốt 14/12/2026) ----------
# Điểm neo: đầu côn trước luôn ở phía trước mặt, không đảo chiều. `ngoc` là góc đầu trước so với mặt sàn, dương là chếch lên.
# Tay, góc côn, thân giữ nguyên. Chỉ chân, độ cao hông và hai tay nhấp nhẹ theo nhịp bước.
TU_THE={
 # vắt côn sát lưng: tay duỗi thẳng xuống sau hông, đầu trên vút qua vai, đầu dưới ngang bắp chân sau, tay kia lập chưởng
 'di':      D(H=226,l=.10,hd=.02,hF=[22,148],hB=[62,38],ngoc=2.30,fF=[62,0],fB=[-62,0]),      # thân 7 độ, côn 45 độ
 'chay':    D(H=184,l=.46,hd=-.22,hF=[30,-114],hB=[5,0],ngoc=1.10,fF=[90,0],fB=[-110,0]),        # theo ảnh người dùng gửi: côn ép dọc thân, hai tay trước ngực, đầu côn vượt qua đầu
 'thu_cao': D(H=160,l=.06,hd=.05,hF=[104,-60],ngoc=.17,fF=[135,0],fB=[-140,0]),                  # côn ngang trên trán
 'thu_thap':D(H=118,l=.30,hd=-.2,hF=[104,70],ngoc=-.35,fF=[150,0],fB=[-165,0]),                  # khuỵu sâu, đầu côn che chân trụ
 'thu_danh':D(H=194,l=.08,hd=.04,hF=[106,12],ngoc=.58,fF=[118,0],fB=[-132,0]),                   # tấn rộng, tay sau ghìm hông, mũi côn 36 độ chĩa vào mặt cổ địch
}
def gan_vong(w,moc):
    """Cùng hướng với w nhưng gần góc mốc nhất, để côn không quay thừa vòng nào."""
    return round(w+round((moc-w)/PI2)*PI2,3)
def tu_the(ten,t,x,w=0,**q):
    """Một mốc đứng ở tư thế chuẩn. w là góc côn của mốc ngay trước, để nối không thừa vòng."""
    p=dict(TU_THE[ten],t=round(t,3),x=round(x,1),y=0,g=ten);p['w']=gan_vong(-p.pop('ngoc'),w);p.update(q);return p
def di_chuyen(ten,t0,t1,x0,x1,f,buoc,w=0,lui=False):
    """Đi, chạy hay lùi trong một tư thế. Bàn chân trụ đứng yên một chỗ trên sàn, chân kia co gối đưa tới. Đầu cuối là lúc chân trước vừa chạm sàn."""
    if ten=='chay': return _chay(t0,t1,x0,x1,buoc,w)
    if ten.startswith('thu'): return _lui_tan(ten,t0,t1,x0,x1,f,buoc,w)
    chay=False;d=abs(x1-x0)/buoc*(-1 if lui else 1);n=2*buoc;out=[];c=(.5*abs(d)+8)*(1 if d>0 else -1)
    for i in range(n+1):
        u=i/n;q=tu_the(ten,t0+(t1-t0)*u,x0+(x1-x0)*u,w,face='angry');tr,kh=('fF','fB') if (i//2)%2==0 else ('fB','fF');z=1 if i%2 else -1
        if i%2==0: q[tr]=[round(c,1),0];q[kh]=[round(c-d-(34 if chay else 0)*(1 if d>0 else -1),1),62 if chay else 8.5]
        else: q[tr]=[round(c-d/2,1),0];q[kh]=[30 if d>0 else -30,24]
        q['H']+=3*z;q['hB']=[62+4*z,38-4*z] if ten=='di' else q.get('hB');q['hF']=[q['hF'][0],q['hF'][1]-(7 if chay else 3)*z];q['w']=round(q['w']-.05*z,3);out.append(q)
    return out
def _chay(t0,t1,x0,x1,buoc,w):
    """Mỗi bước hai mốc: bay ngắn với hai chân xoạc hết cỡ, rồi chân trụ chạm ngay dưới hông và gối kia thúc lên."""
    out=[];s=max(.6,min(1,abs(x1-x0)/buoc/135))   # sải chân theo quãng đi thật, nếu không thì thành dậm chân tại chỗ
    for i in range(2*buoc+1):
        u=i/(2*buoc);q=tu_the('chay',t0+(t1-t0)*u,x0+(x1-x0)*u,w,face='angry');tr,sau=('fF','fB') if ((i+1)//2)%2==0 else ('fB','fF')   # chân xoạc trước ở mốc bay là chân trụ ở mốc sau
        if i%2==0: q.update(y=16,H=q['H']+8,hB=[96,30] if (i//2)%2 else [-40,90],w=round(q['w']+.08,3),**{tr:[138,44],sau:[-160,30]})
        else: q.update(H=q['H']-6,hF=[q['hF'][0],q['hF'][1]+4],hB=[60,60],w=round(q['w']-.08,3),**{tr:[84,112],sau:[2,0]})
        for m in ('fF','fB'): q[m]=[round(q[m][0]*s,1),q[m][1]]
        out.append(q)
    return out
def do_chay(t0,t1,x0,x1,buoc,w):
    """Đỏ lao tới: người rạp thấp, đao giấu sau hông, chân sải như chạy nước rút."""
    out=[]
    for i,q in enumerate(_chay(t0,t1,x0,x1,buoc,0)):
        q={m:q[m] for m in ('t','x','y','fF','fB')};q.update(H=176-(8 if i%2 else 0),l=.62,hd=-.4,hF=[-70,50],hB=[-96,18] if i%2 else [-60,40],w=w,f=1,face='angry');out.append(q)
    return out
def _lui_tan(ten,t0,t1,x0,x1,f,buoc,w):
    """Nhích trong thế thủ: giữ tấn trước sau, chân phía hướng đi bước trước, chân kia theo. Không bao giờ chụm chân."""
    out=[];F,B=TU_THE[ten]['fF'][0],TU_THE[ten]['fB'][0];d=(x1-x0)/buoc*f
    for i in range(3*buoc+1):
        u=i/(3*buoc);q=tu_the(ten,t0+(t1-t0)*u,x0+(x1-x0)*u,w);p=i%3
        if p:
            con=d*(1-p/3);di=d*p/3                                  # quãng thân còn đi, đã đi trong nhịp này
            mot,hai=('fB',B),('fF',F);mot,hai=(mot,hai) if d<0 else (hai,mot)
            q[mot[0]]=[round(mot[1]+con*(1 if p==2 else .6),1),0 if p==2 else 24];q[hai[0]]=[round(hai[1]-di*(1 if p==1 else .5),1),24 if p==2 else 0];q['H']-=6
        out.append(q)
    return out
def thay_doan(keys,t0,t1,moi):
    """Bỏ các mốc trong [t0, t1], đặt đoạn mới vào. Góc côn các mốc sau được dời số vòng để côn không quay thừa."""
    truoc=[q for q in keys if q['t']<t0-1e-6];sau=[dict(q) for q in keys if q['t']>t1+1e-6];w=next(q['w'] for q in reversed(moi) if 'w' in q)
    dau=next((q['w'] for q in sau if 'w' in q),None)
    if dau is not None:
        v=gan_vong(dau,w)-dau
        for q in sau:
            if 'w' in q:q['w']=round(q['w']+v,3)
    return truoc+moi+sau

def lui(keys,ds,rong=.3):
    """Dời người ra xa vài px quanh những giờ cho sẵn, để đối thủ còn chỗ vươn hết tay chân. ds: [(giờ, dx)]."""
    for q in keys:
        if 'x' in q:
            v=[d*(.5+.5*math.cos(math.pi*abs(q['t']-t)/rong)) for t,d in ds if abs(q['t']-t)<rong]
            if v: q['x']=round(q['x']+max(v,key=abs),1)
def dai_con(keys,contacts,dich=232,rong=.34):
    """Côn dài thì đứng xa hơn mà đánh: điểm chạm dời ra sát đầu côn (`dich` px trước tay trước), người lùi lại đúng chừng ấy quanh lúc chạm."""
    D_=[]
    for c in contacts:
        if c['by']!='a' or c.get('part') or abs(c['s'])<60: continue
        w=next((q['w'] for q in reversed(keys) if 'w' in q and q['t']<=c['t']+.01),0);f=next((q['f'] for q in reversed(keys) if q.get('f') and q['t']<=c['t']+.01),1)
        z=1 if c['s']>0 else -1;them=dich-c['s'] if z>0 else 45;c['s']+=z*them;D_.append((c['t'],-z*f*them*math.cos(w)))
    for q in keys:
        if 'x' not in q: continue
        n=0
        for t,d in D_:
            u=abs(q['t']-t)/rong
            if u<1:
                v=d*(.5+.5*math.cos(math.pi*u));n=v if abs(v)>abs(n) else n
        q['x']=round(q['x']+n,1)
