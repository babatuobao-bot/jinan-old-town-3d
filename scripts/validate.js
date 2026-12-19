import {sites,ensembles} from '../src/sites.js'
import {makeLandmark} from '../src/landmarks.js'
import * as T from 'three'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {tagSurfaces,hasFinish,layers} from '../src/street-surfaces.js'
const surfaces={}
function checkFinish(name,geo){
 assert(hasFinish(name),name)
 const counts=tagSurfaces(geo,name)
 const face=geo.getAttribute('streetFace'),kind=geo.getAttribute('streetKind')
 assert(face.itemSize===2&&kind.itemSize===1&&kind.count===face.count&&kind.array instanceof Uint8Array)
 assert(kind.array.every(k=>k<layers.length))
 assert(face.count===geo.getAttribute('position').count&&face.array.every(Number.isFinite),name)
 assert.equal(Object.values(counts).reduce((a,b)=>a+b),geo.index.count/3)
 const index=geo.index.array
 for(let i=0;i<index.length;i+=3){
  const a=index[i],b=index[i+1],c=index[i+2]
  assert.equal(kind.getX(a),kind.getX(b))
  assert.equal(kind.getX(a),kind.getX(c))
 }
 surfaces[name]=counts
}
const data={}
for(const [id,height] of Object.entries({chaoran:51.7,lixia:9,jiefang:30,dacheng:13.86,wangfu:11.54,...Object.fromEntries(Object.entries(sites).map(([k,v])=>[k,v.height]))})){
 const group=makeLandmark(id)
 const g=group.children[0].geometry
 if(hasFinish(id))checkFinish(id,g)
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 const idx=g.getIndex().array,pts=g.attributes.position
 assert(Math.max(...idx.subarray(0,8000))<pts.count)
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 let degenerate=0
 for(let i=0;i<idx.length;i+=3){
  for(let j=0;j<3;j++)assert(idx[i+j]<pts.count)
  a.fromBufferAttribute(pts,idx[i]);b.fromBufferAttribute(pts,idx[i+1]);c.fromBufferAttribute(pts,idx[i+2])
  if(b.sub(a).cross(c.sub(a)).length()<=2e-8)degenerate++
 }
 const bounds=new T.Box3().setFromObject(group)
 data[id]={height:bounds.max.y-bounds.min.y,triangles:idx.length/3,degenerate}
 if(degenerate)console.error(id,degenerate)
 assert.equal(degenerate,0)
 assert(Math.abs(bounds.min.y)<1e-5&&Math.abs(bounds.max.y-height)<1e-5)
}
console.log(data)
writeFileSync('audit/landmark-checks.json',JSON.stringify(data,null,2))

// Check which samples lie in the browsable area, separate from the skyline.
import {makeBoundary,views} from '../src/navigation.js'
import {sights} from '../src/sights.js'
for(const [name] of views.slice(0,36))assert(sights[name]?.length>=15,name)
import {readFileSync} from 'node:fs'
const city=JSON.parse(readFileSync('data/scene.json','utf8'))
const {inside,restrict}=makeBoundary(city.navigationRing)
for(const [name,x,z] of [...views,...city.places])assert(inside(x,z),name)
for(const name of ['趵突泉','五龙潭','白石泉','黑虎泉','起凤桥','泉城路','宽厚里','济南恒隆广场','贵和购物中心','世茂国际广场','金家大院','浙闽会馆','曲水亭街','芙蓉街','珍珠泉'])assert(city.places.some(p=>p[0]===name),name)
for(const [x,z] of Object.values(city.landmarks))assert(inside(x,z))
globalThis.innerWidth=1440
globalThis.innerHeight=900
for(let x=-1800;x<=1800;x+=50)for(let z=-1600;z<=1600;z+=50){
 const [a,b]=restrict([x,z,4,120,28,0])
 assert(inside(a,b))
 if(inside(x,z))assert(x===a&&z===b)
}
const stats={scope:'inside navigation boundary, footprint outer-ring centroids',height:{},footprint:{},total:0}
for(const [p,h,t,src,ht] of city.buildings){
 const r=p[0]
 let x=0,z=0,a=0
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2){
  const cross=r[j]*r[i+1]-r[i]*r[j+1]
  x+=(r[j]+r[i])*cross
  z+=(r[j+1]+r[i+1])*cross
  a+=cross
 }
 if(!inside(x/(3*a),z/(3*a)))continue
 stats.total++
 stats.height[ht]=(stats.height[ht]||0)+1
 stats.footprint[src]=(stats.footprint[src]||0)+1
}
stats.trees=city.trees.filter(([x,z])=>inside(x,z)).length
stats.springs=city.springs.filter(([,x,z])=>inside(x,z)).length
console.log(stats)
writeFileSync('audit/core.json',JSON.stringify(stats,null,2))

