# Tập 2, bản c (19/12/2026): dựng lại thứ tự theo nhận xét người dùng gửi. Đỏ ép sân, Xanh lật, nín thở, Rồng Hổ rồi vào thẳng đòn kết. 8 nhịp thay vì 13.
#   python -X utf8 tools/film/lam_phim.py tap_2_c
# Động tác lấy từ tap_2_b.py. Ở đây chỉ có thứ tự, nhịp nhanh chậm, độ khựng, máy quay, nhạc.
import sys,os,math
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from tap_2_b import *
import dao_dien
dao_dien.HOI=1250.                                          # px mỗi giây khi lướt nối hai chiêu; mức chung 1500 làm hông lao tới 40 px một khung ở chỗ nối
def bung(f,toc=.86,vut_=.7):
    """Siết nhịp: cả chiêu chạy nhanh lên (toc: số lần thời gian, nhỏ là nhanh), riêng khúc vung tay chân ngay trước điểm chạm nhanh thêm nữa."""
    def h():
        m=f();g=[(0,99,toc)]
        for q in m['contacts']:g.append((round(max(0,q['t']-.08),3),q['t'],round(vut_-toc+1,3)))
        m['gian']=K=m.get('gian',[])+g;W=lambda t:round(t+sum((k-1)*max(0,min(t,b)-a) for a,b,k in K),4)
        for q in m.get('grips',[]):q['t0'],q['t1']=W(q['t0']),W(q['t1'])      # cham_xoay không dời giờ nắm
        return m
    h.__name__,h.__doc__=f.__name__,f.__doc__;return h
import tay
from da import DEP
DEP['ha_vuon']=dict(cao=92,l=-.5,H=230)                       # đá ống chân mà vẫn ngả hết vai hông, không đứng thẳng đưa cẳng
tay.KIEU['xoc']=dict(tay.KIEU['xoc'],toi=[160,-92])              # xốc cằm vươn dài, bản gốc tay còn co
def lien_quyen():
    """Đỏ dồn tám đòn tay không hở nhịp, cách nhau 0,13 giây. Xanh vừa lùi vừa gạt cao, gạt thấp sáu cú, lọt cú xốc cằm rồi ăn trọn song chưởng (DC-131)."""
    t=[.26,.39,.52,.65,.78,.91,1.06,1.28];X=[60,96,132,168,204,240,284,350];k=['thang','cheo','moc','cheo','thang','moc','xoc','song'];tay=['F','B','F','B','F','B','F','FB'];t6,t7=t[6],t[7]
    che={'thang':dict(H=174,hF=[104,-96],hB=[78,-84]),'cheo':dict(H=170,hF=[80,-70],hB=[104,-92]),'moc':dict(H=150,l=.34,hF=[90,64],hB=[62,40])}
    return doi_vai(xong('lien_quyen',
     [A(0,-60,'nap')]+lien_tay(list(zip(t,X,tay,k)),vao=.17,lui=70)+[A(t7+.26,364,'nap',H=176)],
     [A(0,372,'thu',f=-1),A(t[0]-.06,424,'cheo',f=-1,**che['thang'])]+[A(t[i]+u,X[i]+380+w,'cheo',f=-1,**che[k[i]]) for i in range(6) for u,w in((-.02,0),(.035,12))]
      +[A(t6-.05,606,'cheo',f=-1,H=160,l=.26,hF=[60,50],hB=[30,50]),A(t6,X[6]+262,'thu',f=-1,H=186,l=.06),A(t6+.08,626,'nga_nhe',f=-1,l=-.34),A(t7-.04,644,'nga_nhe',f=-1,H=196,l=-.2),A(t7,X[7]+306,'nga_nhe',f=-1),A(t7+.09,712,'gap',f=-1),A(t7+.24,812,'gap_sau',f=-1),A(t7+.36,848,'ma_kep',f=-1,H=150,l=.3)],
     [H(t[i],'a','handF','hand'+tay[i],short=12,low=0,kick=12+i) for i in range(6)]+[H(t6,'a','neck','handF',short=30,low=-6,kick=26,ang=-1.2,zoom=.03),H(t7,'a','neck','handF',short=40,low=56,kick=40,zoom=.05)],
     vut((t[0]-.07,'a',1),(t6-.07,'a',1.4),(t7-.07,'a',1.6))+[c(.04,'a',sfx='dash',dust=1.2),c(t[2],'b',dust=1.2),c(t[5],'b',dust=1.2),c(t7,'a',dust=1.6),c(t7+.1,'b',dust=1.7)],
     phep=[q for i in(1,3,5) for q in sang(t[i],'a','handB','handF',.35)]+sang(t6,'a','handF','neck',.65,-1.2)+sang(t7,'a','handF','neck',.75)))
def doi_cong():
    """Áp sát đổi đòn liên tục, mười hai cú cách nhau 0,13 giây: Đỏ dồn bốn, Xanh trả bốn, rồi mỗi bên hai, chót hai nắm đấm nện thẳng vào nhau, cả hai cùng trượt lùi (người dùng 19/12: thiếu liên hoàn)."""
    g=.13;t=[round(.34+g*i,3) for i in range(12)];T=round(t[-1]+.36,3)
    XA=[110,146,182,218, 196,160,124,88, 120,150, 126,96];che=[dict(H=172,hF=[104,-90],hB=[78,-84]),dict(H=166,hF=[80,-70],hB=[104,-90]),dict(H=150,l=.34,hF=[92,62],hB=[64,40])]
    DO=[('F','thang'),('B','cheo'),('F','moc'),('B','cheo')];XN=[('F','cheo'),('B','thang'),('F','moc'),('B','cheo')]
    danh=lambda I,Ds,f,n:lien_tay([(t[i],(XA[i] if f>0 else -(XA[i]+378)),a,b) for i,(a,b) in zip(I,Ds)],vao=.1,lui=30,stt=n)
    def do_(I,Ds,f): return [A(round(t[i]+u,3),(XA[i] if f>0 else XA[i]+378)-w*f,'cheo',f=f,**che[{'thang':0,'cheo':1,'moc':2}[k]]) for i,(_,k) in zip(I,Ds) for u,w in((-.03,0),(.03,10))]
    I1,I2,I3,I4=range(0,4),range(4,8),range(8,10),range(10,12)
    a=noi_da([A(0,-60,'nap'),A(.14,20,'chay',fF=[90,0],fB=[-70,30])],danh(I1,DO,1,0),do_(I2,XN,1),danh(I3,DO[:2],1,4),do_(I4,XN[:2],1),[A(T-.2,50,'nap',H=158,l=-.1,hF=[-50,20],hB=[60,-40],face='grit')])
    b=noi_da([A(0,600,'nap',f=-1),A(.2,520,'ma',f=-1,H=170)],do_(I1,DO,-1),P_(danh(I2,XN,1,0) if 0 else lien_tay([(t[i],-(XA[i]+378),u,v) for i,(u,v) in zip(I2,XN)],vao=.1,lui=30,stt=6)),do_(I3,DO[:2],-1),P_(lien_tay([(t[i],-(XA[i]+378),u,v) for i,(u,v) in zip(I4,XN[:2])],vao=.1,lui=30,stt=10)),[A(T-.2,530,'nap',f=-1,H=150,l=-.1,hF=[-50,20],hB=[60,-40],face='grit')])
    a+=[D(t=round(T-.1,3),hF=[150,-24],hB=[-40,20],w=0),A(T,96,'dam',l=.34,H=176,hF=[190,-24],hB=[-70,30],fF=[130,0],fB=[-150,0],face='shout'),A(T+.1,90,'dam',l=.28,H=170,hF=[186,-28],hB=[-70,20],face='shout'),A(T+.2,0,'ma_kep',H=130,l=.4,hF=[60,10],hB=[-110,0],face='grit'),A(T+.34,-60,'ma_kep',H=122,l=.46,hF=[-60,40],hB=[-120,10],face='grit')]
    b+=[D(t=round(T-.1,3),hF=[150,-24],hB=[-40,20],w=0),A(T,474,'dam',f=-1,l=.34,H=172,hF=[190,-24],hB=[-70,30],fF=[130,0],fB=[-150,0],face='shout'),A(T+.1,480,'dam',f=-1,l=.28,H=166,hF=[186,-28],hB=[-70,20],face='shout'),A(T+.2,540,'ma',f=-1,H=150,l=.3,hF=[80,-10],hB=[-90,20],face='grit'),A(T+.34,566,'ma',f=-1,H=160,l=.2,hF=[90,-40],hB=[-60,20],face='grit')]
    L=[(t[i],'a',DO[i][0]) for i in I1]+[(t[i],'b',XN[i-4][0]) for i in I2]+[(t[i],'a',DO[i-8][0]) for i in I3]+[(t[i],'b',XN[i-10][0]) for i in I4]
    return doi_vai(xong('doi_cong',a,b,
     [H(x,by,'handF','hand'+m,short=12,low=0,kick=12,ang=0 if by=='a' else 3.14) for x,by,m in L]+[H(T,'b','handF','handF',short=8,low=0,kick=44,ang=3.14,zoom=.06)],
     vut((t[0]-.07,'a',1.2),(T-.08,'b',1.6))+[c(.03,'a',sfx='dash',dust=1.4),c(.05,'b',sfx='dash',dust=1.5),c(t[3],'b',dust=1.3),c(t[6],'a',dust=1.2),c(t[9],'b',dust=1.2),c(T,'a',dust=1.8),c(T+.06,'b',dust=2),c(T+.2,'a',dust=1.4)],
     phep=[q for i in(1,5,7,9) for q in sang(L[i][0],L[i][1],'hand'+L[i][2],'handF',.35,0 if L[i][1]=='a' else 3.14)]+sang(T,'b','handF','handF',.9,3.14,True)))
def ngu_cuoc():
    """Xanh trả liền năm cú đá, mỗi cú một bước ép tới: quét ống, sườn, đạp bụng, vút mặt, đạp hậu tầm cao. Đỏ co gối, đỡ, đỡ, hụp, rồi bắt chéo tay chịu cú chót, trượt dài nhưng không ngã."""
    t=[.3,.68,1.06,1.44,1.82];X=[90,176,262,346,434]
    return xong('ngu_cuoc',
     noi_da([A(0,-20,'cung')],da_dep('ha',t[0],X[0])[1:],da_sau(t[1],X[1],cao=262,nga=-.36)[1:],da_dep('suon',t[2],X[2])[1:],da_sau(t[3],X[3],cao=330,nga=-.5)[1:],da_dep('bung',t[4],X[4])[1:]),
     [A(0,440,'ma_kep',f=-1),A(t[0]-.06,398,'co_goi',f=-1),A(t[0],398,'co_goi',f=-1,hF=[100,-40],hB=[70,-20]),A(t[0]+.1,424,'co_goi',f=-1,l=-.1)]
      +do(t[1],494,66,1,lau=.2)+[A(t[2]-.09,574,'cheo',f=-1,H=176,hF=[92,-40],hB=[70,-50]),A(t[2],584,'cheo',f=-1,H=168,hF=[92,-44],hB=[74,-50]),A(t[2]+.1,628,'cheo',f=-1,H=152,l=.3),
       A(t[3]-.1,640,'ma_kep',f=-1,H=112,l=.5,hF=[90,-30],hB=[60,-10]),A(t[3],648,'ma_kep',f=-1,H=92,l=.62,hF=[84,-10],hB=[50,10]),A(t[3]+.1,672,'ma_kep',f=-1,H=104,l=.56,hF=[60,30],hB=[-60,60])]
      +do(t[4],752,210,1,lau=.36)+[A(t[4]+.46,970,'nap',f=-1,H=150)],
     [H(t[0],'a','footF','footF',short=12,low=0,kick=16),H(t[1],'a','handF','footB',short=14,low=0,kick=22),H(t[2],'a','handF','footF',short=14,low=0,kick=26),H(t[4],'a','handF','footF',short=14,low=0,kick=40,zoom=.05)],
     vut(*[(x-.07,'a',1.1+.12*i) for i,x in enumerate(t)])+[c(.04,'a',sfx='dash',dust=1.3),c(t[1],'a',dust=1.3),c(t[2]+.06,'b',dust=1.5),c(t[4],'a',dust=1.6),c(t[4]+.1,'b',dust=2),c(t[4]+.24,'b',dust=1.5)],
     phep=sang(t[0],'a','footF','footF',.4)+sang(t[1],'a','footB','handF',.5)+sang(t[2],'a','footF','handF',.6)+[P('khi','a',t[3]-.18,t[3]+.12,part='footB',k=1.2)]+sang(t[4],'a','footF','handF',.8,0,True))
from than import quay
from cuoc import phi_cuoc,dap,bo_got
def dap_bay(t,x,y,chan,cao,da=400,pha='12345',**q):
    """Phi cước đạp xuống (viết lại 19/12/2026: người dùng chê bản cũ như nằm ngửa đá tại chỗ, dễ bị bắt chân). Thân thẳng hơi chồm tới, hai tay thủ, gối sau co; hông cao hơn bàn chân nên sức nặng dồn lên gót.
    Hông vẫn đang lao lúc chạm và còn lấn qua điểm chạm. da: quãng lao từ chỗ nhún. Pha 4, 5 (nảy ra, đáp) lấy của phi_cuoc. Chạm cách hông chừng 240."""
    H=200;F=chan=='F';a,b=('fF','fB') if F else ('fB','fF');ra=round((246**2-(H-cao)**2)**.5);T='hF','hB'
    tr,sa=T[::-1] if F else T                                # tay trước đối bên chân đá
    def m(dt,dx,cy,h,cd,cp,**k_): return D(t=round(t+dt,3),x=round(x+dx,1),y=round(cy,1),H=h,f=1,r=0,nhin=0,dang='dc_db'+chan+str(dt),**{a:cd,b:cp},**k_)
    K=[]
    if '1' in pha:K+=[m(-.38,-da,0,146,[-96,0],[70,0],l=.5,hd=-.2,hF=[-84,44],hB=[-120,10],face='grit'),
                      m(-.25,-da*.68,y*.12,206,[40,60],[-96,-round(y*.12)],l=.36,hd=-.2,hF=[70,-80],hB=[40,-70],face='grit')]
    if '2' in pha:K+=[m(-.125,-da*.33,y+26,H,[92,H-34],[-70,H-96],l=.2,hd=-.1,**{tr:[76,-44],sa:[-70,10]},face='grit')]
    if '3' in pha:K+=[m(-.045,-da*.115,y+14,H,[round(ra*.66),round(cao+(H-cao)*.5)],[-62,H-100],l=.08),
                      m(0,0,y,H,[ra,cao],[-58,H-96],l=-.06,hd=.06,**{tr:[70,-40],sa:[-104,36]},face='shout',**q),
                      m(.07,30,y-12,H,[round(ra*.97),cao+4],[-60,H-92],l=.04,hd=.1,**{tr:[70,-36],sa:[-112,30]})]
    return K+(phi_cuoc(t,x+30,y,chan,cao,pha=pha.lstrip('123')) if pha.lstrip('123') else [])
def cuoc_khong(t,x,y,i,cao,l,ten,H=200):
    """Một cú trong chuỗi đá trên không: chân này duỗi thẳng, chân kia co sát, cú sau đổi chân. Cách nhau chừng 0,13 giây."""
    ra=round((246**2-(H-cao)**2)**.5);F=i%2==0;g=lambda a_,b_:dict(fF=a_,fB=b_) if F else dict(fF=b_,fB=a_);k_=dict(H=H,f=1,r=0,nhin=0,hF=[74,-44] if F else [64,-70],hB=[-70,20] if F else [-96,40])
    return [D(t=round(t-.055,3),x=x-26,y=y+4,l=l+.12,dang=f'dc_{ten}{i}a',**g([96,H-46],[34,H-118]),**k_,face='grit'),D(t=round(t,3),x=x,y=y,l=l,hd=.04,dang=f'dc_{ten}{i}b',**g([ra,cao],[-34,H-104]),**k_,face='shout'),D(t=round(t+.03,3),x=x+10,y=y,l=l,dang=f'dc_{ten}{i}c',**g([ra-3,cao+3],[-10,H-92]),**k_)]
