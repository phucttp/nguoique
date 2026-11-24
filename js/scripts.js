'use strict';
/* Stickman Shorts Engine — scripts.js: KỊCH BẢN CHI TIẾT do Claude (đạo diễn) viết.
   Mỗi mục = 1 kịch bản timeline đầy đủ (actors + events). Hiện thành nút ở mục "Kịch bản Claude viết".
   Mở thẳng: index.html#script=<tên>. Quy tắc viết: xem DAODIEN.md */
const SCRIPTS = {};

/* ---------------- THÁP NƯỚC (16.5s) ----------------
   Dàn ý: Cam phục trên cục nóng ném luân → Xanh né → Cam nhảy xuống, Xanh đâm (đỡ) + chém hất (trúng)
   → Cam đấm đôi (Xanh đỡ) → Xanh lùi lấy đà, lộn chém → Cam văng gục → Cam đứng dậy ném luân,
   Xanh bám tháp nước né → hai bên lao vào khoá kiếm → Cam bị đẩy lùi → Xanh kết liễu → ăn mừng.
   Vị trí (x): B=360 O=760 | sau các pha ghi ở chú thích. */
SCRIPTS['Tháp nước'] = {
  title: 'THÁP NƯỚC', subtitle: 'Rooftop Showdown', duration: 16.5,
  actors: [
    { id: 'blue', color: '#00d2ff', x: 360, y: 1400, weapon: 'sword', boots: true },
    { id: 'orange', color: '#ff6b00', x: 760, y: 1400, weapon: 'chakram' },
  ],
  events: [
    // 1. Móc câu: Cam nhảy lên cục nóng (O→930 trên cao), ném luân; Xanh nhảy né
    { t: 0.3, actor: 'orange', action: 'jump', to: 'ac', height: 220, duration: 0.8 },
    { t: 1.3, actor: 'orange', action: 'throwChakram', dist: 530 },                  // H = 1.932
    { t: 1.672, actor: 'blue', action: 'jump', to: [330, 1400], height: 300, duration: 0.7 },   // B=330
    // 2. Cam nhảy xuống (O=720); Xanh đâm → Cam đỡ; Xanh chém hất → Cam trúng (O=920)
    { t: 2.5, actor: 'orange', action: 'jump', to: [720, 1400], height: 160, duration: 0.6 },
    { t: 3.2, actor: 'blue', action: 'thrust', hitstop: 0, shake: 6 },               // gap 390, H=3.425, B=500
    { t: 3.341, actor: 'orange', action: 'block', duration: 0.3, hitstop: 3, shake: 14 },
    { t: 3.75, actor: 'blue', action: 'uppercut' },                                  // H=3.981, B=560
    { t: 3.981, actor: 'orange', action: 'knockback', to: [920, 1400], duration: 0.45, hitstop: 0, shake: 0 },
    // 3. Cam phản công đấm đôi → Xanh đỡ (O=830)
    { t: 4.75, actor: 'orange', action: 'doublePunch', hitstop: 0, shake: 6 },       // H=5.122
    { t: 5.038, actor: 'blue', action: 'block', duration: 0.3, hitstop: 3, shake: 14 },
    // 4. Xanh lùi lấy đà rồi lộn chém → Cam văng gục (O=1100, B=620)
    { t: 5.5, actor: 'blue', action: 'dash', to: [470, 1400], duration: 0.25 },
    { t: 5.85, actor: 'blue', action: 'flipSlash' },                                 // H=6.462
    { t: 6.462, actor: 'orange', action: 'launch', to: [1040, 1400], hitstop: 0 },
    // 5. Cam đứng dậy; Xanh bay tới bám tháp nước; Cam ném luân xa, luân bay dưới chân Xanh
    { t: 7.6, actor: 'orange', action: 'getup' },
    { t: 8.0, actor: 'blue', action: 'hang', prop: 'tank' },                         // B=256, treo 8.5–9.53
    { t: 8.6, actor: 'orange', action: 'throwChakram', dist: 720 },
    // 6. Cao trào: cả hai lao vào giữa, khoá kiếm (cách 440)
    { t: 10.0, actor: 'blue', action: 'dash', to: [460, 1400], duration: 0.3 },
    { t: 10.0, actor: 'orange', action: 'dash', to: [900, 1400], duration: 0.3 },
    { t: 10.4, actor: 'blue', action: 'clashLock' },
    { t: 10.4, actor: 'orange', action: 'clashLock' },
    { t: 12.0, actor: 'orange', action: 'knockback', to: [1000, 1400], duration: 0.45, hitstop: 0, shake: 10 },
    // 7. Kết liễu: Xanh áp sát, tụ lực, lao tới → Cam văng gục; ăn mừng
    { t: 12.3, actor: 'blue', action: 'dash', to: [560, 1400], duration: 0.25 },
    { t: 12.65, actor: 'blue', action: 'finisher' },                                 // H=13.518
    { t: 13.518, actor: 'orange', action: 'launch', to: [1080, 1400], hitstop: 0 },
    { t: 14.8, actor: 'blue', action: 'victory' },
  ],
};

/* ---------------- PHẢN ĐÒN v2 (tay không, ~31.5s) — nhịp học từ video ----------------
   Nguyên tắc: chuỗi đòn nhanh 0.25–0.35s/lần chạm, bên đỡ bị dội lùi / gạt / ngả / cúi; giữa các pha luôn bước chân;
   đổi phía bằng bật qua đầu; Cam áp đảo (Xanh gục 2 lần, bị đá văng vào tháp nước) → ~23s đòn quyết định của Cam
   hụt → Xanh vật qua vai, liên hoàn đá, hất tung, phóng ám khí → Xanh thắng.  X = Xanh, C = Cam (toạ độ sau pha). */
