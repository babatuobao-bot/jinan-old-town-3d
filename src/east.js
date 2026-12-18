// Local metres, Y up. Pool stencils and sightlines are recorded in audit/east.md.
const {PI,cos,sin,abs,hypot}=Math
const tile=1,stone=2,screen=6,pave=7,lit=13
const grey=0x908c80, pale=0xc5bfad, dark=0x484749, chalk=0xe5e0d5
const roof=0x56575c, wood=0x612519, brown=0x422822
export const east={
 heihu:{
  label:'黑虎泉',x:750.734,z:871.982,angle:PI+.227,regions:[[-10,-15,10,7.6]],
  height:7.215,description:'护城河南岸的泉水经暗道从三只石雕兽口涌入方池，池壁上方题有“黑虎嘯月”。',
  build:heihu
 },
 baishi:{
  label:'白石泉',x:808.633,z:844.643,angle:0,regions:[[-10,-5,9,5]],
  height:2.2,description:'解放阁南侧的泉池紧邻护城河。白色山石环绕池岸，泉水从石隙间冒出。',
  build:baishi
 },
 qifeng:{
  label:'起凤桥',x:-96.241,z:230.331,angle:-.063,regions:[[-7,-7,7,7]],
  height:5.1,description:'起凤桥街的青石小桥跨过一渠泉水。桥南的月亮门题有“起凤”二字，门下水流向北。',
  build:qifeng
 }
}

