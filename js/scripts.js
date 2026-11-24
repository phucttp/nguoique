'use strict';
/* Stickman Shorts Engine — scripts.js: KỊCH BẢN CHI TIẾT do Claude (đạo diễn) viết.
   Mỗi mục = 1 kịch bản timeline đầy đủ (actors + events). Hiện thành nút ở mục "Kịch bản Claude viết".
   Mở thẳng: index.html#script=<tên>. Quy tắc viết: xem DAODIEN.md */
const SCRIPTS = {};

/* ================= PHIM: CUỒNG CHIẾN – RỪNG TRE (60s, xuất 30 FPS) =================
   ĐỎ – kẻ áp đảo (áp sát, vật, quăng) · XANH – kẻ phản đòn (né hiểm, phá thế, phản công).
   Biên đạo kiểu phim võ hiệp rừng tre: mở bằng thế đối mặt trong gió lá, nhịp CĂNG – NHẢ (không đánh đều 60s),
   đạp thân tre bật lại, va chạm giữa không trung, kết bằng cú đối đầu trực diện + sóng xung kích + khung hình đóng băng.
   Cả phim = 1 chuỗi nhịp (exchange): mỗi đòn chạy khi điều kiện THẬT thoả (đòn trước có kết quả / đã tiếp đất / đã đứng dậy),
   không ghép clip theo giờ → vị trí, vận tốc, điểm nắm của 2 người dùng chung, không dịch chuyển tức thời. */
