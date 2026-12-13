'use strict';
/* Stickman Shorts Engine — scripts.js: KỊCH BẢN CHI TIẾT do Claude (đạo diễn) viết.
   Mỗi mục = 1 kịch bản timeline đầy đủ (actors + events). Hiện thành nút ở mục "Kịch bản Claude viết".
   Mở thẳng: index.html#script=<tên>. Quy tắc viết: xem DAODIEN.md */
const SCRIPTS = {};

/* ================= PHIM: CUỒNG CHIẾN – RỪNG TRE (60s video, xuất 30 FPS, nhịp DUEL) =================
   ĐỎ – kẻ áp đảo (áp sát, vật, quăng) · XANH – kẻ phản đòn (né hiểm, đổi bên, phản công). Không vũ khí.
   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/film/filmgen.py — xem BIENKICH.md. */
SCRIPTS['Cuồng chiến – Rừng tre'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Rừng tre · 60s', duration: 59.5, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 220, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 860, y: 1400, weapon: 'none', boots: true },
  ],
  music: { bpm: 140, acts: [{ t: 0, lvl: 1 }, { t: 20, lvl: 2 }, { t: 42, lvl: 3 }], end: 64 },
  events: [
    { t: 0.3, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- HỒI 1 – KHAI CHIẾN (dưới đất, nhanh) ---------- */
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium' },                                                            // lao vào cross → nghiêng đầu né
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium' },                                                             // móc bụng
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy' },                                                              // móc ngang → né
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'medium' },                                                          // quét chân trụ → Đỏ nhảy tránh
      { by: 'a', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy' },                                                // xoay đá ngược → đỡ chéo, trượt lùi
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                   // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'b', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5, maxWait: 4 },                                        // dậy → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'free' },                                               // jab
      { by: 'b', do: 'cross', hit: 'block', strength: 'medium' },                                                           // cross
      { by: 'b', do: 'hook', hit: 'duck', strength: 'heavy' },                                                              // hook → né
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hook', hit: 'slip', strength: 'medium', after: 'end' },                                               // phản đòn móc bụng [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'end' },                                      // đá vòng → đỡ cao [bác sĩ phim: chờ động tác trước xong]
      { by: 'a', do: 'cross', hit: 'parry', strength: 'medium', after: 'free' },                                            // cross → gạt
      { by: 'b', do: 'shoulderThrow', after: 'free' },                                                                      // chụp cổ tay, kéo QUA VAI
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                  // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'a', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5, maxWait: 4 },                                        // dậy → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'b', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'land', near: 280, snap: false },           // gặp nhau giữa đường → đỡ chéo [bác sĩ phim: bỏ canh tầm; chờ tiếp đất]
      /* ---------- HỒI 2 – LÊN TRỜI (không chiến giữa thân trúc) ---------- */
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'uppercutPunch', hit: 'slip', strength: 'heavy', after: 'end' },                                       // HẤT TUNG lên cao [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không ↔
      { by: 'a', do: 'airDash', after: 'up', maxWait: 4 },                                                                  // văng ra, dậy, phụt lao ngược về
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đá bay chặn đầu → đỡ
      { by: 'b', do: 'stalkJump', after: 'up' },                                                                            // đạp thân trúc bật ngược lên cao
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'end', near: 260, special: true, snap: false },// FLYING SIDE KICK TRÚNG NGỰC → Đỏ văng gãy trúc [bác sĩ phim: bỏ canh tầm; chờ động tác trước xong]
      { by: 'a', do: 'airDash', after: 'up', maxWait: 4 },                                                                  // Đỏ dậy, phụt lao về
      { by: 'a', do: 'flyingKnee', hit: 'backstep', strength: 'heavy', after: 'near', near: 280 },                          // gối bay → Xanh tránh
      { by: 'b', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                // tornado ↔
      { by: 'a', do: 'flyingKnee', hit: 'chest', strength: 'heavy', react: 'airKnockback', with: true },                    // ↔ gối bay: VA NHAU giữa không trung, văng 2 phía
      { by: 'b', do: 'airDash', after: 'up', maxWait: 4 },                                                                  // phụt phản lực lướt tới
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', after: 'end', near: 260 },                              // đánh khi đang lướt [bác sĩ phim: chờ động tác trước xong]
      { by: 'a', do: 'spinHeelKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },               // ĐÁ VĂNG XA (camera theo người bay)
      { by: 'b', do: 'airDash', after: 'up', cam: 'wide', camFor: 0.5, maxWait: 4 },                                        // dậy → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔ cùng lao vào nhau
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // gặp nhau giữa đường → đỡ chéo
      /* ---------- HỒI 3 – LẶNG RỒI NỔI GIẬN ---------- */
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // bác sĩ phim: chèn
      { by: 'b', do: 'idle', after: 'up', maxWait: 4 },                                                                     // Xanh lồm cồm dậy [bác sĩ phim: chèn bật lùi (tách người)]
      { by: 'a', do: 'idle', after: 'free', cam: 'wide', camFor: 0.7 },                                                     // KHOẢNG LẶNG CĂNG: tấn thấp, gườm nhau, lá rơi (cảnh rộng)
      { by: 'a', do: 'slowmo', duration: 0.02, scale: 0.5, after: 0.6 },
      { by: 'a', do: 'chargedPunch', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free', special: true },// Đỏ NỔI GIẬN: gồng, lao tới đấm TRÚNG NGỰC → Xanh văng gãy trúc, nước nổ
      { by: 'b', do: 'airDash', after: 'up', maxWait: 4 },                                                                  // Xanh lộn dậy, lao vào
      { by: 'a', do: 'airDash', with: true },                                                                               // ↔
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280 },                        // đụng nhau giữa đường → đỡ
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // bác sĩ phim: chèn
      { by: 'b', do: 'suplex', after: 'free' },                                                                             // luồn ra sau, khoá thân, SUPLEX [bác sĩ phim: chèn bật lùi (tách người)]
      { by: 'b', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'hipThrow', after: 'up', maxWait: 4 },                                                                 // Đỏ ôm eo, QUẬT QUA HÔNG
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.35, after: 0.55 },
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'uppercutPunch', hit: 'slip', strength: 'heavy', after: 'end' },                                       // HẤT TUNG lên cao [bác sĩ phim: chèn lướt vào trước; chờ động tác trước xong; đổi thành pha NÉ (slip); chèn lướt vào trước]
      { by: 'a', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'a', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'end' },                   // đá trên không ↔ [bác sĩ phim: chờ động tác trước xong]
      { by: 'b', do: 'airDash', after: 'up', maxWait: 4 },                                                                  // văng ra, dậy, phụt lao ngược về
      { by: 'b', do: 'flyingKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 280, snap: false },           // đá bay chặn đầu → đỡ [bác sĩ phim: bỏ canh tầm]
      { by: 'a', do: 'tornadoKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'free' },                // tornado ↔
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'flyingKnee', hit: 'backstep', strength: 'heavy', with: true, after: 'end' },                          // ↔ gối bay: VA NHAU giữa không trung, văng 2 phía [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; đổi thành pha NÉ (backstep)]
      /* ---------- HỒI 4 – TĂNG TỐC VÀ K.O. ---------- */
      { by: 'b', do: 'idle', after: 'up', maxWait: 4 },                                                                     // Xanh lảo đảo đứng dậy
      { by: 'a', do: 'overdrive', after: 'free', speed: 1.5, for: 12 },                                                     // Đỏ BÙNG SỨC: mọi đòn nhanh gấp rưỡi
      { by: 'a', do: 'chargedPunch', hit: 'body', strength: 'heavy', react: 'launchUp', physics: 'anime', force: 1.5, big: true, down: true, special: true, after: 'free' },// ĐẤM TỤ LỰC CHÚC NGƯỢC VÀO BỤNG — HẤT LÊN TẬN TRĂNG
      { by: 'a', do: 'airJump', chase: true, time: 0.6, gap: 60, after: 0.12 },                                             // bật vút lên đuổi theo
      { by: 'a', do: 'airThrow', after: 0.75 },                                                                             // chộp giữa trời, NỆN CHÚC XUỐNG MẶT NƯỚC
      { by: 'a', do: 'ko', after: 'land', maxWait: 3 },                                                                     // K.O. — Đỏ đứng thở dốc
    ] },
  ],
};

