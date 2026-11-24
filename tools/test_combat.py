# Chạy bộ test combat (js/combat/tests.js) + audit hồi quy các kịch bản bằng Edge headless.
#   python -I -X utf8 tools/test_combat.py            → test all + audit mọi kịch bản
#   python -I -X utf8 tools/test_combat.py P1         → chỉ test phase 1
#   python -I -X utf8 tools/test_combat.py P1 --no-audit
import subprocess, sys, re, html, os, tempfile, urllib.parse
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
URL = "file:///" + ROOT.replace("\\", "/") + "/index.html#"
PROF = os.path.join(tempfile.gettempdir(), "stickman_edge_prof")   # profile riêng: không đụng Edge đang mở
SCRIPTS = ["Tháp nước", "Phản đòn", "Thư viện tư thế", "Xanh vs Đỏ (storyboard)", "Rừng tre đại chiến",
           "CMU đối kháng", "Đối đầu sân thượng (CMU)", "Cuồng chiến", "Demo vật lộn (v2)", "Demo vật lý (v2)", "Cuồng chiến (v2)", "Demo thư viện (v2)", "Demo kiếm (v2)", "Cuồng chiến kiếm (v2)"]

def dump(hash_, budget=20000):
    for _ in range(3):                                         # Edge headless thỉnh thoảng treo → thử lại
        try:
            r = subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={PROF}",
                                f"--virtual-time-budget={budget}", "--dump-dom", URL + hash_],
                               capture_output=True, text=True, encoding="utf8", timeout=240)
        except subprocess.TimeoutExpired:
            continue
        t = re.search(r"<title>(.*?)</title>", r.stdout)
        s = re.search(r'id="status"[^>]*>(.*?)</', r.stdout, re.S)
        if t and s: return t.group(1), html.unescape(s.group(1))
    return None, None

args = [a for a in sys.argv[1:] if not a.startswith("--")]
flt = args[0] if args else "all"
# 'all' → chạy theo từng nhóm (1 trang quá nhiều test sẽ vượt giờ của Edge headless), cộng kết quả
groups = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "TD", "WP", "ACC"] if flt == "all" else [flt]
tp = tt = 0; ok = True; lines = []
for g in groups:
    title, out = dump(f"test={g}", budget=60000)
    m = title and re.match(r"TEST (\d+)/(\d+)", title)
    if not m:
        ok = False; lines.append(f"NHÓM {g}: KHÔNG CHẠY ĐƯỢC TEST"); continue
    tp += int(m.group(1)); tt += int(m.group(2)); ok = ok and m.group(1) == m.group(2)
    lines.append(out.split("\n", 1)[1] if "\n" in out else "")
print(f"TEST {tp}/{tt} đạt")
print("\n".join(l for l in lines if l))
# kiểm tra giao diện: trình duyệt kỹ thuật mở + xem trước nạp được vào trình phát
def ui_check():
    for _ in range(3):
        try:
            r = subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={PROF}", "--virtual-time-budget=4000", "--dump-dom", URL + "tech=kick540"],
                               capture_output=True, text=True, encoding="utf8", timeout=90)
        except subprocess.TimeoutExpired:
            continue
        d = r.stdout
        if 'id="status"' not in d: continue
        st = re.search(r'id="status"[^>]*>(.*?)</', d, re.S)
        return 'id="techPanel"' in d and 'id="tbTech"' in d and st and "Đã nạp" in html.unescape(st.group(1)), html.unescape(st.group(1)) if st else "-"
    return False, "không chạy được"
uok, umsg = ui_check()
print(f"\n== UI trình duyệt kỹ thuật: {'PASS' if uok else 'FAIL'} · {umsg}")
ok = ok and uok
if "--no-audit" not in sys.argv:
    print("\n== AUDIT hồi quy ==")
    for name in SCRIPTS:
        t, s = dump("script=" + urllib.parse.quote(name) + "&audit")
        print(f"{name}: {t or 'treo/không chạy'}")
sys.exit(0 if ok else 1)
