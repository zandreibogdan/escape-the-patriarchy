import {test,expect} from 'vitest'
import {Run,validate,door} from '../../src/game/run'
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
