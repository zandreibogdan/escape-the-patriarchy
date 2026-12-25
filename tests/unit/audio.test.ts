import {test,expect} from 'vitest'
import {audioSnapshot,audioCues,normalizeMix} from '../../src/game/audio'
import {Run} from '../../src/game/run'
test('ability effects trigger once, on successful activation',()=>{
 const g=new Run()
 const before=audioSnapshot(g)
 g.tick(1,0,true,true)
 expect(audioCues(before,g)).toEqual(expect.arrayContaining(['dash','no']))
 const fresh=audioSnapshot(g)
 g.tick(1,0,true,true)
 expect(audioCues(fresh,g)).not.toContain('dash')
 expect(audioCues(fresh,g)).not.toContain('no')
})
test('plate sound transitions distinguish release and reflection',()=>{
 const g=new Run(),before=audioSnapshot(g)
 const s=g.shots[0]
 s.active=true
 expect(audioCues(before,g)).toContain('throw')
 const launched=audioSnapshot(g)
 s.back=true
 expect(audioCues(launched,g)).toContain('reflect')
 const reflected=audioSnapshot(g)
 s.active=false
 expect(audioCues(reflected,g)).toContain('break')
})
test('idle audio is silent and outcomes play once',()=>{
 const g=new Run(),before=audioSnapshot(g)
 expect(audioCues(before,g)).toEqual([])
 g.state='victory'
 expect(audioCues(before,g)).toContain('victory')
 expect(audioCues(audioSnapshot(g),g)).toEqual([])
})
test('audio mix clamps invalid settings and handles missing storage',()=>{
 expect(normalizeMix({music:2,effects:-1,voices:NaN,muted:true})).toEqual({music:1,effects:0,voices:.8,muted:true})
 expect(normalizeMix(null)).toEqual({music:.45,effects:.75,voices:.8,muted:false})
})
