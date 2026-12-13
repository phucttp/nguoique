# Đỏ càng cố bắt kịp Xanh càng hụt hơi. Chỉ khi thôi bắt chước, Đỏ mới đi trước.
NAME = 'Lệch một nhịp'
TITLE = 'LỆCH MỘT NHỊP'
TITLE_FOR = 1.05  # Chữ tan trước khi Xanh lộn ngang qua vùng tiêu đề.
SUB = 'Đỏ và Xanh'
TARGET = 30
STYLE_RED = 'brawler'
STYLE_BLUE = 'kungfu'
BPM = 144
LANDSCAPE = 'grove'


# Giữ cùng dấu hiệu và cùng quãng chuyển động ở cả ba lần để thấy rõ ai đã đổi ý.
def mirror(break_rhythm=False):
    kick = dict(duration=0.78, travel=0.2, approach=False, snap=False)
    ready = [
        B(b, 'pose', 'Xanh nhún', pose='crouch', duration=0.38, cam='pair', after='end'),
        B(a, 'pose', 'Đỏ nhún theo', pose='crouch', duration=0.38, **W_),
    ]
    if break_rhythm:
        return ready + [
            B(a, 'pose', 'Đỏ chủ động đứng thẳng, thả cả hai tay', pose='standRelax',
              duration=1.5, after='end', cue='breakBeat'),
            B(b, 'sideKick', 'Giữa khung chỉ còn khoảng trống', hit='miss', expect='miss', **kick, **W_),
        ]
    return ready + [
        B(b, 'sideKick', 'Hai bàn chân gặp nhau giữa khung', hit='body', expect='clash',
          cue='mirror', after='end', **kick),
        B(a, 'sideKick', 'Đỏ khớp nhịp với Xanh', hit='body', expect='clash', **kick, **W_),
    ]


ACTS = [
    ('GƯƠNG MẶT NƯỚC', flat(
        mirror(),
        [B(b, 'crossOver', 'Xanh vượt lên tán tre rồi đáp phía sau Đỏ', after='free', cam='rise', height=900, gap=260),
         B(a, 'roundKick', 'Đỏ quay lại, Xanh đã lùi rồi', hit='backstep', real=False, expect='dodged', after='land'),
         B(b, 'sideKick', 'Xanh đáp lại đúng lúc Đỏ còn vội', hit='chest', expect='hit',
           strength='medium', react='airKnockback', after='free'),
         B(a, 'run', 'Đỏ lùi vội về vị trí cũ', gap=480, after='up'),
         B(a, 'pose', 'Đỏ trụ lại', pose='standCrouch', duration=0.52, after='end', cam='pair')],
        mirror(),
    )),
    ('CÀNG NHANH CÀNG TRỄ', [
        B(a, 'pose', 'Đỏ khom lưng lấy hơi', pose='chestHold', duration=0.72, after='free'),
        B(b, 'pose', 'Xanh đã đứng thảnh thơi', pose='standRelax', duration=0.72, **W_),
        B(a, 'crossOver', 'Đỏ vọt qua màn sương, lộ ra thác nước', after='end', cam='rise', gap=260, height=1140, landscape='falls'),
        B(b, 'roundKick', 'Xanh đã quay lại chờ sẵn', hit='body', expect='hit', strength='heavy',
          react='launchUp', after='land', cam='stage'),
        B(b, 'airJump', 'Xanh bật lên cùng Đỏ', chase=True, after=0.12),
        B(b, 'roundKick', 'Trên cao Xanh vẫn đi trước', hit='chest', expect='hit',
          strength='medium', react='airKnockback', after='near'),
        B(a, 'lowKick', 'Đỏ vừa đáp đã vội đáp trả, Xanh bật nhảy', hit='jump',
          expect='dodged', strength='light', after='up'),
        B(b, 'crossOver', 'Xanh lặp lại cú lộn đầu phim', after='land', gap=290, height=970, cam='rise'),
        B(a, 'roundKick', 'Đỏ lại trễ đúng một nhịp', hit='backstep', real=False, expect='dodged', after='land'),
        B(b, 'spinHeelKick', 'Đỏ bật ngược về', hit='chest', expect='hit', strength='medium',
          react='airKnockback', after='free'),
        B(a, 'overdrive', 'Đỏ dốc sức đuổi theo', after='up', speed=1.25, cam='stage', **{'for': 2.2}),
        B(a, 'flyingKick', 'Xanh vẫn kịp chặn', hit='crossBlock', expect='block', strength='heavy', after=0.4),
        B(b, 'pushKick', 'Đỏ kiệt sức', hit='body', expect='hit', strength='heavy',
          react='airKnockback', after='free', wait=0.25),
    ]),
    ('ĐỎ CHỌN NHỊP CỦA MÌNH', flat(
        [B(a, 'pose', 'Đỏ gục xuống nhìn mặt nước', pose='kneelDefeat', duration=0.95, after='up'),
         B(b, 'walk', 'Xanh thong thả đi tới', gap=480, duration=1.05, **W_),
         B(a, 'pose', 'Đỏ ôm ngực lấy hơi', pose='chestHold', duration=0.58, after='end', cam='decision'),
         B(b, 'pose', 'Xanh tự tin ngả người chờ', pose='standLean', duration=1.2, **W_),
         B(a, 'pose', 'Đỏ ngẩng lên', pose='standAlert', duration=0.67, after='end', music=0)],
        mirror(break_rhythm=True),
        [B(b, 'pose', 'Xanh chao người rồi nhìn xuống khoảng trống', pose='standOver', duration=0.7, after=0.14),
         B(a, 'step', 'Đỏ đi trước lần đầu tiên', after='end', gap=310, music=3)],
    )),
    ('MẶT NƯỚC LẶNG', [
        B(a, 'chargedPunch', 'Một nhịp duy nhất đưa Xanh lên cao', hit='body', expect='hit',
          strength='heavy', react='launchUp', physics='anime', force=1.5, big=True, down=True,
          special=True, after='end', gap=400, cam='rise'),
        B(a, 'airJump', 'Đỏ theo lên', chase=True, time=0.6, gap=60, after=0.12),
        B(a, 'airThrow', 'Hai bóng cùng rơi xuống mặt nước', after=0.75, cue='splash'),
        B(a, 'ko', 'Đỏ cúi xuống thở, nước lắng dần', after='land', wait=0.3, maxWait=3, cue='exhale', music=0),
    ]),
]
