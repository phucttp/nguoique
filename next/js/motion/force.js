'use strict';

// Lực của đòn trong luồng câu đòn. Điểm chạm đứng yên, chỉ phân bố lại thời gian quanh nó.
const Force = (() => {
  const HOLD = {light:.25, medium:.55, heavy:.9};    // càng lớn thì ghìm lấy đà càng lâu và bung càng nhanh
  const LEAD = .07;                                   // giây hông và chân đi trước tay, vũ khí
  const HIPS = ['pelvisH','lean','fFx','fFy','fBx','fBy'];

  const active = (w,m) => Blend.on(w) && !!m.ev?.target && !!m.ev.hit && !m.def.guard;
  function contactAt(m) {
    if (m.contactP != null) return m.contactP;
    const M = m.def.mocap;
    return m.contactP = M ? (M.tr.meta?.hit != null ? (M.tr.meta.hit-M.from)/(M.to-M.from) : 0) : impactFrac(m.def.key);
  }
  function time(w,m,p) {
    if (!active(w,m)) return p;
    const c = contactAt(m);
    if (!(c > .1) || p >= c) return p;
    const q = p/c;
    return c*(q-(HOLD[m.ev.strength] || HOLD.medium)*q*q*(1-q));
  }
  function lead(w,m,p,I,P) {
    if (!active(w,m) || m.def.ink) return;
    const early = sampleKeys(m.def.keys,Math.min(1,p+LEAD/m.dur),I);
    for (const k of HIPS) P[k] = early[k];
    if (m.def.composed) Accent.swing(m.def.keys,p,I,P);
  }
  return {time, lead};
})();
