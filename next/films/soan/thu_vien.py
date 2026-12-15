# Thư viện động tác hai người cho kịch bản `flow`. Mỗi chiêu là một khúc cắt từ phim đã làm, gồm đủ mốc của cả hai, điểm chạm, tay bám, tiếng động.
#   python -X utf8 films/soan/thu_vien.py                      → liệt kê
#   python -X utf8 films/soan/thu_vien.py quat_vai thu.json    → phim thử một chiêu
# Dùng trong kịch bản:
#   from thu_vien import chieu,ghep
#   flow=ghep(chieu('lon_qua_dau',0,200), chieu('quat_vai',1.6,150,guong=True))
# x là chỗ đứng của Xanh lúc bắt đầu chiêu. guong=True lật trái phải. Vũ khí không đổi chủ: Xanh (a) cầm côn, Đỏ (b) cầm dao.
# Hai chiêu nối nhau nên chừa .1 đến .25 giây để thân đi từ dáng cuối chiêu trước sang dáng đầu chiêu sau. Xem dáng và khoảng cách đầu cuối bằng mo_ta(ten).
import json,sys,os
N=6.283;GOC=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
P0,P1,PH='pha_cu_ly_0','pha_cu_ly_1','chieu_phai'
P2,P3,LEO='pha_cu_ly_2','pha_cu_ly_3','thu_leo_nguoi'
#  tên: (phim, từ giây, tới giây, ai đánh, mô tả)
CHIEU={
 'lon_qua_dau':     (P3,.14,1.12,'b','Xanh quét côn thấp, Đỏ lộn nhào qua đầu rồi đáp sau lưng'),
 'da_kheo_chan':    (P3,1.12,1.54,'b','Đỏ đá kheo chân từ sau lưng, Xanh quỵ gối'),
 'quy_goi_do_dam':  (P3,1.47,1.86,'a','Xanh đang quỵ, xoay trên gối dựng côn chặn mũi đâm'),
 'khoa_dao_qua_dau':(P3,1.80,2.38,'b','Xanh bổ côn, Đỏ giơ dao hai tay khóa lại trên đầu rồi lún người'),
 'xoay_da_ngang':   (P3,2.34,3.10,'b','Đỏ xoay trọn vòng, đá ngang vào ngực, Xanh gập người trượt lùi'),
 'quat_vai':        (P3,3.06,4.48,'b','Xanh đâm côn, Đỏ chui dưới, chụp cổ tay, quay lưng quật qua vai xuống sàn'),
 'cam_dao_lan_thoat':(P3,4.36,5.06,'b','Đỏ chồm tới cắm dao xuống người đang nằm, Xanh lăn thoát'),
 'nhay_bo_dung_con':(P3,4.96,5.60,'b','Đỏ nhảy bổ từ trên xuống, Xanh dựng côn đỡ rồi lún người'),
 'choc_bung':       (P3,5.58,5.88,'a','Xanh chọc thẳng đầu côn vào bụng, Đỏ gập người bật lùi'),
 'chong_con_da':    (P3,5.88,6.44,'a','Xanh chống côn xuống sàn, đu cả người đá vào ngực'),
 'xoay_quet_nga':   (P3,6.50,7.08,'a','Xanh xoay trọn người, hạ thấp quét chân, Đỏ ngã ngửa'),
 'bo_con_lan_thoat':(P3,7.02,7.84,'a','Xanh giơ côn bổ xuống người đang nằm, Đỏ lộn ngược thoát sát nút'),
 'dap_tu_duoi_dat': (P2,2.05,3.60,'a','Xanh ngã ngửa, Đỏ chồm tới, Xanh đạp hai chân hất Đỏ bay qua'),
 'dap_bay':         (P2,4.20,5.30,'a','Xanh chạy đà đạp bay chặn cú vồ trên không, mượn ngực Đỏ lộn ra xa'),
 'am_khi':          (P2,5.20,6.28,'b','Đỏ giả đau, rút phi đao phóng hai lưỡi, Xanh gạt lưỡi đầu, dính lưỡi sau vào gối'),
 'da_xoay_khong':   (P2,8.55,9.10,'b','Đỏ dậm một chân xoay vòng trên không đá vào côn'),
 'choc_quet_hat':   (P2,9.10,10.35,'a','Xanh chọc bụng, móc chân, hất Đỏ bay lên cao: ba đòn liền'),
 'leo_cuoi_vai':    (LEO,.40,3.05,'b','Đỏ đạp gối Xanh vọt lên, khóa côn, cưỡi vai, bổ dao rồi đạp bật ra'),
 # chiêu riêng của hai phái
 'tu_doc':          (P0,3.50,5.12,'b','TINH TÚC. Đỏ từ thế quỳ kéo đao, vuốt độc dọc lưỡi, hai nhát chém gió, hạ thế rắn'),
 'lap_chuong':      (P0,3.20,3.95,'a','THIẾU LÂM. Vi Đà lập chưởng: côn dựng, chưởng trái trước ngực'),
 'dong_con':        (P0,3.55,4.60,'a','THIẾU LÂM. Dộng côn xuống sàn, kim quang tỏa ra'),
 'lien_chau_ho_the':(PH,0.0,1.63,'b','TINH TÚC liên châu ba phi đao, THIẾU LÂM xoay côn hộ thể gạt hết'),
 'kim_chung_trao':  (PH,1.77,3.3,'a','THIẾU LÂM. Cắm côn vận Kim Chung Tráo, chuông khí bật văng cú nhảy bổ'),
 'su_tu_hong':      (PH,2.93,4.25,'a','THIẾU LÂM. Hít sâu rồi Sư Tử Hống, sóng âm đẩy Đỏ ôm tai cày lùi'),
 'xuyen_tam_lien_con':(PH,4.33,6.04,'a','THIẾU LÂM. Đâm ba mũi côn, mũi cuối hất Đỏ bay lên'),
 'hoa_cong':        (PH,6.04,8.33,'b','TINH TÚC. Chui dưới côn, áp chưởng hút công lực, Xanh quỵ dần rồi bị tống ra'),
 # thức 8 Thiếu Lâm, Thái Sơn Áp Đỉnh
 'tam_con_ap_dinh': ('tl_phuc_ma_8',.40,2.60,'a','THIẾU LÂM. Bổ ba côn ba kiểu, Đỏ đỡ lùi dần rồi vỡ thế'),
 'chan_dia':        ('tl_phuc_ma_8',2.50,3.50,'a','THIẾU LÂM. Nện côn nứt sàn, hất Đỏ nảy lên'),
 'thai_son_giang':  ('tl_phuc_ma_8',3.10,4.95,'a','THIẾU LÂM. Nhảy cao giáng cả người, ép Đỏ sập lưng xuống sàn'),
 # thức 9 Thiếu Lâm, Tiềm Long Xuất Uyên
 'tiem_long_thang': ('tl_phuc_ma_9',0,1.30,'a','THIẾU LÂM. Nằm rạp né nhát chém cao, luồn tới, hất Đỏ lên trời'),
 'lien_con_truy_kich': ('tl_phuc_ma_9',1.02,2.04,'a','THIẾU LÂM. Hất Đỏ bổng rồi bồi hai côn giữ trên không'),
 'khong_trung_quat': ('tl_phuc_ma_9',2.04,3.62,'a','THIẾU LÂM. Bật theo, vượt lên trên, quật Đỏ rơi sấp xuống sàn'),
 # từ giây 0–10
 'chui_con_dam_bung':(P1,1.10,2.14,'b','Đỏ chui dưới cú đâm, đâm bụng; Xanh dựng côn che rồi hất đuôi côn đẩy ra'),
 'quat_quet_nhay_bo':(P1,2.08,3.12,'a','Xanh quật đầu rồi quét chân; Đỏ hụp, nhảy tránh và bổ dao trên đường rơi'),
 'dam_co_cat_dui':  (P1,3.10,4.10,'b','Đỏ đâm cổ làm mồi rồi cắt đùi; Xanh tống thân côn vào ngực'),
 'chup_con_giang':  (P1,5.20,7.02,'b','Đỏ chụp côn, hai bên giằng; Xanh xốc cả người Đỏ quăng qua đầu'),
 'gat_con_dam_mat': (P1,7.60,8.50,'b','Đỏ gạt mũi côn, trượt theo thân côn vào đấm mặt'),
}
# Kho theo bang phái: mỗi thức là mười khung, khung nào có `chieu` thì dựng được ngay.
def kho(): return json.load(open(os.path.join(GOC,'soan','kho_bang_phai.json'),encoding='utf8'))
def thuc(ma): return next(t for t in kho()['thuc'] if t['ma']==ma)
DAY=['x','y','H','l','hd','w','f','r','hF','hB','fF','fB']
def phim(ten): return json.load(open(os.path.join(GOC,ten+'.json'),encoding='utf8'))
def tai(keys,t):
    """Đủ dáng ở giờ t, nội suy giữa hai mốc."""
    q=dict(t=t)
    for m in DAY:
        L=[k for k in keys if m in k]
        if not L:continue
        a=[k for k in L if k['t']<=t];b=[k for k in L if k['t']>t]
        if not a or not b:q[m]=(a or b)[-1 if a else 0][m];continue
        a,b=a[-1],b[0];u=(t-a['t'])/(b['t']-a['t']);tr=lambda p,s:round(p+(s-p)*u,3)
        q[m]=[tr(p,s) for p,s in zip(a[m],b[m])] if isinstance(a[m],list) else tr(a[m],b[m])
    L=[k['face'] for k in keys if 'face' in k and k['t']<=t]
    if L:q['face']=L[-1]
    return q
