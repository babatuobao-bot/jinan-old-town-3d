// Mapped stem coordinates and heights stay fixed. The crown shapes are
// procedural variants, not an inventory of species or surveyed branch spans.
import * as T from 'three'
import {Batch,rand,paint,texture,setSeed} from './geometry.js'
const {PI,sin,cos,sqrt}=Math
const TAU=2*PI
const shapeCount=6

// Each patch represents a cluster of twigs. Smaller near-view sprays use
// the last two columns, with larger individual leaves and open edges.
function atlas(){
 const k=globalThis.mobileViewer?.5:1
 const ctx=paint(2048*k,1024*k),S=512
 ctx.scale(k,k)
 for(let i=0;i<8;i++){
  ctx.save();ctx.translate(i%4*S,Math.floor(i/4)*S)
  ctx.beginPath();ctx.rect(4,4,S-8,S-8);ctx.clip()
  ctx.lineCap='round'
  if(i===7){
   // Narrow ridges of fissured bark. The same patch covers each tapered limb.
   ctx.fillStyle='#766454';ctx.fillRect(0,0,S,S)
   for(let j=0;j<970;j++){
    const x=rand()*S,y=rand()*600-90,w=rand()*6+.5
    ctx.strokeStyle=rand()<.5?'#362d2699':'#baaa8a62';ctx.lineWidth=w
    ctx.beginPath();ctx.moveTo(x,y)
    ctx.bezierCurveTo(x-6,y+39,x+9,y+81,x-5,y+rand()*151)
    ctx.stroke()
   }
  }else if(i===6){
   function fork(x,y,angle,r,l,depth){
    const u=x+cos(angle)*l,v=y+sin(angle)*l
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
    ctx.lineWidth=r;ctx.strokeStyle='#685641';ctx.stroke()
    if(depth)for(let s of [-1,1])fork(u,v,angle+s*(.18+rand()*.69),r*.55,l*.75,depth-1)
   }
   ctx.fillStyle='#655642'
   ctx.beginPath();ctx.moveTo(237,512);ctx.lineTo(252,208);ctx.lineTo(264,234);ctx.lineTo(272,512);ctx.fill()
   for(let j=0;j<6;j++)fork(254,311-rand()*92,-PI/2+(rand()-.5)*1.77,10,89,4)
  }else{
   const fine=i>3,lean=rand()*.55-.275
   const hue=[92,77,106,90,98,83][i]
   const shoots=[]
   for(let j=0;j<(fine?23:97);j++){
    const r=sqrt(rand()),a=TAU*rand()
    const x=256+r*cos(a)*182,y=249+sin(a)*r*173+lean*(x-256)
    const R=fine?44+rand()*35:20+rand()*39
    shoots.push([x,y,R,a,rand()*12])
   }
   shoots.sort((a,b)=>b[1]-a[1])
   for(const [x,y,R,a,shade] of shoots){
    ctx.lineWidth=fine?3:1.9;ctx.strokeStyle='#524735'
    ctx.beginPath();ctx.moveTo(256,361);ctx.quadraticCurveTo(242+cos(a)*99,325+sin(a)*75,x,y);ctx.stroke()
   }
   for(const [x,y,R,a,shade] of shoots){
    const bright=31+shade+(253-y)*.037
    if(!fine){
     ctx.beginPath();ctx.ellipse(x,y,R*.72,R*.61,a,0,TAU)
     ctx.fillStyle='hsl('+hue+',37%,'+(bright-14)+'%)';ctx.fill()
    }
    for(let j=0;j<(fine?62:114);j++){
     const d=sqrt(rand())*R,b=rand()*TAU,dx=d*cos(b),dy=d*sin(b)
     const r=(fine?7.2:3.1)*(.67+rand()*.91),angle=b*.74+rand()*1.4-.7
     const value=bright+rand()*14-9-10*dy/R
     ctx.fillStyle='hsl('+(hue+rand()*12-6)+','+(29+rand()*20)+'%,'+value+'%)'
     const px=x+dx,py=y+dy
     ctx.beginPath();ctx.ellipse(px,py,r*.65,r*1.5,angle,0,TAU);ctx.fill()
     if(fine&&j%2===0){
      ctx.lineWidth=.94;ctx.strokeStyle='#d6d28f88'
      ctx.beginPath();ctx.moveTo(px+r*sin(angle),py-r*cos(angle));ctx.lineTo(px-r*sin(angle),py+r*cos(angle));ctx.stroke()
     }
    }
   }
  }
  ctx.restore()
 }
 const map=texture(ctx);map.anisotropy=4;return map
}

