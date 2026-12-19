'use strict';
/* Stickman Shorts Engine — scenes.js: canvas, background sân thượng đêm, camera, render 1 frame */

/* ============================================================
   RENDERER
   ============================================================ */
const cv = document.getElementById('cv');
const mainCtx = cv.getContext('2d');
let ctx = mainCtx;                                   // ctx hiện hành (đổi tạm khi vẽ phản chiếu)
const reflCanvas = document.createElement('canvas'); reflCanvas.width = W; reflCanvas.height = H;
const rctx = reflCanvas.getContext('2d');
let bgCanvas = null, vignette = null, renderFrame = 0;
function withCtx(c, fn) { const s = ctx; ctx = c; try { fn(); } finally { ctx = s; } }

/* ---- Background: sân thượng ban đêm ---- */
const ANTENNAS = [];
function buildBackground(groundY) {
  ANTENNAS.length = 0;
  const c = document.createElement('canvas'); c.width = W + 80; c.height = H + 80;
  const g = c.getContext('2d'); g.translate(40, 40);
  const R = mulberry32(11);
  const hz = groundY - 90;                                 // mép sân thượng (lan can)

  // bầu trời
  const sky = g.createLinearGradient(0, -40, 0, hz);
  sky.addColorStop(0, '#03040b'); sky.addColorStop(0.45, '#0a0f2b');
  sky.addColorStop(0.8, '#24133d'); sky.addColorStop(1, '#5a1f52');
  g.fillStyle = sky; g.fillRect(-40, -40, W + 80, hz + 40);
  for (let i = 0; i < 170; i++) {
    g.fillStyle = `rgba(255,255,255,${lerp(.15, .8, R())})`;
    g.beginPath(); g.arc(R() * W, R() * (hz - 600), R() < .9 ? 1.5 : 2.8, 0, TAU); g.fill();
  }
  // trăng
  const mx = 820, my = 430;
  const glow = g.createRadialGradient(mx, my, 40, mx, my, 380);
  glow.addColorStop(0, 'rgba(200,210,255,.25)'); glow.addColorStop(1, 'rgba(200,210,255,0)');
  g.fillStyle = glow; g.fillRect(-40, -40, W + 80, hz);
  g.fillStyle = '#e9ecff'; g.beginPath(); g.arc(mx, my, 92, 0, TAU); g.fill();
  g.fillStyle = 'rgba(160,170,220,.35)';
  for (const [dx, dy, r] of [[-28, -20, 17], [32, 14, 12], [-6, 40, 9], [22, -38, 7]]) { g.beginPath(); g.arc(mx + dx, my + dy, r, 0, TAU); g.fill(); }
  // sương sáng đường chân trời (ánh đèn thành phố)
  const haze = g.createLinearGradient(0, hz - 520, 0, hz);
  haze.addColorStop(0, 'rgba(255,60,160,0)'); haze.addColorStop(1, 'rgba(255,80,170,.22)');
  g.fillStyle = haze; g.fillRect(-40, hz - 520, W + 80, 520);

  // thành phố: 2 lớp silhouette có cửa sổ sáng
  const city = (baseY, minH, maxH, col, winCols, winP, wMin, wMax, ws) => {
    let x = -40;
    while (x < W + 40) {
      const bw = lerp(wMin, wMax, R()), bh = lerp(minH, maxH, R());
      g.fillStyle = col; g.fillRect(x, baseY - bh, bw, bh + 2);
      if (R() < 0.3) { g.fillRect(x + bw * 0.2, baseY - bh - 28, bw * 0.6, 30); }
      if (R() < 0.3) {
        const ah = lerp(30, 100, R()), ax = x + bw * lerp(0.3, 0.7, R());
        g.fillRect(ax - 2, baseY - bh - ah, 4, ah);
        g.fillStyle = '#ff3b4a'; g.beginPath(); g.arc(ax, baseY - bh - ah, 4, 0, TAU); g.fill();
        ANTENNAS.push({ x: ax, y: baseY - bh - ah, ph: R() * TAU });
      }
      for (let wy = baseY - bh + 14; wy < baseY - 10; wy += ws * 2.3)
        for (let wx = x + 8; wx < x + bw - 8; wx += ws * 2)
          if (R() < winP) { g.fillStyle = winCols[(R() * winCols.length) | 0]; g.fillRect(wx, wy, ws, ws * 1.3); }
      x += bw + lerp(2, 16, R());
    }
  };
  city(hz, 300, 760, '#16153a', ['rgba(255,190,120,.30)', 'rgba(120,200,255,.25)'], 0.16, 50, 120, 6);
  city(hz, 140, 460, '#0b0b1f', ['rgba(255,210,140,.75)', 'rgba(130,220,255,.6)', 'rgba(255,120,200,.5)'], 0.2, 70, 150, 9);

  // lan can mép sân thượng
  g.fillStyle = '#0c0d1b'; g.fillRect(-40, hz - 36, W + 80, 38);
  g.fillStyle = 'rgba(140,170,255,.30)'; g.fillRect(-40, hz - 36, W + 80, 3);
  g.strokeStyle = '#191c33'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(-40, hz - 96); g.lineTo(W + 40, hz - 96); g.stroke();
  g.lineWidth = 5;
  for (let x = -20; x < W + 40; x += 88) { g.beginPath(); g.moveTo(x, hz - 36); g.lineTo(x, hz - 96); g.stroke(); }
  g.strokeStyle = 'rgba(140,170,255,.22)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(-40, hz - 99); g.lineTo(W + 40, hz - 99); g.stroke();

  // (bồn nước, cục nóng, thùng gỗ giờ là chướng ngại động — xem class Scene)

  // sàn
  const fl = g.createLinearGradient(0, hz, 0, H + 40);
  fl.addColorStop(0, '#171a30'); fl.addColorStop(0.35, '#0d0f1d'); fl.addColorStop(1, '#05060b');
  g.fillStyle = fl; g.fillRect(-40, hz, W + 80, H - hz + 40);

  // sàn bóng: lật ngược bầu trời + thành phố, mờ dần
  const RH = 620, tmp = document.createElement('canvas'); tmp.width = W + 80; tmp.height = RH;
  const tg = tmp.getContext('2d');
  tg.translate(0, RH); tg.scale(1, -1);
  tg.drawImage(c, 0, hz + 40 - RH, W + 80, RH, 0, 0, W + 80, RH);
  tg.setTransform(1, 0, 0, 1, 0, 0);
  tg.globalCompositeOperation = 'destination-in';
  const mk = tg.createLinearGradient(0, 0, 0, RH);
  mk.addColorStop(0, 'rgba(0,0,0,1)'); mk.addColorStop(1, 'rgba(0,0,0,0)');
  tg.fillStyle = mk; tg.fillRect(0, 0, W + 80, RH);
  g.globalAlpha = 0.24; g.drawImage(tmp, -40, hz); g.globalAlpha = 1;

  // gạch sàn phối cảnh
  const vy = hz - 520;
  g.strokeStyle = 'rgba(120,150,255,.06)'; g.lineWidth = 2;
  for (let i = -16; i <= 16; i++) {
    const k = (H + 40 - vy) / (hz - vy);
    g.beginPath(); g.moveTo(540 + i * 90, hz); g.lineTo(540 + i * 90 * k, H + 40); g.stroke();
  }
  for (let k = 1; k < 30; k++) { const y = hz + Math.pow(k, 1.7) * 9; if (y > H + 40) break; g.beginPath(); g.moveTo(-40, y); g.lineTo(W + 40, y); g.stroke(); }
  // vũng nước phản quang
  for (let i = 0; i < 7; i++) {
    g.fillStyle = 'rgba(150,180,255,.05)';
    g.beginPath(); g.ellipse(R() * W, lerp(groundY + 40, H - 200, R()), lerp(60, 160, R()), lerp(8, 18, R()), 0, 0, TAU); g.fill();
  }
  return c;
}
function buildVignette() {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const v = g.createRadialGradient(W / 2, H * 0.48, 420, W / 2, H * 0.48, 1250);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.7)');
  g.fillStyle = v; g.fillRect(0, 0, W, H);
  return c;
}