def chieu(ten,t=0,x=0,guong=False):
    tep,t0,t1,_,_=CHIEU[ten];F=phim(tep)['flow'];d=-1 if guong else 1;gx=tai(F['a'],t0)['x']
    def doi(q,nguoi=False):
        q={m:round(v-t0+t,3) if m in('t','t0','t1','draw','hit') else v for m,v in q.items()}
        if 'x' in q:q['x']=round(x+d*(q['x']-gx),1)
        if nguoi and 'f' in q:q['f']*=d
        if guong and 'ang' in q:q['ang']=round(3.1416-q['ang'],3)
        return q
    ra={}
    for n in 'ab':
        K=[tai(F[n],t0)]+[q for q in F[n] if t0+.004<q['t']<t1-.004]+[tai(F[n],t1)]
        vong=round(K[0].get('r',0)/N)*N            # bỏ các vòng lộn đã tích từ trước
        ra[n]=[doi(dict(q,r=round(q['r']-vong,3)) if 'r' in q else q,True) for q in K]
    for m in ('contacts','cues','throws','plants','grips','rides','free','drain'):
        L=[]
        for q in F.get(m,[]):
            a,b=q.get('t',q.get('t0')),q.get('hit',q.get('t1',q.get('t')))
            if m in('free','grips') and 't0' in q and a<t1 and b>t0:L.append(doi(dict(q,t0=max(a,t0-.2) if a<t0 else a,t1=min(b,t1+.2))));continue
            if a>=t0-.001 and b<=t1+.001:L.append(doi(q))
        ra[m]=L
    return ra
