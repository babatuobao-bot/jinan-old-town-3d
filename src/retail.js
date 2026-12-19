// Retail buildings and two public venues. Coordinates below are local to each
// OSM anchor, +x east and +z south. Sources and limitations in audit/retail.md.
import {ShapeUtils,Vector2} from 'three'
import {paintMall} from './malls.js'

const {PI,sin,cos,hypot,ceil,round,min,max,abs}=Math
const WHITE=0xffffff,INK=0x30383b,ALU=0xc5c6c4,IRON=0x696965,BRASS=0xada079
const STONE=0xe1ddd5,TRIM=0xcac1af,GLASS=1,SHOP=2,LINE=3,BLUE=4,AD=7,LIGHT=12
const ink=['#302e2d','#dbba7d','#423d30','#333539','#9b3330','#b43e33','#d0a553']
const ground=['#e2dfda','#302d2b','#b4b1a7','#cfccbd','#e9e4d6','#e8e9de','#353941']
const signs=[1,0,1,2,3,0,0,2,3,4,0,3,1,6,1,0,4,5,0,3,4,3,0]

// Slots 8 to 11 hold six independent signs each, with blank margins at the
// mipmap boundaries. Procedural materials use the same geometry by night.
export function paintRetail(cell,c,night){
  if([1,2,3,4,7,12].includes(cell))return paintMall(cell,c,night)
  if(cell===13){
    // One continuous drawing across curved corner LED screens.
    c.save()
    const sky=c.createLinearGradient(0,0,512,488)
    sky.addColorStop(0,night?'#311347':'#212a55')
    sky.addColorStop(.58,night?'#a11e48':'#a62342')
    sky.addColorStop(1,night?'#ff7e47':'#ed7951')
    c.fillStyle=sky;c.fillRect(0,0,512,512)
    for(let k=0;k<18;k++){
      c.strokeStyle=k%2?'#ffebc18a':'#f4bb7ca8';c.lineWidth=2
      c.beginPath();c.moveTo(-40,439-k*6)
      c.bezierCurveTo(135,170+k*8,303,623-k*11,566,219-k*3);c.stroke()
    }
    c.fillStyle='#fce2af'
    c.beginPath();c.arc(271,161,65,0,2*PI);c.fill()
    c.fillStyle='#fff2c8';c.font='bold 27px sans-serif';c.textAlign='center'
    c.fillText('泉  城  济  南',256,455)
    c.restore()
    return
  }
  c.save()
  const box=(x,y,w,h,a,b='#040406')=>{
    c.fillStyle=night?b:a
    c.fillRect(x,y,w,h)
  }
  box(0,0,512,512,'#cec8b9')
  if(cell>=8&&cell<=11){
    for(let j=0;j<6;j++){
      const i=(cell-8)*6+j,r=i===22?{title:"济南剧院"}:records[i]
      if(!r)break
      const k=signs[i],y=j*512/6
      box(0,y,512,512/6,ground[k],'#100e0b')
      c.textAlign='center'
      c.textBaseline='middle'
      c.font='bold 54px "PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
      c.fillStyle=night?'#ffdf9b':ink[k]
      c.fillText(r.title,256,y+44,468)
    }
  }else if(cell===5||cell===6){
    // Pale precast concrete / grey clay tile with recessed room windows.
    const pale=cell===5,w=128,h=128
    box(0,0,512,512,pale?'#e7e6e1':'#8b8c87')
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      const x=i*w,y=j*h,b=pale?21:13
      const hot=(i*3+j*7+cell)%5<2
      box(x,y,w,2,pale?'#a8a59e':'#585757')
      box(x,y,1.5,h,pale?'#a7a6a2':'#6f6d6a')
      box(x+b-4,y+20,w-2*b+8,83,pale?'#acada8':'#5d5c59')
      box(x+b,y+22,w-2*b,76,'#313738')
      box(x+b+4,y+26,w-2*b-8,69,j%2?'#58707b':'#68828b',hot?'#dea365':'#130c07')
      box(x+b+4,y+29,w-2*b-8,7,'#a0abac',hot?'#ffe2ad':'#352619')
      if((i+j)%3===0)box(x+b+4,y+26,w-2*b-8,49,'#92948f',hot?'#8f5e39':'#080705')
      box(x+62,y+23,4,74,'#313b41')
      box(x+b-7,y+99,w-2*b+14,4,'#f4f1e6')
      box(x+b-4,y+103,w-2*b+8,6,pale?'#b5b2a8':'#676863')
    }
  }else if(cell===14){
    // Perforated lattice and thin opposing diagonals.
    box(0,0,512,512,'#706658','#160e07')
    for(let i=-8;i<16;i++)for(const s of [-1,1]){
      c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64+s*512,512)
      c.strokeStyle=night?'#563210':'#efe3c6';c.lineWidth=6;c.stroke()
      c.strokeStyle=night?'#96602e':'#ffefda';c.lineWidth=2;c.stroke()
    }
  }else if(cell===15){
    // Drawn dots inspired by the multicolour entrance panel at the craft centre.
    box(0,0,512,512,'#4d4041','#0e0908')
    for(let j=0;j<48;j++)for(let i=0;i<46;i++){
      const k=(100+round(7*sin(i*.14+.4*j)+4*cos(j*.45-i*.18)))%7
      box(i*11.16,j*10.67,8.7,8.4,['#626863','#7a9d9a','#ac6561','#8f5464','#438486','#c78745','#bcab88'][k],['#765339','#3e7a78','#733531','#8e5559','#204a59','#cf9859','#786238'][k])
    }
  }
  c.restore()
}

const point=(p,y)=>[p[0],y,p[1]]
const mix=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
const rect=(x,z,w,d)=>[[x-w/2,z+d/2],[x+w/2,z+d/2],[x+w/2,z-d/2],[x-w/2,z-d/2]]
const distance=(a,b)=>hypot(a[0]-b[0],a[1]-b[1])
const ring=(P,fn)=>P.forEach((p,i)=>fn(p,P[(i+1)%P.length],i))
const line=(g,a,b,fn)=>g.local((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),()=>fn(distance(a,b)))
const v=P=>P.map(([x,z])=>new Vector2(x,z))
function face(g,a,b,y,Y,c,t=0,w=14,h=15){
  const cols=max(1,round(distance(a,b)/w)),rows=max(1,round((Y-y)/h))
  for(let i=0;i<cols;i++){
    const p=mix(a,b,i/cols),q=mix(a,b,(i+1)/cols)
    for(let j=0;j<rows;j++){
      const l=y+(Y-y)*j/rows,u=y+(Y-y)*(j+1)/rows
      const full=min(1,distance(p,q)/w)
      g.quad(point(p,l),point(q,l),point(q,u),point(p,u),c,t,0,0,full,1)
    }
  }
}
function mass(g,P,y,Y,col,t=0,w=14,h=16,roof=0xaaa89e){
  if(ShapeUtils.area(v(P))>0)P=[...P].reverse()
  ring(P,(a,b)=>face(g,a,b,y,Y,col,t,w,h))
  if(!roof)return
  for(const [i,j,k] of ShapeUtils.triangulateShape(v(P),[]))
    g.triangle(point(P[i],Y),point(P[k],Y),point(P[j],Y),roof)
}
function walls(g,P,h,c=STONE,t=LINE,f=5.35){
  mass(g,P,0,f,WHITE,SHOP,14,6,false)
  mass(g,P,f,f+.46,0xbfb7a6,0,20,4,false)
  mass(g,P,f+.46,h-.54,c,t,15,15,false)
  mass(g,P,h-.54,h,0xc5c3b7,0,20,5)
}
function plant(g,x,z,w=5,d=1.32){
  g.box(x,.23,z,w,.43,d,0xb1a896)
  g.box(x,.45,z,w+.1,.1,d+.1,STONE)
  const n=max(1,round(w/1.45))
  for(let i=0;i<n;i++)
    g.box(x+w*((i+.5)/n-.5),.76,z,w/n-.02,.62+sin(i+x)*.14,d-.14,
      [0x68843a,0x536c35,0x4e692d,0x668342][i%4],0,w/n-.22,d-.3)
}
function air(g,x,z,y,w=8,d=4){
  g.box(x,y+.18,z,w+.47,.36,d+.42,0x87837d)
  g.box(x,y+.94,z,w,1.33,d,0xc6c5bb,LINE)
  for(let i=0;i<3;i++){
    const X=x+w*(i-1)*.316
    const r=min(.126*w,.37*d)
    g.pillar(X,z,y+1.6,.14,r,0x474844,r,9)
    g.box(X,y+1.75,z,r*1.33,.05,.18,0x767774)
  }
}
function textSign(g,r,x,y,z,w,h,index=records.indexOf(r)){
  const j=index%6
  const a=(1-(j+1)/6+.007-.015)/.97
  const b=(1-j/6-.007-.015)/.97
  g.box(x,y,z-.125,w+.3,h+.26,.23,INK)
  g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
    WHITE,8+Math.floor(index/6),0,max(0,a),1,min(1,b))
}
function awning(g,x,y,z,w,d=2.5){
  g.box(x,y,z+d/2,w,.49,d,0x4a5155)
  g.panel(x,y,z+d+.012,w-.05,.12,WHITE,LIGHT)
  for(let i=0,n=max(2,ceil(w/3));i<n;i++)g.box(x+w*((i+.5)/n-.5),y-.34,z+d/2,.15,.28,d,0x6a6961)
}
function entrance(g,r,w,level=4.9,n=true){
  const span=min(w*.57,19)
  awning(g,0,level,.04,span+.52)
  g.panel(0,level*.51,.085,span,level,WHITE,SHOP)
  for(const s of [-1,1]){
    g.box(s*span*.51,level*.5,.31,.69,level,.78,TRIM)
    g.box(s*span*.51,level-.37,.79,.26,.36,.29,WHITE,LIGHT)
    if(w>26)plant(g,s*(span*.5+3.4),1.62,4.38)
  }
  if(n)textSign(g,r,0,level+1.77,.82,span,min(2.71,span*.195))
}
function screen(g,x,y,z,w,h,t=AD){
  g.box(x,y,z,w+.41,h+.41,.42,0x4c4a42)
  g.panel(x,y,z+.225,w,h,WHITE,t)
  for(const s of [-1,1])g.panel(x,y+s*(h/2+.13),z+.232,w,.075,WHITE,LIGHT)
}
function fins(g,w,y,Y,z,step,c=ALU,thick=.24,depth=.45){
  const n=max(1,round(w/step))
  for(let i=0;i<=n;i++)g.box(w*(i/n-.5),(y+Y)/2,z,thick,Y-y,depth,c)
}
function ribbons(g,w,y,Y,z,n,c=STONE,thick=.69){
  for(let i=0;i<=n;i++)g.box(0,y+i*(Y-y)/n,z,w,thick,.48,c)
}
function curve(x,z,R,a,b,n=18){
  return Array.from({length:n+1},(_,i)=>[x+R*sin(a+i*(b-a)/n),z+R*cos(a+i*(b-a)/n)])
}
function arc(g,x,z,R,start,end,y,Y,c,t=0,n=18,repeats=1){
  const p=i=>[x+R*sin(start+i*(end-start)/n),z+R*cos(start+i*(end-start)/n)]
  for(let i=0;i<n;i++){
    const a=p(i),b=p(i+1)
    g.quad(point(a,y),point(b,y),point(b,Y),point(a,Y),c,t,
      (i*repeats%n)/n,0,(((i+1)*repeats-1)%n+1)/n,1)
  }
}
function arcCap(g,x,z,R,start,end,y,c,n=18){
  const p=i=>[x+R*sin(start+i*(end-start)/n),y,z+R*cos(start+i*(end-start)/n)]
  for(let i=0;i<n;i++)g.triangle([x,y,z],p(i),p(i+1),c)
}
function rounded(g,P,indices,r){
  const out=[]
  ring(P,(p,q,i)=>{
    if(!indices.includes(i)){out.push(p);return}
    const l=P[(i+P.length-1)%P.length]
    const a=mix(p,l,min(.48,r/distance(p,l))),b=mix(p,q,min(.48,r/distance(p,q)))
    for(let j=0;j<=6;j++){
      const t=j/6
      out.push(mix(mix(a,p,t),mix(p,b,t),t))
    }
  })
  return out
}
function tileRoof(g,x,z,w,d,y,rise,a=0,c=0x50565b){
  g.local(x,z,a,()=>{
    const point=(s,t,i)=>[s*(w/2-(w*.16)*t),y+rise*t,i*(d/2)*(1-t)]
    for(const s of [-1,1]){
      const u=point(-1,0,s),v=point(1,0,s)
      g.quad(u,v,point(1,1,s),point(-1,1,s),c,LINE)
      g.triangle(point(s,0,-1),point(s,0,1),point(s,1,1),c)
      g.box(0,y,s*d/2,w,.28,.33,0x474a49)
      g.box(s*w/2,y,0,.31,.29,d,0x424949)
    }
    g.box(0,y+rise-.025,0,w*.72,.18,.3,0x666a66)
  })
}

