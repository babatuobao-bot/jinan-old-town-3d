// Numbering follows the model, never infer a shop count from the number of
// doors. Upper-level signs have separate records. The two short north-end
// background sections lie beyond this walking route and are not listed.
import {sounds,soundScore} from './pinyin.js'
import {runs,signs} from './furong-walk.js'
const notes='https://github.com/babatuobao-bot/jinan-old-town-3d/blob/main/audit/'
const entry='https://commons.wikimedia.org/wiki/File:濟南芙蓉街.jpg'
const sites={
 0:['街口照片',entry],
 1:['103 号 · 店照','https://gs.ctrip.com/html5/you/foods/fooddetail/128/179902.html'],
 2:['关帝庙南侧 · 店照','https://gs.ctrip.com/html5/you/foods/fooddetail/128/5278610.html'],
 3:['历史店面','https://www.chinanews.com/cul/2012/01-18/3613910.shtml'],
 17:['125 号南邻 · 修缮照',notes+'furong-shops.md'],
 30:['2015 年实拍 · 位置推估',notes+'furong-ref.md'],
 32:['地图点位','https://www.openstreetmap.org/node/9472522329'],
 37:['162 号 · 店招推定',notes+'furong-shops.md'],
 38:['89 号 · 菜单与陈设',notes+'furong-shops.md'],
 68:['2008 年街景 · 位置推估',notes+'furong-ref.md']
}
const addresses={35:'111',41:'65',42:'122',43:'122',44:'81',48:'115',49:'91-1',50:'136',51:'154',53:'75',67:'134',70:'150',71:'120'}
const historic=[166,160,158,156,113,142,140,95,93,91,99,97,87,79,82,84,63,61]
function source(id){
 if(id===78)return ['140 号 · 客栈门面推定','https://m.ctrip.com/html5/hotel/hoteldetail/70656932.html']
 if(id===76)return ['113 号 · 店名与门牌 · 门面推定',notes+'furong-shops.md']
 if(id>=72&&id<72+historic.length)return [historic[id-72]+' 号 · 2013 名录 · 门面推定',notes+'furong-shops.md#历史名录']
 if(sites[id])return sites[id]
 if([33,34,35,36,39,40,41,42,43,45,46,47,54,55,56].includes(id))
  return [(addresses[id]?addresses[id]+' 号 · ':'')+'历史图集 · 铺位推定',notes+'furong-shops.md']
 if(addresses[id]||id===52)return [(addresses[id]?addresses[id]+' 号 · ':'')+'名录 · 门面推定',notes+'furong-shops.md']
 return ['业态示意 · 未核定店名',notes+'furong-walk.md']
}
export function directory(){
 const rows=[]
 const add=(side,a,b,name,[evidence,url],group)=>{
  const fix=n=>Math.round(n*100)/100
  rows.push({name,side,a:fix(a),b:fix(b),d:fix((a+b)/2),evidence,url,group})
 }
 add(-1,-.4,0,'沪上阿姨',['2024 年 · 南口照片','https://m.thepaper.cn/newsDetail_forward_27482637'],'南口')
 add(-1,74.67,87.17,'教育图书社 · 巧克玩家',['125 号 · 2025 年门面','https://sd.ifeng.com/c/8n5ggNBnPzI'],'125 号')
 add(1,68.33,72,'虎头猫盖浇小栈',['170 号二楼 · 名录推定',notes+'furong-shops.md'],'二楼')
 add(1,342,346,'关帝庙山门',['38 号 · 历史照片',notes+'furong-ref.md'],'庙门')
 for(const [i,[side,a,b,,style,bays]] of runs.entries()){
  if(a>346)continue
  const n=bays.length||bays,w=(b-a)/n
  for(let j=0;j<n;j++){
   const id=bays[j],lo=side<0?a+w*j:b-w*(j+1)
   const group='F'+String(i+1).padStart(2,'0')
   if(style==='cafe'&&j!==1||!Array.isArray(bays)){
    const name=style==='passage'&&j===1?'龙神庙通道':style==='cafe'?'89 号侧窗':j===Math.floor(n/2)?'院门':'民居窗间'
    add(side,lo,lo+w,name,['街段推定',notes+'furong-shops.md'],group)
   }else{
    const label=id===1?'会仙楼饭庄':id===30?'韩国炒年糕 · 泰式菠萝饭':signs[id][0].replaceAll(' ','')
    add(side,lo,lo+w,label,source(id),group)
   }
  }
 }
 return rows.sort((a,b)=>a.d-b.d||a.side-b.side)
}
export function register(onSelect){
 const rows=directory(),get=id=>document.getElementById(id)
 const spellings=rows.map(r=>sounds(r.name))
 let origin=0
 const list=get('walkRows'),search=get('walkFind')
 function fill(){
  const word=search.value.trim().replaceAll(' ','')
  const results=rows.filter((r,i)=>soundScore(spellings[i],word.toLowerCase())||(r.name+r.group+r.evidence+(r.side<0?'西侧':'东侧')).replaceAll(' ','').includes(word))
  get('walkCount').textContent=results.length+' 项'
  list.replaceChildren(...results.map(r=>{
   const b=document.createElement('button'),loc=document.createElement('small'),name=document.createElement('strong'),tag=document.createElement('span')
   loc.textContent=(r.side<0?'西':'东')+' · '+(r.d<0?'南口':Math.round(r.d)+' m')
   name.textContent=r.name;tag.textContent=r.evidence
   b.append(loc,name,tag)
   b.onclick=()=>{get('walkLedger').close();onSelect(r,rows.indexOf(r)+1)}
   return b
  }))
  if(results.length&&!word){
   const index=results.reduce((n,r,i)=>Math.abs(r.d-origin)<Math.abs(results[n].d-origin)?i:n,0)
   list.children[index].scrollIntoView({block:'center'})
  }
  get('walkEmpty').hidden=results.length>0
 }
 search.oninput=fill
 search.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();list.firstChild?.click()}}
 // Public frontage numbers are one-based, in the same order as the review sheets.
 return (d,number)=>{
  if(number!==undefined){
   if(Number.isInteger(number)&&rows[number-1])onSelect(rows[number-1],number)
   return
  }
  origin=d;search.value=''
  get('walkLedger').showModal()
  fill()
 }
}
