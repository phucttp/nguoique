'use strict';
/* Stickman Shorts Engine — audio.js: Web Audio API + mẫu thu ngắn nhúng trong audio_samples.js

   Luồng:
   - World phát "cue" {frame, type, pan, w, k, seed} mỗi khi có sự kiện (chém, đỡ, trúng, lướt, nhảy, tiếp đất).
   - Xem trực tiếp: main.js lấy cue sau mỗi frame → AudioFX.play(cue) phát ngay.
   - Xuất video: AudioFX.renderOffline(cues) dựng nguyên track bằng OfflineAudioContext,
     thời điểm = cue.frame / 60 → khớp từng frame hình, không phụ thuộc máy nhanh/chậm.
   Cả hai dùng cùng bộ phát cue và mẫu âm. */

// Giải mã đồng bộ một lần để cue đầu phim cũng chạy được khi mở index.html bằng file://.
const sampleBuffers = new Map();
function playSample(ac, out, t, type, level) {
  if (typeof FILM_SAMPLES === 'undefined' || !FILM_SAMPLES[type]) return false;
  if (!sampleBuffers.has(type)) {
    const bytes = atob(FILM_SAMPLES[type]);
    const buffer = ac.createBuffer(1, bytes.length / 2, 22050);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) {
      const value = bytes.charCodeAt(i * 2) + 256 * bytes.charCodeAt(i * 2 + 1);
      samples[i] = (value >= 32768 ? value - 65536 : value) / 32768;
    }
    sampleBuffers.set(type, buffer);
  }
  const src = ac.createBufferSource();
  src.buffer = sampleBuffers.get(type);
  const gain = ac.createGain();
  gain.gain.value = level;
  src.connect(gain).connect(out);
  src.start(t);
  return true;
}

// Tiếng đấm đá thu thật (tieng_dam.js): chọn mẫu theo số thứ tự cú đòn, `cao` là tốc độ phát (trầm, thanh)
const _dam = {};
/* Bộ tiếng võ (tieng_vo.js, flow.tiengVo): nhóm, độ to. Vung và bước chân nhỏ hơn cú chạm hẳn, chỉ để cảm thấy (DC-128) */
const VO_THAT = { v_dam:['dam',2.3], v_mat:['mat',2.3], v_da:['da',2.4], v_do_tay:['do_tay',2], v_do_da:['do_da',2.2], v_nang:['nang',2.6], v_rong:['rong',1.1], v_ho:['ho',1.1], v_cho:['cho',3], v_ko:['ko',3], v_gio_tay:['gio_tay',2.1], v_gio_chan:['gio_chan',2.2], v_gio_ngan:['gio_ngan',1.9], v_gio_nang:['gio_nang',2.4], v_buoc:['buoc',.5], v_roi:['roi',1.3], v_het_x1:['het_x1',1.5], v_het_x2:['het_x2',1.5], v_het_x3:['het_x3',2], v_het_d1:['het_d1',1.5], v_het_d2:['het_d2',1.5], v_het_d3:['het_d3',1.9], v_dau_x:['dau_x',1.3], v_dau_d1:['dau_d1',1.2], v_dau_d2:['dau_d2',1.3] };
function phatVo(ac, out, t, c) {
  const [nhom, to] = VO_THAT[c.type], L = TIENG_VO_THAT[nhom], i = (c.so ?? c.seed ?? 0) % L.length, key = 'v' + nhom + i;
  if (!_dam[key]) { const b = atob(L[i]), d = _dam[key] = ac.createBuffer(1, b.length / 2, 32000), x = d.getChannelData(0); for (let j = 0; j < x.length; j++) x[j] = ((b.charCodeAt(2 * j) | b.charCodeAt(2 * j + 1) << 8) << 16 >> 16) / 32768; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = _dam[key]; s.playbackRate.value = (c.cao || 1) * (/nang|cho|ko|gio|het|dau|rong|^ho$/.test(nhom) ? 1 : [1, .87, 1.13, .94, 1.2][(c.so ?? c.seed ?? 0) % 5]); g.gain.value = to * c.k; s.connect(g).connect(out); s.start(t);
}
function phatDam(ac, out, t, nhom, so, cao, level) {
  if (typeof TIENG_DAM === 'undefined') return false;
  const L = TIENG_DAM[nhom], i = so % L.length, key = nhom + i;
  if (!_dam[key]) { const b = atob(L[i]), d = _dam[key] = ac.createBuffer(1, b.length / 2, 22050), x = d.getChannelData(0); for (let j = 0; j < x.length; j++) x[j] = ((b.charCodeAt(2 * j) | b.charCodeAt(2 * j + 1) << 8) << 16 >> 16) / 32768; }
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = _dam[key]; s.playbackRate.value = cao; g.gain.value = level; s.connect(g).connect(out); s.start(t); return true;
}

const _noiseCache = new WeakMap();
function noiseBuffer(ac) {
  let b = _noiseCache.get(ac);
  if (!b) {
    const len = ac.sampleRate;                       // 1 giây white noise, seed cố định
    b = ac.createBuffer(1, len, ac.sampleRate);
    const d = b.getChannelData(0);
    let s = 12345;
    for (let i = 0; i < len; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
    _noiseCache.set(ac, b);
  }
  return b;
}

/* envelope: attack a giây lên peak, rồi tắt dần (exponential) trong d giây */
function envGain(ac, t, a, peak, d) {
  const g = ac.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}

/* noise qua filter có quét tần số */
let CAO = 1;                                           // cao độ của tiếng đang phát: mỗi lần một khác (.9 tới 1.15) để các đòn không nghe y hệt nhau
function sNoise(ac, out, t, o) {
  const { type = 'bandpass', f0: n0 = 1000, f1: n1 = n0, q = 1, a = 0.01, peak = 0.5, d = 0.2, seed = 0 } = o;
  const f0 = n0 * CAO, f1 = n1 * CAO, src = ac.createBufferSource(); src.buffer = noiseBuffer(ac); src.loop = true;
  const f = ac.createBiquadFilter(); f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t + a + d);
  const g = envGain(ac, t, a, peak, d);
  src.connect(f).connect(g).connect(out);
  src.start(t, (seed * 0.1373) % 0.8);
  src.stop(t + a + d + 0.05);
}

/* oscillator có trượt cao độ */
function sTone(ac, out, t, o) {
  const { type = 'sine', f0: n0 = 440, f1: n1 = n0, a = 0.005, peak = 0.3, d = 0.2, glide = a + d } = o;
  const f0 = n0 * CAO, f1 = n1 * CAO, osc = ac.createOscillator(); osc.type = type;
  osc.frequency.setValueAtTime(f0, t);
  if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(f1, t + glide);
  const g = envGain(ac, t, a, peak, d);
  osc.connect(g).connect(out);
  osc.start(t); osc.stop(t + a + d + 0.05);
}

/* méo nhẹ cho tiếng "crunch" khi trúng đòn */
function crunch(ac, out, amount = 30) {
  const ws = ac.createWaveShaper(), n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + amount) * x / (1 + amount * Math.abs(x)); }
  ws.curve = c; ws.connect(out);
  return ws;
}