SCRIPTS['Phản đòn'] = {
  title: 'PHẢN ĐÒN', subtitle: 'Hand-to-hand', duration: 31.5, tempo: 0.85,     // chậm 15%
  actors: [
    { id: 'blue', color: '#00d2ff', x: 130, y: 1400, weapon: 'none', boots: true },
    { id: 'orange', color: '#ff6b00', x: 800, y: 1400, weapon: 'none' },
  ],
  events: [
    // ===== MÀN 1: Cam ép sân =====
    { t: 0.2, actor: 'orange', action: 'step', to: [600, 1400] },                          // C 800→600
    { t: 0.0, actor: 'blue', action: 'walk', to: [360, 1400], duration: 0.8 },             // X 130→360 đi thả lỏng vào sân
    // chuỗi 1: jab (đỡ) – cross (gạt) – [bước] móc (ngả né) – đá thấp (trúng) – đạp ngang (đỡ)
    { t: 0.85, actor: 'orange', action: 'jab', hitstop: 0, shake: 4 },
    { t: 0.85, actor: 'blue', action: 'block', duration: 0.3, hitstop: 1, shake: 8 },      // X→332
    { t: 1.12, actor: 'orange', action: 'cross', hitstop: 0, shake: 4 },
    { t: 1.15, actor: 'blue', action: 'parry', hitstop: 1 },
    { t: 1.42, actor: 'orange', action: 'step', to: [560, 1400], duration: 0.25 },         // C→560
    { t: 1.7, actor: 'orange', action: 'hook', hitstop: 0, shake: 0 },
    { t: 1.76, actor: 'blue', action: 'slip' },
    { t: 2.1, actor: 'orange', action: 'lowKick' },
    { t: 2.253, actor: 'blue', action: 'stagger' },                                        // X→282
    { t: 2.45, actor: 'orange', action: 'sideKick', hitstop: 0, shake: 6 },
    { t: 2.591, actor: 'blue', action: 'block', duration: 0.3, hitstop: 2, shake: 12 },    // X→254
    // Xanh thử phản: bước vào jab — Cam gạt rồi cross trúng
    { t: 2.95, actor: 'blue', action: 'step', to: [320, 1400], duration: 0.25 },           // X→320
    { t: 3.25, actor: 'blue', action: 'jab', hitstop: 0, shake: 4 },
    { t: 3.244, actor: 'orange', action: 'parry', hitstop: 1 },
    { t: 3.5, actor: 'orange', action: 'cross' },
    { t: 3.62, actor: 'blue', action: 'stagger' },                                         // X→270
    // Cam bước vào CHỐNG TAY LỘN NGƯỢC ĐÁ — Xanh né lùi, rồi bật qua đầu đổi phía
    { t: 3.8, actor: 'orange', action: 'step', to: [500, 1400], duration: 0.25 },          // C→500
    { t: 3.95, actor: 'orange', action: 'flipKick', hitstop: 0, shake: 0 },                 // đá ở 4.43
    { t: 4.28, actor: 'blue', action: 'backstep' },                                        // X→120
    { t: 4.75, actor: 'blue', action: 'jump', to: [760, 1400], height: 330, duration: 0.7 }, // X→760
    // chuỗi 2: gối (đỡ) – móc (gạt) – cùi chỏ (trúng, choáng)
    { t: 5.6, actor: 'orange', action: 'knee', hitstop: 0, shake: 6 },                     // C→550
    { t: 5.678, actor: 'blue', action: 'block', duration: 0.3, hitstop: 2, shake: 10 },    // X→788
    { t: 5.95, actor: 'orange', action: 'hook', hitstop: 0, shake: 4 },
    { t: 6.03, actor: 'blue', action: 'parry', hitstop: 1 },
    { t: 6.3, actor: 'orange', action: 'elbow' },                                          // C→590
    { t: 6.435, actor: 'blue', action: 'stagger' },                                        // X→838
    // Cam lùi lấy tầm, đạp ngang (Xanh cúi né), Xanh phản cross (Cam đỡ), Cam móc lên → Xanh văng gục
    { t: 7.0, actor: 'orange', action: 'step', to: [600, 1400] },                          // C→600 (cách 238)
    { t: 7.35, actor: 'orange', action: 'sideKick', hitstop: 0, shake: 0 },
    { t: 7.485, actor: 'blue', action: 'duck' },
    { t: 7.95, actor: 'blue', action: 'cross', hitstop: 0, shake: 4 },
    { t: 7.986, actor: 'orange', action: 'block', duration: 0.3, hitstop: 2, shake: 10 },  // C→572
    { t: 8.3, actor: 'orange', action: 'step', to: [630, 1400], duration: 0.22 },
    { t: 8.55, actor: 'orange', action: 'uppercut', hitstop: 5, shake: 26 },               // C→690
    { t: 8.781, actor: 'blue', action: 'launch', to: [1080, 1400], hitstop: 0 },          // X gục ở 1080

    // ===== MÀN 2: Xanh gượng dậy, có phản công nhưng Cam vẫn trội =====
    { t: 9.85, actor: 'orange', action: 'step', to: [840, 1400] },                         // C→840
    { t: 9.8, actor: 'blue', action: 'getup' },
    { t: 10.6, actor: 'orange', action: 'jab', hitstop: 0, shake: 4 },
    { t: 10.6, actor: 'blue', action: 'block', duration: 0.3, hitstop: 1, shake: 8 },
    { t: 10.88, actor: 'orange', action: 'cross', hitstop: 0, shake: 4 },
    { t: 10.91, actor: 'blue', action: 'parry', hitstop: 1 },
    { t: 11.1, actor: 'blue', action: 'jump', to: [600, 1400], height: 340, duration: 0.7 }, // X bật qua đầu → 600
    { t: 11.2, actor: 'orange', action: 'lowKick', hitstop: 0, shake: 0 },
    // Xanh phản: đá vòng cầu (Cam đỡ) – đạp ngang (Cam gạt); Cam móc trúng, đấm đôi (Xanh đỡ 2 lần)
    { t: 11.9, actor: 'blue', action: 'flyingKick', duration: 0.55, hitstop: 0, shake: 6 },  // ĐÁ BAY dang tay (C đỡ)
    { t: 12.191, actor: 'orange', action: 'block', duration: 0.3, hitstop: 2, shake: 12 }, // C→828
    { t: 12.5, actor: 'blue', action: 'sideKick', hitstop: 0, shake: 6 },
    { t: 12.635, actor: 'orange', action: 'parry', hitstop: 2 },
    { t: 12.95, actor: 'orange', action: 'step', to: [790, 1400], duration: 0.25 },
    { t: 13.2, actor: 'orange', action: 'hook' },
    { t: 13.37, actor: 'blue', action: 'stagger' },                                        // X→550
    { t: 13.6, actor: 'orange', action: 'lungeStrike', hitstop: 0, shake: 6 },             // LAO TỚI bước dài, C→670
    { t: 13.786, actor: 'blue', action: 'block', duration: 0.3, hitstop: 3, shake: 16, push: 56 },   // X→494
    // giằng co: Xanh lùi lấy khoảng 440 rồi cả hai lao vào
    { t: 14.3, actor: 'blue', action: 'backstep' },                                        // X→344
    { t: 14.75, actor: 'blue', action: 'step', to: [270, 1400], duration: 0.25 },          // X→270 (cách 430)
    { t: 15.1, actor: 'blue', action: 'clashLock' },
    { t: 15.1, actor: 'orange', action: 'clashLock' },
    { t: 16.65, actor: 'blue', action: 'knockback', to: [170, 1400], duration: 0.45, hitstop: 0, shake: 16 },
    // Cam bước vào, đá bay → Xanh văng vào chân tháp nước
    { t: 16.9, actor: 'orange', action: 'step', to: [600, 1400] },                         // C→600 (cách 430)
    { t: 17.4, actor: 'orange', action: 'flyingKick' },                                    // C→340
    { t: 17.679, actor: 'blue', action: 'knockback', to: [80, 1400], duration: 0.45, hitstop: 0, shake: 0 },

    // ===== MÀN 3: Cam dồn Xanh tới đường cùng =====
    { t: 18.3, actor: 'blue', action: 'step', to: [180, 1400], duration: 0.3 },            // X→180
    { t: 18.6, actor: 'orange', action: 'knee', hitstop: 0, shake: 6 },                    // C→390
    { t: 18.678, actor: 'blue', action: 'block', duration: 0.3, hitstop: 2, shake: 10 },   // X→152
    { t: 18.95, actor: 'orange', action: 'hook', hitstop: 0, shake: 0 },
    { t: 19.01, actor: 'blue', action: 'slip' },
    { t: 19.3, actor: 'orange', action: 'cross' },
    { t: 19.42, actor: 'blue', action: 'stagger' },                                        // X→102
    { t: 19.62, actor: 'orange', action: 'overhead', hitstop: 2, shake: 22 },              // C→310, đập đất sát Xanh
    { t: 19.735, actor: 'blue', action: 'jump', to: [560, 1400], height: 340, duration: 0.7 }, // X bật qua đầu → 560
    { t: 20.6, actor: 'orange', action: 'spinSlash', hitstop: 0, shake: 6 },               // C→430 (xoay người đấm)
    { t: 20.919, actor: 'blue', action: 'block', duration: 0.3, hitstop: 3, shake: 14 },   // X→588
    { t: 21.25, actor: 'orange', action: 'step', to: [360, 1400], duration: 0.25 },        // lùi lấy tầm
    { t: 21.55, actor: 'orange', action: 'flyingKnee', hitstop: 6, shake: 28 },            // BẬT NHẢY LÊN GỐI, C→480, trúng 21.838
    { t: 21.838, actor: 'blue', action: 'launch', to: [968, 1400], hitstop: 0 },          // X gục ở 968

    // ===== MÀN 4: ĐÒN QUYẾT ĐỊNH của Cam hụt → Xanh lật kèo =====
    { t: 22.86, actor: 'blue', action: 'getup' },
    { t: 22.6, actor: 'orange', action: 'step', to: [560, 1400] },                         // C→560
    { t: 23.2, actor: 'orange', action: 'finisher', hitstop: 2, shake: 30 },               // tụ lực, lao tới C→820
    { t: 23.808, actor: 'blue', action: 'jump', to: [380, 1400], height: 360, duration: 0.7 }, // Xanh bật qua đầu → 380
    { t: 24.45, actor: 'blue', action: 'sprint', to: [700, 1400], duration: 0.33 },        // CHẠY KHOM áp sau lưng Cam
    { t: 24.8, actor: 'blue', action: 'throwDown' },                                       // vật qua vai
    { t: 24.85, actor: 'orange', action: 'thrown', to: [470, 1400] },                      // C→470, đập sàn
    { t: 25.85, actor: 'orange', action: 'getup' },
    { t: 26.25, actor: 'blue', action: 'kickCombo' },                                      // X→580, 3 cú đá
    { t: 26.406, actor: 'orange', action: 'stagger' },                                     // C→420
    { t: 26.77, actor: 'orange', action: 'stagger' },                                      // C→370
    { t: 27.225, actor: 'orange', action: 'knockback', to: [320, 1400], duration: 0.4, hitstop: 0, shake: 0 },
    { t: 27.5, actor: 'blue', action: 'step', to: [550, 1400], duration: 0.25 },           // X→550
    { t: 27.8, actor: 'blue', action: 'uppercut', hitstop: 5, shake: 28 },                 // hất tung, X→490
    { t: 28.031, actor: 'orange', action: 'launchUp', to: [200, 1400] },
    { t: 28.45, actor: 'blue', action: 'throwShuriken' },                                  // ám khí trúng ~28.95
    { t: 29.75, actor: 'blue', action: 'victory' },
  ],
};

