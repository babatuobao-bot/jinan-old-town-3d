// Each centreline has its original bends, including those of the zigzag
// walks. Profile, width and spans are interpreted in audit/bridges.md.
import axes from '../data/crossings.json' with {type:'json'}
const {sin,cos,PI,atan2,hypot}=Math
const lake='https://www.meipian.cn/21gutb32'
const moat='https://ql1d.com/general/26278081.html'
// Width, rise above landing, spans, side treatment, photo ordinal (zero-based).
const profiles={
 玉带桥:[4.2,3.55,3,'pierced',81], 南丰桥:[5.8,3.48,3,'screen',32],
 鹊华桥:[5.4,3.81,5,'pierced',47], 幼安桥:[5,1.2,1,'low',92],
 芙蓉桥:[2.8,1.61,5,'beam',26],百花桥:[5,1.94,3,'beam',45],
 柳烟桥:[2.25,.16,9,'plank',23],秋柳桥:[3.6,2.76,3,'mixed',10],
 正谊桥:[4.2,3.41,1,'stairs',6],北池桥:[3.3,3.37,1,'stairs',29],
 烟波桥:[3.8,2.02,1,'pierced',71],凝雪桥:[4.6,.86,3,'lowBeam',18],
 芦花桥:[3.6,1.79,1,'pierced',43],玉涵桥:[4.1,1.75,1,'screen',94],
 竹韵桥:[3.4,.73,1,'low',17],藕香桥:[3.35,1.4,1,'screen',40],
 兰青桥:[3,.61,1,'low',16],湖西桥:[3.4,1.41,1,'pierced',73],
 双桥:[3.1,.45,1,'flat',78],湖居桥:[2.2,.79,1,'stairs',61],
 青龙桥:[8.6,.94,3,'road',9],南门桥:[10,1.16,3,'road',17],
 周公祠桥:[10.8,1.15,1,'road',30],东门桥:[12.2,.98,1,'road',4],
 白石桥:[3.1,2.65,1,'steel',10],琵琶桥:[3.02,2.1,1,'pierced',15],
 对波桥:[3.5,2.24,1,'pierced'],玛瑙桥:[3.3,1.9,1,'screen'],
 九女桥:[3.6,2.32,1,'pierced'],齐鲁桥:[4.6,1.9,1,'pierced'],
 曲桥:[1.75,.14,8,'flat'],九角桥:[1.85,.16,14,'flat'],
 北石板桥:[2.6,.29,4,'flat'],枫溪桥:[4.1,.65,1,'low'],
 大板桥:[3.75,.28,1,'flat'],小板桥:[2.25,.15,1,'flat']
}
const descriptions={pierced:'弧形石拱和镂空石栏',screen:'石拱和整板栏心',beam:'分孔梁桥和抬高的中跨',mixed:'方形中孔、侧拱与石栏',low:'低矮石缘和缓坡拱面',lowBeam:'两排墩柱支撑的浅坡桥面',plank:'多孔条石平桥',flat:'平板桥面与分段石栏',steel:'红褐色单拱钢桥及斜撑',road:'机动车道、侧缘人行步道和桥墩',stairs:'高拱、石栏和台阶'}
function trace(p){
 const s=[0]
 for(let i=1;i<p.length;i++)s.push(s[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
 const length=s.at(-1)
 function at(u){
  let k=1
  while(k<p.length-1&&s[k]<u)k++
  const [x,z]=p[k-1],dx=p[k][0]-x,dz=p[k][1]-z
  const f=(u-s[k-1])/(s[k]-s[k-1])
  return [x+f*dx,z+f*dz,-atan2(dz,dx)]
 }
 return {at,s,length}
}
function create(g,path,cx,cz,[width,rise,count,style]){
 const {at,s,length:L}=trace(path)
 const road=style==='road',steel=style==='steel',low=['low','lowBeam','plank'].includes(style)
 const beam=['beam','flat','plank','road','lowBeam'].includes(style)
 const stairs=style==='stairs',r=width*.5,foot=steel?0x54291f:0x8e8a80
 const side=steel?0x80352b:0xc4bfb2,edge=steel?0xba6438:0xdcd8ce
 const surface=road?0x645f5d:steel?0x86604d:0xb4aea1
 const slope=u=>Math.min(1,u/(L*.38),(L-u)/(L*.38))
 const land=beam||stairs?.61:.52
 const deck=u=>land+rise*(stairs||style==='beam'?slope(u):sin(PI*u/L))
 const h=low?.22:road?1.22:.97
 const step=.135
 const endWall=width*.5-.112
 const line=(a,b,f)=>{
  if(b-a<.001)return
  const [x,z,angle]=at((a+b)*.5)
  g.local(x-cx,z-cz,angle,()=>f((b-a)*.502))
 }
 function rail(a,b,z,H,A,B,w,color,texture=0){
  g.quad([-w,A+a,z],[w,B+a,z],[w,B+b,z],[-w,A+b,z],color,texture)
 }
 const arch=(u)=>{
  const t=u/L*count,i=Math.min(count-1,Math.floor(t)),v=Math.max(0,1-(2*(t-i)-1)**2)
  const flat=beam||style==='mixed'&&i===1
  return Math.max(.055,Math.min(deck(u)-.32,(deck((i+.5)*L/count)-.39)*(flat?.95:Math.sqrt(v))))
 }
 const splits=[...s]
 for(let k=0;k<count;k++){
  const m=Math.max(5,Math.ceil(L/count/(stairs?.39:road?2.4:1.11)))
  for(let j=0;j<=m;j++)splits.push(L*(k+j/m)/count)
 }
 splits.sort((a,b)=>a-b)
 for(let j=1;j<splits.length;j++){
  const a=splits[j-1],b=splits[j]
  line(a,b,w=>{
   const A=deck(a),B=deck(b),lo=arch(a),hi=arch(b),S=stairs?Math.max(A,B):0
   const surfaceQuad=(z,Z,y1,y2,color,t=0)=>{
    g.quad([-w,y1,z],[w,y2,z],[w,y2,Z],[-w,y1,Z],color,t,0,0,Math.min(1,w),1)
   }
   surfaceQuad(-r,r,lo,hi,0x595649)
   surfaceQuad(r,-r,S||A,S||B,surface,road?0:7)
   if(stairs&&Math.abs(A-B)>.001){
    const x=A<B?-w:w
    g.quad([x,Math.min(A,B)-.035,-r],[x,Math.min(A,B)-.035,r],[x,S,r],[x,S,-r],side)
   }
   for(const sign of [-1,1]){
    const z=sign*r,lip=sign*(r+.035)
    g.quad([-w,lo,z],[w,hi,z],[w,B,z],[-w,A,z],foot,steel?0:2)
    rail(-.14,.023,lip,h,A,B,w,side)
    rail(-.115,-.082,sign*(r+.045),h,A,B,w,0xf1cf86,13)
    g.quad([-w,lo,lip],[w,hi,lip],[w,hi+.145,lip],[-w,lo+.145,lip],side)
    if(road){
     const curb=sign*(r-.95)
     surfaceQuad(curb,z,A+.112,B+.112,side,7)
     rail(0,.112,curb,h,A,B,w,foot)
     if(j%2)surfaceQuad(sign*.055,sign*.099,A+.012,B+.012,0xecdba2)
    }
   }
  })
 }
 for(let i=0;i<=count;i++){
  const u=L*i/count,[x,z,a]=at(u),P=deck(u)
  const end=i===0||i===count,H=end?P:beam?Math.min(P-.04,Math.max(arch(u-.01),arch(u+.01))+.17):Math.min(.68,P*.8)
  g.local(x-cx,z-cz,a,()=>{
   if(!end&&['plank','beam','flat'].includes(style)){
    for(const sign of [-1,1])g.box(0,H*.5,sign*(r-.41),.38,H,.38,foot,2)
    g.box(0,H-.145,0,.58,.29,width-.09,foot)
   }else g.box(0,H*.5,0,end?.7:road?1.15:.59,H,width+.035,foot,2)
   if(end)for(let k=0;k<4;k++){
    const Y=(4-k)*P/4
    g.box((i?1:-1)*(.39+k*.27),Y*.5,0,.29,Y,width,side,7)
   }
  })
 }
 const parts=[...s]
 for(let j=1;j<parts.length;j++){
  const head=parts[j-1],size=parts[j]-head
  const n=Math.ceil(size/(road?2.65:1.83))
  for(let k=0;k<n;k++){
   const a=head+size*k/n,b=head+size*(k+1)/n,A=deck(a),B=deck(b)
   for(const sign of [-1,1]){
    const z=sign*endWall
    line(a,b,w=>{
     for(const y of low?[.104]:[.21,h-.055]){
      const t=y+(road?.117:0),d=low?.219:.127
      for(const v of [-.066,.066])rail(t-d/2,t+d/2,z+v,h,A,B,w,side)
      g.quad([-w,A+t+d/2,z+.066],[w,B+t+d/2,z+.066],[w,B+t+d/2,z-.066],[-w,A+t+d/2,z-.066],edge)
     }
     if(low)return
     if(style==='screen'||style==='stairs'||style==='mixed'){
      rail(.29,h-.13,z,h,A,B,w,side,2)
      rail(.36,h-.2,z+sign*.015,h,A,B,w*.82,edge)
     }else if(steel){
      for(const f of [-1,1])g.quad([-w,A+.54-.32*f,z],[w,B+.54+.32*f,z],[w,B+.6+.32*f,z],[-w,A+.6-.32*f,z],side)
     }else for(const f of [-.5,0,.5])g.box(w*f,A+(B-A)*(f+1)*.5+.55+(road?.12:0),z,.075,.66,.085,side)
    })
    if(!low){
     for(const u of a===0?[a,b]:[b]){
      const [x,Z,θ]=at(u),Y=deck(u)+(road?.112:0)
      g.local(x-cx,Z-cz,θ,()=>{
       g.box(0,Y+h*.54,z,.172,h*1.08,.17,side)
       g.box(0,Y+h+.1,z,.209,.101,.212,edge,0,.141,.14)
      })
     }
    }
   }
  }
 }
}
export const bridges={}
for(const [label,profile] of Object.entries(profiles)){
 const ways=axes[label],{length,at}=trace(ways[0][1])
 const [x,z,a]=at(length*.5),[width,rise,count,style,ref]=profile
 const side=ways[0][1].length>5||style==='plank',road=style==='road'
 const source=['青龙桥','南门桥','周公祠桥','东门桥','白石桥','琵琶桥'].includes(label)?moat:lake
 const evidence=descriptions[style]+'。'+(ref?'参照实拍判断桥面、栏板与支承形式。':'按地图路径和相邻桥型推定。')+'宽度、桥高及细部均为估计。'
 const id='span'+ways[0][0]
 bridges[id]={label,x,z,angle:0,regions:[],axis:ways.map(v=>v[0]),evidence,photos:ref?[source]:[],imageNo:ref,
  height:0,description:'地图桥轴长约 '+length.toFixed(1)+' 米。'+evidence,
  view:[x,z,rise*.62+.8,Math.max(13,1.14*length),side?39:road?20:13,a*180/PI+19],
  build:g=>{for(const [,points] of ways)create(g,points,x,z,profile)}}
}

// The peak includes the highest post cap on each fitted curve.
const top={"span482251976":5.188269,"span194423756":5.1205,"span577934808":5.441618,"span576692214":1.9335,"span412601759":3.3405,"span578320990":3.6705,"span412601763":0.982817,"span578320962":4.4005,"span578320942":5.1405,"span412601760":5.1005,"span577161522":3.6605,"span578320996":1.6835,"span189553004":3.4305,"span576692288":3.372688,"span578321002":1.45607,"span578321006":3.0405,"span578321000":1.3435,"span577161524":3.0505,"span577161551":2.169218,"span578320977":2.5205,"span31781500":3.0325,"span31781496":3.2525,"span194568889":3.2425,"span581742889":3.065355,"span31781498":4.271179,"span31781494":3.7405,"span188632940":3.879945,"span549743017":3.532395,"span217505944":3.947791,"span412601761":3.5405,"span571837648":1.8705,"span598343917":1.890493,"span412601762":2.020434,"span837032101":1.367203,"span558231801":1.996796,"span598109295":1.8805}
for(const [id,h] of Object.entries(top))bridges[id].height=h

// Two waterfront platforms are tagged as buildings. Their walking surfaces
// should not be extruded into opaque, six-metre-tall walls.
for(const [id,label,x,z,deg,w,d] of [[595422340,'亲水平台',1059.35,-66.14,-100.31,86.9,12.3],[595422343,'麻将平台',1044.01,286.79,-17.55,9.8,9.6]]){
 const angle=deg*PI/180
 bridges['deck'+id]={label,x,z,angle,regions:[[-w/2,-d/2,w/2,d/2]],remove:[id],height:2.17,
  view:[x,z,1.05,Math.max(16,w*.97),31,deg+25],description:'沿东护城河的平台边界取自地图。铺板、护栏、坐凳和标高为估计。',
  build:g=>{
   g.box(0,.36,0,w,.72,d,0x998d7c,2)
   for(let i=0;i<Math.floor(d/.19);i++){
    const step=d/Math.floor(d/.19)
    g.box(0,.749,-d/2+(i+.5)*step,w,.087,step-.007,i%2?0x9e7955:0xa7815e)
   }
   for(const side of [-1,1]){
    const n=Math.ceil(w/2.4),offset=(d*.5-.21)*side
    for(let i=0;i<=n;i++){
     const u=(i/n-.5)*w*.986
     if(side<0&&Math.abs(u)<2.25)continue
     g.box(u,1.42,offset,.183,1.27,.18,0x665142)
     g.box(u,2.102,offset,.238,.136,.239,0x998577,0,.139,.136)
     if(i&&!(side<0&&u>2&&u-w/n<=2.25))for(const y of [1.23,1.86])g.box(u-w*.493/n,y,offset,w*.986/n,.124,.11,0x665142)
    }
   }
   for(let i=-w/2+2;i<w/2-1;i+=5){
    g.box(i,1.2,2,1.97,.112,.5,0x78543e)
    for(const s of [-1,1])g.box(i+s*.8,1,2,.156,.48,.42,0x4a4841)
   }
  }}
}
