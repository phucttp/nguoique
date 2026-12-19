# Đạo diễn và biên kịch cho phim `flow`: ghép nhiều chiêu hai người thành một trận liền mạch.
#   from dao_dien import TranDau
#   T=TranDau(xa=1150); T.nhip('TL2','kim_chung_trao',luc=4,the=1,y='Đỏ nhảy bổ vào chuông khí'); ...; film=T.phim(...)
# Một nhịp ghi: mã thức, chiêu, lực 1..5, thế trận -2..+2 (dương là Xanh lên), ý đồ. Phần còn lại máy tự lo:
#   chỗ đứng và hướng (lật trái phải), bước nối giữa hai chiêu, vòng xoay vũ khí, đường máy quay, ngân sách quay chậm, vết thương mang sang nhịp sau.
# Chiêu là tên trong thu_vien.CHIEU, hoặc một dict cùng dạng: {a:[...],b:[...],contacts:[...],cues:[...]}, giờ từ 0, Xanh ở x=0 nhìn phải, Đỏ bên phải.
import copy,json,math,os,hashlib
from thu_vien import chieu,tai
N=6.283185;D=dict;TAM_CON=300
GIO=('t','t0','t1','draw','hit')
LOP=('chantruoc','contacts','cues','throws','plants','grips','rides','free','drain','lose','mist','waves','twist','taint','dark','after','tatvet','dragon','ne','linh','bongcon','danh','gac','nung','an','phep')
HOI=1500.           # px mỗi giây khi lướt nối hai chiêu
def lat(c):
    """Lật trái phải một chiêu."""
    for n in 'ab':
        for q in c[n]:
            if 'x' in q:q['x']=-q['x']
            if 'f' in q:q['f']=-q['f']
    for m in LOP:
        for q in c.get(m,[]):
            if 'ang' in q and m!='linh' and q.get('loai')!='rong':q['ang']=round(math.pi-q['ang'],3)
            for p in ('x','x0','x1'):
                if p in q and m in('plants','waves','mist','lose'):q[p]=-q[p]
    return c
# ---------- né ----------
# Dáng Đỏ né và đường côn đi hụt của Xanh. dx: lùi ra xa đối thủ, px.
NE=D(hup=(D(H=82,l=.98,hd=-.3,hF=[-60,50],hB=[-90,30],w=-4.0,v=-4.0,fF=[175,0],fB=[-175,0],y=0),0,D(hF=[158,-66],w=-.05)),        # hụp sát sàn, côn quét qua đầu
     ngua=(D(H=138,l=-.95,hd=-.35,hF=[40,-120],hB=[-90,-60],w=-2.4,v=-2.6,fF=[120,0],fB=[-96,0],y=0),46,D(hF=[154,-46],w=-.14)),     # ngả rạp ra sau
     nhay=(D(H=150,l=.5,hd=-.2,hF=[70,-70],hB=[-80,-90],w=-2.3,v=-2.5,fF=[90,142],fB=[-60,154],y=305),0,D(hF=[126,96],w=.42)),          # co gối nhảy qua côn quét thấp
     lach=(D(H=158,l=.35,hd=-.2,hF=[-40,20],hB=[-70,10],w=-3.4,v=-3.3,fF=[120,0],fB=[-120,0],y=0,z=190),70,D(hF=[152,16],w=.3)),       # lách vào chiều sâu, côn bổ trượt xuống sàn
     lui=(D(H=150,l=-.35,hd=-.3,hF=[60,60],hB=[-70,40],w=-2.8,v=-2.8,fF=[140,20],fB=[-110,10],y=34),110,D(hF=[160,-4],w=.0)))             # bật lùi khỏi mũi côn
