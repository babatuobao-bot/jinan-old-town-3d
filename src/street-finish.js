import * as T from 'three'
import {tagSurfaces,hasFinish,layers} from './street-surfaces.js'

// Two samplers for an arbitrary number of material sets. Decode the packed
// WebP files locally; normals and roughness remain in linear data space.
export async function readFinishes({size:sourceSize,layers:sets,atlas,external=false}){
 const compact=matchMedia('(pointer: coarse), (max-width: 760px)').matches
 const size=Math.min(sourceSize,globalThis.mobileViewer?96:compact?512:768)
 const total=sets.length,step=size*size*4
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const c=canvas.getContext('2d',{willReadFrequently:true})
 const metres=[],mean=[]
 async function array(channel){
  const data=new Uint8Array(step*total)
  for(const [i,set] of sets.entries()){
   const image=atlas?atlas[channel]:new Image()
   if(!atlas){
    image.src=external?set[channel]:'data:image/webp;base64,'+set[channel]
    await image.decode()
   }
   if(image.width!==sourceSize||image.height!==sourceSize*(atlas?total:1))throw Error(set.role)
   c.drawImage(image,0,atlas?i*sourceSize:0,sourceSize,sourceSize,0,0,size,size)
   const plane=c.getImageData(0,0,size,size).data
   data.set(plane,i*step)
   if(channel==='base'){
    metres.push(new T.Vector2(...set.metres))
    let sum=0
    for(let j=0;j<step;j+=4)sum+=(plane[j]*.26+plane[j+1]*.63+plane[j+2]*.11)/255
    mean.push(sum/(size*size))
   }
  }
  const map=new T.DataArrayTexture(data,size,size,total)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter
  map.magFilter=T.LinearFilter;map.anisotropy=4
  map.needsUpdate=true
  return {value:map}
 }
 if(sets.map(s=>s.role).join()!==layers.filter(k=>k!=='glass'&&k!=='paint').join())throw Error('材质索引不匹配')
 const [base,surface]=await Promise.all([array('base'),array('surface')])
 return {base,surface,mean:{value:mean},metres:{value:metres}}
}

const pars=`
 varying vec3 faceUV;
 varying vec3 streetPosition;
 uniform highp sampler2DArray scanColor,scanSurface;
 uniform sampler2D rearView,streetMirror;
 uniform mat4 rearMatrix, projectionMatrix;
 uniform float wetRoad,ambientNight,eveningLight,rearValid,streetPass;
 uniform float averages[9];
 uniform vec2 sizes[9];
 // A continuous stain mask. Broad, irregular patches leave high spots dry.
 float roadField(vec2 p){
  vec2 i=floor(p),s=fract(p);
  vec4 m=vec4(0.,1.,113.,114.)+dot(i,vec2(1.,113.));
  vec4 r=fract(sin(mod(m,4096.))*4375.77);
  s=s*s*(3.-2.*s);
  return mix(mix(r.x,r.y,s.x),mix(r.z,r.w,s.x),s.y);
 }
`
const scans=`
 #include <color_fragment>
 int materialID=int(faceUV.z+.5);
 bool windowFace=materialID==9;
 // Elevated walks and the stone landing are above the water plane.
 bool quayFace=materialID==6&&streetPosition.y<1.58&&streetPosition.x> -56.&&streetPosition.x< -14.&&streetPosition.z>0.&&streetPosition.z<124.;
 bool floorFace=(materialID==6||materialID==7||materialID==8||materialID==10)&&(streetPosition.y<.64||quayFace);
 float range=length(vViewPosition);
 float presence=1.-smoothstep(44.,118.,range);
 float waterFilm=0.;
 float poreGloss=.72;
 vec2 detailSlope=vec2(0.);
 int scan=clamp(materialID==10?8:materialID-1,0,8);
 vec2 texCoord=faceUV.xy/sizes[scan];
 texCoord.y=-texCoord.y;
 vec2 gradX=dFdx(texCoord),gradY=dFdy(texCoord);
 if(materialID>0&&!windowFace&&presence>0.){
  vec3 pos=vec3(texCoord,float(scan));
  vec3 raw=textureGrad(scanColor,pos,gradX,gradY).rgb;
  vec3 field=textureGrad(scanSurface,pos,gradX,gradY).rgb;
  float y=dot(raw,vec3(.26,.63,.11));
  float contrast=clamp(y/max(.055,averages[scan]),.31,1.84);
  vec3 stain=clamp(raw/max(.083,y),.52,1.58);
  vec3 tint=diffuseColor.rgb;
  // The generic atlas brick courses were stretched across variable bays.
  // Exchange those courses for the physical brick bond, preserving tint.
  if(materialID==2||materialID==8||materialID==10)tint=vColor.rgb*.813;
  if(materialID==3)tint=vColor.rgb*.975;
  if(materialID==1){
   tint*=mix(vec3(1.),stain,.22);
   contrast=pow(contrast,1.16);
  }else if(materialID==5){
   contrast=mix(1.,contrast,.47);
  }else if(materialID==2){
   contrast=pow(contrast,1.55);
  }else if(materialID==3)contrast=pow(contrast,1.46);
  else tint*=mix(vec3(1.),stain,.19);
  float toe=(1.-smoothstep(.11,.61+.19*contrast,streetPosition.y));
  if(!floorFace)tint*=1.-.19*toe;
  // Lower courses darken, with fine aggregate and rubbed thresholds.
  float relief=materialID==2?1.05:materialID==1?.74:materialID==5?.36:.89;
  detailSlope=(field.rg*2.-1.)*vec2(1.,-1.)*presence*relief;
  poreGloss=field.b;
  if(floorFace&&abs(inverseTransformDirection(normalize(vNormal),viewMatrix).y)>.84){
   vec2 p=streetPosition.xz;
   float broad=roadField(p*.52);
   float splash=roadField(p*2.07);
   float pool=smoothstep(.31,.64,broad*.75+splash*.27+(1.-contrast)*.18);
   waterFilm=wetRoad*presence*(.12+.88*pool);
   tint*=mix(vec3(1.),vec3(.37,.42,.47),waterFilm);
   tint*=.82+.15*broad+.11*splash;
   detailSlope*=1.-waterFilm*.93;
  }
  diffuseColor.rgb=mix(diffuseColor.rgb,tint*contrast,presence);
 }`
