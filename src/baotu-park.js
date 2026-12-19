// Separate high-detail layer in the same projected metre system as the park.
// The western spring group and this layer share a datum and rotations.
import {base,roof,stair} from './gardens.js'
import {west} from './west.js'
const {sin,cos,PI,hypot,abs}=Math,side=[-1,1],white=0xffffff
const wood=0x482726,teak=0x6d2a20,lacquer=0xb73120,blue=0x284851,bronze=0x334742
const gold=0xe7af57,brick=0x998d7c,pale=0xe8dfce,wall=0xeee7da,stone=0xbdb2a3,slate=0x736e68
const names=['堂念紀照清李','堂玉漱','人詞代一','跡舊山蓬','園竹萬','館念紀禪苦李','亭溪','地福天洞']
export function baotuParkAtlas(source,night){
 if(!source)return null
 const c=document.createElement('canvas')
 c.width=c.height=source.image.width
 const ctx=c.getContext('2d')
 ctx.drawImage(source.image,0,0)
 ctx.scale(c.width/2048,c.width/2048)
 const tile=(id,paper,ink,f)=>{
  ctx.save();ctx.translate((id%4)*512,Math.floor(id/4)*512)
  ctx.fillStyle=night?'#100900':paper;ctx.fillRect(0,0,512,512)
  ctx.lineWidth=3;ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle=ctx.strokeStyle=night?'#f2b763':ink
  f();ctx.restore()
 }
 tile(8,'#261c1d','#efc46e',()=>{
  names.forEach((text,i)=>{
   const y=8+(i+.5)*62
   if(i===3||i===7){
    ctx.fillStyle=night?'#590c01':'#a42619';ctx.fillRect(0,y-31,512,62)
   }
   ctx.fillStyle=ctx.strokeStyle=night?'#e8ad56':i===4?'#43bf9e':'#f6d28e'
   ctx.lineWidth=1.7;ctx.strokeRect(17,y-27,478,54)
   ctx.save();ctx.translate(256,y+1);ctx.scale(1,.57)
   ctx.font='bold 79px STKaiti,KaiTi,serif'
   ctx.fillText(text,0,0,456);ctx.restore()
  })
 })
 tile(9,'#2a1e1c','#f2cf86',()=>{
  const lines=['大明湖畔趵突泉邊故居在垂楊深處','漱玉集中金石錄裏文采有後主遺風','濟南泉水洛下園林間氣英華鐘韻語','故國前塵歸來夢影中興文獻讓遺嫠']
  lines.forEach((line,i)=>{
   ctx.save();ctx.translate(70+i*124,0);ctx.scale(1,.44)
   ctx.font='bold 67px STKaiti,KaiTi,serif'
   for(let j=0;j<line.length;j++)ctx.fillText(line[j],0,88+69*j)
   ctx.restore()
  })
 })
 tile(10,'#233937','#b08558',()=>{
  ctx.save();ctx.scale(1,4)
  for(let i=0;i<2;i++){
   ctx.strokeStyle=night?'#28180a':i?'#76b59b':'#dec38b'
   ctx.strokeRect(12+7*i,5+8*i,488-14*i,118-16*i)
  }
  for(let i=0;i<6;i++){
   const x=58+i*79
   ctx.strokeStyle=night?'#281705':'#68aeb2'
   ctx.beginPath();ctx.moveTo(x-39,64);ctx.lineTo(x,18);ctx.lineTo(x+39,64);ctx.lineTo(x,110);ctx.closePath();ctx.stroke()
   for(let a=0;a<8;a++){
    ctx.beginPath();ctx.ellipse(x+17*cos(a*PI/4),64+17*sin(a*PI/4),11,5,a*PI/4,0,PI*2)
    ctx.strokeStyle=night?'#3c220b':'#d4a967';ctx.stroke()
   }
  }
  ctx.restore()
 })
 tile(11,'#241819','#6faca0',()=>{
  ctx.lineWidth=11
  if(night)ctx.strokeStyle='#352310'
  for(let x=0;x<4;x++)for(let y=0;y<4;y++){
   const a=70+x*124,b=70+y*124
   ctx.strokeRect(a-44,b-44,88,88)
   ctx.strokeRect(a-21,b-21,42,42)
   ctx.beginPath();ctx.moveTo(a-62,b);ctx.lineTo(a-21,b);ctx.moveTo(a,b-62);ctx.lineTo(a,b-21)
   ctx.moveTo(a+21,b);ctx.lineTo(a+62,b);ctx.moveTo(a,b+21);ctx.lineTo(a,b+62);ctx.stroke()
  }
 })
 tile(12,'#383637','#a7b2a4',()=>{
  const poem=['常記溪亭日暮','沉醉不知歸路','興盡晚回舟','誤入藕花深處','爭渡爭渡','驚起一灘鷗鷺']
  ctx.strokeRect(20,20,472,472)
  ctx.font='48px STKaiti,KaiTi,serif'
  if(night)ctx.fillStyle='#473928'
  for(let i=0;i<6;i++)for(let j=0;j<poem[i].length;j++)ctx.fillText(poem[i][j],440-i*74,76+j*67)
  ctx.fillStyle='#914c3e';ctx.fillRect(53,423,26,27)
 })
 const t=new source.constructor(c)
 t.colorSpace=source.colorSpace;t.anisotropy=4;t.needsUpdate=true
 return t
}
function sign(g,i,y,z,w,h){
 const v=1-(i+1)/8
 g.box(0,y,z,w,h,.09,wood)
 g.quad([-w/2,y-h/2,z+.05],[w/2,y-h/2,z+.05],[w/2,y+h/2,z+.05],[-w/2,y+h/2,z+.05],white,8,0,v+.003,1,v+.122)
}
// Solid tapered timber / pipe along a segment. Use a local orthonormal basis.
function rod(g,a,b,r,c,e=r,n=5){
 const [x,y,z]=b.map((v,i)=>v-a[i]),h=hypot(x,z),d=hypot(x,y,z)
 if(d<.001)return
 const u=h?[z/h,0,-x/h]:[1,0,0],v=[y*u[2]/d,(z*u[0]-x*u[2])/d,-y*u[0]/d]
 const p=(k,P,R)=>P.map((q,i)=>q+R*(cos(2*PI*k/n)*u[i]+sin(2*PI*k/n)*v[i]))
 for(let k=0;k<n;k++)g.quad(p(k,a,r),p(k+1,a,r),p(k+1,b,e),p(k,b,e),c)
}
function shape(g,x,z,layers,c,n=9,tex=0){
 const pt=(k,j)=>{
  const [y,r,d=r,dx=0,dz=0]=layers[j],a=PI*2*k/n
  return [x+dx+r*sin(a),y,z+dz+d*cos(a)]
 }
 for(let k=0;k<n;k++){
  const top=layers.length-1
  for(let j=0;j<top;j++)g.quad(pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),c,tex)
  const [y,,,dx=0,dz=0]=layers[top]
  g.triangle(pt(k,top),pt(k+1,top),[x+dx,y,z+dz],c,tex)
 }
}
function stoneRock(g,x,z,h,r,seed,y=.065){
 const n=7
 const p=(k,j)=>{
  const a=k*PI*2/n,b=seed+2.1*(k%n)+.25*j,q=r*(1+.17*sin(b)) * [1,1.07,.67][j]
  return [x+q*sin(a)+.16*j*r*cos(seed),y+h*([.025,.61,.89][j]+.09*(1+cos(b*3))),z+q*.78*cos(a)+.063*j*r]
 }
 const c=[0x908d80,0x91847a,0x777568,0xaaa490,0x99907d]
 for(let k=0;k<n;k++){
  for(let j=0;j<2;j++)g.quad(p(k,j),p(k+1,j),p(k+1,j+1),p(k,j+1),c[(k+seed+j)%5])
  g.triangle(p(k,2),p(k+1,2),[x,y+h*1.08,z],c[(k+seed)%3+2])
 }
}

