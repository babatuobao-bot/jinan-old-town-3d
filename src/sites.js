// Python reads the same site dictionary to trim building and water polygons.
import {west,westAtlas} from './west.js'
import {east} from './east.js'
import {malls,paintMall} from './malls.js'
import {streets,paintSigns} from './streets.js'
import {plaza} from './plaza.js'
import {pavilions} from './pavilions.js'
import {pearl} from './pearl.js'
import {canal} from './canal.js'
export const sites={...canal,...pearl,...pavilions,...plaza,...west,...east,...malls,...streets}
const cache=new Map()

function paint(source,night,kind){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=kind==='mall'?2048:source.image.width
 const c=canvas.getContext('2d')
 if(kind!=='mall')c.drawImage(source.image,0,0)
 c.scale(canvas.width/2048,canvas.height/2048)
 if(kind==='mall'){
  c.fillStyle=night?'#000':'#fff';c.fillRect(0,0,2048,2048)
  for(let i=1;i<16;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   paintMall(i,c,night);c.restore()
  }
 }else if(kind==='pearl'){
  c.fillStyle=night?'#231706':'#c9bda6';c.fillRect(0,1536,512,512)
  c.fillStyle=night?'#a77831':'#8b3325'
  c.textAlign='center';c.textBaseline='middle';c.translate(256,1536)
  c.scale(2.41,1);c.font='700 144px "Kaiti SC",STKaiti,KaiTi,serif'
  Array.from('珍珠泉').forEach((v,i)=>c.fillText(v,0,i*158+96))
 }else if(kind==='plaza'){
  c.fillStyle=night?'#0063ff':'white';c.fillRect(1024,1536,512,512)
 }else if(kind==='street'){
  paintSigns(c,night)
 }else{
  for(const [i,name,bg,ink] of [[0,'月嘯虎黑','#585958','#233449'],[1,'白石泉','#d3cabc','#1c5440'],[2,'起凤','#444544','#dad5bc']]){
   c.save();c.translate(1536+i%2*256,1536+Math.floor(i/2)*256)
   c.fillStyle=night?'#201705':bg;c.fillRect(0,0,256,256)
   c.fillStyle=night?'#503719':ink
   c.font='bold 132px "Kaiti SC","STKaiti","KaiTi",serif'
   c.textAlign='center';c.textBaseline='middle'
   if(i===1){
    c.scale(1,.54)
    for(let j=0;j<3;j++)c.fillText(name[j],128,86+152*j)
   }else{c.translate(128,128);c.scale(1,1.38);c.fillText(name,0,0,227)}
   c.restore()
  }
 }
 const t=new source.constructor(canvas)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
export function siteMaps(name,day,night){
 const kind=pearl[name]?'pearl':plaza[name]?'plaza':west[name]?'west':east[name]?'east':malls[name]?'mall':streets[name]||name==='fronts'?'street':''
 if(!kind||!day)return [day,night]
 if(!cache.has(kind))cache.set(kind,[day,night].map((src,i)=>kind==='west'?westAtlas(src,!!i):paint(src,!!i,kind)))
 return cache.get(kind)
}
