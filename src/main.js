import {streetscape,streetTrees} from './paving.js'
import {swimming} from './shoal.js'
import {springs} from './springs.js'
import * as T from 'three'
import {architecture} from './architecture.js'
import {ensembles} from './sites.js'
import {Timber,makeLandmark} from './landmarks.js'
import {landscape} from './landscape.js'
import {littoral} from './littoral.js'
import {water} from './water.js'
import {sky,featherContext} from './atmosphere.js'
import {prepareGate} from './streets.js'
import {streetFinish} from './furong-finish.js'
import {controls} from './controls.js'

const $=id=>document.getElementById(id)
import {paving as pavedRoutes,greenery,elevations,lamps} from './lanes.js'
import {surfaces} from './surfaces.js'
import {nightMarket} from './bazaar.js'
async function main(){
 const files=JSON.parse($('files').textContent)
 $('files').remove()
 const bytes=b=>{
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(b)
  const raw=atob(b),out=new Uint8Array(raw.length)
  for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
  return out
 }
 const flow=new Blob([bytes(files.scene)]).stream().pipeThrough(new DecompressionStream('gzip'))
 const city=await new Response(flow).json()
 const rgb=new Image()
 rgb.src='data:image/png;base64,'+files.rgb
 await Promise.all([rgb.decode(),prepareGate(files.photos.furong.source)])
 const renderer=new T.WebGLRenderer({canvas:$('city'),antialias:true,alpha:false,powerPreference:'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(42,1,1,20000)
 const air=sky(scene,bytes(files.sky).buffer,new Int16Array(bytes(files.hill).buffer))
 const wind={time:{value:0},breeze:{value:1},sunDir:air.uniforms.direction,sunCol:air.uniforms.sun}
 const garden={...city,trees:city.trees.slice()}
 streetTrees(garden)
 const {base,trees}=landscape(garden,rgb,scene,wind)
 pavedRoutes(city,scene)
 greenery(city,trees)
 littoral(city,trees,wind)
 const paving=new Timber()
 streetscape(paving,city)
 const boulevard=paving.build('boulevard')
 scene.add(boulevard)
 const blocks=architecture(city,scene)
 blocks.materials.push(boulevard.children[0].material)
 featherContext(scene)
 const finish=streetFinish()
 const landmarks={}
 for(const [id,[x,z,angle]] of Object.entries(city.landmarks)){
   const group=makeLandmark(id)
   group.position.set(x,.02,z);group.rotation.y=angle
   if(id==='court331'||id==='furong')finish.finish(group.children[0].material,id)
   landmarks[id]=group;scene.add(group)
 }
 blocks.shops=new T.Group()
 const school=new Timber()
 school.motion=[]
 for(const [name,assemble] of Object.entries(ensembles)){
  const g=new Timber()
  g.school=school
  assemble(g,city)
  const ensemble=g.build(name)
  ensemble.position.y=.02
  if(name==='furongMarkerWalk')finish.finish(ensemble.children[0].material,'rock')
  if(name==='furongWalk')finish.finish(ensemble.children[0].material,'shops')
  if(name==='kuanhouWalk')ensemble.children[0].material.alphaTest=.38
  // Street detailing follows the building and height-source layers.
  if(name.endsWith('Walk'))blocks.shops.add(ensemble)
  else scene.add(ensemble)
  blocks.materials.push(ensemble.children[0].material)
 }

 const market=new Timber()
 nightMarket(market)
 const booths=market.build('bazaar')
 blocks.materials.push(booths.children[0].material)
 blocks.shops.add(booths)
 const facades=elevations(city)
 blocks.shops.add(facades)
 blocks.materials.push(facades.children[0].material)
 scene.add(blocks.shops)
 lamps(city,scene,blocks.materials)
 const lampsMap=surfaces(scene,city,air)
 const lake=water(city,scene,renderer,base,air,wind,lampsMap)
 springs(scene,lake)
 swimming(scene,school,lake)
 delete files.sky;delete files.hill;delete files.scene;delete files.rgb
 const ctx={wind,finish,files,renderer,scene,camera,city,air,base,trees,blocks,landmarks,lake}
 controls(ctx)
 $('loading').remove()
}
main().catch(e=>{
 console.error(e)
 $('loading').innerText='场景加载失败，请用支持 WebGL 2 的新版 Chrome 或 Safari 打开。\n'+e.message
})
