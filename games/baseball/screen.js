/*! Baseball on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {STEPS,flight,lane as pitchLane} from './rules.js'
import {glass,fieldHeight,cream,bronze,rule} from '../../core/led.js'
// The whole ballpark on one glass: outfield on top, the diamond, and the pitch
// coming down the middle. The batter is the wide bright lamp, the ball the small one.
const unit=n=>Math.min(1,Math.max(0,n))
export function draw(canvas,s){
  const H=fieldHeight(canvas),extra=H-360,f=H/360,k=Math.min(1.7,1+(f-1)*.8)
  const {lamp,box,number,path,label,panel}=glass(canvas,H)
  const you=s.mode==='ranked'
  for(const [name,value,x,y] of [[you?'RUNS':'YOU',you?s.runs:s.us,58,0],[you?'THIS INN':'CPU',you?s.inningRuns:s.them,58,1],['INNING',s.inning,842,0]]){
    label(name,x,y?230+extra:36,32,cream,700,108);number(value,x,y?287+extra:94,1.2)
  }
  for(const [i,[name,n,of]] of [['BALL',s.balls,3],['STRIKE',s.strikes,2],['OUT',s.outs,2]].entries()){
    const y=160+i*66+extra*(.45+i*.275)
    label(name,842,y,28,cream,700,108)
    for(let j=0;j<of;j++)lamp(842+(j-(of-1)/2)*32,y+29,j<n?1:0,22,16)
  }
  panel(117,8,666,344+extra,bronze,2,10)
  const base=[[450,312],[680,205],[450,98],[220,205]]
  // i counts steps from home: 4 is first, 8 second, 12 third, 16 home again.
  const spot=i=>{const n=Math.floor(i/STEPS)%4,u=i%STEPS/STEPS,[a,b]=base[n],[c,d]=base[(n+1)%4];return [a+(c-a)*u,(b+(d-b)*u)*f]}
  const grass=(c,r)=>[450+72*(c-4),[34,68,150][r]*f]
  path([123,262*f,450,312*f,777,262*f],rule,2)
  path([450,312*f,680,205*f,450,98*f,220,205*f,450,312*f],'#59312a',2)
  for(let c=0;c<9;c++)for(let r=0;r<2;r++)lamp(...grass(c,r),0,42,11*k)
  for(const c of [1,2,3,5,6,7])lamp(...grass(c,2),0,38,11*k)
  for(let i=1;i<16;i++)if(i%STEPS)lamp(...spot(i),0,32,9*k)
  const row=n=>(172+17.5*n)*f
  for(let n=0;n<8;n++)lamp(450,row(n),0,18,12*k)
  const live=s.phase==='live',over=s.phase==='result',homer=over&&s.next==='homer',beat=Math.floor(s.t/120)
  const aim=live&&s.stage==='toss'?s.aim%4:-1
  base.forEach(([x,y],i)=>{
    y*=f;const w=30,h=11*k+3
    path([x-w,y,x,y-h,x+w,y,x,y+h,x-w,y],i===aim?'#ffce75':bronze,i===aim?4:2)
    if(i)lamp(x,y,0,36,10*k)
  })
  // Fielders glow. The one you steer wears brackets.
  s.men.forEach(([c,r],i)=>{
    const [x,y]=grass(c,r),mine=live&&i===s.me
    lamp(x,y,1,46,13*k)
    if(mine&&s.ball&&s.stage!=='toss'){const h=6.5*k+8;for(const d of [-1,1])path([x+d*24,y-h,x+d*34,y-h,x+d*34,y+h,x+d*24,y+h],'#ffce75',4)}
  })
  const runner=(i,state=1)=>{const [x,y]=spot(i);lamp(x,y,state,54,14*k);if(state===2)lamp(x,y+11*k+3,2,34,4)}
  if(homer){for(let i=0;i<16;i+=1)if((i+beat)%4===0)lamp(...spot(i),1,36,10*k);runner(Math.min(16,Math.floor(s.t/2000*16)),2)}
  else if(live){for(const r of s.riders)if(r*STEPS+s.run<16)runner(r*STEPS+s.run);runner(s.run,2)}
  else{
    s.bases.forEach((on,i)=>{if(on)runner((i+1)*STEPS)})
    if(!over||s.next==='pitch'){const up=s.swung!==null&&s.t-(over?0:s.swung)<200;lamp(385,312*f,2,54,14*k);if(up)lamp(424,298*f,2,18,9*k)}
  }
  const ball=(x,y)=>lamp(x,y,2,23,17*k)
  const between=(a,b,u)=>{u=Math.round(unit(u)*5)/5;ball(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u)}
  const plate=[450,312*f]
  if(s.phase==='windup'&&s.t>s.hold-380)ball(450,150*f)
  if(s.phase==='pitch'){
    const n=Math.min(9,Math.round(flight(s)*8)),x=450+pitchLane(s)*20
    ball(x,n>8?340*f:row(n))
  }
  if(live&&s.stage==='fly')between(plate,grass(...s.land),s.st/s.air)
  if(live&&s.stage==='loose'&&beat%3<2)ball(...grass(...s.land))
  if(live&&s.stage==='toss')between(grass(...s.land),spot(s.aim*STEPS),s.st/s.toss)
  if(homer&&s.t<900)between(plate,[grass(...s.land)[0],10*f],s.t/800)
  // On defense the glass shows what each key throws.
  if(s.ball&&s.phase==='ready'){
    const gap=36+extra*.1,y=Math.max(208*f,grass(4,2)[1]+gap+36)
    box(244,y-gap-18,412,gap*2+36,'#140a0ef2',8)
    label('▲ Fast',450,y-gap,31,'#ffce75');label('▼ Slow',450,y+gap,31,'#ffce75')
    label('◀ Curve',308,y,31,'#ffce75');label('A Straight',450,y,31,cream);label('Curve ▶',592,y,31,'#ffce75')
  }
  if(over||s.finish){
    box(285,(205-27)*f,330,54*f,'#140a0eee',8);label(s.message,450,205*f,44,'#ffce75',800,316)
  }
}
