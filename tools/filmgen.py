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
            B(y, 'airDash', 'dậy → phụt lao về ↔ (GÓC RỘNG thấy khoảng cách khép lại)', after='up', cam='wide', camFor=0.5, maxWait=4),
            B(x, 'airDash', '↔ cùng lao vào nhau', **W_),
            B(y, meet, 'gặp nhau giữa đường → đỡ chéo', hit='crossBlock', strength='heavy', after='near', near=280)]
def launch_rush(x, special=False):    # hất tung → người bị hất lộn lại trên cao → chúc xuống gặp đối thủ bật lên đón
    y = other(x)
    sp = {'special': True} if special else {}
    return [B(x, 'uppercutPunch', 'HẤT TUNG lên cao', hit='face', strength='heavy', react='launchUp', **sp),
            B(x, 'airJump', 'bật lên đuổi theo', chase=True, after=0.12),
            B(x, 'roundKick', 'đá trên không ↔', hit='chest', strength='heavy', react='airKnockback', after='near'),
            B(y, 'airDash', 'văng ra, dậy, phụt lao ngược về', after='up', maxWait=4),
            B(y, 'flyingKick', 'đá bay chặn đầu → đỡ', hit='crossBlock', strength='heavy', after='near', near=280)]
def air_clash(x, special=False):      # cùng bật lên, 2 đòn va nhau giữa không trung → cả hai văng ngược
    y = other(x)
    sp = {'special': True} if special else {}
    return [B(y, 'tornadoKick', 'tornado ↔', hit='chest', strength='heavy', react='airKnockback', after='free', **sp),
            B(x, 'flyingKnee', '↔ gối bay: VA NHAU giữa không trung, văng 2 phía', hit='chest', strength='heavy', react='airKnockback', **W_)]
def dash_in(x, move='flyingKnee', hit='chest', **kw):   # phụt lướt trên không rồi đánh
    return [B(x, 'airDash', 'phụt phản lực lướt tới', after='up', maxWait=4), B(x, move, 'đánh khi đang lướt', hit=hit, strength='heavy', after='near', near=260, **kw)]
def cut(variant, by='a'):             # NGHỈ GIỮA HIỆP (không đổi bối cảnh): gườm nhau ~0.9s dưới góc cao rồi vào hồi mới.
    # Đổi bối cảnh (sceneCut / exit + chase) CHỈ dùng khi câu chuyện có lý do (rượt đuổi xuyên rừng, rơi khỏi vách…), tối đa 1–2 lần/phim — xem BIENKICH.md.
    return [B('a', 'idle', 'nghỉ giữa hiệp: gườm nhau bằng thế đứng (góc cao)', after='land', cam='high', camFor=0.9, maxWait=3.5),
            B('b', 'idle', '', **W_)]
def standoff(note='KHOẢNG LẶNG: 2 người lùi ra gồng thế, gườm nhau (cảnh rộng)', hold=1.5):   # 1–2s căng trước khi bùng nổ
    return [B('a', 'backLeap', note, after='free'), B('b', 'backLeap', '', **W_),
            B('a', 'idle', '', after='land', cam='wide', camFor=hold, maxWait=3.5), B('b', 'idle', '', **W_),
            B('a', 'slowmo', '', duration=0.02, scale=0.5, after=hold)]                 # giữ nhịp lặng rồi mới vào pha sau

def flat(*xs):
    out = []
    for x in xs: out += x
    return out

a, b = 'a', 'b'   # a = Đỏ (áp đảo), b = Xanh (phản đòn)

