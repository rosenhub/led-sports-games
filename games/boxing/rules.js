/*! Boxing rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld boxing. Punches travel light by light at the head or the body, and a
// glove at the same height stops them. A punches high, B punches low, up and
// down move your guard, left leans back and right fakes. Land enough in a short
// time without being hit back and he goes down.
// Heights: 0 is the head, 1 is the body.
import {clamp,chance,roll,frame,rest,finish,again,heat} from '../../core/kit.js'
export const REACH=5,ROUNDS=3,ROUND=45000,DRILL=60000,WIND=8,DOWN=5
export const tune={fly:250,back:150,open:400,whiff:640,combo:1700,habit:.5,cover:.7,answer:.75,answerLoad:.62,breath:900,climb:1.5,drag:9000,match:7,lean:380,leanWait:760,
  load:420,loadStep:26,loadFloor:110,foeFly:300,foeFlyStep:9,foeFlyFloor:140,think:1050,thinkStep:60,thinkFloor:330,
  react:130,reads:.55,readStep:.04,shift:950,shiftStep:35,fooled:.7,flurry:.14,flurryStep:.05,interrupt:.75}
const fighter=()=>({guard:0,arm:null,stun:0,hurt:0,hurtT:0,lean:0,cool:0,flash:0})
export function boxing(mode='solo',level=0){
  const s=frame(6,mode,level,{part:1,stage:0,kos:0,downs:[0,0],land:[0,0],time:mode==='versus'?ROUND:mode==='solo'?DRILL:0,wind:WIND})
  return line(s)
}
function line(s){
  s.you=fighter();s.foe=fighter();s.bout=0;s.breath=0;s.think=1100;s.load=null;s.shift=700;s.last=9e9;s.habit=.5;s.say='';s.sayT=0;s.chain=0;s.read=null;s.phase='ready';s.t=0
  return s
}
// Tougher every level, every knockout, and the longer a ranked bout drags on.
const tough=s=>s.mode==='ranked'?s.kos*tune.climb+Math.floor((s.bout??0)/tune.drag):heat(s)+(s.mode==='versus'?tune.match:0)
const curve=(base,step,floor,s)=>Math.max(floor,base-step*tough(s))
export const need=s=>s.mode==='versus'?6:6+Math.min(5,Math.floor(tough(s)/2))
const tell=(s,m)=>{s.say=m;s.sayT=900}
// A fighter is wide open while an arm is out or while off balance.
export const openTo=(f,h)=>f.stun>0||f.arm||f.guard!==h
function knock(s,mine){
  // `mine` means you landed it.
  s.downs[mine?1:0]++
  s.you.arm=s.foe.arm=null;s.load=null
  if(mine){
    if(s.mode==='ranked'){s.kos++;s.stage=s.kos;s.points+=500+100*s.kos;s.us++}
    const over=s.mode!=='versus'||s.downs[1]===3
    rest(s,s.mode==='solo'||over?'Knockout!':'Knockdown!',true,over?'ko':'up');return 'touchdown'
  }
  s.phase='count';s.t=0;s.rise=0;s.message='You are down!';s.good=false;return 'defeat'
}
export const taps=s=>8+4*s.downs[0]
function land(s,mine,h){
  const a=mine?s.you:s.foe,b=mine?s.foe:s.you
  a.arm=null;a.cool=tune.back
  if(b.lean>0){a.stun=tune.whiff;if(!mine){tell(s,'He missed! Hit back');if(s.mode==='ranked')s.points+=10}return 'dodge'}
  if(!openTo(b,h)){
    a.stun=mine?tune.back+120:Math.max(260,tune.open-14*tough(s))
    if(!mine)tell(s,'Blocked! Hit back')
    else{
      // Punch into a glove and he answers straight away.
      s.wind=Math.max(0,s.wind-1)
      if(!s.load&&!b.arm&&b.stun<=0&&chance(s)<tune.answer+.03*tough(s))s.load={h:1-a.guard,t:curve(tune.load,tune.loadStep,tune.loadFloor,s)*tune.answerLoad}
    }
    return 'tackle'
  }
  // Catch him off balance and it counts double.
  const n=b.stun>0?2:1
  b.stun=0
  b.hurt+=n;b.hurtT=tune.combo;a.hurt=0;a.hurtT=0;b.flash=220
  if(b.arm){b.arm=null;b.cool=200}
  if(mine){
    s.land[0]+=n;if(s.mode!=='ranked')s.us+=n;else s.points+=n>1?50:20
    if(s.load&&chance(s)<tune.interrupt){s.load=null;s.think=Math.max(s.think,500);tell(s,'Beat him to it!')}else if(n>1)tell(s,'Counter! Counts double')
    // He covers up where you just hit him.
    if(chance(s)<tune.cover)s.shift=Math.min(s.shift,140),s.cover=h
  }else{s.land[1]+=n;if(s.mode!=='ranked')s.them+=n}
  if(b.hurt>=(mine?need(s):DOWN))return knock(s,mine)
  return mine?'first':'miss'
}
function punch(s,h){
  const y=s.you
  if(y.arm||y.cool>0||y.stun>0||y.lean>0)return
  if(s.wind<1){tell(s,'Out of breath. Wait');return 'back'}
  s.wind--;s.breath=0
  // He learns which punch you like.
  s.habit+=(h-s.habit)*.3
  y.arm={h,t:0,dur:tune.fly};s.last=0
  // He may see it coming.
  s.read=chance(s)<tune.reads+tune.readStep*tough(s)?tune.react*(.7+.7*chance(s)):null
  return 'step'
}
function mind(s,dt){
  const f=s.foe
  if(s.read!=null&&s.you.arm&&(s.read-=dt)<=0){if(f.stun<=0&&!f.arm)f.guard=s.you.arm.h;s.read=null}
  if(f.stun>0||f.arm)return
  if(s.load){
    if((s.load.t-=dt)<=0){f.arm={h:s.load.h,t:0,dur:curve(tune.foeFly,tune.foeFlyStep,tune.foeFlyFloor,s)};s.load=null;return 'move'}
    return
  }
  if((s.shift-=dt)<=0){
    f.guard=s.cover??(chance(s)<tune.habit?chance(s)<s.habit?1:0:1-f.guard);s.cover=undefined;s.shift=Math.max(420,tune.shift-tune.shiftStep*tough(s))*(.6+.8*chance(s))
  }
  if((s.think-=dt)<=0&&f.cool<=0){
    // Mostly he goes where your glove is not. That is what the warning is for.
    const h=chance(s)<.72?1-s.you.guard:s.you.guard,more=s.chain<2&&chance(s)<tune.flurry+tune.flurryStep*tough(s)
    s.load={h,t:curve(tune.load,tune.loadStep,tune.loadFloor,s)*(s.chain?.65:1)}
    s.chain=more?s.chain+1:0
    s.think=more?120:Math.max(tune.thinkFloor,tune.think-tune.thinkStep*tough(s))*(.6+.8*chance(s))
  }
}
function decide(s){
  const [a,b]=s.downs,mine=s.us+5*b,his=s.them+5*a
  return finish(s,mine>his,mine===his?'Draw':mine>his?'You win on points':'CPU wins on points')
}
function after(s){
  if(s.mode==='solo'&&s.next==='ko')return finish(s,true,'Knockout!')
  if(s.mode==='versus'&&s.next==='ko')return finish(s,true,'You win by KO!')
  if(s.next==='bell'){
    if(s.mode==='solo')return finish(s,false,'Saved by the bell')
    if(s.part===ROUNDS)return decide(s)
    s.part++;s.time=ROUND;s.wind=WIND;line(s);return 'row'
  }
  if(s.mode==='ranked')s.wind=WIND
  const {time}=s;line(s);s.time=time;s.phase='play';s.next=null;return 'row'
}
export function boxingInput(s,id){
  if(s.finish)return again(s,id,boxing)
  if(s.phase==='result')return id==='a'&&s.t>650?after(s):undefined
  if(s.phase==='count'){if((id==='a'||id==='b')&&id!==s.lastTap){s.lastTap=id;s.rise++;return 'step'}return}
  if(s.phase==='ready'){s.begun=true;s.phase='play';s.t=0;return 'snap'}
  const y=s.you
  if(id==='a')return punch(s,0)
  if(id==='b')return punch(s,1)
  if(id==='up'||id==='down'){const h=id==='up'?0:1;if(y.guard===h||y.stun>0)return;y.guard=h;return 'dodge'}
  if(id==='left'){if(y.arm||y.leanWait>0||y.stun>0)return;y.lean=tune.lean;y.leanWait=tune.leanWait;return 'move'}
  if(id==='right'){
    // A fake pulls his glove to the wrong place, some of the time.
    if(y.arm||y.cool>0||y.stun>0||s.wind<1)return
    y.cool=170;y.fake=170;s.wind-=.5
    if(!s.load&&!s.foe.arm&&chance(s)<tune.fooled){s.foe.guard=1-s.foe.guard;s.shift=Math.max(s.shift,520)}
    return 'flip'
  }
}
export function boxingAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt;if(s.phase==='play')s.bout=(s.bout??0)+dt
  if(s.phase==='result')return s.t>=(s.next==='ko'?1800:1400)?after(s):undefined
  if(s.phase==='count'){
    if(s.rise>=taps(s)&&s.downs[0]<3&&!(s.mode==='solo'&&s.downs[0]>1)&&!(s.mode==='ranked'&&s.downs[0]>1)){
      const {time}=s;line(s);s.time=time;s.wind=Math.max(4,s.wind);s.phase='play';s.think=900;tell(s,'Back on your feet!');return 'first'
    }
    if(s.t>=(s.downs[0]>=3||s.mode!=='versus'&&s.downs[0]>1?2200:6000))return finish(s,false,s.mode==='ranked'?'Knocked out':'CPU wins by KO')
    return
  }
  for(const f of [s.you,s.foe]){
    for(const k of ['stun','lean','cool','flash'])f[k]=Math.max(0,f[k]-dt)
    if(f.hurtT>0&&(f.hurtT-=dt)<=0)f.hurt=0
  }
  s.you.leanWait=Math.max(0,(s.you.leanWait??0)-dt);s.you.fake=Math.max(0,(s.you.fake??0)-dt);s.sayT=Math.max(0,s.sayT-dt);s.last+=dt
  if(!s.you.arm&&(s.breath+=dt)>=tune.breath){s.breath=0;s.wind=Math.min(WIND,s.wind+1)}
  let cue
  if(s.mode!=='ranked'&&(s.time=Math.max(0,s.time-dt))<=0){s.you.arm=s.foe.arm=null;rest(s,'Bell!',null,'bell');return 'tackle'}
  for(const [f,mine] of [[s.you,true],[s.foe,false]])if(f.arm&&(f.arm.t+=dt)>=f.arm.dur){cue=land(s,mine,f.arm.h)||cue;if(s.phase!=='play')return cue}
  return mind(s,dt)||cue
}
export function boxingPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.next==='ko'?s.mode==='ranked'?'Next one is tougher':'He stays down!':s.next==='up'?'He gets up':s.mode==='versus'&&s.part<ROUNDS?'Round '+(s.part+1)+' next':'Time is up'
  if(s.phase==='count')return s.downs[0]>=3||s.mode!=='versus'&&s.downs[0]>1?'You are out':'Get up! Tap A, B, A, B'
  if(!s.begun)return s.mode==='solo'?'Drop him in 60 seconds':s.mode==='ranked'?'One get-up. Then out':'Three rounds'
  if(s.load||s.foe.arm)return (s.load??s.foe.arm).h?'▼ Body punch! Block low':'▲ Head punch! Block up'
  if(s.sayT>0)return s.say
  return s.foe.stun>0?'He is open! Hit him':s.wind<1?'Out of breath. Wait':s.foe.guard?'Head is open. Press A':'Body is open. Press B'
}
