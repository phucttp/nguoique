# Bộ cú đá đứng cho kịch bản `flow`, theo bảng dáng người dùng gửi 13/12/2026.
#   da(kieu, t, x, huong=1, **them) → danh sách mốc. t là lúc chạm, x là chỗ đứng của hông lúc chạm.
# Cú nào cũng đủ năm nhịp: nén (gối sát ngực, 3 khung) → bung (2–3 khung) → hông đẩy tới, giữ → co gối về → hạ chân.
# Chân trụ ghim một chỗ và gần thẳng, hông đi tới trên chân trụ. Chân dài 256.
D=dict
#        độ cao bàn chân lúc chạm, ngả thân, hông cao
KIEU={
 'thap': D(cao=90, l=-.15,H=226),   # đá thấp vào ống chân
 'thang':D(cao=208,l=-.32,H=238),   # đạp thẳng vào bụng: dồn lực tới, thân chỉ ngả nhẹ
 'ngang':D(cao=262,l=-.62,H=240),   # đá ngang vào ngực
 'cao':  D(cao=345,l=-.92,H=242),   # đá cao vào đầu: phải ngả nhiều thì chân mới lên tới
}
NEN,NAP,GIU,THU=.11,.058,.045,.12     # giây trước và sau lúc chạm
DAY=72                               # quãng hông đẩy tới từ lúc nén tới lúc chạm
def da(kieu,t,x,huong=1,nen=NEN,**them):
    p=KIEU[kieu];H=p['H'];dy=p['cao']-H;ra=round((250**2-dy**2)**.5,1);goi=max(150,H-30)
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+huong*dx,1),y=0,**q)
    return [
     m(-nen,-DAY,H=H-10,l=.08,hd=.05,hF=[50,30],hB=[60,10],fF=[60,goi-30],fB=[4,0]),
     m(-NAP,-DAY*.55,H=H-2,l=-.05,hF=[40,40],hB=[40,10],fF=[74,goi],fB=[-DAY*.45+4,0]),
     m(0,0,H=H,l=p['l'],hd=.3,hF=[-30,20],hB=[-110,0],fF=[ra,p['cao']],fB=[-DAY+4,0],**them),
     m(GIU,26,H=H-2,l=p['l']*1.08,hd=.32,hF=[-40,24],hB=[-118,4],fF=[ra,p['cao']+4],fB=[-DAY-22,0]),
     m(THU,34,H=H-8,l=-.08,hd=.05,hF=[20,10],hB=[-40,0],fF=[72,goi],fB=[-DAY-28,0])]

# ---- Tay không, theo ảnh đá Taekwondo người dùng gửi 17/12/2026: thân ngả ngược, chân đá và thân thành một đường chéo dài, tay trước che cằm, tay kia vung xuống.
DEP={'bung':D(cao=246,l=-.52,H=244),'cao':D(cao=404,l=-.66,H=250),'ha':D(cao=100,l=-.2,H=236),'suon':D(cao=300,l=-.5,H=246),'mat':D(cao=372,l=-.62,H=249)}
def da_dep(kieu,t,x,**them):
    """Đá chân trước, đủ năm khâu: dồn trọng tâm, co gối sát bụng và chân trụ nhún, bung trong 2 khung cùng hông đẩy tới, giữ, thu gối rồi mới hạ chân. Tay cùng bên chân đá vung xuống ra sau, tay kia che cằm."""
    p=DEP[kieu];H=p['H'];dy=p['cao']-H;ra=round((252**2-dy**2)**.5,1);ten='da_'+kieu;CO=lambda h:[60,h-34]
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),dang=ten+str(dt),**q)
    return [
     m(-.28,-100,H=196,l=.24,hd=-.06,nhin=0,hF=[110,-44],hB=[-50,50],fF=[44,0],fB=[-76,0]),                      # dồn lên chân trụ
     m(-.17,-62,H=212,l=.02,hd=.05,nhin=1,hF=[96,-60],hB=[50,-30],fF=CO(212),fB=[-14,0],face='grit'),            # co gối sát bụng, chân trụ nhún thấp
     m(-.09,-40,H=218,l=p['l']*.45,nhin=1,hF=[84,-40],hB=[58,-36],fF=CO(226),fB=[-30,0]),
     m(-.045,-18,H=H-8,fF=[round(ra*.72),round(H+dy*.5)],fB=[-50,0]),
     m(-.02,-5,fF=[ra*.99,p['cao']-6],fB=[-42,0]),
     m(0,0,H=H,l=p['l'],hd=.16,nhin=1,hF=[-70,96],hB=[62,-34],fF=[ra,p['cao']],fB=[-44,0],face='shout',**them),    # hông đẩy tới, chân trụ duỗi
     m(.11,10,H=H,l=p['l']*1.12,hd=.2,nhin=1,hF=[-84,86],hB=[58,-38],fF=[ra*.98,p['cao']+10],fB=[-54,0]),
     m(.155,12,fF=[round(ra*.62),round(H+dy*.5)],fB=[-60,0]),                                                  # rút gót ngược đường vừa đá
     m(.2,14,H=H-16,l=p['l']*.5,hd=.08,nhin=1,hF=[20,40],hB=[60,-30],fF=CO(H-16),fB=[-80,0]),                    # thu gối
     m(.34,26,H=198,l=.16,hd=0,nhin=0,hF=[112,-24],hB=[46,16],fF=[86,0],fB=[-90,0])]
