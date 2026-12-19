"""Biên kịch học theo tập 2: đo nhịp một phim, so với tập 2, soát bảng nhịp, đề xuất nháp. Tài liệu: docs/guides/THU_VIEN_DON.md.
python -X utf8 films/soan/bien_kich.py --do films/x.json                so nhịp phim x với tập 2
python -X utf8 films/soan/bien_kich.py --nhap 32 --thang a --hat 3      nháp bảng nhịp 32 giây, Xanh thắng. Đổi số hat thì ra nháp khác
Số của tập 2 là một mẫu người xem thích, không phải luật vật lý. Lệch thì xem lại lý do, đừng sửa phim chỉ để đẹp số."""
import sys,os,json,random,statistics as st
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import kho_don as K
D=dict;TRUNG=('neck','pelvis','head')
def do(J):
    """Đo nhịp trên tệp phim, không mở trình duyệt."""
    F=J['flow'];C=sorted(F['contacts'],key=lambda q:q['t']);cuoi=C[-1]['t'];T=[q['t'] for q in C]
    hut=[q['t'] for q in F['cues'] if q.get('sfx')=='vut' and not any(q['by']==c['by'] and -.02<=c['t']-q['t']<.24 for c in C)]
    viec=sorted(T+hut);tr=[q for q in C if q['to'] in TRUNG];nang=[q['t'] for q in C if q.get('nang') or q.get('power')=='heavy']
    chuoi=dai=0;ai=None;tu=0                                                 # một bên đánh trúng liền, không tính khúc kết từ 80% trở đi
    for q in tr:
        if q['t']>cuoi*.8:break
        if q['by']!=ai:ai,tu=q['by'],q['t']
        dai=max(dai,q['t']-tu)
    xa=lambda t:abs(K.T_x(F['a'],t)-K.T_x(F['b'],t));nhip=[q['t1']-q['t0'] for q in J['so']]
    tay=[xa(q['t']) for q in C if str(q.get('part')).startswith('hand')];chan=[xa(q['t']) for q in C if str(q.get('part')).startswith('foot')]
    bay=sum(max(K.du(F[n],t/10).get('y',0) for n in 'ab')>60 for t in range(int(cuoi*10)))/max(1,int(cuoi*10))
    return D(dai=round(J['duration'],1),nhip_giua=round(st.median(nhip),2),cham_moi_giay=round(len(C)/cuoi,2),viec_moi_giay=round(len(viec)/cuoi,2),
     trung_dau=round(tr[0]['t'],2) if tr else 99,viec_5s=sum(t<=5 for t in viec),quang_vang=round(max(b-a for a,b in zip([0]+viec,viec)),2),
     mot_ben=round(dai,1),trung_a=sum(q['by']=='a' for q in tr),trung_b=sum(q['by']=='b' for q in tr),nang=len(nang),khung_khung=sum(q.get('stop',0) for q in F['cues']),
     cu_ly_tay=round(st.median(tay)) if tay else 0,cu_ly_chan=round(st.median(chan)) if chan else 0,phan_tren_khong=round(bay*100))
CHU=D(dai='độ dài, giây',nhip_giua='một nhịp dài (giữa), giây',cham_moi_giay='cú chạm mỗi giây',viec_moi_giay='đòn mỗi giây, kể cả hụt',trung_dau='cú trúng đầu tiên, giây',viec_5s='số đòn trong 5 giây đầu',
 quang_vang='quãng dài nhất không có đòn, giây',mot_ben='một bên trúng liền lâu nhất, giây',trung_a='Xanh trúng',trung_b='Đỏ trúng',nang='cú nặng',khung_khung='tổng số khung khựng',cu_ly_tay='cự ly đòn tay (giữa), px',cu_ly_chan='cự ly đòn chân (giữa), px',phan_tren_khong='% thời gian có người trên không')
# khóa: (chiều xấu, cho lệch). chiều: -1 thấp hơn là đáng ngại, 1 cao hơn là đáng ngại, 0 cả hai
NGUONG=D(nhip_giua=(1,.5),cham_moi_giay=(-1,.3),viec_moi_giay=(-1,.3),trung_dau=(1,.3),viec_5s=(-1,2),quang_vang=(1,.4),mot_ben=(1,1.),khung_khung=(1,12),cu_ly_tay=(0,60),cu_ly_chan=(0,60))
_C=None
def chuan():
    """Số đo của tập 2, tính lại từ phim gốc mỗi lần chạy nên không bao giờ cũ."""
    global _C
    if _C is None:_C=do(K.phim('tap_2_c'))
    return _C
def so(J):
    """So với tập 2. Trả [(tên, số phim này, số tập 2, lời nhắc hoặc '')]."""
    a,b=do(J),chuan();o=[]
    for k in b:
        ch=''
        if k in NGUONG:
            d,n=NGUONG[k];v=a[k]-b[k]
            if d<=0 and v<-n:ch='thấp hơn tập 2'
            if d>=0 and v>n:ch='cao hơn tập 2'
        o.append((CHU[k],a[k],b[k],ch))
    return o
