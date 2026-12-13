# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), việc cần làm ở [PLAN_CHUYEN_DONG.md](../PLAN_CHUYEN_DONG.md).

**Cập nhật:** 13/12/2026

## Đang ở đâu

- Việc chính: nâng cấp chuyển động, vì phim Phá Cự Ly dựng từ bảng 120 hàng xem dở hơn phim cũ.
- Plan đã được người dùng duyệt. **Bước 0 đã xong.** Bước 1 và 2 đã xong, người dùng đã xem và chốt. Đang làm Bước 3.
- Nhánh `nang-cap-chuyen-dong`. Mốc trước khi chuyển thư mục: commit `4852458`.

## Bước tiếp theo

Bước 3: giảm trượt chân và giật khớp ở luồng câu đòn. Sau đó Bước 4, Mixamo trước, Kimodo sau.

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
| 3 | Nối động tác và lực | Chưa làm |
| 4 | Mixamo trước, Kimodo sau, thử 5 động tác | Chưa làm |
| 5 | Cả phim Phá Cự Ly | Chưa làm |