// The shader runs on instanced geometry only. The local coordinates supplied
// in "flex" distinguish fixed trunks, broadleaf twigs and willow tips.
export function treeMaterial(map,wind,willow=false){
 const mat=new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.37,side:T.DoubleSide})
 mat.customProgramCacheKey=()=>willow?'canal-willow-v2':'tree-crown-v2'
 mat.onBeforeCompile=s=>{
  Object.assign(s.uniforms,{
   leafTime:wind.time,leafSun:wind.sunDir,leafTint:wind.sunCol,leafBreeze:wind.breeze
  })
  s.vertexShader=`
    attribute vec2 flex;
    uniform float leafTime,leafBreeze;
    varying float leafWeight,canopyCoverage;
  `+s.vertexShader.replace('#include <project_vertex>',`
   vec3 stem=instanceMatrix[3].xyz;
   float H=length(instanceMatrix[1].xyz)*${willow?'9.':'1.'};
   vec2 border=min(stem.xz-vec2(-1750.,-1425.),vec2(1340.,1750.)-stem.xz);
   canopyCoverage=smoothstep(0.,355.,min(border.x,border.y));
   float radius=H*${willow?'.52':'.475'};
   float nearTree=distance(cameraPosition.xz,stem.xz);
   float top=abs(cameraPosition.y-stem.y);
   float sway=0.;
   leafWeight=flex.y;
   if(flex.x>0.){
    vec3 tile=(instanceMatrix*vec4(position,1.)).xyz;
    float drift=leafTime*1.18+dot(stem.xz,vec2(.27,.38));
    float gust=sin(drift)+.42*sin(drift*1.73+tile.z*.61);
    float flutter=sin(leafTime*2.91+tile.x*1.32+tile.y*.91+tile.z*.39);
    sway=leafBreeze*min(1.55,H*.111)*flex.x*(gust+.29*flutter);
   }
   #include <project_vertex>
   mvPosition.xyz+=mat3(viewMatrix)*vec3(sway,0.,sway*.37);
   gl_Position=projectionMatrix*mvPosition;
   if(nearTree<radius&&top<H*1.07)gl_Position=vec4(2.,2.,2.,1.);
  `)
  s.fragmentShader=`
   varying float leafWeight,canopyCoverage;
   uniform vec3 leafSun,leafTint;
  `+s.fragmentShader.replace('#include <normal_fragment_begin>',`
   #include <normal_fragment_begin>
   normal*=mix(1.,faceDirection,leafWeight);
  `).replace('#include <opaque_fragment>',`
   // A soft wrap on foliage in shade, and transmission facing the sun.
   vec3 ray=normalize(vViewPosition);
   vec3 toSun=mat3(viewMatrix)*leafSun;
   float rim=pow(max(0.,-dot(ray,toSun)),4.);
   vec3 transmitted=diffuseColor.rgb*leafTint*vec3(1.16,1.,.63);
   outgoingLight+=transmitted*leafWeight*(.105+.62*rim);
   #include <opaque_fragment>
  `).replace('#include <fog_fragment>',`
   #include <fog_fragment>
   #ifdef USE_FOG
    gl_FragColor.rgb=mix(fogColor,gl_FragColor.rgb,canopyCoverage);
   #endif
  `)
 }
 return mat
}

