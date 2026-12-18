// Quancheng Road. Coordinates follow the OSM outlines in the project's local
// azimuthal projection. See audit/malls.md for measured vs inferred detail.
import {ShapeUtils,Vector2} from 'three'

const WHITE=0xffffff, INK=0x343535, SILVER=0xd9d8d0, LED=12
const GLASS=1, STORE=2, STONE=3, HOTEL=4, OFFICE=5, PV=6, DISPLAY=7
const {sin,cos,PI,abs,hypot}=Math

// Each material has a daylight colour map and matching night emission mask.
// The adverts are original, abstract layouts. No photos are reproduced.
export function paintMall(cell,ctx,night){
  ctx.save()
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  const color=(sun,lit='#000')=>night?lit:sun
  const grad=(x,y,X,Y,colors)=>{
    const g=ctx.createLinearGradient(x,y,X,Y)
    colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c))
    return g
  }
  const label=(s,x,y,size,w,c,weight=600)=>{
    ctx.font=weight+' '+size+'px "Helvetica Neue","PingFang SC","Microsoft YaHei",sans-serif'
    ctx.fillStyle=c
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    ctx.fillText(s,x,y,w)
  }
  const sign=([upper,lower],ground,c)=>{
    rect(0,0,512,512,color(ground,'#100e0c'))
    for(let x=4;x<512;x+=6)rect(x,0,1.5,512,'rgba(0,0,0,.19)')
    ctx.save()
    ctx.scale(1,3.25)
    label(upper,256,58,68,435,c,600)
    label(lower,256,113,32,410,c,500)
    ctx.restore()
  }
  const lamp='#ffcb89'
  rect(0,0,512,512,color('#87898a'))
  if([GLASS,HOTEL,OFFICE].includes(cell)){
    const cols=cell===HOTEL?6:8,rows=cell===GLASS?10:4
    const w=512/cols,h=512/rows
    const base=cell===HOTEL?['#69c1cf','#39738d','#184355']:
      cell===OFFICE?['#8eabbc','#485662','#2b3039']:['#6197be','#35719c','#234561','#182e37']
    rect(0,0,512,512,night?'#090b12':grad(0,0,45,512,base))
    let seed=9001+cell
    const rand=()=>((seed=seed*16807%2147483647)/2147483647)
    for(let j=0;j<rows;j++) for(let i=0;i<cols;i++){
      const x=w*i,y=h*j,hot=rand()>.55
      const lit=hot?['#eac698','#ffc882','#efaa62','#b9d9e4'][Math.floor(rand()*4)]:'#382a23'
      if(night){
        rect(x+3,y+2,w-6,h*.77,lit)
        rect(x+7,y+7,w-14,h*.65,hot?'#684732':'#13161a')
        rect(x+w*.29,y+6,w*.43,2.7,hot?'#ffefbf':'#3d372a')
      }else{
        rect(x,y,w,h,'rgba(255,255,243,'+rand()*.135+')')
        rect(x+2,y+4,w-5,h-9,'rgba(15,31,41,'+rand()*.19+')')
        if(j>=rows-2)rect(x+1,y+h*.50,w*.70,h*.5,'rgba(32,49,59,.18)')
        if(hot&&cell!==GLASS)rect(x+3,y+3,w*.8,h*rand()*.82,'rgba(210,200,181,.17)')
      }
      if(!night&&cell===GLASS){
        // Stylised reflected skyline, under the joints in the glass.
        const top=h*[4.6,4.8,4.8,5.6,5.3,3.9,3.9,5.4][i]
        if(y+h>top){
          rect(x,Math.max(top,y),w,y+h-Math.max(top,y),'#0f202d99')
          if(j>5)rect(x+3,y+h*.4,w*.8,3,'#add4e539')
        }
      }
      rect(x,y,w,cell===GLASS?2.4:4,color('#182a37'))
      rect(x,y,3.8,h,color('#202e34'))
      rect(x+4,y,1.8,h,color('#a4b4b8'))
      if(cell!==GLASS){
        rect(x,y+h*.82,w,h*.18,color('#293b46','#050508'))
        rect(x,y+h*.80,w,2,color('#92a9af'))
      }
      if(cell===OFFICE&&i%2===0){
        rect(x-2,y,w*.42,h,color('#d5bf9c','#503220'))
        rect(x+2,y,w*.26,h,color('#e7d3b3','#a87643'))
        rect(x+w*.38,y,w*.09,h,color('#302e27'))
      }
    }
    if(!night)rect(0,0,512,512,grad(0,203,430,402,['#fff0','#ccf3','#fff0','#fff2','#fff0']))
  }else if(cell===STORE){
    rect(0,0,512,512,grad(0,0,0,512,night?['#2f1813','#df9e60','#965231','#201813']:['#172936','#67797f','#384242','#786854']))
    for(let i=0;i<8;i++){
      const x=64*i
      rect(x+4,125,56,23,color('#749198','#b67745'))
      rect(x+11,151,44,4,color('#f5df94','#ffedba'))
      for(let j=0;j<3;j++){
        const k=x+6+j*18,h=38+26*sin(x+j*19)
        rect(k,353-h,11,h,color(j%2?'#aea69a':'#68483f','#513526'))
        rect(k+2,343-h,7,9,color('#7a664d','#5c3823'))
      }
      rect(x+7,355,54,34,color('#af967e','#f2ba75'))
      rect(x+5,0,4,512,color('#1d2326'))
      rect(x+10,0,2,512,color('#abb1af'))
      rect(x+5,226,59,2,color('#a6a19a','#9a7754'))
    }
    rect(0,0,512,76,color('#202528','#19120e'))
    rect(0,70,512,4,color('#d0bd93','#fff2b9'))
    rect(0,447,512,16,color('#463e32'))
    for(let i=0;i<2;i++){
      const x=256*i
      rect(x+32,251,160,8,color('#343b3c'))
      rect(x+98,258,6,188,color('#171e23'))
      rect(x+48,257,3,189,color('#acb1a7'))
      rect(x+93,316,3,65,color('#decfaf',lamp))
      rect(x+107,316,3,65,color('#d8bb7e',lamp))
    }
  }else if(cell===STONE){
    rect(0,0,512,512,color('#e0dacf','#2d221b'))
    for(let i=0;i<512;i+=8){
      rect(i,0,2,512,color('#928a7e','#16110b'))
      rect(i+2,0,2,512,color('#f8f6f1','#43311e'))
    }
    for(let i=0;i<512;i+=128){
      rect(i,0,4,512,color('#847f79'))
      rect(0,i,512,3,color('#877f76'))
    }
  }else if(cell===PV){
    rect(0,0,512,512,color('#a2a9ae'))
    for(let i=0;i<8;i++)for(let j=0;j<8;j++){
      rect(i*64+2,j*64+1,61,62,color('#354759'))
      for(let k=0;k<4;k++)rect(i*64+6+k*15,j*64+1,1,62,color('#a1abb4'))
    }
  }else if(cell===DISPLAY||cell===14){
    rect(0,0,512,512,color('#3c4041','#13100e'))
    const palette=cell===DISPLAY?['#24564e','#844c36','#466574','#a56858','#cba36f','#614450']:
      ['#176b91','#ac2348','#7e4bab','#244789','#c76745','#52a99b']
    for(let i=0;i<4;i++)for(let j=0;j<2;j++){
      const x=i*128,y=j*256
      ctx.save();ctx.translate(x,y)
      ctx.beginPath();ctx.rect(4,6,120,242);ctx.clip()
      const c=palette[(i+3*j)%6]
      rect(0,0,128,256,grad(0,0,75,223,[c,'#ece0ce',c]))
      ctx.fillStyle=c;ctx.beginPath()
      ctx.arc(75,138,52,0,2*PI);ctx.fill()
      ctx.strokeStyle='#fff4cd';ctx.lineWidth=2
      for(let k=0;k<5;k++){
        ctx.beginPath();ctx.ellipse(78,120,18+k*5,79+k*6,(i-j)*.4,0,2*PI);ctx.stroke()
      }
      rect(0,208,128,40,'#151c22bb')
      label('J I N A N',64,228,13,104,'#fff5ee')
      ctx.restore()
    }
    if(night)rect(0,0,512,512,'#15142c42')
  }else if(cell===8)sign(['恒 隆 广 场','P A R C   6 6'],'#c2bdb7',color('#373739','#fffbe0'))
  else if(cell===9)sign(['贵和购物中心','G U I H E   P L A Z A'],'#4c4c48',color('#faf6e8','#fff7e2'))
  else if(cell===10)sign(['INTERCONTINENTAL','济南鲁能贵和洲际酒店'],'#46433f',color('#faf7e8','#ffe4b1'))
  else if(cell===11)sign(['世茂国际广场','SHIMAO PLAZA'],'#5b4030',color('#f3f2df','#fff6e0'))
  else if(cell===LED)rect(0,0,512,512,color('#ffffff','#ffe4a1'))
  else if(cell===13){
    rect(0,0,512,512,color('#686c6d','#0a0909'))
    for(let i=0;i<512;i+=12)rect(0,i,512,5,color('#acaca7'))
    for(let i=0;i<512;i+=64)rect(i,0,4,512,color('#434747'))
  }else if(cell===15){
    rect(0,0,512,512,color('#574a42','#2b1914'))
    for(let i=0;i<512;i+=32)rect(i,0,3,512,color('#37302c','#110d0a'))
    ctx.strokeStyle=color('#cdb897','#e0a56b')
    ctx.lineWidth=3
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      ctx.beginPath();ctx.arc(62+i*128,63+j*128,44+18*sin(3*i+j),0,PI*2);ctx.stroke()
    }
  }
  ctx.restore()
}