SCRIPTS['Cuồng chiến – Rừng tre'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Rừng tre · 60s', duration: 52, fps: 30,   // 52s mô phỏng + hitstop/slow-mo ≈ 60s VIDEO scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'red', color: '#ff3b3b', x: 260, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 820, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    // 00:00 – 01: đối mặt trong gió lá. Đỏ hạ trọng tâm, Xanh giơ tay thủ.
    { t: 0.0, actor: 'red', action: 'cmu_guard_kata', loop: true, duration: 1.0 },
    { t: 0.0, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 1.0 },
    { t: 1.0, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- HỒI 1 – KHAI CHIẾN: thăm dò rồi bùng nổ ---------- */
      { by: 'a', do: 'jab', hit: 'miss', strength: 'light' },                                   // nhử đấm thẳng
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium', after: 'end' },                   // lao vào Cross phải → nghiêng đầu né sát
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },                                  // móc trái vào bụng (ra ngay khi né xong)
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy' },                                   // gập người → xoay hông móc ngang → né
      { by: 'b', do: 'jab', hit: 'face', strength: 'light' },                                    // phản đòn dồn: thẳng – thẳng
      { by: 'b', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium' },                               // quét chân trụ → Đỏ nhảy tránh
      { by: 'a', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy' },                     // xoay người đá ngược → đỡ chéo, trượt lùi
      { by: 'a', do: 'jab', hit: 'block', strength: 'light' },                                   // 3 đòn liên tiếp: đỡ – gạt – né
      { by: 'a', do: 'hook', hit: 'parry', strength: 'medium' },
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium', after: 'free' },
      { by: 'b', do: 'shoulderThrow' },                                                          // chụp cổ tay, kéo qua vai
      { by: 'a', do: 'kipUp', after: 'land' },                                                   // lộn, chống tay, kip-up
      /* ---------- HỒI 2 – PHÁ THẾ VÀ VẬT LỘN ---------- */
      { by: 'a', do: 'pushKick', hit: 'block', strength: 'heavy', after: 'up' },                 // đá tống → chặn cẳng tay
      { by: 'b', do: 'hook', hit: 'face', strength: 'medium' },                                  // bước lệch ra ngoài, phản đòn liền
      { by: 'b', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback' },         // thúc vai vào thân → Đỏ lùi mạnh
      { by: 'a', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                    // giả vờ lùi rồi dồn lại
      { by: 'a', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'a', do: 'hipThrow', after: 'free' },                                                // ôm eo, hạ trọng tâm, quật qua hông
      { by: 'a', do: 'slowmo', duration: 0.3, scale: 0.35, after: 0.55 },
      { by: 'b', do: 'kipUp', after: 'land' },                                                   // tiếp đất bằng vai, bật dậy
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'up' },                      // đôi công: thẳng – móc – thẳng
      { by: 'a', do: 'hook', hit: 'duck', strength: 'medium' },
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      { by: 'a', do: 'cross', hit: 'parry', strength: 'medium', after: 'free' },
      { by: 'a', do: 'grab', part: 'shoulder', hand: 'handF', duration: 1.4, after: 'free', approach: true },   // đuổi theo chụp vai kéo ngược
      { by: 'a', do: 'pull', after: 0.25 },
      { by: 'b', do: 'breakFree', after: 0.25 },                                                 // xoay người thoát khoá
      { by: 'b', do: 'jab', hit: 'face', strength: 'light', after: 'free' },
      { by: 'b', do: 'osotoGari', after: 'free' },                                               // móc sau gối → Đỏ ngã ngửa
      /* ---------- HỒI 3 – TRUY ĐUỔI VÀ KHÔNG CHIẾN ---------- */
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'b', do: 'wallJump', after: 'up' },                                                  // chạy tới thân tre, đạp bật ngược
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'near', near: 260 },   // Flying Side Kick vào ngực
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.3, with: true },
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'flyingKnee', hit: 'backstep', strength: 'heavy', after: 'up' },            // bật lại bằng gối bay → Xanh tránh
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free' },   // tornado ↔ gối bay: va nhau giữa không trung
      { by: 'a', do: 'flyingKnee', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', with: true },
      { by: 'b', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'kipUp', with: true },
      { by: 'a', do: 'jab', hit: 'block', strength: 'light', after: 'up' },                      // vừa dậy đã lao vào: thẳng – thẳng – móc
      { by: 'a', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'roundKick', hit: 'highBlock', strength: 'heavy' },
      { by: 'a', do: 'spinBackfist', hit: 'backstep', strength: 'heavy', after: 'free' },        // xoay 360° móc tới → né
      { by: 'b', do: 'pushKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', recover: true },   // đạp vai đẩy văng → 2 bên tách ra
      /* ---------- HỒI 4 – ĐỈNH ĐIỂM VẬT LỘN: Đỏ nổi giận ---------- */
      { by: 'a', do: 'chargedPunch', hit: 'crossBlock', strength: 'heavy', after: 'up' },        // đập chân, gồng, đấm cực mạnh → đỡ vẫn bị đẩy lùi
      { by: 'a', do: 'hook', hit: 'block', strength: 'medium' },
      { by: 'a', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy' },
      { by: 'b', do: 'suplex', after: 'free' },                                                  // luồn ra sau, khoá thân, SUPLEX
      { by: 'b', do: 'slowmo', duration: 0.35, scale: 0.3, after: 0.5 },
      { by: 'a', do: 'getUpFront', after: 'land' },                                              // nảy, lăn, chống tay đứng dậy
      { by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.4, after: 'up', approach: true },   // túm cổ tay kéo về
      { by: 'a', do: 'pull', after: 0.25 },
      { by: 'a', do: 'grab', part: 'neck', hand: 'both', duration: 1.2, after: 0.25 },
      { by: 'a', do: 'knee', hit: 'body', strength: 'heavy', snap: false, after: 0.2 },          // thúc gối
      { by: 'a', do: 'spinThrow', after: 0.15 },                                                 // xoay hông quăng sang bên
      /* ---------- HỒI 5 – PHẢN CÔNG VÀ ĐẢO CHIỀU ---------- */
      { by: 'b', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'hook', hit: 'backstep', strength: 'heavy', after: 'up' },                  // đấm ngang → ngả người lùi
      { by: 'a', do: 'roundKick', hit: 'highBlock', strength: 'heavy' },                         // đá vòng cầu vào đầu → đỡ cao
      { by: 'b', do: 'jab', hit: 'face', strength: 'light' },                                    // Xanh lật thế: dồn ngược
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium' },                               // đá thấp chân trụ → Đỏ nhảy tránh…
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime' },   // …nhưng uppercut hất bay
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.35, with: true },
      { by: 'b', do: 'airJump', chase: true, after: 0.05 },                                      // đuổi theo, không dịch chuyển
      { by: 'b', do: 'cross', hit: 'miss', strength: 'heavy', after: 'near' },                   // đấm bay → Đỏ gạt
      { by: 'a', do: 'pushKick', hit: 'body', strength: 'heavy', react: 'airKnockback', physics: 'anime', recover: true },   // đạp ngược vào bụng
      /* ---------- HỒI 6 – ĐÒN KẾT LIỄU ---------- */
      { by: 'a', do: 'jab', hit: 'block', strength: 'light', after: 'land' },                    // đáp đất là lao vào: thẳng – móc – đá
      { by: 'a', do: 'hook', hit: 'parry', strength: 'medium' },
      { by: 'b', do: 'cross', hit: 'face', strength: 'medium', after: 'free' },
      { by: 'a', do: 'roundKick', hit: 'crossBlock', strength: 'heavy', after: 'free' },
      { by: 'b', do: 'dropkick', hit: 'backstep', strength: 'heavy', after: 'free' },            // đá bay 2 chân → Đỏ né ra ngoài
      { by: 'b', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'hook', hit: 'crossBlock', strength: 'heavy', after: 'up' },                // móc cực mạnh → chặn
      { by: 'a', do: 'cross', hit: 'block', strength: 'heavy' },
      { by: 'b', do: 'jab', hit: 'face', strength: 'light' },                                    // chụp tay, kéo, dồn đòn
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'heavy', react: 'airKnockback' },       // đá vòng cầu vào thân → Đỏ bật ngược
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'up' },            // meteor kick → Xanh tránh
      // cú đối đầu cuối: lùi lấy khoảng, khựng 1 nhịp → cùng lao vào nhau, đấm thẳng ↔ đá bay → bật văng 2 phía, sóng xung kích, lá tre tung
      { by: 'b', do: 'backLeap', after: 'free' },
      { by: 'a', do: 'cmu_guard_kata', loop: true, duration: 0.7, after: 'end' },
      { by: 'b', do: 'cmu_guard_boxing2', loop: true, duration: 0.7, with: true },
      { by: 'a', do: 'supermanPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'end' },
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', with: true },
      { by: 'a', do: 'slowmo', duration: 0.45, scale: 0.25, with: true },   // ~1.8s video
      { by: 'a', do: 'slowmo', duration: 0.03, scale: 0.02, after: 'land', wait: 0.4 },         // khung hình đóng băng ~1.5s video (duration = thời gian MÔ PHỎNG)
    ] },
  ],
};

