// Timber, stone and shop fixtures visible from the two bank walks. Local
// dimensions are photo estimates. +z looks out of a doorway.
import {bank} from './canal.js'
const {cos,sin,PI,hypot,ceil}=Math
const pair=[-1,1],oak=0x553523,brass=0xb98d52,iron=0x423b34,black=0x261e19
const slate=[0x817f7a,0x848487,0x797b7b,0x8a8883,0x817f7c,0x797675]
const limestone=[0xbdb5a5,0xb9ad9d,0xaba299,0xafa697,0xc5baac,0xc6b7a8]
const pick=(arr,x)=>arr[Math.floor((.5+.4999*sin(19271.41*cos(x*51.79)))*arr.length)]

// Slim tubes support inclined roofs, wire hoops and climbing vines.
function rod(g,a,b,r,c,n=5){
 const [dx,dy,dz]=b.map((v,i)=>v-a[i]),len=hypot(dx,dy,dz)
 const m=hypot(dx,dz)
 const [u,v]=m?[dz/m,-dx/m]:[1,0]
 const point=(p,j)=>{
  const t=2*PI*j/n,h=r*cos(t),s=r*sin(t)/len
  return [p[0]+u*h+dy*v*s,p[1]+(dz*u-dx*v)*s,p[2]+v*h-dy*u*s]
 }
 for(let j=0;j<n;j++)g.quad(point(a,j),point(b,j),point(b,j+1),point(a,j+1),c)
}

export function stonework(g,x,y,z,w,h,rows,brick=false){
 const count=ceil(w/(brick?.282:.59)),palette=brick?slate:limestone
 g.surface(brick?'brick':'stone',()=>{
  for(let j=0;j<rows;j++)for(let i=0;i<count+(j%2);i++){
   const l=x-w/2+w*Math.max(0,i-j%2*.5)/count
   const r=x-w/2+w*Math.min(count,i+1-j%2*.5)/count
   const d=z+.004*sin(71*i+61*j)
   const b=y+h*j/rows+.003,t=b+h/rows-.006
   const color=pick(palette,i+17*j+7*x)
   g.quad([l+.003,b,d],[r-.003,b,d],[r-.003,t,d],[l+.003,t,d],color)
   if(!brick)g.quad([l+.003,t,d],[r-.003,t,d],[r-.003,t+.004,d-.012],[l+.003,t+.004,d-.012],0xbcb4aa)
  }
 })
}

// Thin real rails cast shadows across the painted fretwork and glass.
// Separate the upper and lower panels with a deep sill and a drip edge.
export function fretwork(g,x,y,z,w,h,c=0x382822){
 g.surface('wood',()=>{
  for(const s of pair){
   g.box(x+s*(w*.5-.035),y,z,.066,h,.097,c)
   g.box(x+s*(w*.5-.086),y,z+.023,.023,h,.079,0x78523e)
   g.box(x,y+s*(h*.5-.024),z,w,.05,.084,c)
  }
  g.box(x,y+.256*h,z+.018,w,.068,.076,c)
  g.box(x,y-.325*h,z+.018,w,.049,.076,c)
  for(let j=-1;j<=1;j++)g.box(x+j*w*.244,y,z+.026,j?.032:.059,h,.075,c)
  g.box(x,y+h*.5+.094,z+.035,w+.302,.115,.206,c)
  g.box(x,y+h*.5+.143,z+.117,w+.346,.043,.105,0x69523e)
 })
 g.surface('stone',()=>g.box(x,y-h*.5-.159,z+.067,w+.243,.029,.186,0x978770))
}
export function pulls(g,x,y,z){
 g.surface('metal',()=>{
  for(const s of pair){
   const u=x+.086*s
   g.box(u,y,z,.066,.221,.031,0x784e28)
   g.box(u,y,z+.047,.022,.14,.026,brass)
   for(const k of pair)g.box(u,y+k*.071,z+.023,.027,.021,.047,brass)
  }
 })
}
export function trellis(g,x,y,z,w,h,t){
 // Woody stems, forked shoots and overlapping pointed leaves.
 const pos=u=>[x+w*u+.049*sin(u*14+t),y+h*u+.058*cos(12*u+t),z+.046*cos(16*u+t)]
 for(let i=0;i<14;i++){
  const a=pos(i/14),b=pos((i+1)/14)
  rod(g,a,b,.016-.00072*i,0x56432b,4)
  for(const sign of pair){
   const d=sign*(.067+.119*(.5+.5*cos(i*6.81+t)))
   const q=[b[0]+d,b[1]-.11+.143*sin(i+t),b[2]+.057]
   rod(g,b,q,.005,0x6e6838,3)
   for(let j=0;j<4;j++){
    const k=i*4.53+j*1.68+t
    const point=(r,p)=>[q[0]+.158*r*cos(k)+p*.052*sin(k),q[1]-.079*r+.108*r*sin(k)-p*.052*cos(k),q[2]+.064*r+.024*Math.abs(p)]
    const tint=pick([0x446736,0x6c8d3c,0x697535,0x879735,0x537d46],k)
    for(const side of pair)g.quad(q,point(.32,side),point(.75,.81*side),point(1.22,0),tint)
   }
  }
 }
}