// Tiếng gõ tre chung cho hai lần đồng nhịp và lần ngắt nhịp.
function bambooTick(ac, out, t, level, seed) {
  sNoise(ac, out, t, { f0: 2400, f1: 1100, q: 1.2, a: 0.001, peak: 0.35 * level, d: 0.05, seed });
  sTone(ac, out, t, { f0: 910, f1: 880, a: 0.001, peak: 0.38 * level, d: 0.17, glide: 0.018 });
  sTone(ac, out, t, { f0: 2130, a: 0.001, peak: 0.13 * level, d: 0.08 });
}

/* ---------------- Thư viện SFX ---------------- */
const SYNTH = {
  mirror(ac, out, t, c) {
    bambooTick(ac, out, t, c.k, c.seed);
    bambooTick(ac, out, t + 0.18, c.k * 0.9, c.seed + 1);
  },
  breakBeat(ac, out, t, c) {
    bambooTick(ac, out, t, c.k, c.seed);
    // Bỏ tiếng gõ thứ hai. Một giọt nước vang lên sau khoảng chờ.
    sTone(ac, out, t + 0.42, { f0: 590, f1: 1250, glide: 0.045, a: 0.004, peak: 0.23 * c.k, d: 0.22 });
    sNoise(ac, out, t + 0.42, { f0: 3500, q: 1.4, a: 0.003, peak: 0.18 * c.k, d: 0.05, seed: c.seed });
  },
  splash(ac, out, t, c) {
    if (!playSample(ac, out, t, c.type, c.k)) {
      sNoise(ac, out, t, { f0: 1800, f1: 5500, q: 0.8, a: 0.025, peak: 0.55 * c.k, d: 0.65, seed: c.seed });
    }
    sNoise(ac, out, t, { f0: 550, f1: 1650, q: 0.65, a: 0.018, peak: 0.42 * c.k, d: 0.48, seed: c.seed });
  },
  exhale(ac, out, t, c) {
    if (!playSample(ac, out, t, c.type, 0.43 * c.k)) {
      sNoise(ac, out, t, { f0: 1450, f1: 700, q: 1.4, a: 0.085, peak: 0.46 * c.k, d: 0.38, seed: c.seed });
    }
  },
  // vung vũ khí: kiếm năng lượng = whoosh sáng + "vzzt"; song luân = whoosh trầm + tiếng xoay
  slash(ac, out, t, c) {
    if (c.w === 'chakram') {
      sNoise(ac, out, t, { f0: 450, f1: 2000, q: 1.4, a: 0.04, peak: 0.55, d: 0.24, seed: c.seed });
      sTone(ac, out, t, { type: 'triangle', f0: 240, f1: 520, a: 0.02, peak: 0.12, d: 0.22 });
      sNoise(ac, out, t + 0.02, { type: 'highpass', f0: 4000, q: 0.7, a: 0.03, peak: 0.12, d: 0.2, seed: c.seed + 3 }); // lửa xèo
    } else {
      sNoise(ac, out, t, { f0: 900, f1: 5200, q: 1.6, a: 0.03, peak: 0.5, d: 0.2, seed: c.seed });
      sTone(ac, out, t, { type: 'sawtooth', f0: 160, f1: 820, a: 0.01, peak: 0.06, d: 0.18 });
      sTone(ac, out, t, { type: 'sine', f0: 1300, f1: 2600, a: 0.01, peak: 0.05, d: 0.14 });
    }
  },
  // kim loại va nhau: các partial lệch hoà âm, tắt dần khác nhau + click sáng
  clash(ac, out, t, c) {
    const k = c.k;
    sNoise(ac, out, t, { type: 'highpass', f0: 3000, q: 0.8, a: 0.002, peak: 0.7 * k, d: 0.07, seed: c.seed });
    [620, 1480, 2310, 3170, 4420].forEach((f, i) => {
      const jit = 1 + (((c.seed * 7 + i * 13) % 11) - 5) * 0.004;
      sTone(ac, out, t, { type: i % 2 ? 'triangle' : 'sine', f0: f * jit, a: 0.002, peak: (0.24 / (i * 0.6 + 1)) * k, d: 0.25 + 0.6 / (i + 1) });
    });
    sTone(ac, out, t, { type: 'square', f0: 170, f1: 120, a: 0.002, peak: 0.08 * k, d: 0.08 });
  },
  // trúng đòn mạnh: boom trầm trượt xuống + noise bụp + crunch
  boom(ac, out, t, c) {                                       // BASS ĐẬP cho đòn nặng / chí mạng (rung màng nhĩ)
    const k = c.k || 1;
    sTone(ac, out, t, { type: 'sine', f0: 110, f1: 32, a: 0.003, peak: 0.9 * k, d: 0.55 * k });
    sNoise(ac, out, t, { type: 'lowpass', f0: 400, f1: 80, q: 0.8, a: 0.002, peak: 0.5 * k, d: 0.35 });
  },
  hit(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 150, f1: 40, a: 0.003, peak: 0.95 * k, d: 0.45, glide: 0.3 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 2600, f1: 250, q: 0.8, a: 0.002, peak: 0.75 * k, d: 0.28, seed: c.seed });
    sNoise(ac, out, t, { f0: 1300, q: 0.8, a: 0.001, peak: 0.5 * k, d: 0.08, seed: c.seed + 5 });
    sTone(ac, crunch(ac, out), t, { type: 'square', f0: 85, f1: 50, a: 0.002, peak: 0.16 * k, d: 0.14 });
  },
  // gió rít của đòn nặng, vang trước lúc chạm 0,1 giây
  vut(ac, out, t, c) {
    const k = c.k, con = c.w === 'staff';
    sNoise(ac, out, t, { f0: con ? 260 : 900, f1: con ? 1500 : 4200, q: 1.3, a: 0.07, peak: 0.6 * k, d: 0.07, seed: c.seed });
    sNoise(ac, out, t, { type: 'highpass', f0: con ? 2400 : 5200, q: 0.6, a: 0.08, peak: 0.16 * k, d: 0.05, seed: c.seed + 4 });
  },
  /* ---- tay không (flow.tiengDam): tiếng thu thật là chính, đòn nặng thêm một lớp trầm 60-190 Hz cho loa điện thoại ---- */
  dam_nhe(ac, out, t, c) { phatDam(ac, out, t, 'dam_nhe', c.so || 0, (c.cao || 1) * CAO, 1.7 * c.k) || SYNTH.thui(ac, out, t, c); },
  dam_do(ac, out, t, c) { phatDam(ac, out, t, 'dam_do', c.so || 0, (c.cao || 1) * CAO, 1.5 * c.k) || SYNTH.thui(ac, out, t, c); },
  dam_nang(ac, out, t, c) {
    const k = c.k; if (!phatDam(ac, out, t, 'dam_nang', c.so || 0, (c.cao || 1) * .95, 1.9 * k)) return SYNTH.dam(ac, out, t, c);
    sTone(ac, out, t, { type: 'triangle', f0: 190, f1: 70, a: 0.002, peak: 0.5 * k, d: 0.26, glide: 0.1 });
  },
  // cú KO: hai mẫu nặng chập sát nhau, trầm rơi sâu
  dam_ko(ac, out, t, c) {
    const k = c.k; phatDam(ac, out, t, 'dam_nang', 0, .8, 2.4 * k); phatDam(ac, out, t + .012, 'dam_nhe', 0, .9, 1.7 * k);
    sTone(ac, out, t, { f0: 95, f1: 32, a: 0.003, peak: 1 * k, d: 0.95, glide: 0.35 }); sTone(ac, out, t, { type: 'triangle', f0: 210, f1: 75, a: 0.002, peak: 0.55 * k, d: 0.32, glide: 0.12 });
  },
  // hổ gầm: khàn, rung nhanh, trầm dần
  ho_gam(ac, out, t, c) {
    const k = c.k, X = crunch(ac, out, 5);
    sTone(ac, X, t, { type: 'sawtooth', f0: 118, f1: 62, a: 0.07, peak: 0.16 * k, d: 0.75 });
    for (let i = 0; i < 18; i++) sNoise(ac, out, t + i * 0.036, { type: 'bandpass', f0: 620 - i * 16, q: 1.1, a: 0.006, peak: 0.34 * k * Math.sin(Math.PI * (i + 2) / 21), d: 0.04, seed: c.seed + i });
    sNoise(ac, out, t, { type: 'lowpass', f0: 420, f1: 160, a: 0.08, peak: 0.4 * k, d: 0.7, seed: c.seed });
  },
  // rồng gầm: dâng lên rồi đổ xuống, có tiếng rít trên cao và hơi lửa
  rong_gam(ac, out, t, c) {
    const k = c.k, X = crunch(ac, out, 5);
    sTone(ac, X, t, { type: 'sawtooth', f0: 70, f1: 132, a: 0.14, peak: 0.13 * k, d: 0.34 }); sTone(ac, X, t + 0.26, { type: 'sawtooth', f0: 132, f1: 50, a: 0.06, peak: 0.16 * k, d: 0.85 });
    sTone(ac, out, t + 0.06, { type: 'triangle', f0: 340, f1: 720, a: 0.16, peak: 0.07 * k, d: 0.5 }); sTone(ac, out, t + 0.3, { type: 'triangle', f0: 720, f1: 260, a: 0.05, peak: 0.07 * k, d: 0.6 });
    for (let i = 0; i < 20; i++) sNoise(ac, out, t + i * 0.047, { type: 'bandpass', f0: 420 + 380 * Math.sin(Math.PI * i / 20), q: 0.9, a: 0.008, peak: 0.26 * k * Math.sin(Math.PI * (i + 2) / 23), d: 0.05, seed: c.seed + i });
    sNoise(ac, out, t, { type: 'lowpass', f0: 300, f1: 1300, a: 0.3, peak: 0.3 * k, d: 0.7, seed: c.seed + 3 });
  },
  // lớp trầm đúng khung chạm của đòn nặng
  sub(ac, out, t, c) {
    sTone(ac, out, t, { f0: 74, f1: 34, a: 0.002, peak: 0.95 * c.k, d: 0.36, glide: 0.2 });
    sTone(ac, out, t, { type: 'triangle', f0: 140, f1: 48, a: 0.001, peak: 0.4 * c.k, d: 0.09 });
  },
  /* ---- bộ tiếng võ thuật (phim `flow.gon`), đo theo video mẫu mau1 (DC-39) ----
     Cú nặng: trầm 20-80 Hz dày, rắc sáng 1,5-9 kHz giữ khoảng 0,1 s, khoảng giữa khoét, đuôi vang 0,5-0,6 s. Thép va nhau: gần hết ở 4-9 kHz. Mỗi cú chỉ MỘT tiếng chính. */
  dam(ac, out, t, c) {                                        // côn hay đá trúng người, đòn nặng
    const k = c.k, X = crunch(ac, out, 6);
    sTone(ac, out, t, { f0: 92, f1: 44, a: 0.008, peak: 0.75 * k, d: 1.9, glide: 0.12 });
    sTone(ac, out, t, { type: 'triangle', f0: 210, f1: 105, a: 0.001, peak: 0.75 * k, d: 0.95, glide: 0.1 });      // thân tiếng 100-200 Hz: loa điện thoại phát được, 40 Hz thì không
    sNoise(ac, X, t, { type: 'lowpass', f0: 900, f1: 220, q: 0.6, a: 0.001, peak: 0.5 * k, d: 0.5, seed: c.seed });
    for (const [dt, p] of [[0, 1], [0.028, 0.7], [0.061, 0.5]]) {                // rắc: ba nhịp vỡ dính liền, giữ độ sáng trong 0,1 giây
      sNoise(ac, out, t + dt, { f0: 2600, f1: 1900, q: 0.5, a: 0.001, peak: 0.62 * p * k, d: 0.55, seed: c.seed + dt * 900 });
      sNoise(ac, out, t + dt, { type: 'highpass', f0: 5200, q: 0.5, a: 0.001, peak: 0.42 * p * k, d: 0.5, seed: c.seed + 3 + dt * 700 });
    }
  },
  dap(ac, out, t, c) {                                        // nện sàn, rơi sàn: trầm là chính, đất đá rào theo
    const k = c.k;
    sTone(ac, out, t, { f0: 74, f1: 36, a: 0.006, peak: 0.75 * k, d: 2.0, glide: 0.25 }); sTone(ac, out, t, { type: 'triangle', f0: 160, f1: 88, a: 0.001, peak: 0.6 * k, d: 0.9, glide: 0.12 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 1100, f1: 140, q: 0.6, a: 0.001, peak: 0.55 * k, d: 1.0, seed: c.seed });
    sNoise(ac, out, t, { f0: 3200, f1: 1400, q: 0.5, a: 0.001, peak: 0.3 * k, d: 0.5, seed: c.seed + 2 });
    for (let i = 0; i < 5; i++) sNoise(ac, out, t + 0.08 + i * 0.055 + (c.seed * (i + 3) % 7) * 0.004, { f0: 1500 + (c.seed * (i + 1) % 5) * 600, q: 1.5, a: 0.001, peak: 0.14 * k * (1 - i * 0.14), d: 0.16, seed: c.seed + 7 * i });
  },
  keng(ac, out, t, c) {                                       // đao va côn bịt đồng, đao va đao: sáng, ngân ngắn, từng cặp lệch nhau vài Hz cho ra chất thép
    const k = c.k, nang = k >= 1, dai = nang ? 1.5 : 0.95;
    sNoise(ac, out, t, { f0: 3300, q: 0.7, a: 0.0008, peak: 0.7 * k, d: 0.42, seed: c.seed });
    sNoise(ac, out, t, { f0: 5800, q: 1.1, a: 0.0008, peak: 0.6 * k, d: 0.7, seed: c.seed + 5 });
    [3290, 4130, 5270, 6480, 7610].forEach((f, i) => { const j = 1 + ((c.seed * (i + 2)) % 9 - 4) * 0.006; for (const b of [0, 17 + i * 6]) sTone(ac, out, t, { f0: f * j + b, a: 0.001, peak: 0.085 * k / (1 + i * 0.25), d: dai / (1 + i * 0.18) }); });
    sTone(ac, out, t, { type: 'triangle', f0: 260, f1: 120, a: 0.001, peak: (nang ? 0.4 : 0.22) * k, d: 0.22 });
    if (nang) { sTone(ac, out, t, { f0: 84, f1: 42, a: 0.005, peak: 0.62 * k, d: 1.3, glide: 0.12 }); sNoise(ac, out, t, { f0: 2300, q: 0.5, a: 0.001, peak: 0.42 * k, d: 0.5, seed: c.seed + 9 }); }
  },
  thui(ac, out, t, c) {                                       // đấm, chạm nhẹ: bụp gọn có rắc
    const k = c.k;
    sTone(ac, out, t, { f0: 125, f1: 52, a: 0.003, peak: 0.75 * k, d: 0.75, glide: 0.08 });
    sNoise(ac, out, t, { f0: 2100, f1: 1200, q: 0.6, a: 0.001, peak: 0.55 * k, d: 0.36, seed: c.seed });
    sNoise(ac, out, t, { type: 'highpass', f0: 4800, q: 0.5, a: 0.001, peak: 0.24 * k, d: 0.28, seed: c.seed + 4 });
  },
  xoet(ac, out, t, c) {                                       // vung vũ khí: côn trầm phần phật, đao rít mảnh
    const con = c.w === 'staff', k = c.k;
    sNoise(ac, out, t, { f0: con ? 340 : 1500, f1: con ? 1300 : 5200, q: con ? 1.1 : 1.8, a: 0.035, peak: (con ? 0.62 : 0.42) * k, d: con ? 0.36 : 0.26, seed: c.seed });
    sNoise(ac, out, t, { type: 'highpass', f0: con ? 3000 : 6500, q: 0.5, a: 0.04, peak: 0.15 * k, d: 0.24, seed: c.seed + 6 });
  },
  /* đóng chữ tên chiêu (flow.danh, DC-46): Thiếu Lâm là trống cái chồng chuông chùa, Tinh Túc là đao rít lạnh */
  // cú chốt hạ (cue sfx 'chot'): trầm sâu dội hai lớp, nổ khô, đuôi chuông chùa dài. Nhạc dừng ở đây
  chot(ac, out, t, c) {
    const k = c.k; CAO = 1;
    sTone(ac, out, t, { f0: 72, f1: 27, a: 0.003, peak: 1.3 * k, d: 2.1, glide: 0.5 }); sTone(ac, crunch(ac, out, 24), t, { type: 'triangle', f0: 120, f1: 38, a: 0.002, peak: 0.34 * k, d: 0.5, glide: 0.2 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 5200, f1: 160, q: 0.5, a: 0.001, peak: 1 * k, d: 0.9, seed: c.seed }); sNoise(ac, out, t + .05, { type: 'lowpass', f0: 420, f1: 70, q: 0.6, a: 0.05, peak: 0.7 * k, d: 1.9, seed: c.seed + 5 });
    [[98, .3, 4.6], [196.6, .24, 4], [235, .17, 3.4], [295, .12, 2.8], [393, .08, 2]].forEach(([f, p, d]) => { sTone(ac, out, t + .03, { f0: f, a: 0.006, peak: p * k, d }); sTone(ac, out, t + .03, { f0: f * 1.005 + .5, a: 0.006, peak: p * .55 * k, d: d * .9 }); });
  },
  chuongchua(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 88, f1: 46, a: 0.003, peak: 0.95 * k, d: 0.75, glide: 0.16 }); sTone(ac, out, t, { type: 'triangle', f0: 190, f1: 92, a: 0.001, peak: 0.55 * k, d: 0.3, glide: 0.1 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 1800, f1: 260, q: 0.6, a: 0.001, peak: 0.5 * k, d: 0.16, seed: c.seed });
    [[110, .34, 2.6], [221.5, .3, 2.3], [264, .2, 2], [331, .16, 1.7], [443, .12, 1.3], [587, .08, .9], [890, .05, .5]].forEach(([f, p, d]) => { sTone(ac, out, t + .012, { f0: f, a: 0.004, peak: p * k, d }); sTone(ac, out, t + .012, { f0: f * 1.004 + .7, a: 0.004, peak: p * .6 * k, d: d * .9 }); });
  },
  daorit(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 96, f1: 40, a: 0.004, peak: 0.85 * k, d: 0.6, glide: 0.18 });
    sNoise(ac, out, t, { f0: 6800, f1: 3000, q: 5, a: 0.012, peak: 0.6 * k, d: 0.75, seed: c.seed }); sNoise(ac, out, t, { f0: 3900, q: 0.8, a: 0.001, peak: 0.6 * k, d: 0.1, seed: c.seed + 3 });
    for (const [f, g, p] of [[2960, 2610, .12], [3137, 2790, .1], [4690, 4180, .07], [5950, 5400, .05]]) sTone(ac, out, t + .01, { f0: f, f1: g, a: 0.02, peak: p * k, d: 1.3, glide: 1.1 });
    sTone(ac, out, t, { type: 'sawtooth', f0: 69, f1: 65, a: 0.15, peak: 0.1 * k, d: 1.1 });
  },
  // slash có ghi hitstop/shake (chém trúng mà không phải knockback)
  strike(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 220, f1: 70, a: 0.003, peak: 0.6 * k, d: 0.25 });
    sNoise(ac, out, t, { f0: 2200, f1: 600, q: 1, a: 0.002, peak: 0.5 * k, d: 0.14, seed: c.seed });
  },
  // lướt: whoosh quét xuống + phụt phản lực
  dash(ac, out, t, c) {
    sNoise(ac, out, t, { f0: 2600, f1: 500, q: 1, a: 0.02, peak: 0.42, d: 0.3, seed: c.seed });
    sNoise(ac, out, t, { type: 'highpass', f0: 5000, q: 0.5, a: 0.005, peak: 0.12, d: 0.22, seed: c.seed + 9 });
    sTone(ac, out, t, { f0: 110, f1: 55, a: 0.003, peak: 0.3, d: 0.1 });
  },
  jump(ac, out, t, c) {
    sNoise(ac, out, t, { f0: 400, f1: 1700, q: 1.2, a: 0.03, peak: 0.26, d: 0.18, seed: c.seed });
    sTone(ac, out, t, { f0: 95, f1: 60, a: 0.003, peak: 0.25, d: 0.08 });
  },
  land(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 105, f1: 42, a: 0.003, peak: 0.5 * k, d: 0.16 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 600, q: 0.7, a: 0.002, peak: 0.35 * k, d: 0.13, seed: c.seed });
  },

  /* ---- âm thanh cho thư viện chiêu ---- */
  // luân bay: tiếng vù vù quay (noise + tone rung)
  throw(ac, out, t, c) {
    for (let i = 0; i < 4; i++) sNoise(ac, out, t + i * 0.09, { f0: 700, f1: 1500, q: 2, a: 0.03, peak: 0.28 - i * 0.05, d: 0.08, seed: c.seed + i });
    sTone(ac, out, t, { type: 'triangle', f0: 300, f1: 180, a: 0.02, peak: 0.08, d: 0.4 });
  },
  catch(ac, out, t, c) {
    [1250, 2650, 3900].forEach((f, i) => sTone(ac, out, t, { f0: f, a: 0.002, peak: 0.12 / (i + 1), d: 0.18 + 0.1 / (i + 1) }));
    sNoise(ac, out, t, { type: 'highpass', f0: 3500, q: 0.7, a: 0.002, peak: 0.25, d: 0.04, seed: c.seed });
  },
  // đập đất: boom rất trầm + rầm rầm mảnh vỡ
  slam(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 110, f1: 32, a: 0.003, peak: 1.0 * k, d: 0.6, glide: 0.4 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 1800, f1: 120, q: 0.7, a: 0.002, peak: 0.8 * k, d: 0.5, seed: c.seed });
    for (let i = 0; i < 5; i++) sNoise(ac, out, t + 0.06 + i * 0.05, { f0: 900 + i * 250, q: 3, a: 0.002, peak: 0.12 * k, d: 0.05, seed: c.seed + 7 * i });
    sTone(ac, crunch(ac, out, 50), t, { type: 'square', f0: 60, f1: 38, a: 0.002, peak: 0.2 * k, d: 0.25 });
  },
  // nổ kết liễu: boom dài + noise trắng tắt chậm + ánh "shimmer" cao
  nova(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 90, f1: 26, a: 0.004, peak: 1.0 * k, d: 1.4, glide: 0.9 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 6000, f1: 200, q: 0.5, a: 0.003, peak: 0.85 * k, d: 1.2, seed: c.seed });
    sTone(ac, crunch(ac, out, 60), t, { type: 'sawtooth', f0: 70, f1: 30, a: 0.003, peak: 0.25 * k, d: 0.5 });
    [2200, 3300, 4400].forEach((f, i) => sTone(ac, out, t + 0.05, { f0: f, f1: f * 1.5, a: 0.05, peak: 0.05, d: 1.0 + i * 0.2 }));
  },
  // tia sét lúc giằng co
  zap(ac, out, t, c) {
    const f = 300 + (c.seed % 7) * 90;
    sTone(ac, out, t, { type: 'square', f0: f * 3, f1: f, a: 0.002, peak: 0.1 * c.k, d: 0.09 });
    sNoise(ac, out, t, { type: 'highpass', f0: 2500, q: 0.8, a: 0.002, peak: 0.3 * c.k, d: 0.1, seed: c.seed });
  },
  punch(ac, out, t, c) {
    const k = c.k;
    sTone(ac, out, t, { f0: 190, f1: 60, a: 0.002, peak: 0.7 * k, d: 0.16 });
    sNoise(ac, out, t, { f0: 1600, f1: 500, q: 1, a: 0.001, peak: 0.45 * k, d: 0.07, seed: c.seed });
  },
  // tụ lực: tone dâng lên có rung
  charge(ac, out, t, c) {
    sTone(ac, out, t, { type: 'sawtooth', f0: 90, f1: 520, a: 0.15, peak: 0.07, d: 0.55, glide: 0.7 });
    sTone(ac, out, t, { type: 'sine', f0: 180, f1: 1040, a: 0.15, peak: 0.08, d: 0.55, glide: 0.7 });
    sNoise(ac, out, t, { f0: 400, f1: 3000, q: 2, a: 0.3, peak: 0.18, d: 0.4, seed: c.seed });
  },
  fall(ac, out, t, c) {
    sTone(ac, out, t, { f0: 95, f1: 38, a: 0.003, peak: 0.75 * c.k, d: 0.3 });
    sNoise(ac, out, t, { type: 'lowpass', f0: 900, f1: 200, q: 0.7, a: 0.003, peak: 0.5 * c.k, d: 0.3, seed: c.seed });
  },
  // tiếng kiếm "xoẹt" ngân khi ăn mừng
  shing(ac, out, t, c) {
    sNoise(ac, out, t, { type: 'highpass', f0: 5000, q: 0.6, a: 0.01, peak: 0.2, d: 0.15, seed: c.seed });
    [2400, 3600, 5100].forEach((f, i) => sTone(ac, out, t + 0.02, { f0: f, a: 0.005, peak: 0.09 / (i + 1), d: 0.9 }));
  },
};

