'use strict';

// Bản phân cảnh thuần dữ liệu. Mỗi đoạn giữ số dòng để lần lại lời kể.
// Chỉ mạch khái quát có thêm cảnh tùy thời lượng, theo thứ tự ưu tiên.
const NextWriter = (() => {
  const signature = {sword:'inkTriple',chakram:'throwChakram',staff:'sSwing',knife:'knifeCombo',none:'doublePunch'};
  function write(text) {
    const table=FrameWriter.read(text);
    if(table)return table;
    const story=Screenplay.parse(text);
    const {project:p,plan}=story;
    const winner=p.clips.find(c=>c.move==='victory')?.by;
    const motion=MotionCast.create();
    let lead=null, opening=null, closed=false;
    const sections=p.clips.map((clip,i)=>{
      if (closed) throw Error('Dòng '+plan[i].line+' · Còn diễn biến sau khi đã hạ màn.');
      const {by,move}=clip;
      const section={line:plan[i].line,actor:plan[i].by,clip,scenes:[]};
      function add(label,action,priority=0,reply='auto') {
        section.scenes.push({label,action,priority,reply});
      }
      function optionalMotion() {
        const choices=MOTION_PACKS.filter(pack=>pack.auto===move);
        for(const [index,pack] of choices.entries()) {
          const action=motion.choose('pack/'+pack.id);
          section.scenes.push({label:pack.phrases[0],action,camera:pack.camera,priority:5+index,reply:'whiff'});
        }
      }
      if (move==='pressure') {
        const motif=lead===by?'lowhigh':'combo3';
        opening={by,motif};
        add(i?'Giành thế chủ động':'Đặt nhịp mở đầu',motif);
        add('Dấu ấn của nhân vật',signature[p.cast[by].prop],1,'block');
        add('Dồn nhịp lên cao','knock_rush',2);
        optionalMotion();
        add('Đổi phía trong khung','swap',4);
        add('Đổi nhịp',motif==='combo3'?'lowhigh':'combo3',3);
        lead=by;
      } else if (move==='counter') {
        if (lead && lead!==by) add('Ngắt nhịp','breath');
        add('Đảo thế','counter');
        optionalMotion();
        add('Đổi phía trong khung','swap',2);
        add('Dấu ấn của nhân vật',signature[p.cast[by].prop],1,'dodge');
        add('Cùng rời mặt đất','air_clash',3);
        add('Mở rộng khoảng cách','knock_rush',4);
        lead=by;
      } else {
        if (move==='finisher' && opening && i>0 && ['pressure','counter'].includes(p.clips[i-1].move)) {
          add(opening.by===by?'Lặp lại và đổi kết quả':'Đổi vai ở nhịp mở đầu','echo',0);
          section.motif=opening.motif;
        }
        const label=move==='victory'?'Hạ màn':move==='finisher'?'Quyết định':
          move==='wait'?'Khoảng lặng':Studio.moves.get(move)?.name || move;
        add(label,move,0,clip.reply);
        closed=move==='victory';
      }
      return section;
    });
    return {...story,format:'stickman-next/1',winner,sections};
  }
  return {write};
})();
