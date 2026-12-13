/* ================= combat/tests.js — bộ test combat chạy TRÊN ENGINE =================
   Mỗi test = 1 kịch bản nhỏ (combat:'v2') + các mốc kiểm tra theo thời gian kịch bản + kiểm tra cuối.
   Chạy: index.html#test=all  (hoặc #test=P1, #test=P1-03) · headless: python tools/test/test_combat.py
   Mốc t = 0 được kiểm tra TRƯỚC frame đầu (tư thế ban đầu đã giải). */

const T_ACT = (id, x, color, extra = {}) => ({ id, x, y: 1400, color, weapon: 'none', ...extra });
const BLUE = '#00d2ff', RED = '#ff3b3b';
const near = (v, want, tol) => Math.abs(v - want) <= tol;
const r0 = v => Math.round(v);
const outcomes = (w, id) => w.hitLog.filter(e => e.a === id && e.result !== 'ignored');
const coreGap = (a, b, pa = CORE_PARTS, pb = CORE_PARTS) => { let m = Infinity; for (const c1 of getCapsules(a, pa)) for (const c2 of getCapsules(b, pb)) m = Math.min(m, capsuleDistance(c1, c2).d); return m; };
const tipPen = (a, b) => { let m = 0; for (const e of ['handF', 'handB', 'footF', 'footB']) for (const c of getCapsules(b, CORE_PARTS)) { const d = pointSegClosest(a.J[e], c.A, c.B).d - c.r - 14; m = Math.max(m, -d); } return m; };
const mx = (acc, k, v) => { acc[k] = Math.max(acc[k] ?? -Infinity, v); };
const mn = (acc, k, v) => { acc[k] = Math.min(acc[k] ?? Infinity, v); };
const cErr = (w, f) => { let m = 0, n = 0; for (const c of (w.activeContacts || [])) if (f(c) && !c.reaching) { m = Math.max(m, c.err || 0); n++; } return [m, n]; };
const jumpTrack = (w, acc) => { for (const X of w.actors) { const k = 'px' + X.id; if (acc[k] != null && !(w._cutFrame > (acc.lastF ?? -1))) { const dx = Math.abs(X.x - acc[k]), dy = Math.abs((X.yOff || 0) - acc['py' + X.id]); if (Math.max(dx, dy) > (acc.jump || 0)) acc.jwho = X.id + (dx > dy ? ' x' : ' y') + Math.round(Math.max(dx, dy)); mx(acc, 'jump', Math.max(dx, dy)); } acc[k] = X.x; acc['py' + X.id] = X.yOff || 0; } acc.lastF = w.frame; };
const logOf = (w, st) => w.contactLog.filter(e => e.state === st);
/* chạy 1 kịch bản phụ (combat v2) tới hết; each(w, acc) mỗi frame → w.acc */
function sim(script, each) {
  const w = new World(parseScript(JSON.stringify({ title: 'sim', combat: 'v2', ...script })));
  w.acc = {}; let g = 0;
  while (!w.done && g++ < 100000) { w.tick(); if (w.freeze > 0) continue; if (each) each(w, w.acc); }
  return w;
}
const fmt = o => o.length ? o.map(e => (e.strike ? `[${e.strike} tip ${JSON.stringify(e.tip)} đầu ${JSON.stringify(e.head)} chạm ${e.x},${e.y}] ` : '') + e.result + (e.region ? ' ' + e.region : '') + (e.part ? '/' + e.part : '') + (e.dodge ? ' (' + e.dodge + ')' : '')).join(', ') : 'không có';

/* kịch bản mẫu chỉ dùng cho test (không hiện trên giao diện) */
const TEST_SCRIPTS = {};
/* ---------------- CUỒNG CHIẾN (v2) — combat v2, timeline phối hợp (Phase 6) ----------------
   Cả trận là CHUỖI NHỊP: mỗi nhịp chạy khi điều kiện thật thoả (đòn trước chạm/hụt, đối thủ tiếp đất, đã đứng dậy…),
   ngoài tầm tự áp sát; va chạm hình học, đỡ/né thật, nắm/quăng có ràng buộc, văng theo vật lý (cinematic, cú kết anime). */
TEST_SCRIPTS['Cuồng chiến (v2)'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Không khoan nhượng · v2', duration: 25, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 330, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 760, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.0, actor: 'blue', action: 'cmu_guard_boxing2', loop: true, duration: 0.8 },
    { t: 0.0, actor: 'red', action: 'cmu_guard_boxing', loop: true, duration: 0.8 },
    { t: 0.8, actor: 'red', action: 'exchange', with: 'blue', beats: [
      // 1. THĂM DÒ
      { by: 'a', do: 'jab', hit: 'block', strength: 'light' },
      { by: 'a', do: 'cross', hit: 'parry' },
      { by: 'b', do: 'hook', hit: 'duck', after: 'free' },
      { by: 'b', do: 'lowKick', hit: 'legs', strength: 'medium' },
      // 2. ĐÁ
      { by: 'a', do: 'roundKick', hit: 'highBlock', strength: 'heavy', after: 'free', wait: 0.25 },
      { by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback' },
      { by: 'a', do: 'slowmo', duration: 0.25, scale: 0.35, with: true },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.35 },
      // 3. VẬT
      { by: 'b', do: 'grab', target: 'red', part: 'wrist', hand: 'handF', duration: 1.6, after: 'up', approach: true, hit: undefined },
      { by: 'b', do: 'pull', after: 0.3 },
      { by: 'b', do: 'grab', part: 'neck', hand: 'both', duration: 1.0, after: 0.35 },     // kéo về → ôm cổ → thúc gối
      { by: 'b', do: 'knee', hit: 'body', strength: 'medium', snap: false, after: 0.25 },
      { by: 'a', do: 'breakFree', after: 0.15 },
      { by: 'a', do: 'hipThrow', after: 'free', wait: 0.2 },
      { by: 'b', do: 'counterThrow', variant: 'haraiGoshi', after: 0.12 },      // phản đòn bằng quét hông (vật thực tế)
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.35, after: 0.5 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.9 },
      // 4. KHÔNG CHIẾN
      { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime', after: 'up', wait: 0.3 },
      { by: 'a', do: 'airJump', chase: true, after: 0.02 },
      { by: 'b', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near', maxWait: 1.2 },
      { by: 'b', do: 'slowmo', duration: 0.3, scale: 0.3, with: true },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.5 },
      // 5. TỐC ĐỘ CAO
      { by: 'b', do: 'cross', hit: 'face', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'a', do: 'cross', hit: 'miss', strength: 'medium', with: true },   // cùng ra đòn nhưng chậm nửa nhịp → trượt (Xanh trúng trước)
      { by: 'a', do: 'push', hit: 'chest', strength: 'heavy', react: 'chestKnockback', after: 'free' },
      { by: 'b', do: 'deashiBarai', after: 'free', wait: 0.3 },          // quét bàn chân (vật thực tế) thay cho nhấc ném
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.5 },
      // 6. KẾT LIỄU
      { by: 'a', do: 'hook', hit: 'block', strength: 'medium', after: 'up', wait: 0.3 },
      { by: 'b', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback', physics: 'anime', after: 'free' },
      { by: 'b', do: 'slowmo', duration: 0.4, scale: 0.3, with: true },
      { by: 'b', do: 'victory', after: 'land', wait: 0.8, maxWait: 5 },     // cú kết anime: đối thủ bay + đập tường > 2s
    ] },
  ],
};

/* ---------------- DEMO THƯ VIỆN (combat v2 — Phase 7) ----------------
   Đòn mới: đấm xoay, superman punch, đá bổ, đá xoay gót, tornado, 540, đỡ chéo tay, suplex, kéo tay quăng, xoay vòng quăng,
   nhảy đuổi + quăng trên không, đạp tường bật lại, nhào lộn. Cả demo là 1 chuỗi nhịp (tự áp sát, chờ tiếp đất). */
