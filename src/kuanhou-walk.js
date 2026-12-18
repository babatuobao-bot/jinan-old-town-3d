// Reference photography, OSM nodes and unresolved details: audit/kuanhou-walk.md.
// The existing scene's origin is used throughout. In local coordinates +z faces the street.
import {ringArea} from './geometry.js'
import {shopEave} from './architecture.js'
import {festivalLantern,doorTrim,signTrim,detailBay,pantiles,fanlight,porch as balcony,stepEdges,portal,lionTrim,theatre,saloon,showroom,gateDetail} from './kuanhou-detail.js'
const {PI,sin,cos,atan2,hypot,round,ceil,max,min}=Math
const oak=0x51342b,red=0x8f2920,ink=0x343234,slate=0x595a5c,gold=0xd4a652,
 brick=0x8c8883,stone=0xbeb5a5,white=0xffffff,plaster=0xf5f0df
const names=[
 ['廟帝舜','#a4261b'],['館 會 閩 浙','#162b50'],['舜 帝 庙','#991e13'],['寬 厚 里','#0f3679'],
 ['来了寿司','#eee4cb','#22252d'],['耿幸福·铁锅焖面','#3a3729'],['正新鸡排','#bd1d0b','#ffd34b'],['章鱼小丸子','#faf1df','#b32819'],
 ['蜜雪冰城','#da2224','#fffdf3'],['黑虎巷辣子鸡','#69231c'],['红星闪闪咖啡馆','#20403e','#eee5ce'],['杨国福麻辣烫','#284933','#f9f7e2'],
 ['超意兴','#942317'],['五谷渔粉','#bc2216','#ffffff'],['黄金烤猪蹄','#e03a1a','#ffd320'],['日 和 美 時','#372c27','#f1eee0'],
 ['米线','#675045','#f1ebdd'],['懒猫咖啡','#252125','#fff8ed'],['ラーメン  麺工坊','#fff6e5','#422420'],['烤肉·铁板鱿鱼','#664531','#f7e9d5']
]
const flags=['寬厚里','潮汕火锅','热干面','老济南四合院','鲁太子龙虾','宽厚书院','一聲寒玉振清辭','兩幅彩箋揮逸翰']
export function kuanhouWalkAtlas(source,night){
 const el=document.createElement('canvas')
 el.width=el.height=2048
 const c=el.getContext('2d')
 c.drawImage(source.image,0,0,2048,2048)
 c.textBaseline='middle';c.textAlign='center'
 names.forEach(([name,bg,fg='#f5d28b'],i)=>{
  c.save()
  c.translate(i%4*512,1032+99*Math.floor(i/4));c.scale(1,.773)
  c.fillStyle=night?'#351503':bg;c.fillRect(0,0,512,128)
  c.fillStyle=c.strokeStyle=night?'#ffde97':fg
  c.lineWidth=2
  if(i<4||[5,9,10,12].includes(i))c.strokeRect(15,13,482,102)
  c.font='bold 79px '+([4,6,8,11,13,14].includes(i)?'sans-serif':'"Kaiti SC",KaiTi,STKaiti,serif')
  c.fillText(name,i===3?281:256,67,i===3?357:452)
  if(i===3){
   c.font='bold 25px KaiTi,STKaiti,serif'
   c.strokeRect(62,31,30,68)
   c.fillText('濟',77,51,24);c.fillText('南',77,79,24)
  }
  c.restore()
 })
 const cell=(n,fn)=>{
  c.save();c.translate(n%4*512,Math.floor(n/4)*512)
  c.beginPath();c.rect(0,0,512,512);c.clip()
  fn();c.restore()
 }

 cell(15,()=>{
  flags.forEach((s,i)=>{
   const x=8+i*62
   c.fillStyle=i>5?'#231c19':night?'#542409':i%2?'#951c16':'#f0c770'
   c.fillRect(x,0,62,512)
   c.strokeStyle=c.fillStyle=i>5?'#f8cb7f':night?'#ffd793':i%2?'#ffe18d':'#59241a'
   c.lineWidth=2;if(i<6)c.strokeRect(x+2,11,58,490)
   c.font='bold 55px "Kaiti SC",KaiTi,STKaiti,serif'
   Array.from(s).forEach((a,k)=>c.fillText(a,x+31,29+(k+.5)*454/s.length,51))
  })
 })
 cell(12,()=>{
  // Transparent foliage clusters: connected twigs with overlapping paired leaves.
  c.clearRect(0,0,512,512)
  let seed=2251
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<52;i++){
   const a=2.4*i,b=(i<10?.5:1)*(.66+rand()*.31)
   const w=193*b,h=174*b
   const x=256+w*cos(a),y=256+h*sin(a)
   c.beginPath();c.moveTo(256,279);c.quadraticCurveTo((x+256)/2,(y+322)/2,x,y)
   c.strokeStyle=night?'#0b0805':'#3d3825';c.lineWidth=1+rand()*1.84;c.stroke()
   for(let j=0;j<46;j++){
    const d=Math.sqrt(rand())*44,k=j*2.4,u=x+d*cos(k),v=y+d*sin(k)
    const l=25+(510-v)*.041+rand()*26
    c.fillStyle=night?'#0e1006':'hsl('+(70+rand()*36)+',38%,'+l+'%)'
    c.beginPath();c.ellipse(u,v,2.67+rand()*3.7,3.85+rand()*8.4,a+rand()*2.8,0,PI*2);c.fill()
   }
  }
 })
 // Mid-rise window strip with interlocking timber latticework and amber transoms.
 cell(6,()=>{
  c.fillStyle=night?'#281507':'#30231d';c.fillRect(0,0,512,512)
  for(let i=0;i<4;i++){
   const x=i*128
   const grd=c.createLinearGradient(0,0,0,512)
   grd.addColorStop(0,night?'#ffc864':'#1f2d32')
   grd.addColorStop(.54,night?'#f59847':'#53616a')
   grd.addColorStop(1,night?'#86521f':'#262b2c')
   c.fillStyle=grd;c.fillRect(x+5,6,118,500)
   c.strokeStyle=night?'#45220c':'#4a3025';c.lineWidth=4
   c.strokeRect(x+14,18,100,476)
   c.strokeRect(x+26,39,76,434)
   for(let j=0;j<4;j++){
    const y=j*126
    c.strokeRect(x+13,y+38,102,56)
    c.strokeRect(x+43,y+16,42,98)
   }
  }
 })
 // Simulated merchandise, shelves and reflections behind the service counters.
 cell(5,()=>{
  c.fillStyle=night?'#2c1507':'#382e28';c.fillRect(0,0,512,512)
  for(let i=0;i<4;i++){
   c.save();c.translate(128*i,0)
   c.fillStyle=night?'#e89242':'#9c7045';c.fillRect(8,21,112,44)
   c.fillStyle=night?'#ffefb3':'#ffc989';c.fillRect(7,65,114,7)
   for(let j=0;j<4;j++){
    const y=78+98*j
    c.fillStyle=night?'#5c3516':'#201e1c';c.fillRect(7,y,114,94)
    for(let k=0;k<8;k++){
     const h=36+19*sin(1.1*k+1.7*i+4.6*j),x=11+k*13.5
     c.fillStyle=night?'#fbab5b':['#a93f20','#9d7354','#d3a04f','#e9d99a','#687458'][(j*9+i*2+k)%5]
     c.fillRect(x,y+84-h,11,h)
     c.fillStyle='#ffeeb397';c.fillRect(x,y+95-h,11,9)
     c.fillStyle='#2d180c95';c.fillRect(x+2,y+83-h,7,3)
    }
    c.fillStyle=night?'#f9ab4a':'#b07848';c.fillRect(6,y+86,116,6)
   }
   c.restore()
  }
  const glow=c.createLinearGradient(0,0,0,512)
  glow.addColorStop(0,'#2e2d33aa');glow.addColorStop(.41,'#8bacbc66');glow.addColorStop(.68,'#ffdf9c10');glow.addColorStop(1,'#191515bc')
  c.fillStyle=glow;c.fillRect(0,0,512,512)
 })
 cell(13,()=>{
  const grad=c.createLinearGradient(0,0,0,512)
  for(const [f,a,b] of [[0,'#52839a','#80532a'],[.35,'#afc6ce','#ffc776'],[.55,'#425660','#ffc470'],[1,'#293439','#4e2d13']])grad.addColorStop(f,night?b:a)
  c.fillStyle=grad;c.fillRect(0,0,512,512)
  for(let k=-1;k<6;k++){
   const x=k*99,y=179+64*sin(k*1.7)
   c.fillStyle='#1d21265c';c.fillRect(x,y,96,350)
   for(let j=0;j<6;j++){
    c.fillStyle=j===3?'#ffd18863':'#ede8da24'
    c.fillRect(x+4,y+j*46+6,86,7)
   }
  }
  c.fillStyle='#fff3d722'
  for(let i=0;i<3;i++){
   const x=i*162;c.beginPath();c.moveTo(x,0);c.lineTo(x+75,0);c.lineTo(x-125,512);c.lineTo(x-200,512);c.fill()
  }
 })
 cell(14,()=>{
  c.fillStyle=night?'#ff791c':'white';c.fillRect(0,0,512,512)
 })
 const tex=new source.constructor(el)
 tex.colorSpace=source.colorSpace;tex.anisotropy=4
 return tex
}

