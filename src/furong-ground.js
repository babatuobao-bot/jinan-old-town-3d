// Furong Street, south gate to Guandi Temple. Distances below are metres
// along way 40190304. Local x points east, -z toward the temple.
// The dated evidence for the paving and shop thresholds is in
// audit/furong-ground.md. Individual slabs and street furniture are estimates.
const {sin,cos,PI,sqrt,abs,floor,round,min,max}=Math
const angle=PI*2
function noise(i){
 const x=sin(i*72.761+81.179)*11163.31
 return x-floor(x)
}
function rng(i){
 return ()=>noise(++i)
}

// One limestone sample covers cell 7 in the existing material atlas. Each
// slab picks a different crop and direction. The night atlas is emissive.
export function stoneTexture(c,night){
 if(night){
  c.fillStyle='#070605'
  c.fillRect(0,0,512,512)
  return
 }
 const source=document.createElement('canvas')
 const n=source.width=source.height=512
 const ctx=source.getContext('2d')
 const image=ctx.createImageData(n,n),bytes=image.data,random=rng(5018)
 const field=new Float32Array(n*n)
 // Turbid, mottled stone with strata on several scales.
 for(const pitch of [64,32,12,5,2]){
  const count=Math.ceil(n/pitch)+1
  const vertices=Float32Array.from({length:count*count},()=>random()-.5)
  const amp=10+sqrt(pitch)*1.6
  for(let j=0;j<n;j++){
   const y=floor(j/pitch),v=j/pitch-y
   for(let i=0;i<n;i++){
    const x=floor(i/pitch),u=i/pitch-x,a=x+y*count
    field[i+j*n]+=amp*((1-v)*((1-u)*vertices[a]+u*vertices[a+1])+v*((1-u)*vertices[a+count]+u*vertices[a+count+1]))
   }
  }
 }
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  const t=j*n+i,k=t*4
  const fleck=random()
  const seam=sin(.027*i+.041*j+.02*field[t]+sin(.047*j)*.56+sin(.027*i)*.46)
  const l=219+field[t]+(random()-.5)*21+(fleck<.037?-48:fleck>.965?25:0)+max(0,.086-abs(seam))*206
  bytes[k]=l+2
  bytes[k+1]=l
  bytes[k+2]=l-3
  bytes[k+3]=255
 }
 ctx.putImageData(image,0,0)
 // Short, broken chisel marks, kept away from the structural joints.
 for(let i=0;i<2700;i++){
  const x=random()*n,y=random()*n,w=.43+random()*3.8
  ctx.fillStyle='rgba(54,49,43,.31)';ctx.fillRect(x,y,w,.95)
  ctx.fillStyle='rgba(255,255,248,.5)';ctx.fillRect(x,y+1.1,w,.89)
 }
 c.drawImage(source,0,0)
}

