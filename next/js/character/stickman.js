'use strict';
/* Stickman Shorts Engine — stickman.js: kích thước xương, pose cơ bản, Actor (spring + IK + xoay thân), vẽ nhân vật */

// tỉ lệ theo video: đầu to (~1/5 chiều cao), thân ngắn, gần như không có cổ, chân dài
const DIM = { headR: 50, neck: 4, torso: 150, shoulderDrop: 10, upper: 92, fore: 88, thigh: 128, shin: 128 };

/* ---------------- Pose definitions ----------------
   Local space: +x = hướng mặt nhân vật, y = xuống (giống canvas).
   pelvisH : độ cao hông so với gốc chân
   lean    : nghiêng thân (rad, + = cúi về trước)
   hF, hB  : đích bàn tay trước/sau, tương đối so với vai
   fF, fB  : đích bàn chân trước/sau, tương đối so với gốc (y=0 là mặt sàn)
   wAng    : góc vũ khí (0 = trước, -π/2 = lên, π/2 = xuống)
   rot/piv : xoay toàn thân quanh điểm cách hông piv px dọc thân (lộn nhào, nằm)
   aura    : 0..1 hào quang tụ lực */
const LOWER = ['pelvisH', 'fFx', 'fFy', 'fBx', 'fBy'];
const UPPER = ['lean', 'headTilt', 'hFx', 'hFy', 'hBx', 'hBy', 'wAng'];
const BODY = ['rot', 'piv', 'aura'];
const KEYS = [...LOWER, ...UPPER, ...BODY];
const BODY_DEFAULT = { rot: 0, piv: 70, aura: 0 };
// [stiffness k, damping ratio ζ] — ζ < 1 cho độ nhún khi dừng / tiếp đất
const SPRING = {
  pelvisH: [230, 0.40], lean: [300, 0.52], headTilt: [240, 0.55],
  hFx: [1000, 0.80], hFy: [1000, 0.80], hBx: [650, 0.72], hBy: [650, 0.72], wAng: [1100, 0.82],
  fFx: [900, 0.88], fFy: [900, 0.88], fBx: [900, 0.88], fBy: [900, 0.88],
  rot: [2500, 0.9], piv: [600, 0.9], aura: [200, 0.9],
};
for (const k in SPRING) SPRING[k].push(2 * SPRING[k][1] * Math.sqrt(SPRING[k][0])); // damping c
const RAW_SPRING = [5000, 1, 2 * Math.sqrt(5000)];      // mocap: rất cứng, tắt dao động

function mixPose(a, b, t) {
  const o = {};
  for (const k of KEYS) {
    const av = a[k] !== undefined ? a[k] : BODY_DEFAULT[k];
    const bv = b[k] !== undefined ? b[k] : BODY_DEFAULT[k];
    o[k] = av + (bv - av) * t;
  }
  return o;
}

/* thế thủ theo vũ khí — tham khảo video: chân rộng hình chữ A, đầu gối hơi chùng, thân gần thẳng */
function idlePose(t, ph, weapon) {
  const b = Math.sin(t * TAU * 0.55 + ph), b2 = Math.sin(t * TAU * 0.55 + ph - 0.7);
  const P = {
    pelvisH: 226 + b * 4, lean: 0.07 + b * 0.012, headTilt: -0.02 + b2 * 0.025,
    // kiếm (theo video): cầm thấp ngang hông, lưỡi chúc xuống chéo về trước; tay kia nắm đấm thủ trước ngực
    hFx: 48, hFy: 122 + b2 * 4, hBx: 70, hBy: 38 + b2 * 3,
    fFx: 92, fFy: 0, fBx: -82, fBy: 0, wAng: 1.0 + b2 * 0.03,
    rot: 0, piv: 70, aura: 0,
  };
  if (weapon === 'chakram') {        // song luân: hai tay đưa luân ra trước mặt, so le cao thấp
    P.hFx = 112; P.hFy = -18 + b2 * 4; P.hBx = -58; P.hBy = -34 + b2 * 3; P.wAng = -0.35; P.lean = 0.1 + b * 0.012;
    P.fFx = 100; P.fBx = -88; P.pelvisH = 220 + b * 4;
  } else if (weapon === 'none') {    // tay không: hai nắm đấm thủ trước ngực + nhún nhảy nhịp nhàng (thế võ sĩ)
    const bo = Math.abs(Math.sin(t * TAU * 1.6 + ph)), sw = Math.sin(t * TAU * 0.8 + ph);
    P.hFx = 118 + sw * 8; P.hFy = 10 + b2 * 4 - bo * 6; P.hBx = 86 - sw * 6; P.hBy = 40 + b2 * 3 - bo * 4;
    P.pelvisH = 222 + bo * 9; P.lean = 0.12 + sw * 0.03;
    P.fFx = 88 + sw * 6; P.fBx = -86 + sw * 6; P.fFy = -bo * 6 * (sw > 0 ? 1 : 0); P.fBy = -bo * 6 * (sw > 0 ? 0 : 1);
  }
  if (typeof WEAPON_DEFS !== 'undefined' && WEAPON_DEFS[weapon]) Object.assign(P, WEAPON_DEFS[weapon].idle(b, b2));   // vũ khí v2: thế thủ riêng
  return P;
}

const P_DASH = { pelvisH: 198, lean: 0.56, headTilt: 0.16, hFx: -22, hFy: 76, hBx: -78, hBy: 40, fFx: 104, fFy: 0, fBx: -128, fBy: 0, wAng: 2.55 };
function dashPose(p, I) {
  const P = mixPose(mixPose(I, P_DASH, Ease.easeOutCubic(seg(p, 0, 0.22))), I, Ease.easeInOutCubic(seg(p, 0.72, 1)) * 0.7);
  P.fFy -= 34 * bump(p, 0.05, 0.6);                       // nhấc chân trước khi lướt
  return P;
}

const P_JUMP = {
  crouch: { pelvisH: 172, lean: 0.34, headTilt: 0.12, hFx: -28, hFy: 88, hBx: -62, hBy: 70, fFx: 48, fFy: 0, fBx: -46, fBy: 0, wAng: 2.3 },
  rise:   { pelvisH: 252, lean: 0.10, headTilt: -0.18, hFx: 70, hFy: -40, hBx: 24, hBy: -60, fFx: 40, fFy: -105, fBx: -18, fBy: -72, wAng: -1.55 },
  fall:   { pelvisH: 246, lean: 0.16, headTilt: 0.02, hFx: 78, hFy: 18, hBx: -24, hBy: 34, fFx: 46, fFy: -28, fBx: -38, fBy: -10, wAng: -0.85 },
  land:   { pelvisH: 176, lean: 0.32, headTilt: 0.14, hFx: 72, hFy: 62, hBx: 8, hBy: 88, fFx: 62, fFy: 0, fBx: -62, fBy: 0, wAng: -0.55 },
};
const JUMP_UP = 0.18, JUMP_DOWN = 0.82;                    // pha chân rời / chạm sàn
function jumpPose(p, I) {
  if (p < JUMP_UP) return mixPose(I, P_JUMP.crouch, Ease.easeOutCubic(p / JUMP_UP));
  if (p < JUMP_DOWN) {
    const q = (p - JUMP_UP) / (JUMP_DOWN - JUMP_UP);
    if (q < 0.35) return mixPose(P_JUMP.crouch, P_JUMP.rise, Ease.easeOutExpo(q / 0.35));
    return mixPose(P_JUMP.rise, P_JUMP.fall, Ease.easeInOutCubic((q - 0.35) / 0.65));
  }
  return mixPose(P_JUMP.fall, P_JUMP.land, Ease.easeOutCubic(seg(p, JUMP_DOWN, 0.92)));
}

const P_SLASH = {
  wind:   { pelvisH: 222, lean: -0.14, headTilt: -0.12, hFx: -40, hFy: -60, hBx: 50, hBy: 25, fFx: 55, fFy: 0, fBx: -62, fBy: 0, wAng: -2.45 },
  strike: { pelvisH: 188, lean: 0.55, headTilt: 0.1, hFx: 140, hFy: 50, hBx: -135, hBy: 5, fFx: 128, fFy: 0, fBx: -165, fBy: 0, wAng: 0.8 },   // duỗi hết: tay kia kéo về sau, chân sau thẳng
};
const SLASH_IMPACT = 0.5;
function slashPose(p, I) {
  let P;
  if (p < 0.35) P = mixPose(I, P_SLASH.wind, Ease.easeOutCubic(p / 0.35));               // lấy đà
  else if (p < 0.62) P = mixPose(P_SLASH.wind, P_SLASH.strike, Ease.easeOutExpo((p - 0.35) / 0.27)); // chém
  else {                                                                                  // thu về
    const follow = mixPose(P_SLASH.strike, I, 0.45); follow.wAng = 1.3;
    P = mixPose(P_SLASH.strike, follow, Ease.easeInOutCubic((p - 0.62) / 0.38));
  }
  P.fFy -= 30 * bump(p, 0.3, 0.56);                        // bước chân trước
  return P;
}

