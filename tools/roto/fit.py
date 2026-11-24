# Rotoscope bằng "analysis by synthesis": fit bộ xương stickman (đúng tỉ lệ engine) vào mask màu từng frame.
# Tham số p (toạ độ ảnh, y xuống, góc tuyệt đối tính từ trục +x):
#  0 px 1 py (hông)  2 s (tỉ lệ px/đơn vị engine)  3 aT (thân lệch khỏi phương thẳng đứng, + = nghiêng phải)
#  4 aH (đầu lệch so với thân)  5 uF 6 lF (tay trước: cánh tay, cẳng tay)  7 uB 8 lB (tay sau)
#  9 tF 10 sF (chân trước: đùi, ống chân)  11 tB 12 sB (chân sau)
import cv2, numpy as np, json, sys, math
sys.path.insert(0, '.')
from skel import masks, largest, thin

L = dict(torso=150, sh=140, neck=4, headR=50, upper=92, fore=88, thigh=128, shin=128)
NP = 13
SEGS = [('pel', 'neck'), ('sh', 'eF'), ('eF', 'hF'), ('sh', 'eB'), ('eB', 'hB'), ('pel', 'kF'), ('kF', 'fF'), ('pel', 'kB'), ('kB', 'fB')]
TS = np.linspace(0, 1, 7)
RING = np.array([[math.cos(a), math.sin(a)] for a in np.linspace(0, 2 * math.pi, 8, endpoint=False)])

def joints(p):
    px, py, s, aT, aH = p[:5]
    up = np.array([math.sin(aT), -math.cos(aT)])
    pel = np.array([px, py]); neck = pel + up * L['torso'] * s; sh = pel + up * L['sh'] * s
    hd = np.array([math.sin(aT + aH), -math.cos(aT + aH)])
    head = neck + hd * (L['neck'] + L['headR']) * s
    d = lambda a: np.array([math.cos(a), math.sin(a)])
    eF = sh + d(p[5]) * L['upper'] * s; hF = eF + d(p[6]) * L['fore'] * s
    eB = sh + d(p[7]) * L['upper'] * s; hB = eB + d(p[8]) * L['fore'] * s
    kF = pel + d(p[9]) * L['thigh'] * s; fF = kF + d(p[10]) * L['shin'] * s
    kB = pel + d(p[11]) * L['thigh'] * s; fB = kB + d(p[12]) * L['shin'] * s
    return dict(pel=pel, neck=neck, sh=sh, head=head, eF=eF, hF=hF, eB=eB, hB=hB, kF=kF, fF=fF, kB=kB, fB=fB, r=L['headR'] * s)

class Frame:
    def __init__(self, mask, hilt=None, head=None, feet=None):
        self.headObs = head    # (x, y, r) đầu phát hiện được (khối tròn dày nhất)
        self.feetObs = feet    # [(x, y), ...] giày phát hiện được (neo bàn chân)
        # chỉ xử lý vùng quanh nhân vật (nhanh hơn rất nhiều so với cả khung)
        ys, xs = np.nonzero(mask); M = 80
        self.ox, self.oy = max(xs.min() - M, 0), max(ys.min() - M, 0)
        x1, y1 = min(xs.max() + M, mask.shape[1]), min(ys.max() + M, mask.shape[0])
        crop = mask[self.oy:y1, self.ox:x1]
        self.H, self.W = crop.shape
        self.dout = cv2.distanceTransform((1 - crop).astype(np.uint8), cv2.DIST_L2, 5)
        # trục giữa xấp xỉ = cực đại cục bộ của distance transform bên trong mask (nhanh hơn thinning)
        din = cv2.distanceTransform(crop.astype(np.uint8), cv2.DIST_L2, 3)
        med = (din >= cv2.dilate(din, np.ones((3, 3), np.uint8))) & (din >= 1.5)
        ys, xs = np.nonzero(med)
        Q = np.stack([xs + self.ox, ys + self.oy], 1).astype(float)
        if len(Q) > 220: Q = Q[np.linspace(0, len(Q) - 1, 220).astype(int)]
        self.Q = Q
        self.hilt = hilt

    def cost(self, p, prev=None, wt=0.0):
        J = joints(p)
        A = np.array([J[a] for a, _ in SEGS]); B = np.array([J[b] for _, b in SEGS])
        pts = (A[:, None, :] + (B - A)[:, None, :] * TS[None, :, None]).reshape(-1, 2)
        hp = J['head'] + RING * J['r'] * 0.75
        allp = np.vstack([pts, hp, J['head'][None]])
        lx, ly = allp[:, 0] - self.ox, allp[:, 1] - self.oy
        xi = np.clip(np.round(lx).astype(int), 0, self.W - 1); yi = np.clip(np.round(ly).astype(int), 0, self.H - 1)
        inside = (lx >= 0) & (lx < self.W) & (ly >= 0) & (ly < self.H)
        c_in = np.where(inside, np.minimum(self.dout[yi, xi], 25), 25).mean()
        # độ phủ: điểm skeleton của mask -> đoạn gần nhất của model
        Q = self.Q
        AB = B - A; ab2 = (AB ** 2).sum(1) + 1e-9
        t = np.clip(((Q[:, None, :] - A[None]) * AB[None]).sum(2) / ab2[None], 0, 1)
        proj = A[None] + t[..., None] * AB[None]
        dseg = np.sqrt(((Q[:, None, :] - proj) ** 2).sum(2)).min(1)
        dhead = np.maximum(np.sqrt(((Q - J['head']) ** 2).sum(1)) - J['r'] * 0.9, 0)
        c_cov = np.minimum(np.minimum(dseg, dhead), 30).mean()
        c = c_in + c_cov
        if self.headObs is not None:
            hx, hy, hr = self.headObs
            c += 0.12 * min(math.hypot(J['head'][0] - hx, J['head'][1] - hy), 40)
            se = hr / L['headR']
            c += 30 * ((p[2] - se) / se) ** 2
        if self.hilt is not None:                      # tay cầm vũ khí phải ở gần chuôi kiếm
            c += 0.35 * min(np.linalg.norm(J['hF'] - self.hilt), 60)
        if self.feetObs:                               # bàn chân phải nằm ở giày
            fF, fB = J['fF'], J['fB']; ob = self.feetObs
            dd = lambda a, b: min(float(np.linalg.norm(a - np.array(b))), 50)
            if len(ob) >= 2: c += 0.12 * min(dd(fF, ob[0]) + dd(fB, ob[1]), dd(fF, ob[1]) + dd(fB, ob[0]))
            else: c += 0.12 * min(dd(fF, ob[0]), dd(fB, ob[0]))
        if prev is not None and wt > 0:                # mượt theo thời gian
            dp = p - prev; dp[0:2] /= 5; dp[2] /= 0.05
            c += wt * float((dp ** 2).sum())
        return c

