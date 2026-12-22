/*! LED glass: lamps, digits and labels
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Printed glass over a bank of red lights, drawn 900 units wide. Every light sits
// at a fixed spot. Nothing slides between them, like the 1970s originals.
import {credit,clamp} from './kit.js'
export const cream='#f5deb3',bronze='#a87955',rule='#84513d',dim='#59312a',amber='#ffce75',night='#140a0eee',ember='#ff3925'
export const STRIP=28
const bits=[63,6,91,79,102,109,125,7,127,111]
export const two=n=>String(n).padStart(2,'0')
export function glass(canvas,h){
  const g=canvas.getContext('2d')
  const w=900
  if(canvas.width!==1350||canvas.height!==(h+STRIP)*1.5){canvas.width=1350;canvas.height=(h+STRIP)*1.5}
  g.setTransform(1.5,0,0,1.5,0,0)
  const grad=g.createLinearGradient(0,0,110,h+STRIP)
  grad.addColorStop(0,'#21191b');grad.addColorStop(.43,'#140a0e');grad.addColorStop(1,'#10090b')
  g.fillStyle=grad;g.fillRect(0,0,w,h+STRIP)
  function box(x,y,w,h,color,r=0){
    g.fillStyle=color
    if(!r){g.fillRect(x,y,w,h);return}
    g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
  }
  function path(points,c=rule,width=2,fill=false){
    g.beginPath()
    for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
    if(fill){g.fillStyle=c;g.fill()}else{g.strokeStyle=c;g.lineWidth=width;g.stroke()}
  }
  function label(text,x,y,size=24,color=cream,weight=700,limit=900){
    g.font=weight+' '+size+'px "Barlow Condensed", "Arial Narrow", sans-serif'
    g.fillStyle=color;g.textBaseline='middle';g.textAlign='center'
    g.fillText(String(text).toUpperCase(),x,y,limit)
  }
  function glow(on,blur=14){g.shadowColor='#ff1300';g.shadowBlur=on?blur:0}
  function lamp(x,y,state=1,width=40,height=11){
    glow(state,state===2?24:12)
    box(x-width/2,y-height/2,width,height,state===2?'#ff3121':state?ember:'#371419',height*.22)
    if(state){
      box(x-width/2+1.6,y-height*.32,width-3.2,height*.64,state===2?'#ffb090':'#ff6346',1.4)
      glow(false)
    }
  }
  function number(value,x,y,size=1){
    const text=String(value),advance=c=>c===':'?14:35
    g.save();g.translate(x,y);g.scale(size,size);g.translate(-Array.from(text).reduce((n,c)=>n+advance(c),0)/2,-24)
    for(const c of text){
      if(c===':'){lamp(7,15,1,7,7);lamp(7,34,1,7,7)}
      else{
        const n=c==='-'?64:bits[+c]
        ;[[6,0,29,0],[30,1,30,23],[30,25,30,47],[6,48,29,48],[5,25,5,47],[5,1,5,23],[6,24,29,24]].forEach(([x,y,a,b],i)=>{
          const active=n&(1<<i),l=a-x+b-y
          g.save();g.translate(x,y);if(a===x)g.rotate(Math.PI/2)
          glow(active,11)
          path([.4,0,3.5,-3,l-3.5,-3,l-.4,0,l-3.5,3,3.5,3],active?'#ff533b':'#3c1519',0,true)
          g.restore()
        })
      }
      g.translate(advance(c),0)
    }
    g.restore()
  }
  function panel(x,y,w,h,c=rule,thick=2,r=9){
    g.beginPath();g.roundRect(x,y,w,h,r);g.lineWidth=thick;g.strokeStyle=c;g.stroke()
  }
  // The maker's name is part of the glass. The license says it stays.
  label('LED SPORTS GAMES BY '+credit,w/2,h+STRIP/2+1,20,'#8f6a4f',700)
  return {g,box,path,label,glow,lamp,number,panel}
}
// A taller canvas spreads its rows of lamps out. The lamps keep their shape.
export const fieldHeight=c=>c.clientWidth?Math.max(360,Math.round(900*c.clientHeight/c.clientWidth)-STRIP):360
// Two readouts on each side of the field, then the field's own frame.
export function table(canvas,s,left,right){
  const H=fieldHeight(canvas),extra=H-360,f=H/360,k=Math.min(1.7,1+(f-1)*.8),kit=glass(canvas,H)
  const {label,number,panel}=kit
  for(const [x,list] of [[58,left],[842,right]])list.forEach(([name,value],i)=>{
    const y=i?230+extra:36,text=String(value),wide=[...text].reduce((n,c)=>n+(c===':'?14:35),0)
    label(name,x,y,32,cream,700,108);number(text,x,y+(i?57:58),Math.min(1.2,96/wide))
  })
  panel(117,8,666,344+extra,bronze,2,10)
  const brackets=(x,y,w=34)=>{const h=6.5*k+9;for(const d of [-1,1])kit.path([x+d*(w-9),y-h,x+d*w,y-h,x+d*w,y+h,x+d*(w-9),y+h],amber,4)}
  const ball=(x,y)=>kit.lamp(x,y,2,23,17*k)
  const say=(y=180*f)=>{if(s.phase==='result'||s.finish){kit.box(270,y-28*Math.min(1.4,f),360,56*Math.min(1.4,f),night,8);label(s.message,450,y,44,amber,800,344)}}
  return {...kit,H,f,k,brackets,ball,say,beat:Math.floor(s.t/130)}
}
export const pair=s=>s.mode==='ranked'?[['SCORED',two(s.us)],['LEVEL',Math.min(99,s.stage+1)]]:[['YOU',s.us],['CPU',s.them]]