// bộ tiếng võ thuật thay tiếng game: cue cũ → tiếng mới
const TIENG_VO = { hit: 'dam', slam: 'dap', clash: 'keng', punch: 'thui', slash: 'xoet' };
/* không gian rừng: tiếng vang ngắn tự sinh, cho đuôi tiếng đòn dài như video mẫu mà không cụt */
function rungVang(ac, out) {
  const n = Math.round(ac.sampleRate * 1.3), b = ac.createBuffer(2, n, ac.sampleRate); let s = 4242;
  for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lo = 0; for (let i = 0; i < n; i++) { s = (s * 1664525 + 1013904223) >>> 0; const u = i / ac.sampleRate, x = (s / 2147483648 - 1) * Math.exp(-u / .2) * (u < .012 ? 0 : 1); lo += (x - lo) * (.75 - .5 * Math.min(1, u / .5)); d[i] = lo; } }
  const c = ac.createConvolver(), g = ac.createGain(); c.buffer = b; g.gain.value = .34; c.connect(g).connect(out); return c;
}
/* master chain: input → compressor (cho lực) → gain (âm lượng) → dest */
function buildChain(ac, dest, vol) {
  const input = ac.createGain();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4;
  comp.attack.value = 0.002; comp.release.value = 0.15;
  const gain = ac.createGain(); gain.gain.value = vol;
  input.connect(comp).connect(gain).connect(dest);
  const vang = rungVang(ac, input), nhac = ac.createGain(); nhac.connect(input);      // nhac: nhạc đi riêng một đường để nhún xuống khi có đòn nặng
  return { input, gain, vang, nhac };
}
function playCue(ac, out, t, c, vang = null, nhac = null) {
  if (VO_THAT[c.type]) { const p = ac.createStereoPanner(); p.pan.value = clamp(c.pan, -1, 1) * .6; p.connect(out); if (vang && !/gio|buoc|cho|ko|rong|v_ho/.test(c.type)) { const v = ac.createGain(); v.gain.value = c.type === 'v_ko' ? 1.1 : /nang|cho|het/.test(c.type) ? .75 : c.k < .62 ? .2 : .4; p.connect(v).connect(vang); } phatVo(ac, p, t, c); return; }
  const fn = SYNTH[c.vo && TIENG_VO[c.type] || c.type]; if (!fn) return;
  const p = ac.createStereoPanner(); p.pan.value = clamp(c.pan, -1, 1); if (c.vo) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 7600; f.Q.value = .4; p.connect(f).connect(out); } else p.connect(out); if (c.vo && vang && c.type !== 'slash') p.connect(vang);
  if (c.vo && nhac && (c.type === 'hit' || (c.type === 'clash' || c.type === 'slam') && c.k >= 1)) { const g = nhac.gain; g.setTargetAtTime(.5, t, .008); g.setTargetAtTime(1, t + .12, .13); }   // nhạc nhường chỗ 0,1 giây cho cú đòn
  const n = Math.sin((c.seed || 0) * 12.9898 + c.type.length * 78.233 + (c.pan || 0) * 37.7) * 43758.5453; CAO = 0.9 + 0.25 * (n - Math.floor(n));
  try { fn(ac, p, t, c); } finally { CAO = 1; }
}
/* gió rừng tre chạy suốt phim (music.gio = độ lớn): hai dải gió trầm lên xuống chậm và tiếng lá xào xạc */
function windBed(ac, out, level) {
  const g = ac.createGain(), L = []; g.gain.value = level; g.connect(out);
  const len = ac.sampleRate * 7, b = ac.createBuffer(1, len, ac.sampleRate), d = b.getChannelData(0); let s = 777;
  for (let i = 0; i < len; i++) { s = (s * 1664525 + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; }
  for (let i = 0; i < 4800; i++) { const u = i / 4800; d[len - 4800 + i] = d[len - 4800 + i] * Math.sqrt(1 - u) + d[i] * Math.sqrt(u); }   // nối vòng không lộ mối
  for (const [type, f, q, k, lfo, sau] of [['bandpass', 320, .7, 1, .11, .55], ['bandpass', 640, .9, .45, .17, .7], ['highpass', 3600, .5, .1, .23, .85]]) {
    const src = ac.createBufferSource(), fl = ac.createBiquadFilter(), v = ac.createGain(), o = ac.createOscillator(), m = ac.createGain();
    src.buffer = b; src.loop = true; src.loopStart = .1; fl.type = type; fl.frequency.value = f; fl.Q.value = q; v.gain.value = k; o.frequency.value = lfo; m.gain.value = k * sau;
    o.connect(m).connect(v.gain); src.connect(fl).connect(v).connect(g); src.start(0, f % 5); o.start(); L.push(src, o);
  }
  return { stop() { for (const x of L) try { x.stop(); } catch (_) {} g.disconnect(); } };
}


/* ---------------- NHẠC NỀN (tổng hợp, không file) ----------------
   sc.music = { bpm: 150, acts: [{ t: 0, lvl: 1 }, { t: 15, lvl: 2 }, { t: 40, lvl: 3 }], end: 60 } — t = giây VIDEO.
   lvl 0: nghỉ, giữ đuôi nốt trước · lvl 1: trống + bass nhẹ · lvl 2: + hi-hat dày, bass dồn · lvl 3 (cao trào): + lead arpeggio, trống dồn. */
const BGM_BASS = [45, 45, 48, 43];                                          // A2 A2 C3 G2 (midi)
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);
/* Nhạc võ hiệp (music.kieu = 'vo'): taiko và shime giữ nhịp, trống nền A1 + E2, tỳ bà gảy ngũ cung (lvl 2), sáo ngân (lvl 3), cồng khi đổi hồi.
   music.nhan = [{t, k, lang}] (giây video, exporter tự lấy từ tiếng đòn): mỗi cú trúng một tiếng taiko lớn đúng khung chạm; lang: im 0,3 s trước cú nặng đứng riêng. */
