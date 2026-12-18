// Street fittings after the 2008 market and 2015 northern lane photographs.
// Kept in the facade mesh, using the same atlas and metres as each shop.
import {flowers} from './furong-ground.js'
const iron=0x3c3733,wood=0x76513a
const {PI,sin,cos}=Math

// Three atlas cells share their right half with a short column of signs.
export function halfPanel(g,x,y,z,w,h,c,t){
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],c,t,.002,.002,.496,.998)
}

// Overhead blade signs are made from the letters of their own shop sign.
// Two faces let a pedestrian read the same name from either end of the lane.
export function blade(g,x,id,name,letter){
 const count=name.length
 const pitch=Math.min(51,208/count)/256
 const h=.322*count+.165
 const y=3.53
 const trim=id%2?0xd2a551:0x7f3820
 for(const level of [y+.02,y-.22]){
  g.box(x,level,.731,.047,.048,1.413,iron)
  g.box(x,level,.356,.13,.119,.025,iron)
 }
 for(const c of [.811,1.291])g.box(x,y-.108,c,.032,.217,.03,iron)
 g.box(x,y-h*.5,.998,.118,h,.533,trim)
 for(const side of [-1,1])g.local(x,.998,side*PI/2,()=>{
  g.box(0,y-h*.5,.066,.464,h-.084,.034,0x45291b)
  for(let i=0;i<count;i++){
   const t=.5+pitch*(i-(count-1)*.5)
   letter(g,id,0,y-.243-i*.322,.089,.414,.328,t-.5*pitch,t+.5*pitch)
  }
  for(const v of [-1,1])g.box(v*.249,y-h*.5,.084,.027,h,.024,trim)
 })
}

// Folded cotton shade and scissor arms on the quieter residential stretch.
function shade(g,w,k){
 const colour=[0xb29467,0x7b7369,0x736057,0x6b755d][k%4]
 const p=(i,t)=>[w*(i/16-.5),2.883-.347*t+.015*(i%2),.098+.764*t]
 for(let i=0;i<16;i++){
  const a=p(i,1),b=p(i+1,1)
  g.quad(p(i,0),p(i+1,0),b,a,colour)
  g.quad(a,b,[b[0],b[1]-.112,b[2]],[a[0],a[1]-.112,a[2]],colour)
 }
 for(const s of [-1,1]){
  const end=s*(w/2-.049)
  g.quad([end,2.072,.218],[end,2.121,.218],[end,2.557,.84],[end,2.508,.84],iron)
 }
 g.box(0,2.498,.829,w,.041,.048,0xd6cbb0)
}

function foldingStool(g,x,z){
 for(const s of [-1,1]){
  const a=x+s*.151
  for(const k of [-1,1]){
   const l=z-.138*k,r=z+.138*k
   g.quad([a,.154,l],[a,.154,l+.038],[a,.517,r+.038],[a,.517,r],wood)
  }
  g.box(x,.178,z+s*.116,.353,.041,.038,wood)
 }
 for(let i=-2;i<=2;i++)g.box(x,.537,z+i*.066,.395,.05,.058,0x996540)
}

export function laneWindow(g,w,k,door){
 if(door){
  if(k%3!==0){
   // Door surround and diamond-shaped paper, no invented house number.
   for(const s of [-1,1]){
    g.box(s*.56,1.558,.234,.041,1.91,.03,wood)
    for(const h of [.591,2.482])g.box(s*.568,h,.238,.837,.055,.033,wood)
    const x=s*.532
    g.quad([x-.205,1.773,.257],[x,1.558,.257],[x+.205,1.773,.257],[x,1.988,.257],0x9b291d)
    g.pillar(s*1.317,.224,.154,.427,.133,0xb7aaa0,.101,8,7)
    g.pillar(s*1.317,.224,.576,.092,.13,0x9d9589,.076,8,7)
   }
  }
  return
 }
 const style=k%7
 if(style===2||style===4||style===6)shade(g,w+.368,k)
 if(style===2||style===0)flowers(g,1.276+(k%3)*.281,1.245,.347,k,true)
 if(style===1||style===3){
  // Inner timber slats against the glass and a rolled reed screen.
  const depth=style===1?.62:.32
  const slats=Math.floor(depth/.039)
  for(let i=0;i<slats;i++)g.box(0,2.636-.039*i,.254,w-.073,.035,.028,i%3?0x95795a:0xaa9069)
  for(const s of [-1,1])g.box(w*.31*s,2.657-depth*.5,.287,.017,depth,.014,0x493426)
  g.box(0,2.63-slats*.039,.277,w,.061,.044,wood)
 }
 if(style===4){
  // A shallow standing rack like the one under the 2015 shop awning.
  const t=k%2?1:-1
  g.local(-.625*t,.568,0,()=>{
   for(const s of [-1,1])for(const end of [-1,1])g.box(.554*s,.828,.185*end,.03,1.349,.031,0x877b63)
   for(const level of [.28,.829,1.408]){
    g.box(0,level,0,1.178,.054,.458,wood)
    for(let i=0;i<3;i++){
     const x=.353*(i-1)
     g.box(x,level+.126,0,.321,.196,.351,[0x83614d,0xa17b4b,0x655e50][i])
     g.panel(x,level+.118,.18,.12,.045,0xd6cbb0)
    }
   }
  })
  foldingStool(g,.589*t,.609)
 }
 if(style===5||style===6){
  const x=w*.5+.297
  g.box(x,1.769,.144,.324,.432,.224,0x85897e)
  g.panel(x,1.762,.261,.267,.327,0x9d9b8c)
  g.panel(x,1.809,.265,.207,.125,0x354242)
  g.box(x,2.512,.127,.029,1.072,.049,0x646259)
  for(const v of [.421,.463])g.box(x+.072,1.239,v-.318,.026,.648,.03,0x665d52)
 }
}

