import {Timber,makeLandmark} from './landmarks.js'
import {ensembles} from './sites.js'
import {nightMarket} from './bazaar.js'
import {streetscape} from './paving.js'
import {shoreline} from './landscape.js'
import {elevations} from './lanes.js'
import {views} from './navigation.js'

// Reject distant faces before allocating any vertex/index arrays. Keep
// positions, opening sizes and UVs of the original metre-scale buildings.
class LocalTimber extends Timber{
 constructor(x,z,radius){
  super()
  this.x=x;this.z=z;this.radius=radius
 }
 outside(x,z,extra=0){
  return Math.abs(x-this.x)>this.radius+extra||Math.abs(z-this.z)>this.radius+extra
 }
 near(p){
  const m=this.matrix.elements
  return !this.outside(m[0]*p[0]+m[8]*p[2]+m[12],m[2]*p[0]+m[10]*p[2]+m[14])
 }
 quad(a,b,c,d,...rest){
  if(this.near(a)||this.near(b)||this.near(c)||this.near(d))super.quad(a,b,c,d,...rest)
 }
 triangle(a,b,c,...rest){
  if(this.near(a)||this.near(b)||this.near(c))super.triangle(a,b,c,...rest)
 }
}

const regions={
 baihuaWalk:[19,-170,104,-19],
 furongMarkerWalk:[-174,329,-154,360],
 furongWalk:[-185,213,-81,629],
 kuanhouWalk:[420,583,858,884],
 waterfrontWalk:[-202,-212,133,259],
 quanchengWalk:[-729,414,830,815],
 baotuPark:[-1040,714,-581,1280],
 wulongPark:[-1123,188,-672,700],
 lakePark:[-820,-1115,897,-89]
}
const skyline=['chaoran','jiefang','quanbiao','lixia','dacheng']
const malls=['henglong','guihe','shimao']
// Inverse of the model's translation and Y rotation. Use the nearest point
// of the oriented footprint, including projecting eaves and connecting spans.
export function landmarkDistance(x,z,[a,b,angle],[l,t,r,bottom]){
 const c=Math.cos(angle),s=Math.sin(angle)
 const u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c
 return Math.hypot(Math.max(0,l-u,u-r),Math.max(0,t-v,v-bottom))
}
export function localDetail(ctx){
 const {city,scene,blocks,landmarks,trees,finish,renderer}=ctx
 const anchors=Object.entries(city.landmarks)
 const detail=new Set()
 let last
 function remove(group){
  group.removeFromParent()
  group.traverse(o=>{
   if(!o.isMesh)return
   const i=blocks.materials.indexOf(o.material)
   if(i>=0)blocks.materials.splice(i,1)
   o.geometry.dispose()
   // Atlases can be shared by other landmarks. Keep their small cached
   // images, but remove the geometry and material of every evicted batch.
   o.material.dispose()
  })
 }
 function update({x,z},id,time,walk,distance){
  const wide=distance>360
  if(last&&last.id===id&&last.wide===wide&&last.walk===walk&&
    Math.hypot(last.x-x,last.z-z)<(wide?120:32))return
  last={x,z,id,walk,wide}
  trees.userData.walkRange=walk
  const focus=ctx.places.find(p=>p.id===id&&p.origin.startsWith('model/'))?.origin.slice(6)
  const range=wide?550:Math.min(275,Math.max(108,distance*1.5))
  const nearby=anchors.map(([key,pose])=>[key,landmarkDistance(x,z,pose,ctx.files.footprints[key])])
    .filter(([,d])=>d<=range).sort((a,b)=>a[1]-b[1]).slice(0,wide?24:18)
  const keep=new Set([...skyline,...nearby.map(([key])=>key)])
  // A close-up across town does not need all three retail centres.
  // Keep them beyond the nearest-18 cap along Quancheng Road.
  for(const key of malls){
   if(wide||landmarkDistance(x,z,city.landmarks[key],ctx.files.footprints[key])<Math.max(340,distance*3))keep.add(key)
  }
  if(focus&&city.landmarks[focus])keep.add(focus)
  const preset=views[id]?.[8]
  if(city.landmarks[preset])keep.add(preset)
  for(const [key,group] of Object.entries(landmarks)){
   if(keep.has(key))continue
   remove(group);delete landmarks[key]
  }
  for(const group of detail)remove(group)
  detail.clear()
  for(const key of keep){
   if(landmarks[key])continue
   const group=makeLandmark(key),[a,b,angle]=city.landmarks[key]
   group.position.set(a,.02,b);group.rotation.y=angle
   group.children[0].material.emissiveIntensity=[0,.18,1][time]
   group.traverse(finish.prepare)
   landmarks[key]=group
   scene.add(group)
  }
  if(!wide){
   const rim=shoreline(city,scene,{x,z})
   if(rim)detail.add(rim)
   function add(group,street){
    const mesh=group.children[0]
    if(!mesh.geometry.index.count){remove(group);return}
    group.position.y=.02
    if(group.name==='kuanhouWalk')mesh.material.alphaTest=.38
    mesh.material.emissiveIntensity=[0,.12,.72][time]
    blocks.materials.push(mesh.material)
    group.traverse(finish.prepare)
    detail.add(group)
    const parent=street?blocks.shops:scene
    parent.add(group)
   }
   function draw(name,build,radius,street){
    const g=name==='furongMarkerWalk'?new Timber():new LocalTimber(x,z,radius)
    build(g,city)
    if(g.index.length)add(g.build(name),street)
   }
   const radius=walk?64:78
   for(const [name,[l,t,r,b]] of Object.entries(regions)){
    const street=name.endsWith('Walk'),margin=street?radius:135
    if(x<l-margin||x>r+margin||z<t-margin||z>b+margin)continue
    draw(name,ensembles[name],margin,street)
   }
   if(z>345)draw('boulevard',streetscape,105,false)
   if(z>320)draw('bazaar',nightMarket,radius,true)
   add(elevations(city,new LocalTimber(x,z,radius)),true)
  }
  renderer.shadowMap.needsUpdate=true
  finish.invalidate()
 }
 return {update}
}
