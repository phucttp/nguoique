# chụp canvas ở nhiều thời điểm cho 1 chiêu/preset, ghép lưới
import subprocess, sys, os, cv2, numpy as np
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
URL = "file:///c:/DuLieuCuaPhuc/ProjectCaNhan/StickmanShortsEngine/index.html"
name, base, times = sys.argv[1], sys.argv[2], [float(x) for x in sys.argv[3].split(',')]
tiles = []
for t in times:
    out = os.path.abspath(f"_s_{name}_{t}.png")
    key = "st" if os.environ.get("SHOT_SCRIPT_TIME") else "t"
    h = f"#{base}&{key}={t}" if base else f"#{key}={t}"
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--window-size=1500,1000",
                    "--virtual-time-budget=2500", f"--screenshot={out}", URL + h], capture_output=True)
    im = cv2.imread(out); im = im[16:985, 741:1286]           # vùng canvas
    im = cv2.resize(im, (300, 533))[120:500]                   # cắt bỏ phần trời/đáy
    cv2.putText(im, f"{t:.2f}", (6, 22), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
    tiles.append(im); os.remove(out)
cols = 6
while len(tiles) % cols: tiles.append(np.zeros_like(tiles[0]))
cv2.imwrite(name, np.vstack([np.hstack(tiles[r:r+cols]) for r in range(0, len(tiles), cols)]))
