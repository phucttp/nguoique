# Biên bản phòng phim 2: Gemini soi hình bản 3b

Ngày 14/12/2026, **chờ người dùng duyệt spec**. Giây tính theo clip `so_sanh.mp4` (bắt đầu từ giây kịch bản 13,0). Phần 1 là đối chiếu và spec chung, phần 2 là nguyên văn Gemini.

## Phần 1. Claude đối chiếu

| Gemini nói | Kiểm lại | Kết luận |
|---|---|---|
| Đạp cổ và cú hất chỉ khựng 0–1 khung | Trong engine người đứng yên 5 khung (3–4 khung khựng, thêm khung nhả). Nhưng máy giật và tia sáng vẫn chạy nên hình không đứng | Số sai, cảm nhận đúng. Giữ máy yên lúc khựng rồi mới giật |
| Xanh bị cắt nửa người ở 13,50 giây | Đo màu trên video: Xanh nằm trong 59–96% bề ngang, hông khoảng 81% | Không bị cắt, nhưng sát mép phải hơn bản 2 |
| Bản 3 chạy nhanh hơn 18 khung, đoạn 9,5–10 giây bị gấp | Đúng hướng: spec 1 bỏ khựng ở ba chạm và bỏ quay chậm lúc gạt tay | Trả lại một phần |
| Đạp cổ yếu hơn bản 2 | Đúng: spec 1 đã bỏ zoom 14% ở cú này | Dồn cú xoay góc vào đây |
| Bay cao mất bóng | Bóng còn 20% độ đậm ở đỉnh, quá nhạt trên sàn tối | Nhận |
| Hai thân chồng nhau, chân trượt lúc lướt | Muốn sửa phải đổi động tác ở đoạn người dùng khen | Chỉ giảm vòng sáng, hỏi người dùng về động tác |

## Spec chung đề xuất

Sửa ở engine trước để mọi phim `flow` đều hưởng. Giây clip chỉ là chỗ để kiểm tra. Mã lỗi ở [sổ lỗi](../memory/NHAT_KY_LOI.md).

| # | Lỗi | Sửa thành mặc định của engine | Kiểm ở giây |
|---|---|---|---|
| 1 | MQ-06 | Máy đứng yên trong lúc khựng, hết khựng mới giật | mọi cú nặng |
| 2 | VK-07 | Hai thân gần nhau thì vòng sáng và tia tự nhỏ 35% | 1,4–2,3 và 9,7–10,3 |
| 3 | MQ-07 | Thân người cách mép ít nhất 12%. Tre tiền cảnh đậm tối đa 35% | 13,2–13,6 |
| 4 | VE-03 | Bóng khi bay cao giữ tối thiểu 30% độ đậm, co còn 50% | lúc bay cao |
| 5 | NH-03 | Chuỗi chạm phụ mặc định khựng 1 khung mỗi chạm | 9,0–10,0 |
| 6 | MQ-08 | Thêm mục "đòn đắt nhất" trong kịch bản: máy tự xoay 30 độ, hạ thấp, rồi về (vào 0,20, giữ 0,34, về 0,48 giây) | 6,3–7,3 đạp cổ |
| 7 | LV-06 | Bật `feel` (nhún, đáp nặng, gập người, xuống tấn) mặc định cho mọi phim `flow` | phim mới |
| 8 | Đo | Thêm vào bộ chấm: lề an toàn, độ chồng thân, trượt chân trụ, khựng nhìn thấy, phản ứng người trúng đòn | cả ba phim |

Sau khi sửa, chấm lại phim chính, thức 8 và thức 9 để chắc không phim nào tệ đi.

Chưa làm, cần người dùng chọn: đổi đoạn Đỏ lướt ở 8,25–8,75 giây thành hai bước đạp ngắn.

## Phần 2. Nguyên văn Gemini

## Phản biện Mỹ thuật & Đạo diễn hình ảnh — `so_sanh.mp4` (Bản 2 trái vs Bản 3 phải)