# ================= PHIM 1: CUỒNG CHIẾN – RỪNG TRE (tay không) =================
F1 = [   # LEO THANG: hồi 1 đất → hồi 2 lên trời → hồi 3 lặng rồi nổi giận → hồi 4 tăng tốc, hất lên trăng, nện xuống nước, K.O.
 ('HỒI 1 – KHAI CHIẾN (dưới đất, nhanh)', flat(
   [B(a, 'cross', 'lao vào cross → nghiêng đầu né', hit='slip', strength='medium'),
    B(b, 'hook', 'móc bụng', hit='body', strength='medium'), B(a, 'hook', 'móc ngang → né', hit='slip', strength='heavy'),
    B(b, 'lowKick', 'quét chân trụ → Đỏ nhảy tránh', hit='jump', strength='medium'),
    B(a, 'spinHeelKick', 'xoay đá ngược → đỡ chéo, trượt lùi', hit='crossBlock', strength='heavy')],
   knock_rush(a, 'sideKick', 'flyingKnee'),
   combo3(b, 'duck'), counter(a),
   [B(a, 'cross', 'cross → gạt', hit='parry', strength='medium', after='free'), B(b, 'shoulderThrow', 'chụp cổ tay, kéo QUA VAI', after='free')],
   knock_rush(b, 'roundKick', 'flyingKick'),
 )),
 ('HỒI 2 – LÊN TRỜI (không chiến giữa thân trúc)', flat(
   launch_rush(b),
   [B(b, 'stalkJump', 'đạp thân trúc bật ngược lên cao', after='up'),
    B(b, 'flyingKick', 'FLYING SIDE KICK TRÚNG NGỰC → Đỏ văng gãy trúc', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='near', near=260, special=True)],
   [B(a, 'airDash', 'Đỏ dậy, phụt lao về', after='up', maxWait=4), B(a, 'flyingKnee', 'gối bay → Xanh tránh', hit='backstep', strength='heavy', after='near', near=280)],
   air_clash(a),
   dash_in(b, 'flyingKick', 'chest'),
   knock_rush(a, 'spinHeelKick', 'flyingKnee'),
 )),
 ('HỒI 3 – LẶNG RỒI NỔI GIẬN', flat(
   [B(b, 'idle', 'Xanh lồm cồm dậy', after='up', maxWait=4),
    B(a, 'idle', 'KHOẢNG LẶNG CĂNG: tấn thấp, gườm nhau, lá rơi (cảnh rộng)', after='free', cam='wide', camFor=0.7),
    B(a, 'slowmo', '', duration=0.02, scale=0.5, after=0.6)],
   [B(a, 'chargedPunch', 'Đỏ NỔI GIẬN: gồng, lao tới đấm TRÚNG NGỰC → Xanh văng gãy trúc, nước nổ', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='free', special=True)],
   [B(b, 'airDash', 'Xanh lộn dậy, lao vào', after='up', maxWait=4), B(a, 'airDash', '↔', **W_),
    B(b, 'flyingKnee', 'đụng nhau giữa đường → đỡ', hit='crossBlock', strength='heavy', after='near', near=280)],
   [B(b, 'suplex', 'luồn ra sau, khoá thân, SUPLEX', after='free'), B(b, 'slowmo', '', duration=0.12, scale=0.3, after=0.45)],
   [B(a, 'hipThrow', 'Đỏ ôm eo, QUẬT QUA HÔNG', after='up', maxWait=4), B(a, 'slowmo', '', duration=0.12, scale=0.35, after=0.55)],
   launch_rush(a),
   air_clash(b),
 )),
 ('HỒI 4 – TĂNG TỐC VÀ K.O.', flat(
   [B(b, 'idle', 'Xanh lảo đảo đứng dậy', after='up', maxWait=4),
    B(a, 'overdrive', 'Đỏ BÙNG SỨC: mọi đòn nhanh gấp rưỡi', after='free', speed=1.5, **{'for': 12})],
   [
    B(a, 'chargedPunch', 'ĐẤM TỤ LỰC CHÚC NGƯỢC VÀO BỤNG — HẤT LÊN TẬN TRĂNG', hit='body', strength='heavy', react='launchUp', physics='anime', force=1.5, big=True, down=True, special=True, after='free'),
    B(a, 'airJump', 'bật vút lên đuổi theo', chase=True, time=0.6, gap=60, after=0.12),
    B(a, 'airThrow', 'chộp giữa trời, NỆN CHÚC XUỐNG MẶT NƯỚC', after=0.75),
    B(a, 'ko', 'K.O. — Đỏ đứng thở dốc', after='land', maxWait=3)],
 )),
]

