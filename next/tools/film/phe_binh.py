"""Chấm phim theo docs/guides/DIRECTOR_BIBLE.md: tự chấm các luật [MÁY], xuất ảnh trải đều cả phim và bảng số mỗi giây cho AI giám sát chấm các luật [MẮT].
python -X utf8 tools/film/phe_binh.py films/dai_chien_60.json  ->  out/phong-phim/pb_<phim>_1.jpg ... và pb_<phim>.md
Ảnh không thấy được nhịp và lực, nên bảng số đi kèm: tốc độ, độ sáng, khựng, cỡ khung, cự ly, ai trúng."""
import sys,io,base64,math,re,subprocess,statistics as st
from pathlib import Path
from PIL import Image,ImageDraw
from playwright.sync_api import sync_playwright
JS='''([t,buoc])=>{const w=new World(parseScript(t)),o=[],s=[];buildVignette?.();const c=document.createElement('canvas');c.width=36;c.height=64;const g=c.getContext('2d',{willReadFrequently:true});
const V=[],Z=[],C=[];let f=0,cu=null,n=0,kh=0,lan=0,hl=0;const K=['head','handF','handB','footF','footB'];
while(!w.done&&f<14000){w.tick();f++;render(w,1);const [a,b]=w.actors,i=Math.floor(f/60),r=s[i]||={td:[0,0],khung:0,sang:0,hut:0,n:0,xa:0,zoom:0,trung:[],phim:+w.t.toFixed(2)};
const J=[a,b].map(q=>K.map(k=>({x:q.J[k].x,y:q.J[k].y})));const v=[0,0];if(cu)J.forEach((L,m)=>{r.td[m]+=v[m]=L.reduce((z,p,k)=>z+Math.hypot(p.x-cu[m][k].x,p.y-cu[m][k].y),0)/K.length});cu=J;V.push(Math.max(v[0],v[1]));Z.push(w.cam?.zoom||1);r.khung++;if(w.freeze>0)r.hut++;r.xa+=Math.abs(a.x-b.x);r.zoom+=w.cam?.zoom||0;
while(hl<w.hitLog.length){const h=w.hitLog[hl++];const tr=h.result==='hit'&&!/^hand/.test(h.region);C.push({f,a:h.a,trung:tr,kh:w.freeze});r.trung.push((h.a==='a'?'Xanh':'Đỏ')+(tr?' trúng ':' bị đỡ ')+h.region)}
if(f%10===0){g.drawImage(mainCtx.canvas,0,0,36,64);const d=g.getImageData(0,0,36,64).data;let z=0;for(let k=0;k<d.length;k+=4)z+=.2126*d[k]+.7152*d[k+1]+.0722*d[k+2];r.sang+=z/(d.length/4)/2.55;r.n++}
if(f/60>=n*buoc){o.push([f/60,mainCtx.canvas.toDataURL('image/jpeg',.8)]);n++}}return {o,s,V,Z,C}}'''
f=Path(sys.argv[1]);buoc=float(sys.argv[2]) if len(sys.argv)>2 else .7;ra=Path('out/phong-phim')
with sync_playwright() as p:
    b=p.chromium.launch(channel='msedge',headless=True);g=b.new_page();g.goto((Path.cwd()/'index.html').as_uri()+'#render')
    r=g.evaluate(JS,[f.read_text(encoding='utf8'),buoc])
