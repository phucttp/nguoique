# BIÊN KỊCH — sinh nhịp cho phim đối kháng nhịp DUEL (combat v2, pace:'duel') bằng cách GHÉP KHỐI.
#   python -I -X utf8 tools/filmgen.py [duration_phim1] [duration_phim2]   → ghi đè 2 phim trong js/scripts.js
# Mỗi khối = 1 "pha" có ý đồ (xem BIENKICH.md). Biên kịch phim mới: viết danh sách hồi = flat(khối...), chạy, rồi
#   python -I -X utf8 tools/test_combat.py FILM  → đo số nhịp, độ dài VIDEO thật, giật, đòn/hồi, khoảng lặng; chỉnh tới khi đạt.
import os, json, re, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'js', 'scripts.js')

def B(by, do, note='', **kw):
    d = {'by': by, 'do': do}; d.update(kw); return (d, note)
def other(x): return 'b' if x == 'a' else 'a'
W_ = {'with': True}

# ======================= KHỐI (x = người làm chủ pha, y = người kia) =======================
# --- áp sát (ngắn, chỉ để nối mạch) ---
def combo3(x, end='slip'):            # jab – cross – hook: đỡ – đỡ – né
    return [B(x, 'jab', 'jab', hit='block', strength='light', after='free'), B(x, 'cross', 'cross', hit='block', strength='medium'),
            B(x, 'hook', 'hook → né', hit=end, strength='heavy')]
def counter(y):                       # phản đòn ngay khi né xong
    return [B(y, 'hook', 'phản đòn móc bụng', hit='body', strength='medium'), B(y, 'roundKick', 'đá vòng → đỡ cao', hit='highBlock', strength='heavy')]
def lowhigh(x):                       # thấp → cao
    return [B(x, 'lowKick', 'đá thấp → nhảy tránh', hit='jump', strength='medium', after='free'), B(x, 'spinHeelKick', 'xoay gót → đỡ chéo, trượt lùi', hit='crossBlock', strength='heavy')]
def swap(y):                          # lộn qua đầu đổi bên (camera đổi phía)
    return [B(y, 'crossOver', 'lộn qua đầu → ĐỔI BÊN', after='free')]
def slide(x, region='body'):          # lướt sát sàn vào đánh
    return [B(x, 'slideIn', 'lướt sát sàn vào trong', after='free'), B(x, 'jab', 'thẳng', hit='face', strength='light'), B(x, 'hook', 'móc', hit=region, strength='medium')]

# --- VĂNG XA → LAO VỀ NHAU (xương sống của nhịp duel: camera theo người bay, rồi 2 người phụt lao vào nhau) ---
def knock_rush(x, kick='sideKick', meet='flyingKnee', special=False):
    y = other(x)
    sp = {'special': True} if special else {}
    return [B(x, kick, 'ĐÁ VĂNG XA (camera theo người bay)', hit='chest', strength='heavy', react='airKnockback', after='free', **sp),
            B(y, 'airDash', 'lộn lại đáp chân → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)', after='up', cam='wide', camFor=0.5),
            B(x, 'airDash', '↔ cùng lao vào nhau', **W_),
            B(y, meet, 'gặp nhau giữa đường → đỡ chéo', hit='crossBlock', strength='heavy', after='near', near=280)]
def launch_rush(x, special=False):    # hất tung → người bị hất lộn lại trên cao → chúc xuống gặp đối thủ bật lên đón
    y = other(x)
    sp = {'special': True} if special else {}
    return [B(x, 'uppercutPunch', 'HẤT TUNG lên cao', hit='face', strength='heavy', react='launchUp', **sp),
            B(x, 'airJump', 'bật lên đuổi theo', chase=True, after=0.12),
            B(x, 'roundKick', 'đá trên không ↔', hit='chest', strength='heavy', react='airKnockback', after='near'),
            B(y, 'airDash', 'văng ra, lộn lại, phụt lao ngược về', after='up'),
            B(y, 'flyingKick', 'đá bay chặn đầu → đỡ', hit='crossBlock', strength='heavy', after='near', near=280)]
