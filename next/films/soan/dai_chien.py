# ĐẠI CHIẾN THIẾU LÂM - TINH TÚC: cả 35 thức trong anh/, sáu hồi, một máy liền. Spec ở dai_chien.md.
#   python -X utf8 films/soan/dai_chien.py films/dai_chien.json
import json,sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tuyet_chieu as C
from dao_dien import TranDau
D=dict
from nhay import keo
from than import giu
k=dict;T=TranDau(xa=1150)
NHANH=1.14                                        # cả trận nhanh hơn bản 2 chừng này, trừ cú kết
def N(ma,c,*p,**q): q['toc']=q.get('toc',1.)*(1. if 'TL15' in ma else 1.04 if 'TT-C' in ma else NHANH);q.setdefault('cho',.08);return T.nhip(ma,c,*p,**q)

# mã: TT1-13 và TT-A, B, C (ba tuyệt thức) của Tinh Túc; TL1-12, TL14-20 của Thiếu Lâm
# HỒI 1. KHAI TRẬN: hai phái xưng danh, độc gặp kim quang
N(['TT1'],'tu_doc',2,0,'Đỏ vuốt độc, Xanh dộng côn lập chưởng',toc=1.35,hoi=1,linh=[k(by='b',loai='ran',kieu='quan',t0=0.3,t1=1.7,k=0.75)])
N(['TT2','TL1'],'lien_chau_ho_the',3,1,'Liên châu phi đao bị côn xoay gạt hết')
N(['TL2'],'kim_chung_trao',4,1,'Đỏ nhảy bổ vào chuông vàng, bật ngược')
N(['TL2'],'su_tu_hong',4,1,'Tiếng hống thổi Đỏ cày lùi',linh=[k(by='a',loai='ho',kieu='lao',t0=0.15,t1=1.1,k=1.1)])
N(['TL1'],C.ap_sat('vi_da_giang_ma',['ngua','lach','san','hup','ngua'],cum=[2,3],day=(0,),giu=480,kieu_day=('dam',)),4,2,'Vi Đà Giáng Ma: đâm Đỏ văng ra, giữ đúng tầm côn bổ liền, côn chót giáng trúng')
N(['TT-A'],C.hoa_cot(),3,-1,'Đỏ đổi bài: lướt sàn, để độc bám vào côn',may=k(zoom=.8),linh=[k(by='b',loai='ran',kieu='bo',t0=0.1,t1=1.05,xa=1300)])
moc=lambda ten:next(b for b in T.so if b['ten']==ten)
def day_ra(c):                                    # mũi cuối trúng thì Đỏ bật hẳn ra khỏi đầu côn
    m=max(q['t'] for q in c['contacts'])
    for q in c['b']:
        if 'x' in q and q['t']>m:q['x']+=110*min(1,(q['t']-m)/.15)
