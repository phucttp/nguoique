"""Ảnh bìa dọc 1080x1920 dựng bằng chính engine: hai người đứng thẳng cầm vũ khí, trăng, khí côn vàng, khí độc, vệt mực.
python -X utf8 tools/film/lam_bia.py out/bia.png ["DÒNG CHỮ 1|DÒNG CHỮ 2"]     không ghi chữ thì bìa không chữ"""
import sys,json,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
D=dict
XANH=D(x=0,y=0,H=128,l=.1,hd=0,hF=[92,30],hB=[-30,-20],w=.62,g='giua',fF=[168,0],fB=[-172,0],f=1,r=0,q=0,z=0,face='angry')
DO=D(x=500,y=0,H=92,l=.86,hd=-.5,hF=[-120,-30],hB=[96,128],w=-3.7,v=-2.6,fF=[128,0],fB=[-196,0],f=-1,r=0,z=0,face='angry')
phim=D(title='',titleFor=0,duration=3,fps=60,soft=True,scene='bamboo',landscape='court',combat='v2',pace='duel',physics='cinematic',open=True,
 actors=[D(id='a',weapon='staff',color='#459dff',x=0,y=1400,style='brawler'),D(id='b',weapon='knife',color='#ff4368',x=500,y=1400,style='blade')],events=[],
 flow=D(contacts=[],cues=[],throws=[],a=[D(XANH,t=0),D(XANH,t=3)],b=[D(DO,t=0),D(DO,t=3)],lens=[D(t=0,yaw=.12,pitch=.15,zoom=1,focus=.5),D(t=3,yaw=.12,pitch=.15,zoom=1,focus=.5)],
  gon=True,lien=True,motdao=['b'],ruc=True,blade=D(b=212),sect=D(a='thieulam',b='tinhtuc'),tall=D(steady=True,side=530,min=.58,max=1.5,cao=430),softSpine=True,feel=True,bulk=D(a=1.24,b=.96),upright=D(a=.5)))
# Khớp đặt tay cho tấm bìa: engine luôn nắn tay cầm vũ khí theo luật đánh nhau nên không ra được thế đứng nghiêm. Gốc: x như phim, y là độ cao so với sàn (âm là lên).
KHOP=[D(pelvis=(0,-222),neck=(2,-372),shoulder=(2,-362),head=(8,-446),shoulderF=(20,-360),shoulderB=(-16,-360),elbowF=(62,-274),handF=(138,-304),elbowB=(-56,-277),handB=(-64,-192),kneeF=(30,-113),footF=(44,0),kneeB=(-26,-113),footB=(-44,0),wDir=(0,-1)),
 D(pelvis=(500,-222),neck=(498,-372),shoulder=(498,-362),head=(492,-446),shoulderF=(480,-360),shoulderB=(516,-360),elbowF=(446,-277),handF=(386,-218),elbowB=(546,-274),handB=(542,-188),kneeF=(470,-113),footF=(456,0),kneeB=(526,-113),footB=(544,0),wDir=(-.5,.866))]
