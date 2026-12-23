/*! Baseball rules
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Handheld baseball, 1978 style. Time the swing, then tap to run. Every press is
// one step along the base path while the fielders chase the ball. Stop on a base
// and you are safe. Get caught between two and you are out.
// All chance comes from `rand` and all time from `dt`, so a run can be replayed.
export const COLS=9,ROWS=3,INNINGS=3,STEPS=4
export const tune={pitch:1180,quick:55,floor:480,great:20,deep:38,clean:70,slow:125,foul:185,squeeze:.05,fly:450,leg:310,arm:.86,hustle:.03,glove:.32,stride:95,balls:.28,homer:.45,
  aim:100,read:.62,cpuStep:205,cpuWait:330,dare:.95,idle:760}
// Where everyone stands: three outfielders, four infielders and the pitcher.
const field=()=>[[1,1],[4,1],[7,1],[1,2],[3,2],[5,2],[7,2],[4,2]]
const TOSS=[960,700,430]
const kinds={fast:.76,straight:1,slow:1.34,curve:1.06}
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
const chance=s=>(s.rand??Math.random)()
const roll=(s,n)=>Math.floor(chance(s)*n)
// Against the CPU five runs is the most either side can score in an inning.
export const MERCY=5
export const deficit=l=>l<2?1:l<6?2:3

// solo: last inning, you are behind, three outs to win it. versus: three innings
// where you also pitch and field. ranked: score in an inning to earn the next.
export function baseball(mode='solo',level=0){
  const s={id:1,mode,level,ball:0,us:mode==='solo'?5-deficit(level):0,them:mode==='solo'?5:0,inning:mode==='solo'?9:1,outs:0,bases:[0,0,0],
    points:0,inningRuns:0,runs:0,round:0,begun:false,finish:false,win:false,message:'',score:0,miss:0,streak:0,time:0,last:'',bunted:false}
  return batter(s)
}
function batter(s){s.balls=0;s.strikes=0;return ready(s)}
function ready(s){
  s.phase='ready';s.t=0;s.run=0;s.riders=[];s.men=field();s.me=1;s.stage='';s.good=null;s.next=null;s.swung=null;s.cool=0;s.spot=null
  return s
}
// Pitches get quicker as you win.
const heat=s=>s.mode==='ranked'?s.inning-1+Math.floor(s.runs/3):s.mode==='versus'?1+Math.min(8,s.level):s.level
export const speed=s=>Math.max(tune.floor,tune.pitch-tune.quick*heat(s))
// Timing gets tighter and the fielders quicker along with the pitches.
const tight=s=>s.ball?1:Math.max(.16,1-tune.squeeze*heat(s))
const hustle=s=>s.ball?1:Math.max(.55,1-tune.hustle*heat(s))
const legOf=s=>s.ball?330:tune.leg*hustle(s)
const tossOf=s=>TOSS[s.land[1]]*tune.arm*hustle(s)
// Where the ball is on its way in: 0 at the pitcher, 1 over the plate.
export const flight=s=>s.t/s.due
export const lane=s=>s.kind==='curve'?flight(s)<.5?0:flight(s)<.72?s.side:s.side*2:0
function throwPitch(s,kind){
  s.kind=kind??(chance(s)<Math.min(.36,tune.balls+.01*heat(s))?'curve':['straight','slow','fast'][Math.min(2,roll(s,heat(s)<1?2.5:3))])
  s.side=chance(s)<.5?-1:1;s.due=speed(s)*kinds[s.kind]*(s.ball?.95:1)
  s.phase='pitch';s.t=0;s.swung=null
  if(s.ball)s.plan=cpuSwing(s)
  return 'snap'
}
// `next` runs when the result has been on the glass for a moment.
function rest(s,message,good,next){s.phase='result';s.t=0;s.message=message;s.good=good;s.next=next;s.round++}
function out(s,message){
  s.outs++;const third=s.outs===3
  rest(s,message,!!s.ball,third?'side':'batter');return s.ball?'first':third?'defeat':'out'
}
function strike(s,message){
  if(s.strikes===2)return out(s,'Strikeout!')
  s.strikes++;rest(s,message??'Strike '+s.strikes,!!s.ball,'pitch');return 'miss'
}
function score(s,n){
  if(!n)return
  s[s.ball?'them':'us']+=n
  s.inningRuns+=n
  if(!s.ball){s.runs+=n;if(s.mode==='ranked')s.points+=n*200}
}
const ahead=s=>s.mode==='solo'&&s.us>s.them||s.mode==='versus'&&s.ball&&s.inning===INNINGS&&s.them>s.us
function ballFour(s){
  // Only runners with someone behind them have to move up.
  const b=s.bases
  if(b[0]&&b[1]&&b[2])score(s,1)
  else if(b[0]&&b[1])b[2]=1
  else if(b[0])b[1]=1
  b[0]=1
  if(!s.ball&&s.mode==='ranked')s.points+=50
  rest(s,'Ball four. Walk!',!s.ball,'batter');return s.ball?'miss':'first'
}
function past(s){
  if(s.kind==='curve'){if(s.balls===3)return ballFour(s);s.balls++;rest(s,'Ball '+s.balls,!s.ball,'pitch');return 'move'}
  return strike(s)
}
function swing(s,bunt,off=s.t-s.due){
  const d=Math.abs(off)/tight(s)
  s.swung=s.t
  if(s.kind==='curve'||d>(bunt?tune.slow:tune.foul))return strike(s,s.strikes<2?'Swing and a miss':undefined)
  if(d>tune.slow){if(s.strikes<2)s.strikes++;rest(s,'Foul ball',null,'pitch');return 'foul'}
  return contact(s,bunt?'bunt':d<=tune.great?'great':d<=tune.deep?'deep':d<=tune.clean?'clean':'slow',off)
}
function contact(s,q,off=0){
  if(q==='great'&&chance(s)<tune.homer){
    const n=1+s.bases.reduce((a,b)=>a+b,0)
    s.bases=[0,0,0];score(s,n);if(!s.ball&&s.mode==='ranked')s.points+=300
    rest(s,n===4?'Grand slam!':'Home run!',!s.ball,'homer');s.land=[clamp(4+Math.sign(off)*(1+roll(s,3)),0,8),0];return s.ball?'defeat':'touchdown'
  }
  // Early swings pull the ball left. Late ones push it right.
  const side=Math.sign(off)||1
  const land=q==='bunt'?[4,2]:q==='slow'?[4+side*(1+roll(s,3)),2]:q==='clean'?chance(s)<tune.glove?[4+side*3,1]:[4+side*(1+roll(s,2)),1]:chance(s)<tune.glove*.6?[4+side*3,0]:[4+side*[1,2,4][roll(s,3)],0]
  s.land=land;s.quality=q
  s.men=field()
  const deepIn=q==='bunt'&&!s.bunted
  if(deepIn)s.men[7]=[4,1]
  s.bunted=q==='bunt'
  // Whoever is closest goes after it. Outfielders cover the grass.
  const gap=f=>Math.abs(f[0]-land[0])+Math.abs(f[1]-land[1])*(land[1]<2?1:1.2)
  if(q==='deep'&&(land[0]===1||land[0]===7))s.men[land[0]===1?0:2]=[...land]
  s.me=s.men.map((f,i)=>[(land[1]<2?i<3:i>2)?gap(f):99,i]).sort((a,b)=>a[0]-b[0])[0][1]
  s.phase='live';s.t=0;s.stage='fly';s.st=0;s.run=0;s.cool=0;s.wait=tune.cpuWait
  s.riders=[1,2,3].filter(b=>s.bases[b-1]);s.bases=[0,0,0];s.runsIn=0;s.air=q==='bunt'?tune.fly*.95:tune.fly
  return 'crack'
}
const off=s=>s.run%STEPS
export const heading=s=>Math.floor(s.run/STEPS)+1
const dist=s=>{const f=s.men[s.me];return Math.abs(f[0]-s.land[0])+Math.abs(f[1]-s.land[1])}
function takeStep(s){
  s.run++
  if(!s.ball&&s.mode==='ranked'&&!off(s))s.points+=50
  // Everyone on base moves with the batter.
  const home=s.riders.filter(b=>b*STEPS+s.run===16).length+(s.run===16?1:0)
  if(home){score(s,home);s.runsIn+=home}
  if(ahead(s)){settle(s);return s.ball?'defeat':'touchdown'}
  if(s.run===16){settle(s);return s.ball?'defeat':'touchdown'}
  return home?'first':off(s)?'step':'dodge'
}
// The play is over. Put the runners on the bases they reached.
function settle(s,message){
  const b=Math.floor(s.run/STEPS),plus=s.runsIn
  s.bases=[0,0,0]
  if(b>0&&b<4)s.bases[b-1]=1
  for(const r of s.riders){const at=Math.floor((r*STEPS+s.run)/STEPS);if(at<4)s.bases[at-1]=1}
  rest(s,message??['','Single','Double','Triple','Home run!'][b]+(plus&&b<4?' +'+plus:''),!s.ball,'batter')
}
function tag(s,message){
  // Runners ahead of the batter make it to the base they were running to.
  const up=Math.ceil(s.run/STEPS)||1
  s.bases=[0,0,0]
  if(s.outs<2){
    for(const r of s.riders){
      if(r+s.run/STEPS>=4)continue
      if(r+up>=4)score(s,1);else s.bases[r+up-1]=1
    }
  }
  const cue=out(s,message)
  if(ahead(s))s.next='batter'
  return cue
}
const reach=s=>{s.stage='toss';s.st=0;s.aim=heading(s);s.toss=tossOf(s);return 'move'}
function chaseBall(s){
  const f=s.men[s.me]
  if(f[0]!==s.land[0])f[0]+=Math.sign(s.land[0]-f[0]);else if(f[1]!==s.land[1])f[1]+=Math.sign(s.land[1]-f[1])
}
// Milliseconds until the ball could get to the base ahead.
export function eta(s){
  if(s.stage==='toss')return s.toss-s.st
  return (s.stage==='fly'?s.air-s.st:0)+dist(s)*legOf(s)-(s.stage==='loose'?s.legs:0)+tossOf(s)
}
function live(s,dt){
  s.st+=dt
  if(s.stage==='fly'){
    if(s.st<s.air)return
    if(!dist(s)){
      if(s.land[1]<2){s.riders.forEach(r=>s.bases[r-1]=1);const keep=[...s.bases];const c=out(s,'Caught!');s.bases=keep;return c}
      return reach(s)
    }
    s.stage='loose';s.st=0;s.legs=0;return 'move'
  }
  if(s.stage==='loose'){
    s.legs+=dt
    if(s.legs>=(s.ball?tune.idle:legOf(s))){s.legs=0;chaseBall(s);if(!dist(s))return reach(s)}
    return
  }
  if(s.st<s.toss)return
  if(s.run<s.aim*STEPS){
    if(off(s)||!s.run)return tag(s,s.aim===1?'Out at first':'Out at '+['','','second','third','home'][s.aim])
    settle(s);return 'row'
  }
  if(!off(s)){settle(s);return 'row'}
  // The runner got there first and kept going, so throw again.
  s.st=0;s.aim=heading(s);s.toss=430
}
function cpuSwing(s){
  const same=s.kind===s.last,fooled=s.last&&!same&&(s.kind==='fast'||s.kind==='slow')
  s.last=s.kind
  const gauss=(chance(s)+chance(s)+chance(s)-1.5)*1.6
  const eye=tune.read-(s.strikes===2?.2:0)+(same?.2:0)
  if(s.kind==='curve'?chance(s)<eye:chance(s)<.12)return null
  return s.due+gauss*tune.aim*(same?.7:fooled?1.45:1.1)*(1-.05*Math.min(6,s.level))
}
function cpuRun(s,dt){
  if((s.wait-=dt)>0)return
  s.wait+=tune.cpuStep*(.85+.3*chance(s))
  if(!off(s)&&s.run&&eta(s)*tune.dare<STEPS*tune.cpuStep+120)return
  return takeStep(s)
}
function finish(s,win,message){s.finish=true;s.win=win;s.message=message;s.score=s.us}
function after(s){
  const next=s.next
  if(s.mode!=='ranked'&&ahead(s)){finish(s,!s.ball,s.ball?'CPU wins':'You win!');return s.win?'touchdown':'defeat'}
  if(next==='side'||s.mode==='versus'&&s.inningRuns>=MERCY)return change(s)
  if(next==='pitch')ready(s);else batter(s)
  if(s.mode!=='versus'||!s.ball){s.phase='windup';s.t=0;s.hold=620+roll(s,500)}
  return 'row'
}
function change(s){
  s.outs=0;s.bases=[0,0,0];s.last='';s.bunted=false
  const got=s.inningRuns;s.inningRuns=0
  if(s.mode==='solo'){finish(s,false,'Three outs');return 'defeat'}
  if(s.mode==='ranked'){
    if(!got){finish(s,false,'No runs that inning');return}
    s.inning++;batter(s);return 'row'
  }
  const last=s.inning===INNINGS
  if(last&&(s.ball||s.them>s.us)){
    finish(s,s.us>s.them,s.us===s.them?'Draw':s.us>s.them?'You win!':'CPU wins');return s.win?'touchdown':'defeat'
  }
  if(s.ball)s.inning++
  s.ball=1-s.ball;batter(s);return 'row'
}
export function baseballInput(s,id){
  if(s.finish){
    if(id!=='a'||s.mode==='ranked')return
    const {rand}=s,level=Math.max(0,s.level+(s.win?1:s.mode==='versus'&&s.us<s.them?-1:0))
    Object.assign(s,baseball(s.mode,level));if(rand)s.rand=rand
    return 'restart'
  }
  if(s.phase==='result'){if(id==='a'&&s.t>650)return after(s);return}
  if(s.ball)return defend(s,id)
  if(s.phase==='ready'){if(id==='a'){s.begun=true;s.phase='windup';s.t=0;s.hold=700+roll(s,400);return 'select'}return}
  if(s.phase==='pitch'&&(id==='a'||id==='b')&&s.t>200)return swing(s,id==='b')
  if(s.phase==='live'&&id==='a'&&s.cool<=0){s.cool=tune.stride;return takeStep(s)}
}
// In the field you throw one of four pitches, then run down the ball yourself.
function defend(s,id){
  if(s.phase==='ready'){
    const kind={up:'fast',down:'slow',left:'curve',right:'curve',a:'straight'}[id]
    if(!kind)return
    s.begun=true;const cue=throwPitch(s,kind)
    if(id==='left'||id==='right')s.side=id==='left'?-1:1
    return cue
  }
  if(s.phase!=='live'||s.stage==='toss'||s.cool>0)return
  const way={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[id]
  if(!way)return
  const f=s.men[s.me]
  f[0]=clamp(f[0]+way[0],0,COLS-1);f[1]=clamp(f[1]+way[1],0,ROWS-1);s.cool=70;s.legs=0
  if(s.stage==='loose'&&!dist(s))return reach(s)
  return 'dodge'
}
export function baseballAdvance(s,dt){
  if(s.finish||s.phase==='ready')return
  s.t+=dt;s.cool=Math.max(0,s.cool-dt)
  if(s.phase==='result')return s.t>=(s.next==='homer'?2300:s.next==='pitch'?800:1250)?after(s):undefined
  if(s.phase==='windup')return s.t>=s.hold?throwPitch(s):undefined
  if(s.phase==='pitch'){
    if(s.ball&&s.plan!=null&&s.t>=s.plan)return swing(s,false)
    return s.t>=s.due+tune.foul+20?past(s):undefined
  }
  const cue=live(s,dt)
  if(s.phase==='live'&&s.ball)return cpuRun(s,dt)||cue
  return cue
}
export const countText=s=>s.balls+' and '+s.strikes
const nth=n=>n+(['th','st','nd','rd'][n]??'th')
export const inningText=s=>nth(s.inning)+' inning'
export function baseballPrompt(s){
  if(s.finish)return s.message
  if(s.phase==='result')return s.mode==='versus'&&s.inningRuns>=MERCY?'Five runs. Switch':s.next==='side'?s.mode==='ranked'?s.inningRuns?'Next inning, faster':'No runs that inning':s.mode==='solo'?'Three outs':'Switch sides':s.next==='homer'?s.ball?'Shake it off':'Touch them all!':s.next==='pitch'?s.balls+(s.balls===1?' ball, ':' balls, ')+s.strikes+(s.strikes===1?' strike':' strikes'):s.outs+(s.outs===1?' out':' outs')
  if(s.ball)return s.phase==='ready'?'Pick a pitch':s.phase==='pitch'?'Here it comes':s.stage==='toss'?'Throwing to '+['','first','second','third','home'][s.aim]:'Steer to the ball!'
  if(s.phase==='live')return !s.run?'Tap A to run!':off(s)?'Run! Run!':s.stage==='toss'?'Stay safe':'Safe. Stay or go?'
  if(s.phase==='pitch')return 'Swing at the plate'
  if(s.phase==='ready'&&!s.begun)return s.mode==='solo'?'Down by '+(s.them-s.us)+'. Win it':s.mode==='ranked'?'Score to keep going':'You bat first'
  return s.phase==='ready'?'Press A to bat':'Get ready'
}
