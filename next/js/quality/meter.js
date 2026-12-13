'use strict';

// Đo chuyển động trên mô phỏng thật. Không vẽ, không đổi phim.
const MotionMeter = (() => {
  // Vận tốc px/giây, khoảng cách px. Nhân vật cao khoảng 480 px.
  const LIMIT = {
    still: 130,      // khớp nhanh nhất chậm hơn mức này là đứng yên (nhịp thở đạt khoảng 60–110)
    burst: 1500,     // khớp nhanh nhất vượt mức này là một pha bùng lực
    burstGap: .2,    // giây, hai đỉnh gần hơn thì tính một pha
    ground: 8,       // bàn chân cách nền dưới mức này là chân trụ
    slip: 45,        // chân trụ trôi nhanh hơn mức này là trượt
    snap: 95,        // một khớp đổi vận tốc quá mức này trong một bước là giật
  };
  const JOINTS = ['pelvis','neck','head','handF','handB','kneeF','kneeB','footF','footB'];
  const cutsOnPurpose = new Set(['knifeSlipIn','slideLow','skidStop','floatBack','roll','shoulderRoll','sweep','spinSweep']);
  const round = (x,n=1) => +x.toFixed(n);

  function strikeInfo(m) {
    if (!m?.def || m.def.guard || m.def.victim) return null;
    const key = m.def.mocap ? m.ev?.src : m.def.key;
    return commitInfo(key, m.def, m.def.mocap) ? key : null;
  }

  function measure(sc, from = 0, to = Infinity) {
    const w = new World(sc), P = new Map(), strikes = [];
    for (const a of w.actors) P.set(a, {frames:0,still:0,ground:0,slip:0,slipPx:0,snaps:0,peaks:[],last:null,v:null,motion:null});
    let frames = 0, gap = 0, tall = 0, frozen = 0;
    while (!w.done) {
      const freeze = w.freeze, step = w.step;
      w.tick();
      const t = w.videoT, inside = t >= from && t < to;
      if (inside) {
        frames++;
        gap += Math.abs(w.actors[0].x - w.actors.at(-1).x);
        tall += 480 * w.cam.zoom / H;
      }
      if (freeze || w.step === step) { if (inside) frozen++; continue; }
      for (const a of w.actors) {
        const s = P.get(a), J = a.J, jumpCut = w._cutFrame === w.frame;
        const key = a.motion !== s.motion && strikeInfo(a.motion);
        s.motion = a.motion;
        if (key && inside) strikes.push({t:round(t,2), actor:a.id, key, tag:a.motion.ev?._beat, target:!!a.motion.ev?.hit});
        if (s.last && !jumpCut) {
          const v = {};
          let top = 0, jolt = 0;
          for (const k of JOINTS) {
            v[k] = {x:J[k].x-s.last[k].x, y:J[k].y-s.last[k].y};
            top = Math.max(top, Math.hypot(v[k].x,v[k].y)/DT);
            if (s.v) jolt = Math.max(jolt, Math.hypot(v[k].x-s.v[k].x, v[k].y-s.v[k].y));
          }
          if (inside) {
            s.frames++;
            if (top < LIMIT.still) s.still++;
            if (jolt > LIMIT.snap) s.snaps++;
            if (top > LIMIT.burst) {
              const p = s.peaks.at(-1);
              if (!p || t - p.t > LIMIT.burstGap) s.peaks.push({t,top,end:t});
              else { p.t = t; p.top = Math.max(p.top, top); }
            }
            const name = a.motion?.def?.key || a.motion?.type;
            if (!cutsOnPurpose.has(name) && !a.phys && !a.slideV) for (const f of ['footF','footB']) {
              if (a.ground - J[f].y > LIMIT.ground || a.ground - s.last[f].y > LIMIT.ground) continue;
              s.ground++;
              const d = Math.abs(v[f].x);
              if (d / DT > LIMIT.slip) { s.slip++; s.slipPx += d; }
            }
          }
          s.v = v;
        } else s.v = null;
        s.last = {};
        for (const k of JOINTS) s.last[k] = {x:J[k].x, y:J[k].y};
      }
    }
    const inside = x => x >= from && x < to;
    const hits = w.hitLog.filter(h => inside((h.videoFrame ?? 0) / w.sc.fps));
    const results = {};
    for (const h of hits) results[h.result || 'hit'] = (results[h.result || 'hit'] || 0) + 1;
    const beats = [...P.values()].flatMap(s => s.peaks.map(p => p.end)).sort((a,b) => a-b);
    const gaps = beats.slice(1).map((x,i) => x-beats[i]).filter(x => x > .05);
    const mean = gaps.reduce((s,x) => s+x,0) / (gaps.length || 1);
    const spread = Math.sqrt(gaps.reduce((s,x) => s+(x-mean)**2,0) / (gaps.length || 1));
    return {
      seconds: round(frames*DT,2), frozen: round(100*frozen/(frames||1)),
      actors: w.actors.map(a => {
        const s = P.get(a), sec = s.frames*DT || 1;
        return {id:a.id, still:round(100*s.still/(s.frames||1)), slip:round(100*s.slip/(s.ground||1)),
          slipPx:Math.round(s.slipPx/sec), snaps:round(s.snaps/sec,2), bursts:round(s.peaks.length/sec,2)};
      }),
      rhythm: round(mean ? spread/mean : 0,2),
      strikes: strikes.length, answered: strikes.filter(s => s.target).length, results,
      gap: Math.round(gap/(frames||1)), tall: round(100*tall/(frames||1)), list: strikes,
    };
  }
  return {measure, LIMIT};
})();
