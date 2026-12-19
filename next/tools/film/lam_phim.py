"""Một lệnh từ bản soạn tới bảng chấm: dựng, canh điểm chạm, soi lỗi cũ, phát thử, đo sàn, chấm luật, so với lần trước.
python -X utf8 tools/film/lam_phim.py dai_chien_60                    films/soan/dai_chien_60.py -> films/dai_chien_60.json
python -X utf8 tools/film/lam_phim.py dai_chien_60 --dai chan_da_van_phat,trich_tinh_quat_khong     thêm dải 16 khung của từng chiêu (tên lấy ở danh sách `so`)
python -X utf8 tools/film/lam_phim.py dai_chien_60 --gemini           thêm: gửi kịch bản và ảnh cho Gemini phê bình
Kết quả nằm ở out/phong-phim/. Không commit, không xuất mp4: hai việc đó chờ người dùng duyệt."""
import sys,json,re,shutil,subprocess,time,os
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
sys.stdout.reconfigure(line_buffering=True)      # ghi ra tệp thì vẫn thấy tiến độ ngay
GOC=Path(__file__).resolve().parents[2];os.chdir(GOC);T='tools/film/';RA=Path('out/phong-phim');RA.mkdir(parents=True,exist_ok=True)
def chay(*a,**k):
    r=subprocess.run([sys.executable,'-X','utf8',*map(str,a)],capture_output=True,text=True,encoding='utf8',**k);return r.returncode,(r.stdout+r.stderr).strip()
def dung(x):print('DỪNG:',x);sys.exit(1)
def chinh():
    A=sys.argv[1:];ten=A[0];so=Path(f'films/soan/{ten}.py');F=Path(f'films/{ten}.json');t0=time.time()
    if not so.exists():dung(f'không thấy {so}')
    m,o=chay(so,RA/'_thu.json')
    if m:dung('dựng phim lỗi\n'+o[-900:])
    m,o=chay(T+'chinh_cham_chieu.py',so,F,6,'--lai')
    if m:dung('canh điểm chạm lỗi\n'+o[-900:])
    print(f'dựng và canh xong, {time.time()-t0:.0f} giây')
    m1,o1=chay(T+'soi_json.py',F);print('\n# Soi lỗi cũ\n'+'\n'.join(q for q in o1.splitlines() if not q.startswith('ĐẠT')) or '');print('  sạch' if not m1 else '')
    with ThreadPoolExecutor(3) as P:
        a,b,c=[P.submit(chay,T+t,F) for t in('phat_thu.py','do_san.py','phe_binh.py')];(m2,o2),(m3,o3),(m4,o4)=a.result(),b.result(),c.result()
    print('\n# Phát thử như người xem\n'+o2[-700:]);print('\n# Khớp chìm sàn\n'+o3[-400:])
    if m4:dung('chấm luật lỗi\n'+o4[-900:])
    D={q[1]:(q[0],q[2].strip()) for q in re.findall(r'^(PASS|REJECT|không đo được) +(\w\d)(.*)$',o4,re.M)};N=RA/f'diem_{ten}.json';cu=json.loads(N.read_text(encoding='utf8')) if N.exists() else {}
    m5,o5=chay(T+'do_dang.py',F);print('\n# Hình thể, lưng, cờ kẹt\n'+o5[-700:])
    m6,o6=chay(T+'do_lac.py',F);print('\n# Tay lắc thừa (không phải đánh, đỡ, nắm)\n'+o6[-300:])
    m7,o7=chay(T+'cham_am.py',F);print('\n# Tiếng đòn so với tập 2, chưa có nhạc\n'+'\n'.join(q for q in o7.splitlines() if 'COI LẠI' in q or 'SÁNG TẠO' in q or q[:4] in('ĐIỂM','Kỹ t') or 'coi lại:' in q or 'Error' in q))
    print('\n# Luật trong DIRECTOR_BIBLE')
    for ma,(kq,chu) in D.items():
        x=cu.get(ma);doi='' if not x or x[0]==kq else f'   <- lần trước {x[0]}'
        if kq!='PASS' or doi:print(f'{kq:7} {ma} {chu}{doi}')
    print(o4.splitlines()[-1].split('|')[0]);N.write_text(json.dumps(D,ensure_ascii=False,indent=1),encoding='utf8')
    anh=[]
    if '--dai' in A:
        K={q['khoa'].split('#')[0]:q for q in json.loads(F.read_text(encoding='utf8'))['so']}
        for k in A[A.index('--dai')+1].split(','):
            if k not in K:print('không có chiêu',k,'| có:',', '.join(K));continue
            m,o=chay(T+'dai_khung.py',F,k,round(K[k]['t0']+.05,2),round(K[k]['t1'],2),16);anh.append(f'{k}_day.jpg');print('dải khung:',RA/anh[-1] if not m else o[-300:])
    if '--gemini' in A:gemini(ten,anh)
    print(f'\nxong, {time.time()-t0:.0f} giây. Xem: index.html, Ctrl+F5, Mở tệp, {F}')
    sys.exit(bool(m1 or m2))
def gemini(ten,anh):
    agy=shutil.which('agy') or next((str(p) for p in Path(os.environ.get('LOCALAPPDATA','.')).glob('Microsoft/WinGet/Packages/Google.AntigravityCLI*/agy.exe')),None)
    if not agy:print('không thấy agy, bỏ qua Gemini');return
    shutil.copy('docs/guides/DIRECTOR_BIBLE.md',RA);L=sorted(p.name for p in RA.glob(f'pb_{ten}_*.jpg'))+anh
    de=f"""CHỈ dùng công cụ đọc tệp, KHÔNG chạy lệnh shell, KHÔNG sửa tệp. Mọi tệp nằm trong thư mục hiện tại, làm đúng thứ tự:
1. Đọc hết DIRECTOR_BIBLE.md. Từ lúc này bạn là nhà phê bình và đạo diễn hành động có mười năm kinh nghiệm phim đánh nhau ngắn, đúng như mục Vai trong đó.
2. Đọc hết pb_{ten}.md: bảng số mỗi giây, kết quả luật [MÁY] và kịch bản từng nhịp.
3. Mở đủ các ảnh: {', '.join(L)}. Khung đọc từ trái sang phải, trên xuống dưới.
Trả lời hai phần, mọi giây ghi theo giờ video. A. Phê bình kịch bản: cung truyện, nhịp thừa, nhịp thiếu nguyên nhân, hai nhịp liền nhau giống nhau, ai thắng có lý do gài trước chưa. B. Phê bình hình theo Mẫu trả lời ở cuối DIRECTOR_BIBLE.md.
Phải nối được kịch bản, ảnh và bảng số. Chỉ nói điều thấy rõ, không khen xã giao. Tiếng Việt dễ hiểu, dưới 1000 chữ."""
    try:r=subprocess.run([agy,'-p',de,'--print-timeout','9m'],cwd=RA,stdin=subprocess.DEVNULL,capture_output=True,text=True,encoding='utf8',timeout=600)
    except subprocess.TimeoutExpired:print('Gemini quá 10 phút, bỏ qua');return
    p=RA/f'gemini_{ten}_{time.strftime("%y%m%d_%H%M")}.md';p.write_text(r.stdout,encoding='utf8');print('\n# Gemini ->',p,'\n'+(r.stdout or r.stderr[-400:]))
if __name__=='__main__':
    if len(sys.argv)<2:print(__doc__);sys.exit(1)
    chinh()
