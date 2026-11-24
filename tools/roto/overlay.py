import cv2, numpy as np, json, sys
sys.path.insert(0, '.')
from fit import joints
tr = json.load(open(sys.argv[1])); out = sys.argv[2]; times = [float(x) for x in sys.argv[3].split(',')]
cap = cv2.VideoCapture(__import__('os').environ.get('ROTO_VIDEO', 'C:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/Video/mau1.mp4'))
def nearest(t): return min(tr['frames'], key=lambda r: abs(r['t'] - t))
tiles = []
for t in times:
    r = nearest(t)
    cap.set(cv2.CAP_PROP_POS_MSEC, r['t'] * 1000 - 1); ok, f = cap.read()
    f = cv2.resize(f, (640, 360)); vis = (f * 0.5).astype(np.uint8)
    for name, col in (('blue', (255, 255, 0)), ('orange', (0, 200, 255))):
        a = r.get(name)
        if not a: continue
        J = joints(np.array(a['p']))
        P = lambda k: tuple(int(v) for v in J[k])
        for x, y, c in [('pel', 'neck', col), ('sh', 'eF', (0, 255, 0)), ('eF', 'hF', (0, 255, 0)), ('sh', 'eB', col), ('eB', 'hB', col),
                        ('pel', 'kF', (255, 0, 255)), ('kF', 'fF', (255, 0, 255)), ('pel', 'kB', col), ('kB', 'fB', col)]:
            cv2.line(vis, P(x), P(y), c, 2)
        cv2.circle(vis, P('head'), int(J['r']), col, 2)
        if 'blade' in a:
            b = a['blade']; cv2.line(vis, (int(b[0]), int(b[1])), (int(b[2]), int(b[3])), (255, 255, 255), 1)
        cv2.putText(vis, f"{a['cost']:.1f}", P('head'), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
    cv2.putText(vis, f"{r['t']:.2f} s{r['shot']}", (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 255, 255), 2)
    tiles.append(vis)
cols = 3
while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(out, np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)]))
