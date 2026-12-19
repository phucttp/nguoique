"""Từ phim đã dựng ra video đăng được, một lệnh: đo giờ video của từng cú chạm, đặt lại mốc trống và nhạc, dựng trống, xuất hình, lồng tiếng, giải mã thử.
python -X utf8 tools/film/xuat_tap.py tap_2_c out/tap_2_c_ban29.mp4
python -X utf8 tools/film/xuat_tap.py tap_2_c out/x.mp4 --hinh=out/chua_nhac/cu.mp4     chỉ sửa tiếng: dùng lại hình đã xuất, khỏi dựng lại
Thêm --2k: khung 1440×2560, 45 Mbps, để đăng YouTube.
Cần films/<phim>.json, films/<phim>_nhac.json, films/<phim>_trong.json (mẫu: tap_2_c). Mốc trống lấy từ các cú nặng: cú đầu, cú giữa giây 9 tới 13, cú elbowF, cú áp chót, KO. Phim khác khung này thì sửa hàm moc_trong."""
import sys,json,re,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from imageio_ffmpeg import get_ffmpeg_exe
T=Path(__file__).parent
JS='''t=>{const w=new World(parseScript(t)),L=[...w.sc.flow.contacts].sort((a,b)=>a.t-b.t),o=[];let n=0,i=0;while(!w.done&&n<9000){w.tick();n++;while(i<L.length&&w.t>=L[i].t-.005){o.push([+(n/60).toFixed(3),!!(L[i].power==='heavy'||L[i].nang),L[i].part||'']);i++}}return [o,n/60]}'''
def chay(*a):subprocess.run([sys.executable,'-X','utf8',*map(str,a)],check=True)
def moc_trong(ten,C,dai):
    """Giờ video khác giờ kịch bản vì có khựng và quay chậm, nên phải đo lại sau mỗi lần dựng."""
    H=[t for t,nang,_ in C if nang];dau,ko,nen=H[0],H[-1],H[-2];cho=next(t for t,n,p in C if n and p=='elbowF');giua=next(t for t in H if 9<t<13)
    f=Path(f'films/{ten}_trong.json');K=json.loads(f.read_text('utf8'));o=round((ko-dau)*150/240)
    muc=([3,3,2,3,2,3,1,2,3,2,3,3,4,1,2,3,1,2,4,3,4,4]*2)[:o]
    K.update(dai=round(dai+.1,2),dau=dau,ko=ko,o=o,muc=muc,nghi=[[round(a,3),b] for a,b in((giua-.7,giua),(cho-1.2,cho),(nen-.55,nen),(ko-.9,ko))]);f.write_text(json.dumps(K,indent=1),'utf8')
    f=Path(f'films/{ten}_nhac.json');K=json.loads(f.read_text('utf8'));K['doan'][0].update(moc=[ko,ko],den=round(dai,2));K['to'][-1][0]=round(dai,2);f.write_text(json.dumps(K,ensure_ascii=False,indent=1),'utf8')
    print('cú nặng:',H,'| dài',round(dai,2),'|',o,'ô nhịp')
def main():
    A=[x for x in sys.argv[1:] if x[:2]!='--'];ten,ra=A[0],Path(A[1]);hinh=next((x[7:] for x in sys.argv if x[:7]=='--hinh='),None)
    if ra.exists():sys.exit(f'{ra} đã có, chọn tên khác')
    phim=Path(f'films/{ten}.json').resolve();ra.parent.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render');C,dai=g.evaluate(JS,phim.read_text('utf8'));moc_trong(ten,C,dai)
        if not hinh:                                        # bấm đúng nút Xuất của trang như người dùng
            g=b.new_page(accept_downloads=True);E=[];g.on('pageerror',lambda e:E.append(str(e)));g.goto((Path.cwd()/'index.html').as_uri());g.set_input_files('#storyFile',str(phim));g.wait_for_timeout(2500)
            if '--2k' in sys.argv:g.select_option('#optNet',index=1);g.select_option('#optBitrate','45000000')
            with g.expect_download(timeout=560000) as d:g.evaluate("document.getElementById('btnExport').click()")
            hinh=Path('out/chua_nhac')/f'{ra.stem}_goc.mp4';hinh.parent.mkdir(parents=True,exist_ok=True);d.value.save_as(hinh);print('hình:',hinh,E or '')
            if E:sys.exit('trang báo lỗi lúc xuất')
    chay(T/'dung_trong_dan.py',f'films/{ten}_trong.json',json.loads(Path(f'films/{ten}_nhac.json').read_text('utf8'))['doan'][0]['bai'])
    chay(T/'long_nhac.py',phim,f'films/{ten}_nhac.json',hinh,ra,'--khong-mo-dau')
    r=subprocess.run([get_ffmpeg_exe(),'-v','error','-i',str(ra),'-f','null','-'],capture_output=True);print('giải mã:','sạch' if not r.returncode and not r.stderr else r.stderr.decode(errors='replace')[:300])
    print();chay(T/'cham_am.py',phim,ra)
if __name__=='__main__':main()
