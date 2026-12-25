import {test,expect} from '@playwright/test'
test('kitchen, movement, defeat and replay',async({page})=>{
 await page.goto('/')
 const game=page.locator('canvas')
 await expect(game).toHaveAttribute('data-state','playing')
 await game.screenshot({path:'test-results/kitchen.png'})
 await page.keyboard.down('ArrowLeft')
 await expect(game).toHaveAttribute('data-x',/^2[12](\..*)?$/)
 await page.keyboard.up('ArrowLeft')
 await page.keyboard.press('r')
 await expect(game).toHaveAttribute('data-state','defeat',{timeout:16000})
 await page.keyboard.press('r')
 await expect(game).toHaveAttribute('data-state','playing')
 await expect(game).toHaveAttribute('data-hp','3')
 await expect(game).toHaveAttribute('data-x','40')
 await expect(game).toHaveAttribute('data-count','0')
})
test('collect three items and escape through the open door',async({page})=>{
  const start = new Date('2026-01-01T12:00:00Z')
  await page.clock.install({time:start})
  await page.goto('/')
  const canvas = page.locator('canvas')
  await expect(canvas).toHaveAttribute('data-state','playing')
  await page.clock.pauseAt(new Date(start.getTime()+10000))
  await page.keyboard.press('r')
  await page.clock.runFor(64)
  // Follow corridor turns with keyboard input only. Read back the position to account for frame rounding.
  const turns = [[40,88],[72,88],[72,56],[40,56],[40,24],[152,24],[152,88],[184,88],[184,120],[200,120],[200,168],[216,168],[216,184],[248,184],[248,168],[280,168],[280,120],[456,120],[456,184],[424,184],[424,120],[408,120],[408,88],[456,88],[456,24]]
  let rose=false,moved=false,lead=false,burst=false
  for (const [x,y] of turns) {
    const [px,py]=await canvas.evaluate(el=>[Number(el.getAttribute('data-x')),Number(el.getAttribute('data-y'))])
    const dx=x-px,dy=y-py
    const key=Math.abs(dx)>Math.abs(dy)?(dx>0?'d':'a'):(dy>0?'s':'w')
    await page.keyboard.down(key)
    await page.clock.runFor(16*Math.round(Math.max(Math.abs(dx),Math.abs(dy))/1.44))
    await page.keyboard.up(key)
    const phase=await canvas.getAttribute('data-enemy-phase')
    const attack=await canvas.getAttribute('data-attack')
    if(attack==='AIMING AHEAD'&&!lead){lead=true;await page.screenshot({path:'test-results/lead-attack.png'})}
    if(attack?.startsWith('DOUBLE THROW')&&!burst){burst=true;await page.screenshot({path:'test-results/burst-attack.png'})}
    if(x===40&&y===24)await expect(canvas).toHaveAttribute('data-dialogue',/WHAT DO YOU NEED/)
    if(x===424&&y===120){
      await page.keyboard.press('e');await page.clock.runFor(16)
      await expect(canvas).toHaveAttribute('data-spills','1')
      await page.screenshot({path:'test-results/spill-trap.png'})
    }
    if(phase==='rising'&&!rose){rose=true;await page.screenshot({path:'test-results/husband-rising.png'})}
    if(phase==='chasing'&&!moved&&Math.hypot(Number(await canvas.getAttribute('data-enemy-x'))-248,Number(await canvas.getAttribute('data-enemy-y'))-120)>40){moved=true;await page.screenshot({path:'test-results/husband-pursuit.png'})}
  }
  expect(rose).toBe(true)
  expect(moved).toBe(true)
  await expect(canvas).toHaveAttribute('data-count','3')
  await expect(canvas).toHaveAttribute('data-state','victory')
  await page.screenshot({path:'test-results/victory.png'})
  await page.mouse.click(640,360)
  await page.clock.runFor(64)
  await expect(canvas).toHaveAttribute('data-count','0')
  await expect(canvas).toHaveAttribute('data-state','playing')
  await expect(canvas).toHaveAttribute('data-enemy-phase','seated')
  await expect(canvas).toHaveAttribute('data-enemy-x','248')
  await expect(canvas).toHaveAttribute('data-spills','0')
  await expect(canvas).toHaveAttribute('data-dialogue','')
  await expect(canvas).toHaveAttribute('data-attack','')
})
test('keyboard audio activates and the mute shortcut suppresses effects',async({page})=>{
 await page.addInitScript(()=>{
   const original=AudioContext.prototype.createOscillator
   let count=0
   Object.defineProperty(window,'testSoundCount',{get:()=>count})
   AudioContext.prototype.createOscillator=function(){count++;return original.call(this)}
 })
 await page.goto('/')
 const game=page.locator('canvas')
 await expect(game).toHaveAttribute('data-state','playing')
 await game.click()
 await page.waitForTimeout(150)
 await page.keyboard.press('Space')
 const count=()=>page.evaluate(()=>Reflect.get(window,'testSoundCount') as number)
 await expect.poll(count).toBeGreaterThan(0)
 await page.keyboard.press('m')
 const previous=await count()
 await page.keyboard.press('q')
 await page.waitForTimeout(250)
 expect(await count()).toBe(previous)
})
test('sound settings pause play, adjust independent levels and persist',async({page})=>{
 await page.goto('/')
 const canvas=page.locator('canvas')
 await expect(canvas).toHaveAttribute('data-state','playing')
 await page.keyboard.press('v')
 const settings=page.getByRole('dialog',{name:'Sound settings'})
 await expect(settings).toBeVisible()
 await expect(canvas).toHaveAttribute('data-state','paused')
 await settings.getByRole('slider',{name:'Music volume'}).fill('20')
 await settings.getByRole('slider',{name:'Effects volume'}).fill('0')
 await settings.getByRole('slider',{name:'Voices volume'}).fill('60')
 await page.screenshot({path:'test-results/audio-settings.png'})
 await settings.getByRole('button',{name:'RESUME'}).click()
 await expect(canvas).toHaveAttribute('data-state','playing')
 await page.reload()
 await expect(canvas).toHaveAttribute('data-state','playing')
 await page.keyboard.press('v')
 await expect(settings.getByRole('slider',{name:'Music volume'})).toHaveValue('20')
 await expect(settings.getByRole('slider',{name:'Effects volume'})).toHaveValue('0')
 await expect(settings.getByRole('slider',{name:'Voices volume'})).toHaveValue('60')
 await page.keyboard.press('Escape')
 await expect(settings).not.toBeVisible()
 await expect(canvas).toHaveAttribute('data-state','playing')
})
test('installed recordings decode and play from gameplay cues',async({page})=>{
 await page.addInitScript(()=>{
   const tracks:HTMLAudioElement[]=[]
   Object.defineProperty(window,'testAudioTracks',{value:tracks})
   const Original=window.Audio
   window.Audio=new Proxy(Original,{construct(target,args){
     const audio=Reflect.construct(target,args) as HTMLAudioElement
     tracks.push(audio);return audio
   }})
 })
 await page.goto('/')
 const canvas=page.locator('canvas')
 await expect(canvas).toHaveAttribute('data-state','playing')
 const status=()=>page.evaluate(()=>{
   const tracks=Reflect.get(window,'testAudioTracks') as HTMLAudioElement[]
   return Object.fromEntries(tracks.map(track=>[
     track.src.split('/').pop()!.split(/[-.]/)[0],
     {duration:track.duration,time:track.currentTime,paused:track.paused,loop:track.loop,volume:track.volume,error:track.error?.code??null}
   ]))
 })
 await expect.poll(async()=>Object.keys(await status()).sort()).toEqual(['hero','husband','music'])
 await expect.poll(async()=>(await status()).music.duration).toBe(32)
 await expect.poll(async()=>(await status()).hero.duration).toBe(2)
 await expect.poll(async()=>(await status()).husband.duration).toBe(4)
 expect((await status()).music.paused).toBe(true)
 await canvas.click()
 await expect.poll(async()=>(await status()).music.time).toBeGreaterThan(0)
 expect((await status()).music.loop).toBe(true)
 await expect.poll(async()=>(await status()).husband.time,{timeout:7000}).toBeGreaterThan(0)
 await page.keyboard.press('q')
 await expect.poll(async()=>(await status()).hero.time).toBeGreaterThan(0)
 expect((await status()).husband.paused).toBe(true)
 await page.keyboard.press('v')
 await expect.poll(async()=>(await status()).music.paused).toBe(true)
 const dialog=page.getByRole('dialog',{name:'Sound settings'})
 await expect(dialog.getByText('Audio asset not installed')).toHaveCount(0)
 await dialog.getByRole('slider',{name:'Music volume'}).fill('20')
 expect((await status()).music.volume).toBe(.2)
 await dialog.getByRole('button',{name:'RESUME'}).click()
 await expect.poll(async()=>(await status()).music.paused).toBe(false)
 await page.keyboard.press('m')
 await expect.poll(async()=>(await status()).music.paused).toBe(true)
 expect((await status()).hero.volume).toBe(0)
 expect(Object.values(await status()).every(track=>track.error===null)).toBe(true)
})
