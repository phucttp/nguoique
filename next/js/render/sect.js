'use strict';

/* Bang phái trong phim `flow`: hiệu ứng riêng của từng phái và cảnh mở đầu kiểu thẻ đấu.
   flow.sect = {a:'thieulam', b:'tinhtuc'}
   cue.fx    = 'docKhi' | 'bichLan' | 'tuDoc' | 'kimQuang' | 'kimChung' | 'suTuHong' | 'nutDat' | 'chuongNut' | 'chuongVo'
   flow.intro = {card:[t0,t1], title, a:{phai,chieu,chu}, b:{...}, count:[[t,'3'],...], go:[t,'CHIẾN!']}  */
const SECTS = {
  tinhtuc:  {main:'#7dff6a', pale:'#d8ffc4', deep:'#1f6b3c', smoke:'#4fae5c', tim:'#8b4dff'},
  thieulam: {main:'#ffc94d', pale:'#fff3c8', deep:'#8a5a12', smoke:'#d9b26a'},
};

function sectPuff(w, x, y, vx, vy, r, gr, a, life, color) { w.particles.push({type:'smoke', x, y, vx, vy, r, gr, a, life, max:life, color}); }

/* mỗi bước: độc khí bám lưỡi đao, kim quang theo đầu côn khi vung mạnh, và thêm màu phái vào mỗi đòn trúng */
function sectStep(w) {
  const S = w.sc.flow.sect, R = w.rng, nhuong = gonFx(w) && Flow.chinhGan(w,.1,.3);      // quanh đòn quyết định thì khói và tàn lửa phụ nhường chỗ (DC-43)
  if (!nhuong) for (const a of w.actors) {
    const c = SECTS[S[a.id]]; if (!c) continue;
    const G = weaponGeom(a), tip = G.tip, old = a._sectTip || tip, v = Math.hypot(tip.x-old.x,tip.y-old.y); a._sectTip = {...tip};
    if (S[a.id] === 'tinhtuc') {
      if (w.step%3 === 0) sectPuff(w,tip.x,tip.y,(R()-.5)*60,-40-R()*60,7,42,.2,.5,gonFx(w) && w.step%6 === 0 ? '#5b2f9c' : c.smoke);
      if (v > 22 && w.step%2 === 0) w.particles.push({type:'ember', x:tip.x, y:tip.y, vx:(R()-.5)*160, vy:-R()*120, r:5+R()*4, life:.4, max:.4, color:gonFx(w) && w.step%4 === 0 ? c.tim : c.main, that:gonFx(w), g:-200});
    } else if (v > 34 && w.step%2 === 0) w.particles.push({type:'ember', x:tip.x, y:tip.y, vx:(R()-.5)*90, vy:(R()-.5)*90, r:5+R()*3, life:.28, max:.28, color:c.main, g:0});
  }
  for (let i = w._sectHit || 0; i < w.hitLog.length; i++) {
    const h = w.hitLog[i], a = w.byId[h.a], o = w.byId[h.b], c = SECTS[S[h.a]]; if (!c || !o) continue;
    const p = h.region === 'weapon' ? weaponGeom(o).at(0) : o.J[h.region] || o.J.neck;
    if (S[h.a] === 'tinhtuc' && w.sc.flow.thuong && h.region !== 'weapon' && !weaponGeom(a).D.twoHand) continue;   // đao trúng người: khói và đốm độc xanh đè mất vệt chém, bỏ (DC-32)
    if (S[h.a] === 'tinhtuc') { for (let k = 0; k < (gonFx(w) ? 2 : h.region === 'weapon' ? 3 : 9); k++) sectPuff(w,p.x+(R()-.5)*30,p.y+(R()-.5)*30,(R()-.5)*320,-R()*220,12,90,.24,.6,c.smoke); }
    if (h.region !== 'weapon' && !gonFx(w)) w.burst(p.x,p.y,-Math.PI/2,3,12,[c.main,c.pale],300,1100,.4,5);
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

function sectFx(w, a, kind, part, k = 1) {
  const R = w.rng, J = a.J, g = a.ground, G = weaponGeom(a), T = SECTS.tinhtuc, L = SECTS.thieulam;
  if (kind === 'docKhi') {                        // khói độc lan sát đất
    for (let i = 0; i < 26; i++) { const d = R() < .5 ? -1 : 1; sectPuff(w,a.x+d*(30+R()*90),g+6-R()*14,d*(160+R()*640),-R()*16,16,52,.3,1.2+R()*.8,i%3 ? T.smoke : '#8fe08a'); }
  } else if (kind === 'tuDoc') {                  // khí độc cuộn vào lưỡi đao
    for (let i = 0; i < 18; i++) { const n = i/18*TAU, q = 150+R()*50; sectPuff(w,G.at(50).x+Math.cos(n)*q,G.at(50).y+Math.sin(n)*q,-Math.cos(n)*520,-Math.sin(n)*520,14,20,.24,.4,T.main); }
    w.ring(G.at(50).x,G.at(50).y,T.main,500,.25,5);
  } else if (kind === 'bichLan') {                // lửa lân tinh xanh bùng lên
    const p = G.at(G.D.seg.to*.8);
    const gon = gonFx(w); for (let i = 0; i < (gon ? 18 : 26); i++) w.particles.push({type:'ember', that:gon, x:p.x+(R()-.5)*40, y:p.y+(R()-.5)*40, vx:(R()-.5)*520, vy:-150-R()*620, r:(8+R()*12)*(gon ? .55 : 1), life:.45+R()*.35, max:.8, color:R() < .4 ? T.pale : T.main, g:-500});
    for (let i = 0; i < 10; i++) sectPuff(w,p.x,p.y,(R()-.5)*300,-R()*300,16,120,.22,.7,T.deep);
    w.ring(p.x,p.y,T.main,1300,.22,9);
  } else if (kind === 'kimQuang') {               // kim quang tỏa từ gốc côn
    if (!gonFx(w)) { w.ring(a.x,g-20,L.main,1300,.5,12); w.ring(a.x,g-60,L.pale,800,.45,7); w.particles.push({type:'shock', x:a.x, y:g, r:20, vr:1400, life:.35, max:.35, color:L.main}); } else w.dust(a,1.2);
    w.burst(a.x,g-12,-Math.PI/2,2.6,20,[L.main,L.pale],300,1100,.5,5);
  } else if (kind === 'kimChung' || kind === 'chuongNut') {               // Kim Chung Tráo: chuông khí; chuongNut là chuông đang rạn
    w.particles.push({type:'bell', x:a.x, y:g, life:.75, max:.75, color:L.main, pale:L.pale, nut:kind === 'chuongNut'}); gonFx(w) || w.ring(a.x,g-190,L.pale,1700,.3,10); part === 'dinh' ? w.burst(a.x,g-440,-Math.PI/2,2.4,26,['#ffffff',L.main,L.pale],500,1700,.45,6) : w.burst(a.x+(Math.sign(a.fx) || 1)*215,g-260,0,2.4,26,['#ffffff',L.main,L.pale],500,1700,.45,6); w.sfx('slam',a,.8);
  } else if (kind === 'suTuHong') {               // Sư Tử Hống: sóng âm hình cung lan về trước mặt
    const f = Math.sign(a.fx) || 1; for (let i = 0; i < (gonFx(w) ? 2 : 4); i++) w.particles.push({type:'roar', x:J.head.x+f*40, y:J.head.y, f, r:-i*70, vr:1500, life:.7, max:.7, color:L.pale});
    w.shake = Math.max(w.shake,18); w.sfx('slam',a,1);
  } else if (kind === 'chuongVo') {               // chuông vỡ: bỏ vỏ chuông, mảnh vàng bung ra từ vành chuông
    for (const p of w.particles) if (p.type === 'bell') p.life = 0;
    for (let i = 0; i < 34; i++) { const n = -Math.PI*(i+.5)/34, x = Math.cos(n)*215, y = Math.sin(n)*400, v = 700+R()*900, q = .45+R()*.35; w.particles.push({type:'debris', mau:true, nhon:.18+R()*.25, x:a.x+x, y:g+y, vx:x/215*v, vy:y/400*v*.8, rot:R()*TAU, vr:(R()-.5)*26, s:26+R()*46, life:q, max:q, color:i%3 ? L.main : L.pale}); }
    w.shake = Math.max(w.shake,16);
  } else if (kind === 'docCon') {                 // khói độc bò dọc thân côn đối thủ, từ chỗ bàn tay nắm về tay cầm. k: 0 ở tay nắm, 1 tới tay cầm côn
    const G2 = weaponGeom(w.actors.find(x => x !== a)), s = 165*(1-k);
    for (let i = 0; i < 7; i++) { const q = G2.at(s+R()*(165-s)*.6+(R()-.5)*18); sectPuff(w,q.x,q.y+(R()-.5)*10,(R()-.5)*50,-20-R()*50,8,24,.6,.4+R()*.3,i%3 ? T.smoke : '#8fe08a'); }
    const q = G2.at(s); w.burst(q.x,q.y,-Math.PI/2,2.6,4,[T.main,T.pale],120,420,.25,3,0,.9);
  } else if (kind === 'phunDoc') {                // hất bột độc: luồng khói phóng thẳng từ lòng bàn tay trái vào mặt đối thủ, xa thì loe ra
    const o = w.actors.find(x => x !== a), h = J.handB, n = Math.atan2(o.J.head.y+20-h.y,o.J.head.x-h.x), d = Math.hypot(o.J.head.x-h.x,o.J.head.y-h.y);
    for (let i = 0; i < 46; i++) { const g = n+(R()-.5)*.42, v = d*(1.6+R()*2.6); sectPuff(w,h.x+(R()-.5)*20,h.y+(R()-.5)*20,Math.cos(g)*v,Math.sin(g)*v,9+R()*8,95,.62,.5+R()*.5,i%3 ? '#58c94f' : '#5b2f9c'); }
    for (let i = 0; i < 22; i++) { const g = n+(R()-.5)*.26, v = d*(1.8+R()*2.2); sectPuff(w,h.x,h.y,Math.cos(g)*v,Math.sin(g)*v,7+R()*5,42,.85,.3+R()*.25,i%2 ? '#c8ff8a' : '#8dff5c'); }      // lõi bột sáng, nổi trên nền tối
    w.burst(h.x,h.y,n,.5,60,[T.main,T.pale,'#d8ffa0'],1100,3600,.36,4,300,.93); w.sfx('dash',a,1); w.sfx('xoet',a,.8);
  } else if (kind === 'luoi') {                   // lưới đao: một đường chém tím xé ngang khung hình qua chỗ đối thủ, người chém không thấy đâu. k: góc
    const o = w.actors.find(x => x !== a), p = {x:(o.J.neck.x+o.J.pelvis.x)/2, y:(o.J.neck.y+o.J.pelvis.y)/2}, G2 = weaponGeom(o).at(0);
    w.particles.push({type:'cut', x:p.x, y:p.y, ang:k, L:1500, wd:30, color:'#8b4dff', life:.26, max:.26},{type:'cut', x:p.x+Math.sin(k)*34, y:p.y-Math.cos(k)*34, ang:k+.03, L:900, wd:9, color:'#9dff7a', life:.2, max:.2});
    w.burst(G2.x,G2.y,k,1.4,22,['#c08bff','#8b4dff','#ffffff','#9dff7a'],900,3600,.24,3.4,1500,.9); (o._jolt ||= []).push({t:w.t, dir:Math.cos(k) >= 0 ? 1 : -1, k:1.5}); AutoCam.kick(w,k,1500); w.dust(o,1.2); w.sfx('xe',a,1.1); w.sfx('clash',o,1.1);
  } else if (kind === 'nutDat') {                 // đầu côn nện sàn: nứt đất, đá văng
    const p = part ? J[part] : G.tip, segs = [];     // part: nứt dưới chỗ thân người đập xuống
    for (let i = 0; i < 16; i++) { const n = -Math.PI/2+(R()-.5)*2.2, v = 500+R()*800, q = .5+R()*.4; w.particles.push({type:'debris', x:p.x, y:g-6, vx:Math.cos(n)*v, vy:Math.sin(n)*v, rot:R()*TAU, vr:(R()-.5)*30, s:6+R()*11, life:q, max:q}); }
    // nứt tỏa hình quạt xuống mặt cắt của sàn, mỗi đường rẽ thêm một nhánh
    for (const n of [.04,.3,.75,1.3,1.85,2.4,2.84,3.1]) { let x = p.x, y = g; const flat = Math.abs(Math.cos(n)), nhanh = Math.round(3+3*Math.min(1.4,k)/1.4); for (let i = 0; i < nhanh; i++) { const q = n+(R()-.5)*.8, v = (22+R()*26)*(.6+flat*.8), nx = x+Math.cos(q)*v, ny = Math.max(g+2,y+Math.sin(q)*v*.6); segs.push([x,y,nx,ny]); if (i === 2) segs.push([nx,ny,nx+Math.cos(n+.7)*40,ny+20+R()*18]); x = nx; y = ny; } }
    const da = w.sc.flow.datda, song = 1+1.6*Math.min(1.4,k)/1.4; w.particles.push({type:'crack', segs, life:song, max:song, color:da ? null : L.main, da},   // flow.datda: nứt đá cùng tông sàn, không ánh vàng   // nứt to và lâu theo sức đòn k: đòn nặng dần thì nứt lớn dần, sàn không nứt kín (DC-23)
      ...(gonFx(w) ? [] : [{type:'shock', x:p.x, y:g, r:20, vr:1700, life:.4, max:.4, color:da ? 'rgba(170,178,187,.55)' : L.main}]));
    w.burst(p.x,g-10,-Math.PI/2,2.4,22,da ? ['#c9ced4','#9aa3ad','#6b7480'] : ['#ffffff',L.main,L.pale],400,1400,.45,5);
  }
}

/* chuông khí: hình quả chuông viền vàng, hai vành ngang, lóe mạnh lúc bị đánh vào rồi tan */
function drawBell(p, k) {
  const s = 1+(1-k)*.1, flash = clamp01((k-.72)/.28), rim = 235, top = 430;
  ctx.translate(p.x,p.y); ctx.scale(s,s); ctx.lineJoin = 'round'; ctx.globalAlpha = Math.min(1,k*1.6);
  ctx.beginPath(); ctx.moveTo(-rim,0); ctx.bezierCurveTo(-190,-70,-195,-190,-175,-290); ctx.bezierCurveTo(-155,-390,-80,-top,0,-top); ctx.bezierCurveTo(80,-top,155,-390,175,-290); ctx.bezierCurveTo(195,-190,190,-70,rim,0); ctx.closePath();
  ctx.fillStyle = rgba(hexToRgbSect(p.color),p.nut ? .05+.08*flash : .16+.3*flash); ctx.fill();
  ctx.shadowColor = p.color; ctx.shadowBlur = 30; ctx.strokeStyle = p.color; ctx.lineWidth = 11; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2+5*flash; ctx.stroke();
  ctx.strokeStyle = p.pale; ctx.lineWidth = 5; for (const [y,x] of [[-70,198],[-300,172]]) { ctx.beginPath(); ctx.ellipse(0,y,x,20,0,0,Math.PI); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0,-top-20,20,0,TAU); ctx.stroke();
  if (p.nut) {                                   // vết rạn chạy từ đỉnh chuông xuống
    ctx.shadowBlur = 0; ctx.lineCap = 'round';
    for (const L of [[[0,-430],[-26,-370],[14,-318],[-20,-250],[10,-190],[-14,-120]],[[14,-318],[70,-280],[92,-214],[138,-170]],[[-20,-250],[-84,-222],[-104,-150],[-160,-110]],[[-26,-370],[-86,-340],[-118,-286]]])
      for (const [c,l] of [['#3a1d00',13],['#ffffff',5]]) { ctx.strokeStyle = c; ctx.lineWidth = l; ctx.beginPath(); L.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y)); ctx.stroke(); }
  }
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

/* ---------- khói, sóng, màn tối của phim `flow` ----------
   flow.mist  : khói độc nằm sàn [{t0, t1, by | x, dep, k, rong}]
   flow.twist : khí độc xoáy quanh người thành lốc [{by, t0, t1, k}]
   flow.waves : sóng độc bò sát sàn [{by, t0, t1, x0, x1}]
   flow.taint : khói bám dọc vũ khí [{by, t0, t1}]
   flow.dark  : nền tối bớt, người vẫn sáng [{t0, t1, k}]
   flow.after : tàn ảnh rõ khi lao nhanh [{by, t0, t1}]
   flow.dragon: dải khói độc cuộn sau người đang lao, như thân rồng [{by, t0, t1}]
   cue.song   : 'kinh' sóng kình tròn thổi dạt khói, 'loe' vòng nhỏ; cue.white: lóe trắng 0..1 */
const TIM = '#8f63d8';
function sectAir(w) {
  const F = w.sc.flow, R = w.rng, g = w.sc.ground, T = SECTS.tinhtuc, t = w.t, on = L => (L || []).filter(q => t >= q.t0 && t <= q.t1);
  const puff = (x,y,vx,vy,r,gr,a,life,color,dep = 0) => w.particles.push({type:'smoke', x, y, vx, vy, r, gr, a, life, max:life, color, dep, mem:true});
  for (const m of on(F.mist)) if (w.step%4 === 0) {
    const x = m.by ? w.byId[m.by].x : m.x, d = m.by ? w.byId[m.by].dep || 0 : m.dep || 0, wide = m.rong || 260;
    puff(x+(R()-.5)*2*wide,g-10-R()*46,(R()-.5)*90,-8-R()*26,26+R()*26,26,.13*(m.k ?? 1),1.5+R(),R() < .45 ? TIM : R() < .5 ? T.smoke : '#3f7f6a',d+(R()-.5)*160);
  }
  for (const m of on(F.twist)) {
    const a = w.byId[m.by], k = clamp01((t-m.t0)/.35);
    for (let i = 0; i < 3; i++) { const h = ((t*1.5+i/3+R()*.06)%1), n = t*13+i*2.1+h*7, r = (70+190*h)*k; puff(a.x+Math.cos(n)*r,g-20-h*430*k,-Math.sin(n)*340,-150,22+h*30,40,.34*(m.k ?? 1),.6,i === 1 ? TIM : i ? '#3a2460' : T.smoke,(a.dep || 0)+Math.sin(n)*r); }
    if (w.step%5 === 0) w.particles.push({type:'ember', x:a.x+(R()-.5)*240, y:g-R()*420, vx:(R()-.5)*500, vy:-200, r:6, life:.4, max:.4, color:T.main, g:-200});
  }
  for (const m of on(F.waves)) {
    const u = (t-m.t0)/(m.t1-m.t0), x = lerp(m.x0,m.x1,u), d = Math.sign(m.x1-m.x0) || 1;
    for (let i = 0; i < 4; i++) puff(x-d*R()*70,g-8-R()*75*(1-.3*u),d*(200+R()*260),-60-R()*190,15+R()*13,62,.36,.5+R()*.35,i%2 ? T.main : i ? TIM : T.smoke,(R()-.5)*190);
    w.particles.push({type:'ember', x:x+d*20, y:g-12-R()*60, vx:d*300, vy:-R()*460, r:7+R()*7, life:.35, max:.35, color:R() < .5 ? T.pale : T.main, g:-200});
  }
  for (const m of on(F.taint)) { const G = weaponGeom(w.byId[m.by]), p = G.at(lerp(G.D.seg.from,G.D.seg.to,.4+R()*.6)); puff(p.x,p.y,(R()-.5)*40,-30-R()*50,13,30,.8*clamp01((m.t1-t)/.6),.5,R() < .5 ? T.main : TIM); }
  for (const m of on(F.after)) if (w.step%(gonFx(w) ? 8 : 5) === 0 && !(gonFx(w) && Flow.chinhGan(w,.05,.3))) { const a = w.byId[m.by]; a.ghosts.push({J:cloneJ(a.J), life:1.15}); }
  for (const m of on(F.dragon)) {                // thân rồng khói: dải khói cuộn hình sin bám sau người đang lao
    const a = w.byId[m.by], J = a.J, x = J.pelvis.x, y = J.pelvis.y, q = t-m.t0 > DT*1.5 && m._p || {x,y}, d = Math.hypot(x-q.x,y-q.y) || 1, nx = -(y-q.y)/d, ny = (x-q.x)/d; m._p = {x,y};
    const ux = (x-q.x)/d, uy = (y-q.y)/d, di = clamp01((d-3)/7);     // khói nằm sau đuôi 130 px, sát bàn chân, người chậm lại hay đứng treo thì thôi nhả, nếu không khói nuốt mất người
    if (di > 0) for (let i = 0; i < 4; i++) { const s = Math.sin(t*26+i*.5)*40, u = i/4; puff(lerp(q.x,x,u)+nx*s-ux*130,lerp(q.y,y,u)+ny*s-uy*130,-ux*120+(R()-.5)*50,-uy*120+(R()-.5)*50,26+R()*14,40,.34*di,.5+R()*.25,i%2 ? T.main : i ? TIM : '#3a2460',(a.dep || 0)+50); }
    if (w.step%2 === 0) w.particles.push({type:'ember', x:J.handF.x+(R()-.5)*60, y:J.handF.y+(R()-.5)*60, vx:(R()-.5)*300, vy:-300*R(), r:9, life:.35, max:.35, color:T.pale, g:-200});
  }
}
function sectWave(w, a, kind, k, lech = 110) {
  const J = a.J, L = SECTS.thieulam, x = (J.handF.x+J.handB.x)/2+(Math.sign(a.fx) || 1)*lech, y = (J.handF.y+J.handB.y)/2, d = a.dep || 0;
  const gon = gonFx(w); if (!gon) w.ring(x,y,L.main,1700*k,.34,12*k); if (!gon) w.ring(x,y,L.pale,1150*k,.28,7*k);
  if (kind !== 'kinh') return;
  if (!gon) w.particles.push({type:'shock', x:a.x, y:a.ground, r:20, vr:1700*k, life:.4, max:.4, color:L.main});
  else if (a.ground-a.J.pelvis.y < 260) { w.dust(a,1.2*k); if (k >= 1.3) for (const d of [-1,1]) for (let i = 0; i < 34; i++) w.particles.push({type:'dust', x:x+d*w.rng()*60, y:a.ground-4-w.rng()*40, vx:d*(500+w.rng()*2500), vy:-w.rng()*420, r:14+w.rng()*30, life:1.1, max:1.1}); }   // gọn: không vòng sáng, chỉ bụi ép ngang mặt sàn (DC-47)
  if (gon) { w.burst(x,y,0,TAU,9,[L.main,'#ff9a2e'],1400,3200*k,.18,2.4,600,.9); w.particles.push({type:'lom', x, y, r:80*k, color:L.main, life:.13, max:.13}); }   // gọn: tia mảnh tản thưa, không thành bánh răng trắng
  else w.burst(x,y,0,TAU,26,[L.main,L.pale,'#ffffff'],500,1900*k,.4,5);
  for (const p of w.particles) if (p.type === 'smoke') { const dx = p.x-x, m = Math.hypot(dx,p.y-y) || 1; if (m < 1500) { p.vx += dx/m*1500*k; p.vy -= 240*k; p.life = Math.min(p.life,.45); } }   // kình thổi dạt khói độc
  for (const s of [-1,1]) for (let i = 0; i < 9; i++) w.particles.push({type:'dust', x:a.x+s*40, y:a.ground-4, vx:s*(300+w.rng()*900), vy:-w.rng()*120, r:12+w.rng()*14, life:.6, max:.6, dep:d});
}
/* sau nền và bóng, trước người */
function sectUnder(w, V) {
  let k = 0; for (const m of w.sc.flow.dark || []) if (w.t > m.t0 && w.t < m.t1) k = Math.max(k,m.k*clamp01(Math.min((w.t-m.t0)/.25,(m.t1-w.t)/.3)));
  const dm = danhMuc(w); k = Math.max(k,.58*dm.e);
  if (k > 0) { ctx.save(); ctx.fillStyle = `rgba(6,4,18,${k})`; ctx.fillRect(V.mid-4000,V.g-4000,8000,8000); if (dm.e) { const a = w.byId[dm.q.by], p = V.at(a.x,170,a.dep || 0), r = 620, c = ctx.createRadialGradient(p.x,p.y,20,p.x,p.y,r), m = danhPhai(w,dm.q.by) ? '255,150,40' : '130,70,255'; c.addColorStop(0,`rgba(${m},${.34*dm.e})`); c.addColorStop(1,`rgba(${m},0)`); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = c; ctx.fillRect(p.x-r,p.y-r,2*r,2*r); } ctx.restore(); }
  if (w.sc.flow.linh) Linh.draw(w,V);
}
/* ---------- vận kình trước tuyệt kỹ (DC-46, DC-47) ----------
   flow.danh: [{t, by, hinh}]. Không chữ: hai viền đen điện ảnh trượt vào, máy dí vào người vận kình, đối thủ và vũ khí lạc mờ đi, nền nhuốm màu nội công,
   sỏi và lá trúc bay ngược lên rồi bị hút vào vũ khí. Quanh lúc t phim chạy chậm, kéo dài `hinh` giây video. Không cắt cảnh. */
const DANH = {truoc:.35, sau:.3, ra:.45, hinh:1.3, vien:.09};
function danhMuc(w) {
  let o = {e:0}; for (const q of w.sc.flow?.danh || []) { const t = w.viewT ?? w.t, u = t < q.t ? clamp01(1-(q.t-t)/DANH.truoc) : clamp01(1-(t-q.t-DANH.sau)/DANH.ra), e = u*u*(3-2*u); if (e > o.e) o = {e,q}; } return o;
}
const danhPhai = (w,id) => w.sc.flow.sect?.[id] === 'thieulam';
function danhStep(w) {
  const R = w.rng;
  for (const q of w.sc.flow.danh || []) {
    const a = w.byId[q.by], tl = danhPhai(w,q.by), S = SECTS[w.sc.flow.sect?.[q.by]] || SECTS.thieulam, g = a.ground;
    if (Math.abs(w.t-q.t) <= DT*.51) {
      w.slowLeft = Math.round(DANH.sau/DT); w.slowScale = DANH.sau/(q.hinh || DANH.hinh); w.slowAcc = 0;
      w.cues.push({frame:w.frame, type:'im', pan:0, w:'', k:1, dai:(q.hinh || DANH.hinh)*.95, seed:w.frame});
      w.sfx(tl ? 'chuongchua' : 'daorit',a,1.2); w.shake = Math.max(w.shake,tl ? 24 : 12);
      if (tl) { for (const d of [-1,1]) for (let i = 0; i < 20; i++) w.particles.push({type:'dust', x:a.x+d*(20+R()*40), y:g-4-R()*22, vx:d*(500+R()*1700), vy:-R()*160, r:12+R()*20, life:.75, max:.75}); sectFx(w,a,'nutDat','footF',.5); }   // đuôi côn dộng sàn: sóng bụi ép ngang mặt đất
      else {                                                                  // hai lưỡi miết chéo nhau: tia tím, rồi ánh mắt lóe ngang
        const G = weaponGeom(a), p = G.at(52); w.burst(p.x,p.y,-Math.PI/2,2.6,26,['#c08bff','#8b4dff','#f0e4ff'],500,2300,.32,3.2,1500,.92);
        w.particles.push({type:'cut', mat:1, x:a.J.head.x+(Math.sign(a.fx) || 1)*16, y:a.J.head.y-4, ang:0, L:190, wd:9, color:'#b98cff', life:.2, max:.2});
      }
    }
    const u = w.t-(q.t-DANH.truoc);
    if (u > -.1 && w.t < q.t+DANH.sau*.8) for (let i = 0; i < 2; i++) w.particles.push({type:'hut', la:R() < .45, id:q.by, x:a.x+(R()-.5)*620, y:g-6-R()*30, vx:0, vy:-260-R()*420, s:5+R()*9, rot:R()*TAU, vr:(R()-.5)*14, life:.62, max:.62, color:S.main});
  }
}
/* cue.am: đúng 3 khung đen trắng ở cú chốt, cả phim một lần. Nền trơn, hai người thành bóng đặc, tia đen tỏa từ điểm trúng; không hạt, không hào quang nên dáng đọc ra ngay */
function amDraw(w, V, F) {
  const m = w._am, n = m ? w.frame-m.at : -1; if (n < 0 || n >= m.n) return false;
  const dao = n === 1, nen = dao ? '#000' : '#fff', net = dao ? '#fff' : '#000', o = F.find(q => q.a.id === 'b') || F[0], x = o.J.pelvis.x, y = o.J.pelvis.y, R = mulberry32(m.at*7+n);
  ctx.save(); ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle = nen; ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height); ctx.restore();
  ctx.save(); ctx.fillStyle = net; for (let i = 0; i < 46; i++) { const g = R()*TAU, r = 300+R()*260, d = .006+R()*.022; ctx.beginPath(); ctx.moveTo(x+Math.cos(g)*r,y+Math.sin(g)*r); ctx.lineTo(x+Math.cos(g-d)*2600,y+Math.sin(g-d)*2600); ctx.lineTo(x+Math.cos(g+d)*2600,y+Math.sin(g+d)*2600); ctx.fill(); } ctx.restore();
  for (const q of F) { ctx.save(); ctx.filter = dao ? 'brightness(0) invert(1)' : 'brightness(0)'; drawActor(q.a,q.J); ctx.restore(); }
  return true;
}
/* lớp trên cùng của khung: viền đen, tối bốn góc */
function danhOver(w) {
  const d = danhMuc(w);
  if (d.e) {
    const c = ctx.createRadialGradient(W/2,H*.52,W*.36,W/2,H*.52,H*.6); c.addColorStop(0,'rgba(0,0,0,0)'); c.addColorStop(1,`rgba(0,0,0,${.82*d.e})`); ctx.fillStyle = c; ctx.fillRect(0,0,W,H);
    const b = H*DANH.vien*d.e; ctx.fillStyle = '#000'; ctx.fillRect(0,0,W,b); ctx.fillRect(0,H-b,W,b);
  }
}
function sectOver(w) {
  danhOver(w);
  const q = w._white; if (!q) return; const n = w.frame-q.at, a = n < 0 ? 0 : n < 2 ? q.k : n < 5 ? q.k*.25 : 0;
  if (a) { ctx.fillStyle = `rgba(${q.mau || '255,250,235'},${a})`; ctx.fillRect(0,0,W,H); }
}
