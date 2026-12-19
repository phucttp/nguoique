# Công cụ và cách dùng

Quy trình đã làm ra tập 2, và lệnh nào dùng lúc nào. Chạy mọi lệnh trong thư mục `next`, bằng `python -X utf8`.

## Phim đi qua đâu

```text
docs/…/bảng nhịp           người dùng duyệt
   ↓
films/soan/ten.py          kịch bản: đòn nào, ai lấn, vì sao
   ↓  lam_phim.py          đạo diễn ghép, tự canh điểm chạm, soi lỗi, chấm hình và tiếng
films/ten.json             bản cho máy đọc. Đừng sửa tay, dựng lại là mất
   ↓  xuat_tap.py          engine vẽ từng khung, ghép nhạc, chấm tiếng lần cuối
out/ten.mp4                người dùng xem, chê theo giây, quay lại kịch bản
```

| Phần | Nằm ở |
|---|---|
| Thư viện đòn, đạo diễn ghép trận | `films/soan/kho_don.py`, lõi ở `films/soan/dao_dien.py` |
| Biên kịch: nháp, soát, so với tập 2 | `films/soan/bien_kich.py` |
| Dáng và đòn để viết chiêu mới | `da.py` (đá đứng), `cuoc.py` (đá thấp, đá bay), `tay.py`, `than.py` (lộn), `di_chuyen.py` |
| Người cử động | `js/motion/flow.js` |
| Nhân vật, hiệu ứng, linh vật | `js/character/stickman.js`, `js/render/phep.js` |
| Bối cảnh, mặt đất, vật cản | `js/render/canh.js`, `js/render/dat.js` |
| Tiếng | `js/audio/audio.js`, `js/audio/tieng_vo.js` |

## Ba lệnh dùng hằng ngày

| Việc | Lệnh |
|---|---|
| Nháp bảng nhịp | `python -X utf8 films/soan/bien_kich.py --nhap 30 --thang a --hat 1` |
| Dựng và kiểm hết | `python -X utf8 tools/film/lam_phim.py ten` |
| Xuất video | `python -X utf8 tools/film/xuat_tap.py ten out/ten.mp4`, thêm `--2k` cho khung 1440×2560 |

**`lam_phim.py` in gì và đọc sao**

| Mục | Cần làm khi |
|---|---|
| Soi lỗi cũ | Có dòng HỎNG: sửa ngay, đây là lỗi người dùng từng báo |
| Phát thử | `loi` không rỗng: engine hỏng, phải sửa trước |
| Khớp chìm sàn | Khác 0 |
| Hình thể, lưng, cờ kẹt | Co cục hoặc cờ kẹt khác 0 |
| Tiếng đòn so với tập 2 | Có dòng COI LẠI |
| Luật trong DIRECTOR_BIBLE | Đọc để biết chỗ cần soi. Tập 2 vẫn rớt N4, N5, T1, T4, K1, L2, L3, L4 mà người xem thích, nên đừng sửa phim chỉ để đẹp bảng này |

**`xuat_tap.py` cần thêm hai tệp**, chép từ `films/tap_2_c_nhac.json` và `films/tap_2_c_trong.json` rồi đổi tên, đổi luôn đường dẫn `bai` bên trong.
- `don`: đẩy cả lớp tiếng đòn lên bao nhiêu dB. Tập 2 dùng 3.
- `to_nhac`: độ to của nhạc. Tập 2 dùng -21,5.
- `lui`, `lui_nhe`: nhạc lùi xuống khi trúng đòn nặng, đòn nhẹ. Tập 2 dùng 0,5 và 0,45.
- Giờ các cú nặng và độ dài do máy tự điền. Máy cần phim có một cú nặng trong giây 9 tới 13 và một cú chỏ; phim khác khung đó thì sửa hàm `moc_trong`.
- Chỉ sửa tiếng thì thêm `--hinh=out/chua_nhac/ten_goc.mp4`, khỏi vẽ lại hình.

## Nghe chê gì thì dùng lệnh nào

| Người dùng nói | Lệnh |
|---|---|
| "Đòn hụt, chạm không tới" | `do_cu_ly.py films/x.json` |
| "Giật giật" | `do_giat.py films/x.json`, rồi mở `films/soan/x_chinh.json` tìm số gần 150 |
| "Đơ, đứng sững" | `do_don.py`, `do_song.py` |
| "Tay quơ như con lắc" | `do_lac.py films/x.json --chi-tiet` |
| "Nhìn méo, co cục" | `do_dang.py`, rồi `chup_dai.py films/x.json out/khung/a ten:t0:t1` |
| "Khung xa quá, mất đầu" | `do_may.py`, `chup_khung.py` |
| "Chân bị chữ che" | `do_vung_duoi.py` |
| "Chớp, lóa" | `do_chop.py` |
| "Nhịp chán, loãng" | `films/soan/bien_kich.py --do films/x.json` |
| "Tiếng yếu, chán" | `cham_am.py`, xem [CHAM_AM_THANH.md](CHAM_AM_THANH.md) |
| "Đòn nghe giống nhau" | `do_tieng.py` |
| "Kiếm, côn xuyên người" | `do_xuyen.py`, `do_ne.py` |

Các lệnh không ghi thư mục đều nằm trong `tools/film/`. Dòng đầu mỗi tệp có cách gọi đầy đủ.

## Soi bằng mắt

| Cần thấy | Lệnh |
|---|---|
| Đúng thứ người xem thấy, khung 9:16 | `chup_khung.py films/x.json out/khung/a từ tới bước cột hàng`. Làm cái này trước |
| Dáng phóng to, tắt hiệu ứng | `chup_dai.py` |
| Chi tiết hiệu ứng | `chup_to.py films/x.json ra.jpg giây giây` |
| Một đòn thành 16 khung và một ảnh chồng | `dai_khung.py films/x.json ten t0 t1 16` |
| Cả thư viện đòn | `bang_don.py docs/guides/thu-vien-don` |

## Sửa công cụ thì kiểm lại gì

| Vừa sửa | Chạy |
|---|---|
| `dao_dien.py` hay kho dáng | Dựng lại `tap_2_c.py` ra tệp tạm, phải giống hệt `films/tap_2_c.json`, trừ khóa `ban` |
| `cham_am.py` | `thu_cham_am.py` |
| Tệp `js/` | `phat_thu.py films/tap_2_c.json` và chụp vài khung so với bản cũ |

`kiem_phim_cu.py` đang báo khác ở `la_han_cuoc` và `giang_long`. Hai tệp đó cũ sẵn, đã thử với mã trước ngày 19/12 vẫn báo y vậy.

## Dọn thư mục out

`out/` không lên GitHub. Giữ: bản đăng của mỗi tập, và bản hình gốc của tập mới nhất trong `out/chua_nhac/`. Bản thử bị chê thì bỏ vào Thùng rác ngay sau khi người dùng chọn.

Công cụ đời đầu (`phim.py`, `filmgen.py`, `filmdoctor.py`, `render_movie.py`) thuộc kiểu phim cũ, không dùng cho phim như tập 2.
