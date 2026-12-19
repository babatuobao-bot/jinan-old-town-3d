import {nearby} from './nearby.js'
import {readVisit,restoreToggles,journal,touchGuide} from './visit.js'
import {walkCulling} from './walk-culling.js'
import {readFinishes} from './street-finish.js'
import {walking} from './furong-foot.js'
import {local,south} from './furong-axis.js'
import {streetLight} from './street-light.js'
import {routes,streetView,nearWater,wellAt,campusView} from './park-routes.js'
import {indexPlaces} from './catalogue.js'
import * as T from 'three'
import {photoAngle} from "./comparison.js"
import {views,navigation,makeBoundary} from './navigation.js'
import {initUI,inspector} from './interface.js'
const RAD=Math.PI/180
const $=id=>document.getElementById(id)
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const center=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2})
const clamp=T.MathUtils.clamp
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
export function controls(ctx){
 const {renderer,scene,camera,air,lake,landmarks,blocks,trees}=ctx
 const culling=ctx.culling=ctx.mobile?null:walkCulling(ctx)
 const render=ctx.render=ctx.mobile?((scene,camera)=>renderer.render(scene,camera)):streetLight(renderer,air)
 const target=new T.Vector3(),canvas=renderer.domElement
 const bare=new URLSearchParams(location.search).has('clean')
 document.body.classList.toggle('clean',bare)
 $('licenses').textContent=ctx.files.licenses
 ctx.places=indexPlaces(ctx.city)
 ctx.boundary=makeBoundary(ctx.city.navigationRing)
 const {inside}=ctx.boundary
 const eastBank=new Set(ctx.places.filter(p=>p.record.eastBank).map(p=>p.id))
 const restrict=p=>ctx.boundary.restrict(p,eastBank.has(current)||streetView(current)||nearWater(current))
 const inspect=inspector(ctx,new T.Raycaster())
 const pointer=new Map(),marks=[]
 const nav=navigation(ctx,go)
 const town=[...$('rail').children].map(b=>Number(b.dataset.scene))
 const initial=readVisit(ctx.places,views)
 let trail=[],links,custom=false,route=initial.route
 const itinerary=()=>route?.local?route.stops:routes[route]?.stops||town
 function tourFor(i,key){
  if(key?.local)return nearby(ctx.places,i,key.anchor)
  if(key&&(i<0||routes[key]?.stops.includes(i)))return key
  return nearby(ctx.places,i)
 }
 // Keep the lens inside small courtyards while framing narrow well collars.
 const detailLens=new Set(ctx.places.filter(p=>['太平井','孟家井','太极泉','王庙泉','佐泉','兴隆泉'].includes(p.name)&&p.model).map(p=>p.id))
 const gates=new Set(ctx.places.filter(p=>p.origin==='model/gate35'||p.origin==='model/gate44').map(p=>p.id))
 const tightCourt=i=>eastBank.has(i)||streetView(i)||nearWater(i)||[2,25,37,38,41,45,48,49,55,56,61].includes(i)
 let current=initial.current,p=preset(0)
 let animation,playing=false,nextStop=0,dirty=true,measuring=false,frame=0,down,activeTime=0
 function preset(i){
  const a=views[i].slice(1,7)
  if(innerWidth/innerHeight<.95){
   if(views[i][0]==='明代城墙遗址'||gates.has(i)||campusView(i))return a
   if(i===25)return [11.5,325,2.15,18.6,17,176]
   if(tightCourt(i))return a
   if(i===24)return [-30.34,50,2.78,22.35,5.5,-7.75]
   if(i===8)return [-836.8,1046.96,1.82,15.58,11,78]
   if(i===9)return [-846,426.51,2.85,28,6,89]
   if(i===62)return [751.41,875.27,1.24,14.55,11,193]
   if(i===12)return [-96.4,231.8,1.78,9.6,13,175]
   if(i===0)return [631,-531,14,216,13,71]
   if(i===5)return [116,236,0,Math.max(4080,3600*innerHeight/innerWidth),85,0]
   if(i===7)return [-101,300,4,Math.max(31,33*innerHeight/innerWidth),19,53]
   if(i===27||i===31||i===26||i===33||i===35)return a
   a[3]*=1.38
  }
  return a
 }
 const ui=initUI(ctx,{go,route:(key,id)=>go(id??(routes[key]?.stops||town)[0],null,false,null,key),reference:id=>photoAngle(ctx,id,light,activeTime),light:mode=>{light(mode);links?.save()},layers,play,pause,
  locate:(id,key)=>go(id,null,false,null,key,true),
  startWalk:door=>{
   stroll(south)
   if(door){walk.frontage(door);links?.save()}
  },
  position:()=>{
   const [x,z,,,,bearing]=animation?.to||p
   return {x,z,bearing,id:current,route,stops:itinerary()}
  },buttons:{
  previousStop:()=>go(nextView(-1)),nextStop:()=>go(nextView()),returnTour:backtrack,
  home:()=>go(0,null,false,null,''),reset:()=>go(current<0?5:current),
  north:()=>move([...p.slice(0,5),0]),
  topdown:()=>move([p[0],p[1],p[2],p[3],p[4]>80?30:89.97,p[5]]),
  minus:()=>zoom(1.38),plus:()=>zoom(1/1.38),measure:()=>measure(!measuring),toast:()=>measure(false)
 }})
 const motion=$('motion')
 let still=false,currentWind=1
 reduce.addEventListener('change',()=>{motion.checked=!bare&&!reduce.matches&&!still;dirty=true})
 motion.onchange=()=>{still=!motion.checked;dirty=true;links?.save()}
 const winds=document.querySelectorAll('[data-wind]')
 function breeze(index){
  currentWind=index
  ctx.wind.breeze.value=[0,1,1.8][index]
  for(const el of winds)el.setAttribute('aria-pressed',String(+el.dataset.wind===index))
  dirty=true
 }
 for(const el of winds)el.onclick=()=>{breeze(+el.dataset.wind);links?.save()}
 function setRain(on){
  $('rain').checked=on
  $('walkRain').setAttribute('aria-pressed',String(on))
  ctx.finish.wet(on)
  dirty=true
 }
 $('rain').onchange=()=>{setRain($('rain').checked);links?.save()}
 $('walkRain').onclick=()=>{setRain(!$('rain').checked);links?.save()}
 let prior,resume
 const walk=walking(ctx,{
  reduced:()=>reduce.matches,changed:()=>{dirty=true;links?.soon()},
  light:()=>ui.setTime((activeTime+1)%3),
  shot:pose=>photoAngle(ctx,pose,light,activeTime),
  leave:d=>{
   const nearest=routes.furong.stops.reduce((a,b)=>Math.abs(station(b)-d)<Math.abs(station(a)-d)?b:a)
   const back=prior.returnTo
   route=back?.route??'furong'
   select(back?.current??nearest)
   custom=back?.custom??false
   p=back?.pose.slice()||preset(nearest)
   resume={nearest:current,d}
   for(const id of ['building','green','sourceLayer'])$(id).checked=prior[id]
   layers();resize()
   const button=$('enterWalk').hidden?$('parks'):$('enterWalk')
   button.focus({preventScroll:true})
   links?.save(true)
  }
 })
 function station(i){
  if(!views[i])return south
  const [,x,z]=views[i]
  return i===18?south:local(x,z)[1]
 }
 function stroll(dist,align=false,returnTo={route,current,pose:(animation?.to||p).slice(),custom}){
  links?.save();stop();measure(false);ui.close();pointer.clear();down=null
  prior=Object.fromEntries(['building','green','sourceLayer'].map(id=>[id,$(id).checked]))
  prior.returnTo=returnTo
  $('building').checked=$('green').checked=true
  $('sourceLayer').checked=false;layers()
  walk.enter(dist,align);resize();links?.save(true)
 }
 $('wellLook').onclick=()=>{
  const yard=wellAt(current)
  if(!yard)return
  const button=$('wellLook'),close=button.getAttribute('aria-pressed')==='true'
  if(close){go(current);return}
  if(measuring)measure(false)
  ui.wellDetail()
  move(yard.detailView.slice(),690)
 }
 $('enterWalk').onclick=()=>resume?.nearest===current?stroll(resume.d):stroll(station(current),current!==18)
 $('walkBanner').onclick=()=>{$('routes').close();stroll(south)}
 function light(mode){
  $('walkLight').dataset.mode=mode

  activeTime=mode
  air.light(mode)
  ctx.finish.invalidate()
  lake.uniforms.base.value.set(['#267f79','#627775','#153548'][mode])
  for(const m of blocks.materials)m.emissiveIntensity=[0,.12,.72][mode]
  for(const g of Object.values(landmarks))g.traverse(o=>{if(o.isMesh)o.material.emissiveIntensity=[0,.18,1][mode]})
  dirty=true
 }
 $('sourceKey').onclick=()=>{ $('sourceLayer').checked=false;layers();links?.save() }
 function layers(event){
  $('details').hidden=true
  ctx.finish.invalidate()
  trees.visible=$('green').checked
  if(event?.target===$('sourceLayer')&&$('sourceLayer').checked)$('building').checked=true
  blocks.group.visible=$('building').checked
  if(!blocks.group.visible)$('sourceLayer').checked=false
  $('sourceKey').hidden=!$('sourceLayer').checked
  blocks.shops.visible=blocks.group.visible&&!$('sourceLayer').checked
  blocks.sources($('sourceLayer').checked)
  if(event)links?.save()
  renderer.shadowMap.needsUpdate=true
  dirty=true
 }
 function select(i){
  route=tourFor(i,route)
  resume=null;current=i;ui.select(i,views[i],route)
  const back=$('returnTour')
  back.hidden=!trail.length&&!route&&town.includes(i)
  back.querySelector('span').textContent=trail.length?'返回':'古城'
  back.title=trail.length?'返回'+(views[trail.at(-1).current]?.[0]||'上一视角'):'返回古城巡游'
 }
 function backtrack(){
  if(!trail.length)return go(0,null,false,null,'')
  links?.save()
  const old=trail.pop()
  measure(false);route=old.route;select(old.current)
  custom=old.custom
  move(old.pose,950,false,false)
  if(wellAt(current)?.detailView.slice(0,5).every((v,i)=>Math.abs(v-old.pose[i])<.001))ui.wellDetail()
  links?.save(true)
 }
 // A dialog opened in flight should describe the same view as its camera.
 function pause(){
  if(animation){p=animation.to.slice();dirty=true;draw()}
  stop()
 }
 function stop(){
  animation=null
  $('details').hidden=true
  if(playing){playing=false;ui.playing(false)}
 }
 const nextView=(direction=1)=>{
  const tour=itinerary(),at=tour.indexOf(current)
  if(at<0)return direction>0?tour[0]:tour.at(-1)
  return tour[(at+direction+tour.length)%tour.length]
 }
 function play(){
  if(playing){pause();return}
  measure(false)
  playing=true;ui.playing(true)
  go(nextView(),null,true)
 }
 function moved(){custom=true;links?.soon()}
 function move(to,duration=500,auto=false,manual=true){
  if(manual)moved()
  if(!auto)stop()
  const start=performance.now()
  to=restrict(to)
  to[5]=p[5]+T.MathUtils.euclideanModulo(to[5]-p[5]+180,360)-180
  const length=Math.hypot(to[0]-p[0],to[1]-p[1])
  const ms=reduce.matches?0:duration
  if(!ms){p=to;animation=null;dirty=true}
  else animation={from:p.slice(),to,start,ms,lift:Math.min(670,length*.52)}
  nextStop=start+ms+5400
 }
 function go(i,other,auto=false,name,newRoute=route,fromSearch=false){
  if(i===-1&&name){
   const row=ctx.places.find(r=>r.name===name)
   if(row)i=row.id
  }
  if(measuring)measure(false)
  if(!auto&&custom)links?.save()
  const targetRoute=wellAt(i)?'wells':tourFor(i,newRoute)
  if(!fromSearch&&!targetRoute&&town.includes(i))trail=[]
  else if(i>=0&&(i!==current||fromSearch&&targetRoute!==route)&&(fromSearch||targetRoute!==route||!targetRoute&&!town.includes(i))){
   trail.push({route,current,pose:(animation?.to||p).slice(),custom})
   if(trail.length>8)trail.shift()
  }
  route=targetRoute;select(i)
  custom=i<0
  move(i<0?other:preset(i),auto?2600:1400,auto,false)
  links?.save(!auto)
  ui.close()
 }
 function zoom(multiple,instant=false){
  const next=p.slice()
  next[3]*=multiple
  if(current===0&&multiple<1){
   const k=Math.min(1,(1-multiple)*1.5)
   next[0]+=(635.4-p[0])*k;next[1]+=(-533.86-p[1])*k
   next[2]+=(24-p[2])*k
   next[3]=Math.max(39,next[3])
  }
  if(current===4)next[3]=Math.max(49,next[3])
  if(instant){stop();p=restrict(next);dirty=true;moved()}
  else move(next,300)
 }
 function pan(dx,dy){
  const k=2*Math.tan(camera.fov*RAD/2)*p[3]/innerHeight
  const a=p[5]*RAD,c=Math.cos(a),s=Math.sin(a)
  const x=dx*k,z=dy*k/Math.max(.4,Math.sin(p[4]*RAD))
  p[0]-=x*c+z*s;p[1]-=z*c-x*s
  if(current>=0&&Math.hypot(p[0]-views[current][1],p[1]-views[current][2])>Math.max(55,preset(current)[3]*.48)){
   select(-1)
  }
  if(current<0)p[2]=0
  restrict(p);dirty=true;moved()
 }
 function ground(x,y){
  const v=new T.Vector3(2*x/innerWidth-1,1-2*y/innerHeight,.5).unproject(camera).sub(camera.position).normalize()
  if(v.y>-.001)return null
  const hit=camera.position.clone().addScaledVector(v,-camera.position.y/v.y)
  return inside(hit.x,hit.z)?hit:null
 }
 function measure(on){
  stop();marks.length=0;measuring=on
  $('measure').setAttribute('aria-pressed',String(on))
  $('line').toggleAttribute('hidden',true);$('toast').hidden=!on
  canvas.classList.toggle('measuring',on)
  $('toast').textContent='点选地面起点　×'
  $('pins').hidden=on
 }
 function measureMark(e){
  const at=ground(e.clientX,e.clientY)
  if(!at){$('toast').textContent='请在古城范围内选择地面　×';return}
  if(marks.length===2)marks.length=0
  marks.push(at)
  $('toast').textContent=marks.length===1?'请选择终点　×':'水平距离约 '+marks[0].distanceTo(marks[1]).toFixed(1)+' 米　·　再选起点　×'
  dirty=true
 }
 function drawMeasure(){
  if(!marks.length)return
  const line=$('line'),circles=line.querySelectorAll('circle')
  const projected=[marks[0],marks[1]||marks[0]].map(q=>q.clone().project(camera))
  line.toggleAttribute('hidden',projected.some(q=>q.z>1||q.z<0))
  projected.forEach((v,i)=>{
   const x=(v.x+1)*innerWidth/2,y=(1-v.y)*innerHeight/2
   circles[i].setAttribute('cx',x);circles[i].setAttribute('cy',y)
   line.firstElementChild.setAttribute('x'+(i+1),x);line.firstElementChild.setAttribute('y'+(i+1),y)
  })
 }
 canvas.addEventListener('contextmenu',e=>e.preventDefault())
 canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  if(walk.active)return
  zoom(Math.exp(clamp(e.deltaY*(e.deltaMode===1?.045:.0013),-.5,.5)),true)
 },{passive:false})
 canvas.onpointerdown=e=>{
  if(walk.active)return
  pause();canvas.setPointerCapture(e.pointerId)
  down={x:e.clientX,y:e.clientY}
  pointer.set(e.pointerId,down)
  if(pointer.size>1)down=null
 }
 canvas.onpointermove=e=>{
  const a=pointer.get(e.pointerId)
  if(!a)return
  const old=[...pointer.values()],b={x:e.clientX,y:e.clientY}
  if(down&&dist(down,b)<=4)return
  pointer.set(e.pointerId,b);down=null
  if(pointer.size===2){
   const now=[...pointer.values()]
   const c=center(...old),d=center(...now)
   zoom(Math.max(1,dist(...old))/Math.max(1,dist(...now)),true)
   pan(d.x-c.x,d.y-c.y)
  }else if(e.buttons!==1||e.shiftKey)pan(b.x-a.x,b.y-a.y)
  else{
   p[5]-=(b.x-a.x)*.28
   p[4]+=(b.y-a.y)*.21
   restrict(p);dirty=true;moved()
  }
 }
 canvas.onpointerup=e=>{
  if(down&&e.button===0){
   if(measuring)measureMark(e)
   else inspect(e.clientX,e.clientY)
  }
  down=null;pointer.delete(e.pointerId)
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>pointer.delete(e.pointerId)
 canvas.ondblclick=e=>{
  if(measuring||walk.active)return
  const at=ground(e.clientX,e.clientY)
  if(at)go(-1,[at.x,at.z,0,Math.max(58,p[3]*.56),Math.max(p[4],28),p[5]])
 }
 addEventListener('keydown',e=>{
  if(walk.active||document.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
   if(document.body.classList.contains('immersive'))$('leave').click()
   ui.close();measure(false);return
  }
  if(e.key===' '&&!e.target.matches('button,input')){e.preventDefault();play()}
  if(e.key==='+'||e.key==='=')zoom(.8)
  if(e.key==='-')zoom(1.25)
  const arrows={ArrowUp:[0,36],ArrowDown:[0,-36],ArrowLeft:[36,0],ArrowRight:[-36,0]}
  if(arrows[e.key]){stop();pan(...arrows[e.key]);e.preventDefault()}
 })
 function resize(){
  $('details').hidden=true
  const pixels=ctx.mobile?(walk.active?420000:570000):walk.active?1820000:2500000
  renderer.setPixelRatio(Math.min(devicePixelRatio,ctx.mobile?1.25:1.6,Math.sqrt(pixels/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight
  camera.updateProjectionMatrix()
  dirty=true
 }
 addEventListener('resize',resize)
 // Keep the small texture array during aerial tours. A street approach
 // progressively refines the same mesh without blocking the first frame.
 let materialState=!ctx.mobile&&ctx.files.core?'preview':'ready'
 if(ctx.mobile)document.body.dataset.textures='preview'
 function loadDetail(){
  if(materialState!=='preview'||camera.position.y>52)return
  materialState='loading'
  const compact=matchMedia('(pointer: coarse), (max-width: 760px)').matches
  const source=compact?ctx.files.compact:ctx.files.street
  readFinishes({...source,external:true}).then(next=>{
   ctx.finish.upgrade(next);dirty=true;materialState='ready'
   document.body.dataset.textures=materialState
  }).catch(()=>{
   materialState='fallback'
   document.body.dataset.textures=materialState
   addEventListener('online',()=>{materialState='preview';dirty=true},{once:true})
  })
 }
 function draw(){
  const [x,z,y,r,pitch,theta]=walk.active?walk.pose():p
  const v=pitch*RAD,h=theta*RAD
  target.set(x,y,z)
  camera.position.set(Math.sin(h)*Math.cos(v),Math.sin(v),Math.cos(h)*Math.cos(v)).multiplyScalar(r).add(target)
  // Keep short courtyard cameras in front of the eaves on portrait screens.
  const portrait=camera.aspect<.95
  let fov=42
  if(walk.active)fov=portrait?82:64
  else if(eastBank.has(current))fov=portrait?clamp(2*Math.atan(.465/camera.aspect)/RAD,69,99):56
  else if(streetView(current))fov=portrait?70:52
  else if(campusView(current))fov=portrait?clamp(2*Math.atan(.488/camera.aspect)/RAD,62,98):54
  else if(gates.has(current))fov=portrait?clamp(2*Math.atan(.264/camera.aspect)/RAD,61,83):49
  else if(detailLens.has(current))fov=portrait?37:24
  else if(portrait&&views[current]?.[0]==='明代城墙遗址')fov=62
  else if(portrait&&current===8)fov=70
  else if(portrait&&(current===62||current===9))fov=64
  else if(wellAt(current)){
   // Widen the lens on a narrow screen without crossing the courtyard wall.
   const span=['yardEclipse','yardCinnabar','yardWan'].includes(wellAt(current).key)?.404:.335
   fov=clamp(2*Math.atan(span/camera.aspect)/RAD,47,87)
  }
  else if(portrait&&tightCourt(current))fov=55
  camera.fov=fov
  camera.near=walk.active?.075:Math.max(.12,r*.013);camera.updateProjectionMatrix();camera.lookAt(target);camera.updateMatrixWorld()
  if(ctx.mobile&&!animation)ctx.mobile.update(target,current,activeTime,walk.active,r)
  culling?.update(walk.active,camera)
  loadDetail()
  scene.fog.density=.97/Math.max(1180,r*2.15)
  lake.uniforms.fogDensity.value=scene.fog.density
  if(air.updateShadows(target,r))renderer.shadowMap.needsUpdate=true
  // A dry walk only needs the ground reflection near the spring.
  if(!walk.active||$('rain').checked||z>329&&z<362)lake.reflect(camera)
  if(!$('sourceLayer').checked)ctx.finish.capture(camera)
  if(!walk.active){nav(p,current);drawMeasure()}
 }
 let lastTick=0,lastMirror=0
 function tick(time){
  walk.tick(time)
  if(playing&&!animation&&time>nextStop)go(nextView(),null,true)
  if(animation){
   const {start,ms,lift,from,to}=animation
   const t=clamp((time-start)/ms,0,1)
   const f=t*t*(3-2*t)
   p=from.map((a,i)=>a+(to[i]-a)*f)
   // Switch detail once, while the flight is still high above the roofs.
   if(ctx.mobile&&!animation.prepared&&t>=(lift>70?.46:.25)){
    animation.prepared=true
    ctx.mobile.update({x:to[0],z:to[1]},current,activeTime,false,to[3])
   }
   const arc=Math.sin(f*Math.PI)
   p[3]+=arc*lift;p[4]+=arc*Math.min(lift*.055,Math.max(0,74-p[4]))
   restrict(p)
   if(t===1)animation=null
   dirty=true
  }else if(playing&&!reduce.matches&&!eastBank.has(current)&&!streetView(current)&&!wellAt(current)){
   p[5]+=Math.min(60,time-frame)*.0017;dirty=true
  }
  const moving=motion.checked&&!bare&&!document.hidden&&!document.querySelector('dialog[open]')
  if(moving&&lastTick)ctx.wind.time.value+=Math.min(.16,(time-lastTick)*.001)
  lastTick=time
  if(dirty||(!walk.active&&moving&&time-frame>62)){
   if(dirty){draw();lastMirror=time}
   else if(time-lastMirror>400){
    lake.reflect(camera);lastMirror=time
   }
   render(scene,camera,!$('sourceLayer').checked)
   dirty=false;frame=time
  }
  requestAnimationFrame(tick)
 }
 function apply({q,walk:onFoot,pose,current:id,route:key},returnTo){
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close()
  if(walk.active)walk.leave()
  measure(false);pointer.clear();down=null
  trail=Array.isArray(history.state?.trail)?history.state.trail.slice(-8):[]
  route=key;select(id)
  custom=!!pose;p=pose?restrict(pose):preset(id)
  if(pose&&wellAt(id)?.detailView.slice(0,5).every((v,i)=>Math.abs(v-p[i])<.001))ui.wellDetail()
  still=q.has('still')
  motion.checked=!bare&&!reduce.matches&&!still
  breeze(['0','1','2'].includes(q.get('wind'))?+q.get('wind'):1)
  setRain(q.get('wet')==='1')
  restoreToggles(q);layers()
  ui.setTime(clamp(parseInt(q.get('m'))||0,0,2))
  if(onFoot){
   stroll(q.has('d')&&Number.isFinite(+q.get('d'))?+q.get('d'):station(current),q.has('stop')&&!q.has('d'),returnTo??null)
   if(q.has('front'))walk.frontage(Number(q.get('front')))
   else walk.restore(q.get('look'))
  }
 }
 resize()
 apply(initial,history.state?.returnTo)
 if(!bare){
  links=journal(ctx,()=>({trail,walk,route,current,camera:custom?animation?.to||p:null,time:activeTime,wind:currentWind,still,prior,
   returnTo:walk.active?prior.returnTo:null}),back=>apply(readVisit(ctx.places,views),back))
  $('share').onclick=$('walkShare').onclick=()=>{ui.close();links.copy()}
  touchGuide()
 }
 tick(performance.now())
}
