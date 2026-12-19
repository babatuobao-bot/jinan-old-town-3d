import {views} from './navigation.js'
const $=id=>document.getElementById(id)
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n))
const first=[1,0,8,13,9,17,3,10,18,7,4,6,25,24,30,2,27,28,12,21]
function extent(points){
 let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
 for(const {x,z} of points){
  left=Math.min(left,x);top=Math.min(top,z)
  right=Math.max(right,x);bottom=Math.max(bottom,z)
 }
 return {left,top,right,bottom}
}
// Store paths in local metres. No external tiles or per-frame projection of
// the three-dimensional meshes. Skip blocks beyond the cropped viewport.
function basePaths(city){
 function shape(rings,closed=true){
  const path=new Path2D(),r=rings[0]
  for(const loop of rings){
   path.moveTo(loop[0],loop[1])
   for(let i=2;i<loop.length;i+=2)path.lineTo(loop[i],loop[i+1])
   if(closed)path.closePath()
  }
  return {path,...extent(Array.from({length:r.length/2},(_,i)=>({x:r[i*2],z:r[i*2+1]})))}
 }
 const rim=shape([city.navigationRing]),green=city.parks.map(r=>shape(r)),water=city.water.map(r=>shape(r))
 const buildings=city.buildings.map(([r])=>shape(r))
 const roads=city.roads.map(([type,w,,r])=>({...shape([r],false),type,w}))
 function draw(c,x,z,s,w,h){
  const dx=w/2/s+24,dz=h/2/s+24
  const visible=p=>p.right>=x-dx&&p.left<=x+dx&&p.bottom>=z-dz&&p.top<=z+dz
  c.save();c.translate(w/2,h/2);c.scale(s,s);c.translate(-x,-z)
  function fill(shapes,color){
   c.fillStyle=color
   for(const p of shapes)if(visible(p))c.fill(p.path,'evenodd')
  }
  fill(green,'#c7d9bf')
  if(s>.17)fill(buildings,s>.7?'#d8cdbc':'#e2dacc')
  fill(water,'#87c6c7')
  c.lineCap='round';c.lineJoin='round'
  for(const r of roads)if(visible(r)&&(r.type>=2||s>.36)){
   c.strokeStyle=r.type>=2?'#fffef9':'#ffffffe0'
   c.lineWidth=Math.max((r.type>=2?1.4:.9)/s,r.w)
   c.stroke(r.path)
  }
  c.fillStyle='#e5eae7b0'
  const outside=new Path2D(rim.path)
  outside.rect(x-dx,z-dz,dx*2,dz*2);c.fill(outside,'evenodd')
  c.setLineDash([4/s,4/s]);c.lineWidth=1/s;c.strokeStyle='#557a6eaa';c.stroke(rim.path)
  c.restore()
 }
 return {draw,rim}
}
export function visitorMap(city,position,choose){
 const chart=$('chart'),canvas=$('chartBase'),c=canvas.getContext('2d'),labels=$('chartLabels'),frame=$('chartFrame')
 let base,here,parent,rows,selected,bounds,x,z,s,min,w,h,pending,points
 const pointers=new Map()
 const px=v=>w/2+(v-x)*s,pz=v=>h/2+(v-z)*s
 const schedule=()=>{if(!pending&&chart.open)pending=requestAnimationFrame(draw)}
 function scaleTo(next,a=w/2,b=h/2){
  const zoom=clamp(next,min,16)
  x+=(a-w/2)*(1/s-1/zoom);z+=(b-h/2)*(1/s-1/zoom)
  s=zoom;schedule()
 }
 function fit(){
  x=(bounds.left+bounds.right)/2;z=(bounds.top+bounds.bottom)/2
  s=clamp(Math.min((w-88)/Math.max(90,bounds.right-bounds.left),(h-80)/Math.max(90,bounds.bottom-bounds.top)),min,6)
  schedule()
 }
 function resize(){
  if(!chart.open)return
  w=canvas.clientWidth;h=canvas.clientHeight
  if(!w||!h)return
  const dpr=Math.min(devicePixelRatio,2)
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
  c.setTransform(dpr,0,0,dpr,0,0)
  min=Math.min((w-50)/(base.rim.right-base.rim.left),(h-52)/(base.rim.bottom-base.rim.top))
  fit()
 }
 new ResizeObserver(resize).observe(canvas)
 function select(row,follow=false){
  selected=row
  const d=Math.round(Math.hypot(row.x-here.x,row.z-here.z))
  $('chartName').textContent=row.name
  const dist=d<1000?d+' 米':(d/1000).toFixed(1)+' 公里'
  $('chartInfo').textContent=(rows.indexOf(row)+1)+' / '+rows.length+' · '+(row.type==='地图定位'?'位置待核':row.id===5?'全景视角':'直线 '+dist)
  if(follow){x=row.x;z=row.z}
  schedule()
 }
 function cycle(step){
  const index=rows.indexOf(selected)
  select(rows[(index+step+rows.length)%rows.length],true)
 }
 $('chartPrev').onclick=()=>cycle(-1)
 $('chartNext').onclick=()=>cycle(1)
 $('chartPlus').onclick=()=>scaleTo(s*1.8)
 $('chartMinus').onclick=()=>scaleTo(s/1.8)
 $('chartFit').onclick=fit
 $('chartHere').onclick=()=>{x=here.x;z=here.z;s=Math.max(1.4,s);schedule()}
 $('chartGo').onclick=()=>{
  chart.close();parent.close();choose(selected)
 }
 function dot(a,b,r,color){
  c.beginPath();c.arc(a,b,r,0,2*Math.PI);c.fillStyle=color;c.fill()
 }
 function draw(){
  pending=0
  if(!chart.open)return
  x=clamp(x,base.rim.left,base.rim.right);z=clamp(z,base.rim.top,base.rim.bottom)
  c.fillStyle='#f1eddf';c.fillRect(0,0,w,h)
  base.draw(c,x,z,s,w,h)
  $('chartPlus').disabled=s>=16
  $('chartMinus').disabled=s<=min
  const a=px(here.x),b=pz(here.z)
  c.save();c.translate(a,b);c.rotate(-here.bearing*Math.PI/180)
  const fan=c.createRadialGradient(0,0,6,0,0,58)
  fan.addColorStop(0,'#3184d893');fan.addColorStop(1,'#3184d800')
  c.fillStyle=fan;c.beginPath();c.moveTo(0,0);c.arc(0,0,58,-2.2,-.94);c.fill()
  c.restore()
  // Include the vertical centring transform as well as landscape rotation.
  const rect=frame.getBoundingClientRect(),tools=$('chartTools').getBoundingClientRect()
  const boxes=[[tools.left-rect.left-5,tools.top-rect.top-5,w,tools.bottom-rect.top+5],
    [0,h-33,w,h],[0,0,48,57],[w-100,0,w,39],[a-8,b-8,a+8,b+8]]
  const free=([l,t,r,d])=>l>3&&r<w-3&&t>3&&d<h-3&&!boxes.some(([L,T,R,D])=>l<R+3&&r>L-3&&t<D+3&&d>T-3)
  points=rows.filter(row=>px(row.x)>=0&&px(row.x)<w&&pz(row.z)>=0&&pz(row.z)<h)
  const ordered=points.slice().sort((r,t)=>(r===selected?-1:t===selected?1:r.priority-t.priority))
  // The selectable label is separate from its true anchor. Closely spaced
  // springs can share coordinates, so retain the next/previous controls.
  const fragment=document.createDocumentFragment(),labelled=new Set()
  c.font='600 14px -apple-system,BlinkMacSystemFont,"PingFang SC",sans-serif'
  // Limit labels by the area occupied by the city. On a tall phone the
  // full plan takes up much less space than the available canvas.
  const budget=clamp(Math.ceil(Math.min(w,2200*s)*Math.min(h,2140*s)/15800),6,19)
  for(const row of ordered){
   const u=px(row.x),v=pz(row.z)
   if(row!==selected){
    dot(u,v,rows.length>80?clamp(s*6,1.4,3.3):3.5,rows.length>80&&s<.4?'#28675d80':'#28675dc4')
    if(fragment.childElementCount>=budget||labelled.has(row.id))continue
   }
   const title=(row.number?row.number+' · ':'')+row.name
   const width=Math.min(Math.ceil(c.measureText(title).width)+22,w-76,185)
   const level=row===selected?44:38
   const shifts=[[0,-level-6],[0,6],[width/2+8,-level/2],[-width/2-8,-level/2]]
   if(row===selected)shifts.push([0,-level-37],[0,37])
   for(const [du,dv] of shifts){
    const l=clamp(u+du-width/2,5,w-width-5),t=v+dv,r=l+width,d=t+level
    if(!free([l,t,r,d]))continue
    boxes.push([l,t,r,d])
    c.strokeStyle=row===selected?'#ac4022':'#347166'
    c.lineWidth=1.3;c.beginPath();c.moveTo(u,v);c.lineTo(clamp(u,l+8,r-8),clamp(v,t+6,d-6));c.stroke()
    const label=document.createElement('button')
    label.type='button';label.textContent=label.title=title
    label.style.cssText='width:'+width+'px;left:'+l+'px;top:'+t+'px;height:'+level+'px'
    label.setAttribute('aria-pressed',String(row===selected))
    label.onclick=e=>{if(!e.detail||!moved)select(row)}
    fragment.append(label)
    labelled.add(row.id)
    break
   }
  }
  const focused=labels.contains(document.activeElement)
  labels.replaceChildren(fragment)
  if(focused)labels.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  const u=px(selected.x),v=pz(selected.z)
  dot(u,v,7,'white');dot(u,v,5,'#b54925')
  dot(a,b,8,'white');dot(a,b,5.8,'#2569ad')
  c.fillStyle='#204c45';c.textAlign='center';c.fillText('北',26,22)
  c.beginPath();c.moveTo(26,26);c.lineTo(33,44);c.lineTo(26,39);c.lineTo(19,44);c.fill()
  const unit=[1,2,5,10,20,50,100,200,500,1000,2000].filter(n=>n*s<=Math.min(w*.24,96)).pop()||1
  c.fillStyle='#ffffffdf';c.fillRect(10,h-29,Math.max(unit*s+12,59),24)
  c.fillStyle='#214540';c.textAlign='left';c.font='12px sans-serif'
  c.fillText(unit+' 米',16,h-14);c.fillRect(16,h-11,unit*s,2)
 }
 let start,moved,target
 const offset=e=>{
  const rect=canvas.getBoundingClientRect()
  return [e.clientX-rect.left,e.clientY-rect.top]
 }
 const pair=()=>{
  const [a,b=a]=pointers.values()
  return [(a[0]+b[0])/2,(a[1]+b[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])]
 }
 frame.onpointerdown=e=>{
  if(e.button!==0||e.target.closest('#chartTools,a'))return
  if(!pointers.size)target=e.target
  // Delay capture on label buttons until a drag starts. A simple tap
  // should activate the button, a drag or pinch should move the map.
  if(e.target===canvas)canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,offset(e))
  start=pair();moved=pointers.size>1
 }
 frame.onpointermove=e=>{
  if(!pointers.has(e.pointerId))return
  const [a,b,d]=pair()
  pointers.set(e.pointerId,offset(e))
  const [A,B,D]=pair()
  moved ||= Math.hypot(A-start[0],B-start[1])>4
  if(!moved)return
  for(const id of pointers.keys())if(!canvas.hasPointerCapture(id))canvas.setPointerCapture(id)
  x-=(A-a)/s;z-=(B-b)/s
  if(d>2&&D>2)scaleTo(s*D/d,A,B)
  schedule()
 }
 frame.onpointerup=e=>{
  if(!pointers.delete(e.pointerId)||moved||target!==canvas||!points)return
  const [a,b]=offset(e)
  const dist=r=>Math.hypot(px(r.x)-a,pz(r.z)-b)
  const hits=points.filter(r=>dist(r)<18).sort((r,t)=>dist(r)-dist(t))
  if(hits.length)select(hits[(hits.indexOf(selected)+1)%hits.length])
 }
 frame.onpointercancel=canvas.onlostpointercapture=e=>{pointers.delete(e.pointerId)}
 frame.addEventListener('wheel',e=>{
  e.preventDefault()
  scaleTo(s*Math.exp(-clamp(e.deltaY*(e.deltaMode?16:1),-200,200)*.0035),...offset(e))
 },{passive:false})
 canvas.onkeydown=e=>{
  if(e.key==='Enter')$('chartGo').click()
  else if(e.key==='+'||e.key==='=')scaleTo(s*1.8)
  else if(e.key==='-')scaleTo(s/1.8)
  else if(e.key==='Home')fit()
  else if(e.key==='ArrowLeft')x-=64/s
  else if(e.key==='ArrowRight')x+=64/s
  else if(e.key==='ArrowUp')z-=64/s
  else if(e.key==='ArrowDown')z+=64/s
  else return
  e.preventDefault();schedule()
 }
 chart.addEventListener('close',()=>{pointers.clear()})
 return (source,list,title)=>{
  if(!list.length)return
  base??=basePaths(city)
  parent=source;here=position()
  rows=list.map(row=>{
   const [,vx,vz]=views[row.id],rank=first.indexOf(row.id)
   return {...row,x:row.x??vx,z:row.z??vz,priority:row.number??(rank>=0?rank+(row.name===views[row.id][0]?0:.5):row.model?60:100)}
  })
  bounds=source===$('routes')?base.rim:extent(rows)
  $('chartTitle').textContent=title
  for(const id of ['chartPrev','chartNext'])$(id).disabled=rows.length===1
  chart.showModal();resize()
  select(rows.find(r=>r.id===here.id)??rows[0])
 }
}