> Ghi chú kỹ thuật: video gốc `1440×1280` (mỗi bản `720×1280`, tỷ lệ 9:16), `60 fps`, `816 khung` (`13,60 giây`). Phân tích dưới đây chấm theo **Bản 3 (nửa phải)** và đối chiếu trực tiếp với **Bản 2 (nửa trái)**.

---

### 1. Khả năng xem video (nói thật)

Mình **không phát được video thời gian thực 60 fps** như mắt người xem.

- Công cụ đọc video mặc định chỉ cấp cho mình **14 khung tĩnh** (1 khung/giây).
- Để không chém gió, mình đã trích thêm dải khung hình tĩnh dày hơn bằng OpenCV/Python: **5 fps toàn bài (69 khung)**, cộng **12–20 fps** tại các đoạn áp sát, bám sàn, đạp cổ và cao trào cuối, đồng thời đo sai khác từng khung ở 60 fps để kiểm số khung khựng và độ lệch thời gian giữa Bản 2 và Bản 3.
- Do đó: bố cục khung, vùng chồng dáng, trượt chân so với ron gạch, số khung khựng thật, và lỗi cắt mép là **nhìn và đo trực tiếp**. Cảm giác mượt mắt hoặc độ rung vi mô khi chạy thực 60 fps là **đoán** (được ghi rõ bên dưới).

---

### 2. Khung hình (chấm từng đoạn ~2 giây trên Bản 3, khung `720×1280`)

| Đoạn | Vị trí người (`x`, `y` theo %) | Trống / chật / lệch & khoảng bay |
|---|---|---|
| **0,0–2,0s** | Đỏ `x=14–64%`, Xanh `x=46–86%`; cả hai đứng ở `y=52–75%` (chân ở `y≈74%`). | Nửa trên (`0–45%`) trống tre-trăng, đáy (`76–100%`) trống gạch tối. Từ `1,4s` hai người dồn vào tâm (`21–72%`) nên chật ngang; cú Đỏ đánh mặt (`1,43–1,63s`) không chừa khoảng giật lùi rõ cho Xanh. |
| **2,0–4,0s** | Quanh tâm `x=22–77%`, `y=49–75%`. | Đỏ bị hất lộn ngược (`2,4–2,6s`) có đủ khoảng bay bên trái (`x=20–45%`). Nhịp đối mặt `3,2–4,0s` cân ngang nhưng toàn bộ diễn biến bị nén trong dải `~22%` chiều cao giữa-dưới, `45%` phía trên trống đều. |
| **4,0–6,0s** | Đỏ nhảy lên tới `y=25–35%` (`5,1–5,8s`); Xanh dưới sàn `y=54–74%`. | Dùng khung dọc hiệu quả nhất nửa đầu: Đỏ bị hất có khoảng rơi thoáng bên trái (`x=18–55%`). Riêng đoạn `4,7–5,0s` cả hai dẹt sát sàn (`y=60–75%`), `~60%` khung trên bỏ không. |
| **6,0–8,0s** | Cú đạp cổ (`6,4–7,0s`): cả hai bay vào `y=31–66%`. Thu thế (`7,4–8,0s`): Đỏ `x=10–25%`, Xanh `x=68–85%`, cao `~15,5%` khung (`~200 px`). | Khung dọc phát huy tốt ở cú trên không, đúng luật người nhỏ. Điểm chật: tại `6,50–6,67s` phần thân/côn Xanh hơi sát rìa phải (`x` chạm `95–98%`). |
| **8,0–10,0s** | Đoạn phi dao (`8,0–8,8s`) tách rộng `x=14–83%`; từ `9,4s` co lại `x=22–75%`. | `8,0–8,8s` sạch nhất toàn phim: khoảng cách đủ rộng để mắt đọc trọn đường bay 2 đoản đao. Từ `9,6s` co sát vào tâm gây chật và chồng dáng. |
| **10,0–12,0s** | Dồn tâm-trái `x=22–77%`, `y=44–74%`. | Đỏ lộn dọc (`10,8–11,8s`) có đủ trần trống để bay, nhưng cả cụm đánh bị kéo lệch nhẹ sang nửa trái khung. |
| **12,0–13,6s** | Đỏ bay cao trái (`x=19–55%`, `y=15–45%`); Xanh bị ép dần ra phải (`x=85–100%` ở `13,33–13,58s`). | **Lỗi khung nặng nhất Bản 3:** Đỏ có khoảng bay thoáng, nhưng máy kéo theo Đỏ sang trái làm Xanh bị đẩy sát biên phải, khuất sau thân tre tiền cảnh (`13,42s`) rồi **cắt cụt nửa người và đầu côn ngoài mép phải** (`13,50–13,58s`). Video hết khi Đỏ còn treo lơ lửng. |