function sign(g,id,x,y,z,w,h){
 signTrim(g,id,x,y,z,w,h)
 g.box(x,y,z-.064,w+.05,h+.045,.116,ink)
 const v=(4-Math.floor(id/4))/5
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],white,id%4+8,0,v+.005,1,v+.195)
}
function flag(g,x,y,id){
 g.local(x,.13,0,()=>{
  g.surface('wood',()=>g.box(0,y+.06,.54,.075,.075,1.1,oak))
  for(const s of [-1,1])g.local(0,.6,s*PI/2,()=>{
   g.quad([-.374,y-1.77,.013],[.374,y-1.77,.013],[.374,y,.013],[-.374,y,.013],white,15,(id+.04)/8,0,(id+.96)/8,1)
  })
  for(let j=0;j<9;j++)g.box(0,y-1.87,.252+j*.087,.021,.212,.045,red)
 })
}
function lantern(g,x,y,z,r=.172){
 festivalLantern(g,x,y,z,r,0xd42f13)
}
function squash(g,x,y,z,r,h,col,n=7){
 const pt=(k,f)=>[x+r*cos(k*2*PI/n)*f,y,z+r*sin(k*2*PI/n)*f]
 for(let k=0;k<n;k++){
  const a=pt(k,1),b=pt(k+1,1)
  g.triangle([x,y+h,z],b,a,col);g.triangle([x,y-h,z],a,b,col)
 }
}
function branch(g,X,Y,Z,x,y,z,r,t){
 const pt=(k,X,Y,Z,r)=>[X+cos(k*PI/3)*r,Y,Z+sin(k*PI/3)*r]
 for(let i=0;i<6;i++)g.quad(pt(i+1,X,Y,Z,r),pt(i,X,Y,Z,r),pt(i,x,y,z,t),pt(i+1,x,y,z,t),[0x645749,0x45372c,0x685643][i%3])
}
function leaves(g,x,y,z,r,a,col=white){
 // Soft-edged cards intersect through the branch tips at different inclinations.
 g.local(x,z,a,()=>{
  const tilt=.49*r*sin(x*8.7+z*3.2)
  g.quad([-r,y-.79*r,-.17*r],[r,y-.79*r,-.17*r],[r,y+.76*r,.17*r],[-r,y+.76*r,.17*r],col,12)
  g.quad([.24*r,y-.81*r,-r],[.24*r,y-.81*r,r],[-.24*r,y+.81*r,r],[-.24*r,y+.81*r,-r],col,12)
  g.quad([-r,y-tilt,r],[r,y+tilt,r],[r,y+tilt,-r],[-r,y-tilt,-r],col,12)
 })
}
function planting(g,x,z,w=2.3,h=3.3){
 g.surface('brick',()=>g.box(x,.265,z,w,.46,.99,brick,2))
 g.surface('stone',()=>g.box(x,.481,z,w+.13,.102,1.095,stone))
 g.box(x,.547,z,w-.13,.069,.84,0x504639)
 for(let i=0;i<ceil(w*5);i++){
  const a=x-w*.5+.111+i*.2,b=z+sin(i*3.81)*.18
  leaves(g,a,.758,b,.37+.091*sin(i*2.4),i*2.679,[0xb0b689,0x8f9974,0xa1b1a9,0xc6ceac][i%4])
 }
 if(h>0){
  const A=x+sin(x+z)*.11,B=z+cos(x)*.095
  branch(g,x,.54,z,A,h*.53,B,.113,.074)
  branch(g,A,h*.526,B,x+.21,h*.922,z-.13,.077,.038)
  for(let j=0;j<11;j++){
   const a=j*2.41+x,d=h*(.156+.083*sin(j*1.912))
   const X=x+d*cos(a),Z=z+d*sin(a),H=h*(.917+.129*sin(j*3.3+z))
   const l=A+d*.57*cos(a+.178),m=h*(.679+.077*sin(j)),n=B+d*.56*sin(a+.113)
   branch(g,A,h*.51,B,l,m,n,.044,.029)
   branch(g,l,m,n,X,H,Z,.031,.011)
   for(let k=0;k<5;k++){
    const t=3.87*k+j,q=(.081+.035*sin(k*.91))*h
    leaves(g,X+q*cos(t),H+.081*h*sin(t*2.14),Z+q*sin(t),h*(.125+.044*sin(k+j)),t,[0x9db498,0x8b9964,0xdfdb88,0xabb07e,0xf5efb0][k])
   }
  }
 }
}
function door(g,x,y,z,w,h,col,tex=3){
 if(tex===13)g.surface('glass',()=>g.panel(x,y,z,w,h,white,tex))
 else {g.panel(x,y,z,w,h,white,tex);doorTrim(g,x,y,z,w,h,col)}
 for(const s of [-1,1]){
  g.box(x+s*w*.49,y,z+.04,.092,h+.13,.13,col)
  g.box(x,y+s*h*.495,z+.04,w+.13,.103,.137,col)
 }
}
function ledge(g,y,w,d=.75,col=slate){
 const n=ceil(w/5)
 for(let i=0;i<n;i++){
  const a=w*(i/n-.5),b=a+w/n
  g.quad([a,y,d],[b,y,d],[b,y+.32,.01],[a,y+.32,.01],col,1,0,0,1,.28)
  g.surface('wood',()=>g.quad([b,y-.09,d],[a,y-.09,d],[a,y-.09,0],[b,y-.09,0],oak,2))
 }
 g.surface('wood',()=>g.box(0,y-.061,d-.071,w,.126,.169,oak))
}
// The sign assignment uses the centre of the facade bay closest to the POI.
// The west corner is matched to the paired street photos rather than an inferred address.
function store(name,x,z,side){
 if(name==='月夜萧歌'&&x>688.24&&side>.91){
  if(z<714||z>719&&z<723||z>727&&z<732)return -1
  return z<719?4:z<728?5:z<736?6:7
 }
 if(name==='月夜萧歌'&&z>739.6&&x>681&&x<686)return 19
 if(name==='躬耕历山'){
  if(side>.92)return z<755?8:z<759?-1:z<763?9:z<768?-1:10
  if(z<749.4&&x>675)return x<677?13:x<681?14:-1
 }
 if(name==='甲骨卜辞'&&z>811&&x>517&&x<523)return 12
 if(name==='诗城济南'&&z<780&&x>656&&x<661)return 11
 if(name==='伏生献书'&&x<447.3&&z>692&&z<705)return z<698?18:z<703?16:17
 return -1
}
function service(g,id,bay,top,frame){
 sign(g,id,0,top+.348,.272,bay+.145,.676)
 g.box(0,top-.033,.251,bay,.042,.093,0xffc886,14)
 for(const j of [-1,0,1])g.box(j*bay*.246,top*.54,.088,.052,top-.19,.091,frame)
 const body=[0x9a6a4a,0xb8a694,0x9d2d1d,0xa16438,0xc42a2a,0x4d3927][id%6]
 // Sit-down shops have paired doors and outdoor stools rather than serving bars.
 if([5,9,10,17,18].includes(id)){
  for(const s of [-1,1]){
   g.surface('wood',()=>g.box(s*bay*.372,.51,.144,bay*.239,.61,.148,frame))
   g.pillar(s*.113,.207,.95,.461,.018,0xb6a36a)
  }
  g.surface('stone',()=>g.box(0,.16,.328,bay*.6,.215,.59,stone,2))
  g.box(0,.207,.804,bay*.563,.044,.54,body)
  if(id===10||id===17)cafe(g,bay*.18,1.47)
  else lantern(g,bay*.315,top-.34,.442,.166)
 }else{
  const tea=id===8
  g.box(-bay*.107,.61,.39,bay*.728,.997,.667,body)
  g.box(-bay*.107,1.125,.39,bay*.747,.094,.703,tea?white:stone)
  if(tea)sign(g,id,-bay*.107,.694,.771,bay*.568,.493)
  else{
   for(let i=-5;i<=5;i++)g.box(-bay*.107+bay*.061*i,.617,.726,.034,.853,.026,0xd1a878)
   g.box(-bay*.107,.67,.742,bay*.723,.026,.022,0xe1cc93)
  }
  if(id===6||id===14||id===7){
   for(const s of [-1,1]){
    g.box(-bay*.107+s*bay*.331,1.417,.652,.031,.49,.03,ink)
    g.box(-bay*.107+s*bay*.331,1.417,.215,.031,.49,.03,ink)
   }
   g.box(-bay*.107,1.668,.423,bay*.712,.088,.521,body)
   g.box(-bay*.107,1.618,.566,bay*.672,.027,.042,0xffc678,14)
  }
  for(let j=0;j<5;j++){
   const x=bay*(-.358+j*.121)
   if(tea){
    g.pillar(x,.53,1.168,.209,.057,white,.073,10)
    g.pillar(x,.53,1.368,.05,.088,red,.053)
    g.pillar(x,.53,1.418,.109,.011,red)
   }else{
    g.box(x,1.211,.477,bay*.113,.066,.292,0xffdfa4)
    for(let a=-1;a<2;a++)for(const z of [.427,.553]){
     const c=[0xbf7327,0xe7ad57,0xab421d,0xa35125,0xc78c48][(j+id)%5]
     squash(g,x+a*.106,1.297,z,.06,id===6?.104:.06,c,6)
    }
   }
  }
 }
 if([6,7,8,11,13,14,19].includes(id)){
  const col=[0x83301d,0xc9b575,0xb02a1a,0x643529,0xb72b21][id%5]
  for(let i=0;i<8;i++){
   const x=bay*(i/8-.5),X=x+bay/8
   const C=(i%2&&id===8)?0xe9dabe:col
   g.quad([x,top-.178,.87],[X,top-.178,.87],[X,top+.041,.255],[x,top+.041,.255],C)
   g.box((x+X)*.5,top-.241,.87,bay/8,.128,.018,C)
  }
 }
 // The small menu stand carries the same name as the adjoining shop.
 if([6,8,10,14].includes(id)){
  const x=-bay*.388
  g.box(x,.625,1.271,.553,.88,.073,ink)
  g.box(x,.192,1.271,.667,.089,.382,ink)
  sign(g,id,x,.949,1.397,.522,.146)
  for(let i=0;i<5;i++){
   g.surface('plaster',()=>g.box(x-.054,.36+i*.1,1.314,.311,.033,.01,plaster))
   g.box(x+.174,.36+i*.1,1.314,.046,.033,.01,gold)
  }
 }
}
function cafe(g,x,z){
 g.local(x,z,0,()=>{
  g.surface('wood',()=>g.box(0,.893,0,.707,.073,.643,0xa27b50))
  for(const s of [-1,1]){
   for(const k of [-1,1]){
    g.box(.27*s,.484,.24*k,.046,.786,.046,ink)
    for(const m of [-1,1])g.box(.746*s+m*.16,.36,.17*k,.035,.469,.035,oak)
    g.surface('wood',()=>g.box(.907*s,.741,.17*k,.045,.55,.046,oak))
   }
   g.surface('wood',()=>g.box(.746*s,.57,0,.437,.065,.438,0x92643a))
   g.surface('wood',()=>g.box(.92*s,.927,0,.043,.173,.426,0x92643a))
   g.pillar(.144*s,0,.922,.103,.059,plaster,.049)
  }
 })
}
function front(g,name,x,z,dx,dz,h){
 const w=hypot(dx,dz)
 if(w<.22)return
 const n=max(1,round(w/4.24)),span=w/n,levels=h>8?3:2,storey=h/levels
 const side=-dz/w,seed=Math.abs(round(x*77+z*11))
 const dark=[0x54443c,0x333234,0x623a32,0x47382e,0x3d4444],tints=[0x928b81,0x928e8a,0x807d7b,0xada797,0x87847e]
 g.local(x,z,-atan2(dz,dx),()=>{
  const facade=tints[seed%5]
  g.surface('stone',()=>g.box(0,.188,.07,w,.38,.26,stone,2))
  if(span<1.56){g.box(0,h*.5,.026,w,h,.068,facade,2);return}
  for(let i=0;i<n;i++){
   const t=(i+.5)/n-.5,X=x+t*dx,Z=z+t*dz
   const id=store(name,X,Z,side),k=(seed+Math.floor(i*.51))%5
   const frame=dark[k],bay=span-.58,upper=id===17?0x31363b:frame
   const glass=[5,9,10,17,18].includes(id)
   const shopTexture=id>=0&&!glass?5:id>=0||k===1?13:3
   const major=Z>730&&Z<753||X<454||id>=0
   g.local(t*w,0,0,()=>{
    g.surface('brick',()=>g.panel(0,h*.5,.027,span,h,tints[k],2))
    g.surface('brick',()=>g.box(-span*.5+.1,h*.51,.083,.218,h*.976,.227,facade,2))
    const top=storey-.96
    if(id>=0||X>674&&X<692&&Z>712&&Z<771||X>611&&X<643&&Z>735&&Z<752)detailBay(g,id,bay,top,storey,h,k,frame)
    const window=()=>g.panel(0,(top+.245)/2,.041,bay,top-.245,white,shopTexture)
    if(shopTexture===13)g.surface('glass',window)
    else window()
    for(const s of [-1,1]){
     g.surface('wood',()=>g.box(s*(bay*.5+.031),top*.526,.112,.143,top-.05,.179,frame))
     if(major)g.box(s*(bay*.5+.031),.389,.137,.224,.56,.245,brick,2)
    }
    g.surface('wood',()=>g.box(0,top+.355,.083,bay+.23,.71,.15,frame))
    if(id<0&&major&&k===1){
     g.surface('wood',()=>g.box(0,top*.521,.077,.085,top-.132,.108,oak))
     g.surface('wood',()=>g.box(0,top*.29,.097,bay,.066,.078,oak))
    }
    if(id>=0){
     service(g,id,bay,top,frame)
    }else if(major&&k===1){
     g.quad([-bay*.5,top-.31,.773],[bay*.5,top-.31,.773],[bay*.5,top,.164],[-bay*.5,top,.164],0x823624)
     g.box(0,top-.37,.771,bay,.143,.043,0x843128)
    }
    for(let j=1;j<levels;j++){
     const base=j*storey
     const H=storey-.972
     if(id===17){
      g.surface('glass',()=>g.panel(0,base+.41+H/2,.071,bay,H,white,13))
      for(let k=-2;k<=2;k++)g.box(k*bay*.22,base+.41+H/2,.114,.055,H,.069,ink)
     }else if((i+seed)%4)g.panel(0,base+.42+H/2,.072,bay,H,white,6)
     else g.surface('glass',()=>g.panel(0,base+.42+H/2,.072,bay,H,white,13))
     for(const s of [-1,1]){
      g.surface('wood',()=>g.box(s*bay*.5,base+.392+H/2,.12,.115,H+.18,.151,upper))
      if(major&&k!==1)g.box(s*bay*.246,base+.37+H/2,.104,.064,H+.092,.094,upper)
     }
     g.surface('wood',()=>g.box(0,base+.43,.164,bay+.129,.166,.266,upper))
     if(k===3||id===17||id===18||id===16){
      g.surface('wood',()=>g.box(0,base+.821,.274,bay+.08,.113,.096,frame))
      for(let bar=-5;bar<=5;bar++){
       const x=bar*bay/11
       g.surface('wood',()=>g.panel(x,base+.62,.28,.043,.418,frame))
      }
     }
    }
    if(id===18)sign(g,15,span*.5,storey*1.98,.303,span*1.85,.53)
    if(major&&k===3&&i%2)lantern(g,bay*.43,top-.228,.426,.155)
   })
  }
  ledge(g,storey-.138,w,.72)
  if((x>674&&x<696&&z>698&&z<778)||(x>595&&x<669&&z>731&&z<757)||x<450){
   pantiles(g,w,storey-.138,.72)
   pantiles(g,w,h-.17,.491)
  }
  ledge(g,h-.17,w,.491)
  if(levels>2)g.box(0,storey*2-.142,.148,w,.155,.31,oak)
 })
}
function screenWall(g,x,z,angle){
 g.local(x,z,angle,()=>{
  g.surface('brick',()=>g.box(0,1.322,0,2.82,2.58,.41,brick,2))
  g.surface('stone',()=>g.box(0,.174,0,3.15,.348,.739,stone))
  for(const a of [0,PI])g.local(0,0,a,()=>{
   ledge(g,2.578,3.09,.501)
   g.surface('stone',()=>g.panel(0,1.41,.218,2.35,1.72,stone,2))
   for(let i=0;i<4;i++){
    const p=(j,r)=>[cos(j*PI*.5)*r,1.41+sin(j*PI*.5)*r*.71,.241]
    g.quad(p(i,.95),p(i+1,.95),p(i+1,.87),p(i,.87),brick)
   }
  })
 })
}
function gateway(g){
 g.local(731.2,757.2,1.018,()=>{
  for(const s of [-1,1]){
   const x=s*4.13
   g.box(5.49*s,6.02,0,.292,3.74,.292,red)
   g.pillar(5.49*s,0,3.83,.348,.036,gold,.2,8)
   g.box(x,5.118,0,2.55,1.61,.238,red)
   g.surface('wood',()=>g.box(x,6.697,0,2.68,.131,1.118,oak,2))
   for(let j=-2;j<=2;j++)g.corbel(x+j*.487,6.54,0,oak,gold,.69)
   for(const a of [0,PI])g.local(x,0,a,()=>{
    for(const y of [4.58,5.39])g.box(0,y,.004,2.596,.485,.312,white,4)
    ledge(g,6.785,2.793,.658)
   })
   // Painted lower apron, vertical tablets and projecting tile mouldings.
   const u=s>0?7:6,X=s*2.842
   g.box(X,2.847,0,.473,4.833,.442,red)
   g.box(X,2.942,.24,.312,2.135,.078,ink)
   g.quad([X-.148,1.887,.287],[X+.148,1.887,.287],[X+.148,3.997,.287],[X-.148,3.997,.287],white,15,(u+.021)/8,0,(u+.97)/8,1)
   // Raised stone scrolls clasp both sides of the two load-bearing posts.
   for(const f of [-1,1]){
    for(let k=0;k<5;k++){
     const d=.692-k*.086
     g.box(X,.508+k*.267,f*(d*.5+.209),.446,.271,d,0x8a847e,2,.446,d-.068)
    }
    for(const r of [-1,1]){
     for(let j=0;j<16;j++){
      const pt=(k,t)=>[X+r*.247,.798+cos(k*PI/8)*t,f*(.557+sin(k*PI/8)*t)]
      g.surface('stone',()=>g.quad(pt(j,.238),pt(j+1,.238),pt(j+1,.17),pt(j,.17),stone))
     }
    }
   }
   g.pillar(X,0,7.672,1.46,.223,0x702531,.206,16)
   for(let k=0;k<7;k++){
    const y=7.706+k*.205
    g.quad([X-.147,y+.016,.186],[X+.149,y+.149,.186],[X+.154,y+.191,.186],[X-.152,y+.055,.186],gold)
   }
   for(let i=-4;i<=4;i++){
    g.box(x+.289*i,6.581,.462,.09,.116,.411,0x8d3525)
    g.box(x+.289*i,6.583,.681,.065,.076,.034,gold)
   }
   // Stone bases, hanging posts and square light standards either side of the approach.
   for(const d of [3.29,7,10.82]){
    g.surface('stone',()=>g.box(s*3.65,.676,d,.312,1.352,.312,stone,2))
    g.box(s*3.65,1.39,d,.379,.119,.379,brick)
    g.pillar(s*3.65,d,1.45,.292,.171,slate,.115)
   }
   g.box(s*5.53,2.89,7,.24,5.78,.28,0x3c454b)
   g.box(s*5.53,4.522,7.154,.091,2.053,.024,0xffdb99,14)
   screenWall(g,s*10.63,1.91,-s*.346)
   planting(g,s*8.39,.6,3.23,5.84)
  }
  for(const a of [0,PI])g.local(0,0,a,()=>{
   sign(g,3,0,5.86,.386,5.16,.784)
   g.box(0,4.58,.01,5.52,.582,.3,white,4)
   g.box(0,4.979,0,5.49,.211,.29,red)
   for(let k=0;k<57;k++){
    const x=(k-28)*.093,y=4.978+.054*sin(k*.55)
    g.panel(x,y,.175,.094,.042,gold)
   }
  })
  gateDetail(g)
 })
}
// Gabled stone houses: gently dipped roof planes, curved end trim, tile caps and rafters.
function roof(g,w,d,h,rise,wall=brick,over=.416,tile=slate){
 const r=w/2+.126,t=d/2+over
 for(const a of [0,PI])g.local(0,0,a,()=>{
  g.triangle([w/2,h-.03,-d/2],[w/2,h-.03,d/2],[w/2,h+rise,0],wall,2)
  const pt=(u,v,dy=0)=>[r*u,h+rise*(v*.53+.47*v*v)+dy+.19*u**6*(1-v),t*(1-v)]
  const n=max(8,round(w/.887))
  for(let i=0;i<n;i++){
   const l=i*2/n-1,b=(i+1)*2/n-1
   for(let j=0;j<4;j++){
    const f=j/4,F=f+.25
    g.quad(pt(l,f),pt(b,f),pt(b,F),pt(l,F),tile,1,i%6/6,f,(i%6+1)/6,F)
   }
   g.quad(pt(l,0,-.111),pt(b,0,-.111),pt(b,0),pt(l,0),ink)
   g.surface('wood',()=>g.quad(pt(l,0,-.111),pt(b,0,-.111),pt(b,.39,-.111),pt(l,.39,-.111),oak,2))
   for(let k=0;k<4;k++){
    const [x,y,z]=pt(l+(b-l)*k*.25,0)
    const p=j=>[x+.045*cos(j*PI/3),y+.045*sin(j*PI/3),z+.027]
    for(let j=0;j<6;j++)g.triangle([x,y,z+.046],p(j),p(j+1),0x766e61)
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<5;j++){
    const v=j/5,V=v+.2
    g.quad(pt(s,v,.12),pt(s,V,.12),pt(s,V,-.34),pt(s,v,-.34),tile,2)
   }
  }
  g.surface('wood',()=>g.box(0,h-.165,t-.256,2*r-.03,.164,.249,oak,2))
 })
 g.box(0,h+rise+.071,0,w+.397,.153,.203,tile)
 for(const s of [-1,1])for(let i=0;i<4;i++)g.box(s*(r-.147+i*.09),h+rise+.08+i*i*.018,0,.107,.156,.219,tile)
}
function steps(g,w,z,h=.484,n=3){
 stepEdges(g,w,z,h,n)
 for(let i=0;i<n;i++){
  const y=h*(i+1)/n
  g.surface('stone',()=>g.box(0,y*.5,z+.339*(n-i-.5),w,y,.345,stone,7))
 }
}
function arch(g,x,y,w,h,trim){
 // Round-headed, red painted windows with a voussoir band and central keystone.
 const R=w*.5,rise=w*.185,Z=.071
 const pt=(u,span,v)=>[x+span*cos(u),y+h-rise+(rise+span-R)*sin(u),v]
 const foot=y+h-rise
 fanlight(g,x,foot,R,rise,y,trim)
 g.surface('glass',()=>g.panel(x,y+(h-rise)*.5,Z,w,h-rise,white,13))
 for(let i=0;i<12;i++){
  const a=i*PI/12,b=(i+1)*PI/12
  g.triangle([x,foot,Z],pt(a,R,Z),pt(b,R,Z),0x36464e)
  g.quad(pt(a,R-.03,.1),pt(b,R-.03,.1),pt(b,R+.053,.1),pt(a,R+.053,.1),trim)
  g.quad(pt(a,R+.055,.129),pt(b,R+.055,.129),pt(b,R+.19,.129),pt(a,R+.19,.129),i%2?brick:slate)
 }
 for(const s of [-1,1]){
  g.box(x+s*R,y+(h-rise)/2,.105,.095,h-rise+.047,.127,trim)
  g.box(x+s*R*.5,y+(h-rise)/2,.11,.049,h-rise,.051,trim)
 }
 for(const v of [foot,foot-.617*h,y])g.box(x,v,.123,w,.077,.075,trim)
 g.box(x,y+h*.5,.113,.068,h,.075,trim)
 g.surface('brick',()=>g.box(x,y-.071,.099,w+.269,.121,.211,brick,2))
 g.box(x,y+h+.089,.101,.175,.194,.125,brick)
}
function jin(g){
 g.local(548.61,706.11,-.077,()=>{
  g.surface('paving',()=>g.box(0,.113,0,17.63,.226,31.073,stone,7))
  // Keep the apron level below the raised threshold and porch steps.
  g.surface('paving',()=>{
   for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
    const x=i*3.56,z=15.5+j*2.324
    g.quad([x-1.78,.119,z+2.324],[x+1.78,.119,z+2.324],[x+1.78,.119,z],[x-1.78,.119,z],0xc2bcae,7)
   }
  })
  for(let i=-2;i<=2;i++)g.quad([-3.65,.229,i*3.42+1.71],[3.65,.229,i*3.42+1.71],[3.65,.229,i*3.42-1.71],[-3.65,.229,i*3.42-1.71],0xd7cfc1,7)
  // North and south blocks are two storeys high. The south door is offset by one bay.
  for(const a of [0,PI])g.local(0,0,a,()=>{
   const south=!a
   g.local(0,11.983,0,()=>{
    g.surface('brick',()=>g.box(0,1.865,0,17.16,3.73,6.84,0xc1baae,2))
    g.surface('brick',()=>g.box(0,5.518,0,17.16,3.57,6.84,brick,2))
    g.box(0,3.718,0,17.328,.115,6.992,slate)
    roof(g,17.27,6.89,7.31,1.49)
    pantiles(g,17.27,7.31,3.865,.19)
    for(const b of [0,PI])g.local(0,0,b,()=>g.local(0,3.44,0,()=>{
     const porch=!!(south!==!!b)
     const w=porch?11.97:14.1
     for(let i=-2;i<=2;i++){
      const x=i*w/5
      if(i===1&&porch)door(g,x,1.759,.071,1.566,2.689,red,3)
      else arch(g,x,.84,1.445,2.26,0x72322d)
      if(!porch)arch(g,x,4.387,1.545,2.221,0x793e30)
     }
     if(porch){
      g.surface('wood',()=>g.box(0,3.614,.549,12.422,.328,1.251,oak))
      g.box(0,3.715,.572,12.628,.149,1.262,red)
      for(let i=-2;i<=2;i++){
       const x=i*w/5
       door(g,x,5.821,.563,2.319,2.021,0x813625,13)
       balcony(g,x,2.396)
       for(let k=-2;k<=2;k++)g.box(x+k*.38,5.828,.646,.046,1.957,.045,red)
       g.box(x,4.325,.568,2.401,.957,.204,0x9e5141)
      }
      g.surface('wood',()=>g.box(0,6.95,.479,12.397,.305,.998,oak,2))
      for(let i=0;i<6;i++){
       const x=(i-2.5)*w/5
       g.pillar(x,.891,.218,3.34,.108,red,.105,12)
       g.surface('stone',()=>g.pillar(x,.891,.219,.209,.156,stone))
       g.box(x,5.276,.798,.144,3.156,.154,red)
       g.corbel(x,3.435,.842,oak,red,.527)
       if(i<5)lantern(g,x+w/10,3.024,.976,.203)
      }
      for(const s of [-1,1]){
       g.surface('brick',()=>g.box(s*7.4,3.646,.418,2.313,7.021,.838,0x9a9690,2))
       g.local(s*7.4,.842,0,()=>{
        arch(g,0,1.27,1.096,1.307,red)
        arch(g,0,4.825,1.18,1.505,red)
       })
      }
      g.local(w/5,0,0,()=>steps(g,2.146,.142,.423))
     }
    }))
   })
  })
  for(const s of [-1,1])g.local(s*6.116,0,s*PI/2,()=>{
   g.surface('brick',()=>g.box(0,1.976,0,17.068,3.952,4.876,0xc6c0b3,2))
   roof(g,17.114,4.872,3.952,1.256)
   for(const a of [0,PI])g.local(0,0,a,()=>g.local(0,2.488,0,()=>{
    for(let k=-2;k<=2;k++){
     if(!k)door(g,0,1.795,.117,2.08,2.872,red)
     else arch(g,3.1*k,1.17,1.583,1.891,red)
    }
   }))
  })
  for(const s of [-1,1]){
   planting(g,s*2.711,3.94,1.238,2.53)
   planting(g,s*2.531,-5.38,1.359,2.978)
   planting(g,s*5.127,18.23,3.677,0)
  }
 })
}
function lobe(g,x,y,z,r,h,d,c,n=10){
 const p=(k,v)=>[x+r*cos(k*PI*2/n)*cos(v),y+h*sin(v),z+d*sin(k*PI*2/n)*cos(v)]
 for(let k=0;k<n;k++){
  const q=k+1
  for(let j=-1;j<=0;j++){
   const a=j*PI/4,b=a+PI/4
   g.quad(p(k,a),p(q,a),p(q,b),p(k,b),c)
  }
  for(const s of [-1,1])g.triangle(p(k,PI/4*s),p(q,PI/4*s),[x,y+h*s,z],c)
 }
}
function lion(g,x,z){
 g.local(x,z,0,()=>{
  lionTrim(g)
  g.surface('stone',()=>g.box(0,.345,0,.719,.691,.781,0x88817a,2))
  for(const y of [.179,.688])g.box(0,y,0,.791,.127,.868,0xaba398)
  g.surface('stone',()=>g.box(0,.772,0,.746,.054,.84,stone,2))
  const gray=0x756d62,shadow=0x514e49
  lobe(g,0,1.198,-.047,.306,.488,.303,gray)
  lobe(g,0,1.618,.079,.367,.376,.291,0x847e76)
  lobe(g,0,1.571,.334,.181,.105,.123,0x948879)
  lobe(g,0,1.635,.427,.105,.054,.051,shadow)
  lobe(g,0,1.496,.378,.129,.048,.063,ink)
  lobe(g,0,1.442,.36,.152,.049,.092,gray)
  for(const s of [-1,1]){
   lobe(g,.177*s,.998,-.127,.163,.243,.259,slate)
   lobe(g,.165*s,.89,.268,.114,.105,.151,0x847d6d)
   g.pillar(.172*s,.21,.92,.43,.097,gray,.078)
   lobe(g,.257*s,1.824,.034,.115,.127,.085,shadow,6)
   lobe(g,.139*s,1.723,.347,.052,.059,.043,ink,6)
   lobe(g,.14*s,1.786,.317,.104,.045,.063,0x999081,8)
   lobe(g,.18*s,1.535,.281,.082,.087,.058,gray,7)
   for(let i=0;i<3;i++)lobe(g,s*.164+(i-1)*.052,.843,.408,.029,.047,.043,0x8f877d,6)
  }
  for(let i=0;i<15;i++)lobe(g,cos(i*.419)*.31,1.704+sin(i*.419)*.298,-.052,.096,.116,.156,slate,6)
 })
}
function templeEntrance(g,w,h){
 const span=w*.23
 g.surface('stone',()=>g.box(0,.251,0,w,.502,3.171,stone,7))
 roof(g,w,3.1,h,1.136,brick,.572)
 pantiles(g,w,h,2.122,.19)
 for(const s of [-1,1]){
  g.surface('brick',()=>g.box(s*w*.487,h/2,0,.232,h,3.112,brick,2))
  g.surface('wood',()=>g.box(s*(w*.25+span/2),h*.45,0,w*.5-span,h*.9,.39,oak))
  g.pillar(s*span,1.313,.432,h-.531,.158,oak,.148,12)
  g.box(s*span,2.163,.131,.206,3.533,.248,red)
  g.corbel(s*span,h-.266,1.218,oak,gold,.71)
  lion(g,s*(w*.5+.412),2.321)
  portal(g,w,h,s,true)
  for(let i=0;i<3;i++)lantern(g,s*(span+.26),h-.823-.563*i,1.518,.162)
 }
 g.surface('wood',()=>g.box(0,h-.42,1.024,w-.177,.592,.887,oak))
 g.surface('wood',()=>g.box(0,h-.192,1.613,w,.178,.349,oak,2))
 g.surface('wood',()=>g.box(0,h-.71,.106,2*span,1.403,.291,oak))
 sign(g,0,0,h-.843,1.546,span*1.84,.813)
 {
  // Flanking painted leaves of the south portal. The two painted figures are
  // represented with relief-like motifs rather than embedding third-party art.
  for(const s of [-1,1]){
   g.local(2.773*s,.226,0,()=>{
    g.box(0,2.211,0,1.581,3.519,.114,0xa12b1b)
    for(const side of [-1,1]){
     g.box(side*.702,2.225,.063,.054,3.411,.029,0xd7b269)
     for(let k=0;k<8;k++){
      const y=.923+.33*k
      g.box(side*.574,y,.091,.052,.052,.028,gold)
     }
    }
    for(const [y,c,W] of [[2.231,0xd59e42,.438],[2.225,s<0?0x305666:0x235e46,.379],[2.19,0xbe783b,.321]]){
     const z=c===0xd59e42?.068:c===0xbe783b?.079:.073
     for(let j=0;j<18;j++){
      const f=t=>[cos(t*PI/9)*W,y+sin(t*PI/9)*W*1.727,z]
      g.triangle([0,y,z],f(j),f(j+1),c)
     }
    }
    for(let k=0;k<5;k++){
     const y=1.467+k*.31
     g.quad([-.349,y,.09],[0,y-.129,.09],[.349,y,.09],[0,y+.087,.09],k%2?0xdba854:0x33504a)
    }
   })
  }
 }
 steps(g,span*2+.412,1.58,.502)
}
function hall(g,x,z,a,w,d,h,roofH,posts=4){
 g.local(x,z,a,()=>{
  g.surface('plaster',()=>g.box(0,h*.5,-.425,w,h,d-.85,plaster,2))
  g.surface('paving',()=>g.box(0,.28,0,w+.162,.56,d,stone,7))
  roof(g,w,d,h,roofH)
  for(let i=0;i<posts;i++){
   const X=w*(.94*i/(posts-1)-.47)
   g.pillar(X,d*.5-.247,.513,h-.59,.139,red,.119,10)
   g.surface('stone',()=>g.pillar(X,d*.5-.247,.354,.414,.197,stone))
   g.corbel(X,h-.267,d*.5-.347,oak,red,.558)
   if(i+1<posts)door(g,X+w*.47/(posts-1),h*.493,d*.5-.819,w*.91/(posts-1),h-.973,oak)
  }
  g.surface('wood',()=>g.box(0,h-.276,d/2-.319,w,.469,.473,oak))
 })
}
// Reopening photograph, September 2025. The open portal and the two
// chamfered lattice windows replace the former tea-house frontage.
function guildEntry(g){
 const w=7.71,h=4.613,ruby=0x78211e,sand=0xb6aba0
 roof(g,w,3.1,h,1.136,brick,.572)
 pantiles(g,w,h,2.122,.19)
 g.surface('stone',()=>g.box(0,.368,0,w,.736,3.19,sand,7))
 steps(g,6.93,1.59,.736,5)
 for(const s of [-1,1]){
  g.surface('brick',()=>g.box(s*3.75,h/2,0,.244,h,3.14,brick,2))
  g.surface('plaster',()=>g.box(s*2.404,2.396,.097,2.44,3.37,.427,plaster))
  g.surface('brick',()=>g.box(s*2.404,1.146,.103,2.448,.822,.461,brick,2))
  const x=s*2.442
  for(const t of [-1,1]){
   g.box(x+t*.956,2.27,.411,.153,1.187,.171,slate)
   g.box(x,2.265+t*.707,.411,1.586,.156,.171,slate)
   for(const k of [-1,1])g.quad([x+t*.666,2.268+k*.789,.498],[x+t*.787,2.268+k*.542,.498],
     [x+t*1.033,2.268+k*.542,.498],[x+t*.786,2.268+k*.789,.498],slate)
  }
  door(g,x,2.242,.383,1.473,1.177,ruby,6)
  for(let i=-5;i<=5;i++)g.box(x+i*.114,2.238,.464,.021,1.127,.037,ruby)
  for(let j=-3;j<=3;j++)g.box(x,2.238+.139*j,.464,1.39,.023,.043,ruby)
  for(const u of [1.306,3.512]){
   g.pillar(s*u,1.317,.76,3.612,.114,ruby,.099,16)
   g.pillar(s*u,1.317,.724,.214,.186,sand,.152,12)
   g.corbel(s*u,4.234,1.21,oak,0x477379,.612)
  }
  g.box(s*1.046,1.967,.23,.344,2.479,.38,ruby)
  for(const y of [1.29,2.613]){
   for(const t of [-1,1]){
    g.box(s*1.046+t*.127,y,.427,.016,.965,.012,gold)
    g.box(s*1.046,y+t*.481,.427,.265,.018,.012,gold)
   }
  }
  g.surface('stone',()=>g.box(s*.956,1,.483,.226,.579,.353,sand,2))
  lantern(g,1.985*s,3.151,1.36,.214)
  lion(g,s*4.318,2.317)
  portal(g,w,h,s,false)
 }
 g.box(0,3.385,.228,2.451,.525,.439,ruby)
 g.surface('wood',()=>g.box(0,3.811,1.277,7.109,.333,.239,oak))
 g.box(0,4.197,1.263,7.163,.354,.265,0xbcd5ff,4)
 for(let i=-15;i<=15;i++)g.box(i*.221,3.813,1.408,.029,.302,.054,0x9f855a)
 for(const y of [3.699,3.85,3.967])g.box(0,y,1.433,7.061,.028,.037,0x9f855a)
 sign(g,1,0,3.497,1.495,1.466,.424)
}
function guild(g){
 g.local(556.18,811.941,.015,()=>{
  g.surface('paving',()=>g.box(0,.074,-23.55,31.29,.148,47.3,stone,7))
  guildEntry(g)
  for(const s of [-1,1]){
   g.local(s*9.754,0,0,()=>{
    g.surface('plaster',()=>g.box(0,1.741,0,11.78,3.482,.634,plaster,2))
    g.surface('brick',()=>g.box(0,.474,0,11.79,.948,.742,brick,2))
    roof(g,11.78,.65,3.49,.419,brick,.215)
    planting(g,0,1.271,5.184,4.89)
   })
   hall(g,s*12.8,-8,-s*PI/2,15.124,5.45,3.91,1.19)
   hall(g,s*11.585,-23.976,-s*PI/2,16.618,6.09,4.458,1.356)
   hall(g,s*12.159,-37.01,-s*PI/2,9.118,5.95,3.853,1.137)
   planting(g,s*7.569,-9.041,1.83,3.68)
   planting(g,s*7.881,-32.249,2.37,4.3)
  }
  hall(g,0,-19.46,0,16.841,8.183,6.059,1.948,6)
  hall(g,0,-36,0,17.117,8.071,6.394,2.279,6)
  hall(g,-10,-46.4,PI,9.417,5.59,3.346,1.118)
  hall(g,3.99,-43.2,PI-.323,12.613,5.018,3.79,1.378)
  hall(g,22.184,-28.56,-PI/2,20.518,12.713,4.43,1.879,6)
 })
}
function temple(g){
 g.local(429.77,706.574,.003,()=>{
  g.surface('paving',()=>g.box(0,.069,0,13.74,.138,32.92,stone,7))
  g.local(0,14.971,0,()=>templeEntrance(g,7.98,4.669))
  for(const s of [-1,1]){
   g.surface('plaster',()=>g.box(s*5.324,1.679,15.071,2.902,3.358,.682,plaster,2))
   g.local(s*5.324,15.071,0,()=>roof(g,2.941,.785,3.369,.527))
   hall(g,s*5.111,1.613,-s*PI/2,9.939,3.401,3.698,1.361,4)
   for(const z of [-6.964,10.6]){
    g.surface('plaster',()=>g.box(s*6.641,1.553,z,.448,3.106,7.619,0xf2ede1,2))
    g.box(s*6.641,3.103,z,.675,.161,7.697,slate)
   }
   planting(g,s*5.838,16.228,1.886,3.485)
   planting(g,s*5.164,9.901,1.986,3.73)
  }
  hall(g,0,-12.141,0,13.079,8.272,4.618,2.269,4)
  sign(g,2,0,3.956,-7.967,2.618,.73)
  g.pillar(0,3.18,.155,.389,1.023,slate,1.143,12)
  g.pillar(0,3.18,.544,.806,.591,0x91391d,.829,12)
  g.local(0,3.18,0,()=>{
   for(let j=0;j<4;j++)g.local(0,0,j*PI/2,()=>g.pillar(.768,.768,.55,1.719,.057,red))
   roof(g,2.379,2.359,2.246,.547,brick,.168,0x924333)
  })
 })
}
function stage(g){
 g.local(428.797,767.33,PI-.012,()=>{
  theatre(g)
  g.surface('stone',()=>g.box(0,.568,-.611,12.69,1.136,14.683,0x8c8780,2))
  g.surface('stone',()=>g.box(0,1.184,-.56,12.894,.168,14.877,stone,7))
  hall(g,0,-4.729,PI,12.772,6.326,5.489,1.683)
  g.surface('wood',()=>g.box(0,3.57,-1.578,11.288,5.088,.327,oak))
  g.surface('wood',()=>g.box(0,1.427,2.774,11.878,.321,8.613,0x81422f))
  for(let i=-15;i<=15;i++)g.box(i*.38,1.591,2.774,.014,.008,8.61,oak)
  for(let i=-2;i<=2;i++)g.panel(i*1.84,3.789,-1.381,1.768,4.326,white,6)
  for(const s of [-1,1]){
   g.local(s*5.241,2.879,PI/2,()=>{
    g.rail(0,1.539,0,7.261,oak)
    g.box(0,2.556,0,7.399,.214,.138,red)
   })
   for(const z of [-1.442,2.78,6.38]){
    g.pillar(s*5.27,z,1.553,4.906,.213,red,.192,14)
    g.surface('stone',()=>g.pillar(s*5.27,z,1.557,.351,.3,stone))
    g.pillar(s*5.27,z,1.93,.111,.238,gold)
    g.corbel(s*5.27,6.349,z,oak,gold,.803)
   }
   for(const x of [5.258,4.132,3.011,1.844,.588]){
    g.corbel(s*x,6.627,6.377,red,oak,.659)
   }
   for(let k=0;k<3;k++)lantern(g,s*4.74,5.62-k*.568,6.786,.205)
  }
  g.box(0,6.097,6.431,10.654,.423,.38,white,4)
  g.surface('wood',()=>g.box(0,6.593,1.889,11.16,.391,9.976,oak,2))
  // Curved front eaves and rising corners frame the stage opening.
  g.local(0,1.917,0,()=>g.roof(6.759,6.364,1.025,3.283,slate,0x6a6056,4,0,.821),1,.886)
  g.box(0,10.097,1.917,2.296,.207,1.937,slate)
  for(let i=-4;i<=4;i++){
   const x=i*1.239
   g.surface('stone',()=>g.box(x,.69,6.749,.991,.571,.048,0xa29b90,2))
   g.box(x,.701,6.784,.828,.433,.041,0x766e67)
   g.surface('stone',()=>g.box(x,.701,6.809,.745,.369,.036,0x91887d,2))
  }
  for(const s of [-1,1]){
   for(let i=0;i<12;i++){
    const x=s*(4.902-.209*i)
    const y=3.179+i*.101
    g.pillar(x,-1.258,y-1.517,5.917-y+1.517,.139,i%2?0x912d20:0x7d2519,.132,8)
    g.box(x,y-1.51,-1.121,.196,.096,.061,gold)
   }
  }
  for(const s of [-1,1])planting(g,s*7.139,8.642,1.926,4.865)
 })
}
function gallery(g){
 // 2022 building, before the September 2025 closure. The masonry back bar and glazed
 // east gallery are separate so that the two slots between roofs remain open.
 g.local(701.576,771.618,-.15,()=>{
  g.surface('paving',()=>g.box(0,.161,0,10.931,.322,29.315,stone,7))
  g.surface('paving',()=>g.box(0,.049,0,16.273,.098,30.146,0xc0b8ae,7))
  for(const [z,d,h] of [[-10.722,7.518,6.722],[.236,6.521,3.768],[10.728,7.347,3.71]]){
   g.local(-1.103,z,0,()=>{
    g.surface('brick',()=>g.box(0,h*.514,0,8.641,h*.973,d,brick,2))
    roof(g,8.641,d,h,1.77,brick,.239)
    for(const a of [0,PI])g.local(0,0,a,()=>{
     const n=h>6?2:1
     for(let i=0;i<n;i++)for(let j=-1;j<=1;j++){
      door(g,j*2.492,(i+.5)*(h-.593)/n+.378,d*.5+.028,2.428,(h-.843)/n,0x43403c,13)
     }
    })
   })
  }
  g.surface('brick',()=>g.box(-3.272,1.816,.19,4.295,3.632,18.43,brick,2))
  g.local(2.426,0,PI/2,()=>{
   const edge=(t,y)=>[t,y,4.651-.137*Math.abs(t-5.897)]
   for(const x of [-14.306,14.446]){
    for(const [a,b] of [[.014,.319],[3.908,4.19]]){
     g.surface('stone',()=>g.quad([x,a,.782],edge(x,a),edge(x,b),[x,b,.782],stone))
    }
    const z=edge(x,0)[2]
    g.pillar(x,z,.312,3.68,.082,0xb5bab7)
    for(let j=1;j<=2;j++)g.pillar(x,.774+j*.592,.312,3.68,.052,0xb5bab7)
   }
   for(let i=0;i<16;i++){
    const a=-14.306+i*1.797,b=a+1.797
    const [x,,z]=edge(a,0)
    if(i>0)g.pillar(x,z,.26,3.79,.068,0xb5bab7)
    const p=(x,y)=>edge(x,y)
    g.quad(p(a+.18,.372),p(a+.193,.372),p(a+.823,3.878),p(a+.816,3.878),0x9fa9aa)
    g.quad(p(a,3.733),p(b,3.733),p(b,3.77),p(a,3.77),0x9a9fa1)
    g.quad(p(a,.487),p(b,.487),p(b,.511),p(a,.511),0x515a5a)
    g.surface('stone',()=>g.quad(edge(a,.327),edge(b,.327),edge(b,-.015),edge(a,-.015),0xc6bcae,2))
    g.quad(edge(a,4.172),edge(b,4.172),[b,4.172,-2],[a,4.172,-2],0x9ea29c)
    g.quad(edge(a,4.159),edge(b,4.159),edge(b,4.36),edge(a,4.36),0xf6f3df)
    g.surface('plaster',()=>g.box(a+.89,1.987,.806,1.8,3.189,.083,0xefe3cf))
    g.box(a+.89,3.091,.877,1.767,.065,.049,0xffdcac,14)
    g.box(a+.89,1.087,.877,1.76,.197,.048,0xdbbf96)
    g.quad(edge(a,3.934),edge(b,3.934),[b,3.934,-2],[a,3.934,-2],0xe8e5d7)
    g.quad(edge(a,3.919),edge(b,3.919),edge(b,4.152),edge(a,4.152),0xf3eee5)
    g.surface('glass',()=>g.quad(edge(a,4.152),edge(b,4.152),edge(b,5.087),edge(a,5.087),0xedf7f9,13,.09,.68,.91,.998))
    g.surface('plaster',()=>g.quad(edge(a,.327),edge(b,.327),[b,.327,-1.21],[a,.327,-1.21],plaster))
    g.box(a+.89,3.893,1.211,1.626,.044,.069,0xffdfb4,14)
   }
   showroom(g)
   for(const x of [-7.1,5.049])g.local(x,x>0?2.551:1.924,.037,()=>saloon(g,x>0?0x486377:0x545e63))
  })
  g.local(3.249,-10.676,PI/2,()=>{
   for(let i=0;i<16;i++){
    const p=(k,r)=>[r*cos(k*PI/16),6.811+r*.806*sin(k*PI/16),.083]
    g.quad(p(i,.827),p(i+1,.827),p(i+1,.534),p(i,.534),white,14)
   }
   for(const s of [-1,1])g.quad([0,6.73,.083],[s*.746,6.192,.083],[s*.485,6.176,.083],[0,6.496,.083],white,14)
   for(let i=-8;i<=8;i++)g.box(i*.411,5.512,.022,.316,.028,.068,0x56504a)
  })
  planting(g,8.677,.256,1.546,5.443)
 })
}
function lanes(g){
 // A staggered seam is drawn at each change of alignment; the former
 // asphalt layer should never show through in the pedestrian precinct.
 for(const [x,z,X,Z,d] of [
  [415.21,732.41,525.497,736.124,12.317],
  [512,736.048,599.282,743.25,11.429],[596.491,743.137,690.089,744.652,10.161],
  [689.183,744.472,728.225,755.701,14.372],
  [429.482,723.368,428.799,758.852,28.622],[536,687.69,535.548,812.47,15.447],
  [696.34,701.32,690.224,783.871,11.612]
 ]){
  const w=hypot(X-x,Z-z),n=ceil(w/4.095),y=.111+(x%10)*.0011
  g.local((x+X)/2,(z+Z)/2,-atan2(Z-z,X-x),()=>{
   for(let i=0;i<n;i++){
    const a=w*(i/n-.5),b=a+w/n
    const m=round(d/3.45)
    for(let j=0;j<m;j++){
     const c=d*(j/m-.5),e=c+d/m
     g.surface('paving',()=>g.quad([a,y,e],[b,y,e],[b,y,c],[a,y,c],(i+j)%3?0xc5c0b7:0xbcb7ae,7))
    }
    for(const z of [-1.95,1.95]){
     g.surface('paving',()=>g.box((a+b)/2,y+.003,z,b-a,.009,.16,0x8e8983))
     for(let j=0;j<6;j++)g.box(a+(j+.5)*(b-a)/6,y+.009,z,.167,.006,.042,0x514e48)
    }
   }
  })
 }
 for(const [x,z,a,id] of [
  [651.228,739.96,0,1],[658.113,739.96,0,2],[626.227,738.489,0,0],
  [613.68,738.432,0,4],[607.842,748.376,PI,1],[643.96,748.701,PI,3],
  [573.98,737.937,0,0],[582.659,737.967,0,2],[502.102,730.05,0,4],
  [479.75,729.864,0,2],[460.478,739.721,PI,3],[448.969,714.378,0,0],
  [627.525,780.109,-PI/2,0]
 ]){
  g.local(x,z,a,()=>flag(g,0,4.38,id))
 }
 for(const p of [[692.41,722.811,1.56,5.51],[691.135,765.48,1.43,3.37],[692.041,768,1.471,4.163],
  [667.328,742.083,1.75,5.177],[639.594,739.886,1.89,4.597],[611.693,741.069,1.853,4.628],
  [605.35,746.541,2.21,0],[577.835,739.488,1.54,4.319],[555.732,740.478,2.123,4.266],
  [499.491,740.377,2.942,5.452],[488.838,732.088,1.953,5.887],[474.124,737.601,2.627,5.533],
  [455.921,717.571,2.168,5.223],[438.088,708.988,1.625,5.119],[438.913,746.4,2.51,5.413],
  [418.818,749.24,2.389,4.442],[532.301,744.622,1.234,5.272],[532.82,706.144,2.31,5.844],
  [563.787,722.212,2.4,3.611],[609.69,721.545,1.73,3.791],[653.13,776.492,1.783,4.55]])planting(g,...p)
 screenWall(g,598.416,726.795,0)
 cafe(g,598.416,727.822)
 cafe(g,692.083,730.376)
 cafe(g,690.382,757.796)
 screenWall(g,633.428,774.345,PI)
 cafe(g,633.428,773.221)
}
const bespoke=new Set(['舜帝庙','大戏台','秋风鱼酒','金家大院','浙闽会馆'])
export function kuanhouWalk(g,city){
 for(const [poly,h,,,,name,district] of city.buildings){
  if(district!=='kuanhou'||bespoke.has(name))continue
  for(const [k,r] of poly.entries()){
   const flip=(ringArea(r)>0)!==(k>0)
   for(let j=0;j<r.length;j+=2){
    const next=(j+2)%r.length,a=flip?next:j,b=flip?j:next
    front(g,name,(r[a]+r[b])/2,(r[a+1]+r[b+1])/2,r[b]-r[a],r[b+1]-r[a+1],shopEave(h))
   }
  }
 }
 gateway(g);jin(g);guild(g);temple(g);stage(g);gallery(g);lanes(g)
}