const central=[0xd6d4ca,0xc9c8c4,0xd0d0c9,0xc4c4bd,0xd5d0c7,0xccc7bc,0xbabbb8]
const margins=[0xb8b1a5,0xbdb7aa,0xaca8a3,0xb3ada4,0xb4b2ad,0xb7b2aa,0xc4bcae]
const curb=[0xc9c2b8,0xd0ccc1,0xada79f,0xb2a99d]
function top(g,x1,x2,z1,z2,y,color,tex=7){
 g.quad([x1,y,z2],[x2,y,z2],[x2,y,z1],[x1,y,z1],color,tex)
}
function slab(g,random,x1,x2,z1,z2,palette,y,raised=false){
 const c=palette[floor(random()*palette.length)]
 const left=random()*.003+.002,right=random()*.003+.002
 const t=.001+random()*.002,b=.001+random()*.002
 // Bevels span the very small changes in elevation and cap the sides of
 // the raised door-sill courses. The joints are continuous beneath them.
 const h=y+.002*(random()-.5),h0=raised?.13:y-.005
 const x=x1+left,u=x2-right,z=z1+t,v=z2-b
 const e=.0038+random()*.005
 const A=[x+e,h,v-e],B=[u-e,h,v-e],C=[u-e,h,z+e],D=[x+e,h,z+e]
 const k=min(.97,(u-x)*.73),l=min(.97,(v-z)*.73),a=random()*(1-k),f=random()*(1-l)
 if(random()<.5)g.quad(A,B,C,D,c,7,a,f,a+k,f+l)
 else g.quad(A,B,C,D,c,7,a+k,f+l,a,f)
 const a0=[x,h0,v],b0=[u,h0,v],c0=[u,h0,z],d0=[x,h0,z]
 g.quad(a0,b0,B,A,0x827b71,7)
 g.quad(b0,c0,C,B,0xb4aca0,7)
 g.quad(c0,d0,D,C,0xbab6ac,7)
 g.quad(d0,a0,A,D,0x928e86,7)
}
function rows(g,random,x1,x2,d0,d1,palette,y,step,raised){
 let p=d0
 while(p<d1){
  let q=p+step*(.62+.73*random())
  if(q>d1-.36*step)q=d1
  slab(g,random,x1,x2,-q,-p,palette,y,raised)
  p=q
 }
}
const crossLanes=[
 // distance along the street, bank, opening, length of approach, drift
 [75.11,1,4.2,14.8,-.0472],[138.79,1,1.9,15,.0164],
 [163.14,1,1.8,15,.0412],[234.91,1,1.85,13.86,.068],
 [345.1,-1,5.4,8.4,-.08]
]
const recesses=[
 [-1,74.4,87.5,5.05],[1,94.5,106.7,4.75],[-1,196.1,207.2,4.36],
 [1,258.6,270.8,4.38]
]
function paving(g){
 const random=rng(335)
 // Old flagstones flank three narrower, lengthwise files, clearly
 // visible in the view facing toward Quancheng Road.
 const start=.66,end=364.45
 // Short, staggered charcoal blocks replace the longitudinal stone strips
 // across the entrance apron immediately beside Quancheng Road.
 const edge=-5.48
 top(g,-2.456,2.456,-start,-edge,.127,0x605c54)
 for(let k=0;k<18;k++){
  const z=-start+k*(start-edge)/18
  const step=4.912/8
  let left=-2.456
  for(let j=0;j<8+(k%2);j++){
   const right=min(2.456,-2.456+step*(j+1-(k%2)/2))
   slab(g,random,left,right,z,z+(start-edge)/18,[0xa4a29b,0x9c9993,0xb1ada3,0x989891,0xada9a0],.135)
   left=right
  }
 }

 top(g,-3.57,3.57,-end,-start,.127,0x776f62)
 const split=[-.721,-.245,.242,.721]
 for(let j=0;j<3;j++)rows(g,random,split[j],split[j+1],start,end,central,.137,.86)
 for(const s of [-1,1]){
  const low=(x,u)=>s<0?-u:x,high=(x,u)=>s<0?-x:u
  let d=start
  while(d<end){
   let next=d+.36+.29*random()
   if(next>end-.245)next=end
   const joints=[.721,2.709]
   if(random()<.91)joints.splice(1,0,1.128+.975*random())
   for(let k=1;k<joints.length;k++){
    const x=joints[k-1],u=joints[k]
    slab(g,random,low(x,u),high(x,u),-next,-d,margins,.135)
   }
   d=next
  }
  rows(g,random,low(2.709,3.57),high(2.709,3.57),start,end,margins,.134,.57)
  // Step up into the shops only. Keep all alleys at pavement height.
  const clear=[[72,78],[135.7,141.2],[160.6,165.5],[231.6,237.8],[253,258.2],[329.7,354.1]]
  const cuts=s===1?clear:[[241.7,257.6],[339.4,351.1]]
  let from=12.2
  for(const [a,b] of [...cuts,[361.2,0]]){
   rows(g,random,low(2.709,3.15),high(2.709,3.15),from,a,curb,.207,1.32,true)
   from=b
  }
 }
 for(const [s,a,b,r] of recesses){
  const l=s<0?-r:3.57,h=s<0?-3.57:r
  top(g,l,h,-b,-a,.126,0x777165)
  rows(g,random,l,h,a,b,margins,.134,.6)
 }
 // Apron at the temple. The existing bottom step is 132.5 mm above
 // grade, so fit an uninterrupted, slightly higher nosing over it.
 g.local(.547,-344.762,.03557,()=>{
  g.box(0,.137,0,.877,.046,3.435,0xc4bfb4,7)
  top(g,-.436,-.374,-1.695,1.695,.163,0xa8a096,7)
 })
 for(const [d,s,w,end,slope] of crossLanes){
  // Travel along the side lane. Its open end and curb meet the existing
  // road surface, its near end is hidden under the main flagstone border.
  g.local(0,-d,s*(PI/2+Math.atan(slope)),()=>{
   const a=3.39
   top(g,-w/2,w/2,a,end,.119,0x756f62)
   const n=round(w/.414)
   for(let k=0;k<n;k++){
    const u=w*(k/n-.5)
    rows(g,random,u,u+w/n,-end,-a,central,.125,.72)
   }
  })
 }
}

