"""Thư viện đòn cắt từ bản tập 2 đã chốt (films/tap_2_c.json), kèm đạo diễn ghép trận. Tài liệu: docs/guides/THU_VIEN_DON.md.
python -X utf8 films/soan/kho_don.py                         liệt kê đòn
python -X utf8 films/soan/kho_don.py --sau ne_bon_quyen       đòn nào nối khít sau đòn này
python -X utf8 films/soan/kho_don.py tam_thu films/x.json     phim thử một đòn (thêm --doi: Xanh và Đỏ đổi vai)
Đòn lấy từ phim đã canh xong nên giữ nguyên giờ, chỗ đứng, độ khựng, máy quay, tiếng. Không chạy lại các lớp uyen, gon, nen_gio lên nó."""
import sys,os,json,copy,math,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import dao_dien
from dao_dien import TranDau,LOP,lat,ban_engine
GOC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');D=dict;N=2*math.pi
# tên: (phim, nhịp gốc, từ, tới, ai lấn, lực, nhóm, mô tả). Giờ tính từ đầu nhịp gốc, đặt ở chỗ cả hai chân chạm đất.
P2='tap_2_c'
DON={
 'da_xoay_truy_bo':  (P2,'phi_long',0,1.72,'b',5,'mở màn','Xanh lao tới đấm, Đỏ xoay lưng đạp trúng ngực, đuổi theo bổ gót, Xanh lộn thoát'),
 'bon_cuoc_lien':    (P2,'phi_long',1.72,2.68,'b',4,'combo chân','Bốn cước cùng một chân, cách 0,15 giây, vừa đá vừa lấn'),
 'bung_ong_mat_cho': (P2,'phi_long',2.68,4.30,'b',5,'combo chân','Xoay lưng đạp bụng, quét ống, đá mặt, chỏ lên cằm'),
 'lao_day_nguc':     (P2,'phi_long',4.30,5.08,'a',5,'trả đòn','Lao ngược lại, hai tay đẩy thẳng vào ngực, đối thủ văng xa'),
 'ban_phach_lon_gay':(P2,'dan_ban_phach',0,2.60,'a',5,'combo tay','Ba đấm, hạ tấn xốc bay lên trời. Người bị xốc mượn lực lộn vòng bổ gót xuống gáy'),
 'tam_thu':          (P2,'lien_quyen',0,1.32,'b',4,'combo tay','Tám đòn tay cách 0,1 tới 0,15 giây, hai cú cuối trúng thật'),
 'ba_cuoc_diem_chan':(P2,'ngu_cuoc',0,2.08,'a',4,'combo chân','Ba cú đá ép tới, cú sau hụt vì đối thủ điểm mũi chân lên ống chân rồi lướt đi'),
 'chui_tay_dam_nguc':(P2,'bai_vi',0,2.26,'b',4,'trả đòn','Đối thủ đấm hụt hai cú lớn, chui qua cánh tay đấm vào ngực hở, hai bên tách xa tụ kình'),
 'quet_nhun_dap':    (P2,'quet_tra',0,.96,'b',4,'đổi thế','Một bên quét sát đất, bên kia nhún qua rồi đạp từ trên xuống'),
 'xoay_lung_tong':   (P2,'quet_tra',.96,1.53,'a',4,'trả đòn','Xoay lưng đạp hậu ngay khi đối thủ vừa chạm đất'),
 'doi_ong_chan':     (P2,'doi_cuoc',0,1.32,'',4,'ngang sức','Ống chân chạm nhau ba lần, rồi hai bàn chân đạp thẳng vào nhau'),
 'ne_bon_quyen':     (P2,'ne_quyen',0,1.42,'a',5,'đòn nặng hụt','Bốn quyền cực nặng đều hụt sát người, bên né để lại tàn ảnh'),
 'ne_nen_bo_got':    (P2,'ne_quyen',1.42,2.68,'a',5,'đòn nặng hụt','Cú nện rồi cú bổ gót làm nứt sàn, đối thủ lộn tránh cả hai'),
 'hai_cuoc_bi_dam':  (P2,'la_han_lien_cuoc',0,1.22,'a',4,'combo chân','Đá ống, đá tầm giữa lấn tới, rồi bị thọc một đấm vào bụng'),
 'tong_got_lon_tranh':(P2,'la_han_lien_cuoc',1.22,1.95,'a',4,'đòn nặng hụt','Xoay lưng tống gót, đối thủ lộn ngược qua trên bàn chân'),
 'bon_cuoc_khong':   (P2,'do_lien_cuoc',0,1.84,'b',4,'trên không','Bốn thế đá không chạm đất, bên đỡ cày gót lùi nửa sân'),
 'ap_sat_muoi_hai':  (P2,'doi_cong',0,1.72,'',5,'ngang sức','Áp sát đổi mười hai đòn tay, mỗi bên bốn, rồi mỗi bên hai'),
 'hai_dam_dung_nhau':(P2,'doi_cong',1.72,2.28,'',5,'ngang sức','Hai nắm đấm nện thẳng vào nhau, cả hai trượt lùi'),
 'dap_tay_bat_troi': (P2,'dap_tay_len_troi',0,1.62,'a',5,'trên không','Đạp lên tay đối thủ bật qua đầu, bị hất gót ra sau bắt trúng giữa trời'),
 'rong_ho_va_cuoc':  (P2,'rong_nuot_ho',0,1.40,'',5,'linh vật','Hai bên vận kình, rồng và hổ hiện ra, hai bàn chân va nhau giữa trời'),
 'leo_vai_bo_cho':   (P2,'rong_nuot_ho',1.40,3.95,'b',5,'linh vật','Leo lên người bổ chỏ cùng thanh long, bên dưới đỡ mà khuỵu, rồi hất văng'),
 'chup_chan_len_troi':(P2,'kim_than',0,3.72,'a',5,'kết','Chụp cú đá bay, bị ủi lùi, quăng lên trời, phóng theo, bổ gót dìm xuống đất. Người thua nằm lại'),
 'ghi_dam_ket':      (P2,'kim_than',3.72,7.39,'a',5,'kết','Ghì người nằm đấm bảy cú, vận hổ, cú chót, nhảy ra chắp tay. Chỉ đặt ngay sau chup_chan_len_troi'),
}
# Nối thẳng nhau trong phim gốc, ghép liền là khít từng khung.
MACH={'mo_man':['da_xoay_truy_bo','bon_cuoc_lien','bung_ong_mat_cho','lao_day_nguc'],'quet_tra':['quet_nhun_dap','xoay_lung_tong'],'ne_quyen':['ne_bon_quyen','ne_nen_bo_got'],
      'la_han':['hai_cuoc_bi_dam','tong_got_lon_tranh'],'doi_cong':['ap_sat_muoi_hai','hai_dam_dung_nhau'],'rong_ho':['rong_ho_va_cuoc','leo_vai_bo_cho'],'ket':['chup_chan_len_troi','ghi_dam_ket']}