TEST_SCRIPTS['Demo thư viện (v2)'] = {
  title: 'THƯ VIỆN ĐÒN', subtitle: 'combat v2 · Phase 7', duration: 25, scene: 'bamboo', combat: 'v2', physics: 'cinematic',
  actors: [
    { id: 'blue', color: '#00d2ff', x: 330, y: 1400, weapon: 'none', boots: true },
    { id: 'red', color: '#ff3b3b', x: 760, y: 1400, weapon: 'none' },
  ],
  events: [
    { t: 0.3, actor: 'blue', action: 'exchange', with: 'red', beats: [
      { by: 'a', do: 'frontFlip' },                                   // lộn trước áp sát
      { by: 'a', do: 'spinBackfist', hit: 'crossBlock', strength: 'medium' },
      { by: 'a', do: 'supermanPunch', hit: 'face', strength: 'medium', after: 'free', wait: 0.3 },
      { by: 'b', do: 'axeKick', hit: 'face', strength: 'heavy', react: 'knockdown', recover: true, after: 'free', wait: 0.3 },
      { by: 'a', do: 'backLeap', after: 'up', wait: 0.2 },
      { by: 'a', do: 'tornadoKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'free', wait: 0.2 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.3 },
      { by: 'b', do: 'spinHeelKick', hit: 'crossBlock', strength: 'heavy', after: 'up', wait: 0.3 },
      { by: 'a', do: 'suplex', after: 'free', wait: 0.2 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'b', do: 'armDrag', after: 'up', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp', physics: 'anime', after: 'up', wait: 0.3 },
      { by: 'a', do: 'airJump', chase: true, after: 0.02 },
      { by: 'a', do: 'airThrow', after: 'near', physics: 'anime' },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'spinThrow', after: 'up', wait: 0.3 },
      { by: 'b', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'b', do: 'kick540', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'free', wait: 0.3 },
      { by: 'a', do: 'kipUp', after: 'land', wait: 0.4 },
      { by: 'a', do: 'wallJump', after: 'up', wait: 0.3 },
      { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 260 },
      { by: 'a', do: 'slowmo', duration: 0.3, scale: 0.35, with: true },
      { by: 'a', do: 'victory', after: 'land', wait: 0.6 },
    ] },
  ],
};


const COMBAT_TESTS = [
  /* ---------------- PHASE 1: không gian + tầm ---------------- */
  {
    id: 'P1-01', name: 'A đấm B khi đứng trong tầm → trúng',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'face', strength: 'light', snap: false }] },
    at: [{ t: 0.2, check: (w, A, B) => { const r = isWithinAttackRange(A, B, 'jab', 'face');
                                          return [r.ok, `trước đòn: trong tầm=${r.ok} (thiếu ${r0(r.gap)}px, chi ${r.limb}, tầm ${r.reach})`]; } }],
    end: w => { const h = w.hitLog.find(e => e.a === 'A');
                return [!!h && h.result === 'hit', `kết quả: ${h ? h.result + ' vào ' + (h.part || h.region) + ' (' + h.region + ')' : 'không có va chạm'}`]; },
  },
  {
    id: 'P1-02', name: 'A đấm hụt khi B đứng ngoài tầm → hụt, không phản ứng',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'face', strength: 'light', snap: false }] },
    at: [{ t: 0.2, check: (w, A, B) => { const r = isWithinAttackRange(A, B, 'jab', 'face');
                                          return [!r.ok && r.gap > 200, `trước đòn: trong tầm=${r.ok} (thiếu ${r0(r.gap)}px)`]; } },
         { t: 0.2, check: (w, A, B) => { const g = isWithinGrabRange(A, B, 'shoulder');
                                          return [!g.ok, `túm vai: ${g.ok ? 'tới' : 'không tới'} (thiếu ${r0(g.gap)}px)`]; } }],
    end: w => { const h = w.hitLog.find(e => e.a === 'A'), B = w.byId.B;
                const reacted = !!(B.motion && B.motion.def && /Hit|hit|Knock|Recoil/.test(B.motion.def.key));
                return [!!h && h.result === 'whiff' && !reacted, `kết quả: ${h ? h.result + (h.dist ? ' (chi cách đích ' + h.dist + 'px)' : '') : 'không có'} · B phản ứng=${reacted}`]; },
  },
  {
    id: 'P1-03', name: 'Khoảng cách gốc / thân / vị trí tương đối',
    script: { duration: 0.5, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)], events: [] },
    at: [{ t: 0, check: (w, A, B) => { const S = getSpatialSnapshot(A, B);
                                        const ok = near(S.root, 190, 1) && S.body.d > 0 && S.body.d < S.root && S.rel.inFront && S.rel.facingEachOther && S.rel.side === 1;
                                        return [ok, `gốc ${r0(S.root)}px · thân ${r0(S.body.d)}px (${S.body.a}↔${S.body.b}) · trước mặt=${S.rel.inFront} · đối mặt=${S.rel.facingEachOther}`]; } }],
  },
  {
    id: 'P1-04', name: '2 người đứng chồng → khoảng cách thân ÂM (phát hiện xuyên)',
    script: { duration: 0.3, actors: [T_ACT('A', 500, BLUE), T_ACT('B', 515, RED)], events: [] },
    at: [{ t: 0, check: (w, A, B) => { const d = getDistance(A, B, 'body');
                                        return [d.d < 0, `thân ${r0(d.d)}px (${d.a}↔${d.b})`]; } }],
  },
  {
    id: 'P1-05', name: 'Tầm với tay/chân + nhận chi tấn công của đòn',
    script: { duration: 0.3, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 700, RED)], events: [] },
    at: [{ t: 0, check: (w, A) => {
      const arm = getReachDistance(A, 'handF').reach, leg = getReachDistance(A, 'footF').reach;
      const L = k => (getAttackSpec(k) || {}).limb;
      const ok = arm === 180 && leg === 256 && L('jab') === 'handF' && /^foot/.test(L('sideKick')) && /^foot/.test(L('roundKick')) &&
                 /^hand/.test(L('uppercut')) && L('knee') === 'kneeF' && /^foot/.test(L('cmu_kick_front_1'));
      return [ok, `tay ${arm} chân ${leg} · jab=${L('jab')} cross=${L('cross')} hook=${L('hook')} uppercut=${L('uppercut')} sideKick=${L('sideKick')} roundKick=${L('roundKick')} knee=${L('knee')} cmu_kick_front_1=${L('cmu_kick_front_1')}`];
    } }],
  },
  {
    id: 'P1-06', name: 'Độ cao + chân trụ khi nhảy',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 800, RED)], events: [{ t: 0.2, actor: 'A', action: 'jump', duration: 0.7 }] },
    at: [{ t: 0.1, check: (w, A) => { const h = getAirHeight(A), s = getSupportFoot(A); return [!h.airborne && s === 'both', `đứng: bay=${h.airborne} chân trụ=${s}`]; } },
         { t: 0.55, check: (w, A) => { const h = getAirHeight(A), s = getSupportFoot(A); return [h.airborne && h.root > 80 && s === null, `giữa nhảy: cao ${r0(h.root)}px chân trụ=${s}`]; } }],
  },
  {
    id: 'P1-07', name: 'Túm trong tầm (vai, cổ tay)',
    script: { duration: 0.3, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)], events: [] },
    at: [{ t: 0, check: (w, A, B) => { const s = isWithinGrabRange(A, B, 'shoulder'), wr = isWithinGrabRange(A, B, 'wrist');
                                        return [s.ok && wr.ok, `vai: ${s.ok} (${s.hand}, dư ${r0(-s.gap)}px) · cổ tay: ${wr.ok}`]; } }],
  },
  {
    id: 'P1-08', name: 'Hướng mặt + vận tốc khi chạy tới',
    script: { duration: 1.0, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [{ t: 0.1, actor: 'A', action: 'run', target: 'B', gap: 200 }] },
    at: [{ t: 0.35, check: (w, A) => { const f = getFacingDirection(A); return [f.facing === 1 && f.moving === 1 && f.vx > 150, `mặt ${f.facing} · di chuyển ${f.moving} · vx ${r0(f.vx)}px/s`]; } }],
    end: w => { const d = getDistance(w.byId.A, w.byId.B); return [near(d, 200, 25), `tiếp cận xong: cách ${r0(d)}px (muốn 200)`]; },
  },

  /* ---------------- PHASE 2: va chạm hình học + đỡ / né ---------------- */
  {
    id: 'P2-01', name: 'B né (slip) cú đấm ĐÚNG lúc → hụt',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'slip', snap: false }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'dodged', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-02', name: 'B cúi (duck) né cú móc → hụt',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'hook', target: 'B', hit: 'duck', snap: false }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'dodged', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-03', name: 'B né TRỄ (bắt đầu slip đúng lúc đòn tới) → vẫn trúng',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'face', strength: 'light', snap: false },
                       { t: 0.37, actor: 'B', action: 'slip' }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-04', name: 'B đỡ cú đấm thẳng → đỡ (tay chạm tay), không phản ứng trúng đòn',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'cross', target: 'B', hit: 'block', strength: 'medium', snap: false }] },
    end: w => { const o = outcomes(w, 'A'), B = w.byId.B;
                const reacted = !!(B.motion && B.motion.def && REACT_KEYS.test(B.motion.def.key));
                return [o.length === 1 && o[0].result === 'block' && /Arm/.test(o[0].part || ''), `kết quả: ${fmt(o)} · B phản ứng trúng=${reacted}`]; },
  },
  {
    id: 'P2-05', name: 'B đỡ quá SỚM (hạ tay trước khi đòn tới) → trúng',
    script: { duration: 1.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.05, actor: 'B', action: 'block', duration: 0.2 },
                       { t: 0.5, actor: 'A', action: 'cross', target: 'B', hit: 'face', strength: 'medium', snap: false }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-06', name: 'B gạt (parry) → người đánh mất thăng bằng',
    script: { duration: 1.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'parry', snap: false }] },
    at: [{ t: 0.75, check: (w, A) => { const k = A.motion && A.motion.def ? A.motion.def.key : '-'; return [k === 'sideStagger', `A sau khi bị gạt: ${k}`]; } }],
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'parry', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-07', name: 'A đá thấp, B nhảy tránh → hụt',
    script: { duration: 1.8, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 640, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'lowKick', target: 'B', hit: 'jump' }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'dodged' && o[0].dodge === 'jump', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-08', name: 'A đá thấp, B đứng yên → trúng CHÂN (vùng lấy theo chỗ chạm)',
    script: { duration: 1.8, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 640, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'lowKick', target: 'B', hit: 'legs', strength: 'medium' }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit' && o[0].region === 'legs', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-09', name: 'Đá thẳng (dữ liệu CMU) vào ngực → trúng thân, điểm nổ đúng chỗ chạm',
    script: { duration: 2.0, actors: [T_ACT('A', 380, BLUE), T_ACT('B', 650, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy' }] },
    end: w => { const o = outcomes(w, 'A'), h = o[0], B = w.byId.B;
                const onBody = h && h.x != null && Math.abs(h.x - h.bx) < 120;   // điểm nổ nằm trên thân B (vị trí B LÚC TRÚNG)
                return [o.length === 1 && h.result === 'hit' && /chest|body|face/.test(h.region) && onBody, `kết quả: ${fmt(o)} · điểm nổ x=${h && h.x}, B lúc trúng x=${h && h.bx}`]; },
  },
  {
    id: 'P2-10', name: '2 người CÙNG ra đòn → mỗi đòn có kết quả rõ (trúng / đụng đòn), không treo',
    script: { duration: 1.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 600, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'cross', target: 'B', hit: 'face', strength: 'medium', snap: false },
                       { t: 0.3, actor: 'B', action: 'cross', target: 'A', hit: 'face', strength: 'medium', snap: false }] },
    end: w => { const oa = outcomes(w, 'A'), ob = outcomes(w, 'B'), all = [...oa, ...ob];
                const clash = all.some(e => e.result === 'clash'), hits = all.filter(e => e.result === 'hit').length;
                return [(clash || hits === 2) && w.attacks.length === 0, `A: ${fmt(oa)} · B: ${fmt(ob)} · đòn treo: ${w.attacks.length}`]; },
  },
  {
    id: 'P2-11', name: 'Kiểm chứng ngược: cú móc vào người đứng yên → trúng',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'hook', target: 'B', hit: 'face', strength: 'medium', snap: false }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit', `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P2-12', name: 'Kiểm chứng ngược: cúi TRỄ (cúi lúc nắm đấm đã tới) → vẫn trúng',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'hook', target: 'B', hit: 'face', strength: 'medium', snap: false },
                       { t: 0.44, actor: 'B', action: 'duckV2' }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit', `kết quả: ${fmt(o)}`]; },
  },

  /* ---------------- PHASE 3: tiếp xúc + chống xuyên ---------------- */
  {
    id: 'P3-01', name: 'Đấm trúng: nắm đấm DỪNG ở bề mặt, không xuyên đầu/thân',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'cross', target: 'B', hit: 'face', strength: 'medium', snap: false }] },
    each: (w, A, B, acc) => mx(acc, 'pen', tipPen(A, B)),
    end: (w, acc) => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit' && acc.pen <= 3, `kết quả: ${fmt(o)} · chi xuyên sâu nhất ${r0(acc.pen)}px (≤3)`]; },
  },
  {
    id: 'P3-02', name: 'A cố chạy xuyên qua B → thân không lồng nhau',
    script: { duration: 1.4, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 650, RED)],
              events: [{ t: 0.1, actor: 'A', action: 'run', target: 'B', gap: 10 }] },
    each: (w, A, B, acc) => { if (w.t > 0.05) mn(acc, 'gap', coreGap(A, B)); },
    end: (w, acc) => [acc.gap >= -4, `khoảng cách thân nhỏ nhất ${r0(acc.gap)}px (≥ -4) · gốc cuối ${r0(Math.abs(w.byId.B.x - w.byId.A.x))}px`],
  },
  {
    id: 'P3-03', name: 'Người đứng không giẫm lên người đang nằm',
    script: { duration: 2.4, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 620, RED)],
              events: [{ t: 0.1, actor: 'B', action: 'fallForward' }, { t: 1.0, actor: 'A', action: 'run', target: 'B', gap: 0 }] },
    each: (w, A, B, acc) => { if (w.t > 1.0) mn(acc, 'gap', coreGap(A, B, ['head', 'torso', 'thighF', 'thighB', 'shinF', 'shinB'], CORE_PARTS)); acc.st = B.stance; },
    end: (w, acc) => [acc.gap >= -6, `B: ${acc.st} · chân/thân A cách thân B nhỏ nhất ${r0(acc.gap)}px (≥ -6)`],
  },
  {
    id: 'P3-04', name: 'A nắm cổ tay B, B lùi ra → tay A bám đúng điểm, A bị kéo theo',
    script: { duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hold', target: 'B', part: 'wrist', hand: 'handF', duration: 1.1 },
                       { t: 0.5, actor: 'B', action: 'backstep' }] },
    each: (w, A, B, acc) => { const c = (w.activeContacts || []).find(c => c.kind === 'hold' && !c.reaching); if (c) { mx(acc, 'err', c.err); acc.n = (acc.n || 0) + 1; } if (w.t < 0.25) acc.ax0 = A.x; acc.ax1 = A.x; },
    end: (w, acc) => [acc.n > 50 && acc.err <= 2 && acc.ax1 - acc.ax0 > 20, `giữ ${acc.n} frame · sai số điểm nắm lớn nhất ${(acc.err ?? NaN).toFixed(1)}px (≤2) · A bị kéo ${r0(acc.ax1 - acc.ax0)}px`],
  },
  {
    id: 'P3-05', name: 'Nắm khi ngoài tầm → thất bại (không bay tay ra nắm)',
    script: { duration: 0.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 750, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hold', target: 'B', part: 'shoulder', hand: 'handF', duration: 0.3 }] },
    end: w => { const e = w.contactLog[0]; return [!!e && e.state === 'failed' && !w.contacts.length, `contactLog: ${e ? e.state + ' thiếu ' + e.gap + 'px' : 'trống'}`]; },
  },
  {
    id: 'P3-06', name: 'Quăng qua vai: 2 tay người quăng bám chân người bị quăng (sai số ≤2px)',
    script: { duration: 2.0, actors: [T_ACT('A', 420, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'throwDown' }, { t: 0.22, actor: 'B', action: 'thrown', follow: 'A', duration: 0.75 }] },
    each: (w, A, B, acc) => { for (const c of (w.activeContacts || [])) if (c.kind === 'grab' && c.src === A) { mx(acc, 'err', c.err); acc.n = (acc.n || 0) + 1; }
                              if (acc.px != null) { const j = Math.max(Math.abs(A.x - acc.px), Math.abs(B.x - acc.pbx)); if (j > 30) (acc.ev || (acc.ev = [])).push(`${w.t.toFixed(2)} A ${r0(acc.px)}→${r0(A.x)} B ${r0(acc.pbx)}→${r0(B.x)} y${r0(B.yOff)} ${B.motion && B.motion.def ? B.motion.def.key : '-'} grab=${!!(A.grabTarget && w.t < A.grabUntil)}`); mx(acc, 'jump', j); }
                              acc.px = A.x; acc.pbx = B.x; },
    end: (w, acc) => [acc.n > 20 && acc.err <= 2 && acc.jump < 60, `${acc.n} lượt bám · sai số lớn nhất ${(acc.err ?? NaN).toFixed(1)}px · giật lớn nhất ${r0(acc.jump)}px/frame (<60) ${(acc.ev || []).join(' | ')}`],
  },
  {
    id: 'P3-07', name: 'Giậm người: bàn chân đặt đúng ngực đối thủ suốt lúc giậm',
    script: { duration: 2.0, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'stepVault', partner: 'B', variant: 'flip' }] },
    each: (w, A, B, acc) => { for (const c of (w.activeContacts || [])) if (c.kind === 'plant') { mx(acc, 'err', c.err); acc.n = (acc.n || 0) + 1; } },
    end: (w, acc) => [acc.n > 5 && acc.err <= 3, `${acc.n} frame giậm · sai số lớn nhất ${(acc.err ?? NaN).toFixed(1)}px (≤3)`],
  },
  {
    id: 'P3-08', name: 'Chân trụ không trượt khi xoay người ra đòn (đá vòng + móc + thẳng)',
    script: { duration: 2.2, realKicks: false, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hook' }, { t: 0.6, actor: 'A', action: 'cross' }, { t: 1.0, actor: 'A', action: 'roundKick' }] },
    each: (w, A, B, acc) => { const P = acc.prev || {};
      for (const k of ['footF', 'footB']) { const pl = A.J[k].y >= A.ground - 5 && A.yOff > -6;
        if (pl && P[k] != null) { const d = Math.abs(A.J[k].x - P[k]); if (d > 4) (acc.ev || (acc.ev = [])).push(`${w.t.toFixed(2)} ${k} ${d.toFixed(0)}px ${A.motion ? (A.motion.def ? A.motion.def.key : A.motion.type) : '-'}/${A.upper ? (A.upper.def ? A.upper.def.key : A.upper.type) : '-'} pin=${A._fl && A._fl[k].pin != null}`); mx(acc, 'slip', d); }
        P[k] = pl ? A.J[k].x : null; }
      acc.prev = P; },
    end: (w, acc) => [acc.slip <= 4, `chân đang chạm đất trượt lớn nhất ${(acc.slip ?? 0).toFixed(1)}px/frame (≤4) ${(acc.ev || []).slice(0, 12).join(' | ')}`],
  },

  /* ---------------- PHASE 4: nắm, giằng co, quăng ---------------- */
  {
    id: 'P4-01', name: 'A bắt cổ tay B → khoá đúng điểm, A GRABBING / B GRABBED',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'wrist', hand: 'handF', duration: 0.8 }] },
    each: (w, A, B, acc) => { const [e, n] = cErr(w, c => c.kind === 'grab'); if (n) mx(acc, 'err', e); },
    at: [{ t: 0.6, check: (w, A, B) => { const sa = combatStateOf(A, w), sb = combatStateOf(B, w), eng = logOf(w, 'engaged').length;
                                          return [eng > 0 && sa === 'GRABBING' && sb === 'GRABBED', `khoá ${eng} tay · A ${sa} · B ${sb}`]; } }],
    end: (w, acc) => [acc.err <= 2 && logOf(w, 'released').length === 1, `sai số điểm nắm lớn nhất ${(acc.err ?? NaN).toFixed(1)}px · nhả đúng giờ: ${logOf(w, 'released').length}`],
  },
  {
    id: 'P4-02', name: 'A nắm cổ tay rồi KÉO → B bị kéo về phía A, loạng choạng, không giật',
    script: { duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'wrist', hand: 'handF', duration: 1.1 },
                       { t: 0.5, actor: 'A', action: 'pull', target: 'B' }] },
    each: (w, A, B, acc) => { const [e, n] = cErr(w, c => c.kind === 'grab'); if (n) { mx(acc, 'err', e); } jumpTrack(w, acc);
                              if (B.motion && B.motion.def && B.motion.def.key === 'stumbleForward') acc.st = true; if (w.t < 0.45) acc.bx0 = B.x; acc.bx1 = B.x; },
    end: (w, acc) => [acc.bx0 - acc.bx1 >= 60 && acc.err <= 3 && acc.jump < 60 && acc.st, `B bị kéo ${r0(acc.bx0 - acc.bx1)}px (≥60) · loạng choạng=${!!acc.st} · sai số ${(acc.err ?? NaN).toFixed(1)}px · giật ${r0(acc.jump)}px/frame`],
  },
  {
    id: 'P4-03', name: 'A ĐẨY B → B văng ra xa (≥100px), trúng ngực',
    script: { duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'push', target: 'B', hit: 'chest', strength: 'heavy', react: 'chestKnockback' }] },
    each: (w, A, B, acc) => { if (w.t < 0.15) acc.bx0 = B.x; acc.bx1 = B.x; },
    end: (w, acc) => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'hit' && acc.bx1 - acc.bx0 >= 100, `kết quả: ${fmt(o)} · B lùi ${r0(acc.bx1 - acc.bx0)}px`]; },
  },
  {
    id: 'P4-04', name: 'A túm eo, NHẤC BỔNG rồi ĐẬP B xuống đất',
    script: { duration: 2.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'waist', hand: 'both', duration: 0.5 },
                       { t: 0.55, actor: 'A', action: 'liftSlam', target: 'B' }] },
    each: (w, A, B, acc) => { mx(acc, 'h', -(B.yOff || 0)); const [e, n] = cErr(w, c => c.throwGrip && c.src === A); if (n) { mx(acc, 'err', e); acc.n = (acc.n || 0) + 1; } jumpTrack(w, acc); },
    end: (w, acc) => { const sl = w.hitLog.find(e => e.result === 'slam'), B = w.byId.B;
      return [acc.h >= 150 && !!sl && isDown(B) && acc.err <= 4 && acc.jump < 60, `nhấc cao ${r0(acc.h)}px · đập đất ${sl ? '@' + sl.t.toFixed(2) + 's' : 'KHÔNG'} · B ${B.stance} · tay bám ${acc.n} frame sai số ${(acc.err ?? NaN).toFixed(1)}px · giật ${r0(acc.jump)}px/frame`]; },
  },
  {
    id: 'P4-05', name: 'Quăng qua hông: B bay qua người A, rơi phía bên kia, nằm',
    script: { duration: 2.2, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 610, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hipThrow', target: 'B' }] },
    each: (w, A, B, acc) => { mx(acc, 'h', -(B.yOff || 0)); const [e, n] = cErr(w, c => c.throwGrip && c.src === A); if (n) mx(acc, 'err', e); jumpTrack(w, acc); },
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B, side = Math.sign(B.x - A.x);
      return [side === -1 && isDown(B) && acc.err <= 4 && acc.jump < 60 && acc.h >= 80, `B rơi bên ${side < 0 ? 'KIA' : 'cũ'} cách ${r0(Math.abs(B.x - A.x))}px · cao nhất ${r0(acc.h)}px · B ${B.stance} · sai số tay ${(acc.err ?? NaN).toFixed(1)}px · giật ${r0(acc.jump)}px/frame`]; },
  },
  {
    id: 'P4-06', name: 'Quăng qua vai: cung cao hơn quăng qua hông, rơi bên kia',
    script: { duration: 2.2, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 610, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'shoulderThrow', target: 'B' }] },
    each: (w, A, B, acc) => { mx(acc, 'h', -(B.yOff || 0)); const [e, n] = cErr(w, c => c.throwGrip && c.src === A); if (n) mx(acc, 'err', e); jumpTrack(w, acc); },
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B;
      return [Math.sign(B.x - A.x) === -1 && isDown(B) && acc.h >= 150 && acc.err <= 4 && acc.jump < 60, `cao nhất ${r0(acc.h)}px (≥150) · B bên ${Math.sign(B.x - A.x) < 0 ? 'kia' : 'cũ'} · sai số tay ${(acc.err ?? NaN).toFixed(1)}px · giật ${r0(acc.jump)}px/frame`]; },
  },
  {
    id: 'P4-07', name: 'B bị nắm cổ tay → GIẬT THOÁT, lùi ra, A mất đà',
    script: { duration: 1.8, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'wrist', hand: 'handF', duration: 2.0 },
                       { t: 0.7, actor: 'B', action: 'breakFree' }] },
    each: (w, A, B, acc) => { if (w.t < 0.68) acc.g0 = Math.abs(B.x - A.x); if (w.t > 1.0) acc.sb = combatStateOf(B, w); if (A.motion && A.motion.def && A.motion.def.key === 'sideStagger') acc.stag = true; acc.g1 = Math.abs(B.x - A.x); },
    end: (w, acc) => [logOf(w, 'broken').length === 1 && acc.sb !== 'GRABBED' && acc.g1 - acc.g0 >= 40 && acc.stag, `thoát: ${logOf(w, 'broken').length} · B sau đó ${acc.sb} · giãn ${r0(acc.g1 - acc.g0)}px · A mất đà=${!!acc.stag}`],
  },
  {
    id: 'P4-08', name: 'Nắm quá lâu → tự tuột (không khoá vô hạn)',
    script: { duration: 4.0, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'shoulder', hand: 'handF', duration: 10 }] },
    end: w => { const e = logOf(w, 'timeout')[0]; return [!!e && e.t <= 3.3, `tuột lúc ${e ? e.t.toFixed(2) + 's' : 'KHÔNG'} (≤3.3s)`]; },
  },
  {
    id: 'P4-09', name: 'A đấm → B BẮT cổ tay đang duỗi (phản nắm)',
    script: { duration: 1.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'jab', target: 'B', hit: 'miss', snap: false },
                       { t: 0.36, actor: 'B', action: 'grab', target: 'A', part: 'wrist', hand: 'handF', duration: 0.6 }] },
    at: [{ t: 0.6, check: (w, A, B) => { const eng = logOf(w, 'engaged').find(e => e.src === 'B'); return [!!eng && combatStateOf(A, w) === 'GRABBED', `B khoá cổ tay A: ${eng ? eng.tgtPart + ' @' + eng.t.toFixed(2) : 'KHÔNG'} · A ${combatStateOf(A, w)}`]; } }],
  },
  {
    id: 'P4-10', name: 'Ôm cổ (2 tay) rồi THÚC GỐI → trúng, tay vẫn bám',
    script: { duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'grab', target: 'B', part: 'neck', hand: 'both', duration: 1.0 },
                       { t: 0.55, actor: 'A', action: 'knee', target: 'B', hit: 'body', strength: 'medium', snap: false }] },
    each: (w, A, B, acc) => { const [e, n] = cErr(w, c => c.kind === 'grab' && c.src === A); if (n) { mx(acc, 'err', e); acc.n = (acc.n || 0) + 1; } },
    end: (w, acc) => { const o = outcomes(w, 'A'); return [o.some(e => e.result === 'hit') && acc.err <= 3 && acc.n > 40, `gối: ${fmt(o)} · tay bám ${acc.n} frame sai số ${(acc.err ?? NaN).toFixed(1)}px`]; },
  },
  {
    id: 'P4-11', name: 'A vào thế quăng qua hông → B PHẢN ĐÒN đổi thế, A bị quăng',
    script: { duration: 2.6, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 610, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hipThrow', target: 'B' },
                       { t: 0.42, actor: 'B', action: 'counterThrow', target: 'A', variant: 'hipThrow' }] },
    each: (w, A, B, acc) => jumpTrack(w, acc),
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B, c = logOf(w, 'countered').length;
      return [c === 1 && isDown(A) && !isDown(B) && acc.jump < 60, `phản đòn: ${c} · A ${A.stance} · B ${B.stance} · giật ${r0(acc.jump)}px/frame`]; },
  },
  {
    id: 'P4-12', name: 'Quăng khi đứng quá xa → thất bại, không ai bay',
    script: { duration: 1.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 800, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'shoulderThrow', target: 'B' }] },
    each: (w, A, B, acc) => mx(acc, 'h', -(B.yOff || 0)),
    end: (w, acc) => { const f = w.contactLog.find(e => e.kind === 'throw'); return [!!f && f.state === 'failed' && acc.h < 5, `throw: ${f ? f.state + ' (cách ' + f.gap + 'px)' : 'không log'} · B cao nhất ${r0(acc.h)}px`]; },
  },

  /* ---------------- PHASE 5: vật lý văng + phản ứng ---------------- */
  {
    id: 'P5-01', name: 'A đá ngang B → B bay theo PARABOL (gia tốc = trọng lực), tiếp đất, nằm',
    script: { duration: 2.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 650, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'sideKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] },
    each: (w, A, B, acc) => { if (B.phys && B.phys.air) { const y = B.yOff; if (acc.y1 != null && acc.y0 != null && !acc.bounced) (acc.ac || (acc.ac = [])).push((y - 2 * acc.y1 + acc.y0) / (DT * DT)); acc.y0 = acc.y1; acc.y1 = y; mx(acc, 'h', -y); } else { acc.y0 = acc.y1 = null; }
                              if ((w.physLog || []).some(e => e.ev === 'bounce' || e.ev === 'land')) acc.bounced = true; },
    end: (w, acc) => { const L = (w.physLog || []).find(e => e.ev === 'launch'), ac = (acc.ac || []).slice(2, -2), g = PHYS.cinematic.g;
      const ok = ac.length > 10 && ac.every(v => Math.abs(v - g) < g * 0.05);
      return [!!L && ok && acc.h > 40 && isDown(w.byId.B), `phóng ${L ? 'vx ' + L.vx + ' vy ' + L.vy + ' góc ' + L.angle + '°' : 'KHÔNG'} · cao ${r0(acc.h)}px · gia tốc đo ${ac.length ? r0(Math.min(...ac)) + '…' + r0(Math.max(...ac)) : '-'} (g=${g}) · B ${w.byId.B.stance}`]; },
  },
  {
    id: 'P5-02', name: 'Hướng lực: bị đánh từ PHẢI → bay sang TRÁI',
    script: { duration: 2.4, actors: [T_ACT('A', 700, BLUE), T_ACT('B', 440, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] },
    each: (w, A, B, acc) => { if (w.t < 0.25) acc.x0 = B.x; acc.x1 = B.x; },
    end: (w, acc) => { const L = (w.physLog || []).find(e => e.ev === 'launch'); return [!!L && L.vx < 0 && acc.x1 < acc.x0 - 150, `vx ${L ? L.vx : '-'} · B dời ${r0(acc.x1 - acc.x0)}px`]; },
  },
  {
    id: 'P5-03', name: 'Góc hất theo quỹ đạo đòn: móc ngược (nắm đấm đi lên) dốc hơn móc ngang (đi ngang)',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const up = sim({ duration: 2.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)], events: [{ t: 0.3, actor: 'A', action: 'uppercutPunch', target: 'B', hit: 'face', strength: 'heavy', react: 'airKnockback' }] });
      const kk = sim({ duration: 2.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)], events: [{ t: 0.3, actor: 'A', action: 'hook', target: 'B', hit: 'face', strength: 'heavy', react: 'airKnockback' }] });
      const a1 = ((up.physLog || []).find(e => e.ev === 'launch') || {}).angle, a2 = ((kk.physLog || []).find(e => e.ev === 'launch') || {}).angle;
      return [a1 != null && a2 != null && a1 > a2 + 15, `móc ngược ${a1}° · móc ngang ${a2}° · trúng: ${fmt(outcomes(up, 'A'))} / ${fmt(outcomes(kk, 'A'))}`];
    },
  },
  {
    id: 'P5-04', name: 'Hồ sơ vật lý: cùng cú đá — ANIME bay xa/cao hơn REALISTIC rõ rệt',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const run = prof => { const w = sim({ duration: 3.5, physics: prof, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 560, RED)], events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] }, (w, acc) => { mx(acc, 'h', -(w.byId.B.yOff || 0)); if (acc.px != null) acc.path = (acc.path || 0) + Math.abs(w.byId.B.x - acc.px); acc.px = w.byId.B.x; });
                            return { d: w.acc.path || 0, h: w.acc.h, b: (w.physLog || []).filter(e => e.ev === 'bounce').length }; };
      const R = run('realistic'), C = run('cinematic'), A = run('anime'), S = run('superhuman');
      return [A.d > R.d * 1.5 && A.h > R.h * 1.5 && S.d > A.d && C.d > R.d, `quãng bay/cao/nảy — realistic ${r0(R.d)}/${r0(R.h)}/${R.b} · cinematic ${r0(C.d)}/${r0(C.h)}/${C.b} · anime ${r0(A.d)}/${r0(A.h)}/${A.b} · superhuman ${r0(S.d)}/${r0(S.h)}/${S.b}`];
    },
  },
  {
    id: 'P5-05', name: 'A nhấc B rồi NÉM văng → B bay theo quỹ đạo vật lý, rơi xa ≥300px, không giật',
    script: { duration: 2.6, actors: [T_ACT('A', 380, BLUE), T_ACT('B', 550, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'toss', target: 'B' }] },
    each: (w, A, B, acc) => { jumpTrack(w, acc); mx(acc, 'h', -(B.yOff || 0)); },
    end: (w, acc) => { const B = w.byId.B, L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B'), d = B.x - 550;
      return [!!L && d >= 300 && acc.jump < 60 && isDown(B), `phóng ${L ? L.angle + '°' : 'KHÔNG'} · cao ${r0(acc.h)}px · rơi cách ${r0(d)}px · giật ${r0(acc.jump)}px/frame · B ${B.stance}`]; },
  },
  {
    id: 'P5-06', name: 'Hồ sơ ANIME: đòn nặng → NẢY đất rồi TRƯỢT, nằm',
    script: { duration: 3.5, physics: 'anime', actors: [T_ACT('A', 300, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] },
    each: (w, A, B, acc) => { if (B.phys && !B.phys.air) { if (acc.sx == null) acc.sx = B.x; acc.ex = B.x; } },
    end: (w, acc) => { const L = w.physLog || [], b = L.filter(e => e.ev === 'bounce').length;
      return [b >= 1 && L.some(e => e.ev === 'land') && Math.abs((acc.ex ?? 0) - (acc.sx ?? 0)) > 20 && isDown(w.byId.B), `nảy ${b} lần · trượt ${r0(Math.abs((acc.ex ?? 0) - (acc.sx ?? 0)))}px · B ${w.byId.B.stance} · log ${L.map(e => e.ev + '@' + e.t.toFixed(2) + ' x' + e.x + ' h' + e.h).join(' ')}`]; },
  },
  {
    id: 'P5-07', name: 'Bị đánh NGÃ → LĂN → ĐỨNG DẬY (react knockdown, recover)',
    script: { duration: 3.6, actors: [T_ACT('A', 380, BLUE), T_ACT('B', 640, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'knockdown', recover: true }] },
    each: (w, A, B, acc) => { const st = combatStateOf(B, w); if (st !== acc.last) (acc.seq || (acc.seq = [])).push(st); acc.last = st; },
    end: (w, acc) => { const B = w.byId.B, s = (acc.seq || []).join('→');
      return [/AIRBORNE.*(FALLING|GROUNDED).*RECOVERING.*IDLE$/.test(s) && B.stance === 'stand' && Math.sign(B.fx) === Math.sign(w.byId.A.x - B.x), `trạng thái: ${s} · cuối: ${B.stance}, nhìn về A=${Math.sign(B.fx) === Math.sign(w.byId.A.x - B.x)} · log ${(w.physLog || []).map(e => e.ev + '@' + e.t.toFixed(2) + (e.recover != null ? ' rec=' + e.recover : '')).join(' ')}`]; },
  },
  {
    id: 'P5-08', name: 'Xoay theo chỗ trúng: trúng ĐẦU vs QUÉT CHÂN → chiều xoay ngược nhau',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const f = sim({ duration: 2.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 640, RED)], events: [{ t: 0.3, actor: 'A', action: 'roundKick', target: 'B', hit: 'face', strength: 'heavy', react: 'airKnockback' }] });
      const l = sim({ duration: 2.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 640, RED)], events: [{ t: 0.3, actor: 'A', action: 'lowKick', target: 'B', hit: 'legs', strength: 'heavy', react: 'legSweep' }] });
      const wf = ((f.physLog || []).find(e => e.ev === 'launch') || {}).w, wl = ((l.physLog || []).find(e => e.ev === 'launch') || {}).w;
      return [wf != null && wl != null && Math.sign(wf) === -Math.sign(wl) && Math.abs(wf) > 1 && Math.abs(wl) > 1, `ω trúng đầu ${wf} rad/s · ω quét chân ${wl} rad/s`];
    },
  },
  {
    id: 'P5-09', name: 'Đánh tiếp khi đang bay (móc ngược hất → bật nhảy lên gối đuổi theo) → bay cao hơn 1 đòn',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const base = { duration: 2.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)], events: [{ t: 0.3, actor: 'A', action: 'uppercutPunch', target: 'B', hit: 'face', strength: 'heavy', react: 'launchUp' }] };
      const one = sim(base, (w, acc) => mx(acc, 'h', -(w.byId.B.yOff || 0)));
      const two = sim({ ...base, events: [...base.events, { t: 0.62, actor: 'A', action: 'flyingKnee', target: 'B', hit: 'body', strength: 'heavy', react: 'launchUp' }] }, (w, acc) => mx(acc, 'h', -(w.byId.B.yOff || 0)));
      const hits2 = outcomes(two, 'A').filter(e => e.result === 'hit').length;
      return [hits2 === 2 && two.acc.h > one.acc.h * 1.3, `1 đòn cao ${r0(one.acc.h)}px · 2 đòn (trúng ${hits2}) cao ${r0(two.acc.h)}px`];
    },
  },
  {
    id: 'P5-10', name: 'SUPERHUMAN: bị đá văng vào mép sân → ĐẬP TƯỜNG, bật lại',
    script: { duration: 3.0, physics: 'superhuman', actors: [T_ACT('A', 800, BLUE), T_ACT('B', 1050, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] },
    end: w => { const e = (w.physLog || []).find(e => e.ev === 'wall'); return [!!e && e.vx < 0, `đập tường ${e ? '@' + e.t.toFixed(2) + 's x=' + e.x + ' bật vx ' + e.vx : 'KHÔNG'}`]; },
  },
  {
    id: 'P5-11', name: 'Slow-mo KHÔNG làm lệch quỹ đạo: điểm rơi giống hệt có/không slow-mo',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const base = { duration: 2.6, actors: [T_ACT('A', 380, BLUE), T_ACT('B', 640, RED)], events: [{ t: 0.3, actor: 'A', action: 'frontKick', target: 'B', hit: 'chest', strength: 'heavy', react: 'airKnockback' }] };
      const a = sim(base), b = sim({ ...base, events: [...base.events, { t: 0.5, actor: 'A', action: 'slowmo', duration: 0.5, scale: 0.25 }] });
      const la = (a.physLog || []).find(e => e.ev === 'land'), lb = (b.physLog || []).find(e => e.ev === 'land');
      return [!!la && !!lb && Math.abs(la.x - lb.x) <= 1 && Math.abs(la.t - lb.t) < 1e-6 && b.frame > a.frame, `tiếp đất: thường x=${la && la.x} t=${la && la.t.toFixed(3)} · slow-mo x=${lb && lb.x} t=${lb && lb.t.toFixed(3)} · số frame video ${a.frame} → ${b.frame}`];
    },
  },
  {
    id: 'P5-12', name: 'Lực văng TƯƠNG QUAN lực ra đòn: đấm thẳng không hất bay; đá ngang văng mạnh hơn đá thẳng',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const run = (k, x, r) => { const w = sim({ duration: 2.0, actors: [T_ACT('A', 400, BLUE), T_ACT('B', x, RED)], events: [{ t: 0.3, actor: 'A', action: k, target: 'B', hit: r, strength: 'heavy', react: 'airKnockback' }] });
                                  const L = (w.physLog || []).find(e => e.ev === 'launch'), h = w.hitLog.find(e => e.a === 'A');
                                  return { S: L ? L.S : 0, hit: h && h.result, weak: (w.physLog || []).some(e => e.ev === 'tooWeak') }; };
      const cr = run('cross', 590, 'face'), fk = run('frontKick', 640, 'chest'), sk = run('sideKick', 650, 'body');
      return [cr.hit === 'hit' && cr.weak && cr.S === 0 && fk.S > 0 && sk.S > fk.S * 1.5,
              `đấm thẳng: ${cr.hit}, ${cr.weak ? 'không đủ lực → giật lùi tại chỗ' : 'BAY ' + cr.S} · đá thẳng văng ${fk.S}px/s · đá ngang văng ${sk.S}px/s`];
    },
  },

  /* ---------------- PHASE 6: timeline phối hợp 2 người ---------------- */
  {
    id: 'P6-01', name: 'Combo: A đấm → B đỡ → A đá thấp → B nhảy né → B phản công trúng',
    script: { duration: 3.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 600, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'jab', hit: 'block' }, { by: 'a', do: 'lowKick', hit: 'jump' },
                { by: 'b', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback' } ] }] },
    end: w => { const seq = w.hitLog.filter(e => e.result !== 'ignored').map(e => e.a + ':' + e.result).join(' → '), bl = (w.beatLog || []).map(b => b.by + ':' + b.do + '@' + b.t.toFixed(2)).join(' ');
      return [seq === 'A:block → A:dodged → B:hit', `va chạm: ${seq} · nhịp: ${bl}`]; },
  },
  {
    id: 'P6-02', name: 'Phản đòn: A đấm → B bắt cổ tay → kéo → thúc gối → đẩy văng',
    script: { duration: 3.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'jab', hit: 'miss', snap: false },
                { by: 'b', do: 'grab', part: 'wrist', hand: 'handF', duration: 1.4, after: 0.1 },
                { by: 'b', do: 'pull', after: 0.3 },
                { by: 'b', do: 'knee', hit: 'body', strength: 'medium', snap: false, after: 0.45 },
                { by: 'b', do: 'push', hit: 'chest', strength: 'heavy', react: 'airKnockback', snap: false } ] }] },
    end: w => { const eng = logOf(w, 'engaged').some(e => e.src === 'B'), hits = outcomes(w, 'B').filter(e => e.result === 'hit').length, L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'A');
      return [eng && hits === 2 && !!L, `B khoá cổ tay=${eng} · B trúng ${hits} (gối + đẩy) · A văng ${L ? L.S + 'px/s' : 'KHÔNG'} · nhịp: ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')}`]; },
  },
  {
    id: 'P6-03', name: 'Vật: A túm vai → B chống cự → A xoay hông quật B xuống đất',
    script: { duration: 3.2, actors: [T_ACT('A', 420, BLUE), T_ACT('B', 580, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'grab', part: 'shoulder', hand: 'both', duration: 1.0 },
                { by: 'b', do: 'resist', after: 0.2 },
                { by: 'a', do: 'hipThrow', after: 0.55 } ] }] },
    each: (w, A, B, acc) => { if (B.motion && B.motion.def && B.motion.def.key === 'resist') acc.res = true; },
    end: (w, acc) => { const sl = w.hitLog.find(e => e.result === 'slam'), eng = logOf(w, 'engaged').length;
      return [eng > 0 && acc.res && !!sl && isDown(w.byId.B), `túm ${eng} tay · B chống cự=${!!acc.res} · quật ${sl ? '@' + sl.t.toFixed(2) : 'KHÔNG'} · B ${w.byId.B.stance}`]; },
  },
  {
    id: 'P6-04', name: 'Không chiến: A hất B lên → NHẢY ĐUỔI theo → đấm trúng GIỮA KHÔNG TRUNG → tiếp đất bằng chân',
    script: { duration: 3.0, physics: 'anime', actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp' },
                { by: 'a', do: 'airJump', chase: true, after: 0.02 },
                { by: 'a', do: 'cross', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near' } ] }] },
    each: (w, A, B, acc) => { const n = w.hitLog.filter(e => e.a === 'A' && e.result === 'hit').length; if (n === 2 && acc.air == null) acc.air = [-(A.yOff || 0), -(B.yOff || 0)]; },
    end: (w, acc) => { const hits = outcomes(w, 'A').filter(e => e.result === 'hit').length, lf = (w.physLog || []).some(e => e.ev === 'landFeet' && e.id === 'A');
      return [hits === 2 && acc.air && acc.air[0] > 40 && acc.air[1] > 40 && lf, `A trúng ${hits} · lúc trúng lần 2: A cao ${acc.air ? r0(acc.air[0]) : '-'}px, B cao ${acc.air ? r0(acc.air[1]) : '-'}px · A tiếp đất bằng chân=${lf}`]; },
  },
  {
    id: 'P6-05', name: 'Không chiến: B đang bị hất bay LẤY LẠI THĂNG BẰNG phản công giữa không trung',
    script: { duration: 3.2, physics: 'anime', actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp' },
                { by: 'a', do: 'airJump', chase: true, after: 0.02 },
                { by: 'b', do: 'roundKick', hit: 'face', strength: 'heavy', react: 'airKnockback', after: 'near' } ] }] },
    each: (w, A, B, acc) => { const h = w.hitLog.find(e => e.a === 'B' && e.result === 'hit'); if (h && acc.air == null) acc.air = [-(A.yOff || 0), -(B.yOff || 0)]; },
    end: (w, acc) => { const ctl = (w.physLog || []).some(e => e.ev === 'airControl' && e.id === 'B'), o = outcomes(w, 'B'), lf = (w.physLog || []).some(e => e.ev === 'landFeet' && e.id === 'B');
      return [ctl && o.some(e => e.result === 'hit') && acc.air && acc.air[1] > 40 && lf, `B lấy lại thăng bằng=${ctl} · B: ${fmt(o)} · lúc trúng A cao ${acc.air ? r0(acc.air[0]) : '-'} B cao ${acc.air ? r0(acc.air[1]) : '-'} · B tiếp đất bằng chân=${lf}`]; },
  },
  {
    id: 'P6-06', name: '2 người CÙNG ra đòn (with) → cùng frame, mỗi đòn có kết quả',
    script: { duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 600, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'cross', hit: 'face', strength: 'medium', snap: false },
                { by: 'b', do: 'cross', hit: 'face', strength: 'medium', snap: false, with: true } ] }] },
    end: w => { const B = w.beatLog || [], same = B.length === 2 && B[0].t === B[1].t, oa = outcomes(w, 'A'), ob = outcomes(w, 'B');
      return [same && oa.length >= 1 && ob.length >= 1 && w.attacks.length === 0, `nhịp: ${B.map(b => b.by + '@' + b.t.toFixed(3)).join(' ')} · A: ${fmt(oa)} · B: ${fmt(ob)}`]; },
  },
  {
    id: 'P6-07', name: 'Ngoài tầm → nhịp TỰ ÁP SÁT rồi mới ra đòn (trúng)',
    script: { duration: 2.6, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 850, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy' }] }] },
    end: w => { const B = (w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)), o = outcomes(w, 'A');
      return [B.length === 2 && /run/.test(B[0]) && o.some(e => e.result === 'hit'), `nhịp: ${B.join(' → ')} · ${fmt(o)}`]; },
  },
  {
    id: 'P6-08', name: "after:'land' → nhịp chờ tới khi người bị văng tiếp đất mới chạy",
    script: { duration: 3.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 650, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'sideKick', hit: 'body', strength: 'heavy', react: 'airKnockback' },
                { by: 'b', do: 'kipUp', after: 'land' } ] }] },
    end: w => { const land = (w.physLog || []).find(e => e.ev === 'land' && e.id === 'B'), kb = (w.beatLog || []).find(b => b.do === 'kipUp');
      return [!!land && !!kb && kb.t >= land.t, `B tiếp đất @${land ? land.t.toFixed(2) : '-'} · kipUp @${kb ? kb.t.toFixed(2) : '-'}`]; },
  },
  {
    id: 'P6-09', name: 'Cuồng chiến (v2): cả trận chạy hết các nhịp, không treo, không xuyên thân lâu, không giật',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const S = TEST_SCRIPTS['Cuồng chiến (v2)'];
      const w = sim(S, (w, acc) => { const j0 = acc.jump || 0; jumpTrack(w, acc); if ((acc.jump || 0) > Math.max(60, j0)) (acc.jl || (acc.jl = [])).push(w.t.toFixed(2) + ' ' + w.actors.map(x => x.id + ' x' + r0(x.x) + ' y' + r0(x.yOff || 0) + ' ' + (x.motion ? (x.motion.def ? x.motion.def.key : x.motion.type) : '-')).join(' / ')); const [a, b] = w.actors;
        const pen = !pairedWith(w, a, b) && coreGap(a, b) < -10; acc.run = pen ? (acc.run || 0) + 1 : 0; mx(acc, 'pen', acc.run);
        if (w.t > 3.5 && w.t < 6.5 && w.step % 15 === 0) (acc.tr || (acc.tr = [])).push(w.t.toFixed(2) + ':' + combatStateOf(w.byId.blue, w) + '/' + w.byId.blue.stance + '/' + (w.byId.blue.motion && w.byId.blue.motion.def ? w.byId.blue.motion.def.key : '-')); });
      const X = (w.exchanges || [])[0], done = X && X.i === X.beats.length;
      const hits = w.hitLog.filter(e => e.result === 'hit').length, kinds = [...new Set(w.hitLog.map(e => e.result))].join(',');
      return [done && w.acc.pen < 6 && w.acc.jump < 60, `nhịp ${X ? X.i : 0}/${X ? X.beats.length : '?'} xong @${(w.beatLog || []).slice(-1).map(b => b.t.toFixed(1))} · trúng ${hits} · loại va chạm: ${kinds} · xuyên thân dài nhất ${w.acc.pen} frame · giật ${r0(w.acc.jump)}px/frame · nhịp: ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')} · GIẬT: ${(w.acc.jl || []).join(' | ')} · quăng: ${w.contactLog.filter(e => e.kind === 'throw').map(e => e.src + '>' + e.tgt + ' ' + e.part + ' ' + e.state + (e.gap ? '(' + e.gap + 'px)' : '') + '@' + e.t.toFixed(2)).join(' ')} · cuối: ${w.actors.map(x => x.id + ' x' + r0(x.x) + ' y' + (x.yOff || 0).toFixed(1) + ' ' + x.stance + ' phys=' + !!x.phys + ' m=' + (x.motion ? (x.motion.def ? x.motion.def.key : x.motion.type) : '-')).join(' / ')} · wall: ${(w.physLog || []).filter(e => e.ev === 'wall').map(e => e.id + '@' + e.t.toFixed(2)).join(' ')}`];
    },
  },

  /* ---------------- PHASE 7: thư viện đòn mở rộng ---------------- */
  {
    id: 'P7-01', name: '11 đòn đánh mới đều CHẠM thật (tự áp sát), lực văng theo độ mạnh thật của đòn',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const L = [['spinBackfist', 'face'], ['supermanPunch', 'face'], ['hammerFist', 'face'], ['chargedPunch', 'chest'], ['pushKick', 'body'], ['axeKick', 'face'],
                 ['spinHeelKick', 'face'], ['tornadoKick', 'face'], ['kick540', 'face'], ['dropkick', 'chest'], ['meteorKick', 'chest']];
      const R = {};
      for (const [k, r] of L) {
        const w = sim({ duration: 3.0, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 800, RED)], events: [{ t: 0.1, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: k, hit: r, strength: 'heavy', react: 'airKnockback' }] }] });
        const e = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B'), h = w.hitLog.find(e => e.a === 'A');
        R[k] = { hit: h && h.result, S: e ? e.S : 0, region: h && h.region, down: isDown(w.byId.A) };
      }
      const allHit = L.every(([k]) => R[k].hit === 'hit');
      const ok = allHit && R.tornadoKick.S > 900 && R.kick540.S >= R.tornadoKick.S && R.chargedPunch.S > R.spinBackfist.S && R.dropkick.down;
      return [ok, L.map(([k]) => `${k}:${R[k].hit}/${R[k].region} ${R[k].S}`).join(' · ') + ` · dropkick người đá nằm=${R.dropkick.down}`];
    },
  },
  {
    id: 'P7-02', name: 'Đá 540: xoay 1.5 vòng, ĐÁ đúng lúc quay lại mặt đối thủ, đáp xong tự xoay lại',
    script: { duration: 2.4, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 800, RED)],
              events: [{ t: 0.1, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'kick540', hit: 'face', strength: 'heavy', react: 'airKnockback' }] }] },
    each: (w, A, B, acc) => { if (A.motion && A.motion.def && A.motion.def.key === 'kick540') { mn(acc, 'fx', A.fx); acc.end = w.t; }
                              const h = w.hitLog.find(e => e.a === 'A'); if (h && acc.fxHit == null) { acc.fxHit = A.fx; acc.dir = Math.sign(B.x - A.x); } },
    end: (w, acc) => { const A = w.byId.A, f = Math.sign(A.fx), want = Math.sign(w.byId.B.x - A.x);
      return [acc.fx < -0.9 && Math.sign(acc.fxHit) === acc.dir && f === want, `hướng mặt nhỏ nhất khi xoay ${acc.fx.toFixed(2)} · lúc đá ${acc.fxHit != null ? acc.fxHit.toFixed(2) : '-'} (đúng hướng=${Math.sign(acc.fxHit) === acc.dir}) · cuối nhìn về B=${f === want}`]; },
  },
  {
    id: 'P7-03', name: 'Đá bổ: chân vung thẳng lên sát thân, BỔ xuống trúng mặt (góc văng thấp/đi xuống)',
    script: { duration: 2.4, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 800, RED)],
              events: [{ t: 0.1, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'axeKick', hit: 'face', strength: 'heavy', react: 'airKnockback' }] }] },
    end: w => { const h = w.hitLog.find(e => e.a === 'A'), L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B');
      return [!!h && h.result === 'hit' && h.region === 'face' && (!L || L.angle <= 20), `${fmt(outcomes(w, 'A'))} · góc văng ${L ? L.angle + '°' : 'không bay'}`]; },
  },
  {
    id: 'P7-04', name: 'Đỡ CHÉO TAY chặn cú móc',
    script: { duration: 1.4, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 590, RED)],
              events: [{ t: 0.3, actor: 'A', action: 'hook', target: 'B', hit: 'crossBlock', strength: 'medium', snap: false }] },
    end: w => { const o = outcomes(w, 'A'); return [o.length === 1 && o[0].result === 'block' && /Arm/.test(o[0].part || ''), `kết quả: ${fmt(o)}`]; },
  },
  {
    id: 'P7-05', name: 'SUPLEX: A ôm eo, ưỡn cầu, B lộn qua đầu A, đập xuống SAU LƯNG A',
    script: { duration: 2.6, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 600, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'suplex', target: 'B' }] },
    each: (w, A, B, acc) => { mn(acc, 'lean', A.pose.lean); mx(acc, 'h', -(B.yOff || 0)); const [e, n] = cErr(w, c => c.throwGrip && c.src === A); if (n) mx(acc, 'err', e); jumpTrack(w, acc); },
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B, sl = w.hitLog.find(e => e.result === 'slam');
      return [Math.sign(B.x - A.x) === -1 && isDown(B) && acc.lean < -0.9 && !!sl && acc.err <= 4 && acc.jump < 60, `B rơi ${Math.sign(B.x - A.x) < 0 ? 'SAU LƯNG' : 'trước mặt'} A · cao ${r0(acc.h)}px · A ưỡn ${acc.lean.toFixed(2)} · đập ${sl ? '@' + sl.t.toFixed(2) : '-'} · sai số tay ${(acc.err ?? NaN).toFixed(1)}px · giật ${r0(acc.jump)}`]; },
  },
  {
    id: 'P7-06', name: 'Kéo tay quăng (arm drag): B bị giật lộn qua trước mặt A, ngã phía bên kia',
    script: { duration: 2.2, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 600, RED)], events: [{ t: 0.2, actor: 'A', action: 'armDrag', target: 'B' }] },
    each: (w, A, B, acc) => jumpTrack(w, acc),
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B; return [Math.sign(B.x - A.x) === -1 && isDown(B) && acc.jump < 60, `B bên ${Math.sign(B.x - A.x) < 0 ? 'kia' : 'cũ'} · ${B.stance} · giật ${r0(acc.jump)}`]; },
  },
  {
    id: 'P7-07', name: 'Xoay vòng quăng: A xoay người ôm B rồi buông → B văng xa theo vật lý',
    script: { duration: 2.8, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 550, RED)], events: [{ t: 0.2, actor: 'A', action: 'spinThrow', target: 'B' }] },
    each: (w, A, B, acc) => { mn(acc, 'fx', A.fx); jumpTrack(w, acc); },
    end: (w, acc) => { const L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B'), d = w.byId.B.x - 550;
      return [!!L && d >= 300 && acc.fx < -0.9 && acc.jump < 60, `A xoay (fx nhỏ nhất ${acc.fx.toFixed(2)}) · B phóng ${L ? L.S + 'px/s ' + L.angle + '°' : 'KHÔNG'} · B dời ${r0(d)}px · giật ${r0(acc.jump)}`]; },
  },
  {
    id: 'P7-08', name: 'Quăng qua đầu: nhấc bổng rồi ném NGƯỢC ra sau lưng (vật lý)',
    script: { duration: 3.4, actors: [T_ACT('A', 600, BLUE), T_ACT('B', 750, RED)], events: [{ t: 0.2, actor: 'A', action: 'overheadThrow', target: 'B' }] },
    end: w => { const A = w.byId.A, B = w.byId.B, L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B');
      return [!!L && L.vx < 0 && L.vy < 0 && B.x < A.x - 100 && isDown(B), `phóng ${L ? 'vx ' + L.vx + ' vy ' + L.vy : 'KHÔNG'} · B ${r0(B.x - A.x)}px so với A · ${B.stance} · ${(w.physLog || []).filter(e => e.id === 'B').map(e => e.ev + '@' + e.t.toFixed(2) + ' x' + e.x + ' h' + e.h).join(' | ')}`]; },
  },
  {
    id: 'P7-09', name: 'QUĂNG TRÊN KHÔNG: hất lên → nhảy đuổi → túm giữa không trung quật chúc xuống đất',
    script: { duration: 3.0, physics: 'anime', actors: [T_ACT('A', 400, BLUE), T_ACT('B', 580, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'uppercutPunch', hit: 'face', strength: 'heavy', react: 'launchUp' },
                { by: 'a', do: 'airJump', chase: true, after: 0.02 },
                { by: 'a', do: 'airThrow', after: 'near' } ] }] },
    end: w => { const th = w.contactLog.find(e => e.part === 'airThrow'), L = (w.physLog || []).filter(e => e.ev === 'launch' && e.id === 'B'), down = L.find(e => e.vy > 0),
                      hitG = (w.physLog || []).some(e => e.id === 'B' && (e.ev === 'bounce' || e.ev === 'land') && e.t > (th ? th.t : 99));
      return [!!th && th.state === 'active' && !!down && hitG, `quăng trên không: ${th ? th.state + '@' + th.t.toFixed(2) : 'KHÔNG'} · B bị quật xuống vy ${down ? down.vy : '-'} · chạm đất=${hitG}`]; },
  },
  {
    id: 'P7-10', name: 'ĐẠP TƯỜNG: nhảy tới mép sân, bám, đạp bật về phía đối thủ, đá trúng GIỮA KHÔNG TRUNG',
    script: { duration: 3.0, actors: [T_ACT('A', -60, BLUE), T_ACT('B', 380, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'wallJump' },
                { by: 'a', do: 'flyingKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', after: 'near', near: 260 } ] }] },
    each: (w, A, B, acc) => { const h = w.hitLog.find(e => e.a === 'A' && e.result === 'hit'); if (h && acc.h == null) acc.h = -(A.yOff || 0); },
    end: (w, acc) => { const P = (w.physLog || []).filter(e => e.id === 'A').map(e => e.ev), o = outcomes(w, 'A');
      return [P.includes('wallCling') && P.includes('wallKick') && o.some(e => e.result === 'hit') && acc.h > 40, `A: ${P.join('→')} · ${fmt(o)} · A cao lúc đá ${acc.h != null ? r0(acc.h) : '-'}px · ${(w.physLog || []).filter(e => e.id === 'A').map(e => e.ev + '@' + e.t.toFixed(2) + ' x' + e.x + ' h' + e.h + (e.vx != null ? ' vx' + e.vx : '')).join(' | ')} · nhịp ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')} · B x${r0(w.byId.B.x)}`]; },
  },
  {
    id: 'P7-11', name: 'Nhào lộn: lộn trước / nhào lộn / bật lùi — đủ vòng xoay, đúng hướng, đáp đứng',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const res = ['frontFlip', 'aerialFlip', 'backLeap'].map(k => {
        const w = sim({ duration: 1.6, actors: [T_ACT('A', 500, BLUE), T_ACT('B', 1100, RED)], events: [{ t: 0.1, actor: 'A', action: k }] }, (w, acc) => { mx(acc, 'rot', Math.abs(w.byId.A.sp.rot.x)); mx(acc, 'h', -(w.byId.A.yOff || 0)); });
        return { k, rot: w.acc.rot, h: w.acc.h, dx: w.byId.A.x - 500, st: w.byId.A.stance };
      });
      const ok = res[0].rot > 5.5 && res[0].dx > 100 && res[1].rot > 5.5 && res[1].dx > 100 && res[2].dx < -150 && res.every(r => r.st === 'stand' && r.h > 80);
      return [ok, res.map(r => `${r.k}: xoay ${r.rot.toFixed(1)}rad cao ${r0(r.h)} dời ${r0(r.dx)} ${r.st}`).join(' · ')];
    },
  },
  {
    id: 'P7-12', name: 'Combo nhiều đòn: 6 nhịp liên hoàn (đỡ/né xen kẽ) kết bằng đá 540',
    script: { duration: 5.0, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'jab', hit: 'block', strength: 'light' }, { by: 'a', do: 'cross', hit: 'block' }, { by: 'a', do: 'hook', hit: 'duck' },
                { by: 'a', do: 'spinBackfist', hit: 'face', strength: 'medium' }, { by: 'a', do: 'lowKick', hit: 'legs', strength: 'medium' },
                { by: 'a', do: 'kick540', hit: 'face', strength: 'heavy', react: 'airKnockback' } ] }] },
    end: w => { const o = outcomes(w, 'A'), X = w.exchanges[0];
      return [X.i === 6 && o.length === 6 && o.slice(-1)[0].result === 'hit', `nhịp ${X.i}/6 · ${o.map(e => e.result).join(' → ')} · nhịp: ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')}`]; },
  },
  {
    id: 'P7-13', name: 'Demo thư viện (v2): chạy hết các nhịp, mọi đòn chính đều có kết quả, không giật',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const w = sim(TEST_SCRIPTS['Demo thư viện (v2)'], (w, acc) => { const j0 = acc.jump || 0; jumpTrack(w, acc); if ((acc.jump || 0) > Math.max(60, j0)) (acc.jl || (acc.jl = [])).push(w.t.toFixed(2) + ' ' + w.actors.map(x => x.id + ' x' + r0(x.x) + ' y' + r0(x.yOff || 0) + ' ' + (x.motion ? (x.motion.def ? x.motion.def.key : x.motion.type) : '-')).join(' / ')); });
      const X = w.exchanges[0], th = w.contactLog.filter(e => e.kind === 'throw').map(e => e.part + ':' + e.state + (e.gap ? '(' + e.gap + ')' : '') + '@' + e.t.toFixed(2));
      const wall = (w.physLog || []).some(e => e.ev === 'wallKick');
      return [X.i === X.beats.length && w.acc.jump < 60 && wall && !th.some(x => /failed/.test(x)),
              `nhịp ${X.i}/${X.beats.length} · quăng ${th.join(' ')} · đạp tường=${wall} · giật ${r0(w.acc.jump)} [${(w.acc.jl || []).join(' | ')}] · tường: ${(w.physLog || []).filter(e => e.t > 16.9 && e.t < 18.9).map(e => e.id + ':' + e.ev + '@' + e.t.toFixed(2) + ' x' + e.x + ' h' + e.h + (e.vx != null ? ' vx' + e.vx : '')).join(' | ')} · nhịp: ${(w.beatLog || []).map(b => b.do + '@' + b.t.toFixed(2)).join(' ')}`];
    },
  },
  {
    id: 'P7-14', name: 'Nằm SẤP rồi được lệnh kipUp → tự đổi sang chống tay đứng dậy (không xoay ngược, chân không lún đất)',
    script: { duration: 3.0, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 560, RED)],
              events: [{ t: 0.1, actor: 'B', action: 'fallForward' }, { t: 1.4, actor: 'B', action: 'kipUp' }] },
    each: (w, A, B, acc) => { const k = B.motion && B.motion.def ? B.motion.def.key : ''; if (k) acc.keys = (acc.keys || new Set()).add(k);
                              if (k === 'getUpFront' && B.J) { const v = { footF: B.J.footF.y, footB: B.J.footB.y, kneeF: B.J.kneeF.y, kneeB: B.J.kneeB.y }; for (const j in v) if (v[j] - B.ground > (acc.sink ?? -99)) acc.sw = j + ' p' + ((w.t - B.motion.start) / B.motion.dur).toFixed(2) + ' rot' + B.pose.rot.toFixed(2) + ' yOff' + (B.yOff||0).toFixed(0); mx(acc, 'sink', Math.max(...Object.values(v)) - B.ground); } },
    end: (w, acc) => { const ks = [...(acc.keys || [])], B = w.byId.B;
      return [ks.includes('getUpFront') && !ks.includes('kipUp') && B.stance === 'stand' && acc.sink <= 15, `động tác: ${ks.join('→')} · cuối ${B.stance} · chân/gối lún dưới đất nhiều nhất ${r0(acc.sink ?? 0)}px (≤15) @${acc.sw}`]; },
  },

  /* ---------------- PHASE 8: trình duyệt kỹ thuật ---------------- */
  {
    id: 'P8-01', name: 'Toàn bộ danh mục kỹ thuật: dựng được kịch bản xem trước và ra đúng kết quả',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const bad = [], okList = [];
      for (const [, ks] of TECH_GROUPS) for (const k of ks) {
        let w; try { w = sim(buildTechScript({ tech: k })); } catch (e) { bad.push(k + ': LỖI ' + e.message); continue; }
        const kind = techKind(k), X = w.exchanges[0], done = X && X.i === X.beats.length;
        const A = outcomes(w, 'blue'), Bo = outcomes(w, 'red');
        let ok;
        if (kind === 'strike') ok = A.some(e => e.result === 'hit');
        else if (kind === 'throw') ok = w.contactLog.some(e => e.kind === 'throw' && e.state === 'active');
        else if (kind === 'grab') ok = w.contactLog.some(e => e.state === 'engaged');
        else if (kind === 'defense') { const want = /block|Block/.test(k) ? 'block' : k === 'parry' ? 'parry' : 'dodged'; ok = Bo.some(e => e.result === want); }
        else if (kind === 'combo') ok = done && (A.some(e => e.result === 'hit') || Bo.some(e => e.result === 'hit') || w.contactLog.some(e => e.part === 'airThrow' && e.state === 'active'));
        else if(kind==='acting')ok=done&&!A.length&&!Bo.length&&!w.byId.blue.motion&&
          w.byId.blue.stance===(MOVES[k].endStance||'stand')&&w.beatLog.some(b=>b.do===k);
        else ok = done && w.byId.blue.stance === 'stand';
        (ok && done ? okList : bad).push(k + (ok && done ? '' : `: ${kind} xong=${done} A=${fmt(A)} B=${fmt(Bo)}`));
      }
      return [bad.length === 0, `đạt ${okList.length} kỹ thuật${bad.length ? ' · LỖI: ' + bad.join(' | ') : ''}`];
    },
  },
  {
    id: 'P8-02', name: 'Tham số ĐỘ CAO: tornado ×1.5 bay cao hơn rõ rệt',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const h = s => sim(buildTechScript({ tech: 'tornadoKick', height: s }), (w, acc) => mx(acc, 'h', -(w.byId.blue.yOff || 0))).acc.h;
      const a = h(1), b = h(1.5); return [b >= a * 1.35, `×1: ${r0(a)}px · ×1.5: ${r0(b)}px`]; },
  },
  {
    id: 'P8-03', name: 'Tham số THỜI LƯỢNG: ×1.5 → động tác dài 1.5 lần, chạm muộn hơn',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const r = s => { const w = sim(buildTechScript({ tech: 'sideKick', dur: s }), (w, acc) => { const m = w.byId.blue.motion; if (m && m.ev && m.ev.action && m.ev.action !== 'exchange' && acc.d == null && m.type === 'move') acc.d = m.dur; });
        const h = w.hitLog.find(e => e.a === 'blue'); return { d: w.acc.d, t: h ? h.t : null }; };
      const a = r(1), b = r(1.5); return [Math.abs(b.d / a.d - 1.5) < 0.02 && b.t > a.t, `thời lượng ${a.d.toFixed(2)}s → ${b.d.toFixed(2)}s · chạm @${a.t && a.t.toFixed(2)} → @${b.t && b.t.toFixed(2)}`]; },
  },
  {
    id: 'P8-04', name: 'Tham số KHOẢNG CÁCH được tôn trọng: quá xa → hụt; đúng tầm → trúng',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const r = g => fmt(outcomes(sim(buildTechScript({ tech: 'pushKick', gap: g })), 'blue'));
      const near = r(225), far = r(700); return [/hit/.test(near) && !/hit/.test(far), `225px: ${near} · 700px: ${far}`]; },
  },
  {
    id: 'P8-05', name: 'Tham số VÒNG LỘN: lộn trước ×0.5 chỉ xoay nửa vòng',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const r = s => sim(buildTechScript({ tech: 'frontFlip', rot: s }), (w, acc) => mx(acc, 'r', Math.abs(w.byId.blue.sp.rot.x))).acc.r;
      const a = r(1), b = r(0.5); return [Math.abs(b / a - 0.5) < 0.12, `×1: ${a.toFixed(2)}rad · ×0.5: ${b.toFixed(2)}rad`]; },
  },
  {
    id: 'P8-06', name: 'Tham số XOAY NGANG: tornado 2 vòng → đổi hướng mặt gấp đôi',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const r = n => sim(buildTechScript({ tech: 'tornadoKick', turns: n }), (w, acc) => { const s = Math.sign(w.byId.blue.fx); if (acc.s != null && s !== acc.s) acc.n = (acc.n || 0) + 1; acc.s = s; }).acc.n || 0;
      const a = r(1), b = r(2); return [b >= a * 2 && a >= 2, `1 vòng: ${a} lần đổi hướng · 2 vòng: ${b} lần`]; },
  },
  {
    id: 'P8-07', name: 'Tham số LỰC: ×2 → văng nhanh gấp đôi',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const r = f => ((sim(buildTechScript({ tech: 'sideKick', force: f })).physLog || []).find(e => e.ev === 'launch' && e.id === 'red') || {}).S;
      const a = r(1), b = r(2); return [a && b && Math.abs(b / a - 2) < 0.15, `×1: ${a}px/s · ×2: ${b}px/s`]; },
  },
  {
    id: 'P8-08', name: 'Hồ sơ vật lý từng kỹ thuật + LẬT trái↔phải đổi chiều văng',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const L = o => (sim(buildTechScript({ tech: 'sideKick', ...o })).physLog || []).find(e => e.ev === 'launch' && e.id === 'red') || {};
      const re = L({ physics: 'realistic' }), an = L({ physics: 'anime' }), mi = L({ mirror: true });
      return [an.S > re.S * 1.5 && re.vx > 0 && mi.vx < 0, `realistic ${re.S} · anime ${an.S} · thường vx ${re.vx} · lật vx ${mi.vx}`]; },
  },
  {
    id: 'P8-09', name: 'PHÁT NGƯỢC: bật lùi phát ngược → tiến tới, bắt đầu tại chỗ (không dịch tức thời)',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const w = sim(buildTechScript({ tech: 'backLeap', reverse: true }), (w, acc) => { if (acc.x0 == null && w.t >= 0.4) acc.x0 = w.byId.blue.x; jumpTrack(w, acc); });
      const dx = w.byId.blue.x - w.acc.x0; return [dx > 150 && w.acc.jump < 40, `dời ${r0(dx)}px (ngược của −240) · giật ${r0(w.acc.jump)}px/frame`]; },
  },
  {
    id: 'P8-10', name: 'CHUỖI 2 người dựng từ trình duyệt: 6 kỹ thuật xen kẽ chạy hết',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const items = [{ tech: 'jab', by: 'a', defense: 'block', strength: 'light' }, { tech: 'hook', by: 'b', defense: 'duck' }, { tech: 'spinBackfist', by: 'a', strength: 'medium' },
                     { tech: 'hipThrow', by: 'b' }, { tech: 'tornadoKick', by: 'a', defense: 'crossBlock' }, { tech: 'sideKick', by: 'b', physics: 'anime' }];
      const w = sim(buildSeqScript(items)), X = w.exchanges[0];
      const res = [...outcomes(w, 'blue'), ...outcomes(w, 'red')].sort((p, q) => p.t - q.t).map(e => e.a + ':' + e.result);
      return [X.i === X.beats.length, `nhịp ${X.i}/${X.beats.length} · ${res.join(' → ')} · quăng ${w.contactLog.filter(e => e.kind === 'throw').map(e => e.state).join(',')}`];
    },
  },

  /* ---------------- VẬT THỰC TẾ: hông / chân làm điểm tựa ---------------- */
  ...['osotoGari', 'ouchiGari', 'deashiBarai', 'haraiGoshi', 'doubleLeg'].map((k, i) => ({
    id: 'TD-0' + (i + 1), name: `Vật thực tế ${THROWS[k] ? THROWS[k].name : k}: không nhấc bổng, rơi gần, chân móc chạm thật, ngã đúng chiều`,
    script: { duration: 3.4, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 450 + (k === 'doubleLeg' ? 300 : 160), RED)],
              events: [{ t: 0.2, actor: 'A', action: k, target: 'B' }] },
    each: (w, A, B, acc) => { const j0 = acc.jump || 0; jumpTrack(w, acc); if ((acc.jump || 0) > Math.max(60, j0)) acc.jl = w.t.toFixed(2) + ' A' + r0(A.x) + '/' + r0(A.yOff || 0) + ' B' + r0(B.x) + '/' + r0(B.yOff || 0) + ' ' + (B.motion && B.motion.def ? B.motion.def.key : '-');
                              if (acc.landDist == null && (w.physLog || []).some(e => e.id === 'B' && (e.ev === 'land' || e.ev === 'bounce'))) { acc.landDist = Math.abs(B.x - A.x); acc.landSide = Math.sign(B.x - A.x); }
                              if (!(B.phys && B.phys.air)) mx(acc, 'hHeld', -(B.yOff || 0));
                              if (B.J && acc.pp) { const d = Math.hypot(B.J.pelvis.x - acc.pp.x, B.J.pelvis.y - acc.pp.y); if (d > 50 && d > (acc.pj || 0)) acc.pjl = w.t.toFixed(2) + ' ' + (B.motion && B.motion.def ? B.motion.def.key : '-') + ' p=' + (B.motion ? ((w.t - B.motion.start) / B.motion.dur).toFixed(2) : '-') + ' A:' + (A.motion && A.motion.def ? A.motion.def.key : '-'); mx(acc, 'pj', d); } if (B.J) acc.pp = { x: B.J.pelvis.x, y: B.J.pelvis.y };
                              for (const c of (w.activeContacts || [])) if (c.reap) { acc.reap = (acc.reap || 0) + 1; mx(acc, 'rerr', c.err || 0); } },
    end: (w, acc) => {
      const A = w.byId.A, B = w.byId.B, S = THROWS[k], L = (w.physLog || []).find(e => e.ev === 'launch' && e.id === 'B');
      const side = acc.landSide ?? Math.sign(B.x - A.x), wantSide = S.launch.speed < 0 ? -1 : 1, dist = acc.landDist ?? Math.abs(B.x - A.x);   // đo LÚC TIẾP ĐẤT (sau đó người đứng có thể bước ra)
      const reapOk = !S.reap || (acc.reap > 3 && acc.rerr <= 6);
      const ok = isDown(B) && !isDown(A) && acc.hHeld <= 60 && dist <= 280 && side === wantSide && reapOk && !!L && L.S < 600 && acc.jump < 60;
      return [ok, `B ${B.stance} · bị nhấc tối đa ${r0(acc.hHeld)}px (≤60) · đổ theo vật lý ${L ? L.S + 'px/s ω' + L.w : 'KHÔNG'} · rơi cách A ${r0(dist)}px bên ${side === wantSide ? 'đúng' : 'SAI'} · chân móc ${S.reap ? (acc.reap || 0) + ' frame lệch ' + (acc.rerr ?? 0).toFixed(1) + 'px' : '—'} · A ${A.stance} · giật gốc ${r0(acc.jump)} / hông B ${r0(acc.pj || 0)}px/frame${acc.pjl ? ' [' + acc.pjl + ']' : ''}${acc.jl ? ' @' + acc.jl : ''}`];
    },
  })),
  {
    id: 'TD-06', name: 'So sánh: vật thực tế nhấc thấp/rơi gần hơn hẳn nhấc bổng cách điệu (liftSlam)',
    script: { duration: 0.2, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const run = k => sim({ duration: 3.4, actors: [T_ACT('A', 450, BLUE), T_ACT('B', 610, RED)], events: [{ t: 0.2, actor: 'A', action: k, target: 'B' }] }, (w, acc) => mx(acc, 'h', -(w.byId.B.yOff || 0))).acc.h;
      const r = run('osotoGari'), s = run('liftSlam'); return [r < s * 0.5, `osoto gari cao nhất ${r0(r)}px · liftSlam ${r0(s)}px`]; },
  },

  /* ---------------- VŨ KHÍ v2: đòn chém = mocap CMU thật (đã cường điệu 2D) ---------------- */
  ...Object.keys(REAL_WEAPON).map((k, i) => ({
    id: 'WP-' + String(i + 1).padStart(2, '0'), name: `${REAL_WEAPON[k][0]}: chạy clip thật, lưỡi vũ khí trúng đích, không giật`,
    script: { duration: 3.0, actors: [T_ACT('A', 300, BLUE, { weapon: REAL_WEAPON[k][1] }), T_ACT('B', 300 + techDefaultGap(k), RED)],
              events: [{ t: 0.2, actor: 'A', action: k, target: 'B', hit: techClipRegion(k) || 'chest', strength: 'medium' }] },
    each: (w, A, B, acc) => { jumpTrack(w, acc); if (A.motion && A.motion.def && A.motion.def.mocap) acc.src = A.motion.def.mocap.tr.meta.name; },
    end: (w, acc) => { const h = w.hitLog.find(e => e.a === 'A' && e.result !== 'ignored');
            const ok = acc.src === REAL_WEAPON[k][2] && !!h && h.result === 'hit' && /^weapon/.test(h.strike || '') && acc.jump < 60;   // bề mặt đánh = thân / quỹ đạo vũ khí (không phải nắm tay)
      return [ok, `clip ${acc.src || 'KHÔNG'} · ${h ? h.result + ' vào ' + h.part + '/' + h.region + ' bằng ' + h.strike : 'không va chạm'} · giật ${r0(acc.jump)}px/frame`]; },
  })),
  {
    id: 'WP-12', name: 'Katana chém xéo vào thế thủ katana → bị chặn bằng lưỡi (không trúng người)',
    script: { duration: 3.0, actors: [T_ACT('A', 300, BLUE, { weapon: 'katana' }), T_ACT('B', 300 + techDefaultGap('kSlashDiag'), RED, { weapon: 'katana' })],
              events: [{ t: 0.2, actor: 'A', action: 'kSlashDiag', target: 'B', hit: 'body', strength: 'medium' },
                       { t: 0.2 + MOCAP.tracks.cmu_katana_diag.meta.hit - 0.3, actor: 'B', action: 'kGuard' }] },
    end: w => { const h = w.hitLog.find(e => e.a === 'A' && e.result !== 'ignored');
      return [!!h && h.result !== 'hit' && h.result !== 'whiff', `kết quả: ${h ? h.result + (h.part ? ' (' + h.part + ')' : '') : 'không có'}`]; },
  },
  {
    id: 'WP-13', name: 'Kích thước 2D: lưỡi katana dài hơn cánh tay, gậy ≈ chiều cao người, dao ≥ ½ cẳng tay + bàn tay',
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE, { weapon: 'katana' }), T_ACT('B', 900, RED)], events: [] },
    end: () => { const K = WEAPON_DEFS.katana.seg, S = WEAPON_DEFS.staff.seg, N = WEAPON_DEFS.knife.seg, arm = DIM.upper + DIM.fore;
      return [K.to - K.from > arm && S.to - S.from > 380 && N.to - N.from >= 80, `katana ${K.to - K.from} (tay ${arm}) · gậy ${S.to - S.from} · dao ${N.to - N.from}`]; },
  },
  ...['Cuồng chiến kiếm (v2)'].map((nm, i) => ({
    id: 'WP-' + (14 + i), name: `Kịch bản "${nm}": chạy hết mọi nhịp, đòn vũ khí ra kết quả, không giật`,
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const S = SCRIPTS[nm], w = sim(S, (w, acc) => jumpTrack(w, acc)), X = (w.exchanges || [])[0];
      const res = w.hitLog.filter(e => e.result !== 'ignored').map(e => e.a[0] + ':' + e.result);
      const ok = !!X && X.i === X.beats.length && res.length >= 8 && w.acc.jump < 60;
      return [ok, `nhịp ${X ? X.i + '/' + X.beats.length : '-'} · ${res.join(' ')} · giật ${r0(w.acc.jump)}px/frame`]; },
  })),
  {
    id: 'DU-09', name: 'duel: thế đứng theo phong cách (kungfu: chân dang rộng, khuỵu sâu, tay sau giơ cao) + tự đổi thế sau mỗi pha',
    script: { pace: 'duel', duration: 4.0, actors: [T_ACT('A', 300, BLUE, { style: 'kungfu' }), T_ACT('B', 700, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'jab', hit: 'block', strength: 'light' }, { by: 'a', do: 'cross', hit: 'block', after: 'free' }] }] },
    at: [{ t: 0.1, check: (w, A) => { const P = A.basePose(w.t); w._p0 = P; return [P.pelvisH < 200 && P.fFx - P.fBx > 250 && P.hBy < -60, `kungfu: pelvisH ${r0(P.pelvisH)} · rộng chân ${r0(P.fFx - P.fBx)} · tay sau y ${r0(P.hBy)}`]; } }],
    each: (w, A, B, acc) => { mx(acc, 'si', A.stanceI || 0); },
    end: (w, acc) => [acc.si >= 1, `số lần đổi thế: ${acc.si}`],
  },
  {
    id: 'DU-10', name: 'duel: trúng đòn → phản ứng PHÓNG ĐẠI theo vùng (bụng gập / ngực ưỡn / mặt ngửa) + trượt lùi có bụi',
    script: { pace: 'duel', duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 600, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'hook', target: 'B', hit: 'body', strength: 'medium' }] },
    each: (w, A, B, acc) => { const k = B.motion && B.motion.def && B.motion.def.key; if (k && REACT_STYLE[k]) { acc.k = k; mx(acc, 'dl', Math.abs(B.pose.lean - 0.3)); mx(acc, 'dh', Math.abs((B.pose.headTilt || 0))); } mx(acc, 'bx', B.x); },
    end: (w, acc) => [!!acc.k && (acc.dl > 0.45 || acc.dh > 0.5) && acc.bx > 640, `phản ứng ${acc.k || 'KHÔNG'} (${acc.k ? REACT_STYLE[acc.k] : '-'}) · lệch thân ${(acc.dl ?? 0).toFixed(2)} · đầu ${(acc.dh ?? 0).toFixed(2)} · trượt tới x${r0(acc.bx)}`],
  },
  {
    id: 'DU-11', name: 'open: đòn exit văng khỏi khu → BỤI TRE trung gian → chase đuổi theo → cả 2 tới → KHU ĐÍCH (không giật)',
    script: { pace: 'duel', open: true, duration: 5.0, actors: [T_ACT('A', 420, BLUE), T_ACT('B', 640, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
                { by: 'a', do: 'sideKick', hit: 'chest', strength: 'heavy', react: 'airKnockback', physics: 'anime', exit: 'dusk' },
                { by: 'a', do: 'chase', after: 'land' }] }] },
    each: (w, A, B, acc) => { jumpTrack(w, acc); if (w.scene.seed !== acc.seed) { acc.seeds = (acc.seeds || 0) + (acc.seed != null ? 1 : 0); acc.seed = w.scene.seed; } },
    end: (w, acc) => { const L = (w.shotLog || []).map(e => e.mode), arr = L.includes('travel-arrive'), mid = L.includes('travel-mid');
      return [mid && arr && acc.seeds >= 2 && acc.jump < 60 && !!w.scene.tint && Math.abs(w.byId.A.x - w.byId.B.x) < 600, `trung gian ${mid} · tới ${arr} · đổi cảnh ${acc.seeds} · cách ${r0(Math.abs(w.byId.A.x - w.byId.B.x))} · giật ${r0(acc.jump)}`]; },
  },
  ...[['ROI-01','bàn chân trước → giữa côn A','Điểm đặt bám đúng chỗ trên vũ khí đối thủ ở mọi khung của mốc'],
      ['ROI-02','bàn tay sau → trước 900 cao 900','Điểm đặt ngoài tầm với phải được báo']].map(([id,order,name]) => ({
    id, name, script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const s = FrameWriter.read(['FPS: 30','| Frame | A cầm côn | B cầm dao | Camera |','|---|---|---|---|','| 0–29 | A đứng thủ. | B bước tới. | Giữ khung. |',
        '| 30–59 | A nâng côn đỡ. | B vung dao chém ngang. | Giữ khung. |','# ĐIỂM ĐẶT','F15–20 B: '+order].join('\n'));
      s.staging = 'phrases';
      const w = new World(parseScript(JSON.stringify(FrameBoard.compile(s).script)));
      let worst = 0, seen = 0;
      while (!w.done) { w.tick(); const f = (w.frame-1)/2, [a,b] = w.actors;
        if (f >= 15 && f <= 20) { const p = Puppet.where(a,'mid'); seen++; worst = Math.max(worst, Math.hypot(p.x-b.J.footF.x, p.y-b.J.footF.y)); } }
      const told = Puppet.report(w).length;
      return id === 'ROI-01' ? [seen > 5 && (worst < 15 || told > 0), `lệch ${r0(worst)} px · báo ${told}`] : [told === 1, `báo ${told}`];
    },
  })),
  { id: 'ROI-03', name: 'Nhịp phim và nhịp từng đoạn kéo dài phim mà đòn vẫn ra đúng ý; nhịp chồng nhau thì báo lỗi',
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => {
      const read = tempo => { const s = FrameWriter.read(['FPS: 30',...tempo,'','| Frame | A cầm côn | B cầm dao | Camera |','|---|---|---|---|',
        '| 0–29 | A đứng thủ. | B bước tới. | Giữ khung. |','| 30–59 | A nâng côn đỡ. | B vung dao chém ngang. | Giữ khung. |'].join('\n')); s.staging = 'phrases'; return s; };
      const w = new World(parseScript(JSON.stringify(FrameBoard.compile(read(['Nhịp phim: 75%','Nhịp F0–9: 50%'])).script)));
      while (!w.done) w.tick();
      const all = PhraseBoard.outcomes(w), good = all.filter(r => r.ok).length;
      let error = ''; try { read(['Nhịp F0–9: 50%','Nhịp F5–20: 60%']); } catch (e) { error = e.message; }
      return [w.sc.board.frames === 87 && all.length > 0 && good === all.length && /chồng/.test(error), `${w.sc.board.frames} khung · ${good}/${all.length} đòn · ${error}`];
    } },
  ...[['FILM-01', 'Cuồng chiến – Rừng tre', 60], ['FILM-02', 'Combo Overdrive', 60],
      ['FILM-03', 'Liên hoàn cước (v2)', 45], ['FILM-04', 'Lệch một nhịp', 30]].map(([id, nm, VL]) => ({
    id, name: `Phim "${nm}": đủ mọi nhịp, video ${VL}s ±10s, không giật, không dịch chuyển`,
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const S = SCRIPTS[nm];
      const w = sim(S, (w, acc) => { const j0 = acc.jump || 0; jumpTrack(w, acc); if ((acc.jump || 0) > Math.max(60, j0)) acc.jl = w.t.toFixed(2) + ' ' + w.actors.map(X => X.id[0] + ':' + (X.motion && X.motion.def ? X.motion.def.key : X.motion ? X.motion.type : '-') + (X.phys ? '(phys)' : '') + ' x' + r0(X.x) + ' y' + r0(X.yOff || 0)).join(' ');
        for (const X of w.actors) { mn(acc, 'xmin', X.x); mx(acc, 'xmax', X.x); }
        if (id === 'FILM-04' && w.shot?.framed) {
          const c = w.cam, g = w.sc.ground;
          let high = false;
          for (const a of w.actors) {
            const J = smearStretch(a, lerpJ(a.prevJ, a.J, w.subAlpha ?? 1), w);
            for (const key of ['head','handF','handB','footF','footB','kneeF','kneeB','elbowF','elbowB','pelvis']) {
              const p = J[key], pad = c.zoom * (key === 'head' ? DIM.headR : 16);
              const x = screenX(w, p.x) + c.x, y = g + c.y + (p.y - g - c.fy) * c.zoom * c.sy;
              if (!(Math.min(x, y, W - x, H - y) >= pad)) acc.clipped = w.frame;
              if (key === 'head' && y < H / 3) high = true;
            }
          }
          if (high && !acc.high) acc.arcs = (acc.arcs || 0) + 1;
          acc.high = high;
        }
        const nh = w.hitLog.filter(e => e.result === 'hit').length;                       // BÓNG ĐEN: khe giữa 2 thân lúc có cú trúng
        if (nh > (acc.nh || 0)) { acc.nh = nh; const [P1, P2] = w.actors; if (P1.J && P2.J && !isDown(P1) && !isDown(P2) && !((P1.yOff || 0) < -60 && (P2.yOff || 0) < -60)) { const g = coreGap(P1, P2, ['head', 'torso'], ['head', 'torso']); (acc.gaps || (acc.gaps = [])).push(g); if (g < 20) (acc.stuckAt || (acc.stuckAt = [])).push(w.t.toFixed(1)); } } });
      const X = (w.exchanges || [])[0], hits = w.hitLog.filter(e => e.result !== 'ignored');
      const bl = (w.beatLog || []).map(b => `${b.by}:${b.do}@${b.t.toFixed(1)}`).join(' ');
      const hl = hits.map(e => `${e.a[0]}:${e.result}${e.region ? '/' + e.region : ''}@${e.t.toFixed(1)}`).join(' ');
      const wl = (w.physLog || []).filter(e => e.ev === 'wall').map(e => e.id[0] + '@' + e.t.toFixed(1)).join(' ');
      const last = (w.beatLog || []).slice(-1)[0];
      const ts = hits.map(e => e.t), gaps = ts.slice(1).map((t, i) => [t - ts[i], ts[i]]), gmax = gaps.reduce((m, g) => g[0] > m[0] ? g : m, [0, 0]);
      const per = [0, 10, 20, 30, 40, 50].map(a0 => hits.filter(e => e.t >= a0 && e.t < a0 + 10).length).join('/');
      const G = (w.acc.gaps || []).slice().sort((p, q) => p - q), stuck = G.filter(g => g < 20).length, stuckP = G.length ? stuck / G.length : 0;
      const mismatches = beatMismatches(w);
      if (mismatches.length) return [false, mismatches.join(' · ')];
      if (id === 'FILM-04') {
        if (w.landscape?.from !== 'grove' || w.landscape.name !== 'falls') return [false, 'Thiếu chuyển cảnh rừng tre → thác'];
        if (w.acc.clipped || !(w.acc.arcs >= 4)) return [false, 'Ra ngoài ở khung ' + w.acc.clipped + ' · số lần lên 1/3 trên ' + w.acc.arcs];
        const cues = w.cues.map(c => c.type).filter(type => ['mirror', 'breakBeat', 'splash', 'exhale'].includes(type));
        if (cues.join(' ') !== 'mirror mirror breakBeat splash exhale') return [false, 'Sai nhịp âm thanh ' + cues.join(' ')];
        if (w.koAt?.winner.id !== 'red') return [false, 'Thiếu K.O. của Đỏ'];
      }
      const ok = !!X && X.i === X.beats.length && w.acc.jump < 60 && last && Math.abs(w.frame * DT - VL) <= 10 && stuckP <= 0.15;
      return [ok, `nhịp ${X ? X.i + '/' + X.beats.length : '-'} · nhịp cuối @${last ? last.t.toFixed(1) : '-'}s · VIDEO ${(w.frame * DT).toFixed(1)}s (kịch bản ${S.duration}s) · giật ${r0(w.acc.jump)}${w.acc.jl ? '@' + w.acc.jl + ' [' + w.acc.jwho + ']' : ''} · x ${r0(w.acc.xmin)}..${r0(w.acc.xmax)} · bóng đen: dính ${stuck}/${G.length}${stuck ? ' @' + (w.acc.stuckAt || []).join(',') : ''} (khe trung vị ${G.length ? r0(G[G.length >> 1]) : '-'}px) · đòn/hồi ${per} · lặng dài nhất ${gmax[0].toFixed(1)}s@${gmax[1].toFixed(1)} · tường ${wl || '-'}\n      NHỊP: ${bl}\n      ĐÒN: ${hl}`]; },
  })),

  /* ---------------- NHỊP ĐẤU TAY ĐÔI (pace:'duel', duel.js) ---------------- */
  {
    id: 'DU-01', name: "duel: cú trúng vừa khựng ≤2 frame (chế độ thường 4–5); cú nặng 3–4 frame + impact frame",
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const run = pace => { const w = sim({ pace, duration: 1.6, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 600, RED)], events: [{ t: 0.2, actor: 'A', action: 'cross', target: 'B', hit: 'face', strength: 'medium' }] }); return w.frame - w.step; };   // frame video − bước mô phỏng = số frame khựng
      const d = run('duel'), n = run(undefined); return [d <= 2 && n > d, `khựng tối đa: duel ${d} frame · thường ${n} frame`]; },
  },
  {
    id: 'DU-02', name: 'duel: đòn vừa văng → lộn lại, ĐÁP BẰNG CHÂN; đòn nặng / `down` → NGÃ THẬT rồi tự lăn dậy',
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const run = down => sim({ pace: 'duel', duration: 3.0, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 640, RED)], events: [{ t: 0.2, actor: 'A', action: 'sideKick', target: 'B', hit: 'body', strength: down ? 'heavy' : 'medium', react: 'airKnockback', down }] });   // vừa: lộn lại đáp chân · nặng/down: ngã thật
      const a = run(false), b = run(true), ev = w => (w.physLog || []).filter(e => e.id === 'B').map(e => e.ev);
      const A = ev(a), B = ev(b);
      return [(A.includes('landFeet') || A.includes('recover')) && B.includes('land') && B.includes('recover') && a.byId.B.stance === 'stand' && b.byId.B.stance === 'stand',
              `thường: ${A.join('→')} · down: ${B.join('→')}`]; },
  },
  {
    id: 'DU-03', name: 'crossOver: lộn qua đầu đối thủ, đáp phía sau bằng chân, không giật',
    script: { duration: 2.0, actors: [T_ACT('A', 380, BLUE), T_ACT('B', 620, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'crossOver' }] }] },
    each: (w, A, B, acc) => { jumpTrack(w, acc); mx(acc, 'h', -(A.yOff || 0)); },
    end: (w, acc) => { const A = w.byId.A, B = w.byId.B, L = (w.physLog || []).some(e => e.id === 'A' && e.ev === 'landFeet');
      return [A.x > B.x + 100 && L && acc.h > 300 && acc.jump < 60 && A.stance === 'stand', `A x${r0(A.x)} (B x${r0(B.x)}) · cao ${r0(acc.h)} · đáp chân ${L} · giật ${r0(acc.jump)}`]; },
  },
  {
    id: 'DU-04', name: 'throwBlade: luân bay trúng thân (va chạm v2), rồi bay vòng về tay',
    script: { duration: 3.0, actors: [T_ACT('A', 250, BLUE), T_ACT('B', 800, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'throwBlade', hit: 'chest', strength: 'medium' }] }] },
    each: (w, A, B, acc) => { mx(acc, 'n', (w.blades || []).length); },
    end: (w, acc) => { const h = w.hitLog.find(e => e.a === 'A' && e.result === 'hit');
      return [!!h && h.strike === 'blade' && acc.n >= 1 && (w.blades || []).length === 0, `${h ? 'trúng ' + h.part + '/' + h.region : 'không trúng'} · luân trên sân tối đa ${acc.n} · cuối còn ${(w.blades || []).length}`]; },
  },
  {
    id: 'DU-05', name: 'throwBlade vào người đang thủ → ĐỠ (luân văng ngược)',
    script: { duration: 3.0, actors: [T_ACT('A', 250, BLUE), T_ACT('B', 800, RED)],
              events: [{ t: 0.1, actor: 'B', action: 'block', duration: 1.2 }, { t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'throwBlade', hit: 'chest' }] }] },
    end: w => { const h = w.hitLog.find(e => e.a === 'A'); return [!!h && h.result === 'block', `kết quả: ${h ? h.result : 'không có'}`]; },
  },
  {
    id: 'DU-06', name: 'sceneCut: sang khu khác (seed mới + tông), 2 người về giữa khung, giữ khoảng cách',
    script: { duration: 1.0, actors: [T_ACT('A', 900, BLUE), T_ACT('B', 1200, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'sceneCut', variant: 'dusk' }] }] },
    at: [{ t: 0.1, check: w => { w.acc0 = w.scene.seed; return [true, 'seed ' + w.scene.seed]; } }],
    end: w => { const A = w.byId.A, B = w.byId.B, mid = (A.x + B.x) / 2;
      return [w.scene.seed !== w.acc0 && !!w.scene.tint && Math.abs(mid - W / 2) < 30 && Math.abs((B.x - A.x) - 300) < 40, `seed ${w.acc0}→${w.scene.seed} · tint ${!!w.scene.tint} · giữa ${r0(mid)} · cách ${r0(B.x - A.x)}`]; },
  },
  {
    id: 'DU-07', name: 'airDash: phụt phản lực lướt tới đối thủ rồi đáp chân',
    script: { duration: 2.0, actors: [T_ACT('A', 200, BLUE), T_ACT('B', 900, RED)],
              events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [{ by: 'a', do: 'airDash' }] }] },
    each: (w, A, B, acc) => jumpTrack(w, acc),
    end: (w, acc) => { const A = w.byId.A, L = (w.physLog || []).filter(e => e.id === 'A').map(e => e.ev);
      return [L.includes('airDash') && L.includes('landFeet') && A.x > 450 && acc.jump < 60, `A x${r0(A.x)} · ${L.join('→')} · giật ${r0(acc.jump)}`]; },
  },
  {
    id: 'DU-08', name: 'duel: combo jab → cross → hook nối nhanh hơn hẳn chế độ thường',
    script: { duration: 0.2, actors: [T_ACT('A', 300, BLUE), T_ACT('B', 900, RED)], events: [] },
    end: () => { const run = pace => { const w = sim({ pace, duration: 3, actors: [T_ACT('A', 400, BLUE), T_ACT('B', 610, RED)], events: [{ t: 0.2, actor: 'A', action: 'exchange', with: 'B', beats: [
        { by: 'a', do: 'jab', hit: 'block', strength: 'light' }, { by: 'a', do: 'cross', hit: 'block' }, { by: 'a', do: 'hook', hit: 'block' }] }] });
        const B = (w.beatLog || []).filter(b => /jab|cross|hook/.test(b.do)); return B.length === 3 ? B[2].t - B[0].t : 99; };
      const d = run('duel'), n = run(undefined); return [d < n * 0.75, `jab→hook: duel ${d.toFixed(2)}s · thường ${n.toFixed(2)}s`]; },
  },
];

