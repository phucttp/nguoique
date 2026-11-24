# Cắt track mocap thành các đoạn (clip) + phân loại + bảng chuyển tiếp (motion graph). Ghi thêm MOCAP.clips vào mocap.js
import json, math, sys, numpy as np
path = sys.argv[1]
s = open(path, encoding='utf8').read()
start = s.index('const MOCAP = ') + len('const MOCAP = ')
end = s.index(';\n', start)
M = json.loads(s[start:end]); fps = M['fps']; t0 = M['t0']

def local(row, f):
    pelvisH, lean, headA, hFx, hFy, hBx, hBy, fFx, fFy, fBx, fBy, wA, X, yOff = row
    wl = wA if f > 0 else math.pi - wA
    return np.array([pelvisH, lean * f * 100, hFx * f, hFy, hBx * f, hBy, fFx * f, fFy, fBx * f, fBy, math.sin(wl) * 80, math.cos(wl) * 80, yOff])

def tip(row):
    pelvisH, lean, headA, hFx, hFy, hBx, hBy, fFx, fFy, fBx, fBy, wA, X, yOff = row
    shx, shy = X + math.sin(lean) * 140, -pelvisH + yOff - math.cos(lean) * 140
    return np.array([shx + hFx + math.cos(wA) * 185, shy + hFy + math.sin(wA) * 185])

clips = []
for name, tr in M['tracks'].items():
    f, valid, shot, facing = tr['f'], tr['valid'], tr['shot'], tr['facing']
    other = M['tracks']['orange' if name == 'blue' else 'blue']
    n = len(f)
    fv = [facing[i] or 1 for i in range(n)]
    P = [local(f[i], fv[i]) if f[i] else None for i in range(n)]
    E = np.zeros(n); TS = np.zeros(n)
    for i in range(1, n):
        if P[i] is None or P[i - 1] is None or shot[i] != shot[i - 1]: E[i] = 0; continue
        E[i] = np.linalg.norm(P[i] - P[i - 1]) + abs(f[i][12] - f[i - 1][12]) / 4
        if name == 'orange':                         # luân: dùng tốc độ bàn tay (không có lưỡi dài)
            hp = lambda r: np.array([r[12] + math.sin(r[1]) * 140 + r[3], -r[0] + r[13] - math.cos(r[1]) * 140 + r[4]])
            TS[i] = np.linalg.norm(hp(f[i]) - hp(f[i - 1])) * 1.6
        else:
            TS[i] = np.linalg.norm(tip(f[i]) - tip(f[i - 1]))
    Es = np.convolve(E, np.ones(5) / 5, mode='same')
    # điểm cắt: biên shot, đoạn hỏng, cực tiểu năng lượng
    cuts = [0]
    i = 1
    while i < n:
        hard = shot[i] != shot[i - 1] or (valid[i] == '0' and valid[i - 1] == '1') or (valid[i] == '1' and valid[i - 1] == '0')
        L = i - cuts[-1]
        if hard and L >= 1: cuts.append(i)
        elif L >= 12:
            win = range(i, min(i + 1, n))
            # cắt tại cực tiểu cục bộ khi đoạn đã đủ dài, ép cắt khi quá 36 frame
            if (Es[i] <= Es[i - 1] and i + 1 < n and Es[i] <= Es[i + 1]) or L >= 36: cuts.append(i)
        i += 1
    cuts.append(n)
    for a, b in zip(cuts[:-1], cuts[1:]):
        if b - a < 9: continue
        vr = sum(valid[k] == '1' for k in range(a, b)) / (b - a)
        if vr < 0.8: continue
        ts = TS[a:b]; k = int(np.argmax(ts)); peak = float(ts[k])
        dx = (f[b - 1][12] - f[a][12]) * fv[a]
        ymin = min(f[k2][13] for k2 in range(a, b))
        thrA = 160 if name == 'blue' else 130
        prom = peak / (float(np.median(ts)) + 1e-6)
        if peak > thrA and prom > 2.5 and 0.15 < k / (b - a) < 0.9: kind = 'attack'
        elif ymin < -90: kind = 'air'
        elif abs(dx) > 160: kind = 'move'
        elif Es[a:b].mean() < 6: kind = 'idle'
        else: kind = 'motion'
        gap = None
        ki = a + k
        if other['f'][ki] and other['shot'][ki] == shot[ki] and other['valid'][ki] == '1':
            gap = abs(other['f'][ki][12] - f[ki][12])
        clips.append({
            'src': name, 'from': round(t0 + a / fps, 3), 'to': round(t0 + b / fps, 3), 'kind': kind,
            'hit': round(k / fps, 3), 'peak': round(peak, 1), 'dx': round(dx, 1), 'air': round(ymin, 1),
            'gap': round(gap, 1) if gap is not None else None,
            '_s': P[a].round(1).tolist(), '_e': P[b - 1].round(1).tolist(),
        })
# bảng chuyển tiếp: đoạn j nối được sau đoạn i nếu tư thế cuối i gần tư thế đầu j (cùng nhân vật)
for i, c in enumerate(clips):
    e = np.array(c['_e']); nxt = []
    for j, d in enumerate(clips):
        if j == i or d['src'] != c['src']: continue
        dist = float(np.linalg.norm(e - np.array(d['_s'])))
        nxt.append((dist, j))
    nxt.sort(); c['next'] = [j for dist, j in nxt[:6] if dist < 180]
for c in clips: c.pop('_s'); c.pop('_e')
from collections import Counter
print(len(clips), 'clips', Counter((c['src'], c['kind']) for c in clips))
for nm in ('blue', 'orange'):
    pk = sorted(c['peak'] for c in clips if c['src'] == nm); print(nm, 'peaks', pk)
s = s[:end + 2] + '/* MOCAP.clips: đoạn cắt tự động + phân loại (attack | move | air | idle | motion) + next = đoạn nối mượt được (motion graph) */\n'
s += 'MOCAP.clips = ' + json.dumps(clips, separators=(',', ':')) + ';\n'
open(path, 'w', encoding='utf8').write(s)
