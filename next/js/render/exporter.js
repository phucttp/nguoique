'use strict';
/* Stickman Shorts Engine — exporter.js: xuất video 1080×1920 @60 FPS kèm âm thanh

   Cách làm:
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

  /* opts: { audio, monitor, bitrate, onProgress(text, frac) } → resolve { blob, ext, mime, seconds } hoặc null nếu huỷ */
  async run(sc, world, opts) {
    if (this.active) throw new Error('Đang xuất rồi.');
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
  cancel() { this.cancelled = true; this.finish(); },
};
