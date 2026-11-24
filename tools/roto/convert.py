# track JSON (khung xương fit trong ảnh) -> js/mocap.js (pose engine theo từng frame video)
# Lưu ở "không gian ảnh" (x dương = sang phải màn hình); engine tự lật theo hướng mặt lúc phát.
import json, math, sys, numpy as np
sys.path.insert(0, '.')
from fit import joints

src, dst = sys.argv[1], sys.argv[2]
COST_BAD = float(sys.argv[3]) if len(sys.argv) > 3 else 5.0
tr = json.load(open(src)); fr = tr['frames']; fps = tr['fps']
FIELDS = ['pelvisH', 'lean', 'headA', 'hFx', 'hFy', 'hBx', 'hBy', 'fFx', 'fFy', 'fBx', 'fBy', 'wAng', 'X', 'yOff']

def bend(a, m, e):
    cr = (m[0] - a[0]) * (e[1] - a[1]) - (m[1] - a[1]) * (e[0] - a[0])
    return -1 if cr > 0 else 1        # dấu theo quy ước ik2 (toạ độ ảnh)

out = {}
for name in ('blue', 'orange'):
    n = len(fr)
    shots = [r['shot'] for r in fr]
    # tỉ lệ & mặt sàn theo từng shot
    costs = [r[name]['cost'] for r in fr if r.get(name)]
    thr = max(COST_BAD, 1.6 * float(np.median(costs))) if costs else COST_BAD     # ngưỡng riêng từng nhân vật
    ok = [bool(r.get(name)) and r[name]['cost'] < thr for r in fr]
    print(name, 'threshold', round(thr, 2), 'valid', sum(ok))
    # tỉ lệ & mặt sàn THEO TỪNG FRAME (camera zoom/lia trong cùng shot): trung vị trượt ±0.5s / phân vị trượt ±1.2s
    Sraw = np.full(n, np.nan); Lraw = np.full(n, np.nan)
    for i in range(n):
        if ok[i]:
            p_ = np.array(fr[i][name]['p']); J_ = joints(p_)
            Sraw[i] = p_[2]; Lraw[i] = max(J_['fF'][1], J_['fB'][1])
    Sf = np.full(n, np.nan); Gf = np.full(n, np.nan)
    for i in range(n):
        same = [j for j in range(max(0, i - 12), min(n, i + 13)) if shots[j] == shots[i] and not np.isnan(Sraw[j])]
        if same: Sf[i] = float(np.median(Sraw[same]))
        win = [j for j in range(max(0, i - 29), min(n, i + 30)) if shots[j] == shots[i] and not np.isnan(Lraw[j])]
        if win: Gf[i] = float(np.percentile(Lraw[win], 75))
    rows = [None] * n; facing = [0] * n; bends = [0] * n
    for i, r in enumerate(fr):
        a = r.get(name); sh = shots[i]
        if not ok[i] or np.isnan(Sf[i]) or np.isnan(Gf[i]): continue
        p = np.array(a['p']); J = joints(p); s = Sf[i]; Gy = Gf[i]
        low = max(J['fF'][1], J['fB'][1])
        gap = (Gy - low) / s                          # >0: chân cao hơn mặt sàn
        yOff = -(gap - 25) if gap > 25 else 0.0       # vùng chết 25 đơn vị để khỏi rung
        rootY = Gy + yOff * s
        P = J['pel']
        hand = J['hF']
        if 'blade' in a:
            b = a['blade']; wA = math.atan2(b[3] - b[1], b[2] - b[0])
            d = np.array([math.cos(wA), math.sin(wA)])
            hand = np.array([b[0], b[1]]) - d * 18 * s           # bàn tay ngay dưới chắn kiếm
            if np.linalg.norm(hand - J['sh']) > 1.15 * 180 * s:   # quá tầm tay → chuôi dò sai, giữ tay fit
                hand = J['hF']
        else:
            wA = math.atan2(J['hF'][1] - J['eF'][1], J['hF'][0] - J['eF'][0])
        rows[i] = [
            (rootY - P[1]) / s,                       # pelvisH
            p[3],                                     # lean (ảnh, + = nghiêng sang phải)
            p[3] + p[4],                              # góc đầu tuyệt đối so với phương đứng
            (hand[0] - J['sh'][0]) / s, (hand[1] - J['sh'][1]) / s,
            (J['hB'][0] - J['sh'][0]) / s, (J['hB'][1] - J['sh'][1]) / s,
            (J['fF'][0] - P[0]) / s, (J['fF'][1] - rootY) / s,
            (J['fB'][0] - P[0]) / s, (J['fB'][1] - rootY) / s,
            wA, P[0] / s, yOff,
        ]
        facing[i] = a['facing']
        bb = [bend(J['sh'], J['eF'], hand), bend(J['sh'], J['eB'], J['hB']), bend(J['pel'], J['kF'], J['fF']), bend(J['pel'], J['kB'], J['fB'])]
        bends[i] = sum(((1 if v > 0 else 0) << k) for k, v in enumerate(bb))
    # gỡ quấn góc (lean, headA, wAng) theo thời gian
    for k in (1, 2, 11):
        last = None
        for i in range(n):
            if rows[i] is None: continue
            if last is not None:
                while rows[i][k] - last > math.pi: rows[i][k] -= 2 * math.pi
                while rows[i][k] - last < -math.pi: rows[i][k] += 2 * math.pi
            last = rows[i][k]
    # nội suy frame hỏng (trong cùng shot), làm mượt nhẹ [1 2 1]
    valid = [rows[i] is not None for i in range(n)]
    for i in range(n):
        if rows[i] is not None: continue
        j0 = next((j for j in range(i - 1, -1, -1) if rows[j] is not None and shots[j] == shots[i]), None)
        j1 = next((j for j in range(i + 1, n) if valid[j] and shots[j] == shots[i]), None)
        if j0 is not None and j1 is not None:
            u = (i - j0) / (j1 - j0); rows[i] = [a + (b - a) * u for a, b in zip(rows[j0], rows[j1])]
            facing[i] = facing[j0]; bends[i] = bends[j0] if u < 0.5 else bends[j1]
        elif j0 is not None: rows[i] = list(rows[j0]); facing[i] = facing[j0]; bends[i] = bends[j0]
        elif j1 is not None: rows[i] = list(rows[j1]); facing[i] = facing[j1]; bends[i] = bends[j1]
    # làm mượt thích ứng: chậm -> lọc mạnh (gauss 9 tap) để hết rung; nhanh -> lọc nhẹ (3 tap) để giữ độ sắc cú đánh
    G = np.exp(-0.5 * (np.arange(-4, 5) / 1.8) ** 2); G /= G.sum()
    GROUPS = [[3, 4, 5, 6], [7, 8, 9, 10], [0, 1, 2, 13], [11], [12]]
    sm = [None] * n
    arr = np.array([r if r is not None else [np.nan] * len(FIELDS) for r in rows], float)
    def filt(i, k, ker):
        h = len(ker) // 2; acc = 0.0; ws = 0.0
        for d, w in zip(range(-h, h + 1), ker):
            j = i + d
            if 0 <= j < n and rows[j] is not None and shots[j] == shots[i]: acc += w * arr[j, k]; ws += w
        return acc / ws
    heavy = np.full_like(arr, np.nan); light = np.full_like(arr, np.nan)
    for i in range(n):
        if rows[i] is None: continue
        for k in range(len(FIELDS)):
            heavy[i, k] = filt(i, k, G); light[i, k] = filt(i, k, [1, 2, 1])
    for i in range(n):
        if rows[i] is None: continue
        out_r = [0.0] * len(FIELDS)
        for g in GROUPS:
            sp = 0.0
            if 0 < i < n - 1 and rows[i - 1] is not None and rows[i + 1] is not None and shots[i - 1] == shots[i] == shots[i + 1]:
                sp = float(np.abs(heavy[i + 1, g] - heavy[i - 1, g]).mean() / 2)
            v0, v1 = (0.04, 0.2) if g == [11] else (6, 30)
            w = min(max((sp - v0) / (v1 - v0), 0), 1)
            for k in g: out_r[k] = (1 - w) * heavy[i, k] + w * light[i, k]
        sm[i] = [round(x, 2 if k not in (1, 2, 11) else 4) for k, x in enumerate(out_r)]
    out[name] = {
        'f': sm, 'facing': facing, 'bends': bends, 'shot': shots,
        'valid': ''.join('1' if v else '0' for v in valid),
    }
data = {'fps': fps, 'src': 'Video/mau1.mp4', 't0': fr[0]['t'], 'fields': FIELDS, 'tracks': out}
with open(dst, 'w', encoding='utf8') as f:
    f.write("'use strict';\n/* Stickman Shorts Engine — mocap.js: chuyển động bắt từ video tham chiếu (tự sinh bởi tool roto, đừng sửa tay).\n")
    f.write("   Mỗi frame (24fps): " + ', '.join(FIELDS) + " — toạ độ ảnh, đơn vị engine. */\n")
    f.write('const MOCAP = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('frames', len(fr), {k: sum(v['valid'] == '1' for v in [{'valid': c} for c in out[k]['valid']]) for k in out})