def ghep(*cac):
    """Nối các chiêu thành một `flow`. Vòng xoay của vũ khí và thân được cộng cho liền với chiêu trước."""
    ra={}
    for c in cac:
        for n in 'ab':
            L=ra.setdefault(n,[]);K=[dict(q) for q in c[n]]
            if L:
                if K[0]['t']<=L[-1]['t']:raise ValueError(f"chiêu sau bắt đầu ở {K[0]['t']} giây, chiêu trước tới {L[-1]['t']} giây mới xong")
                for m in ('w','r'):
                    v=round((next(q[m] for q in reversed(L) if m in q)-K[0][m])/N)*N
                    for q in K:
                        if m in q:q[m]=round(q[m]+v,3)
            L+=K
        for m,v in c.items():
            if m not in 'ab':ra.setdefault(m,[]).extend(v)
    return {m:v for m,v in ra.items() if v}
def mo_ta(ten):
    c=chieu(ten);o=[]
    for i,n in ((0,'đầu'),(-1,'cuối')):
        a,b=c['a'][i],c['b'][i];o.append(f"{n}: Đỏ ở {b['x']-a['x']:+.0f} so với Xanh, Xanh nhìn {'phải' if a['f']>0 else 'trái'}, Đỏ nhìn {'phải' if b['f']>0 else 'trái'}")
    return '; '.join(o)
def phim_thu(flow,dai,ten=P3):
    P=phim(ten);F={m:P['flow'][m] for m in('tall','softSpine','feel','footSpeed','bulk')};F['sect']=dict(a='thieulam',b='tinhtuc');F.update(flow)
    P.update(flow=F,duration=round(dai,3))
    for a in P['actors']:a['x']=flow[a['id']][0]['x']
    return P
if __name__=='__main__':
    if sys.argv[1:2]==['--kho']:
        for t in kho()['thuc']:
            print(f"\n{t['ma']}  {t['ten']}")
            for i,q in enumerate(t['khung'],1):print(f"  {i:02} {q['ten']:28} {q['chieu'] or '— chưa dựng'}")
    elif len(sys.argv)<3:
        for n,(p,a,b,ai,m) in CHIEU.items():print(f"{n:18} {b-a:.2f}s {'Xanh' if ai=='a' else 'Đỏ  '} {m}\n{'':18} {mo_ta(n)}")
    else:
        c=ghep(chieu(sys.argv[1],.0,0,guong='--guong' in sys.argv));json.dump(phim_thu(c,c['a'][-1]['t']+.2),open(sys.argv[2],'w',encoding='utf8'),ensure_ascii=False,indent=1)
