# Plan nâng cấp chuyển động

Mục tiêu: phim dựng từ bảng khung hình đánh có lực, có phản ứng, nhịp thay đổi, xem tốt hơn các phim cũ. Tiến độ ghi ở [TRANG_THAI.md](memory/TRANG_THAI.md).

## 1. Luồng sau khi nâng cấp

```text
Bảng khung hình ─▶ writer   đọc từng hàng, giữ nguyên lời gốc
                ─▶ phrases  gộp hàng thành câu đòn            (mới)
                ─▶ staging  khoảng cách, góc máy              (mới)
                ─▶ combat   canh tầm, trúng / đỡ / né, phản ứng
                ─▶ motion   chọn động tác, nối, dồn lực       (nối và lực là mới)
                ─▶ render   vẽ, xuất MP4
                ─▶ quality  đo, báo chỗ kém                   (mới)

Kimodo / BVH / video ─▶ tools/motion ─▶ kho động tác ─▶ motion
```

Một **câu đòn** gồm người đánh, đòn, mốc chạm, kết quả mong muốn (`hit`, `block`, `dodged`) và phản ứng của người kia.

## 2. Cấu trúc thư mục

```text
next/
  index.html            nơi duy nhất khai báo thứ tự nạp của engine
  js/
    core/               math, world, script (đọc JSON dựng)
    character/          khung xương, IK, dáng
    motion/             chiêu keyframe, mocap, bộ chọn clip
      blend.js          nối động tác theo quán tính          (mới)
      force.js          thứ tự hông → vai → tay → vũ khí     (mới)
    combat/             giữ như hiện nay
    writer/             framewriter, screenplay, screenwriter
    director/           duelstory, frameboard, studio, phim dựng sẵn
      phrases.js        hàng → câu đòn                       (mới)
      staging.js        khoảng cách và máy                   (mới)
    render/             cảnh, hiệu ứng, ink, xuất video
    audio/
    ui/                 giao diện, duyệt kịch bản, bảng Studio
    quality/            thước đo chuyển động                 (mới)
    tests/              kiểm thử, audit
  motions/              từ khóa → nhóm clip
  films/                kịch bản
  tools/
    film/               phim, filmgen, filmdoctor, render_movie
    motion/             BVH, Kimodo, gộp kho
    test/
  docs/
    memory/             TRANG_THAI, QUYET_DINH, BO_NHO, ENGINE_BACKLOG
    guides/             hướng dẫn kịch bản, động tác, Studio
    research/
  out/                  video, không đưa vào git
```

### Quy tắc giữ cho dễ sửa

1. Mỗi tệp một việc. Tệp mới nên dưới 300 dòng, trừ dữ liệu.
2. Phụ thuộc đi một chiều: `ui → director → combat → motion → character → core`. `motion` không được gọi `director`.
3. Mỗi tệp mới đưa ra một tên toàn cục, ví dụ `Phrases`, `Blend`.
4. Con số chỉnh tay đặt trong một bảng ở đầu tệp, có ghi đơn vị.
5. Chuyển chỗ và đổi cách chạy nằm ở hai commit riêng.
6. Thư mục gốc là bản tham chiếu, không sửa.

### Muốn thêm thì vào đâu

| Muốn thêm | Sửa ở |
| --- | --- |
| Từ khóa tiếng Việt cho clip | `motions/*.json` |
| Clip mocap hoặc Kimodo | `tools/motion/`, rồi chạy lệnh gộp kho |
| Chiêu keyframe | `js/motion/`, hoặc `js/combat/library.js` nếu là đòn đánh |
| Cách hiểu một câu trong bảng | `js/writer/framewriter.js` |
| Cách gộp hàng thành đòn | `js/director/phrases.js` |
| Góc máy, khoảng cách | `js/director/staging.js` |
| Cặp đòn và thế đỡ | `js/combat/duet.js` |
| Dáng gọi bằng tên trong kịch bản | `js/motion/stances.js` |
| Câu lệnh đặt điểm | `js/writer/puppetscript.js`, điểm và dây ở `js/motion/puppet.js` |
| Vũ khí | `js/combat/weapons.js` |
| Bối cảnh | `js/render/` |

## 3. Các bước

### Bước 0. Sắp lại thư mục
- Chuyển tệp bằng `git mv`, sửa đường dẫn trong `index.html`, `motion-browser.html`, công cụ Python và tài liệu.
- Tách `main.js` (919 dòng) thành `core/script.js`, `core/world.js`, `ui/main.js` và phần audit trong `tests/`.
- **Đạt khi:** kiểm thử và audit giống số nền, lệnh xuất MP4 và Motion Browser vẫn chạy, không còn liên kết tài liệu hỏng.

### Bước 1. Thước đo
- `js/quality/` đo trên mô phỏng thật: tỉ lệ đứng yên, độ đều nhịp, trượt chân trụ, giật khớp, số đòn có kết quả.
- Đo *Lệch một nhịp* và Phá Cự Ly để có mốc so sánh. Ngưỡng đặt sau khi có số của phim cũ.
- **Đạt khi:** hai lần đo cùng phim ra cùng số, và số đo phân biệt được phim cũ với Phá Cự Ly.

