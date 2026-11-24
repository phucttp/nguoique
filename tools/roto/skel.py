# Rotoscope: tách nhân vật theo màu -> khung xương (đầu, cổ, vai, hông, khuỷu, tay, gối, chân, vũ khí)
import cv2, numpy as np
from collections import deque

def masks(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
    H, S, V = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    k = np.ones((3, 3), np.uint8)
    blue = ((H >= 98) & (H <= 112) & (S >= 110) & (V >= 170)).astype(np.uint8)
    boots = ((H >= 100) & (H <= 120) & (S >= 120) & (V >= 50) & (V < 170)).astype(np.uint8)
    orng = ((H >= 5) & (H <= 18) & (S >= 190) & (V >= 170)).astype(np.uint8)
    blade = ((H >= 80) & (H <= 105) & (S < 120) & (V >= 215)).astype(np.uint8)   # lưỡi kiếm sáng xanh nhạt/trắng
    blue = cv2.morphologyEx(blue, cv2.MORPH_OPEN, k); orng = cv2.morphologyEx(orng, cv2.MORPH_OPEN, k)
    boots = cv2.morphologyEx(boots, cv2.MORPH_OPEN, k)
    return blue, boots, orng, blade

def largest(m, min_area=800):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m, 8)
    if n <= 1: return None
    i = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    if st[i, cv2.CC_STAT_AREA] < min_area: return None
    return (lab == i).astype(np.uint8)

def thin(img):
    """Zhang-Suen thinning (numpy)."""
    img = img.copy().astype(np.uint8)
    changed = True
    while changed:
        changed = False
        for step in (0, 1):
            P = np.pad(img, 1)
            p2, p3, p4 = P[:-2, 1:-1], P[:-2, 2:], P[1:-1, 2:]
            p5, p6, p7 = P[2:, 2:], P[2:, 1:-1], P[2:, :-2]
            p8, p9 = P[1:-1, :-2], P[:-2, :-2]
            nb = [p2, p3, p4, p5, p6, p7, p8, p9]
            B = sum(x.astype(int) for x in nb)
            seq = nb + [p2]
            A = sum(((seq[i] == 0) & (seq[i + 1] == 1)).astype(int) for i in range(8))
            if step == 0: c = (p2 * p4 * p6 == 0) & (p4 * p6 * p8 == 0)
            else:         c = (p2 * p4 * p8 == 0) & (p2 * p6 * p8 == 0)
            rm = (img == 1) & (B >= 2) & (B <= 6) & (A == 1) & c
            if rm.any(): img[rm] = 0; changed = True
    return img

NB = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]
def neighbors(sk, y, x):
    h, w = sk.shape
    return [(y + dy, x + dx) for dy, dx in NB if 0 <= y + dy < h and 0 <= x + dx < w and sk[y + dy, x + dx]]

def prune(sk, n=10):
    """cắt các nhánh cụt ngắn (nhiễu của thinning)."""
    sk = sk.copy()
    for _ in range(3):
        ys, xs = np.nonzero(sk)
        ends = [(y, x) for y, x in zip(ys, xs) if len(neighbors(sk, y, x)) == 1]
        for e in ends:
            path = [e]; cur = e; prev = None
            while True:
                nb = [p for p in neighbors(sk, *cur) if p != prev and p not in path]
                if len(nb) != 1 or len(path) > n: break
                if len(neighbors(sk, *nb[0])) >= 3: break
                prev = cur; cur = nb[0]; path.append(cur)
            if len(path) <= n and len(neighbors(sk, *cur)) >= 2:
                for p in path[:-1]: sk[p] = 0
    return sk

def bfs(sk, src):
    dist = {src: 0}; par = {src: None}; q = deque([src])
    while q:
        c = q.popleft()
        for nb in neighbors(sk, *c):
            if nb not in dist: dist[nb] = dist[c] + 1; par[nb] = c; q.append(nb)
    return dist, par

def path_to(par, p):
    out = []
    while p is not None: out.append(p); p = par[p]
    return out[::-1]