// Reuse the production batches and the picking ranges, including roof trim.
// Heights refer to the rendered maximum above the common ground plane.
import {buildingBatches} from '../src/architecture.js'
const {walls,roof,trim,concrete,segments,custom,counts:facades}=buildingBatches(city)
const count=city.buildings.length
const tops=new Float64Array(count).fill(-Infinity), bottoms=new Float64Array(count).fill(Infinity)
const landscapeSample=readFileSync('data/horizon.bin')
assert.equal(landscapeSample.length,401*401*Int16Array.BYTES_PER_ELEMENT)
assert.equal(new Set(city.vernacular).size,city.vernacular.length)
for(const i of city.vernacular){
 const [,h,type,src,,name,district]=city.buildings[i]
 assert(type===1&&h<=9&&src!=='sheet'&&!name&&!district&&!city.roofs[i])
}
const assigned=new Set(city.fronts.map(([i])=>i))
for(const [i,j] of city.doorways){
 assert(city.vernacular.includes(i)&&!assigned.has(i))
 assigned.add(i)
 const r=city.buildings[i][0][0],k=(j+2)%r.length
 assert(Math.hypot(r[j]-r[k],r[j+1]-r[k+1])>=3.5)
}
assert(facades.flat>0&&facades.flat+facades.hips+facades.gables+custom.length+Object.keys(city.roofs).filter(i=>!custom.includes(+i)).length===count)
assert(facades.gables>0&&facades.gables<=city.vernacular.length)
let triangles=0,degenerate=0
for(const [k,batch] of [...walls,roof,trim,concrete].entries()){
 const geo=batch.mesh(batch===trim?null:new T.MeshLambertMaterial()).geometry
 assert.equal(geo.hasAttribute('uv'),batch!==trim)
 for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite))
 const xyz=geo.attributes.position
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3()
 for(let j=0;j<xyz.count;j+=3){
  A.fromBufferAttribute(xyz,j);B.fromBufferAttribute(xyz,j+1);C.fromBufferAttribute(xyz,j+2)
  if(B.sub(A).cross(C.sub(A)).lengthSq()<1e-18)degenerate++
 }
 let start=0
 for(const [,end,i] of segments.filter(s=>s[0]===k)){
  assert(Number.isInteger(end)&&end>=start&&end*3<=xyz.count)
  for(let j=start*3;j<end*3;j++){
   tops[i]=Math.max(tops[i],xyz.getY(j))
   bottoms[i]=Math.min(bottoms[i],xyz.getY(j))
  }
  start=end
 }
 assert.equal(start*3,xyz.count)
 triangles+=start
}
assert.equal(degenerate,0)
assert.equal(custom.length,7)
const maxError=Math.max(...city.buildings.map((b,i)=>custom.includes(i)?0:Math.abs(tops[i]-b[1])))
assert(maxError<.00002)
assert(bottoms.every((v,i)=>custom.includes(i)?v===Infinity:v===0))
const check={scope:'including background',buildings:count,custom:custom.map(i=>city.buildings[i][5]),triangles,degenerate,doorways:city.doorways.length,vernacular:city.vernacular.length,facades,maxHeightError_m:maxError,grounded:bottoms.filter(v=>v===0).length}
console.log(check)
writeFileSync('audit/roof-heights.json',JSON.stringify(check,null,2))

