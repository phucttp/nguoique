'use strict';

/* Đổi góc nhìn: máy xoay vòng quanh điểm va chạm, từ góc ngang sang chính diện rồi trở về. Không cắt cảnh.
   flow.views = [{t0, t1, in, out, yaw, pitch, zoom, x, up, cross, reach}]
     t0..t1: quãng có góc mới, tính cả lúc xoay vào (`in` giây) và xoay ra (`out` giây)
     yaw   : góc xoay, 1.57 là nhìn thẳng mặt người đang hướng sang phải, âm là người hướng sang trái
     pitch : máy cao bao nhiêu, 0 là ngang sàn
     x     : tâm xoay trên sàn; up: nâng hình lên bấy nhiêu px; zoom: phóng thêm
     flow.depth = {yaw, pitch}: góc nền 2.5D cho cả phim, views xoay tiếp từ góc này. Không ghi thì dùng BASE, ghi false thì về 2D như cũ.
     cross : id người xoay côn nằm ngang khung hình; reach: đẩy côn thêm về phía trước
   Động tác vẫn tính ở mặt phẳng ngang như cũ. Ở đây chỉ cho mỗi khớp một độ sâu rồi chiếu lại, nên điểm chạm và tiêu chí đo không đổi. */
const Orbit = (() => {
  const LENS = 1500, BASE = {yaw:.3, pitch:.17};
  const SIDE = {shoulder:36, elbow:66, hand:46, hip:15, knee:46, foot:42};   // độ lệch ngang thân của từng khớp
  const smooth = u => u*u*(3-2*u);

  function view(w) {
    const t = w.t, B = w.sc.flow.depth === false ? null : w.sc.flow.depth || BASE, c = (w.sc.flow.views || []).find(q => t > q.t0 && t < q.t1) || (B && {x:w.cam.fx, zoom:1, yaw:B.yaw});
    if (!c) return null;
    const e = c.t0 == null ? 0 : smooth(clamp01(Math.min((t-c.t0)/(c.in || .2),(c.t1-t)/(c.out || .25))));
    if (e < .002 && !B) return null;
    const n = lerp(B?.yaw || 0,c.yaw ?? 1.5,e), p = lerp(B?.pitch || 0,c.pitch ?? .35,e), deep = lerp(B ? .6 : 0,1,e), cn = Math.cos(n), sn = Math.sin(n), cp = Math.cos(p), sp = Math.sin(p);
    const g = w.sc.ground, cx = lerp(w.cam.fx,c.x,B ? e : 1), z = 1+((c.zoom || 1)-1)*e, mid = w.cam.fx, up = (c.up || 0)*e;
    // điểm thật (x, cao h, ngang z) → điểm trên tranh cùng hệ với máy ngang, kèm cỡ s và độ gần d
    const at = (x,h,s) => {
      const X = (x-cx)*cn+s*sn, D = (x-cx)*sn-s*cn, Y = h*cp-D*sp, d = D*cp+h*sp, k = z/Math.max(.25,1-deep*d/LENS);
      return {x:mid+X*k, y:g-up-Y*k, s:k, d};
    };
    return {c, e, base:!!B, yaw:n, at, g, cx, cn, sn, mid, up};
  }

  /* ---------- người ---------- */
  function body(w,V,a,J) {
    const P = {}, R = {}, put = (k,p,z) => { R[k] = {x:p.x, h:V.g-p.y, z}; };
    put('pelvis',J.pelvis,0); put('neck',J.neck,0); put('head',J.head,0);
    for (const [q,d] of [['F',-1],['B',1]]) {
      put('hip'+q,J.pelvis,d*SIDE.hip); put('knee'+q,J['knee'+q],d*SIDE.knee); put('foot'+q,J['foot'+q],d*SIDE.foot);
      put('shoulder'+q,J['shoulder'+q] || J.shoulder,d*SIDE.shoulder); put('elbow'+q,J['elbow'+q],d*SIDE.elbow); put('hand'+q,J['hand'+q],d*SIDE.hand);
    }
    // nằm ngửa dưới góc chính diện: tay chân xòe sang hai bên thay vì chồng lên thân
    const lie = V.e*clamp01((190-R.neck.h)/90);
    if (V.c.cross !== a.id && lie > 0) for (const [q,d] of [['F',-1],['B',1]]) { R['elbow'+q].z = lerp(R['elbow'+q].z,d*105,lie); R['hand'+q].z = lerp(R['hand'+q].z,d*190,lie); R['knee'+q].z = lerp(R['knee'+q].z,d*85,lie); R['foot'+q].z = lerp(R['foot'+q].z,d*95,lie); }
    // chúi đầu xuống thì hai chân tách hai bên, một cao một thấp
    const dive = V.c.cross === a.id ? V.e*clamp01((R.footF.h-R.head.h)/160) : 0;
    if (dive) for (const [q,d] of [['F',-1],['B',1]]) { R['knee'+q].z = lerp(R['knee'+q].z,d*88,dive); R['foot'+q].z = lerp(R['foot'+q].z,d*(q === 'F' ? 70 : 150),dive); }
    const G = weaponGeom(a,J), two = G?.D.twoHand, m = V.c.cross === a.id ? V.e : 0;
    let staff = null;
    if (G) {
      const free = a._free || 0, grip = {x:G.grip.x+(V.c.reach || 0)*m, h:V.g-G.grip.y, z:two ? lerp(-18,0,m) : R.handF.z};
      let d = {x:G.dir.x*(1-m), h:-G.dir.y*(1-m*.94), z:m}; const n = Math.hypot(d.x,d.h,d.z) || 1; d = {x:d.x/n, h:d.h/n, z:d.z/n};
      const on = s => ({x:grip.x+d.x*s, h:grip.h+d.h*s, z:grip.z+d.z*s});
      staff = {D:G.D, on};
      if (two) {
        const back = a._slip ?? -G.D.spacing, hf = on(-64*m), hb = on(lerp(back,64,m));
        R.handF = hf; if (free < 1) R.handB = {x:lerp(hb.x,R.handB.x,free), h:lerp(hb.h,R.handB.h,free), z:lerp(hb.z,R.handB.z,free)};
        for (const [q,s] of [['F',-1],['B',1]]) { const A = R['shoulder'+q], B = R['hand'+q], E = R['elbow'+q]; R['elbow'+q] = {x:lerp(E.x,(A.x+B.x)/2-18,m), h:lerp(E.h,(A.h+B.h)/2+14,m), z:lerp(E.z,s*92,m)}; }
      }
    }
    for (const k in R) P[k] = V.at(R[k].x,R[k].h,R[k].z);
    return {a, R, P, staff, J, lead:m > .5 ? 260*m : 0};   // lead: côn xoay ngang được vẽ đè lên người bên dưới
  }
  // khúc chi thon dần theo xa gần: đầu gần máy to hơn
  function bone(A,B,wA,wB,col) {
    const n = Math.atan2(B.y-A.y,B.x-A.x), r = wA/2*A.s, q = wB/2*B.s; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(A.x,A.y,r,n+Math.PI/2,n-Math.PI/2); ctx.arc(B.x,B.y,q,n-Math.PI/2,n+Math.PI/2); ctx.closePath(); ctx.fill();
  }
  // cả chi vẽ một lượt, viền tối nằm dưới nên tay đè lên đùi hay thân vẫn tách nét
  function limb3(A,M,B,a,b,c,col) {
    const s = ctx.shadowBlur; bone(A,M,a+9,b+9,'rgba(6,10,20,.6)'); ctx.shadowBlur = 0; bone(M,B,b+9,c+9,'rgba(6,10,20,.6)'); ctx.shadowBlur = s;
    bone(A,M,a,b,col); ctx.shadowBlur = 0; bone(M,B,b,c,col); ctx.shadowBlur = s;
  }
  const mix = (a,b,k) => `rgb(${a.map((v,i) => Math.round(lerp(v,b[i],k))).join(',')})`;
  function face(V,o) {
    const {a,J,P} = o, H = P.head, r = DIM.headR*(a.headK || 1), ux = J.head.x-J.neck.x, uy = J.neck.y-J.head.y, L = Math.hypot(ux,uy) || 1, f = Math.sign(a.fx) || 1;
    const U = {x:ux/L, h:uy/L}, F = {x:U.h*f, h:-U.x*f};
    const on = (al,be) => { const c = Math.cos(al)*Math.cos(be), s = Math.sin(be), z = Math.sin(al)*Math.cos(be), p = o.R.head; const q = V.at(p.x+(F.x*c+U.x*s)*r,p.h+(F.h*c+U.h*s)*r,z*r); q.on = q.d > H.d+r*.12; return q; };
    ctx.strokeStyle = ctx.fillStyle = '#0b0d14'; ctx.lineCap = 'round';
    const line = (A,B,n) => { if (A.on && B.on) { ctx.lineWidth = n*A.s; ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke(); } };
    for (const s of [-1,1]) {
      if (a.face === 'hurt') { line(on(s*.62,.3),on(s*.28,.12),4); line(on(s*.28,.12),on(s*.62,-.06),4); }
      else { const p = on(s*.42,.12); if (p.on) { ctx.beginPath(); ctx.arc(p.x,p.y,5*p.s,0,TAU); ctx.fill(); } line(on(s*.72,.5),on(s*.2,.28),4.5); }
    }
    const m = on(0,-.45); if (m.on && a.face !== 'angry') { ctx.beginPath(); ctx.ellipse(m.x,m.y,(a.face === 'grit' ? 9 : 6.5)*m.s,(a.face === 'grit' ? 2.5 : 8)*m.s,0,0,TAU); ctx.fill(); }
  }
  function parts(V,o) {
    const {a,P,R,staff,lead} = o, t = a.thick || 1, col = a.color, L = [], far = (...k) => k.reduce((s,q) => s+P[q].d,0)/k.length;
    const add = (d,fn) => L.push({d,fn});
    for (const q of ['F','B']) {
      // lúc còn gần góc ngang thì chi sau tối hơn, quay chính diện thì hai bên sáng như nhau
      const c = q === 'B' ? mix(a.rgb.map(v => v*.55),a.rgb,V.e) : col;
      add(far('hip'+q,'knee'+q,'foot'+q),() => limb3(P['hip'+q],P['knee'+q],P['foot'+q],21*t,20*t,18*t,c));
      add(far('shoulder'+q,'elbow'+q,'hand'+q)+14+(lead ? lead+30 : 0),() => limb3(P['shoulder'+q],P['elbow'+q],P['hand'+q],19*t,18*t,17*t,c));
    }
    add(far('pelvis','neck'),() => { bone(P.shoulderF,P.shoulderB,19*t,19*t,col); bone(P.pelvis,P.neck,25*t,27*t,col); bone(P.hipF,P.hipB,20*t,20*t,col); });
    add(P.head.d,() => { bone(P.neck,P.head,15*t,15*t,col); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(P.head.x,P.head.y,DIM.headR*(a.headK || 1)*P.head.s,0,TAU); ctx.fill(); ctx.shadowBlur = 0; face(V,o); });
    if (staff) {
      const D = staff.D, q = s => { const p = staff.on(s); return V.at(p.x,p.h,p.z); }, A = q(D.seg.from), B = q(D.seg.to);
      if (D.twoHand) for (let i = 0; i < 6; i++) { const s0 = lerp(D.seg.from,D.seg.to,i/6), s1 = lerp(D.seg.from,D.seg.to,(i+1)/6), M = q(s0), N = q(s1);
        add((M.d+N.d)/2+lead,() => { if (lead) bone(M,N,26,26,'rgba(6,10,20,.75)'); bone(M,N,16,16,i === 0 || i === 5 ? '#5d3c1d' : '#9a6632'); ctx.strokeStyle = 'rgba(255,220,170,.4)'; ctx.lineWidth = 4*M.s; ctx.beginPath(); ctx.moveTo(M.x,M.y); ctx.lineTo(N.x,N.y); ctx.stroke(); }); }
      else add((A.d+B.d)/2,() => { const h0 = q(D.handle?.[0] ?? -14), h1 = q(D.handle?.[1] ?? 9); bone(h0,h1,11,11,'#3a2a1a'); bone(h1,B,14,2,'#e6ecf2'); });
    }
    return L;
  }

  /* ---------- sàn ---------- */
  function floor(w,V) {
    const k = V.base ? 1 : clamp01(V.e/.18), far = -2600, g = ctx; ctx.save(); ctx.globalAlpha = k;
    // đường chân trời theo độ cao của máy
    const y0 = V.at(V.cx+far*V.sn,0,-far*V.cn).y, gr = g.createLinearGradient(0,y0,0,y0+1500);
    gr.addColorStop(0,'#2c363d'); gr.addColorStop(.2,'#3b444a'); gr.addColorStop(.55,'#293239'); gr.addColorStop(1,'#10181f');
    g.fillStyle = gr; g.fillRect(V.mid-3000,y0,6000,4000);
    // ô đá theo phối cảnh, tỏa từ tâm xoay
    const N = 11, C = 230, i0 = Math.round(V.cx/C), p = (i,j) => V.at((i0+i)*C,0,j*C);
    const tone = (i,j) => { const n = Math.sin((i0+i)*127.1+j*311.7)*43758.5; return n-Math.floor(n); }; g.lineWidth = 4; g.strokeStyle = 'rgba(8,17,23,.55)';
    for (let i = -N; i < N; i++) for (let j = -N; j < N; j++) {
      const n = tone(i,j), q = [p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)]; if (q.some(o => o.s > 3.5*(V.c.zoom || 1) || o.y < y0)) continue;
      g.beginPath(); q.forEach((o,m) => m ? g.lineTo(o.x,o.y) : g.moveTo(o.x,o.y)); g.closePath();
      g.fillStyle = n > .5 ? `rgba(157,166,171,${(n-.5)*.2})` : `rgba(3,12,17,${n*.3})`; g.fill(); g.stroke();
    }
    const haze = g.createLinearGradient(0,y0-70,0,y0+190); haze.addColorStop(0,'rgba(120,160,160,0)'); haze.addColorStop(.3,'rgba(90,125,128,.5)'); haze.addColorStop(1,'rgba(60,85,90,0)');
    g.fillStyle = haze; g.fillRect(V.mid-3000,y0-70,6000,260); ctx.restore();
  }
  function shadow(V,o) {
    const q = o.R.pelvis, air = clamp01(q.h/700), p = V.at(q.x,0,0), r = lerp(120,70,air)*p.s;
    ctx.save(); ctx.fillStyle = `rgba(0,0,0,${.5*(1-air*.7)})`; ctx.beginPath(); ctx.ellipse(p.x,p.y+4,r,r*(.16+.3*V.e),0,0,TAU); ctx.fill();
    for (const k of ['footF','footB']) { const f = o.R[k], n = clamp01(1-f.h/45); if (!n) continue; const b = V.at(f.x,0,f.z); ctx.fillStyle = `rgba(0,0,0,${.5*n})`; ctx.beginPath(); ctx.ellipse(b.x,b.y+5,30*b.s,(7+9*V.e)*b.s,0,0,TAU); ctx.fill(); }
    ctx.restore();
  }
  // Vết nứt nằm trên mặt sàn: tỏa ra mọi phía quanh chỗ nện, không chỉ dọc một đường.
  function crack(V,p) {
    const k = p.life/p.max, x0 = p.segs[0][0], g = p.segs[0][1], open = clamp01((1-k)*14);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (const m of [-1,1]) for (const s of p.segs) { const a = V.at(x0+(s[0]-x0)*1.5*open,0,m*(s[1]-g)*3.4*open), b = V.at(x0+(s[2]-x0)*1.5*open,0,m*(s[3]-g)*3.4*open); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); }
    ctx.globalAlpha = Math.min(1,k*2); ctx.strokeStyle = p.color || '#ffc94d'; ctx.lineWidth = (9+12*k)*(1-.45*V.e); ctx.stroke(); ctx.strokeStyle = '#05060c'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  }
  function bits(w,V) {
    const L = [];
    for (const p of w.particles) {
      if (p.type === 'crack' || V.e > .4 && (p.type === 'ring' || p.type === 'flash' || p.type === 'spark' && L.length%2)) { if (p.type === 'spark') L.push({...p, life:0, w:0}); continue; }   // góc cận: bớt lóe để thấy hai tay chống côn
      const n = Math.sin(p.max*913.7+(p.r || p.w || 1)*57.3+(p.color ? p.color.length : 0)), z = n*130*Math.min(1,(1-p.life/p.max)*4+.15), q = V.at(p.x,V.g-p.y,z), v = Math.hypot(p.vx || 0,p.vy || 0)*n;
      const o = {...p, x:q.x, y:q.y, vx:(p.vx || 0)*V.cn+v*V.sn}; if (p.r > 0) o.r = p.r*Math.min(1.6,q.s); L.push(o);
    }
    drawParticles(Object.create(w,{particles:{value:L}}));
  }
  // phi đao bay: cùng độ sâu với bàn tay ném, hướng lưỡi lấy lại theo hình đã chiếu
  function blades(w,V) {
    if (!w.flowBlades) return;
    const z = SIDE.hand, on = (x,y) => V.at(x,V.g-y,z), L = w.flowBlades.map(b => { const p = on(b.x,b.y), q = on(b.x+Math.cos(b.ang)*30,b.y+Math.sin(b.ang)*30); return {...b, x:p.x, y:p.y, ang:Math.atan2(q.y-p.y,q.x-p.x), hist:b.hist.map(h => on(h.x,h.y))}; });
    drawThrown(Object.create(w,{flowBlades:{value:L}}));
  }
  // vệt tốc độ hút về điểm giáng xuống
  function rush(w,V) {
    const m = V.at(V.cx,120,0), R = mulberry32((w.step>>1)*7+3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const n = R()*TAU, a = 520+R()*260, b = a+200+R()*520; ctx.strokeStyle = `rgba(255,236,190,${.22*V.e*R()})`; ctx.lineWidth = 3+R()*9; ctx.beginPath(); ctx.moveTo(m.x+Math.cos(n)*a,m.y-160+Math.sin(n)*a); ctx.lineTo(m.x+Math.cos(n)*b,m.y-160+Math.sin(n)*b); ctx.stroke(); }
    ctx.restore();
  }
  // vệt vũ khí: dải lưỡi liềm như góc ngang, chiếu qua góc mới
  function trail(V,a) {
    const L = (a.wtr || []).map(q => [V.at(q.tip.x,V.g-q.tip.y,-18),V.at(q.mid.x,V.g-q.mid.y,-18)]), n = L.length; if (n < 3) return;
    const v = Math.hypot(L[n-1][0].x-L[n-2][0].x,L[n-1][0].y-L[n-2][0].y), k = clamp01((v-10)/26)*(V.c.cross === a.id ? 1-V.e : 1); if (k <= 0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 1; i < n; i++) {
      const [p,q] = L[i-1], [r,s] = L[i]; ctx.globalAlpha = (i/n)**1.6*.55*k; ctx.fillStyle = a.color; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(r.x,r.y); ctx.lineTo(s.x,s.y); ctx.lineTo(q.x,q.y); ctx.closePath(); ctx.fill();
      ctx.globalAlpha = (i/n)**1.3*.95*k; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2+7*(i/n)*k; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(r.x,r.y); ctx.stroke();
    }
    ctx.restore();
  }
  /* vẽ thay cho cả nhóm người, vệt và hạt khi đang ở góc mới; gọi sau applyCam */
  function draw(w,V,Js) {
    floor(w,V);
    for (const p of w.particles) if (p.type === 'crack') crack(V,p);
    const M = w.actors.map((a,i) => body(w,V,a,Js[i])); M.forEach(o => shadow(V,o));
    if (V.e > .05) rush(w,V);
    for (const a of w.actors) trail(V,a);
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const o of M) for (const q of o.L = parts(V,o)) q.a = o.a;
    for (const q of M.flatMap(o => o.L).sort((x,y) => x.d-y.d)) { ctx.shadowColor = q.a.color; ctx.shadowBlur = 14; q.fn(); }
    ctx.restore(); blades(w,V); bits(w,V);
  }
  return {view, draw};
})();
