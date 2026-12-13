'use strict';

/* Bang phái trong phim `flow`: hiệu ứng riêng của từng phái và cảnh mở đầu kiểu thẻ đấu.
   flow.sect = {a:'thieulam', b:'tinhtuc'}
   cue.fx    = 'docKhi' | 'bichLan' | 'tuDoc' | 'kimQuang' | 'kimChung' | 'suTuHong' | 'nutDat'
   flow.intro = {card:[t0,t1], title, a:{phai,chieu,chu}, b:{...}, count:[[t,'3'],...], go:[t,'CHIẾN!']}  */
const SECTS = {
  tinhtuc:  {main:'#7dff6a', pale:'#d8ffc4', deep:'#1f6b3c', smoke:'#4fae5c'},
  thieulam: {main:'#ffc94d', pale:'#fff3c8', deep:'#8a5a12', smoke:'#d9b26a'},
};

function sectPuff(w, x, y, vx, vy, r, gr, a, life, color) { w.particles.push({type:'smoke', x, y, vx, vy, r, gr, a, life, max:life, color}); }

/* mỗi bước: độc khí bám lưỡi đao, kim quang theo đầu côn khi vung mạnh, và thêm màu phái vào mỗi đòn trúng */
function sectStep(w) {
  const S = w.sc.flow.sect, R = w.rng;
  for (const a of w.actors) {
    const c = SECTS[S[a.id]]; if (!c) continue;
    const G = weaponGeom(a), tip = G.tip, old = a._sectTip || tip, v = Math.hypot(tip.x-old.x,tip.y-old.y); a._sectTip = {...tip};
    if (S[a.id] === 'tinhtuc') {
      if (w.step%3 === 0) sectPuff(w,tip.x,tip.y,(R()-.5)*60,-40-R()*60,7,42,.2,.5,c.smoke);
      if (v > 22 && w.step%2 === 0) w.particles.push({type:'ember', x:tip.x, y:tip.y, vx:(R()-.5)*160, vy:-R()*120, r:5+R()*4, life:.4, max:.4, color:c.main, g:-200});
    } else if (v > 34 && w.step%2 === 0) w.particles.push({type:'ember', x:tip.x, y:tip.y, vx:(R()-.5)*90, vy:(R()-.5)*90, r:5+R()*3, life:.28, max:.28, color:c.main, g:0});
  }
  for (let i = w._sectHit || 0; i < w.hitLog.length; i++) {
    const h = w.hitLog[i], a = w.byId[h.a], o = w.byId[h.b], c = SECTS[S[h.a]]; if (!c || !o) continue;
    const p = h.region === 'weapon' ? weaponGeom(o).at(0) : o.J[h.region] || o.J.neck;
    if (S[h.a] === 'tinhtuc') { for (let k = 0; k < (h.region === 'weapon' ? 3 : 9); k++) sectPuff(w,p.x+(R()-.5)*30,p.y+(R()-.5)*30,(R()-.5)*320,-R()*220,12,90,.24,.6,c.smoke); }
    if (h.region !== 'weapon') w.burst(p.x,p.y,-Math.PI/2,3,12,[c.main,c.pale],300,1100,.4,5);
  }
  w._sectHit = w.hitLog.length;
  // `drain`: Hóa Công Đại Pháp, khí bị hút từ ngực đối thủ về lòng bàn tay. {by, part, t0, t1}
  for (const d of w.sc.flow.drain || []) if (w.t >= d.t0 && w.t <= d.t1) {
    const a = w.byId[d.by], o = w.actors.find(x => x !== a), h = a.J[d.part || 'handB'], T = SECTS.tinhtuc;
    for (let i = 0; i < 2; i++) { const s = [o.J.head,o.J.handF,o.J.kneeF,o.J.pelvis][(w.step+i)%4], n = .22+R()*.1; w.particles.push({type:'ember', x:s.x, y:s.y, vx:(h.x-s.x)/n*1.15, vy:(h.y-s.y)/n*1.15, r:8+R()*5, life:n, max:n, color:i ? T.main : T.pale, g:0}); }
    if (w.step%2 === 0) { const b = a.J.neck; w.particles.push({type:'ember', x:h.x, y:h.y, vx:(b.x-h.x)*5.2, vy:(b.y-h.y)*5.2, r:9, life:.24, max:.24, color:T.main, g:0}); }
    if (w.step%3 === 0) { sectPuff(w,h.x,h.y,(R()-.5)*160,-60-R()*120,12,70,.3,.5,T.smoke); w.ring(h.x,h.y,T.main,260,.16,4); }
    if (w.step%10 === 0) w.sfx('zap',a,.5);
  }
}

