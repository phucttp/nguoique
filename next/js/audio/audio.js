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
function sNoise(ac, out, t, o) {
  const { type = 'bandpass', f0 = 1000, f1 = f0, q = 1, a = 0.01, peak = 0.5, d = 0.2, seed = 0 } = o;
  const src = ac.createBufferSource(); src.buffer = noiseBuffer(ac); src.loop = true;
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
  const { type = 'sine', f0 = 440, f1 = f0, a = 0.005, peak = 0.3, d = 0.2, glide = a + d } = o;
  const osc = ac.createOscillator(); osc.type = type;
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

/* master chain: input → compressor (cho lực) → gain (âm lượng) → dest */
function buildChain(ac, dest, vol) {
  const input = ac.createGain();
  const comp = ac.createDynamicsCompressor();
  comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 4;
  comp.attack.value = 0.002; comp.release.value = 0.15;
  const gain = ac.createGain(); gain.gain.value = vol;
  input.connect(comp).connect(gain).connect(dest);
  return { input, gain };
}
function playCue(ac, out, t, c) {
  const fn = SYNTH[c.type]; if (!fn) return;
  const p = ac.createStereoPanner(); p.pan.value = clamp(c.pan, -1, 1); p.connect(out);
  fn(ac, p, t, c);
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
  const lang = t => N.some(n => n.lang && t > n.t - .32 && t < n.t - .01);
  const first = Math.ceil(from / (beat / 4));
  for (let i = first; i * beat / 4 < end; i++) {
    const t = i * beat / 4, T = at0 + (t - from), lv = lvlAt(t), step = i % 16, bar = Math.floor(i / 16);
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
    const T = at0 + (n.t - from), to = n.k >= 1.25;
    sTone(ac, g, T, { type: 'triangle', f0: 90, f1: 36, a: 0.003, peak: to ? 0.85 : 0.55, d: to ? 0.8 : 0.5 }); sNoise(ac, g, T, { type: 'lowpass', f0: 700, q: 0.6, a: 0.002, peak: to ? 0.35 : 0.2, d: 0.25 });
    if (to) sNoise(ac, g, T + 0.01, { type: 'highpass', f0: 4500, q: 0.4, a: 0.004, peak: 0.12, d: 0.9 });   // chũm chọe
  }
  return g;
}
function scheduleBgm(ac, out, music, from, until, at0, g0 = null) {   // lên lịch nốt trong [from, until) — GỌI THEO CỬA SỔ NGẮN (vài giây): hàng nghìn node cùng lúc làm audio thread nghẹt
  if (music.kieu === 'vo') return scheduleVo(ac, out, music, from, until, at0, g0);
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
    if (!music || !this.ready || !playing) { if (this.bgm) { try { this.bgm.disconnect(); } catch (_) {} this.bgm = null; } return; }
    const now = this.ac.currentTime;
    if (this.bgm && Math.abs((now - this.bgmT0) - videoT) < 0.2) {                      // đang khớp: nạp thêm cửa sổ kế tiếp khi sắp hết
      if (videoT + 1.5 > this.bgmUpTo) { scheduleBgm(this.ac, this.chain.input, music, this.bgmUpTo, this.bgmUpTo + 3, this.bgmT0 + this.bgmUpTo, this.bgm); this.bgmUpTo += 3; }
      return;
    }
    if (this.bgm) { try { this.bgm.disconnect(); } catch (_) {} }
    this.bgmT0 = now - videoT;
    this.bgm = scheduleBgm(this.ac, this.chain.input, music, videoT, videoT + 3, now + 0.02); this.bgmUpTo = videoT + 3;
  },
  play(cue) {
    if (!this.enabled || !this.ready) return;
    playCue(this.ac, this.chain.input, this.ac.currentTime + 0.005, cue);
  },
  /* dựng nguyên track cho exporter */
  async renderOffline(cues, seconds, sampleRate = 48000, music = null) {
    const oac = new OfflineAudioContext(2, Math.ceil(seconds * sampleRate), sampleRate);
    const ch = buildChain(oac, oac.destination, this.volume);
    const WIN = 2, sorted = cues.slice().sort((p, q) => p.frame - q.frame); let ci = 0, g = null;
    if (music && music.kieu === 'vo') {                                          // nhạc võ hiệp: lấy cú trúng từ tiếng đòn, kéo nhạc tới hết video (giờ video có thêm khung khựng)
      const nhan = [];
      for (const c of sorted) { const t = c.frame * DT, to = c.type === 'hit' || (c.type === 'slam' && c.k >= 1.3) || (c.type === 'clash' && c.k >= 1.2); if (!to) continue; const L = nhan[nhan.length - 1]; if (L && t - L.t < .15) { L.k = Math.max(L.k, c.k); continue; } nhan.push({ t, k: c.k, lang: !L || t - L.t > 1.0 }); }
      music = { ...music, nhan, end: seconds };
    }
    const fill = (t0, t1) => {                                                    // nạp 1 cửa sổ [t0, t1): nhạc nền + tiếng đòn
      if (music) g = scheduleBgm(oac, ch.input, music, t0, Math.min(t1, seconds), t0, g);
      while (ci < sorted.length && sorted[ci].frame * DT < t1) { playCue(oac, ch.input, sorted[ci].frame * DT, sorted[ci]); ci++; }
    };
    fill(0, WIN);
    for (let t = WIN; t < seconds; t += WIN) {                                    // tạm dừng trước mỗi cửa sổ → nạp tiếp (không dựng cả bài 1 lần)
      const T = t;
      oac.suspend(Math.max(0, T - 0.5)).then(() => { fill(T, T + WIN); oac.resume(); });
    }
    return oac.startRendering();
  },
};
