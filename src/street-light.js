// A short-range ambient occlusion pass for pedestrian views. Reconstruct
// view-space points from the existing depth buffer, in metres. Keep thin
// woodwork and distant silhouettes from smearing into the sky or facades.
import * as T from 'three'
export function streetLight(renderer){
 const size=new T.Vector2()
 const uniforms={
  lens:{value:new T.Vector4()},pixel:{value:new T.Vector2()},
  colorTex:{value:null},depthTex:{value:null}
 }
 const surface=new T.ShaderMaterial({
  uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 u;
   void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   varying vec2 u;
   uniform sampler2D colorTex,depthTex;
   uniform vec2 pixel;
   uniform vec4 lens;
   vec3 pointAt(vec2 q){
    float t=texture2D(depthTex,q).x;
    float z=lens.z/(lens.w-t);
    return vec3((q*2.-1.)*lens.xy,-1.)*z;
   }
   vec3 closer(vec3 a,vec3 b){return abs(a.z)<abs(b.z)?a:b;}
   void main(){
    vec3 rgb=texture2D(colorTex,u).rgb;
    vec3 p=pointAt(u);
    if(-p.z<100.){
     vec2 dx=vec2(pixel.x,0.),dy=vec2(0.,pixel.y);
     vec3 U=closer(pointAt(u+dx)-p,p-pointAt(u-dx));
     vec3 V=closer(pointAt(u+dy)-p,p-pointAt(u-dy));
     vec3 normal=normalize(cross(U,V)+vec3(0.,0.,1.e-12));
     float radius=clamp(.16-p.z*.036,.23,1.64);
     float phase=6.283*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
     vec2 r=vec2(cos(phase),sin(phase));
     vec2 spread=min(vec2(60.)*pixel,vec2(.46*radius)/(-p.z*lens.xy));
     float shade=0.;
     for(int i=0;i<16;i++){
      vec2 probe=clamp(u+spread*r*(.068+float(i)*.058),pixel,1.-pixel);
      vec3 offset=pointAt(probe)-p;
      float d=length(offset);
      shade+=max(0.,(dot(offset,normal)-.004)/max(.0001,d)-.087)*(1.-smoothstep(.07*radius,radius,d));
      r=mat2(-.73737,.67549,-.67549,-.73737)*r;
     }
     rgb*=1.-min(.52,shade*.14)*(1.-smoothstep(60.,100.,-p.z))*vec3(1.,.985,.944);
    }
    gl_FragColor=vec4(rgb,1.);
    #include <colorspace_fragment>
   }`
 })
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),surface),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 quad.frustumCulled=false
 let buffer
 return (scene,camera)=>{
  const {x:w,y:h}=renderer.getDrawingBufferSize(size)
  if(!buffer||buffer.width!==w||buffer.height!==h){
   buffer?.dispose()
   buffer=new T.WebGLRenderTarget(w,h,{
    depthTexture:new T.DepthTexture(w,h),colorSpace:T.SRGBColorSpace,
    samples:w*h<2200000?Math.min(renderer.capabilities.maxSamples,4):0
   })
   uniforms.colorTex.value=buffer.texture
   uniforms.depthTex.value=buffer.depthTexture
   uniforms.pixel.value.set(1/w,1/h)
  }
  const {near,far,aspect,fov}=camera,k=far/(far-near),f=Math.tan(fov*Math.PI/360)
  uniforms.lens.value.set(aspect*f,f,near*k,k)
  renderer.setRenderTarget(buffer)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(quad,ortho)
 }
}