# Biến thể né: mỗi kiểu né có vài dáng Đỏ, mỗi dáng đi với một đòn khác của Xanh, xoay vòng để không lặp liền (DC-23).
# (dáng Đỏ, lùi thêm, thế côn Xanh lúc hụt, kiểu đòn 'bo' quét/bổ hay 'dam' đâm)
NEV=D(hup=[(*NE['hup'][:3],'bo'),
          (D(H=82,l=.95,hd=-.5,hF=[70,95],hB=[-80,20],w=-1.2,v=-3.8,fF=[150,0],fB=[-190,0],y=0),0,D(hF=[172,-92],w=-.16,l=.42),'dam'),            # hụp nghiêng chống tay, côn đâm qua đầu
          (D(H=86,l=.85,hd=-.3,hF=[-30,40],hB=[-100,50],w=-3.2,v=-4.2,fF=[110,0],fB=[-120,40],y=0),0,D(hF=[128,-124],w=-.12,hd=.25),'bo')],              # quỳ một gối, côn bổ chéo qua lưng
      ngua=[(*NE['ngua'][:3],'bo'),
          (D(H=120,l=-1.15,hd=-.45,hF=[30,-130],hB=[-140,90],w=-2.6,v=-1.0,fF=[170,0],fB=[-80,0],y=0),20,D(hF=[150,-84],w=-.3),'bo'),          # ngả cầu vồng chống tay, côn hất ngược lên
          (D(H=142,l=-.95,hd=-.45,hF=[60,-90],hB=[-60,-110],w=-2.0,v=-2.2,fF=[120,0],fB=[-140,0],y=0),50,D(hF=[178,-58],w=-.16,l=.4),'dam')],  # ngửa lùi chéo, côn đâm cổ
      nhay=[(*NE['nhay'][:3],'bo'),
          (D(H=130,l=.3,hd=-.1,hF=[50,-20],hB=[-50,-30],w=-2.6,v=-2.4,fF=[60,170],fB=[-30,180],y=320),0,D(hF=[150,88],w=.5,l=.5),'dam'),     # bó gối nhảy cao, côn đâm chân
          (D(H=170,l=.2,hd=-.2,hF=[90,-60],hB=[-110,-50],w=-2.1,v=-2.9,fF=[170,90],fB=[-170,90],y=295),0,D(hF=[118,104],w=.3,H=132),'bo')],  # nhảy xoạc, Xanh hạ tấn quét sàn
      lach=[(*NE['lach'][:3],'bo'),
          (D(H=156,l=.2,hd=.3,hF=[-70,10],hB=[-40,-20],w=-3.6,v=-3.0,fF=[90,0],fB=[-140,0],y=0,z=200),25,D(hF=[164,-26],w=.5),'bo'),       # xoay lưng lách, côn bổ thẳng đứng
          (D(H=164,l=.15,hd=-.35,hF=[40,-60],hB=[-90,-30],w=-2.9,v=-3.5,fF=[100,0],fB=[-130,0],y=0,z=210),70,D(hF=[176,0],w=.05,l=.45),'dam')],  # lách nghiêng, côn đâm sượt ngực
      lui=[(*NE['lui'][:3],'bo'),
          (D(H=146,l=.5,hd=-.2,hF=[110,-20],hB=[100,10],w=-1.2,v=-.8,fF=[150,20],fB=[-110,10],y=40),110,D(hF=[184,-14],w=-.02,l=.5),'dam')])  # bật lùi, côn lao dài theo
NEV.update(bat=[(D(H=150,l=-1.0,hd=-.4,hF=[40,-140],hB=[-60,-140],w=-2.4,v=-2.4,fF=[120,120],fB=[60,150],y=270,r=-.7),60,D(hF=[150,64],w=.22),'bo')],      # dáng riêng chín côn: bật lùi ngửa giữa không
           xoay=[(D(H=160,l=.25,hd=.45,hF=[-90,-10],hB=[-30,-40],w=-3.4,v=-3.2,fF=[80,0],fB=[-150,0],y=0,z=170),40,D(hF=[170,-10],w=.02,l=.4),'dam')],    # dáng riêng hổ vồ: xoay lưng lách vào chiều sâu
           truot=[(D(H=70,l=-1.35,hd=-.5,hF=[-40,-60],hB=[-110,40],w=-2.8,v=-1.2,fF=[210,0],fB=[150,10],y=0),-60,D(hF=[156,-70],w=-.08),'bo')])   # dáng riêng luồn côn: trượt ngửa sát đất luồn dưới côn
NEV.update(san=[(D(H=150,l=.4,hd=-.2,hF=[60,-80],hB=[-70,-90],w=-2.3,v=-2.5,fF=[80,150],fB=[-50,160],y=240),90,D(hF=[178,98],w=.26,H=114,l=.62,fF=[205,0],fB=[-220,0]),'quet'),      # quét sàn giữ tầm: Xanh hạ tấn rộng, côn vòng ngang sát sàn ra hết tầm; Đỏ bật lùi co gối
                (D(H=168,l=.2,hd=-.25,hF=[90,-60],hB=[-110,-50],w=-2.1,v=-2.9,fF=[150,110],fB=[-150,110],y=280),110,D(hF=[170,104],w=.3,H=110,l=.66,fF=[210,0],fB=[-225,0]),'quet')])   # Đỏ nhảy xoạc lùi qua vòng quét
DEM={};BIEN=['']                                               # BIEN: tên biến thể vừa chọn, ghi vào nhãn né
def chon_ne(k):
    """Lần lượt biến thể của kiểu né k. Trả (dáng Đỏ, lùi, thế côn, kiểu đòn)."""
    i=DEM.get(k,0);DEM[k]=i+1;BIEN[0]=f'{k}{i%len(NEV[k])}';return NEV[k][i%len(NEV[k])]