export function gateway(g,w,h,Y){
 const b=Y+.284
 g.surface('brick',()=>{
  g.box(0,h-.247,.146,2.383,.48,.397,0x7a7168)
  g.box(0,h-.079,.265,2.521,.098,.522,0x5a544d)
  g.box(0,h-.146,.443,2.411,.066,.146,0x998d7a)
 })
 stonework(g,0,h-.466,.354,2.372,.318,4,true)
 for(const s of pair){
  const x=s*(w/4+.387)
  stonework(g,x,Y,.088,w/2-.799,1.018,5)
  stonework(g,s*.91,Y,.154,.318,.917,4)
  g.surface('wood',()=>{
   g.box(s*.707,b+1.068,.092,.083,2.14,.209,black)
   g.box(s*.883,b+2.433,.235,.085,.17,.444,0x3c2c27)
  })
  g.surface('stone',()=>g.box(s*.864,b+.116,.121,.253,.238,.38,0x9b9080))
  g.surface('metal',()=>g.pillar(s*.883,.335,b+2.333,.142,.034,brass))
 }
 // The 2018 survey photo shows foliage running from the left wall across
 // the entry and a small tiled cap. Keep the line of sight through the gate.
 trellis(g,-w/2+.067,h+.036,.247,w*.448,.117,1.73)
 trellis(g,-1.536,h+.16,.265,.18,-.92,2.28)
 trellis(g,1.975,h+.03,.165,1.037,-.372,4.38)
 g.box(-2.176,Y+1.92,.094,.163,.337,.094,0x7d837d)
 g.box(-2.176,Y+1.942,.152,.118,.127,.018,0xc1bfb4)
 rod(g,[-2.176,Y+2.064,.08],[-2.176,h-.063,.08],.012,0x635d51)
 g.box(0,b+2.084,-.134,1.49,.092,.613,black)
 g.box(0,b+.018,.116,1.48,.042,.238,0x625450)
 for(let i=0;i<10;i++){
  const u=i*.141-.635
  g.box(u,b+2.396,-.324,.095,.089,1.016,oak)
 }
 for(let i=0;i<9;i++){
  const z=-.362-i*.642
  g.surface('paving',()=>g.box(0,b+.019,z,1.403,.026,.633,pick(limestone,i)))
 }
}