/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS, nhịp DUEL) =================
   CẤU TRÚC 3 HỒI: thăm dò → Đỏ áp đảo (Xanh gần thua) → Xanh OVERDRIVE lật kèo → K.O. Đỏ = sức mạnh · Xanh = tốc độ.
   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/film/filmgen.py — xem BIENKICH.md. */
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: 57.5, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 430, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 650, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 150, acts: [{ t: 0, lvl: 1 }, { t: 16.5, lvl: 2 }, { t: 42.5, lvl: 3 }], end: 64 },
  events: [
    { t: 0.15, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- HOOK – va chạm ngay giữa khung (0–1s) ---------- */
      { by: 'a', do: 'hook', hit: 'chest', strength: 'heavy', approach: false },                                            // Đỏ móc nặng ↔
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', approach: false, with: true, after: 'end' },             // ↔ Xanh đá vòng: 2 đòn chạm nhau giữa khung [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước]
      /* ---------- HỒI 1 – THĂM DÒ (0–15s): Xanh nhanh, né; Đỏ nặng, chắc ---------- */
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'jab', hit: 'slip', strength: 'light', after: 'free' },                                                // Xanh thăm dò nhanh [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'jab', hit: 'block', strength: 'light' },                                                              // [bác sĩ phim: chèn lướt vào trước]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy', after: 'free' },                                               // Đỏ móc NẶNG → Xanh nghiêng né [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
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
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'jab', hit: 'face', strength: 'light' },                                                               // thẳng – móc [bác sĩ phim: chèn lướt vào trước]
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'hook', hit: 'slip', strength: 'medium', after: 'end' },                                               // [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      /* ---------- HỒI 2 – BIẾN CỐ (15–40s): Đỏ ÁP ĐẢO, Xanh gần thua ---------- */
      { by: 'b', do: 'flyingKnee', hit: 'crossBlock', strength: 'heavy', after: 'end' },                                    // Xanh liều lao gối bay… [bác sĩ phim: chờ động tác trước xong]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hook', hit: 'slip', strength: 'medium', after: 'free' },                                              // …Đỏ gạt rồi móc TRÚNG bụng [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium', after: 'end' },                                              // thẳng TRÚNG mặt [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'end' },                    // đạp văng Xanh [bác sĩ phim: chờ động tác trước xong]
      { by: 'b', do: 'cmu_hit_stagger', after: 'up', camFor: 1.2, cam: 'close', maxWait: 4.5 },                             // Xanh đáp xuống LOẠNG CHOẠNG (gần thua) [bác sĩ phim: hạn chờ có chủ ý]
      { by: 'a', do: 'airDash', after: 'free' },                                                                            // Đỏ lao tới không cho thở
      { by: 'a', do: 'hook', hit: 'face', strength: 'medium', after: 'end', near: 260 },                                    // móc TRÚNG [bác sĩ phim: chờ động tác trước xong]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'cross', hit: 'slip', strength: 'heavy', after: 'end' },                                               // thẳng TRÚNG [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // Xanh cố thoát bằng lộn qua đầu…
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'tackle', hit: 'slip', strength: 'heavy', after: 'end', snap: false },                                 // …Đỏ quay lại HÚC trúng [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn lướt vào trước; bỏ canh tầm; đổi thành pha NÉ (slip)]
      { by: 'b', do: 'cmu_hit_stumble', after: 'up' },                                                                      // Xanh vấp, gượng đứng
      { by: 'a', do: 'backLeap', after: 'free' },                                                                           // KHOẢNG LẶNG giữa hồi: Xanh lùi lại thở dốc, Đỏ tấn rộng khiêu khích
      { by: 'b', do: 'backLeap', with: true },
      { by: 'a', do: 'idle', after: 'land', cam: 'wide', camFor: 1.5, maxWait: 3.5 },
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'slowmo', duration: 0.02, scale: 0.5, after: 1.5 },
      { by: 'b', do: 'airDash', after: 'up' },                                                                              // Xanh lộn lại, lao về
      { by: 'b', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'near', near: 280 },                          // → Đỏ đỡ
      { by: 'a', do: 'hipThrow', after: 'free' },                                                                           // Đỏ ôm eo QUẬT QUA HÔNG
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.35, after: 0.55 },
      { by: 'b', do: 'jab', hit: 'block', strength: 'light', after: 'up' },                                                 // Xanh lồm cồm dậy, đánh yếu
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hook', hit: 'slip', strength: 'medium', after: 'free' },                                              // Đỏ móc TRÚNG bụng [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'uppercutPunch', hit: 'slip', strength: 'medium', after: 'end' },                                      // móc ngược TRÚNG bụng [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'backLeap', after: 'free' },                                                                           // bác sĩ phim: chèn
      { by: 'a', do: 'cross', hit: 'slip', strength: 'medium', after: 'end' },                                              // thẳng TRÚNG mặt [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn bật lùi (tách người); chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'spinThrow', after: 'free' },                                                                          // xoay hông QUĂNG
      { by: 'b', do: 'slideIn', after: 'up' },                                                                              // Xanh cố lướt vào
      { by: 'b', do: 'jab', hit: 'block', strength: 'light' },
      { by: 'a', do: 'suplex', after: 'free' },                                                                             // Đỏ bắt được, SUPLEX
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.3, after: 0.45 },
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hammerFist', hit: 'backstep', strength: 'heavy', after: 'up' },                                       // Đỏ nện xuống → Xanh lăn né [bác sĩ phim: chèn lướt vào trước]
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // Xanh bật lùi, thở dốc
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy', after: 'end' },                                                // Đỏ dồn tiếp → Xanh chỉ kịp đỡ [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'a', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'end' },                    // đạp vỡ thế đỡ, văng [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước]
      { by: 'b', do: 'cmu_hit_stagger', after: 'up' },                                                                      // Xanh loạng choạng lần nữa
      { by: 'a', do: 'meteorKick', hit: 'backstep', strength: 'heavy', after: 'end', special: true },                       // ĐỎ BẬT CAO, METEOR KICK (chiêu lớn #1) → Xanh né trong gang tấc
      /* ---------- HỒI 3 – LẬT KÈO (40–60s): Xanh OVERDRIVE → K.O. ---------- */
      { by: 'a', do: 'backLeap', after: 'free' },                                                                           // KHOẢNG LẶNG trước lật kèo: 2 bên gồng thế
      { by: 'b', do: 'backLeap', with: true },
      { by: 'a', do: 'idle', after: 'land', cam: 'wide', camFor: 1.2, maxWait: 3.5 },
      { by: 'b', do: 'idle', with: true },
      { by: 'a', do: 'slowmo', duration: 0.02, scale: 0.5, after: 1.2 },
      { by: 'b', do: 'overdrive', after: 'free', for: 16 },                                                                 // XANH BẬT SỨC MẠNH: hào quang, tối viền, speed lines (chiêu lớn #2)
      { by: 'b', do: 'airDash', after: 0.5 },                                                                               // phụt lao tới nhanh gấp đôi
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // bác sĩ phim: chèn
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'flyingKnee', hit: 'backstep', strength: 'medium', after: 'end', near: 280 },                          // gối bay TRÚNG [bác sĩ phim: chờ động tác trước xong; chèn bật lùi (tách người); chèn lướt vào trước; đổi thành pha NÉ (backstep)]
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'jab', hit: 'slip', strength: 'light', after: 'free' },                                                // dồn: thẳng – thẳng – móc – đá [bác sĩ phim: chèn lướt vào trước; đổi thành pha NÉ (slip)]
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'cross', hit: 'slip', strength: 'medium', after: 'end' },                                              // [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước; chèn lướt vào trước; đổi thành pha NÉ (slip); đổi thành pha NÉ (slip)]
      { by: 'b', do: 'hook', hit: 'body', strength: 'medium', after: 'end' },                                               // [bác sĩ phim: chờ động tác trước xong]
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'end' },                   // [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước]
      { by: 'a', do: 'chargedPunch', hit: 'crossBlock', strength: 'heavy', after: 'up' },                                   // Đỏ gồng đánh trả → Xanh đỡ được
      { by: 'b', do: 'crossOver', after: 'free' },                                                                          // lộn qua đầu → ĐỔI BÊN
      { by: 'b', do: 'spinHeelKick', hit: 'body', strength: 'medium', after: 'land' },                                      // ra sau lưng xoay gót TRÚNG
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'backLeap', after: 'free' },                                                                           // bác sĩ phim: chèn
      { by: 'b', do: 'uppercutPunch', hit: 'slip', strength: 'heavy', after: 'end' },                                       // HẤT TUNG Đỏ [bác sĩ phim: chèn lướt vào trước; chờ động tác trước xong; chèn lướt vào trước; đổi thành pha NÉ (slip); chèn bật lùi (tách người)]
      { by: 'b', do: 'airJump', chase: true, after: 0.1 },                                                                  // nhảy đuổi
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không
      { by: 'b', do: 'stalkJump', after: 'up' },                                                                            // Xanh ĐẠP THÂN TRÚC bật ngược lại
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'end', near: 280 },       // đá bay TRÚNG trên không [bác sĩ phim: chờ động tác trước xong; chèn lướt vào trước]
      { by: 'a', do: 'hook', hit: 'slip', strength: 'heavy', after: 'free' },                                               // Đỏ quơ tay nặng nề → Xanh né
      { by: 'b', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', after: 'end' },                    // Xanh hất tung [bác sĩ phim: chờ động tác trước xong]
      { by: 'b', do: 'airJump', chase: true, after: 0.1 },                                                                  // nhảy đuổi
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near' },                  // đá trên không, Đỏ văng
      { by: 'a', do: 'cmu_hit_stagger', after: 'up' },                                                                      // ĐỎ loạng choạng (đảo vai)
      { by: 'b', do: 'slideIn', after: 'free' },                                                                            // bác sĩ phim: chèn
      { by: 'b', do: 'tornadoKick', hit: 'face', strength: 'heavy', react: 'airKnockback', big: true, down: true, special: true, after: 'free' },// CÚ CHỐT: TORNADO KICK (chiêu lớn #3) [bác sĩ phim: chèn lướt vào trước]
      { by: 'b', do: 'chase', after: 'land' },                                                                              // Xanh bật tới chỗ Đỏ ngã
      { by: 'b', do: 'ko', after: 'land', wait: 0.15 },                                                                     // K.O.
    ] },
  ],
};

