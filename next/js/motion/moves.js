'use strict';
/* Stickman Shorts Engine — moves.js: THƯ VIỆN CHUYỂN ĐỘNG (data-driven keyframe)

   Mỗi chiêu = dữ liệu, không phải code:
     dur      : thời lượng mặc định (giây), event có thể ghi đè bằng "duration"
     layer    : 'full' (cả người, chiếm slot di chuyển) | 'upper' (thân trên, chồng lên dash/jump được)
     root     : di chuyển gốc { dx: px về phía đối thủ (âm = lùi), t0,t1, ease, h: độ cao vòng cung, a0,a1 }
                event có "to": [x,y] thì đè dx.
     keys     : [{ t: 0..1, ease, pose }] — pose là 'idle' | tên trong POSES | object một phần
                (thiếu key nào lấy theo idle; { base: 'crouch', ... } = kế thừa pose có tên)
     face     : 'angry' | [[t, face], ...]   (normal | angry | shout | grit | hurt)
     jets     : [t0,t1] bật giày phản lực      slashing : [t0,t1] vũ khí quay/toả hạt mạnh
     ghost    : [t0,t1] bóng mờ               yaw      : [t0,t1] xoay người 360° ngang
     tremble  : [t0,t1,px] rung tay (gồng)    lockFx   : [t0,t1] tia sét + toé lửa liên tục
     lockFacing : không tự quay mặt theo đối thủ
     cues     : [{ t, do, ... }] — do: sfx | strike | slam | kick | punch | clash | hit | nova | lock | throw | land | fall | dust
                main:true = cú chính, dùng hitstop/shake của event (hoặc impact mặc định của chiêu)
     impact   : { hitstop, shake } mặc định cho cú chính
     endStance: 'down' (nằm gục) | 'victory' | 'stand'     startStance: tương tự, đặt lúc bắt đầu
     demo     : cách nút "Thử chiêu" dựng cảnh: { who, react, at, to }

   Pose keys (local, +x = hướng mặt, y xuống):
     pelvisH lean headTilt hFx hFy hBx hBy fFx fFy fBx fBy wAng  (như cũ)
     rot  : xoay toàn thân (rad, + = lộn về phía trước)   piv : tâm xoay, px dọc thân tính từ hông
     aura : 0..1 hào quang tụ lực */

Ease.easeInCubic = t => t * t * t;
Ease.easeInQuad = t => t * t;
Ease.easeOutQuad = t => 1 - (1 - t) * (1 - t);

/* ---------------- Pose có tên (tái sử dụng) ---------------- */
const POSES = {
  crouch:  { pelvisH: 165, lean: 0.36, headTilt: 0.15, hFx: 40, hFy: 95, hBx: -30, hBy: 90, fFx: 64, fFy: 0, fBx: -60, fBy: 0, wAng: 2.4 },
  tuck:    { pelvisH: 250, lean: 0.35, headTilt: 0.3, hFx: 50, hFy: 30, hBx: 40, hBy: 40, fFx: 50, fFy: -125, fBx: 0, fBy: -105, wAng: -0.4, piv: 80 },
  kneel:   { pelvisH: 98, lean: 0.55, headTilt: 0.3, hFx: -110, hFy: 55, hBx: 80, hBy: 225, fFx: 72, fFy: 0, fBx: -125, fBy: 0, wAng: 2.9 },
  lying:   { pelvisH: 24, piv: 0, rot: -1.5708, lean: 0, headTilt: 0.15, hFx: 40, hFy: 150, hBx: -10, hBy: 170, fFx: -20, fFy: 222, fBx: -5, fBy: 226, wAng: 1.3 },
  victory: { pelvisH: 240, lean: -0.08, headTilt: -0.22, hFx: 30, hFy: -150, hBx: -15, hBy: 70, fFx: 45, fFy: 0, fBx: -58, fBy: 0, wAng: -1.45 },
  lock:    { pelvisH: 200, lean: 0.45, headTilt: 0.15, hFx: 150, hFy: -10, hBx: 130, hBy: 10, fFx: 92, fFy: 0, fBx: -132, fBy: 0, wAng: -0.75 },
  hit:     { pelvisH: 222, lean: -0.6, headTilt: -0.55, hFx: 80, hFy: -40, hBx: 40, hBy: -75, fFx: 75, fFy: -50, fBx: -25, fBy: 0, wAng: -0.3 },
  // 1. Đứng
  standRelax:  { pelvisH: 246, lean: 0.02, headTilt: 0, hFx: 18, hFy: 158, hBx: -14, hBy: 158, fFx: 32, fFy: 0, fBx: -30, fBy: 0, wAng: 1.45 },
  standAlert:  { pelvisH: 232, lean: 0.12, headTilt: 0.05, hFx: 70, hFy: 70, hBx: 30, hBy: 90, fFx: 60, fFy: 0, fBx: -58, fBy: 0, wAng: 0.9 },
  standLean:   { pelvisH: 238, lean: -0.12, headTilt: -0.12, hFx: -30, hFy: 120, hBx: 60, hBy: 60, fFx: 70, fFy: 0, fBx: -20, fBy: 0, wAng: 1.6 },
  standCrouch: { pelvisH: 178, lean: 0.4, headTilt: 0.2, hFx: 70, hFy: 120, hBx: 40, hBy: 140, fFx: 70, fFy: 0, fBx: -70, fBy: 0, wAng: 1.6 },
  standGuard:  { pelvisH: 216, lean: 0.14, headTilt: 0.08, hFx: 95, hFy: 0, hBx: 60, hBy: 20, fFx: 95, fFy: 0, fBx: -95, fBy: 0, wAng: -1.2 },
  // 13–14. Kết thúc / khác
  sit:         { pelvisH: 40, lean: -0.12, headTilt: 0.05, hFx: -70, hFy: 150, hBx: 60, hBy: 110, fFx: 150, fFy: 0, fBx: 110, fBy: 0, wAng: 1.4 },
  kneel:       { pelvisH: 98, lean: 0.12, headTilt: 0.1, hFx: 70, hFy: 120, hBx: 30, hBy: 110, fFx: 72, fFy: 0, fBx: -125, fBy: 0, wAng: 1.5 },
  kneelDefeat: { pelvisH: 92, lean: 0.75, headTilt: 0.45, hFx: 90, hFy: 175, hBx: 60, hBy: 182, fFx: 60, fFy: 0, fBx: -130, fBy: 0, wAng: 1.7 },
  chestHold:   { pelvisH: 205, lean: 0.55, headTilt: 0.35, hFx: 40, hFy: 70, hBx: 30, hBy: 60, fFx: 60, fFy: 0, fBx: -80, fBy: 0, wAng: 1.6 },
  handPlant:   { pelvisH: 120, lean: 0.9, headTilt: 0.2, hFx: 130, hFy: 190, hBx: 90, hBy: 195, fFx: 40, fFy: 0, fBx: -150, fBy: 0, wAng: 1.6 },
  liePain:     { pelvisH: 30, piv: 0, rot: -1.5708, lean: 0.25, headTilt: 0.35, hFx: 70, hFy: 100, hBx: 30, hBy: 150, fFx: 70, fFy: 150, fBx: 40, fBy: 175, wAng: 1.3 },
  lieFront:    { pelvisH: 30, piv: 0, rot: 1.5708, lean: 0, headTilt: -0.2, hFx: 90, hFy: 120, hBx: 20, hBy: 160, fFx: -10, fFy: 222, fBx: -30, fBy: 210, wAng: 1.3 },
  kneelPain:   { pelvisH: 100, lean: 0.55, headTilt: 0.45, hFx: 55, hFy: 80, hBx: 60, hBy: 178, fFx: 70, fFy: 0, fBx: -125, fBy: 0, wAng: 1.6 },
  standOver:   { pelvisH: 244, lean: 0.05, headTilt: 0.3, hFx: 110, hFy: 90, hBx: -20, hBy: 140, fFx: 55, fFy: 0, fBx: -60, fBy: 0, wAng: 1.0 },
};