/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS) =================
   Bổ sung cho "Cuồng chiến – Rừng tre": anime tốc độ cao, combo DÀY ĐẶC — không ai đứng yên quá lâu, đòn sau nối ngay khi đòn trước có kết quả.
   Có phá combo (gạt, phản đòn, quét, thoát khoá), truy kích trên không, va chạm giữa không trung, vật liên hoàn.
   Slow-mo: 'duration' = thời gian MÔ PHỎNG (video thật = duration / scale). duration kịch bản 56.5s + hitstop/slow-mo ≈ 60s video. */
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: 56.5, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'red', color: '#ff3b3b', x: 200, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 880, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    { t: 0.0, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- PHASE 1 – FIRST STRIKE ---------- */
      { by: 'a', do: 'jab', hit: 'slip', strength: 'light' },                                    // 2 bên lao vào nhau · jab → nghiêng đầu né
      { by: 'a', do: 'cross', hit: 'parry', strength: 'medium' },                                // cross → gạt
      { by: 'a', do: 'lowKick', hit: 'jump', strength: 'medium', after: 'free' },                // đá thấp chân trụ → nhảy tránh
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy' },                       // gối bay vào ngực → Đỏ chặn 2 tay
      { by: 'a', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', after: 'free' },   // hất chân, đẩy văng sang bên
      { by: 'b', do: 'roundKick', hit: 'duck', strength: 'heavy', after: 'free' },                 // roundhouse vào đầu → cúi né
      { by: 'a', do: 'uppercutPunch', hit: 'body', strength: 'heavy', react: 'launchUp', physics: 'anime' },       // uppercut vào bụng → nhấc khỏi đất
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.3, with: true },                          // 0.3s slow-mo
      { by: 'a', do: 'cross', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 0.12, approach: false },   // đấm bồi giữa không trung → bay xuyên bụi trúc
      { by: 'b', do: 'tornadoKick', hit: 'crossBlock', strength: 'heavy', after: 'land' },       // tiếp đất là lao tới đá xoay → đỡ cẳng tay
      { by: 'a', do: 'knee', hit: 'body', strength: 'heavy', react: 'knockdown', after: 'free' },   // kéo xuống, thúc gối → văng xuống đất
      /* ---------- PHASE 2 – COMBO BREAKER ---------- */
      { by: 'b', do: 'kipUp', after: 'land' },                                                   // lăn né, bật dậy
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'end' },                     // 2 cú đấm thân → Đỏ chặn cả hai
      { by: 'b', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'medium' },                             // bất ngờ đá vòng cầu vào sườn
      { by: 'a', do: 'hook', hit: 'duck', strength: 'heavy', after: 'free' },                    // Đỏ phản đòn ngay → Xanh cúi né
      { by: 'b', do: 'deashiBarai', after: 'free' },                                             // móc chân → Đỏ mất thăng bằng
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'lowKick', hit: 'jump', strength: 'heavy', after: 'end' },                   // sweep ngược lại → Xanh nhảy qua
      { by: 'b', do: 'frontKick', hit: 'crossBlock', strength: 'heavy' },                        // double kick: cú 1 bị đỡ…
      { by: 'b', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'chestKnockback' },     // …cú 2 xuyên thế thủ → Đỏ trượt dài
      { by: 'a', do: 'tackle', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free' },   // húc vai → Xanh văng vào thân trúc
      { by: 'b', do: 'wallJump', after: 'land' },                                                // dùng thân trúc bật lại
      { by: 'b', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 260 },   // flying side kick → Đỏ chặn
      { by: 'a', do: 'hipThrow', after: 'free' },                                                // đổi hướng lực, quật qua hông
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.55 },
      /* ---------- PHASE 3 – AIR COMBO ---------- */
      { by: 'a', do: 'hammerFist', hit: 'backstep', strength: 'heavy', after: 'free' },          // đạp bồi khi Xanh còn dưới đất → lăn né
      { by: 'b', do: 'kipUp', after: 'land' },
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'heavy', react: 'chestKnockback', after: 'end' },   // đá xoay vào bụng → Đỏ lùi
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },   // aerial roundhouse ↔ Đỏ đá trả: 2 cú đá va nhau giữa không trung
      { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', with: true },
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.25, with: true },                         // 0.4s slow-mo + vòng xung kích
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'b', do: 'kipUp', with: true },
      { by: 'a', do: 'meteorKick', hit: 'crossBlock', strength: 'heavy', after: 'end' },          // meteor kick → bắt chéo tay đỡ, bị ép xuống
      { by: 'a', do: 'hammerFist', hit: 'backstep', strength: 'heavy', after: 'free' },          // đấm cắm xuống → né vào giây cuối, đất nổ
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'heavy', react: 'chestKnockback', after: 'free' },   // vòng ra sau đá xoay vào lưng
      /* ---------- PHASE 4 – GRAPPLE OVERDRIVE ---------- */
      { by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.2, after: 'free', approach: true },   // bắt cổ tay
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', snap: false, after: 0.2 },         // Xanh giật ngược, gối
      { by: 'b', do: 'breakFree', after: 'contact' },                                            // xoay thoát khoá
      { by: 'b', do: 'spinBackfist', hit: 'block', strength: 'medium', after: 'free' },          // xoay người đánh trả → Đỏ đỡ
      { by: 'a', do: 'grab', part: 'neck', hand: 'both', duration: 1.0, after: 'free' },         // clinch
      { by: 'b', do: 'resist', after: 0.15 },
      { by: 'a', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', after: 0.4 },   // phá thế bằng húc vai
      { by: 'a', do: 'suplex', after: 'free' },                                                  // lao vào, SUPLEX
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.45 },                        // slow-mo ở đỉnh quỹ đạo
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'end' },            // ground pound → Xanh lăn ra
      { by: 'b', do: 'kipUp', after: 'land' },
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'heavy', after: 'end' },                // phản công từ bên hông
      /* ---------- PHASE 5 – BREAK THE LIMIT ---------- */
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                    // jab – cross – hook → chặn cả 3
      { by: 'b', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'hook', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'jab', hit: 'miss', strength: 'light' },                                    // nhử đấm cao…
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'heavy', after: 'end' },                  // …đá thấp chân trụ → mất thăng bằng
      { by: 'b', do: 'axeKick', hit: 'crossBlock', strength: 'heavy', after: 'free' },           // axe kick → bắt chéo tay đỡ
      { by: 'a', do: 'doublePunch', hit: 'body', strength: 'heavy', after: 'free' },             // bật dậy hất chân, đấm đôi vào thân
      { by: 'a', do: 'supermanPunch', hit: 'slip', strength: 'heavy', after: 'free' },           // superman punch → né sát
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp' },       // uppercut phản đòn → Đỏ bật lên
      { by: 'b', do: 'slowmo', duration: 0.08, scale: 0.3, with: true },
      { by: 'b', do: 'airJump', chase: true, after: 0.05 },                                      // bật nhảy đuổi
      { by: 'b', do: 'roundKick', hit: 'crossBlock', strength: 'heavy', after: 'near' },         // 3 cú đá trên không: đỡ…
      { by: 'b', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 0.1 },   // …trúng → bay ngang rừng trúc
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.3, with: true },
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'a', do: 'wallJump', after: 'end' },                                                  // đạp thân trúc bật lại
      { by: 'a', do: 'tornadoKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 260 },   // spinning heel kick cực mạnh
      /* ---------- PHASE 6 – FINAL OVERDRIVE ---------- */
      { by: 'a', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                    // jab – cross – hook: đỡ – đỡ – né
      { by: 'a', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'a', do: 'hook', hit: 'duck', strength: 'heavy' },
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', after: 'free' },                   // phản đòn bằng gối
      { by: 'a', do: 'toss', after: 'free' },                                                    // khoá gối, quăng lên cao
      { by: 'a', do: 'airJump', chase: true, after: 0.35 },                                      // nhảy theo
      { by: 'a', do: 'cross', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },   // tung đòn giữa trời
      { by: 'b', do: 'pushKick', hit: 'body', strength: 'heavy', react: 'airKnockback', with: true },   // Xanh dùng chân đẩy ngược → cả 2 bật ra
      { by: 'a', do: 'kipUp', after: 'land' },
      { by: 'b', do: 'kipUp', with: true },
      { by: 'a', do: 'chargedPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'end' },   // đồng thời lao vào: super punch ↔ spinning kick
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', with: true },
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.25, with: true },                        // freeze + shockwave + slow-mo văng 2 hướng
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.8 },                                        // bụi tan: từ từ đứng dậy
      { by: 'b', do: 'kipUp', with: true },
      { by: 'a', do: 'cmu_guard_kata', loop: true, duration: 2.0, after: 'end' },                 // vào thế chiến đấu… cắt cảnh
      { by: 'b', do: 'cmu_guard_boxing2', loop: true, duration: 2.0, with: true },
    ] },
  ],
};

