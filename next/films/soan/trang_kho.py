# sinh docs/guides/KHO_CHIEU_BANG_PHAI.md từ kho_bang_phai.json; chạy lại khi kho đổi
import json,os
G=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
K=json.load(open(G+'/films/soan/kho_bang_phai.json',encoding='utf8'))
o=["# Kho chiêu thức bang phái","",
"Dành cho người soạn kịch bản. Bối cảnh: võ hiệp Kim Dung, Tinh Túc (Đỏ, đoản đao, độc) đấu Thiếu Lâm (Xanh, trường côn).","",
"Trang này sinh từ `films/soan/kho_bang_phai.json` bằng `python -X utf8 films/soan/trang_kho.py`. Sửa kho rồi chạy lại, đừng sửa tay ở đây.","",
"## Dùng thế nào","","```","python -X utf8 films/soan/thu_vien.py --kho              # từng thức, khung nào dựng được","python -X utf8 films/soan/thu_vien.py kim_chung_trao thu.json","```","",
"Cột \"Chiêu dựng được\" là tên gọi trong `chieu('tên', giây, chỗ đứng)`. Đó là chiêu gần ý nhất đang có, không phải bản chép đúng từng nét hình. Ô trống là chưa dựng.","",
"## Các phái",""]
for p in K['phai'].values():o.append(f"- **{p['ten']}** ({p['nguoi']}). {p['tinh_cach']}. Dấu ấn: {p['dau_an']}.")
o+=["","Bật màu và hiệu ứng phái trong phim bằng `flow.sect = {a:'thieulam', b:'tinhtuc'}`. Các hiệu ứng gọi qua mốc `cues` với `fx`:","",
"| `fx` | Hiệu ứng |","|---|---|","| `docKhi` | Khói độc tỏa quanh người |","| `tuDoc` | Độc tụ vào lưỡi đao |","| `bichLan` | Lửa Bích Lân bùng xanh lục |","| `kimQuang` | Kim quang quanh thân |","| `kimChung` | Chuông khí vàng bao người |","| `suTuHong` | Sóng âm Sư Tử Hống |","| `nutDat` | Đất nứt dưới đầu côn |","",
"`flow.drain` là luồng công lực bị hút từ người này sang người kia (Hóa Công Đại Pháp).","","## Các thức",""]
tong=co=0
for t in K['thuc']:
    n=sum(1 for q in t['khung'] if q['chieu']);tong+=len(t['khung']);co+=n
    o+=[f"### {t['ten']}","",f"Mã `{t['ma']}`, {n}/{len(t['khung'])} khung có chiêu."+(f" Nguồn: `{t['nguon']}`." if t.get('nguon') else '')+(f" Phim trọn thức: `{t['phim']}`." if t.get('phim') else '')+(f" Dựng gọn trong một nhịp: `tuyet_chieu.{t['tuyet_chieu']}()`, xem ở `films/dai_chien.json`." if t.get('tuyet_chieu') else ''),"","| # | Khung | Nội dung | Chiêu dựng được |","|---|---|---|---|"]
    for i,q in enumerate(t['khung'],1):o.append(f"| {i} | {q['ten']} | {q['chu_thich']} | {'`'+q['chieu']+'`' if q['chieu'] else ''} |")
    o.append("")
open(G+'/docs/guides/KHO_CHIEU_BANG_PHAI.md','w',encoding='utf8',newline='\n').write('\n'.join(o))
print(co,'/',tong)
