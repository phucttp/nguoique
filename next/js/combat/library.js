/* ================= combat/library.js — Phase 7: MỞ RỘNG THƯ VIỆN ĐÒN =================
   Đòn đánh nâng cao, nhào lộn, đỡ chéo tay, quăng nâng cao, quăng trên không, đạp tường bật lại.
   Mỗi đòn có đủ: LẤY ĐÀ (anticipation) → TĂNG TỐC → CHẠM (main cue) → THEO ĐÀ (follow-through) → THU THẾ (recovery).
   Lực văng KHÔNG khai báo: tự ra từ tốc độ chi + đà thân (physics.js) → đòn lấy đà dài / lao người văng mạnh hơn.
   Chi tấn công tự suy từ tư thế lúc chạm (spatial.js). Tầm vào đòn trong MOVE_GAP (timeline tự áp sát). */

const LIB_MOVES = {
  /* ---------- ĐẤM ---------- */
  spinBackfist: {                                              // xoay người 1 vòng, mu nắm đấm quất ngang
    handsBusy: true, name: 'Đấm xoay mu tay', dur: 0.55, impact: { hitstop: 3, shake: 14 }, yaw: [0.12, 0.56],
    root: { dx: 70, t0: 0.1, t1: 0.55, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { pelvisH: 200, lean: 0.15, headTilt: 0.1, hFx: 30, hFy: 20, hBx: 50, hBy: 30, fFx: 70, fBx: -110 } },
      { t: 0.4, ease: 'easeInCubic', pose: { pelvisH: 205, lean: 0.05, hFx: -40, hFy: 10, hBx: 40, hBy: 40, fFx: 90, fBx: -100 } },
      { t: 0.56, ease: 'easeOutExpo', pose: { pelvisH: 212, lean: -0.1, headTilt: -0.05, hFx: 190, hFy: -25, hBx: 20, hBy: 50, fFx: 110, fBx: -110 } },
      { t: 0.72, ease: 'linear', pose: { pelvisH: 210, lean: -0.05, hFx: 175, hFy: -10, hBx: 25, hBy: 50, fFx: 105, fBx: -110 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.4, 'shout']], ghost: [0.15, 0.6],
    cues: [{ t: 0.3, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.56, do: 'punch', hand: 'F', main: true }],
  },
  supermanPunch: {                                             // co chân sau, bật nhảy lao người, tay sau đấm thẳng
    handsBusy: true, name: 'Superman punch', dur: 0.6, impact: { hitstop: 4, shake: 18 },
    root: { dx: 190, t0: 0.15, t1: 0.6, ease: 'easeInOutCubic', h: 70, a0: 0.18, a1: 0.7 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.18, ease: 'easeOutCubic', pose: { pelvisH: 190, lean: 0.15, headTilt: 0.1, hFx: 40, hFy: 30, hBx: -30, hBy: 50, fFx: 90, fBx: -40, fBy: -90 } },
      { t: 0.46, ease: 'easeOutExpo', pose: { pelvisH: 225, lean: 0.55, headTilt: 0.15, hFx: -40, hFy: 70, hBx: 215, hBy: -15, fFx: 60, fFy: -20, fBx: -190, fBy: -60 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 222, lean: 0.5, hFx: -30, hFy: 70, hBx: 205, hBy: -10, fFx: 60, fFy: -10, fBx: -180, fBy: -50 } },
      { t: 0.8, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.2, 'shout']], ghost: [0.2, 0.65],
    cues: [{ t: 0.18, do: 'sfx', sfx: 'jump', k: 0.6 }, { t: 0.46, do: 'punch', hand: 'B', main: true }, { t: 0.78, do: 'land', k: 0.6 }],
  },
  hammerFist: {                                                // vung nắm đấm lên cao, nện thẳng xuống
    handsBusy: true, name: 'Đấm búa', dur: 0.5, impact: { hitstop: 4, shake: 16 },
    root: { dx: 40, t0: 0.2, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: -0.25, headTilt: -0.2, hFx: 40, hFy: -190, hBx: 10, hBy: 40, fFx: 95, fBx: -100 } },
      { t: 0.5, ease: 'easeInExpo', pose: { pelvisH: 185, lean: 0.5, headTilt: 0.2, hFx: 165, hFy: 70, hBx: 20, hBy: 60, fFx: 110, fBx: -110 } },
      { t: 0.68, ease: 'linear', pose: { pelvisH: 182, lean: 0.5, hFx: 160, hFy: 90, hBx: 25, hBy: 65, fFx: 110, fBx: -110 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']],
    cues: [{ t: 0.32, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.5, do: 'punch', hand: 'F', main: true }],
  },
  chargedPunch: {                                              // gồng tụ lực (rung, hào quang) → bùng nổ lao tới đấm
    handsBusy: true, name: 'Đấm tụ lực', dur: 0.95, impact: { hitstop: 7, shake: 30 }, tremble: [0.1, 0.6, 5],
    root: { dx: 200, t0: 0.58, t1: 0.8, ease: 'easeOutQuad' },   // bùng nổ nhưng liền mạch (expo: frame đầu nhảy ~87px = như dịch chuyển)
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 180, lean: -0.15, headTilt: 0.1, hFx: 60, hFy: 0, hBx: -70, hBy: 40, fFx: 110, fBx: -130, aura: 1 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 176, lean: -0.2, headTilt: 0.1, hFx: 65, hFy: 5, hBx: -80, hBy: 35, fFx: 115, fBx: -135, aura: 1 } },
      { t: 0.72, ease: 'easeOutExpo', pose: { pelvisH: 205, lean: 0.45, headTilt: 0.1, hFx: -30, hFy: 60, hBx: 220, hBy: -10, fFx: 150, fBx: -150, aura: 0.6 } },
      { t: 0.85, ease: 'linear', pose: { pelvisH: 205, lean: 0.4, hFx: -25, hFy: 60, hBx: 210, hBy: -5, fFx: 150, fBx: -150, aura: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'grit'], [0.62, 'shout']], ghost: [0.62, 0.8], jets: [0.6, 0.78],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'dash', k: 0.3 }, { t: 0.62, do: 'sfx', sfx: 'dash' }, { t: 0.72, do: 'punch', hand: 'B', main: true }],
  },

  /* ---------- ĐÁ ---------- */
  pushKick: {                                                  // đá đẩy (teep): co gối, đạp lòng bàn chân vào bụng
    handsBusy: true, name: 'Đá đẩy (teep)', dur: 0.5, impact: { hitstop: 3, shake: 14 },
    root: { dx: 30, t0: 0.15, t1: 0.45, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.22, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: -0.1, headTilt: 0, hFx: 60, hFy: 10, hBx: 30, hBy: 30, fFx: 70, fFy: -240, fBx: -80, fBy: 0 } },
      { t: 0.4, ease: 'easeOutExpo', pose: { pelvisH: 215, lean: -0.35, headTilt: -0.1, hFx: 40, hFy: 20, hBx: -10, hBy: 40, fFx: 220, fFy: -270, fBx: -60, fBy: 0 } },
      { t: 0.58, ease: 'linear', pose: { pelvisH: 212, lean: -0.3, hFx: 45, hFy: 20, hBx: -5, hBy: 40, fFx: 205, fFy: -255, fBx: -60, fBy: 0 } },
      { t: 0.78, ease: 'easeInOutCubic', pose: { pelvisH: 205, lean: 0, hFx: 60, hFy: 10, hBx: 30, hBy: 30, fFx: 90, fFy: -80, fBx: -90, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.25, 'shout']],
    cues: [{ t: 0.25, do: 'sfx', sfx: 'slash', k: 0.5 }, { t: 0.4, do: 'kick', main: true }],
  },
  axeKick: {                                                   // đá bổ: vung chân thẳng lên quá đầu, bổ xuống
    handsBusy: true, name: 'Đá bổ (axe kick)', dur: 0.66, impact: { hitstop: 5, shake: 22 },
    root: { dx: 50, t0: 0.15, t1: 0.55, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutCubic', pose: { pelvisH: 205, lean: 0.05, hFx: 50, hFy: 20, hBx: 20, hBy: 40, fFx: 60, fFy: -120, fBx: -90, fBy: 0 } },
      { t: 0.4, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: -0.3, headTilt: -0.15, hFx: -30, hFy: 30, hBx: -60, hBy: 40, fFx: 35, fFy: -430, fBx: -70, fBy: 0 } },
      { t: 0.53, ease: 'easeInExpo', pose: { pelvisH: 220, lean: 0.15, headTilt: 0.15, hFx: 30, hFy: 50, hBx: -40, hBy: 50, fFx: 175, fFy: -360, fBx: -80, fBy: 0 } },
      { t: 0.68, ease: 'easeOutCubic', pose: { pelvisH: 195, lean: 0.35, hFx: 50, hFy: 40, hBx: 0, hBy: 50, fFx: 160, fFy: -20, fBx: -110, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.38, 'shout']], ghost: [0.35, 0.6],
    cues: [{ t: 0.38, do: 'sfx', sfx: 'slash', k: 0.6 }, { t: 0.53, do: 'kick', main: true }],
  },
  spinHeelKick: {                                              // xoay người 1 vòng, gót chân quét ngang đầu
    handsBusy: true, name: 'Đá xoay gót', dur: 0.66, impact: { hitstop: 5, shake: 22 }, yaw: [0.1, 0.6],
    root: { dx: 80, t0: 0.08, t1: 0.6, ease: 'easeInOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { pelvisH: 198, lean: 0.2, headTilt: 0.1, hFx: 40, hFy: 30, hBx: 30, hBy: 40, fFx: 90, fBx: -110 } },
      { t: 0.42, ease: 'easeInCubic', pose: { pelvisH: 215, lean: -0.15, hFx: -20, hFy: 40, hBx: -40, hBy: 40, fFx: 110, fFy: -200, fBx: -80, fBy: 0 } },   // co gối ra trước (không dựng chân thẳng lên trời)
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 222, lean: -0.45, headTilt: 0.1, hFx: -80, hFy: 40, hBx: -110, hBy: 0, fFx: 250, fFy: -330, fBx: -30, fBy: 0 } },
      { t: 0.74, ease: 'linear', pose: { pelvisH: 218, lean: -0.4, hFx: -70, hFy: 40, hBx: -100, hBy: 10, fFx: 225, fFy: -290, fBx: -30, fBy: 0 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.4, 'shout']], ghost: [0.15, 0.7],
    cues: [{ t: 0.35, do: 'sfx', sfx: 'slash', k: 0.7 }, { t: 0.6, do: 'kick', main: true }],
  },
  tornadoKick: {                                               // bước đà, bật nhảy xoay 1 vòng trên không, đá ở đỉnh
    handsBusy: true, name: 'Tornado kick', dur: 0.85, impact: { hitstop: 5, shake: 24 }, yaw: [0.18, 0.6],
    root: { dx: 200, t0: 0.12, t1: 0.82, ease: 'easeInOutCubic', h: 150, a0: 0.2, a1: 0.86 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.18, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -40, hFy: 70, hBx: 40, hBy: 60 } },
      { t: 0.38, ease: 'easeOutCubic', pose: { base: 'tuck', hFx: 40, hFy: -80, hBx: -30, hBy: -60 } },
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 245, lean: -0.5, headTilt: 0.15, hFx: -90, hFy: 20, hBx: -120, hBy: -10, fFx: 255, fFy: -210, fBx: -20, fBy: -80 } },
      { t: 0.74, ease: 'easeInOutCubic', pose: { base: 'tuck' } },
      { t: 0.88, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.2, 0.85], jets: [0.2, 0.7],
    cues: [{ t: 0.2, do: 'sfx', sfx: 'jump' }, { t: 0.45, do: 'sfx', sfx: 'slash' }, { t: 0.6, do: 'kick', main: true }, { t: 0.86, do: 'land', k: 0.8 }],
  },
  kick540: {                                                   // bật nhảy xoay 1.5 vòng: đá ở vòng thứ nhất (vừa quay lại mặt đối thủ), đáp xuống rồi xoay lại
    handsBusy: true, name: 'Đá xoay 540', dur: 0.95, impact: { hitstop: 6, shake: 26 }, yaw: [0.15, 0.8], yawTurns: 1.5,
    root: { dx: 210, t0: 0.12, t1: 0.85, ease: 'easeInOutCubic', h: 190, a0: 0.16, a1: 0.88 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -40, hFy: 70, hBx: 40, hBy: 60 } },
      { t: 0.36, ease: 'easeOutCubic', pose: { base: 'tuck', hFx: 40, hFy: -90, hBx: -30, hBy: -70 } },
      { t: 0.53, ease: 'easeOutExpo', pose: { pelvisH: 248, lean: -0.55, headTilt: 0.15, hFx: -100, hFy: 20, hBx: -130, hBy: -10, fFx: 260, fFy: -230, fBx: -20, fBy: -90 } },
      { t: 0.68, ease: 'easeInOutCubic', pose: { base: 'tuck' } },
      { t: 0.9, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.9], jets: [0.16, 0.75],
    cues: [{ t: 0.17, do: 'sfx', sfx: 'jump' }, { t: 0.4, do: 'sfx', sfx: 'slash' }, { t: 0.53, do: 'kick', main: true }, { t: 0.88, do: 'land', k: 0.9 }],
  },
  dropkick: {                                                  // bật nhảy, 2 chân đạp thẳng, rơi nằm (phải kipUp)
    handsBusy: true, name: 'Dropkick', dur: 0.9, impact: { hitstop: 5, shake: 24 }, endStance: 'down', lockFacing: true,
    root: { dx: 230, t0: 0.1, t1: 0.6, ease: 'easeOutCubic', h: 120, a0: 0.1, a1: 0.7 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -50, hFy: 60, hBx: -80, hBy: 50 } },
      { t: 0.42, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: -1.15, headTilt: 0.3, hFx: -60, hFy: 30, hBx: -90, hBy: 10, fFx: 235, fFy: -200, fBx: 220, fBy: -170 } },
      { t: 0.6, ease: 'linear', pose: { pelvisH: 190, lean: -1.2, headTilt: 0.3, hFx: -60, hFy: 40, hBx: -90, hBy: 20, fFx: 215, fFy: -185, fBx: 200, fBy: -155 } },
      { t: 0.75, ease: 'easeInCubic', pose: { base: 'lying', rot: -1.9, pelvisH: 60 } },
      { t: 0.85, ease: 'easeOutCubic', pose: 'lying' },
      { t: 1, pose: 'lying' },
    ],
    face: [[0, 'angry'], [0.2, 'shout'], [0.75, 'grit']], ghost: [0.15, 0.7],
    cues: [{ t: 0.12, do: 'sfx', sfx: 'jump' }, { t: 0.42, do: 'kick', main: true }, { t: 0.75, do: 'fall' }],
  },
  meteorKick: {                                                // đá chúc từ trên cao xuống (mặt đất: bật cao rồi bổ xuống; trên không: chỉ tư thế)
    handsBusy: true, name: 'Đá chúc (meteor)', dur: 0.8, impact: { hitstop: 6, shake: 28 },
    root: { dx: 250, t0: 0.05, t1: 0.85, ease: 'easeInOutCubic', h: 240, a0: 0.05, a1: 0.9 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.08, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 0.4, ease: 'easeOutCubic', pose: { base: 'tuck', rot: 0.4, piv: 80 } },
      { t: 0.7, ease: 'easeInExpo', pose: { pelvisH: 235, lean: -0.55, headTilt: 0.25, hFx: -60, hFy: -80, hBx: -100, hBy: -40, fFx: 215, fFy: -180, fBx: -30, fBy: -90, rot: 0.4, piv: 80 } },
      { t: 0.88, ease: 'easeOutCubic', pose: { base: 'crouch', rot: 0, piv: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.4, 'shout']], ghost: [0.1, 0.85], jets: [0.05, 0.7],
    cues: [{ t: 0.06, do: 'sfx', sfx: 'jump' }, { t: 0.55, do: 'sfx', sfx: 'dash' }, { t: 0.7, do: 'kick', main: true }, { t: 0.9, do: 'land', k: 1 }],
  },

  /* ---------- ĐÁ XOAY / BAY KIỂU KIẾM HIỆP (học từ Video/mau3.mp4) ---------- */
  whirlwindKick: {                                             // TOÀN PHONG CƯỚC: bật nhảy xoay 2.5 vòng, chân duỗi ngang quét như cánh quạt, đá ở vòng cuối
    handsBusy: true, name: 'Toàn phong cước', dur: 1.0, impact: { hitstop: 6, shake: 26 }, yaw: [0.15, 0.82], yawTurns: 2.5,
    root: { dx: 300, t0: 0.12, t1: 0.85, ease: 'easeInOutCubic', h: 170, a0: 0.15, a1: 0.88 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.14, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -60, hFy: 60, hBx: 60, hBy: 50 } },
      { t: 0.3, ease: 'easeOutCubic', pose: { base: 'tuck', hFx: 60, hFy: -70, hBx: -60, hBy: -60 } },
      { t: 0.45, ease: 'easeOutCubic', pose: { pelvisH: 240, lean: -0.35, headTilt: 0.1, hFx: -70, hFy: -10, hBx: -110, hBy: 0, fFx: 230, fFy: -225, fBx: -30, fBy: -120 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 240, lean: -0.4, headTilt: 0.12, hFx: -80, hFy: -20, hBx: -120, hBy: -10, fFx: 240, fFy: -230, fBx: -40, fBy: -110 } },
      { t: 0.72, ease: 'easeOutExpo', pose: { pelvisH: 245, lean: -0.5, headTilt: 0.15, hFx: -90, hFy: 20, hBx: -130, hBy: -10, fFx: 265, fFy: -240, fBx: -20, fBy: -90 } },
      { t: 0.88, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.88], jets: [0.15, 0.75],
    cues: [{ t: 0.14, do: 'sfx', sfx: 'jump' }, { t: 0.4, do: 'sfx', sfx: 'slash' }, { t: 0.55, do: 'sfx', sfx: 'slash', k: 0.7 }, { t: 0.72, do: 'kick', main: true }, { t: 0.88, do: 'land', k: 0.9 }],
  },
  butterflyKick: {                                             // ĐÁ BƯỚM: cúi vung tay lấy đà, thân NẰM NGANG giữa không xoay 1 vòng, 2 chân xé kéo
    handsBusy: true, name: 'Đá bướm', dur: 0.9, impact: { hitstop: 5, shake: 22 }, yaw: [0.25, 0.7], yawTurns: 1,
    root: { dx: 220, t0: 0.1, t1: 0.84, ease: 'easeInOutCubic', h: 190, a0: 0.22, a1: 0.86 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.2, ease: 'easeOutCubic', pose: { pelvisH: 170, lean: 0.9, headTilt: 0.3, hFx: -60, hFy: 120, hBx: -90, hBy: 100, fFx: 80, fBx: -120 } },
      { t: 0.42, ease: 'easeOutCubic', pose: { pelvisH: 240, lean: 0.1, rot: 1.3, piv: 40, hFx: -80, hFy: -20, hBx: 80, hBy: 0, fFx: 150, fFy: -60, fBx: -170, fBy: -140 } },
      { t: 0.6, ease: 'easeOutExpo', pose: { pelvisH: 240, lean: 0.1, rot: 1.45, piv: 40, hFx: -90, hFy: -10, hBx: 90, hBy: 10, fFx: 215, fFy: -120, fBx: -160, fBy: -40 } },
      { t: 0.8, ease: 'easeInOutCubic', pose: { base: 'crouch', rot: 0, piv: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.35, 'shout']], ghost: [0.2, 0.85],
    cues: [{ t: 0.2, do: 'sfx', sfx: 'jump' }, { t: 0.45, do: 'sfx', sfx: 'slash' }, { t: 0.6, do: 'kick', main: true }, { t: 0.82, do: 'land', k: 0.8 }],
  },
  spinSweep: {                                                 // TẢO ĐỊA: hạ sát đất, tay chống, chân sau quét 1 vòng tròn sát sàn
    handsBusy: true, name: 'Tảo địa (quét xoay)', dur: 0.75, impact: { hitstop: 4, shake: 18 }, yaw: [0.15, 0.62], yawTurns: 1,
    root: { dx: 60, t0: 0.05, t1: 0.5, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { pelvisH: 95, lean: 0.6, headTilt: 0.3, hFx: 60, hFy: 210, hBx: -40, hBy: 215, fFx: 60, fFy: 0, fBx: -90, fBy: 0 } },
      { t: 0.45, ease: 'easeOutExpo', pose: { pelvisH: 90, lean: 0.5, headTilt: 0.3, hFx: 40, hFy: 215, hBx: -60, hBy: 215, fFx: 250, fFy: -15, fBx: -40, fBy: 0 } },
      { t: 0.68, ease: 'linear', pose: { pelvisH: 92, lean: 0.5, headTilt: 0.3, hFx: 40, hFy: 212, hBx: -60, hBy: 212, fFx: 230, fFy: -10, fBx: -40, fBy: 0 } },
      { t: 0.88, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.3, 'shout']], ghost: [0.15, 0.7],
    cues: [{ t: 0.12, do: 'dust', k: 0.6 }, { t: 0.35, do: 'sfx', sfx: 'slash' }, { t: 0.45, do: 'kick', main: true }, { t: 0.5, do: 'dust', k: 0.8 }],
  },
  risingFlipKick: {                                            // ĐÁ LỘN NGƯỢC: bật lộn ra sau, chân HẤT THẲNG LÊN TRỜI (hất đối thủ lên), đáp lại bằng chân
    handsBusy: true, name: 'Đá lộn ngược', dur: 0.85, lockFacing: true, impact: { hitstop: 5, shake: 22 },
    root: { dx: -40, t0: 0.15, t1: 0.85, ease: 'easeInOutCubic', h: 150, a0: 0.18, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { base: 'crouch', lean: 0.3 } },
      { t: 0.35, ease: 'easeOutCubic', pose: { pelvisH: 240, lean: -0.4, rot: -1.2, piv: 80, hFx: -40, hFy: -150, hBx: -80, hBy: -140, fFx: 120, fFy: -200, fBx: 0, fBy: -60 } },
      { t: 0.48, ease: 'easeOutExpo', pose: { pelvisH: 240, lean: -0.3, rot: -2.4, piv: 80, hFx: -40, hFy: -160, hBx: -90, hBy: -150, fFx: 60, fFy: -280, fBx: -40, fBy: -100 } },
      { t: 0.7, ease: 'easeInOutCubic', pose: { base: 'tuck', rot: -4.6, piv: 80 } },
      { t: 0.88, ease: 'easeOutCubic', pose: { base: 'crouch', rot: -6.283, piv: 80 } },
      { t: 1, pose: { rot: -6.283 } },
    ],
    face: [[0, 'angry'], [0.3, 'shout'], [0.85, 'angry']], ghost: [0.15, 0.8],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'jump' }, { t: 0.4, do: 'sfx', sfx: 'slash' }, { t: 0.48, do: 'kick', main: true }, { t: 0.86, do: 'land', k: 0.8 }],
  },
  splitKick: {                                                 // ĐÁ CHẺ ĐÔI: bật cao, 2 chân xoạc ngang giữa không (trước + sau) — đá ở đỉnh
    handsBusy: true, name: 'Đá chẻ đôi', dur: 0.8, impact: { hitstop: 5, shake: 22 },
    root: { dx: 140, t0: 0.12, t1: 0.82, ease: 'easeInOutCubic', h: 230, a0: 0.15, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.15, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 0.35, ease: 'easeOutCubic', pose: { base: 'tuck' } },
      { t: 0.55, ease: 'easeOutExpo', pose: { pelvisH: 250, lean: 0, headTilt: -0.1, hFx: 30, hFy: -150, hBx: -30, hBy: -150, fFx: 230, fFy: -150, fBx: -230, fBy: -150 } },
      { t: 0.68, ease: 'linear', pose: { pelvisH: 250, lean: 0, headTilt: -0.1, hFx: 40, hFy: -140, hBx: -40, hBy: -140, fFx: 225, fFy: -145, fBx: -225, fBy: -145 } },
      { t: 0.85, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.35, 'shout']], ghost: [0.15, 0.8],
    cues: [{ t: 0.15, do: 'sfx', sfx: 'jump' }, { t: 0.45, do: 'sfx', sfx: 'slash' }, { t: 0.55, do: 'kick', main: true }, { t: 0.85, do: 'land', k: 0.8 }],
  },
  divingKick: {                                                // PHI CƯỚC CHÚC: phóng cao, thân duỗi thẳng thành 1 đường chéo, chân lao xuống đối thủ
    handsBusy: true, name: 'Phi cước chúc', dur: 0.85, impact: { hitstop: 6, shake: 26 },
    root: { dx: 360, t0: 0.1, t1: 0.85, ease: 'easeInOutCubic', h: 260, a0: 0.08, a1: 0.86 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.1, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 0.35, ease: 'easeOutCubic', pose: { base: 'tuck', rot: -0.3, piv: 80 } },
      { t: 0.6, ease: 'easeInExpo', pose: { pelvisH: 230, lean: 0.2, rot: 0.7, piv: 60, hFx: -80, hFy: -40, hBx: -110, hBy: -20, fFx: 240, fFy: 60, fBx: -60, fBy: -40 } },
      { t: 0.86, ease: 'easeOutCubic', pose: { base: 'crouch', rot: 0, piv: 0 } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'angry'], [0.35, 'shout']], ghost: [0.1, 0.86], jets: [0.1, 0.7],
    cues: [{ t: 0.08, do: 'sfx', sfx: 'jump' }, { t: 0.45, do: 'sfx', sfx: 'dash' }, { t: 0.6, do: 'kick', main: true }, { t: 0.88, do: 'land', k: 1 }],
  },

  /* ---------- ĐỠ ---------- */
  crossBlock: {                                                // 2 cẳng tay bắt chéo che mặt + ngực
    handsBusy: true, name: 'Đỡ chéo tay', layer: 'upper', dur: 0.4, impact: { hitstop: 3, shake: 12 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.25, ease: 'easeOutExpo', pose: { pelvisH: 200, lean: 0.1, headTilt: 0.2, hFx: 95, hFy: -70, hBx: 90, hBy: -40, fFx: 90, fBx: -110 } },
      { t: 0.8, ease: 'linear', pose: { pelvisH: 198, lean: 0.12, headTilt: 0.2, hFx: 92, hFy: -68, hBx: 88, hBy: -38, fFx: 90, fBx: -110 } },
      { t: 1, ease: 'easeInOutCubic', pose: 'idle' },
    ],
    face: 'grit', cues: [],
  },

  /* ---------- NHÀO LỘN ---------- */
  frontFlip: {
    handsBusy: true, name: 'Lộn trước', dur: 0.8, lockFacing: true,
    root: { dx: 210, t0: 0.12, t1: 0.85, ease: 'linear', h: 230, a0: 0.12, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: -40, hFy: 90 } },
      { t: 0.35, ease: 'easeOutCubic', pose: { base: 'tuck', rot: 1.8, hFx: 60, hFy: -60, hBx: 40, hBy: -70 } },
      { t: 0.62, ease: 'linear', pose: { base: 'tuck', rot: 4.8 } },
      { t: 0.85, ease: 'easeOutCubic', pose: { base: 'crouch', rot: TAU, piv: 80 } },
      { t: 1, pose: { rot: TAU } },
    ],
    face: 'grit', ghost: [0.15, 0.8],
    cues: [{ t: 0.12, do: 'sfx', sfx: 'jump' }, { t: 0.13, do: 'dust', k: 0.6 }, { t: 0.85, do: 'land', k: 0.8 }],
  },
  aerialFlip: {                                                // nhào lộn trên không (aerial): duỗi người lộn ngang, tay không chạm đất
    handsBusy: true, name: 'Nhào lộn (aerial)', dur: 0.8, lockFacing: true,
    root: { dx: 190, t0: 0.1, t1: 0.85, ease: 'linear', h: 170, a0: 0.12, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { base: 'crouch', hFx: 60, hFy: 40 } },
      { t: 0.4, ease: 'easeOutCubic', pose: { pelvisH: 240, lean: 0.1, hFx: 110, hFy: -140, hBx: 80, hBy: -150, fFx: 150, fFy: -40, fBx: -150, fBy: -40, rot: 2.2, piv: 60 } },
      { t: 0.62, ease: 'linear', pose: { pelvisH: 240, lean: 0.1, hFx: 110, hFy: -140, hBx: 80, hBy: -150, fFx: 150, fFy: -40, fBx: -150, fBy: -40, rot: 4.7, piv: 60 } },
      { t: 0.86, ease: 'easeOutCubic', pose: { base: 'crouch', rot: TAU, piv: 60 } },
      { t: 1, pose: { rot: TAU } },
    ],
    face: 'grit', ghost: [0.12, 0.85],
    cues: [{ t: 0.1, do: 'sfx', sfx: 'jump' }, { t: 0.86, do: 'land', k: 0.7 }],
  },
  flipOver: {                                                  // lộn người qua đầu đối thủ (gốc do vật lý — nhịp crossOver)
    handsBusy: false, name: 'Lộn qua đầu', dur: 0.8, lockFacing: true,
    keys: [
      { t: 0, pose: { base: 'crouch' } },
      { t: 0.18, ease: 'easeOutCubic', pose: { base: 'tuck', rot: -1.2, hFx: 70, hFy: 40, hBx: 40, hBy: 60 } },
      { t: 0.75, ease: 'linear', pose: { base: 'tuck', rot: -5.6, hFx: 70, hFy: 40, hBx: 40, hBy: 60 } },
      { t: 1, ease: 'easeOutCubic', pose: { base: 'crouch', rot: -6.283 } },
    ],
    face: 'grit', ghost: [0.1, 0.8], cues: [{ t: 0.02, do: 'sfx', sfx: 'dash', k: 0.6 }],
  },
  slideIn: {                                                   // lướt sát sàn vào tầm (đổi nhịp, chui dưới đòn)
    handsBusy: false, name: 'Lướt sát sàn', dur: 0.38, lockFacing: true,
    root: { dx: 250, t0: 0.04, t1: 0.75, ease: 'easeOutCubic' },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { pelvisH: 120, lean: 0.75, headTilt: -0.4, hFx: 90, hFy: 40, hBx: -60, hBy: 60, fFx: 170, fFy: 0, fBx: -150, fBy: 0 } },
      { t: 0.7, pose: { pelvisH: 125, lean: 0.7, headTilt: -0.4, hFx: 95, hFy: 30, hBx: -60, hBy: 60, fFx: 165, fFy: 0, fBx: -140, fBy: 0 } },
      { t: 1, ease: 'easeOutCubic', pose: 'idle' },
    ],
    face: 'grit', ghost: [0.05, 0.75], cues: [{ t: 0.04, do: 'sfx', sfx: 'dash', k: 0.7 }, { t: 0.1, do: 'dust' }, { t: 0.4, do: 'dust' }],
  },
  backLeap: {                                                  // bật nhảy lùi xa (né / giãn khoảng cách)
    handsBusy: false, name: 'Bật nhảy lùi', dur: 0.6, lockFacing: true,
    root: { dx: -240, t0: 0.12, t1: 0.82, ease: 'easeOutCubic', h: 120, a0: 0.12, a1: 0.85 },
    keys: [
      { t: 0, pose: 'idle' },
      { t: 0.12, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 0.45, ease: 'easeOutCubic', pose: { base: 'tuck', lean: -0.2, hFx: 80, hFy: -40, hBx: 40, hBy: -20 } },
      { t: 0.85, ease: 'easeOutCubic', pose: 'crouch' },
      { t: 1, pose: 'idle' },
    ],
    face: 'angry', ghost: [0.15, 0.8],
    cues: [{ t: 0.12, do: 'sfx', sfx: 'jump' }, { t: 0.82, do: 'land', k: 0.6 }],
  },
  getUpFront: {                                               // đứng dậy từ NẰM SẤP: chống tay đẩy thân lên → co gối quỳ → đứng (kipUp chỉ dùng khi nằm ngửa)
    handsBusy: true, name: 'Chống tay đứng dậy (từ nằm sấp)', dur: 0.85, startStance: 'stand', lockFacing: true,
    root: { dx: -30, t0: 0.1, t1: 0.7, ease: 'easeInOutCubic', h: 55, a0: 0.2, a1: 0.8 },   // nhấc gốc lúc chuyển sang quỳ: chân không lún đất
    keys: [
      { t: 0, pose: 'lieFront' },
      { t: 0.3, ease: 'easeInOutCubic', pose: { pelvisH: 35, piv: 0, rot: 1.45, lean: -0.9, headTilt: -0.3, hFx: 140, hFy: 40, hBx: 110, hBy: 60, fFx: -15, fFy: 222, fBx: -30, fBy: 215 } },   // chống đẩy: thân nhổm lên, chân vẫn sát đất
      { t: 0.5, ease: 'easeInOutCubic', pose: { pelvisH: 70, piv: 0, rot: 0.55, lean: 0.2, headTilt: -0.1, hFx: 110, hFy: 120, hBx: 80, hBy: 130, fFx: 70, fFy: 40, fBx: -110, fBy: 20 } },      // co gối kéo người về
      { t: 0.66, ease: 'easeInOutCubic', pose: { pelvisH: 100, piv: 0, rot: 0, lean: 0.45, headTilt: 0.1, hFx: 90, hFy: 110, hBx: 60, hBy: 120, fFx: 75, fFy: 0, fBx: -120, fBy: 0 } },
      { t: 0.82, ease: 'easeOutCubic', pose: { base: 'crouch' } },
      { t: 1, pose: 'idle' },
    ],
    face: [[0, 'hurt'], [0.5, 'grit'], [0.85, 'angry']], cues: [{ t: 0.1, do: 'dust', k: 0.4 }, { t: 0.6, do: 'sfx', sfx: 'punch', k: 0.3 }],
  },
  wallCling: {                                                 // bám/đạp tường (do vật lý điều khiển)
    handsBusy: true, name: 'Đạp tường', dur: 10, lockFacing: true,
    keys: [{ t: 0, pose: { base: 'crouch', lean: -0.2, fFx: -60, fFy: -40, fBx: -90, fBy: -10, hFx: 60, hFy: -60, hBx: 30, hBy: -30 } }, { t: 1, pose: { base: 'crouch', lean: -0.2, fFx: -60, fFy: -40, fBx: -90, fBy: -10 } }],
    face: 'angry', cues: [],
  },
};
for (const k in LIB_MOVES) { MOVES[k] = LIB_MOVES[k]; MOVES[k].key = k; }
Object.assign(ATTACK_LIMB_OVERRIDE, { meteorKick: 'footF', dropkick: 'footF', hammerFist: 'handF' });   // chi đánh khai báo rõ (tư thế lúc chạm dễ nhầm)
Object.assign(MOVE_GAP, { spinBackfist: 190, supermanPunch: 330, hammerFist: 175, chargedPunch: 360, pushKick: 225, axeKick: 215,
                          spinHeelKick: 240, tornadoKick: 340, kick540: 360, dropkick: 380, meteorKick: 360,
                          whirlwindKick: 360, butterflyKick: 320, spinSweep: 230, risingFlipKick: 170, splitKick: 260, divingKick: 400 });