/* ================= PHIM: LIÊN HOÀN CƯỚC (Lật kèo · 45s) — sinh bởi tools/film/phim.py từ lien_hoan_cuoc.py ================= */
SCRIPTS['Liên hoàn cước (v2)'] = {
  title: 'LIÊN HOÀN CƯỚC', subtitle: 'Lật kèo · 45s', duration: 38.3, fps: 60, soft: true, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 300, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 780, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 165, acts: [{ t: 0, lvl: 2 }, { t: 31.5, lvl: 3 }], end: 60 },
  events: [
    { t: 0.2, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- MỞ MÀN – VA CHẠM NGAY ---------- */
      { by: 'b', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                 // Xanh lao vào xoay gót ngay giây đầu → Đỏ đỡ chéo
      { by: 'a', do: 'roundKick', hit: 'body', strength: 'medium', after: 'land' },                                         // Đỏ đáp đất đá trả ngay
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'medium', with: true },                                            // ↔ Xanh đá CÙNG LÚC — cả 2 cùng trúng, cùng bật lùi
      /* ---------- HỒI 1 – ĐỔI ĐÒN LIÊN TỤC ---------- */
      { by: 'a', do: 'jab', hit: 'parry', strength: 'light', after: 'free' },                                               // Đỏ áp vào đấm thăm dò → Xanh gạt
      { by: 'b', do: 'lowKick', hit: 'jump', strength: 'light' },                                                           // Xanh phản ngay: quét chân → Đỏ bật nhảy
      { by: 'a', do: 'axeKick', hit: 'crossBlock', strength: 'heavy', after: 'land' },                                      // Đỏ đáp xuống BỔ CHÂN → Xanh đỡ chéo
      { by: 'b', do: 'spinSweep', hit: 'legs', strength: 'medium' },                                                        // Xanh hạ thấp TẢO ĐỊA TRÚNG chân
      { by: 'a', do: 'sideKick', hit: 'chest', strength: 'medium', after: 'free' },                                         // Đỏ đá ngang trả
      { by: 'b', do: 'sideKick', hit: 'block', strength: 'medium', with: true },                                            // ↔ cùng đá ngang: 2 bàn chân VA NHAU, cả 2 trượt lùi
      { by: 'b', do: 'butterflyKick', hit: 'chest', strength: 'medium', react: 'airKnockback', after: 'free' },             // Xanh ĐÁ BƯỚM lao tới TRÚNG → Đỏ lộn đáp chân
      { by: 'a', do: 'divingKick', hit: 'crossBlock', strength: 'heavy', after: 'up', maxWait: 3 },                         // Đỏ vừa đáp PHI CƯỚC CHÚC lao lại → Xanh đỡ chéo
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'light', after: 'free' },                                            // Xanh đá quét
      { by: 'a', do: 'spinThrow', after: 'free' },                                                                          // Đỏ CHỘP được, XOAY VÒNG QUĂNG văng
      /* ---------- HỒI 2 – ĐÁNH NHAU TRÊN KHÔNG ---------- */
      { by: 'a', do: 'airDash', after: 'free' },                                                                            // Đỏ THỪA THẮNG phụt lao tới ngay
      { by: 'a', do: 'axeKick', hit: 'miss', strength: 'heavy', after: 'land', maxWait: 3 },                                // Đỏ BỔ CHÂN xuống chỗ Xanh đang nằm → Xanh lăn tránh trong gang tấc
      { by: 'b', do: 'whirlwindKick', hit: 'face', strength: 'medium', react: 'airKnockback' },                             // Xanh bật lên TOÀN PHONG CƯỚC phản đòn TRÚNG → Đỏ lộn đáp chân
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'light', after: 'free' },                                            // Xanh dồn tiếp: quét chân
      { by: 'b', do: 'roundKick', hit: 'body', strength: 'heavy', react: 'launchUp', after: 'end' },                        // ĐÁ HẤT TUNG Đỏ lên
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // bật lên đuổi theo
      { by: 'b', do: 'roundKick', hit: 'chest', strength: 'medium', after: 'near' },                                        // đá vòng trên không
      { by: 'a', do: 'roundKick', hit: 'chest', strength: 'medium', react: 'airKnockback', after: 'near' },                 // Đỏ lấy lại thăng bằng ĐÁ TRẢ GIỮA KHÔNG → Xanh văng, cả 2 đáp xuống
      { by: 'a', do: 'airDash', after: 'up', maxWait: 3 },                                                                  // Đỏ đáp xuống phụt lao lên lại
      { by: 'b', do: 'splitKick', hit: 'crossBlock', strength: 'heavy', after: 'near', near: 300, maxWait: 4.5 },           // Xanh ĐÁ CHẺ ĐÔI đón đầu → Đỏ đỡ [bác sĩ phim: hạn chờ có chủ ý]
      { by: 'b', do: 'stalkJump', after: 'up', maxWait: 4 },                                                                // Xanh đạp thân trúc bật ngược
      { by: 'b', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'near', near: 260, special: true, snap: false },// FLYING SIDE KICK TRÚNG → Đỏ văng gãy trúc [bác sĩ phim: bỏ canh tầm]
      { by: 'a', do: 'slowmo', duration: 0.12, scale: 0.3, after: 0.6 },                                                    // Đỏ nằm gục — tưởng hết
      /* ---------- HỒI 3 – NỔI GIẬN LẬT KÈO ---------- */
      { by: 'a', do: 'overdrive', after: 'up', maxWait: 4, speed: 1.5, for: 14 },                                           // Đỏ GƯỢNG DẬY, BÙNG SỨC
      { by: 'b', do: 'kick540', hit: 'crossBlock', strength: 'heavy', after: 'free' },                                      // Xanh lao vào ĐÁ XOAY 540 kết liễu → Đỏ CHẶN
      { by: 'a', do: 'roundKick', hit: 'backstep', strength: 'medium', after: 'end', gap: 190 },                            // Đỏ đá trả TRÚNG [bác sĩ phim: chờ động tác trước xong; áp sát gần hơn (gap 190); đổi thành pha NÉ (backstep)]
      { by: 'b', do: 'spinHeelKick', hit: 'duck', strength: 'heavy' },                                                      // Xanh xoay gót → Đỏ cúi né
      { by: 'a', do: 'shoulderThrow', after: 'free' },                                                                      // Đỏ CHỤP CHÂN, QUĂNG QUA VAI
      { by: 'a', do: 'slowmo', duration: 0.1, scale: 0.3, after: 0.4 },
      /* ---------- HỒI 4 – DAO TỪ TRỜI RƠI XUỐNG ---------- */
      { by: 'b', do: 'weaponDrop', weapon: 'knife', after: 'free' },                                                        // 2 CON DAO rơi xoay từ trời ngay lúc Xanh lộn dậy — mỗi người chụp 1 cây
      { by: 'b', do: 'nSlash', hit: 'nGuard', strength: 'medium', after: 0.9 },                                             // Xanh chém ngang
      { by: 'a', do: 'nSlash', hit: 'nGuard', strength: 'medium', with: true },                                             // ↔ Đỏ chém CÙNG LÚC — 2 lưỡi dao VA NHAU tóe lửa
      { by: 'a', do: 'nBackSlash', hit: 'slip', strength: 'medium', after: 'free' },                                        // Đỏ chém trái tay → Xanh nghiêng né
      { by: 'b', do: 'nStab', hit: 'nGuard', strength: 'heavy' },                                                           // Xanh đâm trả → Đỏ chặn
      { by: 'a', do: 'nRising', hit: 'body', strength: 'medium' },                                                          // Đỏ chém hất TRÚNG
      { by: 'b', do: 'spinSweep', hit: 'legs', strength: 'medium' },                                                        // Xanh TẢO ĐỊA quét chân TRÚNG
      { by: 'a', do: 'nSlash', hit: 'backstep', strength: 'heavy', after: 'free' },                                         // Đỏ chém → Xanh lùi tránh
      { by: 'b', do: 'nStab', hit: 'chest', strength: 'medium', after: 'end' },                                             // Xanh đâm TRÚNG ngực [bác sĩ phim: chờ động tác trước xong]
      { by: 'a', do: 'nSlash', hit: 'nGuard', strength: 'heavy', after: 'free' },                                           // Đỏ chém trả → Xanh CHẶN, cả 2 bật lùi
      /* ---------- HỒI 5 – CÚ KẾT ---------- */
      { by: 'a', do: 'chargedPunch', hit: 'body', strength: 'heavy', react: 'launchUp', physics: 'anime', force: 1.5, big: true, down: true, special: true, after: 'free', gap: 240 },// ĐẤM TỤ LỰC VÀO BỤNG — HẤT LÊN TRĂNG
      { by: 'a', do: 'airJump', chase: true, time: 0.6, gap: 60, after: 0.12 },                                             // bật vút lên
      { by: 'a', do: 'airThrow', after: 0.75 },                                                                             // chộp giữa trời, NỆN XUỐNG NƯỚC
      { by: 'a', do: 'ko', after: 'land', maxWait: 3 },                                                                     // K.O. — Đỏ thở dốc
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

