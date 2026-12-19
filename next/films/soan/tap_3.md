# Tập 3: Trương Vô Kỵ một mình đánh Huyền Minh nhị lão

Trạng thái: **TẠM NGƯNG từ 19/12/2026, người dùng muốn làm thư viện đòn trước**. Bản nháp 3, chưa duyệt. Chưa viết mã. Bản nháp 1 (Đại Lý gặp Võ Đang) đã bỏ. Bản nháp 2 bị thay vì lệch nhịp tập 2: có quãng 10 giây gần như không chạm, một bên lấn 7 giây liền.

Người dùng chốt ngày 19/12/2026: sân Võ Đang; Trương Vô Kỵ màu đỏ, có Cửu Dương Thần Công hộ thể và Thái Cực Kiếm màu đỏ cam; Huyền Minh nhị lão là hai người xanh lè; khung 0 là khung trúng đòn, có tiếng đập và tiếng hút; giữ kiểu nhân vật cũ. Vũ khí của nhị lão, độ dài, diễn biến bên dưới là đề xuất.

## Ba người

| | Trương Vô Kỵ (`a`) | Lộc Trượng Khách (`b`) | Hạc Bút Ông (`c`) |
|---|---|---|---|
| Màu | Đỏ, khí đỏ cam | Xanh lục lạnh | Xanh lục lạnh, sáng hơn chút |
| Vũ khí | Thái Cực Kiếm, một tay | Gậy dài đầu sừng hươu | Hai bút ngắn mỏ hạc |
| Cách đánh | Tròn, chậm, mượn lực | Nặng, quét rộng, tầm xa | Nhanh, áp sát, chọc tầm cao |
| Chiêu riêng | Cửu Dương hộ thể: quầng khí đỏ cam ôm thân, chỉ bùng lúc bị đánh | Huyền Minh Thần Chưởng: khí lạnh xanh, sàn đóng băng | Như bên trái |

Nhị lão phân biệt bằng dáng vũ khí, không bằng màu.

## Luật cho trận một đánh hai

- Không ai đứng chờ lượt. Người không ra đòn phải đang vòng ra sau, đang đỡ dậy, hoặc đang gom khí.
- Mỗi lúc chỉ có một điểm chạm chính để mắt theo.
- Vô Kỵ ở giữa thì hai người hai bên. Không để ba thân chồng lên nhau quá nửa giây.

## Bảng nhịp, khoảng 31 giây

Nhịp lấy theo tập 2: mỗi nhịp chừng 2,4 giây, đổi bên lấn liên tục, quãng không chạm dài nhất 3 giây. Cột "Mượn" là hàm trong `tap_2_c.py` hay `tuyet_chieu.py` dùng làm mẫu giờ và dáng, phải sửa lại cho vũ khí và ba người.

Thanh kiếm cắm sẵn giữa vòng thái cực từ khung 0.

| Giây | Ai lấn | Việc xảy ra | Đất và vật | Mượn |
|---|---|---|---|---|
| 0 tới 1,5 | Nhị lão, rồi Vô Kỵ | Khung 0: hai chưởng xanh đập vào ngực và lưng, quầng đỏ cam bùng. Tiếng hút, dính chưởng, nổ, nhị lão văng hai phía | Nửa sàn đóng băng, nửa rạn đỏ | mới |
| 1,5 tới 3,4 | Nhị lão | Gậy quét ống, bút chọc tám cú cách nhau 0,13 giây, hai cú cuối trúng thật | Bụi chân lùi | `lien_quyen` |
| 3,4 tới 5,2 | Vô Kỵ | Tay không gạt bút, chụp cổ tay Hạc, quăng vào người Lộc | Đèn đá thứ nhất vỡ | quăng trong `kim_than` |
| 5,2 tới 7,5 | Lộc | Bốn gậy nặng đều hụt sát người, Vô Kỵ lùi dần về vòng thái cực | Lan can, đèn đá thứ hai vỡ | `ne_quyen` |
| 7,5 tới 8,5 | | Lưng chạm chuôi kiếm. Rút kiếm, một hơi lặng | Vệt đỏ cam đầu tiên | `bai_vi` |
| 8,5 tới 11 | Vô Kỵ | Dính gậy, dẫn vòng, cho gậy đập trúng đôi bút. **Nhị lão đánh trúng nhau lần 1** | Lá tùng xoay theo kiếm | mới |
| 11 tới 13 | Nhị lão | Đổi bài: một trước một sau, đánh cùng lúc. Vô Kỵ trúng cả hai | Sàn nứt | |
| 13 tới 15,5 | Cân, rồi Vô Kỵ | Kiếm đỡ hai phía, mười hai chạm liền. Gậy trúng Hạc, **lần 2** | Tia lửa | `doi_cong` |
| 15,5 tới 17,5 | Nhị lão | Đứng chồng lưng dồn chung một chưởng, sóng lạnh đập trúng | Vệt băng dài | |
| 17,5 tới 20,5 | | Băng leo lên người, quỵ một gối, im, tiếng tim. Đốm đỏ cam ở bụng lan ra lưỡi kiếm, băng tan | Băng, rồi hơi nước | `rong_nuot_ho` |
| 20,5 tới 23 | Vô Kỵ lật | Nhị lão tưởng ăn chắc, lặp lại cú hai chưởng của khung 0. Vô Kỵ lách ra, **hai chưởng đập vào nhau** | Sàn đóng băng quanh nhị lão | |
| 23 tới 27,5 | Vô Kỵ | Kiếm vẽ vòng lớn cuốn hết khí lạnh, trả lại một nhát, cú chót | Sàn vỡ mức 4, chim bay | |
| 27,5 tới 29,5 | | Cắm kiếm lại giữa vòng, giữ dáng. Nhị lão quỵ hai bên | Bụi lắng | kết tập 2 |
| 29,5 tới 31 | | Nhị lão gượng dậy, lao vào, chưởng chạm: đúng khung 0 | Nối vòng lặp | |

**Vì sao Vô Kỵ thắng:** nhị lão luôn đánh cùng lúc. Khung 0 gài thói quen đó, giây 8,5 và 15 cho thấy nó có thể bị lợi dụng, giây 20,5 nó hại chính họ.

## Phần engine phải làm trước

1. **Người thứ ba.** `flow` đang ngầm hiểu chỉ có hai người: `js/motion/flow.js` có 17 dòng tìm đối thủ bằng "người kia", thêm `autocam.js` (khung hình), `phep.js`, `linh.js`, `duel.js`. Cần cho mỗi đòn ghi rõ đánh ai, không ghi thì giữ cách cũ để phim cũ không đổi.
2. **Khung hình ba người** trong 9:16: không thu nhỏ người quá, nên ưu tiên cặp đang chạm, người thứ ba được phép ra ngoài mép.
3. **Kiếm thẳng một tay**, gậy đầu sừng hươu, đôi bút mỏ hạc.
4. **Quầng Cửu Dương, khí lạnh, băng trên sàn và trên người, băng tan.** Không chớp trắng cả màn hình.
