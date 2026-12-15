# So độ mượt và diện tích màu nhân vật giữa các video cùng đoạn.
#   python -X utf8 tools/film/do_muot.py từ_giây số_giây out/a.mp4 out/b.mp4
import sys
import subprocess,imageio_ffmpeg,numpy as np
from PIL import Image,ImageDraw
ff=imageio_ffmpeg.get_ffmpeg_exe();V=sys.argv[3:]
for v in V:
    r=subprocess.run([ff,'-v','error','-ss',sys.argv[1],'-t',sys.argv[2],'-i',v,'-vf','scale=270:480','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,480,270,3);g=a.astype(np.int16)
    blue=(g[...,2]-g[...,0]>70);red=(g[...,0]-g[...,2]>60)&(g[...,0]-g[...,1]>60);m=(blue|red)
    d=np.abs(np.diff(g,axis=0)).mean((1,2,3));print(v,len(a),'doi khung %.2f'%d.mean(),'dien tich mau %.0f'%m.sum((1,2)).mean())
