// Near-field moving water. A continuous head for each vent, gravity-fed
// columns for the animal mouths and sheets for the stone overflow sills.
// The dimensions describe the model. They are not measured discharge data.
import * as T from 'three'

const {PI,cos,sin,sqrt}=Math
const level=.18

// A small, seamless field for surface slope, air entrainment and foam cells.
// Generate once; motion is entirely on the GPU and follows the water clock.
function aeration(){
 const w=128,n=16,bytes=new Uint8Array(w*w*4)
 let seed=76221
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const dots=Float32Array.from({length:n*n*3},rand)
 for(let j=0;j<w;j++)for(let i=0;i<w;i++){
  const x=i*n/w,z=j*n/w,offset=(j*w+i)*4
  let d=3,e=3,c=0
  for(let a=Math.floor(x)-1;a<=Math.floor(x)+1;a++)for(let b=Math.floor(z)-1;b<=Math.floor(z)+1;b++){
   const k=((a+n)%n+((b+n)%n)*n)*3
   const p=(x-a-dots[k])**2+(z-b-dots[k+1])**2
   if(p<d){e=d;d=p;c=dots[k+2]}
   else e=Math.min(e,p)
  }
  bytes[offset]=255*rand()
  bytes[offset+1]=255*rand()
  bytes[offset+2]=255*Math.max(0,1-4*(sqrt(e)-sqrt(d)))
  bytes[offset+3]=255*c
 }
 const map=new T.DataTexture(bytes,w,w)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

export function movingWater(lake){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  uniforms:{time:lake.uniforms.time,sun:lake.uniforms.sunCol,sunDir:lake.uniforms.sunDir,
    night:lake.uniforms.night,lanternMap:lake.uniforms.lanternMap,
    waterTint:lake.uniforms.base,field:{value:aeration()}},
  vertexShader:`
   uniform float time;
   uniform sampler2D field;
   attribute vec4 source;
   attribute float duration;
   varying vec4 shape;
   varying float travel;
   varying vec3 world;
   void main(){
    vec3 p=position;
    // Positive head = upwelling or jet impact, in vent-radius units.
    // Negative head = flow along a jet, in angular and flight-time units.
    shape=source;
    travel=duration;
    vec2 uv=source.xy;
    float seed=source.z;
    if(source.w>0.){
     float r=length(uv);
     vec2 q=uv*.041+vec2(seed*.7,seed*.53);
     vec2 noise=texture2D(field,q+vec2(.014,-.021)*time).rg-.5;
     float head=1.+.077*sin(time*4.3+seed)+.082*cos(time*2.1-seed);
     float swell=1.-smoothstep(.08,1.21,r);
     float crest=sin(19.*r-7.7*time+seed+noise.x*2.);
     float height=swell*(.59*head+.45*noise.x+.37*noise.y+.09*crest);
     p.xz+=source.w*(.327*noise+vec2(sin(seed+time*1.6),cos(seed+time*1.35))*.156)*swell;
     float wash=(.063+.049*crest)*(1.-smoothstep(.56,1.92,r));
     p.y+=source.w*max(.0,height+wash);
    }else{
     float t=uv.y*duration-time;
     vec2 f=texture2D(field,vec2(seed+sin(uv.x*6.283)*.014,t*.086)).rg-.5;
     float flutter=source.w*min(1.,uv.y*1.8);
     p.xy+=flutter*(f.xy+vec2(.42*sin(17.*t+seed),.34*cos(14.*t+seed)));
    }
    vec4 pos=modelMatrix*vec4(p,1.);
    world=pos.xyz;
    gl_Position=projectionMatrix*viewMatrix*pos;
   }`,
  fragmentShader:`
   uniform float time;
   uniform vec3 sun,sunDir,waterTint;
   uniform float night;
   uniform sampler2D lanternMap;
   uniform sampler2D field;
   varying vec4 shape;
   varying float travel;
   varying vec3 world;
   void main(){
    vec3 v=cameraPosition-world;
    float dist=length(v);
    if(dist>160.)discard;
    v/=max(.001,dist);
    vec3 n=normalize(cross(dFdx(world),dFdy(world)));
    vec2 q=shape.xy;
    float seed=shape.z;
    float r=length(q);
    bool well=shape.w>0.;
    vec2 flow;
    float opacity,white;
    if(well){
     // Two oppositely drifting scales break up the crest and thin its rim.
     vec2 d=q/max(.27,r);
     vec2 swirl=texture2D(field,.027*q+seed+vec2(.022,-.017)*time).rg-.5;
     float warp=dot(d,swirl);
     float phase=r*13.-time*6.+seed+warp*2.4;
     flow=.8*q+swirl*.05+.023*d*sin(phase);
     vec4 grain=texture2D(field,flow*.093+vec2(.071,.024)*time+seed);
     float mixAir=.56+.63*swirl.x+.5*swirl.y+.47*(grain.r-.5)+.26*sin(phase);
     float reach=r-.72*warp-.38*(grain.g-.5);
     float cap=1.-smoothstep(.22,1.32,reach);
     float trail=(1.-smoothstep(.74,1.96,reach))*smoothstep(.32,1.11,mixAir);
     white=clamp(cap*(.67+.32*mixAir)+.42*trail,0.,1.);
     opacity=clamp(.73*cap+.52*trail,0.,.88)*(.75+.37*grain.g);
     n=normalize(n+vec3(swirl.x,.23,swirl.y)*.61);
    }else{
     float u=q.y;
     flow=vec2(q.x*.82,(u*travel-time)*1.27)+seed;
     vec4 streak=texture2D(field,flow*vec2(.31,.041));
     float foam=.12+.48*u+.54*(streak.r-.5);
     white=clamp(foam,.0,1.);
     opacity=.39+.45*streak.g-.16*pow(max(0.,u),3.);
    }
    vec4 bubbles=texture2D(field,flow*vec2(1.,well?1.:.29)+vec2(.076,.043)*time);
    vec4 mist=texture2D(field,flow*.37-vec2(.046,.079)*time);
    n=normalize(n+.46*vec3(mist.rg-.5,bubbles.r-.5));
    float scatter=.58+.22*max(dot(n,sunDir),0.)+.13*bubbles.b+.45*(mist.a-.5);
    float fres=pow(1.-min(abs(dot(v,n)),1.),3.);
    float glint=pow(max(dot(n,normalize(sunDir+v)),0.),26.);
    vec3 sky=.14*vec3(.61,.78,1.)+.89*mix(sun,vec3(sun.r),.35);
    if(night>.5){
     vec2 uv=(vec2(1024.,1231.)+world.xz*vec2(.84,-.84))/2048.;
     sky+=vec3(.42,.29,.15)*texture2D(lanternMap,uv).g;
    }
    vec3 clear=waterTint*1.45+sky*(.13+.48*fres+.14*bubbles.b);
    vec3 foam=vec3(.87,.98,1.)*sky*scatter;
    vec3 c=mix(clear,foam,clamp(white+.19*bubbles.b+.32*(bubbles.a-.5),0.,1.));
    c+=sun*(1.7*glint+.54*mist.b*bubbles.b);
    if(well){
     opacity*=.73+.37*mist.a+.31*bubbles.b;
     // The water surface already reflects the catchment. Reduce reflected
     // air plumes in the underside pass so they never form a second crown.
     if(cameraPosition.y<.18)opacity*=.12;
    }
    opacity*=1.-smoothstep(71.,160.,dist);
    gl_FragColor=vec4(c,opacity);
    #include <colorspace_fragment>
   }`
 })
 return material
}

