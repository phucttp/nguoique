# Tập 2, bản b (19/12/2026): giữ kịch bản tap_2 người dùng khen, thêm combo đá, lách đỡ phản, làm nặng đòn Xanh, viết lại cú nhảy gần cuối, khoảng dừng thành quay chậm.
#   python -X utf8 tools/film/lam_phim.py tap_2_b          (danh sách nhịp: python -X utf8 films/soan/tap_2_b.py --soat)
# Nhịp nào không viết ở đây thì lấy nguyên từ tap_2.py. Cách viết và luật xem đầu tệp đó.
import sys,os,json
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tap_2 as G2
from tap_2 import *
from nhay import bay
def noi_da(*Ls):
    """Nối nhiều cú đá liền hơi: cú sau bắt đầu ngay lúc cú trước đang thu gối, không hạ chân về thế thủ rồi mới đá tiếp."""
    K=[]
    for L in Ls:K=[q for q in K if q['t']<L[0]['t']-.015]+L
    return K
def tach_tay(L,T):
    """lam_nang (dao_dien.py) đè dáng vung côn lên mốc lấy đà của cú `nang` không xoay người. Tách tay ra mốc riêng thì nó bỏ qua, giữ đúng dáng co gối của cú đá."""
    K=[]
    for q in L:
        q=dict(q)
        if q['t']<T-.07 and 'hF' in q:K.append(D(t=round(q['t']+.004,3),hF=q.pop('hF'),**({'hB':q.pop('hB')} if 'hB' in q else {})))
        K.append(q)
    return sorted(K,key=lambda q:q['t'])
def sua(f,g):
    """Lấy nhịp của tap_2, vá bằng g(m)."""
    def h():
        m=f();g(m);return m
    h.__name__,h.__doc__=f.__name__,f.__doc__;return h
def cu(m,t,**q):
    """Thêm khóa cho điểm chạm ở giờ t."""
    min(m['contacts'],key=lambda c:abs(c['t']-t)).update(q)

def do_lien_cuoc():
    """Đỏ áp vào đá liền hai cú không hạ chân: mạng sườn rồi vút lên mặt. Xanh đỡ thấp, đỡ cao, rồi đạp trả. Đỏ nhảy lùi, gót Xanh tới sát bụng thì hụt."""
    a1,a2,T=.36,.76,1.24
    return doi_vai(xong('do_lien_cuoc',
     noi_da([A(0,0,'nap')],da_dep('suon',a1,110),da_dep('mat',a2,176)[1:8])+[A(.97,178,'nap',H=176)]+bay('lui',1.08,1.4,170,16,66)+[A(1.5,6,'ma_kep',H=138,l=.36),A(1.62,10,'nap')],
     [A(0,426,'thu',f=-1),A(.2,428,'ma',f=-1),A(.31,430,'thu',H=168,l=.3,hF=[80,70],hB=[60,30]),A(a1,432,'thu',H=164,l=.32,hF=[84,74],hB=[60,36]),A(a1+.1,476,'thu',H=160,hF=[76,80],hB=[50,40]),
      A(a2-.1,484,'cheo',H=172,hF=[96,-120],hB=[70,-110]),A(a2,482,'cheo',H=166,hF=[96,-120],hB=[74,-112]),A(a2+.1,532,'cheo',H=150,hF=[80,-120],hB=[60,-100])]+P_(da_sau(T,-420)[:-1])+[A(T+.34,404,'cung',f=-1)],
     [H(a1,'a','handF','footF',short=14,low=0,freeze=4,kick=24),H(a2,'a','handF','footF',short=14,low=0,freeze=4,kick=30,zoom=.03)],
     vut((a1-.07,'a',1.2),(a2-.07,'a',1.3),(T-.08,'b',1.6))+[c(a2+.06,'b',dust=1.4),c(1.08,'a',sfx='jump',dust=1.3),c(T-.03,'b',dust=1.5,slow=[.1,.4]),c(1.4,'a',land=.7)],
     phep=sang(a1,'a','footF','handF',.4)+sang(a2,'a','footF','handF',.55)+[P('khi','b',T-.2,T+.12,part='footB',k=1.2)]))

