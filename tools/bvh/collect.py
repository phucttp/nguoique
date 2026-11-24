# Gom thư viện clip thử nghiệm từ CMU: tự dò từng động tác trong file nguồn rồi cắt.
#   python -I collect.py           → ghi js/mocap_bvh/*.json + catalog.json, rồi --build
#   python -I collect.py --scan F  → in các đỉnh tìm được trong 1 file (để chọn tay)
import sys, os, json, math, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from bvh2stick import parse_bvh, forward_kinematics, resample, MAP, pick, convert, build, OUT_DIR

HERE = os.path.dirname(os.path.abspath(__file__)); DATA = os.path.join(HERE, 'data')
LIC = ('CMU Graphics Lab Motion Capture Database (mocap.cs.cmu.edu), NSF EIA-0196217 - free for all uses incl. '
       'commercial products; no resale of the data. BVH conversion: Bruce Hahne (cgspeed)')
DESC = {}
for line in open(os.path.join(DATA, 'cmu-index.txt'), encoding='utf8', errors='ignore'):
    if '\t' in line and line[:1].isdigit(): k, v = line.split('\t', 1); DESC[k.strip()] = v.strip()

def signals(fid):
    J0, data, ft = parse_bvh(os.path.join(DATA, fid + '.bvh'))
    pos, n = resample(forward_kinematics(J0, data), ft, 30, 0, 1e9)
    J = {k: pick(pos, v) for k, v in MAP.items()}
    pel = (J['hipL'] + J['hipR']) / 2
    leg = np.linalg.norm(J['hipL'] - J['kneeL'], axis=1).mean() + np.linalg.norm(J['kneeL'] - J['footL'], axis=1).mean()
    floor = np.percentile(np.minimum(J['footL'][:, 1], J['footR'][:, 1]), 5)
    sh = (J['shL'] + J['shR']) / 2
    reach = np.maximum(np.linalg.norm(J['haL'] - sh, axis=1), np.linalg.norm(J['haR'] - sh, axis=1)) / leg   # tay duỗi xa vai
    hsp = np.maximum(np.r_[0, np.linalg.norm(np.diff(J['haL'], axis=0), axis=1)], np.r_[0, np.linalg.norm(np.diff(J['haR'], axis=0), axis=1)]) * 30 / leg
    foot = (np.maximum(J['footL'][:, 1], J['footR'][:, 1]) - floor) / leg                  # chân cao nhất
    pelH = (pel[:, 1] - floor) / leg
    return dict(n=n, dur=n / 30, reach=reach, hsp=hsp, foot=foot, pelH=pelH)

def peaks(sig, thr, gap, k, lo=15, hi=None):      # lo=15: bỏ 0.5s đầu (frame 0 của BVH cgspeed là T-pose)
    hi = len(sig) if hi is None else hi
    idx = [i for i in range(max(1, lo), min(hi, len(sig) - 1)) if sig[i] >= thr and sig[i] >= sig[i - 1] and sig[i] >= sig[i + 1]]
    idx.sort(key=lambda i: -sig[i]); out = []
    for i in idx:
        if all(abs(i - j) >= gap for j in out): out.append(i)
        if len(out) >= k: break
    return sorted(out)

# kế hoạch: (nhóm, tiền tố tên, file, cách dò, tham số)
#  dò: 'win' (cửa sổ cố định from,to) | 'punch' (đỉnh tốc độ tay) | 'kick' (đỉnh chân cao) | 'fall' (hông sụt) | 'rise' (hông lên)
PLAN = [
    ('guard', 'cmu_guard_boxing', '13_17', 'win', (1.0, 4.0)),
    ('guard', 'cmu_guard_boxing2', '14_01', 'win', (1.0, 4.0)),
    ('guard', 'cmu_guard_defensive', '76_04', 'win', (0.5, 3.5)),
    ('guard', 'cmu_guard_stand', '77_02', 'win', (0.5, 3.5)),
    ('guard', 'cmu_guard_kata', '135_01', 'win', (0.5, 3.5)),
    ('locomotion', 'cmu_walk', '02_01', 'win', (0, 2.8)),
    ('locomotion', 'cmu_walk2', '02_02', 'win', (0, 99)),
    ('locomotion', 'cmu_run', '09_01', 'win', (0, 99)),
    ('locomotion', 'cmu_jog', '16_35', 'win', (0, 99)),
    ('locomotion', 'cmu_runjog', '02_03', 'win', (0, 99)),
    ('punch', 'cmu_punch_strike', '02_05', 'punch', 2),
    ('punch', 'cmu_punch_boxing', '13_17', 'punch', 2),
    ('punch', 'cmu_punch_oiduki', '135_09', 'punch', 2),
    ('punch', 'cmu_punch_seq', '143_23', 'punch', 2),
    ('punch', 'cmu_punch_left', '144_13', 'punch', 1),
    ('punch', 'cmu_punch_combo', '144_20', 'punch', 1),
    ('kick', 'cmu_kick_front', '135_04', 'kick', 2),
    ('kick', 'cmu_kick_round', '135_07', 'kick', 2),
    ('kick', 'cmu_kick_side', '135_11', 'kick', 2),
    ('kick', 'cmu_kick', '74_03', 'kick', 1),
    ('kick', 'cmu_kick_b', '74_04', 'kick', 1),
    ('kick', 'cmu_kick_jump', '90_05', 'kick', 1),
    ('kick', 'cmu_kick_knee', '86_06', 'kick', 1),
    ('defense', 'cmu_block_low', '135_05', 'punch', 1),
    ('defense', 'cmu_block_knife', '135_10', 'punch', 1),
    ('defense', 'cmu_duck', '77_09', 'fall', 1),
    ('defense', 'cmu_dodge_side', '78_29', 'win', (0.3, 99)),
    ('defense', 'cmu_duck_run', '127_29', 'fall', 1),
    ('fall', 'cmu_fall_face', '90_16', 'fall', 1),
    ('fall', 'cmu_fall_rugpull', '90_18', 'fall', 1),
    ('fall', 'cmu_getup_floor', '111_06', 'rise', 1),
    ('fall', 'cmu_getup_floor2', '111_07', 'rise', 1),
    ('fall', 'cmu_laydown_getup', '113_08', 'fall', 1),
    # --- bổ sung: đỡ đòn (chuỗi đỡ boxing trái/phải) ---
    ('block', 'cmu_block_left', '144_07', 'punch', 2),
    ('block', 'cmu_block_left2', '144_08', 'punch', 1),
    ('block', 'cmu_block_right', '144_26', 'punch', 2),
    ('block', 'cmu_block_right2', '144_27', 'punch', 1),
    # --- trúng đòn (CMU không có clip "bị đấm": dùng loạng choạng / ôm bụng / vấp) ---
    ('hit', 'cmu_hit_stumble', '22_12', 'win', (0.3, 2.5)),
    ('hit', 'cmu_hit_stomach', '91_26', 'win', (4.0, 6.2)),
    ('hit', 'cmu_hit_stagger', '85_07', 'win', (5.9, 8.0)),
    ('hit', 'cmu_hit_stumblewalk', '104_13', 'win', (0.5, 2.7)),
    ('hit', 'cmu_hit_smallstumble', '91_59', 'win', (0.4, 2.4)),
    # --- nhào lộn / bay nhảy ---
    ('acro', 'cmu_backflip', '87_03', 'win', (0.3, 2.07)),
    ('acro', 'cmu_cartwheel_backflip', '88_05', 'win', (0.3, 1.27)),
    ('acro', 'cmu_kick_spin_jump', '88_06', 'win', (0.3, 1.93)),
    ('acro', 'cmu_sideflip', '90_08', 'win', (0.9, 2.83)),
    ('acro', 'cmu_handspring_front', '90_14', 'win', (3.3, 6.3)),
    ('acro', 'cmu_kick_jump2', '90_06', 'kick', 1),
    ('acro', 'cmu_kick_jump3', '75_16', 'kick', 1),
    ('acro', 'cmu_kick_jump_spin', '87_01', 'win', (1.0, 3.6)),
    ('acro', 'cmu_handspring_back', '88_08', 'win', (0.4, 2.43)),
    ('acro', 'cmu_run_leap', '49_04', 'win', (0.3, 2.1)),
]

