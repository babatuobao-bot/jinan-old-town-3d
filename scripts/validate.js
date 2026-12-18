import {makeLandmark} from '../src/landmarks.js'
import * as T from 'three'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const data={}
for(const [id,height] of Object.entries({chaoran:51.7,lixia:9,jiefang:30,dacheng:13.86,wangfu:11.54})){
 const group=makeLandmark(id)
 const g=group.children[0].geometry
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
 assert.equal(degenerate,0)
 assert(Math.abs(bounds.min.y)<1e-5&&Math.abs(bounds.max.y-height)<1e-5)
}
console.log(data)
writeFileSync('audit/landmark-checks.json',JSON.stringify(data,null,2))

// Check which samples lie in the browsable area, separate from the skyline.
import {makeBoundary,views} from '../src/navigation.js'
import {readFileSync} from 'node:fs'
const city=JSON.parse(readFileSync('data/scene.json','utf8'))
const {inside,restrict}=makeBoundary(city.navigationRing)
for(const [,x,z] of views)assert(inside(x,z))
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
const {walls,roof,trim,segments}=buildingBatches(city)
const count=city.buildings.length
const tops=new Float64Array(count).fill(-Infinity), bottoms=new Float64Array(count).fill(Infinity)
let triangles=0
for(const [k,batch] of [...walls,roof,trim].entries()){
 const geo=batch.mesh().geometry
 for(const attr of Object.values(geo.attributes))assert(attr.array.every(Number.isFinite))
 const xyz=geo.attributes.position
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
const maxError=Math.max(...city.buildings.map((b,i)=>Math.abs(tops[i]-b[1])))
assert(maxError<.00002)
assert(bottoms.every(v=>v===0))
const check={scope:'including background',buildings:count,triangles,maxHeightError_m:maxError,grounded:bottoms.filter(v=>v===0).length}
console.log(check)
writeFileSync('audit/roof-heights.json',JSON.stringify(check,null,2))