/* ---------------- THƯ VIỆN TƯ THẾ (xem từng thế theo bảng 14 nhóm) ---------------- */
SCRIPTS['Thư viện tư thế'] = {
  title: 'THƯ VIỆN TƯ THẾ', subtitle: 'Stickman Action Library', duration: 44.5,
  actors: [ { id: 'blue', color: '#00d2ff', x: 250, y: 1400, weapon: 'sword', boots: true, facing: 1 } ],
  events: [
    // 1. Đứng
    { t: 0.3, actor: 'blue', action: 'pose', pose: 'standRelax', duration: 1.0 },
    { t: 1.45, actor: 'blue', action: 'pose', pose: 'standAlert', duration: 0.9 },
    { t: 2.45, actor: 'blue', action: 'pose', pose: 'standLean', duration: 0.9 },
    { t: 3.45, actor: 'blue', action: 'pose', pose: 'standCrouch', duration: 0.9 },
    { t: 4.45, actor: 'blue', action: 'pose', pose: 'standGuard', duration: 0.9 },
    // 2–3. Đi / chạy
    { t: 5.45, actor: 'blue', action: 'walk', to: [430, 1400] },
    { t: 6.3, actor: 'blue', action: 'sneak', to: [330, 1400] },
    { t: 7.0, actor: 'blue', action: 'run', to: [450, 1400] },
    // 4–5. Nhảy / né / lộn
    { t: 7.6, actor: 'blue', action: 'jump', to: [560, 1400], height: 260, duration: 0.7 },
    { t: 8.45, actor: 'blue', action: 'roll' },
    { t: 9.2, actor: 'blue', action: 'walk', to: [450, 1400] },
    // 10. Di chuyển linh hoạt
    { t: 10.6, actor: 'blue', action: 'slideLow' },
    { t: 11.35, actor: 'blue', action: 'backstep' },
    { t: 11.85, actor: 'blue', action: 'dive' },
    { t: 12.7, actor: 'blue', action: 'run', to: [400, 1400] },
    // 7. Tấn công cầm kiếm
    { t: 13.6, actor: 'blue', action: 'slash' },
    { t: 14.1, actor: 'blue', action: 'thrust' },
    { t: 14.8, actor: 'blue', action: 'diagThrust' },
    { t: 15.5, actor: 'blue', action: 'wideSwing' },
    { t: 16.3, actor: 'blue', action: 'backstep' },
    { t: 16.8, actor: 'blue', action: 'overhead' },
    { t: 17.7, actor: 'blue', action: 'sweep' },
    { t: 18.4, actor: 'blue', action: 'walk', to: [420, 1400] },
    { t: 19.75, actor: 'blue', action: 'flyingKick' },
    { t: 20.5, actor: 'blue', action: 'uppercut' },
    // 8–9. Đỡ / phản
    { t: 21.2, actor: 'blue', action: 'block', duration: 0.35 },
    { t: 21.7, actor: 'blue', action: 'highBlock' },
    { t: 22.2, actor: 'blue', action: 'lowBlock' },
    { t: 22.75, actor: 'blue', action: 'retreatBlock' },
    { t: 23.4, actor: 'blue', action: 'parry' },
    { t: 23.9, actor: 'blue', action: 'slip' },
    { t: 24.4, actor: 'blue', action: 'duck' },
    // 12. Bị tấn công / ngã
    { t: 25.0, actor: 'blue', action: 'stagger' },
    { t: 25.5, actor: 'blue', action: 'hitBody' },
    { t: 26.3, actor: 'blue', action: 'knockback', to: [380, 1400], duration: 0.45, hitstop: 0, shake: 10 },
    { t: 26.9, actor: 'blue', action: 'launch', to: [200, 1400], hitstop: 0, shake: 10 },
    { t: 28.0, actor: 'blue', action: 'getup' },
    // 14. Tư thế khác
    { t: 29.0, actor: 'blue', action: 'pose', pose: 'sit', duration: 1.0 },
    { t: 30.1, actor: 'blue', action: 'pose', pose: 'kneel', duration: 1.0 },
    { t: 31.2, actor: 'blue', action: 'pose', pose: 'kneelDefeat', duration: 1.0 },
    { t: 32.3, actor: 'blue', action: 'pose', pose: 'chestHold', duration: 1.0 },
    { t: 33.4, actor: 'blue', action: 'pose', pose: 'handPlant', duration: 1.0 },
    // 11. Leo / nhảy cao + 13. Kết thúc
    { t: 34.5, actor: 'blue', action: 'heroLanding' },
    { t: 35.6, actor: 'blue', action: 'hang', prop: 'tank' },
    { t: 37.6, actor: 'blue', action: 'walk', to: [500, 1400] },
    { t: 38.7, actor: 'blue', action: 'swordSalute' },
    { t: 40.1, actor: 'blue', action: 'victoryJump' },
    // bổ sung (bảng tay không): đá thẳng, lộn sau, dừng đột ngột
    { t: 41.4, actor: 'blue', action: 'frontKick' },
    { t: 42.0, actor: 'blue', action: 'backflip' },
    { t: 43.0, actor: 'blue', action: 'skidStop' },
  ],
};

/* ---------------- XANH vs ĐỎ — kịch bản 30s theo storyboard người dùng (10 phân cảnh) ----------------
   Mốc frame 30FPS → giây = frame/30. Đòn hụt/đỡ ghi hitstop 0 để video giữ ≈30s. X = Xanh, Đ = Đỏ (toạ độ sau pha). */
