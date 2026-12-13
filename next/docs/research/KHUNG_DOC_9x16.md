# Dàn cảnh dọc cho Lệch một nhịp

Ở bản đầu, Đỏ và Xanh đổi bên ba lần nhưng chỉ chạm một phần ba trên của hình trong đoạn kết. Muốn người xem cảm được độ cao, hãy để họ nhìn thấy điểm cất chân, đỉnh quỹ đạo và nơi đáp trong cùng một khung. Nhân vật đứng dưới là thước đo chiều cao cho người đang bay.

![Bốn cặp khung cùng nhịp kể. Hàng trên là bản cũ, hàng dưới là bản dọc mới.](lech-mot-nhip-so-sanh.jpg)

Các cột lần lượt là lần chạm đầu, Xanh đổi bên, Đỏ bắt chước và khoảng lặng trước khi Đỏ đổi ý. Hai hàng lấy theo sự kiện vì thời lượng hai phim khác nhau.

## Thiết kế cho chiều cao

- **Giữ một mốc đứng yên.** Trong khung dọc, lia nhanh theo chiều ngang dễ khiến mắt mất dấu. Vertical Film Festival khuyến khích tìm đường nét thẳng đứng và bố cục trực tiếp cho 9:16. Ở phim này, thân tre dẫn mắt lên, thác dẫn mắt xuống, mặt hồ cho biết quãng rơi còn lại. [Vertical Film Festival · Shot Composition](https://verticalfilmfestival.org/9-16-tips-and-tricks/)
- **Đổi cỡ cảnh theo điều người xem cần thấy.** Quy trình layout của Disney kết hợp sắp đặt nhân vật, cảnh trí và máy quay từ storyboard. Ở đây, khung rộng cho thấy cả quỹ đạo, khung gần cho người xem thấy Đỏ buông tay. Giữ một cỡ máy suốt phim sẽ làm một trong hai khoảnh khắc khó đọc. [Disney Animation · Layout & Final Layout](https://www.disneyanimation.com/process/layout/)
- **Đổi cảnh theo chuyển động.** Dựng liên tục giữ hướng di chuyển trên màn hình để người xem nhận ra quan hệ không gian. Trong bản này, lúc Đỏ đi từ phải qua trái và bay lên, màn sương cũng đi lên. Xanh vẫn đứng ở mặt hồ, trăng cùng vị trí, nền tre tan dần để lộ thác. Hai người đổi bên ngay trước mắt người xem. [HSM University · Continuity editing](https://www.hsmuniversity.org/us/course/film-101-introduction-to-film-studies/lesson-6-editing-i-continuity-editing)

## Xem lại theo thời gian video

| Mốc | Điểm cần nhìn | Quyết định dựng |
|---|---|---|
| 1,00–2,50 s | Xanh từ dưới lên trên rồi sang trái | Tiêu đề bắt đầu tan ở 1,05 s và biến mất trước khi Xanh tới vùng chữ. |
| 7,13–7,87 s | Đỏ lặp lại đường bay của Xanh | Chuyển rừng tre sang thung lũng trong 44 khung. Trời, đá và tre dịch ngang lần lượt 3,5%, 11% và 17% theo máy. |
| 11,50–12,43 s | Xanh đi ngang khoảng sáng bên thác | Giữ nguyên cảnh để so sánh với chuyển động lúc mở phim. |
| 17,95–21,03 s | Đỏ lấy hơi, ngẩng lên rồi đứng yên | Máy tiến gần, trở lại bố cục hai người. Khoảng trống ở giữa là chỗ khán giả chờ hai nhân vật gặp nhau. |
| 23,60–25,77 s | Hai người lên cao rồi tách thành hai tầng | Giữ mặt hồ trong hình đến khi nước bắn. Chữ K.O. xuất hiện sau khi Đỏ đáp. |

## Đo lại

| Chỉ số | Bản trước | Bản dọc mới |
|---|---:|---:|
| Thời lượng ở 60 fps | 27,92 s | 29,72 s |
| Zoom trung bình theo khung | 0,890 | 0,777 |
| Số đoạn có tâm đầu ít nhất một người trong 1/3 trên | 1 | 4 |
| Thời gian trong vùng đó | 141 khung · 2,35 s | 312 khung · 5,20 s |

Đo trên mô phỏng dựng lại bản trước và bản hiện tại. Chiếu tọa độ đầu qua máy ở từng khung video, đếm một lần nếu có ít nhất một tâm đầu cao hơn đường y = 640 trên hình 1080 × 1920. Mức giảm zoom khoảng 13% là trung bình cả phim. Bốn đoạn là mục tiêu riêng của kịch bản này. Chưa có dữ liệu giữ chân khán giả.

## Dùng cho phim tiếp theo

Trong [kịch bản Python](../../films/lech_mot_nhip.py), đặt `LANDSCAPE = 'grove'` hoặc `'falls'` để chọn cảnh mở đầu. Dùng `landscape='falls'` hoặc `'grove'` ngay trong một nhịp để đổi nền khi hành động bắt đầu. Hai cảnh là hai góc nhìn chung một hồ, dùng chung mặt đất. Tre ở đây là lớp nền xa, vì vậy cảnh này không có tương tác bám và bẻ thân tre. Để dùng rừng tre tương tác cũ, bỏ `LANDSCAPE`.

| Lệnh máy | Zoom đích | Khi nào dùng |
|---|---:|---|
| `cam='stage'` | 0,68 | Đọc khoảng cách và hướng chạy |
| `cam='rise'` | 0,76 | Đọc quỹ đạo bay và điểm đáp |
| `cam='pair'` | 0,82 | So hai dáng đối xứng |
| `cam='decision'` | 1,10 | Chú ý vào người đang đổi ý |

Máy có thể lùi thêm để giữ hai người trong khung. `height` trên nhịp `crossOver` thay đổi quỹ đạo và thời gian bay. Chạy lại `tools/film/phim.py` để cập nhật nhạc theo video. Kiểm tra lại ở cỡ điện thoại, nhất là đường bay qua chữ, độ tương phản trên nền trăng và phần giao diện có thể che mép phải.
