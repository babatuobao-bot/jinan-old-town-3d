// July 2026 view of the west bank of Shanshuigou. Local +z follows the
// mapped water edge to the south. The spring remains at the mapped outlet
// (0,0), with the existing moving river surface inside the rock enclosure.
import {foliage} from './wulong-park.js'
const {PI,sin,cos,hypot,atan2}=Math
const wood=0x613428,shadow=0x39221b,slate=0x414342,deck=.72
const sides=[-1,1]
const limestone=[0x9f9b94,0xb2a490,0xb9b8af,0x979591,0xb1a896,0x898783]

// One spare cell in the spring atlas. Keep the two finishes apart at all
// sampled edges, leaving padding for filtering and lower mip levels.
export function huichiSurface(c,night){
 c.save();c.translate(0,1536)
 c.beginPath();c.rect(0,0,512,512);c.clip()
 c.fillStyle=night?'#160f09':'#ece8dd';c.fillRect(0,0,512,512)
 if(!night){
  let seed=152
  const r=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let i=0;i<420;i++){
   c.fillStyle=i%3?'#544d3f1c':'#fffefc50'
   const x=512*r(),y=256*r()
   c.beginPath()
   for(let j=0;j<8;j++)c.lineTo(x+sin(j*PI/4)*r()*38,y+cos(j*PI/4)*r()*24)
   c.fill()
  }
  for(let i=0;i<60;i++){
   let x=r()*512,y=r()*256
   c.strokeStyle=i%3?'#44372b66':'#fffaefce';c.lineWidth=.5+r()*2
   c.beginPath();c.moveTo(x,y)
   const u=r()-.5,v=r()-.5
   for(let j=0;j<5;j++)c.lineTo(x+=42*(u+r()-.5),y+=35*(v+r()-.5))
   c.stroke()
  }
  for(let i=0;i<5600;i++){
   c.fillStyle=i%3?'#413f3931':'#ffffffac'
   c.fillRect(512*r(),256*r(),.5+3*r(),.5+2*r())
  }
  for(let i=0;i<42;i++){
   const y=244*r(),rise=r()*50-25
   c.beginPath()
   for(let x=0;x<=520;x+=8)c.lineTo(x,y+rise*x/512+4*sin(x*.02+i)+2*r())
   c.strokeStyle=i%3?'#685b4f31':'#fff9e999';c.lineWidth=.5+2*r();c.stroke()
  }
  c.fillStyle='#eddabb';c.fillRect(0,256,512,256)
  for(let i=0;i<225;i++){
   const y=262+r()*250,t=y*.038
   c.strokeStyle=i%3?'#713b182f':'#fff5cd99';c.lineWidth=.38+1.35*r()
   c.beginPath()
   for(let x=0;x<=520;x+=8)c.lineTo(x,y+3.6*sin(x*.023+t)+1.2*sin(x*.041-t)+r())
   c.stroke()
  }
 }
 c.restore()
}

export function huichiInscription(c,night){
 c.fillStyle=night?'#15110f':'#bebeb6';c.fillRect(0,0,128,128)
 c.save();c.beginPath();c.rect(0,0,128,128);c.clip();c.scale(1,.35)
 // Carved scroll border above the three upright characters.
 for(const sign of sides){
  c.save();c.translate(64,30);c.scale(sign,1)
  for(let i=0;i<2;i++){
   c.strokeStyle=night?'#292010':i===0?'#dddcd0':'#7f8077'
   c.lineWidth=i===0?7:2
   c.beginPath();c.moveTo(0,9);c.bezierCurveTo(4,-35,24,-3,34,-8)
   c.bezierCurveTo(64,-35,65,29,29,17);c.bezierCurveTo(3,2,42,-9,38,6);c.stroke()
  }
  c.restore()
 }
 c.textAlign='center';c.textBaseline='middle';c.font='bold 84px "Kaiti SC",STKaiti,KaiTi,serif'
 for(let i=0;i<3;i++){
  c.fillStyle=night?'#16140d':'#f4eed7';c.fillText('灰池泉'[i],66,114+i*95)
  c.fillStyle=night?'#122924':'#147c72';c.fillText('灰池泉'[i],64,110+i*95)
 }
 c.restore()
}

