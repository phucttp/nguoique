'use strict';

// Mặt hồ nằm ngay dưới chân kể cả khi máy tiến gần hoặc ngước lên.
function lakeSurface(w) {
  return w.sc.ground + w.cam.y - w.cam.fy * w.cam.zoom * w.cam.sy;
}
// Ba lớp vẽ sẵn, trượt theo máy với tốc độ khác nhau. Đơn vị thiết kế 1080 × 1920.
let valleyArt;
function buildValley() {
  const R = mulberry32(275);
  const layer = paint => {
    const c = document.createElement('canvas');
    c.width = (W + 320) * Net.k; c.height = 1740 * Net.k;
    const g = c.getContext('2d');
    g.scale(Net.k, Net.k);
    g.translate(160, 120);
    withCtx(g, () => paint(g));
    return c;
  };
  function haze(g, y, h, color) {
    const grad = g.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, 'transparent'); grad.addColorStop(1, color);
    g.fillStyle = grad; g.fillRect(-160, y, W + 320, h);
  }
  function ridge(g, pts, col, noise) {
    g.fillStyle = col; g.beginPath(); g.moveTo(-160, 1620);
    for (let i = 1; i < pts.length; ++i) {
      const [x, y] = pts[i - 1], [u, v] = pts[i];
      const count = Math.ceil(Math.hypot(u - x, v - y) / 9);
      for (let j = 0; j < count; ++j) {
        const k = j / count;
        g.lineTo(lerp(x, u, k) + (R() - .5) * noise, lerp(y, v, k) + (R() - .5) * noise);
      }
    }
    g.lineTo(W + 160, 1620); g.fill();
  }
  const sky = layer(g => {
    const sky = g.createLinearGradient(0, -100, 0, 1160);
    ['#060e22', '#0d344c', '#397986', '#89b7ac', '#ffdca8'].forEach((c, i) => sky.addColorStop(i / 4, c));
    g.fillStyle = sky; g.fillRect(-160, -120, W + 320, 1740);
    for (let i = 0; i < 340; i++) {
      g.fillStyle = rgba([209,244,255], R() * .7);
      g.beginPath(); g.arc(R() * 1370 - 140, R() * 720 - 80, .4 + R() * 1.65, 0, TAU); g.fill();
    }
    const glow = g.createRadialGradient(700, 505, 105, 700, 505, 485);
    glow.addColorStop(0, '#ffdf9f9e'); glow.addColorStop(.24, '#ffdfa244'); glow.addColorStop(1, '#ffdfa200');
    g.fillStyle = glow; g.fillRect(190, 0, 1040, 1080);
    g.save(); g.beginPath(); g.arc(700, 505, 123, 0, TAU); g.clip();
    g.fillStyle = '#fff6d0'; g.fillRect(565, 370, 270, 280);
    for (let i = 0; i < 100; i++) {
      g.fillStyle = 'rgba(234,176,110,.08)'; g.beginPath();
      g.arc(570 + R() * 260, 390 + R() * 240, 2 + 22 * R(), 0, TAU); g.fill();
    }
    g.restore();
    for (let i = 0; i < 34; i++) {
      g.fillStyle = 'rgba(244,240,213,.095)'; g.beginPath();
      g.ellipse(R() * W, 400 + R() * 450, R() * 200 + 30, R() * 5 + 1, -.045, 0, TAU); g.fill();
    }
    ridge(g, [[-170,600],[150,680],[365,535],[423,565],[529,795],[662,649],[703,655],[725,724],[784,770],[950,515],[1250,500]], '#396470', 20);
    haze(g, 630, 420, '#a1ccbf');
    ridge(g, [[-170,800],[280,927],[437,783],[463,802],[510,905],[627,762],[650,758],[750,940],[1020,670],[1250,700]], '#254959', 22);
    haze(g, 815, 435, '#9dbbb4');
  });
  const rocks = layer(g => {
    // Mái tháp bên bờ đối diện.
    g.save(); g.translate(210, 695); g.fillStyle = '#11253a';
    g.fillRect(-3,-305,6,90);
    for (let i = 0; i < 3; i++) {
      const y = -i * 83, e = 123 - i * 21;
      g.fillStyle = '#102332'; g.fillRect(-e * .54, y - 70, e * 1.08, 76);
      for (let j = -2; j <= 2; ++j) {
        g.fillStyle = j % 2 ? '#d67d49' : '#ffcb76'; g.fillRect(j * e * .19 - 5, y - 39, 10, 21);
      }
      g.beginPath(); g.moveTo(0, y - 111);
      g.quadraticCurveTo(e * .7, y - 39, e, y - 65);
      g.quadraticCurveTo(e * .85, y - 35, 0, y - 45);
      g.quadraticCurveTo(-e * .85, y - 35, -e, y - 65);
      g.quadraticCurveTo(-e * .7, y - 39, 0, y - 111);
      g.fillStyle = '#0b2030'; g.fill();
      g.strokeStyle = '#db9d60'; g.lineWidth = 2; g.stroke();
    }
    g.restore();
    ridge(g, [[-170,480],[-5,530],[90,684],[310,684],[337,708],[309,758],[290,896],[362,1018],[511,1196],[676,1047],[734,1000],[766,734],[824,664],[1040,664],[1115,480],[1250,452]], '#0f2b38', 16);
    for (let i = 0; i < 110; i++) {
      const x = R() < .5 ? R() * 295 : 806 + R() * 345;
      g.fillStyle = 'rgba(113,173,175,.06)';
      g.beginPath(); g.moveTo(x, 712); g.lineTo(x - R() * 30, 1130); g.lineTo(x + 40 * R(), 741); g.fill();
    }
    for (const [x, y, s] of [[95,710,1.1],[33,615,1.3],[294,708,.65],[796,715,.88],[826,680,.47],[1049,651,1.5]]) {
      g.save(); g.translate(x,y); g.scale(s,s); g.strokeStyle='#0d2830'; g.lineWidth=8;
      g.beginPath(); g.moveTo(0,0); g.lineTo(-7,-56); g.lineTo(11,-117); g.stroke();
      for (let i = 0; i < 60; i++) {
        const u=R(), v=(R()-.5)*u*112;
        g.fillStyle = i%4 ? '#0f2d34' : '#143840'; g.beginPath();
        g.ellipse(v+12-u*19,-132+u*92,8+R()*18,5+6*R(),-.14,0,TAU); g.fill();
      }
      g.restore();
    }
    const water = g.createLinearGradient(0, 660, 0, 1160);
    water.addColorStop(0, '#bceae2'); water.addColorStop(.17, '#75b5bf'); water.addColorStop(1, '#397487');
    g.fillStyle = water;
    for (let i=0;i<50;i++) {
      const x=846+R()*142;
      if (x>932 && x<957) continue;
      g.fillRect(x, 658+R()*11, 4+R()*10, 536);
    }
    haze(g, 830, 365, '#467883');
    g.fillStyle = '#467883'; g.fillRect(-160,1195,W+320,425);
    haze(g, 950, 450, '#112e3c');
    g.fillStyle='#112e3c'; g.fillRect(-160,1400,W+320,220);
  });
  const grove = layer(g => {
    g.fillStyle = 'rgba(6,33,34,.4)'; g.fillRect(-160,-120,W+320,1740);
    for (let i = 0; i < 3; i++) {
      const color = ['#225051','#133c3b','#09292b'][i];
      for (let x=-155; x<1240; x+= (52+i*46)*(.66+R()*.7)) {
        if (x>350-i*56 && x<817+i*44 && (i>0 || R()<.65)) continue;
        const at = bambooStalk(x,-125,1620,10+i*9,125+60*R(),(R()-.5)*150,color,'#112c2d','#80ced336');
        for(let k=0;k<7;k++) {
          const y = R()*1000;
          bambooLeaves(at(y),y,10,40+i*28,color,R,0);
        }
      }
      haze(g, 580+i*90, 670, '#58938a66');
    }
    haze(g, 980, 450, '#0c302f');
  });
  return { sky, rocks, grove };
}
// Lớp tre mờ dần theo dải sương đi lên. Tua tới bất kỳ khung nào vẫn ra cùng một cảnh.
const MIST_FRAMES = 44;
function drawStoneCourt(w, surface, pan) {
  const floor = ctx.createLinearGradient(0, surface, 0, Math.max(surface + 1, H));
  floor.addColorStop(0, '#3e454a');
  floor.addColorStop(.4, '#293239');
  floor.addColorStop(1, '#10181f');
  ctx.fillStyle = floor;
  ctx.fillRect(0, surface - 2, W, Math.max(0, H - surface + 2));
  const R = mulberry32(82);
  for (let y = surface, h = 20, row = 0; y < H; y += h, h *= 1.43, row++) {
    const width = h * 4;
    const left = (pan * (1 + row * .2)) % width - width * (row % 2 ? 1.5 : 1);
    for (let x = left; x < W; x += width) {
      ctx.fillStyle = R() > .5 ? rgba([157,166,171], R() * .09) : rgba([3,12,17], R() * .16);
      ctx.fillRect(x, y + 1, width - 3, h - 2);
      ctx.fillStyle = 'rgba(8,17,23,.45)';
      ctx.fillRect(x, y + h - 2, width, 2);
    }
  }
}

