'use strict';

// Đọc mục "Điểm đặt" trong kịch bản thành mốc cho Puppet. Cú pháp ở docs/guides/DIEU_KHIEN_ROI.md.
const PuppetScript = (() => {
  const plain = s => s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/gi,'d').toLowerCase().trim().replace(/\s+/g,' ');
  const HEAD = /(diem dat|dieu khien roi)/, ROW = /^F?(\d+)(?:\s*[-–—]\s*F?(\d+))?\s+([AB])\s*:\s*(.+)$/i;
  const ARMS = {con:'staff', gay:'staff', dao:'knife', kiem:'katana'};
  // Tên dài xét trước để "cổ tay" không bị hiểu thành "cổ".
  const NAMES = Object.entries(Puppet.POINTS).flatMap(([key,[label]]) => {
    const x = plain(label);
    if (Puppet.WEAPON.has(key)) return Object.keys(ARMS).flatMap(k => (key === 'tip' ? ['mui','dau'] : [x]).map(v => [v+' '+k,key,ARMS[k]]));
    return x.endsWith(' truoc') ? [[x,key],[x.slice(0,-6),key]] : [[x,key]];
  }).sort((p,q) => q[0].length-p[0].length);
  // Dây nhận số thay vì nhận điểm: [mẫu câu, dây, dấu].
  const VALUES = [[/^lung cui (\d+)$/,'lean',1],[/^lung ngua (\d+)$/,'lean',-1],[/^lung cong (\d+)$/,'curve',1],[/^lung uon (\d+)$/,'curve',-1],
    [/^dau cui (\d+)$/,'headTilt',1],[/^dau ngua (\d+)$/,'headTilt',-1],[/^hong cao (\d+)$/,'hipUp',1],[/^hong truoc (\d+)$/,'hipFwd',1],[/^hong sau (\d+)$/,'hipFwd',-1],
    [/^(?:con|gay|dao|kiem) goc (-?\d+)$/,'angle',1]];

  function point(text) {
    const hit = NAMES.find(([n]) => text === n || text.startsWith(n+' '));
    return hit && {point:hit[1], arm:hit[2], rest:text.slice(hit[0].length).trim()};
  }
  function target(text,by) {
    const at = text.match(/^\( ?(-?[\d.]+) ?, ?(-?[\d.]+) ?\)$/);
    if (at) return {ref:'hip', owner:by, ...Stances.px([+at[1],+at[2]])};
    const p = point(text), g = {ref:p ? 'self' : 'floor', point:p?.point, fwd:0, up:0};
    let rest = p ? p.rest : text, owner = by;
    const who = p && rest.match(/^(cua )?(a|b|minh)\b/);
    if (who) { if (who[2] !== 'minh') owner = who[2]; rest = rest.slice(who[0].length).trim(); }
    if (owner !== by) g.ref = 'other';
    const seen = [...rest.matchAll(/(truoc|sau|cao|thap) (\d+)/g)];
    for (const [,k,n] of seen) if (k === 'truoc' || k === 'sau') g.fwd += k === 'truoc' ? +n : -n; else g.up += k === 'cao' ? +n : -n;
    const left = rest.replace(/(truoc|sau|cao|thap) \d+/g,'').replace(/[,\s]/g,'');
    if (left || !p && !seen.length) return null;
    return {...g, arm:p?.arm, owner};
  }
  function clause(text,by,key,weapons,fail) {
    const x = plain(text), tempo = x.match(/^(vao|ra) (\d+)$/);
    if (tempo) { key[tempo[1] === 'vao' ? 'in' : 'out'] = +tempo[2]; return; }
    const named = x.match(/^(dang|nhip) (.+)$/);
    if (named) {
      const list = named[1] === 'dang' ? Stances.LIST : Puppet.BEATS, name = Object.keys(list).find(n => plain(n) === named[2]);
      if (!name) fail('Không có '+text.trim().split(/\s+/)[0]+' “'+named[2]+'”. Đang có: '+Object.keys(list).join(', ')+'.');
      if (named[1] === 'nhip') key.ease = list[name]; else key.set.push(...Stances.strings(name));
      return;
    }
    for (const [re,string,sign] of VALUES) { const m = x.match(re); if (m) { key.set.push({string, value:sign*m[1]}); return; } }
    const [from,to,...more] = text.split(/→|->/);
    if (!to || more.length) fail('Chưa hiểu “'+text.trim()+'”. Viết “điểm → nơi tới”, hoặc “lưng cúi 20”.');
    const p = point(plain(from)), g = target(plain(to),by);
    if (!p || p.rest) fail('Không có điểm tên “'+from.trim()+'”.');
    if (p.point === 'shaft') fail('“'+from.trim()+'” chỉ dùng làm nơi tới. Hãy kéo bằng mũi, giữa hoặc đuôi.');
    if (!g) fail('Không rõ nơi tới “'+to.trim()+'”.');
    for (const [arm,id] of [[p.arm,by],[g.arm,g.owner]])
      if (arm && weapons[id] !== arm) fail(id.toUpperCase()+' không cầm vũ khí được nêu trong “'+text.trim()+'”.');
    key.set.push({string:Puppet.STRING[p.point], name:p.point, ref:g.ref, point:g.point, fwd:g.fwd, up:g.up});
  }
  function read(text,weapons,frames) {
    const keys = [];
    let active = false;
    for (const [i,raw] of text.split(/\r?\n/).entries()) {
      const line = raw.trim(), fail = why => { throw Error('Dòng '+(i+1)+' · '+why); };
      if (/^#/.test(line)) { active = HEAD.test(plain(line)); continue; }
      const m = active && line.replace(/^[-*]\s+/,'').replace(/`/g,'').match(ROW);
      if (!m) { if (active && /^[-*`\s]*F?\d+.*:/i.test(line)) fail('Mốc đặt điểm cần dạng “F76 B: điểm → nơi tới; …”.'); continue; }
      const by = m[3].toLowerCase(), key = {frame:+m[1], end:+(m[2] ?? m[1]), by, set:[], line:i+1};
      if (key.end < key.frame || key.end >= frames) fail('Mốc F'+m[1]+' nằm ngoài phim hoặc đảo thứ tự.');
      for (const part of m[4].split(';')) if (part.trim()) clause(part,by,key,weapons,fail);
      // Lệnh ghi sau đè lệnh trước, để chọn dáng có sẵn rồi chỉnh riêng tay hoặc chân.
      const last = new Map(key.set.map(s => [s.string,s]));
      const RIVAL = {hip:'hipUp', hipUp:'hip', look:'headTilt', headTilt:'look', lean:'torso', torso:'lean'};
      for (const s of key.set) { last.set(s.string,s); last.delete(RIVAL[s.string]); }
      key.set = [...last.values()];
      keys.push(key);
    }
    return keys.sort((p,q) => p.frame-q.frame);
  }
  return {read};
})();