// Clusters have a dark core and a fine, uneven leaf silhouette. Positions are
// deterministic so a screen comparison has the same plants every time.
function canopy(g,x,y,z,r,seed,flat=.79){
 const hue=[0x48672e,0x587339,0x6c853c,0x788e45,0x64803d]
 const point=(i,k)=>{
  const t=i%10,q=2*PI*t/10+.162*k,f=[.52,.94,.92,.48][k]*(1+.126*sin(seed+2.3*t+4.4*k))
  return [x+r*f*cos(q),y+r*flat*([-.823,-.363,.232,.707][k]+.123*sin(q*4+seed)),z+r*f*sin(q)]
 }
 for(let j=0;j<10;j++){
  for(let i=0;i<3;i++)g.quad(point(j,i),point(j+1,i),point(j+1,i+1),point(j,i+1),hue[Math.min(4,i+((j+seed)%2))])
  g.triangle(point(j,3),point(j+1,3),[x,y+r*flat*.94,z],hue[3+(j+seed)%2])
  g.triangle(point(j,0),point(j+1,0),[x,y-r*flat*.94,z],0x334927)
 }
 for(let j=0;j<76;j++){
  const a=seed+j*2.401,h=1-(j/75)*1.83,s=Math.sqrt(1-h*h),vx=r*cos(a),vz=r*sin(a)
  const X=x+vx*s*.926,Z=z+vz*s*.926,Y=y+h*r*flat*.934
  for(const m of side){
   const p=.086*(.7+.45*cos(a+7*m))
   g.triangle([X-vz*p,Y-.081*r,Z+vx*p],[X+vz*p,Y-.081*r,Z-vx*p],[X+vx*.158*s+vz*m*.073,Y+(.057+.065*h)*r,Z+vz*.139*s-vx*m*.088],hue[(j+seed+m+1)%5])
  }
 }
}
export function shrub(g,x,y,z,r,seed){
 canopy(g,x,y+r*.712,z,r*.913,seed,.778)
 for(let j=0;j<4;j++){
  const a=j*1.57+seed
  rod(g,[x,y+.032*r,z],[x+.472*r*sin(a),y+.618*r,z+.472*r*cos(a)],r*.038,0x554534,r*.018,4)
 }
}
function blossom(g,x,y,z,a,c){
 const h=.229+.093*sin(a*3),u=.079*cos(a),v=.079*sin(a)
 const tip=[x+u,y+h,z+v]
 g.triangle([x-.012,y,z],[x+.012,y,z],tip,0x497334)
 for(let i=0;i<6;i++){
  const q=a+i*PI/3,r=.131+.046*sin(q*4)
  const p=[x+r*sin(q),y+h*(.43+.184*cos(q)),z+r*cos(q)]
  g.triangle([x,y,z],[p[0]-.05*sin(q+.76),p[1]+.047,p[2]-.08*cos(q+.76)],p,i%2?0x426936:0x5a7737)
  const petal=(t)=>[tip[0]+.057*cos(q+t),tip[1]+.029+.022*sin(q*3),tip[2]+.057*sin(q+t)]
  g.triangle(tip,petal(-.63),petal(.63),i%2?c:0xe7c1c1)
 }
}
function bed(g,x,z,w,d,n,y=.039){
 g.local(x,z,0,()=>{
  g.box(0,y+.012,0,w,.044,d,0x646135)
  for(let j=0;j<n;j++)blossom(g,w*.454*cos(j*7.678)*sin(j+24),y+.03,d*.459*sin(j*8.411),j*1.1,j%3?0xcc545b:0xd17fad)
 })
}
function pine(g,x,z,h,seed){
 const A=[x,.068,z],B=[x-.16,h*.34,z+.23],C=[x+.23,h*.666,z-.159]
 rod(g,A,B,.249,0x655242,.173,8)
 rod(g,B,C,.178,0x554538,.119,8)
 rod(g,C,[x-.13,h,z+.08],.12,0x544134,.048,7)
 for(let j=0;j<7;j++){
  const q=j*2.43+seed,w=h*(.28-.017*j),P=[x+w*cos(q),h*(.426+j*.077),z+w*sin(q)]
  const Q=[x+.57*w*cos(q),P[1]-.26,z+.57*w*sin(q)]
  rod(g,j>2?C:B,Q,.082,0x665341,.047)
  rod(g,Q,P,.055,0x564237,.024)
  canopy(g,P[0],P[1]+.112,P[2],w*.792,j+seed,.47)
 }
 canopy(g,x-.09,h,z,.142*h,seed,.724)
}
function bankTrees(g){
 for(const [x,z,h,seed] of [[-9.08,-17.907,5.716,4],[7.047,-16.823,5.813,7],[-16.517,-12.75,7.129,8]]){
  pine(g,x,z,h,seed)
  shrub(g,x-1.523,.1,z+.691,1.364,seed)
  shrub(g,x+.845,.1,z+1.129,1.12,seed+2)
 }
 // Layered shrubs frame the viewing deck, leaving the three jets unobscured.
 for(let j=0;j<8;j++){
  const x=-12.481+j*.751,z=-13.722-.513*sin(j*3.98)
  shrub(g,x,0,z,.647+.109*cos(j*3),j)
 }
 for(let j=0;j<9;j++)stoneRock(g,-12.704+j*.656,-12.417-.149*j,.798+.271*sin(j),.584,j)
 for(const [x,z] of [[-12.934,4.414],[-10.918,5.845],[-9.378,6.715],[-8.101,6.965]]){
  shrub(g,x,.346,z,.658,4)
 }
 for(let j=0;j<12;j++)stoneRock(g,-13.624+.36*cos(j),-9.711+.493*j,.729+.225*cos(j),.585,j)
}
function lamp(g,x,y,z,r){
 const rings=[[y-r*.78,r*.36],[y-r*.54,r*.86],[y-r*.18,r],[y+r*.17,r],[y+r*.59,.78*r],[y+r*.71,.42*r]]
 shape(g,x,z,rings,0xd63016,14,14)
 for(const k of side)g.pillar(x,z,y+k*r*.76-r*.069,.138*r,r*.43,gold,r*.43,10,13)
 for(let j=0;j<10;j++){
  const a=j*PI/5
  for(let i=0;i<5;i++){
   const p=(k,b)=>[x+rings[k][1]*sin(a+b),rings[k][0],z+rings[k][1]*cos(a+b)]
   g.quad(p(i,-.027),p(i,.027),p(i+1,.027),p(i+1,-.027),0xf7a148,13)
  }
 }
 g.pillar(x,z,y-r*1.39,r*.61,r*.136,gold,r*.072,7,13)
}
function gardenLight(g,x,z,h){
 g.pillar(x,z,0,.54,.128,bronze,.081)
 g.pillar(x,z,.51,h-.5,.068,bronze,.054)
 for(const k of side){
  g.box(x+.294*k,h,z,.67,.07,.07,bronze)
  g.box(x+.49*k,h-.248,z,.25,.43,.25,0xf3dc9a,13)
  for(const n of side)g.box(x+.49*k,h-.248+.204*n,z,.286,.081,.286,bronze)
 }
}

