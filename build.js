/*! LED Sports Games by Joshua Rosenfeld. https://playmycrm.com
 *  Copyright (c) 2026 Joshua Rosenfeld. All rights reserved.
 *  Free for personal, noncommercial use only. Not for sale, not for use in paid
 *  or competing products. Keep this notice. Full terms: LICENSE.md
 */
// Packs each game into one HTML file in standalone/. Needs: npm install
import {buildSync} from 'esbuild'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
mkdirSync('standalone',{recursive:true})
const css=readFileSync('core/player.css','utf8'),notice=readFileSync('build.js','utf8').split('*/')[0]+'*/\n'
for(const name of readdirSync('games').filter(n=>!n.startsWith('.'))){
  const js=buildSync({entryPoints:[`games/${name}/game.js`],bundle:true,format:'iife',write:false,charset:'utf8',legalComments:'inline'}).outputFiles[0].text.replaceAll('</script','<\\/script')
  const page=readFileSync(`games/${name}/index.html`,'utf8')
    .replace('<link rel="stylesheet" href="../../core/player.css">',()=>'<style>\n'+css+'</style>')
    .replace('<script type="module" src="game.js"></script>',()=>'<script>\n'+notice+js+'</script>')
  writeFileSync(`standalone/${name}.html`,page);console.log('standalone/'+name+'.html')
}
