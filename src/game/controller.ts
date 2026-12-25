import { Run,blocked,validate } from './run'
import { rules } from './config'
import { renderer } from './art'
export function controller(canvas:HTMLCanvasElement,image:HTMLImageElement,props:HTMLImageElement,wall=blocked,view=canvas){
  validate()
  let game=new Run(),paused=false,lag=0
  const keys=new Set<string>(),pressed=new Set<string>()
  const ctx=canvas.getContext('2d')!
  const draw=renderer(ctx,image,props)
  const reset=()=>{
    game=new Run()
    paused=false
    lag=0
    keys.clear()
    pressed.clear()
  }
  const keydown=(e:KeyboardEvent)=>{
    if(e.ctrlKey||e.altKey||e.metaKey)return
    if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault()
    if(e.repeat)return
    if(e.code==='KeyR'){reset();return}
    if(e.code==='Escape'&&game.state==='playing'){paused=!paused;pressed.clear();return}
    keys.add(e.code)
    if(!paused)pressed.add(e.code)
  }
  const keyup=(e:KeyboardEvent)=>keys.delete(e.code)
  const blur=()=>{
    keys.clear();pressed.clear()
    if(game.state==='playing')paused=true
  }
  const click=()=>{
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
      if(!paused&&game.state==='playing'){
        lag+=Math.min(ms,100)/1000
        while(lag>=rules.step){
          game.tick(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft'),
             held('KeyS','ArrowDown')-held('KeyW','ArrowUp'),
             pressed.has('Space'),pressed.has('KeyQ'),wall)
          pressed.clear()
          lag-=rules.step
        }
      }
      draw(game,paused)
      view.dataset.state=paused?'paused':game.state
      view.dataset.x=String(game.player.pos.x)
      view.dataset.y=String(game.player.pos.y)
      view.dataset.count=String(game.found.size)
      view.dataset.hp=String(game.player.hp)
    },
    destroy(){
      window.removeEventListener('keydown',keydown)
      window.removeEventListener('keyup',keyup)
      window.removeEventListener('blur',blur)
      document.removeEventListener('visibilitychange',blur)
      view.removeEventListener('pointerdown',click)
    }
  }
}
