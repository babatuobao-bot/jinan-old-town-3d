import {passage,local,restorePassage,south,north} from '../src/furong-axis.js'
import {Timber,makeLandmark} from '../src/landmarks.js'
import {ensembles} from '../src/sites.js'
import assert from 'node:assert/strict'

export function bakePassage(city){
 const lane=new Timber(),meshes=[],runs=[]
 ensembles.furongWalk(lane,city)
 function include(group,x=0,z=0,angle=0){
  group.position.set(x,.02,z)
  group.rotation.y=angle
  group.updateMatrixWorld(true)
  group.traverse(o=>{if(o.isMesh&&o.geometry.index)meshes.push(o)})
 }
 include(lane.build('furongWalk'))
 for(const [id,[x,z,angle]] of Object.entries(city.landmarks)){
  const [u,d]=local(x,z)
  if(Math.abs(u)<26&&d> -14&&d<366)include(makeLandmark(id),x,z,angle)
 }
 const bound=passage(meshes,(l,r)=>{
  for(let i=0;i<l.length;i++){
   const a=Math.ceil(l[i]*1000),b=Math.floor(r[i]*1000)
   if(a!==runs.at(-2)||b!==runs.at(-1))runs.push(i,a,b)
  }
 })
 const restored=restorePassage(runs)
 for(let i=south*40;i<=north*40;i++){
  const [l,r]=bound(i/40),[a,b]=restored(i/40)
  assert(l<=a&&a<0&&b>0&&b<=r&&a-l<.00101&&r-b<.00101)
 }
 return runs
}
