# đo độ giật: trung bình |gia tốc| (sai phân bậc 2) của các trường pose, chỉ ở frame hợp lệ cùng shot
import json, sys, numpy as np
s = open(sys.argv[1], encoding='utf8').read(); a = s.index('const MOCAP = ') + 14; b = s.index(';\n', a)
M = json.loads(s[a:b])
for name, tr in M['tracks'].items():
    f = tr['f']; sh = tr['shot']; v = tr['valid']
    acc = []
    for i in range(1, len(f) - 1):
        if not (f[i - 1] and f[i] and f[i + 1]) or sh[i - 1] != sh[i] or sh[i] != sh[i + 1]: continue
        r = [np.array(f[j][3:11]) for j in (i - 1, i, i + 1)]       # tay + chân
        acc.append(np.abs(r[0] - 2 * r[1] + r[2]).mean())
    acc = np.array(acc)
    print(name, 'jitter mean %.1f  median %.1f  p90 %.1f' % (acc.mean(), np.median(acc), np.percentile(acc, 90)))
