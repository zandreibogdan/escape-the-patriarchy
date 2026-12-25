import type { Run } from './run'

export function touchControls(action:(code:string)=>void,unlock:()=>void){
 const panel=document.createElement('div')
 panel.className='controls'
 panel.innerHTML=`<div class="left"><button data-code="Escape">Pause</button>
 <div class="stick" role="group" aria-label="Drag to move"><i></i></div>
 <button data-code="KeyV">Sound</button></div>
 <div class="right"><button data-code="KeyE" disabled>Tip</button>
 <button data-code="KeyQ">NO!</button><button data-code="Space">Dash</button></div>`
 document.body.append(panel)
 const stick=panel.querySelector<HTMLElement>('.stick')!
 const knob=stick.querySelector('i')!
 const button=(code:string)=>panel.querySelector<HTMLButtonElement>('[data-code="'+code+'"]')!
 const enabled=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches
 document.body.classList.toggle('touch',enabled)
 let pointer:number|null=null
 const axis={x:0,y:0}
 function clear(){
   pointer=null
   axis.x=axis.y=0
   knob.style.transform=''
 }
 function move(e:PointerEvent){
   if(pointer!==e.pointerId)return
   const rect=stick.getBoundingClientRect()
   const x=e.clientX-rect.left-rect.width/2,y=e.clientY-rect.top-rect.height/2
   const length=Math.hypot(x,y)
   const scale=Math.min(1,rect.width*.31/(length||1))
   knob.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
   const angle=Math.round(Math.atan2(y,x)*4/Math.PI)*Math.PI/4
   axis.x=length<7?0:Math.round(Math.cos(angle))
   axis.y=length<7?0:Math.round(Math.sin(angle))
 }
 stick.onpointerdown=e=>{
   if(pointer!==null)return
   unlock();pointer=e.pointerId;stick.setPointerCapture(pointer);move(e)
 }
 stick.onpointermove=move
 stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(pointer===e.pointerId)clear()}
 for(const b of panel.querySelectorAll('button')){
   b.onpointerdown=e=>{e.preventDefault();action(b.dataset.code!)}
   b.onclick=e=>{if(!e.detail)action(b.dataset.code!)}
 }
 return {axis,enabled,clear,
   sync(g:Run,paused:boolean){
     if(!enabled)return
     const playing=g.state==='playing'
     const pause=button('Escape')
     const title=!playing?'Retry':paused?'Resume':'Pause'
     if(pause.textContent!==title)pause.textContent=title
     button('KeyE').disabled=!g.nearbySpill||paused||!playing
     button('KeyQ').disabled=paused||!playing||g.player.wave.ready>g.time
     button('Space').disabled=paused||!playing||g.player.dash.ready>g.time
   },
   destroy(){panel.remove();document.body.classList.remove('touch')}
 }
}

