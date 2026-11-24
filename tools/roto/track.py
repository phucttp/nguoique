# Chạy fit qua toàn video (hoặc 1 đoạn), lưu track JSON + ảnh kiểm tra
import cv2, numpy as np, json, sys, math, time
sys.path.insert(0, '.')
from skel import masks, largest
from fit import Frame, local_opt, proposals, init_params, joints, NP

V = 'C:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/Video/mau1.mp4'
t_from = float(sys.argv[1]) if len(sys.argv) > 1 else 0
t_to = float(sys.argv[2]) if len(sys.argv) > 2 else 1e9
out_json = sys.argv[3] if len(sys.argv) > 3 else 'track.json'
ONLY = sys.argv[4].split(',') if len(sys.argv) > 4 else ['blue', 'orange']
cap = cv2.VideoCapture(V); fps = cap.get(cv2.CAP_PROP_FPS)
cap.set(cv2.CAP_PROP_POS_MSEC, t_from * 1000)

def blade_hilt(blade, bodyJ_hint):
    """tìm lưỡi kiếm (vệt sáng dài) -> (chuôi, mũi) theo PCA; chuôi = đầu gần thân."""
    b = largest(blade, 40)
    if b is None: return None
    ys, xs = np.nonzero(b)
    P = np.stack([xs, ys], 1).astype(float); c = P.mean(0)
    u, sv, vt = np.linalg.svd(P - c, full_matrices=False)
    d = vt[0]; proj = (P - c) @ d
    if sv[0] < 3 * (sv[1] + 1e-6): return None            # không đủ dài/mảnh
    e1, e2 = c + d * proj.min(), c + d * proj.max()
    return e1, e2

frames = []; prev = {'blue': None, 'orange': None}; prevgray = None; shot = 0
t0 = time.time(); fi = 0
while True:
    ok, f = cap.read()
    if not ok: break
    t = cap.get(cv2.CAP_PROP_POS_MSEC) / 1000
    if t > t_to: break
    g = cv2.resize(cv2.cvtColor(f, cv2.COLOR_BGR2GRAY), (160, 90)).astype(float)
    if prevgray is not None and np.abs(g - prevgray).mean() > 28:
        shot += 1; prev = {'blue': None, 'orange': None}
    prevgray = g
    f = cv2.resize(f, (640, 360), interpolation=cv2.INTER_AREA)   # xử lý ở nửa độ phân giải
    blue, boots, orng, blade = masks(f)
    bm = largest(np.maximum(blue, boots), 200); om = largest(orng, 200)
    rec = {'t': round(t, 4), 'shot': shot}
    cent = {}
    for name, m in (('blue', bm), ('orange', om)):
        if m is not None: cent[name] = np.nonzero(m)[1].mean()
    def find_head(colmask, m):
        hm = colmask & m
        dt = cv2.distanceTransform(hm.astype(np.uint8), cv2.DIST_L2, 5)
        y, x = np.unravel_index(np.argmax(dt), dt.shape); r = float(dt[y, x])
        return (float(x), float(y), r) if r >= 4 else None
    def find_boots():
        n_, lab, st, cen = cv2.connectedComponentsWithStats(boots, 8)
        idx = sorted(range(1, n_), key=lambda i: -st[i, cv2.CC_STAT_AREA])[:2]
        return [(float(cen[i][0]), float(cen[i][1])) for i in idx if st[i, cv2.CC_STAT_AREA] >= 25]
    for name, m in (('blue', bm), ('orange', om)):
        if name not in ONLY: rec[name] = None; continue
        if m is None or m.sum() < 400:
            rec[name] = None; continue
        other = 'orange' if name == 'blue' else 'blue'
        facing = 1 if (other in cent and cent[other] > cent[name]) else -1
        hilt = None; bl = None
        if name == 'blue':
            bl = blade_hilt(blade, None)
        head = find_head(blue if name == 'blue' else orng, m)
        fr = Frame(m, head=head, feet=find_boots() if name == 'blue' else None)
        if bl is not None:                             # chuôi = đầu lưỡi gần thân người hơn
            e1, e2 = bl
            ref = joints(prev[name])['sh'] if prev[name] is not None else (np.array(head[:2]) if head is not None else np.array([np.nonzero(m)[1].mean(), np.nonzero(m)[0].mean()]))
            hilt = e1 if np.linalg.norm(e1 - ref) < np.linalg.norm(e2 - ref) else e2
            tip = e2 if hilt is e1 else e1
            fr.hilt = hilt
        def global_fit():
            best = None
            for q in init_params(m, facing, head):
                q2, c = local_opt(fr, q, None, 0, iters=4)
                if best is None or c < best[1]: best = (q2, c)
            return best
        if prev[name] is None:
            p, c = global_fit()
        else:
            seed = prev[name].copy()
            if head is not None:                       # dời theo chuyển động của đầu
                Jp = joints(seed); seed[0] += head[0] - Jp['head'][0]; seed[1] += head[1] - Jp['head'][1]
                seed[2] = 0.5 * seed[2] + 0.5 * head[2] / 50
            cands = sorted(((fr.cost(q, prev[name], 0.02), q) for q in proposals(seed) + proposals(prev[name])[:1]), key=lambda x: x[0])[:2]
            res = [local_opt(fr, q, prev[name], 0.02) for _, q in cands]
            p, c = min(res, key=lambda r: r[1])
            if c > 3.2:                                # lạc → dò lại toàn cục
                g = global_fit()
                if g[1] < c: p, c = g
        prev[name] = p
        J = joints(p)
        r = {'p': [round(float(v), 4) for v in p], 'cost': round(float(c), 3), 'facing': facing}
        if name == 'blue' and bl is not None:
            e1, e2 = bl
            h_, tp = (e1, e2) if np.linalg.norm(e1 - J['sh']) < np.linalg.norm(e2 - J['sh']) else (e2, e1)
            r['blade'] = [round(float(v), 1) for v in (*h_, *tp)]
        rec[name] = r
    frames.append(rec); fi += 1
    if fi % 48 == 0: print(f'{t:.1f}s  {time.time() - t0:.0f}s', flush=True)
json.dump({'fps': fps, 'res': [640, 360], 'frames': frames}, open(out_json, 'w'))
print('done', len(frames), 'frames', f'{time.time() - t0:.0f}s')