**Đánh giá 3 lớp chiều sâu:**
- **Sàn gạch phối cảnh:** tốt nhất trong 3 lớp, giúp neo mặt phẳng đứng và đọc cự ly.
- **Hậu cảnh (rừng tre, trăng, sương):** tách tương phản tốt với nhân vật phát sáng, nhưng biên độ parallax quá nhỏ (tâm trăng chỉ dịch `~20–30 px` cả đoạn) nên cảm giác 2.5D còn phẳng.
- **Tiền cảnh (thân tre mờ hai mép `<6%` và `>94%`):** giúp đóng khung khi giao chiến ở tâm, nhưng rìa phải quá tối và dày nên khi nhân vật dạt biên (`13,40–13,58s`) lại che luôn chủ thể. Ngoài ra, bóng dưới sàn biến mất/mờ hẳn lúc bay cao (`5,2s`, `6,6s`, `13,0s`) làm mất điểm neo độ sâu trục Z.

---

### 3. Đọc đòn — giây nào dáng hai người dính nhau, khó hiểu ai đánh ai?

1. **`1,40–1,63s` (`f84–f98`):** Hai thân trùng gần sát trục ở tâm; tia lửa trắng-vàng và quầng xanh lá nổ đè thẳng lên đầu Xanh, che tay đánh của Đỏ lẫn thân côn của Xanh.
2. **`1,90–2,30s` (`f114–f138`) — mù hình nhất nửa đầu:** Đầu và ngực Đỏ đè trực tiếp lên thân trên Xanh; vệt quệt sáng xanh và vòng nổ trắng nằm ngay giữa bụng hai người. Nhìn nhanh không phân biệt nổi Đỏ đang đâm hay Xanh đang thúc cán côn.
3. **`4,77–5,03s` (`f286–f302`):** Xanh nằm ngửa, Đỏ chồm trực tiếp lên thân Xanh. Khung Xanh đạp hất (`4,90–4,97s`) chân Xanh lẫn vào đùi Đỏ và cây côn nằm ngang; cảm giác như Đỏ tự bật ngược lên chứ không rõ đòn đạp.
4. **`9,67–10,00s` (`f580–f600`) — mù hình nhất nửa sau:** Xanh gập lưng thấp, Đỏ đứng chồng lên phía trên; vòng va chạm nổ ngay lưng/hông Xanh trong khi chân và đoản đao Đỏ cắt ngang qua dáng Xanh.
5. **`10,08–10,35s` (`f605–f621`):** Xanh lộn cuộn sát sàn ngay trong khoảng chân Đỏ; ở `10,33s` hai thân và vệt côn dính thành một khối.
6. **`10,67–10,83s` (`f640–f650`):** Đỏ ngả người lộn ngược ngay sát mặt Xanh, tay chân Đỏ chồng chéo lên thân và côn Xanh.

---

### 4. Nhịp và bám sàn

