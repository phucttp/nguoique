'use strict';

// Diễn hoạt 2D. Tọa độ trong hệ cục bộ của Actor, thân và đầu tính bằng radian.
// Mỗi dáng có một đường chính. Hai chân giữ cùng mốc khi hạ trọng tâm.
const Ink = (() => {
  const poses = {};
  function pose(name, pelvisH, lean, headTilt, hands, feet = [110,0,-110,0], rot = 0) {
    const [hFx,hFy,hBx,hBy] = hands, [fFx,fFy,fBx,fBy] = feet;
    const key = 'ink' + name;
    POSES[key] = poses[name] = { pelvisH, lean, headTilt, hFx,hFy,hBx,hBy, fFx,fFy,fBx,fBy, rot, piv: 65, aura: 0 };
  }
  pose('Reed', 222, .12, -.14, [134,12,-97,112]);
  pose('Bud', 122, .81, -.28, [65,112,-151,33]);
  pose('Bow', 176, -.56, .42, [-110,-106,163,30]);
  pose('Fan', 206, .29, -.27, [131,-124,-170,64]);
  pose('Crest', 221, -.23, .24, [82,-159,-158,50], [65,-135,-110,0]);
  pose('Wave', 143, .96, -.54, [171,70,-146,-68]);
  pose('Line', 162, .75, -.43, [204,-29,-157,-46]);
  pose('Echo', 198, -.42, .17, [159,23,-97,135]);
  pose('Fold', 116, 1.08, -.52, [45,150,-173,-42]);
  pose('Seed', 217, .53, .11, [142,-43,-141,21], [116,-168,-69,-125]);
  pose('Wing', 218, .36, -.28, [164,-96,-183,28], [197,-57,-151,-153]);
  pose('Comet', 220, .89, -.52, [153,105,-165,-61], [185,-115,-221,-143]);
  pose('Wheel', 214, -.71, .35, [152,-62,-123,92], [231,-364,-106,0]);
  pose('Rise', 224, -.12, -.16, [111,-140,-135,-45], [117,-146,-97,0]);
  pose('Veil', 188, .21, -.11, [122,-68,80,59]);
  pose('Open', 207, -.39, .09, [169,-67,-160,-56]);
  pose('Reach', 220, .14, -.45, [137,-139,105,-54]);
  pose('Drift', 214, -.68, .03, [155,82,-119,127], [194,-87,-124,-98]);
  pose('Rest', 241, -.09, -.05, [81,139,-56,148], [64,0,-62,0]);
  pose('Turn', 180, -.73, .32, [-196,-12,157,-65]);
  pose('Flare', 221, -.08, -.26, [128,-132,-147,-87]);
  pose('Brace', 148, .42, -.12, [154,-83,-157,68]);
  const clips = [];
  // [khung, dáng, nội suy, góc lộn]. Mốc lặp là giữ nét, tránh lướt qua tư thế chính.
  function clip(id, name, frames, peak, keys, fx, sounds = [], flight = null) {
    const key = 'ink' + id;
    const d = MOVES[key] = {
      key, name: '2D · ' + name, dur: frames / 60, handsBusy: true, lockFacing: true,
      face: [[0,'normal'],[.12,'angry'],[peak/frames,'grit'],[.82,'normal']],
      keys: keys.map(([f, shape, ease = 'easeInOutSine', rot = 0]) =>
        ({ t: f / frames, pose: { ...poses[shape], rot }, shape, ease })),
      cues: sounds.map(([f,sfx,k=.62]) => ({ t:f/frames, do:'sfx', sfx, k })),
      ink: { name, frames, peak, fx },
      endStance: 'ink' + keys.at(-1)[1],
    };
    if (flight) {
      const [start,end,h] = flight;
      d.root = { t0:start/frames, t1:end/frames, h, ease:'linear' };
    }
    clips.push(d);
  }
  const rest = [0,'Reed'], arc = 'easeOutCubic', linear = 'linear';
  clip('Moon','Trăng non · nâng một tay',78,32,
    [rest,[15,'Bud'],[27,'Fan',arc],[47,'Fan'],[78,'Reed']], [['moon',8,68]], [[18,'slash',.38]]);
  clip('Star','Tinh cầu · ôm hai tay',78,44,
    [rest,[17,'Echo'],[37,'Veil'],[56,'Veil'],[78,'Reed']], [['star',5,74]], [[25,'zap',.34]]);
  clip('Sweep','Nguyệt ảnh · chém vòng',80,33,
    [rest,[18,'Bow'],[23,'Bow'],[27,'Crest',linear],[32,'Wave',arc],[42,'Wave'],[54,'Fold'],[80,'Reed']],
    [['moon',1,61],['crescent',23,47]], [[25,'slash'],[32,'clash',.38]]);
  clip('Spark','Sao băng · đâm sáng',80,36,
    [rest,[20,'Echo'],[26,'Echo'],[32,'Line',arc],[43,'Line'],[59,'Veil'],[80,'Reed']],
    [['star',4,35],['flash',30,50]], [[29,'zap'],[34,'strike',.48]]);
  clip('Guard','Kết giới · nghiêng tránh',80,40,
    [rest,[22,'Veil'],[33,'Echo',arc],[44,'Echo'],[60,'Bud'],[80,'Reed']],
    [['shield',14,62]]);
  clip('Ripple','Kết giới · ba nhịp dội',124,86,
    [rest,[17,'Veil'],[24,'Echo',arc],[37,'Veil'],[50,'Bow',arc],[65,'Bud'],[74,'Veil'],[86,'Brace',arc],[96,'Brace'],[112,'Bud'],[124,'Reed']],
    [['shield',10,103],['glint',22,36],['glint',48,62],['glint',80,100]],
    [[24,'clash',.21],[50,'clash',.23],[82,'clash',.31]]);
  clip('Triple','Tam nguyệt · ba cung liên hoàn',108,23,
    [rest,[13,'Bud'],[20,'Fan',arc],[27,'Fan'],[37,'Wave',arc],[43,'Wave'],[54,'Bow'],[63,'Line',arc],[76,'Line'],[89,'Fold'],[108,'Reed']],
    [['moon',6,92],['up',13,30],['crescent',29,48],['flash',59,80]],
    [[14,'slash'],[31,'slash'],[60,'slash'],[64,'mirror',.48]]);
  clip('Vault','Bậc mây · bật lên địa hình',108,58,
    [rest,[14,'Bud'],[28,'Rise'],[42,'Seed',linear,1.9],[61,'Seed',linear,4.73],
     [76,'Wing',arc,TAU],[86,'Bud',linear,TAU],[93,'Bud',linear,TAU],[108,'Reed',arc,TAU]],
    [['wind',16,84],['pool',84,108]], [[15,'jump'],[85,'land',.42]], [16,85,523]);
  clip('Pulse','Tinh vũ · bắn sao',110,47,
    [rest,[19,'Open'],[34,'Veil'],[42,'Reach',arc],[58,'Reach'],[78,'Echo'],[110,'Reed']],
    [['star',9,46],['stars',42,99]], [[28,'zap',.46],[42,'throw'],[65,'mirror',.44]]);
  clip('Dive','Phi nguyệt · bay chém',110,63,
    [rest,[13,'Bud'],[26,'Crest'],[43,'Wing'],[55,'Wing'],[62,'Comet',arc],[72,'Comet'],[84,'Fold'],[92,'Bud'],[110,'Reed']],
    [['moon',12,81],['crescent',54,79],['pool',84,110]], [[14,'jump'],[56,'slash'],[84,'splash',.6]], [15,84,502]);
  clip('Mix','Nhật thực · chém, đấm, đá',124,87,
    [rest,[16,'Bow'],[23,'Wave',arc],[31,'Wave'],[42,'Echo'],[48,'Line',arc],[55,'Line'],[69,'Crest'],[80,'Wheel',arc],[94,'Wheel'],[108,'Bud'],[124,'Reed']],
    [['moon',4,36],['crescent',15,40],['fist',46,66],['kick',74,103]],
    [[17,'slash'],[48,'punch'],[76,'dash',.39],[82,'strike']]);
  clip('Return','Hồi mã thương · ngoái bóng',122,76,
    [rest,[24,'Fan'],[38,'Line',arc],[52,'Open'],[64,'Bud'],[73,'Turn',arc],[86,'Turn'],[99,'Echo'],[122,'Reed']],
    [['star',8,34],['return',31,100],['reverse',68,92]], [[30,'throw'],[68,'slash'],[77,'mirror']]);
  clip('Lift','Vật đôi · cuộn sóng',120,54,
    [rest,[16,'Veil'],[32,'Bud'],[48,'Rise',arc],[58,'Rise'],[72,'Wave'],[85,'Fold'],[120,'Reed']],
    [['link',11,80],['up',37,65],['pool',85,114]], [[27,'throw'],[47,'slash']]);
  clip('Roll','Vật đôi · lộn theo sóng',120,62,
    [rest,[19,'Veil'],[30,'Bud'],[43,'Drift',linear,-.68],[57,'Seed',linear,-2.72],
     [72,'Seed',linear,-5.07],[83,'Wing',linear,-TAU],[89,'Fold',linear,-TAU],[120,'Reed',arc,-TAU]],
    [['wind',31,87],['pool',88,120]], [[87,'splash',.68]], [30,88,817]);
  clip('Bloom','Song tinh · hoa nở',155,113,
    [rest,[23,'Bud'],[40,'Open'],[56,'Flare',arc],[90,'Flare'],[111,'Open'],[122,'Open'],[155,'Rest']],
    [['star',18,56],['bloom',52,155]], [[51,'nova',.34],[84,'mirror',.28]]);
  return { poses, clips };
})();

