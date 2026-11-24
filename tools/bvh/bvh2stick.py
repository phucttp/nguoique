# BVH importer → Stickman Shorts Engine (không sửa engine: xuất track cùng định dạng mocap.js)
#
#   python -I bvh2stick.py <file.bvh> <tên_track> [--fps 30] [--from 0] [--to 999] [--mirror] [--yaw auto|độ]
#                          [--front left|right] [--src "CMU 02_01"] [--license "..."]  → ghi js/mocap_bvh/<tên>.json
#   python -I bvh2stick.py --build     → gộp mọi json thành js/mocap_bvh.js (nạp trước moves.js)
#
# Pipeline: parse HIERARCHY/MOTION → forward kinematics (3D) → resample fps (lọc hộp chống răng cưa)
#   → hướng nhìn ngang (camera vuông góc hướng mặt trung bình) → chiếu 2D → scale theo chiều dài chân engine
#   → mặt sàn + trạng thái chạm đất → đổi sang tư thế engine (pelvisH, lean, đích tay/chân, góc đầu, root X/yOff, hướng gập).
import sys, os, json, math, re, argparse, glob
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
OUT_DIR = os.path.join(HERE, '..', '..', 'js', 'mocap_bvh')
LEG = 256.0                      # đùi + ống chân engine (stickman.js DIM.thigh + DIM.shin)
FIELDS = ['pelvisH', 'lean', 'headA', 'hFx', 'hFy', 'hBx', 'hBy', 'fFx', 'fFy', 'fBx', 'fBy', 'wAng', 'X', 'yOff']

# ---------------- 1. Parser ----------------
class Joint:
    def __init__(self, name, parent):
        self.name, self.parent, self.offset, self.channels, self.children, self.end = name, parent, np.zeros(3), [], [], None

def parse_bvh(path):
    tok = open(path, encoding='utf8', errors='ignore').read().split()
    i = 0; joints = []; stack = []; cur = None
    assert tok[i] == 'HIERARCHY'; i += 1
    while tok[i] != 'MOTION':
        t = tok[i]
        if t in ('ROOT', 'JOINT'):
            j = Joint(tok[i + 1], stack[-1] if stack else None); joints.append(j)
            if j.parent: j.parent.children.append(j)
            cur = j; i += 2
        elif t == 'End':
            cur = ('END', stack[-1]); i += 2
        elif t == '{':
            stack.append(cur); i += 1
        elif t == '}':
            stack.pop(); i += 1
        elif t == 'OFFSET':
            v = np.array([float(x) for x in tok[i + 1:i + 4]])
            if isinstance(cur, tuple): cur[1].end = v
            else: cur.offset = v
            i += 4
        elif t == 'CHANNELS':
            n = int(tok[i + 1]); cur.channels = tok[i + 2:i + 2 + n]; i += 2 + n
        else: i += 1
    i += 1
    assert tok[i] == 'Frames:'; nf = int(tok[i + 1]); i += 2
    assert tok[i] == 'Frame' and tok[i + 1] == 'Time:'; ft = float(tok[i + 2]); i += 3
    nch = sum(len(j.channels) for j in joints)
    data = np.array(tok[i:i + nf * nch], float).reshape(nf, nch)
    return joints, data, ft

def rotmat(axis, deg):
    a = math.radians(deg); c, s = math.cos(a), math.sin(a)
    if axis == 'X': return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
    if axis == 'Y': return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])

def forward_kinematics(joints, data):
    """trả về dict tên → (nf,3) vị trí thế giới; thêm '<tên>_end' cho End Site"""
    nf = data.shape[0]; pos = {j.name: np.zeros((nf, 3)) for j in joints}
    ends = {}
    for f in range(nf):
        c = 0; R = {}; P = {}
        for j in joints:
            vals = data[f, c:c + len(j.channels)]; c += len(j.channels)
            t = j.offset.copy(); rot = np.eye(3)
            for ch, v in zip(j.channels, vals):
                if ch.endswith('position'): t['XYZ'.index(ch[0])] += v
                else: rot = rot @ rotmat(ch[0], v)
            if j.parent is None: R[j.name] = rot; P[j.name] = t
            else:
                R[j.name] = R[j.parent.name] @ rot; P[j.name] = P[j.parent.name] + R[j.parent.name] @ t
            pos[j.name][f] = P[j.name]
            if j.end is not None:
                ends.setdefault(j.name + '_end', np.zeros((nf, 3)))[f] = P[j.name] + R[j.name] @ j.end
    pos.update(ends)
    return pos

