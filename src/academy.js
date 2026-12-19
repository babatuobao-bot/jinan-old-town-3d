// The wall and the pools bend at the south end. Do not force the outer gate
// onto the northern hall's axis. Positions and estimated elevations in metres.
import {shrub} from './baotu-park.js'
import {roof} from './gardens.js'
const {PI,sin,cos}=Math,rad=PI/180,both=[-1,1]
const survey='https://nrp.jinan.gov.cn/col43841/art/2018/art_43841_3510798.html'
const article='https://mt.sohu.com/20170220/n481163829.shtml'
const paper='https://www.cactch.org.cn/webfile/upload/2021/02-09/18-09-460991-1017068946.pdf'
const visit='https://www.people.com.cn/24hour/n/2013/0531/c25408-21690685.html'
const tile=0xffb642,ridge=0xba6524,wood=0xa52a1d,scarlet=0xc33b25,teal=0x235063,ink=0x422725
const stone=0xc9c0ad,white=0xf2ebdb,ash=0x78726d,wall=0xe2ddcf,leaf=0x657a39
export const academy={}
function add(key,label,x,z,degrees,w,d,h,pose,build,description,evidence,alias='',extra={}){
 const [y,r,p,a=0]=pose
 academy['academy'+key]={label,x,z,angle:degrees*rad,category:'人文',height:h,alias,
  regions:[[-w/2,-d/2,w/2,d/2]],view:[x,z,y,r,p,degrees+a],build,
  description,evidence,photos:[article],sources:[survey,paper,visit],frame:608+Object.keys(academy).length,...extra}
}
add('Entrance','文庙大门',-125.3,114.9,-3,11,6.4,9.12,[3.9,15.4,6,3],entrance,
 '万仞宫墙后的第一道门。灰砖券洞上承彩绘梁枋，三间朱门饰金钉。',
 '按建筑图文取面阔 10.08 米、进深 5.74 米、通高 9.12 米。门扇开合、券高和台阶按照片拟合。','府学文庙南门 孔庙南门',
 {regions:[[-11.2,-3.25,10.5,3.25]]})
add('Ling','棂星门',-123.73,94.2,1,12.1,3,7.65,[3.52,13.9,5,-2],ling,
 '冲天式石坊由四根高柱分出三间。柱顶雕像取风雨雷电四将的意象。',
 '对照南北两面照片。石刻、木栅、柱距和高度均为估计。','欞星門 灵星门 棱星门',{photos:[article,'https://commons.wikimedia.org/wiki/File:Jinan_Confucian_Temple_2009-09_01.JPG']})
add('Circle','中规亭',-130.79,79.9,1,5,5,5.95,[2.63,8.55,7,36],g=>gazebo(g,true),
 '外泮池西南的圆亭，圆顶下有红柱、彩绘和石凳。与对面的方亭合为规矩二亭。',
 '按资料取高 5.95 米。平面以西侧轮廓和桥侧照片定位。柱径、桌凳及屋面曲率为推定。','规矩亭 圆亭')
add('Square','中矩亭',-116.55,79.58,2,5,5,5.65,[2.41,8.61,7,-41],g=>gazebo(g,false),
 '池南东侧的方亭，黄瓦四角攒尖。隔着甬路可以看到另一座圆形的中规亭。',
 '按资料取高 5.65 米。由外泮池与棂星门之间的轴线和照片推定亭址、台面及出檐。','规矩亭 方亭')
add('EastArch','钟英坊',-113.95,29.82,-76,8.7,4,7.5,[3.52,12.7,7,-12],g=>gateway(g,1),
 '东侧四柱三间木坊，红栅门上方有三座黄瓦小屋顶。',
 '图文记载两坊面阔 7.72 米、进深 3.74 米、高 7.5 米。横枋和斜撑按照片拟合，位置参照规划图。','鍾英坊')
add('WestArch','毓秀坊',-146.3,37.21,104,8.7,4,7.5,[3.27,11.61,5,23],g=>gateway(g,-1),
 '西侧木坊与钟英坊隔院相对，南临泮池。以钟灵毓秀的含义合读两座坊名。',
 '与东坊采用同一组尺寸。依两坊图文采用毓秀坊之名，部分文献作旗秀坊。','旗秀坊')
