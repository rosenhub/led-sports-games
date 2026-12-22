/*! Boxing on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {need,DOWN,taps} from './rules.js'
import {clockText} from '../../core/kit.js'
import {table,two,cream,rule,dim,amber} from '../../core/led.js'
export function draw(canvas,s){
  const rk=s.mode==='ranked',G=table(canvas,s,rk?[['KOs',s.kos],['BOUT',s.kos+1]]:[['YOU',s.us],['CPU',s.them]],rk?[['WIND',Math.floor(s.wind)],['DOWNS',s.downs[0]]]:[['TIME',clockText(s.time)],['WIND',Math.floor(s.wind)]])
  const {lamp,path,box,label,number,f,k,beat}=G,rows=[118,196]
  for(const y of [288,302,316])path([124,y*f,776,y*f],y===288?rule:dim,3)
  const count=s.phase==='count',fallen=s.phase==='result'&&/Knock/.test(s.message)
  for(const [who,x0,d,down] of [[s.you,262,1,count],[s.foe,638,-1,fallen]]){
    const mine=d>0,x=x0-(who.lean>0?d*46:0)-(who.flash>0?d*14:0),lit=mine?2:1,wob=who.stun>0&&beat%2?8:0
    if(down){for(let i=0;i<5;i++)lamp(x0-70+i*36,274*f,i===(mine?0:4)?lit:1,30,14*k);continue}
    // Head, two rows of body, and legs.
    lamp(x+wob,rows[0]*f,lit,44,24*k)
    for(const j of [0,1])lamp(x-d*4,(162+34*j)*f,1,64,14*k)
    lamp(x-22,(238)*f,1,22,20*k);lamp(x+22,238*f,1,22,20*k);lamp(x-24,268*f,1,30,9*k);lamp(x+24,268*f,1,30,9*k)
    if(mine)box(x-34,282*f,68,5,'#ffe9bd',1)
  }
  // Two rows of arm lights between them.
  for(const y of rows)for(let i=0;i<6;i++)lamp(335+46*i,y*f,0,32,12*k)
  const glove=(i,h,state)=>lamp(335+46*i,rows[h]*f,state,36,20*k)
  if(!count&&!fallen){
    const arm=(a,step)=>{const n=Math.min(5,Math.floor(a.t/a.dur*6));for(let i=0;i<n;i++)lamp(335+46*(step>0?i:5-i),rows[a.h]*f,1,32,8*k);glove(step>0?n:5-n,a.h,2)}
    if(s.you.arm)arm(s.you.arm,1);else if(s.you.stun<=0)glove(s.you.fake>0?1:0,s.you.guard,2)
    if(s.foe.arm)arm(s.foe.arm,-1)
    else if(s.load){
      // His glove winds up before it flies.
      const y=rows[s.load.h]*f;glove(5,s.load.h,beat%2?2:1);G.brackets(565,y,32)
    }else if(s.foe.stun<=0)glove(5,s.foe.guard,1)
  }
  const bar=(x,name,n,of)=>{label(name,x,36*f,30,cream,700,120);for(let i=0;i<of;i++)lamp(x+(i-(of-1)/2)*Math.min(28,220/of),62*f,i<n?1:0,Math.min(20,150/of),14)}
  bar(258,'HITS ON YOU',s.you.hurt,DOWN);bar(642,'HITS ON CPU',s.foe.hurt,need(s))
  if(s.mode==='versus')label('ROUND '+s.part,450,36*f,30,amber,700,120)
  if(count){
    number(Math.min(10,Math.floor(s.t/600)+1),450,140*f,1.7)
    const n=taps(s);for(let i=0;i<10;i++)lamp(450+(i-4.5)*26,216*f,i<Math.round(s.rise/n*10)?2:0,20,16)
  }
  if(!count)G.say(156*f)
}
