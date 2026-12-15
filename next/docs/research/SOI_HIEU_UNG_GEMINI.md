# Gemini chấm hiệu ứng mới, tầm côn, quét thấp, đá đẩy (15/12/2026, bản 3f)

Đã thử: vệt sáng thay linh thú (`flow.linhvet`), vết chém chảy giọt và vết bầm (`flow.thuong`), khuỵu từ từ khi nhận đòn (`flow.khuy`), nứt đá (`flow.datda`), côn trúng gần cuối côn (`TAM_CON`), quét sàn (`san`/`quet`), đá đẩy (`ap_sat(day=)`).
Ảnh: `out/phong-phim/g35_*`.

## Bản trả lời của Gemini

Dưới đây là đánh giá thẳng theo đúng ảnh hiện tại (chấm theo 3 trục **Dễ đọc / Đẹp / Hợp cảnh**, thang 0–10):

---

### A. Chấm điểm & bắt lỗi cụ thể từng đoạn

1. **[g35_quet_da_day.jpg](../../out/phong-phim/g35_quet_da_day.jpg) & [g35_quet_da_chong.jpg](../../out/phong-phim/g35_quet_da_chong.jpg)** — **4 / 3.5 / 4**
   - **11.56–11.64s:** Cú quét thấp hoàn toàn **không đọc ra quỹ đạo xoay trong mặt phẳng sàn**. Ở 11.56s Xanh quỳ đặt côn thấp sát sàn kèm 1 vệt thẳng ngắn ở đầu trái, đến 11.64s côn nhảy phắt lên ngang eo mà không có cung quét phối cảnh hay co ngắn độ dài côn.
   - **11.48–11.96s:** Dải sáng xanh-trắng nằm bệt dưới sàn (từ hiệu ứng rắn) trông như vệt kem đánh răng, che mất điểm tiếp đất.
   - **12.12s:** Hiệu ứng trúng đá là hình **bánh lái tàu / bánh răng trắng dày cộm** che kín bàn chân Xanh và ngực Đỏ (cực rối trong ảnh chồng).
   - **12.12–12.44s:** Chân đá của Xanh duỗi cứng đơ suốt ~0.32s dù từ 12.28s đã không còn chạm Đỏ; cây côn bị khóa chết đúng 1 góc chéo không có phản lực.

2. **[g35_rong_day.jpg](../../out/phong-phim/g35_rong_day.jpg) & [g35_rong_chong.jpg](../../out/phong-phim/g35_rong_chong.jpg)** — **4.5 / 2.5 / 2**
   - **7.76–8.29s:** Dải sáng vàng biến thành **chữ "C" (hoặc con sâu / ống đèn neon cong)** đầu tròn tù, kéo 2 sợi dây mảnh lòng thòng về phía đầu gối Xanh.
   - **8.08–8.29s:** Xanh đã thu thế dựng côn thẳng đứng, Đỏ đã đáp đất bên trái, nhưng chữ C phát sáng vẫn **treo lơ lửng bất động giữa trời ~0.3s**, tách rời hoàn toàn khỏi cây côn và hướng đâm ngang.
   - **7.65–7.92s:** Vòng tròn vàng dưới chân Xanh bị vẽ thành **hình tròn phẳng 2D dựng đứng** (không nén elip theo mặt sàn), đặt ngay cạnh vòng elip nằm ngang bên Đỏ -> vỡ phối cảnh 3D (thấy rất rõ ở góc dưới phải ảnh chồng).

3. **[g35_ran_day.jpg](../../out/phong-phim/g35_ran_day.jpg)** — **4 / 2.5 / 2**
   - **11.43–12.06s:** Dải sáng xanh ngọc nằm bệt trên sàn hơn **0.6s** như ống tuýp huỳnh quang rơi hoặc con đỉa phát sáng; đầu phải có cục sáng tròn ngóc lên sát ống chân Xanh (11.71–11.99s).
   - Không ăn khớp hành động: Đỏ nhảy thẳng lên trời (11.50–11.71s), Xanh đứng dậy bổ từ trên xuống (11.85s), còn vệt sáng vẫn nằm chết một chỗ trên mặt đất.