N(['TL4'],'xuyen_tam_lien_con',4,2,'Xanh đâm ba mũi hất Đỏ lên',sua=day_ra,may=k(zoom=.95),ne={0:'hup',1:'ngua'},vang=60,linh=[k(by='a',loai='rong',kieu='lao',t0=0.82,t1=1.6)])
# HỒI 2. ĐỎ ĐỌC ĐƯỢC BÀI CÔN
N(['TT12'],C.phan_con(),4,-1,'Mũi thứ tư bị gạt ghim sàn, Đỏ chạy trên côn, gối vào cằm',hoi=2)
N(['TT9'],C.lien_hoan_tram(),4,-2,'Xanh choáng, Đỏ chém dồn rồi đá văng')
N(['TT7'],C.ap_sat('xa_hanh',['hup','san','ngua','lach','san','hup','bat','lach','ngua'],day=(0,1),giu=480,kieu_day=('da','dam')),4,1,'Đỏ luồn như rắn qua chín côn, tham thêm một bước nên ăn trọn',linh=[k(by='b',loai='ran',kieu='bo',t0=0.05,t1=1.2,xa=900,k=0.8),k(by='a',loai='rong',kieu='lao',t0=2.74,t1=3.45)])
N(['TL19'],C.bat_lai(),4,2,'Đao chém côn, hai người bật ra hai mép màn hình, cùng phóng vào đánh giữa trời, Đỏ văng xa',vang=0)
N(['TL19'],C.thac_thap(),4,2,'Đỏ tham kết, bổ từ trời, bị nâng hất ngược')
N(['TL2'],C.ap_sat('dat_ma_hoanh_tao',['san','hup','san','lach','ngua','san'],cum=[2,2,2],day=(0,1),giu=490,kieu_day=('da','dam')),4,2,'Đạt Ma hoành tảo: đạp, đâm đẩy Đỏ ra rồi quét sàn giữ tầm, đòn chót trúng')
N(['TT-B'],C.thien_la_chuong(),3,-1,'Đỏ bám theo đường châm, chưởng đẩy Xanh trượt')
N(['TL16'],C.o_long(),4,2,'Đỏ lấn vào vòng côn, dính đuôi côn',ne={0:'ngua'},vang=100,linh=[k(by='a',loai='rong',kieu='quan',t0=0.05,t1=0.95,k=0.85)])
# HỒI 3. ĐỘC TRẬN: Xanh sa dần
N(['TT5'],C.doc_cham(),4,-1,'Mưa châm, quét gót, đạp lưng',hoi=3)
N(['TT7'],C.tam_tieu(),3,-1,'Xanh đánh trúng bóng, bị rạch chân')
N(['TT11'],C.ap_sat('luon_con',['ngua','hup','nhay','truot','ngua','hup','lach','truot'],ket='da',cum=[3,2,3],vao=200,giu=470,day=(0,),kieu_day=('dam',)),4,-1,'Đỏ né tám côn, vào sát đạp bật Xanh')
N(['TL18'],C.khoa_con(),4,1,'Xanh khóa được tay đao, điểm ba nhịp',ne={0:'hup',1:'ngua'},vang=130)
N(['TL4'],C.ap_sat('la_han_xuyen_lam',['lach','ngua','hup','lach','ngua','hup'],cum=[3,3],day=(0,),giu=500,kieu_day=('dam',)),4,2,'La Hán Xuyên Lâm: mũi côn đâm liền ép Đỏ lùi, đẩy văng, đâm tiếp từ xa')
N(['TT3'],C.doc_xa(),4,1,'Độc Xà Xuyên Vân: Đỏ lao sát đất từ xa vào chém ba nhát, Xanh đỡ hai lùi một, đâm văng Đỏ về xa',vang=0)
N(['TT10'],C.u_minh(),4,-2,'Đỏ hất cát, lộn qua đầu, đâm sau lưng',linh=[k(by='b',loai='ran',kieu='lao',t0=0.8,t1=1.5,k=0.9)])
def ha_con(c):                                    # bị cưỡi vai thì côn buông thấp một tay, không cắt ngang người Đỏ
    for q in c['b']:
        if 1.1<q['t']<2.4:q['H']=min(q.get('H',120),112);q['fF']=[38,4];q['fB']=[-30,4]      # ngồi xổm trên hai vai, đầu Xanh ló ra giữa hai gối
    for r in c['rides']:r.update(dx=-6,dy=118)
    for q in c['a']:
        if 1.0<q['t']<2.5 and 'hF' in q:q['hF']=[96,36];q['w']=.75;q['g']='mot'
N(['TT8'],'leo_cuoi_vai',4,-2,'Đỏ leo cưỡi vai bổ dao',toc=1.12,sua=ha_con)
N(['TT4'],C.truu_tuy(),4,-2,'Chưởng độc làm tê tay côn',linh=[k(by='b',loai='ran',kieu='quan',t0=0.6,t1=1.5,k=0.7)])
N(['TT6'],C.kep_con(),4,-2,'Tay tê bổ yếu, bị kẹp côn đá hàm')
def vat_vai(c):                                   # bị hút lực: côn rũ ra sau vai, thấy rõ tay Đỏ áp ngực và người Xanh lún dần
    for q in c['a']:
        if .45<q['t'] and 'w' in q:q['hF']=[-30,24];q['w']=-25.13-2.5;q['g']='mot'
    for q in c['b']:
        if .4<q['t']<1.6 and 'x' in q:q['x']+=26