function model(variant,fine){
 const g=new Batch(),normals=[],flex=[]
 const width=[1.05,.93,1.09,.78,.98,1.1][variant]
 const crux=.63+.032*(variant%3)
 const rise=variant===3?1.10:1
 const normal=new T.Vector3()
 function patch(a,b,c,d,cell,tint,k=1,start=0,end=1){
  g.quad(a,b,c,d,tint,1,1,k)
  for(let i=g.uv.length-12;i<g.uv.length;i+=2){
   const u=g.uv[i]===0?start:end,v=g.uv[i+1]
   g.uv[i]=(cell%4+.019+.962*u)*.25
   g.uv[i+1]=(1-Math.floor(cell*.25)+.018+.964*v)*.5
   const j=i/2*3,x=g.p[j],y=g.p[j+1],z=g.p[j+2]
   if(cell<6){
    normal.set(x+(u-.5)*.11,(y-crux)*1.32+.145,z+(v-.5)*.098).normalize()
    flex.push((.005+.024*y*y)*(fine?.96:.83),1)
   }else{
    normal.set(x,.07,z).normalize()
    flex.push(0,0)
   }
   normals.push(normal.x,normal.y,normal.z)
  }
 }
 function twig(p,q,r,s,steps){
  function pt(c,w,i){const a=i*TAU/steps;return [c[0]+cos(a)*w,c[1],c[2]+sin(a)*w]}
  for(let i=0;i<steps;i++)patch(pt(p,r,i+1),pt(p,r,i),pt(q,s,i),pt(q,s,i+1),7,0xc2b6aa,.73)
 }
 function tuft(x,y,z,a,w,h,slant,cell,tint){
  function pt(u,v){
   const f=cos(a)*w*u,g=sin(a)*w*u,s=slant*h*v-.37*(1-u*u)*w
   return [x+f-s*sin(a),y+v*h*sqrt(1-slant*slant),z+g+s*cos(a)]
  }
  if(fine&&cell<4){
   for(let j=0;j<3;j++){
    const l=j/3,r=(j+1)/3
    patch(pt(l*2-1,-1),pt(r*2-1,-1),pt(r*2-1,1),pt(l*2-1,1),cell,tint,.62,l,r)
   }
  }else patch(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),cell,tint,.61)
 }
 const base=[.015,.285,-.024],risePoint=[-.028,.556,.021]
 if(fine){
  const collar=[.003,.065,-.006]
  twig([0,-.002,0],collar,.038,.022,8)
  twig(collar,base,.022,.016,8)
  for(let i=0;i<5;i++){
   const a=i*TAU/5+variant
   twig([.057*cos(a),.003,.057*sin(a)],collar,.009,.018,4)
  }
  twig(base,risePoint,.018,.009,6)
  twig(risePoint,[.007,.843,.042],.011,.002,5)
 }else{
  for(let i=0;i<2;i++){
   const x=i?.354:0,z=i?0:.354
   patch([-x,0,-z],[x,0,z],[x,.72,z],[-x,.72,-z],6,0xc3bfb6,.76)
  }
 }
 const n=variant===3?5:6
 for(let i=0;i<n;i++){
  const a=TAU*i/n+variant*.86+.21*sin(i*17)
  const v=.172+.048*cos(i*3.32+variant)
  const x=cos(a)*v*width,z=sin(a)*v*width
  const y=crux+.065*sin(11.2+i*4.29+variant)-.034
  const elbow=[x*.58,y-.142,z*.57]
  if(fine){
   twig(base,elbow,.013,.008,4)
   twig(elbow,[x*1.34,y+.028,z*1.34],.008,.003,3)
   twig(elbow,[x*.86+.076,y+.103,z*.91+.04],.006,.002,3)
  }
  const strong=(variant+i)%2
  const w=(.264+.034*strong)*width
  const h=(.243+.035*cos(i*4.51))*rise
  const cell=(variant+i*3)%4
  const tint=new T.Color().setScalar(.69+.225*sin(i*2.18+variant))
  // A sloped skirt and overlapping upper sprays preserve volume from above.
  tuft(x,y,z,a+PI/2,w,h,.48,cell,tint)
  if(fine){
   for(let j=0;j<6;j++){
    const p=TAU*j/6+.34*i,r=.107+rand()*.043
    tuft(x+r*width*cos(p),y+.176*sin(3.87*j+variant+i)+.012,z+r*width*sin(p),
       p+1.58+rand()*.56,w*(.36+rand()*.28),h*(.39+rand()*.19),
       .14+.815*rand(),4+j%2,tint)
   }
  }
 }
 for(let j=0;j<3;j++){
  const a=2.4*j+variant
  tuft(cos(a)*.057,.804+sin(a)*.038,sin(a)*.057,a+.67,.279*width,.232,j===2?.89:.52,j,0xebeddc)
 }
 if(fine)for(let j=0;j<12;j++){
  const a=2.4*j+variant,r=.16*width*sqrt(rand())
  tuft(cos(a)*r,.827+rand()*.083,sin(a)*r,a,.139,.116,.38+rand()*.58,4+j%2,0xf6f5e4)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(g.p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(g.uv,2))
 geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 geo.setAttribute('flex',new T.Float32BufferAttribute(flex,2))
 return geo
}