// Các clip hoạt hình có đường diễn riêng, không bật tương tác vật lý combat v2.
COMBAT_TESTS.push({
  id:'INK-01', name:'Đọc đủ dáng chính, kết thúc vòng lộn không bật ngược',
  script:{actors:[T_ACT('A',540,RED)],duration:.1},
  end:()=>{
    const fail=[];
    for (const d of Ink.clips) {
      const sc=inkPreview(d.key), w=new World(parseScript(JSON.stringify(sc)));
      w.seek(sc.events[0].t+(d.ink.peak+1)*DT);
      const a=w.actors[0];
      if (!a.ink || !near(a.ink.t,d.ink.peak,.001)) fail.push(d.key);
      while(!w.done) {
        w.tick();
        if (!a.motion && Math.abs(a.pose.rot)>.05) { fail.push(d.key+' rot'); break; }
      }
    }
    return [Ink.clips.length>=15 && !fail.length, fail.join(', ') || Ink.clips.length+' dáng'];
  }
},{
  id:'INK-02', name:'Hồi quang · trong khung, đáp bậc mây, trở về mặt hồ',
  script:{actors:[T_ACT('A',540,RED)],duration:.1},
  end:()=>{
    const w = new World(parseScript(JSON.stringify(inkFilm())));
    let steps=0, bad=0, highest=H;
    while(!w.done){
      w.tick();
      for(const a of w.actors){
        if(a.ground===840 && a.yOff===0) steps++;
        for(const k of ['head','handF','handB','footF','footB','kneeF','kneeB','elbowF','elbowB','pelvis']){
          const x=screenX(w,a.J[k].x), g=w.sc.ground, y=g+(a.J[k].y-g-w.cam.fy)*w.cam.zoom;
          if (!(Math.min(x,W-x,y,H-y)>(k==='head'?DIM.headR:15)*w.cam.zoom)) bad++;
          highest=Math.min(highest,y);
        }
      }
    }
    const ok=steps>60 && !bad && highest<H/3 && w.actors.every(a=>a.ground===w.sc.ground && !a.yOff)
      && w.cues.some(c=>c.type==='nova');
    return [ok, w.frame+' khung · '+bad+' lỗi · '+steps+' lượt đứng trên bậc'];
  }
});

