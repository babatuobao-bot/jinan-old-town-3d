// Precompute the same tour and neighbourhood indices as the viewer. The
// recovery document needs no scene data, canvas, WebGL, decompressor or fetch.
import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {indexPlaces} from '../src/catalogue.js'
import {views} from '../src/navigation.js'
import {nearby} from '../src/nearby.js'
import {routes} from '../src/park-routes.js'
import {sights} from '../src/sights.js'
import {sounds} from '../src/pinyin.js'
import {directory} from '../src/furong-directory.js'
import {local} from '../src/furong-axis.js'

const read=file=>readFileSync(file,'utf8')
const data=file=>JSON.parse(read('data/'+file+'.json'))

export function buildGuide(urls,version){
 const template=read('src/index.html')
 const town=Array.from(template.matchAll(/data-scene="(\d+)"/g),m=>+m[1])
 const places=indexPlaces(data('scene'))
 const frames=data('guide-frames'),extras=data('guide-views')
 if(frames.length!==places.length)throw Error('Run scripts/guide_frames.py')
 const byId=new Map(),tours={town:{name:'古城巡游',stops:town}}
 for(const [key,{name,stops,street}] of Object.entries(routes))tours[key]={name,stops,street}
 const rows=places.map(({id,name,type,category,record,otherNames,origin,primary,aliases},i)=>{
  const trip=nearby(places,id)
  if(!byId.has(id)||name===views[id][0])byId.set(id,i)
  return {id,name,type,category,detail:record.detail,story:sights[views[id][0]]||sights[name]||record.story,origin,otherNames,
   keys:[...new Set(primary.concat(aliases))],frame:frames[i],near:trip.stops}
 })
 // Some preset views have their own names but share the camera of a
 // registered site. Keep the site's original name searchable as well.
 for(let id=0;id<urls.length;id++){
  const [name,,,,,,,area]=views[id],point=rows[byId.get(id)]
  if(point?.name===name){point.area=area;continue}
  const frame=point?.frame||extras[id]
  byId.set(id,rows.length)
  rows.push({id,name,area,story:sights[name],frame,type:'巡游视角',category:'导览',keys:sounds(name),otherNames:[]})
 }
 for(const row of rows){
  if(!/^[\da-f]{16}\.jpg$/.test(row.frame)||!existsSync('dist/guide/'+row.frame))throw Error('Missing guide frame for '+row.name)
 }
 const walk=routes.furong.stops.map(id=>local(views[id][1],views[id][2])[1])
 const guide={version,rows,presets:Object.fromEntries(byId),tours,walk,doors:directory().map(row=>row.d)}
 const html=read('src/guide.html')
  .replace('<!--seal-->',()=>template.match(/<svg class="seal".*?<\/svg>/s)[0])
  .replace('/*guide*/',()=>JSON.stringify(guide).replaceAll('<','\\u003c'))
 writeFileSync('dist/guide.html',html)
 console.log('Static guide:',places.length,'places,',byId.size,'views,',Buffer.byteLength(html),'bytes')
}