def phi_long():
    """Mở màn: Xanh lao tới đấm, Đỏ xoay lưng đổ người ngang cho cú đấm sượt qua, gót sau đạp thẳng vào ngực (đúng cú đá xoay của Xanh mà người dùng thích, 19/12). Xanh văng ngang nửa sân.
    Đỏ không đứng nhìn: lướt đuổi theo, bay đạp chéo xuống; Xanh lộn ngửa thoát sát nút, gót bổ nứt sàn, Đỏ vọt từ dáng đáp vào đá tiếp luôn. Đỏ bắn bốn cước cùng một chân, vừa đá vừa lấn cho Xanh đỡ tối mặt, xoay lưng đạp thủng thế đỡ, quét ống chân, bật lên mặt, rồi bước vào thúc chỏ xéo lên trúng cằm (người dùng 19/12: bản bốn thế lộn nhào loạn và nhanh quá, khó nhìn).
    Xanh ngửa mặt lảo đảo, Đỏ lao theo bồi thì Xanh đã giậm chân lao ngược lại, đấm thẳng hai nắm vào ngực: Đỏ gập người trượt dài, chống tay mới đứng lại được. Khúc đầu không còn một chiều."""
    T=.54;L=T+.72;S1=1.74;g_=[round(S1+u,3) for u in(.44,.6,.76,.92,1.34,1.76,1.94)];S2=round(S1+2.34,3);S3=round(S2+.84,3);DX=1286;X_=[1060,1092,1124,1156,1180,1292,1300]      # bốn cước cùng một chân cách .16 giây, vừa bắn vừa lấn tới như pha đấm liên hoàn; cú xoay lưng phá thế đỡ trúng bụng; quét ống chân rồi cùng chân bật lên mặt (người dùng 19/12: đứng yên cho đỡ hết thì không đã, DC-141). S2: chỏ lên cằm
    def m(t,x,y,H,l,hd,hF,hB,fF,fB,face='grit',**k_): return D(t=round(t,3),x=x,y=y,f=1,r=0,H=H,l=l,hd=hd,hF=hF,hB=hB,fF=fF,fB=fB,nhin=0,face=face,dang='dc_dd'+str(round(t,2)),**k_)
    def q(t,px,ph,r,**k_): return quay(round(t,3),px,ph,r,dang='dc_dq'+str(round(t,2)),**{**dict(face='grit'),**k_})
    gian_=[(T+.2,S1-.24,.72),(S3+.14,S3+.7,.5)]      # rút quãng chạy đuổi, quãng đáp và quãng trượt: người dùng chê khúc đầu thưa, khựng (DC-132)
    def ban(kieu,i):                                                          # cước bắn liên: gối giữ cao, chỉ cẳng chân duỗi hết rồi gập lại
        L=[dict(z,f=1,nhin=0) if 'x' in z else z for z in da_dep(kieu,g_[i],X_[i])[2:6]];L[0]['t']=round(g_[i]-.085,3);return L+[dict(L[-1],t=round(g_[i]+.04,3),x=X_[i]+6,dang='dc_ban'+str(i))]
    nhin_=lambda L:[dict(z,f=1,nhin=0) if 'x' in z else z for z in L]
    cuoc3=noi_da([z for z in da_dep('mat',g_[0],X_[0]) if g_[0]-.18<z['t']<g_[0]+.01]+ban('mat',0)[-1:],ban('bung',1),ban('mat',2),ban('suon',3),[dict(z,fF=[80,110]) if i==0 else z for i,z in enumerate(da_xoay(g_[4],X_[4],cao=268)[1:12])],nhin_(da_dep('ha_vuon',g_[5],X_[5])[1:9]),nhin_(da_dep('mat',g_[6],X_[6])[1:9]))
    cuoc3=[dict(z,y=0) if 'x' in z else z for z in cuoc3]
    return doi_vai(xong('phi_long',
     [A(0,40,'cung')]+[z for z in da_xoay(T,196,cao=330) if z['t']<T+.43]+[m(1.02,256,0,108,.66,-.34,[-50,60],[-116,10],[84,0],[-120,0]),m(1.12,300,16,168,.84,-.48,[-110,30],[-150,-20],[120,70],[-180,-10]),
        m(1.26,460,170,186,.7,-.4,[-124,10],[-156,-40],[70,110],[-200,90]),m(1.42,650,290,190,.2,-.2,[70,-60],[-80,-60],[70,150],[-70,110]),
        m(1.54,800,210,196,-.38,.1,[-70,90],[66,-40],[185,28],[10,104],'shout'),m(1.65,915,96,190,-.46,.14,[-96,80],[62,-44],[192,30],[4,96],'shout'),          # bay đạp chéo xuống, thân và chân thành một đường dài (người dùng 19/12)
        m(S1,985,0,164,-.3,.1,[-110,50],[60,-30],[190,0],[-50,26],'shout'),m(S1+.1,1004,0,112,.34,-.2,[-60,60],[-110,30],[170,0],[-90,0]),m(S1+.22,1016,0,138,.46,-.2,[60,0],[-60,40],[84,0],[-110,0])]+cuoc3
      +[m(S2-.2,DX+20,0,152,.26,-.1,[60,-10],[-50,60],[100,0],[-80,0]),m(S2-.1,DX+46,0,140,.16,-.2,[70,-20],[-4,-70],[120,0],[-110,0]),D(t=round(S2-.13,3),hB=[-4,-72]),
        m(S2,DX+140,0,208,.3,-.2,[-50,70],[-2,-74],[96,0],[-116,0],'shout'),m(S2+.12,DX+152,0,216,.24,-.24,[-60,70],[-2,-78],[92,0],[-120,0],'shout'),m(S2+.3,DX+176,0,176,.2,-.1,[80,-40],[40,-20],[90,0],[-90,0]),
        m(S2+.52,DX+214,0,158,.34,-.1,[-40,20],[60,-40],[110,0],[-100,0]),m(S3-.08,DX+290,0,172,.2,-.1,[80,-30],[-70,10],[100,0],[-110,0],'shout'),
        A(S3,DX+300,'thu',H=176,l=.04,hF=[70,-30],hB=[50,-50],face='hurt'),A(S3+.07,DX+248,'gap',y=16,H=168,l=.56,hF=[120,-30],hB=[110,0],face='hurt'),A(S3+.18,DX+142,'gap',y=26,H=156,l=.6,hF=[130,-20],hB=[116,20],face='hurt'),
        A(S3+.32,DX+36,'nap',y=0,H=104,l=.6,hF=[70,120],hB=[-90,-40],face='hurt'),A(S3+.48,DX-30,'nap',H=94,l=.56,hF=[66,130],hB=[-100,-30],face='grit'),A(S3+.68,DX-54,'nap',H=140,face='grit')],
     [A(0,700,'chay',f=-1)]+P_(lien_tay([(T-.14,-540,'F','thang')],vao=.2,lui=100))+[A(T-.06,516,'dam',f=-1),A(T,508,'dam',f=-1,l=.1,face='hurt')]
      +toi(van(T+.05,L,520,1000,270,nam=.16),L+.1)+[A(L+.16,1058,'nam',f=-1),A(S1-.27,1064,'nam',f=-1,hd=.4,hF=[40,60],hB=[80,50],fF=[190,20],fB=[130,10],face='hurt')]
      +P_([q(S1-.18,-1130,100,-1.75,hF=[60,60],hB=[80,40],cF=(120,60),cB=(96,50),face='hurt'),q(S1-.09,-1290,222,-3.1,hF=[60,110],hB=[40,120],cF=(110,64),cB=(86,50)),q(S1+.02,-1460,160,-4.7,hF=[110,70],hB=[90,90],cF=(100,90),cB=(60,100))])
      +[A(S1+.17,1552,'quy',f=-1,r=-PI2,H=96,l=.5,face='grit'),A(S1+.3,1540,'quy',f=-1,r=-PI2,H=104,l=.4,hd=-.2,hF=[70,20],hB=[40,30],face='grit'),*[A(round(g_[i]+u,3),[1366,1434,1436,1494][i]+w,'cheo',f=-1,r=-PI2,face='grit',**q_) for i,q_ in enumerate((
          dict(H=196,l=-.1,hd=-.1,hF=[80,-70],hB=[40,-40],fF=[84,0],fB=[-96,0]),              # thượng: dựng cẳng tay bên thái dương
          dict(H=180,l=.2,hd=-.08,hF=[84,56],hB=[76,30],fF=[76,0],fB=[-110,0]),                # bụng: hai cẳng tay ép xuống
          dict(H=194,l=-.16,hd=-.16,hF=[78,-76],hB=[70,-56],fF=[90,0],fB=[-96,0]),             # thượng: hai tay che cao
          dict(H=182,l=.1,hd=-.06,hF=[84,10],hB=[60,-20],fF=[72,0],fB=[-116,0]))) for u,w in((-.04,-4),(0,0),(.045,14))],      # sườn: ép khuỷu, lùi sát
        A(g_[4]-.2,1512,'cheo',f=-1,r=-PI2,H=176,l=.06,hF=[90,-30],hB=[70,-50],fF=[84,0],fB=[-100,0],face='grit'),A(g_[4],1488,'cheo',f=-1,r=-PI2,H=186,l=.1,hF=[96,-60],hB=[90,-70],fF=[84,0],fB=[-100,0],face='hurt'),
        A(g_[4]+.07,1566,'gap',f=-1,r=-PI2,y=14,H=172,l=.6,hF=[130,10],hB=[120,30],fF=[96,0],fB=[40,10],face='hurt'),A(g_[4]+.22,1662,'gap_sau',f=-1,r=-PI2,y=0,H=160,l=.5,hF=[70,60],hB=[50,50],fF=[110,0],fB=[-70,0],face='hurt'),      # gót xoáy xuyên qua tay đỡ vào bụng, trượt lùi gập người
        A(g_[5]-.06,1626,'gap',f=-1,r=-PI2,H=176,l=.34,hF=[70,30],hB=[50,40],fF=[90,0],fB=[-80,0],face='hurt'),A(g_[5],1616,'gap',f=-1,r=-PI2,H=172,l=.36,hF=[80,0],hB=[60,20],fF=[96,10],fB=[-80,0],face='hurt'),A(g_[5]+.08,1612,'gap',f=-1,r=-PI2,H=164,l=.5,hF=[90,10],hB=[40,60],fF=[30,44],fB=[-86,0],face='hurt'),      # chân trụ bị hất, người chúi tới
        A(g_[6],1568,'nga_nhe',f=-1,r=-PI2,H=184,l=.16,hF=[70,20],hB=[-30,40],fF=[60,0],fB=[-80,0],face='hurt'),A(g_[6]+.08,1632,'nga_nhe',f=-1,r=-PI2,H=190,l=-.44,hd=-.6,hF=[70,-10],hB=[-60,-30],fF=[70,0],fB=[-70,0],face='hurt'),
        A(S2-.1,1640,'cheo',f=-1,r=-PI2,H=166,l=.34,hF=[90,10],hB=[60,20],fF=[84,0],fB=[-90,0],face='grit'),A(S2,1636,'nga_nhe',f=-1,r=-PI2,H=180,l=.2,hd=-.4,hF=[70,30],hB=[40,50],fF=[60,0],fB=[-70,0],face='hurt'),
        A(S2+.09,1656,'nga_nhe',f=-1,r=-PI2,y=26,H=198,l=-.5,hd=-.7,hF=[80,-20],hB=[60,10],fF=[60,-10],fB=[-40,-26],face='hurt'),A(S2+.2,1716,'nga_nhe',f=-1,r=-PI2,y=20,H=190,l=-.56,hd=-.5,hF=[90,-30],hB=[70,-40],fF=[80,0],fB=[-60,-20],face='hurt'),
        A(S2+.34,1786,'ma',f=-1,r=-PI2,y=0,H=150,l=-.2,hd=-.1,hF=[70,10],hB=[-70,-30],fF=[110,0],fB=[-120,0],face='hurt'),A(S2+.5,1808,'ma_kep',f=-1,r=-PI2,H=116,l=.46,hF=[-56,24],hB=[-92,38],face='grit'),
        A(S3-.2,1850,'chay',f=-1,r=-PI2,H=172,l=.5,hF=[-56,20],hB=[-90,30],face='shout'),A(S3-.08,1830,'ma',f=-1,r=-PI2,H=158,l=.36,hF=[-30,10],hB=[-56,20],face='shout'),A(S3,DX+490,'ma',f=-1,r=-PI2,H=136,l=.36,hF=[168,-24],hB=[150,4],face='shout'),
        A(S3+.16,DX+482,'ma',f=-1,r=-PI2,H=134,l=.34,hF=[164,-20],hB=[146,6],face='shout'),A(S3+.36,DX+540,'ma',f=-1,r=-PI2,H=148,l=.2,face='grit'),A(S3+.68,DX+552,'nap',f=-1,r=-PI2,H=150)],
     [H(T,'a','neck','footB',short=36,low=56,power='heavy',freeze=8,kick=50,zoom=.09,nang=True,best=True)]+[H(g_[i],'a','handF','footF',short=12,low=0,freeze=1,kick=18+3*i,giu_cho=True,tieng=[2.6,2.5,2.7,2.8][i]) for i in range(4)]+[H(g_[4],'a','pelvis','footB',short=24,low=-48,freeze=5,kick=44,zoom=.05,giu_cho=True,tieng=3.4),H(g_[5],'a','footF','footF',short=12,low=0,freeze=1,kick=24,giu_cho=True,tieng=2.7),H(g_[6],'a','neck','footF',short=26,low=-10,freeze=4,kick=38,zoom=.04,giu_cho=True,tieng=3.2)]+[H(S2,'a','neck','elbowB',short=30,low=-10,power='heavy',freeze=5,kick=44,zoom=.08,ang=-1.1,giu_cho=True),H(S3,'b','neck','handF',short=26,low=52,power='heavy',freeze=7,kick=50,zoom=.08,giu_cho=True)],
     vut((T-.22,'b',1.3),(T-.08,'a',1.8),(S1-.14,'a',1.5),(S2-.09,'a',1.6),(S3-.08,'b',1.9))+[c(.04,'b',sfx='dash',dust=1.6),c(T-.1,'a',dust=1.6),c(T,'a',stop=8,sfx='slam',k=1.4,dust=1.6),c(L,'b',land=2,dust=2.1,sfx='slam',k=.8),c(L+.16,'b',dust=1.6),
       c(1.12,'a',sfx='dash',dust=1.8),c(T-.012,'a',sfx='boom',k=1.3),*[c(round(x-.1,3),'a',sfx='v_gio_ngan',k=1.1) for x in g_[:4]+g_[5:]],c(g_[4]-.3,'a',sfx='v_gio_nang',k=1.2),c(g_[4]-.2,'a',sfx='v_het_d1',k=.9),c(g_[4]-.012,'a',sfx='boom',k=1),c(g_[6]-.012,'a',sfx='boom',k=.7),c(S2-.012,'a',sfx='boom',k=1),c(S3-.012,'b',sfx='boom',k=1),c(S1-.36,'a',sfx='v_het_d2',k=1.1),c(S1-.31,'a',sfx='v_gio_nang',k=1.3),c(S1,'a',land=2,dust=2.4,stop=5),c(S1-.018,'a',sfx='v_nang',k=1.2),c(S1-.018,'a',sfx='boom',k=1.4),c(S1+.02,'b',dust=1.3),c(S1+.17,'b',dust=1.2),c(S1+.3,'a',sfx='dash',dust=1.5),*[c(round(x+.03,3),'b',dust=1.2) for x in g_],c(S2-.12,'a',sfx='dash',dust=1.5),c(S2+.34,'b',land=1,dust=1.8),c(S2+.48,'b',dust=1.6),c(S3-.22,'b',sfx='dash',dust=1.8),c(S3,'b',dust=2),c(S3+.2,'a',dust=1.6),c(S3+.34,'a',dust=2),c(S3+.46,'a',dust=1.4)],
     phep=[P('khi','a',.02,T+.1,part='footB',k=1.8,vao=.01)]+sang(T,'a','footB','neck',1,0,True)[1:]+[P('anh','a',1.14,1.44,n=3,cach=4),P('anh','a',S1-.14,S1,n=3,cach=3),P('khi','a',S1-.32,S1+.05,part='footF',k=1.5),P('lun','a',S1,S1+1.5,k=.5,that=True,xa=180,vao=.01,ra=.5),P('khi','a',S2-.16,S2+.06,part='handB',k=1.2)]+[z for i in range(4) for z in sang(g_[i],'a','footF','handF',.5)]+[P('anh','a',g_[0]-.1,g_[3]+.1,n=3,cach=3)]+sang(g_[4],'a','footB','pelvis',.75,0,True)+sang(g_[5],'a','footF','footF',.5)+sang(g_[6],'a','footF','neck',.7,-.5,True)+[q for q in sang(S2,'a','elbowB','neck',.8,-1.1,True) if q['loai']!='khi']+[P('khi','b',S3-.3,S3+.12,part='handF',k=1.7,thu='ho')]+sang(S3,'b','handF','neck',1,3.14,True)[1:],gian=gian_))