def air_clash(x, special=False):      # cùng bật lên, 2 đòn va nhau giữa không trung → cả hai văng ngược
    y = other(x)
    sp = {'special': True} if special else {}
    return [B(y, 'tornadoKick', 'tornado ↔', hit='chest', strength='heavy', react='airKnockback', after='free', **sp),
            B(x, 'flyingKnee', '↔ gối bay: VA NHAU giữa không trung, văng 2 phía', hit='chest', strength='heavy', react='airKnockback', **W_)]
def dash_in(x, move='flyingKnee', hit='chest', **kw):   # phụt lướt trên không rồi đánh
    return [B(x, 'airDash', 'phụt phản lực lướt tới', after='up'), B(x, move, 'đánh khi đang lướt', hit=hit, strength='heavy', after='near', near=260, **kw)]
def cut(variant, by='a'):             # NGHỈ GIỮA HIỆP (không đổi bối cảnh): gườm nhau ~0.9s dưới góc cao rồi vào hồi mới.
    # Đổi bối cảnh (sceneCut / exit + chase) CHỈ dùng khi câu chuyện có lý do (rượt đuổi xuyên rừng, rơi khỏi vách…), tối đa 1–2 lần/phim — xem BIENKICH.md.
    return [B('a', 'idle', 'nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)', after='land', cam='high', camFor=0.9),
            B('b', 'idle', '', **W_)]
def flat(*xs):
    out = []
    for x in xs: out += x
    return out

a, b = 'a', 'b'   # a = Đỏ (áp đảo), b = Xanh (phản đòn)

