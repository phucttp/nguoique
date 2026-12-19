'use strict';
/* ĐỘ NÉT: xuất khung lớn hơn 1080×1920 mà hình vẫn y bản gốc, và hạt mịn chống sọc màu.
   Net.dat(k): khung thành 1080k × 1920k. Mọi nơi trong engine vẫn vẽ theo đơn vị 1080 × 1920; chỗ nào tính theo điểm ảnh thật
   (setTransform, getTransform, bóng, blur) thì nhân k ngay tại đây. k = 1 là gỡ sạch, hình cũ không đổi một điểm.
   flow.hat = 1: hạt mịn lên nền (sau lưng người). Số lớn hơn là hạt rõ hơn. */
const Net = (() => {
  const G = mainCtx, P = CanvasRenderingContext2D.prototype, goc = n => Object.getOwnPropertyDescriptor(P,n); let K = 1;
  const go = () => { for (const n of ['setTransform','getTransform','shadowBlur','shadowOffsetX','shadowOffsetY','filter']) delete G[n]; };
  function dat(k) {
    if (k === K) return; K = k; go(); cv.width = Math.round(W*k); cv.height = Math.round(H*k); valleyArt = null;      // tranh nền vẽ lại theo cỡ mới
    if (k === 1) return;
    G.setTransform = (a,b,c,d,e,f) => { const m = typeof a === 'object' ? a : {a,b,c,d,e,f}; P.setTransform.call(G,m.a*k,m.b*k,m.c*k,m.d*k,m.e*k,m.f*k); };
    G.getTransform = () => new DOMMatrix().scale(1/k).multiply(P.getTransform.call(G));
    for (const n of ['shadowBlur','shadowOffsetX','shadowOffsetY']) { const q = goc(n); Object.defineProperty(G,n,{configurable:true, get:() => q.get.call(G)/k, set:v => q.set.call(G,v*k)}); }
    const f = goc('filter'); Object.defineProperty(G,'filter',{configurable:true, get:() => f.get.call(G).replace(/([\d.]+)px/g,(_,v) => v/k+'px'), set:v => f.set.call(G,String(v).replace(/([\d.]+)px/g,(_,v) => v*k+'px'))});
    G.setTransform(1,0,0,1,0,0);
  }
  let O;
  function hat(w) {                                                         // đứng yên theo khung: hạt nhảy mỗi khung thì bộ nén tốn chỗ cho hạt thay vì cho người
    const m = w.sc.flow?.hat; if (!m) return;
    if (!O) { O = document.createElement('canvas'); O.width = O.height = 512; const g = O.getContext('2d'), d = g.createImageData(512,512), R = mulberry32(77); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i+1] = d.data[i+2] = 255; d.data[i+3] = Math.floor(R()*6); } g.putImageData(d,0,0); }
    G.save(); P.setTransform.call(G,1,0,0,1,0,0); G.globalCompositeOperation = 'source-over'; G.globalAlpha = Math.min(1,m); G.fillStyle = G.createPattern(O,'repeat'); for (let i = 0; i < Math.max(1,m); i++) G.fillRect(0,0,cv.width,cv.height); G.restore();
  }
  return {dat, hat, get k() { return K; }};
})();
