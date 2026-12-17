# Tách rồng lửa từ ảnh mẫu Cái Bang thành hình rời nền trong, nhúng vào js/render/phep_rong.js (data URI, như tach_hinh.py).
#   python -X utf8 tools/film/tach_rong.py [ảnh xem thử.png] [--nguon ảnh.png x0,y0,x1,y1]
# Nền ảnh trắng nên lấy độ đậm màu làm độ đục, rồi lấp kín phần bụng sáng nằm trong viền.
import sys,io,base64
from pathlib import Path
import numpy as np
from scipy import ndimage as N
from PIL import Image,ImageDraw,ImageFilter
G=Path(__file__).resolve().parents[3]/'anh/CaiBang_TayKhong'
A=sys.argv[1:]
if '--nguon' in A:
    i=A.index('--nguon');tep,o,bo=Path(A[i+1]),tuple(map(int,A[i+2].split(','))),[];A=A[:i]
else:tep,o,bo=G/'glc_04.jpg',(452,750,626,872),[[(144,56),(174,40),(174,122),(126,122),(134,96),(144,80)],[(76,14),(106,14),(106,24),(97,36),(76,36)]]
im=Image.open(tep).convert('RGB').crop(o);W,H=im.size;Z=max(1,round(760/W))
che=Image.new('L',(W,H),255)
for p in bo:ImageDraw.Draw(che).polygon(p,fill=0)
to=im.resize((W*Z,H*Z),Image.LANCZOS);r=np.asarray(to,float);che=np.asarray(che.resize(to.size,Image.BICUBIC),float)/255
dam=np.clip((250-r.min(2))/70,0,1)*che                                     # nền trắng: 0, vảy và viền: 1
dac=dam>.75;dac=N.binary_fill_holes(N.binary_closing(dac,iterations=max(1,Z)));nhan,n=N.label(dac)
if n>1:
    cỡ=N.sum(dac,nhan,range(1,n+1));dac=nhan==1+int(np.argmax(cỡ))            # chỉ giữ thân rồng, bỏ lửa vụn rời
a=N.gaussian_filter(dac.astype(float),Z*.35)
r=np.clip((r-128)*1.18+118,0,255)*np.array([1.06,.95,.8])
o2=Image.fromarray(np.dstack([np.clip(r,0,255),a*255]).astype('uint8'),'RGBA').filter(ImageFilter.UnsharpMask(Z,110,1));o2=o2.crop(o2.getchannel('A').point(lambda v:255*(v>20)).getbbox())
b=io.BytesIO();o2.save(b,'WEBP',quality=92);print('rong',o2.size,len(b.getvalue())//1024,'KB')
js=Path(__file__).resolve().parents[2]/'js/render/phep_rong.js'
js.write_text("'use strict';\n// Máy sinh từ tools/film/tach_rong.py, đừng sửa tay. Hình lấy từ anh/CaiBang_TayKhong.\nif (typeof PHEP_HINH !== 'undefined') PHEP_HINH.rong = 'data:image/webp;base64,"+base64.b64encode(b.getvalue()).decode()+"';\n",encoding='utf8',newline='\n')
if A:
    n=Image.new('RGB',(o2.width+20,o2.height+20),(18,34,40));n.paste(o2,(10,10),o2);n.save(A[0])