# ---------------- 2. Retarget ----------------
MAP = {  # khớp engine → khớp BVH (CMU / chuẩn Biovision tương tự)
    'hipL': ['LeftUpLeg', 'LeftHip', 'LThigh'], 'hipR': ['RightUpLeg', 'RightHip', 'RThigh'],
    'kneeL': ['LeftLeg', 'LeftKnee', 'LShin'], 'kneeR': ['RightLeg', 'RightKnee', 'RShin'],
    'footL': ['LeftFoot', 'LeftAnkle', 'LFoot'], 'footR': ['RightFoot', 'RightAnkle', 'RFoot'],
    'neck': ['Neck', 'Neck1'], 'head': ['Head_end', 'Head'],
    'shL': ['LeftArm', 'LeftUpArm', 'LShoulder'], 'shR': ['RightArm', 'RightUpArm', 'RShoulder'],
    'elL': ['LeftForeArm', 'LeftElbow', 'LForeArm'], 'elR': ['RightForeArm', 'RightElbow', 'RForeArm'],
    'haL': ['LeftHand', 'LeftWrist', 'LHand'], 'haR': ['RightHand', 'RightWrist', 'RHand'],
}
def pick(pos, names):
    for n in names:
        if n in pos: return pos[n]
    raise KeyError(f'không tìm thấy khớp {names}')

