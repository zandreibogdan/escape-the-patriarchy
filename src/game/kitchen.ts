import {level} from './config'
import type {Sheet} from './atlas'
import {paint,plum,cream} from './paint'
export function backdrop(sheet:Sheet){
 const canvas=document.createElement('canvas')
 canvas.width=1440;canvas.height=672
 const ctx=canvas.getContext('2d')!
 ctx.scale(3,672/208)
 const {box,sprite}=paint(ctx,sheet)
 const cells=level.map.layers[0].data
 for(let j=0;j<20;j++)for(let i=0;i<40;i++){
   const x=i*12,y=j*11
   box(x,y,12,11,(i+j)%2?'#ffdda9':'#f1ae82')
   box(x,y,12,.45,'#ad615750');box(x,y,.4,11,'#ad615747')
   box(x+.4,y+.45,11,.4,'#fff9d44f')
 }
 for(const [x,y] of [[85,35],[280,77],[163,153],[419,176],[451,55],[96,108]]){
   ctx.save();ctx.translate(x,y);ctx.transform(1,0,-.7,1,0,0)
   const glow=ctx.createLinearGradient(0,0,0,20)
   glow.addColorStop(0,'#ffffcb00');glow.addColorStop(.48,'#fffec2d0');glow.addColorStop(1,'#ffffcb00')
   ctx.fillStyle=glow;ctx.fillRect(0,0,5,20);ctx.fillRect(7,0,1.3,20);ctx.restore()
 }
 // Draw countertop blocks directly from the collision tiles.
 for(let j=0;j<13;j++){
   let i=0
   while(i<30){
     if(!cells[j*30+i]){i++;continue}
     const begin=i
     while(i<30&&cells[j*30+i])i++
     const x=begin*16,y=j*16,w=(i-begin)*16
     box(x,y+3,w,16,'#9b53535c')
     if(w===16&&(cells[(j-1)*30+begin]||cells[(j+1)*30+begin])){
       box(x,y-1,16,17,plum);box(x+1,y,14,15.4,'#1c8577')
       box(x+1,y,12.7,14,'#41bf9e');box(x+1,y,1,14,'#adf5be');box(x+1,y,13,.7,'#cef7be')
     }else{
       for(let k=0;k<w;k+=32){
         const width=Math.min(w-k,32)
         sprite(width===16?'single':'counter',x+k+width/2,y+16,width+.25,17.8)
       }
       box(x+.8,y-1.9,w-1.6,.9,plum);box(x+.8,y-1,w-1.6,4,'#ffdea6');box(x+1,y-1,w-2,1.5,cream)
     }
   }
 }
 for(const x of [62,240,405])sprite('window',x,20,47,24)
 sprite('fridge',11,51,24,44)
 for(const [i,j] of [[3,2],[10,4],[19,6],[7,8],[18,10]])sprite('sink',i*16+16,j*16+16,32,24)
 for(const [i,j] of [[7,2],[16,2],[25,2],[1,4],[12,6],[6,8],[25,8],[10,10],[16,12],[23,12]])sprite('oven',i*16+8,j*16+16,16,18)
 sprite('stove',288,48,30,31)
 sprite('stove',80,208,30,30)
 sprite('mixer',361,65,21)
 sprite('pans',310,21,28)
 sprite('vine',352,29,20)
 sprite('clock',431,41,12)
 const props:[string,number,number,number][]=[
   ['flowers',101,32,14],['jar',162,32,9],['jar',174,32,7],['bread',196,32,18],
   ['jar',315,32,9],['dishes',199,64,15],['plant',217,65,12],['dishes',389,64,13],
   ['jar',294,96,10],['plant',359,96,12],['toast',156,128,14],['jar',344,128,10],
   ['plant',393,128,10],['apples',63,160,17],['flowers',87,160,15],['salt',329,160,11],
   ['pot',108,192,17],['plant',167,192,11],['jar',319,192,10],['cake',363,192,18],['jar',434,192,9]
 ]
 for(const [name,x,y,width] of props)sprite(name,x,y,width)
 return canvas
}
