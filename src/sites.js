// Python reads the same site dictionary to trim building and water polygons.
import {west,westAtlas} from './west.js'
import {east} from './east.js'
import {malls,paintMall} from './malls.js'
import {streets,paintSigns} from './streets.js'
import {plaza} from './plaza.js'
import {pavilions} from './pavilions.js'
import {pearl} from './pearl.js'
import {canal} from './canal.js'
import {bridges} from './bridges.js'
import {retail,paintRetail} from './retail.js'
import {gardens,gardensAtlas} from './gardens.js'
import {fountains,fountainAtlas} from './fountains.js'
import {houses} from './houses.js'
import {courts} from './courts.js'
import {academy,academyAtlas} from './academy.js'
import {laneGates,gateAtlas} from './lane-gates.js'
import {memorials,memorialsAtlas} from './memorials.js'
import {wells,wellAtlas} from './wells.js'
import {lotusLight,yuheAtlas} from './lotus-light.js'
import {stones,inscriptionAtlas} from './stones.js'
import {marketAtlas} from './bazaar.js'
import {moatSites,moatAtlas} from './moat-park.js'
import {baotuPark,baotuParkAtlas} from './baotu-park.js'
import {wulongPark,wulongParkAtlas} from './wulong-park.js'
import {lakePark,lakeParkAtlas} from './lake-park.js'
import {furongMarkerWalk,markerAtlas} from './furong-marker.js'
import {furongGround} from './furong-ground.js'
import {furongWalk as frontages,furongAtlas} from './furong-walk.js'
import {quanchengWalk,quanchengWalkAtlas} from './quancheng-walk.js'
import {kuanhouWalk,kuanhouWalkAtlas} from './kuanhou-walk.js'
import {baihuaWalk,baihuaAtlas} from './baihua.js'
import {waterfrontWalk,waterfrontAtlas} from './waterfront-walk.js'
function furongWalk(g,city){
 frontages(g)
 furongGround(g,city)
}
export const ensembles={baihuaWalk,furongMarkerWalk,waterfrontWalk,kuanhouWalk,quanchengWalk,furongWalk,baotuPark,wulongPark,lakePark}
import {springYards} from './spring-yards.js'
import {springAtlas} from './spring-atlas.js'
const parkMaps={baihuaWalk:baihuaAtlas,furongMarkerWalk:markerAtlas,waterfrontWalk:waterfrontAtlas,kuanhouWalk:kuanhouWalkAtlas,quanchengWalk:quanchengWalkAtlas,furongWalk:furongAtlas,baotuPark:baotuParkAtlas,wulongPark:wulongParkAtlas,lakePark:lakeParkAtlas}
export const sites={...moatSites,...stones,...wells,...lotusLight,...memorials,...courts,...houses,...retail,...gardens,...fountains,...bridges,...canal,...pearl,...pavilions,...plaza,...west,...east,...malls,...streets,...springYards,...laneGates,...academy}
const cache=new Map()

function paint(source,night,kind){
 const canvas=document.createElement('canvas')
 const commercial=kind==='mall'||kind==='retail'
 canvas.width=canvas.height=commercial?2048:source.image.width
 const c=canvas.getContext('2d')
 if(!commercial)c.drawImage(source.image,0,0)
 c.scale(canvas.width/2048,canvas.height/2048)
 if(commercial){
  c.fillStyle=night?'#000':'#fff';c.fillRect(0,0,2048,2048)
  for(let i=1;i<16;i++){
   c.save();c.translate(i%4*512,Math.floor(i/4)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   ;(kind==='retail'?paintRetail:paintMall)(i,c,night);c.restore()
  }
 }else if(kind==='pearl'){
  c.fillStyle=night?'#231706':'#c9bda6';c.fillRect(0,1536,512,512)
  c.fillStyle=night?'#a77831':'#8b3325'
  c.textAlign='center';c.textBaseline='middle';c.translate(256,1536)
  c.scale(2.41,1);c.font='700 144px "Kaiti SC",STKaiti,KaiTi,serif'
  Array.from('珍珠泉').forEach((v,i)=>c.fillText(v,0,i*158+96))
 }else if(kind==='plaza'){
  c.fillStyle=night?'#0063ff':'white';c.fillRect(1024,1536,512,512)
 }else if(kind==='street'||kind==='arch'){
  paintSigns(c,night,kind==='arch')
 }else{
  for(const [i,name,bg,ink] of [[0,'月嘯虎黑','#2f363c','#66b8bf'],[1,'白石泉','#d3cabc','#1c5440'],[2,'起凤','#444544','#dad5bc']]){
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
 if(academy[name]&&day){
  if(!cache.has('academy'))cache.set('academy',[academyAtlas(day,false),academyAtlas(night,true)])
  return cache.get('academy')
 }
 if(laneGates[name]&&day){
  if(!cache.has('gates'))cache.set('gates',[gateAtlas(day,false),gateAtlas(night,true)])
  return cache.get('gates')
 }
 const kind=springYards[name]?'yard':parkMaps[name]?name:moatSites[name]?'moat':name==='bazaar'?'bazaar':wells[name]?'well':lotusLight[name]?'yuhe':stones[name]?'stone':memorials[name]?'memorial':retail[name]?'retail':gardens[name]||courts[name]?'garden':fountains[name]?'spring':pearl[name]?'pearl':plaza[name]?'plaza':west[name]?'west':east[name]?'east':malls[name]?'mall':name==='furong'?'arch':streets[name]||name==='fronts'?'street':''
 if(!kind||!day)return [day,night]
 const atlas=parkMaps[kind]||{yard:springAtlas,moat:moatAtlas,yuhe:yuheAtlas,well:wellAtlas,bazaar:marketAtlas,stone:inscriptionAtlas,memorial:memorialsAtlas,west:westAtlas,garden:gardensAtlas,spring:fountainAtlas}[kind]
 if(!cache.has(kind))cache.set(kind,[day,night].map((src,i)=>atlas?atlas(src,!!i):paint(src,!!i,kind)))
 return cache.get(kind)
}
