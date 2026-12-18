// The two gates share painted beams but have different bays and finishes.
// The Kuanhouli gate follows way/1490270631. The Furong gate is estimated
// along way/40190304. The facade rhythm and shop signs are illustrative.
import {ringArea} from './geometry.js'
import {shopEave} from './architecture.js'
const {PI,cos,sin}=Math
const red=0x9f3527,gold=0xd7a455,gray=0x716e69,pale=0xc8c2b3,wood=0x4f2922,blue=0x235875
export const streets={
 kuanhou:{label:'宽厚里坊',x:731.2,z:757.2,angle:1.018,regions:[[-4,-1.5,4,1.5]],height:9.2,description:'宽厚里东侧入口，对望解放阁。牌楼按地图轮廓定位，红柱、彩绘与翼角按实拍估算。',build:g=>gate(g,true)},
 furong:{label:'芙蓉街',x:-131.75,z:594,angle:.066,regions:[[-3,-1,3,1]],height:8.2,description:'泉城路北侧，芙蓉街南口。坊额、柱头彩绘和灰瓦屋面参照现场照片重建，位置沿街道轴线估算。',build:g=>gate(g,false)}
}

export function paintSigns(c,night){
 for(const [i,name] of ['寬 厚 里','街 蓉 芙','茶　社','糕　点','鲁　菜','泉城小吃'].entries()){
  const id=i===5?15:i+8
  c.save();c.translate(id%4*512,Math.floor(id/4)*512)
  c.fillStyle=night?'#230e04':['#283970','#543931','#573326','#873620','#183c38','#1f363a'][i];c.fillRect(0,0,512,512)
  c.scale(1,3.4)
  c.lineWidth=3;c.strokeStyle=night?'#dc7820':'#d99c47'
  c.strokeRect(12,7,488,137);c.lineWidth=1;c.strokeRect(18,11,476,129)
  c.fillStyle=night?'#ffe0a4':'#ffda86';c.textAlign='center';c.textBaseline='middle'
  c.font='700 104px "Kaiti SC",STKaiti,KaiTi,serif';c.fillText(name,256,77,440)
  c.restore()
 }
 // Intricate, repeated painted tie-beam pattern.
 c.save();c.translate(0,512)
 c.fillStyle=night?'#241305':'#194079';c.fillRect(0,0,512,512)
 c.scale(1,6.4)
 for(let j=0;j<2;j++){
  c.strokeStyle=night?'#c17b2b':'#60b7bb';c.lineWidth=3;c.strokeRect(4+6*j,4+6*j,504-12*j,72-12*j)
 }
 for(let j=0;j<8;j++){
  c.save();c.translate(32+j*64,40)
  for(let i=0;i<8;i++){
   c.rotate(PI/4);c.strokeStyle=night?'#d7842c':j%2?'#6ca576':'#6cc4b3'
   c.beginPath();c.ellipse(14,0,14,5,0,0,6.29);c.stroke()
  }
  c.fillStyle='#efbe64';c.beginPath();c.arc(0,0,7,0,6.3);c.fill();c.restore()
 }
 c.restore()
}

function lantern(g,x,y,z,r=.25){
 g.pillar(x,z,y-r*1.1,r*1.23,r*.66,0xc62e13,r,10,14)
 g.pillar(x,z,y+r*.13,r*.9,r,0xd83818,r*.56,10,14)
 g.pillar(x,z,y-r*1.19,r*.14,r*.68,gold)
 g.pillar(x,z,y+r*1.02,r*.22,r*.56,gold)
 g.pillar(x,z,y-r*1.95,r*.76,r*.09,gold,r*.14)
 g.pillar(x,z,y+1.22*r,.28,.017,wood)
}

