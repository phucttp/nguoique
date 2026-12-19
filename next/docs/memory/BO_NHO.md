# Bộ nhớ dự án Stickman Shorts Engine

Rà soát ngày 13/12/2026. Người dùng xác nhận toàn bộ Markdown trong dự án là kinh nghiệm và bộ nhớ qua các phiên. Điểm vào là [hướng dẫn đầu phiên](../../../AGENTS.md), `CLAUDE.md` trỏ tới hướng dẫn đó. Các tài liệu còn lại ở bảng cuối. Khi có thêm tệp, bổ sung mục lục cùng bài học và phạm vi áp dụng. Đọc lại tài liệu gốc trước khi đổi thuật toán.

**Mục tiêu là engine tốt hơn, phim chỉ là bài thử.** Lỗi nào tìm thấy cũng ghi vào [sổ lỗi](NHAT_KY_LOI.md).

**Làm phim tay không thì đọc [HE_PHAI.md](../guides/HE_PHAI.md) trước**, nó gom luật dựng của hai phái.

**Làm phim mới thì đọc trước:** [LAM_PHIM_MOI.md](../guides/LAM_PHIM_MOI.md). Chi tiết hơn: [kinh nghiệm làm phim 60 giây](../guides/KINH_NGHIEM_PHIM.md), [ràng buộc đã chốt](../guides/RANG_BUOC_PHIM.md), [phòng phim và các chuyên gia](../guides/PHONG_PHIM.md), [tiêu chí đo](../guides/TIEU_CHI_FLOW.md), [trạng thái](TRANG_THAI.md). Phim `flow` nay là 2.5D một máy liền. Chỗ nào dưới đây nói khác về 2D, cắt cảnh hay K.O. thì theo các tệp này.

## Kinh nghiệm dùng lại từ những phiên trước

- **Biên kịch** ưu tiên ý đồ tác giả. Các gợi ý cũ về mở thật nhanh, thời lượng linh hoạt và K.O. tự động dành cho lời kể chưa có mốc cứng. Với bảng chi tiết, lưu mục tiêu hồi, thứ tự, cả hai vai, mốc máy và hệ quả. Tìm tín hiệu lặp và khoảnh khắc đổi lựa chọn trước khi ráp cảnh. Khi một dòng có nhiều việc, đọc lại lời gốc cả sau khi bộ từ khóa đã chọn được clip.
- **Đạo diễn** xem dáng chính ở cỡ điện thoại trước khi thêm vệt màu. Tránh đổi cỡ hình liên tục khiến người xem khó theo dõi. Giữ mốc nền, trục, điểm đáp và khoảng trống cho đường bay. Khi chuyển từ vật lý sang tư thế diễn, kiểm gốc nhân vật, chân trụ và hướng nhìn cả ở hai hình liền nhau. Xem lại khi tua vì lò xo và lịch hiệu ứng có trạng thái.
- **Động tác, âm thanh và kiểm thử** phân biệt dáng có trong kho với chuỗi diễn đã nối. Ghi nguồn, quyền sử dụng và cách tái tạo mọi gói ngoài. Khớp âm với khung thực sự phát ra sự kiện. Đếm khung xuất theo đồng hồ video, không suy thời điểm chạm từ lúc bắt đầu clip. Báo cáo sạch chỉ phản ánh các điều kiện đã kiểm tra.

## Nâng cấp bảng theo khung

[Bộ đọc](../../js/writer/framewriter.js) nhận TXT hoặc MD có bảng Frame, A, B, Camera. `NextWriter.write` lưu nguồn, mục tiêu, số dòng và các khoảng hình vào `stickman-next/1` với `mode: frames`. [Đạo diễn bảng](../../js/director/frameboard.js) nối các ô, lưu cảnh báo và dùng lịch hình xuất. Lời kể tự do vẫn qua luồng riêng. [Kho diễn xuất](../../js/motion/acting.js) có 15 clip xem riêng và một đoạn nối đường bay. Hướng dẫn thao tác trong [sổ tay kịch bản Next](../guides/HUONGDAN_KICHBAN.md).