function tiles(g,n,L,steps,c,light){
 // A raised curved cap above each row of pan tiles. The end disk and the
 // pointed drip moulding below it remain distinct at pedestrian distance.
 for(let j=0;j<n;j++){
  const u=(j+.5)/n
  const mid=(t)=>L(u,t)
  const [x,y,z]=mid(0)
  for(let k=0;k<steps.length-1;k++){
   const point=(i,d)=>{const p=mid(steps[i]);p[0]+=d*.069;p[1]+=d?.009:.079;return p}
   for(const s of side)g.quad(point(k,s),point(k,0),point(k+1,0),point(k+1,s),s>0?c:light)
  }
  const p=k=>[x+.071*cos(k*PI/3),y+.071*sin(k*PI/3),z+.022]
  for(let k=0;k<6;k++)g.triangle([x,y,z+.051],p(k),p(k+1),light)
  g.triangle([x-.061,y-.047,z+.021],[x+.061,y-.047,z+.021],[x,y-.158,z+.031],c)
 }
}
function cloudBracket(g,x,y,z,s){
 const c=[blue,0x18706a,0x9b4632,0x206663]
 for(let i=0;i<4;i++){
  const a=s*(i*.144+.2),b=z+s*i*.117
  g.box(x,y+s*i*.137,b,a*2,.122*s,.167*s,c[i])
  for(const q of side)g.box(x+q*(a-.086*s),y+s*(.079+i*.137),b,.144*s,.097*s,.195*s,i%2?blue:teak)
 }
 g.box(x,y-.11*s,z,.286*s,.187*s,.291*s,wood)
 g.box(x,y-.09*s,z,.321*s,.051*s,.312*s,gold)
}
function floralPot(g,x,y,z,seed){
 g.pillar(x,z,y,.225,.101,0x9c3923,.147)
 g.pillar(x,z,y+.187,.05,.161,0xc75832)
 const shades=[0xab1f19,0xca2316,0xe64620,0xa31816]
 for(let i=0;i<9;i++){
  const a=(i+seed)*2.4,d=.182+.061*sin(i*6.62),b=y+.33+.097*cos(i*7.2+seed),u=x+cos(a)*d,v=z+sin(a)*d
  const tip=[u,b,v],base=[x,y+.205,z],k=i%3===2?.088:.063,mid=[x+.56*d*cos(a),b-.052,z+.56*d*sin(a)]
  for(const q of side)g.triangle(base,[mid[0]-k*q*sin(a),mid[1],mid[2]+k*q*cos(a)],tip,i%2?0x496630:0x63782f)
 }
 for(let i=0;i<4;i++){
  const a=i*2.1+seed,d=i?.118:0,u=x+cos(a)*d,v=z+sin(a)*d,h=y+.419+.054*cos(a*3)
  for(let k=0;k<5;k++){
   const p=j=>[u+.105*cos(j*PI*.4),h+.044,v+.105*sin(j*PI*.4)]
   g.triangle([u,h+.109,v],p(k),p(k+1),shades[(k+seed+i)%4])
  }
 }
}
function guanlan(g){
 // Positions in the original Guanlan pavilion frame. The ring of cover
 // tiles has the same stations and corner lift as the existing timber roof.
 g.local(-10.74,.81,PI/2,()=>{
  g.around(4,()=>{
   tiles(g,36,(u,t)=>{
    const r=3.43-3.37*t,k=u*2-1,v=abs(k)*7,j=Math.floor(v)
    const lift=((1-v+j)*(j/7)**5+(v-j)*((j+1)/7)**5)*.63*(1-t)**2
    return [r*k,4.568+1.89*(.29*t+.71*t*t)+lift,r+.012]
   },[0,.2,.4,.6,.8],0xbf651a,0xffbc47)
   // Glazed molding between the carved beams and the upturned hip.
   g.box(0,3.837,2.184,4.27,.165,.141,blue)
   g.panel(0,3.982,2.346,4.16,.31,white,10)
   for(const s of side){
    cloudBracket(g,s*1.85,3.784,2.197,.74)
    rod(g,[s*2.108,3.156,2.056],[s*1.584,3.763,2.188],.076,teak)
    rod(g,[s*2.08,3.31,2.086],[s*1.734,3.74,2.221],.021,gold)
   }
   g.pillar(-2.16,2.16,1.069,.086,.176,0x8f231e,.163,12)
   g.pillar(-2.16,2.16,3.532,.046,.161,gold,.163,12)
  })
  shape(g,0,0,[[6.84,.151],[7.04,.205],[7.12,.108],[7.22,.123],[7.41,.028]],0xaf6928,12)
  for(const s of side){
   lamp(g,s*2.739,3.498,2.524,.445)
   for(let i=0;i<11;i++)floralPot(g,s*2.52,.775,2.19-.384*i,i+(s+1))
   g.box(2.11*s,1.42,1.89,.108,.78,.135,teak)
   for(const j of [1.22,1.79])g.box(2.11*s,j,-.086,.118,.076,3.99,wood)
  }
  for(let j=0;j<14;j++)floralPot(g,(j-6.5)*.389,.78,2.722,13+j)
  g.box(0,.625,3.089,5.648,.077,.064,0x988b72)
  g.box(0,.263,3.368,6.21,.124,.038,0x6f735b)
  for(let j=0;j<38;j++){
   const x=(j-18.5)*.158,y=.392+.063*sin(j*5.674),z=3.399
   g.quad([x-.081,.161,z],[x+.081,.161,z],[x+.081,y+.048*cos(j),z-.003],[x-.081,y,z-.003],j%3?0x77745e:0x66654c)
   if(j%3===0){
    g.triangle([x-.096,.693,3.099],[x+.057,.686,3.099],[x-.126,.488,3.268],0x658341)
    g.triangle([x-.13,.682,3.103],[x-.042,.684,3.101],[x+.066,.537,3.228],0x759245)
   }
  }
  for(let k=-5;k<=5;k++){
   const x=k*.372
   g.box(x,1.42,-1.91,.048,.071,.119,gold)
   g.box(x,2.276,-1.92,.099,.164,.095,teak,0,.017,.022)
  }
 })
 for(const [x,z] of [[-6.08,3.88],[-5.69,-3.81]])g.local(x,z,PI/2,()=>{
  // Rounded-top tablets stand on a stepped plinth with a dark wet line.
  g.box(0,.235,0,1.319,.092,.868,0x716955,2)
  g.box(0,.432,0,1.307,.157,.846,0xafa791,2)
  for(const k of side)g.box(.468*k,1.753,0,.039,2.19,.361,0xa6a394)
  for(let j=0;j<10;j++){
   const p=(i,r,d)=>[r*cos(i*PI/10),2.815+.77*r*sin(i*PI/10),d]
   g.quad(p(j,.488,-.18),p(j,.488,.184),p(j+1,.488,.184),p(j+1,.488,-.18),0xb4afa1)
   g.triangle([0,2.815,.184],p(j,.488,.184),p(j+1,.488,.184),0xdad9d0)
   g.triangle([0,2.815,-.18],p(j,.488,-.18),p(j+1,.488,-.18),0xdad9d0)
  }
 })
}
function poolRail(g,z,w,y,n){
 const d=w/n
 for(let j=0;j<=n;j++){
  const x=d*(j-n/2)
  shape(g,x,z,[[y+.913,.125],[y+1.025,.158],[y+1.114,.107],[y+1.203,.078],[y+1.287,.012]],stone,7)
  if(j===n)continue
  const u=x+d*.5
  g.box(u,y+.312,z,d-.127,.393,.138,0xc7bdad)
  g.box(u,y+.314,z,d-.29,.242,.161,0xb6ac9b)
  g.box(u,y+.313,z,d-.39,.171,.166,0xc9bfaf)
  for(const k of side){
   const a=u+k*(d*.5-.145)
   g.box(a,y+.627,z,.147,.294,.142,stone)
   for(const t of side){
    const p=[a-.073*k,y+.62+t*.028,z+.071]
    g.triangle(p,[a-.073*k,y+.62+t*.141,z+.071],[a-.178*k,y+.62+t*.141,z+.071],stone)
   }
  }
 }
}
function laiHe(g){
 g.local(11.03,-7.06,-.0139,()=>{
  for(const s of side)g.local(s*1.28,0,s*PI/2,()=>{
   poolRail(g,0,17.44,.85,10)
   g.box(0,.681,.167,17.54,.106,.071,pale)
   g.box(0,.483,.159,17.5,.126,.061,0x857b68)
   for(let i=-2;i<=2;i++){
    g.box(i*3.55,.31,-.012,.563,.178,.082,0x7d745e)
    g.box(i*3.55,.429,-.019,.61,.071,.12,stone)
   }
  })
  for(let j=-13;j<=13;j++)g.box(0,.856,j*.635,2.48,.013,.013,brick)
 })
 g.local(10.93,1.33,0,()=>{
  // The end piers of the two raking shores rest on projecting stones.
  for(const k of side){
   g.box(k*1.618,.352,0,.685,.704,4.29,0x9d9385,2)
   g.box(k*1.618,.748,0,.801,.109,4.362,stone,7)
   for(const n of side)g.box(k*1.52,.872,n*1.537,.335,.242,.398,0xafa89e,2,.3,.316)
  }
  g.box(2.739,.347,1.485,1.758,.694,2.916,0xa19888,2)
  g.box(2.739,.741,1.485,1.831,.101,2.943,stone,7)
  sign(g,7,4.099,.336,2.47,.756)
  g.local(0,0,PI,()=>sign(g,3,4.099,.218,2.47,.75))
  for(const k of side){
   const x=k*1.52
   for(const m of side){
    rod(g,[x,.66,m*1.66],[x,4.62,m*.042],.123,lacquer,.093,8)
    rod(g,[x,.24,m*1.813],[x,1.03,m*1.502],.148,0x6d635c,.129,8)
    rod(g,[x,3.35,m*.568],[x,3.48,m*.514],.137,0x256e73,.128,8)
   }
   g.box(x,3.42,0,.182,.127,1.46,0x327b77)
   g.box(x,1.042,0,.478,.24,.51,stone,0,.348,.39)
   g.local(x,0,k*PI/2,()=>{
    cloudBracket(g,0,4.618,.34,.86)
    for(const m of side){
     rod(g,[0,4.56,.291],[m*.91,5.014,.387],.088,0x297471)
     g.pillar(m*.76,.383,4.788,.163,.099,gold,.073)
    }
   })
  }
  g.around(2,()=>tiles(g,26,(u,t)=>{
   const m=u*2-1
   return [m*(2.625-.65*t),5.108+.91*(.43*.49*t+.57*.49*.49*t*t)+.2548*abs(m)**6*(1-.49*t)**2,1.25-.6125*t]
  },[0,.5,1],0x685c53,0x92877a))
  g.box(0,3.688,0,3.31,.128,.49,blue)
  g.panel(0,3.685,.249,3.22,.106,white,10)
 })
 gardenLight(g,13.6,3.17,3.9)
}
function luoyuan(g){
 g.local(-1.09,-22.65,-.025,()=>{
  tiles(g,48,(u,t)=>{
   const m=2*u-1
   return [m*(6.19-2.0228*Math.min(1,t/.33)),5.604+1.58*(.5-.5*cos(PI*t))+.4424*abs(m)**6*(1-t)**2,12.48-3.89*t]
  },[0,.165,.33,.665,.9,1],0x5b7059,0x99a57a)
  for(const k of [-1,0,1]){
   const x=3.538*k
   g.box(x,4.673,11.681,3.33,.478,.218,blue)
   for(let j=0;j<9;j++){
    const u=x-1.591+j*.398
    g.box(u,4.68,11.816,.032,.465,.035,0x9ebeb0)
    if(j===8)continue
    for(const s of side)rod(g,[u,4.68+s*.196,11.821],[u+.398,4.68-s*.196,11.821],.016,0x82aaaa,.016,4)
   }
   g.panel(x,5.225,11.826,3.137,.235,white,10)
   lamp(g,x,4.23,7.24,.551)
   g.pillar(x,7.24,4.61,.983,.018,wood)
  }
  for(const x of [-5.32,-1.82,1.82,5.32]){
   cloudBracket(g,x,4.932,11.673,.81)
   g.pillar(x,11.66,1.207,.1,.244,stone,.207)
   g.pillar(x,11.66,4.331,.076,.185,gold,.19)
  }
  poolRail(g,12.22,11.48,1,7)
  g.box(0,.67,12.218,11.67,.145,.082,0xaca191)
  g.box(0,.296,12.218,11.67,.163,.073,0x72735b)
  for(const k of side){
   g.local(5.293*k,0,k*PI/2,()=>cloudBracket(g,-11.17*k,4.95,.34,.68))
   for(let i=0;i<4;i++)g.box(k*5.45,1.25,5.66+i*1.06,.41,.453,.47,brick,2)
  }
 })
 for(const s of side){
  const x=s<0?-9.86:6.729,z=s<0?-11.71:-11.286
  g.local(x,z,s<0?.234:-.103,()=>poolRail(g,0,s<0?6.651:4.13,.67,s<0?4:3))
 }
 // Covered southern walk and the limestone rockery behind its western return.
 g.local(-9.17,11.39,PI,()=>{
  g.box(0,2.067,-1.07,11.32,2.784,.22,wall)
  for(let i=-2;i<=2;i++){
   const x=i*2.093
   g.box(x,2.151,-.931,1.41,1.268,.079,wood)
   g.panel(x,2.15,-.887,1.308,1.162,white,11)
  }
  g.panel(0,3.214,1.44,10.08,.172,white,10)
 })
 for(let i=0;i<24;i++){
  const x=-11.27-2.06*sin(.694*i),z=6.623+1.936*cos(.694*i)
  stoneRock(g,x,z,.95+.57*(i%3),1.017-.097*(i%4),i)
  if(i%5===0)shrub(g,x,1.16,z,.773,i)
 }
 for(let i=0;i<11;i++)stoneRock(g,-12.34+i*.511,6.738+.51*sin(i),.5+.12*cos(i),.47,i)
}

