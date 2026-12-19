import {sights} from './sights.js'
import {streetEvidence} from './street-evidence.js'
import {parkSelector,parkFor,routes,wellAt} from './park-routes.js'
import {catalogue} from './catalogue.js'
import {sites} from './sites.js'
import {createIcons,Map as MapIcon,Ellipsis,SlidersHorizontal,ArrowUpRight, Link, Footprints,ArrowLeft,Store,ChevronUp,CircleHelp,Search, Route, ChevronLeft, ChevronRight, Sun, Sunset, Moon, Image, MapPin, ChevronDown, Layers, Info, Maximize, Minimize, Plus, Minus, Box, LocateFixed, Ruler, Trees, Building2, Droplets, Play, Pause, Mouse, X} from 'lucide'
const $=id=>document.getElementById(id)
const icons={Map:MapIcon,Ellipsis,SlidersHorizontal,ArrowUpRight,Link,Footprints,ArrowLeft,Store,ChevronUp,CircleHelp,Search,Route,ChevronLeft,ChevronRight,Sun,Sunset,Moon,Image,MapPin,ChevronDown,Layers,Info,Maximize,Minimize,Plus,Minus,Box,LocateFixed,Ruler,Trees,Building2,Droplets,Play,Pause,Mouse,X}
function icon(el,name){
 el.innerHTML='<i data-lucide="'+name+'"></i>'
 createIcons({icons,root:el})
}
export function initUI({places,city,files,renderer,scene,camera,render},events){
 createIcons({icons})
 const close=()=>{
  $('times').hidden=$('choices').hidden=true
  for(const id of ['lighting','layers'])$(id).setAttribute('aria-expanded','false')
 }
 for(const button of document.querySelectorAll('nav [aria-controls]')){
  const menu=$(button.getAttribute('aria-controls'))
  button.onclick=()=>{
   const show=menu.hidden
   close()
   menu.hidden=!show;button.setAttribute('aria-expanded',String(show))
  }
 }
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('header'))close()})
 const remember=catalogue(places,{...events,close},city)
 const showRoute=parkSelector(files,{...events,close})
 const setTime=mode=>{
  close()
  const btn=$('lighting')
  btn.innerHTML='<i data-lucide="'+['sun','sunset','moon'][mode]+'"></i><span>'+['日间','黄昏','夜景'][mode]+'</span><i data-lucide="chevron-down"></i>'
  createIcons({icons,root:btn})
  btn.setAttribute('aria-label','光照时段，当前'+['日间','黄昏','夜景'][mode])
  document.querySelectorAll('[data-time]').forEach(el=>el.setAttribute('aria-checked',String(+el.dataset.time===mode)))
  events.light(mode)
 }
 for(const el of document.querySelectorAll('[data-time]'))el.onclick=()=>setTime(+el.dataset.time)
 $('mapToggle').onchange=()=>{$('overview').hidden=!$('mapToggle').checked}
 for(const input of document.querySelectorAll('#choices input:not(#mapToggle)'))input.onchange=events.layers
 const player=$('play')
 player.onclick=events.play
 for(const [id,cb] of Object.entries(events.buttons))$(id).onclick=()=>{close();cb()}
 for(const link of document.querySelectorAll('dialog a')){link.target='_blank';link.rel='noopener noreferrer'}
 $('about').onclick=()=>{events.pause();close();$('guide').showModal()}
 function download(data,name,type){
  const blob=new Blob([JSON.stringify(data)],{type})
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click()
  setTimeout(()=>URL.revokeObjectURL(a.href),1500)
 }
 $('download').onclick=()=>download(city,'jinan-scene.json','application/json')
 $('extent').onclick=()=>download(files.outline,'jinan-old-town.geojson','application/geo+json')
 // Some embedded and file viewers decline fullscreen. A focus view still
 // exposes the scene and a dedicated exit, without trapping the user.
 const focus=on=>{
  document.body.classList.toggle('immersive',on)
  $('leave').hidden=!on
  const text=on?'退出全屏':'全屏浏览'
  $('full').setAttribute('aria-label',text);$('full').title=text
 }
 const leave=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen().catch(()=>{})
  focus(false)
 }
 $('leave').onclick=leave
 $('full').onclick=async()=>{
  close()
  if(document.fullscreenElement)return leave()
  if(document.fullscreenEnabled){
   try{await document.documentElement.requestFullscreen()}catch{/* focus view below */}
  }
  focus(true)
 }
 document.addEventListener('fullscreenchange',()=>focus(!!document.fullscreenElement))
 $('photo').onclick=()=>{
  events.pause()
  const key=$('photo').dataset.key
  const item=files.photos[key]
  render(scene,camera,!$('sourceLayer').checked)
  const actual=renderer.domElement.toDataURL('image/jpeg',.93)
  const aligned=events.reference(key)
  const update=showAligned=>{
   $('render').src=showAligned?aligned:actual
   $('compareMode').textContent=showAligned?'看当前视角':'看参考视角'
   $('render').nextElementSibling.textContent=showAligned?'三维场景 · 参考视角':'三维场景 · 当前视角'
   $('compareMode').onclick=()=>update(!showAligned)
  }
  update(true)
  $('reference').src=files.core?item.source:'data:image/jpeg;base64,'+item.source
  $('compare').querySelector('h2').textContent=$('name').textContent+' · 实景对照'
  const link=(label,url)=>{
   const a=document.createElement('a')
   a.href=url;a.textContent=label;a.target='_blank';a.rel='noopener noreferrer'
   return a
  }
  $('credit').replaceChildren(item.note||'拍摄角度、日期与模拟光照可能不同。',document.createElement('br'),link(item.title,item.url),' · '+item.author+' / Wikimedia Commons · ',link(item.license,item.licenseUrl))
  $('compare').showModal()
 }
 for(const btn of document.querySelectorAll('[data-close]'))btn.onclick=()=>btn.closest('dialog').close()
 for(const dialog of document.querySelectorAll('dialog'))dialog.onclick=e=>{if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }
 return {setTime,close,playing(value){
  player.setAttribute('aria-pressed',String(value))
  icon(player.querySelector('span'),value?'pause':'play')
  const text=value?'暂停巡游':'自动巡游'
  player.title=text;player.setAttribute('aria-label',text);player.querySelector('small').textContent=text
 },wellDetail(){
  $('wellLook').setAttribute('aria-pressed','true')
  $('wellLook').querySelector('span').textContent='返回原景'
 },select(i,view,route){
  remember(i)
  showRoute(route,i)
  $('enterWalk').hidden=i<0||route!=='furong'&&i!==18&&parkFor(i)!=='furong'
  const rows=places.filter(p=>p.id===i)
  const row=i===26?places.find(p=>p.name==='宽厚里'):rows.find(p=>p.name===view?.[0])||rows.find(p=>p.model)||rows[0]
  const park=route==='water'&&i>=0?'water':parkFor(i),walk=routes[park]?.record
  const yard=wellAt(i)
  $('wellLook').hidden=!yard
  if(yard){
   $('wellLook').setAttribute('aria-pressed','false')
   $('wellLook').querySelector('span').textContent=yard.key==='yardYongan'?'细看泉池':'细看井口'
  }
  const source=walk&&streetEvidence[view?.[0]]
  const story=sights[view?.[0]]||row?.record.story
  $('basis').hidden=!row&&!park&&!story
  $('basis').onclick=()=>{
   if(!row&&!park&&!story)return
   events.pause();close()
   const {record:r,name,category}=row||{record:{kind:'共用场景',detail:i===5?'老城全景由建筑轮廓、道路、水系和地形数据组合。建筑高度和植被分布含推定，远山为背景。':walk?'沿街立面按实拍与街道走向重建。部分店招沿用照片拍摄时的样貌，铺位、开间、绿化与陈设含估算。':'见园内建模记录。建筑外观据公开影像和文字资料推定，尺寸、花木和陈设未经现场测绘。'},name:view[0],category:view[7].split(' · ')[0]}
   const links=$('citations')
   $('spot').textContent=source||park==='water'?view[0]:name
   $('visitStory').hidden=!story||!!yard
   $('visitStory').textContent=story||''
   $('sourcesPanel').open=!story&&!yard
   const related=routes[route]?route:parkFor(i)||
    (row?.record.eastBank?'baihua':({13:'kuanhou',14:'quancheng',15:'quancheng',16:'quancheng',26:'kuanhou',35:'furong'})[i])
   const trip=$('followTrip')
   trip.hidden=!related
   if(related){
    const {name,stops}=routes[related]
    const current=route===related
    trip.querySelector('span').textContent=(current?'查看':'游览')+name+' · '+stops.length+' 站'
    trip.onclick=()=>{
     $('evidence').close()
     if(current)$('stops').click()
     else events.locate(stops.includes(i)?i:stops[0],related)
    }
   }
   $('visitEast').hidden=i!==3&&park!=='baihua'&&!row?.record.eastBank
   $('seePhoto').hidden=!view[8]
   $('seePhoto').onclick=()=>{$('evidence').close();$('photo').click()}
   $('wellStory').hidden=!yard
   $('wellStory').textContent=yard?.story||''
   $('method').textContent=yard?yard.address+' · '+yard.period:category+'　·　'+r.kind
   $('evidenceText').textContent=park==='water'?'水色、倒影、泉涌形态与岸边植被参照公开实景影像制作。水深、流量、光照和植株位置均未经实测。':(source?.[1]||r.detail)+(r.offset?' 模型锚点与原索引相差约 '+r.offset+' 米。':'')
   links.replaceChildren()
   const add=(text,url)=>{
    if(!/^https?:\/\//.test(url))return
    const a=document.createElement('a')
    const site=new URL(url).hostname.replace(/^www\./,'')
    const label=({'news.ifeng.com':'凤凰网','news.iqilu.com':'齐鲁网','m.thepaper.cn':'澎湃新闻','commons.wikimedia.org':'维基共享资源','jinan.gov.cn':'济南市政府','openstreetmap.org':'开放街图','jinan.dzwww.com':'大众网济南','news.e23.cn':'舜网','lixia.gov.cn':'历下区政府','meipian.cn':'美篇','paper.dzwww.com':'大众报业','shandong-chorography.org':'山东省情资料库','jnwater.jinan.gov.cn':'济南市水务局','mp.weixin.qq.com':'微信公众号','news.sina.cn':'新浪新闻','sd.dzwww.com':'大众网','dzrb.dzng.com':'大众日报','github.com':'GitHub','jn.gov.cn':'济南市政府'})[site]||site
    a.href=url;a.textContent=text+' · '+label+'　↗';a.target='_blank';a.rel='noopener noreferrer'
    links.append(a)
   }
   if(source)add('本视角参考资料',source[0])
   for(const [j,url] of (r.photos||[]).entries())add('实拍参考 '+(j+1)+(r.plate==null?'':' · 原图集序号 '+(r.plate+1)),url)
   for(const [j,url] of (r.sources||[]).entries())if(!walk||!url.endsWith(walk+'-walk.md'))add('资料 '+(j+1),url)
   if(/^(node|way|relation)\//.test(r.original))add('OpenStreetMap','https://www.openstreetmap.org/'+r.original)
   if(walk)add('街区实拍与建模记录','https://github.com/babatuobao-bot/jinan-old-town-3d/blob/main/audit/'+walk+'-walk.md')
   else if(park)add(park==='water'?'水岸实景与渲染说明':yard?'泉井图录与建模记录':'园内建模记录','https://github.com/babatuobao-bot/jinan-old-town-3d/blob/main/audit/'+park+'-park.md')
   if(!links.children.length)add('项目核对记录','https://github.com/babatuobao-bot/jinan-old-town-3d/tree/main/audit')
   $('evidence').showModal()
   $('evidence').scrollTop=0
  }
  $('name').classList.toggle('long',(view?.[0]?.length||0)>6)
  $('name').textContent=view?.[0]||'自由漫游'
  $('district').textContent=view?.[7]||'济南 · 明府城'
  $('photo').hidden=!view?.[8]
  $('photo').dataset.key=view?.[8]||''
 }}
}

export function inspector({city,blocks,landmarks,camera,boundary},ray){
 const card=$('details')
 const info={
   dacheng:['府学文庙 · 大成殿',13.86,'修缮资料 · 九开间，柱网约 34.46 × 13.78 米'],
   wangfu:['王府池子西岸老楼',11.54,'保护图则 · 二层，约 23 × 4.9 米。含石台，楼高按照片估算'],
   chaoran:['超然楼',51.7,'公开资料 · 楼高 51.7 米，细部按照片估算'],
   lixia:['历下亭',9,'山东地方志 · 基座边长 4 米'],
   jiefang:['解放阁',30,'山东地方志 · 含 10 米台基，另有 34.1 米记载']
 }
 for(const [id,s] of Object.entries(sites))info[id]=[s.label,Number(s.height.toFixed(2)),s.description]
 const heights={estate:'按小区五至六层估算',district:'按街区建筑尺度估算',reported:'公开报道尺寸',sheet:'据图则鸟瞰图估算',type:'按建筑类型估算',osm:'OSM 高度或楼层换算',cmab:'CMAB 模型估算',overture:'Overture 高度或楼层换算'}
 const sources={sheet:'保护图则推定',osm:'OpenStreetMap',cmab:'CMAB',overture:'Overture',
  westPlan:'将军庙两期规划图推定',eastPlan:'芙蓉街保护规划图推定',westFit:'将军庙规划图与街坊轮廓推定',eastFit:'芙蓉街规划图与街坊轮廓推定',dual:'Overture 与 CMAB 交集推定'}
 card.onclick=()=>{card.hidden=true}
 return function inspect(x,y){
  card.hidden=true
  ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
  const candidates=Object.values(landmarks)
  if(blocks.group.visible)candidates.push(blocks.group)
  const hit=ray.intersectObjects(candidates,true)[0]
  if(!hit||!boundary.inside(hit.point.x,hit.point.z))return
  const [name,height,desc]=info[hit.object.parent.name]||[]
  if(name){
   card.firstElementChild.textContent=name
   card.children[1].textContent=hit.object.parent.name==='lotus'?'演示水柱高约 '+height+' 米':hit.object.parent.name==='wangfu'?'估算总高约 11.5 米':'建模高度 '+height+' 米'
   card.lastElementChild.textContent=desc
  }else{
   const entry=hit.object.userData.indexes.find(([t,end])=>end>hit.faceIndex)
   if(!entry)return
   const [,h,,src,ht,title]=city.buildings[entry[2]]
   card.firstElementChild.textContent=title||'普通建筑'
   card.children[1].textContent='建模高度约 '+(ht==='reported'?h:h.toFixed(1))+' 米'
   card.lastElementChild.textContent=sources[src]+' 轮廓 · '+heights[ht]
  }
  card.hidden=false
  card.style.left=Math.max(10,Math.min(x+12,innerWidth-card.offsetWidth-12))+'px'
  card.style.top=Math.max(10,Math.min(y-card.offsetHeight-16,innerHeight-card.offsetHeight-10))+'px'
 }
}
