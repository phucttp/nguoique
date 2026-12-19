'use strict';
/* Stickman Shorts Engine — main.js: vòng lặp phát, giao diện và các lệnh trên địa chỉ trang */

/* ============================================================
   UI + MAIN LOOP (fixed timestep accumulator)
   ============================================================ */
const $ = id => document.getElementById(id);
const ta = $('script'), scrub = $('scrub'), tCur = $('tCur'), tTot = $('tTot'), statusEl = $('status');
const btnPause = $('btnPause'), optLoop = $('optLoop'), optDebug = $('optDebug'), optSpeed = $('optSpeed'), optRefl = $('optRefl'), optCDebug = $('optCDebug');
const optSound = $('optSound'), optVol = $('optVol'), btnExport = $('btnExport'), optBitrate = $('optBitrate'),
      optMonitor = $('optMonitor'), expBar = $('expBar'), expInfo = $('expInfo');

let world = null, playing = false, acc = 0, last = performance.now(), scrubbing = false, videoLen = 0;

function setStatus(msg, cls) { statusEl.textContent = msg; statusEl.className = 'status ' + (cls || ''); }
function stringifyScript(o) {
  // gọn: mỗi actor / event 1 dòng
  const head = JSON.stringify({ ...o, events: undefined, actors: undefined }, null, 2).slice(0, -2);
  const actors = o.actors.map(a => '    ' + JSON.stringify(a)).join(',\n');
  const events = o.events.map(e => '    ' + JSON.stringify(e)).join(',\n');
  return `${head},\n  "actors": [\n${actors}\n  ],\n  "events": [\n${events}\n  ]\n}`;
}

let lastCompiled = null;
function load(play = true) {
  try {
    // kịch bản đạo diễn (có "beats") → dựng thành events chi tiết trước
    let text = ta.value, directed = null;
    let project = null;
    try {
      const o = JSON.parse(text);
      if (o?.format === 'stickman-studio/1') { project = o; directed = Studio.compile(o); }
      else if (o?.format === 'stickman-next/1') directed = NextDirector.compile(o).script;
      else if (Array.isArray(o?.beats)) directed = directScript(o);
      if (directed) text = JSON.stringify(directed);
    }
    catch (e) { if (!(e instanceof SyntaxError)) throw e; }
    const sc = parseScript(text);
    // chạy thử 1 lượt để biết độ dài video thật (duration + tổng frame hitstop)
    const probe = new World(sc);
    while (!probe.done) probe.tick();
    if(sc.board && probe.boardDrop && Array.isArray(sc.music?.acts)) {
      const t=probe.boardDrop.frame/sc.fps;
      for(const cue of sc.music.acts) {
        if(cue.sync==='beforeAir')cue.t=Math.max(0,t-.1);
        if(cue.sync==='afterAir')cue.t=t+.18;
      }
      sc.music.acts.sort((a,b)=>a.t-b.t);
    }
    if (sc.cuts.length && sc.music && !sc.board) {
      sc.music.acts = probe.cutFrames.map((f,i) => ({ t:f*DT, lvl:sc.cuts[i].lvl }));
      sc.music.end = probe.videoT;
    }
    lastCompiled = directed;
    videoLen = probe.frame * DT;
    const stopFrames = probe.frame - Math.round(sc.duration / DT);

    world = new World(sc);
    bgCanvas = sc.scene === 'bamboo' ? buildBambooBackground(sc.ground) : buildBackground(sc.ground);
    scrub.max = videoLen; scrub.value = 0;
    tTot.textContent = `/ ${videoLen.toFixed(2)}s`;
    acc = 0; playing = play; updatePauseBtn();
    document.dispatchEvent(new CustomEvent('engine-loaded', { detail:{ project, frames:probe.cutFrames, review:FrameBoard.report(probe) } }));
    if (project) setStatus(`${sc.cuts.length} pha · ${sc.events.length} sự kiện · ${probe.frame} khung · ${videoLen.toFixed(2)} s`, 'ok');
    else setStatus(`✓ ${directed ? '🎬 Đạo diễn đã dựng · ' : ''}Đã nạp: ${sc.actors.length} nhân vật · ${sc.events.length} sự kiện · kịch bản ${sc.duration.toFixed(2)}s + hitstop ${stopFrames}f = video ${videoLen.toFixed(2)}s`, 'ok');
  } catch (e) {
    setStatus('✗ ' + e.message, 'err');
    return false;
  }
  return true;
}

