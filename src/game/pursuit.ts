import {level,pursuitRules,rules} from './config'

export type PursuitPoint={x:number,y:number}
type WallCheck=(x:number,y:number,r:number)=>boolean
type PursuitPhase='seated'|'rising'|'chasing'
const grid=level.map
const cellSize=grid.tilewidth
const cellIndex=(p:PursuitPoint)=>Math.floor(p.y/cellSize)*grid.width+Math.floor(p.x/cellSize)
const cellCenter=(i:number)=>({x:(i%grid.width+.5)*cellSize,y:(Math.floor(i/grid.width)+.5)*cellSize})
const pursuitDistance=(a:PursuitPoint,b:PursuitPoint)=>Math.hypot(a.x-b.x,a.y-b.y)

// Breadth-first search at corridor centers. If the goal is in the protected exit
// zone, approach the closest reachable tile rather than blocking its entrance.
export function pursuitWaypoint(from:PursuitPoint,target:PursuitPoint,chair:PursuitPoint,exit:PursuitPoint,wall:WallCheck){
 const start=cellIndex(from),goal=cellIndex(target),chairCell=cellIndex(chair)
 if(start!==goal&&pursuitDistance(from,cellCenter(start))>.05)return cellCenter(start)
 const previous=new Int32Array(grid.width*grid.height).fill(-1)
 const queue=[start];previous[start]=start
 let closest=start,best=pursuitDistance(cellCenter(start),target)
 for(let head=0;head<queue.length;head++){
   const current=queue[head],point=cellCenter(current)
   const d=pursuitDistance(point,target)
   if(d<best){best=d;closest=current}
   if(current===goal){closest=current;break}
   const x=current%grid.width,y=Math.floor(current/grid.width)
   for(const [nx,ny] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
     if(nx<0||ny<0||nx>=grid.width||ny>=grid.height)continue
     const next=ny*grid.width+nx,center=cellCenter(next)
     if(previous[next]!==-1||next===chairCell||wall(center.x,center.y,pursuitRules.halfBody)||pursuitDistance(center,exit)<pursuitRules.escapeRadius)continue
     previous[next]=current;queue.push(next)
   }
 }
 if(closest===start){
   if(start===goal&&!wall(target.x,target.y,pursuitRules.halfBody)&&pursuitDistance(target,exit)>=pursuitRules.escapeRadius)return {...target}
   return cellCenter(start)
 }
 let next=closest
 while(previous[next]!==start)next=previous[next]
 return cellCenter(next)
}

export class Pursuit {
 phase:PursuitPhase='seated'
 pos:PursuitPoint
 face={x:1,y:0}
 risingUntil=0
 travel=0
 moving=false
 private waypoint:PursuitPoint|null=null
 private chair:PursuitPoint
 private exit:PursuitPoint
 constructor(chair:PursuitPoint,exit:PursuitPoint){this.chair=chair;this.exit=exit;this.pos={...chair}}
 begin(t:number){if(this.phase==='seated'){this.phase='rising';this.risingUntil=t+pursuitRules.riseTime}}
 ready(t:number){
   if(this.phase==='rising'&&t>=this.risingUntil){this.phase='chasing';return true}
   return false
 }
 stop(){this.moving=false}
 move(target:PursuitPoint,wall:WallCheck,speedFactor=1){
   this.moving=false
   if(!this.waypoint||pursuitDistance(this.pos,this.waypoint)<.05)this.waypoint=pursuitWaypoint(this.pos,target,this.chair,this.exit,wall)
   const dx=this.waypoint.x-this.pos.x,dy=this.waypoint.y-this.pos.y,d=Math.hypot(dx,dy)
   if(d<.05)return
   const step=Math.min(d,pursuitRules.speed*rules.step*speedFactor),x=this.pos.x+dx/d*step,y=this.pos.y+dy/d*step
   if(wall(x,y,pursuitRules.halfBody)||pursuitDistance({x,y},this.exit)<pursuitRules.escapeRadius){this.waypoint=null;return}
   this.face={x:dx/d,y:dy/d};this.pos={x,y};this.travel+=step;this.moving=true
 }
}
