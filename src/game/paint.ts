import type {Sheet} from './atlas'
export const plum='#35132f',cream='#fff0c3',gold='#ffd45c'
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!/,.-+?"'
const letters=[
'7e0909097e','7f49494936','3e41414122','7f4141221c','7f49494941','7f09090901','3e41495172','7f0808087f','41417f4141','2040413f01','7f08142241','7f40404040','7f020c027f','7f0408107f','3e4141413e','7f09090906','3e4151215e','7f09192946','2649494932','01017f0101','3f4040403f','1f2040201f','7f2018207f','6314081463','0304780403','6151494543',
'3e4549513e','00427f4000','6251494946','2241494936','1814127f10','2745454539','3e49494930','0171090503','3649494936','064949493e','00005f0000','6010080403','0040300000','0000600000','0808080808','08083e0808','0201510906','0303000303'
].map(s=>s.match(/../g)!.map(h=>parseInt(h,16)))
export function paint(ctx:CanvasRenderingContext2D,sheet:Sheet){
 const box=(x:number,y:number,w:number,h:number,color:string)=>{
   ctx.fillStyle=color;ctx.fillRect(x,y,w,h)
 }
 function label(msg:string,x:number,y:number,size:number,color=cream){
   ctx.fillStyle=color
   let left=x-(msg.length*6-1)*size/2
   for(const letter of msg){
     const glyph=letters[alphabet.indexOf(letter)]
     if(glyph)glyph.forEach((column,k)=>{
       for(let bit=0;bit<7;bit++)if(column&(1<<bit))ctx.fillRect(left+k*size,y+bit*size,size*1.14,size)
     })
     left+=6*size
   }
 }
 function sprite(name:string,x:number,bottom:number,width:number,height?:number,flip=false){
   const img=sheet[name]
   const h=height??width*img.height/img.width
   ctx.save();ctx.translate(x,bottom);if(flip)ctx.scale(-1,1)
   ctx.drawImage(img,-width/2,-h,width,h);ctx.restore()
 }
 function shadow(x:number,y:number,w:number){
   box(x-w/2,y,w,1.4,'#954d4c95');box(x-w/2+2,y-.8,w-4,.8,'#954d4c95')
 }
 function sparkle(x:number,y:number,r:number,color=gold){
   for(let i=-3;i<=3;i++){
     const w=[3,1,.4,.25][Math.abs(i)]*r/3
     box(x-w,y+i*r/3,2*w,r/3,color)
   }
   box(x-.45,y-.25,.9,.9,'#fffef2')
 }
 function frame(x:number,y:number,w:number,h:number){
   box(x,y,w,h,plum)
   ctx.strokeStyle=cream;ctx.lineWidth=.6;ctx.beginPath()
   ctx.roundRect(x+1.6,y+1.6,w-3.2,h-3.2,3);ctx.stroke()
 }
 return {box,label,sprite,shadow,sparkle,frame}
}
