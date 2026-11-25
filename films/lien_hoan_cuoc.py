# Phim: LIÊN HOÀN CƯỚC (v2) — lật kèo. Chạy: python -I -X utf8 tools/phim.py films/lien_hoan_cuoc.py
NAME = 'Liên hoàn cước (v2)'; TITLE = 'LIÊN HOÀN CƯỚC'; SUB = 'Lật kèo · 30s'; TARGET = 30
STYLE_RED = 'brawler'; STYLE_BLUE = 'kungfu'; BPM = 160
ACTS = [   # LẬT KÈO: Xanh áp đảo → Đỏ tưởng gục → nổi giận quật ngược → K.O. (giữ người xem tới giây cuối)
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