def dan_ban_phach():
    """Xanh tung bốn đấm liên hoàn: Đỏ ngửa né, hụp né, đỡ thấp, đỡ cao. Đỏ hở bụng, Xanh hạ tấn vận hổ kình xốc một cú từ dưới lên hất Đỏ bay vọt lên trời. Đỏ mượn luôn lực hất mà lộn một vòng, bổ gót xuống gáy Xanh."""
    t=[.32,.48,.64,.8];T=1.22;T3=T+.9
    return xong('dan_ban_phach',
     [A(0,0,'chay'),A(.12,150,'chay',fF=[-60,30],fB=[90,0])]+lien_tay([(t[0],330,'F','thang'),(t[1],380,'B','cheo'),(t[2],440,'F','moc'),(t[3],500,'B','cheo')],vao=.15,lui=90)
      +[A(T-.24,540,'ma_kep',H=112,l=.46,hF=[60,-10],hB=[-60,110]),A(T-.13,552,'ma_kep',H=104,l=.5,hF=[70,0],hB=[-70,120])]+lien_tay([(T,606,'B','xoc')],vao=.09,lui=40,stt=5)
      +[A(T+.14,620,'ma',H=230,l=-.08,hF=[-50,70],hB=[90,-156]),A(T+.46,618,'ma',H=196,l=-.1,hF=[60,-70],hB=[40,-90],nhin=1),A(T3-.1,614,'cheo',H=184,l=-.06,hF=[60,-130],hB=[40,-120]),A(T3,610,'cheo',H=160,hF=[70,-110],hB=[50,-100]),
        A(T3+.09,590,'gap'),A(T3+.22,566,'quy',H=104),A(T3+.34,556,'quy',H=100),A(T3+.6,530,'ma_kep',H=140),A(T3+.74,524,'thu')],
     [A(0,660,'nap',f=-1,H=150),A(.2,650,'ma',f=-1),A(t[0]-.02,664,'thu',f=-1,l=-.52,hd=-.1,H=176,hF=[60,40],hB=[-70,-40]),A(t[1]-.02,690,'ma_kep',f=-1,H=98,l=.5,hd=-.3,hF=[60,40],hB=[-80,20]),
      A(t[2]-.05,770,'cheo',f=-1,H=150,l=.34,hF=[90,64],hB=[62,40]),A(t[2],776,'cheo',f=-1,H=144,l=.36,hF=[90,64],hB=[62,40]),A(t[3]-.06,826,'cheo',f=-1,H=170,hF=[100,-70],hB=[84,-60]),A(t[3],830,'cheo',f=-1,H=164,hF=[100,-66],hB=[84,-56]),A(t[3]+.1,862,'cheo',f=-1,H=160,hF=[60,-150],hB=[-60,-120]),
      A(T-.1,858,'thu',f=-1,H=186,l=.06,hF=[40,-60],hB=[-80,-30]),A(T,854,'thu',f=-1,H=196,l=.02,hF=[30,-40],hB=[-90,-20],face='hurt')]
      +P_([quay(T+.1,-872,400,-.5,hF=[130,60],hB=[110,80],cF=(90,160),cB=(40,190),dang='dc_ht0',face='hurt'),quay(T+.24,-900,590,-1.7,hF=[120,70],hB=[90,90],cF=(110,130),cB=(70,170),dang='dc_ht1',face='hurt'),
           quay(T+.38,-900,680,-3.4,hF=[80,60],hB=[60,70],cF=(80,90),cB=(60,80),dang='dc_ht2',face='grit'),quay(T+.5,-888,670,-5.0,hF=[80,40],hB=[40,60],cF=(80,110),cB=(50,100),dang='dc_ht3',face='grit'),
           quay(T+.6,-876,620,-PI2,hF=[90,-60],hB=[-60,-80],cF=(80,100),cB=(-30,130),dang='dc_ht4',face='grit')])
      +P_([q for q in bo_got(T3,-846,150,300) if q['t']>T3-.18])+[dict(dap(T3+.26,850),f=-1,r=-PI2),A(T3+.5,846,'nap',f=-1,r=-PI2),A(T3+.74,836,'ma',f=-1,r=-PI2)],
     [G(t[2],'a','handF',freeze=3,kick=16),G(t[3],'a','handB',freeze=3,kick=20),H(T,'a','neck','handB',short=24,low=10,power='heavy',freeze=6,kick=46,ang=-1.4,zoom=.07),
      H(T3,'b','neck','footF',short=14,low=-20,freeze=6,kick=44,ang=1.2,guc=True,zoom=.06)],
     vut(*[(x-.07,'a',1+.1*i) for i,x in enumerate(t)],(T-.08,'a',1.7),(T3-.1,'b',1.5))+[c(.04,'a',sfx='dash',dust=1.3),c(t[2],'a',dust=1.2),c(t[3]+.05,'b',dust=1.4),c(T-.2,'a',dust=1.6),c(T,'a',dust=2),c(T3+.05,'a',dust=1.8),c(T3+.26,'b',land=.7)],
     phep=sang(t[2],'a','handF','handF',.4)+sang(t[3],'a','handB','handF',.5)+[P('tran','a',T-.34,T+.1,k=1.05),P('ho','a',T-.34,T+.06,kieu='hien',k=.9,mo=.42,sfx='ho_gam'),P('khi','a',T-.3,T+.16,part='handB',k=1.9,thu='ho'),
       P('no','a',T,T+.4,part='neck',k=1.1,ang=-1.4,vong=True),P('song','a',T+.03,T+.42,part='neck',ang=-1.4,k=1),P('khi','b',T3-.26,T3+.08,part='footF',k=1.5)]+sang(T3,'b','footF','neck',.9,1.2)[1:])
def bai_vi():
    """Xanh ép tới bằng hai đòn lớn, đòn nào cũng dồn cả người: giậm bước dài đấm thẳng, Đỏ ngả lưng cho nắm đấm dừng ngay trước mặt; Xanh sấn thêm bước nữa quật tay sau hết lực, Đỏ chui qua dưới cánh tay, bật lên đấm phá vào ngực đang hở (19/12, người dùng chê bản ba cú ngắn là quơ tay).
    Xanh văng ra xa, lăn một vòng rồi đứng dậy. Hai bên cách nửa sân cùng xuống tấn tụ kình, sàn rung bụi bốc, rồi cùng lao vào nhau."""
    h_=[.58,.75,.92];p=[.28,1.22];T=1.46;L=T+.6                                 # p: hai đòn hụt của Xanh. L: lưng chạm sàn
    # h_: cú đấm đầu vừa hụt là Đỏ bật người áp sát, điểm liền ba chỗ hiểm cổ họng, sườn, mặt; Xanh gạt được cả ba mà phải lùi (người dùng 19/12: chỗ này trống)
    def doi(L_):
        for z in L_:
            if 'x' in z and z['t']>.98:z['x']=round(z['x']+70,1)
        return L_
    return doi_vai(xong('bai_vi',
     doi([A(0,-40,'nap'),A(.14,-38,'nap',H=146,l=.14,hF=[70,-10],hB=[-40,0]),A(p[0]-.02,-62,'thu',H=168,l=-.56,hd=-.2,hF=[80,40],hB=[-60,10],fF=[110,0],fB=[-120,0],face='grit'),A(p[0]+.1,-66,'thu',H=164,l=-.6,hd=-.2,hF=[80,50],hB=[-70,10],fF=[112,0],fB=[-118,0],face='grit'),
      A(p[0]+.19,-50,'nap',H=126,l=.42,hd=-.2,hF=[30,20],hB=[-30,30],fF=[116,0],fB=[-128,0],face='grit'),      # thụp người luồn dưới cánh tay đang duỗi của Xanh, hông không bật lên
      *[z for i,(x,H_,l_,F_,tay_) in enumerate(((0,150,.36,True,[172,-58]),(12,132,.44,False,[172,30]),(44,154,.34,True,[174,-62]))) for z in(
        A(round(h_[i]-.075,3),x-22,'cheo',H=H_-8,l=l_-.16,hd=-.06,fF=[122,0],fB=[-140,0],face='grit',**{'hF' if F_ else 'hB':[34,10],'hB' if F_ else 'hF':[60,-20]}),D(t=round(h_[i]-.045,3),**{'hF' if F_ else 'hB':tay_}),
        A(h_[i],x,'cheo',H=H_,l=l_,hd=-.08,fF=[126,0],fB=[-146,0],face='shout',**{'hF' if F_ else 'hB':tay_,'hB' if F_ else 'hF':[30,16]}),A(round(h_[i]+.045,3),x+4,'cheo',H=H_,l=l_,hd=-.08,fF=[126,0],fB=[-146,0],**{'hF' if F_ else 'hB':tay_,'hB' if F_ else 'hF':[34,10]}))],
      A(p[1]-.07,-50,'ma_kep',H=96,l=.6,hd=-.3,hF=[70,30],hB=[-80,30],face='grit'),A(p[1]+.08,-14,'ma_kep',H=92,l=.62,hd=-.36,hF=[60,40],hB=[-110,40],face='grit')]
      +lien_tay([(T,86,'B','thang')],vao=.1,lui=34)+[A(T+.16,104,'dam'),A(T+.4,92,'nap'),A(L+.3,60,'ma_kep'),
      A(L+.52,46,'ma',H=148,l=.26,hF=[66,24],hB=[-106,36]),A(L+.72,44,'ma',H=140,l=.3,hF=[60,32],hB=[-112,42]),A(L+.9,42,'ma',H=132,l=.34,hF=[54,40],hB=[-118,48])]),
     doi([A(0,400,'cung',f=-1),A(.12,398,'ma_kep',f=-1,H=136,l=.02,hF=[-40,0],hB=[60,-50],face='grit'),A(p[0]-.02,282,'ma',f=-1,H=146,l=.46,hF=[182,-20],hB=[-50,20],fF=[150,0],fB=[-190,0],face='shout'),A(p[0]+.09,272,'ma',f=-1,H=142,l=.48,hF=[184,-18],hB=[-56,24],fF=[150,0],fB=[-196,0],face='shout'),
      *[A(round(h_[i]+u,3),[338,368,394][i]+w,'cheo',f=-1,face='grit',**q_) for i,q_ in enumerate((dict(H=168,l=.06,hF=[98,-74],hB=[76,-60]),dict(H=150,l=.32,hF=[90,62],hB=[62,40]),dict(H=164,l=.1,hF=[80,-80],hB=[102,-96]))) for u,w in((-.03,0),(.035,12))],
      A(p[1]-.22,306,'nap',f=-1,H=186,l=-.12,hF=[70,-50],hB=[-130,-60],face='grit'),A(p[1]-.04,312,'ma',f=-1,H=196,l=.3,hF=[-40,40],hB=[188,-40],fF=[140,0],fB=[-180,0],face='shout'),A(p[1]+.1,304,'ma',f=-1,H=186,l=.4,hF=[-70,50],hB=[186,-10],fF=[140,0],fB=[-186,0],face='shout'),
      A(T,290,'dam',f=-1,l=.24,face='hurt'),A(T+.05,306,'gap',f=-1)]+toi(van(T+.08,L,320,760,250,nam=.12),L+.08)
      +[A(L+.18,816,'chong_tay'),A(L+.36,820,'quy',H=112),A(L+.52,816,'ma',H=150,hF=[70,30],hB=[-100,40]),A(L+.72,814,'ma',H=142,l=.2,hF=[64,36],hB=[-108,44]),A(L+.9,812,'ma',H=132,l=.24,hF=[58,42],hB=[-114,48])]),
     [H(h_[i],'a','handF','hand'+'FBF'[i],short=12,low=0,freeze=0,kick=16+3*i) for i in range(3)]+[H(T,'a','neck','handB',short=40,low=56,power='heavy',freeze=6,kick=44,zoom=.07)],
     vut((p[0]-.07,'b',1.6),(p[1]-.07,'b',1.9),(T-.08,'a',1.6))+[c(p[0]-.04,'b',land=1.2,dust=1.9),c(p[1]-.04,'b',land=1.3,dust=2),c(p[1]+.08,'a',sfx='dash',dust=1.4),c(T,'a',dust=1.8),c(L,'b',land=1.7,dust=1.9),c(L+.2,'b',dust=1.3),c(L+.56,'a',dust=1.6),c(L+.56,'b',dust=1.6),c(L+.86,'b',dust=1.8),c(L+.86,'a',dust=1.8)],
     phep=[P('khi','b',p[0]-.16,p[0]+.12,part='handF',k=1.3),P('khi','b',p[1]-.2,p[1]+.12,part='handB',k=1.5),P('khi','a',T-.18,T+.16,part='handB',k=1.4),P('no','a',T,T+.36,part='neck',k=.9,vong=False),P('song','a',T+.04,T+.4,part='neck',ang=0,k=.9),
       P('tran','a',L+.4,L+1.2,k=1.1),P('khi','a',L+.44,L+1.2,part='handF',k=1.3),P('khi','a',L+.44,L+1.2,part='handB',k=1.3),
       P('tran','b',L+.4,L+1.2,k=1.1),P('khi','b',L+.44,L+1.2,part='handF',k=1.3),P('khi','b',L+.44,L+1.2,part='handB',k=1.3)]))
def buoc_tay(m):
    for q in m['a']:
        if q.get('H')==128:q['H']=108                        # bị đạp lên tay thì lún hẳn xuống
    cu(m,.54,step=True);m['gian']=m.get('gian',[])+[(1.95,9,.75)]                       # bàn chân đặt lên tay đỡ lấy đà: gối phải co, không phải đòn đá
def do_lien_cuoc():
    """Liên hoàn cước trên không, bốn thế: đạp thẳng, quay lưng đạp gót, xoay thêm nửa vòng đá tạt cao, rồi cả người nằm ngang tống hai chân. Xanh cày gót lùi nửa sân, tay tê đi. Đỏ mượn chính tay đỡ mà lộn ngược về (DC-135)."""
    n=4;a=[.46,.74,1.02,1.34];X=[200,262,330,396];Y=[112,58,140,96];a2=a[-1];d=X[-1]-286;XX=[x+356 for x in X];CH=['footF','footB','footF','footF']
    def k(t,x,y,f,l,fF,fB,hF,hB,H=200,**q): return D(t=round(t,3),x=x,y=y,f=f,r=0,H=H,l=l,fF=fF,fB=fB,hF=hF,hB=hB,dang='dc_lk'+str(round(t,2)),**{**dict(hd=.06,nhin=1,face='grit'),**q})
    return doi_vai(xong('do_lien_cuoc',
     [A(0,-60,'nap')]+dap_bay(a[0],X[0],Y[0],'F',156,da=220,pha='12')+[q for q in cuoc_khong(a[0],X[0],Y[0],0,156,-.04,'lh') if q['t']>=a[0]-.001]
      +[k(a[1]-.14,X[1]-34,120,.3,.2,[50,90],[10,80],[60,10],[40,30]),k(a[1]-.07,X[1]-14,84,-1,.6,[30,70],[-80,170],[70,-18],[-60,60]),k(a[1],X[1],Y[1],-1,.92,[40,60],[-216,78],[64,-26],[-150,60],face='shout'),k(a[1]+.06,X[1]+10,Y[1]-2,-1,.96,[44,56],[-214,82],[70,-30],[-156,52]),
        k(a[2]-.14,X[2]-40,104,-.2,.2,[40,100],[20,70],[40,40],[30,50]),k(a[2]-.07,X[2]-20,134,1,-.2,[80,210],[-30,80],[70,-40],[-60,40]),k(a[2],X[2],Y[2],1,-.62,[206,344],[-70,70],[60,-34],[-120,84],face='shout'),k(a[2]+.06,X[2]+10,Y[2]-4,1,-.68,[200,352],[-74,66],[58,-36],[-128,78]),
        k(a[3]-.15,X[3]-46,140,1,-.5,[80,150],[70,130],[80,-30],[50,10]),k(a[3]-.07,X[3]-20,114,1,-1.0,[130,190],[120,160],[60,-50],[-60,50]),k(a[3],X[3],Y[3],1,-1.36,[246,196],[240,166],[-40,-110],[-110,80],face='shout'),k(a[3]+.05,X[3]+8,Y[3]+4,1,-1.36,[240,200],[234,170],[-40,-112],[-116,74])]
      +[quay(a2+.17,196+d,360,-1.9,cF=(90,130),cB=(60,90),hF=[90,40],hB=[60,60],dang='dc_ln1',face='grit'),quay(a2+.3,90+d,370,-3.5,cF=(80,100),cB=(60,90),hF=[80,60],hB=[60,70],dang='dc_ln2'),
        quay(a2+.42,d,270,-5.1,cF=(60,170),cB=(-10,150),hF=[90,0],hB=[-60,30],dang='dc_ln3'),dap(a2+.53,d-50,r=-PI2),A(a2+.75,d-44,'nap',r=-PI2)],
     [A(0,XX[0]-16,'cung',f=-1),A(a[0]-.12,XX[0],'cheo',f=-1,H=164,l=.28,hF=[122,-54],hB=[98,-30])]
      +[A(round(a[i]+u,3),XX[i]+w,'cheo',f=-1,face='grit',**{**q_,'H':q_['H']-h_}) for i,q_ in enumerate((
          dict(H=158,l=.3,hd=.2,hF=[130,-54],hB=[108,-30]),                                   # hai cẳng tay bắt chéo trước ngực
          dict(H=204,l=-.14,hd=-.1,hF=[70,-50],hB=[-90,-40],fF=[112,124],fB=[-24,0]),          # nhấc chân đỡ, bị giẫm lên làm bậc
          dict(H=150,l=.1,hd=-.3,hF=[84,-112],hB=[60,20],fF=[110,0],fB=[-130,0]),              # dựng một cẳng tay bên đầu
          dict(H=128,l=.46,hd=.1,hF=[134,16],hB=[118,40],fF=[130,0],fB=[-170,0]))) for u,w,h_ in((-.02,0,0),(.07,38,10))]
      +[A(a2+.13,XX[-1]+76,'cheo',f=-1,H=108,l=.48,hd=.24,hF=[96,-10],hB=[74,10],face='hurt')]+P_(lien_tay([(a2+.34,-(XX[-1]-30),'F','thang')],vao=.14,lui=80,stt=7))+[A(a2+.75,XX[-1]-20,'ma',f=-1,H=168)],
     [H(a[i],'a','footF' if i==1 else 'handF',CH[i],short=14,low=0,freeze=0,kick=18+7*i,**(dict(zoom=.05) if i==n-1 else {})) for i in range(n)],
     vut((a[0]-.07,'a',1.2),(a2+.27,'b',1.4))+[c(.04,'a',sfx='dash',dust=1.4),c(a[0]-.2,'a',sfx='jump',dust=1.4)]+[c(round(t+.04,3),'b',dust=1.4+.2*i) for i,t in enumerate(a)]+[c(a2+.12,'b',dust=1.9),c(a2+.22,'b',sfx='dash',dust=1.5),c(a2+.53,'a',land=.7,dust=1)],
     phep=[P('anh','a',a[0]-.2,a2+.06,n=3,cach=3)]+[q for i in range(4) for q in sang(a[i],'a',CH[i],'footF' if i==1 else 'handF',.45+.08*i)]))
