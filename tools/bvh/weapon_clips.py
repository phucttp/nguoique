# Clip VŨ KHÍ từ mocap thật (CMU subject 02: 02_07 kiếm 2 tay, 02_08 / 02_09 kiếm 1 tay phải).
#   python -I tools/bvh/weapon_clips.py   → js/mocap_bvh/cmu_<vũ khí>_<đòn>.json (+ meta hit/reach/region) + catalog + --build
# Hướng lưỡi mỗi frame = trục khuỷu → tay (bvh2stick --blade). Tầm với / thời điểm chạm tính theo MŨI vũ khí, không theo tay.
# Mốc thời gian (giây trong file nguồn) chọn bằng tay từ bảng phân tích (độ cao / phương vị lưỡi, tốc độ mũi).
import sys, os, json, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bvh2stick import convert, build, OUT_DIR
from annotate import limbs, region

DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data')
LIC = ('CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), NSF EIA-0196217 - free for all uses incl. '
       'commercial products; no resale of the data. BVH conversion: Bruce Hahne (cgspeed)')
BLADE = {'katana': 215, 'staff': 200, 'knife': 100}          # = WEAPON_DEFS[..].reach (js/combat/weapons.js)

# (tên, vũ khí, file, blade, tay cầm (chân/tay trước), from, to, mô tả)
CLIPS = [
    ('cmu_katana_down',  'katana', '02_07', 'two', 'left', 0.15, 2.0,  'bổ dọc qua đầu (shomen)'),
    ('cmu_katana_diag',  'katana', '02_07', 'two', 'left', 4.3, 5.9,   'chém xéo vai → hông (kesa)'),
    ('cmu_katana_diag2', 'katana', '02_07', 'two', 'left', 6.3, 8.0,   'chém xéo chiều ngược, theo đà ra sau'),
    ('cmu_katana_side',  'katana', '02_07', 'two', 'left', 12.6, 14.0, 'chém ngang ngực'),
    ('cmu_katana_low',   'katana', '02_07', 'two', 'left', 14.8, 16.1, 'chém ngang thấp (chân)'),
    ('cmu_staff_over',   'staff',  '02_07', 'two', 'left', 0.15, 2.0,  'gậy bổ qua đầu'),
    ('cmu_staff_swing',  'staff',  '02_07', 'two', 'left', 12.6, 14.0, 'gậy quét ngang'),
    ('cmu_staff_low',    'staff',  '02_07', 'two', 'left', 14.8, 16.1, 'gậy quét thấp'),
    ('cmu_knife_slash',  'knife',  '02_08', 'R',   'right', 1.1, 2.5,  'dao chém ngang thuận tay'),
    ('cmu_knife_back',   'knife',  '02_08', 'R',   'right', 2.4, 3.8,  'dao chém trái tay (quay về)'),
    ('cmu_knife_rise',   'knife',  '02_09', 'R',   'right', 3.6, 4.8,  'dao chém hất từ dưới lên'),
]

# ---- CƯỜNG ĐIỆU kiểu game 2D (giữ quỹ đạo thật, phóng đại dáng + nhịp) ----
STYLE = dict(lean=1.4, stance=1.25, crouch=16, blade=1.2, bladeBase=-0.45, reach=1.06, lunge=70, fast=4)
def _tip_speed(f, L):
    def tip(i):
        hx, hy = limbs(f[i])['handF']; a = f[i][11]; return hx + math.cos(a) * L, hy + math.sin(a) * L
    n = len(f); lo, hi = max(1, int(n * 0.2)), min(n - 1, int(n * 0.85))
    sp = {i: math.dist(tip(i - 1), tip(i + 1)) for i in range(lo, hi)}
    vmax = max(sp.values())                                  # chạm = mũi đủ nhanh (≥60% đỉnh) và VƯƠN XA NHẤT về trước
    return max((i for i in sp if sp[i] >= 0.6 * vmax), key=lambda i: tip(i)[0])
