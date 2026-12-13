'use strict';

// Gộp các hàng của bảng thành câu đòn. Chỉ nhận và trả dữ liệu, không chạm mô phỏng.
// Câu đòn khóa khung chạm. Lấy đà và thu thế được lấn sang hàng bên cạnh.
const Phrases = (() => {
  const {plain} = FrameWriter;
  const ids = ['a','b'];

  // Vai trò của động tác mà biên kịch đã chọn cho từng ô.
  const ROLE = {};
  const role = (name,list) => { for (const k of list.split(' ')) ROLE[k] = name; };
  role('attack','nSlash sThrust staffHeavySweep sSweepLow sideKick flyingKick ribbonFlurry doubleRibbon kSlashDiag kThrust nStab');
  role('guard','sGuard nGuard kGuard highBlock');
  role('evade','slip backLeap backstep jump knifeSlipIn aerialFlip roll backflip');
  role('travel','run step sneak walk doubleVeer plantTurn oneFootRise airLand highLowShift feint');
  role('react','floatBack sideStagger skidStop airCarry');
  role('spin','circleGlow');
  role('spark','spark twoSparks');
  role('touch','touchShoulder');
  role('hold','standGuard standAlert standCrouch standRelax readPause');

  // Chi tiết từng đòn. pre và post là giây quanh điểm chạm của clip mocap, speed là tốc độ phát.
  // stay là px đứng xa thêm, cho đòn mà cả thân chồm tới trước.
  const STRIKE = {
    sSwing:          {pre:.62, post:.42, speed:1.15, reach:300},
    sSweepLow:       {pre:.58, post:.4,  speed:1.15, reach:420, stay:170},
    sStrikeOver:     {pre:.7,  post:.4,  speed:1.2,  reach:420},
    staffHeavySweep: {speed:1.15, reach:330},
    staffHighSweep:  {speed:1.1,  reach:340},
    sThrust:         {speed:.6, reach:350},
    nSlash:          {pre:.46, post:.5,  speed:1.15, reach:250},
    nBackSlash:      {pre:.2,  post:.16, speed:1.1,  reach:270},
    nRising:         {pre:.2,  post:.3,  speed:1.1,  reach:200},
    roundKick:       {pre:.5,  post:.4,  speed:1.2,  reach:270},
    sideKick:        {pre:.5,  post:.4,  speed:1.2,  reach:235},
    nHigh:           {speed:0.8, reach:350},
    nMid:            {speed:0.78, reach:350},
    nRise:           {speed:0.8, reach:340},
    sLunge:          {speed:0.78, reach:430},
    sShove:          {speed:0.8, reach:330},
    airSpinKick:     {speed:0.85, reach:335},
    tornadoKick:     {speed:1, reach:340},
    butterflyKick:   {speed:1, reach:320},
    flyingKick:      {speed:.95, reach:430},
    kSlashDiag:      {pre:.5,  post:.45, speed:1.15, reach:270},
    kThrust:         {speed:.9, reach:380},
    nStab:           {speed:.85, reach:270},
  };
  const impactWords = /giao nhau|va cham|hit\s*stop|tiep xuc|impact|flash|shockwave|rung/;

  function read(r,i,cast) {
    const move = r.moves[i], text = plain(r[ids[i]]);
    let kind = ROLE[move] || (move && move !== 'continue' ? 'act' : 'none');
    const other = ROLE[r.moves[1-i]];
    // “Đẩy côn” khi người kia bị lùi là một đòn, dù ô chỉ chọn được dáng đứng.
    if (['hold','spin'].includes(kind) && /day (manh |con |dau con )/.test(text) && other === 'react')
      return {kind:'attack', move:cast[i].weapon === 'staff' ? 'sShove' : 'pushKick', text};
    // Vòng xoay côn mà người kia phải né hoặc văng ra là đòn quét.
    if (kind === 'spin' && cast[i].weapon === 'staff' && (other === 'react' || /ne |qua duong quet/.test(plain(r[ids[1-i]])+' ')))
      return {kind:'attack', move:'staffHeavySweep', text};
    return {kind, move, text};
  }

  function strikesFor(move,mine,foe,foeMove,airborne) {
    const low = /thap/.test(mine.text);
    if (move === 'ribbonFlurry') return ['nHigh','nMid','nRise'];
    if (move === 'doubleRibbon') return ['nHigh','nMid'];
    // Đá bướm lật thân trong một khung, đá xoáy cũ duỗi chân ra xa đối thủ. Dùng cú soạn riêng.
    if (airborne) return ['airSpinKick'];
    if (move === 'sideKick' && /vong/.test(mine.text)) return ['roundKick'];
    if (move === 'staffHeavySweep') {
      if (foeMove === 'knifeSlipIn') return ['staffHighSweep'];     // quét ngang đầu để người kia chui dưới
      if (foeMove === 'jump' || low) return ['sSweepLow'];
    }
    if (move === 'nSlash') return [/ngang/.test(mine.text) ? 'nMid' : 'nHigh'];
    if (move === 'sThrust') return ['sLunge'];
    return [move];
  }

  // Phản ứng của người bị đánh quyết định kết quả cần có.
  function answer(foe,weapon) {
    const guard = WEAPON_GUARD[weapon] || 'highBlock';
    // Bị ép lùi nhưng vũ khí vẫn chắn trước thân thì vẫn là đỡ, rồi trượt lùi.
    if (foe.move === 'skidStop' || foe.kind === 'react' && /giu ngang|chan ngang|con do/.test(foe.text))
      return {hit:guard, expect:'block', own:true};
    if (foe.kind === 'react') return {hit:'body', expect:'hit', react:foe.move === 'floatBack' ? 'airKnockback' : null};
    if (foe.kind === 'evade' || /\bne\b|nghieng .*ne/.test(foe.text)) {
      if (foe.move === 'knifeSlipIn') return {hit:'miss', expect:'miss', own:true};
      if (foe.move === 'slip') return {hit:'slip', expect:'dodged'};
      if (foe.move === 'jump' || foe.move === 'aerialFlip') return {hit:'jump', expect:'dodged'};
      return {hit:'backstep', expect:'dodged'};
    }
    return {hit:guard, expect:'block'};
  }

  function plan(rows,cast) {
    const cells = rows.map(r => [read(r,0,cast), read(r,1,cast)]);
    const used = rows.map(() => [false,false]);
    const phrases = [], moves = [], notes = [];
    const mid = r => r.start + Math.round((r.end - r.start) * .55);

    for (const [n,r] of rows.entries()) for (const i of [0,1]) {
      const me = cells[n][i], foe = cells[n][1-i];
      if (me.kind !== 'attack' || used[n][i]) continue;
      // Hai bên cùng ra đòn, đòn của người bị đẩy lùi ở hàng sau nhường chỗ.
      const before = n > 0 ? cells[n-1][i] : null;
      const airborne = /Kick$/.test(me.move) && before && ['aerialFlip','jump'].includes(before.move) && !used[n-1][i];
      const names = strikesFor(me.move, me, foe, foe.move, airborne);
      const reply = answer(foe, cast[1-i].weapon);
      const cam = plain(r.camera), next = rows[n+1];
      // Bay lùi rồi đáp bằng chân: chỉ văng ngã khi biên kịch viết là ngã.
      let flight = n+1;
      if (reply.react === 'airKnockback') {
        while (cells[flight]?.[1-i].move === 'floatBack') flight++;
        const told = [...cells.slice(n,flight),cells[flight]].map(c => c?.[1-i].text || '').join(' ');
        if (/tiep dat|dap (dat|xuong)|bang (hai )?chan/.test(told) && !/\bnga (xuong|lan|guc|quy|ngua|sap)|\bnam\b|lung cham/.test(told)) reply.react = 'floatBack';
        else flight = n+1;
      }
      const flown = reply.react === 'floatBack';
      let contact = r.start ? mid(r) : r.end;                       // đầu phim chưa có hàng trước để lấy đà
      if (impactWords.test(cam)) contact = r.start + Math.min(7, r.end-r.start);
      // Máy rung hoặc đỡ đòn ghi ở hàng kế tiếp thì chạm ở ranh giới hai hàng.
      else if (next && /rung|tiep xuc|giao nhau/.test(plain(next.camera)) && cells[n+1][1-i].kind === 'guard') {
        contact = next.start;
        used[n+1][1-i] = true;
      }
      // Đòn bay chạm sớm để còn tiếp đất. Đối thủ vừa lăn hay đáp thì đòn kế chờ tới cuối hàng.
      if (airborne) contact = r.start + (next && cells[n+1][i].move === 'roll' ? 1 : 4);
      else if (n && cells[n-1][1-i].move === 'roll') contact = r.end;
      const step = names.length > 1 ? Math.max(8, Math.round((r.end - r.start + 6) / names.length)) : 0;
      const first = names.length > 1 ? r.start + 4 : contact;
      const heavy = airborne || impactWords.test(cam) || reply.react === 'airKnockback' || flown;
      phrases.push({
        row:n, line:r.line, by:ids[i], to:ids[1-i], act:r.act,
        strikes:names.map((name,k) => ({name, contact:first + k*step,
          strength:names.length > 1 ? 'light' : heavy ? 'heavy' : 'medium'})),
        ...reply, slow:/slow.?mo|quay cham/.test(cam) || flown && /slow.?mo|quay cham/.test(plain(next?.camera || '')), stop:r.stop || 0, air:airborne,
        lead:airborne || r.start === 0 ? n-1 : n,
      });
      used[n][i] = true;
      if (airborne) used[n-1][i] = true;
      if (cells[n+1]?.[i].move === 'airLand') used[n+1][i] = true;    // cú đá đã gồm lúc đáp đất
      if (!reply.own) used[n][1-i] = true;
      for (let m = n+1; m < flight; m++) used[m][1-i] = true;         // các hàng bay đã nằm trong cú văng
    }

    // Phần còn lại là di chuyển, né và diễn. Ô đứng thế để nhân vật tự thở trong thế võ.
    for (const [n,r] of rows.entries()) for (const i of [0,1]) {
      if (used[n][i]) continue;
      const c = cells[n][i];
      if (c.kind === 'none' || c.kind === 'hold' && c.move !== 'standCrouch') continue;
      if (c.kind === 'guard') {
        if (cells[n][1-i].kind !== 'spark' && cells[n-1]?.[1-i].kind !== 'spark') continue;
      }
      if (c.kind === 'evade' && c.move === 'knifeSlipIn' && cells[n-1]?.[i].move === 'knifeSlipIn') continue;
      moves.push({row:n, line:r.line, by:ids[i], kind:c.kind, do:c.move, at:r.start, until:r.end + 1});
    }
    return {phrases, moves, notes};
  }
  return {plan, STRIKE, ROLE};
})();
