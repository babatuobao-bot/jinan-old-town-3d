import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
const V=T.Vector3
export function sky(scene,raw,elev){
 const packed=raw instanceof HTMLImageElement
 const image=packed?raw:new HDRLoader().parse(raw)
 const panorama=packed?new T.Texture(image):new T.DataTexture(image.data,image.width,image.height,T.RGBAFormat,image.type)
 panorama.generateMipmaps=false;panorama.flipY=true;panorama.needsUpdate=true
 panorama.magFilter=panorama.minFilter=T.LinearFilter
 const horizon=new T.Color('#c7d9dc')
 scene.fog=new T.FogExp2(horizon,.00092)
 const uniforms={evening:{value:0},night:{value:0},photo:{value:panorama},horizon:{value:scene.fog.color},tint:{value:new T.Color()},direction:{value:new V()},sun:{value:new T.Color()}}
 const dome=new T.Mesh(new T.SphereGeometry(17000,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`varying vec3 v;
  void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  fragmentShader:`
  uniform sampler2D photo;
  uniform vec3 horizon, tint, direction, sun;
  uniform float evening,night;
  varying vec3 v;
  void main(){
    vec3 d=normalize(v);
    vec2 uv=vec2(fract(atan(d.z,d.x)/6.283185+.62),.5+asin(max(d.y,.015))/3.141593);
    ${packed?'uv.y=(uv.y-.5)*2.;':''}
    vec3 c=texture2D(photo,uv).rgb;
    ${packed?'':'c=1.-exp(-c*1.25);'}
    c=mix(vec3(.11,.39,.78),c,.71)*tint;
    float west=pow(max(0.,dot(d.xz,direction.xz)),3.);
    float lower=exp(-max(d.y,0.)*5.);
    c+=evening*vec3(.47,.143,.051)*lower*(.31+west);
    c+=night*vec3(.012,.015,.024)*lower;
    c=mix(horizon,c,smoothstep(-.015,.21,d.y));
    float b=max(0.,dot(d,direction));
    c+=sun*(.18*pow(b,18.)+.65*pow(b,360.)+3.*pow(b,15000.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome)
 const step=globalThis.mobileViewer?4:1,cols=400/step+1
 const hills=new T.PlaneGeometry(24000,24000,cols-1,cols-1)
 hills.rotateX(-Math.PI/2)
 const pos=hills.attributes.position
 if(elev.length!==401*401)throw new Error('地形高程样本数量与网格不匹配')
 for(let i=0;i<pos.count;i++){
  const dist=Math.hypot(pos.getX(i),pos.getZ(i))
  const m=T.MathUtils.smoothstep(dist,1200,2700)
  pos.setY(i,Math.max(-4,(elev[(Math.floor(i/cols)*401+i%cols)*step]-29)*m-5))
 }
 hills.computeVertexNormals()
 const mountains=new T.Mesh(hills,new T.ShaderMaterial({
  uniforms:{horizon:uniforms.horizon,tint:uniforms.tint,direction:uniforms.direction},
  vertexShader:`varying vec3 n; varying vec3 world;
   void main(){n=normal;world=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 horizon,tint,direction;varying vec3 n;varying vec3 world;
   void main(){
    float dist=distance(world,cameraPosition);
    float mask=smoothstep(-1.,60.,world.y);
    float light=.68+.4*dot(n,direction);
    vec3 c=mix(horizon,vec3(.07,.147,.16)*tint*light,.58*mask*exp(-dist*.00014));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }))
 scene.add(mountains)
 const ambient=new T.HemisphereLight(0xe0edff,0xedddce,1.8)
 const key=new T.DirectionalLight(0xffebc3,2.25)
 key.castShadow=true
 const n=globalThis.mobileViewer?1024:innerWidth<760?2048:4096
 key.shadow.mapSize.set(n,n)
 key.shadow.bias=-.00009;key.shadow.normalBias=.056;key.shadow.radius=2
 scene.add(key,key.target,ambient)
 let shadowCenter=new V(35000,0,0),size=0
 function updateShadows(center,distance){
  const r=distance<56?51:distance<131?112:distance<270?226:distance<620?490:distance<1180?945:1830
  if(size===r&&center.distanceTo(shadowCenter)<r*.3)return false
  size=r;shadowCenter.copy(center)
  // Bias is measured along the light frustum. Tie it to a texel so a
  // lantern and its shadow do not separate in a close-up.
  const texel=2*r/n
  key.shadow.bias=-Math.min(.54,.003+texel*.32)/5298
  key.shadow.normalBias=Math.min(.7,.009+texel*.78)
  key.position.copy(uniforms.direction.value).multiplyScalar(2600).add(center)
  key.target.position.copy(center)
  Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:2,far:5300})
  key.shadow.camera.updateProjectionMatrix()
  return true
 }
 function light(mode){
  uniforms.evening.value=mode===1?1:0
  uniforms.night.value=mode===2?1:0
  const [fog,tint,solar,power,fill,intensity,x,y,z]=[
   ['#c9e0e9','#fffefa','#fff1da',3.92,'#d6ebff',1.48,.447,.87,.79],
   ['#f6be91','#d1a6af','#ffb464',3.77,'#c4d3f5',1.31,-.9,.348,.5],
   ['#304864','#1c3060','#b0cbff',.81,'#95b1dd',.76,.5,.68,.3]
  ][mode]
  scene.fog.color.set(fog);uniforms.tint.value.set(tint)
  uniforms.direction.value.set(x,y,z).normalize()
  uniforms.sun.value.set(mode===2?'#212740':solar)
  key.color.set(solar);key.intensity=power
  ambient.color.set(fill);ambient.groundColor.set(['#f2dfcb','#e7b398','#545c79'][mode]);ambient.intensity=intensity
  size=0
 }
 light(0)
 return {light,updateShadows,uniforms}
}
// Blend the context outside the old town into the horizon. Keep the central
// district at full contrast even when the camera looks straight down.
export function featherContext(scene){
 const visited=new Set()
 scene.traverse(obj=>{
  const m=obj.material
  if(!m?.isMeshLambertMaterial||visited.has(m))return
  visited.add(m)
  const compile=m.onBeforeCompile.bind(m)
  const key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-edge'
  m.onBeforeCompile=(shader,renderer)=>{
   compile(shader,renderer)
   // Instanced greenery only occurs inside the fully opaque central district.
   if(obj.isInstancedMesh)return
   shader.vertexShader='varying vec2 localGround;\n'+shader.vertexShader.replace('#include <worldpos_vertex>',`
     #include <worldpos_vertex>
     localGround=(modelMatrix*vec4(transformed,1.)).xz;
   `)
   shader.fragmentShader='varying vec2 localGround;\n'+shader.fragmentShader.replace('#include <fog_fragment>',`
     #include <fog_fragment>
     vec2 border=min(localGround-vec2(-1750.,-1425.),vec2(1340.,1750.)-localGround);
     float coverage=smoothstep(0.,355.,min(border.x,border.y));
     // Distant high-rises break above the horizon into cooler sky.
     vec3 ray=-normalize(vViewPosition)*mat3(viewMatrix);
     float haze=smoothstep(920.,1750.,length(vViewPosition))*smoothstep(.014,.145,ray.y);
     gl_FragColor.rgb=mix(fogColor,gl_FragColor.rgb,coverage);
     gl_FragColor.rgb*=mix(vec3(1.),vec3(.51,.69,.86),haze);
   `)
  }
 })
}
