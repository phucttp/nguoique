"""Đổi ảnh linh thú nhúng sẵn (phep_hinh.js, phep_rong.js) thành nét vẽ chì trắng ngà trên nền đêm, ghi ra js/render/phep_chi.js.
python -X utf8 tools/film/ve_chi.py [thư mục ghi ảnh xem thử]
Mỗi con hai bản nét lệch nhau chút, engine đổi qua lại 8 lần mỗi giây nên nét run như vẽ tay từng khung."""
import re,base64,sys,cv2,numpy as np
from pathlib import Path
J=Path(__file__).resolve().parents[2]/'js'/'render';O=["'use strict';","// Máy sinh từ tools/film/ve_chi.py, đừng sửa tay","const PHEP_CHI = {"]
def nhieu(h,w,o,hat):
    n=np.random.default_rng(hat).standard_normal((h,w)).astype(np.float32);n=cv2.GaussianBlur(n,(0,0),o);return n/n.std()
MAU={'ho':((255,176,66),(74,26,4)),'rong':((130,255,232),(3,40,56))}      # màu nét, màu thân (RGB): hổ cam lửa, rồng xanh ngọc
def chi(I,hat,k):
    h,w=I.shape[:2];P=24;I=cv2.copyMakeBorder(I,P,P,P,P,cv2.BORDER_CONSTANT,value=(0,0,0,0));h+=2*P;w+=2*P
    yy,xx=np.mgrid[:h,:w].astype(np.float32);I=cv2.remap(I,xx+nhieu(h,w,13,hat)*1.5,yy+nhieu(h,w,13,hat+50)*1.5,cv2.INTER_LINEAR)      # nét run tay
    m=I[...,3].astype(np.float32)/255;g=cv2.cvtColor(I[...,:3],cv2.COLOR_BGR2GRAY).astype(np.float32)/255;g=g*m+(1-m)*g[m>.5].mean()
    g=cv2.createCLAHE(2.5,(6,6)).apply((g*255).astype(np.uint8)).astype(np.float32)/255;g=cv2.bilateralFilter(g,7,.12,5)
    net=sum(np.clip((cv2.GaussianBlur(g,(0,0),a*1.8)-cv2.GaussianBlur(g,(0,0),a))*k,0,1) for a,k in((.8,13),(1.5,5)))                  # đường nét: chỗ tối hơn chung quanh
    c=((m>.45)*255).astype(np.uint8);vien=np.zeros((h,w),np.float32)
    for L in cv2.findContours(c,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]:
        if len(L)>40:
            L=L[:,0].astype(np.float32);L=np.stack([np.convolve(np.r_[L[-3:,j],L[:,j],L[:3,j]],np.ones(7)/7,'valid') for j in(0,1)],1);cv2.polylines(vien,[np.round(L*16).astype(np.int32)],True,1.,2,cv2.LINE_AA,4)
    vien*=np.clip(.55+.5*nhieu(h,w,16,hat+3),.2,1)         # lực tay lúc đậm lúc nhạt
    vien*=cv2.GaussianBlur(m,(0,0),9)**.6                            # viền ngoài, tô hai lượt lệch nhau
    M=np.float32([[1.006,0,-5],[0,1.006,-3]]);vien=np.maximum(vien,.5*cv2.warpAffine(vien,M,(w,h)))
    def gach(goc,buoc,ng):                                  # gạch bóng: chỗ càng tối càng nhiều lớp
        u=xx*np.cos(goc)+yy*np.sin(goc)+nhieu(h,w,9,hat+goc*7 if 0 else hat+int(goc*100)%97)*1.1;s=np.clip(1-np.abs((u%buoc)-buoc/2)/1.25,0,1);return s*np.clip((ng-g)*5,0,1)
    bong=np.maximum(gach(.85,6,.7)*.62,gach(-.55,7,.45)*.6)*m
    hat_=np.clip(.8+.3*nhieu(h,w,.8,hat+9),.35,1)          # hạt giấy: nét đứt lấm tấm
    a=np.clip(np.maximum(net*m,np.maximum(vien,bong))*hat_,0,1)
    than=m*.66*(1-a)                                         # thân phủ xám đêm mờ để con vật tách khỏi rừng tre
    A=a+than;mau=(np.array(MAU[k][0][::-1],np.float32)*a[...,None]+np.array(MAU[k][1][::-1],np.float32)*than[...,None])/np.maximum(A,1e-4)[...,None]
    return np.dstack([mau,A*255]).clip(0,255).astype(np.uint8)
XUONG=[(2,254),(60,244),(106,241),(150,300),(176,371),(226,393),(286,338),(346,296),(406,281),(436,236),(431,176),(451,116),(506,81),(576,91),(670,118)]      # sống rồng từ chót đuôi tới mũi
def duoi_thang(I,nua=130):
    """Duỗi rồng: đi dọc sống lưng, mỗi bước cắt một lát vuông góc rồi xếp lát cạnh nhau. Điểm nào thuộc đoạn thân khác thì bỏ, không thì chân bị in hai lần."""
    from scipy.interpolate import splprep,splev
    P=np.array(XUONG,float);tck,_=splprep(P.T,s=len(P)*60);u=np.linspace(0,1,3000);q=np.stack(splev(u,tck),1);L=np.r_[0,np.cumsum(np.hypot(*np.diff(q,axis=0).T))]
    n=int(L[-1]);q=np.stack([np.interp(np.arange(n),L,q[:,j]) for j in(0,1)],1);t=np.gradient(cv2.GaussianBlur(q.astype(np.float32),(1,85),sigmaX=.1,sigmaY=14),axis=0);t/=np.hypot(*t.T)[:,None];v=np.arange(-nua,nua,dtype=np.float32)
    X=(q[:,0][None]-t[:,1][None]*v[:,None]).astype(np.float32);Y=(q[:,1][None]+t[:,0][None]*v[:,None]).astype(np.float32);O=cv2.remap(I,X,Y,cv2.INTER_CUBIC)
    gan=np.stack([((X-q[i,0])**2+(Y-q[i,1])**2) for i in range(0,n,6)]).argmin(0)*6;lech=np.abs(gan-np.arange(n)[None]);O[...,3]=(O[...,3]*np.clip((90-lech)/20,0,1)).astype(np.uint8);print('rồng duỗi',O.shape);return O
for t,k in(('phep_hinh.js','ho'),('phep_rong.js','rong'),('phep_rong.js','rongdai')):
    d=re.search(k.replace('dai','')+r"['\"]?\]?\s*[:=]\s*['\"`]data:image/\w+;base64,([^'\"`]+)",(J/t).read_text('utf8'))[1];I=cv2.imdecode(np.frombuffer(base64.b64decode(d),np.uint8),cv2.IMREAD_UNCHANGED);o=[]
    if k=='rongdai':I=duoi_thang(I)
    for v in(1,2):
        Z=chi(I,v*11,k.replace('dai',''));b=cv2.imencode('.webp',Z,[cv2.IMWRITE_WEBP_QUALITY,72])[1].tobytes();o.append(base64.b64encode(b).decode());print(k,v,Z.shape,len(b))
        if len(sys.argv)>1:
            q=Z[...,3:]/255.;cv2.imwrite(f'{sys.argv[1]}/{k}_chi{v}.png',(Z[...,:3]*q+np.array([52,58,30])*(1-q)).astype(np.uint8))
    O.append(f"  {k}: ["+','.join(f"'data:image/webp;base64,{x}'" for x in o)+'],')
(J/'phep_chi.js').write_text('\n'.join(O+['};',''])
 ,'utf8')
