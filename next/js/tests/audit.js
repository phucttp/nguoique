'use strict';
/* Stickman Shorts Engine — audit.js: chạy hết kịch bản và ghi lỗi */

// #audit → chạy hết kịch bản, ghi các lỗi HƯỚNG (ra đòn không quay về mục tiêu / đứng quay lưng đối thủ)
function auditMovie(sc) {
  const W2 = new World(sc), bad = []; let guard = 0; W2.auditLog = bad;
  const air = {}, ov = { n: 0 };
  while (!W2.done && guard++ < 200000) {
    W2.tick();
    if (W2.step % 6 === 0) (W2.posLog || (W2.posLog = [])).push([+W2.t.toFixed(2), ...W2.actors.map(a => [Math.round(a.x), Math.round(a.yOff || 0), Math.sign(a.fx), a.motion ? (a.motion.def ? a.motion.def.key : a.motion.ev && (a.motion.ev.src || a.motion.ev.action) || a.motion.type) : (a.koPant ? 'PANT' : a.stance), Math.round(a.slideV || 0), a.phys ? Math.round(a.phys.vx) : null])]);
    if (W2.freeze > 0) continue;
    for (const a of W2.actors) {
      const mv = a.motion, f = Math.sign(a.fx);
      if (mv && mv.ev && mv.ev.target && W2.byId[mv.ev.target] && !mv.throwPartner && !(mv.def && mv.def.yaw)) {   // đòn xoay (yaw): quay lưng giữa chừng là chủ ý   // đòn quăng: quay lưng là chủ ý
        const T = W2.byId[mv.ev.target], p = (W2.t - mv.start) / mv.dur, want = Math.sign(T.x - a.x);
        if (p > 0.15 && p < 0.7 && Math.abs(T.x - a.x) > 40 && f !== want) bad.push(`${W2.t.toFixed(2)} ${a.id} ${mv.def ? mv.def.key : mv.type}→${T.id} quay sai`);
      } else if (!mv && a.stance === 'stand' && Math.abs(a.fx) > 0.9) {
        const o = W2.actors.find(q => q !== a); if (o && Math.abs(o.x - a.x) > 90 && f !== Math.sign(o.x - a.x)) bad.push(`${W2.t.toFixed(2)} ${a.id} đứng quay lưng`);
      }
      // KHOẢNG CÁCH RỜI ĐẤT: đòn bay nhắm đối thủ phải giậm nhảy ở xa ≥140px (trừ giậm lên người đối thủ)
      const up = a.yOff < -25;
      if (up && !air[a.id] && mv && mv.ev && mv.ev.target && W2.byId[mv.ev.target] && !(mv.def && mv.def.vault)) {
        const gap = Math.abs(W2.byId[mv.ev.target].x - a.x);
        if (gap < 140 && !(W2.byId[mv.ev.target].yOff < -40)) bad.push(`${W2.t.toFixed(2)} ${a.id} ${mv.def ? mv.def.key : mv.ev.src || mv.type} rời đất quá gần (${Math.round(gap)}px)`);
      }
      air[a.id] = up;
      // BÁM VÀO NGƯỜI CHƯA ĐỨNG VỮNG (đang nằm / bật dậy) → không thể bế/quăng
      if (mv && mv.ev && mv.ev.follow && W2.byId[mv.ev.follow]) {
        const L = W2.byId[mv.ev.follow], lk = L.motion && L.motion.def ? L.motion.def.key : '';
        if (/^(kipUp|struggleUp|getUp)$/.test(lk) || /lie|down/i.test(L.stance)) bad.push(`${W2.t.toFixed(2)} ${a.id} bám vào ${L.id} khi ${L.id} chưa đứng vững (${lk || L.stance})`);
      }
      // GIẬT VỊ TRÍ: dịch > 60px trong 1 frame
      if (a._ax != null && Math.abs(a.x - a._ax) > 60 && !(W2._cutFrame > (a._auF ?? -1))) bad.push(`${W2.t.toFixed(2)} ${a.id} giật vị trí ${Math.round(a._ax)}→${Math.round(a.x)}`);
      a._auF = W2.frame;
      a._ax = a.x;
    }
    // CHỒNG NGƯỜI: 2 người cùng đứng, không ghép đôi, cách nhau < 80px quá 0.15s
    const [p1, p2] = W2.actors;
    const paired = q => (q.gripT != null && W2.t - q.gripT < 1.6) || q.motion && (q.motion.partner || q.motion.throwPartner || q.motion.follow || (q.motion.ev && (q.motion.ev.follow || q.motion.ev.partner)) || /thrown|carried|grapple|throwDown/.test(q.motion.def ? q.motion.def.key : ''));
    const close = W2.sc.combat === 'v2' ? (p1 && p2 && p1.J && p2.J && getDistance(p1, p2, 'body').d < -6) : (p1 && p2 && Math.abs(p1.x - p2.x) < 80);   // v2: chồng = capsule thân lồng nhau
    if (p1 && p2 && close && p1.yOff > -25 && p2.yOff > -25 && !paired(p1) && !paired(p2) && p1.stance === 'stand' && p2.stance === 'stand') {
      if (++ov.n === 9) bad.push(`${W2.t.toFixed(2)} chồng người (${Math.round(Math.abs(p1.x - p2.x))}px)`);
    } else ov.n = 0;
  }
  bad.push(...beatMismatches(W2));
  const uniq = []; let last = '';
  for (const b of bad) { const k = b.split(' ').slice(1).join(' '); if (k !== last) uniq.push(b); last = k; }
  {
    const XS = W2.exchanges || [];
    const hitBeats = [...new Set(W2.hitLog.filter(h => h.result === 'hit' && h.beat).map(h => h.beat))];
    const beats = W2.beatLog.map(b => ({
      t: +b.t.toFixed(3), videoT: b.videoT == null ? undefined : +b.videoT.toFixed(4),
      i: b.i, by: b.by, do: b.do, music: b.music,
    }));
    return {
      video: +W2.videoT.toFixed(1), nb: XS.reduce((n, X) => n + X.beats.length, 0),
      nd: XS.reduce((n, X) => n + X.i, 0), bad: uniq, beats, hitBeats, review:FrameBoard.report(W2), pos: W2.posLog || [],
      phys: W2.physLog.map(e => ({ ...e, t: +e.t.toFixed(3) })),
      contacts: W2.contactLog.map(c => ({ t: +c.t.toFixed(3), kind: c.kind, src: c.src, tgt: c.tgt, part: c.part, state: c.state, result: c.result, gap: c.gap })),
    };
  }
}
