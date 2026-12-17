# Dải khung tắt hiệu ứng của từng chiêu rồi nhờ Gemini chấm động tác, kết quả ở thu_muc/cham.md
#   python -X utf8 tools/film/cham_dong_tac.py films/a.json out/khung/cham [ten,ten]
import sys,json,subprocess,glob,os
from pathlib import Path
f,ra=sys.argv[1],Path(sys.argv[2]);ra.mkdir(parents=True,exist_ok=True);chi=sys.argv[3].split(',') if len(sys.argv)>3 else None
d=json.load(open(f,encoding='utf8'));C=[c['t'] for c in d['flow']['contacts']]+[p['t1'] for p in d['flow']['phep'] if p['loai']=='dan'];L=[]
for q in d['so']:
    ten=q['khoa'].split('#')[0]
    if chi and ten not in chi:continue
    e=max([t for t in C if q['t0']<=t<=q['t1']],default=q['t0']+2);L.append((ten,round(q['t0']+.1,2),round(min(q['t1'],e+.6),2)))
subprocess.run([sys.executable,'-X','utf8',str(Path(__file__).with_name('chup_dai.py')),f,str(ra/'d'),*[f'{a}:{b}:{c}' for a,b,c in L]],check=True,stdout=subprocess.DEVNULL)
A='d_'+', d_'.join(f'{a}.jpg ({b} đến {c} giây)' for a,b,c in L)
de=f"""CHỈ đọc tệp ảnh, KHÔNG chạy lệnh, KHÔNG sửa tệp. Bạn là đạo diễn hoạt hình hành động, chuyên người que đánh võ. Trong thư mục này có các dải khung của từng chiêu, mỗi khung cách 0,05 giây, đọc trái sang phải, trên xuống dưới; số giây ghi trên khung. Hiệu ứng đã tắt có chủ ý, đừng chê thiếu hiệu ứng, nền hay gương mặt. Hai bên đánh qua lại và có lúc đổi chỗ đứng. Đòn bị đỡ thì chạm vào tay là đúng ý.
Mở ĐỦ các ảnh: {A}.
Chấm CHUYỂN ĐỘNG từng chiêu theo 5 mục, mỗi mục 0 đến 10: (1) lấy đà và chuỗi lực chân, hông, vai, tay; (2) dáng lúc chạm, độ vươn, đường chéo; (3) tay phụ chân phụ có việc, không thừa không đơ; (4) người trúng phản ứng đúng hướng lực; (5) nối đòn mượt, không đứng chờ, không dính xuyên người. Không nể nang: 10 là như phim chiếu rạp, 5 là tạm được.
Trả lời: một bảng điểm (chiêu, 5 mục, trung bình), rồi danh sách lỗi xếp theo mức nặng. Mỗi lỗi ghi: chiêu, giây, khớp nào sai, sửa góc hay vị trí ra sao. Chỉ nêu lỗi thấy rõ trên khung. Tối đa 12 lỗi. Tiếng Việt, dưới 900 chữ."""
agy=glob.glob(os.environ['LOCALAPPDATA']+'/Microsoft/WinGet/Packages/Google.AntigravityCLI*/agy.exe')[0]
r=subprocess.run([agy,'-p',de,'--print-timeout','9m'],cwd=ra,stdin=subprocess.DEVNULL,capture_output=True,text=True,encoding='utf8')
(ra/'cham.md').write_text(r.stdout or r.stderr,encoding='utf8');print(r.stdout or r.stderr)
