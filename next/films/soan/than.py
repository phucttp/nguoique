# Hàm dùng chung khi viết mốc cho thân người.
import math
k=dict
def quay(t,px,ph,r,l=0,cF=(30,200),cB=(0,200),f=1,H=200,**q):
    """Mốc cho thân đang lộn, viết theo chỗ hông thật trên màn hình (px, cao ph). cF, cB: bàn chân so với hông theo trục thân (trước, dưới)."""
    o=(60*math.sin(l)*f,-60*math.cos(l));a=r*f;c,s=math.cos(a),math.sin(a)
    x=px+o[0]*c-o[1]*s-o[0];h=ph-(o[0]*s+o[1]*c-o[1]);H=min(H,h)
    return k(t=t,x=round(x,1),y=round(h-H,1),H=round(H,1),l=l,r=round(r,3),fF=[cF[0],round(H-cF[1],1)],fB=[cB[0],round(H-cB[1],1)],**q)
def giu(keys):
    """Hướng mặt và góc lộn đứng yên cho tới mốc kế có ghi, không trôi dần. Đang giữa một cú lộn (mốc r kế dưới .3 giây) thì để góc chạy liền."""
    v={}
    for i,q in enumerate(keys):
        for m in ('f','r'):
            if m in q:v[m]=(q[m],q['t'])
            elif m in v:
                ke=next((p['t'] for p in keys[i:] if m in p),1e9)
                if m=='f' or ke-v[m][1]>.3:q[m]=v[m][0]
    return keys
