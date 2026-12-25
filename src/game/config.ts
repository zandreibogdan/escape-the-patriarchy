import rawMap from './kitchen.json'
export const level = {
  id: '04-01', map:rawMap, spawn: [2,7], chair: [15,7], door: [28,1],
  items: [{id:'diploma',at:[2,1]}, {id:'book',at:[13,11]}, {id:'keys',at:[28,11]}]
}
export const rules = {
  hearts:3, speed:90, immunity:1.2, halfBody:5,
  dashTime:0.15, dashSpeed:2.5, dashCooldown:2,
  waveTime:0.32, radius:64, waveCooldown:8,
  firstThrow:2, interval:2.4, warning:0.65, stun:3,
  plateSpeed:85, lifetime:6, poolSize:5, step:1/120
}

