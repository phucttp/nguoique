# Sinh phim từ kịch bản

[Trang Next](../../index.html) mở **Dư ảnh** lần đầu, sau đó mở bản nháp gần nhất. Nhập lời kể hoặc chọn **Mở tệp**, rồi bấm **Xem thử** hoặc **Sinh phim MP4**. Khi ghi trực tiếp, giữ tab hiện trên màn hình. Nếu trình duyệt thiếu bộ mã hóa MP4, nút này xuất WebM. Các lệnh bên dưới chạy từ thư mục `next`.

Trình duyệt dùng các khối từ [filmgen.py](../../tools/film/filmgen.py) và lịch đối diễn `exchange` của V2. Khi sửa các khối Python, chạy `python -I tools/film/filmgen.py --browser-blocks` để cập nhật bản dùng ngoại tuyến. Studio chỉ chạy khi chọn dựng thủ công hoặc nạp dự án Studio.

## Viết mạch truyện hoặc diễn biến

Ví dụ để engine tự chia pha và canh thời lượng

```text
Tên phim: Đổi chiều
Độ dài: 30s
Nhân vật: Đỏ = tay không, Xanh = kiếm sáng
Bối cảnh: Rừng trúc
Mạch: Đỏ áp đảo, Xanh lật kèo, Xanh thắng.
```

Xem [mẫu diễn biến](../../films/mau_kich_ban.txt) khi muốn chỉ định từng tình tiết. Đặt phản ứng sau dấu phẩy, ví dụ “Xanh chém liên hoàn, Cam đỡ.” Dùng “Chuyển cảnh sang thác nước” trước câu tiếp theo. Mái nhà áp dụng cho cả phim. Dòng “Cam thắng” tạo pha kết và cảnh người thắng.

[Bộ đọc tiếng Việt](../../js/writer/screenplay.js) dùng từ khóa, hỗ trợ hai vai. Khai báo tên riêng trong dòng Nhân vật. “Áp đảo”, “phản công”, “lật kèo” cho phép tự bổ sung pha. V2 giữ nhịp theo kết quả mô phỏng nên thời lượng có thể lệch mục tiêu. [Bộ chuyển lời kể](../../js/director/duelstory.js) chọn động tác gần nhất trong thư viện V2 khi thiếu động tác tương ứng. Khi có cả Mạch và Diễn biến, Mạch chỉ bổ sung người thắng.

Mỗi mệnh đề nhận một hành động chính, nên tách các ý bằng dấu câu. Câu chưa nhận ra sẽ báo số dòng. Chưa hỗ trợ hội thoại, nhân vật thứ ba hoặc hiểu mọi đoạn văn tự do. Các công thức Python bên dưới có phạm vi rộng hơn bộ đọc tiếng Việt.

## Chuyển động từ lời kể

[Mẫu Qua tầng mây](../../films/mau_chuyen_dong.txt) có các pha nhào lộn. [motioncast.js](../../js/motion/motioncast.js) chọn chuyển động khi biên dịch lời kể. Các phản ứng giữa hai vai do Combat V2 xử lý.

| Câu trong kịch bản | Cách engine diễn |
| --- | --- |
| Xanh nhào lộn. Cam nhào lộn. Xanh nhào lộn. | Đổi biến thể giữa các lần, ưu tiên đoạn chưa dùng gần đây. |
| Xanh lộn sau. Cam lộn ngang. | Dùng đúng kiểu lộn đã ghi. |
| Xanh chống tay lộn về trước. Cam chống tay lộn về sau. | Phân biệt hai hướng trong cùng nhóm chống tay. |
| Xanh bước tới. Cam chạy lấy đà bật nhảy. | Phát các đoạn chuyển động CMU theo thứ tự. |
| Cam ném luân, Xanh cúi người né. | Ghép phản ứng của Xanh vào cùng pha của Cam. Có thể dùng “nghiêng người né” hoặc “né sang bên”. |
| Cam loạng choạng. Xanh đứng dậy. | Chọn biến thể theo nhóm chuyển động tương ứng. |

Xem [cách nạp BVH từ nguồn khác](../../tools/motion/bvh/README.md) và [Motion Browser](../../tools/motion/motion-browser.html) để kiểm tra kho.

## Xuất MP4 bằng một lệnh

