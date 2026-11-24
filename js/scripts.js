'use strict';
/* Stickman Shorts Engine — scripts.js: KỊCH BẢN CHI TIẾT do Claude (đạo diễn) viết.
   Mỗi mục = 1 kịch bản timeline đầy đủ (actors + events). Hiện thành nút ở mục "Kịch bản Claude viết".
   Mở thẳng: index.html#script=<tên>. Quy tắc viết: xem DAODIEN.md */
const SCRIPTS = {};

/* ================= PHIM: CUỒNG CHIẾN – RỪNG TRE (60s video, xuất 30 FPS, nhịp DUEL) =================
   ĐỎ – kẻ áp đảo (áp sát, vật, quăng) · XANH – kẻ phản đòn (né hiểm, đổi bên, phản công). Không vũ khí.
   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/filmgen.py — xem BIENKICH.md. */
SCRIPTS['Cuồng chiến – Rừng tre'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Rừng tre · 60s', duration: 56.5, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 220, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 860, y: 1400, weapon: 'none', boots: true },
  ],
  music: { bpm: 140, acts: [{ t: 0, lvl: 1 }, { t: 20, lvl: 2 }, { t: 42, lvl: 3 }], end: 64 },
  events: [
    { t: 0.3, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- HỒI 1 – KHAI CHIẾN (khu tre ban ngày) ---------- */
      { by: 'a', do: 'jab', hit: 'miss', strength: 'light' },                                                               // nhử
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium' },                                                            // lao vào cross → nghiêng đầu né
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },                                                             // móc bụng
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy' },                                                              // móc ngang → né
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium' },                                                          // quét chân trụ → Đỏ nhảy tránh
      { by: 'a', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy' },                                                // xoay đá ngược → đỡ chéo, trượt lùi
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'b', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      { by: 'a', do: 'cross', hit: 'parry', strength: 'medium', after: 'free' },                                            // cross → gạt
      { by: 'b', do: 'shoulderThrow', after: 'free' },                                                                      // chụp cổ tay, kéo QUA VAI
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                  // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'a', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'b', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- HỒI 2 – PHÁ THẾ VÀ VẬT LỘN (khu tre hoàng hôn) ---------- */
      { by: 'b', do: 'pushKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // đạp văng Đỏ ra khỏi khu
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // Đỏ phụt lao vào lại
      { by: 'a', do: 'pushKick', hit: 'block', strength: 'heavy', after: 'near', near: 280 },                               // đá tống → chặn cẳng tay
      { by: 'b', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', after: 'free' },                     // bước lệch, thúc vai → Đỏ lùi
      { by: 'a', do: 'hipThrow', after: 'free' },                                                                           // ôm eo, QUẬT QUA HÔNG
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.35, after: 0.55 },
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp' },                                  // HẤT TUNG lên cao
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không ↔
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // văng ra, lộn lại, phụt lao ngược về
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đá bay chặn đầu → đỡ
      { by: 'a', do: 'hook', hit: 'duck', strength: 'heavy', after: 'up' },                                                 // Đỏ đuổi theo móc nặng → Xanh cúi né
      { by: 'b', do: 'osotoGari', after: 'free' },                                                                          // Xanh lách vào, móc sau gối → Đỏ ngã ngửa
      /* ---------- HỒI 3 – TRUY ĐUỔI VÀ KHÔNG CHIẾN (khu tre sương) ---------- */
      { by: 'b', do: 'wallJump', after: 'up' },                                                                             // đạp thân tre bật ngược
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'near', near: 260, special: true },// FLYING SIDE KICK vào ngực
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // văng xuyên rừng, lộn lại, phụt lao về
      { by: 'a', do: 'flyingKnee', hit: 'backstep', strength: 'heavy', after: 'near', near: 280 },                          // gối bay → Xanh tránh
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                // tornado ↔
      { by: 'a', do: 'flyingKnee', hit: 'chest', strength: 'heavy', react: 'airKnockback', with: true },                    // ↔ gối bay: VA NHAU giữa không trung, văng 2 phía
      { by: 'b', do: 'spinHeelKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },               // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'a', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'b', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'a', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- HỒI 4 – ĐỈNH ĐIỂM VẬT LỘN (khu tre đêm) ---------- */
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'chargedPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'up', special: true },// Đỏ NỔI GIẬN: gồng, đấm cực mạnh → đỡ vẫn văng
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // lộn lại, lao vào
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đụng nhau giữa đường → đỡ
      { by: 'b', do: 'suplex', after: 'free' },                                                                             // luồn ra sau, khoá thân, SUPLEX
      { by: 'b', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'hook', hit: 'body', strength: 'heavy', after: 'up' },                                                 // Đỏ móc TRÚNG bụng
      { by: 'a', do: 'knee', hit: 'body', strength: 'heavy' },                                                              // thúc gối TRÚNG
      { by: 'a', do: 'spinThrow', after: 'free' },                                                                          // xoay hông QUĂNG văng sang bên
      /* ---------- HỒI 5 – PHẢN CÔNG VÀ ĐẢO CHIỀU (khu tre ban ngày) ---------- */
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // Xanh lao về từ xa
      { by: 'b', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // → đỡ
      { by: 'a', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'free' },                                     // đá vòng cầu vào đầu → đỡ cao
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium', after: 'free' },                                           // đá chân trụ → Đỏ nhảy tránh…
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', special: true },                   // HẤT TUNG lên cao
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không ↔
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // văng ra, lộn lại, phụt lao ngược về
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đá bay chặn đầu → đỡ
      { by: 'a', do: 'pushKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'b', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- HỒI 6 – ĐÒN KẾT LIỄU ---------- */
      { by: 'b', do: 'dropkick', hit: 'backstep', strength: 'heavy', after: 'free' },                                       // đá bay 2 chân → Đỏ né ra ngoài
      { by: 'a', do: 'hook', hit: 'crossBlock', strength: 'heavy', after: 'up' },                                           // móc cực mạnh → chặn
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // chụp tay, đá vòng vào thân → Đỏ văng ngược
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'up', special: true },                        // lộn lại giữa trời, METEOR KICK → Xanh tránh
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // bật lùi lấy khoảng
      { by: 'a', do: 'supermanPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', big: true, down: true, special: true, after: 'end' },// CÙNG LAO VÀO NHAU: đấm ↔
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', big: true, down: true, with: true },// ↔ đá bay: văng 2 phía, sóng xung kích
      { by: 'a', do: 'slowmo', duration: 0.03, scale: 0.02, after: 1.2, maxWait: 1.2 },                                     // khung hình đóng băng
    ] },
  ],
};