# ================= PHIM 2: COMBO OVERDRIVE — CẤU TRÚC 3 HỒI, 2 CÁ TÍNH =================
# Đỏ (a) = SỨC MẠNH: đòn nặng, đấm tụ lực, húc, quăng vật. Xanh (b) = TỐC ĐỘ: né, lộn đổi bên, lướt, combo nhanh, đá.
# Chỉ 3 khoảnh khắc lớn (special): meteor kick của Đỏ (cuối hồi 2), Overdrive của Xanh, cú chốt tornado.
F2 = [
 ('HOOK – va chạm ngay giữa khung (0–1s)', flat(
   [B(a, 'hook', 'Đỏ móc nặng ↔', hit='chest', strength='heavy', approach=False),
    B(b, 'roundKick', '↔ Xanh đá vòng: 2 đòn chạm nhau giữa khung', hit='chest', strength='heavy', approach=False, **W_)],
 )),
 ('HỒI 1 – THĂM DÒ (0–15s): Xanh nhanh, né; Đỏ nặng, chắc', flat(
   [B(b, 'jab', 'Xanh thăm dò nhanh', hit='block', strength='light', after='free'), B(b, 'jab', '', hit='block', strength='light'),
    B(a, 'hook', 'Đỏ móc NẶNG → Xanh nghiêng né', hit='slip', strength='heavy', after='free'),
    B(b, 'slideIn', 'Xanh lướt sát sàn vào trong', after='free'), B(b, 'lowKick', 'đá thấp chân trụ', hit='legs', strength='medium'),
    B(a, 'sideKick', 'Đỏ đạp nặng → Xanh lộn qua đầu né', hit='jump', strength='heavy', after='free')],
   swap(b),
   [B(b, 'spinHeelKick', 'Xanh xoay gót vào lưng → Đỏ quay lại đỡ, trượt lùi', hit='crossBlock', strength='heavy', after='land'),
    B(a, 'tackle', 'Đỏ HÚC VAI → Xanh bật lùi né', hit='backstep', strength='heavy', after='free'),
    B(b, 'jab', 'Xanh dồn thẳng – thẳng – móc', hit='block', strength='light', after='free'), B(b, 'cross', '', hit='block', strength='medium'),
    B(b, 'hook', '', hit='body', strength='medium'),
    B(a, 'chargedPunch', 'Đỏ đấm tụ lực → Xanh đỡ chéo vẫn văng', hit='crossBlock', strength='heavy', after='free')],
   lowhigh(b),
   [B(a, 'pushKick', 'Đỏ đạp nặng → Xanh đỡ', hit='block', strength='heavy', after='free'),
    B(b, 'crossOver', 'Xanh lộn qua đầu đổi bên', after='free'),
    B(b, 'roundKick', 'đá vòng → Đỏ đỡ cao', hit='highBlock', strength='heavy', after='land'),
    B(a, 'hook', 'Đỏ quay lại móc nặng → Xanh cúi né', hit='duck', strength='heavy', after='free'),
    B(b, 'slideIn', 'lướt sát sàn', after='free'), B(b, 'jab', 'thẳng – móc', hit='face', strength='light'), B(b, 'hook', '', hit='body', strength='medium')],
 )),
 ('HỒI 2 – BIẾN CỐ (15–40s): Đỏ ÁP ĐẢO, Xanh gần thua', flat(
   [B(b, 'flyingKnee', 'Xanh liều lao gối bay…', hit='crossBlock', strength='heavy', after='up'),
    B(a, 'hook', '…Đỏ gạt rồi móc TRÚNG bụng', hit='body', strength='medium', after='free'),
    B(a, 'cross', 'thẳng TRÚNG mặt', hit='face', strength='medium'),
    B(a, 'sideKick', 'đạp văng Xanh', hit='chest', strength='heavy', react='airKnockback'),
    B(b, 'cmu_hit_stagger', 'Xanh đáp xuống LOẠNG CHOẠNG (gần thua)', after='up', camFor=1.2, cam='close')],
   [B(a, 'airDash', 'Đỏ lao tới không cho thở', after='free'), B(a, 'hook', 'móc TRÚNG', hit='face', strength='medium', after='near', near=260),
    B(a, 'cross', 'thẳng TRÚNG', hit='chest', strength='heavy', after='free'),
    B(b, 'crossOver', 'Xanh cố thoát bằng lộn qua đầu…', after='free'),
    B(a, 'tackle', '…Đỏ quay lại HÚC trúng', hit='chest', strength='heavy', react='airKnockback', after='land'),
    B(b, 'cmu_hit_stumble', 'Xanh vấp, gượng đứng', after='up')],
   standoff('KHOẢNG LẶNG giữa hồi: Xanh lùi lại thở dốc, Đỏ tấn rộng khiêu khích'),
   [B(b, 'airDash', 'Xanh lộn lại, lao về', after='up'), B(b, 'roundKick', '→ Đỏ đỡ', hit='highBlock', strength='heavy', after='near', near=280),
    B(a, 'hipThrow', 'Đỏ ôm eo QUẬT QUA HÔNG', after='free'), B(a, 'slowmo', '', duration=0.1, scale=0.35, after=0.55)],
   [B(b, 'jab', 'Xanh lồm cồm dậy, đánh yếu', hit='block', strength='light', after='up'),
    B(a, 'hook', 'Đỏ móc TRÚNG bụng', hit='body', strength='medium', after='free'), B(a, 'uppercutPunch', 'móc ngược TRÚNG bụng', hit='body', strength='medium'),
    B(a, 'cross', 'thẳng TRÚNG mặt', hit='face', strength='medium'),
    B(a, 'spinThrow', 'xoay hông QUĂNG', after='free')],
   [B(b, 'slideIn', 'Xanh cố lướt vào', after='up'), B(b, 'jab', '', hit='block', strength='light'),
    B(a, 'suplex', 'Đỏ bắt được, SUPLEX', after='free'), B(a, 'slowmo', '', duration=0.1, scale=0.3, after=0.45),
    B(a, 'hammerFist', 'Đỏ nện xuống → Xanh lăn né', hit='backstep', strength='heavy', after='up'),
    B(b, 'backLeap', 'Xanh bật lùi, thở dốc', after='free'),
    B(a, 'hook', 'Đỏ dồn tiếp → Xanh chỉ kịp đỡ', hit='crossBlock', strength='heavy', after='end'),
    B(a, 'sideKick', 'đạp vỡ thế đỡ, văng', hit='chest', strength='heavy', react='airKnockback', after='free'),
    B(b, 'cmu_hit_stagger', 'Xanh loạng choạng lần nữa', after='up'),
    B(a, 'meteorKick', 'ĐỎ BẬT CAO, METEOR KICK (chiêu lớn #1) → Xanh né trong gang tấc', hit='backstep', strength='heavy', after='end', special=True)],
 )),
 ('HỒI 3 – LẬT KÈO (40–60s): Xanh OVERDRIVE → K.O.', flat(
   standoff('KHOẢNG LẶNG trước lật kèo: 2 bên gồng thế', 1.2),
   [B(b, 'overdrive', 'XANH BẬT SỨC MẠNH: hào quang, tối viền, speed lines (chiêu lớn #2)', after='free', **{'for': 16}),
    B(b, 'airDash', 'phụt lao tới nhanh gấp đôi', after=0.5), B(b, 'flyingKnee', 'gối bay TRÚNG', hit='chest', strength='medium', after='near', near=280),
    B(b, 'jab', 'dồn: thẳng – thẳng – móc – đá', hit='face', strength='light', after='free'), B(b, 'cross', '', hit='face', strength='medium'),
    B(b, 'hook', '', hit='body', strength='medium'), B(b, 'roundKick', '', hit='chest', strength='heavy', react='airKnockback'),
    B(a, 'chargedPunch', 'Đỏ gồng đánh trả → Xanh đỡ được', hit='crossBlock', strength='heavy', after='up')],
   swap(b),
   [B(b, 'spinHeelKick', 'ra sau lưng xoay gót TRÚNG', hit='body', strength='medium', after='land'),
    B(b, 'uppercutPunch', 'HẤT TUNG Đỏ', hit='face', strength='heavy', react='launchUp', after='free'),
    B(b, 'airJump', 'nhảy đuổi', chase=True, after=0.1), B(b, 'roundKick', 'đá trên không', hit='chest', strength='heavy', react='airKnockback', after='near'),
    B(b, 'stalkJump', 'Xanh ĐẠP THÂN TRÚC bật ngược lại', after='up'), B(b, 'flyingKick', 'đá bay TRÚNG trên không', hit='chest', strength='heavy', react='airKnockback', after='near', near=280),
    B(a, 'hook', 'Đỏ quơ tay nặng nề → Xanh né', hit='slip', strength='heavy', after='free')],
   [B(b, 'uppercutPunch', 'Xanh hất tung', hit='face', strength='heavy', react='launchUp', after='free'),
    B(b, 'airJump', 'nhảy đuổi', chase=True, after=0.1), B(b, 'roundKick', 'đá trên không, Đỏ văng', hit='chest', strength='heavy', react='airKnockback', after='near'),
    B(a, 'cmu_hit_stagger', 'ĐỎ loạng choạng (đảo vai)', after='up')],
   [B(b, 'tornadoKick', 'CÚ CHỐT: TORNADO KICK (chiêu lớn #3)', hit='face', strength='heavy', react='airKnockback', big=True, down=True, special=True, after='free'),
    B(b, 'chase', 'Xanh bật tới chỗ Đỏ ngã', after='land'),
    B(b, 'ko', 'K.O.', after='land', wait=0.15)],
 )),
]

