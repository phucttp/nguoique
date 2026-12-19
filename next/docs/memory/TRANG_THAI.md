# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), chuyện cũ ở [LICH_SU.md](LICH_SU.md).

**Cập nhật:** 19/12/2026

## Bàn giao, đọc phần này trước

**Tập 2 đã chốt.** Người dùng chốt bản 28 ngày 19/12/2026, không sửa thêm. Đã đăng YouTube cùng ngày. Số đầu tiên: trung bình xem 34 trên 41 giây, tập 1 là 35%. Video: `out/tap_2_c_ban28.mp4`.

**Hình ảnh, chốt 19/12:** GIỮ NHÂN VẬT CŨ. Mọi bản da mới (`da.js`, kiểu A tới E) người dùng đều không chọn, đừng đưa lại làm mặc định.

**Xuất 2K:** thêm `--2k` vào `xuat_tap.py`, hoặc chọn 2K trên trang (`js/render/net.js`). Cả phim 41 giây mất khoảng 50 giây trên GPU T1200. `flow.hat:1` là hạt mịn lên nền, nén thử thấy gần như không khác. Chưa biết YouTube cho Shorts 2K chuẩn nén nào: chờ người dùng đăng Riêng tư rồi xem.

**Tập 2 bị lướt qua nhiều** (người dùng báo 19/12, chưa có số). Nghi do khung đầu: người nhỏ, nửa dưới là sàn xám trống, tối. Tập 3 phải sửa từ khung 0.

**Bối cảnh sáng** (`js/render/canh.js`, 19/12, tập 3 dùng `vodang`): `flow.canh` = `cat`, `song`, `tuyet`, `lang`, `kinh`, `noc`, `vodang`. Người dùng chê rừng trúc âm u, sương làm chìm người. Cảnh mới tự nối vai (`flow.noiVai`), bỏ vết bầm tím, đổi vỡ đá thành cát bung hoặc nước tóe. Phim không ghi `canh` giữ nguyên hình.

**Mặt đất và vật cản** (`js/render/dat.js`): tự dò lực chạm đất, 4 mức, mỗi loại đất một kiểu. Vật cản đặt bằng `flow.vat`, vỡ hoặc oằn theo người. Đầu tệp có chú thích đủ.

**Thư viện đòn (19/12, việc đang làm):** người dùng tạm ngưng tập 3 để làm thư viện theo tập 2, vì tập 2 có số đẹp (932 lượt xem, xem trung bình 78,1% sau 3 giờ 28 phút). Đã xong `kho_don.py` (23 đòn, ghép trận), `bien_kich.py` (nháp, soát, so với tập 2), `cham_am.py` (chấm tiếng, tập 2 là tâm, có vùng sáng tạo). Tài liệu: [THU_VIEN_DON.md](../guides/THU_VIEN_DON.md), [CHAM_AM_THANH.md](../guides/CHAM_AM_THANH.md), [CONG_CU.md](../guides/CONG_CU.md). Phim mẫu: `films/mau_kho_don.json`, người dùng chưa xem.

**Tập 3 (TẠM NGƯNG):** Trương Vô Kỵ (đỏ, Cửu Dương hộ thể, Thái Cực Kiếm đỏ cam) một mình đánh Huyền Minh nhị lão (hai người xanh lè), sân Võ Đang. Bảng nhịp nháp 3 ở `films/soan/tap_3.md`, chờ duyệt. Ý cũ Đại Lý gặp Võ Đang đã bỏ. Engine `flow` mới chịu hai người, phải mở lên ba trước.

**Mở đầu tập 3, người dùng chốt:** khung 0 là khung trúng đòn, tiếng đập ngay, rồi tiếng hút vào. Bản thử còn giữ: `out/mo_dau_vodang.mp4` (4,5 giây, mượn đòn tập 2).

**Việc tiếp theo**

1. Người dùng đăng tập 2, sau 2 tới 3 ngày gửi biểu đồ giữ chân. So từng giây với bảng nhịp để biết người xem rớt ở đâu.
2. Khi người dùng mở lại tập 3: viết theo [LAM_PHIM_MOI.md](../guides/LAM_PHIM_MOI.md). Bảng nhịp phải được duyệt trước khi viết mã.
3. Ba món đã chốt cho tập 3: bụi chân mỗi pha một kiểu, trúc rung và lá bay theo lực nổ, có đổi góc máy.
4. Muốn cải thiện engine trước thì bắt đầu từ mục "Cú cần cải thiện" trong [tap_2_c.md](../../films/soan/tap_2_c.md).

**Tệp của tập 2**

| Việc | Tệp |
|---|---|
| Kịch bản, thứ đã bỏ, cú cần cải thiện | `films/soan/tap_2_c.md` |
| Nguồn soạn | `films/soan/tap_2_c.py`, dựa trên `tap_2_b.py` và `tap_2.py`, không xóa hai tệp này |
| Phim, nhạc, trống | `films/tap_2_c.json`, `films/tap_2_c_nhac.json`, `films/tap_2_c_trong.json` |
| Kho đòn | `da.py`, `tay.py`, `cuoc.py`, `than.py`, `la_han_quyen.py` trong `films/soan/` |
| Hiệu ứng, tiếng | `js/render/phep.js`, `js/render/phep_chi.js`, `js/audio/tieng_vo.js` |

