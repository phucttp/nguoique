# Cắt một khúc của phim flow thành phim mini để chấm, đo, quay clip cho nhanh (không phải diễn lại cả phim).
#   python -X utf8 tools/film/cat_phim.py films/phim.json t0 t1 ra.json [đệm=.4]
# Khúc chạy từ t0-đệm tới t1+.3 của phim gốc, giờ dời về 0. Mốc đầu của mỗi người gộp mọi giá trị đã có trước lúc cắt, nên vào khúc là đúng tư thế.
# Ghi flow.cat = giờ gốc của giây 0, để công cụ khác đổi giờ phim mini về giờ phim gốc.
import sys,json
GIO=('t','t0','t1','draw','hit')                 # trường giờ của các lớp, như dao_dien.GIO
SAU=.3

def cat(F,t0,t1,dem=.4):
    s=max(0.,t0-dem);e=t1+SAU;f=F['flow'];G={k:v for k,v in F.items() if k!='flow'};g={}
    for k,v in f.items():
        if k in('a','b'):
            dau={}
            for q in v:
                if q['t']<=s:dau.update(q)
            dau['t']=0;g[k]=[dau]+[dict(q,t=round(q['t']-s,4)) for q in v if s<q['t']<=e]
        elif isinstance(v,list) and v and isinstance(v[0],dict) and any(m in v[0] for m in GIO):
            L=[]
            truoc=[q for q in v if 't' in q and 't0' not in q and q['t']<=s] if k=='lens' else []
            if truoc:L.append(dict(truoc[-1],t=0))
            for q in v:
                a=min(q[m] for m in GIO if m in q);b=max(q[m] for m in GIO if m in q)
                if b<s or a>e:continue
                if k=='lens' and q['t']<=s:continue
                L.append({m:(round(max(0.,x-s),4) if m in GIO else x) for m,x in q.items()})
            g[k]=L
        else:g[k]=v
    g['cat']=round(s,4);G['flow']=g;G['duration']=round(e-s,3);G['titleFor']=0
    if 'music' in G:
        m=dict(G['music']);acts=[a for a in m.get('acts',[]) if a['t']<=s];m['acts']=[dict(acts[-1] if acts else m['acts'][0],t=0)]+[dict(a,t=round(a['t']-s,3)) for a in m.get('acts',[]) if s<a['t']<=e];m['end']=round(e-s+2,3);G['music']=m
    return G

if __name__=='__main__':
    a=sys.argv[1:];F=json.load(open(a[0],encoding='utf8'))
    M=cat(F,float(a[1]),float(a[2]),float(a[4]) if len(a)>4 else .4)
    json.dump(M,open(a[3],'w',encoding='utf8'),ensure_ascii=False)
    print(f"phim mini {M['duration']} giây, giây 0 = {M['flow']['cat']} của phim gốc")
