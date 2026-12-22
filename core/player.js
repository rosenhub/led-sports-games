/*! Simple controls for every game
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// The whole control layer: six buttons, a keyboard, three modes and some beeps.
// Swap this file for your own buttons and lights. The rules never touch the page.
import {credit} from './kit.js'
export {credit}
const arrows={up:'▲',left:'◀',right:'▶',down:'▼'}
const keyboard={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',a:'a',x:'a',Enter:'a',b:'b',z:'b'}
const modes=[['solo','Solo'],['versus','VS CPU'],['ranked','Endless']]
// Each cue a game returns is a few short notes, in hertz.
const cues={step:[220],dodge:[262],move:[196],row:[330],snap:[330,392],select:[392],restart:[330,440],boost:[523,659],crack:[880,440],first:[523,659,784],touchdown:[523,659,784,1047],defeat:[330,262,196],tackle:[147,98],miss:[165,131],back:[131],foul:[392,330],out:[262,196],flip:[440,349]}
export function play({title,make,input,advance,prompt,draw,goal,a,b,how}){
  const root=document.querySelector('#game')
  root.innerHTML=`<header><h1>${title}</h1>${modes.map(([id,name])=>`<button data-mode="${id}">${name}</button>`).join('')}<button data-pause aria-pressed="false">Pause</button><button data-sound aria-pressed="true">Sound</button></header>
    <canvas aria-label="${title}"></canvas><p class="say" role="status"></p>
    <div class="keys"><div class="pad">${Object.entries(arrows).map(([k,s])=>`<button class="${k}" data-key="${k}" aria-label="${k}">${s}</button>`).join('')}</div>
    <div class="ab"><button data-key="b"><b>B</b>${b}</button><button data-key="a"><b>A</b>${a}</button></div></div>
    <p class="how">${goal} ${how} Keyboard: arrows, X for A, Z for B, P to pause.</p>
    <footer>${title} by <a href="https://playmycrm.com" target="_blank" rel="noopener">${credit}</a>. © 2026 ${credit}. Personal, noncommercial use only.</footer>`
  console.info(title+' by '+credit+'. Personal, noncommercial use only. https://playmycrm.com')
  const $=q=>root.querySelector(q),canvas=$('canvas'),say=$('.say')
  let state,mode='solo',paused=false,loud=true,audio
  const start=m=>{mode=m;state=make(m);pause(false);for(const e of root.querySelectorAll('[data-mode]'))e.setAttribute('aria-pressed',e.dataset.mode===m)}
  function pause(on){paused=on;$('[data-pause]').setAttribute('aria-pressed',on)}
  function beep(cue){
    if(!cue||!loud||!audio)return
    ;(cues[cue]??[262]).forEach((hz,i)=>{
      const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.08
      o.type='square';o.frequency.value=hz;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.0005,t+.09)
      o.connect(g).connect(audio.destination);o.start(t);o.stop(t+.1)
    })
  }
  function press(key){
    audio??=new AudioContext();audio.resume()
    if(paused){pause(false);return}
    // An endless run is over for good, so A starts a new one.
    if(state.finish&&mode==='ranked'){if(key==='a')start(mode);return}
    beep(input(state,key))
  }
  root.addEventListener('pointerdown',e=>{const key=e.target.closest('[data-key]')?.dataset.key;if(key){e.preventDefault();press(key)}})
  root.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return
    if(t.dataset.key&&!e.detail)press(t.dataset.key)
    if(t.dataset.mode)start(t.dataset.mode)
    if('pause' in t.dataset)pause(!paused)
    if('sound' in t.dataset){loud=!loud;t.setAttribute('aria-pressed',loud)}
  })
  addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return
    if(e.key==='Enter'&&e.target.closest?.('button,a'))return
    const key=keyboard[e.key]??keyboard[e.key.toLowerCase()]
    if(key){e.preventDefault();if(!e.repeat)press(key)}else if(e.key.toLowerCase()==='p')pause(!paused)
  })
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause(true)})
  let last=performance.now()
  function loop(now){
    const dt=Math.min(65,now-last);last=now
    if(!paused)beep(advance(state,dt))
    draw(canvas,state)
    const points=mode==='ranked'?state.points.toLocaleString('en-US')+' points. ':'',text=paused?'Paused':points+(state.finish?state.message+'. Press A':prompt(state))
    if(say.textContent!==text)say.textContent=text
    requestAnimationFrame(loop)
  }
  start('solo');requestAnimationFrame(loop)
}