const normals=`
 #include <normal_fragment_maps>
 // Use the cotangent frame of the metre coordinates. Derivatives are
 // evaluated outside branches so a silhouette cannot contaminate a neighbour.
 vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
 vec3 du=cross(dy,normal),dv=cross(normal,dx);
 vec3 U=du*gradX.x+dv*gradY.x,V=du*gradX.y+dv*gradY.y;
 float len=inversesqrt(max(1.e-14,max(dot(U,U),dot(V,V))));
 normal=normalize(normal+(U*detailSlope.x+V*detailSlope.y)*len*faceDirection);`
// Keep these operations in outgoing linear radiance, before the tone curve.
const sheen=`
 if(windowFace||materialID==5){
  vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
  float fres=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
  vec4 proj=rearMatrix*vec4(ray,0.);
  vec2 uv=proj.xy/max(.001,proj.w)*.5+.5;
  float inProbe=streetPass*rearValid*smoothstep(0.,.15,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
  // Slightly soften reflected silhouettes on old glazing.
  vec2 tc=clamp(uv,.002,.998);
  vec3 opposite=texture2D(rearView,tc).rgb*.5;
  vec2 offset=vec2(.003,.0036);
  opposite+=.25*(texture2D(rearView,tc+offset).rgb+texture2D(rearView,tc-offset).rgb);
  vec3 sky=mix(vec3(.14,.163,.192),vec3(.43,.62,.88),smoothstep(-.01,.35,ray.y));
  sky*=mix(vec3(1.),vec3(1.,.61,.37),eveningLight)*(1.-ambientNight*.935);
  vec3 reflected=mix(sky,opposite,inProbe);
  float weight=(windowFace?.14:.05)+fres*(windowFace?.5:.23);
  outgoingLight=mix(outgoingLight,reflected,weight*presence);
 }
 if(waterFilm>.001&&streetPass>.5){
  vec3 worldN=inverseTransformDirection(normal,viewMatrix);
  vec4 pos=projectionMatrix*vec4(-vViewPosition,1.);
  vec2 uv=pos.xy/pos.w*vec2(.5,-.5)+.5;
  uv+=worldN.xz*vec2(.024,.086);
  vec2 delta=vec2(.00074,.0048)*(1.21-waterFilm*.63);
  vec3 reflected=texture2D(streetMirror,uv).rgb*.42;
  reflected+=texture2D(streetMirror,uv+delta).rgb*.29+texture2D(streetMirror,uv-delta).rgb*.29;
  float grazing=pow(max(0.,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
  outgoingLight=mix(outgoingLight,reflected,waterFilm*(.065+.57*grazing+.057*ambientNight));
 }
`
const market=`
 // Ground bounce is constrained to the parts of Furong with lit stalls.
 if(ambientNight+eveningLight>.01){
  vec2 q=streetPosition.xz-vec2(-131.75,594.);
  float x=dot(q,vec2(.997879,-.065096)),s=dot(q,vec2(-.065096,-.997879));
  float lit=1.-.87*smoothstep(185.,207.,s)+.7*smoothstep(213.,220.,s)-.7*smoothstep(267.,277.,s)+.8*smoothstep(298.,308.,s);
  vec3 d=vec3(abs(x)-1.98,streetPosition.y-1.74,mod(s+step(0.,x)*2.1,4.3)-2.15);
  float bounce=.75/(1.+dot(d,d)*.57)*lit*(floorFace?1.48:.84);
  float rim=1.-smoothstep(3.6,6.,streetPosition.y);
  totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.49,.15)*bounce*(ambientNight+.42*eveningLight)*rim;
 }`