Object.assign(AIR_TAKEOFF, { supermanPunch: 0.18, tornadoKick: 0.2, kick540: 0.16, dropkick: 0.1, meteorKick: 0.05,
                             whirlwindKick: 0.15, butterflyKick: 0.22, risingFlipKick: 0.18, splitKick: 0.15, divingKick: 0.08 });
Object.assign(DEFENSE_LEAD, { crossBlock: 0.09 });

/* ---------- QUĂNG NÂNG CAO (bảng THROWS của grapple.js) ---------- */
Object.assign(THROWS, {
  suplex: {                                                    // ôm eo, ưỡn người ra sau thành cầu → B lộn qua ĐẦU A, đập vai/gáy xuống SAU LƯNG A
    name: 'Suplex (ưỡn cầu)', dur: 1.3, maxGap: 230, turn: null, release: 0.45, land: 0.8,    // buông khi B đã qua đỉnh đầu A
    grips: [['handF', 'torso', 0.75], ['handB', 'torso', 0.9]],
    path: [[0.22, 85, 30], [0.42, 40, 180], [0.58, -60, 250], [0.7, -160, 130], [0.8, -215, 0], [1, -220, 0]],
    flip: true, impact: { hitstop: 7, shake: 34 },
    att: [
      [0.2, { pelvisH: 180, lean: 0.4, headTilt: 0.1, hFx: 115, hFy: 50, hBx: 100, hBy: 70, fFx: 100, fBx: -100 }],
      [0.42, { pelvisH: 200, lean: -0.5, headTilt: -0.5, hFx: 40, hFy: -150, hBx: 20, hBy: -140, fFx: 110, fBx: -90 }],
      [0.7, { pelvisH: 150, lean: -1.25, headTilt: -0.7, hFx: -80, hFy: -180, hBx: -100, hBy: -160, fFx: 120, fBx: -60 }],
      [0.86, { pelvisH: 150, lean: -1.2, headTilt: -0.6, hFx: -90, hFy: -170, hBx: -110, hBy: -150, fFx: 120, fBx: -60 }],
    ],
  },
  armDrag: {                                                   // nắm cổ tay + cánh tay, giật xoay người kéo B lộn ngang qua trước mặt, ngã sấp phía sau
    name: 'Kéo tay quăng (arm drag)', dur: 1.0, maxGap: 230, turn: 0.35, release: 0.66, land: 0.74,
    grips: [['handF', 'foreArmF', 0.85], ['handB', 'upperArmF', 0.5]],
    path: [[0.2, 95, 0], [0.4, 30, 50], [0.56, -70, 80], [0.74, -190, 0], [1, -200, 0]],
    flip: true, impact: { hitstop: 5, shake: 24 },
    att: [
      [0.18, { pelvisH: 200, lean: 0.25, headTilt: 0.1, hFx: 130, hFy: 10, hBx: 110, hBy: 20, fFx: 100, fBx: -100 }],
      [0.4, { pelvisH: 175, lean: 0.35, headTilt: 0.2, hFx: -60, hFy: 40, hBx: -30, hBy: 30, fFx: 90, fBx: -120 }],
      [0.66, { pelvisH: 170, lean: 0.6, headTilt: 0.3, hFx: 40, hFy: 80, hBx: 20, hBy: 90, fFx: 110, fBx: -130 }],
      [0.85, { pelvisH: 185, lean: 0.4, headTilt: 0.2, hFx: 70, hFy: 60, hBx: 50, hBy: 70, fFx: 105, fBx: -125 }],
    ],
  },
  spinThrow: {                                                 // ôm thân, xoay vòng (A xoay 1 vòng) rồi buông → B văng theo vật lý
    name: 'Xoay vòng quăng', dur: 1.15, maxGap: 230, turn: null, release: 0.7, land: 2,
    grips: [['handF', 'torso', 0.4], ['handB', 'torso', 0.8]],
    path: [[0.2, 110, 20], [0.35, 20, 70], [0.5, -110, 90], [0.62, -20, 90], [0.7, 110, 80], [1, 110, 80]],
    flip: false, impact: { hitstop: 4, shake: 18 }, yawWin: [0.2, 0.7],
    launch: { at: 0.7, angle: 24, speed: 1350, w: -7 },
    att: [
      [0.2, { pelvisH: 190, lean: 0.35, headTilt: 0.1, hFx: 120, hFy: 30, hBx: 105, hBy: 50, fFx: 100, fBx: -110 }],
      [0.45, { pelvisH: 195, lean: -0.2, headTilt: -0.1, hFx: 120, hFy: -40, hBx: 100, hBy: -20, fFx: 110, fBx: -110 }],
      [0.7, { pelvisH: 200, lean: 0.25, headTilt: 0, hFx: 170, hFy: -20, hBx: 150, hBy: 0, fFx: 120, fBx: -120 }],
    ],
  },
  overheadThrow: {                                             // nhấc bổng lên quá đầu rồi ném RA SAU qua đầu (vật lý)
    name: 'Quăng qua đầu', dur: 1.2, maxGap: 230, turn: null, release: 0.6, land: 2,
    grips: [['handF', 'torso', 0.8], ['handB', 'thighF', 0.4]],
    path: [[0.2, 120, 0], [0.42, 60, 200], [0.6, -10, 270], [1, -10, 270]],
    flip: false, impact: { hitstop: 5, shake: 24 },
    launch: { at: 0.6, angle: 60, speed: -1100, w: -6 },       // speed âm = ném ngược ra sau lưng
    att: [
      [0.2, { pelvisH: 185, lean: 0.4, headTilt: 0.1, hFx: 120, hFy: 40, hBx: 105, hBy: 60, fFx: 100, fBx: -105 }],
      [0.45, { pelvisH: 215, lean: -0.2, headTilt: -0.4, hFx: 70, hFy: -200, hBx: 50, hBy: -190, fFx: 95, fBx: -100 }],
      [0.62, { pelvisH: 205, lean: -0.6, headTilt: -0.6, hFx: -60, hFy: -190, hBx: -80, hBy: -170, fFx: 110, fBx: -95 }],
      [0.85, { pelvisH: 200, lean: -0.3, headTilt: -0.3, hFx: -20, hFy: -60, hBx: -40, hBy: -40, fFx: 105, fBx: -100 }],
    ],
  },
});
/* sinh MOVES …A / …V cho các đòn quăng mới (dùng lại bộ sinh của grapple.js) */
(function buildLibThrows() {
  const save = Object.keys(THROWS).filter(k => !MOVES[k + 'A']);
  for (const k of save) {
    const S = THROWS[k];
    MOVES[k + 'A'] = { handsBusy: true, name: S.name, dur: S.dur, lockFacing: true, throwA: k, impact: S.impact,
      keys: [{ t: 0, pose: 'idle' }, ...S.att.map(([t, pose], i) => ({ t, ease: i === 0 ? 'easeOutExpo' : 'easeInOutCubic', pose })), { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: [[0, 'angry'], [0.15, 'shout'], [Math.min(0.95, (S.launch ? S.launch.at : S.land) + 0.05), 'angry']],
      cues: [{ t: 0.15, do: 'sfx', sfx: 'punch', k: 0.5 }, { t: S.turn ?? 0.35, do: 'sfx', sfx: 'jump' }, ...(S.launch ? [] : [{ t: S.land, do: 'slam', main: true }])],
      ...(S.yawWin ? { yaw: S.yawWin } : {}) };
    const up = S.flip
      ? [{ t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: 0.4, headTilt: 0.2, hFx: 90, hFy: -40, hBx: 50, hBy: -70, fFx: 50, fFy: -80, fBx: -20, fBy: -50, rot: -0.7, piv: 80 } },
         { t: (S.path[1][0] + S.path[2][0]) / 2 + 0.04, ease: 'linear', pose: { pelvisH: 230, lean: 0.0, headTilt: -0.3, hFx: 80, hFy: -120, hBx: 30, hBy: -140, fFx: 40, fFy: -60, fBx: 0, fBy: -30, rot: -2.9, piv: 80 } }]
      : [{ t: 0.25, ease: 'easeOutCubic', pose: { pelvisH: 225, lean: 0.35, headTilt: 0.2, hFx: 90, hFy: -30, hBx: 60, hBy: -50, fFx: 60, fFy: -70, fBx: -10, fBy: -40, rot: -0.6, piv: 80 } },
         { t: 0.5, ease: 'easeInOutCubic', pose: { pelvisH: 228, lean: 0.1, headTilt: -0.2, hFx: 100, hFy: -60, hBx: 60, hBy: -80, fFx: 60, fFy: -50, fBx: 10, fBy: -30, rot: -1.57, piv: 80 } }];
    const land = Math.min(0.97, S.land);
    MOVES[k + 'V'] = { handsBusy: true, name: S.name + ' (bị quăng)', dur: S.dur, lockFacing: true, endStance: S.launch ? undefined : 'down', throwV: k,
      keys: [{ t: 0, pose: 'hit' }, ...up, ...(S.launch ? [{ t: 1, pose: up[up.length - 1].pose }] :
             [{ t: land, ease: 'easeInCubic', pose: { base: 'lying', rot: -1.9, pelvisH: 60 } }, { t: Math.min(0.98, land + 0.1), ease: 'easeOutCubic', pose: 'lying' }, { t: 1, pose: 'lying' }])],
      face: 'hurt', ghost: [0.1, Math.min(0.95, land)], cues: S.launch ? [] : [{ t: land, do: 'fall' }] };
    MOVES[k + 'A'].key = k + 'A'; MOVES[k + 'V'].key = k + 'V';
    GRAPPLE_ACTIONS[k] = S.dur;                                // main.js gộp GRAPPLE_ACTIONS vào ACTIONS lúc nạp
  }
})();

/* ---------- QUĂNG TRÊN KHÔNG: cả 2 đang bay, A túm B quật thẳng xuống đất ---------- */
function airThrow(w, A, B, ev) {   // duel: chộp người bị hất K.O. (koLoser) với tầm rộng hơn — cú kết
  if (!B || !isAir(A) || !(isAir(B) || -(B.yOff || 0) > 60)) { w.contactLog.push({ t: w.t, kind: 'throw', src: A.id, tgt: B ? B.id : '-', part: 'airThrow', state: 'failed' }); return; }
  const d = Math.hypot(B.x - A.x, (B.yOff || 0) - (A.yOff || 0));
  if (d > (w.sc.pace === 'duel' && B.koLoser ? 420 : 240)) { w.contactLog.push({ t: w.t, kind: 'throw', src: A.id, tgt: B.id, part: 'airThrow', state: 'failed', gap: Math.round(d) }); return; }
  const dir = Math.sign(B.x - A.x) || Math.sign(A.fx) || 1, P = profOf(w, ev.physics);
  w.contactLog.push({ t: w.t, kind: 'throw', src: A.id, tgt: B.id, part: 'airThrow', state: 'active' });
  const mid = { x: (A.J.handF.x + B.J.pelvis.x) / 2, y: (A.J.handF.y + B.J.pelvis.y) / 2 };
  w.impact(mid.x, mid.y, { hitstop: 6, shake: 26 }, '#ffffff', 150); w.sfx('hit', B, 1);
  launchPhys(w, B, { vx: dir * 380 * P.launch, vy: 1350 * Math.max(1, P.launch * 0.8), w: -9 * dir * P.spin, physics: ev.physics, by: A.id });   // quật CHÚC xuống
  if (ev.cue === 'splash' && B.phys) B.phys.landCue = ev.cue;
  if (A.phys) { A.phys.vy = Math.min(A.phys.vy, -350); A.phys.vx *= 0.3; }                                      // phản lực: A bật nhẹ lên
  A.motion = { type: 'move', def: MOVES.hammerFist, start: w.t - 0.25 * MOVES.hammerFist.dur, dur: MOVES.hammerFist.dur, fx: A.x, tx: A.x, fg: A.ground, tg: A.ground, ci: 99, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: A.id, action: 'airThrow' } };
}