TAP_2=[t for m in ('mo_man','ban_phach_lon_gay','tam_thu','ba_cuoc_diem_chan','chui_tay_dam_nguc','quet_tra','doi_ong_chan','ne_quyen','la_han','bon_cuoc_khong','doi_cong','dap_tay_bat_troi','rong_ho','ket') for t in MACH.get(m,[m])]
_P={}
def phim(ten):
    if ten not in _P:_P[ten]=json.load(open(os.path.join(GOC,ten+'.json'),encoding='utf8'))
    return _P[ten]
def du(keys,t):
    """Đủ mọi trường ở giờ t. Số thì nội suy, chữ và cờ lấy mốc gần nhất phía trước."""
    q=D(t=t)
    for m in {m for k in keys for m in k}-{'t'}:
        L=[k for k in keys if m in k];a=[k for k in L if k['t']<=t+1e-6];b=[k for k in L if k['t']>t+1e-6]
        if not a:
            if m in('lon','face'):continue
            q[m]=copy.copy(b[0][m]);continue
        p=a[-1][m]
        if not b or isinstance(p,(str,bool)) or m in('lon','handF','handB','footF','footB','elbowF','elbowB'):q[m]=copy.copy(p);continue
        s=b[0][m];u=(t-a[-1]['t'])/(b[0]['t']-a[-1]['t']);tr=lambda x,y:round(x+(y-x)*u,4)
        q[m]=[tr(x,y) for x,y in zip(p,s)] if isinstance(p,list) else tr(p,s)
    return q
