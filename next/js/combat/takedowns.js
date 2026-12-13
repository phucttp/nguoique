/* ================= combat/takedowns.js — VẬT THỰC TẾ: dùng HÔNG / CHÂN làm điểm tựa =================
   Góp ý của user: nhấc bổng / ném bằng 2 tay / kéo tay là ngã → phi thực tế. Vật thật = 3 pha:
     1. KUZUSHI: nắm tay áo + cổ áo, kéo/đẩy làm đối thủ ngả mất thăng bằng (đối thủ vẫn đứng, người ngả theo lực kéo)
     2. VÀO THẾ: bước chân/xoay hông đặt điểm tựa sát người đối thủ
     3. THI TRIỂN: chân MÓC / QUÉT chân đối thủ (bàn chân ghim đúng ống chân đối thủ) → đối thủ ĐỔ theo VẬT LÝ quanh điểm tựa
        (vận tốc nhỏ, vận tốc góc lớn, trọng lực) → rơi GẦN người vật, không bay xa, không bị nhấc bổng.
   Khai báo trong bảng THROWS (dùng chung bộ máy quăng ghép đôi của grapple.js): reap = [chân, t0, t1] chân móc/quét chạm ống chân. */

Object.assign(THROWS, {
  osotoGari: {                                                 // ĐẠI NGOẠI CẮT: bước ra ngoài, kéo đổ ra sau, chân sau móc gặt chân trụ từ phía sau → ngã NGỬA
    name: 'Osoto gari (móc chân ngoài)', real: true, dur: 1.05, maxGap: 210, turn: null, release: 0.6, land: 2,
    grips: [['handF', 'torso', 0.05], ['handB', 'foreArmF', 0.6]],              // cổ áo + tay áo
    reap: ['footB', 0.44, 0.6],
    path: [[0.3, 125, 0], [0.5, 120, 0], [0.6, 122, 6], [1, 122, 6]],
    lean: [-0.3, -0.55],                                       // đối thủ ngả ra sau dần (kuzushi)
    root: { dx: 55, t0: 0.15, t1: 0.42, ease: 'easeInOutCubic' },
    flip: false, impact: { hitstop: 4, shake: 20 },
    launch: { at: 0.6, angle: 35, speed: 330, w: 4.5 },          // đổ NGỬA ra sau (ra xa người vật)
    att: [
      [0.15, { pelvisH: 205, lean: 0.2, headTilt: 0.1, hFx: 125, hFy: -15, hBx: 110, hBy: 20, fFx: 95, fBx: -100 }],
      [0.4, { pelvisH: 200, lean: 0.35, headTilt: 0.15, hFx: 110, hFy: -20, hBx: 55, hBy: 15, fFx: 150, fBx: -60 }],
      [0.5, { pelvisH: 205, lean: 0.5, headTilt: 0.2, hFx: 115, hFy: 0, hBx: 45, hBy: 20, fFx: 150, fBx: 130, fBy: -150 }],
      [0.64, { pelvisH: 198, lean: 0.85, headTilt: 0.35, hFx: 150, hFy: 70, hBx: 70, hBy: 60, fFx: 150, fBx: -170, fBy: -210 }],
      [0.86, { pelvisH: 195, lean: 0.55, headTilt: 0.2, hFx: 130, hFy: 80, hBx: 60, hBy: 70, fFx: 140, fBx: -110, fBy: -30 }],
    ],
  },
  ouchiGari: {                                                 // MÓC CHÂN TRONG: đẩy đối thủ ra sau, móc chân từ phía trong kéo ra → ngã NGỬA thẳng
    name: 'Ouchi gari (móc chân trong)', real: true, dur: 0.95, maxGap: 200, turn: null, release: 0.55, land: 2,
    grips: [['handF', 'torso', 0.08], ['handB', 'foreArmF', 0.55]],
    reap: ['footF', 0.38, 0.56],
    path: [[0.3, 120, 0], [0.55, 128, 4], [1, 128, 4]],
    lean: [-0.25, -0.5],
    root: { dx: 40, t0: 0.12, t1: 0.4, ease: 'easeInOutCubic' },
    flip: false, impact: { hitstop: 4, shake: 18 },
    launch: { at: 0.55, angle: 40, speed: 290, w: 4 },
    att: [
      [0.15, { pelvisH: 205, lean: 0.2, headTilt: 0.1, hFx: 125, hFy: -10, hBx: 110, hBy: 20, fFx: 95, fBx: -100 }],
      [0.4, { pelvisH: 190, lean: 0.4, headTilt: 0.15, hFx: 130, hFy: 0, hBx: 70, hBy: 20, fFx: 150, fFy: -40, fBx: -90 }],
      [0.55, { pelvisH: 185, lean: 0.55, headTilt: 0.2, hFx: 160, hFy: 30, hBx: 90, hBy: 40, fFx: 60, fFy: -60, fBx: -95 }],
      [0.82, { pelvisH: 190, lean: 0.45, headTilt: 0.2, hFx: 140, hFy: 70, hBx: 70, hBy: 70, fFx: 110, fBx: -110 }],
    ],
  },
  deashiBarai: {                                               // QUÉT BÀN CHÂN: đúng lúc đối thủ bước tới, kéo hất lên + gạt bàn chân → 2 chân bay lên, ngã nghiêng
    name: 'De ashi barai (quét bàn chân)', real: true, dur: 0.75, maxGap: 210, turn: null, release: 0.48, land: 2,
    grips: [['handF', 'torso', 0.1], ['handB', 'foreArmF', 0.6]],
    reap: ['footF', 0.34, 0.5],
    path: [[0.3, 140, 0], [0.48, 140, 8], [1, 140, 8]],
    lean: [0.1, -0.2],
    flip: false, impact: { hitstop: 3, shake: 16 },
    launch: { at: 0.48, angle: 62, speed: 260, w: 5.5 },
    att: [
      [0.15, { pelvisH: 205, lean: 0.15, headTilt: 0.1, hFx: 125, hFy: -10, hBx: 110, hBy: 20, fFx: 95, fBx: -100 }],
      [0.36, { pelvisH: 200, lean: -0.1, headTilt: 0, hFx: 120, hFy: -60, hBx: 80, hBy: -30, fFx: 120, fFy: -20, fBx: -100 }],
      [0.48, { pelvisH: 205, lean: -0.2, headTilt: -0.05, hFx: 110, hFy: -80, hBx: 60, hBy: -40, fFx: 210, fFy: -30, fBx: -100 }],
      [0.75, { pelvisH: 205, lean: 0.1, headTilt: 0.1, hFx: 110, hFy: 20, hBx: 70, hBy: 30, fFx: 110, fBx: -100 }],
    ],
  },
  haraiGoshi: {                                                // QUÉT HÔNG: kéo đối thủ đổ tới, xoay hông áp sát, chân sau quét lên → đối thủ LỘN QUA HÔNG, rơi trước mặt
    name: 'Harai goshi (quét hông)', real: true, dur: 1.1, maxGap: 210, turn: 0.32, release: 0.6, land: 2,
    grips: [['handF', 'torso', 0.1], ['handB', 'foreArmF', 0.6]],
    reap: ['footB', 0.46, 0.62],
    path: [[0.3, 95, 0], [0.45, 50, 20], [0.6, 20, 45], [1, 20, 45]],
    lean: [0.35, 0.6],                                         // đối thủ bị kéo đổ tới (kiễng chân)
    flip: false, impact: { hitstop: 5, shake: 24 },
    launch: { at: 0.6, angle: 25, speed: -380, w: -9 },      // lộn nửa vòng qua hông → đáp LƯNG        // đổ QUA HÔNG ra phía trước người vật
    att: [
      [0.15, { pelvisH: 205, lean: 0.2, headTilt: 0.1, hFx: 125, hFy: -10, hBx: 110, hBy: 20, fFx: 95, fBx: -100 }],
      [0.36, { pelvisH: 175, lean: 0.45, headTilt: 0.2, hFx: -60, hFy: -40, hBx: -30, hBy: 10, fFx: 80, fBx: -70 }],
      [0.5, { pelvisH: 185, lean: 0.75, headTilt: 0.3, hFx: -30, hFy: 20, hBx: 0, hBy: 40, fFx: 90, fBx: -160, fBy: -170 }],
      [0.64, { pelvisH: 180, lean: 1.0, headTilt: 0.4, hFx: 60, hFy: 70, hBx: 40, hBy: 80, fFx: 100, fBx: -190, fBy: -260 }],
      [0.86, { pelvisH: 190, lean: 0.55, headTilt: 0.2, hFx: 110, hFy: 90, hBx: 70, hBy: 100, fFx: 105, fBx: -120, fBy: -30 }],
    ],
  },
  doubleLeg: {                                                 // ÔM 2 CHÂN (vật tự do): hạ thấp, lao vào ôm 2 đùi, vai đẩy bụng, kéo chân → ngã NGỬA
    name: 'Double-leg takedown (ôm 2 chân)', real: true, dur: 1.0, maxGap: 300, turn: null, release: 0.62, land: 2,
    grips: [['handF', 'thighF', 0.55], ['handB', 'thighB', 0.55]], gripFrom: 0.4,   // ôm chân khi đã lao tới
    reap: null,
    path: [[0.35, 95, 0], [0.62, 110, 10], [1, 110, 10]],
    lean: [-0.2, -0.45],
    root: { dx: 150, t0: 0.12, t1: 0.6, ease: 'easeInOutCubic' },
    flip: false, impact: { hitstop: 4, shake: 22 },
    launch: { at: 0.62, angle: 30, speed: 330, w: 4 },
    att: [
      [0.15, { pelvisH: 150, lean: 0.55, headTilt: 0.2, hFx: 90, hFy: 60, hBx: 70, hBy: 80, fFx: 120, fBx: -110 }],
      [0.4, { pelvisH: 125, lean: 0.95, headTilt: 0.45, hFx: 160, hFy: 140, hBx: 140, hBy: 150, fFx: 150, fBx: -170 }],
      [0.62, { pelvisH: 135, lean: 0.9, headTilt: 0.4, hFx: 120, hFy: 120, hBx: 100, hBy: 130, fFx: 160, fBx: -150 }],
      [0.85, { pelvisH: 150, lean: 0.6, headTilt: 0.2, hFx: 120, hFy: 100, hBx: 100, hBy: 110, fFx: 130, fBx: -130 }],
    ],
  },
});