const mix=([x,z],[u,v],t)=>[x+(u-x)*t,z+(v-z)*t]
const distance=([x,z],[u,v])=>hypot(x-u,z-v)
const ring=(points,fn)=>points.forEach((p,i)=>fn(p,points[(i+1)%points.length],i))
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const pos=([x,z],y)=>[x,y,z]
function smooth(points,r){
  const loop=[]
  ring(points,(p,next,i)=>{
    const prev=points[(i+points.length-1)%points.length]
    const A=mix(p,prev,Math.min(.46,r/distance(prev,p)))
    const B=mix(p,next,Math.min(.46,r/distance(next,p)))
    for(let j=0;j<=4;j++){
      const t=j/4
      loop.push(mix(mix(A,p,t),mix(p,B,t),t))
    }
  })
  return loop
}
function cap(g,p,y,c){
  const points=p.map(([x,z])=>new Vector2(x,z))
  for(const [i,j,k] of ShapeUtils.triangulateShape(points,[]))
    g.triangle(pos(p[i],y),pos(p[k],y),pos(p[j],y),c)
}
// The left-to-right order determines the outward normal and sign direction.
function wall(g,a,b,low,high,c,t=0,size=22,step=18){
  const n=Math.max(1,Math.round(distance(a,b)/size))
  const rows=Math.max(1,Math.round((high-low)/step))
  for(let i=0;i<n;i++)for(let j=0;j<rows;j++){
    const P=mix(a,b,i/n),Q=mix(a,b,(i+1)/n)
    const y=low+(high-low)*j/rows,Y=low+(high-low)*(j+1)/rows
    g.quad(pos(P,y),pos(Q,y),pos(Q,Y),pos(P,Y),c,t,0,0,Math.min(1,distance(P,Q)/size*1.24),1)
  }
}
function shell(g,P,low,high,tex,c=WHITE,w=20,h=18,roof=0xb6b5ac){
  if(ShapeUtils.area(P.map(([x,z])=>new Vector2(x,z)))>0)P=[...P].reverse()
  ring(P,(p,q)=>wall(g,p,q,low,high,c,tex,w,h))
  if(roof)cap(g,P,high,roof)
}
function along(g,a,b,fn){
  const [x,z]=mix(a,b,.5)
  g.local(x,z,Math.atan2(a[1]-b[1],b[0]-a[0]),()=>fn(distance(a,b)))
}
function board(g,a,b,y,h,t,offset=.32){
  along(g,a,b,w=>{
    g.box(0,y,offset,w+.32,h+.28,.38,INK)
    g.panel(0,y,offset+.22,w,h,WHITE,t)
  })
}
function canopy(g,a,b,h,d){
  along(g,a,b,w=>{
    g.box(0,h,d/2,w,.49,d,INK)
    g.panel(0,h,d+.04,w,.12,WHITE,LED)
    const n=Math.ceil(w/4)
    for(let i=0;i<=n;i++){
      const x=w*(i/n-.5)
      g.box(x,h-.36,d/2,.13,.25,d,SILVER)
      if(i%2===1)g.box(x,h-.5,d*.82,.52,.06,.18,WHITE,LED)
    }
  })
}
function rooftop(g,x,z,y,w,d){
  g.box(x,y+.9,z,w,1.8,d,0xb5b4ae,13)
  g.box(x,y+1.93,z,w+.22,.26,d+.22,0xd8d7ce)
  for(let i=0;i<3;i++){
    const offset=x+(i-1)*w*.30
    const r=Math.min(w*.115,d*.42)
    g.pillar(offset,z,y+2,.28,r,0x74797a,r,12)
    for(let k=0;k<12;k++){
      const p=t=>[offset+r*cos(t*PI/6),y+2.28,z+r*sin(t*PI/6)]
      g.triangle([offset,y+2.28,z],p(k+1),p(k),k%3===0?0x656664:0x404644)
    }
  }
}
function garden(g,x,z,y,w,d){
  g.box(x,y+.21,z,w,.42,d,0xcabaaa)
  g.box(x,y+.63,z,w-.32,.54,d-.32,0x68814b)
  for(let j=0;j<Math.floor(w/2);j++)
    g.box(x-w/2+1.1+j*2,y+.92,z,.96,.71+.5*sin(j),d*.63,0x809053,0,.69,d*.41)
}

