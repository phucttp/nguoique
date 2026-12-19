'use strict';
/* Stickman Shorts Engine — mp4.js: gói H.264 + AAC thành tệp .mp4 ngay trong trình duyệt, không cần thư viện.
   Mp4.dong({w,h,fps,v:[{data,key}],avcC,a:[{data}],asc,rate}) → Blob. Khung hình đều nhau 1/fps, mẫu tiếng AAC 1024. moov đứng trước mdat để mở là phát ngay. */
const Mp4 = {
  dong({w, h, fps, v, avcC, a, asc, rate}) {
    const u8 = x => [x & 255], u16 = x => [x >> 8 & 255, x & 255], u32 = x => [x >>> 24, x >>> 16 & 255, x >>> 8 & 255, x & 255], chu = s => [...s].map(c => c.charCodeAt(0)), khong = n => Array(n).fill(0);
    const noi = L => { let n = 0; for (const q of L) n += q.length; const o = new Uint8Array(n); n = 0; for (const q of L) { o.set(q,n); n += q.length; } return o; };
    const box = (ten, ...p) => { const d = noi(p); return noi([u32(d.length+8), chu(ten), d]); }, full = (ten, co, ...p) => box(ten, u32(co), ...p);
    const MT = [0x10000,0,0,0,0x10000,0,0,0,0x40000000].map(u32).flat(), GOP = Math.max(1,Math.round(fps/2)), GIAY = 1000;
    const tieng = a && a.length, dv = Math.round(v.length/fps*GIAY), da = tieng ? Math.round(a.length*1024/rate*GIAY) : 0;
    // mỗi khối nửa giây hình rồi tới tiếng cùng lúc, để máy phát đọc xen kẽ
    const khoi = [], Cv = [], Ca = []; let ia = 0;
    for (let i = 0; i < v.length; i += GOP) {
      Cv.push({k:khoi.length, n:Math.min(GOP,v.length-i)}); khoi.push(v.slice(i,i+GOP));
      if (tieng) { const het = i+GOP >= v.length ? a.length : Math.min(a.length,Math.ceil((i+GOP)/fps*rate/1024)); if (het > ia) { Ca.push({k:khoi.length, n:het-ia}); khoi.push(a.slice(ia,het)); ia = het; } }
    }
    const dai = khoi.map(K => K.reduce((s,q) => s+q.data.length,0));
    const track = (id, la, dur, C, M, scale, buoc, stsd) => {
      const stsc = []; C.forEach((c,i) => { if (!i || C[i-1].n !== c.n) stsc.push(u32(i+1),u32(c.n),u32(1)); });
      const key = la ? M.map((q,i) => q.key ? i+1 : 0).filter(Boolean) : null;
      return goc => box('trak',
        full('tkhd',3,u32(0),u32(0),u32(id),u32(0),u32(dur),khong(8),u16(0),u16(0),u16(la ? 0 : 256),u16(0),MT,u32(la ? w*65536 : 0),u32(la ? h*65536 : 0)),
        box('mdia', full('mdhd',0,u32(0),u32(0),u32(scale),u32(M.length*buoc),u16(0x55c4),u16(0)), full('hdlr',0,u32(0),chu(la ? 'vide' : 'soun'),khong(12),chu(la ? 'Hinh\0' : 'Tieng\0')),
          box('minf', la ? full('vmhd',1,khong(8)) : full('smhd',0,khong(4)), box('dinf',full('dref',0,u32(1),full('url ',1))),
            box('stbl', full('stsd',0,u32(1),stsd), full('stts',0,u32(1),u32(M.length),u32(buoc)), ...(key ? [full('stss',0,u32(key.length),key.flatMap(u32))] : []),
              full('stsc',0,u32(stsc.length/3),stsc.flat()), full('stsz',0,u32(0),u32(M.length),M.flatMap(q => u32(q.data.length))), full('stco',0,u32(C.length),C.flatMap(c => u32(goc[c.k])))))));
    };
    const avc1 = box('avc1',khong(6),u16(1),khong(16),u16(w),u16(h),u32(0x480000),u32(0x480000),u32(0),u16(1),khong(32),u16(24),u16(0xffff),box('avcC',avcC),box('colr',chu('nclx'),u16(1),u16(1),u16(1),u8(0)));
    const T = [track(1,true,dv,Cv,v,fps*512,512,avc1)];
    if (tieng) {
      const the = (tag,...p) => { const d = noi(p); return [tag,0x80,0x80,0x80,d.length,...d]; };
      const esds = full('esds',0,the(3,u16(2),u8(0),the(4,[0x40,0x15,0,0,0],u32(192000),u32(192000),the(5,asc)),the(6,[2])));
      T.push(track(2,false,da,Ca,a,rate,1024,box('mp4a',khong(6),u16(1),khong(8),u16(2),u16(16),u32(0),u32(rate*65536),esds)));
    }
    const ftyp = box('ftyp',chu('isom'),u32(512),chu('isomiso2avc1mp41')), moov = goc => box('moov',full('mvhd',0,u32(0),u32(0),u32(GIAY),u32(Math.max(dv,da)),u32(0x10000),u16(256),khong(10),MT,khong(24),u32(T.length+1)),...T.map(f => f(goc)));
    let p = ftyp.length+moov(dai.map(() => 0)).length+8; const goc = dai.map(n => (p += n)-n), md = dai.reduce((s,n) => s+n,0);
    return new Blob([ftyp,moov(goc),noi([u32(md+8),chu('mdat')]),...khoi.flatMap(K => K.map(q => q.data))],{type:'video/mp4'});
  },
};