function studioTest(id,name,check) {
  COMBAT_TESTS.push({ id:'STUDIO-'+id, name,
    script:{ actors:[T_ACT('A',540,RED)], duration:.05 },
    end:()=>check(Studio.project(),p=>new World(parseScript(JSON.stringify(Studio.compile(p))))) });
}
studioTest('01','Dựng lại cùng mã, giữ nguyên dữ liệu nguồn',(p,build)=>{
  const a=Studio.generate(p,123,10), saved=JSON.stringify(a);
  const b=Studio.generate(p,123,10), w=build(a);
  const raw=JSON.stringify(Studio.compile(b));
  return [raw===JSON.stringify(Studio.compile(JSON.parse(saved))) && JSON.stringify(a)===saved &&
    raw!==JSON.stringify(Studio.compile(Studio.generate(p,124,10))) && w.sc.cuts.length===10, '10 pha'];
});
studioTest('02','Mốc thời gian sau khung dừng và chuyển phong cảnh',(p,build)=>{
  p.tempo=1.25;
  p.clips=[{...Studio.clip('slash'),reply:'hit'}, {...Studio.clip('cross','B'),place:'falls'},Studio.clip('wait')];
  const w=build(p);
  while(!w.done) w.tick();
  const times=w.cutFrames.slice(), name=w.landscape.name;
  w.seek((times[1]+1)*DT);
  const good=times[1]>Math.ceil(w.sc.cuts[1].t/DT) && w.landscape.name===name && name==='falls' && w.cutFrames.length===2;
  while(!w.done) w.tick();
  return [good && times.join()===w.cutFrames.join(),times.join(', ')];
});
studioTest('03','Dáng riêng theo pha và khung lỗi',(p,build)=>{
  const a=Studio.clip('inkSweep'), b=Studio.clip('inkSweep');
  a.keys=Studio.keys(a.move); a.keys[1].shape='Open'; p.clips=[a,b];
  const w=build(p), [x,y]=w.sc.events.filter(e=>e.action===a.move);
  const separate=x.poseKeys[1].pose.hFx===Ink.poses.Open.hFx && !y.poseKeys && Studio.keys(a.move)[1].shape!=='Open';
  a.keys[1].frame=0;
  try { build(p); } catch { return [separate,'Từ chối hai khung trùng nhau']; }
  return [false,'Không chặn dữ liệu lỗi'];
});
studioTest('04','Điểm cao trên hai sân và đáp đất',(p,build)=>{
  p.clips=[Studio.clip('summit')];
  for (const scene of ['grove','rooftop']) {
    p.scene=scene;
    const w=build(p);
    w.seek(1.5);
    const h=w.actors[0].ground;
    while(!w.done) w.tick();
    if (!(h<900 && w.actors[0].ground===1400)) return [false,scene+' '+h];
  }
  return [true,'Bậc mây và tháp nước'];
});
studioTest('05','Hai track mocap, lệch vai phụ theo frame',(p,build)=>{
  const raw=Array.from(Studio.moves.keys()).find(id=>id.startsWith('ref/blue/'));
  const c=Studio.clip(raw,'B');
  c.reply='track/cmu_backflip'; p.clips=[c];
  const offset=w=>{
    const tracks=w.sc.events.filter(e=>e.action==='mocap');
    return tracks.find(e=>e.actor==='A').t-tracks.find(e=>e.actor==='B').t;
  };
  const before=offset(build(p)); c.delay=12;
  const w=build(p); while(!w.done) w.tick();
  return [near(offset(w)-before,.2,.002) && Number.isFinite(w.cam.zoom), '12 khung'];
});