export class SpringMesh{
 xyz=[]
 source=[]
 duration=[]
 indices=[]
 add(x,y,z,u,v,phase,h,t=0){
  this.duration.push(t)
  this.xyz.push(x,y,z)
  this.source.push(u,v,phase,h)
 }
 row(first,columns){
  for(let i=0;i<columns;i++){
   const a=first+i,b=a+columns+1
   this.indices.push(a,a+1,b,b,a+1,b+1)
  }
 }
 // A central fan joined to successively wider rings. The outer vertices
 // are just above the water plane and fade seamlessly into its wave field.
 vent(x,z,h,r,seed){
  const count=r>.57?54:r>.19?30:16
  const rings=r>.57?28:r>.19?16:9
  const center=this.xyz.length/3
  const stretch=1+.09*sin(seed)
  this.add(x,level+.003,z,0,0,seed,h)
  for(let j=1;j<=rings;j++){
   const start=this.xyz.length/3,d=2*j/rings
   for(let k=0;k<=count;k++){
    const a=2*PI*k/count,u=d*cos(a),v=d*sin(a)
    const radius=r*(1+.105*sin(a*3+seed)+.08*cos(a*5+seed))
    this.add(x+radius*u*stretch,level+.003,z+radius*v/stretch,u,v,seed,h)
   }
   if(j===1)for(let k=0;k<count;k++)this.indices.push(center,start+k,start+k+1)
   else this.row(start-count-1,count)
  }
 }
 // The stream follows a horizontal launch with acceleration 9.81 m/s².
 // Conserve flux as velocity rises. Elliptic axes follow the local tangent.
 column(x,z,y,length,radius,dragon,seed){
  const duration=sqrt((y-level)/4.905),vx=length/duration
  const columns=12,rings=dragon?52:36
  const drop=y-level
  for(let i=0;i<=rings;i++){
   const f=i/rings,cosine=vx/Math.hypot(vx,9.81*f*duration)
   const slope=sqrt(Math.max(0,1-cosine*cosine))
   const r=radius*sqrt(cosine)
   const start=this.xyz.length/3
   for(let j=0;j<=columns;j++){
    const a=2*PI*j/columns
    const b=r*sin(a)*(dragon?1:.63)
    this.add(x+r*cos(a),y-drop*f*f+b*cosine,z+length*f+b*slope,j/columns,f,seed,dragon?-.028:-.05,duration)
   }
   if(i) this.row(start-columns-1,columns)
  }
 }
 // Gravity sheets independent of the surrounding horizontal lake surface.
 sheet(width,y,toY,point,seed){
  const columns=Math.ceil(width*9),rows=Math.ceil((y-toY)*14)+5
  for(let j=0;j<=rows;j++){
   const f=j/rows,start=this.xyz.length/3
   for(let i=0;i<=columns;i++){
    const u=width*(i/columns-.5)
    const [x,z]=point(u,f)
    this.add(x,y-(y-toY)*f*f,z,u,f,seed,-.034,sqrt((y-toY)/4.905))
   }
   if(j)this.row(start-columns-1,columns)
  }
 }
 build(material){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(this.xyz,3))
  geo.setAttribute('source',new T.Float32BufferAttribute(this.source,4))
  geo.setAttribute('duration',new T.Float32BufferAttribute(this.duration,1))
  geo.setIndex(this.indices)
  geo.computeBoundingSphere()
  geo.boundingSphere.radius+=.65
  const mesh=new T.Mesh(geo,material)
  mesh.renderOrder=1
  return mesh
 }
}