### Chân còn trượt (đối chiếu trực tiếp với đường ron gạch sàn)
- **`0,95–1,35s` (`f57–f81`):** Đỏ lướt tới qua ron gạch thiếu nhịp đạp-chống rõ; chân sau Xanh trượt lùi đều trên sàn (`1,05–1,30s`).
- **`1,90–2,25s` (`f114–f135`):** Cả hai trao đổi đòn sát thân nhưng chân trụ trượt ngang nhẹ mà không có nhịp nhấc gót đổi trọng tâm.
- **`8,25–8,75s` (`f495–f525`) — trượt rõ nhất bài:** Sau khi ném dao, Đỏ lướt ngang qua gần 2 ô gạch (`8,42–8,75s`) với tư thế cúi gần như cố định, bàn chân kéo trượt sát mặt gạch (chỉ có khói mờ che phía sau).
- **`8,83–9,17s` (`f530–f550`):** Xanh hạ thấp gạt dao rồi đứng lên gạt đòn trên; chân sau kéo trượt qua đường ron gạch mà không nhấc khỏi sàn.
- **`12,25–12,50s` (`f735–f750`):** Chân trụ Xanh hơi xê dịch khi xoay côn lấy đà hất *(đoán phần vi trượt giữa các khung không trích)*.

### Cú thiếu sức nện
- **`1,43–1,63s` (Đỏ đánh mặt Xanh):** Tia lửa nổ mạnh nhưng thân và chân Xanh gần như đứng lì tại chỗ, thiếu phản lực giật vai/trượt chân.
- **`4,90–5,03s` (Xanh nằm sàn đạp hất Đỏ):** Thiếu nhịp co chân tụ lực và thiếu khựng 2–3 khung lúc tiếp xúc nên Đỏ bay lên hơi nhẹ như bật lò xo.
- **`6,50–6,67s` (Xanh đạp cổ Đỏ):** Đo 60 fps chỉ có **1 khung khựng thật (`f390 = 6,500s`)**, chưa đạt chuẩn 2–4 khung; máy lại lùi xa hơn Bản 2 nên cảm giác va chạm bị giảm lực *(cảm giác giật 60 fps: đoán)*.
- **`12,58–12,92s` (cú Xanh hất Đỏ gần cuối):** Đo 60 fps **không có chuỗi khựng 2–4 khung rõ ràng** (chỉ chậm thoáng 1 khung ở `f765 = 12,750s`), cộng thêm đòn hất bị rải thành 2–3 nhát vẩy liên tiếp nên lực bị tản thay vì nổ gọn vào một cú nện chủ lực.

---

### 5. Xoay góc — chọn đúng 1 đòn đáng xoay máy nhất

- **Đòn được chọn:** **Xanh bật cao đạp cổ Đỏ rồi lộn ngược đáp đất (`6,28–7,30s`)** — giữ nguyên động tác, chỉ xoay máy và chỉnh khựng hình.
  - *Lý do chọn đòn này thay vì cú hất cuối:* đây là chiêu đặc trưng đã được người dùng chốt giữ, cả hai nhân vật đều ở trên không tạo trục chéo đẹp, và ngay sau nó có khoảng nghỉ thu thế (`7,30–7,75s`) đủ để máy **xoay êm trở về góc gốc** đúng luật (cú hất cuối sát mép kết `13,6s` không đủ thời gian trả máy về).
- **Góc xoay (Yaw):** từ `0°` (ngang chính diện) xoay vòng cung sang **`+28°` đến `+32°`** (chếch nhẹ phía sau-phải của Xanh, nhìn 3/4 qua chân Xanh hướng thẳng vào cổ Đỏ). **Roll = `0°`** (không nghiêng khung), tuyệt đối không vượt `90°` hay nhảy trục 180°.
- **Độ cao máy (Y / Pitch):** hạ thấp máy xuống **`-25%` đến `-30%`** so với độ cao sàn mặc định (xuống ngang đầu gối) và ngước nhẹ pitch **`+10°` đến `+12°`**.
- **Thời gian vào – giữ – ra (một máy liền, không cắt):**
  - **Vào (Ease-out cubic):** `6,28s – 6,48s` (`12 khung` / `200 ms`), chạy theo đà Xanh nhún bật lên.
  - **Giữ tại góc 3/4 thấp:** `6,48s – 6,82s` (`20 khung` / `340 ms`), ôm trọn cú đạp cổ (kèm khựng `3 khung` tại `6,50–6,55s`) và khoảnh khắc tách lực hai chiều.
  - **Trả về `0°` (Ease-in-out):** `6,82s – 7,30s` (`29 khung` / `480 ms`), về đúng góc ngang gốc ngay khi cả hai tiếp đất thu thế.
