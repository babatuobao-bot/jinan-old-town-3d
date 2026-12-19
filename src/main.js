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
import {readFinishes,streetFinish} from './street-finish.js'
import {controls} from './controls.js'

const $=id=>document.getElementById(id)
import {paving as pavedRoutes,greenery,elevations,lamps} from './lanes.js'
import {surfaces} from './surfaces.js'
import {localDetail} from './mobile.js'
import {nightMarket} from './bazaar.js'
function bytes(b){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(b)
 const raw=atob(b),out=new Uint8Array(raw.length)
 for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i)
 return out
}
async function offline(){
 const files=JSON.parse($('files').textContent)
 $('files').remove()
 const flow=new Blob([bytes(files.scene)]).stream().pipeThrough(new DecompressionStream('gzip'))
 const rgb=new Image()
 rgb.src='data:image/png;base64,'+files.rgb
 const [city]=await Promise.all([new Response(flow).json(),rgb.decode()])
 const data={files,city,rgb,sky:bytes(files.sky).buffer,hill:new Int16Array(bytes(files.hill).buffer),gate:files.photos.furong.source}
 delete files.sky;delete files.hill;delete files.scene;delete files.rgb
 return data
}
// Yield at natural boundaries: a slow device can paint the current stage and
// process input while buildings, attractions and the street atlases are built.
let lastYield=0
async function stage(label){
 const now=performance.now()
 if(label)$('loadText').textContent=label
 if(!label&&now-lastYield<30)return
 if(globalThis.scheduler?.yield)await scheduler.yield()
 else await new Promise(resolve=>setTimeout(resolve,0))
 lastYield=performance.now()
}
async function main(){
 const data=await (window.sceneAssets||offline())
 delete window.sceneAssets
 if(!data)return
 const {files,city,rgb,gate}=data
 $('loadProgress').removeAttribute('value')
 window.markSceneBoot?.()
 await stage('正在准备地形与材质')
 const materials=files.core?{size:files.previewSize,layers:files.street.layers,atlas:data}:files.materials
 const [library]=await Promise.all([readFinishes(materials),prepareGate(gate)])
 delete files.materials
 if(files.core){
  delete materials.atlas;delete data.base;delete data.surface
 }
 const mobile=window.mobileViewer
 const renderer=new T.WebGLRenderer({canvas:$('city'),antialias:!mobile,alpha:false,powerPreference:mobile?'low-power':'high-performance'})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 const scene=new T.Scene()
 const camera=new T.PerspectiveCamera(42,1,1,20000)
 const air=sky(scene,data.sky,data.hill)
 const wind={time:{value:0},breeze:{value:1},sunDir:air.uniforms.direction,sunCol:air.uniforms.sun}
 const garden={...city,trees:mobile?city.trees.filter(([, ,h],i)=>h>=5&&i%2===0):city.trees.slice()}
 streetTrees(garden)
 await stage('正在铺设水系与街巷')
 const {base,trees}=landscape(garden,rgb,scene,wind)
 await stage()
 pavedRoutes(city,scene)
 if(mobile){
  littoral(city,trees,wind)
  await stage('正在建造古城街区')
  const blocks=architecture(city,scene)
  featherContext(scene)
  blocks.shops=new T.Group()
  scene.add(blocks.shops)
  lamps(city,scene,blocks.materials)
  const lake=water(city,scene,renderer,base,air,wind)
  const finish=await streetFinish(scene,renderer,air,library,lake,stage)
  lake.uniforms.lanternMap.value=surfaces(scene,city,air)
  springs(scene,lake)
  const ctx={wind,finish,files,renderer,scene,camera,city,air,base,trees,blocks,landmarks:{},lake}
  ctx.mobile=localDetail(ctx)
  await stage('正在绘制附近景点')
  controls(ctx)
  $('loading').remove()
  return
 }
 greenery(city,trees)
 littoral(city,trees,wind)
 const paving=new Timber()
 streetscape(paving,city)
 const boulevard=paving.build('boulevard')
 scene.add(boulevard)
 await stage('正在建造古城街区')
 const blocks=architecture(city,scene)
 blocks.materials.push(boulevard.children[0].material)
 featherContext(scene)
 const landmarks={}
 for(const [id,[x,z,angle]] of Object.entries(city.landmarks)){
   await stage()
   const group=makeLandmark(id)
   group.position.set(x,.02,z);group.rotation.y=angle
   landmarks[id]=group;scene.add(group)
 }
 blocks.shops=new T.Group()
 const school=new Timber()
 school.motion=[]
 for(const [name,assemble] of Object.entries(ensembles)){
  await stage('正在布置园林与沿街店铺')
  const g=new Timber()
  g.school=school
  assemble(g,city)
  const ensemble=g.build(name)
  ensemble.position.y=.02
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
 await stage()
 const facades=elevations(city)
 blocks.shops.add(facades)
 blocks.materials.push(facades.children[0].material)
 scene.add(blocks.shops)
 lamps(city,scene,blocks.materials)
 const lake=water(city,scene,renderer,base,air,wind)
 await stage('正在计算材质与光影')
 const finish=await streetFinish(scene,renderer,air,library,lake,stage)
 lake.uniforms.lanternMap.value=surfaces(scene,city,air)
 springs(scene,lake)
 swimming(scene,school,lake)
 await stage('正在绘制首屏')
 const ctx={wind,finish,files,renderer,scene,camera,city,air,base,trees,blocks,landmarks,lake}
 controls(ctx)
 $('loading').remove()
}
if(!window.stopScene&&(window.sceneAssets||document.getElementById('files')&&!window.loadFailure))main().catch(e=>{
 console.error(e)
 if(window.mobileViewer&&location.protocol!=='file:')return window.recoverScene()
 $('loadProgress').hidden=true;$('retry').hidden=false
 $('loadText').innerText='场景加载失败，请用支持 WebGL 2 的新版 Chrome 或 Safari 打开。\n'+e.message
})
