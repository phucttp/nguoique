'use strict';

// Đối đòn: đòn đánh và thế đỡ soạn theo cặp, gặp nhau tại một điểm, rồi lực truyền qua người cả hai.
// Chỉ chạy trong luồng câu đòn. Góc vũ khí: 0 = thẳng trước, -1.57 = chĩa lên, 1.57 = chúc xuống.
const Duet = (() => {
  // Độ cao điểm chạm so với nền, px. Người đứng thủ: hông 190, vai 340, đầu 410.
  const ZONES = {over:455, high:372, mid:250, low:128, thrust:285};
  const FRONT = {over:70, high:112, mid:120, low:128, thrust:110};   // điểm chạm nằm trước gốc người đỡ, px
  const PRE = 13, POST = 19;       // bước mô phỏng của thế đỡ trước và sau điểm chạm
  const MEET = {before:5, after:5};

  /* ---------- đòn ---------- */
  // Bốn dáng: lấy đà, bung (điểm chạm), theo đà, thu. Điểm chạm luôn ở .52.
  const strike = (name,weapon,dur,load,hit,follow,extra={}) => ({
    name, weapon, dur, handsBusy:true, lockFacing:true, composed:true, impact:{hitstop:0,shake:0},
    keys:[{t:0,pose:'idle'}, {t:.3,ease:'easeOutCubic',pose:load}, {t:.52,ease:'easeInCubic',pose:hit},
      {t:.7,ease:'easeOutCubic',pose:follow}, {t:1,ease:'easeInOutCubic',pose:'idle'}],
    face:[[0,'angry'],[.36,'shout'],[.72,'angry']], slashing:[.32,.66], ghost:[.36,.6],
    cues:[{t:.36,do:'sfx',sfx:'slash',k:.85},{t:.52,do:'strike',main:true}], ...extra,
  });
  const STRIKES = {
    // Chém bổ chéo từ trên vai xuống cổ: người ngửa, dao giấu sau đầu, rồi đổ cả thân theo lưỡi.
    nHigh: strike('Dao: bổ chéo xuống cổ','knife',.58,
      {pelvisH:208,lean:-.3,headTilt:.22,hFx:-52,hFy:-112,hBx:118,hBy:-4,wAng:-2.3,fFx:58,fFy:-26,fBx:-128},
      {pelvisH:180,lean:.46,headTilt:-.2,hFx:150,hFy:-18,hBx:-92,hBy:46,wAng:-.12,fFx:158,fBx:-150},
      {pelvisH:166,lean:.72,headTilt:-.38,hFx:70,hFy:128,hBx:-120,hBy:6,wAng:1.35,fFx:160,fBx:-158}),
    // Trái tay ngang bụng: xoay lưng giấu dao sau hông, mở vai quét ngang.
    nMid: strike('Dao: trái tay ngang hông','knife',.56,
      {pelvisH:182,lean:.2,headTilt:-.1,hFx:-74,hFy:62,hBx:72,hBy:-18,wAng:2.85,fFx:74,fBx:-112},
      {pelvisH:174,lean:.28,headTilt:-.16,hFx:160,hFy:50,hBx:-104,hBy:-10,wAng:.02,fFx:150,fBx:-136},
      {pelvisH:196,lean:-.08,headTilt:.1,hFx:96,hFy:-84,hBx:-118,hBy:40,wAng:-1.25,fFx:140,fBx:-128}),
    // Hạ sát đất chém vào ống chân rồi hất cả người lên.
    nRise: strike('Dao: luồn thấp hất lên','knife',.62,
      {pelvisH:128,lean:.82,headTilt:-.5,hFx:-66,hFy:104,hBx:92,hBy:54,wAng:2.5,fFx:116,fBx:-140},
      {pelvisH:132,lean:.74,headTilt:-.5,hFx:138,hFy:96,hBx:-100,hBy:-20,wAng:.12,fFx:164,fBx:-150},
      {pelvisH:232,lean:-.26,headTilt:.24,hFx:84,hFy:-142,hBx:-74,hBy:74,wAng:-1.5,fFx:112,fBx:-104}),
    // Thọc côn: rút côn hết về sau, ngồi lên chân sau, rồi đạp đất phóng cả người.
    sLunge: strike('Côn: rút sâu rồi thọc','staff',.62,
      {pelvisH:172,lean:-.28,headTilt:.22,hFx:-18,hFy:34,hBx:-92,hBy:44,wAng:.02,fFx:92,fBx:-128},
      {pelvisH:166,lean:.5,headTilt:-.34,hFx:158,hFy:-12,hBx:92,hBy:-8,wAng:.03,fFx:172,fBx:-176},
      {pelvisH:160,lean:.56,headTilt:-.38,hFx:150,hFy:6,hBx:84,hBy:8,wAng:.08,fFx:176,fBx:-180},
      {root:{dx:70,t0:.32,t1:.55,ease:'easeOutCubic'}}),
    // Đẩy côn: ép thân côn vào dao đối phương rồi dồn cả lưng đẩy đi.
    sShove: strike('Côn: ép rồi đẩy bật','staff',.66,
      {pelvisH:176,lean:-.1,headTilt:.06,hFx:44,hFy:22,hBx:24,hBy:92,wAng:-1.15,fFx:84,fBx:-124},
      {pelvisH:164,lean:.46,headTilt:-.3,hFx:128,hFy:-14,hBx:104,hBy:58,wAng:-1.25,fFx:160,fBx:-186},
      {pelvisH:160,lean:.58,headTilt:-.34,hFx:168,hFy:-16,hBx:140,hBy:56,wAng:-1.2,fFx:166,fBx:-190},
      {root:{dx:80,t0:.34,t1:.6,ease:'easeOutCubic'}}),
    // Lăn vai: chúi người chống tay, rụt đầu, lăn qua vai và lưng rồi ngồi dậy. pelvisH là độ cao hông thật vì piv bằng 0.
    shoulderRoll: {name:'Lăn qua vai', weapon:'', dur:1.1, noTrail:true, plant:{hand:'handB', from:.1, to:.4, ramp:.08, ahead:185}, handsBusy:true, lockFacing:true, composed:true, impact:{hitstop:0,shake:0},
      root:{dx:240, t0:.1, t1:.8, ease:'easeInOutSine'},
      keys:[{t:0,pose:'idle'},
        {t:0.15,ease:'easeInOutCubic',pose:{pelvisH:128,lean:1,headTilt:0.15,hFx:50,hFy:60,hBx:7,hBy:174,fFx:70,fFy:0,fBx:-105,fBy:0,wAng:2.4,rot:0,piv:0}},
        {t:0.27,ease:'easeInOutSine',pose:{pelvisH:150,lean:0.95,headTilt:0.75,hFx:46,hFy:64,hBx:78,hBy:93,fFx:94,fFy:-31,fBx:21,fBy:44,wAng:2.4,rot:0.8,piv:0}},
        {t:0.37,ease:'linear',pose:{pelvisH:233,lean:0.8,headTilt:1.5,hFx:55,hFy:72,hBx:107,hBy:-42,fFx:16,fFy:-130,fBx:183,fBy:-134,wAng:2.4,rot:1.75,piv:0}},
        {t:0.46,ease:'linear',pose:{pelvisH:218,lean:0.7,headTilt:1.45,hFx:72,hFy:78,hBx:60,hBy:92,fFx:33,fFy:-125,fBx:5,fBy:-115,wAng:2.4,rot:2.65,piv:0}},
        {t:0.55,ease:'linear',pose:{pelvisH:105,lean:0.7,headTilt:1.05,hFx:74,hFy:84,hBx:62,hBy:96,fFx:38,fFy:-14,fBx:16,fBy:-13,wAng:2.4,rot:3.5,piv:0}},
        {t:0.64,ease:'linear',pose:{pelvisH:14,lean:0.7,headTilt:0.9,hFx:80,hFy:80,hBx:66,hBy:90,fFx:33,fFy:86,fBx:8,fBy:91,wAng:2.4,rot:4.45,piv:0}},
        {t:0.74,ease:'linear',pose:{pelvisH:14,lean:0.8,headTilt:0.5,hFx:90,hFy:70,hBx:60,hBy:80,fFx:36,fFy:71,fBx:16,fBy:29,wAng:2.4,rot:5.2,piv:0}},
        {t:0.86,ease:'easeOutCubic',pose:{pelvisH:98,lean:0.75,headTilt:-0.1,hFx:85,hFy:66,hBx:-40,hBy:118,fFx:92,fFy:0,fBx:10,fBy:0,wAng:1.2,rot:6.28,piv:0}},
        {t:1,pose:{rot:TAU,pelvisH:170,fFx:92,fBx:-10}}],
      face:'grit', cues:[{t:.12,do:'sfx',sfx:'dash',k:.5},{t:.42,do:'dust',k:.4},{t:.62,do:'dust',k:.5}]},
    // Đá xoay trên không: co người xoay một vòng, mở hông duỗi chân vào đối thủ, đáp chùng gối.
    airSpinKick: {name:'Đá xoay trên không', weapon:'', dur:.9, handsBusy:true, composed:true, impact:{hitstop:0,shake:0},
      root:{dx:0,h:150,a0:.16,a1:.86}, yaw:[.2,.45],
      keys:[{t:0,pose:'idle'}, {t:.16,ease:'easeOutCubic',pose:{pelvisH:142,lean:.5,headTilt:-.2,hFx:-40,hFy:70,hBx:-90,hBy:40,wAng:2.4,fFx:80,fBx:-100}},
        {t:.36,ease:'easeOutCubic',pose:{pelvisH:214,lean:.08,headTilt:0,hFx:46,hFy:30,hBx:40,hBy:46,wAng:1.2,fFx:52,fFy:-92,fBx:-40,fBy:-60}},
        {t:.52,ease:'easeInCubic',pose:{pelvisH:222,lean:-.62,headTilt:.42,hFx:-70,hFy:54,hBx:-120,hBy:-30,wAng:2.6,fFx:226,fFy:-112,fBx:-54,fBy:-66}},
        {t:.68,ease:'easeOutCubic',pose:{pelvisH:212,lean:-.3,headTilt:.2,hFx:70,hFy:-40,hBx:-110,hBy:-30,wAng:-.6,fFx:150,fFy:-60,fBx:-70,fBy:-30}},
        {t:.87,ease:'easeInCubic',pose:{pelvisH:148,lean:.42,headTilt:-.2,hFx:96,hFy:60,hBx:-80,hBy:20,wAng:.1,fFx:112,fBx:-124}}, {t:1,pose:'idle'}],
      face:[[0,'angry'],[.4,'shout'],[.7,'angry']], ghost:[.2,.62],
      cues:[{t:.17,do:'sfx',sfx:'jump'},{t:.4,do:'sfx',sfx:'slash'},{t:.52,do:'kick',main:true},{t:.86,do:'land',k:.8}]},
  };
  const ZONE_OF = {nHigh:'high', nMid:'mid', nRise:'low', sLunge:'thrust', sShove:'thrust', nStab:'thrust', sThrust:'thrust', kThrust:'thrust',
    nSlash:'mid', nBackSlash:'high', nRising:'low', sStrikeOver:'over', sSwing:'high', sSweepLow:'low', staffHighSweep:'over', staffHeavySweep:'high',
    kSlashDiag:'high', tornadoKick:'mid', airSpinKick:'mid', flyingKick:'mid', roundKick:'mid', sideKick:'mid', pushKick:'mid'};
  const POINT = {knife:74, staff:176, katana:150};                     // khoảng từ tay tới chỗ chạm trên vũ khí đánh, px

  /* ---------- thế đỡ ---------- */
  // Mỗi vùng dùng cả người: đón (nhận ra đòn), chạm, rồi phần chịu lực do shock() cộng thêm.
  const GUARDS = {
    staff: {
      over: [{pelvisH:200,lean:-.06,headTilt:-.16,hFx:88,hFy:-30,hBx:-12,hBy:-14,wAng:-.2,fFx:104,fBx:-112},
             {pelvisH:182,lean:-.1,headTilt:-.2,hFx:82,hFy:-118,hBx:-26,hBy:-110,wAng:-.06,fFx:128,fBx:-134}],
      high: [{pelvisH:194,lean:-.08,headTilt:-.06,hFx:74,hFy:8,hBx:50,hBy:60,wAng:-.95,fFx:96,fBx:-124},
             {pelvisH:186,lean:-.22,headTilt:-.16,hFx:104,hFy:-34,hBx:92,hBy:40,wAng:-1.48,fFx:112,fBx:-150}],
      mid:  [{pelvisH:186,lean:.1,headTilt:.02,hFx:70,hFy:42,hBx:40,hBy:84,wAng:-1.1,fFx:98,fBx:-128},
             {pelvisH:172,lean:.3,headTilt:-.14,hFx:98,hFy:34,hBx:84,hBy:106,wAng:-1.75,fFx:104,fBx:-160}],
      low:  [{pelvisH:184,lean:.24,headTilt:-.16,hFx:78,hFy:64,hBx:20,hBy:22,wAng:.7,fFx:66,fBx:-122},
             {pelvisH:158,lean:.46,headTilt:-.4,hFx:92,hFy:96,hBx:52,hBy:30,wAng:1.32,fFx:34,fFy:0,fBx:-156}],
      thrust:[{pelvisH:196,lean:-.04,headTilt:.02,hFx:64,hFy:0,hBx:34,hBy:58,wAng:-1.3,fFx:92,fBx:-116},
             {pelvisH:182,lean:-.18,headTilt:.06,hFx:112,hFy:24,hBx:70,hBy:80,wAng:-.85,fFx:100,fBx:-150}],
    },
    knife: {
      over: [{pelvisH:194,lean:0,headTilt:-.16,hFx:70,hFy:-40,hBx:60,hBy:-20,wAng:-2,fFx:100,fBx:-110},
             {pelvisH:170,lean:-.06,headTilt:-.16,hFx:66,hFy:-124,hBx:84,hBy:-96,wAng:-2.9,fFx:126,fBx:-132}],
      high: [{pelvisH:192,lean:-.1,headTilt:-.04,hFx:70,hFy:-6,hBx:64,hBy:16,wAng:-1,fFx:94,fBx:-118},
             {pelvisH:180,lean:-.28,headTilt:-.16,hFx:98,hFy:-40,hBx:76,hBy:-4,wAng:-1.5,fFx:104,fBx:-152}],
      mid:  [{pelvisH:184,lean:.14,headTilt:-.02,hFx:66,hFy:40,hBx:54,hBy:26,wAng:-.8,fFx:90,fBx:-122},
             {pelvisH:168,lean:.36,headTilt:-.2,hFx:94,hFy:56,hBx:70,hBy:38,wAng:-1.6,fFx:88,fBx:-162}],
      low:  [{pelvisH:170,lean:.36,headTilt:-.22,hFx:70,hFy:78,hBx:-30,hBy:-10,wAng:.6,fFx:60,fBx:-124},
             {pelvisH:136,lean:.62,headTilt:-.46,hFx:88,hFy:104,hBx:-70,hBy:-24,wAng:1.2,fFx:40,fBx:-158}],
      thrust:[{pelvisH:186,lean:.04,headTilt:.02,hFx:58,hFy:22,hBx:74,hBy:34,wAng:-1.2,fFx:88,fBx:-120},
             {pelvisH:170,lean:.2,headTilt:-.12,hFx:98,hFy:36,hBx:86,hBy:62,wAng:-1.45,fFx:78,fBx:-168}],
    },
  };
  GUARDS.katana = GUARDS.staff;

  const guardName = (weapon,zone) => GUARDS[weapon] && 'do_'+weapon+'_'+zone;
  for (const [weapon,set] of Object.entries(GUARDS)) for (const [zone,[see,meet]] of Object.entries(set)) {
    const key = guardName(weapon,zone), c = PRE/(PRE+POST);
    MOVES[key] = {key, name:'Đỡ '+zone, guard:true, composed:true, handsBusy:true, lockFacing:true, zone, dur:(PRE+POST)/60,
      impact:{hitstop:0,shake:0}, face:'grit', cues:[],
      keys:[{t:0,pose:'idle'}, {t:c*.45,ease:'easeOutCubic',pose:see}, {t:c*.92,ease:'easeInCubic',pose:meet},
        {t:c+(1-c)*.55,pose:meet}, {t:1,ease:'easeInOutCubic',pose:'idle'}]};
  }
  for (const [k,d] of Object.entries(STRIKES)) { MOVES[k] = {...d, key:k}; if (k !== 'shoulderRoll') ATTACK_LIMB_OVERRIDE[k] = k === 'airSpinKick' ? 'footF' : 'handF'; }

  /* ---------- gặp nhau tại điểm hẹn ---------- */
  function begin(w,cue,a,o) {
    if (cue.expect !== 'block') return;
    w.duets = (w.duets || []).filter(d => w.frame < d.tick+30);
    w.duets.push({cue, a, o, zone:cue.zone, tick:cue.contact+1, done:false});
  }
  function strikePoint(d) {
    const G = weaponGeom(d.a);
    if (d.cue.do === 'sShove') return G.at(20);                        // ép bằng thân côn giữa hai tay
    if (d.cue.do === 'airSpinKick') return d.a.J.footF;
    if (!/Kick/.test(d.cue.do) && G) return G.at(POINT[d.a.weapon] || G.D.seg.to*.8);
    const J = d.a.J;
    return Math.abs(J.footF.x-d.o.x) < Math.abs(J.footB.x-d.o.x) ? J.footF : J.footB;
  }
  const weight = dt => Ease.easeInOutCubic(clamp01(dt < 0 ? 1+dt/(MEET.before+1) : 1-Math.max(0,dt-1)/MEET.after));
  // Nơi tay cầm vũ khí phải tới ở bước này, để rối cúi lưng hay hạ hông không kéo nó khỏi điểm hẹn.
  const grip = (w,a) => a._meet?.tick === w.frame ? a._meet : null;
  function hold(w,a,x,y,k) { reachTo(a,'handF',{x,y}); a._meet = {tick:w.frame, x, y, k:1-(1-k)**3}; }
  // Lăn vai: tay trống chống xuống sàn phía trước, giữ nguyên chỗ cho tới khi vai qua khỏi tay.
  function plant(w,pinned) {
    for (const a of w.actors) {
      const m = a.motion, P = m?.def?.plant;
      if (!P || !a.J) continue;
      const u = (w.t-m.start)/m.dur;
      if (u < P.from || u > P.to) continue;
      m.palm ??= a.J.pelvis.x+(a.fTarget < 0 ? -1 : 1)*P.ahead;
      const k = Math.min(1,(u-P.from)/P.ramp,(P.to-u)/P.ramp), h = a.J[P.hand];
      reachTo(a,P.hand,{x:lerp(h.x,m.palm,k), y:lerp(h.y,a.ground-4,k)});
      if (k >= 1) pinned.add(a.id+':'+P.hand);
    }
  }
  function meet(w,pinned) {
    plant(w,pinned);
    for (const d of w.duets || []) {
      const {a,o} = d, dt = w.frame-d.tick;
      if (dt < -MEET.before || dt > MEET.after || !a.J || !o.J) continue;
      const e = weight(dt);
      const side = Math.sign(a.x-o.x) || 1, armed = weaponGeom(a);
      const C = {x:o.J.pelvis.x+side*FRONT[d.zone], y:o.ground-ZONES[d.zone]};
      if (!/Kick/.test(d.cue.do) && armed && !pinned.has(a.id+':handF')) {
        const p = strikePoint(d);
        hold(w,a,a.J.handF.x+(C.x-p.x)*e,a.J.handF.y+(C.y-p.y)*e,e);
      }
      // Chân đá duỗi tới đúng điểm hẹn, không để tia lửa nổ giữa khoảng không.
      if (d.cue.do === 'airSpinKick') {
        const f = a.J.footF;
        reachTo(a,'footF',{x:f.x+(C.x-f.x)*e, y:f.y+(C.y-f.y)*e});
      }
      // Người đỡ đưa vũ khí tới đúng chỗ đòn đang tới.
      const G = weaponGeom(o);
      if (!G || !isGuarding(o) || pinned.has(o.id+':handF')) continue;
      const p = strikePoint(d), s = clamp((p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,G.D.seg.from*.7,G.D.seg.to*.85), q = G.at(s);
      hold(w,o,o.J.handF.x+clamp(p.x-q.x,-90,90)*e,o.J.handF.y+clamp(p.y-q.y,-90,90)*e,e);
    }
  }

  /* ---------- lực truyền qua người ---------- */
  const POWER = {light:.55, medium:.85, heavy:1.3};
  // Trễ theo bước mô phỏng: tay chịu trước, rồi vai, đầu, hông, chân.
  const DELAY = {hFx:0,hFy:0,hBx:1,hBy:1,wAng:0,lean:2,headTilt:4,pelvisH:4,fFx:6,fBx:6,fFy:6,fBy:6};
  const TAKE = {
    over:  {hFy:52,hBy:58,pelvisH:-62,lean:.16,headTilt:.22,fFx:26,fBx:-30},                  // bị nén xuống, gối chùng
    high:  {hFx:-46,hBx:-38,hFy:12,wAng:-.34,lean:-.26,headTilt:-.3,pelvisH:-16,fBx:-34},      // bật vai và đầu ra sau
    mid:   {hFx:-40,hBx:-34,lean:.24,headTilt:.2,pelvisH:-26,fFx:-18,fBx:-36},                 // hóp bụng, hông bị đẩy lùi
    low:   {hFx:-34,hFy:-18,wAng:.36,lean:.2,headTilt:-.12,pelvisH:-18,fFx:-52,fFy:-34},       // rút chân trước khỏi lưỡi
    thrust:{hFx:-26,hFy:-34,hBx:-18,wAng:-.5,lean:-.16,headTilt:-.16,pelvisH:-14,fBx:-42},     // gạt lệch lên, thân né trục
  };
  const GIVE = {
    over:  {hFx:-30,hFy:-74,wAng:-.7,lean:-.28,headTilt:.14,pelvisH:14},
    high:  {hFx:-64,hFy:-44,wAng:-.8,lean:-.26,headTilt:.12,hBx:26},
    mid:   {hFx:-72,hFy:-6,wAng:.55,lean:-.2,headTilt:.1,hBx:30},
    low:   {hFx:-58,hFy:-38,wAng:.6,lean:-.18,pelvisH:18},
    thrust:{hFx:-44,hFy:-30,wAng:-.42,lean:.12,headTilt:.08},
  };
  function shock(w,a,table,zone,power) { a._shock = {t:w.t, part:table[zone] || table.mid, power}; }
  function landed(w,cue,h) {
    const d = (w.duets || []).find(x => x.cue === cue);
    if (!d || d.done || h.result !== 'block' && h.result !== 'parry') return;
    d.done = true;
    for (const x of [d.a,d.o]) { x.hist.length = 0; for (const k of ['lhist','wtr']) if (x[k]) x[k].length = 0; }   // hình sắp khựng: bỏ vệt cũ để thấy chỗ chạm
    // Ép đẩy thì không có nét cào như chém, để thấy hai vũ khí tì vào nhau.
    if (cue.do === 'sShove') w.particles = w.particles.filter((p,i) => p.life < p.max || p.type !== 'scratch' && (p.type !== 'spark' || i%3 === 0));
    // Tia lửa vừa sinh ra còn dồn một cục, đẩy ra vòng ngoài trước khi hình khựng.
    for (const p of w.particles) if (p.vx != null && p.life === p.max && Math.hypot(p.x-h.x,p.y-h.y) < 60) { p.x += p.vx*.045; p.y += p.vy*.045; }
    const k = POWER[cue.strength] || 1, {a,o} = d, dir = Math.sign(o.x-a.x) || 1;
    shock(w,o,TAKE,cue.zone,k);
    if (!/Kick/.test(cue.do)) shock(w,a,GIVE,cue.zone,cue.more ? k*.45 : k);      // còn đòn nối tiếp thì chỉ khựng nhẹ
    o.guardDip = 0;
    o.slideV = dir*(cue.zone === 'over' ? 160 : cue.do === 'sShove' ? 1150 : 330)*k;
    if (!cue.more) a.slideV = -dir*130*k;
  }
  function flow(a,w,P) {
    const s = a._shock; if (!s) return;
    const n = (w.t-s.t)*60;
    if (n > 44) { a._shock = null; return; }
    for (const k in s.part) {
      const u = n-(DELAY[k] || 0);
      if (u <= 0) continue;
      // Lên nhanh trong 3 bước, tắt dần có một nhịp dội nhỏ ngược lại.
      P[k] += s.part[k]*s.power*Math.min(1,u/3)*Math.exp(-u/11)*Math.cos(u*.13)*1.25;
    }
  }
  // Đòn soạn sẵn cần thân và hông theo kịp tay, lò xo mặc định chậm nên dáng chưa tới đã qua điểm chạm.
  const FIRM = {pelvisH:3.2, lean:3.2, headTilt:2, fFx:1.3, fBx:1.3};
  const springs = Object.fromEntries(Object.entries(SPRING).map(([k,[K]]) => {
    const s = K*(FIRM[k] || 1.4);
    return [k,[s,.8,1.6*Math.sqrt(s)]];
  }));
  const spring = k => springs[k];
  const zoneOf = (name,air) => name === 'airSpinKick' && air > 1 ? 'high' : ZONE_OF[name] || 'mid';
  return {STRIKES, GUARDS, PRE, begin, meet, grip, landed, flow, spring, zoneOf, guardName, ZONES};
})();
