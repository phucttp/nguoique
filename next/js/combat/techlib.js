/* ================= combat/techlib.js — Phase 8: DANH MỤC KỸ THUẬT + DỰNG KỊCH BẢN XEM TRƯỚC =================
   Dùng bởi trình duyệt kỹ thuật (js/ui/techbrowser.js) và bộ test. Không phụ thuộc giao diện.
   buildTechScript(opt)  → kịch bản combat v2 xem trước 1 kỹ thuật (A làm, B nhận)
   buildSeqScript(items) → kịch bản 1 chuỗi nhiều kỹ thuật của 2 người (exchange)
   opt: { tech, by:'a'|'b', gap, mirror, dur, height, rot, turns, force, strength, physics, defense, reverse, approach } */

const TECH_GROUPS = [
  ['Đấm', ['jab', 'cross', 'hook', 'uppercutPunch', 'spinBackfist', 'supermanPunch', 'hammerFist', 'chargedPunch']],
  ['Đá', ['frontKick', 'sideKick', 'roundKick', 'lowKick', 'pushKick', 'axeKick', 'spinHeelKick', 'tornadoKick', 'kick540', 'flyingKick', 'dropkick', 'meteorKick', 'knee', 'flyingKnee']],
  ['Đỡ / né (đối thủ đánh vào)', ['block', 'crossBlock', 'highBlock', 'parry', 'slip', 'duckV2', 'backstep', 'jump']],
  ['Nhào lộn', ['frontFlip', 'backflip', 'aerialFlip', 'backLeap', 'roll']],
  ['Diễn xuất theo khung', ['doubleVeer','plantTurn','oneFootRise','readPause','highLowShift','circleGlow','doubleRibbon','ribbonFlurry','floatBack','riseToKnee','lookAgain','bowHead','sitDown','turnAway','walkAway']],
  ['Vật thực tế (hông / chân)', ['grab:wrist', 'grab:neck', 'osotoGari', 'ouchiGari', 'deashiBarai', 'haraiGoshi', 'doubleLeg', 'hipThrow', 'shoulderThrow']],
  ['Quăng cách điệu (anime)', ['liftSlam', 'suplex', 'spinThrow', 'overheadThrow', 'toss', 'armDrag']],
  ['Vũ khí: katana', ['kSlashDown', 'kSlashDiag', 'kSlashDiagR', 'kSlashSide', 'kSlashLow', 'kThrust', 'kGuard']],
  ['Vũ khí: gậy', ['sStrikeOver', 'sSwing', 'sThrust', 'sSweepLow', 'sGuard']],
  ['Vũ khí: dao găm', ['nSlash', 'nBackSlash', 'nRising', 'nStab', 'nGuard']],
  ['Không chiến (tổ hợp)', ['@airChase', '@airCounter', '@airThrow', '@wallKick']],
];
const TECH_REGION = { nStab: 'body', sThrust: 'chest', kThrust: 'chest', jab: 'face', cross: 'face', hook: 'face', uppercutPunch: 'face', spinBackfist: 'face', supermanPunch: 'face', hammerFist: 'face', chargedPunch: 'chest',
  frontKick: 'chest', sideKick: 'body', roundKick: 'face', lowKick: 'legs', pushKick: 'body', axeKick: 'face', spinHeelKick: 'face', tornadoKick: 'face', kick540: 'face',
  flyingKick: 'chest', dropkick: 'chest', meteorKick: 'chest', knee: 'body', flyingKnee: 'body' };