function drawEdgeStalks() {
  ctx.save(); ctx.filter = 'blur(10px)'; ctx.globalAlpha = 0.85;
  for (const [x, wd] of [[-30, 110], [W + 10, 90]]) { ctx.fillStyle = '#081a10'; ctx.fillRect(x - wd / 2, 0, wd, H); }
  ctx.restore();
}
function drawTitle(sc, w) {
  if (sc.titleFor === 0 || (!sc.title && !sc.subtitle)) return;
  const tf = sc.titleFor ?? (sc.pace === 'duel' ? 2.5 : null), k = tf != null && w ? clamp(1 - (w.videoT - tf) / 0.5, 0, 1) : 1;   // duel: tiêu đề chỉ 2.5s đầu rồi mờ đi
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = k; ctx.textAlign = 'center';
  if (sc.title) {
    ctx.font = '900 86px system-ui,"Segoe UI",sans-serif';
    ctx.shadowColor = 'rgba(0,210,255,.8)'; ctx.shadowBlur = 30; ctx.fillStyle = '#fff';
    ctx.fillText(sc.title, W / 2, 250);
  }
  if (sc.subtitle) {
    ctx.shadowBlur = 0; ctx.font = '700 36px system-ui,"Segoe UI",sans-serif'; ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.fillText(sc.subtitle, W / 2, 315);
  }
  ctx.restore();
}

function applyCam(c, w) {
  const g = w.sc.ground;                                     // neo ở mặt sàn → zoom không làm nhân vật lơ lửng
  c.translate(W / 2 + w.cam.x, g + w.cam.y); if (w.cam.rot) c.rotate(w.cam.rot);   // rot: nghiêng khung (quay phim duel)
  c.scale(w.cam.zoom, w.cam.zoom * (w.cam.sy || 1)); c.translate(-w.cam.fx, -g - (w.cam.fy || 0));   // sy < 1: GÓC CAO (nhìn xuống)     // fy: tâm dọc (bám người đang bay cao)
}

/* Quay chậm: người đã được nội suy giữa hai bước, máy cũng phải đi cùng nhịp, nếu không sàn gạch nhảy cách khung. */
function render(w, alpha, debug, refl, cdebug) {
  const was = w?.sc?.flow && alpha < 1 && w.freeze <= 0 && w.camWas;
  if (!was) return renderFrameOf(w, alpha, debug, refl, cdebug);
  const c = w.cam, keep = { fx:c.fx, fy:c.fy, zoom:c.zoom };
  c.zoom *= lerp(was.fz, c.fz, alpha) / (c.fz || 1); c.fx = lerp(was.fx, c.fx, alpha); c.fy = lerp(was.fy, c.fy, alpha); w.viewT = w.t - DT * (1 - alpha);
  try { renderFrameOf(w, alpha, debug, refl, cdebug); } finally { Object.assign(c, keep); w.viewT = null; }
}
function renderFrameOf(w, alpha, debug, refl, cdebug) {
  ctx = mainCtx;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
  if (!w) return;
  renderFrame = w.frame;
  if (w.sc.inkSilhouette) { drawInkProof(w, alpha); return; }
  const orbit = w.sc.flow ? Orbit.view(w) : null;     // đang đổi góc nhìn: nền trượt ngang theo vòng xoay
  if (Canh.la(w)) ;                                          // cảnh sáng: canh.js vẽ trời và đất trong Orbit.draw
  else if (w.landscape) { w.turn = orbit ? orbit.turn : 0; drawLandscape(w); }
  else {
    ctx.drawImage(bgCanvas, -40 + w.cam.x * 0.5 + clamp((W / 2 - w.cam.fx) * 0.08, -38, 38), -40 + w.cam.y * 0.5);
    drawSky(w);
  }
  const Js = w.actors.map(a => a.displayJoints(alpha, w.t));
  if (typeof smearStretch === 'function' && w.sc.pace === 'duel') w.actors.forEach((a, i) => { Js[i] = smearStretch(a, Js[i], w); });

  // phản chiếu trên sàn bóng
  if (refl && w.landscape?.name !== 'court') {
    const gy = w.sc.ground;
    rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.globalCompositeOperation = 'source-over'; rctx.globalAlpha = 1;
    rctx.clearRect(0, 0, W, H);
    applyCam(rctx, w); rctx.translate(0, 2 * gy); rctx.scale(1, -1);
    withCtx(rctx, () => w.actors.forEach((a, i) => { drawTrail(a); drawActor(a, Js[i]); }));
    rctx.setTransform(1, 0, 0, 1, 0, 0); rctx.globalCompositeOperation = 'destination-in';
    const water = w.landscape ? lakeSurface(w) : gy;
    const mk = rctx.createLinearGradient(0, water - 2, 0, water + 440);
    mk.addColorStop(0, 'rgba(0,0,0,0)'); mk.addColorStop(0.01, 'rgba(0,0,0,.38)'); mk.addColorStop(1, 'rgba(0,0,0,0)');
    rctx.fillStyle = mk; rctx.fillRect(0, 0, W, H);
    ctx.drawImage(reflCanvas, 0, 0);
  }

  ctx.save();
  applyCam(ctx, w);
  drawSceneBack(w);                                          // cây, cỏ, đèn dây, cờ, chướng ngại, vũng nước, lá
  if (typeof drawSceneTint === 'function') drawSceneTint(w);   // tông màu khu (hoàng hôn / đêm / sương)
  if (typeof drawFocus === 'function') drawFocus(w);           // dừng tập trung khi tung chiêu đặc biệt (duel.js)
  if (w.scene.inkStage) drawInkSteps(w);
  if (orbit) Orbit.draw(w, orbit, Js);
  else {
  w.actors.forEach((a, i) => {
    if (!w.sc.inkStage || a.yOff > -10 || a.ground === w.sc.ground) drawShadow(a, Js[i]);
  });
  w.actors.forEach(a => drawGhosts(a));
  w.actors.forEach((a, i) => drawSpeedLines(a, Js[i]));
  w.actors.forEach(a => drawTrail(a));
  w.actors.forEach(a => drawLimbTrails(a));
  if (typeof drawSmears === 'function') drawSmears(w);       // duel: dải lưỡi liềm dày khi vung tay/chân
  w.actors.forEach((a, i) => drawActor(a, Js[i]));
  w.actors.forEach((a, i) => { if (a.ink) drawInk(w, a, Js[i], Js); });
  drawProjectiles(w);
  if (typeof drawBlades === 'function') drawBlades(w);       // luân / phi tiêu bay vòng (duel.js)
  drawReleasedKnife(w);
  drawParticles(w);
  }
  drawSceneFront(w);                                         // cỏ + lá phía trước nhân vật
  if (debug) w.actors.forEach((a, i) => drawDebug(a, Js[i], w));
  if (cdebug && typeof drawCombatDebug === 'function') drawCombatDebug(w, Js);
  ctx.restore();

  if (typeof drawWipe === 'function') drawWipe(w);           // quét chuyển cảnh (thân tre lớn lướt qua ống kính)
  if (typeof drawOverdrive === 'function') drawOverdrive(w);   // viền tối + speed lines khi Overdrive
  if (typeof drawImpactFrame === 'function') drawImpactFrame(w);   // impact frame (âm bản 1 frame) khi đòn nặng chạm
  if (w.flash > 0.01) { ctx.fillStyle = `rgba(255,255,255,${w.flash * 0.3 * (w.sc && w.sc.soft ? 0.3 : 1)})`; ctx.fillRect(0, 0, W, H); }   // soft: chớp còn 30%
  if (!w.landscape && w.sc.pace === 'duel' && w.scene && w.scene.kind === 'bamboo') drawEdgeStalks();
  if (typeof transitionFrame === 'function') transitionFrame(w);   // chuyển cảnh ĐẨY KHUNG (duel.js): chụp khung cũ / trượt khung cũ ra
  if (Canh.la(w)) ctx.globalAlpha = .35;
  ctx.drawImage(vignette, 0, 0); ctx.globalAlpha = 1;
  drawTitle(w.sc, w);
  if (w.sc.flow?.sect) sectOver(w);
  if (w.sc.flow?.intro) drawIntro(w);
  if (typeof drawKO === 'function') drawKO(w);
  if (w.sc.fadeAt != null && w.videoT > w.sc.fadeAt) {
    ctx.fillStyle = `rgba(0,0,0,${clamp01((w.videoT - w.sc.fadeAt) / .5)})`;
    ctx.fillRect(0, 0, W, H);
  }
}

