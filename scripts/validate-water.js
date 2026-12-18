// Check moving mesh topology and submergence in the same coordinates used
// for the water shader. These checks are independent of the field survey.
import * as T from 'three'
import {littoral} from '../src/littoral.js'
import {springs} from '../src/springs.js'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const city=JSON.parse(readFileSync('data/scene.json','utf8'))
const wind={time:{value:0},breeze:{value:1}}
const plants=littoral(city,new T.Group(),wind)
const spray=new T.Group()
springs(spray,{uniforms:{...wind}})
const report={polygons:city.water.length,fixtures:city.fixtures.length,plants:{},roots:0,
 springMeshes:0,springTriangles:0,sprayPoints:0,degenerate:0}
const water=city.water.map(area=>{
 const box=new T.Box2()
 const ring=area.map(r=>{
  const v=[]
  for(let j=0;j<r.length;j+=2){
   v.push(new T.Vector2(r[j],r[j+1]))
   box.expandByPoint(v.at(-1))
  }
  return v
 })
 return p=>{
  if(!box.containsPoint(p))return false
  let filled=false
  for(const contour of ring){
   let a=contour.at(-1)
   for(const b of contour){
    if((p.y<a.y)!==(p.y<b.y)&&p.x<a.x+(b.x-a.x)*(p.y-a.y)/(b.y-a.y))filled=!filled
    a=b
   }
  }
  return filled
 }
})
function triangles(g){
 for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
 const t=new T.Triangle(),p=g.attributes.position,indices=g.index
 const count=indices?.count??p.count
 assert(count>0&&count%3===0)
 for(let i=0;i<count;i+=3){
  for(const [j,v] of [t.a,t.b,t.c].entries())v.fromBufferAttribute(p,indices?indices.getX(i+j):i+j)
  const area=t.getArea()
  assert(Number.isFinite(area))
  if(area<1e-10)report.degenerate++
 }
 return count/3
}
for(const {name,geometry:g} of plants.children){
 const p=g.attributes.position
 let roots=0
 for(let j=0;j<p.count;j++){
  if(p.getY(j)>.18001)continue
  const foot=new T.Vector2(p.getX(j),p.getZ(j))
  assert(water.some(inside=>inside(foot)),name+' '+foot.toArray())
  roots++
 }
 assert(roots>0,name)
 report.plants[name]={roots,triangles:triangles(g)}
 report.roots+=roots
}
for(const {geometry:g,isPoints} of spray.children){
 if(isPoints){
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  report.sprayPoints+=g.attributes.position.count
 }else{
  report.springMeshes++
  report.springTriangles+=triangles(g)
 }
}
assert.equal(report.degenerate,0)
assert(report.springMeshes>0&&report.sprayPoints>0&&report.roots>0)
console.log(report)
writeFileSync('audit/water-geometry.json',JSON.stringify(report,null,2)+'\n')