const P_BLOCK = { pelvisH: 214, lean: -0.04, headTilt: 0.10, hFx: 62, hFy: -18, hBx: 52, hBy: 8, fFx: 42, fFy: 0, fBx: -86, fBy: 0, wAng: -1.35 };
const BLOCK_IMPACT = 0.28;
function blockPose(p, I) {
  const P = mixPose(I, P_BLOCK, Ease.easeOutBack(seg(p, 0, 0.22)));
  const r = bump(p, BLOCK_IMPACT - 0.02, 0.62);               // bị dội lại khi đỡ
  P.lean -= r * 0.16; P.hFx -= r * 24; P.hBx -= r * 18; P.headTilt -= r * 0.15; P.pelvisH -= r * 10;
  return mixPose(P, I, Ease.easeInOutCubic(seg(p, 0.8, 1)) * 0.5);
}

const P_KNOCK = {
  hit:   { pelvisH: 222, lean: -0.6, headTilt: -0.55, hFx: 80, hFy: -40, hBx: 40, hBy: -75, fFx: 75, fFy: -50, fBx: -25, fBy: 0, wAng: -0.3 },
  slide: { pelvisH: 182, lean: 0.28, headTilt: 0.15, hFx: 55, hFy: 70, hBx: -40, hBy: 60, fFx: 55, fFy: 0, fBx: -95, fBy: 0, wAng: 2.3 },
};
function knockPose(p, I) {
  if (p < 0.12) return mixPose(I, P_KNOCK.hit, Ease.easeOutExpo(p / 0.12));
  if (p < 0.5) return { ...P_KNOCK.hit };
  return mixPose(P_KNOCK.hit, P_KNOCK.slide, Ease.easeOutCubic((p - 0.5) / 0.5));
}

/* ---------------- Actor ---------------- */
class Actor {
  constructor(d, i) {
    this.id = d.id; this.color = d.color; this.rgb = hexToRgb(d.color);
    this.da = d.da || null; if (this.da) { this.color = this.da.chinh; this.rgb = hexToRgb(this.color); }   // da: vệt, tia, bóng mờ theo luôn màu chính (js/render/da.js)
    this.darkCss = rgba(this.rgb.map(c => c * 0.74), 1);
    this.weapon = d.weapon; this.explicitFacing = d.facing; this.boots = !!d.boots;
    this.x = d.x; this.ground = d.y; this.yOff = 0; this.phase = i * 1.9;
    this.fx = d.facing || (i % 2 ? -1 : 1); this.fv = 0; this.fTarget = this.fx;
    this.motion = null; this.upper = null; this.spin = 0;
    this.stance = 'stand'; this.face = 'normal'; this.thrown = false; this.jetting = false; this.lockTick = false;
    this.pendingCues = [];
    const I = idlePose(0, this.phase, this.weapon);
    this.rest = this.prevRest = 1;
    this.sp = {}; this.pose = {};
    for (const k of KEYS) { this.sp[k] = { x: I[k], v: 0 }; this.pose[k] = I[k]; }
    this.hist = []; this.ghosts = []; this.J = null; this.prevJ = null; this.tgt = null;
    this.solve();
  }

  towardOpp(world) {
    let best = null, bd = Infinity;
    for (const o of world.actors) {
      if (o === this) continue;
      const d = Math.abs(o.x - this.x);
      if (d < bd) { bd = d; best = o; }
    }
    if (!best || bd < 2) return Math.sign(this.fTarget) || 1;
    return Math.sign(best.x - this.x);
  }

  chest() {
    const J = this.J;
    return { x: lerp(J.shoulder.x, J.pelvis.x, 0.3), y: lerp(J.shoulder.y, J.pelvis.y, 0.3) };
  }

  /* pose nền theo trạng thái: đứng thở / nằm gục / tư thế thắng */
  basePose(t) {
    const I = idlePose(t, this.phase, this.weapon);
    if (this.duelStyle && typeof duelStance === 'function' && !WEAPON_DEFS[this.weapon]) Object.assign(I, duelStance(this, t));   // duel: thế đứng theo phong cách (đổi thế liên tục)
    if (this.stance === 'down') { const P = { ...I, ...POSES.lying }; P.lean += Math.sin(t * 3.2 + this.phase) * 0.02; if (this.duelStyle && typeof duelLie === 'function') duelLie(P, t, this.phase); return P; }
    if (this.stance === 'victory') { const P = { ...I, ...POSES.victory }; P.hFy += Math.sin(t * 3 + this.phase) * 4; return P; }
    if (this.stance !== 'stand' && POSES[this.stance]) {
      const P = { ...I, ...POSES[this.stance] }; P.pelvisH += Math.sin(t * 3.4 + this.phase) * 2;
      if (/Pain/.test(this.stance)) {                     // đau: thở gấp + run nhẹ
        P.lean += Math.sin(t * 7 + this.phase) * 0.03; P.headTilt += Math.sin(t * 5.3) * 0.05;
        P.hFx += Math.sin(t * 23) * 2; P.hFy += Math.sin(t * 19 + 1) * 2;
      }
      return P;
    }
    return I;
  }