def windows(fid, mode, arg, S):
    n, dur = S['n'], S['dur']
    if mode == 'win': return [(max(0.3, arg[0]), min(dur, arg[1]))]
    if mode == 'punch':
        sig = S['hsp'] * np.clip(S['reach'], 0, 2); sig[:15] = 0
        ps = peaks(sig, np.percentile(sig[15:], 90), 24, arg)
        return [(max(0.3, i / 30 - 0.55), min(dur, i / 30 + 0.55)) for i in ps]
    if mode == 'kick':
        ps = peaks(S['foot'], max(0.35, np.percentile(S['foot'], 95) * 0.8), 36, arg)
        return [(max(0.3, i / 30 - 0.7), min(dur, i / 30 + 0.7)) for i in ps]
    if mode == 'fall':      # hông sụt nhanh nhất
        d = -np.r_[0, np.diff(S['pelH'])]
        ps = peaks(np.convolve(d, np.ones(5) / 5, 'same'), 0, 60, arg)
        return [(max(0.3, i / 30 - 0.9), min(dur, i / 30 + 1.4)) for i in ps]
    if mode == 'rise':
        d = np.r_[0, np.diff(S['pelH'])]
        ps = peaks(np.convolve(d, np.ones(5) / 5, 'same'), 0, 60, arg)
        return [(max(0.3, i / 30 - 1.4), min(dur, i / 30 + 0.9)) for i in ps]

def main():
    cat = []
    cache = {}
    for group, name, fid, mode, arg in PLAN:
        if not os.path.exists(os.path.join(DATA, fid + '.bvh')): print('thiếu', fid); continue
        S = cache.get(fid) or cache.setdefault(fid, signals(fid))
        ws = windows(fid, mode, arg, S)
        for k, (a, b) in enumerate(ws):
            nm = name if len(ws) == 1 else f'{name}_{k + 1}'
            convert(os.path.join(DATA, fid + '.bvh'), nm, 30, a, b, False, 'auto', 'left',
                    f'CMU {fid}: {DESC.get(fid, "")} [{a:.2f}-{b:.2f}s]', LIC)
            tr = json.load(open(os.path.join(OUT_DIR, nm + '.json'), encoding='utf8'))
            tr['meta'].update(group=group, cmu=fid, window=[round(a, 2), round(b, 2)])
            json.dump(tr, open(os.path.join(OUT_DIR, nm + '.json'), 'w', encoding='utf8'), separators=(',', ':'))
            cat.append({'name': nm, 'group': group, 'cmu': fid, 'desc': DESC.get(fid, ''), 'from': round(a, 2), 'to': round(b, 2),
                        'duration': tr['meta']['duration']})
    json.dump(cat, open(os.path.join(OUT_DIR, 'catalog.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    from collections import Counter
    print('TOTAL', len(cat), Counter(c['group'] for c in cat))
    import annotate; annotate.main()
    build()

if __name__ == '__main__':
    if '--scan' in sys.argv:
        S = signals(sys.argv[2]); print('dur', S['dur'])
        for k in ('hsp', 'foot', 'pelH'): print(k, [(round(i / 30, 2), round(float(S[k][i]), 2)) for i in peaks(S[k], 0, 20, 8)])
    else: main()
