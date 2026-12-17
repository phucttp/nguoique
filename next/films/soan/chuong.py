# Kho chưởng của Cái Bang (bàn tay mở), theo ảnh anh/CaiBang_TayKhong người dùng duyệt 17/12/2026. Tay nắm đấm nằm ở tay.py, cước ở da.py và cuoc.py.
# Cú nào cũng đủ chuỗi lực: ngồi lên chân sau và nạp tay → hông lao trước, tay còn ở sau → bung hết tay đúng lúc chạm → ghìm → thu. Hai tay luôn cùng có việc.
# Tay sau trễ 0,045 giây trong engine nên mốc hB luôn ghi sớm chừng đó. dang bắt đầu bằng 'lt_' hay 'dc_' thì uyen.py không đụng vào tay.
D=dict;TRE=.045
SOM=.03      # tay duỗi hết trước giờ chạm chừng này; đúng giờ mới duỗi thì lúc chạm tay còn co, khâu tự canh đẩy cả người sát vào nhau (DC-78)
def _tach(L):
    """Tách hB ra mốc riêng sớm hơn cho đúng giờ."""
    K=[]
    for q in L:
        b=q.pop('hB',None);som=SOM if q.get('face')=='shout' else 0;K.append(q)      # khung chạm là khung 'shout'
        if som and 'hF' in q:K.append(D(t=round(q['t']-som,3),hF=q.pop('hF')))
        if b:K.append(D(t=round(q['t']-TRE-som,3),hB=b))
    return sorted(K,key=lambda q:q['t'])
DON={   # tới: hai tay lúc chạm; nap: hai tay lúc nén; y độ cao tay tính từ vai, dương là thấp hơn vai
 'gat_suon':D(hF=[118,-86],hB=[176,22],napF=[40,-20],napB=[-70,86],H=186,l=.32,hd=-.12,fF=124,fB=-150),    # tay trước gạt lên, tay sau vỗ sườn
 'day':     D(hF=[-58,92], hB=[178,8], napF=[128,-34],napB=[-84,70],H=180,l=.42,hd=-.1,fF=146,fB=-186),   # tay trước dứ rồi giật về hông, tay sau đẩy thẳng hết người
 'song':    D(hF=[174,-8], hB=[172,26],napF=[20,64], napB=[-10,76],H=178,l=.42,hd=-.08,fF=140,fB=-176),    # song chưởng
 'an_F':    D(hF=[178,10], hB=[34,20], napF=[-20,40],napB=[60,-30],H=172,l=.36,hd=-.1,fF=124,fB=-156),    # ấn bụng tay trước
 'an_B':    D(hF=[40,-34], hB=[178,12],napF=[110,50],napB=[-50,70],H=168,l=.42,hd=-.12,fF=128,fB=-166),    # nối tay sau vào hông
 'hat':     D(hF=[160,-58],hB=[166,-40],napF=[70,128],napB=[44,132],H=214,l=.14,hd=.12,fF=92,fB=-116,ket=D(H=236,l=.1,hF=[104,-146],hB=[118,-134],fF=[84,0],fB=[-112,0])),   # hai chưởng hất từ đất lên cằm
 'nhu':     D(hF=[160,-112],hB=[-70,84],napF=[70,-50],napB=[-50,70],H=200,l=.2, hd=-.04,fF=112,fB=-130),    # phẩy mặt nhử, tay kia giấu sau hông
 'thoc':    D(hF=[150,-66],hB=[179,8],napF=[120,-70],napB=[-70,84],H=146,l=.5,hd=-.2,fF=140,fB=-186),   # hụp thấp thọc bụng, tay kia giữ cổ tay
 'vot_len': D(hF=[-70,80], hB=[174,-26],napF=[60,30],napB=[-40,120],H=204,l=.26,hd=0,   fF=110,fB=-140),    # chưởng giấu đánh vọt từ dưới lên
}
def chuong(t,x,kieu,vao=.17,lui=70,giu=.1,thu=True,noi=False,stt=0,ghim=0,**them):
    """t: giờ chạm, x: hông lúc chạm. lui: quãng hông lao tới. noi: cú nối liền cú trước, bỏ khâu nén sâu. ghim: giữ tay duỗi tới giây này sau chạm (đòn kết phải có, không thì tay trôi về thế sau ngay)."""
    p=DON[kieu];ten=f'lt_c{kieu}{stt}';lo=lambda a,b,k:[round(a[i]+(b[i]-a[i])*k) for i in (0,1)]
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=0,f=1,dang=ten+str(dt),**q)
    thap=40 if kieu in('hat','vot_len') else 0;K=[]
    if not noi:K.append(m(-vao,-lui,H=(138 if thap else p['H']+8),l=round(p['l']-.42 if not thap else .5,2),hd=.06,hF=p['napF'],hB=p['napB'],fF=[p['fF']-54,0],fB=[p['fB']+50,0],face='grit'))
    K+=[m(-.055,-lui*(.36 if not noi else .5),H=(166 if thap else p['H']-4),l=round(p['l']*.62 if not thap else .3,2),hF=lo(p['napF'],p['hF'],.34),hB=lo(p['napB'],p['hB'],.34),fF=[p['fF']-14,0],fB=[p['fB']+22,0]),
        m(0,0,H=p['H'],l=p['l'],hd=p['hd'],hF=p['hF'],hB=p['hB'],fF=[p['fF'],0],fB=[p['fB'],0],face='shout',**them),
        m(giu,9,H=p['H']-5,l=round(p['l']+.05,2),hd=p['hd'],hF=lo(p['napF'],p['hF'],1.02),hB=lo(p['napB'],p['hB'],1.02),fF=[p['fF']-8,0],fB=[p['fB']-8,0])]
    if ghim:
        k=p.get('ket',{});K.append(m(ghim,16,**{**D(H=p['H']-10,l=round(p['l']+.08,2),hd=p['hd'],hF=p['hF'],hB=p['hB'],fF=[p['fF']-4,0],fB=[p['fB']-12,0]),**k}))
    if thu:K.append(m(giu+.16,-4,H=194,l=.14,hd=0,hF=[112,-34],hB=[54,10],fF=[96,0],fB=[-104,0]))
    return _tach(K)
