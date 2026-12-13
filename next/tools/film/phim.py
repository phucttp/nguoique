# ĐẠO DIỄN 1 LỆNH: kịch bản mới → sinh phim → bác sĩ phim chữa lỗi → tự canh độ dài (K.O. + 3s thở dốc) → mở trình duyệt phát.
#   python -I -X utf8 tools/film/phim.py films/ten_phim.py          (thêm --no-open: không mở trình duyệt)
# File phim (xem films/_mau.py): NAME, TITLE, SUB, TARGET (giây video mong muốn, được lệch ±10s), STYLE_RED/BLUE, BPM, ACTS.
# In ra ĐÚNG 1 dòng tóm tắt (+ dòng lỗi nếu còn) — tiết kiệm token.
import os, sys, json, subprocess, importlib.util, urllib.parse, argparse
from pathlib import Path
from collections import Counter
from copy import deepcopy

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

def mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

G = mod('filmgen', os.path.join(HERE, 'filmgen.py'))
D = mod('filmdoctor', os.path.join(HERE, 'filmdoctor.py'))

HEAD = """/* ================= PHIM: {TITLE} ({SUB}) — sinh bởi tools/film/phim.py từ {SRC} ================= */
SCRIPTS['{NAME}'] = {{
  title: '{TITLE}', subtitle: '{SUB}', {TITLE_FOR}duration: DUR, fps: 60, soft: true, scene: 'bamboo', {LANDSCAPE}combat: 'v2', physics: 'cinematic', pace: 'duel', open: true,
  actors: [
    {{ id: 'red', color: '#ff3b3b', x: 300, y: 1400, weapon: 'none', style: '{SR}' }},
    {{ id: 'blue', color: '#00d2ff', x: 780, y: 1400, weapon: 'none', boots: true, style: '{SB}' }},
  ],
  music: {{ bpm: {BPM}, acts: [{MUSIC}], end: {MEND} }},
  events: [
    {{ t: 0.2, actor: 'red', action: 'exchange', with: 'blue', beats: ["""

def load_film(path):
    env = {k: v for k, v in vars(G).items() if not k.startswith('__')}
    exec(compile(open(path, encoding='utf8').read(), path, 'exec'), env)
    return env

def music_acts(F, timeline):
    # Nhạc dùng đồng hồ video, kể cả đoạn chậm và lúc hình khựng.
    levels = {0: 2}
    for event in timeline or []:
        if 'music' in event:
            levels[event['videoT']] = event['music']
    if len(levels) == 1:
        levels[round(F['TARGET'] * 0.7, 1)] = 3
    return ', '.join(f'{{ t: {t}, lvl: {level} }}' for t, level in levels.items())

def write(F, src_name, dur, fixes, timeline=None):
    head = HEAD.format(NAME=F['NAME'], TITLE=F.get('TITLE', F['NAME'].upper()), SUB=F.get('SUB', ''), SRC=src_name,
                       LANDSCAPE=f"landscape: '{F['LANDSCAPE']}', " if F.get('LANDSCAPE') in ('grove', 'falls') else '',
                       TITLE_FOR=f"titleFor: {float(F['TITLE_FOR'])}, " if 'TITLE_FOR' in F else '',
                       SR=F.get('STYLE_RED', 'brawler'), SB=F.get('STYLE_BLUE', 'kungfu'), BPM=F.get('BPM', 150),
                       MUSIC=music_acts(F, timeline), MEND=F['TARGET'] + 15)
    text = G.emit(head.replace('DUR', str(dur)), F['ACTS'], film=key(F), fixes=fixes)
    src = open(G.P, encoding='utf8').read()
    if f"SCRIPTS['{F['NAME']}'] = {{" in src: src = G.replace_script(src, F['NAME'], text)
    else: src = src.rstrip('\n') + '\n\n' + text
    open(G.P, 'w', encoding='utf8').write(src)

def key(F): return 'X:' + F['NAME']

def required_specials(beats):
    return [(i, beat, k) for i, (_, beat, _, k) in enumerate(beats)
            if D.needs_special_hit(beat)]

def audit_errors(audit):
    return Counter(line.split(maxsplit=1)[-1] for line in audit['bad'])