Chạy từ thư mục `next` với Edge, Python, Playwright và imageio-ffmpeg. MP4 có kích thước 1080×1920 và tiếng AAC. Mô phỏng chạy ở 60 Hz. Bản xuất lấy FPS từ kịch bản, mặc định là 30 với bảng khung và 60 với lời kể.

```powershell
python -I -X utf8 tools/film/phim.py films/mau_kich_ban.txt
```

Đầu ra là `out/mau_kich_ban.mp4`. Thêm `--mp4 out/ban_2.mp4` để chọn tên mới. Lệnh không ghi đè video có sẵn. Với lời kể tự do, lệnh Python chạy thêm filmgen và filmdoctor trong bộ nhớ, giữ nguyên thư viện phim. Các nhịp được sửa tự động có thể khác bản xem trên web. JSON có thể chứa events, beats hoặc dự án Studio.

Các kịch bản Python tin cậy vẫn dùng luồng ACTS, filmgen và filmdoctor. Khi cần lưu video, thêm `--mp4`. Tệp Python được thực thi như mã nguồn.

```powershell
python -I -X utf8 tools/film/phim.py films/lech_mot_nhip.py --mp4 out/ban_python.mp4
```

Phần [dựng thủ công](../../index.html#studio) có [hướng dẫn riêng](STUDIO.md).

## Dựng theo mốc video

Dùng **Mở tệp** để nhập bảng TXT hoặc MD theo [mẫu đầy đủ 120 hàng](../../films/pha_cu_ly_bang.txt). Ví dụ một giây ở 30 fps

```text
Tên phim: Chờ
FPS: 30
Tổng khung: 30
## Hồi 1
Mục tiêu: A ngừng bước để quan sát B.
| Frame | A – Côn | B – Dao | Camera / hiệu ứng |
| --- | --- | --- | --- |
| 0–14 | Bước tới | Đứng yên | Toàn cảnh |
| 15–29 | Quan sát | Đổi hướng hai lần | Giữ cả hai trong hình |
```

Khoảng hình bao gồm hai đầu, bắt đầu từ 0 và nối tiếp liên tục. Chấp nhận 24, 25, 30, 50 hoặc 60 fps. Nếu ghi tổng khung, engine kiểm tra tổng với hàng cuối. Có thể lặp tiêu đề bảng sau mỗi hồi. Bảng hiệu ứng hai cột đứng riêng sẽ được bỏ qua.

[Biên kịch](../../js/writer/framewriter.js) lưu nguyên lời và chọn chuyển động chính cho từng ô. [Đạo diễn](../../js/director/frameboard.js) ghép các hàng liên tiếp, đồng bộ hai vai và lịch máy. Bảng đi thẳng qua hai bước này khi xuất bằng Python. Đọc lại các ô có nhiều hành động vì chi tiết phụ có thể bị bỏ qua.

1. Mở **Duyệt kịch bản**, bấm từng hàng để tua và đối chiếu lời gốc. **Chỉ cảnh cần xem** lọc cảnh có cảnh báo tự động. Các hàng khác vẫn cần xem lại hình.
2. Chọn **Lưu báo cáo** để giữ kết quả duyệt. Dùng **Nhịp phim và góc máy → Lưu JSON** để giữ phân cảnh có thể mở lại.
3. Xuất từ thư mục `next` với tên tệp mới.

```powershell
python -I -X utf8 tools/film/phim.py films/pha_cu_ly_bang.txt --mp4 out/ban-moi.mp4
```

### Duyệt JSON dựng

JSON `events` có thể được nạp trực tiếp. Trong mỗi nhịp `exchange`, `atVideo` là giây phát sớm nhất mà nhịp có thể bắt đầu. `after` vẫn chờ điều kiện của mô phỏng nên kết quả có thể xuất hiện muộn hơn. Dùng `with:true` để ghép hai vai vào cùng mốc và `expect` để kiểm kết quả. Trường `window: [1620, 1634]` trên một nhịp yêu cầu bảng duyệt cảnh báo nếu kết quả nằm ngoài khoảng hình xuất này hoặc chưa có kết quả. `expect` vẫn là điều kiện kiểm thử bắt buộc.

[Phá Cự Ly](../../films/pha_cu_ly.json) có sáu hồi trong 60 giây, đặt `fps: 30`. [Bản thử ba đoạn](../../films/pha_cu_ly_vu_dao.json) dài 16 giây và có một cú chạm giữa hai đạo cụ trên không. Dùng **Mở tệp** để xem cả hai từ giao diện Next.

## Quy trình biên kịch Python có người hỗ trợ

Luồng: **bạn viết kịch bản bằng lời thường** → Claude **lọc + chỉnh** → Claude viết `films/<ten>.py` → `tools/film/phim.py` tự chữa lỗi, canh độ dài, mở phát.
Claude báo lại ngắn gọn: dòng kết quả + **những chỗ đã đổi so với kịch bản gốc** (và lý do).

---

## 1. Bạn viết thế nào (càng tự nhiên càng được)

Không cần đúng mẫu. Chỉ cần có các ý sau (thiếu thì Claude tự điền):

```
Tên phim: ...            Độ dài: ~30s / ~60s
Nhân vật: Đỏ = (tính cách / lối đánh), Xanh = (...)
Mạch: ai áp đảo trước, ai lật kèo, ai thắng
Diễn biến: (gạch đầu dòng theo thứ tự, tả bằng lời)
  - Xanh lao vào đá xoay trúng mặt Đỏ
  - Đỏ chụp chân quăng qua vai
  - Hai bên bay lên đánh nhau trên không ...
Cảnh muốn nhấn: (chiêu đặc biệt, khoảnh khắc chậm, cú kết)
```

## 2. Bộ lọc của Claude (Claude làm, bạn không cần nhớ)

### 2.1 Dịch lời → đòn
| Bạn viết | Đạo diễn hiểu |
|---|---|
| đấm thẳng / đấm nhanh | `jab`, `cross` |
| móc | `hook` |
| đấm cực mạnh / tụ lực / gồng | `chargedPunch` (lao người) |
| đá thấp / quét chân | `lowKick` |
| đá vòng / đá ngang / đá thẳng | `roundKick` / `sideKick` / `frontKick` |
| đá xoay / xoay gót | `spinHeelKick` |
| đá lốc xoáy trên không | `tornadoKick` · xoay nhiều vòng = `whirlwindKick` (toàn phong cước) · xoay 1.5 vòng = `kick540` |
| đá bướm (thân nằm ngang xoay) | `butterflyKick` |
| quét xoay sát đất / tảo địa | `spinSweep` |
| đá lộn ngược hất chân lên trời | `risingFlipKick` |
| đá xoạc / chẻ đôi trên không | `splitKick` |
| phi cước chúc xuống từ trên cao | `divingKick` |
| đá bay / phi cước | `flyingKick` · gối bay = `flyingKnee` |
| đá chẻ từ trên xuống | `axeKick` |
| quăng qua hông / qua vai / xoay vòng / suplex / móc chân | `hipThrow` / `shoulderThrow` / `spinThrow` / `suplex` / `osotoGari` |
| chộp giữa trời nện xuống | `airThrow` (sau khi bật lên đuổi theo) |
| lao tới bằng phản lực / lướt nhanh | `airDash` |
| đạp thân trúc bật lại | `stalkJump` |
| lộn qua đầu đổi bên | `crossOver` |
| hất tung lên rồi đánh trên không | công thức **air combo** |
| vũ khí rơi xuống / nhặt dao | `weaponDrop` (dao) → đòn dao `nSlash` `nBackSlash` `nRising` `nStab`, đỡ = `nGuard` |
| bùng sức / hoá cuồng / tăng tốc | `overdrive` |
| chậm lại / slow-mo | `slowmo` |
| K.O. / hạ gục | công thức **cú kết** (hất lên trăng → nện xuống nước → K.O. → người thắng thở dốc) |
| né / cúi / lùi tránh / nhảy tránh | `slip` / `duck` / `backstep` / `jump` |
| đỡ / đỡ chéo / gạt | `block` / `crossBlock` / `parry` |

### 2.2 Chỉnh cho chắc diễn được (Claude tự sửa, có báo lại)
- **Chiêu đặc biệt phải trúng**: không để chiêu gồng / đặc biệt bị né (khán giả hụt hẫng). Tối đa 2–3 chiêu / phim.
  Khi nhịp cần đánh trúng bị hụt, `tools/film/phim.py` tự thử khoảng cách `gap`. Khoảng cách đạt được lưu vào `tools/film/film_fixes.json`. Nếu thử hết mà vẫn hụt, kết quả ghi rõ nhịp và tên chiêu.
- **Đòn quăng**: đối thủ phải đang đứng. Kịch bản bảo "vừa ngã đã bị quăng" → Claude thêm nhịp đứng dậy.
- **Mỗi cú ngã / quăng tốn ~2–2.5s** (người bị quật đứng dậy) → nhiều quăng thì phim dài ra hoặc Claude bớt cú ngã thật (đổi thành đòn nhẹ, đối thủ đáp chân).
- **Hook 2 giây đầu**: nếu mở màn chậm (đứng nhìn nhau lâu) → Claude đưa 1 đòn chạm vào giây đầu.
- **Cao trào cuối**: phải có cú kết lớn + người thắng đứng thở dốc ~3s; không kết đột ngột.
- **Leo thang**: đòn cuối phim phải "to" hơn đầu phim (đất → trên không → bùng sức).
- **Độ dài**: được lệch ±10s so với yêu cầu; ưu tiên nội dung.

### 2.3 Chưa làm được → Claude đổi sang thứ gần nhất
| Bạn muốn | Hiện tại |
|---|---|
| > 2 nhân vật | chỉ 2 người (Đỏ, Xanh) |
| vũ khí | Next nhận kiếm, song luân, côn, dao và tay không ở dòng Nhân vật. Nhịp ghép đôi `airStaffClash` dùng qua JSON. |
| bối cảnh | Rừng tre, thác nước, sân đá và mái nhà. Các cảnh thung lũng và mái nhà có bộ mốc không gian riêng. |
| lời thoại, chữ trên màn hình | chỉ tiêu đề đầu phim + chữ K.O. |
| máu, chém đứt | không có (chỉ hiệu ứng va chạm, nước bắn, trúc gãy) |

### 2.4 Dựng từng nhịp trong kịch bản Python

Xem [Lệch một nhịp](../../films/lech_mot_nhip.py). Hàm `mirror()` lặp lại cùng bố cục hai lần để khán giả nhận ra lúc Đỏ đổi ý ở lần thứ ba.

Để mở rộng không gian dọc, đặt `LANDSCAPE = 'grove'` ở đầu phim và thêm `cam='rise', landscape='falls'` vào nhịp nhảy. Xem [hướng dẫn khung 9:16 và ảnh so sánh](../research/KHUNG_DOC_9x16.md).

- Dùng `cam='pair'` để cân hai nhân vật, `cam='stage'` để chừa khoảng cho cú nhảy, `cam='decision'` để tập trung vào người đưa ra quyết định. Bố cục giữ đến chỉ dẫn tiếp theo, K.O. hoặc hết `camFor` giây mô phỏng.
- `hit` chỉ định cách diễn. `expect` kiểm tra kết quả thực tế (`hit`, `clash`, `block`, `dodged`, `miss`). Đặt `hit='miss', expect='miss'` khi khoảng trống là chủ ý của cảnh.
- Đặt `cue='mirror'` ở một trong hai nhịp va chạm đồng thời. Dùng `breakBeat` khi Đỏ dừng lại, `splash` trên `airThrow` và `exhale` trên `ko`. Xem [âm thanh và nguồn bản thu](../research/AM_THANH.md).
- `music=0` cho nhạc nghỉ, `music=1` đến `music=3` tăng dần cường độ. Khi chạy `tools/film/phim.py`, mốc nhạc và K.O. trong báo cáo tính theo giây video, kể cả lúc quay chậm hoặc khựng hình.

## 3. Claude trả lại gì
```
✓ <Tên>: 25/25 nhịp · lỗi 0 · K.O. @23.7s · video 30.5s (mục tiêu 30±10) · bác sĩ chữa 2
Đã đổi: (1) "đá bay ngay khi vừa ngã" → thêm nhịp đứng dậy; (2) "3 người" → còn 2 ...
Đề xuất thêm vào engine: #1 nhiều nhân vật (gặp 1 lần) ...
```
Edge mở phát luôn.

**Giai đoạn đầu: mọi chỗ bộ lọc phải né đều ghi vào `ENGINE_BACKLOG.md`** (tăng "lần gặp" nếu đã có) và báo trong mục "Đề xuất thêm vào engine" → bạn chọn mục nào làm để engine ngày càng đủ. Muốn sửa: nói "đoạn X đổi thành Y" → Claude sửa `films/<ten>.py` → chạy lại (vài giây).
