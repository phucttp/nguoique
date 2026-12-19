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
    const t = w.viewT ?? w.t, N = AutoCam.lens(w,t), B = N || (w.sc.flow.depth === false ? null : w.sc.flow.depth || BASE), c = [...(w.sc.flow.views || []),...AutoCam.best(w)].find(q => t > q.t0 && t < q.t1) || (B && {x:w.cam.fx, zoom:1, yaw:B.yaw});
    if (!c) return null;
    const e = c.t0 == null ? 0 : smooth(clamp01(Math.min((t-c.t0)/(c.in || .2),(c.t1-t)/(c.out || .25))));
    if (e < .002 && !B) return null;
    const m = AutoCam.on(w) ? AutoCam.mood(w) : {turn:0, push:0};
    // luôn đứng một phía của trục hai người: không bao giờ xoay quá 90 độ, Xanh và Đỏ không đổi bên vì máy
    const n = clamp(lerp((B?.yaw || 0)+m.turn,c.yaw ?? 1.5,e),-1.5,1.5), p = lerp((B?.pitch || 0)-.09*m.push,c.pitch ?? .35,e), deep = lerp(B ? .6 : 0,1,e), cn = Math.cos(n), sn = Math.sin(n), cp = Math.cos(p), sp = Math.sin(p);
    const g = w.sc.ground, cx = lerp(w.cam.fx,c.x,B ? e : 1), z = 1+((c.zoom || 1)-1)*e, mid = w.cam.fx, up = (c.up || 0)*e;
    // điểm thật (x, cao h, ngang z) → điểm trên tranh cùng hệ với máy ngang, kèm cỡ s và độ gần d
    const at = (x,h,s) => {
      const X = (x-cx)*cn+s*sn, D = (x-cx)*sn-s*cn, Y = h*cp-D*sp, d = D*cp+h*sp, k = z/Math.max(.25,1-deep*d/LENS);
      return {x:mid+X*k, y:g-up-Y*k, s:k, d};
    };
    // soft: góc xoay vừa phải giữ nguyên sàn và nét vẽ của góc nền, chỉ đổi phép chiếu, nên không lộ chỗ chuyển kiểu vẽ
    return {c, e:c.soft ? 0 : e, turn:n-(N ? (w.sc.flow.depth || BASE).yaw : B?.yaw || 0), base:!!B, yaw:n, at, g, cx, cn, sn, cp, sp, mid, up, lens:!!N};   // cp,sp: phép vẽ trên mặt sàn phải ép dẹt theo đúng pitch, không ghi số cứng
  }

  /* ---------- người ---------- */
  function body(w,V,a,J) {
    const P = {}, R = {}, dep = a.dep || 0, put = (k,p,z) => { R[k] = {x:p.x, h:V.g-p.y, z}; };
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
    if (dep) for (const k in R) R[k].z += dep;
    for (const k in R) P[k] = V.at(R[k].x,R[k].h,R[k].z);
    return {a, dep, R, P, staff, J, lead:m > .5 ? 260*m : 0};   // lead: côn xoay ngang được vẽ đè lên người bên dưới
  }
  // khúc chi thon dần theo xa gần: đầu gần máy to hơn
  function bone(A,B,wA,wB,col) {
    const n = Math.atan2(B.y-A.y,B.x-A.x), r = wA/2*A.s, q = wB/2*B.s; ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(A.x,A.y,r,n+Math.PI/2,n-Math.PI/2); ctx.arc(B.x,B.y,q,n-Math.PI/2,n+Math.PI/2); ctx.closePath(); ctx.fill();
  }
  /* Góc nghiêng nền: người vẫn do drawActor của bản 2D vẽ, ở đây chỉ chiếu khớp, vệt và bóng mờ qua phối cảnh.
     Nhờ vậy lưng cong, khớp bo mềm, chi kéo dài và dải vung giống hệt 2D. Chiều sâu từng khớp để nhỏ cho dáng không bị méo. */
  const THIN = {shoulderF:-12, shoulderB:12, elbowF:-20, elbowB:20, kneeF:-16, kneeB:16, footF:-24, footB:24};
  function flat(V,a,J) {
    const two = weaponGeom(a,J)?.D.twoHand, dep = a.dep || 0, on = (p,z = 0) => { const q = V.at(p.x,V.g-p.y,z+dep); return {x:q.x, y:q.y}; };
    const joints = K => {
      const o = {...K}; for (const k in K) if (K[k] && typeof K[k] === 'object' && 'x' in K[k] && !/^[wv]Dir/.test(k)) o[k] = on(K[k],/^hand/.test(k) ? (two ? 0 : k === 'handF' ? -18 : 18) : THIN[k] || 0);
      if (K.wDir) { const p = on({x:K.handF.x+K.wDir.x*100, y:K.handF.y+K.wDir.y*100},two ? 0 : -18), d = {x:p.x-o.handF.x, y:p.y-o.handF.y}, n = Math.hypot(d.x,d.y) || 1; o.wDir = {x:d.x/n, y:d.y/n}; }
      if (V.lens && K.wDir) {                                             // vũ khí có hướng thật trong không gian: ngắn lại khi chĩa vào ống kính
        const L = Math.hypot(K.wDir.x,K.wDir.y) || 1, q = two ? a._q || 0 : 0, c = Math.cos(q), d = {x:K.wDir.x/L*c, y:K.wDir.y/L*c, z:Math.sin(q)}, s = a._slip ?? -150, z0 = two ? -d.z*s/2 : -18;
        const set = (h,d,z0,h3,wk) => { const A = on(K[h],z0), T = on({x:K[h].x+d.x*100, y:K[h].y+d.y*100},z0+(d.z || 0)*100), m = Math.hypot(T.x-A.x,T.y-A.y) || 1; o[h] = A; o[h3] = {x:(T.x-A.x)/m, y:(T.y-A.y)/m}; o[wk] = m/100; };
        set('handF',d,z0,'wDir','wK');
        if (two && q) { const B = on({x:K.handF.x+d.x*s, y:K.handF.y+d.y*s},z0+d.z*s), f = a._free || 0; o.handB = {x:lerp(B.x,o.handB.x,f), y:lerp(B.y,o.handB.y,f)}; }
        if (K.vDir) set('handB',K.vDir,18,'vDir','vK');
      }
      else if (K.vDir) { const p = on({x:K.handB.x+K.vDir.x*100, y:K.handB.y+K.vDir.y*100},18), d = {x:p.x-o.handB.x, y:p.y-o.handB.y}, n = Math.hypot(d.x,d.y) || 1; o.vDir = {x:d.x/n, y:d.y/n}; }
      return o;
    };
    const each = (L,f) => ({value:(L || []).map(f)});
    return {J:joints(J), a:Object.create(a,{
      tail:{value:.75},
      wtr:each(a.wtr,q => ({tip:on(q.tip,q.tip.z), mid:on(q.mid,q.mid.z), g:q.g && on(q.g,q.g.z), lui:q.lui, dung:q.dung, toi:q.toi})), wtrB:each(a.wtrB,q => ({tip:on(q.tip,18), mid:on(q.mid,18), g:q.g && on(q.g,18)})), ghosts:each(a.ghosts,q => ({...q, J:joints(q.J)})),
      lhist:each(a.lhist,q => ({hF:on(q.hF), hB:on(q.hB), fF:on(q.fF), fB:on(q.fB)})), smear:each(a.smear,q => q.map(s => ({t:on(s.t), m:on(s.m)}))),
    })};
  }
  // cả chi vẽ một lượt, viền tối nằm dưới nên tay đè lên đùi hay thân vẫn tách nét
  function limb3(A,M,B,a,b,c,col) {
    const s = (A.s+M.s+B.s)/3; crispLimb(A,M,B,b*s+8,'rgba(6,10,20,.5)'); crispLimb(A,M,B,b*s,col);
  }
  // lưng là một đường cong như bản 2D, chiếu qua góc mới
  function back(V,o,t,col) {
    const {a,J,P} = o, c = a.spine || 0, dx = J.neck.x-J.pelvis.x, dy = J.neck.y-J.pelvis.y, f = Math.sign(a.fx) || 1;
    const m = V.at((J.pelvis.x+J.neck.x)/2+dy*f*c*.56,V.g-((J.pelvis.y+J.neck.y)/2-dx*f*c*.56),0);
    ctx.strokeStyle = col; ctx.lineWidth = 25*t*(P.pelvis.s+P.neck.s)/2; ctx.beginPath(); ctx.moveTo(P.pelvis.x,P.pelvis.y); ctx.quadraticCurveTo(m.x,m.y,P.neck.x,P.neck.y); ctx.stroke();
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
    const add = (d,fn) => L.push({d,fn}), D = a.da && Da.bang(a), mo = D && Da.moc(P);
    const khuc = (A,M,B,w,M0) => { ctx.shadowBlur = 0; Da.cum(ctx,[Da.chi(A,M,B,w*(A.s+M.s+B.s)/3)],M0,{...mo,quang:6}); };
    for (const q of ['F','B']) {
      // lúc còn gần góc ngang thì chi sau tối hơn, quay chính diện thì hai bên sáng như nhau
      const c = q === 'B' ? mix(a.rgb.map(v => v*.55),a.rgb,V.e) : col;
      add(far('hip'+q,'knee'+q,'foot'+q),() => { if (!D) return limb3(P['hip'+q],P['knee'+q],P['foot'+q],21*t,20*t,18*t,c); const m = q === 'B' && V.e < .5 ? D.sau : D.truoc, f = P['foot'+q]; khuc(P['hip'+q],P['knee'+q],f,20*t,m); Da.bangQuan(ctx,f,P['knee'+q],20*t*f.s,m,9*f.s,27*f.s); });
      add(far('shoulder'+q,'elbow'+q,'hand'+q)+14+(lead ? lead+30 : 0),() => { if (!D) return limb3(P['shoulder'+q],P['elbow'+q],P['hand'+q],19*t,18*t,17*t,c); const m = q === 'B' && V.e < .5 ? D.sau : D.truoc, h = P['hand'+q]; khuc(P['shoulder'+q],P['elbow'+q],h,18*t,m); Da.bangQuan(ctx,h,P['elbow'+q],18*t*h.s,m,12*h.s,32*h.s); });
    }
    if (D) add(far('pelvis','neck'),() => {
      const c = a.spine || 0, J = o.J, dx = J.neck.x-J.pelvis.x, dy = J.neck.y-J.pelvis.y, f = Math.sign(a.fx) || 1, s = (P.pelvis.s+P.neck.s)/2;
      const Q = V.at((J.pelvis.x+J.neck.x)/2+dy*f*c*.56,V.g-((J.pelvis.y+J.neck.y)/2-dx*f*c*.56),0); ctx.shadowBlur = 0;
      Da.cum(ctx,[Da.thang(P.shoulderF,P.shoulderB,19*t*s),Da.cong(P.pelvis,Q,P.neck,25*t*s),Da.thang(P.hipF,P.hipB,20*t*s),Da.thang(P.neck,P.head,15*t*s)],D.truoc,{...mo,quang:6}); Da.dai(ctx,{pelvis:P.pelvis,neck:Q},25*t*s,D.truoc); });
    else add(far('pelvis','neck'),() => { bone(P.shoulderF,P.shoulderB,19*t,19*t,col); back(V,o,t,col); bone(P.hipF,P.hipB,20*t,20*t,col); });
    if (D) add(P.head.d,() => { ctx.shadowBlur = 0; Da.cum(ctx,[Da.tron1(P.head,DIM.headR*(a.headK || 1)*P.head.s)],D.truoc,{...mo,quang:6}); face(V,o); });
    else add(P.head.d,() => { bone(P.neck,P.head,15*t,15*t,col); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(P.head.x,P.head.y,DIM.headR*(a.headK || 1)*P.head.s,0,TAU); ctx.fill(); ctx.shadowBlur = 0; face(V,o); });
    if (staff) {
      const D = staff.D, q = s => { const p = staff.on(s); return V.at(p.x,p.h,p.z); }, A = q(D.seg.from), B = q(D.seg.to);
      if (D.twoHand) for (let i = 0; i < 6; i++) { const s0 = lerp(D.seg.from,D.seg.to,i/6), s1 = lerp(D.seg.from,D.seg.to,(i+1)/6), M = q(s0), N = q(s1);
        add((M.d+N.d)/2+lead,() => { if (lead) bone(M,N,28,28,'rgba(6,10,20,.75)'); weaponArt(ctx,a.weapon,D,q,1,s0,s1); }); }
      else add((A.d+B.d)/2,() => weaponArt(ctx,a.weapon,D,q,Math.sign(a.fx) || 1));
    }
    if (staff && staff.D.twoHand && a._grip && (a._free || 0) < .5 && !lead) add(Math.max(P.handF.d,P.handB.d,P.neck.d,P.head.d)+40,() => gripFists(a,P.elbowF,P.handF,P.elbowB,P.handB,(P.handF.s+P.handB.s)/2,t));
    return L;
  }

  /* ---------- sàn ---------- */
  /* Sân đá cũ (DC-64): phiến lát so le, cạnh không đều, rìa sân có cỏ, rêu ở khe, lá trúc rụng, vệt trăng loang.
     Mọi thứ neo theo tọa độ sàn nên đứng yên khi máy trôi. Ngẫu nhiên lấy từ chỗ đứng, không lấy từ giờ. */
  const bam = (i,j,k = 0) => { const n = Math.sin(i*127.1+j*311.7+k*74.7)*43758.5; return n-Math.floor(n); };
  const loang = (x,s) => Math.sin(x*.0031+s*.0017)*.5+Math.sin(x*.0013-s*.0043+1.7)*.35+Math.sin(x*.0071+s*.0059+4.1)*.15;   // mảng đậm nhạt lớn, trùm qua nhiều phiến
  const RIA = 1310;                                                       // mép sân phía xa, sau đó là đất và cỏ
  function floor(w,V,feet = []) {
    const k = V.base ? 1 : clamp01(V.e/.18), far = -2600, g = ctx, C = 325, K = 222, near = 9; g.save(); g.globalAlpha = k;
    const y0 = V.at(V.cx+far*V.sn,0,-far*V.cn).y, gr = g.createLinearGradient(0,y0,0,y0+1500);
    gr.addColorStop(0,'#1d2a2a'); gr.addColorStop(.12,'#26312f'); gr.addColorStop(.4,'#2b3232'); gr.addColorStop(1,'#12181a');
    g.fillStyle = gr; g.fillRect(V.mid-3000,y0,6000,4000);
    const i0 = Math.round(V.cx/C), hang = j => j*K+(bam(j,9)-.5)*34, N = 11;
    const canh = (i,j) => (i+(j&1 ? .5 : 0)+(bam(i,j,3)-.5)*.34)*C;
    for (let j = Math.floor(RIA/K)-1; j >= -10; j--) {
      const s0 = hang(j), s1 = hang(j+1);
      for (let i = i0-N; i < i0+N; i++) {
        const x0 = canh(i,j), x1 = canh(i+1,j), q = [V.at(x0,0,s0),V.at(x1,0,s0),V.at(x1,0,s1),V.at(x0,0,s1)]; if (q.some(o => o.s > near || o.y < y0)) continue;
        const X = q.map(o => o.x); if (Math.max(...X) < V.mid-1500 || Math.min(...X) > V.mid+1500) continue;
        const cs = (s0+s1)/2, cx = (x0+x1)/2, sc = (q[0].s+q[2].s)/2, v = loang(cx,cs)*9+(bam(i,j)-.5)*11, am = bam(i,j,5) > .72 ? 4 : 0, mo = clamp01((RIA+120-cs)/520);
        g.beginPath(); q.forEach((o,m) => m ? g.lineTo(o.x,o.y) : g.moveTo(o.x,o.y)); g.closePath();
        g.fillStyle = `rgba(${Math.round(58+v)},${Math.round(65+v+am)},${Math.round(67+v)},${.35+.5*mo})`; g.fill();
        // khe: rộng hẹp theo xa gần và theo từng phiến, quanh chân trụ thì nhạt bớt cho rõ bàn chân
        const c = V.at(cx,0,cs), gan = feet.reduce((m,f) => Math.max(m,f.n*clamp01(1.5-Math.hypot(c.x-f.x,(c.y-f.y)*2)/260)),0);
        g.lineWidth = Math.min(7,(1.5+2.1*bam(i,j,7))*sc); g.strokeStyle = `rgba(13,19,19,${(.2+.2*mo)*(1-.35*gan)})`; g.stroke();
        if (sc < .72) continue;
        if (w.sc.flow.trong) continue;
        g.lineWidth = 1.5*sc; g.strokeStyle = 'rgba(176,192,188,.1)'; g.beginPath(); g.moveTo(q[3].x,q[3].y+3*sc); g.lineTo(q[2].x,q[2].y+3*sc); g.stroke();   // gờ xa bắt trăng
        const r = bam(i,j,11);
        if (r > .86) { const a = V.at(lerp(x0,x1,.15+.3*bam(i,j,12)),0,s0), b = V.at(lerp(x0,x1,.5),0,cs+(bam(i,j,13)-.5)*60), d = V.at(lerp(x0,x1,.55+.35*bam(i,j,14)),0,s1); g.lineWidth = 1.8*sc; g.strokeStyle = 'rgba(12,17,18,.36)'; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.lineTo(d.x,d.y); g.stroke(); }   // phiến nứt sẵn
        else if (r < .2) for (let m = 0; m < 3; m++) { const o = V.at(x0+(bam(i,j,20+m)-.1)*90,0,s0+(bam(i,j,30+m)-.5)*12), R = (7+10*bam(i,j,40+m))*o.s; g.fillStyle = 'rgba(62,84,52,.28)'; g.beginPath(); g.ellipse(o.x,o.y,R*2.1,R*.32,0,0,TAU); g.fill(); }   // rêu bám góc
        g.fillStyle = 'rgba(10,15,16,.28)'; for (let m = 0; m < 3; m++) { const o = V.at(lerp(x0,x1,bam(i,j,50+m)),0,lerp(s0,s1,bam(i,j,60+m))); g.fillRect(o.x,o.y,(3+5*bam(i,j,70+m))*o.s,2*o.s); }   // rỗ đá
      }
    }
    // trăng lọt qua tán trúc: vài vũng sáng dẹt, rất nhạt
    for (let i = Math.floor((V.cx-1500)/620); i <= Math.ceil((V.cx+1500)/620); i++) { const o = V.at((i+bam(i,1,80)*.6)*620,0,-260+760*bam(i,2,81)), R = (190+190*bam(i,3,82))*o.s; if (o.y < y0) continue; g.save(); g.translate(o.x,o.y); g.scale(R,R*.2); const m = g.createRadialGradient(0,0,0,0,0,1); m.addColorStop(0,'rgba(168,196,186,.08)'); m.addColorStop(1,'rgba(168,196,186,0)'); g.fillStyle = m; g.beginPath(); g.arc(0,0,1,0,TAU); g.fill(); g.restore(); }
    // cỏ ở rìa sân
    g.lineCap = 'round'; g.strokeStyle = 'rgba(19,32,26,.95)'; g.lineWidth = 3; g.beginPath();
    for (let i = Math.floor((V.cx-2600)/46); i < (V.cx+2600)/46; i++) { const x = i*46+bam(i,4)*30, s = RIA+(bam(i,5)-.6)*130; for (let m = 0; m < 3; m++) { const a = V.at(x+m*9,0,s), b = V.at(x+m*9+(bam(i,m,6)-.5)*26,12+34*bam(i,m,8),s); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); } } g.stroke();
    // lá trúc rụng
    if (!w.sc.flow.trong) for (let i = Math.floor((V.cx-1500)/210); i <= (V.cx+1500)/210; i++) for (let j = -4; j < 6; j++) {
      if (bam(i,j,90) < .45) continue; const x = (i+bam(i,j,91))*210, s = (j+bam(i,j,92))*210, n = bam(i,j,93)*TAU, L = 19+17*bam(i,j,94), o = V.at(x,0,s); if (o.s > near || o.s < .6) continue;
      const a = V.at(x+Math.cos(n)*L,0,s+Math.sin(n)*L), b = V.at(x-Math.cos(n)*L,0,s-Math.sin(n)*L), e = 4.6*o.s; g.fillStyle = bam(i,j,95) > .5 ? 'rgba(112,116,66,.62)' : 'rgba(74,92,58,.62)'; g.beginPath(); g.moveTo(a.x,a.y); g.quadraticCurveTo(o.x,o.y-e,b.x,b.y); g.quadraticCurveTo(o.x,o.y+e,a.x,a.y); g.fill();
    }
    if (w.sc.flow.trong) { g.restore(); return; }
    const haze = g.createLinearGradient(0,y0-90,0,y0+400); haze.addColorStop(0,'rgba(120,160,160,0)'); haze.addColorStop(.24,'rgba(88,122,122,.6)'); haze.addColorStop(1,'rgba(60,85,86,0)');
    g.fillStyle = haze; g.fillRect(V.mid-3000,y0-90,6000,490); g.restore();
  }
  function shadow(V,o) {
    // càng sát đất bóng càng gọn và đậm, càng lên cao càng nhạt. Độ cao lấy ở điểm thấp nhất của người.
    const R = o.R, low = Math.max(0,Math.min(R.footF.h,R.footB.h,R.pelvis.h,R.head.h,R.handB.h)), air = clamp01(low/420), q = lerp(R.pelvis.x,(R.footF.x+R.footB.x)/2,.35), p = V.at(q,0,o.dep || 0), r = lerp(105,52,air)*p.s, flat = .17+.3*V.e;
    ctx.save();
    const blob = (x,y,rx,ry,k) => { const g = ctx.createRadialGradient(0,0,0,0,0,1); g.addColorStop(0,`rgba(0,0,0,${k})`); g.addColorStop(.55,`rgba(0,0,0,${k*.7})`); g.addColorStop(1,'rgba(0,0,0,0)'); ctx.save(); ctx.translate(x,y); ctx.scale(rx,ry); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,1,0,TAU); ctx.fill(); ctx.restore(); };
    // sàn tối sẵn: lót một vũng sáng nhạt quanh bóng thì lúc bay cao mới thấy bóng ở đâu
    if (air > .05) { const R0 = r*2.1, g = ctx.createRadialGradient(0,0,0,0,0,1), k = .3*Math.min(1,air*2.5); g.addColorStop(0,`rgba(150,178,186,${k})`); g.addColorStop(1,'rgba(150,178,186,0)'); ctx.save(); ctx.translate(p.x,p.y+4); ctx.scale(R0,R0*flat*1.2); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0,0,1,0,TAU); ctx.fill(); ctx.restore(); }
    blob(p.x,p.y+4,r*1.25,r*1.25*flat,lerp(.72,.6,air));
    // bóng tiếp xúc nằm đúng dưới bàn chân đang vẽ: góc nền dùng độ lệch THIN, góc cận dùng SIDE
    for (const k of ['footF','footB']) { const f = R[k], n = clamp01(1-f.h/70); if (!n) continue; const b = V.at(f.x,0,lerp(THIN[k]+(o.dep || 0),f.z,clamp01(V.e/.12))); blob(b.x,b.y+3,lerp(58,36,n)*b.s,lerp(58,36,n)*(.24+.2*V.e)*b.s,.85*n*n); }
    ctx.restore();
  }
  // Vết nứt nằm trên mặt sàn: tỏa ra mọi phía quanh chỗ nện, không chỉ dọc một đường.
  function crack(V,p) {
    const k = p.life/p.max, x0 = p.segs[0][0], g = p.segs[0][1], open = clamp01((1-k)*14);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (const m of [-1,1]) for (const s of p.segs) { const a = V.at(x0+(s[0]-x0)*1.5*open,0,m*(s[1]-g)*3.4*open), b = V.at(x0+(s[2]-x0)*1.5*open,0,m*(s[3]-g)*3.4*open); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); }
    if (p.da) { ctx.globalAlpha = Math.min(1,k*2)*.55; ctx.strokeStyle = '#8a929c'; ctx.lineWidth = (5+4*k)*(1-.45*V.e); ctx.stroke(); ctx.globalAlpha = Math.min(1,k*2)*.9; ctx.strokeStyle = '#0b0d11'; ctx.lineWidth = 3.5; ctx.stroke(); ctx.restore(); return; }   // nứt đá: mép sáng nhạt, khe sẫm
    ctx.globalAlpha = Math.min(1,k*2); ctx.strokeStyle = p.color || '#ffc94d'; ctx.lineWidth = (9+12*k)*(1-.45*V.e); ctx.stroke(); ctx.strokeStyle = '#05060c'; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  }
  function bits(w,V) {
    const L = [];
    for (const p of w.particles) {
      if (Canh.la(w) && (p.type === 'thuong' || p.type === 'dust' || p.type === 'debris' && !p.mau)) continue;   // mặt đất do dat.js lo
      if (w.sc.flow.trong && (p.type === 'dust' || p.type === 'thuong')) continue;   // bụi đã vẽ sau lưng người; vết bầm tím nhìn như vết bẩn
      if (p.type === 'crack' || V.e > .4 && (p.type === 'ring' || p.type === 'flash' || p.type === 'spark' && L.length%2)) { if (p.type === 'spark') L.push({...p, life:0, w:0}); continue; }   // góc cận: bớt lóe để thấy hai tay chống côn
      const n = V.lens && /ring|shock|flash|lom|nen/.test(p.type) || p.type === 'chemcong' || p.ro ? 0 :   // vệt chém, tia máu: đúng độ sâu điểm chạm, không lệch ngẫu nhiên (DC-36)
        Math.sin(p.max*913.7+(p.r || p.w || 1)*57.3+(p.color ? p.color.length : 0)), z = (p.dep || 0)+n*130*Math.min(1,(1-p.life/p.max)*4+.15), q = V.at(p.x,V.g-p.y,z), v = Math.hypot(p.vx || 0,p.vy || 0)*n;
      const o = {...p, x:q.x, y:q.y, vx:(p.vx || 0)*V.cn+v*V.sn}; if (p.r > 0) o.r = p.r*Math.min(1.6,q.s)*(p.type === 'ring' ? .8 : 1); L.push(o);
    }
    drawParticles(Object.create(w,{particles:{value:L}}));
  }
  // phi đao bay: cùng độ sâu với bàn tay ném, hướng lưỡi lấy lại theo hình đã chiếu
  function blades(w,V) {
    if (!w.flowBlades) return;
    const L = w.flowBlades.map(b => { const z = SIDE.hand+(b.z || 0), on = (x,y) => V.at(x,V.g-y,z), p = on(b.x,b.y), q = on(b.x+Math.cos(b.ang)*30,b.y+Math.sin(b.ang)*30); return {...b, x:p.x, y:p.y, ang:Math.atan2(q.y-p.y,q.x-p.x), hist:b.hist.map(h => on(h.x,h.y))}; });
    drawThrown(Object.create(w,{flowBlades:{value:L}}));
  }
  // đao đã rời tay: vẽ theo đúng phép chiếu, nằm dưới lớp người
  function lost(w,V) {
    for (const b of w.flowLost) if (b.on) { ctx.save(); weaponArt(ctx,b.a.weapon,b.D,s => { const q = V.at(b.x+Math.cos(b.ang)*(s-50),V.g-b.y-Math.sin(b.ang)*(s-50),b.dep); return {x:q.x, y:q.y, s:q.s}; }); ctx.restore(); }
  }
  // vệt tốc độ hút về điểm giáng xuống
  function rush(w,V) {
    const m = V.at(V.cx,120,0), R = mulberry32((w.step>>1)*7+3); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
    for (let i = 0; i < 34; i++) { const n = R()*TAU, a = 520+R()*260, b = a+200+R()*520; ctx.strokeStyle = `rgba(255,236,190,${.22*V.e*R()})`; ctx.lineWidth = 3+R()*9; ctx.beginPath(); ctx.moveTo(m.x+Math.cos(n)*a,m.y-160+Math.sin(n)*a); ctx.lineTo(m.x+Math.cos(n)*b,m.y-160+Math.sin(n)*b); ctx.stroke(); }
    ctx.restore();
  }
  // vệt vũ khí: dải lưỡi liềm như góc ngang, chiếu qua góc mới
  function trail(V,a) {                            // vệt vũ khí: cung mượt quanh tay cầm, chiếu qua góc mới
    const on = p => p && V.at(p.x,V.g-p.y,-18), L = (a.wtr || []).map(q => ({t:on(q.tip), m:on(q.mid), g:on(q.g), lui:q.lui, toi:q.toi})), n = L.length, lui = a.wtr?.[n-1]?.lui; if (n < 3) return;
    const v = a.wtr[n-1].dung ? 0 : Math.hypot(L[n-1].t.x-L[n-2].t.x,L[n-1].t.y-L[n-2].t.y), k0 = WEAPON_DEFS[a.weapon]?.twoHand && lui ? 0 : Math.max(clamp01((v-10)/22), WEAPON_DEFS[a.weapon]?.twoHand ? (VET_K['o'+a.id] || 0)*.9 : 0), k = k0*(V.c.cross === a.id ? 1-V.e : 1); VET_K['o'+a.id] = k0;      // côn: vệt phai dần, như weapons.js
    if (a._gon) { const g = a._gon; arcTrail(ctx,L,g.col,k*g.k,g.edge,g.wide,g.fill); return; }
    arcTrail(ctx,L,a.color,k,a.weapon === 'staff' ? '#fff4d0' : '#ffffff',a.weapon === 'staff' ? 2.6 : 1,a.weapon === 'staff' ? .5 : ARC.fill);
  }
  /* vẽ thay cho cả nhóm người, vệt và hạt khi đang ở góc mới; gọi sau applyCam */
  function draw(w,V,Js) {
    Da.den(w,V); w.actors.forEach(a => { a.noiVai = w.sc.flow.noiVai ?? Canh.la(w); });      // phim cũ không ghi thì giữ nguyên hình
    const M = w.actors.map((a,i) => body(w,V,a,Js[i]));
    if (Canh.la(w)) Canh.ve(w,V,w.actors.map((a,i) => flat(V,a,Js[i])));
    else floor(w,V,M.flatMap(o => ['footF','footB'].map(k => ({...V.at(o.R[k].x,0,o.dep || 0), n:clamp01(1-o.R[k].h/70)}))));
    for (const p of w.particles) if (p.type === 'crack' && !Canh.la(w)) crack(V,p);
    Dat.ve(w,V,0);
    Da.nen(w,V); Net.hat(w); Da.hat(w,V); ctx.save(); if (Canh.la(w)) ctx.globalAlpha = .5; M.forEach(o => shadow(V,o)); ctx.restore(); Dat.ve(w,V,1);
    if (w.sc.flow.sect) sectUnder(w,V);
    if (w.sc.flow.phep) Phep.draw(w,V,true);
    if (V.e > .05) rush(w,V);
    Da.bui(w,V);
    const side = V.base && V.e < .12, F = w.actors.map((a,i) => flat(V,a,Js[i]));
    ctx.save(); ctx.globalAlpha = 1-V.e;
    F.forEach(o => drawGhosts(o.a)); F.forEach(o => drawSpeedLines(o.a,o.J)); ctx.restore();
    if (V.e < .5) { if (!gonFx(w)) F.forEach(o => { if (Math.abs(Math.sin((o.a.pose?.rot || 0)/2)) < .15) drawLimbTrails(o.a); });   /* đang lộn nhào thì thôi, vệt tay chân đan thành lưới */ drawSmears(Object.create(w,{actors:{value:F.map(o => o.a)}, tail:{value:.75}})); }
    if (V.lens) F.sort((p,q) => (q.a.dep || 0)-(p.a.dep || 0));     // ai ở hậu cảnh thì vẽ trước
    if (w._am && amDraw(w,V,F)) return;
    const DM = danhMuc(w), mo = id => Math.min(1-(w.byId[id]?._an || 0),DM.q && DM.q.by !== id ? 1-.55*DM.e : 1);   // đang vận kình thì đối thủ mờ đi; `_an`: người đang biến mất
    if (w.flowLost && DM.e < .5) lost(w,V);
    if (side) { F.forEach(o => { const rung = w.freeze > 0 && w._nan === o.a.id ? (w.freeze%2 ? 3 : -3) : 0; ctx.save(); const al = mo(o.a.id); if (al < .04) { ctx.restore(); return; } if (al < .98) ctx.filter = `opacity(${al})`; ctx.translate(rung,0); drawActor(o.a,o.J); ctx.restore(); }); blades(w,V); Dat.ve(w,V,2); bits(w,V); if (w.sc.flow.phep) Phep.draw(w,V,false); if (AutoCam.on(w)) AutoCam.front(w,V); return; }
    for (const a of w.actors) trail(V,a);
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round';
    for (const o of M) for (const q of o.L = parts(V,o)) q.a = o.a;
    for (const q of M.flatMap(o => o.L).sort((x,y) => x.d-y.d)) { ctx.shadowColor = q.a.color; ctx.shadowBlur = 14; q.fn(); }
    ctx.restore(); blades(w,V); Dat.ve(w,V,2); bits(w,V); if (w.sc.flow.phep) Phep.draw(w,V,false);
  }
  return {view, draw};
})();
