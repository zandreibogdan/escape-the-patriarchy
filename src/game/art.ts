import {chair,door,items,Run} from './run'
import {rules} from './config'
import {prepareSheet,propsList} from './atlas'
import {paint,plum,gold,cream} from './paint'
import {backdrop} from './kitchen'
const names:Record<string,string>={book:'PASSBOOK',keys:'CAR KEYS',diploma:'DIPLOMA'}
export function renderer(c:CanvasRenderingContext2D,image:HTMLImageElement,props:HTMLImageElement){
 const sheet={...prepareSheet(image),...prepareSheet(props,propsList)}
 const bg=backdrop(sheet)
 const {box,label,sprite,shadow,sparkle,frame}=paint(c,sheet)
 c.scale(3,3)
 c.imageSmoothingEnabled=true
 function hud(g:Run){
   const t=g.time,p=g.player
   frame(0,0,480,28)
   for(const x of [83,171,332,410])box(x,5,.65,18,cream)
   c.drawImage(sheet.idle,0,0,sheet.idle.width,sheet.idle.height*.45,6,2,23,23)
   for(let i=0;i<rules.hearts;i++){
     const x=34+i*16
     c.globalAlpha=i<p.hp?1:.24
     sprite('heart',x+6,21,14,13)
   }
   items.forEach((i,n)=>{
     c.globalAlpha=g.found.has(i.id)?1:.44
     sprite(i.id,96+17*n,20,13)
   })
   c.globalAlpha=1
   label(g.found.size+'/'+items.length,155,9,1.5,gold)
   sparkle(180,14,4);sparkle(323,14,4)
   label('GOOD MORNING, DARLING',252,5,.99)
   label(g.open?'EXIT OPEN':g.flash>t?'+ '+names[g.pickup]:'FIND ALL THREE',252,16,.91,gold)
   function meter(x:number,key:string,title:string,end:number,total:number,color:string){
     const keyWidth=key.length*5+6
     box(x+4,5,keyWidth,9,cream);box(x+4,13,keyWidth,1,'#e1a97e')
     label(key,x+4+keyWidth/2,6.5,.83,plum)
     label(title,x+keyWidth+20,6,.94)
     const fill=1-Math.max(0,end-t)/total
     for(let i=0;i<6;i++){
       box(x+i*10,17,9,4.7,'#8e6661')
       box(x+i*10+.5,17.5,8,3.7,'#502541')
       box(x+i*10+.5,17.5,8*Math.min(1,Math.max(0,fill*6-i)),3.7,color)
     }
   }
   meter(342,'SPACE','DASH',p.dash.ready,rules.dashCooldown,'#68f3bc')
   meter(418,'Q','NO!',p.wave.ready,rules.waveCooldown,gold)
   frame(0,252,480,18)
   for(const x of [72,211,301,407])sparkle(x,261,3)
   label('WASD / ARROWS  MOVE',142,258,.96)
   label('ESC  PAUSE',256,258,.96)
   label('R  RESTART',354,258,.96)
 }
 return function draw(g:Run,paused:boolean){
   const t=g.time,p=g.player,a=p.pos
   c.drawImage(bg,0,28,480,224)
   c.save();c.translate(0,28);c.scale(1,224/208)
   c.beginPath();c.rect(0,0,480,208);c.clip()
   if(g.open){
     box(door.x-11,1,22,32,plum);box(door.x-9,3,18,28,'#5bdbb3')
     box(door.x-8,10,16,21,'#fff6bb')
     label('EXIT',door.x,4,.65,plum);sparkle(door.x,20,4,'#f3a32f')
   }else sprite('exit',door.x,33,21,32)
   for(const [k,i] of items.entries()){
     if(g.found.has(i.id))continue
     const y=i.y-2+Math.sin(t*3+k)*1.25
     shadow(i.x,i.y+7,15)
     c.save();c.shadowColor='#ffbe00';c.shadowBlur=22
     sprite(i.id,i.x,y+7,20);sprite(i.id,i.x,y+7,20)
     c.restore()
     for(let n=0;n<4;n++){
       const angle=n*1.62+k+.25*Math.sin(t*2)
       sparkle(i.x+12*Math.cos(angle),y-2+10*Math.sin(angle),2.7+.9*Math.sin(5*t+n),'#fff948')
     }
   }
   const x=chair.x,y=chair.y
   shadow(x,y+9,37)
   sprite('husband',x,y+9,39,39)
   if(t<g.stunned){
     for(let i=0;i<3;i++)sparkle(x+12*Math.cos(t*4+i*2),y-33+3*Math.sin(t*4+i*2),3)
   }else if(g.next-t<rules.warning){
     const top=y-47+Math.sin(22*t)
     sprite('alert',x,top+15,8,16)
     for(const side of [-1,1])for(let n=0;n<5;n++)box(x+side*(6+n),top+11-n,1.4,1.4,plum)
   }
   shadow(a.x,a.y+5,18)
   if(t<p.immune)c.globalAlpha=Math.floor(t*9)%2?.45:.85
   if(p.moving){
     for(let i=1;i<=3;i++){
       const d=10+((t*42+i*6)%18)
       const xx=a.x-p.face.x*d,yy=a.y+3-p.face.y*d
       c.globalAlpha=1-d/30
       box(xx,yy,4,2,cream);box(xx+1,yy-1,2,4,cream)
     }
     c.globalAlpha=1
   }
   if(t<p.dash.until){
     for(let i=3;i>0;i--){
       c.globalAlpha=.5-i*.1
       sprite('stride',a.x-p.face.x*i*6,a.y+5-p.face.y*i*6,33,34,p.face.x<0)
     }
   }
   c.globalAlpha=t<p.immune&&Math.floor(t*9)%2?.45:1
   if(!p.moving)sprite('idle',a.x,a.y+5,18,36,p.face.x<0)
   else if(Math.floor(t*11)%2)sprite('step',a.x,a.y+5,21,35,p.face.x<0)
   else sprite('stride',a.x,a.y+4,33,34,p.face.x<0)
   c.globalAlpha=1
   for(const s of g.shots)if(s.active){
     shadow(s.x,s.y+5,12)
     c.save();c.translate(s.x,s.y);c.rotate(Math.atan2(s.vy,s.vx))
     for(let i=-1;i<=1;i++)box(-15+Math.abs(i)*2,i*2,6,1,s.back?'#027f76':'#dc2038')
     c.rotate(Math.sin(t*13)*.25)
     if(s.back){c.shadowColor='#09ffc4';c.shadowBlur=15}
     sprite('plate',0,4,16,11);c.restore()
   }
   if(t<p.wave.until){
     const radius=rules.radius*(1-(p.wave.until-t)/rules.waveTime)
     for(const [width,color] of [[2.3,plum],[1.3,gold]] as const){
       c.beginPath();c.arc(p.origin.x,p.origin.y,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
     }
     const top=Math.max(2,a.y-47)
     label('NO!',a.x+1,top+1,2.4,plum);label('NO!',a.x,top,2.4,'#fc2336')
   }
   c.restore();hud(g)
   if(paused||g.state!=='playing'){
     box(0,28,480,224,'#32193294');frame(105,96,270,78)
     sparkle(120,135,5);sparkle(360,135,5)
     label(paused?'PAUSED':g.state==='victory'?'YOU ESCAPED!':'OUT OF HEARTS',240,113,2.55,gold)
     label(paused?'ESC TO RESUME':'R OR CLICK TO RETRY',240,148,1.25)
   }
 }
}