/* ---------------- Thư viện chiêu ---------------- */
const MOVES = {
  /* ===== Kiếm (Xanh) ===== */
  uppercut: {
    handsBusy: true, name: 'Chém hất lên', dur: 0.55, impact: { hitstop: 3, shake: 14 },
    root: { dx: 60, t0: 0.25, t1: 0.6, ease: 'easeOutCubic', h: 70, a0: 0.32, a1: 0.8 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.28, ease: 'easeOutCubic', pose: { pelvisH: 172, lean: 0.42, headTilt: 0.12, hFx: -30, hFy: 100, hBx: 40, hBy: 60, fFx: 72, fBx: -72, wAng: 2.0 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.22, headTilt: -0.25, hFx: 60, hFy: -150, hBx: -40, hBy: 60, fFx: 60, fFy: -40, fBx: -50, wAng: -1.75 } },
      { t: 0.75, ease: 'easeOutCubic', pose: { pelvisH: 245, lean: -0.1, headTilt: -0.15, hFx: 40, hFy: -140, hBx: -30, hBy: 70, fFx: 55, fBx: -50, wAng: -2.3 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout'], [0.78, 'angry']], jets: [0.3, 0.65], slashing: [0.3, 0.62],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.42, do: 'strike', main: true }],
    demo: { react: 'knockback', at: 0.42, to: -170 },
  },
  flipSlash: {
    name: 'Lộn người chém trên không', dur: 0.9, impact: { hitstop: 4, shake: 18 },
    root: { dx: 150, t0: 0.15, t1: 0.85, ease: 'linear', h: 300 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.32, ease: 'easeOutCubic', pose: { base: 'tuck', rot: 1.6 } },
      { t: 0.55, ease: 'linear', pose: { base: 'tuck', rot: 4.9 } },
      { t: 0.7, ease: 'easeOutExpo', pose: { pelvisH: 245, lean: 0.5, headTilt: 0.1, hFx: 125, hFy: 65, hBx: -60, hBy: 20, fFx: 60, fFy: -40, fBx: -60, fBy: -15, wAng: 0.95, rot: TAU, piv: 80 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: 115, hFy: 95, hBx: -50, hBy: 60, wAng: 1.25, rot: TAU, piv: 80 } },
      { t: 1, pose: { rot: TAU } },
    ],
    face: [[0, 'angry'], [0.6, 'shout'], [0.9, 'angry']], jets: [0.12, 0.62], slashing: [0.35, 0.75], ghost: [0.3, 0.7],
    cues: [{ t: 0.14, do: 'sfx', sfx: 'jump' }, { t: 0.15, do: 'dust', k: 0.7 }, { t: 0.4, do: 'sfx', sfx: 'slash' },
           { t: 0.6, do: 'sfx', sfx: 'slash' }, { t: 0.68, do: 'strike', main: true }, { t: 0.85, do: 'land', k: 1 }],
    demo: { react: 'knockback', at: 0.68, to: -180 },
  },
  overhead: {
    handsBusy: true, name: 'Bổ kiếm đập đất', dur: 0.75, impact: { hitstop: 5, shake: 26 },
    root: { dx: 80, t0: 0.18, t1: 0.5, ease: 'easeInOutCubic', h: 110, a0: 0.15, a1: 0.5 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: 0, hFy: 60, wAng: 1.8 } },
      { t: 0.32, ease: 'easeOutCubic', pose: { pelvisH: 250, lean: -0.25, headTilt: -0.2, hFx: -10, hFy: -175, hBx: 15, hBy: -160, fFx: 40, fFy: -50, fBx: -30, fBy: -20, wAng: -2.4 } },
      { t: 0.5, ease: 'easeInCubic', pose: { pelvisH: 158, lean: 0.62, headTilt: 0.25, hFx: 125, hFy: 125, hBx: 100, hBy: 115, fFx: 95, fBx: -85, wAng: 1.3 } },
      { t: 0.78, ease: 'linear', pose: { pelvisH: 162, lean: 0.6, headTilt: 0.22, hFx: 122, hFy: 122, hBx: 98, hBy: 112, fFx: 95, fBx: -85, wAng: 1.3 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout'], [0.85, 'angry']], jets: [0.12, 0.45], slashing: [0.32, 0.55],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'jump' }, { t: 0.33, do: 'sfx', sfx: 'slash' }, { t: 0.5, do: 'slam', main: true }],
    demo: { react: 'knockback', at: 0.5, to: -200 },
  },
  thrust: {
    handsBusy: true, name: 'Đâm thẳng', dur: 0.5, impact: { hitstop: 3, shake: 16 },
    root: { dx: 170, t0: 0.25, t1: 0.5, ease: 'easeOutExpo' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 212, lean: -0.1, hFx: -45, hFy: 40, hBx: 60, hBy: 20, fFx: 50, fBx: -72, wAng: 0.05 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 176, lean: 0.6, headTilt: -0.05, hFx: 196, hFy: 8, hBx: -150, hBy: -10, fFx: 150, fBx: -200, wAng: 0 } },
      { t: 0.72, ease: 'linear', pose: { pelvisH: 192, lean: 0.48, headTilt: 0.1, hFx: 186, hFy: 12, hBx: -105, hBy: 25, fFx: 130, fBx: -142, wAng: 0.02 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout'], [0.8, 'angry']], jets: [0.22, 0.5], ghost: [0.25, 0.5],
    cues: [{ t: 0.26, do: 'sfx', sfx: 'dash' }, { t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.45, do: 'strike', main: true }],
    demo: { react: 'knockback', at: 0.45, to: -170 },
  },
  spinSlash: {
    handsBusy: true, name: 'Xoay người chém 360°', dur: 0.65, impact: { hitstop: 3, shake: 14 },
    root: { dx: 120, t0: 0.2, t1: 0.7, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutCubic', pose: { pelvisH: 208, lean: 0.1, hFx: -60, hFy: 30, hBx: 50, hBy: 40, fFx: 60, fBx: -70, wAng: 2.9 } },
      { t: 0.35, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: 0.2, hFx: 160, hFy: 20, hBx: -80, hBy: 30, fFx: 80, fBx: -80, wAng: 0.05 } },
      { t: 0.75, ease: 'linear', pose: { pelvisH: 205, lean: 0.25, hFx: 160, hFy: 30, hBx: -80, hBy: 30, fFx: 80, fBx: -80, wAng: 0.15 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', yaw: [0.3, 0.75], jets: [0.25, 0.7], slashing: [0.3, 0.75], ghost: [0.3, 0.75],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.5, do: 'sfx', sfx: 'slash' }, { t: 0.62, do: 'strike', main: true }],
    demo: { react: 'block', at: 0.62 },
  },
  flyingKick: {
    handsBusy: true, name: 'Đá bay', dur: 0.62, impact: { hitstop: 4, shake: 18 },
    root: { dx: 260, t0: 0.15, t1: 0.7, ease: 'easeOutCubic', h: 90, a0: 0.15, a1: 0.78 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 190, lean: 0.25, hFx: -20, hFy: 80, hBx: -60, hBy: 50, fFx: 40, fBx: -70, wAng: 2.4 } },
      { t: 0.36, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.5, headTilt: 0.2, hFx: -150, hFy: -95, hBx: -165, hBy: 10, fFx: 255, fFy: -140, fBx: -30, fBy: -95, wAng: 2.6 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 248, lean: -0.46, headTilt: 0.18, hFx: -145, hFy: -90, hBx: -160, hBy: 14, fFx: 248, fFy: -135, fBx: -30, fBy: -90, wAng: 2.6 } },
      { t: 0.8, ease: 'easeOutCubic', pose: { base: 'crouch', pelvisH: 180, wAng: 2.0 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout'], [0.85, 'angry']], jets: [0.15, 0.72], ghost: [0.2, 0.62],
    cues: [{ t: 0.16, do: 'sfx', sfx: 'jump' }, { t: 0.3, do: 'sfx', sfx: 'dash' }, { t: 0.45, do: 'kick', main: true }, { t: 0.78, do: 'land', k: 0.7 }],
    demo: { react: 'knockback', at: 0.45, to: -190 },
  },
  heroLanding: {
    name: 'Đáp đất 3 điểm', dur: 1.0, impact: { hitstop: 3, shake: 22 },
    root: { dx: 80, t0: 0.05, t1: 0.5, ease: 'linear', h: 260 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.05, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.2, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: 0.1, headTilt: -0.15, hFx: 60, hFy: -60, hBx: 20, hBy: -40, fFx: 40, fFy: -80, fBx: -20, fBy: -50, wAng: -1.4 } },
      { t: 0.45, ease: 'easeInOutCubic', pose: { pelvisH: 250, lean: 0.3, hFx: -80, hFy: 40, hBx: 60, hBy: 60, fFx: 50, fFy: -20, fBx: -50, fBy: -10, wAng: 2.6 } },
      { t: 0.55, ease: 'easeOutExpo', pose: 'kneel' },
      { t: 0.85, ease: 'linear', pose: { base: 'kneel', pelvisH: 102, headTilt: 0.1 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.5, 'grit'], [0.85, 'angry']], jets: [0.05, 0.48],
    cues: [{ t: 0.05, do: 'sfx', sfx: 'jump' }, { t: 0.5, do: 'slam', at: 'body', main: true }],
  },
  victory: {
    handsBusy: true, name: 'Tư thế chiến thắng', dur: 1.0, endStance: 'victory',
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.35, ease: 'easeOutBack', pose: 'victory' },
      { t: 1, pose: 'victory' },
    ],
    face: 'normal',
    cues: [{ t: 0.3, do: 'sfx', sfx: 'shing' }],
  },

  /* ===== Song luân (Cam) ===== */
  throwChakram: {
    handsBusy: true, name: 'Ném luân boomerang', who: 'orange', dur: 1.1, impact: { hitstop: 0, shake: 0 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 215, lean: -0.2, headTilt: -0.1, hFx: -90, hFy: -30, hBx: 50, hBy: 40, fFx: 60, fBx: -70, wAng: -2.6 } },
      { t: 0.32, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: 0.45, headTilt: 0.1, hFx: 150, hFy: -10, hBx: -60, hBy: 50, fFx: 95, fBx: -90, wAng: -0.1 } },
      { t: 0.55, ease: 'easeInOutCubic', pose: { pelvisH: 220, lean: 0.2, hFx: 110, hFy: 20, hBx: 40, hBy: 60, fFx: 70, fBx: -80, wAng: -0.2 } },
      { t: 0.82, ease: 'easeInOutCubic', pose: { pelvisH: 225, lean: 0.12, hFx: 115, hFy: 0, hBx: 40, hBy: 50, fFx: 60, fBx: -70, wAng: -0.3 } },
      { t: 0.9, ease: 'easeOutCubic', pose: { pelvisH: 215, lean: -0.12, hFx: 65, hFy: 35, hBx: 30, hBy: 60, fFx: 50, fBx: -80, wAng: -0.8 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.25, 'shout'], [0.5, 'angry']],
    cues: [{ t: 0.3, do: 'throw', dur: 0.55, dist: 430, h: 80 }],
    demo: { who: 'orange', react: 'jump', at: 0.35 },
  },
  spinGuard: {
    handsBusy: true, name: 'Xoay luân làm khiên', who: 'orange', layer: 'upper', dur: 0.6, impact: { hitstop: 3, shake: 12 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutBack', pose: { lean: -0.06, headTilt: 0.1, hFx: 95, hFy: -15, hBx: 85, hBy: 40, wAng: -0.2 } },
      { t: 0.85, ease: 'linear', pose: { lean: -0.04, headTilt: 0.1, hFx: 92, hFy: -10, hBx: 82, hBy: 42, wAng: -0.2 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', slashing: [0.1, 0.9], tremble: [0.3, 0.6, 3],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'throw' }, { t: 0.3, do: 'clash', main: true }],
    demo: { who: 'orange', attacker: 'thrust', at: 0.3 },
  },
  doublePunch: {
    handsBusy: true, name: 'Đấm đôi kèm luân', who: 'orange', dur: 0.62, impact: { hitstop: 4, shake: 18 },
    root: { dx: 90, t0: 0, t1: 0.45, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 215, lean: 0.15, hFx: -10, hFy: 60, hBx: 30, hBy: 50, fFx: 60, fBx: -70, wAng: -0.3 } },
      { t: 0.3, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.4, hFx: 170, hFy: 10, hBx: -20, hBy: 60, fFx: 90, fBx: -80, wAng: 0 } },
      { t: 0.45, ease: 'easeInOutCubic', pose: { pelvisH: 210, lean: 0.3, hFx: 40, hFy: 40, hBx: 30, hBy: 40, fFx: 90, fBx: -85, wAng: -0.3 } },
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 185, lean: 0.6, hFx: -70, hFy: 50, hBx: 190, hBy: 0, fFx: 130, fBx: -170, wAng: -0.3 } },
      { t: 0.8, ease: 'linear', pose: { pelvisH: 202, lean: 0.42, hFx: -5, hFy: 60, hBx: 168, hBy: 8, fFx: 100, fBx: -100, wAng: -0.3 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.25, 'shout']],
    cues: [{ t: 0.26, do: 'sfx', sfx: 'punch' }, { t: 0.3, do: 'punch', hand: 'F', hs: 2, sh: 10 },
           { t: 0.56, do: 'sfx', sfx: 'punch' }, { t: 0.6, do: 'punch', hand: 'B', main: true }],
    demo: { who: 'orange', react: 'knockback', at: 0.6, to: -170 },
  },

  /* ===== Tay không / né đỡ ===== */
  backstep: {
    name: 'Né lùi', dur: 0.4, lockFacing: true,
    root: { dx: -150, t0: 0.05, t1: 0.65, ease: 'easeOutCubic', h: 40, a0: 0.05, a1: 0.65 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 215, lean: -0.38, headTilt: -0.3, hFx: 50, hFy: 10, hBx: 30, hBy: 30, fFx: 70, fFy: -30, fBx: -60, fBy: 0 } },
      { t: 0.7, ease: 'easeInOutCubic', pose: { pelvisH: 212, lean: -0.1, hFx: 60, hFy: 20, hBx: 40, hBy: 40, fFx: 60, fBx: -85 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', jets: [0.05, 0.4],
    cues: [{ t: 0.04, do: 'sfx', sfx: 'dash', k: 0.6 }],
  },
  duck: {
    name: 'Cúi né', dur: 0.45,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutExpo', pose: { pelvisH: 145, lean: 0.55, headTilt: 0.35, hFx: 60, hFy: 40, hBx: 40, hBy: 60, fFx: 95, fBx: -95 } },
      { t: 0.65, ease: 'linear', pose: { pelvisH: 148, lean: 0.52, headTilt: 0.3, hFx: 62, hFy: 42, hBx: 42, hBy: 62, fFx: 95, fBx: -95 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'grit',
    cues: [{ t: 0.05, do: 'sfx', sfx: 'jump', k: 0.5 }],
  },
  stagger: {
    name: 'Choáng lùi', dur: 0.35, lockFacing: true,
    root: { dx: -50, t0: 0, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutExpo', pose: { pelvisH: 218, lean: -0.38, headTilt: -0.45, hFx: 50, hFy: -10, hBx: 30, hBy: -30, fFx: 40, fFy: -20, fBx: -55, fBy: 0 } },
      { t: 0.55, ease: 'easeOutCubic', pose: { pelvisH: 214, lean: -0.12, headTilt: -0.1, hFx: 55, hFy: 30, hBx: 35, hBy: 40, fFx: 50, fBx: -70 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'hurt', cues: [],
  },
  throwDown: {
    handsBusy: true, name: 'Quật qua vai (ghép đôi với thrown)', dur: 1.0, lockFacing: true, impact: { hitstop: 6, shake: 30 },
    keys: [
      { t: 0, pose: 'idle' },
      // nắm: hạ trọng tâm, 2 tay ôm lấy đối thủ phía trước
      { t: 0.14, ease: 'easeOutExpo', pose: { pelvisH: 190, lean: 0.45, headTilt: 0.15, hFx: 130, hFy: 40, hBx: 115, hBy: 60, fFx: 90, fBx: -95 } },
      // nhấc: duỗi chân, ưỡn người, 2 tay kéo đối thủ lên qua vai
      { t: 0.38, ease: 'easeInOutCubic', pose: { pelvisH: 220, lean: -0.45, headTilt: -0.4, hFx: 40, hFy: -175, hBx: 10, hBy: -170, fFx: 90, fBx: -80 } },
      // quật: xoay ra sau, tay vung xuống phía sau theo người bị quăng
      { t: 0.58, ease: 'easeInCubic', pose: { pelvisH: 185, lean: -0.75, headTilt: -0.5, hFx: -140, hFy: 50, hBx: -120, hBy: 80, fFx: 100, fBx: -110 } },
      { t: 0.8, ease: 'linear', pose: { pelvisH: 182, lean: -0.55, headTilt: -0.35, hFx: -135, hFy: 55, hBx: -115, hBy: 82, fFx: 95, fBx: -120 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.1, 'shout'], [0.85, 'angry']],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'punch', k: 0.5 }, { t: 0.3, do: 'sfx', sfx: 'jump' }, { t: 0.58, do: 'slam', at: 'behind', main: true }],
  },
  thrown: {
    handsBusy: true, name: 'Bị quật qua vai (bám theo người quăng)', dur: 0.95, lockFacing: true, endStance: 'down', pathFollow: true,
    keys: [
      { t: 0, pose: 'hit' },
      // bị nhấc: co người, 2 tay quơ, đầu ngả về phía người quăng
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 235, lean: 0.3, headTilt: 0.2, hFx: 100, hFy: -30, hBx: 60, hBy: -60, fFx: 40, fFy: -110, fBx: -20, fBy: -80, rot: -1.0, piv: 80 } },
      // lộn ngược qua vai
      { t: 0.45, ease: 'linear', pose: { pelvisH: 240, lean: 0.0, headTilt: -0.3, hFx: 90, hFy: -120, hBx: 40, hBy: -140, fFx: 50, fFy: -60, fBx: 0, fBy: -30, rot: -3.0, piv: 80 } },
      // đập lưng xuống sàn
      { t: 0.62, ease: 'easeInCubic', pose: { base: 'lying', rot: -1.9, pelvisH: 60 } },
      { t: 0.72, ease: 'easeOutCubic', pose: 'lying' },
      { t: 1, pose: 'lying' },
    ],
    face: 'hurt', ghost: [0.1, 0.6],
    cues: [{ t: 0.62, do: 'fall' }],
  },
  kickCombo: {
    name: 'Liên hoàn đá', dur: 1.3, impact: { hitstop: 5, shake: 24 },
    root: { dx: 120, t0: 0, t1: 0.85, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: { pelvisH: 228, lean: -0.15, headTilt: 0.05, hFx: 30, hFy: 40, hBx: 60, hBy: 20, fFx: 150, fFy: -160, fBx: -40, fBy: 0 } },
      { t: 0.25, ease: 'easeInOutCubic', pose: { pelvisH: 222, lean: 0.05, hFx: 50, hFy: 40, hBx: 40, hBy: 50, fFx: 40, fFy: -30, fBx: -45, fBy: 0 } },
      { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 232, lean: -0.38, headTilt: 0.12, hFx: -40, hFy: 50, hBx: -70, hBy: 30, fFx: 175, fFy: -215, fBx: -20, fBy: 0 } },
      { t: 0.55, ease: 'easeInOutCubic', pose: { pelvisH: 220, lean: 0.1, hFx: 40, hFy: 40, hBx: 30, hBy: 50, fFx: 30, fFy: -20, fBx: -50, fBy: 0 } },
      { t: 0.75, ease: 'easeOutExpo', pose: { pelvisH: 236, lean: -0.48, headTilt: 0.15, hFx: -30, hFy: 30, hBx: -60, hBy: 10, fFx: 210, fFy: -150, fBx: -10, fBy: 0 } },
      { t: 0.9, ease: 'linear', pose: { pelvisH: 234, lean: -0.45, headTilt: 0.12, hFx: -30, hFy: 32, hBx: -60, hBy: 12, fFx: 200, fFy: -145, fBx: -10, fBy: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', yaw: [0.56, 0.72], jets: [0.55, 0.8], ghost: [0.55, 0.8],
    cues: [{ t: 0.08, do: 'sfx', sfx: 'dash', k: 0.5 }, { t: 0.12, do: 'kick', hs: 2, sh: 10 }, { t: 0.36, do: 'sfx', sfx: 'dash', k: 0.5 },
           { t: 0.4, do: 'kick', hs: 2, sh: 12 }, { t: 0.62, do: 'sfx', sfx: 'slash' }, { t: 0.75, do: 'kick', main: true }],
  },
  launchUp: {
    name: 'Bị hất tung lên', dur: 1.6, lockFacing: true, endStance: 'down',
    root: { dx: -120, t0: 0, t1: 0.95, ease: 'linear', h: 520, a0: 0, a1: 0.95 },
    keys: [
      { t: 0, pose: 'hit' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 245, lean: -0.6, headTilt: -0.6, hFx: 70, hFy: -120, hBx: 40, hBy: -130, fFx: 40, fFy: -60, fBx: -10, fBy: -30, rot: -1.2, piv: 80 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 245, lean: -0.5, headTilt: -0.5, hFx: 80, hFy: -90, hBx: 50, hBy: -110, fFx: 50, fFy: -70, fBx: 0, fBy: -40, rot: -2.7, piv: 80 } },
      { t: 0.9, ease: 'easeInCubic', pose: { base: 'lying', rot: -2.0, pelvisH: 80 } },
      { t: 0.96, ease: 'easeOutCubic', pose: 'lying' },
      { t: 1, pose: 'lying' },
    ],
    face: 'hurt', ghost: [0, 0.5],
    cues: [{ t: 0.95, do: 'fall' }],
  },
  throwShuriken: {
    handsBusy: true, name: 'Phóng ám khí', dur: 0.7, impact: { hitstop: 10, shake: 40 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 215, lean: -0.25, headTilt: -0.1, hFx: -60, hFy: -60, hBx: 60, hBy: 20, fFx: 60, fBx: -70 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: 0.42, headTilt: 0.1, hFx: 170, hFy: -60, hBx: -60, hBy: 40, fFx: 92, fBx: -92 } },
      { t: 0.78, ease: 'linear', pose: { pelvisH: 207, lean: 0.4, headTilt: 0.1, hFx: 165, hFy: -55, hBx: -60, hBy: 42, fFx: 92, fBx: -92 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.4, 'shout']],
    cues: [{ t: 0.45, do: 'shuriken', n: 3, main: true }],
  },

  /* ===== Đòn nhẹ tay không (ghép chuỗi nhanh, giống nhịp video) ===== */
  jab: {
    handsBusy: true, name: 'Đấm thẳng tay trước', dur: 0.24, impact: { hitstop: 1, shake: 6 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.35, ease: 'easeOutExpo', pose: { pelvisH: 208, lean: 0.3, headTilt: 0.0, hFx: 192, hFy: 5, hBx: 30, hBy: 25, fFx: 115, fBx: -130 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'angry', cues: [{ t: 0.2, do: 'sfx', sfx: 'dash', k: 0.35 }, { t: 0.35, do: 'punch', hand: 'F', main: true }],
  },
  cross: {
    handsBusy: true, name: 'Đấm thẳng tay sau', dur: 0.3, impact: { hitstop: 2, shake: 10 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 196, lean: 0.5, headTilt: 0.0, hFx: -40, hFy: 45, hBx: 196, hBy: -5, fFx: 130, fBx: -175 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.25, do: 'sfx', sfx: 'dash', k: 0.4 }, { t: 0.4, do: 'punch', hand: 'B', main: true }],
  },
  hook: {
    handsBusy: true, name: 'Đấm móc ngang', dur: 0.34, impact: { hitstop: 2, shake: 12 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 216, lean: -0.05, hFx: 10, hFy: 0, hBx: 40, hBy: 40, fFx: 85, fBx: -80 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 214, lean: 0.3, headTilt: 0.1, hFx: 150, hFy: -25, hBx: 30, hBy: 45, fFx: 100, fBx: -85 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.35, do: 'sfx', sfx: 'slash', k: 0.5 }, { t: 0.5, do: 'punch', hand: 'F', main: true }],
  },
  elbow: {
    handsBusy: true, name: 'Cùi chỏ', dur: 0.3, impact: { hitstop: 3, shake: 14 },
    root: { dx: 40, t0: 0, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 210, lean: 0.48, headTilt: 0.1, hFx: 70, hFy: -35, hBx: 40, hBy: 30, fFx: 112, fBx: -95 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.3, do: 'sfx', sfx: 'dash', k: 0.4 }, { t: 0.45, do: 'punch', hand: 'F', main: true }],
  },
  lowKick: {
    name: 'Đá thấp', dur: 0.34, impact: { hitstop: 2, shake: 10 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 226, lean: -0.22, headTilt: 0.05, hFx: 60, hFy: 20, hBx: 40, hBy: 40, fFx: 195, fFy: -45, fBx: -40, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'angry', cues: [{ t: 0.3, do: 'sfx', sfx: 'dash', k: 0.4 }, { t: 0.45, do: 'kick', main: true }],
  },
  sideKick: {
    name: 'Đạp ngang', dur: 0.45, impact: { hitstop: 3, shake: 16 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 228, lean: -0.2, hFx: 50, hFy: 10, hBx: 30, hBy: 30, fFx: 45, fFy: -125, fBx: -35, fBy: 0 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 236, lean: -0.48, headTilt: 0.12, hFx: 30, hFy: 30, hBx: -40, hBy: 20, fFx: 232, fFy: -110, fBx: -25, fBy: 0 } },
      { t: 0.7, ease: 'linear', pose: { pelvisH: 234, lean: -0.44, headTilt: 0.1, hFx: 30, hFy: 32, hBx: -40, hBy: 22, fFx: 222, fFy: -105, fBx: -25, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.35, do: 'sfx', sfx: 'dash', k: 0.5 }, { t: 0.5, do: 'kick', main: true }],
  },
  roundKick: {
    name: 'Đá vòng cầu cao', dur: 0.5, impact: { hitstop: 3, shake: 16 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 226, lean: -0.15, hFx: 40, hFy: 20, hBx: -20, hBy: 40, fFx: 60, fFy: -110, fBx: -35, fBy: 0 } },
      { t: 0.55, ease: 'easeOutExpo', pose: { pelvisH: 238, lean: -0.52, headTilt: 0.15, hFx: -30, hFy: 40, hBx: -70, hBy: 20, fFx: 180, fFy: -232, fBx: -15, fBy: 0 } },
      { t: 0.75, ease: 'easeInOutCubic', pose: { pelvisH: 226, lean: -0.1, hFx: 40, hFy: 30, hBx: 30, hBy: 40, fFx: 60, fFy: -40, fBx: -45, fBy: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', ghost: [0.3, 0.7], cues: [{ t: 0.4, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.55, do: 'kick', main: true }],
  },
  knee: {
    name: 'Lên gối', dur: 0.36, impact: { hitstop: 3, shake: 16 },
    root: { dx: 50, t0: 0, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 238, lean: 0.12, headTilt: 0.1, hFx: 125, hFy: -25, hBx: 112, hBy: -10, fFx: 80, fFy: -150, fBx: -30, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.3, do: 'sfx', sfx: 'dash', k: 0.4 }, { t: 0.45, do: 'kick', at: 'knee', main: true }],
  },
  parry: {
    handsBusy: true, name: 'Gạt đòn', layer: 'upper', dur: 0.3, impact: { hitstop: 2, shake: 10 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutExpo', pose: { lean: -0.1, headTilt: 0.05, hFx: 95, hFy: -45, hBx: 55, hBy: 25 } },
      { t: 0.55, ease: 'easeOutCubic', pose: { lean: -0.02, hFx: 60, hFy: 30, hBx: 50, hBy: 30 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', cues: [{ t: 0.3, do: 'clash', main: true }],
  },
  duckV2: {                                                   // v2: cúi SÂU, đầu hạ dưới quỹ đạo tay, không đổ người vào nắm đấm
    name: 'Cúi né sâu', dur: 0.45, lockFacing: true,
    root: { dx: -45, t0: 0, t1: 0.35, ease: 'easeOutCubic' },              // hạ thấp + lùi nửa bước khỏi quỹ đạo tay
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutExpo', pose: { pelvisH: 108, lean: 0.12, headTilt: 0.5, hFx: 50, hFy: 20, hBx: 30, hBy: 40, fFx: 110, fBx: -115 } },
      { t: 0.65, ease: 'linear', pose: { pelvisH: 112, lean: 0.12, headTilt: 0.45, hFx: 52, hFy: 22, hBx: 32, hBy: 42, fFx: 110, fBx: -115 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'angry', cues: [{ t: 0.05, do: 'sfx', sfx: 'jump', k: 0.5 }],
  },
  slip: {
    name: 'Ngả người né', dur: 0.36,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: -0.5, headTilt: -0.35, hFx: 50, hFy: 30, hBx: 30, hBy: 40, fFx: 70, fBx: -95 } },
      { t: 0.65, ease: 'linear', pose: { pelvisH: 207, lean: -0.46, headTilt: -0.3, hFx: 52, hFy: 32, hBx: 32, hBy: 42, fFx: 70, fBx: -95 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'grit', cues: [],
  },

  /* ===== PHẢN ỨNG THEO VÙNG TRÚNG ĐÒN (do hệ thống va chạm tự gọi, xem REACTIONS) ===== */
  headSnap: {
    handsBusy: true, name: 'Giật đầu (trúng mặt nhẹ)', dur: 0.42, lockFacing: true,
    root: { dx: -45, t0: 0, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: { pelvisH: 222, lean: -0.28, headTilt: -0.75, hFx: 60, hFy: -10, hBx: 30, hBy: 20, fFx: 55, fBx: -70 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ], face: 'hurt', cues: [],
  },
  faceHitHeavy: {
    handsBusy: true, name: 'Trúng mặt nặng, loạng choạng', dur: 0.75, lockFacing: true,
    root: { dx: -130, t0: 0, t1: 0.6, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: { pelvisH: 228, lean: -0.55, headTilt: -0.9, hFx: 90, hFy: -70, hBx: 30, hBy: -40, fFx: 80, fFy: -45, fBx: -40, fBy: 0 } },
      { t: 0.45, ease: 'easeInOutCubic', pose: { pelvisH: 196, lean: 0.2, headTilt: 0.4, hFx: 40, hFy: 90, hBx: -60, hBy: 70, fFx: 20, fFy: 0, fBx: -110, fBy: 0 } },
      { t: 0.7, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.12, headTilt: 0.2, hFx: 60, hFy: 50, hBx: 20, hBy: 70, fFx: 70, fBx: -80 } },
      { t: 1, pose: 'idle' },
    ], face: 'hurt', cues: [{ t: 0.4, do: 'dust', k: 0.3 }],
  },
  chestRecoil: {
    handsBusy: true, name: 'Ngực bật lùi (nhẹ)', dur: 0.45, lockFacing: true,
    root: { dx: -70, t0: 0, t1: 0.55, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.14, ease: 'easeOutExpo', pose: { pelvisH: 220, lean: -0.42, headTilt: -0.25, hFx: -50, hFy: 30, hBx: -80, hBy: 20, fFx: 60, fBx: -75 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ], face: 'hurt', cues: [],
  },
  chestKnockback: {
    handsBusy: true, name: 'Ngực bị đánh bật, mất trụ', dur: 0.75, lockFacing: true,
    root: { dx: -210, t0: 0, t1: 0.65, ease: 'easeOutCubic', h: 45, a0: 0, a1: 0.45 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: { pelvisH: 232, lean: -0.6, headTilt: -0.4, hFx: -60, hFy: -40, hBx: -100, hBy: 0, fFx: 90, fFy: -60, fBx: 0, fBy: -20 } },
      { t: 0.55, ease: 'easeInOutCubic', pose: { pelvisH: 180, lean: 0.25, headTilt: 0.2, hFx: 70, hFy: 80, hBx: -40, hBy: 90, fFx: 70, fBx: -120 } },
      { t: 1, ease: 'easeOutCubic', pose: 'idle' },
    ], face: 'hurt', cues: [{ t: 0.45, do: 'dust', k: 0.6 }],
  },
  sideStagger: {
    handsBusy: true, name: 'Loạng choạng sang bên', dur: 0.55, lockFacing: true,
    root: { dx: -60, t0: 0, t1: 0.7, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutExpo', pose: { pelvisH: 210, lean: 0.25, headTilt: 0.55, hFx: 90, hFy: 40, hBx: -80, hBy: 30, fFx: -10, fFy: 0, fBx: -90, fBy: -25 } },
      { t: 0.55, ease: 'easeInOutCubic', pose: { pelvisH: 214, lean: 0.12, headTilt: 0.15, hFx: 60, hFy: 50, hBx: 20, hBy: 60, fFx: 60, fBx: -70 } },
      { t: 1, pose: 'idle' },
    ], face: 'hurt', cues: [],
  },
  legBuckle: {
    handsBusy: true, name: 'Trúng chân, gối khuỵu', dur: 0.6, lockFacing: true,
    root: { dx: -30, t0: 0, t1: 0.4, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.18, ease: 'easeOutExpo', pose: { pelvisH: 150, lean: 0.35, headTilt: 0.25, hFx: 110, hFy: 80, hBx: -90, hBy: 60, fFx: 20, fFy: 0, fBx: -110, fBy: 0 } },
      { t: 0.7, ease: 'easeInOutCubic', pose: { pelvisH: 200, lean: 0.15, hFx: 70, hFy: 60, hBx: 20, hBy: 70, fFx: 60, fBx: -80 } },
      { t: 1, pose: 'idle' },
    ], face: 'hurt', cues: [{ t: 0.2, do: 'dust', k: 0.3 }],
  },
  legSweep: {
    handsBusy: true, name: 'Bị quét chân, ngã quỳ', dur: 0.8, lockFacing: true, endStance: 'kneelPain',
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: -0.2, headTilt: -0.3, hFx: 100, hFy: -30, hBx: -60, hBy: 0, fFx: 120, fFy: -80, fBx: -60, fBy: 0 } },
      { t: 0.55, ease: 'easeInCubic', pose: { pelvisH: 100, lean: 0.6, headTilt: 0.4, hFx: 80, hFy: 175, hBx: 50, hBy: 178, fFx: 70, fBx: -125 } },
      { t: 1, ease: 'easeOutCubic', pose: 'kneelPain' },
    ], face: 'hurt', cues: [{ t: 0.55, do: 'dust', k: 0.7 }, { t: 0.55, do: 'sfx', sfx: 'land', k: 0.7 }],
  },
  stomachHeavy: {
    handsBusy: true, name: 'Trúng bụng nặng, gục quỳ', dur: 1.0, lockFacing: true, endStance: 'kneelPain',
    root: { dx: -110, t0: 0, t1: 0.4, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: 'chestHold' },
      { t: 0.5, ease: 'linear', pose: { base: 'chestHold', lean: 0.7, pelvisH: 190 } },
      { t: 0.8, ease: 'easeInCubic', pose: 'kneelPain' },
      { t: 1, pose: 'kneelPain' },
    ], face: 'hurt', cues: [{ t: 0.8, do: 'dust', k: 0.5 }],
  },
  airKnockback: {
    handsBusy: true, name: 'Bị hất bay, tiếp đất trượt', dur: 0.95, lockFacing: true,
    root: { dx: -330, t0: 0, t1: 0.8, ease: 'easeOutCubic', h: 130, a0: 0, a1: 0.58 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutExpo', pose: { pelvisH: 245, lean: -0.55, headTilt: -0.5, hFx: 40, hFy: -150, hBx: -120, hBy: -60, fFx: 70, fFy: -120, fBx: 10, fBy: -90 } },
      { t: 0.5, ease: 'linear', pose: { pelvisH: 245, lean: -0.3, headTilt: -0.2, hFx: 100, hFy: -40, hBx: -130, hBy: 0, fFx: 80, fFy: -60, fBx: -30, fBy: -30 } },
      { t: 0.62, ease: 'easeOutExpo', pose: { pelvisH: 150, lean: 0.45, headTilt: 0.2, hFx: 120, hFy: 170, hBx: -80, hBy: 80, fFx: 110, fBx: -130 } },
      { t: 0.85, ease: 'linear', pose: { pelvisH: 160, lean: 0.42, headTilt: 0.2, hFx: 110, hFy: 150, hBx: -70, hBy: 80, fFx: 110, fBx: -130 } },
      { t: 1, ease: 'easeOutCubic', pose: 'idle' },
    ], face: 'hurt', ghost: [0, 0.55], cues: [{ t: 0.58, do: 'land', k: 1 }, { t: 0.7, do: 'dust', k: 0.8 }],
  },
  fallSide: {
    handsBusy: true, name: 'Ngã nghiêng nằm đau', dur: 1.0, lockFacing: true, endStance: 'liePain',
    root: { dx: -200, t0: 0, t1: 0.7, ease: 'easeOutCubic', h: 90, a0: 0, a1: 0.55 },
    keys: [
      { t: 0, pose: 'hit' },
      { t: 0.5, ease: 'easeInCubic', pose: { base: 'lying', rot: -1.1, pelvisH: 90 } },
      { t: 0.7, ease: 'easeOutCubic', pose: 'liePain' },
      { t: 1, pose: 'liePain' },
    ], face: 'hurt', cues: [{ t: 0.55, do: 'fall' }],
  },
  fallForward: {
    handsBusy: true, name: 'Ngã sấp', dur: 1.0, lockFacing: true, endStance: 'lieFront',
    root: { dx: -60, t0: 0, t1: 0.6, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeInOutCubic', pose: { pelvisH: 120, lean: 0.9, headTilt: 0.4, hFx: 120, hFy: 170, hBx: 90, hBy: 175, fFx: 30, fBx: -130 } },
      { t: 0.65, ease: 'easeInCubic', pose: 'lieFront' },
      { t: 1, pose: 'lieFront' },
    ], face: 'hurt', cues: [{ t: 0.65, do: 'fall' }],
  },
  struggleUp: {
    handsBusy: true, name: 'Gượng dậy chưa vững', dur: 1.5, fromDown: true, startStance: 'stand',
    keys: [
      { t: 0, pose: 'liePain' },
      { t: 0.3, ease: 'easeInOutCubic', pose: 'handPlant' },
      { t: 0.6, ease: 'easeInOutCubic', pose: 'kneelPain' },
      { t: 0.85, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.35, headTilt: 0.3, hFx: 50, hFy: 90, hBx: 40, hBy: 70, fFx: 40, fBx: -90 } },
      { t: 1, ease: 'easeOutCubic', pose: 'idle' },
    ], face: [[0, 'hurt'], [0.85, 'grit']], tremble: [0.25, 0.85, 5],
    cues: [{ t: 0.3, do: 'dust', k: 0.3 }],
  },

  carried: {
    handsBusy: true, name: 'Bị nắm / nhấc bổng (ghép đôi)', dur: 0.5, lockFacing: true,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 230, lean: 0.5, headTilt: 0.3, hFx: 110, hFy: 30, hBx: 90, hBy: 60, fFx: 40, fFy: -60, fBx: -40, fBy: -30 } },
      { t: 1, pose: { pelvisH: 232, lean: 0.55, headTilt: 0.35, hFx: 105, hFy: 35, hBx: 85, hBy: 62, fFx: 45, fFy: -80, fBx: -30, fBy: -50 } },
    ], face: 'hurt', tremble: [0.2, 1, 4], cues: [],
  },
  groundRoll: {
    handsBusy: true, name: 'Lăn giằng co (ghép đôi)', dur: 1.3, lockFacing: true, endStance: 'down',
    keys: [
      { t: 0, pose: { base: 'lying', hFx: 110, hFy: 120, hBx: 80, hBy: 150 } },
      { t: 1, pose: { base: 'lying', hFx: 115, hFy: 115, hBx: 85, hBy: 145 } },
    ], face: 'grit', tremble: [0, 1, 5], cues: [{ t: 0.05, do: 'dust', k: 0.8 }, { t: 0.5, do: 'dust', k: 0.6 }, { t: 0.95, do: 'dust', k: 0.6 }],
  },
  catchLeg: {
    handsBusy: true, name: 'Chụp chân (ghép đôi)', dur: 0.8, lockFacing: true,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.25, headTilt: 0.1, fFx: 80, fBx: -110 } },
      { t: 0.7, ease: 'easeInOutCubic', pose: { pelvisH: 196, lean: -0.15, headTilt: -0.1, fFx: 70, fBx: -125 } },
      { t: 1, pose: { pelvisH: 200, lean: -0.2, fFx: 70, fBx: -125 } },
    ], face: 'shout', cues: [{ t: 0.05, do: 'sfx', sfx: 'punch', k: 0.5 }],
  },
  caughtLeg: {
    handsBusy: true, name: 'Bị chụp chân, lò cò', dur: 0.8, lockFacing: true,
    keys: [
      { t: 0, pose: { pelvisH: 236, lean: -0.3, headTilt: -0.2, hFx: 60, hFy: -120, hBx: -90, hBy: -40, fFx: 205, fFy: -160, fBx: -25, fBy: 0 } },
      { t: 1, pose: { pelvisH: 232, lean: -0.38, headTilt: -0.25, hFx: 70, hFy: -110, hBx: -100, hBy: -50, fFx: 200, fFy: -150, fBx: -20, fBy: 0 } },
    ], face: 'hurt', tremble: [0, 1, 6], cues: [],
  },
  stepVault: {
    handsBusy: true, name: 'Giậm lên người đối thủ bật lên (ghép đôi)', dur: 1.15, lockFacing: true, vault: true,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeInOutCubic', pose: { pelvisH: 205, lean: 0.55, headTilt: 0.1, hFx: -60, hFy: 80, hBx: 70, hBy: 60, fFx: 100, fFy: -20, fBx: -130, fBy: 0 } },
      // đặt chân lên ngực đối thủ: gối gập, người nén lại
      { t: 0.36, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.2, headTilt: 0.05, hFx: 60, hFy: -40, hBx: -60, hBy: 20, fFx: 120, fFy: -150, fBx: -60, fBy: 0 } },
      // bật lên: duỗi chân giậm, tay vung lên
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.25, headTilt: -0.3, hFx: 60, hFy: -160, hBx: 20, hBy: -150, fFx: 30, fFy: -110, fBx: -40, fBy: -60 } },
      { t: 0.78, ease: 'easeInOutCubic', pose: { base: 'tuck' } },
      { t: 0.92, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ], face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.1, 0.9],
    cues: [{ t: 0.05, do: 'sfx', sfx: 'dash' }, { t: 0.36, do: 'sfx', sfx: 'punch', k: 0.6 }, { t: 0.4, do: 'sfx', sfx: 'jump' }, { t: 0.92, do: 'land', k: 0.8 }],
  },
  stepVaultKick: {
    handsBusy: true, name: 'Giậm người đối thủ bật lên đá xoay (ghép đôi)', dur: 1.15, lockFacing: true, vault: true,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeInOutCubic', pose: { pelvisH: 205, lean: 0.55, headTilt: 0.1, hFx: -60, hFy: 80, hBx: 70, hBy: 60, fFx: 100, fFy: -20, fBx: -130, fBy: 0 } },
      { t: 0.36, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.2, headTilt: 0.05, hFx: 60, hFy: -40, hBx: -60, hBy: 20, fFx: 120, fFy: -150, fBx: -60, fBy: 0 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.1, headTilt: -0.2, hFx: 50, hFy: -120, hBx: -60, hBy: -40, fFx: 60, fFy: -140, fBx: -20, fBy: -60 } },
      // đá xoay vào đầu
      { t: 0.62, ease: 'easeOutExpo', pose: { pelvisH: 245, lean: -0.5, headTilt: 0.1, hFx: -60, hFy: 30, hBx: -90, hBy: 0, fFx: 230, fFy: -230, fBx: -20, fBy: -60 } },
      { t: 0.8, ease: 'easeInOutCubic', pose: { base: 'tuck' } },
      { t: 0.92, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ], face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.1, 0.9], yaw: [0.5, 0.66],
    cues: [{ t: 0.05, do: 'sfx', sfx: 'dash' }, { t: 0.36, do: 'sfx', sfx: 'punch', k: 0.6 }, { t: 0.4, do: 'sfx', sfx: 'jump' }, { t: 0.55, do: 'sfx', sfx: 'slash' }, { t: 0.92, do: 'land', k: 0.8 }],
  },
  uppercutPunch: {                                            // đấm móc ngược tay không: hạ thấp lấy đà, tay sau móc thẳng lên cằm
    handsBusy: true, name: 'Đấm móc ngược', dur: 0.38, impact: { hitstop: 3, shake: 14 },
    root: { dx: 30, t0: 0.2, t1: 0.55, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 182, lean: 0.35, headTilt: 0.1, hFx: 60, hFy: 10, hBx: 30, hBy: 95, fFx: 100, fBx: -105 } },
      { t: 0.52, ease: 'easeOutExpo', pose: { pelvisH: 222, lean: -0.12, headTilt: -0.15, hFx: 45, hFy: 25, hBx: 120, hBy: -150, fFx: 95, fBx: -95 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.3, do: 'sfx', sfx: 'slash', k: 0.5 }, { t: 0.52, do: 'punch', hand: 'B', main: true }],
  },
  /* ===== Thư viện tư thế (bảng tham khảo 14 nhóm) ===== */
  feint: {
    handsBusy: true, name: 'Giả đòn (hạ vai rồi dừng)', dur: 0.5,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.35, ease: 'easeOutCubic', pose: { pelvisH: 190, lean: 0.55, headTilt: 0.05, hFx: 120, hFy: 50, hBx: 30, hBy: 60, fFx: 105, fBx: -110 } },
      { t: 0.55, ease: 'easeOutBack', pose: { pelvisH: 205, lean: 0.3, hFx: 90, hFy: 20, hBx: 50, hBy: 30, fFx: 95, fBx: -100 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'angry', cues: [{ t: 0.2, do: 'sfx', sfx: 'dash', k: 0.3 }],
  },
  grapple: {
    handsBusy: true, name: 'Khóa tay giằng co', dur: 1.1,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: 0.32, headTilt: 0.1, hFx: 160, hFy: 10, hBx: 120, hBy: 35, fFx: 95, fBx: -115 } },
      { t: 0.85, ease: 'linear', pose: { pelvisH: 198, lean: 0.36, headTilt: 0.12, hFx: 155, hFy: 14, hBx: 116, hBy: 38, fFx: 95, fBx: -118 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'grit', tremble: [0.15, 0.85, 4],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'punch', k: 0.4 }],
  },
  tackle: {
    handsBusy: true, name: 'Lao vào ôm thân', dur: 0.5,
    root: { dx: 260, t0: 0.1, t1: 0.8, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 175, lean: 0.6, headTilt: -0.1, hFx: 60, hFy: 90, hBx: 40, hBy: 100, fFx: 80, fBx: -120 } },
      { t: 0.7, ease: 'easeOutExpo', pose: { pelvisH: 160, lean: 0.9, headTilt: -0.3, hFx: 175, hFy: 40, hBx: 160, hBy: 70, fFx: 130, fBx: -200 } },
      { t: 1, ease: 'linear', pose: { pelvisH: 165, lean: 0.85, headTilt: -0.25, hFx: 165, hFy: 40, hBx: 150, hBy: 70, fFx: 125, fBx: -195 } },
    ],
    face: 'shout', ghost: [0.1, 0.7], cues: [{ t: 0.1, do: 'sfx', sfx: 'dash' }, { t: 0.15, do: 'dust', k: 0.5 }],
  },
  push: {
    handsBusy: true, name: 'Đẩy tách hai tay', dur: 0.45, impact: { hitstop: 2, shake: 12 },
    root: { dx: 40, t0: 0.2, t1: 0.6, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.05, hFx: 50, hFy: 30, hBx: 30, hBy: 40, fFx: 80, fBx: -100 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 196, lean: 0.48, headTilt: 0, hFx: 182, hFy: -5, hBx: 168, hBy: 25, fFx: 130, fBx: -175 } },
      { t: 0.7, ease: 'linear', pose: { pelvisH: 198, lean: 0.45, hFx: 178, hFy: -3, hBx: 165, hBy: 27, fFx: 130, fBx: -175 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.3, do: 'sfx', sfx: 'dash', k: 0.4 }, { t: 0.45, do: 'punch', hand: 'F', main: true }],
  },
  kipUp: {
    handsBusy: true, name: 'Bật dậy bằng lưng (kip-up)', dur: 0.6, fromDown: true, startStance: 'stand',
    root: { dx: 0, h: 60, a0: 0.4, a1: 0.85 },
    keys: [
      { t: 0, pose: 'lying' },
      { t: 0.3, ease: 'easeInOutCubic', pose: { pelvisH: 70, piv: 0, rot: -1.2, lean: 0, headTilt: 0.3, hFx: -60, hFy: -30, hBx: -40, hBy: -40, fFx: 60, fFy: -150, fBx: 30, fBy: -130 } },
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 210, lean: 0.2, headTilt: -0.1, hFx: 60, hFy: 20, hBx: -60, hBy: 30, fFx: 70, fFy: -40, fBx: -70, fBy: -20 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'grit'], [0.6, 'angry']], cues: [{ t: 0.35, do: 'sfx', sfx: 'jump' }, { t: 0.85, do: 'land', k: 0.6 }],
  },

  frontKick: {
    name: 'Đá thẳng (đạp trước)', dur: 0.42, impact: { hitstop: 3, shake: 14 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 228, lean: -0.1, hFx: 70, hFy: 10, hBx: 50, hBy: 30, fFx: 70, fFy: -150, fBx: -50, fBy: 0 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 236, lean: -0.28, headTilt: 0.05, hFx: 80, hFy: 0, hBx: 50, hBy: 20, fFx: 235, fFy: -130, fBx: -45, fBy: 0 } },
      { t: 0.72, ease: 'easeInOutCubic', pose: { pelvisH: 228, lean: -0.1, hFx: 70, hFy: 10, hBx: 50, hBy: 30, fFx: 80, fFy: -90, fBx: -50, fBy: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', cues: [{ t: 0.35, do: 'sfx', sfx: 'dash', k: 0.5 }, { t: 0.5, do: 'kick', main: true }],
  },
  backflip: {
    handsBusy: true, name: 'Lộn sau', dur: 0.8, lockFacing: true,
    root: { dx: -200, t0: 0.12, t1: 0.85, ease: 'linear', h: 230, a0: 0.12, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -40, hFy: 90 } },
      { t: 0.35, ease: 'easeOutCubic', pose: { base: 'tuck', rot: -1.8, hFx: 60, hFy: -60, hBx: 40, hBy: -70 } },
      { t: 0.62, ease: 'linear', pose: { base: 'tuck', rot: -4.8 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch', rot: -TAU, piv: 80 } },
      { t: 1, pose: { rot: -TAU } },
    ],
    face: 'grit', ghost: [0.15, 0.8], jets: [0.12, 0.6],
    cues: [{ t: 0.12, do: 'sfx', sfx: 'jump' }, { t: 0.13, do: 'dust', k: 0.6 }, { t: 0.85, do: 'land', k: 0.8 }],
  },
  skidStop: {
    handsBusy: true, name: 'Lao tới dừng đột ngột (phanh trượt)', dur: 0.7,
    root: { dx: 300, t0: 0, t1: 0.75, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.6, headTilt: 0.1, hFx: -60, hFy: 70, hBx: 60, hBy: 60, fFx: 110, fFy: -30, fBx: -130, fBy: 0 } },
      { t: 0.5, ease: 'easeOutCubic', pose: { pelvisH: 165, lean: -0.3, headTilt: -0.1, hFx: 90, hFy: 20, hBx: -90, hBy: 30, fFx: 160, fFy: 0, fBx: -60, fBy: 0 } },
      { t: 0.75, ease: 'easeOutBack', pose: { pelvisH: 190, lean: 0.05, hFx: 100, hFy: 10, hBx: 60, hBy: 30, fFx: 110, fBx: -100 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'angry', jets: [0, 0.4],
    cues: [{ t: 0.02, do: 'sfx', sfx: 'dash' }, { t: 0.45, do: 'dust', k: 1.0 }, { t: 0.55, do: 'dust', k: 0.7 }],
  },

  roll: {
    handsBusy: true, name: 'Lộn người né / lăn đất', dur: 0.6, lockFacing: true,
    root: { dx: 220, t0: 0.08, t1: 0.9, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { pelvisH: 150, lean: 0.8, headTilt: 0.4, hFx: 80, hFy: 150, hBx: 60, hBy: 160, fFx: 70, fBx: -90 } },
      { t: 0.5, ease: 'linear', pose: { pelvisH: 125, lean: 0.4, headTilt: 0.4, hFx: 40, hFy: 60, hBx: 30, hBy: 70, fFx: 50, fFy: -90, fBx: 10, fBy: -70, rot: 3.3, piv: 40 } },
      { t: 0.82, ease: 'easeOutCubic', pose: { base: 'crouch', rot: TAU, piv: 40 } },
      { t: 1, pose: { rot: TAU } },
    ],
    face: 'grit', ghost: [0.1, 0.8],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'dash', k: 0.5 }, { t: 0.15, do: 'dust', k: 0.4 }, { t: 0.85, do: 'dust', k: 0.4 }],
  },
  slideLow: {
    handsBusy: true, name: 'Trượt thấp (trượt đất)', dur: 0.6,
    root: { dx: 280, t0: 0.05, t1: 0.85, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 92, lean: -0.55, headTilt: 0.05, hFx: 90, hFy: 20, hBx: -120, hBy: 150, fFx: 210, fFy: 0, fBx: 0, fBy: 0 } },
      { t: 0.75, ease: 'linear', pose: { pelvisH: 90, lean: -0.5, headTilt: 0.05, hFx: 95, hFy: 25, hBx: -115, hBy: 152, fFx: 205, fFy: 0, fBx: 5, fBy: 0 } },
      { t: 1, ease: 'easeOutCubic', pose: { base: 'crouch' } },
    ],
    face: 'angry', jets: [0.05, 0.6], ghost: [0.05, 0.7],
    cues: [{ t: 0.05, do: 'sfx', sfx: 'dash' }, { t: 0.15, do: 'dust', k: 0.8 }, { t: 0.45, do: 'dust', k: 0.6 }],
  },
  dive: {
    handsBusy: true, name: 'Bay người', dur: 0.75,
    root: { dx: 340, t0: 0.1, t1: 0.8, ease: 'linear', h: 130, a0: 0.1, a1: 0.8 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.1, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.35, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: 0.1, headTilt: -0.4, hFx: 40, hFy: -175, hBx: 30, hBy: -170, fFx: 60, fFy: 0, fBx: -60, fBy: 0, rot: 1.35, piv: 90 } },
      { t: 0.72, ease: 'linear', pose: { pelvisH: 250, lean: 0.1, headTilt: -0.4, hFx: 45, hFy: -172, hBx: 35, hBy: -168, fFx: 50, fFy: -20, fBx: -50, fBy: 0, rot: 1.5, piv: 90 } },
      { t: 0.86, ease: 'easeInOutCubic', pose: { base: 'crouch', rot: 0.2 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', ghost: [0.15, 0.75], jets: [0.1, 0.7],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'jump' }, { t: 0.12, do: 'dust', k: 0.6 }, { t: 0.82, do: 'land', k: 0.9 }],
  },
  sweep: {
    handsBusy: true, name: 'Quét chân / quét kiếm thấp', dur: 0.6, impact: { hitstop: 3, shake: 16 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 118, lean: 0.35, headTilt: 0.2, hFx: 40, hFy: 150, hBx: -30, hBy: 160, fFx: -40, fFy: 0, fBx: -150, fBy: 0, wAng: 2.8 } },
      { t: 0.5, ease: 'easeOutExpo', pose: { pelvisH: 110, lean: 0.3, headTilt: 0.15, hFx: 170, hFy: 120, hBx: -60, hBy: 165, fFx: 215, fFy: 0, fBx: -40, fBy: 0, wAng: 0.25 } },
      { t: 0.75, ease: 'linear', pose: { pelvisH: 112, lean: 0.3, headTilt: 0.15, hFx: 165, hFy: 122, hBx: -60, hBy: 165, fFx: 210, fFy: 0, fBx: -40, fBy: 0, wAng: 0.3 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'shout', yaw: [0.25, 0.5], ghost: [0.25, 0.55], slashing: [0.3, 0.6],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.5, do: 'kick', main: true }, { t: 0.52, do: 'dust', k: 0.6 }],
  },
  diagThrust: {
    handsBusy: true, name: 'Đâm xiên lên', dur: 0.5, impact: { hitstop: 3, shake: 16 },
    root: { dx: 150, t0: 0.25, t1: 0.5, ease: 'easeOutExpo' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 190, lean: 0.25, hFx: -40, hFy: 90, hBx: 50, hBy: 60, fFx: 70, fBx: -90, wAng: -0.2 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.4, headTilt: -0.15, hFx: 165, hFy: -95, hBx: -140, hBy: 40, fFx: 145, fBx: -190, wAng: -0.6 } },
      { t: 0.72, ease: 'linear', pose: { pelvisH: 202, lean: 0.38, headTilt: -0.15, hFx: 160, hFy: -92, hBx: -138, hBy: 42, fFx: 145, fBx: -190, wAng: -0.58 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.25, 0.5],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.45, do: 'strike', main: true }],
  },
  wideSwing: {
    handsBusy: true, name: 'Vung kiếm rộng', dur: 0.6, impact: { hitstop: 3, shake: 16 },
    root: { dx: 90, t0: 0.2, t1: 0.6, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: -0.2, headTilt: -0.05, hFx: -130, hFy: 10, hBx: 40, hBy: 40, fFx: 70, fBx: -80, wAng: -2.9 } },
      { t: 0.55, ease: 'easeOutExpo', pose: { pelvisH: 192, lean: 0.4, headTilt: 0.1, hFx: 170, hFy: 0, hBx: -140, hBy: 20, fFx: 135, fBx: -170, wAng: 0.15 } },
      { t: 0.8, ease: 'easeInOutCubic', pose: { pelvisH: 200, lean: 0.3, hFx: 120, hFy: 60, hBx: -80, hBy: 40, fFx: 130, fBx: -165, wAng: 1.1 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.35, 'shout']], slashing: [0.3, 0.7],
    cues: [{ t: 0.35, do: 'sfx', sfx: 'slash' }, { t: 0.55, do: 'strike', main: true }],
  },
  highBlock: {
    handsBusy: true, name: 'Đỡ trên cao', layer: 'upper', dur: 0.35, impact: { hitstop: 3, shake: 14 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutBack', pose: { lean: -0.12, headTilt: 0.15, hFx: 40, hFy: -150, hBx: 70, hBy: -120, wAng: 0.05 } },
      { t: 0.75, ease: 'linear', pose: { lean: -0.16, headTilt: 0.18, hFx: 36, hFy: -140, hBx: 66, hBy: -112, wAng: 0.08 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', cues: [{ t: 0.28, do: 'clash', main: true }],
  },
  lowBlock: {
    handsBusy: true, name: 'Đỡ thấp', dur: 0.4, impact: { hitstop: 3, shake: 14 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutBack', pose: { pelvisH: 150, lean: 0.35, headTilt: 0.2, hFx: 110, hFy: 120, hBx: 80, hBy: 130, fFx: 80, fBx: -100, wAng: 1.3 } },
      { t: 0.75, ease: 'linear', pose: { pelvisH: 152, lean: 0.33, headTilt: 0.2, hFx: 105, hFy: 122, hBx: 78, hBy: 132, fFx: 80, fBx: -100, wAng: 1.3 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', cues: [{ t: 0.28, do: 'clash', main: true }],
  },
  retreatBlock: {
    handsBusy: true, name: 'Vừa lùi vừa đỡ', dur: 0.5, lockFacing: true, impact: { hitstop: 3, shake: 14 },
    root: { dx: -130, t0: 0.2, t1: 0.8, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutBack', pose: { pelvisH: 212, lean: -0.2, headTilt: 0.1, hFx: 70, hFy: -30, hBx: 55, hBy: 0, fFx: 70, fBx: -100, wAng: -1.35 } },
      { t: 0.7, ease: 'linear', pose: { pelvisH: 214, lean: -0.15, headTilt: 0.1, hFx: 66, hFy: -24, hBx: 52, hBy: 4, fFx: 60, fBx: -90, wAng: -1.3 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'grit', cues: [{ t: 0.22, do: 'clash', main: true }, { t: 0.3, do: 'dust', k: 0.3 }],
  },
  hitBody: {
    handsBusy: true, name: 'Trúng đòn gập người', dur: 0.65, lockFacing: true,
    root: { dx: -60, t0: 0, t1: 0.4, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutExpo', pose: 'chestHold' },
      { t: 0.7, ease: 'linear', pose: { base: 'chestHold', lean: 0.6, pelvisH: 200 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'hurt', cues: [],
  },
  victoryJump: {
    handsBusy: true, name: 'Nhảy lên ăn mừng', dur: 1.0, endStance: 'victory',
    root: { dx: 0, h: 170, a0: 0.15, a1: 0.7 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.1, headTilt: -0.3, hFx: 30, hFy: -175, hBx: -60, hBy: 60, fFx: 40, fFy: -110, fBx: -30, fBy: -60, wAng: -1.5 } },
      { t: 0.7, ease: 'easeInCubic', pose: { pelvisH: 240, lean: 0, headTilt: -0.2, hFx: 30, hFy: -170, hBx: -40, hBy: 80, fFx: 45, fBx: -45, wAng: -1.5 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: 30, hFy: -150, wAng: -1.5 } },
      { t: 1, pose: 'victory' },
    ],
    face: [[0, 'shout'], [0.9, 'normal']],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'jump' }, { t: 0.7, do: 'land', k: 0.6 }, { t: 0.9, do: 'sfx', sfx: 'shing' }],
  },
  swordSalute: {
    handsBusy: true, name: 'Vung kiếm ăn mừng', dur: 1.2, endStance: 'victory',
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 220, lean: -0.1, hFx: -100, hFy: 40, hBx: 60, hBy: 40, wAng: 2.8 } },
      { t: 0.55, ease: 'easeOutExpo', pose: { pelvisH: 230, lean: 0.15, hFx: 150, hFy: 20, hBx: -60, hBy: 60, wAng: 0.0 } },
      { t: 0.75, ease: 'easeInOutCubic', pose: { pelvisH: 236, lean: -0.05, hFx: 60, hFy: -120, hBx: -30, hBy: 90, wAng: -2.0 } },
      { t: 1, ease: 'easeOutBack', pose: 'victory' },
    ],
    face: 'normal', slashing: [0.25, 0.75],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash' }, { t: 0.95, do: 'sfx', sfx: 'shing' }],
  },

  /* ===== Thế mới học từ ảnh video ===== */
  lungeStrike: {
    handsBusy: true, name: 'Lao tới đấm đôi (bước dài)', dur: 0.6, impact: { hitstop: 4, shake: 20 },
    root: { dx: 120, t0: 0.15, t1: 0.5, ease: 'easeOutExpo' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.18, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.2, headTilt: 0.05, hFx: -40, hFy: 70, hBx: -20, hBy: 60, fFx: 70, fBx: -110 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 168, lean: 0.78, headTilt: -0.25, hFx: 178, hFy: 15, hBx: 150, hBy: 75, fFx: 150, fFy: 0, fBx: -205, fBy: 0, wAng: -0.1 } },
      { t: 0.75, ease: 'linear', pose: { pelvisH: 170, lean: 0.74, headTilt: -0.22, hFx: 172, hFy: 18, hBx: 145, hBy: 78, fFx: 150, fFy: 0, fBx: -205, fBy: 0, wAng: -0.1 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.5],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'dash' }, { t: 0.45, do: 'punch', hand: 'F', main: true }],
  },

  flipKick: {
    handsBusy: true, name: 'Chống tay lộn ngược đá', dur: 0.8, lockFacing: true, impact: { hitstop: 3, shake: 16 },
    root: { dx: 0, h: 55, a0: 0.15, a1: 0.85 },                // thấp: tay chạm sàn lúc lộn ngược
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 168, lean: 0.75, headTilt: 0.3, hFx: 120, hFy: 170, hBx: 90, hBy: 180, fFx: 70, fBx: -80 } },
      { t: 0.42, ease: 'easeInOutCubic', pose: { pelvisH: 250, lean: 0.05, headTilt: 0.1, hFx: 30, hFy: -175, hBx: -30, hBy: -172, fFx: 110, fFy: 0, fBx: -110, fBy: 0, rot: 2.9, piv: 90 } },
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: 0.1, hFx: 30, hFy: -175, hBx: -30, hBy: -172, fFx: 230, fFy: -20, fBx: -60, fBy: 20, rot: 3.6, piv: 90 } },
      { t: 0.85, ease: 'easeInOutCubic', pose: { base: 'crouch', rot: TAU, piv: 90 } },
      { t: 1, pose: { rot: TAU } },
    ],
    face: [[0, 'angry'], [0.4, 'shout'], [0.85, 'angry']], ghost: [0.2, 0.75],
    cues: [{ t: 0.12, do: 'sfx', sfx: 'jump' }, { t: 0.15, do: 'dust', k: 0.5 }, { t: 0.5, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.6, do: 'kick', main: true }, { t: 0.85, do: 'land', k: 0.7 }],
  },
  sprint: {
    handsBusy: true, name: 'Chạy khom nước rút', dur: 0.45,
    root: { dx: 300, t0: 0, t1: 1, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 168, lean: 0.78, headTilt: 0.15, hFx: -130, hFy: 60, hBx: 80, hBy: 90, fFx: 120, fFy: -10, fBx: -140, fBy: 0 } },
      { t: 0.45, ease: 'easeInOutCubic', pose: { pelvisH: 162, lean: 0.8, headTilt: 0.15, hFx: 70, hFy: 100, hBx: -130, hBy: 50, fFx: -90, fFy: -40, fBx: 120, fBy: 0 } },
      { t: 0.75, ease: 'easeInOutCubic', pose: { pelvisH: 168, lean: 0.78, headTilt: 0.15, hFx: -130, hFy: 60, hBx: 80, hBy: 90, fFx: 120, fFy: -10, fBx: -140, fBy: 0 } },
      { t: 1, ease: 'easeOutCubic', pose: { base: 'crouch' } },
    ],
    face: 'angry', jets: [0, 0.9], ghost: [0.1, 0.9],
    cues: [{ t: 0.02, do: 'sfx', sfx: 'dash' }, { t: 0.05, do: 'dust', k: 0.5 }],
  },
  flyingKnee: {
    handsBusy: true, name: 'Bật nhảy lên gối', dur: 0.6, impact: { hitstop: 5, shake: 24 },
    root: { dx: 60, t0: 0.12, t1: 0.7, ease: 'easeOutCubic', h: 140, a0: 0.12, a1: 0.82 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.48, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: -0.12, headTilt: -0.05, hFx: 70, hFy: -135, hBx: -90, hBy: 30, fFx: 110, fFy: -175, fBx: -30, fBy: -10 } },
      { t: 0.65, ease: 'linear', pose: { pelvisH: 248, lean: -0.1, hFx: 72, hFy: -130, hBx: -88, hBy: 32, fFx: 105, fFy: -170, fBx: -30, fBy: -10 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch', pelvisH: 180 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.6],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'jump' }, { t: 0.12, do: 'dust', k: 0.6 }, { t: 0.48, do: 'kick', at: 'knee', main: true }, { t: 0.82, do: 'land', k: 0.7 }],
  },

  /* ===== Tương tác bối cảnh ===== */
  hang: {
    handsBusy: true, name: 'Bám mép chướng ngại', dur: 1.8, hang: true, lockFacing: true,
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.1, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 0.28, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: 0.05, headTilt: -0.3, hFx: 40, hFy: -172, hBx: 26, hBy: -170, fFx: 30, fFy: -40, fBx: -20, fBy: -20, wAng: 1.5 } },
      { t: 0.55, ease: 'easeInOutCubic', pose: { pelvisH: 250, lean: -0.05, headTilt: -0.15, hFx: 34, hFy: -176, hBx: 22, hBy: -174, fFx: 50, fFy: -10, fBx: -40, fBy: 0, wAng: 1.55 } },
      { t: 0.82, ease: 'easeInOutCubic', pose: { pelvisH: 250, lean: 0.08, headTilt: -0.2, hFx: 40, hFy: -172, hBx: 26, hBy: -170, fFx: 10, fFy: 0, fBx: -10, fBy: 0, wAng: 1.5 } },
      { t: 0.92, ease: 'easeInCubic', pose: { pelvisH: 245, lean: 0.15, hFx: 60, hFy: -40, hBx: 30, hBy: -30, fFx: 40, fFy: -30, fBx: -30, fBy: -20, wAng: 0.8 } },
      { t: 1, ease: 'easeOutCubic', pose: { base: 'crouch' } },
    ],
    face: [[0, 'angry'], [0.3, 'grit'], [0.85, 'angry']], jets: [0.08, 0.28],
    cues: [{ t: 0.08, do: 'sfx', sfx: 'jump' }, { t: 0.08, do: 'dust', k: 0.6 }, { t: 0.28, do: 'sfx', sfx: 'catch' }, { t: 0.28, do: 'grab' }, { t: 0.995, do: 'land', k: 1 }],
    demo: { prop: 'tank', pos: { blue: 520, orange: 880 } },
  },

  /* ===== Phản ứng ===== */
  launch: {
    name: 'Bị đánh văng + nằm gục', dur: 1.0, impact: { hitstop: 6, shake: 30 }, lockFacing: true, endStance: 'down',
    root: { dx: -380, t0: 0, t1: 0.72, ease: 'easeOutCubic', h: 220, a0: 0, a1: 0.7 },
    keys: [
      { t: 0, pose: 'hit' },
      { t: 0.35, ease: 'easeOutCubic', pose: { pelvisH: 240, lean: -0.3, headTilt: -0.4, hFx: 90, hFy: -90, hBx: 50, hBy: -110, fFx: 70, fFy: -80, fBx: 30, fBy: -40, wAng: -1, rot: -2.5, piv: 80 } },
      { t: 0.68, ease: 'easeInOutCubic', pose: { base: 'lying', rot: -1.95, pelvisH: 70 } },
      { t: 0.8, ease: 'easeOutCubic', pose: 'lying' },
      { t: 1, pose: 'lying' },
    ],
    face: 'hurt', ghost: [0, 0.55],
    cues: [{ t: 0, do: 'hit', main: true }, { t: 0.7, do: 'fall' }],
    demo: { pos: { blue: 560, orange: 300 } },
  },
  getup: {
    handsBusy: true, name: 'Đứng dậy (chống tay)', dur: 0.85, startStance: 'stand', fromDown: true,
    keys: [
      { t: 0, pose: 'lying' },
      { t: 0.28, ease: 'easeInOutCubic', pose: { pelvisH: 60, lean: -0.5, headTilt: 0.2, hFx: -110, hFy: 150, hBx: -60, hBy: 160, fFx: 120, fFy: 0, fBx: 60, fBy: 0, rot: -0.6, piv: 0 } },
      { t: 0.52, ease: 'easeInOutCubic', pose: { pelvisH: 105, lean: 0.6, headTilt: 0.3, hFx: 70, hFy: 205, hBx: 40, hBy: 120, fFx: 70, fBx: -120, wAng: 2.0 } },
      { t: 0.78, ease: 'easeOutCubic', pose: { pelvisH: 175, lean: 0.38, headTilt: 0.15, hFx: 70, hFy: 110, hBx: -40, hBy: 80, fFx: 64, fBx: -60, wAng: 2.2 } },
      { t: 1, ease: 'easeOutBack', pose: 'idle' },
    ],
    face: [[0, 'hurt'], [0.55, 'angry']],
    cues: [{ t: 0.3, do: 'dust', k: 0.5 }, { t: 0.5, do: 'sfx', sfx: 'jump', k: 0.6 }],
  },


  /* ===== Hai bên cùng dùng ===== */
  clashLock: {
    handsBusy: true, name: 'Khoá vũ khí giằng co', dur: 1.5, impact: { hitstop: 4, shake: 18 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.1, ease: 'easeOutExpo', pose: 'lock' },
      { t: 0.9, ease: 'linear', pose: { base: 'lock', lean: 0.5, pelvisH: 195 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.1, 'shout']], tremble: [0.1, 0.9, 5], lockFx: [0.1, 0.9], slashing: [0.1, 0.9], jets: [0.1, 0.9],
    cues: [{ t: 0.1, do: 'lock', main: true }, { t: 0.9, do: 'clash', hs: 3, sh: 16 }],
    demo: { react: 'clashLock', at: 0 },
  },
  finisher: {
    handsBusy: true, name: 'Chiêu kết liễu', dur: 1.4, impact: { hitstop: 10, shake: 42 }, lockFacing: true,
    root: { dx: 260, t0: 0.55, t1: 0.68, ease: 'easeOutExpo' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.1, ease: 'easeOutCubic', pose: { pelvisH: 170, lean: 0.4, headTilt: 0.1, hFx: -80, hFy: 60, hBx: 40, hBy: 40, fFx: 70, fBx: -90, wAng: 2.8, aura: 1 } },
      { t: 0.52, ease: 'linear', pose: { pelvisH: 162, lean: 0.45, headTilt: 0.15, hFx: -85, hFy: 62, hBx: 42, hBy: 42, fFx: 72, fBx: -95, wAng: 2.85, aura: 1 } },
      { t: 0.62, ease: 'easeOutExpo', pose: { pelvisH: 185, lean: 0.55, headTilt: 0.1, hFx: 160, hFy: 40, hBx: -100, hBy: 20, fFx: 130, fBx: -140, wAng: 0.4, aura: 1 } },
      { t: 0.85, ease: 'linear', pose: { pelvisH: 188, lean: 0.52, headTilt: 0.1, hFx: 155, hFy: 45, hBx: -95, hBy: 25, fFx: 130, fBx: -140, wAng: 0.45, aura: 0.5 } },
      { t: 1, pose: 'idle' },
    ],
    face: 'shout', tremble: [0.1, 0.52, 3], jets: [0.1, 0.7], ghost: [0.55, 0.7], slashing: [0.55, 0.7],
    cues: [{ t: 0.08, do: 'sfx', sfx: 'charge' }, { t: 0.55, do: 'sfx', sfx: 'dash' }, { t: 0.62, do: 'nova', main: true }],
    demo: { react: 'launch', at: 0.62 },
  },
};