function column(g,x,z,y,h,r=.15){
 g.box(x,y+.07,z,.47,.14,.47,stone)
 g.pillar(x,z,y+.116,.114,r*1.4,stone,r*1.12,10)
 g.pillar(x,z,y+.196,h-.196,r,wood,r*.916,10)
 g.pillar(x,z,y+h-.603,.044,r*.993,gold,r*.993,10)
}
function beam(g,w,y,z){
 g.box(0,y,z,w,.36,.282,wood)
 g.box(0,y+.193,z,w,.043,.316,blue)
 g.box(0,y-.164,z,w,.026,.309,gold)
 g.panel(0,y+.006,z+.144,w-.18,.245,white,10)
}
function strip(g,x,y,z,w,h,i){
 g.box(x,y,z,w,h,.131,wood)
 const u=.25*i
 g.quad([x-w*.5,y-h*.5,z+.07],[x+w*.5,y-h*.5,z+.07],[x+w*.5,y+h*.5,z+.07],[x-w*.5,y+h*.5,z+.07],white,9,u+.014,.01,u+.236,.99)
}
function vase(g,x,z,y){
 const jade=0x41615e
 shape(g,x,z,[[y,.227],[y+.141,.23],[y+.49,.294],[y+.946,.347],[y+1.162,.352],[y+1.33,.223],[y+1.557,.15],[y+1.761,.168],[y+1.854,.231]],jade,12)
 for(const [q,r] of [[.125,.232],[.19,.247],[1.344,.224],[1.824,.235]])g.pillar(x,z,y+q,.038,r,0x977e50,r,12)
}
function poet(g){
 // White stone figure, carved drapery and a waist-high wooden barrier.
 const c=0xeee4cb
 g.box(0,1.004,-1.825,1.277,.346,1.191,stone,2)
 g.box(0,1.239,-1.825,1.147,.164,1.08,pale)
 g.local(0,-1.832,.03,()=>{
  shape(g,0,0,[[1.29,.472,.339],[1.447,.42,.323],[1.84,.338,.27],[2.57,.232,.18],[2.926,.329,.233],[3.189,.329,.174],[3.29,.14,.13]],c,11)
  for(const k of side){
   shape(g,k*.321,0,[[1.94,.14,.14],[2.23,.22,.167],[2.9,.124,.14],[3.131,.144,.152],[3.189,.047,.113]],c,8)
   rod(g,[k*.355,2.582,.023],[k*.063,2.595,.326],.151,c,.111,8)
   rod(g,[k*.066,2.622,.298],[k*-.039,2.633,.336],.062,c,.036)
   rod(g,[k*.189,3.22,.111],[k*-.097,2.791,.211],.032,0xd0c3a7)
  }
  shape(g,0,0,[[3.208,.084],[3.353,.101],[3.407,.127],[3.524,.157],[3.667,.149],[3.747,.087]],c,12)
  shape(g,-.013,-.063,[[3.572,.167],[3.731,.186],[3.824,.07],[3.892,.105],[3.963,.025]],0xd6ceb9,11)
  g.box(0,3.533,.145,.043,.061,.061,pale,0,.017,.012)
  for(let j=-2;j<=2;j++)rod(g,[j*.148,1.386,.307-.03*abs(j)],[j*.082,2.411,.193-.027*abs(j)],.019,0xd7ceb8,.013)
 })
 g.box(0,1.469,-.314,3.282,.089,.108,teak)
 g.box(0,1.128,-.314,3.282,.067,.081,teak)
 for(const k of side){
  for(const x of [.424,1.565])g.box(k*x,1.252,-.314,.089,.819,.09,teak)
  g.box(k*1.565,1.469,-1.28,.075,.097,2.01,teak)
 }
}
function shuyu(g){
 g.local(-718.14,950.61,.0094,()=>{
  base(g,17.064,9.49,.854)
  g.box(0,3.047,-4.326,16.531,4.428,.42,wall)
  g.box(0,3.035,-3.998,1.764,3.589,.256,wood)
  for(const s of side){
   g.box(s*8.078,3.017,0,.411,4.381,8.62,wall)
   g.box(s*5.388,3.086,3.716,5.725,4.496,.488,wood)
   g.box(s*4.971,1.252,3.87,6.433,.878,.36,stone,2)
   for(let i=0;i<4;i++){
    const x=s*(3.037+i*1.391)
    g.box(x,2.963,4.012,1.26,2.622,.119,wood)
    g.panel(x,2.973,4.078,1.084,2.379,white,6)
   }
   for(const m of [1.884,2.466]){
    g.box(m*s,2.392,3.982,.626,3.094,.183,wood)
    g.panel(m*s,2.852,4.085,.506,1.842,white,6)
    g.panel(m*s,1.468,4.085,.494,.516,white,10)
   }
   for(const [i,x] of [[0,2.843],[1,3.263]])strip(g,x*s,2.513,4.229,.319,3.053,i*2+(s<0?1:0))
   g.box(2.087*s,3.015,-4.051,1.37,3.51,.187,wood)
   g.panel(2.087*s,3.015,-3.943,1.255,3.37,white,12)
   g.box(4.06*s,1.303,-2.931,2.8,.084,.746,teak)
   for(const m of side)g.box(4.06*s+.964*m,1.067,-2.931,.133,.482,.711,wood)
  }
  poet(g)
  // Gilded door stiles and a painted border around the inner opening.
  for(const k of side){
   for(const u of [1.577,2.184,2.78])g.box(k*u,2.301,4.084,.022,2.831,.032,gold)
   for(const y of [1.047,1.861,3.819])g.box(k*2.176,y,4.089,1.209,.029,.038,gold)
   for(const x of [1.88,2.47]){
    for(let i=-2;i<=2;i++){
     const v=i*.361
     rod(g,[k*x,1.379,4.109],[k*x+.174*sin(v),1.433+.145*cos(v),4.11],.014,gold,.023,4)
    }
   }
  }
  g.box(0,4.681,3.895,16.21,1.202,.54,wood)
  g.panel(0,4.694,4.181,15.97,.229,white,10)
  sign(g,1,4.048,4.31,2.981,.744)
  g.box(0,5.221,0,16.548,.361,8.97,wood)
  roof(g,18.28,10.67,5.41,2.914,slate,.092,.318)
  // Lower roof, broad terrace and central ramp.
  g.local(0,6.1,0,()=>{
   base(g,17.979,4.373,.846)
   g.box(0,4.87,0,17.819,.346,4.497,wood)
   beam(g,17.446,4.607,1.886)
   tiles(g,77,(u,t)=>{
    const m=u*2-1
    return [m*(9.436-.3774*t),5.051+.4057*(.62*t+.38*t*t)+.267*abs(m)**6*(1-t)**2,2.565-1.154*t]
   },[0,.5,1],0x68605d,0xafa69a)
   for(let j=0;j<6;j++){
    const x=(j-2.5)*3.372
    column(g,x,1.865,.846,4.095,.165)
    cloudBracket(g,x,4.47,2.01,.781)
   }
   roof(g,18.872,5.13,5.036,1.159,0x858184,.04,.267)
   stair(g,0,2.188,4.694,.846,5)
   g.quad([-.694,.047,3.833],[.694,.047,3.833],[.707,.872,2.148],[-.707,.872,2.148],0x96897b,7)
   for(const k of side){
    g.box(k*5.49,1.041,2.023,6.121,.379,.159,stone)
    g.box(k*5.49,1.585,2.023,6.142,.124,.163,pale)
    for(const x of [2.46,5.48,8.53])g.box(x*k,1.315,2.023,.204,.946,.226,pale)
   }
  })
 })
}
function qingzhaoGate(g){
 g.local(-718.517,978.171,.004,()=>{
  base(g,9.42,6.68,.652)
  stair(g,0,3.344,6.98,.652,4)
  for(const s of side){
   g.box(2.991*s,2.572,-.474,3.227,3.948,.491,wall)
   g.box(1.376*s,2.123,-.488,.141,2.963,.598,wood)
   g.box(3.119*s,.847,-.462,3.174,.45,.521,brick)
   vase(g,s*2.526,.277,.651)
   g.box(4.53*s,2.415,-1.332,.349,3.556,3.151,teak)
   gardenLight(g,s*4.489,3.673,4.193)
   for(let i=0;i<6;i++){
    const r=.762+.11*sin(i*2.8)
    stoneRock(g,s*(5.046+i*.592),2.845+.546*cos(i),.27+.287*sin(i*.83)**2,r,i)
   }
   bed(g,6.653*s,2.09,3.094,1.407,52)
   shrub(g,5.877*s,0,.746,.714,s+3)
  }
  g.box(0,4.017,-.486,8.986,.925,.492,wall)
  g.box(0,3.536,-.461,2.953,.137,.566,wood)
  sign(g,0,3.82,-.132,2.741,.557)
  for(const x of [-4.127,-1.91,1.91,4.127]){
   column(g,x,2.458,.652,3.873)
   cloudBracket(g,x,4.146,2.607,.773)
  }
  g.box(0,4.481,0,9.245,.331,6.165,wood)
  tiles(g,41,(u,t)=>{
   const m=u*2-1
   return [m*(5.083-.457*t),4.659+.5418*(.62*t+.38*t*t)+.437*abs(m)**6*(1-t)**2,3.558-1.6011*t]
  },[0,.5,1],0x756d66,0xb4ada4)
  beam(g,8.93,4.354,2.443)
  roof(g,10.166,7.116,4.635,1.548,0x888176,.09,.437)
  // Screen inside the entrance, leaving passage to either side.
  g.box(0,1.653,-4.645,3.326,3.288,.236,wood)
  for(const s of side){
   g.local(0,-4.645,s>0?0:PI,()=>{
    g.panel(0,1.62,.124,3.031,2.99,0x402e25)
    for(const k of side){
     g.box(1.477*k,1.626,.132,.049,2.852,.047,bronze)
     g.box(0,1.625+1.427*k,.136,3.011,.046,.036,gold)
    }
    for(let i=-8;i<=8;i++)g.box(i*.164,.811,.143,.031,1.126,.028,teak)
    sign(g,2,1.987,.199,2.816,.883)
   })
  }
  g.box(0,3.341,-4.645,3.682,.194,.728,slate,1,3.516,.189)
  for(const k of side){
   const x=k>0?7.633:-8.381,w=k>0?6.032:7.429
   g.box(x,1.644,-.608,w,3.288,.385,wall)
   g.box(x,.273,-.608,w+.014,.546,.422,brick,2)
   g.box(x,3.347,-.608,w+.069,.308,.923,slate,1,w,.271)
   for(let i=-1;i<=1;i++)g.panel(x+1.822*i,1.758,-.381,1.369,1.157,white,11)
   shrub(g,x,0,1.915,1.016,k+3)
  }
 })
}
function gallery(g,x,z,a,w){
 g.local(x,z,a,()=>{
  base(g,w,2.882,.295)
  g.box(0,1.773,-1.268,w,3.014,.186,wall)
  g.box(0,.549,-1.239,w,.542,.267,brick,2)
  beam(g,w,3.022,1.21)
  const n=Math.round(w/3.14)
  for(let i=0;i<=n;i++){
   const X=(i/n-.5)*(w-.31)
   column(g,X,1.205,.294,3.018,.102)
   if(i<n){
    const u=X+(w-.31)/n/2
    // One poetry slab, with adjacent lattice openings.
    g.panel(u,1.838,-1.152,1.786,1.475,white,i===1?12:11)
    g.box(u,.739,1.18,w/n,.106,.423,stone)
   }
  }
  g.box(0,3.213,0,w+.16,.183,2.98,wood)
  roof(g,w+.722,3.668,3.304,.837,slate,.049,.136)
 })
}
function qingzhao(g){
 shuyu(g)
 qingzhaoGate(g)
 gallery(g,-729.188,962.992,PI/2,14.247)
 gallery(g,-709.149,967.131,-PI/2,14.998)
 gallery(g,-711.574,976.095,PI,4.28)
 g.local(-725.637,967.395,.061,()=>{
  base(g,4.165,4.165,.534)
  g.around(4,()=>{
   column(g,-1.652,1.652,.534,3.088,.133)
   beam(g,3.56,3.272,1.64)
   g.box(0,.968,1.654,3.31,.137,.282,stone)
  })
  g.roof(3.743,2.611,.087,1.568,slate,0x5c544b,4,0,.51)
  g.cap(5.296,.25,slate)
  g.local(0,0,PI/2,()=>sign(g,6,3.044,1.873,1.477,.472))
 })
 g.local(-718.531,966.76,.008,()=>{
  g.box(0,.129,0,3.435,.25,13.621,stone,7)
  for(const k of side){
   g.box(k*5.305,.029,-1.257,6.719,.054,12.77,0x70734b,7)
   g.box(k*2.069,.13,-1.097,.182,.26,12.772,brick)
   for(let j=0;j<10;j++){
    const z=j*1.231-6.95
    g.box(k*2.063,.344,z,.062,.46,.069,0x918147)
    for(const s of side)rod(g,[k*2.063,.357+s*.195,z],[k*2.063,.357-s*.195,z+1.221],.018,0xa68d5c,.018,4)
   }
   g.box(k*2.063,.561,-.894,.075,.066,12.504,0x918147)
   bed(g,k*2.777,1.17,1.163,6.096,46,.093)
  }
  for(const s of side){
   for(let i=0;i<13;i++)g.box(s*1.765,.271,i-6,.193,.073,.985,brick)
   gardenLight(g,3.398*s,-5.831,4.2)
   shrub(g,4.91*s,0,-6.076,1.235,s+3)
   shrub(g,5.494*s,0,3.93,1.256,s+4)
  }
 })
 for(let j=0;j<8;j++)stoneRock(g,-723.91+.665*cos(j),961.03+.27*sin(j),.576+1.053*cos(j)**2,.583,j)
 for(let j=0;j<7;j++)stoneRock(g,-712.81+.89*sin(j),965.763+.751*cos(j),.548+1.114*sin(j)**2,.572,j)
 shrub(g,-713.544,0,967.243,1.242,5)
 shrub(g,-713.969,0,964.201,1.041,6)
}

