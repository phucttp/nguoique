# Bộ kiểu nhảy cho kịch bản `flow`. Mỗi kiểu: cách dậm quyết định các dáng trên không.
#   bay(kieu, t0, t1, x0, x1, cao, y0=0, y1=0, r=góc lúc rời đất, sua={u: dict}) → danh sách mốc
# u chạy 0..1 trong lúc bay. Độ cao theo quỹ đạo rơi tự do nên lên nhanh, lơ lửng trên đỉnh, xuống nhanh.
# H trừ lift là độ dài chân đang duỗi: khoảng 215 là thẳng, 60 là co hết.
import math
PI2=2*math.pi
D=dict
KIEU={
 # chạy đà, dậm một chân: gối trước thúc lên, xoạc giữa trời, thu chân đáp
 'goi':[(0,D(H=218,l=.12,hd=-.1,fF=[70,130],fB=[-70,4],hB=[70,-90])),
        (.28,D(H=212,l=.05,fF=[150,120],fB=[-150,95],hB=[-110,-60])),
        (.58,D(H=205,l=.3,fF=[90,130],fB=[-110,150],hB=[-60,-100])),
        (.86,D(H=214,l=.15,fF=[70,10],fB=[-60,70],hB=[-90,-30]))],
 # nhún hai chân, bật thẳng: duỗi như lò xo, co gối, bung hình sao, duỗi xuống
 'dam':[(0,D(H=224,l=-.05,hd=-.2,fF=[16,0],fB=[-14,0],hB=[-30,-130])),
        (.26,D(H=200,l=.1,fF=[40,60],fB=[-30,80],hB=[40,-60])),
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
 'dap':[(0,D(H=218,l=.1,fF=[60,120],fB=[-60,4],hB=[60,-80])),
        (.35,D(H=196,l=-.12,fF=[96,135],fB=[40,125],hB=[50,20])),
        (.62,D(H=212,l=-.42,hd=.2,fF=[120,160],fB=[60,125],hB=[-60,10])),
        (.82,D(H=214,l=-.72,hd=.35,fF=[222,178],fB=[56,120],hB=[-120,-20]))],
 # chống sào: treo người, hất chân lên quá đầu, gập người qua sào, thả
 'sao':[(0,D(H=216,l=-.1,hd=-.2,fF=[80,110],fB=[-70,6])),
        (.24,D(H=206,l=-.45,hd=.1,fF=[150,190],fB=[70,120],r=-.5)),
        (.48,D(H=200,l=-.15,fF=[110,310],fB=[60,250],r=-.75)),
        (.68,D(H=206,l=.6,fF=[150,170],fB=[110,120],r=-.2)),
        (.88,D(H=214,l=.2,fF=[70,14],fB=[-70,60],r=0))],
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
def bay(kieu,t0,t1,x0,x1,cao,y0=0,y1=0,r=None,sua=None,bo=()):
    g=[(u,p) for u,p in KIEU[kieu] if u not in bo];xoay=any('r' in p for _,p in g);out=[]
    us=sorted({round(i/10,3) for i in range(11)}|{u for u,_ in g}|set(sua or {}))
    for u in us:
        q=dict(t=round(t0+(t1-t0)*u,3),x=round(x0+(x1-x0)*u,1),y=round(max(0,y0+(y1-y0)*u+4*cao*u*(1-u)),1))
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