  update(w) {
    const t = w.t;
    this.ink = null;
    this.prevJ = this.J;
    const flow = Blend.on(w);
    if (flow) Blend.begin(this);
    const I = flow ? Blend.ready(this.basePose(t), this, w) : this.basePose(t);
    const target = { ...I };
    let mp = null, up = null, slashing = false, yaw = null;
    const downish = this.stance === 'down' || /Pain|lie/.test(this.stance);
    let face = downish ? 'hurt' : 'normal', lockFacing = downish;
    this.jetting = false; this.lockTick = false; this.bendOvr = null; let raw = false;

    /* --- lớp thân dưới: root motion --- */
    const m = this.motion;
    if (m) {
      const p = clamp01((t - m.start) / m.dur);
      if (m.type === 'move') {
        const r = runMove(this, w, m, p, I, false);
        mp = r.pose; face = r.face || face; slashing = !!r.slashing;
        if (r.lockFacing) lockFacing = true;
        if (r.yaw != null) yaw = r.yaw;
        if (r.raw) raw = true;                      // mocap: bám sát từng frame
        if (r.bends) this.bendOvr = r.bends;
      } else if (m.type === 'dash') {
        const e = Ease.easeOutExpo(p);
        this.x = lerp(m.fx, m.tx, e); this.ground = lerp(m.fg, m.tg, e); this.yOff = 0;
        mp = dashPose(p, I); face = 'angry'; this.jetting = p < 0.7;
        if (!m.snd) { m.snd = true; w.sfx('dash', this); }
        if (w.step % 2 === 0 && p < 0.85) this.snapGhost();
        if (p < 0.7) w.jet(this, Math.sign(m.tx - m.fx) || Math.sign(this.fx) || 1, 1 - p / 0.7);
      } else if (m.type === 'step') {                       // bước chân thật: 2 chân luân phiên, chân trụ bám sàn
        const e = Ease.easeInOutCubic(p), dist = m.tx - m.fx;
        this.x = lerp(m.fx, m.tx, e); this.ground = lerp(m.fg, m.tg, e); this.yOff = 0;
        const f = Math.sign(this.fx) || 1, loc = dist * f;              // quãng theo hướng mặt (+ tiến, - lùi)
        const cyc = m.cycles, half = Math.abs(loc) / (2 * cyc), ph = e * cyc;
        const lift = m.gait === 'run' ? 75 : m.gait === 'sneak' ? 22 : 38;
        const P = { ...I };
        if (m.relaxed) { I.hFx = 18; I.hFy = 150; I.hBx = -12; I.hBy = 150; I.pelvisH = 240; I.lean = 0.03; P.pelvisH = 240; P.lean = 0.03; }
        if (m.gait === 'run') { I.hFx = 30; I.hFy = 60; I.hBx = 0; I.hBy = 60; I.pelvisH = 218; P.pelvisH = 218; I.lean = 0.42; }   // chạy: đổ người, tay co vung mạnh
        if (m.gait === 'sneak') { I.hFx = 80; I.hFy = 60; I.hBx = 40; I.hBy = 80; I.pelvisH = 192; P.pelvisH = 192; I.lean = 0.3; }  // rón rén
        const foot = (base, off) => {
          const q = ((ph + off) % 1 + 1) % 1, sg = Math.sign(loc) || 1;
          if (q < 0.5) return [base + sg * half * (0.5 - q / 0.5 * 1) * 1, 0];                       // trụ: trôi ngược về sau
          const u = (q - 0.5) / 0.5; return [base + sg * half * (-0.5 + u), -Math.sin(Math.PI * u) * lift];  // vung: nhấc lên đưa tới
        };
        [P.fFx, P.fFy] = foot(I.fFx, 0); [P.fBx, P.fBy] = foot(I.fBx, 0.5);
        P.pelvisH = I.pelvisH - 10 * Math.abs(Math.sin(Math.PI * 2 * ph)) - 6;
        P.lean = I.lean + (loc > 0 ? 0.08 : -0.06);
        if (m.gait === 'run') { P.pelvisH -= 8; P.hFy = I.hFy - Math.sin(TAU * ph) * 35; P.hBy = I.hBy + Math.sin(TAU * ph) * 35; }
        const sw = m.gait === 'run' ? 80 : m.relaxed ? 55 : m.gait === 'sneak' ? 10 : 26;
        P.hFx = I.hFx + Math.sin(TAU * ph) * sw; P.hBx = I.hBx - Math.sin(TAU * ph) * sw;     // tay vung ngược nhịp chân
        P.hFy = I.hFy - Math.abs(Math.sin(TAU * ph)) * 8; P.hBy = I.hBy - Math.abs(Math.cos(TAU * ph)) * 8;
        mp = P; face = m.relaxed ? 'normal' : 'angry';
      } else if (m.type === 'slide') {                      // bị dội lùi nhẹ khi đỡ
        const e = Ease.easeOutCubic(p);
        this.x = lerp(m.fx, m.tx, e); this.yOff = 0;
        if (w.step % 3 === 0 && p < 0.6) w.dust(this, 0.15);
      } else if (m.type === 'jump') {
        const q = seg(p, JUMP_UP, JUMP_DOWN);
        this.x = lerp(m.fx, m.tx, q); this.ground = lerp(m.fg, m.tg, q);
        this.yOff = -m.h * 4 * q * (1 - q);                       // parabola
        mp = jumpPose(p, I);
        if (!m.launched && p >= JUMP_UP) { m.launched = true; w.dust(this, 0.6); w.sfx('jump', this); }
        if (!m.landed && p >= JUMP_DOWN) { m.landed = true; w.land(this, 1); }
      } else if (m.type === 'knockback') {
        const e = Ease.easeOutExpo(p);
        this.x = lerp(m.fx, m.tx, e); this.ground = lerp(m.fg, m.tg, e);
        this.yOff = -m.h * bump(p, 0, 0.5);
        mp = knockPose(p, I); face = 'hurt'; lockFacing = true;
        if (w.step % 2 === 0 && p < 0.55) this.snapGhost();
        if (!m.landed && p >= 0.5) { m.landed = true; w.land(this, 0.6); }
      }
      if (p >= 1) { if (m.type === 'move') endMove(this, m); this.motion = null; this.yOff = 0; }
    }

    /* --- quăng ghép đôi: người bị quăng đi theo cung QUANH người quăng (trước mặt → qua vai → sau lưng) --- */
    if (m && m.type === 'move' && m.def.pathFollow) {
      if (!m.thrower) {
        const ev = m.ev || {}, cand = w.actors.filter(o => o !== this);
        m.thrower = (ev.follow && w.byId[ev.follow]) || cand.reduce((b, o) => (!b || Math.abs(o.x - this.x) < Math.abs(b.x - this.x)) ? o : b, null);
        m.side = Math.sign(this.x - (m.thrower ? m.thrower.x : this.x)) || 1;      // đang đứng phía nào của người quăng
      }
      const B = m.thrower;
      if (B) {
        // vòng cung RỘNG + THẤP quanh vai người quăng: trước mặt → qua vai → xuống sau lưng (không vọt thẳng đứng)
        const p = clamp01((t - m.start) / m.dur), q = seg(p, 0, 0.72);
        const ang = Math.PI * Ease.easeInOutSine(q);                                // 0 = trước mặt, π = sau lưng
        const Rx = 215, Hy = 235;
        const px = clamp(B.x + m.side * Math.cos(ang) * Rx * (p < 0.62 ? 1 : 1.15), -250, W + 250),   // rơi trong sân, không bị kéo về nằm dưới chân người quăng
               py = -Math.sin(ang) * Hy * (1 - seg(p, 0.55, 0.62));
        if (m.bx == null) { m.bx = this.x - px; m.by = this.yOff - py; }              // vị trí thật lúc bắt đầu → hoà dần vào cung, không giật
        const fade = 1 - Ease.easeInOutCubic(seg(p, 0, 0.3));
        this.x = px + m.bx * fade; this.yOff = py + m.by * fade;
        this.fTarget = -m.side; this.fx = -m.side;                                   // luôn hướng mặt về người quăng ban đầu
        // người quăng: 2 tay khoá vào chân người bị quăng tới khi buông
        B.grabTarget = this; B.grabUntil = m.start + m.dur * 0.5;
      }
    }
    /* --- ghép đôi: bị nắm/nhấc → gốc bám theo khớp của người nắm (vai/tay/hông) --- */
    if (m && m.ev && m.ev.follow && !(m.def && m.def.pathFollow) && w.byId[m.ev.follow] && w.byId[m.ev.follow] !== this) {
      const B = w.byId[m.ev.follow], pt = B.J[m.ev.followAt] || B.J.shoulder, dir = Math.sign(B.fx) || 1;
      let k = Ease.easeOutCubic(clamp01((t - m.start) / Math.min(0.15, m.dur)));          // 0.15s đầu kéo dần vào điểm nắm
      if (w.sc.combat === 'v2') {                                  // v2: thời gian kéo vào theo khoảng cách (~900px/s), không giật
        if (m.fdur == null) m.fdur = clamp(Math.hypot(pt.x - this.x, pt.y - (this.ground + this.yOff)) / 900, 0.15, 0.45), m.fx0 = this.x, m.fy0 = this.yOff;
        k = Ease.easeInOutCubic(clamp01((t - m.start) / Math.min(m.fdur, m.dur)));
      }
      const tx = pt.x + dir * m.ev.fdx - (this.sepX || 0);
      const ty = Math.min(0, (pt.y + m.ev.fdy) - this.ground + this.pose.pelvisH);
      if (w.sc.combat === 'v2') { this.x = lerp(m.fx0, tx, k); this.yOff = lerp(m.fy0, ty, k); } else { this.x = lerp(this.x, tx, k); this.yOff = lerp(this.yOff, ty, k); }
    }

    /* --- lớp thân trên: đòn đánh / đỡ --- */
    const u = this.upper;
    if (u) {
      const p = clamp01((t - u.start) / u.dur);
      if (u.type === 'move') {
        const r = runMove(this, w, u, p, I, true);
        up = r.pose; face = r.face || face; slashing = slashing || !!r.slashing;
      } else if (u.type === 'slash') {
        up = slashPose(p, I);
        slashing = p > 0.3 && p < 0.75;
        face = p > 0.3 && p < 0.7 ? 'shout' : 'angry';
        if (!u.snd && p >= 0.33) { u.snd = true; w.sfx('slash', this); }          // whoosh lúc bắt đầu chém
        if (u.imp && !u.done && p >= SLASH_IMPACT) { u.done = true; u.fireImpact = true; }
      } else {
        up = blockPose(p, I); face = 'grit';
        if (!u.done && p >= BLOCK_IMPACT) { u.done = true; u.fireImpact = true; }
      }
      if (p >= 1) { if (u.type === 'move') endMove(this, u); this.upper = null; }
    }

    if (mp) Object.assign(target, mp);
    if (up) {
      for (const k of UPPER) target[k] = up[k];
      target.aura = Math.max(target.aura, up.aura || 0);
      if (!mp) for (const k of LOWER) target[k] = up[k];
    }
    this.face = face;

    /* --- LỚP TAY PHỤ (học từ video): tay tự phản ứng theo thân khi KHÔNG ra đòn tay / đỡ ---
       đá → dang tay giữ thăng bằng · bay/ngã → dang rộng, quăng quật · bị đánh → văng tay · nghỉ → gập duỗi nhịp nhàng */
    if (!raw && !this.upper) {
      const handsBusy = m && m.type === 'move' && m.def.handsBusy;
      const st = this.armSt || (this.armSt = { ph: this.phase * 3 });
      st.ph += DT;
      const ph = st.ph;
      const lift = Math.max(0, -Math.min(target.fFy, target.fBy));                 // độ nhấc chân (đá/gối)
      const kick = clamp((lift - 45) / 120, 0, 1);
      const air = clamp((-this.yOff - 30) / 160, 0, 1);
      const hurt = face === 'hurt' && (m || this.yOff < -10) ? 1 : 0;
      const ext = (hx, hy, L) => { const d = Math.hypot(hx, hy) || 1; return [hx / d * L, hy / d * L]; };
      const blend = (k, keyX, keyY, x, y) => { target[keyX] = lerp(target[keyX], x, k); target[keyY] = lerp(target[keyY], y, k); };
      if (!handsBusy) {
        // đá: tay trước đưa ra trước-chếch lên, tay sau vung ra sau-dưới, gần duỗi thẳng (đối trọng chân)
        if (kick > 0 && this.weapon !== 'sword') blend(kick * 0.85, 'hFx', 'hFy', 95, -95);
        if (kick > 0) blend(kick * 0.9, 'hBx', 'hBy', -155, 45 + Math.sin(ph * 9) * 8);
        // bay / nhảy: dang tay rộng, đung đưa
        if (air > 0 && !hurt) {
          const [bx, by] = ext(target.hBx - 40, target.hBy - 60, 165);
          blend(air * 0.6, 'hBx', 'hBy', bx, by + Math.sin(ph * 6) * 15);
          if (this.weapon !== 'sword') { const [fx2, fy2] = ext(target.hFx + 30, target.hFy - 40, 160); blend(air * 0.45, 'hFx', 'hFy', fx2, fy2); }
        }
        // bị đánh / văng: hai tay quăng quật duỗi thẳng theo hướng ngược chuyển động
        if (hurt) {
          const fl = Math.sin(ph * 13), fl2 = Math.sin(ph * 11 + 1.7);
          blend(0.75, 'hFx', 'hFy', 120 + fl * 40, -120 + fl2 * 50);
          blend(0.75, 'hBx', 'hBy', 40 + fl2 * 50, -165 + fl * 30);
        }
      }
      // nghỉ / bước: gập-duỗi khuỷu thay đổi nhịp nhàng, hai tay lệch pha (không đơ)
      if (!m || m.type === 'step' || m.type === 'slide') {
        const a1 = Math.sin(ph * 2.7 + 0.4), a2 = Math.sin(ph * 2.1 + 2.2), a3 = Math.sin(ph * 4.3);
        target.hFx += a1 * 9; target.hFy += a2 * 7 + a3 * 3;
        target.hBx += a2 * 11; target.hBy += a1 * 8;
        if (this.weapon === 'none' && this.stance === 'stand') {                    // võ sĩ: tay thủ nhích ra-vào như dò đòn
          const poke = Math.max(0, Math.sin(ph * 1.9)) ** 6;
          target.hFx += poke * 45; target.hFy -= poke * 8;
        }
      }
      // ngả người mạnh → tay đưa ngược để cân bằng
      const lb = clamp(-target.lean - 0.25, 0, 0.6);
      if (lb > 0 && !hurt) { target.hFx += lb * 90; target.hBx += lb * 80; target.hFy -= lb * 60; }
    }

    if (flow) Duet.flow(this, w, target);
    this.crisp = flow;

    /* --- ghép đôi: lăn giằng co / chụp chân --- */
    this.grab = null; this.footGrab = null;
    if (this.grabTarget && t < this.grabUntil && this.grabTarget.J) {
      const V = this.grabTarget.J;
      this.grab = { x: lerp(V.kneeF.x, V.footF.x, 0.35), y: lerp(V.kneeF.y, V.footF.y, 0.35) };
    } else this.grabTarget = null;
    if (m && m.type === 'move' && m.partner) {
      const B = m.partner, p = clamp01((t - m.start) / m.dur);
      if (m.pair) {                                             // 2 người lăn quanh tâm chung, thay nhau ở trên
        const th = m.phase0 + m.pair.turns * TAU * Ease.easeInOutCubic(p);
        this.x = m.pair.c + Math.cos(th) * (70 + 60 * Ease.easeInOutCubic(seg(p, 0.75, 1)));   // cuối pha lăn tách ra, không bật dậy dính nhau
        if (w.sc.combat === 'v2') {                                // v2: vào quỹ đạo lăn từ vị trí thật (không dịch tức thời)
          if (m.gx0 == null) m.gx0 = m.fx;
          this.x = lerp(m.gx0, this.x, Ease.easeInOutCubic(seg(p, 0, 0.15)));
        } this.yOff = -Math.max(0, Math.sin(th)) * 85;
        target.rot = -1.5708 - (th - m.phase0); target.piv = 0;
        this.fTarget = Math.sign(B.x - this.x) || this.fTarget;
        lockFacing = true;
      } else if (m.def.vault) {                                  // giậm lên người đối thủ
        if (m.cx == null) m.cx = B.x;                          // chốt tâm đối thủ lúc bắt đầu (đối thủ bị đá văng không kéo theo)
        const side = m.side, dir = -side, cx = m.cx;
        const kick = m.def.key === 'stepVaultKick';
        const plantX = cx + side * (kick ? 170 : 190);          // đứng trước đối thủ, duỗi chân đặt lên ngực (đá: gần hơn để chân với tới mặt)
        const endX = clamp(kick ? cx + side * 230 : cx + side * 420, -200, W + 200);   // flip: lộn ra xa; kick: đáp lại trước mặt
        if (p < 0.34) { this.x = lerp(m.x0, plantX, Ease.easeInOutCubic(p / 0.34)); this.yOff = -40 * Ease.easeInQuad(seg(p, 0.22, 0.34)); }
        else if (p < 0.44) { this.x = plantX; this.yOff = -40 - 60 * seg(p, 0.34, 0.44); }
        else {                                                   // bật lên từ ngực đối thủ, bay theo cung
          const q = seg(p, 0.44, 0.92);
          this.x = lerp(plantX, endX, Ease.easeInOutCubic(q)); this.yOff = -100 * (1 - q) - (kick ? 260 : 330) * Math.sin(Math.PI * q);
        }
        if (p > 0.26 && p < 0.46) this.footGrab = { x: B.J.neck.x * 0.4 + B.J.pelvis.x * 0.6, y: B.J.neck.y * 0.4 + B.J.pelvis.y * 0.6 };   // chân giậm đúng ngực
        if (!kick && p > 0.5 && p < 0.9) target.rot = -TAU * Ease.easeInOutCubic(seg(p, 0.5, 0.9)), target.piv = 80;     // lộn ra sau
        this.fTarget = dir; lockFacing = true;
      } else if (m.def.key === 'catchLeg') {                    // 2 tay bám đúng bàn chân đối thủ
        const side = m.side ?? (m.side = Math.sign(this.x - B.x) || 1), foot = B.J.footF;
        const k = Ease.easeOutCubic(seg(p, 0, 0.25));
        this.x = lerp(this.x, foot.x + side * 105, k);
        this.grab = { x: foot.x + side * 12, y: foot.y };
        this.fTarget = -side; lockFacing = true;
        if (p > 0.55) this.x += side * 3;                          // kéo giật chân về phía mình
      } else if (m.def.key === 'caughtLeg') {
        this.yOff = -Math.abs(Math.sin((t - m.start) * 11)) * 14;  // lò cò giữ thăng bằng
        this.fTarget = Math.sign(B.x - this.x) || this.fTarget; lockFacing = true;
        if (B.motion && B.motion.def && B.motion.def.key === 'catchLeg' && p > 0.55) this.x += (Math.sign(B.x - this.x) || 1) * 3;
      }
    }

    /* --- spring physics: pose blending (2 substeps, semi-implicit Euler) --- */
    const h = DT / 2, firm = flow && !!this.motion?.def?.composed;
    for (const k of KEYS) {
      const s = this.sp[k];
      let tg = target[k];
      // Khung cuối của vòng lộn: góc đã về 0 thì đích cũng về cùng vòng.
      if (k === 'rot' && !this.motion && Blend.on(w)) tg -= Math.round((tg-s.x)/TAU)*TAU;
      if (this.ink) {
        // Kết thúc một vòng lộn ở góc tương đương, không để lò xo quay ngược lại.
        s.x = this.pose[k] = k === 'rot' && !this.motion ? wrapAngle(tg) : tg;
        s.v = 0; continue;
      }
      // Mocap có thể kết thúc ở ±2π. Đổi hệ góc trước khi lò xo trở về dáng nghỉ.
      if (w.sc.cuts?.length && m?.def?.mocap && !this.motion && ['lean','headTilt','wAng'].includes(k)) {
        const shift=k==='headTilt' ? .85*Math.round(target.lean/TAU)*TAU : 0;
        s.x=this.pose[k]=wrapAngle(tg+shift);
        s.v=0;
        continue;
      }
      const [K, , C] = raw ? RAW_SPRING : firm ? Duet.spring(k) : SPRING[k];
      for (let i = 0; i < 2; i++) { s.v += (K * (tg - s.x) - C * s.v) * h; s.x += s.v * h; }
      this.pose[k] = s.x;
    }
    if (this.phys && typeof physPose === 'function') physPose(this);   // v2: góc xoay toàn thân do vật lý

    /* --- facing (quay người mượt bằng spring; yaw = xoay 360° ngang) --- */
    if (m && m.ev && m.ev.target && w.byId[m.ev.target] && !(m.def && m.def.mocap)) {   // đang ra đòn: luôn hướng về mục tiêu
      const dT = w.byId[m.ev.target].x - this.x;
      if (Math.abs(dT) > 30) { this.fTarget = Math.sign(dT); lockFacing = true; }
    }
    if (!lockFacing && this.stance!=='leaveStage') {
      let o = null, bd = Infinity;
      for (const q of w.actors) if (q !== this) { const d = Math.abs(q.x + (q.sepX || 0) - this.x - (this.sepX || 0)); if (d < bd) { bd = d; o = q; } }
      const d0 = o ? Math.sign(o.x + (o.sepX || 0) - this.x - (this.sepX || 0)) : 0;
      if (o && (bd > 70 || Math.sign(this.fTarget) === d0)) this.fTarget = d0 || this.fTarget;   // vùng đệm 70px
    }
    if (yaw != null) { this.fx = (Math.sign(this.fTarget) || 1) * yaw; this.fv = 0; }
    else {
      const FK = 220, FC = 2 * 0.9 * Math.sqrt(FK);
      this.fv += (FK * (this.fTarget - this.fx) - FC * this.fv) * DT;
      this.fx = clamp(this.fx + this.fv * DT, -1, 1);
    }

    this.spin += DT * (slashing ? 26 : 4);
    this.rawArms = raw;
    this.solve(true);
    if (w.sc.inkStage) stepInkSilk(this,t);
    if (this.ink) anchorInk(this);

    /* --- cột sống cong (như video): bay/co gối → còng lưng về trước; bị đánh → ưỡn ra sau; cúi/ngả nhanh → cong theo quán tính --- */
    {
      const air = clamp((-this.yOff - 20) / 140, 0, 1);
      const tuck = clamp((Math.max(0, -Math.min(this.pose.fFy, this.pose.fBy)) - 50) / 110, 0, 1);
      const hurtK = this.face === 'hurt' && (this.motion || this.yOff < -10) ? 1 : 0;
      const arch = clamp(-this.pose.lean - 0.15, 0, 0.7) * 0.9;           // ngả ra sau → lưng ưỡn thành vòng cung
      const tgtC = raw ? 0 : clamp(air * 0.3 + tuck * 0.32 - hurtK * 0.45 - arch + this.sp.lean.v * 0.05 + (this.pose.lean > 0.45 ? (this.pose.lean - 0.45) * 0.6 : 0), -0.7, 0.6);
      const sc = this.spineSt || (this.spineSt = { x: 0, v: 0 });
      sc.v += (260 * (tgtC - sc.x) - 2 * 0.6 * Math.sqrt(260) * sc.v) * DT; sc.x += sc.v * DT;    // lò xo hơi nhún
      this.spine = this.ink ? this.ink.bend : sc.x;
    }

    /* --- FX theo vũ khí / chiêu (sau solve để toạ độ đúng frame này) --- */
    if (u && u.fireImpact) {
      u.fireImpact = false;
      if (u.type === 'block') w.clash(this, u.imp);
      else w.strike(this, u.imp);
    }
    for (const [mv, c] of this.pendingCues) w.moveCue(this, mv, c);
    this.pendingCues.length = 0;
    if (this.lockTick) w.lockTick(this);
    if (this.pose.aura > 0.3) w.chargeMotes(this, this.pose.aura);
    if (this.boots && (this.jetting || this.yOff < -12)) w.bootJet(this);
    this.stepRest(w);
    const J0 = this.displayJoints(1, t);
    if (this.weapon === 'chakram') w.embers(J0, slashing);
    else if (this.weapon === 'sword' && slashing) w.motes(this);

    this.vx = this.x + (this.sepX || 0) - (this._px ?? this.x); this._px = this.x + (this.sepX || 0);
    (this.lhist || (this.lhist = [])).push({ hF: { ...J0.handF }, hB: { ...J0.handB }, fF: { ...J0.footF }, fB: { ...J0.footB } });
    if (this.lhist.length > 7) this.lhist.shift();
    if (this.motion?.def?.noTrail) this.hist.length = 0;      // vũ khí ôm sát người, vệt sẽ đè lên mặt
    this.hist.push(this.weaponSample(J0));
    if (this.hist.length > TRAIL_FRAMES + 1) this.hist.shift();
    for (const g of this.ghosts) g.life -= 0.09;
    this.ghosts = this.ghosts.filter(g => g.life > 0);
  }