Mở **Duyệt kịch bản** sau khi nạp phim, chọn hàng để tua, dùng **Lưu báo cáo** để giữ các mốc thật. JSON `exchange` cũ cũng báo khi kết quả mô phỏng lệch chỉ dẫn né hoặc đỡ. `expect` là điều kiện kiểm thử nghiêm ngặt. Cảnh báo không tự ý sửa kịch bản. Bộ nhận diện theo quy tắc còn có thể bỏ qua hành động phụ. Cần xem hình và nghe lại âm thanh trước khi chốt phim.

## Mục tiêu và lựa chọn đã chốt

- Làm một engine sinh phim hoạt hình người que từ kịch bản tiếng Việt, có thể xem thử, chỉnh phân cảnh và xuất phim dọc. Bản gốc ở Git `972f021` là mốc tham chiếu. Việc phát triển diễn ra trong `next/`, nơi biên kịch và đạo diễn có thể chạy riêng qua dữ liệu phân cảnh.
- Ưu tiên kiếm hiệp 2D nguyên bản. Cho mỗi vai dáng, nhịp và cách dùng khoảng cách dễ phân biệt. Dùng chuyển động thật làm tham chiếu cho trọng tâm rồi phóng đại dáng chính, nhịp giữ, cung và quán tính. Kiểm bóng dáng, khoảng âm và chân trụ ngay cả khi tắt hiệu ứng.
- Dáng nghỉ cần hông cao, lưng gần thẳng và hai bàn chân đặt ổn định. Khi lấy đà, né, đỡ và tiếp đất, gối có thể chùng theo ý đồ. [`Actor.displayJoints`](../../js/character/stickman.js) làm thẳng dáng hiển thị khi nghỉ. Va chạm tiếp tục dùng khung xương mô phỏng.
- Cú kết cần có nguyên nhân đã gieo từ đầu. Cho người xem thấy một thói quen lặp lại, hậu quả của nó và khoảnh khắc một vai nhận ra rồi chọn cách diễn khác. Mỗi pha nên làm rõ ưu thế, vị trí, ý định hoặc hệ quả. Khoảng lặng có thể mang một tín hiệu nhỏ như nhịp thở hay đổi hướng nhìn.
- Trong khung 9:16, giữ một mốc nền và trục trái phải dễ đọc. Dùng `stage` cho cự ly, `rise` cho điểm bật, đỉnh và điểm đáp, `pair` cho hai vai cùng diễn, `decision` cho lựa chọn quan trọng. Chừa phần trên khi có đường bay và mở rộng hình khi hai người đổi bên. Canh tốc độ cắt theo thông tin cần thấy, ưu tiên góp ý giữ trung và rộng ổn định khi trao đổi đòn. Chuyển bối cảnh khi có lý do trong truyện.
- Đạo cụ cần bóng dáng, tín hiệu và vai trò dễ nhớ ngay cả ở cỡ điện thoại. Theo dõi trạng thái lúc xuất hiện, cầm, va chạm và rơi. Dùng âm theo mốc chạm, rời sàn, đáp hoặc đổi ý. `music.acts[].t` là giây video. `lvl: 0` mở khoảng lặng trước khi nhạc trở lại. Giữ nguồn và giấy phép của âm thu và mocap.

## Từ lời kể đến phim