// PARC 66. The steel roof follows the curved upper storey, not the perimeter
// of either podium. Its sloping soffit leaves the main passage open below.
function henglong(g){
  const west=smooth([[-207.6,692.5],[-202,740.6],[-206.9,763.9],[-199,815.4],[-109,814.8],
      [-96.2,767.8],[-106.1,739.9],[-104.2,724.3],[-89.6,699],[-82,680.2],[-105.4,670],
      [-111.2,652],[-185.4,664.1],[-185,676.6],[-204,683.3]],8.5)
  const east=smooth([[-75,676.4],[-66.4,696.5],[-72.1,726.1],[-67.1,790],[-63,809.6],
      [-1.9,807],[20.5,805.8],[29,778],[23.4,632.2],[15.5,628.2],[-61.8,642.1]],9.5)
  for(const P of [west,east]){
    shell(g,P,0,8.75,STORE,WHITE,14,8,false)
    shell(g,P,8.75,9.25,LED,SILVER,12,6,false)
    shell(g,P,9.25,24.8,STONE,0xe2e3e4,20,17)
    shell(g,P,24.8,25.7,13,SILVER,18,8,false)
    shell(g,P,25.7,26.1,0,SILVER,18,8,0xb3b1a6)
  }
  const contour=smooth([[-214.2,697.9],[-209,684],[-184.7,675.1],[-149.5,666],
    [-105,668.8],[-82.2,677.8],[-80.5,689.8],[-90,699.3],
    [-65.3,736.7],[-46,750.2],[-10,755.6],[12.1,767.8],[27.6,790.5],
    [23.4,807.9],[7.8,812],[-46,807],[-93.3,788],[-97.9,769.1],
    [-85.6,760.8],[-83.8,751.5],[-107.1,720],[-123.4,714.2],
    [-159.4,724.7],[-192.9,721.9]],18)
  // Two gently sloping planes meet above the centre of the covered crossing.
  const ribbon=[]
  const crossing=(a,b)=>[-93,mix(a,b,(-93-a[0])/(b[0]-a[0]))[1]]
  const cuts=(a,b)=>(a[0]+93)*(b[0]+93)<0
  ring(contour,(a,b)=>{
    ribbon.push(a)
    if(cuts(a,b))ribbon.push(crossing(a,b))
  })
  const roof=p=>33.16698+.0963*abs(p[0]+93)
  const eave=(p,r)=>[p[0]+r*(p[0]+93)*.012,p[1]+r*(p[1]-737)*.012]
  const bottom=p=>Math.min(25.98,Math.max(1,(p[0]+211)*1.65),Math.max(1,(5-p[0])*2.7))
  let cycle=0
  ring(ribbon,(a,b)=>{
    const A=eave(a,.92),B=eave(b,.92)
    const n=Math.max(1,Math.ceil(distance(a,b)/12))
    for(let i=0;i<n;i++){
      const u=mix(a,b,i/n),v=mix(a,b,(i+1)/n)
      const l=bottom(u),r=bottom(v),rows=Math.round((roof(u)+roof(v)-l-r)/29)
      const m=u[1]>766?1:Math.max(1,rows)
      const du=distance(u,v)/13
      if(cycle+du>1.015)cycle=0
      for(let j=0;j<m;j++){
        const y=(p,h,k)=>h+(roof(p)-1.3-h)*k/m
        g.quad(pos(u,y(u,l,j)),pos(v,y(v,r,j)),pos(v,y(v,r,j+1)),pos(u,y(u,l,j+1)),
          WHITE,GLASS,cycle,0,cycle+du,1)
      }
      cycle+=du
    }
    g.quad(pos(a,roof(a)-1.3),pos(b,roof(b)-1.3),pos(B,roof(b)-1.0),pos(A,roof(a)-1.0),0xa1a3a4)
    g.quad(pos(A,roof(a)-1),pos(B,roof(b)-1),pos(B,roof(b)+.14),pos(A,roof(a)+.14),WHITE)
    g.quad(pos(A,roof(a)+.14),pos(B,roof(b)+.14),pos(b,roof(b)+.35),pos(a,roof(a)+.35),WHITE,LED)
  })
  const surface=ShapeUtils.triangulateShape(ribbon.map(([x,z])=>new Vector2(x,z)),[])
  for(const face of surface){
    const [a,b,c]=face.map(i=>ribbon[i])
    const pt=p=>pos(p,roof(p)+.35)
    // Keep the crease continuous through both wings. An unsplit ear
    // spanning the fold would intersect the photovoltaic racks.
    for(const sign of [-1,1]){
      const patch=[]
      ring([a,c,b],(u,v)=>{
        if((u[0]+93)*sign>=0)patch.push(u)
        if(cuts(u,v))patch.push(crossing(u,v))
      })
      for(let j=2;j<patch.length;j++){
        const [u,v,w]=[patch[0],patch[j-1],patch[j]]
        if(abs((v[0]-u[0])*(w[1]-u[1])-(w[0]-u[0])*(v[1]-u[1]))>1e-6)
          g.triangle(pt(u),pt(v),pt(w),0xd9d8ce)
      }
    }
    g.triangle(pos(a,24.72),pos(b,24.72),pos(c,24.72),0x615e54)
  }
  // Keep each rack within the roof edge, even at the rounded tips.
  const inside=(x,z)=>{
    let hits=0
    ring(ribbon,([a,b],[c,d])=>{
      if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hits++
    })
    return hits%2===1
  }
  const modules=(x,z,w)=>{
    for(let i=0;i<w;i++){
      const X=x+i*3.3,Y=Math.min(44.90,roof([X,z])+.88+Math.max(0,Math.sign(X+93)*.258))
      if(![X,X+2.65].every(u=>inside(u,z+6)&&inside(u,z-6)))continue
      g.quad([X,Y-.21,z+6],[X+2.65,Y-.21,z+6],[X+2.65,Y+.10,z-6],[X,Y+.10,z-6],WHITE,PV)
    }
  }
  // Two fields of photovoltaic panels on the ribbon roof.
  modules(-198,698,16);modules(-179,684,17);modules(-143,694,13)
  modules(-75,772,14);modules(-51,786,17);modules(-30,797,11)
  // Upper floor glass returns to the north-east terrace and the west wing.
  const rim=smooth([[-63,681],[-56,647],[19,634],[24,746],
    [-16,748],[-54,735],[-62,707]],12)
  shell(g,rim,26.1,37.55,GLASS,0xe8f4fb,15,15,0xe0ded3)
  shell(g,rim,37.55,38,0,WHITE,18,12,0xdbd7cf)
  const inner=smooth([[-194,722],[-123,716],[-125,744],[-142,768],[-181,775],[-194,763]],12)
  shell(g,inner,26.1,32.5,GLASS,0xd9ecf0,12,12,0xbeb9aa)
  for(const [x,z,y] of [[-43,664,38],[-17,661,38],[-47,684,38],[9,714,38],
    [-165,741,32.5],[-145,736,32.5],[-143,754,32.5],[-185,737,32.5]])rooftop(g,x,z,y,12,5)
  g.box(-15,38.7,693,23,1.4,40,0x9eaaac)
  for(let z=676;z<714;z+=4)g.box(-15,39.49,z,23.3,.18,.29,SILVER)
  for(let x=-25;x<-3;x+=4)g.box(x,39.55,693,.24,.17,40,SILVER)
  // Roof garden and the commercial pavilions above the western terrace.
  for(const [x,z,w,d] of [[-174,788,27,12],[-143,784,18,9],[-121,753,10,12],[-113,775,11,13]]){
    const p=smooth(rect(x,z,w,d),3.4)
    shell(g,p,26.1,30.4,GLASS,0xe9f7fb,12,7,0xbab7ac)
    g.box(x,30.52,z,w-.9,.24,d-.7,0xefeee7)
  }
  for(const [x,z,w,d] of [[-154,810,72,2.4],[-143,799,25,3.4],[-121,789,13,3],[-184,804,14,2],
    [-168,769,18,2.1],[-42,742,16,2],[-40,738,23,2]])garden(g,x,z,26.1,w,d)
  for(const [x,z,w,d] of [[-83.3,789,37,13],[-89,731,38,9],[-78,679,25,11]]){
    g.box(x,13.5,z,w,7.6,d,0xa9b6bc,GLASS)
    for(const h of [9.7,17.33]){
      g.box(x,h,z,w+.05,.37,d+.42,0xb5b0a6)
      g.panel(x,h,z+d/2+.225,w,.14,WHITE,LED)
    }
  }
  along(g,[-114,710],[-63,745],w=>{
    g.box(0,16.88,0,w,16.12,15,0x93bac9,GLASS)
    for(const sign of [1,-1]){
      for(let y=9;y<=24;y+=5)g.box(0,y,sign*7.54,w,.21,.45,SILVER)
    }
  })
  for(const [a,b] of [[[-197,816.4],[-114.3,815.7]],[[14.4,626.8],[-53,639.1]],
    [[-122,652.1],[-176,661.7]]]){
    along(g,a,b,w=>{
      const ad=w*.64,sign=w*.28
      g.box(0,17.15,0,w,15.6,.62,0x757776)
      g.panel(-w*.15,17.15,.33,ad,14.6,WHITE,DISPLAY)
      g.panel(w*.33,17.15,.34,sign,12.4,WHITE,8)
      for(let i=0;i<5;i++)g.box(-w*.47+ad*i/4,17.15,.48,.16,15.4,.27,0x6d6e6b)
      for(const y of [9.6,24.68])g.panel(0,y,.36,w,.16,WHITE,LED)
    })
    canopy(g,mix(a,b,.25),mix(a,b,.69),6.4,3.4)
  }
  // The south screen and projecting stone sign stand in front of the low
  // edge of the sloping east wing. Their lattice continues past the glazing.
  along(g,[-78.8,812.5],[4.1,813.9],w=>{
    g.box(0,15.33,-4.8,w,23.34,9.7,0x45515d)
    g.panel(-11.5,15.25,.117,w-23.5,22.64,WHITE,14)
    for(let i=0;i<=10;i++)
      g.box(-w/2+(w-23)*i/10,15.33,.17,.26,23.41,.34,0x66737b)
    for(let i=0;i<=5;i++)g.box(-11.5,3.7+i*4.66,.19,w-23,.29,.38,0x55626e)
    g.box(w/2-11.48,15.18,.22,22.94,22.84,.82,0xc1c4c3,STONE,21.51,.66)
    g.panel(w/2-11.46,19.34,.74,18.6,9.52,WHITE,8)
    g.box(0,3.96,.42,w,.46,1.41,SILVER)
    g.panel(0,2.02,.12,w,3.25,WHITE,STORE)
    g.panel(0,3.78,1.15,w,.13,WHITE,LED)
  })
  // Cover the varying outer profiles with a continuous street-level canopy.
  for(const [x,z] of [[-92,821],[-61,817],[-175,822],[4,816],[-148,643],[-38,625]]){
    g.box(x,.29,z,10,.58,2.6,SILVER)
    garden(g,x,z,.58,9.3,2.14)
  }
}