def doi_cuoc():
    """Đối cước: hai bên cùng vung chân, ống chân chạm nhau ba lần liền, thấp, ngang hông, cao quá vai, đổi chân sau mỗi cú. Cú thứ tư hai bàn chân đạp thẳng vào nhau, dội ra. Xanh cày gót, Đỏ bật lùi nhẹ (DC-132)."""
    t=[.34,.52,.7];cao=[84,214,336];H_=[204,214,226];T=1.08;G0=[0,16,30,40]
    def dd(x0,f):
        K=[]
        for i in range(3):
            ra=round((246**2-(H_[i]-cao[i])**2)**.5);F=i%2==0;g=lambda a_,b_:dict(fF=a_,fB=b_) if F else dict(fF=b_,fB=a_);x=x0+f*8*(i%2);l=[.1,-.16,-.42,-.18][i]
            tay_=dict(hF=[-60,70],hB=[70,-50]) if F else dict(hF=[70,-50],hB=[-70,60])
            K+=[D(t=round(t[i]-.07,3),x=x-f*26,y=0,f=f,H=H_[i]-12,l=l*.4,hd=0,nhin=0,dang=f'dc_dc{i}a',face='grit',**g([76,max(40,cao[i]-70)],[-24,0]),hF=[60,-40],hB=[50,-30]),
                D(t=t[i],x=x,y=0,f=f,H=H_[i],l=l,hd=.06,nhin=0,dang=f'dc_dc{i}b',face='shout',**g([ra,cao[i]],[-36,0]),**tay_),D(t=round(t[i]+.04,3),x=x-f*4,y=0,f=f,H=H_[i],l=l,hd=.06,nhin=0,dang=f'dc_dc{i}c',**g([ra-4,cao[i]],[-36,0]),**tay_)]
        ra=round((246**2-10**2)**.5)
        K+=[D(t=T-.19,x=x0-f*60,y=0,f=f,H=150,l=.44,hd=-.1,nhin=0,hF=[-50,50],hB=[-100,20],fF=[90,0],fB=[-100,0],dang='dc_dcna',face='grit'),D(t=T-.075,x=x0-f*26,y=0,f=f,H=212,l=.06,hd=0,nhin=0,hF=[70,-50],hB=[40,-30],fF=[70,160],fB=[-30,0],dang='dc_dcnb',face='grit'),
            D(t=T,x=x0+f*4,y=0,f=f,H=220,l=-.3,hd=.12,nhin=0,hF=[60,-40],hB=[-104,60],fF=[ra,230],fB=[-40,0],dang='dc_dcnc',face='shout'),D(t=T+.06,x=x0-f*2,y=0,f=f,H=216,l=-.3,hd=.12,nhin=0,hF=[60,-40],hB=[-108,56],fF=[ra-6,232],fB=[-44,0],dang='dc_dcnd',face='shout')]
        return K
    g=466
    return xong('doi_cuoc',
     [A(0,-30,'nap')]+dd(0,1)+[A(T+.18,-50,'nap',H=142,l=.36,hF=[80,10],hB=[-90,20],face='grit'),A(T+.34,-84,'ma',H=150,l=.3,hF=[90,-20],hB=[-80,20],face='grit')],
     [A(0,g+34,'nap',f=-1)]+dd(g,-1)+[A(T+.16,g+60,'thu',f=-1,y=46,H=190,l=.06,hF=[90,-60],hB=[-110,-60],fF=[70,50],fB=[-40,70],face='grit'),A(T+.32,g+120,'nap',f=-1,y=0,H=136,l=.34,hF=[90,0],hB=[-100,10],face='grit')],
     [H(x,'ab'[i%2],'foot'+'FB'[i%2],'foot'+'FB'[i%2],short=8,low=0,freeze=0,kick=16+5*i,ang=0 if i%2==0 else 3.14) for i,x in enumerate(t)]+[H(T,'a','footF','footF',short=8,low=0,freeze=3,kick=44,zoom=.06)],
     vut((t[0]-.07,'a',1.3),(T-.08,'a',1.6))+[c(t[0]-.1,'b',dust=1.2),c(t[2],'a',dust=1.3),c(T,'a',dust=1.9),c(T+.05,'a',dust=1.8),c(T+.08,'b',sfx='jump',dust=1.5),c(T+.32,'b',land=.6,dust=1.2)],
     phep=[q for i in(1,2) for q in sang(t[i],'ab'[i%2],'foot'+'FB'[i%2],'foot'+'FB'[i%2],.4+.1*i,0 if i%2==0 else 3.14)]+[P('khi','b',T-.16,T+.12,part='footF',k=1.2)]+sang(T,'a','footF','footF',.9,0,True))