# ================= PHIM 1: CUỒNG CHIẾN – RỪNG TRE (tay không) =================
F1 = [
 ('HỒI 1 – KHAI CHIẾN (khu tre ban ngày)', flat(
   [B(a, 'jab', 'nhử', hit='miss', strength='light'), B(a, 'cross', 'lao vào cross → nghiêng đầu né', hit='slip', strength='medium'),
    B(b, 'hook', 'móc bụng', hit='body', strength='medium'), B(a, 'hook', 'móc ngang → né', hit='slip', strength='heavy'),
    B(b, 'lowKick', 'quét chân trụ → Đỏ nhảy tránh', hit='jump', strength='medium'),
    B(a, 'spinHeelKick', 'xoay đá ngược → đỡ chéo, trượt lùi', hit='crossBlock', strength='heavy')],
   knock_rush(a, 'sideKick', 'flyingKnee'),
   [B(a, 'cross', 'cross → gạt', hit='parry', strength='medium', after='free'), B(b, 'shoulderThrow', 'chụp cổ tay, kéo QUA VAI', after='free')],
   knock_rush(b, 'roundKick', 'flyingKick'),
 )),
 ('HỒI 2 – PHÁ THẾ VÀ VẬT LỘN (khu tre hoàng hôn)', flat(
   [B(b, 'pushKick', 'đạp văng Đỏ ra khỏi khu', hit='chest', strength='heavy', react='airKnockback', after='free')], cut('dusk'),
   [B(a, 'airDash', 'Đỏ phụt lao vào lại', after='up'), B(a, 'pushKick', 'đá tống → chặn cẳng tay', hit='block', strength='heavy', after='near', near=280),
    B(b, 'push', 'bước lệch, thúc vai → Đỏ lùi', hit='chest', strength='heavy', react='chestKnockback', after='free')],
   [B(a, 'hipThrow', 'ôm eo, QUẬT QUA HÔNG', after='free'), B(a, 'slowmo', '', duration=0.12, scale=0.35, after=0.55)],
   launch_rush(b),
   [B(a, 'grab', 'chụp vai kéo ngược', part='shoulder', hand='handF', duration=1.2, after='up', approach=True), B(a, 'pull', 'giật', after=0.2),
    B(b, 'breakFree', 'xoay thoát khoá', after=0.2), B(b, 'osotoGari', 'móc sau gối → Đỏ ngã ngửa', after='free')],
 )),
 ('HỒI 3 – TRUY ĐUỔI VÀ KHÔNG CHIẾN (khu tre sương)', flat(
   [B(b, 'wallJump', 'đạp thân tre bật ngược', after='up'),
    B(b, 'flyingKick', 'FLYING SIDE KICK vào ngực', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='near', near=260, special=True)],
   cut('mist'),
   [B(a, 'airDash', 'văng xuyên rừng, lộn lại, phụt lao về', after='up'), B(a, 'flyingKnee', 'gối bay → Xanh tránh', hit='backstep', strength='heavy', after='near', near=280)],
   air_clash(a),
   knock_rush(b, 'spinHeelKick', 'flyingKnee'),
   swap(b), [B(b, 'pushKick', 'đạp vào lưng', hit='body', strength='heavy', react='airKnockback', after='land')],
 )),
 ('HỒI 4 – ĐỈNH ĐIỂM VẬT LỘN (khu tre đêm)', flat(
   cut('night'),
   [B(a, 'chargedPunch', 'Đỏ NỔI GIẬN: gồng, đấm cực mạnh → đỡ vẫn văng', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='up', special=True)],
   [B(b, 'airDash', 'lộn lại, lao vào', after='up'), B(a, 'airDash', '↔', **W_),
    B(b, 'flyingKnee', 'đụng nhau giữa đường → đỡ', hit='crossBlock', strength='heavy', after='near', near=280)],
   [B(b, 'suplex', 'luồn ra sau, khoá thân, SUPLEX', after='free'), B(b, 'slowmo', '', duration=0.12, scale=0.3, after=0.45)],
   [B(a, 'grab', 'túm cổ tay kéo về', part='wrist', hand='handF', duration=1.2, after='up', approach=True), B(a, 'pull', 'giật', after=0.2),
    B(a, 'grab', 'ôm cổ', part='neck', hand='both', duration=1.0, after=0.2), B(a, 'knee', 'thúc gối', hit='body', strength='heavy', snap=False, after=0.18),
    B(a, 'spinThrow', 'xoay hông QUĂNG văng sang bên', after=0.12)],
 )),
 ('HỒI 5 – PHẢN CÔNG VÀ ĐẢO CHIỀU (khu tre ban ngày)', flat(
   cut('day'),
   [B(b, 'airDash', 'Xanh lao về từ xa', after='up'), B(b, 'flyingKick', '→ đỡ', hit='crossBlock', strength='heavy', after='near', near=280),
    B(a, 'roundKick', 'đá vòng cầu vào đầu → đỡ cao', hit='highBlock', strength='heavy', after='free')],
   [B(b, 'lowKick', 'đá chân trụ → Đỏ nhảy tránh…', hit='jump', strength='medium', after='free')],
   launch_rush(b, special=True),
   knock_rush(a, 'pushKick', 'flyingKnee'),
 )),
 ('HỒI 6 – ĐÒN KẾT LIỄU', flat(
   [B(b, 'dropkick', 'đá bay 2 chân → Đỏ né ra ngoài', hit='backstep', strength='heavy', after='free'),
    B(a, 'hook', 'móc cực mạnh → chặn', hit='crossBlock', strength='heavy', after='up'),
    B(b, 'roundKick', 'chụp tay, đá vòng vào thân → Đỏ văng ngược', hit='body', strength='heavy', react='airKnockback', after='free')],
   [B(a, 'meteorKick', 'lộn lại giữa trời, METEOR KICK → Xanh tránh', hit='backstep', strength='heavy', after='up', special=True)],
   [B(b, 'backLeap', 'bật lùi lấy khoảng', after='free'),
    B(a, 'supermanPunch', 'CÙNG LAO VÀO NHAU: đấm ↔', hit='chest', strength='heavy', react='airKnockback', physics='anime', big=True, down=True, special=True, after='end'),
    B(b, 'flyingKick', '↔ đá bay: văng 2 phía, sóng xung kích', hit='chest', strength='heavy', react='airKnockback', physics='anime', big=True, down=True, **W_),
    B(a, 'slowmo', 'khung hình đóng băng', duration=0.03, scale=0.02, after='land', wait=0.3)],
 )),
]