function storyTest(id,name,check) {
  COMBAT_TESTS.push({id:'STORY-'+id,name,
    script:{ actors:[T_ACT('A',540,RED)],duration:.05 },end:check});
}
storyTest('01','Mạch 30 giây và người thắng theo lời kể',()=>{
  const source='Tên phim: Đổi chiều\nĐộ dài: 30s\nNhân vật: Đỏ = tay không, Xanh = kiếm sáng\nMạch: Đỏ áp đảo, Xanh lật kèo, Xanh thắng';
  const a=Screenplay.compileStudio(source), b=Screenplay.compileStudio(source.replace('Xanh thắng','Đỏ thắng'));
  const winner=f=>f.script.events.find(e=>e.action==='victory').actor;
  return [Math.abs(a.seconds-30)<.3 && winner(a)==='B' && winner(b)==='A' && a.plan.length>8,
    a.plan.length+' pha · '+a.seconds.toFixed(2)+'s'];
});
storyTest('02','Tách vai, phản ứng, chuyển cảnh và trạng thái sau tua',()=>{
  const a=Screenplay.compileStudio('Xanh chém liên hoàn, Đỏ đỡ. Chuyển sang thác nước. Đỏ lướt đổi bên. Xanh thắng.');
  const w=new World(parseScript(JSON.stringify(a.script)));
  w.seek(a.seconds);
  return [a.project.clips[0].reply==='block' && a.project.clips[1].by==='B' && w.landscape.name==='falls'
    && w.cutFrames.join()===a.frames.join() && w.done, a.plan.map(x=>x.move).join(', ')];
});
storyTest('03','Không âm thầm thay câu lạ bằng diễn biến ngẫu nhiên',()=>{
  try { Screenplay.compile('Tên phim: Test\nXanh biến thành đại bàng'); }
  catch(e){ return [e.message.startsWith('Dòng 2'),e.message]; }
  return [false,'Đã bỏ sót nội dung'];
});
storyTest('04','Chạy hai lần cho cùng hình và âm thanh',()=>{
  const source='Nhân vật: Lam = kiếm sáng, Hỏa = song luân\nBối cảnh: Mái nhà\nLam bật lên điểm cao. Hỏa ném luân, Lam né. Lam thắng.';
  function sample(){
    const sc=Screenplay.compile(source).script;
    const w=new World(parseScript(JSON.stringify(sc)));
    while(!w.done) w.tick();
    return JSON.stringify([sc,w.cutFrames,w.cues,w.actors.map(a=>a.J)]);
  }
  return [sample()===sample(),'Kết quả mô phỏng trùng khớp'];
});