// Verify every searchable destination in the same order the app registers it.
import {indexPlaces} from '../src/catalogue.js'
import {streetscape} from '../src/paving.js'
import {Timber} from '../src/landmarks.js'
import {elevations,doorBay} from '../src/lanes.js'
import {nightMarket} from '../src/bazaar.js'
import {nearby} from '../src/nearby.js'
const points=indexPlaces(city)
const localStats={origins:0,checks:0,maxRadius:0,maxJump:0,distant:0}
for(const [i,place] of points.entries()){
 const circuit=nearby(points,place.id)
 if(place.id<36+parkViews.length){assert.equal(circuit,'');continue}
 localStats.origins++
 assert(circuit.anchor===i+1&&new Set(circuit.stops).size===9&&circuit.stops[0]===place.id)
 assert.equal(nearby(points,place.id,-1),circuit)
 const dist=q=>Math.hypot(q.x-place.x,q.z-place.z)
 const radii=points.filter(p=>p.id!==place.id&&p.id>=36+parkViews.length&&p.type!=='地图定位').map(dist).sort((a,b)=>a-b)
 assert.deepEqual(circuit.rows.slice(1).map(dist).sort((a,b)=>a-b),radii.slice(0,8))
 for(const [k,id] of circuit.stops.entries()){
  const p=circuit.rows[k],q=circuit.rows[(k+1)%9]
  assert.equal(nearby(points,id,circuit.anchor),circuit)
  assert.equal(views[id][0],p.name)
  const d=Math.hypot(q.x-p.x,q.z-p.z)
  localStats.checks++
  localStats.maxRadius=Math.max(localStats.maxRadius,Math.round(dist(p)))
  localStats.maxJump=Math.max(localStats.maxJump,Math.round(d))
  if(d>500)localStats.distant++
 }
}
writeFileSync('audit/nearby.json',JSON.stringify(localStats,null,2)+'\n')
assert.equal(points.length,621)
assert.deepEqual(points.slice(605,607).map(p=>p.name),['西城根街44号门楼','鞭指巷35号门楼'])
assert.equal(city.features.length,points.length)
const f=elevations(city).children[0].geometry
checkFinish('fronts',f)
for(const a of Object.values(f.attributes))assert(a.array.every(Number.isFinite))
for(const i of f.index.array)assert(i<f.attributes.position.count)
const va=new T.Vector3(),vb=new T.Vector3(),vc=new T.Vector3()
for(let i=0;i<f.index.count;i+=3){
 va.fromBufferAttribute(f.attributes.position,f.index.getX(i))
 vb.fromBufferAttribute(f.attributes.position,f.index.getX(i+1))
 vc.fromBufferAttribute(f.attributes.position,f.index.getX(i+2))
 assert(vb.sub(va).cross(vc.sub(va)).length()>2e-8)
}
for(const [i,j] of city.fronts)assert(city.buildings[i][0][0].length>j+1)
for(const [i,item] of city.features.entries()){
 assert(item.kind===points[i].type && item.original)
 assert(item.detail.length)
 if(item.kind==='独立模型')assert(city.landmarks[points[i].origin.slice(6)])
 if(item.related)assert(points.some(p=>p.name===item.related),item.related)
}