SCRIPTS['Xanh vs Đỏ (storyboard)'] = {
  title: 'XANH vs ĐỎ', subtitle: 'Hand-to-hand · 10 scenes', duration: 30.5,
  actors: [
    { id: 'blue', color: '#00d2ff', x: 300, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 780, y: 1400, weapon: 'none' },
  ],
  events: [
    // 01 THĂM DÒ VÀ ÁP SÁT (0–3s)
    { t: 0.5, actor: 'blue', action: 'step', to: [360, 1400], duration: 0.45 },          // X bước lên
    { t: 0.55, actor: 'red', action: 'step', to: [820, 1400], duration: 0.45 },          // Đ lùi
    { t: 1.0, actor: 'blue', action: 'step', to: [420, 1400], duration: 0.45 },          // di chuyển ngang
    { t: 1.05, actor: 'red', action: 'step', to: [860, 1400], duration: 0.45 },
    { t: 1.5, actor: 'blue', action: 'feint' },                                          // giả đòn
    { t: 1.62, actor: 'red', action: 'pose', pose: 'standGuard', duration: 0.45 },       // Đ che đầu
    { t: 2.0, actor: 'red', action: 'run', to: [640, 1400] },                            // Đ lao tới
    { t: 2.5, actor: 'blue', action: 'step', to: [380, 1400], duration: 0.3 },           // X lùi nửa bước (gap 260)
    // 02 ĐẤM, NÉ VÀ PHẢN ĐÒN (3–6s)
    { t: 3.0, actor: 'red', action: 'cross', hitstop: 0, shake: 0 },                     // Đ đấm thẳng (hụt)
    { t: 3.05, actor: 'blue', action: 'slip' },                                          // X nghiêng né
    { t: 3.8, actor: 'blue', action: 'cross', hitstop: 0, shake: 0 },                    // X phản đòn
    { t: 3.81, actor: 'red', action: 'slip' },                                           // Đ ngả thân tránh
    { t: 4.22, actor: 'red', action: 'parry', hitstop: 1 },                              // Đ gạt tay
    { t: 4.6, actor: 'red', action: 'hook', hitstop: 0, shake: 0 },                      // Đ đấm móc
    { t: 4.66, actor: 'blue', action: 'slip' },                                          // X ngả né
    { t: 5.0, actor: 'blue', action: 'lowKick', hitstop: 0, shake: 0 },                  // X đá thấp
    { t: 5.06, actor: 'red', action: 'jump', height: 70, duration: 0.42 },              // Đ nhấc chân né
    { t: 5.6, actor: 'red', action: 'step', to: [680, 1400], duration: 0.3 },            // tách khoảng cách
    // 03 COMBO ĐẤM ĐÁ LIÊN HOÀN (6–9s)
    { t: 6.0, actor: 'blue', action: 'step', to: [470, 1400], duration: 0.3 },           // X lao tới (gap 210)
    { t: 6.4, actor: 'blue', action: 'jab', hitstop: 0, shake: 4 },
    { t: 6.4, actor: 'red', action: 'block', duration: 0.3, hitstop: 1, shake: 8, push: 20 },   // Đ→660
    { t: 6.75, actor: 'blue', action: 'hook', hitstop: 0, shake: 0 },
    { t: 6.81, actor: 'red', action: 'slip' },
    { t: 7.2, actor: 'red', action: 'knee', hitstop: 0, shake: 6 },                      // Đ→610
    { t: 7.278, actor: 'blue', action: 'block', duration: 0.3, hitstop: 2, shake: 10, push: 40 },  // X→430
    { t: 7.65, actor: 'blue', action: 'roundKick', hitstop: 0, shake: 0 },
    { t: 7.835, actor: 'red', action: 'duck' },                                          // Đ cúi né
    { t: 8.3, actor: 'red', action: 'jump', to: [240, 1400], height: 320, duration: 0.7 },   // Đ bật qua đầu → đổi bên
    { t: 8.9, actor: 'blue', action: 'step', to: [470, 1400], duration: 0.3 },           // X quay theo (gap 230)
    // 04 ĐỠ ĐÒN VÀ KHÓA TAY (9–12s)
    { t: 9.3, actor: 'blue', action: 'cross', hitstop: 0, shake: 4 },
    { t: 9.336, actor: 'red', action: 'block', duration: 0.3, hitstop: 2, shake: 10, push: 0 },   // Đ đỡ chéo
    { t: 9.7, actor: 'blue', action: 'grapple' },                                        // khóa tay
    { t: 9.7, actor: 'red', action: 'grapple' },
    { t: 10.85, actor: 'blue', action: 'push', hitstop: 0, shake: 6 },                  // X xoay thoát, kéo/đẩy tay Đ
    { t: 11.05, actor: 'red', action: 'stagger' },                                       // Đ bị kéo mất trụ → 190
    { t: 11.6, actor: 'blue', action: 'backstep' },                                      // cả hai bật lùi (X→620)
    // 05 QUĂNG NGÃ VÀ HẤT VĂNG (12–15s)
    { t: 12.0, actor: 'blue', action: 'step', to: [520, 1400], duration: 0.3 },
    { t: 12.0, actor: 'red', action: 'tackle', to: [400, 1400] },                        // Đ lao ôm thân
    { t: 12.45, actor: 'blue', action: 'grapple', duration: 0.45 },                      // X chống đỡ
    { t: 12.9, actor: 'blue', action: 'throwDown' },                                     // X xoay hông quăng
    { t: 12.95, actor: 'red', action: 'thrown', to: [750, 1400] },                       // Đ bay qua hông → nằm 750
    { t: 14.0, actor: 'blue', action: 'overhead', hitstop: 2, shake: 18 },               // X lao theo, đòn chạm đất (X→600)
    { t: 14.2, actor: 'red', action: 'kipUp' },                                          // Đ bật dậy
    // 06 NHẢY VÀ ĐÁ TRÊN KHÔNG (15–18s)
    { t: 15.0, actor: 'blue', action: 'backstep' },                                      // X lấy đà → 450
    { t: 15.5, actor: 'blue', action: 'flyingKick', to: [600, 1400], hitstop: 0, shake: 0 },
    { t: 15.69, actor: 'red', action: 'duck' },                                          // Đ cúi né
    { t: 16.4, actor: 'red', action: 'flyingKick', to: [700, 1400], hitstop: 0, shake: 0 },  // Đ đá ngược trên không
    { t: 16.57, actor: 'blue', action: 'slip' },
    { t: 17.3, actor: 'blue', action: 'step', to: [450, 1400], duration: 0.35 },          // tiếp đất, đối diện
    { t: 17.3, actor: 'red', action: 'step', to: [720, 1400], duration: 0.35 },
    // 07 NHÀO LỘN VÀ ĐỔI HƯỚNG (18–21s)
    { t: 18.0, actor: 'red', action: 'dive', to: [250, 1400] },                          // Đ lao qua phía trên
    { t: 18.15, actor: 'blue', action: 'duck', duration: 0.55 },                          // X né thấp
    { t: 18.9, actor: 'blue', action: 'backflip' },                                      // X lộn, quay mặt về Đ → 650
    { t: 19.7, actor: 'red', action: 'flipKick', hitstop: 0, shake: 0 },                 // Đ lộn ngang
    { t: 20.6, actor: 'blue', action: 'run', to: [720, 1400] },                          // chạy vòng giữ khoảng cách
    { t: 20.6, actor: 'red', action: 'run', to: [260, 1400] },
    // 08 COMBO TRÊN KHÔNG (21–24s)
    { t: 21.15, actor: 'blue', action: 'flyingKick', to: [560, 1400], hitstop: 0, shake: 0 },   // cùng bật nhảy
    { t: 21.15, actor: 'red', action: 'flyingKnee', to: [400, 1400], hitstop: 0, shake: 0 },
    { t: 21.9, actor: 'red', action: 'flyingKick', to: [440, 1400], hitstop: 0, shake: 0 },     // Đ đá chéo phản công
    { t: 21.98, actor: 'blue', action: 'jump', to: [600, 1400], height: 160, duration: 0.55 },  // X thu chân tránh
    { t: 22.65, actor: 'blue', action: 'backflip' },                                     // lộn giữa không trung, tách ra
    { t: 22.7, actor: 'red', action: 'backflip' },
    // 09 ĐỠ, ĐẤM VÀ ĐÁ PHẢN CÔNG (24–27s)
    { t: 24.0, actor: 'blue', action: 'step', to: [620, 1400], duration: 0.4 },
    { t: 24.0, actor: 'red', action: 'step', to: [380, 1400], duration: 0.4 },
    { t: 24.5, actor: 'blue', action: 'cross', hitstop: 0, shake: 0 },
    { t: 24.53, actor: 'red', action: 'parry', hitstop: 1 },
    { t: 24.9, actor: 'red', action: 'hook', hitstop: 0, shake: 0 },
    { t: 24.98, actor: 'blue', action: 'duck' },
    { t: 25.45, actor: 'blue', action: 'roundKick', hitstop: 0, shake: 6 },
    { t: 25.641, actor: 'red', action: 'block', duration: 0.3, hitstop: 3, shake: 14, push: 60 },   // Đ chặn, lùi 1 bước → 320
    { t: 26.0, actor: 'blue', action: 'step', to: [540, 1400], duration: 0.3 },           // X bước dài
    { t: 26.4, actor: 'red', action: 'push', hitstop: 1, shake: 8 },                      // Đ đẩy tách
    { t: 26.6, actor: 'blue', action: 'backstep' },                                      // X lùi → 690
    // 10 KẾT THÚC (27–30s)
    { t: 27.2, actor: 'blue', action: 'step', to: [570, 1400], duration: 0.3 },           // X lao lên lần cuối
    { t: 27.85, actor: 'blue', action: 'cross', hitstop: 0, shake: 0 },
    { t: 27.86, actor: 'red', action: 'slip' },                                          // Đ xoay người né
    { t: 28.2, actor: 'red', action: 'push', hitstop: 5, shake: 26 },                    // Đ hất mạnh
    { t: 28.4, actor: 'blue', action: 'launch', to: [880, 1400], hitstop: 0 },           // X bay lùi, ngã lăn
    { t: 28.85, actor: 'red', action: 'pose', pose: 'standRelax', duration: 1.4, hold: true },   // Đ đứng kết thúc
    { t: 29.45, actor: 'blue', action: 'getup', duration: 0.6 },                          // X chống tay đứng dậy
    { t: 30.05, actor: 'blue', action: 'pose', pose: 'standGuard', duration: 0.4, hold: true },  // dừng hình đối đầu
  ],
};

/* ---------------- RỪNG TRE ĐẠI CHIẾN (30s, tay không) — dùng HỆ THỐNG VA CHẠM ----------------
   Mỗi đòn: target + hit (face|chest|body|legs|side | block|parry|duck|slip|backstep|jump|miss) + strength.
   Engine tự: đỡ/né đúng lúc, nổ va chạm đúng vùng, hitstop theo lực, phản ứng đúng vùng (giật đầu, gập bụng, khuỵu gối, bay…). */