def da_sau(t,x,cao=238,nga=-.3,**them):
    """Chân sau bước xuyên lên đạp thẳng vào bụng. Chân trước làm trụ. Tay sau vung về sau, tay trước che cằm. Chạm bằng footB."""
    H=244;dy=cao-H;ra=round((252**2-dy**2)**.5,1);CO=lambda h:[62,h-40];tru=-30
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),dang='da_sau'+str(dt),f=1,**q)
    return [
     m(-.24,-96,H=196,l=.26,hd=-.06,hF=[104,-40],hB=[20,-20],fF=[tru+96,0],fB=[-96,0]),
     m(-.14,-56,H=214,l=.06,hd=.04,hF=[84,-50],hB=[60,-10],fF=[tru+56,0],fB=CO(214),face='grit'),
     m(-.08,-30,H=224,l=-.12,hF=[74,-50],hB=[20,30],fF=[tru+30,0],fB=CO(232)),
     m(-.04,-12,fF=[tru+12,0],fB=[96,round(H-14)]),
     m(0,0,H=H,l=nga,hd=.14,hF=[60,-42],hB=[-96,76],fF=[tru,0],fB=[ra,cao],face='shout',**them),
     m(.1,12,H=H,l=nga-.06,hd=.18,hF=[56,-44],hB=[-108,66],fF=[tru-12,0],fB=[ra*.98,cao+6]),
     m(.15,14,fF=[tru-14,0],fB=[round(ra*.6),round(H+dy*.5)]),
     m(.2,14,H=H-16,l=-.1,hd=.06,hF=[80,-36],hB=[0,20],fF=[tru-14,0],fB=CO(H-16)),
     m(.34,0,H=196,l=.18,hd=0,hF=[108,-28],hB=[46,10],fF=[60,0],fB=[-100,0])]