/* ======================================================================
   BỐI CẢNH SỐNG: gió, cây đung đưa, cỏ, lá rụng, dây đèn, cờ, mây,
   vũng nước gợn sóng, chướng ngại vật đứng/bám được (tank | ac | crates).
   Mọi thứ cập nhật theo đồng hồ kịch bản (đứng yên khi hitstop) → xuất video ra giống hệt.
   ====================================================================== */
const SCENE_X0 = -1500, SCENE_X1 = 2600;          // dải bối cảnh rừng tre (rộng hơn khung nhìn xa nhất); open: dời vòng → vô tận
class Scene {
  /* dời toàn bộ bối cảnh theo dx (dời gốc thế giới) — tre / cỏ ra ngoài dải thì quấn sang đầu kia → rừng liền mạch vô tận */
  shift(dx) {
    this.originX = (this.originX || 0) + dx;
    const L = SCENE_X1 - SCENE_X0, wrap = x => { x += dx; while (x < SCENE_X0) x += L; while (x >= SCENE_X1) x -= L; return x; };
    for (const b of (this.bamboo || [])) b.x = wrap(b.x);
    for (const g of this.grass) g.x = wrap(g.x);
    for (const l of this.leaves) l.x += dx;
    for (const p of (this.puddles || [])) p.x = wrap(p.x);
    for (const r of this.ripples) r.x += dx;
    for (const p of this.puffs) p.x += dx;
  }
  constructor(sc) {
    this.inkStage = sc.inkStage || (sc.cuts?.length && sc.landscape);
    this.seed = sc.sceneSeed || 4242;                 // seed khác → bố cục khác (cắt cảnh sang khu khác: duel.js sceneCut)
    const G = this.G = sc.ground, R = this.R = mulberry32(this.seed);
    this.kind = sc.scene === 'bamboo' ? 'bamboo' : 'rooftop';
    this.t = 0; this.wind = 0.4; this.puffs = []; this.leaves = []; this.ripples = []; this.prevX = {};
    // chướng ngại: x0..x1, base = chân, top = mặt đứng được
    this.props = {
      tank:   { kind: 'tank', x0: 20, x1: 230, base: G - 46, top: G - 820, sh: 0, sv: 0 },     // tháp nước cao trên chân sắt
      ac:     { kind: 'ac', x0: 850, x1: 1010, base: G - 30, top: G - 160, sh: 0, sv: 0 },
      crates: { kind: 'crates', x0: -300, x1: -110, base: G - 10, top: G - 230, sh: 0, sv: 0 },
    };
    this.planters = [{ x: 330, w: 110, y: G - 92, h: 46 }, { x: 1120, w: 130, y: G - 24, h: 70 }, { x: -130, w: 120, y: G - 40, h: 60 }];
    this.trees = [this.makeTree(385, G - 138, 300), this.makeTree(1185, G - 94, 420), this.makeTree(-70, G - 100, 280)];
    this.grass = [];
    for (let x = -520; x < 1600; x += 9 + R() * 10) this.grass.push({ x, y: G - 88 + R() * 4, h: lerp(12, 30, R()), n: 2 + ((R() * 3) | 0), ph: R() * TAU });
    for (const p of this.planters) for (let i = 0; i < 16; i++) this.grass.push({ x: p.x + R() * p.w, y: p.y - p.h + 2, h: lerp(16, 42, R()), n: 3, ph: R() * TAU });
    for (const cx of [120, 650, 960]) for (let i = 0; i < 7; i++) this.grass.push({ x: cx + (R() - 0.5) * 60, y: G + 30 + R() * 24, h: lerp(12, 28, R()), n: 2, ph: R() * TAU, front: true });
    this.bend = this.grass.map(() => ({ x: 0, v: 0 }));
    this.puddles = [{ x: 560, y: G + 60, rx: 150, ry: 18 }, { x: 230, y: G + 120, rx: 110, ry: 14 }, { x: 900, y: G + 100, rx: 90, ry: 12 }];
    this.lights = { x0: -400, x1: 1500, y: G - 780, sag: 160 };
    this.flag = { x: 760, y: G - 96, h: 320 };
    this.leafSrc = [];
    for (const tr of this.trees) tr.br.forEach((b, i) => { if (b.leaf) this.leafSrc.push([tr, i]); });
    if (this.kind === 'bamboo') {                    // rừng tre: không chướng ngại sân thượng, tre gần đung đưa
      this.props = {}; this.planters = []; this.trees = []; this.puddles = [{ x: 620, y: G + 70, rx: 120, ry: 14 }];
      this.leafSrc = [];
      this.bamboo = [];
      for (let x = SCENE_X0; x < SCENE_X1; x += sc.dense ? lerp(34, 62, R()) : lerp(70, 150, R())) {   // dense: bụi tre dày (cảnh trung gian)
        const layer = R() < 0.55 ? 1 : 2;               // 1 = giữa (sau nhân vật), 2 = gần (to, tối, mờ khi che)
        if (layer === 2 && x > 120 && x < 960 && R() < 0.75) continue;   // gần: chủ yếu ở 2 mép khung
        this.bamboo.push({ x, layer, w: layer === 2 ? lerp(34, 48, R()) : lerp(16, 26, R()), ph: R() * TAU, seg: lerp(150, 230, R()), lean: (R() - 0.5) * 0.06 });
      }
      this.grass = this.grass.filter(g => g.front);
      for (let x = SCENE_X0; x < SCENE_X1; x += 7 + R() * 9) this.grass.push({ x, y: G - 2 + R() * 6, h: lerp(14, 36, R()), n: 2 + ((R() * 3) | 0), ph: R() * TAU });
      this.bend = this.grass.map(() => ({ x: 0, v: 0 }));
      this.mist = [0, 1, 2, 3].map(i => ({ y: G - 60 - i * 140, sp: 12 + i * 6, a: 0.10 - i * 0.015, ph: R() * 2000 }));
    }
    this.update(null, 0);                              // tính sẵn vị trí cành
  }
  makeTree(x, y, size) {
    const R = this.R, br = [];
    const grow = (parent, ang, len, depth) => {
      const i = br.length;
      br.push({ parent, ang, len, depth, w: Math.max(2.5, 16 * Math.pow(0.66, depth)) * size / 330, ph: R() * TAU });
      if (depth < 5) {
        const n = depth < 1 ? 3 : 2;
        for (let k = 0; k < n; k++) grow(i, ang + (k - (n - 1) / 2) * lerp(0.35, 0.65, R()) + (R() - 0.5) * 0.3, len * lerp(0.62, 0.8, R()), depth + 1);
      } else br[i].leaf = true;
    };
    grow(-1, -Math.PI / 2 + (R() - 0.5) * 0.12, size * 0.36, 0);
    return { x, y, br, size, pos: br.map(() => ({ x0: x, y0: y, x1: x, y1: y })) };
  }
  windAt(x) { return this.wind * (0.85 + 0.15 * Math.sin(x * 0.004 + this.t * 0.9)); }
  /* toạ độ đích khi nhảy/lướt tới chướng ngại: [tâm x, mặt trên] */
  propTarget(name) {
    if (this.inkStage && Object.hasOwn(INK_STEPS,name)) return INK_STEPS[name];
    const p = this.props[name]; if (!p) return null;
    return [Math.round((p.x0 + p.x1) / 2), p.top];
  }
  /* bám mép: phía gần nhân vật */
  propEdge(name, a) {
    const p = this.props[name]; if (!p) return null;
    const left = a.x < (p.x0 + p.x1) / 2;
    return { x: left ? p.x0 - 26 : p.x1 + 26, top: p.top, face: left ? 1 : -1, prop: p };
  }
  bump(x, y, k) {                                    // va chạm gần → chướng ngại rung, lá rụng
    for (const n in this.props) {
      const p = this.props[n], d = Math.max(0, Math.max(p.x0 - x, x - p.x1));
      if (d < 260 && y > p.top - 200) p.sv += (Math.sign(((p.x0 + p.x1) / 2) - x) || 1) * k * 26 * (1 - d / 260);
    }
    this.puffs.push({ x, y, vx: 0, k: k * 1.6, life: 0.35, r: 320 });
    for (let i = 0; i < 6 * k; i++) this.spawnLeaf(true);
  }
  splash(a, k) {                                     // tiếp đất: cỏ rạp, nước gợn
    this.puffs.push({ x: a.x, y: a.ground, vx: 0, k: 1.2 * k, life: 0.3, r: 260 });
    for (const pd of this.puddles) if (Math.abs(a.x - pd.x) < pd.rx && Math.abs(a.ground - pd.y) < 140)
      this.ripples.push({ x: a.x, y: pd.y, r: 6, life: 0.9, max: 0.9 });
  }
  spawnLeaf(burst) {
    if (this.kind === 'bamboo') {
      const R = this.R, lf = lerp(4, 7, R()), st = this.bamboo[(R() * this.bamboo.length) | 0];
      this.leaves.push({ x: st.x + (R() - 0.5) * 160, y: this.G - lerp(900, 1500, R()), vx: (R() - 0.5) * 40, vy: burst ? 40 : 0, rot: R() * TAU, vr: (R() - 0.5) * 5,
        ph: R() * TAU, s: lerp(10, 16, R()), c: R() < 0.75 ? 2 : 0, long: true, floor: this.G + lerp(-20, 240, R()), life: lf, max: lf, front: R() < 0.35 });
      return;
    }
    if (!this.leafSrc.length) return;
    const R = this.R, [tr, i] = this.leafSrc[(R() * this.leafSrc.length) | 0], p = tr.pos[i];
    const lf = lerp(3, 6, R());
    this.leaves.push({ x: p.x1 + (R() - 0.5) * 40, y: p.y1 + (R() - 0.5) * 30, vx: (R() - 0.5) * 40, vy: burst ? -R() * 80 : 0, rot: R() * TAU, vr: (R() - 0.5) * 6,
      ph: R() * TAU, s: lerp(5, 9, R()), c: R() < 0.7 ? 0 : 1, floor: this.G + lerp(-80, 260, R()), life: lf, max: lf, front: R() < 0.3 });
  }
  update(w, dtIn) {
    const dt = dtIn ?? DT, R = this.R; this.t += dt;
    const t = this.t;
    this.wind = 0.3 + 0.75 * Math.pow(Math.max(0, Math.sin(t * 0.37 + 1.3)), 3) + 0.12 * Math.sin(t * 1.7) + 0.06 * Math.sin(t * 4.3);
    // nhân vật di chuyển nhanh → tạo luồng gió cục bộ
    if (w) for (const a of w.actors) {
      const px = this.prevX[a.id] ?? a.x, dx = a.x - px; this.prevX[a.id] = a.x;
      if (Math.abs(dx) > 5) {
        this.puffs.push({ x: a.x, y: a.ground + a.yOff, vx: dx, k: Math.min(Math.abs(dx) / 14, 1.4), life: 0.25, r: 230 });
        for (const pd of this.puddles)                 // lướt qua vũng nước → gợn sóng
          if (Math.abs(a.x - pd.x) < pd.rx && Math.abs(a.ground - pd.y) < 140 && a.yOff > -20 && R() < 0.35)
            this.ripples.push({ x: a.x, y: pd.y, r: 4, life: 0.7, max: 0.7 });
      }
    }
    for (const p of this.puffs) p.life -= dt;
    this.puffs = this.puffs.filter(p => p.life > 0);
    // cỏ: lò xo bị đẩy bởi luồng gió cục bộ
    this.grass.forEach((g, i) => {
      let push = 0;
      for (const p of this.puffs) {
        const d = Math.hypot(g.x - p.x, (g.y - p.y) * 0.5); if (d > p.r) continue;
        push += (p.vx ? Math.sign(p.vx) : Math.sign(g.x - p.x)) * p.k * (1 - d / p.r) * (p.life / 0.3);
      }
      const b = this.bend[i]; b.v += (120 * (push - b.x) - 9 * b.v) * dt; b.x += b.v * dt;
    });
    // chướng ngại rung (lò xo)
    for (const n in this.props) { const p = this.props[n]; p.sv += (-300 * p.sh - 10 * p.sv) * dt; p.sh += p.sv * dt; }
    // cây: vị trí cành đung đưa theo gió
    for (const tr of this.trees) {
      const wd = this.windAt(tr.x);
      tr.br.forEach((b, i) => {
        const P = b.parent >= 0 ? tr.pos[b.parent] : null, pb = b.parent >= 0 ? tr.br[b.parent] : null;
        const x0 = P ? P.x1 : tr.x, y0 = P ? P.y1 : tr.y;
        const sway = (b.depth + 1) * (wd * 0.03 + Math.sin(t * (1.6 + b.depth * 0.25) + b.ph) * (0.01 + wd * 0.015));
        b.wa = (pb ? pb.wa + (b.ang - pb.ang) : b.ang) + sway;
        tr.pos[i] = { x0, y0, x1: x0 + Math.cos(b.wa) * b.len, y1: y0 + Math.sin(b.wa) * b.len };
      });
    }
    if (!w) return;
    // lá rụng
    if (R() < dt * (0.8 + this.wind * 3)) this.spawnLeaf(false);
    for (const l of this.leaves) {
      if (l.y < l.floor) {
        let gx = this.windAt(l.x) * 160;
        for (const p of this.puffs) { const d = Math.hypot(l.x - p.x, l.y - p.y); if (d < p.r) gx += (p.vx ? p.vx * 30 : Math.sign(l.x - p.x) * 400) * p.k * (1 - d / p.r); }
        l.vx += (gx - l.vx) * 1.5 * dt;
        l.vy += (55 + Math.sin(t * 3 + l.ph) * 70 - l.vy) * 2 * dt;
        l.x += l.vx * dt; l.y += l.vy * dt; l.rot += l.vr * dt;
      } else { l.y = l.floor; l.life -= dt * 0.8; l.vx *= 0.9; l.x += l.vx * dt; }
      l.life -= dt * 0.15;
    }
    this.leaves = this.leaves.filter(l => l.life > 0 && l.x > -700 && l.x < 1800);
    if (this.leaves.length > 140) this.leaves.splice(0, this.leaves.length - 140);
    for (const r of this.ripples) { r.life -= dt; r.r += 120 * dt; }
    this.ripples = this.ripples.filter(r => r.life > 0);
  }
}

