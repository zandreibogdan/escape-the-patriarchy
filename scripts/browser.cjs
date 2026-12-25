const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
const assert=require('node:assert/strict')
const route=[[40,104],[40,88],[56,88],[72,88],[72,72],[72,56],[56,56],[40,56],[40,40],[40,24],[56,24],[72,24],[88,24],[104,24],[120,24],[136,24],[152,24],[152,40],[152,56],[152,72],[152,88],[168,88],[184,88],[184,104],[184,120],[200,120],[200,136],[200,152],[200,168],[216,168],[216,184],[232,184],[248,184],[248,168],[264,168],[280,168],[280,152],[280,136],[280,120],[296,120],[312,120],[328,120],[344,120],[360,120],[376,120],[392,120],[408,120],[424,120],[440,120],[456,120],[456,136],[456,152],[456,168],[456,184],[440,184],[424,184],[424,168],[424,152],[424,136],[424,120],[408,120],[408,104],[408,88],[424,88],[440,88],[456,88],[456,72],[456,56],[456,40],[456,24]]
async function check(){
 const browser=await chromium.launch({channel:'chrome'})
 try{
   const page=await browser.newPage({viewport:{width:960,height:540}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   // Advance the actual keyboard controller in fixed frame increments for reproducible playthroughs.
   await page.addInitScript(()=>{
     let next,now=0
     window.requestAnimationFrame=fn=>{next=fn;return 1}
     window.advance=ms=>{
       while(ms>0){
         const step=Math.min(ms,100)
         now+=step;next(now);ms-=step
       }
     }
   })
   await page.goto(pathToFileURL(resolve('Play.html')).href)
   const frame=ms=>page.evaluate(n=>window.advance(n),ms)
   const state=()=>page.locator('canvas').evaluate(el=>({...el.dataset}))
   const key=k=>page.keyboard.press(k)
   const shot=name=>page.screenshot({path:name+'.png'})
   assert.deepEqual(errors,[])
   assert.equal((await state()).state,'playing')
   await shot('Kitchen')
   // A stationary target beyond a counter makes the airborne flight visible.
   await page.keyboard.down('ArrowUp');await frame(355);await page.keyboard.up('ArrowUp')
   await frame(1535);await shot('Hand-Windup')
   await frame(125);await shot('Hand-Release')
   await frame(1385);await shot('Projectile-Over-Counter')
   await frame(750);await shot('Socks-Windup')
   await frame(450);await shot('Socks-Flight')
   await key('r');await frame(9)
   await page.keyboard.down('ArrowLeft')
   await key('Space');await frame(500)
   await page.keyboard.up('ArrowLeft')
   assert.ok(Math.abs(+(await state()).x-21)<1)
   await key('r');await frame(3920);await key('q');await frame(185)
   await shot('Reflection')
   await frame(1400)
   assert.equal((await state()).hp,'3')
   await key('r');await frame(10500)
   assert.equal((await state()).state,'defeat')
   await shot('Defeat')
   await key('r');await frame(9)
   const initial={state:'playing',x:'40',y:'120',hp:'3',count:'0',enemyPhase:'seated',enemyX:'248',enemyY:'120',spills:'0',dialogue:'',attack:''}
   assert.deepEqual(await state(),initial)
   let rose=false,pursued=false,lead=false,burst=false
   for(const [x,y] of route){
     const pos=await state()
     const dx=x-pos.x,dy=y-pos.y
     const keyName=Math.abs(dx)>Math.abs(dy)?(dx>0?'d':'a'):(dy>0?'s':'w')
     await page.keyboard.down(keyName)
     await frame(Math.round(Math.max(Math.abs(dx),Math.abs(dy))/.75)*1000/120)
     await page.keyboard.up(keyName)
     const current=await state()
     if(current.attack==='AIMING AHEAD'&&!lead){lead=true;await shot('Lead-Attack')}
     if(current.attack.startsWith('DOUBLE THROW')&&!burst){burst=true;await shot('Burst-Attack')}
     if(x===40&&y===24){assert.ok(current.dialogue.length>0);await shot('Collectible-Dialogue')}
     if(x===424&&y===120&&current.count==='3'){
       await key('e');await frame(9);assert.equal((await state()).spills,'1');await shot('Spill-Trap')
     }
     if(current.enemyPhase==='rising'&&!rose){rose=true;await shot('Husband-Rising')}
     if(current.enemyPhase==='chasing'&&!pursued&&Math.hypot(+current.enemyX-248,+current.enemyY-120)>40){pursued=true;await shot('Husband-Pursuit')}
   }
   assert.ok(rose&&pursued)
   assert.ok(lead&&burst)
   assert.equal((await state()).state,'victory')
   assert.equal((await state()).count,'3')
   await shot('Victory')
   await page.mouse.click(480,270);await frame(17)
   assert.deepEqual(await state(),initial)
   assert.deepEqual(errors,[])
   console.log('Chrome passed: startup, dash into wall, NO, defeat, reset, keyboard escape, click reset')
 }finally{await browser.close()}
}
check().catch(err=>{console.error(err);process.exitCode=1})