// Guihe's shopping podium and the InterContinental hotel above it share a
// single ground outline. The shaded signs face the moat at the southern end.
function guihe(g){
  const base=[[44.6,617.3],[55.7,803.8],[118.8,802.8],[99.9,613.6],[91.1,606.7]]
  shell(g,base,0,8.4,STORE,WHITE,13,9,false)
  shell(g,base,8.4,24.8,STONE,0xf2e9db,28,21,0xc9c6bc)
  const south=[[56.2,704],[61.4,801.1],[112.9,800],[104.6,702]]
  const north=[[47.6,618.3],[54.9,709],[104.5,708],[96.9,615.7],[90,611.5]]
  shell(g,north,24.8,54.8,HOTEL,0xe4f6ff,16,15,0xc1beb2)
  shell(g,south,24.8,49.4,HOTEL,WHITE,14,13,0xc4bcaa)
  const lobby=[[56.5,664],[59.6,755],[107.5,750],[99.5,662]]
  shell(g,lobby,24.79,45,STONE,0xd5cabe,20,18,0xb8b7ab)
  // Raised cream stone and dark metal volumes, with low, recessed display glass.
  const screen=(a,b,y,h,d,c,t)=>{
    along(g,a,b,w=>{
      g.box(0,y,d*.43,w,h,d,c,STONE)
      g.panel(0,y,d*.93+.02,w,.24,WHITE,LED)
      g.panel(0,y,d*.93+.03,w-.36,h-.36,WHITE,t)
      for(let i=1;i<w/1.4;i++)g.box(-w/2+i*1.4,y,d*.96,.094,h,.17,c)
      g.panel(0,y-h/2+.19,d*.98+.11,w,.11,WHITE,LED)
    })
  }
  screen([55.9,803.9],[118.6,802.9],17.5,15.2,1.6,0xfff6ef,STONE)
  screen([56.2,804.6],[74.7,804.23],13.8,11.3,1.64,0xf4e7dc,STONE)
  screen([87.4,805],[119,804.5],19.35,11.2,1.4,0x6a665d,9)
  screen([56.6,804.5],[80.5,804.1],31.1,11.7,1.83,0x504d48,10)
  screen([91.4,606.1],[45.4,616.6],18.9,13,1.7,0x696257,9)
  screen([118.7,802.9],[113.6,750],19.4,11.3,1.4,0x716f66,13)
  screen([114.3,755.7],[109.5,708],14.82,11.25,2.2,0xede3d8,STONE)
  screen([109.5,708],[104,651],19.2,11.2,1.53,0x6c665f,13)
  for(const side of [
    [[118.1,797],[101,621]], [[45,626],[55.6,792]]
  ]){
    along(g,...side,w=>{
      for(let x=-w/2+3;x<w/2-3;x+=8.35)g.box(x,4.1,.11,.76,8.2,1.52,0xc8bca8)
      g.box(0,8.4,.5,w,.42,1,0xd3c1a8)
      g.panel(0,8.45,1.03,w,.13,WHITE,LED)
    })
  }
  for(const [a,b] of [[[78.4,804],[95.8,803.7]],[[78.3,608.9],[61,612.8]],[[112,732],[110,710]]])canopy(g,a,b,6.3,4)
  for(const [p,q] of [[south[1],south[2]],[south[2],south[3]],[south[0],south[1]],
    [north[3],north[4]],[north[4],north[0]],[north[2],north[3]],[north[0],north[1]]]){
    const roof=p[1]>=799||q[1]>=799?49.4:54.8
    along(g,p,q,w=>{
      const n=Math.round(w/2)
      for(let i=0;i<=n;i++){
        const x=w*(i/n-.5)
        g.box(x,(roof+25)/2,.21,.13,roof-25,.43,0x394c53)
        if(i%3===1)g.panel(x,(roof+25)/2,.44,.058,roof-25,WHITE,LED)
      }
      g.box(0,roof+.14,.03,w,.28,.81,0x35434c)
      g.panel(0,roof-.17,.48,w,.16,WHITE,LED)
    })
  }
  // Double-height stair end walls and the offset glass curtain at the river.
  g.box(84,45.7,800,46.7,6.8,3.7,0xadd9ed,HOTEL)
  g.box(84,46.1,799,46.4,6.5,3.1,0x98c0cf,HOTEL)
  for(let j=0;j<3;j++)g.box(84,42.55+j*3.42,801.9,46.9,.2,.39,0x273f4b)
  for(let j=0;j<19;j++)g.box(61.1+j*2.54,45.9,801.91,.15,7.11,.36,0x203743)
  for(const [x,z,w,d] of [[110.9,778,5,27],[60.1,749,7,26],[101,677,6,33]]){
    g.box(x,37.2,z,w,24.8,d,0xa19d91,STONE)
    for(let i=0;i<d;i+=1.7)g.box(x+w/2,37.2,z-d*.5+i,.6,24.8,.38,0xd1ccc6)
  }
  // Roof garden and skylight, as seen from the river side.
  const skylight=(x,z,y,w,d)=>{
    g.box(x,y+.56,z,w,1.12,d,0x5a6668)
    g.quad([x-w/2,y+1.14,z+d/2],[x+w/2,y+1.14,z+d/2],[x+w/2,y+1.14,z-d/2],[x-w/2,y+1.14,z-d/2],WHITE,GLASS)
    for(let i=0;i<=d;i+=5)g.box(x,y+1.25,z-d/2+i,w,.22,.23,0x373e3f)
    for(let i=-1;i<=1;i++)g.box(x+i*w/2,y+1.26,z,.28,.27,d,0x373e3f)
  }
  skylight(84,746,49.4,19,50)
  for(const [x,z,w,d] of [[84,798,42,2],[75,787,19,2.4],[83,777,23,1.6],[67,747,2,47],[103,773,2,32]])
    garden(g,x,z,49.4,w,d)
  g.box(89,49.52,785,11,.24,7,0x8f8b80)
  g.box(75,56.8,650,23,4,24,0xafaaa0,13)
  g.box(75,59.12,650,23.3,.64,24.3,0xcac9bd)
  for(let i=0;i<5;i++)g.box(68+i*3.5,59.72,650,.28,.56,22,0xd4d0c8)
  for(const [x,z] of [[64,676],[85,676],[66,695],[86,695]])rooftop(g,x,z,54.8,14,6)
}

