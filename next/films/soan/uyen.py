"""Làm uyển chuyển một dải mốc dựng từ các dáng tĩnh. Dáng đo từ ảnh chỉ cho biết tới đâu, không cho biết đi thế nào.
uyen(keys, contacts, ai): keys đã xếp theo giờ, mốc nào lấy từ kho dáng thì có `dang`. Mốc đúng lúc chạm giữ nguyên từng số.
1. Hai mốc liền cùng dáng: vượt đà ngay sau khi tới, rồi nhích ngược hướng đòn sắp ra (lấy đà). Không còn quãng đứng tượng.
2. Tay đi theo cung, không trượt thẳng từ điểm này sang điểm kia.
3. Vận kình giữ từ 0,25 giây: hai tay vẽ một vòng lớn, hông chìm dần. Trúng đòn gập người: loạng choạng lùi, gượng giơ tay, không đứng chờ.
4. Đấm: thân ngả ra lấy đà rồi đổ theo đòn, tay kia vươn ra nhắm lúc nén, giật về hông đúng lúc chạm. Đá: hai tay vung ngược chiều chân. Trúng đòn nhẹ: hai tay văng theo quán tính rồi mới về thủ."""
import math
TAY=('hF','hB')
VUOT,NGUOC=.2,.2                     # vượt đà, lấy đà: bao nhiêu phần quãng đường vừa đi, sắp đi
TRAN=dict(x=24,H=18,l=.16,hd=.16,tay=46)
def kep(v,m): return max(-m,min(m,v))
def lech(p,q,k,x=True):
    """Dáng p dời thêm k lần (p-q), có trần. Chân không đụng."""
    r={}
    for m in ('x','H','l','hd'):
        if m in p and m in q and (x or m!='x'):r[m]=round(p[m]+kep(k*(p[m]-q[m]),TRAN[m]),3)
    for m in TAY:
        if m in p and m in q:
            d=[k*(p[m][i]-q[m][i]) for i in (0,1)];L=math.hypot(*d) or 1;s=min(1,TRAN['tay']/L);r[m]=[round(p[m][i]+d[i]*s) for i in (0,1)]
    return r
DAM={'dam_mat','dam_bung','moc_bung','moc_ma','chuong','chuong_lung','quyen_xa','song_chuong'}
def the_dam(q,d):
    """Thế chân, hông, thân theo cự ly d (px, hông tới hông). Gần 235: chân hẹp, gối chùng, người dựng, khuỷu gập. Vừa 270: cung bộ. Xa 315: tấn dài, hông thấp, chân sau duỗi thẳng, cả người đổ theo tay."""
    u=max(0,min(1,(d-228)/88));n=lambda a,b,c:a+(b-a)*u*2 if u<.5 else b+(c-b)*(u*2-1)
    q.update(H=round(n(198,204,158)),l=round(n(-.02,.3,.64),3),hd=round(n(-.08,-.06,-.2),3),fF=[round(n(58,112,146)),0],fB=[-round(n(74,138,194)),0])
