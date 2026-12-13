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