const NGU_CUNG = [57, 60, 62, 64, 67, 69, 72, 74];                         // A C D E G A C D
function scheduleVo(ac, out, music, from, until, at0, g0 = null) {
  const bpm = music.bpm || 138, beat = 60 / bpm, end = Math.min(until, music.end || until), N = music.nhan || [];
  const lvlAt = t => { let l = 1; for (const A of (music.acts || [])) if (t >= A.t) l = A.lvl; return l; };
  const g = g0 || ac.createGain(); if (!g0) { g.gain.value = music.vol ?? 0.5; g.connect(out); }
  if (music.kieu === 'co') { scheduleCo(ac, g, music, from, end, at0, lvlAt); return g; }
  const lang = t => N.some(n => n.lang && t > n.t - .32 && t < n.t - .01);
  const NEO = [0, ...N.filter(n => n.neo).map(n => n.t)];                    // mốc nhịp: cú đập đứng riêng mở lại ô nhịp, nên phách mạnh rơi đúng khung chạm
  for (let j = 0; j < NEO.length; j++) for (let i = Math.max(0, Math.ceil((from - NEO[j]) / (beat / 4))); NEO[j] + i * beat / 4 < Math.min(end, (NEO[j + 1] ?? Infinity) - .06); i++) {
    const t = NEO[j] + i * beat / 4, T = at0 + (t - from), lv = lvlAt(t), step = i % 16, bar = Math.floor(i / 16) + j;
    if (lv === 0 || lang(t)) continue;
    const TAIKO = lv >= 3 ? [0, 3, 6, 8, 10, 11, 14] : lv >= 2 ? [0, 6, 10, 12] : [0, 10];
    if (TAIKO.includes(step)) { const nhan = step === 0 || step === 8; sTone(ac, g, T, { type: 'triangle', f0: nhan ? 100 : 120, f1: 52, a: 0.004, peak: nhan ? 0.5 : 0.3, d: 0.4 }); sNoise(ac, g, T, { type: 'lowpass', f0: 800, q: 0.7, a: 0.002, peak: nhan ? 0.22 : 0.12, d: 0.1 }); }
    if (lv >= 2 && step % 2 === 1) sNoise(ac, g, T, { type: 'bandpass', f0: 2600, q: 2, a: 0.001, peak: step % 4 === 3 ? 0.07 : 0.04, d: 0.05 });   // shime
    if (step === 0) { sTone(ac, g, T, { type: 'sine', f0: midiHz(33), a: 0.08, peak: 0.16, d: beat * 3.6 }); sTone(ac, g, T, { type: 'sine', f0: midiHz(40), a: 0.1, peak: 0.07, d: beat * 3.4 }); }   // trống nền
    if (lv >= 2 && [0, 3, 6, 8, 11, 14].includes(step)) { const m = NGU_CUNG[(bar * 3 + [0, 3, 6, 8, 11, 14].indexOf(step) * (bar % 2 ? 2 : 1)) % NGU_CUNG.length]; sTone(ac, g, T, { type: 'triangle', f0: midiHz(m + 12), f1: midiHz(m + 12) * 0.995, a: 0.002, peak: 0.07, d: 0.22 }); }   // tỳ bà gảy
    if (lv >= 3 && step === 0 && bar % 2 === 0) { const m = NGU_CUNG[(bar / 2) % 5 + 2] + 12; sTone(ac, g, T, { type: 'sine', f0: midiHz(m) * 0.985, f1: midiHz(m), a: 0.12, peak: 0.05, d: beat * 6 }); }   // sáo ngân, vuốt lên nốt
  }
  for (const A of (music.acts || [])) if (A.t > 0 && A.t >= from && A.t < end) { const T = at0 + (A.t - from); sTone(ac, g, T, { type: 'sine', f0: 98, f1: 92, a: 0.01, peak: 0.3, d: 2.6 }); sTone(ac, g, T, { type: 'sine', f0: 147, f1: 140, a: 0.01, peak: 0.12, d: 2.2 }); sNoise(ac, g, T, { type: 'lowpass', f0: 500, q: 0.5, a: 0.01, peak: 0.12, d: 1.4 }); }   // cồng đổi hồi
  for (const n of N) if (n.t >= from && n.t < end) {                         // nện theo đòn
    trongNhan(ac, g, at0 + (n.t - from), n.k >= 1.25);
  }
  return g;
}
/* Nhạc cổ phong (music.kieu = 'co', DC-47): đàn tranh gảy ngũ cung La thứ, đàn kéo ngân có rung, trống cái, trống nhỏ dồn. Nhạc kết ở music.chot (giây video), sau đó chỉ còn gió và đuôi chuông.
   acts[].lvl: 1 thưa, dạo · 2 giục, dồn · 3 cao trào · 4 bi, chỉ đàn kéo và vài tiếng đàn tranh (lúc quỵ gối) · 5 dâng dần tới hết đoạn · 6 bung hết cỡ (tung tuyệt kỹ) · 0 nghỉ hẳn, chỉ còn gió và chuông. */
