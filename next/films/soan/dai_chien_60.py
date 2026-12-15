# ĐẠI CHIẾN THIẾU LÂM - TINH TÚC, bản gọn 60 giây cho điện thoại, ba hồi. Dùng lại chiêu của dai_chien.py, hiệu ứng gọn `flow.gon` (DC-37).
#   python -X utf8 films/soan/dai_chien_60.py films/dai_chien_60.json
import json,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tuyet_chieu as C
from dao_dien import TranDau,ap_chinh,ban_engine
from than import giu
def gon_lai(*moc):
    """Nén quãng đứng chờ trong một chiêu: moc là (từ giây, hệ số). Mọi mốc sau đó dồn lại theo (luật N3 của DIRECTOR_BIBLE)."""
    def f(t):
        for tu,he in moc:
            if t>tu:t=tu+(t-tu)*he
        return round(t,3)
    def sua(c):
        for m,L in c.items():
            for q in L if isinstance(L,list) else ():
                if isinstance(q,dict):
                    for g in('t','t0','t1'):
                        if g in q:q[g]=f(q[g])
    return sua
def cat(T):
    def sua(c):
        for m,L in c.items():
            if isinstance(L,list):c[m]=[q for q in L if not isinstance(q,dict) or q.get('t',q.get('t0',0))<=T]
    return sua
def gong(giay,*moc):                              # vận kình: giảm thời gian hình gần như đứng yên
    nen=gon_lai(*moc)
    def sua(c):
        nen(c)
        for q in c['danh']:q['hinh']=giay
    return sua
D=k=dict;T=TranDau(xa=1150);T.mot_dao=True;NHANH=1.17
def N(ma,c,*p,**q): q['toc']=q.get('toc',1.)*(1. if 'TL15' in ma else 1.1 if 'TT-C' in ma else NHANH);q.setdefault('cho',.03);return T.nhip(ma,c,*p,**q)
moc=lambda ten:next(b for b in T.so if b['ten']==ten)
def day_ra(c):                                    # mũi cuối trúng thì Đỏ bật hẳn ra khỏi đầu côn
    m=max(q['t'] for q in c['contacts'])
    for q in c['b']:
        if 'x' in q and q['t']>m:q['x']+=110*min(1,(q['t']-m)/.15)
def bay_cao(c):                                   # Đỏ vọt hẳn qua đầu Xanh, lưỡi đao không quét ngang mặt
    for q in c['b']:
        if .39<q['t']<.82:q['y']=q.get('y',0)+110*math.sin(math.pi*(q['t']-.39)/.43);q['x']+=40
def ba_con(c):                                    # bổ xong thì giơ côn lên lại theo đường cũ, không quay trọn vòng ra sau lưng rồi mới bổ (DC-21)
    W={.94:-1.0,1.06:-2.3,1.15:-2.7}
    for q in c['a']:
        if 'w' not in q:continue
        k=next((v for t,v in W.items() if abs(q['t']-t)<.01),None)
        if k is not None:q['w']=k
        elif q['t']>1.2:q['w']=round(q['w']-6.2832,3)
    # ba côn nặng dần (DC-23): đỡ, khuỵu nhẹ → sụm gối → quỵ hẳn; khựng, giật máy, nứt sàn lớn dần
    for q,(fz,kk) in zip(sorted(c['contacts'],key=lambda q:q['t']),((3,12),(4,20),(6,32))):q.update(freeze=fz,kick=kk,power='heavy')
    SUM={.78:D(H=124,l=.12,hd=-.05,fF=[150,0],fB=[-190,0]),1.42:D(H=100,l=.18,hd=.15,fF=[150,0],fB=[-150,34]),1.97:D(H=78,l=.28,hd=.3,hF=[60,-60],hB=[120,-40],w=-.5,fF=[130,0],fB=[-120,46],face='hurt')}
    for q in c['b']:
        k=next((v for t,v in SUM.items() if abs(q['t']-t)<.01),None)
        if k:q.update(k)
    c['b']=[q for q in c['b'] if not 2.0<q['t']<2.15]+[D(t=2.1,x=880.0,H=96,l=.2,hd=.2,hF=[60,-40],hB=[100,-20],w=-1.2,fF=[130,0],fB=[-140,30],face='hurt')]
    c['b'].sort(key=lambda q:q['t'])
    c['cues']+=[D(t=t,by='b',fx='nutDat',part='footB',dust=d,sfx='slam',k=k) for t,d,k in ((.6,.8,.6),(1.28,1.2,.9),(1.86,1.8,1.4))]+[D(t=1.87,by='a',white=.14)]

