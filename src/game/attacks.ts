import {attackRules,rules,type AttackMode} from './config'

type AttackPoint={x:number,y:number}
type AttackWall=(x:number,y:number,r:number)=>boolean

// Predict only from actual movement, capped by distance and the next obstacle.
export function anticipateTarget(position:AttackPoint,velocity:AttackPoint,wall:AttackWall):AttackPoint{
 const speed=Math.hypot(velocity.x,velocity.y)
 if(!speed)return {...position}
 const length=Math.min(speed*attackRules.leadTime,attackRules.maxLead)
 const steps=Math.ceil(length/2)
 let result={...position}
 for(let i=1;i<=steps;i++){
   const next={x:position.x+velocity.x/speed*length*i/steps,y:position.y+velocity.y/speed*length*i/steps}
   if(wall(next.x,next.y,rules.halfBody))break
   result=next
 }
 return result
}

// Each burst consists of two individually telegraphed throws, followed by recovery.
export class AttackPattern {
 mode:AttackMode='direct'
 followup=false
 recoveryUntil=0
 private cycle=0
 begin(modes:readonly AttackMode[]){
   if(!this.followup)this.mode=modes[this.cycle%modes.length]
   return this.mode
 }
 released(t:number,interval:number,mobile:boolean){
   if(this.mode==='burst'&&!this.followup){
     this.followup=true
     this.cycle++
     return t+attackRules.burstGap
   }
   if(this.mode==='burst'){
     this.followup=false
     const next=t+(mobile?attackRules.mobileBurstRecovery:attackRules.burstRecovery)
     this.recoveryUntil=next-rules.warning
     return next
   }
   this.cycle++
   return t+interval
 }
 cancel(){this.followup=false;this.recoveryUntil=0;this.mode='direct'}
}
