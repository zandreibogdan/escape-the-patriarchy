// Each source is a square grid. Trim the key colour once, before the clock starts.
const frames=['stride','step','idle','husband','diploma','book','keys','plate','counter','stove','sink','exit','window','fridge','mixer','plant'] as const
export const propsList=['jar','apples','dishes','cake','flowers','vine','clock','pans','toast','salt','pot','bread','single','oven','heart','alert']
export const heroineFrames=['run0','run1','run2','run3','run4','run5','run6','run7','south0','south1','north0','north1','blink','hurt','cheer','down']
export const husbandFrames=['read','windup','throw','dizzy']
export const pursuitFrames=['emptyChair','rise','stand','lean','chaseRight0','chaseRight1','chaseRight2','chaseRight3','chaseSouth0','chaseSouth1','chaseSouth2','chaseSouth3','chaseNorth0','chaseNorth1','chaseNorth2','chaseNorth3']
export type Sheet=Record<string,HTMLCanvasElement>

// Original temporary low-resolution sprites. Keep them separate from combat rules.
export function householdProjectiles():Sheet{
 const palette:Record<string,string>={k:'#32182d',w:'#fff0cc',h:'#fffaf0',b:'#458eaa',d:'#29627a',r:'#bd3c50',p:'#e98981',s:'#94a5aa',g:'#52626c',t:'#d9e8d9',m:'#a34244'}
 const pixel=(rows:string[])=>{
   const canvas=document.createElement('canvas');canvas.width=Math.max(...rows.map(r=>r.length));canvas.height=rows.length
   const ctx=canvas.getContext('2d')!
   rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(palette[ch]){ctx.fillStyle=palette[ch];ctx.fillRect(x,y,1,1)}}))
   return canvas
 }
 return {
   socks:pixel([
    '..kkkkkkk......','..khhhhhk......','..krrrrrk......','..kwwwwwk......','..krrrrrk......','..kwwwwdk......','..kwwwwdk......','..kwwwwdk......','..kwwwwdk......','..kbbwwwkkkk...','..kbbwwwwwwwk..','..kbbwwwwwrrrk.','...kwwwwwwrrrk.','....kkkkkkkkk..'
   ]),
   sack:pixel([
    '....kkkkkk....','....khhhhk....','....krrrrk....','....kkkkkk....',
    '...khhhhhwk...','..khhhhhwwwk..','.khhtttttwwsk.','.khtttbbttwsk.',
    '.khttbbbbttsk.','.khtbbbbbbtsk.','.khtbhbbbbtsk.','.khtdbbbbdtsk.',
    '.khttddddttsk.','.khttttttttsk.','.kwwwwwwwwwsk.','..kssssssssk..','...kkkkkkkk...'
   ]),
   iron:pixel([
    '.....kkkkkk.....','....krrrrrrk....','....krkkkkrk....','....krk..krk....','...kkkkkkkkkk...','..khhhhhhttttk..','..khhhhtttsssk..','.khhhtttsssggk..','.khhtttssggggk..','khhtttssgggggk..','kssssssssssssk..','kkkkkkkkkkkkkk..'
   ])
 }
}

export function emptyWindup(held:HTMLCanvasElement){
 const canvas=document.createElement('canvas');canvas.width=held.width;canvas.height=held.height
 const c=canvas.getContext('2d')!;c.drawImage(held,0,0)
 // Remove only the floral plate from the fixed 627px cell. The raised hand stays intact.
 c.save();c.scale(held.width/627,held.height/627);c.globalCompositeOperation='destination-out'
 c.beginPath();c.moveTo(98,30);c.lineTo(279,30);c.lineTo(279,144);c.lineTo(230,161);c.lineTo(206,147);c.lineTo(181,147);c.lineTo(165,170);c.lineTo(98,173);c.closePath();c.fill();c.restore()
 return canvas
}
export function prepareSheet(image:HTMLImageElement,keys:readonly string[]=frames):Sheet{
 const result:Sheet={}
 const cols=Math.sqrt(keys.length)
 const size=Math.floor(image.naturalWidth/cols)
 for(const [i,name] of keys.entries()){
   const cell=document.createElement('canvas')
   cell.width=cell.height=size
   const c=cell.getContext('2d')!
   c.drawImage(image,-Math.round((i%cols)*image.width/cols),-Math.round(Math.floor(i/cols)*image.height/cols))
   if(name==='salt') c.clearRect(0,0,size,12)
   const pixels=c.getImageData(0,0,size,size),data=pixels.data
   let x0=size,y0=size,x1=0,y1=0
   for(let j=0;j<data.length;j+=4){
     const key=Math.min(data[j],data[j+2])-data[j+1]
     if(key>65&&data[j+2]>110){data[j+3]=0;continue}
     const x=(j/4)%size,y=Math.floor(j/4/size)
     x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
   }
   if(x1<=x0||y1<=y0)throw Error('Missing sprite '+name)
   c.putImageData(pixels,0,0)
   // The seated poses share a fixed cell anchor, including the space for raised arms.
   // Trimming them independently would change the scale and position of the chair.
   if(husbandFrames.includes(name)){
     result[name]=cell
     continue
   }
   const frame=document.createElement('canvas')
   frame.width=x1-x0+1;frame.height=y1-y0+1
   frame.getContext('2d')!.drawImage(cell,-x0,-y0)
   result[name]=frame
 }
 return result
}