TIENG={'v_het_x':'v_het_d','v_het_d':'v_het_x'}
def doi_vai(c):
    """Xanh và Đỏ đổi vai: đòn của người này thành đòn của người kia. Tiếng người đổi theo."""
    c['a'],c['b']=c['b'],c['a'];L={'a':'b','b':'a'}
    for m,ds in c.items():
        if m in('a','b') or not isinstance(ds,list):continue
        for q in ds:
            if q.get('by') in L:q['by']=L[q['by']]
            s=q.get('sfx') or ''
            for x,y in TIENG.items():
                if s.startswith(x):q['sfx']=y+s[len(x):];break
            else:
                if s=='v_dau_x':q['sfx']='v_dau_d1'
                elif s.startswith('v_dau_d'):q['sfx']='v_dau_x'
    return c
def don(ten,doi=False,toc=1.,khong=()):
    """Một đòn dạng dict cho TranDau.nhip: giờ từ 0, Xanh ở x=0 nhìn phải. doi: đổi vai. toc: 1.1 là nhanh hơn một phần mười, nên giữ trong .92 tới 1.08. khong: loại hiệu ứng bỏ đi, ví dụ ('rong','ho')."""
    tep,nhip,u0,u1,ai,luc,nhom,mo=DON[ten];J=phim(tep);F=J['flow'];b=next(q for q in J['so'] if q['khoa'].split('#')[0]==nhip)
    k=lambda t:round(t*60)/60;t0=k(b['t0']+u0) if u0 else (0 if b is J['so'][0] else k(b['t0']));t1=k(min(b['t0']+u1,J['duration']))
    W=lambda t:round((t-t0)/toc,4);c={}
    ke=next((q['t0'] for q in J['so'] if q['t0']>b['t0']),99);het=ke-.02 if b['t1']-b['t0']-u1<.05 else t1-.02      # đòn hết cùng nhịp gốc thì ôm luôn khe nối phía sau
    for n in 'ab':
        K=[du(F[n],t0)]+[copy.deepcopy(q) for q in F[n] if t0+.004<q['t']<t1-.004]+[du(F[n],t1)];v=round(K[0].get('r',0)/N)*N
        for q in K:
            q['t']=W(q['t'])
            if 'r' in q:q['r']=round(q['r']-v,4)
        c[n]=K
    for m in LOP:
        L=[]
        for q in F.get(m,[]):
            a=q.get('t',q.get('t0'))
            if not t0-.02<=a<het or q.get('loai') in khong:continue       # việc thuộc đòn nào thì tính theo lúc nó bắt đầu, đuôi được phép lấn sang sau
            q=copy.deepcopy(q)
            for g in('t','t0','t1','draw','hit'):
                if g in q:q[g]=max(0,W(q[g]))
            for g in('den','bung'):
                if g in q:q[g]=round(q[g]/toc,4)
            if 'dap' in q:q['dap']=[[round(x/toc,3),y] for x,y in q['dap']]
            if m=='contacts':q['giu_cho']=True                                # chỗ đứng đã canh trong phim gốc, khâu tự canh không được kéo nữa
            L.append(q)
        c[m]=L
    c['_may']=[D(q,t=W(q['t'])) for q in [D([x for x in F['lens'] if x['t']<=t0+1e-6][-1],t=t0)]+[x for x in F['lens'] if t0+.02<x['t']<t1-.02]]
    c['_rong']=[D(q,t0=W(q['t0']),t1=W(q['t1'])) for q in F['tall']['wide'] if t0-.05<=(q['t0']+q['t1'])/2<t1-.05]
    if doi:doi_vai(c)
    g=c['a'][0]['x']
    for n in 'ab':
        for q in c[n]:
            if 'x' in q:q['x']=round(q['x']-g,1)
    for q in c['plants']:q['x']=round(q['x']-g,1)
    if c['b'][0]['x']<0:guong(c)
    ai={'a':'b','b':'a'}.get(ai,'') if doi else ai
    c.update(ten=ten,chot=True,ai=ai,luc=luc,dai=W(t1));return c
