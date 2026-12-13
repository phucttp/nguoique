"""Đo chuyển động của phim. Chạy trong thư mục next.

python -I -X utf8 tools/test/do_chuyen_dong.py films/pha_cu_ly_bang.txt "Lệch một nhịp"
Thêm --tu 10 --den 20 để chỉ đo từ giây 10 tới giây 20, --json để lấy số đầy đủ.
Thêm --cau-don để đo bảng theo khung khi dựng bằng câu đòn, --khung 300-599 để chỉ dựng một đoạn.
"""
import argparse
import json
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
MEASURE = """({name,text,from,to,phrases,span}) => {
  let script = SCRIPTS[name];
  if (text != null) {
    let data = text.trimStart().startsWith('{') ? JSON.parse(text) : NextWriter.write(text);
    if (span) data = FrameWriter.slice(data, ...span);
    if (phrases) data.staging = 'phrases';
    script = data.format === 'stickman-next/1' ? NextDirector.compile(data).script : data;
  }
  if (!script) throw Error('Không có phim ' + name);
  return MotionMeter.measure(parseScript(JSON.stringify(script)), from, to ?? Infinity);
}"""


def main():
    ap = argparse.ArgumentParser(description='Đo chuyển động của phim')
    ap.add_argument('films', nargs='+', help='tệp .txt, .md, .json hoặc tên phim có sẵn')
    ap.add_argument('--tu', type=float, default=0)
    ap.add_argument('--den', type=float)
    ap.add_argument('--cau-don', action='store_true')
    ap.add_argument('--khung')
    ap.add_argument('--json', action='store_true')
    args = ap.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel='msedge', headless=True)
        page = browser.new_page()
        page.set_default_timeout(0)
        page.goto((ROOT / 'index.html').as_uri() + '#render')
        for film in args.films:
            path = Path(film)
            text = path.read_text(encoding='utf-8-sig') if path.suffix in ('.txt', '.md', '.json') else None
            r = page.evaluate(MEASURE, {'name': film, 'text': text, 'from': args.tu, 'to': args.den,
                                        'phrases': args.cau_don, 'span': [int(n) for n in args.khung.split('-')] if args.khung else None})
            if args.json:
                print(json.dumps({'film': film, **r}, ensure_ascii=False))
                continue
            print(f"\n{film} · {r['seconds']}s")
            for a in r['actors']:
                print(f"  {a['id']:5} đứng yên {a['still']:5}% · chân trụ trượt {a['slip']:5}% ({a['slipPx']} px/s)"
                      f" · giật {a['snaps']}/s · bùng lực {a['bursts']}/s")
            print(f"  nhịp lệch {r['rhythm']} · đòn {r['strikes']}, có mục tiêu {r['answered']} · kết quả {r['results']}")
            print(f"  cách nhau {r['gap']} px · người cao {r['tall']}% khung · khựng và chậm {r['frozen']}%")
        browser.close()


if __name__ == '__main__':
    main()
