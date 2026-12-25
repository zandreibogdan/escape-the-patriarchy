import {level,portrait} from './config'
import type {Sheet} from './atlas'
import {paint,plum,cream} from './paint'
export type SceneryLayer={depth:number,top:number,canvas:HTMLCanvasElement}
export function backdrop(sheet:Sheet){
 const canvas=document.createElement('canvas')
 const {width,height}=level.map
 canvas.width=width*48;canvas.height=height*48
 const ctx=canvas.getContext('2d')!
 ctx.scale(3,3)
 const {box}=paint(ctx,sheet)
 const cells=level.map.layers[0].data
 for(let j=0;j<height*16/11;j++)for(let i=0;i<width*16/12;i++){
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
 // A cached strip per depth keeps the solid props fully opaque.
 const strips=new Map<number,SceneryLayer>()
 function layer(depth:number){
   let strip=strips.get(depth)
   if(!strip){
     const surface=document.createElement('canvas')
     surface.width=canvas.width;surface.height=216
     strip={depth,top:depth-64,canvas:surface}
     strips.set(depth,strip)
   }
   const context=strip.canvas.getContext('2d')!
   context.setTransform(3,0,0,3,0,-strip.top*3)
   return paint(context,sheet)
 }
 // Draw countertop blocks directly from the collision tiles.
 for(let j=0;j<height;j++){
   let i=0
   while(i<width){
     if(!cells[j*width+i]){i++;continue}
     const begin=i
     while(i<width&&cells[j*width+i])i++
     const x=begin*16,y=j*16,w=(i-begin)*16
     const {box,sprite}=layer(y+16)
     box(x,y+3,w,16,'#9b53535c')
     if(w===16&&(cells[(j-1)*width+begin]||cells[(j+1)*width+begin])){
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
 // The cabinet base is the depth anchor, even when a prop sits far above it.
 const place=(name:string,x:number,bottom:number,width:number,height?:number,depth=bottom)=>{
   layer(depth).sprite(name,x,bottom,width,height)
 }
 if(portrait){
   for(const x of [44,120,196])place('window',x,20,45,24)
   place('stove',120,64,32,28)
   place('pot',120,40,16,undefined,64)
   place('flowers',90,48,13,undefined,64)
   place('jar',147,48,10,undefined,64)
   place('sink',48,128,32,24)
   place('vine',19,134,15,undefined,128)
   place('mixer',188,113,20,undefined,128)
   place('dishes',212,112,14,undefined,128)
   place('plant',56,160,14,undefined,176)
   place('cake',184,160,19,undefined,176)
   place('apples',84,224,17,undefined,240)
   place('bread',151,224,18,undefined,240)
   place('oven',104,240,16,18)
   place('fridge',24,288,23,39)
   place('sink',120,288,32,24)
   place('flowers',213,272,14,undefined,288)
 }else{
 for(const x of [62,240,405])place('window',x,20,47,24)
 place('fridge',120,94,20,36,97)
 for(const [i,j] of [[3,2],[10,4],[19,6],[7,8],[18,10]])place('sink',i*16+16,j*16+16,32,24)
 for(const [i,j] of [[7,2],[16,2],[25,2],[1,4],[12,6],[6,8],[25,8],[10,10],[16,12],[23,12]])place('oven',i*16+8,j*16+16,16,18)
 place('stove',288,48,30,31)
 place('stove',80,208,30,30)
 place('mixer',361,65,21,undefined,80)
 place('pans',310,21,28)
 place('vine',352,29,20)
 place('clock',431,41,12)
 const props:[string,number,number,number][]=[
   ['flowers',101,32,14],['jar',166,32,9],['bread',196,32,18],
   ['jar',315,32,9],['dishes',199,64,15],['plant',217,65,12],['dishes',389,64,13],
   ['jar',294,96,10],['plant',359,96,12],['toast',156,128,14],['jar',344,128,10],
   ['plant',393,128,10],['apples',63,160,17],['flowers',87,160,15],['salt',329,160,11],
   ['pot',108,192,17],['plant',167,192,11],['jar',319,192,10],['cake',363,192,18],['jar',434,192,9]
 ]
 for(const [name,x,y,width] of props)place(name,x,y,width,undefined,y+16)
 }
 return {floor:canvas,layers:[...strips.values()].sort((a,b)=>a.depth-b.depth)}
}


