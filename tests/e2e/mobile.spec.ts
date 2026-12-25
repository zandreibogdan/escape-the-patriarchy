import {test,expect} from '@playwright/test'
test.use({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
test('touch movement, concurrent dash, pause, rotation and fitting',async({page})=>{
 await page.goto('/')
 const game=page.locator('canvas')
 await expect(game).toHaveAttribute('data-state','playing')
 const stick=page.locator('.stick')
 await expect(stick).toBeVisible()
 const rect=(await stick.boundingBox())!
 const client=await page.context().newCDPSession(page)
 const finger={id:1,x:rect.x+rect.width*.82,y:rect.y+rect.height/2}
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger]})
 await expect.poll(async()=>Number(await game.getAttribute('data-x'))).toBeGreaterThan(41)
 const dash=page.getByRole('button',{name:'Dash'})
 const d=(await dash.boundingBox())!
 await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[finger,{id:2,x:d.x+10,y:d.y+10}]})
 await expect(dash).toBeDisabled()
 await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 await page.getByText('NO!',{exact:true}).tap()
 await expect(page.getByText('NO!',{exact:true})).toBeDisabled()
 await page.getByText('Pause',{exact:true}).tap()
 await expect(game).toHaveAttribute('data-state','paused')
 await page.getByText('Resume',{exact:true}).tap()
 await expect(game).toHaveAttribute('data-state','playing')
 for(const [width,height] of [[844,390],[390,844],[320,568],[667,375],[768,1024],[1024,768]]){
   await page.setViewportSize({width,height})
   await page.keyboard.press('r')
   await page.waitForTimeout(150)
   const board=(await game.boundingBox())!
   expect(Math.abs(board.x+board.width/2-width/2)).toBeLessThan(1)
   expect(board.width/board.height).toBeCloseTo(16/9,2)
   for(const control of [stick,dash,page.getByText('Pause',{exact:true})]){
     const b=(await control.boundingBox())!
     expect(b.y+b.height).toBeLessThanOrEqual(height)
     expect(b.x+b.width).toBeLessThanOrEqual(width)
     expect(b.x+b.width<=board.x+1||b.x>=board.x+board.width-1||b.y>=board.y+board.height-1).toBe(true)
   }
   await page.screenshot({path:'test-results/mobile-'+width+'.png'})
 }
})
