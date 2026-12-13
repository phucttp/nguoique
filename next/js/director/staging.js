'use strict';

// Khoảng cách và góc máy cho câu đòn. Các số là px sân khấu, zoom hoặc giây.
const Staging = (() => {
  const GAP = {
    rest: {staff:400, knife:400, katana:380, none:330},   // lúc dò nhau
    close: 285,                                            // áp sát tay chạm được vai
    throw: 560,                                            // ném ám khí: đủ xa để thấy đường bay
    min: 190, max: 560,
  };
  // Máy ổn định, mỗi cỡ giữ tối thiểu HOLD giây trừ khi có người rời sân.
  const ZOOM = {pair:1.02, stage:.86, rise:.8, decision:1.22};
  const HOLD = 1.3;

  const rest = (a,b) => Math.max(GAP.rest[a] || 340, GAP.rest[b] || 340);

  function shots(phrases,rows,fps) {
    const list = [{at:0, cam:'stage', by:'a'}];
    const add = (at,cam,by,force) => {
      const last = list.at(-1);
      if (last.cam === cam) return;
      if (at - last.at < HOLD*fps && !force) return;
      list.push({at:Math.max(at,last.at+1), cam, by});
    };
    for (const p of phrases) {
      const first = p.strikes[0].contact, last = p.strikes.at(-1).contact;
      if (p.air || p.hit === 'jump') {
        add(first-14,'rise',p.by,true);
        add(last+14,'pair',p.by,true);
      } else if (p.react === 'airKnockback' || p.react === 'floatBack') add(last+2,'stage',p.by,true);
      else if (p.strikes.length > 1) add(first-8,'decision',p.to);
      else if (p.expect === 'miss' || p.expect === 'dodged') add(first-16,'stage',p.by);
      else add(first-12,'pair',p.by);
    }
    return list;
  }
  return {GAP, ZOOM, rest, shots};
})();
