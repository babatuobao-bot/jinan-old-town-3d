import {normals,unitAttribute} from './buffers.js'
import * as T from 'three'

let seed=88336
export function setSeed(value){seed=value}
export const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
export function paint(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
export function texture(ctx,repeat=false){
 const t=new T.CanvasTexture(ctx.canvas)
 t.colorSpace=T.SRGBColorSpace
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=4
 return t
}
const color=new T.Color()
const point=(r,i,y)=>[r[i],y,r[i+1]]
export function ringArea(r){
 let a=0
 for(let i=0,j=r.length-2;i<r.length;j=i,i+=2)a+=r[j]*r[i+1]-r[i]*r[j+1]
 return a/2
}
// Pack triangles with independent material coordinates and baked ambient shading.
export class Batch{
 p=[];uv=[];c=[]
 vertex(v,u,t,k=1){
  this.p.push(...v);this.uv.push(u,t);this.c.push(color.r*k,color.g*k,color.b*k)
 }
 quad(a,b,c,d,tint,u=1,v=1,base=1){
  color.set(tint)
  this.vertex(a,0,0,base);this.vertex(b,u,0,base);this.vertex(c,u,v)
  this.vertex(a,0,0,base);this.vertex(c,u,v);this.vertex(d,0,v)
 }
 cap(poly,h,tint,scale=8){
  const points=poly.map(r=>{
   const list=[]
   for(let i=0;i<r.length;i+=2)list.push(new T.Vector2(r[i],r[i+1]))
   return list
  })
  const faces=T.ShapeUtils.triangulateShape(points[0],points.slice(1))
  const flat=points.flat()
  color.set(tint)
  for(const f of faces){
   const [a,b,c]=f.map(i=>flat[i]),q=Math.fround
   if((q(b.x)-q(a.x))*(q(c.y)-q(a.y))===(q(c.x)-q(a.x))*(q(b.y)-q(a.y)))continue
   for(let i=2;i>=0;i--){
    const v=flat[f[i]]
    this.vertex([v.x,h,v.y],v.x/scale,v.y/scale)
   }
  }
 }
 walls(poly,lo,hi,tint,cell=3.25,ambient=.56){
  for(const [index,r] of poly.entries()){
   const flip=(ringArea(r)>0)!==(index>0)
   for(let i=0;i<r.length;i+=2){
    const j=(i+2)%r.length
    const a=flip?j:i,b=flip?i:j
    const w=Math.hypot(r[i]-r[j],r[i+1]-r[j+1])
    if(w<.0001)continue
    this.quad(point(r,a,lo),point(r,b,lo),point(r,b,hi),point(r,a,hi),tint,Math.max(1,Math.round(w/cell))/4,Math.max(1,Math.round((hi-lo)/3.25))/4,ambient)
   }
  }
 }
 solid(r,lo,hi,tint,top=tint){
  this.walls([r],lo,hi,tint);this.cap([r],hi,top)
 }
 mesh(mat,cast=true){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
  geo.setAttribute('color',unitAttribute(this.c,3))
  if(mat)geo.setAttribute('uv',unitAttribute(this.uv,2))
  normals(geo)
  this.p=this.c=this.uv=null
  const obj=new T.Mesh(geo,mat||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  obj.castShadow=cast;obj.receiveShadow=true
  return obj
 }
}
export function strip(x,z,X,Z,w){
 let dx=X-x,dz=Z-z,f=w*.5/Math.max(.0001,Math.hypot(dx,dz))
 dx*=f;dz*=f
 return [x-dz,z+dx,X-dz,Z+dx,X+dz,Z-dx,x+dz,z-dx]
}
