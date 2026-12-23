/*! Basketball and Soccer rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Basketball and soccer, handheld style: a grid of lamps, one press a step, and
// defenders who close in one step at a time. You are the bright lamp. Your team
// has a line under each light, and the bracketed one is who a pass would reach.
// Places are [depth, lane]. Depth 0 is far out and grows toward the goal.
import {clamp,chance,roll,frame,rest,finish,verdict,again,heat,clockText} from './kit.js'
export const plans={
  2:{D:5,L:7,home:[[0,3],[2,1],[2,5]],wall:[[1,3],[3,1],[3,5],[4,3]],parts:4,part:40000,drill:45000,shot:14000,lost:4000},
  3:{D:9,L:5,home:[[1,2],[3,0],[3,4]],wall:[[3,2],[5,1],[5,3],[7,1],[7,3]],parts:2,part:75000,drill:60000,lost:4000}
}
export const tune={
  2:{pace:345,step:14,floor:175,bold:.42,press:.62,wander:.3,calm:.02,mate:520,think:470,mates:560,cpuBold:.1,stride:75,slip:.34,hand:.3,want:.6,feed:.22,reach:.2,stun:520},
  3:{pace:440,step:16,floor:200,bold:.18,press:.45,wander:.3,calm:.02,mate:430,think:380,mates:520,cpuBold:.12,stride:75,slip:.4,keep:520,dive:170,quick:12,feed:.2,reach:.3,stun:480}
}
const plan=s=>plans[s.id],T=s=>tune[s.id]
export const deficit=(id,l)=>id===2?(l<2?5:l<5?6:l<9?7:8):l<7?0:1
const make=id=>(mode='solo',level=0)=>{
  const p=plans[id],down=mode==='solo'?deficit(id,level):0
  const s=frame(id,mode,level,{us:0,them:down,part:1,stage:0,goals:0,time:mode==='versus'?p.part:mode==='solo'?p.drill:id===2?45000:60000,play:'dribble'})
  if(mode==='solo'){s.us=id===2?70+level%9:0;s.them=s.us+down}
  return line(s)
}
export const basketball=make(2),soccer=make(3)
function line(s){
  const p=plan(s)
  s.att=p.home.map(a=>[...a]);s.def=p.wall.map(a=>[...a]);s.h=0;s.me=0;s.play='dribble';s.t=0;s.cool=0;s.wait=600;s.roam=500;s.think=700
  s.left=p.shot??0;s.keep=2;s.slide=0;s.air=null;s.loose=null;s.caught=9e9;s.phase='ready';s.swing=0
  return s
}
export const pace=s=>s.ball?T(s).mates:Math.max(T(s).floor,T(s).pace+(s.id===3&&s.mode==='solo'?Math.max(0,90-18*s.level):0)-T(s).step*heat(s))
const gap=(a,b)=>Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])
const on=(list,c,l)=>list.findIndex(f=>f[0]===c&&f[1]===l)
const inside=(s,c,l)=>c>=0&&c<plan(s).D&&l>=0&&l<plan(s).L
export const carrier=s=>s.att[s.h]
// Every place a ball crosses between two lamps.
export function between(a,b){
  const n=Math.max(Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])),out=[]
  for(let i=1;i<=n;i++)out.push([Math.round(a[0]+(b[0]-a[0])*i/n),Math.round(a[1]+(b[1]-a[1])*i/n)])
  return out
}
const open=(s,a,b)=>!between(a,b).some(([c,l])=>on(s.def,c,l)>=0)
// Basketball: how likely a shot from here is to drop. Room matters as much as range.
export const deep=([c,l])=>Math.hypot(l-3,5-c)>=3.6
export function odds(s,at=carrier(s)){
  const d=Math.hypot(at[1]-3,5-at[0]),reach=d<1.5?.97:d<2.3?.84:d<3.2?.7:d<4.2?.52:d<5.3?.4:.25
  let hands=0
  for(const f of s.def){const g=gap(f,at);if(g===1)hands+=f[0]>at[0]?1.35:f[0]===at[0]?.8:.35;else if(g===2&&f[0]>at[0]&&f[1]===at[1])hands+=.4}
  return clamp(reach-T(s).hand*hands,.03,.97)
}
const mouth=l=>clamp(l,1,3)
// Soccer: would a shot from here get past everyone, the keeper included?
export function clear(s,at=carrier(s)){
  const to=[plan(s).D,mouth(at[1])]
  return s.keep!==to[1]&&open(s,at,to)
}
const worth=(s,at)=>s.id===2?odds(s,at)*(deep(at)?1.4:1):at[0]/9+(clear(s,at)?.35:0)-(at[1]===0||at[1]===4?.06:0)
// Who a pass goes to: the teammate with the best look that the ball can reach.
export function target(s){
  let best=-1,top=-9
  s.att.forEach((a,i)=>{if(i===s.h)return;const v=worth(s,a)+(open(s,carrier(s),a)?1:0);if(v>top){top=v;best=i}})
  return best
}
export const good=s=>s.id===2?odds(s)>=.6:clear(s)&&carrier(s)[0]>=4

// Early solo soccer forgives a lost ball. It costs more as you climb.
export const fine=s=>s.id===3&&s.mode==='solo'?Math.min(4000,1000+500*s.level):plan(s).lost
const solo=s=>s.mode==='solo'&&s.us>s.them
function lose(s,message){
  const mine=!s.ball
  if(s.mode!=='versus')s.time=Math.max(0,s.time-fine(s))
  rest(s,message,!mine,'over');return mine?'tackle':'first'
}
function scored(s,n,message){
  s[s.ball?'them':'us']+=n
  if(!s.ball&&s.mode==='ranked'){
    s.goals++;s.points+=(s.id===2?100*n:500)+(s.id===2?10:50)*s.stage
    s.time=Math.min(60000,s.time+(s.id===2?Math.max(3000,3000*n-350*s.stage):Math.max(6000,17000-1000*s.stage)))
    s.stage=s.id===2?Math.floor(s.goals/2):s.goals
  }
  rest(s,message,!s.ball,'scored');return s.ball?'defeat':n===2&&s.id===2?'first':'touchdown'
}
function give(s,to){s.h=to;s.play='dribble';s.air=null;s.loose=null;s.caught=0;s.think=Math.min(s.think,T(s).think)}
// The carrier takes one step. Stepping into a defender loses the ball.
function step(s,dc,dl){
  const me=carrier(s),c=me[0]+dc,l=me[1]+dl
  if(!inside(s,c,l))return
  if(on(s.def,c,l)>=0)return lose(s,s.id===2?'Stolen!':'Tackled!')
  const i=on(s.att,c,l);if(i>=0)s.att[i]=[...me]
  s.att[s.h]=[c,l];return dc>0?'step':'dodge'
}
function pass(s){
  const to=target(s);if(to<0)return
  const path=between(carrier(s),s.att[to])
  s.play='pass';s.air={path,to,t:0,dur:(s.id===2?52:58)*path.length+40,from:[...carrier(s)]};return 'dodge'
}
function shoot(s){
  const at=carrier(s)
  s.play='shot'
  if(s.id===2)s.air={from:[...at],t:0,dur:560,ok:chance(s)<odds(s),worth:deep(at)?3:2}
  else{const path=between(at,[9,mouth(at[1])]);s.air={from:[...at],path,t:0,dur:56*path.length+70,to:mouth(at[1])};s.slide=T(s).dive}
  return s.id===2?'boost':'crack'
}
// A ball nobody has. The nearest player on each side goes for it.
function spill(s,c,l){
  s.play='loose';s.air=null;s.loose=[c,l]
  const near=list=>list.map((f,i)=>[gap(f,s.loose),i]).sort((a,b)=>a[0]-b[0])[0][1]
  s.h=near(s.att);s.me=s.ball?near(s.def):s.me;s.wait=Math.max(s.wait,240);return grab(s)
}
function grab(s){
  const [c,l]=s.loose,a=on(s.att,c,l),d=on(s.def,c,l)
  if(d>=0)return lose(s,s.ball?'Your ball!':s.id===2?'CPU rebound':'Cleared away')
  if(a>=0){give(s,a);if(s.id===2)s.left=plan(s).shot;return s.ball?'move':'first'}
}
function fly(s,dt){
  const a=s.air;a.t+=dt
  if(a.path){
    const i=Math.min(a.path.length-1,Math.floor((a.t-40)/(a.dur-40)*a.path.length))
    if(i>=0){
      const [c,l]=a.path[i],f=c<plan(s).D?on(s.def,c,l):-1
      if(f>=0)return lose(s,s.play==='pass'?'Picked off!':'Blocked!')
    }
  }
  if(a.t<a.dur)return
  if(s.play==='pass'){give(s,a.to);return 'step'}
  if(s.id===3){
    if(s.keep!==a.to)return scored(s,1,'Goal!')
    if(!s.ball&&s.mode==='ranked')s.points+=50
    if(chance(s)<.4)return spill(s,7+roll(s,2),roll(s,5))||'miss'
    return lose(s,'Saved!')
  }
  if(a.ok)return scored(s,a.worth,a.worth===3?'Three pointer!':gap(a.from,[5,3])<=2?'Slam dunk!':'Swish!')
  return spill(s,3+roll(s,2),1+roll(s,5))||'miss'
}
function toward(s,i,to,lunge){
  const f=s.def[i],dc=Math.sign(to[0]-f[0]),dl=Math.sign(to[1]-f[1]),far=Math.abs(to[0]-f[0])>=Math.abs(to[1]-f[1])
  for(const [a,b] of far?[[dc,0],[0,dl]]:[[0,dl],[dc,0]]){
    if(!a&&!b)continue
    const c=f[0]+a,l=f[1]+b
    if(!inside(s,c,l)||on(s.def,c,l)>=0)continue
    const hit=on(s.att,c,l)
    if(hit===s.h&&s.play==='dribble'){if(!lunge)continue;s.def[i]=[c,l];return lose(s,s.id===2?'Stolen!':'Tackled!')}
    if(hit>=0)continue
    s.def[i]=[c,l];return
  }
}
// One defender takes one step: usually the one nearest the ball.
function guard(s){
  const spot=s.play==='loose'?s.loose:carrier(s),k=T(s)
  const order=s.def.map((f,i)=>[gap(f,spot)+(f[0]<spot[0]?1.5:0),i]).filter(([,i])=>!(s.ball&&i===s.me)).sort((a,b)=>a[0]-b[0])
  if(s.play==='loose'){toward(s,order[0][1],s.loose);return grab(s)}
  const chase=chance(s)<k.press,i=chase?order[0][1]:order[1+roll(s,order.length-1)][1],f=s.def[i]
  if(chance(s)<Math.max(.06,k.wander-k.calm*heat(s))){
    const [a,b]=[[1,0],[-1,0],[0,1],[0,-1]][roll(s,4)];return toward(s,i,[f[0]+a,f[1]+b])
  }
  if(chase){
    if(gap(f,spot)===1)return chance(s)<(s.ball?k.cpuBold:k.bold+.012*heat(s))?toward(s,i,spot,true):f[0]<=spot[0]?toward(s,i,[spot[0]+1,spot[1]]):undefined
    return toward(s,i,[Math.min(plan(s).D-1,spot[0]+1),spot[1]])
  }
  // The rest stay between their man and the goal.
  const mates=s.att.filter((_,j)=>j!==s.h),man=mates[i%mates.length]
  const post=i===s.def.length-1?[plan(s).D-1,clamp(spot[1],1,plan(s).L-2)]:[Math.min(plan(s).D-1,man[0]+1),man[1]]
  return toward(s,i,post)
}
// Teammates drift to where a pass could find them.
function drift(s){
  if(s.play==='loose'){
    if(s.ball){
      const i=s.att.map((a,i)=>[gap(a,s.loose),i]).sort((a,b)=>a[0]-b[0])[0][1],a=s.att[i],dc=Math.sign(s.loose[0]-a[0]),dl=dc?0:Math.sign(s.loose[1]-a[1])
      if(on(s.def,a[0]+dc,a[1]+dl)<0&&on(s.att,a[0]+dc,a[1]+dl)<0)s.att[i]=[a[0]+dc,a[1]+dl]
      return grab(s)
    }
    return
  }
  const i=s.att.map((_,j)=>j).filter(j=>j!==s.h&&!(s.air&&s.air.to===j&&s.play==='pass'))
  const j=i[roll(s,i.length)],a=s.att[j],ball=carrier(s)
  const value=(c,l)=>{
    if(!inside(s,c,l)||on(s.def,c,l)>=0||s.att.some((b,n)=>n!==j&&b[0]===c&&b[1]===l))return -9
    const near=Math.min(...s.def.map(f=>gap(f,[c,l]))),room=Math.min(...s.att.filter((_,n)=>n!==j).map(b=>gap(b,[c,l])))
    const ahead=s.id===3?-Math.abs(c-Math.min(7,ball[0]+2))*.32:-Math.abs(c-3)*.12
    return Math.min(3,near)*.35+Math.min(3,room)*.3+ahead+(open(s,ball,[c,l])?.5:0)+chance(s)*.35
  }
  const [,c,l]=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([x,y])=>[value(a[0]+x,a[1]+y),a[0]+x,a[1]+y]).sort((x,y)=>y[0]-x[0])[0]
  s.att[j]=[c,l]
}
// The keeper follows the ball a beat late. That beat is your chance.
function mind(s,dt){
  if((s.slide-=dt)>0)return
  const to=s.play==='shot'?s.air.to:mouth(s.play==='loose'?s.loose[1]:carrier(s)[1])
  s.slide+=s.play==='shot'?T(s).dive*2:Math.max(130,T(s).keep+(s.id===3&&s.mode==='solo'&&!s.ball?Math.max(0,140-28*s.level):0)-T(s).quick*(s.ball?0:heat(s)))
  s.keep+=Math.sign(to-s.keep)
}
// What a good player would do next. The CPU uses it, and so does the lesson.
function brain(s,slip){
  const at=carrier(s),k=T(s)
  if(s.id===2){
    const p=odds(s),late=s.left<3000||s.time<1500
    if(p>=(late?.2:k.want)||deep(at)&&p>=.5)return ['shoot']
  }else if(at[0]>=4&&clear(s)&&(at[0]>=6||chance(s)<.35)||at[0]===8&&chance(s)<.5)return ['shoot']
  const to=target(s),mate=s.att[to]
  if(open(s,at,mate)&&worth(s,mate)>worth(s,at)+k.feed+chance(s)*slip)return ['pass']
  const danger=(c,l)=>s.def.reduce((n,f)=>n+(gap(f,[c,l])===1?.3:0),0)
  const [,a,b]=[[1,0,.12],[0,1,0],[0,-1,0],[-1,0,-.2],[0,0,-.05]].map(([a,b,v])=>{
    const c=at[0]+a,l=at[1]+b
    if(!inside(s,c,l)||on(s.def,c,l)>=0)return [-9,a,b]
    return [v+worth(s,[c,l])-danger(c,l)+chance(s)*slip,a,b]
  }).sort((x,y)=>y[0]-x[0])[0]
  return a||b?['step',a,b]:['wait']
}
const act=(s,[what,a,b])=>what==='shoot'?shoot(s):what==='pass'?pass(s):what==='step'?step(s,a,b):undefined
function after(s){
  if(solo(s))return finish(s,true,'You win!')
  if(s.time<=0){
    if(s.mode!=='versus')return finish(s,false,s.mode==='ranked'?"Time's up":'Out of time')
    if(s.part===plan(s).parts)return verdict(s)
    s.part++;s.time=plan(s).part;s.ball=s.part%2?0:1
  }else if(s.mode==='versus'&&s.next!=='time')s.ball=1-s.ball
  line(s);if(!(s.mode==='versus'&&!s.ball&&s.next==='time'))s.phase='play'
  s.next=null;return 'row'
}
const ways=s=>s.id===2?{up:[1,0],down:[-1,0],left:[0,-1],right:[0,1]}:{right:[s.ball?-1:1,0],left:[s.ball?1:-1,0],up:[0,-1],down:[0,1]}
export function courtInput(s,id){
  if(s.finish)return again(s,id,make(s.id))
  if(s.phase==='result')return id==='a'&&s.t>550?after(s):undefined
  const way=ways(s)[id]
  if(s.phase==='ready'){s.begun=true;s.phase='play';s.t=0;if(!way)return 'snap'}
  if(s.ball){
    if(id==='a'||id==='b'){
      const spot=s.play==='loose'?s.loose:carrier(s),near=s.def.map((f,i)=>[gap(f,spot),i]).sort((a,b)=>a[0]-b[0])
      s.me=near[0][1]===s.me?near[1][1]:near[0][1];return 'select'
    }
    if(!way||s.cool>0)return
    const f=s.def[s.me],c=f[0]+way[0],l=f[1]+way[1]
    if(!inside(s,c,l)||on(s.def,c,l)>=0)return
    const hit=on(s.att,c,l)
    if(hit>=0&&!(hit===s.h&&s.play==='dribble'))return
    // Reaching for the ball is a gamble. A miss leaves you flat-footed.
    if(hit>=0&&chance(s)>=T(s).reach){s.cool=T(s).stun;s.message=s.id===2?'Reached and missed':'Missed the tackle';s.slip=s.cool;return 'miss'}
    s.def[s.me]=[c,l];s.cool=T(s).stride
    if(hit>=0)return lose(s,s.id===2?'You stole it!':'Great tackle!')
    return s.play==='loose'&&grab(s)||'dodge'
  }
  if(s.play==='loose'){
    if(!way||s.cool>0)return
    const a=s.att[s.h],c=a[0]+way[0],l=a[1]+way[1]
    if(!inside(s,c,l)||on(s.def,c,l)>=0)return
    const i=on(s.att,c,l);if(i>=0)s.att[i]=[...a]
    s.att[s.h]=[c,l];s.cool=T(s).stride;return grab(s)||'dodge'
  }
  if(s.play!=='dribble')return
  if(id==='a')return shoot(s)
  if(id==='b')return pass(s)
  if(!way||s.cool>0)return
  s.cool=T(s).stride;return step(s,...way)
}
export function courtAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt
  if(s.phase==='result')return s.t>=(s.next==='scored'?1500:1050)?after(s):undefined
  s.cool=Math.max(0,s.cool-dt);s.slip=Math.max(0,(s.slip??0)-dt);s.caught+=dt
  s.time=Math.max(0,s.time-dt);if(s.play!=='shot')s.left-=dt
  let cue
  if(s.air){cue=fly(s,dt);if(s.phase!=='play')return cue}
  if(s.id===3)mind(s,dt)
  // The horn waits for a shot that is already in the air.
  if(!s.time&&s.play!=='shot'){rest(s,s.mode==='versus'?s.part===plan(s).parts?'Full time':s.id===2?'End of quarter':'Half time':"Time's up",null,'time');return 'tackle'}
  if(s.id===2&&s.left<=0&&s.play!=='loose'&&s.play!=='shot')return lose(s,'Shot clock!')
  if(!(s.id===2&&s.play==='shot')&&(s.wait-=dt)<=0){s.wait+=pace(s)*(s.play==='shot'?2:1)*(.75+.5*chance(s));cue=guard(s)||cue;if(s.phase!=='play')return cue}
  if((s.roam-=dt)<=0){s.roam+=T(s).mate*(.75+.5*chance(s));cue=drift(s)||cue;if(s.phase!=='play')return cue}
  if(s.ball&&s.play==='dribble'&&(s.think-=dt)<=0){s.think+=Math.max(170,T(s).think-10*s.level)*(.75+.5*chance(s));cue=act(s,brain(s,T(s).slip))||cue}
  return cue
}
export function courtPrompt(s){
  const hoops=s.id===2
  if(s.finish)return s.message
  if(s.phase==='result')return s.next==='time'?s.mode==='versus'&&s.part<plan(s).parts?'Get ready':'Final':s.next==='scored'?solo(s)?'What a finish!':s.ball?'Your ball next':'What a play!':s.mode!=='versus'?'Lost '+(fine(s)/1000)+(fine(s)===1000?' second':' seconds'):s.ball?'Your ball next':'CPU ball next'
  if(s.phase==='ready'&&!s.begun)return s.mode==='solo'?s.them===s.us?'Next goal wins it':'Down by '+(s.them-s.us)+'. Win it':s.mode==='ranked'?'Score to add time':'Your ball first'
  if(s.play==='loose')return hoops?'Rebound! Get to it':'Loose ball! Get it'
  if(s.ball)return s.slip>0?s.message:hoops?'Steal it or crowd it':'Steer into the ball'
  if(hoops&&s.left<4000&&s.play==='dribble')return 'Shot clock! Shoot'
  return good(s)?hoops?'Open! Shoot':'Open goal! Shoot':hoops?'Get open or pass':'Dodge, pass, get past'
}
export {clockText}
