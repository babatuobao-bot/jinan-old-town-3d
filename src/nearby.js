import {parkViews} from './park-routes.js'

// Stable place numbers are independent of the supplemental camera count.
// The route follows the scene, never the visitor's physical location.
const cache=new WeakMap()
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function nearby(places,id,anchor=0){
 const first=36+parkViews.length
 if(id<first)return ''
 let tours=cache.get(places)
 if(!tours)cache.set(places,tours=new Map())
 function tour(frame){
  if(tours.has(frame))return tours.get(frame)
  const origin=places[frame-1]
  if(!origin||origin.id<first)return
  const pool=[],seen=new Set([origin.id])
  for(const p of places){
   if(p.id<first||p.type==='地图定位'||seen.has(p.id))continue
   seen.add(p.id)
   pool.push({p,d:distance(origin,p)})
  }
  // Select the eight closest destinations, then reduce crossings in
  // the camera loop. These are direct distances, not pedestrian directions.
  const rows=[origin,...pool.sort((a,b)=>a.d-b.d).slice(0,8).map(v=>v.p)]
  const n=rows.length
  for(let pass=0;pass<n;pass++){
   let changed=false
   for(let i=1;i<n-1;i++)for(let j=i+1;j<n;j++){
    const a=rows[i-1],b=rows[i],c=rows[j],d=rows[(j+1)%n]
    if(distance(a,c)+distance(b,d)+.01>=distance(a,b)+distance(c,d))continue
    rows.splice(i,j-i+1,...rows.slice(i,j+1).reverse())
    changed=true
   }
   if(!changed)break
  }
  if(distance(origin,rows.at(-1))<distance(origin,rows[1]))rows.push(...rows.splice(1).reverse())
  const result={local:true,anchor:frame,name:'附近漫游',stops:rows.map(p=>p.id),
   rows:rows.map(({name,category,x,z})=>({name,category,x,z,metres:Math.round(distance(origin,{x,z}))}))}
  tours.set(frame,result)
  return result
 }
 const saved=Number.isInteger(anchor)&&tour(anchor)
 if(saved&&saved.stops.includes(id))return saved
 return tour(places.findIndex(p=>p.id===id)+1)||''
}
