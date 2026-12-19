'use strict';
/* MẶT ĐẤT VÀ VẬT CẢN (chỉ chạy khi phim có flow.canh).
   buoc(w) chạy mỗi nhịp mô phỏng: tự dò bàn chân, hông, đầu chạm đất mạnh cỡ nào rồi ghi thành sự kiện 4 mức:
     1 bước, chạy   2 dậm, trượt   3 ngã nặng, nện   4 cú nện lớn (phép `lun` sức từ .8)
   ve(w,V,lop) vẽ sự kiện theo loại đất: lop 0 dấu trên mặt sàn, 1 hạt và vật sau lưng người, 2 hạt và vật trước người.
   Vật cản: flow.vat = [{loai, x, z, k}] (z dương là phía xa, 60..120 là sát sau lưng hai người). Không ghi thì tự rải theo cảnh, ghi [] là không có.
     vỡ được : tang cot chum rom rao den      oằn theo người và gió : bui say thong co longden lu
   Mọi thứ tính từ thời gian và hạt giống cố định, nên tua hay xuất lại đều ra đúng một hình. */
const Dat = (() => {
  const LOAI = {cat:'cat', song:'nuoc', tuyet:'tuyet', lang:'dat', kinh:'da', noc:'ngoi', vodang:'da'}, VO = {tang:1, cot:1, chum:1, rom:1, rao:1, den:1};
  const M = {                                                             // bụi, bụi bắt sáng, mảnh (3 sắc), màu hố, màu khe nứt
    cat:  {bui:'#e8c98f', sang:'#fff0c8', manh:['#d9ab68','#f1d7a0','#b98545'], ho:'120,74,34', nut:'110,66,28'},
    nuoc: {bui:'#ffffff', sang:'#ffffff', manh:['#ffffff','#cfeaf0','#9ccbd6'], ho:'60,110,128', nut:null},
    tuyet:{bui:'#ffffff', sang:'#ffffff', manh:['#ffffff','#e3edf8','#bccfe6'], ho:'96,126,170', nut:'110,140,182'},
    dat:  {bui:'#cfae7c', sang:'#f3e2bd', manh:['#7d5a36','#9c7548','#5f4329'], ho:'84,56,30', nut:'66,42,22'},
    da:   {bui:'#ddd3c8', sang:'#fffaf0', manh:['#a39a94','#c9beb3','#7b7376'], ho:'72,64,70', nut:'48,42,50'},
    ngoi: {bui:'#cdc3d2', sang:'#f6ecf2', manh:['#8e88a6','#b5aec4','#625d7c'], ho:'40,34,54', nut:'38,32,54'},
  };
  const RAI = {cat:['tang','bui','cot','tang','bui'], song:['say','tang','say','say','tang'], tuyet:['thong','tang','cot','thong'], lang:['chum','rom','rao','chum','bui'], kinh:['den','co','chum','den','co'], noc:['chum','longden','chum','longden'], vodang:['den','thong','lu','den','co']};
  const la = w => !!(w.sc.flow && w.sc.flow.canh), kieu = w => LOAI[w.sc.flow.canh], bam = (a,b = 0) => { const s = Math.sin(a*127.1+b*311.7)*43758.5453; return s-Math.floor(s); };
  const ra = u => 1-(1-u)**3;

  /* ---------- mô phỏng ---------- */
  function dung(w) {
    const ten = w.sc.flow.canh; let V = w.sc.flow.vat;
    if (!V) { V = []; for (let i = -9; i < 10; i++) { const L = RAI[ten], gan = i&1; V.push({loai:L[((i%L.length)+L.length)%L.length], x:i*330+150*bam(i,3), z:gan ? 88+30*bam(i,4) : bam(i,5) < .34 ? -330-120*bam(i,6) : 320+420*bam(i,7), k:.85+.4*bam(i,8)}); } }
    return w._dat = {ev:[], P:{}, vat:V.map((v,i) => ({k:1, z:90, ...v, i, b:0, bv:0, vo:null})), hat:1, rung:0, rv:0, chim:-9, lan:{}};
  }
  function them(w,e) {
    const D = w._dat, c = D.lan[e.id] ||= [-9,-9,-9,-9,-9];
    if (w.t-c[e.lv] < [0,.05,.12,.3,.3][e.lv] || e.lv < 4 && e.lv > 1 && w.t-c[4] < .25) return;
    c[e.lv] = w.t; D.ev.push({...e, t:w.t, hat:D.hat++});
    if (e.lv >= 2) D.rv += [0,0,2,8,15][e.lv];
    if (e.lv < 3) return;
    if (w.t-D.chim > 5) D.chim = w.t;
    for (const v of D.vat) {                                              // cú nện lan ra: vật gần thì vỡ, vật xa thì rung
      const d = Math.abs(v.x-e.x), dir = Math.sign(v.x-e.x) || 1;
      if (!v.vo && VO[v.loai] && d < (e.lv === 4 ? 330 : 170) && v.z > -200 && v.z < 260) v.vo = {t:w.t+d/2600, d:dir, m:e.lv === 4 ? 1.25 : .8, hat:D.hat++};
      v.bv += dir*9*Math.exp(-d/420)*(e.lv-2);
    }
  }
  function buoc(w) {
    if (!la(w)) return; const D = w._dat || dung(w), t = w.t;
    for (const a of w.actors) {
      const g0 = D.P[a.id], hong = a.ground-a.J.pelvis.y, vg = g0 ? (a.J.pelvis.x-g0.x)*60 : 0, vh = g0 ? (g0.h-hong)*60 : 0; D.P[a.id] = {x:a.J.pelvis.x, h:hong};
      for (const k of ['footF','footB','pelvis','head','handF','handB']) {
        const q = a.J[k], id = a.id+k, h = a.ground-q.y, p = D.P[id], lo = k === 'pelvis' ? 60 : k === 'head' ? 45 : 14, N = D.P[id] = {h, x:q.x, y:q.y, v:0, vx:0, vy:0}; if (!p) continue;
        const vy = (p.h-h)*60, vx = (q.x-p.x)*60, v = Math.max(vy,p.vy || 0); N.vy = vy; N.v = Math.min(5200,Math.hypot(vx,vy)); N.vx = clamp(vx,-4000,4000); if (Math.abs(vx) > 9000) continue;
        if (p.h > lo && h <= lo) {
          const chan = k[0] === 'f', z = k === 'footF' ? -24 : k === 'footB' ? 24 : 0;
          const lv = chan ? (v > 2200 && vh > 700 ? 3 : v > 1050 ? 2 : 1) : k === 'pelvis' ? (v > 2500 ? 4 : v > 1500 ? 3 : 2) : k === 'head' ? (v > 1000 ? 3 : 2) : v > 1300 ? 2 : 1;
          them(w,{id:a.id, x:q.x, z, lv, d:Math.sign(vg) || 1, v:Math.abs(vg), kieu:chan ? (lv > 1 ? 'dam' : Math.abs(vg) > 430 ? 'chay' : 'buoc') : 'nga'});
        } else if (k[0] === 'f' && h < 10 && p.h < 10 && Math.abs(vx) > 420 && Math.abs(vx) < 4200) {      // chân trượt trên đất: kéo thành rãnh
          const s = D.ev.find(e => e.kieu === 'truot' && e.chan === id && t-e.t1 < .07);
          if (s) { s.x1 = q.x; s.t1 = t; } else D.ev.push({kieu:'truot', chan:id, id:a.id, x:q.x, x1:q.x, t, t1:t, z:k === 'footF' ? -24 : 24, lv:1, d:Math.sign(vx), v:Math.abs(vx), hat:D.hat++});
        }
      }
    }
    for (const m of w.sc.flow.phep || []) if (m.loai === 'lun' && w.byId[m.by]) {
      const a = w.byId[m.by], f = Math.sign(a.fx) || 1;
      for (const [s,k] of [[0,m.k || 1],...(m.dap || [])]) if (t >= m.t0+s && t-DT < m.t0+s) them(w,{id:a.id, x:a.x+f*(m.xa || 0), z:0, lv:k >= .8 ? 4 : 3, d:f, v:0, kieu:'nen'});
    }
    for (const v of D.vat) {                                              // người lướt qua: vật mềm oằn theo, vật cứng trúng đòn thì vỡ
      const r = (v.loai === 'tang' ? 62 : v.loai === 'chum' ? 46 : 54)*v.k, cao = (v.loai === 'tang' ? 80 : v.loai === 'chum' ? 105 : 170)*v.k;
      for (const a of w.actors) {
        const g = D.P[a.id+'pelvis'], dx = v.x-a.J.pelvis.x; if (g.v > 250 && Math.abs(dx) < 230 && Math.abs(v.z) < 420) v.bv += g.vx*.0009*(1-Math.abs(dx)/230);
        if (!v.vo && VO[v.loai] && v.z >= 0 && v.z < 140) for (const k of ['pelvis','head','footF','footB']) { const q = a.J[k], n = D.P[a.id+k]; if (n.v > (k[0] === 'f' ? 2100 : 1100) && Math.abs(q.x-v.x) < r && a.ground-q.y < cao) { v.vo = {t, d:Math.sign(n.vx) || 1, m:clamp(n.v/2200,.7,1.4), hat:D.hat++}; D.rv += 4; break; } }
      }
      v.bv += (-v.b*95-v.bv*5.5)*DT; v.b = clamp(v.b+v.bv*DT,-1.1,1.1);
    }
    D.rv += (-D.rung*170-D.rv*4.2)*DT; D.rung += D.rv*DT;
    if (D.ev.length > 40 && w.step%30 === 0) D.ev = D.ev.filter(e => t-(e.t1 || e.t) < (e.lv >= 3 ? 8 : 5));
  }
  const rung = w => w._dat?.rung || 0;

  /* ---------- vẽ dấu trên mặt đất ---------- */
  const duong = (g,P) => { g.beginPath(); P.forEach((p,i) => i ? g.lineTo(p.x,p.y) : g.moveTo(p.x,p.y)); g.closePath(); };
  function phien(g,P,mat,canh,day) {                                        // phiến dày: mặt trên và cạnh
    g.fillStyle = canh; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i+1)%P.length]; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.lineTo(b.x,b.y+day); g.lineTo(a.x,a.y+day); g.fill(); }
    g.fillStyle = mat; duong(g,P); g.fill();
  }
  // một đám bụi: gom mọi thùy vào một lần tô nên không lộ hình tròn chồng nhau
  function dam(g,L,mau,al) { if (al <= .01) return; g.globalAlpha = al; g.fillStyle = mau; g.beginPath(); for (const [x,y,r] of L) if (r > .5) { g.moveTo(x+r,y); g.ellipse(x,y,r,r*.82,0,0,TAU); } g.fill('nonzero'); }
  function khe(g,V,e,R,n,dai,rong,mau,s) {                                  // chùm khe nứt vót nhọn, tẽ nhánh, chạy dần ra ngoài
    const noi = q => V.at(e.x+q[0],0,e.z+q[1]), u = clamp01(s/.13);
    for (let i = 0; i < n; i++) {
      const n0 = (i+.8*R())/n*TAU, L = dai*(.55+.75*R()), P = [[0,0]]; let a = n0;
      for (let j = 0; j < 6; j++) { a = n0+(a-n0)*.5+(R()-.5)*1.2; const c = P[j], v = L/6*(.6+.8*R()); P.push([c[0]+Math.cos(a)*v,c[1]+Math.sin(a)*v]); }
      const nh = P[2+Math.floor(R()*2)], b = n0+(R() < .5 ? -.8 : .8), N = [nh,[nh[0]+Math.cos(b)*L*.16,nh[1]+Math.sin(b)*L*.16],[nh[0]+Math.cos(b+.4)*L*.3,nh[1]+Math.sin(b+.4)*L*.3]];
      for (const [Q,w0] of [[P,rong],[N,rong*.55]]) {
        const m = Math.max(1,Math.ceil(u*(Q.length-1))), T = [], B = [];
        for (let j = 0; j <= m; j++) { const p = noi(Q[j]), w = w0*p.s*(1-j/Q.length)*.5+.5; T.push({x:p.x,y:p.y-w}); B.unshift({x:p.x,y:p.y+w*.8}); }
        const K = [...T,...B]; g.fillStyle = 'rgba(255,250,235,.4)'; duong(g,K.map(p => ({x:p.x,y:p.y+2.5}))); g.fill(); g.fillStyle = mau; duong(g,K); g.fill();       // mép dưới bắt nắng, lòng khe tối
      }
    }
  }
  function ho(g,V,e,R,r,mau,al,meo = .16) {                                 // hố: ba vòng sâu dần, méo
    const n = 22, q = [...Array(n)].map(() => 1+(R()-.5)*meo*2);
    for (const [k,a] of [[1,.45],[.8,.6],[.55,.8]]) { g.fillStyle = `rgba(${mau},${al*a})`; duong(g,q.map((v,i) => V.at(e.x+Math.cos(i/n*TAU)*r*v*k,0,e.z+Math.sin(i/n*TAU)*r*v*k*.8))); g.fill(); }
  }
  function dau(g,w,V,e) {
    const K = kieu(w), m = M[K], s = w.t-e.t, R = mulberry32(e.hat*97+5), cung = K === 'da' || K === 'ngoi', tan = e.lv >= 3 ? clamp01((7.5-s)/2) : clamp01((4.2-s)/1.6), o = V.at(e.x,0,e.z); if (tan <= 0 || o.s > 6) return;
    g.save(); g.globalAlpha = tan; g.lineCap = 'round';
    if (e.kieu === 'truot') {
      const a = o, b = V.at(e.x1,0,e.z); if (Math.abs(b.x-a.x) > 14) {
        if (K === 'nuoc') { const u = clamp01(1-s/.9); g.globalAlpha = u*.8; g.strokeStyle = '#fff'; g.lineWidth = 4*a.s; for (const d of [-1,1]) { g.beginPath(); g.moveTo(b.x,b.y); g.quadraticCurveTo((a.x+b.x)/2,a.y+d*12*a.s,a.x,a.y+d*(10+46*(1-u))*a.s); g.stroke(); } }
        else { const r = {cat:15,tuyet:18,dat:11,da:4,ngoi:4}[K]*a.s; g.strokeStyle = `rgba(${m.ho},.32)`; g.lineWidth = r; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); if (!cung) { g.strokeStyle = m.sang; g.globalAlpha = tan*.6; g.lineWidth = r*.28; g.beginPath(); g.moveTo(a.x,a.y+r*.55); g.lineTo(b.x,b.y+r*.55); g.stroke(); } }
      }
      g.restore(); return;
    }
    if (K === 'nuoc') {                                                     // vành sóng: đòn càng nặng càng nhiều vành, chạy càng xa
      const n = [0,2,3,4,6][e.lv], xa = [0,80,170,330,620][e.lv];
      for (let i = 0; i < n; i++) { const u = clamp01(s*(e.lv > 2 ? .85 : 1.3)-i*.12); if (u <= 0 || u >= 1) continue; const r = (14+xa*ra(u))*o.s; g.lineWidth = (2+1.6*e.lv)*(1-u*.6)*o.s; g.globalAlpha = .22*(1-u); g.strokeStyle = '#28586a'; g.beginPath(); g.ellipse(o.x,o.y+5*o.s,r,r*.21,0,0,Math.PI); g.stroke(); g.globalAlpha = .8*(1-u); g.strokeStyle = '#fff'; g.beginPath(); g.ellipse(o.x,o.y,r,r*.21,0,0,TAU); g.stroke(); }
      if (e.lv >= 3) { const u = clamp01(s/1.5), q = (e.lv-2)*o.s; g.globalAlpha = .5*(1-u); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(o.x,o.y,(90+150*u)*q,(20+26*u)*q,0,0,TAU); g.fill(); }
      g.restore(); return;
    }
    if (e.lv === 1) {                                                       // dấu chân, sàn cứng thì không để lại gì
      if (!cung) { const r = (K === 'tuyet' ? 21 : 16)*o.s; g.fillStyle = `rgba(${m.ho},${K === 'dat' ? .2 : .32})`; g.beginPath(); g.ellipse(o.x,o.y+2,r,r*.3,0,0,TAU); g.fill(); g.globalAlpha = tan*.7; g.strokeStyle = m.sang; g.lineWidth = 2.5*o.s; g.beginPath(); g.ellipse(o.x,o.y+3,r*1.1,r*.34,0,.1,Math.PI-.1); g.stroke(); }
    } else if (e.lv === 2) {                                                // dậm: cát tuyết lún, đất đá rạn chân chim
      if (K === 'cat' || K === 'tuyet') { ho(g,V,e,R,44*ra(clamp01(s/.08)),m.ho,.5); g.strokeStyle = m.sang; g.lineWidth = 5*o.s; g.globalAlpha = tan*.75; g.beginPath(); g.ellipse(o.x,o.y+2,50*o.s,12*o.s,0,0,Math.PI); g.stroke(); }
      else khe(g,V,e,R,K === 'dat' ? 4 : 5,K === 'ngoi' ? 70 : 95,K === 'dat' ? 7 : 4,`rgba(${m.nut},.75)`,s);
    } else {
      const to = e.lv === 4, r = (to ? 175 : 100)*ra(clamp01(s/.09));
      if (K === 'cat' || K === 'tuyet') {
        const G = (q,mau,d) => { g.strokeStyle = mau; g.lineWidth = d*o.s; g.beginPath(); g.ellipse(o.x,o.y+3,q*o.s,q*.215*o.s,0,-.15,Math.PI+.15); g.stroke(); }, n = to ? 18 : 11;
        ho(g,V,e,R,r,m.ho,.62,.1); G(r*1.1,m.sang,to ? 20 : 12); G(r*1.2,`rgba(${m.ho},.35)`,5);
        for (let i = 0; i < n; i++) { const c = (i+R()*.7)/n*TAU, l = r*(1.4+.9*R()), a = V.at(e.x+Math.cos(c)*r*1.15,0,Math.sin(c)*r), b = V.at(e.x+Math.cos(c)*l,0,Math.sin(c)*l*.95); g.strokeStyle = i%2 ? m.sang : `rgba(${m.ho},.3)`; g.lineWidth = (3+4*R())*o.s; g.beginPath(); g.moveTo(a.x,a.y); g.lineTo(b.x,b.y); g.stroke(); }      // tia văng quanh hố
        if (to) for (let i = 1; i < 3; i++) { const u = clamp01(s*1.1-i*.12); if (u > 0 && u < 1) { g.globalAlpha = .5*(1-u); G(r+430*u,m.sang,16*(1-u)+3); g.globalAlpha = tan; } }
        if (K === 'tuyet' && to) khe(g,V,e,R,8,330,7,`rgba(${m.nut},.6)`,s);
      } else {
        khe(g,V,e,R,to ? 12 : 8,to ? 340 : 190,to ? 15 : 9,`rgba(${m.nut},.88)`,s); ho(g,V,e,R,r*(K === 'ngoi' ? .8 : .62),m.ho,to || K === 'ngoi' ? .95 : .5,.3);
        if (K === 'ngoi' && to) { g.save(); duong(g,[...Array(18)].map((_,i) => V.at(e.x+Math.cos(i/18*TAU)*r*.72,0,e.z+Math.sin(i/18*TAU)*r*.58))); g.clip(); g.strokeStyle = '#8a6548'; g.lineWidth = 15*o.s; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(o.x+(i*66-30)*o.s,o.y-70*o.s); g.lineTo(o.x+(i*66+30)*o.s,o.y+70*o.s); g.stroke(); } g.restore(); }      // lòi rui gỗ dưới ngói
        const n = to ? 13 : 7, mo = ra(clamp01(s/.1));
        for (let i = 0; i < n; i++) { const c = (i+.3*R())/n*TAU, b = TAU/n*(.3+.14*R()), r0 = r*(.7+.12*R()), r1 = r*(1.05+.4*R()), h = (to ? 16+34*R() : 8+14*R())*mo*(Math.sin(c) > 0 ? 1 : .6); phien(g,[[c-b,r0,0],[c+b,r0,0],[c+b*.8,r1,h],[c-b*.9,r1,h*.75]].map(q => V.at(e.x+Math.cos(q[0])*q[1],q[2],e.z+Math.sin(q[0])*q[1]*.8)),m.manh[i%2],m.manh[2],(6+5*R())*o.s); }
      }
    }
    g.restore();
  }

  /* ---------- hạt, giọt, bụi trên không ---------- */
  function bay(g,w,V,e,sau) {
    const K = kieu(w), m = M[K], s = w.t-e.t, lv = e.lv; if (s < 0 || s > 2.2) return;
    const R = mulberry32(e.hat*131+17), cung = K === 'da' || K === 'ngoi', o = V.at(e.x,0,e.z), c = o.s, lui = e.kieu === 'chay' ? -e.d : 0; g.save();
    if (e.kieu === 'truot') {
      if (w.t-e.t1 < .05 && !sau) { const p = V.at(e.x1,0,e.z); g.globalAlpha = .75; for (let i = 0; i < 9; i++) { const l = (20+90*R())*c; g.fillStyle = cung && i < 4 ? '#ffd98c' : m.manh[i%2]; g.beginPath(); g.ellipse(p.x+e.d*l*(.3+bam(i,w.step)),p.y-l*.6*bam(i+3,w.step),(cung ? 3 : 5)*c,(cung ? 1.6 : 3.4)*c,0,0,TAU); g.fill(); } }      // sàn cứng thì tóe lửa
      const u = s/.7; if (u < 1 && K !== 'nuoc' && sau) { const b = V.at(e.x1,0,e.z), L = []; for (let i = 0; i < 6; i++) { const r = (9+13*R())*(1+1.5*u)*c; L.push([lerp(o.x,b.x,i/6),o.y-r*.6-12*u,r]); } dam(g,L,m.bui,.34*(1-u)*(cung ? .6 : 1)); }
      g.restore(); return;
    }
    const n = [0,K === 'nuoc' ? 9 : cung ? 0 : 5,K === 'nuoc' ? 20 : 13,34,64][lv], suc = [0,.42,.72,1,1.45][lv];
    for (let i = 0; i < n; i++) {                                           // ném xiên có trọng lực, mảnh cứng rơi xuống nằm lại
      const a = R()*TAU, z = Math.sin(a), v = (90+430*R())*suc, u = (330+720*R()*R())*suc*(K === 'tuyet' ? .8 : 1), r = (lv > 2 ? 5+13*R()*R() : 3+5*R())*(cung || K === 'dat' ? 1.15 : 1), q0 = R(), q1 = R(); if ((z > 0) !== sau) continue;
      const G = K === 'tuyet' ? 1100 : 1700, T = 2*u/G, nam = s > T, tt = Math.min(s,T); if (nam && !(cung || K === 'dat')) continue;
      const p = V.at(e.x+(lui ? lui*Math.abs(Math.cos(a)) : Math.cos(a))*(lv*9+v*tt),Math.max(0,u*tt-G/2*tt*tt),e.z+z*(lv*7+v*tt*.6)), vy = u-G*tt; g.globalAlpha = (nam ? clamp01((2.2-s)/.5) : 1)*.95; g.fillStyle = m.manh[i%3];
      if (cung || K === 'dat') { const k = r*p.s*(K === 'ngoi' ? 1.35 : 1); g.save(); g.translate(p.x,p.y-k*.3); g.rotate(q0*6+(nam ? 0 : s*(q1-.5)*22)); g.beginPath(); if (K === 'ngoi') { g.arc(0,0,k,.15*Math.PI,.85*Math.PI); g.arc(0,-k*.35,k*.8,.85*Math.PI,.15*Math.PI,true); } else { g.moveTo(-k,-k*.4); g.lineTo(k*.2,-k*.8); g.lineTo(k,k*.1); g.lineTo(k*.3,k*.7); g.lineTo(-k*.7,k*.5); } g.fill(); g.restore(); }
      else { const l = K === 'nuoc' ? clamp(Math.abs(vy)/360,1,2.8) : 1.2; g.beginPath(); g.ellipse(p.x,p.y,r*l*p.s,r*.7*p.s,Math.atan2(-vy,Math.cos(a)*v),0,TAU); g.fill(); }
    }
    if (K === 'nuoc' && lv >= 2 && s < .55) {                               // vành nước dựng đứng như vương miện
      const u = s/.55, H = [0,0,60,150,290][lv]*Math.sin(Math.PI*Math.min(1,u*1.15))*c, r = ([0,0,26,62,105][lv]+[0,0,40,90,150][lv]*u)*c, L = 11, d = sau ? -1 : 1, P = i => Math.PI*(1-i/L), Y = i => o.y+d*Math.sin(P(i))*r*.21;
      if (H > 2) { const G = g.createLinearGradient(0,o.y-H,0,o.y); G.addColorStop(0,'#ffffff'); G.addColorStop(1,'rgba(190,226,234,.35)'); g.globalAlpha = (sau ? .55 : .8)*(1-u*u); g.fillStyle = G; g.beginPath(); g.moveTo(o.x-r,o.y); for (let i = 0; i <= L; i++) { g.lineTo(o.x+Math.cos(P(i))*r*1.22,Y(i)-H*(.55+.45*bam(i,e.hat))); if (i < L) g.lineTo(o.x+Math.cos(P(i+.5))*r*1.1,Y(i+.5)-H*.36); } for (let i = L; i >= 0; i--) g.lineTo(o.x+Math.cos(P(i))*r,Y(i)); g.fill(); }
    }
    // bụi: bước thì một nhúm thấp, chạy thì kéo đuôi ra sau, dậm thì xẹt hai bên, nện thì tường bụi cuộn và cột bụi giữa
    const u = s/([0,.45,.7,1.05,1.6][lv]*(K === 'nuoc' ? .6 : 1));
    if (u < 1 && (sau || lv >= 3) && !(lv === 1 && cung && e.kieu === 'buoc')) {
      const nhe = {cat:1,nuoc:.55,tuyet:1,dat:.95,da:.62,ngoi:.6}[K]*(sau ? 1 : .5), x = ra(u), A = [], B = [];
      if (lv === 1) for (let i = 0; i < 4; i++) { const chay = e.kieu === 'chay', r = (chay ? 13-2*i : 8)*(.8+.4*R())*(1+1.3*x)*c; A.push([o.x+(chay ? lui*(8+i*25*(.5+x)) : (i-1.5)*13*(1+x))*c,o.y-r*.55-(chay ? i*5*x : 0)*c,r]); }
      else if (lv === 2) for (const d of [-1,1]) for (let i = 0; i < 4; i++) { const r = (15-2.5*i)*(.8+.4*R())*(1+1.1*x)*c; A.push([o.x+d*(14+(i*22+46)*x)*c,o.y-r*.5-(3-i)*3*x*c,r]); }
      else {
        const W0 = lv === 4 ? 1.7 : 1;
        for (const d of [-1,1]) for (let i = 0; i < 7; i++) { const r = (30-2.4*i)*(.75+.5*R())*(.6+1.25*x)*W0**.5*c, xx = o.x+d*(16+(i*24+70)*x*W0)*c, y = o.y-r*.5-Math.max(0,34-Math.abs(i-4)*9)*x*W0*c; A.push([xx,y,r]); B.push([xx+r*.14,y-r*.25,r*.62]); }
        if (sau) for (let i = 0; i < 6; i++) { const r = (24+16*R())*(.6+x)*W0**.6*c; A.push([o.x+(R()-.5)*70*W0*c,o.y-(30+i*34*x*W0)*c,r*(1-i*.08)]); }
      }
      dam(g,A,m.bui,.62*nhe*(1-u)**1.2); dam(g,B,m.sang,.42*nhe*(1-u)**1.3);
    }
    g.restore();
  }

  /* ---------- vật cản ---------- */
  const GO = ['#a0764c','#c49a68','#6f4e31'], GOM = ['#9a5f3d','#c68757','#6b3f29'], ROM = ['#d6ae5c','#efd088','#a8823c'], DA = ['#a59c98','#cfc6bd','#7c7478'];
  function manhVo(g,V,v,mau,n,cao,s) {                                      // mảnh vỡ bay theo hướng đòn rồi nằm lại
    const R = mulberry32(v.vo.hat*31+7);
    for (let i = 0; i < n; i++) {
      const a = R()*TAU, u = (200+620*R())*v.vo.m, vx = (v.vo.d*(160+520*R())+Math.cos(a)*170)*v.vo.m, h0 = cao*R(), G = 1700, T = (u+Math.sqrt(u*u+2*G*h0))/G, tt = Math.min(s,T), p = V.at(v.x+(R()-.5)*50*v.k+vx*tt,Math.max(0,h0+u*tt-G/2*tt*tt),v.z+Math.sin(a)*90*tt), c = (9+17*R())*v.k*p.s;
      g.save(); g.translate(p.x,p.y-c*.3); g.rotate(R()*6+tt*(R()-.5)*20); g.fillStyle = mau[i%3]; g.beginPath(); if (mau === GO) g.rect(-c*1.5,-c*.22,c*3,c*.44); else { g.moveTo(-c,-c*.3); g.lineTo(-c*.1,-c*.8); g.lineTo(c,-c*.1); g.lineTo(c*.4,c*.6); g.lineTo(-c*.7,c*.5); } g.fill(); g.restore();
    }
  }
  function vat(g,w,V,v) {
    const o = V.at(v.x,0,v.z), c = o.s*v.k, K = kieu(w), t = w.t, s = v.vo ? t-v.vo.t : -1, vo = s >= 0, b = v.b+.05*Math.sin(t*1.7+v.i*2)+.025*Math.sin(t*4.3+v.i), L = v.loai; if (o.s > 3.4 || o.s < .25 || Math.abs(o.x-V.mid) > 1500) return;
    const P = (Q,mau) => { g.fillStyle = mau; duong(g,Q.map(([x,y]) => ({x:o.x+x*c,y:o.y-y*c}))); g.fill(); }, da3 = K === 'cat' ? ['#b98d62','#dcb78a','#8a6340'] : K === 'tuyet' ? ['#8fa4c2','#f4f8fd','#6d83a5'] : ['#8e959b','#c3c7c6','#666d76'];
    g.save(); g.lineCap = g.lineJoin = 'round'; g.fillStyle = 'rgba(30,22,30,.2)'; g.beginPath(); g.ellipse(o.x-26*c,o.y+2,(vo ? 40 : 66)*c,11*c,0,0,TAU); g.fill();       // bóng ngả về bên trái vì nắng bên phải
    if (K === 'nuoc') { const u = (t*.5+v.i*.37+9)%1; g.strokeStyle = 'rgba(255,255,255,.65)'; g.lineWidth = 3*o.s; g.globalAlpha = 1-u; g.beginPath(); g.ellipse(o.x,o.y,(50+50*u)*c,(11+10*u)*c,0,0,TAU); g.stroke(); g.globalAlpha = 1; }
    if (L === 'tang') {
      if (vo) { P([[-52,0],[-44,22],[-20,14],[2,30],[24,12],[50,18],[56,0]],da3[0]); P([[-20,14],[2,30],[24,12],[6,8]],da3[1]); manhVo(g,V,v,da3,12,70,s); }
      else { P([[-62,0],[-56,38],[-28,70],[14,78],[48,52],[62,16],[60,0]],da3[0]); P([[-28,70],[14,78],[48,52],[22,46],[-8,52]],da3[1]); P([[48,52],[62,16],[60,0],[30,0],[22,46]],K === 'cat' ? '#cda274' : da3[1]); P([[-62,0],[-56,38],[-40,30],[-30,0]],da3[2]); g.strokeStyle = 'rgba(50,40,40,.3)'; g.lineWidth = 2.5*c; g.beginPath(); g.moveTo(o.x-8*c,o.y-52*c); g.lineTo(o.x-14*c,o.y-28*c); g.lineTo(o.x+2*c,o.y-12*c); g.stroke(); }
    } else if (L === 'cot') {
      if (vo) { P([[-11,0],[-12,44],[-4,36],[2,56],[8,38],[11,40],[11,0]],GO[0]); manhVo(g,V,v,GO,7,150,s); }
      else { P([[-11,0],[-9,170],[9,174],[11,0]],GO[0]); P([[2,0],[2,172],[9,174],[11,0]],GO[1]); P([[-44,128],[-46,144],[46,150],[46,134]],GO[0]); P([[10,128],[38+60*b,112],[34+90*b,84],[46+120*b,52],[16+50*b,80]],'#e8dcc0'); if (K === 'tuyet') P([[-46,144],[-40,156],[40,160],[46,150]],'#fff'); }
    } else if (L === 'chum') {
      if (vo) {
        P([[-34,0],[-40,26],[-26,16],[-12,34],[4,14],[22,30],[36,20],[32,0]],GOM[0]); P([[-30,0],[-12,18],[10,10],[28,0]],GOM[2]); g.globalAlpha = .28*clamp01(s*4); g.fillStyle = '#3d5560'; g.beginPath(); g.ellipse(o.x+v.vo.d*26*c,o.y+4,70*c,13*c,0,0,TAU); g.fill(); g.globalAlpha = 1; manhVo(g,V,v,GOM,13,90,s);
        if (s < .7) { const R = mulberry32(v.i+9); g.fillStyle = '#d5ecf2'; for (let i = 0; i < 16; i++) { const p = V.at(v.x+(R()-.5)*60+v.vo.d*330*R()*s,Math.max(0,60+420*R()*s-900*s*s),v.z); g.beginPath(); g.ellipse(p.x,p.y,6*c,4*c,0,0,TAU); g.fill(); } }
      } else { const x = o.x, y = o.y, q = v.b*9*c; g.fillStyle = GOM[0]; g.beginPath(); g.moveTo(x-24*c,y); g.bezierCurveTo(x-60*c,y-40*c,x-50*c+q,y-86*c,x-24*c+q,y-92*c); g.lineTo(x+24*c+q,y-92*c); g.bezierCurveTo(x+50*c+q,y-86*c,x+60*c,y-40*c,x+24*c,y); g.fill(); g.fillStyle = GOM[1]; g.beginPath(); g.ellipse(x+24*c+q*.5,y-54*c,9*c,25*c,.14,0,TAU); g.fill(); g.fillStyle = GOM[2]; g.beginPath(); g.ellipse(x+q,y-93*c,29*c,7*c,0,0,TAU); g.fill(); g.fillStyle = '#e9d6ae'; g.fillRect(x-15*c+q*.6,y-62*c,22*c,24*c); }
    } else if (L === 'rom') {
      g.lineWidth = 3*c;
      if (vo) { P([[-66,0],[-40,22],[-6,14],[30,26],[70,0]],ROM[0]); const R = mulberry32(v.vo.hat); for (let i = 0; i < 70; i++) { const a = R()*TAU, u = 260+560*R(), tt = Math.min(s,.9+.8*R()), p = V.at(v.x+(v.vo.d*230*R()+Math.cos(a)*200)*(1-Math.exp(-tt*2.6)),Math.max(0,40*R()+u*tt*Math.exp(-tt*1.6)-260*tt*tt),v.z+Math.sin(a)*70*tt), r = 13*c, q = a+tt*3*(R()-.5); g.strokeStyle = ROM[i%3]; g.beginPath(); g.moveTo(p.x-Math.cos(q)*r,p.y-Math.sin(q)*r); g.lineTo(p.x+Math.cos(q)*r,p.y+Math.sin(q)*r); g.stroke(); } }
      else { g.fillStyle = ROM[0]; g.beginPath(); g.moveTo(o.x-68*c,o.y); g.quadraticCurveTo(o.x-60*c,o.y-96*c,o.x+v.b*14*c,o.y-132*c); g.quadraticCurveTo(o.x+62*c,o.y-92*c,o.x+68*c,o.y); g.fill(); for (let i = 0; i < 34; i++) { const x = (bam(i,1)-.5)*112, h = bam(i,2)*(112-Math.abs(x)*1.5); g.strokeStyle = ROM[1+i%2]; g.beginPath(); g.moveTo(o.x+x*c,o.y-h*c); g.lineTo(o.x+(x*1.1+4)*c,o.y-Math.max(0,h-20)*c); g.stroke(); } }
    } else if (L === 'rao') {
      if (vo) { for (const x of [-60,0,60]) P([[x-6,0],[x-7,26+x*.1],[x,38],[x+6,24],[x+6,0]],GO[0]); manhVo(g,V,v,GO,11,90,s); }
      else { const q = v.b*16; for (const x of [-72,-24,24,72]) P([[x-7,0],[x-6+q,92],[x+q,100],[x+6+q,92],[x+7,0]],GO[0]); for (const h of [36,70]) P([[-86+q*h/90,h],[-86+q*h/90,h+10],[86+q*h/90,h+13],[86+q*h/90,h+3]],GO[1]); }
    } else if (L === 'den') {
      if (vo) { P([[-32,0],[-28,18],[-12,20],[-10,46],[4,38],[12,50],[14,18],[30,16],[32,0]],DA[0]); manhVo(g,V,v,DA,12,140,s); }
      else { P([[-34,0],[-28,18],[28,18],[34,0]],DA[0]); P([[-11,18],[-9,80],[9,80],[11,18]],DA[0]); P([[3,18],[3,80],[9,80],[11,18]],DA[1]); P([[-26,80],[-22,92],[22,92],[26,80]],DA[1]); P([[-19,92],[-19,126],[19,126],[19,92]],DA[0]); P([[-11,96],[-11,122],[11,122],[11,96]],`rgb(255,${Math.round(205+20*Math.sin(t*9+v.i))},120)`); P([[-40,124],[-16,148],[16,148],[40,124]],DA[2]); P([[4,124],[6,148],[16,148],[40,124]],DA[0]); P([[-7,148],[0,164],[7,148]],DA[1]); }
    } else if (L === 'bui' || L === 'say') {
      const say = L === 'say', n = say ? 13 : 11;
      for (let i = 0; i < n; i++) { const h = (say ? 165 : 62)*(.6+.5*bam(i,v.i)), q = (b*1.15+(say ? 0 : (i-n/2)*.13))*h, X = o.x+(i-n/2)*(say ? 11 : 4)*c, Y = o.y-(h-Math.abs(q)*.35)*c; g.strokeStyle = say ? (i%2 ? '#7f9a62' : '#a3b576') : K === 'dat' ? (i%2 ? '#6f9a4e' : '#93b565') : (i%2 ? '#a58652' : '#c7a66b'); g.lineWidth = (say ? 4 : 3.2)*c; g.beginPath(); g.moveTo(X,o.y); g.quadraticCurveTo(X+q*.2*c,o.y-h*.6*c,X+q*c,Y); g.stroke(); if (say && i%3 === 0) { g.fillStyle = '#94653f'; g.beginPath(); g.ellipse(X+q*c,Y,5*c,17*c,b,0,TAU); g.fill(); } }
    } else if (L === 'thong' && K === 'tuyet') {
      P([[-8,0],[-6,50],[6,50],[8,0]],'#6d5440'); const con = clamp01(1-Math.abs(v.b)*1.5);
      for (let q = 0; q < 4; q++) { const y = 34+q*46, r = 74-q*15, dx = b*(y+60)*.35; P([[dx-r,y],[dx+b*20,y+78],[dx+r,y]],q%2 ? '#4f7a78' : '#416a6b'); if (con > .1) P([[dx-r*.8*con,y+14],[dx+b*20,y+78],[dx+r*.8*con,y+14],[dx+r*.25,y+26],[dx-r*.15,y+18]],'#f7fbff'); }
      if (Math.abs(v.bv) > 1.1) { g.fillStyle = '#fff'; for (let i = 0; i < 22; i++) { const u = (t*1.3+bam(i,v.i))%1; g.globalAlpha = 1-u; g.beginPath(); g.arc(o.x+((bam(i,2)-.5)*130+b*60)*c,o.y-215*bam(i,3)*(1-u)*c,(3+5*bam(i,4))*c,0,TAU); g.fill(); } g.globalAlpha = 1; }       // bị chấn thì trút tuyết
    } else if (L === 'thong') {                                             // tùng cổ: thân uốn, tán từng tầng dẹt
      const B = h => b*h*.16, d = v.i&1 ? 1 : -1; g.strokeStyle = '#6b5546'; g.lineWidth = 17*c; g.beginPath(); g.moveTo(o.x,o.y); g.bezierCurveTo(o.x+d*44*c,o.y-70*c,o.x-d*34*c,o.y-130*c,o.x+(d*26+B(210))*c,o.y-215*c); g.stroke(); g.lineWidth = 8*c; g.beginPath(); g.moveTo(o.x+d*8*c,o.y-92*c); g.lineTo(o.x-d*62*c,o.y-126*c); g.moveTo(o.x+d*4*c,o.y-160*c); g.lineTo(o.x+d*78*c,o.y-176*c); g.stroke();
      for (const [x,y,r] of [[-62,128,58],[76,180,62],[26,222,74],[-14,252,48]]) { const X = o.x+(d*x+B(y)*1.6)*c, Y = o.y-y*c; g.fillStyle = '#4c7a62'; g.beginPath(); g.ellipse(X,Y,r*c,r*.34*c,0,0,TAU); g.ellipse(X-r*.4*c,Y+5*c,r*.5*c,r*.26*c,0,0,TAU); g.fill(); g.fillStyle = '#79a883'; g.beginPath(); g.ellipse(X+r*.16*c,Y-r*.12*c,r*.7*c,r*.17*c,0,0,TAU); g.fill(); }
      if (Math.abs(v.bv) > 1.1) { g.strokeStyle = '#5f8f6c'; g.lineWidth = 2.5*c; for (let i = 0; i < 20; i++) { const u = (t+bam(i,v.i))%1, X = o.x+((bam(i,2)-.5)*190+b*90*u)*c, Y = o.y-(120+130*bam(i,3))*(1-u)*c; g.globalAlpha = 1-u; g.beginPath(); g.moveTo(X,Y); g.lineTo(X+8*Math.cos(i+u*6)*c,Y+8*Math.sin(i+u*6)*c); g.stroke(); } g.globalAlpha = 1; }            // lá kim rụng
    } else if (L === 'lu') {                                                // lư hương đồng, khói bị người lướt qua kéo đi
      const q = v.b*4; for (const x of [-34,0,34]) P([[x-7,0],[x-5+q,30],[x+5+q,30],[x+7,0]],'#5c5a4c'); P([[-50+q,28],[-58+q,66],[-46+q,84],[46+q,84],[58+q,66],[50+q,28]],'#7a7860'); P([[14+q,28],[20+q,84],[46+q,84],[58+q,66],[50+q,28]],'#a3a07e'); P([[-64+q,84],[-64+q,93],[64+q,93],[64+q,84]],'#8f8c6f'); for (const x of [-52,52]) P([[x-6+q,93],[x-8+q,122],[x+8+q,122],[x+6+q,93],[x+2+q,93],[x+3+q,114],[x-3+q,114],[x-2+q,93]],'#7a7860');
      for (const x of [-14,0,14]) { P([[x-1.5+q,93],[x-1.5+q,132],[x+1.5+q,132],[x+1.5+q,93]],'#b0574a'); P([[x-2+q,132],[x-2+q,137],[x+2+q,137],[x+2+q,132]],'#ffb765'); }
      g.lineWidth = 7*c; for (let j = 0; j < 3; j++) { g.strokeStyle = 'rgba(250,250,255,.34)'; g.beginPath(); for (let i = 0; i < 14; i++) { const h = i*15, X = o.x+((j-1)*14+q+Math.sin(h*.028-t*2.2+j*2)*h*.1+b*h*1.5)*c, Y = o.y-(138+h)*c; i ? g.lineTo(X,Y) : g.moveTo(X,Y); } g.stroke(); }
    } else if (L === 'co') {
      P([[-4,0],[-3,330],[3,330],[4,0]],'#7d6250'); const T = [], B = [], k = 1-.25*Math.abs(v.b), y0 = u => Math.sin(t*5.2-u*5+v.i)*(5+15*u)*(1+Math.abs(v.b)*2.5)+v.b*40*u; for (let i = 0; i <= 12; i++) { const u = i/12; T.push([3+u*112*k,322+y0(u)-u*10]); B.unshift([3+u*(i === 12 ? 92 : 112)*k,236+y0(u)-u*6]); }
      const vd = w.sc.flow.canh === 'vodang'; P([...T,...B],vd ? '#eef1ee' : '#d8a24a'); const Y = o.y-(279+y0(.45))*c, X = o.x+52*k*c, r = 23*c; if (vd) { g.fillStyle = '#39424e'; g.beginPath(); g.arc(X,Y,r,0,TAU); g.fill(); g.fillStyle = '#eef1ee'; g.beginPath(); g.arc(X,Y,r*.9,-Math.PI/2,Math.PI/2); g.arc(X,Y+r*.45,r*.45,Math.PI/2,-Math.PI/2,true); g.arc(X,Y-r*.45,r*.45,Math.PI/2,-Math.PI/2); g.fill(); } else { g.fillStyle = '#fbe7b8'; g.fillRect(X-15*c,Y-18*c,30*c,36*c); }
    } else if (L === 'longden') {
      P([[-4,0],[-3,205],[3,205],[4,0]],'#54496a'); P([[-2,198],[-2,206],[50,212],[50,204]],'#54496a'); g.save(); g.translate(o.x+46*c,o.y-206*c); g.rotate(-b*1.2); g.strokeStyle = '#54496a'; g.lineWidth = 2.5*c; g.beginPath(); g.moveTo(0,0); g.lineTo(0,22*c); g.stroke();
      const Q = g.createRadialGradient(0,50*c,4*c,0,50*c,92*c); Q.addColorStop(0,'rgba(255,220,140,.7)'); Q.addColorStop(1,'rgba(255,200,110,0)'); g.fillStyle = Q; g.beginPath(); g.arc(0,50*c,92*c,0,TAU); g.fill(); g.fillStyle = '#ef9a4c'; g.beginPath(); g.ellipse(0,50*c,25*c,29*c,0,0,TAU); g.fill(); g.fillStyle = '#ffd993'; g.beginPath(); g.ellipse(0,50*c,11*c,27*c,0,0,TAU); g.fill(); g.fillStyle = '#6d4b4e'; g.fillRect(-13*c,19*c,26*c,6*c); g.fillRect(-13*c,76*c,26*c,6*c); g.fillRect(-1.5*c,82*c,3*c,22*c); g.restore();
    }
    g.restore();
  }
  function ve(w,V,lop) {
    const D = w._dat; if (!la(w) || !D) return; const g = ctx, sau = lop === 1; g.save(); g.shadowBlur = 0;
    if (lop === 0) D.ev.forEach(e => dau(g,w,V,e));
    else { const L = D.vat.filter(v => (v.z > 0) === sau).sort((a,b) => b.z-a.z), vatL = () => L.forEach(v => vat(g,w,V,v)), hat = () => D.ev.forEach(e => bay(g,w,V,e,sau)); if (sau) { vatL(); hat(); } else { hat(); vatL(); } }
    g.restore();
  }
  return {buoc, ve, rung, kieu, VO};
})();
