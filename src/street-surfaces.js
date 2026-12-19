// Materials on Timber meshes. Texture coordinates for the old artwork and
// emissive signs are independent of the metre coordinates used by the scans.
import * as T from 'three'
import {malls} from './malls.js'
import {retail} from './retail.js'
export const layers=['paint','wood','brick','plaster','stone','metal','paving','asphalt','blocks','glass','granite']
const street=new Set(['baihuaWalk','quanchengWalk','kuanhouWalk','waterfrontWalk','furongWalk','furongMarkerWalk',
 'fronts','bazaar','boulevard','furongquan','furong','kuanhou','qushui','court331','gate44','gate35','path-stone','path-asphalt'])
export const hasFinish=k=>k?.startsWith('academy')||k?.startsWith('yard')||street.has(k)||Object.hasOwn(malls,k)||Object.hasOwn(retail,k)

// Each atlas has its own meanings. Protect the overprinted half-cells on
// Furong Street and the transparent leaf cut-outs in Kuanhouli.
function atlas(k){
 if(k==='quanchengWalk')return [0,9,0,9,9,0,0,0,0,9,0,6,0,5]
 if(k==='kuanhouWalk')return [0,0,2,9,0,0,9,6,0,0,0,0,0,9]
 if(k==='waterfrontWalk')return [0,0,2,9,0,9,0,6]
 if(k==='furongWalk')return [0,0,2,9,9,0,9,6]
 if(Object.hasOwn(malls,k))return [0,9,9,4,9,9]
 if(Object.hasOwn(retail,k))return [0,9,9,4,9]
 if(k==='furongMarkerWalk')return [0,0,4,0,0,0,0,4]
 if(k==='bazaar')return [0,0,2,0,0,0,0,6]
 return [0,0,2,9,0,0,9,6]
}

export function tagSurfaces(geo,name){
 const {position,uv,color,normal}=geo.attributes
 const tags=new Uint8Array(position.count)
 const planes=new Float32Array(position.count*2),ids=new Uint8Array(position.count)
 for(const [key,a,b] of geo.userData.surfaceRanges||[]){
  const kind=layers.indexOf(key)
  if(kind<0||b<a||b>position.count)throw Error(name+' / '+key)
  tags.fill(kind||255,a,b)
 }
 const slots=atlas(name),index=geo.index?.array
 const summary=new Uint32Array(layers.length)
 const count=index?.length??position.count
 const path=name==='path-stone',road=name==='path-asphalt'
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),axis=new T.Vector3(),across=new T.Vector3()
 for(let i=0;i<count;){
  const j=index?index[i]:i
  const quad=index&&index[i+3]===j&&index[i+4]===j+2&&index[i+5]===j+3
  const n=quad?4:3
  i+=quad?6:3
  a.fromBufferAttribute(position,j)
  b.fromBufferAttribute(position,j+1).sub(a)
  c.fromBufferAttribute(position,j+n-1).sub(a)
  const up=Math.abs(normal.getY(j))>.73
  const width=b.length(),height=c.length()
  const u=uv.getX(j)*4,slot=Math.floor(u)+4*(3-Math.floor(uv.getY(j)*4))
  let kind=tags[j]||(path?6:road?7:slots[slot]||0)
  if(!tags[j]&&!path&&!road){
   if(name==='furongWalk'&&slot===3&&u%1>.5)kind=0
   if(slot===0){
    const r=color.getX(j),g=color.getY(j),v=color.getZ(j)
    if(up&&a.y<.21&&width>.35&&height>.21&&v>.055)kind=6
    else if(r>1.26*g&&g>v*.9&&r>.036&&r<.63&&g<.36)kind=1
    else if(r>.48&&g>.42&&v>.29&&width>.5&&height>1.1&&!up)kind=3
    else if(r>.14&&g>.13&&v>.11&&width>.16&&height>.12&&r<.72&&g<r*1.2)kind=4
    else if(Math.max(r,g,v)<.145&&g<=Math.max(r,v)*1.25&&Math.abs(r-v)<.042&&Math.max(width,height)>.08)kind=5
   }
   if(kind===2&&(up||height<.21))kind=4
   if(kind===6&&!up)kind=4
   if(name==='furongquan'&&up&&a.y<.48&&a.y>.34&&kind===4)kind=6
   if(kind===6&&up&&height>1.8&&width>1.8&&name==='boulevard')kind=8
  }
  if(kind===255)kind=0
  summary[kind]+=n===4?2:1
  if(kind===0)continue
  // Project on the actual face, including oblique walls. Coordinates are
  // continuous across adjacent triangles. Wood fibre follows the long edge.
  if(up){
   if(quad)axis.copy(b).setY(0).normalize()
   else axis.set(1,0,0)
   across.set(axis.z,0,-axis.x)
  }else{
   axis.set(normal.getZ(j),0,-normal.getX(j)).normalize()
   across.set(0,1,0)
  }
  const turn=kind===1&&width>height
  for(let p=j;p<j+n;p++){
   a.fromBufferAttribute(position,p)
   const x=axis.dot(a),y=across.dot(a)
   planes[p*2]=turn?-y:x
   planes[p*2+1]=turn?x:y
   ids[p]=kind
  }
 }
 geo.setAttribute('streetFace',new T.BufferAttribute(planes,2))
 geo.setAttribute('streetKind',new T.BufferAttribute(ids,1))
 return Object.fromEntries(layers.map((k,i)=>[k,summary[i]]))
}
