'use strict';
/* Stickman Shorts Engine — vfx.js: vũ khí, motion trail, particles, hitstop / shake / impact flash */

const SWORD_LEN = 185, CHAKRAM_R = 46;
const TRAIL_FRAMES = 6, TRAIL_SUB = 5;          // vệt chém: 6 frame gần nhất, chia nhỏ 5 đoạn/frame

/* Các hàm FX của World (World ở main.js kế thừa class này) */
class WorldFX {
  /* ---- FX core ---- */
  impact(x, y, imp, color, size) {
    const duel = this.sc && this.sc.pace === 'duel' && !imp.big;          // duel: khựng ≤2 frame, flash nhỏ, rung nhẹ (trừ cú lớn `big`)
    const hs = duel ? Math.min(imp.hitstop | 0, 2) : imp.hitstop | 0, sh = duel ? imp.shake * 0.6 : imp.shake;
    if (duel) size *= 0.6;
    this.freeze = Math.max(this.freeze, hs);
    this.shake = Math.max(this.shake, sh);
    this.punch = Math.max(this.punch, sh * 0.0019);
    if (!this.sc?.flow?.gon) this.flash = Math.max(this.flash, Math.min(duel ? 0.12 : 0.3, sh * 0.008));
    if (imp.hitstop > 0 || imp.shake > 0)
      if (!(this.sc && this.sc.soft)) this.particles.push({ type: 'flash', x, y, r: size, life: 0.16, max: 0.16, color, rot: this.rng() * Math.PI });
  }
  burst(x, y, ang, spread, n, colors, vmin, vmax, life = 0.45, w = 6, g = 2400, drag = 0.93) {
    const R = this.rng;
    for (let i = 0; i < n; i++) {
      const a = ang + (R() - 0.5) * spread, v = lerp(vmin, vmax, R());
      const lf = life * lerp(0.6, 1.2, R());
      this.particles.push({ type: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: lf, max: lf,
        color: colors[(R() * colors.length) | 0], w: w * lerp(0.6, 1.3, R()), g, drag });
    }
  }
  ring(x, y, color, vr = 1400, life = 0.32, lw = 10) {
    if (gonFx(this)) { lw = Math.min(5, lw * .5); life *= .7; }      // gọn: vòng sáng mảnh và tắt nhanh
    this.particles.push({ type: 'ring', x, y, r: 12, vr, life, max: life, color, lw });
  }

  /* knockback: nổ hit tại ngực nạn nhân (lệch về phía kẻ đánh) */
  hit(a, dir, imp) {
    const c = a.chest(), x = c.x - dir * 30, y = c.y;
    const ang = dir > 0 ? 0 : Math.PI;
    this.burst(x, y, ang, 1.6, 38, ['#ffffff', a.color, '#ffe27a'], 700, 2100, 0.5, 7);
    this.burst(x, y, ang, TAU, 14, ['#ffffff'], 300, 900, 0.3, 4);
    this.ring(x, y, '#ffffff', 1800, 0.3, 14);
    this.ring(x, y, a.color, 1100, 0.42, 8);
    this.impact(x, y, imp, a.color, 230);
    if (this.scene) this.scene.bump(x, y, 1);
    this.sfx('hit', a, 0.55 + (imp.shake || 0) / 50);
  }
  /* cue âm thanh (audio.js phát trực tiếp hoặc render offline khi xuất video) */
  sfx(type, a, k = 1) {
    if (this.sc?.flow?.tiengVo && a) {                         // bộ tiếng võ: đổi tiếng game sang tiếng thu thật, mỗi người một lúc chỉ một tiếng vung (DC-128)
      const V = this._vung ||= {}, vo = /^(vut|dash|jump)$/.test(type);
      if (type === 'rong_gam' || type === 'ho_gam') type = type === 'rong_gam' ? 'v_rong' : 'v_ho';      // linh thú gầm bằng giọng dựng lại (DC-134)
      if (type === 'slam') { type = 'v_roi'; V['r' + a.id] = this.frame; }
      else if (type === 'land') { if (this.frame - (V['r' + a.id] ?? -99) < 9) return; type = k > 1.25 ? 'v_roi' : 'v_buoc'; V['r' + a.id] = this.frame; k = type === 'v_roi' ? .6 : Math.min(1, k); }
      else if (vo) {
        if (this.frame - (V[a.id] ?? -99) < 11) return; V[a.id] = this.frame;
        const c = this.sc.flow.contacts.find(q => q.by === a.id && q.t > this.t - .02 && q.t < this.t + .4);
        if (type === 'vut' && c) return;                        // sắp có cú chạm thì gió dồn của cú đó lo, không kêu hai lần
        const che = this.sc.flow.tietChe; if (che && this.sc.flow.contacts.some(q => Math.abs(q.t - this.t) < .22)) return;   // sát cú chạm thì im, nhường cho cú chạm
        k = type === 'vut' ? .5 + .3 * Math.min(1, k / 1.4) : .35; type = type === 'jump' ? 'v_buoc' : type === 'dash' ? 'v_gio_chan' : 'v_gio_tay';
      }
    }
    if (type === 'v_buoc' && this.sc.flow.tietChe) k *= .6;
    this.cues.push({ frame: this.frame, type, pan: a ? clamp((a.x / W * 2 - 1) * 0.7, -0.8, 0.8) : 0,
                     w: a ? a.weapon : '', k: clamp(k, 0.2, 1.4), seed: this.frame, ...(this.sc?.flow?.gon ? { vo: 1 } : {}) });
  }
  /* block: slash chạm block → toé lửa tại điểm chạm vũ khí */
  clash(a, imp) {
    const J = a.J, d = J.wDir, h = J.handF;
    const p = a.weapon === 'chakram' ? J.c1 : a.weapon === 'none' ? h
            : { x: h.x + d.x * SWORD_LEN * 0.6, y: h.y + d.y * SWORD_LEN * 0.6 };
    const toward = a.fx >= 0 ? 0 : Math.PI;
    this.burst(p.x, p.y, toward + Math.PI, 2.6, 34, ['#ffd35a', '#ffffff', '#ffb02e'], 600, 1800, 0.5, 6);
    this.burst(p.x, p.y, -Math.PI / 2, 2.2, 16, ['#fff3c4', '#ffe27a'], 400, 1200, 0.4, 4);
    this.burst(p.x, p.y, toward, 1.2, 10, ['#ffffff', '#9ef0ff'], 200, 600, 0.6, 3, 300, 0.9); // hạt năng lượng lơ lửng
    this.ring(p.x, p.y, '#ffe9a8', 1300, 0.26, 10);
    this.impact(p.x, p.y, imp, '#ffd35a', 170);
    this.sfx('clash', a, 0.6 + (imp.shake || 0) / 35);
  }
  /* slash có ghi hitstop/shake: nổ tại mũi vũ khí */
  strike(a, imp) {
    const J = a.J, d = J.wDir, h = J.handF;
    const p = a.weapon === 'chakram' ? J.c1 : a.weapon === 'none' ? h : { x: h.x + d.x * SWORD_LEN, y: h.y + d.y * SWORD_LEN };
    this.burst(p.x, p.y, Math.atan2(d.y, d.x), 1.4, 20, ['#ffffff', a.color], 500, 1500, 0.4, 5);
    this.impact(p.x, p.y, imp, a.color, 150);
    this.sfx('strike', a, 0.6 + (imp.shake || 0) / 40);
  }
  /* dash: tia phản lực phụt từ 2 bàn chân ra sau */
  jet(a, dir, k) {
    const ang = dir > 0 ? Math.PI + 0.28 : -0.28;
    const n = k > 0.5 ? 3 : k > 0.15 ? 2 : 1;
    for (const f of [a.J.footF, a.J.footB])
      this.burst(f.x, f.y - 6, ang, 0.7, n, [a.color, '#ffffff', a.color], 450 * (0.5 + k), 1100 * (0.5 + k), 0.32, 4.5, 1500, 0.92);
  }
  /* song luân lửa: tàn lửa bốc lên từ vành luân */
  embers(J, hot) {
    const R = this.rng, n = hot ? 3 : 1;
    for (const c of [J.c1, J.c2]) {
      for (let i = 0; i < n; i++) {
        const th = R() * TAU, lf = lerp(0.25, 0.55, R());
        this.particles.push({ type: 'ember', x: c.x + Math.cos(th) * CHAKRAM_R, y: c.y + Math.sin(th) * CHAKRAM_R,
          vx: Math.cos(th) * 70 + (R() - 0.5) * 60, vy: -60 - R() * 150, r: lerp(5, 11, R()), life: lf, max: lf, g: -420 });
      }
    }
  }
  /* kiếm năng lượng: hạt sáng rơi dọc lưỡi khi chém */
  motes(a) {
    const J = a.J, d = J.wDir, h = J.handF, R = this.rng;
    const u = lerp(0.35, 1, R());
    this.burst(h.x + d.x * SWORD_LEN * u, h.y + d.y * SWORD_LEN * u, R() * TAU, TAU, 2, ['#ffffff', a.color], 80, 320, 0.35, 3, 300, 0.9);
  }
  dust(a, s) {
    const R = this.rng;
    for (const foot of [a.J.footF, a.J.footB]) {
      for (let i = 0; i < 7 * s + 2; i++) {
        const lf = lerp(0.35, 0.7, R());
        this.particles.push({ type: 'dust', x: foot.x + (R() - .5) * 20, y: a.ground - 4,
          vx: (R() - .5) * 520 * s, vy: -R() * 160 * s, r: lerp(8, 18, R()), life: lf, max: lf });
      }
    }
  }
  land(a, s) {
    a.impulse(s); this.dust(a, s); this.sfx('land', a, s);
    if (this.scene) this.scene.splash(a, s);
    this.shake = Math.max(this.shake, 7 * s);
  }

