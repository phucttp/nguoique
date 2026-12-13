/* ================= combat/acceptance.js — Phase 9: BỘ NGHIỆM THU 2 SPEC =================
   28 bài (spec 1: 14 test bắt buộc · spec 2: 14 acceptance preview). Mỗi bài:
     build(profile) → kịch bản combat v2 (timeline phối hợp) — xem trước được: index.html#acc=S2-06&prof=anime
     check(w, profile) → [ok, mô tả] — kiểm vị trí / khoảng cách / tiếp xúc / trạng thái / quỹ đạo / kết quả va chạm
   Bộ test tự sinh ACC-<id>-R (realistic) và ACC-<id>-A (anime) cho mọi bài. */

const ACC_A = (x, extra = {}) => ({ id: 'blue', color: '#00d2ff', x, y: 1400, weapon: 'none', boots: true, ...extra });
const ACC_B = (x, extra = {}) => ({ id: 'red', color: '#ff3b3b', x, y: 1400, weapon: 'none', ...extra });
const accScript = (title, profile, ax, bx, beats, dur = 4.5) => ({ title, subtitle: 'Nghiệm thu · ' + profile, duration: dur, scene: 'bamboo', combat: 'v2', physics: profile,
  actors: [ACC_A(ax), ACC_B(bx)], events: [{ t: 0.4, actor: 'blue', action: 'exchange', with: 'red', beats }] });
const accOut = (w, id) => w.hitLog.filter(e => e.a === id && e.result !== 'ignored');
const accPhys = (w, id, ev) => (w.physLog || []).filter(e => e.id === id && (!ev || e.ev === ev));
const accLog = (w, st) => w.contactLog.filter(e => e.state === st);
const accDone = w => { const X = (w.exchanges || [])[0]; return !!X && X.i === X.beats.length; };
const accR = v => Math.round(v);
/* theo dõi chung trong lúc chạy (mỗi frame) — lưu vào w.acc */
function accTrack(w, acc) {
  const [A, B] = w.actors;
  for (const X of [A, B]) {
    const k = X.id;
    if (acc['px' + k] != null) acc.jump = Math.max(acc.jump || 0, Math.abs(X.x - acc['px' + k]), Math.abs((X.yOff || 0) - acc['py' + k]));
    acc['px' + k] = X.x; acc['py' + k] = X.yOff || 0;
    acc['h' + k] = Math.max(acc['h' + k] || 0, -(X.yOff || 0));
    acc['x0' + k] ??= X.x;
    if (acc['lx' + k] != null) acc['path' + k] = (acc['path' + k] || 0) + Math.abs(X.x - acc['lx' + k]); acc['lx' + k] = X.x;
    const s = combatStateOf(X, w); if (s !== acc['s' + k]) (acc['seq' + k] || (acc['seq' + k] = [])).push(s); acc['s' + k] = s;
  }
  if (A.J && B.J && !pairedWith(w, A, B)) { const d = getDistance(A, B, 'body').d; acc.pen = Math.max(acc.pen || 0, -d); }
  for (const e of w.hitLog) if (!e._ac) { e._ac = true; e.airA = -(A.yOff || 0); e.airB = -(B.yOff || 0); }
}
const accCommon = (w) => { const a = w.acc || {}; return { ok: accDone(w) && (a.jump || 0) < 60, msg: `nhịp xong=${accDone(w)} · giật ${accR(a.jump || 0)}px/frame` }; };

