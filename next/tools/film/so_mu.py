# Nhờ Gemini so mù hai bản của cùng một phim bằng khung 9:16 đầy đủ. Không nói bản nào mới; lần sau nên đổi chỗ P và Q.
#   python -X utf8 tools/film/so_mu.py films/P.json films/Q.json out/khung/so "Xanh Thiếu Lâm đấu Đỏ Cái Bang, tay không"
import sys,json,glob,os,subprocess
from pathlib import Path
ra=Path(sys.argv[3]).resolve();ra.mkdir(parents=True,exist_ok=True)
for ten,f in zip('PQ',sys.argv[1:3]):
    d=json.load(open(f,encoding='utf8'))['duration']
    subprocess.run([sys.executable,'-X','utf8',str(Path(__file__).with_name('chup_khung.py')),f,str(ra/ten),'0',str(d),'.25','8','4'],check=True)
A=', '.join(sorted(p.name for p in ra.glob('[PQ]_*.jpg')))
de=f"""CHỈ đọc tệp ảnh, KHÔNG chạy lệnh, KHÔNG sửa tệp. Vai: đạo diễn hành động và quay phim, mười năm làm phim đánh ngắn.
Hai bản dựng của cùng một trận YouTube Shorts dọc, người que: {sys.argv[4] if len(sys.argv)>4 else 'Xanh đấu Đỏ'}. Bản P: các ảnh P_. Bản Q: các ảnh Q_. Khung đầy đủ, cách 0,25 giây, đọc trái sang phải, trên xuống dưới.
Mở ĐỦ các ảnh: {A}. Trả lời tiếng Việt, dưới 900 chữ:
1. Bảng điểm 0 tới 10 cho P và Q: ba giây đầu giữ người lướt; góc máy và cỡ khung; đa dạng chiêu; đọc được đòn trên bóng người; hậu quả xứng lực; cao trào và kết; tổng.
2. Bản nào hơn, vì sao, một đoạn ngắn.
3. Với bản HƠN: tối đa 10 lỗi còn lại, xếp nặng trước, mỗi lỗi ghi giây, thấy gì, sửa sao. Nêu riêng các quãng loãng.
Không khen xã giao. Không chắc ghi không chắc. Ảnh tĩnh không thấy độ mượt thì đừng phán về độ mượt."""
agy=glob.glob(os.environ['LOCALAPPDATA']+'/Microsoft/WinGet/Packages/Google.AntigravityCLI*/agy.exe')[0]
r=subprocess.run([agy,'-p',de,'--print-timeout','9m'],cwd=ra,stdin=subprocess.DEVNULL,capture_output=True,text=True,encoding='utf8')
(ra/'cham.md').write_text(r.stdout or r.stderr,encoding='utf8');print(r.stdout or r.stderr)
