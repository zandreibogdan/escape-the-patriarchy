import {level,rules} from './config'
const {map}=level
const tile=map.tilewidth
const center=(a:number[])=>({x:(a[0]+.5)*tile,y:(a[1]+.5)*tile})
export const chair=center(level.chair), door=center(level.door)
export const items=level.items.map(i=>({...center(i.at),id:i.id}))
type Point={x:number,y:number}
const distance=(a:Point,b:Point)=>Math.hypot(a.x-b.x,a.y-b.y)
function direction(x:number,y:number){
  const n=Math.hypot(x,y)||1
  return {x:x/n,y:y/n}
}
export function solid(x:number,y:number){
  const u=Math.floor(x/tile), v=Math.floor(y/tile)
  return u<0||v<0||u>=map.width||v>=map.height||map.layers[0].data[v*map.width+u]!==0
}
export function validate(){
  const data=map.layers[0].data
  if(data.length!==map.width*map.height||data.some(n=>n!==0&&n!==1)||solid(chair.x,chair.y))
    throw Error('Invalid tilemap')
  const seen=new Set<string>(), queue=[center(level.spawn)]
  while(queue.length){
    const p=queue.pop()!
    const {x,y}=p,key=x+','+y
    if(seen.has(key)||solid(x,y)||!distance(p,chair))continue
    seen.add(key)
    queue.push({x:x-tile,y},{x:x+tile,y},{x,y:y-tile},{x,y:y+tile})
  }
  if(![...items,door].every(p=>seen.has(p.x+','+p.y))||new Set(items.map(i=>i.id)).size!==items.length)
    throw Error('Invalid objective')
}
export function blocked(x:number,y:number,r:number){
  return solid(x-r,y-r)||solid(x+r,y-r)||solid(x-r,y+r)||solid(x+r,y+r)
}
class Ability {
  ready=0
  until=0
  duration:number
  cooldown:number
  constructor(duration:number,cooldown:number){
    this.duration=duration
    this.cooldown=cooldown
  }
  activate(t:number){
    if(t<this.ready)return false
    this.ready=t+this.cooldown
    this.until=t+this.duration
    return true
  }
}
class Player {
  pos=center(level.spawn)
  face={x:1,y:0}
  hp=rules.hearts
  immune=0
  moving=false
  dash=new Ability(rules.dashTime,rules.dashCooldown)
  wave=new Ability(rules.waveTime,rules.waveCooldown)
  origin={...this.pos}
  hurt(t:number){
    if(t>=this.immune&&t>=this.dash.until&&this.hp){
      this.hp--
      this.immune=t+rules.immunity
    }
  }
}
export class Run {
  player=new Player()
  time=0
  next=rules.firstThrow
  stunned=0
  state='playing'
  found=new Set<string>()
  pickup=''
  flash=0
  shots=Array.from({length:rules.poolSize},()=>({x:0,y:0,vx:0,vy:0,back:false,active:false,expires:0}))
  get open(){return this.found.size===items.length}
  tick(dx=0,dy=0,dash=false,wave=false,wall=blocked){
    if(this.state!=='playing')return
    const t=this.time, p=this.player, a=p.pos
    this.time+=rules.step
    if(t>=p.dash.until&&(dx||dy))p.face=direction(dx,dy)
    if(dash)p.dash.activate(t)
    if(wave&&p.wave.activate(t))p.origin={...a}
    const speed=rules.speed*rules.step*(t<p.dash.until?rules.dashSpeed:dx||dy?1:0)
    p.moving=speed>0
    // Resolve axes individually for wall sliding. Even a dash advances under two pixels per tick.
    const clear=(x:number,y:number)=>!wall(x,y,rules.halfBody)&&
      (Math.abs(x-chair.x)>=13||Math.abs(y-chair.y)>=13)&&
      (this.open||Math.abs(x-door.x)>=12||Math.abs(y-door.y)>=12)
    const x=a.x+p.face.x*speed,y=a.y+p.face.y*speed
    if(clear(x,a.y))a.x=x
    if(clear(a.x,y))a.y=y
    for(const i of items)if(!this.found.has(i.id)&&distance(i,a)<11){
      this.found.add(i.id)
      this.pickup=i.id
      this.flash=t+1
    }
    if(this.open&&distance(door,a)<11){this.state='victory';return}
    if(t>=this.next){
      const shot=this.shots.find(s=>!s.active)
      const aim=direction(a.x-chair.x,a.y-chair.y)
      if(shot)Object.assign(shot,chair,{active:true,back:false,expires:t+rules.lifetime,vx:aim.x,vy:aim.y})
      this.next=t+rules.interval
    }
    for(const s of this.shots){
      if(!s.active)continue
      const step=rules.step*rules.plateSpeed*(s.back?1.8:1)
      s.x+=s.vx*step
      s.y+=s.vy*step
      if(t>=s.expires||wall(s.x,s.y,3)){s.active=false;continue}
      const radius=rules.radius*(1-(p.wave.until-t)/rules.waveTime)
      if(!s.back&&t<p.wave.until&&distance(s,p.origin)<=radius+5){
        const aim=direction(chair.x-s.x,chair.y-s.y)
        Object.assign(s,{back:true,vx:aim.x,vy:aim.y,expires:t+rules.lifetime})
      }
      if(s.back&&distance(s,chair)<11){
        this.stunned=t+rules.stun
        this.next=this.stunned+rules.warning
        s.active=false
      }else if(!s.back&&distance(s,a)<10){
        s.active=false
        p.hurt(t)
        if(!p.hp){this.state='defeat';return}
      }
    }
  }
}