function rng(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
function tint(c,v){
 return [16,8,0].reduce((sum,k)=>sum|(Math.min(255,Math.round((c>>k&255)*v))<<k),0)
}
// A ringed solid with irregular control sections for limestone and weathered relief.
export function round(g,x,y,z,a,b,c,color,n=8,m=5,rnd=null){
 const at=(i,j)=>{
  const u=2*PI*i/n+(rnd?.()||0)*.24,v=PI*(j/m-.5)
  const radius=cos(v)*(rnd ? .72+rnd()*.45:1)
  return [x+a*radius*cos(u),y+b*(sin(v)+(rnd?(rnd()-.5)*cos(v)*.27:0)),z+c*radius*sin(u)]
 }
 let prev
 for(let j=1;j<m;j++){
  const next=Array.from({length:n},(_,i)=>at(i,j))
  for(let i=0;i<n;i++){
   const k=(i+1)%n,col=rnd?tint(color,.88+rnd()*.22):color
   if(prev)g.quad(prev[k],prev[i],next[i],next[k],col)
   else g.triangle(next[i],next[k],[x,y-b,z],col)
   if(j===m-1)g.triangle(next[k],next[i],[x,y+b,z],col)
  }
  prev=next
 }
}
// Frame a detail along an XZ segment.
function along(g,a,b,fn){
 const dx=b[0]-a[0],dz=b[1]-a[1]
 g.local((a[0]+b[0])/2,(a[1]+b[1])/2,Math.atan2(-dz,dx),()=>fn(hypot(dx,dz)))
}
function nameplate(g,x,y,z,w,h,col,row){
 const u=col*.5,v=row*.5
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
  0xffffff,15,u+.005,v+.005,u+.495,v+.495)
}
function coping(g,a,b,y){
 along(g,a,b,w=>{
  g.box(0,y-.095,0,w+.05,.19,.35,pale)
  const n=Math.max(1,Math.round(w/1.65))
  for(let i=0;i<=n;i++){
   const x=w*(i/n-.5)
   g.box(x,y+.46,0,.205,.92,.23,0xb1afa5)
   g.box(x,y+.97,0,.215,.1,.24,pale,0,.155,.18)
  }
  g.box(0,y+.19,0,w,.31,.15,0xa4a097,2)
  g.box(0,y+.681,0,w,.16,.163,pale)
 })
}
// Tapered, bowed eaves with individually articulated ends on the exposed roof tiles.
export function ridge(g,x,y,z,w,d,h,c=roof,bow=.11){
 for(const side of [-1,1])g.local(x,z,side>0?0:PI,()=>{
  const edge=(i,t)=>[i*w/2,y+h*(.55*t+.45*t*t)+bow*i**6*(1-t),d*(1-t)/2]
  const cols=Math.ceil(w/.19)
  for(let j=0;j<cols;j++){
   const a=j/cols*2-1,b=(j+1)/cols*2-1
   for(let i=0;i<3;i++){
    const l=i/3,u=(i+1)/3
    g.quad(edge(a,l),edge(b,l),edge(b,u),edge(a,u),c,tile,(j%16)/16,l,(j%16+1)/16,u)
   }
   const p=edge(a,0),q=edge(b,0),down=([X,Y,Z])=>[X,Y-.105,Z]
   g.quad(down(p),down(q),q,p,dark)
   const [X,Y,Z]=edge((a+b)/2,0)
   round(g,X,Y,Z,.073,.074,.042,tint(c,1.23),6,3)
   if(j===0||j===cols-1){
    const X=j===0?-1:1
    g.triangle(edge(X,0),edge(X,1),[X*w/2,y,0],grey,stone)
   }
  }
  g.box(0,y-.126,d/2-.12,w,.11,.28,dark)
 })
 g.box(x,y+h+.058,z,w+.055,.146,.21,tint(c,1.1),0,w+.15,.16)
 for(const s of [-1,1])g.box(x+s*(w/2-.04),y+h+.15,z,.155,.3,.21,c,0,.235,.15)
}
// Stone heads project over the southern pool wall. The mouth plane and the
// water emitter share the same local centre, (x, 1.03, -4.14).
function tiger(g,x){
 g.local(x,-4.44,0,()=>{
  const ash=0x898473,light=0xa59d8a,shadow=0x514e42
  round(g,0,1.17,-.07,.41,.345,.36,ash,12,8)
  for(const s of [-1,1]){
   round(g,s*.335,1.395,-.12,.119,.136,.105,ash)
   round(g,s*.325,1.397,-.042,.068,.087,.05,shadow)
   round(g,s*.29,1.164,.031,.117,.177,.204,0x726f60)
   round(g,s*.193,1.331,.198,.117,.088,.052,shadow)
   round(g,s*.18,1.317,.234,.086,.067,.051,light)
   round(g,s*.17,1.32,.277,.038,.037,.018,dark)
   for(let k=0;k<5;k++){
    const t=k/4
    round(g,s*(.071+.22*t),1.38+.067*sin(t*2.35),.241-.103*t,.075,.046,.071,light,7,4)
   }
   round(g,s*.124,1.168,.254,.173,.1,.112,light)
   round(g,s*.105,1.225,.335,.034,.021,.018,shadow)
  }
  round(g,0,1.285,.264,.104,.125,.103,ash)
  round(g,0,1.222,.336,.102,.055,.047,shadow)
  round(g,0,1.029,.246,.265,.133,.076,0x20201d,12,6)
  for(let k=0;k<=14;k++){
   const a=k/14*PI
   round(g,.263*cos(a),1.031+.117*sin(a),.29,.057,.049,.055,light,6,4)
  }
 })
}
function heihu(g){
 const rand=rng(633)
 // Water-facing promenade, side walkways and the overflow sill to the moat.
 g.box(0,1,-6.51,19.6,2,3.66,0x787360,stone)
 g.box(0,1.954,-6.48,19.63,.13,3.784,0xb3aea0,pave)
 for(let layer=0;layer<5;layer++){
  let x=-4.97
  while(x<4.965){
   const w=Math.min(4.97-x,.67+rand()*.57)
   const c=layer===0?0x48502c:layer===1?0x53503b:0x777362
   g.box(x+w/2,.35+layer*.348,-4.644,w*.987,.332,.125,tint(c,.72+rand()*.46))
   x+=w
  }
 }
 for(let i=0;i<86;i++){
  const h=.026+rand()**2*.39
  g.box((rand()-.5)*9.88,.186+h*.5,-4.57,.06+rand()*.17,h,.045,
    tint(i%2?0x526123:0x78852e,.66+rand()*.39))
 }
 for(const x of [-3.25,0,3.25])tiger(g,x)
 coping(g,[-4.94,-4.665],[4.94,-4.665],2.02)
 for(const s of [-1,1]){
  const len=s===1?11.9:10.18
  g.box(s*6.63,1.001,len/2-4.68,3.58,2.002,len,grey,stone)
  g.box(s*6.65,1.96,len/2-4.68,3.62,.135,len,pale,pave)
  coping(g,[s*4.94,-4.665],[s*4.94,len-4.7],2.03)
  for(let i=0;i<12;i++){
   const h=.17*(12-i)
   g.box(s*(8.51+i*.226),h*.5,-2.8,.226,h,2.62,grey)
  }
  const a=[s*4.94,len-4.69],b=[s*1.81,6.33+s*.35]
  along(g,a,b,w=>g.box(0,.53,0,w+.1,1.06,.42,grey,stone))
  g.box(b[0],.637,b[1],.43,1.274,.54,pale)
 }
 along(g,[-1.81,5.98],[1.81,6.68],w=>g.box(0,.094,0,w,.185,.36,0x848178))
 // Terrace and symmetrical stair flights behind the spring eye.
 g.box(0,2.11,-10.9,19.48,4.22,5.71,0xbeb5a2,stone)
 g.box(0,5.16,-11.51,19.47,1.89,4.38,0xb8a68b,stone)
 g.box(0,4.94,-8.935,5.32,2.21,1.89,0xb5a88b,stone)
 g.box(0,6.065,-10.84,5.63,.2,5.83,0xd3c4a6)
 for(const side of [1,-1]){
  // Stairs rise toward the central landing. Each course follows the slope.
  for(let j=0;j<15;j++){
   const y=6.145-j*.144, x=side*(2.74+j*.272)
   g.box(x,(y+4.01)/2,-8.71,.275,y-4.01,1.45,0xbba887,stone)
   g.box(x,y,-8.71,.29,.092,1.53,pale)
   if(j%3===0)g.box(x,y+.42,-7.995,.128,.81,.16,grey)
  }
  const t=side*2.57,u=side*6.83
  for(const offset of [0,.78]){
   const a=[t,6.24+offset,-7.89],b=[u,4.04+offset,-7.89]
   g.quad(a,b,[u,b[1]+.14,-7.89],[t,a[1]+.14,-7.89],pale)
   g.quad(a,b,[u,b[1],-8.11],[t,a[1],-8.11],grey)
   g.quad([t,a[1]+.14,-7.89],[u,b[1]+.14,-7.89],[u,b[1]+.14,-8.11],[t,a[1]+.14,-8.11],pale)
  }
  for(let j=0;j<13;j++){
   const y=2.02+(j+1)*.171
   g.box(side*8,y/2,-4.88-.256*j,2.12,y,.26,0xa3957d,stone)
  }
  for(let i=0;i<33;i++){
   const scale=.36+rand()*.5
   round(g,side*(6.0+(rand()-.5)*1.8),2.43+rand()*1.21,-7.5+rand()*.9,scale,scale*.97,
    scale*.86,tint(0x786f60,.76+rand()*.52),7,5,rand)
  }
 }
 // Raking limestone courses follow the stair cheeks. Keep the stair
 // treads above them and the inscription proud of the central bedding.
 for(let i=0;i<13;i++){
  const y=4.236+i*.138
  for(const s of [-1,1]){
   const end=6.53-i*.246
   const n=Math.ceil((end-2.64)/.475)
   for(let j=0;j<n;j++){
    const w=(end-2.64)/n
    g.box(s*(2.64+(j+.5)*w),y,-8.023,w-.016,.126,.117,
          tint(0xada496,.78+rand()*.354))
   }
  }
 }
 for(let j=0;j<14;j++){
  const y=4.246+j*.129
  for(let i=0;i<14;i++){
   const x=(i-6.5)*.366+(j%2?.073:-.073)
   g.box(x,y,-7.984,.354,.119,.091,tint(0xbab29b,.73+rand()*.38))
  }
 }
 // Dark cave opening, water-smoothed limestone and the inset four-character tablet.
 round(g,0,2.57,-7.82,1.13,1.09,.5,0x22211c,12,6)
 for(let j=0;j<31;j++){
  const a=(.06+.88*rand())*PI,x=cos(a)*(1.3+rand()*.5)
  const y=2.07+sin(a)*(1.04+rand()*.75)
  round(g,x,y,-7.58+rand()*.32,.39+.48*rand(),.38+.41*rand(),.45+rand()*.22,
   tint(0x776e5f,.61+rand()*.62),8,5,rand)
 }
 g.box(0,5.244,-7.922,2.95,1.04,.26,0x565650)
 nameplate(g,0,5.244,-7.779,2.79,.899,0,1)
 coping(g,[-2.63,-8.04],[2.63,-8.04],6.17)
 for(const side of [1,-1]){
  for(let i=0;i<18;i++){
   const h=.24+rand()*.43
   round(g,side*(1.23+rand()*1.47),2.026+h*.72,-7.448+rand()*.45,h*.8,h,h*.76,
    tint(0x6d6a5c,.66+rand()*.67),8,4,rand)
  }
 }
 // The viewing terrace and the tea house are built in moat-park.js.
 g.box(0,6.125,-11.43,18.08,.14,4.51,pale,pave)
 for(const sign of [-1,1]){
  coping(g,[sign*2.83,-9.33],[sign*8.96,-9.33],6.195)
  for(let i=0;i<11;i++){
   const x=sign*(3.02+i*.525)
   g.box(x,5.142,-9.302,.511,1.741,.231,i%2?0x918a7b:0xaca393,stone)
  }
 }
}