function sectFx(w, a, kind, part) {
  const R = w.rng, J = a.J, g = a.ground, G = weaponGeom(a), T = SECTS.tinhtuc, L = SECTS.thieulam;
  if (kind === 'docKhi') {                        // khói độc lan sát đất
    for (let i = 0; i < 26; i++) { const d = R() < .5 ? -1 : 1; sectPuff(w,a.x+d*(30+R()*90),g+6-R()*14,d*(160+R()*640),-R()*16,16,52,.3,1.2+R()*.8,i%3 ? T.smoke : '#8fe08a'); }
  } else if (kind === 'tuDoc') {                  // khí độc cuộn vào lưỡi đao
    for (let i = 0; i < 18; i++) { const n = i/18*TAU, q = 150+R()*50; sectPuff(w,G.at(50).x+Math.cos(n)*q,G.at(50).y+Math.sin(n)*q,-Math.cos(n)*520,-Math.sin(n)*520,14,20,.24,.4,T.main); }
    w.ring(G.at(50).x,G.at(50).y,T.main,500,.25,5);
  } else if (kind === 'bichLan') {                // lửa lân tinh xanh bùng lên
    const p = G.at(G.D.seg.to*.8);
    for (let i = 0; i < 26; i++) w.particles.push({type:'ember', x:p.x+(R()-.5)*40, y:p.y+(R()-.5)*40, vx:(R()-.5)*520, vy:-150-R()*620, r:8+R()*12, life:.45+R()*.35, max:.8, color:R() < .4 ? T.pale : T.main, g:-500});
    for (let i = 0; i < 10; i++) sectPuff(w,p.x,p.y,(R()-.5)*300,-R()*300,16,120,.22,.7,T.deep);
    w.ring(p.x,p.y,T.main,1300,.22,9);
  } else if (kind === 'kimQuang') {               // kim quang tỏa từ gốc côn
    w.ring(a.x,g-20,L.main,1300,.5,12); w.ring(a.x,g-60,L.pale,800,.45,7); w.particles.push({type:'shock', x:a.x, y:g, r:20, vr:1400, life:.35, max:.35, color:L.main});
    w.burst(a.x,g-12,-Math.PI/2,2.6,20,[L.main,L.pale],300,1100,.5,5);
  } else if (kind === 'kimChung') {               // Kim Chung Tráo: chuông khí
    w.particles.push({type:'bell', x:a.x, y:g, life:.75, max:.75, color:L.main, pale:L.pale}); w.ring(a.x,g-190,L.pale,1700,.3,10); w.burst(a.x+(Math.sign(a.fx) || 1)*215,g-260,0,2.4,26,['#ffffff',L.main,L.pale],500,1700,.45,6); w.sfx('slam',a,.8);
  } else if (kind === 'suTuHong') {               // Sư Tử Hống: sóng âm hình cung lan về trước mặt
    const f = Math.sign(a.fx) || 1; for (let i = 0; i < 4; i++) w.particles.push({type:'roar', x:J.head.x+f*40, y:J.head.y, f, r:-i*70, vr:1500, life:.7, max:.7, color:L.pale});
    w.shake = Math.max(w.shake,18); w.sfx('slam',a,1);
  } else if (kind === 'nutDat') {                 // đầu côn nện sàn: nứt đất, đá văng
    const p = part ? J[part] : G.tip, segs = [];     // part: nứt dưới chỗ thân người đập xuống
    for (let i = 0; i < 16; i++) { const n = -Math.PI/2+(R()-.5)*2.2, v = 500+R()*800, q = .5+R()*.4; w.particles.push({type:'debris', x:p.x, y:g-6, vx:Math.cos(n)*v, vy:Math.sin(n)*v, rot:R()*TAU, vr:(R()-.5)*30, s:6+R()*11, life:q, max:q}); }
    // nứt tỏa hình quạt xuống mặt cắt của sàn, mỗi đường rẽ thêm một nhánh
    for (const n of [.04,.3,.75,1.3,1.85,2.4,2.84,3.1]) { let x = p.x, y = g; const flat = Math.abs(Math.cos(n)); for (let i = 0; i < 6; i++) { const q = n+(R()-.5)*.8, v = (22+R()*26)*(.6+flat*.8), nx = x+Math.cos(q)*v, ny = Math.max(g+2,y+Math.sin(q)*v*.6); segs.push([x,y,nx,ny]); if (i === 2) segs.push([nx,ny,nx+Math.cos(n+.7)*40,ny+20+R()*18]); x = nx; y = ny; } }
    w.particles.push({type:'crack', segs, life:2.6, max:2.6, color:L.main}, {type:'shock', x:p.x, y:g, r:20, vr:1700, life:.4, max:.4, color:L.main});
    w.burst(p.x,g-10,-Math.PI/2,2.4,22,['#ffffff',L.main,L.pale],400,1400,.45,5);
  }
}

