// A gravity-driven point stream and a travelling foam ring. A single
// draw per pool, using the same clock as the reflection shader.
import * as T from 'three'
import {sites} from './sites.js'

export function springs(scene,water){
 let seed=47
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const uniforms={time:water.uniforms.time,sun:water.uniforms.sunCol}
 const spray=new T.ShaderMaterial({
  depthWrite:false,transparent:true,uniforms,
  vertexShader:`
   attribute vec4 flight;
   attribute vec3 grain;
   varying float opacity;
   uniform float time;
   void main(){
    float u=fract(grain.x+time/flight.w);
    vec3 p=position+u*flight.xyz;
    p.y+=4.905*u*(1.-u)*flight.w*flight.w;
    if(grain.z<0.){
     p.y=position.y+.012*sin(u*18.+grain.x*8.);
     opacity=.34*(1.-u);
    }else{
     p.x+=grain.y*u*.3*sin(grain.x*230.+time*6.+u*7.);
     opacity=grain.z*(1.-.44*u*u);
    }
    vec4 view=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*view;
    gl_PointSize=clamp(870.*grain.y/max(1.,-view.z),1.,26.);
    opacity*=1.-smoothstep(95.,330.,-view.z);
   }`,
  fragmentShader:`
   uniform vec3 sun;
   varying float opacity;
   void main(){
    float v=length(gl_PointCoord-.5);
    gl_FragColor=vec4(mix(vec3(.39,.77,.79),vec3(1.),1.-v)*(.17+.78*mix(sun,vec3(sun.r),.63)),opacity*(1.-smoothstep(.12,.49,v)));
    #include <colorspace_fragment>
   }`
 })
 // Springs within other water bodies retain their own location and viewpoint.
 const outlets={nanPearl:{x:595.54,z:874.74,angle:0,jets:[
  {x:-.19,z:.1,height:.026,radius:.127},{x:.3,z:-.21,height:.02,radius:.091},
  {x:.62,z:.17,height:.024,radius:.117},{x:-.68,z:-.4,height:.019,radius:.068}]},
  huiWell:{x:-98.52,z:298.6,angle:0,jets:[{x:0,z:0,height:.068,radius:.292}]}}
 for(const id of [...Object.keys(outlets),'yueya','baishi','wulong','heihu','zhenzhu',...Object.keys(sites).filter(id=>sites[id].jets)]){
  const loc=outlets[id]||sites[id],position=[],motion=[],grain=[]
  function emit(x,y,z,dx,dy,dz,t,size,a,phase=rand()){
   position.push(x,y,z);motion.push(dx,dy,dz,t);grain.push(phase,size,a)
  }
  function bubble(x,z,h,r){
   for(let i=0;i<(h<.16&&r<.32?165:1150);i++){
    const f=Math.sqrt(rand()),a=rand()*Math.PI*2,R=f*r*(.55+rand()*.6)
    const rise=h*(.9+rand()*.48)*(1-f*.74)
    emit(x+R*.51*Math.cos(a),.202,z+R*.51*Math.sin(a),R*Math.cos(a),-.017,R*Math.sin(a),2*Math.sqrt(rise/4.905),(.022+.06*rand())*(id==='nanPearl'?.33:1),.3+rand()*.26)
   }
   for(let j=0;j<4;j++)for(let i=0;i<190;i++){
    const a=rand()*Math.PI*2,L=r*(1.2+rand()*.1),u=Math.sin(a)*L,v=Math.cos(a)*L
    emit(x+u*.55,.208,z+v*.55,u*1.57,0,v*1.57,2.75,(.034+rand()*.061)*(id==='nanPearl'?.24:1),-1,j*.25+.02*rand())
   }
  }
  if(id==='zhenzhu')for(let i=0;i<7;i++)bubble(rand()*7,rand()*5-2,.018,.08+rand()*.08)
  if(loc.jets)for(const v of loc.jets)bubble(v.x,v.z,v.height,v.radius)
  if(id==='baishi'){bubble(1.3,1.55,.053,.36);bubble(-2.4,-.45,.07,.25)}
  if(id==='yueya'){
   for(let j=0;j<1900;j++){
    const a=(rand()-.5)*.411+4.85,r=1.27+rand()*.102
    const v=Math.sin(a),w=Math.cos(a),l=1.25+rand()*.17
    emit(v*r,3.05+rand()*.08,w*r,l*v,-2.25,l*w,.661,.024+rand()*.042,.33)
    emit(v*2.63,.827,w*2.63,.42*v,-.18,.42*w,.217,.028+rand()*.034,.37)
   }
  }
  // Spill over the two successive lips into the moat. Each particle
  // reaches the next tread or the water plane on a ballistic trajectory.
  if(id==='pipa'||id==='manao'||id==='heihu'){
   const pipa=id!=='heihu',manao=id==='manao'
   for(let j=0;j<(pipa?2:1);j++)for(let i=0;i<3200;i++){
    const x=(rand()-.5)*(manao?3.53:pipa?6.73:3.54)
    const y=pipa?.712-.248*j:.229+rand()*.025
    const z=pipa?(manao?-1.906:-4.206)-.298*j:6.518+x*.193
    const dy=(pipa&&!j?.468:.187)-y
    emit(x,y,z,(rand()-.5)*.045,dy,(pipa?-.18:.34)*(.88+rand()*.25),
      Math.sqrt(-dy/4.905),.025+rand()*.056,.4)
    if(i%2===0)emit(x,y+dy,z+(pipa?-.18:.34),.04,0,pipa?-.12:.25,.15,.029+rand()*.045,.46)
   }
  }
  if(id==='wulong'||id==='heihu'){
   const dragon=id==='wulong'
   const [length,height,z,thick]=dragon?[3.65,4.65,-1.4,.042]:[1.94,1.03,-4.14,.16]
   for(const x of dragon?[-6.4,-3.2,0,3.2,6.4]:[-3.25,0,3.25]){
    const t=Math.sqrt((height-.185)/4.905)
    for(let j=0;j<2200;j++){
     const angle=rand()*Math.PI*2,r=Math.sqrt(rand())*thick
     emit(x+r*Math.sin(angle),height+r*Math.cos(angle),z,(rand()-.5)*thick*1.35,.175-height,length*(.91+rand()*.18),t*(.96+rand()*.09),(.37+rand())*(dragon?.042:.066),.36)
    }
    bubble(x,z+length,.13,dragon?.23:.39)
   }
  }
  const geo=new T.BufferGeometry()
  for(const [attr,array,size] of [['position',position,3],['flight',motion,4],['grain',grain,3]])geo.setAttribute(attr,new T.Float32BufferAttribute(array,size))
  geo.computeBoundingSphere();geo.boundingSphere.radius+=6
  const mist=new T.Points(geo,spray)
  mist.position.set(loc.x,0,loc.z);mist.rotation.y=loc.angle
  scene.add(mist)
 }
}