function baishi(g){
 const rand=rng(310)
 // OSM 602807993 in the local frame, in order from the western point.
 const edge=[[-8.953,-.321],[-4.429,1.565],[-.942,1.243],[-.629,3.939],[4.074,4.183],
  [7.032,1.042],[4.341,-3.152],[-3.079,-3.085],[-6.879,-2.408],[-8.953,-.321]]
 for(let k=0;k<edge.length-1;k++){
  const a=edge[k],b=edge[k+1]
  along(g,a,b,w=>{
   g.box(0,.211,0,w+.127,.422,.512,0x85795e,stone)
   for(let j=0;j<w;j+=.51){
    const r=.3+.16*rand()
    const x=j-w/2,z=(rand()-.5)*.385
    round(g,x,.459,z,r,.192+rand()*.244,r*.95,tint(0xb1a28a,.79+.39*rand()),8,5,rand)
    if(rand()>.43)round(g,x+.13,.327,z+.23,r*.77,.17,r*.66,0x837c5b,6,4,rand)
    if(rand()>.48){
     for(let i=0;i<7;i++){
      const y=.47+rand()*.54,dx=(rand()-.5)*.5
      g.triangle([x-.04,.38,z],[x+.04,.38,z],[x+dx,y,z+rand()*.22],tint(0x557839,.72+rand()*.71))
     }
    }
   }
  })
 }
 // Shore steps. Keep the eastern tip clear of the double bend of the moat.
 for(let i=0;i<4;i++)g.box(-1.18,.079*(i+1),-4.89+i*.38,10.3,.158*(i+1),.382,pale,pave)
 for(let j=0;j<13;j++){
  const x=-6.13+j*.787
  const h=.18+rand()**1.35*.583
  round(g,x,.65+h*.422,-3.42-rand()*.31,.47+rand()*.26,h,.443,tint(0xc9bd9b,.73+rand()*.35),8,4,rand)
  if(abs(x+1.08)>1.43){
   for(let idx=0;idx<35;idx++){
    const a=rand()*PI*2,w=.19+rand()*.27,v=.56+rand()*.793
    const sx=x+.27*cos(a),sz=-3.347+.24*sin(a)
    const q=[sx+w*cos(a),.743+v*.92,sz+w*sin(a)],t=0x62813a
    g.triangle([sx-.063,.65,sz],[sx+.063,.65,sz],q,tint(t,.64+rand()*.52))
   }
  }
 }
 round(g,-1.05,.874,-3.18,1.125,.445,.71,0xb7aa94,8,4,rand)
 // Irregular upright pale stone, with vertical inscription on its south face.
 g.box(-1.08,1.427,-3.21,.94,1.366,.578,0xcbbfa4,0,.617,.443)
 round(g,-1.061,1.982,-3.224,.351,.218,.257,0xcfbea0,8,4,rand)
 for(const sign of [-1,1])round(g,-1.08+sign*.311,1.233,-3.16,.282,.557,.289,0xc7ba9a,8,5,rand)
 nameplate(g,-1.08,1.572,-2.864,.365,1.032,1,1)
}

