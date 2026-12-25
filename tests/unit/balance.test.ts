import {test,expect} from 'vitest'
import {Run,blocked,chair,door,items} from '../../src/game/run'
import {level,rules} from '../../src/game/config'

type TilePoint={x:number,y:number}
const tile=level.map.tilewidth
const key=(p:TilePoint)=>`${p.x},${p.y}`
const center=(p:TilePoint)=>({x:Math.floor(p.x/tile)*tile+tile/2,y:Math.floor(p.y/tile)*tile+tile/2})
function path(start:TilePoint,target:TilePoint,open:boolean){
 const queue=[center(start)],prev=new Map<string,TilePoint|null>([[key(queue[0]),null]])
 for(let i=0;i<queue.length;i++){
   const p=queue[i]
   if(key(p)===key(target)){
     const result:TilePoint[]=[];let current:TilePoint|null=p
     while(current){result.push(current);current=prev.get(key(current))??null}
     return result.reverse()
   }
   for(const [x,y] of [[p.x+tile,p.y],[p.x-tile,p.y],[p.x,p.y+tile],[p.x,p.y-tile]]){
     const next={x,y}
     if(prev.has(key(next))||blocked(x,y,rules.halfBody)||key(next)===key(chair)||(!open&&key(next)===key(door)))continue
     prev.set(key(next),p);queue.push(next)
   }
 }
 throw Error('No route to '+key(target))
}
function simulate(order:number[],counter:boolean){
 const g=new Run()
 for(const target of [...order.map(i=>items[i]),door]){
   if(g.state!=='playing')break
   for(const p of path(g.player.pos,target,g.open)){
     for(let n=0;n<60&&g.state==='playing';n++){
       const a=g.player.pos,dx=Math.abs(a.x-p.x)>.4?Math.sign(p.x-a.x):0,dy=Math.abs(a.y-p.y)>.4?Math.sign(p.y-a.y):0
       if(!dx&&!dy)break
       const threat=g.shots.some(s=>s.active&&!s.back&&Math.hypot(s.x-a.x,s.y-a.y)<38&&((a.x-s.x)*s.vx+(a.y-s.y)*s.vy)>0)
       g.tick(dx,dy,false,counter&&threat,blocked,counter&&g.open)
     }
   }
 }
 return {order:order.map(i=>items[i].id).join(' → '),strategy:counter?'reactive NO / E':'movement only',state:g.state,hearts:g.player.hp,seconds:Number(g.time.toFixed(1)),collected:g.found.size}
}

test('all six pickup orders remain playable with movement and reactive counterplay',()=>{
 const orders=[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]
 const results=orders.flatMap(order=>[simulate(order,false),simulate(order,true)])
 console.table(results)
 expect(results.filter(r=>r.strategy==='reactive NO / E'&&r.state==='victory')).toHaveLength(6)
 expect(results.filter(r=>r.strategy==='movement only'&&r.state==='victory')).toHaveLength(6)
})