// Shimao Plaza. The three office buildings are stepped pairs with an
// alternating champagne-coloured fin and reflective curtain wall.
function shimao(g){
  const west=[[330,590.4],[330.3,709],[386.9,710.2],[386.7,676],[389.5,610.8],[369.7,586.2],[339.2,585.8]]
  const east=[[413.5,555],[413.9,580.8],[420.3,587.9],[487.3,587.6],[487.5,580.1],[515.1,580.4],[514.2,542.3]]
  const cinema=[[518.6,541.7],[518.9,580.5],[610.4,581.2],[611.2,572],[658.3,572.2],
    [658.8,616.6],[636,615.5],[635.3,682.2],[700.9,683.6],[708.8,517.6]]
  for(const P of [west,east,cinema]){
    shell(g,P,0,6.25,STORE,WHITE,16,8,false)
    shell(g,P,6.25,7.1,0,INK,16,8,false)
    shell(g,P,7.1,26.6,STONE,0xad7252,13,20,0xa9a395)
    ring(P,(a,b)=>{
      along(g,a,b,w=>{
        const n=Math.max(1,Math.round(w/4.7))
        for(let i=1;i<=n;i++)g.box((i/n-.5)*w,16.9,0,.34,19.6,.42,0x3d3836)
        g.box(0,26.75,0,w,.32,.7,0x332f2f)
        g.panel(0,6.6,.39,w,.17,WHITE,LED)
      })
    })
  }
  // Ground-level passage under the connection across the north-west plaza.
  along(g,[378.8,598.7],[418,583.65],w=>{
    g.box(0,16.3,0,w,14.4,10.38,0x394852,GLASS)
    for(const angle of [0,PI])g.local(0,0,angle,()=>{
      g.panel(0,16.3,5.22,w,13.59,WHITE,14)
      for(let i=0;i<16;i++)g.box((i/15-.5)*w,16.3,5.28,.12,14.42,.29,0x352f30)
      for(const y of [9.2,23.4])g.panel(0,y,5.44,w,.1,WHITE,LED)
    })
  })
  board(g,[413.5,579],[413.2,556],16,16,15)
  board(g,[428.6,551.8],[414.8,553.6],20.9,5.6,11)
  board(g,[368,585.4],[339,585],16.6,16.6,14)
  board(g,[387.4,655.5],[389.4,613.5],16.8,17.65,DISPLAY,.58)
  board(g,[330.8,708.99],[382,710],18,12.8,15)
  board(g,[635.7,682.36],[697,683.68],18,13,14)
  for(const [x,z] of [[359,626],[359,667],[359,692],[682,558],[673,596],[668,640],[668,663]])
    rooftop(g,x,z,26.6,25,12)
  for(const [a,b] of [[[521.8,541.08],[487.2,545.45]],[[612.8,529.61],[580,533.8]]]){
    board(g,a,b,14,13,DISPLAY,.62)
    board(g,mix(a,b,.14),mix(a,b,.86),23.5,5.3,11,.57)
    canopy(g,mix(a,b,.19),mix(a,b,.81),5.6,3.8)
  }
  // The tower outlines sit just outside the north wall of the podium.
  for(const [x,z] of [[430.6,552.8],[522.9,540.8],[615,529.5]]){
    const back=z+21.3
    for(const [u,v,height] of [[0,27.2,71],[27.2,54,67]]){
      const p=[x+u,z-u*.127-.82],q=[x+v,z-v*.127-.82]
      const P=[p,[p[0]+.7,back+u*.022],[q[0]+.7,back+v*.022],q]
      // Taller half faces the west, on the right when seen from the avenue.
      shell(g,P,6.5,height,OFFICE,WHITE,14,16,0xc9c5ba)
      shell(g,P,height,height+.45,13,0x756e66,14,1,0xbebbb0)
      for(const [a,b] of [[q,p],u===0?[P[0],P[1]]:[P[2],P[3]]]){
        along(g,a,b,w=>{
          const n=Math.max(3,Math.round(w/4.5))
          for(let i=0;i<=n;i++){
            const k=i/n-.5,extra=i===0||i===n
            const stop=height-(extra?0:2*(i%3))
            const deep=extra?.64:.41
            const width=extra?1.15:.28
            g.box(k*w,(stop+6.5)/2,deep*.48,width,stop-6.5,deep,0xe4cfaa)
            g.panel(k*w,(stop+6.5)/2,deep+.03,.086,stop-6.5,WHITE,LED)
          }
          g.panel(0,6.65,.8,w,.18,WHITE,LED)
        })
      }
      const X=x+(u+v)/2
      g.box(X,height+1.66,back-10,17,2.42,10,0x938f84,13)
      g.box(X,height+2.94,back-10,17.4,.12,10.4,SILVER)
    }
    board(g,[x+54.35,z-7.54],[x+54.95,back-.6],62,4.17,11,.94)
    canopy(g,[x+42,z-6.4],[x+12,z-2.52],5.5,3.7)
    for(let k=0;k<5;k++)g.box(x+4+11.4*k,3.25,z-1.44*k,1.05,6.5,1.05,0x58524c)
  }
  for(const [a,b] of [[[419,588],[485,588]],[[520,580.7],[608,581.4]]]){
    board(g,mix(a,b,.1),mix(a,b,.9),16.7,14.4,DISPLAY)
    canopy(g,mix(a,b,.1),mix(a,b,.5),6,3.2)
  }
  // Two offset pairs south of the offices. No geometry extends into Kuanhouli.
  for(const [x,z] of [[476.3,630.9],[509.8,639.7],[575.9,637],[608.8,628.2]]){
    const outline=rect(x,z,33.7,27.84)
    shell(g,outline,0,5.8,STORE,0xe1d8ca,13,6,false)
    shell(g,outline,5.8,48.3,GLASS,0xdfe4ec,14,22,0xbdbab0)
    ring(outline,(p,q)=>along(g,p,q,w=>{
      for(let j=0;j<=12;j++)g.box(0,5.8+3.53*j,.19,w,.52,.41,0x898782)
      for(let j=0;j<=4;j++)g.box(w*(j/4-.5),27,.27,1.02,42.4,.6,0xb1ada4)
      g.panel(0,48.08,.59,w,.18,WHITE,LED)
    }))
    rooftop(g,x,z,48.3,13,8)
  }
  g.box(680,29.8,537,35,6.4,25,0xbdb6a6,13)
  rooftop(g,677,538,33,21,10)
}

