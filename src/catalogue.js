import {shortcuts} from './shortcuts.js'
import {sounds,soundScore} from './pinyin.js'
import {streetEvidence} from './street-evidence.js'
import {routes,parkViews,parkFor,streetView} from './park-routes.js'
import {sites} from './sites.js'
import {views} from './navigation.js'
import {visitorMap} from './visitor-map.js'
const $=id=>document.getElementById(id)
const normalize=n=>n.toLowerCase().replace(/[\s·（）()，、。]/g,'').replaceAll('起风','起凤').replace('恒隆购物中心','恒隆广场').replaceAll('ü','v')
function keywords(name,alt='',title=''){
 const otherNames=alt.trim().split(/\s+/).filter(Boolean)
 return {match:normalize(name+' '+alt+' '+title),primary:sounds(name),aliases:sounds(alt,title),
  otherNames,exact:otherNames.map(normalize)}
}

// Keep the extended viewpoints separate from the 36-stop guided tour.
// The dictionary is generated from the same clipped geometry as the minimap.
export function indexPlaces(city){
 const byName=new Map(views.map(([n],i)=>[n,i]))
 const redirect={'济南恒隆广场':14,'泉标':17,'五龙喷泉':9,'五龙潭':22,'泉城路商圈':21,'鲁能贵和洲际酒店':16}
 // Jump from the original footprint name to the corresponding entrance.
 // The map feature and its source remain unchanged in the inventory.
 for(const [place,view] of Object.entries({'金家大院':'金宅外廊','浙闽会馆':'浙闽会馆南门','舜帝庙':'舜帝庙南门','大戏台':'舜庙戏台','秋风鱼酒':'三坡顶展厅'})){
  redirect[place]=byName.get(view)
 }
 const data=[]
 // Views checked against the surrounding blocks and canopy.
 const poses={
  wusan:[-734.82,815.41,3.91,16,12,20],jiulong:[-932.83,658,4.3,18,11,9],
  huibo:[519.45,-842.61,6.12,33.46,15,-34.4],huanbo:[-107.44,-524.91,4.8,23.5,14,26],
  mingchang:[488.67,-796.24,5.41,29.57,29,-14],jiuqu:[-389.56,-412.94,3.92,17,14,45],
  canglang:[-368.98,-741.96,3.08,16.85,15,-11.8],yuexia:[263.42,-802.33,3.25,17.76,15,-1.2],
  yigan:[649.65,-668.27,2.45,17,15,8.7],jiunv:[776.56,849.62,3.64,19.87,15,34.5],
  tingxian:[544.5,888.16,2.82,15.41,15,41.5],yuanyang:[-662.05,-530.42,3.27,17.88,15,-40.5],
  shuixiang:[444.36,-503.16,2.4,16,15,2.6],huishan:[562.16,-328.28,3.89,21.29,29,-46.7],
  youran:[497.93,-318.2,2.99,16.34,15,3.5],haoran:[-184.86,-319.28,2.82,15.4,15,-140.9],
  yuhan:[-486.86,-323.16,2.53,17,15,-24.3],tianxin:[250.6,-479.63,3.53,20,15,95.7]
 }
 for(const [name,x,z,category,origin,alt,distance,y] of city.places){
  const record=city.features[data.length]
  const model=origin.startsWith('model/')
  let id=redirect[name]??byName.get(name)
  let type=record.kind
  if(id===undefined){
   const pitch=model?18:category==='名泉'?66:category==='商圈'?50:57
   const a=city.landmarks[origin.slice(6)]
   const angle=model?a[2]*180/Math.PI+14:-17
   id=views.length
   views.push([name,...(record.view||sites[origin.slice(6)]?.view||poses[origin.slice(6)]||[x,z,y,distance,pitch,angle]),category+' · '+type,''])
   views[id][4]=Math.max(record.eastBank?1.6:5,views[id][4])
   if(record.eastBank)views[id][7]='百花洲 · 东岸院落'
  }
  if(type==='地图定位')views[id][9]=[x,z]
  data.push({x,z,record,origin,name,category,model,id,type,...keywords(name,alt,id<36?views[id][0]:''),img:views[id][8]})
 }
 return data
}

