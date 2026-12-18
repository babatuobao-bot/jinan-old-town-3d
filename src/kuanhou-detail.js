// Street details use the local coordinates of each bay in kuanhou-walk.
// All decorative carving is schematic. Nothing is baked from street photos.
const {sin,cos,PI,ceil}=Math
const pair=[-1,1],brass=0xcf9f57,oak=0x5b392a,iron=0x363535,russet=0x883125
const plaster=0xe4d9c6,ash=0xa59a8a,teal=0x185464,cream=0xffe6b2
function ring(g,x,y,z,w,h,r,c,n=20){
 const p=(i,k=0)=>[x+(w-k)*cos(2*PI*i/n),y+(h-k)*sin(2*PI*i/n),z]
 for(let i=0;i<n;i++)g.quad(p(i,r),p(i),p(i+1),p(i+1,r),c)
}
function border(g,x,y,z,w,h,t,c){
 for(const s of pair){
  g.panel(x+s*(w-t)*.5,y,z,t,h,c)
  g.panel(x,y+s*(h-t)*.5,z,w-2*t,t,c)
 }
}
function lozenge(g,x,y,z,w,h,band,c){
 const p=(i,k=0)=>[x+(w-k)*cos(i*PI/2),y+(h-k)*sin(i*PI/2),z]
 for(let i=0;i<4;i++)g.quad(p(i,band),p(i),p(i+1),p(i+1,band),c)
}
function diagonal(g,x,y,z,X,Y,w,c){
 const r=w/(2*Math.hypot(X-x,Y-y)),a=(Y-y)*r,b=(x-X)*r
 g.quad([x-a,y-b,z],[X-a,Y-b,z],[X+a,Y+b,z],[x+a,y+b,z],c)
}
// Main door leaves, including the narrow cross bar below the glazed lights.
export function doorTrim(g,x,y,z,w,h,col){
 if(h<1.75)return
 g.surface('wood',()=>{
  for(let i=-1;i<=1;i++)g.box(x+i*w/4,y,z+.03,.044,h-.03,.06,col)
  for(const v of [-.21,.26])g.box(x,y+h*v,z+.027,w-.041,.059,.056,col)
  for(const i of [-1.5,-.5,.5,1.5]){
   const u=x+w*i*.25
   g.box(u,y-.354*h,z+.041,w*.22,h*.235,.051,col)
   border(g,u,y-.354*h,z+.07,w*.185,h*.20,.021,0x381e17)
   border(g,u,y-.354*h,z+.071,w*.155,h*.177,.011,0xbd8b4c)
   lozenge(g,u,y-.354*h,z+.073,w*.066,h*.065,.015,0xd1a575)
  }
 })
 g.surface('metal',()=>{
  for(const s of pair){
   g.box(x+s*.079,y-.15,z+.071,.073,.223,.028,0xb47c38)
   ring(g,x+s*.079,y-.178,z+.105,.058,.061,.015,brass,10)
  }
 })
}
export function signTrim(g,id,x,y,z,w,h){
 const official=id<4
 if(h<.27)return
 const frame=official?0x802c1c:id===7?0xac5139:id===8?0xb31711:0x482c23
 g.surface(official?'wood':'metal',()=>{
  const t=official?.072:.039
  for(const s of pair){
   g.box(x+s*(w/2+.012),y,z-.014,t,h+1.4*t,.155,frame)
   g.box(x,y+s*(h/2+.015),z-.012,w+.041,t,.145,frame)
   if(official){
    g.box(x,y+s*(h/2+.063),z+.042,w+.138,.027,.036,brass)
    for(const t of pair){
     const a=x+t*(w/2-.051),b=y+s*(h/2-.064)
     g.panel(a-.052*t,b,z+.019,.134,.018,brass)
     g.panel(a,b-.038*s,z+.019,.018,.094,brass)
     g.panel(a-.084*t,b-.051*s,z+.019,.047,.013,brass)
    }
   }
  }
 })
}
// Glazed shopfronts on the two sides of the east junction have real
// projecting masonry piers, framed upper lights, roller housings and mullions.
export function detailBay(g,id,bay,top,storey,h,k,colour){
 const width=bay+.58
 g.surface('brick',()=>{
  for(const y of [.38,top+.627,h-.455]){
   g.box(-width*.5+.103,y,.151,.319,.161,.268,0x8d8a83)
   g.box(-width*.5+.103,y+.088,.155,.371,.055,.311,0xb3aba0)
  }
 })
 g.surface('wood',()=>{
  const sill=storey+.499
  g.box(0,sill-.072,.26,bay+.258,.077,.232,colour)
  g.box(0,sill+.478,.248,bay,.089,.089,colour)
  const n=ceil(bay/.163)
  for(let i=0;i<n;i++)g.panel(bay*((i+.5)/n-.5),sill+.237,.245,.046,.456,colour)
  for(let i=-1;i<=1;i++)g.box(i*bay/4,sill+(storey-1.04)*.5,.196,.054,storey-1.066,.096,colour)
  if(id<0){
   const y=top+.358
   g.box(0,y,.17,bay+.155,.555,.071,0x412d23)
   border(g,0,y,.211,bay+.022,.469,.026,0x906948)
   for(let i=-3;i<=3;i++)lozenge(g,i*bay*.116,y,.213,.154,.176,.024,i===0?brass:0x926c48)
   doorTrim(g,0,.5*(top+.245),.086,bay,top-.245,colour)
  }
 })
 if(id<0)return
 if([7,8,6,14,19].includes(id)){
  const c=id===8?0xb51917:id===6?0x903415:0xe5b571
  for(let i=0;i<8;i++){
   const x=bay*((i+.5)/8-.5)
   g.panel(x,top-.28,.884,bay/8-.003,.021,c)
   // Side piping and folded fabric drop.
   const X=x-bay/16
   g.quad([X,top-.177,.874],[X+.014,top-.177,.874],[X+.014,top+.046,.255],[X,top+.046,.255],c)
  }
 }
 if([5,9,10,17,18].includes(id)){
  for(const s of pair){
   border(g,s*bay*.372,.51,.222,bay*.212,.477,.027,0xae8051)
   g.box(s*.113,1.19,.167,.028,.383,.058,0xa7875c)
  }
  g.box(0,top-.36,.127,bay,.061,.071,oak)
 }else{
  g.surface('metal',()=>{
   for(const s of pair){
    g.box(-bay*.107+s*bay*.328,1.035,.756,.02,.089,.049,0x938165)
    g.box(-bay*.107,1.027+s*.065,.755,bay*.714,.022,.046,0xb5a386)
   }
  })
  const x=bay*.325
  // Walk-up counter, menu holder and a small stack of nested paper cups.
  g.box(x,.592,.334,bay*.127,.94,.459,0x574136)
  g.box(x,1.088,.334,bay*.144,.052,.505,ash)
  for(let j=0;j<2;j++){
   const X=x+(j-.5)*.153
   g.pillar(X,.34,1.11,.205,.043,cream,.071,8)
   for(let i=0;i<4;i++)g.pillar(X,.34,1.251+.018*i,.011,.073,0xd1baa1,.073,8)
  }
  for(let j=0;j<5;j++){
   const x=bay*(-.358+j*.121)
   g.box(x,1.149,.748,bay*.093,.085,.018,0x533127)
   g.panel(x,1.149,.759,bay*.081,.064,0xf0ddb5)
   g.panel(x,1.156,.761,bay*.052,.011,0x86452e)
   g.panel(x,1.133,.761,bay*.039,.008,0x86452e)
  }
  // Coloured kick panels pick up the fabric of the canopy.
  if(id!==8)for(const s of pair){
   const x=bay*(-.107+.183*s)
   g.box(x,.63,.755,bay*.349,.728,.039,id===7?0x7a3122:id===6?0xa93519:0x7b4630)
   border(g,x,.63,.778,bay*.315,.615,.021,brass)
   ring(g,x,.63,.781,.227,.227,.018,brass)
   lozenge(g,x,.63,.783,.156,.156,.055,cream)
  }
 }
}
// Thin lips and a dark recess below the battens read separately in silhouette.
export function pantiles(g,width,base,z,camber=0){
 const n=ceil(width/.227)
 for(let i=0;i<n;i++){
  const x=width*((i+.5)/n-.5)
  const y=base+camber*(2*x/width)**6
  const p=(j,r)=>[x+r*cos(j*PI/4),y+r*sin(j*PI/4),z+.017]
  for(let j=0;j<4;j++){
   g.quad(p(j,.061),p(j,.083),p(j+1,.083),p(j+1,.061),0xaeada1)
   g.triangle([x,y,z+.005],p(j,.061),p(j+1,.061),0x383536)
  }
  if(i%2)g.panel(x,y-.099,z+.044,.083,.076,0x794c34)
 }
}
function lintel(g,x,y,z,w,h){
 // Painted bands around a central medallion, mirrored key pattern ends.
 const half=w/2,dy=h/2
 g.box(x,y,z-.057,w,h,.108,teal)
 border(g,x,y,z+.006,w-.03,h-.027,.018,brass)
 for(const s of pair){
  const a=half*.819
  for(const t of pair){
   const b=y+t*dy*.629
   g.panel(x+s*a,b,z+.011,.261,.02,brass)
   g.panel(x+s*(a-.117),b-t*.037,z+.013,.024,.089,brass)
   g.panel(x+s*(a-.153),b-t*.068,z+.015,.082,.021,brass)
  }
 }
 const n=Math.max(1,Math.floor(w/(h*2.52)))
 for(let k=-n;k<=n;k++){
  const a=x+k*w*.339/n
  lozenge(g,a,y,z+.019,w*.169/n,h*.356,.043,0x8ea693)
  lozenge(g,a,y,z+.022,w*.064/n,h*.218,.028,brass)
  ring(g,a,y,z+.024,.049,.047,.023,cream,8)
 }
}
// An arched window fanlight has a timber spring line, radiating bars and
// alternating exposed brick headers. Joint widths vary with the projected arc.
export function fanlight(g,x,foot,r,rise,y,trim){
 const p=(i,k=0)=>[x+(r+k)*cos(i*PI/12),foot+(rise+k)*sin(i*PI/12),.143]
 g.surface('paint',()=>{
  for(let i=1;i<12;i+=2){
   const [u,v]=p(i,-.035)
   diagonal(g,x,foot,.155,u,v,.027,trim)
  }
  for(let i=0;i<12;i++){
   const [a,b]=p(i,.065),[c,d]=p(i,.19)
   diagonal(g,a,b,.146,c,d,.014,0xbab1a0)
  }
 })
 for(const s of pair){
  g.box(x+s*(r+.086),foot-.035,.104,.246,.114,.117,ash)
  g.box(x+s*r*.5,(foot+y)/2,.136,.026,foot-y,.046,0x652820)
 }
 g.box(x,y-.045,.157,2*r+.35,.057,.195,0xb6ab9a)
 g.box(x,y-.148,.106,2*r+.167,.046,.141,0x675f58)
}
// Boxed aprons with recessed X braces. Gold is restricted to edge lines.
export function porch(g,x,w){
 g.surface('wood',()=>{
  g.box(x,5.966,.679,w,.07,.061,russet)
  g.box(x,6.588,.69,w,.059,.07,0x59312a)
  g.box(x,4.841,.722,w+.11,.099,.176,0x73402c)
  for(let i=-3;i<=3;i++){
   const u=x+i*.289
   g.box(u,3.448,.881,.092,.107,.602,0x4c3027)
   g.box(u,3.445,1.191,.066,.065,.026,0xa97647)
   if(i%2===0)g.box(u,6.833,.817,.082,.131,.391,0x492d21)
  }
  for(const s of pair){
   const u=x+s*.597
   g.panel(u,4.319,.702,1.148,.827,0x703325)
   border(g,u,4.319,.711,1.135,.783,.046,0xb2603c)
   for(const t of pair){
    diagonal(g,u-.511,4.315-t*.342,.726,u+.511,4.315+t*.342,.083,0xb97d51)
    diagonal(g,u-.511,4.314-t*.342,.728,u+.511,4.314+t*.342,.024,0xd9a668)
   }
   ring(g,u,4.316,.731,.076,.076,.034,0x624634,10)
  }
 })
}
// Slab joints, narrow drainage kerbs and the chamfer on each tread.
export function stepEdges(g,w,z,h,n){
 const count=ceil(w/1.31)
 g.surface('stone',()=>{
  for(let i=0;i<n;i++){
   const y=(i+1)*h/n,Z=z+.339*(n-i)
   g.box(0,y-.017,Z+.007,w+.018,.033,.026,0xd3c9b9)
   for(let k=1;k<count;k++){
    const x=w*(k/count-.5)
    g.panel(x,y-.5*h/n,Z+.005,.014,h/n-.03,0x8f867c)
    g.quad([x,y+.003,Z],[x+.014,y+.003,Z],[x+.014,y+.003,Z-.333],[x,y+.003,Z-.333],0x8f867c)
   }
  }
  for(const s of pair)g.local((w*.5+.089)*s,0,0,()=>{
   g.quad([-.094,h+.073,z],[.094,h+.073,z],[.094,.061,z+.339*n],[-.094,.061,z+.339*n],0xa39889)
   for(const t of pair)g.triangle([t*.094,h+.073,z],[t*.094,.061,z+.339*n],[t*.094,.061,z],0x85796c)
  })
 })
}
export function portal(g,w,h,s,shun){
 const x=s*(shun?w*.23:1.306),z=1.32
 g.surface('paint',()=>{
  for(const y of [h-.634,h-.553,.967,1.037]){
   const r=shun?.169:.125
   g.pillar(x,z,y,.031,r,0xc69044,r,16)
  }
  const X=s*(shun?2.77:2.389)
  g.box(X,h-.357,1.55,shun?1.9:2.096,.141,.288,0x9a4d32)
  for(let j=-2;j<=2;j++){
   const u=X+j*.389
   g.box(u,h-.216,1.61,.123,.14,.681,0x492c23)
   g.box(u,h-.223,1.962,.067,.086,.025,0xc49353)
  }
  if(shun){
   const edge=2.773*s
   for(let j=0;j<8;j++)for(const k of pair){
    const y=1.021+j*.334
    ring(g,edge+k*.57,y,.354,.052,.052,.012,0xbb834b,8)
   }
   for(const t of pair){
    const y=2.2+t*1.177
    lozenge(g,edge,y,.353,.455,.282,.037,0xdaa34d)
    lozenge(g,edge,y,.366,.34,.197,.063,0x315952)
   }
   g.box(edge,3.832,1.287,1.89,.279,.511,oak)
   lintel(g,edge,3.844,1.599,1.876,.302)
   const a=s*w*.23
   g.box(a,2.257,1.47,.252,2.112,.085,0x382320)
   border(g,a,2.257,1.522,.227,2.069,.012,0xc9a15d)
   for(let j=0;j<8;j++)lozenge(g,a,1.48+j*.219,1.527,.072,.084,.021,0xc79757)
  }else{
   g.box(s*2.417,1.447,.396,2.212,.085,.245,0xa89d8b)
   g.box(s*2.417,3.141,.338,2.153,.063,.215,0x543124)
   for(const k of pair)g.box(s*2.412+k*.909,2.247,.474,.042,1.064,.096,0x83624a)
   for(const y of [1.29,2.613]){
    const a=s*1.046
    lozenge(g,a,y,.441,.084,.222,.03,0xb98847)
    ring(g,a,y,.443,.046,.046,.021,0xd1ad6d,8)
   }
  }
 })
}
export function lionTrim(g){
 g.surface('stone',()=>{
  const pale=0xb2a695,dark=0x625951
  border(g,0,.429,.396,.636,.367,.036,dark)
  border(g,0,.429,.399,.562,.299,.021,pale)
  lozenge(g,0,.427,.402,.214,.127,.047,dark)
  ring(g,0,.427,.405,.076,.076,.023,pale)
  for(const s of pair){
   for(let k=0;k<7;k++){
    const a=k*.399,r=.322
    const u=s*r*sin(a),v=1.693+.316*cos(a)
    const z=.171+.052*sin(a)
    ring(g,u,v,z,.054,.059,.017,0x92887a,9)
    ring(g,u,v,z+.003,.039,.038,.025,0x595755,9)
   }
   for(let i=0;i<5;i++){
    const x=s*(.038+i*.046)
    diagonal(g,x,1.328+.095*i/5,.286,x+s*.057,1.277+.101*i/5,.036,0x998c78)
   }
  }
  ring(g,0,1.241,.297,.104,.112,.025,0x544d47)
  ring(g,0,1.241,.302,.083,.089,.02,pale)
  g.box(0,1.235,.306,.037,.163,.025,dark)
 })
}
export function theatre(g){
 // Open fan and round side screens are visible on the stage in the
 // Culture China photograph. Keep the panel stroke work non-verbal.
 for(let j=0;j<20;j++){
  const p=(k,r)=>[r*cos(.174*PI+k*.0326*PI),1.981+r*sin(.174*PI+k*.0326*PI),-1.246]
  g.quad(p(j,1.05),p(j,3.236),p(j+1,3.236),p(j+1,1.05),j%2?0xc7ad81:0xe2caa2)
  const trim=(k,r)=>{const a=p(k,r);a[2]= -1.237;return a}
  g.quad(trim(j,2.907),trim(j,3.018),trim(j+1,3.018),trim(j+1,2.907),0x9f7341)
  const [x,y]=p(j,3.27)
  diagonal(g,0,1.981,-1.19,x,y,.021,0x7d5332)
 }
 for(const s of pair){
  const x=s*3.862
  ring(g,x,3.771,-1.068,.966,.966,.085,0x5a3920,32)
  ring(g,x,3.771,-1.061,.882,.882,.053,brass,32)
  ring(g,x,3.771,-1.068,.825,.825,.59,0xd3b98e,32)
  lozenge(g,x,3.771,-1.052,.588,.621,.037,0x623a2d)
  // Scrolled hanging spandrels grow from the two inner corners.
  for(let i=0;i<9;i++){
   const X=s*(5.054-.172*i),Y=4.796+.206*i-.01*i*i
   g.box(X,(5.89+Y)/2,6.454,.155,5.89-Y,.171,0x70392a)
   g.box(X,Y,6.456,.179,.079,.207,0xc38a49)
   if(!(i%2))lozenge(g,X,Y+.123,6.566,.066,.084,.024,brass)
  }
  for(const y of [2.027,2.12,5.36,5.67])g.pillar(s*5.27,6.38,y,.061,.222,0x986131,.227,14)
 }
 for(let i=-4;i<=4;i++){
  const x=i*1.239
  lozenge(g,x,.702,6.835,.313,.145,.034,0x776d5c)
  ring(g,x,.702,6.839,.072,.071,.022,plaster,10)
 }
 for(const y of [1.35,1.493])g.box(0,y,7.094,11.89,.022,.034,0xb37a48)
 // Rope and serrated tabs behind the valance.
 g.box(0,5.774,6.442,10.07,.161,.186,0x8d2019)
 for(let i=-24;i<=24;i++){
  const x=.198*i
  g.triangle([x-.098,5.713,6.544],[x+.098,5.713,6.544],[x,5.61,6.551],0xa23c23)
  g.box(x,5.595,6.551,.038,.086,.021,brass)
 }
}
// A closed exhibition vehicle is a massing approximation. Views are from
// the plaza; the profile, glazing, bodywork and rim surfaces are separate.
export function saloon(g,c){
 const shoulder=[[-2.394,.783],[-2.184,1.071],[-1.789,1.179],[-1.46,1.216],[-.879,1.658],[-.446,1.766],[.551,1.78],[.99,1.686],[1.586,1.244],[2.16,1.118],[2.356,.99],[2.431,.74]]
 const top=(j,s)=>{
  const [x,y]=shoulder[j]
  return [x,y,s*(.891-.472*Math.max(0,y-1.23)-.135*Math.max(0,Math.abs(x)-2.12))]
 }
 for(let i=0;i<shoulder.length-1;i++){
  const glass=i===3||i===7
  g.surface(glass?'glass':'paint',()=>g.quad(top(i,1),top(i+1,1),top(i+1,-1),top(i,-1),glass?0x344653:c))
 }
 g.surface('paint',()=>{
  g.box(0,.703,0,4.758,.351,1.821,c,0,4.799,1.896)
  g.box(0,.517,0,4.595,.091,1.776,0x343940)
 })
 for(const s of pair){
  const b=(j,y)=>[shoulder[j][0],y,.95*s]
  for(let i=0;i<11;i++){
   if(i>=3&&i<=7){
    g.surface('glass',()=>g.quad(b(i,1.149),b(i+1,1.149),top(i+1,s),top(i,s),0x1a2c39))
    g.quad(b(i,.877),b(i+1,.877),b(i+1,1.149),b(i,1.149),c)
    const edge=(j,r)=>{const [x,y,z]=top(j,s);return [x,y+r,z+.012*s]}
    g.quad(edge(i,.016),edge(i+1,.016),edge(i+1,-.024),edge(i,-.024),0x92a0a4)
   }else g.quad(b(i,.877),b(i+1,.877),top(i+1,s),top(i,s),c)
  }
  g.surface('metal',()=>{
   g.box(0,1.138,s*.953,3.211,.022,.029,0xa8afb1)
   g.box(.04,.559,s*.934,2.357,.041,.037,0x74818a)
   g.quad([-.112,1.144,s*.965],[.016,1.144,s*.965],[.06,1.759,s*.663],[-.072,1.759,s*.663],iron)
   g.box(.981,1.195,s*.975,.213,.077,.195,c,0,.184,.187)
   for(const t of pair){
    g.box(t*.711,1.049,s*.947,.189,.027,.033,0xb8bdba)
    g.box(t*2.113,.938,s*.911,.351,.056,.035,t>0?0xfff5d8:0xb02315,14)
    g.box(t*2.393,.696,s*.584,.058,.11,.322,0x1c2225)
   }
  })
  for(const t of pair){
   const x=t*1.531
   const p=(i,r,d)=>[x+r*cos(i*PI/12),.691+r*sin(i*PI/12),s*d]
   for(let j=0;j<24;j++){
    g.quad(p(j,.358,.726),p(j,.358,.984),p(j+1,.358,.984),p(j+1,.358,.726),0x1b1b1e)
    g.quad(p(j,.358,.984),p(j,.239,.996),p(j+1,.239,.996),p(j+1,.358,.984),0x1e2025)
    g.quad(p(j,.242,.996),p(j,.212,1),p(j+1,.212,1),p(j+1,.242,.996),0x9fa5a7)
    g.triangle([x,.691,s*.969],p(j,.214,.989),p(j+1,.214,.989),0x292d30)
    if(j%3===0)g.quad(p(j,.035,1),p(j+.7,.211,1),p(j+1.4,.211,1),p(j+1,.035,1),0xa4a7a8)
   }
   g.box(x,.69,s*.993,.074,.07,.024,0x82868a)
  }
 }
 for(const s of pair){
  const x=s*2.396
  g.box(x,.733,0,.056,.189,1.074,0x262e31)
  g.box(x,.756,0,.068,.105,.417,0xd3d9db)
 }
}
export function showroom(g){
 // Warm oak bookcases and cross-aisles mirror the 2022 project photographs.
 for(const k of [5,6,7,13]){
  const x=-14.306+k*1.797+.89
  g.surface('wood',()=>{
   g.box(x,1.929,.895,1.562,2.952,.103,0x986a45)
   for(let j=0;j<5;j++){
    const y=.531+j*.558
    g.box(x,y,1.016,1.552,.051,.332,0xcba37c)
    for(let i=-2;i<=2;i++){
     const c=[0xa7ae91,0x766e68,0xeeebde,0x976540,0xffecd4][i+2]
     g.box(x+i*.257,y+.168+.035*sin(i+j),1.054,.186,.293+.07*sin(i+j),.153,c)
    }
   }
  })
  for(let j=1;j<=5;j++)g.box(x,.482+j*.558,1.16,1.536,.033,.049,0xffd6ab,14)
 }
 for(const k of [1,8,12,15]){
  const x=-14.306+k*1.797+.89
  g.box(x,1.839,.865,1.441,2.92,.03,0x775741)
  for(const i of pair)g.surface('glass',()=>g.panel(x+i*.348,1.851,.901,.672,2.797,0xb6aa98,13))
  g.box(x,1.621,.963,.048,.746,.04,0xe8eae7)
 }
 // Baffled ceiling, tracks and recessed spots.
 for(let j=0;j<15;j++){
  const x=-13.42+1.797*j,d=3.58-.124*Math.abs(x-5.897)
  g.box(x,3.887,.817+d*.5,.071,.065,d,iron)
  for(let k=0;k<4;k++)g.pillar(x,.884+d*k/4,3.828,.031,.052,cream,.052,8,14)
 }
 g.surface('wood',()=>{
  g.box(-.11,1.061,1.625,2.51,.109,.927,0xc99158)
  for(const t of pair)g.box(t*.981,.669,1.625,.121,.699,.857,0xa0734a)
  for(const k of [-1,0,1])g.box(.684*k,1.134,1.617,.418,.042,.266,0xe1dccf)
 })
 for(const x of [-4.291,8.587]){
  g.box(x,.887,1.791,.306,1.094,.221,0xe6ded0)
  g.box(x,1.482,1.794,.414,.313,.077,0x202120)
  g.panel(x,1.498,1.836,.355,.236,0x678494,13)
 }
}
function inlay(g,x,y,z,w,d,c){
 const a=x-.5*w,b=x+.5*w,u=z-.5*d,v=z+.5*d
 g.quad([a,y,v],[b,y,v],[b,y,u],[a,y,u],c)
}
export function gateDetail(g){
 // The cast panels form a nearly flush walkable strip below the portal.
 g.surface('paving',()=>{
  g.box(0,.062,6.474,4.318,.121,7.211,0x85715d)
  g.box(0,.103,6.474,4.232,.049,7.119,0x60513f)
 })
 g.surface('metal',()=>{
  for(let i=0;i<8;i++)for(let j=-3;j<=3;j++){
   const x=j*.591,z=3.384+i*.877
   g.box(x,.134,z,.567,.012,.856,0x907658)
   for(const s of pair)inlay(g,x+s*.236,.145,z,.015,.744,0xb39a75)
   for(let k=0;k<4;k++){
    const a=i*7+j+k*3,b=.13+.085*cos(a*3.156)
    inlay(g,x-.173+.089*k,.148,z+.048*sin(a),.069,.166+b,0x615440)
    inlay(g,x-.173+.089*k,.154,z+.048*sin(a),.057,.119+b,0xb59d77)
   }
  }
  for(const s of pair){
   const x=s*3.65
   for(const d of [3.29,7,10.82]){
    for(const h of [.222,.268,1.291,1.474])g.box(x,h,d,.369,.032,.369,0x82786c)
    for(const X of [-.091,0,.091])g.panel(x+X,.829,d+.158,.039,.757,0x70685c)
    g.pillar(x,d,1.741,.031,.118,0x68584a)
   }
   for(const h of [.287,.413,3.33,5.764])g.box(s*5.53,h,7,.308,.049,.315,0x6c5a48)
  }
 })
 for(const s of pair){
  const x=s*2.842
  for(const y of [1.818,4.039,5.163,6.461])g.box(x,y,0,.518,.048,.491,brass)
  for(let k=0;k<10;k++){
   const y=7.644+k*.148
   g.pillar(x,0,y,.039,.229,0x9b4332,.229,16)
  }
  for(const a of [0,PI])g.local(s*4.142,0,a,()=>{
   for(const y of [4.59,5.391])lintel(g,0,y,.216,2.154,.467)
   g.box(0,6.043,.096,2.27,.364,.131,0x234554)
   for(let i=-6;i<=6;i++)g.box(i*.166,6.044,.171,.04,.39,.074,0x744025)
  })
 }
 for(const y of [4.587,6.72])lintel(g,0,y,.256,5.211,.479)
 for(let k=-9;k<=9;k++){
  const x=k*.283
  g.box(x,7.241,.566,.133,.145,.466,0x492820)
  g.box(x,7.237,.802,.082,.08,.057,0xcc9c5e)
 }
}
// Faceted silk lanterns hang below the sagging wire. Slim piping follows
// every other gore so the silhouette stays smooth when viewed from below.
export function festivalLantern(g,x,y,z,r,c){
 const scale=r/.241,anchor=y+.403*scale,bronze=0xa67944,vermilion=0xb33221
 const {PI,sin,cos}=Math
 const hoop=(i,u,r,d=0)=>[x+scale*(r+d)*sin(PI*i/6),y+scale*u,z+scale*(r+d)*cos(PI*i/6)]
 g.pillar(x,z,anchor-.179*scale,.179*scale,.011,iron)
 const profile=[[-.216,.115],[-.172,.185],[-.088,.229],[0,.241],[.088,.229],[.172,.185],[.216,.115]]
 for(let j=0;j<6;j++)for(let k=0;k<12;k++){
  const a=profile[j],b=profile[j+1]
  g.quad(hoop(k,...a),hoop(k+1,...a),hoop(k+1,...b),hoop(k,...b),c,14)
  if(k%2===0)g.quad(hoop(k,...a,.002),hoop(k+.074,...a,.002),hoop(k+.074,...b,.002),hoop(k,...b,.002),0xf9ad4c)
 }
 for(const u of [-.674,-.187])g.pillar(x,z,anchor+u*scale,.055*scale,.119*scale,0xd29c46,.119*scale,12)
 for(let i=0;i<12;i++)g.triangle([x,anchor-.673*scale,z],hoop(i,-.271,.119),hoop(i+1,-.271,.119),0xc88230)
 g.pillar(x,z,anchor-.712*scale,.041*scale,.027*scale,bronze)
 g.pillar(x,z,anchor-.866*scale,.154*scale,.045*scale,vermilion,.024*scale)
}
