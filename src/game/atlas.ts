// The source is a 4 x 4 sheet. Trim the key colour once, before the clock starts.
const frames=['stride','step','idle','husband','diploma','book','keys','plate','counter','stove','sink','exit','window','fridge','mixer','plant'] as const
export const propsList=['jar','apples','dishes','cake','flowers','vine','clock','pans','toast','salt','pot','bread','single','oven','heart','alert']
export type Sheet=Record<string,HTMLCanvasElement>
export function prepareSheet(image:HTMLImageElement,keys:readonly string[]=frames):Sheet{
 const result:Sheet={}
 const size=Math.floor(image.naturalWidth/4)
 for(const [i,name] of keys.entries()){
   const cell=document.createElement('canvas')
   cell.width=cell.height=size
   const c=cell.getContext('2d')!
   c.drawImage(image,-Math.round((i%4)*image.width/4),-Math.round(Math.floor(i/4)*image.height/4))
   if(name==='salt') c.clearRect(0,0,size,12)
   const pixels=c.getImageData(0,0,size,size),data=pixels.data
   let x0=size,y0=size,x1=0,y1=0
   for(let j=0;j<data.length;j+=4){
     const key=Math.min(data[j],data[j+2])-data[j+1]
     if(key>65&&data[j+2]>110){data[j+3]=0;continue}
     const x=(j/4)%size,y=Math.floor(j/4/size)
     x0=Math.min(x,x0);x1=Math.max(x,x1);y0=Math.min(y,y0);y1=Math.max(y,y1)
   }
   c.putImageData(pixels,0,0)
   const frame=document.createElement('canvas')
   frame.width=x1-x0+1;frame.height=y1-y0+1
   frame.getContext('2d')!.drawImage(cell,-x0,-y0)
   result[name]=frame
 }
 return result
}