4. **[g35_ho_day.jpg](../../out/phong-phim/g35_ho_day.jpg)** — **2.5 / 2 / 2**
   - **4.46–5.00s:** "Đốm sáng lao tới" thực tế chỉ trông như **1 đầu que diêm / con đom đóm vàng bé xíu** dính ở chóp côn Xanh, nhích được vài pixel trong nửa giây -> người xem không thể hiểu là chiêu gì.
   - **4.82–5.30s:** Các vòng cung mảnh tỏa từ mặt/côn Xanh sang Đỏ nhìn y hệt **biểu tượng sóng Wi-Fi hoặc loa phóng thanh**, trong khi hai nhân vật đứng gần như đóng băng suốt 0.7s (4.58–5.30s).

5. **[g35_chem_day.jpg](../../out/phong-phim/g35_chem_day.jpg) & [g35_chem_chong.jpg](../../out/phong-phim/g35_chem_chong.jpg)** — **5 / 4 / 4.5**
   - **23.57–23.68s:** Vệt chém đỏ lóe quá nhanh/mảnh nên biến mất khỏi nhịp đọc (ngay cả trong ảnh chồng cũng chỉ thấy lóe trắng-xanh, không thấy vết chém đỏ). Xanh hầu như không có khung hình khựng/giật người trúng đòn ở 23.68–23.80s.
   - **23.80–25.20s:** Vết đỏ trên gối Xanh quá nhỏ và tách biệt trên nền xanh neon -> nhìn như **miếng đệm gối đỏ hoặc 3 chấm LED** (24.62–24.73s) hơn là vết thương. Giọt máu 1–2px chìm nghỉm vào nền tối và rơi thẳng đứng phi vật lý khi Xanh đang xoay người đánh nhanh.
   - **23.45–24.27s:** Đám khói xanh lá mờ dưới chân Xanh trông như vệt bẩn/cục bông thừa.

6. **[g35_tamcon_day.jpg](../../out/phong-phim/g35_tamcon_chong.jpg)** ([g35_tamcon_day.jpg](../../out/phong-phim/g35_tamcon_day.jpg), [g35_tamcon_chong.jpg](../../out/phong-phim/g35_tamcon_chong.jpg)) — **7 / 5.5 / 6**
   - Cự ly, điểm va chạm gần đầu côn và pha đánh văng đao lên trời (67.38–67.80s) là **tốt nhất trong cả bộ**.
   - **65.70–65.84s:** Lặp lại lỗi vòng tròn vàng 2D dựng đứng dưới chân Xanh.
   - **65.84–66.96s:** Hai cục sáng mờ xanh lá tròn xoe dưới chân Đỏ rất giả, phá nền tối.
   - **65.98 & 66.54s:** Côn dừng ngang 0° nên 2 đòn đầu nhìn nhẹ; Đỏ đứng bật lại gần như thẳng trước đòn 2 (66.54s) nên mất cảm giác bị ép lún liên tục.
   - **67.80s:** Côn cắm sàn tự dưng mọc 1 vạch trắng thẳng đứng dựng ngược lên trời rất khó hiểu.

7. **[g35_nut_day.jpg](../../out/phong-phim/g35_nut_day.jpg)** — **4.5 / 4.5 / 5**
   - **8.69–8.91s:** Đúng hướng khi bỏ nứt vàng phát sáng, **nhưng khe nứt mới bị tàng hình**. Nền đá tối + lưới gạch đen làm đường nứt mảnh màu sẫm chìm nghỉm; thứ duy nhất đập vào mắt ở 8.69–8.76s là vòng elip trắng quá đều (nhìn như vòng chọn mục tiêu trong game).
   - **8.98s:** Cú đá của Đỏ lại dùng hình bánh lái tàu trắng dày cộm che kín ngực Xanh.

---