### Bước 2. Câu đòn, thử giây 10–20
- `phrases.js` gộp 20 hàng F300–F599 thành khoảng 8 câu đòn:

| Khung | Câu đòn | Kết quả |
| --- | --- | --- |
| 300–329 | A quét côn, B luồn dưới | né |
| 330–359 | B chém, A chặn, B giữ vai A | đỡ |
| 360–404 | B xoay trên không, đá vào côn, lăn khi đáp | đỡ, quay chậm |
| 405–434 | A xoay côn thành vòng, B lùi rồi giả lao vào | né |
| 435–464 | A đâm, B nghiêng người, áp sát lại | né |
| 465–509 | B nhảy qua côn, đá vòng, A lùi nửa bước | đỡ |
| 510–554 | B chém ba nhịp, A xoay côn đẩy B trượt lùi | đỡ |
| 555–599 | B ném ám khí, A gạt, B lao thấp | đỡ |

- Đòn có `target`, `hit`, `expect` và đi qua Combat V2. Mốc khung khóa **điểm chạm**. Lấy đà và thu thế được lấn sang hàng bên cạnh.
- `staging.js` đặt khoảng cách theo vũ khí, giữ nhân vật to hơn trong khung.
- Luồng bảng cũ giữ lại sau một công tắc để so sánh.
- **Đạt khi:** đòn nào cũng có kết quả đúng ý, điểm chạm lệch tối đa 2 khung, đoạn vẫn dài 300 khung.
- **Giao:** video cũ và mới đặt cạnh nhau. **Dừng ở đây chờ người dùng xem.**

### Bước 3. Nối động tác và lực
- `blend.js`: động tác mới bắt đầu từ dáng và vận tốc hiện tại, không quay về dáng nghỉ ở giữa chuỗi.
- `force.js`: hông đi trước, rồi vai, tay, vũ khí. Đòn nặng giữ lấy đà lâu hơn và bung nhanh hơn.
- Ghim chân trụ từ lúc đặt đến lúc nhấc.
- Thử dáng sắc nét kiểu Hồi quang cho đòn chính.
- Bật riêng cho luồng mới, phim cũ giữ nguyên cách chạy.
- **Đạt khi:** trượt chân và giật khớp giảm so với Bước 2, audit phim cũ không đổi.

### Bước 4. Mixamo trước, Kimodo sau, thử 5 động tác
Chạy tách biệt được với Bước 3.

**Phần A, Mixamo:** đọc điều khoản hiện hành, người dùng tải FBX bằng tài khoản Adobe của mình, đổi FBX sang BVH rồi nhập bằng `bvh2stick.py`. Tệp gốc để ngoài Git. Chọn cùng 5 động tác ghi ở mục 3 bên dưới.

**Phần B, Kimodo:** chỉ làm cho động tác mà Mixamo không có.
1. Đọc giấy phép mô hình và bộ đọc chữ. Không hợp kênh kiếm tiền thì dừng.
2. Cài vào môi trường Python riêng ngoài repo. Đo VRAM, RAM, dung lượng và thời gian thật.
3. Sinh nhiều bản cho mỗi động tác: quét côn, luồn thấp, đá xoay trên không, trúng đòn loạng choạng, lăn đáp.
4. `npz2stick.py` đổi tọa độ khớp 3D sang track 2D, dùng chung phần chuyển xương với `bvh2stick.py`.
5. Chấm tự động, người dùng chọn trong Motion Browser, ghi câu lệnh, seed và giấy phép vào metadata.

- **Đạt khi:** ít nhất 3/5 động tác được người dùng chọn thay bản đang có.
- **Nếu không đạt:** dùng BVH của CMU và `tools/roto` trích từ video.

### Bước 5. Cả phim
- Chạy đủ 120 hàng, xem lại 27 hàng đang có cảnh báo máy hoặc hiệu ứng.
- Xuất bản mới, cập nhật hướng dẫn và backlog, bỏ công tắc luồng cũ nếu người dùng đồng ý.

## 4. Rủi ro

| Rủi ro | Cách xử lý |
| --- | --- |
| Chuyển thư mục làm hỏng phim cũ | Commit riêng, chạy đủ kiểm thử trước và sau |
| Giữ điểm chạm làm động tác bị ép | Cho lấn sang hàng bên cạnh, vẫn không đủ thì báo hàng đó |
| Kimodo không chạy trên Windows | Thử Docker hoặc WSL, sau đó dùng phương án BVH |
| Kimodo sinh từng người, không có vũ khí | Va chạm và vũ khí do engine xử lý |

## 5. Cuối mỗi bước

1. Chạy kiểm thử và audit.
2. Cập nhật `TRANG_THAI.md`, thêm quyết định mới vào `QUYET_DINH.md`.
3. Ghi khả năng còn thiếu vào backlog.
4. Báo người dùng, chờ duyệt rồi commit.