STEPS0 = np.array([4, 4, 0.04, 0.2, 0.3] + [0.35] * 8)

def local_opt(fr, p, prev, wt, iters=6):
    best = fr.cost(p, prev, wt); step = STEPS0.copy()
    for _ in range(iters):
        improved = True
        while improved:
            improved = False
            for i in range(NP):
                for sgn in (1, -1):
                    q = p.copy(); q[i] += sgn * step[i]
                    if i == 2 and not (0.15 < q[2] < 2.0): continue
                    c = fr.cost(q, prev, wt)
                    if c < best - 1e-4: best, p, improved = c, q, True
        step *= 0.5
    return p, best

def mirror_limb(p, iu, il, root):
    """lật khuỷu/gối sang phía bên kia đường nối gốc-đầu mút (giữ nguyên vị trí bàn tay/chân)."""
    J = joints(p); s = p[2]
    a = root; lu = L['upper'] if iu in (5, 7) else L['thigh']; ll = L['fore'] if iu in (5, 7) else L['shin']
    m = a + np.array([math.cos(p[iu]), math.sin(p[iu])]) * lu * s
    e = m + np.array([math.cos(p[il]), math.sin(p[il])]) * ll * s
    d = e - a; n = np.linalg.norm(d) + 1e-9; u = d / n
    v = m - a; m2 = a + 2 * u * (v @ u) - v
    q = p.copy(); q[iu] = math.atan2(*(m2 - a)[::-1]); q[il] = math.atan2(*(e - m2)[::-1])
    return q

def proposals(p):
    J = joints(p); out = [p]
    out.append(mirror_limb(p, 5, 6, J['sh'])); out.append(mirror_limb(p, 7, 8, J['sh']))
    out.append(mirror_limb(p, 9, 10, J['pel'])); out.append(mirror_limb(p, 11, 12, J['pel']))
    q = p.copy(); q[[9, 10, 11, 12]] = p[[11, 12, 9, 10]]; out.append(q)        # đổi 2 chân
    return out

def init_params(mask, facing, head=None):
    ys, xs = np.nonzero(mask)
    f = facing
    if head is not None:
        hx, hy, hr = head; s = hr / L['headR']
        cx, cy = xs.mean(), ys.mean()
        aT = math.atan2(cx - hx, -(cy - hy)) + math.pi       # thân hướng từ đầu về trọng tâm
        aT = (aT + math.pi) % (2 * math.pi) - math.pi
        up = np.array([math.sin(aT), -math.cos(aT)])
        pel = np.array([hx, hy]) - up * (L['torso'] + L['neck'] + L['headR']) * s
        px, py = pel
    else:
        h = ys.max() - ys.min(); s = max(0.2, h / 470.0)
        px = float(np.median(xs)); py = float(ys.max() - 230 * s); aT = 0.08 * f
    base = np.array([px, py, s, aT, 0, 0, 0, 0, 0, 0, 0, 0, 0], float)
    cands = []
    rng = np.random.default_rng(1)
    for k in range(16):
        q = base.copy()
        q[5:9] = rng.uniform(-math.pi, math.pi, 4)
        spread = rng.uniform(0.15, 0.5)
        q[9] = math.pi / 2 - spread * f; q[10] = math.pi / 2 - spread * f * 0.6
        q[11] = math.pi / 2 + spread * f; q[12] = math.pi / 2 + spread * f * 0.6
        if head is None: q[0] += rng.uniform(-20, 20) * s * 2; q[1] += rng.uniform(-30, 30) * s * 2
        else: q[3] += rng.uniform(-0.3, 0.3)
        cands.append(q)
    return cands
