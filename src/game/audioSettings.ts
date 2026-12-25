import type {KitchenAudio} from './audio'

export function audioSettings(sound:KitchenAudio, onClose:()=>void){
 const dialog=document.createElement('dialog')
 dialog.className='audio-settings'
 dialog.setAttribute('aria-label','Sound settings')
 dialog.innerHTML=`<h2>SOUND SETTINGS</h2><div class="audio-sliders"></div><label class="audio-mute"><input type="checkbox"> Mute all sound</label><button type="button">RESUME</button>`
 const sliders=dialog.querySelector<HTMLDivElement>('.audio-sliders')!
 const mute=dialog.querySelector<HTMLInputElement>('.audio-mute input')!
 const controls:{key:'music'|'effects'|'voices',input:HTMLInputElement,output:HTMLOutputElement}[]=[]
 for(const [key,label,available] of [['music','Music',sound.available('music')],['effects','Effects',true],['voices','Voices',sound.available('hero')||sound.available('husband')]] as const){
   const row=document.createElement('label')
   row.innerHTML=`<span>${label}<output></output></span><input aria-label="${label} volume" type="range" min="0" max="100" step="5">${available?'':'<small>Audio asset not installed</small>'}`
   const input=row.querySelector('input')!,output=row.querySelector('output')!
   input.addEventListener('input',()=>{sound.setMix({[key]:Number(input.value)/100});output.value=`${input.value}%`})
   sliders.append(row);controls.push({key,input,output})
 }
 mute.addEventListener('change',()=>sound.setMix({muted:mute.checked}))
 dialog.querySelector('button')!.addEventListener('click',()=>dialog.close())
 dialog.addEventListener('close',onClose)
 document.body.append(dialog)
 return {
   get open(){return dialog.open},
   show(){for(const {key,input,output} of controls){input.value=String(Math.round(sound.settings[key]*100));output.value=`${input.value}%`}mute.checked=sound.muted;dialog.showModal()},
   hide(){dialog.close()},
   destroy(){dialog.remove()}
 }
}