// Hai đoạn khá thẳng, bo nhẹ quanh khớp. Đầu ngọn tạo điểm nhấn khi thu nhỏ.
function inkLimb(A, M, B, width, col) {
  const point = (p,k) => [lerp(M.x,p.x,k),lerp(M.y,p.y,k)];
  ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = width*1.06;
  ctx.beginPath(); ctx.moveTo(A.x,A.y);
  ctx.lineTo(...point(A,.23)); ctx.quadraticCurveTo(M.x,M.y,...point(B,.23));
  ctx.lineTo(B.x,B.y); ctx.stroke();
  ctx.beginPath(); ctx.arc(B.x,B.y,width*.69,0,TAU); ctx.fill();
}

// Dải lụa nối sau gáy. Mỗi đốt theo đốt trước, giữ chiều dài khi đổi hướng.
function stepInkSilk(a, t) {
  const dir = Math.sign(a.fx) || 1, neck = a.J.neck;
  const chain = a.silk || (a.silk = Array.from({length:10}, (_,i) =>
    ({x:neck.x-dir*18*i,y:neck.y+4*i,vx:0,vy:0})));
  chain[0].x=neck.x; chain[0].y=neck.y;
  for (let i=1;i<chain.length;i++) {
    const b=chain[i], o=chain[i-1];
    const x=b.x+b.vx*.82-dir*3.5, y=b.y+b.vy*.82+1.4+Math.sin(t*7-i*.66+a.phase)*1.9;
    const d=Math.hypot(x-o.x,y-o.y)||1;
    const nx=o.x+18*(x-o.x)/d, ny=o.y+18*(y-o.y)/d;
    b.vx=nx-b.x; b.vy=ny-b.y; b.x=nx; b.y=ny;
  }
}
function drawInkSilk(a, J) {
  const chain=a.silk;
  ctx.save(); ctx.translate(J.neck.x-chain[0].x,J.neck.y-chain[0].y);
  ctx.strokeStyle=a.id==='red'?'#ffb448':'#9b9eff';
  ctx.shadowColor=ctx.strokeStyle; ctx.shadowBlur=10;
  for(let i=1;i<chain.length;i++){
    ctx.lineWidth=17-1.45*i;ctx.beginPath();ctx.moveTo(chain[i-1].x,chain[i-1].y);
    ctx.lineTo(chain[i].x,chain[i].y);ctx.stroke();
  }
  ctx.restore();
}

