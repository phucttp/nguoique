"""Đoạn giới thiệu chạy, không chữ: dải trên là Xanh lướt sang phải, dải dưới là Đỏ lướt sang trái, rồi hai dải tách lên xuống để lộ trận đấu.
python -X utf8 tools/film/lam_mo_dau.py out/phim.mp4 out/phim-co-mo-dau.mp4      phim bắt đầu chạy từ giây 0,9 bên dưới hai dải"""
import sys,json,base64,subprocess,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
import lam_bia as B
MO,TONG=56,76                                                             # khung bắt đầu tách, tổng số khung
DAU=B.JS.split('/*VE*/')[0]
JS=DAU+'''
const X0=w.actors.map(a=>a.x),KG=JSON.parse(JSON.stringify(KH)),T=document.createElement('canvas');T.width=W;T.height=H;const t=T.getContext('2d'),ra=u=>1-Math.pow(2,-10*Math.min(1,Math.max(0,u))),vao=u=>{u=Math.min(1,Math.max(0,u));return u*u*u};TR=0;
const Y0=1010,Y1=900;                                                     // đường chia chéo: mép trái, mép phải
const diem=x=>{const p=Orbit.view(w).at(x,0,0),q=TM.transformPoint({x:p.x,y:p.y});return [q.x,q.y]};      // chỗ đứng trên sàn ra điểm ảnh
const FX=[0,400],BE=[[-44,140],[256,544]];let canh=-1;                          // bề ngang người cộng vũ khí, tự canh vào giữa khung
window.diem=diem;window.khung=i=>{if(canh<0)for(canh=0;canh<5;canh++)ve(30);ve(i);return T.toDataURL('image/png')};const ve=i=>{const N=mulberry32(100+i);t.setTransform(1,0,0,1,0,0);t.clearRect(0,0,W,H);
 const mo=vao((i-MO)/(TONG-MO-1)),den=ra((i+4)/30),rung=i>=13&&i<26?(26-i)*.9*(i%2?1:-1):0;
 if(i<MO){t.fillStyle='#070a11';t.fillRect(0,0,W,H);t.lineCap='round';for(let k=0;k<46&&i<22;k++){const y=N()*H,x=N()*W,tren=y<955;t.strokeStyle=tren?'rgba(90,160,255,.35)':'rgba(255,70,100,.35)';t.lineWidth=2+5*N();t.beginPath();t.moveTo(x,y);t.lineTo(x+(tren?1:-1)*(160+300*N()),y);t.stroke()}}
 for(const m of [0,1]){const h=m?1:-1;R=mulberry32(7);E=mulberry32(40+(i>>2));gio=i/60;
  w.cam.zoom=1.32;w.cam.fx=FX[m]+h*((i-30)/60)*88;w.actors.forEach((a,k)=>{a.x=k===m?X0[k]:(k?2600:-2600)});KH.forEach((q,k)=>{for(const j in q)if(j!=='wDir')q[j][0]=KG[k][j][0]+(k===m?0:(k?2100:-2600))});w.cam.fy=0;w.cam.y=0;w.cam.x=0;w.cam.rot=0;render(w,1);if(canh<5)FX[m]+=((diem(BE[m][0])[0]+diem(BE[m][1])[0])/2-540)/1.32;
  t.save();t.translate(h*(1-den)*1150,h*mo*1120+rung);
  t.beginPath();if(m){t.moveTo(-60,Y0);t.lineTo(W+60,Y1);t.lineTo(W+60,H+60);t.lineTo(-60,H+60)}else{t.moveTo(-60,Y0);t.lineTo(W+60,Y1);t.lineTo(W+60,-60);t.lineTo(-60,-60)}t.closePath();t.save();t.clip();
  t.drawImage(mainCtx.canvas,0,(m?1800:885)-diem(X0[m])[1]);      // sàn của mỗi người nằm sát đáy dải, thấy trọn từ đầu tới chân
  const g=t.createLinearGradient(0,m?Y1:0,0,m?H:Y0);g.addColorStop(0,m?'rgba(60,0,14,.42)':'rgba(2,10,26,.5)');g.addColorStop(.4,'rgba(0,0,0,0)');g.addColorStop(1,m?'rgba(16,0,6,.5)':'rgba(4,16,40,.3)');t.fillStyle=g;t.fillRect(-60,-60,W+120,H+120);t.restore();
  t.lineCap='butt';for(const [d,c] of [[26,m?'rgba(255,50,90,.25)':'rgba(70,150,255,.25)'],[9,m?'rgba(255,80,110,.95)':'rgba(110,185,255,.95)']]){t.strokeStyle=c;t.lineWidth=d;t.beginPath();t.moveTo(-60,Y0+h*7);t.lineTo(W+60,Y1+h*7);t.stroke()}t.restore()}
};
const cue=(frame,type,k)=>({frame,type,k,pan:0,w:'staff',seed:frame+3});
const au=await AudioFX.renderOffline([cue(0,'slash',1.3),cue(3,'slash',1.1),cue(13,'slam',1),cue(14,'chuongchua',.9),cue(MO,'slash',1.5)],2.4,48000,null);
const P=new Int16Array(au.length*2);for(let c=0;c<2;c++){const d=au.getChannelData(c);for(let i=0;i<d.length;i++)P[2*i+c]=Math.max(-1,Math.min(1,d[i]))*32767}
let z='';const b8=new Uint8Array(P.buffer);for(let i=0;i<b8.length;i+=8192)z+=String.fromCharCode(...b8.subarray(i,i+8192));return btoa(z)}'''
JS=JS.replace('([phim,chu,KH])=>{','async([phim,chu,KH])=>{',1).replace('MO',str(MO)).replace('TONG',str(TONG))
def lam(phim,ra):
    from imageio_ffmpeg import get_ffmpeg_exe
    with tempfile.TemporaryDirectory() as d:
        d=Path(d)
        with sync_playwright() as p:
            b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((Path.cwd()/'index.html').as_uri()+'#render');g.wait_for_timeout(600)
            (d/'a.pcm').write_bytes(base64.b64decode(g.evaluate(JS,[json.dumps(B.phim),'',B.KHOP])))
            for i in range(TONG):(d/f'{i:03}.png').write_bytes(base64.b64decode(g.evaluate('i=>khung(i)',i).split(',')[1]))
        s=MO/60
        loc=(f'[1:v]setsar=1,tpad=start_mode=clone:start_duration={s}[f];[f][0:v]overlay=eof_action=pass:format=auto,format=yuv420p[v];'
             f'[1:a]adelay={round(s*1000)}:all=1[p];[2:a]volume=.9[q];[p][q]amix=inputs=2:duration=first:normalize=0,alimiter=limit=.94:level=0[a]')
        subprocess.run([get_ffmpeg_exe(),'-v','error','-y','-framerate','60','-i',str(d/'%03d.png'),'-i',phim,'-f','s16le','-ar','48000','-ac','2','-i',str(d/'a.pcm'),'-filter_complex',loc,'-map','[v]','-map','[a]','-r','60',
            '-c:v','h264_nvenc','-pix_fmt','yuv420p','-profile:v','high','-preset','p6','-rc','vbr','-b:v','14M','-maxrate','20M','-bufsize','28M','-c:a','aac','-b:a','192k','-movflags','+faststart',ra],check=True)
    print('xong',ra)
if __name__=='__main__':lam(sys.argv[1],sys.argv[2])