HUT=['qua','chui','giat','cam']                                  # đánh hụt: vung quá đà, chúi theo đà, giật côn về, cắm đất
DEMH=[0]
def chon_hut(kieu,w):
    """Kiểu đánh hụt tiếp theo, hợp với đòn: đâm thì không cắm đất, côn ngang/hất lên thì không cắm."""
    while True:
        h=HUT[DEMH[0]%len(HUT)];DEMH[0]+=1
        if h=='cam' and (kieu=='dam' or w<.15):continue
        return h
def ap_chinh(F,so,P,rong=.14):
    """Áp tệp chỉnh điểm chạm. Bản cũ (chinh_cham.py): giờ tuyệt đối. Bản 2 (chinh_cham_chieu.py): giờ trong chiêu, chỉ áp khi dấu vân tay chiêu còn khớp."""
    from nhay import keo
    if not os.path.exists(P):return
    J=json.load(open(P,encoding='utf8'))
    if J.get('v')!=2:
        for n in 'ab':keo(F[n],J[n],rong)
        return
    S={q['khoa']:q for q in so}
    for khoa,t,by,x,y in J.get('bu',[]):                                  # phần thân phải rướn thêm cho côn tới đúng chỗ (DC-42)
        if khoa in S and J['h'].get(khoa)==S[khoa]['h']:
            c=next((c for c in F['contacts'] if c['by']==by and abs(c['t']-S[khoa]['t0']-t)<.012),None)
            if c:c['bu']=[x,y]
    for n in 'ab':keo(F[n],[(round(S[e[0]]['t0']+e[1],4),*e[2:]) for e in J[n] if e[0] in S and J['h'].get(e[0])==S[e[0]]['h']],rong)
def lam_ne(c,ne):
    """Đổi vài đòn của Xanh thành đòn hụt. ne={thứ tự đòn của Xanh trong chiêu: kiểu né}."""
    A=[q for q in c['contacts'] if q['by']=='a'];bo=[(A[i],k) for i,k in sorted(ne.items())];moc=[q['t'] for q,_ in bo];giu=[q['t'] for q in c['contacts'] if not any(q is p for p,_ in bo)]
    goc=[dict(q) for q in c['b']]
    for q,k in bo:
        t=q['t'];c['contacts']=[p for p in c['contacts'] if p is not q];ho=min([abs(t-m) for m in moc+giu if m!=t] or [1]);r=min(.15,ho*.5)
        dang,lui,con,_=chon_ne(k);x=tai(goc,t)['x'];xa=tai(c['a'],t)['x'];d=1 if x>=xa else -1;xx=abs(x-xa)+lui;x=round(xa+d*(max(430,min(560,xx)) if k=='lui' else max(470,min(500,xx))),1)      # né ở đúng cự ly côn 470-500, không né sát người (DC-29)
        c['b']=[p for p in c['b'] if not t-r<p['t']<t+r]+[D(dang,t=round(t-min(.045,r*.4),3),x=x),D(dang,t=round(t+min(.1,r*.7),3),x=round(x+8*d,1))]      # giữ dáng né tới khi côn quét qua hẳn, kể cả nhịp vung quá đà (DC-23)
        if r>=.12:
            for s,p in ((t-r,tai(goc,t-r)),(t+r,tai(goc,t+r))):c['b'].append(D(p,t=round(s,3)))
        c['b'].sort(key=lambda p:p['t'])
        for p in c['a']:
            if abs(p['t']-t)<.04:
                w=p.get('w');p.update(con)
                if w is not None:bu=N/2 if p.get('g')=='giua' else N;p['w']=round(con['w']+round((w-con['w'])/bu)*bu,3)      # cầm giữa thì hai đầu côn như nhau, khỏi quay thêm nửa vòng
                break
        nang={'hup':-.3,'ngua':-.22,'nhay':.22}.get(k,0)                 # sau khi quét qua: côn ngóc lên khỏi người hụp/ngửa, hạ xuống khỏi người nhảy (DC-23)
        for p in c['a']:
            if nang and t+.02<p['t']<=t+.12 and 'w' in p:p['w']=round(p['w']+nang,3)
        c.setdefault('cues',[]).append(D(t=round(t-.04,3),by='a',sfx='slash',k=1.2));c.setdefault('ne',[]).append(D(by='b',t=t,kieu=BIEN[0]))
        c.setdefault('after',[]).append(D(by='b',t0=round(t-.1,3),t1=round(t+.07,3)))
        if k=='lach':c['cues'].append(D(t=round(t+.02,3),by='a',dust=.8,stop=2))
    return c