// The masonry opening stands south of the flat stone bridge. Its arched
// opening and the water below are both physically open geometry.
function moon(g){
 const front=4.94,back=5.37,mid=1.48,r=1.255
 function arch(i,z,R=r){
  const a=i*PI/28
  return [cos(a)*R,mid+sin(a)*R,z]
 }
 function top(i,z){
  const x=cos(i*PI/28)*r
  return [x,3.45-.239*(x/r)**2,z]
 }
 for(let i=0;i<28;i++){
  const j=i+1
  for(const z of [front,back]){
   g.quad(arch(i,z),arch(j,z),top(j,z),top(i,z),chalk)
   const out=z===front?z-.011:z+.011
   g.quad(arch(i,out),arch(j,out),arch(j,out,r+.092),arch(i,out,r+.092),0xbdbbb2)
  }
  g.quad(arch(i,front),arch(j,front),arch(j,back),arch(i,back),0xa9a79f)
 }
 for(const side of [-1,1]){
  g.box(side*(r+.2325),1.605,5.155,.465,3.21,.429,0xe2dfd4)
  g.box(side*(r+.233),.5,5.087,.48,1,.57,0x908a7b,stone)
  g.box(side*(r+.05),1.23,4.939,.101,.51,.037,pale)
 }
 // Facing north, the two-character tablet follows the crown of the arch.
 g.local(0,front,PI,()=>{
  g.box(0,3.039,.028,1.04,.384,.072,0x4b4a49)
  nameplate(g,0,3.037,.069,.99,.365,0,0)
 })
 // Scalloped tiled cap over the portal with visible barrel ends.
 for(let i=-12;i<=12;i++){
  const x=i*.136,y=3.545-.11*x*x
  g.box(x,y,5.14,.146,.18,.864,0x4f5053)
  g.box(x,y+.124,5.14,.099,.111,.843,0x706e6d)
  round(g,x,y+.041,4.704,.064,.064,.048,0x84817d,8,4)
  g.box(x,y+.221,5.14,.149,.127,.17,0x626366)
 }
 for(const s of [-1,1]){
  g.box(s*1.63,3.701,5.14,.232,.405,.247,0x636164,0,.114,.175)
  round(g,s*1.63,3.934,5.127,.12,.101,.105,0x7a7770,6,4)
 }
}

