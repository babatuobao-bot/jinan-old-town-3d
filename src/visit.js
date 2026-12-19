// Shared links contain public viewer options only. Local copies keep their
// path and search untouched so file viewers can store navigation in a hash.
import {nearby} from './nearby.js'
import {routes,parkFor,parkViews} from './park-routes.js'
const $=id=>document.getElementById(id)
const file=location.protocol==='file:'
const digits=n=>Number(n.toFixed(4))
const params=()=>new URLSearchParams(location.hash.startsWith('#?')?location.hash.slice(2):location.search)
const toggles={green:true,building:true,labels:true,springs:false,sourceLayer:false}
export function readVisit(places,views){
 const q=params(),name=q.get('place')
 const walk=q.get('walk')==='furong'
 const key=walk?'furong':q.get('street')||q.get('park')
 const route=Object.hasOwn(routes,key)?key:''
 const stops=routes[route]?.stops
 let row=name&&places.find(p=>p.name===name&&p.origin===q.get('ref'))||places.find(p=>p.name===name)
 if(name&&!row){
  const matches=places.filter(p=>p.otherNames.includes(name))
  if(matches.length===1)row=matches[0]
 }
 const id=parkViews.findIndex(v=>v[0]===name)
 const bounded=(k,max)=>Math.max(0,Math.min(max,parseInt(q.get(k),10)||0))
 const stop=stops?stops[Math.max(0,bounded('stop',stops.length)-1)]:bounded('s',views.length-1)
 const camera=q.get('view')?.split(',').map(Number)
 const pose=camera?.length===6&&camera.every(v=>Number.isFinite(v)&&Math.abs(v)<50000)&&camera[2]>=0&&camera[2]<=300?camera:null
 const current=walk?stop:pose&&q.get('s')==='-1'?-1:row?.id??(id>=0?id+36:stop)
 const show=route&&(current===-1||stops.includes(current))?route:current>=36?parkFor(current)||'':''
 return {q,walk,pose,current,route:show||nearby(places,current,Number(q.get('near')))}
}
export function restoreToggles(q){
 for(const [key,defaultOn] of Object.entries(toggles))$(key).checked=q.has(key)?q.get(key)==='1':defaultOn
}
// Periodic replace, never one push per animation frame. A discrete click
// creates one back-stack entry. Browser navigation itself creates none.
export function journal(ctx,read,restore){
 let timer,toast,locked=false,last='',lastWrite=0
 function query(share=false){
  const {walk,route,current,camera,time,wind,still,prior}=read()
  const q=new URLSearchParams()
  if(walk.active){
   const {d,front,angle}=walk.snapshot()
   q.set('walk','furong')
   if(front)q.set('front',front)
   else{
    q.set('d',digits(d))
    q.set('look',angle.map(digits).join(','))
   }
  }else{
   const stop=route&&!route.local?routes[route].stops.indexOf(current):-1
   if(current===-1&&route&&!route.local){
    q.set(routes[route].street?'street':'park',route);q.set('s',-1)
   }else if(stop>=0){
    q.set(routes[route].street?'street':'park',route);q.set('stop',stop+1)
   }else if(current>=36+parkViews.length){
    const place=ctx.places.find(r=>r.id===current)
    if(place){
     q.set('place',place.name)
     if(route?.local&&current!==route.stops[0])q.set('near',route.anchor)
     if(ctx.places.some(p=>p.name===place.name&&p.id!==current))q.set('ref',place.origin)
    }else q.set('s',current)
   }else q.set('s',current)
   if(camera)q.set('view',camera.map(digits).join(','))
  }
  for(const [key,defaultOn] of Object.entries(toggles)){
   const enabled=(walk.active?prior[key]:undefined)??$(key).checked
   if(enabled!==defaultOn)q.set(key,+enabled)
  }
  if(time)q.set('m',time)
  if(wind!==1)q.set('wind',wind)
  if(still)q.set('still','1')
  if($('rain').checked)q.set('wet','1')
  if(!share&&params().has('quality'))q.set('quality',params().get('quality'))
  if(share)q.set('v',ctx.files.version)
  else if(params().has('v'))q.set('v',params().get('v'))
  return q.toString()
 }
 function save(push=false){
  if(locked)return
  clearTimeout(timer);timer=0
  const key=query()
  if(key===last)return
  window.clearBootHistory?.()
  const url=(file?'#?':'?')+key
  try{
   history[push?'pushState':'replaceState']({returnTo:read().returnTo,trail:read().trail},'',url)
   last=key
  }catch{
   // Some WebViews restrict history writes, notably on local file URLs.
   // Share still works and we never trigger a page reload on movement.
  }
  lastWrite=performance.now()
 }
 function soon(){
  if(!locked&&!timer)timer=setTimeout(()=>save(),Math.max(140,650+lastWrite-performance.now()))
 }
 function resume(){
  locked=true;clearTimeout(timer);timer=0
  try{restore(history.state?.returnTo)}
  finally{locked=false;last=query()}
 }
 addEventListener('popstate',resume)
 addEventListener('pagehide',()=>save())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
 async function copy(){
  save()
  const url=new URL(file?ctx.files.publicURL:location.pathname,location.href)
  url.search=query(true)
  try{
   await navigator.clipboard.writeText(url.href)
   clearTimeout(toast)
   $('notice').textContent='已复制当前位置链接'
   $('notice').hidden=false
   toast=setTimeout(()=>{$('notice').hidden=true},1900)
  }catch{
   const box=$('copyDialog'),input=box.querySelector('input')
   input.value=url.href;box.showModal();input.select()
  }
 }
 last=query()
 return {save,soon,copy}
}

export function touchGuide(){
 if(!matchMedia('(pointer: coarse)').matches||document.body.matches('.onFoot,.clean'))return
 const key='jinan-touch-v1'
 try{
  if(localStorage.getItem(key))return
  localStorage.setItem(key,'1')
 }catch{/* storage may be disabled */}
 const hint=$('touchHint')
 hint.hidden=false
 const dismiss=()=>{hint.hidden=true;document.removeEventListener('pointerdown',dismiss)}
 document.addEventListener('pointerdown',dismiss)
 setTimeout(dismiss,4800)
}