const review={views:points.length,modeled:0,frontageTriangles:f.index.count/3,parkGeometry:{},streetGeometry:{}}
// At street level the target may be above the eye, e.g. a high shop sign.
function validStreetPose(y,r,pitch){
 return pitch>=-35&&pitch<89&&r>=1.6&&y+r*Math.sin(pitch*Math.PI/180)>.67
}
for(const place of points){
 const [,x,z,y,r,pitch,theta]=views[place.id]
 // Identically named features can occur in different parks. Do not let an
 // extra camera hijack an index row on the other side of the city.
 if(36<=place.id&&place.id<36+parkViews.length){
  const anchor=city.places[points.indexOf(place)]
  assert(Math.hypot(anchor[1]-x,anchor[2]-z)<40,place.name)
 }
 assert([x,z,y,r,pitch,theta].every(Number.isFinite))
 assert(inside(x,z),place.name)
 assert(place.record.eastBank||streetView(place.id)||nearWater(place.id)?validStreetPose(y,r,pitch):r>=5&&pitch>0&&pitch<=90,place.name)
 if(place.model)review.modeled++
}
assert.equal(review.modeled,Object.keys(city.landmarks).length)
assert.equal(points.filter(p=>p.record.eastBank).length,22)
assert.equal(new Set(city.eastBank.map(([i,j])=>i+'/'+j)).size,24)
const fronts=JSON.parse(readFileSync('data/baihua.json'))
for(const [k,[i,j,style]] of city.eastBank.entries()){
 const [[ring]]=city.buildings[i],next=(j+2)%ring.length
 assert.deepEqual([ring[j],ring[j+1],ring[next],ring[next+1]],fronts[k].edge)
 assert.equal(style,fronts[k].style)
 const spot=points.find(p=>p.name===fronts[k].name)
 assert(spot.record.eastBank&&spot.record.story&&spot.record.sources.length)
 assert((spot.record.blocks||[spot.record.block]).includes(i))
}
// Cast five eye-level rays out from each doorway. Include the dedicated
// street meshes which are absent from the map footprint clearance test.
const approaches=city.doorways.flatMap(([i,j])=>{
 const p=city.buildings[i][0][0],k=(j+2)%p.length
 const [x,z,a]=doorBay(p,j)
 assert(Math.min(Math.hypot(x-p[j],z-p[j+1]),Math.hypot(x-p[k],z-p[k+1]))>1.23)
 const c=Math.cos(a),s=Math.sin(a)
 return [-1,-.5,0,.5,1].map(u=>[i,new T.Raycaster(new T.Vector3(x+c*u,1.4,z-s*u),new T.Vector3(s,0,c),.001,2)])
})
review.doorwaySightLines=approaches.length
for(const [name,make] of Object.entries({...ensembles,market:nightMarket,square:streetscape})){
 const part=new Timber()
 make(part,city)
 assert(part.vertices.every(n=>Number.isFinite(n)&&Math.abs(n)<5000),name+' has a vertex outside the city envelope')
 assert(part.uv.every(Number.isFinite))
 assert(part.index.every(i=>i<part.vertices.length/3))
 const [a,b,c]=[0,1,2].map(()=>new T.Vector3())
 let zeros=0
 for(let i=0;i<part.index.length;i+=3){
  a.fromArray(part.vertices,part.index[i]*3)
  b.fromArray(part.vertices,part.index[i+1]*3)
  c.fromArray(part.vertices,part.index[i+2]*3)
  if(b.sub(a).cross(c.sub(a)).length()<=2e-8)zeros++
 }
 assert.equal(zeros,0)
 const results=name.endsWith("Park")?review.parkGeometry:review.streetGeometry
 results[name]={triangles:part.index.length/3,degenerate:zeros}
 if(results===review.streetGeometry){
  const group=({market:'bazaar',square:'boulevard'})[name]||name
  const mesh=part.build(group).children[0]
  checkFinish(group,mesh.geometry)
  mesh.position.y=name.endsWith('Walk')?.02:0
  mesh.material.side=T.DoubleSide
  mesh.updateMatrixWorld()
  for(const [id,ray] of approaches)assert.equal(ray.intersectObject(mesh).length,0,'Door '+id+' intersects '+name)
 }
}
const specs=JSON.parse(readFileSync('data/materials/credits.json')).specs
assert.deepEqual(specs.map(m=>m.role),layers.filter(k=>k!=='glass'&&k!=='paint'))
for(const {metres} of specs)assert(metres.length===2&&metres.every(n=>Number.isFinite(n)&&n>0))
for(const key of ['baihuaWalk','waterfrontWalk','kuanhouWalk','quanchengWalk','furongWalk','fronts']){
 for(const layer of ['wood','metal','glass'])assert(surfaces[key][layer]>0,key+' / '+layer)
}
assert(surfaces.boulevard.granite>0)
writeFileSync('audit/street-surfaces.json',JSON.stringify(surfaces,null,2)+'\n')
writeFileSync('audit/scene-checks.json',JSON.stringify(review,null,2)+'\n')