// Regions only suppress the coarse scene geometry. They do not generate
// facades. Each outline above is transformed to local metres once at build.
function site(label,x,z,height,regions,remove,description,build){
  return {label,x,z,height,angle:0,remove,description,
    regions:regions.map(([a,b,c,d])=>[a-x,b-z,c-x,d-z]),
    build:g=>g.local(-x,-z,0,()=>build(g))}
}
export const malls={
  henglong:site('济南恒隆广场',-92,729,45,
    [[-208,682,-92,816],[-186,652,-106,689],[-80,639,28,806],[-75,628,23,640],[-107,672,-61,805]],
    [602808017,887024610,887024611],
    '东西两翼由弯曲的玻璃廊体连接。屋顶光伏板、露台和临街橱窗参照商场航拍与街景建模。',henglong),
  guihe:site('贵和购物中心',80,705,60,
    [[45,612,99,710],[50,697,110,752],[55,750,119,805]], [443816416],
    '下部为购物中心，上部为济南鲁能贵和洲际酒店。南面隔护城河与泉城广场相望。',guihe),
  shimao:site('世茂国际广场',516,603,74,
    [[330,585,389,710],[379,579,423,605],[413,542,516,588],[518,531,615,582],
      [614,522,709,575],[658,571,708,616],[635,615,705,684],[459,617,527,655],[558,613,626,651]],
    [599669735,600736293,617283617,617283618,617283620,617283622,617283624],
    '泉城路沿线的三座办公楼以浅金色竖向构件分隔玻璃幕墙。东西座之间保留架空连桥。',shimao)
}
