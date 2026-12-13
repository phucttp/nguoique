'use strict';

// Các dáng dành cho đoạn côn đối dao. Dùng chung bộ nội suy và IK của engine.
const staffLoad = {pelvisH:200, lean:-.23, headTilt:.12, hFx:25, hFy:48, hBx:4, hBy:44, wAng:-.45, fFx:76, fBx:-125};
const staffWind = {...staffLoad, lean:-.32, hFx:-38, hFy:12, hBx:22, hBy:75, wAng:-2.23};
const staffReach = {pelvisH:187, lean:.39, headTilt:-.16, hFx:152, hFy:34, hBx:82, hBy:52, wAng:.04, fFx:139, fBx:-127};
const staffOver = {...staffReach, pelvisH:212, lean:.22, hFx:135, hFy:-22, hBx:62, hBy:-2, wAng:-.2};
const staffFollow = {...staffReach, hFx:102, hFy:90, hBx:60, hBy:90, wAng:.76};
const lowKnife = {pelvisH:117, lean:.77, headTilt:-.32, hFx:54, hFy:81, hBx:-79, hBy:90, wAng:-.18, fFx:119, fBx:-142};

Object.assign(MOVES, {
  staffHeavySweep: {
    key:'staffHeavySweep', name:'Côn quét vòng lớn', dur:1.12, weapon:'staff', handsBusy:true, lockFacing:true,
    root:{dx:0}, slashing:[.28,.67], impact:{hitstop:3,shake:16},
    keys:[
      {t:0,pose:'idle'},
      {t:.18,pose:staffLoad},
      {t:.39,pose:staffWind},
      {t:.54,ease:'easeInCubic',pose:staffReach},
      {t:.72,ease:'easeOutCubic',pose:staffFollow},
      {t:.87,pose:{...staffLoad,lean:.13,hFx:68,wAng:.25}},
      {t:1,pose:'idle'}
    ],
    cues:[{t:.40,do:'sfx',sfx:'slash',k:1.1},{t:.55,do:'strike',main:true},{t:.7,do:'dust',k:.5}]
  },
  staffHighSweep: {
    key:'staffHighSweep', name:'Côn quét ngang trên đầu', dur:1.05, weapon:'staff', handsBusy:true, lockFacing:true,
    root:{dx:0}, slashing:[.28,.6], impact:{hitstop:3,shake:10},
    keys:[
      {t:0,pose:'idle'},
      {t:.16,pose:staffLoad},
      {t:.36,pose:staffWind},
      {t:.5,ease:'easeInCubic',pose:staffOver},
      {t:.74,ease:'easeOutCubic',pose:{...staffOver,lean:.3,wAng:-.12}},
      {t:.9,pose:{...staffLoad,lean:.05,hFx:60}},
      {t:1,pose:'idle'}
    ],
    cues:[{t:.36,do:'sfx',sfx:'slash',k:1.1},{t:.5,do:'strike',main:true},{t:.66,do:'dust',k:.4}]
  },
  knifeSlipIn: {
    key:'knifeSlipIn', name:'Dao nhử rồi lướt thấp', dur:.81, handsBusy:true, lockFacing:true,
    root:{dx:215,t0:.27,t1:.76,ease:'easeInOutCubic'}, ghost:[.36,.76],
    keys:[
      {t:0,pose:'idle'},
      {t:.16,pose:{...lowKnife,pelvisH:201,lean:-.19,hFx:19,hFy:27,fFx:81,fBx:-126}},
      {t:.35,ease:'easeInQuad',pose:lowKnife},
      {t:.64,pose:{...lowKnife,hBx:-105,fFx:80,fBx:-162}},
      {t:.87,ease:'easeOutCubic',pose:{...lowKnife,pelvisH:198,lean:.26,hFx:105,hFy:38}},
      {t:1,pose:'idle'}
    ],
    cues:[{t:.26,do:'dust',k:.55},{t:.36,do:'sfx',sfx:'dash',k:.75}]
  },
  staffAerialArc: {
    key:'staffAerialArc', name:'Côn vẽ cung trên không', dur:1.22, handsBusy:true, lockFacing:true,
    root:{dx:0,t0:.09,t1:.65,h:395,a0:.12,a1:.98}, slashing:[.38,.68],
    keys:[
      {t:0,pose:'idle'},
      {t:.12,pose:{...staffLoad,pelvisH:164}},
      {t:.39,pose:{...staffWind, fFy:-94,fBy:-130}},
      {t:.56,ease:'easeInCubic',pose:{...staffReach,wAng:.20,fFy:-56,fBy:-96}},
      {t:.73,pose:{...staffFollow,fFy:-45,fBy:-88}},
      {t:.96,pose:{...staffFollow,pelvisH:182,lean:.23}},
      {t:1,pose:'idle'}
    ],
    cues:[{t:.14,do:'sfx',sfx:'jump',k:.9},{t:.47,do:'sfx',sfx:'slash',k:1.15},{t:.98,do:'dust',k:1.1}]
  },
  knifeAerialReply: {
    key:'knifeAerialReply', name:'Dao đổi nhịp trên không', dur:1.22, handsBusy:true, lockFacing:true,
    root:{dx:0,t0:.07,t1:.63,h:352,a0:.08,a1:.95}, ghost:[.22,.48],
    keys:[
      {t:0,pose:'idle'},
      {t:.11,pose:lowKnife},
      {t:.35,pose:{...lowKnife,pelvisH:218,lean:.42,fFy:-105,fBy:-72}},
      {t:.52,pose:{...lowKnife,pelvisH:218,lean:-.19,hFx:141,hFy:-20,wAng:.04,fFy:-85,fBy:-132}},
      {t:.72,pose:{...lowKnife,pelvisH:217,lean:-.32,hFx:128,hFy:-12,wAng:-.25,fFy:-54,fBy:-108}},
      {t:1,pose:'idle'}
    ],
    cues:[{t:.09,do:'sfx',sfx:'dash',k:.85}]
  }
});
ATTACK_LIMB_OVERRIDE.staffHeavySweep = 'handF';
ATTACK_LIMB_OVERRIDE.staffHighSweep = 'handF';

