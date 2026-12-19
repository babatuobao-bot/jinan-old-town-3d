// Sections and photos, municipal draft JN-05-001 / JN-05-002, pp. 1–4.
// Local +Z faces the street. Heights use the pavement as model datum.
const sheets='https://nrp.jinan.gov.cn/col/col43695/art/2026/art_cfaa9dcaaf6e4d0d8b10e907301dda0e.html'
const proposal='https://nrp.jinan.gov.cn/details/SkVhvPp0ze.html'
const brick=0x938a78,grey=0x74716b,stone=0xbaa88f,wood=0x463427,black=0x2f2826,tile=0x575956
const sides=[-1,1]
const {cos,sin,PI}=Math
function ring(g,x,y,z,r,metal){
 for(let i=0;i<14;i++){
  const at=(k,rad)=>[x+cos(k*PI/7)*rad,y+sin(k*PI/7)*rad,z]
  g.quad(at(i,r),at(i+1,r),at(i+1,r*.72),at(i,r*.72),metal)
 }
}
function leaves(g,span,floor,lintel,z,dark){
 const top=lintel-.075,y=(floor+top)/2
 g.surface('stone',()=>{
  g.box(0,floor*.5,z+.12,span+.17,floor,.79,stone,7)
  g.box(0,floor*.28,z+.59,span+.04,floor*.56,.29,0x968979,7)
  for(const sign of sides)g.box(sign*(span/2+.085),floor*.5+.105,z+.23,.22,floor+.21,.48,0xb6ac9b,2)
 })
 g.surface('wood',()=>{
  g.box(0,y,z-.036,span,top-floor,.068,0x18130f)
  g.box(0,floor+.107,z+.035,span,.214,.13,black)
  g.box(0,lintel,z+.038,span+.22,.17,.21,wood)
  for(const sign of sides){
   for(let j=0;j<5;j++)g.box(sign*(j+.5)*span/10,y,z+.033,span/10-.005,top-floor,.075,
    (dark?0x4a423d:0x524439)+((j%3)*0x040404))
   g.box(sign*(span*.5-.025),y,z+.085,.074,top-floor,.098,black)
   g.box(sign*.024,y,z+.078,.036,top-floor,.04,wood)
   for(let j=0;j<4;j++){
    const py=floor+.25+j*(top-floor-.39)/3
    g.box(sign*span*.25,py,z-.081,span*.48,.078,.072,wood)
   }
  }
 })
 g.surface('metal',()=>{
  for(const sign of sides){
   const x=sign*.113
   g.box(x,y+.042,z+.089,.104,.172,.032,0x665745)
   g.box(x,y+.068,z+.11,.055,.055,.047,0xc3a479)
   ring(g,x,y+.005,z+.137,.073,0xb29268)
   for(let k=0;k<3;k++)g.box(sign*(span*.5-.078),floor+.41+k*.72,z+.137,.177,.056,.026,0x413e36)
  }
 })
}
function cover(g,w,d,eave,high,dark){
 const ridge=high-.51,half=w/2+.094,reach=d/2+.26
 const y=(t)=>ridge+(eave-ridge)*(.75*t+.25*t*t)
 // A concave roof section and raised cover tiles on both faces.
 for(const side of sides){
  for(let j=0;j<6;j++){
   const at=(x,n)=>[x,y(n/6),side*reach*n/6]
   g.quad(at(-half,j),at(half,j),at(half,j+1),at(-half,j+1),tile,1,0,j/6,1,(j+1)/6)
  }
  g.box(0,eave-.066,side*(reach-.138),w+.22,.14,.24,wood,4)
  for(let i=0;i<15;i++){
   const x=(i-7)*(w+.06)/14
   g.box(x,eave-.147,side*(reach-.226),.067,.09,.47,black)
   for(let j=0;j<6;j++)for(let k=0;k<4;k++){
    const at=(a,n)=>[x+.052*cos(a*PI/4),y(n/6)+.055*sin(a*PI/4)-.002,side*reach*n/6]
    g.quad(at(k,j),at(k+1,j),at(k+1,j+1),at(k,j+1),i%3?0x696961:0x595b5b)
   }
   if(side>0){
    const at=k=>[x+.054*cos(k*PI/5),eave+.052*sin(k*PI/5),reach+.002]
    for(let k=0;k<5;k++)g.triangle(at(k),at(k+1),[x,eave-.022,reach+.002],grey)
   }
  }
  // Masonry ends sit just behind the tile verge.
  const wallX=side*(w/2-.003)
  g.triangle([wallX,eave-.01,-d/2],[wallX,ridge,0],[wallX,eave-.01,d/2],brick,2)
  for(const slope of sides){
   for(let j=0;j<6;j++){
    const at=(n,delta)=>[side*half,y(n/6)+delta,reach*slope*n/6]
    g.quad(at(j,0),at(j+1,0),at(j+1,-.105),at(j,-.105),grey)
   }
  }
 }
 // Both ends of the ridge turn up. The west gate has a string-of-coins motif.
 const width=w*.455,U=i=>i*width/10,Y=i=>high-.24+.24*(i/10)**2
 for(let i=-10;i<10;i++){
  const at=(i,v,z)=>[U(i),Y(i)+v,z]
  for(const s of sides){
   g.quad(at(i,0,.098*s),at(i+1,0,.098*s),[U(i+1),ridge-.05,.098*s],[U(i),ridge-.05,.098*s],tile)
   for(let j=0;j<(dark?4:3);j++){
    const h=-.057*j-.01
    g.quad(at(i,h,.11*s),at(i+1,h,.11*s),at(i+1,h-.023,.11*s),at(i,h-.023,.11*s),0x828078)
   }
  }
  g.quad(at(i,0,-.115),at(i+1,0,-.115),at(i+1,0,.115),at(i,0,.115),0xa49d8a)
  if(dark)ring(g,U(i+.5),Y(i+.5)-.128,.12,.054,0x45443d)
 }
 for(const j of [-10,10]){
  g.box(U(j),high-.244,0,.07,.488,.225,grey)
 }
}
function gate(g,west){
 const w=west?2.58:2.66,d=west?3.05:3.37,span=west?1.35:1.44,high=west?4.72:5.74
 const eave=west?3.16:3.53,front=d*.5,floor=west?.245:.34,lintel=west?2.53:2.78
 const sideWidth=(w-span)/2,base=west?.96:1.04
 g.surface('paving',()=>g.box(0,floor*.49,0,w,floor*.98,d,stone,7))
 for(const sign of sides){
  const u=sign*(span+sideWidth)*.5
  g.surface('stone',()=>g.box(u,base*.5,0,sideWidth,base,d,stone,2))
  g.surface('brick',()=>{
   g.box(u,(base+eave)/2,0,sideWidth,eave-base,d,brick,2)
   const courses=16
   for(let j=0;j<courses;j++){
    const step=(eave-base)/courses
    const edge=(j%2?.57:.36)*sideWidth
    for(const [a,b] of [[0,edge],[edge,sideWidth]]){
     g.box(sign*(span+a+b)/2,base+(j+.5)*step,front+.006,b-a-.008,step-.009,.024,
      [0x928573,0x94897b,0x817b70,0xa69985][(j+Math.round(b*8))%4])
    }
   }
   for(let j=0;j<3;j++)g.box(u,base+.043+j*.079,front+.029,sideWidth+.025,.06,.08,grey)
   for(let j=0;j<4;j++)g.box(u,eave-.48+.084*j,front+.039*j,sideWidth+.03*j,.08,.13+.062*j,grey)
  })
  const length=(west?(sign>0?3.24:4.7):4.85)-w/2,mid=sign*(w+length)/2
  const wall=west?2.67:sign<0?2.46:2.79
  g.surface('plaster',()=>g.box(mid,wall*.5,front-.49,length,wall,.38,west?0xc5b399:0xd3c1a7))
  g.surface('brick',()=>{
   g.box(mid,.39,front-.45,length,.78,.5,grey,2)
   for(let j=0;j<3;j++)g.box(mid,wall-.1+j*.072,front-.48,length+.03,.086,.46+j*.1,tile,2)
   g.box(sign*(w/2+length-.125),wall*.48,front-1.15,.25,wall*.96,1.11,brick,2)
  })
  if(!west&&sign>0)g.surface('wood',()=>{
   g.box(mid,1.84,front-.265,length*.72,1.34,.12,0x5a291f)
   for(let j=-4;j<=4;j++)g.box(mid+j*length*.078,1.84,front-.177,.047,1.41,.078,0x38211c)
   for(const y of [1.14,2.53])g.box(mid,y,front-.18,length*.78,.084,.091,wood)
  })
 }
 g.surface('brick',()=>{
  g.box(0,(lintel+eave)/2,front-.24,span,eave-lintel,.48,0x716657,2)
  g.box(0,eave-.16,-front+.12,span,.32,.24,brick,2)
  for(let i=0;i<13;i++)g.local((i-6)*.157,front+.095,PI/4,()=>g.box(0,eave-.258,0,.104,.095,.104,0x695e50))
 })
 g.surface('wood',()=>{
  g.box(0,lintel+.048,front+.034,span+.254,.192,.135,0x483b31)
  for(const s of sides)g.box(s*(span*.5-.012),eave-.25,0,.134,.18,d+.26,wood)
  for(let i=-4;i<=4;i++)g.box(0,eave-.19,i*d/9,w-.34,.122,.12,black)
 })
 leaves(g,span,floor,lintel,front-.27,west)
 // Painted house number, backing plate and two metal fasteners.
 const u=-(span+w)/4
 g.box(u,2.19,front+.031,.367,.24,.024,black)
 g.panel(u,2.19,front+.046,.352,.226,0xffffff,west?8:9)
 for(const s of sides)g.box(u+.159*s,2.19,front+.049,.012,.012,.006,stone)
 if(west){
  g.box(u,1.64,front+.029,.389,.22,.026,0xa28653)
  for(let i=0;i<4;i++)g.box(u,1.7-i*.039,front+.044,i===0?.16:.295,.009,.004,wood)
  g.pillar(-2.21,front-.086,0,2.65,.049,grey)
 }
 cover(g,w,d,eave,high,west)
}
export function gateAtlas(source,night){
 const el=document.createElement('canvas')
 el.width=el.height=768
 const c=el.getContext('2d')
 c.drawImage(source.image,0,0,768,768)
 for(const [i,n] of ['44','35'].entries()){
  c.save();c.translate(i*192,384)
  c.fillStyle=night?'#000':'#154776';c.fillRect(0,0,192,192)
  if(!night){
   c.strokeStyle=c.fillStyle='#fbf6e5';c.lineWidth=4;c.strokeRect(9,10,174,172)
   c.textAlign='center';c.font='bold 30px sans-serif';c.fillText(i?'鞭指巷':'西城根街',96,49)
   c.font='bold 127px sans-serif';c.fillText(n,96,158,133)
  }
  c.restore()
 }
 const t=new source.constructor(el)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
const source={category:'人文',photos:[sheets],sources:[proposal]}
export const laneGates={
 gate44:{...source,label:'西城根街44号门楼',alias:'西城根街四十四号 如意门 西城根门楼',frame:606,
  x:-677.42,z:323.28,angle:-86*PI/180,height:4.72,regions:[[-1.32,-1.56,1.32,1.56],[-4.7,.79,3.24,1.24]],
  view:[-678.26,323.34,2.08,8.25,6,-95],build:g=>gate(g,true),
  description:'西城根街东侧的民国如意门楼。青石下碱上压三层青砖，黑色板门上方是干槎瓦屋面与钱串纹正脊。',
  evidence:'按市规划部门第五批保护图则征求意见稿附件 2 第 1–2 页（JN-05-001）拟合，街面至脊约 4.72 米。位置按街区图及路缘校正，门向、邻墙和装饰为推定。'},
 gate35:{...source,label:'鞭指巷35号门楼',alias:'鞭指巷三十五号 如意门 鞭指巷门楼',frame:607,
  x:-447.19,z:434.34,angle:94.33*PI/180,height:5.74,regions:[[-1.35,-1.7,1.35,1.7],[-4.85,.93,4.85,1.42]],
  view:[-446.06,434.27,2.48,9,5.5,104],build:g=>gate(g,false),
  description:'鞭指巷西侧的清末如意门楼。两扇黑漆板门，门后露出木构，筒瓦屋面上有三层瓦叠砌的花脊。',
  evidence:'按市规划部门第五批保护图则征求意见稿附件 2 第 3–4 页（JN-05-002）拟合。街面至脊约 5.74 米，定位、街面高差和左右相邻墙面均有推定。'}
}
