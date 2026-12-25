import {test,expect} from 'vitest'
import {Run,handAnchor} from '../../src/game/run'
import {rules} from '../../src/game/config'
import {heroinePose,husbandPose,plateVisual} from '../../src/game/animation'

test('running uses all frames and stops on a solid wall',()=>{
 const game=new Run()
 const seen=new Set<string>()
 for(let i=0;i<48;i++){
   game.tick(1)
   seen.add(heroinePose(game).name)
 }
 expect(seen.size).toBe(8)
 for(let i=0;i<120;i++)game.tick(-1)
 const stopped=game.player.travel
 game.tick(-1)
 expect(game.player.travel).toBe(stopped)
 expect(heroinePose(game).name).toBe('idle')
})
test('vertical directions, dash history and restart',()=>{
 const game=new Run()
 game.tick(0,-1)
 expect(heroinePose(game).name).toMatch(/^north/)
 game.tick(0,1)
 expect(heroinePose(game).name).toMatch(/^south/)
 game.tick(1,0,true)
 expect(game.player.trail.length).toBe(1)
 for(let i=0;i<42;i++)game.tick()
 expect(game.player.trail).toHaveLength(0)
 expect(new Run().player.travel).toBe(0)
})
test('attack telegraph, release, hurt and results override idle',()=>{
 const game=new Run()
 expect(husbandPose(game)).toBe('read')
 for(let i=0;i<200;i++)game.tick()
 expect(husbandPose(game)).toBe('windup')
 for(let i=0;i<50;i++)game.tick()
 expect(husbandPose(game)).toBe('throw')
 game.player.hurt(game.time)
 expect(heroinePose(game).name).toBe('hurt')
 game.state='defeat'
 expect(heroinePose(game).name).toBe('down')
 game.state='victory'
 expect(heroinePose(game).name).toBe('cheer')
})
test('reduced motion keeps the hurt pose anchored',()=>{
 const game=new Run()
 game.player.hurt(0,1,0)
 game.time=.1
 expect(heroinePose(game,0,true).dx).toBe(0)
 expect(heroinePose(game).dx).toBeGreaterThan(0)
})
test('the released plate begins at the held plate and settles without teleporting',()=>{
 const game=new Run()
 for(let i=0;i<200;i++)game.tick()
 expect(game.throwLeft).toBe(true)
 expect(game.aimTarget?.x).toBe(40)
 while(!game.shots.some(s=>s.active))game.tick()
 const shot=game.shots.find(s=>s.active)!
 const launch=plateVisual(shot,shot.born)
 expect(launch.x).toBeCloseTo(handAnchor(game.pursuit.pos,true,false).x)
 expect(launch.x).toBe(shot.x)
 expect(launch.rotation).toBe(0)
 expect(game.time).toBe(shot.born)
 expect(launch.y).toBeCloseTo(shot.y-31.4)
 const settled=plateVisual(shot,shot.born+.46)
 expect(settled.x).toBeCloseTo(shot.x)
 expect(settled.y).toBeCloseTo(shot.y-15)
 expect(plateVisual({...shot,back:true},shot.born+.1).x).toBe(plateVisual(shot,shot.born+.1).x)
})
test('right-facing attacks mirror the hand anchor',()=>{
 const game=new Run()
 game.player.pos={x:300,y:120}
 while(!game.shots.some(s=>s.active))game.tick()
 const shot=game.shots.find(s=>s.active)!
 expect(game.throwLeft).toBe(false)
 expect(plateVisual(shot,shot.born).x).toBeCloseTo(handAnchor(game.pursuit.pos,false,false).x)
 const x=shot.x;game.tick()
 expect(Math.abs(shot.x-x)).toBeCloseTo(shot.speed*rules.step)
})
test('moving antagonist releases every projectile at its held anchor without a simulation jump',()=>{
 const g=new Run();g.pursuit.phase='chasing';g.player.immune=100
 g.player.pos={x:300,y:120};g.pursuit.pos={x:280,y:120}
 const kinds=new Set<string>()
 for(let i=0;i<2400&&kinds.size<3;i++){
   if(i===100)g.found.add('diploma')
   if(i===200)g.found.add('book')
   const before=g.aimTarget?handAnchor(g.pursuit.pos,g.throwLeft,true):null
   g.tick()
   const s=g.shots.find(s=>s.active&&s.born===g.time)
   if(s&&before){
     const visual=plateVisual(s,g.time);kinds.add(s.kind)
     expect(visual.x).toBe(before.x);expect(visual.y).toBe(before.y-before.lift);expect(visual.rotation).toBe(0)
   }
 }
 expect(kinds.size).toBe(3)
})