# ================= PHIM 2: COMBO OVERDRIVE (anime, tay không) =================
F2 = [
 ('PHASE 1 – FIRST STRIKE (khu tre ban ngày)', flat(
   [B(a, 'jab', 'lao vào nhau · jab → nghiêng đầu né', hit='slip', strength='light'), B(a, 'cross', 'cross → gạt', hit='parry', strength='medium'),
    B(a, 'lowKick', 'đá thấp → nhảy tránh', hit='jump', strength='medium', after='free'),
    B(b, 'flyingKnee', 'gối bay → Đỏ chặn 2 tay', hit='crossBlock', strength='heavy'),
    B(b, 'roundKick', 'đáp xuống, roundhouse → cúi né', hit='duck', strength='heavy', after='free')],
   launch_rush(a, special=True),
   knock_rush(b, 'sideKick', 'flyingKnee'),
 )),
 ('PHASE 2 – COMBO BREAKER (khu tre hoàng hôn)', flat(
   [B(a, 'pushKick', 'đạp văng', hit='chest', strength='heavy', react='airKnockback', after='free')], cut('dusk'),
   [B(b, 'airDash', 'lao về', after='up'), B(b, 'roundKick', 'đá vòng vào sườn', hit='body', strength='medium', after='near', near=280),
    B(a, 'hook', 'Đỏ phản đòn ngay → cúi né', hit='duck', strength='heavy', after='free'),
    B(b, 'frontKick', 'double kick: cú 1 bị đỡ…', hit='crossBlock', strength='heavy', after='free'),
    B(b, 'sideKick', '…cú 2 xuyên thế thủ → văng xa', hit='chest', strength='heavy', react='airKnockback')],
   [B(a, 'airDash', 'lộn lại, phụt lao về', after='up'), B(a, 'tackle', 'HÚC VAI → Xanh văng', hit='chest', strength='heavy', react='airKnockback', after='near', near=300)],
   [B(b, 'wallJump', 'dùng thân trúc bật lại', after='up'), B(b, 'flyingKick', 'flying side kick → Đỏ chặn', hit='crossBlock', strength='heavy', after='near', near=260),
    B(a, 'hipThrow', 'đổi hướng lực, QUẬT QUA HÔNG', after='free'), B(a, 'slowmo', '', duration=0.12, scale=0.3, after=0.55)],
 )),
 ('PHASE 3 – AIR COMBO (khu tre sương)', flat(
   [B(b, 'spinHeelKick', 'đá xoay vào bụng → văng', hit='body', strength='heavy', react='airKnockback', after='up')], cut('mist'),
   air_clash(a, special=True),
   [B(a, 'meteorKick', 'đổi hướng giữa trời, METEOR KICK → đỡ chéo', hit='crossBlock', strength='heavy', after='up')],
   [B(a, 'hammerFist', 'đấm cắm xuống → né vào giây cuối', hit='backstep', strength='heavy', after='free')], swap(b),
   [B(b, 'spinHeelKick', 'từ sau lưng đá xoay → văng', hit='body', strength='heavy', react='airKnockback', after='land')],
 )),
 ('PHASE 4 – GRAPPLE OVERDRIVE (khu tre đêm)', flat(
   cut('night'),
   [B(a, 'grab', 'bắt cổ tay', part='wrist', hand='handF', duration=1.2, after='up', approach=True),
    B(b, 'knee', 'giật ngược, gối', hit='body', strength='medium', snap=False, after=0.2), B(b, 'breakFree', 'xoay thoát khoá'),
    B(b, 'deashiBarai', 'leg sweep → Đỏ ngã', after='free')],
   [B(a, 'suplex', 'bật dậy, lao vào, SUPLEX', after='up'), B(a, 'slowmo', '', duration=0.12, scale=0.3, after=0.45),
    B(a, 'meteorKick', 'ground pound → Xanh lăn ra', hit='backstep', strength='heavy', after='up', special=True)],
   knock_rush(b, 'roundKick', 'flyingKnee'),
 )),
 ('PHASE 5 – BREAK THE LIMIT (khu tre ban ngày)', flat(
   cut('day'),
   [B(b, 'lowKick', 'đá thấp chân trụ', hit='legs', strength='heavy', after='up'),
    B(b, 'axeKick', 'axe kick → bắt chéo tay đỡ', hit='crossBlock', strength='heavy', after='free'),
    B(a, 'doublePunch', 'bật dậy, đấm đôi → văng', hit='body', strength='heavy', react='airKnockback', after='free')],
   [B(b, 'airDash', 'lao về', after='up'), B(a, 'airDash', '↔', **W_), B(b, 'flyingKnee', 'đụng giữa đường', hit='crossBlock', strength='heavy', after='near', near=280)],
   launch_rush(b, special=True),
   [B(a, 'wallJump', 'đạp thân trúc bật lại', after='up'),
    B(a, 'tornadoKick', 'spinning heel kick cực mạnh → đỡ, trượt dài', hit='crossBlock', strength='heavy', after='near', near=260)],
 )),
 ('PHASE 6 – FINAL OVERDRIVE', flat(
   [B(b, 'knee', 'phản đòn gối', hit='body', strength='medium', after='free'), B(a, 'toss', 'khoá gối, QUĂNG LÊN CAO', after='free'),
    B(a, 'airJump', 'nhảy theo', chase=True, after=0.35),
    B(a, 'cross', 'tung đòn giữa trời ↔', hit='chest', strength='heavy', react='airKnockback', after='near'),
    B(b, 'pushKick', '↔ 2 chân đẩy ngược → cả 2 bật ra xa', hit='body', strength='heavy', react='airKnockback', **W_)],
   [B(a, 'chargedPunch', 'ĐỒNG THỜI LAO VÀO: super punch ↔', hit='chest', strength='heavy', react='airKnockback', physics='anime', big=True, down=True, special=True, after='up'),
    B(b, 'tornadoKick', '↔ spinning kick: va chạm, shockwave', hit='chest', strength='heavy', react='airKnockback', physics='anime', big=True, down=True, **W_),
    B(a, 'cmu_guard_kata', 'bụi tan: đứng dậy vào thế… cắt cảnh', loop=True, duration=1.6, after='up', wait=0.4),
    B(b, 'cmu_guard_boxing2', '', loop=True, duration=1.6, **W_)],
 )),
]