def tune_special_gaps(F, src_name, dur, fixes, beats, baseline):
    specials = required_specials(beats)
    tags = {f'1:{i}' for i, _, _ in specials}  # tools/film/phim.py sinh đúng một exchange
    healed = 0
    for i, beat, k in specials:
        tag = f'1:{i}'
        if k is None or tag in baseline['hitBeats']:
            continue
        old_hits = tags.intersection(baseline['hitBeats'])
        old_errors = audit_errors(baseline)
        current = beat.get('gap')
        gaps = [240, 280, 200, 320, 190]
        if current is not None:
            gaps = [current - 40, current + 40] + gaps
        trial = deepcopy(fixes)
        entries = trial.setdefault(key(F), {})
        fix = entries.get(str(k))
        if not fix or fix.get('do') != beat['do']:
            fix = entries[str(k)] = {'do': beat['do']}
        settings = fix.setdefault('set', {})
        why = fix.get('why', '')
        try:
            for gap in dict.fromkeys(gaps):
                if gap <= 0 or gap == current:
                    continue
                settings['gap'] = gap
                note = f'canh tầm chiêu đặc biệt (gap {gap})'
                fix['why'] = f'{why}; {note}' if why else note
                write(F, src_name, dur, trial)
                result = D.audit(F['NAME'])
                if (result['nd'] == result['nb']
                        and old_hits.union({tag}).issubset(result['hitBeats'])
                        and not (audit_errors(result) - old_errors)):
                    fixes[key(F)] = entries
                    baseline = result
                    healed += 1
                    break
        finally:
            write(F, src_name, dur, fixes)
    return baseline, healed

def treat_pass(F, fixes, fb, A):
    done, n = set(), 0
    for line in A['bad']:
        kind, g = D.classify(line)
        if not kind: continue
        t = float(g[0])
        if kind == 'wait': b = next((x for x in A['beats'] if x['i'] == int(g[1]) - 1), None)
        elif kind == 'whiff': b = D.find_beat(A['beats'], t, actor=g[1], attack=True)
        elif kind in ('range', 'facing', 'takeoff', 'airorder'): b = D.find_beat(A['beats'], t, actor=g[1], move=g[2])
        elif kind == 'jump': b = D.find_beat(A['beats'], t, actor=g[1])
        else: b = D.find_beat(A['beats'], t, after=True)
        k2 = (b['i'] if b else None, kind)
        if b is None or k2 in done: continue
        if kind == 'range' and D.needs_special_hit(fb[b['i']][1]): continue  # chỉ lưu gap sau khi audit xác nhận cú trúng
        done.add(k2)
        if D.treat(key(F), fixes, fb, b, kind, g[3] if kind == 'whiff' else None): n += 1
    return n

def board_text(phrases, span):
    """Dựng bảng theo khung. span là (đầu, cuối) khi chỉ cần một đoạn."""
    return lambda page, text: page.evaluate("""({text,phrases,span})=>{
      let story=NextWriter.write(text);
      if(story.mode!=='frames')throw Error('Tùy chọn này chỉ dùng cho bảng theo khung.');
      if(span)story=FrameWriter.slice(story,...span);
      if(phrases)story.staging='phrases';
      return NextDirector.compile(story);
    }""", dict(text=text, phrases=phrases, span=span))


def direct_text(page, text):
    """Dùng ACTS và bác sĩ phim trong bộ nhớ, không ghi lời kể vào scripts.js."""
    film = page.evaluate('text=>Screenplay.compile(text)', text)
    script = film['script']
    if script.get('board'):
        return film
    beats = script['events'][0]['beats']
    F = {'NAME': script['title'], 'ACTS': [('Phim', [(d, '') for d in beats])]}
    fixes = {}
    for turn in range(11):
        fb = G.film_beats(F['ACTS'], key(F), fixes=fixes)
        script['events'][0]['beats'] = [d for _, d, _, _ in fb]
        result = page.evaluate("""script=>{
          const film=finishDuel({script,notes:[]});
          const {bad,nb,nd,beats}=auditMovie(parseScript(JSON.stringify(script)));
          return {script:film.script, audit:{bad,nb,nd,beats}, seconds:film.seconds};
        }""", script)
        audit = result['audit']
        if audit['nd'] != audit['nb']:
            raise SystemExit('Combat V2 chưa diễn hết các nhịp.')
        if not audit['bad'] or turn == 10 or not treat_pass(F, fixes, fb, audit):
            break
    notes = []
    if turn:
        notes.append(f'filmdoctor đã hiệu chỉnh qua {turn} lượt.')
    notes.extend(audit['bad'][:5])
    if film['target'] and abs(result['seconds'] - film['target']) > 1:
        notes.append(f"Mục tiêu {film['target']} giây, giữ đủ nhịp đối diễn.")
    return {'script': result['script'], 'notes': notes}

