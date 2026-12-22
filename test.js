/*! LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Plays every game with random buttons, draws every frame, and checks that all
// of them end. Run it with: node test.js
import assert from 'node:assert/strict'
import {readdirSync,readFileSync} from 'node:fs'
const names=readdirSync(new URL('./games',import.meta.url)).filter(n=>!n.startsWith('.')),keys=['a','a','b','up','down','left','right']
const check=(...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),'drew at a bad place')}
let signed=0
const g=new Proxy({measureText:()=>({width:10}),fillText:(t,...a)=>{check(...a);if(/JOSHUA ROSENFELD/.test(t))signed++},createLinearGradient:()=>({addColorStop(){}})},{get:(o,k)=>o[k]??check})
for(const name of names){
  const rules=await import(`./games/${name}/rules.js`),{draw}=await import(`./games/${name}/screen.js`)
  const make=rules[name],input=rules[name+'Input'],advance=rules[name+'Advance'],prompt=rules[name+'Prompt']
  for(const mode of ['solo','versus','ranked'])for(let game=0;game<6;game++){
    const s=make(mode,game);input(s,'a')
    for(let i=0;!s.finish;i++){
      assert.ok(i<2e5,name+' '+mode+' never ended')
      advance(s,16);if(Math.random()<.1)input(s,keys[Math.floor(Math.random()*keys.length)])
      if(i%20===0){draw({getContext:()=>g},s);assert.equal(typeof prompt(s),'string')}
    }
  }
  for(const f of ['rules.js','screen.js','game.js','index.html'])assert.match(readFileSync(new URL(`./games/${name}/${f}`,import.meta.url),'utf8'),/Joshua Rosenfeld/)
  console.log(name+' ok')
}
assert.ok(signed>1000);console.log('All '+names.length+' games end, draw and keep their credit.')
