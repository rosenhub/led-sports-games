/*! Hockey on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {spots} from './rules.js'
import {clamp,clockText} from '../../core/kit.js'
import {table,pair,bronze,dim,amber} from '../../core/led.js'
export function draw(canvas,s){
  const G=table(canvas,s,pair(s),[['TIME',clockText(s.time)],s.mode==='versus'?['PERIOD',s.part]:['GOALS',s.mode==='ranked'?s.goals:s.us]]),{lamp,path,box,f,k,beat}=G
  // When the CPU has the puck the rink turns round and you are the goalie.
  const at=([d,l])=>[450+86*(l-3),(s.ball?46+55*d:314-55*d)*f],net=s.ball?322:38
  const e=s.ball?1:-1
  path([318,(net-e*14)*f,318,(net+e*13)*f,582,(net+e*13)*f,582,(net-e*14)*f],s.next==='scored'&&s.phase==='result'&&beat%2?amber:bronze,4)
  const red=(s.ball?184:176)*f;path([123,red,777,red],'#a33a2c',4)
  const crease=[];for(let i=0;i<=16;i++){const a=Math.PI*i/16;crease.push(450-150*Math.cos(a),(net-e*8)*f-e*46*f*Math.sin(a))}path(crease,dim,3)
  for(let d=0;d<5;d++)for(let l=0;l<7;l++)lamp(...at([d,l]),0,44,10*k)
  for(let l=2;l<5;l++)lamp(450+86*(l-3),net*f,0,70,12*k)
  const playing=s.phase!=='result'
  spots.forEach((p,i)=>{const [x,y]=at(p),held=i===s.h&&s.play==='hold';lamp(x,y,held?2:1,50,14*k);if(!s.ball)box(x-20,y+7*k+4,40,4,amber,1);if(held&&!s.ball)G.brackets(x,y,42)})
  for(const p of s.def){const [x,y]=at(p);lamp(x,y,1,34,11*k);if(s.ball)box(x-14,y+6*k+4,28,4,amber,1)}
  const nx=450+86*(s.net-3)+(s.frozen>0?(beat%2?9:-9):0);lamp(nx,net*f,s.ball?2:1,74,14*k);if(s.ball)G.brackets(nx,net*f,52)
  if(s.air){const p=s.air.path[Math.min(s.air.path.length-1,Math.floor(clamp(s.air.t/s.air.dur,0,1)*s.air.path.length))];G.ball(...(p[0]>=5?[450+86*(p[1]-3),(net-e*14)*f]:at(p)))}
  else if(playing){const [x,y]=at(spots[s.h]);G.ball(x+(s.h%3===2?-40:40),y)}
  G.say((s.ball?150:210)*f)
}
