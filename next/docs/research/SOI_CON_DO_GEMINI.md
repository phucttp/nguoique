# Soi côn "đơ" — Gemini nhận xét (15/12/2026)

Phim thử: Đại Chiến Thiếu Lâm – Tinh Túc, bản 3e. Hỏi Gemini vì sao côn của Xanh trông đơ, côn pháp thật vận hành ra sao, và hướng sửa ở mức engine.
Ảnh đưa Gemini: `out/phong-phim/lientiep_xahanh.jpg` (32 khung liên tiếp từ 11.4 s), các dải `*_y_day/chong`, `vanphat_u_*`, `tamcon_v_*`.

## Ghi chú của Claude (đối chiếu code)

- Nguyên nhân "dừng chết ở mốc" có thật trong code: `track()` ở `js/motion/flow.js` là Hermite đơn điệu, tiếp tuyến = 0 ở mọi mốc đổi chiều, nên mỗi lần lấy đà hay theo đà côn đều đứng 2–4 khung.
- Đề xuất nới trần quay lên 65°/khung **ngược** với luật Gemini đưa trước đây (≤30°/khung để mắt theo kịp, DC-21). Nếu thử thì chỉ nới trong pha vòng nối có vệt mờ, giữ 30° ở pha đánh chính.
- Ưu tiên 1 (phân loại mốc `qua`/`danh`/`dung` + bật ngược sau trúng) là rẻ nhất, thử được ngay trên đoạn 11.4–12.43 s.

## Bản trả lời của Gemini

### A. Chấm điểm và bắt bệnh theo khung hình

**Điểm mượt/sống của côn: 3.5 / 10.**
Người xem nhận ra đòn nhờ vệt sáng và phản ứng của Đỏ, nhưng bản thân cây côn mang tính cơ khí nặng: **hiệu ứng cần gạt nước + dừng chết ở mốc + thước kẻ cứng**.

1. **Dừng chết ở mốc (vận tốc góc = 0 kéo dài 3–4 khung):**
   - [lientiep_xahanh.jpg](../../out/phong-phim/lientiep_xahanh.jpg): `11.50–11.57` (3 khung kẹt sát sàn), `11.73–11.80` (3 khung nằm ngang bất động), `12.00–12.10` (4 khung gần như đứng yên ở phương ngang), `12.17–12.20` và `12.27–12.30` (khựng tiếp). Nhịp đánh bị gãy thành: *khựng → phang → khựng → nhấc → khựng*.
   - [tamcon_v_day.jpg](../../out/phong-phim/tamcon_v_day.jpg): `62.68–62.85` (nhấc đà chậm, cứng), `63.10–63.26` và `63.67–63.76` (đập trúng rồi nằm bẹt ngang chết đứng thay vì bật nảy).
2. **Hiệu ứng "cần gạt nước / thanh chắn barie" (chỉ lắc đi lắc lại trên cùng cung phẳng, không có vòng nối):**
   - [lientiep_xahanh.jpg](../../out/phong-phim/lientiep_xahanh.jpg): suốt `11.40–12.43`, côn chỉ gạt lên–xuống quanh một tâm cố định, đánh bằng đúng một đầu; phần đuôi sau lưng là khối gỗ chết.
   - [xahanh_y_chong.jpg](../../out/phong-phim/xahanh_y_chong.jpg) và [hovo_y_chong.jpg](../../out/phong-phim/hovo_y_chong.jpg): ảnh chồng tố cáo rõ nhất — côn xếp thành một **bó nan quạt rời rạc + một đống gậy chồng lớp nằm ngang** tại các điểm dừng, không hề có đường bao tròn hay số 8.
   - [tamcon_v_day.jpg](../../out/phong-phim/tamcon_v_day.jpg) (`62.93→63.67→64.17`): 3 đòn tuyệt chiêu giống **3 nhát bổ củi lặp lại**, mỗi nhát xong lại khựng rồi kéo ngược lên y hệt.
