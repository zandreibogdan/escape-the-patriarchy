// Node 24 fallback for offline development. Keep the rules and art identical to the Vite version.
import { readFileSync, writeFileSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import { runInNewContext } from 'node:vm'
import { strictEqual } from 'node:assert'
import { test } from 'node:test'
const read = f => readFileSync(f,'utf8')
const compile = file => stripTypeScriptTypes(read(file))
 .replace(/^import .*$/gm,'').replace(/^export /gm,'')
const core = 'const rawMap='+read('src/game/kitchen.json')+';\n'+
 compile('src/game/config.ts')+'\n'+compile('src/game/run.ts')
if (process.argv.includes('--test')) {
 runInNewContext(core+'\n'+compile('tests/unit/game.test.ts'),{
   test,expect:actual=>({toBe:expected=>strictEqual(actual,expected)})
 })
} else {
 const source=readFileSync('src/assets/kitchen.png').toString('base64')
 const script=[core,compile('src/game/atlas.ts'),compile('src/game/paint.ts'),compile('src/game/kitchen.ts'),compile('src/game/art.ts'),compile('src/game/controller.ts'),
 `const gameCanvas=document.querySelector('canvas')
const sourceImage=new Image()
sourceImage.src="data:image/png;base64,${source}"
const propImage=new Image()
propImage.src="data:image/png;base64,${readFileSync('src/assets/props.png').toString('base64')}"
await Promise.all([sourceImage.decode(),propImage.decode()])
const play=controller(gameCanvas,sourceImage,propImage)
let previous=performance.now()
function frame(now){
 play.frame(Math.max(0,now-previous))
 previous=now
 requestAnimationFrame(frame)
}
frame(previous)`].join('\n')
 const head=read('index.html').split('<main')[0]
 writeFileSync('Play.html', head+`<style>canvas{display:block;width:min(100%,177.7778dvh);height:auto;margin:auto}body{display:grid;place-items:center;min-height:100dvh}</style><body><canvas width="1440" height="810" aria-label="Good Morning, Darling"></canvas><script>(async()=>{\n${script}\n})()</script></body></html>`)
}
