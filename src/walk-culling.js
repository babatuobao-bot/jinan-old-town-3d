// On foot, the camera stays on the short north/south Furong corridor. Select
// geometry for a neighbourhood, shared by the eye, shadow and reflection
// cameras. Keep original attributes, materials, face order and pick data for
// the normal tour. Only the active index buffers and instance counts change.
import * as T from 'three'
import {frame,south,north} from './furong-axis.js'

const [gateX,gateZ]=frame(0,south),[endX,endZ]=frame(0,north)
const minimumX=Math.min(gateX,endX)-8,maximumX=Math.max(gateX,endX)+8
// Refresh only after moving 8 m. Padding covers the half-cell diagonal
// and the full width of the path, including movement around the shrine.
const stride=8
const tiledNames=new Set(['furongWalk','fronts','boulevard','quanchengWalk'])

// Reduce terrain tessellation at street height without replacing the skyline
// with a fog wall. All mountain vertices use the same heightfield and normals.
function terrain(mesh){
 const geo=mesh.geometry,original=geo.index
 const {widthSegments:w,heightSegments:h}=geo.parameters
 const step=4,indices=[]
 for(let z=0;z<h;z+=step)for(let x=0;x<w;x+=step){
  const a=z*(w+1)+x,b=a+(w+1)*Math.min(step,h-z),u=Math.min(step,w-x)
  indices.push(a,b,a+u,b,b+u,a+u)
 }
 const coarse=new T.Uint32BufferAttribute(indices,1)
 return {update(){geo.setIndex(coarse)},restore(){geo.setIndex(original)}}
}

function instances(mesh){
 const count=mesh.count,visible=mesh.visible,matrix=mesh.instanceMatrix
 // A direct walk link can reach here before Three computes the full set's
 // bounds. Do not let a small first subset define the city-wide bounds.
 if(!mesh.boundingSphere)mesh.computeBoundingSphere()
 const original=matrix.array.slice()
 const range=mesh.name.startsWith('willow')?180:135
 function update(x,z){
  let n=0
  for(let i=0;i<count*16;i+=16){
   const dx=x-original[i+12],dz=z-original[i+14]
   if(dx*dx+dz*dz>range*range)continue
   matrix.array.set(original.subarray(i,i+16),16*n++)
  }
  if(n)matrix.needsUpdate=true
  mesh.count=n
  mesh.visible=visible&&n>0
 }
 return {update,restore(){
  matrix.array.set(original);matrix.needsUpdate=true
  mesh.count=count;mesh.visible=visible
 }}
}

const span=(a,b,c)=>Math.max(a,b,c)-Math.min(a,b,c)