N(['TL2'],C.chong_con(),4,2,'Chống côn phi thân: Đỏ đứng ngoài tầm, Xanh cắm côn bật người vọt tới đạp bay, Đỏ trượt lùi về tầm côn',vang=0)
N(['TL8'],C.ap_sat('thai_son_ap_dinh',['lui','lach','ngua','lui','hup','lach'],cum=[3,3],day=(0,),giu=490,kieu_day=('da',)),5,2,'Thái Sơn Áp Đỉnh: đạp Đỏ ra, bổ dồn từ trên cao ở cự ly côn, côn chót đè trúng')
N(['TT6'],'hoa_cong',5,-2,'Hóa Công hút lực, Xanh quỵ',toc=1.1,sua=vat_vai)
# HỒI 4. PHẬT NỘ: Xanh lật thế
N(['TL11'],C.van_phat(),5,2,'Phật quang nổ bật tay độc, vạn ảnh côn',hoi=4,phan=.15,ne={0:'hup',1:'nhay',2:'ngua',3:'lach',4:'hup'},vang=50)      # mỗi mũi một góc: cao, thấp, ngực, chéo, cao
N(['TL6'],C.phong_quyen_tron(),5,2,'Phong Quyển Tàn Vân: côn xoay thành lốc dập Bích Lân hỏa, lướt gió áp sát, quét ngang hai nhịp, đảo côn vòng lưng, xoay 360 hất tung, quất văng xa',vang=0)
N(['TL3','TL14'],C.do_giang(),4,1,'Sóng độc sát sàn, Xanh chống côn vượt qua giáng cước',ne={0:'lui'})
N(['TT12'],C.ap_sat('xuyen_con',['nhay','hup','ngua','nhay','lach','hup','ngua','hup','nhay'],ket='da',cum=[4,2,3],tien=True,giu=480,day=(0,),kieu_day=('dam',)),4,-1,'Đỏ né chín côn, lại đạp trúng',linh=[k(by='b',loai='ran',kieu='bo',t0=0.05,t1=1.3,xa=900,k=0.8)])
N(['TL7','TL9'],C.dam_bay(),4,2,'Đâm văng Đỏ, phi thân bổ từ trời, Đỏ lách trong tích tắc',vang=0)
N(['TT3'],C.phi_thien(),4,-1,'Đỏ bay lên phóng đao từ trời, giành lại thế')
N(['TL10'],C.nhi_long(),4,2,'Đầu côn trước bổ xuống, đầu sau hất lên, nghỉ một nhịp rồi đâm',ne={0:'lach',1:'ngua'},linh=[k(by='a',loai='rong',kieu='lao',t0=.88,t1=1.6,k=0.85),k(by='a',loai='rong',kieu='lao',t0=.88,t1=1.6,k=0.85,pha=3.1)])
N(['TL5'],C.phuc_ho(),4,1,'Đỏ liều ôm khóa, bị móc quật, lăn thoát',linh=[k(by='a',loai='ho',kieu='lao',t0=0.3,t1=1.1)])
# HỒI 5. TUYỆT KỸ ĐỐI TUYỆT KỸ
N(['TL5'],C.ap_sat('ho_vo',['hup','lach','nhay','ngua','hup','lui','hup','ngua','nhay'],cum=[2,2,2,3],tien=True,giu=480,day=(1,),kieu_day=('dam',)),5,2,'Đỏ né chín côn, côn thứ mười như hổ vồ',linh=[k(by='a',loai='ho',kieu='lao',t0=2.74,t1=3.5,k=1.15)])
N(['TL17'],C.trich_tinh(),5,2,'Đỏ bổ từ trời lần nữa, lần này Xanh bật lên đón',hoi=5)
N(['TT11'],C.xuyen_tam(),5,-2,'Nấp sau phi đao, húc vai, song đao xoáy',may=k(zoom=.84))
def bay_cao(c):                                   # Đỏ vọt hẳn qua đầu Xanh, lưỡi đao không quét ngang mặt
    for q in c['b']:
        if .39<q['t']<.82:q['y']=q.get('y',0)+110*math.sin(math.pi*(q['t']-.39)/.43);q['x']+=40
N(['TL9'],'tiem_long_thang',4,1,'Xanh nằm rạp luồn dưới, hất lên',sua=bay_cao,linh=[k(by='a',loai='rong',kieu='lao',t0=0.85,t1=1.5,ang=1.25)])
N(['TL9'],'khong_trung_quat',5,2,'Đuổi theo quật Đỏ rơi sấp',vang=100)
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
N(['TL8'],'tam_con_ap_dinh',5,2,'Ba côn áp đỉnh, gãy một đao',sua=ba_con);t8=T.so[-1]['t1']
def xa_hon(c):                                    # chừa khoảng trống để thấy đầu côn nện sàn
    for q in c['b']:q['x']+=110
