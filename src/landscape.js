import {treetops} from './canopy.js'
import {willows} from './willow.js'
import {sites} from './sites.js'
import * as T from 'three'
import {Batch,rand,paint,texture,strip} from './geometry.js'

function ground(city,satellite,scene){
 const res=globalThis.mobileViewer?1024:innerWidth<760?2048:4096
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
export function shoreline(city,scene,focus){
 const far=(x,z)=>focus&&(Math.abs(x-focus.x)>155||Math.abs(z-focus.z)>155)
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
   if(far(r[j-2],r[j-1])&&far(r[j],r[j+1]))continue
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
  if(far(p[0][0],p[0][1]))continue
  rim.walls(p,.08,.95,'#87715c')
  rim.cap(p,.95,'#aa957b')
 }
 // At Heihu the pool and the moat share a spillway. Split only the
 // long coping segment at the west jamb, leaving the two rings intact.
 function coping(r){
  for(let i=0;i<r.length-3;i+=2){
   if(r[i]===729.29&&r[i+1]===866.02&&r[i+2]===753.99)
    return [...r.slice(0,i+2),744.28,865.81,...r.slice(i+2)]
  }
  return r
 }
 for(const area of city.water)for(const r of area.map(coping))for(let i=0;i<r.length;i+=2){
  const j=(i+2)%r.length
  if(far(r[i],r[i+1])&&far(r[j],r[j+1]))continue
  if((r[i]===753.99&&r[j]===744.28||r[j]===753.99&&r[i]===744.28)&&Math.abs(r[i+1]-866)<.5)continue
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
  if(far(x,z))continue
  const dx=a-x,dz=b-z,n=Math.ceil(Math.hypot(dx,dz)/.9)
  for(let i=0;i<n;i++){
   const k=i/n,t=(i+.983)/n
   rim.solid(strip(x+dx*k,z+dz*k,x+dx*t,z+dz*t,.927),.434,.575+.012*Math.cos(i),'#817666',i%3?'#b4a889':'#c6bbac')
  }
 }
 if(!rim.p.length)return
 const mesh=rim.mesh()
 scene.add(mesh)
 return mesh
}
export function landscape(city,satellite,scene,wind){
 const base=ground(city,satellite,scene)
 if(!globalThis.mobileViewer)shoreline(city,scene)
 const trees=new T.Group()
 for(const s of Object.values(sites))for(const [x,z,h] of s.plants||[]){
  const a=Math.cos(s.angle),b=Math.sin(s.angle)
  city.trees.push([s.x+x*a+z*b,s.z+z*a-x*b,h])
 }
 treetops(city,trees,scene,wind)
 willows(trees,wind)
 scene.add(trees)
 return {base,trees}
}