/* ---------------- Bộ chạy keyframe ---------------- */
function resolvePose(spec, I) {
  if (spec == null || spec === 'idle') return I;
  if (typeof spec === 'string') return { ...I, ...POSES[spec] };
  if (spec.base) return { ...I, ...POSES[spec.base], ...spec };
  return { ...I, ...spec };
}
function sampleKeys(keys, p, I) {
  let i = 0;
  while (i < keys.length - 2 && p >= keys[i + 1].t) i++;
  const A = keys[i], B = keys[i + 1];
  const pa = resolvePose(A.pose, I);
  if (!B) return pa;
  const u = clamp01((p - A.t) / ((B.t - A.t) || 1));
  return mixPose(pa, resolvePose(B.pose, I), (Ease[B.ease] || Ease.easeInOutCubic)(u));
}
const inWin = (p, w) => !!w && p >= w[0] && p <= w[1];
function faceAt(f, p) {
  if (!f) return null;
  if (typeof f === 'string') return f;
  let cur = f[0][1];
  for (const [t, v] of f) if (p >= t) cur = v;
  return cur;
}

/* chạy 1 frame của chiêu: cập nhật root motion, trả về pose đích + cờ hiệu ứng */
function runMove(a, w, m, p, I, upperOnly) {
  if (m.rev) p = 1 - p;                                           // phát ngược (trình duyệt kỹ thuật)
  const EV = m.ev || {};
  // Chậm ở giữa ô, bù thời gian ở hai đầu để giữ mốc hình kế tiếp.
  if(EV.retime)p+=.55*Math.sin(TAU*p)/TAU;
  if (!upperOnly) p = Force.time(w, m, p);
  const d = m.def, out = { face: faceAt(d.face, p) };
  if (d.mocap) return runMocap(a, w, m, p, I, out);
  if (d.hang && m.hangTop != null) {                             // nhảy lên → bám mép (đu nhẹ) → buông rơi xuống
    const REACH = 562, yH = Math.min(0, m.hangTop + REACH - a.ground);
    const up = Ease.easeOutCubic(seg(p, 0.08, 0.28)), dn = Ease.easeInQuad(seg(p, 0.85, 1));
    a.x = lerp(m.fx, m.tx, Ease.easeOutCubic(seg(p, 0.05, 0.28))) + Math.sin(seg(p, 0.28, 0.85) * TAU * 1.5) * 10 * (1 - dn);
    a.yOff = lerp(lerp(0, yH, up) + Math.sin(seg(p, 0.28, 0.85) * TAU * 1.5 + 1.2) * 6, 0, dn);
  } else if (!upperOnly && (d.root || m.snapOff) && !(a.phys && a.phys.air)) {   // đang bay do vật lý: gốc do vật lý lo
    const R = d.root || { dx: 0 }, q = seg(p, R.t0 ?? 0, R.t1 ?? 1);
    let e = (Ease[R.ease] || Ease.easeInOutCubic)(q);
    if (R.path) {
      const i=R.path.findIndex(([time],index)=>index>0 && time>=q);
      const [t0,x0]=R.path[i-1], [t1,x1]=R.path[i];
      e=lerp(x0,x1,Ease.easeInOutCubic(seg(q,t0,t1)));
    }
    a.x = lerp(m.fx, m.tx, e) + liveSnap(a, m, p) * Ease.easeInOutCubic(seg(p, 0, m.snapP || 0.5)); a.ground = lerp(m.fg, m.tg, e);
    if (R.h) { const qa = seg(p, R.a0 ?? R.t0 ?? 0, R.a1 ?? R.t1 ?? 1); a.yOff = -R.h * (EV.hScale || 1) * 4 * qa * (1 - qa); }   // hScale: chỉnh độ cao
    else a.yOff = 0;
    if (m.y0 && m.carry) a.yOff=lerp(m.y0,a.yOff,seg(p,0,.48));
    else if (m.y0) a.yOff += m.y0 * (1 - Ease.easeInQuad(seg(p, 0, 0.45)));      // đang bay thì rơi dần, không giật
  } else if (m.y0 && !upperOnly && !(a.phys && a.phys.air)) {
    a.yOff = m.y0 * (1 - Ease.easeInQuad(seg(p, 0, 0.4)));
  }
  const P = sampleKeys(d.keys, p, I);
  if (!upperOnly) Force.lead(w, m, p, I, P);
  if (d.ink) {
    sampleInk(a, w, m, p, P);
    out.raw = true;
  }
  if (EV.rotScale != null && P.rot) P.rot *= EV.rotScale;                  // rotScale: chỉnh vòng lộn
  if (d.tremble && inWin(p, d.tremble)) {                        // gồng sức: rung nhẹ, deterministic theo frame
    const k = d.tremble[2], f = w.frame;
    P.hFx += Math.sin(f * 2.1) * k; P.hFy += Math.sin(f * 2.9 + 1) * k;
    P.hBx += Math.sin(f * 2.5 + 2) * k; P.lean += Math.sin(f * 1.7) * k * 0.004;
  }
  if (typeof duelCommit === 'function') duelCommit(a, w, m, p, P);   // duel: toàn thân ra chiêu
  if (typeof duelReact === 'function') duelReact(a, w, m, p, P);     // duel: phản ứng trúng đòn phóng đại
  out.pose = P;
  if (inWin(p, d.jets)) a.jetting = true;
  if (inWin(p, d.slashing)) out.slashing = true;
  if (inWin(p, d.yaw)) out.yaw = Math.cos(TAU * (EV.yawTurns || d.yawTurns || 1) * Ease.easeInOutCubic(seg(p, d.yaw[0], d.yaw[1])));   // yawTurns: 1.5 = đá 540
  if (inWin(p, d.ghost) && w.step % 2 === 0) a.snapGhost();
  if (inWin(p, d.lockFx)) a.lockTick = true;
  if (d.lockFacing) out.lockFacing = true;
  if (d.turnAway) out.yaw=p>=1?1:Math.cos(Math.PI*Ease.easeInOutCubic(p));
  // cue: gom lại, chạy SAU solve để toạ độ vũ khí đúng frame này
  const cues = d.cues || [];
  while (m.ci < cues.length && cues[m.ci].t <= p + 1e-9) a.pendingCues.push([m, cues[m.ci++]]);
  return out;
}
function endMove(a, m) {
  const d = m.def;
  if (d.endStance) a.stance = d.endStance;
  if(d.turnAway)a.fTarget=-Math.sign(a.fTarget||1);
  const s = a.sp.rot, k = Math.round(s.x / TAU);                 // lộn 360° xong → đưa góc về 0, không quay ngược lại
  if (k) s.x -= k * TAU;
}