3. **Côn cứng như thanh sắt dán keo vào tay, không trượt tầm:**
   - [luoncon_y_day.jpg](../../out/phong-phim/luoncon_y_day.jpg) (`23.77–24.43`): 8 khung liên tiếp (~0.66s) côn nằm gần ngang cố định, chỉ nhấp nhô ±10° như cầm sào giữ thăng bằng — mất hoàn toàn chất "luồn côn".
   - [vanphat_u_day.jpg](../../out/phong-phim/vanphat_u_day.jpg) (`36.55–37.95`) và [vanphat_u_chong.jpg](../../out/phong-phim/vanphat_u_chong.jpg): suốt 1.4 giây côn chỉ thò thụt theo một đường ray ngang như **cơ bida / piston**, đặc biệt `37.29–37.58` thân và côn gần như đông cứng.
   - [tamcon_v_day.jpg](../../out/phong-phim/tamcon_v_day.jpg) (`63.10`, `63.67`, `64.17`): va chạm tóe lửa mạnh nhưng thân côn thẳng tắp như thước kẻ, không có độ uốn đàn hồi hay rung sau va chạm.
4. **Thân người không dẫn lực (côn tự quay, thân đứng nhìn):**
   - [lientiep_xahanh.jpg](../../out/phong-phim/lientiep_xahanh.jpg) (`12.33–12.37`) và [hovo_y_day.jpg](../../out/phong-phim/hovo_y_day.jpg) (`53.44`): Xanh đứng thẳng đơ (`|`) giơ gậy dựng đứng song song cột sống, không xoắn vai, không hạ tấn tích lực, không có đường cong thân (line of action).
   - [lientiep_xahanh.jpg](../../out/phong-phim/lientiep_xahanh.jpg) (`11.70–12.30`): góc thân gần như bất biến qua 4 đòn liên tiếp, chỉ có hai cánh tay xoay gậy.

---

### B. Cơ chế côn pháp Thiếu Lâm (trường côn) thể hiện được trên người que 2D

Trường côn Thiếu Lâm theo nguyên lý *"côn đả nhất phiến"* (đánh phủ cả mảng bằng vòng tròn) và *"lưỡng đầu côn"* (dùng cả hai đầu), khác hẳn kiếm/chày:

1. **Vòng tròn & Số 8 thay cho lắc ngược (Luân côn / Vũ hoa):** Không bao giờ dừng hẳn rồi kéo ngược trên cùng đường đi. Hết một nhát bổ xuống, côn đi tiếp qua hông/vai để vòng lên đầu (quay >180° liên tục) hoặc vẽ số 8 đổi bên. Trên 2D thể hiện bằng **đảo lớp trước/sau thân (`zOrder`)** kết hợp **thu ngắn chiều dài phối cảnh nhẹ (20–35%)** ở đoạn côn đi ngang chiều sâu.
2. **Trượt tay đổi tầm (Hoạt bả):**
   - Khi xoay/gạt gần: hai tay khép quanh đoạn `1/3–1/2` thân côn → mô-men quán tính nhỏ, quay cực nhanh, không quệt đất.
   - Khi đâm/vụt tầm xa: tay trước trượt về gần đốc, phóng 75–80% thân côn ra trước → trên 2D thấy ngay cây côn "phóng dài" khi ra đòn và "thu gọn quay tít" khi thu thế.
3. **Đánh cả hai đầu (Tiêu & Bả):** Ngọn côn vừa bị đỡ hoặc đánh hụt xuống thấp → không kéo ngọn lên lại mà **nhấn ngọn xuống, hất đốc côn đánh ngược lên cằm/ngực**, hoặc đổi vai làm trụ xoay 180°. Trên 2D: phân biệt nhẹ 2 đầu (khoen đồng/băng quấn khác sắc độ) để mắt đọc được cú đảo đầu; nhịp đánh dày gấp đôi mà tay di chuyển ít hơn.
4. **Đánh – Bật – Đánh (Tá lực):** Đập trúng song đao Đỏ tạo phản lực làm đầu côn **bật ngược tức thì**, mượn chính vận tốc bật đó nối sang vòng xoay 360° hoặc hất đầu kia đánh tiếp (tuyệt đối không nằm chết rồi mới nhấc lên).
5. **Chuỗi động lực Hông → Vai → Tay → Côn:** Chân đạp, hông và vai xoay/lao đi **trước côn 2–3 khung**. Lúc phát lực, đầu côn bị quán tính kéo trễ lại (tạo dáng chữ C); lúc thân phanh lại, côn vọt qua (whip/overshoot).
6. **Độ dẻo bạch lạp côn:** Gỗ trường côn có độ đàn hồi — cong nhẹ ngược chiều gia tốc lúc vung đỉnh tốc và rung tắt dần ngay sau va chạm nặng.