# ======================= xuất JS =======================
def fix_after_swap(beats):            # nhịp ngay sau crossOver: chờ người lộn đã đáp ('land')
    out = []
    for k, (d, n) in enumerate(beats):
        if k and beats[k - 1][0]['do'] == 'crossOver' and d.get('after') in (None, 'free', 'up', 'contact'):
            d = dict(d); d['after'] = 'land'
        out.append((d, n))
    return out

def js_beat(d, n):
    parts = [f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in d.items()]
    s = '{ ' + ', '.join(parts).replace('"', "'") + ' },'
    return f"      {s:<118}" + (f"// {n}" if n else '')

def travelize(acts):                  # sceneCut → CHUYẾN ĐI qua cảnh trung gian: cú văng ngay trước gắn exit, người đánh 'chase' đuổi theo
    flat_ = [b for _, bs in acts for b in bs]
    out = []
    for title, beats in acts:
        nb = []
        for d, n in beats:
            if d['do'] == 'sceneCut':
                k = flat_.index((d, n)) - 1
                while k >= 0 and flat_[k][0].get('react') not in ('airKnockback', 'launchUp'): k -= 1
                if k >= 0:
                    flat_[k][0]['exit'] = d['variant']
                    nb.append(({'by': flat_[k][0]['by'], 'do': 'chase', 'after': 'land'}, f"đuổi theo qua bụi tre → khu {d['variant']}"))
                    continue
            nb.append((d, n))
        out.append((title, nb))
    return out