function bamboo(g,x,z,h,seed){
 for(let i=0;i<7;i++){
  const a=i*2.41+seed,d=.242+.031*i
  const u=x+d*cos(a),v=z+d*sin(a),H=h*(.72+.256*sin(i+seed)**2)
  for(let j=0;j<6;j++){
   const X=u+j*.097*cos(a),Z=v+j*.097*sin(a),Y=H*(j+.013)/6
   rod(g,[X,Y,Z],[X+.097*cos(a),Y+H/6,Z+.097*sin(a)],.039,[0x697727,0x949c40,0x556633][(seed+j)%3],.031,4)
   if(j===0)continue
   const b=j*2.339+seed+2*i
   const tip=[X+.58*cos(b),Y+.33,Z+.58*sin(b)]
   rod(g,[X,Y,Z],tip,.015,0x556229,.007,3)
   for(let k=-4;k<=4;k++){
    const q=b+k*.54,L=.36+.27*cos(q)**2
    g.triangle(tip,[tip[0]+L*cos(q),tip[1]-.08+.18*cos(k),tip[2]+L*sin(q)],[tip[0]+.24*cos(q+.29),tip[1]+.078,tip[2]+.27*sin(q+.29)],[0x7e943e,0x647935,0x4c6429][(k+4)%3])
   }
  }
 }
}
function wanZhu(g){
 g.local(-931,1070.5,-.16*PI/180,()=>{
  g.local(0,28.33,0,()=>{
   for(const k of side){
    const x=k*2.652
    g.panel(x,2.221,.33,1.56,1.622,white,11)
    for(const m of side){
     g.box(x+.849*m,2.239,.35,.099,1.81,.168,teak)
     g.box(x,2.239+.865*m,.356,1.793,.104,.158,teak)
    }
    g.box(x,1.205,.355,1.958,.134,.316,pale)
    g.box(k*1.279,1.803,.376,.089,2.651,.137,teak)
    g.box(k*1.279,1.803,.447,.021,2.562,.027,gold)
    cloudBracket(g,k*1.328,3.742,1.805,.81)
    for(let i=0;i<4;i++){
     const h=.044*i+.67
     g.box(k*1.031+i*.046*k,h,1.47,.34,.137,.46,0x777464)
    }
    shape(g,k*1.123,1.477,[[.915,.17],[1.12,.141],[1.23,.174],[1.368,.136],[1.393,.045]],0x757166,7)
    g.box(k*1.133,1.268,1.618,.168,.113,.082,0x66665b)
    for(const s of side)g.pillar(1.123*k+.093*s,1.446,1.319,.086,.05,0x8c877d,.035,6)
    bamboo(g,k*6.42,1.845,4.778,6+k)
    shrub(g,k*6.241,0,2.861,1.336,6+k)
    stoneRock(g,k*5.729,2.649,1.081,.681,4+k)
   }
   for(const k of side)g.panel(2.674*k,3.794,1.848,2.098,.332,white,10)
   sign(g,4,3.598,2.102,2.715,.697)
   tiles(g,37,(u,t)=>{
    const m=u*2-1
    return [m*(4.565-.7532*t),4.318+.665*(.62*t+.38*t*t)+.417*abs(m)**6*(1-t)**2,2.775-1.249*t]
   },[0,.5,1],0x72695b,0xafa48c)
   for(const s of side){
    // The outer pair of painted door leaves is partly open.
    g.local(s*1.049,1.872,.152*s,()=>{
     g.box(0,1.826,0,.471,2.771,.109,wood)
     for(const y of [.791,1.625,2.451]){
      g.box(0,y,.062,.381,y===1.625?.532:.727,.035,0xdea54f)
      g.box(0,y,.087,.342,y===1.625?.497:.683,.025,teak)
     }
     g.panel(0,1.621,.109,.298,.353,white,10)
    })
   }
  })
  for(const [x,z] of [[-6.97,20.32],[6.48,18.32],[16.271,5.628],[4.742,-17.065]]){
   bamboo(g,x,z,4.92,4)
   stoneRock(g,x-.637,z+.217,1.157,.721,6)
   shrub(g,x+.557,0,z+.42,1.021,4)
  }
 })
}

