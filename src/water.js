import * as T from 'three'
import {Batch,paint} from './geometry.js'

// One model datum for the connected sheets. Bed tint and extinction are
// optical estimates, not bathymetry. Distances below are model metres.
const level=.18
function bankMap(city){
 const ctx=paint(globalThis.mobileViewer?768:2048),cx=1072,cz=896,k=.866
 if(globalThis.mobileViewer)ctx.scale(.375,.375)
 ctx.fillStyle='#000';ctx.fillRect(0,0,2048,2048)
 ctx.translate(cx,cz);ctx.scale(k,k);ctx.lineJoin='round'
 ctx.beginPath()
 for(const poly of city.water)for(const r of poly){
  ctx.moveTo(r[0],r[1])
  for(let i=2;i<r.length;i+=2)ctx.lineTo(r[i],r[i+1])
  ctx.closePath()
 }
 // An approximately exponential fall-off on every outer ring and island.
 for(let i=20;i>0;i--){
  const width=i*.42+i*i*.064
  ctx.lineWidth=width
  ctx.strokeStyle='rgb('+Math.round(255*Math.exp(-width*.113))+' 0 0)'
  ctx.stroke()
 }
 const tex=new T.CanvasTexture(ctx.canvas)
 tex.flipY=false
 return tex
}

// Seamless periodic height derivatives in RG, a pebble bed in B, and
// folded highlights in A. Filtering the slopes rather than the heights
// makes small ripples merge into the reflected sky at long distances.
function relief(){
 let seed=137
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const N=256,heights=new Float32Array(N*N),cells=32
 const data=new Uint8Array(N*N*4),anchors=Float32Array.from({length:cells*cells*3},rnd)
 for(const [freq,amp] of [[4,3],[8,1.7],[16,.88],[32,.32],[64,.136]]){
  const grid=Float32Array.from({length:freq*freq},rnd),m=freq-1
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const u=x*freq/N,v=y*freq/N,i=Math.floor(u),j=Math.floor(v)
   const a=(u-i)**2*(3-2*(u-i)),b=(v-j)**2*(3-2*(v-j))
   const row=t=>grid[i+(t&m)*freq]*(1-a)+grid[((i+1)&m)+(t&m)*freq]*a
   heights[x+y*N]+=amp*((1-b)*row(j)+b*row(j+1))
  }
 }
 const height=(x,y)=>heights[(x&255)+(y&255)*N]
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const k=(x+y*N)*4
  const dx=height(x+1,y)-height(x-1,y),dy=height(x,y+1)-height(x,y-1)
  data[k]=128+126*Math.tanh(dx*4.3);data[k+1]=128+126*Math.tanh(dy*4.3)
  const a=x/8,b=y/8
  let first=10,second=11,albedo=0,edge=0
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const X=Math.floor(a)+i,Y=Math.floor(b)+j,q=((X&31)+(Y&31)*cells)*3
   const u=a-X-anchors[q],v=b-Y-anchors[q+1],d=u*u+v*v
   if(d<first){
    second=first;first=d;albedo=anchors[q+2];edge=u+v
   }else if(d<second)second=d
  }
  const seam=Math.sqrt(second)-Math.sqrt(first)
  data[k+2]=T.MathUtils.clamp(65+albedo*102+edge*28+Math.min(.15,seam)*218+rnd()*27,2,254)
  data[k+3]=255*Math.exp(-13*seam)
 }
 const tex=new T.DataTexture(data,N,N)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter
 tex.needsUpdate=tex.generateMipmaps=true
 return tex
}
const vertex=`
 #include <common>
 #include <shadowmap_pars_vertex>
 varying vec3 world;
 varying vec4 screen;
 void main(){
  world=position;
  screen=projectionMatrix*viewMatrix*vec4(world,1.);
  gl_Position=screen;
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(world+vec3(0.,.018,0.),1.);
  #endif
 }`