storyTest('05','Tự chọn biến thể theo kịch bản, lặp lại cùng kết quả',()=>{
  const text='Xanh nhào lộn. Cam nhào lộn. Xanh nhào lộn. Cam nhào lộn.';
  const variants=()=>Screenplay.parse(text).project.clips.map(c=>c.move);
  const a=variants();
  return [new Set(a).size===4 && a.join()===variants().join(),a.join(', ')];
});
storyTest('06','Ghép cúi né vào đúng nhịp và giữ bối cảnh',()=>{
  const {project,script}=Screenplay.compileStudio('Bối cảnh: Thác nước\nXanh bay chém, Cam cúi người né. Cam lộn ngang trên cao.');
  const c=project.clips;
  return [c.length===2 && c[0].reply==='track/cmu_duck' && c[1].move==='track/cmu_sideflip' &&
    c[1].place==='keep' && script.events.some(e=>e.actor==='B' && e.src==='cmu_duck'),c[0].reply];
});
storyTest('07','Mocap sát biên vẫn dịch chuyển, thu âm và đáp đất',()=>{
  const {script}=Screenplay.compileStudio('Xanh chạy lấy đà bật nhảy. Xanh lộn sau. Cam chống tay lộn về trước.');
  const tracks=script.events.filter(e=>e.action==='mocap');
  const w=new World(parseScript(JSON.stringify(script)));
  let bad=0;
  while(!w.done) {
    w.tick();
    for(const a of w.actors) if(!Number.isFinite(a.J.head.x+a.J.head.y) || a.x<130 || a.x>950) bad++;
  }
  return [!bad && tracks.length===3 && tracks.every(e=>e.travel>.2) &&
    w.actors.every(a=>Math.abs(a.pose.lean)<1 && !a.yOff) && ['jump','land'].every(type=>w.cues.some(c=>c.type===type)),
    bad+' lỗi · '+tracks.map(e=>e.travel.toFixed(2)).join(', ')];
});
storyTest('08','Đoạn áp đảo và lật kèo nhận mocap tự động',()=>{
  const {script,seconds}=Screenplay.compileStudio('Độ dài: 30s\nMạch: Xanh áp đảo, Cam lật kèo, Cam thắng.');
  const tracks=new Set(script.events.filter(e=>e.action==='mocap').map(e=>e.src));
  return [tracks.size>=3 && Math.abs(seconds-30)<.35,[...tracks].join(', ')];
});

