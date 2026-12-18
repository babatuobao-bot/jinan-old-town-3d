// Two connected walks, in metres. Photo keys and measured vs inferred features
// are documented in audit/waterfront-walk.md. No image pixels are bundled here.
import {forEachCanalFront,customShop,bank} from './canal.js'
import {stonework,fretwork,pulls,trellis,gateway,timberGate,dyeDoor,bookstall,scallops,signboard,teaService,wharfRails,canalFoot,paving,hutTrim} from './waterfront-detail.js'
import {ringArea} from './geometry.js'
const {PI,sin,cos,atan2,hypot}=Math
const both=[-1,1],Y=1.16,oak=0x573728,ink=0x322f2c,granite=0xb2a99b,clay=0x796e68,white=0xffffff
const boards=[
 ['青稚护手霜','#bee3bf','#295851'],['JI NAN','#dad6cc','#fffdf2'],['济 南','#dad6cc','#fffdf2'],['曲水亭街 15 号','#126074','#fff'],
 ['正宗成都采耳','#411f18','#ebbe67'],['济南手绘漫像','#f5c96c','#24395c'],['茗茶   啤酒','#302b2f','#abe9b1'],['手冲   酸梅汤','#242231','#fe7b6d'],
 ['涵作雲扎染','#c89634','#3d2718'],['院書花百','#2d2621','#91ceb2'],['店書陌阡','#63a68d','#201918'],['百小花茶铺','#215741','#ffe4a2'],
 ['景韵阁掐丝珐琅','#5f2821','#f4d290'],['玉萱阁鲁绣','#502a25','#ebcf98'],['百花洲 · 茶舫','#34251f','#dab46e'],['济南百花洲传统工艺工作站','#34312c','#dfbf7f']
]
export function waterfrontAtlas(source,night){
 const c=document.createElement('canvas')
 c.width=c.height=source.image.width
 const p=c.getContext('2d')
 p.drawImage(source.image,0,0)
 p.scale(c.width/2048,c.height/2048)
 p.textAlign='center';p.textBaseline='middle'
 function cell(i,fn){
  p.save();p.translate((i%4)*512,Math.floor(i/4)*512)
  p.beginPath();p.rect(0,0,512,512);p.clip()
  p.fillStyle=night?'#1a1006':'#fff';p.fillRect(0,0,512,512)
  fn();p.restore()
 }
 for(let k=0;k<4;k++)cell(8+k,()=>{
  for(let j=0;j<4;j++){
   const [word,bg,fg]=boards[k*4+j],y=8+j*124
   p.fillStyle=night?'#251608':bg;p.fillRect(0,y,512,124)
   if(k===0&&(j===1||j===2)&&!night){
    p.save();p.shadowOffsetX=4;p.shadowOffsetY=4;p.shadowBlur=3;p.shadowColor='#573f29'
   }
   p.font=(k===0?'bold 87px "PingFang SC"':'bold 92px "Kaiti SC"')+',STKaiti,KaiTi,serif'
   p.fillStyle=night?'#ffca78':fg;p.fillText(word,256,y+65,452)
   if(k===0&&(j===1||j===2)&&!night)p.restore()
   if(k!==0){
    p.lineWidth=2;p.strokeStyle=night?'#ac6120':fg;p.strokeRect(18,y+9,476,106)
   }
  }
 })
 // Timber screens have two rails, recessed panels, bronze catches and the
 // reflection of sky above a darker foot. Keep the light map in register.
 let seed=41539
 const rand=()=>((seed=(seed*16807)%2147483647)/2147483647)
 cell(3,()=>{
  const box=(x,y,w,h,c)=>{p.fillStyle=c;p.fillRect(x,y,w,h)}
  const glass=p.createLinearGradient(0,20,0,360)
  glass.addColorStop(0,night?'#fdcf83':'#132427')
  glass.addColorStop(.25,night?'#d89246':'#50626a')
  glass.addColorStop(.68,night?'#9e5318':'#384039')
  glass.addColorStop(1,night?'#ffb45b':'#202727')
  box(0,0,512,512,night?'#130800':'#432d25')
  for(let j=0;j<4;j++){
   const x=j*128
   box(x+1,0,3,512,'#130f0f')
   box(x+6,8,2,492,night?'#231006':'#855d42')
   box(x+13,8,103,304,glass)
   if(!night)for(let k=0;k<265;k++){
    const h=202*rand(),u=x+14+rand()*93
    box(u,22+h,2+rand()*5,rand()*12,h<105?'#22341a43':'#85946e22')
   }
   const divider=night?'#241307':'#341f18'
   for(let k=0;k<5;k++){
    const t=x+11+k*25
    box(t,8,5,311,divider)
    box(t+1,8,1,307,night?'#3e2311':'#805442')
    for(const y of [11,72,255]){
     box(t,y,27,4,divider)
     if(k<4)box(t+13,y,3,13,divider)
    }
   }
   for(const y of [24,47,92,222,240,273,295])box(x+13,y,103,5,divider)
   for(const y of [322,395]){
    const h=y===322?65:92
    box(x+13,y,103,h,night?'#120a03':'#201310')
    box(x+16,y+4,97,h-7,night?'#291708':'#865238')
    box(x+19,y+7,91,h-13,night?'#190c03':'#563326')
    p.strokeStyle=night?'#482b0a':'#916546';p.lineWidth=2
    p.strokeRect(x+24,y+13,80,h-24)
    p.beginPath();p.ellipse(x+65,y+h/2,15,12,0,0,2*PI);p.stroke()
   }
   const b=x+(j%2?8:118)
   box(b-5,260,11,55,night?'#693814':'#ac7939')
   box(b-2,269,5,33,night?'#80491a':'#e9c07a')
  }
  for(let j=0;j<512;j+=2)box(j,300+22*rand(),1,211,'rgba(12,5,2,'+rand()*.22+')')
 })
 cell(6,()=>{
  // A spare row supplies small painted plaques below the red awnings.
  const motifs=()=>{
   for(const [j,word] of ['茶','泉','梅','济南'].entries()){
    const x=102*j
    p.fillStyle=night?'#542511':['#b4ab5f','#b14336','#b93346','#f7ecd1'][j]
    p.fillRect(x,0,103,99)
    p.lineWidth=2;p.strokeStyle=night?'#dfac64':'#eed1a0'
    p.strokeRect(x+6,7,90,83)
    p.fillStyle=night?'#ffd396':j===3?'#ae3227':'#ffedc8'
    p.font='bold 69px STKaiti,KaiTi,serif';p.fillText(word,x+51,53,81)
   }
  }
  if(night){
   p.fillStyle='#79451a';p.fillRect(0,384,512,128)
   motifs()
   return
  }
  // Shaded plaster above the plinth. Spare strip holds indigo garments.
  const tone=p.createLinearGradient(0,0,0,381)
  tone.addColorStop(0,'#9a9386');tone.addColorStop(.14,'#ddd7c7')
  tone.addColorStop(.44,'#f7f4eb');tone.addColorStop(.83,'#f8f6ef');tone.addColorStop(1,'#c6bfb2')
  p.fillStyle=tone;p.fillRect(0,0,512,387)
  for(let i=0;i<2600;i++){
   p.fillStyle=rand()>.5?'#3a240707':'#fffaff14'
   p.beginPath();p.ellipse(512*rand(),382*rand(),rand()*31,rand()*10,rand()*3,0,PI*2);p.fill()
  }
  for(let k=0;k<180;k++){
   const x=rand()*512
   p.fillStyle='#5e46270f';p.fillRect(x,0,.5+rand()*2,rand()*123)
  }
  p.fillStyle='#202629';p.fillRect(0,386,512,126)
  for(let i=0;i<16;i++){
   const x=31*i+14,y=408+rand()*13
   p.fillStyle=['#253b60','#45596c','#818c9c','#464968','#c7bfa6'][i%5]
   p.beginPath();p.moveTo(x,y+6);p.lineTo(x+16,y)
   p.lineTo(x+32,y+6);p.lineTo(x+39,y+65);p.lineTo(x-6,y+64);p.fill()
   for(let a=0;a<6;a++){
    p.fillStyle='#1924534a';p.fillRect(x+a*5,y+6,2,57)
    for(let b=0;b<7;b++){
     p.fillStyle=rand()<.55?'#ded9d386':'#9fa0c696'
     p.fillRect(x+a*5+2,y+8+b*8,1.8,2)
    }
   }
  }
  motifs()
 })
 cell(4,()=>{
  const words=['民俗书画院','第一等好事還是讀書','幾百年人家無非積善','濟南','济南']
  words.forEach((word,k)=>{
   const y=k===0?136:9,h=501-y,x=8+99.2*k
   p.fillStyle=night?'#2d1709':['#922727','#80c4b5','#b7e6d9','#f5f0e4','#f6f0e4'][k]
   p.fillRect(x,y,99.2,h+4)
   p.save();p.translate(x+49.6,y);p.scale(1,h/(word.length*100))
   p.font='bold 81px "Kaiti SC",STKaiti,KaiTi,serif'
   for(const [j,glyph] of Array.from(word).entries()){
    p.fillStyle=night?'#d59045':k===0?'#efbb64':'#272124'
    if(k===4&&!night){
     const gradient=p.createLinearGradient(-21,j*100+30,31,j*100+84)
     ;['#689f7f','#bf5843','#e8ab58','#5997a4','#c09454'].forEach((col,i)=>gradient.addColorStop(i/4,col))
     p.fillStyle=gradient
    }
    p.fillText(glyph,0,j*100+56,93)
   }
   p.restore()
  })
  p.fillStyle=night?'#2c1806':'#972722';p.fillRect(0,0,106,128)
  p.fillStyle=night?'#f0a443':'#ffcc69'
  p.save();p.scale(1,4.2)
  p.font='bold 22px "Kaiti SC",STKaiti,KaiTi,serif'
  p.fillText('境仙間人',56,16,89);p.restore()
 })
 cell(5,()=>{
  const t=p.createLinearGradient(0,0,0,512)
  t.addColorStop(0,night?'#e2ae74':'#384345')
  t.addColorStop(.57,night?'#c77930':'#586364')
  t.addColorStop(1,night?'#8d5311':'#262e2c')
  p.fillStyle=t;p.fillRect(0,0,512,512)
  p.fillStyle=night?'#28180d':'#262120'
  for(const x of [0,256])for(const y of [0,256]){
   const r=(a,b,w,h)=>p.fillRect(x+a,y+b,w,h)
   for(let k=0;k<3;k++){
    const u=k*38
    r(u,0,9,102-u);r(0,u,102-u,9)
    r(247-u,0,9,102-u);r(154+u,u,102-u,9)
    r(u,154+u,9,102-u);r(0,247-u,102-u,9)
    r(247-u,154+u,9,102-u);r(154+u,247-u,102-u,9)
   }
   for(const d of [0,94,153,248]){r(d,0,8,256);r(0,d,256,8)}
   p.beginPath();p.strokeStyle=p.fillStyle;p.lineWidth=8
   p.arc(x+128,y+128,30,0,2*PI);p.stroke()
  }
 })
 // Hand-drawn approximation of the two motifs on the tea courtyard's gable.
 cell(12,()=>{
  if(night)return
  p.fillStyle='#b4b4b1';p.fillRect(0,0,512,512)
  for(let j=0;j<34;j++)for(let i=-1;i<13;i++){
   p.fillStyle='hsl(210 5% '+(59+4*cos(j*6.66+i*31))+ '%)'
   p.fillRect(40*i+20*(j%2),15*j,39,14)
  }
  const grad=p.createLinearGradient(228,170,294,358)
  grad.addColorStop(0,'#333b42');grad.addColorStop(.34,'#687078');grad.addColorStop(.58,'#353839');grad.addColorStop(1,'#1c2125')
  p.fillStyle=grad
  p.fill(new Path2D('M172 224 L209 146 L203 110 L223 133 L232 108 L237 132 Q304 110 347 174 Q391 184 418 175 Q470 159 470 235 Q501 245 491 344 Q467 318 462 258 L451 322 L469 364 L462 442 L443 450 L454 374 L427 324 L409 348 L386 440 L373 445 L389 347 L411 290 L399 271 Q366 307 302 285 L298 353 L310 449 L291 449 L282 358 L279 305 L253 368 L240 443 L223 444 L235 364 L256 276 Q239 244 259 195 L240 182 L211 222 L201 243 L180 242 Z'))
  p.strokeStyle='#262a2c';p.lineWidth=2
  for(let i=0;i<45;i++){
   p.beginPath();p.moveTo(235+i*2,132+sin(i*3)*5+i*.72)
   p.quadraticCurveTo(276+i,133+i*.8,308+i,205-12*sin(i));p.stroke()
  }
  p.fillStyle='#161416';p.beginPath();p.arc(216,164,5,0,PI*2);p.fill()
  // Layered ink washes on the shoulder, cheek and haunches.
  for(const [x,y,r,w,h] of [[286,198,.44,40,77],[408,223,-.1,51,45],[353,211,-.84,46,27],[217,184,.44,14,33]]){
   p.save();p.translate(x,y);p.rotate(r);p.scale(w,h)
   const ink=p.createRadialGradient(0,0,0,0,0,1)
   ink.addColorStop(0,'#b3bcc470');ink.addColorStop(.61,'#94989e48');ink.addColorStop(1,'#afb5bf00')
   p.fillStyle=ink;p.fillRect(-1,-1,2,2);p.restore()
  }
  p.strokeStyle='#2524248e';p.lineWidth=2
  for(let j=0;j<20;j++){
   p.beginPath();p.moveTo(456+j*.71,196)
   p.bezierCurveTo(487+j*.66,235,469+j*.7,316,500-4*sin(j),342+j);p.stroke()
  }
  p.fillStyle='#7c8388';p.beginPath();p.ellipse(185,225,5,3,.7,0,2*PI);p.fill()
  p.strokeStyle='#ba3548';p.lineWidth=4
  for(let j=0;j<17;j++){
   p.beginPath();p.moveTo(55+j*.9,159+j*.65)
   p.quadraticCurveTo(73+j,179-j,115+j*.9,181-j)
   p.quadraticCurveTo(116-j,207+j,87,231-j*.8);p.stroke()
  }
  p.stroke(new Path2D('M85 382 L84 248 Q119 228 125 166 L103 167 Q91 126 78 167 L53 159 Q34 212 84 248 M53 159 Q102 199 84 248 M125 166 L86 210 M85 313 Q61 271 33 272 Q44 309 85 313 L140 260 Q134 313 85 321'))
 })
 // Three patterned lengths of cloth under daylight and warm evening light.
 cell(14,()=>{
  // Indigo resist, blossom rosettes and a gold silk panel. Low frequency
  // distortions and tiny gaps between folds keep dye edges irregular.
  for(let k=0;k<3;k++){
   const cx=8+165*k
   if(night){
    p.fillStyle=['#3b1210','#5a2507','#1b1217'][k]
    p.fillRect(cx,0,166,512)
    continue
   }
   for(let y=0;y<512;y+=2)for(let x=0;x<165;x++){
    const a=x-82+1.5*sin(y*.13)+2*rand()
    const b=k===2?y-256:(y-256)*.332+2*rand()
    const theta=atan2(b,a),r=hypot(a,b)
    const d=r+10*sin(theta*6)+3*cos(theta*19)+5*rand()
    let c
    if(k===2){
     const cloud=sin(a*.17)*cos(b*.23)+sin(a*.43+b*.14)+.72*rand()
     c=cloud>1.36?'#e3e8ec':cloud>.88?'#94adc4':cloud>.3?'#495e9c':'#0a3677'
    }else if(d<49){
     const star=(sin(theta*6)+1)*.5
     c=star<.5&&r>7?k?'#fbd245':'#e7e2cf':star>.89?'#a34e1c':k?'#d59123':'#b79158'
    }else if(k===0){
     c=d<54?'#e1986d':d<60?'#e3d3c8':d<69?'#b5255a':d<77?'#741e40':'#14204d'
    }else c=d<58?'#ec7c29':d<68?'#997126':d<77?'#56742b':'#edae21'
    p.fillStyle=c;p.fillRect(cx+x,y,1,2)
   }
   for(let x=0;x<165;x++){
    p.fillStyle='rgba(8,4,1,'+(.082+.073*cos(x*.24)+.05*rand())+')'
    p.fillRect(cx+x,0,1,512)
   }
  }
 })
 cell(15,()=>{
  // Reed mat and narrow board grain.
  for(let i=0;i<256;i++){
   p.fillStyle=night?'#613211':'hsl(38 35% '+(59+13*sin(i*9)+8*cos(i))+ '%)'
   p.fillRect(0,i*2,512,2)
  }
  p.fillStyle='#24190233'
  for(let j=0;j<512;j+=11)p.fillRect(j,0,1,512)
 })
 const t=new source.constructor(c)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
function vertical(g,i,x,y,z,w,h){
 const a=w/2,b=h/2
 g.quad([x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z],white,4,i*.2+.004,.009,(i+1)*.2-.004,i===0?.734:.989)
}
function board(g,i,x,y,z,w,h){
 const v=1-(i%4+1)/4
 g.box(x,y,z-.042,w+.046,h+.043,.072,i<3?0xc8c9c3:oak)
 g.quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],white,8+(i>>2),0,v+.009,1,v+.241)
}
function frame(g,x,y,z,w,h,c,t=5,fill=0xffefe0){
 if(t===3){
  const l=x-w/2,r=x+w/2,d=y-h/2,u=y+h/2,b=d+h*.38
  g.surface('wood',()=>g.quad([l,d,z],[r,d,z],[r,b,z],[l,b,z],fill,t,0,0,1,.38))
  g.surface('glass',()=>g.quad([l,b,z],[r,b,z],[r,u,z],[l,u,z],fill,t,0,.38,1,1))
 }else if(t===5)g.surface('glass',()=>g.panel(x,y,z,w,h,fill,t))
 else g.panel(x,y,z,w,h,fill,t)
 for(const s of both){
  g.surface('wood',()=>{
   g.box(x+s*w*.5,y,z+.018,.074,h+.05,.09,c)
   g.box(x,y+s*h*.5,z+.021,w,.075,.088,c)
   if(t===3)g.box(x+s*w*.25,y,z+.022,.029,h,.058,c)
  })
 }
 if(t===3)pulls(g,x,y-.16,z+.043)
}
function lantern(g,x,y,z,paper=false){
 const red=paper?0xffe3ab:0xe14429
 const bands=paper?6:8,n=paper?12:16,r=paper?.157:.25
 const dot=(i,f,d=0)=>{
  const theta=i*2*PI/n
  const w=r*(.48+.52*sin(PI*f)**(paper?.41:.82))+d
  return [x+w*cos(theta),y+(f-.5)*.464,z+w*sin(theta)]
 }
 for(let j=0;j<bands;j++){
  const a=j/bands,b=(j+1)/bands
  for(let i=0;i<n;i++){
   g.quad(dot(i,a),dot(i+1,a),dot(i+1,b),dot(i,b),red,13)
   if(!paper||i%2===0){
    const th=paper?.043:.017
    g.quad(dot(i-th,a,.003),dot(i+th,a,.003),dot(i+th,b,.003),dot(i-th,b,.003),paper?ink:0xe1a751)
   }
  }
 }
 for(const s of both)g.pillar(x,z,y+s*.246-.021,.052,paper?.101:.129,paper?ink:0xb9802e)
 g.pillar(x,z,y+.263,.209,.013,ink)
 if(!paper){
  g.pillar(x,z,y-.326,.072,.06,0xf6c751,.043)
  for(let i=0;i<11;i++){
   const d=.126+.051*(1+sin(4*i))
   g.pillar(x+.038*cos(2.4*i),z+.038*sin(2.4*i),y-.316-d,d,.009,0xd9a434,.006,4)
  }
 }
}
function disk(g,x,y,z,r,c,n=8){
 const point=a=>[x+cos(a)*r,y,z+sin(a)*r]
 for(let i=0;i<n;i++)g.triangle([x,y,z],point((i+1)*2*PI/n),point(i*2*PI/n),c)
}
function blooms(g,x,y,z,r,flowers=false){
 const colors=[0x295730,0x98a84d,0x49743b,0x728f39,0x5d8546]
 const phase=x*7+z*11+1.25
 for(let i=0;i<20;i++){
  const a=2.39996*i+phase,d=r*(1.31-i*.034),h=r*(.86+i*.042+.28*cos(a))
  const p=(u,v,t)=>[x+d*u*cos(a)+r*v*sin(a),y+h*t,z+d*u*sin(a)-r*v*cos(a)]
  const col=colors[i%5],base=p(.067,0,0),tip=p(1.15,0,.59+.23*sin(i))
  for(const s of both){
   const mid=p(.73,.16*s,.78)
   g.quad(base,p(.38,.129*s,.68),mid,p(.66,0,.97),col)
   g.triangle(mid,p(.66,0,.97),tip,i%3?col:0x96a346)
  }
  if(i%5===2&&flowers){
   const root=p(.63,0,.97)
   for(let j=0;j<5;j++){
    const f=t=>p(.63+.155*cos(t),.155*sin(t),1.044+.029*cos(t))
    g.quad(root,f(j*1.256),f(j*1.256+.493),f(j*1.256+1.14),i%3?0xf6959d:0xffebe1)
   }
   const [X,A,Z]=p(.63,0,1.017)
   disk(g,X,A,Z,r*.046,0xf9c23d,5)
  }
 }
}
function pot(g,x,y,z,r,bud=true){
 const c=bud?0x995736:0x6b7365
 g.pillar(x,z,y,r*.138,r*.72,c,r*.72,9)
 g.pillar(x,z,y+r*.13,r*1.41,r*.645,c,r,9)
 g.pillar(x,z,y+r*1.42,r*.198,r*1.04,bud?0xc17c56:0x82887e,r*1.04,9)
 g.pillar(x,z,y+r*1.61,r*.055,r*1.04,0xcea884,r*.92,9)
 disk(g,x,y+r*1.636,z,r*.944,0x4e3926,9)
 blooms(g,x,y+r*1.59,z,r*1.47,bud)
}
function limewash(g,x,lo,z,w,hi,c=white){
 g.surface('plaster',()=>g.quad([x-w/2,lo,z],[x+w/2,lo,z],[x+w/2,hi,z],[x-w/2,hi,z],c,6,0,.276,1,.791))
}
function canopy(g,x,y,w,c,ext=.96){
 scallops(g,x,y,w,ext,c)
}
function roof(g,width,h,depth,tile=0x686769){
 const q=width*.5+.04,peak=h+depth*.262
 for(const s of both){
  const z=s*(depth/2+.48)-depth/2
  g.triangle([q*s,h,0],[q*s,h,-depth],[q*s,peak,-depth/2],0xaba396,2)
  for(let k=0;k<4;k++){
   const p=(x,j)=>[x,h+(peak-h)*(.62*j+.38*j*j),z-s*(depth/2+.48)*j]
   g.quad(p(-q,k/4),p(q,k/4),p(q,(k+1)/4),p(-q,(k+1)/4),tile,1,0,k/4,1,(k+1)/4)
  }
  g.box(0,h-.054,z-.214*s,width+.06,.124,.428,oak)
 }
 g.box(0,peak+.08,-depth/2,width+.28,.166,.228,0x564f4c)
 for(const s of both)for(let k=0;k<3;k++)g.box(s*(q-.18+.088*k),peak+.14+.043*k*k,-depth/2,.132,.136,.185,clay)
}
function drip(g,w,h){
 const n=Math.round(w/.195)
 for(let i=0;i<n;i++){
  const x=w*((i+.5)/n-.5)
  g.box(x,h-.14,.229,.083,.095,.532,0x544233)
  const pt=(k,r,z)=>[x+r*cos(k*PI/4),h-.016+r*sin(k*PI/4),z]
  for(let j=0;j<8;j++){
   g.quad(pt(j,.076,.509),pt(j+1,.076,.509),pt(j+1,.05,.515),pt(j,.05,.515),0x8c8a87)
   g.triangle([x,h-.016,.518],pt(j,.05,.515),pt(j+1,.05,.515),0x595459)
  }
 }
}
function tea(g,x,z,y,j){
 // Model the crossed rails in pairs so the seat, back and armrests are
 // supported from either side. Table hardware is visible at walking height.
 g.local(x,z,j*.054,()=>{
  teaService(g,y,j)
  const color=[0xa47350,0xb28b69,0x4d7772,0x777c60,0x9e6551][j]
  g.box(0,y+.517,0,.79,.043,.61,0x4b3626)
  g.box(0,y+.541,0,.797,.01,.615,color,15)
  for(const s of both){
   for(const t of both){
    g.box(s*.33,y+.26,t*.234,.032,.52,.034,ink)
    const p=(a,h)=>[s*.77+a,h+y,t*.205]
    for(const a of both)g.quad(p(-a*.198,0),p(-a*.163,0),p(a*.198,.45),p(a*.163,.45),ink)
    g.quad(p(.151*s,.401),p(.191*s,.401),p(.306*s,.813),p(.266*s,.813),ink)
    g.box(.768*s,y+.478,t*.205,.437,.021,.039,oak)
    g.pillar(.622*s,.205*t,y+.342,.13,.014,ink,.014,5)
   }
   g.box(s*.962,y+.046,0,.032,.024,.45,ink)
   const c=[0x8f6352,0xc7af8c,0x4d575d,0x8b6485][(j+s+4)%4]
   g.box(.77*s,y+.34,0,.43,.042,.46,c)
   const b=(t,h)=>[(.93+h*.24)*s,y+.34+h,t*.218]
   g.quad(b(-1,0),b(1,0),b(1,.48),b(-1,.48),c)
   for(const h of [.067,.429])g.quad(b(-1,h),b(1,h),b(1,h+.012),b(-1,h+.012),0xe5d6b7)
   g.box(1.046*s,y+.816,0,.033,.029,.466,ink)
   g.pillar(.261*s,.063,y+.547,.068,.035,0xe4ded0,.049,8)
   disk(g,.261*s,y+.615,.063,.049,0xf3e8d4)
   disk(g,.261*s,y+.616,.063,.041,0x733918)
   // Bent wooden carrying handle.
   const arc=(k,r)=>[s*r*sin(k*PI/14),y+.766+r*cos(k*PI/14),0]
   for(let k=0;k<7;k++)g.quad(arc(k,.098),arc(k+1,.098),arc(k+1,.114),arc(k,.114),0x40352b)
  }
  const clay=j%2?0x5e2d18:0x303a3c
  g.pillar(0,0,y+.548,.129,.109,0x806348,.126,8)
  disk(g,0,y+.677,0,.126,0x4c4034)
  g.pillar(0,0,y+.679,.053,.076,clay,.093,9)
  g.pillar(0,0,y+.732,.056,.093,clay,.061,9)
  g.pillar(0,0,y+.788,.019,.066,clay,.028,9)
  g.pillar(0,0,y+.807,.017,.018,0x916b41,.014,6)
  disk(g,0,y+.824,0,.014,0x503426,6)
  const spout=(i,t)=>[.064+.078*t,y+.731+.052*t+.024*cos(i)* (1-.47*t),.025*sin(i)*(1-.47*t)]
  for(let i=0;i<6;i++)g.quad(spout(i*1.047,0),spout(i*1.047,1),spout((i+1)*1.047,1),spout((i+1)*1.047,0),clay)
  disk(g,-.214,y+.555,-.141,.103,0xebd8b9,9)
  for(let i=0;i<4;i++){
   const x=-.214+.047*cos(i*PI/2),z=-.141+.053*sin(i*PI/2)
   g.pillar(x,z,y+.555,.039,.028,0xaf6e29,.033,5)
   disk(g,x,y+.594,z,.033,j%2?0xdcaa58:0xe7bc87,5)
  }
 })
}
function no15(g,w,h){
 // 2018 entrance with two steps, red tablets, black gate leaves and grey brick.
 const b=Y+.284
 for(const s of both){
  const t=w/4+.375
  g.surface('plaster',()=>g.box(t*s,h/2,-2.57,w/2-.74,h,5.16,0xf5f1eb))
  limewash(g,t*s,Y+1.04,.022,w/2-.754,h-.03)
  g.surface('stone',()=>g.box(t*s,(Y+1.04)*.5,-2.57,w/2-.73,Y+1.04,5.28,0xc7bdad,2))
  g.box(s*.904,(b+2.44)/2+.69,0,.345,b+2.44,.294,0x777674,2)
  g.box(s*.91,b+1.34,.182,.308,1.52,.062,0xab3327)
  for(let i=0;i<7;i++)g.local(s*.916,.216,0,()=>{
   const y=b+.79+i*.174
   g.quad([0,y-.064,0],[.063,y,0],[0,y+.064,0],[-.063,y,0],0xbb9442)
  })
  g.local(.711*s,0,-s*.26,()=>g.box(0,b+1.104,-.352,.102,2.21,.695,ink))
  if(s<0)for(const [u,z,r] of [[-2.61,.746,.194],[-2.38,.425,.243],[-2.083,.511,.151]])pot(g,u,Y,z,r,false)
 }
 g.box(0,b+2.541,0,1.52,.66,.26,0x55565a,2)
 g.box(0,b+2.278,.137,1.3,.327,.071,0x902820)
 g.quad([-.642,b+2.118,.18],[.642,b+2.118,.18],[.642,b+2.438,.18],[-.642,b+2.438,.18],white,4,0,.762,.194,1)
 vertical(g,0,1.43,b+1.47,.141,.42,1.599)
 g.box(0,h-.277,.062,1.514,.567,.123,0x787975,2)
 gateway(g,w,h,Y)
 board(g,3,-1.639,b+2.05,.092,.79,.205)
 g.box(0,Y+.074,.562,2.07,.148,.52,granite)
 g.box(0,Y+.146,.228,1.92,.292,.421,0xbab2a6)
 g.box(0,Y+.157,-3,1.48,.287,6.12,0xb4aa9b,7)
 g.box(0,Y+.13,-8.04,8.6,.26,4.43,0xaaa59b,7)
 g.box(0,Y+1.4,-8.89,4.85,2.67,.24,0xeee4d9)
 g.box(0,Y+1.54,-8.76,2.37,1.42,.124,0x8e867b,2)
 g.box(0,Y+2.78,-8.89,5.09,.176,.58,0x625e58,1)
 trellis(g,.386,b+2.219,-3.44,-1.27,.23,2.168)
}
function mural(g,w,h){
 const gate=w*.31,x=-w*.137,m=w*.588
 g.surface('brick',()=>g.panel(x,Y+1.43,.065,m,2.86,white,12))
 g.triangle([x-m/2,Y+2.86,.066],[x+m/2,Y+2.86,.066],[x,h+.72,.066],0x999899,2)
 for(const s of both){
  const u=x+s*(m/2+.174)
  g.quad([x,h+.72,.117],[u,Y+2.78,.117],[u,Y+3,.117],[x,h+.95,.117],0x6b6a69)
  g.quad([x,h+.95,.117],[u,Y+3,.117],[u,Y+3,-1.7],[x,h+.95,-1.7],0x79726a,1)
 }
 frame(g,gate,Y+1.29,.088,1.34,2.32,0x603d29,3)
 g.box(gate,Y+2.62,.153,1.85,.173,.48,oak)
 for(const s of both){
  g.box(gate+s*.784,Y+1.29,.208,.117,2.547,.166,0x67311e)
  g.box(gate+s*.784,Y+.208,.221,.212,.416,.243,0x888276,7)
  const u=x+s*(m/2-.093)
  g.box(u,Y+1.427,.099,.098,2.862,.098,0x959795,2)
  for(let i=0;i<12;i++){
   const k=i/12
   g.box(x+(u-x)*k,h+.74+(Y+2.899-h-.74)*k,.168,.161,.109,.199,0x71706b)
  }
 }
 signboard(g,gate+.868,Y+2.292,.387,.381,.381,0x605033,0)
 trellis(g,gate-.712,Y+2.666,.274,1.407,-.117,3.124)
 trellis(g,gate+.867,Y+1.211,.426,-.211,1.056,2.86)
 g.pillar(w/2-.31,.52,Y+.1,2.59,.054,oak)
 for(let i=0;i<8;i++)blooms(g,gate-.89+.22*i,Y+2.46,.33,.196,true)
 for(let i=0;i<5;i++)blooms(g,w/2-.31,Y+.15+.33*i,.478,.169,true)
}
function drinkStand(g,w,h){
 // Three red scalloped awnings above bamboo-faced take-out windows.
 const n=3,a=w/n
 g.panel(0,(Y+h)/2,.054,w,h-Y,0xd3bc9f,15)
 for(let i=0;i<49;i++)g.panel(w*((i+.5)/49-.5),(Y+h)/2,.064,.042,h-Y,0xb2987d)
 for(let i=0;i<n;i++){
  const x=(i-1)*a
  canopy(g,x,Y+2.52,a-.074,0xb34959)
  for(const s of both){
   g.box(x+s*.784,Y+1.336,.229,.084,1.54,.168,0x5c3d23)
   g.box(x+s*.832,Y+1.896,.422,.051,.039,.483,0x503624)
   g.box(x+s*.793,Y+.531,.189,.082,.724,.177,oak)
  }
  signboard(g,x-.879,Y+1.47,.35,.403,.446,0x87542d,[1,0,2][i])
  signboard(g,x,Y+.513,.37,.629,.516,0xb7a688,3)
  lantern(g,x+.927,Y+2.012,.443,true)
  frame(g,x,Y+1.42,.12,1.38,.983,oak,0,0x27232a)
  g.panel(x,Y+1.42,.126,1.29,.874,0xa48a6f,5)
  for(let m=0;m<3;m++)g.panel(x+(m-1)*.339,Y+1.507,.134,.256,.441,0xbb7849,15)
  for(let m=0;m<3;m++)g.panel(x+(m-1)*.339,Y+1.62,.144,.252,.046,0x942e27)
  board(g,i%2?6:7,x,Y+2.189,.232,1.66,.341)
  g.box(x,Y+.91,.235,1.74,.085,.48,oak)
  g.quad([x-.74,Y+1.84,.62],[x+.74,Y+1.84,.62],[x+.74,Y+1.97,.11],[x-.74,Y+1.97,.11],0x4d3e37)
  for(let k=-2;k<=2;k++){
   g.pillar(x+.19*k,.241,Y+.956,.174,.067,[0xffeccc,0xd9814d,0xa5b095][(k+3)%3],.081,8)
   disk(g,x+.19*k,Y+1.132,.241,.083,0xfdf0da)
   g.pillar(x+.19*k,.241,Y+1.134,.106,.009,0xd4a475,.009,4)
  }
  pot(g,x-.72,Y+.946,.273,.082)
  pot(g,x+.58,Y+.946,.257,.117)
 }
}
function mint(g,w,h,main){
 const green=0x7fcbb7
 for(const side of both){
  g.box(side*(w*.5-.148),Y+1.354,.125,.214,2.563,.216,green)
  g.box(side*(w*.5-.131),Y+2.562,.222,.279,.118,.424,0x66a495)
  if(main){
   g.box(side*(w*.5-.565),Y+1.563,.18,.516,1.168,.076,0xaf2d29)
   for(let j=0;j<4;j++)g.panel(side*(w*.5-.565),Y+1.218+j*.152,.223,.381,.029,0xfedda6)
  }
 }
 for(let i=0;i<4;i++){
  const x=(i-1.5)*w*.25
  g.box(x,h-.272,.125,w*.248,.068,.241,0x74bda2)
  g.box(x,h-.326,.222,w*.245,.051,.068,0x5f9c79)
 }
 for(let i=0;i<22;i++)g.box((i-10.5)*w*.044,Y+.372,.129,w*.043,.713,.13,[0x8b918d,0x828684,0x676e6c][i%3],2)

 limewash(g,0,Y+.713,.044,w,h,0xf6f8f1)
 g.box(0,Y+.363,.037,w,.725,.106,0xb4a997,2)
 canopy(g,0,h-.54,w-.095,0xa4d7bd)
 if(main){
  g.surface('plaster',()=>g.box(0,Y+1.52,.071,w*.352,1.973,.094,0xddd8d1))
  g.box(0,Y+1.528,.158,w*.347,1.462,.063,0xd1cfc7)
  g.box(0,Y+2.396,.209,w*.317,.063,.068,0x9b9e91)
  for(const t of both)g.box(t*w*.103,Y+2.454,.142,.062,.091,.184,0x8c8a83)
  board(g,1,0,Y+2.131,.257,w*.295,.372)
  board(g,2,0,Y+1.51,.257,w*.337,.79)
 }else frame(g,0,Y+1.224,.12,1.7,2.23,green,3,0x9edbc5)
 for(let j=-1;j<2;j++)board(g,0,j*w*.309,h-.611,.981,1.27,.165)
 for(const s of both){
  const x=s*w*.322
  frame(g,x,Y+1.475,.083,w*.256,1.56,white,0,0x368276)
  for(let i=0;i<3;i++){
   const y=Y+.744+i*.46
   g.box(x,y,.15,w*.261,.047,.216,green)
   for(let k=0;k<8;k++){
    const u=x+(k-3.5)*w*.031,h=.204+.162*(.5+.49*sin(k*45+i))
    g.box(u,y+.024+h/2,.164,.146,h,.13,[0xd08a49,0xb54436,0x8ed1b6,0xb8ceb2][(i*3+k)%4])
    if((k+i)%3){
     g.pillar(u,.167,y+h+.024,.036,.049,0xb69d66,.043,7)
     g.pillar(u,.167,y+h+.06,.016,.044,0xe9cf96,.044,7)
    }
    g.panel(u,y+.132,.232,.089,.056,0xffeab3)
    g.panel(u,y+.025+h*.826,.232,.119,.022,0xe6e6cd)
   }
  }
  g.box(x,Y+1.536,.26,w*.265,.052,.06,white)
  g.surface('wood',()=>{
   g.box(x,Y+.686,.256,w*.274,.084,.307,0xecf3e2)
   for(const t of both)g.box(x+t*w*.132,Y+1.525,.199,.068,1.707,.292,0x87cbb2)
  })
  for(let j=0;j<7;j++){
   const u=x+(j-3)*.244
   g.pillar(u,.307,Y+.73,.153,.062,j%2?0xfcd7af:0xdebda7,.066,8)
   g.pillar(u,.307,Y+.883,.042,.069,0xe4a74c,.059,8)
   disk(g,u,Y+.925,.307,.059,0xe4c590)
  }
 }
}
function shop(g,w,h,a,s){
 if(s<0&&a===42.2)no15(g,w,h)
 else{
  g.box(0,h/2,-2.644,w+.018,h,5.28,0xf2ede3)
  limewash(g,0,Y+.68,.009,w,h-.015)
  g.box(0,(Y+.68)/2,-2.644,w+.019,Y+.68,5.31,0x817e78,2)
  if(s>0&&a===69.35)mural(g,w,h)
  else if(s>0&&a===75.7)drinkStand(g,w,h)
  else if(s<0&&(a===13||a===21.1))mint(g,w,h,a===13)
  else if(s<0&&a===34.4){
   g.panel(-w*.244,Y+1.46,.054,w*.5,2.88,0x858382,2)
   for(const k of both){
    const x=k*w*.246
    board(g,k<0?4:5,x,Y+2.584,.19,w*.441,.471)
    frame(g,x,Y+1.196,.065,1.81,2.17,ink,3)
    if(k===1)canopy(g,x,h-.31,w*.47,0xa64349)
   }
  }else{
   const panels=a===57.2?2:3
   for(let i=0;i<panels;i++){
    const x=((i+.5)/panels-.5)*w,b=w/panels-.29
    frame(g,x,Y+1.28,.062,b,2.14,oak,i?5:3)
    if(i){
     g.box(x,Y+.82,.249,b+.187,.14,.585,oak)
     for(let j=0;j<4;j++)g.pillar(x+(j-1.5)*.294,.32,Y+.892,.135,.102,0xbf8d51,.127)
    }
    if(a===89||a===83.7)canopy(g,x,h-.54,b+.229,a===89?0x9c3c40:0xb78967)
   }
   for(const k of both)lantern(g,k*(w/2-.375),h-.61,.363)
  }
  g.box(0,Y+.087,.187,w-.09,.174,.48,granite,7)
 }
 roof(g,w,h,5.29)
}
function canalWalk(g){
 forEachCanalFront((s,a,h,style,x,z,angle,w)=>g.local(x,z,angle,()=>{
  if(customShop(s,a))shop(g,w,Y+h,a,s)
  drip(g,w,Y+h)
  if(a!==42.2)pot(g,w/2-.316,Y,.708,.172+(a%3)*.032)
  if(style==='shop'&&a>13&&a!==34.4)pot(g,.516-w/2,Y,.693,.215,false)
 }))
 for(const s of both){
  const seats=s===1?[76.92,83.03,87.08,93,97.29]:[14.72,17.34,22.67,27.83,36.43,42.72,48.09,54.48,59.52,69.32,72.03,78.28,81.17,87.83,91.32,98.77,104.78]
  seats.forEach((z,i)=>g.local(bank(s,z)+s*.714,z,-s*PI/2,()=>tea(g,0,0,Y+.03,(i*3)%5)))
 }
 // Climbers, ceramic planters and tablets beside the tea pavilion approach.
 for(const z of [26.56,34.83,47.26,60.7,74.37,82,104.9]){
  const x=bank(1,z)+1.56
  pot(g,x,Y,z,.241,false)
  pot(g,x+.36,Y,z+.26,.17,true)
 }
}
// Match an OSM edge by an endpoint pair, independent of scene sorting.
// The principal wall remains in the building mesh, for picking and height audits.
const streetEdges=[
 [19.56,-129.2,19.56,-119.89,'screen'],[23.5,-119.98,23.5,-115.44,'gable'],
 [20.55,-114.52,20.52,-107.2,'screen'],[23.39,-107.52,23.39,-102.15,'gable'],
 [20.92,-98.61,21.03,-91.86,'tea'],[20.68,-89.57,20.73,-80.14,'screen'],
 [20.98,-77.04,21.28,-72.51,'gable'],[21.7,-71.42,21.7,-62.11,'screen'],
 [21.11,-58.36,21.06,-53.82,'gable'],
 [23.39,-102.15,34.78,-102.27,'book'],[24.64,-97.1,35.79,-97.34,'screen'],
 [37.68,-95.98,49.54,-96.33,'screen'],[38.54,-107.53,49.93,-107.65,'screen'],
 [37.92,-145.51,60.2,-145.91,'dye'],[61,-145.13,83.28,-145.54,'craft'],
 [24.15,-132.58,33.74,-132.81,'screen'],[34.65,-132.17,42.2,-132.17,'screen'],
 [41.95,-130.24,53.1,-130.48,'screen']
]
const edgeKey=(x,z,X,Z)=>x<X||x===X&&z<Z?[x,z,X,Z].join():[X,Z,x,z].join()
const selected=new Map(streetEdges.map(e=>[edgeKey(...e),e[4]]))
export function hasWaterfrontFront(r,i){
 if(r[i]<19||r[i]>84||r[i+1]<-146||r[i+1]>-53)return
 const j=(i+2)%r.length
 return selected.get(edgeKey(r[i],r[i+1],r[j],r[j+1]))
}
function display(g,x,y,z,w,h){
 const c=0x362e2b
 frame(g,x,y,z,w,h,c,0,0x273436)
 for(const t of both){
  g.surface('glass',()=>g.panel(x+t*w*.244,y,z+.025,w*.461,h-.08,0xfff9f3,5))
  for(const k of both)g.box(x+t*w*.244,y+k*h*.321,z+.043,w*.466,.039,.049,c)
  }
 fretwork(g,x,y,z+.071,w,h)
 g.box(x,y,z+.049,.065,h,.07,c)
 g.box(x,y-.5*h-.083,z+.065,w+.36,.159,.276,granite,7)
}
function drying(g){
 // Indigo lengths hang perpendicular to the two front flower panels.
 for(const x of [-1.05,0,1.05])for(const z of [1.282,2.358]){
  g.pillar(x,z,.117,3.61,.051,0x966233,.035)
  g.pillar(x,z,.25,.154,.055,0xe0bf82)
  for(let k=0;k<8;k++)g.pillar(x,z,.345+k*.429,.037,.052,k===4||k===7?0xd6a45f:0x4e3321,.052,6)
 }
 for(const z of [1.282,2.358])for(const y of [2.05,3.38])g.box(0,y,z,2.44,.061,.066,0x925e36)
 const cloth=(x,z,theta,k,top,bottom)=>{
  g.local(x,z,theta,()=>{
   for(let i=0;i<12;i++){
    const p=(i,y)=>[i*.08-.48,y,.044*sin(i*1.51+y*.93)]
    g.quad(p(i,bottom),p(i+1,bottom),p(i+1,top),p(i,top),white,14,(k+i/12)/3,0,(k+(i+1)/12)/3,1)
   }
  })
 }
 for(const x of [-1.05,0,1.05]){
  g.box(x,3.43,1.82,.065,.064,1.244,oak)
  cloth(x,1.82,PI/2,x===0?0:2,3.4,.6)
 }
 for(const k of [0,1]){
  const x=(k-.5)*1.04
  cloth(x,2.37,0,k,2.06,.87)
  for(let j=0;j<22;j++){
   const u=x-.46+j*.043,z=2.37+.044*sin(j*.043/.08*1.51+.87*.93)
   g.triangle([u,.872,z],[u+.019,.872,z],[u+.014,.80+.016*cos(j*7),z+.012],k?0xe7b534:0x234281)
  }
 }
 // Dye samples on the indigo-covered table, left of the entrance.
 g.local(-4.284,1.82,-.082,()=>{
  for(const s of both)for(const t of both)g.box(s*.581,.459,t*.29,.066,.78,.064,oak)
  g.box(0,.849,0,1.514,.071,.745,oak)
  const uv=[white,14,.677,0,.995,.98]
  g.quad([-.762,.888,.389],[.762,.888,.389],[.762,.888,-.389],[-.762,.888,-.389],...uv)
  g.quad([-.762,.627,.401],[.762,.627,.401],[.762,.888,.389],[-.762,.888,.389],...uv)
  for(let i=0;i<4;i++){
   const u=(i-1.5)*.337
   g.box(u,.932,.047,.294,.086,.454,[0xa7b5bc,0x915849,0xd9be98,0x3b5478][i])
   g.box(u,.99,.047,.043,.037,.483,0xe4d1ae)
  }
 })
}
function shopfront(g,w,h,style){
 const main=style==='book',dye=style==='dye',craft=style==='craft'
 const count=dye||craft?3:1
 const b=w/count,r=b/2
 for(let j=0;j<count;j++)g.local((j-(count-1)/2)*b,0,0,()=>{
  const gable=style==='gable',tea=style==='tea'
  // Stone thresholds span the gaps between paving strips and courtyard walls.
  const setback=dye||craft?2.32:main?1.52:1.92
  g.surface('paving',()=>{
   for(let i=0;i<3;i++){
    g.box(b*(i-1)/3,.031,setback/2,b/3-.006,.044,setback,0xbdb9ae,7)
   }
  })
  g.surface('plaster',()=>g.box(0,h/2,.061,b-.008,h,.146,0xf4f0e4))
  limewash(g,0,.73,.151,b-.023,h,0xfffdfa)
  g.box(0,.356,.124,b,.713,.19,0x80776e)
  const units=Math.ceil(b/.674)
  for(let row=0;row<3;row++)for(let k=0;k<units+row%2;k++){
   const l=b*(Math.max(0,k-row%2*.5)/units-.5)+.006
   const u=b*(Math.min(units,k+1-row%2*.5)/units-.5)-.006
   const z=.227+.005*sin(k*7+row)
   const c=[0xb9b5ae,0xbab2a4,0xc0b8b0,0xb9ad99,0xcfc7b7][(k+row*4)%5]
   g.surface('stone',()=>g.quad([l,.012+row*.237,z],[u,.012+row*.237,z],[u,.232+row*.237,z],[l,.232+row*.237,z],c,7,.2,.2,.275,.239))
  }
  g.box(0,.727,.153,b,.107,.25,0x9d9385)
  g.box(0,h-.164,.206,b,.23,.42,0x6d6860,2)
  g.quad([-r,h-.094,.563],[r,h-.094,.563],[r,h+.146,.019],[-r,h+.146,.019],0x656565,1,0,0,1,.24)
  drip(g,b,h-.09)
  for(const s of both){
   g.surface('brick',()=>g.box(s*(r-.136),h/2,.137,.268,h,.218,0x938f8a,2))
   g.box(s*(r-.160),.519,.165,.352,.907,.283,0xb9ac9a,7)
  }
  if(gable){
   const y=h+1.16
   g.triangle([-r,h-.1,.114],[r,h-.1,.114],[0,y,.114],0x99918a,2)
   for(const s of both)g.quad([0,y,.18],[s*(r+.17),h-.16,.18],[s*(r+.17),h+.024,.18],[0,y+.179,.18],0x686360)
   g.panel(0,h+.252,.144,.248,.245,ink)
  }
  if(!gable&&!tea){
   const x=dye?-b*.204:0
   const a=main?2.37:1.53
   const top=main?3.19:2.76
   g.box(x,top*.553,.17,a+.533,top+.14,.325,0x99958d,2)
   if(main){
    bookstall(g)
    timberGate(g,a*.5,h)
   }else frame(g,x,1.35,.354,a,2.37,ink,3)
   g.box(x,.128,.333,a+.498,.25,.763,0xbab3a6,7)
   g.box(x,.07,.775,a+.674,.14,.271,granite)
   g.box(x,top+.39,.234,a+.651,.14,.76,clay)
   if(main){
    board(g,9,0,3.14,.73,2.035,.48)
    board(g,10,0,2.704,.662,1.803,.294)
    for(const s of both){
     lantern(g,1.147*s,3.229,1.03)
     g.box(1.42*s,1.612,.387,.233,2.27,.086,0x6fa891)
     vertical(g,s===-1?1:2,1.42*s,1.612,.438,.231,2.265)
     vertical(g,4,2.202*s,1.822,.164,.747,1.639)
    }
   }
   if(dye){
    board(g,[8,12,13][j],x,2.826,.573,2.172,.397)
    if(!j){
     g.quad([x-.695,.227,.417],[x+.695,.227,.417],[x+.695,2.448,.417],[x-.695,2.448,.417],white,6,0,0,1,.224)
     for(const s of both)g.box(x+.726*s,1.349,.467,.082,2.35,.185,ink)
    }
    display(g,1.24,1.76,.228,2.09,1.496)
    if(!j){
     g.local(1.16,0,0,()=>drying(g))
     dyeDoor(g,x)
     pot(g,-2.631,.076,.531,.229,false)
     g.box(x,1.954,.448,1.27,.036,.046,0x896944)
     for(const s of both){
      g.box(x+.614*s,1.382,.464,.038,1.21,.058,ink)
      g.box(x+.646*s,1.318,.426,.039,2.232,.079,ink)
     }
     g.box(x,2.241,.437,1.314,.357,.112,0x2d2c30)
     g.panel(x,2.241,.511,.432,.173,0xcda35d,15)
    }
   }else{
    for(const s of both)display(g,s*(b*.298+.28),1.747,.23,Math.min(2.1,b*.234),1.62)
   }
   if(craft&&j===1)board(g,15,0,3.171,.386,4.71,.59)
  }else{
   for(const s of both)display(g,s*b*.263,1.785,.23,b*.283,1.631)
   if(tea){
    board(g,11,0,2.979,.377,2.258,.4)
    vertical(g,3,0,1.789,.172,.974,1.803)
    g.box(0,.278,.722,1.776,.389,.351,0x966742)
    for(let l=0;l<3;l++)g.box(0,.188+l*.101,.908,1.752,.081,.035,l===1?0x865233:0xb58258)
    for(const x of [-.77,.77])g.box(x,.238,.722,.092,.466,.362,ink)
   }
  }
  for(const s of both)pot(g,s*(r-.47),.126,.655,s<0?.216:.273,j!==1)
 })
}
function baihuaFronts(g,city){
 for(const [[r],height] of city.buildings){
  for(let i=0;i<r.length;i+=2){
   const style=hasWaterfrontFront(r,i)
   if(!style)continue
   const j=(i+2)%r.length
   const x=(r[i]+r[j])/2,z=(r[i+1]+r[j+1])/2
   const dx=r[j]-r[i],dz=r[j+1]-r[i+1]
   g.local(x,z,-atan2(dz,dx)+(ringArea(r)>0?PI:0),()=>shopfront(g,hypot(dx,dz),height*.76,style))
  }
 }
}
function barge(g){
 // Mooring end faces north. The cabin is open along the centre line, with
 // partially drawn bamboo blinds and a flower hoop at the lake end.
 g.box(0,.324,0,2.27,.521,8.46,oak,0,2.53,8.69)
 g.box(0,.569,0,2.676,.136,8.792,0x815638)
 for(let i=-6;i<=6;i++)g.box(i*.193,.645,0,.188,.031,8.58,i%3===0?0x866248:0x946747)
 for(const s of both){
  g.box(0,.451,4.344*s,2.55,.04,.03,0xffd19b,13)
  g.local(0,0,s<0?PI:0,()=>{
   for(const x of [-1.088,-.526,.526,1.088]){
    g.box(x,1.785,2.925,.091,2.259,.098,ink)
    if(Math.abs(x)>.64)lantern(g,x,2.374,3.13,true)
   }
   for(const side of both){
    frame(g,.799*side,1.771,2.941,.467,2.052,ink,15,0xd5c4b0)
    g.local(.528*side,2.954,-side*1.04,()=>frame(g,-side*.236,1.764,0,.436,2.074,ink,15))
   }
   board(g,14,0,3.055,3.164,1.294,.342)
  })
  for(let j=0;j<=4;j++){
   const z=1.452*(j-2)
   g.box(s*1.104,1.783,z,.108,2.25,.114,0x3e2d24)
   if(j===4)continue
   g.local(s*1.104,z+.726,s*PI/2,()=>{
    const h=[1.54,.372,.768,1.43][j]
    g.box(0,1.013,0,1.432,.692,.069,oak)
    g.box(0,1.403,0,1.452,.087,.124,0x966941)
    g.panel(0,2.83-h*.5,.007,1.366,h,0xd0bda8,15)
    g.box(0,2.828-h,.012,1.36,.026,.043,oak)
   })
  }
  for(const t of both){
   for(let i=0;i<5;i++)g.box(s*1.163,1.072,t*(2.977+.31*i),.057,.832,.059,oak)
   g.box(s*1.163,1.478,t*3.586,.094,.066,1.359,oak)
  }
  g.box(1.071*s,2.836,0,.269,.158,6.256,oak)
  g.box(1.357*s,.48,0,.038,.045,8.701,0xffcd85,13)
  for(let j=0;j<3;j++){
   const p=(i,z)=>[s*1.35*i,3.274-.334*i*(1.47-.47*i),z]
   g.quad(p(j/3,-3.21),p(j/3,3.21),p((j+1)/3,3.21),p((j+1)/3,-3.21),0xa98763,15,0,j/3,1,(j+1)/3)
  }
 }
 g.box(0,3.266,0,.087,.074,6.41,0x553b2d)
 for(const z of [-1.14,1.14])tea(g,0,z,.661,0)
 const p=(a,r)=>[r*sin(a),1.71+r*cos(a),4.222]
 for(let i=0;i<40;i++){
  const a=i*PI/20,b=a+PI/20
  g.quad(p(a,.952),p(b,.952),p(b,1.026),p(a,1.026),0xf6e5bc,13)
  if(i>=11&&i<=29&&i%2){
   const [x,y,z]=p(a,.934)
   blooms(g,x,y-.23,z,.247,true)
  }
 }
}
function hut(g,i){
 hutTrim(g,i)
 g.box(0,.142,0,2.24,.171,3.44,0x6b4331)
 g.box(0,1.364,-1.438,2.07,2.364,.128,0x905c42)
 g.box(0,.647,.04,2.08,.88,2.99,0x996338)
 for(const s of both){
  for(const t of both)g.box(s*.989,1.312,t*1.404,.111,2.347,.137,oak)
  g.local(s*1.081,0,s*PI/2,()=>frame(g,0,1.697,0,2.66,1.094,oak,5))
  g.quad([s*1.27,2.456,-1.797],[s*1.27,2.456,1.797],[0,2.941,1.797],[0,2.941,-1.797],0x73685e,1)
  g.triangle([-1.21,2.427,s*1.746],[1.21,2.427,s*1.746],[0,2.94,s*1.746],oak)
  lantern(g,s*.917,2.11,1.641,true)
 }
 g.box(0,2.961,0,.129,.127,3.627,0x544d4a)
 for(let j=0;j<2;j++){
  const y=1.127+.454*j
  g.box(0,y,1.352,2.034,.058,.547,0xbf9058)
  for(let n=0;n<7;n++)g.pillar((n-3)*.242,1.392,y+.029,.193,.064,[0xb73724,0xebbf54,0x737b4e,0x557e9d][(n+i+j)%4],.101,6)
 }
}
function quay(g){
 const walk=[7.34,-134.66,10.25,-66.15]
 const run=(a,b,c,d,offset,draw)=>{
  const h=hypot(c-a,d-b),r=-atan2(d-b,c-a)
  g.local((a+c)/2,(b+d)/2,r,()=>g.local(0,offset,0,()=>draw(h)))
 }
 // Western edge of the promenade follows the actual bend of the open water.
 run(...walk,-5.4,h=>{
  for(let j=0;j<15;j++)g.box(h*((j+.5)/15-.5),.021,0,h/15-.012,.057,9.71,0xaaa39a,7)
  for(let i=0;i<Math.ceil(h);i++){
   const x=i+.5-h/2
   g.box(x,.33,5.48,.983,.308,.946,i%3?0x9e9688:granite,7)
   g.box(x,.169,4.716,.985,.178,.62,0xaea79c)
   for(let j=0;j<4;j++)for(let k=0;k<3;k++){
    const X=x-.5+j*.249,Z=3.987-k*2.741
    if(i%4===0)g.quad([X,.082,Z],[X+.243,.082,Z],[X+.243,.082,Z+.273],[X,.082,Z+.273],0x79746a)
   }
  }
 })
 for(const [i,z] of [-121.4,-112,-101.6,-91.3,-80.5,-70.9].entries()){
  const x=11.42+.043*(z+121.4)
  g.local(x,z,PI/2,()=>hut(g,i))
 }
 for(const [x,z] of [[9.48,-127.1],[10.76,-106.6],[11.2,-95],[11.49,-84.25],[11.93,-72.49]]){
  g.local(x,z,PI/2,()=>{
   for(const s of both){
    g.box(s*.745,.346,0,.111,.613,.417,0x797570,2)
    g.box(s*.745,.74,-.187,.1,.756,.084,oak)
   }
   for(let i=0;i<4;i++)g.box(0,.583,i*.117-.144,1.834,.057,.101,0x935735)
   for(const y of [.851,1.04])g.box(0,y,-.201,1.815,.122,.077,0x82533c)
   pot(g,-1.266,.076,0,.22)
  })
 }
 for(const [i,x] of [-31.47,-26.59,-21.71,-16.83].entries()){
  g.local(x,-136.26,.078,()=>{
   barge(g)
   wharfRails(g,i)
  })
  g.box(x,.524,-141.79,1.738,.132,3.234,0x956f4b)
  for(const s of both)g.rail(x+s*.766,.473,-142.2,.27,oak)
 }
 for(let i=0;i<42;i++)g.box(-38.5+i,.409,-142.36,.974,.322,2.624,0xb3a697,7)
 for(const x of [-39.58,-34.13,-28.24,-23.42,-18.45,-12.94,-7.43,-1.29]){
  g.box(x,.129,-143.935,5.08,.262,.56,granite)
  g.rail(x,.384,-141.17,2.018,granite,true)
 }
 for(let i=0;i<7;i++)for(let j=0;j<13;j++){
  const x=1.04+cos(i*17+j)*2.82-i*.391,z=-75+j*.85+cos(i*.73+j*11)
  const r=.271+.105*sin(i+j)
  const point=a=>[x+cos(a)*r,.234+.013*sin(a*3)+j*.002,z+sin(a)*r]
  for(let k=0;k<7;k++)g.triangle([x,.199,z],point(k*.855),point((k+1)*.855),i%2?0x769342:0x5c813e)
  if((i+j*3)%14===4)blooms(g,x,.216,z,.187,true)
 }
}
export function waterfrontWalk(g,city){
 canalFoot(g,Y)
 canalWalk(g)
 paving(g)
 baihuaFronts(g,city)
 quay(g)
}
