import * as T from 'three'
import {Batch,setSeed,rand,paint,texture,strip,ringArea} from './geometry.js'

function siding(type){
 const k=globalThis.mobileViewer?1:2
 const ctx=paint(k*512,k*768),glow=paint(k*256,k*384)
 ctx.scale(2*k,2*k);glow.scale(k,k)
 const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 glow.fillStyle='black';glow.fillRect(0,0,256,384)
 const glass=type===3,old=type===1
 // Four storeys of windows above a blank masonry and a stone plinth strip.
 // The last two strips can be cropped anywhere without cutting an opening.
 rect(0,0,256,384,old?'#bcb9ad':'#f7f4ec')
 if(old){
  for(let row=0;row<160;row++)for(let x=-(row%2)*3.2;x<256;x+=6.4){
   const l=54+rand()*10
   rect(x,row*2,6.18,1.78,'hsl('+(42+rand()*170)+' 4% '+l+'%)')
   rect(x,row*2,6.18,.23,'#22293440')
  }
  rect(0,320,256,64,'#595851')
  for(let row=0;row<4;row++)for(let x=-(row%2)*20;x<256;){
   const w=27+rand()*38,y=320+row*16
   rect(x,y,w-.85,15,'hsl('+(33+rand()*16)+' 9% '+(52+rand()*13)+'%)')
   rect(x+.25,y,w-1.6,1,'#eee5d65a');rect(x,y+14,w-.85,1,'#3729193d')
   x+=w
  }
 }else{
  for(let y=1;y<320;y+=16){
   rect(0,y,256,.25,'#312b2721')
   for(let x=y%32;x<256;x+=32)rect(x,y,.24,16,'#2b31311c')
  }
 }
 for(let j=0;j<28000;j++)rect(rand()*256,rand()*384,.2+rand()*.6,.18+rand()*.28,j%2?'#f8f4ea2e':'#372e2d23')
 for(let x=0;x<256;x+=64)for(let y=0;y<256;y+=64){
  const w=glass?59:old?39:33,h=glass?49:old?34:32,dx=x+32-w/2,dy=y+(old?13:10)
  rect(x,y,64,old?4:2,old?'#655443':'#c0bbb3')
  rect(x,y+(old?4:2),64,2,'#29313125')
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
  if(old){
   rect(dx-2,dy-3,w+4,2,'#43392e')
   for(let j=0;j<8;j++)rect(dx,dy+3+j*4,w,.58,'#38291eac')
   for(let j=0;j<18;j++)rect(dx+1+j*w/18,dy+1,.45,h-1,'#38291eab')
  }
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
   rect(x+50,y+36,13,13,'#37363766');rect(x+51,y+34,12,11,'#edece3')
   rect(x+52,y+35,8,9,'#858889')
   for(let i=0;i<8;i++)rect(x+52,y+35+i*1.1,8,.45,'#d7d6d1')
   rect(x+61,y+36,1.4,1,'#a67546');rect(x+51,y+45,12,1,'#4e514d')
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
  const q=Math.fround
  if(a[1]===b[1]&&b[1]===c[1]&&(q(b[0])-q(a[0]))*(q(c[2])-q(a[2]))===(q(c[0])-q(a[0]))*(q(b[2])-q(a[2])))continue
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
// Use physical courses for blank masonry, narrow returns and gable ends.
// A facade can repeat horizontally, but should never wrap into the reserved
// stone or brick region vertically.
const masonry=(base,a,b,low,high,u,v,s,t,tint,shade=1,top=1)=>{
 const k=new T.Color(tint)
 const vert=(p,h,x,y,f)=>{
  base.p.push(p[0],h,p[1]);base.uv.push(x,y)
  base.c.push(k.r*f,k.g*f,k.b*f)
 }
 vert(a,low,u,v,shade);vert(b,low,s,v,shade);vert(b,high,s,t,top)
 vert(a,low,u,v,shade);vert(b,high,s,t,top);vert(a,high,u,t,top)
}
function envelope(mesh,poly,eave,tint,type,house,gable,door,index,counts){
 const cell=[3.12,3.05,3.28,2.35][type],sill=house?Math.min(1,eave*.32):0
 const floors=Math.max(1,Math.round(eave/(type===3?3.72:3.32)))
 for(const [ring,r] of poly.entries()){
  const flip=(ringArea(r)>0)!==(ring>0)
  for(let i=0;i<r.length;i+=2){
   const j=(i+2)%r.length,ia=flip?j:i,ib=flip?i:j
   const a=[r[ia],r[ia+1]],b=[r[ib],r[ib+1]],len=Math.hypot(a[0]-b[0],a[1]-b[1])
   if(len<.01)continue
   const bare=ring===0&&door===i||len<[1.84,2.1,1.9,1.35][type]||eave<2.28||gable&&i%4!==gable.edge
   const u=((index*3+i/2)%4)/4
   if(sill)masonry(mesh,a,b,0,sill,u,.004,u+len/12,.163,'#d5d1c5',.44,.68)
   if(bare){
    counts.blank++
    for(let lo=sill;lo<eave-.001;lo+=3.25){
     const hi=Math.min(lo+3.25,eave)
     masonry(mesh,a,b,lo,hi,u,.171,u+len/12,.171+(hi-lo)/20.6,tint,.56+.44*lo/eave,.56+.44*hi/eave)
    }
   }else{
    const bays=Math.max(1,Math.round(len/cell))
    for(let f=0;f<floors;f+=4){
     const n=Math.min(4,floors-f),v=(2+(index+ring)% (5-n))/6
     const lo=sill+(eave-sill)*f/floors,hi=sill+(eave-sill)*(f+n)/floors
     masonry(mesh,a,b,lo,hi,u,v+.002,u+bays/4,v+n/6-.002,tint,.56+.44*lo/eave,.56+.44*hi/eave)
    }
   }
  }
 }
}
function facet(batch,a,b,c,tint,u,v,w){
 const col=new T.Color(tint)
 batch.p.push(...a,...b,...c);batch.uv.push(...u,...v,...w)
 for(let i=0;i<3;i++)batch.c.push(col.r,col.g,col.b)
}
// Keep the four measured corners even for slightly skewed footprints.
// The ridge connects actual end-wall midpoints and runs along the long axis.
function saddle(r,eave,h){
 if(r.length!==8)return
 const at=i=>[r[i%8],eave,r[(i+1)%8]]
 const len=i=>Math.hypot(r[i]-r[(i+2)%8],r[i+1]-r[(i+3)%8+1])
 const edge=len(0)+len(4)>len(2)+len(6)?0:2
 const a=at(edge),b=at(edge+2),c=at(edge+4),d=at(edge+6)
 const mid=(p,q)=>[(p[0]+q[0])/2,h-.16,(p[2]+q[2])/2]
 return {edge,a,b,c,d,m:mid(a,d),n:mid(b,c)}
}
const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
function pitches(roof,trim,gable,wall,tile,base){
 const {a,b,c,d,m,n}=base
 // Run tile channels downhill. Offset ridge UVs instead of squeezing
 // rectangular tiles into a tapered roof face.
 for(const [A,B,M,N] of [[a,b,m,n],[c,d,n,m]]){
  const w=gap(A,B),l=gap(M,N),u=(w-l)/2
  const v=Math.sqrt(Math.max(.01,gap(A,M)**2-u*u))/4
  facet(roof,A,M,N,tile,[0,0],[u/4,v],[(u+l)/4,v])
  facet(roof,A,N,B,tile,[0,0],[(u+l)/4,v],[w/4,0])
 }
 for(const [A,B,M] of [[d,a,m],[b,c,n]]){
  const w=gap(A,B)
  if(!gable){
   const v=Math.sqrt(Math.max(.01,gap(A,M)**2-(w*.5)**2))/4
   facet(roof,A,M,B,tile,[0,0],[w/8,v],[w/4,0])
  }else{
   facet(wall,A,M,B,'#eae8df',[0,.17],[w/24,.17+Math.min(.155,(M[1]-A[1])/20)],[w/12,.17])
   // Dark barge boards project just beyond the masonry.
   const dx=(B[2]-A[2])*.075/w,dz=(A[0]-B[0])*.075/w
   const outer=(p,h)=>[p[0]+dx,p[1]+h,p[2]+dz]
   const inner=(p,h)=>[p[0]-dx,p[1]+h,p[2]-dz]
   for(const [P,Q] of [[A,M],[M,B]]){
    trim.quad(outer(P,-.14),outer(Q,-.14),outer(Q,.04),outer(P,.04),'#464543')
    trim.quad(inner(P,-.14),inner(Q,-.14),inner(Q,.04),inner(P,.04),'#464543')
    trim.quad(outer(P,.04),outer(Q,.04),inner(Q,.04),inner(P,.04),'#767573')
   }
  }
 }
 trim.solid(strip(m[0],m[2],n[0],n[2],.29),m[1]-.12,m[1]+.16,'#4d4b45')
 trim.walls([[a[0],a[2],b[0],b[2],c[0],c[2],d[0],d[2]]],a[1]-.21,a[1],'#433c36')
}
export const shopEave=h=>h-Math.min(h*.25,2.2)
// These footprints are retained in the public inventory and minimap.
// The street mesh supplies the actual elevations and open courtyards.
const customFurong=new Set(['芙蓉街原济南教育图书社','芙蓉街162号近现代建筑'])
const customKuanhou=new Set(['大戏台','舜帝庙','秋风鱼酒','金家大院','浙闽会馆'])
// A repeating 12 m field aligned with each building's main edge, including
// courtyards. Keep this seed local so other procedural materials stay stable.
function weatheredRoof(){
 const ctx=paint(512)
 let seed=75129
 const roll=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 ctx.fillStyle='#dad9d6';ctx.fillRect(0,0,512,512)
 for(let j=0;j<12;j++){
  const y=j*512/12
  ctx.fillStyle='rgba(50,49,46,'+(.018+roll()*.088)+')'
  ctx.fillRect(0,y,512,512/12)
  ctx.fillStyle='#38342e61';ctx.fillRect(0,y,512,1.41)
  ctx.fillStyle='#fffef296';ctx.fillRect(0,y+1.5,512,.93)
  const x=roll()*512
  ctx.fillStyle='#4139323a';ctx.fillRect(x,y,1.7,512/12)
  if(j%4===0){
   ctx.fillStyle='#605c522a';ctx.fillRect(x-12,y+4,34,21)
  }
 }
 // Wrap the damp patches at both edges of the texture.
 for(let i=0;i<43;i++){
  const u=roll()*512,v=roll()*512,r=11+roll()*60
  for(const x of [u-512,u,u+512])for(const y of [v-512,v,v+512]){
   if(x+r<0||x-r>512||y+r<0||y-r>512)continue
   const stain=ctx.createRadialGradient(x,y,0,x,y,r)
   stain.addColorStop(0,i%2?'#564d3c38':'#fffcdd58');stain.addColorStop(1,'#877d6300')
   ctx.fillStyle=stain;ctx.fillRect(x-r,y-r,2*r,2*r)
  }
 }
 const image=ctx.getImageData(0,0,512,512)
 for(let i=0;i<image.data.length;i+=4){
  const grain=(roll()-.5)*33
  for(let j=0;j<3;j++)image.data[i+j]+=grain
 }
 ctx.putImageData(image,0,0)
 return texture(ctx,true)
}

export function buildingBatches(city){
 setSeed(2913)
 const walls=[0,1,2,3].map(()=>new Batch()),roof=new Batch(),trim=new Batch(),concrete=new Batch()

 const pick=a=>a[Math.floor(rand()*a.length)]
 const gray=['#53595d','#606366','#6a7172','#545f62','#747574','#50575b']
 const modern=['#c0bcb1','#a9a9a2','#d3cec5','#9c9fa0','#d0c2bb','#bebdb7']
 const facade=['#dfd9ca','#f5ede2','#dbcbbb','#f5f1df','#e7d7c1','#c6c2bb','#dbcdc7']
 const doors=new Map(city.doorways)
 const segments=[],custom=[],homes=new Set(city.vernacular),counts={blank:0,gables:0,hips:0,flat:0}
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
  const house=homes.has(index)
  const gable=house&&peaked&&area/(w*d)>.93&&w/d>1.12&&saddle(r,eave,h)
  envelope(walls[t],poly,eave,wall,t,house,gable,doors.get(index),index,counts)
  if(shop){
   tiledRoof(roof,shop,tile,eave,h)
   trim.walls(poly,eave-.27,eave+.025,'#513428')
  }else if(peaked){
   if(gable){
    counts.gables++
    pitches(roof,trim,true,walls[t],tile,gable)
   }else{
    counts.hips++
    const x=w*.5+.47,z=d*.5+.47,l=x-z*.72
    pitches(roof,trim,false,null,tile,{
     a:p(-x,-z,eave),b:p(x,-z,eave),c:p(x,z,eave),d:p(-x,z,eave),
     m:p(-l,0,h-.16),n:p(l,0,h-.16)
    })
   }
  }else{
   // Preserve the recess below the parapet and the holes in the roof.
   counts.flat++
   const inset=!globalThis.mobileViewer&&t>1&&area>130,offset=concrete.uv.length
   concrete.cap(poly,inset?h-.155:h,tile,12)
   const [x,,z]=p(0,0,0),[X,,Z]=p(1,0,0),c=X-x,s=Z-z
   for(let i=offset;i<concrete.uv.length;i+=2){
    const u=concrete.uv[i]-x/12,v=concrete.uv[i+1]-z/12
    concrete.uv[i]=u*c+v*s+x%1
    concrete.uv[i+1]=v*c-u*s+z%1
   }
   if(inset){
    trim.walls(poly,eave-.12,eave,'#716e64')
    for(let i=0;i<r.length;i+=2){
     const j=(i+2)%r.length
     if(Math.hypot(r[j]-r[i],r[j+1]-r[i+1])<.9)continue
     trim.solid(strip(r[i],r[i+1],r[j],r[j+1],.34),h-.17,h,'#aaa599','#ede7db')
    }
    if(square&&w>13&&d>9){
     const a=Math.min(5,w*.15),b=Math.min(4,d*.14)
     const deck=[p(-a,-b,0),p(a,-b,0),p(a,b,0),p(-a,b,0)].flatMap(q=>[q[0],q[2]])
     trim.solid(deck,h-.17,h-.014,'#847d6e','#999588')
    }
   }
   trim.walls(poly,eave,h,t<=1?'#514b45':'#d1cabc')

  }
  segments.push([t,walls[t].p.length/9,index],[4,roof.p.length/9,index],[5,trim.p.length/9,index],[6,concrete.p.length/9,index])
 }
 return {walls,roof,trim,concrete,segments,custom,counts}
}
export function architecture(city,scene){
 setSeed(2913)
 const materials=[0,1,2,3].map(siding)
 const {walls,roof,trim,concrete,segments}=buildingBatches(city)
 const group=new T.Group()
 walls.forEach((batch,i)=>{
  const m=batch.mesh(materials[i]);m.userData.indexes=segments.filter(s=>s[0]===i);group.add(m)
 })
 const tile=paint(512)
 // 20 rolls per four metres, with a shadow lip across each overlapping tile.
 for(let i=0;i<20;i++){
  const x=i*25.6,band=tile.createLinearGradient(x,0,x+25.6,0)
  for(const [t,c] of [[0,'#938e87'],[.11,'#faf9f6'],[.24,'#dedbd6'],[.33,'#979694'],[.45,'#bebfbe'],[.85,'#e5e4e0'],[1,'#aba9a6']])band.addColorStop(t,c)
  tile.fillStyle=band;tile.fillRect(x,0,26.6,512)
  for(let j=0;j<16;j++){
   tile.fillStyle='rgba(14,14,18,'+rand()*.145+')';tile.fillRect(x,j*32,25.6,32)
   tile.fillStyle='#28201958';tile.fillRect(x,j*32,25.6,1.8)
   tile.fillStyle='#fff6e955';tile.fillRect(x,j*32+2,25.6,1)
  }
 }
 group.add(roof.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:texture(tile,true)})),trim.mesh())
 group.add(concrete.mesh(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:weatheredRoof()})))
 for(const i of [4,5,6])group.children[i].userData.indexes=segments.filter(s=>s[0]===i)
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