JS='''([phim,chu,KH])=>{const w=new World(parseScript(phim));buildVignette?.();while(w.t<1.5)w.tick();w.particles=[];
let R=mulberry32(7),E=mulberry32(9),TR=1,gio=0;const goc=Orbit.draw;
const dia=(x,y,r,m,k)=>{const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${m},${k})`);g.addColorStop(1,`rgba(${m},0)`);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)};
const man=f=>{ctx.save();ctx.setTransform(1,0,0,1,0,0);f();ctx.restore()};
// nét cọ cong: nhiều sợi mảnh, đầu đậm đuôi khô
const co=(x,y,rx,ry,a0,a1,day,m,k,n=26)=>{if(!TR)return;ctx.save();ctx.lineCap='round';for(let i=0;i<n;i++){const u=(i/(n-1)-.5)*day,d=R()*.5,e=R()*.45,L=(a1-a0);ctx.strokeStyle=`rgba(${m},${k*(.35+.65*R())})`;ctx.lineWidth=day/n*(1+1.6*R());ctx.beginPath();ctx.ellipse(x,y,rx+u,ry+u*.42,0,a0+L*d*.25,a1-L*e,L<0);ctx.stroke()}ctx.restore()};
const set=(A,B,n,bien,m,day,k)=>{const P=[];for(let i=0;i<=n;i++){const u=i/n,s=Math.sin(u*Math.PI)*bien*(E()-.5)*2,dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1;P.push([A.x+dx*u-dy/L*s,A.y+dy*u+dx/L*s])}for(const [r,c,a] of [[day*5,m,.16*k],[day*2.2,m,.5*k],[day*.8,'255,250,225',k]]){ctx.strokeStyle=`rgba(${c},${a})`;ctx.lineWidth=r;ctx.lineJoin='round';ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(...p):ctx.moveTo(...p));ctx.stroke()}};
Orbit.draw=(w,V,J)=>{const M=ctx.getTransform();window.TM=M;J=J.map((j,i)=>{const o={...j};for(const k in KH[i]){const [x,y]=KH[i][k];o[k]=k==='wDir'?{x,y}:{...o[k],x,y:w.sc.ground+y}}return o});w.actors.forEach(a=>{a.spine=0;a._grip=null;if(a.weapon==='staff'){a._len=223;a._slide=88}a.tail=null;a.wtr=[];a.wtrB=[];a.ghosts=[];a.smear=[];a.lhist=[]});const [a,b]=w.actors,pa=V.at(a.x,0,0),pb=V.at(b.x,0,0);
 if(TR)man(()=>{ctx.globalCompositeOperation='lighter';dia(690,560,620,'150,190,215',.5);ctx.globalCompositeOperation='source-over';const m=ctx.createRadialGradient(640,500,20,690,560,186);m.addColorStop(0,'#fdfdf2');m.addColorStop(.75,'#dfe6e2');m.addColorStop(1,'#b4c4c8');ctx.fillStyle=m;ctx.beginPath();ctx.arc(690,560,186,0,TAU);ctx.fill();ctx.save();ctx.clip();for(let i=0;i<34;i++){const q=8+38*R()*R();ctx.fillStyle=`rgba(120,140,150,${.07+.12*R()})`;ctx.beginPath();ctx.ellipse(510+360*R(),380+360*R(),q*1.2,q,R()*3,0,TAU);ctx.fill()}ctx.restore();
 ctx.fillStyle='rgba(14,34,30,.95)';for(let i=0;i<16;i++){const x=840+60*R(),y=400+300*R(),n=2.5+1.1*R(),L=80+70*R();ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(x+Math.cos(n)*L*.5-8,y+Math.sin(n)*L*.5-12,x+Math.cos(n)*L,y+Math.sin(n)*L);ctx.quadraticCurveTo(x+Math.cos(n)*L*.5+6,y+Math.sin(n)*L*.5+8,x,y);ctx.fill()}
 ctx.globalCompositeOperation='lighter';ctx.save();ctx.translate(540,1440);ctx.scale(1,.3);dia(0,0,620,'130,160,165',.4);ctx.restore()});
 const r=Orbit.draw;Orbit.draw=goc;
 ctx.save();co(pb.x+20,pb.y-120,330,250,-2.5,1.5,74,'8,6,12',.5);ctx.globalCompositeOperation='lighter';dia(pa.x,pa.y-180,330,'70,140,255',.2);dia(pb.x,pb.y-120,300,'255,50,80',.18);ctx.restore();
 goc(w,V,J);Orbit.draw=r;
 const G=weaponGeom(a,J[0]),K=weaponGeom(b,J[1]),on=(g,s)=>{const p=g.at(s);return V.at(p.x,V.g-p.y,0)};
 ctx.save();ctx.globalCompositeOperation='lighter';
 const s0=G.D.seg.from,s1=G.D.seg.to;for(let i=0;i<5;i++){const u=s0+(s1-s0)*(.02+.16*i),v=u+(s1-s0)*(.22+.1*R());set(on(G,u),on(G,Math.min(v,s1)),TR?12:7,26,'255,176,50',TR?2.4:1.6,TR?.72:.4)}
 const T=on(G,s1),U=on(G,s0);dia(T.x,T.y,60,'255,190,70',.5);dia(U.x,U.y,70,'255,170,60',.35);
 for(let i=0;i<7;i++){const p=on(K,K.D.seg.to*(.2+.13*i));dia(p.x,p.y,60,i%2?'90,255,120':'170,70,255',.3)}
 co(pa.x-10,pa.y-30,290,74,.1,3.5,44,'90,170,255',.34);co(pb.x,pb.y-26,270,66,-.3,2.6,38,'255,70,100',.3);
 for(let i=0;i<60;i++){const q=i%2?pa:pb,x=q.x+(R()-.5)*560,y=q.y-((R()*R()*560+gio*(60+90*R()))%620),s=1.5+3.5*R();dia(x,y,s*2.2,i%2?'255,190,90':'255,80,80',.7)}
 ctx.restore();
 ctx.save();co(pb.x+25,pb.y-135,330,255,.1,1.7,84,'6,5,10',.8);co(pa.x-30,pa.y-230,330,250,3.3,4.9,30,'225,235,240',.2);ctx.restore()};
/*VE*/render(w,1);
man(()=>{const g=ctx.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(2,6,12,.55)');g.addColorStop(.3,'rgba(2,6,12,0)');g.addColorStop(.78,'rgba(2,6,12,0)');g.addColorStop(1,'rgba(2,6,12,.6)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
 if(chu){const L=chu.split('|');ctx.textAlign='center';ctx.lineJoin='round';L.forEach((s,i)=>{let z=150;do{z-=4;ctx.font=`900 ${z}px Impact,"Segoe UI Black",sans-serif`}while(ctx.measureText(s).width>W*.86);const y=180+i*150;ctx.lineWidth=26;ctx.strokeStyle='rgba(4,6,12,.92)';ctx.strokeText(s,W/2,y);const c=ctx.createLinearGradient(0,y-z,0,y);const m=i?['#ff9aac','#ff2f55']:['#bfe0ff','#3d93ff'];c.addColorStop(0,m[0]);c.addColorStop(1,m[1]);ctx.fillStyle=c;ctx.fillText(s,W/2,y)})}});
const v=Orbit.view(w);return {d:mainCtx.canvas.toDataURL('image/png'),zoom:w.cam.zoom,loi:[J0(w)]}}'''.replace('loi:[J0(w)]',"kt:[W,H]")
def ve(ra,chu=''):
    with sync_playwright() as p:
        b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.on('pageerror',lambda e:print('LỖI',e));g.goto((Path.cwd()/'index.html').as_uri()+'#render');g.wait_for_timeout(600)
        r=g.evaluate(JS,[json.dumps(phim),chu,KHOP])
    Path(ra).write_bytes(base64.b64decode(r['d'].split(',')[1]));print(ra,r['kt'],'zoom',round(r['zoom'],2))
if __name__=='__main__':ve(sys.argv[1],sys.argv[2] if len(sys.argv)>2 else '')
