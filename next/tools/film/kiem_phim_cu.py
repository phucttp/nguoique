# Sửa la_han_quyen.py, dao_dien.py hay các kho đòn xong thì chạy: ba bộ chiêu dựng lại phải giống hệt bản đang có.
#   python -X utf8 tools/film/kiem_phim_cu.py
import json,sys,subprocess,tempfile
S=tempfile.mkdtemp()
for f in('la_han_quyen','la_han_cuoc','giang_long'):
    subprocess.run([sys.executable,'-X','utf8',f'films/soan/{f}.py',S+'/k.json'],check=True,stdout=subprocess.DEVNULL)
    a,b=[json.load(open(p,encoding='utf8')) for p in(S+'/k.json',f'films/{f}.json')];a.pop('ban');b.pop('ban');print(f,'giống bản cũ' if a==b else 'KHÁC')
