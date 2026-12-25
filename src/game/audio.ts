import type {Run} from './run'
export type Cue='step'|'throw'|'break'|'softLand'|'metalLand'|'dash'|'no'|'reflect'|'hurt'|'pickup'|'unlock'|'victory'|'defeat'
export type AudioMix={music:number,effects:number,voices:number,muted:boolean}
export type AudioAssets=Partial<Record<'music'|'hero'|'husband',string>>
const defaultMix:AudioMix={music:.45,effects:.75,voices:.8,muted:false}
export function normalizeMix(value:unknown):AudioMix{
 const input=value&&typeof value==='object'?value as Partial<AudioMix>:{}
 const volume=(v:unknown,fallback:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(0,Math.min(1,v)):fallback
 return {music:volume(input.music,defaultMix.music),effects:volume(input.effects,defaultMix.effects),voices:volume(input.voices,defaultMix.voices),muted:input.muted===true}
}
const mixKey='etp-audio-mix-v1'
export function audioSnapshot(g:Run){
 return {hp:g.player.hp, travel:g.player.travel, dash:g.player.dash.ready, wave:g.player.wave.ready,
   count:g.found.size,state:g.state, shots:g.shots.map(s=>({active:s.active,back:s.back,born:s.born,kind:s.kind}))}
}
export function audioCues(before:ReturnType<typeof audioSnapshot>,g:Run):Cue[]{
 const after=audioSnapshot(g)
 const result:Cue[]=[]
 if(Math.floor(after.travel/12)>Math.floor(before.travel/12)&&g.player.dash.until<=g.time)result.push('step')
 if(after.dash>before.dash)result.push('dash')
 if(after.wave>before.wave)result.push('no')
 if(after.hp<before.hp)result.push('hurt')
 if(after.count>before.count)result.push(g.open?'unlock':'pickup')
 for(const [i,s] of after.shots.entries()){
   const old=before.shots[i]
   if(s.active&&(!old.active||s.born!==old.born))result.push('throw')
   if(s.active&&s.back&&!old.back)result.push('reflect')
   if(!s.active&&old.active)result.push(old.kind==='socks'?'softLand':old.kind==='iron'?'metalLand':'break')
 }
 if(after.state!==before.state&&after.state!=='playing')result.push(after.state==='victory'?'victory':'defeat')
 return result
}

// Short, non-musical synthesized effects, with no external assets or requests.
export class KitchenAudio {
 private ctx:AudioContext|null=null
 private output:GainNode|null=null
 private mix=normalizeMix(null)
 private tracks:Partial<Record<'music'|'hero'|'husband',HTMLAudioElement>>={}
 private active=true
 private unlocked=false
 private lastDialogue=-Infinity
 constructor(assets:AudioAssets={}){
   try{this.mix=normalizeMix(JSON.parse(localStorage.getItem(mixKey)??'null'))}catch{/* Storage is optional. */}
   for(const name of ['music','hero','husband'] as const){
     const url=assets[name]
     if(!url)continue
     const element=new Audio(url)
     element.preload='auto';element.loop=name==='music'
     this.tracks[name]=element
   }
   this.applyMix()
 }
 get muted(){return this.mix.muted}
 get settings(){return {...this.mix}}
 available(name:keyof AudioAssets){return Boolean(this.tracks[name])}
 private applyMix(){
   if(this.ctx&&this.output)this.output.gain.setTargetAtTime(this.muted?0:.24*this.mix.effects,this.ctx.currentTime,.015)
   for(const [name,track] of Object.entries(this.tracks))track.volume=this.muted?0:name==='music'?this.mix.music:this.mix.voices
   this.syncMusic()
 }
 setMix(update:Partial<AudioMix>){
   this.mix=normalizeMix({...this.mix,...update});this.applyMix()
   try{localStorage.setItem(mixKey,JSON.stringify(this.mix))}catch{/* Storage is optional. */}
 }
 private syncMusic(){
   const track=this.tracks.music
   if(!track)return
   if(!this.active||!this.unlocked||this.muted||this.mix.music===0)track.pause()
   else if(track.paused)void track.play().catch(()=>{})
 }
 setActive(active:boolean){
   if(this.active===active)return
   this.active=active;this.syncMusic()
   if(!active)for(const name of ['hero','husband'] as const)this.tracks[name]?.pause()
 }
 reset(){this.lastDialogue=-Infinity;for(const name of ['hero','husband'] as const){const track=this.tracks[name];if(track){track.pause();track.currentTime=0}}}
 unlock(){
   this.unlocked=true;this.syncMusic()
   try{
     if(!this.ctx){
       this.ctx=new AudioContext()
       this.output=this.ctx.createGain()
       this.output.gain.value=this.muted?0:.24*this.mix.effects
       this.output.connect(this.ctx.destination)
     }
     if(this.ctx.state==='suspended')void this.ctx.resume().catch(()=>{})
   }catch{/* The game remains playable on devices without Web Audio. */}
 }
 toggle(){
   this.setMix({muted:!this.muted})
 }
 silenceHusband(){this.tracks.husband?.pause()}
 play(cue:Cue,allowHusband=true){
   if(!this.active||this.muted||!this.unlocked)return
   if(this.mix.voices>0){
     const name=cue==='no'?'hero':cue==='throw'&&allowHusband?'husband':null
     const track=name?this.tracks[name]:undefined
     if(track&&track.paused&&(name==='hero'||performance.now()-this.lastDialogue>12000)){
       // Prioritize the player's shout over the occasional antagonist quip.
       if(name==='hero')this.tracks.husband?.pause()
       if(name==='husband')this.lastDialogue=performance.now()
       if(name==='hero'||!this.tracks.hero||this.tracks.hero.paused){track.currentTime=0;void track.play().catch(()=>{})}
     }
   }
   const ctx=this.ctx,out=this.output
   if(!ctx||!out||this.mix.effects===0||ctx.state!=='running')return
   const tone=(from:number,to:number,length:number,volume:number,type:OscillatorType='sine',delay=0)=>{
     const at=ctx.currentTime+delay,osc=ctx.createOscillator(),gain=ctx.createGain()
     osc.type=type;osc.frequency.setValueAtTime(from,at)
     osc.frequency.exponentialRampToValueAtTime(Math.max(30,to),at+length)
     gain.gain.setValueAtTime(volume,at);gain.gain.exponentialRampToValueAtTime(.001,at+length)
     osc.connect(gain);gain.connect(out);osc.start(at);osc.stop(at+length)
   }
   const noise=(length:number,volume:number,freq:number)=>{
     const size=Math.ceil(ctx.sampleRate*length),buffer=ctx.createBuffer(1,size,ctx.sampleRate)
     const data=buffer.getChannelData(0)
     for(let i=0;i<size;i++)data[i]=(Math.random()*2-1)*(1-i/size)**2
     const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain()
     src.buffer=buffer;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.8
     gain.gain.value=volume;src.connect(filter);filter.connect(gain);gain.connect(out);src.start()
   }
   switch(cue){
     case 'step':noise(.045,.15,950);tone(120,70,.055,.12);break
     case 'throw':noise(.16,.3,1400);tone(480,160,.13,.18,'triangle');break
     case 'break':noise(.18,.48,3900);tone(1660,810,.16,.15,'triangle');tone(1100,500,.1,.11,'triangle',.04);break
     case 'softLand':noise(.11,.23,450);break
     case 'metalLand':tone(1050,760,.22,.38,'triangle');noise(.12,.25,2400);break
     case 'dash':noise(.17,.5,1000);tone(190,600,.15,.28,'triangle');break
     case 'no':noise(.2,.48,500);tone(420,90,.24,.55,'sawtooth');break
     case 'reflect':tone(710,1600,.14,.4,'triangle');noise(.08,.27,2400);break
     case 'hurt':tone(210,75,.22,.4,'triangle');noise(.09,.25,750);break
     case 'pickup':tone(680,1400,.14,.38,'sine');break
     case 'unlock':noise(.08,.23,2500);tone(560,1900,.24,.4,'triangle',.08);break
     case 'victory':tone(420,1350,.4,.4,'triangle');noise(.16,.18,2200);break
     case 'defeat':tone(280,65,.4,.35,'triangle');break
   }
 }
 close(){for(const track of Object.values(this.tracks))track.pause();this.tracks={};if(this.ctx)void this.ctx.close().catch(()=>{});this.ctx=null;this.output=null}
}
