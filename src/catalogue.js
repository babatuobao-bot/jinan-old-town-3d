import {sounds,soundScore} from './pinyin.js'
import {streetEvidence} from './street-evidence.js'
import {parkViews,parkFor,streetView} from './park-routes.js'
import {sites} from './sites.js'
import {views} from './navigation.js'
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
 const redirect={'济南恒隆广场':14,'泉标':17,'五龙喷泉':9,'五龙潭':22,'泉城路商圈':21,'济南府学文庙':6,'鲁能贵和洲际酒店':16}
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
   views[id][4]=Math.max(5,views[id][4])
  }
  if(type==='地图定位')views[id][9]=[x,z]
  data.push({record,origin,name,category,model,id,type,...keywords(name,alt,id<36?views[id][0]:''),img:views[id][8]})
 }
 return data
}

export function catalogue(data,events){
 const menu=$('guidebook'),field=$('query'),rail=$('rail'),results=$('places')
 const filterBy=$('work'),photos=$('verified')
 for(const level of ['独立模型','轮廓建模','街巷建模','水岸园林','共用场景','地图定位']){
  const count=data.filter(p=>p.type===level).length
  if(count)filterBy.add(new Option(level+'  ·  '+count,level))
 }
 let category='全部',shown=[]
 const choose=row=>{
  menu.close()
  const route=row.route||row.id>=36&&parkFor(row.id)
  if(route)events.route(route,row.id)
  else events.go(row.id)
 }
 // The old place register is stable. Include supplemental close-ups only
 // when the visitor searches by name, and distinguish them from new POIs.
 const extra=parkViews.map(([name],i)=>({
  id:i+36,name,route:parkFor(i+36),...keywords(name,streetEvidence[name]?.[2]),type:streetView(i+36)?'街区视角':'园内视角',category:'导览',record:{}
 })).filter(item=>!data.some(r=>r.name===item.name))
 function update(){
  const q=normalize(field.value)
  // Score the city tour's short display title too. A search for 恒隆 should
  // still find 济南恒隆广场 before its north entrance and the Apple shop.
  const rank=name=>{
   if(!q)return 0
   const key=normalize(name)
   return key===q?200:key.startsWith(q)?85:key.includes(q)?45:0
  }
  const rows=q&&category==='全部'&&!filterBy.value&&!photos.checked?data.concat(extra):data
  const scores=new Map()
  shown=rows.filter(r=>{
   if(category!=='全部'&&!(category==='地标'?r.model:r.category===category)
     ||filterBy.value&&r.type!==filterBy.value||photos.checked&&!r.record.photos?.length)return false
   const primary=soundScore(r.primary,q),alias=soundScore(r.aliases,q)
   if(!r.match.includes(q)&&!primary&&!alias)return false
   const main=rank(r.name)
   // A full alternative name (鉴泉) outranks a substring (古鉴泉),
   // while the current official name remains the strongest match.
   const base=Math.max(main,r.id<36?rank(views[r.id][0]):0,primary,.78*alias,r.exact.includes(q)?151:0)
   scores.set(r,base+(r.img?20:0)+(r.model?8:0)+(r.record.photos?.length?4:0)+((main===200||primary===174)&&r.id<36?10:0))
   return true
  }).sort((a,b)=>scores.get(b)-scores.get(a)||a.id-b.id)
  $('total').textContent=shown.length+' 处'
  $('empty').hidden=!!shown.length
  results.replaceChildren()
  results.scrollTop=0
  for(const r of shown){
   const b=document.createElement('button'),title=document.createElement('strong'),kind=document.createElement('span'),tag=document.createElement('small')
   b.type='button';b.dataset.place=r.name
   kind.textContent=r.category
   title.textContent=r.name
   tag.textContent=r.type+(r.img?' · 对照':r.record.photos?.length?' · 有图':'')
   if(r.model)b.className='model'
   b.append(kind,title,tag)
   b.onclick=()=>choose(r)
   results.append(b)
  }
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
 $('explore').onclick=()=>{
  events.stop();events.close()
  field.value=filterBy.value='';photos.checked=false;filter('全部')
  menu.showModal();field.focus()
 }
 filterBy.onchange=photos.onchange=field.oninput=update
 field.onkeydown=e=>{
  if(e.isComposing)return
  if(e.key==='Escape'){e.preventDefault();menu.close();return}
  if(e.key==='Enter'&&shown[0]){e.preventDefault();choose(shown[0])}
  if(e.key==='ArrowDown'){e.preventDefault();results.firstChild?.focus()}
 }
 results.onkeydown=e=>{
  if(!['ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault()
  if(e.key==='ArrowUp')(e.target.previousElementSibling||field).focus()
  else e.target.nextElementSibling?.focus()
 }
 document.addEventListener('keydown',e=>{
  if(document.body.classList.contains('onFoot'))return
  if((e.key==='/'||(e.key==='k'&&(e.metaKey||e.ctrlKey)))&&!document.querySelector('dialog[open]')){
   e.preventDefault();$('explore').click()
  }
 })
 const arrows=()=>{
  $('back').disabled=rail.scrollLeft<6
  $('next').disabled=rail.scrollLeft+rail.clientWidth>rail.scrollWidth-6
 }
 rail.onscroll=arrows
 addEventListener('resize',arrows)
 rail.addEventListener('wheel',e=>{
  if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){
   e.preventDefault();rail.scrollLeft+=e.deltaY
  }
 },{passive:false})
 for(const [id,k] of [['back',-1],['next',1]])$(id).onclick=()=>rail.scrollBy({left:k*rail.clientWidth*.78,behavior:'smooth'})
 arrows()
}
