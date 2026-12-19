'use strict';
/* ---------- Huyền thuật của phim `flow` ----------
   Dựng theo ảnh mẫu anh/ThieuLam/LaHanQuyen. Mỗi phép là một dòng: flow.phep:[{loai, by, t0, t1, ...}].
     tran  trận pháp dưới chân                     {k}
     khi   khí xoáy quanh người hay tay chân        {part:'than'|'handF'|'handB'|'footF'|'footB', k, thu:'ho'|'rong' lấy màu linh thú để đọc ra là linh thú đã thu lại thành vệt}
     an    ấn chữ bay quanh người                   {k, n}
     no    nổ hình sao và vòng ấn ở điểm chạm       {part: khớp của ĐỐI THỦ, k, vong:true}
     song  ba vòng kình lan theo hướng văng         {part: khớp của ĐỐI THỦ, k, ang}
     dan   khí bay từ tay chân tới đối thủ          {part, toi, hinh:'quyen'|'chuong'|'cuoc'|'nguyet'|'dauho', k, n}; t1 là lúc tới đích. Từ t0 khí tụ rung ở tay, 5 khung cuối mới phóng, càng bay càng nhanh
     anh   tàn ảnh xanh sau lưng                    {n, cach}
     ho    hổ thần: 'hien' đứng sau lưng, 'vo' lao tới đối thủ, 'quanh' con nhỏ xoay quanh bộ phận được cường hóa   {kieu, part, k, mo}
     rong  rồng lửa (phai:true thì nhuộm theo màu phái, nhuom: độ đậm; thanh:true là thanh long màu ngọc; tu: bay từ xa bao nhiêu px, qua: lấn qua đích bao nhiêu px; moChi: độ đậm khi phim bật flow.chi; dai:true là rồng duỗi thẳng, dùng khi lao dọc; lx: dời ngang px; mu: số mũ của đường lao, gần 1 là lao đều nên mắt kịp thấy): 'hien' uốn mình sau lưng, 'vo' bay xuyên qua đối thủ theo hướng ang (0 ngang, âm là lên, dương là bổ xuống), 'quanh' con nhỏ xoay quanh bộ phận được cường hóa   {kieu, ang, den: giây từ t0 tới lúc tới đích, part, k, mo}
     rao   khiên ấn trước mặt                       {k}
     cot   cột kim quang                            {k}
     lun   đất lún dưới chân người `by`: hố tối, phiến đá vành hố vênh lên, mảnh đá bật lên rồi lơ lửng; bung: bao nhiêu giây sau t0 thì đá văng hẳn đi; that:true: đất vỡ thật, đá văng theo trọng lực rồi nằm lại, dap: [[giây từ t0, sức]] các cú nện làm vỡ thêm   {k, bung, that, dap, xa: dời về phía đối thủ bao nhiêu px}
   ho và rong kiểu 'vo', no, song có giua:true thì đích là chỗ giữa hai người: hai linh thú lao vào nhau rồi tan tại đó.
   Hình tính thẳng từ giờ nên tua tới đâu cũng đúng. Riêng tàn ảnh và điểm nổ giữ trạng thái trong w._phep. */