// Hawthorn sticks set upright in a drilled wooden block, steamer baskets,
// and trays of chestnuts. Approximate stock, not a record of daily inventory.
export function snack(g,id,x,y,z,k){
 if(id===8){
  g.box(x,y+.047,z,.605,.101,.229,wood)
  for(let i=0;i<7;i++){
   const u=x+(i-3)*.084,v=z+.058*(i%2-.5)
   g.box(u,y+.324,v,.009,.503,.011,0xd1ae7d)
   for(let j=0;j<6;j++){
    const h=y+.196+.06*j
    g.pillar(u,v,h,.028,.02,0x9d2014,.034,6)
    g.pillar(u,v,h+.028,.031,.034,j%3?0xc63714:0xaf280b,.017,6)
    g.panel(u+.007,h+.034,v+.032,.012,.011,0xffbb85)
   }
  }
  return true
 }
 if(id===14){
  g.pillar(x,z,y,.105,.179,iron,.232,10)
  for(let i=0;i<34;i++){
   const r=.031*Math.sqrt(i),ang=i*2.39996
   g.pillar(x+r*cos(ang),z+r*sin(ang),y+.146-.32*r,.052,.029,[0x904d20,0x67341a,0x774127][i%3],.013,6)
  }
  return true
 }
 if((id===7||id===15||id===37)&&k%3!==0){
  for(let i=0;i<=k%3;i++){
   const j=y+i*.107
   g.pillar(x,z,j,.105,.212,0xcd9350,.215,12)
   g.pillar(x,z,j+.076,.018,.219,0x93592c,.219,12)
  }
  for(let i=0;i<6;i++){
   const theta=i*PI/3
   g.pillar(x+.126*cos(theta),z+.126*sin(theta),y+(k%3+1)*.107,.066,.061,id===37?0xce9948:0xf2dab1,.042,7)
  }
  return true
 }
 return false
}

// Entrances inferred from the use of the premises. Nothing behind these
// doors is navigable. The jewellery window has its own small display.
export function portico(g,w,id,lamp,pot){
 const light=id===78||id===85,casework=id===86
 const stain=light?0x99704a:id===77||id===82?0x923222:0x573326
 const frame=casework?0x244540:stain
 g.box(0,1.392,.154,w-.06,2.267,.112,light?0xc6ad93:0x492c24)
 g.box(0,2.362,.362,w-.042,.113,.57,frame)
 g.box(0,2.294,.555,w-.132,.034,.039,0xffd490,14)
 const opening=Math.min(1.437,w*.48)
 g.box(0,1.286,.24,opening+.15,2.138,.081,frame)
 halfPanel(g,0,1.313,.29,opening,2.006,light?0xe6d9ac:0xae8c6c,3)
 g.box(0,.213,.466,opening+.328,.133,.63,0xaca392,7)
 for(const s of [-1,1]){
  const cx=s*(w+opening)/4,b=(w-opening)/2-.168
  g.box(cx,1.264,.252,b+.104,2.088,.106,frame)
  g.panel(cx,1.502,.312,b,1.478,light?0xe2d3b9:0xbb907a,4)
  g.panel(cx,.547,.312,b-.057,.321,0xbb9267)
  g.local(s*opening/2,.296,s*(casework?.122:light?.071:.586),()=>{
   const a=opening*.47
   g.box(-a*.5*s,1.285,.046,a,1.999,.067,frame)
   g.panel(-a*.5*s,1.448,.084,a-.085,1.556,light?0xc1b297:0x8f7159,4)
   g.box(-a*.5*s,.472,.091,a-.107,.227,.036,0x693e22)
   g.box(-s*(a-.076),1.257,.139,.038,.414,.054,0xd4b379)
  })
  if(casework){
   g.box(cx,1.442,.334,b,1.348,.027,0x20352d)
   for(let row=0;row<3;row++){
    const y=.93+row*.397
    g.box(cx,y,.466,b,.03,.292,0xcdac6a)
    for(let t=-1;t<=1;t++){
     const x=cx+b*t*.293
     g.box(x,y+.053,.447,.224,.091,.168,0x835033)
     const p=(n,r)=>[x+r*cos(n*PI/6),y+.183+r*sin(n*PI/6),.494]
     for(let i=0;i<12;i++)g.quad(p(i,.093),p(i+1,.093),p(i+1,.067),p(i,.067),row%2?0xb3c8a3:0x73a899)
    }
   }
  }else if(light){
   for(let k=-2;k<=2;k++)g.box(cx+k*b*.181,1.511,.337,.038,1.478,.043,frame)
   pot(g,cx,.644,.151,id===78?1.21:.923)
  }else{
   const accent=id===75||id===79?0x543926:0x802e20
   g.box(cx,1.643,.389,b*.788,.963,.057,accent)
   for(let k=0;k<5;k++){
    g.panel(cx-b*.064,1.935-k*.143,.425,b*(k%2?.298:.397),.032,0xf0d6a6)
    g.panel(cx+b*.24,1.935-k*.143,.425,.072,.033,0xf0d6a6)
   }
   lamp(g,cx,2.046,.643,.178)
  }
 }
}