for (const k in MOVES) MOVES[k].key = k;

/* ================= MOCAP: phát lại chuyển động bắt từ video (js/motion/mocap.js) =================
   Event: { "action": "mocap", "src": "blue" | "orange", "from": 1.0, "to": 2.2,
            "travel": 0.5 (tỉ lệ quãng di chuyển), "hits": [0.42] (giây trong đoạn → nổ va chạm), "duration": kéo dãn = slow-mo } */
const hasMocap = () => typeof MOCAP !== 'undefined';
if (hasMocap()) for (const k in MOCAP.tracks) {                    // lấp frame trống bằng frame gần nhất
  const f = MOCAP.tracks[k].f; let last = f.find(r => r);
  for (let i = 0; i < f.length; i++) { if (f[i]) last = f[i]; else f[i] = last; }
}
function mocapRow(tr, x) {                                       // Catmull-Rom giữa các frame 24fps → mượt ở 60fps
  const n = tr.f.length, i = clamp(Math.floor(x), 0, n - 1), u = clamp(x - i, 0, 1);
  const g = j => tr.f[clamp(j, 0, n - 1)] || tr.f[i];
  const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2);
  const sameShot = j => tr.shot[clamp(j, 0, n - 1)] === tr.shot[i];
  const q0 = sameShot(i - 1) ? p0 : p1, q2 = sameShot(i + 1) ? p2 : p1, q3 = sameShot(i + 2) ? p3 : q2;
  const u2 = u * u, u3 = u2 * u;
  return p1.map((v, k) => 0.5 * (2 * v + (-q0[k] + q2[k]) * u + (2 * q0[k] - 5 * v + 4 * q2[k] - q3[k]) * u2 + (-q0[k] + 3 * v - 3 * q2[k] + q3[k]) * u3));
}
function mocapDef(ev) {
  const tr = MOCAP.tracks[ev.src];
  const fi = t => (t - (tr.t0 ?? MOCAP.t0)) * (tr.fps ?? MOCAP.fps);         // mỗi track có fps/t0 riêng (BVH: 30fps)
  const i0 = clamp(Math.round(fi(ev.from)), 0, tr.f.length - 1), i1 = clamp(Math.round(fi(ev.to)), 0, tr.f.length - 1);
  // vị trí X liên tục qua các lần cắt cảnh (cắt cảnh → nhảy toạ độ, bỏ phần nhảy)
  const X = []; let off = 0;
  for (let i = i0; i <= i1; i++) {
    const r = tr.f[i] || tr.f[i0];
    if (i > i0 && tr.shot[i] !== tr.shot[i - 1]) off += X[X.length - 1] - (r[12] + off);
    X.push(r[12] + off);
  }
  let fv0 = 1;
  for (let i = i0; i <= i1; i++) if (tr.facing[i]) { fv0 = tr.facing[i]; break; }
  return { key: 'mocap', name: `Mocap ${ev.src} ${ev.from}–${ev.to}s`, dur: ev.to - ev.from, lockFacing: true, keys: [], cues: [],
           mocap: { tr, i0, i1, X, fv0, from: ev.from, to: ev.to, travel: ev.travel ?? 0.5, hits: (ev.hits || []).slice().sort((a, b) => a - b),
                    loop: ev.loop && tr.meta && tr.meta.loop ? tr.meta.loop : null } };
}
function runMocap(a, w, m, p, I, out) {
  const M = m.def.mocap, tr = M.tr, fv = M.fv0;
  const meta = tr.meta, staged = !!(w.sc.cuts?.length && meta);
  const flight = staged && (meta.group==='acro' || meta.group==='kick') && meta.takeoff>0 && meta.land>meta.takeoff;
  if (flight) {
    // Giữ phần thu người, nhấn nhịp rời đất và cho dáng trên cao thêm thời gian.
    // Cùng một đồng hồ điều khiển cả khớp, dịch chuyển gốc và âm thanh.
    const dur=M.to-M.from, start=(meta.takeoff-M.from)/dur, end=(meta.land-M.from)/dur;
    if (start>0 && end<1 && end-start>.08) {
      const peak=meta.hit!=null ? (meta.hit-M.from)/dur : (start+end)/2;
      if (peak>start && peak<end) {
        const t=seg(p,start,peak);
        const u=seg(p,peak,end);
        p+=.32*((peak-start)*t*(1-t)-(end-peak)*u*(1-u));
      }
      if (!m.liftCue && p>=start) { w.sfx('jump',a,.45); m.liftCue=true; }
      if (!m.landCue && p>=end) { w.sfx('land',a,.48); m.landCue=true; }
    }
  }
  let x, r, Xrel;
  if (M.loop) {                                                   // lặp: chạy tốc độ gốc, nối vòng [a,b], cộng dồn quãng đi
    const [la, lb] = M.loop, L = lb - la, raw = M.i0 + p * m.dur * (tr.fps ?? MOCAP.fps);
    const k = raw > lb ? Math.floor((raw - la) / L) : 0;
    x = raw - k * L; r = mocapRow(tr, x);
    Xrel = r[12] + k * (tr.f[lb][12] - tr.f[la][12]) - tr.f[M.i0][12];
  } else {
    x = (M.from + p * (M.to - M.from) - (tr.t0 ?? MOCAP.t0)) * (tr.fps ?? MOCAP.fps);
    r = mocapRow(tr, x);
    // root: quãng di chuyển theo hướng mặt lúc bắt đầu (đổi sang hướng của nhân vật trong cảnh)
    const xi = clamp(x - M.i0, 0, M.X.length - 1), j = Math.floor(xi), uu = xi - j;
    Xrel = lerp(M.X[j], M.X[Math.min(j + 1, M.X.length - 1)], uu) - M.X[0];
  }
  if (m.dir == null) m.dir = Math.sign(a.fx) || 1;
  a.x = m.fx + Xrel * fv * m.dir * M.travel + liveSnap(a, m, p) * Ease.easeInOutCubic(seg(p, 0, m.snapP || 1));
  a.yOff = r[13];
  if (flight) {
    // Nâng cả người theo cung bay, giữ hông liên tục lúc hai chân vượt qua đầu.
    const q=seg(M.from+p*(M.to-M.from),meta.takeoff,meta.land);
    a.yOff-=310*((m.ev.hScale ?? 1)-1)*4*q*(1-q);
  }
  const P = { ...I };
  P.pelvisH = r[0]; P.lean = r[1] * fv; P.headTilt = r[2] * fv - 0.85 * P.lean;
  P.hFx = r[3] * fv; P.hFy = r[4]; P.hBx = r[5] * fv; P.hBy = r[6];
  P.fFx = r[7] * fv; P.fFy = r[8]; P.fBx = r[9] * fv; P.fBy = r[10];
  P.wAng = fv > 0 ? r[11] : Math.PI - r[11];
  P.rot = 0; P.piv = 70; P.aura = 0;
  if (typeof duelCommit === 'function') duelCommit(a, w, m, p, P);   // duel: toàn thân ra chiêu (cả clip mocap)
  out.pose = P; out.lockFacing = true;
  const tt = p * m.dur;
  out.raw = tt > 0.12 && tt < m.dur - 0.1;                      // đầu/cuối clip: lò xo thường → chuyển mềm sang/từ tư thế khác
  const bits = tr.bends[clamp(Math.round(x), 0, tr.bends.length - 1)];
  out.bends = [0, 1, 2, 3].map(k => ((bits >> k) & 1 ? 1 : -1) * fv);       // [khuỷu trước, khuỷu sau, gối trước, gối sau]
  out.face = 'angry';
  // va chạm theo mốc thời gian người dùng đánh dấu
  if (m.hi == null) m.hi = 0;
  const tc = p * (M.to - M.from);
  while (m.hi < M.hits.length && M.hits[m.hi] <= tc + 1e-9) { m.hi++; a.pendingCues.push([m, { do: 'strike', main: true }]); }
  // tiếng vung tự động khi vũ khí quét nhanh
  const H = a.hist, n = H.length;
  if (n >= 2 && H[n - 1].hx != null) {
    const t1 = { x: H[n - 1].hx + Math.cos(H[n - 1].a) * H[n - 1].len, y: H[n - 1].hy + Math.sin(H[n - 1].a) * H[n - 1].len };
    const t0 = { x: H[n - 2].hx + Math.cos(H[n - 2].a) * H[n - 2].len, y: H[n - 2].hy + Math.sin(H[n - 2].a) * H[n - 2].len };
    if (Math.hypot(t1.x - t0.x, t1.y - t0.y) > 55 && (m.lastSwoosh == null || w.step - m.lastSwoosh > 14)) { m.lastSwoosh = w.step; w.sfx('slash', a); }
  } else if (a.weapon === 'chakram') out.slashing = true;
  return out;
}

