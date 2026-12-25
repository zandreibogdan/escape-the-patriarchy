import { Run,blocked,validate } from './run'
import {touchControls} from './touch'
import {roomControls} from './roomControls'
import { rules,portrait } from './config'
import { renderer } from './art'
import {KitchenAudio,audioSnapshot,audioCues,type AudioAssets} from './audio'
import {audioSettings} from './audioSettings'
export function controller(canvas:HTMLCanvasElement,images:HTMLImageElement[],wall=blocked,view=canvas,assets:AudioAssets={}){
  validate()
  let started=!portrait,game=new Run(),paused=false,lag=0,ending=0
  const keys=new Set<string>(),pressed=new Set<string>()
  const ctx=canvas.getContext('2d')!
  const draw=renderer(ctx,images)
  const sound=new KitchenAudio(assets)
  let wasPaused=false
  const settings=audioSettings(sound,()=>{paused=wasPaused;view.focus();sound.setActive(!paused&&game.state==='playing')})
  const reset=()=>{
    touch.clear()
    started=!portrait
    game=new Run()
    paused=false
    lag=0
    ending=0
    keys.clear()
    pressed.clear()
    sound.reset();sound.setActive(true)
  }
  const keydown=(e:KeyboardEvent)=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(settings.open)return
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    if(e.repeat)return
    action(e.code)
  }
  const action=(code:string)=>{
    sound.unlock()
    if(code==='KeyV'){wasPaused=paused;paused=true;touch.clear();keys.clear();pressed.clear();sound.setActive(false);settings.show();return}
    if(code==='KeyM'){sound.toggle();return}
    if(code==='KeyR'||(code==='Escape'&&game.state!=='playing')){reset();return}
    if(code==='Escape'){paused=!paused;touch.clear();pressed.clear();return}
    started=true
    keys.add(code)
    if(!paused)pressed.add(code)
  }
  const touch=portrait?roomControls(action,()=>{started=true;sound.unlock()}):touchControls(action,()=>sound.unlock())
  const keyup=(e:KeyboardEvent)=>keys.delete(e.code)
  const blur=()=>{
    touch.clear()
    keys.clear();pressed.clear()
    if(game.state==='playing')paused=true
    sound.setActive(false)
  }
  const click=()=>{
    sound.unlock()
    if(game.state!=='playing')reset()
    else paused=false
    view.focus()
  }
  view.tabIndex=0
  window.addEventListener('keydown',keydown)
  window.addEventListener('keyup',keyup)
  window.addEventListener('blur',blur)
  document.addEventListener('visibilitychange',blur)
  view.addEventListener('pointerdown',click)
  const held=(a:string,b:string)=>Number(keys.has(a)||keys.has(b))
  return {
    frame(ms:number){
      sound.setActive(!paused&&game.state==='playing')
      if(started&&!paused&&game.state==='playing'){
        lag+=Math.min(ms,100)/1000
        while(lag>=rules.step){
          const before=audioSnapshot(game)
          game.tick(touch.axis.x||held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
             touch.axis.y||held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),
             pressed.has('Space'),pressed.has('KeyQ'),wall,pressed.has('KeyE'))
          const caption=game.dialogue.active(game.time)
          if(caption)sound.silenceHusband()
          for(const cue of audioCues(before,game))sound.play(cue,!caption)
          pressed.clear()
          lag-=rules.step
        }
      }
      if(game.state!=='playing')ending+=Math.min(ms,100)/1000
      sound.setActive(!paused&&game.state==='playing')
      draw(game,paused&&!settings.open,ending,sound.muted,touch.enabled)
      touch.sync(game,paused)
      view.dataset.state=paused?'paused':game.state
      if(portrait)view.dataset.pantry=String(game.pantryOpen)
      view.dataset.x=String(game.player.pos.x)
      view.dataset.y=String(game.player.pos.y)
      view.dataset.count=String(game.found.size)
      view.dataset.hp=String(game.player.hp)
      view.dataset.enemyPhase=game.pursuit.phase
      view.dataset.enemyX=String(game.pursuit.pos.x)
      view.dataset.enemyY=String(game.pursuit.pos.y)
      view.dataset.spills=String(game.spills.filter(s=>s.used).length)
      view.dataset.dialogue=game.dialogue.active(game.time)
      view.dataset.attack=game.attackCue
    },
    destroy(){
      touch.destroy()
      sound.close()
      settings.destroy()
      window.removeEventListener('keydown',keydown)
      window.removeEventListener('keyup',keyup)
      window.removeEventListener('blur',blur)
      document.removeEventListener('visibilitychange',blur)
      view.removeEventListener('pointerdown',click)
    }
  }
}