# Hai cú đá quay lưng (Gemini soi 17/12/2026): chân trụ ghim một chỗ, mắt khóa vào đối thủ suốt cú, gối nhấc CAO HƠN hông rồi mới bung, cẳng chân gập xuống, thu chân cũng phải qua dáng co gối đó.
# Lúc quay lưng f=-1 nên phía đối thủ là số âm. CO(H) là bàn chân lúc co: dưới gối, gần hông.
def _quay(ten,t,x,H,cao,nga,tru,**them):
    """Xoay lưng, co gối cao, đạp thẳng gót, giữ dáng, thu gối, quay về. Chạm bằng footB."""
    dy=cao-H;ra=round((252**2-dy**2)**.5,1);CO=lambda h:[-52,h-42]
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),dang=ten+str(dt),**q)
    def g(dx,f): return [round((tru-dx)/f),0]                        # bàn chân trụ luôn ở đúng một chỗ trên sàn
    return [
     m(-.44,-118,f=1,H=178,l=.26,hd=-.08,nhin=0,duoi=0,goi=0,hF=[-30,30],hB=[-122,-16],fF=g(-118,1),fB=[-88,0],face='grit'),      # vặn ngược, hai tay quấn về sau
     m(-.32,-40,f=.95,H=204,l=.1,nhin=1,goi=0,hF=[112,-40],hB=[-60,-30],fF=g(-40,.95),fB=[-84,0]),                                 # tay quất trước, hông theo, trọng tâm dồn lên chân trụ
     m(-.23,-22,f=-.95,H=216,l=.08,hd=-.05,nhin=1,duoi=.4,goi=.5,hF=[84,-6],hB=[30,36],fF=g(-22,-.95),fB=[12,70]),                  # đã quay lưng, tay khép sát ngực cho quay nhanh
     m(-.14,-12,f=-1,H=230,l=.44,hd=-.14,nhin=1,duoi=.8,goi=1,hF=[70,-18],hB=[-18,60],fF=g(-12,-1),fB=CO(230),face='grit'),         # ngoái nhìn qua vai, gối cao hơn hông
     m(-.085,-6,f=-1,H=240,l=nga*.74,hd=-.2,nhin=1,duoi=1,goi=1,hF=[66,-22],hB=[-132,74],fF=g(-6,-1),fB=[-84,240-14]),
     m(-.045,-3,fF=g(-3,-1),fB=[round(-ra*.74),round(H+dy*.56)],hB=[-150,62]),
     m(-.02,-1,fF=g(-1,-1),fB=[-ra*.99,cao-8]),
     m(0,0,f=-1,H=H,l=nga,hd=-.3,nhin=1,duoi=1,goi=1,hF=[64,-26],hB=[-150,60],fF=g(0,-1),fB=[-ra,cao],face='shout',**them),          # tay trên che cằm, tay cùng bên duỗi dọc theo chân đá để giữ thăng bằng
     m(.13,4,f=-1,H=H,l=nga+.06,hd=-.32,nhin=1,duoi=1,goi=1,hF=[70,-30],hB=[-156,52],fF=g(4,-1),fB=[-ra*.99,cao+8]),                # giữ dáng, vượt đà
     m(.175,5,fF=g(5,-1),fB=[round(-ra*.62),round(H+dy*.5)]),                                                                # rút gót ngược đúng đường vừa đạp, gối vẫn cao
     m(.225,6,f=-1,H=H-14,l=nga*.6,hd=-.16,nhin=1,duoi=.7,goi=1,hF=[74,-16],hB=[-30,70],fF=g(6,-1),fB=CO(H-14)),                      # thu gối về đúng dáng co
     m(.33,20,f=.9,H=200,l=.08,hd=0,nhin=1,duoi=0,goi=0,hF=[70,0],hB=[36,30],fF=[40,0],fB=[-50,30])]
def da_y(t,x,cao=424,**them):
    """Đá chữ Y: chân trụ là thân chữ Y, thân ngả và chân đá là hai nhánh, đều chừng 45 độ."""
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),dang='da_y'+str(dt),**q)
    return _quay('da_y',t,x,254,cao,.84,-50,**them)+[m(.44,32,f=1,H=174,l=.28,nhin=0,hF=[134,-14],hB=[-40,40],fF=[104,0],fB=[-100,0])]
def da_xoay(t,x,cao=352,**them):
    """Đá xoay 180 độ: thân đổ gần ngang, từ đầu tới gót chân đá là một đường dài, rồi xoay nốt về thế thủ."""
    def m(dt,dx,**q): return D(t=round(t+dt,3),x=round(x+dx,1),dang='da_xoay'+str(dt),**q)
    return _quay('da_xoay',t,x,251,cao,.94,-40,**them)+[
     m(.44,50,f=1,H=160,l=.36,nhin=0,hF=[146,10],hB=[-96,20],fF=[122,0],fB=[-110,0]),                    # nhún sâu hút lực
     m(.64,46,f=1,H=200,l=.1,hF=[118,-40],hB=[50,20],fF=[96,0],fB=[-96,0])]