- **Góc mới cho thấy điều gì:**
  1. Tách lớp chiều sâu trục Z của đường chân Xanh phóng vào cổ Đỏ thay vì chồng phẳng 2D.
  2. Góc thấp nhìn ngước làm cú bật không chiến cao, hiểm và nặng lực hơn mà không cần zoom sát gây chật biên.
  3. Phô rõ hai quỹ đạo ngược chiều cực đẹp: Đỏ văng lùi về nền trái-sâu, Xanh lộn ngược rút gọn về tiền cảnh phải.

---

### 6. Bản 3 có chỗ nào tệ hơn Bản 2 không?

**Có 4 chỗ tệ hơn rõ ràng:**

1. **Cắt cụt Xanh ở mép phải đoạn kết (`13,33–13,58s`):** Bản 3 kéo khung theo Đỏ sang trái làm Xanh bị ép sát biên phải (`x=85–100%`), bị tre tiền cảnh che (`13,42s`) rồi cắt mất nửa thân và đầu côn (`13,50–13,58s`). Ở Bản 2, Xanh vẫn nằm gọn trong khung (`x=52–68%`).
2. **Giảm lực cú đạp cổ đắt giá (`6,50–6,80s`):** Việc bớt zoom/giật đồng loạt khiến cú đạp cổ ở Bản 3 đứng xa và phẳng hơn Bản 2, mất đi cảm giác đanh lực ở đòn được người dùng khen nhất.
3. **Bị rút nhịp gấp hơn Bản 2 tới `18 khung` (`~0,30s`) ở nửa sau:** Đối chiếu từng khung cho thấy hai bản khớp nhau ở `1,0s`, lệch `+3 khung` ở `3,0s`, nhưng từ `9,0s` sang `10,0s` Bản 3 đột ngột rút ngắn thêm `9–13 khung` (đến `13,0s` chạy trước Bản 2 tới `+18 khung`). Hậu quả: đoạn cận chiến `9,5–11,5s` bị gấp và khó đọc hơn Bản 2, đồng thời lòi thêm nửa nhịp nhảy lơ lửng cuối cùng ở `13,50s` đúng lúc cắt phim *(nguyên nhân sâu trong code: đoán do cắt ngắn thời lượng khựng/chuyển nhịp ở cú phụ)*.
4. **Mất bóng neo khi bay cao (`5,1–5,8s`, `6,5–7,0s`, `12,7–13,5s`):** Bản 3 đặt bóng dưới chân khi đứng sàn gọn hơn Bản 2, nhưng khi nhân vật bay cao thì bóng sàn gần như biến mất, làm giảm cảm giác độ cao so với sàn gạch.

---

### 7. Bảng spec chỉnh sửa (xếp theo độ quan trọng, tối đa 6 dòng)

