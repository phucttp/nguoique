'use strict';
/* Stickman Shorts Engine — exporter.js: xuất video 1080×1920 @60 FPS kèm âm thanh

   Cách chính, `nhanh()`: dựng từng khung rồi nén bằng WebCodecs, gói mp4 bằng mp4.js. Không rớt khung, không cần giữ tab hiện, máy chậm thì chỉ lâu hơn.
   Cách dự phòng (trình duyệt thiếu WebCodecs), ghi theo thời gian thực:
   1. Chạy thử kịch bản 1 lượt (deterministic) → tổng số frame + toàn bộ cue âm thanh.
   2. AudioFX.renderOffline → 1 AudioBuffer khớp từng frame.
   3. canvas.captureStream(60) + MediaStreamAudioDestination → MediaRecorder (MP4 H.264/AAC nếu trình duyệt hỗ trợ, không thì WebM).
   4. Phát AudioBuffer và lấy ĐỒNG HỒ AUDIO làm đồng hồ chủ: mỗi rAF tính frame đích = (audioTime - t0) * 60
      rồi tick World tới đúng frame đó → hình luôn khớp tiếng, kể cả khi máy hơi lag (chỉ rớt frame, không lệch).
   Giới hạn: ghi theo thời gian thực (video 6s mất ~6s), tab phải luôn hiển thị (tab ẩn = trình duyệt dừng vẽ). */

