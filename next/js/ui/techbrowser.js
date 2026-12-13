/* ================= techbrowser.js — Phase 8: TRÌNH DUYỆT KỸ THUẬT (combat v2) =================
   Bảng ở cột trái: chọn kỹ thuật → xem trước trên engine thật (dùng lại Play/Pause, thanh tua từng frame, tốc độ, lặp, xuất MP4).
   Chỉnh: khoảng cách, thời lượng, độ cao, vòng lộn, số vòng xoay ngang, lực, độ mạnh, hồ sơ vật lý, đối thủ phản ứng, lật trái↔phải,
   phát ngược (nhào lộn). Ghép nhiều kỹ thuật của 2 người thành CHUỖI → chạy / xuất JSON. Chuỗi lưu trong localStorage.
   URL: index.html#tech=tornadoKick  → mở bảng + xem trước ngay. */
(function techBrowser() {
  if (typeof buildTechScript !== 'function') return;
  const host = document.querySelector('section.export'); if (!host) return;
  const box = document.createElement('details');
  box.className = 'help tools'; box.id = 'techPanel';
  const groups = TECH_GROUPS.map(([g, ks]) => `<optgroup label="${g}">${ks.filter(k => techKind(k) !== 'strike' || MOVES[k]).map(k => `<option value="${k}">${techName(k)}</option>`).join('')}</optgroup>`).join('');
  const slider = (id, lbl, min, max, step, val, unit = '×') =>
    `<label class="mini tb-sl" title="${lbl}">${lbl} <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><b id="${id}V">${val}${unit}</b></label>`;
  box.innerHTML = `
    <summary>Trình duyệt kỹ thuật (combat v2)</summary>
    <div class="tools-body tb">
      <div class="row"><select id="tbTech" class="move-sel">${groups}</select></div>
      <div class="hint" id="tbInfo"></div>
      <div class="tb-grid">
        ${slider('tbGap', 'Khoảng cách', 80, 800, 10, 220, 'px')}
        ${slider('tbDur', 'Thời lượng', 0.5, 2, 0.05, 1)}
        ${slider('tbH', 'Độ cao', 0.5, 2, 0.05, 1)}
        ${slider('tbRot', 'Vòng lộn', 0.5, 2, 0.05, 1)}
        ${slider('tbForce', 'Lực', 0.25, 3, 0.05, 1)}
        <label class="mini">Xoay ngang <select id="tbTurns"><option value="">mặc định</option><option>1</option><option>1.5</option><option>2</option><option>2.5</option></select></label>
      </div>
      <div class="row">
        <label class="mini">Độ mạnh <select id="tbStr"><option value="light">nhẹ</option><option value="medium">vừa</option><option value="heavy" selected>nặng</option></select></label>
        <label class="mini">Vật lý <select id="tbPhys"><option value="realistic">thực tế</option><option value="cinematic" selected>điện ảnh</option><option value="anime">anime</option><option value="superhuman">siêu nhân</option></select></label>
      </div>
      <div class="row">
        <label class="mini">Đối thủ <select id="tbDef"><option value="none">đứng chịu đòn</option><option value="block">đỡ</option><option value="crossBlock">đỡ chéo tay</option><option value="highBlock">đỡ cao</option><option value="parry">gạt</option><option value="slip">ngả né</option><option value="duck">cúi né</option><option value="backstep">lùi né</option><option value="jump">nhảy né</option></select></label>
        <label class="mini"><input type="checkbox" id="tbMirror"> lật trái↔phải</label>
        <label class="mini"><input type="checkbox" id="tbRev"> phát ngược</label>
      </div>
      <div class="row">
        <button id="tbPlay" class="primary">▶ Xem</button>
        <button id="tbReset" title="Đưa mọi tham số về mặc định">↺ Mặc định</button>
      </div>
      <span class="lbl">Nghiệm thu (2 spec)</span>
      <div class="row"><select id="tbAcc" class="move-sel"></select><button id="tbAccPlay">▶</button></div>
      <span class="lbl">Chuỗi 2 người</span>
      <div class="row">
        <label class="mini">Ai làm <select id="tbWho"><option value="a">Xanh</option><option value="b">Đỏ</option></select></label>
        <button id="tbAdd">+ Thêm vào chuỗi</button>
      </div>
      <ol id="tbSeq" class="tb-seq"></ol>
      <div class="row">
        <button id="tbSeqPlay">▶ Chạy chuỗi</button>
        <button id="tbSeqJson" title="Đưa kịch bản chuỗi vào ô JSON (Công cụ nâng cao) + copy">⧉ JSON</button>
        <button id="tbSeqClear">🗑 Xoá</button>
      </div>
    </div>`;
  host.after(box);
  const st = document.createElement('style');
  st.textContent = `.tb .tb-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px 10px;margin:6px 0}.tb .tb-sl{display:flex;align-items:center;gap:4px}
    .tb .tb-sl input{flex:1;min-width:60px}.tb .tb-sl b{min-width:44px;text-align:right;font-weight:600}.tb label.dis{opacity:.35}
    .tb .tb-seq{margin:4px 0 6px 18px;padding:0;font-size:12px;max-height:160px;overflow:auto}.tb .tb-seq li{margin:2px 0}
    .tb .tb-seq button{padding:0 5px;margin-left:4px;font-size:11px}`;
  document.head.appendChild(st);

  const $$ = id => document.getElementById(id);
  const sl = ['tbGap', 'tbDur', 'tbH', 'tbRot', 'tbForce'];
  const unit = { tbGap: 'px' };
  for (const id of sl) $$(id).addEventListener('input', () => { $$(id + 'V').textContent = $$(id).value + (unit[id] || '×'); schedule(); });
  for (const id of ['tbTurns', 'tbStr', 'tbPhys', 'tbDef', 'tbMirror', 'tbRev']) $$(id).addEventListener('change', schedule);
  $$('tbTech').addEventListener('change', () => { applyDefaults(); schedule(); });

  /* bật/tắt các tham số theo loại kỹ thuật */
  function caps(k) {
    const kind = techKind(k), d = MOVES[k] || (THROWS[k] ? MOVES[k + 'A'] : null);
    return {
      height: !!(d && d.root && d.root.h), rot: kind === 'acro' || !!(d && d.keys && d.keys.some(q => q.pose && q.pose.rot)),
      turns: !!(d && d.yaw), rev: kind === 'acro', def: kind === 'strike', dur: !!techBaseDur(k), force: !['acting','acro','defense','grab'].includes(kind),
    };
  }
  function applyDefaults() {
    const k = $$('tbTech').value, c = caps(k);
    $$('tbGap').value = techDefaultGap(k); $$('tbGapV').textContent = $$('tbGap').value + 'px';
    const en = (id, on) => { $$(id).disabled = !on; $$(id).closest('label').classList.toggle('dis', !on); };
    en('tbH', c.height); en('tbRot', c.rot); en('tbTurns', c.turns); en('tbRev', c.rev); en('tbDef', c.def); en('tbDur', c.dur); en('tbForce', c.force);
    if (!c.rev) $$('tbRev').checked = false;
    const kind = techKind(k), d = MOVES[k];
    $$('tbInfo').textContent = `${techName(k)} · ${{ acting:'diễn xuất', strike: 'đòn đánh', throw: 'quăng / vật', acro: 'nhào lộn', defense: 'đỡ / né (đối thủ đánh vào)', grab: 'nắm', combo: 'tổ hợp không chiến',wguard:'đỡ' }[kind]}`
      + (techBaseDur(k) ? ` · ${techBaseDur(k)}s` : '') + (MOVE_GAP[k] ? ` · tầm ${MOVE_GAP[k]}px` : '') + (d && d.yaw ? ` · xoay ${d.yawTurns || 1} vòng` : '');
  }
  function params() {
    const k = $$('tbTech').value, c = caps(k), turns = $$('tbTurns').value;
    return { tech: k, gap: +$$('tbGap').value, dur: c.dur ? +$$('tbDur').value : 1, height: c.height ? +$$('tbH').value : 1, rot: c.rot ? +$$('tbRot').value : 1,
             turns: c.turns && turns ? +turns : undefined, force: c.force ? +$$('tbForce').value : 1, strength: $$('tbStr').value,
             physics: $$('tbPhys').value, profile: $$('tbPhys').value, defense: c.def ? $$('tbDef').value : 'none', mirror: $$('tbMirror').checked, reverse: $$('tbRev').checked };
  }
  function run(script) {
    ta.value = JSON.stringify(script, null, 1);
    optLoop.checked = true;
    load(true);
  }
  let timer = null;
  function schedule() { clearTimeout(timer); timer = setTimeout(() => run(buildTechScript(params())), 250); }
  $$('tbPlay').onclick = () => run(buildTechScript(params()));
  $$('tbReset').onclick = () => { for (const id of ['tbDur', 'tbH', 'tbRot', 'tbForce']) { $$(id).value = 1; $$(id + 'V').textContent = '1×'; }
                                  $$('tbTurns').value = ''; $$('tbStr').value = 'heavy'; $$('tbDef').value = 'none'; $$('tbMirror').checked = false; $$('tbRev').checked = false; applyDefaults(); schedule(); };

  /* ---- chuỗi ---- */
  const KEY = 'stickman.next.techSeq';
  let seq = []; try { seq = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { seq = []; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(seq)); } catch (e) {} };
  function drawSeq() {
    $$('tbSeq').innerHTML = seq.map((it, i) => `<li>${it.by === 'a' ? '🔵' : '🔴'} ${techName(it.tech)}${it.defense && it.defense !== 'none' ? ' → ' + it.defense : ''}${it.force && it.force !== 1 ? ' ×' + it.force : ''}
      <button data-i="${i}" data-op="up" title="Lên">↑</button><button data-i="${i}" data-op="dn" title="Xuống">↓</button><button data-i="${i}" data-op="rm" title="Bỏ">✕</button></li>`).join('')
      || '<span class="hint">(chưa có — chọn kỹ thuật rồi bấm “+ Thêm vào chuỗi”)</span>';
  }
  $$('tbSeq').onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.dataset.i, op = b.dataset.op;
    if (op === 'rm') seq.splice(i, 1);
    if (op === 'up' && i > 0) [seq[i - 1], seq[i]] = [seq[i], seq[i - 1]];
    if (op === 'dn' && i < seq.length - 1) [seq[i + 1], seq[i]] = [seq[i], seq[i + 1]];
    save(); drawSeq();
  };
  $$('tbAdd').onclick = () => { const p = params(); delete p.gap; delete p.mirror; delete p.profile; seq.push({ ...p, by: $$('tbWho').value }); save(); drawSeq(); };
  const seqScript = () => buildSeqScript(seq, { profile: $$('tbPhys').value, mirror: $$('tbMirror').checked, gap: +$$('tbGap').value });
  $$('tbSeqPlay').onclick = () => { if (seq.length) run(seqScript()); };
  $$('tbSeqJson').onclick = () => {
    if (!seq.length) return;
    ta.value = JSON.stringify(seqScript(), null, 1);
    ta.closest('details').open = true;
    try { navigator.clipboard && navigator.clipboard.writeText(ta.value); } catch (e) {}
    setStatus('Đã đưa kịch bản chuỗi vào ô JSON (Công cụ nâng cao) và copy vào clipboard.', 'ok');
  };
  $$('tbSeqClear').onclick = () => { seq = []; save(); drawSeq(); };
  drawSeq(); applyDefaults();

  /* ---- nghiệm thu: 28 bài, xem trước với hồ sơ vật lý đang chọn ---- */
  if (typeof ACCEPTANCE !== 'undefined') {
    $$('tbAcc').innerHTML = [1, 2].map(sp => `<optgroup label="Spec ${sp}">${ACCEPTANCE.filter(c => c.spec === sp).map(c => `<option value="${c.id}">${c.id} · ${c.name}</option>`).join('')}</optgroup>`).join('');
    const playAcc = id => { const C = ACCEPTANCE.find(c => c.id === id); if (C) run(C.build($$('tbPhys').value)); };
    $$('tbAccPlay').onclick = () => playAcc($$('tbAcc').value);
    $$('tbAcc').onchange = () => playAcc($$('tbAcc').value);
    const ma = /[#&]acc=([\w-]+)/.exec(location.hash);
    if (ma) {
      box.open = true; $$('tbAcc').value = ma[1];
      const mp = /[#&]prof=(\w+)/.exec(location.hash); if (mp) $$('tbPhys').value = mp[1];
      playAcc(ma[1]);
      const ms = /[#&]tst=([\d.]+)/.exec(location.hash);
      if (ms && world) { world.reset(); while (world.t < +ms[1] - 1e-9 && !world.done) world.tick(); for (const a of world.actors) a.prevJ = a.J; world.cues.length = 0; playing = false; updatePauseBtn(); }
    }
  }

  /* #tech=key → mở bảng + xem trước */
  const mt = /[#&]tech=([\w@:]+)/.exec(location.hash);
  if (mt) {
    box.open = true;
    const k = decodeURIComponent(mt[1]);
    if ([...$$('tbTech').options].some(o => o.value === k)) { $$('tbTech').value = k; applyDefaults(); }
    if (/[#&]mirror/.test(location.hash)) $$('tbMirror').checked = true;
    run(buildTechScript(params()));
    const ms = /[#&]tst=([\d.]+)/.exec(location.hash);          // tua tới thời điểm (chụp ảnh kiểm tra)
    if (ms && world) { world.reset(); while (world.t < +ms[1] - 1e-9 && !world.done) world.tick(); for (const a of world.actors) a.prevJ = a.J; world.cues.length = 0; playing = false; updatePauseBtn(); }
  }
})();