SCRIPTS['Rừng tre đại chiến'] = {
  title: 'RỪNG TRE ĐẠI CHIẾN', subtitle: 'Trận sinh tử tay không', duration: 30.0, scene: 'bamboo',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 300, y: 1400, weapon: 'none' },
    { id: 'red', color: '#ff3b3b', x: 780, y: 1400, weapon: 'none' },
  ],
  events: [
    // 01 MỞ MÀN VÀ LAO VÀO (0–3s)
    { t: 0.35, actor: 'blue', action: 'step', to: [420, 1400], duration: 0.35 },
    { t: 0.4, actor: 'red', action: 'step', to: [830, 1400], duration: 0.3 },
    { t: 0.8, actor: 'red', action: 'run', to: [640, 1400] },
    { t: 1.05, actor: 'red', action: 'cross', target: 'blue', hit: 'slip' },
    { t: 1.4, actor: 'blue', action: 'cross', target: 'red', hit: 'body', strength: 'medium' },
    { t: 2.05, actor: 'blue', action: 'uppercut', target: 'red', hit: 'face', strength: 'medium' },
    // 02 COMBO ĐẤM ĐÁ LIÊN HOÀN (3–6s)
    { t: 3.05, actor: 'red', action: 'step', to: [690, 1400], duration: 0.25 },
    { t: 3.3, actor: 'red', action: 'hook', target: 'blue', hit: 'duck' },
    { t: 3.75, actor: 'blue', action: 'hook', target: 'red', hit: 'side', strength: 'light' },
    { t: 4.05, actor: 'blue', action: 'step', to: [540, 1400], duration: 0.22 },
    { t: 4.35, actor: 'blue', action: 'cross', target: 'red', hit: 'block', strength: 'light' },
    { t: 4.75, actor: 'red', action: 'cross', target: 'blue', hit: 'chest', strength: 'light' },
    { t: 5.15, actor: 'red', action: 'step', to: [640, 1400], duration: 0.25 },
    { t: 5.45, actor: 'red', action: 'knee', target: 'blue', hit: 'body', strength: 'medium' },
    { t: 6.0, actor: 'red', action: 'sideKick', target: 'blue', hit: 'chest', strength: 'heavy', react: 'chestKnockback' },
    // 03 XANH PHẢN CÔNG (6–9s)
    { t: 6.95, actor: 'blue', action: 'sprint', to: [430, 1400], duration: 0.35 },
    { t: 7.4, actor: 'blue', action: 'cross', target: 'red', hit: 'body', strength: 'medium' },
    { t: 7.85, actor: 'blue', action: 'uppercut', target: 'red', hit: 'face', strength: 'medium' },
    { t: 8.5, actor: 'blue', action: 'step', to: [650, 1400], duration: 0.25 },
    { t: 8.85, actor: 'blue', action: 'roundKick', target: 'red', hit: 'block', strength: 'heavy' },
    // 04 NÉ, KHÓA TAY VÀ QUĂNG NGÃ (9–12s)
    { t: 9.4, actor: 'blue', action: 'feint' },
    { t: 9.9, actor: 'blue', action: 'tackle', to: [830, 1400] },
    { t: 10.3, actor: 'red', action: 'grapple', duration: 1.0 },
    { t: 10.3, actor: 'blue', action: 'grapple', duration: 1.0 },
    { t: 11.35, actor: 'blue', action: 'throwDown' },
    { t: 11.4, actor: 'red', action: 'thrown', to: [600, 1400] },
    // 05 ĐỎ BẬT DẬY VÀ PHẢN CÔNG (12–15s)
    { t: 12.35, actor: 'red', action: 'kipUp' },
    { t: 13.0, actor: 'red', action: 'cross', target: 'blue', hit: 'chest', strength: 'light' },
    { t: 13.4, actor: 'red', action: 'step', to: [680, 1400], duration: 0.2 },
    { t: 13.65, actor: 'red', action: 'hook', target: 'blue', hit: 'slip' },
    { t: 14.1, actor: 'blue', action: 'lowKick', target: 'red', hit: 'legs', strength: 'heavy' },
    { t: 14.75, actor: 'blue', action: 'roundKick', target: 'red', hit: 'miss' },
    { t: 15.2, actor: 'red', action: 'roll', to: [460, 1400] },
    // 06 KHÔNG CHIẾN (15–18s)
    { t: 15.85, actor: 'blue', action: 'flyingKick', to: [700, 1400], target: 'red', hit: 'miss' },
    { t: 15.9, actor: 'red', action: 'jump', to: [560, 1400], height: 260, duration: 0.8 },
    { t: 16.55, actor: 'red', action: 'flyingKick', to: [600, 1400], target: 'blue', hit: 'side', strength: 'light' },
    { t: 17.15, actor: 'blue', action: 'backflip' },
    { t: 17.2, actor: 'red', action: 'backstep' },
    // 07 LỘN, TRƯỢT VÀ ĐỔI HƯỚNG (18–21s)
    { t: 18.0, actor: 'blue', action: 'step', to: [700, 1400], duration: 0.4 },
    { t: 18.45, actor: 'red', action: 'dive', to: [900, 1400] },
    { t: 18.55, actor: 'blue', action: 'duck', duration: 0.55 },
    { t: 19.3, actor: 'blue', action: 'flipKick' },
    { t: 19.4, actor: 'red', action: 'flipKick' },
    { t: 20.25, actor: 'blue', action: 'step', to: [600, 1400], duration: 0.35 },
    { t: 20.25, actor: 'red', action: 'step', to: [860, 1400], duration: 0.35 },
    // 08 COMBO ĐỐI KHÁNG TRÊN KHÔNG (21–24s)
    { t: 21.0, actor: 'blue', action: 'feint' },
    { t: 21.05, actor: 'red', action: 'pose', pose: 'standGuard', duration: 0.45 },
    { t: 21.55, actor: 'blue', action: 'flyingKick', to: [700, 1400], target: 'red', hit: 'slip' },
    { t: 22.05, actor: 'red', action: 'flyingKick', to: [760, 1400], target: 'blue', hit: 'side', strength: 'light' },
    { t: 22.5, actor: 'red', action: 'step', to: [880, 1400], duration: 0.2 },
    { t: 22.75, actor: 'red', action: 'roundKick', target: 'blue', hit: 'duck' },
    { t: 23.4, actor: 'blue', action: 'jump', to: [560, 1400], height: 200, duration: 0.7 },
    { t: 23.4, actor: 'red', action: 'jump', to: [900, 1400], height: 200, duration: 0.7 },
    // 09 ĐỎ ÁP ĐẢO (24–27s)
    { t: 24.1, actor: 'red', action: 'run', to: [780, 1400] },
    { t: 24.5, actor: 'red', action: 'cross', target: 'blue', hit: 'face', strength: 'medium' },
    { t: 25.2, actor: 'red', action: 'step', to: [660, 1400], duration: 0.25 },
    { t: 25.5, actor: 'red', action: 'jab', target: 'blue', hit: 'body', strength: 'medium' },
    { t: 25.8, actor: 'red', action: 'step', to: [600, 1400], duration: 0.15 },
    { t: 25.98, actor: 'red', action: 'sideKick', target: 'blue', hit: 'chest', strength: 'heavy', react: 'fallSide' },
    { t: 26.7, actor: 'red', action: 'pose', pose: 'standOver', duration: 0.6 },
    // 10 COMBO KẾT THÚC (27–30s)
    { t: 27.1, actor: 'blue', action: 'struggleUp', duration: 1.0 },
    { t: 27.75, actor: 'red', action: 'run', to: [400, 1400] },
    { t: 28.1, actor: 'red', action: 'cross', target: 'blue', hit: 'slip' },
    { t: 28.45, actor: 'blue', action: 'cross', target: 'red', hit: 'body', strength: 'medium' },
    { t: 28.72, actor: 'blue', action: 'step', to: [250, 1400], duration: 0.12 },
    { t: 28.85, actor: 'blue', action: 'hook', target: 'red', hit: 'face', strength: 'light' },
    { t: 29.2, actor: 'blue', action: 'sideKick', target: 'red', hit: 'chest', strength: 'heavy', react: 'fallSide' },
    { t: 29.4, actor: 'blue', action: 'slowmo', duration: 0.3, scale: 0.3 },
    { t: 29.75, actor: 'blue', action: 'pose', pose: 'standGuard', duration: 0.25, hold: true },
  ],
};

/* ---------------- CMU ĐỐI KHÁNG (test bước 2: clip mocap người thật gọi như chiêu) ----------------
   action = tên clip CMU; target + hit ("auto" = vùng theo độ cao chi đánh) → engine tự canh tầm, tự va chạm & phản ứng.
   Clip thủ thế / đi có "loop": true + duration dài hơn clip. */
SCRIPTS['CMU đối kháng'] = {
  title: 'MOCAP DUEL', subtitle: 'CMU motion capture · auto spacing', duration: 15.5, scene: 'bamboo',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 120, y: 1400, weapon: 'none' },
    { id: 'red', color: '#ff3b3b', x: 780, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.0, actor: 'blue', action: 'cmu_walk', loop: true, duration: 1.1 },
    { t: 0.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 2.9 },
    { t: 1.1, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 1.8 },
    { t: 2.9, actor: 'red', action: 'cmu_punch_boxing_1', target: 'blue', hit: 'block' },
    { t: 4.0, actor: 'blue', action: 'cmu_punch_oiduki_1', target: 'red', hit: 'auto', strength: 'medium' },
    { t: 5.4, actor: 'red', action: 'cmu_kick_front_1', target: 'blue', hit: 'slip' },
    { t: 6.9, actor: 'blue', action: 'cmu_kick_round_1', target: 'red', hit: 'auto', strength: 'heavy' },
    { t: 8.6, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 0.6 },
    { t: 9.2, actor: 'red', action: 'cmu_kick_front_2', target: 'blue', hit: 'duck' },
    { t: 10.6, actor: 'blue', action: 'cmu_punch_strike_1', target: 'red', hit: 'body', strength: 'heavy' },
    { t: 12.3, actor: 'blue', action: 'cmu_kick_round_2', target: 'red', hit: 'face', strength: 'heavy', react: 'fallSide' },
    { t: 13.8, actor: 'blue', action: 'cmu_guard_stand', loop: true, duration: 1.6 },
  ],
};

