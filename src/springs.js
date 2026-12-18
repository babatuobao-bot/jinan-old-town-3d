import * as T from 'three'
import {movingWater,SpringMesh} from './spring-flow.js'
import {sites} from './sites.js'

export function springs(scene,water){
 let seed=47
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const moving=movingWater(water)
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
     p.y=position.y+.004*sin(u*16.+grain.x*8.);
     p.xz+=.036*flight.zx*vec2(-1.,1.)*sin(6.*u+grain.x*12.);
     opacity=-grain.z*(1.-u)*(1.-u);
    }else{
     p.x+=grain.y*u*.3*sin(grain.x*230.+time*6.+u*7.);
     opacity=grain.z*(1.-.44*u*u)*(.72+.25*cos(u*19.+grain.x*171.));
    }
    vec4 view=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*view;
    gl_PointSize=clamp(730.*grain.y/max(.8,-view.z),1.,26.);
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
  const flow=new SpringMesh()
  const loc=outlets[id]||sites[id],position=[],motion=[],grain=[]
  function emit(x,y,z,dx,dy,dz,t,size,a,phase=rand()){
   position.push(x,y,z);motion.push(dx,dy,dz,t);grain.push(phase,size,a)
  }
  // The connected water is a moving mesh. Free droplets carry only the
  // fine spray, with an irregular outward drift on the receiving surface.
  function bubble(x,z,h,r){
   const large=r>.57,small=r<.19
   flow.vent(x,z,h,r,rand()*27)
   for(let i=0;i<(large?660:small?66:235);i++){
    const f=Math.sqrt(rand()),a=rand()*Math.PI*2
    const R=f*r*(.47+rand()*.69)
    const rise=h*(.88+rand()*.59)*(1-f*.67)
    const size=large?.012+rand()**2*.048:small?.006+rand()*.018:.009+rand()*.031
    emit(x+R*.62*Math.cos(a),.19,z+R*.62*Math.sin(a),R*Math.cos(a),-.008,R*Math.sin(a),
      2*Math.sqrt(rise/4.905),size,.54+rand()*.44)
   }
   for(let i=0;i<(large?820:small?40:195);i++){
    const a=rand()*Math.PI*2,L=r*(1.1+rand()*.37)
    const u=Math.sin(a)*L,v=Math.cos(a)*L
    const s=.64+rand()*.2
    emit(x+u*s,.189,z+v*s,u*1.81,0,v*1.81,1.65+rand()*1.1,
      (.028+rand()*.043)*(small?.32:large?1:.65),-.62)
   }
  }
  if(id==='zhenzhu')for(let i=0;i<7;i++)bubble(rand()*7,rand()*5-2,.018,.08+rand()*.08)
  if(loc.jets)for(const v of loc.jets)bubble(v.x,v.z,v.height,v.radius)
  if(id==='baishi'){bubble(1.3,1.55,.053,.36);bubble(-2.4,-.45,.07,.25)}
  if(id==='yueya'){
   flow.sheet(.53,3.07,.805,(u,f)=>{
    const a=u/1.29+4.85,r=1.297+1.326*f
    return [r*Math.sin(a),r*Math.cos(a)]
   },1.5)
   flow.sheet(.99,.825,.645,(u,f)=>{
    const a=u/2.63+4.85,r=2.63+.42*f
    return [r*Math.sin(a),r*Math.cos(a)]
   },.81)
   for(let j=0;j<640;j++){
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
   if(manao){
    // Six openings below the coping, each feeding the same lower tread.
    for(let i=0;i<6;i++)flow.sheet(.373,.571,.468,(u,f)=>[(i-2.5)*.577+u,-2.005-.132*f],i+.2)
   }else if(pipa)flow.sheet(6.73,.721,.464,(u,f)=>[u,-4.206-.299*f],3.7)
   if(pipa)flow.sheet(manao?3.53:6.73,.474,.181,(u,f)=>[u,(manao?-2.204:-4.504)-.181*f],8.7)
   else flow.sheet(3.22,.238,.18,(u,f)=>[u,6.46+u*.193+.441*f],.637)
   for(let j=0;j<(pipa?2:1);j++)for(let i=0;i<910;i++){
    const x=manao&&!j?(i%6-2.5)*.577+(rand()-.5)*.35:(rand()-.5)*(manao?3.53:pipa?6.73:3.22)
    const y=manao&&!j?.571:pipa?.721-.248*j:.229+rand()*.025
    const z=manao&&!j?-2.005:pipa?(manao?-1.906:-4.206)-.298*j:6.518+x*.193
    const dy=(pipa&&!j?.468:.187)-y
    const reach=manao&&!j?-.132:pipa?j?-.18:-.299:.34
    emit(x,y,z,(rand()-.5)*.045,dy,reach*(.88+rand()*.25),
      Math.sqrt(-dy/4.905),.025+rand()*.056,.4)
    if(i%2===0)emit(x,y+dy,z+reach,.04,0,pipa?-.12:.25,.15,.019+rand()*.038,.57)
    if(!pipa)emit(x,.196,z+.29,.043*(rand()-.5),-.011,.21+rand()*.92,1.34,.038+rand()*.084,-.65)
   }
  }
  if(id==='wulong'||id==='heihu'){
   const dragon=id==='wulong'
   const [height,z,thick]=dragon?[4.68,-1.56,.048]:[1.048,-4.20,.173]
   const length=(dragon?2.25:-2.2)-z
   for(const x of dragon?[-6.4,-3.2,0,3.2,6.4]:[-3.25,0,3.25]){
    const t=Math.sqrt((height-.185)/4.905)
    flow.column(x,z,height,length,thick,dragon,rand()*53)
    for(let j=0;j<730;j++){
     const angle=rand()*Math.PI*2,r=Math.sqrt(rand())*thick
     emit(x+r*Math.sin(angle),height+r*Math.cos(angle)*(dragon?1:.63),z,(rand()-.5)*thick*1.35,.175-height,length*(.91+rand()*.18),t*(.96+rand()*.09),(.37+rand())*(dragon?.026:.041),.53)
    }
    bubble(x,z+length,.13,dragon?.23:.39)
   }
  }
  const current=flow.build(moving)
  current.position.set(loc.x,0,loc.z);current.rotation.y=loc.angle
  scene.add(current)
  const geo=new T.BufferGeometry()
  for(const [attr,array,size] of [['position',position,3],['flight',motion,4],['grain',grain,3]])geo.setAttribute(attr,new T.Float32BufferAttribute(array,size))
  geo.computeBoundingSphere();geo.boundingSphere.radius+=6
  const mist=new T.Points(geo,spray)
  mist.renderOrder=2
  mist.position.set(loc.x,0,loc.z);mist.rotation.y=loc.angle
  scene.add(mist)
 }
}
