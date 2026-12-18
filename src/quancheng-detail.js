// Shop fittings in a window's own frame: +z points to the pavement.
// Objects and merchandise are illustrative and have no brand silhouettes.
// The backs are opaque glass-shaded recesses. The casework in front of them
// has actual depth, including the jambs, display risers and nested rails.
const {sin,cos,PI,abs,ceil,hypot}=Math
const gilt=0xd7ad72,bronze=0xa27a4b,dark=0x29282a,matt=0x514741
const silver=0xb2b6bc,white=0xf3eee2,cream=0xe0cead,lamp=12,glow=0xffffff
const both=[-1,1]

// A slim bent metal strap, in the plane parallel to the shop window.
function bent(g,z,points,halfWidth,colour){
 const side=(k,s)=>{
  const [x,y]=points[k],[a,b]=points[Math.max(0,k-1)],[u,v]=points[Math.min(points.length-1,k+1)]
  const d=halfWidth/hypot(u-a,v-b)
  return [x+s*(v-b)*d,y-s*(u-a)*d,z]
 }
 for(let k=1;k<points.length;k++)
  g.quad(side(k-1,1),side(k,1),side(k,-1),side(k-1,-1),colour)
}
function arch(g,x,y,z,rx,ry,thickness,colour){
 bent(g,z,Array.from({length:13},(_,i)=>[x+rx*cos(PI*i/12),y+ry*sin(PI*i/12)]),thickness,colour)
}
function handbag(g,x,y,z,k){
 const hide=[0xa3462e,0x463b3b,0xb68550,0x78353e,0x504237,0xcc9956,0xe0cdb5][k%7]
 const w=.6+.084*(k%3),h=.392+.049*(k%4)
 g.box(x,y+.04,z,w+.08,.073,.37,dark)
 g.box(x,y+.083+h/2,z,w,h,.241,hide,0,w*.86,.169)
 g.box(x,y+.071+h,z,w*.87,.06,.184,hide)
 g.box(x,y+h*.69,z+.1,w*.76,.149,.032,hide,0,w*.84,.025)
 for(const s of both){
  const a=x+w*.209*s
  g.box(a,y+h+.037,z+.111,.047,.121,.037,gilt)
  g.box(a,y+h*.49+.07,z+.11,.026,h,.029,bronze)
 }
 g.box(x,y+h*.62,z+.127,.103,.08,.028,gilt)
 g.box(x,y+h*.62,z+.148,.054,.04,.013,matt)
 for(const s of both)arch(g,x,y+h+.08,z+.089*s,w*.21,h*.341,.02,hide)
}
function jewellery(g,x,y,z,k){
 // Vary the shoulder profiles and the length of the draped chains.
 const velvet=[0x2a2a30,0xe7d8bf,0x342e35,0xd5b08e][k%4],h=.81+.09*(k%3)
 g.box(x,y+.035,z,.84,.07,.42,bronze)
 g.box(x,y+.092,z,.79,.054,.394,cream)
 g.box(x,y+.128+h*.29,z,.48,.58*h,.223,velvet,0,.73,.27)
 g.box(x,y+.125+h*.66,z,.73,.18*h,.27,velvet,0,.35,.25)
 g.box(x,y+.12+h*.81,z,.35,.14*h,.25,velvet,0,.306,.2)
 const drop=y+h*.256+.203
 g.surface('metal',()=>{
  for(let i=0;i<=k%2;i++){
   const curve=Array.from({length:21},(_,j)=>{
    const a=(j-10)*.1
    return [x+.214*a,drop+i*.079+h*.433*abs(a)**1.65]
   })
   bent(g,z+.148+i*.005,curve,.011,gilt)
  }
  g.box(x,drop-.038,z+.16,.092,.097,.041,gilt,0,.055,.037)
  g.box(x,drop-.041,z+.184,.049,.053,.014,k%2?0x2d7976:0xa04147)
  for(const s of both){
   g.box(x+s*.289,y+.139,z+.119,.11,.045,.085,white)
   g.box(x+s*.289,y+.206,z+.119,.014,.1,.016,gilt)
   g.box(x+s*.289,y+.252,z+.132,.042,.051,.026,gilt)
  }
 })
}
function trainer(g,x,y,z,k){
 const c=[0x9e2625,0x40434a,0xc08d58,0x703d45][k%4]
 g.box(x,y+.042,z,.626,.078,.229,white,0,.623,.221)
 g.box(x,y+.127,z,.619,.119,.213,c,0,.502,.191)
 g.box(x-.163,y+.217,z,.307,.172,.205,c,0,.202,.186)
 g.box(x-.203,y+.31,z,.194,.024,.169,dark)
 g.box(x+.012,y+.142,z+.111,.356,.024,.021,white)
 for(let j=0;j<4;j++)g.box(x-.059+j*.042,y+.242-.023*j,z+.081,.026,.024,.053,cream)
}
// Recess an individual case behind a deep reveal and pair of lit cornices.
export function merchandising(g,x,z,w,h,type,seed=0,low=.18){
 const sport=type==='sports',bags=type==='bags'
 const rails=sport?dark:bags?0x867c70:bronze
 const panel=sport?0x94a6ae:bags?0xbdb3a3:0xffe8ce
 const n=sport?3:Math.max(1,Math.round(w/3.3)),step=w/n
 g.local(x,z,0,()=>{
  g.surface('glass',()=>g.panel(0,low+h/2,.012,w,h,panel,sport?1:9))
  g.surface('metal',()=>{
   for(const y of [low+.109,low+h-.134]){
    g.box(0,y,.32,w,.195,.64,rails)
    g.box(0,y+.092,.62,w,.027,.046,sport?silver:gilt)
   }
   for(let j=0;j<=n;j++){
    const u=j*step-w/2
    g.box(u,low+h/2,.287,.079,h,.56,rails)
    g.box(u,low+h/2,.586,.1,h,.077,rails)
    g.box(u-.036,low+h/2,.628,.014,h,.011,sport?silver:gilt)
   }
  })
  for(let j=0;j<n;j++){
   const u=(j+.5)*step-w/2,k=j+seed,span=step-.17
   const plinth=low+.335+(sport?.16:.21)*((k+1)%3)
   g.box(u,low+.18,.31,span,.089,.54,white)
   g.box(u,low+h-.287,.365,span,.05,.329,glow,lamp)
   const wood=sport?0x9e6e45:bags?0xaf835d:0x987456
   g.surface('wood',()=>{
    for(let m=0;m<6;m++){
     const s=(j%2?1:-1)*(span*.5-.062-m*.071)
     g.box(u+s,low+h*.506,.078,.041,h-.543,.073,wood)
    }
   })
   // A fine arched light behind the merchandise and two ceiling spots.
   if(!sport){
    const Y=low+h*.565,r=span*.277
    arch(g,u,Y,.043,r,h*.274,.018,gilt)
    for(const s of both)g.box(u+s*r,(Y+low)/2,.043,.031,Y-low,.037,gilt)
   }
   for(const s of both){
    const p=u+s*span*.31
    g.box(p,low+h-.36,.409,.167,.13,.184,rails)
    g.box(p,low+h-.431,.409,.12,.036,.161,glow,lamp)
   }
   const width=Math.min(1.46,span*.64)
   g.box(u,(plinth+low)/2+.118,.327,width,plinth-low-.19,.44,sport?dark:cream)
   g.box(u,plinth+.057,.33,width+.052,.077,.474,wood)
   if(sport){
    // Freestanding red and charcoal racks behind the western wing glass.
    for(const s of both)g.box(u+.604*s,plinth+1.22,.31,.046,2.36,.07,k%2?0xd03537:0xc9894e)
    for(let m=0;m<3;m++){
     const y=plinth+.141+m*.85
     g.box(u,y,.339,1.339,.067,.42,m%2?dark:0xcb493f)
     g.box(u,y-.026,.525,1.238,.018,.042,glow,lamp)
     trainer(g,u+(m%2?.136:-.129),y+.035,.371,m+k)
    }
   }else if(bags){
    // The LV frontage gets leather goods rather than the necklace pattern.
    const riser=.377+.163*(k%3)
    g.box(u,plinth+.098+riser/2,.331,.721,riser,.358,white)
    handbag(g,u,plinth+.1+riser,.33,k)
    if(width>1.2){
     g.box(u-.47,plinth+.278,.403,.31,.36,.292,k%2?dark:0x8b4c37)
     g.box(u-.47,plinth+.452,.403,.321,.038,.295,bronze)
    }
   }else{
    g.box(u,plinth+.27,.317,.908,.35,.419,rails)
    jewellery(g,u,plinth+.45,.33,k)
   }
   // Small tilted shelf labels catch the light at the base of each bay.
   g.quad([u+.29,plinth+.107,.541],[u+.471,plinth+.107,.541],
    [u+.471,plinth+.206,.492],[u+.29,plinth+.206,.492],white)
  }
 })
}

