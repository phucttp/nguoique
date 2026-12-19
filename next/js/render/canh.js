'use strict';
/* BỐI CẢNH SÁNG: thay rừng trúc tối. flow.canh = 'cat' (sa mạc) | 'song' (bãi sông cạn) | 'tuyet' (núi tuyết) | 'lang' (sân làng) | 'kinh' (kinh thành) | 'noc' (nóc nhà) | 'vodang' (sân điện trên đỉnh núi). Phim không ghi thì giữ rừng trúc.
   Luật màu: nền nhạt và ít bão hòa hơn người, để Xanh và Đỏ là hai mảng đậm nhất khung. Không sương. */
const Canh = (() => {
  const la = w => !!w?.sc.flow?.canh, bam = (a,b = 0,c = 0) => { const s = Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453; return s-Math.floor(s); };
  const doc = (g,y0,y1,M) => { const G = g.createLinearGradient(0,y0,0,y1); M.forEach((c,i) => G.addColorStop(Array.isArray(c) ? c[0] : i/(M.length-1),Array.isArray(c) ? c[1] : c)); return G; };
  const BO = {
    cat:  {bui:'#f6e2b6', da:'#8a5a30', nut:'96,58,26', troi:['#2c7ea6','#63b1c1','#e6d3a3','#ffdf9c'], dat:[[0,'#efd095'],[.16,'#e2b873'],[.5,'#c99450'],[1,'#7d4f28']], mat:'#fffbe6', quang:'255,240,190', R:120},
    song: {bui:'#ffffff', da:'#e9f6f8', nut:null, troi:['#6d93c4','#b9c4dc','#fbd3b4','#ffedc6'], dat:[[0,'#ffeccb'],[.12,'#e3dccb'],[.42,'#9fc0bf'],[1,'#3f7180']], mat:'#fffdf0', quang:'255,232,190', R:95},
    tuyet:{bui:'#ffffff', da:'#a9bfda', nut:'92,120,160', troi:['#5f7fb0','#9db7d8','#dbe6f2','#f7f3ea'], dat:[[0,'#f6f9fd'],[.2,'#e6eef7'],[.55,'#c9d7e8'],[1,'#7d93b4']], mat:'#ffffff', quang:'255,250,235', R:80},
    lang: {bui:'#f3e6c8', da:'#8d6b45', nut:'104,74,42', troi:['#4f9ccf','#9fd0e4','#dcecdc','#fdf3cf'], dat:[[0,'#c9cf92'],[.1,'#d9c997'],[.3,'#d4b683'],[.6,'#bf9a68'],[1,'#7a5a38']], mat:'#fffef0', quang:'255,250,215', R:85},
    kinh: {bui:'#f2ebe0', da:'#8f8a88', nut:'70,64,70', cung:true, troi:['#5c86b8','#a9bfd6','#f2d8bd','#ffe7bf'], dat:[[0,'#efe4d2'],[.2,'#dcd0c0'],[.55,'#bfb3a8'],[1,'#6f676a']], mat:'#fffbe8', quang:'255,236,195', R:95},
    vodang:{bui:'#eef0ee', da:'#8f949c', nut:'60,66,78', cung:true, troi:['#4f86bf','#93bfdd','#dfe9ea','#fff0d2'], dat:[[0,'#e9ebe6'],[.2,'#d6dad8'],[.55,'#b4bcc2'],[1,'#626d7c']], mat:'#fffdf0', quang:'255,246,214', R:88},
    noc:  {bui:'#efe6ea', da:'#6d6a80', nut:'52,48,70', cung:true, troi:['#54629c','#a58fb8','#f6b79a','#ffe0a6'], dat:[[0,'#b7aebd'],[.25,'#a39cb0'],[.6,'#827d98'],[1,'#474463']], mat:'#fff6d6', quang:'255,214,160', R:130},
  };
  // dãy núi lặp vô tận theo chiều ngang: hàm chiều cao cộng từ vài sóng, không cần tranh vẽ sẵn
  function day(g,hy,dx,mau,cao,f,seed,kieu) {
    const HH = []; g.fillStyle = mau; g.beginPath(); g.moveTo(-20,hy+4);
    for (let x = -20; x <= W+20; x += 4) { const u = (x+dx)*f+seed; let h;
      if (kieu === 'ban') { const i = Math.floor(u), v = u-i, c = bam(i,seed); h = c < .42 ? .1 : (.45+.55*c)*clamp01(Math.min(v-.08,.92-v)*9)+.03*Math.sin(u*31)+.1; }        // núi mặt bàn
      else if (kieu === 'karst') { h = 0; const i = Math.floor(u); for (let k = i-1; k <= i+1; k++) { const c = k+.2+.6*bam(k,seed), r = .34+.3*bam(k,seed,2), d = (u-c)/r; if (Math.abs(d) < 1) h = Math.max(h,(.35+.65*bam(k,seed,3))*Math.pow(1-Math.pow(Math.abs(d),2.6),.62)); } h += .05; }
      else if (kieu === 'nhon') { const i = Math.floor(u), a = .3+.7*bam(i,seed), b = .3+.7*bam(i+1,seed), v = u-i; h = v < .5 ? lerp(a,.22,v*2) : lerp(.22,b,v*2-1); h += .05*Math.sin(u*17)+.03*Math.sin(u*41); }
      else h = .5+.32*Math.sin(u*2)+.18*Math.sin(u*4.7+1);
      HH.push(h); g.lineTo(x,hy-h*cao); }
    g.lineTo(W+20,hy+4); g.closePath(); g.fill(); if (cao < 0) return;
    for (let i = 2; i < HH.length-2; i++) { const d = (HH[i+2]-HH[i-2])*cao/16, h = HH[i]*cao, x = -20+i*4, q = .5+.5*bam(Math.floor((x+dx)/9),seed), G = clamp01(Math.abs(d)*.55); if (Math.abs(d) < .12) continue; g.fillStyle = d > 0 ? `rgba(58,52,92,${.17*G*q})` : `rgba(255,246,214,${.26*G*q})`; g.fillRect(x,hy-h,4,h*(.35+.5*q)); }      // nắng từ bên phải
    if (kieu === 'ban') { g.fillStyle = 'rgba(120,72,44,.1)'; for (let j = 1; j < 5; j++) HH.forEach((h,i) => { const y = .17*j+.01*Math.sin(i*.2+j); if (h > y+.04) g.fillRect(-20+i*4,hy-y*cao,4,4); }); }                // vân đá
  }
  // mái cong: hai đầu hết lên, có bờ nóc. (x,y) là giữa mép dưới mái, r nửa bề rộng, h cao
  function mai(g,x,y,r,h,mau,bo) {
    g.fillStyle = mau; g.beginPath(); g.moveTo(x-r*1.06,y-h*.2); g.quadraticCurveTo(x-r*.8,y+h*.04,x-r*.55,y); g.lineTo(x+r*.55,y); g.quadraticCurveTo(x+r*.8,y+h*.04,x+r*1.06,y-h*.2); g.quadraticCurveTo(x+r*.66,y-h*.3,x+r*.52,y-h); g.lineTo(x-r*.52,y-h); g.quadraticCurveTo(x-r*.66,y-h*.3,x-r*1.06,y-h*.2); g.fill();
    if (bo) { g.fillStyle = bo; g.fillRect(x-r*.56,y-h*1.1,r*1.12,h*.16); for (const d of [-1,1]) { g.beginPath(); g.arc(x+d*r*.56,y-h*1.08,h*.13,0,TAU); g.fill(); } } }
  let RU = 0, TG = 0;                                                     // độ rung của đất và đồng hồ của khung đang vẽ: cây, đèn, chim dùng chung
  const lap = (dx,o,f) => { for (let i = Math.floor(dx/o)-1; i < (dx+W)/o+1; i++) f(i,i*o-dx); };      // rải đều theo chiều ngang, trôi theo máy
  function tranh(g,x,y,k,i) {                                              // nhà tranh
    const r = (105+40*bam(i,50))*k, h = r*.62; g.fillStyle = '#e6cfa3'; g.fillRect(x-r*.72,y-h,r*1.44,h); g.fillStyle = '#8a6a48'; g.fillRect(x-r*.14,y-h*.72,r*.32,h*.72); g.fillRect(x+r*.34,y-h*.66,r*.2,h*.3); for (const d of [-.72,-.3,.28,.68]) g.fillRect(x+r*d,y-h,r*.045,h);
    g.fillStyle = '#c29a5c'; g.beginPath(); g.moveTo(x-r*1.02,y-h*.82); g.quadraticCurveTo(x-r*.7,y-h*1.35,x-r*.5,y-h*1.95); g.quadraticCurveTo(x,y-h*2.1,x+r*.5,y-h*1.95); g.quadraticCurveTo(x+r*.7,y-h*1.35,x+r*1.02,y-h*.82); g.fill(); g.fillStyle = '#dcb877'; g.beginPath(); g.moveTo(x-r*.5,y-h*1.95); g.quadraticCurveTo(x,y-h*2.1,x+r*.5,y-h*1.95); g.lineTo(x+r*.56,y-h*1.8); g.lineTo(x-r*.56,y-h*1.8); g.fill(); }
  function cay(g,x,y,k,i) { const h = (190+90*bam(i,60))*k, lac = RU*.055+.014*Math.sin(TG*1.4+i); g.fillStyle = '#8c7350'; g.fillRect(x-6*k,y-h*.6,12*k,h*.6); for (const [a,b,r,c] of [[0,-.82,.34,'#7fae74'],[-.26,-.62,.26,'#8dba7e'],[.27,-.64,.27,'#74a46b'],[.04,-.95,.22,'#9bc688']]) { g.fillStyle = c; g.beginPath(); g.arc(x+(a-lac*b*(1+r))*h,y+b*h,r*h*.8,0,TAU); g.fill(); }
    g.fillStyle = 'rgba(255,255,214,.28)'; g.beginPath(); g.ellipse(x+(.14+lac)*h,y-.95*h,.15*h,.1*h,.5,0,TAU); g.ellipse(x+(.33+lac)*h,y-.74*h,.12*h,.08*h,.5,0,TAU); g.fill();
    if (Math.abs(RU) > .25) { g.fillStyle = '#86b06e'; for (let q = 0; q < 7; q++) { const u = (TG*.5+bam(i,q))%1; g.globalAlpha = 1-u; g.beginPath(); g.ellipse(x+(bam(q,i)-.5)*h*.9+20*Math.sin(u*9+q),y-h*.8*(1-u),5*k,2.6*k,u*7,0,TAU); g.fill(); } g.globalAlpha = 1; } }
  function thanh(g,hy,dx,k) {                                              // tường thành, cổng lầu ba tầng, đèn lồng
    lap(dx*.5,520*k,(i,x) => { const n = 2+Math.floor(bam(i,70)*3); for (let q = 0; q < n; q++) { const r = (130-24*q)*k, y = hy-(150+q*74)*k; g.fillStyle = '#d9c6c2'; g.fillRect(x-r*.66,y-4,r*1.32,60*k); mai(g,x,y,r,44*k,'#a9b1c4'); } });
    const tw = 168*k; g.fillStyle = '#d8c3b2'; g.fillRect(0,hy-tw,W,tw); g.fillStyle = '#c5ac9b'; g.fillRect(0,hy-tw,W,12*k); lap(dx,62*k,(i,x) => { g.fillStyle = '#d8c3b2'; g.fillRect(x,hy-tw-24*k,36*k,26*k); }); g.fillStyle = 'rgba(150,120,108,.22)'; for (let j = 1; j < 6; j++) lap(dx+(j&1)*40*k,96*k,(i,x) => g.fillRect(x,hy-tw+j*27*k,74*k,3));
    lap(dx-300,1500*k,(i,x) => { const r = 235*k; g.fillStyle = '#cbb3a2'; g.fillRect(x-r,hy-tw-40*k,r*2,tw+40*k); g.fillStyle = '#7b6064'; g.beginPath(); g.moveTo(x-62*k,hy); g.lineTo(x-62*k,hy-96*k); g.arc(x,hy-96*k,62*k,Math.PI,0); g.lineTo(x+62*k,hy); g.fill();
      for (let q = 0; q < 3; q++) { const R = (250-52*q)*k, y = hy-tw-(96+q*104)*k; g.fillStyle = '#eadbc6'; g.fillRect(x-R*.74,y-4,R*1.48,64*k); g.fillStyle = '#a7716a'; for (let c = -3; c <= 3; c++) g.fillRect(x+c*R*.23-5*k,y,10*k,60*k); mai(g,x,y,R,60*k,'#6f8590',q === 2 ? '#d9b56a' : null); }
      for (const d of [-1,1]) { const lx = x+d*150*k+(RU*13+3*Math.sin(TG*1.6+d))*k, ly = hy-112*k; g.fillStyle = '#e08a4e'; g.beginPath(); g.ellipse(lx,ly,17*k,21*k,0,0,TAU); g.fill(); g.fillStyle = '#ffd98c'; g.fillRect(lx-9*k,ly-24*k,18*k,5*k); g.fillRect(lx-9*k,ly+19*k,18*k,5*k); } }); }
  function pho(g,hy,dx,k) {                                                // biển mái nhà phía dưới, tháp chùa xa
    lap(dx*.35,900*k,(i,x) => { for (let q = 0; q < 5; q++) { const r = (92-13*q)*k, y = hy-(110+q*66)*k; g.fillStyle = '#cfa9b0'; g.fillRect(x-r*.55,y-2,r*1.1,72*k); mai(g,x,y,r,32*k,'#a98fa9'); } g.fillStyle = '#a98fa9'; g.fillRect(x-3*k,hy-470*k,6*k,70*k); });
    [['#b99ab4','#d2a9ae',.6,96,230],['#957fa4','#c39a9f',.95,52,280]].forEach(([m,t,v,cao,o],j) => lap(dx*v+j*90,o*k,(i,x) => { const r = (120+50*bam(i,j,80))*k, y = hy-(cao+34*bam(i,j,81))*k; g.fillStyle = t; g.fillRect(x-r*.7,y-2,r*1.4,hy-y+4); g.fillStyle = '#ffe2a0'; if (bam(i,j,82) > .4) g.fillRect(x-r*.2,y+10*k,15*k,18*k); mai(g,x,y,r,52*k,m); })); }
  // Võ Đang: núi nhọn nổi trên biển mây, điện hai tầng mái trên bệ đá, bậc thang, lan can đá
  function may(g,hy,dx,k,y0,al,seed) { g.globalAlpha = al; g.fillStyle = '#fdfdfb'; g.beginPath(); g.moveTo(-40,hy+6); for (let x = -40; x <= W+40; x += 8) { const u = x+dx+TG*(5+3*seed); g.lineTo(x,hy-(y0+20*Math.abs(Math.sin(u*.011+seed))+12*Math.abs(Math.sin(u*.027+seed*2))+6*Math.abs(Math.sin(u*.06)))*k); } g.lineTo(W+40,hy+6); g.fill(); g.globalAlpha = 1; }
  function dien(g,hy,dx,k) {
    day(g,hy,dx*.3,'#b4c8da',560*k,.0041,21,'nhon'); may(g,hy,dx*.35,k,150,.75,1); day(g,hy,dx*.55,'#8fabc2',380*k,.0056,27,'nhon'); may(g,hy,dx*.6,k,92,.85,2);
    lap(dx-120,1700*k,(i,x) => { const be = 66*k, r = 330*k;
      g.fillStyle = '#c9cdcb'; g.fillRect(x-r*1.06,hy-be,r*2.12,be); g.fillStyle = '#e6e8e3'; g.fillRect(x-r*1.1,hy-be-9*k,r*2.2,11*k); g.fillStyle = '#b1b8ba'; for (let j = 0; j < 5; j++) g.fillRect(x-(78+j*7)*k,hy-be+j*13*k+4*k,(156+j*14)*k,5*k);       // bệ đá, bậc thang
      g.fillStyle = '#ecdcc0'; g.fillRect(x-r*.84,hy-be-160*k,r*1.68,152*k); g.fillStyle = '#7f5d52'; for (const d of [-.8,-.5,-.2,.2,.5,.8]) g.fillRect(x+(d*r)-8*k,hy-be-160*k,16*k,152*k); g.fillStyle = '#5d4a4c'; g.fillRect(x-r*.16,hy-be-118*k,r*.32,110*k);
      for (const d of [-.65,-.35,.35,.65]) { g.fillStyle = '#c9a877'; g.fillRect(x+d*r-25*k,hy-be-112*k,50*k,64*k); g.strokeStyle = '#8c6a4f'; g.lineWidth = 2.5*k; g.beginPath(); for (let q = -2; q < 3; q++) { g.moveTo(x+d*r+q*11*k,hy-be-112*k); g.lineTo(x+d*r+q*11*k,hy-be-48*k); } g.moveTo(x+d*r-25*k,hy-be-80*k); g.lineTo(x+d*r+25*k,hy-be-80*k); g.stroke(); }
      mai(g,x,hy-be-146*k,r*1.06,78*k,'#4f7d7c'); g.strokeStyle = 'rgba(224,240,232,.24)'; g.lineWidth = 3*k; g.beginPath(); for (let q = -8; q <= 8; q++) { g.moveTo(x+q*r*.066,hy-be-222*k); g.lineTo(x+q*r*.1,hy-be-152*k); } g.stroke();
      g.fillStyle = '#ecdcc0'; g.fillRect(x-r*.5,hy-be-274*k,r,54*k); g.fillStyle = '#7f5d52'; for (const d of [-.46,-.18,.18,.46]) g.fillRect(x+d*r-6*k,hy-be-274*k,12*k,54*k); g.fillStyle = '#39424e'; g.fillRect(x-40*k,hy-be-268*k,80*k,36*k); g.fillStyle = '#e8c676'; g.fillRect(x-32*k,hy-be-261*k,64*k,22*k);
      mai(g,x,hy-be-262*k,r*.74,78*k,'#5c8c88','#e3c170'); g.strokeStyle = 'rgba(224,240,232,.24)'; g.beginPath(); for (let q = -6; q <= 6; q++) { g.moveTo(x+q*r*.058,hy-be-338*k); g.lineTo(x+q*r*.09,hy-be-268*k); } g.stroke(); });
    lap(dx*1.15+430,1700*k,(i,x) => { for (let q = 0; q < 5; q++) { const r = (74-11*q)*k, y = hy-(86+q*58)*k; g.fillStyle = '#e2d7c4'; g.fillRect(x-r*.56,y-2,r*1.12,62*k); mai(g,x,y,r,28*k,'#5f8a88'); } });
    may(g,hy,dx*1.2,k,10,.9,3); g.fillStyle = '#dfe2de'; lap(dx*1.5,92*k,(i,x) => { g.fillRect(x-8*k,hy-62*k,16*k,64*k); g.beginPath(); g.arc(x,hy-66*k,9*k,0,TAU); g.fill(); }); g.fillRect(0,hy-48*k,W,9*k); g.fillStyle = '#c3c9c8'; g.fillRect(0,hy-36*k,W,38*k); g.fillStyle = '#dfe2de'; lap(dx*1.5,92*k,(i,x) => g.fillRect(x+18*k,hy-29*k,56*k,22*k)); }
  function ve(w,V,F) {
    const ten = w.sc.flow.canh, B = BO[ten], g = ctx, m = g.getTransform(), far = -2600, y = V.at(V.cx+far*V.sn,0,-far*V.cn).y, z = m.d, hy = m.b*V.mid+m.d*y+m.f, t = w.scene?.t ?? w.t, dx = w.cam.fx*.12+V.yaw*260, k = 1+(z-1)*.25; RU = Dat.rung(w); TG = t;
    g.save(); g.setTransform(1,0,0,1,0,0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.fillStyle = doc(g,hy-1250*k,hy,B.troi); g.fillRect(0,0,W,Math.max(0,hy)+4);
    const sx = 720-dx*.12, sy = hy-(ten === 'song' ? 250 : 430)*k, R = B.R*k, Q = g.createRadialGradient(sx,sy,R*.6,sx,sy,R*5.5);
    Q.addColorStop(0,`rgba(${B.quang},.8)`); Q.addColorStop(.3,`rgba(${B.quang},.28)`); Q.addColorStop(1,`rgba(${B.quang},0)`); g.fillStyle = Q; g.fillRect(0,0,W,Math.max(0,hy)); g.fillStyle = B.mat; g.beginPath(); g.arc(sx,sy,R,0,TAU); g.fill();
    g.fillStyle = 'rgba(255,255,255,.34)'; for (let i = 0; i < 7; i++) { const x = ((bam(i,1)*1700-dx*.2+t*5)%1700+1700)%1700-300, yy = hy-(560+620*bam(i,2))*k, r = 120+190*bam(i,3); g.beginPath(); g.ellipse(x,yy,r,7+9*bam(i,4),0,0,TAU); g.ellipse(x+r*.3,yy-11,r*.5,8+7*bam(i,5),0,0,TAU); g.fill(); }   // mây dải
    if (ten === 'cat') { day(g,hy,dx*.5,'#e9cfae',210*k,.0042,3,'ban'); day(g,hy,dx*.9,'#dcb48c',150*k,.0058,8,'ban'); day(g,hy,dx*1.4,'#f0d39c',74*k,.0046,1); day(g,hy,dx*2,'#e4bd80',42*k,.0062,5); }
    if (ten === 'song') { day(g,hy,dx*.4,'#cdcbd9',330*k,.0048,2,'karst'); day(g,hy,dx*.8,'#a6b3cc',250*k,.0061,9,'karst'); day(g,hy,dx*1.4,'#8399b5',120*k,.0083,14,'karst'); }
    if (ten === 'tuyet') { day(g,hy,dx*.4,'#b9cbe2',430*k,.0036,4,'nhon'); day(g,hy,dx*.8,'#9ab2d1',270*k,.0052,11,'nhon'); g.fillStyle = '#5d7898';
      for (let i = Math.floor(dx*1.5/46)-1; i < (dx*1.5+W)/46+1; i++) { const x = i*46-dx*1.5+bam(i,6)*30, h = (46+74*bam(i,7))*k; if (bam(i,8) < .3) continue; for (let q = 0; q < 3; q++) { g.beginPath(); g.moveTo(x,hy-h+q*h*.22); g.lineTo(x-h*(.14+.07*q),hy-h*.52+q*h*.27); g.lineTo(x+h*(.14+.07*q),hy-h*.52+q*h*.27); g.fill(); } } }
    if (ten === 'lang') { day(g,hy,dx*.4,'#b9d3c6',260*k,.0034,6); day(g,hy,dx*.7,'#a2c5a2',150*k,.0049,12); lap(dx,330*k,(i,x) => { if (bam(i,51) > .3) cay(g,x+150*k,hy+2,k,i); if (bam(i,52) > .25) tranh(g,x+60*bam(i,53),hy+4,k,i); else { g.fillStyle = '#dcbc74'; g.beginPath(); g.ellipse(x,hy+4,62*k,104*k,0,Math.PI,TAU); g.fill(); } });
      g.fillStyle = '#b28f5e'; lap(dx*1.3,26*k,(i,x) => g.fillRect(x,hy-(40+10*bam(i,54))*k,6*k,52*k)); g.fillRect(0,hy-30*k,W,4*k); g.fillRect(0,hy-12*k,W,4*k); }
    if (ten === 'kinh') thanh(g,hy,dx,k);
    if (ten === 'noc') pho(g,hy,dx,k);
    if (ten === 'vodang') dien(g,hy,dx,k);
    g.fillStyle = doc(g,hy,hy+1250*k,B.dat); g.fillRect(0,hy,W,H-hy+10);
    if (ten === 'song') { const G = g.createRadialGradient(0,0,0,0,0,1); G.addColorStop(0,'rgba(255,250,225,.75)'); G.addColorStop(1,'rgba(255,250,225,0)'); g.save(); g.translate(sx,hy); g.scale(230*k,330*k); g.fillStyle = G; g.beginPath(); g.arc(0,0,1,0,Math.PI); g.fill(); g.restore(); }   // nắng rọi trên nước
    if (ten === 'song') { g.globalAlpha = .34; day(g,hy,dx*.4,'#cdcbd9',-250*k,.0048,2,'karst'); day(g,hy,dx*.8,'#a6b3cc',-180*k,.0061,9,'karst'); day(g,hy,dx*1.4,'#8399b5',-86*k,.0083,14,'karst'); g.globalAlpha = 1; }      // núi soi xuống sông
    const G = g.createLinearGradient(0,hy-70*k,0,hy+110*k); G.addColorStop(0,'rgba(255,248,228,0)'); G.addColorStop(.4,'rgba(255,248,228,.3)'); G.addColorStop(1,'rgba(255,248,228,0)'); g.fillStyle = G; g.fillRect(0,hy-70*k,W,180*k);      // hơi sáng ở chân trời, không phải sương
    const D = w._dat, sc = D ? w.t-D.chim : 9; if (sc >= 0 && sc < 4) { g.strokeStyle = 'rgba(52,48,74,.75)'; g.lineWidth = 3.5; g.lineCap = 'round'; g.beginPath(); for (let i = 0; i < 11; i++) { const u = sc-.25*bam(i,62), d = bam(i,61) < .5 ? -1 : 1, x = W/2+(bam(i,63)-.5)*620+d*u*(120+170*bam(i,64)), yy = hy-60*k-u*(230+150*bam(i,65)), q = 12+8*bam(i,66), c = Math.sin(t*17+i*2)*q*.7; if (u <= 0) continue; g.moveTo(x-q,yy-c); g.quadraticCurveTo(x-q*.3,yy-3,x,yy); g.quadraticCurveTo(x+q*.3,yy-3,x+q,yy-c); } g.stroke(); }      // đất rung: chim hoảng bay lên
    g.restore();
    // chi tiết nằm trên mặt đất thật, trôi đúng theo máy
    const trong = o => o.s > .3 && o.s < 7 && o.y > y+2; g.save(); g.lineCap = 'round';
    const SAN = {cat:['rgba(120,78,36,.3)','rgba(255,244,214,.5)'], tuyet:['rgba(120,148,190,.26)','rgba(255,255,255,.9)'], lang:['rgba(96,68,38,.32)','rgba(255,240,206,.4)'], kinh:['rgba(84,74,80,.24)','rgba(255,252,244,.34)'], noc:['rgba(44,38,66,.26)','rgba(240,230,244,.26)'], vodang:['rgba(70,80,94,.22)','rgba(255,255,252,.36)']}[ten] || [];
    SAN.forEach((mau,q) => { g.fillStyle = mau; g.beginPath(); for (let i = Math.floor((V.cx-1300)/64); i < (V.cx+1300)/64; i++) for (let j = -7; j < 8; j++) { const o = V.at((i+bam(i,j,90+q))*64,0,(j+bam(i,j,92+q))*104); if (!trong(o)) continue; const r = (1.3+2.4*bam(i,j,94+q))*o.s; g.moveTo(o.x+r*1.7,o.y); g.ellipse(o.x,o.y,r*1.7,r*.6,0,0,TAU); } g.fill(); });      // hạt sạn
    if (ten === 'cat') {
      for (let j = -9; j < 22; j++) { const s = j*105+30*bam(j,3); for (const [mau,lech] of [['rgba(140,92,44,.3)',0],['rgba(255,240,200,.42)',9]]) { let mo = false; g.strokeStyle = mau; g.beginPath();
        for (let x = V.cx-1700; x <= V.cx+1700; x += 34) { const o = V.at(x,0,s+26*Math.sin(x*.0062+j*1.9)+15*Math.sin(x*.017+j*.8)+lech); if (!trong(o) || bam(Math.floor(x/240+j*.37),j,5) < .3) { mo = false; continue; } if (mo) g.lineTo(o.x,o.y); else { g.moveTo(o.x,o.y); mo = true; } g.lineWidth = Math.min(6,2.6*o.s); } g.stroke(); } }
      for (let i = Math.floor((V.cx-1800)/300); i < (V.cx+1800)/300; i++) for (let j = -2; j < 7; j++) { if (bam(i,j,40) < .6) continue; const o = V.at((i+bam(i,j,41))*300,0,(j+bam(i,j,42))*300+(j < 1 ? -420 : 260)); if (!trong(o)) continue; const r = (10+22*bam(i,j,43))*o.s;
        g.fillStyle = 'rgba(110,70,36,.35)'; g.beginPath(); g.ellipse(o.x-r*.5,o.y+2,r*1.5,r*.26,0,0,TAU); g.fill(); g.fillStyle = '#b98a5c'; g.beginPath(); g.moveTo(o.x-r,o.y); g.lineTo(o.x-r*.7,o.y-r*.62); g.lineTo(o.x+r*.1,o.y-r*.85); g.lineTo(o.x+r*.85,o.y-r*.4); g.lineTo(o.x+r,o.y); g.fill(); g.fillStyle = '#e2bd8d'; g.beginPath(); g.moveTo(o.x-r*.1,o.y-r*.5); g.lineTo(o.x+r*.1,o.y-r*.85); g.lineTo(o.x+r*.85,o.y-r*.4); g.lineTo(o.x+r*.5,o.y-r*.2); g.fill(); }
    } else if (ten === 'song') {
      for (let j = -9; j < 22; j++) for (let i = Math.floor((V.cx-1800)/190); i < (V.cx+1800)/190; i++) { const q = bam(i,j,21); if (q < .35) continue; const x = (i+bam(i,j,22))*190+14*Math.sin(t*1.3+i+j), o = V.at(x,0,j*120+bam(i,j,23)*110); if (!trong(o)) continue; const nh = .5+.5*Math.sin(t*2.1+q*40); g.fillStyle = q > .7 ? `rgba(255,252,236,${.2+.4*nh})` : 'rgba(48,96,112,.2)'; g.beginPath(); g.ellipse(o.x,o.y,(30+60*q)*o.s*(.7+.3*nh),Math.max(1.2,2.4*o.s),0,0,TAU); g.fill(); }
      for (const a of w.actors) for (const c of ['footF','footB']) { const f = a.J[c], h = a.ground-f.y; if (h > 60) continue; const o = V.at(f.x,0,c === 'footF' ? -30 : 30); for (let n = 0; n < 3; n++) { const u = (t*.9+n/3+(c === 'footF' ? 0 : .17))%1; g.strokeStyle = `rgba(255,255,255,${.6*(1-u)*(1-h/60)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(o.x,o.y,24+95*u,(24+95*u)*.2,0,0,TAU); g.stroke(); } }
    } else if (ten === 'lang') {
      for (const c of [-210,-60,330,470]) for (const [mau,l] of [['rgba(120,84,48,.28)',0],['rgba(255,240,206,.3)',10]]) { g.strokeStyle = mau; g.lineWidth = 5; g.beginPath(); let mo = false; for (let x = V.cx-1700; x <= V.cx+1700; x += 60) { const o = V.at(x,0,c+14*Math.sin(x*.004)+l); if (!trong(o)) { mo = false; continue; } mo ? g.lineTo(o.x,o.y) : g.moveTo(o.x,o.y); mo = true; } g.stroke(); }      // vệt bánh xe
      for (let i = Math.floor((V.cx-1800)/170); i < (V.cx+1800)/170; i++) for (let j = -5; j < 12; j++) { const q = bam(i,j,55); if (q < .45) continue; const o = V.at((i+bam(i,j,56))*170,0,(j+bam(i,j,57))*170); if (!trong(o)) continue; if (q > .8 && (j < -2 || j > 2)) { g.strokeStyle = '#86a05c'; g.lineWidth = 4*o.s; g.beginPath(); for (let n = -2; n <= 2; n++) { g.moveTo(o.x+n*5*o.s,o.y); g.lineTo(o.x+n*11*o.s,o.y-(16+12*bam(i,n+9))*o.s); } g.stroke(); } else { g.fillStyle = q > .62 ? 'rgba(120,88,54,.4)' : 'rgba(255,244,214,.45)'; g.beginPath(); g.ellipse(o.x,o.y,(5+9*bam(i,j,58))*o.s,3*o.s,0,0,TAU); g.fill(); } }
    } else if (ten === 'kinh' || ten === 'vodang') {
      const C = 300, K = 230; for (let j = -8; j < 12; j++) for (let i = Math.floor((V.cx-1900)/C); i < (V.cx+1900)/C; i++) { const x = (i+(j&1 ? .5 : 0))*C, P = [V.at(x,0,j*K),V.at(x+C,0,j*K),V.at(x+C,0,(j+1)*K),V.at(x,0,(j+1)*K)]; if (P.some(o => o.s > 8 || o.s < .2 || o.y < y+1)) continue; const q = bam(i,j,71); g.beginPath(); P.forEach((o,n) => n ? g.lineTo(o.x,o.y) : g.moveTo(o.x,o.y)); g.closePath(); g.fillStyle = q > .5 ? `rgba(255,250,240,${.22*(q-.5)*2})` : `rgba(110,96,100,${.16*(1-q*2)})`; g.fill(); g.strokeStyle = 'rgba(98,86,92,.38)'; g.lineWidth = Math.min(5,2.4*P[0].s); g.stroke(); }
      if (ten === 'vodang') { const X = w.sc.flow.thaicuc ?? 0, R = 430, P = (r,a0,a1,cx = 0,n = 40) => [...Array(n+1)].map((_,i) => { const a = a0+(a1-a0)*i/n; return V.at(X+Math.cos(a)*r,0,cx+Math.sin(a)*r); }), to = (L,mau) => { if (L.some(o => o.s > 8 || o.s < 0)) return; g.fillStyle = mau; g.beginPath(); L.forEach((o,i) => i ? g.lineTo(o.x,o.y) : g.moveTo(o.x,o.y)); g.fill(); }, N = Math.PI/2;      // vòng thái cực khảm đá giữa sân
        to(P(R*1.1,0,TAU),'rgba(104,116,130,.4)'); to(P(R*1.04,0,TAU),'#eef0ea'); to([...P(R,N,3*N),...P(R/2,-N,N,-R/2),...P(R/2,3*N,N,R/2)],'#8b97a4'); to(P(R*.13,0,TAU,R/2),'#8b97a4'); to(P(R*.13,0,TAU,-R/2),'#eef0ea'); }
    } else if (ten === 'noc') {                                            // ngói ống chạy dọc mái, vảy ngói so le
      const C = 92; for (let i = Math.floor((V.cx-2300)/C); i < (V.cx+2300)/C; i++) { let Q = []; for (let j = -26; j < 25; j++) { const a = V.at(i*C,0,j*104), b = V.at(i*C+30,0,j*104); if (a.s > 8 || a.s < .2 || a.y < y+1) continue; Q.push([a,b]); } if (Q.length < 2) continue;
        g.fillStyle = 'rgba(232,222,236,.3)'; g.beginPath(); Q.forEach(([a],n) => n ? g.lineTo(a.x,a.y) : g.moveTo(a.x,a.y)); [...Q].reverse().forEach(([,b]) => g.lineTo(b.x,b.y)); g.fill(); g.strokeStyle = 'rgba(52,46,78,.34)'; g.lineWidth = 3; g.beginPath(); Q.forEach(([,b],n) => n ? g.lineTo(b.x,b.y) : g.moveTo(b.x,b.y)); g.stroke();
        g.lineWidth = 2.5; g.strokeStyle = 'rgba(52,46,78,.26)'; g.beginPath(); for (let n = 0; n < Q.length; n++) { const b = Q[n][1], c = V.at((i+1)*C,0,0), l = (C-30)*b.s*V.cn; g.moveTo(b.x,b.y); g.quadraticCurveTo(b.x+l/2,b.y+11*b.s,b.x+l,b.y); } g.stroke(); }
      g.save(); g.setTransform(1,0,0,1,0,0); g.fillStyle = '#6a6584'; g.fillRect(0,hy-20*k,W,26*k); g.fillStyle = '#8d87a6'; g.fillRect(0,hy-20*k,W,7*k); lap(dx*2.2,1250*k,(i,x) => { g.fillStyle = '#6a6584'; g.beginPath(); g.moveTo(x-70*k,hy-14*k); g.quadraticCurveTo(x-10*k,hy-24*k,x+6*k,hy-112*k); g.quadraticCurveTo(x+34*k,hy-92*k,x+22*k,hy-66*k); g.quadraticCurveTo(x+58*k,hy-50*k,x+70*k,hy-14*k); g.fill(); }); g.restore();   // bờ nóc, đầu đao
    } else {
      for (let j = -8; j < 18; j++) for (let i = Math.floor((V.cx-1800)/330); i < (V.cx+1800)/330; i++) { if (bam(i,j,31) < .5) continue; const o = V.at((i+bam(i,j,32))*330,0,j*140+bam(i,j,33)*120); if (!trong(o)) continue; const r = (70+90*bam(i,j,34))*o.s; g.fillStyle = 'rgba(118,146,184,.2)'; g.beginPath(); g.ellipse(o.x,o.y,r,r*.1,0,0,TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.5)'; g.beginPath(); g.ellipse(o.x-r*.1,o.y-r*.07,r*.8,r*.06,0,0,TAU); g.fill(); }
    }
    g.restore();
    if (ten === 'song') { g.save(); g.globalAlpha = .2; g.translate(0,2*V.g+14); g.scale(1,-1); for (const o of F) drawActor(o.a,o.J); g.restore(); }      // bóng người soi xuống nước
  }
  function truoc(w) {                                                       // gió cát, tuyết bay trước ống kính: thưa, mảnh, không che người
    const ten = w.sc.flow.canh, t = w.scene?.t ?? w.t, g = ctx; if (ten !== 'cat' && ten !== 'tuyet') return; g.save(); g.setTransform(1,0,0,1,0,0); g.lineCap = 'round';
    if (ten === 'cat') for (let i = 0; i < 26; i++) { const v = 700+900*bam(i,1), x = ((bam(i,2)*1500+t*v)%1500)-200, y = H*(.38+.5*bam(i,3))+16*Math.sin(t*3+i), d = 30+90*bam(i,4); g.strokeStyle = `rgba(255,244,212,${.16+.24*bam(i,5)})`; g.lineWidth = 2+2*bam(i,6); g.beginPath(); g.moveTo(x,y); g.lineTo(x+d,y-3); g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 70; i++) { const r = 2+5*bam(i,1), y = (bam(i,2)*2000+t*(120+46*r))%2000-40, x = ((bam(i,3)*1200+60*Math.sin(t*.9+i)-t*70)%1200+1200)%1200-60; g.beginPath(); g.arc(x,y,r,0,TAU); g.fill(); } }
    g.restore();
  }
  const bung = () => {};                                                   // chỗ nện do dat.js vẽ theo mức lực
  const mau = w => BO[w.sc.flow.canh];
  return {la, cung:w => la(w) && !!BO[w.sc.flow.canh].cung, mau, bung, ve, truoc, ten:Object.keys(BO)};
})();