  /* ================= FX cho thư viện chiêu (moves.js) ================= */
  moveCue(a, m, c) {
    const imp = c.main ? m.imp : { hitstop: c.hs ?? 0, shake: c.sh ?? 6 };
    // đòn hụt (main mà hitstop=0, shake=0): không nổ va chạm, chỉ còn tiếng vung
    if (c.main && !imp.hitstop && !imp.shake && ['strike', 'kick', 'punch'].includes(c.do)) return;
    switch (c.do) {
      case 'sfx': this.sfx(c.sfx, a, c.k ?? 1); break;
      case 'strike': this.strike(a, imp); break;
      case 'slam': this.slam(a, imp, c.at); break;
      case 'kick': this.kickHit(a, imp, c.at); break;
      case 'punch': this.punchHit(a, imp, c.hand); break;
      case 'clash': this.clash(a, imp); break;
      case 'hit': this.hit(a, Math.sign(m.tx - m.fx) || -a.towardOpp(this), imp); break;
      case 'nova': this.nova(a, imp); break;
      case 'lock': this.lockStart(a, m, imp); break;
      case 'throw': this.throwChakram(a, m, c); break;
      case 'land': this.land(a, c.k ?? 1); break;
      case 'fall': this.fall(a); break;
      case 'dust': this.dust(a, c.k ?? 0.6); break;
      case 'shuriken': this.shuriken(a, m, c); break;
      case 'grab': { const p = this.scene && this.scene.props[m.propName]; if (p) { p.sv += 60 * (Math.sign(a.fx) || 1); this.burst(a.J.handF.x, p.top, -Math.PI / 2, 2, 8, ['#c8d0ff', '#ffffff'], 100, 400, 0.3, 3); } break; }
    }
  }
  /* đập đất: bụi lớn, mảnh vỡ, sóng xung kích dẹt, vết nứt */
  slam(a, imp, at) {
    const J = a.J, d = J.wDir, h = J.handF, R = this.rng;
    const x = at === 'body' ? a.x : at === 'behind' ? a.x - (Math.sign(a.fx) || 1) * 230 : a.weapon === 'none' ? h.x : h.x + d.x * SWORD_LEN * 0.95, y = a.ground;
    this.dust(a, 1.5);
    for (let i = 0; i < 16; i++) {
      const an = -Math.PI / 2 + (R() - 0.5) * 2.2, v = lerp(500, 1300, R()), lf = lerp(0.5, 0.9, R());
      this.particles.push({ type: 'debris', x, y: y - 6, vx: Math.cos(an) * v, vy: Math.sin(an) * v, rot: R() * TAU, vr: (R() - 0.5) * 30,
                            s: lerp(6, 16, R()), life: lf, max: lf });
    }
    this.burst(x, y - 10, -Math.PI / 2, 2.4, 26, ['#ffffff', a.color, '#ffe27a'], 500, 1500, 0.45, 5);
    this.particles.push({ type: 'shock', x, y, r: 20, vr: 1700, life: 0.4, max: 0.4, color: a.color });
    const segs = [];
    for (const dir of [-1, 1]) {
      let px = x, py = y;
      for (let i = 0; i < 6; i++) { const nx = px + dir * lerp(25, 55, R()), ny = y + (R() - 0.5) * 14; segs.push([px, py, nx, ny]); px = nx; py = ny; }
    }
    this.particles.push({ type: 'crack', segs, life: 1.4, max: 1.4 });
    this.impact(x, y - 30, imp, a.color, 220);
    if (this.scene) this.scene.bump(x, y, 1.4);
    this.sfx('slam', a, 0.6 + (imp.shake || 0) / 40);
  }
  kickHit(a, imp, at) {
    const f = at === 'knee' ? a.J.kneeF : a.J.footF, dir = a.fx >= 0 ? 0 : Math.PI;
    this.burst(f.x, f.y, dir, 1.5, 28, ['#ffffff', a.color, '#ffe27a'], 600, 1800, 0.45, 6);
    this.ring(f.x, f.y, '#ffffff', 1500, 0.28, 12);
    this.impact(f.x, f.y, imp, a.color, 190);
    this.sfx('hit', a, 0.5 + (imp.shake || 0) / 50);
  }
  punchHit(a, imp, hand) {
    const J = a.J, back = hand === 'B';
    const p = a.weapon === 'chakram' ? (back ? J.c2 : J.c1) : (back ? J.handB : J.handF);
    const dir = a.fx >= 0 ? 0 : Math.PI;
    this.burst(p.x, p.y, dir, 1.3, 18, ['#ffffff', '#ffb02e', a.color], 500, 1400, 0.35, 5);
    this.ring(p.x, p.y, '#ffe9a8', 1200, 0.22, 9);
    this.impact(p.x, p.y, imp, '#ffb02e', 150);
    this.sfx('punch', a, 0.6 + (imp.shake || 0) / 40);
  }
  /* chiêu kết liễu: nổ sáng toàn màn hình */
  nova(a, imp) {
    const c = a.chest(), x = c.x + Math.sign(a.fx || 1) * 140, y = c.y;
    this.particles.push({ type: 'rays', x, y, n: 26, seed: this.frame, life: 0.55, max: 0.55, color: a.color });
    this.burst(x, y, 0, TAU, 90, ['#ffffff', a.color, '#ffe27a'], 700, 2600, 0.7, 7);
    this.ring(x, y, '#ffffff', 3200, 0.5, 22);
    this.ring(x, y, a.color, 2200, 0.65, 14);
    for (let i = 0; i < 14; i++) {
      const R = this.rng, an = R() * TAU, v = lerp(500, 1500, R()), lf = lerp(0.6, 1, R());
      this.particles.push({ type: 'debris', x, y, vx: Math.cos(an) * v, vy: Math.sin(an) * v - 300, rot: R() * TAU, vr: (R() - 0.5) * 30, s: lerp(6, 14, R()), life: lf, max: lf });
    }
    this.impact(x, y, imp, a.color, 520);
    this.flash = Math.max(this.flash, 1);
    if (this.scene) this.scene.bump(x, y, 2);
    this.sfx('nova', a, 1.2);
  }
  /* khoá vũ khí: vòm năng lượng + tia sét + toé lửa liên tục */
  lockPoint(a) {
    const J = a.J, d = J.wDir, h = J.handF;
    return a.weapon === 'chakram' ? J.c1 : { x: h.x + d.x * SWORD_LEN * 0.75, y: h.y + d.y * SWORD_LEN * 0.75 };
  }
  lockStart(a, m, imp) {
    const p = this.lockPoint(a);
    if (this.lockDomeFrame !== this.frame) {                      // 2 bên cùng khoá → chỉ 1 vòm
      this.lockDomeFrame = this.frame;
      const others = this.actors.filter(o => o !== a);
      const o = others.length ? others.reduce((b, c) => Math.abs(c.x - a.x) < Math.abs(b.x - a.x) ? c : b) : null;
      const cx = o ? (a.x + o.x) / 2 : p.x;
      const life = m.dur * ((m.def.lockFx ? m.def.lockFx[1] - m.def.lockFx[0] : 0.8));
      this.particles.push({ type: 'dome', x: cx, y: a.ground - 200, r: 340, life, max: life, color: a.color });
      this.impact(p.x, p.y, imp, '#ffffff', 220);
      this.sfx('clash', a, 1.2);
    }
    this.burst(p.x, p.y, -Math.PI / 2, TAU, 24, ['#ffffff', '#ffe27a', a.color], 500, 1500, 0.45, 5);
  }
  lockTick(a) {
    const p = this.lockPoint(a), R = this.rng;
    this.burst(p.x, p.y, R() * TAU, TAU, 2, ['#ffffff', '#ffe27a', a.color], 300, 1000, 0.35, 4);
    if (this.frame % 4 === 0) {
      const pts = [[p.x, p.y]], an = R() * TAU, L = lerp(140, 320, R()), n = 7;
      for (let i = 1; i <= n; i++) {
        const t = i / n, jx = (R() - 0.5) * 50, jy = (R() - 0.5) * 50;
        pts.push([p.x + Math.cos(an) * L * t + jx, p.y + Math.sin(an) * L * t + jy]);
      }
      this.particles.push({ type: 'bolt', pts, life: 0.1, max: 0.1, color: a.color });
    }
    if (this.frame % 9 === 0 && this.zapFrame !== this.frame) { this.zapFrame = this.frame; this.sfx('zap', a, 0.8); }
    this.shake = Math.max(this.shake, 5);
  }
  /* tụ lực: hạt hút vào ngực */
  chargeMotes(a, k) {
    const c = a.chest(), R = this.rng;
    for (let i = 0; i < 2; i++) {
      const an = R() * TAU, r = lerp(170, 260, R()), v = r / 0.3;
      this.particles.push({ type: 'spark', x: c.x + Math.cos(an) * r, y: c.y + Math.sin(an) * r, vx: -Math.cos(an) * v, vy: -Math.sin(an) * v,
        life: 0.28, max: 0.28, color: R() < 0.5 ? '#ffffff' : a.color, w: 4 * k, g: 0, drag: 1 });
    }
  }
  /* giày phản lực: tia lửa phụt dọc ống chân */
  bootJet(a) {
    for (const [knee, foot] of [[a.J.kneeF, a.J.footF], [a.J.kneeB, a.J.footB]]) {
      const ang = Math.atan2(foot.y - knee.y, foot.x - knee.x);
      this.burst(foot.x, foot.y, ang, 0.5, 2, [a.color, '#ffffff', '#9ef0ff'], 400, 900, 0.22, 4.5, 500, 0.92);
    }
  }
  /* ném luân boomerang: luân bay ra rồi tự quay về tay */
  throwChakram(a, m, c) {
    const h = a.J.c1, dir = Math.sign(a.fx) || 1, ev = m.ev || {};
    this.projectiles.push({ owner: a, start: this.t, dur: m.dur * (c.dur ?? 0.55), x0: h.x, y0: h.y, dir,
      dist: ev.dist ?? c.dist ?? 420, h: c.h ?? 70, x: h.x, y: h.y, hist: [], hitDone: false, imp: m.imp });
    a.thrown = true;
    this.sfx('throw', a);
  }
  /* phóng ám khí: n phi tiêu bay bám mục tiêu (đối thủ gần nhất), cái đầu mang cú chính */
  shuriken(a, m, c) {
    const others = this.actors.filter(o => o !== a); if (!others.length) return;
    const o = others.reduce((b, x) => Math.abs(x.x - a.x) < Math.abs(b.x - a.x) ? x : b);
    const h = a.J.handF, n = c.n || 3;
    for (let k = 0; k < n; k++)
      this.projectiles.push({ kind: 'shuriken', owner: a, target: o, start: this.t, dur: 0.16 + k * 0.035, x0: h.x, y0: h.y,
        spread: (k - (n - 1) / 2) * 55, x: h.x, y: h.y, hist: [], imp: k === 0 ? m.imp : null });
    this.sfx('throw', a, 0.7);
  }
  updateProjectiles() {
    for (const pr of this.projectiles) {
      if (pr.kind === 'shuriken') {
        const q = clamp01((this.t - pr.start) / pr.dur), tc = pr.target.chest();
        pr.x = lerp(pr.x0, tc.x, q); pr.y = lerp(pr.y0, tc.y + pr.spread * (1 - q) * 0.6, q) - Math.sin(Math.PI * q) * 30;
        pr.hist.push({ x: pr.x, y: pr.y }); if (pr.hist.length > TRAIL_FRAMES + 1) pr.hist.shift();
        if (q >= 1) {
          pr.done = true; const a = pr.owner;
          if (pr.imp) {
            this.burst(pr.x, pr.y, 0, TAU, 60, ['#ffffff', a.color, '#ffe27a'], 600, 2200, 0.6, 6);
            this.ring(pr.x, pr.y, '#ffffff', 2400, 0.45, 18); this.ring(pr.x, pr.y, a.color, 1600, 0.6, 12);
            this.particles.push({ type: 'rays', x: pr.x, y: pr.y, n: 20, seed: this.frame, life: 0.45, max: 0.45, color: a.color });
            this.impact(pr.x, pr.y, pr.imp, a.color, 340);
            this.flash = Math.max(this.flash, 0.8);
            if (this.scene) this.scene.bump(pr.x, pr.y, 1.5);
            this.sfx('nova', a, 0.9);
          } else { this.burst(pr.x, pr.y, 0, TAU, 14, ['#ffffff', a.color], 400, 1200, 0.35, 4); this.sfx('punch', a, 0.6); }
        }
        continue;
      }
      const q = clamp01((this.t - pr.start) / pr.dur), a = pr.owner;
      const ax = pr.x0 + pr.dir * pr.dist, ay = pr.y0 - 30;
      if (q < 0.5) {
        const e = Ease.easeOutCubic(q / 0.5);
        pr.x = lerp(pr.x0, ax, e); pr.y = lerp(pr.y0, ay, e) - pr.h * Math.sin(Math.PI * e) * 0.6;
      } else {
        const e = Ease.easeInCubic((q - 0.5) / 0.5), hd = a.J.c1;
        pr.x = lerp(ax, hd.x, e); pr.y = lerp(ay, hd.y, e) + pr.h * Math.sin(Math.PI * e) * 0.6;
        if (!pr.hitDone) {
          pr.hitDone = true;
          if (pr.imp && (pr.imp.hitstop || pr.imp.shake)) {
            this.burst(pr.x, pr.y, pr.dir > 0 ? 0 : Math.PI, 1.6, 26, ['#ffffff', '#ffb02e', a.color], 600, 1700, 0.45, 6);
            this.impact(pr.x, pr.y, pr.imp, '#ffb02e', 180);
            this.sfx('hit', a, 0.6 + pr.imp.shake / 50);
          }
        }
      }
      pr.hist.push({ x: pr.x, y: pr.y }); if (pr.hist.length > TRAIL_FRAMES + 1) pr.hist.shift();
      const R = this.rng, th = R() * TAU;
      this.particles.push({ type: 'ember', x: pr.x + Math.cos(th) * CHAKRAM_R, y: pr.y + Math.sin(th) * CHAKRAM_R,
        vx: (R() - 0.5) * 80, vy: -60 - R() * 120, r: lerp(5, 11, R()), life: 0.4, max: 0.4, g: -420 });
      if (q >= 1) {
        pr.done = true; a.thrown = false;
        this.burst(pr.x, pr.y, -Math.PI / 2, 2, 10, ['#ffe27a', '#ffffff'], 200, 600, 0.3, 4);
        this.sfx('catch', a);
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.done);
  }
  fall(a) {
    const R = this.rng;
    for (const px of [a.J.pelvis.x, a.J.head.x, a.J.footF.x]) {
      for (let i = 0; i < 8; i++) {
        const lf = lerp(0.4, 0.8, R());
        this.particles.push({ type: 'dust', x: px + (R() - 0.5) * 40, y: a.ground - 4, vx: (R() - 0.5) * 600, vy: -R() * 200, r: lerp(10, 22, R()), life: lf, max: lf });
      }
    }
    this.shake = Math.max(this.shake, 16); this.punch = Math.max(this.punch, 0.02);
    this.sfx('fall', a, 1);
  }

  updateParticles() {
    for (const p of this.particles) {
      p.life -= DT;
      if (p.type === 'debris') { p.vx *= 0.97; p.vy = p.vy * 0.97 + 2600 * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.rot += p.vr * DT;
        if (p.y > (this.sc.ground - 4)) { p.y = this.sc.ground - 4; p.vy *= -0.3; p.vx *= 0.6; } }
      else if (p.type === 'shock') { p.r += p.vr * DT; p.vr *= 0.9; }
      else if (p.type === 'hut') { const a = this.byId[p.id], G = a && weaponGeom(a), u = 1 - p.life / p.max; p.rot += p.vr * DT; if (u > .5 && G) { const T = G.at(G.D.seg.to * .7), e = .08 + (u - .5) * .6; p.x += (T.x - p.x) * e + (T.y - p.y) * .06; p.y += (T.y - p.y) * e - (T.x - p.x) * .06; } else { p.vy *= .94; p.y += p.vy * DT; } }
      if (p.type === 'spark') { p.vx *= p.drag; p.vy = p.vy * p.drag + p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT; }
      else if (p.type === 'ember') { p.vx *= 0.92; p.vy = p.vy * 0.95 + p.g * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.r *= 0.97; }
      else if (p.type === 'dust') { p.vx *= 0.9; p.vy *= 0.9; p.x += p.vx * DT; p.y += p.vy * DT; p.r += 50 * DT; }
      else if (p.type === 'roar') { p.r += p.vr * DT; p.vr *= 0.97; }
      else if (p.type === 'ring') { p.r += p.vr * DT; p.vr *= 0.87; }
      else if (p.type === 'smoke') { p.vx *= 0.9; p.vy = p.vy * 0.9 - 40 * DT; p.x += p.vx * DT; p.y += p.vy * DT; p.r += p.gr * DT; }
      else if (p.type === 'boom') { p.r += (p.R - p.r) * 0.35; }
    }
    const moi = [];
    for (const p of this.particles) {
      if (p.type === 'giot') { p.vy += 1500 * DT; p.x += p.vx * DT; p.y += p.vy * DT; if (p.y > this.sc.ground - 3) { p.y = this.sc.ground - 3; p.vx = p.vy = 0; } }
      else if (p.type === 'thuong' && p.sac && p.max - p.life < 1.1 && this.rng() < .3) {      // vết chém rỉ giọt trong 1,1 giây đầu
        const J = this.byId?.[p.id]?.J?.[p.part]; if (J) moi.push({type:'giot', x:J.x + (this.rng() - .5) * 18, y:J.y + 6, vx:(this.rng() - .5) * 70, vy:60 + this.rng() * 80, r:2.5 + this.rng() * 2.5, life:.7, max:.7});
      }
    }
    this.particles.push(...moi);
    this.particles = this.particles.filter(p => p.life > 0);
    if (this.particles.length > 900) this.particles.splice(0, this.particles.length - 900);
  }
  /* camera tự bám: giữ mọi nhân vật trong khung, lùi ra khi xa nhau / bay cao; chân luôn nằm trên mặt sàn */
  camTarget() {
    if (this.sc.flow) return Flow.camera(this);
    if (this.sc.inkStage) return inkCamera(this);
    if (this.sc.camera === 'fixed' || !this.actors.length) return { x: W / 2, z: 1 };
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity;
    const framed = this.shot?.framed && this.t < this.shot.until;
    const joints = ['head', 'handF', 'handB', 'footF', 'footB', 'pelvis'];
    if (framed) joints.push('elbowF', 'elbowB', 'kneeF', 'kneeB');
    for (const a of this.actors) for (const k of joints) {
      const p = a.J[k], r = k === 'head' ? DIM.headR : 0;
      x0 = Math.min(x0, p.x - (framed ? r : 0));
      x1 = Math.max(x1, p.x + (framed ? r : 0));
      y0 = Math.min(y0, p.y - r);
    }
    if (this.sc.cuts?.length) {
      for (const a of this.actors) {
        const { handF, wDir, c1, c2 } = a.J;
        if (a.weapon === 'sword') {
          const x = handF.x + wDir.x * SWORD_LEN;
          x0 = Math.min(x0,x); x1 = Math.max(x1,x);
          y0 = Math.min(y0,handF.y + wDir.y * SWORD_LEN);
        } else if (a.weapon === 'chakram') {
          x0 = Math.min(x0,c1.x-CHAKRAM_R,c2.x-CHAKRAM_R);
          x1 = Math.max(x1,c1.x+CHAKRAM_R,c2.x+CHAKRAM_R);
          y0 = Math.min(y0,c1.y-CHAKRAM_R,c2.y-CHAKRAM_R);
        }
      }
    }
    for (const pr of this.projectiles) { x0 = Math.min(x0, pr.x); x1 = Math.max(x1, pr.x); }
    const duel = this.sc.pace === 'duel';                     // duel: khung RỘNG (thấy cả 2 người + khoảng trống để lướt / bay qua)
    const g = this.sc.ground, span = x1 - x0 + (duel ? 640 : 300);
    const z = clamp(Math.min(W / span, g / Math.max(g - y0 + (duel ? 320 : 160), 1)), duel ? 0.45 : 0.55, duel ? 0.78 : 1);
    const mid = (x0 + x1) / 2;
    if (duel && typeof duelShot === 'function') {
      const bounds = { left: x0, right: x1, top: y0 };
      return duelShot(this, { x: mid, z, y: 0, rot: 0, bounds });
    }
    return { x: mid, z };                                     // bám tự do (sân có giới hạn riêng)
  }
  updateCam(frozen) {
    this.shake *= frozen ? 0.93 : 0.86;
    this.cam.x = (this.rng() * 2 - 1) * this.shake;
    this.cam.y = (this.rng() * 2 - 1) * this.shake;
    if (this.sc.flow && AutoCam.on(this)) AutoCam.shake(this);      // rung có hướng thay cho rung loạn
    if (!frozen) {
      if (this.sc.flow) this.camWas = {fx:this.cam.fx, fy:this.cam.fy, fz:this.cam.fz};   // để nội suy máy khi quay chậm
      this.punch *= 0.86; this.flash *= 0.8;
      const t = this.camTarget(), K = this.sc.pace === 'duel' && !t.bounds ? 5 : 7, c = this.cam;
      c.fxv += (K * K * (t.x - c.fx) - 2 * K * c.fxv) * DT; c.fx += c.fxv * DT;
      c.fzv += (K * K * (t.z - c.fz) - 2 * K * c.fzv) * DT; c.fz += c.fzv * DT;
      if (t.cut) { c.fx = t.x; c.fz = t.z; c.fy = t.y || 0; c.rot = t.rot || 0; c.fxv = c.fzv = c.fyv = c.rotv = 0; }   // cắt khung (hard cut)
      const Ky = K * 0.9;
      c.fyv += (Ky * Ky * ((t.y || 0) - c.fy) - 2 * Ky * c.fyv) * DT; c.fy += c.fyv * DT;
      c.rotv += (K * K * ((t.rot || 0) - c.rot) - 2 * K * c.rotv) * DT; c.rot += c.rotv * DT;
      c.sy = t.cut && this.sc.flow ? t.sy || 1 : (c.sy || 1) + ((t.sy || 1) - (c.sy || 1)) * 0.12;
      if (t.bounds) {
        // Khi nhân vật di chuyển nhanh hơn máy, giới hạn độ trễ để đầu và chân còn trong hình.
        const { left, right, top } = t.bounds;
        const ground = this.sc.ground;
        const halfWidth = W / 2 - 70;
        const fitX = halfWidth / Math.max(right - c.fx, c.fx - left, 1);
        const fitY = (ground - 100) / Math.max(ground + c.fy - top, 1);
        c.fz = Math.min(c.fz, Math.min(fitX, fitY) / (1 + this.punch));
      }
    }
    this.cam.zoom = this.cam.fz * (1 + this.punch);
  }

}

/* ---- Motion trail / smear (6 frame, nội suy theo cung) ---- */
function drawTrail(a) {
  const Hh = a.hist, n = Hh.length; if (n < 2) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  if (a.weapon === 'chakram') {
    for (const key of (a.thrown ? ['c2'] : ['c1', 'c2'])) {
      for (let i = 1; i < n; i++) {
        const A = Hh[i - 1][key], B = Hh[i][key];
        const sf = clamp01((Math.hypot(B.x - A.x, B.y - A.y) - 8) / 30);
        if (sf <= 0) continue;
        for (let s = 0; s < TRAIL_SUB; s++) {
          const u = s / TRAIL_SUB, age = (i - 1 + u) / (n - 1);
          const x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u), r = CHAKRAM_R * (0.55 + 0.7 * age);
          const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
          gr.addColorStop(0, `rgba(255,225,140,${0.32 * age * sf})`);
          gr.addColorStop(0.55, rgba(a.rgb, 0.22 * age * sf));
          gr.addColorStop(1, rgba(a.rgb, 0));
          ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
        }
      }
    }
    ctx.restore(); return;
  }
  // kiếm: smear ribbon giữa gốc lưỡi và mũi
  const pts = [];
  for (let i = 1; i < n; i++) {
    const A = Hh[i - 1], B = Hh[i], da = wrapAngle(B.a - A.a);
    const tA = { x: A.hx + Math.cos(A.a) * A.len, y: A.hy + Math.sin(A.a) * A.len };
    const tB = { x: B.hx + Math.cos(B.a) * B.len, y: B.hy + Math.sin(B.a) * B.len };
    const sf = clamp01((Math.hypot(tB.x - tA.x, tB.y - tA.y) - 14) / 40);
    for (let s = (i === 1 ? 0 : 1); s <= TRAIL_SUB; s++) {
      const u = s / TRAIL_SUB;
      pts.push({ hx: lerp(A.hx, B.hx, u), hy: lerp(A.hy, B.hy, u), a: A.a + da * u, len: lerp(A.len, B.len, u),
                 age: (i - 1 + u) / (n - 1), sf });
    }
  }
  const tip = P => ({ x: P.hx + Math.cos(P.a) * P.len, y: P.hy + Math.sin(P.a) * P.len });
  const base = P => ({ x: P.hx + Math.cos(P.a) * P.len * 0.22, y: P.hy + Math.sin(P.a) * P.len * 0.22 });
  for (let j = 1; j < pts.length; j++) {
    const P = pts[j - 1], Q = pts[j], al = Math.pow(Q.age, 1.4) * Q.sf * 0.55;
    if (al < 0.01) continue;
    const tp = tip(P), tq = tip(Q), bp = base(P), bq = base(Q);
    ctx.fillStyle = rgba(a.rgb, al);
    ctx.beginPath(); ctx.moveTo(bp.x, bp.y); ctx.lineTo(tp.x, tp.y); ctx.lineTo(tq.x, tq.y); ctx.lineTo(bq.x, bq.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = `rgba(255,255,255,${al})`; ctx.lineWidth = 2 + 6 * Q.age; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(tp.x, tp.y); ctx.lineTo(tq.x, tq.y); ctx.stroke();
  }
  ctx.restore();
}

/* ---- Kiếm năng lượng ---- */
function drawEnergySword(a, J) {
  const h = J.handF, d = J.wDir, col = a.color;
  const L = Math.hypot(d.x, d.y) || 1, n = { x: -d.y / L, y: d.x / L };
  const g = { x: h.x + d.x * 18, y: h.y + d.y * 18 };
  const tip = { x: h.x + d.x * SWORD_LEN, y: h.y + d.y * SWORD_LEN };
  const core = { x: lerp(g.x, tip.x, 0.94), y: lerp(g.y, tip.y, 0.94) };
  const pom = { x: h.x - d.x * 28, y: h.y - d.y * 28 };
  const fl = 1 + Math.sin(renderFrame * 0.9 + a.phase) * 0.1 + Math.sin(renderFrame * 2.3) * 0.05;
  // chuôi + chắn tay
  ctx.shadowBlur = 0; poly([pom, g], 11, '#262b3a');
  poly([{ x: g.x - n.x * 20, y: g.y - n.y * 20 }, { x: g.x + n.x * 20, y: g.y + n.y * 20 }], 8, '#3a4258');
  // quầng năng lượng
  ctx.shadowColor = col; ctx.shadowBlur = 50;
  ctx.globalAlpha = 0.4; poly([g, tip], 28 * fl, col); ctx.globalAlpha = 1;
  // thân lưỡi
  ctx.shadowBlur = 30; ctx.fillStyle = col;
  ctx.beginPath();
  ctx.moveTo(g.x + n.x * 9 * fl, g.y + n.y * 9 * fl); ctx.lineTo(tip.x, tip.y); ctx.lineTo(g.x - n.x * 9 * fl, g.y - n.y * 9 * fl);
  ctx.closePath(); ctx.fill();
  // lõi trắng
  ctx.shadowBlur = 14; ctx.shadowColor = '#ffffff';
  poly([g, core], 4.5, '#ffffff');
  // emitter
  ctx.shadowColor = col; ctx.shadowBlur = 20; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(g.x, g.y, 6, 0, TAU); ctx.fill();
}

/* ---- Luân lửa ---- */
function drawFireChakram(c, a, phase) {
  const R = CHAKRAM_R, s = a.fx >= 0 ? 1 : -1;
  // lửa (additive)
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.shadowBlur = 0;
  const aura = ctx.createRadialGradient(c.x, c.y, R * 0.3, c.x, c.y, R * 2.1);
  aura.addColorStop(0, 'rgba(255,200,80,.32)'); aura.addColorStop(0.5, 'rgba(255,90,0,.2)'); aura.addColorStop(1, 'rgba(255,40,0,0)');
  ctx.fillStyle = aura; ctx.beginPath(); ctx.arc(c.x, c.y, R * 2.1, 0, TAU); ctx.fill();
  for (let k = 0; k < 12; k++) {
    const an = a.spin * s * 0.5 + k * TAU / 12 + phase;
    const len = 14 + 14 * (0.5 + 0.5 * Math.sin(renderFrame * 0.8 + k * 2.1 + phase * 3));
    const tx = c.x + Math.cos(an) * (R + len), ty = c.y + Math.sin(an) * (R + len) - len * 0.6; // lửa bốc lên
    for (const [w, colr, sc] of [[0.26, 'rgba(255,110,20,.55)', 1], [0.13, 'rgba(255,230,140,.6)', 0.6]]) {
      ctx.fillStyle = colr; ctx.beginPath();
      ctx.moveTo(c.x + Math.cos(an - w) * R, c.y + Math.sin(an - w) * R);
      ctx.lineTo(lerp(c.x + Math.cos(an) * R, tx, sc), lerp(c.y + Math.sin(an) * R, ty, sc));
      ctx.lineTo(c.x + Math.cos(an + w) * R, c.y + Math.sin(an + w) * R);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  // thân luân: vành + 6 lưỡi xoay
  ctx.shadowColor = a.color; ctx.shadowBlur = 26; ctx.fillStyle = a.color;
  for (let k = 0; k < 6; k++) {
    const an = a.spin * s + k * TAU / 6 + phase;
    ctx.beginPath();
    ctx.moveTo(c.x + Math.cos(an) * R, c.y + Math.sin(an) * R);
    ctx.lineTo(c.x + Math.cos(an + 0.32 * s) * (R + 24), c.y + Math.sin(an + 0.32 * s) * (R + 24));
    ctx.lineTo(c.x + Math.cos(an + 0.62 * s) * R, c.y + Math.sin(an + 0.62 * s) * R);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = a.color; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.arc(c.x, c.y, R, 0, TAU); ctx.stroke();
  ctx.shadowColor = '#ffd27a'; ctx.shadowBlur = 12; ctx.strokeStyle = '#fff0c8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(c.x, c.y, R - 9, 0, TAU); ctx.stroke();
}

const this_gon = w => !!w.sc?.flow?.gon;
// flow.ruc: hiệu ứng đầy như bản 1:52 (vòng sáng, sóng đất, linh khí), nhưng vẫn giữ phần không chớp sáng của flow.gon (DC-52)
const gonFx = w => !!w.sc?.flow?.gon && !w.sc.flow.ruc;
function drawParticles(w) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (const p of w.particles) {
    const k = p.life / p.max;
    if (p.type === 'spark') {
      ctx.strokeStyle = p.color; ctx.globalAlpha = Math.min(1, k * 1.4); ctx.lineWidth = p.w * (0.4 + k);
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.022, p.y - p.vy * 0.022); ctx.stroke();
    } else if (p.type === 'ember') {
      ctx.globalAlpha = Math.min(1, k * 1.5);
      ctx.fillStyle = p.that ? p.color : `hsl(${12 + 40 * k},100%,${45 + 30 * k}%)`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.4 + 0.6 * k), 0, TAU); ctx.fill();
    } else if (p.type === 'ring') {
      ctx.strokeStyle = p.color; ctx.globalAlpha = k; ctx.lineWidth = p.lw * k + 1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.stroke();
    } else if (p.type === 'nen') {             // sóng nén (flow.xuyen): vành bầu dục dựng vuông góc đường đòn, rồi tia nhọn bắn ra sau lưng người trúng
      const u = 1 - k, n = 1 - (1 - u) ** 3, r = p.r * (.45 + .75 * n); ctx.save(); ctx.translate(p.x, p.y); const nen = Math.sin(p.ang) > .7; ctx.rotate(nen ? -Math.PI / 2 : p.ang); ctx.lineCap = 'round';      // nen: nện xuống sàn thì vành nằm bẹt, tia tóe ngược lên chứ không đâm xuyên sàn
      for (let i = 0; i < 2; i++) { const x = nen ? -24 : 10 + i * 26 + p.sau * .6 * n, q = r * (1 - i * .28);
        for (const [lw, al, c] of [[13, .34, p.color], [3.6, .95, '#ffffff']]) { ctx.strokeStyle = c; ctx.globalAlpha = al * k; ctx.lineWidth = lw * (.4 + .6 * k); ctx.beginPath(); ctx.ellipse(x, 0, q * .2, q, 0, 0, TAU); ctx.stroke(); } }
      for (let i = 0; i < 7; i++) { const v = (i - 3) / 3, l0 = p.sau + p.r * (.2 + 1.1 * n), b0 = nen ? 2.6 : 1, l1 = l0 + p.r * (nen ? .9 : 1) * (1.5 - .8 * Math.abs(v) + .3 * (i % 2)) * (1 - .6 * u), y = v * p.r * .5, b = (i % 2 ? 4 : 7) * k;
        ctx.globalAlpha = Math.min(1, k * 1.6); ctx.fillStyle = i % 2 ? '#ffffff' : p.color; ctx.beginPath(); ctx.moveTo(l0 - p.r * .25, y * .8 * (nen ? 2.3 : 1)); ctx.lineTo(l0, y * b0 - b); ctx.lineTo(l1, y * 1.35 * b0); ctx.lineTo(l0, y * b0 + b); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    } else if (p.type === 'lom') {             // quầng sáng nhỏ ngay điểm chạm (flow.gon)
      const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r); gr.addColorStop(0, p.manh ? p.color : 'rgba(255,255,255,.8)'); gr.addColorStop(0.12, p.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = Math.min(1, k * 1.4) * (p.manh ? .5 : .6); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else if (p.type === 'flash') {           // impact flash: quầng sáng + ngôi sao 4 cánh
      const r = p.r * (1.25 - 0.35 * k);
      ctx.globalAlpha = Math.min(1, k * 1.3);
      const gr = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, r);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.85)');
      gr.addColorStop(0.5, p.color); gr.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#ffffff';
      for (let i = 0; i < 4; i++) {
        const an = p.rot + i * Math.PI / 2, L = r * (i % 2 ? 1.3 : 2.1);
        ctx.lineWidth = 10 * k + 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + Math.cos(an) * L, p.y + Math.sin(an) * L); ctx.stroke();
      }
    } else if (p.type === 'thuong') {          // vết thương bám theo khớp: đao là vạch đỏ sẫm viền sáng, côn là quầng bầm tím; mờ dần
      const A = w.byId?.[p.id], J = A?.J?.[p.part]; if (J) {
        ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 2.5) * .85;
        if (p.sac) { const r = p.L * .32 * Math.min(1, (1 - k) * 6 + .4);      // vết loang méo, không phải vạch thẳng
          for (const [dx, dy, s, col] of [[0, 0, 1, '#7a0014'], [r * .5, r * .35, .7, '#a3001c'], [-r * .4, r * .5, .55, '#7a0014'], [r * .1, -r * .3, .45, '#c4102c']]) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(J.x + dx, J.y + dy, r * s, 0, TAU); ctx.fill(); } }
        else { const G = ctx.createRadialGradient(J.x, J.y, 0, J.x, J.y, p.L * 1.6); G.addColorStop(0, 'rgba(110,40,140,.8)'); G.addColorStop(1, 'rgba(110,40,140,0)'); ctx.fillStyle = G; ctx.beginPath(); ctx.arc(J.x, J.y, p.L * 1.6, 0, TAU); ctx.fill(); }
        ctx.restore();
      }
    } else if (p.type === 'chemcong') {        // vệt chém: cung mảnh dài, kim nhọn hai đầu; lóe trắng, quét về đầu thoát đao, đứt sợi rồi tắt (DC-32)
      ctx.save(); ctx.globalCompositeOperation = 'source-over';   // màu đỏ thật, cộng sáng thì cháy thành trắng vàng như tóe lửa kim loại
      const u = 1 - k, d = { x: Math.cos(p.vg), y: Math.sin(p.vg) }, tien = 18 * u;
      const cx = p.x - Math.sin(p.vg) * p.ben * p.R + d.x * tien, cy = p.y + Math.cos(p.vg) * p.ben * p.R + d.y * tien;
      const f0 = Math.atan2(p.y - cy + d.y * tien, p.x - cx + d.x * tien), dir = Math.sign(-Math.sin(f0) * d.x + Math.cos(f0) * d.y) || 1;
      const cat = clamp01((u - .2) / .4) * .7, day = p.day * (u < .2 ? 1 : u < .6 ? 1 - .5 * (u - .2) / .4 : .5 * (1 - (u - .6) / .4)), N = 22;
      const fa = v => f0 + dir * p.mo * (v - .5), soi = u > .6;
      for (const [sc, col, al] of (p.thep && p.doc ? (u < .45 ? [[1, '#8b3dff', .9], [.36, '#eaffdf', 1]] : [[1, '#9dff7a', .7], [.2, '#ffffff', .7]]) : p.thep ? (u < .45 ? [[1, '#ff9a1f', .95], [.4, '#ffffff', 1]] : [[1, '#ffd9a0', .85], [.2, '#ffffff', .8]]) : u < .45 ? [[1, '#b80f0f', .95], [.36, '#fff2c0', 1]] : [[1, '#c01010', .95], [.18, '#ff8a6a', .9]])) {   // thep: màu thép trắng cam   // lõi trắng chỉ 1-2 khung đầu
        const segs = soi ? [[cat, cat + (1 - cat) * .45], [cat + (1 - cat) * .58, 1]] : [[cat, 1]];
        ctx.globalAlpha = Math.min(1, k * 3) * al; ctx.fillStyle = col;
        for (const [v0, v1] of segs) {
          ctx.beginPath();
          for (let i = 0; i <= N; i++) { const v = v0 + (v1 - v0) * i / N, e = Math.min(1, Math.sin(Math.PI * i / N) / .45), r = p.R + day * sc * e * .5, a = fa(v); i ? ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r) : ctx.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
          for (let i = N; i >= 0; i--) { const v = v0 + (v1 - v0) * i / N, e = Math.min(1, Math.sin(Math.PI * i / N) / .45), r = p.R - day * sc * e * .5, a = fa(v); ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
          ctx.closePath(); ctx.fill();
        }
      }
      ctx.restore();

    } else if (p.type === 'giot') {           // giọt đỏ nhỏ xuống từ vết chém, kéo vệt ngắn theo hướng rơi
      ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 3) * .9; ctx.strokeStyle = p.mau || '#b3001e'; ctx.lineCap = 'round'; ctx.lineWidth = p.r * 2;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .025, p.y - Math.max(6, p.vy * .025)); ctx.stroke(); ctx.restore();
    } else if (p.type === 'cut') {             // vết chém vũ khí: dải sáng mảnh vụt dài ra rồi mỏng dần (kiểu anime / game 2D)
      const g = 1 - k, L = p.L * Math.min(1, g * 5 + 0.25), wd = (p.wd || 22) * k * Math.min(1, g * 6 + 0.3);
      if (p.ro) { ctx.save(); ctx.globalCompositeOperation = 'source-over'; }   // ro: tia đỏ thật (máu), không cộng sáng
      const cx = Math.cos(p.ang), cy = Math.sin(p.ang), nx = -cy, ny = cx;
      for (const [sc, col, al] of (p.ro ? [[1, p.color, .9]] : [[1, p.color, 0.8], [0.45, '#ffffff', 1]])) {
        ctx.globalAlpha = Math.min(1, k * 1.8) * al; ctx.fillStyle = col; ctx.beginPath();
        ctx.moveTo(p.x - cx * L, p.y - cy * L); ctx.lineTo(p.x + nx * wd * sc, p.y + ny * wd * sc);
        ctx.lineTo(p.x + cx * L, p.y + cy * L); ctx.lineTo(p.x - nx * wd * sc, p.y - ny * wd * sc); ctx.closePath(); ctx.fill();
      }
      if (p.ro) ctx.restore();
    } else if (p.type === 'scratch') {         // nét cào mảnh toả ra từ điểm chạm (học mau3) — sắc, ngắn
      const g = 1 - k, d0 = p.L * (0.12 + 0.75 * g), d1 = p.L * (0.45 + 0.75 * g);
      const cx = Math.cos(p.ang), cy = Math.sin(p.ang);
      ctx.globalAlpha = Math.min(1, k * 2.2); ctx.strokeStyle = p.color; ctx.lineWidth = p.w * (0.35 + 0.65 * k);
      ctx.beginPath(); ctx.moveTo(p.x + cx * d0, p.y + cy * d0); ctx.lineTo(p.x + cx * d1, p.y + cy * d1); ctx.stroke();
    } else if (p.type === 'boom') {            // quả cầu nổ năng lượng (duel)
      const g2 = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      ctx.globalAlpha = Math.min(1, k * 1.6);
      g2.addColorStop(0, 'rgba(255,255,255,1)'); g2.addColorStop(0.3, 'rgba(255,240,180,.95)'); g2.addColorStop(0.6, p.color); g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else if (p.type === 'shock') {           // sóng xung kích dẹt trên sàn
      ctx.strokeStyle = p.color; ctx.globalAlpha = k; ctx.lineWidth = 10 * k + 2;
      ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.16, 0, 0, TAU); ctx.stroke();
    } else if (p.type === 'bolt') {            // tia sét
      ctx.globalAlpha = Math.min(1, k * 1.5);
      for (const [lw, c] of [[10, p.color], [3.5, '#ffffff']]) {
        ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath();
        p.pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      }
    } else if (p.type === 'dome') {            // vòm năng lượng
      const fade = Math.min(1, (p.max - p.life) / 0.15, p.life / 0.2), fl = 0.85 + 0.15 * Math.sin(p.life * 40);
      const r = p.r * (0.92 + 0.08 * fade);
      ctx.globalAlpha = fade * fl;
      const gr = ctx.createRadialGradient(p.x, p.y, r * 0.2, p.x, p.y, r);
      gr.addColorStop(0, 'rgba(255,255,255,.10)'); gr.addColorStop(0.75, 'rgba(255,240,200,.16)');
      gr.addColorStop(0.97, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, TAU); ctx.stroke();
    } else if (p.type === 'roar') drawRoar(p, k);
    else if (p.type === 'bell') { ctx.save(); drawBell(p, k); ctx.restore(); }
    else if (p.type === 'rays') {            // tia sáng toả toàn màn hình
      const R = mulberry32(p.seed); ctx.globalAlpha = Math.min(1, k * 1.6);
      for (let i = 0; i < p.n; i++) {
        const an = R() * TAU, L = (700 + R() * 900) * (1.15 - k * 0.5), w = lerp(8, 26, R()) * k;
        const nx = -Math.sin(an), ny = Math.cos(an);
        ctx.fillStyle = i % 3 ? 'rgba(255,255,255,.9)' : p.color;
        ctx.beginPath(); ctx.moveTo(p.x + nx * w, p.y + ny * w); ctx.lineTo(p.x + Math.cos(an) * L, p.y + Math.sin(an) * L);
        ctx.lineTo(p.x - nx * w, p.y - ny * w); ctx.closePath(); ctx.fill();
      }
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  for (const p of w.particles) {
    const k = p.life / p.max;
    if (p.type === 'dust') {
      const bc = Canh.la(w) && Canh.mau(w); ctx.globalAlpha = k * (bc ? .4 : .28); ctx.fillStyle = bc ? bc.bui : '#b8c2e0';
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else if (p.type === 'smoke') {           // khói bùng sau va chạm nặng (duel)
      ctx.globalAlpha = k * p.a; ctx.fillStyle = p.color || '#9aa3b8';
      if (p.r > 9 && this_gon(w)) {                                // khói độc: cụm mây méo theo hướng bay, viền tan dần, không lộ hình tròn
        const n0 = (p.max * 971.3 + (p.gr || 1) * 13.7) % 6.283, A = ctx.globalAlpha; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(p.vy || 0, p.vx || .01) * .5 + n0 * .3);
        for (let i = 0; i < 4; i++) { const q = n0 + i * 1.7, x = Math.cos(q) * p.r * .55, y = Math.sin(q) * p.r * .3, r = p.r * (.75 + .3 * Math.sin(n0 * 3 + i * 2)); const c = ctx.createRadialGradient(x, y, 0, x, y, r); c.addColorStop(0, ctx.fillStyle); c.addColorStop(1, 'rgba(0,0,0,0)'); const f = ctx.fillStyle; ctx.globalAlpha = A * .5; ctx.fillStyle = c; ctx.save(); ctx.scale(1.5, .7); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); ctx.fillStyle = f; }
        ctx.restore(); continue;
      }
      if (p.mem) { ctx.globalAlpha *= .42; for (const r of [1.25,.95,.6]) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r*r, 0, TAU); ctx.fill(); } continue; }   // khói độc: ba lớp nhạt dần ra rìa, không hiện thành chuỗi hình tròn
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, TAU); ctx.fill();
    } else if (p.type === 'hut') {              // sỏi và lá trúc bay ngược lên rồi bị hút vào vũ khí (vận kình)
      ctx.globalAlpha = Math.min(1, k * 5, (1 - k) * 8); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      if (p.la) { ctx.fillStyle = '#7fa06a'; ctx.beginPath(); ctx.ellipse(0, 0, p.s * 1.9, p.s * .45, 0, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = '#8b929b'; ctx.beginPath(); ctx.moveTo(p.s, 0); ctx.lineTo(0, p.s * .7); ctx.lineTo(-p.s * .9, p.s * .2); ctx.lineTo(-p.s * .3, -p.s * .7); ctx.closePath(); ctx.fill(); }
      ctx.restore();
    } else if (p.type === 'debris') {
      ctx.globalAlpha = Math.min(1, k * 2); ctx.fillStyle = p.mau ? p.color : Canh.la(w) ? Canh.mau(w).da : '#3a3f55';
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); if (p.nhon) { ctx.beginPath(); ctx.moveTo(p.s, 0); ctx.lineTo(-p.s * .35, p.s * p.nhon); ctx.lineTo(-p.s * .6, -p.s * p.nhon * .5); ctx.closePath(); ctx.fill(); } else ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.7); ctx.restore();   // nhon: mảnh nhọn như kính vỡ
    } else if (p.type === 'crack') {
      ctx.globalAlpha = Math.min(1, k * 2) * 0.85; ctx.strokeStyle = '#05060c'; ctx.lineWidth = 5;
      ctx.beginPath(); for (const [x0, y0, x1, y1] of p.segs) { ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); }
      if (p.color) { ctx.strokeStyle = p.color; ctx.lineWidth = 6 + 8 * k; ctx.globalAlpha = Math.min(1, k * 1.6); ctx.stroke(); ctx.strokeStyle = '#05060c'; ctx.lineWidth = 4; }   // ánh sáng hắt từ khe nứt
      ctx.stroke();
    }
  }
  ctx.restore();
}