const TECH_COMBO = {
  '@airChase': { name: 'Hất lên → nhảy đuổi → đấm giữa không trung', beats: [
    { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime' },
    { by: 'a', do: 'airJump', chase: true, after: 0.02 },
    { by: 'a', do: 'cross', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near' }] },
  '@airCounter': { name: 'Hất lên → đuổi theo → bị PHẢN CÔNG giữa không trung', beats: [
    { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime' },
    { by: 'a', do: 'airJump', chase: true, after: 0.02 },
    { by: 'b', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near' }] },
  '@airThrow': { name: 'Hất lên → nhảy đuổi → quăng trên không', beats: [
    { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime' },
    { by: 'a', do: 'airJump', chase: true, after: 0.02 },
    { by: 'a', do: 'airThrow', after: 'near', physics: 'anime' }] },
  '@wallKick': { name: 'Đạp tường bật lại đá bay', wall: true, beats: [
    { by: 'a', do: 'wallJump' },
    { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 260 }] },
};
const ACRO = new Set(['frontFlip', 'backflip', 'aerialFlip', 'backLeap', 'roll']);
const DEFENSE = new Set(['block', 'crossBlock', 'highBlock', 'parry', 'slip', 'duckV2', 'backstep', 'jump']);

function techKind(k) {
  if (MOVES[k]?.acting) return 'acting';
  if (MOVES[k] && MOVES[k].guard) return 'wguard';
  if (TECH_COMBO[k]) return 'combo';
  if (/^grab:/.test(k)) return 'grab';
  if (THROWS[k]) return 'throw';
  if (ACRO.has(k)) return 'acro';
  if (DEFENSE.has(k)) return 'defense';
  return 'strike';
}
function techName(k) {
  if (TECH_COMBO[k]) return TECH_COMBO[k].name;
  if (/^grab:/.test(k)) return 'Nắm ' + { wrist: 'cổ tay', neck: 'cổ (ôm ghì)' }[k.slice(5)];
  if (THROWS[k]) return THROWS[k].name;
  if (k === 'jump') return 'Nhảy né';
  return (MOVES[k] && MOVES[k].name) || k;
}
/* vùng trúng tự nhiên của đòn dùng clip mocap (meta.region do annotate / weapon_clips tính) */
function techClipRegion(k) {
  const K = typeof REAL_KICKS !== 'undefined' && REAL_KICKS[k];
  const M = K && typeof hasMocap === 'function' && hasMocap() && MOCAP.tracks[K.src] && MOCAP.tracks[K.src].meta;
  return M && M.region || null;
}
/* thời lượng gốc của kỹ thuật (để nhân hệ số) */
function techBaseDur(k) {
  if (THROWS[k]) return THROWS[k].dur;
  if (typeof REAL_KICKS !== 'undefined' && REAL_KICKS[k] && typeof hasMocap === 'function' && hasMocap() && MOCAP.tracks[REAL_KICKS[k].src]) {   // đá dùng clip CMU thật: thời lượng = đoạn clip
    const K = REAL_KICKS[k], M = MOCAP.tracks[K.src].meta, h = M.hit ?? M.duration / 2;
    return +(Math.min(M.duration, h + K.post) - Math.max(0, h - K.pre)).toFixed(3);
  }
  if (MOVES[k]) return MOVES[k].dur;
  return null;
}
/* khoảng cách mặc định 2 người lúc bắt đầu */
function techDefaultGap(k) {
  if (TECH_COMBO[k]) return k === '@wallKick' ? 520 : 180;
  if (/^grab:/.test(k)) return 160;
  if (THROWS[k]) return Math.max(150, THROWS[k].maxGap - 70);
  if (DEFENSE.has(k)) return 200;
  if (MOVES[k] && MOVES[k].guard) return 210;
  if (MOVES[k] && MOVES[k].mocapSrc && typeof hasMocap === 'function' && hasMocap() && MOCAP.tracks[MOVES[k].mocapSrc])   // vũ khí mocap: đứng ngoài tầm mũi
    return Math.round(Math.max(200, MOCAP.tracks[MOVES[k].mocapSrc].meta.reach + 90));
  if (ACRO.has(k)||MOVES[k]?.acting) return 420;
  return MOVE_GAP[k] || 220;
}

/* 1 nhịp (hoặc vài nhịp) cho 1 kỹ thuật với các tham số */
function techBeats(o) {
  const k = o.tech, kind = techKind(k), me = o.by || 'a', you = me === 'a' ? 'b' : 'a';
  const base = techBaseDur(k), extra = {};
  if (o.dur && o.dur !== 1 && base) extra.duration = +(base * o.dur).toFixed(3);
  if (o.height && o.height !== 1) extra.hScale = o.height;
  if (o.rot && o.rot !== 1) extra.rotScale = o.rot;
  if (o.turns) extra.yawTurns = o.turns;
  if (o.force && o.force !== 1) extra.force = o.force;
  if (o.physics) extra.physics = o.physics;
  if (o.approach === false) extra.approach = false;
  const strength = o.strength || 'heavy';
  switch (kind) {
    case 'combo': return TECH_COMBO[k].beats.map(b => ({ ...b, by: b.by === 'a' ? me : you, ...(o.physics ? { physics: o.physics } : {}), ...(o.force && o.force !== 1 ? { force: o.force } : {}) }));
    case 'grab': return [{ by: me, do: 'grab', part: k.slice(5), hand: k === 'grab:neck' ? 'both' : 'handF', duration: 1.4, ...extra }];
    case 'throw': return [{ by: me, do: k, ...extra }, { by: you, do: 'kipUp', after: 'land', wait: 0.5 }];
    case 'acting': return [{by:me,do:k,after:'end',...extra}];
    case 'acro': return [{ by: me, do: k, ...extra, ...(o.reverse ? { reverse: true } : {}) }];
    case 'wguard': return [{ by: you, do: 'cross', hit: k, strength: 'medium', approach: o.approach }];   // đối thủ đấm vào thế thủ vũ khí
    case 'defense': {                                                     // đối thủ đánh vào, người được chọn phòng thủ
      const atk = k === 'jump' ? 'lowKick' : (k === 'highBlock' || k === 'duckV2') ? 'hook' : 'cross';   // mỗi cách né/đỡ gặp đúng loại đòn nó chống được
      return [{ by: you, do: atk, hit: k === 'duckV2' ? 'duck' : k, strength: 'medium', approach: o.approach }];   // v2 tự đổi duck → duckV2
    }
    default: {
      const hit = o.defense && o.defense !== 'none' ? o.defense : (TECH_REGION[k] || techClipRegion(k) || 'chest');
      const wMe = MOVES[k] && MOVES[k].weapon; void wMe;
      return [{ by: me, do: k, hit, strength, react: hit === (TECH_REGION[k] || techClipRegion(k)) || !DEFENSE.has(hit) ? (o.react || 'airKnockback') : undefined, recover: true, ...extra }];
    }
  }
}

function techActors(gap, mirror, wall, wA) {
  const dir = mirror ? -1 : 1;
  let ax = 540 - dir * gap / 2, bx = 540 + dir * gap / 2;
  if (wall) { ax = mirror ? W + 200 : -120; bx = ax + dir * gap; }                // đạp tường: A đứng gần mép sân
  return [{ id: 'blue', color: '#00d2ff', x: Math.round(ax), y: 1400, weapon: wA || 'none', boots: true },
          { id: 'red', color: '#ff3b3b', x: Math.round(bx), y: 1400, weapon: 'none' }];
}

function buildTechScript(o) {
  const gap = o.gap ?? techDefaultGap(o.tech), combo = TECH_COMBO[o.tech];
  const beats = techBeats({ approach: false, ...o, by: 'a' });             // xem trước: tôn trọng khoảng cách đã chọn
  return { title: techName(o.tech).toUpperCase(), subtitle: 'Trình duyệt kỹ thuật · v2', duration: 4.6 + (techKind(o.tech) === 'throw' ? 1.2 : 0) + (combo ? 0.8 : 0),
           scene: o.scene || 'bamboo', combat: 'v2', physics: o.profile || 'cinematic',
           actors: techActors(gap, o.mirror, combo && combo.wall, MOVES[o.tech] && MOVES[o.tech].weapon),
           events: [{ t: 0.4, actor: 'blue', action: 'exchange', with: 'red', beats }] };
}

/* chuỗi: items = [{ tech, by:'a'|'b', …tham số }] — a = Xanh, b = Đỏ */
function buildSeqScript(items, o = {}) {
  const beats = [];
  for (const it of items) {
    const bs = techBeats(it);
    if (beats.length && bs.length) bs[0] = { wait:0.15, ...bs[0], after:it.after ?? bs[0].after ??
        (techKind(it.tech)==='strike' && bs[0].by!==beats[beats.length-1].by?'free':'contact') };
    beats.push(...bs);
  }
  const first = items[0] || { tech: 'jab' };
  return { title: o.title || 'CHUỖI ĐÒN', subtitle: 'Trình duyệt kỹ thuật · v2', duration: Math.max(5, 2.2 * beats.length + 2), scene: o.scene || 'bamboo', combat: 'v2',
           physics: o.profile || 'cinematic', actors: techActors(o.gap ?? techDefaultGap(first.tech), o.mirror, false),
           events: [{ t: 0.4, actor: 'blue', action: 'exchange', with: 'red', beats }] };
}
