# ĐẠO DIỄN 1 LỆNH: kịch bản mới → sinh phim → bác sĩ phim chữa lỗi → tự canh độ dài (K.O. + 3s thở dốc) → mở trình duyệt phát.
#   python -I -X utf8 tools/phim.py films/ten_phim.py          (thêm --no-open: không mở trình duyệt)
# File phim (xem films/_mau.py): NAME, TITLE, SUB, TARGET (giây video mong muốn, được lệch ±10s), STYLE_RED/BLUE, BPM, ACTS.
# In ra ĐÚNG 1 dòng tóm tắt (+ dòng lỗi nếu còn) — tiết kiệm token.
import os, sys, json, subprocess, importlib.util, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..'))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"

def mod(name, path):
    spec = importlib.util.spec_from_file_location(name, path); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

G = mod('filmgen', os.path.join(HERE, 'filmgen.py'))
D = mod('filmdoctor', os.path.join(HERE, 'filmdoctor.py'))

HEAD = """/* ================= PHIM: {TITLE} ({SUB}) — sinh bởi tools/phim.py từ {SRC} ================= */
SCRIPTS['{NAME}'] = {{
  title: '{TITLE}', subtitle: '{SUB}', duration: DUR, fps: 60, soft: true, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, grabReach: 140,
  actors: [
    {{ id: 'red', color: '#ff3b3b', x: 300, y: 1400, weapon: 'none', style: '{SR}' }},
    {{ id: 'blue', color: '#00d2ff', x: 780, y: 1400, weapon: 'none', boots: true, style: '{SB}' }},
  ],
  music: {{ bpm: {BPM}, acts: [{{ t: 0, lvl: 2 }}, {{ t: {LV3}, lvl: 3 }}], end: {MEND} }},
  events: [
    {{ t: 0.2, actor: 'red', action: 'exchange', with: 'blue', beats: ["""

def load_film(path):
    env = {k: v for k, v in vars(G).items() if not k.startswith('__')}
    exec(compile(open(path, encoding='utf8').read(), path, 'exec'), env)
    return env

def write(F, src_name, dur):
    head = HEAD.format(NAME=F['NAME'], TITLE=F.get('TITLE', F['NAME'].upper()), SUB=F.get('SUB', ''), SRC=src_name,
                       SR=F.get('STYLE_RED', 'brawler'), SB=F.get('STYLE_BLUE', 'kungfu'), BPM=F.get('BPM', 150),
                       LV3=round(F['TARGET'] * 0.7, 1), MEND=F['TARGET'] + 15)
    text = G.emit(head.replace('DUR', str(dur)), F['ACTS'], film=key(F))
    src = open(G.P, encoding='utf8').read()
    if f"SCRIPTS['{F['NAME']}'] = {{" in src: src = G.replace_script(src, F['NAME'], text)
    else: src = src.rstrip('\n') + '\n\n' + text
    open(G.P, 'w', encoding='utf8').write(src)

def key(F): return 'X:' + F['NAME']

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    path = args[0]; F = load_film(path); name = F['NAME']
    fixes = G.load_fixes()
    if '--reset' in sys.argv: fixes.pop(key(F), None)
    long_dur = F['TARGET'] + 20                                            # chạy dư để mọi nhịp kịp diễn, canh độ dài sau
    healed, left = 0, []
    for it in range(10):
        json.dump(fixes, open(G.FIXES_PATH, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
        write(F, os.path.basename(path), long_dur)
        fb = G.film_beats(F['ACTS'], key(F))
        A = D.audit(name)
        if not A['bad']: break
        done, n = set(), 0; left = []
        for line in A['bad']:
            kind, g = D.classify(line)
            if not kind: left.append(line); continue
            t = float(g[0])
            if kind == 'wait': b = next((x for x in A['beats'] if x['i'] == int(g[1]) - 1), None)
            elif kind == 'whiff': b = D.find_beat(A['beats'], t, actor=g[1], attack=True)
            elif kind in ('range', 'facing', 'takeoff', 'airorder'): b = D.find_beat(A['beats'], t, actor=g[1], move=g[2])
            elif kind == 'jump': b = D.find_beat(A['beats'], t, actor=g[1])
            else: b = D.find_beat(A['beats'], t, after=True)
            k2 = (b['i'] if b else None, kind)
            if b is None or k2 in done: left.append(line); continue
            done.add(k2)
            if D.treat(key(F), fixes, fb, b, kind, g[3] if kind == 'whiff' else None): n += 1
            else: left.append(line)
        healed += n
        if not n: break
    ko = next((x['t'] for x in A['beats'] if x['do'] == 'ko'), None)
    lastb = max((x['t'] for x in A['beats']), default=0)
    dur = round((ko + 3.0) if ko is not None else (lastb + 2.0), 1)       # K.O. + 3s thở dốc
    json.dump(fixes, open(G.FIXES_PATH, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    write(F, os.path.basename(path), dur)
    A = D.audit(name)
    ok = A['nd'] >= A['nb'] and not A['bad'] and abs(A['video'] - F['TARGET']) <= 10
    print(f"{'✓' if ok else '✗'} {name}: {A['nd']}/{A['nb']} nhịp · lỗi {len(A['bad'])} · "
          f"{'K.O. @' + str(round(ko, 1)) + 's' if ko is not None else 'không K.O.'} · video {A['video']}s (mục tiêu {F['TARGET']}±10) · bác sĩ chữa {healed}")
    for l in A['bad'][:5]: print('  ! ' + l)
    if '--no-open' not in sys.argv:
        subprocess.Popen([EDGE, 'file:///' + ROOT.replace('\\', '/') + '/index.html#script=' + urllib.parse.quote(name)])

if __name__ == '__main__': main()
