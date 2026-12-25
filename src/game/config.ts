import rawMap from './kitchen.json'
import tallMap from './portrait.json'
export const portrait=typeof document!=='undefined'&&document.documentElement.hasAttribute('data-portrait')
export const pantry={x:120,y:136,left:96,right:144,top:112,bottom:128,reach:26}
export const level = portrait?{
  id:'portrait',map:tallMap,spawn:[4,18],chair:[7,11],door:[7,19],
  items:[{id:'diploma',at:[2,12]},{id:'book',at:[12,12]},{id:'keys',at:[2,3]}],
  spills:[{id:'soap',at:[7,9]}]
}:{
  id: '04-01', map:rawMap, spawn: [2,7], chair: [15,7], door: [28,1],
  items: [{id:'diploma',at:[2,1]}, {id:'book',at:[13,11]}, {id:'keys',at:[28,11]}],
  spills:[{id:'flour',at:[26,7]},{id:'sugar',at:[9,1]}]
}
export const rules = {
  hearts:3, speed:90, immunity:1.2, halfBody:5,
  dashTime:0.15, dashSpeed:2.5, dashCooldown:2,
  waveTime:0.32, radius:64, waveCooldown:8,
  firstThrow:2, interval:2.4, warning:0.65, stun:3,
  lifetime:7, poolSize:8, step:1/120
}

export const projectileTypes={
  plate:{speed:85,radius:5,width:16,height:11},
  socks:{speed:70,radius:4,width:17,height:16},
  iron:{speed:108,radius:5,width:17,height:13}
} as const
export type ProjectileKind=keyof typeof projectileTypes

export const pursuitRules={
  riseTime:1.35, speed:62, halfBody:6, contactRadius:10,
  attackInterval:3.1, escapeRadius:24, directStun:2.1,
  handOffset:15, handLift:15.5
}
export const handRules={seatedOffset:11.6,seatedLift:31.4,followThrough:.065,flightLift:15,settleTime:.46}
export const spillRules={reach:17,radius:20,duration:12,speedFactor:.42}
export type AttackMode='direct'|'lead'|'burst'
export const attackRules={leadTime:.28,maxLead:24,burstGap:1.05,burstRecovery:2.8,mobileBurstRecovery:3.4,mobileRest:.8}

// Every pickup increases pressure, but a windup already in progress never changes.
export const pressureStages:readonly {interval:number;speedFactor:number;pattern:readonly ProjectileKind[];modes:readonly AttackMode[];label:string}[]=[
  {interval:rules.interval,speedFactor:1,pattern:['plate','socks'],modes:['direct'],label:'FIND ALL THREE'},
  {interval:2.1,speedFactor:1.04,pattern:['plate','socks','plate'],modes:['direct','lead'],label:'HE IS GETTING ANGRY'},
  {interval:1.85,speedFactor:1.08,pattern:['plate','iron','socks'],modes:['direct','lead','burst'],label:'HE IS LOSING CONTROL'},
  {interval:1.6,speedFactor:1.12,pattern:['iron','plate','socks','iron'],modes:['direct','burst','lead'],label:'EXIT OPEN - RUN!'}
]