def ha_con(c):                                    # bị cưỡi vai thì côn buông thấp một tay, không cắt ngang người Đỏ
    for q in c['b']:
        if 1.1<q['t']<2.4:q['H']=min(q.get('H',120),112);q['fF']=[38,4];q['fB']=[-30,4]      # ngồi xổm trên hai vai, đầu Xanh ló ra giữa hai gối
    for r in c['rides']:r.update(dx=-6,dy=118)
    for q in c['a']:
        if 1.0<q['t']<2.5 and 'hF' in q:q['hF']=[96,36];q['w']=.75;q['g']='mot'
# HỒI 1, Đỏ áp đảo: chém luân phiên hai tay, ép Xanh lùi sát mép khung, đổi bên hai lần (DC-47)
N(['TT3'],C.doc_xa_mo(),4,-2,'Đỏ lao sát đất từ xa chém ba nhát, nhát móc rạch trúng',hoi=1)
N(['TL1','TL4'],C.giao_phong('da'),4,1,'Đối công: Đỏ chém liền bốn nhát, Xanh đỡ hết rồi đạp bật Đỏ ra',toc=1.22)
N(['TT2','TL1'],'lien_chau_ho_the',3,-1,'Đỏ phóng ba đao dồn theo, côn gạt bay khỏi khung')
N(['TL2'],C.chong_con(),4,2,'Xanh chống côn phi thân đạp bay Đỏ',sua=cat(1.2))
N(['TT-A'],C.hoa_cot(),4,-1,'TUYỆT THỨC Hóa Cốt Mạn Độc: hất côn, để độc bám, luồn dưới chân đổi bên')
N(['TL1','TL2'],C.giao_phong('con'),4,1,'Đối công: Đỏ chém ba nhát, Xanh đỡ rồi bổ côn trả, Đỏ đỡ được nhưng trượt lùi',toc=1.25)
N(['TT7'],C.tam_tieu(),4,-1,'Tam Tiếu: Xanh đánh trúng bóng, Đỏ hiện sau gáy rạch nhượng chân')
N(['TL7'],C.hoi_ma(),4,2,'Bàn Long Hồi Thủ: Xanh bị rạch chân, giả thua bỏ chạy, quay phắt lại đâm hết tầm trúng Đỏ đang đuổi')
N(['TT12'],C.phan_con(),4,-1,'Đỏ cắt ngang mũi đâm, chạy trên côn, gối vào cằm')
N(['TL6'],C.phong_quyen_tien(),5,2,'Phong Quyển Tàn Vân bản tiến công: Xanh nhảy tới bổ, loan côn ép Đỏ lùi liên tục, quét hất ra xa')
# PHẢN 1, ám khí: bắt côn, đạp, lộn ra xa, giấu tay, xoay người phóng chùm phi đao, rồi vào combo
N(['TT2'],C.phan_am_khi(),5,-2,'Đỏ bắt côn, đạp rồi lộn ra xa, quay lưng giấu tay, xoay phắt phóng ba phi đao',toc=.95)
N(['TT9'],C.lien_hoan_tram(),4,-2,'Combo: Bích Lân liên hoàn trảm rồi đá văng Xanh',toc=1.1)
N(['TT5'],C.doc_cham(),4,-2,'Combo: mưa độc châm, quét gót, đạp lưng',toc=1.08)
# HỒI 2
N(['TL19'],C.bat_lai(),4,2,'Bật ra hai mép khung, cùng phóng vào đánh giữa trời',vang=0,toc=1.03,hoi=2)
N(['TT11'],C.ap_sat('luon_con',['ngua','truot'],ket='da',cum=[2],vao=200,giu=470),4,-1,'Đỏ luồn hai côn, vào sát đạp bật Xanh')
# PHẢN 2, độc: bắt côn, độc bò theo côn, hất bột độc vào mặt, rồi vào combo
N(['TT1'],C.phan_doc(),5,-2,'Đỏ bắt côn giữ chặt, độc theo côn bò sang, hất bột độc, Xanh ôm mắt lảo đảo',toc=.9)
N(['TT10'],C.u_minh(),4,-2,'Combo: hất cát, lộn qua đầu đâm sau lưng',linh=[k(by='b',loai='ran',kieu='lao',t0=.8,t1=1.5,k=.9)])
N(['TL18'],C.khoa_dao(),4,1,'Xanh đè đao Đỏ xuống sàn rồi hất lùi, không trúng người')
N(['TT8'],'leo_cuoi_vai',4,-2,'Combo: leo cưỡi vai bổ đao',sua=ha_con,toc=1.4)
N(['TL6'],C.quet_dai(),4,1,'Xanh cắn răng quét một côn dài hết tầm, Đỏ đỡ nhưng bị hất trượt ra xa')
# ĐỈNH 1
N(['TT13'],C.van_kinh('b'),5,-1,'Đỏ rùn thấp, dựng đao trước mặt, vận độc',toc=1/NHANH,sua=gong(.55,(.9,.35)))
N(['TT13'],C.luoi_dao(),5,-2,'Đỏ biến mất, ba vệt tím xé khung, một nhát trúng, hiện lại sau lưng Xanh',toc=1/NHANH,cho=.02)
N(['TT-C','TT13'],C.doc_long_pha(),5,-2,'Độc Long khoan vỡ chuông, Xanh văng ngược quỵ gối rồi gượng dậy',sua=cat(2.75),linh=[k(by='b',loai='ran',kieu='theo',t0=0.6,t1=1.9,k=1.35,dai=1100)])
N(['TL18'],C.tham_don(),5,2,'Đỏ tham đòn bổ bồi, Xanh đang quỳ khóa chặt đao rồi bật dậy hất đi',hoi=3,toc=.9)
# HỒI 3, Xanh gượng dậy, chậm và nặng hơn. ĐỈNH 2: dộng côn, côn rực đỏ, chốt hạ
N(['TL6'],C.phong_quyen_tron(),5,2,'Phong Quyển Tàn Vân',vang=0,toc=1.06,sua=gon_lai((3.45,.6)),hoi=3)
N(['TL11','TT-B'],C.chan_da(),5,2,'Vạn Phật Triều Tông: Đỏ lao vào ba lần, lần cuối bằng tuyệt thức Thiên La Độc Chưởng, lần nào cũng bị đầu côn đâm bật ra',toc=.92)
N(['TL17'],C.quat_khong(),5,2,'Trích Tinh: Đỏ bị bịt đường dưới đất nên nhảy cao bổ xuống, Xanh vung côn từ dưới lên quất rụng giữa trời',toc=.92)
N(['TL9'],C.dam_bay(True),5,2,'Từ xa Xanh đâm thẳng trúng ngực, Đỏ văng dài; Xanh phi thân bổ theo, trúng vai, Đỏ sụm gối',toc=1.05)
N(['TL8'],'tam_con_ap_dinh',5,2,'Ba côn áp đỉnh, Đỏ quỵ dần',sua=ba_con,toc=1.05)
N(['TL15'],C.van_kinh('a',560),5,1,'Xanh dộng côn xuống sàn, côn rực đỏ',toc=1.,sua=gong(.7,(.9,.35)))
def im_lang(c):
    for n in 'ab':c[n]=[q for q in c[n] if q['t']<4.75]      # thu thế xong là hết phim, không đứng tượng thêm
    c['cues']=[q for q in c['cues'] if not q.get('white')]+[D(t=1.97,by='a',im=.5),D(t=2.37,by='b',sfx='chot',k=1.3)]
    for q in c['lose']:q['cao']=3400                 # đao văng hẳn khỏi khung rồi mới rơi xuống cắm
