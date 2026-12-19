import * as T from 'three'
import {parkViews} from './park-routes.js'
import {paint} from './geometry.js'
const $=id=>document.getElementById(id)
export const views=[
 // Name, center x, z, level, distance, downward pitch, orbit angle, area, photo
 ['超然楼',615,-505,16,177,13,68,'大明湖景区 · 东岸','chaoran'],
 ['大明湖',45,-542,7,585,25,147,'济南古城 · 北部','daming'],
 ['历下亭',131.2,-466,4.2,16.5,9,13,'大明湖景区 · 历下亭岛','lixia'],
 ['百花洲',-25,-95,4,215,35,209,'明府城 · 曲水亭街','baihua'],
 ['解放阁',798,805,12,115,18,-51,'护城河 · 东南角','jiefang'],
 ['古城全景',-18,315,0,4080,85,0,'山东 · 济南',''],
 ['大成殿',-158,-60,6.6,54,10,15.6,'明府城 · 济南府学文庙',''],
 ['王府池子',-102.3,299,4.45,26,8.5,70,'明府城 · 濯缨泉','wangfu'],
 ['趵突泉',-837.6,1046.4,1.97,15.74,13,76,'趵突泉公园 · 三股泉眼','baotu'],
 ['五龙潭',-846,426.51,2.5,23,8,73,'五龙潭公园 · 五龙迎客','wulong'],
 ['黑虎泉',751.4,875.2,3.6,23,10,194,'南护城河 · 黑虎啸月','heihu'],
 ['白石泉',808,844.9,1.2,15,27,16,'南护城河 · 解放阁南','baishi'],
 ['起凤桥',-96.4,231.8,1.75,8.6,13,175,'明府城 · 起凤桥街',''],
 ['宽厚里',731.2,757.2,4,21,12,57,'宽厚所街 · 东入口','kuanhou'],
 ['恒隆广场',-90,744,18,305,20,-8,'泉城路商圈 · 恒隆广场','parc66'],
 ['世茂国际广场',505,567,30,335,17,-151,'泉城路商圈 · 东段',''],
 ['贵和购物中心',82,773,24,166,15,26,'泉城路商圈 · 天地坛街','guihe'],
 ['泉城广场',-306.8,983.1,17,76,9,-83,'泉城广场 · 泉标','plaza'],
 ['芙蓉街',-131.75,594,3.65,15,7,4,'明府城 · 芙蓉街南口','furong'],
 ['荷花喷泉',18.9,942.9,5,95,22,-76,'泉城广场 · 东广场','lotus'],
 ['文化长廊',70,944,4,127,17,-84,'泉城广场 · 东广场',''],
 ['泉城路',-54,596,14,248,18,-101,'泉城路商圈 · 中段','quanlu'],
 ['五龙潭水面',-912,540,2,140,39,32,'五龙潭公园 · 潭西精舍','wulonglake'],
 ['宽厚所街',564,750,5,156,33,69,'宽厚里 · 金家大院与浙闽会馆',''],
 ['曲水亭街',-30.34,50,2.78,22.35,5.5,-7.75,'明府城 · 曲水亭街','qushui'],
 ['珍珠泉',9,325,2.15,18.6,17,176,'珍珠泉群 · 珍珠泉大院','zhenzhu'],
 ['宽厚里内街',618.5,743.03,2.67,16.72,5.5,89,'宽厚所街 · 店铺与灯市',''],
 ['陈冕状元府',-471.7,319.6,1.97,8.15,12,4,'鞭指巷 · 主院',''],
 ['尊经阁',-182.23,-132.91,8.64,31,15,14,'府学文庙 · 北院',''],
 ['白石桥',841.472,846.376,2.443,25.432,13,153.7,'护城河 · 白石泉东侧',''],
 ['北极阁',295.708,-811.182,5.1,46,18,12,'大明湖 · 北岸',''],
 ['张家大院',-82,265.6,2.14,13.4,12,0,'王府池子街 · 中院',''],
 ['湖畔雨荷',165.37,-804.25,5.29,21.8,6,19,'大明湖 · 北岸钢琴广场',''],
 ['爱荷泉',-942.7,1071.29,3.2,11,9,-96,'万竹园 · 爱荷亭与泉亭池',''],
 ['观澜亭',-843.42,1048.66,3.85,12.8,9,83,'趵突泉 · 西岸',''],
 ['金菊巷',-111.87,427.95,1.95,10.19,11,-83.9,'芙蓉街片区 · 巷内',''],
 ...parkViews
]
const clamp=T.MathUtils.clamp
export function navigation({city,camera,boundary,places},go){
 const rim=city.navigationRing,{inside}=boundary
 const ctx=$('mini').getContext('2d')
 const basemap=paint(384,256)
 const mapScale=.108
 const cx=192,cz=110
 basemap.fillStyle='#1d2d2e';basemap.fillRect(0,0,384,256)
 basemap.translate(cx,cz);basemap.scale(mapScale,mapScale)
 function line(a){
  basemap.moveTo(a[0],a[1])
  for(let i=2;i<a.length;i+=2)basemap.lineTo(a[i],a[i+1])
 }
 function area(a,c){
  basemap.fillStyle=c;basemap.beginPath()
  for(const r of a){line(r);basemap.closePath()}
  basemap.fill('evenodd')
 }
 for(const p of city.parks)area(p,'#43564b')
 for(const [p] of city.buildings)area(p,'#394649')
 for(const p of city.water)area(p,'#60979c')
 for(const [t,w,,r] of city.roads){
  basemap.strokeStyle=t>=2?'#818377':'#ffffff27'
  basemap.lineWidth=Math.max(4,w)
  basemap.beginPath();line(r);basemap.stroke()
 }
 basemap.strokeStyle='#f5db9b';basemap.lineWidth=6
 basemap.beginPath();line(rim);basemap.closePath();basemap.stroke()
 $('mini').onclick=e=>go(-1,[(e.offsetX*384/e.target.clientWidth-cx)/mapScale,(e.offsetY*256/e.target.clientHeight-cz)/mapScale,0,435,46,0])
 const markers=[]
 function add(text,x,z,y,idx,spring=false){
  const b=document.createElement('button')
  b.className='pin'+(spring?' spring':'');b.textContent=text.split(';')[0]
  b.hidden=true
  b.onclick=()=>go(idx,[x,z,0,95,62,0],false,text.split(';')[0])
  $('pins').append(b)
  markers.push({pos:new T.Vector3(x,y,z),b,idx,spring})
 }
 add('超然楼',635,-534,51.7,0);add('历下亭',131,-466,9,2)
 add('大明湖',-195,-587,1,1);add('百花洲',-25,-100,1,3);add('解放阁',798,805,30,4)
 add('大成殿',-159.56,-64.79,13.86,6);add('王府池子',-104.6,299.62,11.54,7)
 for(const i of [8,9,10,13,17,18,14,15,16,11,12,19,20,21,24,25]){
  const [name,x,z,y]=views[i]
  add(name,x,z,Math.max(3,y*1.9),i)
 }
 for(const [name,x,z] of city.springs){
  if(!inside(x,z))continue
  const plain=name.split(';')[0]
  const row=places.find(r=>r.name===plain)
  if(plain==='天镜泉')add(x< -800?'天镜泉（五龙潭）':'天镜泉（孙府）',x,z,1,x< -800?-1:row.id,true)
  else if(plain==='孟家井')add(z>100?'孟家井（位置待核）':'孟家井（孟家胡同）',x,z,1,z>100?-1:row.id,true)
  else if(row?.origin.startsWith('model/yard'))add(name,views[row.id][1],views[row.id][2],1,row.id,true)
  else add(name,x,z,1,row?.id??-1,true)
 }
 const focus=document.createElement('div')
 focus.className='focusPoint';focus.hidden=true;$('pins').append(focus)
 const v=new T.Vector3()
 return (p,current)=>{
  const [x,z,y,r,a,b]=p
  const theta=b*Math.PI/180
  const overview=current===5&&r>2060
  $('coverage').toggleAttribute('hidden',!overview)
  document.body.classList.toggle('overview',overview)
  if(overview){
   const path=['M-4,-4H'+(innerWidth+4)+'V'+(innerHeight+4)+'H-4Z']
   for(let i=0;i<rim.length;i+=2){
    v.set(rim[i],.5,rim[i+1]).project(camera)
    path.push((i?'L':'M')+((v.x+1)*innerWidth*.5).toFixed(1)+','+((1-v.y)*innerHeight*.5).toFixed(1))
   }
   $('perimeter').setAttribute('d',path.join('')+'Z')
  }
  const bottom=overview?innerHeight-(innerWidth<760?115:143):innerHeight-(innerHeight<540?114:innerWidth<760?185:220)
  const drawn=[]
  const selected=views[current]?.[9]
  focus.hidden=true
  if(selected&&$('labels').checked){
   v.set(selected[0],.5,selected[1]).project(camera)
   if(v.z>0&&v.z<1){
    const a=(v.x+1)*innerWidth*.5,c=(1-v.y)*innerHeight*.5
    focus.style.left=a+'px';focus.style.top=c+'px';focus.hidden=false
    drawn.push([a,c-35])
   }
  }
  const shown=new Set()
  for(const {pos,b:button,idx,spring} of markers){
   if((spring?!$('springs').checked||shown.has(button.textContent):(!$('labels').checked||idx===current))||r<64&&!spring){
    button.hidden=true;continue
   }
   v.copy(pos).project(camera)
   const px=(v.x+1)*innerWidth*.5,py=(1-v.y)*innerHeight*.5-24
   const hide=v.z<0||v.z>1||py<(overview?48:innerWidth<760?88:111)||py>(px>innerWidth*.62?innerHeight-116:bottom)||px<48||px>innerWidth-87||
       drawn.some(([sx,sy])=>Math.abs(px-sx)<110&&Math.abs(py-sy)<64)
   button.hidden=hide
   if(!hide){shown.add(button.textContent);button.style.left=px+'px';button.style.top=py+'px';drawn.push([px,py])}
  }
  $('needle').setAttribute('transform','rotate('+b+' 30 30)')
  const north=$('north').querySelector('b')
  north.style.top='50%';north.style.left='50%'
  north.style.transform='translate(-50%,-50%) rotate('+b+'deg) translateY(-'+($('north').offsetWidth/2+8)+'px) rotate('+(-b)+'deg)'
  const size=r*2*Math.tan(camera.fov*Math.PI/360)/innerHeight
  const nice=[1,2,5,10,20,50,100,200,500].filter(n=>n/size<=72).pop()||1
  $('scale').textContent=nice+' m'
  $('scale').style.width=(nice/size)+'px'
  $('coords').textContent='视高 '+Math.round(camera.position.y)+' m'
  ctx.drawImage(basemap.canvas,0,0)
  ctx.save();ctx.translate(cx+x*mapScale,cz+z*mapScale);ctx.rotate(-theta)
  const fan=ctx.createLinearGradient(0,0,0,-95)
  fan.addColorStop(0,'#ffd897b3');fan.addColorStop(1,'#ffd89700')
  ctx.fillStyle=fan;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(65,-94);ctx.lineTo(-65,-94);ctx.fill()
  ctx.beginPath();ctx.arc(0,0,8,0,7);ctx.fillStyle='#efa35f';ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='white';ctx.stroke()
  ctx.restore()
 }
}
// All containment checks use the same outline as the minimap and GeoJSON.
export function makeBoundary(rim){
 if(!rim||rim.length<6||rim.length%2)throw new Error('古城范围数据缺失')
 function nearest(x,z){
  let hit=false,best=Infinity,out
  for(let j=rim.length-2,i=0;i<rim.length;j=i,i+=2){
   const X=rim[j],Z=rim[j+1],dx=rim[i]-X,dz=rim[i+1]-Z
   if((Z>z)!==(rim[i+1]>z)&&x<X+dx*(z-Z)/dz)hit=!hit
   const f=clamp(((x-X)*dx+(z-Z)*dz)/(dx*dx+dz*dz),0,1)
   const a=X+dx*f,b=Z+dz*f,d=(x-a)**2+(z-b)**2
   if(d<best){best=d;out=[a,b]}
  }
  return hit||best<1e-10?null:out
 }
 const inside=(x,z)=>!nearest(x,z)
 function restrict(p,street=false){
  const q=nearest(p[0],p[1])
  if(q){p[0]=q[0];p[1]=q[1]}
  p[3]=clamp(p[3],street?1.6:5,Math.max(4400,3690*innerHeight/innerWidth));// Keep low street cameras at least eye height above the ground when
  // zooming out or switching to a nearly horizontal shot.
  const lower=street?Math.max(-35,Math.asin(clamp((.68-p[2])/p[3],-1,1))*180/Math.PI):5.5
  p[4]=clamp(p[4],lower,89.98)
  return p
 }
 return {inside,restrict}
}