  impulse(strength) {
    this.sp.pelvisH.v -= 720 * strength;   // nhún xuống khi tiếp đất
    this.sp.lean.v += 2.2 * strength;
  }

  /* Forward pass: pose (local) -> skeleton (world) qua IK, rồi xoay toàn thân nếu có rot */
  solve(dyn = false) {
    const P = this.pose, f = this.fx, s = f >= 0 ? 1 : -1;
    const rootX = this.x + (this.sepX || 0), rootY = this.ground + this.yOff;
    const upright = Math.abs(P.rot) < 0.25;                       // xoay nhiều thì không ép chân xuống sàn
    const pel = { x: rootX, y: rootY - P.pelvisH };
    const sl = Math.sin(P.lean), cl = Math.cos(P.lean), T = DIM.torso, Ts = T - DIM.shoulderDrop;
    const neck = { x: pel.x + sl * T * f, y: pel.y - cl * T };
    const sh = { x: pel.x + sl * Ts * f, y: pel.y - cl * Ts };
    const ha = P.lean * 0.85 + P.headTilt, hd = DIM.neck + DIM.headR;
    const head = { x: neck.x + Math.sin(ha) * hd * f, y: neck.y - Math.cos(ha) * hd };

    const fy = v => upright ? Math.min(rootY + v, this.ground) : rootY + v;
    const tFF = { x: rootX + P.fFx * f, y: fy(P.fFy) };
    const tFB = { x: rootX + P.fBx * f, y: fy(P.fBy) };
    // Khi gối đã hạ, giữ ống chân sát sân để IK không lật khớp lúc lò xo nhún.
    const folding=['oneKnee','lookUp','headLow'].includes(this.stance) ||
      (this.motion?.def?.key==='riseToKnee' && P.fBx < -190);
    if(folding && upright && P.pelvisH<128 && P.fBx < -180) {
      const h=clamp(P.pelvisH-4,0,DIM.thigh);
      tFB.x=pel.x-s*(Math.sqrt(DIM.thigh**2-h*h)+Math.sqrt(DIM.shin**2-7**2));
      tFB.y=rootY-11;
    }
    const o = this.bendOvr;                                              // mocap: hướng gập lấy theo video
    if (this.footGrab) { tFF.x = this.footGrab.x; tFF.y = this.footGrab.y; }
    const lF = ik2(pel.x, pel.y, tFF.x, tFF.y, DIM.thigh, DIM.shin, s * (o ? o[2] : -1)); // gối gập về trước
    const lB = ik2(pel.x, pel.y, tFB.x, tFB.y, DIM.thigh, DIM.shin, s * (o ? o[3] : -1));

    // vai xoay theo đòn: tay nào duỗi ra thì vai bên đó đưa tới (cảm giác vặn người như video)
    const twist = this.vai ?? clamp((P.hFx - P.hBx) / 220, -1, 1) * 12;   // vai: phim `flow.song` tự tính nhịp vặn vai (px)
    let shF = { x: sh.x + twist * f, y: sh.y - Math.abs(twist) * 0.3 };
    let shB = { x: sh.x - twist * f, y: sh.y + Math.abs(twist) * 0.3 };
    let tHF = { x: sh.x + P.hFx * f, y: sh.y + P.hFy };
    let tHB = { x: sh.x + P.hBx * f, y: sh.y + P.hBy };

    const J = {
      pelvis: pel, neck, shoulder: sh, head,
      kneeF: lF.j, footF: lF.e, kneeB: lB.j, footB: lB.e,
      wDir: { x: Math.cos(P.wAng) * f, y: Math.sin(P.wAng) },
    };

    /* xoay toàn thân quanh tâm nằm trên trục thân (cách hông piv px) */
    const rw = P.rot * s;
    if (Math.abs(rw) > 1e-4) {
      const pv = { x: pel.x + sl * P.piv * f, y: pel.y - cl * P.piv };
      const cr = Math.cos(rw), sr = Math.sin(rw);
      const R = q => { const dx = q.x - pv.x, dy = q.y - pv.y; return { x: pv.x + dx * cr - dy * sr, y: pv.y + dx * sr + dy * cr }; };
      for (const k in J) if (k !== 'wDir') J[k] = R(J[k]);
      shF = R(shF); shB = R(shB); tHF = R(tHF); tHB = R(tHB);
      const d = J.wDir; J.wDir = { x: d.x * cr - d.y * sr, y: d.x * sr + d.y * cr };
    }

    // quán tính tay: bàn tay bám đích bằng lò xo trong không gian thế giới → trễ nhịp, vọt qua, dội lại theo thân
    const follow = dyn && !this.rawArms;
    const AS = this.arm || (this.arm = { F: { x: tHF.x, y: tHF.y, vx: 0, vy: 0 }, B: { x: tHB.x, y: tHB.y, vx: 0, vy: 0 } });
    const fast = Math.abs(this.sp.rot.v) > 2 ? 3 : 1;
    const track = (st, tgt, K, Z) => {
      if (!follow) { st.x = tgt.x; st.y = tgt.y; st.vx = st.vy = 0; return { x: tgt.x, y: tgt.y }; }
      K *= fast; const C = 2 * Z * Math.sqrt(K), h = DT / 2;
      for (let i = 0; i < 2; i++) {
        st.vx += (K * (tgt.x - st.x) - C * st.vx) * h; st.vy += (K * (tgt.y - st.y) - C * st.vy) * h;
        st.x += st.vx * h; st.y += st.vy * h;
      }
      const dx = st.x - tgt.x, dy = st.y - tgt.y, d = Math.hypot(dx, dy);
      if (d > 120) { st.x = tgt.x + dx / d * 120; st.y = tgt.y + dy / d * 120; }   // không để tay tụt quá xa
      return { x: st.x, y: st.y };
    };
    if (this.grab) { tHF = { x: this.grab.x, y: this.grab.y - 10 }; tHB = { x: this.grab.x - f * 18, y: this.grab.y + 10 }; }
    const hF = track(AS.F, tHF, 950, 0.5), hB = track(AS.B, tHB, 380, 0.42);
    const stretch = this.ink?.stretch || 1;
    const aF = ik2(shF.x, shF.y, hF.x, hF.y, DIM.upper * stretch, DIM.fore * stretch, s * (o ? o[0] : 1));
    const aB = ik2(shB.x, shB.y, hB.x, hB.y, DIM.upper, DIM.fore, s * (o ? o[1] : 1));
    J.shoulderF = shF; J.shoulderB = shB;
    J.elbowF = aF.j; J.handF = aF.e; J.elbowB = aB.j; J.handB = aB.e;
    const tg = { tHF, tHB, tFF, tFB };
    if (Math.abs(rw) > 1e-4) {                                           // đích chân cũng xoay để debug đúng chỗ
      const pv = { x: pel.x + sl * P.piv * f, y: pel.y - cl * P.piv }, cr = Math.cos(rw), sr = Math.sin(rw);
      for (const k of ['tFF', 'tFB']) { const q = tg[k], dx = q.x - pv.x, dy = q.y - pv.y; tg[k] = { x: pv.x + dx * cr - dy * sr, y: pv.y + dx * sr + dy * cr }; }
    }

    let bx = J.handB.x - J.elbowB.x, by = J.handB.y - J.elbowB.y;
    const bl = Math.hypot(bx, by) || 1; bx /= bl; by /= bl;           // luân tay sau nối dài cẳng tay
    J.wDirB = { x: bx, y: by };
    J.c1 = { x: J.handF.x + J.wDir.x * CHAKRAM_R, y: J.handF.y + J.wDir.y * CHAKRAM_R };
    J.c2 = { x: J.handB.x + bx * CHAKRAM_R, y: J.handB.y + by * CHAKRAM_R };
    this.J = J; this.tgt = tg;
  }