// Historic shop courts on the west side of Furong Street, without the
// exhibition building at the south end (it has its own display and plan).
function fashion(g,r,P){
  const eaves=[11.8,11,12,10.3,9.6,9.3,10.6,10.4,9.8]
  P.forEach((p,j)=>{
    walls(g,p,eaves[j],j%2?0xd1d0c5:WHITE,6,3.96)
    ring(p,(a,b)=>{
      const w=distance(a,b)
      if(w<17)return
      line(g,a,b,()=>{
        g.box(0,4.05,.44,w,.3,1.24,0x593c2f)
        g.panel(0,3.9,1.075,w,.069,WHITE,LIGHT)
        for(let i=0,n=ceil(w/7);i<n;i++){
          const x=w*((i+.5)/n-.5)
          g.box(x-w*.45/n,2.06,.33,.27,4.09,.46,0x65412e)
          g.box(x,3.68,.44,w*.61/n,.65,.14,0x503529)
          g.panel(x,3.65,.53,w*.51/n,.031,0xe8cf91,LIGHT)
          g.pillar(x-w*.35/n,.87,3.1,.69,.285,0xca3425,.31,7)
          g.box(x-w*.35/n,3.18,.87,.21,.28,.21,0xe9ad53,LIGHT)
        }
      })
    })
  })
  // Separate ridges follow the legs of each L-shaped building.
  for(const [j,x,z,w,d,vertical] of [
    [0,33,23,46,17,0],[1,4,-153.2,45,19,0],[1,17,-125,57,19,1],
    [2,18,-56,63,26,1],[2,49,-16,68,15,0],[3,-16,-47,37,18,1],
    [4,-48,-153,41,13,0],[4,-58,-133,28,15,1],[5,-35,-132,20,13,0],
    [5,-21,-120,17,11,0],[6,-45,-43,62,17,1],[6,-26,-12,42,16,0],
    [7,-43,-102,32,16,0],[8,-36,85,119,16,1],[8,-23,24,39,14,0]
  ])tileRoof(g,x,z,w,d,eaves[j]+.04,j===2?3.69:2.72,(vertical?PI/2:0)+.083)
  g.local(-42,72,-1.48,()=>{
    textSign(g,r,0,6.43,.52,10,2)
    for(let i=-2;i<=2;i++)plant(g,16*i+7,1.3)
  })
}
function gym(g,r,P){
  // Athletic school and training blocks share the site with the main hall.
  walls(g,P[1],15.2,0xefe8d4,5,4.2)
  mass(g,P[2],0,10.6,0xefe9db,5,16,12)
  mass(g,P[3],0,12.2,WHITE,5,15,12)
  line(g,P[1][3],P[1][4],w=>{
    awning(g,0,4.3,0,13.72)
    g.panel(0,11,.055,w*.54,1.27,0x393c3c)
    for(const s of [-1,1])plant(g,s*11,1)
  })
  // Recorded arena dimensions 76 x 58 x 19.8 m.
  g.local(-32,-9.3,-.024,()=>{
    g.box(0,2.28,0,76,4.56,58,0xb8ae9f)
    g.box(0,6.65,0,74,4.18,56,WHITE,GLASS)
    g.box(0,8.94,0,75.88,.48,57.58,0xb7b3a8)
    g.box(0,12.58,0,75.1,6.8,56.8,STONE,LINE)
    for(let j=0;j<4;j++)g.local(0,0,j*PI/2,()=>{
      const side=j%2===1,w=side?57.3:75.62,z=side?37.56:28.42
      fins(g,w-.94,4.42,15.94,z,5.36,0xccbfac,.79,.85)
      for(const s of [-1,1]){
        g.panel(s*w*.32,12.4,z+.05,w*.245,4.41,0x71909a,GLASS)
        g.box(s*w*.32,9.99,z+.22,w*.26,.18,.59,IRON)
      }
      g.panel(0,15.86,z+.08,w,.115,WHITE,LIGHT)
      g.box(0,16.15,z,w,.49,1.31,ALU)
    })
    g.panel(0,3.14,29.014,39.6,5.11,WHITE,SHOP)
    for(let i=-4;i<=4;i++)g.pillar(4.8*i,30.86,.53,5.5,.39,0xc6b5a2,.37,10)
    awning(g,0,6.24,28.1,43.5,4.08)
    textSign(g,r,0,12.38,28.65,21,3.37)
    for(let j=0;j<5;j++)g.box(0,.071+j*.135,32.94-j*.38,42.6,.14+j*.27,.385,STONE)
    for(const s of [-1,1])plant(g,s*26.7,31.7,8.1,2)
    // Barrel roof with paired raised metal seams.
    for(let j=0;j<32;j++){
      const q=(i,x,dy)=>[x,16.34+3.28*sin(i*PI/32)+dy,29-i*58/32]
      g.quad(q(j,-38,0),q(j,38,0),q(j+1,38,0),q(j+1,-38,0),0x969f9f)
      for(const s of [-1,1]){
        g.triangle(q(j,s*38,0),q(j+1,s*38,0),[s*38,15.91,0],0xada99f)
      }
      for(let k=-8;k<=8;k++){
        const x=k*4.6
        g.quad(q(j,x-.081,.18),q(j,x+.081,.18),q(j+1,x+.081,.18),q(j+1,x-.081,.18),0xced1ca)
      }
    }
  })
}
function quanle(g,r,P){
  P.forEach((p,i)=>{
    const h=[11.42,9.75,8.27,10.41,8.12,9.36][i]
    walls(g,p,h,0x716a62,LINE,4.62)
    ring(p,(a,b)=>{
      if(distance(a,b)<14)return
      line(g,a,b,w=>{
        g.box(0,4.72,.39,w,.26,1.21,INK)
        g.panel(0,4.74,1.01,w,.07,WHITE,LIGHT)
        fins(g,w-.3,.04,4.53,.16,6,0x3e3b37,.39,.46)
      })
    })
  })
  for(const [x,z,w,d,y,h] of [
    [-2,-125,19,32,11.42,17.8],[-3,-94,22,12,9.75,14.8],[-3,-68,10,13,8.27,11.43],
    [-2,10,18,18,10.41,17.4],[17,30,19.2,26,10.41,15.6],[2,57,27,23,10.41,17.64],
    [11,87,29,17,10.41,14.71],[-14,-45,11,13,8.12,13.8]
  ]){
    g.box(x,(h+y)/2,z,w,h-y,d,0xe3e0d5)
    g.box(x,h-.15,z,w+.4,.3,d+.4,STONE)
    for(const s of [-1,1]){
      for(let i=-1;i<=1;i++)g.local(x+s*w/2,z+i*d*.24,s*PI/2,()=>{
        g.panel(0,y+(h-y)*.48,.04,1.79,1.73,0x8a959a,GLASS)
        g.box(0,y+(h-y)*.48-.94,.12,1.94,.15,.38,ALU)
      })
    }
  }
  g.local(-14.2,-122,-PI/2,()=>textSign(g,r,0,8.55,2.46,11.57,2.91))
  g.local(-16,35,-PI/2,()=>{
    for(let i=0;i<24;i++)g.box(0,.1+i*.197,8.44-i*.354,6,.2+i*.197,.361,0xb4a99a)
    for(const s of [-1,1]){
      g.quad([s*3,.14,8.62],[s*3,4.73,.10],[s*3,5.72,.1],[s*3,1.13,8.62],ALU)
      for(const t of [-1,1])plant(g,s*9,t*1.5+3)
    }
  })
  for(let i=0;i<7;i++)plant(g,-18.4,7+i*13,2.2,4.62)
}
function kaiyuan(g,r,[P]){
  walls(g,P,17.61,0xc0bbaf,LINE)
  line(g,P[0],P[3],w=>{
    // Viewed from the east, this edge would face inward. Turn the shop wall west.
    g.local(0,0,PI,()=>{
      for(const [x,span,glass] of [[-54,40,1],[-9,41,0],[34,34,0],[63,26,1]]){
        g.box(x,12.1,.54,span,10.72,1.19,0xa39e98)
        g.panel(x,12.11,1.18,span-1.24,9.26,0xc7d4d8,glass?GLASS:LINE)
        g.box(x,6.7,1.17,span+.4,.48,.64,0x803e39)
      }
      entrance(g,r,32,5.23,false)
      textSign(g,r,0,12.5,1.44,16.24,2.7)
      for(const s of [-1,1])for(let i=0;i<4;i++)plant(g,s*(22+15*i),2.21)
      for(let i=0;i<20;i++){
        const pt=(k,a)=>[-55+3.37*cos(k*PI/20),3.21*sin(k*PI/20)+.3,a]
        g.quad(pt(i,.75),pt(i+1,.75),pt(i+1,10.62),pt(i,10.62),i%4===0?ALU:0xa7b1b4)
      }
    })
  })
  g.box(-9,18.73,-57,42,2.22,37,0xadb7c0,GLASS)
  g.box(-9,20.57,-57,42.47,1.46,37.44,0xadc5cc,GLASS)
  for(let j=0;j<4;j++)air(g,13,56-j*25,17.61)
}
function shunjing(g,r,[P]){
  walls(g,P,17.71,0xd6ceb9,LINE)
  const front=[[-21,-14],[35,-11],[37,-66],[24,-73],[-25,-67]]
  const hotel=[[-19,81],[19,88],[30,51],[30,44],[-23,44]]
  mass(g,front,17.7,27.3,0xe4ddce,5,14,12)
  mass(g,hotel,17.68,29.2,0xe8ddc7,5,14,12)
  line(g,P[19],P[20],w=>{
    g.panel(0,11.4,.12,w,11.66,WHITE,GLASS)
    screen(g,-7,11.8,.41,18.42,9.28)
    textSign(g,r,8.64,10.93,.49,11.05,2.5)
    awning(g,0,5.15,0,32)
  })
  line(g,P[17],P[18],w=>{
    g.panel(0,11.6,.09,w,11.17,WHITE,GLASS)
    fins(g,w-.2,5.6,17.68,.42,3.64,0xb8ab95,.31,.61)
    entrance(g,r,w,5.16,false)
    for(const s of [-1,1])plant(g,s*27,1.3,7)
  })
  line(g,hotel[0],hotel[1],w=>g.box(0,29.6,0,w,.8,1.1,STONE))
  for(const x of [-14,5,23])air(g,x,-57,27.3)
  for(let i=0;i<4;i++)plant(g,-9,6+i*9,2.2,4.18)
}
function crafts(g,r,[P]){
  walls(g,P,28.2,WHITE,LINE)
  line(g,P[8],P[9],w=>{
    g.box(5,16.93,.31,w-10,22.04,.65,0xe6e6e2)
    g.box(-11.5,16.6,.64,8.94,22.35,.71,0x423f3b)
    g.panel(-11.5,16.6,1.01,8.91,22.31,WHITE,15)
    // Tall lettering, reading from top to bottom with upright glyphs.
    const i=records.indexOf(r),row=i%6,cell=8+Math.floor(i/6),count=r.title.length
    const lo=(1-(row+1)/6+.009-.015)/.97,hi=(1-row/6-.009-.015)/.97
    for(let j=0;j<count;j++){
      const y=24.33-1.71*j,u=.029+j*.942/count
      g.quad([-12.48,y-.79,1.07],[-10.48,y-.79,1.07],[-10.48,y+.79,1.07],[-12.48,y+.79,1.07],
        WHITE,cell,u,lo,u+.942/count,hi)
    }
    g.quad([-w/2,5.2,2.23],[-16,5.2,1.05],[-16,28.1,1.17],[-w/2,26.41,4.18],WHITE,BLUE)
    g.box(-22,4.95,1.28,31,.67,5.89,0x824f34)
    g.panel(-22,4.96,4.24,31,.133,WHITE,LIGHT)
    for(const x of [-30,-21,-10])g.pillar(x,2.67,0,4.71,.25,0x803d2c,.26,8)
    for(let i=0;i<4;i++)plant(g,2+8.4*i,2.14,6.8,1.76)
    for(let i=0;i<15;i++)g.box(3+i*2,15.87,.75,.057,19.1,.15,0xc3c3be)
  })
  line(g,P[0],P[1],w=>{
    g.panel(0,15.24,.19,w,19.06,WHITE,GLASS)
    fins(g,w,5.71,26.2,.5,1.3,0x9a7661,.31,.78)
  })
  for(const x of [-18,11]){
    g.box(x,28.84,-12,17,1.28,49,0xb8b7ac,LINE)
    g.box(x,29.74,-12,17.34,.52,49.34,0xc8c6ba)
    plantAtRoof(g,x,32,28.2,20)
  }
}
function plantAtRoof(g,x,z,y,w){
  g.box(x,y+.18,z,w,.36,2.2,0xb7ad9a)
  g.box(x,y+.68,z,w-.43,.67,1.84,0x70814c,0,w-.54,1.49)
}
function yuehui(g,r,[P]){
  walls(g,P,21.7,WHITE,LINE)
  line(g,P[1],P[2],w=>{
    g.box(0,14.26,.56,52,18.48,1.2,0xeeedeb)
    const tones=[0xb5c7cf,0xe4e2d6,0x5c849b,0x9a4146,0xe1d596,0xd5d4ca,0xd67852,0xf5f2ea]
    for(let j=0;j<9;j++)for(let i=0;i<16;i++){
      const x=(i-7.5)*3.21
      g.box(x,6.32+j*1.98,1.21,3.12,1.9,.34,tones[(i*3+j*7+round(sin(3*i+j)*7)+8)%8])
    }
    for(const s of [-1,1]){
      screen(g,33.56*s,13.05,.79,12.96,14.5)
      g.box(20.49*s,12.42,1.68,7.44,12.98,.55,INK)
      for(let k=0;k<3;k++)g.panel(20.49*s,8.27+4.11*k,1.98,7.24,3.95,WHITE,AD)
      plant(g,29*s,2.18,6,1.43)
    }
    textSign(g,r,0,19.21,1.99,25,4.9)
    screen(g,0,11.02,1.72,31.78,9.57,7)
    awning(g,0,5.43,.1,32.1)
  })
  for(let i=0;i<5;i++)air(g,19,-30+i*12,21.7,10)
}
function qilu(g,r,[P]){
  walls(g,P,21.2,WHITE,LINE)
  const north=[[-30,-57],[-25,-21],[0,-22],[5,-70],[34,-71],[31,-95],[-9,-89],[-9,-75],[-20,-71]]
  mass(g,north,21.2,33.2,0xe6cfab,5,13.3,14)
  const a=-PI*.96,b=-PI*.51,x=-9.3,z=-63.8
  arc(g,x,z,18.56,a,b,.1,5.6,WHITE,SHOP,24,2)
  arc(g,x,z,19.2,a,b,5.6,18.64,0xe2d6bd)
  arc(g,x,z,19.26,a+.04,b-.04,6.43,17.77,WHITE,AD,24)
  arc(g,x,z,18.68,a,b,18.64,31.84,WHITE,GLASS,24,2)
  arc(g,x,z,19.05,a,b,31.84,33.23,0xb2a896)
  arcCap(g,x,z,19.05,a,b,33.23,0xbdb4a5)
  for(const v of [a,b]){
    const q=R=>[x+R*sin(v),z+R*cos(v)]
    face(g,q(19.19),q(0),0,18.64,0xbba687,LINE)
    face(g,q(18.71),q(0),18.64,33.23,0xdecaac,LINE)
  }
  for(const [A,B] of [[P[14],P[15]],[P[0],P[1]]]){
    line(g,A,B,w=>{
      entrance(g,r,w,5.22,false)
      screen(g,0,12.88,.68,min(w-2,34),12.37)
      if(w>66)for(const s of [-1,1])screen(g,s*36,12,.6,18,11)
    })
  }
  for(const [a,b] of [[north[5],north[6]],[north[0],north[1]]])line(g,a,b,w=>{
    fins(g,w,21.22,33.26,.15,3.65,0xbea581,.35,.31)
    ribbons(g,w,21.2,33.19,.21,3,0xb69e84,.18)
  })
  line(g,P[14],P[15],w=>textSign(g,r,0,20.18,.71,18.83,2.37))
  air(g,17,-81,33.2,10)
  air(g,-12,8,21.2)
}
function fengli(g,r,[P]){
  walls(g,P,22.2,0xaaa5a2,LINE)
  for(const [a,b] of [[P[5],P[6]],[P[7],P[0]],[P[0],P[1]]])line(g,a,b,w=>{
    for(let i=0,n=round(w/6.8);i<n;i++){
      const x=w*((i+.5)/n-.5)
      g.panel(x,13.78,.11,w/n-.91,15.84,0xa3b1b9,GLASS)
      g.box(x+w/n*.45,13.8,.31,.84,16.35,.94,0x968c85)
    }
    ribbons(g,w,6.2,21.96,.26,2,0x847f7a,.52)
    awning(g,0,4.69,0,w-.12,1.54)
    if(a===P[5])textSign(g,r,0,7.38,.92,14.5,2.7)
  })
  g.box(-45,13.83,-35.91,5.61,18.1,5.25,0x4b4844)
  g.local(-46,-38.79,PI,()=>{
    for(let i=0;i<4;i++){
      const x0=.5+(i-2)*54/(.97*512)
      g.quad([-1.47,17.8-3.3*i,.12],[1.47,17.8-3.3*i,.12],[1.47,20.82-3.3*i,.12],[-1.47,20.82-3.3*i,.12],
        0xffffff,9,x0,.51,.108+x0,.653)
    }
  })
  air(g,18,4,22.2,14)
}
function minghu(g,r,[P]){
  walls(g,P,16.72,0xc5b4a8,LINE)
  for(const [a,b] of [[P[0],P[1]],[P[13],P[14]],[P[7],P[8]]])line(g,a,b,w=>{
    g.panel(0,10,.04,w-.71,10.16,0x978d83,GLASS)
    fins(g,w-.4,5.05,16.5,.34,14.62,0x8c7b6c,1.32,.71)
    g.box(0,16.33,.48,w,3.91,.88,0x474242)
    g.panel(0,16.37,.96,w,3.77,0xafa7a2,14)
    g.panel(0,4.2,.15,w,1.2,0x9a3934)
    awning(g,0,5.11,.15,w,1.43)
    if(a===P[13])textSign(g,r,0,17.35,1.24,14.7,2.84)
    for(const s of [-1,1])plant(g,s*16,2.21)
  })
  air(g,18,-2,16.72)
}
function yongan(g,r,[P]){
  walls(g,P,12.3,0xddcdb1,LINE)
  g.local(0,0,.137,()=>{
    g.box(0,18.72,0,73,13.1,56,0xe0d6c3,GLASS)
    g.box(0,25.3,0,74,.5,56.5,STONE)
    g.local(0,-28,PI,()=>{
      g.panel(0,18.27,.13,71.6,10.9,WHITE,GLASS)
      fins(g,70,12.4,25.1,.42,4.41,0x9ca9ac)
      g.box(0,9.02,3.37,33.52,5.41,.82,0x1c4d94)
      awning(g,0,5.26,2.4,26)
      textSign(g,r,0,9,3.87,18.3,3.21)
      for(const s of [-1,1])plant(g,s*24,5.8,8)
    })
    g.box(13,36.7,1,46,22.16,47,0xa0b1b7,GLASS)
    for(let i=0;i<=6;i++)g.box(13,25.93+i*3.51,1,46.33,.61,47.42,0xb7bab5)
    const body=rect(-15,1,39,52)
    mass(g,body,25.48,62.7,WHITE,5,14.8,14.9)
    g.local(-15,-23.61,PI,()=>{
      for(const s of [-1,1])g.box(s*13,43.24,2.4,3.12,39.2,4.43,ALU,LINE)
      arc(g,0,-10,16.49,-.851,.851,25.5,61.97,WHITE,BLUE,24,2)
      for(let j=0;j<=9;j++)arc(g,0,-10,16.77,-.851,.851,25.7+j*3.96,26.07+j*3.96,STONE)
      g.box(0,62.74,2.08,28.86,.98,5.22,STONE)
    })
    g.box(-15,65.62,-3,27.64,6.08,36.6,WHITE,GLASS)
    g.box(-15,69.29,-3,38.2,1.42,44.7,0xd5cfbd)
    g.panel(-15,69,-25.42,38,.13,WHITE,LIGHT)
    for(const z of [-13,4,18])air(g,8,z,47.78)
  })
}
function zhuplaza(g,r,[P]){
  const base=rounded(g,P,[1,2,3,4],9)
  walls(g,base,29.7,0xb08f7b,LINE,5.9)
  for(const [a,b] of [[P[2],P[3]],[P[0],P[1]]])line(g,a,b,w=>{
    for(let i=0,n=round(w/8.7);i<n;i++){
      const x=w*((i+.5)/n-.5)
      g.panel(x,17.36,.07,2.28,18.34,0x969b9f,GLASS)
      g.box(x+1.19,17.53,.14,.29,19,.54,0xcbb7a0)
    }
    g.box(0,7.65,.35,w,4.49,.83,0x826f61)
    g.box(0,29.6,.39,w,.6,1.23,0x594d48)
    if(a===P[2])textSign(g,r,0,7.56,.92,19.6,3.21)
  })
  // Round corner bay, suspended canopy and open metal crown.
  const x=-25,z=27,a=-1.78,b=.24
  for(const [h,H,R,c,t] of [[0,4.9,10.8,0x9b886a,SHOP],[4.9,5.58,13.07,INK],[5.58,9.68,10.92,0x90a499,GLASS],[9.68,29.5,11.08,0xcebeae,LINE],[30.97,31.5,12.26,IRON]]){
    arc(g,x,z,R,a,b,h,H,c,t)
    if(!t)arcCap(g,x,z,R,a,b,H,c)
  }
  for(let j=0;j<8;j++){
    const u=a+(b-a)*j/7
    g.pillar(x+10.9*sin(u),z+10.9*cos(u),29.4,1.84,.14,INK,.14,6)
  }
  air(g,19,-13,29.7)
}
function caiyun(g,r,[P]){
  const L=[P[0],P[1],P[6],...curve(17,-13.6,16.05,1.43,3.01)]
  walls(g,L,23.2,0x663c36,LINE)
  const T=[[-31,-17],[-26,19],[31,14],...curve(13,-11,14.27,1.45,3.03)]
  mass(g,T,23.2,49.2,0xe3d5ca,5,13.7,14.3)
  mass(g,T,49.2,50.4,0xc8c4c2)
  for(const [a,b] of [[L.at(-1),P[0]],[P[6],L[3]]])line(g,a,b,w=>{
    g.box(0,14.16,.35,w,17.12,.61,0x492c2c)
    fins(g,w,5.63,22.85,.73,1.35,0x80463f,.29,.45)
    g.panel(0,5.62,.72,w,.16,WHITE,LIGHT)
    for(const s of [-1,1])plant(g,s*w*.32,2.23)
    if(a!==P[6])textSign(g,r,0,8,1.26,16,2.9)
  })
  const x=17,z=-13.6
  for(const [y,Y,R,c,t]of[[0,5.5,16.16,WHITE,SHOP],[5.5,6.03,17.2,ALU],[6.03,17.8,16.79,WHITE,13],[17.8,23.2,16.57,0x90473e,LINE]]){
    arc(g,x,z,R,1.43,3.01,y,Y,c,t)
    if(Y===23.2)arcCap(g,x,z,R,1.43,3.01,Y+.025,TRIM)
  }
  for(let i=0;i<9;i++)arc(g,13,-11,14.58,1.45,3.03,24+i*3,25.95+i*3,WHITE,BLUE)
  g.box(-7,50.2,6,22,1.6,7,ALU,LINE)
}
function hall(g,r,[P]){
  // The theatre and wings are represented by a pair of overlapping OSM ways.
  mass(g,P,0,10.54,0xd9ccb6,5,13.2,19.8)
  g.local(9,-6,.081,()=>{
    g.box(0,11.23,0,42,1.4,34,0xc8bca2)
    tileRoof(g,0,0,44,36,12.03,3.24,0,0x38635c)
  })
  line(g,P[0],P[1],w=>{
    g.local(-4,0,0,()=>{
      for(let i=0;i<8;i++)g.box(0,.092+i*.181,7.58-i*.44,29,.184+i*.181,.46,0xcebea3)
      g.box(0,.71,2.05,29,1.42,4.24,0xb1a183)
      g.box(0,7.76,.02,35.9,13.27,.76,0x897c62)
      for(let i=-2;i<=2;i++){
        g.box(i*4.44,4.6,.54,3.7,6.1,.39,0x543b2b)
        for(let j=-1;j<=1;j++)g.box(i*4.44+j,4.61,.81,.82,5.68,.14,0x81583d)
      }
      g.panel(0,10.14,.41,23,5.25,0x5a807f,14)
      textSign(g,r,0,8.8,1.04,8,2.26)
      for(const i of [-3,-1,1,3]){
        g.pillar(i*3.18,3,1.43,10.89,.57,0x994c34,.47,12)
        g.pillar(i*3.18,3,1.41,.46,.72,0x977e5f,.68,12)
        g.pillar(i*3.18,3,12.25,.38,.67,0xbc9c76,.75,12)
        g.pillar(i*2.52,2.18,10.49,1.28,.69,0xce291d,.69,10)
        g.box(i*2.52,10.43,2.18,.18,.68,.19,BRASS,LIGHT)
      }
      for(const s of [-1,1]){
        const x=s*14.59
        g.pillar(x,1.44,0,17.23,3.16,0xd1c3a7,3.16,8)
        g.pillar(x,1.44,16.6,.61,3.52,0xbca989,3.43,8)
        g.pillar(x,1.44,17.21,.69,3.34,0xcec2a7,.01,8)
        for(let i=1;i<=8;i++)g.pillar(x,1.44,i*1.84,.046,3.17,0x978465,3.17,8)
        plant(g,22*s,3.86,5)
      }
      g.box(0,13.39,1.65,25.4,1.78,5.68,0xbaa78f)
      g.panel(0,13.4,4.51,21,1.36,0xbba877,14)
      tileRoof(g,0,-1.1,26.7,12,14.3,1.79,0,0x365957)
    })
  })
}
function longquan(g,r,[P]){
  walls(g,P,12.3,0xc2a990,LINE)
  g.local(0,0,.188,()=>{
    mass(g,rect(0,0,51,47),12.29,27.05,0xede0ca,5,14.77,15)
    for(let j=0;j<4;j++)g.local(0,0,j*PI/2,()=>{
      const w=j%2?46.2:50.36,z=j%2?25.57:23.57
      g.box(0,26.98,z,w,.44,.84,TRIM)
      for(const s of [-1,1])g.box(s*(w/2-3.52),19.43,z,2.4,14.24,.24,0xa49482)
    })
    air(g,-8,4,27.02)
    air(g,9,-4,27.02)
  })
  line(g,P[1],P[2],w=>{
    g.panel(0,9.1,.04,w,5.05,WHITE,GLASS)
    fins(g,w,0,11.92,.44,5.47,0xcab69f,.46,1.06)
    awning(g,0,5.36,.4,w,1.84)
    textSign(g,r,0,8,1.38,15,2.86)
    for(const s of [-1,1])plant(g,s*19,3.15,8.52)
  })
  line(g,P[2],P[3],w=>{
    for(const s of [-1,1])screen(g,s*13,9.01,.27,19,5.66)
    awning(g,0,4.57,.11,11.2)
  })
}
function sanlian(g,r,[P]){
  walls(g,P,15.41,0xa6a39e,LINE)
  g.local(0,0,.012,()=>{
    g.box(0,45.43,0,36,60.04,74,0xe1e0dd)
    for(let i=0;i<4;i++)g.local(0,0,i*PI/2,()=>{
      const w=i%2===1?74:36,z=i%2===1?18.04:37.04
      g.panel(-1.9,45.84,z,w-8,58.4,0x9ba9ac,BLUE)
      ribbons(g,w,17.19,74.62,z+.18,15,0xdfded6,1.81)
      for(const s of [-1,1])g.box(s*(w/2-1.4),44.74,z+.22,3.2,59.82,.47,0xe3e1d6)
      if(i%2){
        g.box(w*.326,45.66,z+.44,8.52,60.5,.72,WHITE,GLASS)
        for(const s of [-1,1])g.box(w*.326+s*4.81,45.74,z+.91,1.43,61,.59,ALU)
      }
      g.box(0,75.39,z,w,1.17,1.32,STONE)
      if(i===3){
        g.box(-6,12.28,z+1.61,48,16.06,2.4,0x8c8984)
        textSign(g,r,-6,16.42,z+2.94,22,3.99)
        screen(g,-6,9.81,z+2.99,35,5.98,AD)
        awning(g,-6,4.62,z+1,46,3)
        for(const s of [-1,1])plant(g,29*s,z+3.7,6.36)
      }
    })
    g.box(0,76.22,13,17,1.56,21,0xb3b5b0,LINE)
    for(const z of [-20,-8])air(g,0,z,75.21)
  })
}
function post(g,r,[P]){
  walls(g,P,9.88,0xaba69c,LINE)
  g.local(0,0,.042,()=>{
    g.box(0,23.77,-.68,77.01,27.8,27.68,WHITE,GLASS)
    for(const s of [-1,1])g.local(0,s*13.84-.68,s===1?0:PI,()=>{
      ribbons(g,77.16,10.08,37.4,.18,7,0xb78973,.69)
      fins(g,75,9.7,37.89,.5,11.9,0xb58970,1.21,1.1)
      g.box(0,23.95,1.06,15.1,27.83,1.24,0x91b9b4,BLUE)
      for(const v of [-1,1])g.box(v*7.9,23.99,1.62,.98,27.87,.64,0xdfccaf)
      g.panel(0,37.31,1.71,15.16,.15,WHITE,LIGHT)
      if(s===1){
        textSign(g,r,0,9.09,5.23,24.56,3.64)
        awning(g,0,5.44,2,28,4.41)
        for(let i=0;i<4;i++)plant(g,(i-1.5)*17,6.12,7)
      }
    })
    g.box(0,38.16,0,81.7,1.17,33.14,0xc2b6a2)
    g.box(-37.2,23.11,-2,4.81,34.86,30.28,STONE)
    for(const z of [-14.75,14.75]){
      for(let i=-5;i<=5;i++)g.box(i*7.01,40.29,z,.22,3.81,.22,IRON)
      for(const y of [39.01,40.43,42.36])g.box(0,y,z,70.43,.28,.21,IRON)
    }
    for(const x of [-19,0,19])air(g,x,-4,38.74)
  })
}
function huier(g,r,[P]){
  walls(g,P,22.25,0xb2ada5,LINE)
  line(g,P[5],P[0],w=>{
    g.panel(0,13.61,.06,w-.72,15.86,0x9aafbc,GLASS)
    fins(g,w-.21,5.62,21.73,.28,2.36,ALU)
    ribbons(g,w,6.06,21.65,.47,4,0xb5aea2,.47)
    for(const s of [-1,1]){
      screen(g,15.6*s,13.63,1.04,14.83,11.61)
      plant(g,s*21.22,2.38)
    }
    entrance(g,r,24,4.63,false)
    textSign(g,r,0,9,.92,13.6,3.07)
    g.box(0,22.85,.47,w+.84,1.13,1.81,0x9b2f22)
    g.panel(0,22.88,1.39,w+.82,.14,WHITE,LIGHT)
  })
  for(const x of [-12,8])air(g,x,4,22.22)
}
function lanshi(g,r,[P]){
  walls(g,P,17.8,0xe2ddcc,5)
  line(g,P[1],P[2],w=>{
    g.panel(0,11.08,.12,w-3,10.04,WHITE,GLASS)
    fins(g,w-2,5.4,17.8,.32,4.34,TRIM,.61,1)
    entrance(g,r,w,4.8)
    g.box(0,17.76,.21,w,.39,1.51,0xa49684)
    for(const s of [-1,1])plant(g,16*s,2.2)
  })
  g.local(3,-2,-.122,()=>{
    g.box(0,19.39,0,11.92,3.18,33.3,0xaab3b3,GLASS)
    g.box(0,20.81,0,12.32,.38,34.1,TRIM)
    for(const s of [-1,1]){
      g.box(s*6.83,18.67,32,.09,.09,35,INK)
      for(let j=0;j<8;j++)g.box(s*6.83,18.23,15+j*4.88,.1,.94,.1,INK)
    }
  })
  plantAtRoof(g,-7,-25,17.8,17.6)
}
function xinuer(g,r,[P]){
  const podium=[P[0],P[1],...curve(15.43,6.86,15.04,.02,1.79),P[5]]
  walls(g,podium,20.84,0xc2b5a2,LINE,5.16)
  g.local(0,0,.133,()=>{
    mass(g,rect(1,-3,45,26),20.83,49.71,0xe8d5bc,5,13.2,14.35)
    for(const s of [-1,1])g.local(1,-3+13*s,s===1?0:PI,()=>{
      fins(g,44.9,20.85,49.93,.063,6.55,0xe2cdb2,.51,.33)
      g.box(0,49.55,.19,46,.52,.63,TRIM)
    })
    air(g,0,0,49.71)
  })
  const a=[-27.5,19.83],b=[16.55,20.69]
  line(g,a,b,w=>{
    g.box(0,13.03,.59,w,13.65,1.12,0xc3b39d)
    g.panel(0,12.61,1.21,w-.28,11.21,0xf4efdd,14)
    textSign(g,r,7.74,16.21,1.6,12.44,2.25)
    g.box(-7,10.66,1.4,6.24,10.55,.63,0x41423b)
    g.panel(-7,10.75,1.74,5.45,9.86,WHITE,GLASS)
    awning(g,-8,5,0,15)
    plant(g,-18,2)
  })
  const x=15.43,z=6.86
  for(const [y,Y,R,c,t] of [[0,5.26,15.19,WHITE,SHOP],[5.26,6.1,15.58,0xb4a382],[6.1,18.76,15.43,WHITE,13],[18.76,20.89,15.49,0xe1ceab]]){
    arc(g,x,z,R,.02,1.79,y,Y,c,t)
    if(Y>20)arcCap(g,x,z,R,.02,1.79,Y,c)
  }
  for(let i=0;i<9;i++)g.pillar(x+15.18*sin(i*.198),z+15.18*cos(i*.198),.02,5.29,.26,0x9e4934,.27,9)
}
function huaneng(g,r,[P]){
  walls(g,P,11.06,0x7f878c,GLASS)
  for(const [x,z,w,d,h,n] of [[-17,-4,19,15,54.21,13],[7,.64,28,26.2,58.31,14]]){
    g.local(x,z,0,()=>{
      mass(g,rect(0,0,w,d),11,h,0x99bcce,BLUE,12,13.6)
      for(let i=0;i<4;i++)g.local(0,0,i*PI/2,()=>{
        const W=i%2===0?w:d,Z=(i%2===0?d:w)/2
        ribbons(g,W,11.25,h-.62,Z+.15,n,0xe4e3db,1.49)
        for(const s of [-1,1])g.box(s*(W/2-.73),(h+11)/2,Z+.19,1.63,h-11,.33,STONE)
        g.box(0,h-.25,Z,W+.28,.55,.93,STONE)
        if(i===3)g.box(0,(h+11)/2,Z+.21,W-.7,h-11,.47,0xe6e2d9)
      })
    })
  }
  g.box(6,59,0,13,1.39,12,STONE)
  g.pillar(6,0,59.61,6.39,.42,ALU,.052,8)
  for(let i=0;i<4;i++)g.pillar(6,0,60.43+1.2*i,.18,.63-.11*i,0xc3c3bc,.59-.11*i,8)
  line(g,P[5],P[6],w=>{
    entrance(g,r,w,4.71)
    for(const s of [-1,1])plant(g,s*11,1.94,4)
  })
}