export function timberGate(g,halfWidth,h){
 // The projecting gable and paired lanterns are visible above the alley.
 const z=.69
 g.surface('wood',()=>{
  for(const s of pair){
   const x=halfWidth*s
   g.box(x,1.585,.42,.163,2.729,.508,oak)
   g.box(x-s*.085,1.476,z,.057,2.511,.064,0x82523b)
   g.box(x,2.966,.545,.214,.183,.63,0x271d17)
   g.box(x-s*.058,3.382,.528,.306,.127,.991,0x452c1c)
   g.box(x,3.486,.671,.471,.081,.774,0x38241b)
   rod(g,[x,2.913,.647],[x,3.41,.995],.054,oak,6)
   for(let j=0;j<4;j++)g.box(x-s*(.035+j*.064),2.578-j*.051,.563,.087,.056,.184,0x6b4734)
  }
  g.box(0,2.482,.501,2.302,.118,.269,0x401f15)
  g.box(0,3.42,.45,3.253,.101,.915,0x513626)
  g.box(0,3.59,.63,3.209,.137,.916,0x38231c)
 })
 for(let i=-8;i<=8;i++){
  const x=i*.202
  rod(g,[x,h+.282,.112],[x,h-.009,1.148],.086,0x676562,7)
  g.box(x,h-.094,.82,.089,.105,.595,0x684132)
 }
 for(const s of pair){
  g.box(1.701*s,1.844,.289,.201,3.239,.42,0x8e8576,2)
  g.box(1.694*s,3.223,.375,.327,.137,.552,0xaca599)
  g.box(1.697*s,3.363,.352,.366,.149,.635,0xa59a89)
  g.box(1.701*s,.469,.448,.311,.507,.532,0xa69c8f,7)
 }
}

export function dyeDoor(g,x){
 for(const s of pair){
  stonework(g,x+s*.865,.336,.501,.271,2.714,28,true)
  g.box(x+s*.864,1.613,.509,.068,2.547,.073,0x48443d)
  g.box(x+s*.901,.358,.451,.332,.343,.402,0x928576)
  g.box(x+s*.922,2.93,.48,.367,.104,.337,0x8a8582)
  g.local(x+s*.681,.468,-s*.99,()=>{
   g.surface('paint',()=>{
    g.box(s*.332,1.367,0,.72,2.238,.064,0x408c98)
    for(const j of pair)g.box(s*.332+j*.311,1.367,.052,.052,2.144,.052,0x327988)
   })
   g.surface('glass',()=>g.panel(s*.332,1.582,.037,.578,1.348,0x2e4950))
   g.box(s*.332,.567,.036,.519,.433,.023,0x294149)
   g.box(s*.332,.567,.056,.465,.381,.029,0x467278)
   g.box(s*.483,1.313,.099,.026,.326,.039,brass)
  })
 }
 // Lit lengths of fabric hang under the dark lintel.
 for(let i=-5;i<=5;i++){
  const top=1.971,bottom=.63+.155*cos(i*7),u=i*.112
  const c=[0x8ca4bc,0x6687aa,0x436aa9,0x8295b8][(i+5)%4]
  const p=(t,y)=>[x+u+t*.133,y,.501+.034*cos(i+t*6-.24*y)]
  for(let j=0;j<4;j++)g.quad(p(j/4-.5,bottom),p(j/4-.25,bottom),p(j/4-.25,top),p(j/4-.5,top),c,14,.689+j*.06,0,.749+j*.06,.93)
 }
}