  /* mẫu vũ khí cho motion trail: kiếm lưu (tay, góc, dài) để nội suy theo cung tròn */
  weaponSample(J = this.J) {
    const d = J.wDir;
    if (this.weapon === 'chakram') return { c1: { ...J.c1 }, c2: { ...J.c2 } };
    if (this.weapon === 'none') {
      const a = Math.atan2(J.handF.y - J.elbowF.y, J.handF.x - J.elbowF.x);
      return { hx: J.handF.x, hy: J.handF.y, a, len: 26 };
    }
    return { hx: J.handF.x, hy: J.handF.y, a: Math.atan2(d.y, d.x), len: SWORD_LEN * Math.hypot(d.x, d.y) };
  }

  // Tính theo bước mô phỏng để tua và xuất phim có cùng dáng nghỉ.
  stepRest(w) {
    this.prevRest = this.rest;
    const still = !Blend.on(w) && this.stance === 'stand' && !this.motion && !this.upper &&
      !this.ink && !this.phys && !this.koPant && !this.yOff && !this.grab &&
      !w.attacks.some(r => r.T === this) && !w.pendingHits.some(r => r.target === this);
    this.rest = clamp01(this.rest + (still ? DT / 0.3 : -DT / 0.1));
  }

  // Dùng cùng bộ xương hiển thị cho hình chính, bóng và phản chiếu.
  // Giữ nguyên J của mô phỏng để các phim cũ vẫn khớp mốc tiếp xúc.
  displayJoints(alpha, t) {
    const J = lerpJ(this.prevJ, this.J, alpha);
    const k = Ease.easeInOutSine(lerp(this.prevRest, this.rest, alpha));
    if (!k || this.ink) return J;
    const side = Math.sign(this.fx) || 1, spread = 62;
    const reach = DIM.thigh + DIM.shin - 0.02;
    const floor = this.ground - 2; // Cùng mặt sàn với groundClamp.
    const pelvis = { x:J.pelvis.x, y:floor - Math.sqrt(reach * reach - spread * spread) };
    const lean = side * (0.025 + 0.012 * Math.sin(t * TAU * 0.55 + this.phase));
    const above = (p, len, angle) => ({x:p.x + len * Math.sin(angle), y:p.y - len * Math.cos(angle)});
    const neck = above(pelvis, DIM.torso, lean);
    const shoulder = above(pelvis, DIM.torso - DIM.shoulderDrop, lean);
    const head = above(neck, DIM.neck + DIM.headR, lean + side * this.pose.headTilt);
    const tall = {...J, pelvis, neck, shoulder, head};
    for (const key of ['shoulderF','shoulderB','elbowF','elbowB','handF','handB','c1','c2']) {
      tall[key] = {x:J[key].x + shoulder.x - J.shoulder.x, y:J[key].y + shoulder.y - J.shoulder.y};
    }
    // Khi lưng đã thẳng, đưa tay sau ra khỏi bóng đầu.
    if (this.duelStyle === 'kungfu' && !WEAPON_DEFS[this.weapon]) {
      const arm = tall.shoulderB;
      const L = ik2(arm.x, arm.y, arm.x - side * 88, arm.y + 95 + 4 * Math.sin(t * 3 + this.phase),
        DIM.upper, DIM.fore, side);
      tall.elbowB = L.j;
      tall.handB = L.e;
      const angle = Math.atan2(L.e.y - L.j.y, L.e.x - L.j.x);
      tall.wDirB = {x:Math.cos(angle), y:Math.sin(angle)};
      tall.c2 = {x:L.e.x + tall.wDirB.x * CHAKRAM_R, y:L.e.y + tall.wDirB.y * CHAKRAM_R};
    }
    for (const leg of ['F','B']) {
      const x = pelvis.x + (leg === 'F' ? side : -side) * spread;
      const L = ik2(pelvis.x, pelvis.y, x, floor, DIM.thigh, DIM.shin, -side);
      tall['knee'+leg] = L.j;
      tall['foot'+leg] = L.e;
    }
    return lerpJ(J, tall, k);
  }

