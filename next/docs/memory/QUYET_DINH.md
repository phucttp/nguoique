# Quyết định đã chốt

Mỗi mục ghi ngày, quyết định, lý do. Mục mới ở trên cùng. Khi đổi ý, thêm mục mới và ghi rõ mục cũ bị thay.

## 19/12/2026

- **Chốt tập 2 ở bản 28** (`tap_2_c`). *Người dùng chốt.* Thay cho `tap_2` bản 2 và bản v3.
- **Bỏ bản v3.** *Người dùng chê và giao xóa bản không dùng.* Kịch bản, mã, biên bản hội đồng của v3 đã xóa.
- **Nhạc nền kiểu D:** dàn trống Nhật tự dựng, thêm câu đàn gảy tự tạo. *Người dùng chọn D.* Bỏ A, B, C.
- **Tiếng đòn và gió phải to hơn nhạc.** *Người dùng chốt*, vì hay mở âm nhỏ.
- **Combo phải nhiệt như pha đấm:** dày, lấn tới, đối thủ lùi, cú cuối trúng thật. *Người dùng chốt, thay cho ý "đứng tại chỗ đá ba cú, đỡ hết".*
- **Tập 3 có ba món mới:** bụi chân đa dạng, trúc rung theo lực nổ, đổi góc máy. *Gemini góp ý, người dùng đồng ý.*

## 18/12/2026, rạng sáng

- **Làm lớp thủ tục cho engine.** *Người dùng chốt, rồi đi ngủ và giao làm hết.* Đã thêm `flow.mem`.
- **Trả máy quay về Auto-Camera**, bỏ mốc tay ở 9 nhịp. *Người dùng đồng ý.* Giật máy từ 20 khung còn 1.
- **Hồi 2 nối đòn theo Dẫn → Bạn → Phách.** *Người dùng đồng ý dùng tám chữ quyết.*
- **Nhịp 8 đổi vai:** tàn ảnh và lướt sau lưng là khinh công nên thuộc về Đỏ, Xanh đạp hậu. *Claude đề xuất, người dùng đồng ý, chưa xem hình.*

## 17/12/2026, tối (sau khi người dùng chê bản 2)

- **Đổi chiều mỗi 5–6 giây, siết luật T1 từ 8 xuống 6 giây, bỏ ngoại lệ cho mạch cuối.** *Người dùng chốt, đè lên luật cũ.* Số liệu người xem: phần lớn chỉ xem khoảng 35% đầu, một bên thắng lâu là mất người xem. Áp cho cả phim, không riêng đoạn đầu.
- **Luật nền cho cả loạt: khinh công đổi hướng được khi còn chạm đất, bật lên rồi thì quỹ đạo khóa cứng.** *Người dùng chốt.* Đây là thứ phân định Cái Bang với Thiếu Lâm và là lời giải cho câu "dựa vào đâu Xanh thắng": Xanh tự tạo tình huống ép Đỏ phải rời mặt đất. Bốn bước bắt buộc ghi ở [DIRECTOR_BIBLE.md](../guides/DIRECTOR_BIBLE.md).
- **Dựng từng nhịp một, cắt theo tình tiết, gửi người dùng duyệt rồi mới làm tiếp.** *Người dùng yêu cầu để giảm tải máy.* Dùng `films/soan/tap_2.py <ra.json> --chi <tên_nhịp>` rồi `chup_khung.py`, không chạy `lam_phim.py` cả phim mỗi lượt.

- **Bản sắc hai phái, người dùng chốt.** Thiếu Lâm: thân nặng, vững như tượng, bộ pháp cắm rễ, kình nặng và nội lực, thắng bằng áp chế, không đuổi không nhảy. Cái Bang: khinh công, bật cao, thân pháp uyển chuyển, ưu phá thế và đánh yếu huyệt. *Bản ghi trước của Claude viết ngược hai phái, đã bỏ.*
- **Cấm phóng chưởng từ xa.** Khoảng cách vượt bằng khinh công và cước pháp, đòn phải chạm thật ở tầm gần. Mỗi pha lớn có chuỗi: bật lên hoặc hạ tấn → vận kình → lao vào cận chiến.
- **Linh thú không phải đòn đánh và không đi theo đòn.** Nó chỉ hiện để báo cường hóa trước bí kỹ, rồi để lại hào quang ở đúng bộ phận được cường hóa. Dạng gọn nhất: con nhỏ xoay quanh bộ phận đó (`kieu='quanh'`, viết mới tối nay). Chiêu lẻ thì bỏ hẳn linh thú.
- **Bỏ rồng ở khung mở màn.** Thay quyết định sáng 17/12 ("Rồng có ngay khung đầu").
- **Thần Long Bãi Vĩ đổi từ đòn quét chân sang chưởng.** Nguyên tác là chưởng, và Cái Bang không dùng cước pháp.
- **Cái Bang lấy màu cây trúc** (`#86b02a`) cho khí và trận pháp, vì bổng pháp là gậy trúc. Linh thú giữ màu của chính nó (hổ vàng, rồng cam), không đổi theo phái.
- **Nâng nhân vật lên trong khung** (`tall.y = 400`). YouTube Shorts che 1/4 đáy màn bằng tên kênh, để nguyên thì phần sàn có phối cảnh 3D nằm hết trong vùng bị che.
- **Sửa ngưỡng DIRECTOR_BIBLE cho đúng loại phim.** `N1` đọc dải phim tự khai (`muc.dai`), tập 2 khai `[22,32]`. Thêm mục "Phim tay không". Trước đó `N1 ★` và `T2 ★` đều không thể đạt nên phim không bao giờ PASS được.
- **Không xuất MP4 trừ khi người dùng bảo.** Người dùng xem thẳng JSON trên `index.html`.