# ======================= xuất JS =======================
# ================= PHIM 3: LIÊN HOÀN CƯỚC (30s) — đá liên hoàn, air combo, quăng vật =================
# Đỏ (a) = đô vật đá nặng (quăng, quật) · Xanh (b) = cước thủ (đá liên hoàn, bay). Mỗi hồi 1 đòn quăng + 1 chuỗi đá.
F3 = [   # LẬT KÈO: Xanh áp đảo → Đỏ tưởng gục → nổi giận quật ngược → K.O. (giữ người xem tới giây cuối)
 ('MỞ MÀN – VA CHẠM NGAY (hook 2s đầu)', flat(
   [B(b, 'spinHeelKick', 'Xanh lao vào NGAY giây đầu: XOAY GÓT ↔ Đỏ đỡ chéo — SÓNG XUNG KÍCH, trượt lùi', hit='crossBlock', strength='heavy', after='free')],
 )),
 ('HỒI 1 – XANH ÁP ĐẢO', flat(
   [B(b, 'lowKick', 'Xanh dồn tới: đá thấp TRÚNG', hit='legs', strength='light', after='free'),
    B(b, 'roundKick', 'đá vòng TRÚNG thân', hit='body', strength='medium'),
    B(b, 'spinHeelKick', 'xoay gót TRÚNG MẶT → Đỏ văng', hit='face', strength='heavy', react='airKnockback')],
 )),
 ('HỒI 2 – ĐỎ PHẢN ĐÒN, XANH AIR COMBO, ĐỎ TƯỞNG GỤC', flat(
   [B(a, 'idle', 'Đỏ gượng dậy', after='up', maxWait=4),
    B(b, 'lowKick', 'Xanh đá quét TRÚNG chân', hit='legs', strength='light', after='free'),
    B(a, 'spinThrow', 'Đỏ CHỘP được Xanh, XOAY VÒNG QUĂNG văng', after='free')],
   [B(b, 'idle', 'Xanh lộn dậy', after='up', maxWait=4),
    B(b, 'lowKick', 'Xanh lại đá quét TRÚNG', hit='legs', strength='light', after='free'),
    B(b, 'roundKick', 'ĐÁ HẤT TUNG Đỏ lên', hit='body', strength='heavy', react='launchUp', after='end'),
    B(b, 'airJump', 'bật lên đuổi theo', chase=True, after=0.12),
    B(b, 'roundKick', 'đá vòng trên không ↔', hit='chest', strength='medium', after='near'),
    B(b, 'tornadoKick', 'TORNADO KICK nối combo → Đỏ lộn lại đáp chân', hit='chest', strength='medium', react='airKnockback', after='near')],
   [B(b, 'stalkJump', 'Xanh đạp thân trúc bật ngược', after='up', maxWait=4),
    B(b, 'flyingKick', 'FLYING SIDE KICK TRÚNG → Đỏ văng gãy trúc', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='near', near=260, special=True),
    B(a, 'slowmo', 'Đỏ nằm gục — tưởng hết', duration=0.15, scale=0.3, after=0.7)],
 )),
 ('HỒI 3 – NỔI GIẬN LẬT KÈO', flat(
   [B(a, 'overdrive', 'Đỏ GƯỢNG DẬY, BÙNG SỨC', after='up', maxWait=4, speed=1.5, **{'for': 10})],
   [B(b, 'roundKick', 'Xanh lao vào đá kết liễu → Đỏ CHẶN', hit='crossBlock', strength='heavy', after='free'),
    B(a, 'shoulderThrow', 'Đỏ CHỤP CHÂN, QUĂNG QUA VAI', after='free'), B(a, 'slowmo', '', duration=0.12, scale=0.3, after=0.45)],
   [B(b, 'idle', 'Xanh lảo đảo đứng dậy', after='up', maxWait=4),
    B(a, 'chargedPunch', 'ĐẤM TỤ LỰC VÀO BỤNG — HẤT LÊN TRĂNG', hit='body', strength='heavy', react='launchUp', physics='anime', force=1.5, big=True, down=True, special=True, after='free'),
    B(a, 'airJump', 'bật vút lên', chase=True, time=0.6, gap=60, after=0.12),
    B(a, 'airThrow', 'chộp giữa trời, NỆN XUỐNG NƯỚC', after=0.75),
    B(a, 'ko', 'K.O. — Đỏ thở dốc', after='land', maxWait=3)],
 )),
]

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

