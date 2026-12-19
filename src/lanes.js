// Additional streets share three ground batches. All dimensions here are metres.
// Curbs, windows and plants remain separate from the source footprint polygons.
import * as T from 'three'
import {Batch,paint,texture,rand,setSeed,strip,ringArea} from './geometry.js'
import {Timber} from './landmarks.js'
import {hasWaterfrontFront} from './waterfront-walk.js'
import {shopEave} from './architecture.js'
const {sin,cos,PI,hypot}=Math
function coursing(road){
 const c=paint(512)
 c.fillStyle=road?'#787774':'#837e76';c.fillRect(0,0,512,512)
 if(!road)for(let j=0;j<8;j++)for(let i=-1;i<4;i++){
  const v=190+rand()*32,x=128*i+(j%2)*64
  c.fillStyle='rgb('+v+','+v+','+(v-4)+')'
  c.fillRect(x+1,j*64+1,126,62)
  c.fillStyle='#f2efe9';c.fillRect(x+2,j*64+1,124,1)
  c.fillStyle='#a9a59d';c.fillRect(x+1,j*64+3,1,58)
 }
 const p=c.getImageData(0,0,512,512)
 for(let j=0;j<p.data.length;j+=4){
  const v=(rand()-.5)*(road?62:31)
  for(let i=0;i<3;i++)p.data[i+j]+=v
 }
 c.putImageData(p,0,0)
 const map=texture(c,true)
 return new T.MeshStandardMaterial({map,bumpMap:map,bumpScale:road?.019:.024,roughness:road?.86:.69,side:T.DoubleSide,vertexColors:true})
}
export function paving(city,scene){
 setSeed(574)
 const stone=new Batch(),asphalt=new Batch(),edge=new Batch()
 for(const area of city.parkPaths){
  stone.cap(area,.041,0xe3ded1,2.64)
  edge.walls(area,.001,.044,0x9b9280)
  for(const ring of area)for(let i=0;i<ring.length;i+=2){
   const j=(i+2)%ring.length
   if(hypot(ring[i]-ring[j],ring[i+1]-ring[j+1])<.17)continue
   edge.cap([strip(ring[i],ring[i+1],ring[j],ring[j+1],.113)],.049,0x988d7b)
  }
 }
 for(const area of city.courts){
  stone.cap(area,.055,0xe8ded1,3.2)
  for(const p of area)for(let i=0;i<p.length;i+=2){
   const j=(i+2)%p.length
   if(hypot(p[j]-p[i],p[j+1]-p[i+1])>.4)edge.solid(strip(p[i],p[i+1],p[j],p[j+1],.31),.016,.089,0x9c968b,0xbab4a3)
  }
 }
 for(const [minor,w,s,p] of city.lanes){
  const road=minor?stone:asphalt
  for(let i=2;i<p.length;i+=2){
   const x=p[i-2],z=p[i-1],dx=p[i]-x,dz=p[i+1]-z,l=hypot(dx,dz)
   if(l<.06)continue
   const point=(u,v,h)=>[x+(u*dx-v*dz)/l,h,z+(u*dz+v*dx)/l]
   const paint=(mesh,a,b,c,d,y,col,scale=4)=>{
    mesh.quad(point(a,c,y),point(a,d,y),point(b,d,y),point(b,c,y),col,(d-c)/scale,(b-a)/scale)
   }
   const y=minor?.067:.043,r=w/2
   paint(road,-.037,l+.036,-r,r,y,minor?[0xc9c3ba,0xe2d7c2,0xc2bfbc][s]:0xe7eaed,minor?3.6:4.9)
   if(l<.65)continue
   for(const side of [-1,1]){
    const a=point(0,side*(r+.07),0),b=point(l,side*(r+.07),0)
    edge.solid(strip(a[0],a[2],b[0],b[2],minor?.155:.26),.007,minor?.113:.156,0x837b6b,minor?0xb4afa6:0xcac5b8)
    if(!minor){
     const d1=side*(r+.11),d2=side*(r+1.42)
     paint(stone,0,l,Math.min(d1,d2),Math.max(d1,d2),.121,0xc9beb0)
     if(w>=8)paint(edge,0,l,r*side-side*.32-.06,r*side-side*.32+.06,.063,0xe6e3d5)
    }else if(l>3){
     for(let a=3;a<l-.55;a+=11){
      const pos=side*(r-.22)
      paint(edge,a,a+.46,pos-.116,pos+.116,.084,0x59544c)
      for(let k=0;k<6;k++)paint(edge,a+.072*k,a+.072*k+.027,pos-.108,pos+.108,.094,0x9d9789)
     }
    }
   }
   if(!minor&&w>6)for(let a=.19;a<l-.3;a+=5.85)paint(edge,a,Math.min(a+2.8,l),-.075,.075,.073,0xf3e4ac)
  }
 }
 const paths=stone.mesh(coursing(false),false),roads=asphalt.mesh(coursing(true),false)
 paths.name='path-stone';roads.name='path-asphalt'
 scene.add(paths,roads,edge.mesh(undefined,false))
}
function wall(g,w,h,style,seed){
 const shop=style===1,publicHall=style===3,brick=style===2
 const oak=publicHall?0x7d3825:shop?0x664332:0x564039,light=0xded4bf,slate=0x66635e
 const n=Math.max(1,Math.min(11,Math.round(w/(shop?3.3:4.05))))
 const b=w/n,lo=Math.min(h*.32,.76),step=Math.min(h,3.86)
 const door=seed%n
 g.box(0,lo/2,.064,w,lo,.136,0x8d887d,2)
 g.box(0,lo,.107,w,.086,.235,slate)
 g.box(0,h-.145,.147,w,.24,.39,oak)
 g.quad([-w/2,h-.164,.53],[w/2,h-.164,.53],[w/2,h+.09,.02],[-w/2,h+.09,.02],0x797a79,1,0,0,1,.22)
 for(let i=0;i<n;i++){
  const a=b*(i+.5)-w*.5
  // Recess on a masonry field, a projecting jamb and a narrow stone sill.
  const entrance=i===door||shop,top=step-(shop?.97:.54)
  const bottom=entrance?.18:lo+.31
  const span=Math.min(b-.34,shop?3.6:publicHall?2.9:entrance?1.8:1.59)
  g.panel(a,(h+lo)*.5,.04,b+.009,h-lo,brick?0x968d83:publicHall?0xe2d9cc:0xece7de,brick?2:0)
  g.box(a,(top+bottom)*.5,.087,span+.17,top-bottom+.18,.134,oak)
  g.panel(a,(top+bottom)*.5,.163,span,top-bottom,0xfff6e9,entrance?3:6)
  g.box(a,bottom-.065,.191,span+.31,.135,entrance?.52:.23,light)
  // A projecting transom over paired leaves with separate hardware.
  // Secondary lanes have no proven tenancy or exact display inventory.
  if(top-bottom>1.1&&span>.6){
   const y=bottom+(top-bottom)*.78
   g.surface('wood',()=>{
    g.box(a,y,.186,span+.052,.062,.063,oak)
    g.box(a,(bottom+top)*.5,.182,.051,top-bottom,.059,oak)
   })
   if(entrance)g.surface('metal',()=>{
    const pull=shop?0xcba357:0x66513b
    for(const side of [-1,1]){
     const x=a+side*.093
     g.box(x,bottom+.83,.205,.064,.31,.047,0x44362e)
     g.box(x,bottom+.83,.241,.026,.232,.043,pull)
    }
   })
   else g.surface('stone',()=>g.box(a,bottom-.142,.21,span+.21,.046,.143,0x96897a))
  }
  if(entrance){
   g.box(a,top+.187,.253,span+.37,.211,.61,oak)
   if(shop){
    g.box(a,top+.422,.159,span-.05,.61,.32,oak)
    g.panel(a,top+.424,.325,span*.83,.497,0xfff2e0,[10,11,12,15][(i+seed)%4])
    const u=a-b*.39
    if(i%2===0){
     g.pillar(u,.41,top-.435,.61,.181,0xc1381d,.181,8,14)
     g.pillar(u,.41,top-.474,.07,.12,0xdeb355)
    }
   }else if(!publicHall){
    g.box(a,top+.391,.235,span+.7,.38,.856,0x56585a,1,span+.64,.18)
    for(const sign of [-1,1])g.box(a+sign*(span/2+.14),top/2+.06,.193,.129,top-.11,.136,brick?oak:0x85352c)
   }
  }
  if(h>4.85){
   g.panel(a,(step+h)*.5,.067,b*.75,h-step-.55,0xfaf2e6,6)
   g.box(a,step+.204,.136,b*.8,.121,.29,oak)
  }
  if(shop||publicHall)g.box(a-b*.5,h*.5,.135,.145,h,.21,oak)
 }
}
// Inferred street doors are confined to a clear approach to a mapped lane.
// The inventory and search results still refer to the original footprints.
export function doorBay(p,j){
 const k=(j+2)%p.length
 const a=-Math.atan2(p[k+1]-p[j+1],p[k]-p[j])+(ringArea(p)>0?PI:0)
 const x=(p[j]+p[k])/2,z=(p[j+1]+p[k+1])/2
 // Slide within these two wall spans to clear the return walls of the
 // separate Furong street mesh. Match coordinates, not inventory order.
 const offset=hypot(x+146.13,z-476.15)<.05?-1.35:hypot(x+156.31,z-327.65)<.05?1.25:0
 return [x+cos(a)*offset,z-sin(a)*offset,a]
}
function door(g,p,j,i){
 const timber=[0x986949,0x765343,0xa9634d][i%3],stone=0x9e968a
 const [x,z,angle]=doorBay(p,j)
 g.local(x,z,angle,()=>{
  g.box(0,.102,.305,1.97,.204,.73,stone,7)
  g.box(0,.22,.204,1.65,.143,.416,0xc0b5a4,7)
  g.box(0,1.34,.044,1.77,2.17,.112,0x281f18)
  for(const s of [-1,1]){
   g.box(.87*s,1.31,.089,.172,2.3,.21,timber,4)
   g.box(.87*s,.28,.142,.248,.38,.278,stone,2)
   for(let n=0;n<5;n++)g.box(s*(.08+n*.154),1.32,.113,.151,2.045,.067,timber,4)
   for(const y of [.52,2.13])g.box(.396*s,y,.15,.75,.073,.073,0x3e3029)
   g.box(.137*s,1.33,.167,.079,.124,.04,0x95724a)
   // A small octagonal knocker against the face of the door.
   for(let j=0;j<8;j++){
    const at=(k,r)=>[.137*s+sin(k*PI/4)*r,1.292+cos(k*PI/4)*r,.195]
    g.quad(at(j,.061),at(j+1,.061),at(j+1,.046),at(j,.046),0xc1a171)
   }
  }
  g.box(0,2.425,.11,2.05,.192,.29,timber,4)
  g.box(0,2.552,.17,2.27,.133,.48,0x706f6a,2)
  g.box(0,2.682,.21,2.44,.13,.61,0x424646,1)
  for(let k=-6;k<=6;k++)g.box(k*.182,2.759,.219,.074,.063,.63,0x595956)
 })
}
export function elevations(city,g=new Timber()){
 for(const [x,z,u,v] of city.yardScreens){
  if(g.outside?.((x+u)/2,(z+v)/2,20))continue
  const w=hypot(u-x,v-z),height=w<3.2?1.74:1.98
  g.local((x+u)/2,(z+v)/2,-Math.atan2(v-z,u-x),()=>{
   g.surface('stone',()=>g.box(0,.205,0,w,.41,.31,0x887e70,2))
   g.surface('brick',()=>g.box(0,(height+.41)/2,0,w,height-.41,.285,0x988c79,2))
   g.box(0,height+.061,0,w,.122,.377,0x63605b)
   g.box(0,height+.18,0,w,.116,.54,0x464649,1,w,.15)
   g.box(0,height+.25,0,w,.056,.108,0x5b5c5c)
   for(let j=1;j<Math.ceil(w/3.8);j++){
    const a=w*j/Math.ceil(w/3.8)-w/2
    g.box(a,height*.5,0,.38,height,.39,0xaaa091,2)
   }
  })
 }
 const tailored=new Set((city.eastBank||[]).map(([i,j])=>i+'-'+j))
 for(const [index,j,style] of city.fronts){
  if(tailored.has(index+'-'+j))continue
  const [poly,height]=city.buildings[index],p=poly[0],k=(j+2)%p.length
  if(g.outside?.(p[j],p[j+1],34)||hasWaterfrontFront(p,j))continue
  const x=(p[j]+p[k])/2,z=(p[j+1]+p[k+1])/2
  const dx=p[k]-p[j],dz=p[k+1]-p[j+1],w=hypot(dx,dz)
  const a=-Math.atan2(dz,dx)+(ringArea(p)>0?PI:0)
  const h=city.roofs[index]?shopEave(height):Math.min(height-.42,height*.834)
  if(h<2.28)continue
  g.local(x,z,a,()=>{
   if(style===4){
    const span=Math.min(3.94,w*.73),head=Math.min(3.64,h*.66)
    g.box(0,.223,0,w,.446,.29,0x8b8175,2)
    g.box(0,head,.44,span+1.24,.27,1.16,0xb3ac9f)
    g.box(0,head/2,.19,span,head,.21,0x364849)
    for(let j=0;j<4;j++){
     const u=(j-1.5)*span/4
     g.box(u,head/2,.332,span/4-.064,head-.24,.055,0x67818b)
    }
    if(w>9)for(let k=0;k<Math.ceil(w/6);k++)g.box((k+.5)*w/Math.ceil(w/6)-w/2,h*.5,.068,.117,h,.25,0xc2bbad)
   }else wall(g,w,h,style,index+j)
  })
 }
 for(const [i,j] of city.doorways)door(g,city.buildings[i][0][0],j,i)
 return g.build('fronts')
}
function replicate(group,model,poses,materials,cast=true){
 if(!poses.length)return
 const base=model.build('avenue').children[0]
 const mesh=new T.InstancedMesh(base.geometry,base.material,poses.length)
 const mat=new T.Matrix4()
 poses.forEach(([x,z,a=0,s=1],i)=>mesh.setMatrixAt(i,mat.makeRotationY(a).scale(new T.Vector3(s,s,s)).setPosition(x,0,z)))
 mesh.castShadow=cast;mesh.receiveShadow=true
 mesh.computeBoundingSphere()
 group.add(mesh)
 if(materials)materials.push(base.material)
}
export function lamps(city,scene,materials){
 for(const kind of [0,1]){
  const g=new Timber(),h=kind?3.2:6.36,iron=0x484239
  g.pillar(0,0,0,.592,.155,iron,.126,6)
  g.pillar(0,0,.57,h-.57,.087,iron,.057,6)
  if(kind){
   g.box(0,h,0,.424,.096,.424,iron)
   g.box(0,h+.286,0,.31,.516,.31,0xffe6b7,13)
   for(let i=0;i<4;i++)g.box(.154*(i%2?1:-1),h+.284,.154*(i>1?1:-1),.032,.51,.032,iron)
   g.box(0,h+.68,0,.593,.27,.593,iron,0,.121,.121)
   g.pillar(0,0,h+.815,.13,.043,0xab874e)
  }else{
   g.box(.592,h,0,1.26,.108,.121,iron)
   g.box(1.19,h-.071,0,.55,.123,.3,0xffedd1,13)
  }
  replicate(scene,g,city.fixtures.filter(v=>v[3]===kind).map(([x,z,a])=>[x,z,a]),materials)
 }
}
export function greenery(city,group){
 setSeed(877)
 const shrub=new Timber()
 // Branching clumps along actual garden polygons.
 for(let k=0;k<23;k++){
  const a=2.4*k,x=.177*Math.sqrt(k)*cos(a),z=.177*Math.sqrt(k)*sin(a)
  const r=.18+rand()*.31,h=(1.34-.028*k)*(.84+rand()*.29)
  const col=[0x637637,0x79823f,0x63803d,0x8b9647,0x738a41][k%5]
  shrub.pillar(x,z,.02,h*.73,.119,col,r,6)
  shrub.pillar(x,z,h*.73,h*.28,r,col,.06,6)
 }
 replicate(group,shrub,city.shrubs.map(([x,z])=>[x,z,rand()*6.28,rand()*.49+.59]))
 const lush=new Batch()
 for(const [x,z] of city.lotusBeds){
  const r=.147+rand()*.234,a=rand()*PI*2,y=.203+rand()*.08
  const f=(u,d)=>[x+r*d*cos(a+u),y+.036*d*(.28+cos(u)),z+r*d*sin(a+u)]
  const c=new T.Color().setHSL(.205+rand()*.056,.39+rand()*.15,.32+rand()*.13,T.SRGBColorSpace)
  for(let i=0;i<6;i++){
   const u=i*.972
   lush.quad(f(0,.005),f(u,1),f(u+.486,1),f(u+.972,1),c,1,1,.71)
  }
  if(rand()<.093){
   const h=.485+rand()*.23
   lush.solid(strip(x-.012,z,x+.012,z,.019),.18,h,0x7b893e)
   for(let i=0;i<9;i++){
    const u=i*.698,pt=(a,b,d)=>[x+d*cos(a),h+b,z+d*sin(a)]
    lush.quad(pt(u-.31,.041,.052),pt(u,0,.017),pt(u+.31,.041,.052),pt(u,.149,.137),i%2?0xeb9ca0:0xfae5e1)
   }
  }
 }
 group.add(lush.mesh(undefined,false))
 verges(city,group)
}