---

### C. Hướng giải quyết ở mức ENGINE (xếp theo ưu tiên Tác động / Công sức)

#### 1. Ưu tiên 1 (Tác động Rất cao / Công sức Thấp): Bỏ Hermite đơn điệu, dùng spline có phân loại mốc + gỡ trần 30°/khung
- **Thuật toán:**
  1. **Unwrap góc liên tục:** Chuyển `w` sang góc tích lũy `w_cont` (không mod 360°) trước khi nội suy để hỗ trợ quay nhiều vòng/vòng nối.
  2. **Spline theo `loaiMoc` (Kochanek-Bartels TCB hoặc Hermite tùy biến tiếp tuyến):**
     - `qua` (mốc đi qua / chuyển nhịp): dùng tiếp tuyến Catmull-Rom `v_in = v_out = (w[i+1] - w[i-1]) / (t[i+1] - t[i-1])` → côn lướt qua mốc không dừng.
     - `danh` (mốc chạm đòn): tiếp tuyến vào `v_in` giữ ở vận tốc đỉnh; sau hitstop, nếu có cờ `bat = true` thì gán tiếp tuyến ra `v_out = -e * v_in` (tự bật ngược nhờ phản lực).
     - `dung` (nghỉ/chốt thế): mới ép `v_in = v_out = 0`.
  3. **Nới trần tốc độ góc:** Nâng giới hạn từ `30°/khung` lên `60–75°/khung` (60Hz) riêng cho pha đánh/xoay hoa; vẽ dải vệt (smear fan) phủ toàn bộ cung `[w(t-1), w(t)]` để tránh nhảy hình.
- **Tham số gợi ý:** `e = 0.40–0.55` (hệ số bật); `tension = -0.25` cho mốc `qua`; `maxDeltaW = 65°/khung` ở pha đánh, `30°/khung` ở pha thủ.
- **Rủi ro & chống lỗi:** Spline có thể overshoot làm đầu côn cắm xuống đất hoặc lệch điểm chạm Đỏ → khóa cứng giá trị tại mốc `danh` (chỉ uốn đường vào/ra) và clamp `tipY >= floorY` (nếu chạm sàn thì kích hoạt tia lửa/bụi quẹt đất).

#### 2. Ưu tiên 2 (Tác động Rất cao / Công sức Trung bình): Động lực học bậc 2 cho côn (Angular Spring-Damper) + Thân dẫn trước (Body Lead)
- **Thuật toán:**
  1. Xem góc từ spline là góc mục tiêu `w_tgt(t)` (cùng vận tốc `w_tgt_vel`). Góc vẽ thực tế `w_sim` giải bằng hệ lò xo-giảm chấn bậc 2 (Second-Order Dynamics):
     - `alpha = k1 * (w_tgt - w_sim) + k2 * (w_tgt_vel - omega) + tau_inertial`
     - Với `tau_inertial = -(a_hF × r_com) / I_staff`: khi tay `hF` giật mạnh tới trước/lên trên, trọng tâm côn lệch trục tự sinh mô-men kéo đầu côn **trễ lại phía sau**, rồi **vọt qua đích (overshoot)** khi tay dừng.
  2. **Body Lead tự động:** Cho thân/hông/vai đọc pose sớm hơn tay `Δt_lead` (2–3 khung), đồng thời cộng độ nghiêng thân tỉ lệ với gia tốc tay và hướng quay `omega` (`torsoTilt += k_tilt * a_hF_x`).
  3. **Xung va chạm:** Tại khung kết thúc hitstop của đòn trúng, cộng xung ngược `omega = -e * omega_pre` trực tiếp vào trạng thái vật lý.
- **Tham số gợi ý:** Dùng tham số hóa `(f, ζ, r)`: tần số tự nhiên `f = 4.0–5.0 Hz`, giảm chấn `ζ = 0.55–0.68` (cho phép overshoot tự nhiên ~8–12°), phản ứng trước `r = 0.6–1.2`; `Δt_lead = 0.035–0.05s`. Khi vào trạng thái `dung`, nâng `ζ → 0.85` để côn đứng chắc.
- **Rủi ro & chống lỗi:**
  - *Trễ pha (phase lag)* làm côn chạm đích muộn 1–2 khung so với hitbox/SFX → bù bằng cách lấy mẫu sớm `w_tgt(t + dt_comp)` hoặc đặt `r ≥ 1.0`, đồng thời căn tia lửa/SFX theo `w_sim`.
  - *Rung như lò xo nhựa* nếu `ζ < 0.45` → kẹp `ζ ∈ [0.55, 0.9]`.