// One map footprint includes both the northern art gallery and the theatre.
// Mark the two separate entrances on the east elevation. See audit/retail.md.
function meilin(g,r){
 const zinc=0x99a4ae,pale=0xe2e6e8,steel=0x78838c
 g.local(131-r.x,1000-r.z,-.127,()=>{
  function cladding(x,z,w,d,y,h,c){
   mass(g,rect(x,z,w,d),y,h,c,0,18,12,0xb6bdc1)
   for(let side=0;side<4;side++)g.local(x,z,side*PI/2,()=>{
    const L=side%2?d:w,R=(side%2?w:d)*.5
    const n=round((h-y)/.82),dy=(h-y)/n
    for(let i=0;i<n;i++){
     const a=y+i*dy
     g.quad([-L/2,a,R+.05],[L/2,a,R+.05],[L/2,a+dy,R+.34],[-L/2,a+dy,R+.34],c)
     g.box(0,a+dy-.05,R+.17,L,.10,.37,i%3===1?0xb8c1c7:0xcdd2d5)
    }
    for(let k=1,count=ceil(L/10);k<count;k++)g.box(L*(k/count-.5),(y+h)/2,R+.2,.045,h-y,.36,steel)
   })
  }
  // Facing the plaza the north wing steps up behind the white entry screen.
  mass(g,rect(-4,-24,40,62),0,13,WHITE,GLASS,11,9)
  cladding(-6,-28,36,55,5.6,20.3,zinc)
  cladding(-8,-24,28,40,20.3,23.1,steel)
  mass(g,rect(20,-21,10,54),0,6.1,WHITE,GLASS,11,7)
  cladding(20,-21,10,54,5.3,10.1,pale)
  for(const z of [-39,-2.8])cladding(23,z,4,18.4,0,5.3,pale)
  cladding(7.2,-43,17,17.7,10.1,15.2,zinc)
  mass(g,rect(-1,31,67,44),0,6,WHITE,GLASS,14,7)
  cladding(-1,31.25,73,45,5.2,13.1,zinc)
  mass(g,rect(-3,31,68,43),13.1,14.4,WHITE,GLASS,12,6)
  cladding(-3,31,68,43,14.4,18.3,zinc)
  cladding(-6,30,42,32,18.3,25.6,steel)
  for(const x of [-12,1]){
   g.pillar(x,30,25.6,.44,4.8,0x5a6269,4.8,24)
   g.pillar(x,30,26.04,.14,3.8,0x9ca5ac,3.8,24)
  }
  for(let i=0;i<4;i++)air(g,-5,-35+7*i,23.1,5,3)
  for(const [X,Z,theatre] of [[25,-21,false],[35.5,31,true]])g.local(X,Z,PI/2,()=>{
   const height=theatre?9.1:7.55
   if(theatre){
    g.box(0,2.59,-1.68,38,5.18,2.8,0x55585b)
    for(let i=-4;i<=4;i++)g.pillar(i*4.2,.27,0,5.25,.43,0xadb6be,.43,12)
   }
   const span=theatre?14:16
   awning(g,0,5.22,.32,span+1,2.37)
   g.panel(0,2.61,.14,span,5.06,WHITE,GLASS)
   for(let i=-4;i<=4;i++)g.box(span*i/8,2.63,.19,.15,5.18,.18,INK)
   for(let i=0;i<3;i++)g.box(0,.055+i*.105,1.37-i*.25,span+1.65,.11,3.9-i*.5,pale)
   textSign(g,r,theatre?0:10.2,height,.72,theatre?11.5:13.8,2,theatre?22:21)
   if(!theatre){
    for(const side of [-1,1]){
     const x=side*16.8
     g.box(x,.08,5.8,14.9,.15,6.4,0x759c9c)
     for(const z of [2.55,9.03])g.box(x,.13,z,15,.26,.24,TRIM)
     for(const s of [-1,1])g.box(x+7.42*s,.13,5.8,.24,.26,6.47,TRIM)
     plant(g,x,1.45,7.2,1.8)
     for(let j=0;j<18;j++)g.box(x+6.2*sin(j*7),.16,5.7+2.3*cos(j*2),.64,.016,.062,0xbcd5ce)
    }
   }
  })
 })
}