/* ---------------- ĐỐI ĐẦU SÂN THƯỢNG (31s) — trộn mocap CMU + chiêu engine ----------------
   Nhịp: dò xét → Xanh mở điểm → Đỏ phản công áp đảo, Xanh gục → Xanh đứng dậy (mocap thật) lật kèo → kết liễu slow-mo. */
SCRIPTS['Đối đầu sân thượng (CMU)'] = {
  title: 'ĐỐI ĐẦU', subtitle: 'Real motion capture × stickman', duration: 31.0,
  actors: [
    { id: 'blue', color: '#00d2ff', x: 90, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 860, y: 1400, weapon: 'none' },
  ],
  events: [
    // 1. Vào sân — Xanh đi tới (mocap đi bộ lặp), Đỏ thủ thế boxing (lặp)
    { t: 0.0, actor: 'blue', action: 'cmu_walk', loop: true, duration: 1.3 },
    { t: 0.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 2.6 },
    { t: 1.3, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 1.3 },
    // 2. Đỏ thăm dò: đấm (Xanh đỡ) → combo (Xanh ngả né)
    { t: 2.6, actor: 'red', action: 'cmu_punch_boxing_1', target: 'blue', hit: 'block' },
    { t: 3.4, actor: 'red', action: 'cmu_punch_combo', target: 'blue', hit: 'slip' },
    // 3. Xanh mở điểm: oi-zuki trúng ngực → đá thẳng trúng
    { t: 4.3, actor: 'blue', action: 'cmu_punch_oiduki_1', target: 'red', hit: 'auto', strength: 'medium' },
    { t: 5.6, actor: 'blue', action: 'cmu_kick_front_1', target: 'red', hit: 'chest', strength: 'medium' },
    // 4. Đỏ phản công áp đảo: đá vòng (Xanh cúi) → đá thẳng nặng → đấm bụng → Xanh gục quỳ
    { t: 7.2, actor: 'red', action: 'cmu_kick_round_1', target: 'blue', hit: 'duck' },
    { t: 8.3, actor: 'red', action: 'cmu_kick_front_2', target: 'blue', hit: 'chest', strength: 'heavy', react: 'chestKnockback' },
    { t: 9.6, actor: 'red', action: 'cmu_punch_strike_1', target: 'blue', hit: 'body', strength: 'heavy' },
    { t: 11.0, actor: 'red', action: 'pose', pose: 'standOver', duration: 1.0 },
    { t: 12.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 2.2 },
    // 5. Xanh đứng dậy từ sàn (mocap người thật)
    { t: 11.6, actor: 'blue', action: 'cmu_getup_floor' },
    // 6. Lật kèo: Đỏ đá vòng (Xanh lùi né) → Xanh đá vòng (Đỏ đỡ) → đấm mặt → oi-zuki bụng → lên gối
    { t: 14.2, actor: 'red', action: 'cmu_kick_round_2', target: 'blue', hit: 'backstep' },
    { t: 15.3, actor: 'blue', action: 'cmu_kick_round_1', target: 'red', hit: 'block', strength: 'heavy' },
    { t: 16.5, actor: 'blue', action: 'cmu_punch_seq_1', target: 'red', hit: 'face', strength: 'light' },
    { t: 17.4, actor: 'blue', action: 'cmu_punch_oiduki_2', target: 'red', hit: 'body', strength: 'medium' },
    { t: 18.5, actor: 'blue', action: 'cmu_kick_knee', target: 'red', hit: 'body', strength: 'heavy' },
    // 7. Đỏ gượng dậy, liều mạng: đá bay (Xanh cúi) → combo (Xanh gạt)
    { t: 20.0, actor: 'red', action: 'struggleUp', duration: 1.3 },
    { t: 21.5, actor: 'red', action: 'cmu_kick_jump', target: 'blue', hit: 'duck' },
    { t: 22.8, actor: 'red', action: 'cmu_punch_combo', target: 'blue', hit: 'parry' },
    // 8. Kết liễu: đá thẳng → đá vòng cầu vào mặt (slow-mo) → đấm hất văng → ăn mừng
    { t: 23.8, actor: 'blue', action: 'cmu_kick_front_1', target: 'red', hit: 'chest', strength: 'medium' },
    { t: 25.0, actor: 'blue', action: 'cmu_kick_round_2', target: 'red', hit: 'face', strength: 'heavy', react: 'faceHitHeavy' },
    { t: 25.62, actor: 'blue', action: 'slowmo', duration: 0.45, scale: 0.3 },
    { t: 26.9, actor: 'blue', action: 'cmu_punch_strike_2', target: 'red', hit: 'chest', strength: 'heavy', react: 'fallSide' },
    { t: 29.0, actor: 'blue', action: 'victoryJump' },
  ],
};

/* ---------------- CUỒNG CHIẾN – KHÔNG KHOAN NHƯỢNG (v2) ----------------
   Tiếp xúc gần xử lý hợp lý: lao vào ôm (tự canh tầm) → khoá → quật ghép đôi → lăn giằng co → kéo dậy → quăng.
   Đá dùng chuyển động thật CMU (có lấy đà). Va chạm chỉ nổ khi chi đánh thật sự chạm. */