#### 3. Ưu tiên 3 (Tác động Cao / Công sức Trung bình): Tham số trượt tay liên tục dọc thân côn (`uF, span`) + Đánh hai đầu tự động
- **Thuật toán:**
  1. Thay kiểu cầm rời rạc `'duoi' / 'giua'` bằng 2 biến liên tục nội suy được:
     - `uF ∈ [0.15, 0.85]`: vị trí tay trước trên chiều dài chuẩn hóa `L = 650px` (`0` = đốc, `1` = ngọn).
     - `span ∈ [0.18, 0.40]`: khoảng cách 2 tay (`uB = uF - dir * span`).
  2. **Luật tự động theo loại hành động** (có thể ghi đè tại mốc):
     - Xoay/vòng nối/gạt gần: kéo `uF → 0.52`, `span → 0.20` (tay gom gần tâm).
     - Đâm/vụt tầm xa: trượt `uF → 0.26–0.32` (phóng dài ngọn thêm ~160px).
     - Đánh đốc (`activeEnd = -1`): đẩy `uF → 0.65–0.75`, tự đảo vai trò tay trước/sau; vệt côn và hitbox tự bám theo **đầu có vận tốc tiếp tuyến cao hơn** `argmax(|v_tipA|, |v_tipB|)`.
  3. **Đòn bẩy hai tay:** Khi `|omega|` lớn, cho tay sau tạo lực đối nghịch (kéo ngược hướng tay trước) thay vì bám thụ động.
- **Tham số gợi ý:** `maxSlideSpeed = 3.5 /s` (trượt hết nửa cây côn trong ~0.12s); tầm tay `dist(vai, tay) ≤ 0.95 * maxArmLen`.
- **Rủi ro & chống lỗi:** Trượt nhanh làm gãy khuỷu tay IK hoặc côn cắt xuyên thân Xanh → ưu tiên dịch nhẹ `hF`/nghiêng vai khi tay chạm giới hạn tầm với, và dùng cờ `zOrder` (`truoc_than` / `sau_than`) cho thân côn.

#### 4. Ưu tiên 4 (Tác động Cao / Công sức Trung bình-Cao): Bộ sinh vòng nối tự động giữa 2 đòn (Vòng tròn / Số 8 / Nón đâm) + Giả lập 2.5D
- **Thuật toán:**
  Khi nối 2 mốc đánh `A → B` trong cùng chuỗi (`Δt = t_B - t_A ∈ [0.14s, 0.35s]`):
  1. **`vong` (Luân côn — chống cần gạt nước):** Nếu `Δw` ngược chiều với `omega_A` (tức phải phanh lại quay ngược), thay góc đích thành `w_B_eff = w_A + sign(omega_A) * (2π - |Δw|)` để côn **quay tiếp trọn vòng theo đà cũ**, đồng thời tự thu `uF → 0.50` ở giữa khoảng.
  2. **`so8` (Hoa côn):** Tự chèn quỹ đạo Lissajous cho `hF(s) = center + (Rx*sin(2πs), Ry*sin(4πs))`, đổi `zOrder` ở `s = 0.5` (nửa vòng trước thân, nửa vòng sau thân) và co chiều dài phối cảnh `L_draw = L * (1 - d * sin²(πs))`.
  3. **`non_dam` (Xoay mũi cho tuyệt chiêu đâm liên hoàn kiểu Vạn Phật):** Thay đường ray ngang bằng dao động lệch pha 90° giữa `hF_y` và góc `w` (đầu côn vạch hình elip, đan xen mục tiêu đầu–ngực–bụng với biên độ `±12°`) kết hợp trượt tay `uF` thu-phóng theo từng nhát.
