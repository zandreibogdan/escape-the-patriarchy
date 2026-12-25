export const pickupDialogue:Readonly<Record<string,string>>={
 diploma:'WHAT DO YOU NEED THAT FOR?',
 book:'THAT MONEY IS NOT YOURS!',
 keys:'WHERE ARE YOU GOING?'
}
export const chaseDialogue='COME BACK HERE!'
export const attackDialogue={lead:'I KNOW YOUR TRICKS!',burst:'YOU WILL LISTEN TO ME!'}
export const dialogueDuration=2.8

export class Dialogue {
 text=''
 until=0
 private spoken=new Set<string>()
 show(text:string,t:number){this.text=text;this.until=t+dialogueDuration}
 once(text:string,t:number){if(!this.active(t)&&!this.spoken.has(text)){this.spoken.add(text);this.show(text,t)}}
 active(t:number){return t<this.until?this.text:''}
}