const fragment=`
 #include <common>
 #include <packing>
 #include <shadowmap_pars_fragment>
 varying vec3 world;
 varying vec4 screen;
 uniform sampler2D reflection,relief,shores,lanternMap;
 uniform float time,fogDensity,breeze,evening,night;
 uniform vec3 fogColor,sunDir,sunCol;

 float sunlight(){
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
   DirectionalLightShadow s=directionalLightShadows[0];
   vec4 sc=vDirectionalShadowCoord[0];
   float edge=max(abs(sc.x-.5),abs(sc.y-.5));
   float direct=getShadow(directionalShadowMap[0],s.shadowMapSize,s.shadowIntensity,s.shadowBias,s.shadowRadius,sc);
   return mix(direct,1.,smoothstep(.405,.498,edge));
  #else
   return 1.;
  #endif
 }

 // Disturbance radiates out from a vent. The phase delay depends on
 // distance and two wavelengths combine to break up concentric circles.
 vec2 ring(vec2 d,float r,float seed,float t){
  float l=length(d)+.002;
  float q=l/(r+.16);
  float f=l*11.4-t*5.86+seed+.29*sin(dot(d,vec2(4.,-3.))+seed+t);
  return d/l*(cos(f)+.35*sin(f*1.72+q+t))*.072*(1.-smoothstep(.3,5.45,q));
 }
 vec2 wake(vec2 p,float t){
  vec2 s=vec2(0.);
  if(length(p-vec2(-833.,1047.))<10.){
   s+=ring(p-vec2(-833.514,1044.137),.76,1.8,t);
   s+=ring(p-vec2(-832.824,1046.697),.92,3.4,t);
   s+=ring(p-vec2(-832.837,1049.072),.81,5.1,t);
  }else if(length(p-vec2(751.,874.))<8.){
   s+=ring(p-vec2(754.396,873.394),.39,.5,t);
   s+=ring(p-vec2(751.229,874.126),.39,2.9,t);
   s+=ring(p-vec2(748.062,874.857),.39,4.,t);
  }else if(length(p-vec2(-843.78,426.51))<10.){
   for(int i=-2;i<=2;i++)s+=ring(p-vec2(-843.78,426.51+float(i)*3.2),.23,float(i),t);
  }else if(length(p-vec2(808.,844.))<6.){
   s+=ring(p-vec2(809.933,846.193),.36,2.5,t);
   s+=ring(p-vec2(806.233,844.193),.25,4.,t);
  }
  return s;
 }
 void main(){
  vec2 p=world.xz;
  vec3 view=cameraPosition-world;
  float dist=max(.001,length(view));view/=dist;
  float bank=texture2D(shores,clamp((p*.866+vec2(1072.,896.))/2048.,.001,.999)).r;
  float lake=1.-smoothstep(-265.,-188.,p.y);
  float moat=max(smoothstep(829.,857.,p.y)*smoothstep(125.,444.,p.x),smoothstep(823.,917.,p.x));
  float pond=(1.-lake)*(1.-moat);
  float nearWater=1.-smoothstep(24.,90.,dist);
  float direct=sunlight();
  float wind=breeze*mix(.78,1.4,lake)*(1.-.41*bank);
  float t=time;
  mat2 axis=mat2(.819,-.574,.574,.819);
  vec2 q=axis*p;
  vec2 longWave=texture2D(relief,q*vec2(.014,.048)-vec2(.004,.019)*t).rg-.5;
  vec2 crossWind=texture2D(relief,p.yx*vec2(.077,.132)+vec2(.021,-.037)*t).gr-.5;
  vec2 shortWave=texture2D(relief,q*vec2(.216,.39)-t*vec2(.046,.085)+.018*longWave).gr-.5;
  float gust=.72+.61*texture2D(relief,p*.004-vec2(.011,.004)*t).r;
  vec2 fetch=texture2D(relief,q*vec2(.0031,.0096)-vec2(.001,.005)*t).rg-.5;
  vec2 slope=wind*gust*(longWave*.102+crossWind*.061+shortWave*.055+fetch*.047);
  if(nearWater>0.)slope+=nearWater*wake(p,t);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  float ndv=clamp(dot(n,view),0.,1.);
  vec2 coord=screen.xy/screen.w*vec2(.5,-.5)+.5;
  vec3 tilt=mat3(viewMatrix)*vec3(slope.x,0.,slope.y);
  vec2 offset=vec2(tilt.x*.13,tilt.z*.30+tilt.y*.17);
  offset*=mix(1.,.4,bank)*mix(1.,.29,smoothstep(50.,680.,dist));
  vec2 uv=clamp(coord+offset,.001,.999);
  vec3 mirror=texture2D(reflection,uv).rgb;
  // Warm light in the reflected windows stretches across wave troughs.
  if(night+evening>.01){
   vec2 smear=vec2(.0004,.0045+.024*abs(slope.x));
   vec3 glint=max(texture2D(reflection,uv+smear).rgb,texture2D(reflection,uv-smear).rgb);
   mirror+=max(glint-mirror,vec3(0.))*(.46*night+.12*evening);
  }
  float depth=mix(.53+lake*.42,.094,bank);
  vec2 bed=p-view.xz*depth*.64+slope*.57;
  vec2 mottle=texture2D(relief,bed*.018).rg;
  vec2 detail=texture2D(relief,bed*.0061).gr;
  float silt=clamp(mottle.y*.46+detail.x*.51+.27*crossWind.y,0.,1.);
  float gravel=texture2D(relief,bed*vec2(.31,.39)).b;
  vec3 bedTint=mix(vec3(.039,.37,.295),vec3(.16,.32,.18),silt*silt);
  vec3 pondTint=mix(vec3(.024,.188,.17),bedTint,.25+.65*bank);
  vec3 lakeTint=mix(vec3(.037,.122,.118),vec3(.122,.231,.145),bank);
  vec3 riverTint=mix(vec3(.019,.125,.113),vec3(.081,.263,.213),bank);
  vec3 bottom=pondTint*pond+lakeTint*lake+riverTint*moat;
  bottom*=.68+.39*mottle.x+.18*detail.y+.28*(gravel-.6)*nearWater;
  bottom*=1.+.23*fetch.x+.12*longWave.y;
  bottom=mix(bottom,bottom*vec3(.82,.81,.79),moat);
  // Light refracted onto a displaced bed. Two sliding caustic lattices
  // lose contrast under trees, in deep water and at grazing angles.
  float bedLight=nearWater*direct*(.14+.86*bank)*(.16+.84*ndv);
  vec2 web=bed*.081+longWave*.023+crossWind*.008;
  float caustic=texture2D(relief,web+t*.004).a+texture2D(relief,web.yx*.64-t*.006).a;
  bottom*=mix(vec3(.205,.29,.33),vec3(1.1,1.02,.94),direct);
  bottom*=1.-.48*smoothstep(.71,.95,bank);
  bottom+=bedLight*(.024+.19*caustic)*vec3(.65,.91,.64);
  bottom*=mix(vec3(1.),vec3(1.05,.72,.56),evening);
  bottom*=mix(vec3(1.),vec3(.073,.127,.214),night);
  if(night+evening>.0){
   float lamps=texture2D(lanternMap,(vec2(1024.,1231.)+bed*vec2(.84,-.84))/2048.).g;
   bottom+=vec3(.127,.084,.027)*lamps*(.33*evening+night)*(.44+bank);
  }
  float fresnel=.034+.89*pow(1.-ndv,4.);
  float reflectance=mix(.21+.133*lake+.102*moat,.94,fresnel);
  reflectance+=.08*pond*(1.-direct);
  reflectance+=night*.16+evening*.102;
  vec3 water=mix(bottom,mirror,min(.94,reflectance));
  float sparkle=smoothstep(.12,.58,dot(slope,normalize(vec2(.6,.43)))*3.+.14*longWave.r);
  water+=sunCol*direct*sparkle*(.085+.2*lake)*(1.-ndv);
  vec3 halfDir=normalize(view+sunDir);
  float h=clamp(dot(halfDir,n),0.,1.);
  float glitter=pow(h,1540.)*3.9+pow(h,130.)*.088;
  water+=sunCol*direct*glitter;
  vec2 edge=min(p-vec2(-1750.,-1425.),vec2(1340.,1750.)-p);
  water=mix(fogColor,water,exp(-pow(dist*fogDensity,2.))*smoothstep(0.,325.,min(edge.x,edge.y)));
  gl_FragColor=vec4(water,1.);
  #include <colorspace_fragment>
 }`