// Broken limestone blocks with a darker splash line, shallow clefts,
// irregular edges and a flat, slightly tilted upper surface.
function rock(g,r,x,z,w,d,h,y=.05,tint){
 const base=r()*PI,skew=r()*.39-.195,c=tint||limestone[Math.floor(6*r())]
 const n=w>.81?8:6
 const slope=.06+.21*r()
 const ring=Array.from({length:n},(_,j)=>{
  const a=base+j*2*PI/n+.31*(r()-.5),dx=w*.5*sin(a),dz=d*.5*cos(a)
  const m=.84+.31*r()
  const rise=[0,.19+.21*r(),.63+.18*r(),.87+.18*r()+slope*cos(a)]
  return [.82+r()*.15,1.08+r()*.2,1.03+r()*.22,.65+r()*.43].map((k,i)=>[
   x+dx*k*m+w*skew*i*.27,
   y+h*rise[i],
   z+dz*k*m+d*.04*i])
 })
 for(let j=0;j<n;j++){
  const a=ring[j],b=ring[(j+1)%n]
  for(let i=0;i<3;i++)g.quad(a[i],b[i],b[i+1],a[i+1],i||y>.15?c:0x625d50,12,.04,.55,.51+r()*.41,.96)
 }
 for(let i=1;i<n-2;i+=2)g.quad(...[0,i,i+1,i+2].map(j=>ring[j][3]),c,12,.2,.57,.9,.94)
}
function pool(g,r,sign){
 // Just over 10 m² of open water. The larger pale blocks behind the stele
 // contrast with the low, partly submerged stones along the water.
 for(const [x,z,w,d,h,c] of [
  [-1.52,-1.55,1.76,1.28,.58],[-.56,-2.2,1.36,1.05,.41],[.43,-2.58,.94,.81,.52],
  [1.23,-2.21,.96,.93,.31],[1.89,-1.54,1.32,1.16,.46],[2.32,-.68,.76,.95,.34],
  [2.38,.09,.7,.85,.27],[2.16,.95,1.08,1.2,.39],[1.71,1.9,1.37,.86,.65,0xd3975f],
  [.93,2.45,1.05,1.05,.36],[.07,2.43,.99,.86,.335],[-.88,2.11,1.17,.97,.43],
  [-1.95,1.75,1.36,1.61,.68],[-2.33,.58,1.48,1.53,.69],[-2.52,-.66,1.95,1.4,.64],
  [-3.46,-2.67,2.35,2.2,1.58],[-3.3,-.91,1.91,2.51,1.17],[-3.1,1.3,1.91,2.33,1.42],
  [-2.87,2.93,2.2,1.75,1.02],[-1.55,3.33,1.53,1.47,.76],[-.32,3.61,1.44,1.19,.45]
 ])rock(g,r,x,z,w,d,h,.05,c)
 for(let i=0;i<46;i++){
  const a=i*2.4,u=2.26+.42*r()
  rock(g,r,u*sin(a),u*cos(a),.19+r()*.64,.24+r()*.53,.16+.26*r())
  if(i%2===0)rock(g,r,(u+.29)*sin(a),(u+.31)*cos(a),.21+.27*r(),.19+.31*r(),.18+.17*r())
 }
 for(const [x,z,y] of [[-2.7,-1,.85],[-2.9,2.07,1],[-1.5,3.35,.63],[-3.03,-2.58,1.38]]){
  for(let i=0;i<5;i++)foliage(g,x+.35*sin(i),y,z+.36*cos(i),.27+.42*r(),r)
 }
 g.local(-1.59,.02,1.61,()=>{
  g.box(0,.147,0,.96,.294,.61,0x696961)
  g.box(0,.342,0,.89,.098,.49,0x818079,0,.78,.428)
  g.box(0,.423,0,.76,.078,.407,0xa3a096)
  g.box(0,1.241,0,.669,1.56,.279,0xb0b1ab,0,.621,.269)
  sign(0,1.234,.11,.552,1.473)
 })
}