/* luân đang bay (ném boomerang) */
function drawShuriken(pr, w) {
  const a = pr.owner, n = pr.hist.length;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 1; i < n; i++) {
    const A = pr.hist[i - 1], B = pr.hist[i], k = i / n;
    ctx.strokeStyle = rgba(a.rgb, 0.5 * k); ctx.lineWidth = 3 + 9 * k;
    ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
  }
  ctx.translate(pr.x, pr.y); ctx.rotate((w.t - pr.start) * 45);
  ctx.shadowColor = a.color; ctx.shadowBlur = 24;
  for (const [s, col] of [[26, a.color], [15, '#ffffff']]) {
    ctx.fillStyle = col; ctx.beginPath();
    for (let k = 0; k < 8; k++) { const r = k % 2 ? s * 0.32 : s, an = k * Math.PI / 4; k ? ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r) : ctx.moveTo(r, 0); }
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}
/* phi đao của `flow.throws`: thấy rõ lúc còn trong tay, lúc bay có vệt, lúc văng và lúc cắm sàn */
function drawThrown(w) {
  for (const b of w.flowBlades) {
    if (b.mode === 'hide' || b.mode === 'gone') continue;
    const n = b.hist.length, gon = w.sc.flow?.gon;
    ctx.save(); ctx.lineCap = 'round';
    if (gon && n > 1 && b.mode === 'fly') {                       // đuôi sáng mảnh, thuôn nhọn về sau
      const A = b.hist[Math.max(0, n-6)], d = Math.hypot(b.x-A.x, b.y-A.y) || 1, nx = -(b.y-A.y)/d, ny = (b.x-A.x)/d;
      for (const [r, c0] of [[7, '#8b4dff'], [2.6, '#eaffdf']]) { const g = ctx.createLinearGradient(b.x, b.y, A.x, A.y); g.addColorStop(0, c0); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(b.x+nx*r, b.y+ny*r); ctx.lineTo(A.x, A.y); ctx.lineTo(b.x-nx*r, b.y-ny*r); ctx.closePath(); ctx.fill(); }
    }
    if (b.mode === 'gam') ctx.globalAlpha = clamp01((b.end-w.t)/.25);
    if (gon && b.mode === 'vang') ctx.globalAlpha = clamp01((b.end-w.t)/.2);
    if (!gon)
    for (let i = 1; i < n; i++) {
      const A = b.hist[i-1], B = b.hist[i], k = i/n;
      ctx.strokeStyle = rgba(b.owner.rgb, .6*k); ctx.lineWidth = 2+10*k;
      ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.lineTo(B.x, B.y); ctx.stroke();
    }
    ctx.translate(b.x, b.y); ctx.rotate(b.ang); ctx.scale(1.5, 1.5);
    if (b.c.kind === 'cham') { ctx.shadowColor = '#7dff6a'; ctx.shadowBlur = 20; ctx.lineWidth = 8; ctx.strokeStyle = '#0c3a1c'; ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke(); ctx.lineWidth = 4.5; ctx.strokeStyle = '#d8ffc4'; ctx.stroke(); ctx.restore(); continue; }   // độc châm
    ctx.shadowColor = b.owner.color; ctx.shadowBlur = 18; ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(46, 0); ctx.lineTo(8, -10); ctx.lineTo(-8, 0); ctx.lineTo(8, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = b.owner.color; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-28, 0); ctx.stroke();
    ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(-35, 0, 7, 0, TAU); ctx.stroke();
    ctx.restore();
  }
}
function drawProjectiles(w) {
  if (w.flowBlades) drawThrown(w);
  for (const pr of w.projectiles) {
    if (pr.kind === 'shuriken') { drawShuriken(pr, w); continue; }
    const a = pr.owner, n = pr.hist.length;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i < n; i++) {
      const A = pr.hist[i - 1], B = pr.hist[i];
      for (let s = 0; s < TRAIL_SUB; s++) {
        const u = s / TRAIL_SUB, age = (i - 1 + u) / (n - 1), x = lerp(A.x, B.x, u), y = lerp(A.y, B.y, u), r = CHAKRAM_R * (0.5 + 0.8 * age);
        const gr = ctx.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(255,225,140,${0.35 * age})`); gr.addColorStop(0.55, rgba(a.rgb, 0.25 * age)); gr.addColorStop(1, rgba(a.rgb, 0));
        ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      }
    }
    ctx.restore();
    ctx.save(); drawFireChakram({ x: pr.x, y: pr.y }, a, (w.t - pr.start) * 28); ctx.restore();   // luân bay quay nhanh
  }
}