function springTrim(g){
 const point=[[-2.5,-1.77],[-2.38,1.77],[2.5,1.77],[2.39,-1.77]]
 g.local(-709.66,994.62,0,()=>{
  for(const i of [0,2,3]){
   const [x,z]=point[i],[u,v]=point[(i+1)%4],w=hypot(u-x,v-z)-.024
   g.local((x+u)/2,(z+v)/2,Math.atan2(z-v,u-x),()=>{
    const n=i===3?3:2,d=w/n
    g.box(0,.266,0,w,.081,.353,0x85846a,2)
    for(let j=0;j<n;j++){
     const X=d*(j+.5-n/2)
     if(i===3&&j===1)continue
     g.box(X,.587,0,d-.127,.225,.171,stone)
     g.box(X,.573,0,d-.267,.141,.182,pale)
     for(const k of side){
      const m=X+k*(d*.35-.037)
      g.box(m,.828,0,.26,.279,.124,stone)
      for(const t of side){
       const h=.829+t*.124
       for(const flip of side)g.triangle([m-k*.126,.828,.061*flip],[m-k*.237,h,.061*flip],[m-k*.122,h,.061*flip],stone)
      }
     }
    }
   })
  }
  g.local(-2.497,.385,-PI/2,()=>{
   for(let j=0;j<22;j++){
    const p=(i,r)=>[r*cos(i*PI/11),.813+r*sin(i*PI/11),.149]
    g.quad(p(j,.259),p(j,.371),p(j+1,.371),p(j+1,.259),j%6?0xdf4c1f:pale)
   }
  })
  for(const k of side){
   bed(g,3.586*k,.359,1.328,3.881,68)
   stoneRock(g,4.76*k,1.966,.588,.647,k+2)
   shrub(g,4.367*k,.174,3.637,.738,k+2)
  }
  for(let j=0;j<21;j++){
   const a=j*2.427
   const x=2.24*cos(a),z=1.931+.541*sin(a),y=.373+.141*sin(a*3)
   for(const k of side)g.triangle([x-.072,y,z],[x+.041,y+.047,z],[x+.176*k,y-.19,z+.076],j%2?0x607344:0x697233)
  }
  pine(g,6.075,7.508,6.827,7)
  pine(g,-9.213,11.28,7.384,3)
 })
}