function danTranh(ac, g, T, m, p, d = 1.1) {                                 // dây gảy: thân tam giác tắt nhanh, hai họa âm, cú móng khô, vuốt nhẹ lên nốt
  const f = midiHz(m); sTone(ac, g, T, { type: 'triangle', f0: f * 1.012, f1: f, a: .002, peak: p, d, glide: .05 }); sTone(ac, g, T, { f0: f * 2.003, a: .001, peak: p * .42, d: d * .45 }); sTone(ac, g, T, { f0: f * 3.01, a: .001, peak: p * .2, d: d * .2 });
  sNoise(ac, g, T, { f0: 3200, q: 1.5, a: .001, peak: p * .5, d: .018 });
}
function danKeo(ac, g, T, m, p, d, m0 = m) {                                 // đàn kéo: răng cưa qua lọc trầm, vào chậm, luyến từ nốt trước, rung tăng dần
  const o = ac.createOscillator(), f = ac.createBiquadFilter(), e = ac.createGain(), v = ac.createOscillator(), vg = ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(midiHz(m0), T); o.frequency.exponentialRampToValueAtTime(midiHz(m), T + .12); f.type = 'lowpass'; f.frequency.value = 1500; f.Q.value = 1.4;
  v.frequency.value = 5.4; vg.gain.setValueAtTime(0, T); vg.gain.linearRampToValueAtTime(midiHz(m) * .011, T + Math.min(.6, d * .6)); v.connect(vg).connect(o.frequency);
  e.gain.setValueAtTime(0, T); e.gain.linearRampToValueAtTime(p, T + Math.min(.22, d * .3)); e.gain.setValueAtTime(p, T + d * .72); e.gain.linearRampToValueAtTime(0, T + d);
  o.connect(f).connect(e).connect(g); o.start(T); v.start(T); o.stop(T + d + .05); v.stop(T + d + .05);
}
function scheduleCo(ac, g, music, from, until, at0, lvlAt) {
  const beat = 60 / (music.bpm || 132), s = beat / 4, end = Math.min(until, music.chot ?? until), A = music.acts || [];
  const TRANH = [[69,0,72,74,76,0,74,72,69,0,67,69,64,0,67,0],[69,0,72,74,76,79,76,74,72,0,74,72,69,67,64,0],[76,0,79,76,74,0,76,74,72,74,72,69,67,0,69,0],[64,67,69,0,72,69,67,0,64,0,62,64,57,0,0,0]];   // bốn câu đàn tranh, mỗi câu một ô nhịp
  const KEO = [[69,4],[76,3],[74,1],[72,4],[67,4],[69,3],[72,1],[74,2],[76,2],[69,4]], DAI = KEO.reduce((n, q) => n + q[1], 0);             // câu đàn kéo, tính bằng phách
  for (let i = Math.ceil(from / s - 1e-6); i * s < end; i++) {
    const t = i * s, T = at0 + (t - from), lv = lvlAt(t), k = i % 16, o = Math.floor(i / 16), act = A.filter(q => q.t <= t).pop(), ke = A.find(q => q.t > t)?.t ?? end, u = act ? Math.min(1, (t - act.t) / Math.max(1, ke - act.t)) : 0;
    if (!lv) continue;
    const bi = lv === 4, day = lv === 5 ? .35 + .65 * u : lv === 6 ? 1.1 : 1;
    const n = TRANH[o % 4][k]; if (n && (!bi || k % 8 === 0) && (lv !== 1 || k % 2 === 0)) { danTranh(ac, g, T, bi ? n - 12 : n, (bi ? .17 : .15) * (k % 4 ? .75 : 1) * day, bi ? 2 : .9); if (lv >= 3 && !bi && k % 4 === 0) danTranh(ac, g, T, n - 12, .1 * day, .7); }
    if (lv >= 2 && !bi && (k % 2 === 0 || lv >= 3)) sNoise(ac, g, T, { f0: k % 4 ? 2100 : 1500, q: 2.2, a: .001, peak: (k % 4 ? .05 : .11) * day, d: .045 });       // trống nhỏ giục
    const CAI = bi ? [0] : lv === 6 ? [0, 2, 4, 6, 8, 10, 12, 14] : lv === 5 ? (u > .6 ? [0, 2, 4, 6, 8, 10, 12, 14] : u > .3 ? [0, 4, 8, 12] : [0, 8]) : lv >= 3 ? [0, 3, 6, 8, 11, 14] : lv === 2 ? [0, 6, 8, 14] : [0, 10];
    if (CAI.includes(k)) { const to = k % 8 === 0; sTone(ac, g, T, { f0: to ? 104 : 124, f1: to ? 46 : 60, a: .003, peak: (to ? .62 : .34) * (bi ? .6 : day), d: to ? .55 : .3, glide: .1 }); sNoise(ac, g, T, { type: 'lowpass', f0: 900, f1: 300, q: .6, a: .002, peak: (to ? .24 : .12) * (bi ? .5 : day), d: .09 }); }
    if (k === 0) { sTone(ac, g, T, { f0: midiHz(33), a: .1, peak: .15 * day, d: beat * 3.7 }); sTone(ac, g, T, { type: 'triangle', f0: midiHz([45, 45, 48, 43][o % 4]), a: .06, peak: .07 * day, d: beat * 3.5 }); }
    if (k % 4 === 0 && lv >= 2) { let b = (i / 4) % DAI, j = 0; while (b >= KEO[j][1]) b -= KEO[j++][1]; if (b === 0) danKeo(ac, g, T, KEO[j][0] - (bi ? 12 : 0), (bi ? .13 : lv === 2 ? .045 : .075) * day, Math.min(KEO[j][1] * beat, Math.max(.3, end - t)), KEO[(j + KEO.length - 1) % KEO.length][0] - (bi ? 12 : 0)); }
  }
  for (const n of music.nhan || []) if (n.t >= from && n.t < end - .1) trongNhan(ac, g, at0 + (n.t - from), n.k >= 1.25);
  for (const q of A) if (q.t > 0 && q.t >= from && q.t < end) { const T = at0 + (q.t - from); [98, 147, 233, 311].forEach((f, j) => sTone(ac, g, T, { f0: f, f1: f * .97, a: .008, peak: [.26, .12, .06, .04][j], d: 2.6 - j * .4 })); }   // cồng đổi đoạn
}
function trongNhan(ac, g, T, to) {                                           // tiếng taiko lớn nện theo đòn
  {
    sTone(ac, g, T, { type: 'triangle', f0: 90, f1: 36, a: 0.003, peak: to ? 0.85 : 0.55, d: to ? 0.8 : 0.5 }); sNoise(ac, g, T, { type: 'lowpass', f0: 700, q: 0.6, a: 0.002, peak: to ? 0.35 : 0.2, d: 0.25 });
    if (to) sNoise(ac, g, T + 0.01, { type: 'highpass', f0: 4500, q: 0.4, a: 0.004, peak: 0.12, d: 0.9 });   // chũm chọe
  }
}
function scheduleBgm(ac, out, music, from, until, at0, g0 = null) {   // lên lịch nốt trong [from, until) — GỌI THEO CỬA SỔ NGẮN (vài giây): hàng nghìn node cùng lúc làm audio thread nghẹt
  if (music.kieu === 'vo' || music.kieu === 'co') return scheduleVo(ac, out, music, from, until, at0, g0);
  const bpm = music.bpm || 150, beat = 60 / bpm, end = Math.min(until, music.end || until);
  const lvlAt = t => { let l = 1; for (const A of (music.acts || [])) if (t >= A.t) l = A.lvl; return l; };
  const g = g0 || ac.createGain(); if (!g0) { g.gain.value = music.vol ?? 0.55; g.connect(out); }
  const first = Math.ceil(from / (beat / 4));
  for (let i = first; i * beat / 4 < end; i++) {
    const t = i * beat / 4, T = at0 + (t - from), lv = lvlAt(t), step = i % 16, bar = Math.floor(i / 16);
    if (lv === 0) continue;
    if (step % 4 === 0 || (lv >= 3 && step % 4 === 2 && step === 10)) {                       // kick
      sTone(ac, g, T, { type: 'sine', f0: 160, f1: 42, a: 0.002, peak: 0.55, d: 0.22 }); }
    if ((step === 0 || step === 6 || (lv >= 2 && step === 11)) ) {                            // TAIKO (trống lớn Nhật): thân trầm + mặt da
      sTone(ac, g, T, { type: 'triangle', f0: 95, f1: 55, a: 0.004, peak: 0.42, d: 0.42 });
      sNoise(ac, g, T, { type: 'lowpass', f0: 900, q: 0.7, a: 0.002, peak: 0.25, d: 0.12 }); }
    if (step === 4 || step === 12) sNoise(ac, g, T, { type: 'bandpass', f0: 1800, q: 0.8, a: 0.002, peak: lv >= 2 ? 0.32 : 0.22, d: 0.14 });   // snare
    if (lv >= 2 || step % 4 === 2) sNoise(ac, g, T, { type: 'highpass', f0: 7000, q: 0.5, a: 0.001, peak: step % 4 === 2 ? 0.08 : 0.04, d: 0.04 });   // hi-hat
    if (step % (lv >= 2 ? 2 : 4) === 0) {                                                    // bass
      const m = BGM_BASS[bar % 4] + (step % 8 === 6 ? 12 : 0);
      sTone(ac, g, T, { type: 'sawtooth', f0: midiHz(m), a: 0.005, peak: 0.12, d: beat / (lv >= 2 ? 2.2 : 1.2) }); }
    if (lv >= 3) {                                                                          // lead arpeggio (cao trào)
      const arp = [0, 3, 7, 10, 12, 10, 7, 3][step % 8], m = BGM_BASS[bar % 4] + 24 + arp;
      sTone(ac, g, T, { type: 'square', f0: midiHz(m), a: 0.003, peak: 0.045, d: beat / 4.5 }); }
  }
  return g;
}