W,H=360,640;n=24;ten=[]
for cu in ra.glob(f'pb_{f.stem}_*.jpg'):cu.unlink()
for k in range(0,len(r['o']),n):
    L=r['o'][k:k+n];sh=Image.new('RGB',(W*8,H*math.ceil(len(L)/8)))
    for i,(t,d) in enumerate(L):
        z=Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((W,H));ImageDraw.Draw(z).text((8,8),f'{t:.1f}s',fill='yellow',font_size=30);sh.paste(z,(i%8*W,i//8*H))
    q=ra/f'pb_{f.stem}_{k//n+1}.jpg';sh.save(q,quality=86);ten.append(q.name)
M=['# Bảng số '+f.stem,'','Đo trong engine. Tốc độ là quãng đường trung bình của đầu, tay, chân mỗi khung (px). Khựng là số khung đứng hình trong giây đó.','',
 '| Giây video | Giờ phim | Tốc độ Xanh | Tốc độ Đỏ | Khựng (khung) | Cự ly (px) | Zoom | Độ sáng % | Chạm |','|---|---|---|---|---|---|---|---|---|']
for i,q in enumerate(r['s']):
    if q:k=q['khung'];M.append(f"| {i} | {q['phim']:.1f} | {q['td'][0]/k:.1f} | {q['td'][1]/k:.1f} | {q['hut']} | {q['xa']/k:.0f} | {q['zoom']/k:.2f} | {q['sang']/max(1,q['n']):.1f} | {'; '.join(q['trung']) or '—'} |")
# ---------- luật [MÁY] ----------
chay=lambda t:subprocess.Popen([sys.executable,'-X','utf8',f'tools/film/{t}',str(f)],stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,encoding='utf8')
so=Path('films/soan')/f'{f.stem}.py'
X={t:chay(t) for t in('cham_tieu_chi.py','do_chop.py','do_cam_dao.py','do_may.py')};X={t:q.communicate()[0] for t,q in X.items()}
nhip=subprocess.run([sys.executable,'-X','utf8',str(so),'--soat'],capture_output=True,text=True,encoding='utf8').stdout if so.exists() else ''
def muc(n):
    m=re.search(rf'(ĐẠT|CHƯA) +{n} .*?(\d+) lỗi',X['cham_tieu_chi.py']);return int(m[2]) if m else None
def tim(t,mau):
    m=re.search(mau,X[t]);return float(m[1]) if m else None
V,Z,C=r['V'],r['Z'],r['C'];giay=len(V)/60;G=[];L=[]
for c in C:                                                           # các chạm cách nhau dưới 0,1 giây là một lần
    if not G or c['f']-G[-1]>6:G.append(c['f'])
Q=[(y-x)/60 for x,y in zip(G,G[1:])];N2=[sum(V[i:i+30])/30 for i in range(0,len(V)-29,30)];giua=st.median(V);ph=lambda D,u:sorted(D)[int(u*(len(D)-1))]
nang=[c for c in C if c['kh']>=6];nhe=[c for c in C if c['kh']<=4];tho=[sum(v<.6*giua for v in V[c['f']+c['kh']:c['f']+90])>=15 for c in nang]
trung=[c for c in C if c['trung']];nua=len(V)/2;xt=sum(c['a']=='a' and c['f']<nua for c in trung);dt=sum(c['a']=='b' and c['f']<nua for c in trung)
B=[(float(a),float(b),int(t)) for a,b,t in re.findall(r'\| +([\d.]+)– *([\d.]+) \|.*?thế ([+-]?\d+)',nhip)]
def luat(ma,ten,dat,so):L.append((ma,ten,'không đo được' if dat is None else 'PASS' if dat else 'REJECT',so))
MUC=__import__('json').loads(f.read_text(encoding='utf8')).get('muc',{});DAI=MUC.get('dai',[50,62]);MOT=MUC.get('motchieu')      # phim tự khai ngưỡng ở `muc`; không khai thì theo phim 60 giây
T1TEN=f'không một chiều quá {MOT:g} giây' if MOT else 'không một chiều quá 8 giây (kết 18)'
luat('N1 ★',f'độ dài {DAI[0]:g}–{DAI[1]:g} giây',DAI[0]<=giay<=DAI[1],f'{giay:.1f} giây')
luat('N2','quãng chạm không đều ≥ 0,6',st.pstdev(Q)/st.mean(Q)>=.6,f'{st.pstdev(Q)/st.mean(Q):.2f}')
xa=[(x/60,y/60) for x,y in zip([0]+G,G) if y-x>210];luat('N3','không quãng chết quá 3,5 giây',not xa,'; '.join(f'{a:.1f}–{b:.1f}' for a,b in xa) or 'không có')
luat('N4','nhanh gấp 3 lần chậm',ph(N2,.9)>=3*ph(N2,.25),f'{ph(N2,.9)/max(.01,ph(N2,.25)):.1f} lần')
luat('N5','70% đòn nặng có quãng thở',sum(tho)>=.7*len(tho) if tho else None,f'{sum(tho)}/{len(tho)}')
if B:
    K=[]
    for a,b,t in B:
        if K and K[-1][2]*t>0:K[-1][1]=b
        else:K.append([a,b,t])
    if trung:K[-1][1]=min(K[-1][1],r['s'][trung[-1]['f']//60]['phim']+1)      # sau cú chốt thì không tính nữa
    lau=[k for k in K if k[1]-k[0]>(MOT or (18 if k is K[-1] and k[2]>0 else 8))];T=B[-1][1];tb=lambda D:sum((b-a)*t for a,b,t in D)/max(.01,sum(b-a for a,b,t in D))
    luat('T1',T1TEN,not lau,'; '.join(f"{a:.1f}–{b:.1f} {'Xanh' if t>0 else 'Đỏ'}" for a,b,t in lau)+' (giờ phim)' if lau else 'không có')
    d,c=tb([q for q in B if q[0]<T/2]),tb([q for q in B if q[1]>T*.75]);luat('T2 ★','nửa đầu Đỏ, phần tư cuối Xanh',d<0<c,f'{d:+.1f} rồi {c:+.1f}')
else:luat('T1',T1TEN,None,'thiếu bản soạn');luat('T2 ★','nửa đầu Đỏ, phần tư cuối Xanh',None,'thiếu bản soạn')
luat('T3 ★','Xanh chốt sau 80%',bool(trung) and trung[-1]['a']=='a' and trung[-1]['f']>.8*len(V),f"{trung[-1]['f']/60:.1f} giây" if trung else 'không có đòn')
luat('T4','nửa đầu Xanh trúng ≤ 1/3 Đỏ',xt*3<=dt,f'Xanh {xt}, Đỏ {dt}')
def nguong(ma,ten,v,toi,dv='lỗi'):luat(ma,ten,None if v is None else v<=toi,'—' if v is None else f'{v:g} {dv}')
nguong('K1','người trong khung',muc(10),3);nguong('K2','máy không giật',tim('do_may.py',r"'giatTren5px': (\d+)"),5,'khung')
luat('K3','zoom xa gần ≥ 1,6 lần',max(Z)/min(Z)>=1.6,f'{max(Z)/min(Z):.1f} lần')
nguong('D1 ★','không chớp',tim('do_chop.py',r'(\d+) chỗ chớp'),0,'chỗ');nguong('D2','hai đầu tách lúc chạm',muc(11),2);nguong('D3','đao không xuyên đầu',tim('do_cam_dao.py',r'xuyên đầu +\d+ khung +([\d.]+)%'),1.5,'%')
luat('L1','đòn nặng nhẹ tách bạch',bool(nang and nhe) and len(nang)*3<=len(C),f'{len(nang)} nặng trong {len(C)} lần chạm')
nguong('L2','người trúng có phản lực',muc(14),2);nguong('L3 ★','chạm thật',muc(1),2);nguong('L4','không giật khớp',muc(8),3)
sao=[q for q in L if '★' in q[0] and q[2]!='PASS'];thuong=[q for q in L if '★' not in q[0] and q[2]!='không đo được'];dat=sum(q[2]=='PASS' for q in thuong)
kl='PASS' if not sao and dat>=.8*len(thuong) else 'REJECT'
M+=['','## Luật [MÁY]','',f"**{kl} phần máy:** hỏng {len(sao)} luật ★, đạt {dat}/{len(thuong)} luật còn lại.",'','| Luật | Nội dung | Kết quả | Số đo |','|---|---|---|---|']+[f'| {a} | {b} | {c} | {d} |' for a,b,c,d in L]
if nhip:M+=['','## Nhịp trong bản soạn','','Giờ ở đây là giờ phim, xem cột Giờ phim ở bảng trên để đổi. Thế âm là Đỏ thắng, dương là Xanh thắng.','']+['- '+q.strip() for q in nhip.splitlines() if re.match(r' *\d+ \|',q)]
(ra/f'pb_{f.stem}.md').write_text('\n'.join(M)+'\n',encoding='utf8')
for q in L:print(f'{q[2]:7} {q[0]:5} {q[1]:34} {q[3]}')
print(kl,'phần máy |',*ten,f'pb_{f.stem}.md')