/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS, nhịp DUEL) =================
   CẤU TRÚC 3 HỒI: thăm dò → Đỏ áp đảo (Xanh gần thua) → Xanh OVERDRIVE lật kèo → K.O. Đỏ = sức mạnh · Xanh = tốc độ.
   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/filmgen.py — xem BIENKICH.md. */
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: 57.5, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 360, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 720, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 150, acts: [{ t: 0, lvl: 1 }, { t: 16.5, lvl: 2 }, { t: 42.5, lvl: 3 }], end: 64 },
  events: [
    { t: 0.15, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- HOOK – va chạm ngay giữa khung (0–1s) ---------- */
      { by: 'a', do: 'hook', hit: 'chest', strength: 'heavy', approach: false },                                            // Đỏ móc nặng ↔
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', approach: false, with: true },                           // ↔ Xanh đá vòng: 2 đòn chạm nhau giữa khung
      /* ---------- HỒI 1 – THĂM DÒ (0–15s): Xanh nhanh, né; Đỏ nặng, chắc ---------- */
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                                               // Xanh thăm dò nhanh
      { by: 'b', do: 'jab', hit: 'block', strength: 'light' },
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy', after: 'free' },                                               // Đỏ móc NẶNG → Xanh nghiêng né
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // Xanh lướt sát sàn vào trong
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'medium' },                                                          // đá thấp chân trụ
      { by: 'a', do: 'sideKick', hit: 'jump', strength: 'heavy', after: 'free' },                                           // Đỏ đạp nặng → Xanh lộn qua đầu né
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // lộn qua đầu → ĐỔI BÊN
      { by: 'b', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy', after: 'land' },                                 // Xanh xoay gót vào lưng → Đỏ quay lại đỡ, trượt lùi
      { by: 'a', do: 'tackle', hit: 'backstep', strength: 'heavy', after: 'free' },                                         // Đỏ HÚC VAI → Xanh bật lùi né
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                                               // Xanh dồn thẳng – thẳng – móc
      { by: 'b', do: 'cross', hit: 'block', strength: 'medium' },
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      { by: 'a', do: 'chargedPunch', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                 // Đỏ đấm tụ lực → Xanh đỡ chéo vẫn văng
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium', after: 'free' },                                           // đá thấp → nhảy tránh
      { by: 'b', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy' },                                                // xoay gót → đỡ chéo, trượt lùi
      { by: 'a', do: 'pushKick', hit: 'block', strength: 'heavy', after: 'free' },                                          // Đỏ đạp nặng → Xanh đỡ
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // Xanh lộn qua đầu đổi bên
      { by: 'b', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'land' },                                     // đá vòng → Đỏ đỡ cao
      { by: 'a', do: 'hook', hit: 'duck', strength: 'heavy', after: 'free' },                                               // Đỏ quay lại móc nặng → Xanh cúi né
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // lướt sát sàn
      { by: 'b', do: 'jab', hit: 'face', strength: 'light' },                                                               // thẳng – móc
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      /* ---------- HỒI 2 – BIẾN CỐ (15–40s): Đỏ ÁP ĐẢO, Xanh gần thua ---------- */
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'up' },                                     // Xanh liều lao gối bay…
      { by: 'a', do: 'hook', hit: 'body', strength: 'heavy', after: 'free' },                                               // …Đỏ gạt rồi móc TRÚNG bụng
      { by: 'a', do: 'cross', hit: 'face', strength: 'heavy' },                                                             // thẳng TRÚNG mặt
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback' },                                  // đạp văng Xanh
      { by: 'b', do: 'cmu_hit_stagger', after: 'up', camFor: 1.2, cam: 'close' },                                           // Xanh đáp xuống LOẠNG CHOẠNG (gần thua)
      { by: 'a', do: 'airDash', after: 'free' },                                                                            // Đỏ lao tới không cho thở
      { by: 'a', do: 'hook', hit: 'face', strength: 'heavy', after: 'near', near: 260 },                                    // móc TRÚNG
      { by: 'a', do: 'cross', hit: 'chest', strength: 'heavy', after: 'free' },                                             // thẳng TRÚNG
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // Xanh cố thoát bằng lộn qua đầu…
      { by: 'a', do: 'tackle', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'land' },                     // …Đỏ quay lại HÚC trúng
      { by: 'b', do: 'cmu_hit_stumble', after: 'up' },                                                                      // Xanh vấp, gượng đứng
      { by: 'a', do: 'backLeap', after: 'free' },                                                                           // KHOẢNG LẶNG giữa hồi: Xanh lùi lại thở dốc, Đỏ tấn rộng khiêu khích
      { by: 'b', do: 'backLeap', with: true },
      { by: 'a', do: 'idle', after: 'land', cam: 'wide', camFor: 1.5 },
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'slowmo', duration: 0.02, scale: 0.5, after: 1.5 },
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // Xanh lộn lại, lao về
      { by: 'b', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'near', near: 280 },                          // → Đỏ đỡ
      { by: 'a', do: 'hipThrow', after: 'free' },                                                                           // Đỏ ôm eo QUẬT QUA HÔNG
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.35, after: 0.55 },
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'up' },                                                 // Xanh lồm cồm dậy, đánh yếu
      { by: 'a', do: 'hook', hit: 'body', strength: 'heavy', after: 'free' },                                               // Đỏ móc TRÚNG bụng
      { by: 'a', do: 'knee', hit: 'body', strength: 'heavy' },                                                              // thúc gối TRÚNG
      { by: 'a', do: 'cross', hit: 'face', strength: 'heavy' },                                                             // thẳng TRÚNG mặt
      { by: 'a', do: 'spinThrow', after: 'free' },                                                                          // xoay hông QUĂNG
      { by: 'b', do: 'slideIn', after: 'up' },                                                                              // Xanh cố lướt vào
      { by: 'b', do: 'jab', hit: 'block', strength: 'light' },
      { by: 'a', do: 'suplex', after: 'free' },                                                                             // Đỏ bắt được, SUPLEX
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'hammerFist', hit: 'backstep', strength: 'heavy', after: 'up' },                                       // Đỏ nện xuống → Xanh lăn né
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // Xanh bật lùi, thở dốc
      { by: 'a', do: 'hook', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                         // Đỏ dồn tiếp → Xanh chỉ kịp đỡ
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // đạp vỡ thế đỡ, văng
      { by: 'b', do: 'cmu_hit_stagger', after: 'up' },                                                                      // Xanh loạng choạng lần nữa
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'end', special: true },                       // ĐỎ BẬT CAO, METEOR KICK (chiêu lớn #1) → Xanh né trong gang tấc
      /* ---------- HỒI 3 – LẬT KÈO (40–60s): Xanh OVERDRIVE → K.O. ---------- */
      { by: 'a', do: 'backLeap', after: 'free' },                                                                           // KHOẢNG LẶNG trước lật kèo: 2 bên gồng thế
      { by: 'b', do: 'backLeap', with: true },
      { by: 'a', do: 'idle', after: 'land', cam: 'wide', camFor: 1.2 },
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'slowmo', duration: 0.02, scale: 0.5, after: 1.2 },
      { by: 'b', do: 'overdrive', after: 'free', for: 16 },                                                                 // XANH BẬT SỨC MẠNH: hào quang, tối viền, speed lines (chiêu lớn #2)
      { by: 'b', do: 'airDash', after: 0.5 },                                                                               // phụt lao tới nhanh gấp đôi
      { by: 'b', do: 'flyingKnee', hit: 'chest', strength: 'heavy', after: 'near', near: 280 },                             // gối bay TRÚNG
      { by: 'b', do: 'jab', hit: 'face', strength: 'light', after: 'free' },                                                // dồn: thẳng – thẳng – móc – đá
      { by: 'b', do: 'cross', hit: 'face', strength: 'medium' },
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback' },
      { by: 'a', do: 'chargedPunch', hit: 'crossBlock', strength: 'heavy', after: 'up' },                                   // Đỏ gồng đánh trả → Xanh đỡ được
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // lộn qua đầu → ĐỔI BÊN
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'heavy', after: 'land' },                                       // ra sau lưng xoay gót TRÚNG
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', after: 'free' },                   // HẤT TUNG Đỏ
      { by: 'b', do: 'airJump', chase: true, after: 0.1 },                                                                  // nhảy đuổi
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không
      { by: 'b', do: 'stalkJump', after: 'up' },                                                                            // Xanh ĐẠP THÂN TRÚC bật ngược lại
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 280 },      // đá bay TRÚNG trên không
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy', after: 'free' },                                               // Đỏ quơ tay nặng nề → Xanh né
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', after: 'free' },                   // Xanh hất tung
      { by: 'b', do: 'airJump', chase: true, after: 0.1 },                                                                  // nhảy đuổi
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không, Đỏ văng
      { by: 'a', do: 'cmu_hit_stagger', after: 'up' },                                                                      // ĐỎ loạng choạng (đảo vai)
      { by: 'b', do: 'tornadoKick', hit: 'face', strength: 'heavy', react: 'airKnockback', big: true, down: true, special: true, after: 'free' },// CÚ CHỐT: TORNADO KICK (chiêu lớn #3)
      { by: 'b', do: 'chase', after: 'land' },                                                                              // Xanh bật tới chỗ Đỏ ngã
      { by: 'b', do: 'ko', after: 'land', wait: 0.15 },                                                                     // K.O.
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