add('Screen','屏门',-131.13,26.51,14.6,17.5,5.8,8.48,[3.96,17.9,5.75,3],g=>gateway(g,0),
 '外泮与内泮之间的海岱文枢坊。五座黄瓦屋顶逐层升高，红柱前后有斜撑。',
 '面阔 14.92 米、进深 5.16 米、高约 8.48 米。参照彩绘、石鼓和斗拱照片复建，题额用简化字。','海岱文枢 海岱文樞 五楼牌坊')
add('Change','更衣所',-117.12,17.52,-163.8,11.5,7.1,6.29,[2.98,13.55,7,-7],g=>lodge(g,true),
 '内泮池东南侧。祭孔前，主祭官在这里更衣。硬山灰瓦下有一列红柱和檐廊。',
 '按建筑介绍取面阔 10.48 米、进深 6.49 米、高 6.29 米。门窗按照片估计。两所方位与朝向按图上内池南侧两座横向建筑推定。','',{regions:[[-5.75,-3.55,5.75,3.55],[-1.55,3.25,1.55,4.67]]})
add('Sacrifice','牺牲所',-144.54,25.72,-163.8,11.5,7.1,6.29,[2.98,13.55,7,4],g=>lodge(g,false),
 '内泮池西南侧，旧时准备祭品的场所。与东侧更衣所相对。',
 '沿用资料所列 10.48 × 6.49 米和 6.29 米总高。檐廊、墙角与屋面颜色按图文推定。')
add('Pond','内泮池',-136.3,9.77,0,16.7,10.7,1.46,[.68,18.63,29,70],innerPond,
 '屏门以北的小泮池和外泮池相映。小池北岸平直，弧岸朝向屏门。',
 '沿地图水面布置栏板，内池两侧设通道。石阶和驳岸高为推定。','小泮池',
 {category:'园林',remove:[600736304],regions:[],photos:[visit,article]})
// Northern court follows the measured direction of the principal hall.
function north(u,v){
 return [-159.56+u*cos(.2821)+v*sin(.2821),-64.79-u*sin(.2821)+v*cos(.2821)].map(a=>+a.toFixed(2))
}
add('Ji','戟门',...north(.22,58.8),16.16,50.6,10.12,9.18,[4,21.6,13.1,8],ji,
 '门额题大成门。两侧有较低的掖门，从中央的门洞能望见大成殿的月台。',
 '主门按照片设三开间歇山顶。宽深按保护规划图与两廊位置推定，通高按门洞比例估算。','大成门 大成門 东掖门 西掖门')
for(const s of both)add(s<0?'West':'East',s<0?'西庑':'东庑',...north(s*22.52,24.5),16.16-s*90,68.76,6.85,6.85,
 [3.31,18,8,s*51],gallery,'大成殿和戟门间的祭祀廊庑。柱间彩枋承托檐口，廊内是成排的红色格扇。',
 '据资料取长 68.76 米、进深 6.30 米、高 6.85 米。按院墙间距布置。分间、两端连接与窗格为推定。',s<0?'西廊庑 西廡':'东廊庑 東廡')
add('Study','明伦堂四斋',-152.09,-101.93,18.63,1,1,5.8,[2.84,14.6,9,-62],studies,
 '旧时学子自修的志道、据德、依仁、游艺四斋，分列明伦堂两旁。',
 '以四个地图轮廓为中心。三座取面阔 10.2 米，一座 9 米，进深 6.67 米，高 5.8 米。四个斋名对应方位未核实。','志道斋 据德斋 依仁斋 游艺斋 四斋室',
 {regions:[[-43.78,-22.54,-32.83,6.46],[-6.28,-22.54,4.62,6.46]]})