def resample(pos, ft, fps, f0, f1):
    nf = next(iter(pos.values())).shape[0]
    t_src = np.arange(nf) * ft
    a, b = max(0, int(f0 / ft)), min(nf, int(f1 / ft) + 1)
    t_out = np.arange(t_src[a], t_src[b - 1] + 1e-9, 1.0 / fps)
    k = max(1, int(round(1.0 / fps / ft)))            # lọc hộp k mẫu trước khi lấy mẫu (chống rung/răng cưa)
    out = {}
    for n, p in pos.items():
        if k > 1:
            pad = np.pad(p, ((k // 2, k - 1 - k // 2), (0, 0)), mode='edge')
            ker = np.ones(k) / k
            p = np.stack([np.convolve(pad[:, d], ker, mode='valid') for d in range(3)], 1)
        out[n] = np.stack([np.interp(t_out, t_src, p[:, d]) for d in range(3)], 1)
    return out, len(t_out)

def bend(a, m, e):
    cr = (m[0] - a[0]) * (e[1] - a[1]) - (m[1] - a[1]) * (e[0] - a[0])
    return -1 if cr > 0 else 1

def convert(path, name, fps=30, t0=0, t1=1e9, mirror=False, yaw='auto', front='left', src='', lic='', blade=None):
    joints, data, ft = parse_bvh(path)
    pos = forward_kinematics(joints, data)
    pos, n = resample(pos, ft, fps, t0, t1)
    J = {k: pick(pos, v) for k, v in MAP.items()}
    up = np.array([0, 1, 0])                           # BVH: Y hướng lên
    pel = (J['hipL'] + J['hipR']) / 2
    # hướng mặt trung bình: vuông góc trục hông (trái→phải) trên mặt phẳng ngang
    if yaw == 'auto':
        side = (J['hipR'] - J['hipL']).mean(0); side[1] = 0
        fwd = np.cross(up, side); fwd /= np.linalg.norm(fwd) + 1e-9
        # dấu hướng mặt: mũi chân luôn chỉ về phía trước (đúng cả khi lộn ngược ra sau)
        toes = [(n, f) for n, f in (('LeftToeBase', 'LeftFoot'), ('RightToeBase', 'RightFoot')) if n in pos and f in pos]
        if toes:
            v = sum((pos[n] - pos[f]).mean(0) for n, f in toes); v[1] = 0
            if v @ fwd < 0: fwd = -fwd
        else:
            travel = pel[-1] - pel[0]; travel[1] = 0
            if np.linalg.norm(travel) > 20 and travel @ fwd < 0: fwd = -fwd
    else:
        a = math.radians(float(yaw)); fwd = np.array([math.sin(a), 0, math.cos(a)])
    if mirror: fwd = -fwd
    proj = lambda P: np.stack([P @ fwd, -(P @ up)], -1)  # 2D: x = hướng mặt (+ tới trước), y xuống
    P2 = {k: proj(v) for k, v in J.items()}; pel2 = proj(pel)
    # VŨ KHÍ (--blade two|L|R): hướng lưỡi 3D = trục khuỷu → tay (2 tay: trung điểm 2 khuỷu → trung điểm 2 tay).
    # Chiếu 2D: thành phần NGANG HÔNG (quét ngang trước ngực) tính như "ra sau" → nhát chém ngang đọc thành cung sau → trước → sau.
    bang = None
    if blade:
        if blade == 'two': dv = (J['haL'] + J['haR'] - J['elL'] - J['elR']) / 2
        else: dv = J['ha' + blade] - J['el' + blade]
        dv = dv / (np.linalg.norm(dv, axis=1, keepdims=True) + 1e-9)
        lat = np.cross(up, fwd)
        bang = np.arctan2(-(dv @ up), dv @ fwd - 0.6 * np.abs(dv @ lat))
    # scale: chiều dài chân 3D trung bình → 256 đơn vị engine
    leg3 = np.mean([np.linalg.norm(J['hipL'] - J['kneeL'], axis=1).mean() + np.linalg.norm(J['kneeL'] - J['footL'], axis=1).mean(),
                    np.linalg.norm(J['hipR'] - J['kneeR'], axis=1).mean() + np.linalg.norm(J['kneeR'] - J['footR'], axis=1).mean()])
    s = LEG / leg3
    # tay: co giãn riêng để tay thẳng của người thật = tay thẳng của engine (upper+fore = 180)
    arm3 = np.mean([np.linalg.norm(J['sh' + k] - J['el' + k], axis=1).mean() + np.linalg.norm(J['el' + k] - J['ha' + k], axis=1).mean() for k in 'LR'])
    armK = 180.0 / (arm3 * s)
    for k in P2: P2[k] = P2[k] * s
    pel2 = pel2 * s
    # chân trước/sau theo phía camera (cố định cả clip để không nhảy nét vẽ)
    Fk, Bk = ('L', 'R') if front == 'left' else ('R', 'L')
    footY = np.maximum(P2['foot' + Fk][:, 1], P2['foot' + Bk][:, 1])      # chân thấp nhất (y xuống → max)
    floor = float(np.percentile(footY, 92))           # mặt sàn = độ cao cổ chân lúc chạm đất
    rows, bends, contact = [], [], []
    for i in range(n):
        g = lambda k: P2[k][i]
        pv = pel2[i]; low = footY[i]
        gap = floor - low                              # >0: cả 2 chân đều nhấc khỏi sàn
        yOff = -(gap - 12) if gap > 12 else 0.0
        rootY = floor + yOff
        sh = (g('sh' + Fk) + g('sh' + Bk)) / 2; nk = g('neck'); hd = g('head')
        lean = math.atan2(nk[0] - pv[0], -(nk[1] - pv[1]))
        headA = math.atan2(hd[0] - nk[0], -(hd[1] - nk[1]))
        hF, hB, eF = g('ha' + Fk), g('ha' + Bk), g('el' + Fk)
        fF, fB = g('foot' + Fk), g('foot' + Bk)
        # "duỗi lại": chi bị chiếu ngắn (đá vòng cầu, đấm về phía camera) → kéo vector 2D về độ dài 3D thật
        def unfold(root2, end2, root3, end3, k=1.0):
            v = end2 - root2; l2 = float(np.linalg.norm(v)); l3 = float(np.linalg.norm(end3 - root3)) * s * k
            if l2 < 1e-3: return end2
            return root2 + v * min(l3 / l2, 1.7) if l2 > 0.25 * l3 else end2      # quá ngắn → hướng không tin cậy, giữ nguyên
        p3 = pel[i]; s3 = (J['sh' + Fk][i] + J['sh' + Bk][i]) / 2
        fF = unfold(pv, fF, p3, J['foot' + Fk][i]); fB = unfold(pv, fB, p3, J['foot' + Bk][i])
        hF = unfold(sh, hF, s3, J['ha' + Fk][i]); hB = unfold(sh, hB, s3, J['ha' + Bk][i])
        rows.append([rootY - pv[1], lean, headA, (hF[0] - sh[0]) * armK, (hF[1] - sh[1]) * armK, (hB[0] - sh[0]) * armK, (hB[1] - sh[1]) * armK,
                     fF[0] - pv[0], fF[1] - rootY, fB[0] - pv[0], fB[1] - rootY,
                     math.atan2(hF[1] - eF[1], hF[0] - eF[0]) if bang is None else float(bang[i]), pv[0], yOff])
        bb = [bend(sh, eF, hF), bend(sh, g('el' + Bk), hB), bend(pv, g('knee' + Fk), fF), bend(pv, g('knee' + Bk), fB)]
        bends.append(sum((1 if v > 0 else 0) << k for k, v in enumerate(bb)))
    # ---- giữ contact: chân chạm đất = cổ chân thấp + gần đứng yên → ghim vị trí thế giới (foot lock) ----
    def lock(col_x, col_y, key, bit):
        wx = np.array([rows[i][12] + rows[i][col_x] for i in range(n)])
        hy = np.array([floor - P2[key][i][1] for i in range(n)])
        sp = np.r_[0, np.abs(np.diff(wx))] * fps                       # tốc độ ngang (đơn vị/giây)
        on = (hy < 22) & (sp < 140)
        on = np.convolve(on.astype(int), [1, 1, 1], 'same') >= 2           # bỏ nhiễu 1 frame
        i = 0
        while i < n:
            if not on[i]: i += 1; continue
            j = i
            while j < n and on[j]: j += 1
            if j - i >= 3:
                tgt = float(np.median(wx[i:j]))
                for k in range(max(0, i - 3), min(n, j + 3)):           # chuyển mềm 3 frame mỗi đầu
                    wgt = 1.0 if i <= k < j else (1 - (i - k) / 4 if k < i else 1 - (k - j + 1) / 4)
                    rows[k][col_x] = rows[k][col_x] * (1 - wgt) + (tgt - rows[k][12]) * wgt
                    if i <= k < j: rows[k][col_y] = min(rows[k][col_y], 0.0)
                for k in range(i, j): contact[k] |= bit
            i = j
    contact = [0] * n
    lock(7, 8, 'foot' + Fk, 1); lock(9, 10, 'foot' + Bk, 2)
    # gỡ quấn góc
    for k in (1, 2, 11):
        for i in range(1, n):
            while rows[i][k] - rows[i - 1][k] > math.pi: rows[i][k] -= 2 * math.pi
            while rows[i][k] - rows[i - 1][k] < -math.pi: rows[i][k] += 2 * math.pi
    rows = [[round(v, 2 if k not in (1, 2, 11) else 4) for k, v in enumerate(r)] for r in rows]
    tr = {'f': rows, 'facing': [1] * n, 'bends': bends, 'shot': [0] * n, 'valid': '1' * n, 'contact': contact,
          'fps': fps, 't0': 0, 'meta': {'name': name, 'source': src, 'license': lic, 'file': os.path.basename(path),
          'fps': fps, 'frames': n, 'duration': round(n / fps, 3), 'scale': round(s, 4), 'armScale': round(float(armK), 3), 'mirror': mirror,
          'front': front, 'blade': blade, 'mapping': {k: v[0] for k, v in MAP.items()}}}
    os.makedirs(OUT_DIR, exist_ok=True)
    json.dump(tr, open(os.path.join(OUT_DIR, name + '.json'), 'w', encoding='utf8'), separators=(',', ':'))
    # dữ liệu xem trước khung xương gốc (đã chiếu 2D) để so méo khớp
    prev = {k: np.round(np.c_[P2[k][:, 0] - 0, P2[k][:, 1] - floor], 1).tolist() for k in P2}
    json.dump({'joints': prev, 'pelvis': np.round(np.c_[pel2[:, 0], pel2[:, 1] - floor], 1).tolist(), 'fps': fps},
              open(os.path.join(OUT_DIR, name + '.preview.json'), 'w'), separators=(',', ':'))
    print(f'{name}: {n} frame @{fps}fps ({n / fps:.2f}s) scale={s:.3f} floor={floor:.1f} '
          f'pelvisH {min(r[0] for r in rows):.0f}..{max(r[0] for r in rows):.0f} travel {rows[-1][12] - rows[0][12]:.0f}')

def build():
    files = sorted(f for f in glob.glob(os.path.join(OUT_DIR, '*.json')) if not f.endswith('.preview.json') and not f.endswith('catalog.json'))
    tracks = {os.path.basename(f)[:-5]: json.load(open(f, encoding='utf8')) for f in files}
    out = os.path.join(HERE, '..', '..', 'js', 'mocap_bvh.js')
    with open(out, 'w', encoding='utf8') as w:
        w.write("'use strict';\n/* Stickman Shorts Engine — mocap_bvh.js: chuyển động từ BVH (tự sinh bởi tools/bvh/bvh2stick.py --build, đừng sửa tay).\n")
        w.write("   Mỗi track có fps/t0 riêng + meta (nguồn, giấy phép). Gắn vào MOCAP.tracks để action \"mocap\" dùng chung. */\n")
        w.write('(function () {\n  const T = ' + json.dumps(tracks, separators=(',', ':'), ensure_ascii=False) + ';\n')
        w.write("  if (typeof MOCAP === 'undefined') window.MOCAP = { fps: 30, t0: 0, fields: " + json.dumps(FIELDS) + ", tracks: {} };\n")
        w.write("  Object.assign(MOCAP.tracks, T);\n})();\n")
    print('built', out, list(tracks))

if __name__ == '__main__':
    if '--build' in sys.argv: build(); sys.exit()
    ap = argparse.ArgumentParser()
    ap.add_argument('bvh'); ap.add_argument('name')
    ap.add_argument('--fps', type=float, default=30); ap.add_argument('--from', dest='t0', type=float, default=0)
    ap.add_argument('--to', dest='t1', type=float, default=1e9); ap.add_argument('--mirror', action='store_true')
    ap.add_argument('--yaw', default='auto'); ap.add_argument('--front', default='left')
    ap.add_argument('--src', default=''); ap.add_argument('--license', default='')
    a = ap.parse_args()
    convert(a.bvh, a.name, a.fps, a.t0, a.t1, a.mirror, a.yaw, a.front, a.src, a.license)
