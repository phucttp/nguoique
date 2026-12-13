'use strict';
/* Stickman Shorts Engine — math.js: hằng số, easing, RNG, màu, 2-Bone IK */

const W = 1080, H = 1920, DT = 1 / 60, TAU = Math.PI * 2;

/* ---------------- math & easing ---------------- */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const clamp01 = v => clamp(v, 0, 1);
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (p, a, b) => clamp01((p - a) / (b - a));
const bump = (p, a, b) => Math.sin(Math.PI * seg(p, a, b));          // 0 → 1 → 0
const wrapAngle = a => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;
const Ease = {
  linear: t => t,
  easeOutExpo: t => t >= 1 ? 1 : 1 - Math.pow(2, -10 * t),
  easeInOutCubic: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
  easeInOutSine: t => -(Math.cos(Math.PI * t) - 1) / 2,
  easeOutBack: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
  easeOutCubic: t => 1 - Math.pow(1 - t, 3),
};
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function hexToRgb(h) {
  h = h.replace('#', '');
  if (h.length === 3) h = h.split('').map(c => c + c).join('');
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

/* ---------------- 2-bone IK ----------------
   A = khớp gốc (vai / hông), T = đích (bàn tay / bàn chân)
   bend = +1 / -1 chọn phía gập của khớp giữa (khuỷu / gối).
   Trả về khớp giữa J và điểm cuối E thực sự với tới (đã clamp theo tầm với). */
function ik2(ax, ay, tx, ty, l1, l2, bend) {
  const dx = tx - ax, dy = ty - ay;
  const d = Math.hypot(dx, dy);
  const dc = clamp(d, Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const a = Math.atan2(dy, dx);
  const cosA = clamp((l1 * l1 + dc * dc - l2 * l2) / (2 * l1 * dc), -1, 1);
  const ja = a + bend * Math.acos(cosA);                  // định lý cosin
  return {
    j: { x: ax + Math.cos(ja) * l1, y: ay + Math.sin(ja) * l1 },
    e: { x: ax + Math.cos(a) * dc, y: ay + Math.sin(a) * dc },
  };
}