### B. Phân tích vệt sáng thay linh thú & thiết kế VFX Canvas 2D

#### 1. Nó kỳ ở 4 điểm gốc rễ:
1. **Hình dạng ống tù (neon worm):** Dải sáng có độ dày đều, hai đầu bo tròn + bọc quầng `shadowBlur` dày, kèm 2 sợi xoắn mảnh như dây giày -> nhìn giống giun phát sáng/đèn ống, thiếu hoàn toàn tính **sắc – nhọn – xé gió** của võ thuật.
2. **Sống quá lâu và đứt neo:** Hiệu ứng đứng trơ giữa màn hình 0.3–0.6s sau khi nhân vật đã đổi thế (Rồng 8.08–8.29s, Rắn 11.43–12.06s). VFX võ thuật là **hệ quả của tốc độ**, không phải vật thể tự nổi.
3. **Ngược vật lý đòn đánh:** Đâm thẳng nhưng vệt uốn chữ C ngược lên trời; nhảy cao nhưng vệt nằm bệt sàn; đứng im nhưng bắn sóng Wi-Fi.
4. **Xung đột bảng màu nền đêm:** Vàng chói và xanh neon bão hòa cao đặt trên nền rừng trúc đêm trầm tạo cảm giác đồ họa vector rời rạc, giống tia laser sci-fi hơn là nội lực võ hiệp.

#### 2. Hoạt hình võ thuật 2D đẹp (anime, game đối kháng, Hyun's Dojo / stick fight) làm thế nào?
- **Bám sát quỹ đạo thật (Smear / Arc Slash):** 80% đẹp đến từ **dải quạt lưỡi liềm** nối 3–5 khung hình gần nhất của mũi vũ khí/cổ chân, dày ở mép ngoài đang cắt không khí và vuốt nhọn sắc về 0 ở đuôi, có rách sợi khô (dry-brush) bên trong.
- **Không dùng `shadowBlur` dày:** Dùng **tương phản cứng (hard-edge shape)** — lõi sáng sắc nằm lệch về cạnh dẫn đầu, bọc bởi 1 lớp màu trầm có độ mờ thấp, mép rách dứt khoát.
- **Nhịp chớp cực ngắn + ăn khớp hitstop:** Chỉ bùng lên đúng 2–4 khung lúc tăng tốc/va chạm, rồi **rút đuôi đuổi theo đầu** (erode) biến mất trong 0.08–0.15s.
- **Tương tác môi trường:** Khí mạnh không cần vẽ hình con thú hay dải neon bay vòng; chỉ cần làm **bụi sàn thổi bạt theo hướng đòn**, lá trúc bay xoáy, hoặc 1 vòng sóng không khí dẹt bị ép theo phối cảnh 3D.

#### 3. Đề xuất 1 thiết kế lập trình được bằng Canvas 2D: **Dải Quạt Khí Thuôn Sắc (Tapered Ribbon + Wind Streaks)**
- **Gắn vào đâu:** Neo trực tiếp vào 2 điểm trên vũ khí thật mỗi frame: `tip` (đầu côn/mũi đao) và `inner` (điểm cách đầu 30–40% chiều dài vũ khí). Với đòn tay/chân thì neo vào `foot/hand` và `knee/elbow`. **Không vẽ đường cong tự sinh trôi tự do.**
- **Hình dạng (Canvas 2D):**
  - Lưu ring-buffer `N = 5..7` mẫu gần nhất của `(tip, inner)`.
  - Vẽ 1 polygon khép kín nối `tip[0..N-1]` đi xuôi (bằng `quadraticCurveTo` qua trung điểm) rồi nối `inner[N-1..0]` đi ngược, trong đó ở mỗi bước `i`, kéo `inner[i]` tiến dần về `tip[i]` theo `t = i / (N-1)` (tạo hình **lưỡi liềm/lưỡi đao vuốt nhọn dần về 0 ở đuôi**).
  - Bề rộng tối đa ở sát mũi: **8–14px** (đòn nhanh), **18–26px** (đòn nặng).
  - Thêm **2 đường gân xé gió mảnh (`1–2px`)** chạy song song bên trong polygon (offset `0.25` và `0.55` bề rộng), cắt đứt 1–2 đoạn ngắn ngẫu nhiên -> tạo cảm giác nét bút mực/chém gió, **bỏ hẳn 2 sợi xoắn lò xo và đốm tròn ở đầu**.