function lantern(g,x,y,z){
 g.pillar(x,z,y+.27,.39,.012,brown)
 round(g,x,y,z,.286,.25,.286,0xe1361a,14,7)
 for(let i=0;i<12;i++){
  const angle=PI*i/6
  const line=(t,u)=>[x+sin(angle+u)*.29*cos(t),y+.251*sin(t),z+cos(angle+u)*.29*cos(t)]
  for(let j=-2;j<2;j++){
   const a=j*.58,b=(j+1)*.58
   g.quad(line(a,0),line(a,.042),line(b,.042),line(b,0),0xffb949,lit)
  }
 }
 for(const s of [-1,1])g.box(x,y+.253*s,z,.142,.063,.142,0xedb440)
 g.pillar(x,z,y-.453,.19,.036,0xf2ac26,.012)
}

function qifeng(g){
 const rand=rng(314)
 // East and west revetments. The channel is 2.2 m wide at this crossing.
 for(const s of [-1,1]){
  g.box(s*3.985,.346,0,5.784,.692,13.99,0x968e80,stone)
  for(let j=0;j<14;j++){
   for(let k=0;k<3;k++){
    const x=s*(1.597+k)
    g.box(x,.715,j-6.5,.991,.075,.987,tint(0xbdb4a4,.89+rand()*.166))
   }
  }
  for(let j=0;j<20;j++){
   const z=j*.698-6.63
   g.box(s*1.167,.58,z,.242,.249,.69,tint(0x928b7f,.71+rand()*.381))
   if(abs(z)>1.25 && !(s===-1 && z>1)){
    g.box(s*1.173,.851,z,.257,.338,.69,tint(0x999181,.83+.283*rand()),stone)
    g.box(s*1.173,1.078,z,.325,.117,.688,0xb8b0a3)
   }
  }
  // A slight camber on the stone slabs, with low solid parapets on both faces.
  for(let i=0;i<6;i++){
   const x=s*(i+.5)*.242,y=.917-.071*x*x
   g.box(x,y-.153,0,.245,.306,1.935,tint(0xbab2a3,.85+rand()*.206),pave)
   for(const side of [-1,1]){
    g.box(x,y+.212,side*.87,.245,.463,.208,0x978f81,stone)
    g.box(x,y+.486,side*.87,.245,.093,.269,0xb8b3a8)
   }
  }
 }
 moon(g)
 // White courtyard walls with tiled copings flanking the water gate.
 for(const s of [-1,1]){
  const x=s*2.31
  g.box(x,2.262,5.205,1.25,3.06,.37,chalk)
  g.box(x,1.04,5.183,1.25,.62,.46,0x908f89,stone)
  ridge(g,x,3.77,5.177,1.365,.845,.19,roof,.043)
  g.box(x,2.36,4.988,.63,.881,.087,0x93846d)
  g.box(x,2.36,4.929,.578,.841,.038,0xe1dac8)
  for(let i=0;i<4;i++)g.box(x-.15+i*.1,2.46,4.899,.028,.4-rand()*.22,.015,0x776957)
  // Deep shadow and lattice behind the opening.
  g.box(s*1.275,1.921,6.88,.287,3.48,.2,grey,stone)
 }
 g.box(0,2.26,6.83,2.44,2.23,.179,brown)
 g.local(0,6.73,PI,()=>g.panel(0,2.28,.016,2.116,2.133,0x9e9784,screen))
 // Tall entrance with recessed red door, just west of the moon gate.
 g.local(-4.46,4.318,PI,()=>{
  g.box(0,2.416,-.82,3.117,3.486,1.83,0xb0aba2,stone)
  g.box(0,2.285,.122,2.02,2.971,.201,0x392021)
  for(const s of [-1,1]){
   g.box(s*.507,2.31,.242,.987,2.801,.088,0x7f281d)
   for(let k=0;k<5;k++)g.box(s*(.105+k*.2),2.39,.288,.013,2.579,.016,0x581a12)
   round(g,s*.156,2.29,.332,.057,.057,.04,0xceb477)
   g.box(s*1.239,2.46,.343,.445,3.32,.721,0x999991,stone)
   g.box(s*1.239,1.032,.35,.521,.504,.862,pale)
   g.box(s*1.239,3.857,.38,.56,.205,.926,0x89877e)
   lantern(g,s*.916,3.372,.825)
  }
  g.box(0,3.784,.359,2.073,.38,.341,brown)
  g.box(0,.847,.418,2.098,.235,.528,grey)
  ridge(g,0,4.19,-.283,3.46,2.78,.61)
 })
 // Garden walls, grey and red brick dwellings and narrow flagstone lanes.
 for(const s of [-1,1]){
  g.local(s*3.765,-3.887,-s*PI/2,()=>{
   const c=s>0?0x9b5945:0xdad5ca
   g.box(0,2.276,-1.608,5.984,3.126,3.285,c,stone)
   g.box(0,.99,.049,5.984,.56,.11,0x908e84,stone)
   ridge(g,0,3.814,-1.632,6.17,3.928,.896,s>0?0x9c5945:roof)
   for(let k=-1;k<=1;k++){
    g.box(k*1.71,2.46,.081,1.074,1.318,.123,brown)
    g.panel(k*1.71,2.46,.151,.976,1.206,0x9c9f99,screen)
   }
  })
 }
 // Small shopfront along the east approach.
 g.local(4.701,3.713,PI,()=>{
  g.box(0,2.188,-1.08,3.678,2.995,2.659,0xc6b7a5,stone)
  ridge(g,0,3.671,-1.082,4.06,3.186,.75)
  for(let k=-1;k<=1;k++)g.panel(k,2.188,.259,.944,2.477,0xd7b492,screen)
  lantern(g,1.456,2.872,.626)
  lantern(g,-1.456,2.872,.626)
 })
 // Planters with broad leaves at the water's edge.
 for(let i=0;i<4;i++){
  const x=1.534,z=i*1.077-5.393
  g.pillar(x,z,.752,.302,.169,0x80513a,.276)
  round(g,x,1.043,z,.266,.09,.266,0x4a4033,8,4)
  for(let j=0;j<20;j++){
   const a=rand()*2*PI,r=.126+rand()*.28
   g.triangle([x-.074,1.02,z],[x+.077,1.02,z+.05],[x+r*cos(a),1.18+rand()*.463,z+r*sin(a)],
     tint(0x52783a,.72+rand()*.78))
  }
 }
}
