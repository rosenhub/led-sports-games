/*! Basketball and Soccer on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {plans,target,clockText} from './court.js'
import {clamp} from './kit.js'
import {glass,table,pair,two,bronze,rule,dim,amber} from './led.js'
export function draw(canvas,s){
  const hoops=s.id===2,{D,L}=plans[s.id]
  const last=hoops?['SHOT',two(Math.max(0,Math.ceil(s.left/1000)))]:s.mode==='versus'?['HALF',s.part]:['GOALS',s.mode==='ranked'?s.goals:s.us]
  const G=table(canvas,s,pair(s),[['TIME',clockText(s.time)],last]),{lamp,path,box,panel,label,f,k,beat}=G
  // Basketball climbs the glass to the hoop. Soccer runs across it, and turns
  // round when the CPU has the ball so it comes at your goal.
  const at=hoops?([c,l])=>[450+86*(l-3),(318-55*c)*f]:([c,l])=>[s.ball?724-63*c:176+63*c,(48+66*l)*f]
  const wide=hoops?58:40
  if(hoops){
    const y=34*f
    panel(385,16*f-4,130,8,bronze,2,2);path([425,y,475,y,465,y+17*f,435,y+17*f,425,y],s.next==='scored'&&s.phase==='result'&&beat%2?amber:'#ff8a5c',4)
    path([321,40*f,321,(318-55*2+27)*f,579,(318-55*2+27)*f,579,40*f],rule,3)
    const arc=[];for(let i=0;i<=20;i++){const a=Math.PI*i/20;arc.push(450-292*Math.cos(a),40*f+225*f*Math.sin(a))}
    path(arc,dim,3)
  }else{
    const x=s.ball?146:754,d=s.ball?-1:1
    path([450,10*f,450,350*f],dim,2);const ring=[];for(let i=0;i<=24;i++){const a=Math.PI*2*i/24;ring.push(450+54*Math.cos(a),180*f+54*Math.sin(a))}path(ring,dim,2)
    path([x-d*4,84*f,x+d*22,84*f,x+d*22,276*f,x-d*4,276*f],s.next==='scored'&&s.phase==='result'&&beat%2?amber:bronze,4)
    for(let y=100;y<276;y+=22)path([x,y*f,x+d*22,y*f],dim,2)
    path([s.ball?130:770,56*f,s.ball?276:624,56*f,s.ball?276:624,304*f,s.ball?130:770,304*f],dim,2)
  }
  for(let c=0;c<D;c++)for(let l=0;l<L;l++)lamp(...at([c,l]),0,wide,11*k)
  const mine=s.ball?s.def:s.att,theirs=s.ball?s.att:s.def,playing=s.phase!=='result',hold=s.play==='dribble'
  for(const p of theirs)lamp(...at(p),1,wide,13*k)
  // Your side has a line under each light.
  for(const p of mine){const [x,y]=at(p);lamp(x,y,1,wide,13*k);box(x-wide*.36,y+6.5*k+4,wide*.72,4,amber,1)}
  const you=s.ball?s.def[s.me]:s.att[s.h],[x,y]=at(you)
  lamp(x,y,2,wide,15*k);box(x-wide*.42,y+7.5*k+4,wide*.84,5,'#ffe9bd',1)
  if(s.ball&&playing)G.brackets(x,y,wide/2+13)
  if(!s.ball&&hold&&playing&&s.phase!=='ready'){const t=target(s);if(t>=0)G.brackets(...at(s.att[t]),wide/2+11)}
  if(!hoops){
    // The goalkeeper stands on the line.
    const [,gy]=at([0,s.keep]);lamp(s.ball?146:754,gy,1,16,30*k)
  }
  if(s.air){
    const u=clamp(s.air.t/s.air.dur,0,1)
    if(s.air.path){const p=s.air.path[Math.min(s.air.path.length-1,Math.floor(u*s.air.path.length))];G.ball(...(p[0]>=D?[s.ball?146:754,at([0,p[1]])[1]]:at(p)))}
    else{const [a,b]=at(s.air.from),q=Math.round(u*6)/6;G.ball(a+(450-a)*q,b+(34*f-b)*q-Math.sin(q*Math.PI)*16*f)}
  }else if(s.loose){if(beat%3<2)G.ball(...at(s.loose))}
  else if(playing){const [a,b]=at(s.att[s.h]);if(!s.ball||beat%2)G.ball(a+(s.ball&&!hoops?-1:1)*(wide/2+12),b)}
  G.say()
}