/* bảng phản ứng: vùng × lực (hệ thống va chạm tự chọn) */
const REACTIONS = {
  face:  { light: 'headSnap', medium: 'faceHitHeavy', heavy: 'airKnockback' },
  chest: { light: 'chestRecoil', medium: 'chestKnockback', heavy: 'airKnockback' },
  body:  { light: 'hitBody', medium: 'hitBody', heavy: 'stomachHeavy' },
  legs:  { light: 'legBuckle', medium: 'legBuckle', heavy: 'legSweep' },
  side:  { light: 'sideStagger', medium: 'sideStagger', heavy: 'chestKnockback' },
};
const IMPACT_PRESET = {
  light:  { hitstop: 2, shake: 7, size: 80, sparks: 12 },
  medium: { hitstop: 3, shake: 13, size: 110, sparks: 18 },
  heavy:  { hitstop: 4, shake: 22, size: 150, sparks: 28 },
};
const DEFENSE_LEAD = { block: 0.084, parry: 0.09, duck: 0.09, slip: 0.11, backstep: 0.15, jump: 0.26, highBlock: 0.077, lowBlock: 0.11 };
const PASS_MOVES = new Set(['grapple', 'throwDown', 'thrown', 'tackle', 'dive', 'roll', 'slideLow', 'clashLock', 'launch', 'launchUp',
  'flipKick', 'backflip', 'kipUp', 'airKnockback', 'fallSide', 'fallForward', 'struggleUp', 'getup']);   // mocap KHÔNG đi xuyên người

