'use strict';

// Điều khiển rối: kịch bản đặt từng điểm trên người theo khung, engine giật dây các khớp còn lại.
// Động tác có sẵn là nền, điểm đặt đè lên. Chỉ chạy trong luồng câu đòn. Cú pháp ở docs/guides/DIEU_KHIEN_ROI.md.
const Puppet = (() => {
  const LINK = 24;          // khung, hai mốc cùng một điểm gần hơn mức này thì nối thẳng với nhau
  const EASE = {in:10, out:14};   // khung, vào và ra khỏi điểm đặt khi kịch bản không ghi
  const ASSIST = 70;        // px, thân được nhoài theo khi tay chân với chưa tới
  // Rối chỉ kéo chừng này, phần còn lại để động tác thư viện thở và chuyển trọng tâm. Điểm chạm và chân trụ luôn kéo đủ.
  const MIX = {hip:.85, hipUp:.85, hipFwd:.85, lean:.8, torso:.8, headTilt:.75, look:.75, handF:.8, handB:.72, angle:.85};
  const DIP = 12;           // px, hông nhún qua giữa đường khi đổi dáng
  const SHORT = 14;         // px, thiếu hơn mức này thì báo trong bảng duyệt
  const TURN = Math.PI/180;
  // Nhịp của đoạn đi tới mốc: lấy đà chậm rồi nhanh dần, nổ là bật ra ngay rồi ghìm lại, dội là vọt quá một chút.
  const BEATS = {'mềm':'easeInOutCubic', 'đều':'linear', 'lấy đà':'easeInCubic', 'nổ':'easeOutCubic', 'dội':'easeOutBack'};
  const DENSE = 3;          // khung, hai mốc gần hơn mức này là biên kịch đang đặt từng khung, engine không tự thêm gì
  const SWAY = {lean:.9, hipUp:2.5, hand:3.5};   // độ, px, px: giữ dáng vẫn thở, không đứng tượng

  // tên trong mã: [tên trong kịch bản, đọc vị trí, chi bị kéo]
  const along = (p,q,u) => J => ({x:lerp(J[p].x,J[q].x,u), y:lerp(J[p].y,J[q].y,u)});
  const onHead = (fwd,up) => (J,f) => {
    const dx = J.head.x-J.neck.x, dy = J.head.y-J.neck.y, l = Math.hypot(dx,dy) || 1, ux = dx/l, uy = dy/l;
    return {x:J.head.x+ux*up-uy*fwd*f, y:J.head.y+uy*up+ux*fwd*f};
  };
  const POINTS = {
    head:['đầu',J => J.head], brow:['trán',onHead(38,26)], face:['mặt',onHead(46,0)], chin:['cằm',onHead(28,-38)], nape:['gáy',onHead(-34,-32)],
    neck:['cổ',J => J.neck], shoulderF:['vai trước',J => J.shoulderF], shoulderB:['vai sau',J => J.shoulderB],
    chest:['ngực',along('neck','pelvis',.28)], back:['lưng',along('neck','pelvis',.45)], belly:['bụng',along('neck','pelvis',.72)], pelvis:['hông',J => J.pelvis],
    elbowF:['khuỷu trước',J => J.elbowF], elbowB:['khuỷu sau',J => J.elbowB], foreF:['cẳng tay trước',along('elbowF','handF',.45)], foreB:['cẳng tay sau',along('elbowB','handB',.45)], wristF:['cổ tay trước',along('elbowF','handF',.86)], wristB:['cổ tay sau',along('elbowB','handB',.86)],
    handF:['bàn tay trước',J => J.handF], handB:['bàn tay sau',J => J.handB], kneeF:['gối trước',J => J.kneeF], kneeB:['gối sau',J => J.kneeB],
    ankleF:['cổ chân trước',along('kneeF','footF',.88)], ankleB:['cổ chân sau',along('kneeB','footB',.88)], footF:['bàn chân trước',J => J.footF], footB:['bàn chân sau',J => J.footB],
    tip:['mũi',null], mid:['giữa',null], butt:['đuôi',null], shaft:['thân',null],
  };
  const WEAPON = new Set(['tip','mid','butt','shaft']);
  // Điểm nào kéo dây nào. Kéo đầu thì cổ quay, kéo ngực hay lưng thì thân nghiêng, kéo bụng hay hông thì cả người dời.
  const STRING = {head:'look', brow:'look', face:'look', chin:'look', nape:'look', neck:'torso', chest:'torso', back:'torso', belly:'hip', pelvis:'hip',
    shoulderF:'shoulderF', shoulderB:'shoulderB', elbowF:'elbowF', elbowB:'elbowB', foreF:'handF', foreB:'handB', wristF:'handF', wristB:'handB', handF:'handF', handB:'handB',
    kneeF:'kneeF', kneeB:'kneeB', ankleF:'footF', ankleB:'footB', footF:'footF', footB:'footB', tip:'handF', mid:'handF', butt:'handF', shaft:'handF'};
  const ENDS = ['footF','footB','handF','handB'], UPPER = ['neck','shoulder','head','shoulderF','shoulderB','elbowF','elbowB','handF','handB'];
  const MID = {kneeF:'footF', kneeB:'footB', elbowF:'handF', elbowB:'handB'};

  const on = w => !!w.sc.board?.puppet?.length && Blend.on(w);
  // Theo hướng đang nhắm, không theo fx: lúc xoay người fx đổi dấu làm trước và sau lật chỗ.
  const facing = a => (a.fTarget || a.fx) < 0 ? -1 : 1;
  const near = angle => Math.atan2(Math.sin(angle),Math.cos(angle));

  function where(a,name,from) {
    if (!WEAPON.has(name)) return POINTS[name][1](a.J,facing(a));
    const G = weaponGeom(a); if (!G) return a.J.handF;
    const {from:lo,to:hi} = G.D.seg;
    if (name === 'shaft' && from) return G.at(clamp((from.x-G.grip.x)*G.dir.x+(from.y-G.grip.y)*G.dir.y,lo*.85,hi*.85));
    return G.at(name === 'tip' ? hi : name === 'butt' ? lo : (lo+hi)/2);
  }
  // Nơi cần tới của một lệnh, trong tọa độ sân.
  function goal(w,a,g) {
    const f = facing(a), o = w.actors.find(x => x !== a);
    const body = g.ref === 'hip' && g.string !== 'hip' ? a.J.pelvis : g.ref === 'hip' ? {x:a.x+(a.sepX || 0), y:a.ground+a.yOff-Stances.DOWN} :
      g.ref === 'stand' ? {x:a.x+(a.sepX || 0), y:a.ground+Math.min(0,a.yOff)} : null;
    const base = body ? body : g.ref === 'floor' ? {x:a.x+(a.sepX || 0), y:a.ground} : where(g.ref === 'other' ? o : a, g.point, where(a,g.name));
    return {x:base.x+f*g.fwd, y:base.y-g.up};
  }

  /* ---------- đường đi của từng dây ---------- */
  // Gom mốc theo người và dây một lần, sau đó mỗi khung chỉ tra hai mốc kề.
  function tracks(w) {
    if (w._strings) return w._strings;
    const T = w._strings = {a:{}, b:{}};
    for (const k of w.sc.board.puppet) for (const s of k.set)
      (T[k.by][s.string] ||= []).push({...s, at:k.frame, end:k.end, in:k.in ?? EASE.in, out:k.out ?? EASE.out, free:k.out != null, ease:k.ease, label:k.label ?? k.frame, line:k.line});
    for (const by of ['a','b']) for (const list of Object.values(T[by])) list.sort((x,y) => x.at-y.at);
    for (const by of ['a','b']) for (const list of Object.values(T[by])) for (const [i,s] of list.entries()) {
      const before = list[i-1], after = list[i+1];
      s.ease ||= 'easeInOutCubic';
      s.exact = !!before && s.at-before.end <= DENSE && s.ease !== 'easeOutCubic' || !!after && after.at-s.end <= DENSE && after.ease !== 'easeOutCubic';
      s.touch = s.ref === 'other';
      s.lag = s.exact || s.touch ? 0 : Accent.ORDER[s.string] || 0;
      s.wind = !s.exact && before?.ease !== 'easeInCubic';
      s.prev = before && linked(before,s) ? before : null;
    }
    for (const by of ['a','b']) for (const list of Object.values(T[by])) for (const s of list) { s.at += s.lag; s.end += s.lag; }
    return T;
  }
  // Ghi rõ “ra N” mà còn đủ chỗ thì thả về thế thủ nền rồi mới vào mốc sau.
  const linked = (p,q) => q.at-p.end <= LINK && !(p.free && q.at-p.end > p.out+q.in);
  // Trả {p, q, u, k}: từ mốc p sang mốc q theo u, đè lên nền với trọng số k.
  function sample(list,frame) {
    let i = -1;
    while (i+1 < list.length && list[i+1].at <= frame) i++;
    const p = list[i], q = list[i+1];
    if (p && frame <= p.end) return {p, q:p, u:0, k:1, hit:true};
    if (p && q && linked(p,q)) {                          // giữ dáng cũ cho tới lúc phải đi, rồi đi một mạch
      const room = Accent.span(q.ease,q.at-p.end), u = 1-(q.at-frame)/room;
      return u <= 0 ? {p, q:p, u:0, k:1} : {p, q, u:Accent.go(q.ease,u,q.wind && room > 4), k:1};
    }
    const fade = p ? 1-(frame-p.end)/Math.max(.5,p.out) : 0, rise = q ? 1-(q.at-frame)/Math.max(.5,q.in) : 0;
    if (rise > 0 && rise >= fade) return {p:q, q, u:0, k:Accent.go(q.ease,clamp01(rise),q.wind && q.in > 4)};
    return fade > 0 ? {p, q:p, u:0, k:Ease.easeInOutCubic(clamp01(fade))} : null;
  }
  // Số khung mô phỏng kể từ lúc tới mốc. Lúc khựng hình bước mô phỏng đứng lại nên phần vượt đà chờ hết khựng mới chạy.
  function since(w,s) {
    if (s.q !== s.p || s.full < 1 || s.p.exact) return 0;
    s.p.step ??= w.step;
    return (w.step-s.p.step)/2;
  }
  const sway = (w,a,size,shift=0) => size*Math.sin(w.step*.075+(a.phase || 0)+shift);
  // Giá trị của dây nhận số. base là giá trị của động tác nền, để biết vừa đi được bao xa.
  function number(w,a,s,base) {
    const n = since(w,s), v = lerp(s.p.value,s.q.value,s.u);
    if (!n) return s.p.string === 'hipUp' && s.u > 0 && s.u < 1 ? v-DIP*Math.sin(Math.PI*s.u) : v;
    const still = Math.min(1,n/6), calm = SWAY[s.p.string] || 0;
    return v+(v-(s.p.prev ? s.p.prev.value : base ?? v))*Accent.pass(s.p.ease,n)+sway(w,a,calm)*still;
  }

  /* ---------- giật dây ---------- */
  function shiftBody(a,dx,dy,feet=false) {
    const J = a.J, keep = {footF:J.footF, footB:J.footB};
    for (const k of ['pelvis',...UPPER]) J[k] = {x:J[k].x+dx, y:J[k].y+dy};
    for (const leg of ['F','B']) {
      J['knee'+leg] = {x:J['knee'+leg].x+dx, y:J['knee'+leg].y+dy};
      const to = keep['foot'+leg];
      J['foot'+leg] = {x:to.x+dx, y:to.y+dy};
      if (!feet) reachTo(a,'foot'+leg,to);
    }
  }
  function rotate(J,keys,c,angle) {
    const s = Math.sin(angle), k = Math.cos(angle);
    for (const n of keys) { const x = J[n].x-c.x, y = J[n].y-c.y; J[n] = {x:c.x+x*k-y*s, y:c.y+x*s+y*k}; }
  }
  // Góc nghiêng tính từ phương đứng, dương là về phía mặt.
  const tilt = (p,q,f) => Math.atan2((q.x-p.x)*f,p.y-q.y);
  function bendTo(a,keys,pivot,end,angle,k) {
    const f = facing(a), J = a.J;
    rotate(J,keys,J[pivot],f*near(angle-tilt(J[pivot],J[end],f))*k);
  }
  function limbTarget(w,a,s) {
    const one = g => {
      const t = goal(w,a,g);
      if (g.string.startsWith('hand') && WEAPON.has(g.name) || /^(wrist|fore|ankle)/.test(g.name)) {   // kéo bằng mũi vũ khí hay cổ tay: quy về đầu chi
        const here = where(a,g.name,t), end = a.J[g.string];
        return {x:t.x+end.x-here.x, y:t.y+end.y-here.y};
      }
      return t;
    };
    const p = one(s.p), q = s.q === s.p ? p : one(s.q), chain = LIMB_CHAIN[s.p.string], low = a.ground-30;
    const t = chain && q !== p && Math.min(p.y,q.y) < low ? Accent.arc(a.J[chain[0]],p,q,s.u) : {x:lerp(p.x,q.x,s.u), y:lerp(p.y,q.y,s.u)};
    const n = chain && t.y < low ? since(w,s) : 0;
    if (n) {                                                     // vượt đà theo hướng vừa đi tới
      const from = s.p.prev ? one(s.p.prev) : a.J[s.p.string], dx = t.x-from.x, dy = t.y-from.y, d = Math.hypot(dx,dy) || 1;
      let m = Math.min(d,170)*Accent.pass(s.p.ease,n)/d;
      if (s.p.touch) m = clamp(m*Accent.TOUCH.part/.17,-Accent.TOUCH.max/d,Accent.TOUCH.max/d);
      else if (s.p.string.startsWith('hand')) { const k = Math.min(1,n/6); t.x += sway(w,a,SWAY.hand,1)*k; t.y += sway(w,a,SWAY.hand,2.4)*k; }
      t.x += dx*m; t.y += dy*m;
    }
    // Đổi chỗ đứng thì nhấc chân lên mà bước, không kéo lê trên sàn.
    if (s.p.string.startsWith('foot')) {
      const e = a.J[s.p.string], far = s.q === s.p ? Math.abs(t.x-e.x) : Math.abs(q.x-p.x), u = s.q === s.p ? s.k : s.u;
      if (far > 24 && u > 0 && u < 1 && t.y > a.ground-30) t.y = a.ground-2-Math.sin(Math.PI*u)*Math.min(46,far*.35)/Math.max(.35,s.k);
    }
    return t;
  }

  // Vũ khí chúc quá thấp thì xoay bớt quanh tay cho đầu dưới vừa chạm sàn.
  function aboveFloor(a) {
    const G = weaponGeom(a); if (!G) return;
    const {from,to} = G.D.seg, room = Math.max(0,a.ground-6-G.grip.y), end = G.dir.y > 0 ? to : from;
    if (G.dir.y*end <= room) return;
    const y = room/end;
    a.J.wDir = {x:(G.dir.x < 0 ? -1 : 1)*Math.sqrt(Math.max(0,1-y*y)), y};
  }

  function pull(w,a,frame,log,frozen) {
    const T = tracks(w)[a.id], S = {}, J = a.J, f = facing(a), held = frozen ? null : Duet.grip(w,a);
    for (const string in T) { const s = sample(T[string],frame); if (s) { const m = s.p.exact || s.p.touch || s.q.touch ? 1 : MIX[string] || 1; S[string] = {...s, mix:m, full:s.k, k:s.k*m}; } }
    if (!Object.keys(S).length) return null;

    if (S.hip) {
      const t = limbTarget(w,a,S.hip), here = where(a,S.hip.p.name);
      shiftBody(a,(t.x-here.x)*S.hip.k,(t.y-here.y)*S.hip.k);
    }
    if (S.hipUp) shiftBody(a,0,(a.ground+a.yOff-number(w,a,S.hipUp,a.ground+a.yOff-J.pelvis.y)-J.pelvis.y)*S.hipUp.k);
    if (S.hipFwd && !frozen) shiftBody(a,f*number(w,a,S.hipFwd,0)*S.hipFwd.k,0);
    if (S.lean) bendTo(a,UPPER,'pelvis','neck',number(w,a,S.lean,tilt(J.pelvis,J.neck,f)/TURN)*TURN,S.lean.k);
    else if (S.torso) { const t = limbTarget(w,a,S.torso); bendTo(a,UPPER,'pelvis','neck',tilt(J.pelvis,t,f),S.torso.k); }
    if (S.curve) a.spine = lerp(a.spine || 0,number(w,a,S.curve)/100,S.curve.k);
    for (const side of ['F','B']) {
      const s = S['shoulder'+side]; if (!s) continue;
      const t = limbTarget(w,a,s), q = J['shoulder'+side], d = Math.hypot(t.x-q.x,t.y-q.y) || 1, m = Math.min(1,36/d)*s.k;
      for (const k of ['shoulder','elbow','hand']) J[k+side] = {x:J[k+side].x+(t.x-q.x)*m, y:J[k+side].y+(t.y-q.y)*m};
    }
    if (S.angle && J.wDir) {
      const now = Math.atan2(J.wDir.y,J.wDir.x*f), want = -(S.angle.p.value+near((S.angle.q.value-S.angle.p.value)*TURN)/TURN*S.angle.u)*TURN;
      const swung = S.angle.p.prev ? (S.angle.p.prev.value-S.angle.p.value)*TURN : near(want-now);
      const g = now+near(want-now)*S.angle.k+clamp(near(swung),-1.4,1.4)*Accent.pass(S.angle.p.ease,since(w,S.angle));
      J.wDir = {x:Math.cos(g)*f, y:Math.sin(g)};
    }
    if (held && !S.handF) reachTo(a,'handF',{x:lerp(J.handF.x,held.x,held.k), y:lerp(J.handF.y,held.y,held.k)});   // thân đổi dáng, điểm hai vũ khí gặp nhau thì không
    // Với chưa tới thì nhoài cả thân theo, như người thật.
    for (const end of ENDS) if (S[end]) {
      const t = limbTarget(w,a,S[end]), [root,,l1,l2] = LIMB_CHAIN[end], R = J[root], d = Math.hypot(t.x-R.x,t.y-R.y), miss = d-(l1+l2)*.985;
      if (miss > 0 && !S.hip && !S.hipFwd) {
        const m = Math.min(miss,ASSIST)*S[end].k/d, air = a.yOff < -8;
        shiftBody(a,(t.x-R.x)*m,air ? (t.y-R.y)*m : 0,air);
      }
    }
    if (S.headTilt) bendTo(a,['head'],'neck','head',tilt(J.pelvis,J.neck,f)+number(w,a,S.headTilt)*TURN,S.headTilt.k);
    else if (S.look) {                                           // đầu quay về điểm cần nhìn, cổ chỉ gập được chừng 40 độ
      const t = limbTarget(w,a,S.look), body = tilt(J.pelvis,J.neck,f), gaze = Math.atan2(t.y-J.head.y,Math.max(30,(t.x-J.head.x)*f));
      bendTo(a,['head'],'neck','head',body+clamp(gaze-body*.5,-.7,.7),S.look.k);
    }
    const D = WEAPON_DEFS[a.weapon], done = new Set();
    const reach = end => {
      const s = S[end], t = limbTarget(w,a,s), e = J[end], floor = a.ground-2;
      const m = s.k < 1 && Math.min(e.y,t.y) < a.ground-30 ? Accent.arc(J[LIMB_CHAIN[end][0]],e,t,s.k) : {x:lerp(e.x,t.x,s.k), y:lerp(e.y,t.y,s.k)};
      const r = reachTo(a,end,{x:m.x, y:Math.min(floor,m.y)});
      if (s.k > .5) done.add(end);
      if (log && s.hit && !s.p.felt && s.p.touch && end.startsWith('hand') && !WEAPON.has(s.p.name) && !WEAPON.has(s.p.point)) {
        s.p.felt = true;                                         // tay chạm người: chỉ có tiếng, vòng sáng che mất chỗ chạm
        w.sfx('punch',a,.3);
      }
      if (log && s.hit) {
        const miss = Math.round(Math.hypot(r.at.x-m.x,r.at.y-Math.min(floor,m.y)));
        if (miss > SHORT) log(s.p,'“'+POINTS[s.p.name][0]+'” còn thiếu '+miss+' px mới tới điểm đặt.');
      }
    };
    for (const end of ENDS) if (S[end]) reach(end);
    if (a.yOff > -8) aboveFloor(a);
    if (D?.twoHand && !S.handB && (S.handF || S.angle || S.lean || S.hip || S.hipUp)) {
      const t = weaponGeom(a).at(-D.spacing), R = J.shoulderB;
      if (Math.hypot(t.x-R.x,t.y-R.y) <= (DIM.upper+DIM.fore)*1.02) reachTo(a,'handB',t);
    }
    for (const mid in MID) if (S[mid]) {
      const s = S[mid], t = limbTarget(w,a,s), end = MID[mid], [root,,l1,l2] = LIMB_CHAIN[end], R = J[root];
      if (S[end]) {                                              // ngọn chi đã đặt: khớp giữa chỉ còn chọn bên gập
        const p = [1,-1].map(side => ik2(R.x,R.y,J[end].x,J[end].y,l1,l2,side).j);
        J[mid] = Math.hypot(p[0].x-t.x,p[0].y-t.y) < Math.hypot(p[1].x-t.x,p[1].y-t.y) ? p[0] : p[1];
        continue;
      }
      const dx = J[end].x-J[mid].x, dy = J[end].y-J[mid].y, now = Math.atan2(J[mid].y-R.y,J[mid].x-R.x);
      const g = now+near(Math.atan2(t.y-R.y,t.x-R.x)-now)*s.k;
      J[mid] = {x:R.x+Math.cos(g)*l1, y:R.y+Math.sin(g)*l1};
      J[end] = {x:J[mid].x+dx, y:Math.min(a.ground-2,J[mid].y+dy)};
      if (s.k > .5) done.add(end);
    }
    return done;
  }

  const frameOf = w => (w.frame-1)*w.sc.fps/60;
  const copy = J => Object.fromEntries(Object.entries(J).map(([k,p]) => [k,{...p}]));
  // Hai lượt: lượt đầu đưa cả hai vào gần chỗ, lượt sau bám đúng điểm trên người kia đã dời.
  function apply(w,pinned) {
    if (!on(w)) return;
    const frame = frameOf(w), base = w.actors.map(a => a.J && copy(a.J)), spine = w.actors.map(a => a.spine);
    for (const last of [false,true]) w.actors.forEach((a,i) => {
      if (!a.J) return;
      if (last) { a.J = copy(base[i]); a.spine = spine[i]; }
      const done = pull(w,a,frame,last ? note(w,a) : null);
      if (last && a.yOff > -8) aboveFloor(a);
      if (last && done) for (const end of done) pinned?.add(a.id+':'+end);
    });
  }
  // Khung khựng: mô phỏng đứng lại nhưng kịch bản vẫn có thể đổi dáng từng khung.
  function hold(w) {
    if (!on(w)) return;
    for (const a of w.actors) if (a.J) a.J = copy(a.J);
    for (const a of w.actors) if (a.J) { pull(w,a,frameOf(w),note(w,a),true); a.prevJ = a.J; }   // dời tương đối không được cộng dồn
  }
  const note = (w,a) => (key,text) => {
    const log = w.puppetLog ||= new Map();
    const id = a.id+key.at+key.string, old = log.get(id), miss = Number(text.match(/(\d+) px/)[1]);
    if (!old || miss > old.miss) log.set(id,{miss, line:key.line, frame:key.at, text:'F'+key.label+' '+a.id.toUpperCase()+' · '+text});
  };
  const report = w => [...(w.puppetLog?.values() || [])];
  return {POINTS, BEATS, STRING, WEAPON, on, apply, hold, report, where};
})();
