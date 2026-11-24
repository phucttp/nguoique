# Gắn dữ liệu "chiêu" cho track BVH: thời điểm va chạm, chi đánh, tầm với, vùng trúng, điểm lặp.
#   python -I annotate.py   (collect.py tự gọi)  → cập nhật meta trong js/mocap_bvh/*.json
import os, json, math, glob, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'js', 'mocap_bvh')
TS = 140.0                                    # vai cách hông dọc thân (engine)

def limbs(r):
    pelvisH, lean, _, hFx, hFy, hBx, hBy, fFx, fFy, fBx, fBy, _, X, yOff = r
    shx, shy = math.sin(lean) * TS, yOff - pelvisH - math.cos(lean) * TS     # vai so với gốc chân (y xuống, sàn = 0)
    return {'handF': (shx + hFx, shy + hFy), 'handB': (shx + hBx, shy + hBy), 'footF': (fFx, yOff + fFy), 'footB': (fBx, yOff + fBy)}

def region(y):
    return 'legs' if y > -160 else 'body' if y > -290 else 'chest' if y > -380 else 'face'

def find_loop(f, fps):
    n = len(f); A = np.array(f)
    pose = np.c_[A[:, 0], A[:, 1] * 100, A[:, 3:11]]                     # bỏ X, yOff
    vel = np.r_[pose[1:2] - pose[0:1], np.diff(pose, axis=0)]
    best = None
    for a in range(int(0.1 * n), n - int(0.5 * fps)):
        for b in range(a + int(0.5 * fps), n):
            c = np.abs(pose[a] - pose[b]).mean() + 0.5 * np.abs(vel[a] - vel[b]).mean()
            if best is None or c < best[0]: best = (c, a, b)
    return [best[1], best[2]], round(float(best[0]), 2)

def main():
    for fn in sorted(glob.glob(os.path.join(D, 'cmu_*.json'))):
        if fn.endswith('.preview.json'): continue
        tr = json.load(open(fn, encoding='utf8')); m = tr['meta']; f = tr['f']; n = len(f); fps = tr['fps']; g = m.get('group')
        lo, hi = int(n * 0.2), max(int(n * 0.8), int(n * 0.2) + 1)
        name = os.path.basename(fn)[:-5]
        kicky = g == 'kick' or (g == 'acro' and 'kick' in name)
        if g in ('punch', 'kick', 'defense', 'block') or kicky:
            keys = ['footF', 'footB'] if kicky else ['handF', 'handB']
            score = lambda i, k: -limbs(f[i])[k][1] + 0.3 * limbs(f[i])[k][0] if kicky else limbs(f[i])[k][0]
            i, k = max(((i, k) for i in range(lo, hi) for k in keys), key=lambda ik: score(*ik))
            x, y = limbs(f[i])[k]
            if x < 0:                                                       # đòn đánh ra SAU lưng → clip đang quay ngược: lật lại
                for r in f:
                    for j in (1, 2, 3, 5, 7, 9, 12): r[j] = -r[j]
                    r[11] = math.pi - r[11]
                tr['bends'] = [b ^ 15 for b in tr['bends']]
                m['mirrored'] = True
                i, k = max(((i, k) for i in range(lo, hi) for k in keys), key=lambda ik: score(*ik))
                x, y = limbs(f[i])[k]
            m.update(hit=round(i / fps, 3), limb=k, reach=round(x, 1), hitY=round(y, 1), region=region(y),
                     rootAtHit=round(f[i][12] - f[0][12], 1))
        air = [i for i in range(n) if f[i][13] < -25]                     # rời đất (yOff < -25)
        if air: m.update(takeoff=round(air[0] / fps, 3), land=round(air[-1] / fps, 3))
        else: m.pop('takeoff', None); m.pop('land', None)
        if g in ('guard', 'locomotion'):
            lp, cost = find_loop(f, fps)
            m.update(loop=lp, loopCost=cost)
        json.dump(tr, open(fn, 'w', encoding='utf8'), separators=(',', ':'))
        extra = {k: m[k] for k in ('hit', 'limb', 'reach', 'region', 'loop', 'loopCost') if k in m}
        print(os.path.basename(fn)[:-5], extra)

if __name__ == '__main__': main()
