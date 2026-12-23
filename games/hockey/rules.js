/*! Hockey rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld hockey. Six skaters hold their spots and the puck does the moving.
// The D-pad passes to the teammate in that direction, A shoots and B fakes. The
// goalie slides after the puck, always a beat late. Shoot the moment a pass
// arrives and he may not be there yet. No two face-offs line up the same, and he
// remembers your last few shots, so the same move twice in a row gets read.
// Places are [depth, lane]. Depth 5 is the goal line, lanes 2 to 4 are the net.
import {clamp,chance,roll,frame,rest,finish,verdict,again,heat} from '../../core/kit.js'
import {between} from '../../core/court.js'
export const DEPTH=5,WIDTH=7,PERIODS=3,PERIOD=45000,DRILL=60000
export const spots=[[1,1],[1,3],[1,5],[3,1],[3,3],[3,5]]
export const tune={pace:620,step:36,floor:190,reach:.34,cut:.4,wander:.24,slide:400,slideStep:24,slideFloor:130,react:150,quick:.62,window:420,bite:.8,rebound:.3,jump:60,lost:4000,book:3,read:.92,dive:42,
  cpuPace:430,think:560,poke:.42,stun:650,far:.22}
export function hockey(mode='solo',level=0){
  const down=mode==='solo'?(level<6?1:2):0
  const s=frame(4,mode,level,{us:mode==='solo'?2:0,them:mode==='solo'?2+down:0,part:1,stage:0,goals:0,book:[],time:mode==='versus'?PERIOD:mode==='solo'?DRILL:60000})
  return line(s)
}
function line(s){
  s.h=1;s.def=[[2,2],[2,4],[4,2],[4,4]];s.net=3;s.play='hold';s.air=null;s.loose=null;s.fresh=9e9;s.fakes=0;s.frozen=0;s.wait=700;s.slide=300;s.think=800;s.stun=0;s.phase='ready';s.t=0;s.cool=0;s.route=[]
  return s
}
// The puck drops. Ranked sets its seed after the game is made, so nothing may be
// left to chance before the first press.
function drop(s){
  const two=()=>{const a=roll(s,WIDTH),b=(a+2+roll(s,WIDTH-3))%WIDTH;return [a,b]}
  s.h=roll(s,3);s.net=aim(spots[s.h][1])
  const [a,b]=two(),[c,d]=two();s.def=[[2,a],[2,b],[4,c],[4,d]]
}
const gap=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
const on=(s,c,l)=>s.def.findIndex(f=>f[0]===c&&f[1]===l)
export const puck=s=>spots[s.h]
const slideOf=s=>s.ball?300:Math.max(tune.slideFloor,tune.slide-tune.slideStep*heat(s))
// Shots go to the side of the net they come from. From the middle they go straight.
const aim=l=>l<3?2:l>3?4:3
const freshNow=s=>s.fresh<tune.window
const lost=(s,message)=>{if(s.mode!=='versus')s.time=Math.max(0,s.time-tune.lost);const mine=!s.ball;rest(s,message,!mine,'over');return mine?'tackle':'first'}
export const open=(s,a,b)=>!between(a,b).some(([c,l])=>c<DEPTH&&on(s,c,l)>=0)
// The last two moves before a shot are what he remembers.
const move=s=>s.route&&s.route.slice(-2).join(' ')
export const known=s=>!s.ball&&!!s.route&&s.book.includes(move(s))
export const chanceNow=s=>s.play==='hold'&&!known(s)&&s.net!==aim(puck(s)[1])&&open(s,puck(s),[DEPTH,aim(puck(s)[1])])
export function mate(s,id){
  const row=s.h>2?1:0,col=s.h%3
  const to={left:[row,col-1],right:[row,col+1],up:[row+1,col],down:[row-1,col]}[id]
  return to&&to[0]>=0&&to[0]<2&&to[1]>=0&&to[1]<3?to[0]*3+to[1]:-1
}
function pass(s,to){
  const path=between(puck(s),spots[to])
  s.play='pass';s.air={path,to,t:0,dur:62*path.length+30,from:puck(s)};return 'dodge'
}
function shoot(s){
  const l=aim(puck(s)[1]),path=between(puck(s),[DEPTH,l]),hot=freshNow(s)
  s.play='shot';s.air={path,to:l,t:0,dur:(hot?48:74)*path.length+(hot?20:90),from:puck(s),hot,read:known(s)&&chance(s)<tune.read};s.slide=s.air.read?0:Math.max(s.slide,tune.react);s.fakes=0
  if(s.air.read)s.frozen=0
  if(!s.ball&&s.route)s.book=[...s.book.filter(m=>m!==move(s)),move(s)].slice(-tune.book)
  return 'crack'
}
function fake(s){
  // He falls for it less every time you try in a row.
  s.cool=260;s.fresh=9e9
  if(chance(s)<tune.bite*.45**s.fakes){s.frozen=620;s.lean=s.net}
  s.fakes++;return 'flip'
}
function scored(s){
  s[s.ball?'them':'us']++
  const hot=s.air?.hot
  if(!s.ball&&s.mode==='ranked'){s.goals++;s.points+=300+30*s.stage+(hot?150:0);s.stage=Math.floor(s.goals/2);s.time=Math.min(60000,s.time+Math.max(3500,9500-450*s.goals))}
  rest(s,hot?'One-timer! Goal!':'Goal!',!s.ball,'scored');return s.ball?'defeat':'touchdown'
}
function fly(s,dt){
  const a=s.air;a.t+=dt
  const i=Math.min(a.path.length-1,Math.floor(a.t/a.dur*a.path.length)),[c,l]=a.path[i]
  if(c<DEPTH&&on(s,c,l)>=0)return lost(s,s.play==='pass'?'Picked off!':'Blocked!')
  if(a.t<a.dur)return
  if(s.play==='pass'){s.h=a.to;s.play='hold';s.air=null;s.fresh=0;return 'step'}
  if(s.net!==a.to)return scored(s)
  if(!s.ball&&s.mode==='ranked')s.points+=25
  if(chance(s)<tune.rebound){
    // It pops out to somebody in front.
    const to=3+roll(s,3);s.h=to;s.play='hold';s.air=null;s.route=null;s.fresh=9e9;s.saved=700;s.cool=200;s.slide=tune.jump;return 'miss'
  }
  const read=s.air.read;s.air=null;return lost(s,read?'He knew that one!':'Glove save!')
}
// The checkers glide. They take the puck off a stick or cut off a pass.
function check(s){
  const at=s.play==='pass'?spots[s.air.to]:puck(s),order=s.def.map((f,i)=>[gap(f,at),i]).sort((a,b)=>a[0]-b[0])
  const first=chance(s)<tune.reach+.012*heat(s),i=first?order[0][1]:order[1+roll(s,3)][1],f=s.def[i]
  let to=at
  if(!first){
    if(chance(s)<tune.wander)to=[1+roll(s,4),roll(s,WIDTH)]
    else{
      // Stand in a passing lane, or in front of the net.
      const lanes=['left','right','up','down'].map(k=>mate(s,k)).filter(n=>n>=0),m=spots[lanes[roll(s,lanes.length)]]
      to=chance(s)<tune.cut?[Math.round((at[0]+m[0])/2),Math.round((at[1]+m[1])/2)]:[4,aim(at[1])]
    }
  }
  const dc=Math.sign(to[0]-f[0]),dl=Math.sign(to[1]-f[1]),far=Math.abs(to[0]-f[0])>=Math.abs(to[1]-f[1])
  for(const [a,b] of far?[[dc,0],[0,dl]]:[[0,dl],[dc,0]]){
    if(!a&&!b)continue
    const c=f[0]+a,l=f[1]+b
    if(c<0||c>=DEPTH||l<0||l>=WIDTH||on(s,c,l)>=0)continue
    const who=spots.findIndex(p=>p[0]===c&&p[1]===l)
    if(who===s.h&&s.play==='hold'){if(chance(s)<.5)return;s.def[i]=[c,l];return lost(s,'Checked!')}
    if(who>=0)continue
    s.def[i]=[c,l];return
  }
}
function mind(s,dt){
  if(s.frozen>0){s.frozen-=dt;return}
  if((s.slide-=dt)>0)return
  const mine=s.ball&&s.phase==='play'
  // When the CPU attacks, this goalie is you.
  if(mine){s.slide=0;return}
  const to=s.play==='pass'?aim(spots[s.air.to][1]):s.play==='shot'?s.air.to:aim(puck(s)[1])
  if(s.play==='shot'&&s.air.read){s.slide=tune.dive;s.net+=Math.sign(to-s.net);return}
  s.slide+=slideOf(s)*(s.play==='shot'?s.air.hot?1.2:.8:1);s.net+=Math.sign(to-s.net)
}
function cpu(s){
  const at=puck(s),l=aim(at[1]),free=open(s,at,[DEPTH,l])
  if(free&&(s.net!==l&&chance(s)<.72||at[0]===3&&chance(s)<tune.far))return shoot(s)
  const near=Math.min(...s.def.map(f=>gap(f,at)))
  const best=['left','right','up','down'].map(k=>mate(s,k)).filter(n=>n>=0&&open(s,at,spots[n])).map(n=>[(aim(spots[n][1])!==s.net?.4:0)+(spots[n][0]===3?.3:0)+chance(s)*.6,n]).sort((a,b)=>b[0]-a[0])[0]
  if(best&&(near<2||chance(s)<.75))return pass(s,best[1])
}
function after(s){
  if(s.mode==='solo'&&s.us>s.them)return finish(s,true,'You win!')
  if(s.mode==='solo'&&s.us===s.them&&s.next==='scored'&&!s.tied){s.tied=true;s.time=Math.max(s.time,20000)}
  if(s.time<=0){
    if(s.mode!=='versus')return finish(s,false,s.mode==='ranked'?"Time's up":'Out of time')
    if(s.part===PERIODS)return verdict(s)
    s.part++;s.time=PERIOD;s.ball=s.part%2?0:1
  }else if(s.mode==='versus'&&s.next!=='time')s.ball=1-s.ball
  const wait=s.mode==='versus'&&!s.ball&&s.next==='time'
  line(s);drop(s);if(!wait)s.phase='play';s.next=null;return 'row'
}
export function hockeyInput(s,id){
  if(s.finish)return again(s,id,hockey)
  if(s.phase==='result')return id==='a'&&s.t>550?after(s):undefined
  if(s.phase==='ready'){if(!s.begun)drop(s);s.begun=true;s.phase='play';s.t=0;return 'snap'}
  if(s.ball){
    if(id==='left'||id==='right'){
      if(s.cool>0||s.stun>0)return
      const to=clamp(s.net+(id==='left'?-1:1),2,4);if(to===s.net)return
      s.net=to;s.cool=70;return 'dodge'
    }
    if((id==='a'||id==='b')&&s.stun<=0&&s.play==='hold'){
      // A poke check needs a teammate beside the puck.
      s.stun=tune.stun
      if(s.def.some(f=>gap(f,puck(s))<=1)&&chance(s)<tune.poke)return lost(s,'Poke check!')
      return 'miss'
    }
    return
  }
  if(s.play!=='hold'||s.cool>0)return
  if(id==='a')return shoot(s)
  if(id==='b'){s.route?.push('b');return fake(s)}
  const to=mate(s,id);if(to<0)return
  s.route?.push(id);return pass(s,to)
}
export function hockeyAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt
  if(s.phase==='result')return s.t>=(s.next==='scored'?1500:1000)?after(s):undefined
  s.cool=Math.max(0,s.cool-dt);s.stun=Math.max(0,s.stun-dt);s.fresh+=dt;s.saved=Math.max(0,(s.saved??0)-dt);s.time=Math.max(0,s.time-dt)
  let cue
  if(s.air){cue=fly(s,dt);if(s.phase!=='play')return cue}
  mind(s,dt)
  if(!s.time&&s.play!=='shot'){rest(s,s.mode==='versus'?s.part===PERIODS?'Final horn':'End of period':"Time's up",null,'time');return 'tackle'}
  if((s.wait-=dt)<=0){s.wait+=(s.ball?tune.cpuPace:Math.max(tune.floor,tune.pace-tune.step*heat(s)))*(.7+.6*chance(s));cue=check(s)||cue;if(s.phase!=='play')return cue}
  if(s.ball&&s.play==='hold'&&(s.think-=dt)<=0){s.think=Math.max(230,tune.think-22*s.level)*(.7+.6*chance(s));cue=cpu(s)||cue}
  return cue
}
export function hockeyPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.next==='time'?s.mode==='versus'&&s.part<PERIODS?'Get ready':'Final':s.next==='scored'?s.mode==='solo'?s.us>s.them?'What a finish!':s.us===s.them?'Tied! One more':'Keep going':s.ball?'Your puck next':'What a play!':s.mode!=='versus'?'Lost 4 seconds':s.ball?'Your puck next':'CPU puck next'
  if(!s.begun)return s.mode==='solo'?'Down by '+(s.them-s.us)+'. One minute':s.mode==='ranked'?'Goals add time':'Your puck first'
  if(s.saved>0)return s.ball?'Rebound! Watch it':'Rebound! Shoot again'
  if(s.ball)return 'Slide in front of it'
  if(s.play==='hold'&&known(s))return 'He knows that. Mix it up'
  return chanceNow(s)?freshNow(s)?'One-timer! Shoot':'Open net! Shoot':'Pass to move him'
}
export {freshNow}
