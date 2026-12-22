/*! Shared rules helpers
 *  LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
export const credit='Joshua Rosenfeld'
// What the rebuilt games share. All chance comes from `rand` and all time from
// `dt`, so any run can be replayed press by press.
export const clamp=(n,a,b)=>Math.max(a,Math.min(b,n))
export const chance=s=>(s.rand??Math.random)()
export const roll=(s,n)=>Math.floor(chance(s)*n)
export const bell=s=>(chance(s)+chance(s)+chance(s)-1.5)*1.6
export const frame=(id,mode,level,extra)=>({id,mode,level,ball:0,us:0,them:0,points:0,begun:false,finish:false,win:false,message:'',good:null,next:null,score:0,miss:0,round:0,streak:0,phase:'ready',t:0,cool:0,...extra})
// `next` says what follows once the result has been on the glass for a moment.
export function rest(s,message,good,next){s.phase='result';s.t=0;s.message=message;s.good=good;s.next=next;s.round++}
export function finish(s,win,message){s.finish=true;s.win=win;s.message=message;s.score=s.us;return win?'touchdown':'defeat'}
export const verdict=s=>finish(s,s.us>s.them,s.us===s.them?'Draw':s.us>s.them?'You win!':'CPU wins')
// A after the end starts the next one. Winning moves you up, losing to the CPU eases off.
export function again(s,id,make){
  if(id!=='a'||s.mode==='ranked')return
  const {rand}=s,level=Math.max(0,s.level+(s.win?1:s.mode==='versus'&&s.us<s.them?-1:0))
  Object.assign(s,make(s.mode,level));if(rand)s.rand=rand
  return 'restart'
}
// How hard it is right now: your level, or how far a ranked run has come.
export const heat=s=>s.mode==='ranked'?s.stage??0:s.mode==='versus'?Math.min(8,s.level)+1:s.level
export const clockText=ms=>{const t=Math.ceil(Math.max(0,ms)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