def thuc_goi(t,x,**them):
    """Đứng đất, hai tay ghì vai kéo xuống, gối sau thúc lên bụng. Chạm bằng kneeB."""
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=0,f=1,dang='dc_thuc'+str(dt),**q)
    return _tach([m(-.24,-112,H=198,l=.24,hd=-.1,hF=[150,-40],hB=[120,-34],fF=[70,0],fB=[-110,0],face='grit'),
     m(-.1,-58,H=210,l=-.02,hF=[148,-28],hB=[138,-22],fF=[26,0],fB=[-96,60]),
     m(0,0,H=238,l=-.28,hd=-.2,hF=[150,20],hB=[140,28],fF=[0,0],fB=[84,118],face='shout',**them),
     m(.09,4,H=236,l=-.32,hd=-.2,hF=[146,32],hB=[134,40],fF=[-4,0],fB=[80,124]),
     m(.26,-26,H=200,l=.1,hd=0,hF=[116,-24],hB=[50,14],fF=[70,0],fB=[-90,0])])
def song_khong(t,x,y,hai=.15,**them):
    """Trên không vỗ hai chưởng liền: tay trước rồi tay sau, hai chân co tách. Chạm bằng handF ở t, handB ở t+hai."""
    def m(dt,dx,cy,**q): return D(t=round(t+dt,3),x=round(x+dx,1),y=round(y*cy,1),H=200,f=1,dang='dc_sk'+str(dt),**q)
    return _tach([m(-.13,-84,.55,l=.12,hd=0,hF=[-30,-50],hB=[60,-60],fF=[70,120],fB=[-80,50],face='grit'),
     m(0,0,1,l=.34,hd=-.1,hF=[160,74],hB=[-60,-40],fF=[78,104],fB=[-96,70],face='shout',**them),
     m(hai,34,.86,l=.5,hd=-.14,hF=[-40,60],hB=[158,78],fF=[70,96],fB=[-110,84],face='shout'),
     m(hai+.08,40,.6,l=.4,hF=[10,40],hB=[150,84],fF=[70,60],fB=[-90,50])])
