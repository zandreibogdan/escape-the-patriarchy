// Node 24 fallback for offline development. Keep the rules and art identical to the Vite version.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { runInNewContext } from 'node:vm'
import { strictEqual } from 'node:assert'
import { test } from 'node:test'
const read = f => readFileSync(f,'utf8')
const compile = file => stripTypeScriptTypes(read(file))
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')
const core = 'const tallMap='+read('src/game/portrait.json')+';\n'+ 'const rawMap='+read('src/game/kitchen.json')+';\n'+
 compile('src/game/config.ts')+'\n'+compile('src/game/dialogue.ts')+'\n'+compile('src/game/attacks.ts')+'\n'+compile('src/game/pursuit.ts')+'\n'+compile('src/game/run.ts')+'\n'+compile('src/game/animation.ts')
if (process.argv.includes('--test')) {
 runInNewContext(core+'\n'+compile('tests/unit/game.test.ts'),{
   test,expect:actual=>({toBe:expected=>strictEqual(actual,expected)})
 })
} else {
 const images=['kitchen','props','hero','husband','pursuit'].map(key=>'data:image/png;base64,'+readFileSync('src/assets/'+key+'.png').toString('base64'))
 const assets=Object.fromEntries(['music','hero','husband'].filter(key=>existsSync('src/assets/audio/'+key+'.wav')).map(key=>[key,'data:audio/wav;base64,'+readFileSync('src/assets/audio/'+key+'.wav').toString('base64')]))
 const script=[core,compile('src/game/atlas.ts'),compile('src/game/paint.ts'),compile('src/game/kitchen.ts'),compile('src/game/art.ts'),compile('src/game/audio.ts'),compile('src/game/audioSettings.ts'),compile('src/game/touch.ts'),compile('src/game/roomControls.ts'),compile('src/game/controller.ts'),
 `const gameCanvas=document.querySelector('canvas')
const images=await Promise.all(${JSON.stringify(images)}.map(async src=>{
 const img=new Image()
 img.src=src
 await img.decode()
 return img
}))
const play=controller(gameCanvas,images,blocked,gameCanvas,${JSON.stringify(assets)})
let previous=performance.now()
function frame(now){
 play.frame(Math.max(0,now-previous))
 previous=now
 requestAnimationFrame(frame)
}
frame(previous)`].join('\n')
 if(process.argv.includes('--portrait')){
   const html=read('Portrait.html').replace('<link rel="stylesheet" href="/src/game/portrait.css">','<style>'+read('src/game/portrait.css')+'</style>').replace('<main id="game"></main>','<main id="game"><canvas width="720" height="1008"></canvas></main>').replace('<script type="module" src="/src/main.ts"></script>',()=>'<script>(async()=>{\n'+script+'\n})()</script>')
   writeFileSync('Portrait-Play.html',html)
 }else{
 const head=read('index.html').split('<link')[0]
 writeFileSync('Play.html',head+`<style>${read('src/game/mobile.css')}</style><body><main id="game"><canvas width="1440" height="810" aria-label="Good Morning, Darling"></canvas></main><script>(async()=>{\n${script}\n})()</script></body></html>`)
}
}
