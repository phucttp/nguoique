# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), việc cần làm ở [PLAN_CHUYEN_DONG.md](../PLAN_CHUYEN_DONG.md).

**Cập nhật:** 13/12/2026

## Đang ở đâu

- Việc chính: nâng cấp chuyển động, vì phim Phá Cự Ly dựng từ bảng 120 hàng xem dở hơn phim cũ.
- Bước 0 đến 3 đã xong và commit. Thêm hai phần ngoài plan gốc theo yêu cầu người dùng:
  - **Đối đòn** (`js/combat/duet.js`): đòn và thế đỡ theo cặp, gặp nhau tại một điểm, lực truyền qua người. Đã commit `c0c8948`.
  - **Điều khiển rối** (`js/motion/puppet.js`, `js/motion/stances.js`, `js/writer/puppetscript.js`): biên kịch đặt điểm trên người theo khung. Đã commit.
- Nhánh `nang-cap-chuyen-dong`. Chỉ commit trên máy, chưa push.

## Bước tiếp theo

1. Người dùng xem `out/So-sanh-Pha-Cu-Ly-bon-moc-v2.mp4`. Giây 10–20 đã đặt điểm hết và có bốn mốc. Đồng ý thì commit phần này.
2. Cú lăn của B (F402–408) vẫn chưa đọc ra dù đã đặt điểm, vì động tác nền yếu. Đây là tệp Mixamo đáng tải đầu tiên. Cần người dùng đọc điều khoản trong trình duyệt và tải 5 tệp FBX vào `tools/motion/mixamo/` (Git bỏ qua thư mục này). Blender 5.3 đã cài. Chưa thử đổi FBX trên tệp thật.

## Điều khiển rối

- Cú pháp ở [DIEU_KHIEN_ROI.md](../guides/DIEU_KHIEN_ROI.md). Mốc của Phá Cự Ly nằm cuối `films/pha_cu_ly_bang.txt`.
- Chạy sau `Duet.meet`, trước phép đo va chạm, nên điểm đặt có thể đổi kết quả đòn. Xem bảng duyệt sau khi sửa.
- `js/motion/accent.js` tự thêm lấy đà, vượt đà, đường cong, lệch nhịp giữa các khớp và nhịp thở. Số chỉnh ở đầu tệp.
- Lúc khựng hình, `Puppet.hold` vẫn cho đổi dáng từng khung.
- Hướng trước và sau lấy theo `fTarget`. Lấy theo `fx` thì lúc xoay người tay chân bị lật chỗ.
- Vũ khí chúc xuống dưới sàn được tự xoay bớt (`aboveFloor`). Giữ dáng chạm thêm 3–5 khung, nếu không hai người bật ra ngay lúc đang khựng.

## Kết quả Bước 3 (giây 10–20 của Phá Cự Ly)

| Số đo, A / B | Cũ | Bước 2 | Bước 3 |
| --- | --- | --- | --- |
| Chân trụ trượt | 6,3 / 16,8% | 22,6 / 26,9% | 4,2 / 11,6% |
| Giật khớp mỗi giây | 0,2 / 2,01 | 0,76 / 3,15 | 0 / 0,11 |
| Đứng yên | 30,6 / 3,7% | 15,7 / 3,3% | 15 / 0,7% |

- `js/motion/blend.js`: nhấc chân bước thay cho kéo lê, gối và khuỷu đổi bên dần, thế thủ hạ thấp giữa các đòn. `js/motion/force.js`: hông đi trước tay, đòn nặng ghìm lấy đà lâu rồi bung nhanh. Cả hai chỉ chạy trong luồng câu đòn.
- Số trượt chân không tính các cú lướt có chủ ý như `knifeSlipIn`.
- 12 phim và kịch bản cũ cho cùng khớp xương và pixel mẫu như `9ff6514`. Kiểm thử và audit giống số nền.
- Cú đá bay thứ hai dùng `tornadoKick` giống cú đầu, vì `butterflyKick` lật thân trong một khung.
- Chưa thử dáng sắc nét kiểu Hồi quang.

## Kết quả Bước 1–2 (giây 10–20 của Phá Cự Ly)

| Số đo | Cũ | Câu đòn |
| --- | --- | --- |
| Đòn có mục tiêu | 0/5 | 10/10, đều ra đúng ý |
| Lệch điểm chạm | không đo được | tối đa 1 khung |
| Khựng và chậm | 0,2% | 7,7% |
| Đứng yên A / B | 30,6 / 3,7% | 15,7 / 3,3% |
| Chân trụ trượt A / B | 6,3 / 16,8% | **22,6 / 26,9%**, tệ hơn |
| Giật khớp A / B, mỗi giây | 0,2 / 2,01 | **0,76 / 3,15**, tệ hơn |
| Người cao, so với khung hình | 19,7% | 22,8% |

- Hai lần đo cùng đoạn ra cùng số. Kiểm thử và audit giống số nền.
- Chạy cả phim 60 giây: 31/31 đòn có mục tiêu. Chưa xem hình và chưa kiểm từng kết quả ngoài giây 10–20.
- Xuất đoạn thử: `python -I -X utf8 tools/film/phim.py films/pha_cu_ly_bang.txt --cau-don --khung 300-599 --mp4 out/ten.mp4`. Trong tệp TXT có thể ghi `Kiểu dựng: câu đòn`. Không bật thì bảng chạy như cũ.
- Còn thiếu: hai người đứng chờ khoảng nửa giây trước cú đá F180. Cú nghiêng người né đâm đang được thay bằng lùi né. Hàng F225 (B bật lùi) gộp vào cú đẩy côn.

## Số nền (đo 13/12/2026, trên `7dd084f`)

| Mục | Kết quả |
| --- | --- |
| Kiểm thử | 209/210, lỗi `FILM-02` (Combo Overdrive, người dùng đã cho hoãn) |
| Audit | Rừng tre 0, Lệch một nhịp 0, Combo Overdrive 1, Cuồng chiến kiếm 1 |
| Phá Cự Ly, thời lượng hàng | 120 hàng, hàng nào cũng 15 khung (0,5 giây) |
| Phá Cự Ly, dáng tĩnh theo phân cảnh | A (côn) 53%, B (dao) 12% |

## Kết quả kiểm Bước 0

- Chuyển 65 tệp, tách `main.js` thành `core/script.js`, `core/world.js`, `tests/audit.js` và `ui/main.js`.
- 12 phim và kịch bản cho cùng khớp xương ở mọi khung, cùng kết quả audit, cùng pixel ở 6 khung mẫu mỗi phim.
- Kiểm thử và audit ra đúng như số nền. Nhập BVH, gộp kho, luồng phim Python và xuất MP4 từ TXT, JSON đều chạy.

## Bảng tiến độ

| Bước | Nội dung | Trạng thái |
| --- | --- | --- |
| 0 | Sắp lại thư mục | Xong 13/12/2026 |
| 1 | Thước đo chuyển động | Xong 13/12/2026 |
| 2 | Câu đòn, thử 10 giây | Xong 13/12/2026 |
| 3 | Nối động tác và lực | Xong 13/12/2026 |
| 3b | Đối đòn | Xong 13/12/2026 |
| 3c | Điều khiển rối | Xong 13/12/2026, đang đặt điểm hết giây 10–20 |
| 4 | Mixamo trước, Kimodo sau, thử 5 động tác | Chưa làm |
| 5 | Cả phim Phá Cự Ly | Chưa làm |