storyTest('09','Mặc định dùng exchange và nhịp filmgen, không chạy Studio',()=>{
  const {script,seconds}=Screenplay.compile('Độ dài: 30s\nMạch: Xanh áp đảo, Cam lật kèo, Cam thắng.');
  const w=new World(parseScript(JSON.stringify(script)));
  while(!w.done) w.tick();
  const x=w.exchanges[0];
  const ok=script.combat==='v2' && script.pace==='duel' && !script.cuts &&
    x.i===x.beats.length && w.koAt?.winner.id==='b' && w.hitLog.length>0 &&
    FILM_BLOCKS.combo3.every((beat,i)=>x.beats[i].do===beat.do) && Math.abs(seconds-30)<10;
  return [ok,x.i+' nhịp · '+w.hitLog.length+' kết quả · '+seconds.toFixed(2)+'s'];
});
storyTest('10','Đổi người thắng vẫn qua K.O. V2, nhạc và chuyển cảnh đồng bộ',()=>{
  const w=new World(parseScript(JSON.stringify(Screenplay.compile(
    'Xanh chém liên hoàn, Cam đỡ. Chuyển sang thác nước. Cam lướt đổi bên. Xanh thắng.'
  ).script)));
  w.seek(w.duration+10);
  return [w.done && w.koAt?.winner.id==='a' && w.landscape.name==='falls' &&
    w.sc.music.acts.every(a=>w.beatLog.some(b=>b.videoT===a.t)),w.landscape.name];
});