1. **Lời kể hoặc mạch khái quát.** `Screenplay.parse` đọc tiếng Việt theo từ khóa. `NextWriter.write(text)` tạo phân cảnh `stickman-next/1` với số dòng nguồn, hai vai và các nhịp. `NextDirector.compile(story)` dùng Combat V2 và trả lịch sự kiện cùng mốc góc máy. Giữ thứ tự các hành động đã chỉ rõ. Chỉ mở rộng đoạn khái quát theo thời lượng và mức ưu tiên. Câu ngoài phạm vi từ khóa cần được làm rõ trước khi đổi ý đồ. [Hướng dẫn Next](../guides/HUONGDAN_KICHBAN.md)
2. **Chỉ đạo từng khung.** Chuyển sang JSON `events` với `exchange` khi cần chỉnh vai, góc máy, nhịp chờ hay kiểm tra va chạm. `atVideo` là mốc sớm nhất tính theo video. `after` tiếp tục chờ trạng thái cần thiết. `with:true` ghép sự kiện đồng thời. `hit` ghi chỉ dẫn diễn, còn `expect` kiểm kết quả thực tế qua `beatMismatches`. Ưu tiên kiểm tra các nhịp quyết định cốt truyện. [Timeline](../../js/combat/timeline.js)
3. **Các luồng khác.** Studio có dự án `stickman-studio/1`, hai vai, chỉnh dáng, thứ tự, độ cao, đối diễn và chuyển cảnh. JSON `beats[].type` thuộc định dạng Legacy Director Script. Phim Python `ACTS` đi qua `filmgen` và `filmdoctor`. Giữ ý đồ khi bác sĩ phim đề nghị đổi phản ứng hoặc khoảng cách. [Studio](../guides/STUDIO.md) · [Định dạng cũ](../../../KICHBAN.md)
4. **Xem và xuất.** Giao diện Next đọc TXT, MD, phân cảnh JSON và JSON dựng. CLI `python -I -X utf8 tools/film/phim.py films/<tệp> --mp4 out/<tên-mới>.mp4` chạy từ `next/`. MP4 ngoại tuyến 1080×1920 dùng Edge, Playwright và FFmpeg. Mô phỏng ở 60 Hz, số khung xuất theo `fps` trong kịch bản. Khi có yêu cầu 60 giây và 1.800 khung ở 30 fps, đo bằng đồng hồ video có tính slow motion và hitstop. Mức dung sai trong hướng dẫn cũ dành cho bản dựng có mục tiêu thời lượng ước lượng. [Bộ xuất ngoại tuyến](../../tools/film/render_movie.py)
5. **Duyệt phim.** So lời gốc, chỉ dẫn sau sửa và kết quả mô phỏng. Xem các khung trước, trong và sau điểm chạm ở tốc độ thật và cỡ điện thoại. Kiểm vị trí, hướng mặt, chân trụ, tầm tiếp xúc, xuyên người, giật khung, đếm khung và âm thanh. Ghi cảnh thay thế cùng lý do và cập nhật [backlog](ENGINE_BACKLOG.md) nếu engine thiếu khả năng. `#t=` là giờ video, `#st=` là giờ kịch bản, `#cdebug` xem hình học, `#audit` xem sai lệch. Bài kiểm thử gần nhất đạt 209/210. `FILM-02` của Combo Overdrive là lỗi đã được người dùng cho hoãn.

## Kho chuyển động và điểm mở rộng

- [`stickman.js`](../../js/character/stickman.js) giữ khung xương, IK và tư thế. [`moves.js`](../../js/motion/moves.js) nội suy keyframe. [`library.js`](../../js/combat/library.js), [`weapons.js`](../../js/combat/weapons.js) và [`choreography.js`](../../js/combat/choreography.js) giữ các nhóm chuyển động và đạo cụ. `spatial.js`, `contacts.js`, `hit.js`, `physics.js` quản lý hình học, ghim khớp, kết quả chạm và phản ứng. `techlib.js` và `techbrowser.js` phục vụ xem riêng kỹ thuật và ghép chuỗi.
- Next có 74 track BVH ở lần rà soát này. Thêm JSON vào `js/motion/mocap_bvh/`, khai báo nhóm từ khóa và biến thể trong `motions/*.json`, chạy `tools/motion/build_motions.py` rồi mở lại Motion Browser. Giữ kho nền `js/motion/mocap_bvh.js`. Đầu vào FBX cần chuyển sang BVH. Dùng tên mới, metadata nguồn và giấy phép, kiểm trục, tư thế, ghim chân, mốc đáp và lớp nối với chuyển động kế tiếp. [Hướng dẫn BVH Next](../../tools/motion/bvh/README.md)
- Pipeline dò chuyển động từ clip theo màu và phân tích nhịp phim mẫu nằm trong `../tools/roto/` và `../tools/vidbeat.py`. Tư liệu ngang, ít che khuất, màu tách rõ cho kết quả dễ kiểm. Các phép đếm thay đổi khung trong tài liệu là chỉ dấu phân tích, cần xem lại để xác định lần cắt thật.

