import type { Run } from './run'
import { rules,pursuitRules,handRules,type ProjectileKind } from './config'

const strideLength = 36


export function heroinePose(g:Run, ending=0, reduced=false){
 const p=g.player
 const t=g.time
 const flip=p.face.x<0
 const pose=(name:string,height:number,lift=0,mirror=flip,dx=0)=>({name,height,lift,mirror,dx})
 if(g.state==='victory')return pose('cheer',37,reduced?0:Math.abs(Math.sin(Math.min(ending,1)*Math.PI*2))*7,false)
 if(g.state==='defeat')return pose('down',26,reduced?0:Math.max(0,1-ending*4)*6,false)
 const hit=t-p.immune+rules.immunity
 if(p.immune>0&&hit<.23){
   const recoil=reduced?0:Math.sin(hit/.23*Math.PI)*3
   return pose('hurt',34,recoil*(1-p.hitFrom.y),p.hitFrom.x>0,recoil*p.hitFrom.x)
 }
 if(!p.moving){
   const idle=t-p.lastStep
   const blink=idle%3.25>3.1
   return pose(blink?'blink':'idle',36+(reduced?0:Math.sin(idle*3.4)*.6))
 }
 const phase=Math.floor(p.travel/strideLength*8)%8
 const rise=reduced?0:[1.5,0,.4,1][phase%4]
 if(p.face.x===0){
   const direction=p.face.y<0?'north':'south'
   return pose(direction+((phase>>1)%2),35,rise,phase>=4)
 }
 return pose('run'+phase,34,rise)
}

export function husbandPose(g:Run){
 if(g.stunned>g.time)return 'dizzy'
 if(g.next-g.time<=rules.warning)return 'windup'
 if(g.time-g.lastThrow<.25)return 'throw'
 return 'read'
}

export function pursuingPose(g:Run,reduced=false){
 const enemy=g.pursuit,t=g.time
 const pose=(name:string,height=40,mirror=false,lift=0)=>({name,height,mirror,lift})
 if(enemy.phase==='rising'){
   const progress=Math.max(0,Math.min(1,1-(enemy.risingUntil-t)/pursuitRules.riseTime))
   return progress<.5?pose('rise',34+progress*8):pose('stand')
 }
 if(t<g.stunned)return pose('stand')
 if(g.aimTarget||t-g.lastThrow<.25)return pose('lean',39,g.throwLeft)
 if(!enemy.moving)return pose('stand')
 const index=Math.floor(enemy.travel/7)%4
 const rise=reduced?0:[0,1.1,.2,1.1][index]
 if(Math.abs(enemy.face.x)>.5)return pose('chaseRight'+index,39,enemy.face.x<0,rise)
 return pose((enemy.face.y<0?'chaseNorth':'chaseSouth')+index,40,false,rise)
}

// The hand/held plate center in the fixed 627px windup cell is (188,104).
// At launch the visual is there, then it approaches torso height above its floor-plane trajectory.
export function plateVisual(shot:{x:number,y:number,vx:number,vy:number,born:number,back:boolean,launchLift?:number,kind?:ProjectileKind},time:number){
 const age=Math.max(0,time-shot.born)
 const progress=Math.min(1,age/handRules.settleTime)
 const eased=progress*progress*(3-2*progress)
 return {
   x:shot.x,
   y:shot.y-(shot.launchLift??handRules.seatedLift)*(1-eased)-handRules.flightLift*eased,
   angle:Math.atan2(shot.vy,shot.vx),
   rotation:shot.kind==='socks'?age*4.5:shot.kind==='iron'?Math.sin(age*5)*.12:age*8,
   progress
 }
}
