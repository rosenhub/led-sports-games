/*! Racing on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {place,lap,ready,ROWS} from './rules.js'
import {clockText} from '../../core/kit.js'
import {table,cream,bronze,amber,night} from '../../core/led.js'
export function draw(canvas,s){
  const rk=s.mode==='ranked',vs=s.mode==='versus'
  const gap=Math.round(s.rival-s.dist)
  const G=table(canvas,s,[['LAP',lap(s)],['GEAR',s.gear]],[vs?['AHEAD',gap<0?Math.min(99,-gap):0]:['TIME',clockText(s.time)],vs?['BEHIND',gap>0?Math.min(99,gap):0]:rk?['PASSED',Math.min(999,s.passed)]:['CRASH',s.crashes]])
  const {lamp,path,box,label,f,k,beat}=G,X=l=>420+150*(l-1),Y=r=>(326-36.5*r)*f,here=place(s)
  for(const x of [186,654])path([x,12*f,x,348*f],bronze,5)
  // Lane marks slide past, a light at a time.
  const slide=Math.floor(Math.max(0,s.dist)*2)%4
  for(const x of [345,495])for(let i=0;i<20;i++)if((i+slide)%4<2)box(x-2,(14+17*i)*f,4,13*f,'#7a4938')
  for(let l=0;l<3;l++)for(let r=0;r<ROWS;r++)lamp(X(l),Y(r),0,74,10*k)
  const row=at=>here+Math.round(at-s.dist)
  if(vs){const r=row(s.rival);if(r>=0&&r<ROWS){lamp(X(s.rivalLane),Y(r),1,50,16*k);label('CPU',X(s.rivalLane),Y(r)-22,28,amber,800)}}
  for(const c of s.cars){const r=row(c.at);if(r<0||r>=ROWS)continue;lamp(X(c.lane),Y(r),1,86,15*k);if(c.blink&&beat%2)for(const d of [-1,1])lamp(X(c.lane)+d*56,Y(r),2,14,12*k)}
  const x=X(s.lane),y=Y(here)
  if(!s.stuck||beat%2)lamp(x,y,2,90,17*k);box(x-32,y+8.5*k+4,64,5,'#ffe9bd',1)
  if(s.boost>0)for(const d of [-22,22])lamp(x+d,y+15*k+6,2,16,8)
  // Revs and turbo climb the right side. Shift when the top lights glow.
  label('REVS',716,32*f,28,ready(s)&&beat%2?amber:cream,700,100)
  for(let i=0;i<8;i++)lamp(716,(228-23*i)*f,s.rev*8>=i+.98||i===0?i>5?2:1:0,54,12*k)
  label('TURBO',716,268*f,28,s.turbo===3&&beat%2?amber:cream,700,100)
  for(let i=0;i<3;i++)lamp(716+(i-1)*32,300*f,s.turbo>i||s.boost>0?2:0,24,16)
  if(s.phase==='result'||s.finish){box(230,152*f,380,56*Math.min(1.4,f),night,8);label(s.message,420,152*f+28*Math.min(1.4,f),44,amber,800,364)}
}
