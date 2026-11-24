# So khung xương BVH gốc (chiếu 2D) với stickman engine cùng thời điểm → ảnh lưới
#   python -I verify.py <track> <out.png> t1,t2,...   (t = giây trong clip)
import sys, os, json, subprocess, cv2, numpy as np
from concurrent.futures import ThreadPoolExecutor
HERE = os.path.dirname(os.path.abspath(__file__))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
URL = "file:///c:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/index.html"
name, out, times = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(',')]
pv = json.load(open(os.path.join(HERE, '..', '..', 'js', 'mocap_bvh', name + '.preview.json')))
J, fps = pv['joints'], pv['fps']; n = len(pv['pelvis'])
dur = n / fps
BONES = [('hipL', 'kneeL'), ('kneeL', 'footL'), ('hipR', 'kneeR'), ('kneeR', 'footR'), ('neck', 'head'),
         ('shL', 'elL'), ('elL', 'haL'), ('shR', 'elR'), ('elR', 'haR'), ('shL', 'shR'), ('hipL', 'hipR')]
def ref(t):
    i = min(n - 1, int(round(t * fps)))
    im = np.full((420, 300, 3), 25, np.uint8)
    cx = pv['pelvis'][i][0]
    P = lambda k: (int(150 + (J[k][i][0] - cx) * 0.55), int(390 + J[k][i][1] * 0.55))
    cv2.line(im, (0, 390), (300, 390), (80, 80, 80), 1)
    mid = lambda a, b: ((P(a)[0] + P(b)[0]) // 2, (P(a)[1] + P(b)[1]) // 2)
    cv2.line(im, mid('hipL', 'hipR'), P('neck'), (255, 255, 255), 3)
    for a, b in BONES:
        col = (0, 200, 255) if a.endswith('L') or b.endswith('L') else (255, 120, 60)
        cv2.line(im, P(a), P(b), col, 3)
    cv2.circle(im, P('head'), 10, (255, 255, 255), 2)
    cv2.putText(im, f'BVH {t:.2f}', (5, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 1)
    return im
def eng(t):
    png = os.path.abspath(f'_v_{name}_{t:.3f}.png')
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1500,1000', '--virtual-time-budget=3000',
                    f'--screenshot={png}', f'{URL}#mocap={name}:0-{dur:.2f}&st={t + 0.3:.3f}'], capture_output=True)
    im = cv2.imread(png); os.remove(png)
    im = im[16:985, 741:1286][150:913]; im = cv2.resize(im, (300, 420))      # giữ đúng tỉ lệ
    cv2.putText(im, f'ENGINE {t:.2f}', (5, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.55, (0, 255, 255), 1)
    return im
with ThreadPoolExecutor(4) as ex: E = list(ex.map(eng, times))
tiles = [np.vstack([ref(t), e]) for t, e in zip(times, E)]
cv2.imwrite(out, np.hstack(tiles))
print('ok', out)
