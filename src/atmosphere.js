import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import {Batch,rand,paint} from './geometry.js'
const V=T.Vector3
export function sky(scene,raw,elev){
 const image=new HDRLoader().parse(raw)
 const panorama=new T.DataTexture(image.data,image.width,image.height,T.RGBAFormat,image.type)
 panorama.flipY=true;panorama.needsUpdate=true
 panorama.magFilter=panorama.minFilter=T.LinearFilter
 const horizon=new T.Color('#c7d9dc')
 scene.fog=new T.FogExp2(horizon,.00092)
 const uniforms={photo:{value:panorama},horizon:{value:scene.fog.color},tint:{value:new T.Color()},direction:{value:new V()},sun:{value:new T.Color()}}
 const dome=new T.Mesh(new T.SphereGeometry(17000,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms,
  vertexShader:`varying vec3 v;
  void main(){v=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  fragmentShader:`
  uniform sampler2D photo;
  uniform vec3 horizon, tint, direction, sun;
  varying vec3 v;
  void main(){
    vec3 d=normalize(v);
    vec2 uv=vec2(fract(atan(d.z,d.x)/6.283185+.62),.5+asin(max(d.y,.015))/3.141593);
    vec3 c=texture2D(photo,uv).rgb;
    c=1.-exp(-c*1.25);
    c=mix(vec3(.13,.46,.8),c,.66)*tint;
    c=mix(horizon,c,smoothstep(-.015,.21,d.y));
    float b=max(0.,dot(d,direction));
    c+=sun*(.18*pow(b,18.)+.65*pow(b,360.)+3.*pow(b,15000.));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`
 }))
 dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome)
 const hills=new T.PlaneGeometry(24000,24000,400,400)
 hills.rotateX(-Math.PI/2)
 const pos=hills.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
  const dist=Math.hypot(pos.getX(i),pos.getZ(i))
  const m=T.MathUtils.smoothstep(dist,1200,2700)
  pos.setY(i,Math.max(-4,(elev[i]-29)*m-5))
  colors.push(.11,.19,.165)
 }
 hills.setAttribute('color',new T.Float32BufferAttribute(colors,3));hills.computeVertexNormals()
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
 const n=innerWidth<760?2048:4096
 key.shadow.mapSize.set(n,n)
 key.shadow.bias=-.00009;key.shadow.normalBias=.056;key.shadow.radius=2
 scene.add(key,key.target,ambient)
 let last,shadowCenter=new V(35000,0,0),size=0
 function updateShadows(center,distance){
  const r=distance<56?51:distance<131?112:distance<270?226:distance<620?490:distance<1180?945:1830
  if(size===r&&center.distanceTo(shadowCenter)<r*.3)return false
  size=r;shadowCenter.copy(center)
  key.position.copy(uniforms.direction.value).multiplyScalar(2600).add(center)
  key.target.position.copy(center)
  Object.assign(key.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:2,far:5300})
  key.shadow.camera.updateProjectionMatrix()
  return true
 }
 function light(mode){
  last=mode
  const [fog,tint,solar,power,fill,intensity,x,y,z]=[
   ['#c4dfe6','#fffdf8','#ffefda',3.48,'#d2e8ff',1.45,.447,.82,.86],
   ['#f5c89c','#d89993','#ffab60',2.8,'#ccb8c8',1.56,-.9,.31,.5],
   ['#304664','#22345a','#9cb9ed',.65,'#829bcc',.72,.5,.68,.3]
  ][mode]
  scene.fog.color.set(fog);uniforms.tint.value.set(tint)
  uniforms.direction.value.set(x,y,z).normalize()
  uniforms.sun.value.set(mode===2?'#212740':solar)
  key.color.set(solar);key.intensity=power
  ambient.color.set(fill);ambient.groundColor.set(mode===2?'#48577e':'#f8dfc9');ambient.intensity=intensity
  size=0
 }
 light(0)
 return {light,updateShadows,uniforms}
}
export function water(city,scene,renderer,base,sky){
 const batch=new Batch()
 const level=.18
 for(const p of city.water)batch.cap(p,level,'white')
 const mirror=new T.PerspectiveCamera()
 const rt=new T.WebGLRenderTarget(1024,640,{type:renderer.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType})
 const pixels=new Uint8Array(256*256*4)
 for(let i=0;i<pixels.length;i++)pixels[i]=rand()*256
 const noise=new T.DataTexture(pixels,256,256)
 noise.needsUpdate=true;noise.wrapS=noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true
 noise.minFilter=T.LinearMipmapLinearFilter;noise.magFilter=T.LinearFilter
 // Metre-scale bands traced along the real rings, including island holes.
 // The bands control shallow-water colour. They do not imply measured depth.
 const bank=paint(2048),cx=1088,cz=880,k=.91
 bank.fillStyle='#000';bank.fillRect(0,0,2048,2048)
 bank.translate(cx,cz);bank.scale(k,k);bank.lineJoin='round'
 bank.beginPath()
 for(const poly of city.water)for(const r of poly){
  bank.moveTo(r[0],r[1])
  for(let i=2;i<r.length;i+=2)bank.lineTo(r[i],r[i+1])
  bank.closePath()
 }
 for(const [width,color] of [[26,'#1d1d1d'],[14,'#434343'],[8,'#757575'],[4,'#a9a9a9'],[2,'#dedede']]){
  bank.lineWidth=width;bank.strokeStyle=color;bank.stroke()
 }
 const shores=new T.CanvasTexture(bank.canvas)
 shores.flipY=false
 const uniforms={shores:{value:shores},reflection:{value:rt.texture},noise:{value:noise},time:{value:0},base:{value:new T.Color('#397c7a')},fogColor:sky.uniforms.horizon,fogDensity:{value:scene.fog.density},sunDir:sky.uniforms.direction,sunCol:sky.uniforms.sun}
 const obj=batch.mesh(new T.ShaderMaterial({side:T.DoubleSide,uniforms,
  vertexShader:`varying vec3 world; varying vec4 screen;
   void main(){world=position;screen=projectionMatrix*viewMatrix*vec4(position,1.);gl_Position=screen;}`,
  fragmentShader:`uniform sampler2D reflection,noise,shores;uniform float time,fogDensity;
   uniform vec3 base,fogColor,sunDir,sunCol;varying vec3 world;varying vec4 screen;
   void main(){
    vec2 uv=world.xz;
    float t=time*.016;
    float shallowness=texture2D(shores,(uv*.91+vec2(1088.,880.))/2048.).r;
    vec3 v=cameraPosition-world;
    float dist=length(v);v/=dist;
    vec2 waves=texture2D(noise,uv*vec2(.0019,.0063)+t*.12).rg+
               texture2D(noise,uv.yx*vec2(.003,.006)-t*.19).ba+
               texture2D(noise,uv*vec2(.008,.027)+vec2(t*.46,t)).gr-1.5;
    float nearPool=1.-smoothstep(18.,75.,dist);
    vec2 grain=texture2D(noise,uv*vec2(.021,.065)+t*vec2(-.39,.67)).xy-.5;
    waves+=grain*.32*nearPool;
    vec2 coord=(screen.xy/screen.w)*vec2(.5,-.5)+.5;
    vec2 diff=waves*vec2(.005,.018)*clamp(220./dist,.28,1.);
    vec3 reflected=texture2D(reflection,clamp(coord+diff,.001,.999)).rgb;
    vec3 n=normalize(vec3(waves.x*.18,1.,waves.y*.18));
    float spec=pow(max(0.,dot(n,normalize(v+sunDir))),510.);
    float f=.113+.73*pow(1.-abs(dot(n,v)),3.);
    float shade=.87+.14*waves.x+.13*waves.y+.19*texture2D(noise,uv*.00014).x;
    vec2 flow=uv*.0023+t*.015;
    float shallows=texture2D(noise,flow).r*.29+texture2D(noise,uv*.00034).b*.65;
    vec3 dye=mix(vec3(.29,.47,.61),vec3(.91,1.17,1.05),shallows);
    vec2 bed=uv*.012+waves*.001;
    float grit=texture2D(noise,bed).g-.5;
    float lightWeb=texture2D(noise,bed*.63+t*.054).r+texture2D(noise,bed.yx-t*.093).b-1.;
    float caustic=pow(max(0.,1.-abs(lightWeb)),12.);
    float pool=nearPool*(.16+.84*shallowness);
    vec3 bottom=base*dye*shade*mix(.75,1.49,shallowness);
    bottom*=1.+pool*(grit*.59+caustic*.53);
    bottom+=sunCol*vec3(.064,.069,.018)*pool;
    vec3 c=mix(bottom,reflected,clamp(f+.065,.12,.92))+sunCol*spec*1.12;
    vec2 edge=min(world.xz-vec2(-1750.,-1425.),vec2(1340.,1750.)-world.xz);
    c=mix(fogColor,c,exp(-pow(dist*fogDensity,2.))*smoothstep(0.,325.,min(edge.x,edge.y)));
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`
 }),false)
 scene.add(obj)
 const look=new V()
 return {uniforms,reflect(camera){
  rt.setSize(Math.min(1152,innerWidth),Math.min(900,innerHeight))
  mirror.copy(camera)
  camera.getWorldDirection(look)
  look.y*=-1
  mirror.position.y=level*2-camera.position.y
  mirror.lookAt(look.add(mirror.position))
  obj.visible=base.visible=false
  renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null)
  obj.visible=base.visible=true
 }}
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
     vec3 skyBorder=fogColor;
     gl_FragColor.rgb=mix(skyBorder,gl_FragColor.rgb,coverage);
   `)
  }
 })
}