def la_han_lien_cuoc():
    """La Hán liên cước: Xanh lấn tới bốn cú đá, cú nào cũng đẩy Đỏ lùi. Quét ống chân, Đỏ co gối đỡ. Đạp sườn, Đỏ bắt chéo tay, trượt. Đá vút qua đầu, Đỏ hụp dưới chân rồi định luồn vào. Xanh mượn luôn đà cú hụt xoay lưng tống gót, Đỏ dính đòn giữa lúc đang phản."""
    t1,t2,t3,T=.34,.76,1.24,1.86
    return xong('la_han_lien_cuoc',
     noi_da([A(0,0,'cung')],da_dep('ha',t1,120),da_sau(t2,246,cao=286,nga=-.42),da_dep('cao',t3,350)[1:],da_xoay(T,432,cao=322)[1:-1]),      # bỏ mốc dồn trọng tâm của cú sau: chân vừa đá phải có đủ giờ rút gối rồi mới chạm sàn
     [A(0,500,'cheo',f=-1),A(.2,440,'thu',f=-1),A(t1-.05,424,'co_goi'),A(t1,424,'co_goi',hF=[100,-40],hB=[70,-20]),A(t1+.1,450,'co_goi',l=-.1),A(t1+.2,510,'thu',H=176)]
      +do(t2,566,70,1,lau=.22)+[A(t3-.1,646,'ma_kep',H=112,l=.5,hF=[90,-30],hB=[60,-10]),A(t3,652,'ma_kep',H=92,l=.62,hF=[84,-10],hB=[50,10]),A(t3+.12,656,'ma_kep',H=96,l=.6,hF=[60,30],hB=[-60,60]),
         A(T-.36,668,'ma_kep',H=104,l=.56)]+P_([q for q in chuong(T-.02,-700,'day',vao=.22,lui=46,thu=False,stt=3) if q['t']<T])+[A(T+.05,722,'nga_nhe'),
         A(T+.13,850,'bay_v',y=120,l=-.4),A(T+.27,1010,'bay_v',y=150,l=-.8),A(T+.37,1090,'nhac',y=70,l=-.1),A(T+.45,1140,'quy',y=0),A(T+.54,1170,'quy',H=112),A(T+.7,1184,'quy',H=122)],
     [H(t1,'a','footF','footF',short=12,low=0,freeze=4,kick=18),H(t2,'a','handF','footB',short=14,low=0,freeze=4,kick=26,zoom=.03),H(T,'a','neck','footB',short=34,low=50,power='heavy',freeze=8,kick=42,zoom=.07,nang=True)],
     vut((t1-.07,'a',1.2),(t2-.07,'a',1.4),(t3-.07,'a',1.6),(T-.12,'a',1.8))+[c(.06,'a',sfx='dash',dust=1.3),c(t2,'a',dust=1.4),c(t2+.08,'b',dust=1.7),c(t3-.02,'a',slow=[.09,.4]),c(T,'a',stop=8,slow=[.12,.34],dust=1.8),c(T+.45,'b',land=1.5,dust=1.8)],
     phep=sang(t1,'a','footF','footF',.45)+sang(t2,'a','footB','handF',.65)+[P('khi','a',t3-.2,t3+.14,part='footF',k=1.2),P('khi','a',T-.36,T+.08,part='footB',k=1.6)]+sang(T,'a','footB','neck',.9,0,True))