  snapGhost() { this.ghosts.push({ J: cloneJ(this.J), life: 0.9 }); }
}

function lerpPt(p, q, k) { return { x: p.x + (q.x - p.x) * k, y: p.y + (q.y - p.y) * k }; }
function cloneJ(J) { const o = {}; for (const k in J) o[k] = { x: J[k].x, y: J[k].y }; return o; }
function lerpJ(a, b, t) {
  if (!a || t >= 1) return b;
  const o = {};
  for (const k in b) o[k] = { x: a[k].x + (b[k].x - a[k].x) * t, y: a[k].y + (b[k].y - a[k].y) * t };
  return o;
}

/* ---------------- Vẽ nhân vật ---------------- */
/* tay/chân kiểu "dải mềm" như video: đường cong mượt đi qua khớp giữa (không gãy góc),
   gần duỗi thì gần thẳng, gập nhiều thì uốn tròn; đầu ngọn hơi thon */
function limb(A, M, B, w, col) {
  const mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  const cx = 2 * M.x - mx, cy = 2 * M.y - my;                    // điểm điều khiển để đường cong đi qua M
  ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo(cx, cy, B.x, B.y); ctx.stroke();
}
// Khớp rõ hơn cho luồng câu đòn: hai đoạn thẳng, bo tròn ở khuỷu và gối.
function crispLimb(A, M, B, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w;
  const ax = A.x - M.x, ay = A.y - M.y, bx = B.x - M.x, by = B.y - M.y, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
  // Chi gập gắt thì bán kính phải nhỏ lại, nếu không arcTo vẽ gai vượt ra ngoài chi.
  const fold = Math.acos(clamp((ax * bx + ay * by) / (la * lb || 1), -1, 1));
  const r = Math.min(la, lb) * 0.42 * Math.min(1, Math.tan(fold / 2));
  ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.arcTo(M.x, M.y, B.x, B.y, r); ctx.lineTo(B.x, B.y); ctx.stroke();
}
function poly(pts, w, col) {
  ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
  ctx.stroke();
}

function drawGhosts(a) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const g of a.ghosts) {
    const J = g.J, m = a._gon ? .55 : 1, c = rgba(a.rgb, g.life * (a._gon ? .24 : .3));
    limb(J.pelvis, J.kneeB, J.footB, 18*m, c); limb(J.pelvis, J.kneeF, J.footF, 18*m, c);
    poly([J.pelvis, J.neck, J.head], 20*m, c);
    limb(J.shoulderF || J.shoulder, J.elbowF, J.handF, 17*m, c); limb(J.shoulderB || J.shoulder, J.elbowB, J.handB, 17*m, c);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(J.head.x, J.head.y, DIM.headR, 0, TAU); ctx.fill();
  }
  ctx.restore();
}

function drawShadow(a, J) {
  const air = clamp(-a.yOff / 500, 0, 0.7);
  ctx.save();
  ctx.fillStyle = `rgba(0,0,0,${0.5 * (1 - air)})`;
  const w = a.stance === 'down' ? 180 : 95;
  ctx.beginPath(); ctx.ellipse(J.pelvis.x, a.ground + 4, w * (1 - air * 0.6), 14 * (1 - air * 0.5), 0, 0, TAU); ctx.fill();
  // quầng sáng màu nhân vật hắt lên sàn
  const gl = ctx.createRadialGradient(J.pelvis.x, a.ground, 0, J.pelvis.x, a.ground, 220);
  gl.addColorStop(0, rgba(a.rgb, 0.16 * (1 - air))); gl.addColorStop(1, rgba(a.rgb, 0));
  ctx.fillStyle = gl; ctx.beginPath(); ctx.ellipse(J.pelvis.x, a.ground, 220, 40, 0, 0, TAU); ctx.fill();
  ctx.restore();
}