const signs=['文庙','棂星门','海岱文枢','钟英','毓秀','大成门','更衣所','牺牲所']
export function academyAtlas(source,night){
 const el=document.createElement('canvas'),c=el.getContext('2d')
 el.width=el.height=source.image.width;c.drawImage(source.image,0,0)
 for(const [j,name] of signs.entries()){
  const idx=8+j,x=idx%4*512,y=Math.floor(idx/4)*512
  const upright=j===0||j===5
  c.save();c.translate(x,y)
  c.fillStyle=night?'#190d03':j===1?'#e6e3d7':j===2?'#ad3023':'#40232a'
  c.fillRect(0,0,512,512)
  c.strokeStyle=c.fillStyle=j===1?(night?'#000':'#585954'):(night?'#a77334':'#f4cf7a')
  c.lineWidth=11;c.strokeRect(18,18,476,476)
  c.font='bold 134px "Kaiti SC",STKaiti,KaiTi,serif'
  c.textAlign='center';c.textBaseline='middle'
  if(upright){
   c.scale(2.35,1)
   Array.from(name).forEach((letter,i)=>c.fillText(letter,109,256+(i-(name.length-1)/2)*142))
  }else{c.scale(1,2.3);c.fillText([...name].reverse().join(''),256,114,440)}
  c.restore()
 }
 const map=new source.constructor(el)
 map.colorSpace=source.colorSpace;map.anisotropy=4
 return map
}
function post(g,x,z,y,h,r=.17){
 g.pillar(x,z,y,.2,r*1.5,stone,r*1.44)
 g.pillar(x,z,y+.2,h-.2,r,scarlet,r*.9,10)
}
function beam(g,x,z,y,w,scale=1){
 g.box(x,y,z,w,.47*scale,.31*scale,teal)
 g.panel(x,y,z+.161*scale,w,.42*scale,0xffffff,4)
 g.box(x,y-.274*scale,z,w,.08*scale,.38*scale,wood)
}
function steps(g,z,width,n=3){
 for(let j=0;j<n;j++){
  const h=(n-j)*.13
  g.box(0,h/2,z+j*.33,width,h,.35,stone,7)
 }
}
function paving(g,x,z,w,d,y=.071){
 const m=Math.ceil(w/4),n=Math.ceil(d/4)
 for(let i=0;i<m;i++)for(let j=0;j<n;j++)g.box(x-w/2+w/m*(i+.5),y/2,z-d/2+d/n*(j+.5),w/m+.003,y,d/n+.003,0xbeb7a8,7)
}
// Low planting along the flanks. Keep the processional paths clear.
function bed(g,x,z,n,size=.68){
 const w=n*size*1.6,d=size*2.6
 g.box(x,.13,z,w,.26,d,stone,2)
 g.box(x,.265,z,w-.28,.051,d-.27,leaf)
 for(let i=0;i<n;i++)shrub(g,x+(i-(n-1)*.5)*size*1.58,.265,z+.121*sin(i*4),size*(1+.143*cos(x+i)),i+2)
}
function disk(g,x,y,r,n,tone){
 const point=i=>[x+r*sin(2*PI*i/n),y,r*cos(2*PI*i/n)]
 for(let i=0;i<n;i++)g.triangle([x,y,0],point(i),point(i+1),tone)
}
function top(g,w,d,y,high,gold=true){
 const tone=gold?tile:0x706e68
 roof(g,w,d,y,high-y-.484,tone,.22,gold?.43:.16)
 const m=w*.39
 g.box(0,high-.25,0,m*2+.4,.221,.32,gold?ridge:ash)
 for(const s of both){
  g.box(s*m,high-.21,0,.2,.42,.3,tone,0,.4,.21)
  for(let i=0;i<4;i++)g.box(s*(m-.13-i*.12),high-.24+i*.026,0,.11,.14,.19,tone)
 }
}
function opening(g,x,r,y,d,closed,rows){
 // Flat brick piers and continuous arched intrados. Gold studs sit on the
 // door plane in the two closed bays. The left passage stays open.
 const rise=2.39
 for(let i=0;i<20;i++){
  const point=(j,l,z)=>[x+cos(PI*j/20)*l,rise+sin(PI*j/20)*l,z]
  const a=point(i,r,0),b=point(i+1,r,0)
  const upper=(p,z)=>[p[0],y,z]
  g.quad(point(i,r,-d),point(i+1,r,-d),point(i+1,r,d),point(i,r,d),0x887a70)
  for(const s of both){
   const z=d*s
   g.quad(point(i,r,z),point(i+1,r,z),upper(b,z),upper(a,z),0x847e76,2,0,0,.33,.39)
   g.quad(point(i,r,z+s*.015),point(i+1,r,z+s*.015),point(i+1,r+.2,z+s*.015),point(i,r+.2,z+s*.015),i%2?stone:0xa89e8f)
  }
  if(closed)g.triangle(point(i,r,-.04),point(i+1,r,-.04),[x,rise,-.04],wood)
 }
 if(!closed)return
 g.box(x,rise/2,0,r*2,rise,.12,wood)
 for(const s of both)g.box(x+s*.019,1.86,.047,.039,3.59,.055,ink)
 for(let i=0;i<rows;i++)for(let j=0;j<6;j++){
  const u=x+(j-2.5)*r*.313,v=.69+i*.334
  if(v<=rise||Math.hypot(u-x,v-rise)<r-.04)g.box(u,v,.084,.053,.055,.06,0xecc26a,0,.038,.039)
 }
}