function nextTest(id,name,check) {
  COMBAT_TESTS.push({id:'NEXT-'+id,name,script:{actors:[T_ACT('A',540,RED)],duration:.05},end:check});
}
nextTest('01','Biên kịch và đạo diễn trao đổi qua dữ liệu độc lập',()=>{
  const text='Xanh áp đảo. Cam lật kèo. Cam thắng.';
  const data=JSON.stringify(NextWriter.write(text)), story=JSON.parse(data);
  const a=NextDirector.compile(story), b=Screenplay.compile(text);
  return [data===JSON.stringify(story) && JSON.stringify(a.script)===JSON.stringify(b.script),'Tái tạo từ JSON'];
});
nextTest('02','Lặp nhịp mở, đổi vai, ngắt nhạc đúng lúc',()=>{
  const f=Screenplay.compile('Xanh áp đảo. Cam lật kèo. Cam thắng.');
  const beats=f.script.events[0].beats, echo=f.shots.find(s=>s.move==='echo');
  const hush=f.shots.find(s=>s.move==='breath');
  return [beats[0].by!==beats[echo.beat].by && beats[0].do===beats[echo.beat].do &&
    beats[2].hit!==beats[echo.beat+2].hit && f.script.music.acts.some(a=>a.t===hush.time && a.lvl===0) &&
    f.shots.every((s,i)=>Number.isFinite(s.time) && (!i || s.time>=f.shots[i-1].time)),echo.label];
});
nextTest('03','Đổi biến thể trong nhóm và tôn trọng góc máy',()=>{
  const f=Screenplay.compile('Xanh đạp nước toàn cảnh. Cam bật nhẹ. Xanh khinh công. Cam khinh công.');
  const ids=f.shots.map(s=>s.move);
  return [f.shots.length===4 && f.shots[0].camera==='stage' && f.shots[1].camera==='rise' &&
    ids[0]==='track/hop_soft' && ids[1]==='track/hop_high' && new Set(ids).size===4,ids.join(', ')];
});
nextTest('04','Mạch dài tự chọn động tác từ gói mở rộng',()=>{
  const film=Screenplay.compile('Độ dài: 30s\nMạch: Xanh áp đảo, Cam lật kèo, Cam thắng.');
  return [film.shots.some(s=>s.move.startsWith('track/')) && film.seconds>24 && film.seconds<36,
    film.seconds.toFixed(2)+'s'];
});
nextTest('05','Dư ảnh diễn trọn pha bay, đổi nền và hạ màn',()=>{
  const f=Screenplay.compile('Độ dài: 18s\nXanh áp đảo. Cam khinh công. Chuyển sang thác nước. Cam lật kèo. Cam thắng.');
  const a=auditMovie(parseScript(JSON.stringify(f.script)));
  const i=f.shots.findIndex(s=>s.move==='track/cmu_run_leap');
  return [!a.bad.length && a.nd===a.nb && Math.abs(f.seconds-18)<1 &&
    f.shots[i+1].time-f.shots[i].time>1 && f.script.events[0].beats.at(-1).by==='b' &&
    f.script.events[0].beats.some(b=>b.landscape==='falls'),f.seconds.toFixed(2)+'s '+a.bad.join(' ')];
});
nextTest('06','Báo đúng dòng nếu còn diễn biến sau kết phim',()=>{
  try { Screenplay.compile('Xanh thắng.\nCam khinh công.'); }
  catch(e) { return [e.message.startsWith('Dòng 2'),e.message]; }
  return [false,'Sót diễn biến sau hạ màn'];
});

nextTest('07','Dáng đứng thẳng chân, giữ bàn chân trên sàn khi thở',()=>{
  let worst=0,drift=0;
  for (const style of ['brawler','kungfu','blade']) for (const pair of [['none','chakram'],['katana','sword']]) {
    const actors=pair.map((weapon,i)=>({
      id:String(i),style,weapon,x:i?810:270,y:1400,facing:i?-1:1
    }));
    const w=new World(parseScript(JSON.stringify({actors,combat:'v2',pace:'duel',duration:3,events:[]})));
    const start=w.actors.map(a=>a.displayJoints(1,0));
    while(!w.done) {
      w.tick();
      w.actors.forEach((a,i)=>{
        const J=a.displayJoints(1,w.t);
        for(const leg of ['F','B']) {
          const foot=J['foot'+leg], knee=J['knee'+leg];
          const offset=Math.hypot(knee.x-(J.pelvis.x+foot.x)/2,knee.y-(J.pelvis.y+foot.y)/2);
          worst=Math.max(worst,offset);
          drift=Math.max(drift,Math.abs(foot.y-(a.ground-2)),Math.abs(foot.x-start[i]['foot'+leg].x));
        }
      });
    }
  }
  return [worst<2 && drift<.01,'Độ cong '+worst.toFixed(2)+'px, trượt '+drift.toFixed(2)+'px'];
});
nextTest('08','Rời dáng nghỉ khi chuyển động, đứng thẳng lại sau khi dừng và tua',()=>{
  const w=new World(parseScript(JSON.stringify({actors:[T_ACT('A',420,RED)],duration:3,
    events:[{t:.5,actor:'A',action:'jump',duration:.8}]})));
  w.seek(.9);
  const moving=w.actors[0], active=moving.displayJoints(1,w.t)===moving.J;
  while(!w.done) w.tick();
  const end=JSON.stringify(moving.displayJoints(1,w.t));
  w.seek(3);
  return [active && moving.rest===1 && end===JSON.stringify(w.actors[0].displayJoints(1,w.t)),'Dáng cuối trùng khi tua'];
});

nextTest('09','Côn, dao và đốm sáng dùng được từ kịch bản tiếng Việt',()=>{
  const text='Nhân vật: Lam = côn, Đỏ = dao\nBối cảnh: Sân đá\nLam quét côn. Đỏ chém liên hoàn. Đỏ phóng đốm sáng, Lam đỡ.';
  const {script}=Screenplay.compile(text);
  const beats=script.events[0].beats;
  const ids=beats.map(b=>b.do);
  return [script.landscape==='court' && script.actors.map(a=>a.weapon).join() === 'staff,knife' &&
    ids.join()==='sSwing,nSlash,nBackSlash,nRising,throwBlade,sGuard' &&
    beats[4].spark && beats[5].with, ids.join(', ')];
});
nextTest('10','Mốc dựng dùng đồng hồ video kể cả sau slow motion',()=>{
  const script={actors:[T_ACT('A',300,RED),T_ACT('B',780,BLUE)],combat:'v2',duration:5,
    events:[{t:0,actor:'A',with:'B',action:'exchange',beats:[
      {by:'a',do:'slowmo',duration:.4,scale:.5},
      {by:'a',do:'idle',atVideo:3.2},
      {by:'b',do:'idle',atVideo:4}
    ]}]};
  const w=new World(parseScript(JSON.stringify(script)));
  while(!w.done) w.tick();
  const beats=w.beatLog.filter(b=>b.do==='idle');
  return [beats.length===2 && Math.abs(beats[0].videoT-3.2)<DT && Math.abs(beats[1].videoT-4)<DT &&
    beats[0].t < beats[0].videoT - .2, beats.map(b=>b.videoT.toFixed(2)).join(', ')];
});

nextTest('11','Hai đạo cụ chạm trên không rồi dao rơi, tua lại cho cùng kết quả',()=>{
  const script={actors:[{...T_ACT('A',280,BLUE),weapon:'staff'},{...T_ACT('B',760,RED),weapon:'knife'}],
    combat:'v2',pace:'duel',physics:'cinematic',duration:4, events:[{
      t:.2,actor:'A',with:'B',action:'exchange',beats:[{by:'a',do:'airStaffClash',gap:390,expect:'hit'}]
    }]};
  const w=new World(parseScript(JSON.stringify(script)));
  let heights=[];
  while (!w.done) {
    const airborne = w.actors.map(a=>-a.yOff);
    const dropped = w.releasedKnife;
    w.tick();
    if (!dropped && w.releasedKnife) heights=airborne;
  }
  const before=JSON.stringify([w.hitLog,w.releasedKnife]);
  w.seek(4.5);
  const knife=w.byId.B;
  return [heights.length===2 && heights.every(height=>height>95) && !beatMismatches(w).length &&
    knife.weapon==='none' && w.releasedKnife.y===knife.ground-9 &&
    before===JSON.stringify([w.hitLog,w.releasedKnife]),'Độ cao lúc chạm '+heights.map(Math.round).join(' / ')+' px'];
});

const BOARD_TEST_HEADER='| Frame | A – Côn | B – Dao | Camera / hiệu ứng |\n|---|---|---|---|\n';
nextTest('12','Biên kịch giữ dòng và bỏ qua bảng hiệu ứng hai cột',()=>{
  const text='FPS: 30\nTổng frame: 30\nMàu xanh, đỏ, đen, tím\n'+BOARD_TEST_HEADER+
    '|000–014|Đứng yên|Chạy ziczac|Toàn cảnh|\n|015–029|Khuỷu tay hơi cong, chịu lực|Khuỵu một gối|Góc 3/4|\n'+
    '| Frame | Hiệu ứng |\n|---|---|\n|000–014|Mưa|';
  const data=NextWriter.write(text),copy=JSON.stringify(data),film=NextDirector.compile(data);
  const r=film.script.board.rows;
  return [data.source===text&&copy===JSON.stringify(data)&&data.sections.length===2&&r[0].line===6&&
    r[0].moves[1]==='doubleVeer'&&r[1].moves.join()==='sGuard,oneKnee'&&r[1].warnings.length===1,r[1].moves.join()];
});
nextTest('13','Phát hiện khung thiếu, trùng và động tác chưa biết',()=>{
  let caught=0;
  for(const start of [13,16]) {
    try {NextWriter.write(BOARD_TEST_HEADER+'|0-14|Đứng yên|Đứng yên|Rộng|\n|'+start+'-29|—|—|—|')}
    catch(e) {if(e.message.includes('F15'))caught++}
  }
  const film=Screenplay.compile(BOARD_TEST_HEADER+'|0–14|Hóa thành mây|Đứng yên|Toàn cảnh|');
  const report=auditMovie(parseScript(JSON.stringify(film.script))).review;
  return [caught===2&&report.length===1&&report[0].warnings[0].includes('Hóa thành mây')&&
    film.script.events.every(e=>e.actor!=='a'),report[0].warnings.join()];
});
nextTest('14','Đồng hồ theo hình xuất và đổi hướng hai lần khi tua',()=>{
  const film=Screenplay.compile('FPS: 25\n'+BOARD_TEST_HEADER+
    '|0–24|Đứng yên|Chạy ziczac|Toàn cảnh|\n|25–49|Đứng yên|Đứng yên|Giữ cả hai|');
  const w=new World(parseScript(JSON.stringify(film.script)));
  const x=[];
  while(!w.done) {w.tick();if([1,17,31,58].includes(w.frame))x.push(w.byId.b.x)}
  const end=JSON.stringify(w.actors.map(a=>a.J));
  w.seek(2);
  return [w.frame===120&&w.boardLog[1].frame===25&&x[0]>x[1]&&x[1]<x[2]&&x[2]>x[3]&&
    end===JSON.stringify(w.actors.map(a=>a.J)),x.map(Math.round).join(' → ')];
});
nextTest('15','Kiểm phản ứng khác ý đồ cả khi chưa đặt expect',()=>{
  const w={sc:{fps:30},exchanges:[{id:1,i:2,beats:[{do:'x',hit:'slip'},{do:'y',hit:'block'}]}],
    hitLog:[{beat:'1:0',result:'hit',videoFrame:35},{beat:'1:1',result:'block',videoFrame:42}]};
  const issues=FrameBoard.report(w);
  return [issues.length===1&&issues[0].start===35&&issues[0].warnings[0]==='slip → hit'&&
    !beatMismatches(w).length,issues[0]?.warnings.join()];
});
nextTest('16','Từ chống tay đến khuỵu, ngước lên rồi ngồi',()=>{
  const film=Screenplay.compile(BOARD_TEST_HEADER+
    '|0–14|Đứng yên|Chống tay ngồi dậy|Giữ cả hai|\n|15–29|Đứng yên|Khuỵu một gối|Cận B|\n'+
    '|30–44|Đứng yên|Nhìn A|Rộng|\n|45–59|Đứng yên|Cúi đầu|Rộng|\n|60–74|Đứng yên|Ngồi xuống|Rộng|');
  const w=new World(parseScript(JSON.stringify(film.script)));
  w.seek(1.25);
  const b=w.byId.b,knee=b.ground-b.J.kneeB.y;
  while(!w.done)w.tick();
  return [knee>=0&&knee<8&&b.stance==='seatedRest'&&w.boardLog.length===5,
    'Gối cách nền '+Math.round(knee)+' px · '+b.stance];
});
nextTest('17','B rời sân trước A và hai vai gặp nhau đúng khoảng khung',()=>{
  const film=Screenplay.compile(BOARD_TEST_HEADER+
    '|0–14|Tiến lên|Bay lùi|Rộng|\n|15–29|Bật nhảy|Xoay giữa không trung|Tilt|\n'+
    '|30–44|Xoay người|Giữ dáng|Slow motion|\n|45–59|Đứng yên|Đạo cụ rời tay|Hit stop 5 frame|\n'+
    '|60–74|Đứng yên|Bay về phía sau|Rộng|\n|75–89|Đáp xuống|Va xuống nền|Rộng|');
  const w=new World(parseScript(JSON.stringify(film.script)));
  w.seek(.5);
  const lead=w.byId.b.yOff<-100&&w.byId.a.yOff===0;
  while(!w.done)w.tick();
  const d=w.boardDrop;
  return [lead&&d&&d.frame>=45&&d.frame<60&&Math.min(d.a,d.b)>95&&w.byId.b.weapon==='none',
    'Chạm F'+d?.frame];
});

/* chạy test: filter 'all' | 'P1' | 'P1-03' → { pass, total, lines } */
function runCombatTests(filter = 'all') {
  const list = COMBAT_TESTS.filter(T => filter === 'all' || T.id === filter || T.id.startsWith(filter + '-'));
  const lines = []; let pass = 0;
  for (const T of list) {
    const msgs = []; let ok = true;
    try {
      const sc = parseScript(JSON.stringify({ title: T.id, combat: 'v2', ...T.script }));
      const w = new World(sc), [A, B] = w.actors;
      const pend = (T.at || []).slice().sort((x, y) => x.t - y.t), acc = {};
      let g = 0;
      const due = () => { while (pend.length && w.t >= pend[0].t - 1e-9) { const c = pend.shift(); const [k, m] = c.check(w, A, B); ok = ok && !!k; msgs.push(`${k ? '✓' : '✗'} t=${c.t}: ${m}`); } };
      due();
      while (!w.done && g++ < 100000) { w.tick(); if (w.freeze > 0) continue; if (T.each) T.each(w, A, B, acc); due(); }
      due();
      if (pend.length) { ok = false; msgs.push(`✗ ${pend.length} mốc kiểm tra không tới được`); }
      if (T.end) { const [k, m] = T.end(w, acc); ok = ok && !!k; msgs.push(`${k ? '✓' : '✗'} cuối: ${m}`); }
    } catch (e) { ok = false; msgs.push('✗ LỖI: ' + e.message); }
    if (ok) pass++;
    lines.push(`${ok ? 'PASS' : 'FAIL'} ${T.id} ${T.name}`, ...msgs.map(s => '    ' + s));
  }
  return { pass, total: list.length, lines };
}