const ACCEPTANCE = [
  /* ===================== SPEC 1 — 14 test bắt buộc ===================== */
  { id: 'S1-01', spec: 1, name: 'A đấm B khi đứng trong tầm',
    build: p => accScript('ĐẤM TRONG TẦM', p, 400, 590, [{ by: 'a', do: 'cross', hit: 'face', strength: 'medium', approach: false, snap: false }], 2.2),
    check: w => { const o = accOut(w, 'blue'), A = w.byId.blue, B = w.byId.red; return [o.length === 1 && o[0].result === 'hit', `kết quả ${o.map(e => e.result + '/' + e.region).join(',')} · tầm ban đầu 190px`]; } },
  { id: 'S1-02', spec: 1, name: 'A đấm hụt khi B đứng ngoài tầm',
    build: p => accScript('ĐẤM HỤT', p, 400, 900, [{ by: 'a', do: 'cross', hit: 'face', strength: 'medium', approach: false, snap: false }], 2.2),
    check: w => { const o = accOut(w, 'blue'), B = w.byId.red; return [o.length === 1 && o[0].result === 'whiff' && !accPhys(w, 'red').length && (w.acc.seqred || []).every(s => s === 'IDLE'), `kết quả ${o.map(e => e.result).join(',')} · B trạng thái ${(w.acc.seqred || []).join('→')}`]; } },
  { id: 'S1-03', spec: 1, name: 'B né cú đấm đúng thời điểm',
    build: p => accScript('NÉ ĐÚNG LÚC', p, 400, 590, [{ by: 'a', do: 'hook', hit: 'duck', approach: false, snap: false }], 2.2),
    check: w => { const o = accOut(w, 'blue'); return [o.length === 1 && o[0].result === 'dodged' && (w.acc.seqred || []).includes('DODGING'), `kết quả ${o.map(e => e.result + (e.dodge ? '(' + e.dodge + ')' : '')).join(',')} · B ${(w.acc.seqred || []).join('→')}`]; } },
  { id: 'S1-04', spec: 1, name: 'B đỡ cú đấm',
    build: p => accScript('ĐỠ ĐÒN', p, 400, 590, [{ by: 'a', do: 'cross', hit: 'block', approach: false, snap: false }], 2.2),
    check: w => { const o = accOut(w, 'blue'); return [o.length === 1 && o[0].result === 'block' && /Arm/.test(o[0].part || ''), `kết quả ${o.map(e => e.result + '@' + e.part).join(',')}`]; } },
  { id: 'S1-05', spec: 1, name: 'A đá thấp, B nhảy tránh',
    build: p => accScript('ĐÁ THẤP – NHẢY NÉ', p, 400, 640, [{ by: 'a', do: 'lowKick', hit: 'jump' }], 2.6),
    check: w => { const o = accOut(w, 'blue'); return [o.length === 1 && o[0].result === 'dodged' && o[0].dodge === 'jump', `kết quả ${o.map(e => e.result + '(' + e.dodge + ')').join(',')} · B cao nhất ${accR(w.acc.hred || 0)}px`]; } },
  { id: 'S1-06', spec: 1, name: 'A bắt cổ tay B',
    build: p => accScript('BẮT CỔ TAY', p, 400, 560, [{ by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.2 }], 2.4),
    check: w => { const e = accLog(w, 'engaged')[0]; return [!!e && e.src === 'blue' && /foreArm/.test(e.tgtPart) && (w.acc.seqblue || []).includes('GRABBING') && (w.acc.seqred || []).includes('GRABBED'), `khoá ${e ? e.tgtPart : 'KHÔNG'} · A ${(w.acc.seqblue || []).join('→')} · B ${(w.acc.seqred || []).join('→')}`]; } },
  { id: 'S1-07', spec: 1, name: 'A kéo B về phía mình',
    build: p => accScript('KÉO', p, 400, 560, [{ by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.3 }, { by: 'a', do: 'pull', after: 0.25 }], 2.6),
    check: w => { const d = w.acc.x0red - w.byId.red.x; return [d >= 50, `B bị kéo ${accR(d)}px về phía A`]; } },
  { id: 'S1-08', spec: 1, name: 'A đẩy B ra xa',
    build: p => accScript('ĐẨY', p, 400, 560, [{ by: 'a', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', snap: false }], 2.4),
    check: w => { const d = w.byId.red.x - w.acc.x0red, o = accOut(w, 'blue'); return [o.some(e => e.result === 'hit') && d >= 100, `${o.map(e => e.result).join(',')} · B lùi ${accR(d)}px`]; } },
  { id: 'S1-09', spec: 1, name: 'A túm B và quật xuống đất (osoto gari — vật bằng chân)',
    build: p => accScript('TÚM – QUẬT', p, 400, 560, [{ by: 'a', do: 'osotoGari' }], 3.4),
    check: w => { const ld = accPhys(w, 'red', 'land')[0], held = (w.acc.hred || 0); return [!!ld && isDown(w.byId.red) && !isDown(w.byId.blue) && held < 80, `B đổ ${ld ? '@' + ld.t.toFixed(2) + ' ' + ld.face : 'KHÔNG'} · bị nhấc tối đa ${accR(held)}px (vật bằng chân, không nhấc bổng) · B ${w.byId.red.stance} · A ${w.byId.blue.stance} · log ${w.contactLog.map(e => e.kind + ':' + e.state + (e.gap ? '(' + e.gap + ')' : '') + '@' + e.t.toFixed(2)).join(' ')} · nhịp ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')}`]; } },
  { id: 'S1-10', spec: 1, name: 'A ném B bay theo quỹ đạo',
    build: p => accScript('NÉM BAY', p, 380, 550, [{ by: 'a', do: 'toss' }], 4.4),
    check: w => { const L = accPhys(w, 'red', 'launch')[0], d = w.acc.pathred || 0; return [!!L && d >= 200 && accPhys(w, 'red', 'land').length > 0, `phóng ${L ? L.S + 'px/s ' + L.angle + '°' : 'KHÔNG'} · quãng bay ${accR(d)}px · cao ${accR(w.acc.hred || 0)}px`]; } },
  { id: 'S1-11', spec: 1, name: 'A đá bay B',
    build: p => accScript('ĐÁ BAY', p, 250, 700, [{ by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback' }], 3.2),
    check: w => { const o = accOut(w, 'blue'), L = accPhys(w, 'red', 'launch')[0]; return [o.some(e => e.result === 'hit') && !!L && (w.acc.hblue || 0) > 40, `${o.map(e => e.result).join(',')} · A bay cao ${accR(w.acc.hblue || 0)}px · B văng ${L ? L.S + 'px/s' : 'KHÔNG'}`]; } },
  { id: 'S1-12', spec: 1, name: 'Hai nhân vật cùng tấn công và va chạm',
    build: p => accScript('CÙNG RA ĐÒN', p, 400, 600, [{ by: 'a', do: 'cross', hit: 'face', strength: 'medium', snap: false, approach: false }, { by: 'b', do: 'cross', hit: 'face', strength: 'medium', snap: false, approach: false, with: true }], 2.4),
    check: w => { const B = w.beatLog || [], all = [...accOut(w, 'blue'), ...accOut(w, 'red')]; return [B.length === 2 && B[0].t === B[1].t && all.some(e => e.result === 'hit' || e.result === 'clash') && w.attacks.length === 0, `cùng frame ${B.map(b => b.t.toFixed(2)).join('=')} · ${all.map(e => e.a + ':' + e.result).join(' ')}`]; } },
  { id: 'S1-13', spec: 1, name: 'B phản kháng và thoát khỏi cú nắm',
    build: p => accScript('THOÁT KHOÁ', p, 400, 560, [{ by: 'a', do: 'grab', part: 'wrist', hand: 'handF', duration: 2.2 }, { by: 'b', do: 'resist', after: 0.25 }, { by: 'b', do: 'breakFree', after: 0.5 }], 3.0),
    check: w => { const br = accLog(w, 'broken'); return [br.length === 1 && (w.acc.seqred || []).includes('GRABBED') && w.acc.sred !== 'GRABBED' && Math.abs(w.byId.red.x - w.byId.blue.x) > 200, `thoát ${br.length} · B ${(w.acc.seqred || []).join('→')} · cách ${accR(Math.abs(w.byId.red.x - w.byId.blue.x))}px`]; } },
  { id: 'S1-14', spec: 1, name: 'B bị đánh ngã, lăn và đứng dậy',
    build: p => accScript('NGÃ – LĂN – ĐỨNG', p, 400, 650, [{ by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'knockdown', recover: true }], 4.5),
    check: w => { const s = (w.acc.seqred || []).join('→'); return [/AIRBORNE.*(FALLING|GROUNDED).*RECOVERING.*IDLE/.test(s) && w.byId.red.stance === 'stand', `B: ${s}`]; } },

  /* ===================== SPEC 2 — 14 acceptance preview ===================== */
  { id: 'S2-01', spec: 2, name: 'Quăng qua hông (hip throw)',
    build: p => accScript('HIP THROW', p, 450, 610, [{ by: 'a', do: 'hipThrow' }], 3.0),
    check: w => { const A = w.byId.blue, B = w.byId.red; return [Math.sign(B.x - A.x) === -1 && isDown(B) && !!w.hitLog.find(e => e.result === 'slam'), `B rơi ${Math.sign(B.x - A.x) < 0 ? 'bên kia' : 'bên cũ'} · ${B.stance} · cao ${accR(w.acc.hred || 0)}px`]; } },
  { id: 'S2-02', spec: 2, name: 'Suplex',
    build: p => accScript('SUPLEX', p, 450, 600, [{ by: 'a', do: 'suplex' }], 3.0),
    check: w => { const A = w.byId.blue, B = w.byId.red; return [Math.sign(B.x - A.x) === -1 && isDown(B) && (w.acc.hred || 0) > 150, `B qua đầu A cao ${accR(w.acc.hred || 0)}px, rơi ${Math.sign(B.x - A.x) < 0 ? 'SAU LƯNG' : 'trước mặt'} · ${B.stance}`]; } },
  { id: 'S2-03', spec: 2, name: 'Quăng qua đầu (overhead throw)',
    build: p => accScript('OVERHEAD THROW', p, 600, 750, [{ by: 'a', do: 'overheadThrow' }], 6.0),   // anime: bay cao, đập tường, nảy 2 lần
    check: w => { const L = accPhys(w, 'red', 'launch')[0], A = w.byId.blue, B = w.byId.red; return [!!L && L.vx < 0 && B.x < A.x && accPhys(w, 'red', 'land').length > 0, `ném ngược vx ${L ? L.vx : '-'} · B ${accR(B.x - A.x)}px so với A · ${accPhys(w, 'red').map(e => e.ev + '@' + e.t.toFixed(2)).join(' ')}`]; } },
  { id: 'S2-04', spec: 2, name: 'Đá bay ngang (flying side kick)',
    build: p => accScript('FLYING SIDE KICK', p, 250, 700, [{ by: 'a', do: 'flyingKick', hit: 'body', strength: 'heavy', react: 'airKnockback' }], 3.2),
    check: w => { const o = accOut(w, 'blue'); return [o.some(e => e.result === 'hit' && e.airA > 30), `${o.map(e => e.result + ' (A cao ' + accR(e.airA) + 'px)').join(',')}`]; } },
  { id: 'S2-05', spec: 2, name: 'Tornado kick',
    build: p => accScript('TORNADO KICK', p, 250, 650, [{ by: 'a', do: 'tornadoKick', hit: 'face', strength: 'heavy', react: 'airKnockback' }], 3.2),
    check: w => { const o = accOut(w, 'blue'); return [o.some(e => e.result === 'hit' && e.airA > 60), `${o.map(e => e.result + '/' + e.region + ' (A cao ' + accR(e.airA) + 'px)').join(',')}`]; } },
  { id: 'S2-06', spec: 2, name: '540 kick',
    build: p => accScript('540 KICK', p, 250, 650, [{ by: 'a', do: 'kick540', hit: 'face', strength: 'heavy', react: 'airKnockback' }], 3.4),
    check: w => { const o = accOut(w, 'blue'); return [o.some(e => e.result === 'hit' && e.airA > 60) && Math.sign(w.byId.blue.fx) === Math.sign(w.byId.red.x - w.byId.blue.x), `${o.map(e => e.result + '/' + e.region + ' (A cao ' + accR(e.airA) + 'px)').join(',')} · cuối nhìn về B`]; } },
  { id: 'S2-07', spec: 2, name: 'Đấm qua lại giữa không trung',
    build: p => accScript('ĐẤM TRÊN KHÔNG', p, 380, 640, [{ by: 'a', do: 'airJump', chase: true, gap: 170, height: 200 }, { by: 'b', do: 'airJump', chase: true, gap: 170, height: 200, with: true },
                                                      { by: 'a', do: 'cross', hit: 'face', strength: 'medium', after: 'near', near: 260 }, { by: 'b', do: 'cross', hit: 'face', strength: 'medium', with: true }], 3.0),
    check: w => { const all = [...accOut(w, 'blue'), ...accOut(w, 'red')], air = all.filter(e => e.result !== 'whiff' && e.result !== 'dodged' && e.airA > 40 && e.airB > 40);
      return [air.length >= 1 && accPhys(w, 'blue', 'airJump').length && accPhys(w, 'red', 'airJump').length, `${all.map(e => e.a + ':' + e.result + ' (cao ' + accR(e.airA) + '/' + accR(e.airB) + ')').join(' · ')}`]; } },
  { id: 'S2-08', spec: 2, name: 'Nắm và quăng giữa không trung',
    build: p => accScript('QUĂNG TRÊN KHÔNG', p, 400, 580, [{ by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime' }, { by: 'a', do: 'airJump', chase: true, after: 0.02 }, { by: 'a', do: 'airThrow', after: 'near' }], 3.4),
    check: w => { const th = w.contactLog.find(e => e.part === 'airThrow'), dn = accPhys(w, 'red', 'launch').find(e => e.vy > 0); return [!!th && th.state === 'active' && !!dn, `quăng trên không ${th ? th.state : 'KHÔNG'} · B quật xuống vy ${dn ? dn.vy : '-'}`]; } },
  { id: 'S2-09', spec: 2, name: 'Đạp tường bật lại tấn công',
    build: p => ({ ...accScript('ĐẠP TƯỜNG', p, -60, 380, [{ by: 'a', do: 'wallJump' }, { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 260 }], 3.4) }),
    check: w => { const P = accPhys(w, 'blue').map(e => e.ev), o = accOut(w, 'blue'); return [P.includes('wallCling') && P.includes('wallKick') && o.some(e => e.result === 'hit' && e.airA > 40), `A: ${P.join('→')} · ${o.map(e => e.result + ' (A cao ' + accR(e.airA) + ')').join(',')}`]; } },
  { id: 'S2-10', spec: 2, name: 'Văng xa kiểu anime (so với thực tế)',
    build: p => accScript('VĂNG XA', p, 250, 500, [{ by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback' }], 4.0),
    check: (w, p) => { const L = accPhys(w, 'red', 'launch')[0], d = w.acc.pathred || 0, need = p === 'anime' ? 450 : 80;
      return [!!L && d >= need, `văng ${L ? L.S + 'px/s' : '-'} · quãng ${accR(d)}px (≥${need} ở ${p}) · cao ${accR(w.acc.hred || 0)}px`]; } },
  { id: 'S2-11', spec: 2, name: 'Nảy đất và đứng dậy',
    build: p => accScript('NẢY ĐẤT – ĐỨNG DẬY', p, 250, 500, [{ by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'knockdown', recover: true }], 5.0),
    check: (w, p) => { const b = accPhys(w, 'red', 'bounce').length, s = (w.acc.seqred || []).join('→');
      return [(p === 'anime' ? b >= 1 : true) && accPhys(w, 'red', 'land').length > 0 && /RECOVERING/.test(s) && w.byId.red.stance === 'stand', `nảy ${b} lần · B ${s}`]; } },
  { id: 'S2-12', spec: 2, name: 'Phản đòn đổi thế quăng',
    build: p => accScript('PHẢN ĐÒN QUĂNG', p, 450, 610, [{ by: 'a', do: 'hipThrow' }, { by: 'b', do: 'counterThrow', variant: 'shoulderThrow', after: 0.15 }], 3.4),
    check: w => { const c = accLog(w, 'countered').length; return [c === 1 && isDown(w.byId.blue) && !isDown(w.byId.red), `phản đòn ${c} · A ${w.byId.blue.stance} · B ${w.byId.red.stance}`]; } },
  { id: 'S2-13', spec: 2, name: 'Túm, nhấc bổng và đập',
    build: p => accScript('TÚM – NHẤC – ĐẬP', p, 400, 580, [{ by: 'a', do: 'grab', part: 'waist', hand: 'both', duration: 0.5 }, { by: 'a', do: 'liftSlam', after: 0.3 }], 3.4),
    check: w => { const sl = w.hitLog.find(e => e.result === 'slam'); return [!!sl && (w.acc.hred || 0) > 150 && isDown(w.byId.red), `nhấc ${accR(w.acc.hred || 0)}px · đập ${sl ? '@' + sl.t.toFixed(2) : 'KHÔNG'}`]; } },
  { id: 'S2-14', spec: 2, name: 'Combo đấm đá nhiều đòn',
    build: p => accScript('COMBO', p, 300, 560, [
      { by: 'a', do: 'jab', hit: 'block', strength: 'light' }, { by: 'a', do: 'cross', hit: 'block' }, { by: 'a', do: 'hook', hit: 'duck' },
      { by: 'a', do: 'spinBackfist', hit: 'face', strength: 'medium' }, { by: 'a', do: 'lowKick', hit: 'legs', strength: 'medium' }, { by: 'a', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback' }], 6.0),
    check: w => { const o = accOut(w, 'blue'); return [o.length === 6 && o.filter(e => e.result === 'hit').length >= 2, `${o.map(e => e.result).join(' → ')}`]; } },
];

/* sinh test cho mọi bài × 2 hồ sơ (thực tế / phóng đại) */
if (typeof COMBAT_TESTS !== 'undefined') {
  for (const C of ACCEPTANCE) for (const [suf, prof] of [['R', 'realistic'], ['A', 'anime']]) {
    COMBAT_TESTS.push({
      id: `ACC-${C.id}-${suf}`, name: `[spec ${C.spec}] ${C.name} — ${prof}`,
      script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
      end: () => {
        const w = new World(parseScript(JSON.stringify(C.build(prof)))); w.acc = {}; let g = 0;
        while (!w.done && g++ < 100000) { w.tick(); if (w.freeze > 0) continue; accTrack(w, w.acc); }
        const [k, m] = C.check(w, prof), cm = accCommon(w);
        return [k && cm.ok, `${m} · ${cm.msg}`];
      },
    });
  }
}