- **Tham số gợi ý:** Co phối cảnh `d = 0.25–0.35`; `Rx = 45px`, `Ry = 28px`; góc nón đâm `±10–15°`.
- **Rủi ro & chống lỗi:**
  - *Khó đọc đòn chính* do quá nhiều vòng quay → quy ước vẽ: pha vòng nối chỉ có vệt mờ mảnh (`alpha 0.15–0.22`), pha đánh thật mới mở vệt sáng dày + âm thanh rít gió.
  - *Xuyên người Đỏ khi áp sát* → nếu `dist(Xanh, Do) < 0.55 * L`, tự chuyển vòng nối sang `sau_than` (vòng qua sau lưng/trên đầu) và co `uF → 0.55`.

#### 5. Ưu tiên 5 (Tác động Trung bình-Cao / Công sức Thấp): Uốn cong đàn hồi thân côn (Bézier Whip & Impact Ring)
- **Thuật toán:**
  Vẽ thân côn bằng **2 đoạn Bézier bậc 2** (hoặc 1 Bézier qua điểm cầm) thay vì đoạn thẳng:
  1. **Uốn theo gia tốc (Whip bend):** Độ lệch vuông góc ở mũi `bend_vel = clamp(-k_b * alpha_ang, -maxBend, maxBend)`.
  2. **Rung sau va chạm (Impact ring):** Kích hoạt dao động tắt dần tại khung va chạm `bend_imp(t) = A0 * exp(-λt) * sin(2π * f_vib * t)`.
  3. **Vệt cong:** Nối 4–5 tọa độ đầu côn gần nhất bằng spline thay vì đa giác thẳng giữa 2 khung.
- **Tham số gợi ý:** `maxBend = 24–30px` (~4–5% chiều dài côn); `A0 = 25px`, `f_vib = 30–36 Hz`, `λ = 16 /s` (tắt hẳn sau ~0.16s).
- **Rủi ro & chống lỗi:** Nếu `maxBend > 45px` hoặc `f_vib < 18 Hz`, côn sẽ trông mềm như ống cao su → giữ chặt biên độ ≤ 5% chiều dài và tắt rung trong 2–3 chu kỳ.

---

### D. Đề xuất thử nhanh (A/B Test)

1. **Đoạn nên sửa trước:** **`lientiep_xahanh` (`11.40s – 12.43s`, dài ~1 giây)** — xem [lientiep_xahanh.jpg](../../out/phong-phim/lientiep_xahanh.jpg) và [xahanh_y_chong.jpg](../../out/phong-phim/xahanh_y_chong.jpg).
   - *Lý do:* Ngắn nhất, đã có sẵn lưới 32 khung 30fps để soi từng khung, và hội tụ đủ cả 4 lỗi nặng nhất (dừng chết ở `11.73–11.80` & `12.00–12.10`, cần gạt nước 4 nhịp, đứng thẳng giơ gậy ở `12.37`, không trượt tay).
2. **Trình tự thử 3 bước trên đúng đoạn này (giữ nguyên mốc kịch bản cũ):**
   - **Bước 1:** Bật spline TCB + gắn `loaiMoc = 'qua'` cho các mốc trả đà + nới trần góc `65°/khung` → kiểm tra hết đứng hình ở `11.73–11.80` và `12.00–12.10`.
   - **Bước 2:** Bật lò xo-giảm chấn góc (`f=4.5, ζ=0.6`) + thân dẫn trước `0.04s` + uốn Bézier thân côn → kiểm tra hết dáng đứng thẳng đơ ở `12.37`, xuất hiện độ vẩy whip.
   - **Bước 3:** Bật tự động trượt tay `uF` (thu về `0.5` lúc xoay, phóng về `0.28` ở cú đánh `12.23`) + chèn 1 vòng nối `vong` thay cho nhịp kéo ngược `11.83→11.97`.
3. **Tiêu chí đạt khi so sánh trước/sau:** Xuất lại đúng 2 ảnh `lientiep_xahanh` và `xahanh_y_chong`. Ảnh chồng mới phải mất bó gậy xếp lớp nằm ngang, chuyển sang cung tròn/elip liền mạch; trên dải 32 khung không còn chuỗi 3 khung liên tiếp côn đứng góc cố định trừ lúc hitstop.
4. **Bài thử kế tiếp (sau khi đạt bước trên):** Chạy thử riêng đoạn **`tamcon_v` (`62.60s – 64.50s`)** để kiểm chứng riêng bộ đôi **đánh-bật-vòng nối (`e = 0.45` + `vong`)** và **uốn rung va chạm Bézier** tại 3 điểm chạm `63.10`, `63.67`, `64.17`.