function gate(g,k){
 const a=k?2.84:2.18,h=k?9.2:8.2,y=h-2.23
 g.box(0,.027,0,2*a+2,.054,4.3,pale,7)
 for(const sign of [-1,1]){
  const x=sign*a
  g.box(x,.24,0,.78,.48,.89,gray,2,.67,.8)
  g.box(x,.66,0,.59,.44,.72,pale,2)
  for(const v of [.17,.81,.93])g.box(x,v,0,.69,.106,.88,0xb1a696)
  g.pillar(x,0,.93,h-1.02,.23,red,.194,20)
  for(let i=0;i<14;i++)g.pillar(x,0,h-.1-i*.098,.099,.204,[gold,blue,red,blue][i%4],.204,20)
  for(let j=0;j<4;j++){
   g.local(x,0,j*PI/2,()=>{
    for(let i=0;i<6;i++){
     const Y=h-.3-i*.16
     g.quad([-.12,Y-.11,.18],[.12,Y+.03,.18],[.12,Y+.11,.18],[-.12,Y-.03,.18],gold)
    }
   })
  }
  g.box(x,h-.045,0,.29,.09,.29,gold,0,.17,.17)
  for(let j=0;j<4;j++)g.box(sign*(a-.22-.1*j),y-2.24+j*.13,0,.42+j*.21,.16,.27,blue,4)
 }
 for(const v of [y-1.6,y-.58]){
  g.box(0,v,0,a*2,.46,.31,0xffffff,4)
  for(const s of [-1,1])g.box(0,v+s*.233,0,a*2,.047,.34,0x224844)
 }
 for(let i=-4;i<=4;i++){
  const x=i*(a-.3)/4
  g.corbel(x,y+.012,0,blue,gold,.79)
  g.box(x,y-.09,0,.18,.14,1.56,0x235746)
 }
 g.box(0,y+.03,0,2*a-.28,.14,1.6,wood,5)
 for(const s of [0,PI])g.local(0,0,s,()=>{
  g.plaque(k?8:9,.226,y-1.11,k?3.16:2.3,.71)
  const w=a-.12
  const pt=(t,f)=>[t*w,y+.01+.42*f**1.45+.28*t**6,.94*(1-f)]
  for(let i=-14;i<14;i++){
   const l=i/14,r=(i+1)/14
   for(let j=0;j<4;j++)g.quad(pt(l,j/4),pt(r,j/4),pt(r,(j+1)/4),pt(l,(j+1)/4),gray,1,(i+14)/28,j/4,(i+15)/28,(j+1)/4)
   const [x,Y,Z]=pt(l,0)
   g.box(x,Y-.054,Z-.075,w/15,.12,.18,0x564b43)
   for(let m=0;m<7;m++){
    const tip=j=>[x+.06*cos(j*.8976),Y+.06*sin(j*.8976),Z+.025]
    g.triangle([x,Y,Z+.03],tip(m),tip(m+1),0xc5b8a2)
   }
  }
  if(k)for(const sign of [-1,1])lantern(g,sign*1.88,y-2.56,.14,.31)
 })
 g.box(0,y+.49,0,a*2-.31,.18,.21,gray)
 for(const s of [-1,1])for(let i=0;i<5;i++)g.box(s*(a-.52+i*.076),y+.55+.02*i*i,0,.12,.2,.19,gray)
 if(!k){
  // Fronts flanking the arch, between the first two mapped shop rows.
  for(const s of [-1,1])g.local(s*5.63,-5.62,0,()=>{
   g.box(0,3.33,0,6.55,6.66,11.18,s===1?0xb0a495:0xb68e7e,2)
   g.local(0,5.62,0,()=>front(g,6.55,6.59,3+s,false))
   g.local(-s*3.31,0,-s*PI/2,()=>front(g,11.18,6.59,3-s,false))
   g.triangle([-3.28,6.66,5.59],[3.28,6.66,5.59],[0,8.0,5.59],0xb9ae9c,2)
   for(const f of [-1,1])g.quad([3.5*f,6.62,5.75],[3.5*f,6.62,-5.76],[0,8.02,-5.76],[0,8.02,5.75],gray,1)
   g.box(0,8.08,0,.19,.18,11.56,gray)
  })
 }
}

function front(g,w,h,seed,court){
 const wood=[0x573223,0x843927,0x473227,0x69412e][seed%4],trim=0x847563
 const n=Math.max(1,Math.round(w/4.5)),span=w/n
 const floor=h>7.8?3:h>5.5?2:1,step=h/floor
 const ledge=(y,d)=>{
  g.box(0,y-.07,d*.49,w,.14,d,wood,5)
  const count=Math.ceil(w/7)
  for(let i=0;i<count;i++){
   const a=w*(i/count-.5),b=a+w/count
   g.quad([a,y,d],[b,y,d],[b,y+.31,.01],[a,y+.31,.01],0x6c7071,1,0,0,1,.2)
  }
 }
 g.box(0,.12,.19,w,.24,.46,trim,7)
 for(let k=0;k<floor;k++){
  const y=k*step
  ledge(y+step-.23,k===0?.74:.48)
  if(k>0)g.box(0,y+.17,.14,w,.15,.32,wood)
  for(let i=0;i<n;i++){
   const x=(i+.5)*span-w/2
   const top=y+step-(k===0?1.07:.52)
   const bot=y+(k===0?.24:.54)
   g.panel(x,(top+bot)/2,.046,span-.08,top-bot,0xfaf3e6,k===0?3:6)
   g.box(x-span*.5+.08,y+step*.49,.106,.18,step*.96,.214,wood)
   if(!k){
    g.box(x,top+.33,.148,span-.06,.64,.28,wood)
    if(!court){
     g.panel(x,top+.33,.296,Math.min(2.36,span*.83),.54,0xffffff,[10,11,12,15][(seed+i)%4])
     if((i+seed)%2===0)lantern(g,x-span*.39,top-.07,.6,.189)
     if((i+seed)%3===1){
      const a=x-span*.27,b=x+span*.27
      g.quad([a,top-.26,.85],[b,top-.26,.85],[b,top,.2],[a,top,.2],seed%2?0xb84c37:0xbc9c69)
     }
    }
   }else{
    for(const j of [-1,1])g.box(x+j*span*.265,y+step*.5,.094,.084,step*.78,.13,wood)
    g.box(x,y+.63,.28,span-.1,.11,.09,wood)
   }
  }
 }
 g.box(w*.5-.08,h*.5,.12,.16,h,.21,wood)
}
export function decorateStreets(g,city){
 for(const [i,[poly,h,,,,,district]] of city.buildings.entries()){
  if(!district)continue
  for(const [k,r] of poly.entries()){
   const flip=(ringArea(r)>0)!==(k>0)
   for(let j=0;j<r.length;j+=2){
    const next=(j+2)%r.length,a=flip?next:j,b=flip?j:next
    const x=(r[a]+r[b])/2,z=(r[a+1]+r[b+1])/2
    const dx=r[b]-r[a],dz=r[b+1]-r[a+1],w=Math.hypot(dx,dz)
    if(w<2.24||district==='furong'&&Math.abs(x+131-.065*(z-606))>11)continue
    g.local(x,z,-Math.atan2(dz,dx),()=>front(g,w,shopEave(h),i+j,k>0))
   }
  }
 }
}