def dap_tay_len_troi():
    """Đánh thẳng không nổi, Đỏ chạy lấy đà như sắp đâm thẳng lần nữa. Xanh khép tay đỡ. Đỏ đạp ngay lên hai tay đỡ làm bậc, bật vọt qua đầu, lật người sau lưng Xanh bổ xuống gáy. Nhưng hết chỗ đạp thì đường bay khóa cứng: Xanh không quay lại, hất gót ra sau bắt trúng giữa trời."""
    B=.54;T=1.42;X=440
    def k(t,x,y,f,l,hF,hB,fF,fB,**q): return D(t=round(t,3),x=x,y=y,H=200,f=f,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_dt'+str(round(t,2)),**q)
    return doi_vai(xong('dap_tay_len_troi',
     [A(0,-110,'ma_kep',H=112,l=.5,hF=[-84,44],hB=[-134,10],face='grit'),A(.12,-50,'chay',fF=[-60,30],fB=[90,0],hF=[90,-40]),A(.24,50,'chay',hF=[96,-50]),A(.35,128,'nap',H=158,l=.5,hF=[-60,60],hB=[-110,30],fF=[60,0],fB=[-120,20]),
      k(.45,166,120,1,.22,[110,-70],[-90,-50],[110,110],[-110,50],face='grit'),k(B,196,232,1,.3,[80,-90],[-110,-40],[70,64],[-60,90],face='shout'),k(B+.06,226,250,1,.26,[60,-130],[-80,-100],[44,40],[-70,100]),
      k(B+.14,308,312,1,.1,[40,-166],[-30,-170],[8,-30],[60,120]),k(B+.28,430,376,.8,.36,[70,-60],[-40,-50],[80,130],[40,120]),k(B+.42,536,396,-.3,.4,[40,-120],[-40,-130],[70,126],[-10,120]),
      k(B+.54,616,372,-1,.1,[30,-172],[-30,-160],[90,120],[-80,80],face='shout'),k(T-.18,690,290,-1,.46,[70,-156],[40,-166],[60,90],[-110,70],face='shout'),k(T-.04,734,150,-1,.5,[150,-40],[136,-40],[40,90],[-120,60]),
      k(T+.05,746,150,-1,-.3,[130,-50],[70,-100],[110,110],[-10,80],face='hurt')]
      +P_([quay(T+.18,-890,372,-.9,hF=[140,-70],hB=[90,-100],cF=(130,160),cB=(90,180),dang='dc_bl0',face='hurt'),
           quay(T+.32,-1030,300,-2.1,hF=[120,40],hB=[100,60],cF=(90,110),cB=(50,130),dang='dc_bl1',face='grit'),
           chong(T+.45,-1130,262,-3.2,(-1110,-1170),(-70,90),(30,120)),chong(T+.55,-1190,232,-4.2,(-1160,-1210),(-120,20),(-60,60))])
      +[A(T+.72,1270,'ma_kep',f=-1,y=0,H=104,l=.5,r=-PI2,hF=[100,140],hB=[-90,60]),A(T+.82,1306,'ma_kep',f=-1,H=126,l=.44,r=-PI2)],
     [A(0,X,'ma',f=-1,H=170),A(.24,X,'ma_kep',f=-1,H=164,l=.2),A(.42,X-4,'cheo',f=-1,H=168,hF=[110,-60],hB=[96,-50]),A(B,X-2,'cheo',f=-1,H=160,hF=[112,-56],hB=[100,-46]),A(B+.1,X+4,'cheo',f=-1,H=128,l=.36,hF=[96,10],hB=[80,20]),
      A(B+.3,X,'ma_kep',f=-1,H=140,l=.2,hd=-.3),A(B+.5,X-2,'ma_kep',f=-1,H=150,l=.3,hd=-.36)]+tach_tay([q for q in da_xoay(T,X,cao=424) if q['t']>T-.2],T),
     [H(B,'a','handF','footF',short=10,low=0,freeze=4,kick=10),H(T,'b','neck','footB',low=-10,freeze=8,kick=40,ang=-.1,zoom=.07,nang=True,best=True)],
     vut((B+.12,'a',1.2),(T-.3,'a',1),(T-.1,'b',1.8))+[c(.04,'a',sfx='dash',dust=1.6),c(.36,'a',sfx='jump',dust=1.5),c(B+.05,'b',dust=1.7),c(B+.34,'a',slow=[.2,.34]),c(T,'b',stop=8,slow=[.16,.34]),c(T+.47,'a',dust=1.4),c(T+.72,'a',land=1,dust=1.6)],
     phep=[P('khi','a',.3,B+.1,part='footF',k=1.2),P('anh','a',B+.1,B+.5,n=3,cach=4),P('khi','a',B+.5,T,part='handF',k=1.2),P('khi','b',T-.36,T+.06,part='footB',k=1.6)]+sang(T,'b','footB','neck',.9,-.1,True)))

def ket(m):
    """Cú kết: Xanh cắm tấn, tay trước ghì, tay sau rút hết về sau rồi bung cả người. Đỏ lao vào tung chưởng cuối cùng lúc, chậm hơn nửa nhịp. Đỏ bay trong quay chậm, Xanh giữ nguyên dáng chưởng rồi mới thu thế."""
    T=1.62;X=0
    def nen(t,x,H,l,hB): return [D(t=t,x=x,y=0,f=1,H=H,l=l,hd=.14,fF=[136,0],fB=[-150,0],dang='dc_nen'+str(t),face='grit'),D(t=round(t+.004,3),hF=[124,-46],hB=hB)]      # tay ghi mốc riêng để lam_nang không đè dáng vung côn (DC-98)
    m['a']=[q for q in m['a'] if q['t']<1.15]+nen(1.2,X-20,164,-.1,[-60,40])+nen(1.36,X-34,150,-.26,[-118,50])+nen(1.5,X-30,142,-.3,[-128,44])+[q for q in m['a'] if abs(q['t']-T)<.01]
    m['a']+=[A(T+.3,X+64,'chuong'),A(T+.62,X+66,'chuong',H=196),A(T+.8,X+56,'van_tay'),A(T+1.02,X+46,'ma',hF=[120,-60],hB=[-70,-40]),A(T+1.3,X+40,'chap_ma'),A(T+1.6,X+38,'chap_ma',H=190),A(T+1.95,X+38,'chap')]
    m['b']=[q for q in m['b'] if q['t']<1.19]+P_([q for q in chuong(T+.03,-352,'day',vao=.34,lui=96,thu=False,stt=1) if q['t']<T-.015])+toi(van(T,T+.9,360,1040,400,nam=.8),T+1.36)
    m['b']+=[A(T+1.46,1110,'nam',y=0),A(T+1.68,1110,'chong_tay'),A(T+1.8,1108,'chong_tay'),A(T+1.98,1112,'nam',y=0)]
    for q in m['cues']:
        if 'slow' in q:q.update(slow=[.3,.26],stop=8)
        if q.get('land'):q['t']=T+.9
    m['cues']+=[c(T,'a',dust=2.4),c(T+.9,'b',slow=[.1,.4]),c(T+1.5,'a',slow=[.36,.5])];cu(m,T,kick=64);m['gian']=m['gian']+[(0,.6,.7)]
def bat_dong(m):
    """Đỏ đánh thẳng vào ngực: Xanh không nhích, chính Đỏ bị dội ngược. Nhịp này bọc doi_vai nên ở đây Đỏ là 'b'."""
    T=1.6;X=700
    m['b']=[q for q in m['b'] if q['t']<T+.05]+[A(T+.12,X-340,'nga_nhe'),A(T+.3,X-450,'nga_thu'),A(T+.5,X-496,'thu',H=168,face='grit'),A(T+.74,X-524,'chay',f=-1,fF=[-60,30],fB=[90,0]),A(T+.94,X-550,'ma_kep',f=1,H=134,l=.36,face='grit')]
    for q in m['cues']:
        if abs(q['t']-T)<.01:q.update(stop=7,slow=[.1,.34],dust=2.3)
    m['cues'].append(c(T+.3,'b',dust=1.8));m['gian']=m['gian']+[(0,.6,.7)]
def nang_phan(m):
    cu(m,1.12,kick=44,freeze=8)
    for q in m['cues']:
        if 'slow' in q:q.update(stop=8)
from da import _quay
from cuoc import quet
def quet_tra():
    """Xanh bước sát, chống tay xoay một vòng Tảo Đường Cước dưới chân. Đỏ co gối nhảy qua, lùi một bước thì ăn luôn cú xoay lưng đạp hậu mượn đà bật dậy, phải bắt chéo tay đỡ, trượt dài."""
    S,T=.54,1.36;X,Y=256,538
    def n(t,x,y,l,hF,hB,fF,fB,i): return D(t=t,x=x,y=y,H=190,f=-1,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_nh'+str(i),face='grit')
    return xong('quet_tra',
     [A(0,-190,'nap')]+quet(S,110)+_quay('da_y',T,X,250,270,-.7,-46)+[A(T+.5,X-4,'cung',f=1)],
     [A(0,330,'nap',f=-1),A(.24,324,'nap',H=126),n(.42,332,110,.3,[110,-60],[-90,-70],[60,96],[-40,80],1),n(.56,346,176,.42,[120,-50],[-110,-60],[66,120],[-30,110],2),n(.72,412,110,.2,[110,-20],[-110,-30],[70,60],[-60,40],3),
      A(.86,476,'nap',y=0,H=126),A(1.06,Y-8,'thu')]+do(T,Y,164,1,lau=.42)+[A(T+.5,Y+236,'cheo',H=176)],
     [G(T,'a','footB',freeze=6,kick=36,quiet=False,zoom=.04)],
     vut((S-.06,'a',1.5),(T-.1,'a',1.5))+[c(S-.17,'a',dust=1.2),c(S,'a',dust=1.8),c(.32,'b',sfx='jump',dust=1.2),c(.84,'b',land=.8,dust=1),c(T,'a',dust=1.8),c(T+.06,'b',dust=1.8)],
     phep=[P('khi','a',S-.1,S+.16,part='footB',k=1.2)]+sang(T,'a','footB','handF',.7))
def nhe_kien(m):
    """Đỏ hất lên bằng khéo, không bằng nặng: chỉ Xanh mới có cú khựng sâu, nghe ra hai phái khác nhau."""
    q=min(m['contacts'],key=lambda c:abs(c['t']-.84));q.pop('nang',None);q.pop('power',None)
def nang_diep(m):
    cu(m,1.62,nang=True,freeze=8,kick=40);m['cues'].append(c(1.62,'a',stop=8,slow=[.1,.36],dust=1.7))

BO=[(phi_long,['GL2'],5,-1,1,dict(yaw=.5,pitch=.18,moc=[(0,dict(zoom=.86,focus=.62)),(.56,dict(zoom=1.0,focus=.46))])),
    (sua(phan_cuoc,nang_phan),['LC12'],5,1,1,dict(yaw=-.34,pitch=.14)),
    (dan_ban_phach,['GL5'],4,-2,2,dict(yaw=-.3,pitch=.13)),
    (do_lien_cuoc,['LC12'],4,-1,2,dict(yaw=.2,pitch=.15)),
    (bai_vi,['GL6'],4,-1,2,dict(yaw=-.1,pitch=.2)),
    (quet_tra,['LC11'],3,1,2,dict(yaw=-.36,pitch=.2)),
    (la_han_lien_cuoc,['LC12'],5,1,2,dict(yaw=-.2,pitch=.15)),
    (sua(kien_long,nhe_kien),['GL3'],4,-2,2,dict(yaw=.3,pitch=.15)),
    (sua(diep_anh,nang_diep),['LC11'],3,1,3,dict(yaw=.48,pitch=.2)),
    (rong_nuot_ho,['GL1','LH15'],5,-2,3,dict(yaw=.36,pitch=.15,moc=[(1.1,dict(zoom=.78,focus=.54)),(1.9,dict(zoom=.96,focus=.5))])),
    (sua(lat_the,bat_dong),['GL4','LH8'],5,-1,4,dict(yaw=-.3,pitch=.16)),
    (dap_tay_len_troi,['LC12'],4,2,4,dict(yaw=-.1,pitch=.15)),
    (sua(kim_than,ket),['LH10'],5,2,4,dict(yaw=.3,pitch=.16,moc=[(1.6,dict(zoom=1.02,focus=.4)),(3.0,dict(zoom=.92,focus=.3))]))]
def dung(BO,tep,sau=None,tran=1.25):
    """Dựng phim từ danh sách nhịp. tep: __file__ của kịch bản. sau(J): vá cuối trước khi ghi. tran: trần zoom của máy."""
    ten_phim=os.path.splitext(os.path.basename(tep))[0]
    chi=sys.argv[sys.argv.index('--chi')+1].split(',') if '--chi' in sys.argv else None
    L=[q for q in BO if not chi or q[0].__name__ in chi]
    if sys.argv[1]=='--soat':
        import json as _j                                 # mốc giờ lấy từ bản đã dựng: phe_binh.py đọc cột này để chấm T1 và T2
        _p=os.path.join(os.path.dirname(os.path.abspath(tep)),'..',ten_phim+'.json')
        _t={q['khoa'].split('#')[0]:(q['t0'],q['t1']) for q in _j.load(open(_p,encoding='utf8'))['so']} if os.path.exists(_p) else {}
        for i,(f,ma,luc,the,hoi,may) in enumerate(L):
            t0,t1=_t.get(f.__name__,(0,0))
            print(f"{i+1:2} | {t0:.1f}– {t1:.1f} | hồi {hoi} | {'+'.join(ma):12} | {f.__name__:22} | lực {luc} | thế {the:+d} | {f.__doc__}")
        sys.exit()
    from di_chuyen import di_chuyen,go_co,danh_dau
    J=Q.phim([danh_dau(q[0]) for q in L],chinh=os.path.splitext(os.path.abspath(tep))[0]+'_chinh.json',phai=dict(a='thieulam',b='caibang'),
     nhip=[dict(ma=q[1],luc=q[2],the=q[3],hoi=q[4],may=q[5]) for q in L],xa_may={},khung=dict(side=745,max=tran,min=.6,cao=520,y=400))      # max 1.16 chặn mọi cú dí cận: flow.js kẹp lens.zoom trong [min,max]. Nới lên 1.7 cho cận cảm xúc đọc được
    W=J['flow']['tall']['wide']                              # rồng hổ to gấp ba người: nới khung quanh lúc chúng hiện; hạ màn thì máy lại gần
    W+=[dict(t0=round(q['t0']-.1-u,3),t1=round(q['t1']+u*1.6,3),add=37) for u in(0,.2,.4) for q in J['flow']['phep'] if q['loai']=='rong' and q['t0']>1 or q['loai']=='ho' and q['by']=='a' and q['t0']>J['duration']-6]
    for q in J['so']:
        if q['khoa'].startswith('dap_tay'):W+=[dict(t0=round(q['t0']+.45+u,3),t1=round(q['t0']+1.36-u,3),add=70) for u in(0,.1)]       # Đỏ bật qua đầu: nới khung trước khi bay
    for ten,u,v,add in [('bai_vi', 0.57, 1.57, 90), ('la_han_lien_cuoc', 1.65, 2.25, 60), ('rong_nuot_ho', 2.25, 3.2, 130), ('dap_tay_len_troi', 1.16, 1.96, 110)]:      # người nằm dài hoặc văng xa: nới khung, không thì đầu chạm mép (tiêu chí 10)
        W+=[dict(t0=round(q['t0']+u+k,3),t1=round(q['t0']+v-k,3),add=add/6) for k in(-.35,-.25,-.15,-.05,.05,.15) for q in J['so'] if q['khoa'].startswith(ten)]
    W.append(dict(t0=round(J['duration']-1.2,3),t1=J['duration'],add=-90))
    J['muc']=dict(dai=[22,32],motchieu=6,giu=.55)                               # combat ~30 giây theo quyết định 17/12, không phải phim 60 giây
    go_co(J['flow']);di_chuyen(J['flow'],in_='--xem' in sys.argv);J['flow']['lung']=True
    J['duration']=round(J['duration']+.0,3)                # người dùng chê đứng chờ lâu: đuôi ngắn, Xanh vẫn đang thu thế
    J['flow']['mem']=True                                   # lớp thủ tục: tay, đầu tới trễ hơn hông và lưng bị đà kéo, xem MEM trong js/motion/flow.js
    J['flow']['datda']=True                                  # vết nứt lấy tông đá sàn thay vì ánh vàng Thiếu Lâm: sân đá đêm, nứt phải ra khe đá chứ không phải tia sáng
    J['flow']['banTay']=False                                # Đỏ vẽ đầu nét tròn như Xanh, không vẽ bàn tay mở có ngón
    # Nhạc theo đường căng, không chạy đều một mức. Bảng mức của kieu='co' (js/audio/audio.js dòng 389):
    #   0 nghỉ hẳn, còn gió và chuông · 1 thưa, dạo · 2 giục, dồn · 3 cao trào · 4 BI, chỉ đàn kéo · 5 dâng dần · 6 bung hết cỡ
    if not chi and not sau:                                              # giờ lấy từ bản dựng nên đổi nhịp thì nhạc tự theo. lvl 0 chỉ 0,6 giây: tắt lâu hơn nghe bị lãng (DC-65)
        N={q['khoa'].split('#')[0]:q['t0'] for q in J['so']};cham=lambda ten:max(q['t'] for q in J['flow']['contacts'] if N[ten]-.01<=q['t']<=next((v for v in sorted(N.values()) if v>N[ten]),99))
        J['music']['acts']=[D(t=round(t,2),lvl=l) for t,l in((0,1),(J['flow']['contacts'][0]['t'],2),(N['bai_vi'],3),(N['rong_nuot_ho']+.3,5),(cham('rong_nuot_ho')-.6,0),(cham('rong_nuot_ho'),6),(N['lat_the'],4),(N['dap_tay_len_troi'],5),(cham('dap_tay_len_troi'),6),(cham('kim_than')-.6,0),(cham('kim_than'),6),(cham('kim_than')+1.3,1))]
    for q in J['flow']['contacts']:
        if q.get('nang'):q.update(zoom=.07 if q['part']=='footB' and q['t']>3 else .16,ease=.17,kick=max(q['kick'],56 if q['by']=='a' else 40))
        elif q.get('power')!='heavy':q['freeze']=min(q['freeze'],3 if q['by']=='a' else 2)
    for q in J['flow']['phep']:
        if q['loai'] in('no','song'):q['t0']=round(q['t0']+2/60,4)
    if sau:sau(J)
    json.dump(J,open(sys.argv[1],'w',encoding='utf8'),ensure_ascii=False,indent=1)
if __name__=='__main__':dung(BO,__file__)