// Three intersecting sprays of leaves form one clump. The leaf silhouette and
// individual flower heads are rendered once and shared across all four parks.
function verges(city,group){
 setSeed(214)
 const c=paint(512,256)
 for(let variant=0;variant<2;variant++){
  c.save()
  c.translate(variant*256,0)
  c.beginPath();c.rect(1,2,254,254);c.clip()
  for(let j=0;j<112;j++){
   const u=(rand()-.5)*1.99,h=(.71+rand()*.28)*(1-u*u*.6),tip=114*u
   const x=t=>128+tip*t+8*sin(t*3+j)
   const y=t=>260-226*h*t+16*(1-cos(t*3))
   c.strokeStyle='#524729';c.lineWidth=1.6
   c.beginPath();c.moveTo(x(0),y(0));c.quadraticCurveTo(x(.42),y(.7),x(1),y(1));c.stroke()
   for(let k=0;k<14;k++){
    const t=.19+.058*k,a=k%2?1:-1
    c.fillStyle='hsl('+(78+rand()*30)+',42%,'+(13+rand()*19+t*16)+'%)'
    c.beginPath();c.ellipse(x(t)+6*a,y(t),4+2*rand(),10+4*rand(),a*.94,0,6.29);c.fill()
   }
   if(variant&&rand()<.46)for(let i=0;i<7;i++){
    c.fillStyle=['#e7c1c0','#dd9288','#ffe5c1','#ebcca0'][i%4]
    c.beginPath();c.arc(x(1)+6*sin(i*2.4),y(1)+5*cos(i*2.4),2+rand()*3,0,6.29);c.fill()
   }
  }
  c.restore()
 }
 const b=new Batch()
 for(const [x,z,r] of city.verge){
  const rot=rand()*PI,flower=cos(x*.237+z*.391)>.78?.5:0
  for(let i=0;i<3;i++){
   const a=rot+i*PI/3,u=r*.531*cos(a),v=r*.531*sin(a)
   const point=(s,t)=>[x+s*u+v*t*.39,t*.78*r,z+s*v-u*t*.39]
   b.quad(point(-1,0),point(1,0),point(1,1),point(-1,1),i===1?0xe8efcf:0xffffff,.49,1,.48)
   for(let q=b.uv.length-12;q<b.uv.length;q+=2)b.uv[q]+=flower+.005
  }
 }
 group.add(b.mesh(new T.MeshLambertMaterial({map:texture(c),alphaTest:.42,side:T.DoubleSide,vertexColors:true})))
}