// A shaded recess with a few shelves behind the door leaves. This does not
// extend the navigable area into the original map polygon.
export function bookstall(g){
 g.box(0,1.368,.356,2.362,2.39,.053,0x281d16)
 g.surface('wood',()=>{
  for(const s of pair){
   g.box(.518*s,1.41,.412,.045,2.114,.219,oak)
   g.box(s*.736,.301,.415,.463,.122,.196,0x4f3224)
   g.box(.95*s,1.442,.412,.033,2.084,.204,0x5f4632)
  }
  for(const y of [.36,.718,1.06,1.424,1.798,2.175])for(const s of pair)g.box(.736*s,y,.467,.449,.041,.18,0x855635)
 })
 // A clear central doorway framed by the bookcases and an amber pendant.
 g.box(0,1.353,.385,.994,2.209,.024,0x171413)
 g.box(0,.879,.401,.891,.635,.016,0x3a261e)
 g.box(0,1.202,.414,.932,.032,.028,0x90623c)
 for(const s of pair)g.box(s*.374,.91,.412,.022,.524,.012,0x775036)
 for(let k=0;k<6;k++)g.box(-.248+.04*k,1.294,.417,.032,.152+.057*cos(k),.026,[0x886547,0x564d3b,0x927256][k%3])
 g.pillar(.147,.454,1.962,.494,.008,brass)
 g.pillar(.147,.454,1.844,.143,.104,0xffdda2,.058,10,13)
 g.pillar(.147,.454,1.837,.014,.108,brass,.108,10)
 const colors=[0x982e22,0xe7d9b5,0xad7435,0x51726f,0xe8d7c7,0xdcd0a8,0x957353,0x71514b,0x404a60]
 for(let j=0;j<5;j++)for(let k=0;k<26;k++){
  const id=k+53*j,x=(k-12.5)*.071,y=[.38,.738,1.08,1.444,1.818][j]
  if(Math.abs(x)<.565||k%9===j*4)continue
  const height=.215+.071*cos(id*42.57),z=.507+.018*sin(k*48.2)
  g.box(x,y+height/2,z,.064,height,.098,pick(colors,id))
  g.panel(x,y+height*.673,z+.05,.043,.063,0xe8ce97)
 }
 for(const s of pair)g.local(s*1.06,.618,-s*1.148,()=>{
  g.box(.394*s,1.353,0,.797,2.291,.053,oak)
  g.surface('wood',()=>g.quad([s*.394-.362,.23,.03],[s*.394+.362,.23,.03],[s*.394+.362,1.075,.03],[s*.394-.362,1.075,.03],0xe3ceaa,3,0,0,1,.38))
  g.surface('glass',()=>g.quad([s*.394-.362,1.075,.03],[s*.394+.362,1.075,.03],[s*.394+.362,2.454,.03],[s*.394-.362,2.454,.03],0xe3ceaa,3,0,.38,1,1))
  g.box(s*.691,1.177,.111,.041,.361,.047,brass)
  for(const j of pair)g.box(s*.691,1.177+j*.173,.066,.051,.04,.097,brass)
 })
}

export function scallops(g,x,y,w,ext,c){
 const n=ceil(w/.195)
 for(let j=0;j<n;j++){
  const k=x-w/2+j*w/n
  const cloth=(t,f)=>[k+t*w/n,y+f*.24-.026*sin(PI*f)-.007*cos(PI*2*t),ext-(ext-.082)*f]
  for(let m=0;m<3;m++)g.quad(cloth(.008,m/3),cloth(.992,m/3),cloth(.992,(m+1)/3),cloth(.008,(m+1)/3),c)
  const hem=(t,h)=>[k+t*w/n,y-.129-.039*sin(t*PI)+h,ext+.006]
  for(let i=0;i<4;i++){
   const l=i/4,r=(i+1)/4
   g.quad(hem(l,0),hem(r,0),[hem(r,0)[0],y+.013,ext],[hem(l,0)[0],y+.013,ext],c)
   g.quad(hem(l,.01),hem(r,.01),hem(r,.017),hem(l,.017),0xe6c7a2)
  }
 }
 g.surface('metal',()=>{
  for(const s of pair){
   const u=x+s*(w/2-.081)
   rod(g,[u,y-.271,.112],[u,y-.027,ext-.031],.026,iron,5)
   rod(g,[u,y+.168,.053],[u,y-.027,ext-.031],.029,iron,5)
   g.box(u,y-.019,.134,.082,.632,.086,iron)
  }
  g.box(x,y-.039,ext-.045,w,.046,.058,0xb5a88f)
 })
}
export function signboard(g,x,y,z,w,h,c=0xb74934,word=0){
 // Small painted panels on and beside the kiosks.
 g.box(x,y,z,w+.071,h+.066,.043,c)
 g.panel(x,y,z+.023,w,h,0xfff3de)
 g.panel(x,y,z+.028,w*.895,h*.922,c)
 const a=x-w*.409,b=x+w*.409,u=y+h*.44,d=y-h*.44
 g.quad([a,d,z+.03],[b,d,z+.03],[b,u,z+.03],[a,u,z+.03],0xfff5ed,6,word*.198+.008,.815,word*.198+.185,.976)
}

