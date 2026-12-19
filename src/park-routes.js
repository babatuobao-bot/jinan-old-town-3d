import {quanchengViews} from './quancheng-views.js'
import {kuanhouViews} from './kuanhou-views.js'
import {qushuiViews,baihuaViews} from './waterfront-views.js'
import {furongViews} from './furong-views.js'
// The first 36 camera numbers belong to the city-wide tour. Keep them stable
// for existing links and the independent comparison photographs.
import {academy} from './academy.js'
import {yards} from './spring-book.js'
export const parkViews=[
 ['李清照纪念堂',-718.517,978.17,2.85,13.9,7,-5,'趵突泉公园 · 柳絮泉北',''],
 ['漱玉堂',-718.14,954.13,2.84,16.52,6.4,1,'趵突泉公园 · 李清照纪念堂',''],
 ['泺源堂',-836.37,1033.97,4.02,20.6,6,3,'趵突泉公园 · 北岸',''],
 ['来鹤桥',-822.5,1046.4,2.82,13.11,10,-121,'趵突泉公园 · 泉池东侧',''],
 ['漱玉泉',-709.66,994.62,.49,9,22,15,'趵突泉公园 · 漱玉流泉',''],
 ['海右古亭',134.88,-447.916,2.8,13.6,5.5,11.3,'大明湖 · 历下亭岛南门',''],
 ['历下亭岛',117,-460,2,91,40,42,'大明湖 · 湖心岛',''],
 ['铁公祠码头',-470.87,-717.95,1.54,48,19,31,'大明湖 · 西北岸',''],
 ['司家码头',-86.1,-262.97,1.61,49,12,144,'大明湖 · 南岸',''],
 ['名士轩',128.29,-481.37,3.53,11.9,7,12,'大明湖 · 历下亭北侧',''],
 ['龙潭观鱼',-929.4,553.72,4.64,29,11,89,'五龙潭公园 · 潭西精舍',''],
 ['月牙飞瀑',-823.9,612.17,1.55,10,15,-84,'五龙潭公园 · 月牙泉',''],
 ['秦琼祠',-910.62,319.86,2.28,17,9,-3.67,'五龙潭公园 · 祠内铜鼎',''],
 ['五龙壁',-930.91,624.19,2.12,13.84,7,-2.46,'五龙潭公园 · 南门',''],
 ['濂泉',-969.52,439.16,.74,10,28,64,'五龙潭公园 · 濂泉',''],
 ['虎泉阁',753.5,883.66,8.31,17,9,203,'环城公园 · 黑虎泉南岸',''],
 ['清音阁',661.21,883.99,3.56,20,11,181,'环城公园 · 琵琶泉南岸',''],
 ['琵琶泉',663.73,876.24,.81,12,24,194,'环城公园 · 琴弦叠瀑',''],
 ['五莲泉',578.98,872.18,1.44,14.47,21,173,'环城公园 · 临水观泉',''],
 ['泉水生活馆',544.73,894.75,2.49,23.5,24,128,'环城公园 · 五莲轩旧址',''],
 ['水缸院落',545,896,.88,8,20,111,'环城公园 · 听仙亭旁',''],
 ['九女泉',783.497,847.69,.79,12.199,33,13,'环城公园 · 九女亭旁',''],
 ['五莲轩',578.22,880.91,3.77,22,9,193,'环城公园 · 泉水生活馆东侧',''],
 ['濂泉石滩',-970,452,.67,16,24,16,'五龙潭公园 · 清泉石上流',''],
 ['曲桥观鱼',-865,540,1.75,24,31,-62,'五龙潭公园 · 荷花池',''],
 ['万竹园',-931,1098.8,2.51,12.4,8,1,'趵突泉公园 · 万竹园门前',''],
 ['黑虎泉兽首',751.41,875.27,1.11,9.48,10,195,'环城公园 · 泉池南壁',''],
 ['湖心画舫',139.64,-433.76,1.87,19,11,63,'大明湖 · 历下亭岛南岸',''],
 ['潭西泉',-933.99,572.04,.65,13,29,12,'五龙潭公园 · 潭西岸',''],
 ['玛瑙泉',821.89,866.08,.61,8.9,21,173,'环城公园 · 双级叠瀑','']
]
export const routes={
 baotu:{name:'趵突泉',image:34,sub:'观澜亭、漱玉堂与万竹园',stops:[8,34,38,39,40,36,37,61,33]},
 lake:{name:'大明湖',image:42,sub:'乘画舫访历下亭岛',stops:[42,63,41,2,45,43,30,32,0,44,1]},
 wulong:{name:'五龙潭',image:46,sub:'沿潭西岸探泉寻瀑',stops:[49,9,47,60,22,46,64,59,50,48]},
 moat:{name:'护城河',image:10,sub:'循南岸访黑虎泉群',stops:[10,62,51,57,11,29,65,4,53,52,54,58,55,56]}
}
// Walking viewpoints have explicit eye and target coordinates. Use the
// same orbit controller as the city tour without backing into a shop wall.
const walks=[
 ['quancheng','泉城路','恒隆、贵和与世茂沿街橱窗',quanchengViews,[],[21],3],
 ['kuanhou','宽厚里','金家大院与舜庙戏台',kuanhouViews,[],[23],4],
 ['furong','芙蓉街','从南口牌楼走到关帝庙',furongViews,[18],[],1],
 ['qushui','曲水亭街','柳下茶座与沿河人家',qushuiViews,[],[24],1],
 ['baihua','百花洲','从茶舫到书香胡同',baihuaViews,[],[3],0],
]
export const streetStart=36+parkViews.length
for(const [key,name,sub,poses,before,after,cover] of walks){
 const stops=[...before]
 const first=36+parkViews.length
 for(const [title,label,[X,Y,Z],[x,y,z]] of poses){
  const r=Math.hypot(X-x,Y-y,Z-z)
  const pitch=Math.atan2(Y-y,Math.hypot(X-x,Z-z))*180/Math.PI
  const azimuth=Math.atan2(X-x,Z-z)*180/Math.PI
  stops.push(36+parkViews.length)
  parkViews.push([title,x,z,y,r,pitch,azimuth,label.includes(' · ')?label:name+' · '+label,''])
 }
 stops.push(...after)
 routes[key]={name,sub,stops,image:first+cover,street:true,record:['baihua','qushui'].includes(key)?'waterfront':key}
}
const waterside=36+parkViews.length
parkViews.push(
 ['湖畔夏荷',116,-429,.92,4.41,1,103,'大明湖 · 历下亭岛西南',''],
 ['曲桥荷影',-870.14,530.99,.74,3.06,12,-91,'五龙潭公园 · 荷花池','']
)
routes.water={name:'水岸光影',sub:'荷塘、柳岸与涌泉',image:waterside,stops:[waterside,63,0,24,25,8,waterside+1,46,62,11]}
const firstWell=36+parkViews.length
const wells=Object.values(yards)
for(const {label,address,period,view} of wells)parkViews.push([label,...view,address.split(' · ')[0]+' · '+period,''])
routes.wells={name:'泉巷寻踪',sub:'从百花洲到泺苑的十六口泉井',image:firstWell,stops:wells.map((_,j)=>firstWell+j)}
export const wellAt=i=>wells[i-firstWell]
const firstSchool=36+parkViews.length
export const nearWater=i=>i>=waterside&&i<firstSchool
const school=[]
function stop(label,pose,hint){
 school.push(36+parkViews.length)
 parkViews.push([label,...pose,'府学文庙 · '+hint,''])
}
function campus(keys,hint){
 for(const key of keys.split(' ')){
  const {label,view}=academy['academy'+key]
  stop(label,view,hint)
 }
}
stop('济南府学文庙',[-148,-3,3.5,251,53,11],'从南门到北院')
stop('影壁',[-123.7,138.3,2.72,12.8,8,172],'万仞宫墙')
campus('Entrance Ling Circle Square','南门与规矩二亭')
stop('泮池',[-125.36,54.67,1.07,16.73,12,82],'外泮 · 五孔石桥')
campus('EastArch WestArch Screen','两坊与海岱文枢')
campus('Change Sacrifice Pond Ji','内泮与戟门')
campus('West East','东西廊庑')
school.push(6)
stop('明伦堂',[-173.05,-102.82,4.63,25.9,11,6],'学宫正殿')
campus('Study','学宫四斋')
school.push(28)
routes.wenmiao={name:'府学文庙',sub:'过泮桥，穿戟门，访学宫',image:school[9],stops:school}
export const campusView=i=>i>=firstSchool&&i<36+parkViews.length||i===6||i===28
export const streetView=i=>i>=streetStart&&i<waterside
export const parkFor=i=>Object.keys(routes).find(k=>routes[k].stops.includes(i))

