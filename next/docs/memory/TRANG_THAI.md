# Trạng thái dự án

Đọc tệp này đầu mỗi phiên. Chỉ ghi hiện tại, cập nhật cuối mỗi bước. Lý do của các lựa chọn nằm ở [QUYET_DINH.md](QUYET_DINH.md), việc cần làm ở [PLAN_CHUYEN_DONG.md](../PLAN_CHUYEN_DONG.md).

**Cập nhật:** 13/12/2026

## Đang ở đâu

- Việc chính: nâng cấp chuyển động, vì phim Phá Cự Ly dựng từ bảng 120 hàng xem dở hơn phim cũ.
- Plan đã được người dùng duyệt. **Bước 0 đã xong.** Đang làm Bước 1 và 2.
- Nhánh `nang-cap-chuyen-dong`. Mốc trước khi chuyển thư mục: commit `4852458`.

## Bước tiếp theo

Bước 1 trong plan: làm thước đo ở `js/quality/`, đo Lệch một nhịp và Phá Cự Ly.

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
| 1 | Thước đo chuyển động | Chưa làm |
| 2 | Câu đòn, thử 10 giây | Chưa làm |
| 3 | Nối động tác và lực | Chưa làm |
| 4 | Kimodo, thử 5 động tác | Chưa làm |
| 5 | Cả phim Phá Cự Ly | Chưa làm |