// Render a broad view looking back along the actual street for shop glass.
// The rear view is deliberately coarse, reused until the observer moves.
export async function streetFinish(scene,renderer,air,library,lake,stage){
 const rear=new T.PerspectiveCamera(115,2,.22,410)
 const rt=new T.WebGLRenderTarget(512,256)
 const uniforms={
  rearView:{value:null},rearValid:{value:0},rearMatrix:{value:new T.Matrix4()},
  scanColor:library.base,scanSurface:library.surface,averages:library.mean,sizes:library.metres,
  ambientNight:air.uniforms.night,eveningLight:air.uniforms.evening,wetRoad:lake.wetRoad,
  streetMirror:lake.streetMirror,streetPass:lake.streetPass
 }
 let jobs=[]
 function prepare(mesh){
  if(!mesh.isMesh||!mesh.material.isMeshStandardMaterial)return
  const name=mesh.name||mesh.parent.name
  if(!hasFinish(name))return
  if(jobs)jobs.push([mesh.geometry,name])
  else {tagSurfaces(mesh.geometry,name);delete mesh.geometry.userData.surfaceRanges}
  const mat=mesh.material
  const lane=name==='furongWalk'||name==='furong'
  mat.customProgramCacheKey=()=>lane?'street-food':'street-pbr'
  mat.onBeforeCompile=s=>{
   Object.assign(s.uniforms,uniforms)
   s.vertexShader='attribute vec2 streetFace; attribute float streetKind; varying vec3 faceUV,streetPosition;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    faceUV=vec3(streetFace,streetKind);
    streetPosition=(modelMatrix*vec4(position,1.)).xyz;
   `)
   s.fragmentShader=pars+s.fragmentShader.replace('#include <color_fragment>',scans)
    .replace('#include <roughnessmap_fragment>',`
     #include <roughnessmap_fragment>
     if(materialID>0){
      float dry=clamp(poreGloss,.48,.97);
      if(windowFace)dry=.12;
      if(materialID==1)dry=.31+.37*poreGloss;
      if(materialID==5)dry=.21+.35*poreGloss;
      roughnessFactor=mix(roughnessFactor,dry,presence);
      roughnessFactor=mix(roughnessFactor,.12,waterFilm);
     }`)
    .replace('#include <metalnessmap_fragment>',`
     #include <metalnessmap_fragment>
     if(materialID==5)metalnessFactor=.44*presence;`)
    .replace('#include <normal_fragment_maps>',normals)
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>'+(lane?market:''))
    .replace('#include <opaque_fragment>',sheen+'\n#include <opaque_fragment>')
  }
 }
 scene.traverse(prepare)
 for(const [geo,name] of jobs){
  tagSurfaces(geo,name)
  delete geo.userData.surfaceRanges
  await stage()
 }
 jobs=null
 const back=new T.Vector3(),last=new T.Vector3(),aim=new T.Vector3()
 let dirty=true
 function capture(camera){
  const p=camera.position
  if(p.y>16||p.y<.5){uniforms.rearValid.value=0;return}
  camera.getWorldDirection(back);back.y=0
  if(back.lengthSq()<.14){uniforms.rearValid.value=0;return}
  back.normalize().negate()
  if(!dirty&&uniforms.rearValid.value&&rear.position.distanceToSquared(p)<6.25&&back.dot(last)>.96)return
  last.copy(back)
  rear.position.copy(p)
  rear.lookAt(aim.copy(p).add(back))
  rear.updateMatrixWorld()
  uniforms.rearMatrix.value.multiplyMatrices(rear.projectionMatrix,rear.matrixWorldInverse)
  const old=renderer.getRenderTarget()
  uniforms.rearView.value=null;uniforms.rearValid.value=0
  uniforms.streetPass.value=0
  try{
   renderer.setRenderTarget(rt)
   renderer.render(scene,rear)
  }finally{
   renderer.setRenderTarget(old)
   uniforms.streetPass.value=1
   uniforms.rearView.value=rt.texture
   uniforms.rearValid.value=1
  }
  dirty=false
 }
 function invalidate(){dirty=true;uniforms.rearValid.value=0}
 return {
  prepare,capture,invalidate,
  upgrade(detail){
   for(const key of ['base','surface','mean']){
    if(key!=='mean')library[key].value.dispose()
    library[key].value=detail[key].value
   }
   invalidate()
  },
  wet(value){uniforms.wetRoad.value=+value;invalidate()}
 }
}