/* sinh MOVES …A (người vật) / …V (người bị vật: KUZUSHI — ngả theo lực kéo/đẩy, chân bị quét nhấc lên) */
(function buildTakedowns() {
  for (const [k, S] of Object.entries(THROWS)) {
    if (!S.real || MOVES[k + 'A']) continue;
    MOVES[k + 'A'] = { handsBusy: true, name: S.name, dur: S.dur, lockFacing: true, throwA: k, impact: S.impact, ...(S.root ? { root: S.root } : {}),
      keys: [{ t: 0, pose: 'idle' }, ...S.att.map(([t, pose], i) => ({ t, ease: i === 0 ? 'easeOutExpo' : 'easeInOutCubic', pose })), { t: 1, ease: 'easeInOutCubic', pose: 'idle' }],
      face: [[0, 'angry'], [0.3, 'grit'], [S.launch.at, 'shout'], [S.launch.at + 0.2, 'angry']],
      cues: [{ t: 0.15, do: 'sfx', sfx: 'punch', k: 0.4 }, { t: S.reap ? S.reap[1] + 0.04 : S.launch.at - 0.05, do: 'sfx', sfx: 'slash', k: 0.5 }] };
    const [l0, l1] = S.lean, fwd = l1 > 0;
    MOVES[k + 'V'] = { handsBusy: true, name: S.name + ' (bị vật)', dur: S.dur, lockFacing: true, throwV: k,
      keys: [{ t: 0, pose: 'idle' },
             { t: 0.3, ease: 'easeOutCubic', pose: { pelvisH: fwd ? 215 : 205, lean: l0, headTilt: fwd ? 0.25 : -0.25, hFx: fwd ? 120 : 70, hFy: fwd ? 10 : -60, hBx: fwd ? 90 : 30, hBy: fwd ? 30 : -30, fFx: 70, fBx: -80 } },
             { t: S.launch.at, ease: 'easeInOutCubic', pose: { pelvisH: fwd ? 220 : 210, lean: l1, headTilt: fwd ? 0.4 : -0.45, hFx: fwd ? 140 : 90, hFy: fwd ? 30 : -110, hBx: fwd ? 100 : 50, hBy: fwd ? 40 : -90, fFx: 130, fFy: -70, fBx: -40, fBy: -20 } },
             { t: 1, pose: { pelvisH: 210, lean: l1, headTilt: -0.4, hFx: 90, hFy: -110, hBx: 50, hBy: -90, fFx: 130, fFy: -70, fBx: -40, fBy: -20 } }],
      face: 'hurt', cues: [] };
    MOVES[k + 'A'].key = k + 'A'; MOVES[k + 'V'].key = k + 'V';
    GRAPPLE_ACTIONS[k] = S.dur;
  }
})();
/* chân móc / quét ghim đúng ỐNG CHÂN đối thủ trong cửa sổ reap (thêm vào tiếp xúc của đòn quăng) */
function reapContacts(w) {
  const out = [];
  for (const A of w.actors) {
    const m = A.motion; if (!m || m.victim || !m.throwPartner || !m.spec || !m.spec.reap) continue;
    const p = clamp01((w.t - m.start) / m.dur), [foot, t0, t1] = m.spec.reap;
    if (p < t0 || p > t1) continue;
    const c = makeContact(w, 'touch', A, foot, m.throwPartner, 'shin', w.t, w.t); if (c) { c.u = 0.45; c.reap = true; out.push(c); }
  }
  return out;
}