// Folding tea tables, woven trays, tiny white ceramic bowls and cushions.
// Alternate server positions to avoid giving every table the same profile.
export function teaService(g,y,j){
 for(const s of pair){
  const x=s*.781
  const seat=[0x92714f,0x565d61,0xa36d42,0xb39875,0x705250][(j+5+s)%5]
  for(const side of pair){
   rod(g,[x-.216,y+.032,side*.223],[x+.209,y+.446,side*.223],.014,0x4b453f)
   rod(g,[x+.209,y+.032,side*.223],[x-.216,y+.446,side*.223],.014,0x4b453f)
   rod(g,[s*.969,y+.368,side*.214],[s*1.049,y+.811,side*.214],.017,oak)
  }
  g.box(s*.969,y+.681,.004,.086,.161,.39,seat,0,.094,.334)
  g.box(s*.918,y+.682,.004,.015,.022,.389,0xe4d7ba)
  const a=s*.256,z=-.113
  if(s<0)continue
  g.pillar(a,z,y+.546,.024,.048,0x80512d,.077,9)
  g.pillar(a,z,y+.57,.046,.067,0xddd1bb,.073,11)
  for(let i=0;i<6;i++)g.pillar(a+.032*cos(i*2.45),z+.035*sin(i*2.45),y+.598,.037,.022,i%2?0xce5e29:0xdb9341,.016,5)
 }
 if(j%3===0){
  const x=-.193,z=.172
  g.pillar(x,z,y+.55,.151,.053,0x387f61,.049,9)
  g.pillar(x,z,y+.7,.054,.049,0x54876e,.024,9)
  g.pillar(x,z,y+.753,.04,.024,0x5c9278,.02,7)
  g.pillar(x,z,y+.793,.023,.023,0xcfa363,.024,7)
  g.pillar(x,z,y+.585,.06,.054,0xd1b976,.053,9)
 }
 const mat=[0x877554,0xa6653f,0x78855e,0x576753,0x454450][j]
 g.quad([-.133,y+.549,-.315],[.134,y+.549,-.315],[.134,y+.549,.315],[-.133,y+.549,.315],mat,15)
 g.panel(0,y+.49,.315,.27,.119,mat,15)
 for(let i=0;i<8;i++)g.panel(-.122+.034*i,y+.422,.317,.013,.031,0xdbca9d)
}

