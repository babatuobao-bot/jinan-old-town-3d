// Inscribed site markers, remaining masonry and the calligraphy corridor.
// See audit/districts.md for dimensions, source conflicts and omissions.
import {foliage} from './wulong-park.js'
const grey=0x928c81,light=0xccc6b9,dark=0x575452
export function inscriptionAtlas(source,night){
 const el=document.createElement('canvas')
 el.width=el.height=1024
 const c=el.getContext('2d')
 c.drawImage(source.image,0,0,1024,1024)
 for(const [i,name] of ['金山寺遗址','舜田门遗址'].entries()){
  c.fillStyle=night?'#050402':'#b8b3a9';c.fillRect(256*i,512,256,256)
  c.save();c.translate(i*256+128,512)
  c.scale(2.13,1);c.textAlign='center';c.textBaseline='middle'
  c.font='bold 43px STKaiti,KaiTi,serif'
  Array.from(name).forEach((ch,j)=>{
   c.fillStyle=night?'#1e1406':'#dbd5ca';c.fillText(ch,1,28+50*j)
   c.fillStyle=night?'#0f0a02':'#504740';c.fillText(ch,0,26+50*j)
  })
  c.restore()
 }
 const t=new source.constructor(el)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
function relic(g){
 g.box(0,.81,0,1,1.62,.28,grey,2)
 g.box(0,1.669,0,1.12,.1,.36,dark)
 g.box(0,1.755,0,1.19,.09,.39,light,0,1.05,.15)
 g.panel(0,.919,.145,.77,1.29,0xffffff,8)
 for(const x of [-.456,.456])g.box(x,.838,.169,.068,1.49,.08,light)
}
function post(g){
 g.box(0,.12,0,1.31,.24,1.31,grey,2)
 g.box(0,.372,0,1.07,.264,1.07,light,0,.93,.93)
 g.box(0,1.76,0,.789,2.58,.789,0xbab4a6)
 g.box(0,3.103,0,.892,.108,.892,light)
 g.box(0,3.246,0,1.038,.184,1.038,grey,0,.615,.615)
 g.panel(0,1.77,.4,.615,2.122,0xffffff,9)
}
function rampart(g){
 let m=53
 const rnd=()=>((m=Math.imul(m,48271)>>>0)/4294967296)
 g.box(0,2.84,0,15,5.68,.338,grey,2)
 for(let row=0;row<27;row++){
  const stone=row<3,y=stone?row*.4:1.2+(row-3)*.2,dh=stone?.4:.2
  let a=-7.5
  while(a<7.48){
   const w=Math.min(7.5-a,stone?.8+rnd()*.93:.34+rnd()*.38)
   const height=dh-(row===26?rnd()*.157:0)
   const col=stone?[0x948d7d,0xb1a795,0xaaa79b]:[0x94918b,0x898981,0xaba79b,0xa9a496,0x87837d,0x746e66,0x997863]
   g.box(a+w/2,y+height/2,.191+(rnd()-.5)*.063,w-.012,height-.013,.139,col[Math.floor(rnd()*col.length)],stone?7:0)
   a+=w
  }
 }
 for(const x of [-11.44,11.44])g.box(x,1.1,-.01,7.88,2.2,.32,grey,2)
 for(let i=-7;i<=7;i++){
  g.box(i,.69,2.16,.065,1.38,.064,0x393834)
  for(let j=0;j<5;j++){
   const x=i-.425+j*.21
   const z=.68+rnd()*.8,h=.32+rnd()*.48
   g.pillar(x,z,0,h,.19,j%2?0x435630:0x596134,.105,6)
   for(const a of [-.13,.13])foliage(g,x+a,h*.59,z,.34+rnd()*.28,rnd,18)
   foliage(g,x,.06,1.67,.48,rnd,12)
   g.box(x,.63,2.17,.022,.89,.02,0x393834)
  }
 }
 for(const y of [.19,1.11])g.box(0,y,2.15,15,.053,.05,0x393834)
 // Old roots along mortar joints, cut back at the top. Positions inferred.
 const root=(x,y,s,span,r)=>{
  const at=(t,i)=>{
   const a=i*Math.PI/3,width=r*(.21+.79*t)
   return [x+span*Math.sin(t*4+s)*(.75-t)+width*Math.cos(a),y+t*s,.292+Math.sin(8*t)*.015+width*Math.sin(a)]
  }
  for(let j=0;j<11;j++)for(let i=0;i<6;i++)
   g.quad(at(j/11,i),at((j+1)/11,i),at((j+1)/11,i+1),at(j/11,i+1),[0x665444,0x4e453b,0x7b6851][i%3])
 }
 for(const [x,y,h,r] of [[-4.72,2.4,2.35,.071],[-.87,1.42,1.9,.059],[3.56,1.9,2.4,.046]]){
  root(x,y,h,.4,r)
  root(x-.24,y+.7,h-.83,-.65,r*.53)
 }
 // One small capstone over the high point of the remaining brickwork.
 g.box(-6.57,5.95,0,1.32,.1,.422,grey)
}
function corridor(g){
 // The dog-leg follows the actual outer and inner returns of OSM way 616109159.
 const path=[[-988.4,541.42],[-989,551.26],[-991.94,551.26],[-992.47,563.4],[-984.75,563.76],[-984.75,568.61],[-938.63,573.04]]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i]
  const length=Math.hypot(X-x,Z-z),n=Math.ceil(length/3.52),step=length/n
  g.local((x+X)/2+991.76,(z+Z)/2-557.62,-Math.atan2(Z-z,X-x),()=>{
   g.box(0,.164,0,length+.31,.328,3.48,light,7)
   g.box(0,1.718,1.44,length,2.86,.239,0xe0d9cc,2)
   for(let j=0;j<n;j++){
    const u=-length/2+j*step
    g.pillar(u,-1.37,.28,2.96,.112,0x633d2d)
    g.box(u+step/2,1.79,1.303,step*.756,1.97,.125,0x444645)
    for(let k=0;k<10;k++)g.box(u+step*(.181+.071*k),1.77,1.23,.018,1.47+(k%3)*.06,.016,0x898989)
   }
   g.box(0,3.18,-1.37,length,.236,.18,0x623526)
   for(const side of [-1,1]){
    const w=length/2+.176
    g.quad([-w,3.21,2.09*side],[w,3.21,2.09*side],[w,4.29,0],[-w,4.29,0],0x777a79,1)
   }
   g.box(0,4.329,0,length+.418,.158,.253,dark)
  })
 }
}
export const stones={
 mingwall:{label:'明代城墙遗址',x:-692.94,z:276.7,angle:-Math.atan2(29.98,6.98),height:6,regions:[[-7.5,-.28,7.5,2.2]],remove:[599669784],
  description:'按 2017 年围栏后可见的约 15 米墙段重建，条石基、混色青砖、砖缝树根与绿化隔离带参照报道，位置与细节推定。两端按地图墙线延伸，未表现地下遗存。',
  photos:['https://sd.sina.cn/news/2017-10-11/detail-ifymrcmn0169355.d.html','https://sd.dzwww.com/sdnews/201703/t20170319_15668161.htm'],
  view:[-692.94,276.7,2.75,15,16,-56],build:rampart},
 stele:{label:'金山寺遗址',x:832.24,z:840.71,angle:-.18,height:1.8,regions:[[-.56,-.25,.56,.25]],
  description:'按文献以河壁上约 1.8 米高、1 米宽的题名石碑标示古寺位置。在地图点西南侧约一米避开桥台。顶部仿檐，题字重新排印，未重建消失的寺庙。',
  sources:['https://news.e23.cn/jnnews/2022-03-25/2022032500052.html'],view:[833.02,840.27,1,5,14,15],build:relic},
 gatepost:{label:'舜田门遗址',x:169.21,z:886.85,angle:-1.24,height:3.338,regions:[[-.7,-.7,.7,.7]],
  description:'南门桥西侧现有遗址石柱。按齐鲁晚报记载表现，方柱比例、标高和题字排布待核实。',
  sources:['https://epaper.qlwb.com.cn/qlwb/PDF/20170822/C08.pdf#page=1'],view:[169.21,886.85,1.7,6.59,12,-53],build:post},
 corridor:{label:'碑廊',x:-991.76,z:557.62,angle:0,height:4.408,regions:[[-3,-10,5,9],[5,9,53,18]],remove:[616109159],
  description:'依五龙潭西侧的转折廊道范围做瓦顶、廊柱及碑板。碑文内容、柱间距与开间缺实测，板面只表示行列。',
  sources:['https://m.thepaper.cn/baijiahao_4808035'],view:[-962,571.06,2.13,16,10,157],build:corridor}
}
