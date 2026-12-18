// Render the city and the comparison camera through one linear-light path.
// Depth, colour and the reflection use the same camera on a given frame.
import * as T from 'three'

const vertexShader=`varying vec2 u;
 void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`
const glowShader=`
 varying vec2 u;
 uniform sampler2D source;
 uniform vec2 stepUV;
 uniform float threshold;
 vec3 bright(vec2 delta){
  vec3 c=texture2D(source,u+stepUV*delta).rgb;
  float y=max(c.r,max(c.g,c.b));
  return min(c,vec3(4.))*smoothstep(threshold*.48,threshold*1.29,y);
 }
 void main(){
  vec3 b=bright(vec2(-1.,-1.))+bright(vec2(-1.,1.))+bright(vec2(1.,-1.))+bright(vec2(1.,1.));
  gl_FragColor=vec4(.25*b,1.);
 }`
const blurShader=`
 varying vec2 u;
 uniform sampler2D source;
 uniform vec2 stepUV;
 void main(){
  vec2 a=stepUV*1.385,b=stepUV*3.231;
  vec3 c=texture2D(source,u).rgb*.227027;
  c+=(texture2D(source,u-a).rgb+texture2D(source,u+a).rgb)*.316216;
  c+=(texture2D(source,u-b).rgb+texture2D(source,u+b).rgb)*.070270;
  gl_FragColor=vec4(c,1.);
 }`
const finish=`
 varying vec2 u;
 uniform sampler2D colorTex,depthTex,glow;
 uniform vec2 pixel;
 uniform vec4 lens;
 uniform float night,evening,aoGain,style;
 vec3 pointAt(vec2 q){
  float t=texture2D(depthTex,q).x;
  float z=lens.z/max(.000001,lens.w-t);
  return vec3((q*2.-1.)*lens.xy,-1.)*z;
 }
 vec3 closer(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
 float occlusion(vec3 p){
  vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
  vec3 U=closer(pointAt(u+dx)-p,p-pointAt(u-dx));
  vec3 V=closer(pointAt(u+dy)-p,p-pointAt(u-dy));
  vec3 normal=normalize(cross(U,V)+vec3(0.,0.,1.e-12));
  float radius=clamp(.16-p.z*.039,.21,2.28);
  float phase=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec2 r=vec2(cos(phase),sin(phase));
  vec2 spread=min(vec2(54.)*pixel,vec2(.48*radius)/(-p.z*lens.xy));
  float shade=0.;
  for(int i=0;i<12;i++){
   vec2 probe=clamp(u+spread*r*(.066+float(i)*.081),pixel,1.-pixel);
   vec3 offset=pointAt(probe)-p;
   float d=length(offset);
   shade+=max(0.,(dot(offset,normal)-.005)/max(.0001,d)-.086)*(1.-smoothstep(.07*radius,radius,d));
   r=mat2(-.73737,.67549,-.67549,-.73737)*r;
  }
  return min(.51,shade*.165)*(1.-smoothstep(65.,150.,-p.z));
 }
 vec3 develop(vec3 c){
  // Soft shoulder with a continuous slope, neutral through mid grey.
  vec3 peak=max(c-.645,0.);
  return min(c,vec3(.645))+.355*peak/(.355+peak);
 }
 void main(){
  vec3 rgb=texture2D(colorTex,u).rgb;
  if(style>.5){
   vec3 p=pointAt(u);
   if(-p.z<150.)rgb*=1.-aoGain*occlusion(p)*vec3(1.,.98,.927);
   float y=dot(rgb,vec3(.2126,.7152,.0722));
   vec3 bloom=texture2D(glow,u).rgb;
   vec3 shadow=mix(vec3(.895,.954,1.031),vec3(.964,1.,1.032),night);
   vec3 gain=mix(shadow,vec3(1.045,1.026,.993),smoothstep(.023,.36,y));
   gain+=evening*vec3(.08,.014,-.015)*smoothstep(.07,.55,y);
   rgb*=gain*(1.08+.124*evening+.092*night);
   rgb+=bloom*(.083+.125*evening+.36*night);
   rgb=develop(rgb);
   // A very small, fixed screen-space dither for smooth twilight gradients.
   float dither=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))-.5;
   rgb+=dither*min(vec3(.004),sqrt(max(rgb,vec3(0.)))*.0065);
  }
  gl_FragColor=vec4(max(rgb,vec3(0.)),1.);
  #include <colorspace_fragment>
 }`

// Use a single low-resolution glow buffer and its temporary, never three
// full-size copies. Some mobile implementations support only 8-bit MSAA.
export function streetLight(renderer,air){
 const size=new T.Vector2()
 const gl=renderer.getContext()
 const half=renderer.extensions.has('EXT_color_buffer_float')
 const type=half?T.HalfFloatType:T.UnsignedByteType
 const samples=gl.getInternalformatParameter(gl.RENDERBUFFER,half?gl.RGBA16F:gl.RGBA8,gl.SAMPLES)
 const supported=Array.from(samples||[]).filter(n=>n<=4)
 const aa=Math.max(0,...supported)
 const pass={source:{value:null},stepUV:{value:new T.Vector2()},threshold:{value:.74}}
 const uniforms={lens:{value:new T.Vector4()},pixel:{value:new T.Vector2()},aoGain:{value:1},style:{value:1},
  night:air.uniforms.night,evening:air.uniforms.evening,colorTex:{value:null},depthTex:{value:null},glow:{value:null}}
 const make=(fragmentShader,uniforms)=>new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader,fragmentShader})
 const develop=make(finish,uniforms),extract=make(glowShader,pass),blur=make(blurShader,pass)
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),develop),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 quad.frustumCulled=false
 const small=()=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type})
 const ping=small(),pong=small()
 let buffer
 function filter(material,tex,target,x,y){
  pass.source.value=tex;pass.stepUV.value.set(x,y)
  quad.material=material
  renderer.setRenderTarget(target);renderer.render(quad,ortho)
 }
 return (scene,camera,style=true)=>{
  const {x:w,y:h}=renderer.getDrawingBufferSize(size)
  const W=Math.ceil(w/4),H=Math.ceil(h/4)
  if(!buffer||buffer.width!==w||buffer.height!==h){
   buffer?.dispose()
   // Keep gradients in half floats, or sRGB on the 8-bit fallback.
   buffer=new T.WebGLRenderTarget(w,h,{
    depthTexture:new T.DepthTexture(w,h),type,colorSpace:half?T.NoColorSpace:T.SRGBColorSpace,
    samples:w*h<2200000?aa:0
   })
   ping.setSize(W,H);pong.setSize(W,H)
   uniforms.colorTex.value=buffer.texture
   uniforms.depthTex.value=buffer.depthTexture
   uniforms.glow.value=ping.texture
   uniforms.pixel.value.set(1/w,1/h)
  }
  const {near,far,aspect,fov}=camera,k=far/(far-near),f=Math.tan(fov*Math.PI/360)
  uniforms.lens.value.set(aspect*f,f,near*k,k)
  uniforms.style.value=+style
  const previous=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(buffer);renderer.render(scene,camera)
   if(style){
    const n=uniforms.night.value,e=uniforms.evening.value
    pass.threshold.value=.94-.42*e-.66*n
    const span=1.14+n*.53
    filter(extract,buffer.texture,ping,1/w,1/h)
    filter(blur,ping.texture,pong,span/W,0)
    filter(blur,pong.texture,ping,0,span/H)
   }
   quad.material=develop
   renderer.setRenderTarget(previous);renderer.render(quad,ortho)
  }finally{renderer.setRenderTarget(previous)}
 }
}