def lam_vang(c,vang):
    """Đòn trúng cuối của Xanh hất Đỏ xa thêm `vang` px, đập sàn nứt đá."""
    t=max(q['t'] for q in c['contacts'] if q['by']=='a');d=1 if tai(c['b'],t)['x']>=tai(c['a'],t)['x'] else -1;bay=False
    them=[]
    for i,q in enumerate(c['b']):
        if q['t']<=t or 'x' not in q:continue
        u=min(1,(q['t']-t)/.45);q['x']=round(q['x']+d*vang*u*(2-u),1)
        if q.get('y',0)>60:bay=True;q['y']=round(q['y']*.75,1)
        elif bay and q.get('y',0)<8:                              # rơi ngửa, trượt lưng rồi mới dậy
            bay=False;ke=c['b'][i+1]['t'] if i+1<len(c['b']) else q['t']+.5
            c.setdefault('cues',[]).append(D(t=q['t'],by='b',land=1.8,dust=1.8,fx='nutDat',part='pelvis',sfx='slam',k=.8))
            R=[p['r'] for p in c['b'][:i+1] if p['t']>t and 'r' in p]
            if R and max(R)-min(R)>.5:continue                     # đang lộn vòng thì giữ cú đáp của nó (DC-19)
            for p in c['b'][:i]:
                if p['t']>q['t']-.15 and 'l' in p:p.update(l=-.5,H=min(p.get('H',150),150))
            q.update(H=38,l=-1.5,hd=-.15,hF=[-70,-40],hB=[-120,-10],fF=[176,30],fB=[150,12],face='hurt')      # nằm ngửa gần sát sàn, chân duỗi
            if ke>q['t']+.1:them.append(D(q,t=round(q['t']+min(.24,(ke-q['t'])*.65),3),x=round(q['x']+d*60,1)))
    c['b']+=them;c['b'].sort(key=lambda q:q['t'])
    return c
def lam_nang(c):
    """Đòn nặng của Xanh trên đất: trước đòn thì nén sâu, trúng rồi còn giữ thế và lấn tới, Đỏ gập người quanh đầu côn rồi mới bay."""
    for m in [q for q in c['contacts'] if q.get('nang') and q['by']=='a']:      # chỉ đòn của Xanh: đòn nặng của Đỏ mà sửa thế Xanh thì xóa mất dáng bay (DC-107)
        T=m['t'];A=c['a'];P=min(A,key=lambda q:abs(q['t']-T))
        if abs(P['t']-T)>.03 or tai(A,T).get('y',0)>5 or 'H' not in P or 'hF' not in P:continue
        d=1 if tai(c['b'],T)['x']>=tai(A,T)['x'] else -1;sau=[q['t'] for q in c['contacts'] if q['by']=='a' and q['t']>T+.01]+[q['t'] for q in c.get('ne',[]) if q['t']>T+.01];roi=min(sau+[T+9])-T
        if roi>.5:
            g=D(P,t=round(T+.16,3),x=round(tai(A,T)['x']+26*d,1),H=round(P['H']-10),l=round(P.get('l',0)+.08,3),hF=[P['hF'][0]+6,P['hF'][1]])
            lau=min(.34,roi-.2);g2=D(g,t=round(T+lau,3),x=round(g['x']+6*d,1),H=round(P['H']-4))
            sk=[q for q in A if q['t']>T+lau+.12];giu=[q for q in A if T+.005<q['t']<=T+lau+.12]
            if giu and (not sk or sk[0]['t']>T+lau+.3):sk=[D(giu[-1],t=round(T+lau+.16,3))]+sk      # chỉ đứng dậy khi Đỏ đã bay xa
            A[:]=[q for q in A if q['t']<=T+.005 or q is P]+[g,g2]+sk
        lay=[q for q in A if T-.36<q['t']<T-.08 and 'H' in q and 'hF' in q and not any(abs(q['t']-p['t'])<.03 for p in c['contacts']+c.get('ne',[]))]
        P0=tai(A,T-.4).get('f',1);xoay=any(abs((q.get('f') or P0)-P0)>.5 for q in A if T-.4<q['t']<T and 'f' in q)
        if lay and not xoay:                                         # xoay trọn người đã là lấy đà. Còn lại thì nén: hạ thấp, ngả ra sau, chân sau dài, kéo côn về hông, mũi côn hơi chếch lên
            q=lay[-1];q.update(H=104,l=-.42,hd=.2,hF=[-120,40],fF=[100,0],fB=[-215,0],face='grit');q['x']=round(tai(A,q['t'])['x']-26*d,1)
            if q['t']<T-.19 and not any(T-.17<p['t']<T-.02 for p in A):A.append(D(q,t=round(T-.13,3),H=100,x=round(q['x']-4*d,1)));A.sort(key=lambda p:p['t'])      # giữ thế nén một nhịp cho mắt kịp thấy
        m.setdefault('zoom',.05);m.setdefault('ease',.12)            # máy nhích vào đúng lúc trúng
        if m['to']!='neck':
            for q in c['b']:
                if 'l' not in q or q.get('H',0)<100:continue
                if abs(q['t']-T)<=.03 and q['t']<=T+.005:q.update(H=150,l=.82,hd=.5,hF=[150,30],hB=[130,50],face='hurt')      # gập ngay ở khung khựng
                if T+.005<q['t']<=T+.16:q.update(l=.85,hd=.4,hF=[150,20],hB=[126,44],fF=[124,74],fB=[76,60],face='hurt')
                elif T+.16<q['t']<T+.36 and q['l']<.6:q.update(l=.62,hd=.3,fF=[130,60],fB=[80,44])
    return c
