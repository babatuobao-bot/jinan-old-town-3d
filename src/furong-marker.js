// Taihu stone south of the pool. Its crown, asymmetric waist and
// through-hole follow the 2009 photograph. The plinth position follows
// the 2018 relocation report; the lettering is independently typeset.
import {CatmullRomCurve3,Vector3} from 'three'
const {sin,cos,PI,max,min}=Math
const outline=[[.735,1.55],[.776,1.791],[.55,1.827],[.432,2.147],[.265,2.105],[.081,2.192],[-.105,2.093],[-.276,1.914],[-.491,1.887],[-.647,2.009],[-.774,1.827],[-.736,1.478],[-.565,1.17],[-.358,.986],[-.153,.894],[-.221,.632],[-.132,.197],[.131,.192],[.263,.593],[.354,.932],[.575,1.237],[.68,1.452]]
function rock(g){
 const line=new CatmullRomCurve3(outline.map(([x,y])=>new Vector3(x,y,0)),true)
 const n=132
 const ring=Array.from({length:n},(_,i)=>{
  const p=line.getPoint(i/n)
  const angle=Math.atan2(p.y-1.579,p.x-.42)
  const x=.413+.177*cos(angle),y=1.568+.217*sin(angle)
  return [p.x,p.y,x,y]
 })
 // Join two uneven sheets around the opening and around the outer rim.
 // Shared positions, distinct relief and UVs for the carved face.
 function pt(i,j,face){
  const [a,b,u,v]=ring[i%n],t=(1-cos(j*PI/21))*.5
  const x=a+t*(u-a),y=b+t*(v-b),depth=Math.sqrt(t*(1-t))
  const r=.23*sin(x*16+y*12)+.13*cos(x*59-y*23)+.069*sin(x*97+y*47)
  return [x,y,face*(.039+depth*(.445+.22*cos(x*3)+.14*r))+.045*cos(6*y+2*x)]
 }
 const clamp=x=>max(0,min(1,x))
 function surface(points,face){
  const y=points[0][1],c=y<.29?0x908272:y<.4?0xb8a994:0xd7cbb4
  g.quad(...points,c,face?8:0)
  if(face){
   const i=g.uv.length-8
   points.forEach(([x,y],k)=>{
    g.uv[i+2*k]=.004+.241*clamp((x+.81)/1.62)
    g.uv[i+2*k+1]=.254+.241*clamp((y-.14)/2.12)
   })
  }
 }
 for(let i=0;i<n;i++){
  for(const s of [-1,1])for(let j=0;j<21;j++){
   const a=[pt(i,j,s),pt(i+1,j,s),pt(i+1,j+1,s),pt(i,j+1,s)]
   surface(s<0?a.reverse():a,s>0)
  }
  for(const k of [0,21])surface([pt(i,k,-1),pt(i+1,k,-1),pt(i+1,k,1),pt(i,k,1)],false)
 }
}
export function furongMarkerWalk(g){
 g.local(-163.635,349.882,1.227,()=>{
  g.box(0,.129,0,1.124,.199,.927,0xd1c1a7,7)
  g.box(0,.217,0,1.153,.043,.943,0xe0d6c2,7)
  rock(g)
  for(const s of [-1,1]){
   g.box(s*.948,.144,-.304,.558,.083,1.16,0x8f7950)
   for(let j=0;j<11;j++){
    const x=s*(.79+.2*sin(j*3)),z=-.5+.29*cos(j*7)
    const h=.35+.17*cos(j)
    for(let k=0;k<12;k++){
     const u=cos(k*2.4)*.176,v=sin(k*2.4)*.204
     g.triangle([x-v*.123,.164,z+u*.123],[x+u,h+.08*sin(k),z+v],[x+v*.123,.164,z-u*.123],k%2?0x718442:0x455927)
    }
   }
  }
 })
}
export function markerAtlas(source,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 c.drawImage(source.image,0,0,1024,1024)
 c.fillStyle=night?'#1e1812':'white'
 c.fillRect(0,512,256,256)
 if(!night){
  c.font='bold 31px STKaiti,KaiTi,serif';c.textAlign='center'
  for(const [j,ch] of [...'芙蓉泉'].entries()){
   c.fillStyle='#a79671';c.fillText(ch,130,656+j*38)
   c.fillStyle='#184435';c.fillText(ch,129,655+j*38)
  }
 }
 const t=new source.constructor(canvas)
 t.colorSpace=source.colorSpace;t.anisotropy=6;return t
}