SCRIPTS['Cuồng chiến'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Không khoan nhượng', duration: 32.45, scene: 'bamboo',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 300, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 780, y: 1400, weapon: 'none' },
  ],
  events: [
    // 1. MỞ MÀN
    { t: 0.0, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 0.6 },
    { t: 0.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 0.45 },
    { t: 0.45, actor: 'red', action: 'cmu_punch_boxing_1', target: 'blue', hit: 'slip' },
    { t: 0.85, actor: 'red', action: 'slowmo', duration: 0.15, scale: 0.3 },
    { t: 1.3, actor: 'blue', action: 'hook', target: 'red', hit: 'body', strength: 'medium' },
    { t: 1.75, actor: 'red', action: 'hook', target: 'blue', hit: 'duck' },
    { t: 2.1, actor: 'blue', action: 'sweep', target: 'red', hit: 'legs', strength: 'heavy', react: 'legSweep' },
    { t: 2.95, actor: 'red', action: 'kipUp' },
    // 2. COMBO ÁP ĐẢO → Đỏ đá thẳng, Xanh chụp chân
    { t: 3.9, actor: 'blue', action: 'jab', target: 'red', hit: 'block', strength: 'light' },
    { t: 4.17, actor: 'blue', action: 'hook', target: 'red', hit: 'parry' },
    { t: 4.5, actor: 'blue', action: 'cross', target: 'red', hit: 'duck' },
    { t: 4.85, actor: 'red', action: 'sideKick', target: 'blue', hit: 'body', strength: 'heavy', react: 'airKnockback' },
    { t: 6.0, actor: 'red', action: 'roundKick', target: 'blue', hit: 'block', strength: 'heavy' },
    { t: 7.0, actor: 'red', action: 'frontKick', target: 'blue', hit: 'miss' },
    { t: 7.35, actor: 'blue', action: 'legCatch', partner: 'red', duration: 0.75 },
    // 3. VẬT LỘN: nhấc quật → lăn giằng co → Đỏ kéo Xanh dậy, quăng
    { t: 8.1, actor: 'blue', action: 'throwDown' },
    { t: 8.12, actor: 'red', action: 'thrown', follow: 'blue', duration: 0.75 },
    { t: 8.4, actor: 'red', action: 'slowmo', duration: 0.25, scale: 0.35 },
    { t: 9.15, actor: 'blue', action: 'groundRoll', partner: 'red', duration: 1.3, turns: 1 },
    { t: 10.5, actor: 'red', action: 'kipUp' },
    { t: 10.6, actor: 'blue', action: 'kipUp' },
    // cả 2 đứng vững rồi mới túm: Đỏ áp sát túm vai, nhấc Xanh lên vai, quăng
    { t: 11.3, actor: 'red', action: 'grapple', target: 'blue', duration: 0.45 },
    { t: 11.3, actor: 'blue', action: 'carried', follow: 'red', followAt: 'shoulderF', fdx: 50, fdy: -60, duration: 0.45 },
    // Đỏ quay lưng vào mép sân → không quăng qua vai được: nhấc lên rồi ĐẨY VĂNG về phía trước
    { t: 11.75, actor: 'red', action: 'push', target: 'blue', hit: 'chest', strength: 'heavy', react: 'airKnockback', snap: false },
    // 4. KHÔNG CHIẾN
    { t: 12.8, actor: 'blue', action: 'kipUp' },
    { t: 13.45, actor: 'blue', action: 'cmu_kick_jump2', target: 'red', hit: 'chest', strength: 'heavy', react: 'airKnockback' },
    { t: 14.65, actor: 'blue', action: 'stepVault', partner: 'red', variant: 'flip' },
    { t: 15.1, actor: 'red', action: 'slowmo', duration: 0.2, scale: 0.4 },
    { t: 15.5, actor: 'red', action: 'run', target: 'blue', gap: 330, duration: 0.45 },    // chạy lấy đà, giậm nhảy từ xa
    { t: 15.95, actor: 'red', action: 'flyingKick', target: 'blue', hit: 'block', strength: 'heavy' },
    { t: 16.65, actor: 'blue', action: 'frontKick', target: 'red', hit: 'chest', strength: 'heavy', react: 'chestKnockback' },
    // 5. TỐC ĐỘ CAO
    { t: 17.3, actor: 'red', action: 'run', target: 'blue', gap: 200 },     // áp sát trước khi ra đòn
    { t: 17.65, actor: 'red', action: 'hook', target: 'blue', hit: 'duck' },
    { t: 18.0, actor: 'red', action: 'cross', target: 'blue', hit: 'backstep' },
    { t: 18.45, actor: 'blue', action: 'lowKick', target: 'red', hit: 'jump' },
    { t: 19.4, actor: 'red', action: 'cmu_kick_spin_jump', target: 'blue', hit: 'miss' },
    { t: 19.6, actor: 'blue', action: 'backstep' },
    { t: 20.4, actor: 'blue', action: 'cross', target: 'red', hit: 'body', strength: 'medium' },
    { t: 20.8, actor: 'red', action: 'grapple', target: 'blue', duration: 0.45 },
    { t: 20.85, actor: 'blue', action: 'carried', follow: 'red', followAt: 'handF', fdx: 50, fdy: 0, duration: 0.4 },
    { t: 20.9, actor: 'red', action: 'knee', target: 'blue', hit: 'body', strength: 'light', snap: false },
    { t: 21.3, actor: 'red', action: 'throwDown' },
    { t: 21.32, actor: 'blue', action: 'thrown', follow: 'red', duration: 0.75 },
    { t: 21.95, actor: 'blue', action: 'kipUp' },
    // 6. KẾT LIỄU HỤT – ĐẢO CHIỀU
    { t: 22.65, actor: 'red', action: 'lungeStrike', target: 'blue', hit: 'block', strength: 'heavy' },
    { t: 23.4, actor: 'red', action: 'hook', target: 'blue', hit: 'slip' },
    { t: 23.75, actor: 'red', action: 'hook', target: 'blue', hit: 'duck' },
    { t: 24.1, actor: 'blue', action: 'tackle', target: 'red' },
    { t: 24.6, actor: 'blue', action: 'grapple', duration: 0.45 },
    { t: 24.6, actor: 'red', action: 'carried', follow: 'blue', followAt: 'shoulderF', fdx: 50, fdy: -60, duration: 0.45 },
    { t: 25.05, actor: 'blue', action: 'throwDown' },
    { t: 25.07, actor: 'red', action: 'thrown', follow: 'blue', duration: 0.75 },
    { t: 25.65, actor: 'red', action: 'kipUp' },
    { t: 25.9, actor: 'blue', action: 'step', to: [60, 1400], duration: 0.45 },   // quăng xong bước ra xa (Đỏ rơi sau lưng) → Đỏ có quãng lấy đà
    { t: 26.4, actor: 'red', action: 'stepVault', partner: 'blue', variant: 'kick', strength: 'heavy', react: 'airKnockback' },
    { t: 27.05, actor: 'red', action: 'slowmo', duration: 0.3, scale: 0.3 },
    // 7. BÙNG NỔ CUỐI
    { t: 27.75, actor: 'blue', action: 'struggleUp', duration: 0.8 },
    { t: 27.75, actor: 'red', action: 'run', target: 'blue', gap: 200 },
    { t: 28.55, actor: 'red', action: 'hook', target: 'blue', hit: 'block', strength: 'light' },
    { t: 28.9, actor: 'blue', action: 'cross', target: 'red', hit: 'slip' },
    { t: 29.25, actor: 'red', action: 'roundKick', target: 'blue', hit: 'duck' },
    { t: 29.8, actor: 'blue', action: 'legCatch', partner: 'red', duration: 0.5 },
    { t: 30.3, actor: 'red', action: 'push', target: 'blue', hit: 'chest', strength: 'light', snap: false },
    { t: 30.6, actor: 'blue', action: 'backstep' },
    { t: 30.6, actor: 'red', action: 'backstep' },
    { t: 31.05, actor: 'red', action: 'lungeStrike', target: 'blue', hit: 'miss', snap: false },   // 2 bên cùng lao: đòn Đỏ trượt, cú đá bay của Xanh trúng
    { t: 31.05, actor: 'blue', action: 'flyingKick', target: 'red', hit: 'chest', strength: 'heavy', react: 'airKnockback', snap: false },
    { t: 31.3, actor: 'red', action: 'slowmo', duration: 0.3, scale: 0.3 },
  ],
};

/* ---------------- DEMO VẬT LỘN (combat v2 — Phase 4) ----------------
   Nắm cổ tay → kéo → ôm cổ thúc gối → giật thoát → quăng qua hông → quăng qua vai → nhấc bổng đập → phản đòn đổi thế. */
SCRIPTS['Demo vật lộn (v2)'] = {
  title: 'VẬT LỘN', subtitle: 'combat v2 · Phase 4', duration: 17.5, scene: 'bamboo', combat: 'v2',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 330, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 760, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.3, actor: 'blue', action: 'run', target: 'red', gap: 170 },
    { t: 1.0, actor: 'blue', action: 'grab', target: 'red', part: 'wrist', hand: 'handF', duration: 1.2 },
    { t: 1.35, actor: 'blue', action: 'pull', target: 'red' },
    { t: 2.25, actor: 'blue', action: 'grab', target: 'red', part: 'neck', hand: 'both', duration: 1.1 },
    { t: 2.6, actor: 'blue', action: 'knee', target: 'red', hit: 'body', strength: 'medium', snap: false },
    { t: 3.2, actor: 'red', action: 'breakFree' },
    { t: 4.0, actor: 'red', action: 'run', target: 'blue', gap: 170 },
    { t: 4.6, actor: 'red', action: 'hipThrow', target: 'blue' },
    { t: 5.2, actor: 'red', action: 'slowmo', duration: 0.3, scale: 0.35 },
    { t: 6.2, actor: 'blue', action: 'kipUp' },
    { t: 7.0, actor: 'blue', action: 'run', target: 'red', gap: 170 },
    { t: 7.6, actor: 'blue', action: 'shoulderThrow', target: 'red' },
    { t: 8.25, actor: 'blue', action: 'slowmo', duration: 0.3, scale: 0.35 },
    { t: 9.3, actor: 'red', action: 'kipUp' },
    { t: 10.1, actor: 'red', action: 'run', target: 'blue', gap: 170 },
    { t: 10.7, actor: 'red', action: 'grab', target: 'blue', part: 'waist', hand: 'both', duration: 0.5 },
    { t: 11.05, actor: 'red', action: 'liftSlam', target: 'blue' },
    { t: 12.1, actor: 'red', action: 'slowmo', duration: 0.3, scale: 0.3 },
    { t: 13.2, actor: 'blue', action: 'kipUp' },
    { t: 14.0, actor: 'red', action: 'run', target: 'blue', gap: 170 },
    { t: 14.6, actor: 'red', action: 'hipThrow', target: 'blue' },
    { t: 14.82, actor: 'blue', action: 'counterThrow', target: 'red', variant: 'shoulderThrow' },
    { t: 15.5, actor: 'blue', action: 'slowmo', duration: 0.3, scale: 0.35 },
    { t: 16.6, actor: 'blue', action: 'victory' },
  ],
};

/* ---------------- DEMO VẬT LÝ (combat v2 — Phase 5) ----------------
   Văng theo lực + chỗ trúng + hồ sơ vật lý: đá văng → móc ngược hất + gối đuổi (juggle) → quét chân lộn người → nhấc ném → cú kết ANIME nảy-trượt-lăn dậy. */