// Four thin faces per diagonal brace. The ends are let into the posts.
function crossRail(g,x,z,u,v,n){
 const length=hypot(x-u,z-v),span=length/n
 g.local((x+u)/2,(z+v)/2,atan2(z-v,u-x),()=>{
  for(const y of [deck+.115,deck+.895])g.box(0,y,0,length,.075,.1,wood)
  for(let i=0;i<n;i++){
   const a=i*span-length/2
   g.box(a,deck+.523,0,.123,1.046,.123,wood)
   g.box(a,deck+.046,0,.146,.09,.146,shadow)
   for(const s of sides){
    const p=(i,j,k)=>[a+i*span,deck+.502+(i-.5)*.79*s+j*.038,s*.024+k*.022]
    for(const f of sides){
     g.quad(p(0,f,1),p(1,f,1),p(1,f,-1),p(0,f,-1),wood)
     g.quad(p(0,-1,f),p(1,-1,f),p(1,1,f),p(0,1,f),wood)
    }
   }
  }
 })
}
function boards(g,r,x,z,u,v,width){
 const n=Math.round((v-z)/.143)
 const point=(s,t,y)=>[x+(u-x)*t+s*width/2,y,z+(v-z)*t]
 for(let i=0;i<n;i++){
  const p=i/n,q=(i+.95)/n,k=r()*.295
  g.quad(point(-1,q,deck),point(1,q,deck),point(1,p,deck),point(-1,p,deck),
   [0xeab07e,0xdaa16a,0xefbc8c,0xe8b380][i%4],12,0,.04+k,1,.105+k)
 }
 for(const s of sides)g.quad(point(s,0,deck-.12),point(s,1,deck-.12),point(s,1,deck),point(s,0,deck),0xda9663)
 for(const t of [0,1])g.quad(point(-1,t,deck-.12),point(1,t,deck-.12),point(1,t,deck),point(-1,t,deck),0xd09460)
 g.quad(point(-1,0,deck-.045),point(1,0,deck-.045),point(1,1,deck-.045),point(-1,1,deck-.045),shadow)
 for(const t of [.16,.84]){
  const [a,y,b]=point(0,t,deck-.159)
  g.box(a,y,b,width-.21,.135,.18,shadow)
  for(const s of sides)g.box(a+s*(width*.5-.23),.28,b,.153,.56,.153,0x3c3832)
 }
}

function roof(g){
 // Four curved slopes and plain upturned ridges, without the roof figures
 // or painted brackets used on larger historic buildings.
 const n=16,rows=6
 g.around(4,()=>{
  const p=(i,j,h=0)=>{
   const u=2*i/n-1,t=j/rows,r=2.39-2.27*t
   return [r*u,3.58+1.29*(.3*t+.7*t*t)+.396*u**6*(1-t)**2+h,r]
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<rows;j++)g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),0x747983,1,i/n,j/rows,(i+1)/n,(j+1)/rows)
   g.quad(p(i,0,-.106),p(i+1,0,-.106),p(i+1,0),p(i,0),slate)
   g.quad(p(i,0,-.177),p(i+1,0,-.177),p(i+1,0,-.106),p(i,0,-.106),wood)
   for(const t of [.16,.66]){
    const [x,y,z]=p(i+t,0),rad=.059
    for(let j=0;j<6;j++){
     const point=k=>[x+rad*sin(k*PI/3),y-.027+rad*cos(k*PI/3),z]
     g.triangle([x,y-.027,z+.041],point(j),point(j+1),0x6c7071)
    }
   }
   const back=i=>[(2*i/n-1)*1.4,3.386,1.4]
   g.quad(p(i,0,-.177),back(i),back(i+1),p(i+1,0,-.177),shadow)
  }
  const corner=(j,s,h)=>{
   const [x,y,z]=p(0,j,h)
   return [x+.061*s,y,z+.061*s]
  }
  for(let j=0;j<rows;j++){
   for(const s of sides)g.quad(corner(j,s,-.076),corner(j,s,.119),corner(j+1,s,.119),corner(j+1,s,-.076),slate)
   g.quad(corner(j,-1,.119),corner(j,1,.119),corner(j+1,1,.119),corner(j+1,-1,.119),0x565861)
  }
  g.box(-2.389,4.058,2.389,.134,.293,.134,slate,0,.091,.091)
 })
 g.box(0,4.959,0,.399,.182,.399,slate,0,.27,.27)
 g.box(0,5.074,0,.218,.152,.218,0x303236,0,.185,.185)
 g.box(0,3.451,0,2.824,.17,2.824,shadow)
}
function pavilion(g,r){
 g.local(-.74,7.07,0,()=>{
  boards(g,r,0,-1.82,0,1.82,3.64)
  g.around(4,i=>{
   const w=1.47
   g.pillar(w,w,deck,2.713,.093,wood,.086,10)
   g.box(w,deck+.063,w,.224,.126,.224,shadow)
   g.box(0,3.29,w,3.72,.209,.157,wood)
   g.box(0,3.428,w,3.88,.103,.273,shadow)
   if(i!==1&&i!==2)return
   for(let j=-4;j<=4;j++)g.box(j*.295,2.334,w,.042,1.72,.058,wood)
   g.box(0,1.507,w,2.86,.087,.078,wood)
   const d=i===1?0:-.216
   for(let j=0;j<3;j++)g.box(d,1.142,w-.104-j*.132,2.81-2*Math.abs(d),.067,.126,wood)
   for(let j=-1;j<=1;j++)g.box(d+j*.955,deck+.192,w-.217,.095,.39,.319,shadow)
   for(let j=-5;j<=5;j++)g.box(d+j*.202,1.332,w-.044,.046,.33,.054,shadow)
  })
  roof(g)
 })
}