def ban_engine():
    """Dấu giờ của engine (tệp js sửa sau cùng), ghi vào js/core/ban.js. Phim mang cùng dấu để trang mở từ trước biết mình đã cũ (DC-51)."""
    J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','js');B=os.path.join(J,'core','ban.js')
    v=max(int(os.path.getmtime(os.path.join(d,f))) for d,_,fs in os.walk(J) for f in fs if f.endswith('.js') and f!='ban.js');m=f"// Máy tự ghi lúc dựng phim, đừng sửa tay\nwindow.ENGINE_BAN = {v};\n"
    if not os.path.exists(B) or open(B,encoding='utf8').read()!=m:open(B,'w',encoding='utf8',newline='\n').write(m)
    return v
def mot_dao(c):
    """Đỏ chỉ có một đao ở tay trước: nhát nào soạn cho tay sau thì đổi vai hai tay quanh lúc chạm, đao vẫn là tay trước chém (DC-52)."""
    B=[q for q in c['contacts'] if q['by']=='b' and q.get('hand')=='B' and not q.get('part')]
    for m in B:
        m.pop('hand')
        for q in c['b']:
            if abs(q['t']-m['t'])<.045 and 'hF' in q and 'hB' in q:
                q['hF'],q['hB']=q['hB'],q['hF']
                if 'v' in q:q['w']=q['v']
    tu=lambda q:q['hit']-(q['hit']-q['t'])/1.6
    L=[q for q in c.get('throws',()) if q['by']=='b'];G=[q for q in L if q['hand']=='handB']
    for q in [q for q in L if q['hand']=='handF']:                   # tay trước đang cầm đao: phi đao của nó dồn sang tay trái, rời tay cùng lúc với cái gần nhất, xòe nan quạt (DC-55)
        m=min(G,key=lambda g:abs(g['t']-q['t'])) if G else None;q['hand']='handB'
        if m:
            m['chum']=-.5;q.update(chum=.5,draw=m['draw'],hit=round(max(m['hit'],tu(m)+.06)+.05,3));q['t']=round(q['hit']-(q['hit']-tu(m))*1.6,3)
    if B:                                                            # góc đao đi đường ngắn nhất giữa hai mốc, không lộn vòng
        w=None
        for q in c['b']:
            if 'w' in q:
                if w is not None:q['w']=round(gan(q['w'],w),3)
                w=q['w']
    return c
