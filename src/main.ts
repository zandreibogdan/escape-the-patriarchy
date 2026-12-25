/// <reference types="vite/client" />
import Phaser from 'phaser'
import { controller } from './game/controller'
import { level,portrait } from './game/config'
import type {AudioAssets} from './game/audio'
const audioFiles=import.meta.glob<string>('./assets/audio/*.wav',{eager:true,query:'?url',import:'default'})
const audioAssets:AudioAssets={music:audioFiles['./assets/audio/music.wav'],hero:audioFiles['./assets/audio/hero.wav'],husband:audioFiles['./assets/audio/husband.wav']}

const width=portrait?720:1440,height=portrait?1008:810
class Kitchen extends Phaser.Scene {
  private session!:ReturnType<typeof controller>
  private surface!:Phaser.Textures.CanvasTexture
  preload(){
    this.load.image('hero',new URL('./assets/hero.png',import.meta.url).href)
    this.load.image('husband',new URL('./assets/husband.png',import.meta.url).href)
    this.load.image('pursuit',new URL('./assets/pursuit.png',import.meta.url).href)
    this.load.image('props',new URL('./assets/props.png',import.meta.url).href);this.load.image('sheet',new URL('./assets/kitchen.png',import.meta.url).href)}
  create(){
    const map=level.map
    const size=map.tilewidth
    map.layers[0].data.forEach((v,i)=>{
      if(!v)return
      const x=(i%map.width+.5)*size,y=(Math.floor(i/map.width)+.5)*size
      this.physics.add.existing(this.add.zone(x,y,size,size),true)
    })
    this.surface=this.textures.createCanvas('kitchen',width,height)!
    this.add.image(0,0,'kitchen').setOrigin(0)
    this.session=controller(this.surface.canvas,['sheet','props','hero','husband','pursuit'].map(key=>this.textures.get(key).getSourceImage() as HTMLImageElement),(x,y,r)=>
      this.physics.overlapRect(x-r,y-r,2*r,2*r,false,true).length>0,this.game.canvas,audioAssets)
    this.events.once('shutdown',()=>this.session.destroy())
  }
  update(_time:number,delta:number){
    this.session.frame(delta)
    this.surface.refresh()
  }
}
new Phaser.Game({
  type:Phaser.CANVAS, parent:'game', width,height,pixelArt:true,roundPixels:true,
  scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},
  physics:{default:'arcade'},scene:Kitchen,audio:{noAudio:true}
})
