'use strict';

(() => {
  const pick = $('inkClip'), scale = $('inkAmount'), proof = $('inkProof'), relic = $('inkRelic');
  for (const d of Ink.clips) pick.add(new Option(d.ink.name, d.key));
  function show(mode) {
    if (Exporter.active) return;
    const key = pick.value, d = MOVES[key].ink;
    const sc = mode === 'film' ? inkFilm() : inkPreview(key);
    sc.inkSilhouette = proof.checked;
    sc.inkRelic = relic.value;
    sc.inkScale = +scale.value / 100;
    ta.value = stringifyScript(sc);
    load(mode !== 'peak');
    if (mode === 'peak') {
      world.seek(sc.events[0].t + (d.peak + 1) * DT);
      updateTimeUI();
    }
  }
  pick.onchange = proof.onchange = relic.onchange = () => show('peak');
  scale.oninput = () => { $('inkValue').textContent = scale.value + '%'; };
  scale.onchange = () => show('peak');
  $('inkPlay').onclick = () => show('play');
  $('inkPeak').onclick = () => show('peak');
  $('inkMovie').onclick = () => show('film');
})();