function updatePauseBtn() { btnPause.textContent = playing ? '⏸ Pause' : '▶ Resume'; }

function togglePause() {
  if (!world) return;
  if (!playing && world.done) world.seek(0);
  playing = !playing; acc = 0; updatePauseBtn();
}

function updateTimeUI() {
  if (!world) return;
  const list = $('stList');
  if (list && world.sc.cuts?.length) {
    const row=list.children[Math.max(0,world.cutFrames.length-1)];
    if (row && !row.classList.contains('current')) {
      list.querySelector('.current')?.classList.remove('current');
      row.classList.add('current');
    }
  }
  const txt = world.videoT.toFixed(2) + 's';
  if (tCur.textContent !== txt) tCur.textContent = txt;
  if (!scrubbing) scrub.value = world.videoT;
}

const HEADLESS_TEST = /[#&](test=|audit|render)/.test(location.hash);   // Bộ kiểm thử và xuất offline tự điều khiển từng frame.
function frame(now) {
  const el = Math.min((now - last) / 1000, 0.1); last = now;
  if (HEADLESS_TEST) return;
  if (Exporter.ngoai) { requestAnimationFrame(frame); return; }      // xuất từng khung: exporter tự vẽ, vòng lặp đứng ngoài
  if (Exporter.active) {                         // đang xuất: exporter lái đồng hồ theo audio
    Exporter.step();
    render(world, world.subAlpha != null ? world.subAlpha : 1, false, optRefl.checked);
    updateTimeUI();
    requestAnimationFrame(frame);
    return;
  }
  if (world && playing && !scrubbing) {
    acc += el * +optSpeed.value;
    while (acc >= DT) {
      world.tick(); acc -= DT;
      if (world.previewEnd != null && world.frame >= world.previewEnd) {
        world.previewEnd=null; playing=false; acc=0; updatePauseBtn(); break;
      }
      if (world.done) {
        if (optLoop.checked) { world.seek(0); }
        else { playing = false; acc = 0; updatePauseBtn(); break; }
      }
    }
  }
  if (world) AudioFX.bgmSync(world.sc.music, world.videoT, playing && optSound.checked);   // nhạc nền (kịch bản có music)
  if (world && world.cues.length) {              // phát SFX trực tiếp
    if (playing && optSound.checked) for (const c of world.cues) AudioFX.play(c);
    world.cues.length = 0;
  }
  try { render(world, world && world.subAlpha != null ? world.subAlpha : (playing ? acc / DT : 1), optDebug.checked, optRefl.checked, optCDebug.checked); }
  catch (e) { ctx.setTransform(1,0,0,1,0,0); setStatus('✗ Lỗi vẽ lúc ' + world.videoT.toFixed(2) + ' s: ' + e.message, 'err'); }   // một khung lỗi thì báo rõ và chạy tiếp, không đứng hình (DC-51)
  updateTimeUI();
  requestAnimationFrame(frame);
}

/* ---------------- Âm thanh ---------------- */
AudioFX.setVolume(+optVol.value);
// trình duyệt chỉ cho bật âm thanh sau 1 thao tác của người dùng
const unlockAudio = () => { if (optSound.checked) AudioFX.ensure(); };
window.addEventListener('pointerdown', unlockAudio);
window.addEventListener('keydown', unlockAudio);
optSound.onchange = () => { AudioFX.enabled = optSound.checked; if (optSound.checked) AudioFX.ensure(); };
optVol.oninput = () => AudioFX.setVolume(+optVol.value);

/* ---------------- Xuất video ---------------- */
function setExportUI(on) {
  $('writer').inert=on;
  $('studio').inert = on;
  btnExport.textContent = on ? '✕ Huỷ xuất' : '⬇ Xuất MP4';
  btnExport.classList.toggle('danger', on);
  for (const el of document.querySelectorAll('#inkPanel input, #inkPanel select, #inkPanel button')) el.disabled = on;
  for (const el of [$('btnLoad'), btnPause, $('btnRestart'), scrub, optBitrate, $('optNet'), $('btnTry'), moveSel, ...presetBox.querySelectorAll('button'), ...$('myScripts').querySelectorAll('button')]) el.disabled = on;
}
let tenPhim = '';                                  // tên tệp vừa mở, dùng đặt tên mp4
function stamp() {
  const d = new Date(), p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}_${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
btnExport.onclick = async () => {
  if (Exporter.active) { Exporter.cancel(); return; }
  if (!world) return;
  setExportUI(true); expBar.style.width = '0%'; expInfo.className = 'status';
  try {
    const res = await Exporter.run(world.sc, world, {
      audio: optSound.checked, monitor: optMonitor.checked, bitrate: +optBitrate.value, net: +$('optNet').value,
      onProgress: (txt, f) => { expInfo.textContent = txt; expBar.style.width = (f * 100).toFixed(1) + '%'; },
    });
    if (!res) { expInfo.textContent = 'Đã huỷ xuất video.'; expBar.style.width = '0%'; }
    else {
      const url = URL.createObjectURL(res.blob), name = `${tenPhim || 'stickman'}_${stamp()}.${res.ext}`;
      const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      expBar.style.width = '100%';
      expInfo.className = 'status ok';
      expInfo.textContent = `✓ Đã tải ${name} · ${(res.blob.size / 1048576).toFixed(1)} MB · ${res.seconds.toFixed(2)}s · ${res.mime}`;
    }
  } catch (e) {
    expInfo.className = 'status err'; expInfo.textContent = '✗ ' + e.message;
  } finally {
    setExportUI(false);
    world.seek(0); playing = false; updatePauseBtn();
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && Exporter.active && !Exporter.ngoai) { expInfo.className = 'status err'; expInfo.textContent = '⚠ Tab bị ẩn khi đang xuất — video sẽ bị đứng hình. Huỷ và xuất lại nhé.'; }
});
$('nhomMonitor').hidden = Exporter.coNhanh();                        // xuất từng khung thì không có gì để nghe
expInfo.textContent = Exporter.coNhanh() ? 'Mở phim rồi bấm Xuất MP4. Tệp vào thư mục Tải xuống.' : `Định dạng: ${Exporter.pickMime() || 'không hỗ trợ'}`;

// presets
const presetBox = $('presets') || document.createElement('div');   // (đã bỏ khỏi giao diện)
Object.keys(PRESETS).forEach(name => {
  const b = document.createElement('button'); b.textContent = name;
  b.onclick = () => { const P = PRESETS[name]; ta.value = P.beats ? JSON.stringify(P, null, 2) : stringifyScript(P); load(true); };
  presetBox.appendChild(b);
});

/* ---------------- Thử chiêu: dựng nhanh 1 cảnh demo cho chiêu đang chọn ---------------- */
const moveSel = $('moveSel');
for (const k in MOVES) {
  const o = document.createElement('option'); o.value = k;
  o.textContent = `${MOVES[k].name} — ${k}${MOVES[k].who === 'orange' ? ' (luân)' : ''}`;
  moveSel.appendChild(o);
}
function demoScript(key) {
  if (MOVES[key].ink) return inkPreview(key);
  const d = MOVES[key], dm = d.demo || {}, who = d.who || 'blue', opp = who === 'blue' ? 'orange' : 'blue';
  const pos = { blue: 330, orange: 760, ...(dm.pos || {}) };
  const events = [];
  let T0 = 0.5;
  if (d.fromDown) { events.push({ t: 0.2, actor: who, action: 'launch', to: [who === 'blue' ? 260 : 900, 1400] }); T0 = 1.6; }
  events.push({ t: T0, actor: who, action: key, ...(dm.prop ? { prop: dm.prop } : {}) });
  const at = T0 + (dm.at || 0) * d.dur;
  const r = (n) => Math.round(n * 1000) / 1000;
  if (dm.react === 'knockback') events.push({ t: r(at), actor: opp, action: 'knockback', hitstop: 0 });   // hitstop đã nằm ở cú đánh
  else if (dm.react === 'block') events.push({ t: r(at - 0.28 * 0.3), actor: opp, action: 'block', duration: 0.3 });
  else if (dm.react === 'launch') events.push({ t: r(at), actor: opp, action: 'launch', to: [opp === 'orange' ? 1000 : 80, 1400], hitstop: 0 });
  else if (dm.react === 'jump') events.push({ t: r(at), actor: opp, action: 'jump', height: 300, duration: 0.7 });
  else if (dm.react === 'clashLock') { pos.blue = 320; pos.orange = 760; events.push({ t: T0, actor: opp, action: 'clashLock' }); }   // cần cách ~440px để 2 vũ khí chạm nhau
  if (dm.attacker) {                                     // chiêu phòng thủ: đối thủ tấn công đúng lúc đỡ
    const A = MOVES[dm.attacker], hitP = (A.cues.find(c => c.main) || { t: 0.5 }).t;
    events.push({ t: r(T0 + dm.at * d.dur - hitP * A.dur), actor: opp, action: dm.attacker });
  }
  events.sort((a, b) => a.t - b.t);
  const end = Math.max(...events.map(e => e.t + (MOVES[e.action] ? MOVES[e.action].dur : 0.5)));
  return {
    title: d.name.toUpperCase(), subtitle: `"action": "${key}"`, duration: Math.ceil((end + 1.2) * 10) / 10,
    actors: [
      { id: 'blue', color: '#00d2ff', x: pos.blue, y: 1400, weapon: 'sword', boots: true },
      { id: 'orange', color: '#ff6b00', x: pos.orange, y: 1400, weapon: 'chakram' },
    ],
    events,
  };
}
$('btnTry').onclick = () => { ta.value = stringifyScript(demoScript(moveSel.value)); load(true); };

/* ---------------- Kịch bản Claude viết (js/director/scripts.js) ---------------- */
const myBox = $('myScripts');
if (typeof SCRIPTS !== 'undefined' && Object.keys(SCRIPTS).length) {
  myBox.innerHTML = '';
  for (const name of Object.keys(SCRIPTS)) {
    const b = document.createElement('button'); b.textContent = '▶ ' + name;
    b.onclick = () => { const P = SCRIPTS[name]; ta.value = P.beats ? JSON.stringify(P, null, 2) : stringifyScript(P); load(true); };
    myBox.appendChild(b);
  }
}

$('btnLoad').onclick = () => load(true);
btnPause.onclick = togglePause;
$('btnRestart').onclick = () => { if (world) { world.seek(0); acc = 0; } };

/* ---------------- Đạo diễn tự động ---------------- */
if ($('btnAuto')) $('btnAuto').onclick = () => {
  const seedEl = $('autoSeed'), seed = (+seedEl.value || 1);
  ta.value = JSON.stringify(randomScreenplay(seed, clamp(+$('autoCount').value || 6, 1, 20)), null, 2);
  load(true);
  seedEl.value = seed + 1;                                  // lần bấm sau ra trận khác
};
if ($('btnCompiled')) $('btnCompiled').onclick = () => {
  if (!lastCompiled) { setStatus('Kịch bản hiện tại không phải kịch bản đạo diễn (không có "beats").', ''); return; }
  ta.value = stringifyScript(lastCompiled); load(true);
};

/* ---------------- Mocap: dựng cảnh phát lại 1 đoạn video ---------------- */
function mocapScript(src, from, to, travel = 0.75) {
  const fi = t => clamp(Math.round((t - MOCAP.t0) * MOCAP.fps), 0, MOCAP.tracks.blue.f.length - 1);
  const X = k => (MOCAP.tracks[k].f[fi(from)] || [])[12];
  let bx = 300, ox = 780;
  if (src === 'both' && X('blue') != null && X('orange') != null) {   // giữ khoảng cách tương đối như trong video
    const sep = clamp((X('orange') - X('blue')) * travel, -700, 700);
    bx = 540 - sep / 2; ox = 540 + sep / 2;
  }
  if (src !== 'both' && src !== 'blue' && src !== 'orange') {          // track BVH (CMU…): 1 nhân vật tay không, travel 1 = chân không trượt
    const tr = MOCAP.tracks[src], meta = tr.meta || {};
    return {
      title: (meta.name || src).toUpperCase(), subtitle: meta.source || src, duration: +(to - from + 0.8).toFixed(2),
      actors: [{ id: 'blue', color: '#00d2ff', x: 300, y: 1400, weapon: 'none', facing: 1 }],
      events: [{ t: 0.3, actor: 'blue', action: 'mocap', src, from, to, travel: 1 }],
    };
  }
  const ev = (who) => ({ t: 0.3, actor: who, action: 'mocap', src: who, from, to, travel });
  return {
    title: 'MOCAP', subtitle: `mau1.mp4  ${from}–${to}s`, duration: +(to - from + 1).toFixed(2),
    actors: [
      { id: 'blue', color: '#00d2ff', x: Math.round(bx), y: 1400, weapon: 'sword', boots: true },
      { id: 'orange', color: '#ff6b00', x: Math.round(ox), y: 1400, weapon: 'chakram' },
    ],
    events: src === 'both' ? [ev('blue'), ev('orange')] : [ev(src)],
  };
}
// danh sách clip BVH (CMU…) theo nhóm, tự sinh từ MOCAP.tracks
if (hasMocap()) {
  const GN = { guard: 'Thủ thế', locomotion: 'Đi/chạy', punch: 'Đấm', kick: 'Đá', block: 'Đỡ đòn', defense: 'Né', hit: 'Trúng đòn', acro: 'Nhào lộn/bay', fall: 'Ngã/dậy' };
  const sel = $('mcSrc'), groups = {};
  for (const k in MOCAP.tracks) { const g = (MOCAP.tracks[k].meta || {}).group; if (g) (groups[g] = groups[g] || []).push(k); }
  for (const g of Object.keys(GN)) if (groups[g]) {
    const og = document.createElement('optgroup'); og.label = 'CMU · ' + GN[g];
    for (const k of groups[g].sort()) { const o = document.createElement('option'); o.value = k; o.textContent = k.replace('cmu_', ''); og.appendChild(o); }
    sel.appendChild(og);
  }
  sel.addEventListener('change', () => {                      // chọn clip BVH → điền sẵn độ dài
    const tr = MOCAP.tracks[sel.value]; if (tr && tr.meta) { $('mcFrom').value = 0; $('mcTo').value = tr.meta.duration; }
  });
}
$('btnMocap').onclick = () => {
  if (!hasMocap()) { setStatus('✗ Chưa có js/motion/mocap.js', 'err'); return; }
  const from = +$('mcFrom').value, to = +$('mcTo').value;
  if (!(to > from)) { setStatus('✗ "đến" phải lớn hơn "từ"', 'err'); return; }
  ta.value = stringifyScript(mocapScript($('mcSrc').value, from, to)); load(true);
};

scrub.addEventListener('pointerdown', () => { scrubbing = true; });
window.addEventListener('pointerup', () => { if (scrubbing) { scrubbing = false; acc = 0; } });
scrub.addEventListener('input', () => { if (world) { world.seek(+scrub.value); acc = 0; } });

window.addEventListener('keydown', e => {
  if (['TEXTAREA','INPUT','SELECT'].includes(e.target.tagName) || Exporter.active) return;
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  if (!world || playing) return;
  if (e.code === 'ArrowRight') { world.tick(); for (const a of world.actors) a.prevJ = a.J; }
  if (e.code === 'ArrowLeft') world.seek(world.videoT - DT);
});

// fit canvas 9:16 vào khung, không méo
const stage = $('stage');
function fit() {
  const r = stage.getBoundingClientRect(), pad = 32;
  const s = Math.min((r.width - pad) / W, (r.height - pad) / H);
  cv.style.width = Math.max(1, W * s) + 'px';
  cv.style.height = Math.max(1, H * s) + 'px';
}
new ResizeObserver(fit).observe(stage); fit();

window.addEventListener('error', e => setStatus('✗ JS: ' + e.message, 'err'));
vignette = buildVignette();
{ const S0 = SCRIPTS['Cuồng chiến – Rừng tre'] ?? Object.values(SCRIPTS).find(s=>s.combat==='v2') ?? Object.values(PRESETS)[0];
  ta.value = S0.beats ? JSON.stringify(S0, null, 2) : stringifyScript(S0); }   // mở sẵn kịch bản đầu tiên
if (location.hash && !['#render','#story'].includes(location.hash)) load(true);
// index.html#move=flipSlash → mở sẵn cảnh demo của chiêu
const mMv = /move=(\w+)/.exec(location.hash);
if (mMv && MOVES[mMv[1]]) { moveSel.value = mMv[1]; ta.value = stringifyScript(demoScript(mMv[1])); load(true); }
// index.html#script=Tên → mở kịch bản Claude viết
const mSc = /script=([^&]+)/.exec(location.hash);
if (mSc && typeof SCRIPTS !== 'undefined' && SCRIPTS[decodeURIComponent(mSc[1])]) { ta.value = stringifyScript(SCRIPTS[decodeURIComponent(mSc[1])]); load(true); }
// index.html#auto=5 → đạo diễn tự dựng trận với seed 5
const mAu = /auto=(\d+)/.exec(location.hash);
if (mAu) { ta.value = JSON.stringify(randomScreenplay(+mAu[1], 6), null, 2); load(true); }
// index.html#mocap=both:0-6 → phát lại đoạn video
const mMc = /mocap=(\w+):([\d.]+)-([\d.]+)/.exec(location.hash);
if (mMc && hasMocap()) { ta.value = stringifyScript(mocapScript(mMc[1], +mMc[2], +mMc[3])); load(true); }
// index.html#t=2.2 → mở sẵn tại 2.2s (thời gian video), đang pause
const mT = /t=([\d.]+)/.exec(location.hash);
if (mT && world) { world.seek(+mT[1]); playing = false; updatePauseBtn(); if (/debug/.test(location.hash)) optDebug.checked = true; }
// #st=12.3 → mở tại thời điểm KỊCH BẢN 12.3s (bỏ qua chênh lệch do hitstop) — dùng khi kiểm tra
const mSt = /[#&]st=([\d.]+)/.exec(location.hash);
if (mSt && world) { world.reset(); while (world.t < +mSt[1] - 1e-9 && !world.done) world.tick(); for (const a of world.actors) a.prevJ = a.J; world.cues.length = 0; playing = false; updatePauseBtn(); }
if (/cdebug/.test(location.hash)) optCDebug.checked = true;
// #test=all | #test=P1 | #test=P1-03 → chạy bộ test combat, kết quả ở dòng trạng thái + tiêu đề trang
const mTest = /[#&]test=([\w-]+)/.exec(location.hash);
if (mTest && typeof runCombatTests === 'function') {
  const R = runCombatTests(mTest[1]);
  document.title = `TEST ${R.pass}/${R.total}`;
  setStatus(`TEST ${R.pass}/${R.total} đạt` + String.fromCharCode(10) + R.lines.join(String.fromCharCode(10)), R.pass === R.total ? 'ok' : 'err');
}
if (/audit/.test(location.hash) && world) {
  const report=auditMovie(world.sc), uniq=report.bad;
  document.title = 'AUDIT ' + uniq.length;
  const pre=document.createElement('pre'); pre.id='auditjson'; pre.style.display='none';
  pre.textContent=JSON.stringify(report);
  document.body.appendChild(pre);
  setStatus('AUDIT ' + uniq.length + ' lỗi' + String.fromCharCode(10) + uniq.slice(0, 60).join(String.fromCharCode(10)), uniq.length ? 'err' : 'ok');
}
// #audiotest → đo thời gian tổng hợp âm thanh xuất video (kiểm tra treo 'Đang tổng hợp âm thanh…')
if (/audiotest/.test(location.hash) && world) {
  (async () => { const P = new World(world.sc); while (!P.done) P.tick(); const t0 = performance.now();
    const pre = document.createElement('pre'); pre.id = 'audiotest'; document.body.appendChild(pre);
    try { const b = await AudioFX.renderOffline(P.cues.slice(), P.frame * DT + 0.8, 48000, world.sc.music); pre.textContent = `OK cues=${P.cues.length} dur=${b.duration.toFixed(1)}s render=${((performance.now() - t0) / 1000).toFixed(1)}s`; }
    catch (e) { pre.textContent = 'ERR ' + e; } })();
}
// #trace=t0,t1 → bảng vị trí 2 nhân vật mỗi 0.05s (kiểm tra khoảng cách)
const mTr = /trace=([\d.]+),([\d.]+)/.exec(location.hash);
if (mTr && world) {
  const W3 = new World(world.sc), rows = []; let g = 0;
  while (!W3.done && W3.t < +mTr[2] && g++ < 200000) {
    W3.tick();
    if (W3.t >= +mTr[1] && W3.step % (+(/every=(\d+)/.exec(location.hash) || [0, 3])[1]) === 0) rows.push(W3.t.toFixed(2) + ' ' + W3.actors.map(a => a.id + ' x=' + Math.round(a.x) + ' y=' + Math.round(a.yOff) + ' f=' + Math.sign(a.fx) + ' ' + (a.motion ? (a.motion.def ? a.motion.def.key : a.motion.ev && a.motion.ev.src || a.motion.type) : '-')).join(' | '));
  }
  document.title = 'TRACE'; setStatus(rows.join(String.fromCharCode(10)), 'ok');
}
requestAnimationFrame(frame);
