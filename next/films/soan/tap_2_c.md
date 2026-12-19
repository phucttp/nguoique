# Tập 2: Thiếu Lâm đấu Cái Bang, bản chốt

Người dùng chốt ngày 19/12/2026, bản xuất thứ 28. Video: `out/tap_2_c_ban28.mp4`, 41,2 giây, 9:16, 60 fps. Video không nằm trên GitHub.

- **Nguồn soạn:** `films/soan/tap_2_c.py`. Tệp này lấy nhịp và hàm từ `tap_2_b.py`, `tap_2.py`, nên không được xóa hai tệp đó.
- **Phim:** `films/tap_2_c.json`. **Nhạc:** `films/tap_2_c_nhac.json`, `films/tap_2_c_trong.json`.
- **Dựng lại:** `python -X utf8 tools/film/lam_phim.py tap_2_c` (chừng 3 phút).
- **Xuất video:** `python -X utf8 tools/film/xuat_tap.py tap_2_c out/ten_moi.mp4`

## Câu chuyện

Đêm trăng, sân đá trong rừng trúc. Xanh (Thiếu Lâm) nặng, chắc, đòn nào cũng làm nứt sàn. Đỏ (Cái Bang) nhẹ, nhanh, khinh công, né để lại tàn ảnh. Không dùng chưởng bắn xa, không chữ, không lời.

Đỏ thắng mở màn bằng cú đá xoay. Cuối phim Đỏ tung lại đúng cú đó, lần này Xanh đứng tấn chờ sẵn và chụp được chân. **Xanh thắng vì bắt bài, không phải vì bỗng dưng mạnh lên.**

## Bảng nhịp

Giờ kịch bản, video trễ hơn tối đa khoảng 0,2 giây vì có khựng hình và quay chậm.

| Giây | Nhịp (tên hàm) | Ai lấn | Diễn biến |
|---|---|---|---|
| 0–5,1 | `phi_long` | Đỏ, rồi Xanh trả | Xanh lao tới đấm, Đỏ xoay lưng đạp trúng ngực. Đỏ đuổi theo bay đạp, Xanh lộn thoát, gót bổ nứt sàn. Bốn cước liền cùng một chân, xoay lưng đạp bụng, quét ống, đá mặt, chỏ lên cằm. Xanh lao ngược lại đẩy hai tay vào ngực |
| 5,1–7,7 | `dan_ban_phach` | Xanh | Bốn đấm liên hoàn, rồi hạ tấn xốc Đỏ bay lên. Đỏ mượn lực lộn vòng, bổ gót xuống gáy |
| 7,8–9,1 | `lien_quyen` | Đỏ | Tám đòn tay cách nhau 0,13 giây, hai cú cuối trúng thật |
| 9,1–11,2 | `ngu_cuoc` | Xanh | Năm cú đá, mỗi cú một bước ép tới |
| 11,3–13,5 | `bai_vi` | Đỏ | Xanh đấm hụt hai cú lớn, Đỏ chui qua cánh tay đấm vào ngực hở. Hai bên tách ra tụ kình |
| 13,6–15,1 | `quet_tra` | Đổi | Xanh quét sát đất, Đỏ nhún qua rồi đạp xuống. Xanh xoay lưng đạp trả |
| 15,1–16,5 | `doi_cuoc` | Cân | Ống chân chạm nhau ba lần, bàn chân đạp thẳng vào nhau |
| 16,5–19,2 | `ne_quyen` | Xanh | Sáu quyền cực nặng đều hụt. Đỏ né bằng tàn ảnh, né luôn cú nện và cú bổ gót làm nứt sàn |
| 19,3–21,2 | `la_han_lien_cuoc` | Xanh | Bốn cú đá lấn tới, cú hụt thành đà xoay lưng tống gót |
| 21,2–23,1 | `do_lien_cuoc` | Đỏ | Bốn thế đá trên không, Xanh cày gót lùi nửa sân |
| 23,1–25,4 | `doi_cong` | Cân | Áp sát đổi mười hai đòn |
| 25,4–27,1 | `dap_tay_len_troi` | Xanh | Đỏ đạp lên tay Xanh bật qua đầu, Xanh hất gót ra sau bắt trúng giữa trời |
| 27,1–31,1 | `rong_nuot_ho` | Đỏ, Xanh gỡ | Rồng và hổ hiện ra. Đỏ leo lên bổ chỏ cùng thanh long, Xanh đỡ mà khuỵu, đất lún. Xanh hất văng rồi quỳ thở |
| 31,1–38,5 | `kim_than` | Xanh thắng | Đỏ chạy đà bay tới đá hết sức, Xanh chụp chân, bị ủi lùi. Quăng lên trời, giậm bể đất phóng theo, bổ gót dìm Đỏ lún đất, ghì cổ đấm bảy cú, vận hổ, cú chót |
| 38,5–hết | Kết | | Xanh nhảy ra, chắp tay. Giữ dáng |