- **Màu & Blend (hợp nền rừng trúc đêm):**
  - **Không dùng `ctx.shadowBlur > 4`** (tắt hẳn càng sắc).
  - **Lớp thân dải** (`source-over`, alpha `0.35–0.50` giảm tuyến tính về `0` ở đuôi):
    - Xanh Thiếu Lâm: lam sương khử bão hòa `#7bc4f0` (đòn tụ lực nặng pha vàng ngà trầm `#e8cf8e`, KHÔNG dùng vàng chanh chói).
    - Đỏ Tinh Túc: đỏ thẫm `#c93242` (nếu đao tẩm độc chỉ pha viền lục rêu tối `#4a9e66`, không vẽ cục bông xanh lá dưới chân).
  - **Lớp mép sắc** (chiếm 20% sát cạnh `tip`, `'lighter'`, alpha `0.75–0.90`): trắng ngà `#f2f8ff` / `#fff4dc`, chỉ dài bằng 60% chiều dài lớp thân.
- **Thời gian sống (Lifetime):**
  - Đòn thường: **0.06–0.10s** (4–6 frame @60fps).
  - Đòn tụ lực / Tam Côn đòn 3: **0.12–0.16s** + tối đa **1 nón khí/vòng nén phối cảnh** (elip nghiêng đúng hướng vector đánh, nở nhanh trong 0.1s rồi vỡ).
  - Khi dừng vũ khí, điểm đuôi tiếp tục bị đẩy bỏ từng frame để dải **rút ngắn và biến mất sạch**, không treo nguyên khối giữa không khí.
- **Khi nào NÊN BỎ HẲN:**
  - Khi hai nhân vật đứng giữ thế, thăm dò, hoặc chỉ dịch chuyển nhẹ (`g35_ho` 4.46–5.30s -> bỏ sạch đốm sáng lẫn sóng Wi-Fi).
  - Khi cận chiến áp sát nhiều chi tiết (`g35_chem`): bỏ aura/khói chân để giữ silhouette người que sạch sẽ.
  - Bỏ hoàn toàn mọi "vệt sáng đại diện linh thú" tự vẽ đường cong ngoài quỹ đạo vũ khí.

---

### C. Nứt sàn và vết chém

#### 1. Nứt sàn ([g35_nut_day.jpg](../../out/phong-phim/g35_nut_day.jpg), [g35_tamcon_day.jpg](../../out/phong-phim/g35_tamcon_day.jpg))
- **Hợp cảnh chưa:** Hướng đúng (bỏ sét vàng là cứu được thẩm mỹ cảnh đêm), nhưng hiện tại **quá chìm, gần như vô hình** trên nền gạch tối.
- **Sửa cụ thể:**
  1. **Tạo tương phản khối đá bằng 2 nét lệch (bevel):** Mỗi nhánh khe nứt vẽ 2 pass: nét chính sâu tối (`#090c0e`, dày `3.5px` ở tâm thuôn về `1px` ở ngọn, gãy khúc góc nhọn) + **1 nét bắt sáng ánh trăng mảnh (`#6b7e88`, dày `1px`, alpha `0.45–0.6`) dịch lệch +1px xuống/phải** dọc theo mép khe -> lập tức đọc ra độ sâu khe đá mà vẫn hợp tông đêm.
  2. **Thêm mảng vỡ đa giác + mảnh đá văng:** Đổ 2–3 miếng đa giác tối/sáng nhẹ quanh tâm va chạm để phá vỡ lưới gạch thẳng; lúc chạm sàn bắn **6–10 mảnh đá nhỏ hình tam giác/tứ giác tối màu** nảy theo parabol (chịu trọng lực) trong 0.3–0.4s.
  3. **Bỏ vòng elip trắng hoàn hảo (8.69s):** Thay bằng **1 vầng bụi xám nén dẹt bất đối xứng** (4–6 đám bụi nhỏ hất ra hai bên theo mặt sàn) và chỉ giữ vết nứt ở lại mặt sàn, mờ dần sau 2–3s.
  4. **Sửa gấp lỗi hình tròn 2D dựng đứng** ở chân Xanh (`g35_rong` 7.65–7.92s, `g35_tamcon` 65.70–65.84s): mọi vòng/sóng mặt đất bắt buộc scale `scaleY = 0.28..0.35` theo phối cảnh sàn.

