"""Render the same World as the browser preview, one simulation step per frame."""
import base64
import sys
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
import nhe  # noqa: E402,F401  ưu tiên thấp, máy vẫn dùng được trong lúc xuất phim

PREPARE = """async input => {
  const result = input.name ? {script:SCRIPTS[input.name]} :
    input.json ? {script:JSON.parse(input.text)} : input;
  if (!result.script) throw Error('Không tìm thấy phim đã biên dịch.');
  ta.value = JSON.stringify(result.script);
  if (!load(false)) throw Error(statusEl.textContent);
  const probe = new World(world.sc);
  while (!probe.done) probe.tick();
  const errors = beatMismatches(probe);
  if (errors.length) throw Error(errors.join(' / '));
  const review=FrameBoard.report(probe);
  const warnings=review.filter(r=>r.warnings.length).map(r=>'F'+r.start+' · '+r.warnings.join(' / '));
  const audio = await AudioFX.renderOffline(probe.cues, probe.frame/60, 48000, probe.sc.music);
  const pcm = new Int16Array(probe.frame * 1600);
  for (let ch=0;ch<2;ch++) {
    const data=audio.getChannelData(ch);
    for (let i=0;i<pcm.length/2;i++) pcm[2*i+ch]=Math.round(clamp(data[i],-1,1)*32767);
  }
  window.pcmBytes = new Uint8Array(pcm.buffer);
  window.as64 = bytes => {
    let s='';
    for(let i=0;i<bytes.length;i+=16384) s+=String.fromCharCode(...bytes.subarray(i,i+16384));
    return btoa(s);
  };
  window.outputFPS = world.sc.fps || 60;
  window.outputFrame = 0;
  const config={codec:'avc1.64002a', width:cv.width, height:cv.height, framerate:outputFPS,
                bitrate:14000000, hardwareAcceleration:'prefer-hardware', avc:{format:'annexb'}};   // nén bằng GPU cho CPU rảnh; máy không có thì lùi về CPU
  if (window.VideoEncoder && !(await VideoEncoder.isConfigSupported(config)).supported) config.hardwareAcceleration='prefer-software';
  window.packets=[];
  window.codecError=null;
  window.videoCodec=null;
  if (window.VideoEncoder && (await VideoEncoder.isConfigSupported(config)).supported) {
    window.videoCodec=new VideoEncoder({
      output:chunk=>{const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);packets.push(as64(data))},
      error:e=>{window.codecError=e.message}
    });
    videoCodec.configure(config);
  }
  return {steps:probe.frame, fps:outputFPS, frames:Math.ceil(probe.frame * outputFPS / 60),
          encoded:!!videoCodec, notes:[...(result.notes||[]),...warnings], title:world.sc.title,
          counts:probe.boardLog.length || probe.cutFrames.length || probe.exchanges.reduce((n,x)=>n+x.i,0) || probe.beatLog.length};
}"""

RENDER = """async stop => {
  while (world.frame<stop && !world.done) {
    world.tick();
    if (world.frame - 1 < Math.floor(outputFrame * 60 / outputFPS)) continue;
    render(world,world.subAlpha??1,false,true);
    if (videoCodec) {
      const frame=new VideoFrame(cv,{timestamp:Math.round(outputFrame * 1e6 / outputFPS)});
      videoCodec.encode(frame,{keyFrame:outputFrame % (2 * outputFPS) === 0});
      frame.close();
      while(videoCodec.encodeQueueSize>8 && !codecError) await new Promise(r=>setTimeout(r,5));
      if (codecError) throw Error(codecError);
    } else packets.push(cv.toDataURL('image/jpeg',.96).split(',')[1]);
    outputFrame++;
  }
  if (videoCodec) await videoCodec.flush();
  if (world.frame!==stop) throw Error('Thiếu khung hình khi kết xuất.');
  return packets.splice(0);
}"""


def render(source, output, *, name=None, direct_text=None):
    from imageio_ffmpeg import get_ffmpeg_exe
    from playwright.sync_api import Error, sync_playwright

    source, output = Path(source), Path(output)
    if output.suffix.lower() != '.mp4':
        raise ValueError('Đầu ra cần có đuôi .mp4')
    if output.exists():
        raise FileExistsError(f'{output} đã có. Chọn tên khác với --mp4.')
    payload = dict(name=name, json=source.suffix.lower() == '.json',
                   text='' if name else source.read_text(encoding='utf-8-sig'))
    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=output.parent, prefix='.phim-') as folder:
        temp = Path(folder)
        audio, video = temp/'audio.pcm', temp/'frames.bin'
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel='msedge', headless=True)
            page = browser.new_page()
            errors = []
            page.on('pageerror', lambda exc: errors.append(str(exc)))
            page.goto((ROOT/'index.html').as_uri()+'#render')
            try:
                if not name and not payload['json']:
                    payload = (direct_text(page, payload['text']) if direct_text else
                               page.evaluate('text=>Screenplay.compile(text)', payload['text']))
                info = page.evaluate(PREPARE, payload)
            except Error as exc:
                raise SystemExit(f'{source.name} · {str(exc).splitlines()[0]}') from None
            n, steps, fps, encoded = info['frames'], info['steps'], info['fps'], info['encoded']
            print(f"{info['title']} · {info['counts']} pha · {n} khung @ {fps} fps · {n/fps:.2f}s", flush=True)
            for note in info['notes']:
                print('  !', note)
            with audio.open('wb') as f:
                for i in range(0, steps*3200, 1048576):
                    f.write(base64.b64decode(page.evaluate('i=>as64(pcmBytes.subarray(i,i+1048576))', i)))
            step = 60 if encoded else 8
            with video.open('wb') as f:
                for i in range(0, steps, step):
                    stop = min(steps, i+step)
                    for data in page.evaluate(RENDER, stop):
                        f.write(base64.b64decode(data))
                    if stop % 300 == 0 or stop == steps:
                        print(f'  {stop}/{steps} bước mô phỏng', flush=True)
            if errors or not page.evaluate('n=>world.done && outputFrame===n', n):
                raise RuntimeError(errors or 'Mô phỏng chưa kết thúc')
            browser.close()
        target = temp/'film.mp4'
        codec = ['-c:v','copy'] if encoded else ['-c:v','libx264','-preset','veryfast','-crf','16','-pix_fmt','yuv420p']
        subprocess.run([get_ffmpeg_exe(), '-v','error','-f','h264' if encoded else 'mjpeg',
                        '-r',str(fps),'-i',str(video),'-f','s16le','-ar','48000','-ac','2','-i',str(audio),
                        *codec,'-c:a','aac','-b:a','192k','-movflags','+faststart',str(target)], check=True)
        target.rename(output)
    print(output.resolve())
