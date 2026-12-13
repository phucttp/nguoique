'use strict';

// Lịch diễn hoạt theo đồng hồ hình xuất. Giữ số dòng và lời gốc tới lúc duyệt.
const FrameBoard = (() => {
  const {plain}=FrameWriter;
  const roles=['a','b'];
  const limited=/3\/4|orbit|xoay nhe|goc may thap|camera thap|whip|chuyen net|tien canh|can mat|can chan|can hai tay|can canh hai vu khi|close.up/;
  function cameraFor(r,previous) {
    const cam=plain(r.camera);
    if(/tilt|tren khong/.test(cam)||r.pair)return 'rise';
    if(/zoom out|dolly out|rong|toan canh/.test(cam))return 'stage';
    if(/can |canh can|close.up|tien gan/.test(cam))return 'decision';
    if(/tracking|pan|ca hai|hai nhan vat/.test(cam))return 'pair';
    return previous;
  }
  // Ghép các ô liên tiếp nếu chúng mô tả cùng một đường chuyển động.
  function group(rows,cast) {
    const hasPair=cast[0].weapon==='staff'&&cast[1].weapon==='knife';
    for(let i=0;i<rows.length;i++) {
      const r=rows[i],prev=rows[i-1],next=rows[i+1];
      const b=plain(r.b),a=plain(r.a);
      if(hasPair && /nhay/.test(a) && /khong trung|tren khong/.test(b)) {
        const hit=rows.slice(i+1,i+4).find(s=>/bien mat khoi tay|roi tay/.test(plain(s.b)));
        if(hit) {
          if(prev&&/bay lui/.test(plain(prev.b))) {
            prev.moves[1]='airCarry';
            if(rows[i-2]?.moves[1]==='floatBack') {
              rows[i-2].moves[1]='sideStagger';
              delete rows[i-2].until;
            }
          }
          r.pair={start:hit.start,end:hit.end,stop:hit.stop};
          for(let j=i;j<rows.length;j++) {
            const s=rows[j];
            if(s.start>hit.end&&!/bay ve phia sau|va xuong nen|cham san/.test(plain(s.b)))break;
            s.moves=j===i?['airStaffClash','continue']:['continue','continue'];
            s.flight=r.start;
          }
          hit.verifyAir=true;
          continue;
        }
      }
      if(r.flight!=null)continue;
      if(prev && /slow.*diem giao nhau/.test(plain(r.camera)) &&
        prev.moves[0]==='sGuard' && prev.moves[1]==='nSlash') {
        prev.until=prev.walkEnd=r.end;
        prev.stretch=true;
        r.moves=['continue','continue'];
      }
      if(r.moves[1]==='jump'&&next&&/tren khong/.test(plain(next.b))&&
        /doi huong|xoay nguoi/.test(plain(next.b))) {
        r.moves[1]='aerialFlip';
        next.moves[1]='continue';
        r.until=next.end;
        if(rows[i+2]&&/tren khong/.test(plain(rows[i+2].b))) {
          r.until=rows[i+2].end;
          rows[i+2].moves[1]='continue';
        }
      }
      if(hasPair&&/quet ngang/.test(a)&&/truot vao|luot duoi/.test(b))r.moves=['staffHeavySweep','knifeSlipIn'];
      if(/da day/.test(a)&&/bi (hat|day)/.test(b)) {
        r.moves=['sideKick','floatBack'];
        r.push=true;
      }
      if(r.moves[1]==='floatBack'&&next&&/bay lui/.test(plain(next.b))) {
        next.moves[1]='continue';
        r.until=next.end;
        if(rows[i+2]&&/tiep dat|co dap/.test(plain(rows[i+2].b))) {
          rows[i+2].moves[1]='continue';
          r.until=rows[i+2].end;
        }
      }
      if(r.moves[1]==='riseToKnee'&&next?.moves[1]==='oneKnee') {
        r.until=next.end;
        next.moves[1]='continue';
      }
      if(r.moves[1]==='sitDown') {
        for(const s of rows.slice(i+1)){
          if(!/kiet suc|khong con|cui dau/.test(plain(s.b)))break;
          s.moves[1]='continue';
        }
      }
      if(r.moves[0]==='turnAway'&&next&&/buoc/.test(plain(next.a))) {
        next.moves[0]='walkAway';
        if(rows[i+2]&&/dung lai/.test(plain(rows[i+2].a))) {
          next.walkEnd=rows[i+2].end;
          rows[i+2].moves[0]='continue';
          if(rows[i+3]&&/tien canh/.test(plain(rows[i+3].a)))rows[i+3].moves[0]='continue';
        }
      }
    }
  }
  const allowed=new Set(['idle','step','run','sneak','walk','jump','continue','twoSparks','spark','touchShoulder']);
  function compile(story) {
    const {cast,fps}=story;
    const frames=FrameWriter.validate(story.sections,fps,story.frames);
    if(story.staging==='phrases')return PhraseBoard.compile(story,frames);
    if(cast?.length!==2||!roles.every((id,i)=>cast[i].id===id&&WEAPONS.includes(cast[i].weapon)))
      throw Error('Bảng cần hai vai a và b với đạo cụ hợp lệ.');
    const rows=story.sections.map(s=>{
      const stop=Number(plain(s.camera).match(/hit\s*stop\s*(\d+)/)?.[1]||0);
      if(s.moves?.length!==2||!Array.isArray(s.moves))throw Error('Dòng '+s.line+' · Cần hai lựa chọn động tác.');
      return {start:s.start,end:s.end,line:s.line,a:s.a,b:s.b,camera:s.camera,moves:s.moves.slice(),
        stop:Math.min(stop,s.end-s.start),warnings:[],goal:s.goal,act:s.act};
    });
    group(rows,cast);
    const actors=cast.map((c,i)=>({id:c.id,weapon:c.weapon,color:c.color,x:i?882:198,y:1400,style:i?'blade':'brawler'}));
    const seconds=frames/fps,events=[],shots=[],acts=[{t:0,lvl:1}];
    let camera='stage',fadeAt=null;
    for(const [index,r] of rows.entries()) {
      const t=r.start/fps,cam=plain(r.camera);
      r.cam=camera=cameraFor(r,camera);
      r.focus=/can b\b|theo b|tracking b/.test(cam)?'b':'a';
      if(limited.test(cam))r.warnings.push('Góc máy gần đúng · '+camera);
      if(/la (kho|cay|truc)|cuon la|day la|bong do dai|du anh .*?(kep|hai)|du anh bi dut/.test(cam))
        r.warnings.push('Cần duyệt hiệu ứng riêng · '+r.camera);
      if(/tren khong|giua khong trung/.test(plain(r.b)) && r.flight==null)r.checkAir=true;
      if(r.moves.includes('slip'))r.dodge=roles[r.moves.indexOf('slip')];
      if(/nhac ngat|ngat nhac/.test(cam))acts.push({t,lvl:0});
      else if(/nhac tang/.test(cam))acts.push({t,lvl:3});
      else if(/nhac giam/.test(cam))acts.push({t,lvl:1});
      if(/fade to black/.test(cam))fadeAt=t;
      if(r.verifyAir) {
        acts.push({t:Math.max(0,t-.1),lvl:0,sync:'beforeAir'},{t:(r.end+1)/fps,lvl:2,sync:'afterAir'});
      }
      r.slow=!!r.stretch||/slow.?mo|quay cham/.test(cam);
      r.contact=/giao nhau|va cham|hit\s*stop|tiep xuc|impact flash/.test(cam)&&!r.verifyAir;
      r.moves.forEach((move,i)=>{
        const actor=roles[i];
        if(move==='continue'||move==='airStaffClash'&&r.pair)return;
        const pose=Object.hasOwn(POSES,move);
        if(!move||!pose&&!allowed.has(move)&&!Object.hasOwn(MOVES,move)&&!MOCAP.tracks[move]?.meta){
          r.warnings.push(actor.toUpperCase()+' · Chưa có động tác cho “'+r[actor]+'”');
          return;
        }
        const span=(i?r.until:r.walkEnd)??r.end;
        const start=r.push&&i?r.start+Math.floor((r.end-r.start)*.52):r.start;
        const duration=Math.max(DT,(span+1-start)/fps-(move==='airCarry'?-DT:DT*1.1));
        const spark=move==='spark'||move==='twoSparks';
        const ev={t:start/fps,actor,action:spark?'bladeThrow':pose?'pose':move==='touchShoulder'?'hold':move,duration,
          line:r.line,frame:start,real:!!MOVES[move]?.mocapSrc,hitstop:0,shake:0,travel:.22};
        if(move==='touchShoulder')Object.assign(ev,{target:roles[1-i],part:'shoulder',hand:'handB'});
        if(pose){ev.pose=move;ev.hold=true}
        if(spark) {
          ev.sparks=move==='twoSparks'?2:1;
          const reply=rows[index+1];
          if(reply&&/gat .*?(vat the|am khi)/.test(plain(reply[roles[1-i]]))) {
            r.deflect=roles[1-i];
            r.twoPaths=ev.sparks===2&&/tranh/.test(plain(reply[roles[1-i]]));
          }
        }
        if(move==='jump')ev.height=240;
        events.push(ev);
      });
      shots.push({time:t,line:r.line,actor:'F'+r.start+'–'+r.end,label:r.moves.map(m=>m||'chưa có').join(' / '),camera});
    }
    const script={title:story.title,titleFor:0,actors,events,board:{rows,frames},fps,duration:seconds,
      scene:'bamboo',landscape:story.landscape||'grove',combat:'v2',pace:'duel',physics:'cinematic',soft:true,
      fadeAt,music:{bpm:132,acts:acts.sort((a,b)=>a.t-b.t),end:seconds}};
    return {script,seconds,shots,notes:['Bản diễn thử theo bảng · '+frames+' khung. Mỗi ô chọn động tác chính. Cần duyệt các động tác phụ và hiệu ứng.']};
  }

  const tickAt=(frame,fps)=>Math.floor(frame*60/fps);
  const frameAt=w=>Math.ceil((w.frame-1)*w.sc.fps/60);
  function prepare(w) {
    if(w.sc.board.cues)return PhraseBoard.prepare(w);
    const {rows}=w.sc.board, tick=w.frame-1,fps=w.sc.fps;
    while(w.boardIndex<rows.length && tickAt(rows[w.boardIndex].start,fps)<=tick) {
      const r=rows[w.boardIndex++];
      const current=w.boardLog[w.boardIndex-1]={frame:frameAt(w),played:[],warnings:[]};
      const focus=w.byId[r.focus];
      if(w.shot?.mode!==r.cam||w.shot?.a!==focus)
        duelBeatCamera(w,{cam:r.cam},focus,w.actors.find(a=>a!==focus));
      if(r.pair) {
        const duration=((r.pair.start+r.pair.end)/2-r.start)/fps/.56;
        startAirStaffClash(w,w.byId.a,w.byId.b,{duration,gap:390,carry:true,stop:r.pair.stop},{id:'board',i:r.line});
        current.played.push('airStaffClash');
      }
    }
    while(w.ev<w.sc.events.length&&tickAt(w.sc.events[w.ev].frame,fps)<=tick) {
      const e=w.sc.events[w.ev++],a=w.byId[e.actor],o=w.actors.find(p=>p!==a);
      const r=rows[w.boardIndex-1],log=w.boardLog[w.boardIndex-1];
      const move=e.pose||e.action;
      if(e.line!==r.line||a.phys?.air) {
        log.warnings.push('Không thể chuyển sang '+move+' đúng lúc F'+e.frame);
        continue;
      }
      const ev={...e,t:w.t,retime:r.slow};
      // Dàn đội hình tương đối, giữ khoảng trống sau nhiều lần đổi hướng.
      const dir=Math.sign(o.x-a.x)||1, gap=Math.abs(o.x-a.x);
      const dx={run:gap-315,sneak:gap-335,step:68,walk:90,knifeSlipIn:gap-300,
        doubleVeer:Math.max(108,gap-366),floatBack:-295,airCarry:-134,
        backLeap:-176,walkAway:-152,plantTurn:Math.max(0,gap-315),
        backstep:r.moves.includes('plantTurn')?-35:-125}[move]??MOVES[move]?.root?.dx;
      if(dx!=null) {
        const distance=move==='walkAway'?dx:clamp(dx,Math.min(0,gap-830),Math.max(0,gap-278));
        ev.to=[a.x+dir*distance,a.ground];
      }
      if(move==='turnAway') {
        a.fTarget=a.fx=dir;
        a.fv=0;
      }
      if(move==='walkAway')a.fTarget=-dir;
      if(move==='riseToKnee')a.koLoser=true;
      if(move==='circleGlow'||a.motion?.def?.key==='circleGlow')a.sp.wAng.x=wrapAngle(a.sp.wAng.x);
      w.fire(ev);
      log.played.push(e.actor+' '+(e.src||move));
      if(move==='hold'&&w.contactLog.at(-1)?.state!=='active')log.warnings.push('Tay chưa chạm vai ở mốc này.');
      if(e.sparks) {
        if(r.deflect) {
          const guard=WEAPON_GUARD[o.weapon]||'highBlock';
          w.fire(normEvent(w,{actor:o.id,t:w.t,action:guard,duration:e.duration+.25}));
          log.played.push(o.id+' '+guard);
        }
        for(let j=0;j<e.sparks;j++)
          w.bladeQ.push({at:w.t+e.duration*.37,me:a,other:o,dir,beat:{spark:true,arc:j?1040:245,
            speed:j?720:1120,highPath:!!(j&&r.twoPaths),sourceLine:r.line}});
      }
    }
  }
  function observe(w) {
    if(w.sc.board.cues)return PhraseBoard.observe(w);
    const r=w.sc.board.rows[w.boardIndex-1],log=w.boardLog[w.boardIndex-1];
    if(!r)return;
    const [a,b]=w.actors;
    if(r.checkAir&&b.yOff<-35)log.airborne=true;
    if(r.dodge&&!log.overlap) {
      const [who,other]=r.dodge==='a'?[a,b]:[b,a];
      const overlap=closestContact(weaponCapsules(other),getCapsules(who,['head','torso']));
      if(overlap?.d<=0)log.overlap=frameAt(w);
    }
    if(!log.air&&w.hitLog.at(-1)?.beat?.startsWith('board:')&&w.releasedKnife&&!w.boardDrop) {
      w.boardDrop=log.air={frame:frameAt(w),a:Math.round(-a.yOff),b:Math.round(-b.yOff)};
      b.koLoser=true;
      b.finaleDone=true; // Bảng có nhịp đáp sân riêng.
    }
    if(!r.contact||log.touch!=null)return;
    const shapes=x=>[...weaponCapsules(x),...getCapsules(x,['foreArmF','foreArmB','shinF','shinB'])];
    const touch=closestContact(shapes(a),shapes(b));
    if(touch?.d<=0) {
      log.touch=frameAt(w);
      const {x,y}=touch.q;
      w.burst(x,y,-Math.PI/2,2,14,['#fff2c4','#a2eaff'],320,850,.25,4);
      w.sfx('clash',a,.69);
      w.shake=Math.max(w.shake,7);
      if(r.stop)w.freeze=Math.round(r.stop*60/w.sc.fps);
    }
  }

  function report(w) {
    if(w.sc.board?.cues)return PhraseBoard.report(w);
    const rows=(w.sc.board?.rows||[]).map((r,i)=>{
      const log=w.boardLog[i],warnings=[...r.warnings,...(log?.warnings||[])];
      if(!log||log.frame>r.start)warnings.push('Nhịp bắt đầu muộn hoặc chưa chạy.');
      if(r.contact&&log?.touch==null)warnings.push('Chưa đo được điểm giao của hai vai hoặc đạo cụ.');
      if(r.checkAir&&!log?.airborne)warnings.push('B chưa rời sân đủ rõ trong khoảng hình này.');
      if(log?.overlap!=null)warnings.push('Dáng né vẫn giao với đạo cụ ở F'+log.overlap+'.');
      if(r.deflect) {
        const outcomes=w.hitLog.filter(h=>h.beat==='spark:'+r.line);
        if(outcomes.length!==1||outcomes[0].result!=='block')
          warnings.push('Phản ứng với đốm sáng cần xem lại · '+outcomes.map(h=>h.result).join(', '));
      }
      if(r.verifyAir) {
        const drop=w.boardDrop;
        if(!drop||drop.frame<r.start||drop.frame>r.end||Math.min(drop.a,drop.b)<95)
          warnings.push('Thiếu va chạm trên không và rơi đạo cụ đúng mốc.');
      }
      return {...r,...log,warnings};
    });
    const results=new Map(w.hitLog.filter(h=>h.beat).map(h=>[h.beat,h]));
    for(const x of w.exchanges) {
      for(const [i,beat] of x.beats.entries()) {
        const hit=results.get(x.id+':'+i);
        const dodge=['jump','slip','duck','backstep','roll','dive','backflip','slideLow'].includes(beat.hit);
        const guard=['block','crossBlock','parry','highBlock','lowBlock'].includes(beat.hit);
        const expected=beat.expect||(dodge?'dodged':guard?'block':null);
        const errors=[];
        if(i>=x.i)errors.push('Chưa chạy nhịp.');
        else if(expected&&hit?.result!==expected&&!(expected==='miss'&&['whiff','dodged'].includes(hit?.result))
          &&!(dodge&&!beat.expect&&hit?.result==='whiff'))errors.push((beat.expect||beat.hit)+' → '+(hit?.result||'chưa có kết quả'));
        const start=hit?.videoFrame??Math.floor((w.beatLog.find(b=>b.x===x.id&&b.i===i&&b.videoT!=null)?.videoT||0)*w.sc.fps);
        if(beat.window&&(!hit||start<beat.window[0]||start>beat.window[1]))
          errors.push('Chạm ngoài F'+beat.window.join('–'));
        if(errors.length)rows.push({start,line:beat.line,played:['#'+(i+1)+' '+beat.do],warnings:errors});
      }
    }
    return rows;
  }
  return {compile,prepare,observe,report,frameAt,tickAt};
})();