function startAirStaffClash(w, staff, knife, beat, exchange) {
  if (staff.weapon !== 'staff' || knife.weapon !== 'knife') {
    throw Error('Nhịp chạm trên không cần một vai cầm côn và một vai cầm dao.');
  }
  const dir = Math.sign(knife.x - staff.x) || 1;
  const middle = (staff.x + knife.x) / 2;
  const gap = beat.gap ?? 390;
  for (const [actor, action, x] of [
    [staff,'staffAerialArc',middle - dir * gap / 2],
    [knife,'knifeAerialReply',middle + dir * gap / 2]
  ]) {
    actor.fTarget = actor.fx = actor === staff ? dir : -dir;
    w.fire(normEvent(w,{t:w.t,actor:actor.id,action,to:[x,actor.ground],duration:beat.duration}));
    if(beat.carry && actor===knife)actor.motion.carry=true;
  }
  w.airStaffClash = {staff,knife,t:w.t,dur:staff.motion.dur,stop:beat.stop,tag:exchange.id+':'+exchange.i};
}

function updateAirStaffClash(w) {
  const scene = w.airStaffClash;
  if (!scene) return;
  const {staff,knife,t,tag} = scene;
  const p = (w.t - t) / scene.dur;
  if (p > .67) {
    w.airStaffClash = null;
    if (w.auditLog) w.auditLog.push('Côn và dao chưa chạm nhau trên không.');
    return;
  }
  if (p < .45 || staff.yOff > -95 || knife.yOff > -95) return;
  const contact = closestContact(weaponCapsules(staff),weaponCapsules(knife));
  if (!contact || contact.d > 0) return;
  w.airStaffClash = null;
  const point = contact.q;
  const knifeGeom = weaponGeom(knife);
  w.releasedKnife = {x:knifeGeom.grip.x,y:knifeGeom.grip.y,dir:knifeGeom.dir.x,vy:-360,
    rot:Math.atan2(knifeGeom.dir.y,knifeGeom.dir.x),ground:knife.ground};
  knife.weapon = 'none';
  w.applyHit({attacker:staff,target:knife,beat:tag,region:'chest',strength:'heavy',
    P:{...IMPACT_PRESET.heavy,hitstop:scene.stop?Math.round(scene.stop*60/w.sc.fps):10},point,geo:true,react:'airKnockback',force:.63,big:true,down:true,special:true});
  w.sfx('shing',staff,.85);
}

function updateReleasedKnife(w) {
  const knife = w.releasedKnife;
  if (!knife || knife.y >= knife.ground - 9) return;
  knife.x -= knife.dir * 260 * DT;
  knife.vy += 1960 * DT;
  knife.y = Math.min(knife.y + knife.vy * DT,knife.ground - 9);
  knife.rot -= knife.dir * 12 * DT;
}

function drawReleasedKnife(w) {
  const knife = w.releasedKnife;
  if (!knife) return;
  ctx.save();
  ctx.translate(knife.x,knife.y);
  ctx.rotate(knife.y >= knife.ground - 9 ? (knife.dir < 0 ? Math.PI : 0) : knife.rot);
  ctx.fillStyle = '#342432';
  ctx.fillRect(-24,-6,30,12);
  ctx.fillStyle = '#ffe0e7';
  ctx.beginPath(); ctx.moveTo(6,-8); ctx.lineTo(92,0); ctx.lineTo(6,8); ctx.fill();
  ctx.restore();
}

DUEL_BEATS.airStaffClash = startAirStaffClash;
