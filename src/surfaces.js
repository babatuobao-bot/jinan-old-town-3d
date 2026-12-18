import * as T from 'three'
import {paint,texture,setSeed,rand} from './geometry.js'

// A low-frequency estimate of light lost near buildings. Two scales of
// occlusion keep a dark contact at the foot of walls without black courtyards.
function openness(city){
 const size=2048,mask=paint(size),c=paint(size)
 mask.translate(1024,817);mask.scale(.84,.84)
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
  c.filter='blur('+width+'px)';c.globalAlpha=alpha
  c.drawImage(mask.canvas,0,0)
 }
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
export function surfaces(scene,city){
 const contact=openness(city),rockNoise=grain(),seen=new Set()
 scene.traverse(node=>{
  const m=node.material
  if(!(m?.isMeshStandardMaterial||m?.isMeshLambertMaterial)||m.alphaTest||node.isInstancedMesh||seen.has(m))return
  seen.add(m)
  const compile=m.onBeforeCompile.bind(m),key=m.customProgramCacheKey()
  m.customProgramCacheKey=()=>key+'-oldtown-surface'
  m.onBeforeCompile=(s,renderer)=>{
   compile(s,renderer)
   s.uniforms.contactMask={value:contact};s.uniforms.rockNoise={value:rockNoise}
   s.vertexShader='varying vec3 localMetres;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    localMetres=(modelMatrix*vec4(transformed,1.)).xyz;
   `)
   s.fragmentShader='uniform sampler2D contactMask,rockNoise; varying vec3 localMetres;\n'+s.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec2 maskUV=(vec2(1024.,1231.)+localMetres.xz*vec2(.84,-.84))/2048.;
    float env=texture2D(contactMask,maskUV).r;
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
   `)
  }
 })
}
