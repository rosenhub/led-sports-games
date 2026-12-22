/*! Racing rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld racing. Three lanes, four gears and traffic coming down the track.
// Left and right change lanes, A shifts up when the revs are high, B brakes. A
// crash shoves you backward until you change lanes. Every lap moves your car up
// the glass, so there is less room to see what is coming.
import {clamp,chance,roll,frame,rest,finish,again,heat} from '../../core/kit.js'
export const TRACK=3,ROWS=9,LAPS=4,LAP=100
export const tune={gears:[0,4,6.6,9.6,13],rev:[0,600,800,1000,1200],heat:.018,turbo:1700,turboPush:1.4,space:5.8,spaceStep:.13,spaceFloor:4,two:.65,twoStep:.04,drift:.9,swerve:0,swerveStep:.035,
  close:330,lap:15000,lapStep:900,lapFloor:4500,start:26000,push:2.6,rival:8.3,rivalStep:.35,rivalTop:12.4}
export const limit=l=>Math.max(41000,58000-1800*l)
export function racing(mode='solo',level=0){
  const s=frame(7,mode,level,{lane:1,gear:1,rev:0,dist:0,far:0,cars:[],spawn:9,turbo:0,boost:0,stuck:null,stage:0,passed:0,crashes:0,rival:0,rivalLane:0,rivalWait:0,sayT:0,say:'',dodge:9e9,left:-1,free:1,
    time:mode==='solo'?limit(level):mode==='ranked'?tune.start:0,clock:0})
  return s
}
export const lap=s=>Math.min(s.mode==='ranked'?999:LAPS,Math.floor(Math.max(0,s.far)/LAP)+1)
// Your row on the glass. 0 is the bottom.
export const place=s=>Math.min(3,s.mode==='ranked'?Math.floor((lap(s)-1)/2):lap(s)-1)
export const speed=s=>s.stuck?-tune.push:tune.gears[s.gear]*(.82+.18*s.rev)*(s.boost>0?tune.turboPush:1)*(1+tune.heat*Math.min(16,heat(s)))
export const ready=s=>s.gear<4&&s.rev>=.75
const tell=(s,m)=>{s.say=m;s.sayT=800}
function traffic(s){
  // There is always a way through, and never further than the last gap allows.
  while(s.spawn<s.dist+ROWS+3){
    const h=heat(s)+Math.max(0,lap(s)-1)*.6,two=chance(s)<tune.two+tune.twoStep*h
    let free=roll(s,TRACK)
    if(two&&Math.abs(free-s.free)>1)free=1
    for(let l=0;l<TRACK;l++)if(two?l!==free:l===(free+1)%TRACK)s.cars.push({lane:l,at:s.spawn,swerve:!two&&chance(s)<tune.swerve+tune.swerveStep*h?s.spawn-4.5:null})
    if(two)s.free=free
    s.spawn+=Math.max(tune.spaceFloor,tune.space-tune.spaceStep*h)*(.85+.4*chance(s))
  }
}
const at=(s,l,near=.8)=>s.cars.find(c=>c.lane===l&&Math.abs(c.at-s.dist)<near)
function crash(s,car){
  s.stuck=car;s.crashes++;s.gear=1;s.rev=0;s.boost=0;s.turbo=0;tell(s,'Crash! Change lanes');return 'tackle'
}
function passing(s,c){
  c.done=true;s.passed++
  if(s.mode==='ranked')s.points+=5*s.gear
  if(Math.abs(c.lane-s.lane)===1&&s.left===c.lane&&s.dodge<tune.close*2){
    // Leave it late and you earn turbo.
    s.turbo=Math.min(3,s.turbo+1);if(s.mode==='ranked')s.points+=25
    tell(s,s.turbo===3?'Turbo ready! Press A':'Close one! Turbo +1');return 'first'
  }
}
export function racingInput(s,id){
  if(s.finish)return again(s,id,racing)
  if(s.phase==='result')return
  if(s.phase==='ready'){s.begun=true;s.phase='play';s.t=0;return 'boost'}
  if(id==='left'||id==='right'){
    const to=s.lane+(id==='left'?-1:1);if(to<0||to>=TRACK)return
    const hit=at(s,to);if(hit&&hit!==s.stuck)return s.stuck?undefined:'miss'
    const c=s.cars.find(c=>c.lane===s.lane&&!c.done&&c.at>s.dist)
    s.left=s.lane;s.dodge=c&&(c.at-s.dist)/Math.max(1,speed(s))*1000<tune.close*1.6?0:9e9
    if(s.stuck){s.stuck.done=true;s.stuck=null;s.gear=1;s.rev=.5}
    s.lane=to;return 'dodge'
  }
  if(s.stuck)return
  if(id==='a'){
    if(s.gear===4&&s.turbo===3&&s.boost<=0){s.boost=tune.turbo;s.turbo=0;return 'boost'}
    if(s.gear===4)return
    if(!ready(s)){s.rev=Math.max(0,s.rev-.35);tell(s,'Too soon. Wait for revs');return 'back'}
    s.gear++;s.rev=0;return 'snap'
  }
  if(id==='b'&&(s.gear>1||s.boost>0)){s.boost=0;s.gear=Math.max(1,s.gear-1);s.rev=.75;return 'row'}
}
function rival(s,dt){
  const h=s.level,gap=s.rival-s.dist
  // He eases off a little when he is well ahead and digs in when he is behind.
  const base=Math.min(tune.rivalTop,tune.rival+tune.rivalStep*h),v=s.rivalWait>0?0:base*(gap>12?.86:gap<-12?1.12:1)
  s.rivalWait-=dt;s.rival+=v*dt/1000
  if((s.rivalT=(s.rivalT??0)+dt)>1000){s.rivalT-=1000;if(chance(s)<.04)s.rivalWait=900;s.rivalLane=clamp(s.rivalLane+roll(s,3)-1,0,2)}
}
function after(s){return finish(s,s.good,s.message)}
export function racingAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt
  if(s.phase==='result')return s.t>=1200?after(s):undefined
  s.clock+=dt;s.sayT=Math.max(0,s.sayT-dt);s.dodge+=dt;s.boost=Math.max(0,s.boost-dt)
  const was=lap(s);let cue
  if(!s.stuck)s.rev=Math.min(1,s.rev+dt/tune.rev[s.gear])
  s.dist+=speed(s)*dt/1000
  for(const c of s.cars){
    if(c===s.stuck){c.at=s.dist+.8;continue}
    c.at-=tune.drift*dt/1000
    // Some drivers change lanes in front of you. They blink first.
    if(c.swerve!=null&&s.dist>c.swerve-1.8)c.blink=true
    if(c.swerve!=null&&s.dist>c.swerve){const to=c.lane===1?roll(s,2)*2:1;if(!s.cars.some(o=>o!==c&&o.lane===to&&Math.abs(o.at-c.at)<2.2)&&c.at-s.dist>2.4)c.lane=to;c.swerve=null;c.blink=false}
    if(c.done)continue
    if(!s.stuck&&c.lane===s.lane&&Math.abs(c.at-s.dist)<.8)cue=crash(s,c)
    else if(c.at<s.dist-.8)cue=passing(s,c)||cue
  }
  if(s.cars.length&&s.cars[0].at<s.dist-5)s.cars=s.cars.filter(c=>c.at>s.dist-5)
  s.far=Math.max(s.far,s.dist);traffic(s)
  if(s.mode==='versus')rival(s,dt)
  else if((s.time=Math.max(0,s.time-dt))<=0){rest(s,"Time's up",false,'over');return 'defeat'}
  if(lap(s)>was||s.mode!=='ranked'&&s.far>=LAP*LAPS){
    if(s.mode==='ranked'){s.stage=was;s.us=was;s.points+=200+20*was;s.time=Math.min(60000,s.time+Math.max(tune.lapFloor,tune.lap-tune.lapStep*was));tell(s,'Lap '+was+'! More time');return 'first'}
    s.us=was
    if(s.far>=LAP*LAPS){s.us=LAPS;s.them=s.mode==='versus'?Math.min(LAPS-1,Math.floor(s.rival/LAP)):0;rest(s,s.mode==='versus'?'You win the race!':'Checkered flag!',true,'over');return 'touchdown'}
    tell(s,was===LAPS-1?'Last lap!':'Lap '+(was+1));cue='first'
  }
  if(s.mode==='versus'&&s.rival>=LAP*LAPS){s.them=LAPS;s.us=Math.min(LAPS-1,Math.floor(s.far/LAP));rest(s,'CPU wins the race',false,'over');return 'defeat'}
  return cue
}
const seen=(s,l,rows)=>s.cars.find(c=>!c.done&&c.lane===l&&c.at>s.dist-.9&&c.at<s.dist+rows)
export function racingPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.message
  if(!s.begun)return s.mode==='solo'?'4 laps in '+Math.round(limit(s.level)/1000)+' seconds':s.mode==='ranked'?'Laps add time':'First to finish 4 laps'
  if(s.stuck)return 'Crash! Change lanes'
  if(s.sayT>0)return s.say
  return ready(s)?'Shift up! Press A':s.gear===4&&s.turbo===3?'Turbo ready! Press A':s.boost>0?'Turbo!':'Find the open lane'
}
