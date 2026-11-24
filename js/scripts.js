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
  title: 'CUỒNG CHIẾN', subtitle: 'Rừng tre · 60s', duration: 56, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 220, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 860, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    { t: 0.8, actor: 'red', action: 'exchange', with: 'blue', beats: [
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
      { by: 'a', do: 'grab', part: 'shoulder', hand: 'handF', duration: 1.2, after: 'up', approach: true },                 // chụp vai kéo ngược
      { by: 'a', do: 'pull', after: 0.2 },                                                                                  // giật
      { by: 'b', do: 'breakFree', after: 0.2 },                                                                             // xoay thoát khoá
      { by: 'b', do: 'osotoGari', after: 'free' },                                                                          // móc sau gối → Đỏ ngã ngửa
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
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // lộn qua đầu → ĐỔI BÊN
      { by: 'b', do: 'pushKick', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'land' },                    // đạp vào lưng
      /* ---------- HỒI 4 – ĐỈNH ĐIỂM VẬT LỘN (khu tre đêm) ---------- */
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'chargedPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'up', special: true },// Đỏ NỔI GIẬN: gồng, đấm cực mạnh → đỡ vẫn văng
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // lộn lại, lao vào
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đụng nhau giữa đường → đỡ
      { by: 'b', do: 'suplex', after: 'free' },                                                                             // luồn ra sau, khoá thân, SUPLEX
      { by: 'b', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.2, after: 'up', approach: true },                    // túm cổ tay kéo về
      { by: 'a', do: 'pull', after: 0.2 },                                                                                  // giật
      { by: 'a', do: 'grab', part: 'neck', hand: 'both', duration: 1.0, after: 0.2 },                                       // ôm cổ
      { by: 'a', do: 'knee', hit: 'body', strength: 'heavy', snap: false, after: 0.18 },                                    // thúc gối
      { by: 'a', do: 'spinThrow', after: 0.12 },                                                                            // xoay hông QUĂNG văng sang bên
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
      { by: 'a', do: 'slowmo', duration: 0.03, scale: 0.02, after: 'land', wait: 0.3 },                                     // khung hình đóng băng
    ] },
  ],
};