export function water(city,scene,renderer,base,sky,wind){
 const batch=new Batch()
 for(const p of city.water)batch.cap(p,level,'white')
 const mirror=new T.PerspectiveCamera(),size=new T.Vector2()
 const rt=new T.WebGLRenderTarget(1,1,{type:!globalThis.mobileViewer&&renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType})
 const uniforms={...T.UniformsUtils.clone(T.UniformsLib.lights),shores:{value:bankMap(city)},reflection:{value:rt.texture},
  relief:{value:relief()},lanternMap:{value:null},...wind,base:{value:new T.Color('#397c7a')},fogColor:sky.uniforms.horizon,
  fogDensity:{value:scene.fog.density},evening:sky.uniforms.evening,night:sky.uniforms.night}
 const obj=batch.mesh(new T.ShaderMaterial({side:T.DoubleSide,uniforms,lights:true,vertexShader:vertex,fragmentShader:fragment}),false)
 scene.add(obj)
 const look=new T.Vector3()
 const plane=new T.Plane(),normal=new T.Vector3(0,1,0),clip=new T.Vector4(),corner=new T.Vector4()
 // Keep secondary cameras from reading reflections belonging to another
 // projection or sampling their own framebuffer.
 const streetMirror={value:rt.texture},streetPass={value:1},wetRoad={value:0}
 // Qu Shui Ting's raised stone path, the boat landing and Furong's pool
 // coping need a different reflection height from the adjacent water.
 // Allocate this second target only when looking from one of those sites.
 let raised
 function reflect(camera){
  pass(camera,rt,level)
  if(!wetRoad.value)return
  const {x,y,z}=camera.position
  if(y>18)return
  const height=x> -62&&x< -5&&z> -4&&z<130?1.18:
               x> -48&&x<8&&z> -161&&z< -115?.59:
               x> -182&&x< -157&&z>335&&z<358?.446:level
  if(height===level||y<=height+.06)return
  raised??=new T.WebGLRenderTarget(1,1,{type:rt.texture.type})
  pass(camera,raised,height)
 }
 function pass(camera,target,altitude){
  renderer.getDrawingBufferSize(size)
  const scale=Math.min(1,Math.sqrt((globalThis.mobileViewer?115000:850000)/(size.x*size.y)))
  target.setSize(Math.round(size.x*scale),Math.round(size.y*scale))
  mirror.copy(camera)
  camera.getWorldDirection(look)
  look.y*=-1
  mirror.position.y=altitude*2-camera.position.y
  mirror.lookAt(look.add(mirror.position));mirror.updateMatrixWorld()
  // Oblique near plane in reflected eye space. Do not mirror the
  // underside of paving, bridge abutments or the buried part of a wall.
  plane.set(normal,-altitude+.012).applyMatrix4(mirror.matrixWorldInverse)
  clip.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant)
  corner.set(Math.sign(clip.x),Math.sign(clip.y),1.,1.).applyMatrix4(mirror.projectionMatrixInverse)
  const dot=clip.dot(corner)
  if(dot>.01&&camera.position.y>altitude+.03){
   clip.multiplyScalar(2/dot)
   const a=mirror.projectionMatrix.elements
   a[2]=clip.x;a[6]=clip.y;a[10]=clip.z+1;a[14]=clip.w
   mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert()
  }
  const previous=renderer.getRenderTarget(),oldBase=base.visible
  streetMirror.value=null;streetPass.value=0
  obj.visible=base.visible=false
  try{renderer.setRenderTarget(target);renderer.render(scene,mirror)}
  finally{renderer.setRenderTarget(previous);streetMirror.value=target.texture;streetPass.value=1;obj.visible=true;base.visible=oldBase}
 }
 return {uniforms,reflect,streetMirror,streetPass,wetRoad}
}
