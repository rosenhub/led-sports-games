/*! LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Racing in a terminal: no browser, just the rules, a clock and some keys.
// Arrows steer, A shifts up, B brakes, Q quits.
import {racing,racingInput,racingAdvance,racingPrompt,place,ROWS} from '../games/racing/rules.js'
import {credit,clockText} from '../core/kit.js'
const state=racing('solo'),{stdin,stdout}=process
if(!stdin.isTTY){console.log('Run this in a terminal.');process.exit(1)}
stdin.setRawMode(true);stdin.setEncoding('utf8');stdin.resume()
const quit=()=>{stdout.write('\x1b[?25h\n');process.exit()}
stdin.on('data',k=>{
  if(k==='q'||k==='\u0003')quit()
  const key={a:'a',b:'b','\x1b[D':'left','\x1b[C':'right'}[k];if(key)racingInput(state,key)
})
stdout.write('\x1b[2J\x1b[?25l')
setInterval(()=>{
  racingAdvance(state,33)
  let out='\x1b[H  RACING by '+credit+'\x1b[K\n\n'
  for(let r=ROWS-1;r>=0;r--){
    out+='  |'
    for(let l=0;l<3;l++){
      const me=r===place(state)&&l===state.lane,car=state.cars.some(c=>c.lane===l&&place(state)+Math.round(c.at-state.dist)===r)
      out+=me?'\x1b[97m === \x1b[0m':car?'\x1b[91m ### \x1b[0m':'\x1b[2m  .  \x1b[0m'
    }
    out+='|\x1b[K\n'
  }
  stdout.write(out+'\n  Gear '+state.gear+'   Time '+clockText(state.time)+'   '+racingPrompt(state)+'\x1b[K\n')
},33)
