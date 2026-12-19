'use strict';

// Dòng chuyển động liên tục (thử nghiệm): cả trận là một dải mốc cho từng phần thân, đi xuyên qua mốc chứ không dừng ở mốc.
// Chỉ chạy khi kịch bản có `flow`. Phim cũ không đi qua đây.
// Mốc của một người: {t, x, y, H, l, hd, hF:[x,y], hB:[x,y], fF:[x,y], fB:[x,y], w, f, r, face}. Thiếu mục nào thì dây đó đi thẳng tới mốc sau.
//   y, fF[1], fB[1] tính lên trên; hF, hB tính từ vai, y xuống dưới như MOVES; w là góc vũ khí, không cần quy về một vòng.
const Flow = (() => {
  const SCALARS = ['x','y','H','l','hd','w','f','r','v','z','q','nhin','duoi','goi'],   // v: góc đao tay sau, z: lùi vào hậu cảnh bao nhiêu px, q: côn xoay trong mặt phẳng nằm ngang (dương là chĩa ra hậu cảnh); nhin: 1 là mắt khóa vào đối thủ dù người xoay lưng hay ngả, lúc đang quay lưng đi thì chỉ thấy gáy; goi: 1 là gối chân sau gập ngược lại, cho cú đá ra phía lưng; duoi: 1 là lưng duỗi thẳng, không cong theo độ ngả
     PAIRS = ['hF','hB','fF','fB'];
  // Trễ theo bộ phận, giây: hông đi trước, đầu và tay thả lỏng theo sau, nên không bao giờ cả người cùng tới đích một lúc.
  const LAG = {H:-.012, l:0, hd:.04, hB:.045, r:0};
  const SPIN = .52;                                // côn quay tối đa 30 độ mỗi khung, nhanh hơn thì mắt không theo kịp đường côn (DC-21)
  const SPIN_LIEN = .42;                           // phim `lien`: tối đa 24 độ mỗi khung
  const STEP = {time:.125, far:62, reach:246, run:800, knee:[46,92]};   // run: nhanh hơn chừng này px/giây là chạy, được có lúc hai chân cùng rời sàn nhưng gối phải nhấc cao (knee)
  const MEET_MAX = 40;                // px mỗi khung, lực kéo tay về điểm chạm đổi tối đa bấy nhiêu
  const REACH = .075;                  // giây quanh điểm chạm mà hai vũ khí được kéo về đúng một chỗ
  const THICK = 1.28;
  const SKID = 19;                     // px mỗi bước lúc mới bị đẩy lùi, giảm dần về 0 trong .12 giây

  /* ---------- đường cong qua các mốc ---------- */
  // Hermite, vận tốc nối liền ở mọi mốc, không vọt quá mốc.
  const DON = {vao:{w:1.7, hF:1.3, hB:1.3, H:1.4, l:1.4, hd:1.4, q:1.5}, gan:.035};   // chỉ côn, tay, thân trên; x và chân không (chân trụ trượt)   // mốc đòn: vào mốc tăng tốc (tiếp tuyến = vao lần độ dốc), chạm lúc nhanh nhất, ra mốc không hãm về 0 (DC-24)
  function track(keys,get,hit,vao=1.7,cap=Infinity) {
    const P = keys.filter(k => get(k) != null).map(k => [k.t,get(k),k]);
    if (!P.length) return null;
    const m = P.map((p,i) => {
      const a = P[i-1], b = P[i+1];
      if (!a || !b) return 0;
      const d0 = (p[1]-a[1])/(p[0]-a[0]), d1 = (b[1]-p[1])/(b[0]-p[0]);
      if (d0*d1 <= 0) return 0;
      const h0 = p[0]-a[0], h1 = b[0]-p[0], v = (d0*h1+d1*h0)/(h0+h1);
      return Math.sign(v)*Math.min(Math.abs(v),3*Math.abs(d0),3*Math.abs(d1));
    });
    const mi = m.slice(), mo = m.slice();   // tiếp tuyến vào và ra riêng ở mốc đòn
    if (hit) P.forEach((p,i) => {
      const a = P[i-1], b = P[i+1]; if (!a || !hit.has(p[2])) return;
      const d0 = (p[1]-a[1])/(p[0]-a[0]); if (!d0) return;
      const d1 = b ? (b[1]-p[1])/(b[0]-p[0]) : 0;
      // đoạn vào đòn không được nhanh quá trần SPIN ở bất cứ chỗ nào, kẻo bị ghìm rồi tới trễ điểm chạm; đòn quá to thì giữ đường cũ
      const h = p[0]-a[0], top = m1 => { let v = 0; for (let u = 0; u <= 1; u += .05) v = Math.max(v,Math.abs(((6*u*u-6*u)*a[1]+(3*u*u-4*u+1)*h*mo[i-1]+(6*u-6*u*u)*p[1]+(3*u*u-2*u)*h*m1)/h)); return v; };
      let e = vao*Math.abs(d0);
      for (let k = 0; k < 24 && e > Math.abs(m[i]) && top(Math.sign(d0)*e) > cap; k++) e *= .92;   // tối đa 24 lần (còn ~13%), không thì kẹt mãi khi tiếp tuyến cũ bằng 0
      e = Math.max(e,Math.abs(m[i]));
      mi[i] = Math.sign(d0)*e;
      mo[i] = d0*d1 > 0 ? Math.sign(d1)*Math.min(e,3*Math.abs(d1)) : 0;
    });
    let i = 0;
    return t => {
      if (t <= P[0][0]) return P[0][1];
      if (t >= P.at(-1)[0]) return P.at(-1)[1];
      while (i > 0 && P[i][0] > t) i--;
      while (P[i+1][0] < t) i++;
      const h = P[i+1][0]-P[i][0], u = (t-P[i][0])/h, u2 = u*u, u3 = u2*u;
      return (2*u3-3*u2+1)*P[i][1]+(u3-2*u2+u)*h*mo[i]+(3*u2-2*u3)*P[i+1][1]+(u3-u2)*h*mi[i+1];
    };
  }
  // `flow.lien`: làm liền đường đi của tay và vũ khí (DC-45). Lấy trung bình quanh mỗi lúc nên không còn khựng rồi phóng ở từng mốc; đúng lúc chạm thì vẫn qua đúng giá trị của mốc.
  const LIEN = {rong:.06, neo:.11, k:[.06,.14,.2,.2,.2,.14,.06]};
  function lien(f,neo) {
    if (!f) return f;
    const g = t => { let v = 0; for (let i = 0; i < 7; i++) v += LIEN.k[i]*f(t+(i-3)/3*LIEN.rong); return v; }, N = neo.map(t => [t,f(t)-g(t)]).filter(q => Math.abs(q[1]) > 1e-4);
    return t => { let v = g(t), tu = 0, mau = 0; for (const [m,d] of N) { const u = 1-Math.abs(t-m)/LIEN.neo; if (u > 0) { const e = u*u*(3-2*u); tu += e*e*d; mau += e; } } return mau ? v+tu/Math.max(mau,1e-6) : v; };
  }
  function build(w) {
    const T = {};
    for (const a of w.actors) {
      const keys = w.sc.flow[a.id], o = T[a.id] = {faces:keys.filter(k => k.face), feet:{F:null,B:null}, pos:{}};
      // mốc đòn: mốc gần nhất quanh lúc chạm (contacts) hay quanh tiếng vụt + .04 (đòn hụt)
      const hit = new Set();
      for (const t of [...w.sc.flow.contacts.filter(c => c.by === a.id).map(c => c.t),...(w.sc.flow.cues || []).filter(c => c.by === a.id && c.sfx === 'slash').map(c => c.t+.04)]) {
        let best = null; for (const q of keys) if (Math.abs(q.t-t) <= DON.gan && (q.w != null || q.hF) && (!best || Math.abs(q.t-t) < Math.abs(best.t-t))) best = q;
        if (best) hit.add(best);
      }
      for (const k of SCALARS) o[k] = track(keys,q => q[k],DON.vao[k] && hit,DON.vao[k],k === 'w' ? SPIN*60*.95 : Infinity);
      for (const k of PAIRS) for (const i of [0,1]) o[k+i] = track(keys,q => q[k]?.[i],DON.vao[k] && hit,DON.vao[k]);
      if (w.sc.flow.lien) { const neo = [...new Set(w.sc.flow.contacts.filter(c => c.by === a.id).map(c => c.t))]; for (const k of ['w','v','hF0','hF1','hB0','hB1']) o[k] = lien(o[k],neo); }
    }
    return T;
  }
  /* ---------- mềm (`flow.mem`, DC-97) ----------
     Mốc chỉ là dáng then chốt, đoạn giữa hai mốc phải có thứ tự: hông đi trước, lưng theo, tay rồi tới đầu. Trễ thêm chừng này giây ngoài LAG.
     Quanh lúc chính mình ra đòn, dính đòn hay đang nắm nhau thì trả về đúng mốc, nên điểm chạm không lệch.
     keo: thân tăng tốc thì lưng bị bỏ lại, hãm lại thì lưng đổ tới. mem: true, hoặc {hB:.07, ...} để chỉnh riêng cho một phim. */
  const MEM = {H:-.018, l:.012, hd:.06, hF:.02, hB:.07, keo:1.5e-5, tran:.13, vao:.17, ra:.13};
  function mem(w,a,K) {
    if (!w.sc.flow.mem || a.yOff < -6) return a._mem = 0;
    const t = w.t, gan = (n,vao,ra) => { const u = n < 0 ? clamp01(1+n/vao) : clamp01(1-n/ra); return u*u*(3-2*u); };
    let e = 0; for (const c of w.sc.flow.contacts) e = Math.max(e,gan(t-c.t,c.by === a.id ? MEM.vao : .06,MEM.ra));
    for (const g of w.sc.flow.grips || []) e = Math.max(e,clamp01(Math.min((t-g.t0)/.1+1,(g.t1-t)/.1+1)));
    const dich = 1-e; a._mem = (a._mem ?? 0)+clamp(dich-(a._mem ?? 0),-.14,.07);      // rời đất rồi đáp xuống thì tăng dần, không nhảy
    return a._mem;
  }
  const at = (T,k,t) => T[k] ? T[k](t-(LAG[k.slice(0,k.length-(PAIRS.includes(k.slice(0,-1)) ? 1 : 0))] || 0)) : 0;

  /* ---------- chân bám đất ---------- */
  // Chân đứng giữ nguyên chỗ trên sàn. Thân đi quá xa thì nhấc lên bước tới nơi thân sắp đến.
  function foot(w,a,T,side,wish,ahead,free) {
    const s = T.feet[side] ||= {x:wish.x, y:wish.y}, other = T.feet[side === 'F' ? 'B' : 'F'], J = a.J, dt = DT;
    if (free) { s.swing = null; s.x = wish.x; s.y = wish.y; s.air = true; return; }
    if (s.air) { s.air = false; s.x = wish.x; s.swing = null; }
    // Vừa dính đòn vào thân: hai chân cày lùi trên sàn, chưa bước.
    if (a._skid && w.t-a._skid.t < .12) { s.swing = null; s.y = a.ground; s.x += a._skid.dir*SKID*(1-(w.t-a._skid.t)/.12); return; }
    if (s.swing) {
      const g = s.swing; g.u = Math.min(1,g.u+dt/g.time);
      const e = g.u*g.u*(3-2*g.u); g.to += (ahead(1-g.u)-g.to)*.35;
      s.x = g.from+(g.to-g.from)*e; s.y = a.ground-Math.sin(Math.PI*g.u)*g.lift;
      if (g.u >= 1) s.swing = null;
      return;
    }
    s.y = a.ground;
    const b = a._brace;
    if (b && b.e > .05) {
      // Trước lúc chạm thì lướt chân vào thế tấn. Chạm rồi thì bàn chân cày theo người.
      const f = a.fTarget, hip = J.pelvis.y-a.ground, to = a.x+f*(side === 'F' ? BRACE.front : -Math.sqrt(Math.max(0,BRACE.leg**2-hip*hip)));
      if (b.hit || Math.abs(to-s.x) > 14) { s.x += (to-s.x)*(b.hit ? .6 : .34); s.swing = null; return; }
    }
    // flow.tan: lệch chừng này px đã bước lại cho đúng thế tấn. Không ghi thì 62 px như cũ, đổi tấn gần là chân đứng ì và gối quỵ xuống.
    // Bước lần lượt: chân kia còn trên không thì chân này đứng trụ, kể cả lúc chỉ đổi thế tấn. Nhìn trước chỗ thân sắp tới nên bước được sớm, không dồn hai chân vào một lúc.
    const to = ahead(1), off = Math.max(Math.abs(s.x-wish.x),Math.abs(s.x-to)), hip = Math.hypot(s.x-J.pelvis.x,s.y-J.pelvis.y), v = Math.abs(ahead(1,true)-ahead(0,true))/STEP.time, run = clamp01((v-STEP.run*.6)/(STEP.run*.8));
    const lan = other ? Math.abs(other.x-(other.want ?? other.x)) : 0; s.want = to;
    if (other?.swing ? run > .5 && other.swing.u > .45 || hip > STEP.reach+8 && other.swing.u > .7 || hip > STEP.reach+45 : off > (w.sc.flow.tan || STEP.far) && !(lan > off+20 && lan > STEP.far) || hip > STEP.reach) {
      const gap = Math.abs(to-s.x); if (gap < 12) return;
      s.swing = {u:0, from:s.x, to, time:lerp(STEP.time,.1,Math.max(run,clamp01((lan-STEP.far)/80))), lift:Math.max(w.sc.flow.khop ? clamp(gap*.36,30,74) : clamp(gap*.22,14,58),lerp(0,lerp(STEP.knee[0],STEP.knee[1],clamp01((v-STEP.run)/1200)),run))};
    }
  }

  // Gối và khuỷu gập theo hướng mặt. Đang xoay người thì đi qua giữa, chi ngắn lại như nhìn từ trước, không lật khớp trong một khung.
  function bend(a,end,to) {
    if (!LIMB_CHAIN[end]) {                                              // đánh bằng gối hoặc chỏ: dời khớp đó và cả đoạn chi phía ngoài một quãng ngắn. Húc vai thì cả người tự lao tới.
      const tip = /^knee/.test(end) ? end.replace('knee','foot') : /^elbow/.test(end) ? end.replace('elbow','hand') : null; if (!tip) return;
      const P = a.J[end], d = Math.hypot(to.x-P.x,to.y-P.y) || 1, k = Math.min(1,34/d), q = a.J[tip], dx = (to.x-P.x)*k, dy = (to.y-P.y)*k;
      a.J[end] = {x:P.x+dx, y:P.y+dy}; a.J[tip] = {x:q.x+dx, y:q.y+dy}; return;
    }
    const J = a.J, [root,mid,l1,l2] = LIMB_CHAIN[end], R = J[root], way = /foot/.test(end) ? -1 : 1;
    const p = ik2(R.x,R.y,to.x,to.y,l1,l2,way), q = ik2(R.x,R.y,to.x,to.y,l1,l2,-way), k0 = clamp01(.5+a.fx*.62), k = end === 'footB' && a._goi ? lerp(k0,1-k0,a._goi) : k0;
    J[mid] = {x:lerp(q.j.x,p.j.x,k), y:lerp(q.j.y,p.j.y,k)}; J[end] = p.e;
  }

  // Tấn thấp, chân sau duỗi xa thì gối chìm dưới sàn (DC-61): gối tì lên mặt sàn, hông và bàn chân giữ nguyên.
  function goiSan(a) {
    const san = a.ground-9; if (a.J.pelvis.y >= san) return;
    for (const k of ['kneeF','kneeB']) { const K = a.J[k]; if (K && K.y > san-30) a.J[k] = {...K, y:san-30*Math.exp(-(K.y-san+30)/30)}; }
  }

  // `flow.khop` (DC-102): quay mặt thì khuỷu và gối phải đi qua giữa rồi mới sang bên kia, không lật trong một khung; bàn tay bàn chân bị dời đột ngột thì giữ phần lệch lại và cho tan dần (inertialization).
  // lat: px mỗi bước khớp giữa được đổi bên. nhay: px mỗi bước (so với hông) trở lên là nhảy chứ không phải vung. tan: giây phần lệch tan. Đúng lúc chạm thì phần lệch bằng 0 nên điểm chạm không đổi.
  // Bước chân cũng nhấc cao hơn (foot): nhấc 14 px mà dời cả trăm px thì nhìn như trượt patin dù bàn chân trụ đứng yên.
  const KHOP = {lat:26, nhay:64, tan:.035, cham:.07, khuyu:.66};   // khuyu: rad mỗi bước khuỷu được quét quanh vai; bàn tay lướt sát vai thì khuỷu quét nửa vòng trong một khung nếu không chặn
  function khop(w,a) {
    const J = a.J, P = J.pelvis, S = a._khop, rot = a.pose.rot, moi = !S || w.t < S.t || w.t-S.t > .05, N = a._khop = {t:w.t, rot, chi:{}};
    const quay = !moi && Math.abs(Math.atan2(Math.sin(rot-S.rot),Math.cos(rot-S.rot))) > .09, nam = (w.sc.flow.grips || []).some(q => w.t > q.t0-.1 && w.t < q.t1);
    for (const end of ['footF','footB','handF','handB']) {
      const [root,mid,l1,l2] = LIMB_CHAIN[end], R = J[root], E = J[end], M = J[mid], cu = S?.chi[end];
      const side = (A,B,C) => { const d = Math.hypot(B.x-A.x,B.y-A.y) || 1; return ((B.x-A.x)*(C.y-A.y)-(B.y-A.y)*(C.x-A.x))/d; };
      let h = side(R,E,M), lech = {x:0,y:0}, T = E; const rel = {x:E.x-P.x, y:E.y-P.y}, san = /foot/.test(end) && E.y > a.ground-10;
      if (cu && !nam) {
        lech = {x:cu.lech.x*Math.exp(-DT/KHOP.tan), y:cu.lech.y*Math.exp(-DT/KHOP.tan)};
        const dx = rel.x-cu.rel.x, dy = rel.y-cu.rel.y, d = Math.hypot(dx,dy);
        if (d > KHOP.nhay && !quay && !san) { const k = 1-KHOP.nhay/d; lech.x -= dx*k; lech.y -= dy*k; }
        let e = 1; for (const c of w.sc.flow.contacts) if ((c.by === a.id ? c.part || 'handF' : c.to) === end) e = Math.min(e,clamp01(Math.abs(w.t-c.t)/KHOP.cham));
        lech.x *= e; lech.y = san ? Math.min(0,lech.y*e) : lech.y*e;
        if (Math.hypot(lech.x,lech.y) > 1) {
          const q = ik2(R.x,R.y,E.x+lech.x,Math.min(E.y+lech.y,a.ground),l1,l2,h >= 0 ? 1 : -1), k = Math.abs(h)/Math.max(1,Math.abs(side(R,q.e,q.j)));
          T = q.e; const u = T.x-R.x, v = T.y-R.y, n = Math.hypot(u,v) || 1, g = side(R,T,q.j)*Math.min(1,k), t = ((q.j.x-R.x)*u+(q.j.y-R.y)*v)/n; J[end] = T; J[mid] = {x:R.x+u/n*t-v/n*g, y:R.y+v/n*t+u/n*g}; h = g;
        }
        const lat = h*cu.h < 0 && Math.abs(h)+Math.abs(cu.h) > KHOP.lat || cu.lat;
        if (lat && Math.abs(h-cu.h) > KHOP.lat) {                          // đang đổi bên: khớp giữa trượt qua đường nối hai đầu
          const g = cu.h+Math.sign(h-cu.h)*KHOP.lat, u = T.x-R.x, v = T.y-R.y, n = Math.hypot(u,v) || 1, m = J[mid], t = ((m.x-R.x)*u+(m.y-R.y)*v)/n;
          J[mid] = {x:R.x+u/n*t-v/n*g, y:R.y+v/n*t+u/n*g}; N.chi[end] = {h:g, rel, lech, lat:true}; continue;
        }
      }
      N.chi[end] = {h, rel, lech, lat:false};
    }
    for (const end of ['handF','handB']) {
      const [root,mid] = LIMB_CHAIN[end], R = J[root], M = J[mid], E = J[end], cu = S?.chi[end]?.m, x = M.x-R.x, y = M.y-R.y;
      if (cu && !quay) {
        const g0 = Math.atan2(cu.y,cu.x), d = Math.atan2(y,x)-g0, g = Math.atan2(Math.sin(d),Math.cos(d));
        if (Math.abs(g) > KHOP.khuyu && Math.hypot(x,y) > 40 && Math.hypot(cu.x,cu.y) > 40) {
          const L = Math.hypot(x,y), n = g0+Math.sign(g)*KHOP.khuyu; J[mid] = {x:R.x+Math.cos(n)*L, y:R.y+Math.sin(n)*L};
          const u = E.x-R.x, v = E.y-R.y; N.chi[end].h = (u*(J[mid].y-R.y)-v*(J[mid].x-R.x))/(Math.hypot(u,v) || 1);
        }
      }
      N.chi[end].m = {x:J[mid].x-R.x, y:J[mid].y-R.y};
    }
  }

  // Lưng cong theo độ cúi và theo đà, cổ đi tiếp hướng của lưng trên. Đầu nhỏ hơn và tách khỏi vai để đọc được dáng.
  const NECK = 32, HEAD = .84;
  // `flow.lung` (DC-100): lưng có đà riêng thay vì là một phần cố định của độ ngả. Thân vọt tới thì lưng trên bị bỏ lại, hãm thì cuộn tới, hông sụp thì lưng tròn lại, rồi lắng xuống bằng lò xo.
  // true, hoặc {a:1,b:1} để chỉnh riêng từng người. Chỉ đổi đường cong lưng và đầu, vai và tay chân không dời nên điểm chạm không lệch.
  const LUNG = {hz:3.1, tat:.36, nen:.1, ngam:.6, theo:1.1, keo:5.5e-5, sup:5.5e-4, tho:.045, tran:.8};
  function lung(w,a,K,c,lean,before) {
    const k = w.sc.flow.lung === true ? 1 : w.sc.flow.lung?.[a.id] || 0; if (!k) return c;
    const t = w.t, S = a._lung ||= {}, moi = S.t == null || t < S.t || t-S.t > .2, dt = moi ? 0 : t-S.t; S.t = t;
    const tan = a.yOff > -6 ? 1 : 0, sup = (at(K,'H',t-.05)-at(K,'H',t+.03))/.08, o = 2*Math.PI*LUNG.hz;
    const dich = clamp(LUNG.nen*tan+lean*LUNG.ngam+(lean-before)*LUNG.theo+k*(-(a._gmem || 0)*a.fTarget*LUNG.keo+clamp(sup*LUNG.sup*tan,-.3,.4)+LUNG.tho*tan*Math.sin(5.4*t+(a.id === 'a' ? 0 : 1.9))),-LUNG.tran,LUNG.tran)*(1-.55*(a._duoi || 0));
    if (moi) { S.x = dich; S.v = 0; }
    else for (let i = 0; i < 2; i++) { S.v += (o*o*(dich-S.x)-2*LUNG.tat*o*S.v)*dt/2; S.x += S.v*dt/2; }
    return clamp(S.x,-.9,.9);
  }
  function spine(w,a,K,before,lean,tilt,rot) {
    const J = a.J, s = Math.sign(a.fx) || 1, stiff = 1-.65*(a._stiff || 0), c = lung(w,a,K,clamp(lean*.62+(lean-before)*.8,-.85,.85)*stiff*(1-(a._duoi || 0)),lean,before);   // người đứng thẳng thì lưng ít uốn
    a.softSpine = true; a.headK = HEAD; a.spine = c;
    const up = lean+c*.38, way = clamp(up*.8+tilt*.6+.1,up-.55,up+.55)+rot, len = NECK+DIM.headR*HEAD;
    J.head = {x:J.neck.x+Math.sin(way)*len*a.fx+Math.sin(rot)*len*(s-a.fx)*.5, y:J.neck.y-Math.cos(way)*len};
  }

  /* ---------- điểm chạm ---------- */
  const near = (G,p,lo,hi) => G.at(clamp((p.x-G.grip.x)*G.dir.x+(p.y-G.grip.y)*G.dir.y,lo ?? G.D.seg.from*.85,hi ?? G.D.seg.to*.9));
  const mix = (p,q,k) => ({x:lerp(p.x,q.x,k), y:lerp(p.y,q.y,k)});
  function striking(a,c) { return c.part && c.part !== 'weapon' ? a.J[c.part] : (c.hand === 'B' && offGeom(a) || weaponGeom(a)).at((c.s ?? weaponGeom(a).D.seg.to)*(weaponGeom(a).D.twoHand ? Math.cos(a._q || 0) : 1)); }
  const dropped = (a,c) => (!c.part || c.part === 'weapon') && !!a._lost?.[c.hand === 'B' ? 'B' : 'F'];   // đao đã rời tay thì không đánh trúng ai nữa
  const guarded = c => c.to === 'weapon' || c.to === 'cross';      // cross: đỡ bằng hai đao bắt chéo
  // điểm hai lưỡi cắt nhau
  function crossAt(o) {
    const G = weaponGeom(o), B = offGeom(o); if (!B) return G.at(G.D.seg.to*.6);
    const n = G.dir.x*B.dir.y-G.dir.y*B.dir.x, dx = B.grip.x-G.grip.x, dy = B.grip.y-G.grip.y, s = Math.abs(n) < .2 ? 100 : clamp((dx*B.dir.y-dy*B.dir.x)/n,30,G.D.seg.to);
    return G.at(s);
  }
  function meet(w) {
    for (const c of w.sc.flow.contacts) {
      const d = w.t-c.t, hold = c.hold || 0, far = d < 0 ? -d : Math.max(0,d-hold);
      if (far > REACH) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), e = .5+.5*Math.cos(Math.PI*far/REACH); if (dropped(a,c)) continue;
      const p = striking(a,c), B = o._block?.c === c ? o._block.e : 0, q = c.to === 'cross' ? crossAt(o) : c.to === 'weapon' ? mix(near(weaponGeom(o),p),near(weaponGeom(o),p,-(o._gap || 200)+70,-70),B) : c.short ? {x:o.J[c.to].x+Math.sign(a.x-o.x)*c.short, y:o.J[c.to].y+(c.low || 0)} : o.J[c.to];  // short: dừng ở mép thân, không xuyên vào giữa; low: hạ điểm chạm xuống, từ cổ 45 là ngực
      if (Math.abs(d) < DT*.6) (w.flowLog ||= []).push({t:c.t, gap:Math.round(Math.hypot(p.x-q.x,p.y-q.y)), dx:Math.round(q.x-p.x), dy:Math.round(q.y-p.y), by:c.by, dao:coDao(w,c.by) ? 1 : 0, part:c.part, hand:c.hand, f:Math.sign(a.fx) || 1, lx:Math.round(p.x-a.J[c.hand === 'B' ? 'handB' : 'handF'].x), ly:Math.round(p.y-a.J[c.hand === 'B' ? 'handB' : 'handF'].y)});   // tools/film/chinh_cham.py đọc
      const k = c.to === 'cross' ? .45 : c.to === 'weapon' ? lerp(.5,.8,B) : 1, end = c.part && c.part !== 'weapon' ? c.part : c.hand === 'B' ? 'handB' : 'handF';
      const C = {x:p.x+(q.x-p.x)*k, y:p.y+(q.y-p.y)*k};
      const M = c._mk ||= {}, kx0 = (C.x-p.x)*e, ky0 = (C.y-p.y)*e;   // lực kéo tay về điểm chạm đổi tối đa MEET_MAX px mỗi khung: vũ khí lao nhanh thì khoảng hở trước lúc chạm nhảy lớn, kéo theo nguyên thì tay giật (DC-33)
      if (M.s !== w.step) { const ox = M.x ?? 0, oy = M.y ?? 0, dl = Math.hypot(kx0-ox,ky0-oy), m = dl > MEET_MAX ? MEET_MAX/dl : 1; M.x = ox+(kx0-ox)*m; M.y = oy+(ky0-oy)*m; M.s = w.step; }
      bend(a,end,{x:a.J[end].x+M.x, y:a.J[end].y+M.y});
      if (c.to === 'weapon') {
        const v = mix(C,striking(a,c),B), m = lerp(e,e*e,B);   // người đánh với không tới thì tay đỡ đưa côn ra đón nốt
        bend(o,'handF',{x:o.J.handF.x+(v.x-q.x)*m, y:o.J.handF.y+(v.y-q.y)*m});
      }
      if (c.to === 'cross') for (const h of ['handF','handB']) bend(o,h,{x:o.J[h].x+(C.x-q.x)*e, y:o.J[h].y+(C.y-q.y)*e});
      if (d >= -DT*.5 && d <= hold && c.hold && w.step%2 === 0) w.burst(C.x,C.y,Math.atan2(-1,Math.sign(a.x-o.x)),1.2,5,['#ffffff','#ffe27a'],400,1300,.3,4);
    }
  }
  /* Rướn (DC-42): tay đã duỗi hết mà côn còn hụt thì cả thân người đánh chồm thêm c.bu = [x, y] px quanh lúc chạm, chân trên đất vẫn bám chỗ.
     Số bù do tools/film/chinh_cham_chieu.py đo: `meet` chỉ kéo tay, còn bước nắm lại côn sau đó kéo côn về vừa tầm tay nên hình lệch tới 100 px mà khe hở vẫn báo 0. */
  const RUON = {vao:.17, ra:.22};
  function ruon(w) {
    for (const a of w.actors) {
      let x = 0, y = 0;
      for (const c of w.sc.flow.contacts) if (c.bu && c.by === a.id) { const d = w.t-c.t, u = d < 0 ? clamp01(1+d/RUON.vao) : clamp01(1-d/RUON.ra), e = u*u*(3-2*u); x += c.bu[0]*e; y += c.bu[1]*e; }
      if (Math.hypot(x,y) < .5) continue;
      const F = a.yOff < -6 ? null : {footF:{...a.J.footF}, footB:{...a.J.footB}};
      for (const n in a.J) { const j = a.J[n]; if (j && typeof j.x === 'number' && n !== 'wDir' && n !== 'vDir') a.J[n] = {...j, x:j.x+x, y:j.y+y}; }
      if (F) for (const n of ['footF','footB']) bend(a,n,F[n]);
    }
    for (const g of w.flowLog || []) {                                  // khe hở thật trên hình tại khung chạm, cho công cụ canh đọc
      if (g.rx != null || Math.abs(w.t-g.t) > DT*.6) continue;
      const c = w.sc.flow.contacts.find(c => c.t === g.t && c.by === g.by && c.part === g.part && c.hand === g.hand), a = w.byId[g.by], o = w.actors.find(x => x !== a); g.rx = g.ry = 0;
      const dao = coDao(w,g.by); if (!c || c.part && c.part !== 'weapon' || c.to === 'weapon' && !dao || !weaponGeom(a).D.twoHand && !dao) continue;
      const p = striking(a,c), q = c.to === 'cross' || c.to === 'weapon' ? near(weaponGeom(o),p,weaponGeom(o).D.seg.from,weaponGeom(o).D.seg.to) : c.short ? {x:o.J[c.to].x+Math.sign(a.x-o.x)*c.short, y:o.J[c.to].y+(c.low || 0)} : o.J[c.to]; g.rx = Math.round(q.x-p.x); g.ry = Math.round(q.y-p.y);
    }
  }
  // Vệt chém cong của đao: hướng theo chuyển động 3 khung của đúng bàn tay vừa chém, cong quanh tay cầm (DC-32).
  // thep: đao chém vào côn hay đao, vệt màu thép ngắn hơn, không tia máu; trúng thịt thì đỏ, có tia máu (DC-36).
  function vetChem(w,a,c,p,ang,heavy,thep) {
    const G = weaponGeom(a), TH = a._tay || [], tk = c.hand === 'B' ? 'B' : 'F', Z1 = TH[TH.length-1], Z0 = TH[0];
    let vx = Z1 && Z0 ? Z1[tk].x-Z0[tk].x : 0, vy = Z1 && Z0 ? Z1[tk].y-Z0[tk].y : 0;
    if (Math.hypot(vx,vy) < 2) { vx = Math.cos(ang); vy = Math.sin(ang); }
    const vg = Math.atan2(vy,vx), gp = G ? G.grip : a.J.handF, nx = -Math.sin(vg), ny = Math.cos(vg), ben = Math.sign(nx*(gp.x-p.x)+ny*(gp.y-p.y)) || 1;
    const dai = thep ? (heavy ? 480 : 400) : heavy ? 400 : 300, mo = 1.0, R = dai/(2*Math.sin(mo/2)), song = thep ? .16 : heavy ? .28 : .24;
    const gon = gonFx(w); if (thep && !gon) w.ring(p.x,p.y,'#ffd35a',heavy ? 1400 : 1000,.06,heavy ? 9 : 6);   // chớp va thép ngay giao điểm
    w.particles.push({type:'chemcong', x:p.x, y:p.y, vg, ben, R, mo, day:(thep ? (heavy ? 24 : 18) : heavy ? 34 : 26)*(gon ? .6 : 1), thep, doc:gon && w.sc.flow.sect?.[a.id] === 'tinhtuc', life:song, max:song});
    if (!thep) for (let i = 0; i < (heavy ? 5 : 4); i++) { const lc = (i/((heavy ? 5 : 4)-1)-.5)*.5; w.particles.push({type:'cut', x:p.x+Math.cos(vg+lc)*30, y:p.y+Math.sin(vg+lc)*30, ang:vg+lc, L:(heavy ? 150 : 120)*(1-Math.abs(lc)), wd:10, color:'#e61919', ro:1, life:.28, max:.28}); }
    if (!thep) for (let i = 0; i < (heavy ? 9 : 6); i++) { const g = vg+(w.rng()-.5)*.8, v = 500+w.rng()*700; w.particles.push({type:'giot', x:p.x, y:p.y, vx:Math.cos(g)*v, vy:Math.sin(g)*v-200, r:5+w.rng()*4, mau:'#ff2a2a', life:.6, max:.6}); }   // giọt máu văng theo chiều lưỡi đao
  }
  /* `flow.gon`: hiệu ứng gọn cho màn hình điện thoại (DC-37). Tia mảnh và một quầng sáng nhỏ tại điểm chạm, màu theo phái, không chớp trắng cả khung;
     né trúng thì vệt vũ khí mỏng lại, chỉ còn 1-2 bóng mờ và bụi chân. Thiếu Lâm vàng cam, sóng tròn; Tinh Túc tím và lục độc, sắc mảnh, có tàn độc. */
  const MAU = {thieulam:{tia:['#ffd35a','#ff9a2e','#fff0c2'], lom:'#ffb23e', than:'#ff9a2e', mep:'#ffd68a'}, tinhtuc:{tia:['#9dff7a','#a45cff','#e6d2ff'], lom:'#8b4dff', than:'#7a35e0', mep:'#c9ffb4'}};
  const mauPhai = (w,a) => MAU[w.sc.flow.sect?.[a.id]] || {tia:['#ffffff',a.color], lom:a.color, than:a.color, mep:'#ffffff'};
  /* Phân cấp (DC-43). Cấp 3 là đòn quyết định: làm nạn nhân đổi hẳn tư thế (bay lên, rơi xuống, văng xa, quỵ). Tính từ dải mốc, không phải ghi tay; ghi `cap` ở điểm chạm thì theo số ghi.
     Hai đòn quyết định cách nhau ít nhất GIAN giây, gần hơn thì chỉ cú mạnh nhất được nổi bật. Mỗi lúc chỉ một hiệu ứng chính: quanh cú cấp 3 thì khói, tàn lửa và bóng mờ phụ nhường chỗ. */
  const GIAN = 1.15, NGUONG = 1.0;
  function capDon(w) {
    if (w._cap) return w._cap;
    const T = w._flow, L = w.sc.flow.contacts.map(c => {
      if (c.to === 'weapon' || c.power !== 'heavy') return {c, d:c.cap === 3 ? 9 : 0};
      const K = T[c.by === 'a' ? 'b' : 'a'], g = (k,u) => at(K,k,c.t+u), U = [.15,.3,.45,.6], y0 = Math.max(0,g('y',0)), bay = Math.max(...U.map(u => Math.abs(Math.max(0,g('y',u))-y0))), vang = Math.max(...U.map(u => Math.abs(g('x',u)-g('x',0)))), sum = Math.max(0,g('H',0)-Math.min(...U.map(u => g('H',u))));
      return {c, d:c.cap === 3 ? 9 : c.cap ? 0 : bay/260+vang/480+sum/150};
    });
    const M = w._cap = new Map(L.map(q => [q.c,q.c.power === 'heavy' ? 2 : 1])), chon = [];
    for (const q of L.filter(q => q.d >= NGUONG).sort((p,o) => o.d-p.d)) if (!chon.some(t => Math.abs(t-q.c.t) < GIAN)) { chon.push(q.c.t); M.set(q.c,3); }
    w._capLog = L.map(q => [q.c.t,q.c.by,q.c.to,+q.d.toFixed(2),M.get(q.c)]); return M;
  }
  const chinhGan = (w,truoc,sau,by) => { for (const [c,k] of capDon(w)) if (k === 3 && (!by || c.by === by) && w.t > c.t-truoc && w.t < c.t+sau) return c; return null; };
  const neGan = (w,a) => (w.sc.flow.ne || []).some(q => q.by !== a.id && w.t > q.t-.16 && w.t < q.t+.14) && !w.sc.flow.contacts.some(c => c.by === a.id && Math.abs(w.t-c.t) < .12);   // đòn của a đang hụt vì bên kia né
  function gonStep(w) {
    for (const a of w.actors) {
      const M = mauPhai(w,a), con = weaponGeom(a).D.twoHand, lon = chinhGan(w,.16,.14,a.id), hut = !lon && neGan(w,a);
      a._gon = con ? {col:M.than, edge:M.mep, wide:lon ? 2.5 : hut ? .8 : 1.5, fill:lon ? .55 : hut ? .07 : .32, k:lon ? 1 : hut ? .42 : .7} : {col:M.than, edge:M.mep, wide:lon ? 1.4 : hut ? .4 : .75, fill:lon ? .32 : hut ? .04 : .17, k:lon ? 1 : hut ? .45 : .85};
      const bi = chinhGan(w,0,.3); if (bi && bi.by !== a.id && w.step%4 === 0 && Math.abs(a.vx)+Math.abs(a.yOff-(a._yTruoc ?? a.yOff)) > 9) a.snapGhost();   // nạn nhân của đòn quyết định để lại vệt bóng trên đường văng
      a._yTruoc = a.yOff;
      a._daGan = w.sc.flow.contacts.some(c => c.by === a.id && /foot|knee/.test(c.part || '') && Math.abs(w.t-c.t) < .1);   // chỉ đá mới có vệt chân
    }
    for (const q of w.sc.flow.ne || []) {
      const a = w.byId[q.by], d = w.t-q.t;
      if (Math.abs(d+.07) <= DT*.51 || Math.abs(d) <= DT*.51) a.snapGhost();
      if (Math.abs(d+.05) <= DT*.51 && a.yOff > -6) w.dust(a,.6);
    }
    for (const c of w.sc.flow.contacts) if (c.power === 'heavy' && !c.quiet && Math.abs(w.t-(c.t-.1)) <= DT*.51) w.sfx('vut',w.byId[c.by],weaponGeom(w.byId[c.by]).D.twoHand && !c.part ? 1.1 : .8);   // gió rít trước lúc chạm 0,1 giây
  }
  // hướng vũ khí đang đi ngay lúc chạm: bổ xuống thì máy giật dọc, quét ngang thì giật ngang
  function huongVung(a,c,ang) {
    if (c.part && c.part !== 'weapon') return ang;
    const H = (c.hand === 'B' ? a.wtrB : a.wtr) || [], n = H.length; if (n < 3) return ang;
    const x = H[n-1].tip.x-H[n-3].tip.x, y = H[n-1].tip.y-H[n-3].tip.y; return Math.hypot(x,y) > 40 ? Math.atan2(y,x) : ang;
  }
  function tiaGon(w,a,c,p,ang,heavy,steel) {
    const M = mauPhai(w,a), tl = w.sc.flow.sect?.[a.id] === 'thieulam';
    if (capDon(w).get(c) === 3) {                                       // đòn quyết định: chùm tia dày hướng theo cú đánh, quầng lớn, sóng tròn (Thiếu Lâm) hay vệt xé (Tinh Túc)
      const sat = !!c.part || steel;                                    // đá hay bị đỡ thì hai người sát nhau: bớt tia, bỏ sóng tròn cho khỏi che dáng
      w.burst(p.x,p.y,ang,1.15,sat ? 18 : 34,sat ? M.tia : [...M.tia,'#ffffff'],1300,4600,sat ? .26 : .36,sat ? 4.2 : 5.5,1500,.9); if (!sat) w.burst(p.x,p.y,ang+Math.PI,2.4,10,M.tia,700,2200,.22,3.4,1400,.9);
      w.particles.push({type:'lom', x:p.x, y:p.y, r:sat ? 105 : 150, color:M.lom, manh:1, life:.15, max:.15});
      for (const [lc,L] of [[(w.rng()-.5)*.3,270+w.rng()*120],[.25+w.rng()*.5,120+w.rng()*130],[-.25-w.rng()*.5,120+w.rng()*130]]) w.particles.push({type:'cut', x:p.x+Math.cos(ang+lc)*L*.45, y:p.y+Math.sin(ang+lc)*L*.45, ang:ang+lc, L, wd:lc ? 9 : 17, color:M.than, life:.19, max:.19});
      if (tl && sat) return;
      if (!tl) for (let i = 0; i < 14; i++) w.particles.push({type:'ember', that:1, x:p.x, y:p.y, vx:Math.cos(ang)*420+(w.rng()-.5)*700, vy:-w.rng()*520, r:4+w.rng()*5, life:.6, max:.6, color:i%2 ? M.tia[0] : M.tia[1], g:300});
      return;
    }
    w.burst(p.x,p.y,ang,steel ? 2.2 : 1.0,heavy ? 22 : 11,steel ? [...M.tia,'#ffffff'] : M.tia,900,heavy ? 3700 : 2600,heavy ? .27 : .19,heavy ? 4.2 : 2.9,1400,.9);
    w.particles.push({type:'lom', x:p.x, y:p.y, r:heavy ? 112 : 66, color:M.lom, life:heavy ? .13 : .09, max:heavy ? .13 : .09});
    if (!tl) for (let i = 0; i < (heavy ? 4 : 2); i++) w.particles.push({type:'ember', that:1, x:p.x, y:p.y, vx:Math.cos(ang)*200+(w.rng()-.5)*420, vy:-w.rng()*260, r:3+w.rng()*3, life:.5, max:.5, color:i%2 ? M.tia[0] : M.tia[1], g:260});
  }
  function strikeFx(w) {
    const gon = gonFx(w), xuyen = !!w.sc.flow.xuyen, sang = w.sc.flow.ruc, mau = (a,cu) => sang ? mauPhai(w,a).lom : cu;      // ruc: vòng và tia lấy màu phái, không trắng lóa
    if (w.sc.flow.tiengVo) for (const c of w.sc.flow.contacts) {   // gió dồn lên rồi tắt đúng cú chạm, như video mẫu: đòn nặng 0,3 giây, đòn thường 0,2, đòn liên hoàn 0,1 (DC-129)
      const day = w.sc.flow.contacts.some(q => q !== c && q.by === c.by && q.t < c.t && c.t-q.t < .3), nang = !day && (c.power === 'heavy' || c.nang), som = nang ? .3 : day ? .1 : .2;
      const che = w.sc.flow.tietChe, thua = che && !nang && w.sc.flow.contacts.some(q => q !== c && q.t < c.t && c.t-q.t < .45);   // tietChe: gió dồn chỉ cho cú nặng và cú mở loạt, cú nhẹ nhỏ lại để cú lớn nổi lên (DC-130)
      if (!thua && Math.abs(w.t-(c.t-som)) <= DT*.51) w.sfx(nang ? 'v_gio_nang' : day ? 'v_gio_ngan' : /foot|knee/.test(c.part || '') ? 'v_gio_chan' : 'v_gio_tay',w.byId[c.by],nang ? che ? .85 : 1.1 : che ? .45 : .9);
    }
    for (const c of w.sc.flow.contacts) {
      if (Math.abs(w.t-c.t) > DT*.51 || dropped(w.byId[c.by],c)) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), p = striking(a,c), dir = Math.sign(o.x-a.x) || 1;
      const heavy = c.power === 'heavy', steel = guarded(c) && !/foot/.test(c.part || '');
      const ang = c.ang != null ? c.ang : dir > 0 ? 0 : Math.PI;
      // Hai người sát nhau thì tia và vòng sáng nhỏ lại, để còn thấy ai đánh ai (VK-07).
      const gan = Math.min(Math.hypot(a.J.head.x-o.J.head.x,a.J.head.y-o.J.head.y),Math.hypot(a.J.pelvis.x-o.J.pelvis.x,a.J.pelvis.y-o.J.pelvis.y)), nho = lerp(.65,1,clamp01((gan-150)/130))*(w.sc.flow.lua ?? 1);   // flow.lua: cỡ tia lửa và vòng sáng, nhỏ thì thấy rõ chỗ hai vũ khí gặp nhau
      if (c.quiet) w.burst(p.x,p.y,ang,1.2,6,['#ffffff'],300,900,.2,3);  // quiet: ít tia để thấy nắm tay
      else if (gon) tiaGon(w,a,c,p,ang,heavy,steel);
      else if (xuyen) { const be = w.sc.flow.phanCap && !heavy && !c.nang; w.particles.push({type:'nen', x:p.x, y:p.y, ang, r:heavy ? 150 : be ? 46 : 88, sau:guarded(c) ? 34 : be ? 44 : 70, color:mau(a,'#fff4d2'), life:heavy ? .3 : be ? .13 : .2, max:heavy ? .3 : be ? .13 : .2}); }   // phanCap: đòn nhẹ chỉ một vành nhỏ tắt nhanh, vòng lớn để dành cho đòn nặng (DC-127)
        // xuyen: sóng nén dựng đứng và tia xuyên ra sau lưng, không phủ vòng tròn lên bàn chân đang chạm (DC-108)
      else if (w.sc.flow.thuong && !steel && !c.part && c.to !== 'weapon' && c.to !== 'cross' && !weaponGeom(a).D.twoHand) w.ring(p.x,p.y,mau(a,'#fff4d2'),heavy ? 1700 : 1100,.045,heavy ? 10 : 7);   // đao trúng thịt: chỉ chớp trắng cam 2-3 khung, nhường chỗ cho vệt chém (DC-32)
      else w.burst(p.x,p.y,ang,heavy ? 1.3 : 2.2,Math.round((heavy ? 34 : 13)*nho),steel ? ['#ffd35a','#ffffff','#ffb02e'] : ['#ffffff',a.color,'#ffe27a'],500,(heavy ? 2600 : 1700)*nho,heavy ? .5 : .34,heavy ? 7 : 5);
      if (!gon && !xuyen && !c.quiet && !(w.sc.flow.thuong && !steel && !c.part && c.to !== 'weapon' && c.to !== 'cross' && !weaponGeom(a).D.twoHand)) w.ring(p.x,p.y,mau(a,'#ffffff'),(heavy ? 1500 : 800)*nho,heavy ? .13 : .13,heavy ? 8 : 4);
      const giang = heavy && !c.part && c.to !== 'weapon' && (c.to !== 'cross' || c.freeze === 5) && weaponGeom(a).D.twoHand;   // côn giáng trúng người: khựng 5 khung, đòn khác tối đa 4
      w._nan = o.id;
      w.impact(p.x,p.y,{hitstop:c.nang ? (gon ? 6 : 8) : giang ? 5 : Math.min(4,c.freeze ?? (heavy ? 4 : 1)), shake:heavy ? 24 : 9, big:heavy},a.color,heavy ? 230 : 120);
      if (w.sc.flow.thuong && steel && !c.part && !weaponGeom(a).D.twoHand) vetChem(w,a,c,p,ang,heavy,true);   // đao chém vào côn cũng để vệt chém thép, người xem thấy đường đao (DC-36)
      if (w.sc.flow.thuong && !steel && c.to !== 'weapon' && c.to !== 'cross' && o.J[c.to]) {   // flow.thuong: trúng người thì đao (sắc) để vết chém đỏ, côn hay đá (cùn) để sóng dội và vết bầm
        const G = weaponGeom(a), sac = !c.part && G && !G.D.twoHand, g = G ? Math.atan2(G.dir.y,G.dir.x) : ang;
        if (sac) {
          // vệt chém theo vector vận tốc mũi đao ở khung chạm, cong quanh tay cầm, hai đầu lố qua người (DC-32, góp ý Gemini g36)
          vetChem(w,a,c,p,ang,heavy,false);
        } else {
          if (!gon && !xuyen) for (let i = 0; i < 8; i++) w.particles.push({type:'scratch', x:p.x, y:p.y, ang:i*TAU/8+.2, L:heavy ? 190 : 120, w:heavy ? 16 : 10, color:mau(a,'#fff4d6'), life:.2, max:.2});
          if (!gon && !xuyen) w.ring(p.x,p.y,'#d8d0c0',heavy ? 1900 : 1100,.22,heavy ? 14 : 8);
          w.particles.push({type:'thuong', id:o.id, part:c.to, ang:0, L:heavy ? 34 : 24, sac:false, life:1.8, max:1.8});
        }
      }
      AutoCam.kick(w,gon ? huongVung(a,c,ang) : ang,c.kick != null ? c.kick*AutoCam.PX : heavy ? 1150 : 420);   // kick: máy giật bấy nhiêu px
      if (c.nang && gon && (capDon(w).get(c) < 3 || o.yOff < -40)) { if (o.yOff > -40) w.dust(o,1.2); }          // nặng nhưng không đổi thế: chỉ bụi. Đang trên không: không có gì dưới sàn, để dành cho lúc rơi xuống
      else if (c.nang) {                                   // nang: đòn đắt, khựng 8 khung, sóng ép sát sàn, bụi quạt theo hướng văng, nứt dưới chân người ra đòn
        if (!gon && !sang) w._white = {k:.16, at:w.frame}; if (!gon && !w.sc.flow.tiengDam) w.sfx('slam',a,1.3); if (!gon && !xuyen) w.ring(p.x,p.y,a.color,2300,.26,8); w.shake = Math.max(w.shake,30);
        if (!gon && o.ground-p.y < 330) w.particles.push({type:'shock', x:p.x, y:o.ground, r:30, vr:2100, life:.45, max:.45, color:'#ffc94d'});
        if (o.ground-p.y < 330) for (let i = 0; i < 22; i++) w.particles.push({type:'dust', x:p.x+dir*w.rng()*60, y:o.ground-4-w.rng()*30, vx:dir*(400+w.rng()*1500), vy:-w.rng()*260, r:14+w.rng()*20, life:.7, max:.7});
        if (!gon && a.yOff > -6 && w.sc.flow.sect && w.sc.flow.nutDat !== false) sectFx(w,a,'nutDat','footF');   // flow.nutDat=false: giữ khựng hình nặng của `nang` nhưng bỏ vết nứt, vì nó vẽ ra như nắm rơm vàng
      }
      if (w.sc.flow.tiengVo && !steel) {                   // mỗi loại đòn một tiếng: đấm, đấm mặt, đá, tay đỡ, đỡ đá, đòn nhấn, chỏ, KO. Chuỗi đòn liền nhau lên giọng và to dần
        const chan = /foot|knee/.test(c.part || ''), bd = guarded(c) || /^(hand|foot|elbow)/.test(c.to), N = w._noiDon ||= {}, last = N[a.id], n = last && w.t-last.t < .55 ? Math.min(5,last.n+1) : 0; N[a.id] = {t:w.t, n};
        const loai = c.sfx === 'dam_ko' ? 'v_ko' : c.part === 'elbowF' ? 'v_cho' : heavy || c.nang ? 'v_nang' : bd ? (chan ? (/^foot/.test(c.to) ? 'v_da' : 'v_do_da') : 'v_do_tay') : chan ? 'v_da' : c.to === 'neck' || c.to === 'head' ? 'v_mat' : 'v_dam';
        w.sfx(loai,a,Math.min(1.3,(heavy || c.nang ? w.sc.flow.tietChe ? .8 : 1.05 : w.sc.flow.tietChe ? .34 : .82)*(1+.06*n)*(c.sfx === 'dam_ko' || loai === 'v_cho' ? 1.25 : 1))*(c.tieng || 1));   // tieng: cú này to hơn mức chung của tietChe (DC-140)
        Object.assign(w.cues[w.cues.length-1],{so:w._soDam = (w._soDam ?? -1)+1, cao:(a.id === 'a' ? .92 : 1.07)*(1+.035*n)});
      } else if (w.sc.flow.tiengDam && !steel) {                  // tay không: mỗi cú chạm đúng một tiếng đấm thu thật, xoay vòng mẫu để hai cú liền nhau không giống nhau; Xanh trầm hơn Đỏ
        w.sfx(c.sfx || (heavy ? 'dam_nang' : guarded(c) || /^(hand|foot)/.test(c.to) ? 'dam_do' : 'dam_nhe'),a,c.vol ?? (heavy ? 1.15 : .8));
        Object.assign(w.cues[w.cues.length-1],{so:w._soDam = (w._soDam ?? -1)+1, cao:a.id === 'a' ? .9 : 1.06});
      } else w.sfx(steel ? 'clash' : heavy ? 'hit' : 'punch',a,heavy ? 1.2 : .7);
      w.hitLog.push({t:w.t, a:a.id, b:o.id, result:guarded(c) ? 'block' : 'hit', region:c.to === 'cross' ? 'weapon' : c.to});
      // Người chịu lực rung ngay ở khung chạm.
      (o._jolt ||= []).push({t:w.t, dir, k:c.nang ? 1.9 : heavy ? 1.4 : .8});
      if (w.sc.flow.feel && guarded(c) && o._brace) { const q = o.J.footB; for (let i = 0; i < 7; i++) w.particles.push({type:'dust', x:q.x+(w.rng()-.5)*24, y:o.ground-4, vx:dir*(120+w.rng()*260), vy:-w.rng()*110, r:8+w.rng()*10, life:.5, max:.5}); }
      if (w.sc.flow.feel && (c.to === 'pelvis' || c.to === 'neck') && o.yOff > -6) { o._skid = {t:w.t, dir}; w.dust(o,1); }
      if (!heavy) (a._jolt ||= []).push({t:w.t, dir:-dir, k:.35});
      if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
    }
  }

  /* ---------- điểm tì sàn ---------- */
  // `plants`: ghim đầu côn hay bàn tay vào một chỗ trên sàn trong quãng t0..t1 để thấy rõ người tì vào đó. {by, part:'weapon'|'handF'|'handB', t0, t1, x}
  function plant(w) {
    for (const a of w.actors) a._chanTruoc = (w.sc.flow.chantruoc || []).some(q => q.by === a.id && w.t >= q.t0 && w.t <= q.t1);   // chân sau đang vòng qua phía ống kính: drawActor vẽ nó đè lên thân
    for (const c of w.sc.flow.plants || []) {
      const IN = .05, e = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1));
      if (e <= 0) continue;
      const a = w.byId[c.by], J = a.J, P = {x:c.x, y:a.ground-6};
      if (c.part !== 'weapon') { bend(a,c.part,{x:lerp(J[c.part].x,P.x,e), y:lerp(J[c.part].y,P.y,e)}); continue; }
      const G = weaponGeom(a), n = Math.hypot(P.x-G.grip.x,P.y-G.grip.y) || 1, d = {x:(P.x-G.grip.x)/n, y:(P.y-G.grip.y)/n};
      bend(a,'handF',{x:lerp(J.handF.x,P.x-d.x*G.D.seg.to,e), y:lerp(J.handF.y,P.y-d.y*G.D.seg.to,e)});
      const q = {x:lerp(G.dir.x,P.x-J.handF.x,e), y:lerp(G.dir.y,P.y-J.handF.y,e)};
      if (e === 1) { const m = Math.hypot(q.x,q.y) || 1; J.wDir = {x:q.x/m, y:q.y/m}; }
      else { const m = Math.hypot(P.x-J.handF.x,P.y-J.handF.y) || 1, x = lerp(G.dir.x,(P.x-J.handF.x)/m,e), y = lerp(G.dir.y,(P.y-J.handF.y)/m,e), l = Math.hypot(x,y) || 1; J.wDir = {x:x/l, y:y/l}; }
    }
  }

  /* ---------- bám và cưỡi lên người ---------- */
  // `rides`: hông của `by` dính theo một khớp của đối thủ trong t0..t1, vào và ra trong `ease` giây. {by, to, t0, t1, dx, dy, ease}. dx tính về trước mặt đối thủ, dy lên trên.
  function ride(w,a,H) {
    for (const c of w.sc.flow.rides || []) if (c.by === a.id) {
      const IN = c.ease || .1, u = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1)), e = u*u*(3-2*u);
      if (e <= 0) continue;
      const o = w.actors.find(x => x !== a), p = o.J[c.to];
      a.x = lerp(a.x,p.x+(c.dx || 0)*(Math.sign(o.fx) || 1),e); a.yOff = -lerp(-a.yOff,Math.max(0,a.ground-p.y+(c.dy || 0)-H),e);
    }
  }
  // `grips`: bàn tay hay bàn chân của `by` bám vào khớp hoặc vũ khí đối thủ. {by, part, to, s, t0, t1}. Không tính là đòn.
  function hold(w) {
    for (const c of w.sc.flow.grips || []) {
      const IN = .06, e = clamp01(Math.min((w.t-c.t0)/IN+1,(c.t1-w.t)/IN+1));
      if (e <= 0) continue;
      const a = w.byId[c.by], o = w.actors.find(x => x !== a), q = c.to === 'weapon' ? weaponGeom(o).at(c.s || 0) : o.J[c.to], h = a.J[c.part];
      bend(a,c.part,{x:lerp(h.x,q.x,e), y:lerp(h.y,q.y,e)});
    }
  }

  /* ---------- ám khí ---------- */
  const BAYNHANH = 1.6;            // phi đao rời tay muộn và bay nhanh gấp chừng này. Bản trước 2,4: quá nhanh, mắt chỉ thấy lưỡi đã nằm sát người đỡ (DC-60)
  // `throws`: {by, hand, draw, t, hit, to:'weapon'|khớp, result:'deflect'|'cut', slow}. Rút ở `draw`, nằm trong tay tới `t`, bay thẳng và tới đích đúng lúc `hit`.
  function blades(w) {
    const L = w.flowBlades ||= (w.sc.flow.throws || []).map(c => ({c, owner:w.byId[c.by], mode:'hide', x:0, y:0, ang:0, hist:[]}));
    for (const b of L) {
      const c = b.c, a = b.owner, o = w.actors.find(x => x !== a), t = w.t;
      if (b.mode === 'hide' && t >= c.draw) { b.mode = 'hand'; w.sfx('slash',a,.35); w.burst(a.J[c.hand].x,a.J[c.hand].y,-Math.PI/2,2,7,['#ffffff'],150,500,.2,3); }
      if (b.mode === 'hand') {
        const h = a.J[c.hand], e = a.J[c.hand.replace('hand','elbow')];
        b.ang = Math.atan2(h.y-e.y,h.x-e.x)+(c.chum || 0)*.34; b.x = h.x+Math.cos(b.ang)*34; b.y = h.y+Math.sin(b.ang)*34; b.z = a.dep || 0;
        if (t < (b.tr ??= w.sc.flow.gon ? c.hit-(c.hit-c.t)/BAYNHANH : c.t)) continue;   // gọn: rời tay muộn hơn, bay nhanh gấp 2,4
        b.mode = 'fly'; b.x0 = b.x; b.y0 = b.y; w.sfx('throw',a,1); if (!gonFx(w)) w.ring(b.x,b.y,'#c9a2ff',700,.12,4);
        if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
      }
      if (b.mode === 'fly') {
        const q = c.to === 'weapon' ? {...weaponGeom(o).at(c.s ?? 40)} : o.J[c.to], phia = Math.sign(b.x0-o.J.pelvis.x) || 1; if (c.to === 'weapon') q.x = phia*Math.max(phia*q.x,phia*o.J.pelvis.x+125);      // bị gạt ở trước mặt, cách thân, không gạt ngay sát ngực (DC-60)
        const u = clamp01((t-b.tr)/(c.hit-b.tr)), x = lerp(b.x0,q.x,u), y = lerp(b.y0,q.y,u);
        b.ang = w.sc.flow.gon && u > 0 ? Math.atan2(y-b.y,x-b.x) : Math.atan2(q.y-b.y0,q.x-b.x0); b.z = lerp(a.dep || 0,o.dep || 0,u); b.x = x; b.y = y; b.hist.push({x,y}); if (b.hist.length > 10) b.hist.shift();
        if (u < 1) continue;
        const dir = Math.sign(q.x-b.x0) || 1, steel = c.result === 'deflect', cam = c.result === 'cam';      // cam: ám khí găm vào người, dính theo khớp rồi rơi (DC-53)
        if (w.sc.flow.gon) { const M = mauPhai(w,a); w.burst(x,y,b.ang+Math.PI,2.2,9,[...M.tia,'#ffd35a'],800,2600,.18,2.6,1400,.9); w.particles.push({type:'lom', x, y, r:52, color:M.lom, life:.08, max:.08}); }
        else w.burst(x,y,steel ? -Math.PI/2 : b.ang,steel ? 2.4 : 1,steel ? 22 : 16,steel ? ['#ffd35a','#ffffff'] : ['#ffffff',a.color],500,1900,.35,5);
        if (!gonFx(w)) w.ring(x,y,'#ffd35a',900,.13,5); w.impact(x,y,{hitstop:1, shake:8, big:false},a.color,130); w.sfx(steel ? 'clash' : 'punch',a,.9);
        w.hitLog.push({t, a:a.id, b:o.id, result:steel ? 'block' : 'hit', region:c.to});
        (o._jolt ||= []).push({t, dir, k:steel ? .6 : 1.1});
        b.mode = 'loose'; b.vx = steel ? dir*420*(c.bat || 1) : dir*1500; b.vy = steel ? -950 : 420; b.spin = steel ? dir*-26 : 0; b.hist = [];
        if (cam) { const J = o.J[c.to]; b.mode = 'gam'; b.o = o; b.dx = (x-J.x)*.3-dir*14; b.dy = (y-J.y)*.3; b.end = t+(c.giu || 1.3); w.burst(x,y,b.ang,1.1,16,['#ff2b3d','#c3122a','#ff6a5a'],500,2100,.34,4,2200,.92); w.particles.push({type:'thuong', id:o.id, part:c.to, ang:b.ang, L:30, sac:true, life:2.2, max:2.2}); if (w.sc.flow.sect?.[a.id] === 'tinhtuc') sectFx(w,o,'docKhi',c.to); w.sfx('hit',o,.7); }
        if (w.sc.flow.gon && steel) { const n = L.indexOf(b); b.mode = 'vang'; b.mode = 'gone'; w.burst(x,y,-Math.PI/2+dir*.5,1.5,10,['#eaffdf','#ffd35a','#8b96a8'],500,1500,.26,3,2600,.94); }   // gọn: bị gạt thì xoay tít bay khỏi khung, không rơi cắm thành hàng dưới chân
      } else if (b.mode === 'gam') {
        const J = b.o.J[c.to]; b.x = J.x+b.dx; b.y = J.y+b.dy; b.z = b.o.dep || 0; if (t > b.end) b.mode = 'gone';      /* mờ dần ngay trên người; trước đây bật văng ra, nhìn như người bị trúng phóng phi đao (DC-60) */
      } else if (b.mode === 'vang') {
        b.vy += 1500*DT; b.x += b.vx*DT; b.y = Math.min(b.y+b.vy*DT,a.ground-16); b.ang += b.spin*DT; b.hist.push({x:b.x,y:b.y}); if (b.hist.length > 4) b.hist.shift();
        if (t > b.end) b.mode = 'gone';
      } else if (b.mode === 'loose') {
        b.vy += 3600*DT; b.x += b.vx*DT; b.y += b.vy*DT; b.ang += b.spin*DT;
        b.hist.push({x:b.x,y:b.y}); if (b.hist.length > 5) b.hist.shift();
        if (b.y > a.ground-18) { b.y = a.ground-18; b.mode = 'stuck'; b.ang = Math.PI/2-(Math.sign(b.vx) || 1)*.45; b.hist = []; b.end = t+(c.kind === 'cham' ? .2 : 1.2); }
      } else if (b.mode === 'stuck' && t > b.end) b.mode = 'gone';
    }
  }

  /* ---------- sức nặng (`flow.feel`) ---------- */
  // Tiếp đất từ cao: hông lún nhanh rồi mới bật lên, kèm bụi. Đáp bằng lưng hay đang lộn thì bỏ qua.
  const LAND = {from:60, down:.06, up:.15, dip:.2};
  function landing(w,a,rot) {
    const h = -a.yOff, t = w.t;
    if (h > 6) { a._peak = Math.max(a._peak || 0,h); a._landed = null; return 0; }
    if (a._peak > LAND.from && Math.abs(rot) < .9) {
      a._landed = {t, k:clamp(a._peak/260,.7,1.15)}; (w.landLog ||= []).push({t, a:a.id, h:Math.round(a._peak)});
      const cued = (w.sc.flow.cues || []).some(c => c.by === a.id && c.land && Math.abs(c.t-t) < .12);
      if (cued) w.dust(a,.5); else w.land(a,.8*a._landed.k);
    }
    a._peak = 0;
    if (!a._landed) return 0;
    const n = t-a._landed.t;
    return a._landed.k*(n < LAND.down ? Math.sin(n/LAND.down*Math.PI/2) : Math.max(0,.5+.5*Math.cos(Math.PI*Math.min(1,(n-LAND.down)/LAND.up))));
  }
  // Cú nhảy tự phát (không phải bị đánh văng): tìm giờ rời đất trong dải mốc để cho nhún lấy đà trước đó.
  function takeoffs(w,a) {
    const keys = w.sc.flow[a.id].filter(k => k.y != null), out = [];
    for (let i = 1; i < keys.length; i++) if (keys[i-1].y <= 6 && keys[i].y > 6) {
      const t = keys[i-1].t; let top = 0;
      for (let j = i; j < keys.length && keys[j].y > 6; j++) top = Math.max(top,keys[j].y);
      const thrown = w.sc.flow.contacts.some(c => c.by !== a.id && c.to !== 'weapon' && Math.abs(c.t-t) < .2);
      if (top > 35 && !thrown) out.push({t, k:clamp(top/200,.6,1)});
    }
    return out;
  }
  const CROUCH = {t:.085, dip:.3, lean:.2, arms:55};
  function crouch(w,a,rot) {
    let e = 0;
    if (a.yOff < -6 || Math.abs(rot) > .4) return 0;
    for (const j of a._jumps ||= takeoffs(w,a)) { const u = (j.t-w.t)/CROUCH.t; if (u > -.15 && u < 1) e = Math.max(e,j.k*Math.sin(Math.PI*clamp01((1-u)/1.15)**1.6)); }
    return e;
  }
  // Tay và đầu có quán tính: thân vọt lên thì còn trễ ở dưới, thân bắt đầu rơi thì còn trôi lên. Gần điểm chạm thì tắt để đòn vẫn duỗi hết.
  function drift(w,a,K,rot) {
    if (a.yOff > -6) return 0;
    const v = (at(K,'y',w.t)-at(K,'y',w.t-.05))*.5, near = Math.min(...w.sc.flow.contacts.map(c => Math.abs(w.t-c.t)));
    return clamp(v,-48,48)*Math.cos(rot)*clamp01((near-.03)/.08);
  }
  // Dính đòn vào thân: gập chữ C ngay khung chạm. Bụng bị giật lùi, đầu và tay chúi về phía người đánh.
  function fold(w,a) {
    let k = 0, dir = 1, back = false;
    for (const c of w.sc.flow.contacts) if (c.by !== a.id && !c.guc && (c.to === 'pelvis' || c.to === 'neck')) {   // guc: bị đạp lưng, thân chúi theo mốc
      const n = w.t-c.t, e = (c.power === 'heavy' ? 1 : .75)*(n < -DT*2.5 ? 0 : n < -DT*1.5 ? .25 : n < -DT*.5 ? .55 : n < DT*.5 ? .85 : n < .06 ? 1 : Math.exp(-(n-.06)/.07));
      if (e > k && n < .4) { const o = w.actors.find(x => x !== a); k = e; dir = Math.sign(a.x-o.x) || 1; back = !!w.sc.flow.ngua && c.to === 'neck' && (c.low || 0) < 30; }
    }
    return {k:back ? -k*.8 : k, dir};       // flow.ngua: trúng mặt hay cằm thì đầu bật ngửa, trúng ngực (low từ 30) hay bụng mới gập
  }
  // Đỡ đòn khi đứng trên đất: xuống tấn trước lúc chạm, chân trước khuỵu, chân sau duỗi thẳng chống.
  // Lúc chạm thì cả người trượt lùi, thân ngửa nhẹ vài khung. `brace` của điểm chạm là số giây giữ tấn, 0 là tắt.
  const BRACE = {hip:136, front:128, leg:.97*256, up:.1, hold:.07, off:.14, slide:30, back:.34};
  // Khuỵu: người nhận đòn (đỡ hay trúng) hạ hông dần trong .3 giây, giữ một nhịp, đứng lên trong .45 giây. Đỡ đao nhẹ, côn sâu, côn nặng thì sụm (DC-27).
  const DEM = {v:12, k:.9, sau:48, tau:.07};   // đệm đáp: rơi nhanh hơn v px/khung thì nhún, sâu k*tốc độ, tối đa sau px, đỉnh sau tau giây
  const KHUY = {xuong:.3, giu:.12, len:.45, dao:46, con:40, nang:68, than:1.25, thap:74};
  function khuy(w,a) {
    let d = 0; a._gat = 0;
    for (const c of w.sc.flow.contacts) {
      const n = w.t-c.t; if (c.by === a.id || n < 0 || n > KHUY.xuong+KHUY.giu+KHUY.len) continue;
      const o = w.byId[c.by]; if (dropped(o,c)) continue;
      const con = WEAPON_DEFS[o.weapon]?.twoHand && !c.part, sau = (c.power === 'heavy' ? (con ? KHUY.nang : KHUY.dao*1.6) : con ? KHUY.con : KHUY.dao)*(guarded(c) ? 1 : KHUY.than);
      if (!guarded(c) && !con && !c.part) { const g_ = n < .06 ? n/.06 : 1-clamp01((n-.06)/.34); a._gat = Math.max(a._gat || 0,g_*(c.power === 'heavy' ? 1.3 : 1)); }   // trúng đao không đỡ: giật người ra sau (DC-36)
      const xg = !guarded(c) && !con ? .12 : KHUY.xuong;   // trúng đao không đỡ: gối gập nhanh
      const u = n < xg ? (n/xg)*(n/xg)*(3-2*n/xg) : n < KHUY.xuong ? 1 : n < KHUY.xuong+KHUY.giu ? 1 : 1-clamp01((n-KHUY.xuong-KHUY.giu)/KHUY.len)**2;
      d = Math.max(d,sau*u);
    }
    return d;
  }
  function brace(w,a,rot) {
    let e = 0, slide = 0, back = 0, hit = false;
    const air = a.yOff < -6 || Math.abs(rot) > .25;   // rời đất thì thôi tấn, quãng đã trượt vẫn nhả dần
    for (const c of w.sc.flow.contacts) {
      const hold = c.brace ?? BRACE.hold, n = w.t-c.t;
      if (c.by === a.id || !guarded(c) || !hold || n < -BRACE.up || n > .4) continue;
      const dir = Math.sign(a.x-w.actors.find(x => x !== a).x) || 1, u = n < 0 ? 1+n/BRACE.up : n < hold ? 1 : clamp01(1-(n-hold)/Math.min(BRACE.off,hold*2));
      if (!air) e = Math.max(e,u*u*(3-2*u));
      if (n < -DT*.5) continue;
      if (n < .1) hit = true;
      const far = BRACE.slide*(c.power === 'heavy' ? 1.25 : 1), g = clamp01(n/.1), v = clamp01((.4-n)/.22);
      slide += dir*far*(1-(1-g)*(1-g))*v*v*(3-2*v);
      if (!air) back = Math.max(back,n < DT*.5 ? .45 : n < .05 ? 1 : Math.exp(-(n-.05)/.05));
    }
    return (a._brace = e > 0 || slide ? {e, slide, back, hit} : null);
  }
  /* ---------- thế cầm ---------- */
  // Mỗi kiểu: số tay, tay trước trượt về đuôi bao nhiêu px (đầu côn dài ra), hai tay cách nhau bao xa.
  // Tầng thượng, trung, hạ nằm ở hF và w của mốc, bộ dáng soạn sẵn ở films/soan/nhay.py (`the`).
  // Đỡ đòn bằng côn hai tay. Côn không dựng đứng: đòn ngang và đá thì chéo 53 độ (qua góc máy 2.5D nhìn ra khoảng 62), mũi trên ngả về phía địch; đòn từ trên đầu thì nâng ngang 15 độ quá đầu.
  // Tự áp cho mọi điểm chạm vào côn. Điểm chạm ghi `guard:'cao'|'cheo'|false` để chọn tay hoặc tắt.
  const BLOCK = {up:.15, off:.16, cheo:{ang:53*Math.PI/180, x:92, y:30, lean:.2, hip:165}, cao:{ang:12*Math.PI/180, x:-6, y:-130, lean:.06, hip:162}, ha:{ang:-53*Math.PI/180, x:92, y:30, lean:.16, hip:170}};   // ha: mũi côn chúc xuống, che nửa người dưới
  // Chụp lấy côn (có `grips` cùng tay, cùng lúc) không phải đòn đánh vào côn: người cầm côn giữ nguyên thế đâm cho tay kia bám, không dựng côn lên đỡ (DC-54).
  const chup = (w,c) => (w.sc.flow.grips || []).some(g => g.by === c.by && g.part === c.part && g.to === c.to && Math.abs(g.t0-c.t) < .06);
  function blocking(w,a,t) {
    if (!w.sc.flow.feel || !weaponGeom(a).D.twoHand) return null;
    const T = w._flow, r = at(T[a.id],'r',t), rot = Math.atan2(Math.sin(r),Math.cos(r)); let best = null;
    if (Math.abs(rot) > .4) return null;
    for (const c of w.sc.flow.contacts) {
      const n = t-c.t, stay = Math.max(.05,c.brace ?? 0,c.hold || 0);
      if (c.by === a.id || c.to !== 'weapon' || c.guard === false || chup(w,c) || n < -BLOCK.up || n > stay+BLOCK.off) continue;
      const u = n < 0 ? clamp01((n+BLOCK.up)/(BLOCK.up-.03)) : n < stay ? 1 : clamp01(1-(n-stay)/BLOCK.off), e0 = u*u*(3-2*u); let e = e0;
      for (const q of w.sc.flow.contacts) if (q.by === a.id && !q.part && q.t > c.t) { const v = clamp01((q.t-t-.08)/.1); e *= v*v*(3-2*v); }   // sắp phản đòn thì nhả thế đỡ dần, không cắt ngang
      if (e <= 0) continue;
      const o = w.actors.find(x => x !== a), high = c.guard ? c.guard === 'cao' : c.ang > .8 && c.ang < 2.3 || !/^foot/.test(c.part || '') && at(T[o.id],'y',c.t)-at(T[a.id],'y',c.t) > 110;
      if (!best || e > best.e) best = {e, c, kind:high ? 'cao' : c.guard === 'ha' ? 'ha' : 'cheo'};
    }
    return best;
  }
  const onFloor = a => { const u = clamp01(1+a.yOff/8); return u*u*(3-2*u); };   // rời đất thì nhả dần, không đổi dáng trong một bước
  function block(w,a) {
    const b = a._block = blocking(w,a,w.t); if (!b) return;
    const q = BLOCK[b.kind], P = a.pose, e = b.e, gap = HOLD[b.kind === 'cao' ? 'do_cao' : 'do'].gap, rot = P.rot;
    const aim = -q.ang, w0 = P.wAng; let quay = Math.atan2(Math.sin(aim-rot-w0),Math.cos(aim-rot-w0)); const T0 = a._turn; if (T0 && w.step-T0.at < 3) quay += TAU*Math.round((T0.d-quay)/TAU);   // giữ một chiều xoay suốt thế đỡ, nếu không côn lật nửa vòng khi góc lệch đi qua 180 độ
    a._turn = {d:quay, at:w.step}; const to = w0+quay;
    // Tâm hai tay đón đúng chỗ đòn bay tới, trong tầm với của tay trước. `xa` của điểm chạm: côn cách cổ ít nhất bấy nhiêu px, để lưỡi địch không đè lên bụng.
    const o = w.actors.find(x => x !== a), R = a.J.neck, hit = striking(o,b.c), hx = Math.cos(q.ang)*gap/2, hy = Math.sin(q.ang)*gap/2;
    const high = b.kind === 'cao', y = clamp(hit.y-R.y,high ? -134 : -45,high ? -124 : 50), far = Math.sqrt(Math.max(0,176**2-(y-hy)**2))-hx, x = Math.min(far,clamp((hit.x-R.x)*a.fTarget,high ? -30 : b.c.xa ?? 40,high ? 50 : 100));
    const A = a._aim && a._aim.c === b.c ? a._aim : a._aim = a._aim && w.step-a._aim.at < 3 ? {c:b.c, x:a._aim.x, y:a._aim.y} : {c:b.c, x:q.x, y:q.y}; A.at = w.step; A.x += (x-A.x)*.35; A.y += (y-A.y)*.35;
    const set = (k,v) => { P[k] = v; a.sp[k].x = v; };
    set('wAng',lerp(w0,to,e)); set('hFx',lerp(P.hFx,A.x+hx,e)); set('hFy',lerp(P.hFy,A.y-hy,e));
    set('lean',lerp(P.lean,q.lean,e)); set('pelvisH',lerp(P.pelvisH,q.hip,e*.85*onFloor(a)));
  }
  // Đỡ chữ X bằng hai đao: hai bàn tay tách ra, hai lưỡi chéo 45 độ cắt nhau ngay chỗ đòn tới. Tự áp cho mọi điểm chạm to:'cross', guard:'cao' là đỡ trên đầu.
  // flow.motdao: cầm một đao bằng tay trước, tay sau không vũ khí (DC-52). Dùng chung cách cầm với song đao.
  const motDao = (w,id) => !!w.sc.flow.motdao?.includes(id), coDao = (w,id) => motDao(w,id) || !!w.sc.flow.dual?.includes(id);
  const CROSS1 = {giua:{F:[122,14], B:[96,-40], w:-1.72, lean:.2}, cao:{F:[34,-128], B:[120,-120], w:-.1, lean:.06}, tu:{F:[104,-6], B:[70,-60], w:-1.5, lean:.3}};   // đỡ một đao: tay phải nắm chuôi, tay trái chống sống đao. tu: dựng đao trước mặt, miết sống đao
  const CROSS = {up:.17, off:.2, giua:{F:[142,-2], B:[66,30], w:-1.85, v:-.85, lean:.28}, cao:{F:[96,-112], B:[6,-104], w:-2.2, v:-.8, lean:.12}};   // tay gập vừa phải, lưỡi theo cẳng tay nên cổ tay không gãy (DC-45)
  function cross(w,a) {
    a._cross = 0; if (!coDao(w,a.id)) return; const mot = motDao(w,a.id);
    let best = null; for (const q of w.sc.flow.gac || []) if (q.by === a.id) { const u = clamp01(Math.min((w.t-q.t0)/.16,(q.t1-w.t)/.1)), e = u*u*(3-2*u); if (e > (best?.e || 0)) best = {e,c:{guard:'tu'}}; }   // gac: tự bắt chéo hai đao tạo thế
    for (const c of w.sc.flow.contacts) {
      const n = w.t-c.t, stay = Math.max(.06,c.brace ?? 0,c.hold || 0); if (c.by === a.id || c.to !== 'cross' || n < -(c.lead || CROSS.up) || n > stay+CROSS.off) continue;
      const u = n < 0 ? clamp01((n+(c.lead || CROSS.up))/Math.max(.001,(c.lead || CROSS.up)-.04)) : n < stay ? 1 : c.vo ? 0 : clamp01(1-(n-stay)/CROSS.off), e = u*u*(3-2*u); if (!best || e > best.e) best = {e,c};
    }
    if (!best || !best.e) return;
    const q = mot ? CROSS1[best.c.guard] || CROSS1.giua : CROSS[best.c.guard === 'cao' ? 'cao' : 'giua'], P = a.pose, e = a._cross = best.e, set = (k,v) => { P[k] = v; a.sp[k].x = v; };
    const turn = (v0,to) => v0+Math.atan2(Math.sin(to-P.rot-v0),Math.cos(to-P.rot-v0))*e;
    set('hFx',lerp(P.hFx,q.F[0],e)); set('hFy',lerp(P.hFy,q.F[1],e)); set('hBx',lerp(P.hBx,q.B[0],e)); set('hBy',lerp(P.hBy,q.B[1],e));
    set('wAng',turn(P.wAng,q.w)); if (!mot) a._v = turn(a._v,q.v); if (a.yOff > -6) set('lean',lerp(P.lean,q.lean,e));
  }
  /* ---------- cầm song đao (`flow.dual`, DC-45) ----------
     Hai tay đều nắm thuận, không bao giờ lật chuôi: góc lưỡi = góc cẳng tay + góc cổ tay, góc cổ tay có giới hạn và đi theo lò xo.
     Góc `w`, `v` ở mốc chỉ là ý muốn, cổ tay tới được đâu thì lưỡi tới đó. Lưỡi dài gấp đôi cẳng tay nên cầm nghịch lúc nào cũng cắt qua người, vì vậy không dùng.
     Lúc không ra đòn: tay trước giơ ngang ngực mũi chếch lên, tay sau kéo thấp ra sau hông mũi chếch xuống. Lúc ra đòn: duỗi tay. Lúc bị hất: lưỡi kéo lê ngược hướng văng. */
  const SAU = [[-96,92,2.62],[-66,-92,-.5],[74,98,.3]];            // ba thế tay sau: kéo thấp sau hông, giơ cao sau đầu như đuôi bọ cạp, hạ thấp trước bụng. Cứ ba đòn đổi một thế cho tay khỏi cứng
  const DAO = {co:1.2, cheo:1.5, hat:1.4, dau:62, truoc:[104,18], sau:[-96,92], gocT:-.62, gocS:2.62, vuon:.95, tay:44, toc:19, don:.2};
  const goc = x => Math.atan2(Math.sin(x),Math.cos(x)), em = u => { u = clamp01(u); return u*u*(3-2*u); };
  function nem(w,a,tay,R,to,sg) {
    for (const q of w.sc.flow.throws || []) if (q.by === a.id && q.hand === tay && !q.dang) {            // dang: dáng phóng soạn tay trọn rút, xoay, vung, thu. Còn lại: phóng đao: giơ lên cạnh đầu rồi vung thẳng tay về phía đích, đao rời đúng lúc tay duỗi hết
      const tr = w.sc.flow.gon ? q.hit-(q.hit-q.t)/BAYNHANH : q.t, d = w.t-tr, e = em((d+.2)/.07)*em((.13-d)/.07); if (!e) continue;
      const o = w.actors.find(x => x !== a), dx = o.J.neck.x-R.x, dy = o.J.neck.y+30-R.y, n = Math.hypot(dx,dy) || 1, u = em((d+.12)/.12); to = {x:lerp(to.x,lerp(R.x-sg*(w.sc.flow.motdao ? 125 : 30),R.x+dx/n*172,u),e), y:lerp(to.y,lerp(R.y-(w.sc.flow.motdao ? 40 : 96),R.y+dy/n*172,u),e)};
    }
    return to;
  }
  function camDao(w,a,K) {
    const t = w.t, F = w.sc.flow, J = a.J, s = a.fx, sg = Math.sign(a.fx) || 1, rot = a.pose.rot, X = a._cross || 0, M = w.step === 0 || !a._dao ? (a._dao = {}) : a._dao;
    const cs = Math.cos(rot*sg), sn = Math.sin(rot*sg), ra = (x,y) => ({x:x*s*cs-y*sn, y:x*s*sn+y*cs});     // từ hệ thân (x: phía trước mặt) ra hệ phim
    let hat = 0; for (const c of F.contacts) if (c.by !== a.id && !guarded(c)) { const n = t-c.t; if (n >= 0 && n < .9) hat = Math.max(hat,em(n/.07)*em((.9-n)/.35)); }
    const nam = (a._downs ||= downs(w,a,K)).some(d => t >= d.t0-.06 && t <= d.t1+.05) || a.yOff > -8 && a.ground-J.pelvis.y < 62 && Math.abs(goc(rot)) > .5;
    const so = F.contacts.reduce((n,c) => n+(c.t < t-.1),0), the = Math.abs(a.vx) > 13 || (J.head.x-J.shoulderF.x)*sg > 62 || a.yOff < -20 ? 0 : Math.floor(so/3)%3; if (nam) hat = 1;
    for (const [h,tay,khuyu,vai,dir,k] of [['F','handF','elbowF','shoulderF','wDir','w'],['B','handB','elbowB','shoulderB','vDir','v']]) {
      if (a._lost?.[h]) continue;
      if (h === 'B' && motDao(w,a.id)) {                              // tay trái trống: chống sống đao lúc đỡ, vung thẳng lúc phóng ám khí, còn lại theo dáng soạn
        const H0 = J[tay]; let to = nem(w,a,tay,J[vai],{x:H0.x, y:H0.y},sg), G = a._lost?.F ? null : weaponGeom(a);
        if (X > 0 && G) { const p = G.at(104); to = {x:lerp(to.x,p.x-G.dir.y*8,X), y:lerp(to.y,p.y+G.dir.x*8,X)}; }
        if (Math.hypot(to.x-H0.x,to.y-H0.y) > 1) bend(a,tay,to); continue;
      }
      const m = M[h] ||= {};
      let don = 0, gan = 0, don_ = null; for (const c of F.contacts) if (c.by === a.id && !c.part && (c.hand === 'B') === (h === 'B')) { const d = t-c.t; don = Math.max(don,em((d < 0 ? d+DAO.don+.06 : DAO.don-d+.04)/.1)); const g = em(d < 0 ? 1+d/.09 : 1-(d-.05)/.12); if (g > gan) { gan = g; don_ = c; } }
      const ban = F.contacts.some(c => c.by === a.id && (c.part === tay || c.part === khuyu) && t > c.t-.2 && t < c.t+(c.hold || 0)+.16) || (F.throws || []).some(q => q.by === a.id && q.hand === tay && t > q.draw-.12 && t < (F.gon ? q.hit-(q.hit-q.t)/BAYNHANH : q.t)+.08) || (F.plants || []).some(q => q.by === a.id && q.part === tay && t > q.t0-.1 && t < q.t1+.1) || (F.grips || []).some(q => q.by === a.id && q.part === tay && t > q.t0-.1 && t < q.t1+.1);
      const nghi0 = (1-don)*(1-X)*(1-hat)*(ban ? 0 : 1); m.nghi = m.nghi == null ? nghi0 : m.nghi+clamp(nghi0-m.nghi,-DT/.1,DT/.16); const nghi = em(m.nghi);
      // bàn tay
      const R = J[vai], H0 = J[tay]; let to = {x:H0.x, y:H0.y};
      const cui = h === 'F' ? em(((J.head.x-R.x)*sg-30)/45) : 0;       // chúi sâu thì đầu đưa ra trước: tay trước hạ xuống dưới cằm, mũi đao chĩa thẳng, không kẹp vào mặt
      if (nghi > 0) { const V = h === 'F' ? [lerp(DAO.truoc[0],132,cui),lerp(DAO.truoc[1],74,cui)] : SAU[the], q = ra(V[0],V[1]), e = nghi*(h === 'F' ? lerp(.7,.95,cui) : .92); to = {x:lerp(to.x,R.x+q.x,e), y:lerp(to.y,R.y+q.y,e)}; }
      let dich = null;                                                 // ra đòn: tay duỗi về phía chỗ sắp chém, lưỡi chỉ vào đó đúng lúc chạm, không để mốc vẽ sai góc làm chém trượt
      if (gan > 0 && X < .5) {
        const o = w.actors.find(x => x !== a), g = weaponGeom(o); dich = guarded(don_) ? near(g,{x:(R.x+o.J.neck.x)/2, y:lerp(R.y,o.J.neck.y,.5)}) : o.J[don_.to];
        const dx = dich.x-R.x, dy = dich.y-R.y, d = Math.hypot(dx,dy) || 1, L = (DIM.upper+DIM.fore)*DAO.vuon, n = clamp(d-(don_.s ?? 130)*.9,L*.9,L), e = gan*.92; to = {x:lerp(to.x,R.x+dx/d*n,e), y:lerp(to.y,R.y+dy/d*n,e)};
      }
      to = nem(w,a,tay,R,to,sg);
      if (h === 'F' && motDao(w,a.id)) for (const q of F.throws || []) if (q.by === a.id && q.hand === 'handB' && !q.dang) {            // tay trái phóng thì tay đao kéo ra sau giữ thăng bằng: hai tay tách hai phía, đọc ra ngay tay nào ném (DC-59)
        const d = t-(F.gon ? q.hit-(q.hit-q.t)/BAYNHANH : q.t), e = .85*em((d+.16)/.1)*em((.24-d)/.12); if (e > 0) to = {x:lerp(to.x,R.x-sg*125,e), y:lerp(to.y,R.y+74,e)};
      }
      if (hat > 0 && m.R) { const e = 2.2*hat, kx = clamp((R.x-m.R.x)*e,-70,70), ky = clamp((R.y-m.R.y)*e,-70,70); m.keo = {x:lerp(m.keo?.x || 0,kx,.25), y:lerp(m.keo?.y || 0,ky,.25)}; } else m.keo = {x:(m.keo?.x || 0)*.8, y:(m.keo?.y || 0)*.8};
      to.x -= m.keo.x; to.y -= m.keo.y; m.R = {x:R.x, y:R.y};
      // tay đi quanh vai không quá nhanh và không chui sát vai, nếu không cẳng tay quật ngang trong một khung
      if (!ban) { let x = to.x-R.x, y = to.y-R.y, d = Math.hypot(x,y) || 1; if (d < 62) { x *= 62/d; y *= 62/d; } const hx = J.head.x-R.x, hy = J.head.y-R.y, dh = Math.hypot(x-hx,y-hy) || 1; if (dh < 84) { x = hx+(x-hx)*84/dh; y = hy+(y-hy)*84/dh; } if (m.r) { const ex = x-m.r.x, ey = y-m.r.y, n = Math.hypot(ex,ey), cap = DAO.tay; if (n > cap) { x = m.r.x+ex*cap/n; y = m.r.y+ey*cap/n; } } m.r = {x, y}; to = {x:R.x+x, y:R.y+y}; }
      else m.r = {x:to.x-R.x, y:to.y-R.y};
      to.y = Math.min(to.y,a.ground-14); if (Math.hypot(to.x-H0.x,to.y-H0.y) > 1) bend(a,tay,to);
      // cổ tay
      const H = J[tay], E = J[khuyu], tr = Math.atan2(H.y-E.y,H.x-E.x), G = weaponGeom(a).D.seg.to+28, th = J[dir], moc = k === 'w' ? at(K,'w',t+.045)+(a._gat ? .6*a._gat*sg : 0) : at(K,'v',t+.045);
      const huong = g => { const q = ra(Math.cos(g),Math.sin(g)); return Math.atan2(q.y,q.x); };
      let muon = X ? Math.atan2(th.y,th.x) : huong(moc), han = lerp(DAO.co,DAO.cheo,X);
      if (nghi > 0) muon += goc((h === 'F' ? huong(lerp(DAO.gocT,-.12,cui)) : Math.abs(goc(rot)) > .5 || the ? huong(SAU[the][2]) : huong(Math.PI-Math.asin(clamp((a.ground-16-H.y)/G,.02,.5))))-muon)*nghi;
      if (dich) muon += goc(Math.atan2(dich.y-H.y,dich.x-H.x)-muon)*gan;
      if (hat > 0) {
        const v = m.H ? {x:H.x-m.H.x, y:H.y-m.H.y} : {x:0,y:0}; m.v = m.v ? {x:lerp(m.v.x,v.x,.3), y:lerp(m.v.y,v.y,.3)} : v; const nh = Math.hypot(m.v.x,m.v.y);
        const keo = nam ? (Math.cos(tr) >= 0 ? .06 : Math.PI-.06) : Math.atan2(-m.v.y,-m.v.x), e = nam ? hat : hat*clamp01((nh-5)/10); muon += goc(keo-muon)*e; han = lerp(han,DAO.hat,hat);
      } else m.v = null;
      m.H = {x:H.x, y:H.y};
      let o = goc(muon-tr); if (m.o != null && Math.abs(o) > 2.4 && Math.sign(o) !== Math.sign(m.o)) o = Math.sign(m.o)*han;   // ý muốn nằm ngay sau lưng: giữ bên đang gập, không đảo bên
      o = clamp(o,-han,han);
      // không để lưỡi cắt qua đầu, không đâm xuống sàn: chọn góc gần ý muốn nhất còn thoáng
      const D0 = J.head, thoang = x => { const c = Math.cos(tr+x), n = Math.sin(tr+x), u = clamp((D0.x-H.x)*c+(D0.y-H.y)*n,-24,G), d = Math.hypot(H.x+c*u-D0.x,H.y+n*u-D0.y); return Math.min(d-DAO.dau,(a.ground-4-H.y-n*G)*.5); };
      if (thoang(o) < 0) { let tot = o, diem = 1e9; for (let x = -han; x <= han+.01; x += .1) { const p = Math.abs(x-o)+.35*Math.abs(x-(m.o ?? o))+Math.max(0,-thoang(x))*.12; if (p < diem) { diem = p; tot = x; } } o = tot; }
      if (m.o == null) { m.o = o; m.vo = 0; m.g = tr+o; }
      const om = hat > .3 && !nam ? 15 : don > .1 || X > .1 ? 34 : 20, g0 = m.g;   // lò xo chạy trên góc lưỡi thật nên lưỡi xoay đều dù cẳng tay gập nhanh; cổ tay chạm giới hạn mới bị kéo theo
      m.o = goc(m.g-tr); m.vo += (om*om*(o-m.o)-2*om*m.vo)*DT; m.vo = clamp(m.vo,-DAO.toc,DAO.toc); m.o = clamp(m.o+m.vo*DT,-han-.15,han+.15);
      m.db = {don,X,hat,nghi}; m.g = tr+m.o; m.vo = lerp(m.vo,clamp(goc(m.g-g0)/DT,-DAO.toc,DAO.toc),.5);
      J[dir] = {x:Math.cos(tr+m.o), y:Math.sin(tr+m.o)};
    }
  }
  // Cốt cách đứng thẳng: `flow.upright:{a:.7}`. Trên đất thì lưng không gập quá, gối không quỵ thấp. Ngã, ngồi dậy và nhảy thì thôi.
  function upright(w,a,l,H,wide) {
    const k = a._stiff = w.sc.flow.upright?.[a.id] || 0, r = a.pose ? a.pose.rot : 0;
    if (!k || a.yOff < -8 || Math.abs(r) > .25 || (a._downs ||= downs(w,a,w._flow[a.id])).some(d => w.t > d.t0 && w.t < d.t1+.1)) return {l,H};
    if (a._grip === 'chay') return {l,H};
    const near = Math.min(9,...w.sc.flow.contacts.filter(c => c.by === a.id).map(c => Math.abs(w.t-c.t))), m = k*onFloor(a)*clamp01((H-95)/45)*lerp(.7,1,clamp01((near-.04)/.14));
    return {l:lerp(l,clamp(l,-.16,.3),m), H:lerp(H,Math.max(H,Math.min(218,Math.sqrt(Math.max(0,246**2-wide*wide)))),m)};
  }
  const HOLD = {
    giua:{hands:2, slide:10, gap:205},      // nắm giữa: thủ, xoay
    rong:{hands:2, slide:0, gap:230},      // hai tay dang rộng: đỡ, chặn
    duoi:{hands:2, slide:0, gap:190},       // quật, bổ, đâm. Lúc chạm thì tay trượt để đầu côn dừng ngay chỗ chạm
    mot:{hands:1, slide:65, gap:130},       // một tay giữa thân: thu thế, múa
    motduoi:{hands:1, slide:200, gap:130},  // một tay gần đuôi: đâm xa hết tầm
    nam:{hands:1, slide:330, gap:130},      // đang ngã, nằm: tay sau chống sàn, phần dài của côn nằm về phía xa đối thủ
    ngoi:{hands:1, slide:230, gap:130},     // ngồi dậy: tay sau còn chống, tay trước đẩy côn về trước để đuôi không cắt ngang tay chống
    do:{hands:2, slide:-20, gap:240}, do_cao:{hands:2, slide:10, gap:205},   // đỡ: hai tay ở khoảng 25% và 63% thân côn, chỗ chạm nằm giữa hai tay
    choc:{hands:2, slide:-45, gap:130},     // chống đầu côn xuống sàn
    // tư thế chuẩn người dùng chốt 14/12/2026, dáng đầy đủ ở `TU_THE` trong nhay.py
    di:{hands:1, slide:150, gap:130}, chay:{hands:2, slide:60, gap:125},   // đi: vắt sau lưng một tay. Chạy: hai tay ép côn dọc theo thân, song song với lưng
    thu_cao:{hands:2, slide:50, gap:230}, thu_thap:{hands:2, slide:0, gap:200}, thu_danh:{hands:2, slide:0, gap:215},
  };
  // Những quãng người nằm hoặc ngồi trên sàn, kể cả lúc ngã xuống và lúc chống dậy. Lăn nhanh thì không tính.
  function downs(w,a,K) {
    const out = [], end = w.sc.duration, rot = t => { const r = at(K,'r',t); return Math.atan2(Math.sin(r),Math.cos(r)); };
    const rate = t => Math.abs(at(K,'r',t+.02)-at(K,'r',t-.02))/.04;
    const low = t => at(K,'y',t) < 25 && at(K,'H',t)+60-60*Math.cos(rot(t)) < 105;
    const pinned = t => (w.sc.flow.plants || []).some(p => p.by === a.id && p.part !== 'weapon' && t > p.t0-.1 && t < p.t1+.1);
    let s = null;
    for (let t = 0; t <= end; t += DT) {
      const on = low(t) && rot(t) < (s ? -.22 : -.7) && rate(t) < 9 && !pinned(t);   // chỉ nằm ngửa: r âm
      if (on && s == null) s = t;
      if (!on && s != null) { const l = out.at(-1); if (l && s-l.t1 < .2) l.t1 = t; else if (t-s > .1) out.push({t0:s-.08, t1:t}); s = null; }   // nhổm hông rồi nằm lại thì vẫn là một lần nằm
    }
    return out;
  }
  const held = (w,a,t) => {
    if ((a._downs ||= downs(w,a,w._flow[a.id])).some(d => t >= d.t0 && t <= d.t1)) return Math.atan2(Math.sin(at(w._flow[a.id],'r',t)),Math.cos(at(w._flow[a.id],'r',t))) < -1.28 ? 'nam' : 'ngoi';
    const dd = blocking(w,a,t); if (dd && dd.e > .05) return dd.kind === 'cao' ? 'do_cao' : 'do';
    const hit = w.sc.flow.contacts.find(c => c.by === a.id && !c.part && t-c.t > -.26 && t-c.t < .1); if (hit) return hit.g || 'duoi';   // ra đòn thì bỏ thế đứng. Ghi `g` ở điểm chạm khi đòn cần thế cầm riêng, như đâm ngược một tay
    // Mốc có `g` thì theo mốc cho tới mốc `g` kế tiếp. g:'tu' trả lại cho máy tự chọn.
    const k = (a._gkeys ||= w.sc.flow[a.id].filter(q => q.g)).findLast(q => q.t <= t+.06);
    const air = at(w._flow[a.id],'y',t) > 24 || at(w._flow[a.id],'y',t+.08) > 24;   // rời đất thì kéo côn về trước, cầm hai tay
    if (k && k.g !== 'tu' && !(air && /^(di|chay)$/.test(k.g))) return k.g;
    if ((w.sc.flow.plants || []).some(p => p.by === a.id && p.part === 'weapon' && t > p.t0-.15 && t < p.t1+.05)) return 'choc';
    for (const c of w.sc.flow.contacts) {
      const n = t-c.t;
      if (c.by === a.id && /^foot/.test(c.part || '') && n > -.2 && n < .18) return 'mot';
      if (c.by === a.id && !c.part && n > -.26 && n < .14) return 'duoi';
      if (c.by !== a.id && c.to === 'weapon' && n > -.16 && n < .16 && !chup(w,c)) return 'rong';
    }
    return 'giua';
  };
  function holdStep(w,a) {
    const kind = held(w,a,w.t), q = HOLD[kind] || HOLD.giua, first = a._grip == null, to = (v,x,m) => first ? x : v+clamp(x-v,-m,m);
    if (kind === 'nam' && a._grip !== 'nam') { const o = w.actors.find(x => x !== a); a._lieSide = Math.cos(at(w._flow[a.id],'w',w.t+.1)+at(w._flow[a.id],'r',w.t+.1))*a.fTarget*(a.x-o.x) > 0 ? 1 : -1; }   // đầu côn nào đang hướng ra xa đối thủ
    a._grip = kind; // đòn côn sắp chạm: đầu côn dừng ngay chỗ chạm, không xiên dài qua người
    const c = kind === 'duoi' && w.sc.flow.contacts.find(c => c.by === a.id && !c.part && Math.abs(w.t-c.t) < .27), base = WEAPON_DEFS.staff.seg;
    const want = kind === 'nam' ? (a._lieSide > 0 ? 180 : -90) : c ? (c.s > 60 ? c.s+12-base.to : c.s < -60 ? c.s-12-base.from : 0) : q.slide;
    const left = c && c.t > w.t ? Math.max(1,Math.round((c.t-w.t)/DT)-1) : 99;   // phải trượt xong đúng lúc chạm
    a._slide = to(a._slide || 0,want,Math.max(q.hands === 1 ? 14 : 11,c ? Math.abs(want-(a._slide || 0))/left : 0)); a._gap = to(a._gap || 0,q.gap,5); a._one = to(a._one || 0,q.hands === 1 ? 1 : 0,DT/.12);
  }
  // Tay rảnh làm gì: mốc có ghi hB gần đó thì theo mốc. Không ghi thì đang đá hất ra sau giữ thăng bằng, còn lại lập chưởng trước ngực.
  function spare(w,a) {
    const R = a.J.shoulderB, t = w.t, keys = a._bkeys ||= w.sc.flow[a.id].filter(q => q.hB).map(q => q.t);
    const theo = keys.some(x => Math.abs(x-t) < .14) ? 1 : 0, k = a._theo = a._theo == null ? theo : a._theo+clamp(theo-a._theo,-DT/.13,DT/.13), e = k*k*(3-2*k), M = a.J.handB;   // đổi dần trong .13 giây, bật tắt tức thì thì tay nhảy 146 px
    const kick = w.sc.flow.contacts.some(c => c.by === a.id && /^foot/.test(c.part || '') && Math.abs(t-c.t) < .25), v = kick ? [-118,-34] : [134,-26], s = a._spare ||= {x:v[0], y:v[1]};
    s.x += (v[0]-s.x)*.2; s.y += (v[1]-s.y)*.2;
    return {x:lerp(R.x+s.x*a.fx,M.x,e), y:lerp(R.y+s.y,M.y,e)};
  }
  // Nằm hay chống dậy: lòng bàn tay sau tì sàn. Còn nằm thì tay trượt theo người, bắt đầu ngồi dậy thì ghim một chỗ để thấy rõ lực chống.
  function palm(w,a) {
    const d = (a._downs ||= downs(w,a,w._flow[a.id])).find(d => w.t >= d.t0 && w.t <= d.t1+.14);
    if (!d) { a._palm = null; return; }
    const J = a.J, R = J.shoulderB, r = Math.atan2(Math.sin(a.pose.rot),Math.cos(a.pose.rot)), want = R.x+a.fTarget*58;
    const p = a._palm ||= {x:R.x-a.fTarget*30}; if (r < -1.25) p.x += (want-p.x)*.3;
    const u = clamp01(Math.min((w.t-d.t0)/.12,(d.t1+.14-w.t)/.14)), e = u*u*(3-2*u);
    bend(a,'handB',{x:lerp(J.handB.x,p.x,e), y:lerp(J.handB.y,a.ground-7,e)});
  }

  // Côn đi trước, hai tay bám theo: tay sau trượt dọc thân côn nhưng không rời khỏi nó. Với không tới thì kéo cả côn về phía vai.
  function gripStaff(a,hit,butt) {
    const J = a.J, R = J.shoulderB, len = (DIM.upper+DIM.fore)*.98, home = -(a._gap ?? weaponGeom(a).D.spacing);
    // Mỗi bước trượt dần về chỗ nắm gốc. Không có đoạn này thì chỗ nắm phụ thuộc cả trận trước đó.
    let want = a._slip ?? home; want += clamp(home-want,-5,5); if (Math.abs(want) < 26) want = -26;
    const top = butt ? -26 : hit ? -105 : Math.max(home*.78,-168);   // tay sau không trượt quá gần tay trước, nếu không đuôi côn thò dài sau lưng
    for (let pass = 0; pass < 3; pass++) {
      const G0 = weaponGeom(a), cq = Math.cos(a._q || 0), G = {...G0, at:s => G0.at(s*cq)}, D = G.D; let best = null, cost = 1e9, near = null, far = 1e9;
      for (let s = D.seg.from+8; s <= Math.max(D.seg.from+12,hit || butt || a._block ? top : Math.min(top,D.seg.from+.36*(D.seg.to-D.seg.from))); s += 4) {
        const p = G.at(s), d = Math.hypot(p.x-R.x,p.y-R.y), c = Math.abs(s-want)+Math.abs(s-home)*.25;
        if (d <= len && c < cost) { cost = c; best = s; }
        if (d < far) { far = d; near = s; }
      }
      if (best != null) { a._slip = best; break; }
      const p = G.at(near), m = (far-len+3)/far;
      bend(a,'handF',{x:J.handF.x+(R.x-p.x)*m, y:J.handF.y+(R.y-p.y)*m}); a._slip = near;
    }
    const p = weaponGeom(a).at(a._slip*Math.cos(a._q || 0)); bend(a,'handB',p);
  }

  // Côn dài nên một đầu hay chạm sàn. Tay trượt dọc thân côn về phía đầu đó trước, hết cỡ rồi sàn mới đẩy lệch góc côn.
  function floorSlide(w,a,G) {
    const dy = G.dir.y, room = a.ground-6-G.grip.y; if (Math.abs(dy) < .08 || room <= 0) return;
    const down = dy > 0, end = down ? G.D.seg.to : -G.D.seg.from, over = end-room/Math.abs(dy); if (over <= 0) return;
    const c = w.sc.flow.contacts.find(c => c.by === a.id && !c.part && Math.abs(w.t-c.t) < .12), keep = c && (c.s > 0) === down ? Math.abs(c.s)+12 : 45;
    const m = Math.min(over,Math.max(0,end-keep),45); a._slide = (a._slide || 0)+(down ? -m : m);
  }
  // Nén lực trước đòn côn: hông hạ, thân vặn ngược, chân sau đạp bung bụi rồi côn mới đi.
  const COIL = {t:.24, peak:.12, dip:.1, lean:.12};
  function coil(w,a) {
    let e = 0; if (!weaponGeom(a).D.twoHand || a.yOff < -6) return 0;
    for (const c of w.sc.flow.contacts) if (c.by === a.id && !c.part) {
      const n = c.t-w.t; if (n <= 0.02 || n > COIL.t) continue;
      e = Math.max(e,n > COIL.peak ? (COIL.t-n)/(COIL.t-COIL.peak) : (n-.02)/(COIL.peak-.02));
      if (Math.abs(n-COIL.peak) <= DT*.51) { const q = a.J.footB, d = Math.sign(a.x-w.actors.find(x => x !== a).x) || 1; for (let i = 0; i < 8; i++) w.particles.push({type:'dust', x:q.x+(w.rng()-.5)*20, y:a.ground-4, vx:d*(140+w.rng()*300), vy:-w.rng()*130, r:8+w.rng()*11, life:.5, max:.5}); }
    }
    return e*e*(3-2*e);
  }

  // Sàn đẩy côn lệch khỏi góc của mốc. Phần lệch chỉ được đổi dần, nếu không côn dựng đứng sát sàn sẽ lật bên trong một bước.
  function turnEase(a,raw) {
    const d = a.J.wDir, r0 = Math.atan2(raw.y,raw.x), want = Math.atan2(Math.sin(Math.atan2(d.y,d.x)-r0),Math.cos(Math.atan2(d.y,d.x)-r0));
    const off = a._floorTurn = (a._floorTurn || 0)+clamp(want-(a._floorTurn || 0),-.16,.16);
    a.J.wDir = {x:Math.cos(r0+off), y:Math.sin(r0+off)};
  }
  // Khớp không được đổi vận tốc quá gắt trong một bước. Không đụng bàn tay cầm vũ khí, tay bám côn và chi đang ra đòn.
  const CALM = 92;
  function calm(w,a) {
    const M = a._calm ||= {}, busy = w.sc.flow.contacts.filter(c => c.by === a.id && c.part && Math.abs(w.t-c.t) < DT*3.5).map(c => c.part), two = weaponGeom(a).D.twoHand;
    for (const k of ['footF','footB','kneeF','kneeB','handB','head']) {
      const p = a.J[k], m = M[k];
      if (m && !busy.includes(k) && !(k === 'handB' && two)) {
        const ax = p.x-m.x-m.vx, ay = p.y-m.y-m.vy, d = Math.hypot(ax,ay);
        if (d > CALM) { if (/knee|head/.test(k)) a.J[k] = {x:m.x+m.vx+ax*CALM/d, y:m.y+m.vy+ay*CALM/d}; else bend(a,k,{x:m.x+m.vx+ax*CALM/d, y:Math.min(a.ground,m.y+m.vy+ay*CALM/d)}); }
      }
      const q = a.J[k]; M[k] = {x:q.x, y:q.y, vx:m ? q.x-m.x : 0, vy:m ? q.y-m.y : 0};
    }
  }

  /* ---------- người sống (`flow.song`, DC-69) ----------
     Dáng ở các mốc là đích, còn tay, lưng, đầu đuổi theo đích bằng lò xo: tới trễ, vượt qua rồi lắng lại, và bị thân kéo khi đổi tốc độ.
     Lúc không ra đòn thì người nhún, thở, dồn trọng tâm qua lại, hai tay vẽ vòng nhỏ lệch nhịp nhau. Quanh điểm chạm của chính mình mọi thứ về đúng mốc.
     song: true hoặc {a:1, b:.8} là độ mạnh từng người. */
  const SONG = {lo:{hFx:[6.2,.62], hFy:[6.2,.62], hBx:[4.3,.5], hBy:[4.3,.5], lean:[5,.55], headTilt:[3.8,.45], pelvisH:[6.5,.7]},   // [tần số Hz, độ tắt]
    nhun:1.75, tay:[15,12], phu:[26,20], hong:10, nguoi:.045, dau:.06, don:17, vai:27, lech:90};
  /* Chuỗi lực của một đòn: gót đạp và hông nén → hông lao tới → vai quật → tay hay chân tới sau cùng. Mỗi dòng là [giây so với lúc chạm, lượng].
     hong: hông lên xuống px, toi: hông đi trước px, vai: vặn vai (-1 kéo về, 1 đưa tới), tre: tay đánh còn bị giữ lại bao nhiêu px, l: thân ngả. */
  const LUC = {
    dam:{hong:[[-.3,0],[-.17,-24],[-.07,9],[0,0],[.1,-8],[.26,0]], toi:[[-.3,0],[-.18,-20],[-.07,20],[0,0],[.08,10],[.28,0]], vai:[[-.3,0],[-.15,-1.1],[-.085,-.9],[-.01,1.25],[.09,1.4],[.34,0]], tre:[[-.2,0],[-.1,46],[-.055,38],[-.015,0]], l:[[-.3,0],[-.16,-.1],[-.06,.07],[0,0],[.08,.06],[.26,0]]},
    da:{hong:[[-.32,0],[-.19,-22],[-.08,5],[0,0],[.12,0]], toi:[[-.32,0],[-.2,-14],[-.08,12],[0,0],[.12,0]], vai:[[-.32,0],[-.18,1.1],[-.08,.7],[0,-1.25],[.12,-1.4],[.36,0]], tre:[[0,0]], l:[[-.32,0],[-.2,.08],[-.1,0]]},
  };
  function noi(L,n) {
    if (n <= L[0][0] || n >= L.at(-1)[0]) return 0;
    let i = 1; while (L[i][0] < n) i++;
    const [t0,v0] = L[i-1], [t1,v1] = L[i], u = (n-t0)/(t1-t0); return v0+(v1-v0)*u*u*(3-2*u);
  }
  function chuoi(w,a,k) {
    const o = {hong:0, toi:0, vai:0, l:0, F:0, B:0, vao:0}; if (a.yOff < -6) return o;
    const D = a._don ||= [...w.sc.flow.contacts.filter(c => c.by === a.id).map(c => [c.t,c.part]),...(w.sc.flow.phep || []).filter(q => q.by === a.id && (q.loai === 'dan' || q.loai === 'ho' && q.kieu === 'vo')).map(q => [q.t0,q.part || 'handF'])];
    for (const [t,part] of D) {
      const n = w.t-t; if (n < -.34 || n > .38 || !part) continue;
      const M = /^(foot|knee)/.test(part) ? LUC.da : LUC.dam, B = /B$/.test(part) ? -1 : 1, e = k*(D.some(q => q[0] > t && q[0]-t < .3) && n > 0 ? .5 : 1);
      o.hong += noi(M.hong,n)*e; o.toi += noi(M.toi,n)*e; o.l += noi(M.l,n)*e; o.vai += noi(M.vai,n)*B*e; if (M === LUC.dam) o[B > 0 ? 'F' : 'B'] += noi(M.tre,n)*e;
      if (n < .34) o.vao = Math.max(o.vao,clamp01(Math.min((n+.32)/.1,(.36-n)/.14)));
    }
    return o;
  }
  function song(w,a,K,rot) {
    const c = w.sc.flow.song, k = c === true ? 1 : c?.[a.id] || 0; if (!k) { a.vai = null; return null; }
    const t = w.t, S = a._song ||= {}, moi = S.t == null || t-S.t > .2 || t < S.t, dt = moi ? 0 : t-S.t, P = a.pose; S.t = t;
    const gan = (q,vao,ra) => { const d = t-q.t, u = d < 0 ? clamp01(1+d/vao) : clamp01(1-(d-(q.hold || 0))/ra); return u*u*(3-2*u); };
    const C = w.sc.flow.contacts, dung = Math.max(0,...C.filter(q => q.by === a.id).map(q => gan(q,.09,.07))), dinh = Math.max(0,...C.filter(q => q.by !== a.id).map(q => gan(q,.05,.3)));
    const nam = Math.max(0,...(w.sc.flow.grips || []).filter(q => q.by === a.id || q.to).map(q => clamp01(Math.min((t-q.t0)/.08+1,(q.t1-t)/.08+1))));
    // thở và nhún: chỉ khi đứng trên đất, nhạt dần lúc đang ra đòn hay vừa dính đòn
    S.dat = clamp01((S.dat ?? 1)+(a.yOff > -6 && P.pelvisH > 115 && Math.abs(rot) < .25 ? 1 : -1)*dt/.15);
    const yen = k*S.dat*(1-dung)*(1-dinh), p = 2*Math.PI*SONG.nhun*t+(a.id === 'a' ? 0 : 1.9), f = Math.sin, g = Math.cos;
    const D = {hFx:P.hFx+yen*SONG.tay[0]*g(p*.5+.6), hFy:P.hFy+yen*SONG.tay[1]*f(p-.5), hBx:P.hBx+yen*SONG.phu[0]*f(p*.5-.9), hBy:P.hBy+yen*SONG.phu[1]*g(p*.82+.4),
      lean:P.lean+yen*SONG.nguoi*f(p*.5), headTilt:P.headTilt+yen*SONG.dau*f(p*.5-1.1), pelvisH:P.pelvisH-yen*SONG.hong*(.5-.5*g(p))};
    const L = chuoi(w,a,k*(1-dinh)); a.x += yen*SONG.don*f(p*.5+.3)*(1-L.vao)+L.toi*a.fTarget;
    D.pelvisH += L.hong; D.lean += L.l; D.hFx -= L.F; D.hBx -= L.B;
    const V = clamp((P.hFx-P.hBx)/220,-1,1)*.5; S.vai = moi ? V : S.vai+((lerp(V+yen*.25*f(p*.5-.4),L.vai,L.vao))-S.vai)*.42; a.vai = S.vai*SONG.vai;   // vai: px mỗi bên
    const X = K.x ? at(K,'x',t) : 0, vx = moi ? 0 : (X-S.X)/dt, ax = moi ? 0 : clamp((vx-S.vx)/dt,-9000,9000); S.X = X; S.vx = vx; S.ax = (S.ax || 0)*.6+ax*.4;
    for (const m in SONG.lo) {
      const [hz,tat] = SONG.lo[m], o = 2*Math.PI*hz, q = S[m] ||= {x:D[m], v:0}, la = m === 'lean' || m === 'headTilt', tay = m[0] === 'h' && !la;
      if (moi) { q.x = D[m]; q.v = 0; }
      else for (let i = 0; i < 2; i++) { q.v += (o*o*(D[m]-q.x)-2*tat*o*q.v-(m === 'hFx' || m === 'hBx' ? S.ax*a.fTarget*.35*k : 0))*dt/2; q.x += q.v*dt/2; }
      const tran = la ? .3 : m === 'pelvisH' ? 22 : SONG.lech, e = Math.max(dung,tay ? nam : 0);
      const ra = D[m]+clamp(q.x-D[m],-tran,tran)*k*(1-e); if (e > .98) { q.x = D[m]; }
      P[m] = ra; a.sp[m].x = ra;
    }
    return {lean:P.lean, head:P.headTilt};
  }

  /* ---------- một bước ---------- */
  function step(w) {
    const T = w._flow ||= build(w), t = w.t;
    if (w.step === 0) w._safe = w._kick = w._mood = null;   // tua lại phải cho cùng đường máy
    for (const a of w.actors) {
      const K = T[a.id];
      a.prevJ = a.J; a.prevRest = a.rest = 0; a.crisp = true; a.rawArms = true; a.bendOvr = null; a.thick = THICK*(w.sc.flow.bulk?.[a.id] || 1); a.motion = null;
      const nhu = mem(w,a,K), ME = w._mem ||= {...MEM, ...(w.sc.flow.mem === true ? null : w.sc.flow.mem)}, cham = k => ME[k[0] === 'h' ? k.slice(0,2) : k] || 0, get = k => at(K,k,nhu ? t-cham(k)*nhu : t), x0 = a.x;
      a.x = get('x'); a.yOff = -Math.max(0,get('y')); a.fx = get('f'); a.fTarget = Math.sign(a.fx) || 1;
      if (Math.abs(a.fx) < .08) a.fx = .08*(Math.sign(a.fx) || 1);
      a.dep = get('z'); { const n = clamp01(get('nhin')), o = w.actors.find(q => q !== a), d = Math.sign((o?.x ?? a.x+1)-a.x) || 1; a.nhin = n > .01 && o?.J ? {k:n, d, to:o.J.head, gay:n > .5 && Math.abs(a.fx) < .85 && (a.fx-at(K,'f',t-DT))*d < -.01} : null; a._goi = clamp01(get('goi')); } a._duoi = clamp01(get('duoi')); a._q = get('q'); a._v = get('v'); a._len = w.sc.flow.blade?.[a.id] || 0; a._vet = w.sc.flow.vet?.[a.id]; a._bong = (w.sc.flow.bongcon || []).find(q => q.by === a.id && w.t >= q.t0 && w.t <= q.t1); a._mo = typeof w.sc.flow.vetmo === 'object' ? w.sc.flow.vetmo?.[a.id] : w.sc.flow.vetmo;      // vetmo: một số, hoặc riêng từng người {a:.75,b:.45}
      let lean = get('l'), hFx = get('hF0'), hBx = get('hB0'), head = get('hd');
      if (w.sc.flow.mem) {
        const v = (at(K,'x',t+DT)-at(K,'x',t-DT))/(2*DT), g = a._vmem == null ? 0 : clamp((v-a._vmem)/DT,-9000,9000); a._vmem = v; a._gmem = (a._gmem || 0)*.8+g*.2;
        const k = clamp(-a._gmem*a.fTarget*ME.keo,-ME.tran,ME.tran)*nhu; lean += k; head -= k*.5;
      }
      a._jolt = (a._jolt || []).filter(j => t-j.t < .4);
      for (const j of a._jolt) {
        const n = t-j.t, e = j.k*Math.min(1,n/.034)*Math.exp(-n/.09)*Math.cos(n*16)*j.dir*a.fTarget;
        lean += e*.2; head += e*.26; hFx += e*24; hBx += e*30; if (j.lui) a.x += j.lui*Math.min(1,n/.034)*Math.exp(-n/.16);
      }
      if (w.sc.flow.rides) ride(w,a,get('H'));
      const r = get('r'), rot = Math.atan2(Math.sin(r),Math.cos(r)); a.pose = {rot};
      const U = upright(w,a,lean,get('H'),Math.max(Math.abs(get('fF0')),Math.abs(get('fB0')))), straight = U.l-lean; lean = U.l;
      a.pose = {pelvisH:U.H, lean, headTilt:head, hFx, hFy:get('hF1'), hBx, hBy:get('hB1'), fFx:get('fF0'), fFy:-get('fF1'), fBx:get('fB0'), fBy:-get('fB1'),
        wAng:get('w'), rot, piv:60, aura:0};
      if (a._wa != null && WEAPON_DEFS[a.weapon]?.twoHand && Math.abs(a.pose.wAng-a._wa) > (w.sc.flow.lien ? SPIN_LIEN : SPIN) && t-(a._wt ?? -1) < .05) a.pose.wAng = a._wa+Math.sign(a.pose.wAng-a._wa)*(w.sc.flow.lien ? SPIN_LIEN : SPIN);   // chậm thì đuổi kịp dần
      a._wa = a.pose.wAng; a._wt = t;
      for (const k of KEYS) { a.sp[k].x = a.pose[k]; a.sp[k].v = 0; }
      if (w.sc.flow.feel) {
        const e = landing(w,a,rot), c = fold(w,a), s = c.dir*a.fTarget;   // s > 0: bị đánh từ sau lưng
        const b = brace(w,a,rot);
        if (b) {
          const two = weaponGeom(a).D.twoHand, low = two ? 0 : lerp(a.pose.pelvisH,Math.min(a.pose.pelvisH,BRACE.hip),b.e)-a.pose.pelvisH, lift = -BRACE.back*b.back*(two ? .2 : 1);   // cầm côn thì chúi vai tì lực, chỉ lùi chừng 9 px
          a.x += b.slide*(two ? .28 : 1); a.pose.pelvisH += low; a.sp.pelvisH.x = a.pose.pelvisH; a.pose.lean += lift; a.sp.lean.x = a.pose.lean; lean += lift;
        }
        const l0 = a.pose.lean; block(w,a); cross(w,a); lean += a.pose.lean-l0; const fixed = a.pose.lean-l0+straight; a._fixed = fixed;
        const j = crouch(w,a,rot), d = drift(w,a,K,rot);
        for (const [k,v] of [['pelvisH',-a.pose.pelvisH*CROUCH.dip*j],['lean',CROUCH.lean*j],['hFx',-CROUCH.arms*j],['hBx',-CROUCH.arms*1.3*j],['hFy',d],['hBy',d*1.15],['headTilt',d*.004]]) { a.pose[k] += v; a.sp[k].x = a.pose[k]; }
        lean += CROUCH.lean*j; head += d*.004;
        if (w.sc.flow.dem) {   // flow.dem: rơi nhanh chạm đất thì gối nhún tiếp theo đà rồi mới đứng, không khựng chết 1 khung (DC-33)
          const vy = (a._yo ?? a.yOff)-a.yOff; if ((a._yo ?? 0) < -6 && a.yOff > -6 && -vy > DEM.v) a._dem = {t:w.t, A:Math.min(DEM.sau,-vy*DEM.k)}; a._yo = a.yOff;
          const m = a._dem, n = m ? (w.t-m.t)/DEM.tau : 9;
          if (n < 6 && a.yOff > -6) { const d = Math.min(m.A*n*Math.exp(1-n),Math.max(0,a.pose.pelvisH-KHUY.thap)); a.pose.pelvisH -= d; a.sp.pelvisH.x = a.pose.pelvisH; a.pose.lean += d*.003; a.sp.lean.x = a.pose.lean; }
        }
        a._san = clamp01((a._san ?? 1)+(a.yOff > -6 ? 1 : -1)/(60*.12));   // vừa chạm đất thì khụy dồn từ đòn trước tăng dần 0.12 s, không bật nguyên độ sâu trong 1 khung (DC-33)
        if (w.sc.flow.khuy && a.yOff > -6) { const d = Math.min(khuy(w,a)*a._san*a._san*(3-2*a._san),Math.max(0,a.pose.pelvisH-KHUY.thap)); if (d) { a.pose.pelvisH -= d; a.sp.pelvisH.x = a.pose.pelvisH; a.pose.lean += d*.0025; a.sp.lean.x = a.pose.lean; } if (a._gat) { a.pose.lean -= .6*a._gat; a.sp.lean.x = a.pose.lean; a.pose.headTilt += .5*a._gat; a.sp.headTilt.x = a.pose.headTilt; a.pose.wAng += .6*a._gat*(Math.sign(a.fx) || 1); a.sp.wAng.x = a.pose.wAng; } }   // flow.khuy: bật khuỵu từ từ
        const n = coil(w,a); if (n) { a.pose.pelvisH *= 1-COIL.dip*n; a.sp.pelvisH.x = a.pose.pelvisH; a.pose.lean -= COIL.lean*n; a.sp.lean.x = a.pose.lean; lean -= COIL.lean*n; }
        a._dip = e; a.x += c.dir*30*Math.abs(c.k); head -= s*.4*c.k;
        for (const [k,v] of [['pelvisH',a.pose.pelvisH*(1-LAND.dip*e)-a.pose.pelvisH],['lean',.12*e-s*.6*c.k],['headTilt',-s*.4*c.k],['hFx',-s*45*c.k],['hBx',-s*55*c.k]]) { a.pose[k] += v; a.sp[k].x = a.pose[k]; }
        lean += .12*e-s*.6*c.k;
      }
      const bd = a.pose.lean, sg = song(w,a,K,rot); if (sg) { lean += sg.lean-bd; head = sg.head; a._fixed = (a._fixed || 0)+(sg.lean-bd)*.6; }
      a.sepX = 0; a.solve(false); a.vx = a.x-x0;
      if (w.sc.flow.dual?.includes(a.id)) {
        const s = Math.sign(a.fx) || 1, n = a.pose.rot*s, x = Math.cos(a._v)*a.fx, y = Math.sin(a._v); a.J.vDir = {x:x*Math.cos(n)-y*Math.sin(n), y:x*Math.sin(n)+y*Math.cos(n)};
        for (const p of [a.prevJ,...a.ghosts.map(g => g.J)]) if (p && !p.vDir) p.vDir = {...a.J.vDir};
      }
      if (w.sc.flow.softSpine) spine(w,a,K,at(K,'l',t-.07)+(a._fixed || 0),lean,head,rot);
      if (coDao(w,a.id)) camDao(w,a,K);
      const face = K.faces.findLast(q => q.t <= t); a.face = face ? face.face : 'angry';
      // chân
      const flying = a.yOff < -6 || Math.abs(rot) > .25, f = a.fTarget;
      for (const side of ['F','B']) {
        const lift = get('f'+side+'1'), free = flying || lift > 8;
        const wish = free ? {...a.J['foot'+side]} : {x:a.x+get('f'+side+'0')*f, y:a.ground};
        const ahead = (u,than) => { const q = t+u*STEP.time; return at(K,'x',q)+(than ? 0 : at(K,'f'+side+'0',q)*(Math.sign(at(K,'f',q)) || 1)); };
        foot(w,a,K,side,wish,ahead,free);
        const s = K.feet[side];
        // Lúc vừa rời hay chạm đất thì trộn dần, không nhảy chỗ.
        const v = K.pos[side] ||= {x:s.x, y:s.y}, gap = Math.hypot(s.x-v.x,s.y-v.y), max = (w.sc.flow.footSpeed || 44)+Math.abs(a.vx)+(w.sc.flow.softSpine ? Math.abs(r-at(K,'r',t-DT))*330 : 0);
        const m = gap > max ? max/gap : 1; v.x += (s.x-v.x)*m; v.y += (s.y-v.y)*m;
        bend(a,'foot'+side,{x:v.x, y:Math.min(v.y,a.ground)});
      }
    }
    if (w.sc.flow.feel) for (const a of w.actors) if (weaponGeom(a).D.twoHand) holdStep(w,a);
    meet(w); plant(w);
    for (const a of w.actors) {
      let G = weaponGeom(a), D = G.D;
      if (D.twoHand && w.sc.flow.feel) { floorSlide(w,a,G); G = weaponGeom(a); D = G.D; }
      // Côn không đâm xuống sàn.
      const end = G.dir.y > 0 ? D.seg.to : D.seg.from, room = a.ground-6-G.grip.y;
      if (G.dir.y*end > room && room > 0) { const y = room/end; a.J.wDir = {x:(G.dir.x < 0 ? -1 : 1)*Math.sqrt(Math.max(0,1-y*y)), y}; }
      if (w.sc.flow.feel) turnEase(a,G.dir);
      if (D.twoHand && w.sc.flow.feel) {
        // `free`: tay sau rời côn để lập chưởng, đánh hay chụp. {by, t0, t1}
        let e = Math.max(0,...(w.sc.flow.free || []).filter(q => q.by === a.id).map(q => clamp01(Math.min((w.t-q.t0)/.12,(q.t1-w.t)/.12))));
        const u = a._one, one = u*u*(3-2*u);
        const tu = e > 0 ? {...a.J.handB} : null, ranh = e < 1 ? spare(w,a) : tu, own = tu ? {x:lerp(ranh.x,tu.x,e), y:lerp(ranh.y,tu.y,e)} : ranh; e = Math.max(e,one); a._free = e;
        if (e < 1) gripStaff(a,w.sc.flow.contacts.some(c => c.by === a.id && !c.part && Math.abs(w.t-c.t) < .06),w.sc.flow.contacts.some(c => c.by === a.id && c.s < -60 && Math.abs(w.t-c.t) < .16));
        if (e > 0) bend(a,'handB',{x:lerp(a.J.handB.x,own.x,e), y:lerp(a.J.handB.y,own.y,e)});
      }
      else if (D.twoHand) {
        // Tay sau trượt dọc thân côn tới chỗ với được.
        const H = weaponGeom(a), R = a.J.shoulderB, len = (DIM.upper+DIM.fore)*.97;
        const s = [-D.spacing,-50,-30,40,70].find(q => { const p = H.at(q); return Math.hypot(p.x-R.x,p.y-R.y) < len; });
        if (s != null) { a._two = Math.min(1,(a._two ?? 1)+.2); a._twoAt = (a._twoAt ?? s)+(s-(a._twoAt ?? s))*.3; } else a._two = Math.max(0,(a._two ?? 1)-.2);
        const p = H.at(a._twoAt ?? -D.spacing), h = a.J.handB, to = {x:lerp(h.x,p.x,a._two)-R.x, y:lerp(h.y,p.y,a._two)-R.y};
        // Đổi tay cầm cũng phải đi một quãng, không nhảy chỗ.
        const v = a._rear ||= {...to}, d = Math.hypot(to.x-v.x,to.y-v.y), m = Math.min(1,.6,52/(d || 1));
        v.x += (to.x-v.x)*m; v.y += (to.y-v.y)*m;
        bend(a,'handB',{x:R.x+v.x, y:R.y+v.y});
      }
      if (w.sc.flow.feel) palm(w,a);
      for (const k of ['handF','handB']) if (a.J[k].y > a.ground-4 && !(D.twoHand && w.sc.flow.feel)) bend(a,k,{x:a.J[k].x, y:a.ground-4});
    }
    ruon(w);
    for (const a of w.actors) trails(w,a);
    if (w.sc.flow.grips) hold(w);
    for (const a of w.actors) { const q = (w.sc.flow.offhand || []).find(q => q.by === a.id && w.t >= q.t0 && w.t <= q.t1); if (q && !a._off) w.sfx('slash',a,.5); a._off = q ? q.ang ?? .65 : 0; }   // offhand: rút đao thứ hai, {by, t0, t1, ang}
    if (w.sc.flow.feel) for (const a of w.actors) calm(w,a);
    if (w.sc.flow.khop) for (const a of w.actors) khop(w,a);
    if (w.sc.flow.ikmem) for (const a of w.actors) for (const end of ['handF','handB']) {      // ikmem: tay gần duỗi hết thì ghìm mềm lại, khuỷu khỏi bật. Chừa lúc chạm, lúc vung hụt và lúc nắm nhau (DC-109)
      const J = a.J, t = w.t, [root,mid,l1,l2] = LIMB_CHAIN[end], R = J[root], E = J[end], M = J[mid], L = l1+l2, ds = .06*L, da = L-ds, u = E.x-R.x, v = E.y-R.y, d = Math.hypot(u,v); if (d <= da) continue;
      if ((w.sc.flow.grips || []).some(q => t > q.t0-.1 && t < q.t1+.1)) continue;
      let e = 1; for (const c of w.sc.flow.contacts) if ((c.by === a.id ? c.part || 'handF' : c.to) === end) e = Math.min(e,clamp01(Math.abs(t-c.t)/.07)); for (const c of w.sc.flow.cues || []) if (c.sfx === 'vut' && c.by === a.id) e = Math.min(e,clamp01(Math.abs(t-c.t-.05)/.07));
      const n = lerp(d,da+ds*(1-Math.exp(-(d-da)/ds)),e*e*(3-2*e)), side = u*(M.y-R.y)-v*(M.x-R.x), q = ik2(R.x,R.y,R.x+u/d*n,R.y+v/d*n,l1,l2,side >= 0 ? 1 : -1); J[mid] = q.j; J[end] = q.e;
    }
    for (const a of w.actors) goiSan(a);
    if (typeof smearTrack === 'function') smearTrack(w);
    if (w.sc.flow.gon) gonStep(w);
    strikeFx(w);
    if (w.sc.flow.throws) blades(w);
    for (const c of w.sc.flow.cues || []) if (Math.abs(t-c.t) <= DT*.51) {
      const a = w.byId[c.by];
      if (c.sfx) w.sfx(c.sfx,a,c.k ?? .7);
      if (c.im) w.cues.push({frame:w.frame, type:'im', pan:0, w:'', k:1, dai:c.im, seed:w.frame});       // im: nhạc tắt hẳn bấy nhiêu giây trước tuyệt chiêu
      if (c.am) w._am = {at:w.frame, n:c.am};
      if (c.white) w._white = {k:w.sc.flow.gon ? Math.min(.2,c.white) : c.white, at:w.frame, mau:w.sc.flow.gon && (w.sc.flow.sect?.[c.by] === 'tinhtuc' ? '150,90,255' : '255,196,96')};                                                    // lóe trắng một khung
      if (c.song) sectWave(w,a,c.song,c.k ?? 1,c.lech);
      if (c.stop) { w.freeze = Math.max(w.freeze,c.stop); if (!(w.sc.flow.rung && w.sc.flow.contacts.some(q => Math.abs(q.t-c.t) < .03))) w._nan = null; }   // flow.rung: cue khựng đi kèm cú chạm thì người trúng vẫn rung (DC-109)
        // đánh hụt nện sàn cũng phải thấy nặng
      if (c.dust) w.dust(a,c.dust);
      if (c.land) w.land(a,c.land);
      if (c.ring && !gonFx(w)) w.ring(a.J[c.ring].x,a.J[c.ring].y,'#ffffff',620,.2,6);  // vòng sáng ở một khớp, để mắt nhìn vào tay nắm
      if (c.fx) sectFx(w,a,c.fx,c.part,c.k ?? 1);
      if (c.slow) { w.slowLeft = Math.round(c.slow[0]/DT); w.slowScale = c.slow[1]; w.slowAcc = 0; }
    }
    if (w.sc.flow.lose) drops(w);
    if (w.sc.flow.danh) danhStep(w);
    const mm = w.sc.music?.moc; if (mm) { const A = w.sc.music.acts ||= []; while (A.length < mm.lvl.length && t >= mm.lvl[A.length][0]) A.push({t:w.frame*DT, lvl:mm.lvl[A.length][1]}); if (w.sc.music.chot == null && t >= mm.chot) w.sc.music.chot = w.frame*DT; }   // moc: mốc nhạc theo giờ phim, đổi sang giờ video ở lượt chạy thử
    for (const a of w.actors) {
      a._nung = Math.max(0,...(w.sc.flow.nung || []).filter(q => q.by === a.id).map(q => clamp01(Math.min((t-q.t0)/.3,(q.t1-t)/.35))));
      a._an = Math.max(0,...(w.sc.flow.an || []).filter(q => q.by === a.id).map(q => clamp01(Math.min((t-q.t0)/.05+.01,(q.t1-t)/.07)))); if (a._an > .5) { a.ghosts.length = 0; if (a.wtr) a.wtr.length = 0; if (a.wtrB) a.wtrB.length = 0; }
    }
    if (w.sc.flow.sect) { sectStep(w); sectAir(w); }
  }
  /* ---------- vũ khí rời tay ---------- */
  // `lose`: {by, hand:'F'|'B', t, t1, x1, cao, vong}. Đao văng khỏi tay lúc t, lên cao `cao` px rồi cắm xuống sàn ở x1 đúng lúc t1. Đường bay tính thẳng từ giờ nên tua tới đâu cũng đúng.
  function drops(w) {
    for (const b of w.flowLost ||= w.sc.flow.lose.map(c => ({c, on:false}))) {
      const a = w.byId[b.c.by], c = b.c; if (w.t < c.t) continue;
      if (!b.on) { const G = c.hand === 'B' ? offGeom(a) : weaponGeom(a), p = G.at(50); (a._lost ||= {})[c.hand] = true; Object.assign(b,{on:true, a, D:G.D, x0:p.x, h0:a.ground-p.y, a0:Math.atan2(G.dir.y,G.dir.x), dep:0}); }
      const u = c.t1 > c.t ? clamp01((w.t-c.t)/(c.t1-c.t)) : 1, end = 62, hi = Math.max(c.cao ?? 0,b.h0+1,end), k = Math.sqrt(hi-b.h0), m = Math.sqrt(hi-end), v = u*(k+m)-k;   // parabol qua đỉnh `cao`
      b.x = lerp(b.x0,c.x1,u); b.y = a.ground-(hi-v*v); b.dep = lerp(0,c.z || 0,u);
      const a1 = Math.PI/2+(c.nghieng || .25), n = a1+TAU*Math.round((b.a0-a1)/TAU)+TAU*(c.vong ?? 4); b.ang = lerp(b.a0,n,u);
      if (u === 1 && !b.rest) { b.rest = true; w.sfx('clash',a,.6); w.burst(b.x,a.ground-6,-Math.PI/2,2,12,['#ffffff','#ffd35a'],300,900,.3,4); w.shake = Math.max(w.shake,9); }
    }
  }
  function trails(w,a) {
    const J = a.J, G = weaponGeom(a), H = a.wtr ||= [];
    const TH = a._tay ||= []; TH.push({F:{x:J.handF.x, y:J.handF.y}, B:{x:J.handB.x, y:J.handB.y}}); if (TH.length > 4) TH.shift();   // lịch sử hai tay, cho hướng vệt chém song đao
    // Vệt lấy đầu vũ khí đang đi nhanh hơn, để côn quay hai đầu vẫn chỉ có một cung gọn.
    const q = G.D.twoHand ? a._q || 0 : 0, mid = Math.max(G.D.seg.from,G.D.seg.to*(G.D.twoHand ? .62 : .68)), side = s => { const p = G.at(s*Math.cos(q)); return q ? {...p, z:s*Math.sin(q)} : p; };
    const o = w.actors.find(x => x !== a), sau = G.D.twoHand && -G.D.seg.from > G.D.seg.to*.6;   // cầm gần giữa: hai đầu đều đánh được
    const W2 = a._w2 ||= {1:[], '-1':[]};                             // lịch sử riêng từng đầu côn, đổi đầu không phải xóa vệt (DC-21)
    if (!H.length && a._wn) W2[1].length = W2[-1].length = 0;          // vệt vừa bị xóa từ ngoài (khựng, đổi thế cầm): xóa cả hai
    const ghi = k => {
      const L = W2[k], s1 = k > 0 ? G.D.seg.to : G.D.seg.from, s2 = k > 0 ? mid : G.D.seg.from*.62;
      const X = q ? {tip:side(s1), mid:side(s2), g:side(0)} : {tip:G.at(s1), mid:G.at(s2), g:{...G.grip}}, Z = L[L.length-1], di = Z ? Math.hypot(X.tip.x-Z.tip.x,X.tip.y-Z.tip.y) : 0;
      const dung = G.D.twoHand && Z && di < 3 && Math.hypot(X.g.x-Z.g.x,X.g.y-Z.g.y) < 3;   // côn đứng yên: giữ cung nhát vừa đánh cho vệt phai tại chỗ
      if (dung) { Z.dung = (Z.dung || 0)+1; return 0; }
      L.push(X); if (L.length > (w.sc.flow.lien ? 9 : 6)) L.shift();   // phim `lien`: vệt dài hơn để thấy trọn đường vung
      if (o?.J && Z) { const c = {x:(o.J.neck.x+o.J.pelvis.x)/2, y:(o.J.neck.y+o.J.pelvis.y)/2}; const mx = X.tip.x-Z.tip.x, my = X.tip.y-Z.tip.y, ox = c.x-Z.tip.x, oy = c.y-Z.tip.y; X.toi = mx*ox+my*oy > .34*Math.hypot(mx,my)*Math.hypot(ox,oy) && Math.hypot(mx,my) > 2; }   // đầu này đang chạy về phía đối thủ (theo hướng, không theo khoảng cách: đối thủ né lùi vẫn tính)
      if (G.D.twoHand && Z) {                                           // lấy đà: côn xoay ngược chiều bổ tới, vệt tắt để dồn độ đậm cho pha ra đòn
        const g = p => p.g || G.grip, ang = p => Math.atan2(p.tip.y-g(p).y,p.tip.x-g(p).x), d = Math.atan2(Math.sin(ang(X)-ang(Z)),Math.cos(ang(X)-ang(Z)));
        X.lui = !X.toi && d*(Math.sign(a.fx) || 1)*k < -.05;            // đang lao về phía đối thủ (đâm tới) thì không phải lấy đà
      }
      return di;
    };
    const v1 = ghi(1), v2 = sau ? ghi(-1) : 0;
    const n2 = W2[-1][W2[-1].length-1];
    let e = sau ? a._dau || 1 : 1; if (sau && (e > 0 ? v2 > Math.max(v1*2,35) && n2?.toi : v1 > v2*1.2+4 || !n2?.toi || v2 < 8)) e = -e;   // đuôi côn chỉ giành vệt khi đang quét nhanh vào đối thủ; dừng hay thu côn thì về mũi   // vệt theo đầu đang đi nhanh hơn, có trễ để khỏi nhảy qua lại
    a._dau = e; H.length = 0; H.push(...W2[e]);
    const B = offGeom(a), K = a.wtrB ||= []; if (B) { K.push({tip:{...B.tip}, mid:B.at(B.D.seg.to*.68), g:{...B.grip}}); if (K.length > (w.sc.flow.lien ? 9 : 6)) K.shift(); }
    const L = a.lhist ||= []; L.push({hF:{...J.handF}, hB:{...J.handB}, fF:{...J.footF}, fB:{...J.footB}}); if (L.length > 7) L.shift();
    a._wn = H.length;
    if ((w.sc.flow.tatvet || []).some(q => q.by === a.id && w.t >= q.t0 && w.t <= q.t1)) H.length = K.length = 0;   // đổi thế cầm không phải cú chém: không vẽ vệt
    if (!gonFx(w) && Math.abs(a.vx) > 11 && w.step%3 === 0) a.snapGhost();
    for (const g of a.ghosts) g.life -= DT/.2;
    a.ghosts = a.ghosts.filter(g => g.life > 0);
  }

  /* ---------- máy quay ---------- */
  // Người to trong khung, máy đón trước hướng đi, lùi khi hai người xa nhau.
  function camera(w) {
    const T = w._flow ||= build(w), q = w.t+.12, n = ['a','b'];
    if (w.step === 0 && w.sc.flow.lens) w._mid = null;
    const x = n.map(k => at(T[k],'x',q)), y = n.map(k => Math.max(0,at(T[k],'y',q)));
    let left = 1e9, right = -1e9, top = 1e9;
    for (const a of w.actors) for (const k of ['head','handF','handB','footF','footB']) { const p = a.J[k]; left = Math.min(left,p.x-30); right = Math.max(right,p.x+30); top = Math.min(top,p.y-60); }
    for (const a of w.actors) { const p = weaponGeom(a).at(weaponGeom(a).D.seg.to*.75); left = Math.min(left,p.x); right = Math.max(right,p.x); }
    const z = clamp(W/(Math.abs(x[0]-x[1])+380),.8,1.55), lift = Math.max(...y);
    if (w.sc.flow.tall) return tall(w,T);
    const c = (w.sc.flow.cam || []).findLast(k => k.t <= w.t) || {};
    if (c.shot) return shoot(w,T,c,{x,y,left,right,top,z});
    const zoom = Math.min(1.75,z*(c.zoom || 1));
    // Đưa người vào giữa khung dọc: mặt sàn nằm thấp, đầu không lên quá nửa trên.
    return {x:(x[0]+x[1])/2, z:zoom, y:-lift*.35+(c.y || 0), rot:c.rot || 0, bounds:{left,right,top}};
  }
  // Tâm và cỡ máy ở bước thứ i, trung bình của cả quãng trước sau. Nhớ lại để phần lề hỏi được cả bước sắp tới.
  function middle(w,T,i) {
    const K = w._mid ||= new Map(); if (K.has(i)) return K.get(i);
    const c = w.sc.flow.tall, end = w.sc.duration, t = i*DT; let x = 0, z = 0, n = 0, gap = 0;
    for (let j = -8; j <= 8; j++) {
      const q = clamp(t+.1+j*.06,0,end), k = 9-Math.abs(j), p = at(T.a,'x',q), o = at(T.b,'x',q), high = Math.max(0,at(T.a,'y',q),at(T.b,'y',q));
      const more = (c.wide || []).reduce((s,e) => q >= e.t0 && q <= e.t1 ? s+e.add : s,0);   // wide: quãng cần khung rộng hơn
      const L = AutoCam.lens(w,q), far = Math.abs(p-o)*(L ? Math.cos(L.yaw) : 1);   // máy đã xoay thì khoảng cách trên hình ngắn lại, được phép vào gần hơn
      gap += k*far; x += k*(L ? lerp(p,o,L.focus) : (p+o)/2); const zq = clamp(Math.min(W/(far+c.side+more),(w.sc.ground-150)/(high+(c.cao || 430)))*(L ? L.zoom : 1),c.min,c.max); z += k*(c.khit ? zq**-7 : zq); n += k;   // khit: trung bình nghiêng hẳn về lúc cần khung rộng nhất, máy lùi trước khi hai người tách ra (DC-38)
    }
    const o = {x:x/n, z:c.khit ? (z/n)**(-1/7) : z/n, gap:gap/n}; K.set(i,o); return o;
  }
  // Khung dọc: một máy liền, người nhỏ, chừa khoảng trời để bay. Tâm và cỡ máy là trung bình của cả quãng trước sau nên không giật theo tay chân.
  function tall(w,T) {
    const c = w.sc.flow.tall, M = middle(w,T,Math.round(w.t/DT)), gap = M.gap;
    // Cú có `zoom`: máy nhích vào quanh lúc chạm rồi nhả ra, nên khung khựng nằm đúng lúc cận nhất.
    let near = 0;
    for (const q of w.sc.flow.contacts) if (q.zoom) { const d = w.t-q.t; near = Math.max(near,q.zoom*(d < 0 ? clamp01(1+d/(q.ease || .09)) : clamp01(1-d/.3))**2); }   // ease: giây máy nhích vào
    const cut = !w._camShot || c.steady;  // steady: đi đúng đường đã làm mượt, không trễ theo lò xo
    w._camShot = c;
    const m = AutoCam.on(w) ? AutoCam.mood(w) : {lead:0, push:0, sway:0};
    const room = Math.max(0,W/(2.2*M.z)-gap/2-330);   // khung chật thì thôi đón trước, không để người lọt mép
    const O = {x:M.x+clamp(m.lead+m.sway,-room,room)+safe(w,T), z:M.z*(1+near+.05*m.push), y:(c.y || 0), rot:0, cut};   // tall.y: nâng người lên trong khung. Shorts che mất 1/4 đáy màn, để nguyên thì phần sàn có phối cảnh nằm hết trong vùng bị che
    if (w.sc.flow.danh) {                                   // vận kình: cùng một máy dí vào người đó (DC-46)
      const d = danhMuc(w); if (d.e) { const a = w.byId[d.q.by], o = w.actors.find(q => q !== a), xa = o.x-a.x, z = d.q.sat || clamp(720/(Math.abs(xa)+1),O.z,Math.max(O.z*1.4,1.25)), du = d.q.sat ? 0 : Math.max(0,Math.abs(xa)-(540/z-175));   /* sat: cận hẳn người vận kình, đối thủ được ra ngoài khung */ O.x = lerp(O.x,a.x+Math.sign(xa)*Math.max(30/z,du),d.e); O.z = lerp(O.z,z,d.e);      /* dí vào nhưng đối thủ vẫn nằm trong khung (luật K1, K4) */ }
    }
    return O;
  }
  // Lề an toàn: hai người phải cách mép ít nhất 12% bề ngang. Nhìn cả quãng trước sau rồi dời máy dần, không giật (MQ-07).
  function safe(w,T) {
    if (!AutoCam.on(w)) return 0;
    // Góc nền nghiêng làm người bên phải gần ống kính hơn nên dạt ra mép nhiều hơn, vì vậy tính theo hình đã chiếu.
    const B = AutoCam.lens(w,w.t) || w.sc.flow.depth || {yaw:.3}, cn = Math.cos(B.yaw), sn = Math.sin(B.yaw), see = d => d*cn/Math.max(.4,1-.6*d*sn/1500);
    const now = Math.round(w.t/DT), end = w.sc.duration; let R = 0, L = 0;   // dời đủ ngay lúc cần nhất, lên xuống dần ở hai đầu
    for (let i = -12; i <= 12; i++) {
      const st = Math.min(now+8+i*2,Math.round(end/DT)), q = Math.max(0,st*DT), C = middle(w,T,Math.max(0,st)), x = C.x, half = W*.38/C.z, u = 1-Math.abs(i)/13, k = u*u*(3-2*u), P = ['a','b'].map(m => { const v = at(T[m],'x',q)-x, h = Math.sin(at(T[m],'l',q)+at(T[m],'r',q))*(Math.sign(at(T[m],'f',q)) || 1)*165; return [see(v+Math.max(0,h)+50),see(v+Math.min(0,h)-50)]; });   // đầu nghiêng ra ngoài hông bao nhiêu cũng tính
      const hi = Math.max(P[0][0],P[1][0])-half, lo = -half-Math.min(P[0][1],P[1][1]);
      R = Math.max(R,k*hi); L = Math.max(L,k*lo);
    }
    // lọc hai lớp cho máy trôi êm, không gãy ở chỗ hai người đổi bên
    const f = w._safe ||= [R-L,R-L]; f[0] += (R-L-f[0])*.2; f[1] += (f[0]-f[1])*.2; return f[1];
  }
  // Cỡ cảnh theo tên của `duelShot`. Đổi mục là cắt cứng sang bố cục mới, trong một cảnh thì máy vẫn bám người.
  function shoot(w,T,c,B) {
    const g = w.sc.ground, cut = w._camShot !== c; w._camShot = c;
    const next = w.sc.flow.cam.find(k => k.t > c.t)?.t ?? w.sc.duration;
    const u = clamp01((w.t-c.t)/Math.max(.1,next-c.t)), mid = (B.x[0]+B.x[1])/2, lift = Math.max(...B.y), rot = (c.rot || 0)*(1-.35*u);
    const all = {left:B.left, right:B.right, top:B.top}, k = c.zoom || 1;
    // Điểm giữa khung: đưa điểm cao h trên sàn lên dòng y của màn hình.
    const aim = (h,y,z) => (g-y)/z-h;
    if (c.shot === 'follow' || c.shot === 'close') {
      const a = w.byId[c.on], i = w.actors.indexOf(a), dir = Math.sign(a.fx) || 1, near = c.shot === 'close';
      const z = (near ? 1.95+.2*u : 1.5)*k, h = B.y[i]+(near ? 250 : 190), J = a.J;
      const pad = near ? 20 : 45, xs = [J.head.x,J.handF.x,J.handB.x,J.pelvis.x];
      if (!near) xs.push(J.footF.x,J.footB.x);
      return {x:B.x[i]+dir*(near ? 60 : 70), z, y:aim(h,near ? 880 : 960,z), rot, cut, bounds:{left:Math.min(...xs)-pad, right:Math.max(...xs)+pad, top:J.head.y-60}};
    }
    if (c.shot === 'clash') {
      const z = clamp(W/(Math.abs(B.x[0]-B.x[1])+170),1.3,2.2)*k*(1+.08*u), xs = [], ys = [];
      for (const a of w.actors) for (const q of ['head','handF','pelvis']) { xs.push(a.J[q].x); ys.push(a.J[q].y); }
      return {x:mid, z, y:aim(lift*.6+230,930,z), rot, cut, bounds:{left:Math.min(...xs)-30, right:Math.max(...xs)+30, top:Math.min(...ys)-60}};
    }
    const z = B.z*k*(1+(c.push || 0)*.5*u);
    if (c.shot === 'wide') return {x:mid, z:Math.max(.62,z*.74), y:-lift*.3-60, rot, cut, bounds:all};
    if (c.shot === 'high') return {x:mid, z:z*.92, y:-lift*.35-170, rot, sy:.8, cut, bounds:all};
    if (c.shot === 'low') return {x:mid, z:z*1.06, y:-lift*.35+70, rot, sy:1.12, cut, bounds:all};
    return {x:mid, z:Math.min(1.75,z), y:-lift*.35, rot, cut, bounds:all};
  }
  return {step, camera, track, THICK, chinhGan};
})();