/* biểu cảm: trục mặt bám theo đầu (kể cả khi lộn/nằm) */
function drawFace(a, J) {
  const ux0 = J.head.x - J.neck.x, uy0 = J.head.y - J.neck.y, L = Math.hypot(ux0, uy0) || 1;
  const N = a.nhin; if (N?.gay) return;                            // đang quay lưng đi: chỉ thấy gáy
  let U = { x: ux0 / L, y: uy0 / L }, f = a.fx * (a.ink?.glance ?? 1);
  if (N) {                                                          // mắt khóa vào đối thủ: trục mặt theo đường nhìn, không ngửa theo thân
    const g = clamp(Math.atan2(N.to.y - J.head.y, Math.abs(N.to.x - J.head.x) || 1), -.3, .3), V = { x: Math.sin(g) * N.d, y: -Math.cos(g) };
    const x = lerp(U.x, V.x, N.k), y = lerp(U.y, V.y, N.k), l = Math.hypot(x, y) || 1; U = { x: x / l, y: y / l }; f = lerp(f, N.d, N.k);
  }
  const F = { x: -U.y, y: U.x }, af = Math.abs(f);
  const S = DIM.headR / 36;                                       // toạ độ mặt thiết kế cho đầu r=36, scale theo đầu thật
  const P = (fw, upv) => ({ x: J.head.x + F.x * fw * S * f + U.x * upv * S, y: J.head.y + F.y * fw * S * f + U.y * upv * S });
  const ang = Math.atan2(U.y, U.x) + Math.PI / 2;
  const dark = a.da?.kieu === 'bong' ? '#ffffff' : '#0b0d14';
  ctx.save(); ctx.shadowBlur = 0; ctx.fillStyle = dark; ctx.strokeStyle = dark; ctx.lineCap = 'round';
  const line = (A, B, w) => { ctx.lineWidth = w * S; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke(); };
  const ell = (C, rx, ry) => { ctx.beginPath(); ctx.ellipse(C.x, C.y, Math.max(0.5, rx * S), ry * S, ang, 0, TAU); ctx.fill(); };
  const face = a.face;
  if (face === 'hurt') {
    line(P(9, 11), P(19, 5), 4); line(P(19, 5), P(9, -1), 4);      // mắt nhắm ">"
    line(P(4, 15), P(24, 20), 4);                                   // lông mày nhướn
    ell(P(18, -14), 4 * af + 1, 5);
  } else {
    ell(P(15, 5), 3.5 + 3.5 * af, face === 'angry' || face === 'shout' || face === 'grit' ? 5 : 6);
    if (face !== 'normal') line(P(3, 19), P(28, 10), 5);            // lông mày nhíu
    if (face === 'shout') ell(P(19, -14), 5 * af + 1.5, 8);
    else if (face === 'grit') line(P(9, -13), P(27, -11), 4);
  }
  ctx.restore();
}

/* giày phản lực + lửa phụt */
function drawBoots(a, J) {
  const jet = a.jetting || a.yOff < -12;
  for (const [knee, foot] of [[J.kneeB, J.footB], [J.kneeF, J.footF]]) {
    const dx = foot.x - knee.x, dy = foot.y - knee.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const top = { x: foot.x - ux * 50, y: foot.y - uy * 50 }, bot = { x: foot.x + ux * 8, y: foot.y + uy * 8 };
    if (jet) {
      const fl = 55 + 25 * Math.sin(renderFrame * 1.3 + foot.x * 0.01);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowBlur = 0;
      const tip = { x: bot.x + ux * fl, y: bot.y + uy * fl }, nx = -uy, ny = ux;
      for (const [w, c, k] of [[13, rgba(a.rgb, 0.55), 1], [7, 'rgba(255,255,255,.85)', 0.6]]) {
        ctx.fillStyle = c; ctx.beginPath();
        ctx.moveTo(bot.x + nx * w, bot.y + ny * w); ctx.lineTo(lerp(bot.x, tip.x, k), lerp(bot.y, tip.y, k)); ctx.lineTo(bot.x - nx * w, bot.y - ny * w);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }
    ctx.shadowColor = a.color; ctx.shadowBlur = 10;
    poly([top, bot], 36, '#1b2847');
    ctx.shadowBlur = 0;
    poly([{ x: top.x + ux * 4, y: top.y + uy * 4 }, { x: bot.x - ux * 4, y: bot.y - uy * 4 }], 18, '#2d4475');
    ctx.fillStyle = '#ff3b4a';
    ctx.beginPath(); ctx.arc(lerp(top.x, bot.x, 0.55), lerp(top.y, bot.y, 0.55), 4, 0, TAU); ctx.fill();
  }
}

function drawAura(a, J) {
  const k = a.pose.aura; if (k < 0.02) return;
  const c = { x: lerp(J.shoulder.x, J.pelvis.x, 0.4), y: lerp(J.shoulder.y, J.pelvis.y, 0.4) };
  const r = 230 * (0.8 + 0.2 * Math.sin(renderFrame * 0.6)) * k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, r);
  g.addColorStop(0, rgba(a.rgb, 0.45 * k)); g.addColorStop(0.5, rgba(a.rgb, 0.18 * k)); g.addColorStop(1, rgba(a.rgb, 0));
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y, r, 0, TAU); ctx.fill();
  ctx.restore();
}