## 17/12/2026

- **Làm clip mới, không sửa clip cũ. Combat khoảng 30 giây, đánh tổng lực.** *Người dùng chốt.* Phần đánh của clip trước dài quá. Mục tiêu 70% người xem ở lại.
- **Tập 2 đánh tay không, dùng hiệu ứng môn phái: Thiếu Lâm đấu Cái Bang.** *Người dùng chốt.* Mỗi phái có bộ chiêu riêng dựng từ ảnh storyboard 10 khung nền trắng.
- **Codex viết kịch bản theo khung có sẵn, Gemini chê hình và vẽ ảnh chiêu, Claude viết mã.** *Người dùng chốt.* Khi bị chê thì họp hội đồng đánh giá rồi mới sửa.
- **Rồng có ngay khung đầu, hổ để dành cho cú chốt, hổ đụng rồng giữa trận.** *Người dùng duyệt ba chỗ sửa này ở kịch bản bản 1, bản 2 giữ lại.*
- **Cú đá xoay phải chậm hơn một chút để đọc được**, riêng lúc bung chân vẫn nhanh. *Người dùng xin.* Số nằm ở `XOAY` trong `la_han_quyen.py`.
- **Đưa mã lên GitHub, repo `nguoique`.** *Người dùng chốt, repo đang Public.* `anh/`, `logo/`, nhạc và video vẫn để ngoài.

## 13/12/2026

- **Phân tích phim là để engine tốt hơn, không chỉ để phim này tốt hơn (14/12/2026).** *Người dùng chốt.* Mọi lỗi chuyển động và cách xử lý ghi vào [NHAT_KY_LOI.md](NHAT_KY_LOI.md). Ưu tiên sửa mặc định của engine, rồi mới tới ghi tay trong kịch bản.
- **Phân vai mới: Gemini lo hình ảnh và viết spec, Claude dựng kiến trúc và biên đạo logic, Codex chỉnh thông số và gỡ lỗi trong kho mã.** *Người dùng chốt.* Thay phân vai ở mục "Phòng phim bốn vai" bên dưới. Chi tiết ở [PHONG_PHIM.md](../guides/PHONG_PHIM.md).
- **Duyệt spec phòng phim 1, trừ việc đổi đường bay ở giây 18,79.** *Người dùng đồng ý với Claude.* Chỉ đổi khựng, zoom, giật máy, hiệu ứng. Biên bản: [HOP_PHONG_PHIM_1.md](../research/HOP_PHONG_PHIM_1.md).
- **Gemini là người phản biện thứ ba.** *Người dùng chốt.* Góp ý đầu tiên đã làm là neo bóng đổ dưới bàn chân.
- **Ràng buộc làm phim gom về một chỗ:** [RANG_BUOC_PHIM.md](../guides/RANG_BUOC_PHIM.md). *Người dùng yêu cầu ghi lại hết.* Đổi luật thì sửa ở đó và thêm một dòng ở đây.
- **Phòng phim bốn vai.** *Người dùng đưa quy trình.* Codex giữ ba vai biên đạo, camera, đạo diễn và phản biện. Claude viết mã. Họp spec, người dùng duyệt, rồi mới viết mã. Chi tiết ở [PHONG_PHIM.md](../guides/PHONG_PHIM.md).
- **Auto-Camera dùng chung cho mọi trận, chỉ ghi tay cú xoay đắt nhất.** *Người dùng đưa lời khuyên về camera và hỏi chọn cách nào, Claude đề xuất cách này.* Chờ người dùng duyệt qua video so sánh.
- **Chuyển cả hệ phim `flow` sang 2.5D**, thay cho hướng 2D trước đây. *Người dùng chốt* sau khi xem thức Thái Sơn Áp Đỉnh. Bản đầu của phim chính bị chê đơ, nên mọi thay đổi cách vẽ phải so video ngắn trước.
- **Bối cảnh Kim Dung, Đỏ là Tinh Túc, Xanh là Thiếu Lâm.** *Người dùng chốt.*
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

## Thế cầm côn và ngã dậy, 14/12/2026

Người dùng chốt: ngã thì không ôm vũ khí hai tay, đứng dậy phải mất thời gian và chống tay. Côn có ba tầng thượng, trung, hạ và cầm một tay hoặc hai tay tùy lúc. Côn vẽ lại theo bảng `anh/ThieuLam`, vũ khí phải đẹp hơn.

- Làm thành luật mặc định của engine (`HOLD`, `downs`, `palm` trong `flow.js`), phim chỉ ghi `g` khi muốn khác.
- Bộ ảnh không có cảnh người cầm côn té rồi dậy, nên bài `chong_day` là thiết kế riêng, góp ý từ Gemini và Codex.
- Gemini đề nghị khóa lại tay thứ hai vào côn ở các khung một tay. Không theo, vì trái ý người dùng.
