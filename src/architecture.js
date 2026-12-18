import * as T from 'three'
import {Batch,setSeed,rand,paint,texture,strip,ringArea} from './geometry.js'

function siding(type){
 const ctx=paint(1024),glow=paint(512)
 ctx.scale(4,4);glow.scale(2,2)
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 glow.fillStyle='black';glow.fillRect(0,0,256,256)
 for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){
  const glass=type===3,old=type===1
  rect(x,y,64,64,old?'#d5cfc5':'#f8f6eb')
  const w=glass?60:old?44:33,h=glass?49:old?41:34,dx=x+32-w/2,dy=y+10
  rect(x,y,64,old?8:3,old?'#655443':'#c0bbb3')
  rect(dx-2,dy-2,w+4,h+6,'#8b8783')
  rect(dx,dy,w,h,'#3e464c')
  rect(dx+1,dy+3,w-2,h-4,old?'#565751':glass?['#839fae','#90b3c3','#7496ab'][Math.floor(rand()*3)]:['#63737e','#8497a0','#4c5f67','#9b9d91'][Math.floor(rand()*4)])
  const pane=ctx.createLinearGradient(0,dy,0,dy+h)
  pane.addColorStop(0,'#172635ab');pane.addColorStop(.17,'#758f9c66')
  pane.addColorStop(.67,'#eff6ff14');pane.addColorStop(.69,'#22333642');pane.addColorStop(1,'#16282970')
  rect(dx+1,dy+2,w-2,h-3,pane)
  if(rand()>.55){
   rect(dx+1,dy+4,w*.55,h-5,'#c5b9a997')
   for(let j=1;j<w*.52;j+=1.85)rect(dx+j,dy+4,.45,h-6,'#38312242')
  }
  rect(dx-2,dy+h,w+4,1.42,'#e7dfcd')
  rect(dx-2,dy+h+1.45,w+4,2.51,'#281d1840')
  if(old)for(let j=0;j<9;j++)rect(dx,dy+3+j*4,w,.61,'#38291eaa')
  if(rand()>.4){
   glow.fillStyle=rand()>.45?'#ffb754':'#ffd693'
   glow.fillRect(dx+2,dy+3,w-4,h-5)
  }
  for(let j=1;j<(old?6:2);j++){
   rect(dx+w*j/(old?6:2),dy,old?2.5:2,h,old?'#4b342b':'#d6d6cf')
   glow.fillStyle='#302111';glow.fillRect(dx+w*j/(old?6:2),dy,2,h)
  }
  rect(dx,dy+h*.32,w,2,old?'#513a2e':'#c5c6c3')
  if(!glass&&!old&&rand()>.62){
   rect(x+51,y+37,14,15,'#54504b');rect(x+52,y+35,12,11,'#f2f2e9')
   rect(x+54,y+37,7,7,'#7c7771')
  }
 }
 return new T.MeshLambertMaterial({map:texture(ctx,true),emissiveMap:texture(glow,true),emissive:0xffffff,emissiveIntensity:0,vertexColors:true,side:T.DoubleSide})
}
function frame(r){
 let max=0,a=0
 for(let i=0;i<r.length;i+=2){
  const j=(i+2)%r.length,x=r[j]-r[i],z=r[j+1]-r[i+1],d=x*x+z*z
  if(d>max){max=d;a=Math.atan2(z,x)}
 }
 const c=Math.cos(a),s=Math.sin(a)
 let left=1e5,right=-1e5,top=1e5,bottom=-1e5
 for(let i=0;i<r.length;i+=2){
  const u=r[i]*c+r[i+1]*s,v=r[i+1]*c-r[i]*s
  left=Math.min(u,left);right=Math.max(u,right);top=Math.min(v,top);bottom=Math.max(v,bottom)
 }
 const w=right-left,d=bottom-top
 const at=(x,z,h)=>{
  const u=(left+right)*.5+(d>w?-z:x),v=(top+bottom)*.5+(d>w?x:z)
  return [c*u-s*v,h,s*u+c*v]
 }
 return [Math.max(w,d),Math.min(w,d),at]
}
// A small triangle fan at each hip produces a continuous sloping roof
// through re-entrant corners, including both inner court perimeters.
function tiledRoof(roof,mesh,tint,eave,h){
 const [p,idx]=mesh
 const top=i=>[p[i*3],eave+(h-eave)*p[i*3+2],p[i*3+1]]
 for(let i=0;i<idx.length;i+=3){
  const a=top(idx[i]),b=top(idx[i+1]),c=top(idx[i+2])
  const dx=(b[1]-a[1])*(c[2]-a[2])-(b[2]-a[2])*(c[1]-a[1])
  const dz=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  const angle=Math.round(Math.atan2(dx,dz)*10)/10,s=Math.sin(angle),k=Math.cos(angle)
  const col=new T.Color(tint)
  for(const [x,y,z] of [a,c,b]){
   roof.p.push(x,y,z);roof.c.push(col.r,col.g,col.b)
   roof.uv.push((x*k-z*s)/4,(x*s+z*k)/5)
  }
 }
}
export const shopEave=h=>h-Math.min(h*.25,2.2)
// These footprints are retained in the public inventory and minimap.
// The street mesh supplies the actual elevations and open courtyards.
const customFurong=new Set(['芙蓉街原济南教育图书社','芙蓉街162号近现代建筑'])
const customKuanhou=new Set(['大戏台','舜帝庙','秋风鱼酒','金家大院','浙闽会馆'])
export function buildingBatches(city){
 setSeed(2913)
 const walls=[0,1,2,3].map(()=>new Batch()),roof=new Batch(),trim=new Batch()

 const pick=a=>a[Math.floor(rand()*a.length)]
 const gray=['#53595d','#606366','#6a7172','#545f62','#747574','#50575b']
 const modern=['#c0bcb1','#a9a9a2','#d3cec5','#9c9fa0','#d0c2bb','#bebdb7']
 const facade=['#dfd9ca','#f5ede2','#dbcbbb','#f5f1df','#e7d7c1','#c6c2bb','#dbcdc7']
 const segments=[],custom=[]
 for(let index=0;index<city.buildings.length;index++){
  const [poly,h,t,source]=city.buildings[index],r=poly[0]
  const district=city.buildings[index][6],name=city.buildings[index][5]
  if((district==='kuanhou'&&customKuanhou.has(name))||(district==='furong'&&customFurong.has(name))){
   custom.push(index);continue
  }
  const annex=source==='sheet',flat=annex&&(h===5.5||h===4.3||h===4.5)
  const area=Math.abs(ringArea(r)),[w,d,p]=frame(r)
  const square=area/(w*d)>.84&&poly.length===1
  const peaked=square&&t<2&&d>3&&d<26&&!flat
  const wall=annex?(flat?'#ada9a2':'#c48e75'):t===1?'#fff9ec':t===3?'#eef4f7':pick(facade)
  const tile=annex?(flat?'#998e83':'#9c6049'):t===1?pick(gray):t===0?pick([...gray,'#984f3c','#847874']):pick(modern)
  const shop=city.roofs?.[index]
  const eave=shop?shopEave(h):peaked?h-Math.min(d*.245,h*.3):h-.36
  walls[t].walls(poly,0,eave,wall,t===3?2.35:3.28)
  segments.push([t,walls[t].p.length/9,index])
  if(shop){
   tiledRoof(roof,shop,tile,eave,h)
   trim.walls(poly,eave-.27,eave+.025,'#513428')
  }else if(peaked){
   const x=w*.5+.47,z=d*.5+.47,l=x-z*.72
   const a=p(-x,-z,eave),b=p(x,-z,eave),c=p(x,z,eave),v=p(-x,z,eave)
   const m=p(-l,0,h-.16),n=p(l,0,h-.16)
   roof.quad(a,m,n,b,tile,w/4,d/6)
   roof.quad(c,n,m,v,tile,w/4,d/6)
   roof.quad(v,m,a,[(a[0]+v[0])/2,eave,(a[2]+v[2])/2],tile,d/4,d/6)
   roof.quad(b,n,c,[(b[0]+c[0])/2,eave,(b[2]+c[2])/2],tile,d/4,d/6)
   trim.solid(strip(m[0],m[2],n[0],n[2],.29),h-.28,h,'#4d4b45')
   trim.walls([[a[0],a[2],b[0],b[2],c[0],c[2],v[0],v[2]]],eave-.29,eave,'#433c36')
  }else{
   roof.cap(poly,h,tile)
   // Inset roof and a light parapet with a darker drip edge.
   if(t>1&&area>130){
    trim.walls(poly,eave-.12,eave,'#716e64')
    for(let i=0;i<r.length;i+=2){
     const j=(i+2)%r.length
     if(Math.hypot(r[j]-r[i],r[j+1]-r[i+1])<.9)continue
     trim.solid(strip(r[i],r[i+1],r[j],r[j+1],.34),h-.17,h,'#aaa599','#ede7db')
    }
    if(square&&w>13&&d>9){
     const a=Math.min(5,w*.15),b=Math.min(4,d*.14)
     const deck=[p(-a,-b,0),p(a,-b,0),p(a,b,0),p(-a,b,0)].flatMap(q=>[q[0],q[2]])
     trim.solid(deck,h-.11,h,'#847d6e','#999588')
    }
   }
   trim.walls(poly,eave,h,t<=1?'#514b45':'#d1cabc')

  }
  segments.push([4,roof.p.length/9,index],[5,trim.p.length/9,index])
 }
 return {walls,roof,trim,segments,custom}
}
export function architecture(city,scene){
 setSeed(2913)
 const materials=[0,1,2,3].map(siding)
 const {walls,roof,trim,segments}=buildingBatches(city)
 const group=new T.Group()
 walls.forEach((batch,i)=>{
  const m=batch.mesh(materials[i]);m.userData.indexes=segments.filter(s=>s[0]===i);group.add(m)
 })
 const tile=paint(512)
 tile.scale(4,4)
 tile.fillStyle='#eee';tile.fillRect(0,0,128,128)
 for(let i=0;i<128;i+=5){
  tile.fillStyle='#909090';tile.fillRect(i,0,1,128)
  for(let j=0;j<128;j+=8){
   tile.fillStyle='rgba(8,11,14,'+rand()*.18+')';tile.fillRect(i+1,j,4,7.5)
   tile.fillStyle='#93908e';tile.fillRect(i+1,j+7.5,4,.5)
  }
  tile.fillStyle='#eee';tile.fillRect(i+1,0,2,128)
  tile.fillStyle='#c3c3c3';tile.fillRect(0,i,128,1)
 }
 group.add(roof.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture(tile,true)})),trim.mesh())
 for(const i of [4,5])group.children[i].userData.indexes=segments.filter(s=>s[0]===i)
 scene.add(group)
 // The audit view uses the same triangle ranges as picking. Retain the
 // original attributes so switching back restores the original appearance.
 let cached
 const auditMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
 function sources(active){
  if(!cached&&!active)return
  if(!cached){
   const palette=[0x7ee9c8,0x69aeff,0xf3a857,0xcfabb9].map(value=>new T.Color(value))
   const kind={reported:0,osm:0,overture:0,cmab:1,sheet:2,district:2,estate:2,type:3}
   cached=group.children.map(mesh=>{
    const original=mesh.geometry.attributes.color
    const tint=new T.BufferAttribute(new Uint16Array(original.array.length),3,true)
    let start=0
    const pos=mesh.geometry.attributes.position
    for(const [,end,index] of mesh.userData.indexes){
     const color=palette[kind[city.buildings[index][4]]]
     for(let j=start*3;j<end*3;j++){
      const k=pos.getY(j)<.2?.42:mesh===group.children[4]?1:.75
      tint.setXYZ(j,k*color.r,k*color.g,k*color.b)
     }
     start=end
    }
    return {mesh,material:mesh.material,original,tint}
   })
  }
  for(const {mesh,material,original,tint} of cached){
   mesh.material=active?auditMat:material
   mesh.geometry.setAttribute('color',active?tint:original)
  }
 }
 return {group,materials,sources}
}