import {routes,parkViews,streetView,nearWater,wellAt} from '../src/park-routes.js'
import {streetEvidence} from '../src/street-evidence.js'
import {moatFish} from '../src/shoal.js'
const supplement=new Set()
const school=new Timber()
school.motion=[]
for(const [key,{name,stops,image}] of Object.entries(routes)){
 assert(stops.includes(image)&&new Set(stops).size===stops.length,name)
 for(const i of stops){
  assert(i>=0&&i<36+parkViews.length)
  const [n,x,z,y,d,pitch,b]=views[i]
  assert(inside(x,z)&&[y,d,pitch,b].every(Number.isFinite)&&(streetView(i)||nearWater(i)?validStreetPose(y,d,pitch):pitch>=5&&d>=5),n)
  if(nearWater(i))assert.deepEqual(restrict([x,z,y,d,pitch,b],true),[x,z,y,d,pitch,b],n)
  if(key==='wells'){
   const yard=wellAt(i),row=city.places[yard.frame-1]
   assert.equal(n,yard.label)
   assert.equal(row[0],n)
   assert.equal(row[4],'model/'+yard.key)
   assert.equal(points[yard.frame-1].id,i)
   assert(yard.sources.length>0&&yard.story.length>18&&yard.description.length>18,n)
   const [X,Z,Y,R,P,A]=yard.detailView
   assert(inside(X,Z)&&validStreetPose(Y,R,P)&&Number.isFinite(A),n)
   assert.deepEqual(restrict(yard.detailView.slice(),true),yard.detailView,n)
   assert(Math.abs(P-pitch)>9,n)
  }
  if(streetView(i)){
   const ref=streetEvidence[n]
   assert(ref&&new URL(ref[0]).protocol==='https:'&&ref[1].length>16,n)
   const pose=views[i].slice(1,7)
   assert.deepEqual(restrict([...pose],true),pose,n)
  }
  if(i>=36)supplement.add(i)
 }
}
assert.equal(supplement.size,parkViews.length)
assert.equal(Object.keys(streetEvidence).length,[...supplement].filter(streetView).length)
writeFileSync('audit/street-sources.json',JSON.stringify(streetEvidence,null,2)+'\n')
const pond=new Timber()
pond.school=school
ensembles.wulongPark(pond)
moatFish(school)
assert(school.motion.length===school.vertices.length/3*4)
assert(school.motion.every(Number.isFinite)&&school.vertices.every(Number.isFinite))
assert(school.index.every(i=>i<school.vertices.length/3))
const routesAudit={routes:Object.fromEntries(Object.entries(routes).map(([k,r])=>[k,r.stops.map(i=>views[i][0])])),
 distinct_cameras:36+parkViews.length,street_stops:Object.values(routes).filter(r=>r.street).reduce((n,r)=>n+r.stops.length,0),
 water_stops:routes.water.stops.length,
 well_stops:routes.wells.stops.length,academy_stops:routes.wenmiao.stops.length,
 park_stops:Object.values(routes).filter(r=>!r.street&&r!==routes.water&&r!==routes.wells&&r!==routes.wenmiao).reduce((n,r)=>n+r.stops.length,0),
 fish_triangles:school.index.length/3,school_vertices:school.motion.length/4}
writeFileSync('audit/itineraries.json',JSON.stringify(routesAudit,null,2)+'\n')

// Check the actual assembled corridor, not just nominal building setbacks.
import {passage,north,south,local,frame} from '../src/furong-axis.js'
import {directory} from '../src/furong-directory.js'
import {runs} from '../src/furong-walk.js'
const lane=new Timber()
ensembles.furongWalk(lane,city)
const laneScene=lane.build('furongWalk')
laneScene.position.y=.02;laneScene.updateMatrixWorld(true)
const collision=[laneScene.children[0]]
for(const [id,[x,z,angle]] of Object.entries(city.landmarks)){
 const [u,d]=local(x,z)
 if(Math.abs(u)>=26||d<=-14||d>=366)continue
 const landmark=makeLandmark(id)
 landmark.position.set(x,.02,z);landmark.rotation.y=angle;landmark.updateMatrixWorld(true)
 collision.push(landmark.children[0])
}
const bounds=passage(collision)
let minGap=Infinity,samples=0
for(let i=south*40;i<=north*40;i++){
 const d=i/40,[a,b]=bounds(d)
 assert(a<0&&b>0,'Walking path closed at '+d)
 assert(Math.abs(local(...frame(.12,d))[1]-d)<1e-9)
 minGap=Math.min(minGap,b-a)
 samples++
}
const sections=runs.reduce((n,r)=>n+(r[5].length||r[5]),0)
const frontage=+runs.reduce((n,r)=>n+r[2]-r[1],0).toFixed(2)
const entries=directory()
for(const row of entries){
 assert(row.name&&row.a<=row.d&&row.d<=row.b&&row.d>=south&&row.d<=north)
 assert(new URL(row.url).protocol==='https:')
}
const walkInfo={from_m:south,to_m:north,collision_samples:samples,min_clear_span_after_body_allowance_m:+minGap.toFixed(3),
 rows:runs.length,bays:sections,frontage_m:frontage,items:entries.length,entries}
assert.deepEqual([runs.length,sections,frontage,entries.length],[49,146,645.9,145])
writeFileSync('audit/furong-directory.json',JSON.stringify(walkInfo,null,2)+'\n')
console.log('Walking path',samples,'samples, minimum passage for camera',minGap)