export function wharfRails(g,i){
 for(const s of pair){
  g.box(1.247*s,.498,0,.116,.164,8.646,0x3b2820)
  for(let k=0;k<10;k++){
   g.box(1.081*s,.705+k*.069,0,.046,.063,5.847,k%3?0x6b4736:0x734936)
  }
  for(let j=-6;j<=6;j++){
   const z=.476*j
   g.box(1.172*s,2.938,z,.379,.071,.10,oak)
   g.box(1.322*s,2.852,z,.109,.118,.161,0x62422d)
  }
  g.box(1.344*s,2.929,0,.063,.076,6.533,0x50301e)
  for(let j=0;j<3;j++){
   const x=s*(.103+.425*j),h=3.26-.243*Math.abs(x)
   rod(g,[x,h+.035,-3.231],[x,h+.035,3.231],.042,0x8b653d,7)
  }
  for(const t of pair){
   for(let j=0;j<8;j++){
    const z=(3.053+j*.161)*t
    g.box(1.144*s,1.081,z,.036,.81,.033,j%3?0x6e4d30:oak)
   }
   g.box(1.156*s,.84,3.613*t,.073,.079,1.328,0x714a31)
   const center=1.202*s,edge=4.082*t
   g.pillar(center,edge,.646,.911,.059,0x382a25,.058)
   g.pillar(center,edge,1.549,.033,.069,brass,.056)
   for(let j=0;j<4;j++)g.pillar(center,edge,.857+.031*j,.016,.076,0xd6b77e,.076)
  }
  for(let j=0;j<4;j++){
   const q=s*(.278+j*.313)
   rod(g,[q,3.282-.264*Math.abs(q),-3.213],[q,3.282-.264*Math.abs(q),3.213],.02,0x564431,6)
  }
 }
 // Pear-shaped stern wreath. Use short stems, not a floating necklace.
 for(let k=0;k<55;k++){
  const a=(k*.618034%1)*2*PI
  const x=(k%2?1:-1)*(.414+.459*sin(a)**2)
  const y=1.038+.436*(k/55)+.216*cos(k*47.42)
  const z=4.333+.133*sin(k*71)
  const r=.044+.043*sin(k*34)**2
  const color=pick([0xffd4b5,0xffded1,0xf6edce,0xecafa9,0xcca1c7,0xe8b965],k+i)
  const p=t=>[x+r*cos(t),y+r*sin(t),z+.028*cos(t*6)]
  rod(g,[x*.81,.703,4.198],[x,y,z],.009,0x607340,3)
  for(let j=0;j<6;j++)g.triangle([x,y,z],p(j*PI/3),p((j+1)*PI/3),color)
 }
}

// Along the two banks, dress the stone course only; the original quay
// geometry and walking surfaces continue to determine the water outline.
export function canalFoot(g,Y){
 for(const s of pair){
  const at=(z,r,h)=>[bank(s,z)+s*r,h,z]
  for(const [lo,hi] of [[10.53,21.15],[21.15,22.9],[22.9,32.02],[32.02,42.9],[42.9,49.05],[49.05,65.25],[67.44,68.97],[68.97,89.92],[89.92,108.87]]){
   const dist=hi-lo,n=ceil(dist/.943)
   for(let i=0;i<n;i++){
    const a=lo+i*dist/n+.007,b=lo+(i+1)*dist/n-.007
    const c=pick(slate,a)
    g.surface('stone',()=>{
     g.quad(at(a,.431,Y+.041),at(b,.431,Y+.041),at(b,.433,Y-.011),at(a,.433,Y-.011),0x8b847e)
     g.surface('paving',()=>g.quad(at(a,-.116,Y+.041),at(b,-.116,Y+.041),at(b,.431,Y+.041),at(a,.431,Y+.041),c))
     g.quad(at(a,-.116,Y+.041),at(b,-.116,Y+.041),at(b,-.12,Y+.023),at(a,-.12,Y+.023),0xbab3a6)
     g.quad(at(a,-.12,Y+.023),at(b,-.12,Y+.023),at(b,-.12,Y-.127),at(a,-.12,Y-.127),c)
    })
    const depth=.229+.021*cos(i+lo)
    g.quad(at(a,-.087,.179),at(b,-.087,.179),at(b,-.087,depth),at(a,-.087,depth+.023*sin(i)),0x465238)
    if(i%3===0)g.surface('metal',()=>{
     const p=at((a+b)/2,-.139,Y-.116)
     g.box(p[0],p[1],p[2],.066,.122,.057,0x564e44)
     g.box(p[0],p[1],p[2],.084,.065,.055,0x674c32)
    })
   }
   const m=ceil(dist/2.2)
   for(let i=0;i<m;i++){
    const a=lo+i*dist/m,b=lo+(i+1)*dist/m
    g.surface('metal',()=>{
     rod(g,at(a,-.137,Y-.152),at(b,-.137,Y-.152),.017,0x403c32)
     rod(g,at(a,-.128,Y-.115),at(b,-.128,Y-.115),.021,0x675e50)
    })
   }
  }
  for(let i=0;i<8;i++){
   const z=15.45+i*12.677,x=bank(s,z)+s*(s===1?.89:1.66)
   g.local(x,z,s===1?-.047:-.083,()=>{
    g.box(0,Y+.008,0,.32,.014,.449,iron)
    for(let j=-4;j<=4;j++)g.box(0,Y+.017,.046*j,.263,.009,.019,0x151615)
    for(const t of pair)g.box(.079*t,Y+.021,0,.012,.009,.422,0x5d5e57)
   })
  }
 }
}