N(['TL15','TL12','TL20'],C.quy_nhat(),5,2,'Phá đao, đưa lên trời, lưu tinh giáng xuống, thu thế',sua=im_lang,linh=[k(by='a',loai='ho',kieu='lao',t0=.2,t1=.95),k(by='a',loai='rong',kieu='quan',t0=1.7,t1=2.3,k=1.1),k(by='a',loai='rong',kieu='theo',t0=1.85,t1=3.1,k=1.1,dai=900)])
T.lop['nung'].append(k(by='a',t0=round(moc('van_kinh_a')['t0']+.4,4),t1=round(moc('phuc_ma_quy_nhat')['t0']+2.9,4)))
def trang():                                      # không chớp sáng ở bất cứ cú nào (DC-52)
    L=sorted([q for q in T.lop['cues'] if q.get('white')],key=lambda q:q['t'])
    for q in L:
        q.pop('white')
trang()
T.vet_thuong([(moc('phan_doc')['t1'],moc('phong_quyen_tron')['t0'],'a',.15,16),(moc('trich_tinh_quat_khong')['t1'],moc('phuc_ma_quy_nhat')['t0'],'b',.07,7)])
CHAM=T.cham_chuan(3)
# Nín thở: ngoài ngân sách quay chậm, ba nhịp hãm ngắn ngay trước đòn quyết định để chỗ nhanh thấy nhanh (luật N4)
def nin(ten,ti_le,giay,cham=.3):
    m=moc(ten);T.lop['cues'].append(k(t=round(m['t0']+(m['t1']-m['t0'])*ti_le,3),by='b',slow=[giay,cham]))