#### 2. Vết chém ([g35_chem_day.jpg](../../out/phong-phim/g35_chem_day.jpg))
- **Hợp cảnh chưa:** Chưa. Vệt chém đỏ lúc trúng không đọc được, còn vết loang + giọt nhỏ trên chân Xanh lại quá nhỏ và dễ nhầm thành lỗi đồ họa/miếng đệm gối.
- **Sửa cụ thể:**
  1. **Tại khoảnh khắc chém trúng (23.57–23.68s):**
     - Thêm **hitstop 2–3 frame (0.04–0.05s)** + Xanh giật nhẹ đầu gối/người lùi 1 nhịp để mắt kịp nhận ra "đã trúng thịt".
     - Vẽ **1 đường cắt chéo sắc (slash line)** đúng góc vung đao đi ngang qua đùi/gối Xanh (dài gấp 1.5–2 lần chiều rộng thân người, hai đầu vuốt nhọn kim, lõi trắng viền đỏ thẫm `#c41e2e`), tồn tại **0.10–0.12s** (đủ dài để mắt bắt kịp) và thu ngắn dần.
     - Kèm **1 chùm tia máu văng hình quạt (blood spray)** 5–8 giọt kéo vệt dài (motion-stretched) bắn đúng **theo hướng lưỡi đao vung ra** (sang trái/lên nhẹ), chứ không đứng im nhỏ giọt.
  2. **Vết thương lưu lại trên người Xanh (23.80s trở đi):**
     - Trên người que đơn sắc sáng màu, chấm đỏ tròn rất giả. Thay bằng **1 vệt xước chéo màu đỏ sẫm `#8f111c` cắt ngang đúng đường nét chân** (có độ nghiêng, không phải chấm tròn).
     - Giọt rơi: chỉ nhỏ 1–2 giọt kích thước đủ đọc (`3–4px`, hình giọt thuôn có đuôi rơi theo vận tốc chân) lúc Xanh dừng bước, **không nhỏ thẳng đứng đều đặn khi Xanh đang bay nhảy**.
  3. **Xóa đám mây xanh lá dưới chân** (23.45–24.27s) để không làm bẩn vùng chân có vết thương.

---

### D. Tầm côn và khuỵu chân khi đỡ ([g35_tamcon_day.jpg](../../out/phong-phim/g35_tamcon_day.jpg))

