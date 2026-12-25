import type {Run} from './run'

export function roomControls(action:(code:string)=>void,start:()=>void){
 const room=document.querySelector<HTMLElement>('#room')!
 const axis={x:0,y:0}
 let id:number|null=null,x=0,y=0
 function clear(){id=null;axis.x=axis.y=0}
 const events=new AbortController()
 const options={signal:events.signal}
 room.addEventListener('pointerdown',e=>{
   if(id!==null||(e.target as Element).closest('button'))return
   start()
   id=e.pointerId;x=e.clientX;y=e.clientY
   room.setPointerCapture(id)
 },options)
 room.addEventListener('pointermove',e=>{
   if(id!==e.pointerId)return
   const dx=e.clientX-x,dy=e.clientY-y,d=Math.hypot(dx,dy)
   const angle=Math.round(Math.atan2(dy,dx)*4/Math.PI)*Math.PI/4
   axis.x=d<6?0:Math.round(Math.cos(angle))
   axis.y=d<6?0:Math.round(Math.sin(angle))
   if(d>28){x=e.clientX-28*dx/d;y=e.clientY-28*dy/d}
 },options)
 for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)
   room.addEventListener(type,e=>{if(id===e.pointerId)clear()},options)
 const button=(code:string)=>room.querySelector<HTMLButtonElement>('[data-key="'+code+'"]')!
 for(const b of room.querySelectorAll<HTMLButtonElement>('button')){
   b.addEventListener('pointerdown',e=>{e.preventDefault();action(b.dataset.key!)},options)
   b.addEventListener('click',e=>{if(!e.detail)action(b.dataset.key!)},options)
 }
 function write(selector:string,value:string){
   const el=room.querySelector(selector)!
   if(el.textContent!==value)el.textContent=value
 }
 return {axis,enabled:true,clear,destroy:()=>events.abort(),
   sync(g:Run,paused:boolean){
     const p=g.player
     write('#health','♥'.repeat(p.hp)+'♡'.repeat(3-p.hp))
     write('#count',g.found.size+'/3')
     const goal=g.open?'Run to the bottom exit!':g.pantryOpen?'Grab the keys!':g.powered?
       g.inReach?(p.wave.ready>g.time?'NO! ready in '+Math.ceil(p.wave.ready-g.time)+'s':'Press NO! to open the pantry'):'Go to the NO! switch':
       g.found.has('diploma')?'Get the passbook to power the switch':g.found.has('book')?'Find the diploma to reveal the switch':'Find the diploma and passbook'
     write('#hint',g.state==='victory'?'You got the last word!':g.state==='defeat'?'Try a different route':paused?'Tap the kitchen to resume':g.time===0?'Find the diploma and passbook':g.attackCue&&g.attackCue!=='RECOVERING'&&!g.inReach?g.attackCue:goal)
     const pause=button('Escape')
     pause.textContent=g.state!=='playing'?'↻':paused?'▶':'Ⅱ'
     pause.setAttribute('aria-label',g.state!=='playing'?'Retry':paused?'Resume':'Pause')
     for(const [code,ability] of [['KeyQ',p.wave],['Space',p.dash]] as const){
       const b=button(code)
       b.disabled=paused||g.state!=='playing'||ability.ready>g.time
       b.style.setProperty('--ready',Math.round(100*(1-Math.max(0,ability.ready-g.time)/ability.cooldown))+'%')
     }
   }
 }
}

