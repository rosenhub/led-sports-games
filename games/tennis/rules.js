/*! Tennis rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld tennis. The ball crosses the court light by light. Get into its lane
// and swing as it reaches you. The better the timing, the further from the CPU
// your shot goes. B lobs over a player at the net, up and down move you to the
// net and back.
// Lanes run 0 to 6 across. `u` is how far the ball has come, 0 to 1.
import {clamp,chance,roll,bell,frame,rest,finish,verdict,again,heat} from '../../core/kit.js'
export const LANES=7,GAMES=3
export const tune={fly:1120,step:34,floor:470,rush:.02,tight:.035,climb:1.5,match:4,great:55,fine:115,late:190,legs:275,legStep:9,legFloor:135,read:240,miss:.035,net:.13,lob:1.5,ace:.8,stride:70,volley:.62,back:.8}
const names=['0','15','30','40']
export function tennis(mode='solo',level=0){
  const s=frame(5,mode,level,{pts:mode==='solo'?[2,3]:[0,0],stage:0,shots:0,best:0,lives:3,server:0})
  return line(s)
}
function line(s){s.x=3;s.near=false;s.foe=3;s.foeNear=false;s.to=3;s.from=3;s.dir=0;s.rally=0;s.swing=0;s.goal=3;s.legs=0;s.phase='ready';s.t=0;s.u=0;s.kind='serve';s.last='';return s}
export const scoreText=s=>s.pts[0]>=3&&s.pts[1]>=3?s.pts[0]===s.pts[1]?'Deuce':s.pts[0]>s.pts[1]?'Your ad':'CPU ad':names[Math.min(3,s.pts[0])]+' - '+names[Math.min(3,s.pts[1])]
// Where the ball is met: at the baseline, or halfway in when you stand at the net.
export const meet=near=>near?.72:1
export const ballLane=s=>s.from+(s.to-s.from)*s.u
// Milliseconds until the ball reaches whoever is about to hit it.
export const due=s=>(meet(s.dir>0?s.near:s.foeNear)-s.u)*s.dur
// Every shot in a rally comes a little quicker than the last.
const hard=s=>heat(s)*(s.mode==='ranked'?tune.climb:1)+(s.mode==='versus'?tune.match:0)
const flight=s=>Math.max(tune.floor,tune.fly-tune.step*hard(s))*Math.max(.62,1-tune.rush*s.rally)
const tight=s=>Math.max(.55,1-tune.tight*hard(s))
function send(s,dir,to,dur,kind){s.from=dir>0?s.foe:s.x;s.to=clamp(to,0,LANES-1);s.dir=dir;s.dur=dur;s.kind=kind;s.u=0;s.phase='play';s.rally++}
function lose(s,mine,message){
  if(s.mode==='ranked'){
    if(mine){s.stage++;s.points+=200+20*s.rally+20*s.stage;s.us++}else{s.lives--;s.them++}
    rest(s,message,mine,mine?'point':'lost');return mine?'first':'miss'
  }
  s.pts[mine?0:1]++
  const [a,b]=s.pts,over=Math.max(a,b)>3&&(s.mode==='versus'||Math.abs(a-b)>1)
  if(over){s[a>b?'us':'them']++;rest(s,message,mine,'game');return mine?'touchdown':'defeat'}
  rest(s,message,mine,'point');return mine?'first':'miss'
}
// Your shot. `off` is how far from perfect the swing was, in milliseconds.
function hit(s,off,lob){
  const reach=Math.abs(s.x-Math.round(ballLane(s))),d=Math.abs(off)/tight(s)
  if(reach>1||d>tune.late){s.swing=240;return 'back'}
  const great=d<=tune.great&&!reach,fine=d<=tune.fine
  const away=s.foe<3?1:s.foe>3?-1:chance(s)<.5?-1:1
  let to=great?3+away*3:fine?clamp(s.foe+away*(reach?2:3),1,5):s.foe+away
  let dur=flight(s)*(great?.8:fine?.95:1.15)*(s.near?tune.volley+.12:1)
  if(lob){dur=flight(s)*tune.lob;to=great||fine?3+away*2:s.foe+away}
  s.swing=240;s.last=great?'Perfect!':fine?'':reach?'Stretch!':'';s.shots++
  if(s.mode==='ranked')s.points+=great?30:10
  send(s,-1,to,dur,lob?'lob':'drive');s.legs=0;s.wait=Math.max(90,tune.read-9*hard(s))*(.7+.6*chance(s))
  // A lob sails over someone standing at the net.
  if(lob&&s.foeNear){s.foeNear=false;s.wait+=260}
  s.err=chance(s)<tune.miss*(great?2.4:fine?1.2:.6)*Math.max(.3,1-.07*hard(s));return great?'boost':'crack'
}
function cpuHit(s){
  const gapTo=Math.abs(s.foe-s.to)
  if(gapTo>1||s.err&&gapTo)return
  if(s.err)return lose(s,true,chance(s)<.5?'CPU hits the net':'CPU hits it long')
  const l=hard(s),stretch=gapTo===1
  const smart=chance(s)<.4+.05*l&&!stretch
  const to=smart?s.x<3?4+roll(s,3):s.x>3?roll(s,3):chance(s)<.5?roll(s,2):5+roll(s,2):1+roll(s,5)
  const lob=s.near&&chance(s)<.2+.02*l
  s.x0=s.x;const from=s.foeNear
  send(s,1,to,flight(s)*(lob?1.35:stretch?1.2:1)*(from?.8:1)*(.94+.12*chance(s)),lob?'lob':'drive')
  if(lob)s.near=false
  s.foeNear=!stretch&&chance(s)<tune.net+.01*l?true:s.foeNear&&chance(s)<.5
  s.goal=3;s.legs=0;return 'step'
}
function serve(s){
  s.begun=true
  if(s.server){s.x=3;send(s,1,1+roll(s,5),flight(s)*1.08,'serve')}
  else{const to=chance(s)<.5?1+roll(s,2):4+roll(s,2);send(s,-1,to,flight(s)*.95,'serve');s.err=false;s.wait=120}
  s.last='';return 'crack'
}
function after(s){
  if(s.mode==='solo'&&s.next==='game')return finish(s,s.us>s.them,s.us>s.them?'You win!':'Game, CPU')
  if(s.mode==='ranked'&&!s.lives)return finish(s,false,'Three points lost')
  if(s.next==='game'){
    if(s.us===GAMES||s.them===GAMES)return verdict(s)
    s.pts=[0,0];s.server=1-s.server
  }
  if(s.mode==='ranked')s.server=1-s.server
  line(s);if(s.server){s.phase='toss';s.t=0}
  return 'row'
}
export function tennisInput(s,id){
  if(s.finish)return again(s,id,tennis)
  if(s.phase==='result')return id==='a'&&s.t>550?after(s):undefined
  if(id==='left'||id==='right'){
    const to=clamp(s.x+(id==='left'?-1:1),0,LANES-1);if(to===s.x||s.cool>0)return
    s.x=to;s.cool=tune.stride;return 'dodge'
  }
  if(id==='up'||id==='down'){const near=id==='up';if(s.near===near||s.phase!=='play'||s.dir>0&&s.u>.55)return;s.near=near;return 'step'}
  if(s.phase==='ready')return serve(s)
  if(s.phase!=='play'||s.dir<0||s.swing>0)return
  const off=due(s)
  if(off>420)return
  return hit(s,off,id==='b')
}
export function tennisAdvance(s,dt){
  // After the first point your serve goes by itself if you wait too long.
  if(s.finish||s.phase==='ready'&&(!s.begun||(s.t+=dt)<4000))return
  if(s.phase==='ready')return serve(s)
  s.t+=dt;s.cool=Math.max(0,s.cool-dt)
  if(s.phase==='result')return s.t>=(s.next==='game'?1700:1050)?after(s):undefined
  if(s.phase==='toss')return s.t>800?serve(s):undefined
  s.swing=Math.max(0,s.swing-dt);s.u+=dt/s.dur
  if(s.dir>0){
    if(due(s)<-tune.late)return lose(s,false,s.rally<2?'Ace!':s.x===s.to?'Too late':'Out of reach')
    // The CPU walks back to the middle.
    if((s.legs+=dt)>300){s.legs=0;s.foe+=Math.sign(3-s.foe)}
    return
  }
  // The CPU reads your shot, then runs for it.
  if((s.wait-=dt)<=0&&(s.legs+=dt)>=Math.max(tune.legFloor,tune.legs-tune.legStep*hard(s))){s.legs=0;s.foe+=Math.sign(s.to-s.foe)}
  if(due(s)<=0){const cue=cpuHit(s);if(cue)return cue;if(due(s)<-40)return lose(s,true,s.rally<2?'Ace!':s.last==='Perfect!'?'What a winner!':'Winner!')}
}
export function tennisPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.next==='game'?s.good?'Your game!':'CPU takes the game':s.mode==='ranked'?s.good?'It gets quicker':s.lives+' left':scoreText(s)
  if(s.phase==='ready')return s.begun?'Your serve':s.mode==='solo'?'Break point down. Hold':s.mode==='ranked'?'Lose 3 points, game over':'First to 3 games'
  if(s.phase==='toss')return 'CPU serves'
  if(s.swing>0&&s.dir>0)return 'Too soon!'
  if(s.dir<0)return s.last||'Back to the middle'
  return s.foeNear?'He is in. B lobs him':'Meet it. Swing on time'
}