function entrance(g){
 paving(g,0,0,11.5,6.37,.42)
 steps(g,3.32,9.6)
 for(const s of both){
  g.box(4.945*s,2.51,0,.71,4.22,5.74,ash,2)
  g.box(1.62*s,2.51,0,.62,4.22,5.74,ash,2)
  g.box(s*8.21,1.68,0,5.82,3.36,.44,wall,2)
  g.box(s*8.21,3.4,0,5.9,.31,.92,ash,1,5.86,.13)
  g.box(s*8.21,.44,0,5.8,.88,.51,ash,2)
 }
 for(let i=-1;i<=1;i++)opening(g,i*3.26,i?1.33:1.31,4.62,2.87,i>=0,9)
 g.box(0,4.84,0,10.7,.49,5.84,ink)
 g.around(2,()=>{
  beam(g,0,3.01,5.01,10.8)
  for(let i=-4;i<=4;i++)g.corbel(i*1.28,5.74,3.18,teal,wood,.8)
 })
 top(g,13.92,8.77,5.78,9.12)
 g.plaque(8,3.98,5.01,.74,1.14)
 paving(g,0,-10.6,5.8,14.6)
 for(const s of both){
  bed(g,8*s,1.64,4)
  bed(g,8*s,-4.21,5,.82)
 }
}
function ling(g){
 paving(g,0,0,12,2.62,.18)
 const xs=[-5.32,-2,2,5.32]
 for(const x of xs){
  const y=Math.abs(x)>3?6.31:7.05
  g.box(x,.8,0,.91,1.6,2.04,stone,2,.61,.93)
  g.box(x,y*.5,0,.485,y,.485,white,0,.39,.39)
  for(const s of both){
   g.box(x+.45*s,4.92-(Math.abs(x)>3?.54:0),0,1.09,.19,.245,white)
   g.box(x,1.55,s*.49,.61,.12,.61,stone)
  }
  g.box(x,y-.11,0,.66,.25,.66,stone)
  g.pillar(x,0,y,.32,.23,white,.175)
  g.pillar(x,0,y+.32,.28,.155,stone,.062)
 }
 for(let i=0;i<3;i++){
  const a=xs[i],b=xs[i+1],x=(a+b)/2,w=b-a,y=i===1?4.28:3.65
  for(const v of [y-1.3,y-.58,y])g.box(x,v,0,w,.19,.4,white)
  g.box(x,y-.64,0,w,1.19,.21,0xe6e2d8,2)
  for(let k=-2;k<=2;k++){
   g.box(x+k*w/5,y-.91,.119,w/5-.064,.47,.062,stone)
   g.box(x+k*w/5,y-.91,.153,w/5-.14,.36,.034,white)
  }
  if(i!==1){
   for(let j=1;j<15;j++)g.pillar(a+w*j/15,0,.17,2.62,.041,wood,.041,6)
   for(const v of [.4,1.02,2.26])g.box(x,v,0,w,.11,.13,scarlet)
  }
 }
 g.plaque(9,.224,3.91,3.13,.5)
 paving(g,0,-13.82,4.6,24.25)
 for(const s of both)bed(g,7.93*s,-3.5,6,.77)
}
function gazebo(g,round){
 const high=round?5.95:5.65,posts=round?6:4,n=round?20:4,foot=round?1.84:1.47
 g.pillar(0,0,0,.33,2.34,stone,2.28,round?24:4)
 g.pillar(0,0,.33,.1,2.29,white,2.29,round?24:4)
 disk(g,0,.43,2.29,round?24:4,0xc6bca9)
 g.local(0,0,round?PI*.5:-PI*.5,()=>steps(g,round?2.31:1.63,1.64))
 g.around(posts,()=>{
  post(g,foot*Math.tan(PI/posts),foot,.43,2.85,.126)
  beam(g,0,foot,3.09,foot*Math.tan(PI/posts)*2,.68)
  g.corbel(foot*Math.tan(PI/posts),3.46,foot,teal,wood,.39)
 })
 g.pillar(0,0,3.29,.26,1.91,ink,2.04,posts)
 const r=round?2.42:2.01
 for(let i=0;i<n;i++)g.local(0,0,2*PI*i/n,()=>{
  const at=(u,t)=>[u*Math.tan(PI/n)*(r-(r-.14)*t),3.52+(high-4.31)*(.43*t+.57*t*t)+(round?0:.39)*u**6*(1-t)**2,r-(r-.14)*t]
  const count=round?1:10
  for(let j=0;j<count;j++){
   const a=2*j/count-1,b=a+2/count
   for(let k=0;k<5;k++)g.quad(at(a,k/5),at(b,k/5),at(b,(k+1)/5),at(a,(k+1)/5),tile,1,j/count,k/5,(j+1)/count,(k+1)/5)
   const p=at(a,0),q=at(b,0)
   g.quad(p,q,[q[0],q[1]-.14,r],[p[0],p[1]-.14,r],ridge,5)
  }
 })
 g.cap(high-.79,.79/1.92,tile)
 g.pillar(0,0,.42,.64,.235,stone,.172)
 g.pillar(0,0,1.06,.11,.63,stone,.63,14)
 disk(g,0,1.17,.63,14,white)
 g.around(4,()=>{
  g.pillar(1.16,0,.41,.45,.215,ash,.26)
  disk(g,1.16,.86,.26,8,stone)
 })
 bed(g,0,-3.32,5,.64)
}
// A continuous hip and ridge on each tier, with stepped outriggers.
function tier(g,x,w,y,top){
 g.local(x,0,0,()=>{
  const r=w/2,d=1.13
  g.box(0,y-.21,0,w*.81,.29,1.22,ink)
  for(const side of both){
   const at=(u,t)=>[u*(r-t*.86),y+(top-y-.26)*t*t+.32*u**6*(1-t)**2,side*d*(1-t)]
   for(let i=-6;i<6;i++){
    const a=i/6,b=(i+1)/6
    for(let j=0;j<3;j++)g.quad(at(a,j/3),at(b,j/3),at(b,(j+1)/3),at(a,(j+1)/3),tile,1,(i+6)/12,j/3,(i+7)/12,(j+1)/3)
    const p=at(a,0),q=at(b,0)
    g.quad(p,q,[q[0],q[1]-.18,q[2]],[p[0],p[1]-.18,p[2]],tile,5)
   }
   g.triangle(at(1,0),[r,y,0],at(1,1),tile,1)
   g.triangle(at(-1,0),[-r,y,0],at(-1,1),tile,1)
   g.box(side*(r-.8),top-.18,0,.23,.36,.25,tile,0,.31,.17)
  }
  g.box(0,top-.17,0,w-1.43,.18,.24,ridge)
  for(let i=-2;i<=2;i++)g.corbel(i*w*.165,y-.23,.07,teal,0x26726e,.6)
 })
}
function gateway(g,side){
 const gate=!side,span=gate?[-7.46,-4.89,-2.24,2.24,4.89,7.46]:[-3.86,-1.97,1.97,3.86]
 const h=gate?8.48:7.5
 g.box(0,.22,0,gate?16.66:8.48,.44,gate?5.16:3.74,stone,7)
 if(gate){
  steps(g,2.72,16.56)
  paving(g,0,10.65,5.42,13.13)
  for(const s of both){
   bed(g,s*11.49,1.52,5,.57)
   g.box(s*11.98,1.58,0,8.48,3.16,.62,wall,2)
   g.box(s*11.98,3.24,0,8.56,.36,1.08,ash,1,8.48,.12)
  }
 }
 for(let i=0;i<span.length;i++){
  const x=span[i],drop=Math.abs(Math.abs(i-(span.length-1)/2)-.5)
  post(g,x,0,.42,h-1.89-drop*.83,gate?.233:.172)
  for(const s of both){
   const z=s*(gate?1.59:1.21),y=h-3-drop*.71
   g.pillar(x,z,.42,.36,.27,stone)
   for(const sign of both){
    const a=[x-.1,.74,z+sign*.11],b=[x+.1,.74,z+sign*.11]
    const c=[x+.1,y,.14*s+sign*.11],d=[x-.1,y,.14*s+sign*.11]
    g.quad(a,b,c,d,wood)
    const edge=p=>[p[0],p[1],p[2]-sign*.22]
    g.quad(a,d,edge(d),edge(a),wood)
   }
   g.box(x,1.02,s*.58,.38,1.14,.51,stone,2)
  }
 }
 for(let i=1;i<span.length;i++){
  const x=(span[i]+span[i-1])/2,w=span[i]-span[i-1],layer=Math.abs(i-span.length/2),y=h-layer*1.16
  for(const s of both)g.local(x,0,s===1?0:PI,()=>{
   beam(g,0,.14,y-1.79,w,.9)
   beam(g,0,.14,y-3.26,w,.84)
   for(const f of [-.375,.375])g.box(f*w,y-2.53,.08,.17,1.15,.3,teal)
  })
  tier(g,x,w+(layer?1.23:1.39),y-1.21,y)
  if(!layer)g.plaque(gate?10:side>0?11:12,.27,y-2.55,w*.67,.84)
  if(!gate){
   g.box(x,1.52,0,w,2.19,.14,wood)
   for(let j=1;j<14;j++)g.box(x+w*(j/14-.5),2.81,0,.062,.6,.084,scarlet)
   g.box(x,3.08,0,w,.114,.13,scarlet)
  }
 }
}