function shuyuSpring(g){
 // Existing pool, weir and spring inscription are in fountains.js.
 for(const s of side){
  for(let j=0;j<9;j++){
   const x=-709.617+s*(2.146+.251*j+.442*cos(j)),z=996.736+.467*j
   stoneRock(g,x,z,.332+.471*sin(j*4)**2,.586+.22*sin(j)**2,j+2)
   if(j%3===2)shrub(g,x+.35*s,.284,z,.478,j)
  }
  shrub(g,-709.61+3.84*s,0,992.37,1.13,6+s)
 }
}

function walk(g,x,z,w,d,a=0){
 g.local(x,z,a,()=>{
  const n=Math.ceil(w/1.016),m=Math.ceil(d/.517)
  for(let j=0;j<m;j++){
   const v=(j/m-.5)*d,t=v+d/m-.015
   for(let k=0;k<=n;k++){
    const u=Math.max(-w*.5,((k-(j%2)*.5)/n-.5)*w)
    const r=Math.min(w*.5,((k+1-(j%2)*.5)/n-.5)*w)-.015
    if(r-u<.01)continue
    const y=.085+.002*((k+j*7)%3)+.0005*(x+725)
    g.quad([u,y,v],[u,y,t],[r,y,t],[r,y,v],[0xb3ac9e,0xb3ab9e,0xb6b0a7,0xbeb6aa,0xb9b0a1][(k*k+j*2+k)%5])
   }
  }
  g.box(0,.041,0,w,.082,d,0x8c8477)
 })
}
function approach(g){
 // Use the mapped fork leading from the south memorial gate to the
 // neighbouring visitor path, with a second walk on the north pool edge.
 walk(g,-718.481,983.65,8.927,3.94)
 walk(g,-709.726,986.078,8.924,3.162,-.086)
 walk(g,-708.927,990.279,10.514,3.961,-.031)
 walk(g,-717.716,987.191,6.18,3.18,-.342)
 walk(g,-700.211,986.7,10.147,2.967,-.06)
 for(const [x,z,h,seed] of [[-702.48,992.487,5.893,2],[-725.633,984.928,5.389,4],[-703.218,981.942,4.936,5]]){
  pine(g,x,z,h,seed)
  shrub(g,x-.81,0,z-.04,.83,seed+3)
  shrub(g,x-.21,0,z+1.09,1.032,seed+1)
 }
 for(let j=0;j<6;j++){
  const x=-704.391+j*.681,z=994.106+.637*sin(j*2.531)
  stoneRock(g,x,z,.431+.626*cos(j*.867)**2,.811,2+j)
 }
 for(const [x,z] of [[-714.937,990.721],[-705.614,983.194],[-717.716,990.429],[-722.692,990.51]]){
  bed(g,x,z,2.108,2.163,37)
  shrub(g,x+.244,0,z-.145,.756,4)
 }
}

export function baotuPark(g){
 const {x,z,angle}=west.baotu
 g.local(x,z,angle,()=>{
  bankTrees(g)
  guanlan(g)
  luoyuan(g)
  laiHe(g)
 })
 qingzhao(g)
 approach(g)
 springTrim(g)
 shuyuSpring(g)
 wanZhu(g)
}
