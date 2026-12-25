import {test,expect} from 'vitest'
import {Run,validate,door,items,solid,chair,blocked} from '../../src/game/run'
import {rules,projectileTypes,pressureStages,pursuitRules,spillRules,attackRules} from '../../src/game/config'
import {Pursuit} from '../../src/game/pursuit'
import {AttackPattern,anticipateTarget} from '../../src/game/attacks'
const route=[[40,104],[40,88],[56,88],[72,88],[72,72],[72,56],[56,56],[40,56],[40,40],[40,24],[56,24],[72,24],[88,24],[104,24],[120,24],[136,24],[152,24],[152,40],[152,56],[152,72],[152,88],[168,88],[184,88],[184,104],[184,120],[200,120],[200,136],[200,152],[200,168],[216,168],[216,184],[232,184],[248,184],[248,168],[264,168],[280,168],[280,152],[280,136],[280,120],[296,120],[312,120],[328,120],[344,120],[360,120],[376,120],[392,120],[408,120],[424,120],[440,120],[456,120],[456,136],[456,152],[456,168],[456,184],[440,184],[424,184],[424,168],[424,152],[424,136],[424,120],[408,120],[408,104],[408,88],[424,88],[440,88],[456,88],[456,72],[456,56],[456,40],[456,24]]
test('walk a complete route with attacks enabled',()=>{
  validate()
  const g=new Run()
  for(const [x,y] of route){
    const p=g.player.pos
    for(let n=0;n<40&&g.state==='playing';n++){
      const dx=Math.abs(p.x-x)>.4?Math.sign(x-p.x):0
      const dy=Math.abs(p.y-y)>.4?Math.sign(y-p.y):0
      if(!dx&&!dy)break
      g.tick(dx,dy)
    }
  }
  expect(g.found.size).toBe(3)
  expect(g.state).toBe('victory')
})
test('diagonal velocity',()=>{
  const g=new Run()
  g.tick(1,1)
  expect(Math.round(Math.hypot(g.player.pos.x-40,g.player.pos.y-120)*100)).toBe(75)
})
test('dash cannot tunnel and has cooldown',()=>{
  const g=new Run()
  g.tick(-1,0,true)
  expect(g.player.pos.x).toBe(38.125)
  for(let i=0;i<60;i++)g.tick(-1,0,true)
  expect(g.player.pos.x>=21).toBe(true)
  expect(g.player.dash.ready).toBe(2)
  g.player.hurt(.05)
  expect(g.player.hp).toBe(3)
})
test('locked exit blocks entry',()=>{
  const g=new Run()
  g.player.pos={x:door.x-16,y:door.y}
  for(let i=0;i<30;i++)g.tick(1)
  expect(g.player.pos.x<=door.x-12).toBe(true)
  expect(g.state).toBe('playing')
})
test('damage grace period',()=>{
  const p=new Run().player
  p.hurt(0);p.hurt(1.19)
  expect(p.hp).toBe(2)
  p.hurt(1.21)
  expect(p.hp).toBe(1)
})
test('plates cause defeat and freeze the run',()=>{
  const g=new Run()
  for(let i=0;i<1300;i++)g.tick()
  expect(g.state).toBe('defeat')
  const t=g.time
  g.tick(1)
  expect(g.time).toBe(t)
  expect(g.player.hp).toBe(0)
})
test('NO returns a plate and stuns the attacker',()=>{
  const g=new Run()
  for(let i=0;i<470;i++)g.tick()
  for(let i=0;i<180;i++)g.tick(0,0,false,true)
  expect(g.player.hp).toBe(3)
  expect(g.stunned>g.time).toBe(true)
  expect(g.player.wave.ready<12).toBe(true)
})
test('airborne attacks cross solid counters and can hit a player beyond them',()=>{
  const g=new Run();g.player.pos={x:chair.x,y:168}
  let crossed=false
  for(let i=0;i<600&&g.player.hp===3;i++){
    g.tick()
    if(g.shots.some(s=>s.active&&solid(s.x,s.y)))crossed=true
  }
  expect(crossed).toBe(true)
  expect(g.player.hp).toBe(2)
})
test('collecting items increases pressure and restart resets it',()=>{
  const g=new Run()
  expect(g.pressure).toBe(pressureStages[0])
  for(const [i,item] of items.entries()){
    g.player.pos={x:item.x,y:item.y};g.tick()
    expect(g.pressure).toBe(pressureStages[i+1])
    expect(g.pressure.interval<pressureStages[i].interval).toBe(true)
  }
  expect(g.open).toBe(true)
  expect(new Run().pressure).toBe(pressureStages[0])
})
test('throw types cycle and each has its configured flight speed',()=>{
  const g=new Run();g.player.immune=100
  for(let n=0;n<750;n++)g.tick()
  expect(g.shots.some(s=>s.kind==='socks')).toBe(true)
  expect(g.shots.find(s=>s.kind==='socks')?.speed).toBe(projectileTypes.socks.speed)
  const late=new Run();for(const item of items.slice(0,2))late.found.add(item.id)
  late.player.immune=100
  for(let n=0;n<800;n++)late.tick()
  expect(late.shots.some(s=>s.kind==='iron')).toBe(true)
  expect(late.shots.find(s=>s.kind==='iron')?.speed).toBe(projectileTypes.iron.speed*late.pressure.speedFactor)
})
test('a pickup does not shorten or change an attack already telegraphed',()=>{
 const g=new Run()
 while(!g.aimTarget)g.tick()
 const next=g.next,kind=g.attackKind
 g.player.pos={x:items[0].x,y:items[0].y};g.tick()
 expect(g.next).toBe(next)
 expect(g.attackKind).toBe(kind)
 while(g.time<=next+rules.step)g.tick()
 expect(g.shots.some(s=>s.active&&s.kind===kind)).toBe(true)
})
test('reflected projectiles cross counters and stun, without hurting the player',()=>{
 const g=new Run();g.player.pos={x:chair.x,y:184}
 const s=g.shots[0];Object.assign(s,{active:true,x:chair.x,y:162,vx:0,vy:1,expires:5})
 g.tick(0,0,false,true)
 let crossed=false
 for(let n=0;n<150;n++){g.tick();if(s.active&&s.back&&solid(s.x,s.y))crossed=true}
 expect(crossed).toBe(true)
 expect(g.stunned>g.time).toBe(true)
 expect(g.player.hp).toBe(3)
})
test('third objective triggers a non-damaging rise, then corridor pursuit',()=>{
 const g=new Run();g.player.immune=100
 for(const item of items){g.player.pos={x:item.x,y:item.y};g.tick()}
 expect(g.pursuit.phase).toBe('rising')
 const start=g.pursuit.risingUntil
 while(g.time<start){g.tick();expect(g.pursuit.pos.x).toBe(chair.x);expect(g.pursuit.pos.y).toBe(chair.y)}
 for(let i=0;i<380;i++){
   g.tick();expect(blocked(g.pursuit.pos.x,g.pursuit.pos.y,pursuitRules.halfBody)).toBe(false)
 }
 expect(g.pursuit.phase).toBe('chasing')
 expect(g.pursuit.travel>0).toBe(true)
 expect(g.shots.some(s=>s.born>start&&s.launchLift===pursuitRules.handLift)).toBe(true)
 expect(new Run().pursuit.phase).toBe('seated')
})
test('maze pursuit navigates around obstacles and cannot enter exit safety radius',()=>{
 const enemy=new Pursuit(chair,door)
 enemy.begin(0);enemy.ready(pursuitRules.riseTime)
 const target={x:248,y:168}
 for(let i=0;i<1600;i++){
   enemy.move(target,blocked)
   expect(blocked(enemy.pos.x,enemy.pos.y,pursuitRules.halfBody)).toBe(false)
 }
 expect(Math.hypot(enemy.pos.x-target.x,enemy.pos.y-target.y)<1).toBe(true)
 for(let i=0;i<2200;i++){
   enemy.move(door,blocked)
   expect(blocked(enemy.pos.x,enemy.pos.y,pursuitRules.halfBody)).toBe(false)
   expect(Math.hypot(enemy.pos.x-door.x,enemy.pos.y-door.y)>=pursuitRules.escapeRadius).toBe(true)
 }
 expect(Math.hypot(enemy.pos.x-door.x,enemy.pos.y-door.y)<50).toBe(true)
})
test('NO stuns the pursuing husband once per wave and contact damages without blocking dash',()=>{
 const g=new Run();for(const item of items)g.found.add(item.id)
 g.pursuit.phase='chasing';g.pursuit.pos={x:100,y:120};g.player.pos={x:95,y:120}
 g.tick(0,0,false,true)
 const stun=g.stunned
 expect(stun>g.time).toBe(true)
 for(let i=0;i<30;i++)g.tick()
 expect(g.stunned).toBe(stun)
 expect(g.player.hp).toBe(3)
 g.time=stun+.1;g.pursuit.pos={x:100,y:120};g.player.pos={x:95,y:120};g.tick()
 expect(g.player.hp).toBe(2)
 g.player.immune=0;g.player.pos={x:90,y:120};g.pursuit.pos={x:100,y:120}
 for(let i=0;i<15;i++)g.tick(1,0,i===0)
 expect(g.player.pos.x>100).toBe(true)
 expect(g.player.hp).toBe(2)
})
test('reflected projectiles stun the moving antagonist rather than the empty chair',()=>{
 const g=new Run();for(const item of items)g.found.add(item.id)
 g.pursuit.phase='chasing';g.pursuit.pos={x:184,y:120};g.player.pos={x:160,y:120}
 Object.assign(g.shots[0],{active:true,back:true,x:170,y:120,vx:1,vy:0,expires:5})
 for(let i=0;i<20;i++)g.tick()
 expect(g.stunned>g.time).toBe(true)
 expect(g.player.hp).toBe(3)
})
test('waiting after the exit opens can result in defeat during pursuit',()=>{
 const g=new Run();for(const item of items)g.found.add(item.id)
 g.player.pos={x:items[2].x,y:items[2].y}
 for(let i=0;i<3600&&g.state==='playing';i++)g.tick()
 expect(g.pursuit.phase).toBe('chasing')
 expect(g.state).toBe('defeat')
 expect(g.player.hp).toBe(0)
})
test('collectibles reveal temporary dialogue and restarting clears it',()=>{
 const g=new Run();g.player.pos={...items[0]};g.tick()
 expect(g.dialogue.active(g.time)!=='').toBe(true)
 expect(g.dialogue.active(g.time+3)).toBe('')
 expect(new Run().dialogue.active(0)).toBe('')
})
test('spill interaction is local, one-use, slows pursuit and expires',()=>{
 const g=new Run();const spill=g.spills[0]
 g.tick(0,0,false,false,blocked,true);expect(spill.used).toBe(false)
 g.player.pos={x:spill.x,y:spill.y};g.tick(0,0,false,false,blocked,true)
 expect(spill.used).toBe(false)
 for(const item of items)g.found.add(item.id)
 g.tick(0,0,false,false,blocked,true)
 expect(spill.used).toBe(true)
 const until=spill.until;g.tick(0,0,false,false,blocked,true);expect(spill.until).toBe(until)
 for(const item of items)g.found.add(item.id)
 g.pursuit.phase='chasing';g.pursuit.pos={x:spill.x,y:spill.y};g.player.pos={x:spill.x-32,y:spill.y}
 expect(g.enemySlowed).toBe(true)
 g.next=g.time+10;g.tick()
 expect(Math.abs(g.pursuit.travel-pursuitRules.speed*rules.step*spillRules.speedFactor)<.00001).toBe(true)
 g.time=until;expect(g.enemySlowed).toBe(false)
 expect(new Run().spills[0].used).toBe(false)
})
test('predictive aiming uses actual motion, caps lead distance and stops at walls',()=>{
 const at={x:100,y:120},clear=()=>false
 expect(anticipateTarget(at,{x:0,y:0},clear).x).toBe(100)
 expect(anticipateTarget(at,{x:225,y:0},clear).x).toBe(100+attackRules.maxLead)
 expect(anticipateTarget(at,{x:90,y:0},x=>x>110).x<=110).toBe(true)
 expect(anticipateTarget(at,{x:0,y:-90},clear).y<120).toBe(true)
})
test('burst has two individual windups, then extended recovery; cancellation clears it',()=>{
 const a=new AttackPattern()
 expect(a.begin(['burst'])).toBe('burst')
 const second=a.released(2,1.85,false)
 expect(second).toBe(2+attackRules.burstGap)
 expect(second-2>rules.warning).toBe(true)
 expect(a.followup).toBe(true)
 expect(a.begin(['direct'])).toBe('burst')
 const recovery=a.released(second,1.85,false)
 expect(recovery).toBe(second+attackRules.burstRecovery)
 expect(a.followup).toBe(false)
 expect(a.recoveryUntil).toBe(recovery-rules.warning)
 a.cancel();expect(a.recoveryUntil).toBe(0)
 expect(a.mode).toBe('direct')
})
test('lead locks its predicted destination until release',()=>{
 const g=new Run();g.found.add('diploma');g.player.immune=100
 while(!g.shots.some(s=>s.active))g.tick()
 while(g.time<g.next-rules.warning-rules.step)g.tick()
 g.player.pos={x:300,y:120}
 while(!g.aimTarget)g.tick(1)
 expect(g.attacks.mode).toBe('lead')
 expect(g.aimTarget.x>g.player.pos.x).toBe(true)
 const target=g.aimTarget.x
 for(let n=0;n<20;n++)g.tick(-1)
 expect(g.aimTarget.x).toBe(target)
})
test('a reflected projectile interrupts a pending burst followup',()=>{
 const g=new Run();for(const item of items.slice(0,2))g.found.add(item.id)
 g.player.immune=100
 for(let n=0;n<1800&&!g.attacks.followup;n++)g.tick()
 expect(g.attacks.followup).toBe(true)
 const s=g.shots.find(s=>!s.active)!
 Object.assign(s,{active:true,back:true,x:chair.x-9,y:chair.y,vx:1,vy:0,expires:g.time+2,born:0})
 g.tick()
 expect(g.attacks.followup).toBe(false)
 expect(g.stunned>g.time).toBe(true)
 expect(g.aimTarget).toBe(null)
})

test('cardinal movement covers equal distances with and without dash',()=>{
 for(const dash of [false,true]){
   const distances=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>{
     const g=new Run()
     g.player.pos={x:100,y:100}
     for(let i=0;i<10;i++)g.tick(dx,dy,dash,false,()=>false)
     return g.player.travel
   })
   expect(new Set(distances).size).toBe(1)
 }
})