def guong(c):
    """Lật trái phải, kể cả máy quay và chỗ lệch của linh vật."""
    lat(c);c['_lat']=not c.get('_lat')
    for q in c['_may']:q['yaw']=-q['yaw']
    for q in c['phep']:
        if 'lx' in q:q['lx']=-q['lx']
    return c
def dau_cuoi(ten,doi=False):
    """Cự ly và độ cao lúc vào và lúc ra, để chọn đòn nối."""
    c=don(ten,doi);o=[]
    for i in(0,-1):a,b=c['a'][i],c['b'][i];o.append(D(cu_ly=abs(round(b['x']-a['x'])),cao_a=round(a.get('y',0)),cao_b=round(b.get('y',0)),H_a=round(a['H']),H_b=round(b['H'])))
    return o
def goi_y(ten,n=6):
    """Đòn khác nối sau `ten` ít phải lướt nhất. Trả [(độ lệch cự ly, tên, có đổi vai không)]."""
    r=dau_cuoi(ten)[1];L=[]
    for t in DON:
        if t==ten or t=='ghi_dam_ket':continue
        for d in(False,True):
            v=dau_cuoi(t,d)[0];L.append((abs(v['cu_ly']-r['cu_ly'])+.6*(abs(v['H_a']-r['H_a'])+abs(v['H_b']-r['H_b'])),abs(v['cu_ly']-r['cu_ly']),t,d))
    return [q[1:] for q in sorted(L)[:n]]
# ---------- đạo diễn ----------
GIO_LOP=('a','b','contacts','cues','lens','plants','grips','phep','chantruoc')
def ghep(BO,nguoc=False,**nen):
    """Ghép trận từ thư viện. BO=[('tam_thu',dict(the=-1,hoi=1,doi=False,y='vì sao có nhịp này')), ...] hoặc chỉ tên đòn. nguoc: Xanh bắt đầu ở bên phải, như tập 2. nen: khóa đặt thêm vào flow, ví dụ canh='vodang'.
    Mọi cài đặt hình, tiếng, luật khựng lấy từ tap_2_c. Máy quay và nới khung đi theo từng đòn. Trả về phim đầy đủ."""
    G=phim(P2);J={k:copy.deepcopy(v) for k,v in G.items() if k not in('flow','so')};F={k:copy.deepcopy(v) for k,v in G['flow'].items() if k not in GIO_LOP}
    BO=[(q,{}) if isinstance(q,str) else q for q in BO];CH=[don(t,k.get('doi',False),k.get('toc',1.),k.get('khong',())) for t,k in BO]
    c0=CH[0]
    if nguoc:guong(c0)
    T=TranDau(xa=c0['b'][0]['x']);T.a,T.b=[D(c0['a'][0],t=0)],[D(c0['b'][0],t=0)];cu=dao_dien.HOI;dao_dien.HOI=1250.
    for i,((ten,k),c) in enumerate(zip(BO,CH)):
        lien=i and G_lien(BO[i-1],BO[i])                                      # hai đòn vốn liền nhau trong phim gốc: nối thẳng, không chêm giây nào
        T.nhip(k.get('ma',[c['ten']]),c,k.get('luc',c['luc']),k.get('the',{'a':1,'b':-1}.get(c['ai'],0)),k.get('y',DON[ten][7]),cho=0 if lien or not i else .03,phan=.5,hoi=k.get('hoi'))
    dao_dien.HOI=cu
    F.update({m:[] for m in GIO_LOP});F.update(T.flow());F['tall']['wide']=[];M=[]
    for s,c in zip(T.so,CH):
        dau=1 if (T_x(T.b,s['t0'])-T_x(T.a,s['t0']))>0 else -1               # đang đứng ngược bên so với đòn gốc thì máy xoay ngược lại
        M+=[D(q,t=round(s['t0']+q['t'],3),yaw=round(q['yaw']*dau,3)) for q in c['_may']];F['tall']['wide']+=[D(q,t0=round(s['t0']+q['t0'],3),t1=round(s['t0']+q['t1'],3)) for q in c['_rong']]
    M.sort(key=lambda q:q['t']);cu=None;L=[]
    for q in M:                                                               # máy có quán tính: chỗ nối hai đòn không xoay quá .55 rad mỗi giây
        if cu:
            if q['t']-cu['t']<.02:continue
            m=max(.02,.55*(q['t']-cu['t']));q['yaw']=round(max(cu['yaw']-m,min(cu['yaw']+m,q['yaw'])),3)
        L.append(q);cu=q
    L[0]['t']=0;L.append(D(L[-1],t=round(T.t+1.5,3)));F['lens']=L
    for n in 'ab':
        o={}
        for q in F[n]:o.setdefault(round(q['t'],4),{}).update(q)
        F[n]=[o[t] for t in sorted(o)]
    for q in F['contacts']:q['t']=round(round(q['t']*60)/60-.0002,4)
    F.update(nen);duoi=.58 if BO[-1][0]=='ghi_dam_ket' else .6
    J.update(ban=ban_engine(),so=[D(khoa=q['khoa'],t0=q['t0'],t1=q['t1'],h=q['h']) for q in T.so],duration=round(T.t+duoi,3),flow=F)
    for a in J['actors']:a['x']=F[a['id']][0]['x']
    J['ke_hoach']=[D(don=s['ten'],t0=s['t0'],t1=s['t1'],the=s['the'],luc=s['luc'],hoi=s['hoi'],y=s['y']) for s in T.so];return J
