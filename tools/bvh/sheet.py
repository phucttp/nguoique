# ảnh kiểm tra cả thư viện: mỗi clip 1 cặp (BVH gốc | engine) tại khoảnh khắc chính
import sys, os, json, subprocess, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(HERE, '..', '..', 'js', 'mocap_bvh')
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
URL = "file:///c:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/index.html"
cat = json.load(open(os.path.join(D, 'catalog.json'), encoding='utf8'))
BONES = [('hipL', 'kneeL'), ('kneeL', 'footL'), ('hipR', 'kneeR'), ('kneeR', 'footR'), ('neck', 'head'),
         ('shL', 'elL'), ('elL', 'haL'), ('shR', 'elR'), ('elR', 'haR'), ('shL', 'shR'), ('hipL', 'hipR')]
def key_t(c):
    d = c['duration']; g = c['group']
    return {'fall': min(d - 0.1, 1.05)}.get(g, c.get('key', d / 2))
def tile(c):
    nm, t = c['name'], key_t(c)
    pv = json.load(open(os.path.join(D, nm + '.preview.json'))); J = pv['joints']; n = len(pv['pelvis'])
    i = min(n - 1, int(round(t * 30)))
    a = np.full((260, 180, 3), 25, np.uint8); cx = pv['pelvis'][i][0]
    P = lambda k: (int(90 + (J[k][i][0] - cx) * 0.36), int(245 + J[k][i][1] * 0.36))
    for x, y in BONES: cv2.line(a, P(x), P(y), (0, 200, 255) if 'L' in x[-1] + y[-1] else (255, 120, 60), 2)
    cv2.line(a, ((P('hipL')[0] + P('hipR')[0]) // 2, (P('hipL')[1] + P('hipR')[1]) // 2), P('neck'), (255, 255, 255), 2)
    cv2.circle(a, P('head'), 7, (255, 255, 255), 2)
    png = os.path.abspath(f'_s_{nm}.png')
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1500,1000', '--virtual-time-budget=3000',
                    f'--screenshot={png}', f'{URL}#mocap={nm}:0-{c["duration"]}&st={t + 0.3:.3f}'], capture_output=True)
    e = cv2.imread(png); os.remove(png)
    e = cv2.resize(e[16:985, 741:1286][200:963], (180, 260))
    im = np.hstack([a, e]); cv2.putText(im, nm.replace('cmu_', ''), (4, 14), cv2.FONT_HERSHEY_SIMPLEX, 0.42, (0, 255, 255), 1)
    return im
with ThreadPoolExecutor(5) as ex: T = list(ex.map(tile, cat))
cols = 5
while len(T) % cols: T.append(np.zeros_like(T[0]))
rows = [np.hstack(T[i:i + cols]) for i in range(0, len(T), cols)]
out = sys.argv[1]; half = len(rows) // 2
cv2.imwrite(out.replace('.png', '_a.png'), np.vstack(rows[:half])); cv2.imwrite(out.replace('.png', '_b.png'), np.vstack(rows[half:]))
print('ok')
