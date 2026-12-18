// South bank. Metres, local +Z looks out over the water.
// The visible facade on the cliff and the plan centre do not coincide.
import {ridge,round} from './east.js'
const {sin,cos,PI}=Math
const brick=0x98948c,ash=0xc0bdaf,cap=0xd9d3be,lime=0xf0ede3
const beam=0x492a24,red=0x742d27,deep=0x241e1d,tile=0x65696e
const springPhoto='https://news.e23.cn/jnnews/2022-09-01/2022090100344.html'
const history='https://news.bandao.cn/news_html/201605/20160529/news_20160529_2636789.shtml'
const wallPhoto='https://commons.wikimedia.org/wiki/File:Black_Tiger_Spring_20251105_01.jpg'

export function moatAtlas(source,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=source.image.width
 const ctx=canvas.getContext('2d')
 ctx.drawImage(source.image,0,0)
 ctx.scale(canvas.width/2048,canvas.height/2048)
 for(const [i,sign] of ['閣泉虎','清音阁','泉水生活馆','五莲轩'].entries()){
  ctx.save();ctx.translate((i%4)*512,1024)
  ctx.fillStyle=night?'#241006':i?'#282921':'#612d26'
  ctx.fillRect(0,0,512,512)
  ctx.scale(1,2.65)
  ctx.strokeStyle=night?'#96501c':'#b9935f';ctx.lineWidth=1.7
  ctx.strokeRect(16,7,480,179)
  ctx.fillStyle=night?'#e99941':'#e8c887'
  ctx.font='bold 120px "Kaiti SC",STKaiti,KaiTi,serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillText(sign,256,98,444)
  ctx.restore()
 }
 const t=new source.constructor(canvas);t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}
