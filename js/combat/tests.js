/* ================= combat/tests.js — bộ test combat chạy TRÊN ENGINE =================
   Mỗi test = 1 kịch bản nhỏ (combat:'v2') + các mốc kiểm tra theo thời gian kịch bản + kiểm tra cuối.
   Chạy: index.html#test=all  (hoặc #test=P1, #test=P1-03) · headless: python tools/test_combat.py
   Mốc t = 0 được kiểm tra TRƯỚC frame đầu (tư thế ban đầu đã giải). */

const T_ACT = (id, x, color, extra = {}) => ({ id, x, y: 1400, color, weapon: 'none', ...extra });
const BLUE = '#00d2ff', RED = '#ff3b3b';
const near = (v, want, tol) => Math.abs(v - want) <= tol;
const r0 = v => Math.round(v);
const outcomes = (w, id) => w.hitLog.filter(e => e.a === id && e.result !== 'ignored');
const fmt = o => o.length ? o.map(e => (e.strike ? `[${e.strike} tip ${JSON.stringify(e.tip)} đầu ${JSON.stringify(e.head)} chạm ${e.x},${e.y}] ` : '') + e.result + (e.region ? ' ' + e.region : '') + (e.part ? '/' + e.part : '') + (e.dodge ? ' (' + e.dodge + ')' : '')).join(', ') : 'không có';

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
];

/* chạy test: filter 'all' | 'P1' | 'P1-03' → { pass, total, lines } */
function runCombatTests(filter = 'all') {
  const list = COMBAT_TESTS.filter(T => filter === 'all' || T.id === filter || T.id.startsWith(filter + '-'));
  const lines = []; let pass = 0;
  for (const T of list) {
    const msgs = []; let ok = true;
    try {
      const sc = parseScript(JSON.stringify({ title: T.id, combat: 'v2', ...T.script }));
      const w = new World(sc), [A, B] = w.actors;
      const pend = (T.at || []).slice().sort((x, y) => x.t - y.t);
      let g = 0;
      const due = () => { while (pend.length && w.t >= pend[0].t - 1e-9) { const c = pend.shift(); const [k, m] = c.check(w, A, B); ok = ok && !!k; msgs.push(`${k ? '✓' : '✗'} t=${c.t}: ${m}`); } };
      due();
      while (!w.done && g++ < 100000) { w.tick(); if (w.freeze > 0) continue; due(); }
      due();
      if (pend.length) { ok = false; msgs.push(`✗ ${pend.length} mốc kiểm tra không tới được`); }
      if (T.end) { const [k, m] = T.end(w); ok = ok && !!k; msgs.push(`${k ? '✓' : '✗'} cuối: ${m}`); }
    } catch (e) { ok = false; msgs.push('✗ LỖI: ' + e.message); }
    if (ok) pass++;
    lines.push(`${ok ? 'PASS' : 'FAIL'} ${T.id} ${T.name}`, ...msgs.map(s => '    ' + s));
  }
  return { pass, total: list.length, lines };
}