const builders={meilin,fashionhub:fashion,huangting:gym,quanle,kaiyuan,shunjing,crafts,yuehui,qilu,fengli,
  minghuwan:minghu,yongan,zhuplaza,caiyun,pearlhall:hall,longquan,sanlian,posttower:post,huier,lanshi,xinuer,huaneng}
const records=[
  {
    id:"fashionhub",
    poi:182,
    label:"国际时尚创意中心",
    title:"柒坊巷",
    x:-273.18,
    z:449.78,
    height:15.795,
    view:[-288.18,412.78,6.5,278,39,-64],
    description:"省府前街东侧的创意园区，步行街串联多组院落。",
    evidence:"范围取自园区用地，剔除手造中心后沿内部九片楼身布置。参考运营方方案示意推定灰砖、坡屋顶和店招，缺少实景立面测量。",
    photos:[],
    sources:["https://jntzcjj.jinan.gov.cn/cms_files/jcms1/web45/site/attach/0/471f24f96c794cc4b57dd3a5e05cb0b8.pdf?fileName=471f24f96c794cc4b57dd3a5e05cb0b8.pdf#page=3","https://www.jnmfc.cn/?a=index&c=Lists&m=home&tid=20"],
    remove:[],
    regions:[[8.6,7.1,65.7,22.3],[9.3,22.3,59.9,37.6],[-20.4,-166.1,27.4,-137.6],[-2.5,-137.6,28.3,-123.3],[8.0,-123.3,30.0,-94.8],[1.6,-90.0,32.8,-47.7],[3.7,-47.7,33.7,-33.7],[2.9,-33.7,86.0,-5.5],[-30.7,-71.9,-7.0,-41.5],[-25.0,-41.5,-5.9,-26.4],[-68.0,-161.9,-26.8,-131.7],[-66.0,-131.7,-49.9,-116.7],[-46.3,-140.6,-24.5,-127.4],[-45.6,-127.4,-12.0,-114.2],[-58.5,-86.6,-22.6,-72.4],[-58.5,-72.4,-29.9,-58.1],[-57.4,-58.1,-35.7,-29.6],[-55.3,-29.6,-5.1,-1.1],[-64.4,-115.0,-22.7,-91.1],[-52.5,14.2,-2.7,43.8],[-50.1,43.8,-25.6,73.4],[-47.3,73.4,-23.7,103.0],[-44.6,103.0,-22.1,132.6],[-41.8,132.6,-22.9,147.4]],
    outlines:[[[10.5,37.6],[17.3,37.5],[17.7,32.4],[54.2,29.0],[59.9,30.0],[58.5,20.9],[65.7,20.4],[64.7,11.4],[56.6,11.8],[54.6,7.1],[41.2,9.4],[39.8,16.6],[25.9,18.5],[24.9,11.4],[8.6,13.3]],[[-20.4,-163.3],[-19.4,-142.6],[-3.1,-143.2],[-2.2,-134.6],[7.6,-128.7],[10.0,-94.8],[30.0,-96.2],[25.6,-166.1]],[[1.6,-83.8],[4.8,-30.8],[2.9,-30.0],[4.0,-10.7],[15.1,-11.3],[15.5,-5.5],[86.0,-9.7],[84.6,-25.1],[34.4,-22.7],[30.2,-90.0],[5.2,-88.0]],[[-30.7,-60.1],[-29.7,-50.0],[-25.7,-51.0],[-23.9,-26.4],[-5.9,-27.4],[-8.9,-68.3],[-17.6,-71.9]],[[-68.0,-159.5],[-64.9,-116.7],[-49.9,-117.8],[-51.6,-144.9],[-26.8,-146.8],[-27.8,-161.9]],[[-46.3,-139.4],[-45.5,-124.5],[-30.9,-125.3],[-30.3,-114.2],[-12.0,-115.2],[-12.6,-126.8],[-24.4,-126.1],[-25.3,-140.6]],[[-58.5,-73.4],[-53.7,-7.7],[-46.6,-1.1],[-5.1,-3.5],[-6.1,-21.2],[-35.1,-19.8],[-38.0,-66.6],[-22.6,-77.6],[-29.4,-85.9],[-35.8,-81.8],[-39.5,-86.6]],[[-64.4,-114.4],[-63.8,-100.9],[-58.6,-101.3],[-57.6,-91.1],[-36.4,-91.1],[-36.6,-93.9],[-28.3,-94.9],[-22.7,-100.1],[-23.5,-109.6],[-49.1,-109.0],[-49.3,-115.0]],[[-52.5,17.8],[-40.5,147.4],[-24.5,145.6],[-22.1,126.7],[-27.7,42.3],[-2.7,29.6],[-3.4,14.2]]],
  },
  {
    id:"huangting",
    poi:185,
    label:"皇亭体育馆",
    title:"皇亭体育馆",
    x:627.84,
    z:406.4,
    height:19.8,
    view:[595.84,401.4,8.1,132,23,17],
    description:"泉城路东段的比赛馆。省志记载馆长 76 米、宽 58 米、高 19.8 米。",
    evidence:"省志提供主馆尺寸。体育局照片仅核对校舍的浅色窗间墙，主馆屋盖、外墙分格与附楼据改造报道及平面估计。",
    photos:["https://jnstyj.jinan.gov.cn/col122661/art/2026/art_122661_4783364.html"],
    sources:["https://shandong-chorography.org/database/g0/section/59/article/146/","https://news.e23.cn/jnnews/2023-05-08/2023050800270.html"],
    remove:[],
    regions:[[-72.3,-38.6,7.9,19.3],[17.6,-34.1,42.6,-5.4],[16.5,-5.4,74.4,37.5],[-14.4,-81.4,41.6,-63.5],[-15.0,-63.5,3.0,-45.5],[15.9,-51.8,45.2,-37.9]],
    outlines:[[[-72.3,9.6],[-65.9,9.7],[-66.1,17.5],[6.6,19.3],[7.9,-36.7],[-71.1,-38.6]],[[16.5,28.1],[19.4,32.5],[24.1,36.8],[29.8,37.5],[64.7,32.4],[69.6,28.9],[73.7,23.1],[74.4,1.3],[41.5,0.2],[42.6,-33.3],[18.6,-34.1]],[[-15.0,-46.1],[2.4,-45.5],[3.1,-65.7],[41.1,-64.5],[41.6,-79.6],[-13.8,-81.4]],[[15.9,-38.8],[44.8,-37.9],[45.2,-50.9],[16.3,-51.8]]],
  },
  {
    id:"quanle",
    poi:188,
    label:"泉乐坊",
    title:"泉乐坊",
    x:350.64,
    z:3.34,
    height:17.8,
    view:[353.64,9.34,7.3,292,38,-62],
    description:"沿街串起深色框架、错层白墙和室外楼梯的步行商业街。",
    evidence:"夜景和街景可见高位店招、深灰色首层、方形白色楼身与扶梯。六处体量沿底图分布，屋顶标高、楼梯位置为估算。",
    photos:["https://dp.pconline.com.cn/photo/2027251.html","https://baike.so.com/gallery/list?eid=6679179&ghid=first&pic_idx=1&sid=6893065"],
    sources:["https://jinan.dzwww.com/qcxw/201807/t20180711_16560893.htm"],
    remove:[],
    regions:[[-16.3,-145.5,11.3,-103.5],[-17.5,-101.4,12.4,-80.3],[-16.7,-78.8,4.4,-58.8],[-16.4,-3.4,31.9,100.9],[-21.3,-54.4,-3.0,-33.4],[-20.9,106.8,-10.1,143.9]],
    outlines:[[[-16.3,-145.4],[-16.2,-103.5],[11.3,-103.6],[11.1,-145.5]],[[-17.5,-80.4],[12.3,-80.3],[12.4,-101.2],[-17.4,-101.4]],[[-16.7,-58.8],[4.4,-58.8],[4.4,-78.8],[-16.7,-78.8]],[[-16.4,1.4],[-14.8,100.9],[27.3,100.3],[31.9,95.5],[30.4,7.2],[22.2,7.4],[22.2,2.5],[15.2,2.7],[15.1,-3.4],[-12.4,-3.0],[-12.4,1.4]],[[-21.3,-35.0],[-4.9,-33.4],[-3.0,-52.8],[-19.4,-54.4]],[[-20.9,143.8],[-10.3,143.9],[-10.1,106.9],[-20.7,106.8]]],
  },
  {
    id:"kaiyuan",
    poi:194,
    label:"开元广场",
    title:"开元广场",
    x:-671.09,
    z:9.39,
    height:21.3,
    view:[-687.09,9.39,8.7,184,21,-71],
    description:"沿趵突泉北路南北展开的长条商场，西面分布入口与玻璃连廊。",
    evidence:"照片可辨转角挑出玻璃、暗红色腰线和石材窗框。外墙分段与玻璃拱廊位置按平面估算。",
    photos:["https://www.jnkygc.cn/"],
    sources:[],
    remove:[608496931],
    regions:[[-32.7,-78.4,33.2,77.2]],
    outlines:[[[-32.7,77.2],[33.2,75.4],[30.5,-78.4],[-31.0,-77.8]]],
  },
  {
    id:"shunjing",
    poi:195,
    label:"舜井商厦",
    title:"舜井商厦",
    x:247.26,
    z:652.77,
    height:30,
    view:[253.26,622.77,12.3,174,24,143],
    description:"舜井街西侧，北部商业楼通过西侧楼身与南楼围合出内院。",
    evidence:"招标文件确认原南楼酒店装修项目，轮廓取自底图。沿街石材、玻璃、电梯间和广告位为推定，未找到可核实的外观图。",
    photos:[],
    sources:["https://www.lixiahg.cn/index.php?a=show&c=index&catid=37&id=25804&m=content","https://news.iqilu.com/shandong/shandonggedi/20171218/3783133.shtml"],
    remove:[621963250],
    regions:[[-30.3,-76.7,41.8,-45.8],[-41.8,-45.8,41.1,16.0],[-40.8,16.0,-11.4,31.5],[-31.5,31.5,34.4,62.3],[-25.3,62.3,31.1,77.8],[-23.6,77.8,26.4,93.2]],
    outlines:[[[-41.8,-32.4],[-40.6,26.4],[-31.7,25.4],[-30.3,59.1],[-25.3,59.6],[-25.3,63.9],[-23.3,69.8],[-23.6,85.8],[21.7,93.2],[34.4,51.4],[34.4,40.7],[-11.4,39.9],[-11.4,1.2],[0.5,1.5],[0.5,4.0],[30.0,4.5],[29.7,0.9],[39.6,1.2],[41.8,-69.3],[28.9,-76.7],[-11.9,-71.2],[-13.0,-76.4],[-30.3,-72.2],[-25.0,-32.4]]],
  },
  {
    id:"crafts",
    poi:196,
    label:"山东手造展示体验中心",
    title:"山东手造展示体验中心",
    x:-240.33,
    z:545.81,
    height:30,
    view:[-240.33,545.81,12.3,137,18,-19],
    description:"泉城路与省府前街交会处的手造展馆，入口由玻璃面和多彩装饰带构成。",
    evidence:"照片可见斜向玻璃、彩色条板、竖排列字及白色实墙。按照片比例重建，纹样为程序绘制。",
    photos:["https://jinan.dzwww.com/xinwenzhutu/ztjj/202305/t20230523_11999279.html","https://www.sdxc.gov.cn/rdtj/202209/t20220919_10831548.htm"],
    sources:["https://www.lixiahg.cn/index.php?a=show&c=index&catid=37&id=28499&m=content"],
    remove:[571698793],
    regions:[[-16.0,-67.0,23.2,-52.8],[-26.1,-52.8,33.4,-38.6],[-43.4,-38.6,35.8,-10.2],[-41.6,-10.2,38.2,18.2],[-39.6,18.2,39.4,32.4],[-37.2,32.4,40.7,46.6],[-28.9,46.6,41.1,60.8]],
    outlines:[[[-43.4,-36.9],[-39.3,21.8],[-33.3,21.3],[-32.9,29.4],[-37.2,32.8],[-37.2,39.5],[-34.3,43.8],[-29.1,45.7],[-26.0,60.8],[41.1,52.0],[32.3,-50.8],[23.7,-49.3],[21.3,-67.0],[-15.1,-63.7],[-16.6,-45.0],[-27.1,-37.9]]],
  },
  {
    id:"yuehui",
    poi:197,
    label:"沃尔玛购物中心 悦荟广场",
    title:"泉城里 XiNCC",
    x:-616.93,
    z:573.44,
    height:23.5,
    view:[-616.93,573.44,9.6,151,21,-19],
    description:"旧悦荟广场已改造为泉城里，保留底图旧名方便检索。",
    evidence:"新外观照片显示白墙上散布彩色矩形板，正中为大屏和横向标识。未沿用已撤场商户的门头。",
    photos:["https://sd.ifeng.com/c/8bokf83ifFH"],
    sources:["https://www.sohu.com/a/696051711_120778465"],
    remove:[189013574],
    regions:[[-46.3,-51.8,40.9,-22.2],[-44.5,-22.2,43.3,7.4],[-42.1,7.4,45.7,37.0],[-39.6,37.0,46.3,51.8]],
    outlines:[[[-46.3,-45.0],[-38.4,51.8],[46.3,45.0],[38.5,-51.8]]],
  },
  {
    id:"qilu",
    poi:199,
    label:"齐鲁国际大厦（济南百货大楼）",
    title:"齐鲁国际大厦",
    x:172.31,
    z:676.28,
    height:34.975,
    view:[172.31,633.28,14.3,138,18,-146],
    description:"百货大楼旧址所在的齐鲁国际大厦，西北转角有大型弧形显示屏。",
    evidence:"照片可见圆角玻璃、浅金窗格和上下两层广告位。弧面半径、高度及南部附楼层数为估计。",
    photos:["https://www.hwato.cn/index.php/News/view/id/1243.html"],
    sources:["https://www.amap.com/place/B02130234F"],
    remove:[621963252],
    regions:[[-8.9,-96.8,34.4,-81.3],[-24.2,-81.3,36.0,-65.7],[-33.5,-65.7,3.7,-34.6],[-30.8,-34.6,2.5,-19.0],[-28.9,-19.0,2.4,-3.4],[-26.9,-3.4,4.6,12.1],[-25.0,12.1,6.8,27.7],[-23.1,27.7,33.9,43.3],[-21.1,43.3,35.8,58.8],[-19.2,58.8,37.7,74.4],[-8.3,74.4,39.2,90.0]],
    outlines:[[[-33.5,-56.5],[-19.0,60.4],[-16.5,61.9],[-6.3,77.4],[-1.6,80.8],[11.1,82.7],[13.3,90.0],[39.2,86.8],[33.2,38.2],[8.7,41.8],[1.6,-9.3],[3.8,-67.5],[36.0,-70.1],[32.3,-96.8],[-8.9,-90.9],[-7.3,-76.7],[-17.1,-73.5],[-24.1,-67.9],[-25.0,-56.8]]],
  },
  {
    id:"fengli",
    poi:204,
    label:"丰利商厦",
    title:"丰利大厦",
    x:-481.9,
    z:727.28,
    height:23.975,
    view:[-481.9,727.28,9.8,131,23,-156],
    description:"泉城路南侧商厦，北面凹进，转角立有竖式铭牌。",
    evidence:"同名丰利大厦租赁照片显示灰褐色墙面、纵向玻璃窗和红字标牌。门牌对应关系及后侧细节尚待现场核实。",
    photos:["https://jn.sydc.anjuke.com/shangban/loupan/l3466393808994818/?leaseType=1"],
    sources:[],
    remove:[571879306],
    regions:[[-48.7,-39.6,-16.5,-25.2],[23.8,-27.8,45.2,-25.2],[-47.4,-25.2,47.0,-10.7],[-45.6,-10.7,48.8,3.7],[-43.8,3.7,50.6,18.2],[-42.0,18.2,51.7,32.7]],
    outlines:[[[-48.7,-35.9],[-40.3,31.4],[2.2,26.1],[6.2,32.7],[51.7,27.0],[44.9,-27.8],[-15.9,-20.3],[-18.3,-39.6]]],
  },
  {
    id:"minghuwan",
    poi:206,
    label:"明湖湾",
    title:"明湖湾",
    x:-659.78,
    z:-115.37,
    height:18.9,
    view:[-659.78,-115.37,7.7,133,21,-138],
    description:"开元广场北侧商场，屋顶以金属格栅衬托红色招牌。",
    evidence:"照片核对了深色网格、暖灰色分段墙体与红色店铺带，标牌朝向与屋顶设备为估算。",
    photos:["https://jn.jiwu.com/loupan/54341.html","https://jn.jiwu.com/loupan/54341.html"],
    sources:["https://www.jncq.com/project_info.aspx?cateid=70&productsid=1156"],
    remove:[608496928],
    regions:[[26.1,-32.7,38.7,-21.7],[-29.0,-35.5,25.0,-21.7],[-41.8,-21.7,39.7,33.4]],
    outlines:[[[-41.8,-19.1],[-40.9,33.3],[-27.2,33.1],[-27.3,23.0],[-16.1,22.8],[-15.9,31.5],[-3.6,31.3],[-3.6,33.4],[39.7,32.6],[38.5,-32.7],[30.0,-32.6],[25.9,-21.3],[20.3,-23.3],[20.1,-35.5],[-29.0,-34.7],[-28.8,-19.3]]],
  },
  {
    id:"yongan",
    poi:207,
    label:"永安大厦",
    title:"永安大厦",
    x:-271.47,
    z:697.96,
    height:70,
    view:[-271.47,697.96,28.7,163,21,-146],
    description:"临近榜棚街的办公楼，弧形玻璃门厅上方有高挑的出檐。",
    evidence:"楼宇资料给出 17 层、70 米。照片核对蓝灰玻璃翼楼、主楼竖框、弧窗和方形顶盖，进深按轮廓估计。",
    photos:["https://www.jnyads.cn/","https://www.jnyads.cn/"],
    sources:[],
    remove:[571879311],
    regions:[[-41.8,-36.4,36.0,-21.9],[-41.3,-21.9,38.1,-7.3],[-39.8,-7.3,40.3,7.2],[-38.2,7.2,43.0,36.3]],
    outlines:[[[-41.8,-26.0],[-35.1,36.3],[43.0,25.5],[33.8,-36.4]]],
  },
  {
    id:"zhuplaza",
    poi:209,
    label:"珍珠泉大厦",
    title:"珍珠泉大厦",
    x:185.06,
    z:499.0,
    height:31.5,
    view:[185.06,499.0,12.9,131,19,-29],
    description:"曾为贵和商厦所在楼宇，圆角入口连接两侧石材立面。",
    evidence:"参照 2024 年报道中的圆柱角、粉褐墙、窄窗、深色雨棚及顶端格架。橱窗与近年营业状态未能逐项核实。",
    photos:["https://www.culturechina.cn/m/244913.html","https://www.culturechina.cn/m/244913.html"],
    sources:["https://finance.sina.cn/2024-02-07/detail-inahecmr5665394.d.html"],
    remove:[443816458],
    regions:[[-38.8,-35.8,35.2,-21.3],[-40.9,-21.3,37.2,-6.7],[-39.2,-6.7,39.2,7.8],[-36.8,7.8,40.4,22.3],[-34.3,22.3,38.9,36.9]],
    outlines:[[[-40.9,-16.8],[-32.7,32.1],[-27.4,36.9],[38.8,22.9],[40.4,16.4],[33.6,-32.7],[27.1,-35.8],[-37.7,-23.8]]],
  },
  {
    id:"caiyun",
    poi:214,
    label:"彩云大厦",
    title:"彩云大厦",
    x:-381.62,
    z:698.79,
    height:51,
    view:[-381.62,698.79,20.9,139,20,150],
    description:"泉城路与榜棚街交会处，圆角广告屏上方为浅色楼身。",
    evidence:"公开项目列至地上十三层。大屏实景可辨暗红竖格、弧形转角与上层方窗，按商业层及办公层推算高度。",
    photos:["https://www.tcxmedia.com/zmtzy?id=191","https://www.tcxmedia.com/zmtzy?id=191"],
    sources:["https://www.jncq.com/project_info.aspx?cateid=70&productsid=37200"],
    remove:[571879310],
    regions:[[-37.2,-29.4,34.5,0.6],[-35.4,0.6,36.7,30.5]],
    outlines:[[[-37.2,-20.2],[-32.7,30.5],[-12.6,27.6],[-12.6,23.0],[17.9,18.4],[19.1,28.4],[36.7,26.3],[32.5,-23.6],[23.3,-29.4]]],
  },
  {
    id:"pearlhall",
    poi:215,
    label:"珍珠泉礼堂",
    title:"人民会堂",
    x:15.42,
    z:412.94,
    height:17.9,
    view:[8.42,406.94,7.3,110,15,-75],
    description:"珍珠泉院内的人民会堂。台阶前的红柱、石塔与深色瓦顶构成入口。",
    evidence:"以人民会堂正立面照片核对两侧八角塔、四根红柱、横匾及浮雕带。东西向礼堂和南北两翼按重合轮廓合并，立面朝向和高度为估计。",
    photos:["https://www.thepaper.cn/newsDetail_forward_32272439"],
    sources:[],
    remove:[40970800,1236956216],
    regions:[[-26.3,-47.6,-7.9,-32.5],[-25.2,-32.5,41.9,-2.5],[-22.7,-2.5,42.9,12.5],[-21.4,12.5,0.9,42.5],[-18.9,42.5,1.1,57.5]],
    outlines:[[[-26.3,-46.3],[-17.6,57.5],[-0.1,56.1],[-1.2,45.1],[1.1,44.8],[-0.6,23.1],[-3.1,23.4],[-4.1,12.6],[29.6,10.3],[29.2,2.9],[39.6,2.6],[42.2,3.4],[42.9,1.0],[41.1,-0.2],[40.3,-16.8],[41.8,-17.8],[41.9,-19.3],[41.0,-20.5],[39.3,-20.5],[38.5,-19.2],[27.9,-18.8],[27.4,-26.2],[-7.1,-23.8],[-9.2,-47.6]]],
  },
  {
    id:"longquan",
    poi:217,
    label:"龙泉商城",
    title:"龙泉商城",
    x:-556.75,
    z:781.45,
    height:28.795,
    view:[-556.75,781.45,11.8,131,30,41],
    description:"位于狮子口街的综合商业楼，沿街底层商铺上方为多层楼身。",
    evidence:"住宿登记可定位二楼。平面和高度参考底图与 CMAB，街廊、窗列、沿街店铺和雨棚按邻近建筑推定。",
    photos:[],
    sources:["https://hotels.ctrip.com/hotels/125122995.html"],
    remove:[571879304],
    regions:[[-32.7,-33.1,27.6,-16.4],[-31.9,-16.4,30.1,0.4],[-29.6,0.4,32.5,17.1],[-27.3,17.1,33.1,33.8]],
    outlines:[[[-32.7,-22.2],[-25.0,33.8],[33.1,21.2],[25.1,-33.1]]],
  },
  {
    id:"sanlian",
    poi:220,
    label:"三联商厦",
    title:"三联商厦",
    x:-714.5,
    z:553.82,
    height:77,
    view:[-714.5,553.82,33.5,176,19,-55],
    description:"趵突泉北路东侧的高层商厦，白色条窗立面朝向西侧护城河。",
    evidence:"可查到十八层的地址记录。街景中白色高楼有横向连续窗、竖向深槽和下部大屏，按图估计总高及层距。",
    photos:["https://www.klook.com/en-US/hotels/detail/948635-/"],
    sources:["https://m.antpedia.com/index.php?cid=151427&r=site%2Finstrument-contract-detail"],
    remove:[258745404],
    regions:[[-19.3,-38.6,19.3,38.6]],
    outlines:[[[-19.3,-38.1],[-18.3,38.6],[19.3,38.1],[18.3,-38.6]]],
  },
  {
    id:"posttower",
    poi:221,
    label:"山东邮政大厦",
    title:"山东邮政大厦",
    x:-465.7,
    z:825.93,
    height:42.5,
    view:[-465.7,825.93,17.4,124,17,25],
    description:"黑虎泉西路北侧的邮政办公楼，隔河与泉城广场相望。",
    evidence:"参照改造前的水平窗带、通高玻璃中段、出挑檐口和西侧竖排文字。2026 年修缮期间的围挡未建模。",
    photos:["https://news.e23.cn/jnnews/2026-04-14/2026041400088.html","https://sd.sina.com.cn/news/2017-06-23/detail-ifyhmtek7697647.shtml"],
    sources:["https://www.chinapost.com.cn/cn/report/1911/0060-1.htm"],
    remove:[443984772],
    regions:[[-41.2,-18.7,41.1,18.6]],
    outlines:[[[-41.2,-15.0],[-39.8,18.6],[41.1,15.2],[39.6,-18.7]]],
  },
  {
    id:"huier",
    poi:223,
    label:"惠尔商厦",
    title:"惠尔商厦",
    x:-566.22,
    z:724.12,
    height:23.995,
    view:[-566.22,724.12,9.8,108,26,-153],
    description:"泉城路西段的商业楼，店铺沿北面展开，南面分段退让。",
    evidence:"公开招商资料确认三、四层面积。轮廓取自底图，玻璃展示面、横向灯带、遮阳板和门头为推定。",
    photos:[],
    sources:["https://www.amap.com/place/B0213057NJ","https://www.arrbid.com/cqjydetail/2026-162735C2CE78421EB6C59B3EA726C42F.html"],
    remove:[571879305],
    regions:[[-27.6,-29.7,26.2,-14.3],[-27.1,-14.3,28.3,1.1],[-25.9,1.1,30.2,16.5],[-24.7,16.5,25.2,31.8]],
    outlines:[[[-27.6,-20.3],[-23.6,31.8],[7.3,26.0],[6.1,19.9],[30.2,15.6],[24.1,-29.7]]],
  },
  {
    id:"lanshi",
    poi:233,
    label:"蓝石大厦",
    title:"蓝石大厦",
    x:-704.79,
    z:342.17,
    height:21,
    view:[-705.79,333.17,8.6,130,24,-74],
    description:"趵突泉北路的折形楼身，长翼南伸，面向五龙潭。",
    evidence:"据整栋房源所述五层与露台信息，按底图近似楼高。外墙石材、玻璃分隔与入口位置为推定。",
    photos:[],
    sources:["https://www.dhsydc.com/xiezilou/show.php?itemid=38","https://www.sdaeu.edu.cn/rwxy/info/1056/2300.htm"],
    remove:[571698782],
    regions:[[-23.0,-40.1,17.4,-9.2],[-8.3,-9.2,14.4,6.3],[-10.1,6.3,12.7,21.8],[-10.4,21.8,10.9,37.3],[-10.0,37.3,9.2,52.8]],
    outlines:[[[-23.0,-20.0],[-5.6,-18.1],[-10.4,24.7],[-7.1,25.0],[-10.0,50.8],[7.5,52.8],[17.4,-35.9],[-20.8,-40.1]]],
  },
  {
    id:"xinuer",
    poi:234,
    label:"新郎希努尔大厦",
    title:"百味食谷",
    x:260.59,
    z:480.2,
    height:51.485,
    view:[260.59,480.2,21.1,135,19,32],
    description:"新郎希努尔大厦南面为更新后的 Q77 美食广场，东端有弧面大屏。",
    evidence:"2025 年改造实景可见菱格墙面、转角屏、上部浅色竖窗。酒店塔楼进深和被遮挡楼层为估计。",
    photos:["https://news.e23.cn/jnnews/2025-12-02/2025C0200178.html","https://news.e23.cn/jnnews/2025-12-02/2025C0200178.html"],
    sources:["https://news.e23.cn/jnnews/2025-12-02/2025C0200178.html","https://m.huazhu.com/Hotel/Detail/9017872"],
    remove:[888946720],
    regions:[[-32.3,-22.4,26.4,-7.4],[-31.3,-7.4,28.5,7.6],[-29.2,7.6,30.3,22.7]],
    outlines:[[[-32.3,-14.5],[-27.4,19.8],[11.1,14.4],[12.3,22.7],[30.3,20.1],[24.2,-22.4]]],
  },
  {
    id:"huaneng",
    poi:264,
    label:"华能大厦",
    title:"华能大厦",
    x:525.99,
    z:448.2,
    height:66,
    view:[525.99,448.2,27.1,145,18,29],
    description:"泉城路北侧的酒店楼宇，双段楼身错位，顶部有天线。",
    evidence:"酒店资料图可见浅色墙身、青灰横向条窗、深色底座与中央天线。按照片比例推定层高及屋面。",
    photos:["https://www.xjlxw.com/hbdq/sdly/jdzs/sxjjd/2010-09-18/7904.html"],
    sources:["https://m.ctrip.com/html5/hotel/hoteldetail/133483242.html"],
    remove:[1136182448],
    regions:[[-28.4,-12.4,22.0,1.6],[-25.4,1.6,21.9,15.5]],
    outlines:[[[-28.4,-5.3],[-26.2,0.4],[-23.4,4.7],[-7.4,5.1],[-7.7,14.3],[-6.8,15.2],[21.2,15.5],[21.9,13.9],[22.0,-11.8],[-28.2,-12.4]]],
  },
  {
    id:'meilin',poi:532,label:'济南韩美林艺术馆',title:'济南韩美林艺术馆',
    x:104.9,z:993.54,height:26.18,view:[104.9,993.54,2.9,133,8.5,99],
    plants:[[61,-35,6.3],[60,-27,5.8],[57,-5,6.4],[56,1,5.4],[63,25,6.25],[62,32,5.86],[61,39,6.35],[60,46,5.72]],
    description:'北侧为韩美林艺术馆，南侧衔接济南剧院。东侧有横向金属板、玻璃入口和浅水池。',
    evidence:'参照 2025 年 4 月组照。两处建筑共用地图外轮廓，地块只有西缘在游览边界内。高度、分界、机房及水景范围由照片估计。',
    photos:['https://news.e23.cn/jnnews/2025-04-22/2025042200167.html'],
    sources:['https://www.bjwmb.gov.cn/wmdt/tzq/10089225.html'],
    remove:[258743280],regions:[[-18,6,64,67],[-1,-53,59,18]],outlines:[]
  },
]
export const retail=Object.fromEntries(records.map(r=>{
  const {outlines,title,id,...meta}=r
  if(id==='pearlhall')meta.stepAxis=outlines[0].slice(0,2)
  return [id,{...meta,angle:0,build:g=>builders[id](g,r,outlines)}]
}))