// The same canonical stop order drives the picker, arrow buttons, playback
// and share links. A collapsed picker should not load the whole album.
export function parkSelector(files,events){
 const $=id=>document.getElementById(id)
 const menu=$('routes'),rail=$('rail'),picker=$('stations')
 const all=[...rail.children],scenes=new Map(all.map(b=>[+b.dataset.scene,b]))
 const observer=files.core?new IntersectionObserver(entries=>{
  for(const {isIntersecting,target} of entries)if(isIntersecting){
   target.src=target.dataset.src
   observer.unobserve(target)
  }
 },{root:rail,rootMargin:'120px 0px'}):null
 for(const [j,[title]] of parkViews.entries()){
  const id=j+36,btn=document.createElement('button'),img=new Image(),label=document.createElement('span')
  img.alt=''
  img.dataset.src=files.core?files.parkThumbs[j]:'data:image/jpeg;base64,'+files.parkThumbs[j]
  if(!observer)img.src=img.dataset.src
  btn.dataset.scene=id;label.textContent=title;btn.append(img,label);scenes.set(id,btn)
 }
 for(const [i,btn] of scenes){
  if(observer)observer.observe(btn.querySelector('img'))
  btn.onclick=()=>{picker.close();events.go(i)}
 }
 const image=i=>{
  const img=scenes.get(i).querySelector('img')
  return img.dataset.src||img.getAttribute('src')
 }
 const covers=[[$('townTour'),1],[$('walkBanner'),routes.furong.image]]
 for(const [key,{name,stops,image:cover,sub,street}] of Object.entries(routes)){
  const btn=document.createElement('button')
  btn.dataset.park=key
  if(street)btn.dataset.street=key
  const featured=key==='water'||key==='wells'
  if(featured)btn.id=key+'Banner'
  btn.dataset.groupCard=featured?'featured':street?'streets':'parks'
  btn.innerHTML='<img alt=""><span><strong>'+name+'</strong><small>'+sub+'</small></span><b>'+stops.length+' 站</b>'
  btn.onclick=()=>{menu.close();events.route(key)}
  $('routeList').append(btn)
  covers.push([btn,cover])
 }
 const tabs=[...$('routeTabs').children]
 function group(key){
  for(const tab of tabs)tab.setAttribute('aria-pressed',String(tab.dataset.group===key))
  for(const [b,cover] of covers){
   b.hidden=b.dataset.groupCard!==key
   if(!b.hidden&&!b.firstElementChild.src)b.firstElementChild.src=image(cover)
  }
  $('routeList').scrollTop=0
 }
 for(const tab of tabs)tab.onclick=()=>group(tab.dataset.group)
 $('parks').onclick=()=>{
  events.pause();events.close();group('featured');menu.showModal()
 }
 $('townTour').onclick=()=>{menu.close();events.route('')}
 $('panorama').onclick=()=>{menu.close();events.go(5,null,false,null,'')}
 $('toSearch').onclick=()=>{menu.close();$('explore').click()}
 $('toRoutes').onclick=()=>{$('guidebook').close();$('parks').click()}
 $('changeRoute').onclick=()=>{picker.close();$('parks').click()}
 $('stops').onclick=()=>{
  events.pause();events.close();picker.showModal()
  const selected=rail.querySelector('[aria-current=true]')||rail.firstElementChild
  rail.scrollTop=selected.offsetTop-(rail.clientHeight-selected.offsetHeight)/2
  selected.focus({preventScroll:true})
 }
 function localCard(route,id,k){
  const row=route.rows[k],btn=document.createElement('button')
  btn.dataset.scene=id
  btn.innerHTML='<b></b><span></span><small></small>'
  btn.firstChild.textContent=String(k+1).padStart(2,'0')
  btn.children[1].textContent=row.name
  btn.lastChild.textContent=row.category+' · '+(k?'距起点 '+row.metres+' 米':'起点')
  btn.onclick=()=>{picker.close();events.go(id)}
  return btn
 }
 let active
 return (key,i)=>{
  const route=key?.local?key:routes[key]
  if(active!==key){
   active=key
   rail.classList.toggle('local',!!route?.local)
   rail.replaceChildren(...(route?route.stops.map((n,k)=>route.local?localCard(route,n,k):scenes.get(n)):all))
   for(const [b] of covers)b.setAttribute('aria-pressed',String(b.dataset.park?b.dataset.park===key:b===$('townTour')&&!route))
   $('parks').classList.toggle('active',!!route)
  }
  const list=route?.stops||all.map(b=>+b.dataset.scene)
  const step=list.indexOf(i)
  const tour=route?.name||'古城巡游'
  $('tourName').textContent=tour
  $('stationTitle').textContent=tour+' · '+list.length+' 站'
  $('stops').setAttribute('aria-label',tour+'，查看全部 '+list.length+' 站')
  $('routeProgress').textContent=step<0?'查看站点':(step+1)+' / '+list.length
  $('nearSymbol').hidden=!route?.local
  $('stopThumb').hidden=!!route?.local
  if(!route?.local)$('stopThumb').src=image(list[Math.max(0,step)])
  for(const btn of rail.children)btn.setAttribute('aria-current',String(+btn.dataset.scene===i))
 }
}