## Phá Cự Ly

Lần duyệt 13/12/2026 có [biên kịch](../research/PHA_CU_LY_BIEN_KICH.md) và [đạo diễn](../research/PHA_CU_LY_DAO_DIEN.md) đọc độc lập. [Bản tổng hợp](../research/PHA_CU_LY.md) và [bàn duyệt 120 mốc](../research/pha-cu-ly.html) lưu đối chiếu lịch sử của hai phim đầu. Bản JSON 63 nhịp có 12 kết quả khác chỉ dẫn, bảng duyệt trong Next hiện báo đủ 12.

[Nguồn tác giả](../../films/pha_cu_ly_bang.txt) đã sinh bản thử mới `out/Pha-Cu-Ly-120-moc.mp4` qua hai bước biên kịch và đạo diễn. Tệp gốc dừng giữa IV.1, bảng 120 hàng vẫn đủ. MP4 đã đo 1.800 khung, 60 giây ở 30 fps. B rời nền trước A. F1628 cả hai chạm trên cao, đạo cụ rời tay, khựng năm hình. B gượng dậy, khuỵu, nhìn lên rồi ngồi, A quay đi. Gối sau cách nền 4 px tại F1695. Đã kiểm một số hình mẫu. 27 hàng cần duyệt máy hoặc hiệu ứng. Các cảnh diễn theo cặp dùng cả keyframe và kiểm hình học có chọn lọc. Việc chạy đủ 120 hàng chưa xác nhận mọi chi tiết khớp.

Giữ lần B lặp lại tín hiệu, lần A chủ ý chờ rồi né và lần B tự dừng. Kiểm phân biệt “khuỷu tay” với “khuỵu gối” trước khi bỏ dấu. Khóa dáng sau cú đáp và để nhân vật diễn hết thay vì gọi K.O. sớm.

Chỉ đạo của người dùng là làm côn có sức nặng, dao có tốc độ và cú thắng có nguyên nhân. Côn lấy đà bằng thân, vai, hông, vẽ cung rộng rồi thu lực. Dao nhanh nhờ thay đổi khoảng cách, đổi hướng, dáng hạ thấp, lướt ngang, nhảy và dư ảnh. Côn thắng sau khi nhận ra nhịp áp sát lặp lại.

- [Bản 60 giây](../../films/pha_cu_ly.json) có sáu hồi, 30 fps và 1.800 khung. Cú chốt ở bản này diễn sau khi Dao đáp xuống.
- [Bản thử ba đoạn](../../films/pha_cu_ly_vu_dao.json) dài 16 giây. Ba đoạn lần lượt là Dao lách vào, Côn giành lại khoảng cách, rồi cả hai bay lên chạm vũ khí. `staffHeavySweep`, `knifeSlipIn` và `airStaffClash` nằm trong `choreography.js`. Cú cuối kiểm tiếp xúc của hai đạo cụ trên không, sau đó dao rời tay và rơi xuống sân. Cảnh này được duyệt riêng bằng MP4 và test `NEXT-11`.
- Các chi tiết còn cần dựng hoặc kiểm riêng gồm diễn xuất phụ ở hai vai, máy 3/4, orbit, chuyển nét, bóng dài, dư ảnh và lá theo chuyển động. Cập nhật trạng thái kèm bằng chứng khi có bản mới.

## Toàn bộ tài liệu đã đọc