def bend_point(path):
    """khớp giữa = điểm xa đường thẳng nối 2 đầu nhất (nếu cong ít thì lấy giữa)."""
    if len(path) < 5: return path[len(path) // 2]
    a, b = np.array(path[0], float), np.array(path[-1], float)
    d = b - a; L = np.linalg.norm(d) + 1e-6
    best, bd = len(path) // 2, 0
    for i, p in enumerate(path):
        v = np.array(p, float) - a
        dev = abs(d[0] * v[1] - d[1] * v[0]) / L
        if dev > bd: bd, best = dev, i
    return path[best] if bd > 3 else path[len(path) // 2]

def analyze(body, extra=None):
    """body: mask nhân vật (0/1). Trả về dict khớp (toạ độ x,y ảnh) hoặc None."""
    m = body.copy()
    if extra is not None: m = np.maximum(m, extra)
    ys, xs = np.nonzero(m)
    if len(ys) < 500: return None
    y0, y1, x0, x1 = max(ys.min() - 2, 0), ys.max() + 3, max(xs.min() - 2, 0), xs.max() + 3
    crop = m[y0:y1, x0:x1]
    dt = cv2.distanceTransform(body[y0:y1, x0:x1], cv2.DIST_L2, 5)
    hy, hx = np.unravel_index(np.argmax(dt), dt.shape); hr = float(dt[hy, hx])
    if hr < 8: return None
    nohead = crop.copy()
    cv2.circle(nohead, (int(hx), int(hy)), int(hr * 1.12), 0, -1)
    sk = prune(thin(nohead))
    # điểm cổ = điểm skeleton gần tâm đầu nhất
    sy, sx = np.nonzero(sk)
    if len(sy) < 20: return None
    d2 = (sy - hy) ** 2 + (sx - hx) ** 2
    neck = (int(sy[np.argmin(d2)]), int(sx[np.argmin(d2)]))
    dist, par = bfs(sk, neck)
    ends = [p for p in dist if len(neighbors(sk, *p)) == 1 and dist[p] > hr * 0.8]
    if len(ends) < 2: return None
    # chân = 2 đầu mút thấp nhất (y lớn) trong số các đầu mút xa; tay = còn lại
    ends.sort(key=lambda p: -p[0])
    feet = ends[:2]; hands = sorted(ends[2:], key=lambda p: -dist[p])[:2]
    pf = [path_to(par, f) for f in feet]
    # hông = điểm chung cuối cùng của 2 đường cổ->chân
    common = 0
    for a, b in zip(pf[0], pf[1]):
        if a == b: common += 1
        else: break
    pelvis = pf[0][max(common - 1, 0)]
    torso = pf[0][:common]
    J = {'head': (hx, hy), 'headR': hr, 'neck': (neck[1], neck[0]), 'pelvis': (pelvis[1], pelvis[0])}
    for i, f in enumerate(feet):
        leg = pf[i][common - 1:] if common > 0 else pf[i]
        kn = bend_point(leg)
        J[f'foot{i}'] = (f[1], f[0]); J[f'knee{i}'] = (kn[1], kn[0])
    tset = set(torso)
    for i, h in enumerate(hands):
        ph = path_to(par, h)
        k = 0
        while k < len(ph) and ph[k] in tset: k += 1       # vai = chỗ nhánh tay tách khỏi thân
        sh = ph[max(k - 1, 0)]
        arm = ph[max(k - 1, 0):]
        el = bend_point(arm)
        J[f'hand{i}'] = (h[1], h[0]); J[f'elbow{i}'] = (el[1], el[0]); J[f'shoulder{i}'] = (sh[1], sh[0])
    # về toạ độ ảnh gốc
    out = {}
    for k, v in J.items():
        out[k] = v if k == 'headR' else (float(v[0] + x0), float(v[1] + y0))
    out['_sk'] = (sk, x0, y0)
    return out

def draw(vis, J, col):
    if J is None: return
    P = lambda k: tuple(int(round(c)) for c in J[k])
    cv2.circle(vis, P('head'), int(J['headR']), col, 2)
    seq = [('neck', 'pelvis')]
    for i in (0, 1):
        if f'foot{i}' in J: seq += [('pelvis', f'knee{i}'), (f'knee{i}', f'foot{i}')]
        if f'hand{i}' in J: seq += [(f'shoulder{i}', f'elbow{i}'), (f'elbow{i}', f'hand{i}')]
    for a, b in seq: cv2.line(vis, P(a), P(b), col, 3)
    for k in J:
        if k[0] != '_' and k != 'headR': cv2.circle(vis, P(k), 5, (255, 255, 255), -1)
