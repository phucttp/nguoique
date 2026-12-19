"""Soi lỗi cũ ngay trên tệp phim, không mở trình duyệt, chưa tới một giây. Mỗi mục là một lỗi người dùng từng báo, mã ở docs/memory/NHAT_KY_LOI.md.
python -X utf8 tools/film/soi_json.py films/dai_chien_60.json      (mã thoát 1 nếu có lỗi)"""
import sys,json,math,re
from pathlib import Path
def soi(d):
    f=d['flow'];C=sorted(f.get('contacts',[]),key=lambda q:q['t']);U=f.get('cues',[]);M=(d.get('music') or {}).get('moc') or {};R=[]
    def luat(ma,ten,loi):R.append((ma,ten,loi))
    cuoi=C[-1]['t'] if C else 0
    def tai(n,m,t):
        P=[q for q in f[n] if m in q];a=[q for q in P if q['t']<=t];b=[q for q in P if q['t']>t]
        if not a or not b:return (a[-1] if a else b[0])[m] if P else 0
        p,q=a[-1],b[0];return p[m]+(q[m]-p[m])*(t-p['t'])/max(1e-6,q['t']-p['t'])
    muc=lambda t:([l for g,l in M.get('lvl',[]) if g<=t] or [None])[-1]
    if M:
        luat('DC-62','nhạc nghỉ lúc vận kình',[f"{q['t']:.2f}s nhạc mức {muc(q['t'])}" for q in f.get('danh',[]) if muc(q['t'])!=0])
        S=[q['t'] for q in U if q.get('sfx')=='slam' and q['t']>=cuoi-.05]
        luat('DC-62','nhạc kết đúng cú giáng cuối',[f"nhạc kết {M['chot']:.2f}s, cú giáng {S[0]:.2f}s"] if S and 'chot' in M and abs(S[0]-M['chot'])>.06 else [])
    het=max(q['t'] for n in 'ab' for q in f[n]);GIU=d.get('muc',{}).get('giu',1.2);luat('DC-62',f'giữ dáng kết ít nhất {GIU:g} giây',[] if d['duration']-het>=GIU-.01 else [f"chỉ {d['duration']-het:.2f} giây"])
    luat('DC-52','không chớp trắng',[f"{q['t']:.2f}s" for q in U if q.get('white')])
    luat('DC-62','nhát lưới đao có tiếng vung',[f"{q['t']:.2f}s" for q in U if q.get('fx')=='luoi' and not any(p.get('sfx')=='slash' and 0<=q['t']-p['t']<.12 for p in U)])
    so=lambda v:isinstance(v,(int,float)) and not isinstance(v,bool) and math.isfinite(v)
    luat('DC-34','số liệu đủ và không hỏng',[f"mốc {n} {q.get('t')}: {m}" for n in 'ab' for q in f[n] for m in('t','x','y','H','l','w','r') if m in q and not so(q[m])]+[f"chạm {q['t']:.2f}s thiếu s" for q in C if not q.get('part') and not so(q.get('s'))])
    luat('TC-20','điểm chạm rơi đúng khung 1/60 giây',[f"{q['t']}s" for q in C if abs(q['t']*60-round(q['t']*60))>.02])
    an=lambda n,a,b:any(q['by']==n and q['t0']-.06<=a and b<=q['t1']+.06 for q in f.get('an',[]));L=[]
    for n in 'ab':
        P=[q for q in f[n] if 'x' in q]
        L+=[f"{n} {p['t']:.2f}–{q['t']:.2f}s đi {q['x']-p['x']:+.0f} px" for p,q in zip(P,P[1:]) if q['t']>p['t'] and abs(q['x']-p['x'])/(q['t']-p['t'])>3000 and not an(n,p['t'],q['t'])]
    luat('DC-01','không dịch chuyển tức thời',L)
    if 'b' in (f.get('motdao') or []):luat('DC-52','Đỏ không chém bằng tay trái',[f"{q['t']:.2f}s" for q in C if q['by']=='b' and q.get('hand')=='B' and not q.get('part')])
    L=[];dau=None;t=0                                                    # đứng không: cả hai gần như không đi, không chạm, không hiệu ứng
    while t<cuoi:
        yen=all(abs(tai(n,'x',t+.1)-tai(n,'x',t))<6 and abs(tai(n,'y',t+.1)-tai(n,'y',t))<6 for n in 'ab') and not any(abs(q['t']-t)<.2 for q in C) and not any(abs(q['t']-t)<.1 for q in U) and not any(abs(q['t']-t)<.8 for q in f.get('danh',[]))
        if yen and dau is None:dau=t
        if not yen and dau is not None:
            if t-dau>.6:L.append(f'{dau:.2f}–{t:.2f}s')
            dau=None
        t=round(t+.05,3)
    luat('DC-59','không quãng đứng không quá 0,6 giây',L)
    return R
def ban(d):
    J=Path(__file__).resolve().parents[2]/'js';v=max(int(p.stat().st_mtime) for p in J.rglob('*.js') if p.name!='ban.js')
    m=re.search(r'= (\d+)',(J/'core'/'ban.js').read_text(encoding='utf8'));return ('DC-51','phim và engine cùng dấu bản',[] if d.get('ban')==v==int(m[1]) else ['engine đổi sau khi dựng phim: dựng lại rồi Ctrl+F5'])
if __name__=='__main__':
    d=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'));R=soi(d)+[ban(d)]
    for ma,ten,loi in R:print(f"{'HỎNG' if loi else 'ĐẠT':5} {ma:6} {ten:38} {'; '.join(loi[:6])}{' …' if len(loi)>6 else ''}")
    sys.exit(any(l for _,_,l in R))
