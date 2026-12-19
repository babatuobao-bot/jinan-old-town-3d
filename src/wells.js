// Local details of courtyard springs. Follow the different dates/levels of
// certainty in audit/wells.md. No independent measurement of the courtyard walls.
import {karst,foliage} from './wulong-park.js'
const ash=0x938e82, chalk=0xd3cab7, iron=0x4b5357
const list='https://www.jinan.gov.cn/col252/art/2018/art_252_2060278.html'
const register='https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html'
const details='https://tour.dzwww.com/shandong/ztly/200808/t20080824_3882774.htm'
const courts='https://jinan.dzwww.com/whcyw/whyw/201912/d20191216_4295076.htm'
const rect=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
const sides=[-1,1]
function kerb(g,w,d,h,t,c){
 for(const s of sides){
  g.box(0,h/2,s*(d+t)/2,w+2*t,h,t,c,2)
  g.box(s*(w+t)/2,h/2,0,t,h,d,c,2)
  g.box(0,h-.025,s*(d+t)/2,w+2*t+.045,.068,t+.04,chalk,7)
  g.box(s*(w+t)/2,h-.025,0,t+.04,.068,d,chalk,7)
 }
}
function you(g){
 kerb(g,.49,.46,.34,.228,ash)
 g.box(0,1.23,-.6,2.25,2.46,.16,0xe8d6bb)
 g.box(0,.359,-.493,2.25,.718,.065,0x9b9694,2)
 g.box(-1.045,1.23,.31,.16,2.46,1.73,0x835446)
 for(let i=0;i<18;i++)for(let j=0;j<5;j++){
  const z=-.46+i*.09
  g.box(-.951+Math.cos(i+j)*.005,.39+j*.405+.04*Math.sin(i),z,.04,.29+.1*Math.cos(i),.071,
   [0xbb4835,0xdaca9b,0x8e3324,0xe1ceb8,0x9e2c21][(i*3+j*7)%5])
 }
 g.panel(0,1.375,-.504,.46,.284,0xffffff,8)
 for(const x of [-.385,-.128,.128,.385]){
  g.box(x,1.03,-.426,.054,.058,.202,0xa17a38)
  g.pillar(x,-.33,.931,.12,.031,0x89672e,.027)
  g.pillar(x,-.402,1.05,.06,.019,0x826132)
  g.box(x,1.12,-.402,.111,.024,.027,0xad8348)
 }
}
function guangfu(g){
 kerb(g,1.05,.7,.34,.17,ash)
 for(let k=0;k<4;k++)g.local(0,0,k*Math.PI/2,()=>{
  const w=k%2?.88:1.23,z=k%2?.615:.44
  for(const x of [-w/2,0]){
   g.box(x,.66,z,.116,.704,.116,chalk)
   g.box(x,1.047,z,.15,.124,.15,0xccc1ac,0,.137,.137)
  }
  for(const u of [-1,1])g.box(u*w*.25,.547,z,w/2-.1,.418,.082,0xb7ae9b,7)
  g.box(0,.883,z,w,.067,.104,0xcabfa6)
 })
 for(const side of sides)for(let j=0;j<6;j++){
  const a=.31+j*.295
  g.local(side*.392+Math.cos(a)*.125,.34-Math.sin(a)*.125,a,()=>g.box(0,.374,0,.267,.024,.017,iron))
 }
 for(let i=-6;i<=6;i++){
  if(i>-4)g.box(i*.078,.335,0,.024,.036,.704,iron)
  else g.box(i*.078,.335,-.117,.024,.036,.465,iron)
 }
 for(const s of sides)g.box(0,.35,s*.126,1.05,.021,.025,iron)
}
function shui(g){
 collar(g,.25,0,.38)
 // Keep the low stone surround distinguishable from the small well itself.

 let seed=387
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let i=0;i<23;i++){
  const t=i*Math.PI*2/23
  g.local((1.41+.17*r())*Math.sin(t),(1.06+.13*r())*Math.cos(t),t,()=>{
   const h=i===6?.675:.21+.41*r()
   karst(g,0,.031,0,.44+.28*r(),h-.031,.54+.17*r(),[0x938677,0xb5a287,0x817667,0x8e8a81][i%4],i)
   if(i%3)karst(g,.17,.025,-.223,.31,.16+r()*.095,.34,ash,24+i)
   if(i%4!==1)foliage(g,.18,.053,-.33,.21+r()*.24,r,18)
  })
 }
 for(let i=0;i<15;i++){
  const a=i*2.399,d=.48+.34*r()
  karst(g,d*Math.sin(a),.02,d*.77*Math.cos(a),.12+r()*.15,.07+r()*.08,.15,ash,i)
 }
 for(let i=0;i<3;i++)g.box(-1.55,.135,.78+i*.31,1.01,.27,.305,chalk,7)
}
function central(g){
 const n=18
 for(let i=0;i<n;i++){
  const a=2*Math.PI*i/n
  g.local(.515*Math.sin(a),.515*Math.cos(a),a,()=>{
   g.box(0,.25,0,.183,.5,.216,ash,2)
   g.box(0,.499,0,.19,.071,.256,chalk)
  })
 }
 g.box(1.17,.968,0,.21,1.936,2.43,0x958f83,2)
 g.local(1.054,0,-Math.PI/2,()=>g.panel(0,1.14,0,.724,.334,0xffffff,9))
}
function temple(g){
 kerb(g,1.36,.95,.396,.198,0x978b7b)
 for(let i=0;i<28;i++)
  g.pillar(.54*Math.sin(i*1.58),.39*Math.cos(i*1.22),.172,.019,.024,i%2?0xc09a5b:0xaab1af,.024,10)
}
function square(g){
 kerb(g,1,1,.25,.283,0x908a82)
 g.box(0,.151,-.89,1.58,.302,.18,ash,2)
}
function pavilion(g){
 kerb(g,21.16,13,.612,.31,ash)
 const red=0xae3323,jade=0x295646
 for(const s of sides){
  g.box(0,.97,s*4.8,2.34,.32,3.69,ash,7)
  for(const u of sides){
   g.box(u*.915,.428,s*4.833,.284,.856,.354,chalk,2)
   g.box(u*1.098,1.31,s*4.8,.14,.41,3.71,chalk,2)
   g.box(u*1.098,1.55,s*4.8,.196,.09,3.71,chalk)
   for(let j=0;j<4;j++)g.box(u*1.098,1.37,s*(3.03+1.156*j),.19,.578,.19,ash)
  }
 }
 g.around(6,i=>{
  const z=2.87,b=z/Math.sqrt(3)
  g.quad([-b,0,z],[b,0,z],[b,1.12,z],[-b,1.12,z],0xb9ac97,2)
  g.triangle([-b,1.12,z],[b,1.12,z],[0,1.12,0],chalk)
  for(const d of [1.65,2.67]){
   const x=d/Math.sqrt(3)
   g.pillar(x,d,1.12,.21,.179,chalk,.184,12)
   g.pillar(x,d,1.33,3.04,.132,red,.114,12)
   g.box(0,4.21,d,2*x,.375,.22,0xfcf6d8,4)
   g.corbel(x,4.515,d,0x276e6a,0xe6a646,.42)
  }
  if(i%3){
   for(let j=-7;j<=7;j++)g.box(j*.188,1.693,2.67,.048,.668,.091,jade)
   for(const h of [1.36,1.93])g.box(0,h,2.67,3.09,.077,.132,jade)
   g.box(0,2.037,2.67,3.14,.087,.162,red)
  }else g.panel(0,3.937,2.82,1.86,.56,0xffffff,i===0?10:11)
 })
 g.roof(4.59,3.67,.118,1.56,0x746e61,0x58544e,6,0,.72)
 g.cap(6.15,.27,0x537c5d)
}
export function wellAtlas(source,night){
 const el=document.createElement('canvas')
 el.height=el.width=1024
 const c=el.getContext('2d')
 c.drawImage(source.image,0,0,1024,1024)
 c.textAlign='center';c.textBaseline='middle';c.font='bold 71px STKaiti,KaiTi,serif'
 for(const [k,name] of ['佑泉','中央泉','爱荷亭','性月澄明','苏家井'].entries()){
  c.save();if(k===4)c.translate(-1024,256)
  c.fillStyle=night?'#040303':k>1?'#3a2b20':'#bab9ae';c.fillRect(256*k,512,256,256)
  c.save();c.translate(256*k+128,640);c.scale(1,2.12)
  c.fillStyle=k>1?'#e9c384':night?'#040303':'#4c5551';c.fillText(name,0,0,220);c.restore();c.restore()
 }
 const t=new source.constructor(el)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
const survey='https://blog.sina.com.cn/s/blog_49aa26a50102z0uz.html'
const circle=(dia,n=28)=>Array.from({length:n},(_,j)=>[dia*.5*Math.sin(j*2*Math.PI/n),dia*.5*Math.cos(j*2*Math.PI/n)])
function collar(g,dia,material,top=.35,x=0,z=0){
 const n=material===2?12:24,t=material===1?.127:.16
 for(let j=0;j<n;j++){
  const a=2*Math.PI*j/n,r=dia*.5+t*.5
  g.local(x+r*Math.sin(a),z+r*Math.cos(a),a,()=>{
   const w=(dia+2*t)*Math.tan(Math.PI/n)
   if(material===1)g.box(0,top*.5,0,w,top,t,0xaaa697)
   else{
    g.box(0,(top-.09)*.5,0,w*.97,top-.09,t-.02,material===2?0x996b58:0x7c786f,2)
    g.box(0,top-.045,0,w-.002,.09,t,0xb6ac99,7)
   }
  })
 }
}
function su(g){
 collar(g,.7,1,.525)
 g.box(.75,1.04,0,.255,2.08,2.62,0x94897c,2)
 g.local(.619,0,-Math.PI/2,()=>g.panel(0,1.23,0,.83,.343,0xffffff,12))
}
function roundSite(label,x,z,dia,material,description,build){
 return {label,x,z,angle:0,height:build?2.08:.35,description,water:circle(dia),
  regions:[[-.71,-.71,.71,.71]],sources:build?[list,survey]:[survey],build:build||(g=>collar(g,dia,material))}
}
export const wells={
 biyuwell:roundSite('碧玉泉',-41.73,185.29,.5,0,'西更道街 2 号，按访泉记录作直径 0.5 米的圆形石井。方形井底及室内环境未建。'),
 shuiyun:roundSite('水芸泉',-172.59,414.33,.4,2,'芙蓉街 95 号院。访泉记录称口径 0.4 米，石口砖壁。地表井圈与灰缝是估计。'),
 sujia:roundSite('苏家井',-162.98,356.37,.7,1,'芙蓉街 73 号。按访泉记录做直径 0.7 米水泥井及东侧题石。题字重新排版，为避让墙面向西移约 0.85 米。',su),
 aihe:{label:'爱荷泉',x:-942.7,z:1071.29,build:pavilion,angle:-.16,height:6.6684,water:rect(21.16,13),regions:[],
  photos:['https://news.e23.cn/jnnews/2022-03-01/2022030100138.html'],
  sources:['https://shandong-chorography.org/database/b1/section/4/article/202/'],
  description:'地图点在万竹园西院，暂按相邻的泉亭池处理，别名关系待核。采用 2022 年资料的 21.16 × 13 米，另建爱荷亭、两列朱柱、石桥及青绿栏杆。桥亭位置和尺寸系估计。'},
 youquan:{label:'佑泉',x:-54.91,z:47.44,build:you,angle:0,height:2.46,water:rect(.49,.46),regions:[[-1.2,-.7,1.2,1.2]],
  sources:[register],photos:['https://news.e23.cn/jnnews/2026-07-28/2026072800048.html'],
  description:'曲水亭街 15 号东屋。按室内照片制作井台、墙裙、四只龙头与祈愿带，仅表现局部开敞剖面，井口和墙面尺寸按人物比例估计。'},
 guangfu:{label:'广福泉',x:-510.15,z:291.5,build:guangfu,angle:.15,height:1.109,water:rect(1.05,.7),regions:[[-.8,-.65,.8,.65]],
  sources:[list,details],photos:[courts],description:'双忠祠街 12 号。旧记录长 1.05 米、宽 0.7 米，栏板和铁栅参照重修后照片。为避让建筑调整了位置，栏杆尺寸未测。'},
 shuizhi:{label:'水芝泉',x:-178.8,z:166.68,build:shui,angle:0,height:.675,
  water:circle(.25),
  regions:[[-2.2,-1.6,2,1.8]],plants:[[-2.9,-1.8,4.6]],
  photos:['https://m.thepaper.cn/newsDetail_forward_31294972'],sources:[survey,'https://www.jnpub.com/article/detail/25-1.html'],
  description:'芙蓉街 5 号院，东厢房前有泉。井口按个人访泉记录取直径 0.25 米。周围叠石参考修缮期同院照片，不能确认与井口的相对关系。'},
 tianjing:{label:'天镜泉',x:-526.27,z:273.68,build:square,angle:.1,height:.302,water:rect(1,1),regions:[],
  photos:[courts],sources:[],description:'地图保留“天镜泉”写法。按孙公馆院内报道中的“天净泉”做约一米见方石口。同一院落内的名称对应及具体位置尚需复核，未套用五龙潭的天镜泉。'},
 zhongyang:{label:'中央泉',x:301.34,z:278.88,build:central,angle:0,height:1.936,court:true,
  water:Array.from({length:20},(_,i)=>[.415*Math.sin(i*Math.PI/10),.415*Math.cos(i*Math.PI/10)]),regions:[],
  sources:[list,details],description:'县西巷 2 号院内井泉，东墙有石碣。地图点与建筑重合，按早期记录在楼体中留出示意院心。圆井、石碣与开口大小均为推定，现状待核。'},
 guandiwell:{label:'关帝庙泉',x:-139.47,z:251.98,build:temple,angle:.1,height:.405,water:rect(1.36,.95),regions:[],
  sources:[register,'https://news.sina.com.cn/o/2012-11-01/030025482869.shtml'],
  description:'芙蓉街 38 号庙内许愿池。原地图点与山门叠合，在庙内通廊留出近水位置，矩形池口、尺寸与钱币分布均为示意。'}
}