// Layered transom, automatic door sensor, paired hinges and glass markers.
export function doorFittings(g,x,z,n,h){
 const w=n*1.28
 g.local(x,z,0,()=>{
  g.surface('metal',()=>{
   g.box(0,h-.094,.253,w+.25,.241,.133,0x525456)
   g.box(0,h+.029,.32,w+.26,.046,.07,silver)
   for(let i=0;i<n;i++){
    const u=(i+.5)*1.28-w/2
    for(const t of [.89,1.29])g.box(u,t,.204,1.207,.027,.021,0xd2cbba)
    for(const y of [.352,h-.323])g.box(u+(i%2?.513:-.513),y,.256,.131,.127,.08,bronze)
    g.box(u,.31,.22,1.206,.149,.097,0x505253)
    g.box(u,h-.456,.241,1.19,.066,.099,silver)
    if(i%2){
     g.box(u-.64,h-.065,.352,.35,.136,.112,dark)
     g.box(u-.64,h-.075,.412,.131,.053,.02,0x101819)
     g.box(u-.555,h-.08,.417,.027,.024,.024,0x5fbe6b)
    }
   }
  })
  for(const s of both){
   g.box(s*(w/2+.206),h/2+.124,.137,.159,h+.127,.414,dark)
   g.box(s*(w/2+.212),h/2+.122,.358,.029,h-.167,.021,glow,lamp)
  }
 })
}