function lodge(g,east){
 paving(g,0,0,10.6,6.49,.37)
 steps(g,3.35,2.9)
 g.box(0,1.86,-.64,10.48,3.72,5.23,wall,2)
 for(const x of [-4.89,-1.79,1.79,4.89])post(g,x,2.8,.37,3.04)
 for(const x of [-3.33,0,3.33]){
  const y=x?1.24:.4
  g.panel(x,(3.18+y)/2,1.989,3.03,3.18-y,0xff9979,3)
  g.box(x,.837,2.015,3.09,.867,.19,x?ash:wood,2)
  for(const j of [-1,0,1])g.box(x+j*1.47,2.13,2.06,.106,2.13,.154,wood)
 }
 beam(g,0,2.84,3.37,10.31,.9)
 g.plaque(east?14:15,3.079,3.21,1.52,.51)
 gable(g,10.48,7.89,3.81,6.29,0x72716c)
}
function gable(g,w,d,y,h,c){
 for(const s of both){
  const x=s*w/2
  g.box(x,y/2,0,.23,y,d-.69,wall,2)
  g.triangle([x+s*.108,y,-d/2],[x+s*.108,y,d/2],[x+s*.108,h-.17,0],wall,2)
  const n=Math.ceil(w/5)
  for(let i=0;i<n;i++){
   const at=(j,t)=>[w*(j/n-.5),h-.19+(y-h+.19)*t-.1*sin(t*PI),s*t*d/2]
   for(let k=0;k<3;k++)g.quad(at(i,k/3),at(i+1,k/3),at(i+1,(k+1)/3),at(i,(k+1)/3),c,1,0,k/3,1,(k+1)/3)
   g.box(w*((i+.5)/n-.5),y-.075,s*(d/2-.077),w/n,.15,.17,c,5)
  }
 }
 g.box(0,h-.13,0,w+.35,.26,.28,c,0,w+.5,.18)
}
function innerPond(g){
 const rim=[[-129.6,3.68],[-145.45,8.26],[-141.49,14.49],[-133.88,14.88],[-129.38,11.16]]
 rim.forEach(([x,z],i)=>{
  const [u,v]=rim[(i+1)%rim.length],w=Math.hypot(u-x,v-z)
  g.local((x+u)/2+136.3,(z+v)/2-9.77,-Math.atan2(v-z,u-x),()=>{
   const n=Math.ceil(w/1.8)
   g.box(0,.215,0,w+.13,.43,.44,stone,2)
   g.box(0,.491,0,w+.19,.122,.51,white)
   for(let j=0;j<n;j++){
    const a=w*(j/n-.5)
    g.box(a,1,0,.188,.91,.188,white)
    g.box(a,1.419,0,.21,.082,.21,stone,0,.09,.09)
    g.box(a+w/(2*n),.866,0,w/n,.62,.139,stone)
    g.box(a+w/(2*n),1.185,0,w/n,.114,.197,white)
   }
  })
 })
}
function ji(g){
 paving(g,0,0,14.48,8.4,.56)
 for(const s of both){
  g.local(0,0,s===1?0:PI,()=>{
   steps(g,4.36,10.17,4)
   for(const x of [-6.31,-2.44,2.44,6.31])post(g,x,3.31,.56,4.58,.229)
   beam(g,0,3.38,4.91,13.15,1.36)
   for(let k=-5;k<=5;k++)g.corbel(k*1.26,5.82,3.4,teal,0x44818b,.83)
  })
  g.box(s*6.77,2.65,0,.56,5.3,7.23,wall,2)
  g.box(s*4.32,2.77,0,4.02,4.58,.32,wood)
  for(const a of both)for(let i=0;i<5;i++)for(let j=0;j<6;j++)
   g.box(4.32*s+a*(.245+i*.39),1.06+j*.574,.184,.062,.07,.084,0xe9c17b)
  g.box(2.23*s,2.77,-1.29,.2,4.36,2.6,wood)
  g.box(s*2.14,2.88,.25,.4,4.37,.26,ink)
  // Two side passages separated from the main gate by short returns.
  g.local(11*s,0,0,()=>{
   for(const a of both)g.box(1.98*a,1.94,0,1.09,3.88,5.42,wall,2)
   for(const a of both)beam(g,0,a*2.63,3.76,5.3)
   top(g,6.94,6.78,4.06,6.52)
  })
  for(const [u,w] of [[7.68,1.51],[18.06,9.05]]){
   g.box(s*u,1.75,0,w,3.5,1.06,0x9b4834)
   g.box(s*u,3.61,0,w+.25,.36,1.54,tile,1,w,.19)
  }
  bed(g,s*4.68,5.44,4,.65)
  bed(g,s*6.03,9.61,3,.77)
  bed(g,s*9.19,-38.51,7,.51)
  for(const z of [-30,-19,-8])bed(g,s*16.91,z,2,.71)
 }
 g.box(0,4.88,0,13.92,1.05,6.97,ink)
 g.box(0,.654,0,5,.203,.41,wood)
 g.plaque(13,3.64,4.59,.83,1.51)
 top(g,17.43,10.11,5.86,9.18)
 paving(g,0,-23.12,38.49,44.66,.041)
 paving(g,0,6.58,18.99,10.44,.047)
 paving(g,0,-21.49,7.21,31.14)
 for(const s of both){
  paving(g,s*10.9,10.61,4.31,20.98)
  paving(g,s*10.9,-19,4.12,35.89)
 }
}
function gallery(g){
 paving(g,0,0,68.76,6.35,.256)
 g.box(0,2.12,-.79,68.6,4.24,4.52,0x954231)
 g.box(0,3.94,.03,68.7,.39,6.23,ink)
 const n=20,b=68.76/n
 for(let i=0;i<n;i++){
  const x=b*(i-(n-1)/2)
  post(g,x-b*.5,2.97,.235,3.57)
  beam(g,x,3,3.73,b)
  g.panel(x,2.27,1.48,b-.11,2.72,0xff8060,3)
  g.box(x,.72,1.5,b,.84,.22,ash,2)
  for(const a of [-1,0,1])g.box(x+a*b*.49,2.24,1.56,.105,2.75,.13,wood)
  g.corbel(x-b*.5,4.19,3.18,teal,0x346758,.57)
  if(i%4===0&&i>0)g.box(x,.155,3.27,b,.307,.86,stone,7)
 }
 post(g,34.38,2.97,.235,3.57)
 gable(g,68.76,7.16,4.36,6.85,tile)
}
function studies(g){
 const a=18.63*rad
 for(const [x,z,w] of [[-193.4,-105.65,10.2],[-189.85,-91.56,10.2],[-157.68,-117.13,10.2],[-152.09,-101.93,9]]){
  const u=(x+152.09)*cos(a)-(z+101.93)*sin(a),v=(z+101.93)*cos(a)+(x+152.09)*sin(a)
  g.local(u,v,(x>-173?-1:1)*PI/2,()=>{
   g.box(0,1.82,0,w,3.64,6.67,wall,2)
   g.box(0,.26,0,w+.17,.52,6.82,ash,2)
   for(const s of [-1,0,1]){
    g.panel(s*w/3,2.004,3.36,w*.279,2.51,0xb6705b,3)
    post(g,(s-.46)*w/3,3.43,.26,3.36,.11)
   }
   g.box(0,.12,3.55,3.32,.24,.88,stone)
   for(const s of both)bed(g,s*w*.355,4.16,2,.54)
   beam(g,0,3.35,3.26,w,.68)
   gable(g,w,7.88,3.64,5.8,ash)
  })
 }
}
