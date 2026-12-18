import {hinge,dining,tailor,jamb,moulding} from './furong-joinery.js'
import {blade,laneWindow,halfPanel,portico} from './furong-details.js'
import {stoneTexture} from './furong-ground.js'
import {extraSigns,paintSign,inset,shopType,shopCounter,upperBay,residence,brickHouse,coffee,services,hiddenCourt,chocolate,valance} from './furong-shops.js'
// Local origin at the south gate of Furong. +X east, -Z north.
// Stationing follows OSM 40190304. Individual tenancies and setbacks
// are estimates. See audit/furong-walk.md for the dated street studies.
const {PI,sin,cos,abs,floor,ceil}=Math
const C=0xfffbf2,tile=0x65676a,gold=0xd5ad66,oak=0x53352a,iron=0x373536,red=0x93362a
const hash=i=>{const t=sin(i*329.145)*1457;return t-floor(t)}
export const signs=[
 ['老济南烤肉','#a12318','#ffe5a5'],['莊 飯 樓 仙 會','#171e1e','#ebbd68'],
 ['老济南民间小吃','#2f2623','#eab979'],['玉谦旗袍店','#4a2924','#fed485'],
 ['东方摩登茶生活','#eee6d9','#523b31'],['芙 蓉 街','#145a6d','#fbf5e8'],
 ['济南油旋','#98331b','#ffe291'],['桂花糕','#351a14','#ffc966'],
 ['冰 糖 葫 芦','#bd251c','#fff1bd'],['酸 梅 汤','#184746','#fce6ac'],
 ['铁板鱿鱼','#2b2526','#ffbc58'],['手工卷饼','#e4cf9f','#5f311b'],
 ['老济南甜沫','#581f17','#ffdb8d'],['鲜 榨 果 汁','#e3daa9','#115048'],
 ['糖炒栗子','#9b291d','#ffce80'],['糯 米 糕','#d0b47d','#642d20'],
 ['爆肚王','#2e1b17','#fbb752'],['百 家 姓','#41261d','#f4cb85'],
 ['沪 上 阿 姨','#f5eee2','#bd482a'],['AUNTEA JENNY','#e6dbcd','#fffaf0'],
 ['门前圣水芙蓉泉','#48211a','#f2cd85'],['旗袍世家数百年','#48211a','#f2cd85'],
 ['传统鲁菜','#181516','#fac860'],['芙 蓉 巷','#2d5f80','#f3f5f6'],
 ['金 菊 巷','#2d5f80','#f3f5f6'],['芙 蓉 泉','#385753','#f6eac1'],
 ['老字号','#8f2518','#ffda74'],['小 吃','#9c291f','#ffe0ac'],
 ['糕 点','#543326','#e7c790'],['茶 饮','#14443c','#e7dcbc'],...extraSigns
]
const cells=[8,9,10,11,12,15,13,5,3]
export function furongAtlas(source,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=night?1024:2048
 const c=canvas.getContext('2d')
 c.drawImage(source.image,0,0,canvas.width,canvas.height)
 c.scale(canvas.width/2048,canvas.height/2048)
 function at(cell,draw){
  c.save();c.translate(cell%4*512,floor(cell/4)*512)
  c.beginPath();c.rect(0,0,512,512);c.clip()
  draw();c.restore()
 }
 at(7,()=>stoneTexture(c,night))
 // Reserve the left half of the three shared cells for the original art.
 // Recessed shop interiors with shelving and a reflected upper transom.
 at(3,()=>{
  c.scale(.5,1)
  const rect=(x,y,w,h,v)=>{c.fillStyle=v;c.fillRect(x,y,w,h)}
  const bg=c.createLinearGradient(0,0,0,512)
  bg.addColorStop(0,night?'#160e08':'#1d1917');bg.addColorStop(.47,night?'#ae5a24':'#654435');bg.addColorStop(1,'#181412')
  rect(0,0,512,512,bg)
  for(let i=0;i<3;i++){
   const y=223+73*i
   for(let j=0;j<22;j++){
    const h=23+hash(j*4+i)*24
    rect(j*23,y-h,17,h,['#81402e','#d09553','#a3956d','#503530','#d1ad8d'][floor(5*hash(j+i*22))])
    rect(j*23+1,y-h+8,15,7,'#eed39c')
   }
   rect(0,y,512,9,'#331d17');rect(0,y,512,2,'#e9b375')
  }
  for(let i=0;i<4;i++){
   rect(28+i*124,0,3,94,'#392924')
   rect(12+i*124,93,36,10,night?'#ffe198':'#fbdfa8')
   rect(i*128,0,7,512,'#241e1b')
  }
  c.fillStyle='#abd9f41c'
  for(const x of [4,80,354]){
   c.beginPath();c.moveTo(x,0);c.lineTo(x+57,0);c.lineTo(x+210,512);c.lineTo(x+150,512);c.fill()
  }
 })
 // Tinted multi-light windows on the former Education Book Society.
 at(4,()=>{
  c.fillStyle=night?'#8f5429':'#3d4a50';c.fillRect(0,0,512,512)
  for(let i=0;i<3;i++)for(let j=0;j<5;j++){
   c.fillStyle=night?'#efb663':['#6e8085','#485659','#33444a','#2b3135','#464344'][j]
   c.fillRect(i*170+8,j*102+7,152,90)
   c.fillStyle='#ffffff16';c.fillRect(i*170+9,j*102+8,144,6)
  }
  c.strokeStyle=night?'#230e08':'#48231f';c.lineWidth=9
  for(let i=0;i<3;i++)for(let j=0;j<5;j++)c.strokeRect(i*170,j*102,170,102)
 })
 // A cut-out circular face mark at the tea counter is drawn here only
 // as a silhouette. No third-party photographs are baked into the atlas.
 at(5,()=>{
  c.scale(.5,1)
  c.fillStyle=night?'#2e170a':'#eae1d3';c.fillRect(0,0,512,512)
  const circle=(x,y,r,color)=>{c.beginPath();c.arc(x,y,r,0,2*PI);c.fillStyle=color;c.fill()}
  const orange=night?'#e76d25':'#ed5625'
  circle(256,256,235,orange)
  circle(269,233,155,'#fff5e9')
  circle(288,260,148,orange)
  c.fillStyle="#fff7ee"
  c.save();c.translate(252,182);c.rotate(-.34)
  c.beginPath();c.ellipse(0,0,168,33,0,0,2*PI);c.fillStyle='#fff8ec';c.fill()
  c.beginPath();c.ellipse(0,-40,122,53,0,0,2*PI);c.fill();c.restore()
  c.fillStyle="#fff7ee";c.beginPath();c.moveTo(227,235);c.quadraticCurveTo(267,225,365,191);c.quadraticCurveTo(349,338,267,375);c.quadraticCurveTo(219,344,213,292);c.fill()
  circle(256,263,10,orange);circle(316,249,10,orange)
  c.strokeStyle=orange;c.lineWidth=8;c.beginPath();c.moveTo(261,304);c.quadraticCurveTo(294,325,316,295);c.stroke()
 })
 // A separate low-contrast, stone-coloured cell for the inset relief
 // on the pool wall. Roof and plinths keep the original masonry atlas.
 at(13,()=>{
  c.scale(.5,1)
  c.fillStyle=night?'#332317':'#938f86';c.fillRect(0,0,512,512)
  c.textAlign='center';c.textBaseline='middle';c.font='bold 128px "Kaiti SC",STKaiti,KaiTi,serif'
  c.strokeStyle=night?'#89622f':'#bbb6aa';c.lineWidth=7;c.strokeRect(22,27,468,455)
  for(let i=0;i<3;i++){
   c.fillStyle=night?'#b49157':'#cfc6b8';c.fillText('芙蓉泉'[i],258,118+143*i)
   c.fillStyle=night?'#583621':'#504e48';c.fillText('芙蓉泉'[i],255,115+143*i)
  }
 })
 signs.forEach((_,i)=>at(i>=72?cells[6+floor((i-72)/6)]:cells[floor(i/12)],()=>paintSign(c,signs,i,night)))
 const t=new source.constructor(canvas);t.colorSpace=source.colorSpace;t.anisotropy=6
 return t
}
function sign(g,id,x,y,z,w,h){
 inset(g,id,cells,x,y,z,w,h)
}
function lamp(g,x,y,z,r=.18){
 const levels=[[-1,.45],[-.81,.75],[-.38,.974],[.38,.974],[.81,.75],[1,.45]]
 for(let i=1;i<levels.length;i++){
  const [a,b]=levels[i-1],[u,v]=levels[i]
  g.pillar(x,z,y+r*a,r*(u-a),r*b,i===3?0xcc2f17:0xb82214,r*v,16,14)
  const rib=(q,h,l)=>[x+(r*l+.002)*sin(q),y+r*h,z+(r*l+.002)*cos(q)]
  for(let j=0;j<8;j++){
   const t=j*PI/4
   g.quad(rib(t-.018,a,b),rib(t+.018,a,b),rib(t+.018,u,v),rib(t-.018,u,v),0x902010)
  }
 }
 for(const s of [-1,1])g.pillar(x,z,y+s*r-.024,.048,r*.52,gold)
 g.pillar(x,z,y-1.75*r,r*.76,.018,0xcf7a2f,.032,6)
}
// Broad, drooping foliage. A crease down each blade catches the raking light.
function pot(g,x,z,y=.13,s=1){
 g.pillar(x,z,y,.33*s,.14*s,0x92543b,.227*s,10)
 g.pillar(x,z,y+.32*s,.053*s,.244*s,0xb97349)
 for(let i=0;i<29;i++){
  const a=i*2.41,r=(.13+.3*hash(i))*s,h=1.12-r*.64+hash(i+3)*.26
  const p=(t,k)=>{
   const b=k*.046*sin(t*PI)
   const u=.36+(h-.36)*sin(t*2.04)-.136*t*t-abs(b)*.46
   return [x+cos(a)*r*t+sin(a)*b*s,y+s*u,z+sin(a)*r*t-cos(a)*b*s]
  }
  const col=[0x38552a,0x648236,0x849348,0x2a5027,0x7b9138][i%5]
  for(const k of [-1,1]){
   g.triangle(p(0,0),p(.32,k),p(.32,0),col)
   g.quad(p(.32,k),p(.715,k),p(.715,0),p(.32,0),col)
   g.triangle(p(.715,k),p(1,0),p(.715,0),col)
  }
 }
}
function cooling(g,x,y){
 g.box(x,y,.242,.77,.548,.41,0xc6c0b3)
 for(let k=-2;k<=2;k++)g.box(x+.254,y+k*.07,.45,.167,.024,.02,0x7a746a)
 for(let j=0;j<24;j++){
  const pt=(i,r)=>[x-.1+r*cos(i*PI/12),y+r*sin(i*PI/12),.457]
  g.triangle([x-.1,y,.457],pt(j,.209),pt(j+1,.209),0x373632)
  g.quad(pt(j,.18),pt(j+1,.18),pt(j+1,.201),pt(j,.201),0x82807b)
 }
 for(let j=-4;j<=4;j++)g.box(x-.1,y+j*.043,.467,2*Math.sqrt(.045-(j*.043)**2),.008,.01,0xb8b1a6)
}
function canopy(g,w,y,c){
 g.quad([-w/2,y,.09],[w/2,y,.09],[w/2,y-.36,1.08],[-w/2,y-.36,1.08],c)
 const n=ceil(w/.23)
 for(let j=0;j<n;j++){
  const a=w*(j/n-.5),b=a+w/n
  g.quad([a,y-.36,1.08],[b,y-.36,1.08],[b,y-.50,1.08],[a,y-.5,1.08],c)
  g.triangle([a,y-.5,1.08],[b,y-.5,1.08],[(a+b)/2,y-.551,1.08],c)
 }
}
function eave(g,w,y,d=.66){
 const n=ceil(w/.17)
 g.box(0,y-.09,d*.36,w,.145,d*.91,oak)
 g.quad([-w/2,y,d],[w/2,y,d],[w/2,y+.26,-.06],[-w/2,y+.26,-.06],tile,1,0,0,1,.24)
 for(let j=0;j<n;j++){
  const x=w*(j+.5)/n-w/2
  g.quad([x-.033,y,d],[x+.033,y,d],[x+.033,y+.31,0],[x-.033,y+.31,0],0xa4a196)
  // Curved half-round ends on the lower eave.
  if(y<4.8){
   for(let k=0;k<5;k++){
    const point=(i,r,z)=>[x-r*cos(i*PI/5),y-.044+r*sin(i*PI/5),z]
    g.quad(point(k,.067,d+.028),point(k+1,.067,d+.028),point(k+1,.067,d-.122),point(k,.067,d-.122),k<3?0x898986:0x605e5b)
    g.quad(point(k,.067,d+.028),point(k,.05,d+.028),point(k+1,.05,d+.028),point(k+1,.067,d+.028),0xaaa8a2)
    g.triangle([x,y-.044,d+.017],point(k,.049,d+.017),point(k+1,.049,d+.017),0x464443)
   }
  }else g.panel(x,y-.011,d+.014,.107,.095,0x77746e)
 }
}
function doorway(g,silk){
 // An inset vestibule instead of the food stalls' service hatch. The
 // folded panels stand on the sill, leaving the centre sightline clear.
 g.surface('wood',()=>g.box(0,1.371,.178,2.677,2.22,.052,0x37281d))
 for(let k=-2;k<=2;k++)g.box(k*.487,2.19,.209,.308,.052,.034,0xffdf9f,14)
 for(const s of [-1,1]){
  g.box(.946*s,1.054,.244,.68,1.49,.094,0x61322a)
  g.panel(.946*s,1.066,.303,.575,1.29,0x988780,6)
  g.local(1.251*s,.315,s*1.07,()=>{
   g.box(0,1.34,.117,.712,2.097,.069,red)
   g.panel(0,1.55,.156,.604,1.456,0xe4cfac,4)
   g.box(0,.554,.165,.528,.294,.038,oak)
   g.box(0,1.293,.205,.034,.43,.049,gold)
   hinge(g)
  })
 }
 if(silk)tailor(g)
 else{
  dining(g)
  for(let j=-5;j<=5;j++){
   const x=j*.11
   g.box(x,1.36,.29,.028,2.1,.021,j%3===0?0x988071:0x543e32)
  }
  for(const s of [-1,1])for(let k=0;k<2;k++){
   const x=s*2.35,y=1.211+.59*k
   for(let i=0;i<4;i++)g.box(x-(i%2?.087:0),y+.09-i*.065,.277,i%2?.621:.811,.022,.009,0x976b46)
   for(let i=0;i<2;i++)g.box(x+.432*s,y+.065-i*.13,.276,.101,.104,.008,0x983b27)
  }
 }
}
// Entries are aligned in reading order as seen from across the street.
// West rows run south to north; east rows run north to south. At 89 the
// shallow facade meets an independently modelled courtyard (court17).
export const runs=[
 // side, start, end, eave height, finish, sign slots or residential bays
 [-1,0,12,6.45,'red',[0,10,16]], [1,0,12,6.45,'ash',[9,11,8]],
 [-1,12,24,6.2,'ash',[56,12,7]], [1,12,24,5.9,'ochre',[47,6,13]],
 [-1,24,37.8,6.24,'white',[54,55,11,8]], [1,24,43,6.45,'red',[14,7,9,68,12]],
 [-1,37.8,53,6.7,'ochre',[11,13,6,9]], [1,43,61,6.2,'ash',[8,12,11,7]],
 [-1,53,61.94,3.72,'ash',[10,14]],[-1,61.94,67.18,3.91,'ash',[30]], [1,61,72,6.46,'ochre',[10,13,15]],
 [-1,67.18,74.67,3.84,'ash',[57,17]], [1,78,86.4,6.34,'white',[72,32,7]], [1,86.4,94.66,6.18,'ash',[9,11]],
 [-1,87.17,106,6.15,'white',[15,13,11,7]], [1,94.67,106.33,10.8,'brick',[6,37,10]],
 [-1,106,119,6.72,'ash',[48,76,33]], [1,106.34,120,4.13,'ash',[51,75,74,73]],
 [1,120,136,6.4,'red',[50,78,77,70]], [-1,119,135,6.43,'red',[34,35,36,11]],
 [1,141,161,6.15,'ash',[71,10,42,43,67]], [-1,135,144,6.24,'white',[11,8]],
 [-1,144,152,6.94,'hall',[1]],[-1,152,170,6.3,'red',[46,45,82,83]],
 [1,165,181,6.04,'white',[9,11,12,6]], [-1,170,190,3.85,'ash',[79,80,11,81]],
 [1,181,211,6.5,'house',6],[-1,190,196.34,5.85,'white',[12,49]],
 [-1,196.34,206.97,4.12,'cafe',[38,38,38]], [-1,206.97,215,4.35,'house',2],
 [1,211,232,4.15,'house',4],[-1,215,233,6.15,'ash',[84,44,85,53]],
 [-1,233,238.7,3.86,'house',1],[-1,238.7,246.9,6.19,'white',[39]],
 [1,237.5,245.2,4.32,'white',[86,87]], [1,245.2,253.2,6.2,'silk',[3]],
 [-1,251.68,256.4,4.2,'ash',[40]],[-1,257.2,266.2,4.2,'red',[16,41]],
 [-1,266.2,276.4,4.2,'house',2],[1,257.9,270.7,6.34,'passage',3],
 [1,271,288,4.14,'house',3],[-1,276.4,298.5,6.1,'white',[88,52,89,9]],
 [1,288,306.7,6.25,'ash',[7,6,12,13]],[-1,298.5,314,4.25,'house',3],
 [1,306.7,315,6.4,'hall',[2]], [1,315,330,4.13,'house',3],
 [-1,314,339.8,4.4,'house',5],[-1,350.7,363,4.15,'house',3],[1,354,361.4,4.13,'house',2]
]
function shop(g,[side,a,b,h,style,labels],seed){
 const w=b-a,n=Array.isArray(labels)?labels.length:labels,span=w/n
 const restaurant=style==='hall',silk=style==='silk',house=style==='house'||style==='passage'
 const brick=style==='brick',cafe=style==='cafe'
 const frame=style==='red'||restaurant?red:style==='ochre'?0x714835:oak
 const masonry=brick?0xac674a:style==='white'||house?0xe6e0ce:style==='ochre'?0xc8a886:style==='red'?0xaf6555:0xa8a49e
 const d=seed<=1?7.2:brick?10.35:cafe?.72:style==='passage'?1.81:4.25+hash(seed)*1.9
 const gable=seed<2
 const offset=brick?4.605:cafe?4.22:gable?2.54:3.08+.24*hash(seed)
 g.local(side*offset,-(a+b)*.5,-side*PI/2,()=>{
  const wall=style==='ash'||brick?'brick':'plaster'
  g.surface(wall,()=>g.box(0,h/2,-d/2,w-.021,h,d,masonry,2))
  if(brick)brickHouse(g,w,d,h)
  else{
   const rise=gable?1.23:cafe?.38:1.0
   for(const end of [-1,1]){
    const x=w*.5*end
    g.surface(wall,()=>g.triangle([x,h,-d],[x,h,0],[x,h+rise,-d/2],masonry,2))
    g.quad([-w/2,h,-d/2+end*(d/2+.12)],[w/2,h,-d/2+end*(d/2+.12)],[w/2,h+rise,-d/2],[-w/2,h+rise,-d/2],tile,1)
   }
   g.box(0,h+rise,-d/2,w,.145,.17,tile)
   eave(g,w,h,.56)
   if(h>5.2)eave(g,w,3.53)
   services(g,w,h,seed)
  }
  g.box(0,.211,.13,w,.29,.36,0x89847e,7)
  for(let j=0;j<n;j++){
   const k=seed*13+j+2,x=(j+.5)*span-w/2
   g.local(x,0,0,()=>{
    const bar=span-.26
    g.box(-span*.5+.09,brick?1.76:h*.5,.089,.18,brick?3.52:h,.2,frame)
    jamb(g,-span*.5+.09,k,frame)
    if(h>5.2&&!brick){
     upperBay(g,bar,h,k,style,frame)
     if(side===1&&a===61&&j===0){
      g.box(0,4.371,.357,bar,.594,.127,oak)
      sign(g,69,0,4.371,.428,bar-.063,.55)
     }
     if(k%4===1||seed===0)cooling(g,-bar*.413,4.252)
    }
    if(style==='passage'&&j===1){hiddenCourt(g);return}
    if(cafe){
     if(j===1){
      coffee(g,bar,sign)
      g.box(0,2.894,.234,bar,.653,.128,0x463428)
      sign(g,38,0,2.894,.304,bar-.11,.598)
      canopy(g,bar+.17,3.636,0x5e5340)
     }else{
      residence(g,2.66,false,frame,k)
      pot(g,j===0?1.17:-1.17,.665,.159,1.235)
      pot(g,j===0?.51:-.51,.478,.151,.746)
     }
     return
    }
    if(house){
     const door=j===floor(n/2),u=door?2.05:Math.min(bar-.5,2.7)
     const lo=door?.3:1.14,hi=door?2.76:2.69
     g.box(0,(lo+hi)/2,.06,u+.22,hi-lo+.2,.183,frame)
     residence(g,u,door,frame,k)
     laneWindow(g,u,k,door)
     g.box(0,lo-.059,.184,u+.31,.115,.49,0xbcb19e)
     if(door){
      eave(g,2.96,3.11,.85)
      for(const s of [-1,1])lamp(g,s*1.21,2.72,.48)
      pot(g,-1.54,.52)
     }
     return
    }
    const id=labels[j],bw=restaurant?4.16:Math.min(3.6,bar-.08)
    const service=shopType(id)!=='stall'
    const glass=!service&&k%5===1?4:[35,40,41,45,46,47,50,70,71].includes(id)?6:3
    const interior=[0xc0a384,0xecceb6,0x877869,0x928580,0x998a86,0xa2a6ac][k%6]
    if(glass===3)halfPanel(g,0,1.44,.025,bar,2.37,interior,glass)
    else g.panel(0,1.44,.025,bar,2.37,interior,glass)
    if((k%3===0||glass===6)&&!restaurant&&!silk){
     for(let i=0;i<4;i++)g.box((i-1.5)*bar*.243,1.33,.088,.041,2.224,.037,k%2?0x351b18:0x514239)
     g.box(0,2.22,.082,bar,.044,.093,0x693b2c)
    }
    g.box(0,2.878,.153,bar+.06,.812,.309,restaurant?0x322521:frame)
    const signHeight=restaurant?.896:.71
    const board=id===39?bar-.252:service?bar-.086:bw
    g.box(0,2.89,.325,board+.074,signHeight+.044,.067,[32,47,56].includes(id)?0xa52b20:iron)
    if(id!==39&&id!==40)moulding(g,board,signHeight,frame,k)
    if(id!==39&&id!==40)sign(g,id,0,2.9,.371,board,signHeight)
    if(id===17){
     g.box(0,.548,.214,bar-.287,.83,.327,0x613e29)
     g.box(0,.978,.247,bar-.186,.076,.424,0xba9465)
     for(let l=0;l<11;l++){
      const u=bar*(l-5)*.074
      g.box(u,1.176,.286,bar*.064,.318,.144,l%2?0xf0c88c:0xb99969)
      for(let r=0;r<3;r++)g.panel(u,1.247-r*.093,.359,.046,.042,0x5a3429)
     }
    }
    if([33,34,35,36].includes(id)){
     g.pillar(-bar*.47,.379,.135,2.31,.081,0xab3824)
     g.box(bar*.47,3.949,.473,.177,.813,.196,0xb6b4a0)
    }
    if(shopType(id)==='entry'){
     portico(g,bar,id,lamp,pot)
     return
    }
    if(restaurant||silk){
     for(const s of [-1,1]){
      const xx=s*2.35
      g.box(xx,1.343,.096,1.73,2.22,.207,oak)
      g.panel(xx,1.343,.207,1.54,2.04,C,6)
      for(const v of [1.4,3.23])g.pillar(s*v,.23,.118,2.358,.119,restaurant?red:oak)
      if(silk){
       // Two vertical strips, cropped from horizontal letter cells.
       const row=s>0?20:21
       for(let i=0;i<7;i++){
        const cx=s*1.552,y=2.305-i*.279
        inset(g,row,cells,cx,y,.42,.26,.278,.027+i*.139,.163+i*.139)
       }
      }else{
       for(let i=0;i<2;i++)g.box(xx,1.211+.59*i,.234,1.12,.45,.053,i===0?0xead690:0xffe0aa)
       lamp(g,s*2.83,2.76,.679,.275)
      }
      pot(g,s*2.49,.677,.143,1.36)
     }
     doorway(g,silk)
     g.box(0,.148,.42,3.38,.185,.9,0xbab1a5,7)
     g.box(0,.261,.303,3.17,.103,.653,0xd5c8ac,7)
     if(id===1)sign(g,22,2.352,1.86,.302,1.27,.32)
    }else{
     valance(g,id,bar,k,sign)
     if(id!==17&&(k%5!==1||service))shopCounter(g,id,bar,k,sign)
     else{
      for(const s of [-1,1])g.box(.46*s,1.39,.087,.07,2.25,.115,0x6a5140)
      pot(g,bar*.36,.48)
     }
     if((k%4===1&&!service)||seed===0)lamp(g,-bar*.43,2.325,.49,.19)
     if(k%5===4&&id<30)canopy(g,bar,2.56,k%2?0x97362b:0xc69b66)
     if([68,73,74,84,89].includes(id)||[6,7,10,11,12,14,16].includes(id)&&k%3===1){
      blade(g,bar*.388,id,signs[id][0],(g,i,x,y,z,w,h,lo,hi)=>inset(g,i,cells,x,y,z,w,h,lo,hi))
     }else if(k%3===0&&id<30&&id!==17){
      // Projecting signs read correctly from either approach.
      g.box(bar*.405,3.347,.693,.048,.061,1.29,iron)
      g.box(bar*.405,2.961,1.025,.085,.612,.74,oak)
      for(const s of [-1,1])g.local(bar*.405,1.025,s*PI/2,()=>sign(g,[9,13].includes(id)?29:[6,7,14,15].includes(id)?28:27,0,2.96,.047,.71,.472))
     }
    }
   })
  }
 })
}
// Five axes, red-brown folding windows, pilasters and the small central
// third-storey balcony in the May 2025 restoration photographs.
function bookshop(g){
 const limestone=0xe8e1d2,stone=0xf4eee5,brown=0x6c3427
 g.local(-4.93,-80.92,PI/2,()=>{
  g.box(0,6.035,-5.2,13.8,12.07,10.4,limestone)
  for(const s of [-1,1]){
   for(const x of [1.67,6.58])g.box(x*s,6,.138,.33,11.97,.345,stone)
   g.pillar(6.22*s,.31,.14,11.99,.066,0x465966)
  }
  for(const y of [.51,3.86,4.06,8.01,11.58,12.03])g.box(0,y,0,13.93,.148,.728,stone)
  for(let i=-2;i<=2;i++){
   const x=i===0?0:Math.sign(i)*(abs(i)===1?2.85:5.12)
   for(let j=0;j<3;j++){
    const w=j===0?(i===0?2.77:1.747):1.184,h=j===0?3.13:2.22
    const y=j===0?1.89:6.51+(j-1)*3.48
    g.box(x,y,.083,w+.22,h+.21,.213,stone)
    g.box(x,y,.194,w,h,.075,brown)
    g.panel(x,y,.237,w-.163,h-.177,C,4)
    g.box(x,y-h/2-.053,.167,w+.39,.094,.38,stone)
    for(const s of [-1,1])g.box(x+s*w*.31,y,.266,.056,h,.082,brown)
    if(j===0&&!i)g.box(x,.619,.286,w,.58,.109,brown)
    if(j===1&&i!==0){
     g.box(x,4.84,.085,1.43,.55,.19,stone)
     g.box(x,4.84,.174,1.28,.451,.03,limestone)
    }
   }
  }
  chocolate(g,sign)
  for(let j=0;j<36;j++)g.box((j-17.5)*.382,11.75,.31,.152,.22,.23,stone)
  for(let i=0;i<8;i++)for(const s of [-1,1])g.box(s*1.17,7.15+i*.104,.125+i*.072,.243,.101,.36+i*.097,stone)
  g.box(0,8.03,.751,2.83,.298,1.59,stone)
  for(const h of [8.21,8.74,8.94])g.box(0,h,1.53,2.787,.054,.049,iron)
  for(let i=-8;i<=8;i++)g.box(.167*i,8.53,1.532,.025,.786,.027,iron)
  for(const x of [-6.58,6.58,0])g.box(x,12.345,0,x===0?2.13:.68,.68,.61,stone)
  for(let j=0;j<2;j++){
   const s=j?1:-1
   g.quad([-7,12.078,-5+s*5.1],[7,12.078,-5+s*5.1],[7,13.88,-5],[-7,13.88,-5],0x815243,1)
  }
 },12.5/13.8,8.3/10.4)
}
function forecourt(g){
 // The gate's two neighbours have deliberately different silhouettes.
 for(const side of [-1,1]){
  const x=side*6.14,b=side<0
  g.box(x,1.69,.076,7.16,3.38,.22,b?0xece0d1:0xc6ae94)
  if(b)halfPanel(g,x,1.51,.205,6.92,2.52,C,3)
  else g.panel(x,1.51,.205,6.92,2.52,0xc6bcb4,4)
  if(b)for(let j=-2;j<=2;j++){
   g.box(x+1.33*j,2.26,.326,1.09,.545,.046,0xffdfad)
   for(let k=0;k<5;k++){
    const u=x+j*1.33+(k-2)*.19
    g.box(u,2.29,.357,.121,.205,.017,k%2?0xd9935b:0xb56133,0,.144,.017)
    g.box(u,2.415,.357,.148,.035,.019,0xf9eadd)
    g.box(u,2.108,.357,.131,.023,.023,oak)
   }
  }
  for(let i=-2;i<=2;i++)g.box(x+i*1.345,1.52,.258,.056,2.62,.075,b?0xc2763f:0x241d1a)
  g.box(x,.615,.409,6.91,.848,.52,b?0xdcbf99:0x9d2719)
  g.box(x,1.052,.458,6.99,.066,.576,0xdcc2a7)
  g.box(x,2.884,.46,7.16,.139,.735,b?0xcf602a:0xa78d6a)
  for(let i=-4;i<=4;i++)g.box(x+i*.74,2.796,.692,.14,.045,.134,0xffda97)
  if(b){
   g.box(x,4.797,.094,7.16,3.52,.414,0xeee6da)
   g.panel(x-1.517,5.365,.312,3.359,1.732,C,4)
   halfPanel(g,x+2.041,5.4,.328,1.844,1.844,C,5)
   sign(g,19,x-1.23,4.07,.339,4.65,.647)
   sign(g,18,x-1.23,3.56,.341,2.762,.53)
   sign(g,4,x+2.05,3.38,.344,2.492,.463)
   for(let i=-2;i<=2;i++){
    g.box(x+i*1.36,6.649,.236,.032,.196,.453,iron)
    g.box(x+i*1.36,6.73,.493,.278,.112,.142,iron)
   }
  }else{
   g.box(x,3.765,.183,7.2,1.58,.41,0xd2bda7)
   g.box(x,4.6,.123,7.23,.096,.747,0x89776b)
   g.box(x,2.981,.239,7.21,.081,.653,0xefdbba)
   for(let j=0;j<32;j++){
    const p=(i,r)=>[x+cos(i*PI/16)*r,6.336+sin(i*PI/16)*r,.019]
    g.triangle([x,6.336,.019],p(j,.324),p(j+1,.324),0x251f1b)
    g.quad(p(j,.326),p(j+1,.326),p(j+1,.416),p(j,.416),0xc4b5a3)
   }
   for(let i=-3;i<=3;i++)g.box(x,6.336+i*.066,.038,.486,.027,.031,0x794536)
  }
  for(let i=0;i<2;i++){
   const u=side*(i*.669+1.426)
   g.pillar(u,-.921,.133,.54,.071,0xa39985)
   g.pillar(u,-.921,.668,.053,.081,0xe0c69c)
  }
 }
 // One wine-red parasol with valance, beside the east plinth.
 g.pillar(2.966,1.462,.136,2.55,.039,iron)
 const p=(i,r,h)=>[2.966+cos(i*PI/16)*r,h,1.462+sin(i*PI/16)*r]
 for(let i=0;i<32;i++){
  const a=p(i,1.286,2.288),b=p(i+1,1.286,2.288)
  g.triangle([2.966,2.813,1.462],a,b,0x983632)
  g.quad(a,b,p(i+1,1.286,2.176),p(i,1.286,2.176),0x802f28)
  g.triangle(p(i,1.286,2.176),p(i+1,1.286,2.176),p(i+.5,1.286,2.131),0x962f28)
 }
 for(const side of [-1,1])g.local(side*3.285,1.763,side*.12,()=>{
  for(const y of [.25,1.09])g.box(0,y,0,1.811,.046,.049,0xadaaa4)
  for(let i=-6;i<=6;i++)g.box(i*.147,.667,0,.025,.86,.025,0xbeb9ae)
  for(const s of [-1,1])g.box(s*.884,.182,0,.053,.084,.528,0x8d8477)
 })
}
function stone(g){
 // The continuous stone courses and drains live in furong-ground.js.
 for(const [dist,id] of [[74,23],[163,24],[249,25],[3.1,5]]){
  const s=id===25||id===5?-1:1
  g.local(s*2.14,-dist+.905,0,()=>{
   g.pillar(0,0,.114,2.382,.039,0x685c4d)
   g.box(0,2.329,0,1.185,.364,.08,0xbbb5ae)
   sign(g,id,0,2.329,.044,1.162,.335)
  })
 }
}
function swags(g){
 for(const d of [16,23,39,51,82,89,96,103,131,160,177,184,191,271,284,296]){
  for(let i=-8;i<8;i++){
   const p=(n,y)=>[n*.4,4.351+n*n*.009+y,-d]
   g.quad(p(i,0),p(i+1,0),p(i+1,.026),p(i,.026),iron)
   if(i%3===0){
    const y=p(i,0)[1]
    g.pillar(i*.4,-d,y-.132,.142,.011,oak)
    lamp(g,i*.4,y-.344,-d,.213)
   }
  }
 }
}
export function furongWalk(g){
 // South wall of the 69 courtyard. The actual stone carving is only
 // represented by its framed form. An old stone crossing is included.
 g.local(-167.506,345.52,PI,()=>{
  for(const s of [-1,1]){
   g.box(s*2.78,1.508,-2.609,4.08,1.39,.092,0x807d74)
   for(let i=0;i<3;i++){
    const x=s*(1.48+1.297*i)
    g.box(x,1.503,-2.528,1.24,1.31,.101,0xb1aaa1)
    g.panel(x,1.49,-2.47,1.14,1.2,0x918f87,2)
    // Reliefs of local roofs and a willow, without fabricated inscriptions.
    for(let j=0;j<4;j++){
     const a=x-.376+j*.23
     const y=1.41+hash(j+i)*.36
     g.box(a,y-.104,-2.443,.17,.21,.029,0x99968d)
     g.box(a,y,-2.429,.249,.067,.064,0xbfb9ab,0,.173,.041)
    }
   }
   for(let i=0;i<2;i++)g.box(s*(1.74+i*2),2.273,-2.613,1.38,.107,.089,0x664d44)
  }
  g.box(0,1.52,-2.598,1.15,1.389,.119,0x752e21)
  halfPanel(g,0,1.5,-2.521,.813,1.361,C,13)
  g.box(0,2.418,-2.758,10.39,.146,.59,tile)
  g.box(0,.371,0,.928,.19,5.251,0xafa699,7)
  for(let i=-2;i<=2;i++)g.box(0,.465,i*1.03,.918,.036,1.019,0xc7bfac,2)
 })
 g.local(-131.75,594,.065142,()=>{
  stone(g)
  runs.forEach((run,i)=>shop(g,run,i))
  bookshop(g)
  forecourt(g)
  swags(g)
  for(const s of [-1,1]){
   for(const d of [76,138,163,235,252]){
    // Small planters flank the side passages. Avoid a fictitious avenue
    // of street trees along the cramped commercial spine.
    if(s===1&&d===252)continue
    pot(g,s*2.697,-d+.52,.17,1.31)
    pot(g,s*2.697,-d-.35,.16,.84)
   }
  }
 })
}
