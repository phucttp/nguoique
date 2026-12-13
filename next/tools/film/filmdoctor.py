# BÁC SĨ PHIM — tự chạy audit phim trên engine thật, gán từng lỗi về ĐÚNG NHỊP gây ra, chữa theo bậc, lặp tới khi sạch.
#   python -I -X utf8 tools/film/filmdoctor.py 56.5 57.5 [F1|F2|all] [--reset]
#     (2 số đầu = duration của phim 1, phim 2 — truyền cho tools/film/filmgen.py)
# Cách chữa lưu ở tools/film/film_fixes.json (filmgen tự áp khi sinh phim) → giữ được qua các lần sinh lại.
# Bậc chữa (mỗi lần lỗi còn lặp lại ở cùng nhịp → lên 1 bậc):
#   đòn hụt     : 1 chờ động tác trước xong (after:'end') → 2 áp sát gần hơn (gap 190) → 3 đổi thành pha NÉ có chủ đích
#   thiếu tầm   : 1 áp sát gần hơn (gap 190) → 2 đổi thành pha né có chủ đích
#   quay sai    : 1 bỏ canh tầm (snap:false) → 2 chờ tiếp đất (after:'land') → 3 thành cú nhử (hit:'miss')
#   rời đất gần : 1 chèn bật lùi lấy đà → 2 bỏ canh tầm
#   chờ quá lâu : 1 hạn chờ có chủ ý (maxWait 4.5)
#   giật vị trí : 1 bỏ canh tầm → 2 chờ động tác trước xong
#   chồng người / quay lưng / ra lệnh khi đang bay: chữa ở nhịp KẾ TIẾP (bật lùi / đứng thủ / chờ tiếp đất)
import os, sys, re, json, subprocess, tempfile, html, importlib.util

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
URL = "file:///" + ROOT.replace("\\", "/") + "/index.html#"
PROF = os.path.join(tempfile.gettempdir(), "stickman_next_edge_prof_doctor")
FILMS = {'F1': 'Cuồng chiến – Rừng tre', 'F2': 'Combo Overdrive'}
NOT_ATTACK = {'airDash', 'crossOver', 'slideIn', 'stalkJump', 'chase', 'airJump', 'backLeap', 'idle', 'slowmo', 'overdrive', 'ko', 'kipUp',
              'sceneCut', 'wallJump', 'pull', 'grab', 'breakFree', 'resist', 'cmu_hit_stagger', 'cmu_hit_stumble'}
DODGE = {'hand': 'slip', 'foot': 'backstep', 'knee': 'backstep'}
HIT_INTENTS = {'auto', 'face', 'chest', 'body', 'legs', 'side'}

spec = importlib.util.spec_from_file_location('filmgen', os.path.join(HERE, 'filmgen.py'))

def load_gen():
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def generate(d1, d2):
    r = subprocess.run([sys.executable, '-I', '-X', 'utf8', os.path.join(HERE, 'filmgen.py'), str(d1), str(d2)], capture_output=True, text=True, encoding='utf8')
    if r.returncode: raise SystemExit(r.stderr)

def audit(name):
    import urllib.parse
    for _ in range(3):
        try:
            r = subprocess.run([EDGE, '--headless=new', '--disable-gpu', f'--user-data-dir={PROF}', '--virtual-time-budget=60000', '--dump-dom',
                                URL + 'script=' + urllib.parse.quote(name) + '&audit'], capture_output=True, text=True, encoding='utf8', timeout=300)
        except subprocess.TimeoutExpired:
            continue
        m = re.search(r'<pre id="auditjson"[^>]*>(.*?)</pre>', r.stdout, re.S)
        if m: return json.loads(html.unescape(m.group(1)))
    raise SystemExit('không chạy được audit ' + name)

PAT = [('wait', r'^([\d.]+) exchange#\d+ nhịp (\d+) \((\S+)\) chờ quá'),
       ('whiff', r'^([\d.]+) (\w+)→(\w+) đòn không chạm \(v2, (\w+)\)'),
       ('range', r'^([\d.]+) (\w+) (\S+)→(\w+) thiếu tầm'),
       ('facing', r'^([\d.]+) (\w+) (\S+)→(\w+) quay sai'),
       ('takeoff', r'^([\d.]+) (\w+) (\S+) rời đất quá gần'),
       ('jump', r'^([\d.]+) (\w+) giật vị trí'),
       ('overlap', r'^([\d.]+) chồng người'),
       ('back', r'^([\d.]+) (\w+) đứng quay lưng'),
       ('airorder', r'^([\d.]+) (\w+) ra lệnh (\S+) khi còn đang BAY')]

def classify(line):
    for kind, p in PAT:
        m = re.match(p, line)
        if m: return kind, m.groups()
    return None, None

def find_beat(beats, t, actor=None, move=None, attack=False, after=False):
    """nhịp runtime gần nhất trước (hoặc ngay sau nếu after) thời điểm lỗi, đúng người / đúng động tác"""
    real = [b for b in beats if not b['do'].startswith(('run(', 'step('))]
    cand = [b for b in real if (actor is None or b['by'] == actor) and (move is None or b['do'] == move) and (not attack or b['do'] not in NOT_ATTACK)]
    if after:
        nxt = [b for b in real if b['t'] > t + 1e-6]
        return nxt[0] if nxt else None
    prev = [b for b in cand if b['t'] <= t + 0.06]
    return prev[-1] if prev else None

def needs_special_hit(beat):
    return beat.get('special') and beat.get('hit') in HIT_INTENTS