**Lệnh hay dùng, chạy trong `next/`**

| Việc | Lệnh |
|---|---|
| Dựng, canh chạm, soi lỗi, chấm luật | `python -X utf8 tools/film/lam_phim.py tap_2_c` |
| Soi vài khung phóng to | `python -X utf8 tools/film/chup_to.py films/tap_2_c.json out/khung.jpg 2.5 4.2` |
| Soi đủ khung 9:16 | `python -X utf8 tools/film/chup_to.py films/tap_2_c.json out/khung.jpg 2.5 4.2 --du` |
| Xuất video có nhạc | `python -X utf8 tools/film/xuat_tap.py tap_2_c out/ten_moi.mp4` |
| Chỉ sửa tiếng | thêm `--hinh=out/chua_nhac/ten_goc.mp4` vào lệnh trên |
| Người dùng xem | mở `index.html`, Ctrl+F5, Mở tệp, chọn JSON trong `films/` |

Tệp có đuôi `_goc.mp4` trong `out/chua_nhac/` là hình chưa lồng nhạc, đừng đưa người dùng đăng.

**Git:** kho `https://github.com/phucttp/nguoique` đang **công khai**. Nhánh trên máy `nang-cap-chuyen-dong` đẩy lên `main` bằng `git push origin HEAD:main`. Commit và push đều phải chờ người dùng bảo. Không đưa lên `anh/`, `logo/`, nhạc, video.

**Bản cất trong git stash:** `stash@{0}` là các sửa đổi của bản v3 đã bỏ. Không lấy ra dùng.

### Làm tiếp trên máy khác

Từ tối 17/12/2026 người dùng có thể chuyển sang một máy yếu hơn (Intel i5 5200, RAM 8 GB) vì máy chính hết pin, quên sạc.

1. Cài Git, Python 3.12 và Microsoft Edge, rồi `git clone https://github.com/phucttp/nguoique.git`.
2. `python -m pip install playwright pillow numpy scipy imageio-ffmpeg`. Công cụ dùng Edge có sẵn nên không phải tải trình duyệt riêng.
3. Thử: vào `next/`, chạy `python -X utf8 tools/film/lam_phim.py tap_2_c`. Máy chính mất khoảng 3 phút, máy yếu sẽ lâu hơn, chưa đo.
4. Máy yếu thì dựng từng nhịp bằng `python -X utf8 films/soan/tap_2_c.py out/thu.json --chi ten_nhip`, chỉ chụp khung quanh giây đang sửa, không chạy hai việc nặng cùng lúc, để dành xuất mp4 cho máy chính.
5. Thư mục `anh/`, `logo/`, nhạc và video không có trên GitHub. Không có ảnh Giáng Long thì chưa dựng được thức 5, 7, 8, 9, nhưng vẫn sửa được tập 2.
6. Gemini (`agy`) và Codex phải cài và đăng nhập lại mới nhờ được. Bộ nhớ riêng của Claude cũng nằm ở máy chính, trên máy khác thì dựa vào tệp này.

## Các bộ chiêu tay không, đều chờ người dùng duyệt

- La Hán Quyền: `films/la_han_quyen.json`, thức 4, 5, 7, 8, 10 đến 15, khoảng 50 giây. Thức 1, 2, 3, 6, 9 chưa có ảnh. Cú đấm nào cũng có tay chính và tay phụ phối hợp (DC-76).
- La Hán Cước: `films/la_han_cuoc.json`, thức 11 đến 21, khoảng 53 giây trước khi rút. Số 11 đến 15 trùng bộ quyền nhưng là chiêu khác, tên bắt đầu bằng `lc_`. Đã rút khoảng chờ trước đòn kết bằng hàm `rut`.
- Giáng Long Chưởng: `films/giang_long.json`, thức 1, 2, 3, 4, 6, khoảng 26 giây. Trong tệp này Đỏ là người ra chiêu nên đứng vai `a`. Gemini chấm 5,0 trên 10, lần đầu 3,7.

## Đại Chiến 60 giây, đã xong và được duyệt

- Video đăng: `out/Dai-chien-60-v5.mp4`, 61,85 giây, có mở đầu và nhạc mới. Người dùng duyệt ngày 16/12/2026. Chưa rõ đã đăng chưa.
- Phim: `films/dai_chien_60.json`, mốc nhạc: `films/dai_chien_60_nhac.json`.
- Làm phim tiếp theo: đọc [kinh nghiệm làm phim](../guides/KINH_NGHIEM_PHIM.md) rồi làm đúng thứ tự trong đó, từ danh sách nhịp tới video đăng được.
- Việc còn nợ, chưa được duyệt để làm: mục "Còn nợ ở bản v3" trong tệp kinh nghiệm.
- Đã commit và push cùng repo `nguoique`.
