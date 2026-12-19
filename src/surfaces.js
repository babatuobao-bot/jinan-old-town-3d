import * as T from 'three'
import {paint,texture,setSeed,rand} from './geometry.js'

// A low-frequency estimate of light lost near buildings. Two scales of
// occlusion keep a dark contact at the foot of walls without black courtyards.
// The green channel stores indirect spill on paving. Position street
// lamps at the end of the cantilever, and lanterns directly over the pole.
// No point-light list or per-pixel loop through the lamps is needed.
function lanterns(city,mask){
 const size=mask.canvas.width
 mask.resetTransform();mask.clearRect(0,0,size,size)
 mask.scale(size/2048,size/2048);mask.translate(1024,817);mask.scale(.84,.84)
 mask.globalCompositeOperation='lighter'
 function pool(x,z,r,k){
  const lamp=mask.createRadialGradient(x,z,0,x,z,r)
  for(const [t,f] of [[0,1],[.15,.94],[.38,.54],[.65,.18],[1,0]])
   lamp.addColorStop(t,'rgba(0,255,0,'+k*f+')')
  mask.fillStyle=lamp
  mask.fillRect(x-r,z-r,2*r,2*r)
 }
 for(const [x,z,a,small] of city.fixtures){
  const arm=small?0:1.19
  pool(x+Math.cos(a)*arm,z-Math.sin(a)*arm,small?7:12,small?.73:.82)
 }
 // Local light under the eaves of the pavilions and the tied launch.
 for(const [x,z,r] of [[-839,1045,7],[-838,1049,7],[-935,550,9],[-935,557,9],
   [135,-445,8],[135,-471,7],[144,-433,7],[632,-520,13],[638,-547,13],
   [749,877,6],[755,876,6],[661,880,9],[580,877,7],[9,305,7]])
  pool(x,z,r,.65)
}
function openness(city){
 const size=globalThis.mobileViewer?768:2048,mask=paint(size),c=paint(size)
 mask.scale(size/2048,size/2048);mask.translate(1024,817);mask.scale(.84,.84)
 mask.fillStyle='black'
 for(const [rings] of city.buildings){
  mask.beginPath()
  for(const r of rings){
   mask.moveTo(r[0],r[1])
   for(let i=2;i<r.length;i+=2)mask.lineTo(r[i],r[i+1])
   mask.closePath()
  }
  mask.fill('evenodd')
 }
 c.fillStyle='#fff';c.fillRect(0,0,size,size)
 for(const [width,alpha] of [[7,.35],[1.3,.56]]){
  c.filter='blur('+(width*size/2048)+'px)';c.globalAlpha=alpha
  c.drawImage(mask.canvas,0,0)
 }
 lanterns(city,mask)
 // Use the accumulated alpha. Canvas readback un-premultiplies RGB.
 const white=c.getImageData(0,0,size,size),glow=mask.getImageData(0,0,size,size).data
 for(let i=1;i<white.data.length;i+=4)white.data[i]=glow[i+2]
 c.putImageData(white,0,0)
 const tex=texture(c)
 tex.colorSpace=T.NoColorSpace
 return tex
}
function grain(){
 setSeed(4931)
 const size=256,bytes=new Uint8Array(size*size*4)
 for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(rand()*256)
 const tex=new T.DataTexture(bytes,size,size)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter
 tex.needsUpdate=tex.generateMipmaps=true
 return tex
}
export function surfaces(scene,city,air){
 const contact=openness(city),rockNoise=grain(),seen=new Set()
 scene.traverse(node=>{
  const m=node.material
  if(!(m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)||m.alphaTest||node.isInstancedMesh||seen.has(m))return
  seen.add(m)
  const compile=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-oldtown-surface'
  m.onBeforeCompile=(s,renderer)=>{
   compile(s,renderer)
   s.uniforms.lampDusk=air.uniforms.evening;s.uniforms.lampNight=air.uniforms.night
   s.uniforms.contactMask={value:contact};s.uniforms.rockNoise={value:rockNoise}
   s.vertexShader='varying vec3 localMetres;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    localMetres=(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   s.fragmentShader='uniform float lampDusk,lampNight; uniform sampler2D contactMask,rockNoise; varying vec3 localMetres;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 maskUV=(vec2(1024.,1231.)+localMetres.xz*vec2(.84,-.84))/2048.;
    vec2 streetMask=texture2D(contactMask,maskUV).rg;
    float env=streetMask.r;
    float lift=smoothstep(.08,6.,localMetres.y);

    vec2 projected=localMetres.xz+localMetres.y*vec2(.59,1.13);
    vec3 sample1=texture2D(rockNoise,projected*.175).rgb-.5;
    vec3 sample2=texture2D(rockNoise,projected*.0102).rgb-.5;
    float pore=sample1.x*.18+sample2.y*.125;
    float wash=texture2D(rockNoise,projected*.0017).r-.5;
    float bottom=1.-smoothstep(.02,.7+wash*.36,localMetres.y);
    diffuseColor.rgb*=mix(.34+.66*env,1.,lift);
    diffuseColor.rgb*=1.+pore+wash*.125-bottom*.061;
    diffuseColor.rgb+=vec3(.012,.009,.005)*bottom;
   `).replace('#include <opaque_fragment>',`
    float falloff=1.-smoothstep(1.2,5.6,localMetres.y);
    float lampLight=streetMask.g*falloff*(.63*lampNight+.18*lampDusk);
    outgoingLight+=diffuseColor.rgb*vec3(1.,.464,.152)*lampLight;
    #include <opaque_fragment>
   `)
  }
 })
 return contact
}
