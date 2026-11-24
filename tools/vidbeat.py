# Phân tích VIDEO THAM KHẢO cho biên kịch (BIENKICH.md §6)
#   python -I tools/vidbeat.py Video/mau3.mp4 [t0 t1]   → in số đo nhịp + ghi ảnh lưới vào out/vidbeat/<tên>_*.jpg
# Số đo: % frame đứng hình (hitstop), số pha bùng nổ / giây, khoảng cách trung vị giữa 2 pha, số lần chuyển khung (cắt / lia mạnh).
import sys, os, cv2, numpy as np

def sheet(cap, fps, n, out, t0, t1, step, cols=6, W=300):
    T = []; t = t0
    while t < min(t1, n / fps):
        cap.set(1, int(t * fps)); ok, f = cap.read()
        if ok:
            f = cv2.resize(f, (W, int(W * f.shape[0] / f.shape[1]))); cv2.putText(f, f'{t:.2f}', (4, 16), 0, 0.5, (0, 255, 255), 1); T.append(f)
        t += step
    if not T: return
    while len(T) % cols: T.append(np.zeros_like(T[0]))
    cv2.imwrite(out, np.vstack([np.hstack(T[i:i + cols]) for i in range(0, len(T), cols)]))

def stats(cap, fps, t0, t1):
    cap.set(1, int(t0 * fps)); prev = None; d = []
    for _ in range(int((t1 - t0) * fps)):
        ok, f = cap.read()
        if not ok: break
        g = cv2.cvtColor(cv2.resize(f, (320, 180)), cv2.COLOR_BGR2GRAY).astype(np.int16)
        if prev is not None: d.append(np.abs(g - prev).mean())
        prev = g
    d = np.array(d)
    if not len(d): return {}
    big = d > np.percentile(d, 90); ev = np.where(np.diff(big.astype(int)) == 1)[0]
    return {'giây': round(len(d) / fps, 1), 'đứng_hình_%': round(float((d < 0.6).mean() * 100), 1),
            'pha/giây': round(len(ev) / (len(d) / fps), 2), 'khoảng_trung_vị_s': round(float(np.median(np.diff(ev)) / fps), 2) if len(ev) > 1 else None,
            'chuyển_khung': int((d > 25).sum())}

if __name__ == '__main__':
    v = sys.argv[1]; cap = cv2.VideoCapture(v); fps = cap.get(5) or 24; n = int(cap.get(7))
    t0 = float(sys.argv[2]) if len(sys.argv) > 2 else 0; t1 = float(sys.argv[3]) if len(sys.argv) > 3 else n / fps
    name = os.path.splitext(os.path.basename(v))[0]
    od = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'out', 'vidbeat'); os.makedirs(od, exist_ok=True)
    print(name, f'{n / fps:.1f}s @{fps:.0f}fps', stats(cap, fps, t0, t1))
    sheet(cap, fps, n, os.path.join(od, f'{name}_tongquan.jpg'), 0, n / fps, 2.0)
    sheet(cap, fps, n, os.path.join(od, f'{name}_day.jpg'), t0, min(t1, t0 + 9), 0.25)
    print('ảnh:', od)