/* chuông khí: hình quả chuông viền vàng, hai vành ngang, lóe mạnh lúc bị đánh vào rồi tan */
function drawBell(p, k) {
  const s = 1+(1-k)*.1, flash = clamp01((k-.72)/.28), rim = 235, top = 430;
  ctx.translate(p.x,p.y); ctx.scale(s,s); ctx.lineJoin = 'round'; ctx.globalAlpha = Math.min(1,k*1.6);
  ctx.beginPath(); ctx.moveTo(-rim,0); ctx.bezierCurveTo(-190,-70,-195,-190,-175,-290); ctx.bezierCurveTo(-155,-390,-80,-top,0,-top); ctx.bezierCurveTo(80,-top,155,-390,175,-290); ctx.bezierCurveTo(195,-190,190,-70,rim,0); ctx.closePath();
  ctx.fillStyle = rgba(hexToRgbSect(p.color),.16+.3*flash); ctx.fill();
  ctx.shadowColor = p.color; ctx.shadowBlur = 30; ctx.strokeStyle = p.color; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2+5*flash; ctx.stroke();
  ctx.strokeStyle = p.pale; ctx.lineWidth = 5; for (const [y,x] of [[-70,198],[-300,172]]) { ctx.beginPath(); ctx.ellipse(0,y,x,20,0,0,Math.PI); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,-top-20,20,0,TAU); ctx.stroke();
}
function drawRoar(p, k) {
  ctx.globalAlpha = k*.7; ctx.strokeStyle = p.color; ctx.lineWidth = 4+10*k;
  if (p.r > 5) { ctx.beginPath(); ctx.arc(p.x,p.y,p.r,p.f > 0 ? -.75 : Math.PI-.75,p.f > 0 ? .75 : Math.PI+.75); ctx.stroke(); }
}