nin('phan_am_khi',.565,.22);nin('doc_long_pha_chuong',.04,.2);nin('tham_don',.2,.22)
if '--soat' in sys.argv:
    print(T.bang());R=T.soat([]);print({m:v for m,v in R.items() if m!='loi'},'quay chậm:',CHAM);print('\n'.join('  ! '+x for x in R['loi']));sys.exit()
MU=[k(t0=moc('u_minh_am_sat')['t0'],t1=moc('u_minh_am_sat')['t1'],by='b',k=.6),k(t0=moc('doc_long_pha_chuong')['t0'],t1=moc('doc_long_pha_chuong')['t1'],by='b',k=1)]
G=dict(gon=True,lien=True,linhvet=True,thuong=True,khuy=True,dem=True,datda=True,motdao=['b'],ruc=True,ngua=True,lua=.5,vetmo=dict(a=.75,b=.45),vet=dict(a='#ffe6a0'),blade=dict(b=212),sect=dict(a='thieulam',b='tinhtuc'),tall=k(steady=True,side=780,min=.58,max=1.2,cao=660,khit=True),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96),upright=k(a=.5),auto=k(lead=45))
F=T.flow(**G);F['mist']=MU
for c in F['contacts']:c['t']=round(round(c['t']*60)/60,4)
max((c for c in F['contacts'] if moc('tam_con_ap_dinh')['t0']<c['t']<moc('tam_con_ap_dinh')['t1']),key=lambda c:c['t'])['cap']=3      # côn thứ ba đè quỵ Đỏ: đòn quyết định
for p in F.get('plants',[]):p['t0']=round(round(p['t0']*60)/60,4)
for n in 'ab':
    d={}
    for q in F[n]:d.setdefault(round(q['t'],3),{}).update(q,t=round(q['t'],3))
    F[n]=[d[t] for t in sorted(d)];giu(F[n])
P=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json'
ap_chinh(F,T.so,P,.14);T.a,T.b=F['a'],F['b'];F['lens']=T.may_quay(can=.18)      # máy quay tính lại sau khi canh: Đỏ bị dời lùi cho vừa tầm côn thì máy lùi theo
for q in F['lens']:                               # thu thế: máy lùi và nghiêng về Xanh để thấy đủ đao cắm bên cạnh
    if q['t']>moc('phuc_ma_quy_nhat')['t0']+3.2:q.update(focus=.3,zoom=round(q['zoom']*.88,3))
dai=round(T.t+1.6,3)                            # giữ dáng kết cho khói tan, gió ngân (DC-62)
film=dict(ban=ban_engine(),title='',titleFor=0,duration=dai,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 so=[k(khoa=q['khoa'],t0=q['t0'],t1=q['t1'],h=q['h']) for q in T.so],actors=[k(id='a',weapon='staff',color='#459dff',x=0,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=1150,y=1400,style='blade')],events=[],flow=F,
 music=k(bpm=132,kieu='co',vol=.95,gio=.13,acts=[k(t=0,lvl=2)]))
# Giờ nhạc là giờ VIDEO (có thêm khung khựng và quay chậm): `music.moc` ghi giờ phim, engine tự đổi sang giờ video lúc nạp phim
M=lambda ten,cong=0:round(moc(ten)['t0']+cong,3)
# Vận kình: nhạc nghỉ hẳn rồi mới bung ở cú tung chiêu. Nhạc kết đúng cú giáng nứt sàn (DC-62)
film['music'].update(moc=dict(lvl=[[0,2],[M('bich_lan_lien_hoan_tram'),3],[M('bat_lai_khong_trung'),2],[M('phan_doc'),3],[M('van_kinh_b'),0],[M('luoi_dao'),6],[M('doc_long_pha_chuong',2.15),4],[M('phong_quyen_tron'),3],[M('tam_con_ap_dinh'),5],[M('van_kinh_a'),0],[M('phuc_ma_quy_nhat'),6]],chot=M('phuc_ma_quy_nhat',2.6)))
json.dump(film,open([x for x in sys.argv[1:] if not x.startswith('--')][0],'w',encoding='utf8'),ensure_ascii=False,indent=1)