function plaque(g,id,y,z,w){
 g.box(0,y,z,w+.12,w*.37,.12,beam)
 g.panel(0,y,z+.066,w,w*.33,0xffffff,id)
}
function plant(g,x,y,z,s){
 g.pillar(x,z,y,.47*s,.207*s,beam,.33*s,12)
 g.pillar(x,z,y+.43*s,.085*s,.36*s,0x825443,.36*s,12)
 for(let i=0;i<13;i++){
  const a=i*2.4,r=s*(.16+i*.021),h=y+s*(1.18-i*.038)
  round(g,x+r*sin(a),h,z+r*cos(a),s*.19,s*.22,s*.2,[0x46612a,0x608244,0x354e27][i%3],6,3)
 }
}
// Three-sided timber bays. Projecting lintels and recessed frames remain visible
// at grazing angles, including from the lower storey of the viewing platform.
function bays(g,y,w,h,n,open=false){
 const step=w/n
 for(let k=0;k<=n;k++){
  const x=k*step-w/2
  g.box(x,y+.136,0,.38,.272,.37,ash)
  g.pillar(x,0,y+.25,h-.25,.132,red,.117,12)
  g.corbel(x,y+h-.06,0,red,beam,.46)
  if(k===n)continue
  const u=x+step*.5
  if(open&&k===(n-1)/2)continue
  g.panel(u,y+h*.53,-.116,step-.08,h*.93,0xd9c5ad,3)
  for(const l of [.17,h*.29,h*.8,h-.13])g.box(u,y+l,-.048,step-.14,.092,.105,red)
  for(let i=1;i<4;i++)g.box(x+i*step/4,y+h*.5,-.05,.052,h,.09,red)
 }
 g.box(0,y+h-.09,0,w+.35,.29,.34,beam)
 g.box(0,y+h+.052,0,w+.44,.082,.4,0x825a44)
}
function room(g,y,w,d,h,n,open=false){
 g.box(0,y+h-.03,0,w+.7,.19,d+.73,beam)
 g.box(0,y+.081,0,w+.85,.162,d+.85,ash,7)
 g.box(0,y+h/2,-d/2,w,h,.25,lime)
 for(const sign of [-1,1])g.box(sign*w/2,y+h/2,0,.26,h,d,lime)
 g.local(0,d/2,0,()=>bays(g,y+.16,w,h-.16,n,open))
 if(open){
  g.panel(0,y+h*.48,-d/2+.164,w-.4,h*.89,0x907454,6)
  g.box(0,y+.72,d*.1,1.84,.13,.84,beam)
  for(const s of [-1,1]){
   g.box(.72*s,y+.43,d*.1,.105,.64,.59,beam)
   g.pillar(.28*s,d*.1,y+.782,.13,.062,lime,.076)
   // Folded curtains gathered at the jamb.
   const x=w/n*.5*s
   for(let j=0;j<5;j++){
    const a=x+s*j*.057,z=d/2+.12+.036*(j%2)
    g.quad([a,y+.174,z],[a+s*.07,y+.174,z],[a+s*.09,y+1.2,z],[a,y+1.2,z],j%2?ash:cap)
    g.quad([a,y+1.2,z],[a+s*.09,y+1.2,z],[a-s*.39,y+h-.25,z],[a-s*.5,y+h-.25,z],j%2?brick:ash)
   }
  }
 }
}
function huquan(g){
 // The facade stands 14.5 m behind the spring origin at the top of the steps.
 g.box(0,3.08,-2.16,18.7,6.16,6.08,brick,2)
 g.box(0,6.115,-2.23,19.03,.16,6.15,ash,7)
 room(g,6.195,16.65,4.95,3.52,7,true)
 ridge(g,0,9.89,0,18.84,7.43,1.69,tile,.16)
 plaque(g,8,9.055,2.77,2.35)
 for(const s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=s*(4.12+i*2.52)
   g.pillar(x,3.61,6.2,.69,.14,beam,.1)
   g.box(x,6.913,3.61,1.13,.086,.72,0x885335)
   for(const u of [-.8,.8]){
    g.box(x+u,6.657,3.62,.42,.08,.426,beam)
    for(const t of [-1,1])g.box(x+u+t*.148,6.414,3.62,.066,.42,.265,beam)
   }
  }
  g.pillar(3.56*s,4.04,6.19,2.82,.038,deep)
  for(let i=0;i<4;i++)g.pillar(3.56*s,4.04,7.196+i*.42,.42,(4-i)*.063,i%2?0x642438:0x842e42,(3.45-i)*.063,9)
  plant(g,s*1.85,6.2,3.44,.84)
  plant(g,s*8.2,6.2,3.6,1.12)
  round(g,s*1.52,8.98,2.8,.21,.265,.21,0xa52e1c)
  g.box(1.52*s,8.67,2.8,.054,.171,.05,0xc08745)
 }
}
function qingyin(g){
 g.box(0,1.34,0,12.71,2.68,7.89,brick,2)
 g.box(0,2.7,0,13.14,.24,8.2,cap,7)
 for(let i=-3;i<=3;i++){
  const x=i*1.77
  g.box(x,1.47,3.997,1.53,1.881,.132,0x756f5e,2)
  g.box(x,.455,4.059,1.688,.221,.215,ash)
 }
 g.local(0,-.9,0,()=>{
  room(g,2.82,11.47,5.38,3.27,5)
  ridge(g,0,6.23,0,13.65,7.5,1.82,tile,.29)
 })
 for(let i=-2;i<=2;i++){
  const x=i*2.63
  g.pillar(x,3.14,2.84,3.12,.088,red,.081)
  g.corbel(x,5.95,3.14,beam,red,.34)
 }
 g.box(0,5.9,3.15,11.8,.216,.238,beam)
 g.box(0,6.068,3,12.47,.16,2.27,tile,1)
 plaque(g,9,5.55,3.35,2.22)
 g.rail(0,2.811,3.927,12.86,ash,true)
 for(const s of [-1,1]){
  plant(g,s*4.48,2.83,3.02,.89)
  g.local(s*6.31,2.41,PI*.5,()=>g.rail(0,2.81,0,3.28,cap,true))
  for(let i=0;i<11;i++){
   const a=i*2.4,x=s*(6.33+sin(a)*.48)
   round(g,x,.68+(i%4)*.348,3.52+cos(a)*.72,.64,.67,.56,i%2?brick:ash,7,4)
  }
 }
}
// Two levels with open water-facing balconies and four upswept roof hips.
function terrace(g){
 g.box(0,.42,0,10.9,.84,12.7,brick,2)
 for(let i=0;i<2;i++){
  const y=.85+i*3.22
  g.box(0,y,0,11.19,.29,12.96,ash,7)
  g.box(0,y+.117,0,11.31,.118,13.09,cap,7)
  g.box(0,y+1.55,-1.3,10.22,3.11,8.87,0x716c63,2)
  g.local(0,3.36,0,()=>bays(g,y+.19,9.92,2.95,3))
  for(const x of [-5.03,-1.74,1.74,5.03]){
   g.box(x,y+1.63,5.99,.32,3.12,.32,i?brick:ash)
   g.corbel(x,y+3.03,5.96,brick,beam,.53)
  }
  g.box(0,y+2.995,6,10.71,.26,.32,beam)
  for(const h of [.36,1.04])g.box(0,y+h,6.29,10.52,.096,.11,beam)
  for(let k=-25;k<=25;k++){
   const x=k*.204
   g.box(x,y+.686,6.29,.047,.67,.062,beam)
   g.box(x,y+.252,6.29,.047,.29,.066,beam)
  }
  for(const sign of [-1,1])g.local(sign*5.12,4.82,PI/2,()=>g.rail(0,y+.15,0,2.68,beam))
 }
 g.box(0,7.16,0,11.04,.32,12.53,beam)
 plaque(g,11,6.51,6.27,1.93)
 g.local(0,0,PI/2,()=>g.roof(7.32,6.14,.27,2.31,tile,0x515762,4,0,.45),1.195,1)
 g.box(0,9.69,0,.43,.26,3.21,tile)
}
// OSM records a continuous bent outline. Model its three galleries and leave
// the open centre beside Tingxian Pavilion free of infill.
function folk(g){
 g.local(534.44,897.31,PI/2,()=>{
  room(g,.17,16.18,7.28,3.52,7,true)
  g.box(0,.1,0,17.55,.2,8.35,brick,7)
  ridge(g,0,3.82,0,17.97,9.14,1.88)
  plaque(g,10,3.04,3.89,2.31)
  for(const s of [-1,1])plant(g,s*2,.28,4.27,1.07)
 })
 for(const [x,z,a,w] of [[548.61,900.6,PI,19],[558,893.64,PI/2,13.97],[565.92,888.05,PI,15.32]]){
  g.local(x,z,a,()=>{
   g.box(0,.148,0,w,.296,2.7,brick,7)
   g.box(0,1.581,-1.12,w,2.836,.206,lime)
   const n=Math.round(w/2.66)
   for(let k=0;k<=n;k++){
    const x=w*(k/n-.5)
    g.pillar(x,1.14,.267,2.772,.102,red)
    g.box(x,.41,1.14,.34,.312,.34,ash)
    if(k<n)g.panel(x+w/(2*n),1.746,-1.006,1.443,1.573,0xd8b89e,6)
   }
   g.box(0,2.98,1.14,w+.184,.18,.267,beam)
   ridge(g,0,3.174,0,w+.64,3.684,.93)
  })
 }
 g.local(578.14,883.29,PI,()=>terrace(g))
}
function jar(g,x,z,r,h,color){
 const steps=[[.04,.65],[.11,.7],[.42,.89],[.72,1],[.88,.97],[.92,.87],[.96,.94],[1,.93],[1,.817],[.85,.85]]
 for(let k=1;k<steps.length;k++){
  const [y0,r0]=steps[k-1],[y1,r1]=steps[k]
  g.pillar(x,z,.105+y0*h,(y1-y0)*h,r*r0,k===7||k===8?0x785546:color,r*r1,22)
 }
 for(let j=0;j<24;j++){
  const pt=i=>[x+sin(i*PI/12)*r*.859,h*.881+.106,z+cos(i*PI/12)*r*.859]
  g.triangle([x,h*.881+.106,z],pt(j),pt(j+1),0x244b45)
 }
}
function courtyard(g){
 g.box(0,.061,0,17.1,.122,8.91,0xbfb7a2,7)
 const clay=[0x4e352f,0x734733,0x352b29,0x5b5038]
 for(let j=0;j<2;j++)for(let i=0;i<5;i++){
  jar(g,-5.89+i*1.26,2.74-j*1.29,.426+.051*cos(i*3+j),.85+.122*sin(i+j),clay[(j*2+i)%4])
 }
 for(const s of [-1,1])plant(g,s*6.65,.11,-2.41,1.34)
 for(let k=0;k<3;k++)jar(g,4+k*1.34,-2.87,.455,.95,clay[k])
 // A millstone with a spout, axle, handles and a timber support.
 for(let k=0;k<4;k++)g.box(3.87+.45*(k%2?1:-1),.41,.11+.46*(k<2?1:-1),.154,.584,.148,beam)
 g.box(3.87,.68,.11,1.17,.11,1.19,beam)
 for(let j=0;j<2;j++){
  g.pillar(3.87,.11,.741+j*.141,.134,.682-j*.112,ash,.682-j*.112,24)
  g.box(3.87,.867+j*.144,.11,1.06,.065,1.05,brick)
 }
 g.box(3.87,1.09,.11,1.96,.083,.132,beam)
 g.pillar(4.8,.11,1.12,.32,.045,beam)
}
const offset=14.5,angle=PI+.227
const caveX=750.734-offset*sin(angle),caveZ=871.982-offset*cos(angle)
export const moatSites={
 huquan:{label:'虎泉阁',x:caveX,z:caveZ,angle,regions:[[-10,-7,10,4.7]],remove:[595422324],height:11.88,
  description:'沿黑虎泉石阶登临，门前设石栏、廊柱和茶座。临水立面按正面实拍对齐泉池，建筑进深、标高与后墙为估算。',
  photos:[wallPhoto],sources:['https://shandong-chorography.org/database/b1/section/4/article/19/','https://m.thepaper.cn/baijiahao_25884859'],
  view:[753.5,883.66,8.31,17,9,203],build:huquan},
 qingyin:{label:'清音阁',x:660.34,z:886.62,angle:PI,regions:[[-6.61,-4.12,6.61,4.14]],remove:[595422322],height:8.35,
  description:'琵琶泉南岸的高阁。按地图底面和地方志所记方位推定临水平台、石座、开间和屋面。参考图仅用于泉池和周边环境。',
  photos:['https://news.e23.cn/content/2022-09-20/2022092000266.html'],sources:['https://shandong-chorography.org/database/b1/section/4/article/20/'],
  view:[661.21,883.99,3.56,20,11,161],build:qingyin},
 folk:{label:'泉水生活馆',x:534.47,z:894.76,angle:0,regions:[[-4.8,-6.7,4.6,11.7],[4.1,4.65,24.8,6.89],[22.1,-8.42,24.65,5.52],[24.1,-8.49,38.44,-4.7],[38.12,-18.2,49.3,-4.9]],remove:[627313680],height:9.82,
  description:'五莲轩旧址的泉水生活馆。参考五莲泉航拍布置两层水榭、栏杆、回廊与西厢，开间和高差推定。',
  photos:[springPhoto],sources:[history],view:[546.81,895.65,3.06,29,29,135],build:g=>g.local(-534.47,-894.76,0,()=>folk(g))},
 vats:{label:'水缸院落',x:547.99,z:894.64,angle:0,regions:[[-8.55,-4.45,8.55,4.45]],height:1.986,
  description:'听仙亭旁的露天小院。陶缸与石磨为民俗布景示意，数量、摆放和细部没有实测。院落中心移至回廊之间。',
  sources:[history,'https://jinan.dzwww.com/qcxw/201610/t20161027_15072865.htm'],view:[545,896,.88,8,20,111],build:courtyard}
}