function waterfront(g,r){
 // Timber deck bends round the stone outcrops. The two ends connect to
 // the shore by shallow steps; there is no inland fence on the boardwalk.
 const run=[[-.74,8.89],[-1.67,12.91],[-1.67,16.83],[-1.13,18.13],[-1.13,21.97],[-1.63,23.03],[-2.96,24.36],[-2.96,26]]
 for(let i=1;i<run.length;i++){
  const [x,z]=run[i-1],[u,v]=run[i]
  boards(g,r,x,z,u,v,2.08)
  crossRail(g,x+.943,z,u+.943,v,Math.round(hypot(z-v,x-u)/1.3))
 }
 crossRail(g,-2.017,26,-3.25,26,1)
 g.box(-3.25,deck+.523,26,.123,1.046,.123,wood)
 for(const [x,z] of [[-2.56,7.07],[-4,25.18]]){
  if(z<10)g.box(x-2.47,.046,z,1.52,.092,1.56,0xbab6a5,7)
  for(let i=0;i<5;i++){
   const h=deck-.135*i
   g.box(x-.174-i*.348,h/2,z,.348,h,1.56,0xb5ab99,7)
  }
 }
 for(let j=-4;j<=21;j++){
  const z=j*1.45
  if(Math.abs(z-7.07)<1.95||Math.abs(z-25.18)<2.2||Math.abs(z)<2.86)continue
  const h=.92+r()*.98
  rock(g,r,-3.63,z,1.83,2.13,h)
  if(j%3!==0)rock(g,r,-4.35,z+.31,1.57,1.85,.67+r()*.68,.44)
  for(let i=0;i<3;i++)foliage(g,-3.26,h*.79,z+.28*i,.38+r()*.47,r,10)
 }
 // Upper path, grassy joints and square low lights on both sides.
 g.box(-5.97,.016,11.5,4.32,.032,37,0x739151)
 for(let j=0;j<75;j++){
  const z=-6.4+j*.485,x=-6.39+.487*sin(z*.34)
  g.box(x,.038,z,1.46,.055,.43,j%2?0xb0ac9f:0xbebbad)
  // The centre pair is offset two slabs to clear a willow.
  if((j===42||j%8===0&&j!==40)&&Math.abs(z-7)>1.4&&Math.abs(z-25.18)>1.4)for(const s of sides){
   const u=x+s*1.09
   g.box(u,.244,z,.165,.488,.165,0x302f2b)
   g.box(u,.544,z,.156,.15,.156,0xfff4db,13)
   g.box(u,.636,z,.172,.045,.172,0x282726)
  }
 }
}
export function huichi(g,r,sign){
 pool(g,r,sign)
 waterfront(g,r)
 pavilion(g,r)
}
