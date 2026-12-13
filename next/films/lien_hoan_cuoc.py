# Phim: LIÊN HOÀN CƯỚC (v2) — lật kèo, ĐỔI ĐÒN LIÊN TỤC (2 người cùng đánh), đá kiếm hiệp, dao từ trời.
# Chạy: python -I -X utf8 tools/film/phim.py films/lien_hoan_cuoc.py
NAME = 'Liên hoàn cước (v2)'; TITLE = 'LIÊN HOÀN CƯỚC'; SUB = 'Lật kèo · 45s'; TARGET = 45
STYLE_RED = 'brawler'; STYLE_BLUE = 'kungfu'; BPM = 165
# Nguyên tắc nhịp: đòn đáp trả mặc định after='contact' (ra ngay khi đòn trước chạm) · with=True = CÙNG LÚC (đổi đòn / va chân)
# · đa số strength='medium' (bị trúng thì lộn đáp chân, không nằm) · chỉ ngã thật ở khoảnh khắc lớn.
ACTS = [
 ('MỞ MÀN – VA CHẠM NGAY', flat(
   [B(b, 'spinHeelKick', 'Xanh lao vào xoay gót ngay giây đầu → Đỏ đỡ chéo', hit='crossBlock', strength='heavy', after='free'),
    B(a, 'roundKick', 'Đỏ đáp đất đá trả ngay', hit='body', strength='medium', after='land'),
    B(b, 'roundKick', '↔ Xanh đá CÙNG LÚC — cả 2 cùng trúng, cùng bật lùi', hit='body', strength='medium', **W_)],
 )),
 ('HỒI 1 – ĐỔI ĐÒN LIÊN TỤC', flat(
   [B(a, 'jab', 'Đỏ áp vào đấm thăm dò → Xanh gạt', hit='parry', strength='light', after='free'),
    B(b, 'lowKick', 'Xanh phản ngay: quét chân → Đỏ bật nhảy', hit='jump', strength='light'),
    B(a, 'axeKick', 'Đỏ đáp xuống BỔ CHÂN → Xanh đỡ chéo', hit='crossBlock', strength='heavy', after='land'),
    B(b, 'spinSweep', 'Xanh hạ thấp TẢO ĐỊA TRÚNG chân', hit='legs', strength='medium'),
    B(a, 'sideKick', 'Đỏ đá ngang trả', hit='chest', strength='medium', after='free'),
    B(b, 'sideKick', '↔ cùng đá ngang: 2 bàn chân VA NHAU, cả 2 trượt lùi', hit='block', strength='medium', **W_)],
   [B(b, 'butterflyKick', 'Xanh ĐÁ BƯỚM lao tới TRÚNG → Đỏ lộn đáp chân', hit='chest', strength='medium', react='airKnockback', after='free'),
    B(a, 'divingKick', 'Đỏ vừa đáp PHI CƯỚC CHÚC lao lại → Xanh đỡ chéo', hit='crossBlock', strength='heavy', after='up', maxWait=3)],
   [B(b, 'lowKick', 'Xanh đá quét', hit='legs', strength='light', after='free'),
    B(a, 'spinThrow', 'Đỏ CHỘP được, XOAY VÒNG QUĂNG văng', after='free')],
 )),
 ('HỒI 2 – ĐÁNH NHAU TRÊN KHÔNG', flat(
   [B(a, 'airDash', 'Đỏ THỪA THẮNG phụt lao tới ngay', after='free'),
    B(a, 'axeKick', 'Đỏ BỔ CHÂN xuống chỗ Xanh đang nằm → Xanh lăn tránh trong gang tấc', hit='miss', strength='heavy', after='land', maxWait=3),
    B(b, 'whirlwindKick', 'Xanh bật lên TOÀN PHONG CƯỚC phản đòn TRÚNG → Đỏ lộn đáp chân', hit='face', strength='medium', react='airKnockback')],
   [B(b, 'lowKick', 'Xanh dồn tiếp: quét chân', hit='legs', strength='light', after='free'),
    B(b, 'roundKick', 'ĐÁ HẤT TUNG Đỏ lên', hit='body', strength='heavy', react='launchUp', after='end'),
    B(b, 'airJump', 'bật lên đuổi theo', chase=True, after=0.12),
    B(b, 'roundKick', 'đá vòng trên không', hit='chest', strength='medium', after='near'),
    B(a, 'roundKick', 'Đỏ lấy lại thăng bằng ĐÁ TRẢ GIỮA KHÔNG → Xanh văng, cả 2 đáp xuống', hit='chest', strength='medium', react='airKnockback', after='near')],
   [B(a, 'airDash', 'Đỏ đáp xuống phụt lao lên lại', after='up', maxWait=3),
    B(b, 'splitKick', 'Xanh ĐÁ CHẺ ĐÔI đón đầu → Đỏ đỡ', hit='crossBlock', strength='heavy', after='near', near=300)],
   [B(b, 'stalkJump', 'Xanh đạp thân trúc bật ngược', after='up', maxWait=4),
    B(b, 'flyingKick', 'FLYING SIDE KICK TRÚNG → Đỏ văng gãy trúc', hit='chest', strength='heavy', react='airKnockback', physics='anime', after='near', near=260, special=True),
    B(a, 'slowmo', 'Đỏ nằm gục — tưởng hết', duration=0.12, scale=0.3, after=0.6)],
 )),
 ('HỒI 3 – NỔI GIẬN LẬT KÈO', flat(
   [B(a, 'overdrive', 'Đỏ GƯỢNG DẬY, BÙNG SỨC', after='up', maxWait=4, speed=1.5, **{'for': 14})],
   [B(b, 'kick540', 'Xanh lao vào ĐÁ XOAY 540 kết liễu → Đỏ CHẶN', hit='crossBlock', strength='heavy', after='free'),
    B(a, 'roundKick', 'Đỏ đá trả TRÚNG', hit='body', strength='medium'),
    B(b, 'spinHeelKick', 'Xanh xoay gót → Đỏ cúi né', hit='duck', strength='heavy'),
    B(a, 'shoulderThrow', 'Đỏ CHỤP CHÂN, QUĂNG QUA VAI', after='free'), B(a, 'slowmo', '', duration=0.1, scale=0.3, after=0.4)],
 )),
 ('HỒI 4 – DAO TỪ TRỜI RƠI XUỐNG', flat(
   [B(b, 'weaponDrop', '2 CON DAO rơi xoay từ trời ngay lúc Xanh lộn dậy — mỗi người chụp 1 cây', weapon='knife', after='free'),
    B(b, 'nSlash', 'Xanh chém ngang', hit='nGuard', strength='medium', after=0.9),
    B(a, 'nSlash', '↔ Đỏ chém CÙNG LÚC — 2 lưỡi dao VA NHAU tóe lửa', hit='nGuard', strength='medium', **W_),
    B(a, 'nBackSlash', 'Đỏ chém trái tay → Xanh nghiêng né', hit='slip', strength='medium', after='free'),
    B(b, 'nStab', 'Xanh đâm trả → Đỏ chặn', hit='nGuard', strength='heavy'),
    B(a, 'nRising', 'Đỏ chém hất TRÚNG', hit='body', strength='medium'),
    B(b, 'spinSweep', 'Xanh TẢO ĐỊA quét chân TRÚNG', hit='legs', strength='medium'),
    B(a, 'nSlash', 'Đỏ chém → Xanh lùi tránh', hit='backstep', strength='heavy', after='free'),
    B(b, 'nStab', 'Xanh đâm TRÚNG ngực', hit='chest', strength='medium'),
    B(a, 'nSlash', 'Đỏ chém trả → Xanh CHẶN, cả 2 bật lùi', hit='nGuard', strength='heavy', after='free')],
 )),
 ('HỒI 5 – CÚ KẾT', flat(
   [B(a, 'chargedPunch', 'ĐẤM TỤ LỰC VÀO BỤNG — HẤT LÊN TRĂNG', hit='body', strength='heavy', react='launchUp', physics='anime', force=1.5, big=True, down=True, special=True, after='free', gap=240),
    B(a, 'airJump', 'bật vút lên', chase=True, time=0.6, gap=60, after=0.12),
    B(a, 'airThrow', 'chộp giữa trời, NỆN XUỐNG NƯỚC', after=0.75),
    B(a, 'ko', 'K.O. — Đỏ thở dốc', after='land', maxWait=3)],
 )),
]