/* ---- vẽ bối cảnh (không gian thế giới, theo camera) ---- */
function rimLight(w, cx, cy, r0) {                   // ánh màu nhân vật hắt lên đồ vật (trong vùng clip hiện tại)
  for (const a of w.actors) {
    const c = a.chest(), d = Math.hypot(c.x - cx, c.y - cy); if (d > 650) continue;
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, 520);
    g.addColorStop(0, rgba(a.rgb, 0.38 * (1 - d / 650))); g.addColorStop(1, rgba(a.rgb, 0));
    ctx.fillStyle = g; ctx.fillRect(cx - r0, cy - r0, r0 * 2, r0 * 2);
  }
}
function drawProp(w, p) {
  const t = w.scene.t;
  ctx.save(); ctx.translate(p.sh, 0);
  const body = new Path2D();
  if (p.kind === 'tank') {
    const cx = (p.x0 + p.x1) / 2, bw = p.x1 - p.x0, bTop = p.top + 30, bBot = p.top + 330;
    ctx.strokeStyle = '#0d0f1e'; ctx.lineWidth = 12;
    for (const lx of [p.x0 + 18, p.x1 - 18]) { ctx.beginPath(); ctx.moveTo(lx, bBot); ctx.lineTo(lx, p.base); ctx.stroke(); }
    ctx.lineWidth = 6; ctx.beginPath();
    for (let yb = bBot + 20; yb < p.base - 60; yb += 140) { ctx.moveTo(p.x0 + 18, yb); ctx.lineTo(p.x1 - 18, yb + 120); ctx.moveTo(p.x1 - 18, yb); ctx.lineTo(p.x0 + 18, yb + 120); }
    ctx.stroke();
    body.rect(p.x0, bTop, bw, bBot - bTop); body.ellipse(cx, bTop, bw / 2, 30, 0, Math.PI, TAU);
    ctx.fillStyle = '#141830'; ctx.fill(body);
    ctx.save(); ctx.clip(body);
    const lg = ctx.createLinearGradient(p.x0, 0, p.x1, 0); lg.addColorStop(0, 'rgba(255,255,255,.07)'); lg.addColorStop(0.35, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(0,0,0,.35)');
    ctx.fillStyle = lg; ctx.fillRect(p.x0, bTop - 40, bw, bBot - bTop + 40);
    ctx.strokeStyle = 'rgba(160,180,255,.12)'; ctx.lineWidth = 3;
    for (let y = bTop + 40; y < bBot; y += 46) { ctx.beginPath(); ctx.moveTo(p.x0, y); ctx.lineTo(p.x1, y); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; rimLight(w, cx, (bTop + bBot) / 2, 320);
    ctx.restore();
    ctx.strokeStyle = 'rgba(150,175,255,.35)'; ctx.lineWidth = 2; ctx.stroke(body);
    ctx.strokeStyle = '#2a2f4a'; ctx.lineWidth = 4;                     // thang
    for (let y = bTop + 20; y < p.base - 10; y += 26) { ctx.beginPath(); ctx.moveTo(p.x1 + 6, y); ctx.lineTo(p.x1 + 26, y); ctx.stroke(); }
  } else if (p.kind === 'ac') {
    const bw = p.x1 - p.x0, h = p.base - p.top;
    body.rect(p.x0, p.top, bw, h);
    ctx.fillStyle = '#161a2e'; ctx.fill(body);
    ctx.save(); ctx.clip(body);
    ctx.strokeStyle = 'rgba(160,180,255,.10)'; ctx.lineWidth = 2;
    for (let x = p.x0 + 10; x < p.x0 + bw * 0.45; x += 9) { ctx.beginPath(); ctx.moveTo(x, p.top + 12); ctx.lineTo(x, p.base - 12); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; rimLight(w, p.x0 + bw / 2, p.top + h / 2, 260);
    ctx.restore();
    const fx = p.x0 + bw * 0.72, fy = p.top + h / 2, fr = h * 0.36;
    ctx.fillStyle = '#0b0d18'; ctx.beginPath(); ctx.arc(fx, fy, fr, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#3a4266'; ctx.lineWidth = 7;
    for (let k = 0; k < 3; k++) { const an = t * 9 + k * TAU / 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(an) * fr * 0.9, fy + Math.sin(an) * fr * 0.9); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(150,175,255,.35)'; ctx.lineWidth = 2; ctx.stroke(body);
    ctx.fillStyle = Math.sin(t * 2.2) > 0 ? '#ff3b4a' : '#5a1820'; ctx.beginPath(); ctx.arc(p.x0 + 16, p.top + 14, 4, 0, TAU); ctx.fill();
  } else if (p.kind === 'crates') {
    const bw = p.x1 - p.x0, mid = p.base - (p.base - p.top) * 0.55;
    body.rect(p.x0, mid, bw, p.base - mid); body.rect(p.x0 + bw * 0.2, p.top, bw * 0.6, mid - p.top);
    ctx.fillStyle = '#2a1e1a'; ctx.fill(body);
    ctx.save(); ctx.clip(body);
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 4;
    for (let y = p.top + 22; y < p.base; y += 22) { ctx.beginPath(); ctx.moveTo(p.x0, y); ctx.lineTo(p.x1, y); ctx.stroke(); }
    ctx.globalCompositeOperation = 'lighter'; rimLight(w, p.x0 + bw / 2, (p.top + p.base) / 2, 260);
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,190,140,.25)'; ctx.lineWidth = 2; ctx.stroke(body);
  }
  ctx.restore();
}
function drawTree(w, tr) {
  ctx.save(); ctx.lineCap = 'round';
  tr.br.forEach((b, i) => {
    const p = tr.pos[i]; ctx.strokeStyle = '#120f1c'; ctx.lineWidth = b.w;
    ctx.beginPath(); ctx.moveTo(p.x0, p.y0); ctx.lineTo(p.x1, p.y1); ctx.stroke();
  });
  const r = tr.size * 0.06, COLS = ['#0b211b', '#0f2a22', '#133327', '#18402f'];
  tr.br.forEach((b, i) => {                          // mỗi đầu cành = 6 chùm lá nhỏ, lệch nhau theo gió
    if (!b.leaf) return; const p = tr.pos[i];
    for (let k = 0; k < 6; k++) {
      const an = b.ph + k * 1.7, dd = r * (0.4 + (k % 3) * 0.45), sw = Math.sin(w.scene.t * 2.2 + b.ph + k) * r * 0.15;
      ctx.fillStyle = COLS[(i + k) % 4];
      ctx.beginPath(); ctx.ellipse(p.x1 + Math.cos(an) * dd + sw, p.y1 + Math.sin(an) * dd * 0.7, r * (0.9 + 0.1 * (k % 2)), r * 0.7, an, 0, TAU); ctx.fill();
    }
  });
  ctx.globalCompositeOperation = 'lighter';
  tr.br.forEach((b, i) => {                          // viền ánh trăng + ánh màu nhân vật (nhẹ)
    if (!b.leaf) return; const p = tr.pos[i];
    ctx.fillStyle = 'rgba(150,190,255,.035)'; ctx.beginPath(); ctx.arc(p.x1 - r * 0.4, p.y1 - r * 0.6, r * 0.9, 0, TAU); ctx.fill();
    for (const a of w.actors) {
      const c = a.chest(), d = Math.hypot(c.x - p.x1, c.y - p.y1); if (d > 480) continue;
      ctx.fillStyle = rgba(a.rgb, 0.05 * (1 - d / 480)); ctx.beginPath(); ctx.arc(p.x1, p.y1, r * 1.4, 0, TAU); ctx.fill();
    }
  });
  ctx.restore();
}
function drawGrass(w, front) {
  const S = w.scene, t = S.t;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 3;
  S.grass.forEach((g, i) => {
    if (!!g.front !== front) return;
    const bend = clamp(S.windAt(g.x) * 0.55 + Math.sin(t * 2.3 + g.ph) * 0.12 + S.bend[i].x * 0.9, -1.3, 1.3);
    for (let k = 0; k < g.n; k++) {
      const bx = g.x + (k - g.n / 2) * 3, h = g.h * (0.75 + 0.125 * ((k * 7 + i) % 3)), bk = bend * (0.8 + 0.2 * k);
      ctx.strokeStyle = (k + i) % 3 ? '#183a2a' : '#22503a';
      ctx.beginPath(); ctx.moveTo(bx, g.y);
      ctx.quadraticCurveTo(bx + bk * h * 0.35, g.y - h * 0.6, bx + bk * h * 0.8, g.y - h * Math.cos(Math.min(Math.abs(bk), 1.2) * 0.8));
      ctx.stroke();
    }
  });
  ctx.restore();
}
function drawLeaves(w, front) {
  ctx.save();
  for (const l of w.scene.leaves) {
    if (l.front !== front) continue;
    ctx.globalAlpha = clamp(l.life / l.max * 1.5, 0, 0.9);
    ctx.fillStyle = l.c === 2 ? '#7fa86a' : l.c ? '#6b5a2a' : '#2c6a45';
    ctx.save(); ctx.translate(l.x, l.y); ctx.rotate(l.rot); ctx.scale(1, 0.45 + 0.4 * Math.abs(Math.sin(l.rot * 2)));
    ctx.beginPath(); ctx.ellipse(0, 0, l.s, l.s * (l.long ? 0.22 : 0.5), 0, 0, TAU); ctx.fill(); ctx.restore();
  }
  ctx.restore();
}
function drawSceneBack(w) {
  const S = w.scene; if (!S || Canh.la(w)) return;
  if (S.kind === 'bamboo') {
    if (!w.landscape) drawBambooLayer(w, 1);
    drawGrass(w, false); drawPuddles(w); drawLeaves(w, false); return;
  }
  const t = S.t;
  // dây đèn trang trí đung đưa
  const L = S.lights, sway = S.wind * 26 + Math.sin(t * 1.1) * 8;
  const yAt = x => { const u = (x - L.x0) / (L.x1 - L.x0) * 2 - 1; return L.y + L.sag * (1 - u * u); };
  const sx = x => x + Math.sin(((x - L.x0) / (L.x1 - L.x0)) * Math.PI) * sway * 0.3;
  ctx.save(); ctx.strokeStyle = '#090a14'; ctx.lineWidth = 3; ctx.beginPath();
  for (let x = L.x0; x <= L.x1; x += 20) x === L.x0 ? ctx.moveTo(sx(x), yAt(x)) : ctx.lineTo(sx(x), yAt(x));
  ctx.stroke();
  ctx.globalCompositeOperation = 'lighter';
  let k = 0;
  for (let x = L.x0 + 40; x < L.x1; x += 72, k++) {
    const bx = sx(x), by = yAt(x) + 14;
    const fl = 0.75 + 0.25 * Math.sin(t * 7 + k * 1.7), col = k % 3 === 0 ? [255, 190, 110] : k % 3 === 1 ? [255, 120, 180] : [140, 210, 255];
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, 34); g.addColorStop(0, rgba(col, 0.75 * fl)); g.addColorStop(1, rgba(col, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, 34, 0, TAU); ctx.fill();
    ctx.fillStyle = rgba(col, 0.95); ctx.beginPath(); ctx.arc(bx, by, 5, 0, TAU); ctx.fill();
  }
  ctx.restore();
  for (const tr of S.trees) drawTree(w, tr);
  // cờ trên cột
  const F = S.flag, N = 12, FW = 150, FH = 82, top = [], bot = [], wn = Math.min(S.wind, 1);
  ctx.save(); ctx.strokeStyle = '#1c2036'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(F.x, F.y); ctx.lineTo(F.x, F.y - F.h); ctx.stroke();
  for (let i = 0; i <= N; i++) {
    const u = i / N, amp = (8 + S.wind * 16) * u, wv = Math.sin(u * 5 - t * (4 + S.wind * 4)) * amp;
    const x = F.x + u * FW * (0.75 + 0.25 * wn), dy = u * u * (1 - wn) * 30;
    top.push([x, F.y - F.h + 6 + wv + dy]); bot.push([x, F.y - F.h + 6 + FH + wv * 1.1 + dy]);
  }
  ctx.fillStyle = '#5b1630'; ctx.beginPath(); top.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  for (let i = N; i >= 0; i--) ctx.lineTo(bot[i][0], bot[i][1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,140,190,.25)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
  for (const p of S.planters) {                       // chậu cây
    ctx.fillStyle = '#1a1626'; ctx.fillRect(p.x, p.y - p.h, p.w, p.h);
    ctx.fillStyle = '#0e0b14'; ctx.fillRect(p.x - 6, p.y - p.h - 8, p.w + 12, 12);
  }
  for (const n in S.props) drawProp(w, S.props[n]);
  drawGrass(w, false);
  ctx.save();                                         // vũng nước: ánh lấp lánh + gợn sóng
  for (const pd of S.puddles) {
    ctx.fillStyle = 'rgba(120,150,230,.07)'; ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = `rgba(200,220,255,${0.08 + 0.05 * Math.sin(t * 2 + pd.x)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(pd.x - pd.rx * 0.2, pd.y - 2, pd.rx * 0.5, pd.ry * 0.3, 0, Math.PI, TAU); ctx.stroke();
  }
  for (const r of S.ripples) {
    const k2 = r.life / r.max; ctx.strokeStyle = `rgba(190,215,255,${0.5 * k2})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.14, 0, 0, TAU); ctx.stroke();
    if (r.r > 30) { ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 0.6, r.r * 0.084, 0, 0, TAU); ctx.stroke(); }
  }
  ctx.restore();
  drawLeaves(w, false);
}
function drawSceneFront(w) {
  if (!w.scene) return;
  if (Canh.la(w)) { Canh.truoc(w); return; }
  if (w.scene.kind === 'bamboo') {
    drawGrass(w, true); drawLeaves(w, true); drawMist(w);
    if (w.sc.pace !== 'duel' && !w.landscape) drawBambooLayer(w, 2);
    return;
  }
  drawGrass(w, true);
  drawLeaves(w, true);
}
/* lớp màn hình: mây trôi + đèn ăng-ten nhấp nháy */
let cloudCanvas = null;
function buildClouds() {
  const c = document.createElement('canvas'); c.width = W * 2; c.height = 700;
  const g = c.getContext('2d'), R = mulberry32(99);
  for (let i = 0; i < 22; i++) {
    const x = R() * W * 2, y = lerp(80, 620, R()), rw = lerp(160, 420, R()), rh = rw * lerp(0.18, 0.3, R());
    for (let k = 0; k < 6; k++) {
      const gx = x + (R() - 0.5) * rw, gy = y + (R() - 0.5) * rh, gr = rh * lerp(0.6, 1.2, R());
      for (const dx of [0, -W * 2, W * 2]) {
        const gg = g.createRadialGradient(gx + dx, gy, 0, gx + dx, gy, gr);
        gg.addColorStop(0, 'rgba(70,55,110,.20)'); gg.addColorStop(1, 'rgba(70,55,110,0)');
        g.fillStyle = gg; g.beginPath(); g.arc(gx + dx, gy, gr, 0, TAU); g.fill();
      }
    }
  }
  return c;
}
function drawSky(w) {
  if (!cloudCanvas) cloudCanvas = buildClouds();
  const t = w.scene ? w.scene.t : 0, off = -((t * 14) % (W * 2));
  if (w.scene && w.scene.kind === 'bamboo') ctx.globalAlpha = 0.35;
  ctx.drawImage(cloudCanvas, off, 60); ctx.drawImage(cloudCanvas, off + W * 2, 60);
  ctx.globalAlpha = 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const a of ANTENNAS) {
    if (Math.sin(t * 2.4 + a.ph) < 0.55) continue;
    const g = ctx.createRadialGradient(a.x, a.y, 0, a.x, a.y, 22);
    g.addColorStop(0, 'rgba(255,60,80,.9)'); g.addColorStop(1, 'rgba(255,60,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, a.y, 22, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

/* ====================== RỪNG TRE ====================== */
function bambooStalk(x, top, bot, wdt, segL, sway, col, nodeCol, hi) {
  // thân tre cong nhẹ theo gió (gốc đứng yên, ngọn lệch nhiều nhất), có đốt
  const N = Math.ceil((bot - top) / segL);
  const xAt = y => x + sway * Math.pow((bot - y) / (bot - top), 2);
  ctx.lineCap = 'butt';
  for (let i = 0; i < N; i++) {
    const y1 = bot - i * segL, y0 = Math.max(top, y1 - segL + 4);
    ctx.strokeStyle = col; ctx.lineWidth = wdt;
    ctx.beginPath(); ctx.moveTo(xAt(y1), y1); ctx.lineTo(xAt(y0), y0); ctx.stroke();
    if (hi) { ctx.strokeStyle = hi; ctx.lineWidth = wdt * 0.22; ctx.beginPath(); ctx.moveTo(xAt(y1) - wdt * 0.22, y1 - 6); ctx.lineTo(xAt(y0) - wdt * 0.22, y0 + 6); ctx.stroke(); }
    ctx.strokeStyle = nodeCol; ctx.lineWidth = Math.max(3, wdt * 0.16);
    ctx.beginPath(); ctx.moveTo(xAt(y0) - wdt * 0.62, y0); ctx.lineTo(xAt(y0) + wdt * 0.62, y0); ctx.stroke();
  }
  return xAt;
}
function bambooLeaves(cx, cy, n, size, col, R, sway) {
  ctx.fillStyle = col;
  for (let i = 0; i < n; i++) {
    const an = -Math.PI / 2 + (R() - 0.5) * 2.6 + sway * 0.002, L = size * lerp(0.7, 1.2, R());
    ctx.save(); ctx.translate(cx + (R() - 0.5) * size * 0.6, cy + (R() - 0.5) * size * 0.4); ctx.rotate(an + Math.PI / 2 * (R() < 0.5 ? 1 : -1) * 0.8);
    ctx.beginPath(); ctx.ellipse(L * 0.5, 0, L * 0.5, L * 0.09, 0, 0, TAU); ctx.fill(); ctx.restore();
  }
}
function drawBambooLayer(w, layer) {
  const S = w.scene, t = S.t, G = S.G;
  ctx.save();
  for (const b of S.bamboo) {
    if (b.layer !== layer) continue;
    const wd = S.windAt(b.x), sway = (wd * 40 + Math.sin(t * 1.3 + b.ph) * (10 + wd * 14)) * (layer === 2 ? 1.2 : 1);
    const top = G - 2300, bot = G + (layer === 2 ? 260 : 6);
    const col = layer === 2 ? '#0b1d16' : '#1f4a35', node = layer === 2 ? '#06120d' : '#143224', hi = layer === 2 ? null : 'rgba(170,230,190,.16)';
    if (b.broken) {                                   // thân trúc GÃY: gốc đứng, thân trên đổ quay quanh chỗ gãy
      const by = b.broken.y, age = t - b.broken.t0, ang = b.broken.dir * Math.min(1.45, age * age * 2.2), al = clamp(1.6 - age * 0.5, 0, 1);
      bambooStalk(b.x + b.lean * 300, by, bot, b.w, b.seg, 0, col, node, hi);
      if (al > 0) { const bx = b.x + b.lean * 300; ctx.save(); ctx.globalAlpha = al; ctx.translate(bx, by); ctx.rotate(ang); ctx.translate(-bx, -by); bambooStalk(bx, top, by, b.w, b.seg, 0, col, node, hi); ctx.restore(); }
      continue;
    }
    const xAt = bambooStalk(b.x + b.lean * 300, top, bot, b.w, b.seg, sway, col, node, hi);
    const R = mulberry32((b.ph * 1e6) | 0);
    for (let k = 0; k < 4; k++) {                    // chùm lá ở các đốt trên
      const y = G - lerp(600, 1500, R());
      bambooLeaves(xAt(y) + (R() - 0.5) * 30, y, layer === 2 ? 9 : 7, layer === 2 ? 90 : 60, layer === 2 ? '#0d2419' : (k % 2 ? '#2b5e3f' : '#22503a'), R, sway);
    }
    if (layer === 1) {                                 // ánh màu nhân vật hắt lên thân tre
      for (const a of w.actors) {
        const d = Math.abs(a.x - b.x); if (d > 420) continue;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(a.rgb, 0.18 * (1 - d / 420)); ctx.lineWidth = b.w * 0.5;
        ctx.beginPath(); ctx.moveTo(xAt(G - 20) + (a.x > b.x ? b.w * 0.25 : -b.w * 0.25), G - 20); ctx.lineTo(xAt(G - 520), G - 520); ctx.stroke(); ctx.restore();
      }
    }
  }
  ctx.restore();
}
function drawMist(w) {
  const S = w.scene; if (!S.mist) return;
  ctx.save();
  for (const m of S.mist) {
    const off = ((S.t * m.sp + m.ph) % 900);
    for (let x = -1400 - off; x < 2400; x += 900) {
      const g = ctx.createRadialGradient(x + 450, m.y, 20, x + 450, m.y, 520);
      g.addColorStop(0, `rgba(200,230,215,${m.a})`); g.addColorStop(1, 'rgba(200,230,215,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x + 450, m.y, 560, 120, 0, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
function drawPuddles(w) {
  const S = w.scene, t = S.t;
  ctx.save();
  for (const pd of S.puddles) {
    ctx.fillStyle = 'rgba(150,200,200,.07)'; ctx.beginPath(); ctx.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, TAU); ctx.fill();
  }
  for (const r of S.ripples) {
    const k2 = r.life / r.max; ctx.strokeStyle = `rgba(200,235,225,${0.5 * k2})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r, r.r * 0.14, 0, 0, TAU); ctx.stroke();
  }
  ctx.restore();
}
/* nền tĩnh rừng tre: trời đêm xanh rêu, trăng, 3 lớp tre xa chìm trong sương, tia trăng, nền đất */
function buildBambooBackground(groundY) {
  ANTENNAS.length = 0;
  const c = document.createElement('canvas'); c.width = W + 80; c.height = H + 80;
  const g = c.getContext('2d'); g.translate(40, 40);
  const R = mulberry32(77);
  const sky = g.createLinearGradient(0, -40, 0, groundY);
  sky.addColorStop(0, '#040b0b'); sky.addColorStop(0.5, '#0b2420'); sky.addColorStop(0.85, '#1b3d33'); sky.addColorStop(1, '#2c5244');
  g.fillStyle = sky; g.fillRect(-40, -40, W + 80, groundY + 40);
  const mx = 700, my = 520;
  const glow = g.createRadialGradient(mx, my, 50, mx, my, 620);
  glow.addColorStop(0, 'rgba(220,255,235,.35)'); glow.addColorStop(1, 'rgba(220,255,235,0)');
  g.fillStyle = glow; g.fillRect(-40, -40, W + 80, groundY);
  g.fillStyle = '#eef8ef'; g.beginPath(); g.arc(mx, my, 130, 0, TAU); g.fill();
  // tia trăng xuyên tán tre
  g.save(); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x0 = mx + (R() - 0.5) * 300, ang = 0.25 + (R() - 0.5) * 0.5, wd = lerp(40, 120, R());
    const gr = g.createLinearGradient(x0, my, x0 - Math.sin(ang) * 1400, groundY);
    gr.addColorStop(0, 'rgba(210,255,230,.10)'); gr.addColorStop(1, 'rgba(210,255,230,0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - wd / 2, my); g.lineTo(x0 + wd / 2, my);
    g.lineTo(x0 - Math.sin(ang) * 1400 + wd * 2, groundY); g.lineTo(x0 - Math.sin(ang) * 1400 - wd * 2, groundY); g.closePath(); g.fill();
  }
  g.restore();
  // 3 lớp tre xa (càng xa càng nhạt + sương)
  const layers = [['#2d5a4a', 10, 0.55, 46], ['#1e4436', 15, 0.35, 70], ['#143226', 20, 0.15, 95]];
  for (const [col, wdt, mist, gap] of layers) {
    for (let x = -40; x < W + 40; x += gap * lerp(0.6, 1.4, R())) {
      const xb = x, lean = (R() - 0.5) * 40, seg = lerp(110, 190, R());
      g.strokeStyle = col; g.lineWidth = wdt * lerp(0.8, 1.2, R());
      g.beginPath(); g.moveTo(xb, groundY); g.lineTo(xb + lean, -40); g.stroke();
      g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 2;
      for (let y = groundY - seg; y > -40; y -= seg) { const xx = xb + lean * (1 - (y + 40) / (groundY + 40)); g.beginPath(); g.moveTo(xx - wdt * 0.6, y); g.lineTo(xx + wdt * 0.6, y); g.stroke(); }
      g.fillStyle = col;
      for (let k = 0; k < 3; k++) {
        const y = lerp(60, groundY - 500, R()), xx = xb + lean * (1 - (y + 40) / (groundY + 40));
        for (let j = 0; j < 6; j++) { g.save(); g.translate(xx, y); g.rotate(-Math.PI / 2 + (R() - 0.5) * 2.4); g.beginPath(); g.ellipse(26, 0, 26, 5, 0, 0, TAU); g.fill(); g.restore(); }
      }
    }
    const mg = g.createLinearGradient(0, groundY - 900, 0, groundY);
    mg.addColorStop(0, `rgba(170,215,195,0)`); mg.addColorStop(1, `rgba(170,215,195,${mist})`);
    g.fillStyle = mg; g.fillRect(-40, groundY - 900, W + 80, 900);
  }
  // nền đất rừng
  const fl = g.createLinearGradient(0, groundY, 0, H + 40);
  fl.addColorStop(0, '#1f2f24'); fl.addColorStop(0.3, '#121b15'); fl.addColorStop(1, '#050806');
  g.fillStyle = fl; g.fillRect(-40, groundY, W + 80, H - groundY + 40);
  g.fillStyle = 'rgba(120,160,120,.08)';
  for (let i = 0; i < 60; i++) { g.beginPath(); g.ellipse(R() * W, lerp(groundY + 10, H, R()), lerp(20, 70, R()), lerp(3, 7, R()), 0, 0, TAU); g.fill(); }
  g.fillStyle = 'rgba(140,190,140,.16)';                // lá khô rải trên đất
  for (let i = 0; i < 120; i++) { g.save(); g.translate(R() * W, lerp(groundY + 4, groundY + 400, R())); g.rotate(R() * TAU); g.beginPath(); g.ellipse(0, 0, 10, 2.2, 0, 0, TAU); g.fill(); g.restore(); }
  return c;
}