def emit(head, acts, tail='    ] },\n  ],\n};\n'):
    acts = travelize(acts)
    out = [head]
    for title, beats in acts:
        out.append(f"      /* ---------- {title} ---------- */")
        out += [js_beat(d, n).rstrip() for d, n in fix_after_swap(beats)]
    return '\n'.join(out) + '\n' + tail

COMMON = """   Nhịp DUEL học từ video mẫu (Supreme Duelist): cái cuốn là GÓC CAMERA ĐỔI LIÊN TỤC + SỨC NẶNG đòn + CHIÊU ĐẶC BIỆT có khoảnh khắc dừng tập trung.
   Xương sống = các pha VĂNG XA → lộn lại → 2 người PHỤT LAO VỀ NHAU (knock_rush / launch_rush); camera tự theo người bị văng.
   Mỗi hồi = 1 khu khác của rừng tre (sceneCut ngay sau cú văng). Sinh bởi tools/filmgen.py — xem BIENKICH.md. */"""
HEAD1 = """/* ================= PHIM: CUỒNG CHIẾN – RỪNG TRE (60s video, xuất 30 FPS, nhịp DUEL) =================
   ĐỎ – kẻ áp đảo (áp sát, vật, quăng) · XANH – kẻ phản đòn (né hiểm, đổi bên, phản công). Không vũ khí.
""" + COMMON + """
SCRIPTS['Cuồng chiến – Rừng tre'] = {
  title: 'CUỒNG CHIẾN', subtitle: 'Rừng tre · 60s', duration: DUR, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 220, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 860, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    { t: 0.8, actor: 'red', action: 'exchange', with: 'blue', beats: ["""
HEAD2 = """/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS, nhịp DUEL) =================
   Kịch bản bổ sung: combo dày, phá combo, truy kích trên không, vật liên hoàn — không ai đứng yên.
""" + COMMON + """
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: DUR, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 200, y: 1400, weapon: 'none' },
    { id: 'blue', color: '#00d2ff', x: 880, y: 1400, weapon: 'none', boots: true },
  ],
  events: [
    { t: 0.0, actor: 'red', action: 'exchange', with: 'blue', beats: ["""

def replace_script(src, name, text):
    st = src.index(f"SCRIPTS['{name}'] = {{")
    c = src.rfind("/* =================", 0, st)
    prev_end = src.rfind("\n};\n", 0, st)
    if c > prev_end: st = c
    en = src.index("\n};\n", src.index(f"SCRIPTS['{name}'] = {{")) + 4
    return src[:st] + text + src[en:]

if __name__ == '__main__':
    d1 = sys.argv[1] if len(sys.argv) > 1 else '56'
    d2 = sys.argv[2] if len(sys.argv) > 2 else '56'
    src = open(P, encoding='utf8').read()
    src = replace_script(src, 'Cuồng chiến – Rừng tre', emit(HEAD1.replace('DUR', d1), F1))
    src = replace_script(src, 'Combo Overdrive', emit(HEAD2.replace('DUR', d2), F2))
    open(P, 'w', encoding='utf8').write(src)
    print('ok', sum(len(b) for _, b in F1), 'nhịp phim 1 ·', sum(len(b) for _, b in F2), 'nhịp phim 2')