def T_x(L,t):return dao_dien.tai(L,t)['x']
def G_lien(p,q):
    """Hai đòn có vốn liền nhau trong phim gốc không (cùng phim, cùng vai, cùng tốc độ)."""
    A,B=DON[p[0]],DON[q[0]];return A[:2]==B[:2] and abs(A[3]-B[2])<.001 and bool(p[1].get('doi'))==bool(q[1].get('doi')) and p[1].get('toc',1.)==q[1].get('toc',1.)
def dung(BO,tep,sau=None,**nen):
    """Dùng ở cuối kịch bản: dung(BO,__file__,canh='vodang'). Chạy được với lam_phim.py. --soat: in bảng nhịp và soát theo chuẩn tập 2."""
    import bien_kich
    if '--soat' in sys.argv:J=ghep(BO,**nen);print(bien_kich.bang(J));print('\nNhắc:','; '.join(bien_kich.soat(BO)) or 'không có');sys.exit()
    J=ghep(BO,**nen)
    if sau:sau(J)
    json.dump(J,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1);print([(q['khoa'],q['t0'],q['t1']) for q in J['so']])
if __name__=='__main__':
    A=[x for x in sys.argv[1:] if x[:2]!='--']
    if '--sau' in sys.argv:
        for lech,t,d in goi_y(A[0],10):print(f"lệch {lech:3} px  {t:20} {'(đổi vai) ' if d else ''}{DON[t][7]}")
    elif len(A)==2:
        J=ghep([(A[0],D(doi='--doi' in sys.argv))]);json.dump(J,open(A[1],'w',encoding='utf8'),ensure_ascii=False);print(A[1],J['duration'],'giây')
    else:
        nhom=None
        for t,q in sorted(DON.items(),key=lambda x:x[1][6]):
            if q[6]!=nhom:nhom=q[6];print(f'\n{nhom.upper()}')
            v,r=dau_cuoi(t);print(f"  {t:20} {q[3]-q[2]:.2f}s  {({'a':'Xanh','b':'Đỏ'}.get(q[4],'cân')):4} lực {q[5]}  cự ly vào {v['cu_ly']:3} ra {r['cu_ly']:3}  {q[7]}")
