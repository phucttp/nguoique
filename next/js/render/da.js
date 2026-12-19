/* DA NHÂN VẬT: khối có sáng tối, viền trăng, màu phụ. Chỉ chạy khi nhân vật trong kịch bản có khóa `da`, phim cũ giữ nguyên hình.
   actors:[{id:'a', color:'#459dff', da:'lam'}]                 bộ màu có sẵn, xem BO
   da:{chinh:'#2f86ff', doi:'#12c6c0', phu:'#ffd257'}           tự pha: chinh = màu người, doi = màu chân (loang từ đầu xuống), phu = đai lưng, băng tay, băng chân
   Bỏ `phu` thì trơn một màu. `bo` lấy bộ có sẵn rồi đè từng khóa: {bo:'lam', phu:null}. `sang` / `toi` / `vien` / `net` tự tính từ màu chính, ghi tay cũng được. */
const Da = (() => {
  const BO = {
    lam:  {ten:'Lam',  chinh:'#2f8bff', phu:'#ffd166'},  do:   {ten:'Đỏ',   chinh:'#ff3355', phu:'#ffe0b0'},
    cam:  {ten:'Cam',  chinh:'#ff8a1f', phu:'#4a2a7a'},  vang: {ten:'Vàng', chinh:'#ffc62b', phu:'#b3261e'},
    luc:  {ten:'Lục',  chinh:'#37c45a', phu:'#f4e6b0'},  ngoc: {ten:'Ngọc', chinh:'#17c7b8', phu:'#ff7a59'},
    tim:  {ten:'Tím',  chinh:'#9257ff', phu:'#7dffda'},  hong: {ten:'Hồng', chinh:'#ff62b0', phu:'#fff0f6'},
    bach: {ten:'Bạch', chinh:'#dfe7f2', phu:'#3f6fd8'},  hac:  {ten:'Hắc',  chinh:'#39415a', phu:'#ff3b3b', vien:'#b9ccff'},
    hoa:  {ten:'Hỏa',  chinh:'#ff3d2e', doi:'#ffb02e', phu:'#3a1020'},  bang: {ten:'Băng', chinh:'#eaf7ff', doi:'#2f9bff', phu:'#123a7a'},
  };
  const DEM = [14,24,48], TRANG = [255,250,232];                          // màu tối ngả về đêm, màu sáng ngả về trăng
  const tron = (a,b,k) => a.map((v,i) => v+(b[i]-v)*k), css = c => rgba(c.map(v => clamp(Math.round(v),0,255)),1), HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
  const gat = c => { const m = (c[0]+c[1]+c[2])/3; return c.map(v => m+(v-m)*1.18); };                              // tối đi thì đậm màu thêm, không thành xám
  function doc(q,color) {                                                   // gọi lúc đọc kịch bản: ra một bộ đủ khóa, sai thì báo
    if (q == null || q === false) return null;
    const o = typeof q === 'string' ? {bo:q} : q === true ? {} : {...q}; if (o.bo && !BO[o.bo]) throw new Error(`da "${o.bo}" không có. Chọn: ${Object.keys(BO).join(', ')}`);
    const r = {chinh:color, ...(BO[o.bo] || {}), ...o}; for (const k of ['chinh','doi','phu','sang','toi','vien','net']) if (r[k] != null && !HEX.test(r[k])) throw new Error(`da.${k} phải là mã màu #rrggbb`);
    return r;
  }
  function tong(hex,q,sau) {                                                // một màu -> bốn tông
    let c = hexToRgb(hex); if (sau) c = gat(tron(c,DEM,.3));
    const b = (c[0]*.3+c[1]*.59+c[2]*.11)/255;
    return {g:css(c), s:css(q.sang && !sau ? hexToRgb(q.sang) : tron(c,TRANG,sau ? .08 : b < .35 ? .12 : .2)), t:css(q.toi && !sau ? hexToRgb(q.toi) : gat(tron(c,DEM,.4)))};
  }
  function bang(a) {
    if (a._dm) return a._dm; const q = a.da, v = hexToRgb(q.vien || '#f3f7ff'), M = sau => ({c:tong(q.chinh,q,sau), d:q.doi ? tong(q.doi,{},sau) : null, p:q.phu ? tong(q.phu,{},sau) : null, v:css(tron(hexToRgb(q.chinh),v,sau ? .35 : .78)), n:q.net || '#0a1122', q:rgba(hexToRgb(q.chinh),sau ? .5 : .85)});
    return a._dm = {truoc:M(false), sau:M(true)};
  }
  /* một khúc: {w, di(g,dx,dy)}; dx,dy dời cả khúc để tạo mảng sáng tối */
  const chi = (A,M,B,w,gay = true) => ({w, di(g,x,y) {
    g.beginPath(); g.moveTo(A.x+x,A.y+y);
    if (!gay) { g.quadraticCurveTo(2*M.x-(A.x+B.x)/2+x,2*M.y-(A.y+B.y)/2+y,B.x+x,B.y+y); return; }
    const ax = A.x-M.x, ay = A.y-M.y, bx = B.x-M.x, by = B.y-M.y, la = Math.hypot(ax,ay), lb = Math.hypot(bx,by), f = Math.acos(clamp((ax*bx+ay*by)/(la*lb || 1),-1,1));
    g.arcTo(M.x+x,M.y+y,B.x+x,B.y+y,Math.min(la,lb)*.42*Math.min(1,Math.tan(f/2))); g.lineTo(B.x+x,B.y+y); } });
  const cong = (A,Q,B,w) => ({w, di(g,x,y) { g.beginPath(); g.moveTo(A.x+x,A.y+y); g.quadraticCurveTo(Q.x+x,Q.y+y,B.x+x,B.y+y); }});
  const thang = (A,B,w) => ({w, di(g,x,y) { g.beginPath(); g.moveTo(A.x+x,A.y+y); g.lineTo(B.x+x+.01,B.y+y); }});
  const tron1 = (P,r) => ({w:r*2, dau:P, r, di(g,x,y) { g.beginPath(); g.moveTo(P.x+x,P.y+y); g.lineTo(P.x+x+.01,P.y+y); }});
  let L = {x:.5,y:-.866};                                                   // hướng nguồn sáng trên màn hình, flow.den = góc độ, 0 là bên phải, 90 là trên đầu
  let CW = null, CV = null;                                                // thế giới và phép chiếu của khung đang vẽ, để lấy chỗ sàn và chỗ đòn vừa chạm
  const den = (w,V) => { CW = w; CV = V; const n = (w?.sc?.flow?.den ?? 60)*Math.PI/180; L = {x:Math.cos(n), y:-Math.sin(n)}; };
  /* vẽ một cụm: các khúc trong cụm dính liền thành một khối, không thấy vết nối */
  function cum(g,K,M,o = {}) {
    const loang = k => M.d && o.y0 != null ? (() => { const G = g.createLinearGradient(0,o.y0,0,o.y1); G.addColorStop(.28,M.c[k]); G.addColorStop(.92,M.d[k]); return G; })() : M.c[k];
    const net = (mau,f) => { g.strokeStyle = mau; for (const q of K) { const [w,d] = f(q); if (w <= 0) continue; g.lineWidth = w; q.di(g,L.x*d,L.y*d); g.stroke(); } };
    g.lineCap = g.lineJoin = 'round';
    if (o.quang) { g.shadowColor = M.q; g.shadowBlur = o.quang; } net(M.n,q => [q.w+4,0]); g.shadowBlur = 0;
    net(M.v,q => [q.w,0]);                                                  // viền trăng: chỉ lộ ra ở mép phía nguồn sáng
    net(loang('t'),q => [q.w-2.2,-1.5]);
    net(loang('g'),q => [q.w*(q.dau ? .8 : .72),q.w*(q.dau ? .1 : .14)-2.5]);   // mảng sáng gọn kiểu hoạt hình, không sọc bóng
    net(loang('s'),q => q.dau ? [q.w*.34,q.w*.22] : [0,0]);
  }
  // vòng màu phụ quấn quanh chi: từ k0 tới k1 tính từ ngọn (B) ngược về khớp giữa (A)
  function bangQuan(g,B,A,w,M,k0,k1) {
    if (!M.p) return; const n = Math.hypot(A.x-B.x,A.y-B.y); if (n < 12) return; const at = k => ({x:B.x+(A.x-B.x)/n*Math.min(k,n), y:B.y+(A.y-B.y)/n*Math.min(k,n)}), P = at(k0), Q = at(k1);
    g.lineCap = 'butt'; const v = (c,wd,d) => { g.strokeStyle = c; g.lineWidth = wd; g.beginPath(); g.moveTo(P.x+L.x*d,P.y+L.y*d); g.lineTo(Q.x+L.x*d,Q.y+L.y*d); g.stroke(); };
    v(M.p.t,w+3,0); const ux = (A.x-B.x)/n, uy = (A.y-B.y)/n, s = Math.sign(L.x*-uy+L.y*ux) || 1, px = -uy*s, py = ux*s, keep = L; L = {x:px,y:py}; v(M.p.g,w*.72,w*.14); L = keep; g.lineCap = 'round';
  }
  const dai = (g,J,w,M) => { if (!M.p) return; const x = J.neck.x-J.pelvis.x, y = J.neck.y-J.pelvis.y, n = Math.hypot(x,y) || 1; bangQuan(g,{x:J.pelvis.x+x/n*8, y:J.pelvis.y+y/n*8},J.neck,w,M,0,11); };
  const moc = J => { const Y = [J.head.y,J.footF.y,J.footB.y,J.pelvis.y]; return {y0:Math.min(...Y), y1:Math.max(...Y)}; };
  /* góc ngang: thay phần thân người của drawActor. `vu` = các hàm vẽ vũ khí, gọi đúng chỗ cũ */
  function nguoi(g,a,J,vu) {
    const D = bang(a), t = a.thick || 1, gay = !!a.crisp, o = moc(J), SB = J.shoulderB || J.shoulder, SF = J.shoulderF || J.shoulder, q = 18+26*(a.pose.aura || 0);
    const N = {x:J.neck.x+(J.pelvis.x-J.neck.x)*.06, y:J.neck.y+(J.pelvis.y-J.neck.y)*.06}, vai = S => thang(N,S,17*t);   // cầu vai: lúc xoay người vai tách xa cổ, không nối thì tay như rời ra
    const chan = (k,w,M) => bangQuan(g,J['foot'+k],J['knee'+k],w*t,M,9,27), tay = (k,w,M) => bangQuan(g,J['hand'+k],J['elbow'+k],w*t,M,12,32);
    vu.sau1(); if (!a._chanTruoc) { cum(g,[chi(J.pelvis,J.kneeB,J.footB,20*t,gay)],D.sau,{...o,quang:q*.6}); chan('B',20,D.sau); }
    vu.sau2(); cum(g,[vai(SB),chi(SB,J.elbowB,J.handB,18*t,gay)],D.sau,{...o,quang:q*.6}); tay('B',18,D.sau);
    const c = a.spine || 0, dx = J.neck.x-J.pelvis.x, dy = J.neck.y-J.pelvis.y, f = Math.sign(a.fx) || 1, k = a.softSpine ? .56 : .28*2, Q = {x:(J.pelvis.x+J.neck.x)/2+dy*f*c*k, y:(J.pelvis.y+J.neck.y)/2-dx*f*c*k};
    const K = [vai(SF),cong(J.pelvis,Q,J.neck,24*t),thang(J.neck,J.head,(a.softSpine ? 15 : 23)*t),chi(J.pelvis,J.kneeF,J.footF,21*t,gay)]; if (a._chanTruoc) K.push(chi(J.pelvis,J.kneeB,J.footB,22*t,gay));
    cum(g,[...K,tron1(J.head,DIM.headR*(a.headK || 1))],D.truoc,{...o,quang:q}); chan('F',21,D.truoc); if (a._chanTruoc) chan('B',22,D.truoc); dai(g,{pelvis:J.pelvis,neck:Q},24*t,D.truoc);
    vu.truoc(); cum(g,[chi(SF,J.elbowF,J.handF,19*t,gay)],D.truoc,{...o,quang:0}); tay('F',19,D.truoc);
  }
  /* KIỂU TRƠN: không nét viền, không đai. Vẽ cả cụm thành một bóng liền rồi mới chiếu sáng lên bóng đó, nên chi không bị chia khúc.
     gon = màu đặc, tối dần xuống chân, mép trăng mảnh | bong = bóng người tối, mép sáng màu phái | sang = lõi sáng, mép đậm, quầng mềm */
  let T, R; const moi = c => { c = c || document.createElement('canvas'); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } const g = c.getContext('2d'); g.setTransform(1,0,0,1,0,0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0,0,W,H); return c; };
  function mep(dx,dy,mau,mo) {                                              // phần bóng lộ ra khi dời bóng đi (dx,dy): đúng cái mép quay về phía ngược lại
    R = moi(R); const r = R.getContext('2d'); r.drawImage(T,0,0); r.globalCompositeOperation = 'source-in'; r.fillStyle = mau; r.fillRect(0,0,W,H);
    r.globalCompositeOperation = 'destination-out'; if (mo) r.filter = `blur(${mo}px)`; r.drawImage(T,dx,dy); r.filter = 'none';
  }
  /* kiểu `that`: môi trường tác động lên người */
  let VAI = null, LA = null;
  function chat() {                                                         // chất vải: hạt mịn, lặp 256 px
    if (VAI) return; const R = mulberry32(31), k = () => { const c = document.createElement('canvas'); c.width = c.height = 256; return c; };
    const v = k(), g = v.getContext('2d'); for (let i = 0; i < 2600; i++) { const x = R()*256, y = R()*256, n = R() < .5; g.strokeStyle = n ? 'rgba(255,255,255,.5)' : 'rgba(0,0,12,.6)'; g.lineWidth = .9; g.beginPath(); g.moveTo(x,y); g.lineTo(x+(R()-.5)*5,y+2+R()*6); g.stroke(); } VAI = v;
    const l = document.createElement('canvas'); l.width = l.height = 512; const q = l.getContext('2d'); q.filter = 'blur(3px)'; q.fillStyle = 'rgba(4,14,26,1)';   // bóng lá trúc: từng chùm lá dài
    for (let i = 0; i < 11; i++) { const x = 40+R()*432, y = 40+R()*432, h = R()*TAU; for (let m = 0; m < 4; m++) { q.save(); q.translate(x,y); q.rotate(h+(m-1.5)*.42); q.beginPath(); q.moveTo(0,0); q.quadraticCurveTo(34,-9,74+R()*26,0); q.quadraticCurveTo(34,9,0,0); q.fill(); q.restore(); } } LA = l;
  }
  function loe() {                                                          // đòn vừa chạm: chỗ, màu, độ sáng
    if (!CW || !CV) return []; const L = [];
    for (const c of CW.sc.flow.contacts || []) { const n = CW.t-c.t; if (n < -.01 || n > .24) continue; const b = CW.byId[c.by], p = b?.J?.[c.part]; if (!p) continue; const q = CV.at(p.x,CV.g-p.y,0), manh = c.nang || c.power === 'heavy' ? 1 : .55; L.push({x:q.x, y:q.y, s:q.s || 1, k:manh*(1-clamp01(n/.24))**1.4, r:manh > .9 ? 330 : 210}); }
    return L;
  }
  /* flow.trong: hình trong và rõ sau khi YouTube nén lại. Gọi sau khi vẽ sàn, trước bóng và người:
     cả nền tối xuống, ngả chàm, phần rừng mờ nhẹ (đỡ chi tiết vụn) để người là thứ sáng và nét nhất khung. */
  let N0; function nen(w,V) {
    if (!w.sc.flow.trong) return; const g = ctx, cv0 = g.canvas, m = g.getTransform(), p = V.at(V.cx,0,1200), y = clamp(m.b*p.x+m.d*p.y+m.f,0,H);   // đường chân rừng trên màn hình
    N0 ||= document.createElement('canvas'); N0.width = cv0.width; N0.height = cv0.height; N0.getContext('2d').drawImage(cv0,0,0); g.save(); g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.filter = 'brightness(1.12) contrast(1.16) saturate(.8)'; g.drawImage(N0,0,0,W,H);
    g.save(); g.beginPath(); g.rect(0,0,W,y); g.clip(); g.filter = 'blur(3px) brightness(1.04) contrast(1.2) saturate(.9)'; g.drawImage(N0,0,0,W,H); g.restore(); g.filter = 'none';
    g.globalCompositeOperation = 'multiply'; const G = g.createLinearGradient(0,0,0,H); G.addColorStop(0,'#8296d8'); G.addColorStop(.5,'#a3b4ea'); G.addColorStop(1,'#7f8fc4'); g.fillStyle = G; g.fillRect(0,0,W,H);
    g.save(); g.beginPath(); g.rect(0,0,W,y); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = .62; g.filter = 'brightness(.86) contrast(3.4) blur(1px)'; g.drawImage(N0,0,0,W,H); g.restore(); g.filter = 'none';   // chỉ phần sáng sẵn (trăng, đèn nhà) giữ được ánh
    g.globalCompositeOperation = 'source-over'; g.restore();
    for (const a of w.actors) if (a.da) {                                  // màu người hắt xuống đá
      const c = V.at(a.J.pelvis.x,0,0), k = clamp01(1-(a.ground-Math.max(a.J.footF.y,a.J.footB.y))/300)*.3, Q = g.createRadialGradient(0,0,0,0,0,1), v = hexToRgb(a.da.chinh); if (k <= 0) continue;
      Q.addColorStop(0,rgba(v,k)); Q.addColorStop(1,rgba(v,0)); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(c.x,c.y+16); g.scale(215,44); g.fillStyle = Q; g.beginPath(); g.arc(0,0,1,0,TAU); g.fill(); g.restore(); }
  }
  function bui(w,V) {                                                       // bụi chân: mảng dẹt gọn mép, nằm sau người, không che bàn chân
    if (!w.sc.flow.trong) return; ctx.save(); ctx.fillStyle = '#7d90b4';
    for (const p of w.particles) if (p.type === 'dust') { const k = p.life/p.max, q = V.at(p.x,V.g-p.y,60), r = Math.min(40,p.r)*(.8+.3*(p.max*97%1)); ctx.globalAlpha = Math.min(1,k*1.6)*.34; ctx.beginPath(); ctx.ellipse(q.x,q.y-r*.18,r*1.35,r*.46,0,Math.PI,TAU); ctx.ellipse(q.x,q.y-r*.18,r*1.35,r*.16,0,0,Math.PI); ctx.fill(); }
    ctx.restore();
  }
  function hat(w,V) {                                                       // ánh đòn loang trên sàn, gọi sau khi vẽ sàn
    if (!w.actors.some(a => a.da?.kieu === 'that')) return; CW = w; CV = V;
    for (const l of loe()) { const y = V.at(0,0,0).y, g = ctx, G = g.createRadialGradient(0,0,0,0,0,1), cao = clamp01(1-(y-l.y)/520); if (cao <= 0) continue; G.addColorStop(0,`rgba(255,214,150,${.5*l.k*cao})`); G.addColorStop(1,'rgba(255,190,120,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.translate(l.x,y+26); g.scale(l.r*1.5,l.r*.36); g.fillStyle = G; g.beginPath(); g.arc(0,0,1,0,TAU); g.fill(); g.restore(); }
  }
  function canh(t,a,m,z,sau) {                                              // t: ctx của bóng người, chỉ tô lên chỗ có người
    const tr = !!CW?.sc.flow.trong; chat(); t.globalCompositeOperation = 'source-atop'; t.setTransform(m); const x0 = a.J.pelvis.x, y0 = a.J.pelvis.y;
    const lat = (c,al,dx,dy) => { const P = t.createPattern(c,'repeat'); P.setTransform(new DOMMatrix().translate(dx,dy)); t.globalAlpha = al; t.fillStyle = P; t.fillRect(x0-900,y0-1400,1800,2400); t.globalAlpha = 1; };
    lat(VAI,sau ? .07 : .11,x0,y0);                                         // vải dính theo người
    lat(LA,tr ? .2 : .3,Math.sin((CW?.t || 0)*.9)*9,Math.cos((CW?.t || 0)*.7)*4);      // bóng lá dính theo cảnh, người đi qua thì bóng trượt trên người
    if (CV) { const y = CV.at(0,0,0).y, G = t.createLinearGradient(0,y-150,0,y+10); G.addColorStop(0,'rgba(96,132,134,0)'); G.addColorStop(1,tr ? 'rgba(70,92,140,.2)' : 'rgba(96,132,134,.42)'); t.fillStyle = G; t.fillRect(x0-900,y-150,1800,400); }   // sương sát đất
    for (const l of loe()) { const G = t.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r); const n = tron(hexToRgb(a.da.chinh),[255,246,225],.42); G.addColorStop(0,`rgba(255,244,215,${.75*l.k})`); G.addColorStop(.2,rgba(n,.7*l.k)); G.addColorStop(.6,rgba(n,.3*l.k)); G.addColorStop(1,rgba(n,0)); t.fillStyle = G; t.fillRect(l.x-l.r,l.y-l.r,2*l.r,2*l.r); }
    t.setTransform(1,0,0,1,0,0);
  }
  function lop(g,K,a,o,sau) {
    const q = a.da, c0 = hexToRgb(q.chinh), m = g.getTransform(), z = Math.hypot(m.a,m.b), c = sau ? gat(tron(c0,DEM,.34)) : c0, d = q.doi ? hexToRgb(q.doi) : null, kieu = q.kieu;
    T = moi(T); const t = T.getContext('2d'); t.setTransform(m); t.lineCap = t.lineJoin = 'round';
    const G = t.createLinearGradient(0,o.y0,0,o.y1), duoi = d || c;
    if (kieu === 'bong') { G.addColorStop(0,css(tron([9,12,22],c,.2))); G.addColorStop(1,css(tron([6,8,16],duoi,.1))); }
    else if (kieu === 'sang') { G.addColorStop(0,css(tron(c,[255,255,255],sau ? .1 : .3))); G.addColorStop(1,css(tron(duoi,[255,255,255],sau ? .02 : .14))); }
    else if (kieu === 'that' && CW?.sc.flow.trong) { G.addColorStop(0,css(tron(c,[255,255,255],sau ? 0 : .03))); G.addColorStop(1,css(tron(duoi,DEM,.1))); }
    else { G.addColorStop(0,css(tron(c,[255,255,255],sau ? 0 : .08))); G.addColorStop(.45,css(c)); G.addColorStop(1,css(gat(tron(duoi,DEM,.42)))); }
    t.strokeStyle = G; for (const k of K) { t.lineWidth = k.w; k.di(t,0,0); t.stroke(); }
    t.setTransform(1,0,0,1,0,0); t.globalCompositeOperation = 'source-atop'; const at = (al,kieuTron = 'source-atop') => { t.globalCompositeOperation = kieuTron; t.globalAlpha = al; t.drawImage(R,0,0); t.globalAlpha = 1; };
    if (kieu === 'bong') { mep(L.x*-7*z,L.y*-7*z,css(tron(c0,[255,255,255],.12)),2.5*z); at(sau ? .45 : 1); mep(L.x*-3*z,L.y*-3*z,css(tron(c0,[255,255,255],.72)),1*z); at(sau ? .3 : .95); mep(L.x*4*z,L.y*4*z,css(c0),2*z); at(sau ? .2 : .45); }
    else if (kieu === 'sang') { for (const [x,y] of [[1,0],[-1,0],[0,1],[0,-1]]) { mep(x*5*z,y*5*z,css(gat(sau ? tron(c0,DEM,.3) : c0)),4*z); at(.8); } }
    else if (kieu === 'that') {                                             // tối mềm hai lớp phía khuất, hơi xanh rừng hắt lên, rồi mép trăng sắc
      const tr = !!CW?.sc.flow.trong;
      if (tr) { mep(L.x*8*z,L.y*8*z,css(gat(tron(c,DEM,.46))),1.6*z); at(.9); canh(t,a,m,z,sau); mep(L.x*-4.2*z,L.y*-4.2*z,css(tron(c0,[255,255,255],.6)),.6*z); at(sau ? .35 : 1); }
      else { mep(L.x*11*z,L.y*11*z,css(gat(tron(c,DEM,.5))),6*z); at(.8); mep(L.x*5*z,L.y*5*z,css(tron(gat(tron(c,DEM,.72)),[40,96,92],.3)),2.5*z); at(.8); canh(t,a,m,z,sau);
      mep(L.x*-2.6*z,L.y*-2.6*z,css(tron(c0,[244,250,255],.82)),0); at(sau ? .4 : .95); }
    }
    else { mep(L.x*8*z,L.y*8*z,css(gat(tron(c,DEM,.55))),5*z); at(.75); mep(L.x*-3.2*z,L.y*-3.2*z,css(tron(c0,[255,250,232],.7)),1.2*z); at(sau ? .4 : .9); }
    g.save(); g.setTransform(1,0,0,1,0,0);
    if (o.tach) { g.shadowColor = 'rgba(4,8,18,.6)'; g.shadowBlur = 9*z; g.drawImage(T,0,0); }                       // bóng mềm dưới tay trước để tách khỏi thân
    const qu = {gon:7,bong:13,sang:30,that:0}[kieu]+26*(a.pose?.aura || 0); g.shadowColor = rgba(c0,sau ? .4 : kieu === 'gon' ? .5 : kieu === 'that' ? .6 : .9); g.shadowBlur = o.tach ? 0 : qu*z; g.drawImage(T,0,0); g.restore();
  }
  function tronNguoi(g,a,J,vu) {
    const t = a.thick || 1, gay = !!a.crisp, o = moc(J), SB = J.shoulderB || J.shoulder, SF = J.shoulderF || J.shoulder, N = {x:lerp(J.neck.x,J.pelvis.x,.06), y:lerp(J.neck.y,J.pelvis.y,.06)}, vai = S => thang(N,S,17*t);
    const c = a.spine || 0, dx = J.neck.x-J.pelvis.x, dy = J.neck.y-J.pelvis.y, f = Math.sign(a.fx) || 1, Q = {x:(J.pelvis.x+J.neck.x)/2+dy*f*c*.56, y:(J.pelvis.y+J.neck.y)/2-dx*f*c*.56}, cs = chi(J.pelvis,J.kneeB,J.footB,(a._chanTruoc ? 22 : 20)*t,gay);
    vu.sau1(); vu.sau2(); lop(g,[vai(SB),chi(SB,J.elbowB,J.handB,18*t,gay),...(a._chanTruoc ? [] : [cs])],a,o,true);
    lop(g,[vai(SF),cong(J.pelvis,Q,J.neck,24*t),thang(J.neck,J.head,15*t),chi(J.pelvis,J.kneeF,J.footF,21*t,gay),...(a._chanTruoc ? [cs] : []),tron1(J.head,DIM.headR*(a.headK || 1))],a,o,false);
    vu.truoc(); lop(g,[chi(SF,J.elbowF,J.handF,19*t,gay)],a,{...o,tach:true},false);
  }
  return {nen, bui, hat, tronNguoi, BO, doc, bang, cum, chi, cong, thang, tron1, bangQuan, dai, moc, nguoi, den};
})();