/* ---------------- CUỒNG CHIẾN KIẾM (combat v2 — vũ khí) ----------------
   Cùng 6 hồi với "Cuồng chiến (v2)" nhưng Đỏ cầm KATANA, Xanh cầm GẬY. Đòn chém/quét = mocap CMU (cường điệu 2D). */
SCRIPTS['Cuồng chiến kiếm (v2)'] = {
  title: 'CUỒNG CHIẾN · KIẾM', subtitle: 'Katana vs Gậy · v2', duration: 26, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 250, y: 1400, weapon: 'staff', boots: true },
    { id: 'red', color: '#ff3b3b', x: 840, y: 1400, weapon: 'katana' },
  ],
  events: [
    { t: 0.8, actor: 'red', action: 'exchange', with: 'blue', beats: [
      // 1. THĂM DÒ: chém – chặn – quét – chặn
      { by: 'a', do: 'kSlashDiag', hit: 'sGuard', strength: 'medium' },
      { by: 'b', do: 'sSwing', hit: 'kGuard', strength: 'medium', after: 'free', wait: 0.15 },
      { by: 'a', do: 'kSlashSide', hit: 'face', strength: 'medium', after: 'free', wait: 0.2 },
      // 2. ĐÒN NẶNG: gậy quét chân → kiếm bổ đầu hất bay
      { by: 'b', do: 'sSweepLow', hit: 'legs', strength: 'heavy', after: 'free', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.3 },
      { by: 'b', do: 'sStrikeOver', hit: 'kGuard', strength: 'heavy', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kSlashDown', hit: 'body', strength: 'heavy', react: 'airKnockback', recover: true, after: 'free', wait: 0.15 },
      { by: 'a', do: 'slowmo', duration: 0.3, scale: 0.35, with: true },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.35 },
      // 3. VẬT: áp sát quét bàn chân
      { by: 'b', do: 'deashiBarai', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.6 },
      // 4. HẤT TUNG: chém xéo ngược hất bổng (anime)
      { by: 'a', do: 'kSlashDiagR', hit: 'body', strength: 'heavy', react: 'launchUp', physics: 'anime', after: 'up', wait: 0.3 },
      { by: 'a', do: 'slowmo', duration: 0.3, scale: 0.3, with: true },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.5 },
      // 5. TỐC ĐỘ CAO: cùng ra đòn, gậy dài tới trước → kiếm trượt
      { by: 'b', do: 'sSwing', hit: 'face', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kSlashSide', hit: 'miss', strength: 'medium', with: true },
      { by: 'b', do: 'sStrikeOver', hit: 'body', strength: 'heavy', react: 'chestKnockback', after: 'free' },
      { by: 'a', do: 'kSlashLow', hit: 'legs', strength: 'heavy', after: 'free', wait: 0.3 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.5 },
      // 6. KẾT LIỄU
      { by: 'a', do: 'kSlashDiag', hit: 'sGuard', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'b', do: 'sSwing', hit: 'body', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free' },
      { by: 'b', do: 'slowmo', duration: 0.4, scale: 0.3, with: true },
      { by: 'b', do: 'victory', after: 'land', wait: 0.8, maxWait: 5 },
    ] },
  ],
};