def main():
    parser = argparse.ArgumentParser(description='Kịch bản tiếng Việt, JSON hoặc phim Python → video dọc')
    parser.add_argument('source', type=Path)
    parser.add_argument('--mp4', type=Path, help='Đường dẫn MP4 đầu ra')
    parser.add_argument('--cau-don', action='store_true', help='Dựng bảng theo khung bằng câu đòn')
    parser.add_argument('--khung', help='Chỉ dựng một đoạn của bảng, ví dụ 300-599')
    parser.add_argument('--no-open', action='store_true')
    parser.add_argument('--reset', action='store_true')
    args = parser.parse_args()
    path = args.source
    if path.suffix.lower() not in ('.py', '.txt', '.md', '.json'):
        parser.error('Hỗ trợ .txt, .md, .json và .py')
    if not path.is_file():
        parser.error(f'Không tìm thấy {path}')
    if path.suffix.lower() in ('.txt','.md'):
        mod('build_motions', os.path.join(HERE, '..', 'motion', 'build_motions.py')).build()
    if args.mp4 or path.suffix.lower() != '.py':
        renderer = mod('render_movie', os.path.join(HERE, 'render_movie.py'))
        output = args.mp4 or Path(ROOT)/'out'/(path.stem+'.mp4')
        if output.exists() or output.suffix.lower() != '.mp4':
            parser.error(f'Cần đường dẫn MP4 mới. Kiểm tra {output}')
        if path.suffix.lower() != '.py':
            span = [int(n) for n in args.khung.split('-')] if args.khung else None
            director = board_text(args.cau_don, span) if args.cau_don or span else direct_text
            renderer.render(path, output, direct_text=director)
            return
    F = load_film(str(path)); name = F['NAME']; src_name = path.name
    fixes = G.load_fixes()
    if args.reset: fixes.pop(key(F), None)
    long_dur = F['TARGET'] + 20                                            # chạy dư để mọi nhịp kịp diễn, canh độ dài sau
    healed = 0
    write(F, src_name, long_dur, fixes)
    fb = G.film_beats(F['ACTS'], key(F), fixes=fixes)
    A = D.audit(name)
    for _ in range(10):
        if not A['bad']: break
        n = treat_pass(F, fixes, fb, A)
        if not n: break
        healed += n
        write(F, src_name, long_dur, fixes)
        fb = G.film_beats(F['ACTS'], key(F), fixes=fixes)
        A = D.audit(name)
    A, tuned = tune_special_gaps(F, src_name, long_dur, fixes, fb, A)
    healed += tuned
    ko = next((x['t'] for x in A['beats'] if x['do'] == 'ko'), None)
    lastb = max((x['t'] for x in A['beats']), default=0)
    dur = round((ko + 3.0) if ko is not None else (lastb + 2.0), 1)       # K.O. + 3s thở dốc
    write(F, src_name, dur, fixes, A['beats'])
    A = D.audit(name)
    ko_video = next((x['videoT'] for x in A['beats'] if x['do'] == 'ko'), None)
    errors = [f"nhịp {i + 1} ({beat['do']}): chiêu đặc biệt không trúng"
              for i, beat, _ in required_specials(fb) if f'1:{i}' not in A['hitBeats']] + A['bad']
    json.dump(fixes, open(G.FIXES_PATH, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    ok = A['nd'] >= A['nb'] and not errors and abs(A['video'] - F['TARGET']) <= 10
    print(f"{'✓' if ok else '✗'} {name}: {A['nd']}/{A['nb']} nhịp · lỗi {len(errors)} · "
          f"{'K.O. @' + str(round(ko_video, 1)) + 's' if ko_video is not None else 'không K.O.'} · video {A['video']}s (mục tiêu {F['TARGET']}±10) · bác sĩ chữa {healed}")
    for l in errors[:5]: print('  ! ' + l)
    if args.mp4:
        if errors or A['nd'] < A['nb']:
            raise SystemExit('Kịch bản chưa qua kiểm tra, chưa xuất MP4.')
        renderer.render(path, output, name=name)
    elif not args.no_open:
        subprocess.Popen([EDGE, 'file:///' + ROOT.replace('\\', '/') + '/index.html#script=' + urllib.parse.quote(name)])

if __name__ == '__main__': main()