| Tài liệu | Nội dung cần dùng |
| --- | --- |
| [Trạng thái](TRANG_THAI.md) | Bước hiện tại, bước tiếp theo, số nền và bảng tiến độ |
| [Lịch sử trạng thái](LICH_SU.md) | Phần cũ của Trạng thái, chỉ để tra lại |
| [Quyết định đã chốt](QUYET_DINH.md) | Lựa chọn theo ngày, lý do và nguyên nhân Phá Cự Ly dở |
| [Làm phim mới](../guides/LAM_PHIM_MOI.md) | **Đọc đầu tiên.** Bản chắt lọc kinh nghiệm tốt nhất, công thức đòn, luật cũ đã bị thay |
| [Kịch bản tập 2](../../films/soan/tap_2_c.md) | Bảng nhịp bản chốt, thứ đã bỏ, cú cần cải thiện |
| [Hệ phái](../guides/HE_PHAI.md) | **Cách dựng** phim tay không: luật vật lý (cự ly chạm, chịu đòn không lùi, khóa quỹ đạo trên không), luật thời gian (khựng hình, đổi chiều 5–6 giây, giữ dáng kết), bộ hiệu ứng theo phái, khung hình. nối đòn Dẫn → Bạn → Phách, lớp thủ tục `flow.mem` |
| [Ràng buộc phim đánh](../guides/RANG_BUOC_PHIM.md) | Luật đã chốt về máy quay, chuyển động, nhân vật, cách làm và các ý chưa dùng |
| [Kinh nghiệm làm phim](../guides/KINH_NGHIEM_PHIM.md) | Quy trình, khung kịch bản đã được khen, lỗi hay lặp, phần nào đã tự động |
| [Luật chấm phim](../guides/DIRECTOR_BIBLE.md) | Luật PASS/REJECT cho mỗi JSON mới |
| [Phòng phim](../guides/PHONG_PHIM.md) | Phân vai Gemini, Claude, Codex; ba bước họp, duyệt, kiểm tra chéo |
| [Biên bản phòng phim 2](../research/HOP_PHONG_PHIM_2.md) | Gemini soi hình bản 3b, phần kiểm lại và spec chung, chờ duyệt |
| [Biên bản phòng phim 1](../research/HOP_PHONG_PHIM_1.md) | Phản biện và bảng thông số giây 13,0–24,6, chờ duyệt |
| [Tiêu chí phim liền mạch](../guides/TIEU_CHI_FLOW.md) | 9 tiêu chí đo được và phần phải nhìn |
| [Thư viện động tác](../guides/THU_VIEN_DONG_TAC.md) | Các động tác `flow` dùng lại được |
| [Kho chiêu theo phái](../guides/KHO_CHIEU_BANG_PHAI.md) | 25 thức Tinh Túc và Thiếu Lâm, sinh bằng `trang_kho.py` |
| [ChatGPT viết kịch bản](../guides/CHATGPT_VIET_KICHBAN.md) | Hướng dẫn cho ChatGPT viết kịch bản |
| [Sổ lỗi chuyển động](NHAT_KY_LOI.md) | Triệu chứng, nguyên nhân, cách engine xử lý, cách bắt lại, phép đo còn thiếu |
| [Plan chuyển động](../PLAN_CHUYEN_DONG.md) | Cấu trúc thư mục mới, các bước và điều kiện đạt |
| [Biên kịch gốc](../../../BIENKICH.md) | Gu kiếm hiệp, phim tham chiếu, khối nhịp, góp ý về camera, cao trào và nhịp 60 giây |
| [Đạo diễn gốc](../../../DAODIEN.md) | Tọa độ, timeline, nhịp đối diễn, Combat V2, camera, vật lý và audit |
| [Kịch bản đạo diễn gốc](../../../KICHBAN.md) | Định dạng JSON `beats[].type`, seed và luồng Legacy Director Script |
| [Hướng dẫn kịch bản gốc](../../../HUONGDAN_KICHBAN.md) | Luồng lọc lời kể sang Python, cách báo thay đổi và lưu hạn chế |
| [Hướng dẫn động tác và vũ khí gốc](../../../HUONGDAN_DONGTAC_VUKHI.md) | Bản đồ mã, keyframe, đạo cụ gắn khung xương và nhóm kiểm thử |
| [Mocap từ video](../../../HUONGDAN_MOCAP.md) | Chọn clip, tách màu, theo dõi khớp, kiểm overlay và nhập kho |
| [Backlog gốc](../../../ENGINE_BACKLOG.md) | Lịch sử giới hạn, lỗi Combo Overdrive đã hoãn và các mục hoàn thành ở bản gốc |
| [BVH bản gốc](../../../tools/bvh/README.md) | Retarget, chú thích chuyển động, danh mục CMU và thông tin nguồn |
| [README Next](../../README.md) | Điểm vào, biên kịch và đạo diễn độc lập, xuất MP4, mở rộng gói chuyển động |
| [Hướng dẫn kịch bản Next](../guides/HUONGDAN_KICHBAN.md) | TXT, JSON, ví dụ hai vai, điều kiện dựng và luồng Python |
| [Hướng dẫn động tác và vũ khí Next](../guides/HUONGDAN_DONGTAC_VUKHI.md) | Hướng dẫn kỹ thuật kế thừa, thêm thư viện cách điệu và ba nhịp Phá Cự Ly |
| [Điều khiển rối](../guides/DIEU_KHIEN_ROI.md) | Đặt điểm trên người theo khung, dáng có tên, nhịp, tọa độ theo chiều cao người |
| [Studio](../guides/STUDIO.md) | Trình dựng tay, chỉnh dáng, bản nháp, độ cao và xuất events |
| [Backlog Next](ENGINE_BACKLOG.md) | Khả năng hiện hành và các điểm cần hoàn thiện |
| [BVH Next](../../tools/motion/bvh/README.md) | Gói bổ sung, hỗ trợ rig có tiền tố, mốc chuyển động và kiểm thử nhập |
| [Nghiên cứu biên kịch và vũ đạo](../research/BIEN_KICH_VU_DAO_SHORTS.md) | Kiểm lại Liên hoàn cước, nhân quả, mô-típ, đạo cụ, storyboard và cách đo khán giả |
| [Khung dọc 9:16](../research/KHUNG_DOC_9x16.md) | Máy quay, đường bay, đổi cảnh theo hướng và mốc nền |
| [Tư thế hoạt hình 2D](../research/TU_THE_HOAT_HINH_2D.md) | Bóng dáng, khoảng âm, cường điệu, motion chủ đạo và chi tiết phụ trong Hồi quang |
| [Âm thanh](../research/AM_THANH.md) | Cue `mirror`, `breakBeat`, `exhale`, `splash`, phối nhạc và giấy phép |
| [Đối chiếu Phá Cự Ly](../research/PHA_CU_LY.md) | 120 mốc, 13 nhóm chuyển động, sai lệch giữa lệnh và kết quả |
| [Rà soát biên kịch](../research/PHA_CU_LY_BIEN_KICH.md) | Thứ tự tình tiết, mô-típ lặp và lựa chọn cuối của B |
| [Rà soát đạo diễn](../research/PHA_CU_LY_DAO_DIEN.md) | Dáng, bố cục dọc, nhịp hình, âm thanh và các mốc cần xem lại |
| [CHUYEN_DONG_THU_VIEN_VA_YOUTUBE](../research/CHUYEN_DONG_THU_VIEN_VA_YOUTUBE.md) | Nghiên cứu chuyển động từ thư viện và YouTube |
| [LINH_VAT_TINH_CACH](../research/LINH_VAT_TINH_CACH.md) | Nghiên cứu tính cách linh vật |
| [HOP_HOI_DONG_TAP_2](../research/HOP_HOI_DONG_TAP_2.md) | Biên bản hội đồng tập 2 |