FIXES_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'film_fixes.json')
def load_fixes():
    try: return json.load(open(FIXES_PATH, encoding='utf8'))
    except (OSError, ValueError): return {}

def film_beats(acts, film=None):
    """nhịp ĐÚNG THỨ TỰ engine chạy: [(tiêu đề hồi, d, note, chỉ số gốc | None nếu là nhịp chèn)] — đã áp cách chữa của bác sĩ phim (tools/film_fixes.json)"""
    fx = load_fixes().get(film, {}) if film else {}
    out, k = [], 0
    for title, beats in travelize(acts):
        for d, n in fix_after_swap(beats):
            f = fx.get(str(k))
            if f and f.get('do') == d['do']:
                for pb in f.get('pre', []): out.append((title, dict(pb), 'bác sĩ phim: chèn', None))
                d = {**d, **f.get('set', {})}
                for key in f.get('unset', []): d.pop(key, None)
                n = (n + ' ' if n else '') + '[bác sĩ phim: ' + f.get('why', '') + ']'
            out.append((title, d, n, k)); k += 1
    return out

def emit(head, acts, tail='    ] },\n  ],\n};\n', film=None):
    out, cur = [head], None
    for title, d, n, _ in film_beats(acts, film):
        if title != cur: out.append(f"      /* ---------- {title} ---------- */"); cur = title
        out.append(js_beat(d, n).rstrip())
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
  music: { bpm: 140, acts: [{ t: 0, lvl: 1 }, { t: 20, lvl: 2 }, { t: 42, lvl: 3 }], end: 64 },
  events: [
    { t: 0.3, actor: 'red', action: 'exchange', with: 'blue', beats: ["""
HEAD2 = """/* ================= PHIM: COMBO OVERDRIVE (anime, 60s video, xuất 30 FPS, nhịp DUEL) =================
   CẤU TRÚC 3 HỒI: thăm dò → Đỏ áp đảo (Xanh gần thua) → Xanh OVERDRIVE lật kèo → K.O. Đỏ = sức mạnh · Xanh = tốc độ.
""" + COMMON + """
SCRIPTS['Combo Overdrive'] = {
  title: 'COMBO OVERDRIVE', subtitle: 'Anime · 60s', duration: DUR, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, open: true,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 430, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 650, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 150, acts: [{ t: 0, lvl: 1 }, { t: 16.5, lvl: 2 }, { t: 42.5, lvl: 3 }], end: 64 },
  events: [
    { t: 0.15, actor: 'red', action: 'exchange', with: 'blue', beats: ["""

HEAD3 = """/* ================= PHIM: LIÊN HOÀN CƯỚC (30s video, xuất 30 FPS, nhịp DUEL) =================
   ĐỎ – đô vật (quăng, quật, đòn nặng) · XANH – cước thủ (đá liên hoàn, bay). 3 hồi: cước đất → air combo → quật ngược K.O.
""" + COMMON + """
SCRIPTS['Liên hoàn cước (v2)'] = {
  title: 'LIÊN HOÀN CƯỚC', subtitle: 'Lật kèo · 30s', duration: DUR, fps: 30, scene: 'bamboo', combat: 'v2', physics: 'cinematic', pace: 'duel', open: true, grabReach: 140,
  actors: [
    { id: 'red', color: '#ff3b3b', x: 300, y: 1400, weapon: 'none', style: 'brawler' },
    { id: 'blue', color: '#00d2ff', x: 780, y: 1400, weapon: 'none', boots: true, style: 'kungfu' },
  ],
  music: { bpm: 160, acts: [{ t: 0, lvl: 2 }, { t: 22, lvl: 3 }], end: 44 },
  events: [
    { t: 0.2, actor: 'red', action: 'exchange', with: 'blue', beats: ["""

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
    src = replace_script(src, 'Cuồng chiến – Rừng tre', emit(HEAD1.replace('DUR', d1), F1, film='F1'))
    src = replace_script(src, 'Combo Overdrive', emit(HEAD2.replace('DUR', d2), F2, film='F2'))
    NL = chr(10); END_MARK = NL + '};' + NL
    d3 = sys.argv[3] if len(sys.argv) > 3 else '28'
    t3 = emit(HEAD3.replace('DUR', d3), F3, film='F3')
    if "SCRIPTS['Liên hoàn cước (v2)'] = {" in src: src = replace_script(src, 'Liên hoàn cước (v2)', t3)
    else:
        k2 = src.index(END_MARK, src.index("SCRIPTS['Combo Overdrive'] = {")) + 4
        src = src[:k2] + NL + t3 + src[k2:]
    open(P, 'w', encoding='utf8').write(src)
    print('ok', sum(len(b) for _, b in F1), 'nhịp phim 1 ·', sum(len(b) for _, b in F2), 'nhịp phim 2')