## Đã thử rồi bỏ, đừng làm lại

| Bản | Vì sao bỏ |
|---|---|
| tập 2 bản 1, bản v3 | Giật, đơ, ít dáng, ít chạm. Người dùng chê "kỳ lắm" |
| Mở màn bốn thế đá lộn nhào (bản 22) | Loạn, nhanh, khó nhìn |
| Đứng yên đá ba cú, Xanh đỡ hết (bản 23) | Chậm nhịp, chưa đã |
| Nhạc nền A, B, C | Người dùng chọn D, dàn trống tự dựng, sau thêm câu đàn |

## Cú cần cải thiện

Chưa sửa trong tập 2. Người dùng đã chốt tập 2, phần này để dành cho engine và tập 3.

**Đã thấy trên hình**

| Giây | Chỗ | Vấn đề | Hướng sửa |
|---|---|---|---|
| 6,2–6,5 | Xanh hạ tấn xốc đòn (`dan_ban_phach`) | Hai người chồng lên nhau chừng 0,3 giây | Đặt lại chỗ đứng rồi ghi `giu_cho=True` |
| 34,2 | Cú bổ gót trên trời (`kim_than`) | Bàn chân lọt ra sau người Đỏ trước khi chạm | Dời Đỏ hoặc đổi lớp vẽ chân |
| 7–25 | Khúc giữa | Đều tay, hai bên trả qua trả lại nhiều lượt (Gemini chê) | Bớt nhịp, chen một lúc chậm có lý do |

**Máy đo được, chưa soi từng cú bằng mắt.** Khâu tự canh đã kéo người tới mức trần 150 px, là dấu hiệu dễ bị giật hoặc chồng người:

| Nhịp | Giây trong nhịp | Ai bị kéo |
|---|---|---|
| `doi_cong` | 0,67 tới 1,98, tám lần | Cả hai, kéo qua kéo lại. Nặng nhất, nên sửa đầu tiên |
| `lien_quyen` | 0,59 và 0,99 | Đỏ |
| `dan_ban_phach` | 1,09 (Xanh), 1,91 (Đỏ, 141 px) | Cả hai |
| `dap_tay_len_troi` | 1,08 | Xanh |
| `rong_nuot_ho` | 2,67 | Đỏ |

**Luật máy còn rớt** (`lam_phim.py`, 19/12/2026): N4 nhanh chậm mới gấp 1,8 lần, N5 quãng thở sau đòn nặng 2/3, T1 khúc kết Xanh áp đảo hơn 6 giây, T4 nửa đầu Xanh trúng 7 Đỏ trúng 10, K1 người ra ngoài khung 10 lỗi, L2 phản lực 16 lỗi, L3 chạm thật 13 lỗi, L4 giật khớp 12 lỗi. Phim được khen vẫn rớt vài luật, nên đọc để tìm chỗ soi, đừng chạy theo số.

**Người dùng chốt làm ở tập 3:** bụi chân mỗi pha một kiểu, trúc rung và lá bay theo lực nổ, có đổi góc máy.

**Chưa chốt, chờ biểu đồ giữ chân của tập 2:** rút còn 30 tới 33 giây, thêm vệt kéo dãn ở cú nhanh (thêm ít, vì người dùng từng chê nhanh quá khó nhìn).