const Phep = (() => {
  const MAU = {thieulam:{v:'#ffb22e', s:'#fff1b8', d:'#c96a00'}, caibang:{v:'#9ad61c', s:'#f0fbb0', d:'#36560a'}};   // Cái Bang lấy màu cây trúc: bổng pháp là gậy trúc
  const THU = {ho:{v:'#ffb22e', s:'#fff1b8', d:'#c96a00'}, rong:{v:'#ff6420', s:'#ffe2a6', d:'#a01c00'}, thanh:{v:'#16d9b0', s:'#dcfff4', d:'#04564a'}};            // linh thú giữ màu của chính nó, trừ khi phim ghi phai:true
  const mau = (w,id) => MAU[w.sc.flow.sect?.[id]] || MAU.thieulam;
  const em = u => u*u*(3-2*u), ra = u => 1-(1-u)**3;
  // Vòng nằm trên mặt sàn bị ép dẹt đúng bằng sin(pitch) (orbit.js: Y = h*cp - D*sp). Kẹp lại để lúc máy gần ngang vòng không thành một vạch.
  const San = V => Math.min(.46,Math.max(.12,(V.sp ?? .3)*1.15));
  const HINH = {};                                        // ảnh nhúng sẵn trong phep_hinh.js
  if (typeof PHEP_HINH !== 'undefined') for (const k in PHEP_HINH) { const i = new Image(); i.src = PHEP_HINH[k]; HINH[k] = i; }
  const CHI = {};                                         // linh thú vẽ chì (flow.chi, ve_chi.py): mỗi con hai bản nét, đổi qua lại cho nét run như vẽ tay
  if (typeof PHEP_CHI !== 'undefined') for (const k in PHEP_CHI) CHI[k] = PHEP_CHI[k].map(d => { const i = new Image(); i.src = d; return i; });
  const chiOf = (w,k) => w.sc.flow.chi && CHI[k]?.every(i => i.complete && i.naturalWidth) ? CHI[k][Math.floor(w.t*8)&1] : null;
  const hien = (w,m,r,v) => v ? clamp01((w.t-m.t0)/.3*1.35-(1-r)*1.1+.02) : 1;                  // đang vẽ dần từ đầu xuống đuôi
  const doi = (w,id) => w.actors.find(x => x.id !== id);
  const diem = (V,a,k) => { const p = a.J[k] || a.J.neck; return V.at(p.x,V.g-p.y,a.dep || 0); };
  const toa = (g,x,y,r,col,al) => { const G = g.createRadialGradient(x,y,0,x,y,r); G.addColorStop(0,col); G.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha = al; g.fillStyle = G; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); };
  // chữ ấn: vài nét bút cong, không phải chữ thật
  function chu(g,x,y,r,hat,quay = 0) {
    const R = mulberry32(hat*7919+13); g.save(); g.translate(x,y); g.rotate(quay); g.lineCap = 'round'; g.lineWidth = Math.max(1.6,r*.17); g.beginPath();
    g.moveTo(-r*.7,-r*.75); g.lineTo(r*.7,-r*.75);
    for (let i = 0; i < 3; i++) { const a = -r*.5+i*r*.5, b = (R()-.5)*r*1.6, c = (R()-.5)*r*1.6; g.moveTo(a,-r*.7); g.quadraticCurveTo(b,0,c*.6,r*(.35+R()*.5)); }
    if (R() > .5) g.arc(r*.45,r*.15,r*.28,0,Math.PI*1.4); g.stroke(); g.restore();
  }
  // dải khí thon hai đầu, P là các điểm {x,y}, b là bề rộng
  function dai(g,P,b,C,al) {
    const n = P.length-1; if (n < 2) return; g.lineCap = 'butt';
    for (const [k,q,col] of [[2.6,.16,C.v],[1,.55,C.v],[.38,.95,C.s]]) {
      const T = [], D = []; P.forEach((p,i) => { const a = P[Math.max(0,i-1)], c = P[Math.min(n,i+1)], d = Math.hypot(c.x-a.x,c.y-a.y) || 1, r = b*k*.5*Math.sin(Math.PI*Math.min(1,(i/n)*.96+.02))**.8*(p.s || 1); T.push([p.x-(c.y-a.y)/d*r,p.y+(c.x-a.x)/d*r]); D.push([p.x+(c.y-a.y)/d*r,p.y-(c.x-a.x)/d*r]); });
      g.globalAlpha = al*q; g.fillStyle = col; g.beginPath(); T.forEach((p,i) => i ? g.lineTo(...p) : g.moveTo(...p)); D.reverse().forEach(p => g.lineTo(...p)); g.closePath(); g.fill();
    }
  }

  /* ---------- từng phép ---------- */
  function tran(g,w,V,m,u,e) {
    const a = w.byId[m.by], C = mau(w,m.by), R = 175*(m.k || 1)*(.55+.45*ra(clamp01(u*5))), x = a.x, n0 = w.t*1.1, on = (n,r) => V.at(x+Math.cos(n)*r,0,Math.sin(n)*r*1.15);
    const vong = r => { g.beginPath(); for (let i = 0; i <= 48; i++) { const p = on(i/48*TAU,r); i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y); } g.stroke(); };
    g.globalCompositeOperation = 'lighter'; const c = V.at(x,0,0); g.save(); g.translate(c.x,c.y); g.scale(1,San(V)); toa(g,0,0,R*1.5,C.v,.5*e); g.restore();
    for (const [b,col,al] of [[9,C.v,.28],[3,C.s,.95]]) {
      g.strokeStyle = col; g.lineWidth = b; g.globalAlpha = al*e; vong(R); vong(R*.8); vong(R*.34);
      for (const q of [0,1]) { g.beginPath(); for (let i = 0; i <= 4; i++) { const p = on(n0+q*TAU/8+i*TAU/4,R*.8); i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y); } g.stroke(); }
      g.beginPath(); for (let i = 0; i < 24; i++) { const p = on(-n0*.7+i*TAU/24,R*.84), q = on(-n0*.7+i*TAU/24+(i%3 ? 0 : .09),R*.96); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); } g.stroke();
    }
    for (let i = 0; i < 22; i++) {                        // màn sáng dựng lên từ vành trận
      const n = i/22*TAU+n0*.5, p = on(n,R), h = (50+90*Math.abs(Math.sin(w.t*7+i*2.4)))*(m.k || 1), G = g.createLinearGradient(0,p.y,0,p.y-h);
      G.addColorStop(0,C.v); G.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha = .34*e; g.fillStyle = G; g.beginPath(); g.moveTo(p.x-9,p.y); g.quadraticCurveTo(p.x-3,p.y-h*.5,p.x+4*Math.sin(w.t*9+i),p.y-h); g.quadraticCurveTo(p.x+5,p.y-h*.5,p.x+9,p.y); g.fill();
    }
  }
  function khi(g,w,V,m,u,e,truoc) {
    const a = w.byId[m.by], C = (m.thu && THU[m.thu]) || mau(w,m.by), k = m.k || 1, J = a.J, than = !m.part || m.part === 'than', L = 3; g.globalCompositeOperation = 'lighter';
    const goc = {handF:'elbowF', handB:'elbowB', footF:'kneeF', footB:'kneeB'}[m.part], A = than ? {x:(J.footF.x+J.footB.x)/2, y:a.ground} : J[goc], B = than ? {x:J.neck.x, y:J.neck.y-10} : {x:J[m.part].x+(J[m.part].x-J[goc].x)*.3, y:J[m.part].y+(J[m.part].y-J[goc].y)*.3};
    const d = Math.hypot(B.x-A.x,B.y-A.y) || 1, tx = (B.x-A.x)/d, ty = (B.y-A.y)/d, nx = -ty, ny = tx, r0 = (than ? 112 : 40)*k;
    for (let i = 0; i < L; i++) {
      let P = [], z0 = null; const ve = () => { if (P.length > 2) dai(g,P,(than ? 17 : 15)*k*(1-i*.22),C,(z0 ? .95 : .5)*e); };
      for (let j = 0; j <= 34; j++) {
        const s = j/34, n = -w.t*(than ? 8 : 12)+s*TAU*(than ? .8 : .62)+i*TAU/L, v = than ? (s*.55+i*.2+.04) : -.25+s*(1.1+.12*i), r = r0*(than ? 1.12-.5*v : (.45+.95*s)*(1+.16*Math.sin(w.t*9+i*2+s*5))), c = Math.cos(n)*r, z = Math.sin(n)*r, gan = z < 0;
        const x = A.x+(B.x-A.x)*v+nx*c*(than ? 0 : 1)+(than ? c : 0), y = A.y+(B.y-A.y)*v+(than ? z*.34+Math.sin(w.t*5+i*2+s*4)*14 : ny*c), p = V.at(x,V.g-y,z*.6);
        if (z0 !== null && gan !== z0) { P.push(p); if (z0 === truoc) ve(); P = []; } P.push(p); z0 = gan;
      }
      if (z0 === truoc) ve();
    }
    if (truoc && !than) { const p = diem(V,a,m.part); toa(g,p.x,p.y,62*k,C.v,.5*e); toa(g,p.x,p.y,26*k,'#ffffff',.6*e); }
  }
  function an(g,w,V,m,u,e) {
    const a = w.byId[m.by], C = mau(w,m.by), N = m.n || 8, R = 235*(m.k || 1)*(.5+.5*ra(clamp01(u*3))), c = V.at(a.x,(a.ground-a.J.pelvis.y)+50,60); g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const n = -Math.PI*(1.08-1.16*(i+.5)/N)+Math.sin(w.t*1.6+i)*.05, x = c.x+Math.cos(n)*R, y = c.y+Math.sin(n)*R*.98+Math.sin(w.t*4+i*1.7)*7, r = 27*(m.k || 1);
      toa(g,x,y,r*2.2,C.v,.4*e); g.globalAlpha = .95*e; g.strokeStyle = C.s; chu(g,x,y,r,i+3+(m.hat || 0));
      if (i%2 === 0) { g.lineWidth = 2; g.globalAlpha = .75*e; g.beginPath(); g.arc(x,y,r*1.6,0,TAU); g.stroke(); for (let j = 0; j < 8; j++) { const q = j*TAU/8+w.t*1.5; g.beginPath(); g.arc(x+Math.cos(q)*r*1.75,y+Math.sin(q)*r*1.75,r*.3,0,TAU); g.stroke(); } }
    }
  }
  function no(g,w,V,m,S,duoi) {                      // quầng ấn nằm sau lưng người trúng, chùm sao nổ ở trên rồi co lại ngay để thấy điểm chạm
    const C = mau(w,m.by), u = clamp01((w.frame-S.f0)/60/(m.dai || .42)), hg = m.ang ?? (S.d > 0 ? 0 : Math.PI), hx = Math.cos(hg), hy = Math.sin(hg); if (u >= 1) return; const k = m.k || 1, p = V.at(S.x,V.g-S.y,-40), R = mulberry32(S.hat), e = 1-em(clamp01((u-.3)/.7)), r = 205*k*(.72+.28*ra(clamp01(u*3)));
    g.globalCompositeOperation = 'lighter'; const es = 1-em(clamp01((u-.12)/.38)), rs = r*.64*(.3+.7*es); toa(g,p.x,p.y,r*1.15,C.v,(duoi ? .55 : .2)*e);
    const sao = (n,r1,r0,col,al,q) => { g.globalAlpha = al; g.fillStyle = col; g.beginPath(); for (let i = 0; i < n*2; i++) { const a = q+i*Math.PI/n, l = i%2 ? r0 : r1*(.5+.5*R())*(.6+.8*Math.max(0,Math.cos(a-hg))**2); i ? g.lineTo(p.x+Math.cos(a)*l,p.y+Math.sin(a)*l) : g.moveTo(p.x+Math.cos(a)*l,p.y+Math.sin(a)*l); } g.closePath(); g.fill(); };
    if (!duoi && es > .02 && !w.sc.flow.xuyen) { sao(15,rs,rs*.2,C.v,.8*es,.2); sao(13,rs*.74,rs*.17,C.s,.9*es,.05); sao(9,rs*.4,rs*.12,'#ffffff',.95*es,.3); }
    if (duoi && m.vong !== false) {                               // vòng ấn có tia, như quầng sau lưng người trúng
      const q = r*(.8+.45*ra(u)), day = 150*k*ra(clamp01(u*1.6)); g.translate(p.x+hx*day*.35,p.y+hy*day*.35); g.rotate(hg);      // sóng nón: vành dựng vuông góc đường đòn, bị ép dẹt và đẩy ra sau lưng người trúng
      for (let i = 0; i < 3; i++) { const z = 1-i*.2, x = i*day*.55; g.strokeStyle = C.v; g.globalAlpha = .34*e*z; g.lineWidth = 14*k*z; g.beginPath(); g.ellipse(x,0,q*.3*z,q*z,0,0,TAU); g.stroke(); g.strokeStyle = C.s; g.globalAlpha = .92*e*z; g.lineWidth = 3.4; g.stroke(); }
      for (let i = 0; i < 11; i++) { const a = (i/10-.5)*1.25+(R()-.5)*.13, l0 = q*(.22+.2*R()+.55*u), l1 = q*(.9+1.5*R()*R()+.25*(i%3))*(.55+.75*ra(u)), b = (.03+.045*R())*(1-.75*u); if (l1 <= l0) continue; g.fillStyle = i%3 ? C.s : C.v; g.globalAlpha = .85*e*(1-.5*u); g.beginPath(); g.moveTo(Math.cos(a)*l0,Math.sin(a)*l0); g.lineTo(Math.cos(a-b)*lerp(l0,l1,.3),Math.sin(a-b)*lerp(l0,l1,.3)); g.lineTo(Math.cos(a)*l1,Math.sin(a)*l1); g.lineTo(Math.cos(a+b)*lerp(l0,l1,.3),Math.sin(a+b)*lerp(l0,l1,.3)); g.fill(); }
      if (k > .85) for (let i = 0; i < 6; i++) { const a = i*TAU/6+.5; g.strokeStyle = C.s; g.globalAlpha = .8*e; chu(g,Math.cos(a)*q*.3,Math.sin(a)*(q+34*k),19*k,i+S.hat%50,-hg); }
    }
  }
  function song(g,w,V,m,S,u) {
    const C = mau(w,m.by), k = m.k || 1, d = m.ang ?? (S.d > 0 ? 0 : Math.PI), p = V.at(S.x,V.g-S.y,-20); g.globalCompositeOperation = 'lighter'; g.save(); g.translate(p.x,p.y); g.rotate(d);
    for (let i = 0; i < 4; i++) { const v = clamp01(u*1.35-i*.1); if (v <= 0 || v >= 1) continue; const x = -60+330*k*ra(v)-i*34, r = (70+120*ra(v))*k*(1-i*.12), al = (1-v)**.7; for (const [b,col,q] of [[16,C.v,.3],[4,C.s,.95]]) { g.strokeStyle = col; g.globalAlpha = al*q; g.lineWidth = b*(1-.5*v); g.beginPath(); g.ellipse(x,0,r*.34,r,.06,.3*i,TAU-.5+.3*i); g.stroke(); } }
    g.restore();
  }
  function lua(g,x,y,d,dai_,b,C,t,al) {                   // đuôi lửa kéo về sau theo hướng ngược d
    for (let i = 0; i < 7; i++) { const o = (i-3)/3, P = []; for (let j = 0; j <= 12; j++) { const s = j/12; P.push({x:x-d*dai_*s*(1-.3*Math.abs(o)),y:y+o*b*(1-.35*s)+Math.sin(t*26+i*1.9-s*7)*b*.26*s}); } dai(g,P,b*.62,C,al); }
  }
  // hình khí: vẽ quanh gốc tọa độ, hướng về bên phải, cỡ chừng 100 px
  const KHI = {
    quyen(g) { g.beginPath(); g.moveTo(-58,-34); g.quadraticCurveTo(-20,-52,22,-48); g.quadraticCurveTo(56,-46,58,-22); g.quadraticCurveTo(64,0,57,20); g.quadraticCurveTo(52,44,18,46); g.quadraticCurveTo(-24,48,-58,30); g.closePath(); g.fill(); g.stroke();
      g.beginPath(); for (const y of [-23,-1,20]) { g.moveTo(57,y); g.quadraticCurveTo(34,y+4,17,y+1); } g.moveTo(17,-46); g.quadraticCurveTo(8,-12,15,44); g.moveTo(15,10); g.quadraticCurveTo(-14,2,-24,22); g.quadraticCurveTo(-12,36,14,30); g.stroke(); },
    chuong(g) { const ngon = (y,l) => { g.beginPath(); g.roundRect(6,y-7,l,14,7); g.fill(); g.stroke(); }; g.save(); g.rotate(-1.25); ngon(-24,50); ngon(-8,60); ngon(8,56); ngon(24,44); g.beginPath(); g.roundRect(-40,-33,56,66,18); g.fill(); g.stroke(); g.save(); g.translate(-14,-30); g.rotate(-.9); g.beginPath(); g.roundRect(0,-8,44,16,8); g.fill(); g.stroke(); g.restore(); g.restore(); },
    cuoc(g) { g.beginPath(); g.moveTo(-60,-22); g.quadraticCurveTo(-64,24,-30,26); g.quadraticCurveTo(0,14,26,30); g.quadraticCurveTo(52,34,54,2); g.quadraticCurveTo(50,-34,14,-32); g.quadraticCurveTo(-20,-30,-60,-22); g.closePath(); g.fill(); g.stroke(); for (const [x,y,r] of [[60,-24,13],[68,-4,9],[66,12,8],[60,26,7.5],[50,38,7]]) { g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); g.stroke(); } },
    nguyet(g) { g.beginPath(); g.moveTo(-34,-104); g.quadraticCurveTo(86,-40,20,98); g.quadraticCurveTo(38,-24,-34,-104); g.closePath(); g.fill(); g.stroke(); }
  };
  const BAY = 5/60;                                       // khí phóng trong 5 khung, trước đó tụ rung ở lòng tay
  function dan(g,w,V,m,S,u) {
    const C = mau(w,m.by), a = w.byId[m.by], o = doi(w,m.by), T = o.J[m.toi || 'neck'], N = m.n || 1, R = mulberry32(77+(m.hat || 0)), tay = a.J[m.part || 'handF']; g.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const toi = N > 1 ? lerp(m.t0+BAY*1.6,m.t1,i/(N-1)) : m.t1, tb = toi-BAY, tu = N > 1 ? tb-.05 : m.t0, ox = N > 1 ? (R()-.5)*50 : 0, oy = N > 1 ? (R()-.5)*260 : 0; if (w.t < tu || w.t > toi+DT*.5 && i < N-1) continue;
      const v = clamp01((w.t-tb)/BAY), q = v*v*(.4+.6*v), sp = v > 0 ? .45+.55*v : 0, A = v > 0 && S.ban?.[i] ? S.ban[i] : {x:tay.x, y:tay.y}, d = Math.sign(T.x-A.x) || 1; if (v > 0) (S.ban ||= [])[i] ||= A;
      const n = clamp01((w.t-tu)/Math.max(.03,tb-tu)), rung = v > 0 ? 0 : 5*n, x = lerp(A.x+d*24,T.x-d*30,q)+ox*Math.sin(Math.PI*q)+rung*Math.sin(w.t*190+i), y = lerp(A.y,T.y,q)+oy*Math.sin(Math.PI*Math.min(.92,q+.1))*(v > 0 ? 1 : 0)+rung*Math.cos(w.t*230+i*2);
      const p = V.at(x,V.g-y,-30), P0 = V.at(A.x,V.g-A.y,-30), c = (m.k || 1)*(N > 1 ? .62 : 1.2)*(v > 0 ? 1.1 : lerp(.35,1.1,em(n)))*p.s, gx = 1+.7*sp, gy = 1-.27*sp, xa = Math.hypot(P0.x-p.x,P0.y-p.y), goc = v > 0 ? Math.atan2(T.y-A.y,Math.abs(T.x-A.x)) : 0;
      toa(g,p.x,p.y,(v > 0 ? 125 : 95)*c,C.v,.55);
      if (v > 0) {                                            // đuôi lửa dài theo quãng vừa bay, thêm vệt tốc độ xé ở hai mép
        lua(g,p.x-d*20*c,p.y,d,Math.min(560*c,xa+50*c),(m.hinh === 'dauho' ? 62 : 40)*c,C,w.t+i,.62);
        for (let j = 0; j < 5; j++) { const h = (j-2)*25*c, l = Math.min(xa+30*c,(300+80*(j%3))*c), x1 = p.x-d*(26+14*(j%2))*c; g.globalAlpha = .9*sp; g.fillStyle = j%2 ? C.s : '#ffffff'; g.beginPath(); g.moveTo(x1,p.y+h-3.2*c); g.lineTo(x1-d*l,p.y+h*1.25); g.lineTo(x1,p.y+h+3.2*c); g.fill(); }
      }
      g.save(); g.globalCompositeOperation = 'source-over'; g.translate(p.x,p.y); g.scale(d*c,c); g.rotate(goc); g.scale(gx,gy); g.globalAlpha = .96; g.shadowColor = C.v; g.shadowBlur = 26;
      if (m.hinh === 'dauho' && HINH.dauho?.complete && HINH.dauho.naturalWidth) { const I = HINH.dauho, h = 235; g.drawImage(I,-h*I.width/I.height*.62,-h*.5,h*I.width/I.height,h); }
      else { const G = g.createLinearGradient(-60,0,60,0); G.addColorStop(0,C.v); G.addColorStop(1,C.s); g.fillStyle = G; g.strokeStyle = C.d; g.lineWidth = 4; g.lineJoin = 'round'; KHI[m.hinh in KHI ? m.hinh : 'quyen'](g); }
      g.restore();
    }
  }
  function anh(g,w,V,m,S,e) {
    const L = S.vet || [], n = L.length; g.lineCap = g.lineJoin = 'round';
    L.forEach((J,i) => {
      const P = {}; for (const k in J) if (J[k] && typeof J[k].x === 'number') P[k] = V.at(J[k].x,V.g-J[k].y,20); const al = e*(.16+.4*(i+1)/n), lua_ = w.sc.flow.sect?.[m.by] === 'caibang', c = lua_ ? (w.sc.flow.phanCap ? `rgba(255,74,104,${al})` : `rgba(255,150,110,${al})`) : `rgba(132,200,255,${al})`;
      g.globalCompositeOperation = 'source-over'; g.save(); g.shadowColor = lua_ ? (w.sc.flow.phanCap ? '#2fe0b8' : '#ff7a3a') : '#69b8ff'; g.shadowBlur = 18;
       crispLimb(P.pelvis,P.kneeB,P.footB,19,c); crispLimb(P.pelvis,P.kneeF,P.footF,19,c); crispLimb(P.pelvis,{x:(P.pelvis.x+P.neck.x)/2+1, y:(P.pelvis.y+P.neck.y)/2},P.neck,24,c);
      crispLimb(P.shoulderF || P.neck,P.elbowF,P.handF,17,c); crispLimb(P.shoulderB || P.neck,P.elbowB,P.handB,17,c); g.fillStyle = c; g.beginPath(); g.arc(P.head.x,P.head.y,DIM.headR,0,TAU); g.fill(); g.restore();
    });
  }
  let tam = null;                                         // khung nháp để uốn hình hổ theo từng dải dọc
  function ho(g,w,V,m,S,u,e) {
    const a = w.byId[m.by], o = doi(w,m.by), C = THU.ho, chi = chiOf(w,'ho'), I = chi || HINH.ho; if (!I?.complete || !I.naturalWidth) return;
    const vo = m.kieu === 'vo', qu = m.kieu === 'quanh', d = S.d, k = m.k || 1, H = 400*k, W = H*I.width/I.height, v = ra(clamp01(u*1.6));
    const Jq = qu ? (a.J[m.part || 'handF'] || a.J.handF) : null, th = w.t*(m.toc ?? 2.1), Rq = (m.ban ?? 86)*k;   // quanh: bay vòng quanh khớp được cường hóa, không dính vào đòn
    const MO = chi ? m.moChi ?? .96 : m.mo ?? (vo ? .94 : .8), GL = MO/(vo ? .94 : .8);      // GL: mọi lớp sáng mờ theo cùng tỉ lệ với con vật, nếu không hạ mo chỉ làm con vật chìm trong quầng
    const s = w.t-m.t0, den = (m.den ?? .15), bay = 6/60, pv = clamp01((s-(den-bay))/bay), q0 = pv*pv*(.35+.65*pv), ra2 = clamp01((s-den)/.2), duoi_ = vo ? Math.sin(Math.PI*Math.min(1,pv*.72))*(1-.75*ra2) : 0, nen = vo ? em(clamp01(s/Math.max(.02,den-bay)))*(1-clamp01(pv*4)) : 0;
    if (vo) { S.x0 ??= a.x; S.x1 = m.giua ? (a.x+o.x)/2+d*30 : pv < 1 ? o.x : (S.x1 ?? o.x); }
    const x = vo ? lerp(S.x0-d*(90+50*nen),S.x1-d*110,q0)+d*(m.giua ? 0 : 170)*ra(ra2) : qu ? Jq.x+Math.cos(th)*Rq : a.x-d*lerp(90,20,v), h = vo ? 285-30*nen+Math.sin(Math.PI*pv)*70 : qu ? V.g-Jq.y+Math.sin(th)*Rq*.42 : 300+26*v, p = V.at(x,h,qu ? 40+70*Math.sin(th) : 150), c = p.s*(vo ? 1 : qu ? 1 : .8+.2*v);
    const n = 48; tam ||= document.createElement('canvas'); tam.width = Math.round(W+40); tam.height = Math.round(H+120); const q = tam.getContext('2d'); q.clearRect(0,0,tam.width,tam.height);
    for (let i = 0; i < n; i++) { const s = i/n, l = Math.sin(w.t*(vo ? 15 : 7)-s*4.2)*(vo ? 8 : 7)*k*(1.15-s)+(vo ? (s-.45)**2*H*.55*duoi_-nen*Math.sin(Math.PI*s)*H*.09 : 0); q.globalAlpha = hien(w,m,s,chi); q.drawImage(I,s*I.width,0,I.width/n+1,I.height,20+s*W,60+l,W/n+1,H); }
    q.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter'; toa(g,p.x,p.y,H*.85*c,C.v,(chi ? .1 : .3)*e*GL); if (vo) { for (let i = 0; i < 6; i++) lua(g,p.x-d*W*.16*c,p.y+(i-2.5)*H*.1*c,d,W*(.5+.7*duoi_)*c,20*k,C,w.t+i*3,.34*e*GL); for (let i = 0; i < 7; i++) { const yy = p.y+(i-3)*H*.12*c, l = W*(.7+.22*(i%3))*c*duoi_, x1 = p.x-d*W*.2*c; g.globalAlpha = .8*duoi_*e; g.fillStyle = i%2 ? C.s : '#ffffff'; g.beginPath(); g.moveTo(x1,yy-3.5); g.lineTo(x1-d*l,yy); g.lineTo(x1,yy+3.5); g.fill(); } } g.restore();
    g.save(); g.translate(p.x,p.y); g.scale(d*c,c); g.rotate(vo ? lerp(-.24,.1,pv) : -.04); if (vo) g.scale(1+.55*duoi_-.1*nen,1-.25*duoi_); g.shadowColor = C.v; g.shadowBlur = chi ? 0 : m.mo == null ? 40 : 9*GL;   /* phim ghi mo thì nét sắc, phim cũ giữ quầng dày */ g.globalAlpha = MO*e; g.drawImage(tam,-tam.width/2,-tam.height/2); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (chi ? .1 : .22)*e*GL; g.drawImage(tam,-tam.width/2,-tam.height/2); g.restore();
  }
  function rong(g,w,V,m,S,u,e) {                         // thân rồng bơi: mỗi dải dọc lệch theo sóng chạy từ đầu xuống đuôi, đuôi quẫy rộng hơn đầu
    const a = w.byId[m.by], o = doi(w,m.by), C = m.thanh ? THU.thanh : m.phai ? mau(w,m.by) : THU.rong, chi = chiOf(w,m.dai ? 'rongdai' : 'rong'), I = chi || HINH.rong; if (!I?.complete || !I.naturalWidth) return;
    const vo = m.kieu === 'vo', qu = m.kieu === 'quanh', k = m.k || 1, d = S.d, W = (m.dai && chi ? 1000 : 620)*k, H = W*I.height/I.width, s = w.t-m.t0, den = m.den ?? .15, g0 = m.ang || 0, hx = Math.abs(Math.cos(g0))*d, hy = Math.sin(g0);
    const MO = chi ? m.moChi ?? .97 : m.mo ?? (vo ? .96 : .84), GL = MO/(vo ? .96 : .84);
    let x, y, q = 0, goc = 0, co = 1;
    if (vo) {
      const T = m.giua ? {x:(a.x+o.x)/2-d*30, y:a.ground-300} : o.J[m.part || 'neck'], pv = clamp01(s/den); q = m.mu ? pv**m.mu : pv*pv*(.35+.65*pv); if (pv < 1 || !S.T) S.T = {x:T.x, y:T.y}; S.A ||= {x:a.x-d*120, y:a.J.neck.y};
      const ngang = Math.abs(g0) < .5, lui = ngang ? Math.hypot(S.T.x-S.A.x,S.T.y-S.A.y) : m.tu ?? 520, qua = (m.giua ? 60 : m.qua ?? 560)*ra(clamp01((s-den)/Math.max(.1,m.t1-m.t0-den))), v = s < den ? lerp(-lui,0,q) : qua;
      x = S.T.x+hx*(v-W*.42); y = S.T.y+hy*(v-W*.42)+(ngang && s < den ? (S.A.y-S.T.y)*(1-q) : 0); goc = g0; co = lerp(.62,1.12,clamp01(pv*1.2))*(1+.12*clamp01((s-den)/.3));
    } else if (qu) { const J = a.J[m.part || 'handF'] || a.J.handF, th = w.t*(m.toc ?? 2.1), Rq = (m.ban ?? 96)*k; x = J.x+Math.cos(th)*Rq; y = J.y-Math.sin(th)*Rq*.42; goc = -Math.sin(th)*.5; co = 1; }
    else { const v = ra(clamp01(u*1.6)), n = w.t*2.2; x = a.x-d*lerp(40,70,v)+Math.sin(n)*16; y = a.ground-lerp(230,352,v)+Math.sin(n*1.7)*12; goc = -.1+.07*Math.sin(n*1.3); co = .75+.25*v; }
    const p = V.at(x+(m.lx || 0),V.g-y,qu ? 40+70*Math.sin(w.t*(m.toc ?? 2.1)) : 150), c = p.s*co, n = 60, le = 70; tam ||= document.createElement('canvas'); tam.width = Math.round(W+40); tam.height = Math.round(H+le*2); const t2 = tam.getContext('2d'); t2.clearRect(0,0,tam.width,tam.height);
    for (let i = 0; i < n; i++) { const r = i/n, l = Math.sin(w.t*(vo ? 17 : 6.5)+r*5.6)*(vo ? 30 : 24)*k*(1.12-r)**1.2; t2.globalAlpha = hien(w,m,r,chi); t2.drawImage(I,r*I.width,0,I.width/n+1,I.height,20+r*W,le+l,W/n+1,H); } t2.globalAlpha = 1;
    if (!chi && (m.phai || m.thanh)) { t2.globalCompositeOperation = 'source-atop'; t2.globalAlpha = m.nhuom ?? .72; t2.fillStyle = C.v; t2.fillRect(0,0,tam.width,tam.height); t2.globalCompositeOperation = 'source-over'; t2.globalAlpha = 1; }   // nhuộm theo màu phái, source-atop nên chỉ ăn vào thân rồng, không loang ra nền
    g.save(); g.globalCompositeOperation = 'lighter'; toa(g,p.x,p.y,W*.55*c,C.v,(chi ? .1 : .26)*e*GL); g.restore();
    g.save(); g.translate(p.x,p.y); g.scale(d*c,c); g.rotate(goc);
    if (vo && !chi) { g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) lua(g,-W*.12,(i-2.5)*H*.13,1,W*(.55+.12*(i%3)),24*k,C,w.t+i*3,.42*e*GL*clamp01(s/den)); g.restore(); }
    g.shadowColor = C.v; g.shadowBlur = chi ? 0 : m.mo == null ? 34 : 8*GL; g.globalAlpha = MO*e; g.drawImage(tam,-tam.width/2,-tam.height/2); g.shadowBlur = 0; g.globalCompositeOperation = 'lighter'; g.globalAlpha = (chi ? .1 : .2)*e*GL; g.drawImage(tam,-tam.width/2,-tam.height/2); g.restore();
  }
  function rao(g,w,V,m,u,e) {
    const a = w.byId[m.by], C = mau(w,m.by), d = Math.sign(a.fx) || 1, p = V.at(a.x+d*92,a.ground-a.J.pelvis.y+70,-30), R = 165*(m.k || 1)*(.7+.3*ra(clamp01(u*6))); g.globalCompositeOperation = 'lighter'; g.translate(p.x,p.y); g.scale(.36,1); toa(g,0,0,R*1.2,C.v,.5*e);
    for (const [b,col,al] of [[14,C.v,.35],[4,C.s,.95]]) { g.strokeStyle = col; g.lineWidth = b; g.globalAlpha = al*e; for (const r of [1,.8,.42]) { g.beginPath(); g.arc(0,0,R*r,0,TAU); g.stroke(); } }
    for (let i = 0; i < 8; i++) { const n = i*TAU/8+w.t*1.4; g.globalAlpha = .9*e; g.strokeStyle = C.s; chu(g,Math.cos(n)*R*.61,Math.sin(n)*R*.61,19,i+9,n+Math.PI/2); }
  }
  function cot(g,w,V,m,u,e) {                            // cột sáng mềm mép: nhiều dải dọc chồng nhau, mờ dần lên trên
    const a = w.byId[m.by], C = mau(w,m.by), p = V.at(a.x,0,40), b = 165*(m.k || 1)*p.s, H = 1150*ra(clamp01(u*4)); g.globalCompositeOperation = 'lighter';
    g.save(); g.translate(p.x,p.y); g.scale(1,San(V)); toa(g,0,0,b*1.7,C.v,.6*e); g.restore();
    for (let i = 0; i < 18; i++) { const r = b*(1-i/18), G = g.createLinearGradient(0,p.y,0,p.y-H); G.addColorStop(0,i > 12 ? C.s : C.v); G.addColorStop(.55,C.v); G.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle = G; g.globalAlpha = .045*e; g.beginPath(); g.moveTo(p.x-r,p.y+r*.2); g.lineTo(p.x-r*.9,p.y-H); g.lineTo(p.x+r*.9,p.y-H); g.lineTo(p.x+r,p.y+r*.2); g.quadraticCurveTo(p.x,p.y+r*.45,p.x-r,p.y+r*.2); g.fill(); }
    for (let i = 0; i < 9; i++) { const x = p.x+Math.sin(i*2.4+w.t*.8)*b*.8, l = 240+90*Math.sin(i*5), y = p.y-((w.t*420+i*173)%900), G = g.createLinearGradient(0,y,0,y-l); G.addColorStop(0,'rgba(0,0,0,0)'); G.addColorStop(.5,C.s); G.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha = .35*e*clamp01((p.y-y+l)/900 < 1 ? 1 : .4); g.fillStyle = G; g.fillRect(x-1.5,y-l,3,l); }
  }

  // Đất lún. Tính thẳng từ giờ, không dùng hạt. Nửa vành phía xa vẽ sau lưng người, nửa gần vẽ đè lên bàn chân nên người trông như lún xuống.
  function lun(g,w,V,m,S,e,sau) {
    if (Canh.la(w)) return Canh.bung(g,w,V,m,S,e,sau);
    const R = mulberry32(S.hat+5), s = w.t-m.t0, b = 175*(m.k || 1), mo = ra(clamp01(s/.1)), x0 = S.x, tam = V.at(x0,0,0), noi = (x,h,z) => V.at(x0+x,h,z), tha = m.bung ? Math.max(0,s-m.bung) : 0;
    const da = (P,mat,canh,day) => { const D = P.map(p => ({x:p.x,y:p.y+day})); g.fillStyle = canh; for (let i = 0; i < P.length; i++) { const j = (i+1)%P.length; g.beginPath(); g.moveTo(P[i].x,P[i].y); g.lineTo(P[j].x,P[j].y); g.lineTo(D[j].x,D[j].y); g.lineTo(D[i].x,D[i].y); g.fill(); } g.fillStyle = mat; g.beginPath(); P.forEach((p,i) => i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y)); g.closePath(); g.fill(); g.strokeStyle = 'rgba(158,174,178,.5)'; g.lineWidth = 1.5; g.stroke(); };
    g.globalAlpha = e;
    if (sau) { for (const [k,col] of [[1,'#1b262a'],[.82,'#0c1316']]) { g.fillStyle = col; g.beginPath(); for (let i = 0; i < 18; i++) { const n = i/18*TAU, q = b*k*mo*(.9+.18*Math.sin(i*2.7+S.hat)), p = noi(Math.cos(n)*q,0,Math.sin(n)*q); i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y); } g.fill(); } }
    for (let i = 0; i < 13; i++) {                        // phiến đá quanh hố: mép trong chúc xuống, mép ngoài vênh lên
      const n = (i+.2*R())/13*TAU, rong = TAU/13*(.36+.1*R()), r0 = b*(.8+.1*R())*mo, r1 = b*(1.16+.26*R())*mo, h = (30+46*R())*mo, P = [[n-rong,r0,0],[n+rong,r0,0],[n+rong*.8,r1,h],[n-rong*.9,r1,h*.8]].map(q => noi(Math.cos(q[0])*q[1],q[2],Math.sin(q[0])*q[1])), gan = (P[0].y+P[1].y)/2 > tam.y+1;
      if (gan === sau) continue; da(P,['#647579','#728488','#59686d'][i%3],'#1f292d',(9+6*R())*tam.s);
    }
    for (let i = 0; i < 13; i++) {                        // mảnh đá: bật lên, treo lơ lửng theo nội lực, rồi văng ra khi hất
      const n = R()*TAU, xa = b*(.75+.8*R()), cao = 90+300*R(), to = 22+30*R(), tre = R()*.08, u = clamp01((s-tre)/.26), quay = (R()-.5)*5, gan = Math.sin(n) < 0; if (gan === sau || u <= 0) continue;
      const v = 380+520*R(), h = cao*ra(u)+Math.sin(w.t*5+i*2)*6*u+(tha ? v*tha-1500*tha*tha : 0), x = Math.cos(n)*(xa+(tha ? 620*tha : 0)), p = noi(x,Math.max(0,h),Math.sin(n)*xa), a = quay*(s+tha*3), c = to*p.s;
      da([[-1,-.5],[.3,-.8],[1,-.1],[.5,.7],[-.7,.6]].map(q => ({x:p.x+(q[0]*Math.cos(a)-q[1]*Math.sin(a))*c, y:p.y+(q[0]*Math.sin(a)+q[1]*Math.cos(a))*c*.8})),'#8a9ca2','#3c4c53',9*p.s);
    }
  }

  // Đất vỡ thật (DC-133): lun cũ có vành phiến đá đều như cánh hoa, đá sáng hơn sàn và treo lơ lửng nên trông giả. Ở đây: nứt dài tẽ nhánh, lòng hố méo, phiến gãy to nhỏ không đều cùng màu sàn,
  // đá văng theo đường ném có trọng lực rồi nằm lại trên sàn, bụi phụt lên rồi tan. m.dap = [[giây từ t0, sức]]: những cú nện sau làm vỡ thêm.
  function lunThat(g,w,V,m,S,e,sau) {
    if (Canh.la(w)) return Canh.bung(g,w,V,m,S,e,sau);
    const R = mulberry32(S.hat+23), s = w.t-m.t0, k = m.k || 1, b = 235*k, gx = S.x+S.d*(m.xa || 0), noi = (x,h,z) => V.at(gx+x,h,z), sc = V.at(gx,0,0).s, D = [[0,1],...(m.dap || [])].filter(d => s >= d[0]), them = D.slice(1).reduce((v,d) => v+d[1]*.22*ra(clamp01((s-d[0])/.12)),0);
    const mo = ra(clamp01(s/.09)), duong = P => { g.beginPath(); P.forEach((p,i) => i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y)); g.closePath(); }, to = (P,c) => { g.fillStyle = c; duong(P); g.fill(); };
    const bui = (x,h,z,r,al) => { const p = noi(x,h,z), q = r*p.s, G = g.createRadialGradient(p.x,p.y,0,p.x,p.y,q); G.addColorStop(0,`rgba(146,158,156,${al})`); G.addColorStop(.55,`rgba(118,131,130,${al*.5})`); G.addColorStop(1,'rgba(100,114,114,0)'); g.fillStyle = G; g.fillRect(p.x-q,p.y-q,q*2,q*2); };
    const vanh = [...Array(26)].map((_,i) => .84+.3*R()+(i%5 === 0 ? .14 : 0));
    g.globalAlpha = e;
    // vết nứt: chạy ra ngoài trong chừng 0,15 giây, to ở gốc, nhọn ở ngọn
    for (let i = 0; i < 12; i++) {
      const n0 = (i+.75*R())/12*TAU, dai = b*(.9+1.5*R()*R()+.25)*(1+them), Q = [[Math.cos(n0)*b*.7,Math.sin(n0)*b*.7]], doan = 7; let n = n0;
      for (let j = 0; j < doan; j++) { n = n0+(n-n0)*.5+(R()-.5)*1.15; const v = dai/doan*(.6+.8*R()), c = Q[Q.length-1]; Q.push([c[0]+Math.cos(n)*v,c[1]+Math.sin(n)*v]); }
      const nh = 2+Math.floor(R()*3), goc = n0+(R() < .5 ? -1 : 1)*(.6+.5*R()), N2 = [Q[nh]]; for (let j = 0; j < 3; j++) { const c = N2[j], v = dai*(.07+.08*R()), a = goc+(R()-.5)*.9; N2.push([c[0]+Math.cos(a)*v,c[1]+Math.sin(a)*v]); }
      const day = 9+9*R(); if (!sau) continue;
      for (const [L,d,tre] of [[Q,day,0],[N2,day*.5,.05]]) {
        const u = clamp01((s-tre)/.15)*(L.length-1); if (u <= 0) continue; const T = [], B = [];
        for (let j = 0; j < L.length && j <= Math.ceil(u); j++) { const f = j > u ? u-(j-1) : 1, p = j ? [L[j-1][0]+(L[j][0]-L[j-1][0])*f,L[j-1][1]+(L[j][1]-L[j-1][1])*f] : L[0], a = L[Math.min(j+1,L.length-1)], c = L[Math.max(0,j-1)], l = Math.hypot(a[0]-c[0],a[1]-c[1]) || 1, r = d*(1-Math.min(j,u)/Math.max(u,1)*.94); T.push(noi(p[0]-(a[1]-c[1])/l*r,0,p[1]+(a[0]-c[0])/l*r*1.6)); B.push(noi(p[0]+(a[1]-c[1])/l*r,0,p[1]-(a[0]-c[0])/l*r*1.6)); }
        g.strokeStyle = 'rgba(134,152,156,.34)'; g.lineWidth = 2*sc; g.beginPath(); B.forEach((p,j) => j ? g.lineTo(p.x,p.y+2) : g.moveTo(p.x,p.y+2)); g.stroke(); to([...T,...B.reverse()],'#0a1012');
      }
    }
    if (sau) {                                             // lòng hố: thành phía xa hắt chút trăng, đáy tối
      const hinh = (q,h) => vanh.map((v,i) => { const n = i/26*TAU; return noi(Math.cos(n)*b*v*q*mo,h,Math.sin(n)*b*v*q*mo); }), P = hinh(1,0), y0 = Math.min(...P.map(p => p.y)), y1 = Math.max(...P.map(p => p.y)), G = g.createLinearGradient(0,y0,0,y1+1);
      G.addColorStop(0,'#4b5b5f'); G.addColorStop(.3,'#26323a'); G.addColorStop(.62,'#0d1417'); G.addColorStop(1,'#090e10'); g.fillStyle = G; duong(P); g.fill();
      g.save(); duong(P); g.clip(); to(hinh(.74,-16).map(p => ({x:p.x,y:p.y+5*sc})),'#0a1013'); g.strokeStyle = 'rgba(8,13,15,.7)'; for (let i = 0; i < 13; i++) { const n = R()*Math.PI, p = noi(Math.cos(n)*b*1.1*mo,0,Math.sin(n)*b*1.1*mo), q = noi(Math.cos(n+.1)*b*.6*mo,-14,Math.sin(n+.1)*b*.6*mo); g.lineWidth = (1.5+3*R())*sc; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(q.x,q.y); g.stroke(); } g.restore();
    }
    let n = R()*.4;                                        // phiến gãy quanh miệng hố: rộng hẹp không đều, chỗ có chỗ không, mép trong chúc xuống hố
    while (n < TAU+.1) {
      const rong = .16+.42*R(), bo = R() < .24, r0 = b*(.78+.16*R()), r1 = r0+b*(.2+.42*R()*(1+them)), h = (8+44*R()*R())*(1+them*1.4), j = [R(),R(),R(),R()], x = (a,r,c) => noi(Math.cos(a)*r*mo,c*mo,Math.sin(a)*r*mo), gan = Math.sin(n+rong/2) < 0, mau = ['#4d5d60','#586a6d','#435154','#506165'][Math.floor(R()*4)], cao = gan ? h*.6 : h;
      if (!bo && gan !== sau) { const P = [x(n,r0*(1+.06*j[0]),-12),x(n+rong*.55,r0*(.94+.1*j[1]),-9),x(n+rong,r0*(1+.08*j[2]),-12),x(n+rong*(.8+.2*j[3]),r1*(.86+.14*j[0]),cao*.7),x(n+rong*.42,r1,cao),x(n+rong*.08,r1*(.82+.14*j[1]),cao*.8)], d = (7+7*j[2])*sc;
        to(P.map(p => ({x:p.x+2*sc,y:p.y+d})),'#141c1f'); to(P,mau); g.strokeStyle = 'rgba(168,186,190,.4)'; g.lineWidth = 1.6*sc; g.beginPath(); g.moveTo(P[3].x,P[3].y); g.lineTo(P[4].x,P[4].y); g.lineTo(P[5].x,P[5].y); g.stroke();
        if (j[3] > .5) { g.strokeStyle = 'rgba(12,18,20,.75)'; g.lineWidth = 2*sc; g.beginPath(); g.moveTo(P[1].x,P[1].y); g.lineTo((P[1].x*.4+P[4].x*.6)+6*sc,P[1].y*.4+P[4].y*.6); g.lineTo(P[4].x,P[4].y); g.stroke(); } }
      n += rong*(1+.12*R());
    }
    D.forEach(([t0,suc],c) => {                            // đá văng: hòn nhỏ bay nhanh bay cao, hòn to ì, rơi xuống nảy một cái rồi nằm yên
      const Q = mulberry32(S.hat+97*c+5), so = Math.round(56*suc), GG = 3100;
      for (let i = 0; i < so; i++) {
        const z = Q(), lon = (5+33*z*z*z*z+8*z)*(.75+.25*suc), a = Q()*TAU, nhe = 1.2-.62*z, vx = Math.cos(a)*(130+880*Q())*nhe*(.6+.4*suc), vz = Math.sin(a)*(60+300*Q()), vh = (420+1250*Q())*nhe*(.5+.5*suc), r0 = b*(.15+.6*Q()), tre = Q()*.05, ve = (Q()-.5)*22*nhe, H = [...Array(6)].map((_,j) => [Math.cos(j/6*TAU+Q()*.7)*(.62+.45*Q()),Math.sin(j/6*TAU+Q()*.5)*(.5+.4*Q())]), q = s-t0-tre;
        if (q <= 0 || (Math.sin(a) < 0) === sau) continue;
        const t1 = 2*vh/GG, v2 = vh*.24, t2 = 2*v2/GG, u1 = Math.min(q,t1), u2 = clamp01((q-t1)/t2)*t2, h = q < t1 ? vh*q-GG*q*q/2 : q < t1+t2 ? v2*(q-t1)-GG*(q-t1)**2/2 : 0, X = Math.cos(a)*r0+vx*u1+vx*.35*u2, Z = Math.sin(a)*r0+vz*u1+vz*.35*u2, goc = ve*u1+ve*.4*u2, p = noi(X,h+lon*.35,Z), l = lon*p.s, P = H.map(v => ({x:p.x+(v[0]*Math.cos(goc)-v[1]*Math.sin(goc))*l,y:p.y+(v[0]*Math.sin(goc)+v[1]*Math.cos(goc))*l*.86}));
        if (h < 60) { const d = noi(X,0,Z); g.globalAlpha = .4*e*(1-h/60); g.fillStyle = '#070b0c'; g.beginPath(); g.ellipse(d.x,d.y+1,l*1.05,l*.3,0,0,TAU); g.fill(); g.globalAlpha = e; }
        to(P,lon > 12 ? '#2a363a' : '#39474b'); if (lon > 9) to(P.map(v => ({x:p.x+(v.x-p.x)*.8-l*.08,y:p.y+(v.y-p.y)*.62-l*.22})),['#5b6d71','#66797d','#4f6064'][i%3]);
      }
      for (let i = 0; i < Math.round(30*suc); i++) {       // bụi: lớp sát sàn chạy ra hai bên, lớp giữa phụt lên
        const cot = i%3 === 0, a = Q()*TAU, v = .4+.6*Q(), r0 = 46+70*Q(), song = .7+.8*Q(), q = s-t0; if (q < 0 || q > song || (cot ? !sau : (Math.sin(a) < 0) === sau)) continue; const u = q/song, d = ra(Math.min(1,q/.55));
        cot ? bui((Q()-.5)*b*1.1*(1+d*.5),(90+420*v)*d*suc,0,r0*(.8+1.5*d),.42*(1-u)**1.4) : bui(Math.cos(a)*b*(.5+1.5*v*d),24+46*d*v,Math.sin(a)*b*(.5+.9*v*d),r0*(.7+1.1*d),.36*(1-u)**1.5);
      }
    });
  }

  /* ---------- nhịp ---------- */
  const DUOI = {tran:1, khi:1, an:1, anh:1, ho:1, rong:1, cot:1};     // vẽ sau lưng người
  return {HINH,
    step(w) {
      for (const k in w.sc.flow.sect || {}) if (w.sc.flow.sect[k] === 'caibang' && w.byId[k] && w.sc.flow.banTay !== false) w.byId[k].banTay = true;      // Cái Bang đánh chưởng: bàn tay mở. flow.banTay=false thì vẽ đầu nét tròn như các vai khác (quyết định 13/12: không vẽ bàn tay có ngón)
      (w.sc.flow.phep || []).forEach((m,i) => {
        if (w.t < m.t0-DT*.5 || w.t > m.t1+.02) return; const a = w.byId[m.by], o = doi(w,m.by), L = w._phep ||= {}; let S = L[i];
        if (!S) { const p = m.loai === 'dan' ? a.J[m.part || 'handF'] : m.loai === 'no' || m.loai === 'song' ? o.J[m.part || 'neck'] : a.J.pelvis; S = L[i] = {x:p.x, y:p.y, d:Math.sign(o.x-a.x) || 1, f0:w.frame, hat:(i*97+11)%997, vet:[]}; if (m.giua) { S.x = (a.x+o.x)/2; S.y = a.ground-300; } if (m.sfx) w.sfx(m.sfx,a,m.vol ?? 1); }
        const phat = m.loai === 'dan' ? (m.n > 1 ? null : m.t1-BAY) : (m.loai === 'ho' || m.loai === 'rong') && m.kieu === 'vo' && m.giatlui !== false ? m.t0+(m.den ?? .15)-6/60 : null;
        if (phat != null && !S.lui && w.t >= phat) { S.lui = true; (a._jolt ||= []).push({t:w.t, dir:-S.d, k:.55*(m.k || 1), lui:-S.d*9*(m.k || 1)}); for (let j = 0; j < 7; j++) w.particles.push({type:'dust', x:a.J.footB.x+(w.rng()-.5)*30, y:a.ground-4, vx:-S.d*(120+w.rng()*260), vy:-w.rng()*110, r:8+w.rng()*10, life:.45, max:.45}); }
        if (m.loai === 'anh' && w.step%(m.cach || 4) === 0) { S.vet.push(cloneJ(a.J)); if (S.vet.length > (m.n || 4)) S.vet.shift(); }
        const C = mau(w,m.by), R = w.rng, tan = (x,y,vx,vy,r,l) => w.particles.push({type:'ember', x, y, vx, vy, r, life:l, max:l, color:R() < .5 ? C.s : C.v, g:-160});
        if (m.loai === 'dan' && !S.toi && w.t >= m.t1-DT*.51) {        // khí tới đích: khựng, rung, máy giật như một đòn trúng
          S.toi = true; const p = o.J[m.toi || 'neck'], k = m.k || 1; w._nan = o.id; w.impact(p.x,p.y,{hitstop:m.khung ?? 4, shake:16*k, big:k >= 1},C.v,150*k); w.sfx(m.nen || 'hit',a,k);
          AutoCam.kick(w,S.d > 0 ? 0 : Math.PI,(m.giat ?? 24)*AutoCam.PX); (o._jolt ||= []).push({t:w.t, dir:S.d, k:1.2*k});
        }
        if (m.loai === 'tran' && w.step%3 === 0) tan(a.x+(R()-.5)*330*(m.k || 1),a.ground-R()*20,(R()-.5)*60,-140-R()*320,4+R()*5,.7);
        if ((m.loai === 'ho' || m.loai === 'rong') && w.step%2 === 0) tan(a.x-S.d*R()*180,a.ground-120-R()*330,-S.d*(60+R()*300),-60-R()*160,5+R()*6,.5);
        if (m.loai === 'cot' && w.step%3 === 0) tan(a.x+(R()-.5)*260,a.ground-R()*420,0,-60-R()*80,4+R()*4,.9);
      });
    },
    draw(w,V,duoi) {
      const t = w.t; (w.sc.flow.phep || []).forEach((m,i) => {
        const S = w._phep?.[i]; if (!S || t < m.t0-DT || m.loai !== 'no' && t > m.t1) return; if (!!DUOI[m.loai] !== duoi && m.loai !== 'khi' && m.loai !== 'no' && m.loai !== 'lun') return;
        const u = clamp01((t-m.t0)/(m.t1-m.t0)), e = em(clamp01(Math.min((t-m.t0)/(m.vao ?? .1)+.15,(m.t1-t)/(m.ra ?? .18)))); ctx.save();
        ({tran:() => tran(ctx,w,V,m,u,e), khi:() => khi(ctx,w,V,m,u,e,!duoi), an:() => an(ctx,w,V,m,u,e), no:() => no(ctx,w,V,m,S,duoi), song:() => song(ctx,w,V,m,S,u), dan:() => dan(ctx,w,V,m,S,u), anh:() => anh(ctx,w,V,m,S,e), ho:() => ho(ctx,w,V,m,S,u,e), rong:() => rong(ctx,w,V,m,S,u,e), rao:() => rao(ctx,w,V,m,u,e), cot:() => cot(ctx,w,V,m,u,e), lun:() => (m.that ? lunThat : lun)(ctx,w,V,m,S,e,duoi)})[m.loai]?.(); ctx.restore();
      });
    }};
})();
