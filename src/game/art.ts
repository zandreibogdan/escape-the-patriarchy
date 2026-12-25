import {chair,door,items,Run,solid,handAnchor} from './run'
import {portrait,pantry,rules,projectileTypes,pursuitRules,handRules,spillRules} from './config'
import {heroinePose,husbandPose,plateVisual,pursuingPose} from './animation'
import {prepareSheet,propsList,heroineFrames,husbandFrames,pursuitFrames,householdProjectiles,emptyWindup} from './atlas'
import {paint,plum,gold,cream} from './paint'
import {backdrop} from './kitchen'
const names:Record<string,string>={book:'PASSBOOK',keys:'CAR KEYS',diploma:'DIPLOMA'}
export function renderer(c:CanvasRenderingContext2D,[image,props,hero,man,chase]:HTMLImageElement[]){
 const sheet={...prepareSheet(image),...prepareSheet(props,propsList),...prepareSheet(hero,heroineFrames),...prepareSheet(man,husbandFrames),...prepareSheet(chase,pursuitFrames),...householdProjectiles()}
 sheet.emptyWindup=emptyWindup(sheet.windup)
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches
 const bg=backdrop(sheet)
 const {box,label,sprite,shadow,sparkle,frame}=paint(c,sheet)
 c.scale(3,3)
 c.imageSmoothingEnabled=true
 function hud(g:Run,muted:boolean,touch:boolean){
   const t=g.time,p=g.player
   frame(0,0,480,28)
   for(const x of [83,171,332,410])box(x,5,.65,18,cream)
   c.drawImage(sheet.idle,0,0,sheet.idle.width,sheet.idle.height*.45,6,2,23,23)
   for(let i=0;i<rules.hearts;i++){
     const x=34+i*16
     const lost=i===p.hp&&p.immune-t>rules.immunity-.45
     c.globalAlpha=i<p.hp?1:lost&&!reduced?.5+.45*Math.cos(23*t):.24
     sprite('heart',x+6,21,14,13)
   }
   items.forEach((i,n)=>{
     c.globalAlpha=g.found.has(i.id)?1:.44
     sprite(i.id,96+17*n,20,13)
   })
   c.globalAlpha=1
   label(g.found.size+'/'+items.length,155,9,1.5,gold)
   sparkle(180,14,4);sparkle(323,14,4)
   const line=g.dialogue.active(t)
   label(line?'"'+line+'"':'GOOD MORNING, DARLING',252,5,line?.78:.99,line?'#fff1c1':cream)
   const cue=g.attackCue
   const status=g.pursuit.phase==='rising'?'HE IS GETTING UP!':cue&&cue!=='RECOVERING'?cue:g.flash>t?'+ '+names[g.pickup]:cue||(g.pursuit.phase==='chasing'?'EXIT OPEN - RUN!':g.pressure.label)
   label(status,252,16,status.length>24?.83:.91,g.found.size>1?'#ff8b67':gold)
   function meter(x:number,key:string,title:string,end:number,total:number,color:string){
     if(touch)label(title,x+30,6,1.1)
     else {
     const keyWidth=key.length*5+6
     box(x+4,5,keyWidth,9,cream);box(x+4,13,keyWidth,1,'#e1a97e')
     label(key,x+4+keyWidth/2,6.5,.83,plum)
     label(title,x+keyWidth+20,6,.94)
     }
     const fill=1-Math.max(0,end-t)/total
     for(let i=0;i<6;i++){
       box(x+i*10,17,9,4.7,'#8e6661')
       box(x+i*10+.5,17.5,8,3.7,'#502541')
       box(x+i*10+.5,17.5,8*Math.min(1,Math.max(0,fill*6-i)),3.7,color)
     }
   }
   meter(342,'SPACE','DASH',p.dash.ready,rules.dashCooldown,'#68f3bc')
   meter(418,'Q','NO!',p.wave.ready,rules.waveCooldown,gold)
   frame(0,242,480,28)
   if(touch){
     label(g.nearbySpill?'TIP TO SLOW HIM':g.open?'REACH THE EXIT':'COLLECT ALL THREE',240,252,1.15,gold)
     return
   }
   c.save();c.translate(0,-5)
   for(const x of [15,145,250,326,407])sparkle(x,261,3)
   label('WASD / ARROWS MOVE',80,258,.86)
   label('E SPILL',197,258,.86,g.nearbySpill?gold:cream)
   label('ESC PAUSE',288,258,.86)
   label('R RESTART',366,258,.86)
   label(muted?'M MUTED V MIX':'M MUTE V MIX',444,258,.68,muted?gold:cream)
   c.restore()
 }
 return function draw(g:Run,paused:boolean,ending:number,muted=false,touch=false){
   const t=g.time,p=g.player,a=p.pos
   const w=portrait?240:480,h=portrait?336:208
   if(portrait)c.drawImage(bg.floor,0,0,w,h)
   else{
   box(0,0,480,270,plum);c.drawImage(bg.floor,0,31,480,208)
   }
   c.save();if(!portrait)c.translate(0,31)
   c.beginPath();c.rect(0,0,w,h);c.clip()
   const queue:{depth:number,draw:()=>void}[]=bg.layers.map(layer=>({
     depth:layer.depth,draw:()=>c.drawImage(layer.canvas,0,layer.top,w,72)
   }))
   const at=(depth:number,draw:()=>void)=>queue.push({depth,draw})
   if(g.open)for(const spill of g.spills){
     const {x,y}=spill
     if(spill.used){
       if(spill.until>t){
         const widths=[9,14,17,spillRules.radius,18,14,8]
         widths.forEach((w,i)=>{
           const left=x-w+(i%2)*2,top=y-7+i*2
           box(left,top,w*2,3,'#28435a')
           box(left+1,top,w*2-2,2,i>4?'#238aa2':'#4cd4da')
         })
         for(const [dx,dy,w] of [[-12,-3,6],[-8,-5,4],[5,1,7],[11,-2,3],[-5,4,4]])box(x+dx,y+dy,w,1,'#e1ffff')
         if(spill.until-t<3)box(x-10,y+6,Math.ceil(20*(spill.until-t)/3),1,gold)
       }
       continue
     }
     at(y+4,()=>{
       shadow(x,y+4,16)
       c.save();c.imageSmoothingEnabled=false;sprite('sack',x,y+3,14,17);c.restore()
       if(!g.nearbySpill||g.nearbySpill!==spill){
         const top=(y<35?y+5:y-22)+(reduced?0:Math.round(Math.sin(t*5)))
         for(let i=0;i<3;i++){box(x-5+i,top+i*2,11-i*2,3,plum);box(x-4+i,top+i*2,9-i*2,2,gold)}
       }
     })
   }
   const drawHeld=()=>{
     if(!g.aimTarget||g.stunned>t||g.pursuit.phase==='rising')return
     const hand=handAnchor(g.pursuit.pos,g.throwLeft,g.pursuit.phase==='chasing'),kind=projectileTypes[g.attackKind]
     c.save();c.imageSmoothingEnabled=g.attackKind==='plate';sprite(g.attackKind,hand.x,hand.y-hand.lift+kind.height/2,kind.width,kind.height);c.restore()
   }
   if(!g.pantryOpen)at(pantry.bottom,()=>{
     box(96,111,48,17,plum)
     for(let i=0;i<6;i++)box(98+i*8,112,5,14,'#bd4450')
     box(96,115,48,3,cream)
     if(g.found.has('diploma')){
       frame(106,110,28,17)
       if(g.powered)label('NO!',120,115,1,gold);else sprite('book',120,125,11,13)
       if(g.powered)sparkle(139,118,4)
     }else sprite('diploma',120,126,14,13)
   })
   at(door.y+9,()=>{
   c.save()
   if(portrait)c.translate(0,door.y-24)
   if(g.open){
     box(door.x-11,1,22,32,plum);box(door.x-9,3,18,28,'#5bdbb3')
     box(door.x-8,10,16,21,'#fff6bb')
     label('EXIT',door.x,4,.65,plum);sparkle(door.x,20,4,'#f3a32f')
   const unlock=reduced?1:Math.min(1,(1-g.flash+t)*2.5)
     if(unlock<1)sprite('exit',door.x-10*unlock,33,21*(1-unlock),32)
   }else sprite('exit',door.x,33,21,32)
   c.restore()
   })
   for(const [k,i] of items.entries()){
     if(g.found.has(i.id)){
       if(!reduced&&g.pickup===i.id&&g.flash-t>.54)at(i.y+7,()=>{
         const age=(1-g.flash+t)/.46
         c.globalAlpha=1-age
         sprite(i.id,i.x,i.y-25*age,18-10*age)
         for(let j=0;j<8;j++)sparkle(i.x+Math.cos(j*.785)*age*23,i.y+Math.sin(j*.785)*age*23,2)
         c.globalAlpha=1
       })
       continue
     }
     at(i.y+7,()=>{
     const y=i.y-2+Math.sin(t*3+k)*1.25
     shadow(i.x,i.y+7,15)
     c.save();c.shadowColor='#ffbe00';c.shadowBlur=22
     sprite(i.id,i.x,y+7,20);sprite(i.id,i.x,y+7,20)
     c.restore()
     for(let n=0;n<4;n++){
       const angle=n*1.62+k+.25*Math.sin(t*2)
       sparkle(i.x+12*Math.cos(angle),y-2+10*Math.sin(angle),2.7+.9*Math.sin(5*t+n),'#fff948')
     }
     })
   }
   const x=chair.x,y=chair.y
   at(y+9,()=>{
   shadow(x,y+9,37)
   if(g.pursuit.phase!=='seated'){sprite('emptyChair',x,y+9,39,37);return}
   const action=husbandPose(g)
   // All four 627px cells share the same chair center and slipper baseline.
   // Keep the entire cell at one scale, even when the plate or stars extend upward.
   const alternate=action==='windup'||(action==='throw'&&t-g.lastThrow<handRules.followThrough)
   sprite(alternate?'emptyWindup':action,x,y+17,58,58,(action==='windup'||action==='throw')&&!g.throwLeft)
   if(t<g.stunned){
     const burst=(rules.stun-g.stunned+t)/.35
     if(!reduced&&burst<1)for(let i=0;i<12;i++){
       const angle=i*Math.PI/6
       sparkle(x+Math.cos(angle)*burst*36,y-12+Math.sin(angle)*burst*30,4*(1-burst),i%2?gold:cream)
     }
     for(let i=0;i<3;i++)sparkle(x+12*Math.cos(t*4+i*2),y-33+3*Math.sin(t*4+i*2),3)
   }else if(g.next-t<rules.warning){
     const top=y-51+Math.sin(22*t)
     sprite('alert',x,top+15,8,16)
     for(const side of [-1,1])for(let n=0;n<5;n++)box(x+side*(6+n),top+11-n,1.4,1.4,plum)
   }
   })
   if(g.pursuit.phase!=='seated'){
     const enemy=g.pursuit,ep=enemy.pos,pose=pursuingPose(g,reduced)
     at(ep.y+10,()=>{
       shadow(ep.x,ep.y+6,21)
       const cell=sheet[pose.name]
       sprite(pose.name,ep.x,ep.y+5-pose.lift,pose.height*cell.width/cell.height,pose.height,pose.mirror)
       if(g.enemySlowed)label('SLOWED',ep.x,ep.y+9,.66,gold)
       if(t<g.stunned){
         for(let i=0;i<3;i++)sparkle(ep.x+12*Math.cos((reduced?0:t*4)+i*2),ep.y-37+3*Math.sin((reduced?0:t*4)+i*2),3)
       }else if(enemy.phase==='rising'||g.aimTarget){
         sprite('alert',ep.x,ep.y-36,8,16)
         if(enemy.phase==='rising'){
           const progress=1-(enemy.risingUntil-t)/pursuitRules.riseTime
           box(ep.x-12,ep.y-34,24,3,plum);box(ep.x-11,ep.y-33,22*Math.max(0,Math.min(1,progress)),1.5,gold)
         }
       }
     })
   }
   const pose=heroinePose(g,ending,reduced)
   if(g.state==='playing')at(a.y+5,()=>{
   shadow(a.x,a.y+5,18-pose.lift*.4)
   if(!reduced&&p.moving){
     for(let i=1;i<=3;i++){
       const d=9+((p.travel+i*6)%18)
       const xx=a.x-p.face.x*d,yy=a.y+3-p.face.y*d
       c.globalAlpha=1-d/30
       box(xx,yy,4,2,cream);box(xx+1,yy-1,2,4,cream)
     }
   }
   if(!reduced)for(const trace of p.trail){
     c.globalAlpha=Math.max(0,.4*(1-(t-trace.time)/.16))
     sprite(p.face.x===0?pose.name:'run0',trace.x,trace.y+5,p.face.x===0?16:31,34,pose.mirror)
   }
   c.globalAlpha=t<p.immune&&p.hp>0?(reduced?.72:Math.floor(t*9)%2?.45:1):1
   const cell=sheet[pose.name]
   sprite(pose.name,a.x+pose.dx,a.y+5-pose.lift,pose.height*cell.width/cell.height,pose.height,pose.mirror)
   c.globalAlpha=1
   })
   for(const s of g.shots)if(s.active&&!solid(s.x,s.y))at(s.y+5,()=>shadow(s.x,s.y+5,12))
   for(const entry of queue.sort((a,b)=>a.depth-b.depth))entry.draw()
   drawHeld()
   if(!portrait&&g.nearbySpill){
     const s=g.nearbySpill,top=s.y<45?s.y+8:s.y-43
     frame(s.x-31,top,62,14)
     label(touch?'TAP TIP':'E TO SPILL',s.x,top+4,.85,gold)
   }
   // Airborne objects render above opaque counters for their entire flight.
   for(const s of g.shots)if(s.active){
     const visual=plateVisual(s,t),kind=projectileTypes[s.kind]
     c.save();c.translate(visual.x,visual.y)
     c.rotate(visual.angle)
     if(visual.progress>.12)for(let i=-1;i<=1;i++)box(-15+Math.abs(i)*2,i*2,6,1,s.back?'#027f76':'#dc2038')
     c.rotate(-visual.angle+(reduced?0:visual.rotation))
     if(s.back){c.shadowColor='#09ffc4';c.shadowBlur=15}
     if(s.kind!=='plate')c.imageSmoothingEnabled=false
     sprite(s.kind,0,kind.height/2,kind.width,kind.height);c.restore()
   }
   if(t<p.wave.until){
     const radius=rules.radius*(1-(p.wave.until-t)/rules.waveTime)
     for(const [width,color] of [[2.3,plum],[1.3,gold]] as const){
       c.beginPath();c.arc(p.origin.x,p.origin.y,radius,0,Math.PI*2);c.strokeStyle=color;c.lineWidth=width;c.stroke()
     }
     const top=Math.max(2,a.y-47)
     label('NO!',a.x+1,top+1,2.4,plum);label('NO!',a.x,top,2.4,'#fc2336')
   }
   c.restore()
   if(portrait){
     if(paused||g.state!=='playing'){
       box(0,0,w,h,'#32193294');frame(20,134,200,68)
       if(!paused)sprite(pose.name,120,134,36,43)
       label(paused?'PAUSED':g.state==='victory'?'YOU ESCAPED!':'OUT OF HEARTS',120,150,1.9,gold)
       label(paused?'TAP TO RESUME':'TAP TO RETRY',120,178,1.15)
     }
     return
   }
   hud(g,muted,touch)
   if(paused||g.state!=='playing'){
     box(0,28,480,214,'#32193294');frame(105,96,270,78)
     if(!paused){
       const won=g.state==='victory'
       const lift=reduced?0:won?Math.abs(Math.sin(ending*4))*5:Math.max(0,5-ending*18)
       sprite(pose.name,240,96-lift,won?31:35,won?48:38)
     }
     sparkle(120,135,5);sparkle(360,135,5)
     label(paused?'PAUSED':g.state==='victory'?'YOU ESCAPED!':'OUT OF HEARTS',240,113,2.55,gold)
     label(touch?(paused?'TAP TO RESUME':'TAP TO RETRY'):paused?'ESC TO RESUME':'R OR CLICK TO RETRY',240,148,1.25)
   }
 }
}