/* ================= PHIM: LỆCH MỘT NHỊP (Đỏ và Xanh) — sinh bởi tools/film/phim.py từ lech_mot_nhip.py ================= */
SCRIPTS['Lệch một nhịp'] = {
  title: 'LỆCH MỘT NHỊP', subtitle: 'Đỏ và Xanh', titleFor: 1.05, duration: 26.6, fps: 60, soft: true, scene: 'bamboo', landscape: 'grove', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 300, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 780, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 144, acts: [{ t: 0, lvl: 2 }, { t: 18.5333, lvl: 0 }, { t: 21.0333, lvl: 3 }, { t: 26.3833, lvl: 0 }], end: 45 },
  events: [
    { t: 0.2, actor: 'red', action: 'exchange', with: 'blue', beats: [
      /* ---------- GƯƠNG MẶT NƯỚC ---------- */
      { by: 'b', do: 'pose', pose: 'crouch', duration: 0.38, cam: 'pair', after: 'end' },                                   // Xanh nhún
      { by: 'a', do: 'pose', pose: 'crouch', duration: 0.38, with: true },                                                  // Đỏ nhún theo
      { by: 'b', do: 'sideKick', hit: 'body', expect: 'clash', cue: 'mirror', after: 'end', duration: 0.78, travel: 0.2, approach: false, snap: false },// Hai bàn chân gặp nhau giữa khung
      { by: 'a', do: 'sideKick', hit: 'body', expect: 'clash', duration: 0.78, travel: 0.2, approach: false, snap: false, with: true },// Đỏ khớp nhịp với Xanh
      { by: 'b', do: 'crossOver', after: 'free', cam: 'rise', height: 900, gap: 260 },                                      // Xanh vượt lên tán tre rồi đáp phía sau Đỏ
      { by: 'a', do: 'roundKick', hit: 'backstep', real: false, expect: 'dodged', after: 'land' },                          // Đỏ quay lại, Xanh đã lùi rồi
      { by: 'b', do: 'sideKick', hit: 'chest', expect: 'hit', strength: 'medium', react: 'airKnockback', after: 'free' },   // Xanh đáp lại đúng lúc Đỏ còn vội
      { by: 'a', do: 'run', gap: 480, after: 'up' },                                                                        // Đỏ lùi vội về vị trí cũ
      { by: 'a', do: 'pose', pose: 'standCrouch', duration: 0.52, after: 'end', cam: 'pair' },                              // Đỏ trụ lại
      { by: 'b', do: 'pose', pose: 'crouch', duration: 0.38, cam: 'pair', after: 'end' },                                   // Xanh nhún
      { by: 'a', do: 'pose', pose: 'crouch', duration: 0.38, with: true },                                                  // Đỏ nhún theo
      { by: 'b', do: 'sideKick', hit: 'body', expect: 'clash', cue: 'mirror', after: 'end', duration: 0.78, travel: 0.2, approach: false, snap: false },// Hai bàn chân gặp nhau giữa khung
      { by: 'a', do: 'sideKick', hit: 'body', expect: 'clash', duration: 0.78, travel: 0.2, approach: false, snap: false, with: true },// Đỏ khớp nhịp với Xanh
      /* ---------- CÀNG NHANH CÀNG TRỄ ---------- */
      { by: 'a', do: 'pose', pose: 'chestHold', duration: 0.72, after: 'free' },                                            // Đỏ khom lưng lấy hơi
      { by: 'b', do: 'pose', pose: 'standRelax', duration: 0.72, with: true },                                              // Xanh đã đứng thảnh thơi
      { by: 'a', do: 'crossOver', after: 'end', cam: 'rise', gap: 260, height: 1140, landscape: 'falls' },                  // Đỏ vọt qua màn sương, lộ ra thác nước
      { by: 'b', do: 'roundKick', hit: 'body', expect: 'hit', strength: 'heavy', react: 'launchUp', after: 'land', cam: 'stage' },// Xanh đã quay lại chờ sẵn
      { by: 'b', do: 'airJump', chase: true, after: 0.12 },                                                                 // Xanh bật lên cùng Đỏ
      { by: 'b', do: 'roundKick', hit: 'chest', expect: 'hit', strength: 'medium', react: 'airKnockback', after: 'near' },  // Trên cao Xanh vẫn đi trước
      { by: 'a', do: 'lowKick', hit: 'jump', expect: 'dodged', strength: 'light', after: 'up' },                            // Đỏ vừa đáp đã vội đáp trả, Xanh bật nhảy
      { by: 'b', do: 'crossOver', after: 'land', gap: 290, height: 970, cam: 'rise' },                                      // Xanh lặp lại cú lộn đầu phim
      { by: 'a', do: 'roundKick', hit: 'backstep', real: false, expect: 'dodged', after: 'land' },                          // Đỏ lại trễ đúng một nhịp
      { by: 'b', do: 'spinHeelKick', hit: 'chest', expect: 'hit', strength: 'medium', react: 'airKnockback', after: 'free' },// Đỏ bật ngược về
      { by: 'a', do: 'overdrive', after: 'up', speed: 1.25, cam: 'stage', for: 2.2 },                                       // Đỏ dốc sức đuổi theo
      { by: 'a', do: 'flyingKick', hit: 'crossBlock', expect: 'block', strength: 'heavy', after: 0.4 },                     // Xanh vẫn kịp chặn
      { by: 'b', do: 'pushKick', hit: 'body', expect: 'hit', strength: 'heavy', react: 'airKnockback', after: 'free', wait: 0.25 },// Đỏ kiệt sức
      /* ---------- ĐỎ CHỌN NHỊP CỦA MÌNH ---------- */
      { by: 'a', do: 'pose', pose: 'kneelDefeat', duration: 0.95, after: 'up' },                                            // Đỏ gục xuống nhìn mặt nước
      { by: 'b', do: 'walk', gap: 480, duration: 1.05, with: true },                                                        // Xanh thong thả đi tới
      { by: 'a', do: 'pose', pose: 'chestHold', duration: 0.58, after: 'end', cam: 'decision' },                            // Đỏ ôm ngực lấy hơi
      { by: 'b', do: 'pose', pose: 'standLean', duration: 1.2, with: true },                                                // Xanh tự tin ngả người chờ
      { by: 'a', do: 'pose', pose: 'standAlert', duration: 0.67, after: 'end', music: 0 },                                  // Đỏ ngẩng lên
      { by: 'b', do: 'pose', pose: 'crouch', duration: 0.38, cam: 'pair', after: 'end' },                                   // Xanh nhún
      { by: 'a', do: 'pose', pose: 'crouch', duration: 0.38, with: true },                                                  // Đỏ nhún theo
      { by: 'a', do: 'pose', pose: 'standRelax', duration: 1.5, after: 'end', cue: 'breakBeat' },                           // Đỏ chủ động đứng thẳng, thả cả hai tay
      { by: 'b', do: 'sideKick', hit: 'miss', expect: 'miss', duration: 0.78, travel: 0.2, approach: false, snap: false, with: true },// Giữa khung chỉ còn khoảng trống
      { by: 'b', do: 'pose', pose: 'standOver', duration: 0.7, after: 0.14 },                                               // Xanh chao người rồi nhìn xuống khoảng trống
      { by: 'a', do: 'step', after: 'end', gap: 310, music: 3 },                                                            // Đỏ đi trước lần đầu tiên
      /* ---------- MẶT NƯỚC LẶNG ---------- */
      { by: 'a', do: 'chargedPunch', hit: 'body', expect: 'hit', strength: 'heavy', react: 'launchUp', physics: 'anime', force: 1.5, big: true, down: true, special: true, after: 'end', gap: 400, cam: 'rise' },// Một nhịp duy nhất đưa Xanh lên cao
      { by: 'a', do: 'airJump', chase: true, time: 0.6, gap: 60, after: 0.12 },                                             // Đỏ theo lên
      { by: 'a', do: 'airThrow', after: 0.75, cue: 'splash' },                                                              // Hai bóng cùng rơi xuống mặt nước
      { by: 'a', do: 'ko', after: 'land', wait: 0.3, maxWait: 3, cue: 'exhale', music: 0 },                                 // Đỏ cúi xuống thở, nước lắng dần
    ] },
  ],
};
