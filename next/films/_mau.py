# MẪU PHIM + BẢNG LỌC KỊCH BẢN — đọc file này (không cần đọc cả filmgen) khi nhận kịch bản mới.
# Quy trình: 1) LỌC kịch bản của khách theo bảng dưới (ý nào không làm được → đổi sang thứ tương đương, ghi chú lại báo khách)
#            2) chép file này thành films/<ten>.py, viết ACTS   3) python -I -X utf8 tools/film/phim.py films/<ten>.py  (tự chữa lỗi, canh độ dài, mở phát)
#
# ===== BẢNG LỌC (cái gì engine làm CHẮC) =====
# Đá: lowKick, roundKick, sideKick, frontKick, spinHeelKick, tornadoKick, flyingKick, flyingKnee, pushKick, axeKick, kick540
# Đá kiếm hiệp (mau3): whirlwindKick (toàn phong cước, xoay 2.5 vòng) ✓ · spinSweep (tảo địa, hit='legs') ✓ · butterflyKick (đá bướm) · splitKick (chẻ đôi)
#   · divingKick (phi cước chúc, lao xa 360px) · risingFlipKick (đá lộn ngược — TRÁNH làm đòn hất: lộn ra sau nên hụt tầm)
# Tay: jab, cross, hook, chargedPunch (lao xa, đấm tụ lực). TRÁNH uppercutPunch làm đòn chính (tầm ngắn → hay hụt)
# Quăng (đối thủ phải ĐỨNG, viết after='up'/'free'): hipThrow, shoulderThrow, spinThrow, suplex, osotoGari · trên không: airThrow
# Vũ khí GIỮA PHIM: B(x,'weaponDrop',weapon='knife',after='free') → 2 dao rơi từ trời, mỗi người chụp 1 cây. Sau đó dùng đòn dao:
#   nSlash (chém ngang), nBackSlash (trái tay), nRising (chém hất lên), nStab (đâm); đỡ dao: hit='nGuard'. Đòn đá vẫn dùng được.
#   Nhịp đầu sau weaponDrop: after=0.9 (chờ chụp dao). Cú kết K.O. khi cầm dao: thêm gap=280 cho chargedPunch.
# Di chuyển: airDash (phụt lao), stalkJump (đạp thân trúc), airJump chase=True (đuổi lên không), backLeap, crossOver (lộn đổi bên)
# TRÁNH: slideIn (lướt CỐ ĐỊNH 250px → xuyên qua đối thủ), 2 người cùng airDash rồi đánh 'near' ngay đầu (hay hụt)
# Kết quả đòn hit=: 'face'/'body'/'chest'/'legs' (trúng) · 'block'/'crossBlock'/'highBlock'/'parry' (đỡ) · 'slip'/'duck'/'backstep'/'jump' (né)
# Lực: strength light/medium (đối thủ đứng/đáp chân, nhịp nhanh) · heavy (NGÃ THẬT, tốn ~2s đứng dậy) · react='airKnockback' văng, 'launchUp' hất lên
# Chiêu đặc biệt special=True: PHẢI trúng (khoảnh khắc dừng + camera cận). Tối đa 2–3/phim.
# Độ dài: TARGET ±10s. Mỗi lần ngã/quăng +2–2.5s. ~25 nhịp ≈ 30s.
#
# ===== CÔNG THỨC CHẮC ĂN =====
# Hất tung + air combo : [B(x,'idle',after='up'), B(y,'lowKick',hit='legs',strength='light',after='free'), B(y,'roundKick',hit='body',strength='heavy',react='launchUp',after='end'),
#                         B(y,'airJump',chase=True,after=0.12), B(y,'roundKick',hit='chest',strength='medium',after='near'), B(y,'tornadoKick',hit='chest',strength='medium',react='airKnockback',after='near')]
# Flying kick đặc biệt : [B(y,'stalkJump',after='up',maxWait=4), B(y,'flyingKick',hit='chest',strength='heavy',react='airKnockback',physics='anime',after='near',near=260,special=True)]
# Cú kết K.O.          : [B(x_thua,'idle',after='up',maxWait=4), B(x,'chargedPunch',hit='body',strength='heavy',react='launchUp',physics='anime',force=1.5,big=True,down=True,special=True,after='free'),
#                         B(x,'airJump',chase=True,time=0.6,gap=60,after=0.12), B(x,'airThrow',after=0.75), B(x,'ko',after='land',maxWait=3)]
# ĐỔI ĐÒN (2 người cùng đánh, KHÔNG phải 1 đánh 1 đỡ) — mỗi phim nên có ≥ 3 pha:
#   cùng lúc        : B(x,'roundKick',hit='body',strength='medium',after='land'), B(y,'roundKick',hit='body',strength='medium',**W_)  → 2 chân VA NHAU (clash)
#   đáp trả tức thì : nhịp sau KHÔNG ghi after (mặc định 'contact') → ra đòn ngay khi đòn trước chạm/bị đỡ
#   đánh trả trên không: sau air combo: B(x_bị_tung,'roundKick',hit='chest',strength='medium',react='airKnockback',after='near')
#   THỪA CƠ khi đối thủ ngã: B(x,'airDash',after='free'), B(x,'axeKick',hit='miss',after='land') (bổ xuống, đối thủ lăn tránh) → đối thủ bật dậy phản đòn
#   ít đứng chờ     : đa số strength='medium' (bị trúng thì lộn đáp chân); 'heavy' chỉ ở khoảnh khắc lớn
# Bùng sức (tăng tốc)  : B(x,'overdrive',after='free',speed=1.5,**{'for':10})
# Khoảnh khắc chậm     : B(x,'slowmo',duration=0.15,scale=0.3,after=0.7)
# Khối có sẵn          : knock_rush(x), launch_rush(x), air_clash(x), combo3(x), counter(y), lowhigh(x), standoff()
NAME = 'Tên phim'; TITLE = 'TÊN PHIM'; SUB = 'Chủ đề · 30s'; TARGET = 30
STYLE_RED = 'brawler'; STYLE_BLUE = 'kungfu'; BPM = 150          # a = Đỏ, b = Xanh
ACTS = [
 ('HỒI 1', flat(
   [B(b, 'spinHeelKick', 'mở màn: xoay gót', hit='crossBlock', strength='heavy', after='free')],
 )),
]
