/*! Football on LED glass
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
import {clock,downText,spotText,yardLine,swing,accuracy,COLS,LANES} from './rules.js'
import {glass,fieldHeight,pair,two,cream,bronze,rule} from '../../core/led.js'
// Nine yards by three lanes. The runner is the bright lamp and never leaves the
// glass. When the CPU has the ball the field is turned round, so it runs at you.
export function draw(canvas,s){
  const H=fieldHeight(canvas),extra=H-360,k=Math.min(2.1,1+extra/330),top=98,tall=207+extra,pitch=tall/LANES
  const {label,lamp,number,panel,path,box}=glass(canvas,H)
  const solo=s.mode!=='ranked'
  const data=[solo?['YOU',s.us]:['DRIVE',s.drives+1],solo?['CPU',s.them]:['SPEED',Math.min(9,s.drives+1)],['TIME',clock(s.time)],['DOWN',s.down],['TO GO',two(Math.max(0,s.target-s.yard))],['YARD',two(yardLine(s.yard))]]
  data.forEach(([t,v],i)=>{
    const x=[75,210,395,565,693,830][i]
    label(t,x,16,30);number(v,x,57,.98)
    if(i)box([0,141,282,502,626,757][i],9,2,69,rule)
  })
  const X=c=>450+92*((s.ball?COLS-1-c:c)-4),Y=l=>top+pitch*(l+.5),edge=c=>X(c)-46*(s.ball?-1:1)
  // The goal line and the line to gain slide into view as you get near.
  const goal=s.col+100-s.yard,gain=s.col+s.target-s.yard
  for(let c=goal;c<COLS;c++)for(let y=top+14;y<top+tall-8;y+=22)path([X(c)-34,y+9,X(c)+34,y-9],bronze,3)
  for(let c=1;c<COLS;c++){
    const x=(X(c)+X(c-1))/2,line=c===goal?3:c===gain?2:1
    if(line===1)for(let l=0;l<LANES;l++)box(x-1,Y(l)-pitch*.28,2,pitch*.56,'#59312a')
    else box(x-2.5,top+7,5,tall-14,line===3?cream:'#ffb34c')
  }
  for(let l=1;l<LANES;l++)for(let c=0;c<COLS;c++)box(X(c)-15,top+pitch*l-1,30,2,'#4a2822')
  panel(28,top,844,tall,bronze)
  const over=s.phase==='result',won=over&&(s.next==='scored'),beat=Math.floor(s.t/110)
  const down=over&&s.stop,flash=!down||s.t>900||beat%2===0,flying=won&&/ield goal/.test(s.message)
  for(let c=0;c<COLS;c++)for(let l=0;l<LANES;l++){
    const x=X(c),y=Y(l),mine=c===s.col&&l===s.lane
    let state=0
    if(won&&!flying)state=(c+l+beat)%3===0?1:0
    else if(flying)state=c===Math.min(COLS-1,beat)&&l===1?2:0
    else if(mine)state=flash?2:0
    else if(s.foes.some(f=>f[0]===c&&f[1]===l))state=1
    lamp(x,y,state,68,15*k)
    if(state===2)lamp(x,y+13*k,2,42,5)
    // Your own tackler wears a pair of brackets.
    if(s.ball&&!over&&s.foes[s.me][0]===c&&s.foes[s.me][1]===l){
      const h=15*k*.5+9
      for(const d of [-1,1])path([x+d*28,y-h,x+d*42,y-h,x+d*42,y+h,x+d*28,y+h],'#ffce75',4)
    }
  }
  const y=334+extra
  if(s.phase==='kick'){
    const n=swing(s),wide=accuracy(s)
    for(let i=0;i<31;i++){
      const u=i/30,x=450+22*(i-15)
      lamp(x,y-5,Math.round(n*30)===i?2:0,15,20)
      if(Math.abs(u-.5)<=wide)lamp(x,y+14,1,15,4)
    }
  }else label(over||s.finish?s.message:(s.mode==='versus'?'Q'+s.quarter+'    /    ':'')+downText(s)+'    /    '+(s.ball?'CPU ball':spotText(s)),450,y,over?39:33,over?'#ffce75':cream,over?800:700,820)
}
