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
    if (s.swing) {
      const g = s.swing; g.u = Math.min(1,g.u+dt/g.time);
      const e = g.u*g.u*(3-2*g.u); g.to += (ahead(1-g.u)-g.to)*.35;
      s.x = g.from+(g.to-g.from)*e; s.y = a.ground-Math.sin(Math.PI*g.u)*g.lift;
      if (g.u >= 1) s.swing = null;
      return;
    }
    s.y = a.ground;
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
      const p = striking(a,c), q = c.to === 'weapon' ? near(weaponGeom(o),p) : o.J[c.to];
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
      w.burst(p.x,p.y,ang,heavy ? 1.3 : 2.2,heavy ? 34 : 13,steel ? ['#ffd35a','#ffffff','#ffb02e'] : ['#ffffff',a.color,'#ffe27a'],500,heavy ? 2600 : 1700,heavy ? .5 : .34,heavy ? 7 : 5);
      w.ring(p.x,p.y,'#ffffff',heavy ? 1500 : 800,heavy ? .13 : .13,heavy ? 8 : 4);
      w.impact(p.x,p.y,{hitstop:c.freeze ?? (heavy ? 5 : 1), shake:heavy ? 24 : 9, big:heavy},a.color,heavy ? 230 : 120);
      w.sfx(steel ? 'clash' : heavy ? 'hit' : 'punch',a,heavy ? 1.2 : .7);
      w.hitLog.push({t:w.t, a:a.id, b:o.id, result:c.to === 'weapon' ? 'block' : 'hit', region:c.to});
      // Người chịu lực rung ngay ở khung chạm.
      (o._jolt ||= []).push({t:w.t, dir, k:heavy ? 1.4 : .8});
      if (!heavy) (a._jolt ||= []).push({t:w.t, dir:-dir, k:.35});
      if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
    }
  }

  /* ---------- một bước ---------- */
  function step(w) {
    const T = w._flow ||= build(w), t = w.t;
    for (const a of w.actors) {
      const K = T[a.id];
      a.prevJ = a.J; a.prevRest = a.rest = 0; a.crisp = true; a.rawArms = true; a.bendOvr = null; a.thick = THICK; a.motion = null;
      const get = k => at(K,k,t), x0 = a.x;
      a.x = get('x'); a.yOff = -Math.max(0,get('y')); a.fx = get('f'); a.fTarget = Math.sign(a.fx) || 1;
      if (Math.abs(a.fx) < .08) a.fx = .08*(Math.sign(a.fx) || 1);
      let lean = get('l'), hFx = get('hF0'), hBx = get('hB0'), head = get('hd');
      a._jolt = (a._jolt || []).filter(j => t-j.t < .4);
      for (const j of a._jolt) {
        const n = t-j.t, e = j.k*Math.min(1,n/.034)*Math.exp(-n/.09)*Math.cos(n*16)*j.dir*a.fTarget;
        lean += e*.2; head += e*.26; hFx += e*24; hBx += e*30;
      }
      const r = get('r'), rot = Math.atan2(Math.sin(r),Math.cos(r));
      a.pose = {pelvisH:get('H'), lean, headTilt:head, hFx, hFy:get('hF1'), hBx, hBy:get('hB1'), fFx:get('fF0'), fFy:-get('fF1'), fBx:get('fB0'), fBy:-get('fB1'),
        wAng:get('w'), rot, piv:60, aura:0};
      for (const k of KEYS) { a.sp[k].x = a.pose[k]; a.sp[k].v = 0; }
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
        const v = K.v[side] ||= {x:s.x, y:s.y}, gap = Math.hypot(s.x-v.x,s.y-v.y), max = 44+Math.abs(a.vx)+(w.sc.flow.softSpine ? Math.abs(r-at(K,'r',t-DT))*330 : 0);
        const m = gap > max ? max/gap : 1; v.x += (s.x-v.x)*m; v.y += (s.y-v.y)*m;
        bend(a,'foot'+side,{x:v.x, y:Math.min(v.y,a.ground)});
      }
    }
    meet(w);
    for (const a of w.actors) {
      const G = weaponGeom(a), D = G.D;
      // Côn không đâm xuống sàn.
      const end = G.dir.y > 0 ? D.seg.to : D.seg.from, room = a.ground-6-G.grip.y;
      if (G.dir.y*end > room && room > 0) { const y = room/end; a.J.wDir = {x:(G.dir.x < 0 ? -1 : 1)*Math.sqrt(Math.max(0,1-y*y)), y}; }
      if (D.twoHand) {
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
      for (const k of ['handF','handB']) if (a.J[k].y > a.ground-4) bend(a,k,{x:a.J[k].x, y:a.ground-4});
      trails(w,a);
    }
    if (typeof smearTrack === 'function') smearTrack(w);
    strikeFx(w);
    for (const c of w.sc.flow.cues || []) if (Math.abs(t-c.t) <= DT*.51) {
      const a = w.byId[c.by];
      if (c.sfx) w.sfx(c.sfx,a,c.k ?? .7);
      if (c.dust) w.dust(a,c.dust);
      if (c.land) w.land(a,c.land);
    }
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
      x += k*(p+o)/2; z += k*clamp(Math.min(W/(Math.abs(p-o)+c.side),(w.sc.ground-150)/(high+430)),c.min,c.max); n += k;
    }
    const cut = !w._camShot || c.steady;  // steady: đi đúng đường đã làm mượt, không trễ theo lò xo
    w._camShot = c;
    return {x:x/n, z:z/n, y:0, rot:0, cut};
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