// Hiệu ứng và khớp cùng dùng thời gian của động tác, kể cả khi quay chậm.
function sampleInk(a, w, m, p, pose) {
  const { frames, fx } = m.def.ink, scale = w.sc.inkScale;
  // Chỉ đẩy nét diễn. Giữ nguyên mốc bàn chân, góc lộn và vị trí đáp.
  const reed = Ink.poses.Reed;
  for (const k of ['pelvisH','lean','headTilt','hFx','hFy','hBx','hBy']) {
    pose[k] = lerp(reed[k], pose[k], .63 + scale * .37);
  }
  const t = p * frames;
  const ext = Math.max(0, Math.hypot(pose.hFx,pose.hFy) - 185);
  const effects = w.sc.inkRelic === 'auto' ? fx : [[w.sc.inkRelic,0,frames],
    ...fx.filter(([kind]) => kind !== 'moon' && kind !== 'star')];
  const glance = m.def.key === 'inkReturn' ? 1-2*seg(t,58,68)*(1-seg(t,88,100)) : 1;
  a.ink = { t, fx:effects, glance, stretch: 1 + Math.min(.15,ext/185)*scale,
    bend: clamp(pose.lean * .77 * scale, -.7, .75) };
}
const INK_STEPS = { cloudLeft: [224, 840], cloudRight: [856, 840], cloudCenter:[540,840] };
function inkCamera(w) {
  const g = w.sc.ground, solo = w.actors.length === 1;
  const high = Math.max(...w.actors.map(a => g - a.ground - a.yOff));
  const z = solo ? 1.1 - .25 * seg(high, 40, 440) : .79 - .085 * seg(high, 80, 470);
  const y = (solo ? 144 : 112) * (1 - seg(high, 260, 825));
  return { x:W/2, y, z: Math.min(z,(g-160)/(high+540+y)), rot:0 };
}
function drawInkSteps(w) {
  for (const [id,[x,y]] of Object.entries(INK_STEPS)) {
    const actor = w.actors.find(a => a.motion?.ev?.prop === id || (a.motion?.fg === y && Math.abs(a.motion.fx-x)<2) ||
      (a.ground === y && Math.abs(a.x-x)<2));
    if (!actor) continue;
    const m = actor.motion;
    ctx.save(); ctx.translate(x,y);
    if (m) {
      const p = clamp01((w.t-m.start)/m.dur);
      ctx.globalAlpha = m.ev?.prop === id ? seg(p,0,.24) : m.tg === y ? 1 : 1-seg(p,.2,.66);
    }
    ctx.fillStyle='#0a2030'; ctx.strokeStyle='#a2f9ff'; ctx.lineWidth=3; ctx.shadowColor='#13ddea'; ctx.shadowBlur=14;
    ctx.beginPath(); ctx.moveTo(-155,0); ctx.lineTo(-108,44); ctx.lineTo(-76,52); ctx.lineTo(-38,120);
    ctx.lineTo(42,84); ctx.lineTo(87,40); ctx.lineTo(112,45); ctx.lineTo(155,0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(0,0,156,13,0,0,TAU); ctx.fill(); ctx.stroke();
    for(let i=0;i<5;i++) {
      const r= i%2 ? 5 : 9, dy=95+38*Math.sin(w.t*2+i*8);
      ctx.beginPath(); ctx.arc((i-2)*53,dy,r,0,TAU); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }
}
function drawInkProof(w, alpha) {
  ctx.fillStyle = '#f2eee4'; ctx.fillRect(0,0,W,H);
  ctx.save(); applyCam(ctx,w);
  ctx.fillStyle='#c7c2b8'; ctx.fillRect(-W,w.sc.ground+10,3*W,3);
  for (const a of w.actors) {
    const J = a.displayJoints(alpha, w.t);
    const flat = Object.create(a);
    flat.darkCss = flat.color = '#111622';
    flat.boots = false; flat.weapon = 'none'; flat.proof = true;
    drawActor(flat,J);
  }
  ctx.restore();
}
const INK_TITLE = 'Hồi quang';
function inkScene(solo) {
  return {
    scene:'bamboo', landscape:'falls', soft:true, inkStage:true, fps:60,
    actors: [{id:'red',color:'#ff5264',x:solo ? 540 : 245,y:1400,weapon:'none',facing:1},
      ...solo ? [] : [{id:'blue',color:'#16ddff',x:835,y:1400,weapon:'none',facing:-1}]],
    events:[]
  };
}
function inkPreview(key) {
  const d = MOVES[key], pair = key==='inkLift' || key==='inkRoll';
  const sc = inkScene(!pair);
  sc.duration = d.dur + .6;
  sc.events.push({t:.2,actor:'red',action:key,to:key==='inkVault'?'cloudCenter':undefined});
  if (pair) sc.events.push({t:.2,actor:'blue',action:key==='inkLift'?'inkRoll':'inkLift'});
  return sc;
}
function inkFilm() {
  const sc = inkScene(false);
  sc.title='HỒI QUANG'; sc.titleFor=1.12;
  sc.music={bpm:132,acts:[{t:0,lvl:1},{t:4,lvl:2},{t:9.6,lvl:3},{t:17.6,lvl:1},{t:19.4,lvl:0}],end:22};
  let frame = 0;
  function duet(frames, red, blue, toR, toB) {
    for (const [actor, id, to] of [['red',red,toR],['blue',blue,toB]]) {
      sc.events.push({ t:frame/60,actor,action:'ink'+id,duration:frames/60,to });
    }
    frame+=frames;
  }
  duet(78,'Moon','Star');
  duet(80,'Sweep','Guard');
  duet(80,'Guard','Spark');
  duet(108,'Triple','Vault',null,'cloudRight');
  duet(110,'Vault','Pulse','cloudLeft');
  duet(110,'Dive','Dive',[315,1400],[765,1400]);
  duet(124,'Mix','Ripple');
  duet(122,'Guard','Return');
  duet(120,'Lift','Roll',null,[835,1400]);
  duet(110,'Dive','Vault',[245,1400],[835,1400]);
  duet(155,'Bloom','Bloom');
  sc.duration = frame/60 + .6;
  return sc;
}
SCRIPTS[INK_TITLE] = inkFilm();

// Chỉ lưu điểm phát sáng tại khung đầu để quỹ đạo sau đó độc lập với tay và việc render.
function anchorInk(a, w) {
  const ink = a.ink, m = a.motion;
  if (!ink || !m) return;
  ink.anchors = m.anchors || (m.anchors = {});
  ink.fx.forEach(([,start], i) => {
    if (ink.t + 1e-6 < start || ink.anchors[i]) return;
    const J = a.J;
    ink.anchors[i] = { x:J.handF.x, y:J.handF.y, cx:J.shoulder.x, cy:J.shoulder.y };
  });
}

function drawInk(w, a, J, all) {
  const {fx, t, anchors} = a.ink;
  const dir = Math.sign(a.fx) || 1, tone = dir > 0 ? '#ffc56a' : '#75eeff';
  const hand=J.handF, chest=J.shoulder;
  function line(points, width, col) {
    ctx.beginPath(); ctx.strokeStyle=col; ctx.lineWidth=width;
    points.forEach(({x,y},i)=> i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
    ctx.stroke();
  }
  function gem(x,y,r,ang=0) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(ang); ctx.fillStyle='#fffce5';
    ctx.beginPath();
    for (let k=0;k<8;k++) {
      const d = k%2 ? r*.27 : r;
      ctx.lineTo(Math.cos(k*TAU/8)*d,Math.sin(k*TAU/8)*d);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  function halo(x,y,r,ang) {
    for(let i=0;i<2;i++) {
      ctx.beginPath(); ctx.lineWidth= i ? 2 : 4; ctx.strokeStyle=i?tone:'#fffce4';
      ctx.ellipse(x,y,r*(i?1.2:1),r*(i?.46:1),ang,0,TAU); ctx.stroke();
    }
    for (let i=0;i<4;i++) gem(x+r*Math.cos(ang+i*TAU/4),y+r*Math.sin(ang+i*TAU/4),r*.18,ang);
    gem(x,y,r*.58,ang);
  }
  function ribbon(path, width) {
    const trail=[], edge=[];
    for (let i=0;i<=30;i++) {
      const s=i/30, p=path(s), next=path(s+.001);
      const dx=next.x-p.x,dy=next.y-p.y, d=Math.hypot(dx,dy)||1;
      const v=width*Math.sin(s*Math.PI)*s/d;
      trail.push(p); edge.push({x:p.x+dy*v,y:p.y-dx*v});
    }
    ctx.fillStyle=tone; ctx.beginPath();
    for(const p of trail.concat(edge.reverse())) ctx.lineTo(p.x,p.y);
    ctx.fill(); line(trail,3,'#fffbe8');
    const tip=trail.at(-1); gem(tip.x,tip.y,13,t*.1);
  }
  if (w.sc.inkRelic === 'plain') return;
  fx.forEach(([type,start,end],i)=>{
    if (t<start || t>=end || !anchors?.[i]) return;
    const A=anchors[i], p=seg(t,start,end), q=Ease.easeOutCubic(p);
    const fade=seg(p,0,.10)*(1-seg(p,.68,1));
    ctx.save(); ctx.globalAlpha=fade; ctx.lineCap='round'; ctx.lineJoin='round';
    ctx.shadowColor=tone; ctx.shadowBlur=16;
    if(type==='glint') {
      gem(a.x+dir*244,a.ground-277,60*(1-p),p);
    } else if(type==='moon') {
      const x=hand.x, y=hand.y, angle=Math.atan2(y-chest.y,(x-chest.x)*dir);
      ctx.translate(x,y); ctx.scale(dir,1); ctx.rotate(angle);
      const room = (W/2-44)/w.cam.zoom - Math.abs(x-w.cam.fx);
      const size = clamp(room/235,.36,1);
      ctx.scale(size,size);
      ctx.fillStyle=tone;
      ctx.beginPath(); ctx.moveTo(0,0); ctx.quadraticCurveTo(142,-35,119,-185);
      ctx.quadraticCurveTo(198,-12,0,0); ctx.fill();
      gem(120,-184,17,t*.08); halo(0,0,18,t*.07);
    } else if(type==='star') {
      halo((hand.x+J.handB.x)/2+dir*33,(hand.y+J.handB.y)/2,34+17*q,t*.047);
    } else if(type==='shield') {
      const x=a.x+dir*195,y=a.ground-283;
      ctx.strokeStyle=tone; ctx.lineWidth=4;
      for(let j=0;j<2;j++) {
        ctx.beginPath();ctx.ellipse(x,y,62+j*14,177+j*14,dir*.19,0,TAU);ctx.stroke();
      }
      gem(x+dir*62,y,34,t*.03);
    } else if(type==='crescent'||type==='up'||type==='kick') {
      const inv=type==='crescent'?1:-1, r=type==='kick'?317:296;
      const x=A.cx, y=type==='kick'?J.pelvis.y:A.cy;
      ribbon(s=>{
        const h=inv*(-2.12+q*(2.85*s+ .96)), d=r*(.7+.37*s);
        return {x:x+dir*d*Math.cos(h),y:y+d*Math.sin(h)};
      },54);
    } else if(['flash','fist','reverse'].includes(type)) {
      const sign=type==='reverse'?-dir:dir, len=type==='fist'?95:type==='reverse'?110:184;
      const x=A.x+sign*len*q, y=A.y-32*q;
      ribbon(s=>({x:lerp(A.x,x,s),y:lerp(A.y,y,s)}),40);
      gem(x,y,45*(1-p),t*.07);
    } else if(type==='stars'||type==='return'||type==='bloom') {
      const bloom=type==='bloom', back=type==='return';
      const dest = all.find(B=>B!==J);
      const tx=bloom?W/2:dest?dest.shoulder.x:W/2+dir*245;
      const ty=bloom?405:dest?dest.shoulder.y-50:A.y-420;
      const n=type==='stars'?3:1;
      for(let k=0;k<n;k++) {
        const age=seg(p,.1*k,(bloom?.43:.80)+.09*k);
        const point=v=>{
          const h=clamp01(v);
          if(back) {
            const x = lerp(A.x,hand.x,h), side = dir*Math.sin(h*TAU);
            const room = (W/2-62)/w.cam.zoom - Math.sign(side)*(x-w.cam.fx);
            return {x:x+side*Math.min(308,Math.max(0,room)),y:lerp(A.y,hand.y,h)-460*Math.sin(h*Math.PI)};
          }
          return {x:lerp(A.x,tx,h)+dir*(k-1)*135*Math.sin(h*Math.PI),
            y:lerp(A.y,ty,h)-(bloom?24:155)*Math.sin(h*Math.PI)};
        };
        if(age>0 && age<1) {
          ribbon(s=>point(age-(1-s)*.27),21);
          const end=point(age); gem(end.x,end.y,26,k+t*.1);
        }
      }
      if(bloom && p>.41 && (dir>0 || !dest)) {
        const b=Ease.easeOutCubic(seg(p,.41,.78));
        halo(tx,ty,b*98,p*3);
        for(let j=0;j<12;j++) {
          const h=j*TAU/12+p*.9;
          ctx.beginPath(); ctx.strokeStyle=j%2?tone:'#a3efff'; ctx.lineWidth=3;
          ctx.ellipse(tx+Math.cos(h)*b*145,ty+Math.sin(h)*b*145,b*114,b*32,h,0,TAU);ctx.stroke();
          gem(tx+Math.cos(h)*b*282,ty+Math.sin(h)*b*282,b*16,h);
        }
      }
    } else if(type==='link') {
      const partner=all.find(B=>B!==J);
      if (partner) {
        const end=partner.handF, dy=Math.sin(t*.1)*52;
        ribbon(s=>({x:lerp(hand.x,end.x,s),y:lerp(hand.y,end.y,s)+dy*Math.sin(Math.PI*s)}),21);
        halo(hand.x,hand.y,26,t*.07);
      }
    } else if(type==='wind') {
      for(const k of [-1,1]) {
        const h=q*TAU+k*1.54;
        ribbon(s=>({x:J.pelvis.x+196*Math.cos(h-s*2.1),y:J.pelvis.y+188*Math.sin(h-s*2.1)}),21);
      }
    } else if(type==='pool') {
      ctx.strokeStyle=tone; ctx.lineWidth=4*(1-p); ctx.beginPath();
      ctx.ellipse(a.x,a.ground,230*q,37*q,0,0,TAU); ctx.stroke();
    }
    ctx.restore();
  });
}
