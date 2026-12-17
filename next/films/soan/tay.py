# Hai tay phối hợp: tay này thu về chính là lúc tay kia bung ra, hai vai đổi bên theo từng đòn (người dùng yêu cầu 17/12/2026).
#   lien_tay([(giờ chạm, x hông, tay 'F'|'B'|'FB', kiểu), ...]) → danh sách mốc. Kiểu: thang, cheo, moc (vào bụng), xoc (xốc cằm), song (song chưởng).
# Tay sau trễ 0,045 giây trong engine nên mốc hB luôn ghi sớm chừng đó. uyen.py thấy dang bắt đầu bằng 'lt_' thì không đụng vào tay.
D=dict
#        tay đánh lúc chạm | lúc nạp | hông, ngả thân, đầu, chân trước, chân sau
KIEU={
 'thang':D(toi=[176,-30],nap=[34,-34],H=204,l=.2, hd=-.08,fF=116,fB=-132),    # thẳng vào mặt, từ cằm
 'cheo': D(toi=[176,-34],nap=[22,-30],H=198,l=.36,hd=-.1, fF=124,fB=-150),    # tay sau đấm chéo, xoay hết vai
 'moc':  D(toi=[176,72], nap=[-40,92],H=174,l=.44,hd=-.12,fF=112,fB=-140),    # thụp xuống móc bụng, từ hông
 'xoc':  D(toi=[132,-104],nap=[10,104],H=218,l=.04,hd=-.1,fF=96, fB=-104),    # hai chân bật lên, xốc cằm từ dưới
 'song': D(toi=[172,-14],nap=[26,20],H=186,l=.3, hd=0,   fF=136,fB=-166),     # thu cả hai tay về ngực rồi đẩy
}
CAM=[44,-44]                                                                   # tay vừa đánh xong rút về cằm
def lien_tay(ds,vao=.15,lui=70,stt=0,f=1):
    K=[]
    def ghi(t,x=None,hF=None,hB=None,**q):
        if x is not None:K.append(D(t=round(t,3),x=round(x,1),y=0,**q,**({'hF':hF} if hF else {})))
        elif hF:K.append(D(t=round(t,3),hF=hF))
        if hB:K.append(D(t=round(t-.045,3),hB=hB))
    for i,(t,x,tay,kieu) in enumerate(ds):
        k=KIEU[kieu];tr=ds[i-1] if i else None;sau=ds[i+1] if i+1<len(ds) else None;ten=f'lt_{stt+i}'
        t0=t-vao if not tr else (tr[0]+t)/2;F=tay!='B';B=tay!='F'
        # nửa đường: tay sắp đánh đã nạp, tay kia đang thu; hông chìm, người dồn sang chân sau rồi mới lao
        ghi(t0,(x-lui*f if not tr else tr[1]+(x-tr[1])*.3),hF=k['nap'] if F else CAM,hB=k['nap'] if B else CAM,H=k['H']-(26 if kieu=='xoc' else 10),l=round(k['l']-.2,2),hd=0,f=f,fF=[k['fF']-20,0],fB=[k['fB']+16,0],dang=ten+'n',face='grit')
        nghi=KIEU[sau[3]]['nap'] if sau and kieu!='song' else CAM      # tay không đánh đã nằm sẵn chỗ nạp của đòn kế
        ghi(t,x,hF=k['toi'] if F else nghi,hB=k['toi'] if B else nghi,H=k['H'],l=k['l'],hd=k['hd'],f=f,fF=[k['fF'],0],fB=[k['fB'],0],dang=ten,face='shout')
        d=.04 if sau else .12;q=[round(k['toi'][0]+4),k['toi'][1]-(16 if kieu=='xoc' else 0)]                                  # ghìm rồi mới đổi tay
        ghi(t+d,hF=q if F else None,hB=q if B else None)
    K.sort(key=lambda q:q['t']);return K