/* ---------- ĐẠP TƯỜNG BẬT LẠI: nhảy tới mép sân gần nhất, bám 0.12s, đạp bật về phía đối thủ ---------- */
function wallJump(w, me, other, beat) {
  const P = profOf(w, beat.physics), lo = -ARENA_WALL, hi = W + ARENA_WALL;
  const wx = Math.abs(me.x - lo) < Math.abs(hi - me.x) ? lo : hi, side = Math.sign(wx - me.x) || 1;
  if (Math.abs(wx - me.x) > 650) { w.contactLog.push({ t: w.t, kind: 'wall', src: me.id, state: 'failed', gap: Math.round(Math.abs(wx - me.x)) }); return false; }
  const T = 0.32, vx = (wx + side * 5 - me.x) / T, vy = -(140 + 0.5 * P.g * T * T) / T;   // chạm tường ở độ cao ~140px
  me.upper = null; me.stance = 'stand'; me.fTarget = me.fx = side;
  me.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: me.x, tx: me.x, fg: me.ground, tg: me.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: me.id, action: 'wallJump' } };
  me.phys = { air: true, ctrl: true, vx, vy, w: 0, ang: 0, bounces: 0, P, recover: false, rest: 0, wallJump: { target: other, wx } };
  physLog(w, me, 'wallJump', { vx: Math.round(vx), vy: Math.round(vy), wx });
  return true;
}
/* bám tường rồi đạp bật (gọi từ physStep khi người tự chủ chạm mép sân) */
function wallKickOff(w, a) {
  const ph = a.phys, J = ph.wallJump; if (!J) return false;
  if (!J.cling) { J.cling = w.t; ph.vx = 0; ph.vy = 0; a.fTarget = a.fx = -Math.sign(J.wx - a.x || 1);
                  a.motion = { type: 'move', def: MOVES.wallCling, start: w.t, dur: 10, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'wallCling' } };
                  w.dust(a, 0.6); w.sfx('land', a, 0.8); physLog(w, a, 'wallCling'); return true; }
  if (w.t - J.cling < 0.12) { ph.vx = 0; ph.vy = 0; return true; }
  const o = J.target, P = ph.P, dd = Math.abs(o.x - a.x);
  const T = clamp(dd / 1300, 0.3, 0.6);                              // thời gian bay theo khoảng cách thật (~1300px/s)
  const tx = o.x - Math.sign(o.x - a.x) * 120, th = Math.max(70, -(o.yOff || 0) + 80);
  ph.vx = (tx - a.x) / T; ph.vy = -((th - -(a.yOff || 0)) + 0.5 * P.g * T * T) / T;
  a.fTarget = a.fx = Math.sign(o.x - a.x) || 1;
  a.motion = { type: 'move', def: MOVES.airJump, start: w.t, dur: 10, fx: a.x, tx: a.x, fg: a.ground, tg: a.ground, ci: 0, imp: { hitstop: 0, shake: 0 }, ev: { t: w.t, actor: a.id, action: 'airJump' } };
  ph.wallJump = null; w.dust(a, 0.8); physLog(w, a, 'wallKick', { vx: Math.round(ph.vx), vy: Math.round(ph.vy) });
  return true;
}

Object.assign(GRAPPLE_ACTIONS, { airThrow: 0.5 });