def soat(BO):
    """Soát bảng nhịp trước khi dựng hình. BO như kho_don.ghep. Trả danh sách lời nhắc, rỗng là ổn."""
    BO=[(q,{}) if isinstance(q,str) else q for q in BO];ten=[t for t,_ in BO];o=[];L=lambda t,k:K.don(t,k.get('doi',False))
    lap=sorted({t for t in ten if ten.count(t)>1})
    if lap:o.append('lặp đòn: '+', '.join(lap))
    C=[L(t,k) for t,k in BO];ai=[k['the']>0 and 'a' or k['the']<0 and 'b' or '' if 'the' in k else c['ai'] for (t,k),c in zip(BO,C)]
    if not any(q['t']<1. and q['to'] in TRUNG for q in C[0]['contacts']):o.append(f'{ten[0]}: không có cú trúng thật trong giây đầu')
    chay=0;t=0;tong=sum(c['dai'] for c in C)
    for i,c in enumerate(C):
        chay=chay+c['dai'] if i and ai[i]==ai[i-1] and ai[i] else c['dai'];t+=c['dai']
        if chay>5.2 and 5.2<t<tong*.8:o.append(f"{ten[i]}: {'Xanh' if ai[i]=='a' else 'Đỏ'} lấn liền {chay:.1f} giây, nên đổi bên")
        if not i:continue
        p,q=C[i-1],c;lech=abs(abs(p['b'][-1]['x']-p['a'][-1]['x'])-abs(q['b'][0]['x']-q['a'][0]['x']))
        if lech>330:o.append(f'{ten[i-1]} → {ten[i]}: cự ly lệch {lech:.0f} px, phải lướt lâu. Chọn đòn khác bằng kho_don.py --sau {ten[i-1]}')
        if K.DON[ten[i]][6]==K.DON[ten[i-1]][6] and not K.G_lien(BO[i-1],BO[i]):o.append(f'{ten[i-1]} → {ten[i]}: hai nhịp liền cùng loại "{K.DON[ten[i]][6]}"')
        if q['ten']=='ghi_dam_ket' and p['ten']!='chup_chan_len_troi':o.append('ghi_dam_ket phải đứng ngay sau chup_chan_len_troi, vì người thua đang nằm')
        if p['ten']=='chup_chan_len_troi' and q['ten']!='ghi_dam_ket':o.append('sau chup_chan_len_troi người thua nằm dưới đất, đòn kế phải là ghi_dam_ket')
    if K.DON[ten[-1]][6]!='kết':o.append('chưa có nhịp kết')
    return o
def bang(J):
    o=[f"{i+1:2} | {q['t0']:.1f}– {q['t1']:.1f} | hồi {q['hoi']} | {q['don']:20} | lực {q['luc']} | thế {q['the']:+d} | {q['y']}" for i,q in enumerate(J['ke_hoach'])]      # phe_binh.py đọc đúng dạng này để chấm T1, T2
    o+=['','So với tập 2']+[f'  {t:42} {a:>7} | tập 2 {b:>7}  {c}' for t,a,b,c in so(J)];return '\n'.join(o)
def nhap(giay=32,thang='a',hat=1,lan=3000):
    """Nháp bảng nhịp theo khung truyện tập 2: bên thua mở màn thắng thế, bị trả đòn, giằng co đổi bên, đáy, lật và kết.
    Phần giữa chọn ngẫu nhiên rồi giữ bản nối êm nhất. Đây là chỗ bắt đầu để người sửa, chưa phải kịch bản."""
    R=random.Random(hat);d=thang=='b';mo=[(t,d) for t in K.MACH['mo_man']];day=[(t,d) for t in K.MACH['rong_ho']];ket=[(t,d) for t in K.MACH['ket']]
    dung={t for t,_ in mo+day+ket};kho=[['ban_phach_lon_gay'],['tam_thu'],['ba_cuoc_diem_chan'],['chui_tay_dam_nguc'],K.MACH['quet_tra'],['doi_ong_chan'],K.MACH['ne_quyen'],K.MACH['la_han'],['bon_cuoc_khong'],K.MACH['doi_cong'],['dap_tay_bat_troi']]
    V={(t,x):(lambda c:(abs(c['b'][0]['x']-c['a'][0]['x']),abs(c['b'][-1]['x']-c['a'][-1]['x']),c['ai'],c['dai']))(K.don(t,x)) for t in K.DON for x in(False,True)}
    con=giay-sum(V[q][3] for q in mo+day+ket)-.6
    if con<2:raise SystemExit('ngắn quá: mở màn, đáy và kết đã chiếm 17 giây, cần từ 20 giây trở lên')
    tot=None
    for _ in range(lan):
        P=R.sample(kho,len(kho));g=[];s=0
        for m in P:
            x=R.random()<.5;l=sum(V[(t,x)][3] for t in m)
            if s+l<=con+.7:g+=[(t,x) for t in m];s+=l
        L=mo+g+day+ket;phat=abs(con-s)*60
        for p,q in zip(L,L[1:]):
            phat+=abs(V[p][1]-V[q][0])*.5
            if V[p][2]==V[q][2]!='' and q in g and p[0] not in mo:phat+=170
            if K.DON[p[0]][6]==K.DON[q[0]][6] and not K.G_lien((p[0],D(doi=p[1])),(q[0],D(doi=q[1]))):phat+=200
        ben=[V[q][2] for q in g];phat+=60*abs(ben.count('a')-ben.count('b'))
        if tot is None or phat<tot[0]:tot=(phat,L)
    H=['mở màn']*3+['trả đòn']+['giằng co']*(len(tot[1])-8)+['đáy']*2+['lật và kết']*2
    return [(t,D(doi=x,y=f'{h}: {K.DON[t][7]}')) for (t,x),h in zip(tot[1],H)]
if __name__=='__main__':
    A=sys.argv[1:];lay=lambda k,m:type(m)(A[A.index(k)+1]) if k in A else m
    if '--do' in A:
        for t,a,b,c in so(json.load(open(lay('--do',''),encoding='utf8'))):print(f'{t:42} {a:>7} | tập 2 {b:>7}  {c}')
    else:
        B=nhap(lay('--nhap',32),lay('--thang','a'),lay('--hat',1));print('BO=['+',\n    '.join(f"('{t}',dict(doi={k['doi']}))" for t,k in B)+']\n');J=K.ghep(B);print(bang(J));print('\nNhắc:','; '.join(soat(B)) or 'không có')