// Slotted stainless trench inset in a basalt border, interrupted by lids.
export function drainage(g,x,z,y,width){
 const n=ceil(width/1.36),pitch=width/n
 g.local(x,z,0,()=>{
  g.surface('stone',()=>g.box(0,y-.014,0,width+.1,.052,.364,0x666568))
  g.surface('metal',()=>{
   for(let j=0;j<n;j++){
    const X=pitch*(j+.5)-width/2
    g.box(X,y+.021,0,pitch-.024,.022,.234,dark)
    if(j%8===3){
     g.box(X,y+.039,0,pitch-.039,.018,.223,0x858586)
     for(const s of both)g.box(X+.4*pitch*s,y+.05,0,.064,.01,.036,dark)
    }else for(let k=-1;k<=1;k++)g.box(X,y+.037,k*.065,pitch-.06,.015,.027,0x949393)
   }
  })
 })
}

// Disc and collar surrounding the anchor bolts on a signpost or flagstaff.
export function sleeve(g,x,z){
 const tube=(y,h,r,R,c)=>g.pillar(x,z,y,h,r,c,R,10)
 g.surface('metal',()=>{
  tube(.091,.025,.224,.212,0x514d4c)
  tube(.116,.087,.211,.125,dark)
  tube(.201,.158,.123,.087,0x525453)
  tube(.352,.036,.1,.097,bronze)
 })
}

export function ribbed(g,x,z,w,top,bottom,spacing,depth,col){
 const n=ceil(w/spacing)
 g.surface('metal',()=>{
  for(let j=0;j<=n;j++){
   const u=x+w*(j/n-.5)
   g.box(u,(top+bottom)/2,z,.057,top-bottom,depth,col)
   if(j%4===0)g.box(u,(top+bottom)/2,z+depth*.52,.062,top-bottom,.029,0xf0eade)
  }
 })
}