def gan(v,moc): return v+round((moc-v)/N)*N
class TranDau:
    def __init__(s,xa=1150,a=None,b=None):
        s.a=[D(D(t=0,x=0,y=0,H=200,l=.05,hd=0,hF=[100,0],hB=[50,30],w=-.5,fF=[100,0],fB=[-110,0],f=1,r=0,face='angry'),**(a or {}))]
        s.b=[D(D(t=0,x=xa,y=0,H=140,l=.45,hd=-.25,hF=[70,40],hB=[20,60],w=-2.8,v=-2.9,fF=[120,0],fB=[-130,0],f=-1,r=0,face='angry'),**(b or {}))]
        s.lop={m:[] for m in LOP};s.so=[];s.t=0
    def _cuoi(s,n): return tai(getattr(s,n),s.t)
    def nhip(s,ma,c,luc=3,the=0,y='',toc=1.,cho=.12,phan=.35,hoi=None,may=None,cheo=True,giu_huong=False,sua=None,ne=None,vang=0,linh=()):
        """phan: phần quãng lệch do Xanh bước (còn lại Đỏ lướt). toc>1 là nhanh hơn. cho: giây nối tối thiểu. sua: hàm vá chiêu trước khi ghép, nhận chính dict của chiêu."""
        ten=c if isinstance(c,str) else c.get('ten','mới')
        c=chieu(c) if isinstance(c,str) else copy.deepcopy(c)
        if sua:sua(c)
        if getattr(s,'mot_dao',0):mot_dao(c)
        if ne:lam_ne(c,ne)
        if vang:lam_vang(c,vang)
        if linh:c.setdefault('linh',[]).extend(dict(q) for q in linh)
        chot=c.get('chot')                                           # đòn lấy từ phim đã chốt (kho_don.py): giữ nguyên dáng, không qua các bước làm nặng, chặn gập lần nữa
        for q in () if chot else c.get('contacts',[]):                                # côn đánh trúng gần cuối côn: thân hai người cách gấp đôi lúc đao trúng (DC-27)
            if q['by']=='a' and not q.get('part') and q.get('s',0)>0 and not q.get('khoa'):q['s']=max(q['s'],TAM_CON)
        for q in () if chot else c.get('contacts',[]):                                # đòn côn nặng trúng người thì phải thấy nặng
            if q['by']=='a' and q['to'] not in('weapon','cross') and q.get('power')=='heavy' and not q.get('tudo'):q['nang']=True;q['freeze']=8
        if not chot:lam_nang(c)
        for q in c.get('linh',[]):                                    # linh thú hiện ngay sau lúc trúng để không che điểm chạm
            T=next((p['t'] for p in c.get('contacts',[]) if p.get('nang') and q['t0']-.1<=p['t']<=q['t0']+.75 and q['by']=='a' and q['kieu']=='lao'),None)
            if T is not None:q['t1']=round(max(q['t1'],T+.85),3);q['t0']=round(T+.03,3)
        for n in 'ab' if s.so else '':                               # chiêu trước hết lúc còn lơ lửng: rơi cho đủ giờ rồi đáp, không kéo tụt xuống sàn (DC-56)
            P=s._cuoi(n);cao=P.get('y') or 0
            if cao<60:continue
            kia=s._cuoi('b' if n=='a' else 'a');lui=1 if P['x']>=kia['x'] else -1;roi=round(.1+math.sqrt(2*cao/3600),3);r=round((P.get('r') or 0)/N)*N;L=getattr(s,n)
            for u,q in ((.45,D(y=cao*.72,H=176,l=.2,hd=-.1,fF=[80,90],fB=[-70,70])),(.85,D(y=cao*.2,H=206,l=.12,hd=-.1,fF=[110,16],fB=[-80,30])),(1,D(y=0,H=176,l=.3,fF=[130,0],fB=[-120,0])),(1.35,D(y=0,H=112,l=.5,hd=-.25,fF=[146,0],fB=[-136,0]))):
                L.append(D(q,t=round(s.t+roi*u,4),x=round(P['x']+lui*150*min(1,u),1),r=r))
            s.lop['cues'].append(D(t=round(s.t+roi,4),by=n,land=.8));s.t=L[-1]['t']
        A,B=s._cuoi('a'),s._cuoi('b');d0=B['x']-A['x'];a0,b0=tai(c['a'],0),tai(c['b'],0);e0=b0['x']-a0['x']
        if d0*e0<0 and not giu_huong:
            lat(c)
            for q in c.get('phep',()) if chot else ():
                if 'lx' in q:q['lx']=-q['lx']
            a0,b0=tai(c['a'],0),tai(c['b'],0);e0=-e0
        dau_van=hashlib.md5((json.dumps(c,sort_keys=True,ensure_ascii=False,default=str)+f'|{toc}').encode()).hexdigest()[:10]   # dấu vân tay chiêu: đổi nội dung, chiều hay tốc độ thì canh điểm chạm lại (chinh_cham_chieu)
        le=d0-e0                                                    # dương: hai người đang xa hơn chiêu cần
        xa=A['x']+le*phan;dx=xa-a0['x'];di=max(abs(le)*phan,abs(le)*(1-phan))
        noi=max(cho,di/HOI if s.so else 0);t0=round(math.ceil(round((s.t+noi)*60,1 if chot else 3))/60,4);noi=t0-s.t      # nhịp nào cũng bắt đầu đúng khung, nếu không thêm bớt nhịp trước sẽ làm lệch điểm chạm phía sau (TC-20)
        for n,P,di_ in (('a',A,le*phan),('b',B,-le*(1-phan))):
            L=getattr(s,n)
            if abs(di_)>130 and noi>.16 and s.so:                    # quãng nối dài thì có dáng lướt, không trôi thẳng
                f=1 if (P.get('f') or 1)>0 else -1;tien=di_*f>0;q=tai(c[n],0)
                for u,fF,fB in ((.36,[130,14],[-120,20]),(.72,[-40,30],[110,6])):
                    L.append(D(t=round(s.t+noi*u,4),x=round(P['x']+di_*u,1),y=0,H=150 if n=='b' else 178,l=(.62 if n=='b' else .34) if tien else -.05,hd=-.3 if tien else 0,fF=fF,fB=fB))
            K=[dict(q) for q in c[n]]
            for m in ('w','r','v'):
                truoc=next((q[m] for q in reversed(L) if m in q),None);dau=next((q[m] for q in K if m in q),None)
                if truoc is None or dau is None:continue
                v=gan(dau,truoc)-dau
                for q in K:
                    if m in q:q[m]=round(q[m]+v,3)
            for q in K:
                q['t']=round(t0+q['t']/toc,4)
                if 'x' in q:q['x']=round(q['x']+dx,1)
                if n=='b':q.setdefault('z',0)
                else:q.setdefault('q',0);q.setdefault('z',0)
            if not any('v' in q for q in K) and n=='b':
                for q in K:q['v']=next((p['v'] for p in reversed(L) if 'v' in p),-2.9)
            L.extend(K)
        for m in LOP:
            for q in c.get(m,[]):
                q=dict(q)
                for g in GIO:
                    if g in q:q[g]=round(t0+q[g]/toc,4)
                for p in ('x','x0','x1'):
                    if p in q and m in('plants','waves','mist','lose'):q[p]=round(q[p]+dx,1)
                if m=='contacts' and cheo and q['by']=='a' and q['to']=='weapon' and not q.get('khoa'):      # khoa: côn đè hoặc kẹp lấy đao, không phải đòn để Đỏ đỡ
                      # Đỏ có hai đao: đỡ là bắt chéo
                    q['to']='cross'
                    if .8<(q.get('ang') or 0)%math.pi<2.3:q['guard']='cao'
                s.lop[m].append(q)
        for q in () if chot else s.lop['contacts']:                                   # không gập kép: engine tự gập người trúng đòn, dáng soạn sẵn chỉ được chúi ít
            if q['t']>=t0 and q['to'] in('pelvis','neck') and not q.get('guc'):      # guc: bị đạp lưng thì cứ để chúi
                for p in getattr(s,'b' if q['by']=='a' else 'a'):
                    if -.02<=p['t']-q['t']<=.13 and 'l' in p:p['l']=min(p['l'],.12);p['hd']=min(p.get('hd',0),.15)
        s.t=max(s.a[-1]['t'],s.b[-1]['t'])
        s.so.append(D(khoa=f"{ten}#{sum(1 for q in s.so if q['ten']==ten)}",h=dau_van,ma=ma if isinstance(ma,(list,tuple)) else [ma],ten=ten,t0=t0,t1=s.t,luc=luc,the=the,y=y,hoi=hoi or (s.so[-1]['hoi'] if s.so else 1),may=may or {}))
        return s
    # ---------- đạo diễn ----------
    def may_quay(s,duoi=1.5,can=0):
        """Đường máy từ khoảng cách, độ cao và lực: xa thì xoay nhiều, bay cao thì lùi và hạ ống kính, đòn nặng thì nhích vào rồi nhả."""
        L=[];cu=None;dau=1
        for i,b in enumerate(s.so):
            n=max(1,round((b['t1']-b['t0'])/.75))
            for j in range(n):
                t=b['t0']+(b['t1']-b['t0'])*j/n;A,B=tai(s.a,t+.15),tai(s.b,t+.15);xa=abs(A['x']-B['x']);rong=max([xa]+[abs(tai(s.a,t+k)['x']-tai(s.b,t+k)['x']) for k in (.3,.45)]);cao=max(A.get('y',0),B.get('y',0))
                yaw=.08+.5*min(1,max(0,(xa-460)/650));yaw*=1-.8*min(1,cao/400);          # gần nhau hay đang trên không thì nhìn ngang, hai bóng người không bị bóp dính vào nhau
                yaw=min(.6,yaw+.02*b['luc']*(j%2))
                zoom=1.0+.028*(b['luc']-2)-.24*min(1,cao/800)-.52*min(1,max(0,rong-540)/760);pitch=.13-.06*min(1,cao/420)
                if can and max(abs(tai(s.a,t+u)['x']-tai(s.b,t+u)['x']) for u in (-.3,0,.3,.6,.9))<640 and max(tai(q,t+u).get('y',0) for q in (s.a,s.b) for u in (0,.3,.6))<200:                    # can: đang trao đòn dồn dập sát nhau thì máy dí vào, tối đa 1+can lần; tách ra hay bay lên thì tự lùi
                    day=sum(1 for q in s.lop.get('contacts',[])+s.lop.get('ne',[]) if abs(q['t']-t-.2)<.55);zoom*=1+can*min(1,day/3)
                ep=b['may'].get('ep')                               # ep=True: kịch bản ép hẳn cỡ khung, bỏ trần +.04
                q=D(t=round(t,3),yaw=round(yaw*b['may'].get('phia',1),3),pitch=round(pitch,3),zoom=round(zoom,3),focus=.5);q.update({m:v if m!='zoom' or ep else min(v,q['zoom']+.04) for m,v in b['may'].items() if m not in('phia','ep','moc')})      # xa nhau thì máy phải lùi, kịch bản không ép gần được
                if cu and q['t']-cu['t']<.45:continue
                if cu:                                              # máy có quán tính: không xoay quá .55 rad/giây
                    m=.55*(q['t']-cu['t']);q['yaw']=round(max(cu['yaw']-m,min(cu['yaw']+m,q['yaw'])),3)
                L.append(q);cu=q
        for b in s.so:                                              # moc: đặt thẳng mốc máy trong một nhịp, giờ tính từ đầu nhịp. Mốc tự sinh cách dưới .12 giây bị thay
            for dt,d in b['may'].get('moc',()):
                t=round(b['t0']+dt,3);truoc=[q for q in L if q['t']<=t]
                g=D(truoc[-1] if truoc else L[0],t=t);g.update(d)
                L=[q for q in L if abs(q['t']-t)>.05]+[g]      # xoá hẹp thôi: đường máy thưa thì hàm safe() không kịp nhìn trước, người chạm mép và máy giật
        L.sort(key=lambda q:q['t'])
        L.append(D(L[-1],t=round(s.t+duoi,3)));L[0]['t']=0;return L
    def cham_chuan(s,toi_da=4):
        """Ngân sách quay chậm: chỉ giữ ở những đòn nặng nhất, mỗi hồi nhiều nhất một lần."""
        C=[q for q in s.lop['contacts']+s.lop['cues'] if q.get('slow')];hoi=lambda t:next((b for b in s.so if b['t0']-.2<=t<=b['t1']+.01),s.so[-1])
        giu=[];da=set()
        for q in sorted(C,key=lambda q:-hoi(q['t'])['luc']):
            h=hoi(q['t'])['hoi']
            if h in da or len(giu)>=toi_da:q.pop('slow')
            else:da.add(h);giu.append(q['t'])
        return sorted(giu)
    def vet_thuong(s,moc):
        """moc: [(từ giây, tới giây, ai, gục, nặng)]. Thân gục thêm và hông thấp hơn, chỉ khi đang đứng trên đất."""
        for t0,t1,n,guc,nang in moc:
            for q in getattr(s,n):
                if t0<=q['t']<=t1 and not q.get('y') and 'l' in q and q.get('H',0)>120:q['l']=round(q['l']+guc,3);q['hd']=round(q.get('hd',0)+guc*.8,3);q['H']=q['H']-nang
    # ---------- biên kịch ----------
    def soat(s,can=()):
        """Soát kịch bản trước khi dựng hình. Trả về danh sách chỗ yếu."""
        loi=[];co={m for b in s.so for m in b['ma']};thieu=[m for m in can if m not in co];C=sorted(q['t'] for q in s.lop['contacts']+[D(t=q['hit']) for q in s.lop['throws']]+s.lop['ne'])
        if thieu:loi.append('thiếu thức: '+' '.join(thieu))
        X=[q for q in s.lop['contacts'] if q['by']=='a'];trung=sum(q['to'] not in('weapon','cross') for q in X);ne=len(s.lop['ne']);s.tile=D(ne=ne,do=len(X)-trung,trung=trung,phan_tram_ne=round(100*ne/max(1,ne+trung)))
        ten=[b['ten'] for b in s.so];lap={x for x in ten if ten.count(x)>1}
        if lap:loi.append('lặp chiêu: '+' '.join(sorted(lap)))
        v=[b['the'] for b in s.so if b['the']];doi=sum(1 for p,q in zip(v,v[1:]) if p*q<0)
        if doi<6:loi.append(f'thế trận chỉ đổi chủ {doi} lần, cần 6')
        for h in sorted({b['hoi'] for b in s.so}):
            L=[b['the'] for b in s.so if b['hoi']==h]
            if len(L)>2 and (min(L)>=0 or max(L)<=0):loi.append(f'hồi {h}: một bên lấn suốt, không có giằng co')
        M=[max(b['luc'] for b in s.so if b['hoi']==h) for h in sorted({b['hoi'] for b in s.so})]
        if M and M[-1]<max(M):loi.append('hồi cuối không phải hồi mạnh nhất')
        for p,q in zip([0]+C,C+[s.t]):
            if q-p>2.4:loi.append(f'quãng loãng {p:.1f}–{q:.1f} giây, không có đòn nào tới')
        for n,ai in (('a','Xanh'),('b','Đỏ')):                          # hai mốc sát nhau mà cách xa: người dịch chuyển tức thời
            L=[q for q in getattr(s,n) if 'x' in q]
            for p,q in zip(L,L[1:]):
                d=abs(q['x']-p['x']);dt=max(q['t']-p['t'],.001)
                if d>45 and d/dt>3600:loi.append(f"{ai} nhảy chỗ {d:.0f} px trong {dt:.3f} giây, lúc {q['t']:.2f} ({next((b['ten'] for b in s.so if b['t0']<=q['t']<=b['t1']+.01),'nối nhịp')})")
        return dict(tile=s.tile,giay=round(s.t,1),nhip=len(s.so),cham=len(C),moi_giay=round(len(C)/s.t,2),doi_the=doi,loi=loi)
    def bang(s):
        return '\n'.join(f"{i+1:2} | {b['t0']:5.1f}–{b['t1']:5.1f} | hồi {b['hoi']} | {'+'.join(b['ma']):9} | {b['ten']:20} | lực {b['luc']} | thế {b['the']:+d} | {b['y']}" for i,b in enumerate(s.so))
    def flow(s,**them):
        return D({m:sorted(v,key=lambda q:q.get('t',q.get('t0',q.get('draw',0)))) for m,v in s.lop.items() if v},a=s.a,b=s.b,lens=s.may_quay(),**them)