const Exporter = {
  active: false,

  pickMime() {
    if (!window.MediaRecorder) return '';
    const list = [
      'video/mp4;codecs=avc1.640034,mp4a.40.2', 'video/mp4;codecs=avc1.4d0034,mp4a.40.2',
      'video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4',
      'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm',
    ];
    return list.find(m => MediaRecorder.isTypeSupported(m)) || '';
  },

  coNhanh() { return !!(window.VideoEncoder && window.VideoFrame && window.AudioEncoder && window.AudioData && typeof Mp4 !== 'undefined'); },
  async nhanh(sc, world, opts) {
    const say = opts.onProgress || (() => {}), fps = sc.fps || 60, t0 = performance.now(), nghi = () => new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
    const cau = {codec:(opts.net || 1) > 1.4 ? 'avc1.640034' : (opts.net || 1) > 1 ? 'avc1.640033' : 'avc1.64002a', width:Math.round(W*(opts.net || 1)), height:Math.round(H*(opts.net || 1)), framerate:fps, bitrate:opts.bitrate || 16e6, latencyMode:'quality', avc:{format:'avc'}};
    let hinhOK = null;
    for (const hw of ['prefer-hardware','prefer-software']) if (!hinhOK && (await VideoEncoder.isConfigSupported({...cau,hardwareAcceleration:hw})).supported) hinhOK = {...cau,hardwareAcceleration:hw};
    const aac = {codec:'mp4a.40.2', sampleRate:48000, numberOfChannels:2, bitrate:192000};
    if (!hinhOK || opts.audio && !(await AudioEncoder.isConfigSupported(aac)).supported) return undefined;      // thiếu bộ nén: gọi cách cũ
    this.active = true; this.cancelled = false; this.ngoai = true; let loi = null, ve = null, at = null;
    const thoi = () => { if (loi) throw loi; return this.cancelled; }, bat = e => { loi ||= e; };
    try {
      say('Đang chạy thử kịch bản…', 0); await nghi();
      const probe = new World(sc); while (!probe.done) probe.tick();
      const total = probe.frame, n = Math.ceil(total*fps/60), v = [], a = []; let avcC = null, asc = null;
      if (opts.audio) {
        say('Đang tổng hợp âm thanh…', .01); await nghi();
        const buf = await AudioFX.renderOffline(probe.cues.slice(), total*DT, 48000, sc.music);
        at = new AudioEncoder({error:bat, output:(q,m) => { const d = new Uint8Array(q.byteLength); q.copyTo(d); a.push({data:d}); if (m?.decoderConfig?.description) asc = new Uint8Array(m.decoderConfig.description.slice ? m.decoderConfig.description.slice(0) : m.decoderConfig.description); }});
        at.configure(aac);
        const L = buf.getChannelData(0), R = buf.getChannelData(buf.numberOfChannels > 1 ? 1 : 0);
        for (let i = 0; i < L.length && !thoi(); i += 4800) {
          const m = Math.min(4800,L.length-i), d = new Float32Array(m*2); d.set(L.subarray(i,i+m)); d.set(R.subarray(i,i+m),m);
          const q = new AudioData({format:'f32-planar', sampleRate:48000, numberOfFrames:m, numberOfChannels:2, timestamp:Math.round(i/48000*1e6), data:d}); at.encode(q); q.close();
        }
        if (thoi()) return null;
        await at.flush(); asc ||= new Uint8Array([0x11,0x90]);
      }
      ve = new VideoEncoder({error:bat, output:(q,m) => { const d = new Uint8Array(q.byteLength); q.copyTo(d); v.push({data:d, key:q.type === 'key'}); if (m?.decoderConfig?.description) avcC = new Uint8Array(m.decoderConfig.description.slice ? m.decoderConfig.description.slice(0) : m.decoderConfig.description); }});
      ve.configure(hinhOK);
      Net.dat(opts.net || 1);
      const w = new World(sc); let ra = 0, bao = 0;                // thế giới riêng: không dính gì tới bản đang xem
      while (w.frame < total && !w.done) {
        w.tick(); w.cues.length = 0;
        if (w.frame-1 < Math.floor(ra*60/fps)) continue;
        render(w, w.subAlpha ?? 1, false, true);
        const f = new VideoFrame(cv,{timestamp:Math.round(ra*1e6/fps), duration:Math.round(1e6/fps)}); ve.encode(f,{keyFrame:ra%(2*fps) === 0}); f.close(); ra++;
        while (ve.encodeQueueSize > 6 && !loi) await new Promise(r => ve.addEventListener ? (ve.addEventListener('dequeue',r,{once:true}), setTimeout(r,50)) : setTimeout(r,5));
        if (thoi()) return null;
        if (performance.now()-bao > 120) { bao = performance.now(); const g = (bao-t0)/1000, u = ra/n; say(`Đang dựng ${ra}/${n} khung · còn khoảng ${Math.max(1,Math.round(g/u*(1-u)))} giây`, .02+.96*u); await nghi(); }
      }
      await ve.flush(); if (thoi()) return null;
      if (v.length !== n || !avcC) throw new Error(`Thiếu khung hình: ${v.length}/${n}.`);
      say('Đang đóng tệp…', .99); await nghi();
      return { blob:Mp4.dong({w:cv.width, h:cv.height, fps, v, avcC, a, asc, rate:48000}), ext:'mp4', mime:'H.264 + AAC', seconds:n/fps };
    } finally { Net.dat(1); this.active = false; this.ngoai = false; for (const e of [ve,at]) if (e && e.state !== 'closed') e.close(); }
  },

  /* opts: { audio, monitor, bitrate, onProgress(text, frac) } → resolve { blob, ext, mime, seconds } hoặc null nếu huỷ */
  async run(sc, world, opts) {
    if (this.active) throw new Error('Đang xuất rồi.');
    if (this.coNhanh()) { const kq = await this.nhanh(sc, world, opts); if (kq !== undefined) return kq; }
    const mime = this.pickMime();
    if (!mime || !cv.captureStream) throw new Error('Trình duyệt không hỗ trợ ghi video (MediaRecorder/captureStream). Hãy dùng Chrome hoặc Edge bản mới.');
    const say = opts.onProgress || (() => {});

    // 1. chạy thử: tổng frame + cue
    const probe = new World(sc);
    while (!probe.done) probe.tick();
    const total = probe.frame, cues = probe.cues.slice();

    // 2. âm thanh offline
    const ac = AudioFX.ensure();
    let buf = null;
    if (opts.audio && ac) {
      say('Đang tổng hợp âm thanh…', 0);
      buf = await AudioFX.renderOffline(cues, total * DT + 0.8, 48000, sc.music);   // + nhạc nền nếu kịch bản có
    }

    // 3. stream + recorder
    const vStream = cv.captureStream(sc.fps || 60);           // kịch bản có thể xin 30 FPS (mô phỏng vẫn 60 Hz, ghi 1/2 số frame)
    const tracks = [...vStream.getVideoTracks()];
    let src = null;
    if (buf) {
      const dest = ac.createMediaStreamDestination();
      src = ac.createBufferSource(); src.buffer = buf; src.connect(dest);
      if (opts.monitor) src.connect(ac.destination);           // vừa xuất vừa nghe
      tracks.push(...dest.stream.getAudioTracks());
    }
    const rec = new MediaRecorder(new MediaStream(tracks), {
      mimeType: mime, videoBitsPerSecond: opts.bitrate || 16e6, audioBitsPerSecond: 192000,
    });
    const chunks = [];
    rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
    const stopped = new Promise(r => { rec.onstop = r; });

    // 4. bắt đầu: frame 0, rồi để main loop gọi Exporter.step() mỗi rAF
    world.seek(0); world.cues.length = 0;
    Object.assign(this, { active: true, cancelled: false, world, total, rec, src, vStream, ac, say,
                          clock: ac ? () => ac.currentTime : () => performance.now() / 1000 });
    rec.start(250);
    this.t0 = this.clock() + 0.15;
    if (src) src.start(this.t0);
    say('Đang ghi… giữ tab này hiển thị', 0);

    await stopped;
    vStream.getTracks().forEach(t => t.stop());
    if (this.cancelled) return null;
    const type = mime.split(';')[0];
    return { blob: new Blob(chunks, { type }), ext: type === 'video/mp4' ? 'mp4' : 'webm', mime, seconds: total * DT };
  },

  /* gọi từ main loop mỗi rAF khi đang xuất */
  step() {
    const el = this.clock() - this.t0;
    if (el < 0) return;
    const target = Math.min(this.total, Math.floor(el / DT));
    while (this.world.frame < target && !this.world.done) this.world.tick();
    this.world.cues.length = 0;                                   // tiếng đã nằm trong AudioBuffer
    this.say(`Đang ghi ${(this.world.frame * DT).toFixed(2)} / ${(this.total * DT).toFixed(2)}s — giữ tab này hiển thị`, this.world.frame / this.total);
    if (this.world.frame >= this.total && el > this.total * DT + 0.25) this.finish();   // +0.25s giữ frame cuối cho tiếng vang
  },

  finish() {
    if (!this.active) return;
    this.active = false;
    try { if (this.src) this.src.stop(); } catch (_) {}
    if (this.rec.state !== 'inactive') this.rec.stop();
  },
  cancel() { this.cancelled = true; if (!this.ngoai) this.finish(); },
};
