'use strict';

// Dáng tự diễn có thể dùng độc lập trong JSON hoặc theo ô của bảng phân cảnh.
(() => {
  const low={base:'standCrouch',pelvisH:148,lean:.62,headTilt:-.3,fFx:107,fBx:-145};
  const lift={base:'tuck',lean:-.32,headTilt:.24,hBx:-124,hBy:46,fFy:-88,fBy:-122};
  const rest={base:'standRelax',pelvisH:251,fFx:36,fBx:-36};
  POSES.seatedRest={...POSES.sit,lean:.24,headTilt:.44,hFx:75,hFy:158,hBx:-90,hBy:145};
  const knee={pelvisH:106,fFx:154,fBx:-204,fBy:-11,fFy:-2};
  POSES.oneKnee={...POSES.kneelPain,...knee};
  POSES.lookUp={...POSES.oneKnee,lean:.17,headTilt:-.38,hFy:113};
  POSES.headLow={...POSES.kneelDefeat,...knee,lean:1.04,headTilt:.24,hBx:42,hBy:172};
  POSES.leaveStage={...POSES.standRelax,pelvisH:251,fFx:37,fBx:-37,hFx:15,hFy:-29,wAng:-3.03};
  function clip(key,name,dur,frames,extra={}) {
    MOVES[key]={key,name,dur,acting:true,handsBusy:true,cues:[],keys:frames.map(([t,pose,ease])=>({t,pose,ease})),...extra};
  }
  const dust=t=>({t,do:'dust',k:.65});
  const sound=(t,sfx)=>({t,do:'sfx',sfx,k:.7});
  clip('doubleVeer','Lướt đổi hướng hai lần',.78,[
    [0,'standAlert'],[.16,low],[.32,{...low,lean:.19,fFy:-64}],
    [.5,{...low,lean:-.19,hBx:-121,fBy:-45}],[.73,{...low,hBx:-118,fFx:68}],
    [.9,{...low,lean:.41,fBy:-55}],[1,'standAlert']
  ],{root:{dx:210,path:[[0,0],[.28,.65],[.52,.23],[1,1]]},ghost:[.13,.78],
    cues:[sound(.1,'dash'),dust(.32),dust(.54)]});
  clip('plantTurn','Chạm nền rồi đổi hướng',.72,[
    [0,low],[.35,{base:'handPlant',pelvisH:90,lean:.96,hBx:78,hBy:178,fBy:-57}],
    [.54,{base:'handPlant',pelvisH:81,lean:1.02,fBy:-74}],[.76,low],[1,'standAlert']
  ],{root:{dx:75},cues:[dust(.35)]});
  clip('oneFootRise','Đáp một chân rồi đứng lên',.68,[
    [0,{...low,fBy:-95}],[.26,{base:'handPlant',lean:.9,pelvisH:88,fBy:-45}],
    [.56,{base:'kneelPain',headTilt:-.23}],[1,'standAlert']
  ],{cues:[dust(.22),sound(.23,'land')]});
  clip('readPause','Đứng yên, mắt dõi theo',.65,[
    [0,'standAlert'],[.4,{...rest,headTilt:.2,hFx:69,hFy:55,wAng:.1}],
    [.84,{...rest,headTilt:-.18,hFx:69,hFy:55,wAng:.04}],[1,'standAlert']
  ],{cues:[sound(.25,'breakBeat')]});
  clip('highLowShift','Đổi dáng cao xuống thấp',.57,[
    [0,'standAlert'],[.33,{...rest,hFy:-78,headTilt:-.19}],[.48,{...rest,hFy:-77}],
    [.7,{...low,pelvisH:132},'easeInCubic'],[1,low]
  ],{ghost:[.46,.66],cues:[dust(.72)]});
  clip('circleGlow','Vòng sáng rồi thu đà',.85,[
    [0,'standGuard'],[.23,{base:'standGuard',lean:-.2,wAng:-1.3,hFy:-57}],
    [.52,{base:'standCrouch',hFx:133,hFy:12,wAng:1.42,aura:.84},'linear'],
    [.78,{base:'standAlert',wAng:3.37,hFx:85,hFy:85,aura:.53},'linear'],
    [1,{base:'standGuard',wAng:5.38},'easeOutCubic']
  ],{slashing:[.18,.84],cues:[sound(.25,'slash'),dust(.63)]});
  clip('ribbonFlurry','Ba nhịp vệt sáng',.63,[
    [0,'standAlert'],[.15,{...low,hFx:159,hFy:3,wAng:.65}],
    [.3,{base:'standAlert',wAng:-1.4}],[.46,{base:'standGuard',lean:.31,hFx:148,wAng:-.21}],
    [.61,{base:'standCrouch',wAng:1.3}],[.79,{...low,hFx:144,hFy:-69,wAng:-1.03}],[1,'standAlert']
  ],{slashing:[.07,.84],ghost:[.32,.79],cues:[.1,.39,.69].map(t=>sound(t,'slash'))});
  clip('doubleRibbon','Hai nhịp vệt sáng',.54,[
    [0,'standAlert'],[.27,{...low,hFx:145,wAng:.7}],[.49,{base:'standGuard',wAng:-1.33}],
    [.74,{...low,hFx:158,wAng:-.12}],[1,'standAlert']
  ],{slashing:[.15,.8],cues:[sound(.16,'slash'),sound(.61,'slash')]});
  clip('floatBack','Bay lùi, đáp chân và trượt',1.15,[
    [0,'standAlert'],[.16,{...lift,lean:-.62}],[.42,lift],[.68,{...low,fBy:-55}],
    [.77,{...low,pelvisH:138}],[.9,low],[1,'standAlert']
  ],{root:{dx:-300,h:198,a0:.04,a1:.75,t0:0,t1:1,ease:'easeOutCubic'},
    cues:[sound(.15,'dash'),dust(.75),sound(.75,'land'),dust(.92)]});
  clip('airCarry','Bắt đầu đường bay lùi',.55,[
    [0,'standAlert'],[.36,{...lift,lean:-.52}],[1,lift]
  ],{root:{dx:-156,h:232,a0:0,a1:2},ghost:[.2,.9]});
  clip('riseToKnee','Chống tay, gượng dậy rồi khuỵu',1.12,[
    [0,'liePain'],[.24,{base:'liePain',rot:-.96}],[.51,'handPlant'],
    [.69,{base:'oneKnee',pelvisH:158,lean:.42,headTilt:-.14}],[.9,'oneKnee'],[1,'oneKnee']
  ],{fromDown:true,startStance:'stand',endStance:'oneKnee',face:'hurt',cues:[dust(.42),sound(.8,'exhale')]});
  clip('lookAgain','Ngước nhìn lần cuối',.57,[[0,'oneKnee'],[.73,'lookUp'],[1,'lookUp']],
    {fromDown:true,endStance:'lookUp'});
  clip('bowHead','Buông vai, cúi đầu',.6,[[0,'lookUp'],[.76,'headLow'],[1,'headLow']],
    {fromDown:true,endStance:'headLow'});
  clip('sitDown','Ngồi xuống nghỉ',.58,[[0,'headLow'],[.6,{base:'sit',lean:.34}],[1,'seatedRest']],
    {fromDown:true,endStance:'seatedRest',cues:[dust(.69)]});
  clip('turnAway','Quay đi',.62,[[0,rest],[.58,{...rest,lean:.12,headTilt:.13}],[1,rest]],
    {lockFacing:true,turnAway:true,endStance:'leaveStage'});
  clip('walkAway','Bước đi rồi dừng',1.1,[
    [0,rest],[.25,{...rest,fFy:-37,fFx:68,hFy:99}],[.5,{...rest,fFx:82,fBx:-78,pelvisH:238}],
    [.76,{...rest,fBy:-38,fBx:29,hFy:5,wAng:-1.6}],[1,'leaveStage']
  ],{lockFacing:true,root:{dx:-150},endStance:'leaveStage',cues:[dust(.45),dust(.93)]});
})();
