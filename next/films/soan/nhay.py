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
    """Dời người quanh các điểm chạm để vũ khí gặp nhau: buou là [(t,dx,dy)]."""
    for q in keys:
        for t,dx,dy in buou:
            u=abs(q['t']-t)/rong
            if u<1:
                e=.5+.5*math.cos(math.pi*u)
                if 'x' in q:q['x']=round(q['x']+dx*e,1)
                if q.get('y',0)>25:q['y']=round(max(0,q['y']+dy*e),1)
    return keys