export function catalogue(data,events,city){
 const menu=$('guidebook'),field=$('query'),results=$('places')
 const filterBy=$('work'),photos=$('verified')
 for(const level of ['独立模型','轮廓建模','街巷建模','水岸园林','共用场景','地图定位']){
  const count=data.filter(p=>p.type===level).length
  if(count)filterBy.add(new Option(level+'  ·  '+count,level))
 }
 let category='全部',shown=[],mode='near',limit=24,distance
 const scroll=$('placeScroll'),box=$('filterBox'),toggle=$('filtersToggle')
 const tabs=[...$('findTabs').children]
 const recent=[]
 const remember=id=>{
  if(id<0)return
  const j=recent.indexOf(id)
  if(j!==-1)recent.splice(j,1)
  recent.unshift(id)
  if(recent.length>16)recent.pop()
 }
 let saved
 function rememberSearch(){
  if(field.value.trim()||filterBy.value||photos.checked||category!=='全部'||mode==='all'){
   saved={query:field.value,work:filterBy.value,verified:photos.checked,category,mode,limit,top:scroll.scrollTop}
  }
 }
 const choose=row=>{
  if(menu.open)rememberSearch()
  menu.close()
  const here=events.position()
  const route=row.route??(here.stops.includes(row.id)?here.route:row.id>=36&&parkFor(row.id))
  events.locate(row.id,route||'')
 }
 // The old place register is stable. Include supplemental close-ups only
 // when the visitor searches by name, and distinguish them from new POIs.
 const extra=parkViews.map(([name],i)=>({
  id:i+36,name,route:parkFor(i+36),...keywords(name,streetEvidence[name]?.[2]),type:streetView(i+36)?'街区视角':'园内视角',category:'导览',record:{}
 })).filter(item=>!data.some(r=>r.name===item.name))
 const byId=new Map()
 for(const row of [...data,...extra])if(!byId.has(row.id)||views[row.id][0]===row.name)byId.set(row.id,row)

 for(let id=0;id<36+parkViews.length;id++)if(!byId.has(id))byId.set(id,{
  id,name:views[id][0],category:'导览',type:'巡游视角',record:{}
 })
 const map=visitorMap(city,events.position,choose)
 $('cityMap').onclick=()=>map($('routes'),data,'古城游览图')
 $('resultsMap').onclick=()=>{rememberSearch();map(menu,shown,'地点分布')}
 $('stopsMap').onclick=()=>{
  const {route,stops}=events.position()
  map($('stations'),stops.map((id,i)=>({id,name:views[id][0],route,number:i+1,...route?.rows?.[i]})),$('tourName').textContent)
 }
 const quick=$('quick'),resume=$('resumeFind')
 function eastCourts(){
  field.value='东岸院落'
  update()
  scroll.scrollTop=0
 }
 $('visitEast').onclick=()=>{
  $('evidence').close()
  $('explore').click()
  eastCourts()
 }
 function run(action){
  if(action.east)return eastCourts()
  rememberSearch();menu.close()
  if(action.walk||action.door)events.startWalk(action.door)
  else if(action.view!=null)events.locate(action.view,'')
  else events.locate(routes[action.route]?.stops[0]??0,action.route)
 }
 function update(){
  const q=normalize(field.value)
  // Score the city tour's short display title too. A search for 恒隆 should
  // still find 济南恒隆广场 before its north entrance and the Apple shop.
  const rank=name=>{
   if(!q)return 0
   const key=normalize(name)
   return key===q?200:key.startsWith(q)?85:key.includes(q)?45:0
  }
  const east=q==='东岸院落'||q==='百花洲东岸院落'
  const narrowed=category!=='全部'||filterBy.value||photos.checked
  const reach=q||narrowed?'all':mode
  $('findTabs').hidden=!!(q||narrowed)
  $('filtersToggle').classList.toggle('active',!!narrowed)
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.list===reach))
  const {x,z,id}=events.position()
  distance=r=>Math.hypot(r.x-x,r.z-z)
  const rows=q&&category==='全部'&&!filterBy.value&&!photos.checked?data.concat(extra):data
  const scores=new Map()
  shown=rows.filter(r=>{
   if(category!=='全部'&&!(category==='地标'?r.model:r.category===category)
     ||filterBy.value&&r.type!==filterBy.value||photos.checked&&!r.record.photos?.length)return false
   if(east)return !!r.record.eastBank
   const primary=soundScore(r.primary,q),alias=soundScore(r.aliases,q)
   if(!r.match.includes(q)&&!primary&&!alias)return false
   const main=rank(r.name)
   // A full alternative name (鉴泉) outranks a substring (古鉴泉),
   // while the current official name remains the strongest match.
   const base=Math.max(main,r.id<36?rank(views[r.id][0]):0,primary,.78*alias,r.exact.includes(q)?151:0)
   scores.set(r,base+(r.img?20:0)+(r.model?8:0)+(r.record.photos?.length?4:0)+((main===200||primary===174)&&r.id<36?10:0))
   return true
  }).sort((a,b)=>scores.get(b)-scores.get(a)||a.id-b.id)
  if(reach==='near'){
   const seen=new Set([id])
   shown=data.filter(r=>r.type!=='地图定位').sort((a,b)=>distance(a)-distance(b))
    .filter(r=>!seen.has(r.id)&&seen.add(r.id)).slice(0,8)
  }else if(reach==='recent')shown=recent.map(i=>byId.get(i)).filter(Boolean)
  $('total').textContent=reach==='near'?'距画面中心 · 直线距离':reach==='recent'?'本次漫游':'找到 '+shown.length+' 处'
  $('empty').textContent=reach==='recent'?'浏览过的地点会出现在这里':'没有匹配的地点，换个关键词或重置筛选。'
  const hits=q&&!east&&!narrowed?shortcuts(q):[]
  quick.replaceChildren(...hits.map(({title,tag,action,score})=>{
   const btn=document.createElement('button'),label=document.createElement('strong'),desc=document.createElement('small')
   btn.type='button';label.textContent=title;desc.textContent=tag
   btn.append(label,desc)
   btn.onclick=()=>run(action)
   if(action.door&&score>=174)btn.dataset.direct='true'
   if(action.east)btn.dataset.east='true'
   else if(action.door)btn.dataset.door=action.door
   else if(action.route!=null)btn.dataset.trip=action.route
   else if(action.walk)btn.dataset.walk='furong'
   else btn.dataset.view=action.view
   return btn
  }))
  if(hits.length)$('total').textContent=(shown.length?shown.length+' 个地点 · ':'')+hits.length+' 个直达入口'
  resume.hidden=!saved||reach!=='near'
  if(!resume.hidden)resume.textContent='继续查找 · '+(saved.query||saved.work||(saved.verified?'有实拍资料':saved.category+'地点'))
  $('empty').hidden=!!(shown.length||hits.length)
  $('resultsMap').disabled=!shown.length
  results.replaceChildren()
  scroll.scrollTop=0
  limit=0
  append()
 }
 function append(){
  const next=Math.min(limit+24,shown.length)
  for(const r of shown.slice(limit,next)){
   const b=document.createElement('button'),title=document.createElement('strong'),kind=document.createElement('span'),tag=document.createElement('small')
   b.type='button';b.dataset.place=r.name
   kind.textContent=r.category
   title.textContent=r.name
   if(!normalize(field.value)&&mode==='near'&&category==='全部'&&!filterBy.value&&!photos.checked){
    const d=distance(r)
    tag.textContent=d>=1000?(d/1000).toFixed(1)+' 公里':Math.round(d)+' 米'
   }else tag.textContent=r.type==='地图定位'?'位置待核':r.img?'实景对照':r.record.photos?.length?'有参考图':r.type
   if(r.model)b.className='model'
   b.append(kind,title,tag)
   b.onclick=()=>choose(r)
   results.append(b)
  }
  limit=next
  $('loadMore').hidden=limit>=shown.length
 }
 resume.onclick=()=>{
  const s=saved
  mode=s.mode;field.value=s.query;filterBy.value=s.work;photos.checked=s.verified
  filters(false);filter(s.category)
  while(limit<Math.min(shown.length,s.limit))append()
  scroll.scrollTop=s.top
  field.focus({preventScroll:true})
 }
 $('loadMore').onclick=()=>{
  const start=limit
  append()
  results.children[start]?.focus({preventScroll:true})
  results.children[start]?.scrollIntoView({block:'nearest'})
 }
 function filter(cat){
  category=cat
  for(const b of $('categories').children)b.setAttribute('aria-pressed',String(b.textContent===cat))
  update()
 }
 for(const name of ['全部','地标','名泉','胜迹','街巷','园林','人文','桥渡','商圈']){
  const b=document.createElement('button')
  b.textContent=name;b.onclick=()=>filter(name);$('categories').append(b)
 }
 function filters(open){
  box.hidden=!open
  toggle.setAttribute('aria-expanded',String(open))
 }
 function list(key){
  mode=key;field.value=filterBy.value='';photos.checked=false
  filters(false);filter('全部')
 }
 for(const tab of tabs)tab.onclick=()=>list(tab.dataset.list)
 toggle.onclick=()=>filters(box.hidden)
 $('clearFilters').onclick=()=>{filterBy.value='';photos.checked=false;filter('全部')}
 $('explore').onclick=()=>{
  events.pause();events.close();list('near')
  menu.showModal()
  if(matchMedia('(pointer:fine)').matches)field.focus()
  else tabs[0].focus({preventScroll:true})
 }
 filterBy.onchange=photos.onchange=field.oninput=update
 field.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();menu.close();return}
  if(e.key==='Enter'&&shown[0]&&!quick.firstChild?.dataset.direct){e.preventDefault();choose(shown[0])}
  else if(e.key==='Enter'&&quick.firstChild){e.preventDefault();quick.firstChild.click()}
  if(e.key==='ArrowDown'){e.preventDefault();(quick.firstChild||results.firstChild)?.focus()}
 }
 quick.onkeydown=results.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(e.key==='ArrowUp')(e.target.previousElementSibling||(results.contains(e.target)&&quick.lastChild)||field).focus()
  else (e.target.nextElementSibling||(quick.contains(e.target)?results.firstChild:null))?.focus()
 }
 document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('onFoot'))return
  if((e.key==='/'||(e.key==='k'&&(e.metaKey||e.ctrlKey)))&&!document.querySelector('dialog[open]')){
   e.preventDefault();$('explore').click()
  }
 })
 return remember
}
