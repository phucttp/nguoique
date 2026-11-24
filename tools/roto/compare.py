# so sánh video gốc và engine (mocap) cùng thời điểm
import subprocess, sys, os, cv2, numpy as np
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
URL = "file:///c:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/index.html"
src, a, b, out = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4]
times = [float(x) for x in sys.argv[5].split(',')]
cap = cv2.VideoCapture('C:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/Video/mau1.mp4')
rows = []
for vt in times:
    cap.set(cv2.CAP_PROP_POS_MSEC, vt * 1000); ok, f = cap.read()
    f = cv2.resize(f, (640, 360))
    et = vt - a + 0.3
    png = os.path.abspath(f'_c_{out}_{vt}.png')
    subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', '--window-size=1500,1000', '--virtual-time-budget=3000',
                    f'--screenshot={png}', f'{URL}#mocap={src}:{a}-{b}&t={et:.3f}'], capture_output=True)
    im = cv2.imread(png); os.remove(png)
    im = im[16:985, 741:1286][120:900]; im = cv2.resize(im, (252, 360))
    cv2.putText(f, f'{vt:.2f}', (8, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 255), 2)
    rows.append(np.hstack([f, im]))
cols = 2
while len(rows) % cols: rows.append(np.zeros_like(rows[0]))
cv2.imwrite(out, np.vstack([np.hstack(rows[i:i + cols]) for i in range(0, len(rows), cols)]))