VAN={'ho','ho_tay','nap','ma_kep','chap_ma','doi_chuong'};GAP={'gap','gap_sau','quy','quy_om','day'}
NANG={'chuong','chuong_lung','quyen_xa','moc_ma','moc_cam'};# tay phụ: đòn nặng kéo khuỷu ra sau, nắm đấm sát hông; đòn nhanh gập che cằm. Không có kiểu buông lửng. Thân đổ tới thì hông nằm lùi sau vai, nên chỗ đặt tay phải tính theo độ ngả l.
def HIKITE(l): return [round(-112*math.tan(max(-.2,min(.62,l)))-26),124]
def CHE(l): return [round(54+46*math.sin(l)),-54]
def uyen(keys,contacts,ai,giu_tay=(),phong=(),kia=()):
    """giu_tay: [(t0,t1)] quãng tay đang nắm người kia, không đụng vào. phong: [(giờ, part)] đòn phóng khí, tính như đòn đánh."""
    danh=[c for c in contacts if c['by']==ai]+[dict(t=t,by=ai,part=m,to='xa') for t,m in phong];dinh=[c for c in contacts if c['by']!=ai and c['to'] in('pelvis','neck')]
    cham=lambda t,e=.03:any(abs(c['t']-t)<e for c in danh);nam=lambda t:any(a-.02<t<b+.02 for a,b in giu_tay)
    dat=lambda q:not q.get('y') and q.get('H',0)>110 and abs(q.get('r',0)%(2*math.pi))<.3
    them=[];N=len(keys)
    def cho(L,t):
        P=[q for q in L if 'x' in q]
        for a,b in zip(P,P[1:]):
            if a['t']<=t<=b['t']:return a['x']+(b['x']-a['x'])*(t-a['t'])/max(1e-6,b['t']-a['t'])
        return P[-1]['x']
    for c in danh:                                          # thế đấm theo cự ly thật lúc chạm
        if c.get('part') not in('handF','handB') or not kia:continue
        m=min(range(N),key=lambda j:abs(keys[j]['t']-c['t']));g=keys[m].get('dang')
        if abs(keys[m]['t']-c['t'])>.04 or not dat(keys[m]):continue
        d=320 if c['to']=='xa' else abs(keys[m]['x']-cho(kia,c['t']))
        for j in range(m,N):
            if keys[j].get('dang')!=g or keys[j]['t']-c['t']>.4:break
            if g in DAM:the_dam(keys[j],d)
            elif g=='moc_cam':keys[j].update(H=214 if j==m else 206,l=-.04 if j==m else -.14,fF=[64,0],fB=[-84,0])     # móc lên: đánh ở tầm gần, hai chân bật thẳng đẩy nắm tay lên
    def tim(j,buoc):
        while 0<=j<N and 'dang' not in keys[j]:j+=buoc
        return keys[j] if 0<=j<N else None
    goc=[dict(q) for q in keys]
    for i in range(N-1):
        p,q=goc[i],goc[i+1]
        if p.get('dang')!=q.get('dang') or 'dang' not in p or not dat(p) or not dat(q):continue
        dt=q['t']-p['t']
        if dt<.1:continue
        truoc=next((goc[j] for j in range(i-1,-1,-1) if goc[j].get('dang')!=p['dang']),None);sau=next((goc[j] for j in range(i+2,N) if goc[j].get('dang')!=p['dang']),None)
        if truoc and dt>=.12 and p['t']-truoc['t']<.5:
            them.append(dict(t=p['t']+min(.07,dt*.4),**lech(p,truoc,VUOT,not cham(p['t']))))
            if dt>.3:them.append(dict(t=p['t']+.2,**lech(p,truoc,-.06)))
        if sau and not cham(q['t']) and sau['t']-q['t']<.5 and dat(sau):keys[i+1].update(lech(q,sau,NGUOC))
        if dt>=.25 and p['dang'] in VAN and not nam(p['t']) and not nam(q['t']):
            at=lambda u:p['t']+dt*u;H=p.get('H',180)
            them+=[dict(t=at(.3),hF=[24,-164],hB=[-118,-64],H=H-2,l=round(p['l']-.14,3)),dict(t=at(.62),hF=[156,-44],hB=[-128,62],H=H-10,l=round(p['l']+.02,3))]
        if dt>=.25 and p['dang'] in GAP:
            at=lambda u:p['t']+dt*u;H=p.get('H',180);lui=-16*(1 if p.get('f',1)>=0 else -1)
            # ăn đòn xong loạng choạng lùi, gượng thẳng dậy, vung tay lấy đà xông vào lại: người trúng đòn có ý định, không làm bia
            them+=[dict(t=at(.3),x=round(p['x']+lui*2.6,1),H=H+6,l=round(p['l']-.42,3),hd=round(p.get('hd',0)-.2,3),hF=[128,-40],hB=[-70,70]),dict(t=at(.66),x=round(p['x']+lui*2.2,1),H=max(H,196),l=-.16,hd=.1,hF=[30,-96],hB=[112,-20])]
            if q['dang']!='quy':keys[i+1].update(x=round(q['x']-lui*.6,1),H=198,l=.26,hd=-.1,hF=[-76,-34],hB=[132,-24])
        if dt>=.28 and p['dang'] in('thu','cung','chuong_thu') and not any(p['t']-.02<c['t']<q['t']-.05 for c in contacts):
            at=lambda u:p['t']+dt*u;H=p.get('H',200);d=1 if p.get('f',1)>=0 else -1          # thủ mà vẫn di chuyển: lùi nửa bước hạ người, rồi nhích vào dứ tay
            them+=[dict(t=at(.36),x=round(p['x']-34*d,1),H=H-20,l=round(p['l']-.1,3),hF=[74,-76],hB=[104,-18]),dict(t=at(.7),x=round(p['x']+14*d,1),H=H+6,l=round(p['l']+.1,3),hF=[140,-30],hB=[46,34])]
    # tay phụ đối trọng tay đấm
    for c in danh:
        tay={'handF':'hB','handB':'hF'}.get(c.get('part'))
        if c['to'] in('handF','handB'):                    # gạt, đè tay thủ của đối phương: vươn tới, chặn rồi đè xuống mở đường cho tay kia
            s=.045 if c.get('part')=='handB' else 0;them+=[dict(t=c['t']-.1-s,**{c['part']:[70,-70]}),dict(t=c['t']-s,**{c['part']:[158,-26]}),dict(t=c['t']+.06-s,**{c['part']:[138,44]})];continue
        if not tay or nam(c['t']):continue
        m=min(range(N),key=lambda j:abs(keys[j]['t']-c['t']))
        g=goc[m].get('dang')
        if not dat(goc[m]) or g=='song_chuong' or (g or '').startswith('lt_'):continue          # song chưởng: hai tay cùng đẩy; lt_: chuỗi hai tay của tay.py đã ghi đủ
        nang=c.get('power')=='heavy' or c['to']=='xa' or g in NANG
        L=[q for q in keys if c['t']-.3<q['t']<c['t']-.07]
        if L:
            L[-1][tay]=[124,-50] if nang else [76,-54]      # đòn nặng: vươn ra nhắm đích; đòn nhanh: vẫn giữ thủ
            if c['to']!='xa':L[-1]['hF' if tay=='hB' else 'hB']=[-82,58]          # tay đánh kéo sâu ra sau hông, xoắn ngực nạp lực
            if 'l' in L[-1]:L[-1]['l']=round(L[-1]['l']-.16,3);L[-1]['H']=L[-1].get('H',200)-10
        if 'l' in keys[m]:keys[m]['l']=round(min(.62,keys[m]['l']+.12),3)
        if tay=='hF' and 'hB' in keys[m]:them.append(dict(t=c['t']-.045,hB=list(keys[m]['hB'])))          # engine cho tay sau trễ 0,045 giây: đấm tay sau phải tới sớm chừng đó
        l=keys[m].get('l',.2);dich=HIKITE(l) if nang else CHE(l);som=.085 if tay=='hB' else .045          # tay sau trễ 0,045 giây cộng lò xo: phải đi trước chừng đó thì đúng khung chạm mới tới hông
        if nang:them.append(dict(t=c['t']-som-.045,**{tay:[60,40]}))
        them.append(dict(t=c['t']-som,**{tay:dich}));keys[m][tay]=dich;them.append(dict(t=c['t']+.12,**{tay:dich}))
        for q in keys[m+1:]:                             # còn giữ dáng đòn thì tay phụ còn ghìm ở đó, không thả ra
            if q.get('dang')!=g or q['t']-c['t']>.4:break
            if g!='moc_ma' or tay!='hB':q[tay]=dich
    for c in danh:
        if c.get('part') not in('footF','footB') or nam(c['t']) or any(abs(q['t']-c['t'])<.03 and q.get('dang','').startswith(('da_x','da_y','da_bung','da_cao','da_sau','da_ha','da_suon','da_mat','dc_')) for q in goc):continue          # cú đá của da.py đã có tay
        them+=[dict(t=c['t']-.1,hF=[128,-72],hB=[70,-58]),dict(t=c['t']+.1,hF=[-34,84],hB=[-136,-16])]
    for c in dinh:
        if c.get('power')=='heavy':continue
        them+=[dict(t=c['t']+.07,hF=[146,-34],hB=[128,22]),dict(t=c['t']+.2,hF=[34,-104],hB=[-112,-52])]
    L=sorted(keys+them,key=lambda q:q['t']);G=[]
    for q in L:                                             # mốc thêm sát mốc cũ thì gộp, mốc cũ thắng
        if G and q['t']-G[-1]['t']<.018:
            a,b=(G[-1],q) if 'dang' in q else (q,G[-1]);G[-1]={**a,**b,'t':b['t']}
        else:G.append(q)
    cung=[]
    for m,dau in (('hF',-1),('hB',1)):                      # cung: tay trước vòng lên, tay sau vòng xuống
        P=[q for q in G if m in q]
        for p,q in zip(P,P[1:]):
            dt=q['t']-p['t'];dx,dy=q[m][0]-p[m][0],q[m][1]-p[m][1];d=math.hypot(dx,dy)
            if d<60 or not .07<=dt<=.45 or nam(p['t']) or any(c['t']-.03<q['t']<c['t']+.03 and c.get('part')=={'hF':'handF','hB':'handB'}[m] for c in danh):continue
            k=min(44,d*.24);nx,ny=-dy/d,dx/d
            if ny*dau<0 or abs(ny)<.2 and nx<0:nx,ny=-nx,-ny
            cung.append({'t':p['t']+dt*.48,m:[round(p[m][0]+dx*.5+nx*k),round(p[m][1]+dy*.5+ny*k)]})
    D={}
    for q in G+cung:
        t=round(q['t'],3);D.setdefault(t,{}).update(q,t=t)
    return [D[t] for t in sorted(D)]
