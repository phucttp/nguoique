"""Dọn chuyển động thừa: cử động nào cũng phải có việc (người dùng, 19/12/2026: "tay cứ đưa qua đưa lại như con lắc").
gon(F): gọi sau cùng, khi mọi lớp khác đã chèn mốc xong. Tay chỉ được đổi hướng khi nạp đòn, đánh, đỡ, nắm, hoặc chống đất. Hông không nhích tới nhích lui giữa hai việc.
Đo bằng tools/film/do_lac.py."""
import math
NAP,GHIM=.24,.1                       # giây trước và sau điểm chạm mà tay đang làm việc
def _viec(F,n,tay):
    """Các quãng tay này đang có việc."""
    W=[(g['t0']-.12,g['t1']+.08) for g in F.get('grips',[])+[p for p in F.get('plants',[]) if p['by']==n and p['part']==tay]]
    W+=[(q['t']-.16,q['t']+.2) for q in F.get('cues',[]) if q.get('sfx')=='vut' and q['by']==n]      # đòn hụt không có điểm chạm nhưng có tiếng vút: vẫn là một đòn, không được xóa (DC-106)
    for c in F['contacts']:
        t=c['t']
        if c['by']==n:W.append((t-NAP,t+GHIM) if c.get('part')==tay else (t-.02,t+.02))       # tay phụ và tay khi đá: chỉ giữ dáng đúng lúc chạm
        elif c['to'] in('handF','handB'):W.append((t-.1,t+GHIM))                                   # đang đỡ
        else:W.append((t-.01,t+.12))                                                             # trúng đòn: văng tay một lần
    return W
def _dao(a,b,c):
    """b là chỗ quay đầu giữa a và c: trả biên độ nhỏ hơn của hai phía, không quay đầu thì 0."""
    u=[b[0]-a[0],b[1]-a[1]];v=[c[0]-b[0],c[1]-b[1]];m,k=math.hypot(*u),math.hypot(*v)
    return min(m,k) if m>8 and k>8 and (u[0]*v[0]+u[1]*v[1])/(m*k)<-.15 else 0
def gon(F):
    bo=0
    for n in 'ab':
        K=F[n];than=[q for q in K if 'H' in q]
        def nen(t):
            """Dáng thân gần giờ t: nằm, bò hoặc đang lộn thì tay chống hoặc văng, không đụng."""
            q=min(than,key=lambda q:abs(q['t']-t));return q['H']<105 or abs(q.get('r',0)%(2*math.pi))>.4 and abs(q.get('r',0)%(2*math.pi)-2*math.pi)>.4
        for tay in('hF','hB'):
            W=_viec(F,n,'hand'+tay[1]);giu=lambda q:any(a<=q['t']<=b for a,b in W) or 'x' in q and nen(q['t'])      # đang lộn: dáng người viết thì giữ, mốc tay máy tự chèn (không có x) thì bỏ
            while True:
                L=[q for q in K if tay in q];xau=[]
                for a,b,c in zip(L,L[1:],L[2:]):
                    d=_dao(a[tay],b[tay],c[tay])
                    if d and not giu(b):xau.append((d,b['t'],b))
                if not xau and L:                            # vòng cung nhiều mốc: từng mốc không quay đầu nhưng cả vòng đi ra rồi về
                    goc=xa=L[0];kc=lambda p,q:math.hypot(p[tay][0]-q[tay][0],p[tay][1]-q[tay][1])
                    for q in L[1:]:
                        if kc(q,goc)>=kc(xa,goc):xa=q
                        elif kc(q,xa)>50 and kc(xa,goc)>50:
                            if _dao(goc[tay],xa[tay],q[tay]) and not giu(xa):xau.append((0,xa['t'],xa))
                            goc=xa;xa=q
                if not xau:break
                min(xau,key=lambda q:q[:2])[2].pop(tay);bo+=1
        W=[(c['t']-.2,c['t']+.2) for c in F['contacts']]
        while True:                                          # hông: nhích dưới 60 px rồi quay lại là thừa
            xau=None
            L=[q for q in K if 'x' in q]
            for a,b,c in zip(L,L[1:],L[2:]):
                u,v=b['x']-a['x'],c['x']-b['x'];m=min(abs(u),abs(v))
                if u*v<0 and 4<m<60 and not b.get('y') and not any(p<=b['t']<=q for p,q in W):
                    s=(b['t']-a['t'])/max(1e-6,c['t']-a['t']);moi=round(a['x']+(c['x']-a['x'])*s,1)
                    if abs(moi-b['x'])>1:b['x']=moi;xau=b;bo+=1;break
            if not xau:break
        F[n]=[q for q in K if len(q)>1]
    print('gon: bỏ',bo,'mốc thừa')
def duoi_som(F,ai='b',som=.065,lui=28,tru=(),rieng=()):
    """Tay tới trễ vài khung so với mốc, nên mốc duỗi phải sớm hơn giờ chạm; đúng giờ mới duỗi thì lúc chạm khuỷu còn gập và khâu canh kéo cả người sát vào (DC-78, DC-105). tru: giờ các cú nắm, bỏ qua. lui: px người đánh đứng xa thêm quanh lúc chạm."""
    kia='a' if ai=='b' else 'b';cho=lambda n,t:min((q for q in F[n] if 'x' in q),key=lambda q:abs(q['t']-t))['x']
    for c in F['contacts']:
        if c['by']!=ai or c.get('part') not in('handF','handB') or any(abs(c['t']-t)<.02 for t in tru):continue
        m='h'+c['part'][-1];T=c['t'];som_=next((s for t,s in rieng if abs(t-T)<.02),som);L=[q for q in F[ai] if m in q and T-.09<q['t']<T+.03]
        if not L:continue
        dich=max(L,key=lambda q:math.hypot(*q[m]))[m];k=178/max(1,math.hypot(*dich));dich=[round(v*max(1,k),1) for v in dich]      # vươn hết tầm 180
        nap=[q for q in F[ai] if m in q and T-som_-.07<q['t']<T-.06 and q is not L[-1] and q[m]!=dich and math.hypot(q[m][0]-dich[0],q[m][1]-dich[1])>60]      # mốc giơ tay nằm quá sát: đẩy sớm lên
        if nap:F[ai].append({'t':round(T-som_-.07,3),m:nap[-1][m]});nap[-1].pop(m)
        for q in F[ai]:
            if m in q and T-som_-.03<q['t']<T+.05:q.pop(m)
        d=1 if cho(ai,T)>cho(kia,T) else -1
        for q in F[ai]:
            if 'x' in q and abs(q['t']-T)<.1:q['x']=round(q['x']+d*lui*(1-abs(q['t']-T)/.1)**.5,1)
        F[ai]=sorted([q for q in F[ai] if len(q)>1]+[{'t':round(T-som_,3),m:dich},{'t':round(T+.03,3),m:list(dich)}],key=lambda q:q['t'])