| Giây trong video (Bản 3) | Thấy gì | Sửa thành (số cụ thể) | Vì sao đáng làm |
|---|---|---|---|
| **13,20–13,58s** | Xanh bị ép ra `x=85–100%`, khuất sau tre tiền cảnh (`13,42s`) rồi bị cắt cụt người/côn ở mép phải (`13,50–13,58s`). | Khóa lề an toàn ngang cho cả 2 người cách mép tối thiểu **`12%`** (`86 px` trên `720 px`); mở rộng zoom **`+8–10%`** trong `12,90–13,58s` để giữ Xanh ở `x=58–80%`, Đỏ ở `x=18–50%`; đẩy tre tiền cảnh sát mép **`≤4%`** và giảm opacity còn **`25–35%`**. | Sửa ngay lỗi nghiêm trọng nhất làm Bản 3 thua Bản 2 ở đúng đoạn kết phim. |
| **12,55–12,95s** | Cú Xanh hất Đỏ gần cuối có vệt côn lớn nhưng chỉ chậm thoáng `0–1 khung`, thiếu lực nện dứt khoát. | Giữ pha hạ vai lấy đà thêm **`4 khung`** (`67 ms`) trước va chạm; chèn khựng hình **`3 khung`** (`50 ms`) tại `12,58–12,63s`; rung máy có hướng theo vector hất lên-trái biên độ **`10–14 px`** tắt dần trong **`8 khung`** (`133 ms`, roll `0°`) + đẩy zoom **`+6%`** trong **`10 khung`** (`167 ms`). | Hoàn thành đúng mục tiêu dồn lực cú hất cuối của Bản 3 mà vẫn giữ một máy liền. |
| **6,28–7,30s** | Cú đạp cổ thương hiệu đứng xa hơn Bản 2, chỉ khựng **`1 khung`** (`6,50s`), bị phẳng và nhẹ lực. | Giữ nguyên động tác; xoay máy 1 lần sang yaw **`+30°`**, hạ máy **`-28%`** (pitch **`+11°`**, roll `0°`): vào **`12 khung`** (`6,28–6,48s`), giữ **`20 khung`** (`6,48–6,82s`), trả về `0°` trong **`29 khung`** (`6,82–7,30s`); thêm khựng hình **`3 khung`** (`50 ms`) tại `6,50–6,55s`. | Cứu lực cho đòn được người dùng thích nhất và tận dụng đúng luật xoay góc rồi trở về. |
| **1,90–2,30s & 9,67–10,35s** | Hai thân chồng thẳng nhau ở tâm, vòng nổ và quệt sáng che mặt/thân; đoạn `9,0–10,0s` bị gấp hơn Bản 2 `9–13 khung`. | Giữ khoảng cách tâm-tới-tâm tối thiểu **`14–16%`** bề rộng (`100–115 px`) tại khung va chạm; giảm bán kính vòng flash/tia lửa trung tâm **`-35%`** và đặt lệch đúng mũi vũ khí; trả lại **`2–3 khung`** (`33–50 ms`) nhịp thở sau va chạm ở `9,5–10,0s`. | Gỡ 2 điểm mù hình nặng nhất bài và chặn lỗi dồn nhịp gấp ở nửa sau Bản 3. |
| **8,25–8,75s & 0,95–1,35s** | Đỏ lướt ngang gần 2 ô gạch (`8,42–8,75s`), chân sau Xanh kéo trượt qua ron gạch (`1,05–1,30s`, `8,83–9,17s`). | Khóa chân trụ trong pha tiếp đất (trượt **`≤2 px/khung`**); thay đoạn lướt dài `8,42–8,75s` bằng **`2 bước đạp ngắn`** (`8–10 khung`/bước = `133–167 ms`) có pha nhấc mũi chân **`3 khung`** (`50 ms`) và chỉ nổ bụi đúng khung gót đạp sàn. | Xóa cảm giác trượt băng, tăng trọng lượng cơ thể thật trên sàn phối cảnh. |
| **5,10–5,80s, 6,45–7,05s & 12,65–13,55s** | Nhân vật bay cao (`y=15–45%`) thì bóng dưới sàn biến mất/mờ hẳn, mất điểm neo độ cao Z. | Luôn giữ bóng chiếu thẳng xuống mặt sàn (`y≈74%`): co bề ngang tuyến tính theo độ cao từ **`100%`** (chạm sàn) xuống sàn tối thiểu **`45–55%`** (đỉnh bay), giữ opacity tối thiểu **`22–30%`** và tăng blur **`+6–10 px`**. | Chi phí chỉnh thấp nhưng giúp đọc độ cao và không gian 2.5D rõ hẳn trong khung dọc 9:16. |
