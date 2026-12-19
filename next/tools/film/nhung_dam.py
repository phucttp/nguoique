import sys,subprocess,base64,numpy as np
from pathlib import Path
from imageio_ffmpeg import get_ffmpeg_exe
goc=Path(sys.argv[1]);ra=Path(sys.argv[2]);R=22050
NHOM={'dam_nhe':([12,13,16,18,23,6],.34),'dam_do':([14,15,17],.24),'dam_nang':([19,37,3,31,11,20],.55)}
def lay(n,d):
    f=next(goc.rglob(f'hit{n:02d}.*'))
    x=np.frombuffer(subprocess.run([get_ffmpeg_exe(),'-v','error','-i',str(f),'-f','f32le','-ac','1','-ar',str(R),'-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    e=np.sqrt(np.convolve(x**2,np.ones(66)/66,'same'));i=max(0,int(np.argmax(e>e.max()*.55))-int(.005*R));x=x[i:i+int(d*R)].copy()
    h=int(.002*R);x[:h]*=np.linspace(0,1,h);h=int(len(x)*.4);x[-h:]*=np.cos(np.linspace(0,np.pi/2,h))**2
    x*=.22/np.sqrt((x[:int(.12*R)]**2).mean());x=np.tanh(x*1.1)/1.1          # cùng độ to ở 0,12 giây đầu, đỉnh nhọn bo lại
    return base64.b64encode((np.clip(x,-.99,.99)*32767).astype('<i2').tobytes()).decode()
o=["'use strict';","// Tiếng đấm đá thu thật, CC0, Independent.nu: https://opengameart.org/content/37-hitspunches","// Cắt sát lúc chạm, cân độ to, mono PCM16LE 22050 Hz. Cách làm trong docs/research/AM_THANH.md","const TIENG_DAM = {"]
for k,(L,d) in NHOM.items():o.append(f"  {k}: [\n"+",\n".join(f"    '{lay(n,d)}'" for n in L)+"\n  ],")
o.append('};');ra.write_text('\n'.join(o)+'\n','utf8',newline='\n');print(ra,ra.stat().st_size)
