# Tách hổ thần từ ảnh mẫu của người dùng thành hình rời có nền trong, nhúng vào js/render/phep_hinh.js (data URI để canvas không bị khóa khi mở bằng file://).
#   python -X utf8 tools/film/tach_hinh.py [ảnh xem thử.png]
import sys,io,base64
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
G=Path(__file__).resolve().parents[3]/'anh/ThieuLam/LaHanQuyen';K=1752/1050;Z=3
# đường viền tính trên ô cắt phóng 4 lần; mo: (từ, tới) phần bên trái tan dần vào lửa
HINH=dict(
 ho=dict(tep='Gemini_Generated_Image (8).png',o=(735,920,930,1045),mo=(0,330),vien=[(0,208),(30,205),(200,165),(290,145),(340,105),(420,82),(500,94),(610,112),(700,152),(795,192),(803,170),(822,162),(850,190),(863,235),(890,270),(910,305),(910,335),(935,375),(942,415),(930,445),(900,460),(885,498),(865,495),(858,462),(830,458),(822,495),(805,490),(806,455),(792,452),(782,500),(785,528),(822,520),(850,545),(900,580),(950,625),(990,670),(1040,690),(1065,720),(1071,760),(1060,790),(1045,775),(1018,801),(1000,765),(960,786),(945,755),(900,728),(865,690),(840,665),(770,650),(700,635),(640,590),(600,553),(555,555),(620,600),(670,650),(720,675),(760,695),(771,740),(771,788),(745,770),(722,780),(710,830),(690,800),(650,800),(632,830),(612,800),(585,775),(570,730),(530,695),(450,680),(370,650),(340,625),(287,603),(292,575),(220,565),(170,540),(100,510),(30,495),(0,490)]),
 dauho=dict(tep='Gemini_Generated_Image_shulkoshulkoshul (4).png',o=(212,695,345,805),mo=(130,290),vien=[(105,188),(230,165),(227,125),(245,97),(300,107),(360,124),(430,114),(431,80),(450,70),(500,92),(545,122),(620,152),(690,177),(716,205),(722,235),(780,265),(830,302),(839,330),(834,380),(808,405),(795,440),(770,478),(758,440),(735,438),(727,455),(690,495),(684,420),(655,448),(634,490),(640,545),(655,590),(680,570),(699,548),(699,580),(690,610),(691,640),(660,688),(620,699),(562,703),(570,685),(522,668),(515,630),(490,605),(440,600),(370,625),(312,660),(300,698),(215,734),(130,735),(150,600),(130,500),(135,400),(130,300)]))
ra={}
for ten,h in HINH.items():
    i=Image.open(G/h['tep']).convert('RGB').crop([int(v*K) for v in h['o']]);W,H=i.size
    M=Image.new('L',(W*4,H*4));ImageDraw.Draw(M).polygon(h['vien'],fill=255);M=M.filter(ImageFilter.GaussianBlur(2.2)).resize((W*Z,H*Z),3)
    a=np.asarray(M,float)/255;x=np.linspace(0,W*4,W*Z)[None,:];t=np.clip((x-h['mo'][0])/(h['mo'][1]-h['mo'][0]),0,1);a=a*(t*t*(3-2*t))
    to=i.resize((W*Z,H*Z),3).filter(ImageFilter.UnsharpMask(3,90,2));r=np.asarray(to,float)
    r=r*np.array([1.03,.97,.86]);r=np.clip((r-128)*1.1+126,0,255)                         # nền đêm: ấm và đậm hơn bản nền trắng
    o=Image.fromarray(np.dstack([r,a*255]).astype('uint8'),'RGBA');o=o.crop(o.getbbox());b=io.BytesIO();o.save(b,'WEBP',quality=92);ra[ten]=(o,b.getvalue());print(ten,o.size,len(b.getvalue())//1024,'KB')
js=Path(__file__).resolve().parents[2]/'js/render/phep_hinh.js'
js.write_text("'use strict';\n// Máy sinh từ tools/film/tach_hinh.py, đừng sửa tay. Hình lấy từ anh/ThieuLam/LaHanQuyen.\nconst PHEP_HINH = {\n"+''.join(f"  {t}:'data:image/webp;base64,{base64.b64encode(b).decode()}',\n" for t,(o,b) in ra.items())+'};\n',encoding='utf8',newline='\n')
if len(sys.argv)>1:
    n=Image.new('RGB',(1000,1150),(18,34,40));y=10
    for o,_ in ra.values():n.paste(o,(10,y),o);y+=o.height+10
    n.save(sys.argv[1])
