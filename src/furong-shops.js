import {snack,halfPanel} from './furong-details.js'
// Street-level references, including the older tenants, are listed in
// audit/furong-shops.md. Shop numbers refer to atlas slots, not addresses.
export const extraSigns=[
 ['韩国炒年糕','#d7b133','#bc3214'], // 30
 ['泰式菠萝饭','#065991','#ffd865'],
 ['蜜雪冰城','#c82426','#fff9df'],
 ['疯狂烤翅','#191a1c','#e5b960'],
 ['芙蓉烤翅','#27221f','#edbf65'],
 ['苓记鸭血粉丝','#211e1a','#e7b959'],
 ['榴莲酥','#6e2115','#ffcf77'],
 ['城隍庙生煎','#8c211a','#ffe5a2'],
 ['分子车间','#271f1e','#f3e2b3'],
 ['芙蓉泉烤鸡爪','#1e325b','#ffe8a1'],
 ['国足臭豆腐','#120f0d','#e6c278'], // 40
 ['胥记面馆','#832721','#ebbd67'],
 ['胖哥炸鲜奶','#181613','#fbc55a'],
 ['榴莲小王子','#5c3827','#f1c973'],
 ['芙蓉记马蹄烧饼','#542e20','#e7b361'],
 ['鸭血粉丝','#962e19','#ffe4a0'],
 ['麻酱爆肚','#a63924','#fff1c3'],
 ['楠楠章鱼小丸子','#c82325','#ffd470'],
 ['吉拿果','#372721','#fbdbad'],
 ['品味小厨','#58291d','#f4c571'],
 ['宽巷传奇','#8a3023','#f7c575'], // 50
 ['鱼酷活鱼现烤','#281e1e','#fce1af'],
 ['霍氏秘制香肠','#423125','#efbc68'],
 ['玉鱼鲜浓鱼汤粉','#2a4236','#ffda76'],
 ['老济南油璇','#181619','#ffd06b'],
 ['烤 生 蚝','#764027','#f86743'],
 ['绝味鸭脖','#b11629','#ffe56d'],
 ['桂花酥','#341d19','#e9c37f'],
 ['正宗老济南名吃','#191613','#c59662'],
 ['巧克玩家','#48342c','#fff0d7'],
 ['冰淇淋与茶','#ba221c','#fff6e1'], // 60
 ['手工·现烤','#8c3123','#f5dfb0'],
 ['麻 香 面','#5d291e','#f6cd8d'],
 ['甜品 · 咖啡','#3e3028','#fce2b7'],
 ['现炸鲜奶','#662d20','#f7ce70'],
 ['红豆 · 枣泥','#602216','#f2ca93'],
 ['醇 香 榴 莲','#566332','#ffecab'],
 ['吉记南京鸭血粉丝','#302c26','#ffefbc'],
 ['干锅辣鸭头','#b41c19','#ffe3ae'],
 ['虎头猫盖浇小栈','#2a231b','#efbf68'],
 ['爆香锅老北京爆肚','#912819','#ffe399'], // 70
 ['格调浓汤面','#292928','#f4ce91'],
 // Historic tenants. Numbers and source dates are in furong-directory.
 ['望鱿岛烧烤店','#272120','#e7ca78'], // 72
 ['新月拉面','#12574b','#fff7d8'],
 ['红焖鸡','#b93921','#ffe088'],
 ['新渝菜馆','#6d291e','#ffda8e'],
 ['湧哥麻辣香锅','#332e28','#efab46'],
 ['嘻唰唰火锅店','#ad251a','#fff0ca'],
 ['花筑·芙蓉精品客栈','#f1e4cf','#4d3526'],
 ['芙蓉居菜馆','#223934','#f8d792'],
 ['益香霏美食店','#872723','#f5d8ae'], // 80
 ['永亮饭庄','#3c2121','#ffdc8c'],
 ['大长今','#eecc89','#7e2214'],
 ['苏记臭豆腐','#442b21','#ffc85c'],
 ['吉祥馄饨','#9e271f','#f8e4b1'],
 ['小格调','#36515a','#e9ddbb'],
 ['元震东玉器店','#18443e','#e0cc98'],
 ['秦食明月','#532e24','#e7c391'],
 ['无名缘米线','#803018','#eeddc7'],
 ['锅盖面','#402019','#fdd16e']
]
const {PI,sin,cos}=Math
const iron=0x49433c,steel=0xcac3b5,oak=0x5d3829,brass=0xc3a362
const menu=new Map([[32,60],[33,61],[34,61],[38,63],[41,62],[42,64],[43,66],[44,65],[54,58]])
const bread=new Set([6,7,15,36,37,43,44,48,49,54,57])
const roast=new Set([0,10,30,33,34,39,42,52,55,72])
const brew=new Set([9,13,32])
export function shopType(id){
 if([75,76,77,78,79,81,82,85,86].includes(id))return 'entry'
 if(id>=73)return 'bowl'
 if(bread.has(id))return 'pastry'
 if(roast.has(id))return 'grill'
 if(brew.has(id))return 'drinks'
 if([35,40,41,45,46,47,50,53,16,12,67,70,71].includes(id))return 'bowl'
 if(id===38)return 'cafe'
 return 'stall'
}
export function paintSign(c,signs,i,night){
 const [name,bg,ink]=signs[i]
 c.save()
 c.translate(i>=72||i%12>=6?256:0,8+Math.round(i%6*496/6))
 c.beginPath();c.rect(0,-1,256,85);c.clip()
 c.fillStyle=night?'#31190d':bg;c.fillRect(0,-2,256,86)
 c.textAlign='center';c.textBaseline='middle'
 const shade=c.createLinearGradient(0,0,0,83)
 shade.addColorStop(0,'#0006');shade.addColorStop(.32,'#ffffff10');shade.addColorStop(.79,'#ffffff01');shade.addColorStop(1,'#0004')
 c.fillStyle=shade;c.fillRect(0,-2,256,86)
 if(i===20||i===21){
  c.fillStyle=night?'#ffd88d':ink;c.font='bold 32px STKaiti,KaiTi,serif'
  Array.from(name).forEach((ch,k)=>c.fillText(ch,24+k*34.5,44))
  c.restore();return
 }
 const printed=[4,18,19,30,31,32,47,56,59,60].includes(i)
 if(!printed){
  c.strokeStyle=night?'#be772a':ink;c.lineWidth=.85
  if(i%3===1){
   c.strokeRect(13,6,230,71);c.strokeRect(16,9,224,65)
   for(const x of [20,236])for(const y of [13,70])c.strokeRect(x-3,y-3,6,6)
  }else if(i%3===2){
   for(const x of [15,240])for(const y of [9,73]){
    c.beginPath();c.arc(x,y,1.8,0,2*PI);c.stroke()
   }
  }
 }
 const font=i===19?'Arial':printed?'"PingFang SC","Microsoft YaHei",sans-serif':'STKaiti,"Kaiti SC",KaiTi,serif'
 c.shadowColor='rgba(15,6,4,.72)';c.shadowOffsetY=1;c.shadowBlur=1
 c.font='bold '+(i===19?42:i===1?43:51)+'px '+font
 c.fillStyle=night?'#ffd88d':ink
 if(i===40){
  c.strokeStyle='#c54223';c.lineWidth=2;c.strokeRect(19,23,46,39)
  c.font='bold 21px '+font;c.fillStyle='#ec6543';c.fillText('国足',42,44)
  c.font='bold 51px '+font;c.fillStyle=night?'#ffd88d':ink;c.fillText('臭 豆 腐',150,43,153)
 }else{
  c.fillText(name,128,44,208)
 }
 c.restore()
}
export function inset(g,id,cells,x,y,z,w,h,lo=0,hi=1){
 const a=id>=72||id%12>=6?.5:0
 const v=(5-id%6)/6,u0=a+.5*lo,u1=a+.5*hi
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],
  0xffffff,id>=72?cells[6+Math.floor((id-72)/6)]:cells[Math.floor(id/12)],Math.max(.001,u0+.002),v+.003,Math.min(.999,u1-.002),v+1/6-.003)
}
// Exposed door hardware, aluminium guides and interrupted shutters.
function shutter(g,x,w,lo){
 g.box(x,(lo+2.451)/2,.113,w,2.45-lo,.091,0x978f82)
 for(let y=lo+.055;y<2.45;y+=.097){
  g.box(x,y,.174,w,.023,.03,0xd2c8b6)
  g.panel(x,y-.017,.169,w,.013,0x685f56)
 }
 for(const s of [-1,1])g.box(x+s*w*.5,1.34,.175,.059,2.3,.053,steel)
 g.box(x,lo,.173,w,.057,.08,iron)
 if(lo<.5)g.box(x,lo+.12,.19,.248,.029,.063,steel)
}
function dome(g,x,y,z,r,c){
 g.pillar(x,z,y,.129,r,c,.054,10,14)
 g.pillar(x,z,y+.123,.058,.044,iron)
 g.pillar(x,z,y+.178,2.51-y-.16,.009,iron,.009,6)
 g.pillar(x,z,y-.042,.051,.044,0xffe6aa,.067,8,14)
}
function tray(g,x,y,z,w,d){
 g.box(x,y,z,w,.047,d,0x9e9382)
 for(const side of [-1,1]){
  g.box(x+side*(w/2-.013),y+.024,z,.025,.059,d,0xccbfa9)
  g.box(x,y+.024,z+side*(d/2-.01),w,.059,.02,0xccbfa9)
 }
}
function skewer(g,x,y,z,tint,j){
 g.box(x,y,z+.049,.011,.011,.47,0xc5a274)
 for(let i=0;i<3;i++){
  const h=i===1?.046:.038
  g.box(x+(i%2?.005:-.005),y+.016,z-.126+i*.084,.061,h,.079,tint,0,.052,.061)
  if(j%2===i)g.box(x+.009,y+.039,z-.125+i*.084,.004,.002,.045,0x62291c)
 }
}
function pineapple(g,x,y,z){
 g.pillar(x,z,y,.124,.071,0xbd7525,.148,9)
 g.pillar(x,z,y+.124,.013,.146,0xf3ca69,.145,9)
 for(let i=0;i<10;i++){
  const a=i*2.4,dx=.088*sin(a),dz=.088*cos(a)
  g.triangle([x+dx-.017,y+.13,z+dz],[x+dx+.017,y+.13,z+dz],[x+1.44*dx,y+.193,z+dz*1.44],0x9a602d)
  g.box(x+dx*.79,y+.154,z+dz*.8,.044,.033,.047,[0xf2dd9c,0x997232,0xe9a847,0x66362b][i%4])
 }
}
function bowls(g,x,z,y,id){
 g.pillar(x,z,y,.079,.063,id===46?0xd1a961:0xecdebc,.109,8)
 g.pillar(x,z,y+.071,.015,.116,0xcc9663,.115,8)
 g.pillar(x,z,y+.086,.005,.105,id===40?0xd5a752:0x865637,.105,8)
 for(let i=0;i<4;i++)g.box(x+(i%2-.5)*.065,y+.094,z+(i>1?.03:-.03),.046,.031,.042,i%2?0xa8784a:0xc9a382)
}
// Distinct service counters. Metal drip trays, pendants, deep trays,
// grill racks and utensil pans must stand clear of the walking corridor.
export function shopCounter(g,id,w,k,sign){
 const type=shopType(id)
 const cold=type==='drinks',bakery=type==='pastry',grill=type==='grill',bowl=type==='bowl'
 const lampTint=id===30?0xa83921:id===40?0xe0ddca:0xce341d
 const width=w-.125
 const base=id===30?0x39819a:id===32?0xc0231b:grill?0x6f4232:bakery?0x945b32:0x7f6452
 const top=grill?.934:.994
 g.box(0,(top+.153)*.5,.436,width,top-.153,.739,base)
 if(id!==30)for(let i=0;i<5;i++){
  const u=width*.2
  g.box((i-2)*u,.531,.816,u-.053,.632,.033,[0x623922,base,base,0xaf7d4a,base][k%5])
  g.box((i-2)*u,.706,.832,u*.26,.019,.019,brass)
 }
 g.box(0,top-.035,.439,width+.046,.07,.815,steel)
 if(id===35||id===46||id===16||id===45){
  // Bowls stacked at the back of the counter. Their rims and the ledge
  // are visible above the row on the tray.
  g.box(0,top+.186,.178,width-.087,.043,.236,0x9b7759)
  for(let j=0;j<8;j++){
   const x=width*(j-3.5)/9
   for(let i=0;i<3;i++)g.pillar(x,.184,top+.207+i*.037,.073,.065,i%2?0xb2986e:0xf1d49e,.112,8)
  }
 }
 g.box(0,.19,.799,width,.079,.092,iron)
 const id2=menu.get(id)
 if(id2!==undefined||cold){
  g.box(0,.542,.868,width*.665,.431,.094,oak)
  sign(g,id2??id,0,.542,.921,width*.65,.391)
 }
 const narrow=width<2.8,n=narrow?2:3
 for(let i=0;i<n;i++){
  const x=width*((i+.5)/n-.5),u=width/n-.078
  tray(g,x,top+.027,.481,u,.505)
  if(snack(g,id,x,top+.058,.48,k+i))continue
  if(grill){
   if(i===0&&id===30){
    for(let j=-1;j<=1;j++)for(const r of [-1,1])pineapple(g,x+j*.322,top+.066,.49+r*.13)
   }else{
    const count=Math.min(10,Math.floor(u/.104)-1)
    for(let j=0;j<count;j++)skewer(g,x+(j-(count-1)*.5)*.105,top+.092,.47,[0xae6130,0xcd7233,0x874026,0xc88955][(id+i+j)%4],j)
   }
  }else if(cold){
   for(let j=-1;j<=1;j++){
    const dx=x+j*.214,h=.202+((i+1)%2)*.071
    g.pillar(dx,.454,top+.054,h,.067,0xf6e9d2,.088,9)
    g.pillar(dx,.454,top+.055+h,.026,.094,steel,.096,9)
    g.box(dx,top+h+.142,.454,.013,.127,.013,0x992520)
    g.panel(dx,top+h*.5+.067,.543,.08,.075,0xb12b22)
   }
  }else if(bowl){
   for(let j=-1;j<=1;j++)for(let t=0;t<=1;t++)bowls(g,x+.235*j,.361+t*.226,top+.053,id)
  }else{
   for(let j=-1;j<=1;j++)for(let t=0;t<=1;t++){
    const dx=x+.193*j,z=.373+.215*t,h=top+.062
    if(id===43||id===49||id===36){
     g.box(dx,h+.051,z,.15,.105,.149,0xf2cd78,0,.14,.11)
     g.box(dx,h+.112,z,.098,.023,.086,0xebac51)
    }else{
     g.pillar(dx,z,h,.061,.066,0xaa6c37,.089,7)
     g.pillar(dx,z,h+.061,.027,.087,0xe1ab5e,.069,7)
     g.pillar(dx,z,h+.088,.016,.045,0xf1c278,.032,6)
    }
   }
  }
 }
 if(bakery||id===40){
  for(const s of [-1,1])g.box(s*(width*.5-.025),1.281,.773,.028,.615,.047,steel)
  for(let i=0;i<2;i++){
   g.box(0,1.311+.293*i,.485,width,.034,.602,steel)
   for(let j=0;j<8;j++){
    const x=width*(j-3.5)/9
    g.box(x,1.387+.292*i,.532,width*.092,.107,.294,i%2?0xd1ab61:0xdab486,0,width*.072,.248)
   }
  }
 }
 if(id===55)shutter(g,0,width,1.73)
 if(id===30){
  // Two hanging menu panels and a blue sheet-metal tray stand.
  g.box(-w*.178,1.79,.279,w*.398,.852,.095,oak)
  for(const u of [-.304,-.071])g.pillar(w*u,.283,2.197,.297,.011,iron)
  for(let i=-2;i<=2;i++)g.box(w*i*.185,.175,.852,.045,.124,.077,steel)
  for(const y of [.22,.776])g.box(0,y,.835,width,.034,.051,steel)
  g.box(0,.51,.83,width,.462,.026,0x417b91)
  for(let i=0;i<10;i++)g.box(w*(i-4.5)*.047,top+.182,.31,.018,.015,.584,steel)
  sign(g,30,-w*.178,1.994,.344,w*.394,.397)
  sign(g,31,-w*.178,1.586,.344,w*.394,.397)
 }
 if(id===32||id===13&&k%2===0)freezer(g,width,id)
 if(grill&&id!==30&&id!==10)grillHood(g,width,id)
 else if(!bakery||k%2===0)for(let i=0;i<n;i++)dome(g,width*((i+.5)/n-.5),2.026+(i%2)*.036,.634,.169,lampTint)
 if(id===42||id===40||id===33||id===34||id===32)
  for(let i=0;i<21;i++)g.pillar(width*(i-10)/21,.409,2.472,.038,.024,0xffdb89,.024,6,14)
}
// Hand-carved exterior frames, folded side leaves and a coffee house menu
// board at No. 89. The existing courtyard provides the rear volumes.
export function coffee(g,w,sign){
 for(const s of [-1,1]){
  g.box(s*w*.43,1.391,.175,w*.125,2.421,.216,oak)
  for(let i=0;i<3;i++)g.box(s*(w*.43+.135*(i-1)),1.389,.304,.043,2.426,.04,brass)
  g.local(s*w*.338,.189,s*PI*.372,()=>{
   g.box(0,1.271,.131,.747,2.21,.088,0x37281a)
   g.panel(0,1.487,.176,.594,1.551,0x97826b,4)
   g.box(.238*s,1.34,.212,.039,.315,.052,brass)
  })
 }
 halfPanel(g,0,1.392,.039,w*.721,2.255,0x906d58,3)
 g.box(-.57,1.388,.34,.982,1.558,.113,0x826147)
 g.panel(-.57,1.388,.402,.911,1.483,0x302e2b)
 sign(g,63,-.57,1.958,.414,.761,.179)
 for(let i=0;i<9;i++){
  g.panel(-.657,1.759-i*.115,.409,.547-(i%3)*.05,.013,0xd8cab2)
  g.panel(-.277,1.759-i*.115,.409,.089,.012,0xf2e4c2)
 }
 g.box(.51,.571,.362,.906,.803,.47,0x6c4833)
 g.box(.51,.98,.363,.985,.064,.552,0xb58558)
 g.pillar(.5,.38,1.013,.095,.268,steel,.262,16)
 g.pillar(.5,.38,1.105,.17,.229,0xd69353,.219,16)
 g.pillar(.5,.38,1.269,.034,.228,0xffdeae,.219,16)
 for(let i=0;i<6;i++)g.pillar(.5+.124*cos(i*PI/3),.38+.124*sin(i*PI/3),1.304,.045,.042,0xbd3d27,.007,7)
 dome(g,.495,1.979,.465,.227,0xb2783e)
}
// The 162 plot has a three-storey brick facade and a roof terrace with a
// parapet. No reproduction of the former projecting balconies of 同生.
export function brickHouse(g,w,d,h){
 const brick=0xb26850,sill=0xe3c9a2
 for(const s of [-1,1]){
  g.box(s*(w*.5-.083),h+.52,-d*.5,.166,1.04,d,brick,2)
  g.box(0,h+.52,-d*.5+s*(d*.5-.09),w,1.04,.18,brick,2)
  g.box(s*(w*.5-.081),h+1.09,-d*.5,.222,.127,d+.12,sill)
  g.box(0,h+1.09,-d*.5+s*(d*.5-.09),w+.1,.127,.236,sill)
 }
 for(const y of [3.6,7.15,10.61,10.79])g.box(0,y,.095,w+.19,.133,.371,sill)
 for(let i=0;i<6;i++){
  const x=w*(i/5-.5)*.966
  g.box(x,h*.5,.119,.301,h,.246,brick,2)
  for(const y of [3.64,7.151,10.47]){
   g.box(x,y,.176,.513,.222,.349,sill)
   g.box(x,y+.16,.157,.376,.104,.27,sill)
  }
 }
 // Narrow segmental brick arches over tall sash windows.
 for(let i=-2;i<=2;i++)for(let j=0;j<2;j++){
  const x=i*w*.1932,bottom=4.12+3.48*j
  const y=bottom+1.09
  g.box(x,y,.05,1.634,2.364,.114,0x70493c)
  g.panel(x,y,.111,1.419,2.178,0xaca192,4)
  for(let k=-1;k<=1;k++)g.box(x+.718*k,y,.158,.068,2.203,.088,0x702f20)
  g.box(x,bottom-.064,.169,1.847,.151,.389,sill)
  g.box(x,bottom+.144,.119,1.621,.053,.189,0x836453)
  g.box(x,bottom+1.594,.171,1.423,.091,.093,0x682d26)
  for(let m=-5;m<=5;m++){
   const p=(n,level)=>[x+n*(level?.169:.155),bottom+2.257+.247*(1-(n/5.5)**2)+level*.231,.164]
   g.quad(p(m-.483,0),p(m+.483,0),p(m+.483,1),p(m-.483,1),m===0?sill:m%2?0xae5337:0x914935)
  }
 }
}
function bowedCable(g,a,b,y,z,dip){
 const point=(i,off)=>{
  const t=i/8
  return [a+(b-a)*t,y-dip*t*(1-t)*4+off,z]
 }
 for(let i=0;i<8;i++)g.quad(point(i,0),point(i+1,0),point(i+1,.024),point(i,.024),0x3d3433)
}
export function services(g,w,h,seed){
 // Visible cable saddles, meter housing, downpipes and drain shoes.
 const x=(w*.5-.216)*(seed%2===0?1:-1)
 if(seed%3!==1){
  g.pillar(x,.312,.221,h-.341,.061,0x878781,.061,8)
  for(let i=0;i<Math.floor(h/1.3);i++){
   const y=.5+i*1.3
   g.pillar(x,.312,y,.091,.079,steel)
   g.box(x,y+.04,.16,.094,.054,.35,iron)
  }
  g.box(x,.256,.369,.138,.139,.275,0x7f7d74)
 }
 if(h>5.2){
  const y=3.895+(seed%3)*.054
  bowedCable(g,-w*.5,w*.5,y,.428,.286)
  bowedCable(g,-w*.5,w*.5,y+.047,.454,.249)
  if(seed%4===0){
   g.box(x,3.863,.49,.349,.357,.187,0x767d79)
   g.panel(x,3.856,.59,.247,.246,0x33312d)
   g.panel(x,3.88,.595,.195,.126,0x748c89)
  }
 }
}
// Staggered windows and small grilles on the upper storey; vary occupancy
// without assigning unconfirmed tenant names to the residential levels.
export function upperBay(g,w,h,k,style,frame){
 const glass=h-4.47,wide=w*(style==='white'?.62:.83),y=4+glass*.5
 const cells=style==='red'?6:k%4===1?2:4
 g.box(0,y,.034,wide+.19,glass+.174,.11,frame)
 for(let i=0;i<cells;i++){
  const x=wide*((i+.5)/cells-.5)
  const color=[0xc4bcae,0x928679,0xad9c8b,0x8b888a][(i+k)%4]
  g.panel(x,y,.105,wide/cells-.041,glass,color,style==='red'||style==='hall'?6:4)
  g.box(x-wide/(2*cells),y,.117,.052,glass+.073,.091,frame)
  if(style==='red')for(let j=0;j<3;j++)g.box(x,4.071+j*.095,.151,wide/cells,.027,.048,frame)
 }
 g.box(wide*.5,y,.117,.052,glass+.073,.091,frame)
 for(const u of [3.96,h-.456])g.box(0,u,.139,wide+.196,.103,.239,frame)
 if(k%4===3||style==='hall'){
  const n=Math.max(8,Math.floor(wide/.177))
  g.box(0,3.968,.26,wide+.176,.066,.471,oak)
  for(let l=0;l<=n;l++)g.box((l/n-.5)*wide,4.312,.45,.036,.68,.04,frame)
  for(const v of [4,4.47,4.66])g.box(0,v,.451,wide+.1,.068,.08,frame)
 }
}
export function residence(g,u,door,frame,k){
 if(door){
  g.box(0,1.551,.167,u,2.421,.091,k%2?0x6a3f2a:0x823322)
  for(let i=0;i<12;i++){
   const x=(i-5.5)*u/12
   g.panel(x,1.549,.219,u/12-.014,2.33,k%2?0x795337:0x953c29)
   for(let j=0;j<4;j++)g.box(x,.473+j*.603,.227,.027,.028,.013,brass)
  }
  for(const s of [-1,1]){
   g.box(s*.109,1.496,.245,.149,.21,.035,iron)
   for(let i=0;i<12;i++)g.box(s*.109+.057*cos(i*PI/6),1.441+.068*sin(i*PI/6),.279,.028,.034,.024,brass)
   g.box(s*(u/2+.079),1.57,.215,.127,2.542,.157,frame)
   g.box(s*(u/2+.078),.462,.303,.307,.394,.51,0x918f88,7,.241,.38)
  }
  g.box(0,.201,.345,u+.025,.147,.6,0x9f9b91,7)
 }else{
  for(const t of [-1,1]){
   const x=t*u*.247
   g.panel(x,1.921,.172,u*.489,1.463,0xaaaaa1,4)
   for(let i=0;i<4;i++)g.box(x+u*(i-1.5)*.12,1.911,.195,.031,1.541,.05,k%2?0x305f51:frame)
  }
  for(const y of [1.191,1.836,2.629])g.box(0,y,.2,u,.053,.059,k%2?0x305f51:frame)
 }
}
// South-facing signage is deliberately absent at the Longshen Temple:
// the remains are reached by a narrow passage behind ordinary buildings.
export function hiddenCourt(g){
 g.box(0,1.341,.138,1.986,2.525,.17,0x332d29)
 g.panel(0,1.299,.228,1.482,2.23,0x514435)
 for(const k of [-1,1]){
  g.box(k*.827,1.355,.397,.202,2.447,.411,0x857f75,2)
  g.box(k*.651,1.35,.48,.168,2.419,.072,0x584539)
  g.box(k*.809,.255,.403,.372,.228,.578,0x949087,7)
 }
 for(let i=-5;i<=5;i++)g.box(.125*i,1.316,.268,.118,2.25,.062,[0x695342,0x6e5d4a,0x4e4239][(11+i)%3])
 for(const y of [.51,1.956])g.box(0,y,.334,1.477,.105,.05,0x756553)
 g.box(0,2.592,.291,1.992,.177,.633,0x716955)
}
// The post-restoration photograph (Oct. 2025) has freestanding script,
// a pierced monogram in the tall second-storey light, and an open entrance.
// Local decorations such as the opening-day flower stands are intentionally
// omitted. The small interior is an interpretation of the counter photograph.
export function chocolate(g,sign){
 const chalk=0xf5eee5,milk=0xc4a68c,espresso=0x2f201d
 g.box(0,4.439,.392,4.819,.991,.183,0x48342c)
 sign(g,59,0,4.442,.489,4.766,.938)
 g.panel(0,6.525,.316,1.285,2.183,0x2b211f)
 for(let i=0;i<21;i++){
  const n=(q,r)=>[.009+r*cos(q*.281+.289),6.686+r*sin(q*.281+.289)*.921,.361]
  g.quad(n(i,.439),n(i+1,.439),n(i+1,.354),n(i,.354),chalk)
 }
 g.box(.012,6.579,.382,.081,.611,.037,chalk)
 for(let i=0;i<10;i++){
  const n=(q,r)=>[.015+r*sin(q*PI*.1),6.671+r*cos(q*PI*.1)*.77,.389]
  g.quad(n(i,.338),n(i+1,.338),n(i+1,.257),n(i,.257),chalk)
 }
 for(let i=-3;i<=3;i++)for(const s of [-1,1]){
  const p=(n,offset)=>{
   const r=.113+.004*n+offset
   return [i*.344+s*.084+r*cos(n*.399),8.522+r*sin(n*.399),1.562]
  }
  for(let j=0;j<12;j++)g.quad(p(j,0),p(j+1,0),p(j+1,.014),p(j,.014),iron)
 }
 // shadowed opening, deep crimson folding leaves and inset glass display
 g.panel(0,1.822,.377,2.494,3.084,0x332821)
 for(let i=-4;i<=4;i++){
  const x=i*.264
  g.box(x,2.926,.42,.062,.073,.088,0xffdf9c,14)
  if(i%2===0)g.box(x,2.345,.411,.183,.181,.048,0xffedcd)
 }
 for(let i=0;i<6;i++)g.box(0,1.985-i*.185,.402,1.786,.032,.021,0x905c3c)
 g.box(0,.844,.437,1.865,1.01,.082,0x85513a)
 g.panel(0,1.184,.485,1.72,.339,0xb6ac92)
 g.panel(0,.685,.485,.619,.203,0xc3b4a3)
 for(let j=-5;j<=5;j++)for(let i=0;i<2;i++)g.panel(.148*j,1.126+.135*i,.488,.104,.089,[0x613525,0x997550,0xb57d61,0x77432a][(i+j+5)%4])
 for(const s of [-1,1]){
  g.box(s*1.069,1.766,.434,.247,2.941,.101,espresso)
  g.box(s*.976,1.508,.504,.026,.49,.04,milk)
  for(let j=0;j<6;j++)g.box(s*1.11,.565+.434*j,.494,.167,.348,.033,0x574037)
  g.box(s*1.535,.314,.58,.634,.199,.83,0xa79981)
  const x=s*2.496
  for(let i=0;i<7;i++){
   const p=(j,t)=>[x+.201*j*s,4.364-j*.074-t*(.858-j*.013),.499+sin(j)*.091+j*.085]
   g.quad(p(i,0),p(i+1,0),p(i+1,1),p(i,1),i%2?0xb42417:0xc9271d,14)
  }
 }
 g.box(0,.208,.798,2.868,.144,1.123,0xab9d8c,7)
 g.box(0,.294,.673,2.594,.076,.795,0xdecfbf,7)
}
// Distinctive projecting fascia and striped valance of the confectionery,
// restaurant and retail bays. All signs stay above pedestrian eye level.
export function valance(g,id,w,k,sign){
 if(id===32||id===47){
  const tint=0xc6231c
  for(let i=0;i<13;i++){
   const x=(i/13-.5)*w,x2=x+w/13
   const a=i%2?0xf2e7d3:tint
   g.quad([x,2.374,.856],[x2,2.374,.856],[x2,2.493,.219],[x,2.493,.219],a)
   g.quad([x,2.234,.856],[x2,2.234,.856],[x2,2.374,.856],[x,2.374,.856],a)
   g.triangle([x,2.234,.856],[x2,2.234,.856],[(x+x2)/2,2.192,.855],a)
  }
 }
 if(id===40){
  g.box(0,2.89,.381,w*.56,.761,.045,0x171616)
  for(const s of [-1,1])for(let i=0;i<11;i++)g.box(s*w*(.274+i*.02),2.892,.402,w*.013,.766,.12,0xc59a61)
  sign(g,40,0,2.89,.479,w*.528,.759)
 }
 if(id===39){
  for(let j=0;j<8;j++)g.box((j-3.5)*w*.119,3.416,.475,.152,.096,.339,0x2a2928)
  g.box(0,2.886,.39,w,.824,.056,0x17294a)
  sign(g,39,0,2.89,.428,w*.694,.786)
 }
 if(id===34||id===35||id===36){
  // Photographed narrow storefront row at 111, with upper fascia,
  // greased exhaust tubes and decorative wooden window grilles.
  if(id===35){
   g.box(0,3.898,.456,w*.856,.552,.211,0x221e1d)
   sign(g,35,0,3.895,.566,w*.829,.512)
  }
  for(let j=0;j<8;j++)g.box(w*(j-3.5)*.11,2.22,.411,.056,.396,.08,brass)
  for(let j=0;j<3;j++)g.box(0,2.081+j*.161,.401,w,.047,.081,0x956743)
 }
 if(id===17)shutter(g,.04,w*.854,1.77)
 if(k%4===0&&id!==30&&id!==32){
  const x=w*.418
  g.box(x,1.742,.273,.467,.855,.123,0x6a442e)
  g.panel(x,1.742,.342,.406,.783,0xecd5a0)
  for(let j=0;j<6;j++){
   g.panel(x-.039,2.05-j*.11,.345,.228-(j%2)*.045,.025,0x743b2b)
   g.panel(x+.118,2.05-j*.11,.345,.052,.026,0x912b19)
  }
 }
}
function freezer(g,w,id){
 const tint=id===32?0xb51c1b:0x977353
 g.box(0,1.283,.757,w,.465,.05,tint)
 for(let j=-1;j<=1;j++){
  const x=j*w*.321
  g.panel(x,1.282,.785,w*.293,.398,0xffedc7)
  for(let l=0;l<4;l++){
   const u=x+(l-1.5)*w*.058
   g.box(u,1.306,.803,w*.033,.177,.021,[0xf7dab4,0xab5636,0xb58454,0xe7aa59][l],0,w*.043,.021)
   g.box(u,1.409,.81,w*.046,.023,.028,tint)
   g.panel(u,1.145,.801,w*.044,.017,0x5f3123)
  }
 }
}
function grillHood(g,w,id){
 const metal=id===39?0x3e4d5f:0x7f776d
 g.box(0,2.246,.366,w,.166,.659,metal,0,w*.91,.397)
 g.box(0,2.14,.373,w-.094,.055,.688,steel)
 for(let i=0;i<6;i++)g.box(w*(i-2.5)*.137,2.084,.602,.161,.04,.054,0xffdc83,14)
}
