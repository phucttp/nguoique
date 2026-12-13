'use strict';

// Dòng chuyển động liên tục (thử nghiệm): cả trận là một dải mốc cho từng phần thân, đi xuyên qua mốc chứ không dừng ở mốc.
// Chỉ chạy khi kịch bản có `flow`. Phim cũ không đi qua đây.
// Mốc của một người: {t, x, y, H, l, hd, hF:[x,y], hB:[x,y], fF:[x,y], fB:[x,y], w, f, r, face}. Thiếu mục nào thì dây đó đi thẳng tới mốc sau.
//   y, fF[1], fB[1] tính lên trên; hF, hB tính từ vai, y xuống dưới như MOVES; w là góc vũ khí, không cần quy về một vòng.
const Flow = (() => {
  const SCALARS = ['x','y','H','l','hd','w','f','r'], PAIRS = ['hF','hB','fF','fB'];
  // Trễ theo bộ phận, giây: hông đi trước, đầu và tay thả lỏng theo sau, nên không bao giờ cả người cùng tới đích một lúc.
  const LAG = {H:-.012, l:0, hd:.04, hB:.045, r:0};
  const STEP = {time:.125, far:62, rush:150, reach:246};
  const REACH = .075;                  // giây quanh điểm chạm mà hai vũ khí được kéo về đúng một chỗ
  const THICK = 1.28;
  const SKID = 19;                     // px mỗi bước lúc mới bị đẩy lùi, giảm dần về 0 trong .12 giây

  /* ---------- đường cong qua các mốc ---------- */
  // Hermite, vận tốc nối liền ở mọi mốc, không vọt quá mốc.
  function track(keys,get) {
    const P = keys.filter(k => get(k) != null).map(k => [k.t,get(k)]);
    if (!P.length) return null;
    const m = P.map((p,i) => {
      const a = P[i-1], b = P[i+1];
      if (!a || !b) return 0;
      const d0 = (p[1]-a[1])/(p[0]-a[0]), d1 = (b[1]-p[1])/(b[0]-p[0]);
      if (d0*d1 <= 0) return 0;
      const h0 = p[0]-a[0], h1 = b[0]-p[0], v = (d0*h1+d1*h0)/(h0+h1);
      return Math.sign(v)*Math.min(Math.abs(v),3*Math.abs(d0),3*Math.abs(d1));
    });
    let i = 0;
    return t => {
      if (t <= P[0][0]) return P[0][1];
      if (t >= P.at(-1)[0]) return P.at(-1)[1];
      if (P[i][0] > t) i = 0;
      while (P[i+1][0] < t) i++;
      const h = P[i+1][0]-P[i][0], u = (t-P[i][0])/h, u2 = u*u, u3 = u2*u;
      return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*m[i]+(3*u2-2*u3)*P[i+1][1]+(u3-u2)*h*m[i+1];
    };
  }
  function build(w) {
    const T = {};
    for (const a of w.actors) {
      const keys = w.sc.flow[a.id], o = T[a.id] = {faces:keys.filter(k => k.face), feet:{F:null,B:null}, v:{}};
      for (const k of SCALARS) o[k] = track(keys,q => q[k]);
      for (const k of PAIRS) for (const i of [0,1]) o[k+i] = track(keys,q => q[k]?.[i]);
    }
    return T;
  }
  const at = (T,k,t) => T[k] ? T[k](t-(LAG[k.slice(0,k.length-(PAIRS.includes(k.slice(0,-1)) ? 1 : 0))] || 0)) : 0;

  /* ---------- chân bám đất ---------- */
  // Chân đứng giữ nguyên chỗ trên sàn. Thân đi quá xa thì nhấc lên bước tới nơi thân sắp đến.
  function foot(w,a,T,side,wish,ahead,free) {
    const s = T.feet[side] ||= {x:wish.x, y:wish.y}, other = T.feet[side === 'F' ? 'B' : 'F'], J = a.J, dt = DT;
    if (free) { s.swing = null; s.x = wish.x; s.y = wish.y; s.air = true; return; }
    if (s.air) { s.air = false; s.x = wish.x; s.swing = null; }
    // Vừa dính đòn vào thân: hai chân cày lùi trên sàn, chưa bước.
    if (a._skid && w.t-a._skid.t < .12) { s.swing = null; s.y = a.ground; s.x += a._skid.dir*SKID*(1-(w.t-a._skid.t)/.12); return; }
    if (s.swing) {
      const g = s.swing; g.u = Math.min(1,g.u+dt/g.time);
      const e = g.u*g.u*(3-2*g.u); g.to += (ahead(1-g.u)-g.to)*.35;
      s.x = g.from+(g.to-g.from)*e; s.y = a.ground-Math.sin(Math.PI*g.u)*g.lift;
      if (g.u >= 1) s.swing = null;
      return;
    }
    s.y = a.ground;
    const b = a._brace;
    if (b && b.e > .05) {
      // Trước lúc chạm thì lướt chân vào thế tấn. Chạm rồi thì bàn chân cày theo người.
      const f = a.fTarget, hip = J.pelvis.y-a.ground, to = a.x+f*(side === 'F' ? BRACE.front : -Math.sqrt(Math.max(0,BRACE.leg**2-hip*hip)));
      if (b.hit || Math.abs(to-s.x) > 14) { s.x += (to-s.x)*(b.hit ? .6 : .34); s.swing = null; return; }
    }
    const off = Math.abs(s.x-wish.x), hip = Math.hypot(s.x-J.pelvis.x,s.y-J.pelvis.y);
    if (off > STEP.far && (!other?.swing || off > STEP.rush) || hip > STEP.reach) {
      const to = ahead(1);
      s.swing = {u:0, from:s.x, to, time:STEP.time, lift:clamp(Math.abs(to-s.x)*.22,14,58)};
    }
  }

  // Gối và khuỷu gập theo hướng mặt. Đang xoay người thì đi qua giữa, chi ngắn lại như nhìn từ trước, không lật khớp trong một khung.
  function bend(a,end,to) {
    const J = a.J, [root,mid,l1,l2] = LIMB_CHAIN[end], R = J[root], way = /foot/.test(end) ? -1 : 1;
    const p = ik2(R.x,R.y,to.x,to.y,l1,l2,way), q = ik2(R.x,R.y,to.x,to.y,l1,l2,-way), k = clamp01(.5+a.fx*.62);
    J[mid] = {x:lerp(q.j.x,p.j.x,k), y:lerp(q.j.y,p.j.y,k)}; J[end] = p.e;
  }

  // Lưng cong theo độ cúi và theo đà, cổ đi tiếp hướng của lưng trên. Đầu nhỏ hơn và tách khỏi vai để đọc được dáng.
  const NECK = 32, HEAD = .84;
  function spine(a,before,lean,tilt,rot) {
    const J = a.J, s = Math.sign(a.fx) || 1, c = clamp(lean*.62+(lean-before)*.8,-.85,.85);
    a.softSpine = true; a.headK = HEAD; a.spine = c;
    const up = lean+c*.38, way = clamp(up*.8+tilt*.6+.1,up-.55,up+.55)+rot, len = NECK+DIM.headR*HEAD;
    J.head = {x:J.neck.x+Math.sin(way)*len*a.fx+Math.sin(rot)*len*(s-a.fx)*.5, y:J.neck.y-Math.cos(way)*len};
  }

  /* ---------- điểm chạm ---------- */
  const near = (G,p,lo,hi) => G.at(clamp((p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,lo ?? G.D.seg.from*.85,hi ?? G.D.seg.to*.9));
  function striking(a,c) { return c.part && c.part !== 'weapon' ? a.J[c.part] : weaponGeom(a).at(c.s); }
  function meet(w) {
    for (const c of w.sc.flow.contacts) {
      const d = w.t-c.t, hold = c.hold || 0, far = d < 0 ? -d : Math.max(0,d-hold);
      if (far > REACH) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), e = .5+.5*Math.cos(Math.PI*far/REACH);
      const p = striking(a,c), q = c.to === 'weapon' ? near(weaponGeom(o),p) : c.short ? {x:o.J[c.to].x+Math.sign(a.x-o.x)*c.short, y:o.J[c.to].y+(c.low || 0)} : o.J[c.to];  // short: dừng ở mép thân, không xuyên vào giữa; low: hạ điểm chạm xuống, từ cổ 45 là ngực
      if (Math.abs(d) < DT*.6) (w.flowLog ||= []).push({t:c.t, gap:Math.round(Math.hypot(p.x-q.x,p.y-q.y)), dx:Math.round(q.x-p.x), dy:Math.round(q.y-p.y)});
      const k = c.to === 'weapon' ? .5 : 1, end = c.part && c.part !== 'weapon' ? c.part : 'handF';
      const C = {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k};
      bend(a,end,{x:a.J[end].x+(C.x-p.x)*e, y:a.J[end].y+(C.y-p.y)*e});
      if (c.to === 'weapon') bend(o,'handF',{x:o.J.handF.x+(C.x-q.x)*e, y:o.J.handF.y+(C.y-q.y)*e});
      if (d >= -DT*.5 && d <= hold && c.hold && w.step%2 === 0) w.burst(C.x,C.y,Math.atan2(-1,Math.sign(a.x-o.x)),1.2,5,['#ffffff','#ffe27a'],400,1300,.3,4);
    }
  }
  function strikeFx(w) {
    for (const c of w.sc.flow.contacts) {
      if (Math.abs(w.t-c.t) > DT*.51) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), p = striking(a,c), dir = Math.sign(o.x-a.x) || 1;
      const heavy = c.power === 'heavy', steel = c.to === 'weapon' && !/foot/.test(c.part || '');
      const ang = c.ang != null ? c.ang : dir > 0 ? 0 : Math.PI;
      if (c.quiet) w.burst(p.x,p.y,ang,1.2,6,['#ffffff'],300,900,.2,3);  // quiet: ít tia để thấy nắm tay
      else w.burst(p.x,p.y,ang,heavy ? 1.3 : 2.2,heavy ? 34 : 13,steel ? ['#ffd35a','#ffffff','#ffb02e'] : ['#ffffff',a.color,'#ffe27a'],500,heavy ? 2600 : 1700,heavy ? .5 : .34,heavy ? 7 : 5);
      if (!c.quiet) w.ring(p.x,p.y,'#ffffff',heavy ? 1500 : 800,heavy ? .13 : .13,heavy ? 8 : 4);
      w.impact(p.x,p.y,{hitstop:c.freeze ?? (heavy ? 5 : 1), shake:heavy ? 24 : 9, big:heavy},a.color,heavy ? 230 : 120);
      w.sfx(steel ? 'clash' : heavy ? 'hit' : 'punch',a,heavy ? 1.2 : .7);
      w.hitLog.push({t:w.t, a:a.id, b:o.id, result:c.to === 'weapon' ? 'block' : 'hit', region:c.to});
      // Người chịu lực rung ngay ở khung chạm.
      (o._jolt ||= []).push({t:w.t, dir, k:heavy ? 1.4 : .8});
      if (w.sc.flow.feel && c.to === 'weapon' && o._brace) { const q = o.J.footB; for (let i = 0; i < 7; i++) w.particles.push({type:'dust', x:q.x+(w.rng()-.5)*24, y:o.ground-4, vx:dir*(120+w.rng()*260), vy:-w.rng()*110, r:8+w.rng()*10, life:.5, max:.5}); }
      if (w.sc.flow.feel && (c.to === 'pelvis' || c.to === 'neck') && o.yOff > -6) { o._skid = {t:w.t, dir}; w.dust(o,1); }
      if (!heavy) (a._jolt ||= []).push({t:w.t, dir:-dir, k:.35});
      if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
    }
  }

  /* ---------- điểm tì sàn ---------- */
  // `plants`: ghim đầu côn hay bàn tay vào một chỗ trên sàn trong quãng t0..t1 để thấy rõ người tì vào đó. {by, part:'weapon'|'handF'|'handB', t0, t1, x}
  function plant(w) {
    for (const c of w.sc.flow.plants || []) {
      const IN = .05, e = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1));
      if (e <= 0) continue;
      const a = w.byId[c.by], J = a.J, P = {x:c.x, y:a.ground-6};
      if (c.part !== 'weapon') { bend(a,c.part,{x:lerp(J[c.part].x,P.x,e), y:lerp(J[c.part].y,P.y,e)}); continue; }
      const G = weaponGeom(a), n = Math.hypot(P.x-G.grip.x,P.y-G.grip.y) || 1, d = {x:(P.x-G.grip.x)/n, y:(P.y-G.grip.y)/n};
      bend(a,'handF',{x:lerp(J.handF.x,P.x-d.x*G.D.seg.to,e), y:lerp(J.handF.y,P.y-d.y*G.D.seg.to,e)});
      const q = {x:lerp(G.dir.x,P.x-J.handF.x,e), y:lerp(G.dir.y,P.y-J.handF.y,e)};
      if (e === 1) { const m = Math.hypot(q.x,q.y) || 1; J.wDir = {x:q.x/m, y:q.y/m}; }
      else { const m = Math.hypot(P.x-J.handF.x,P.y-J.handF.y) || 1, x = lerp(G.dir.x,(P.x-J.handF.x)/m,e), y = lerp(G.dir.y,(P.y-J.handF.y)/m,e), l = Math.hypot(x,y) || 1; J.wDir = {x:x/l, y:y/l}; }
    }
  }

  /* ---------- bám và cưỡi lên người ---------- */
  // `rides`: hông của `by` dính theo một khớp của đối thủ trong t0..t1, vào và ra trong `ease` giây. {by, to, t0, t1, dx, dy, ease}. dx tính về trước mặt đối thủ, dy lên trên.
  function ride(w,a,H) {
    for (const c of w.sc.flow.rides || []) if (c.by === a.id) {
      const IN = c.ease || .1, u = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1)), e = u*u*(3-2*u);
      if (e <= 0) continue;
      const o = w.actors.find(x => x !== a), p = o.J[c.to];
      a.x = lerp(a.x,p.x+(c.dx || 0)*(Math.sign(o.fx) || 1),e); a.yOff = -lerp(-a.yOff,Math.max(0,a.ground-p.y+(c.dy || 0)-H),e);
    }
  }
  // `grips`: bàn tay hay bàn chân của `by` bám vào khớp hoặc vũ khí đối thủ. {by, part, to, s, t0, t1}. Không tính là đòn.
  function hold(w) {
    for (const c of w.sc.flow.grips || []) {
      const IN = .06, e = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1));
      if (e <= 0) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), q = c.to === 'weapon' ? weaponGeom(o).at(c.s || 0) : o.J[c.to], h = a.J[c.part];
      bend(a,c.part,{x:lerp(h.x,q.x,e), y:lerp(h.y,q.y,e)});
    }
  }

  /* ---------- ám khí ---------- */
  // `throws`: {by, hand, draw, t, hit, to:'weapon'|khớp, result:'deflect'|'cut', slow}. Rút ở `draw`, nằm trong tay tới `t`, bay thẳng và tới đích đúng lúc `hit`.
  function blades(w) {
    const L = w.flowBlades ||= (w.sc.flow.throws || []).map(c => ({c, owner:w.byId[c.by], mode:'hide', x:0, y:0, ang:0, hist:[]}));
    for (const b of L) {
      const c = b.c, a = b.owner, o = w.actors.find(x => x !== a), t = w.t;
      if (b.mode === 'hide' && t >= c.draw) { b.mode = 'hand'; w.sfx('slash',a,.35); w.burst(a.J[c.hand].x,a.J[c.hand].y,-Math.PI/2,2,7,['#ffffff'],150,500,.2,3); }
      if (b.mode === 'hand') {
        const h = a.J[c.hand], e = a.J[c.hand.replace('hand','elbow')];
        b.ang = Math.atan2(h.y-e.y,h.x-e.x); b.x = h.x+Math.cos(b.ang)*34; b.y = h.y+Math.sin(b.ang)*34;
        if (t < c.t) continue;
        b.mode = 'fly'; b.x0 = b.x; b.y0 = b.y; w.sfx('throw',a,1); w.ring(b.x,b.y,'#ffffff',700,.12,4);
        if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
      }
      if (b.mode === 'fly') {
        const q = c.to === 'weapon' ? weaponGeom(o).at(c.s ?? 40) : o.J[c.to], u = clamp01((t-c.t)/(c.hit-c.t)), x = lerp(b.x0,q.x,u), y = lerp(b.y0,q.y,u);
        b.ang = Math.atan2(q.y-b.y0,q.x-b.x0); b.x = x; b.y = y; b.hist.push({x,y}); if (b.hist.length > 10) b.hist.shift();
        if (u < 1) continue;
        const dir = Math.sign(q.x-b.x0) || 1, steel = c.result === 'deflect';
        w.burst(x,y,steel ? -Math.PI/2 : b.ang,steel ? 2.4 : 1,steel ? 22 : 16,steel ? ['#ffd35a','#ffffff'] : ['#ffffff',a.color],500,1900,.35,5);
        w.ring(x,y,'#ffffff',900,.13,5); w.impact(x,y,{hitstop:1, shake:8, big:false},a.color,130); w.sfx(steel ? 'clash' : 'punch',a,.9);
        w.hitLog.push({t, a:a.id, b:o.id, result:steel ? 'block' : 'hit', region:c.to});
        (o._jolt ||= []).push({t, dir, k:steel ? .6 : 1.1});
        b.mode = 'loose'; b.vx = steel ? dir*420 : dir*1500; b.vy = steel ? -950 : 420; b.spin = steel ? dir*-26 : 0; b.hist = [];
      } else if (b.mode === 'loose') {
        b.vy += 3600*DT; b.x += b.vx*DT; b.y += b.vy*DT; b.ang += b.spin*DT;
        b.hist.push({x:b.x,y:b.y}); if (b.hist.length > 5) b.hist.shift();
        if (b.y > a.ground-18) { b.y = a.ground-18; b.mode = 'stuck'; b.ang = Math.PI/2-(Math.sign(b.vx) || 1)*.45; b.hist = []; b.end = t+1.2; }
      } else if (b.mode === 'stuck' && t > b.end) b.mode = 'gone';
    }
  }

  /* ---------- sức nặng (`flow.feel`) ---------- */
  // Tiếp đất từ cao: hông lún nhanh rồi mới bật lên, kèm bụi. Đáp bằng lưng hay đang lộn thì bỏ qua.
  const LAND = {from:60, down:.06, up:.15, dip:.2};
  function landing(w,a,rot) {
    const h = -a.yOff, t = w.t;
    if (h > 6) { a._peak = Math.max(a._peak || 0,h); a._landed = null; return 0; }
    if (a._peak > LAND.from && Math.abs(rot) < .9) {
      a._landed = {t, k:clamp(a._peak/260,.7,1.15)}; (w.landLog ||= []).push({t, a:a.id, h:Math.round(a._peak)});
      const cued = (w.sc.flow.cues || []).some(c => c.by === a.id && c.land && Math.abs(c.t-t) < .12);
      if (cued) w.dust(a,.5); else w.land(a,.8*a._landed.k);
    }
    a._peak = 0;
    if (!a._landed) return 0;
    const n = t-a._landed.t;
    return a._landed.k*(n < LAND.down ? Math.sin(n/LAND.down*Math.PI/2) : Math.max(0,.5+.5*Math.cos(Math.PI*Math.min(1,(n-LAND.down)/LAND.up))));
  }
  // Cú nhảy tự phát (không phải bị đánh văng): tìm giờ rời đất trong dải mốc để cho nhún lấy đà trước đó.
  function takeoffs(w,a) {
    const keys = w.sc.flow[a.id].filter(k => k.y != null), out = [];
    for (let i = 1; i < keys.length; i++) if (keys[i-1].y <= 6 && keys[i].y > 6) {
      const t = keys[i-1].t; let top = 0;
      for (let j = i; j < keys.length && keys[j].y > 6; j++) top = Math.max(top,keys[j].y);
      const thrown = w.sc.flow.contacts.some(c => c.by !== a.id && c.to !== 'weapon' && Math.abs(c.t-t) < .2);
      if (top > 35 && !thrown) out.push({t, k:clamp(top/200,.6,1)});
    }
    return out;
  }
  const CROUCH = {t:.085, dip:.3, lean:.2, arms:55};
  function crouch(w,a,rot) {
    let e = 0;
    if (a.yOff < -6 || Math.abs(rot) > .4) return 0;
    for (const j of a._jumps ||= takeoffs(w,a)) { const u = (j.t-w.t)/CROUCH.t; if (u > -.15 && u < 1) e = Math.max(e,j.k*Math.sin(Math.PI*clamp01((1-u)/1.15)**1.6)); }
    return e;
  }
  // Tay và đầu có quán tính: thân vọt lên thì còn trễ ở dưới, thân bắt đầu rơi thì còn trôi lên. Gần điểm chạm thì tắt để đòn vẫn duỗi hết.
  function drift(w,a,K,rot) {
    if (a.yOff > -6) return 0;
    const v = (at(K,'y',w.t)-at(K,'y',w.t-.05))*.5, near = Math.min(...w.sc.flow.contacts.map(c => Math.abs(w.t-c.t)));
    return clamp(v,-48,48)*Math.cos(rot)*clamp01((near-.03)/.08);
  }
  // Dính đòn vào thân: gập chữ C ngay khung chạm. Bụng bị giật lùi, đầu và tay chúi về phía người đánh.
  function fold(w,a) {
    let k = 0, dir = 1;
    for (const c of w.sc.flow.contacts) if (c.by !== a.id && (c.to === 'pelvis' || c.to === 'neck')) {
      const n = w.t-c.t, e = (c.power === 'heavy' ? 1 : .75)*(n < -DT*1.5 ? 0 : n < 0 ? .6 : n < .06 ? 1 : Math.exp(-(n-.06)/.07));
      if (e > k && n < .4) { const o = w.actors.find(x => x !== a); k = e; dir = Math.sign(a.x-o.x) || 1; }
    }
    return {k, dir};
  }
  // Đỡ đòn khi đứng trên đất: xuống tấn trước lúc chạm, chân trước khuỵu, chân sau duỗi thẳng chống.
  // Lúc chạm thì cả người trượt lùi, thân ngửa nhẹ vài khung. `brace` của điểm chạm là số giây giữ tấn, 0 là tắt.
  const BRACE = {hip:136, front:128, leg:.97*256, up:.1, hold:.07, off:.14, slide:30, back:.34};
  function brace(w,a,rot) {
    let e = 0, slide = 0, back = 0, hit = false;
    const air = a.yOff < -6 || Math.abs(rot) > .25;   // rời đất thì thôi tấn, quãng đã trượt vẫn nhả dần
    for (const c of w.sc.flow.contacts) {
      const hold = c.brace ?? BRACE.hold, n = w.t-c.t;
      if (c.by === a.id || c.to !== 'weapon' || !hold || n < -BRACE.up || n > .4) continue;
      const dir = Math.sign(a.x-w.actors.find(x => x !== a).x) || 1, u = n < 0 ? 1+n/BRACE.up : n < hold ? 1 : clamp01(1-(n-hold)/Math.min(BRACE.off,hold*2));
      if (!air) e = Math.max(e,u*u*(3-2*u));
      if (n < -DT*.5) continue;
      if (n < .1) hit = true;
      const far = BRACE.slide*(c.power === 'heavy' ? 1.25 : 1), g = clamp01(n/.1), v = clamp01((.4-n)/.22);
      slide += dir*far*(1-(1-g)*(1-g))*v*v*(3-2*v);
      if (!air) back = Math.max(back,n < DT*.5 ? .45 : n < .05 ? 1 : Math.exp(-(n-.05)/.05));
    }
    return (a._brace = e > 0 || slide ? {e, slide, back, hit} : null);
  }
  // Côn đi trước, hai tay bám theo: tay sau trượt dọc thân côn nhưng không rời khỏi nó. Với không tới thì kéo cả côn về phía vai.
  function gripStaff(a) {
    const J = a.J, R = J.shoulderB, len = (DIM.upper+DIM.fore)*.98, home = -weaponGeom(a).D.spacing;
    // Mỗi bước trượt dần về chỗ nắm gốc. Không có đoạn này thì chỗ nắm phụ thuộc cả trận trước đó.
    let want = a._slip ?? home; want += clamp(home-want,-5,5); if (Math.abs(want) < 26) want = -26;
    for (let pass = 0; pass < 3; pass++) {
      const G = weaponGeom(a), D = G.D; let best = null, cost = 1e9, near = null, far = 1e9;
      for (let s = D.seg.from+8; s <= D.seg.to*.7; s += 4) {
        if (Math.abs(s) < 26) continue;
        const p = G.at(s), d = Math.hypot(p.x-R.x,p.y-R.y), c = Math.abs(s-want)+Math.abs(s+D.spacing)*.25;
        if (d <= len && c < cost) { cost = c; best = s; }
        if (d < far) { far = d; near = s; }
      }
      if (best != null) { a._slip = best; break; }
      const p = G.at(near), m = (far-len+3)/far;
      bend(a,'handF',{x:J.handF.x+(R.x-p.x)*m, y:J.handF.y+(R.y-p.y)*m}); a._slip = near;
    }
    const p = weaponGeom(a).at(a._slip); bend(a,'handB',p);
  }

  // Sàn đẩy côn lệch khỏi góc của mốc. Phần lệch chỉ được đổi dần, nếu không côn dựng đứng sát sàn sẽ lật bên trong một bước.
  function turnEase(a,raw) {
    const d = a.J.wDir, r0 = Math.atan2(raw.y,raw.x), want = Math.atan2(Math.sin(Math.atan2(d.y,d.x)-r0),Math.cos(Math.atan2(d.y,d.x)-r0));
    const off = a._floorTurn = (a._floorTurn || 0)+clamp(want-(a._floorTurn || 0),-.16,.16);
    a.J.wDir = {x:Math.cos(r0+off), y:Math.sin(r0+off)};
  }
  // Khớp không được đổi vận tốc quá gắt trong một bước. Không đụng bàn tay cầm vũ khí, tay bám côn và chi đang ra đòn.
  const CALM = 92;
  function calm(w,a) {
    const M = a._calm ||= {}, busy = w.sc.flow.contacts.filter(c => c.by === a.id && c.part && Math.abs(w.t-c.t) < DT*3.5).map(c => c.part), two = weaponGeom(a).D.twoHand;
    for (const k of ['footF','footB','kneeF','kneeB','handB']) {
      const p = a.J[k], m = M[k];
      if (m && !busy.includes(k) && !(k === 'handB' && two)) {
        const ax = p.x-m.x-m.vx, ay = p.y-m.y-m.vy, d = Math.hypot(ax,ay);
        if (d > CALM) { if (/knee/.test(k)) a.J[k] = {x:(m.x+p.x)/2, y:(m.y+p.y)/2}; else bend(a,k,{x:m.x+m.vx+ax*CALM/d, y:Math.min(a.ground,m.y+m.vy+ay*CALM/d)}); }
      }
      const q = a.J[k]; M[k] = {x:q.x, y:q.y, vx:m ? q.x-m.x : 0, vy:m ? q.y-m.y : 0};
    }
  }

  /* ---------- một bước ---------- */
  function step(w) {
    const T = w._flow ||= build(w), t = w.t;
    for (const a of w.actors) {
      const K = T[a.id];
      a.prevJ = a.J; a.prevRest = a.rest = 0; a.crisp = true; a.rawArms = true; a.bendOvr = null; a.thick = THICK*(w.sc.flow.bulk?.[a.id] || 1); a.motion = null;
      const get = k => at(K,k,t), x0 = a.x;
      a.x = get('x'); a.yOff = -Math.max(0,get('y')); a.fx = get('f'); a.fTarget = Math.sign(a.fx) || 1;
      if (Math.abs(a.fx) < .08) a.fx = .08*(Math.sign(a.fx) || 1);
      let lean = get('l'), hFx = get('hF0'), hBx = get('hB0'), head = get('hd');
      a._jolt = (a._jolt || []).filter(j => t-j.t < .4);
      for (const j of a._jolt) {
        const n = t-j.t, e = j.k*Math.min(1,n/.034)*Math.exp(-n/.09)*Math.cos(n*16)*j.dir*a.fTarget;
        lean += e*.2; head += e*.26; hFx += e*24; hBx += e*30;
      }
      if (w.sc.flow.rides) ride(w,a,get('H'));
      const r = get('r'), rot = Math.atan2(Math.sin(r),Math.cos(r));
      a.pose = {pelvisH:get('H'), lean, headTilt:head, hFx, hFy:get('hF1'), hBx, hBy:get('hB1'), fFx:get('fF0'), fFy:-get('fF1'), fBx:get('fB0'), fBy:-get('fB1'),
        wAng:get('w'), rot, piv:60, aura:0};
      for (const k of KEYS) { a.sp[k].x = a.pose[k]; a.sp[k].v = 0; }
      if (w.sc.flow.feel) {
        const e = landing(w,a,rot), c = fold(w,a), s = c.dir*a.fTarget;   // s > 0: bị đánh từ sau lưng
        const b = brace(w,a,rot);
        if (b) {
          const low = lerp(a.pose.pelvisH,Math.min(a.pose.pelvisH,BRACE.hip),b.e)-a.pose.pelvisH, lift = -BRACE.back*b.back;
          a.x += b.slide; a.pose.pelvisH += low; a.sp.pelvisH.x = a.pose.pelvisH; a.pose.lean += lift; a.sp.lean.x = a.pose.lean; lean += lift;
        }
        const j = crouch(w,a,rot), d = drift(w,a,K,rot);
        for (const [k,v] of [['pelvisH',-a.pose.pelvisH*CROUCH.dip*j],['lean',CROUCH.lean*j],['hFx',-CROUCH.arms*j],['hBx',-CROUCH.arms*1.3*j],['hFy',d],['hBy',d*1.15],['headTilt',d*.004]]) { a.pose[k] += v; a.sp[k].x = a.pose[k]; }
        lean += CROUCH.lean*j; head += d*.004;
        a._dip = e; a.x += c.dir*30*c.k; head -= s*.4*c.k;
        for (const [k,v] of [['pelvisH',a.pose.pelvisH*(1-LAND.dip*e)-a.pose.pelvisH],['lean',.12*e-s*.6*c.k],['headTilt',-s*.4*c.k],['hFx',-s*45*c.k],['hBx',-s*55*c.k]]) { a.pose[k] += v; a.sp[k].x = a.pose[k]; }
        lean += .12*e-s*.6*c.k;
      }
      a.sepX = 0; a.solve(false); a.vx = a.x-x0;
      if (w.sc.flow.softSpine) spine(a,at(K,'l',t-.07),lean,head,rot);
      const face = K.faces.findLast(q => q.t <= t); a.face = face ? face.face : 'angry';
      // chân
      const flying = a.yOff < -6 || Math.abs(rot) > .25, f = a.fTarget;
      for (const side of ['F','B']) {
        const lift = get('f'+side+'1'), free = flying || lift > 8;
        const wish = free ? {...a.J['foot'+side]} : {x:a.x+get('f'+side+'0')*f, y:a.ground};
        const ahead = u => { const q = t+u*STEP.time; return at(K,'x',q)+at(K,'f'+side+'0',q)*(Math.sign(at(K,'f',q)) || 1); };
        foot(w,a,K,side,wish,ahead,free);
        const s = K.feet[side];
        // Lúc vừa rời hay chạm đất thì trộn dần, không nhảy chỗ.
        const v = K.v[side] ||= {x:s.x, y:s.y}, gap = Math.hypot(s.x-v.x,s.y-v.y), max = (w.sc.flow.footSpeed || 44)+Math.abs(a.vx)+(w.sc.flow.softSpine ? Math.abs(r-at(K,'r',t-DT))*330 : 0);
        const m = gap > max ? max/gap : 1; v.x += (s.x-v.x)*m; v.y += (s.y-v.y)*m;
        bend(a,'foot'+side,{x:v.x, y:Math.min(v.y,a.ground)});
      }
    }
    meet(w); plant(w);
    for (const a of w.actors) {
      const G = weaponGeom(a), D = G.D;
      // Côn không đâm xuống sàn.
      const end = G.dir.y > 0 ? D.seg.to : D.seg.from, room = a.ground-6-G.grip.y;
      if (G.dir.y*end > room && room > 0) { const y = room/end; a.J.wDir = {x:(G.dir.x < 0 ? -1 : 1)*Math.sqrt(Math.max(0,1-y*y)), y}; }
      if (w.sc.flow.feel) turnEase(a,G.dir);
      if (D.twoHand && w.sc.flow.feel) {
        // `free`: tay sau rời côn để lập chưởng, đánh hay chụp. {by, t0, t1}
        const e = Math.max(0,...(w.sc.flow.free || []).filter(q => q.by === a.id).map(q => clamp01(Math.min((w.t-q.t0)/.12,(q.t1-w.t)/.12))));
        const own = {...a.J.handB}; a._free = e;
        if (e < 1) gripStaff(a);
        if (e > 0) bend(a,'handB',{x:lerp(a.J.handB.x,own.x,e), y:lerp(a.J.handB.y,own.y,e)});
      }
      else if (D.twoHand) {
        // Tay sau trượt dọc thân côn tới chỗ với được.
        const H = weaponGeom(a), R = a.J.shoulderB, len = (DIM.upper+DIM.fore)*.97;
        const s = [-D.spacing,-50,-30,40,70].find(q => { const p = H.at(q); return Math.hypot(p.x-R.x,p.y-R.y) < len; });
        if (s != null) { a._two = Math.min(1,(a._two ?? 1)+.2); a._twoAt = (a._twoAt ?? s)+(s-(a._twoAt ?? s))*.3; } else a._two = Math.max(0,(a._two ?? 1)-.2);
        const p = H.at(a._twoAt ?? -D.spacing), h = a.J.handB, to = {x:lerp(h.x,p.x,a._two)-R.x, y:lerp(h.y,p.y,a._two)-R.y};
        // Đổi tay cầm cũng phải đi một quãng, không nhảy chỗ.
        const v = a._rear ||= {...to}, d = Math.hypot(to.x-v.x,to.y-v.y), m = Math.min(1,.6,52/(d || 1));
        v.x += (to.x-v.x)*m; v.y += (to.y-v.y)*m;
        bend(a,'handB',{x:R.x+v.x, y:R.y+v.y});
      }
      for (const k of ['handF','handB']) if (a.J[k].y > a.ground-4 && !(D.twoHand && w.sc.flow.feel)) bend(a,k,{x:a.J[k].x, y:a.ground-4});
      trails(w,a);
    }
    if (w.sc.flow.grips) hold(w);
    if (w.sc.flow.feel) for (const a of w.actors) calm(w,a);
    if (typeof smearTrack === 'function') smearTrack(w);
    strikeFx(w);
    if (w.sc.flow.throws) blades(w);
    for (const c of w.sc.flow.cues || []) if (Math.abs(t-c.t) <= DT*.51) {
      const a = w.byId[c.by];
      if (c.sfx) w.sfx(c.sfx,a,c.k ?? .7);
      if (c.dust) w.dust(a,c.dust);
      if (c.land) w.land(a,c.land);
      if (c.ring) w.ring(a.J[c.ring].x,a.J[c.ring].y,'#ffffff',620,.2,6);  // vòng sáng ở một khớp, để mắt nhìn vào tay nắm
      if (c.fx) sectFx(w,a,c.fx,c.part);
      if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
    }
    if (w.sc.flow.sect) sectStep(w);
  }
  function trails(w,a) {
    const J = a.J, G = weaponGeom(a), H = a.wtr ||= [];
    // Vệt lấy đầu vũ khí đang đi nhanh hơn, để côn quay hai đầu vẫn chỉ có một cung gọn.
    H.push({tip:{...G.tip}, mid:G.at(Math.max(G.D.seg.from,G.D.seg.to*.45))}); if (H.length > 6) H.shift();
    const L = a.lhist ||= []; L.push({hF:{...J.handF}, hB:{...J.handB}, fF:{...J.footF}, fB:{...J.footB}}); if (L.length > 7) L.shift();
    if (Math.abs(a.vx) > 11 && w.step%3 === 0) a.snapGhost();
    for (const g of a.ghosts) g.life -= DT/.2;
    a.ghosts = a.ghosts.filter(g => g.life > 0);
  }

  /* ---------- máy quay ---------- */
  // Người to trong khung, máy đón trước hướng đi, lùi khi hai người xa nhau.
  function camera(w) {
    const T = w._flow ||= build(w), q = w.t+.12, n = ['a','b'];
    const x = n.map(k => at(T[k],'x',q)), y = n.map(k => Math.max(0,at(T[k],'y',q)));
    let left = 1e9, right = -1e9, top = 1e9;
    for (const a of w.actors) for (const k of ['head','handF','handB','footF','footB']) { const p = a.J[k]; left = Math.min(left,p.x-30); right = Math.max(right,p.x+30); top = Math.min(top,p.y-60); }
    for (const a of w.actors) { const p = weaponGeom(a).at(weaponGeom(a).D.seg.to*.75); left = Math.min(left,p.x); right = Math.max(right,p.x); }
    const z = clamp(W/(Math.abs(x[0]-x[1])+380),.8,1.55), lift = Math.max(...y);
    if (w.sc.flow.tall) return tall(w,T);
    const c = (w.sc.flow.cam || []).findLast(k => k.t <= w.t) || {};
    if (c.shot) return shoot(w,T,c,{x,y,left,right,top,z});
    const zoom = Math.min(1.75,z*(c.zoom || 1));
    // Đưa người vào giữa khung dọc: mặt sàn nằm thấp, đầu không lên quá nửa trên.
    return {x:(x[0]+x[1])/2, z:zoom, y:-lift*.35+(c.y || 0), rot:c.rot || 0, bounds:{left,right,top}};
  }
  // Khung dọc: một máy liền, người nhỏ, chừa khoảng trời để bay. Tâm và cỡ máy là trung bình của cả quãng trước sau nên không giật theo tay chân.
  function tall(w,T) {
    const c = w.sc.flow.tall, end = w.sc.duration; let x = 0, z = 0, n = 0;
    for (let i = -8; i <= 8; i++) {
      const q = clamp(w.t+.1+i*.06,0,end), k = 9-Math.abs(i), p = at(T.a,'x',q), o = at(T.b,'x',q);
      const high = Math.max(0,at(T.a,'y',q),at(T.b,'y',q));
      const more = (c.wide || []).reduce((s,e) => q >= e.t0 && q <= e.t1 ? s+e.add : s,0);   // wide: quãng cần khung rộng hơn
      x += k*(p+o)/2; z += k*clamp(Math.min(W/(Math.abs(p-o)+c.side+more),(w.sc.ground-150)/(high+430)),c.min,c.max); n += k;
    }
    // Cú có `zoom`: máy nhích vào quanh lúc chạm rồi nhả ra, nên khung khựng nằm đúng lúc cận nhất.
    let near = 0;
    for (const q of w.sc.flow.contacts) if (q.zoom) { const d = w.t-q.t; near = Math.max(near,q.zoom*(d < 0 ? clamp01(1+d/.09) : clamp01(1-d/.3))**2); }
    const cut = !w._camShot || c.steady;  // steady: đi đúng đường đã làm mượt, không trễ theo lò xo
    w._camShot = c;
    return {x:x/n, z:z/n*(1+near), y:0, rot:0, cut};
  }
  // Cỡ cảnh theo tên của `duelShot`. Đổi mục là cắt cứng sang bố cục mới, trong một cảnh thì máy vẫn bám người.
  function shoot(w,T,c,B) {
    const g = w.sc.ground, cut = w._camShot !== c; w._camShot = c;
    const next = w.sc.flow.cam.find(k => k.t > c.t)?.t ?? w.sc.duration;
    const u = clamp01((w.t-c.t)/Math.max(.1,next-c.t)), mid = (B.x[0]+B.x[1])/2, lift = Math.max(...B.y), rot = (c.rot || 0)*(1-.35*u);
    const all = {left:B.left, right:B.right, top:B.top}, k = c.zoom || 1;
    // Điểm giữa khung: đưa điểm cao h trên sàn lên dòng y của màn hình.
    const aim = (h,y,z) => (g-y)/z-h;
    if (c.shot === 'follow' || c.shot === 'close') {
      const a = w.byId[c.on], i = w.actors.indexOf(a), dir = Math.sign(a.fx) || 1, near = c.shot === 'close';
      const z = (near ? 1.95+.2*u : 1.5)*k, h = B.y[i]+(near ? 250 : 190), J = a.J;
      const pad = near ? 20 : 45, xs = [J.head.x,J.handF.x,J.handB.x,J.pelvis.x];
      if (!near) xs.push(J.footF.x,J.footB.x);
      return {x:B.x[i]+dir*(near ? 60 : 70), z, y:aim(h,near ? 880 : 960,z), rot, cut, bounds:{left:Math.min(...xs)-pad, right:Math.max(...xs)+pad, top:J.head.y-60}};
    }
    if (c.shot === 'clash') {
      const z = clamp(W/(Math.abs(B.x[0]-B.x[1])+170),1.3,2.2)*k*(1+.08*u), xs = [], ys = [];
      for (const a of w.actors) for (const q of ['head','handF','pelvis']) { xs.push(a.J[q].x); ys.push(a.J[q].y); }
      return {x:mid, z, y:aim(lift*.6+230,930,z), rot, cut, bounds:{left:Math.min(...xs)-30, right:Math.max(...xs)+30, top:Math.min(...ys)-60}};
    }
    const z = B.z*k*(1+(c.push || 0)*.5*u);
    if (c.shot === 'wide') return {x:mid, z:Math.max(.62,z*.74), y:-lift*.3-60, rot, cut, bounds:all};
    if (c.shot === 'high') return {x:mid, z:z*.92, y:-lift*.35-170, rot, sy:.8, cut, bounds:all};
    if (c.shot === 'low') return {x:mid, z:z*1.06, y:-lift*.35+70, rot, sy:1.12, cut, bounds:all};
    return {x:mid, z:Math.min(1.75,z), y:-lift*.35, rot, cut, bounds:all};
  }
  return {step, camera, track, THICK};
})();