def smooth(u): u = min(1, max(0, u)); return u * u * (3 - 2 * u)
def stylize(tr, L, st=STYLE):
    f = tr['f']; n = len(f); h = _tip_speed(f, L)
    for i, r in enumerate(f):
        r[1] *= st['lean']; r[7] *= st['stance']; r[9] *= st['stance']; r[0] -= st['crouch']
        r[11] = st['bladeBase'] + (r[11] - st['bladeBase']) * st['blade']           # vung quá đà hơn (lấy đà sâu, theo đà dài)
        for k in (3, 4): r[k] *= st['reach']
        s = smooth((i - (h - 8)) / 9)                                                 # LƯỚT TỚI khi chém: chân trước bước, chân sau neo
        back = s - 0.5 * smooth((i - h - 1) / 12) if i > h else s                    # sau nhát chém chân sau kéo theo một nửa
        r[12] += st['lunge'] * s; r[9] -= st['lunge'] * back; r[0] -= 14 * s
    # NHỊP: lấy đà chậm + khựng ở đỉnh → chém gắt (nhanh hơn `fast` frame) → theo đà rồi đứng thế. Frame chạm giữ nguyên chỉ số.
    sw = max(1, h - 9); d = min(st['fast'], int(sw * 0.4)); A = [list(r) for r in f]
    def src(o):
        if o <= sw + d: u = o / (sw + d); return sw * (1 - (1 - u) ** 2)              # easeOut: tới đỉnh sớm rồi khựng
        if o <= h: return sw + (h - sw) * (o - sw - d) / max(1, h - sw - d)           # chém thẳng, nhanh
        u = (o - h) / max(1, n - 1 - h); return h + (n - 1 - h) * (1 - (1 - u) ** 3)  # theo đà nhanh, dừng mềm
    for o in range(n):
        x = src(o); i = min(n - 2, int(x)); u = x - i
        f[o] = [a + (b - a) * u for a, b in zip(A[i], A[i + 1])]
    tr['bends'] = [tr['bends'][min(n - 1, int(round(src(o))))] for o in range(n)]
    tr['contact'] = [tr['contact'][min(n - 1, int(round(src(o))))] for o in range(n)]
    tr['f'] = [[round(v, 2 if k not in (1, 2, 11) else 4) for k, v in enumerate(r)] for r in f]
    tr['meta']['style'] = dict(st)
    return h

def annotate(name, weapon, desc, fid, t0, t1):
    fn = os.path.join(OUT_DIR, name + '.json'); tr = json.load(open(fn, encoding='utf8'))
    h = stylize(tr, BLADE[weapon])
    f, fps, m, L = tr['f'], tr['fps'], tr['meta'], BLADE[weapon]
    def tip(i, k=1.0):
        hx, hy = limbs(f[i])['handF']; a = f[i][11]
        return hx + math.cos(a) * L * k, hy + math.sin(a) * L * k
    i = h; v = math.hypot(tip(i + 1)[0] - tip(i - 1)[0], tip(i + 1)[1] - tip(i - 1)[1])   # frame chạm (giữ nguyên qua stylize)
    x, y = tip(i, 0.8)                            # điểm đánh = 80% lưỡi (không phải mũi)
    m.update(group='weapon', weapon=weapon, desc=desc, hit=round(i / fps, 3), limb='handF', reach=round(x, 1), hitY=round(y, 1),
             region=region(y), rootAtHit=round(f[i][12] - f[0][12], 1), tipSpeed=round(v * fps / 2))
    json.dump(tr, open(fn, 'w', encoding='utf8'), separators=(',', ':'))
    print(f"  {name}: hit {m['hit']}s / {m['duration']}s  reach {m['reach']}  region {m['region']}  tip {m['tipSpeed']} px/s")
    return {'name': name, 'group': 'weapon', 'cmu': fid, 'desc': desc, 'from': t0, 'to': t1, 'duration': m['duration'], 'key': m['hit']}

if __name__ == '__main__':
    cat_fn = os.path.join(OUT_DIR, 'catalog.json'); cat = json.load(open(cat_fn, encoding='utf8'))
    cat = [c for c in cat if c.get('group') != 'weapon']
    for name, weapon, fid, blade, front, t0, t1, desc in CLIPS:
        convert(os.path.join(DATA, fid + '.bvh'), name, t0=t0, t1=t1, front=front, blade=blade, src=f'CMU {fid} (swordplay)', lic=LIC)
        cat.append(annotate(name, weapon, desc, fid, t0, t1))
    json.dump(cat, open(cat_fn, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    build()
