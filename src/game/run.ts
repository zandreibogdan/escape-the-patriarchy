import {portrait,pantry,level,rules,projectileTypes,pressureStages,pursuitRules,handRules,spillRules,attackRules,type ProjectileKind} from './config'
import {Pursuit} from './pursuit'
import {Dialogue,pickupDialogue,chaseDialogue,attackDialogue} from './dialogue'
import {AttackPattern,anticipateTarget} from './attacks'
const {map}=level
const tile=map.tilewidth
const center=(a:number[])=>({x:(a[0]+.5)*tile,y:(a[1]+.5)*tile})
export const chair=center(level.chair), door=center(level.door)
export const items=level.items.map(i=>({...center(i.at),id:i.id}))
export function handAnchor(origin:{x:number,y:number},left:boolean,mobile:boolean){
  const lift=mobile?pursuitRules.handLift:handRules.seatedLift
  const offset=mobile?pursuitRules.handOffset:handRules.seatedOffset
  return {x:origin.x+(left?-offset:offset),y:origin.y,lift,offset}
}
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
  travel=0
  lastStep=0
  trail:{x:number,y:number,time:number}[]=[]
  hitFrom={x:0,y:0}
  dash=new Ability(rules.dashTime,rules.dashCooldown)
  wave=new Ability(rules.waveTime,rules.waveCooldown)
  origin={...this.pos}
  hurt(t:number,vx=0,vy=0){
    if(t>=this.immune&&t>=this.dash.until&&this.hp){
      this.hitFrom={x:vx,y:vy}
      this.hp--
      this.immune=t+rules.immunity
    }
  }
}
export class Run {
  pantryOpen=!portrait
  get inReach(){return distance(this.player.pos,pantry)<=pantry.reach}
  get powered(){return this.found.has('book')&&this.found.has('diploma')}
  player=new Player()
  time=0
  next=rules.firstThrow
  stunned=0
  throwLeft=true
  aimTarget:Point|null=null
  attackKind:ProjectileKind='plate'
  attacks=new AttackPattern()
  private attackCount=0
  private attackSpeed=projectileTypes.plate.speed as number
  lastThrow=-Infinity
  pursuit=new Pursuit(chair,door)
  private lastDirectWave=-Infinity
  state='playing'
  found=new Set<string>()
  pickup=''
  dialogue=new Dialogue()
  spills=level.spills.map(s=>({...center(s.at),id:s.id,used:false,until:0}))
  flash=0
  shots=Array.from({length:rules.poolSize},()=>({x:0,y:0,vx:0,vy:0,back:false,active:false,expires:0,born:0,launchSide:-1,launchLift:31.4,launchOffset:11.6,kind:'plate' as ProjectileKind,speed:projectileTypes.plate.speed as number}))
  get open(){return this.found.size===items.length}
  get pressure(){return pressureStages[Math.min(this.found.size,pressureStages.length-1)]}
  get nearbySpill(){if(!this.open)return undefined;return this.spills.find(s=>!s.used&&distance(s,this.player.pos)<=spillRules.reach)}
  get enemySlowed(){return this.spills.some(s=>s.until>this.time&&distance(s,this.pursuit.pos)<=spillRules.radius)}
  get attackCue(){
    if(this.stunned>this.time||this.pursuit.phase==='rising')return ''
    if(this.aimTarget&&this.attacks.mode==='lead')return 'AIMING AHEAD'
    if(this.aimTarget&&this.attacks.mode==='burst')return this.attacks.followup?'DOUBLE THROW 2/2':'DOUBLE THROW 1/2'
    if(this.attacks.followup)return 'SECOND THROW INCOMING'
    if(this.time<this.attacks.recoveryUntil)return 'RECOVERING'
    return ''
  }
  private stun(t:number,duration:number){
    this.stunned=Math.max(this.stunned,t+duration)
    this.next=this.stunned+rules.warning
    this.aimTarget=null
    this.attacks.cancel()
    this.pursuit.stop()
  }
  tick(dx=0,dy=0,dash=false,wave=false,wall=blocked,interact=false){
    if(this.state!=='playing')return
    const t=this.time, p=this.player, a=p.pos
    this.time+=rules.step
    if(t>=p.dash.until&&(dx||dy))p.face=direction(dx,dy)
    if(dash)p.dash.activate(t)
    if(wave&&p.wave.activate(t)){
      p.origin={...a}
      if(!this.pantryOpen&&this.powered&&this.inReach){
        this.pantryOpen=true
        this.stun(t,rules.stun)
      }
    }
    const speed=rules.speed*rules.step*(t<p.dash.until?rules.dashSpeed:dx||dy?1:0)
    const prevX=a.x,prevY=a.y
    // Resolve axes individually for wall sliding. Even a dash advances under two pixels per tick.
    const clear=(x:number,y:number)=>!wall(x,y,rules.halfBody)&&
      (this.pantryOpen||x+rules.halfBody<=pantry.left||x-rules.halfBody>=pantry.right||y+rules.halfBody<=pantry.top||y-rules.halfBody>=pantry.bottom)&&
      (Math.abs(x-chair.x)>=13||Math.abs(y-chair.y)>=13)&&
      (this.open||Math.abs(x-door.x)>=12||Math.abs(y-door.y)>=12)
    const x=a.x+p.face.x*speed,y=a.y+p.face.y*speed
    if(clear(x,a.y))a.x=x
    if(clear(a.x,y))a.y=y
    const moved=Math.hypot(a.x-prevX,a.y-prevY)
    p.moving=moved>0
    if(p.moving){
      p.travel+=moved
      p.lastStep=t
    }
    while(p.trail.length&&t-p.trail[0].time>.16)p.trail.shift()
    if(t<p.dash.until&&moved&&(!p.trail.length||t-p.trail[p.trail.length-1].time>=.032)){
      p.trail.push({x:prevX,y:prevY,time:t})
    }
    for(const i of items)if(!this.found.has(i.id)&&distance(i,a)<11){
      this.found.add(i.id)
      this.pickup=i.id
      this.flash=t+1
      this.dialogue.show(pickupDialogue[i.id],t)
      // Shorten the recovery only, never interrupt a visible warning or a stun.
      if(!this.aimTarget&&!this.attacks.followup&&t>=this.stunned&&t>=this.attacks.recoveryUntil)this.next=Math.max(t+rules.warning,Math.min(this.next,t+this.pressure.interval))
    }
    const spill=(interact||portrait)&&this.nearbySpill
    if(spill){spill.used=true;spill.until=t+spillRules.duration}
    if(this.open&&distance(door,a)<11){this.state='victory';return}
    const enemy=this.pursuit
    if(this.open&&enemy.phase==='seated'){
      enemy.begin(t);this.aimTarget=null;this.attacks.cancel();this.next=enemy.risingUntil+pursuitRules.attackInterval
    }
    if(enemy.ready(t)){this.next=Math.max(this.stunned,t)+pursuitRules.attackInterval;this.dialogue.show(chaseDialogue,t)}
    const radius=rules.radius*(1-(p.wave.until-t)/rules.waveTime)
    if(enemy.phase==='chasing'&&t<p.wave.until&&this.lastDirectWave!==p.wave.ready&&distance(enemy.pos,p.origin)<=radius+5){
      this.lastDirectWave=p.wave.ready;this.stun(t,pursuitRules.directStun)
    }
    const canAttack=enemy.phase!=='rising'&&t>=this.stunned
    const rest=t<this.attacks.recoveryUntil?attackRules.mobileRest:.25
    if(enemy.phase==='chasing'&&canAttack&&!this.aimTarget&&!this.attacks.followup&&t<this.next-rules.warning&&t-this.lastThrow>rest)enemy.move(a,wall,this.enemySlowed?spillRules.speedFactor:1)
    else enemy.stop()
    const origin=enemy.pos
    // Lock the attack direction at the start of the visible windup.
    if(canAttack&&t>=this.next-rules.warning&&!this.aimTarget){
      const {pattern,speedFactor,modes}=this.pressure
      const mode=this.attacks.begin(modes)
      if(mode!=='direct')this.dialogue.once(attackDialogue[mode],t)
      this.aimTarget=mode==='lead'?anticipateTarget(a,{x:(a.x-prevX)/rules.step,y:(a.y-prevY)/rules.step},(x,y,r)=>wall(x,y,r)||!clear(x,y)):{...a}
      this.throwLeft=this.aimTarget.x<=origin.x
      this.attackKind=pattern[this.attackCount%pattern.length]
      this.attackSpeed=projectileTypes[this.attackKind].speed*speedFactor
    }
    if(canAttack&&t>=this.next){
      const shot=this.shots.find(s=>!s.active)
      const target=this.aimTarget??a
      const mobile=enemy.phase==='chasing'
      const hand=handAnchor(origin,this.throwLeft,mobile)
      const aim=direction(target.x-hand.x,target.y-hand.y)
      if(shot){Object.assign(shot,{x:hand.x,y:hand.y,active:true,back:false,expires:t+rules.lifetime,born:this.time,launchSide:this.throwLeft?-1:1,launchLift:hand.lift,launchOffset:hand.offset,vx:aim.x,vy:aim.y,kind:this.attackKind,speed:this.attackSpeed});this.attackCount++;this.lastThrow=t}
      this.next=this.attacks.released(t,mobile?pursuitRules.attackInterval:this.pressure.interval,mobile)
      this.aimTarget=null
    }
    for(const s of this.shots){
      if(!s.active||s.born>t)continue
      if(s.back&&enemy.phase==='chasing'){
        const aim=direction(origin.x-s.x,origin.y-s.y);s.vx=aim.x;s.vy=aim.y
      }
      const step=rules.step*s.speed*(s.back?1.8:1)
      s.x+=s.vx*step
      s.y+=s.vy*step
      // The room's counters obstruct the player's feet, not thrown objects.
      if(t>=s.expires||s.x<0||s.y<0||s.x>=map.width*tile||s.y>=map.height*tile){s.active=false;continue}
      if(!s.back&&t<p.wave.until&&distance(s,p.origin)<=radius+5){
        const aim=direction(origin.x-s.x,origin.y-s.y)
        Object.assign(s,{back:true,vx:aim.x,vy:aim.y,expires:t+rules.lifetime})
      }
      if(s.back&&distance(s,origin)<11){
        this.stun(t,rules.stun)
        s.active=false
      }else if(!s.back&&distance(s,a)<rules.halfBody+projectileTypes[s.kind].radius){
        s.active=false
        p.hurt(t,s.vx,s.vy)
        if(!p.hp){this.state='defeat';return}
      }
    }
    // The enemy never physically blocks the heroine; a dash can pass through him.
    if(enemy.phase==='chasing'&&t>=this.stunned&&distance(origin,a)<pursuitRules.contactRadius&&distance(a,door)>=pursuitRules.escapeRadius){
      const contact=direction(a.x-origin.x,a.y-origin.y);p.hurt(t,contact.x,contact.y)
      if(!p.hp)this.state='defeat'
    }
  }
}
