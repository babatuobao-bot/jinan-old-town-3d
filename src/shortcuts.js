import {routes} from './park-routes.js'
import {directory} from './furong-directory.js'
import {sounds,soundScore} from './pinyin.js'

const compact=s=>s.toLowerCase().replace(/[\s·（）()，、。]/g,'')
const choices=[]
function add(title,tag,action,...aliases){
 const words=[title,...aliases]
 choices.push({title,tag,action,keys:sounds(...words),words:words.map(compact)})
}
add('古城全景','俯瞰全城',{view:5},'全图','鸟瞰','全景')
add('百花洲东岸院落','22 处近景',{east:true},'百花洲')
add('古城巡游','36 站',{route:''},'古城漫游')
add('步行芙蓉街','从南口出发',{walk:true},'芙蓉街步行','徒步')
for(const [key,r] of Object.entries(routes)){
 add(r.name,'游览路线 · '+r.stops.length+' 站',{route:key},
  ...({baotu:['趵突泉公园'],lake:['大明湖公园'],wenmiao:['济南府学文庙'],wulong:['五龙潭公园'],moat:['环城公园','黑虎泉']}[key]||[]))
}
for(const [i,r] of directory().entries()){
 if(/^(业态示意|街段推定)/.test(r.evidence))continue
 const date=r.evidence.match(/20\d{2}/)?.[0]
 add(r.name,'芙蓉街步行'+(date?' · '+date:'')+(r.evidence.includes('推定')?' 推定':''),{door:i+1},'芙蓉街'+r.name)
}

// Route, camera and shop actions do not add duplicate points to the map.
export function shortcuts(query){
 if(query.length<2)return []
 const matches=[]
 for(const item of choices){
  let score=soundScore(item.keys,query)
  for(const word of item.words){
   if(word===query)score=200
   else if(word.includes(query)&&!(item.action.door&&query==='芙蓉街'))score=Math.max(score,40)
  }
  if(item.action.door&&score<174&&['fr','frj','furong','furongjie','芙蓉'].includes(query))continue
  if(score>0)matches.push({...item,score})
 }
 return matches.sort((a,b)=>b.score-a.score).slice(0,4)
}