function drawLandscape(w) {
  const { sky, rocks, grove } = valleyArt || (valleyArt = buildValley());
  const L = w.landscape, time = w.scene.t, surface = lakeSurface(w);
  const v = W / 2 - w.cam.fx + (w.scene.originX || 0);
  // Phim `flow` chạy xa hơn bề rộng cảnh: nén dần thay vì chặn cứng, để nền luôn trôi. w.turn: góc máy đang xoay thêm.
  const dx = w.sc.flow ? 620 * Math.tanh(v / 850) : clamp(v, -850, 850), turn = w.sc.flow ? clamp(w.turn || 0, -.55, .55) : 0;   // tranh dư 160 px mỗi bên
  const dy = surface - 1400, pan = dx * .11 - turn * 165, tilt = clamp(dy * .33, -105, 100);
  const u = L.from ? Ease.easeInOutSine(clamp01((w.frame - L.start) / MIST_FRAMES)) : 1;
  const forest = L.name === 'court' ? 1 : L.name === 'grove' ? u : 1-u;
  ctx.save();
  ctx.drawImage(sky, -160 + dx * .035 - turn * 230, -120 + tilt * .25, W + 320, 1740);
  ctx.save(); ctx.translate(pan, tilt);
  ctx.drawImage(rocks, -160, -120, W + 320, 1740);
  for(let i=0; i<54; i++) {
    const x = 848 + i*73%139;
    if (x>935 && x<957) continue;
    const t = (time*(.88 + i%4*.08) + i*.236)%1;
    ctx.fillStyle = rgba([218,249,244], .36*(1-t));
    ctx.fillRect(x, 669+415*t, 1+i%3, 18+60*t);
  }
  for (let i=0; i<10; ++i) {
    const x = 900 + 97 * Math.sin(i*2.17 + time*.42), y = 1110 + 20 * Math.sin(i*9 + time);
    const spray = ctx.createRadialGradient(x,y,0,x,y,81);
    spray.addColorStop(0,'#c5f4ec23'); spray.addColorStop(1,'#c5f4ec00');
    ctx.fillStyle = spray; ctx.fillRect(x-81, y-81, 162, 162);
  }
  // Đàn chim đi qua điểm sáng, sau đó rời trục hành động.
  for(let i=0;i<5;i++) {
    const x = 1290 - (time*54 + i*41)%1600, y = 534+i*16 + Math.sin(time*.9+i)*11;
    const h = Math.sin(i+time*5)*9;
    ctx.strokeStyle='#16333d'; ctx.lineWidth=3; ctx.beginPath();
    ctx.moveTo(x-14,y-h); ctx.quadraticCurveTo(x-5,y-5,x,y+3); ctx.quadraticCurveTo(x+5,y-5,x+14,y-h); ctx.stroke();
  }
  ctx.restore();
  if (forest > 0) {
    ctx.save();
    ctx.globalAlpha = forest;
    ctx.drawImage(grove, -160 + dx * .17, -120 + tilt, W + 320, 1740);
    ctx.restore();
    if (forest < 1) {
      const y = lerp(1600, -240, u), mist = ctx.createLinearGradient(0,y-320,120,y+320);
      mist.addColorStop(0,'#bbf5e200'); mist.addColorStop(.5,'#bbf5e285'); mist.addColorStop(1,'#bbf5e200');
      ctx.fillStyle = mist; ctx.fillRect(0, 0, W, surface);
    }
  }
  if (L.name === 'court') {
    drawStoneCourt(w, surface, dx);
    ctx.restore();
    return;
  }
  // Rìa bờ nước và bóng trăng trải dài xuống đáy khung.
  const lake = ctx.createLinearGradient(0, surface, 0, H);
  lake.addColorStop(0, rgba([37,73,82-13*forest],1));
  lake.addColorStop(.34,'#0e2b36'); lake.addColorStop(1,'#04101a');
  ctx.fillStyle = lake; ctx.fillRect(0, surface, W, H-surface);
  const R = mulberry32(53);
  for (let i=0;i<350;i++) {
    const d = R(), x = W * R() + Math.sin(time*1.4 + 31*d)*9;
    const light = Math.max(0,1-Math.abs(x-700-dx*.035)/(30+215*d));
    const ripple = R()*.15;
    ctx.fillStyle = light > 0 ? rgba([255,218,147],light*.5) : rgba([136,204,207],ripple);
    ctx.fillRect(x-12, surface + 650*d, 8 + 79*R(), 1 + 3*d);
  }
  ctx.restore();
}
