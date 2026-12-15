'use strict';
/* ---------- linh thú của phim `flow` ----------
   flow.linh:[{by, loai, kieu, t0, t1, ang, dai, k, pha}]: hình khí rồng, hổ, rắn. Vẽ sau lưng người nên không che đòn.
   loai: 'rong' (rồng vàng) | 'ho' (hổ vàng) | 'ran' (rắn độc)
   kieu: 'lao'  phóng từ người ra theo hướng `ang` (0 là phía đối thủ, dương là chếch lên), tới đối thủ thì vòng ngược lên cao nên đầu không bay khỏi khung
         'quan' cuộn quanh người từ chân lên đầu
         'bo'   trườn sát sàn, tới đối thủ thì ngóc đầu dậy
         'theo' bám theo đường bay của người
   `k` là cỡ, `pha` lệch pha khi vẽ hai con cùng lúc. Hình tính thẳng từ giờ, riêng 'theo' giữ vết trong w._linh. */
const Linh = (() => {
  const MAU = {rong:{v:'#ffb52e', s:'#fff0b0', d:'#b85a00'}, ho:{v:'#ff9d2e', s:'#fff2c4', d:'#5a2600'}, ran:{v:'#43d98a', s:'#d8ffc9', d:'#5b2c9a'}};
  const DAI = {rong:1050, ran:820};
  // khung hình đổi sang tọa độ đang vẽ (đã qua applyCam)
  const kx = (w,x) => (x-W/2-w.cam.x)/w.cam.zoom+w.cam.fx, ky = (w,y) => (y-w.sc.ground-w.cam.y)/(w.cam.zoom*(w.cam.sy || 1))+w.sc.ground+(w.cam.fy || 0);
  const em = u => u*u*(3-2*u);
  function duong(w,m,i) {                          // trả về hàm s → {x,h,z}; s = 0 là đầu, tăng dần về đuôi
    const a = w.byId[m.by], o = w.actors.find(x => x !== a), K = w._linh ||= {}, S = K[i] ||= {x:a.x, h:a.ground-a.J.pelvis.y, d:Math.sign(o.x-a.x) || 1, vet:[], kc:Math.max(230,Math.min(470,Math.abs(o.x-a.x)-40))}, u = (w.t-m.t0)/(m.t1-m.t0), pha = m.pha || 0, L = (m.dai || DAI[m.loai])*(m.k || 1);
    if (m.kieu === 'quan') {
      const vong = 2.3, n0 = w.t*7+pha, lon = em(clamp01(u*2.2)), R = 190*(m.k || 1);
      return {L, at:s => { const v = s/L, n = n0-v*vong*TAU, r = R*(1-.25*v); return {x:a.x+Math.cos(n)*r, h:Math.max(16,(-a.yOff)+lerp(40,560,lon)*(1-v)+20+Math.sin(n+.5)*62), z:Math.sin(n)*r}; }};
    }
    if (m.kieu === 'theo') {
      const p = {x:a.J.pelvis.x, h:a.ground-a.J.pelvis.y}, V = S.vet;
      return {L, at:s => { let d = s+30, q = p; for (const r of V) { const l = Math.hypot(r.x-q.x,r.h-q.h); if (l >= d && l) { const e = d/l, n = Math.sin(s/95-w.t*11+pha)*Math.min(58,s*.3), ux = (r.x-q.x)/l, uh = (r.h-q.h)/l; return {x:lerp(q.x,r.x,e)-uh*n, h:Math.max(14,lerp(q.h,r.h,e)+ux*n), z:70}; } d -= l; q = r; } return {x:q.x, h:q.h, z:70, het:true}; }};
    }
    const bo = m.kieu === 'bo', ang = m.ang || 0, thang = Math.abs(ang) > .6, R = (bo ? 150 : 215)*(m.k || 1), D0 = thang ? 1e9 : S.kc, het = bo ? D0+R*1.45 : D0+R*3.5,
      di = (thang ? m.xa || 1150 : Math.min(m.xa || 1e9,het))*(1-(1-clamp01(u*1.25))**2), cx = Math.cos(ang)*S.d, sx = Math.sin(ang), h0 = bo ? 34 : S.h+30;
    return {L, at:s => {
      const r = di-s, v = Math.max(0,r-D0)/R, f = v ? Math.min(v,bo ? 1.45 : 3.5) : 0, x = Math.min(r,D0)+Math.sin(f)*R, h = (1-Math.cos(f))*R;      // đoạn thẳng rồi cung tròn vòng lên
      const n = Math.sin(r/(bo ? 105 : 125)-w.t*5+pha)*(bo ? 95 : 62)*clamp01((r+L*.2)/260)*clamp01(.15+s/240)*(v ? .35 : 1);
      return bo ? {x:S.x+S.d*x, h:h0+h, z:n+40, het:r < -60} : {x:S.x+cx*x-sx*S.d*n-Math.sin(f)*n*S.d, h:Math.max(24,h0+sx*x+h+Math.cos(ang)*Math.cos(f)*n), z:80, het:r < -60};
    }};
  }
  const hinh = (g,P) => { g.beginPath(); P.forEach(([x,y],i) => i ? g.lineTo(x,y) : g.moveTo(x,y)); g.closePath(); };
  function dauRong(g,C,t) {
    g.fillStyle = C.d; for (let i = 0; i < 7; i++) { const n = 2.35+i*.27, r = 92+18*Math.sin(t*16+i*2); hinh(g,[[-26+Math.cos(n-.16)*34,Math.sin(n-.16)*34],[-26+Math.cos(n)*r,Math.sin(n)*r],[-26+Math.cos(n+.16)*34,Math.sin(n+.16)*34]]); g.fill(); }   // bờm lửa
    g.strokeStyle = C.s; g.lineWidth = 9; g.beginPath(); g.moveTo(-8,-40); g.quadraticCurveTo(-58,-64,-96,-118); g.moveTo(-44,-76); g.lineTo(-40,-112); g.stroke();   // sừng nai
    g.fillStyle = C.v; g.strokeStyle = C.s; g.lineWidth = 4;
    hinh(g,[[-58,-34],[-22,-50],[14,-44],[34,-26],[70,-30],[88,-20],[90,-4],[64,0],[22,-2],[-12,8],[-56,18]]); g.fill(); g.stroke();   // hàm trên
    hinh(g,[[-56,12],[-14,10],[18,28],[62,30],[70,38],[52,50],[6,50],[-40,38]]); g.fill(); g.stroke();                                // hàm dưới
    g.fillStyle = '#ffffff'; for (const [x,y,l] of [[74,-2,20],[52,-1,12],[34,-1,12]]) { hinh(g,[[x-6,y],[x+6,y],[x,y+l]]); g.fill(); } for (const [x,y,l] of [[60,31,17],[40,30,11]]) { hinh(g,[[x-5,y],[x+5,y],[x,y-l]]); g.fill(); }
    g.beginPath(); g.ellipse(14,-27,11,7,-.2,0,TAU); g.fill(); g.fillStyle = '#c01818'; g.beginPath(); g.arc(17,-27,4.5,0,TAU); g.fill();
    g.strokeStyle = C.s; g.lineWidth = 5; for (const s of [0,1]) { const q = Math.sin(t*12+s*2)*18; g.beginPath(); g.moveTo(84,-16+s*6); g.bezierCurveTo(110,-60+q+s*50,40,-96+q+s*120,-60,-70-q+s*120); g.stroke(); }   // râu
  }
  function dauRan(g,C,t) {
    const M = g.createLinearGradient(-20,0,-232,0); M.addColorStop(0,C.d); M.addColorStop(.5,'#2f6f7a'); M.addColorStop(1,C.v); g.fillStyle = M; g.strokeStyle = C.s; g.lineWidth = 4; g.beginPath(); g.moveTo(-18,-34); g.bezierCurveTo(-58,-74,-112,-70,-150,-42); g.bezierCurveTo(-176,-24,-200,-20,-232,-18); g.lineTo(-232,18); g.bezierCurveTo(-196,24,-176,42,-146,66); g.bezierCurveTo(-112,90,-62,72,-30,28); g.closePath(); g.fill(); g.stroke();      // mang bành thuôn vào cổ
    g.strokeStyle = C.v; g.lineWidth = 6; for (const x of [-60,-88,-116,-144]) { g.beginPath(); g.moveTo(x,-44+(-60-x)*.12); g.quadraticCurveTo(x-20,6,x-2,50-(-60-x)*.1); g.stroke(); }
    g.fillStyle = C.v; g.strokeStyle = C.s; g.lineWidth = 4;
    hinh(g,[[-48,-26],[-10,-42],[34,-34],[74,-14],[78,-4],[30,0],[-14,8],[-46,12]]); g.fill(); g.stroke();
    hinh(g,[[-46,8],[-12,10],[24,30],[60,34],[46,46],[0,42],[-40,28]]); g.fill(); g.stroke();
    g.fillStyle = '#ffffff'; for (const x of [62,44]) { hinh(g,[[x-6,-4],[x+6,-4],[x-4,30]]); g.fill(); }                              // nanh độc
    g.fillStyle = '#ffe94a'; g.beginPath(); g.ellipse(18,-22,12,8,.25,0,TAU); g.fill(); g.fillStyle = '#16051f'; g.fillRect(16,-30,4,16);
    const q = Math.sin(t*30)*9; g.strokeStyle = '#ff4d6d'; g.lineWidth = 5; g.beginPath(); g.moveTo(16,16); g.quadraticCurveTo(70,12,104,16+q); g.lineTo(128,4+q); g.moveTo(104,16+q); g.lineTo(128,28+q); g.stroke();
  }
  function net(g,x0,y0,x1,y1,x2,y2,r) {            // vằn hổ: nét cong phình giữa, nhọn hai đầu
    const n = Math.hypot(x2-x0,y2-y0) || 1, ux = -(y2-y0)/n*r, uy = (x2-x0)/n*r; g.beginPath(); g.moveTo(x0,y0); g.quadraticCurveTo(x1+ux,y1+uy,x2,y2); g.quadraticCurveTo(x1-ux,y1-uy,x0,y0); g.fill();
  }
  function thanHo(g,C,t,u) {                       // hổ vồ nhìn nghiêng, đầu ở gốc tọa độ, mặt sang phải
    const q = Math.sin(t*9)*10, G = g.createLinearGradient(60,0,-560,0); G.addColorStop(0,C.v); G.addColorStop(.55,C.v); G.addColorStop(1,'rgba(255,120,20,.12)');
    const chan = (P,r) => { g.lineWidth = r; g.strokeStyle = G; g.beginPath(); g.moveTo(...P[0]); g.quadraticCurveTo(...P[1],...P[2]); g.stroke(); const [x,y] = P[2], h = Math.atan2(y-P[1][1],x-P[1][0]); g.fillStyle = C.v; g.beginPath(); g.ellipse(x,y,r*.82,r*.62,h,0,TAU); g.fill(); g.fillStyle = C.s; for (const c of [-.75,-.25,.25,.75]) { const X = x+Math.cos(h+c)*r*.7, Y = y+Math.sin(h+c)*r*.6; hinh(g,[[X-Math.sin(h+c)*6,Y+Math.cos(h+c)*6],[X+Math.sin(h+c)*6,Y-Math.cos(h+c)*6],[X+Math.cos(h+c+.35)*32,Y+Math.sin(h+c+.35)*32]]); g.fill(); } };
    g.strokeStyle = G; g.lineWidth = 20; g.beginPath(); g.moveTo(-430,-6); g.bezierCurveTo(-520,-40-q,-560,-150,-640,-120+q*2); g.stroke();              // đuôi
    chan([[-410,20],[-480,120],[-620,96+q]],44); chan([[-150,40],[20,190],[236,104-q]],42);                                                     // chân phía xa
    g.fillStyle = G; g.beginPath(); g.moveTo(-40,-62); g.bezierCurveTo(-90,-150,-170,-142,-214,-104); g.bezierCurveTo(-280,-52,-340,-128,-420,-104); g.bezierCurveTo(-486,-84,-500,10,-452,52); g.bezierCurveTo(-410,84,-360,20,-300,8); g.bezierCurveTo(-250,2,-220,92,-160,104); g.bezierCurveTo(-100,110,-60,84,-30,44); g.closePath(); g.fill(); g.strokeStyle = C.s; g.lineWidth = 4; g.stroke();
    chan([[-420,10],[-440,150],[-590,186-q]],54); chan([[-160,50],[-50,236],[190,214+q]],50);                                                     // chân phía gần
    g.fillStyle = C.d; for (let i = 0; i < 9; i++) { const x = -118-i*36; net(g,x,-104+(i > 2 && i < 6 ? 34 : 0),x-26,-46,x-8,-6+i%2*22,11); }                    // vằn lưng
  }
  function dauHo(g,C,t,mo) {                       // đầu hổ gầm, mo: độ há miệng 0..1
    const d = 24*mo, G = g.createLinearGradient(-90,-60,90,40); G.addColorStop(0,C.v); G.addColorStop(1,'#ffc65a');
    g.fillStyle = '#4a0a10'; hinh(g,[[0,2],[84,-6],[78,30+d],[10,34+d]]); g.fill();                                                                // họng
    g.fillStyle = G; g.strokeStyle = C.s; g.lineWidth = 4; g.beginPath(); g.moveTo(-4,8); g.quadraticCurveTo(18,26+d,46,28+d); g.lineTo(76,20+d); g.quadraticCurveTo(88,38+d,66,50+d); g.quadraticCurveTo(20,62+d,-22,44+d*.6); g.lineTo(-36,64+d*.5); g.lineTo(-52,40); g.lineTo(-74,62); g.lineTo(-84,30); g.lineTo(-112,42); g.quadraticCurveTo(-112,-10,-88,-44);
    g.lineTo(-84,-96); g.quadraticCurveTo(-54,-104,-40,-74); g.quadraticCurveTo(-8,-78,18,-58); g.quadraticCurveTo(34,-44,60,-44); g.quadraticCurveTo(92,-44,100,-28); g.quadraticCurveTo(102,-8,84,0); g.quadraticCurveTo(52,8,30,0); g.quadraticCurveTo(10,-2,-4,8); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = C.d; hinh(g,[[-76,-54],[-74,-84],[-52,-72]]); g.fill();                                                                         // lòng tai
    g.fillStyle = '#fff4dc'; g.beginPath(); g.moveTo(96,-18); g.quadraticCurveTo(98,-8,82,-2); g.quadraticCurveTo(54,6,34,-2); g.quadraticCurveTo(52,-24,96,-18); g.fill(); g.beginPath(); g.moveTo(40,32+d); g.lineTo(74,24+d); g.quadraticCurveTo(80,38+d,62,46+d); g.closePath(); g.fill();   // mõm và cằm trắng
    g.fillStyle = '#2a0f00'; hinh(g,[[84,-42],[101,-32],[99,-20],[86,-26]]); g.fill();                                                            // mũi
    g.fillStyle = '#ffffff'; hinh(g,[[66,0],[80,-2],[70,34]]); g.fill(); hinh(g,[[44,2],[53,2],[47,16]]); g.fill(); hinh(g,[[58,28+d],[70,24+d],[68,-2+d]]); g.fill();
    g.fillStyle = '#fffbd0'; hinh(g,[[14,-36],[42,-32],[28,-22]]); g.fill(); g.fillStyle = '#1a0800'; g.beginPath(); g.arc(30,-30,4.5,0,TAU); g.fill(); net(g,2,-46,26,-44,48,-32,6);                    // mắt xếch, mày nặng
    g.fillStyle = C.d; net(g,-34,-74,-22,-56,-14,-38,7); net(g,-10,-72,0,-58,4,-46,6); net(g,-100,-12,-70,-14,-40,-4,8); net(g,-106,14,-74,8,-42,18,8); net(g,-70,40,-54,26,-30,30,7); net(g,-62,-46,-46,-36,-34,-22,7);
    g.strokeStyle = C.s; g.lineWidth = 2.5; for (const y of [-12,0,12]) { g.beginPath(); g.moveTo(62,-8); g.quadraticCurveTo(30,-4+y,-6,4+y*2.4); g.stroke(); }
  }
  // dải sáng thay hình con vật (flow.linhvet): quầng mờ, lõi sáng, hai sợi sáng xoắn quanh, đốm sáng ở đầu; thon dần về đuôi
  function vetSang(g,P,R,C,k,w,mo) {
    const n = P.length-1; g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = g.lineJoin = 'round';
    for (const [b,al,col] of [[2.1,.13,C.v],[1.0,.28,C.v],[.3,.75,C.s]]) for (let j = 0; j < n; j++) {
      const q = R[j], v = j/n; g.globalAlpha = al*mo*(1-v)**.7; g.strokeStyle = col; g.lineWidth = Math.max(2,q.r*b); g.beginPath(); g.moveTo(P[j].x,P[j].y); g.lineTo(P[j+1].x,P[j+1].y); g.stroke();
    }
    for (const f of [0,Math.PI]) { g.beginPath(); for (let j = 0; j <= n; j++) { const q = R[j], o = q.r*.75*Math.sin(j*.32-w.t*16+f); j ? g.lineTo(q.x+q.nx*o,q.y+q.ny*o) : g.moveTo(q.x+q.nx*o,q.y+q.ny*o); } g.globalAlpha = .55*mo; g.strokeStyle = C.s; g.lineWidth = 3*k; g.stroke(); }
    const h = P[0], G = g.createRadialGradient(h.x,h.y,0,h.x,h.y,46*k); G.addColorStop(0,'#ffffff'); G.addColorStop(.35,C.s); G.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha = .9*mo; g.fillStyle = G; g.beginPath(); g.arc(h.x,h.y,46*k,0,TAU); g.fill();
    g.restore();
  }
  function than(g,V,w,m,i,mo) {
    const C = MAU[m.loai], D = duong(w,m,i), rong = m.loai === 'rong', k = m.k || 1, N = 84, P = [];
    for (let j = 0; j <= N; j++) { const q = D.at(D.L*j/N); if (q.het && j > 3) break; const p = V.at(q.x,q.h,q.z); P.push(p); } if (P.length < 4) return;
    const bx = clamp(P[0].x,kx(w,160),kx(w,920))-P[0].x, by = clamp(P[0].y,ky(w,240),ky(w,1640))-P[0].y; if (bx || by) P.forEach((p,j) => { const f = em(clamp01(1-j/40)); p.x += bx*f; p.y += by*f; });      // đầu luôn nằm trong khung
    for (let v = 0; v < 5; v++) for (let j = 1; j < P.length-1; j++) { P[j].x = (P[j-1].x+2*P[j].x+P[j+1].x)/4; P[j].y = (P[j-1].y+2*P[j].y+P[j+1].y)/4; }      // vuốt mềm chỗ gập
    const n = P.length-1, rim = [], R = P.map((p,j) => { const a = P[Math.max(0,j-2)], b = P[Math.min(n,j+2)], d = Math.hypot(b.x-a.x,b.y-a.y) || 1, v = j/n, r = (rong ? 40 : 31)*k*p.s*(v < .08 ? .72+v*3.5 : (1-v)**.85); return {x:p.x, y:p.y, nx:-(b.y-a.y)/d, ny:(b.x-a.x)/d, r, v}; });
    if (w.sc.flow.linhvet) { vetSang(g,P,R,C,k,w,mo); return; }
    const s0 = P[0], s1 = P[Math.min(5,n)], huong = Math.atan2(s0.y-s1.y,s0.x-s1.x), lat = Math.cos(huong) < 0 ? -1 : 1;
    g.lineCap = g.lineJoin = 'round'; g.shadowColor = C.v; g.shadowBlur = 34;
    g.beginPath(); R.forEach((q,j) => j ? g.lineTo(q.x+q.nx*q.r,q.y+q.ny*q.r) : g.moveTo(q.x+q.nx*q.r,q.y+q.ny*q.r)); [...R].reverse().forEach(q => g.lineTo(q.x-q.nx*q.r,q.y-q.ny*q.r)); g.closePath();
    const G = g.createLinearGradient(R[0].x,R[0].y,R[n].x,R[n].y); G.addColorStop(0,C.v); G.addColorStop(1,C.d); g.globalAlpha = .44*mo; g.fillStyle = G; g.fill(); g.globalAlpha = .9*mo; g.strokeStyle = C.s; g.lineWidth = 4*k; g.stroke(); g.shadowBlur = 0;
    for (let j = 1; j < n; j++) { const q = R[j], p = R[j+1], e = -lat;      // vảy, vằn bụng, vây lưng
      g.globalAlpha = .55*mo; g.strokeStyle = rong ? C.s : C.d; g.lineWidth = (rong ? 2.5 : 7)*k*(1-q.v*.6); g.beginPath(); g.moveTo(q.x+q.nx*q.r*.8,q.y+q.ny*q.r*.8); g.quadraticCurveTo(lerp(q.x,p.x,.9),lerp(q.y,p.y,.9),q.x-q.nx*q.r*.8,q.y-q.ny*q.r*.8); if (rong ? j%2 : j%4 === 0) g.stroke();
      if (rong && j%3 === 0) { const l = q.r*1.05+10*k; g.globalAlpha = .85*mo; g.fillStyle = C.s; hinh(g,[[q.x-e*q.nx*-q.r,q.y-e*q.ny*-q.r],[lerp(q.x,p.x,1.6)+e*q.nx*(q.r+l*.6),lerp(q.y,p.y,1.6)+e*q.ny*(q.r+l*.6)],[p.x+e*p.nx*p.r,p.y+e*p.ny*p.r]]); g.fill(); }
      if (rong && ([.2,.25,.54,.59].some(v => j === Math.round(n*v)))) { const l = 104*k, x = q.x-e*q.nx*q.r, y = q.y-e*q.ny*q.r, f = Math.sin(w.t*14+j)*.35; g.globalAlpha = .9*mo; g.strokeStyle = C.v; g.lineWidth = 30*k; const ax = x-e*q.nx*l*.6-q.ny*l*.4*f, ay = y-e*q.ny*l*.6+q.nx*l*.4*f, h = Math.atan2(ay-y,ax-x); g.beginPath(); g.moveTo(x,y); g.lineTo(ax,ay); g.stroke(); g.strokeStyle = C.s; g.lineWidth = 8*k; for (const c of [-.7,0,.7]) { g.beginPath(); g.moveTo(ax,ay); g.lineTo(ax+Math.cos(h+c)*34*k,ay+Math.sin(h+c)*34*k); g.stroke(); } }   // chân và vuốt
    }
    g.globalAlpha = .96*mo; g.save(); g.translate(s0.x,s0.y); g.rotate(huong); g.scale(k*1.15*s0.s,k*1.15*s0.s*lat); (rong ? dauRong : dauRan)(g,C,w.t+(m.pha || 0)); g.restore();
  }
  function ho(g,V,w,m,i,mo) {                      // hổ vồ: đầu lao tới, thân là khí, ba vệt vuốt lúc tới đích
    const a = w.byId[m.by], o = w.actors.find(x => x !== a), S = (w._linh ||= {})[i] ||= {x:a.x, h:a.ground-a.J.pelvis.y, d:Math.sign(o.x-a.x) || 1}, u = clamp01((w.t-m.t0)/(m.t1-m.t0)), lao = em(clamp01(u*1.7)), k = m.k || 1, C = MAU.ho;
    const h = S.h+(m.cao ?? 450)+Math.sin(Math.PI*lao)*60-lao*70, p = V.at(S.x+S.d*lerp(-160,m.xa ?? 210,lao),h,150), q = V.at(S.x+S.d*600,h,150), d = Math.sign(q.x-p.x) || 1, c = k*.82*p.s;
    p.x = d > 0 ? clamp(p.x,Math.min(kx(w,60)+560*c,kx(w,900)),kx(w,1030)-135*c) : clamp(p.x,kx(w,50)+135*c,Math.max(kx(w,1020)-560*c,kx(w,180))); p.y = Math.max(p.y,ky(w,200)+140*c); g.shadowColor = C.v; g.lineCap = g.lineJoin = 'round';
    if (w.sc.flow.linhvet) { g.globalCompositeOperation = 'lighter'; for (const [r,al] of [[150,.16],[70,.32],[26,.8]]) { const G = g.createRadialGradient(p.x,p.y,0,p.x,p.y,r*c); G.addColorStop(0,C.s); G.addColorStop(.4,C.v); G.addColorStop(1,'rgba(0,0,0,0)'); g.globalAlpha = al*mo; g.fillStyle = G; g.beginPath(); g.arc(p.x,p.y,r*c,0,TAU); g.fill(); } for (let j = 1; j <= 3; j++) { g.globalAlpha = .5*mo/j; g.strokeStyle = C.v; g.lineWidth = 34*c/j; g.beginPath(); g.moveTo(p.x,p.y); g.lineTo(p.x-d*j*120*c,p.y+j*18*c); g.stroke(); } g.globalCompositeOperation = 'source-over'; } else {
    g.save(); g.translate(p.x,p.y); g.scale(d*c,c); g.rotate(lerp(-.22,.16,lao)); g.shadowBlur = 18; g.globalAlpha = .34*mo; thanHo(g,C,w.t,u); g.globalAlpha = .62*mo; g.scale(1.35,1.35); dauHo(g,C,w.t,em(clamp01((u-.08)/.25))); g.restore(); }
    const v = clamp01((u-.5)/.3); if (v > 0 && v < 1) { g.globalAlpha = (1-v)*mo; g.strokeStyle = C.s; for (const j of [-1,0,1]) { const b = V.at(o.x-S.d*30+j*62,S.h+170,-20), e = V.at(o.x-S.d*150+j*62,S.h-150,-20); g.lineWidth = 15*(1-v); g.beginPath(); g.moveTo(b.x,b.y); g.quadraticCurveTo(b.x+d*46,(b.y+e.y)/2,lerp(b.x,e.x,Math.min(1,v*1.6)),lerp(b.y,e.y,Math.min(1,v*1.6))); g.stroke(); } }
  }
  return {ghi(w) {                                 // mỗi bước mô phỏng ghi đường bay cho kiểu 'theo', để hình không phụ thuộc số khung đã vẽ
    w.sc.flow.linh.forEach((m,i) => {
      if (m.kieu !== 'theo' || w.t < m.t0-2 || w.t > m.t1) return;
      const a = w.byId[m.by], p = {x:a.J.pelvis.x, h:a.ground-a.J.pelvis.y}, V = ((w._linh ||= {})[i] ||= {vet:[]}).vet, c = V[0];
      if (!c || Math.hypot(p.x-c.x,p.h-c.h) > 8) { V.unshift(p); if (V.length > 200) V.pop(); }
    });
  }, draw(w,V) {
    (w.sc.flow.linh || []).forEach((m,i) => {
      if (w.t < m.t0 || w.t > m.t1) return;
      const mo = em(clamp01(Math.min((w.t-m.t0)/.09,(m.t1-w.t)/.24)))*(m.mo ?? 1); if (mo <= 0) return;
      ctx.save(); (m.loai === 'ho' ? ho : than)(ctx,V,w,m,i,mo); ctx.restore();
    });
  }};
})();