1. **Giữ cự ly:** **Đạt (8/10).** Điểm tiếp xúc nằm ở khoảng 1/4 cuối cây côn (65.98, 66.54, 67.10s), khoảng cách giữa hai nhân vật tách bạch rõ ưu thế trường côn so với song đao.
2. **Độ nặng và khuỵu chân:** **Chưa tới (5.5/10).** Mới có đòn 3 (67.10s) thật sự nặng; đòn 1 và đòn 2 vẫn còn cảm giác "gõ". Cần sửa 4 điểm:
   - **Khóa biên độ lún tích lũy cho Đỏ (không cho đứng bật dậy giữa đòn):**
     - Đòn 1 (65.98–66.12s): đầu Đỏ hạ 15%, hai gối chùng 1/4.
     - Đòn 2 (66.54–66.68s): **giữ nguyên độ thấp từ 66.12s rồi ép tụt xuống 40%** (hông gần ngang gối, 1 chân trượt lùi 1 đoạn ngắn tạo vệt bụi trượt trên sàn).
     - Đòn 3 (67.10s): ép **1 đầu gối Đỏ đập thẳng xuống sàn đá** -> ngay lập tức vỡ khe nứt + bung đao bay lên trời.
   - **Góc côn & trọng tâm Xanh ở đòn 1–2:** Thay vì dừng côn ngang `0°` với lưng Xanh thẳng (65.98, 66.54s), cho Xanh **đổ vai về trước** và ép góc côn chúi xuống tối thiểu `-15°` (đòn 1), `-22°` (đòn 2), `-35°` (đòn 3).
   - **Tăng nhịp nâng cao – giáng nhanh – dừng lực (hitstop):** Đòn 1 hitstop 3 frame, đòn 2 hitstop 4 frame + rung máy nhẹ, đòn 3 hitstop 6 frame + rung máy mạnh.
   - **Dọn rác VFX:** Xóa 2 cục khói xanh lá dưới chân Đỏ (65.84–66.96s), xóa vòng tròn vàng đứng dưới chân Xanh (65.70–65.84s), và bỏ vạch trắng dựng đứng kỳ cục ở 67.80s.

---

### E. Quét thấp và đá đẩy ([g35_quet_da_day.jpg](../../out/phong-phim/g35_quet_da_day.jpg))

1. **Quét thấp (11.50–11.68s): Hiện tại KHÔNG đọc ra cú quét ngang mặt sàn.**
   - **Sửa cụ thể:**
     - **Tạo cảm giác xoay 3D bằng co giãn chiều dài (foreshortening):** Khi côn quét vòng ngang sát sàn (từ trước-trái qua trước mặt sang phải), ở pha đi qua chính diện camera phải **rút ngắn chiều dài côn xuống 45–55%** và hơi to đầu gần camera hơn đầu xa, rồi mới duỗi dài lại ở cuối vòng quét.
     - **Vẽ cung quét elip dẹt bám sát mặt sàn:** Vẽ 1 dải quạt bán nguyệt nằm trên mặt phẳng sàn (`scaleY ≈ 0.25–0.30`, bám sát độ cao mắt cá chân), kèm **dải bụi xám quét cong theo đúng cung elip đó** -> người xem lập tức hiểu côn vừa quét 180° sát đất.
     - **Xóa sạch dải sáng rắn màu xanh nằm bệt sàn** (11.48–11.96s) vì nó đè đúng vào vị trí cần đọc quỹ đạo côn.

2. **Đá đẩy (12.04–12.52s): Đọc ra là đá, nhưng cứng và bị che điểm chạm.**
   - **Sửa cụ thể:**
     - **Bỏ hoàn toàn hình bánh lái tàu/bánh răng trắng dày ở 12.12s** (và 7.65s, 8.98s). Thay bằng: 1 tia sáng hình chữ thập mảnh lệch tâm + 1 vòng sóng ép không khí dạng **elip dựng nghiêng vuông góc với ống chân đá** (chỉ dày 2–3px, rỗng ruột để nhìn rõ bàn chân đạp thẳng vào ngực Đỏ).
     - **Tư thế có lực phản chấn:** Ở 12.12–12.20s, thân trên Xanh phải **ngả ngược ra sau ~25–30°** làm đối trọng, hai tay giật côn nghiêng theo thân; Đỏ phải **gập bụng hình chữ C quanh bàn chân Xanh** rồi mới bị đẩy trượt dài xa hơn gấp 1.5–2 lần hiện tại (kèm 2 vệt bụi dài ở gót chân Đỏ).
     - **Rút ngắn thời gian giữ chân:** Chỉ giữ chân duỗi tối đa **0.10–0.12s** sau va chạm (12.12–12.22s), đến 12.28s phải bắt đầu **co gối thu chân về hạ trọng tâm**, không để chân và côn đóng băng tới 12.44s.