SCRIPTS['Demo vật lý (v2)'] = {
  title: 'VẬT LÝ', subtitle: 'combat v2 · Phase 5', duration: 16.5, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 260, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 700, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.3, actor: 'blue', action: 'run', target: 'red', gap: 240 },
    { t: 0.9, actor: 'blue', action: 'sideKick', target: 'red', hit: 'body', strength: 'heavy', react: 'airKnockback' },
    { t: 2.4, actor: 'red', action: 'kipUp' },
    { t: 3.2, actor: 'red', action: 'run', target: 'blue', gap: 175 },
    { t: 3.9, actor: 'red', action: 'uppercutPunch', target: 'blue', hit: 'face', strength: 'heavy', react: 'launchUp' },
    { t: 4.22, actor: 'red', action: 'flyingKnee', target: 'blue', hit: 'body', strength: 'heavy', react: 'airKnockback' },
    { t: 4.35, actor: 'red', action: 'slowmo', duration: 0.3, scale: 0.35 },
    { t: 6.0, actor: 'blue', action: 'kipUp' },
    { t: 6.8, actor: 'blue', action: 'run', target: 'red', gap: 215 },
    { t: 7.4, actor: 'blue', action: 'lowKick', target: 'red', hit: 'legs', strength: 'heavy', react: 'legSweep' },
    { t: 8.7, actor: 'red', action: 'kipUp' },
    { t: 9.4, actor: 'red', action: 'run', target: 'blue', gap: 170 },
    { t: 10.0, actor: 'red', action: 'toss', target: 'blue' },
    { t: 11.8, actor: 'blue', action: 'kipUp' },
    { t: 12.5, actor: 'blue', action: 'run', target: 'red', gap: 240 },
    { t: 13.1, actor: 'blue', action: 'frontKick', target: 'red', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', recover: true },
    { t: 13.35, actor: 'blue', action: 'slowmo', duration: 0.4, scale: 0.35 },
    { t: 15.6, actor: 'blue', action: 'victory' },
  ],
};

/* ---------------- CUỒNG CHIẾN (v2) — combat v2, timeline phối hợp (Phase 6) ----------------
   Cả trận là CHUỖI NHỊP: mỗi nhịp chạy khi điều kiện thật thoả (đòn trước chạm/hụt, đối thủ tiếp đất, đã đứng dậy…),
   ngoài tầm tự áp sát; va chạm hình học, đỡ/né thật, nắm/quăng có ràng buộc, văng theo vật lý (cinematic, cú kết anime). */
SCRIPTS['Cuồng chiến (v2)'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Không khoan nhượng · v2', duration: 25, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 330, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 760, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.0, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 0.8 },
    { t: 0.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 0.8 },
    { t: 0.8, actor: 'red', action: 'exchange', with: 'blue', beats: [
      // 1. THĂM DÒ
      { by: 'a', do: 'jab', hit: 'block', strength: 'light' },
      { by: 'a', do: 'cross', hit: 'parry' },
      { by: 'b', do: 'hook', hit: 'duck', after: 'free' },
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'medium' },
      // 2. ĐÁ
      { by: 'a', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'free', wait: 0.25 },
      { by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback' },
      { by: 'a', do: 'slowmo', duration: 0.25, scale: 0.35, with: true },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.35 },
      // 3. VẬT
      { by: 'b', do: 'grab', target: 'red', part: 'wrist', hand: 'handF', duration: 1.6, after: 'up', approach: true, hit: undefined },
      { by: 'b', do: 'pull', after: 0.3 },
      { by: 'b', do: 'grab', part: 'neck', hand: 'both', duration: 1.0, after: 0.35 },     // kéo về → ôm cổ → thúc gối
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', snap: false, after: 0.25 },
      { by: 'a', do: 'breakFree', after: 0.15 },
      { by: 'a', do: 'hipThrow', after: 'free', wait: 0.2 },
      { by: 'b', do: 'counterThrow', variant: 'haraiGoshi', after: 0.12 },      // phản đòn bằng quét hông (vật thực tế)
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.35, after: 0.5 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.9 },
      // 4. KHÔNG CHIẾN
      { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime', after: 'up', wait: 0.3 },
      { by: 'a', do: 'airJump', chase: true, after: 0.02 },
      { by: 'b', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near', maxWait: 1.2 },
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.3, with: true },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.5 },
      // 5. TỐC ĐỘ CAO
      { by: 'b', do: 'cross', hit: 'face', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'a', do: 'cross', hit: 'miss', strength: 'medium', with: true },   // cùng ra đòn nhưng chậm nửa nhịp → trượt (Xanh trúng trước)
      { by: 'a', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', after: 'free' },
      { by: 'b', do: 'deashiBarai', after: 'free', wait: 0.3 },          // quét bàn chân (vật thực tế) thay cho nhấc ném
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.5 },
      // 6. KẾT LIỄU
      { by: 'a', do: 'hook', hit: 'block', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'b', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free' },
      { by: 'b', do: 'slowmo', duration: 0.4, scale: 0.3, with: true },
      { by: 'b', do: 'victory', after: 'land', wait: 0.8, maxWait: 5 },     // cú kết anime: đối thủ bay + đập tường > 2s
    ] },
  ],
};

/* ---------------- DEMO THƯ VIỆN (combat v2 — Phase 7) ----------------
   Đòn mới: đấm xoay, superman punch, đá bổ, đá xoay gót, tornado, 540, đỡ chéo tay, suplex, kéo tay quăng, xoay vòng quăng,
   nhảy đuổi + quăng trên không, đạp tường bật lại, nhào lộn. Cả demo là 1 chuỗi nhịp (tự áp sát, chờ tiếp đất). */
SCRIPTS['Demo thư viện (v2)'] = {
  title: 'THƯ VIỆN ĐÒN', subtitle: 'combat v2 · Phase 7', duration: 25, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 330, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 760, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.3, actor: 'blue', action: 'exchange', with: 'red', beats: [
      { by: 'a', do: 'frontFlip' },                                   // lộn trước áp sát
      { by: 'a', do: 'spinBackfist', hit: 'crossBlock', strength: 'medium' },
      { by: 'a', do: 'supermanPunch', hit: 'face', strength: 'medium', after: 'free', wait: 0.3 },
      { by: 'b', do: 'axeKick', hit: 'face', strength: 'heavy', react: 'knockdown', recover: true, after: 'free', wait: 0.3 },
      { by: 'a', do: 'backLeap', after: 'up', wait: 0.2 },
      { by: 'a', do: 'tornadoKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'free', wait: 0.2 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.3 },
      { by: 'b', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy', after: 'up', wait: 0.3 },
      { by: 'a', do: 'suplex', after: 'free', wait: 0.2 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'b', do: 'armDrag', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime', after: 'up', wait: 0.3 },
      { by: 'a', do: 'airJump', chase: true, after: 0.02 },
      { by: 'a', do: 'airThrow', after: 'near', physics: 'anime' },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'spinThrow', after: 'up', wait: 0.3 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'b', do: 'kick540', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'free', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'wallJump', after: 'up', wait: 0.3 },
      { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 260 },
      { by: 'a', do: 'slowmo', duration: 0.3, scale: 0.35, with: true },
      { by: 'a', do: 'victory', after: 'land', wait: 0.6 },
    ] },
  ],
};



SCRIPTS['Demo kiếm (v2)'] = {
  title: 'KIẾM vs GẬY', subtitle: 'combat v2 · đòn chém mocap CMU (cường điệu 2D)', duration: 16, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 260, y: 1400, weapon: 'katana', boots: true },
    { id: 'red', color: '#ff3b3b', x: 820, y: 1400, weapon: 'staff' },
  ],
  events: [
    { t: 0.3, actor: 'blue', action: 'exchange', with: 'red', beats: [
      { by: 'a', do: 'kSlashDiag', hit: 'sGuard', strength: 'medium' },                       // chém xéo → gậy chặn
      { by: 'b', do: 'sSwing', hit: 'kGuard', strength: 'medium', after: 'free', wait: 0.2 },    // gậy quét → kiếm chặn
      { by: 'a', do: 'kSlashSide', hit: 'face', strength: 'medium', after: 'free', wait: 0.2 },
      { by: 'b', do: 'sSweepLow', hit: 'legs', strength: 'heavy', after: 'free', wait: 0.3 },
      { by: 'b', do: 'sStrikeOver', hit: 'kGuard', strength: 'heavy', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kSlashDown', hit: 'body', strength: 'heavy', react: 'airKnockback', recover: true, after: 'free', wait: 0.2 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'kSlashDiagR', hit: 'body', strength: 'heavy', react: 'airKnockback', after: 'up', wait: 0.3 },
      { by: 'a', do: 'slowmo', duration: 0.35, scale: 0.35, with: true },
      { by: 'a', do: 'victory', after: 'land', wait: 0.6 },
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