N(['TL8'],'chan_dia',5,2,'Côn nện nứt sàn, Đỏ nảy lên',sua=xa_hon)
# HỒI 6. QUY NHẤT
N(['TT-C','TT13'],C.doc_long(),5,-2,'Mất một đao, Đỏ hút hết độc hóa Độc Long, chuông vàng rạn',hoi=6,linh=[k(by='b',loai='ran',kieu='theo',t0=0.6,t1=2.3,k=1.35,dai=1100)])
N(['TL15','TL12','TL20'],C.quy_nhat(),5,2,'Thôi sơn phá đao, đưa lên trời, lưu tinh giáng xuống, thu thế',linh=[k(by='a',loai='ho',kieu='lao',t0=0.2,t1=0.95),k(by='a',loai='rong',kieu='quan',t0=1.7,t1=2.3,k=1.1),k(by='a',loai='rong',kieu='theo',t0=1.85,t1=3.1,k=1.1,dai=900)])
T.lop['lose'].append(k(by='b',hand='B',t=round(t8-.12,4),t1=round(t8+1.5,4),x1=round(T._cuoi('a')['x']+885,1),cao=1100,vong=-4,nghieng=.24,z=70))
CAN=[f'TT{i}' for i in range(1,14)]+['TT-A','TT-B','TT-C']+[f'TL{i}' for i in range(1,13)]+[f'TL{i}' for i in range(14,21)]
T.vet_thuong([(moc('truu_tuy_chuong')['t0'],moc('van_phat_trieu_tong')['t0'],'a',.08,8),(moc('nhi_long_hi_hai')['t0'],moc('trich_tinh_hoan_nguyet')['t0'],'b',.06,6),(moc('khong_trung_quat')['t0'],moc('doc_long_giang_the')['t0'],'b',.06,8)])
CHAM=T.cham_chuan(4)
if '--soat' in sys.argv:
    print(T.bang());R=T.soat(CAN);print({m:v for m,v in R.items() if m!='loi'},'quay chậm:',CHAM);print('\n'.join('  ! '+x for x in R['loi']));sys.exit()
W=T._cuoi('a')['x']
them=dict(mist=[k(t0=0,t1=4,x=1100,dep=300,k=1.3,rong=420),k(t0=moc('hoa_cot_man_doc')['t0'],t1=moc('hoa_cot_man_doc')['t1'],by='b',k=1),k(t0=moc('hu_thi_doc_cham')['t0'],t1=moc('hoa_cong')['t1'],by='b',k=.8),k(t0=moc('kim_cang_phuc_ho')['t0'],t1=moc('van_doc_xuyen_tam')['t1'],by='b',k=.7),k(t0=moc('doc_long_giang_the')['t0'],t1=moc('doc_long_giang_the')['t0']+2,by='b',k=1.6)])
G=dict(linhvet=True,thuong=True,khuy=True,dem=True,datda=True,dual=['b'],ngua=True,lua=.5,vetmo=dict(a=.75,b=.45),vet=dict(a='#ffe6a0'),blade=dict(b=192),sect=dict(a='thieulam',b='tinhtuc'),tall=k(steady=True,side=600,min=.5,max=1.02),softSpine=True,feel=True,footSpeed=85,bulk=k(a=1.24,b=.96),upright=k(a=.5),auto=k(lead=45))
F=T.flow(**G);F['mist']=them['mist']
for c in F['contacts']:c['t']=round(round(c['t']*60)/60,4)
for p in F.get('plants',[]):p['t0']=round(round(p['t0']*60)/60,4)
for n in 'ab':
    d={}
    for q in F[n]:d.setdefault(round(q['t'],3),{}).update(q,t=round(q['t'],3))
    F[n]=[d[t] for t in sorted(d)];giu(F[n])
P=os.path.splitext(os.path.abspath(__file__))[0]+'_chinh.json'
from dao_dien import ap_chinh
ap_chinh(F,T.so,P,.14);T.a,T.b=F['a'],F['b'];F['lens']=T.may_quay()      # máy quay tính lại sau khi canh: Đỏ bị dời lùi cho vừa tầm côn thì máy lùi theo
dai=round(T.t+.3,3)
film=dict(title='',titleFor=0,duration=dai,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 so=[k(khoa=q['khoa'],t0=q['t0'],t1=q['t1'],h=q['h']) for q in T.so],actors=[k(id='a',weapon='staff',color='#459dff',x=0,y=1400,style='brawler'),k(id='b',weapon='knife',color='#ff4368',x=1150,y=1400,style='blade')],events=[],flow=F,
 music=k(bpm=138,kieu='vo',vol=.5,acts=[k(t=0,lvl=1)]+[k(t=round(next(b['t0'] for b in T.so if b['hoi']==h),2),lvl=l) for h,l in ((2,2),(3,2),(4,3),(5,3),(6,3))],end=dai+4))
json.dump(film,open([x for x in sys.argv[1:] if not x.startswith('--')][0],'w',encoding='utf8'),ensure_ascii=False,indent=1)