// Bucket whole triangles into spatial cells. A single active index buffer per
// material avoids trading vertex cost for hundreds of draw calls. Fine street
// fixtures give way to progressively coarser silhouettes along the shop rows.
function tiles(mesh,lane){
 const geo=mesh.geometry,xyz=geo.attributes.position.array
 const original=geo.index,source=original?.array,visible=mesh.visible
 const {start,count}=geo.drawRange
 const n=source?.length??xyz.length/3
 const field=lane?12:48,reach=lane?440:154
 const cells=new Map()
 let total=0
 for(let i=0;i<n;i+=3){
  const a=3*(source?source[i]:i),b=3*(source?source[i+1]:i+1),c=3*(source?source[i+2]:i+2)
  const x=(xyz[a]+xyz[b]+xyz[c])/3,z=(xyz[a+2]+xyz[b+2]+xyz[c+2])/3
  if(x<minimumX-reach-field||x>maximumX+reach+field||z<endZ-reach-field||z>gateZ+reach+field)continue
  let r=reach
  if(lane){
   const size=Math.max(span(xyz[a],xyz[b],xyz[c]),span(xyz[a+1],xyz[b+1],xyz[c+1]),
      span(xyz[a+2],xyz[b+2],xyz[c+2]))
   r=size<.15?38:size<.48?78:size<1.15?140:reach
  }
  const u=Math.floor(x/field),v=Math.floor(z/field)
  const key=(u*256+v)*1024+r
  let tile=cells.get(key)
  if(!tile){
   tile={x:(u+.5)*field,z:(v+.5)*field,r:(r+.71*field+stride)**2,faces:[],active:false}
   cells.set(key,tile)
  }
  tile.faces.push(i)
  total+=3
 }
 const bins=Array.from(cells.values())
 for(const tile of bins)tile.faces=new Uint32Array(tile.faces)
 const index=new T.BufferAttribute(new Uint32Array(total),1).setUsage(T.DynamicDrawUsage)
 function update(x,z){
  let changed=geo.index!==index
  for(const tile of bins){
   const dx=tile.x-x,dz=tile.z-z,active=dx*dx+dz*dz<tile.r
   if(active!==tile.active){changed=true;tile.active=active}
  }
  if(!changed)return
  let k=0
  const out=index.array
  for(const tile of bins){
   if(!tile.active)continue
   const f=tile.faces
   for(let j=0;j<f.length;j++){
    const i=f[j]
    out[k++]=source?source[i]:i
    out[k++]=source?source[i+1]:i+1
    out[k++]=source?source[i+2]:i+2
   }
  }
  mesh.visible=visible&&k>0
  geo.setIndex(index);geo.setDrawRange(0,k)
  if(k){
   index.clearUpdateRanges();index.addUpdateRange(0,k);index.needsUpdate=true
  }
 }
 return {update,restore(){
  mesh.visible=visible
  geo.setIndex(original);geo.setDrawRange(start,count)
 }}
}

function detailed(mesh){
 const visible=mesh.visible
 const geo=mesh.geometry
 if(!geo.boundingBox)geo.computeBoundingBox()
 const box=geo.boundingBox.clone().applyMatrix4(mesh.matrixWorld)
 const range=box.max.y>24?620:165
 return {update(x,z){
  const dx=Math.max(0,box.min.x-x,x-box.max.x)
  const dz=Math.max(0,box.min.z-z,z-box.max.z)
  mesh.visible=visible&&dx*dx+dz*dz<range*range
 },restore(){mesh.visible=visible}}
}

function prepare({scene,blocks,base}){
 scene.updateMatrixWorld(true)
 const rows=[]
 scene.traverse(mesh=>{
  if(!mesh.isMesh||mesh===base||mesh.name.startsWith('tree-'))return
  const geo=mesh.geometry
  if(mesh.isInstancedMesh){
   if(!mesh.instanceColor&&!mesh.morphTexture)rows.push(instances(mesh))
   return
  }
  if(mesh.material.isShaderMaterial){
   if(geo.type==='PlaneGeometry'&&geo.parameters.widthSegments>100)rows.push(terrain(mesh))
   return
  }
  // Keep walls and roofs of the city intact as external context. Only
  // parapets and small mouldings in the building batch are culled.
  if(mesh.parent===blocks.group&&mesh!==blocks.group.children[5])return
  const name=mesh.name||mesh.parent.name
  // These merged meshes use projected metres in x and z. Other objects
  // can have arbitrary local transforms, so use their world bounds.
  if(tiledNames.has(name)||(!geo.index&&geo.attributes.position.count>10000)){
   rows.push(tiles(mesh,name==='furongWalk'))
  }else rows.push(detailed(mesh))
 })
 return rows
}

export function walkCulling(ctx){
 let rows,active=false,last=-Infinity
 return {update(walking,camera){
  if(walking!==active){
   active=walking
   ctx.trees.userData.walkRange=active
   ctx.renderer.shadowMap.needsUpdate=true
   if(!active){
    for(const row of rows)row.restore()
    last=-Infinity
    return
   }
   rows??=prepare(ctx)
  }
  if(!active)return
  const {x,z}=camera.position
  if(Math.abs(z-last)<stride)return
  last=z
  for(const row of rows)row.update(x,z)
 }}
}
