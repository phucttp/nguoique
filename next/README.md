# Stickman Next

Mở [Next](index.html) để sinh phim từ lời kể. [Bản gốc](../index.html) giữ nguyên ở Git `972f021`. Next có bộ mã chạy, bản nháp, cấu hình sửa phim và thư mục xuất riêng. Khi thay đổi thuật toán, chỉ sửa trong `next/`.

[Bộ nhớ dự án](docs/memory/BO_NHO.md) tập hợp các chỉ đạo đã chốt, khả năng hiện hành và mục lục toàn bộ tài liệu Markdown.

Để xem bản mới, chọn **Mở tệp** trong [Next](index.html), nạp [bảng Phá Cự Ly](films/pha_cu_ly_bang.txt) rồi mở **Duyệt kịch bản**. Bấm từng hàng để tua hoặc chọn **Chỉ cảnh cần xem** để lọc cảnh báo. [Bàn duyệt tĩnh](docs/research/pha-cu-ly.html) và [kết quả đối chiếu cũ](docs/research/PHA_CU_LY.md) lưu lần đánh giá trước nâng cấp.

## Từ kịch bản đến phim

1. Trong **Biên kịch & đạo diễn**, mở [Dư ảnh](films/du_anh.txt) hoặc nhập kịch bản. Dùng những câu ngắn, mỗi mệnh đề một hành động. Bấm **Xem thử**.
2. Mở **Nhịp phim và góc máy** để xem các mốc trên đồng hồ video. Dùng **Lưu JSON** để lưu phân cảnh hoặc kịch bản dựng. **Mở tệp** nhận cả hai định dạng.
3. Chọn **Sinh phim MP4** hoặc dùng lệnh bên dưới từ thư mục chứa README này. Lệnh dựng từng khung với Edge, Playwright và imageio-ffmpeg. Chọn tên mới cho mỗi lần xuất.

```powershell
python -I -X utf8 tools/film/phim.py films/du_anh.txt --mp4 out/du-anh-02.mp4
```

[Hướng dẫn kịch bản](docs/guides/HUONGDAN_KICHBAN.md) giải thích các từ khóa, giới hạn và cách xuất. Bộ đọc hiện hỗ trợ hai nhân vật. Với lời kể, thời lượng là mục tiêu ước lượng. Với bảng TXT hoặc MD, số hình và FPS quyết định thời lượng. Với kịch bản ngắn, hãy thêm diễn biến nếu cần phim dài hơn.

## Cách chia việc

- [Biên kịch](js/writer/screenwriter.js) nhận văn bản qua `NextWriter.write(text)` và trả bản phân cảnh `stickman-next/1`. Với mạch khái quát, biên kịch đặt nhịp mở, tạo khoảng ngắt trước khi đổi vai rồi nhắc lại nhịp đầu với kết quả khác. Các câu chỉ định từng động tác giữ thứ tự.
- [Đạo diễn](js/director/duelstory.js) nhận phân cảnh qua `NextDirector.compile(story)`. Đạo diễn dùng lại các khối phim của filmgen và cơ chế `exchange` trong Combat V2. Mô phỏng quyết định thời điểm vào cảnh, nhạc và góc máy. Có thể sửa `sections[].scenes` trong JSON. Cảnh có `priority: 0` luôn được dựng, số dương là thứ tự ưu tiên khi còn thời lượng.
- `Screenplay.compile(text)` chạy cả hai bước. Kết quả có `script` để phát và `shots` để xem lịch dựng. Lệnh Python với lời kể tự do còn chạy filmdoctor nên có thể điều chỉnh một số nhịp.
- Khi nhận bảng bốn cột, [biên kịch bảng](js/writer/framewriter.js) lưu dòng nguồn, hai vai, chỉ dẫn máy và khoảng hình. [Đạo diễn bảng](js/director/frameboard.js) nối các hàng, đặt lịch hình và báo chỗ còn gần đúng. Cả trình duyệt và lệnh Python dùng cùng luồng này.
- [Biên kịch và nhịp kể](docs/research/BIEN_KICH_VU_DAO_SHORTS.md), [bố cục dọc](docs/research/KHUNG_DOC_9x16.md), [tư thế 2D](docs/research/TU_THE_HOAT_HINH_2D.md) và [âm thanh](docs/research/AM_THANH.md) lưu các ghi chú nghiên cứu.

## Mở rộng kho chuyển động

Kho ban đầu trong Next gồm 72 clip BVH từ bản gốc và hai đoạn bật nhảy cắt thêm từ CMU 86_01. Mở [Motion Browser](tools/motion/motion-browser.html) để xem từng clip.

Để gán từ khóa cho các clip đã có, thêm tệp `motions/*.json` theo [mẫu khinh công](motions/khinh_cong.json). Ví dụ sau tạo một nhóm riêng với hai biến thể.

```json
[
  {
    "id": "gio",
    "phrases": ["vờn gió", "theo gió"],
    "tracks": ["cmu_sideflip", "cmu_backflip"],
    "camera": "rise"
  }
]
```

Chọn `camera` trong `auto`, `pair`, `stage`, `rise`, `decision`. Thêm `"auto": "pressure"` hoặc `"auto": "counter"` nếu muốn biên kịch tự dùng nhóm này ở các đoạn áp đảo hoặc đảo thế khi đủ thời lượng. Dùng mã nhóm và từ khóa riêng. Bộ đọc thử cụm dài trước và ưu tiên gói mở rộng.

Để thêm dữ liệu thực, [nhập BVH](tools/motion/bvh/README.md) với mã mới rồi thêm mã đó vào `tracks`. Tệp FBX cần chuyển sang BVH trước. Chạy lệnh sau rồi tải lại trang. Khi xuất TXT bằng Python, lệnh xuất tự thực hiện bước này.

```powershell
python -I -X utf8 tools/motion/build_motions.py
```

Dữ liệu thêm nằm trong `js/motion/mocap_bvh/*.json`. Công cụ kiểm tra mã, từ khóa trùng và dữ liệu khung hình trước khi ghi `js/motion/motion_packs.js`. Kho nền `js/motion/mocap_bvh.js` giữ nguyên.

## Kiểm tra

```powershell
python -I -X utf8 tools/motion/bvh/test_import.py
python -I -X utf8 tools/test/test_combat.py NEXT --no-audit
```

Bộ kiểm thử đầy đủ còn lỗi `FILM-02` ở phim Combo Overdrive, đã được ghi hoãn trong [backlog bản gốc](../ENGINE_BACKLOG.md).
