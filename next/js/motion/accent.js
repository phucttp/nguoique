'use strict';

// Bốn mốc của một cú bung: lấy đà ngược hướng, chạm, vượt đà, thu về. Dùng chung cho rối và đòn soạn sẵn.
const Accent = (() => {
  const WIND = {part:.3, deep:.13};          // phần thời gian đầu dùng để nhún ngược, và nhún sâu bao nhiêu quãng đường
  const SPAN = {easeOutCubic:10, easeOutBack:13, easeInCubic:15, easeInOutCubic:18};   // khung, thời gian đi tối đa. Còn dư thì giữ dáng rồi mới bung
  const PASS = {easeOutCubic:.17, easeOutBack:.22, easeInOutCubic:.06};              // vượt đích bao nhiêu quãng đường
  const TOUCH = {part:.08, max:11};          // điểm đang chạm đối thủ chỉ lún thêm chừng này, px
  // Khung, sớm (âm) hay trễ so với mốc: hông đi trước, lưng theo, đầu và tay thả tới sau.
  const ORDER = {hip:-1.5, hipUp:-1.5, hipFwd:-1.5, lean:-1, torso:-1, curve:-1, shoulderF:-.5, shoulderB:-.5, headTilt:1.5, look:1.5, handB:1};

  const span = (ease,room) => Math.min(room,SPAN[ease] ?? room);
  // u đi 0 → 1. wind: có nhún ngược trước không (dáng lấy đà đã viết riêng thì thôi).
  function go(ease,u,wind) {
    if (wind && ease === 'easeOutCubic') return u < WIND.part ? -WIND.deep*Math.sin(Math.PI*u/WIND.part) : Ease.easeOutCubic((u-WIND.part)/(1-WIND.part));
    return Ease[ease === 'easeOutBack' ? 'easeOutCubic' : ease || 'easeInOutCubic'](u);      // phần vọt do pass lo
  }
  // Phần vượt đích sau n khung: lố qua trong 1–2 khung, kéo lại, dội nhỏ rồi tắt.
  const pass = (ease,n) => n <= 0 ? 0 : (PASS[ease] || 0)*1.5*Math.sin(n*.55)*Math.exp(-n/4.8);
  // Đi vòng quanh khớp gốc thay vì cắt thẳng.
  function arc(c,a,b,u) {
    const ra = Math.hypot(a.x-c.x,a.y-c.y), rb = Math.hypot(b.x-c.x,b.y-c.y);
    const ga = Math.atan2(a.y-c.y,a.x-c.x), turn = wrapAngle(Math.atan2(b.y-c.y,b.x-c.x)-ga);
    // Góc quay gần nửa vòng thì không rõ nên vòng bên nào, chuyển dần về đường thẳng để không đổi bên đột ngột.
    const bend = clamp01((2.5-Math.abs(turn))/.9)*clamp01((Math.min(ra,rb)-20)/30);
    const r = lerp(ra,rb,u), g = ga+turn*u, x = lerp(a.x,b.x,u), y = lerp(a.y,b.y,u);
    return {x:lerp(x,c.x+Math.cos(g)*r,bend), y:lerp(y,c.y+Math.sin(g)*r,bend)};
  }
  // Tay của đòn soạn sẵn cũng đi theo cung quanh vai.
  function swing(keys,p,I,P) {
    let i = 0;
    while (i < keys.length-2 && p >= keys[i+1].t) i++;
    const A = keys[i], B = keys[i+1]; if (!B) return;
    const a = resolvePose(A.pose,I), b = resolvePose(B.pose,I), u = (Ease[B.ease] || Ease.easeInOutCubic)(clamp01((p-A.t)/((B.t-A.t) || 1)));
    for (const h of ['hF','hB']) {
      const q = arc({x:0,y:0},{x:a[h+'x'],y:a[h+'y']},{x:b[h+'x'],y:b[h+'y']},u);
      P[h+'x'] = q.x; P[h+'y'] = q.y;
    }
  }
  return {ORDER, TOUCH, span, go, pass, arc, swing};
})();
