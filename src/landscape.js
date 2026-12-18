import {willows} from './willow.js'
import {sites} from './sites.js'
import * as T from 'three'
import {Batch,setSeed,rand,paint,texture,strip} from './geometry.js'

function ground(city,satellite,scene){
 const res=innerWidth<760?2048:4096
 const ctx=paint(res)
 const [x0,z0,x1,z1]=city.bounds
 const w=x1-x0,d=z1-z0
 ctx.scale(res/w,res/d);ctx.translate(-x0,-z0)
 ctx.drawImage(satellite,x0,z0,w,d)
 ctx.fillStyle='rgba(195,183,156,.54)';ctx.fillRect(x0,z0,w,d)
 function line(r){
  ctx.moveTo(r[0],r[1]);for(let i=2;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1])
 }
 function fill(p,c){
  ctx.beginPath();for(const r of p){line(r);ctx.closePath()}
  ctx.fillStyle=c;ctx.fill('evenodd')
 }
 for(const p of city.parks)fill(p,'rgba(112,138,69,.51)')
 for(const p of city.paving)fill(p,'#c1b6a2')
 ctx.lineCap='round';ctx.lineJoin='round'
 const bridge=new Batch()
 const roads=city.roads.slice().sort((a,b)=>a[0]-b[0])
 const bridgeCol=['#bda990','#c4b69d','#80817c','#888984']
 for(let pass=0;pass<3;pass++)for(const [t,width,over,r] of roads){
  ctx.beginPath();line(r)
  if(pass===0){
   ctx.strokeStyle=t>=2?'#b2aea0':'#908664'
   ctx.lineWidth=width+(t>=2?2.8:.68)
  }else if(pass===1){
   ctx.strokeStyle=['#c7bda4','#b5ab9f','#8c8a83','#74777a'][t]
   ctx.lineWidth=width
  }else{
   if(over){
    for(let i=2;i<r.length;i+=2){
     const x=r[i-2],z=r[i-1],a=r[i],b=r[i+1],k=strip(x,z,a,b,width)
     bridge.solid(k,0,.74,'#827769',bridgeCol[t])
     if(['jiuqu','yuexia'].some(key=>{
      const p=sites[key]
      return Math.hypot((a+x)/2-p.x,(z+b)/2-p.z)<3.5
     }))continue
     for(const j of [0,4]){
      const l=strip(...k.slice(j,j+4),.2)
      bridge.solid(l,1.33,1.5,'#b7ad97')
      const n=Math.ceil(Math.hypot(a-x,b-z)/3.2)
      for(let m=0;m<n;m++){
       const u=k[j]+(k[j+2]-k[j])*m/n,v=k[j+1]+(k[j+3]-k[j+1])*m/n
       bridge.solid([u-.12,v-.12,u+.12,v-.12,u+.12,v+.12,u-.12,v+.12],.72,1.62,'#a89e88')
      }
     }
    }
   }
   if(t!==3)continue
   ctx.lineWidth=.24;ctx.strokeStyle='#ded8b9';ctx.setLineDash([4,5])
  }
  ctx.stroke()
 }
 ctx.setLineDash([])
 // Stone forecourts at the monuments, in their local frames.
 for(const [key,width,length,offset] of [['chaoran',54,52,42],['lixia',28,24,3],['jiefang',42,15,29],['dacheng',37,44,14]]){
  const [x,z,angle]=city.landmarks[key]
  ctx.save();ctx.translate(x,z);ctx.rotate(-angle)
  ctx.translate(-width/2,offset-length/2)
  ctx.fillStyle='#948876';ctx.fillRect(-1,-1,width+2,length+2)
  for(let i=0;i<width;i+=3)for(let j=0;j<length;j+=2){
   const light=66+rand()*9
   ctx.fillStyle='hsl(34,17%,'+light+'%)';ctx.fillRect(i,j,2.92,1.94)
  }
  for(const step of [1.5,3.2]){
   ctx.strokeStyle='#9e907e';ctx.lineWidth=.55;ctx.strokeRect(step,step,width-2*step,length-2*step)
  }
  if(key==='chaoran'){
   ctx.translate(width/2,length*.63)
   for(const rad of [8,7,4]){
    ctx.beginPath();ctx.arc(0,0,rad,0,Math.PI*2);ctx.stroke()
   }
  }
  ctx.restore()
 }
 // Static ground contact and fine-grained vegetation density.
 for(const [x,z,h] of city.trees){
  ctx.fillStyle='rgba(44,62,23,.26)';ctx.beginPath();ctx.arc(x,z,h*.48,0,Math.PI*2);ctx.fill()
 }
 for(const [p] of city.buildings){
  fill(p,'#534d41')
  for(const width of [6,2.5]){ctx.lineWidth=width;ctx.strokeStyle='rgba(53,45,33,.19)';ctx.stroke()}
 }
 const img=ctx.getImageData(0,0,res,res)
 for(let i=0;i<img.data.length;i+=4){
  const noise=rand()*23-11
  for(let j=0;j<3;j++)img.data[i+j]+=noise
 }
 ctx.putImageData(img,0,0)
 const mat=new T.MeshLambertMaterial({map:texture(ctx)})
 mat.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>',`
    #include <map_fragment>
    vec2 p=vMapUv*vec2(3129.,3218.);
    vec2 seam=smoothstep(vec2(0.),max(fwidth(p)*.55,vec2(.018)),abs(fract(p*vec2(1.,1.5))-.5));
    float grit=fract(sin(dot(floor(p*7.),vec2(12.98,78.23)))*4375.54);
    float fade=1.-smoothstep(.05,.65,length(fwidth(p)));
    diffuseColor.rgb*=mix(1.,.78+.14*min(seam.x,seam.y)+grit*.18,fade);
  `)
 }
 const ground=new T.Mesh(new T.PlaneGeometry(w,d),mat)
 ground.rotation.x=-Math.PI/2;ground.position.set((x0+x1)/2,0,(z0+z1)/2);ground.receiveShadow=true
 scene.add(ground,bridge.mesh())
 return ground
}
function shoreline(city,scene){
 const pools=['qushui','baotu','wulong','heihu','baishi','qifeng'].map(key=>sites[key])
 for(const site of Object.values(sites))if(site.water&&!pools.includes(site))pools.push(site)
 const bank=(x,z)=>pools.some(p=>{
  const dx=x-p.x,dz=z-p.z,c=Math.cos(p.angle),s=Math.sin(p.angle)
  const u=dx*c-dz*s,v=dx*s+dz*c
  if(p.water&&!p.regions.length&&p.water.some(([a,b])=>Math.hypot(a-u,b-v)<1.8))return true
  return p.regions.some(([a,b,r,t])=>u>=a&&u<=r&&v>=b&&v<=t)
 })
 const rim=new Batch()
 for(const [r,height,fence] of city.walls){
  for(let j=2;j<r.length;j+=2){
   const coords=[r[j-2],r[j-1],r[j],r[j+1]]
   const top=Math.max(.8,height)
   if(!fence){
    rim.solid(strip(...coords,.31),0,top,'#bbb6a9')
    rim.solid(strip(...coords,.46),top,top+.17,'#545658')
   }else{
    rim.solid(strip(...coords,.11),top-.12,top,'#696860')
    const n=Math.ceil(Math.hypot(coords[0]-coords[2],coords[1]-coords[3])/2.3)
    for(let i=0;i<n;i++){
     const u=coords[0]*(1-i/n)+coords[2]*i/n,v=coords[1]*(1-i/n)+coords[3]*i/n
     rim.solid([u-.07,v-.07,u+.07,v-.07,u+.07,v+.07,u-.07,v+.07],0,top,'#676662')
    }
   }
  }
 }
 for(const p of city.piers){
  rim.walls(p,.08,.95,'#87715c')
  rim.cap(p,.95,'#aa957b')
 }
 for(const area of city.water)for(const r of area)for(let i=0;i<r.length;i+=2){
  const j=(i+2)%r.length
  if(bank((r[i]+r[j])/2,(r[i+1]+r[j+1])/2))continue
  if(r[i]>-830&&r[i]<-818&&r[i+1]>608&&r[i+1]<616)continue
  const v=strip(r[i],r[i+1],r[j],r[j+1],.85)
  rim.solid(v,.01,.46,'#7e7667','#aba08b')
  const x=r[i],z=r[i+1],a=r[j]-x,b=r[j+1]-z,d=Math.hypot(a,b)
  // Stone coping follows the bends in the lake, park ponds and moat.
  if(d<.72||!(z<-220||x<-690||x>740||z>790&&z<915))continue
  const n=Math.ceil(d/1.57)
  for(let k=0;k<n;k++){
   const t=k/n,u=(k+.984)/n
   const stripTop=strip(x+a*t,z+b*t,x+a*u,z+b*u,.893)
   rim.solid(stripTop,.409,.519+.009*Math.sin(k+z),'#776f5f',k%3?'#aea493':'#b9ad9d')
  }
 }
 // At the Beixi inlet lay individual coping blocks along the mapped bends.
 for(const [x,z,a,b] of [[7.25,-136.8,15.3,-136.91],[7.35,-134.68,15.2,-134.78],
  [7.25,-136.8,7.55,-138.9],[7.55,-138.9,9.07,-139.82],[7.35,-134.68,7.49,-131.22]]){
  const dx=a-x,dz=b-z,n=Math.ceil(Math.hypot(dx,dz)/.9)
  for(let i=0;i<n;i++){
   const k=i/n,t=(i+.983)/n
   rim.solid(strip(x+dx*k,z+dz*k,x+dx*t,z+dz*t,.927),.434,.575+.012*Math.cos(i),'#817666',i%3?'#b4a889':'#c6bbac')
  }
 }
 scene.add(rim.mesh())
}
function treetops(city,scene){
 const count=8,ctx=paint(256*count,256)
 function branch(x,y,angle,r,depth){
  const len=(24+rand()*17)*(depth/3.3)
  const X=x+Math.cos(angle)*len,Y=y+Math.sin(angle)*len
  ctx.strokeStyle='#56462f';ctx.lineWidth=r;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.stroke()
  if(depth>0)for(let i=-1;i<=1;i+=2)branch(X,Y,angle+i*(.18+rand()*.5),r*.6,depth-1)
 }
 for(let n=0;n<count;n++){
  ctx.save();ctx.translate(n*256,0)
  const willow=n===1||n===5
  const tall=n===3||n===6
  const width=tall?64:92
  ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip()
  ctx.fillStyle='#574735';ctx.beginPath();ctx.moveTo(122,257);ctx.lineTo(126,107);ctx.lineTo(133,256);ctx.fill()
  for(let i=0;i<7;i++)branch(128,204,-Math.PI*.5+(rand()-.5)*1.7,4.8,3)
  const hue=[91,79,99,112,88,89,98,84][n]
  for(let i=0;i<102;i++){
   const t=rand()*Math.PI*2,f=Math.sqrt(rand()),x=128+Math.sin(t)*f*width,y=110+Math.cos(t)*f*(tall?85:74)
   const R=8+rand()*17,l=23+rand()*17+(110-y)*.105-(x-128)*.034
   if(willow)for(let k=0;k<6;k++){
    const length=(.54+rand()*.48)*(234-y),a=x+rand()*20-10
    ctx.fillStyle='hsla('+hue+',48%,'+l+'%,.75)'
    for(let j=0;j<length;j+=3)ctx.fillRect(a+Math.sin(.03*j)*4+rand()*3,y+j,1.6,5)
   }
   for(let k=0;k<252;k++){
    const angle=rand()*6.283,dist=Math.sqrt(rand())*R,dy=Math.sin(angle)*dist
    const light=l+rand()*14-8-dy*.36
    ctx.fillStyle='hsl('+hue+','+(27+rand()*19)+'%,'+light+'%)'
    const radius=.37+rand()*2.04
    ctx.beginPath();ctx.arc(x+Math.cos(angle)*dist,y+dy,radius,0,6.29);ctx.fill()
   }
  }
  ctx.restore()
 }
 const tex=texture(ctx)
 tex.anisotropy=2
 const leaf=new T.MeshLambertMaterial({map:tex,alphaTest:.36,side:T.DoubleSide,vertexColors:true})
 const batch=new Batch()
 // Two trunk planes and three smaller, upward tilted canopy lobes.
 for(const [x,z,h] of city.trees){
  const radius=h*(.41+rand()*.13),phase=rand()*6.28,tile=Math.floor(rand()*count)
  const tone=new T.Color().setScalar(.60+rand()*.46)
  for(let i=0;i<5;i++){
   const tuft=i>=2,a=phase+(tuft?2.094*i:Math.PI*i/2)
   const width=tuft?radius*.68:radius,dx=Math.cos(a)*width,dz=Math.sin(a)*width
   const off=tuft?radius*.32:0,slant=tuft?radius*.48:0
   const X=x+Math.sin(a)*off,Z=z-Math.cos(a)*off
   const sx=Math.sin(a)*slant,sz=-Math.cos(a)*slant
   const lo=tuft?h*.36:0,hi=tuft?h*(.86+rand()*.11):h
   batch.quad([X-dx+sx,lo,Z-dz+sz],[X+dx+sx,lo,Z+dz+sz],[X+dx-sx,hi,Z+dz-sz],[X-dx-sx,hi,Z-dz-sz],tone,1,1,.51)
   for(let j=batch.uv.length-12;j<batch.uv.length;j+=2){
    batch.uv[j]=(tile+.01+batch.uv[j]*.98)/count
    if(tuft&&batch.uv[j+1]===0)batch.uv[j+1]=.14
   }
  }
 }
 const mesh=batch.mesh(leaf)
 const attr=new Float32Array(mesh.geometry.attributes.position.count*3)
 city.trees.forEach(([x,z,h],i)=>{
  for(let k=i*90;k<i*90+90;k+=3){attr[k]=x;attr[k+1]=z;attr[k+2]=h}
 })
 mesh.geometry.setAttribute('stem',new T.BufferAttribute(attr,3))
 const norm=mesh.geometry.attributes.normal
 for(let i=0;i<norm.count;i++)norm.setXYZ(i,0,1,0)
 leaf.onBeforeCompile=s=>{
 s.vertexShader='attribute vec3 stem;\n'+s.vertexShader.replace('#include <project_vertex>',`
  #include <project_vertex>
  float nearTree=length(stem.xy-cameraPosition.xz);
  if(nearTree<stem.z*.48 && cameraPosition.y<stem.z*1.06)gl_Position=vec4(2.,2.,2.,1.);
 `)
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')}
 mesh.receiveShadow=false
 scene.add(mesh)
 return mesh
}
export function landscape(city,satellite,scene){
 const base=ground(city,satellite,scene)
 shoreline(city,scene)
 setSeed(31018)
 const trees=new T.Group()
 for(const s of Object.values(sites))for(const [x,z,h] of s.plants||[]){
  const a=Math.cos(s.angle),b=Math.sin(s.angle)
  city.trees.push([s.x+x*a+z*b,s.z+z*a-x*b,h])
 }
 treetops(city,trees)
 willows(trees)
 scene.add(trees)
 return {base,trees}
}