NE=[.36,.61,.86,1.11,1.38,1.76]                              # giờ sáu cú đấm hụt của Xanh trong ne_quyen; sau() đặt lại tay theo đúng các giờ này
def ne_quyen():
    """Xanh dồn sáu quyền cực nặng, cú nào cũng giậm bước duỗi hết tay. Đỏ chỉ dùng bộ pháp, để lại tàn ảnh: ngả đầu, hụp dưới cánh tay, nhún qua cú móc bụng, nghiêng vai, ngả xoay người, rồi lộn ngược khi Xanh nhảy lên nện nắm đấm xuống nứt sàn. Đỏ vừa đáp thì Xanh đã bật tới bổ gót vỡ thêm một hố, Đỏ xoay người lướt ra khỏi gót trong gang tấc (người dùng 19/12: chỉ đá qua lại thì chán)."""
    X=[70,146,222,298,372,470];t=NE;E=t[5];V=round(E+.78,3);Z=X[5]+336      # V: gót bổ vỡ sàn, Z: chỗ hông Xanh lúc đó
    a=[A(0,-20,'nap')]
    for i in range(5):
        cao=[0,0,1,0,2][i];H_=[160,156,132,158,186][i];l=[.44,.46,.52,.46,.26][i]
        a+=[A(round(t[i]-.12,3),X[i]-46,'nap',H=H_+18,l=.02,hd=-.1,fF=[70,24],fB=[-100,0],face='grit'),A(round(t[i]-.02,3),X[i],'ma',H=H_,l=l,fF=[146,0],fB=[-178,0],face='shout'),A(round(t[i]+.07,3),X[i]+6,'ma',H=H_-4,l=l+.04,fF=[146,0],fB=[-184,0],face='shout')]
    a+=[A(E-.2,X[5]-60,'nap',H=118,l=.4,fF=[90,0],fB=[-110,0],face='grit'),A(E-.1,X[5]-24,'thu',y=74,H=200,l=-.14,hd=-.1,fF=[60,50],fB=[-60,60],face='shout'),A(E,X[5],'quy',y=0,H=92,l=.86,hd=-.2,fF=[96,0],fB=[-130,0],face='shout'),A(E+.12,X[5]+2,'quy',H=88,l=.88,hd=-.2,fF=[96,0],fB=[-132,0],face='grit'),A(E+.3,X[5]+20,'nap',H=112,l=.46,hd=-.1,hF=[-60,40],hB=[-100,20],face='grit')]
    g_=lambda u,x,y,H,l,hF,hB,fF,fB,face='grit':D(t=round(V+u,3),x=x,y=y,f=1,r=0,H=H,l=l,hd=-.1,nhin=0,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_vs'+str(u),face=face)
    a+=[g_(-.32,Z-190,60,206,.1,[70,-120],[40,-130],[80,120],[-60,10]),g_(-.2,Z-96,120,214,-.3,[60,-50],[-110,10],[60,420],[-60,70]),g_(-.11,Z-40,110,214,-.42,[60,-40],[-114,24],[60,456],[-60,64],'shout'),g_(-.045,Z-14,50,206,-.1,[10,20],[-120,10],[190,210],[-90,30],'shout'),
        g_(0,Z,0,166,.34,[-60,70],[-130,20],[176,0],[-150,0],'shout'),g_(.1,Z+4,0,150,.42,[-50,80],[-126,30],[176,0],[-154,0],'shout'),g_(.3,Z,0,176,.2,[90,-20],[-60,30],[120,0],[-120,0])]
    k_=dict(f=-1,face='grit')
    b=[A(0,480,'nap',f=-1),A(t[0]-.1,X[0]+284,'nap',H=176,l=.04,**k_),
       A(t[0],X[0]+268,'thu',H=170,l=-.5,hd=-.2,hF=[70,40],hB=[-60,20],fF=[104,0],fB=[-110,0],**k_),A(t[0]+.06,X[0]+276,'thu',H=166,l=-.54,hd=-.2,hF=[70,44],hB=[-70,20],fF=[104,0],fB=[-112,0],**k_),
       A(t[1]-.02,X[1]+246,'ma_kep',H=92,l=.6,hd=-.3,hF=[50,30],hB=[-90,40],**k_),A(t[1]+.06,X[1]+254,'ma_kep',H=90,l=.62,hd=-.34,hF=[50,36],hB=[-96,44],**k_),
       A(t[2]-.03,X[2]+262,'thu',y=96,H=186,l=.16,hd=-.1,hF=[80,-90],hB=[-96,-80],fF=[56,96],fB=[-30,112],**k_),A(t[2]+.06,X[2]+282,'thu',y=92,H=186,l=.1,hd=-.1,hF=[84,-84],hB=[-100,-70],fF=[60,90],fB=[-30,106],**k_),
       A(t[3]-.03,X[3]+232,'thu',y=0,f=-.3,H=176,l=-.24,hd=.1,hF=[40,60],hB=[-50,70],fF=[70,0],fB=[-96,0],face='grit'),A(t[3]+.06,X[3]+238,'thu',f=-.3,H=172,l=-.3,hd=.1,hF=[40,64],hB=[-54,74],fF=[70,0],fB=[-100,0],face='grit'),
       A(t[4]-.05,X[4]+250,'thu',f=-1,H=144,l=-.62,hd=-.2,hF=[60,50],hB=[-110,10],fF=[116,0],fB=[-110,0],face='grit'),A(t[4]+.06,X[4]+266,'thu',f=-1,H=136,l=-.74,hd=-.2,hF=[50,60],hB=[-120,20],fF=[120,0],fB=[-104,0],face='grit'),
       A(E-.16,X[5]+214,'ma_kep',H=100,l=.4,hd=-.2,hF=[-40,50],hB=[-100,30],**k_)]
    q=lambda u,px,ph,g_,**z:quay(round(E+u,3),-px,ph,g_,dang='dc_nq'+str(u),**{**dict(face='grit'),**z})
    b+=P_([q(-.05,X[5]+262,330,-.7,hF=[110,-110],hB=[80,-130],cF=(110,110),cB=(70,130)),q(.06,X[5]+336,430,-2.4,hF=[90,40],hB=[70,60],cF=(80,90),cB=(50,104)),q(.17,X[5]+448,400,-4.1,hF=[90,50],hB=[70,70],cF=(80,90),cB=(50,104)),q(.27,X[5]+484,290,-5.5,hF=[110,-60],hB=[-60,-90],cF=(90,130),cB=(20,170))])
    b+=[A(E+.36,X[5]+500,'nap',f=-1,r=-PI2,H=112,l=.44,hF=[90,30],hB=[-110,-20],face='grit'),A(V-.27,X[5]+512,'nap',f=-1,r=-PI2,H=132,l=.2,hd=-.3,hF=[80,-40],hB=[60,-60],face='grit'),
        A(V-.15,X[5]+584,'thu',f=-.3,r=-PI2,y=20,H=186,l=-.34,hF=[90,-30],hB=[-110,-30],fF=[70,20],fB=[-40,60],face='grit'),A(V-.04,X[5]+676,'thu',f=.8,r=-PI2,y=46,H=190,l=.2,hF=[110,-60],hB=[-120,-50],fF=[40,30],fB=[-70,90],face='grit'),
        A(V+.09,X[5]+756,'thu',f=-.7,r=-PI2,y=26,H=186,l=.1,hF=[100,-50],hB=[-110,-40],fF=[60,10],fB=[-60,50],face='grit'),A(V+.22,X[5]+808,'nap',f=-1,r=-PI2,y=0,H=120,l=.4,hF=[90,10],hB=[-110,-10],face='grit'),A(V+.4,X[5]+826,'nap',f=-1,r=-PI2,H=150,face='grit')]
    return xong('ne_quyen',a,b,[],
     vut(*[(t[i]-.07,'a',[1.5,1.5,1.6,1.6,1.8][i]) for i in range(5)],(E-.08,'a',2))+[c(t[i],'a',land=.8,dust=1.7+.1*i,k=.5) for i in range(5)]+[c(t[2]-.06,'b',sfx='jump',dust=1),c(E-.18,'a',sfx='jump',dust=1.6),c(E-.1,'b',sfx='jump',dust=1.4),
       c(E,'a',land=2.2,dust=2.6,sfx='slam',k=1.1,stop=3),c(E+.04,'a',dust=2),c(E+.36,'b',land=.7,dust=1.2),c(E+.01,'a',sfx='v_nang',k=.7),
       c(V-.36,'a',sfx='jump',dust=1.8),c(V-.12,'a',sfx='vut',k=2),c(V-.2,'b',sfx='dash',dust=1.8),c(V,'a',land=2.8,dust=2.8,sfx='slam',k=1.4,stop=4),c(V+.01,'a',sfx='v_nang',k=.9),c(V+.05,'a',dust=2.4),c(V+.22,'b',land=.6,dust=1.4)],
     phep=[P('anh','b',t[0]-.1,V+.3,n=5,cach=3),P('khi','a',V-.16,V+.06,part='footF',k=1.7,thu='ho'),P('lun','a',V,V+2,k=.85,that=True,xa=170,vao=.01,ra=.5)]+[P('khi','a',round(t[i]-.12,3),round(t[i]+.08,3),part='hand'+'FBFBF'[i],k=1.25) for i in range(5)]+[P('khi','a',E-.24,E+.06,part='handB',k=1.9,thu='ho'),P('lun','a',E,E+1.5,k=.5,that=True,xa=150,vao=.01,ra=.5)])
def rong_nuot_ho():
    """Cả hai cùng lao vào nhau, rồng và hổ phóng theo. Hai cú phi cước đạp thẳng vào chân nhau giữa trời, dội ra. Xanh đáp nặng, lao tiếp vào đấm hết người; Đỏ buộc phải bật lên, chân trước đá gạt tay đấm, đạp tay đạp vai Xanh leo lên, dồn hết sức vào một cú chỏ cùng thanh long bổ xuống.
    Xanh bắt chéo tay đỡ được mà khuỵu gối, đất lún, đá bật lên. Đỏ đè tiếp, Xanh vận Dịch Cân Kinh hất văng. Xanh quỳ thở, Đỏ tưởng Xanh đã cạn nên lao vào đá lại cú cũ: gài cho nhịp kết (19/12, ý người dùng)."""
    T1=1.12;T2=T1+.92;T3=T2+.84;T4=T3+.6                         # T4: Xanh hất Đỏ ra
    def q(t,px,ph,r,**k_): return quay(round(t,3),px,ph,r,dang='dc_rq'+str(round(t,2)),**{**dict(face='grit'),**k_})
    def k(t,x,y,f,l,hF,hB,fF,fB,**q): return D(t=round(t,3),x=x,y=y,H=200,f=f,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_rh'+str(round(t,2)),**q)
    return doi_vai(xong('rong_nuot_ho',
     [A(0,-90,'quy'),A(.22,-96,'ma_kep',H=126),A(.5,-92,'ma_kep',H=116,l=.5,hF=[-84,44],hB=[-134,10]),A(.66,-40,'chay',hF=[90,-30],hB=[-90,40])]+[q for q in dap_bay(T1,130,150,'F',170,da=150,pha='123') if q['t']>.68][:-1]
      +[k(T1+.14,70,150,1,-.3,[110,-30],[-110,20],[100,120],[-30,90],face='grit'),k(T1+.28,-20,80,1,0,[120,-20],[-110,0],[90,60],[-60,50]),dap(T1+.4,-70),A(T1+.54,-40,'nap',H=150),
        k(T2-.2,60,30,1,.3,[90,-60],[-110,-30],[90,90],[-100,10],face='grit'),k(T2-.08,150,84,1,-.06,[70,-40],[-90,40],[120,150],[-60,70]),
        k(T2,200,100,1,-.04,[60,-40],[-110,60],[222,112],[-40,90],face='shout'),k(T2+.09,262,164,1,.1,[70,-60],[-90,-10],[160,96],[30,90],face='grit'),k(T2+.19,356,262,1,.26,[80,-110],[-70,-60],[76,10],[60,134],face='grit'),
        k(T2+.3,440,352,1,.14,[40,-160],[60,-60],[20,70],[84,4],face='grit'),k(T2+.41,486,424,1,-.14,[-40,-160],[80,-70],[84,130],[20,110],face='shout'),k(T2+.68,488,418,1,-.12,[-30,-166],[70,-20],[70,110],[-20,90],face='shout'),k(T3-.08,494,300,1,.1,[-30,-166],[70,-20],[70,110],[-20,90],face='shout'),
        k(T3,494,118,1,.5,[20,-30],[-70,60],[60,60],[-80,70],face='shout'),k(T3+.08,470,100,1,0.8,[20,-30],[-80,40],[-60,40],[-150,90],face='shout'),k(T3+.2,466,46,1,0.94,[20,-30],[-90,20],[-80,50],[-170,110],face='shout'),k(T3+.34,468,40,1,0.98,[20,-30],[-96,0],[-86,60],[-176,120],face='shout'),k(T3+.5,466,34,1,1.0,[20,-30],[-90,10],[-80,50],[-170,104],face='shout'),
        k(T4,440,70,1,.1,[110,-70],[70,-110],[100,70],[-20,40],face='hurt'),q(T4+.08,340,350,-.7,hF=[120,-110],hB=[90,-130],cF=(130,100),cB=(90,110),face='hurt'),q(T4+.19,200,424,-2.3,hF=[90,40],hB=[70,60],cF=(80,90),cB=(50,104)),q(T4+.3,60,400,-4.0,hF=[90,50],hB=[70,70],cF=(80,90),cB=(50,104)),
        q(T4+.4,-40,290,-5.5,hF=[110,-60],hB=[-60,-90],cF=(90,130),cB=(20,160)),A(T4+.48,-92,'nap',r=-PI2,H=108,l=.5,hF=[90,60],hB=[-110,-30]),A(T4+.6,-112,'nap',r=-PI2,H=94,l=.56,hF=[80,90],hB=[-120,-20],face='grit'),A(T4+.84,-112,'nap',r=-PI2,H=118,l=.5,face='grit')],
     [A(0,850,'cung',f=-1),A(.26,856,'ma',f=-1,H=150,l=.3,hF=[70,30],hB=[-100,40]),A(.5,858,'ma',f=-1,H=136,l=.36,hF=[60,40],hB=[-110,46]),A(.66,836,'chay',f=-1)]+[q for q in P_(dap_bay(T1,-640,150,'F',170,da=170,pha='123')) if q['t']>.68][:-1]
      +[A(T1+.14,700,'thu',f=-1,y=130,H=196,l=-.2,fF=[90,110],fB=[-40,70]),A(T1+.34,800,'ma_kep',f=-1,y=0,H=106,l=.46,hF=[90,70],hB=[-90,60]),A(T1+.5,790,'nap',f=-1,H=140)]
      +P_(lien_tay([(T2,-606,'B','cheo')],vao=.24,lui=130))[:-1]+[A(T2+.09,580,'cho',f=-1,H=190,l=.1,hF=[-60,60],hB=[70,-150]),A(T2+.22,592,'cho',f=-1,H=180,l=-.16,hF=[-84,20],hB=[60,-130],face='hurt'),A(T2+.34,590,'cho',f=-1,H=150,l=.1,hF=[60,-60],hB=[40,-90],face='hurt'),A(T3-.34,590,'ma',f=-1,H=152,l=.04,hd=-.2,hF=[60,-40],hB=[40,-70],face='hurt'),A(T3-.1,588,'ma',f=-1,H=172,l=-.04,hd=-.36,hF=[66,-112],hB=[34,-124],face='grit'),A(T3,588,'ma',f=-1,H=164,l=0,hd=-.3,hF=[62,-112],hB=[30,-122],face='shout'),
        A(T3+.08,590,'ma',f=-1,H=116,l=.08,hd=-.2,hF=[62,-108],hB=[30,-118],face='hurt'),A(T3+.18,592,'quy',f=-1,H=86,l=.12,hd=-.14,hF=[62,-106],hB=[30,-116],face='hurt'),A(T3+.32,592,'quy',f=-1,H=92,l=.08,hd=-.2,hF=[62,-108],hB=[30,-118],face='grit'),A(T3+.46,592,'quy',f=-1,H=80,l=.16,hd=-.2,hF=[62,-104],hB=[30,-114],face='grit'),
        A(T4+.02,588,'ma',f=-1,H=196,l=-.04,hd=-.3,hF=[92,-160],hB=[40,-172],face='shout'),A(T4+.16,588,'ma',f=-1,H=190,l=0,hd=-.2,hF=[110,-140],hB=[60,-160],face='shout'),A(T4+.36,600,'ma',f=-1,H=150,l=.2,hF=[80,10],hB=[20,40],face='hurt'),A(T4+.54,608,'quy',f=-1,H=102,l=.44,hd=.2,hF=[70,110],hB=[40,60],face='hurt'),A(T4+.84,608,'quy',f=-1,H=96,l=.5,hd=.24,hF=[70,116],hB=[40,70],face='hurt')],
     [H(T1,'a','footF','footF',short=10,low=0,power='heavy',freeze=7,kick=50,zoom=.08),H(T2,'a','handB','footF',short=12,low=0,freeze=3,kick=24),
      H(T3,'a','handF','elbowF',short=12,low=0,power='heavy',freeze=8,kick=50,zoom=.1,ang=1.5,best=True)],
     vut((T1-.1,'a',1.5),(T1-.08,'b',1.6),(T2-.07,'b',1.5),(T2-.05,'a',1.2),(T3-.08,'a',1.7))+[c(.6,'a',sfx='dash',dust=1.8),c(.62,'b',sfx='dash',dust=2),c(T1-.24,'a',sfx='jump',dust=1.5),c(T1-.2,'b',sfx='jump',dust=1.8),
       c(T1+.34,'b',land=1.8,dust=2),c(T1+.4,'a',land=.6,dust=1),c(T1+.6,'b',sfx='dash',dust=1.8),c(T2-.24,'a',sfx='jump',dust=1.3),c(T2+.2,'b',dust=1.4),c(T2+.32,'b',dust=1.5),c(T3,'b',stop=10,slow=[.08,.3],dust=2.6),c(T3+.06,'b',land=2.2,dust=2.4),D(t=T3+.04,by='b',fx='nutDat',part='footF'),c(T3+.3,'b',dust=1.4),c(T4,'b',sfx='jump',dust=2.6),c(T4+.48,'a',land=.8,dust=1.6),c(T4+.6,'a',dust=1.3)],
     grips=[D(by='a',part='footF',to='handB',t0=T2+.02,t1=T2+.2),D(by='a',part='footB',to='shoulderF',t0=T2+.25,t1=T2+.35)],
     phep=[P('anh','a',T1-.22,T1+.05,n=3,cach=3),P('anh','b',T1-.22,T1+.05,n=3,cach=3),P('anh','a',T2+.12,T3,n=3,cach=4),P('lun','b',T3+.01,T4+1.9,k=.9,that=True,dap=[[.56,.8]],vao=.01,ra=.5),P('khi','b',T3+.24,T4+.2,part='than',k=1.15,vao=.2,ra=.2),P('tran','b',T3+.3,T4+.3,k=1.15,vao=.16,ra=.24),P('rong','a',T3-.6,T4+.22,kieu='vo',ang=1.5708,den=.6,tu=1150,qua=70,mu=1.25,k=1.6,lx=-120,mo=.5,moChi=.92,thanh=True,dai=True,giatlui=False,vao=.1,ra=.36,sfx='rong_gam'),P('no','a',T3,T3+.4,part='handF',k=1.1,ang=1.57,vong=True),P('no','b',T4,T4+.42,part='pelvis',k=1.2,ang=3.6,vong=True),P('tran','a',.1,.64,k=1.1),P('tran','b',.14,.64,k=1.1),P('rong','a',.14,T1-.06,kieu='hien',k=1.5,mo=.6,phai=True,sfx='rong_gam'),P('ho','b',.22,T1-.06,kieu='hien',k=1.45,mo=.58,sfx='ho_gam'),
       P('khi','a',T1-.3,T1+.1,part='footF',k=1.8),P('khi','b',T1-.3,T1+.1,part='footF',k=1.8,thu='ho'),P('no','a',T1,T1+.44,part='footF',k=1.1,vong=True),P('song','a',T1+.03,T1+.4,part='footF',ang=0,k=.9),P('song','b',T1+.03,T1+.4,part='footF',ang=3.14,k=.9),
       P('khi','b',T2-.3,T2+.06,part='handB',k=1.5,thu='ho')]+sang(T2,'a','footF','handB',.5,-.8)+[]+[P('khi','a',T3-.2,T3+.1,part='handF',k=1.3)]))

def kim_than():
    """Kết, bắt bài rồi ăn trọn chuỗi. Đỏ tung lại đúng cú đá xoay đã thắng ở mở màn; lần này Xanh đứng tấn chờ sẵn, bị đẩy cày một quãng nhưng chụp được cổ chân.
    Giậm tấn nứt đất, hào quang cuộn lên, hông vặn trước, vai theo sau, xoay cả người quăng Đỏ qua vai về bên kia sân. Lao theo đạp bồi trên không cho rớt xuống, cưỡi lên ghì cổ đấm liên hoàn, vận hổ, một đấm chót mới hạ hẳn."""
    T1=.88;TD=T1+.6;TR=T1+1.14;TL=round(TR+.44,3);T2=round(TL+1.04,3);TG=round(T2+.17,3);TX=round(TG+.42,3);T3=TX+.24;T4=T3+1.8;B0=960      # T2: một cú bổ gót duy nhất ở đỉnh trời. TG: lưng Đỏ nện đất, đất lún. TX: Xanh mới rơi xuống, gối đè lên người (người dùng 19/12: một cú thôi mà cực lực, DC-132)
    X=B0-45;R=-PI2
    def q_(t,px,ph,r,**k_): return quay(round(t,3),px,ph,r,f=1,dang='dc_qg'+str(round(t-T1,2)),**{**dict(face='hurt'),**k_})
    def tan(t,x,H,l,hF,hB,fF,fB,f=1,**k_): return D(t=round(t,3),x=x,y=0,f=f,r=0,H=H,l=l,hF=hF,hB=hB,fF=fF,fB=fB,nhin=0,dang='dc_tn'+str(round(t-T1,2)),**{**dict(hd=.1,face='grit'),**k_})
    def gh(t,H,l,hF,hB,x=X,**k_): return D(t=round(t,3),x=x,y=0,f=1,H=H,l=l,**{**dict(hd=.3,nhin=0,face='grit'),**k_},hF=hF,hB=hB,fF=[92,0],fB=[-100,0],dang='dc_gh'+str(round(t-T3,2)))
    GIO,NEN,GHI=[-64,-96],[80,136],[70,134]                # tay giơ cao, tay nện xuống, tay ghì cổ
    D1,D2,D3,D4,D5,D6,D7=[round(T3+u,3) for u in(.2,.4,.54,.67,.8,.93,1.06)]      # bảy cú, năm cú cuối hai tay thay nhau cách 0,13 giây (DC-131)
    def n(t,x=B0,y=0,**k_): return A(round(t,3),-x,'nam',f=1,r=R,y=y,**{**dict(l=-1.52,hd=0,fF=[246,6],fB=[240,0],hF=[174,18],hB=[168,30]),**k_})      # nằm ngửa duỗi thẳng, đầu phía xa, chân về phía Xanh
    nay=lambda t,x:[n(t,x),n(t+.06,x+6,16,l=-1.34,hd=.3,fF=[200,70],fB=[214,30],hF=[130,-40],hB=[120,-10],face='hurt')]
    nay_=lambda t,x:[n(t,x),n(t+.05,x+3,4,l=-1.47,hd=.14,fF=[232,26],fB=[232,12],hF=[150,-10],hB=[140,10],face='hurt')]      # cú đấm dồn: người nảy nhẹ, không kịp nhấc đầu
    xoay=da_xoay(T1,-318,cao=330);f0=1
    for z in xoay:z['f']=f0=z.get('f',f0)                   # P_ coi mốc thiếu f là 1, nên phải ghi đủ hướng mặt trước khi soi gương, kẻo chân đá lật ngược ngay lúc chạm
    xoay=P_(xoay)
    for z in xoay:                                          # cú đá chót bay hẳn khỏi đất, cả người lao theo gót, chân trụ co lên (người dùng 19/12: đá và bắt hơi nhẹ, DC-144)
        u=round(z['t']-T1,3);cao=next((h for a,h in((-.3,170),(-.2,160),(-.1,130),(-.06,104),(-.03,88),(-.01,76),(.05,70)) if u<=a),60)
        if u>.2:continue
        if 'x' in z:z['x']+=next((d for a,d in((-.3,210),(-.2,186),(-.1,122),(-.06,72),(-.01,22)) if u<=a),0);z['y']=cao
        if 'H' in z:z['H']-=34
        z['fF']=[-24 if u>-.2 else 30,96]
        if 'fB' in z:z['fB']=[z['fB'][0],round(z['fB'][1]-(64 if u>-.06 else 20))]
    giu=dict([z for z in xoay if z['t']>=T1+.1][0])
    CB=dict(fF=[104,0],fB=[-116,0])
    vong=lambda L:[dict(z,r=round(z.get('r',0)+(PI2 if z['t']>TR+.9 and not z.get('lon') else 0),3)) if 'x' in z else z for z in L]      # đã lộn trọn một vòng thì mọi mốc sau giữ góc 2 pi, về 0 là quay ngược lại
    return xong('kim_than',
     [A(0,0,'quy',H=96,l=.5,hd=.24,hF=[70,116],hB=[40,70],face='hurt'),A(.2,0,'quy',H=104,l=.44,hd=0,hF=[70,90],hB=[40,50],face='grit'),A(.36,-6,'quy',H=140,l=.36),A(.54,-18,'ma',H=168,l=.12,hF=[110,-30],hB=[-60,40]),tan(T1-.14,-30,164,-.02,[96,-10],[70,20],**CB),
      tan(T1,-40,164,-.04,[128,-34],[112,0],**CB),tan(T1+.1,-112,132,.24,[120,-30],[106,0],**CB),tan(T1+.28,-188,138,.2,[118,-20],[104,10],**CB),
      tan(TD-.14,-190,196,-.1,[112,10],[98,30],[84,96],[-96,0]),tan(TD,-174,112,.2,[96,24],[84,44],[128,0],[-140,0],face='shout'),tan(TD+.12,-182,104,.36,[70,56],[60,70],[136,0],[-132,0]),tan(TD+.22,-186,108,.3,[66,50],[58,64],[140,0],[-128,0]),
      tan(TD+.34,-182,168,-.12,[30,-120],[20,-110],[70,0],[-60,0],f=.2),tan(TD+.43,-190,170,.26,[110,-120],[100,-110],[80,0],[-110,0],f=-1,face='shout'),tan(TR,-206,128,.72,[150,0],[136,20],[110,0],[-150,0],f=-1,face='shout'),tan(TR+.1,-212,122,.78,[140,50],[120,60],[116,0],[-146,0],f=-1)]
      +P_(vong(
        [D(t=round(TR+.22,3),x=230,y=0,f=1,r=0,H=118,l=.1,hd=-.1,nhin=0,hF=[70,10],hB=[40,20],fF=[128,0],fB=[-128,0],dang='dc_kn0',face='grit'),D(t=round(TL-.08,3),x=232,y=0,f=1,r=0,H=136,l=-.06,hd=-.3,nhin=0,hF=[-50,56],hB=[-84,50],fF=[134,0],fB=[-130,0],dang='dc_kn0b',face='grit'),
         D(t=TL,x=236,y=0,f=1,r=0,H=76,l=.4,hd=-.5,nhin=0,hF=[-96,30],hB=[-120,10],fF=[132,0],fB=[-136,0],dang='dc_kn0c',face='shout'),D(t=round(TL+.045,3),x=246,y=10,f=1,r=0,H=220,l=.16,hd=-.4,nhin=0,hF=[-60,120],hB=[-90,110],fF=[-20,0],fB=[-60,-16],dang='dc_kn1',face='shout'),
         D(t=round(TL+.13,3),x=268,y=270,f=1,r=0,H=224,l=.26,hd=-.4,nhin=0,hF=[-70,120],hB=[-96,104],fF=[-50,-10],fB=[-86,-4],dang='dc_kn1b',face='shout'),D(t=round(TL+.24,3),x=316,y=440,f=1,r=0,H=222,l=.3,hd=-.36,nhin=0,hF=[-60,116],hB=[-90,104],fF=[-40,0],fB=[-80,10],dang='dc_kn1c',face='shout'),D(t=round(TL+.38,3),x=372,y=520,f=1,r=0,H=216,l=.16,hd=-.2,nhin=0,hF=[60,-60],hB=[-110,10],fF=[40,80],fB=[-60,40],dang='dc_kn1d',face='grit')]      # hạ tấn vận kình, giậm bể đất, phóng thẳng lên, thân duỗi như mũi tên, rồi lướt lâu trên trời: cả phim chỉ có một lần Xanh bay nên đoạn này không được cắt ngắn (người dùng 19/12: bật lên chậm, nhẹ, DC-143)
        +[dict(quay(round(TL+u,3),x,h,g,cF=a_,cB=b_,hF=c_,hB=d_,nhin=0,dang='dc_kn'+str(u),face='grit'),lon=1) for u,x,h,g,a_,b_,c_,d_ in(
          (.48,430,660,1.5,(90,66),(60,84),[90,50],[76,70]),(.57,500,690,3.5,(90,66),(60,84),[90,50],[76,70]),(.66,572,696,5.4,(110,60),(40,140),[100,0],[-60,20]))]
        +[D(t=round(T2-.27,3),x=634,y=470,f=1,H=214,l=-.1,hd=-.1,nhin=0,hF=[90,-60],hB=[-70,-90],fF=[130,330],fB=[-50,70],dang='dc_kn4',face='grit'),D(t=round(T2-.19,3),x=650,y=476,f=1,H=214,l=-.4,hd=-.2,nhin=0,hF=[60,-40],hB=[-110,20],fF=[50,456],fB=[-60,60],dang='dc_kn5',face='grit'),D(t=round(T2-.11,3),x=660,y=466,f=1,H=214,l=-.42,hd=-.2,nhin=0,hF=[60,-40],hB=[-112,24],fF=[56,456],fB=[-60,58],dang='dc_kn5b',face='shout')]      # chân giơ thẳng quá đầu, giữ một hơi cho mắt kịp thấy
        +bo_got(T2,684,362,457)[3:]
        +[D(t=round(T2+.18,3),x=716,y=380,f=1,H=206,l=.2,hd=-.3,nhin=0,hF=[80,-80],hB=[-110,-60],fF=[110,10],fB=[-60,100],dang='dc_kn6',face='shout'),D(t=round(TX-.2,3),x=800,y=270,f=1,H=190,l=.22,hd=-.36,nhin=0,hF=[40,-150],hB=[-50,-150],fF=[60,80],fB=[-60,90],dang='dc_kn7',face='grit'),
        D(t=round(TX-.08,3),x=870,y=110,f=1,H=180,l=.3,hd=-.36,nhin=0,hF=[40,-150],hB=[-50,-150],fF=[64,50],fB=[-70,50],dang='dc_kn8',face='shout'),D(t=TX,x=X-6,y=0,f=1,H=100,l=.6,hd=.2,nhin=0,hF=[70,100],hB=[70,120],fF=[92,0],fB=[-100,0],dang='dc_kn9',face='shout'),
        gh(T3-.1,112,.56,[40,-40],GHI),gh(T3+.04,112,.66,GIO,GHI),gh(D1-.12,118,.56,[-76,-104],GHI),D(t=round(D1-.06,3),hF=NEN),gh(D1,100,.82,NEN,GHI,face='shout'),gh(D2-.11,120,.54,[-76,-104],GHI),D(t=round(D2-.05,3),hF=NEN),gh(D2,98,.84,NEN,GHI,face='shout'),
        gh(D3-.1,112,.64,[10,-40],GIO),D(t=round(D3-.055,3),hB=NEN),gh(D3,100,.82,GIO,NEN,face='shout'),gh(D4,100,.84,NEN,GIO,face='shout'),gh(D5,98,.84,GIO,NEN,face='shout'),gh(D6,100,.84,NEN,GIO,face='shout'),gh(D7,96,.86,GIO,NEN,face='shout'),
        gh(D7+.16,128,.46,[-60,-70],GHI),gh(T4-.26,150,.2,[-96,-112],[84,120]),gh(T4-.1,154,.16,[-104,-118],[86,120]),gh(T4,90,.92,[84,134],GHI,x=X+6,face='shout'),gh(T4+.12,84,.96,[86,134],GHI,x=X+8),gh(T4+.42,94,.86,[84,132],GHI,hd=.1,face='angry'),
        A(T4+.6,X-14,'quy',H=104,l=.52,hF=[80,60],hB=[-60,40],face='angry'),A(T4+.76,X-150,'thu',y=96,H=196,l=.2,hF=[90,-30],hB=[-80,-10],fF=[60,70],fB=[-40,90],face='angry'),A(T4+.94,X-356,'ma',y=0,H=118,l=.3,hF=[104,-30],hB=[-70,10],face='angry'),A(T4+1.12,X-372,'ma',H=132,l=.2,hF=[110,-40],hB=[-70,-10],face='angry'),A(T4+1.4,X-376,'chap_ma',face='angry'),A(T4+1.6,X-378,'chap',face='angry'),A(T4+1.96,X-378,'chap',hd=.18,face='angry')])),
     [A(0,690,'chay',f=-1,H=186,l=.4,fF=[-60,30],fB=[90,0]),A(.17,608,'chay',f=-1,H=178,l=.44,fF=[92,0],fB=[-84,40]),A(.32,516,'chay',f=-1,H=186,l=.38,fF=[-50,36],fB=[86,0])]+[z for z in xoay if z['t']<=T1+.04]+[dict(giu,t=round(T1+.12,3),x=250,y=64)]+[dict(giu,t=round(T1+u,3),x=x,y=y,H=round(giu['H']+h),fF=f_,fB=[giu['fB'][0],giu['fB'][1]+b_],**k_) for u,x,y,h,f_,b_,k_ in((.28,170,24,10,[-30,20],36,{}),(.38,176,0,26,[-40,0],60,{}),(TD-T1-.1,186,0,30,[-40,0],64,{}),(TD-T1+.02,172,0,-6,[-40,0],64,dict(face='hurt')))]
      +[q_(TD+.2,106,196,.5,cF=(60,170),cB=(-150,120),hF=[110,-40],hB=[90,-20]),q_(TD+.33,-30,340,.1,cF=(50,170),cB=(-60,170),hF=[90,-90],hB=[60,-100]),q_(TD+.43,-210,430,-.8,cF=(60,170),cB=(10,200),hF=[80,-110],hB=[-40,-120]),
        q_(TR,-400,352,-1.75,cF=(60,170),cB=(20,200),hF=[100,-90],hB=[-60,-110]),q_(TR+.2,-510,500,-3.1,cF=(80,120),cB=(40,140),hF=[110,-50],hB=[-80,-70]),q_(TR+.5,-650,630,-4.5,cF=(80,120),cB=(30,150),hF=[110,-40],hB=[-80,-50]),
        q_(TR+.84,-756,706,-5.9,cF=(90,130),cB=(20,170),hF=[130,-60],hB=[-70,-90]),q_(TR+1.18,-826,668,-7.1,l=-.2,cF=(90,160),cB=(40,180),hF=[140,-80],hB=[60,-130]),q_(T2-.06,-866,530,-7.7,l=-.16,cF=(110,140),cB=(60,170),hF=[140,-80],hB=[80,-120]),
        q_(T2,-880,458,-7.86,l=.3,cF=(150,90),cB=(130,120),hF=[150,-60],hB=[130,-90]),q_(T2+.07,-902,350,-7.9,l=.5,cF=(170,60),cB=(150,90),hF=[170,-40],hB=[150,-70]),
        n(TG,B0-6,hF=[150,-60],hB=[130,-70],fF=[210,90],fB=[216,50]),n(TG+.07,B0,24,l=-1.3,fF=[190,110],fB=[206,60],hF=[90,-110],hB=[110,-90],face='hurt'),n(TG+.2,B0),n(TX,B0,hF=[120,-60],hB=[110,-50]),n(TX+.06,B0+2,12,l=-1.36,hd=.2,fF=[210,60],fB=[220,30],hF=[120,-60],hB=[110,-30],face='hurt'),n(T3+.06)]
      +nay(D1,B0)+[n(D1+.15,B0+4,hF=[90,-70],hB=[70,-80])]+nay(D2,B0+4)+[n(D2+.15,B0+8)]+nay_(D3,B0+8)+nay_(D4,B0+10)+nay_(D5,B0+11)+nay_(D6,B0+12)+nay_(D7,B0+12)+[n(D7+.18,B0+14),n(T4-.4,B0+14,hF=[120,-90]),n(T4-.12,B0+14,hF=[112,-96]),
        n(T4,B0+14),n(T4+.07,B0+18,30,l=-1.3,fF=[180,130],fB=[206,80],hF=[60,-110],hB=[100,-90],face='hurt'),n(T4+.24,B0+26),n(T4+1.96,B0+26)],
     [H(T1,'b','handF','footB',short=10,low=0,freeze=4,kick=60,ang=3.14,zoom=.1,tieng=3.4,giu_cho=True),
      H(T2,'a','pelvis','footF',short=24,low=10,power='heavy',freeze=8,kick=80,zoom=.12,ang=1.75,nang=True)]
      +[H(t,'a','neck',b,short=26,low=30,freeze=2,kick=18,ang=1.9) for t,b in((D1,'handF'),(D2,'handF'),(D3,'handB'),(D4,'handF'),(D5,'handB'),(D6,'handF'),(D7,'handB'))]
      +[H(T4,'a','neck','handF',short=30,low=30,power='heavy',freeze=12,kick=60,ang=1.75,zoom=.14,best=True)],
     vut((T1-.08,'b',1.6),(TD+.36,'a',1.8),(TR-.04,'a',1.6),(T2-.08,'a',1.7),(D1-.06,'a',1.1),(D2-.06,'a',1.2),(D3-.05,'a',1.1),(T4-.08,'a',2))
      +[c(.12,'b',sfx='dash',dust=1.6),c(.53,'b',dust=1),c(T1-.56,'b',sfx='v_het_d2',k=1.1),c(T1-.5,'b',land=1.2,dust=2.4,sfx='jump',k=1),c(T1-.3,'b',sfx='v_gio_nang',k=1.5),c(T1-.015,'a',sfx='v_nang',k=1.2),c(T1-.015,'a',sfx='boom',k=1.4),c(T1+.035,'a',stop=4,dust=2.4),*[c(round(T1+u,3),'a',dust=2.2) for u in(.08,.13,.18,.23,.28)],c(TD,'a',land=1.8,dust=2.4,stop=5,sfx='slam',k=1.1),D(t=TD,by='a',fx='nutDat',part='footF'),c(TD+.36,'a',dust=1.8),c(TR,'a',land=1.2,dust=2.2,sfx='slam',k=.7),
        c(TR+.2,'a',dust=1.4),c(TL-.2,'a',sfx='v_het_x2',k=1.1),c(TL-.015,'a',sfx='v_nang',k=1.2),c(TL-.015,'a',sfx='boom',k=1.4),c(TL,'a',land=2.4,dust=2.8,stop=4),c(TL+.03,'a',sfx='v_gio_nang',k=1.5),c(TL+.05,'a',dust=2.6),c(T2-.012,'a',sfx='boom',k=1.2),c(TG-.015,'b',sfx='v_nang',k=1.2),c(TG-.015,'b',sfx='boom',k=1.5),c(TG,'b',land=3,dust=2.8,sfx='slam',k=1.6,stop=5),c(TG+.03,'b',dust=2.8),c(TG+.07,'b',dust=2.6),c(TG+.13,'b',dust=2),c(TX,'a',land=2,dust=2.4,sfx='slam',k=.9),c(TX+.04,'b',dust=2),c(T3,'a',dust=1.6)]
      +[c(t+.01,'b',dust=1.2) for t in(D1,D2,D3,D5,D7)]+[c(T4,'b',land=2.4,dust=2.6),c(T4+.06,'b',dust=2.4),c(T4+.62,'a',sfx='jump',dust=1.8),c(T4+.94,'a',land=1.1,dust=1.8)],
     grips=[D(by='a',part='handF',to='footB',t0=T1+.01,t1=TR-.03),D(by='a',part='handB',to='footB',t0=T1+.05,t1=TR-.05),D(by='a',part='handB',to='neck',t0=T3+.04,t1=D2-.02),D(by='a',part='handB',to='neck',t0=D7+.16,t1=T4+.3)],
     phep=sang(T1,'b','footB','handF',.9,3.14,True)+[P('khi','b',T1-.4,T1+.1,part='footB',k=1.8,vao=.1),P('anh','b',T1-.46,T1,n=4,cach=3),P('lun','b',T1-.5,T1+.8,k=.6,that=True,vao=.01,ra=.5),P('lun','a',T1+.2,T1+1.6,k=.55,that=True,xa=-40,vao=.05,ra=.5),P('khi','a',TD-.2,TL+.2,part='than',k=1.3,thu='ho',vao=.2,ra=.2),P('tran','a',TD-.02,TL+.06,k=1.3,vao=.06,ra=.2),P('lun','a',TL,TL+2.4,k=1.15,that=True,vao=.01,ra=.5),P('anh','b',TR,TR+.34,n=3,cach=4),P('anh','a',TL+.02,TL+.34,n=4,cach=2),P('anh','a',T2-.12,T2+.05,n=3,cach=2),P('anh','b',T2,TG,n=4,cach=2),P('lun','b',TG,T4+2.6,k=1,that=True,vao=.01,ra=.1),P('khi','a',T2-.09,T2+.12,part='footF',k=1.2,thu='ho')]+sang(T2,'a','footF','pelvis',.95,1.57,True)
       +[P('tran','a',D7,T4+.5,k=1.1,vao=.3,ra=.4),P('ho','a',D7-.1,T4+.5,kieu='hien',k=1.08,mo=.6,vao=.3,ra=.34,sfx='ho_gam'),P('khi','a',D7+.2,T4+.2,part='handF',k=1.9,thu='ho',vao=.25)]+sang(T4,'a','handF','neck',1,-1.57,True)[1:])

def quet_tra():
    """Tụ kình xong cả hai cùng lao vào. Xanh hạ người quét một vòng sát đất, Đỏ nhún vọt lên cho bàn chân lướt qua ngay bên dưới, rồi đang trên không đạp thẳng xuống đầu. Xanh chống tay bật dậy kịp bắt chéo tay đỡ.
    Đỏ mượn chỗ đỡ lướt lùi, mũi chân vừa chạm sàn thì Xanh đã xoay lưng đạp hậu tới, phải khép tay chịu, trượt dài (19/12, người dùng chê bản cũ chỉ quét rồi nhảy tại chỗ)."""
    import tap_2 as _g
    S=.56;K=S+.25;T=K+.5
    def k(t,x,y,l,hF,hB,fF,fB,H=194,**q): return D(t=round(t,3),x=x,y=y,H=H,f=-1,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_qt'+str(round(t,2)),**{**dict(face='grit'),**q})
    return xong('quet_tra',
     [A(0,-420,'ma',H=132,l=.3)]+[q for q in _g.quet(S,30) if q['t']<S+.17]
      +[A(K-.03,44,'cheo',f=1,H=118,l=.02,hd=-.3,hF=[92,-92],hB=[70,-110],face='grit'),A(K,42,'cheo',f=1,H=112,l=-.02,hd=-.3,hF=[92,-92],hB=[70,-110],face='grit'),A(K+.07,34,'cheo',f=1,H=92,l=-.06,hd=-.2,hF=[84,-84],hB=[62,-100],face='grit')]
      +[q for q in _g._quay('da_y',T,134,250,270,-.7,-46) if q['t']>K+.14]+[A(T+.4,130,'cung',f=1)],
     [A(0,350,'ma',f=-1,H=132,l=.3),A(.16,338,'ma_kep',f=-1,H=116,l=.5,hF=[-50,40],hB=[-110,30]),A(S-.17,322,'ma_kep',f=-1,H=92,l=.54,hF=[-70,60],hB=[-124,40],face='grit'),
      k(S-.08,312,96,.2,[70,-130],[-60,-150],[40,0],[-50,-10]),k(S+.02,300,190,.28,[110,-70],[-120,-80],[70,120],[-40,110]),k(S+.12,284,204,.02,[90,-120],[-130,-100],[110,190],[-50,90],face='shout'),
      k(K,256,176,.3,[-70,-60],[-140,-50],[176,10],[-60,100],face='shout'),k(K+.05,262,170,.34,[-60,-60],[-140,-40],[160,24],[-60,90],face='shout'),
      k(K+.11,330,150,0,[110,-70],[-136,-60],[70,40],[-50,60]),A(K+.16,404,'nap',f=-1,y=0,H=146,l=.34,hF=[60,-10],hB=[-96,-10],fF=[60,0],fB=[-110,0],face='grit'),
      A(K+.24,384,'cung',f=-1,y=0,H=150,l=.5,hF=[40,-30],hB=[178,-34],fF=[110,0],fB=[-120,0],face='shout'),A(K+.36,386,'cung',f=-1,y=0,H=150,l=.52,hF=[40,-34],hB=[182,-32],fF=[112,0],fB=[-118,0],face='shout')]        # vừa chạm đất là đấm ngay, cú đấm vào chỗ Xanh vừa xoay người rời đi
      +do(T,430,164,1,lau=.34)+[A(T+.4,594,'cheo',f=-1,H=172)],
     [H(K,'b','handF','footF',short=12,low=0,freeze=3,kick=30,ang=1.0,zoom=.05),G(T,'a','footB',freeze=6,kick=34,quiet=False,zoom=.05)],
     vut((S-.08,'a',1.5),(K-.07,'b',1.6),(K+.24,'b',1.3),(T-.1,'a',1.6))+[c(.08,'a',sfx='dash',dust=1.8),c(.14,'b',sfx='dash',dust=1.2),c(S,'a',dust=2.4),c(S+.06,'a',dust=1.8),c(S-.12,'b',sfx='jump',dust=1.5),c(K+.02,'a',dust=1.8),c(K+.18,'b',land=.7,dust=1.3),c(T,'a',dust=1.6),c(T+.06,'b',dust=2),c(T+.2,'b',dust=1.5)],
     phep=[P('khi','a',S-.24,S+.16,part='footB',k=1.5),P('anh','b',S-.04,K,n=3,cach=3),P('khi','b',K-.2,K+.08,part='footF',k=1.4)]+sang(K,'b','footF','handF',.6,1.0)+sang(T,'a','footB','handF',.8,0,True))

def lon_ne(m):
    """Cú đá hậu chót của Xanh: Đỏ không chịu đòn nữa mà nén gối, bật lộn ngược qua trên bàn chân, cú đá xé gió ngay dưới lưng, rồi đáp nhẹ trượt lùi. Lần sau Đỏ lại bật nhảy thì Xanh đã thuộc bài, đá hậu bắt trúng giữa trời (dap_tay_len_troi)."""
    T=max(q['t'] for q in m['contacts'])
    m['contacts']=[q for q in m['contacts'] if q['t']<T-.01]
    Q=T-.39;m['contacts'].append(H(Q,'b','pelvis','handB',short=62,low=-20,freeze=3,kick=26,zoom=.03))      # chân Xanh chưa kịp hạ: Đỏ từ dưới chân thọc luôn một đấm vào bụng rồi mới bật lùi, không ngồi chờ
    m['b']=[q for q in m['b'] if q['t']<Q-.12]+[A(Q-.07,668,'ma_kep',f=-1,H=100,l=.6,hF=[70,-20],hB=[-96,20],face='grit'),A(Q,650,'cung',f=-1,H=118,l=.66,hF=[-40,20],hB=[180,-70],fF=[116,0],fB=[-150,0],face='shout'),A(Q+.07,650,'cung',f=-1,H=120,l=.64,hF=[-40,20],hB=[176,-66],fF=[114,0],fB=[-148,0],face='shout'),
      A(T-.2,664,'ma_kep',f=-1,H=88,l=.5,hF=[-70,60],hB=[-116,40]),
      A(T-.12,694,'thu',f=-1,y=24,H=196,l=-.12,hF=[70,-140],hB=[30,-160],fF=[34,-16],fB=[-30,-20],face='grit')]+P_([
      quay(T-.03,-748,392,-.7,hF=[120,-110],hB=[90,-130],cF=(120,60),cB=(96,84),dang='dc_ne0',face='grit'),quay(T+.06,-812,476,-2.1,hF=[90,40],hB=[70,60],cF=(80,90),cB=(50,104),dang='dc_ne1',face='grit'),
      quay(T+.16,-894,470,-3.8,hF=[90,50],hB=[70,70],cF=(80,90),cB=(50,104),dang='dc_ne2',face='grit'),quay(T+.26,-968,350,-5.3,hF=[110,-60],hB=[-60,-90],cF=(90,130),cB=(20,160),dang='dc_ne3',face='grit')])+[
      A(T+.36,1030,'nap',f=-1,y=0,H=112,l=.46,r=-PI2,hF=[96,40],hB=[-110,-30]),A(T+.48,1076,'nap',f=-1,H=96,l=.54,r=-PI2,hF=[90,70],hB=[-124,-20]),A(T+.66,1096,'nap',f=-1,H=136,l=.4,r=-PI2)]
    m['cues']=[q for q in m['cues'] if q['t']<T-.005]+[c(T-.12,'b',sfx='jump',dust=1.7),c(T,'a',dust=1.5,slow=[.1,.4]),c(T+.36,'b',land=.7,dust=1.4),c(T+.48,'b',dust=1.2)]
    m['phep']=[q for q in m['phep'] if q['t0']<T-.2]+sang(Q,'b','handB','pelvis',.6)+[P('anh','b',T-.1,T+.28,n=3,cach=3)]

def diem_chan(m):
    """Cú đá chót của ngu_cuoc: thay vì bắt chéo tay chịu đòn, Đỏ nhún lên, điểm mũi chân lên ống chân Xanh đang duỗi, mượn đà lướt ngửa ra sau, hai tay dang như cánh, rồi đáp bằng mũi chân. Xanh đá lỡ đà nên ăn ngay đòn phản ở nhịp sau."""
    T=max(q['t'] for q in m['contacts'])
    m['contacts']=[q for q in m['contacts'] if q['t']<T-.01]
    k=lambda u,x,y,H,l,hF,hB,fF,fB,**q:D(t=round(T+u,3),x=x,f=-1,y=y,H=H,l=l,hF=hF,hB=hB,fF=fF,fB=fB,dang='dc_dc'+str(round(u,2)),**q)
    m['b']=[q for q in m['b'] if q['t']<T-.22]+[A(T-.2,684,'ma_kep',f=-1,H=92,l=.5,hF=[-60,50],hB=[-110,40]),
      k(-.1,694,70,198,.06,[60,-130],[-80,-90],[30,10],[-34,-10],face='grit'),k(0,716,214,196,.12,[84,-110],[-120,-70],[30,40],[-70,90],face='grit'),
      k(.07,732,226,178,.2,[110,-60],[-140,-50],[26,22],[-96,104]),k(.17,800,300,196,-.2,[130,-70],[-146,-80],[60,20],[-60,60]),
      k(.28,876,296,198,-.26,[140,-40],[-150,-60],[96,40],[-30,60]),k(.39,934,190,198,-.12,[136,-10],[-146,-40],[80,20],[-40,30]),k(.48,960,60,198,.04,[120,10],[-136,-10],[40,0],[-60,30]),
      A(T+.56,970,'nap',f=-1,y=0,H=150,l=.2,hF=[100,10],hB=[-120,10]),A(T+.7,970,'nap',f=-1,H=136)]
    m['grips']=list(m.get('grips') or [])+[D(by='b',part='footF',to='footF',t0=T,t1=T+.07)]
    m['cues']=[q for q in m['cues'] if q['t']<T-.005]+[c(T-.14,'b',sfx='jump',dust=1.4),c(T+.02,'b',land=.4),c(T+.5,'b',land=.5,dust=1)]
    m['phep']=[q for q in m['phep'] if q['t0']<T-.2]+[P('anh','b',T-.06,T+.42,n=3,cach=4)]

BO=[(bung(phi_long,1.,1.),['GL2'],5,-1,1,dict(yaw=.5,pitch=.21,moc=[(0,dict(zoom=1.0,focus=.6)),(.66,dict(zoom=1.3,focus=.45)),(1.1,dict(zoom=.95,focus=.5))])),
    (bung(dan_ban_phach,1.,.85),['GL5','LH3'],5,0,1,dict(yaw=-.3,pitch=.21)),
    (bung(lien_quyen,1.),['GL5'],4,-1,1,dict(yaw=-.2,pitch=.21)),
    (bung(sua(ngu_cuoc,diem_chan),.9,.9),['LC12'],4,1,1,dict(yaw=.16,pitch=.21)),
    (bung(bai_vi,1.,.9),['GL6'],4,-2,1,dict(yaw=-.1,pitch=.23)),
    (bung(quet_tra,.9,.9),['LC11'],3,1,2,dict(yaw=-.36,pitch=.2)),
    (bung(doi_cuoc,1.,1.),['LC12'],4,0,2,dict(yaw=.12,pitch=.21)),
    (bung(ne_quyen,1.,1.),['GL5','LH3'],5,1,2,dict(yaw=-.04,pitch=.21)),
    (bung(sua(la_han_lien_cuoc,lon_ne),.82),['LC12'],4,2,2,dict(yaw=-.2,pitch=.21)),
    (bung(do_lien_cuoc,.94,.9),['LC12'],4,-1,2,dict(yaw=.2,pitch=.21)),
    (bung(doi_cong,1.,1.),['GL5','LH3'],5,0,2,dict(yaw=.1,pitch=.2)),
    (bung(sua(dap_tay_len_troi,buoc_tay),.82),['LC12'],5,1,2,dict(yaw=-.1,pitch=.21)),
    (rong_nuot_ho,['GL1','LH15'],5,-1,3,dict(yaw=.3,pitch=.21,moc=[(.1,dict(zoom=1.1,focus=.5)),(.8,dict(zoom=1.0,focus=.5)),(1.12,dict(zoom=1.2,focus=.5)),(1.6,dict(zoom=1.0,focus=.5)),(2.1,dict(zoom=.8,focus=.5)),(2.86,dict(zoom=.8,focus=.5)),(3.12,dict(zoom=1.12,focus=.5)),(3.42,dict(zoom=1.12,focus=.5)),(3.66,dict(zoom=.95,focus=.5))])),
    (kim_than,['LH10'],5,2,4,dict(yaw=.3,pitch=.21,moc=[(.3,dict(zoom=1.0,focus=.5)),(0.88,dict(zoom=1.15,focus=.45)),(1.48,dict(zoom=1.2,focus=.4)),(2.22,dict(zoom=.92,focus=.5)),(2.7,dict(zoom=1.0,focus=.5)),(3.5,dict(zoom=1.05,focus=.5)),(4.29,dict(zoom=1.0,focus=.5)),(5.84,dict(zoom=1.05,focus=.5)),(7.04,dict(zoom=1.0,focus=.45))]))]
def dat_tay(F,ai,t0,t1,moc):
    """Đặt tay sau bước gọn: bỏ mọi mốc tay trong (t0,t1) rồi ghi moc=[(giờ, hF, hB)], để động tác có việc không bị kéo về thế thủ."""
    for q in F[ai]:
        if t0<q['t']<t1:q.pop('hF',None);q.pop('hB',None)
    for t,a,b in moc:                                       # trùng giờ với mốc sẵn có thì ghi vào mốc đó: hai mốc cùng giờ làm góc tay thành NaN (DC-121)
        cu_=next((q for q in F[ai] if abs(q['t']-t)<.004),None)
        if cu_:cu_.update(hF=a,hB=b)
        else:F[ai].append(D(t=round(t,3),hF=a,hB=b,w=0))
    F[ai].sort(key=lambda q:q['t'])
def khinh_cong(F,K):
    """Đỏ lao vào nhịp kết bằng khinh công: xoay người lúc còn ngồi thấp, nén gối, điểm mũi chân một cái, người nằm dài lướt một vòng cung thấp, tay thả ra sau như cánh, chân sau khép theo, rồi mũi chân chạm nhẹ đi thẳng vào cú đá xoay (DC-115)."""
    t0,t1=K-.4,K+.6;L=F['b'];goc=next(q['r'] for q in L if q['t']>t0 and 'r' in q)
    cham=min((q for q in L if 'x' in q),key=lambda q:abs(q['t']-K-.88))['x']      # chỗ hông Đỏ lúc gót chạm, mọi quãng chạy đà tính ngược từ đó
    L[:]=[q for q in L if not t0<q['t']<t1]
    def m(u,d,y,f,H,l,hd,hF,hB,fF,fB,face='grit'): return D(t=round(K+u,3),x=round(cham+d,1),y=y,f=f,H=H,l=l,hd=hd,hF=hF,hB=hB,fF=fF,fB=fB,r=goc,z=0,v=0,w=0,nhin=0,duoi=0,goi=0,face=face)
    L+=[m(-.36,388,0,-1,112,.5,-.1,[60,10],[-60,30],[104,0],[-104,0]),m(-.28,388,0,-1,108,.5,-.14,[40,40],[-70,40],[84,0],[-112,0]),
        m(-.18,390,0,-1,100,.66,-.34,[-30,60],[-110,10],[84,0],[-124,0]),m(0,394,0,-1,84,.82,-.5,[-84,50],[-136,-10],[86,0],[-132,0]),                      # nén hết người
        m(.1,370,0,-1,142,.94,-.56,[-110,30],[-150,-20],[130,50],[-190,0],'shout'),m(.2,328,0,-1,152,.8,-.46,[96,-10],[-124,30],[-120,60],[130,10],'shout'),   # hai sải chạy đà
        m(.3,288,0,-1,104,.6,-.3,[-90,60],[-130,20],[112,0],[-60,50]),m(.38,278,40,-1,214,.3,-.2,[90,-110],[40,-130],[-40,-20],[60,150],'shout'),              # giậm, bật khỏi đất
        m(.48,252,140,-1,192,.16,-.1,[100,-60],[-50,-40],[40,92],[10,120],'shout')]
    L.sort(key=lambda q:q['t'])
    F['plants']=[q for q in F.get('plants',[]) if not(q.get('by')=='b' and q['t0']<t1 and q['t1']>t0)]
    F['phep'].append(P('anh','b',round(K+.12,3),round(K+.46,3),n=3,cach=4))

def nen_gio(J,N):
    """Nén cả phim sau khi mọi thứ đã đặt xong: chạy nhanh đều một chút, riêng chỗ ít chuyển động và chỗ nối hai nhịp thì nén mạnh. Mọi mốc giờ đi qua cùng một đường nên đòn, tay nắm, phép, máy quay vẫn khớp nhau (DC-125)."""
    G=[(0,99,.94)]+[(t-.1,t+.14,.8) for k,t in N.items() if t>.5 and k not in('la_han_lien_cuoc','quet_tra')]                                        # (từ, tới, số lần thời gian)
    K=N['kim_than'];L_=N['la_han_lien_cuoc'];G+=[(L_-.22,L_+.16,.74),(N['quet_tra']-.75,N['quet_tra']-.12,.68),(N['bai_vi']+2.16,N['bai_vi']+2.92,.5),(K+.02,K+.5,.82),(K-.45,K+.02,.86),(K+1.15,K+1.8,.68),(K+5.67,K+6.09,.8),(K+7.92,K+9.24,1.06)]
    cuoc,nhom=[q['t'] for q in sorted(J['flow']['contacts'],key=lambda q:q['t']) if str(q.get('part','')).startswith('foot')],[]
    for t in cuoc:                                          # chuỗi đá từ ba cú trở lên: chạy 0,95 cho mắt kịp theo (người dùng 19/12)
        if nhom and t-nhom[-1][-1]<.3:nhom[-1].append(t)
        else:nhom.append([t])
    G+=[(n_[0]-.16,n_[-1]+.12,1/.95) for n_ in nhom if len(n_)>2]
    moc=sorted({0,99}|{x for a,b,_ in G for x in(max(0,a),b)});bang=[(0,0)]
    for a,b in zip(moc,moc[1:]):
        k=1
        for u,v,h in G:
            if u<=a+1e-9 and b<=v+1e-9:k*=h
        bang.append((b,bang[-1][1]+(b-a)*k))
    def W0(t):
        i=next(i for i,(x,_) in enumerate(bang) if x>=t);(x0,y0),(x1,y1)=bang[i-1],bang[i];return y0+(t-x0)/(x1-x0)*(y1-y0)
    cham=sorted({q['t'] for q in J['flow']['contacts']});lech=[(0,0)]+[(t,round(W0(t)*60)/60-.0002-W0(t)) for t in cham]+[(99,0)]      # điểm chạm rơi đúng khung 1/60: kéo cả vùng quanh nó theo, không kéo riêng điểm chạm
    bang=[(x,(W0(x) if x else 0)+next(d0+(x-a)/(b-a)*(d1-d0) for (a,d0),(b,d1) in zip(lech,lech[1:]) if a<=x<=b)) for x in sorted({x for x,_ in bang}|set(cham))]
    def W(t):
        if t<=0:return t
        i=next(i for i,(x,_) in enumerate(bang) if x>=t);(x0,y0),(x1,y1)=bang[i-1],bang[i];return y0+(t-x0)/(x1-x0)*(y1-y0)
    F=J['flow'];goc=J['duration']
    for q in F['phep']:                                     # den, bung đếm từ t0 nên phải đổi theo
        for k in('den','bung'):
            if k in q:q[k]=round(W(q['t0']+q[k])-W(q['t0']),4)
    for L in(F['a'],F['b'],F['contacts'],F['cues'],F['lens'],F['plants'],F['grips'],F['phep'],F['chantruoc'],F['tall']['wide'],J['so']):
        for q in L:
            for k in('t','t0','t1'):
                if k in q:q[k]=round(W(q[k]),4)
    J['duration']=round(W(goc),3)

def sau(J):
    for m in('ngua','rung','ikmem'):J['flow'][m]=True       # trúng mặt thì đầu bật ra sau, người trúng rung lúc khựng, tay duỗi mềm (DC-109)
    J['flow']['xuyen']=True                                 # hiệu ứng chạm là sóng nén dựng đứng, không che bàn chân (DC-108)
    J['flow']['phep']=[q for q in J['flow']['phep'] if q['loai']!='song']      # mỗi cú chạm chỉ một lớp vòng, chồng ba lớp thì che mất chân (nghiên cứu YouTube 19/12)
    for q in J['flow']['a']:                                # đá hậu bắt Đỏ giữa trời: lưng vươn lên thay vì gập ngang
        if q.get('l',0)>.9 and q.get('fB',[0,0])[1]>400:q['l']=round(q['l']*.6,3);q['hd']=-.1
    J['flow']['chi']=True                                   # linh thú vẽ chì (người dùng chọn 19/12)
    J['flow']['khop']=True                                  # quay mặt không lật khuỷu trong một khung (DC-102)
    F=J['flow'];N={q['khoa'].split('#')[0]:q['t0'] for q in J['so']};C=F['contacts'];cuoi=max(q['t'] for q in C)
    rong=next(q['t'] for q in C if q['t']>N['rong_nuot_ho'])
    NHAN=('dan_ban_phach','bai_vi')      # đòn cuối của các nhịp này là điểm nhấn: khựng sâu rồi chậm một hơi (N4, N5); đòn còn lại chạy vèo qua
    het=lambda ten:max(q['t'] for q in C if N[ten]-.01<=q['t']<=next(b['t1'] for b in J['so'] if b['khoa'].startswith(ten)))
    nhan={het(t) for t in NHAN}|{rong}|{q['t'] for q in C if q.get('part')=='elbowF'}|{q['t'] for q in C if q['t']<N['lien_quyen'] and q['by']=='a' and q.get('power')=='heavy'}                       # cú hai chân đạp nhau giữa trời cũng là điểm nhấn
    for q in [q for q in F['cues'] if q.get('fx')=='nutDat']:      # vết nứt cũ vẽ như nắm rơm, lạc kiểu với hố đất mới: đổi hết sang lunThat (DC-137)
        F['cues'].remove(q)
        if not any(x.get('that') and abs(x['t0']-q['t'])<.12 for x in F['phep']):F['phep'].append(P('lun',q['by'],q['t'],round(q['t']+1.3,3),k=.45,that=True,xa=60,vao=.01,ra=.5))
    for q in F['cues']:q.pop('slow',None)
    for q in C:                                             # pace 'duel' kẹp khựng ở 2 khung (vfx.js, impact), nên độ khựng phải đi bằng cue stop
        ket_=q['t']==cuoi;nang=q.get('nang') or q['t'] in nhan;n=8 if ket_ else 7 if q.get('nang') and q['t']>N['kim_than'] else 3 if q.get('nang') else 2 if nang else 0      # khựng vừa đủ thấy: cộng dồn 4,5 giây thì phim rời từng khúc (DC-125)
        gan=next((c_ for c_ in F['cues'] if 'stop' in c_ and abs(c_['t']-q['t'])<.03),None)
        if not gan:gan=D(t=q['t'],by=q['by']);F['cues'].append(gan)
        gan['stop']=n
        if not n:gan.pop('stop');q['freeze']=0                # đòn thường không khựng: người dùng chê khựng nhiều (DC-131)
        if ket_ or q.get('part')=='elbowF':gan['slow']=[.12,.3] if ket_ else [.06,.35]
        if q.get('nang'):
            q['zoom']=.22 if ket_ else max(q['zoom'],.12);q['kick']=80 if ket_ else 64
            if N['kim_than']<q['t']<cuoi:q['zoom']=.03      # cú bổ giữa trời: máy áp vào là đầu hai người ra ngoài khung
        else:q['zoom']=max(q.get('zoom') or 0,.07 if nang else .03);q['kick']=max(q['kick'],44 if nang else 20)
        if nang:q.update(sfx='dam_nang',vol=1.15)             # một cú một tiếng: điểm nhấn kêu tiếng đấm nặng, không chồng thêm lớp nào
    for ten,u,add in(('phi_long',.62,-170),('phi_long',1.25,80),('bai_vi',1.94,30),('rong_nuot_ho',2.9,60),('kim_than',2.22,60),('kim_than',2.7,170),('kim_than',3.1,170),('kim_than',3.4,60),('kim_than',3.7,90),('ngu_cuoc',1.7,115),('do_lien_cuoc',.8,70),('dap_tay_len_troi',1.5,90),('dan_ban_phach',1.5,140),('la_han_lien_cuoc',.73,110),('la_han_lien_cuoc',1.8,60)):      # người ngửa hoặc văng xa: nới khung từ từ, sáu nấc lệch giờ thì máy không giật
        F['tall']['wide']+=[D(t0=round(N[ten]+u-.4+k,3),t1=round(N[ten]+u+.4-k,3),add=add/6) for k in(-.35,-.25,-.15,-.05,.05,.15)]
    for q in F['tall']['wide']:
        if q['add']==-90:q['add']=-60
        if abs(q['add']-15)<.01 and N['bai_vi']<q['t0']<N['quet_tra']:q['add']=2      # nới khung của bản cũ, giờ hai người gần hơn nên không cần
    W=F['tall']['wide'];W[:]=[q for i,q in enumerate(W) if q['add']!=37 or sum(v['add']==37 for v in W[:i])<2]      # rồng hổ: một nấc nới là đủ
    tu=N['quet_tra']-.1                                     # máy áp vào: lúc hai bên tụ khí, và lúc Xanh vận hổ tới cú KO
    W+=[D(t0=round(tu-.75+k,3),t1=round(tu+.25-k/2,3),add=-36) for k in(0,.05,.1,.15,.2,.25)]
    max(C,key=lambda q:q['t']).update(zoom=.17,ease=1.0)
    F['cues'].sort(key=lambda q:q['t'])
    from gon import gon,duoi_som;duoi_som(F,ai='a',lui=8);duoi_som(F,rieng=[(min(q['t'] for q in C if q['t']>N['lien_quyen']-.01),.1)],tru=[g['t0'] for g in F.get('grips',[])]);gon(F)
    khinh_cong(F,N['kim_than'])
    cho=next(q['t'] for q in C if q.get('part')=='elbowF');xa=min((q for q in F['a'] if 'x' in q),key=lambda q:abs(q['t']-cho))['x']      # bổ chỏ: hông Đỏ luôn ở phía sau lưng cú đánh, không lọt qua người Xanh
    L=[q for q in F['b'] if cho-.2<q['t']<cho+.55 and 'x' in q]
    for q,(x,y) in zip(L,[(106,418),(114,300),(130,214),(166,186),(184,146),(182,152),(184,136)]):q.update(x=round(xa+x,1),y=y)
    F['cues'].append(D(t=round(cho-.34,3),by='b',slow=[.1,.35]))      # quay chậm một hơi ở đỉnh cho mắt thấy rồng lao xuống cùng cú chỏ
    dat_tay(F,'b',cho-.2,cho+.56,[(cho-.17,[-20,-120],[80,-70]),(cho-.08,[-40,-100],[90,-40]),(cho,[26,-34],[-60,30])]+[(cho+x,[44,y],[-80,20]) for x,y in((.12,20),(.26,56),(.4,50),(.52,60))])
    dat_tay(F,'a',cho-.16,cho+.98,[(cho-.14,[70,-130],[30,-140]),(cho-.06,[12,-172],[66,-160]),(cho,[8,-168],[70,-154]),(cho+.1,[4,-146],[74,-134]),(cho+.3,[6,-154],[72,-142]),(cho+.48,[2,-140],[76,-130]),(cho+.62,[92,-160],[40,-172]),(cho+.76,[110,-140],[60,-160]),(cho+.95,[80,0],[20,30])])      # đỡ bằng hai tay bắt chéo trên đầu, oằn xuống rồi tống lên
    g=next(q['t'] for q in C if q['by']=='a')               # song quyền trả đòn của Xanh: hai nắm thu ở hông rồi tống thẳng cùng lúc
    u=N['bai_vi'];dat_tay(F,'a',u+.02,u+.41,[(u+.12,[-40,0],[60,-50]),(u+.2,[90,-20],[20,-20]),(u+.25,[186,-20],[-50,20]),(u+.36,[186,-18],[-56,24])]);u+=.5;dat_tay(F,'a',u+.48,u+.88,[(u+.5,[70,-50],[-120,-60]),(u+.54,[60,-40],[-40,-110]),(u+.59,[-30,30],[188,-50]),(u+.72,[-60,50],[188,-36]),(u+.84,[-70,50],[184,10])])      # hai đòn hụt của Xanh: tay duỗi hết rồi giữ hơn 0,1 giây, rút sớm là thành quơ tay (DC-122)
    u=N['ne_quyen'];M=[(u+NE[0]-.16,[-50,30],[70,-40])]       # sáu quyền hụt: tay tới trễ .1 giây nên mốc duỗi đặt sớm, giữ tới sau điểm chạm rồi mới đổi tay (DC-122)
    for i in range(5):
        d=[[188,-34],[188,-30],[182,66],[190,-34],[140,-128]][i];th=[-70,44];z=u+NE[i]
        M+=[(z-.1,*((d,th) if i%2==0 else (th,d))),(z+.06,*((d,th) if i%2==0 else (th,d)))]
    z=u+NE[5];M+=[(z-.2,[40,20],[-70,30]),(z-.11,[70,-40],[-30,-170]),(z-.05,[-60,20],[110,-60]),(z-.01,[-70,10],[104,150]),(z+.14,[-70,10],[104,156])]
    dat_tay(F,'a',u+NE[0]-.18,z+.2,M)
    xd=min((q for q in F['b'] if 'x' in q),key=lambda q:abs(q['t']-g))['x']
    for q in F['a']:                                        # đứng cách đúng một tầm tay: bộ canh kéo vào sát quá làm tay gập vọt lên đầu
        if 'x' in q and g-.09<q['t']<g+.45:q['x']=round(xd+(400 if q['t']<g-.03 else 320 if q['t']<g+.03 else 285),1)
    dat_tay(F,'a',g-.5,g+.3,[(g-.44,[-50,20],[-86,34]),(g-.12,[-60,24],[-96,38]),(g-.05,[60,0],[40,10]),(g,[168,-24],[154,8]),(g+.16,[164,-20],[150,10])])
    J['music'].update(vol=0,acts=[D(t=0,lvl=0)])            # người dùng bỏ nhạc nền: chỉ còn tiếng đòn và gió rừng tre (gio)
    g=next(q['t'] for q in C if q['t']>N['quet_tra'] and q['by']=='a')      # cú đấm hụt của Đỏ lúc vừa đáp: tay sau phải duỗi hết
    dat_tay(F,'b',g-.4,g-.06,[(g-.36,[60,-40],[-110,-10]),(g-.27,[20,-20],[186,-50]),(g-.1,[16,-24],[188,-46])])      # tay tới trễ chừng .1 giây nên mốc duỗi phải đặt sớm và giữ lâu
    F['tiengDam']=True;F['tiengVo']=True;F['tietChe']=True                    # tiengVo: bộ tiếng võ ghép ba lớp, mỗi loại đòn một tiếng (DC-128)
    nangs=sorted((q for q in C if q.get('power')=='heavy' or q.get('nang')),key=lambda q:q['t'])      # tiếng người, chỉ ở các cú lớn (DC-129): (thứ tự cú nặng, ai, tiếng, lệch giây, độ to)
    for i,ai,ten,dt,k in((0,'b','het_d1',-.1,.9),(2,'a','het_x1',-.1,.9),(3,'b','dau_d1',.04,.8),(4,'a','dau_x',.04,.9),(5,'a','het_x2',-.1,.9),(5,'b','dau_d2',.05,.8),(7,'b','het_d3',-.8,.8),(8,'a','het_x1',-.1,.8),(9,'a','het_x3',-.3,1.1)):F['cues'].append(D(t=round(nangs[i]['t']+dt,4),by=ai,sfx='v_'+ten,k=k))
    F['cues'].sort(key=lambda q:q['t'])
    F['phanCap']=True                                       # hiệu ứng chia hai bậc: đòn nhẹ nhỏ và tắt nhanh, đòn nặng mới có vòng lớn; tàn ảnh Đỏ màu đỏ viền ngọc (DC-127)
    for q in F['phep']:
        if q['loai']=='no' and not any(abs(q['t0']-x['t'])<.06 and (x['t'] in nhan or x.get('nang') or x.get('power')=='heavy') for x in C) and q['t0']<cuoi-.01:
            if not(q['by']=='a' and N['rong_nuot_ho']<q['t0']<N['kim_than']):q.update(k=min(q.get('k',1),.35),vong=False)
    F['tall']['wide']+=[D(t0=round(cuoi-.1+k,3),t1=round(cuoi+1.9-k,3),add=-14) for k in(0,.06,.12,.18,.24,.3)]      # sau cú KO máy nhả ra từ từ, không giật về cỡ rộng
    for i,q in enumerate(sorted((q for q in C if N['kim_than']<q['t']<cuoi and q.get('power')!='heavy'),key=lambda q:q['t'])):q['vol']=.8+.07*i      # chuỗi đấm kết to dần tới cú KO
    for c_ in F['cues']:
        if c_.get('sfx')=='slam' and any(abs(c_['t']-q['t'])<.04 for q in C):c_.pop('sfx')      # tiếng nện trùng giờ với cú chạm thì bỏ, tiếng rơi xuống sàn vẫn giữ
    max(C,key=lambda q:q['t']).update(sfx='dam_ko',vol=1.4)    # cú KO
    J['muc'].update(dai=[18,42]);J['duration']=round(J['duration']-.03,3)
    go=next(q['t'] for q in C if q.get('nang') and N['kim_than']<q['t']<cuoi);F['cues'].append(D(t=round(go-.22,3),by='a',slow=[.14,.4]));F['cues'].sort(key=lambda q:q['t'])      # đỉnh trời: chân giơ quá đầu, chậm một hơi rồi mới bổ
    nen_gio(J,N);F['cues'].append(D(t=.05,by='a',sfx='v_het_x2',k=1.0));F['cues'].sort(key=lambda q:q['t'])      # Xanh thét lao tới ngay giây đầu (DC-136)
    go=next(q['t'] for q in C if q.get('nang') and q['t']>cuoi*.8 and q['t']<max(x['t'] for x in C))
    hs=max((q for q in F['phep'] if q.get('that')),key=lambda q:q['t0']);hs['dap']=[[round(next(q['t'] for q in F['cues'] if q.get('land') and q['by']=='a' and q['t']>go)-hs['t0'],3),.35],[round(max(q['t'] for q in C)-hs['t0'],3),.7]]      # gối đè xuống và cú KO: đất vỡ thêm
if __name__=='__main__':dung(BO,__file__,sau)      # trần zoom 1,25: cao hơn nữa là lòi mép sân đá dưới đáy khung