/* khoảng cách 2 người lúc BẮT ĐẦU chiêu để đòn chạm (DAODIEN §4/4b) — dùng cho tự canh tầm khi có "target" */
const MOVE_GAP = { uppercut: 255, flipSlash: 330, overhead: 290, thrust: 400, spinSlash: 330, flyingKick: 430, doublePunch: 300,
  jab: 220, cross: 240, hook: 200, elbow: 170, knee: 160, lowKick: 220, sideKick: 250, roundKick: 210, frontKick: 230,
  kickCombo: 230, sweep: 220, lungeStrike: 330, push: 150, flyingKnee: 200, flipKick: 230, diagThrust: 380, wideSwing: 280,
  tackle: 360, grapple: 140, uppercutPunch: 175 };
/* thời điểm RỜI ĐẤT (tỉ lệ) của đòn bay: canh tầm chỉ làm trước lúc này → không trôi người giữa không trung */
const AIR_TAKEOFF = { flyingKick: 0.15, flyingKnee: 0.12, flipKick: 0.15, flipSlash: 0.15, heroLanding: 0.05, dive: 0.1, uppercut: 0.3, overhead: 0.15, kickCombo: 0.55 };

/* ĐÁ BẰNG CHUYỂN ĐỘNG THẬT: chiêu đá của engine tự dùng clip CMU (đủ nhún, co gối, xoay hông lấy đà).
   Cắt quanh frame va chạm: [hit - pre, hit + post]. Tắt cho cả kịch bản: "realKicks": false; cho 1 event: "real": false. */
const REAL_KICKS = {
  roundKick: { src: 'cmu_kick_round_1', pre: 0.55, post: 0.4 },
  sideKick:  { src: 'cmu_kick_b',       pre: 0.5,  post: 0.4 },
  frontKick: { src: 'cmu_kick_front_1', pre: 0.5,  post: 0.4 },
  lowKick:   { src: 'cmu_kick',         pre: 0.45, post: 0.35 },
};
/* tầm đánh cập nhật liên tục tới frame va chạm (đối thủ đang di chuyển) */
function liveSnap(a, m, p) {
  const T = m.snapT; if (!T) return m.snapOff || 0;
  if (p <= (m.snapP || 0.5)) {
    const dir = m.snapDir || 1;
    const want = m.snapKind === 'mocap' ? (T.x - dir * 40) - (m.fx + m.snapReach * dir) : (T.x - dir * m.snapGap) - m.fx;
    const lim = m.snapMax ?? 420, w2 = clamp(want, -lim, lim);                          // giới hạn 9px/frame: canh tầm = bước chân, không trượt/dịch chuyển
    m.snapOff = m.snapOff == null ? w2 : m.snapOff + clamp(w2 - m.snapOff, -9, 9);
  }
  return m.snapOff;
}
