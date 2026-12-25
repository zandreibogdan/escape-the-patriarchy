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
  for (const [x,y] of turns) {
    const [px,py]=await canvas.evaluate(el=>[Number(el.getAttribute('data-x')),Number(el.getAttribute('data-y'))])
    const dx=x-px,dy=y-py
    const key=Math.abs(dx)>Math.abs(dy)?(dx>0?'d':'a'):(dy>0?'s':'w')
    await page.keyboard.down(key)
    await page.clock.runFor(16*Math.round(Math.max(Math.abs(dx),Math.abs(dy))/1.44))
    await page.keyboard.up(key)
  }
  await expect(canvas).toHaveAttribute('data-count','3')
  await expect(canvas).toHaveAttribute('data-state','victory')
  await page.screenshot({path:'test-results/victory.png'})
  await page.mouse.click(640,360)
  await page.clock.runFor(64)
  await expect(canvas).toHaveAttribute('data-count','0')
  await expect(canvas).toHaveAttribute('data-state','playing')
})