export function treetops(city,group,scene,wind){
 setSeed(31018)
 const map=atlas(),material=treeMaterial(map,wind)
 const list=Array.from({length:shapeCount},()=>[])
 const m=new T.Matrix4(),scale=new T.Vector3()
 for(const [x,z,h] of city.trees){
  const kind=Math.floor(rand()*shapeCount),w=h*(.9+.33*rand())
  m.makeRotationY(rand()*TAU).scale(scale.set(w,h,w)).setPosition(x,0,z)
  const value=.69+.37*rand()
  const tone=new T.Color(value*(.72+rand()*.37),value,value*(.91+rand()*.43))
  list[kind].push({x,z,h,matrix:m.clone(),tone})
 }
 const variants=list.map((rows,i)=>{
  const models=[false,true].map(fine=>{
   const mesh=new T.InstancedMesh(model(i,fine),material,rows.length)
   mesh.frustumCulled=false
   mesh.castShadow=true;mesh.receiveShadow=true
   mesh.name='tree-'+i+(fine?'-near':'-far')
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   group.add(mesh)
   return mesh
  })
  return {rows,models}
 })
 // Update LOD membership once per significant camera move. Reflection and
 // visible camera share the same decision even at first-person eye height.
 const last=new T.Vector3(1e6,0,0)
 let clipped=false
 const parentHook=scene.onBeforeRender
 scene.onBeforeRender=function(renderer,world,camera,...args){
  parentHook.call(this,renderer,world,camera,...args)
  const x=camera.position.x,z=camera.position.z,y=Math.abs(camera.position.y-.18)
  const walking=!!group.userData.walkRange
  if(!group.visible||(clipped===walking&&Math.abs(x-last.x)+Math.abs(z-last.z)+Math.abs(y-last.y)<2))return
  clipped=walking
  last.set(x,y,z)
  for(const {rows,models} of variants){
   let changed=false
   for(const row of rows){
    const dx=row.x-x,dz=row.z-z,dy=row.h*.65-y
    const distance=42+row.h*3.6
    const lod=dx*dx+dz*dz+dy*dy<distance*distance?1:clipped&&dx*dx+dz*dz>Math.max(205,row.h*19)**2?-1:0
    if(row.lod!==lod){row.lod=lod;changed=true}
   }
   if(!changed)continue
   const totals=[0,0]
   for(const row of rows){
    const lod=row.lod
    if(lod<0)continue
    const index=totals[lod]++,mesh=models[lod]
    mesh.setMatrixAt(index,row.matrix)
    mesh.setColorAt(index,row.tone)
   }
   for(let k=0;k<2;k++){
    const mesh=models[k]
    mesh.count=totals[k];mesh.visible=mesh.count>0
    if(mesh.visible){
     mesh.instanceMatrix.needsUpdate=true
     mesh.instanceColor.needsUpdate=true
    }
   }
  }
 }
}