const AudioFX = {
  ac: null, chain: null, enabled: true, volume: 0.8,

  /* phải gọi trong 1 thao tác người dùng (click/phím) vì chính sách autoplay */
  ensure() {
    if (!this.ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ac = new AC({ latencyHint: 'interactive' });
      this.chain = buildChain(this.ac, this.ac.destination, this.volume);
    }
    if (this.ac.state === 'suspended') this.ac.resume();
    return this.ac;
  },
  get ready() { return !!this.ac && this.ac.state === 'running'; },
  setVolume(v) { this.volume = v; if (this.chain) this.chain.gain.gain.value = v; },
  /* nhạc nền khi xem trực tiếp: đồng bộ theo thời gian video; dừng khi pause / tua */
  bgmSync(music, videoT, playing) {
    if (!music || !this.ready || !playing) { if (this.gio) { this.gio.stop(); this.gio = null; } if (this.bgm) { try { this.bgm.disconnect(); } catch (_) {} this.bgm = null; } return; }
    const now = this.ac.currentTime; this.vo = music.kieu === 'vo' || music.kieu === 'co'; this.chot = music.chot ?? Infinity;
    if (music.gio && !this.gio) this.gio = windBed(this.ac, this.chain.input, music.gio);
    if (this.bgm && Math.abs((now - this.bgmT0) - videoT) < 0.2) {                      // đang khớp: nạp thêm cửa sổ kế tiếp khi sắp hết
      if (videoT + 1.5 > this.bgmUpTo) { scheduleBgm(this.ac, this.chain.nhac, music, this.bgmUpTo, this.bgmUpTo + 3, this.bgmT0 + this.bgmUpTo, this.bgm); this.bgmUpTo += 3; }
      return;
    }
    if (this.bgm) { try { this.bgm.disconnect(); } catch (_) {} }
    this.bgmT0 = now - videoT;
    this.bgm = scheduleBgm(this.ac, this.chain.nhac, music, videoT, videoT + 3, now + 0.02); this.bgmUpTo = videoT + 3;
  },
  play(cue) {
    if (!this.enabled || !this.ready) return;
    if (cue.type === 'im') { const g = this.bgm?.gain, t = this.ac.currentTime; if (g) { const v = g.value; g.setValueAtTime(0, t); g.setValueAtTime(v, t + cue.dai); } return; }
    const t = this.ac.currentTime + 0.005; playCue(this.ac, this.chain.input, t, cue, this.chain.vang, this.chain.nhac);
    if (this.bgm && this.vo && (cue.type === 'hit' || cue.type === 'clash' && cue.k >= 1.2) && t - this.bgmT0 < this.chot - .1 && t - (this.tNhan || -1) > .15) { this.tNhan = t; trongNhan(this.ac, this.bgm, t, cue.k >= 1.25); }   // xem trực tiếp cũng có trống nện theo đòn
  },
  /* dựng nguyên track cho exporter */
  async renderOffline(cues, seconds, sampleRate = 48000, music = null) {
    const oac = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
    const ch = buildChain(oac, oac.destination, this.volume);
    const WIN = 2, sorted = cues.slice().sort((p, q) => p.frame - q.frame); let ci = 0, g = null;
    if (music && (music.kieu === 'vo' || music.kieu === 'co')) {                                          // nhạc võ hiệp: lấy cú trúng từ tiếng đòn, kéo nhạc tới hết video (giờ video có thêm khung khựng)
      const nhan = [];
      for (const c of sorted) { const t = c.frame * DT, to = c.type === 'hit' || (c.type === 'slam' && c.k >= 1.3) || (c.type === 'clash' && c.k >= 1.2); if (!to) continue; const L = nhan[nhan.length - 1]; if (L && t - L.t < .15) { L.k = Math.max(L.k, c.k); continue; } nhan.push({ t, k: c.k, lang: !L || t - L.t > 1.0, neo: !!music.neo && c.k >= 1 && (!L || t - L.t > .8) }); }
      music = { ...music, nhan, end: seconds };
    }
    const fill = (t0, t1) => {                                                    // nạp 1 cửa sổ [t0, t1): nhạc nền + tiếng đòn
      if (music) g = scheduleBgm(oac, ch.nhac, music, t0, Math.min(t1, seconds), t0, g);
      while (ci < sorted.length && sorted[ci].frame * DT < t1) { playCue(oac, ch.input, sorted[ci].frame * DT, sorted[ci], ch.vang, ch.nhac); ci++; }
    };
    fill(0, WIN);
    if (music?.gio) windBed(oac, ch.input, music.gio);
    if (g) for (const c of sorted) if (c.type === 'im') { const t = c.frame * DT, v = music.vol ?? 0.5; g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(0, t + .015); g.gain.setValueAtTime(0, t + c.dai); g.gain.linearRampToValueAtTime(v, t + c.dai + .01); }   // nhạc tắt hẳn trước tuyệt chiêu
    for (let t = WIN; t < seconds; t += WIN) {                                    // tạm dừng trước mỗi cửa sổ → nạp tiếp (không dựng cả bài 1 lần)
      const T = t;
      oac.suspend(Math.max(0, T - 0.5)).then(() => { fill(T, T + WIN); oac.resume(); });
    }
    const buf = await oac.startRendering(); let dinh = 0;                        // đỉnh vượt -0,5 dB thì hạ cả bài, không để vỡ tiếng
    for (let ch = 0; ch < 2; ch++) for (const v of buf.getChannelData(ch)) dinh = Math.max(dinh, Math.abs(v));
    if (dinh > .944) for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch), m = .944 / dinh; for (let i = 0; i < d.length; i++) d[i] *= m; }
    return buf;
  },
};