/* ---------- thẻ đấu ---------- */
/* Dáng hai người trên thẻ được dựng trước bằng một thế giới nhỏ, nên cùng một kịch bản luôn ra cùng một hình. */
function introCast(w) {
  if (w._introCast) return w._introCast;
  const P = (t,q) => ({t,x:0,y:0,f:1,r:0,...q}), I = w.sc.flow.intro, dur = I.card[1]-I.card[0]+.2;
  const A = [P(0,{H:226,l:-.04,hd:-.05,hF:[104,-10],hB:[86,-46],w:1.5,fF:[84,0],fB:[-92,0],face:'angry'}),P(.5,{H:206,l:.04,hF:[100,-14],hB:[92,-60]}),P(dur*.6,{H:198,l:.08,hF:[100,-18],hB:[96,-64]}),P(dur,{H:186,l:.14,hF:[104,-24],hB:[100,-60]})];
  const B = [P(0,{f:-1,H:190,l:.35,hd:-.2,hF:[20,-90],hB:[-90,-40],w:-1.2,fF:[120,0],fB:[-120,0],face:'angry'}),P(.5,{f:-1,H:132,l:.62,hd:-.35,hF:[128,-64],hB:[-110,-64],w:-.95,fF:[150,0],fB:[-150,0]}),P(dur*.6,{f:-1,H:124,l:.68,hF:[134,-58],hB:[-116,-72],w:-.85}),P(dur,{f:-1,H:112,l:.76,hF:[140,-50],hB:[-120,-78],w:-.75})];
  const base = w.sc.actors, film = {title:'', titleFor:0, duration:dur, fps:60, soft:true, scene:'bamboo', combat:'v2', pace:'duel', physics:'cinematic', open:true,
    actors:base.map(a => ({id:a.id, weapon:a.weapon, color:a.color, x:a.id === 'a' ? 0 : 4000, y:1400, style:a.style})), events:[],
    flow:{a:A, b:B.map(q => ({...q,x:4000})), contacts:[], softSpine:true, feel:true, footSpeed:85, bulk:w.sc.flow.bulk, free:[{by:'a',t0:-1,t1:99}]}};
  const m = new World(parseScript(JSON.stringify(film))), shots = [];
  for (let i = 0; i < Math.round(dur/DT) && !m.done; i++) { m.tick(); shots.push(m.actors.map(a => ({J:a.J, x:a.x}))); }
  return (w._introCast = {m,shots});
}
function introFigure(w, i, t, x, y, scale) {
  const C = introCast(w), s = C.shots[clamp(Math.round(t/DT),0,C.shots.length-1)][i], a = C.m.actors[i];
  ctx.save(); ctx.translate(x,y); ctx.scale(scale,scale); ctx.translate(-s.x,-a.ground); a.x = s.x; a.J = s.J; a.ghosts = []; drawActor(a,s.J); ctx.restore();
}
function introText(txt, x, y, size, o = {}) {
  ctx.save(); ctx.translate(x,y); ctx.scale(o.sx || 1,o.sy || 1); ctx.rotate(o.rot || 0); ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.font = `900 ${size}px "Segoe UI Black","Arial Black","Segoe UI",sans-serif`;
  ctx.lineWidth = size*.2; ctx.strokeStyle = '#07080d'; ctx.strokeText(txt,0,size*.05); ctx.fillStyle = o.fill || '#ffffff'; ctx.fillText(txt,0,0); ctx.restore();
}
function drawIntro(w) {
  const I = w.sc.flow && w.sc.flow.intro; if (!I) return;
  const t = w.t, [c0,c1] = I.card, ease = u => 1-(1-u)**3;
  ctx.save();
  if (t < c1) {
    const u = t-c0, OPEN = .5, out = clamp01((t-(c1-OPEN))/OPEN), go = out*out*1500, inn = 1-ease(clamp01((u-.24)/.22));
    const yl = 1130, yr = 800, n = Math.hypot(W,yr-yl), nx = (yl-yr)/n, ny = W/n;       // đường chéo chia thẻ, (nx,ny) hướng xuống dưới
    if (!out) { ctx.fillStyle = '#050608'; ctx.fillRect(0,0,W,H); }
    const half = (who, top) => {
      const d = top ? -1 : 1, slide = inn*1250, S = SECTS[w.sc.flow.sect[who]], T = I[who];
      ctx.save(); ctx.translate(d*(nx*go)+d*slide*-1,d*(ny*go));
      ctx.beginPath(); if (top) { ctx.moveTo(-1300,-1600); ctx.lineTo(W+1300,-1600); ctx.lineTo(W+1300,yr-1300*(yl-yr)/W); ctx.lineTo(-1300,yl+1300*(yl-yr)/W); } else { ctx.moveTo(-1300,H+1600); ctx.lineTo(W+1300,H+1600); ctx.lineTo(W+1300,yr-1300*(yl-yr)/W); ctx.lineTo(-1300,yl+1300*(yl-yr)/W); } ctx.closePath(); ctx.clip();
      const g = ctx.createLinearGradient(0,top ? 0 : 900,W,top ? 1100 : H);
      for (const [p,c] of top ? [[0,'#14051d'],[.55,'#2c0f2e'],[1,'#12422a']] : [[0,'#0c1f45'],[.5,'#16345f'],[1,'#6b4310']]) g.addColorStop(p,c);
      ctx.fillStyle = g; ctx.fillRect(-1300,-1600,W+2600,H+3200);
      // nét quét mảnh chạy chéo phía sau người
      ctx.strokeStyle = rgba(hexToRgbSect(S.main),.13); for (let i = 0; i < 12; i++) { const q = (i*171+u*170*d)%2200-560; ctx.lineWidth = 4+(i*7)%22; ctx.beginPath(); ctx.moveTo(q,top ? -100 : H+100); ctx.lineTo(q+620,top ? 1200 : 700); ctx.stroke(); }
      ctx.globalAlpha = .16; ctx.fillStyle = S.main; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 430px "Microsoft YaHei","SimHei",serif'; ctx.fillText(T.chu,W/2-d*30*u,top ? 470 : 1420); ctx.globalAlpha = 1;
      const drift = d*26*u;
      if (top) { introFigure(w,w.actors.indexOf(w.byId[who]),Math.max(0,u-.3),690+drift,838,1.42); }
      else introFigure(w,w.actors.indexOf(w.byId[who]),Math.max(0,u-.3),330+drift,1668,1.3);
      // chữ kéo giãn lúc vào rồi đứng yên
      const k = clamp01((u-.62)/.2), sy = 1+(1-ease(k))*2.2; ctx.globalAlpha = k*clamp01(1-out*5);
      const tx = top ? 60 : W-60, al = top ? 'left' : 'right', y = top ? 215 : 1735;
      introText(T.phai,tx,y-(top ? 92 : 100),62,{align:al,fill:S.main}); introText(T.chieu,tx,y+(top ? 14 : 0),T.size || 118,{align:al,sy});
      ctx.restore();
    };
    half('b',true); half('a',false);
    // vệt chém trắng mở màn, rồi là đường phân đôi
    const cut = clamp01(u/.26);
    if (!out) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = u < .34 ? 16 : 12; ctx.shadowColor = '#ffffff'; ctx.shadowBlur = 26; ctx.beginPath(); ctx.moveTo(-40,yl+12); ctx.lineTo(lerp(-40,W+40,ease(cut)),lerp(yl+12,yr-12,ease(cut))); ctx.stroke(); ctx.restore(); }
    const v = clamp01((u-.72)/.16), q = (1+(1-ease(v))*.45)*(1+out*1.5);
    if (v > 0 && out < .5) { ctx.save(); ctx.globalAlpha = v*(1-out*2); ctx.translate(W/2,(yl+yr)/2); ctx.scale(q,q); ctx.fillStyle = '#07080d'; ctx.beginPath(); ctx.arc(0,0,98,0,TAU); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#ffffff'; ctx.stroke(); introText('VS',0,2,92,{fill:'#ff3b4e',rot:-.1}); ctx.restore(); }
    if (u > .62 && u < .74) { ctx.fillStyle = `rgba(255,255,255,${.55*(1-(u-.62)/.12)})`; ctx.fillRect(0,0,W,H); }
  }
  const word = (txt, t0, len, size, fill) => { const u = t-t0; if (u < 0 || u > len) return; const s = 1+(1-ease(clamp01(u/.14)))*1.4, f = clamp01((len-u)/.14); ctx.save(); ctx.globalAlpha = f*clamp01(u/.05); introText(txt,W/2,430,size,{sx:s,sy:s*(1+(1-f)*.5),fill}); ctx.restore(); };
  (I.count || []).forEach(([t0,txt],i) => word(txt,t0,.72,230,'#ffffff'));
  if (I.go) word(I.go[1],I.go[0],.75,170,'#ffd24a');
  ctx.restore();
}
function hexToRgbSect(h) { return [1,3,5].map(i => parseInt(h.slice(i,i+2),16)); }
