# Đoạn di chuyển có động tác trung gian (19/12/2026, người dùng chê khinh công còn đơ).
# Kịch bản chỉ ghi dáng 'chay' với hai chân đảo; tệp này thay các quãng đó bằng chuỗi đạp đất, lướt, thu gối, hãm. Chạy trên F=J['flow'] sau khi dựng, không đụng mốc gần điểm chạm.
#   Đỏ (khinh công): đạp một cái, người nằm dài lướt sát đất, hai tay thả xuôi ra sau như cánh, gối thu qua, hãm bằng gót và ngửa lưng.
#   Xanh (nặng): chạy dậm, hông nhấp nhô, tay vung chéo chân, vai xoay, hãm bằng cả hai chân cày.
D=dict
NOI=((.62,150),(.34,178))             # NOI: dáng lướt nối nhịp do dao_dien.nhip() tự chèn
KC={'dap': D(y=0, H=142,l=.66,hd=-.3, hF=[-56,74], hB=[-128,18],fF=[34,0],  fB=[-176,0]),
    'luot':D(y=30,H=182,l=.92,hd=-.56,hF=[-104,34],hB=[-146,-34],fF=[150,96],fB=[-196,104]),
    'thu': D(y=20,H=186,l=.5, hd=-.3, hF=[30,70],  hB=[-96,52], fF=[-50,60],fB=[96,104]),
    'ham': D(y=0, H=140,l=-.16,hd=.12,hF=[122,-44],hB=[-84,-70],fF=[150,0], fB=[-70,0])}
NG={'dap': D(y=0, H=158,l=.5, hd=-.2, hF=[104,-30],hB=[-112,70],fF=[40,0],  fB=[-150,0]),
    'luot':D(y=12,H=196,l=.44,hd=-.2, hF=[20,30],  hB=[-30,40], fF=[112,92],fB=[-140,60]),
    'thu': D(y=0, H=166,l=.36,hd=-.1, hF=[-104,74],hB=[112,-26],fF=[-70,40],fB=[84,0]),
    'ham': D(y=0, H=136,l=-.06,hd=.06,hF=[96,-20],hB=[40,30],  fF=[140,0], fB=[-120,0])}
def danh_dau(f):
    """Bọc một nhịp: ghi dấu các mốc dáng 'chay' để di_chuyen() tìm lại được sau khi uyen.py đã nắn số."""
    def h():
        m=f()
        for n in 'ab':
            for q in m[n]:
                if q.get('dang')=='chay':q['chay_']=1
        return m
    h.__name__,h.__doc__=f.__name__,f.__doc__;return h
def _chay(q): return 'l' in q and 'H' in q and (q.get('chay_') or any(abs(q['l']-l)<.001 and q['H']==H for l,H in NOI) and 'fF' in q)
def di_chuyen(F,kieu=None,giua=240,in_=False):
    """kieu: {'a':bộ dáng,'b':bộ dáng}. giua: mỗi bước dài chừng này px."""
    kieu=kieu or D(a=NG,b=KC);ra=[]
    for n in 'ab':
        L=F[n];P=[q for q in L if 'x' in q];cham=[c['t'] for c in F['contacts']];i=0;doan=[]
        while i<len(P):
            if not _chay(P[i]) or (P[i].get('y') or 0)>6:i+=1;continue
            j=i
            while j+1<len(P) and _chay(P[j+1]) and (P[j+1].get('y') or 0)<=6:j+=1
            doan.append((P[max(0,i-1)],P[min(len(P)-1,j+1)],P[i:j+1]));i=j+1
        gop=[]
        for s,e,g in doan:
            if gop and s['t']<=gop[-1][1]['t']+.001 and (e['x']-s['x'])*(gop[-1][1]['x']-gop[-1][0]['x'])>0 and not any(gop[-1][2][0]['t']<c<g[-1]['t'] for c in cham):gop[-1]=(gop[-1][0],e,gop[-1][2]+g)
            else:gop.append((s,e,g))
        for s,e,g in gop:
            t0,t1=s['t'],e['t']
            for c in cham:                                             # chừa quanh điểm chạm
                if t0-.02<=c<=(t0+t1)/2:t0=max(t0,c+.1)
                elif (t0+t1)/2<c<=t1+.02:t1=min(t1,c-.14)
            x=lambda t:next((p['x']+(q['x']-p['x'])*(t-p['t'])/max(1e-6,q['t']-p['t']) for p,q in zip(P,P[1:]) if p['t']<=t<=q['t']),e['x'])
            dx=x(t1)-x(t0)
            if t1-t0<.13 or abs(dx)<70:continue
            f=1 if dx>0 else -1;mat=next((q.get('f') for q in reversed(P) if q['t']<=g[0]['t']+.001 and q.get('f')),1)
            if mat*f<0 and not any((q.get('f') or 0)*f>0 for q in g):continue      # lùi mà vẫn nhìn địch: để nguyên
            buoc=max(1,min(3,round(abs(dx)/giua),int((t1-t0)/.26) or 1));U=[];dt=t1-t0
            if dt<.2:U=[(.5,'luot')]                                    # quãng ngắn thì ít dáng: mốc dày hơn .07 giây là giật chứ không mềm
            elif dt<.3:U=[(.16,'dap'),(.6,'luot')]
            else:
              for b in range(buoc):U+=[((b+.12)/buoc,'dap'),((b+.5)/buoc,'luot'),((b+.84)/buoc,'thu')]
            if dt>.34 and abs(dx)>170:U[-1]=(.9,'ham')
            z=next((q['z'] for q in reversed(P) if q['t']<=t0 and 'z' in q),0);bo=kieu[n]
            moi=[]
            for k,(u,ten) in enumerate(U):
                t=t0+(t1-t0)*u;q=D(bo[ten],t=round(t,4),x=round(x(t),1),f=f,r=s.get('r',0),w=0,nhin=0,duoi=0,goi=0,face='grit')
                if n=='a' and (k//3)%2:q['hF'],q['hB']=q['hB'],q['hF']                # bước chẵn đổi bên tay chân
                if (k//3)%2 and ten!='ham':q['fF'],q['fB']=q['fB'],q['fF']
                if any('z' in p for p in g):q['z']=round(z+(e.get('z',z)-z)*u,1)
                moi.append(q)
            giu=[q for q in L if not (t0+.001<q['t']<t1-.001)];L=F[n]=sorted(giu+moi,key=lambda q:q['t']);P=[q for q in L if 'x' in q]
            ra.append((n,round(t0,2),round(t1,2),round(dx),buoc))
    for n in 'ab':
        for q in F[n]:q.pop('chay_',None)
    if in_:print('di chuyển:',ra)
    return F
def go_co(F):
    """Cờ nhin, duoi, goi của cú đá xoay phải tự tắt ở dáng kế. lam_nang() xóa mất mốc tắt nên cờ kẹt tới hết phim: lưng Xanh thành que, gối sau gập ngược (DC-100)."""
    for n in 'ab':
        for q in F[n]:
            if 'x' in q and 'H' in q and 'l' in q:
                for m in('nhin','duoi','goi'):q.setdefault(m,0)
    return F