/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS, nhịp DUEL) =================
   Kịch bản bổ sung: combo dày, phá combo, truy kích trên không, vật liên hoàn — không ai đứng yên.
   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/filmgen.py — xem BIENKICH.md. */
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: 56, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 200, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 880, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    { t: 0.0, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- PHASE 1 – FIRST STRIKE (khu tre ban ngày) ---------- */
      { by: 'a', do: 'jab', hit: 'slip', strength: 'light' },                                                               // lao vào nhau · jab → nghiêng đầu né
      { by: 'a', do: 'cross', hit: 'parry', strength: 'medium' },                                                           // cross → gạt
      { by: 'a', do: 'lowKick', hit: 'jump', strength: 'medium', after: 'free' },                                           // đá thấp → nhảy tránh
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy' },                                                  // gối bay → Đỏ chặn 2 tay
      { by: 'b', do: 'roundKick', hit: 'duck', strength: 'heavy', after: 'free' },                                          // đáp xuống, roundhouse → cúi né
      { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', special: true },                   // HẤT TUNG lên cao
      { by: 'a', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'a', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không ↔
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // văng ra, lộn lại, phụt lao ngược về
      { by: 'b', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đá bay chặn đầu → đỡ
      { by: 'b', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'a', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'b', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'a', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- PHASE 2 – COMBO BREAKER (khu tre hoàng hôn) ---------- */
      { by: 'a', do: 'pushKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // đạp văng
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // lao về
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'medium', after: 'near', near: 280 },                              // đá vòng vào sườn
      { by: 'a', do: 'hook', hit: 'duck', strength: 'heavy', after: 'free' },                                               // Đỏ phản đòn ngay → cúi né
      { by: 'b', do: 'frontKick', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                    // double kick: cú 1 bị đỡ…
      { by: 'b', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback' },                                  // …cú 2 xuyên thế thủ → văng xa
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // lộn lại, phụt lao về
      { by: 'a', do: 'tackle', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 300 },          // HÚC VAI → Xanh văng
      { by: 'b', do: 'wallJump', after: 'up' },                                                                             // dùng thân trúc bật lại
      { by: 'b', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 260 },                        // flying side kick → Đỏ chặn
      { by: 'a', do: 'hipThrow', after: 'free' },                                                                           // đổi hướng lực, QUẬT QUA HÔNG
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.55 },
      /* ---------- PHASE 3 – AIR COMBO (khu tre sương) ---------- */
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'up' },                  // đá xoay vào bụng → văng
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free', special: true }, // tornado ↔
      { by: 'a', do: 'flyingKnee', hit: 'chest', strength: 'heavy', react: 'airKnockback', with: true },                    // ↔ gối bay: VA NHAU giữa không trung, văng 2 phía
      { by: 'a', do: 'meteorKick', hit: 'crossBlock', strength: 'heavy', after: 'up' },                                     // đổi hướng giữa trời, METEOR KICK → đỡ chéo
      { by: 'a', do: 'hammerFist', hit: 'backstep', strength: 'heavy', after: 'free' },                                     // đấm cắm xuống → né vào giây cuối
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // lộn qua đầu → ĐỔI BÊN
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'land' },                // từ sau lưng đá xoay → văng
      /* ---------- PHASE 4 – GRAPPLE OVERDRIVE (khu tre đêm) ---------- */
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.2, after: 'up', approach: true },                    // bắt cổ tay
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', snap: false, after: 0.2 },                                    // giật ngược, gối
      { by: 'b', do: 'breakFree' },                                                                                         // xoay thoát khoá
      { by: 'b', do: 'deashiBarai', after: 'free' },                                                                        // leg sweep → Đỏ ngã
      { by: 'a', do: 'suplex', after: 'up' },                                                                               // bật dậy, lao vào, SUPLEX
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'up', special: true },                        // ground pound → Xanh lăn ra
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                  // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'a', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5 },                                                    // lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'b', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'a', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- PHASE 5 – BREAK THE LIMIT (khu tre ban ngày) ---------- */
      { by: 'a', do: 'idle', after: 'land', cam: 'high', camFor: 0.9 },                                                     // nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)
      { by: 'b', do: 'idle', with: true },
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'heavy', after: 'up' },                                              // đá thấp chân trụ
      { by: 'b', do: 'axeKick', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                      // axe kick → bắt chéo tay đỡ
      { by: 'a', do: 'doublePunch', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'free' },                 // bật dậy, đấm đôi → văng
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // lao về
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đụng giữa đường
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', special: true },                   // HẤT TUNG lên cao
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không ↔
      { by: 'a', do: 'airDash', after: 'up' },                                                                              // văng ra, lộn lại, phụt lao ngược về
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đá bay chặn đầu → đỡ
      { by: 'a', do: 'wallJump', after: 'up' },                                                                             // đạp thân trúc bật lại
      { by: 'a', do: 'tornadoKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 260 },                       // spinning heel kick cực mạnh → đỡ, trượt dài
      /* ---------- PHASE 6 – FINAL OVERDRIVE ---------- */
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', after: 'free' },                                              // phản đòn gối
      { by: 'a', do: 'toss', after: 'free' },                                                                               // khoá gối, QUĂNG LÊN CAO
      { by: 'a', do: 'airJump', chase: true, after: 0.35 },                                                                 // nhảy theo
      { by: 'a', do: 'cross', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                      // tung đòn giữa trời ↔
      { by: 'b', do: 'pushKick', hit: 'body', strength: 'heavy', react: 'airKnockback', with: true },                       // ↔ 2 chân đẩy ngược → cả 2 bật ra xa
      { by: 'a', do: 'chargedPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', big: true, down: true, special: true, after: 'up' },// ĐỒNG THỜI LAO VÀO: super punch ↔
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', big: true, down: true, with: true },// ↔ spinning kick: va chạm, shockwave
      { by: 'a', do: 'cmu_guard_kata', loop: true, duration: 1.6, after: 'up', wait: 0.4 },                                 // bụi tan: đứng dậy vào thế… cắt cảnh
      { by: 'b', do: 'cmu_guard_boxing2', loop: true, duration: 1.6, with: true },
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

