'use strict';

// Từ điển tư thế cho điều khiển rối. Đơn vị theo chiều cao người, gốc ở hông:
//   x dương là trước mặt, 1 = 240 px. y: 1 = đỉnh đầu, 0 = ngang hông, -1 = mặt đất.
//   hip: độ cao hông so với lúc đứng thẳng. lean, head: độ, dương là cúi.
//   Chân ghi một số là đặt trên đất ở khoảng đó, ghi [x, y] là nhấc khỏi đất.
const Stances = (() => {
  const row = (hip,lean,head,handF,handB,footF,footB) => ({hip,lean,head,handF,handB,footF,footB});
  const LIST = {
    // đứng và thủ
    'đứng thẳng':   row(0,1,0,[.1,0],[-.08,0],.14,-.14),
    'thủ cao':      row(-.1,8,4,[.5,.62],[.34,.46],.42,-.42),
    'thủ thấp':     row(-.26,20,-8,[.46,.2],[.2,.28],.46,-.52),
    'tấn rộng':     row(-.32,4,0,[.4,.4],[-.3,.36],.66,-.66),
    'trụ một chân': row(-.04,-4,4,[.4,.6],[-.36,.5],[.2,-.42],-.06),
    // lấy đà
    'co gối':       row(-.06,30,12,[.3,.34],[.06,.3],[.4,-.2],-.1),
    'co người':     row(-.1,34,18,[.28,.2],[.2,.16],[.34,-.28],[.06,-.36]),
    'rút tay':      row(-.16,-12,6,[-.3,.5],[.42,.5],.34,-.5),
    'vung cao':     row(-.04,-18,-8,[-.22,1.05],[.3,.62],.32,-.46),
    'rạp thấp':     row(-.46,52,-34,[.1,.04],[-.3,.3],.5,-.6),
    // ra đòn
    'đá cao':       row(.02,-34,24,[-.22,.36],[-.62,.4],[.86,.46],-.1),
    'đá ngang':     row(-.02,-26,18,[-.2,.4],[-.58,.4],[1,.05],-.12),
    'đá thấp':      row(-.18,-10,10,[.2,.5],[-.46,.4],[.86,-.62],-.2),
    'đấm thẳng':    row(-.2,24,-12,[.98,.56],[-.1,.5],.6,-.66),
    'đâm dài':      row(-.3,32,-18,[.98,.5],[-.6,.5],.76,-.76),
    'bổ xuống':     row(-.3,42,-14,[.74,.1],[-.36,.3],.64,-.62),
    'hất lên':      row(.04,-18,-14,[.4,1.16],[-.36,.2],.44,-.42),
    'quét ngang':   row(-.22,16,-8,[.82,.42],[-.46,.42],.62,-.58),
    'đẩy':          row(-.28,34,-16,[.76,.5],[.64,.24],.66,-.8),
    // chịu đòn và né
    'đỡ cao':       row(-.18,-10,-10,[.4,1.02],[.1,.98],.5,-.54),
    'đỡ giữa':      row(-.22,14,-8,[.48,.5],[.42,.2],.44,-.66),
    'đỡ thấp':      row(-.3,28,20,[.46,.12],[.26,.36],.16,-.66),
    'ngửa né':      row(-.14,-36,10,[.2,.5],[-.36,.5],.4,-.46),
    'cúi né':       row(-.46,44,-20,[.36,.1],[.1,.2],.46,-.5),
    'bật lùi':      row(-.08,-30,12,[.36,.5],[-.6,.66],[.36,-.8],-.46),
    'gập bụng':     row(-.22,46,24,[.3,.16],[.22,.1],.3,-.5),
    'loạng choạng': row(-.12,26,-18,[.56,.6],[-.56,.66],.5,-.22),
    // nhảy và hạ người
    'bay co gối':   row(.02,18,10,[.4,.5],[-.36,.44],[.36,-.3],[-.06,-.5]),
    'đáp đất':      row(-.48,36,-16,[.4,-.1],[-.5,.36],.42,-.5),
    'quỳ một gối':  row(-.56,10,4,[.34,.1],[.1,.16],.36,-.5),
  };
  const X = 240, UP = 254, DOWN = 226;
  const px = ([x,y]) => ({fwd:x*X, up:y*(y > 0 ? UP : DOWN)});
  // Một tư thế thành các lệnh cho từng dây.
  function strings(name) {
    const s = LIST[name]; if (!s) return null;
    const set = [{string:'hipUp', value:DOWN*(1+s.hip)}, {string:'lean', value:s.lean}, {string:'headTilt', value:s.head}];
    for (const k of ['handF','handB','footF','footB'])
      set.push(typeof s[k] === 'number' ? {string:k, name:k, ref:'stand', fwd:s[k]*X, up:0} : {string:k, name:k, ref:'hip', ...px(s[k])});
    return set;
  }
  return {LIST, strings, px, DOWN};
})();