export function paving(g){
 g.surface('paving',()=>{
  // Keep a continuous paved path instead of bare ground between the huts
  // and the bookshop, with a shorter flagged passage to the dye shop.
  for(let i=0;i<38;i++){
   const z=-129.3+(i+.5)*1.94
   g.box(18.98,.012,z,4.38,.039,1.938,pick(limestone,i+61),7)
  }
  for(let i=0;i<16;i++)g.box(20.81+.961*i,.022,-99.93,.959,.032,3.461,0xada89d,7)
  for(let i=-4;i<12;i++)g.box(38.57+.821*i,.013,-143.139,.82,.03,4.653,0xbdb9a9,7)
 })
 for(let i=0;i<18;i++){
  const z=-123.164+i*3.75
  g.box(19.04,.058,z,.39,.037,.617,0x524f49)
  for(let j=-6;j<=6;j++){
   g.box(19.04,.078,z+.042*j,.292,.012,.022,0x23241d)
  }
  g.box(19.04,.084,z,.021,.012,.607,0x494b49)
 }
}

export function hutTrim(g,i){
 // Side shutters are seen from the lake; balance the kiosks with a timber
 // plinth and short projecting rafters on both slopes.
 for(const s of pair){
  for(const side of pair){
   rod(g,[.961*s,1.988,1.493*side],[1.19*s,2.416,1.697*side],.042,0x774329,6)
   rod(g,[.961*s,2.186,1.506*side],[.719*s,2.607,1.729*side],.032,0xaf5f2f,6)
   g.box(.941*s,2.366,1.682*side,.142,.121,.386,0x643721)
   g.box(.945*s,1.312,1.501*side,.115,2.14,.121,0x6b3b1c)
  }
  g.box(1.057*s,.333,0,.127,.122,3.375,0x552e19)
  g.box(1.065*s,1.076,0,.242,.102,3.363,0x734023)
  for(let k=0;k<11;k++){
   const z=-1.444+.288*k
   g.box(1.084*s,.704,z,.03,.719,.045,oak)
   g.box(1.108*s,2.424,z,.37,.085,.076,0x4d2a17)
  }
 }
 g.box(0,.364,-1.489,2.201,.169,.155,0x633618)
 g.box(0,1.036,-1.481,2.194,.102,.267,0x603115)
 g.box(0,2.337,-1.461,2.213,.161,.219,0x5c341a)
 for(let j=-4;j<=4;j++){
  g.box(j*.193,.719,-1.486,.037,.625,.092,0x693821)
  g.box(j*.193,1.661,-1.532,.033,1.226,.063,0x55321c)
 }
 g.surface('glass',()=>g.panel(0,1.663,-1.506,1.84,1.164,0x425048,5))
 for(let j=0;j<5;j++)g.box(0,1.182+j*.242,-1.566,1.841,.038,.04,oak)
 g.box(0,2.339,1.536,1.904,.095,.164,oak)
 // Distinct strings of wooden beads and fired-clay ornaments.
 for(let j=-2;j<=2;j++){
  const x=.273*j
  const n=2+((j+2+i)%3)
  g.pillar(x,1.564,1.712, .619,.006,0x241c11,.007,4)
  for(let k=0;k<n;k++){
   const c=pick([0xa81f15,0x366781,0x49a478,0xc89527,0xe26826,0x765444],i*21+j+k*53)
   g.pillar(x,1.564,1.723+k*.142,.049,.016,c,.053,6)
   g.pillar(x,1.564,1.772+k*.142,.048,.053,c,.016,6)
  }
 }
}