// Hai nắm tay đè lên thân côn, có viền tối. Tay sau được vẽ lại một đoạn cổ tay, nếu không nó chìm sau thân và trông như hai tay chụm một chỗ.
function gripFists(a, EF, HF, EB, HB, s, thick) {
  const rear = `rgb(${a.rgb.map(v => Math.round(v * .78)).join(',')})`, stub = (E, H, k) => { const d = Math.hypot(E.x - H.x, E.y - H.y) || 1, m = Math.min(1, k * s / d); return { x: H.x + (E.x - H.x) * m, y: H.y + (E.y - H.y) * m }; };
  const bar = (A, B, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x + .01, B.y); ctx.stroke(); };
  ctx.save(); ctx.shadowBlur = 0; ctx.lineCap = 'round';
  for (const [E, H, c, k] of [[EB, HB, rear, 44], [EF, HF, a.color, 4]]) {
    const A = stub(E, H, k);
    bar(A, H, (18 * thick + 6) * s, 'rgba(6,10,20,.42)'); bar(A, H, 18 * thick * s, c);
    ctx.fillStyle = 'rgba(6,10,20,.5)'; ctx.beginPath(); ctx.arc(H.x, H.y, 16.5 * s, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(H.x, H.y, 14 * s, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
// Chưởng mở của Cái Bang: tay duỗi thì cổ tay bẻ lên, lòng bàn tay dựng vuông góc cẳng tay; tay co thì bàn tay thuận theo cẳng tay.
function banTay(S, E, H, col, thick) {
  const L = Math.hypot(H.x-E.x,H.y-E.y) || 1, ux = (H.x-E.x)/L, uy = (H.y-E.y)/L, k = clamp01((Math.hypot(H.x-S.x,H.y-S.y)-70)/80);
  let nx = uy, ny = -ux; if (ny > 0 || Math.abs(ny) < .2 && nx*ux < 0) { nx = -nx; ny = -ny; }
  const vx = ux*(1-k*.9)+nx*(.35+.65*k), vy = uy*(1-k*.9)+ny*(.35+.65*k), m = Math.hypot(vx,vy) || 1, x = vx/m, y = vy/m, w = 13*thick;
  poly([{x:H.x-x*9*k, y:H.y-y*9*k},{x:H.x+x*27, y:H.y+y*27}], w, col);
  poly([{x:H.x+x*4, y:H.y+y*4},{x:H.x+x*13+ux*13, y:H.y+y*13+uy*13}], w*.62, col);
}
function drawActor(a, J) {
  const col = a.color, dark = a.darkCss;
  const thick = a.thick || 1, joint0 = a.ink ? inkLimb : a.crisp ? crispLimb : limb;
  const joint = thick === 1 ? joint0 : (A, M, B, w, c) => joint0(A, M, B, w * thick, c);
  drawAura(a, J);
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const glow = a.proof ? 0 : 30 + 30 * (a.pose.aura || 0);
  if (a.silk && !a.proof) drawInkSilk(a,J);
  // chân sau
  const vat = (a._grip === 'di' || a._grip === 'chay') && a._one > .5;   // vắt côn sau lưng: côn nằm dưới mọi lớp thân
  if (vat) { ctx.save(); ctx.filter = 'brightness(.7)'; drawWeaponV2(a, J); ctx.restore(); }   // tối hơn để thấy rõ côn ở phía sau
  if (a.da && !a.ink && !a.proof) {
    Da[a.da.kieu ? 'tronNguoi' : 'nguoi'](ctx, a, J, {
      sau1() {}, sau2() { if (J.vDir && !(a._cross > .4)) { drawOffhand(a, J); ctx.shadowBlur = 0; } },
      truoc() { if (a.boots) drawBoots(a, J); if (J.vDir && a._cross > .4) drawOffhand(a, J); if (WEAPON_DEFS[a.weapon] && !vat) drawWeaponV2(a, J); ctx.shadowBlur = 0; } });
    if (a._grip && !vat && (a._free || 0) < .5) gripFists(a,J.elbowF,J.handF,J.elbowB,J.handB,1,thick);
    if (a.headK) { ctx.translate(J.head.x, J.head.y); ctx.scale(a.headK, a.headK); ctx.translate(-J.head.x, -J.head.y); }
    drawFace(a, J); ctx.restore(); return;
  }
  ctx.shadowColor = col; ctx.shadowBlur = a.proof ? 0 : 12;
  if (!a._chanTruoc) joint(J.pelvis, J.kneeB, J.footB, 20, dark);
  // luân tay sau → tay sau
  if (a.weapon === 'chakram') { drawFireChakram(J.c2, a, 0.5); ctx.shadowColor = col; ctx.shadowBlur = 12; }
  if (J.vDir && !(a._cross > .4)) { drawOffhand(a, J); ctx.shadowColor = col; ctx.shadowBlur = 12; }   // đao tay sau nằm dưới thân, lúc bắt chéo thì đưa ra trước
  const vai = (P, w, c) => {                                          // cầu vai: lúc xoay người vai bị đẩy ra khỏi thân, thiếu khúc này thì tay rời hẳn ra
    if (!a.noiVai || !P) return; const N = { x: lerp(J.neck.x, J.pelvis.x, .07), y: lerp(J.neck.y, J.pelvis.y, .07) }; if (Math.hypot(P.x - N.x, P.y - N.y) > 5) poly([N, P], w * thick, c); };
  vai(J.shoulderB, 18, dark);
  joint(J.shoulderB || J.shoulder, J.elbowB, J.handB, 18, dark);
  if (a.banTay) banTay(J.shoulderB || J.shoulder, J.elbowB, J.handB, dark, thick);
  // thân + đầu
  ctx.shadowBlur = glow;
  {                                                                  // thân cong: điểm giữa lệch về phía lưng theo độ cong
    const c = a.spine || 0, dx = J.neck.x - J.pelvis.x, dy = J.neck.y - J.pelvis.y, L = Math.hypot(dx, dy) || 1, f = Math.sign(a.fx) || 1;
    const px = dy / L * f, py = -dx / L * f;                         // pháp tuyến hướng ra lưng
    const mid = { x: (J.pelvis.x + J.neck.x) / 2 + px * c * L * 0.28, y: (J.pelvis.y + J.neck.y) / 2 + py * c * L * 0.28 };
    if (a.softSpine) {                                               // lưng là một đường cong, cổ mảnh hơn thân
      const q = { x: 2*mid.x - (J.pelvis.x+J.neck.x)/2, y: 2*mid.y - (J.pelvis.y+J.neck.y)/2 };
      ctx.strokeStyle = col; ctx.lineWidth = 24 * thick; ctx.beginPath(); ctx.moveTo(J.pelvis.x, J.pelvis.y); ctx.quadraticCurveTo(q.x, q.y, J.neck.x, J.neck.y); ctx.stroke();
      poly([J.neck, J.head], 15 * thick, col);
    } else { limb(J.pelvis, mid, J.neck, 23 * thick, col); poly([J.neck, J.head], 23 * thick, col); }
  }
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(J.head.x, J.head.y, DIM.headR * (a.headK || 1), 0, TAU); ctx.fill();
  // chân trước
  joint(J.pelvis, J.kneeF, J.footF, 21, col);
  if (a._chanTruoc) joint(J.pelvis, J.kneeB, J.footB, 22, col);
  if (a.boots) drawBoots(a, J);
  if (J.vDir && a._cross > .4) { drawOffhand(a, J); ctx.shadowBlur = 0; joint(lerpPt(J.elbowB, J.handB, .35), lerpPt(J.elbowB, J.handB, .68), J.handB, 18, dark); }
  // vũ khí tay trước rồi tới tay trước (tay che chuôi)
  if (a.weapon === 'sword') drawEnergySword(a, J);
  else if (a.weapon === 'chakram' && !a.thrown) drawFireChakram(J.c1, a, 0);
  else if (typeof WEAPON_DEFS !== 'undefined' && WEAPON_DEFS[a.weapon]) { if (!vat) drawWeaponV2(a, J); }   // vũ khí v2
  ctx.shadowColor = col; ctx.shadowBlur = glow;
  vai(J.shoulderF, 19, col);
  joint(J.shoulderF || J.shoulder, J.elbowF, J.handF, 19, col);
  if (a.banTay) banTay(J.shoulderF || J.shoulder, J.elbowF, J.handF, col, thick);
  if (a._grip && !vat && (a._free || 0) < .5) gripFists(a,J.elbowF,J.handF,J.elbowB,J.handB,1,thick);
  if (J.vDir) for (const [E, H, c, lost] of [[J.elbowB, J.handB, dark, a._lost?.B], [J.elbowF, J.handF, col, a._lost?.F]]) if (!lost) {   // song đao: nắm tay đè lên chuôi, có viền tối, để thấy dao nằm trong tay
    ctx.shadowBlur = 0; ctx.fillStyle = 'rgba(6,10,20,.6)'; ctx.beginPath(); ctx.arc(H.x, H.y, 16.5, 0, TAU); ctx.fill(); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(H.x, H.y, 13, 0, TAU); ctx.fill();
  }
  if (!a.proof) {
    if (a.headK) { ctx.translate(J.head.x, J.head.y); ctx.scale(a.headK, a.headK); ctx.translate(-J.head.x, -J.head.y); }
    drawFace(a, J);
  }
  ctx.restore();
}

function drawDebug(a, J, w) {
  ctx.save();
  ctx.lineWidth = 2;
  const cross = (p, c) => { ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(p.x - 12, p.y - 12); ctx.lineTo(p.x + 12, p.y + 12); ctx.moveTo(p.x + 12, p.y - 12); ctx.lineTo(p.x - 12, p.y + 12); ctx.stroke(); };
  const T = a.tgt;
  ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(255,255,255,.18)';
  for (const [o, r] of [[J.shoulder, DIM.upper + DIM.fore], [J.pelvis, DIM.thigh + DIM.shin]]) { ctx.beginPath(); ctx.arc(o.x, o.y, r, 0, TAU); ctx.stroke(); }
  ctx.setLineDash([]);
  cross(T.tHF, '#ffeb3b'); cross(T.tHB, '#ffc107'); cross(T.tFF, '#76ff03'); cross(T.tFB, '#64dd17');
  ctx.fillStyle = '#fff';
  for (const k of ['shoulder', 'pelvis', 'neck', 'elbowF', 'elbowB', 'kneeF', 'kneeB']) { ctx.beginPath(); ctx.arc(J[k].x, J[k].y, 6, 0, TAU); ctx.fill(); }
  ctx.font = '600 26px ui-monospace,Consolas,monospace'; ctx.textAlign = 'center';
  const nm = mv => mv && (mv.type === 'move' ? mv.def.key : mv.type);
  const lbl = [nm(a.motion), nm(a.upper)].filter(Boolean).join(' + ') || a.stance;
  ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.fillText(`${a.id}: ${lbl}${w.freeze > 0 ? ' [HITSTOP]' : ''}`, J.head.x, J.head.y - 70);
  ctx.restore();
}

/* vệt chuyển động nắm đấm / bàn chân (chỉ hiện khi vung nhanh) */
function drawLimbTrails(a) {
  const Hh = a.lhist; if (!Hh || Hh.length < 3) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  const keys = a.weapon === 'sword' ? ['hB', 'fF', 'fB'] : WEAPON_DEFS[a.weapon]?.twoHand ? ['fF', 'fB'] : ['hF', 'hB', 'fF', 'fB'];   // tay cầm côn đã có vệt côn, vẽ thêm thì rối trước ngực
  for (const k of keys) {
    for (let i = 1; i < Hh.length; i++) {
      const A = Hh[i - 1][k], B = Hh[i][k], sp = Math.hypot(B.x - A.x, B.y - A.y);
      if (sp < 26) continue;
      const age = i / Hh.length, al = Math.min(1, (sp - 26) / 40) * age * 0.55;
      ctx.strokeStyle = rgba(a.rgb, al); ctx.lineWidth = 6 + 18 * age;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${al * 0.8})`; ctx.lineWidth = 2 + 5 * age;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
  }
  ctx.restore();
}
/* speed lines khi lao nhanh */
function drawSpeedLines(a, J) {
  const v = a.vx || 0; if (Math.abs(v) < 9) return;
  const k = clamp((Math.abs(v) - 9) / 14, 0, 1), dir = Math.sign(v), R = mulberry32((renderFrame * 7 + a.phase * 1000) | 0);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const y = lerp(J.head.y - 40, a.ground - 10, R()), x0 = J.pelvis.x - dir * lerp(60, 160, R()), L = lerp(90, 260, R()) * k;
    ctx.strokeStyle = `rgba(255,255,255,${0.35 * k * R()})`; ctx.lineWidth = lerp(2, 5, R());
    ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - dir * L, y); ctx.stroke();
  }
  ctx.restore();
}
