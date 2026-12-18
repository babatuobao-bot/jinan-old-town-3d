// Summer at the waterline. Lotus beds follow the local frames of
// Lixia Island and the wharves. The reed groups hug rocks, never span the channel.
// Sources for colour and habit, not surveyed plant locations:
// https://news.e23.cn/jnnews/2026-06-26/2026062600038.html
// https://news.e23.cn/jnnews/2024-06-15/2024061500224.html
// https://www.sohu.com/a/591527205_121218495
import * as T from 'three'
import {bank} from './canal.js'

const {sin,cos,sqrt,PI}=Math,turn=2*PI
const level=.18
const green=[0x568442,0x53864b,0x89a94c,0x709850,0x52845b,0x70933c,0x456f41]
const rush=[0x597c38,0x879e49,0x739039,0x678634]
const tint=new T.Color()

export function littoral(city,trees,wind){
 let seed=80713
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const group=new T.Group()
 group.name='littoral'
 const material=new T.MeshPhongMaterial({
  vertexColors:true,side:T.DoubleSide,specular:0x272b23,shininess:19
 })
 // Anchor the base and move all petals and their stems with the same
 // smoothly varying wind field. The leaf veins use disk coordinates.
 material.onBeforeCompile=s=>{
  s.uniforms.littoralTime=wind.time
  s.uniforms.littoralWind=wind.breeze
  s.vertexShader='uniform float littoralTime,littoralWind; varying vec2 bladePoint;\n'+s.vertexShader.replace('#include <begin_vertex>', `
   #include <begin_vertex>
   bladePoint=uv;
   float tip=clamp(position.y-.18,0.,1.25);
   float phase=dot(position.xz,vec2(.61,.39));
   float gust=sin(littoralTime*1.43+phase)+.37*sin(littoralTime*2.73+phase*.73);
   transformed.xz+=vec2(.022,.011)*gust*tip*tip*littoralWind;
  `)
  s.fragmentShader='varying vec2 bladePoint;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(bladePoint.x<1.1){
    float d=length(bladePoint);
    float a=atan(bladePoint.y,bladePoint.x+1.e-6);
    float v=abs(sin(8.*a+.15*sin(10.*d)))*d;
    float detail=1.-smoothstep(2.,9.,length(vViewPosition));
    float width=max(.051,3.4*length(fwidth(bladePoint))+.013);
    float veins=(1.-smoothstep(.001,width,v))*.057/width;
    float branches=1.-smoothstep(.01,.14,abs(sin(22.*d-6.*v)));
    float rim=smoothstep(.87,.985,d);
    diffuseColor.rgb*=1.+detail*(.55*veins+.16*branches+.045*sin(43.*a+2.*d))+.2*rim;
   }else if(bladePoint.x>3.){
    float f=bladePoint.y;
    float silk=sin(30.*bladePoint.x+f*4.)*sin(PI*f);
    diffuseColor.rgb*=1.+.042*silk;
   }
  `).replace('#include <opaque_fragment>',`
   #if NUM_DIR_LIGHTS > 0
    // Thin tissue scatters some of the light incident from behind.
    float wrap=max(0.,-dot(normal,directionalLights[0].direction));
    float transmission=bladePoint.x>3.? .25*bladePoint.y : .057;
    outgoingLight+=diffuseColor.rgb*directionalLights[0].color*transmission*wrap;
   #endif
   #include <opaque_fragment>
  `)
 }
 const positions=[],colors=[],uv=[],index=[]
 const point=(x,y,z,color,shade=1,u=2,v=2)=>{
  positions.push(x,y,z)
  tint.setHex(color).multiplyScalar(shade)
  colors.push(tint.r,tint.g,tint.b)
  uv.push(u,v)
  return positions.length/3-1
 }
 function finish(name){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(index)
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
  geo.boundingSphere.radius+=.08
  const mesh=new T.Mesh(geo,material)
  mesh.name=name;mesh.castShadow=mesh.receiveShadow=true
  group.add(mesh)
  positions.length=colors.length=uv.length=index.length=0
 }
 function ring(a,b,n){
  for(let j=0;j<n;j++){
   const k=(j+1)%n
   index.push(a+j,b+j,b+k,a+j,b+k,a+k)
  }
 }
 function stem(x,z,h,r,color){
  const a=rand()*turn,skew=h*.086
  const n=4,base=positions.length/3,bends=h>.32
  for(const t of bends?[0,.53,1]:[0,1])for(let i=0;i<n;i++){
   const theta=i*turn/n,l=r*(1.24-.24*t)
   const u=(1-t)*skew,v=sin(t*PI)*skew*.32
   point(x+l*cos(theta)+u*sin(a)-v*cos(a),level-.035+(h-level+.035)*t,z+l*sin(theta)+u*cos(a)+v*sin(a),color,.31+.67*t)
  }
  ring(base,base+n,n)
  if(bends)ring(base+n,base+2*n,n)
 }
 function leaf(x,z,r,y,s,raised){
  const c=green[Math.floor(rand()*green.length)],low=y<.26
  const phase=rand()*turn,tilt=Math.min((y-level)*.73,(.06+rand()*.55)*r)
  const n=low?20:24,curve=raised?.08+.26*rand():low?.042:.116
  stem(x,z,y,.007+.013*r,0x577639)
  const core=point(x,y,z,c,.68,0,0)
  // Fold the rim in broad asymmetric waves. Floating leaves sit flatter.
  for(const f of [.58,1])for(let j=0;j<n;j++){
   const theta=turn*j/n,a=theta+phase
   const bend=.081*sin(2*theta+s)+.075*cos(3*theta+1.71*s)
   const ripple=.041*sin(7*theta+phase)+.025*cos(9*theta+s)
   const q=f*r*(1+.035*cos(theta*5+s)+.058*sin(theta*2+s)+ripple)
   const lift=r*f*(curve*f+(bend+ripple*f*f)*(low?.19:1))+tilt*f*cos(theta)
   point(x+q*cos(a),Math.max(.194,y+lift),z+q*sin(a),c,.62+.47*f+.088*sin(a*7),f*cos(theta),f*sin(theta))
  }
  for(let j=0;j<n;j++)index.push(core,core+1+(j+1)%n,core+1+j)
  ring(core+1+n,core+1,n)
 }
 function pod(x,z,y,ripe){
  const c=ripe?0x98ad43:0xf7bd25,d=ripe?0x597634:0xd8892d
  const r=ripe?.061:.037,h=ripe?.087:.071
  const base=positions.length/3
  for(const t of [0,1])for(let i=0;i<12;i++){
   const a=i*turn/12,radius=t?r:.012
   point(x+radius*cos(a),y+h*t,z+radius*sin(a),t?c:d)
  }
  ring(base,base+12,12)
  const top=point(x,y+h+.007,z,c,1.17)
  for(let i=0;i<12;i++)index.push(top,base+12+(i+1)%12,base+12+i)
  if(ripe)for(let i=0;i<9;i++){
   const a=i*2.4,q=.014*sqrt(i),stem=positions.length/3
   for(let j=0;j<5;j++){
    const b=turn*j/5
    point(x+q*cos(a)+.008*cos(b),y+h+.0078-q*.116,z+q*sin(a)+.008*sin(b),0x574f21)
   }
   index.push(stem,stem+2,stem+1,stem,stem+3,stem+2,stem,stem+4,stem+3)
  }
 }
 function lotus(x,z,y,size,full=false){
  stem(x,z,y,.012,0x657633)
  if(rand()<.115&&!full){pod(x,z,y,true);return}
  const bud=rand()<.255&&!full,white=rand()<.19&&!full
  const outer=white?0xffc7da:0xe22266,inner=white?0xfff7e8:0xff95b5
  const a0=rand()*turn,petals=bud?7:full?23:15,spread=full?1.12:.7+.46*rand()
  const leanX=.47*(rand()-.5),leanZ=.47*(rand()-.5)
  for(let i=0;i<petals;i++){
   const a=a0+2.39996*i+.25*rand(),t=i/petals
   const radial=(bud?.006:(.17-.13*t)*spread)*size
   const H=(bud?.196:(.073+.146*t)/spread)*size*(.87+.23*rand())
   const offset=(u,v,h,c,l,k,f)=>point(x+u*cos(a)-v*sin(a)+leanX*h,y+h,z+u*sin(a)+v*cos(a)+leanZ*h,c,l,5+k,f)
   const base=offset(.009,0,-.011,0xd7a537,.74,0,0)
   const w=(bud?.031:.067-.019*t)*size
   const twist=.48*(rand()-.5)
   for(const f of [.19,.43,.68,.87]){
    const r=radial*f+(bud?.039:.013)*sin(PI*f)*size
    const width=w*sin(PI*f)**.71
    const h=(bud?f:.42*f+.58*f*f)*H+.014*sin(PI*f)
    const edge=f>.8&&!white?0xff658e:f<.36?0xffedce:inner
    offset(r,-width,h-width*twist,edge,.88+f*.21,-1,f)
    offset(r+.007,0,h-width*.35,f>.83&&!white?0xffb5bf:0xffece5,1,0,f)
    offset(r,width,h+width*twist,edge,.88+f*.21,1,f)
   }
   const tip=offset(radial,twist*w,H,outer,1.04,0,1)
   const l=base+1
   index.push(base,l,l+1,base,l+1,l+2)
   for(let b=l;b<l+9;b+=3)for(let n=b;n<b+2;n++)index.push(n,n+3,n+4,n,n+4,n+1)
   index.push(l+9,tip,l+10,l+10,tip,l+11)
  }
  if(!bud)pod(x,z,y,false)
 }
 // Keep the mapped centre, footprint and number of stems of each patch.
 function bed(x,z,rx,rz,count,angle=0,pond=false,showcase=-1){
  const start=rand()*turn,leaves=[],flowers=[]
  for(let i=0;i<count;i++){
   const a=start+i*2.39996,f=sqrt((i+.5)/count)
   const u=rx*f*cos(a),v=rz*f*sin(a)
   const X=x+cos(angle)*u+sin(angle)*v,Z=z+cos(angle)*v-sin(angle)*u
   const raised=rand()>.24+.33*f
   let y=raised?.34+rand()*(pond?.3:.44):.201+.034*rand()
   const r=pond?.18+.124*rand():.263+.251*rand()
   const full=i===showcase
   const lx=full?X+(pond?1.38:-1)*r*.79:X,lz=full?Z-r*.61:Z
   // Raise emerging leaves above overlapping floating pads.
   if(!raised&&leaves.some(p=>p.y<.26&&(lx-p.x)**2+(lz-p.z)**2<(r+p.r)**2))
    y=.31+.055*cos(a)
   leaf(lx,lz,r,y,a,raised)
   leaves.push({x:lx,z:lz,r,y})
   if(i%9===1||full){
    const save=seed,scale=(pond?.82:1)*(.79+.33*rand())
    const h=Math.max(y+.188,.54+rand()*(pond?.37:.61))
    const begin=positions.length
    lotus(X+.137,Z+.09,full?(pond?.949:1.183):h,full?(pond?1.07:1.15):scale,full)
    flowers.push({begin,end:positions.length,x:X+.137,z:Z+.09,full})
    // A change in the feature flower must not move the surrounding leaves.
    if(full)seed=save
   }
  }
  // Search around each flower for a gap between leaf disks.
  for(const {begin,end,x,z,full} of flowers){
   if(full)continue
   let dx=0,dz=0,best=-Infinity
   for(let j=0;j<48;j++){
    const r=(pond?.45:.64)*sqrt(j/48)
    const u=r*cos(j*2.4),v=r*sin(j*2.4)
    let clearance=Infinity
    for(const leaf of leaves){
     const d2=(x+u-leaf.x)**2+(z+v-leaf.z)**2
     if(d2<1)clearance=Math.min(clearance,sqrt(d2)-leaf.r)
    }
    const score=Math.min(.115,clearance)-.16*r
    if(score>best){best=score;dx=u;dz=v}
   }
   for(let k=begin;k<end;k+=3){positions[k]+=dx;positions[k+2]+=dz}
  }
 }
 // Arching folded swords with dark bases. A raised rib catches light
 // on the concave side; the tips curl back towards the reflecting surface.
 function tuft(x,z,h){
  for(let i=0;i<13;i++){
   const a=i*2.4+rand()*.6
   const c=rush[i%4],w=.014+.022*rand(),l=h*(.52+.47*rand())
   const lean=(i/12)**.77
   let j=positions.length/3
   for(const t of [0,.52,.84]){
    const r=.021+lean*(.075+l*.67*t*t),up=l*(1.14*t-.61*lean*t**3)
    for(let k=-1;k<=1;k++){
     const dx=k*w*(1.-.48*t),dz=r+(k===0?.009:0)
     point(x+dz*cos(a)+dx*sin(a),level-.047+up,z+dz*sin(a)-dx*cos(a),c,.29+t*.86+(k===0?.114:0))
    }
   }
   const r=.096+l*.67*lean
   const tip=point(x+r*cos(a),level-.047+l*(1.14-.61*lean),z+r*sin(a),c,1.25)
   for(let k=0;k<6;k+=3)for(let n=j+k;n<j+k+2;n++)index.push(n,n+3,n+4,n,n+4,n+1)
   index.push(j+6,tip,j+7,j+7,tip,j+8)
  }
 }
 function edge(x,z,X,Z,n,h){
  for(let i=0;i<n;i++){
   const f=(i+.125+rand()*.75)/n
   tuft(x+(X-x)*f+rand()*.21-.105,z+(Z-z)*f+rand()*.21-.105,h*(.58+rand()*.53))
  }
 }
 // Existing Lixia Island and wharf patches, in their local frames.
 const [lx,lz,a]=city.landmarks.lixia
 const island=(u,v,rx,rz,n,showcase)=>bed(lx+cos(a)*u+sin(a)*v,lz+cos(a)*v-sin(a)*u,rx,rz,n,a,false,showcase)
 island(-29.258,32.677,10.712,4.068,175,127)
 island(-46.343,1.48,4.349,12.519,206)
 island(30.617,-14.717,5.428,11.723,155)
 finish('lixia-lotus')
 bed(-62.631,-242.276,11.067,4.552,165)
 bed(-425.359,-713.478,16.729,4.787,196)
 bed(-513.927,-711.662,11.67,5.39,185)
 finish('daming-lotus')
 // Wulong lotus pond, OSM way 616245938. Leave the zigzag path open.
 for(const [x,z,n,showcase] of [[-870.14,530.99,54,14],[-855.89,541.74,40],[-858.75,548.86,25],[-864.67,551.97,23],[-873.39,538.61,25]])
  bed(x,z,.309*sqrt(n),.309*sqrt(n),n,0,true,showcase)
 edge(-853.19,544.51,-853.41,546.59,8,.69)
 edge(-876.86,529.08,-876.44,531.15,6,.53)
 finish('wulong-lotus')
 // Baishi and Jiunü springs: stay out of the main channel and leave
 // the spring mouths, steps and the name stone unobstructed.
 edge(802.03,844.18,804.63,845.36,10,.94)
 edge(807.95,844.93,808.41,847.39,9,.54)
 edge(813.68,843.86,814.67,845.33,6,.69)
 edge(780.37,847.02,781.31,846.46,5,.76)
 edge(785.99,847.04,786.64,847.64,6,.72)
 edge(788.58,847.91,789.52,847.15,5,.49)
 edge(654.22,874.95,657.31,874.76,10,.52)
 edge(670.22,870.51,673.16,870.81,10,.65)
 finish('moat-sedges')
 // Low, intermittent growth alongside the canal, set below quay level.
 for(const [side,start,n] of [[-1,57.42,5],[1,51.78,6],[-1,36.44,5],[1,79.03,4]]){
  for(let i=0;i<n;i++){
   const z=start+i*.232
   tuft(bank(side,z)-side*(.167+.113*rand()),z,.251+.259*rand())
  }
 }
 finish('qushui-sedges')
 trees.add(group)
 return group
}
