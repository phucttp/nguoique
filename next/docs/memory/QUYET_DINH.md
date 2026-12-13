# Quyết định đã chốt

Mỗi mục ghi ngày, quyết định, lý do. Mục mới ở trên cùng. Khi đổi ý, thêm mục mới và ghi rõ mục cũ bị thay.

## 13/12/2026

- **Không vẽ bàn tay có ngón, giữ đầu nét tròn.** *Người dùng xem bản thử rồi bỏ.* Động tác nắm và chống đọc qua dáng tay, không qua ngón.
- **Làm chậm nhịp bằng lệnh trong kịch bản, không viết lại số khung.** *Người dùng thấy động tác nhanh quá khó nhìn.* `Nhịp phim` giãn cả bảng, `Nhịp F…` giãn riêng một đoạn. Phim dài ra theo.
- **Trong đòn, rối chỉ kéo khoảng 70–85%, phần còn lại là động tác thư viện.** *Người dùng chốt kết hợp hai bên.* Điểm chạm vẫn theo đúng 100%.
- **Cú lăn dựng lại bằng cách tính, chưa cần Mixamo.** Thân cuộn, điểm thấp nhất luôn tựa sàn, 8 mốc dáng. Bản cũ đầu chui dưới sàn và chân duỗi như trồng chuối.
- **Mỗi đòn có bốn mốc: lấy đà, chạm, vượt đà, thu thế.** *Người dùng đưa góp ý.* Engine tự thêm để biên kịch không phải viết. Đòn bị đỡ chỉ lún tối đa 11 px thay vì 10–20%, lún nhiều hơn thì xuyên qua vũ khí.
- **Rối lo đòn, đỡ, chạm và tạo dáng. Thư viện chỉ làm nền và lo đi, chạy, lăn, té.** *Người dùng chốt.* Chưa tải Mixamo. Làm rối hết giây 10–20 rồi mới xem còn thiếu động tác nền nào.
- **Biên kịch đặt được từng điểm trên người, kiểu điều khiển rối.** *Người dùng chốt.* Động tác có sẵn là nền, điểm đặt đè lên, vì chỉ kéo điểm thì người cứng và mất trọng lượng.
- **AI viết 3–4 dáng chốt, engine nối mượt.** *Người dùng đưa góp ý.* Sáu dây chính là hông, đầu, hai tay, hai chân. Tọa độ theo chiều cao người, gốc ở hông. Vẫn cho đặt từng khung khi cần.
- **Lúc chạm thì ghi điểm trên người kia, không ghi tọa độ số.** Đối thủ nhích thì tọa độ số làm đòn trượt.
- **Tìm kiếm và soi ảnh giao Codex CLI.** *Người dùng chốt.* Chụp khung bằng script, Codex chỉ đọc và trả lời bằng chữ.
- **Mixamo trước, Kimodo sau ở Bước 4.** *Người dùng chốt.* Adobe cho dùng miễn phí bản quyền trong phim thương mại, cấm phát tán tệp gốc và cấm dùng để huấn luyện AI. Vì vậy không đưa tệp Mixamo lên repo công khai. Các ý này lấy từ kết quả tìm kiếm, chưa đọc được trang gốc vì Adobe trả 403. Cần đọc điều khoản trong trình duyệt trước khi tải.
- **Đòn phải hụt thì dùng khoảng cách hoặc hạ người thật**, không tắt phép đo va chạm. Cách né không thoát được thì diễn thử đổi sang lùi né.
- **Ba chỗ còn phụ thuộc ngược, giữ nguyên ở Bước 0** để không đổi cách chạy: `core/world.js` gọi `FrameBoard`, `core/script.js` và `motion/motioncast.js` gọi `Studio`. Gỡ khi sửa tới phần đó, mã mới không thêm chỗ nào nữa.
- **`studio.js` nằm ở `director/`** vì nó dựng phim, chỉ bảng điều khiển `studiopanel.js` nằm ở `ui/`.

- **Thử 10 giây trước khi làm cả phim.** Dùng giây 10–20 của Phá Cự Ly, đặt cạnh bản cũ. Người dùng thấy hơn hẳn mới làm tiếp. *Người dùng chốt.*
- **Chia mã theo thư mục module, có thư mục tài liệu và bộ nhớ** để phiên sau đọc là biết dự án đang ở đâu. *Người dùng yêu cầu.*
- **Giữ `<script>` thường, chưa dùng ES module.** Engine mở thẳng bằng `file://`, trình duyệt chặn ES module ở đó. Thứ tự nạp chỉ khai báo trong `index.html`. *Đề xuất.*
- **Kimodo là luồng sinh động tác đầu tiên để thử.** Nhận câu tả, dáng chốt và đường đi, repo ghi dưới 3 GB VRAM khi bộ đọc chữ chạy CPU. Chưa cài, chưa thử. *Người dùng chốt hướng.*
- **HY-Motion để dự phòng.** Các nguồn ghi 24–26 GB VRAM, máy này có 4 GB. *Đề xuất.*

## Nguyên nhân Phá Cự Ly dở

Đọc mã `7dd084f` và so khung hình với *Lệch một nhịp*, *Hồi quang*:

- `frameboard.js` tạo đòn đánh không có `target` và `hit`, nên bỏ qua canh tầm và phản ứng của Combat V2. Mọi đòn đặt `hitstop: 0, shake: 0`.
- Mỗi hàng là một động tác riêng dài 0,5 giây. Đòn dài hơn bị ép ngắn.
- Nhiều câu tả động tác côn chỉ chọn dáng đứng thế.
- Không có `target` thì `duelCommit` cũng bỏ qua, nên mất phần lấy đà và lao cả người.
- Đo lại: nhân vật cao khoảng 20% khung, ngang phim cũ. Nhận xét “nhân vật nhỏ” trước đây là sai.
