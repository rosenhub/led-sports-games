/*! Tennis on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {scoreText,meet,ballLane} from './rules.js'
import {clamp} from '../../core/kit.js'
import {table,two,bronze,rule,dim,amber} from '../../core/led.js'
export function draw(canvas,s){
  const rk=s.mode==='ranked',points=n=>['0','15','30','40'][Math.min(3,n)]
  const adv=!rk&&s.pts[0]>=3&&s.pts[1]>=3
  const G=table(canvas,s,rk?[['POINTS',two(s.us)],['RALLY',two(Math.min(99,s.rally))]]:[['YOU',points(s.pts[0])],['CPU',points(s.pts[1])]],rk?[['LEFT',s.lives],['LEVEL',Math.min(99,s.stage+1)]]:[['GAMES',s.us+'-'+s.them],['RALLY',two(Math.min(99,s.rally))]])
  const {lamp,path,box,label,f,k,beat}=G,X=l=>450+88*(l-3),top=42,low=310,Y=u=>(top+(low-top)*u)*f
  path([150,20*f,150,340*f,750,340*f,750,20*f,150,20*f],rule,3);path([218,20*f,218,340*f],dim,2);path([682,20*f,682,340*f],dim,2)
  path([218,108*f,682,108*f],dim,2);path([218,252*f,682,252*f],dim,2);path([450,108*f,450,252*f],dim,2)
  path([130,176*f,770,176*f],bronze,5);for(let x=140;x<770;x+=16)box(x,176*f-7,2,14,bronze)
  for(let i=0;i<=8;i++)if(i!==4)for(let l=0;l<7;l++)lamp(X(l),Y(i/8),0,30,8*k)
  const back=(s.near?.72:1),mine=Y(s.near?.75:1),his=Y(s.foeNear?.25:0)
  const playing=s.phase==='play'
  // The bracketed spot is where to stand.
  if(playing&&s.dir>0){const x=X(clamp(Math.round(s.from+(s.to-s.from)*meet(s.near)),0,6));G.brackets(x,mine,48)}
  lamp(X(s.foe),his,1,58,14*k);lamp(X(s.x),mine,2,s.swing>0?74:62,15*k);box(X(s.x)-24,mine+7.5*k+4,48,5,'#ffe9bd',1)
  if(playing){
    const u=clamp(s.u,0,1.05),n=Math.round(u*8)/8,x=X(ballLane({...s,u:n})),y=s.dir>0?Y(n):Y(1-n)
    G.ball(x,y-(s.kind==='lob'?Math.sin(Math.min(1,n)*Math.PI)*20*f:0));if(s.kind==='lob')lamp(x,y+4,0,30,8*k)
  }else if(s.phase==='ready'||s.phase==='toss')G.ball(X(s.phase==='toss'?s.foe:s.x)+44,(s.phase==='toss'?his:mine)-(s.phase==='toss'&&beat%4>1?14:0))
  if(adv&&s.phase!=='result')label(scoreText(s),450,176*f-26,32,amber,800,200)
  G.say(176*f)
}
