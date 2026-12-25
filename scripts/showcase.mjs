import {preview} from 'vite'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const server=await preview({preview:{host:'127.0.0.1',port:5193,strictPort:true}})
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1440,height:810}})
 const start=new Date('2026-01-01T10:00:00Z')
 await page.clock.install({time:start})
 await page.goto('http://127.0.0.1:5193')
 await page.waitForSelector('canvas[data-state=playing]')
 await page.clock.pauseAt(new Date(+start+10000))
 await page.keyboard.press('r')
 const frames=[]
 for(let i=0;i<150;i++){
   if(i===8||i===123)await page.keyboard.down('d')
   if(i===34||i===144)await page.keyboard.up('d')
   if(i===70)await page.keyboard.press('q')
   if(i===91)await page.keyboard.down('a')
   if(i===97)await page.keyboard.press('Space')
   if(i===117)await page.keyboard.up('a')
   await page.clock.runFor(40)
   if(i===30)await page.screenshot({path:'Kitchen-Animation.png'})
   frames.push(await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/jpeg',.91)))
 }
 const recorderPage=await browser.newPage()
 const video=await recorderPage.evaluate(async frames=>{
   const canvas=document.createElement('canvas')
   canvas.width=1440;canvas.height=810
   document.body.appendChild(canvas)
   const ctx=canvas.getContext('2d')
   const images=await Promise.all(frames.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}))
   const stream=canvas.captureStream(30)
   const recorder=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:4500000})
   const chunks=[]
   recorder.ondataavailable=e=>chunks.push(e.data)
   const done=new Promise(resolve=>recorder.onstop=resolve)
   recorder.start()
   for(const img of images){
     ctx.drawImage(img,0,0)
     await new Promise(resolve=>setTimeout(resolve,40))
   }
   recorder.stop()
   await done
   const blob=new Blob(chunks,{type:'video/webm'})
   return await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(blob)})
 },frames)
 writeFileSync('Kitchen-Animation.webm',Buffer.from(video.split(',')[1],'base64'))
}finally{await browser.close();server.httpServer.close()}
