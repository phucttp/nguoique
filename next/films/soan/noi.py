# Ghép các đoạn của Phá Cự Ly thành một phim liền: cùng máy quay, cùng nền, không có chỗ cắt.
#   python -X utf8 films/soan/noi.py films/pha_cu_ly_0_31.json
# DOAN: (phim, bắt đầu từ giây, tới giây). Dáng cuối đoạn trước phải trùng dáng đầu đoạn sau. Góc vũ khí và góc lộn được cộng đủ số vòng để nối liền.
import json,sys
from thu_vien import tai,phim
DOAN=[('pha_cu_ly_0',0,None),('pha_cu_ly_1',0,None),('pha_cu_ly_2',.72,10.71),('pha_cu_ly_3',0,None)]
N=6.283;M=('contacts','cues','plants','grips','rides','throws','free','drain');GIO=('t','t0','t1','draw','hit')
ra=None
for ten,t0,t1 in DOAN:
    P=phim(ten);F=P['flow'];t1=t1 or P['duration']
    if ra is None:ra=P;R={**F,'a':[],'b':[],'tall':dict(F['tall'],wide=[])};T=dx=0;ra['flow']=R
    else:dx=tai(R['a'],T)['x']-tai(F['a'],t0)['x']
    gio=lambda q:{m:round(v-t0+T,3) if m in GIO else v for m,v in q.items()}
    for n in 'ab':
        K=[tai(F[n],t0)]+[q for q in F[n] if t0+.004<q['t']<t1-.004]+[tai(F[n],t1)]
        if R[n]:
            c=tai(R[n],T);v={m:round((c[m]-K[0][m])/N)*N for m in 'wr'}
            print(ten,n,'lệch',{m:round(c[m]-K[0][m]-v.get(m,0)-(dx if m=='x' else 0),2) for m in('x','y','H','l','w','r','f')});K=K[1:]
        else:v=dict(w=0,r=0)
        for q in K:
            q=gio(q)
            if 'x' in q:q['x']=round(q['x']+dx,1)
            for m in 'wr':
                if m in q:q[m]=round(q[m]+v[m],3)
            R[n].append(q)
    for m in M:
        L=[gio(q) for q in F.get(m,[]) if q.get('t',q.get('t0',0))>=t0 and q.get('hit',q.get('t1',q.get('t',0)))<=t1+.05]
        for q in L:
            if m=='plants':q['x']=round(q['x']+dx,1)
        if T or L:R[m]=(R.get(m,[]) if T else [])+L
    R['tall']['wide']+=[gio(q) for q in F['tall'].get('wide',[])]
    T=round(T+t1-t0,3)
R['tall'].update(side=580,min=.53,max=.88)
ra['duration']=T;ra['music']=dict(bpm=132,acts=[dict(t=0,lvl=1),dict(t=5.7,lvl=2),dict(t=14.9,lvl=3)],end=round(T+6))
json.dump(ra,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1);print('dài',T)