def treat(film, fixes, fb, b, kind, extra=None):
    """áp 1 bậc chữa cho nhịp runtime b → trả mô tả hoặc None (hết bậc / không áp được)"""
    if b is None: return None
    i = b['i']
    if i >= len(fb): return None
    title, d, note, k = fb[i]
    if k is None: return None                                            # nhịp do bác sĩ chèn: bỏ qua
    F = fixes.setdefault(film, {}).setdefault(str(k), {'do': d['do'], 'set': {}, 'pre': [], 'unset': [], 'why': '', 'lv': {}})
    for key, v in (('set', {}), ('pre', []), ('unset', []), ('why', ''), ('lv', {})): F.setdefault(key, v)
    lv = F['lv'].get(kind, 0) + 1; F['lv'][kind] = lv
    by, limb = d['by'], (extra or 'hand')
    dodge = DODGE['foot' if limb.startswith('foot') else 'knee' if limb.startswith('knee') else 'hand']
    def to_dodge():
        if d.get('special') or d.get('expect'): return None
        F['set']['hit'] = dodge; F['unset'] = list(set(F['unset']) | {'react', 'big', 'down', 'special'}); return f'đổi thành pha NÉ ({dodge})'
    def pre(do, **kw):
        if not any(p['do'] == do for p in F['pre']): F['pre'].append({'by': by, 'do': do, 'after': 'free', **kw})
    act = None
    if d.get('special') and kind in ('whiff', 'range', 'overlap', 'takeoff') and lv > 1: return None   # chiêu đặc biệt: không chèn lướt / không đổi thành né (chỉ chờ động tác trước)
    if kind == 'whiff':
        act = {1: lambda: (F['set'].__setitem__('after', 'end'), 'chờ động tác trước xong')[1], 2: lambda: (F['set'].__setitem__('gap', 190), 'áp sát gần hơn (gap 190)')[1], 3: to_dodge}.get(lv)
    elif kind == 'range':
        act = {1: lambda: (F['set'].__setitem__('gap', 190), 'áp sát gần hơn (gap 190)')[1], 2: to_dodge}.get(lv)
    elif kind == 'facing':
        if lv == 3 and (needs_special_hit(d) or d.get('expect')): return None
        act = {1: lambda: (F['set'].__setitem__('snap', False), 'bỏ canh tầm')[1], 2: lambda: (F['set'].__setitem__('after', 'land'), 'chờ tiếp đất')[1],
               3: lambda: (F['set'].__setitem__('hit', 'miss'), F['unset'].extend(['react', 'big', 'down']), 'thành cú nhử')[2]}.get(lv)
    elif kind == 'takeoff':
        act = {1: lambda: (pre('backLeap'), 'chèn bật lùi lấy đà')[1], 2: lambda: (F['set'].__setitem__('snap', False), 'bỏ canh tầm')[1]}.get(lv)
    elif kind == 'wait':
        act = {1: lambda: (F['set'].__setitem__('maxWait', 4.5), 'hạn chờ có chủ ý')[1]}.get(lv)
    elif kind == 'jump':
        act = {1: lambda: (F['set'].__setitem__('snap', False), 'bỏ canh tầm')[1], 2: lambda: (F['set'].__setitem__('after', 'end'), 'chờ động tác trước xong')[1]}.get(lv)
    elif kind == 'overlap':
        act = {1: lambda: (pre('backLeap'), 'chèn bật lùi (tách người)')[1]}.get(lv)
    elif kind == 'back':
        act = {1: lambda: (pre('idle'), 'chèn đứng thủ (quay lại)')[1]}.get(lv)
    elif kind == 'airorder':
        act = {1: lambda: (F['set'].__setitem__('after', 'land'), 'chờ tiếp đất')[1]}.get(lv)
    if not act: return None
    why = act()
    if not why: return None
    F['why'] = (F['why'] + '; ' if F['why'] else '') + why
    if not F['unset']: F.pop('unset', None)
    return f"nhịp {k} ({d['do']}): {why}"

def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    d1, d2 = float(args[0]), float(args[1]); which = args[2] if len(args) > 2 else 'all'
    G = load_gen()
    fixes = {} if '--reset' in sys.argv else G.load_fixes()
    films = ['F1', 'F2'] if which == 'all' else [which]
    for film in films:
        name = FILMS[film]
        for it in range(12):
            json.dump(fixes, open(G.FIXES_PATH, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
            generate(d1, d2); G = load_gen()
            fb = G.film_beats(getattr(G, film), film)
            A = audit(name)
            print(f'[{film}] vòng {it + 1}: {len(A["bad"])} lỗi')
            if not A['bad']: break
            done, notes = set(), []
            for line in A['bad']:
                kind, g = classify(line)
                if not kind: print('   ? bỏ qua:', line); continue
                t = float(g[0])
                if kind == 'wait': b = next((x for x in A['beats'] if x['i'] == int(g[1]) - 1), None)
                elif kind == 'whiff': b = find_beat(A['beats'], t, actor=g[1], attack=True)
                elif kind in ('range', 'facing', 'takeoff', 'airorder'): b = find_beat(A['beats'], t, actor=g[1], move=g[2])
                elif kind == 'jump': b = find_beat(A['beats'], t, actor=g[1])
                else: b = find_beat(A['beats'], t, after=True)
                key = (b['i'] if b else None, kind)
                if b is None or key in done: continue
                done.add(key)
                r = treat(film, fixes, fb, b, kind, g[3] if kind == 'whiff' else None)
                notes.append(('  ✚ ' + r) if r else f'  ✗ hết cách chữa: {line}')
            print('\n'.join(notes))
            if not any(n.startswith('  ✚') for n in notes): break
    json.dump(fixes, open(G.FIXES_PATH, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    generate(d1, d2)
    print('xong — cách chữa lưu ở', G.FIXES_PATH)

if __name__ == '__main__': main()
