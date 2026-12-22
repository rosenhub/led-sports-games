/*! Football rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld football, 1977 style. Nine yards by three lanes fit on the glass.
// You are the bright lamp. Every press is one step. Five tacklers close in, one
// step at a time, and running off the end brings you round to the start again.
// All chance comes from `rand` and all time from `dt`, so a run can be replayed.
export const COLS=9,LANES=3
export const HOME=35,QUARTER=75000,DRILL=120000,RANGE=60
// The game clock runs three times as fast as a real one, and only during a play.
const RATE=3,STRIDE=60,SWING=1100
const wall=()=>[[3,0],[3,1],[3,2],[5,1],[8,1]]
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const chance=s=>(s.rand??Math.random)()

// solo: two minutes to win it. versus: four short quarters against the CPU,
// where you play defense too. ranked: drive after drive until one fails.
export function football(mode='solo',level=0){
  const s={id:0,mode,level,ball:0,us:mode==='solo'?21:0,them:mode==='solo'?23:0,quarter:1,drives:0,points:0,gained:0,
    begun:false,finish:false,win:false,message:'',score:0,miss:0,round:0,streak:0,time:mode==='versus'?QUARTER:DRILL}
  return spot(s,start(s))
}
function spot(s,yard){s.yard=yard;s.down=1;s.target=Math.min(100,yard+10);return line(s)}
// Everyone back to their places for the next down.
function line(s){
  s.col=0;s.lane=1;s.foes=wall();s.me=3;s.from=s.yard;s.t=0;s.wait=0;s.cool=0;s.stop=null;s.good=null;s.next=null
  s.phase=s.ball?'huddle':'ready'
  return s
}
export const togo=s=>s.target-s.yard
export const downText=s=>['','1st','2nd','3rd','4th'][s.down]+' & '+(s.target===100?'goal':s.target-(s.phase==='play'?s.from:s.yard))
export const yardLine=y=>y===50?50:y<50?y:100-y
export const spotText=s=>s.yard===50?'midfield':(s.yard<50?'own ':'opp ')+yardLine(s.yard)
export const clock=ms=>{const t=Math.ceil(Math.max(0,ms)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
export const inRange=s=>s.yard>=RANGE
// How often one of the tacklers takes a step. It gets quicker as you win.
export const tune={base:540,step:42,floor:210,late:.35,versus:560,cpu:850,think:240,wander:.65,calm:.055,duel:.6,mates:.6,slip:.35}
const rank=s=>s.mode==='ranked'?s.drives:s.level
// Level one starts at midfield. Each win moves the start back five yards.
export const start=s=>s.mode==='solo'?Math.max(20,50-5*s.level):HOME
export const pace=s=>s.ball?tune.cpu:Math.max(tune.floor,s.mode==='versus'?tune.versus:tune.base-tune.step*(s.mode==='ranked'?s.drives:s.level))
export const swing=s=>1-Math.abs((s.t/SWING*2)%2-1)
export const accuracy=s=>clamp(.2-(100-s.yard)*.0034,.06,.2)
const at=(s,c,l)=>s.foes.findIndex(f=>f[0]===c&&f[1]===l)

function finish(s,win,message){s.finish=true;s.win=win;s.message=message;s.score=s.us}
// `next` runs when the result has been on the glass for a moment.
function rest(s,message,good,next){s.phase='result';s.t=0;s.message=message;s.good=good;s.next=next}
function change(s,yard){s.ball=1-s.ball;spot(s,clamp(yard,1,99))}
function whistle(s){
  const gain=s.yard-s.from,first=s.yard>=s.target
  s.stop=[s.col,s.lane];s.round++
  const words=gain?'+'+gain+(gain===1?' yard':' yards'):'No gain'
  if(s.mode!=='versus'&&s.time<=0){rest(s,"Time's up",false,'lost');return 'defeat'}
  if(first){s.down=1;s.target=Math.min(100,s.yard+10);rest(s,'First down!',true,'line');return s.ball?'tackle':'first'}
  if(s.down===4){rest(s,'Stopped on 4th',false,'turnover');return s.ball?'first':'tackle'}
  s.down++;rest(s,words,gain>3,'line');return 'tackle'
}
function touchdown(s){
  s.round++
  s[s.ball?'them':'us']+=7
  if(s.mode==='ranked')s.points+=500+100*s.drives
  rest(s,'Touchdown!',!s.ball,'scored');return s.ball?'defeat':'touchdown'
}
// Moving the runner one yard or one lane. Walking into a tackler ends the play.
function step(s,dc,dl){
  const c=s.col+dc,l=s.lane+dl
  if(l<0||l>=LANES)return
  if(dc){
    s.yard++
    if(!s.ball&&s.mode==='ranked'&&s.yard-HOME>s.gained){s.gained++;s.points+=10}
    if(c===COLS){
      // Round to the other end. Nobody may be standing there.
      const i=at(s,0,l);if(i>=0)s.foes[i]=[4,l]
      if(s.foes.some((f,j)=>j!==i&&i>=0&&f[0]===4&&f[1]===l))s.foes[i]=free(s)
      s.col=0
    }else if(at(s,c,l)>=0){s.yard--;if(!s.ball&&s.mode==='ranked'&&s.gained>s.yard-HOME){s.gained--;s.points-=10}return whistle(s)}
    else s.col=c
    if(s.yard>=100){s.yard=100;return touchdown(s)}
    return 'step'
  }
  if(at(s,s.col,l)>=0)return whistle(s)
  s.lane=l;return 'dodge'
}
function free(s){for(let c=COLS-1;c>3;c--)for(let l=0;l<LANES;l++)if(at(s,c,l)<0)return [c,l];return [COLS-1,1]}
// One tackler, picked by chance, takes one step toward the runner.
function chase(s){
  for(let n=0;n<4;n++){
    const i=Math.floor(chance(s)*5),f=s.foes[i],dc=Math.sign(s.col-f[0]),dl=Math.sign(s.lane-f[1]),coin=chance(s)
    if(s.ball&&i===s.me)continue
    // Once you are past a tackler it is slow to turn round.
    if(dc>0&&coin>tune.late)return
    const along=dc&&(!dl||chance(s)<.6),lost=chance(s)<(s.ball?tune.mates:s.mode==='versus'?Math.max(.2,tune.duel-tune.calm*s.level):Math.max(.1,tune.wander-tune.calm*rank(s)))
    // They wander off course now and then, which is what opens a hole.
    const to=lost?[[f[0],f[1]-1],[f[0],f[1]+1],[f[0]+1,f[1]],[f[0]-1,f[1]]][Math.floor(chance(s)*4)]:along?[f[0]+dc,f[1]]:[f[0],f[1]+dl]
    if(to[0]<0||to[0]>=COLS||to[1]<0||to[1]>=LANES)continue
    if(at(s,to[0],to[1])>=0)continue
    s.foes[i]=to
    if(to[0]===s.col&&to[1]===s.lane)return whistle(s)
    return
  }
}
// The CPU runs with the same steps you do. It looks a few steps ahead, and
// `slip` is how often it misjudges.
function scramble(s){
  const near=(c,l)=>s.foes.reduce((n,f)=>n+(Math.abs(f[0]-c)+Math.abs(f[1]-l)===1?f[0]>=c?.8:.45:0),0)
  const worth=(c,l,n)=>{
    if(l<0||l>=LANES||c<COLS&&at(s,c,l)>=0)return -9
    if(c>=COLS)return 2
    return n?-near(c,l)+.75*Math.max(1+worth(c+1,l,n-1),worth(c,l-1,n-1),worth(c,l+1,n-1),worth(c,l,n-1)-.1):-near(c,l)
  }
  const [,a,b]=[[1,0,1],[0,-1,0],[0,1,0],[0,0,-.1]].map(([a,b,v])=>[v+worth(s.col+a,s.lane+b,2)+chance(s)*tune.slip,a,b]).sort((x,y)=>y[0]-x[0])[0]
  if(a||b)return step(s,a,b)
}
function kick(s){
  const off=Math.abs(swing(s)-.5),good=off<=accuracy(s)
  s.round++
  if(!good){rest(s,'No good',false,s.mode==='versus'?'turnover':'lost');return 'miss'}
  s.us+=3;if(s.mode==='ranked')s.points+=200
  rest(s,'Field goal!',true,'scored');return 'touchdown'
}
function punt(s){
  const far=25+Math.floor(chance(s)*21),yard=Math.min(80,s.yard+far)
  s.yard=yard;rest(s,'Punt! '+far+' yards',null,'turnover');return 'snap'
}
function after(s){
  const next=s.next
  if(next==='lost'){finish(s,false,s.message);return 'defeat'}
  if(s.mode==='solo'){
    if(next==='scored'){finish(s,true,'You win!');return 'touchdown'}
    if(next==='turnover'){finish(s,false,s.message);return 'defeat'}
  }
  if(s.mode==='ranked'){
    if(next==='turnover'){finish(s,false,s.message);return}
    if(next==='scored'){s.drives++;s.gained=0;s.time=Math.max(70000,DRILL-6000*s.drives);spot(s,HOME);return 'row'}
  }
  if(s.mode==='versus'){
    // A quarter ends with the play that runs it out.
    if(s.time<=0){
      if(s.quarter===4){finish(s,s.us>s.them,s.us===s.them?'Draw':s.us>s.them?'You win!':'CPU wins');return s.win?'touchdown':'defeat'}
      s.quarter++;s.time=QUARTER
    }
    if(next==='scored'){change(s,HOME);return 'row'}
    if(next==='turnover'){change(s,100-s.yard);return 'row'}
  }
  line(s);return 'row'
}
export function footballInput(s,id){
  if(s.finish){
    if(id!=='a'||s.mode==='ranked')return
    const {rand}=s,level=Math.max(0,s.level+(s.win?1:s.mode==='versus'&&s.us<s.them?-1:0))
    Object.assign(s,football(s.mode,level));if(rand)s.rand=rand
    return 'restart'
  }
  if(s.phase==='result'){if((id==='a'||id==='right')&&s.t>450)return after(s);return}
  if(s.phase==='kick')return id==='a'||id==='b'?kick(s):undefined
  if(s.ball)return defend(s,id)
  if(s.phase==='ready'&&id==='b'){
    if(inRange(s)){s.phase='kick';s.t=0;s.begun=true;return 'select'}
    if(s.mode==='versus'&&s.down===4)return punt(s)
    s.message=s.mode==='versus'?'Punt on 4th down only':'Too far to kick';return 'miss'
  }
  const way={a:[1,0],right:[1,0],up:[0,-1],down:[0,1]}[id]
  if(!way||s.cool>0)return
  let cue
  if(s.phase==='ready'){s.phase='play';s.t=0;s.begun=true;s.message='';s.wait=pace(s)}
  s.cool=STRIDE
  return step(s,...way)||cue
}
// On defense you are one of the five. A takes over the tackler nearest the ball.
function defend(s,id){
  if(s.phase!=='play'&&s.phase!=='huddle')return
  if(id==='a'||id==='b'){
    const near=s.foes.map((f,i)=>[Math.abs(f[0]-s.col)+Math.abs(f[1]-s.lane),i]).sort((a,b)=>a[0]-b[0])
    s.me=near[0][1]===s.me?near[1][1]:near[0][1];return 'select'
  }
  // The CPU runs the other way, so left on the glass is toward its goal.
  const way={left:[1,0],right:[-1,0],up:[0,-1],down:[0,1]}[id]
  if(!way||s.phase!=='play'||s.cool>0)return
  const f=s.foes[s.me],to=[clamp(f[0]+way[0],0,COLS-1),clamp(f[1]+way[1],0,LANES-1)]
  if(at(s,to[0],to[1])>=0)return
  s.foes[s.me]=to;s.cool=STRIDE
  return to[0]===s.col&&to[1]===s.lane?whistle(s):'dodge'
}
function cpuCall(s){
  if(s.down===4){
    const far=100-s.yard
    if(far<=30){
      s.round++
      if(chance(s)<.95-far*.012){s.them+=3;rest(s,'CPU field goal',false,'scored');return 'miss'}
      rest(s,'CPU missed it',true,'turnover');return 'first'
    }
    if(s.yard<55&&togo(s)>1)return punt(s)
  }
  s.phase='play';s.t=0;s.wait=pace(s);s.think=420;return 'snap'
}
export function footballAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt
  if(s.phase==='result')return s.t>=(s.next==='scored'?1900:1150)?after(s):undefined
  if(s.phase==='huddle')return s.t>=1100?cpuCall(s):undefined
  if(s.phase==='kick')return s.t>=4*SWING?kick(s):undefined
  s.cool=Math.max(0,s.cool-dt)
  const was=s.time;s.time=Math.max(0,was-dt*RATE)
  let cue
  if((s.wait-=dt)<=0){s.wait+=pace(s)*(.75+.5*chance(s));cue=chase(s)}
  if(!cue&&s.ball&&(s.think-=dt)<=0){s.think+=Math.max(150,tune.think-12*s.level)*(.75+.5*chance(s));cue=scramble(s)}
  return cue
}
export function footballPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.next==='line'?'Next: '+downText(s):s.next==='scored'?s.ball?'Your ball next':'What a play!':s.next==='turnover'&&s.mode==='versus'?s.ball?'Your ball next':'CPU ball next':'So close'
  if(s.phase==='kick')return 'Kick in the lit bars'
  if(s.ball)return s.phase==='huddle'?'CPU ball. Tackle it!':'Steer into the runner'
  if(s.phase==='play')return 'Up and down dodge'
  if(s.message==='Too far to kick'||s.message==='Punt on 4th down only')return s.message
  if(!s.begun)return s.mode==='solo'?'Down by 2. Go win it':s.mode==='ranked'?'Score to keep going':'Your ball first'
  if(s.down===4)return inRange(s)?'4th down. Run or kick':s.mode==='versus'?'4th down. Run or punt':'Last chance. Go!'
  return 'Tap A to run'
}
