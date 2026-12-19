import {register} from './furong-directory.js'
import {frame,local,passage,restorePassage,yaw,north,south} from './furong-axis.js'

const $=id=>document.getElementById(id),rad=Math.PI/180
const limit=(x,a,b)=>Math.min(b,Math.max(a,x))
const places=[
 // station, title, suggested yaw and elevation relative to the walking axis
 [-10,'南口牌楼',0,12],[6,'牌楼内街',-18,4],[35,'南段食铺',12,4],
 [64.56,'菠萝饭摊',-90,5],[75,'芙蓉巷口',58,6],[80.92,'教育图书社',-90,26],
 [82.2,'蜜雪冰城',90,8],[100.5,'162 号红砖楼',90,19],
 [125,'苓记鸭血粉丝',-71,7],[137,'翔凤巷口',54,4],[148,'会仙楼饭庄',-90,10],
 [163,'金菊巷口',58,5],[201.66,'89 号民居',-90,8],[229,'北段院落',-20,3],
 [248,'芙蓉泉巷口',-75,3],[251,'旗袍店旧景',102,6],[265,'龙神庙邻巷',78,4],
 [288,'北段街巷',0,4],[310,'鲁菜门楼',77,10],[345,'关帝庙山门',91,11]
]
const near=d=>places.reduce((n,p,i)=>Math.abs(d-p[0])<Math.abs(d-places[n][0])?i:n,0)
const keys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight']
// The comparison camera is independent of the eye height. The reference
// photographs span several dates and occasionally face a neighbouring bay.
const plates={
 arch:['旧牌楼',[-4.1,1.66,-7],[0,4.05,0],64],
 trade:['老街摊档',[.26,1.63,40],[0,2.13,54],59],
 stall:['菠萝饭摊',[.85,1.53,64.25],[-2.28,1.57,64.55],46],
 north:['北端邻景',[0,1.63,343],[0,2.1,363],55],
 marker:['芙蓉泉',[-13.21,1.565,245.42],[-16.12,1.261,245.64],51],
 temple:['关帝庙',[-5,1.65,344.5],[1.6,2.73,345],52],
 gate:['南口牌楼',[.53,1.72,-10.5],[0,3.9,0],53]
}
const point=([u,y,d])=>{const [x,z]=frame(u,d);return [x,y,z]}
function archive(files,shot){
 const photos=[{...files.photos.furong,file:'gate.jpg',description:'南口双柱、花枋、匾额与邻侧铺面。照片与三维场景年代、门头有差异。',station:0},...files.furongRefs]
 const entries=photos.map(photo=>{
  const key=photo.file.split('.')[0]
  const [name,eye,aim,fov]=plates[key]
  const btn=document.createElement('button')
  btn.textContent=name
  $('albumLinks').append(btn)
  const link=(text,url)=>{
   const a=document.createElement('a')
   a.href=url;a.textContent=text;a.target='_blank';a.rel='noopener noreferrer';return a
  }
  function show(){
   for(const b of $('albumLinks').children)b.setAttribute('aria-current',String(b===btn))
   const img=$('archiveView')
   img.onload=()=>{if(btn.getAttribute('aria-current')==='true')$('modelView').src=shot([point(eye),point(aim),fov,img.naturalWidth/img.naturalHeight,0])}
   img.src=files.core?photo.source:'data:image/jpeg;base64,'+photo.source
   $('archiveDate').textContent=(photo.date?String(photo.date).slice(0,4)+' · ':'')+name
   $('albumCaption').replaceChildren(photo.description+' 照片经等比缩小或 JPEG 压缩。',document.createElement('br'),link(photo.title,photo.url),' · '+photo.author+' / Wikimedia Commons · ',link(photo.license,photo.licenseUrl))
  }
  btn.onclick=show
  return {d:photo.station,show}
 })
 return distance=>{
  $('walkPhotos').showModal()
  entries.reduce((a,b)=>Math.abs(a.d-distance)<=Math.abs(b.d-distance)?a:b).show()
 }
}
export function walking({renderer,city,landmarks,blocks,files},events){
 const openPhotos=archive(files,events.shot)
 let front=0,active=false,bounds,u=0,d=0,bearing=0,elevation=0,auto=false,oldTime=0,steps=0,sway=0
 const held=new Set(),canvas=renderer.domElement,pad=$('walkPad')
 let stick=null,drag=null,dx=0,dy=0,clock
 const quiet=()=>{$('walkTips').classList.add('quiet')}
 function hint(msg,lasting=false){
  clearTimeout(clock)
  $('walkTips').textContent=msg
  $('walkTips').classList.remove('quiet')
  if(!lasting)clock=setTimeout(quiet,5200)
 }
 function update(){
  const i=near(d)
  $('walkName').textContent=places[i][1]
  $('walkDist').textContent=d<-.5?'南口外':Math.round(d)+' m'
  $('walkSeek').value=d
  $('walkSeek').style.setProperty('--t',((d-south)/(north-south)*100)+'%')
  $('walkPrev').disabled=d<=south+.01
  $('walkNext').disabled=d>=345
  events.changed()
 }
 function setAuto(on){
  auto=on
  $('walkAuto').setAttribute('aria-pressed',String(on))
  $('walkAuto').setAttribute('aria-label',on?'暂停步行':'自动步行')
 }
 function toggle(){
  if(!auto){
   if(d>=north-.1)place(south)
   front=0;bearing=0;elevation=d<0?10:3
   hint('自动向北步行中 · 再点脚印暂停')
  }else quiet()
  setAuto(!auto)
  events.changed()
 }
 function reset(){
  held.clear();stick=drag=null;dx=dy=0
  pad.querySelector('span').style.transform=''
  setAuto(false)
 }
 function place(m,face=0,up=3){
  front=0;$('walkEntry').hidden=true
  reset()
  d=limit(m,south,north)
  const [l,r]=bounds(d)
  u=limit(d>342?-4.55:Math.abs(face)>35?-Math.sign(face)*1.45:0,l+.05,r-.05)
  bearing=face;elevation=up
  steps=sway=0;update()
 }
 function enter(m,align=false){
  if(!bounds&&globalThis.mobileViewer)bounds=restorePassage(files.walkBounds)
  if(!bounds){
   const meshes=[]
   const take=o=>{o.updateMatrixWorld(true);o.traverse(t=>{if(t.isMesh&&t.geometry.index)meshes.push(t)})}
   take(blocks.shops.getObjectByName('furongWalk'))
   for(const [key,[x,z]] of Object.entries(city.landmarks)){
    const [a,b]=local(x,z)
    if(Math.abs(a)<26&&b> -14&&b<366)take(landmarks[key])
   }
   bounds=passage(meshes)
  }
  active=true;oldTime=0
  $('walkUI').hidden=false;document.body.classList.add('onFoot')
  if(align)jump(near(m))
  else place(m,m>=343?88:0,m>=343?10:m<=0?12:3)
  if(matchMedia('(pointer:coarse)').matches||innerWidth<=760)hint('左侧摇杆移动，拖动画面环视。点脚印自动走。')
  else hint('W A S D 移动　·　拖动环视　·　Shift 快走　·　空格自动走')
  document.activeElement?.blur()
 }
 function leave(){
  front=0;$('walkEntry').hidden=true
  reset();active=false;clearTimeout(clock)
  $('walkUI').hidden=true;document.body.classList.remove('onFoot')
  events.leave(d)
 }
 function jump(i){const [distance,,azimuth,tilt]=places[i];place(distance,azimuth,tilt);quiet()}
 $('walkPrev').onclick=()=>jump(Math.max(0,places.findLastIndex(p=>p[0]<d-.5)))
 $('walkNext').onclick=()=>{const i=places.findIndex(p=>p[0]>d+.5);jump(i<0?places.length-1:i)}
 $('walkSeek').oninput=e=>{quiet();place(+e.target.value,+e.target.value>=343?88:0,+e.target.value>=343?10:3)}
 $('walkExit').onclick=leave
 $('walkAuto').onclick=toggle
 $('walkLight').onclick=()=>{events.light();events.changed()}
 $('walkAlbum').onclick=()=>{reset();openPhotos(d)}
 for(const [i,[m,title]] of places.entries()){
  const b=document.createElement('button'),small=document.createElement('small')
  small.textContent=m<0?'入口':m+' m';b.append(small,title)
  b.onclick=()=>{$('walkGuide').close();jump(i)}
  $('walkPlaces').append(b)
 }
 $('walkHelp').onclick=$('walkMap').onclick=e=>{
  reset()
  ;[...$('walkPlaces').children].forEach((b,i)=>b.setAttribute('aria-current',String(i===near(d))))
  $('walkGuide').showModal()
  $('walkGuide').scrollTop=0
  if(e.currentTarget.id==='walkMap')$('walkPlaces').children[near(d)].scrollIntoView({block:'nearest'})
 }
 const entry=$('walkEntry')
 let focus=0
 const showRows=register((r,number)=>{
  quiet()
  if(r.d>340)jump(places.length-1)
  else if(r.d<0)place(-8,-32,11)
  else{
   place(r.d,90*r.side,r.group==='二楼'?30:r.group==='125 号'?20:7)
   const [l,h]=bounds(d)
   u=limit(-1.62*r.side,l+.06,h-.06)
  }
  front=number;focus=d
  entry.querySelector('strong').textContent=r.name
  entry.querySelector('small').textContent=(r.side<0?'街西':'街东')+' · '+r.evidence
  entry.querySelector('a').href=r.url;entry.hidden=false
 })
 $('walkShop').onclick=()=>{reset();showRows(d)}
 $('closeEntry').onclick=()=>{front=0;entry.hidden=true;events.changed()}
 function joystick(e){
  if(stick!==e.pointerId)return
  const r=pad.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const mag=Math.max(Math.hypot(x,y),r.width*.34)
  dx=x/mag;dy=-y/mag
  pad.querySelector('span').style.transform='translate('+dx*r.width*.28+'px,'+(-dy*r.width*.28)+'px)'
 }
 pad.onpointerdown=e=>{if(stick!=null)return;quiet();setAuto(false);stick=e.pointerId;pad.setPointerCapture(stick);joystick(e)}
 pad.onpointermove=joystick
 pad.onpointerup=pad.onlostpointercapture=pad.onpointercancel=e=>{
  if(e.pointerId===stick){stick=null;dx=dy=0;pad.querySelector('span').style.transform=''}
 }
 function look(e){
  if(!drag||drag.id!==e.pointerId)return
  front=0;bearing-=(e.clientX-drag.x)*.205;elevation=limit(elevation+(e.clientY-drag.y)*.165,-74,79)
  drag.x=e.clientX;drag.y=e.clientY;events.changed()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(!active||drag)return
  if(document.activeElement===$('walkSeek'))$('walkSeek').blur()
  drag={id:e.pointerId,x:e.clientX,y:e.clientY}
  canvas.setPointerCapture(e.pointerId);quiet()
 })
 canvas.addEventListener('pointermove',look)
 for(const key of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(key,e=>{if(drag?.id===e.pointerId)drag=null})
 addEventListener('keydown',e=>{
  if(!active||document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return
  if(e.target===$('walkSeek')&&e.code.startsWith('Arrow')||e.code==='Space'&&e.target.matches('button:focus-visible,input'))return
  if(!keys.includes(e.code)&&e.code!=='Escape'&&e.code!=='Space')return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.code==='Escape'){leave();return}
  if(e.code==='Space'){if(!e.repeat)toggle();return}
  held.add(e.code);if(!e.code.startsWith('Shift')){setAuto(false);quiet()}
 },true)
 addEventListener('keyup',e=>held.delete(e.code))
 addEventListener('blur',reset)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();oldTime=0})
 const key=k=>Number(held.has(k))
 function tick(time){
  if(!active)return
  const dt=oldTime?limit((time-oldTime)*.001,0,.12):0
  oldTime=time
  const turn=key('ArrowRight')-key('ArrowLeft')
  const fore=dy+key('KeyW')+key('ArrowUp')-key('KeyS')-key('ArrowDown')
  const side=dx+key('KeyD')-key('KeyA')
  if(turn||fore||side||auto)front=0
  if(turn){bearing+=turn*dt*86;events.changed()}
  if(!fore&&!side&&!auto){
   if(sway){sway=0;events.changed()}
   return
  }
  const stride=dt*(key('ShiftLeft')||key('ShiftRight')?4.4:auto?2.35:1.78)/Math.max(1,Math.hypot(fore,side))
  const a=rad*bearing
  const du=auto?limit((d>340?-4.55:d>333?-1.87:0)-u,-stride*.75,stride*.75):stride*(Math.cos(a)*side+Math.sin(a)*fore)
  const dd=auto?stride:stride*(Math.cos(a)*fore-Math.sin(a)*side)
  const n=Math.max(1,Math.ceil(Math.hypot(du,dd)/.035)),start=d
  for(let i=0;i<n;i++){
   const y=limit(d+dd/n,south,north),[l,r]=bounds(y)
   if(auto||u>=l-.045&&u<=r+.045){u=limit(u+du/n,l,r);d=y}
   else{const [min,max]=bounds(d);u=limit(u+du/n,min,max)}
  }
  if(Math.abs(d-focus)>2.5)entry.hidden=true
  steps+=Math.abs(d-start)*5.6
  sway=!events.reduced()&&start!==d?Math.sin(steps)*.016:0
  if(auto&&d>=north){
   setAuto(false);bearing=102;elevation=10;hint('已到关帝庙 · 点脚印从南口重走')
  }
  update()
 }
 function pose(){
  const [x,z]=frame(u,d),a=yaw-bearing*rad,v=elevation*rad
  const r=3,flat=r*Math.cos(v)
  return [x-flat*Math.sin(a),z-flat*Math.cos(a),1.833+sway+r*Math.sin(v),r,-elevation,a/rad]
 }
 function frontage(number){
  if(active)showRows(d,number)
 }
 function restore(look){
  const values=look?.split(',').map(Number)
  if(values?.length!==3||!values.every(Number.isFinite))return
  const [l,h]=bounds(d)
  u=limit(values[0],l,h);bearing=values[1]%360;elevation=limit(values[2],-74,79)
  events.changed()
 }
 return {get active(){return active},enter,leave,tick,pose,frontage,restore,
  snapshot:()=>({d,front,angle:[u,bearing%360,elevation]})}
}
