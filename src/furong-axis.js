// Projected metres from the south gate along OSM way 40190304.
// Positive u is towards the east bank of the street, d increases northwards.
export const yaw=.065142,cos=Math.cos(yaw),sin=Math.sin(yaw)
export const south=-10,north=346
export function frame(u,d){return [-131.75+cos*u-sin*d,594-sin*u-cos*d]}
export function local(x,z){
 x+=131.75;z-=594
 return [x*cos-z*sin,-x*sin-z*cos]
}
const spacing=.05
// Project actual walls, shop counters and street furniture at body height
// into successive cross sections. Keep the connected central passage.
// Rails at open alleys mark the limit of the surveyed section.
export function passage(meshes,snapshot){
 const slices=Math.round((north-south)/spacing)+1
 const left=new Float32Array(slices).fill(-2.48),right=new Float32Array(slices).fill(2.48)
 // The west side opens into Shengfu East Street opposite the shrine.
 for(let i=0;i<slices;i++)if(i*spacing+south>340.5)left[i]=-5.15
 const wall=(u,d,v,e)=>{
  if(d>e){const a=u,b=d;u=v;d=e;v=a;e=b}
  if(d>north||e<south||Math.min(u,v)>2.5||Math.max(u,v)<-5.2)return
  const lo=Math.max(0,Math.floor((d-south)/spacing)),hi=Math.min(slices-1,Math.ceil((e-south)/spacing))
  for(let i=lo;i<=hi;i++){
   const k=Math.max(0,Math.min(1,(south+i*spacing-d)/(e-d||1)))
   const x=u+k*(v-u)
   if(x<0)left[i]=Math.max(left[i],x)
   else right[i]=Math.min(right[i],x)
  }
 }
 for(const obj of meshes){
  const m=obj.matrixWorld.elements
  const geo=obj.geometry,xyz=geo.attributes.position.array,index=geo.index.array
  const a=new Float32Array(xyz.length)
  for(let i=0;i<xyz.length;i+=3){
   const x=m[0]*xyz[i]+m[8]*xyz[i+2]+m[12]+131.75
   const z=m[2]*xyz[i]+m[10]*xyz[i+2]+m[14]-594
   a[i]=x*cos-z*sin;a[i+1]=xyz[i+1]+m[13];a[i+2]=-x*sin-z*cos
  }
  for(let i=0;i<index.length;i+=3){
   const j=3*index[i],k=3*index[i+1],l=3*index[i+2]
   if(Math.min(a[j+1],a[k+1],a[l+1])>1.94||Math.max(a[j+1],a[k+1],a[l+1])<.258)continue
   if(Math.min(a[j],a[k],a[l])>2.5||Math.max(a[j],a[k],a[l])< -5.2)continue
   wall(a[j],a[j+2],a[k],a[k+2])
   wall(a[k],a[k+2],a[l],a[l+2])
   wall(a[l],a[l+2],a[j],a[j+2])
  }
 }
 // Minkowski clearance for a 50 cm wide pedestrian, including the ends
 // of cabinets and the stone bollards at the entrance.
 const L=left.slice(),R=right.slice()
 for(let i=0;i<slices;i++)for(let j=Math.max(0,i-5);j<=Math.min(slices-1,i+5);j++){
  const margin=Math.sqrt(Math.max(0,.0625-((i-j)*spacing)**2))
  L[i]=Math.max(L[i],left[j]+margin)
  R[i]=Math.min(R[i],right[j]-margin)
 }
 snapshot?.(L,R)
 return lookup(L,R)
}
function lookup(L,R){
 const slices=L.length
 return (d)=>{
  const t=Math.max(0,Math.min(slices-1,(d-south)/spacing))
  const i=Math.floor(t),j=Math.ceil(t)
  return [Math.max(L[i],L[j]),Math.min(R[i],R[j])]
 }
}

// Millimetre bounds are rounded toward the centre of the clear passage.
// A phone can use the full collision survey without building all shops.
export function restorePassage(runs){
 const slices=Math.round((north-south)/spacing)+1
 const l=new Float32Array(slices),r=new Float32Array(slices)
 for(let i=0;i<runs.length;i+=3){
  const end=runs[i+3]??slices
  l.fill(runs[i+1]/1000,runs[i],end)
  r.fill(runs[i+2]/1000,runs[i],end)
 }
 return lookup(l,r)
}