const iron=0x514c45,black=0x2a2622
function circle(g,x,z,h,outer,inner,c,n=28){
 const point=(i,r)=>[x+cos(i*angle/n)*r,h,z+sin(i*angle/n)*r]
 for(let i=0;i<n;i++){
  if(inner)g.quad(point(i,outer),point(i,inner),point(i+1,inner),point(i+1,outer),c)
  else g.triangle(point(i,outer),[x,h,z],point(i+1,outer),c)
 }
}
// A few surviving cast-iron covers among the stone-infill access panels.
function cover(g,x,z){
 circle(g,x,z,.139,.378,0,black)
 circle(g,x,z,.141,.356,.336,0x918471)
 circle(g,x,z,.143,.322,.067,iron)
 circle(g,x,z,.145,.115,.105,0x847868)
 circle(g,x,z,.145,.29,.28,0x706758)
 circle(g,x,z,.145,.09,0,0x655949)
 for(let i=0;i<24;i++){
  const a=i*angle/24
  const f=(r,v)=>[x+cos(a)*r-sin(a)*v,.146,z+sin(a)*r+cos(a)*v]
  g.quad(f(.135,-.008),f(.138,.008),f(.27,.027),f(.27,.011),0x817767)
 }
 for(const s of [-1,1])circle(g,x+.198*s,z,.147,.022,0,black,8)
}
function drainage(g){
 const random=rng(44)
 for(const [x,d] of [[-1.5,8.1],[1.62,53.7],[-1.18,108.4],[1.447,171.8],[-1.69,237],[1.22,301.3]])cover(g,x,-d)
 for(const d of [19,45,67,102,134,152,205,222,268,283,328,353]){
  const x=(d%2?1:-1)*1.571
  top(g,x-.404,x+.404,-d-.404,-d+.404,.141,0x59554e)
  for(const s of [-1,1]){
   slab(g,random,x-.386,x+.386,-d+.187*s-.187,-d+.187*s+.187,margins,.151)
   for(const k of [-1,1])circle(g,x+.324*s,-d+.319*k,.154,.019,0,black,8)
  }
 }
 for(const s of [-1,1]){
  let d=6+random()*9
  while(d<360){
   const x=s*(2.17+.22*random()),z=-d
   top(g,x-.144,x+.144,z-.264,z+.264,.141,0x726c5f)
   top(g,x-.128,x+.128,z-.25,z+.25,.143,0x312f2d)
   for(let k=-5;k<=5;k++){
    const u=z+.046*k
    top(g,x-.132,x+.132,u-.009,u+.009,.147,0x867e72)
   }
   top(g,x-.012,x+.012,z-.25,z+.25,.149,0x82796f)
   d+=11+random()*8
  }
 }
}
// Pairs of portable extinguishers on the shop thresholds, as in the
// post-refit photograph. Never put a hydrant in the central right of way.
function extinguisher(g,x,z,y){
 const red=0xad1e17
 g.local(x,z,x<0?1.2:-1.133,()=>{
  g.pillar(0,0,y,.025,.078,black)
  g.pillar(0,0,y+.023,.332,.075,red,.073,10)
  g.pillar(0,0,y+.355,.056,.073,red,.026,10)
  g.pillar(0,0,y+.41,.05,.026,iron)
  g.box(.047,y+.441,0,.137,.014,.032,0x2e241f)
  g.box(.049,y+.464,.001,.145,.017,.023,red)
  g.panel(0,y+.239,.076,.072,.139,0xe1dab7)
  for(let j=0;j<5;j++)g.panel(0,y+.194+j*.021,.078,.06,j===4?.018:.004,j===4?red:0x684e41)
  // Rubber hose and brass ferrule.
  for(let i=0;i<8;i++){
   const pt=(n,u)=>[-.111*sin(n*.195)-.023+u,y+.429+.04*sin(n*.446)-n*n*.003,.023]
   g.quad(pt(i,-.009),pt(i+1,-.009),pt(i+1,.009),pt(i,.009),0x272323)
  }
  g.pillar(-.134,.023,y+.165,.069,.014,iron,.009,6)
 })
}
const greens=[0x324c26,0x495f30,0x688339,0x526c2c,0x648641,0x729334]
function leaf(g,pt,a,r,lift,c){
 const [x,y,z]=pt,dx=cos(a)*r,dz=sin(a)*r
 const p=(u,v)=>[x+dx*u-dz*v,y+lift*u+r*(.17*sin(u*PI)-abs(v)*.3),z+dz*u+dx*v]
 g.quad(pt,p(.52,.292),p(1,0),p(.55,-.31),c)
}
function branch(g,p,q,a,b,n=5){
 const point=(C,r,i)=>[C[0]+r*sin(i*angle/n),C[1],C[2]+r*cos(i*angle/n)]
 for(let k=0;k<n;k++)g.quad(point(p,a,k),point(p,a,k+1),point(q,b,k+1),point(q,b,k),k%2?0x604f37:0x564732)
}
// Small trees, sited in the setbacks rather than over the central aisle.
function pear(g,x,d,s,seed){
 const rand=rng(seed)
 g.local(x,-d,seed,()=>{
  for(const u of [-1,1]){
   g.box(.497*u,.196,0,.097,.146,1.087,0xa69b8a,7)
   g.box(0,.196,.497*u,.897,.146,.097,0xb8b0a4,7)
  }
  top(g,-.446,.446,-.446,.446,.181,0x514335,7)
  for(let i=0;i<97;i++)leaf(g,[rand()*.77-.38,.18,rand()*.77-.38],rand()*angle,.058+rand()*.067,.045+rand()*.11,greens[i%5])
  const fork=[.093*s,1.91*s,-.084*s]
  branch(g,[0,.178,0],fork,.135*s,.078*s,8)
  for(let j=0;j<11;j++){
   const a=2.39996*j,r=(.37+1.05*rand())*s
   const dx=r*cos(a),dz=r*sin(a)
   const elbow=[.41*dx,2.31*s+rand()*.49*s,.44*dz]
   const tip=[dx,(3.98+rand()*.45)*s-r*.57,dz]
   branch(g,fork,elbow,.053*s,.045*s)
   branch(g,elbow,tip,.042*s,.014*s)
   for(let i=0;i<12;i++){
    const theta=i*2.39996,m=rand()*.57*s
    const root=[dx+m*cos(theta),tip[1]+(.59*rand()-.09)*s,dz+m*sin(theta)]
    const shade=i%5
    for(let k=0;k<8;k++){
     leaf(g,root,k*2.39996+s,(.18+.16*rand())*s,(rand()-.47)*.344*s,greens[k===0?5:shade])
    }
   }
  }
 })
}
export function flowers(g,w,sill,offset,seed,droop){
 const random=rng(seed)
 const wood=0x573d2f
 g.box(0,sill,offset,w,.184,.244,wood,0,w+.09,.299)
 g.box(0,sill+.078,offset,w+.128,.041,.325,0x392f25)
 for(const s of [-1,1]){
  g.box(s*w*.347,sill-.11,offset*.536,.025,.038,offset+.06,iron)
  g.box(s*w*.347,sill-.057,offset+.152,.025,.144,.021,iron)
 }
 const n=round(w/.18)
 for(let j=0;j<n;j++){
  const x=w*((j+.5)/n-.5)
  const root=[x,sill+.096,offset]
  for(let i=0;i<12;i++)leaf(g,root,i*2.4+j,.107+random()*.134,random()*.21-.057,greens[i%6])
  if(droop&&j%2===1){
   const count=5+floor(random()*8)
   const p=i=>[x+.051*sin(.55*i+j),sill+.173-i*.061,offset+.26-.077*cos(i*.42)]
   for(let i=0;i<count;i++){
    const q=p(i)
    branch(g,p(i+1),q,.004,.004,3)
    leaf(g,q,i%2?.36:2.67,.074+random()*.05,-.055,greens[i%6])
   }
  }
  if(j%2!==0)continue
  const y=sill+.21+.075*random(),z=offset+.118
  g.pillar(x,z,sill+.079,y-sill-.08,.005,0x637337,.004,4)
  for(let i=0;i<9;i++){
   const q=(t,r)=>[x+r*sin(t*angle/9),y+r*cos(t*angle/9),z-r*.27]
   g.quad([x,y,z],q(i,.058),q(i+.5,.072),q(i+1,.057),seed%2?0xffbd37:0xe47c6e)
   g.triangle([x,y,z+.013],q(i,.019),q(i+1,.019),0x693c17)
  }
 }
}
function gable(g,u,d,s,kind,seed){
 // The visible side of a corner shop. Each wall is backed by the shop
 // volume. The low apron uses darker brick than the upper wall.
 g.local(u,-d+s*.011,s<0?PI:0,()=>{
  const pale=0xddd8ca,oak=0x593a28
  g.box(0,.483,.018,3.884,.704,.092,0x847b6d,2)
  g.box(0,.837,.069,3.898,.052,.119,0xa79c89,7)
  if(kind==='sash'){
   g.box(0,1.731,.103,3.77,1.672,.22,oak)
   for(let i=-2;i<=2;i++){
    const x=i*.738
    g.panel(x,1.88,.225,.651,1.155,0x3e3931)
    g.box(x,1.08,.225,.648,.282,.032,0x6a4932)
    for(let k=-2;k<=2;k++)g.box(x+k*.112,1.87,.24,.023,1.179,.037,0x855637)
    for(const h of [1.304,1.581,2.245])g.box(x,h,.249,.638,.025,.032,0x855637)
   }
   g.box(0,2.631,.064,3.93,.16,.68,0x6b4b35)
   g.box(0,2.73,.126,3.963,.124,.788,0x807d71,1)
   g.box(0,.917,.112,3.804,.089,.39,0x87583b)
  }else{
   g.panel(0,1.818,.058,3.836,1.886,pale,7)
   g.box(0,2.826,.149,3.944,.135,.53,0x686663,1)
   g.local(-.18,0,0,()=>flowers(g,1.91,1.103,.17,seed,true))
   for(const side of [-1,1]){
    const x=side*1.36
    g.box(x,1.951,.086,.504,.591,.11,oak)
    g.panel(x,1.951,.157,.429,.521,0xcfc5a9)
    for(let j=0;j<7;j++)g.panel(x,1.811+j*.042,.163,.248+noise(j)*.111,.012,0x80725e)
   }
  }
  // Wall-attached downpipe with a flared collar and two wall ties.
  const x=-1.797*s
  g.pillar(x,.315,.205,2.891,.056,0x796f63,.058,10)
  for(const h of [.37,1.21,2.456]){
   g.pillar(x,.315,h,.073,.069,iron,.069,10)
   g.box(x,h+.04,.148,.057,.029,.29,iron)
  }
 })
}
function alley(g){
 const opening=[
  [72,78,75.11,4.2],[136,141,138.79,1.9],
  [161,165,163.14,1.8],[232,237.5,234.91,1.85]
 ]
 for(const [j,[a,b,mid,w]] of opening.entries()){
  const side=j%2
  gable(g,5.26,a,-1,side?'sash':'garden',j+16)
  gable(g,5.27,b,1,side?'garden':'sash',j+25)
  for(const s of [-1,1]){
   const h=s<0?3.041:3.37
   // Low whitewashed walls and roof caps lead beyond the near gables.
   const d=mid+s*(w*.5+.44)
   const corner=s<0?a:b,gap=abs(corner-d)+.16
   g.box(7.095,h*.5,-(corner+d)/2,.244,h,gap,0xe5e0d3)
   g.box(7.001,.428,-(corner+d)/2,.156,.759,gap,0x847b6d,2)
   g.box(7.05,h,-(corner+d)/2,.457,.166,gap+.19,0x64625c,1)
   g.local(10.37,-d,s<0?PI:0,()=>{
    g.box(0,h*.5,0,6.75,h,.326,0xe5e0d3)
    g.box(0,.429,.164,6.723,.781,.151,0x847b6d,2)
    g.box(0,h,.054,6.89,.165,.643,0x64625c,1)
    g.box(0,h+.115,0,6.92,.154,.231,0x797772)
    if(s===1)g.local(1.68,.132,0,()=>flowers(g,1.342,1.128,.25,j+26,true))
    for(let k=0;k<3;k++){
     const u=-1.73+(s<0?2.02:0)+k*.177
     g.panel(u,1.88,.174,.148,.521,0x403d34)
     g.box(u,1.59,.231,.193,.07,.181,0x797065,7)
    }
   })
  }
  if(j===2||j===3){
   // A single sagging service cable above the narrow lane.
   for(let i=0;i<12;i++){
    const point=(k,dy)=>[6.749,3.233+dy+.42*(k/6-1)**2,-a-(b-a)*k/12]
    g.quad(point(i,0),point(i+1,0),point(i+1,.022),point(i,.022),black)
   }
  }
 }
}
function furnishings(g){
 // Broad thresholds at the two recessed brick buildings.
 for(const [x,a,b] of [[-4.591,75.1,86.71],[4.325,95.15,106.01],[-3.932,196.63,206.57]]){
  const rand=rng(round(a*10))
  rows(g,rand,x-.35,x+.35,a,b,curb,.224,1.1,true)
 }
 for(const [x,d] of [[-2.18,23.9],[2.22,43.12],[-2.267,68.03],[2.269,94.21],[2.242,119.75],[-2.266,134.86],
  [2.273,160.77],[2.31,181.24],[-2.22,215.1],[2.262,288.76],[-2.24,298.09]]){
  extinguisher(g,x,-d,.136)
  if(d>41&&d<195)extinguisher(g,x,-d-.191,.136)
 }
 pear(g,8.89,78.91,1.15,13)
 pear(g,8.7,161.13,1.16,7)
 pear(g,9.43,238.31,1.124,47)
 pear(g,-7.59,339.66,1.41,37)
 // Flower boxes visible below selected second-storey windows.
 for(const [s,d,k] of [[-1,18,1],[1,28.6,2],[-1,47.47,3],[1,125.3,4],[-1,190.86,2],[1,300.39,3]]){
  g.local(s*3.046,-d,-s*PI/2,()=>flowers(g,1.64,3.926,.495,k,true))
 }
}
// Foreground in the south-gate photograph by Vitsuha, see credits.json.
// A square cover with a flower in relief, plus a blue notice attached to
// a temporary rail. Leave the centre open for the pedestrian camera.
function forecourt(g){
 const nickel=0xb4b2a9
 const x=-.47,z=2.99
 top(g,x-.374,x+.374,z-.374,z+.374,.143,0x554e43)
 top(g,x-.356,x+.356,z-.356,z+.356,.145,0x776f60)
 circle(g,x,z,.147,.314,0,0x4f4c45)
 for(const r of [.093,.12,.294])circle(g,x,z,.151,r,r-.012,0x968d7a)
 for(let i=0;i<8;i++){
  const a=angle*i/8
  for(let j=0;j<10;j++){
   const pt=(k,u)=>{
    const m=angle*k/10,h=cos(m)*(.069+u)+.2,l=sin(m)*(.058+u)
    return [x+cos(a)*h-sin(a)*l,.152,z+sin(a)*h+cos(a)*l]
   }
   g.quad(pt(j,.007),pt(j,-.005),pt(j+1,-.005),pt(j+1,.007),0xa39985)
  }
 }
 for(const s of [-1,1]){
  for(const k of [-1,1]){
   const a=x+s*.31,b=z+k*.31
   g.local(a,b,-k*s*PI/4,()=>top(g,-.049,.049,-.013,.013,.154,black))
  }
 }
 circle(g,x,z,.151,.062,0,0x766e61)
 // End returns on the photographed queue barriers.
 for(const i of [-1,0,1]){
  const width=i?1.368:.983
  g.local(i?i*2.295:-1.321,i?1.089:1.452,i?PI/2:-.078,()=>{
   for(const k of [-1,1]){
    g.pillar(k*width*.5,0,.177,.897,.017,nickel)
    g.box(k*width*.5,.162,0,.065,.046,.426,0x7f7d74)
   }
   for(const y of [.272,1.068])g.box(0,y,0,width,.036,.036,nickel)
   for(let j=-3;j<=3;j++)g.pillar(j*width/8,0,.276,.806,.011,nickel,.011,6)
   if(i)return
   g.box(0,.643,.067,.542,.754,.036,0xe1ddd0)
   g.panel(0,.642,.092,.512,.724,0x135393)
   // Large heading only. The small-print terms vary over time.
   const glyphs=[
    [[0,1,2,2],[0,5,2,6],[0,11,2,8],[4,1,10,1,10,6,4,6,4,1],[4,3.5,10,3.5],[2,12,12,12],[3,12,3,8,11,8,11,12],[5.6,8,5.6,12],[8.4,8,8.4,12]],
    [[0,1,6,1],[3,0,3,2],[1,2,5,2],[0,6,1,4.5,1,3,5,3,5,4.5,1,4.5],[3,3,3,4.5],[6,3,7,2,7,1,10,1,10,2,11,2],[6,3.5,11,3.5,9.5,5,6,6],[7,4,9,5.5,12,6],[0,7,12,7],[3,7,4,8.5],[9,7,8,8.5],[0,8.5,12,8.5],[2.5,12,2.5,9.8,9.5,9.8,9.5,12,2.5,12],[2.5,10.9,9.5,10.9]],
    [[0,3,4,3],[2,0,2,12,1,12],[0,8,4,6],[5,1,11,1,11,5,5,5,5,1],[5,3,11,3],[4,7,12,7],[8,7,8,11],[8,9,11,9],[5,8,3.5,12],[5,9,7,11,12,12]],
    [[1.5,1.7,10,1.7],[0,5,12,5],[6,5,6,11.6,4,11.6],[3,7,0,10],[9,7,12,10]]
   ]
   for(const [j,lines] of glyphs.entries())for(const path of lines)for(let n=0;n<path.length-2;n+=2){
    const u=path[n],v=path[n+1],a=path[n+2],b=path[n+3],l=Math.hypot(a-u,b-v)
    const pt=(x,y,t)=>[(j-1.5)*.072+(x-6+(b-v)*t/l)*.004,.924-(y+(u-a)*t/l)*.004,.094]
    g.quad(pt(u,v,-.424),pt(a,b,-.424),pt(a,b,.424),pt(u,v,.424),0xfff8e3)
   }
   for(let j=0;j<8;j++)for(let k=0;k<13;k++){
    if(j===7&&k<8)continue
    g.panel((k-6)*.035,.787-j*.058,.095,.027,.021-.007*noise(k+j*13),0xc6dbe6)
   }
  })
 }
 // Tall litter receptacle behind the west arch post.
 g.local(-1.634,-1.563,.21,()=>{
  g.box(0,.55,0,.424,.828,.461,0x293b36,0,.483,.492)
  g.box(0,.978,0,.497,.042,.51,0x547e56)
  g.box(0,1.04,-.106,.451,.103,.262,0x253d38)
  g.panel(0,.844,.25,.288,.06,0x47654b)
  for(const s of [-1,1])g.box(s*.184,.188,.069,.081,.111,.159,black)
 })
}
// The passage at No. 69 stops short of the fountain. The small opening in
// the paving surrounds the existing new-furong mesh and its water surface.
function springLane(g){
 const rand=rng(834)
 const pavers=(x1,x2,a,b)=>{
  const n=round((x2-x1)/.55)
  top(g,x1,x2,-b,-a,.104,0x726b62)
  for(let j=0;j<n;j++){
   const u=x1+(x2-x1)*j/n
   rows(g,rand,u,u+(x2-x1)/n,a,b,margins,.114,.74)
  }
 }
 pavers(-12.62,-5.77,246.988,251.62)
 pavers(-5.77,-5.13,246.988,248.86)
 pavers(-5.77,-5.13,249.451,251.62)
 pavers(-5.13,-3.519,246.988,251.62)
 gable(g,-5.351,246.9,-1,'sash',4)
 gable(g,-5.351,251.68,1,'garden',2)
 // A vine over a shallow trellis echoes the old lane photograph.
 for(const d of [247.287,251.32]){
  for(const x of [-7.66,-9.412]){
   g.box(x,1.696,-d,.111,3.26,.117,0x574632)
   g.box(x,.284,-d,.277,.343,.277,0x978d79,7)
  }
  g.box(-8.537,3.345,-d,2.229,.129,.162,0x4b412c)
 }
 for(let i=0;i<9;i++)g.box(-7.531-i*.249,3.447,-249.301,.063,.096,4.494,0x715439)
 for(let j=0;j<270;j++){
  const p=[-7.525-rand()*2,3.491+rand()*.071,-247.14-rand()*4.293]
  for(let k=0;k<3;k++)leaf(g,p,rand()*angle,.11+rand()*.156,.06-rand()*.144,greens[(j+k)%6])
 }
 for(let j=0;j<14;j++){
  const d=247.17+rand()*4.21
  const n=round(4+rand()*7)
  const pt=i=>[-7.54+.15*sin(i*.431),3.527-i*.071,-d+.05*cos(i)]
  for(let i=0;i<n;i++){
   branch(g,pt(i+1),pt(i),.004,.004,3)
   leaf(g,pt(i),j+i*2.4,.106,-.084,greens[(i+j)%6])
  }
 }
}
function templeApproach(g){
 // A pair of framed records at the corner, suggested by the two stone
 // panels in the 2019 street photographs. No historical text is inferred.
 g.local(-5.318,-350.671,0,()=>{
  g.box(0,.468,.082,3.927,.756,.18,0x79705e,2)
  g.box(0,.865,.139,3.971,.084,.16,0x817c73,7)
  g.box(0,2.657,.153,3.952,.149,.42,0x656159,1)
  for(const s of [-1,1]){
   const x=s*.589
   g.box(x,1.655,.133,1.076,1.572,.141,0x855236)
   g.box(x,1.708,.191,.996,1.44,.12,0xbab4a3)
   for(let i=0;i<12;i++){
    const y=2.001-i*.047
    g.panel(x,y,.255,.639+noise(i)*.169,.013,i%3?0x787166:0x8a8373)
   }
   g.panel(x,2.233,.255,.511,.053,0x755c49)
   for(const k of [-1,1])g.box(x+.339*k,.5,.238,.087,.852,.098,0x6b4932)
  }
  g.local(0,.422,0,()=>flowers(g,2.215,.546,.183,23,false))
 })
 gable(g,-5.352,339.8,-1,'garden',27)
}
// Continuous entrance edge. Small chipped stone corners and scraps of dry
// leaf litter sit along the sill, with the through route kept clear.
function ageing(g){
 const rand=rng(746)
 for(let i=0;i<178;i++){
  const x=(i%2?1:-1)*(1.289+rand()*.674)
  const z=-i*1.93-.47*rand(),y=.139
  let pt=[x,y,z]
  for(let k=0;k<5;k++){
   const q=[pt[0]+.012+rand()*.081,pt[1],pt[2]+(rand()-.51)*.091]
   g.quad(pt,q,[q[0],y,q[2]+.003],[pt[0],y,pt[2]+.005],0x726b61)
   pt=q
  }
 }
 for(let i=0;i<451;i++){
  const side=i%2?1:-1
  const x=side*(2.14+rand()*.528),z=-rand()*342
  const c=[0x92713a,0xb39b66,0x8e753f,0xa08c48][i%4]
  leaf(g,[x,.141,z],rand()*angle,.027+rand()*.056,.014,c)
 }
}
export function furongGround(g,city){
 g.local(-131.75,594,.065142,()=>{
  paving(g)
  drainage(g)
  forecourt(g)
  alley(g)
  springLane(g)
  templeApproach(g)
  ageing(g)
  furnishings(g)
 })
}
