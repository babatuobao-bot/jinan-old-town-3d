// Local dimensions in metres. The OSM features and the photographs used to
// choose individual roof forms are listed in audit/pavilions.md.
const {PI,cos,sin,tan}=Math
const vermilion=0xa83922, oxblood=0x692c25, iron=0x383a36, dark=0x45342b, mint=0x398c86
const granite=0xaaa190, limestone=0xd9d0bb, chalk=0xf2e9d2, brass=0xd4a654
const tile=0x777773, glazed=0x388373, bamboo=0x245749, walnut=0x643a29
const sides=[-1,1]

function terrace(g,w,d,h){
 g.box(0,(h-.1)/2,0,w-.19,h-.1,d-.19,granite,2)
 g.box(0,h-.065,0,w,.13,d,limestone,7)
}
function column(g,x,z,y,h,r,c){
 g.box(x,y+.081,z,r*3,.162,r*3,granite,2,r*2.67,r*2.67)
 g.pillar(x,z,y+.15,.152,r*1.36,limestone,r)
 g.pillar(x,z,y+.3,h-.3,r,c,r*.91,10)
 g.pillar(x,z,y+h-.36,.048,r*1.04,brass)
}
function bench(g,y,z,w,c,screen=false){
 g.box(0,y+.435,z,w,.105,.4,c)
 for(const k of sides)g.box(k*w*.32,y+.205,z,.14,.405,.28,c)
 if(screen){
  g.box(0,y+.885,z+.146,w,.086,.107,c)
  const count=Math.ceil(w/.22)
  for(let k=1;k<count;k++){
   const x=(k/count-.5)*w
   g.quad([x-.024,y+.48,z-.01],[x+.024,y+.48,z-.01],[x+.024,y+.853,z+.146],[x-.024,y+.853,z+.146],c)
  }
 }
}
function fascia(g,y,z,w,wood){
 g.box(0,y-.44,z,w,.32,.24,0xfff5d5,4)
 g.box(0,y-.625,z,w,.065,.28,wood)
 g.box(0,y-.257,z,w,.073,.29,brass,13)
}
// One side of a pitched tile surface. Its hip lines meet the neighbouring
// faces exactly. The return under the eave stays open between the columns.
function pitch(g,w,d,u,v,y,h,lift,color,finish,windbell=false){
 const point=(x,t,dy=0)=>[
  (w+(u-w)*t)*x, y+h*(.32*t+.68*t*t)+lift*Math.abs(x)**5*(1-t)**2+dy, d+(v-d)*t]
 const nx=w>7?18:10, nz=5
 for(let i=0;i<nx;i++){
  const a=2*i/nx-1,b=2*(i+1)/nx-1
  for(let j=0;j<nz;j++){
   const l=j/nz,r=(j+1)/nz
   g.quad(point(a,l),point(b,l),point(b,r),point(a,r),color,1,i/nx,l,(i+1)/nx,r)
  }
  const strip=(lo,hi,c,t)=>g.quad(point(a,0,lo),point(b,0,lo),point(b,0,hi),point(a,0,hi),c,t,i/nx,0,(i+1)/nx,1)
  strip(-.085,0,finish,0)
  strip(-.134,-.085,limestone,13)
  strip(-.277,-.134,chalk,5)
  const back=x=>[x*w*.62,y-.277,d*.62]
  g.quad(point(b,0,-.277),point(a,0,-.277),back(a),back(b),walnut,5)
  if(i%2===1){
   const mid=(a+b)/2,p=point(mid,0,-.288),q=back(mid)
   g.quad([p[0]-.04,p[1],p[2]],[p[0]+.04,p[1],p[2]],[q[0]+.04,q[1]-.033,q[2]],[q[0]-.04,q[1]-.033,q[2]],brass)
  }
 }
 for(let j=0;j<nz;j++){
  const a=j/nz,b=(j+1)/nz,A=point(1,a,.134),B=point(1,b,.134)
  const hi=([x,yy,z])=>[x+.081,yy,z-.078],lo=([x,yy,z])=>[x-.081,yy,z+.078]
  g.quad(lo(A),hi(A),hi(B),lo(B),finish)
  for(const edge of [hi,lo])g.quad(point(1,a,-.032),edge(A),edge(B),point(1,b,-.032),finish)
 }
 g.box(w,y+lift+.146,d,.165,.3,.19,finish,0,.084,.104)
 if(windbell){
  g.pillar(w,d,y+lift-.54,.38,.023,dark)
  g.pillar(w,d,y+lift-.74,.24,.139,brass,.062)
  g.pillar(w,d,y+lift-.94,.22,.025,iron)
  g.box(w,y+lift-.98,d,.097,.126,.04,brass)
 }
}
function canopy(g,n,y,r,top,h,lift,color=tile){
 const t=tan(PI/n)
 g.around(n,()=>pitch(g,r*t,r,top*t,top,y,h,lift,color,iron))
}
// The bridge pavilions use six-sided plinths. A roof over a square room
// uses the same apothem at each side, preserving the corner orientation.
function pointed(g,{n=6,r,base,y,height,lift=.56,wood=vermilion,open=[0],tier=false,
   rail='bench',crown=.69,finish=iron,posts=1,overhang=1.12,margin=.48}){
 const a=r-overhang,s=tan(PI/n),radius=r>=4?.182:.13,outer=a+margin
 g.around(n,i=>{
  for(const [x,h,j,k] of [[outer-.11,base-.12,0,2],[outer,.14,base-.14,0]]){
   g.quad([-x*s,j,x],[x*s,j,x],[x*s,j+h,x],[-x*s,j+h,x],k?granite:limestone,k)
  }
  const b=outer*s
  g.triangle([-b,base,outer],[b,base,outer],[0,base,0],limestone)
  // Underside of the central opening.
  g.triangle([-.63*r*s,y-.273,.63*r],[.63*r*s,y-.273,.63*r],[0,y-.273,0],wood)
  const span=2*a*s/posts
  for(let j=0;j<posts;j++){
   const x=span*j-a*s
   column(g,x,a,base,y-base-.265,radius,wood)
   g.corbel(x,y-.19,a,wood===limestone?limestone:mint,wood,.48)
   if(!open.includes(i)||Math.abs(j-(posts-1)/2)>.1){
    g.local(x+span/2,a,0,()=>{
     if(rail==='stone')g.rail(0,base,.222,span,limestone,true)
     else bench(g,base,0,span,rail==='grey'?granite:wood,rail==='screen')
    })
   }
  }
  fascia(g,y,a,2*a*s,wood)
 })
 if(tier){
  const high=y+1.75
  canopy(g,n,y,r,r*.409,.985,lift*.85)
  g.around(n,()=>{
   g.box(0,y+1.063,r*.42,r*.85*s,.915,.15,wood===limestone?limestone:chalk,wood===limestone?0:4)
   g.box(r*.42*s,y+1.031,r*.42,.18,1.022,.18,wood)
  })
  y=high;r*=.724
 }
 canopy(g,n,y,r,.079,height-y-crown,lift)
 g.cap(height-crown,crown/1.92,finish)
}
// Two intersecting gable roofs occur at Youran and Mingchang. The rounded
// crown in the other variant replaces the straight ridge of a hip-and-gable.
function hallRoof(g,w,d,y,h,{cross=false,rounded=false,color=tile,lift=.42,windbell=false}={}){
 const v=d*.48,u=cross?v:w*.787,hip=h*.31,dy=y+hip,finish=color===glazed?0x24564d:iron
 g.around(4,i=>pitch(g,i%2?d:w,i%2?w:d,i%2?v:u,i%2?u:v,y,hip,lift,color,finish,windbell))
 g.box(0,y-.199,0,w*1.255,.156,d*1.255,dark,5)
 const half=cross?w*.799:u
 const ridge=y+h
 const crown=rounded?[[0,0],[.25,.148],[.52,.434],[.82,.893],[.925,.986],[1,1]]:
  [[0,0],[.23,.152],[.53,.427],[.814,.764],[1,1]]
 g.around(cross?4:2,i=>{
  const surface=([t,k],side,drop=0)=>[side*half,dy+(h-hip)*k+drop,v*(1-t)]
  for(let j=1;j<crown.length;j++){
   const a=crown[j-1],b=crown[j]
   g.quad(surface(a,-1),surface(a,1),surface(b,1),surface(b,-1),color,1,0,a[0],1,b[0])
   for(const s of sides){
    const x=half*s
    g.quad(surface(a,s),surface(b,s),surface(b,s,-.19),surface(a,s,-.19),finish)
    const f=[x*.952,dy-.022,0]
    const inset=p=>[x*.952,p[1],p[2]]
    g.triangle(f,inset(surface(a,s)),inset(surface(b,s)),oxblood)
    if(cross&&j===1)g.quad([x,dy-.183,v],[x,dy,v],[s*u,dy,v],[s*u,dy-.183,v],finish)
   }
  }
  if(!rounded){
   if(i<(cross?2:1))g.box(0,ridge+.062,0,half*2+.26,.164,.223,finish)
   g.box(half,ridge+.175,0,.32,.35,.253,finish,0,.19,.16)
  }
 })
}
// Walkable open bays. The inner lattice panels are only used where a room
// is documented. Counts refer to the spaces between adjacent posts.
function bays(g,w,d,y,top,n,m,wood,{room=false,bambooWork=false,rails=false,entry=[0,2],balcony=false}={}){
 g.around(4,i=>{
  const z=(i%2?w:d)/2,l=i%2?d:w,num=i%2?m:n,span=l/num
  fascia(g,top,z,l,wood)
  for(let j=0;j<num;j++){
   const x=j*span-l/2,center=x+.5*span
   column(g,x,z,y,top-y-.234,room?.159:.135,wood)
   if(bambooWork)g.pillar(x,z,y+.224,.905,.144,bamboo)
   g.corbel(x,top-.227,z,bambooWork?bamboo:mint,wood,.52)
   const gap=entry.includes(i)&&Math.abs(center)<.176
   if(room){
    g.box(center,y+(top-y-.35)*.5,z-.94,span,top-y-.35,.172,oxblood)
    g.panel(center,(top+y-.511)*.5,z-.84,span-.199,top-y-.849,chalk,gap?3:6)
    g.box(x,y+(top-y)*.5,z-.94,.24,top-y,.24,wood)
   }
   if(!gap){
    if(rails)g.rail(center,y,z,span,wood)
    else if(!room&&!balcony)g.local(center,z,0,()=>bench(g,y,0,span,bambooWork?bamboo:wood,bambooWork))
   }
  }
 })
}
function gardenHall(g,w,d,base,top,height,wood,n,options={}){
 terrace(g,w+.94,d+.93,base)
 bays(g,w,d,base,top,n,options.sideBays||1,wood,options)
 hallRoof(g,w/2+1.15,d/2+1.15,top,height-top-(options.rounded?0:.35),options)
 if(base>.39)g.stairs(0,d/2+.45,0,Math.min(3,w/n),base,1.035,Math.ceil(base/.16))
}

function huanbo(g){
 pointed(g,{n:4,r:5.36,base:.91,y:5.13,height:10.95,open:[0,1,2,3],posts:3,crown:.95,lift:.79,overhang:1.05})
 g.around(4,()=>g.stairs(0,4.74,0,2.84,.91,1.43,6))
 // Stone tablet on the island.
 g.box(0,1.046,0,1.58,.28,.78,granite,2)
 g.box(0,2.219,0,1.14,2.098,.34,0x847e72)
 g.box(0,3.339,0,1.19,.165,.39,granite,0,.97,.36)
}
function twin(g){
 // The west shore footprint has an offset gallery and two square bays.
 g.local(-1.89,7.93,PI/2,()=>{
  terrace(g,24.25,4.07,.42)
  bays(g,23.21,3.01,.42,3.52,7,1,walnut,{entry:[1,3]})
  hallRoof(g,12.4,2.08,3.52,1.04,{rounded:true,lift:.122})
 })
 g.local(-1.89,-4.811,0,()=>terrace(g,3.649,1.956,.511))
 g.local(1.59,-8.227,0,()=>terrace(g,1.755,4.38,.592))
 for(const x of [-1.48,4.65]){
  g.local(x,-8.196,.085,()=>{
   pointed(g,{n:4,r:3.07,base:.62,y:4.04,height:7.27,open:x<0?[0,1]:[0,3],wood:walnut,rail:'screen',overhang:.82,lift:.614})
   if(x>0)g.stairs(0,2.632,0,2.36,.62,.92,4)
  })
 }
}
function drum(g){
 terrace(g,15.58,15.891,1.316)
 g.stairs(0,7.87,0,4.36,1.316,2.417,8)
 g.around(4,i=>{
  if(i===0){
   for(const k of sides)g.rail(k*4.907,1.316,7.61,5.28,limestone,true)
  }else g.rail(0,1.316,7.562,15.08,limestone,true)
 })
 bays(g,8.87,8.87,1.316,5.963,3,3,oxblood,{entry:[0,1,2,3],rails:true})
 canopy(g,4,5.963,6.13,3.428,1.4,.694)
 g.box(0,7.274,0,6.98,1.879,6.98,0xfff6dc,4)
 g.around(4,()=>{
  for(const x of [-3.475,-1.156,1.156])column(g,x,3.475,6.794,1.66,.15,oxblood)
  fascia(g,8.499,3.519,6.89,oxblood)
 })
 hallRoof(g,4.852,4.852,8.505,2.626,{cross:true,lift:.71})
 g.cap(11.228,.412,brass)
 g.box(0,5.091,0,8.83,.47,.495,walnut)
 g.pillar(0,0,4.21,.74,.162,iron)
 // Profiles of the Mingchang bell. Heights span 2.4 m, lower diameter 1.8 m.
 const bronze=0x72502d
 const profile=[[0,.90],[.112,.9],[.199,.842],[1.649,.733],[1.928,.644],[2.063,.531],[2.126,.133],[2.4,.14]]
 for(let i=1;i<profile.length;i++){
  const [dy,r]=profile[i-1],[hi,R]=profile[i]
  g.pillar(0,0,1.972+dy,hi-dy,r,bronze,R,24)
 }
 for(const [dy,r] of [[.232,.864],[1.432,.767],[1.504,.761],[1.801,.733]])g.pillar(0,0,1.972+dy,.044,r,0xb58145,r,24)
 g.pillar(0,0,2.987,.145,.803,vermilion,.794,24)
 g.around(8,()=>{for(let i=0;i<3;i++)g.box(0,3.163+i*.076,.777,.243,.039,.035,brass)})
}
function huibo(g){
 terrace(g,27.95,17.56,.724)
 g.stairs(0,8.763,0,3.54,.724,1.352,5)
 for(const upper of [false,true]){
  const y=upper?6.201:.724,w=upper?20.43:24.93,d=upper?9.73:14.21,top=upper?9.885:4.756
  if(upper){
   g.box(0,5.473,0,w+.204,1.073,d+.217,oxblood)
   g.box(0,5.903,0,w+2.337,.218,d+2.184,vermilion)
   g.box(0,6.106,0,w+2.352,.19,d+2.207,chalk)
  }
  bays(g,w,d,y,top,7,4,vermilion,{room:true,entry:upper?[]:[0,2]})
  if(!upper){
   g.around(4,i=>pitch(g,i%2?8.759:13.99,i%2?13.99:8.759,i%2?4.65:9.962,i%2?9.962:4.65,top,1.012,.411,glazed,0x235e54,true))
  }else{
   g.around(4,i=>g.rail(0,y,i%2?11.156:5.749,i%2?11.503:22.414,vermilion))
   hallRoof(g,12.68,7.024,top,3.365,{color:glazed,lift:.561,windbell:true})
  }
 }
}
// The stone paifang has a single through column at each side of a bay.
// Low relief bands wind around each column and end in a projecting head.
function dragon(g,x,top){
 g.local(x,0,0,()=>{
  g.box(0,.128,0,1.349,.256,2.376,granite,2)
  g.box(0,.358,0,1.15,.246,2.169,limestone,0,1.05,1.951)
  g.box(0,1.293,0,.692,1.655,1.388,granite,2)
  g.box(0,2.222,0,.886,.277,1.544,limestone)
  for(const s of sides){
   for(const [r,h,z] of [[.448,1.26,.716],[.302,1.88,.671]]){
    for(let j=0;j<14;j++){
     const at=(i,w,f)=>[w,h+sin(i*PI/7)*r*f,s*z+r*f*cos(i*PI/7)]
     g.quad(at(j,-.293,1),at(j+1,-.293,1),at(j+1,.293,1),at(j,.293,1),limestone)
     for(const side of sides){
      g.triangle(at(j,side*.293,0),at(j,side*.293,1),at(j+1,side*.293,1),granite)
      g.triangle(at(j,side*.313,0),at(j,side*.313,.82),at(j+1,side*.313,.82),limestone)
     }
    }
   }
  }
  const ash=0x757268
  g.pillar(0,0,2.32,top-2.32,.327,ash,.327,16)
  g.around(16,i=>g.triangle([0,top,0],[0,top,.327],[.327*sin(PI/8),top,.327*cos(PI/8)],ash))
  const bead=(i,a)=>{
   const theta=i*PI/9,r=.318+.112*cos(a)
   return [sin(theta)*r,2.549+(top-4.21)*i/36+.135*sin(a),cos(theta)*r]
  }
  for(let i=0;i<36;i++)for(let j=-3;j<3;j++){
   const a=j*PI/5,b=(j+1)*PI/5
   g.quad(bead(i,a),bead(i,b),bead(i+1,b),bead(i+1,a),j===0&&i%2===0?0x958d7b:0x645f54)
  }
  const h=top-1.69
  g.box(0,h,.32,.448,.365,.414,ash,0,.356,.32)
  g.box(0,h-.097,.559,.312,.166,.192,ash)
  for(const dir of sides){
   g.box(.151*dir,h+.201,.338,.112,.242,.106,ash,0,.041,.048)
   g.box(.134*dir,h+.026,.54,.087,.046,.057,iron)
  }
 })
}
// Short polylines form the gold right-to-left characters on the red tablet.
function lettering(g){
 const glyphs=[
  [[1,1,3,2],[.6,4.5,2.2,5.5],[1,10,2.8,6.8],[3.8,.7,10.3,.7],[4,2.2,10,2.2,10,4.4,4,4.4,4,2.2],[6,.7,6,4.4],[8,.7,8,4.4],[4.5,5.4,9.5,5.4,9.5,8.2,4.5,8.2,4.5,5.4],[4.5,6.8,9.5,6.8],[3.4,9.4,10.6,9.4],[7,8.3,7,11.3]],
  [[.5,3.3,10.5,3.3],[4.5,.5,3.9,5.4,2.9,8.3,.7,10.5],[6,3.8,5.9,9.8,6.6,10.6,10,10.6,10.6,8.5],[9.5,4.7,7.5,6.9,3.5,9.7],[7.2,.6,8.9,2.1]],
  [[1.1,1.3,9.9,1.3],[5.3,1.4,3.2,10],[1.5,5,8.4,5,8.2,10],[.4,10,10.6,10]]
 ]
 glyphs.forEach((lines,k)=>{
  for(const line of lines)for(let i=2;i<line.length;i+=2){
   const [x,y,X,Y]=line.slice(i-2,i+2),f=Math.hypot(x-X,y-Y),a=.032*(y-Y)/f,b=.032*(X-x)/f
   const p=(u,v,s)=>[(k-1)*1.016+(u-5.5)*.061+s*a,6.036+(.346-v*.06)+s*b,.375]
   g.quad(p(x,y,1),p(x,y,-1),p(X,Y,-1),p(X,Y,1),brass,13)
  }
 })
}
function jiulong(g){
 for(const s of sides){
  dragon(g,s*2.465,9.26)
  dragon(g,s*5.633,7.545)
 }
 for(const x of [0,-4.049,4.049])g.local(x,0,0,()=>{
  const w=x?3.18:4.954,y=x?4.924:6.05
  g.box(0,y,0,w,.921,.582,0x933426)
  for(const sign of sides)g.box(0,y+.791*sign,0,w+.199,.636,.649,chalk,4)
  for(const sign of sides){
   g.box(sign*(w/2-.589),y,0,.626,.774,.607,brass,4)
   g.corbel(sign*(w/2-.605),y-1.084,-.147,vermilion,brass,.64)
  }
  if(x===0){
   g.box(0,y,0,3.081,.9,.688,brass)
   g.box(0,y,0,2.995,.847,.728,0xaa3420)
   lettering(g)
  }else g.box(0,y,0,1.21,.691,.634,0xffe5c5,4)
  hallRoof(g,w*.432,.947,y+1.321,.47,{rounded:true,lift:.193})
 })
}

// Circular stone memorial. Successive rings describe the two sets of
// cornices, the open drum, and the rising meridians of the upper dome.
function wusan(g){
 const stone=0xbdb6a8,stoneLight=0xd5cfc0
 const ring=(y,h,r,c,upper=r)=>g.pillar(0,0,y,h,r,c,upper,36)
 function disk(y,r,c){
  const phi=PI/18
  g.around(36,()=>g.triangle([0,y,0],[0,y,r],[r*sin(phi),y,r*cos(phi)],c))
 }
 const foundation=[[0,.171,4.28],[.171,.15,3.863],[.321,.184,2.849]]
 for(const [y,h,r] of foundation){
  ring(y,h,r,stone)
  disk(y+h,r,stoneLight)
 }
 g.around(8,()=>{
  const z=2.39
  g.box(0,.632,z,.719,.254,.604,stone)
  g.box(0,.849,z,.642,.18,.598,stone,0,.54,.476)
  g.box(0,2.463,z,.539,3.079,.474,stoneLight)
  g.box(0,4.061,z,.64,.145,.578,stone)
  g.box(0,4.177,z,.821,.122,.666,stoneLight)
  g.box(0,4.955,2.489,.219,1.149,.222,stoneLight)
  g.pillar(0,1.798,5.847,1.092,.145,stoneLight,.145,12)
  g.pillar(0,1.798,6.893,.117,.179,stone)
 })
 g.around(4,()=>{
  for(const x of [-.748,.748])g.box(x,.368,3.348,.143,.394,.309,stone)
  g.box(0,.615,3.348,2.022,.155,.467,stoneLight)
 })
 disk(4.189,2.644,stone)
 for(const [y,h,r,R,c] of [
  [4.17,.173,2.649,2.86,stone],[4.343,.219,2.86,2.86,stoneLight],
  [4.562,.968,2.524,2.524,stone],[5.53,.147,2.533,2.689,stoneLight],
  [5.677,.187,2.698,2.698,stoneLight],[6.91,.157,2.051,2.183,stone],
  [7.067,.243,2.193,2.193,stoneLight]
 ])ring(y,h,r,c,R)
 disk(5.864,2.698,stoneLight)
 disk(6.919,2.06,stone)
 disk(7.302,2.193,stone)
 g.around(16,()=>{
  for(let j=0;j<7;j++){
   const edge=(k,a,r=1)=>{
    const phi=k*(PI*.481/7),d=1.852*cos(phi)*r
    return [d*sin(a),7.302+.871*sin(phi),d*cos(a)]
   }
   g.quad(edge(j,0),edge(j,PI/8),edge(j+1,PI/8),edge(j+1,0),stoneLight)
   g.quad(edge(j,0,1.024),edge(j,.033,1.024),edge(j+1,.033,1.024),edge(j+1,0,1.024),granite)
  }
 })
 ring(8.156,.057,.148,stone)
 disk(8.213,.148,stoneLight)
}

function pavilion(label,x,z,angle,w,d,height,description,build,remove=[]){
 return {label,x,z,angle,regions:[[-w,-d,w,d]],height,description,build,remove}
}
export const pavilions={
 wusan:pavilion('五三亭',-734.82,815.41,-.018,4.326,4.326,8.213,'趵突泉五三纪念园内的圆亭，八根石方柱承托双层穹顶。',wusan),
 huanbo:pavilion('环波亭',-107.44,-524.91,.108,5.56,5.56,10.95,'湖心岛上的大方亭，亭中有刻着苏辙诗作的石碑。',huanbo),
 tianxin:pavilion('天心水面亭',250.6,-479.63,1.67,4.35,4.35,7.84,'秋柳诗社以北，一座六角攒尖亭立在湖面的石台上。',g=>{
  pointed(g,{r:3.558,base:1.126,y:4.525,height:7.84,lift:.739,wood:dark,margin:1.014,rail:'stone',crown:.801})
 }),
 jiuqu:pavilion('九曲亭',-389.56,-412.94,.535,4.49,4.49,8.52,'顺着曲桥走进湖中，朱柱与六角飞檐映在荷池里。',g=>{
  pointed(g,{r:3.931,base:.799,y:4.551,height:8.52,lift:.393,margin:.899,rail:'stone',crown:.565})
 }),
 canglang:pavilion('小沧浪亭',-368.98,-741.96,.09,7.71,5.24,6.85,'铁公祠畔的临水亭堂，卷棚青瓦下设有墙窗和外廊。',g=>{
  gardenHall(g,13.02,8.162,.605,4.427,6.85,vermilion,5,{sideBays:3,room:true,rails:true,rounded:true})
 }),
 yuexia:pavilion('月下亭',263.42,-802.33,-.021,3.47,3.47,7.22,'南北两段石桥在亭下相接，从朱柱之间可以望见对岸。',g=>{
  pointed(g,{r:3.197,base:.773,y:4.315,height:7.22,lift:.414,margin:.462,open:[0,3],rail:'grey',crown:.54})
 }),
 yigan:pavilion('一竿亭',649.65,-668.27,.152,6.21,3.75,5.44,'超然楼北的竹港清风，深绿色横枋下排着临水长凳。',g=>{
  gardenHall(g,9.85,5.056,.304,3.86,5.44,0xd6bc84,3,{bambooWork:true,rounded:true,entry:[0,1,3],lift:.223})
 }),
 jiunv:pavilion('九女亭',776.56,849.62,.305,3.25,3.25,8.079,'护城河北岸，石台托起四根深色木柱和两重青瓦飞檐。',g=>{
  pointed(g,{n:4,r:2.916,base:.89,y:4.038,height:8.079,lift:.737,wood:0x412529,open:[2],tier:true,rail:'screen',crown:.669,finish:brass,overhang:.942})
  g.local(0,0,PI,()=>g.stairs(0,2.425,0,1.904,.89,1.47,6))
 }),
 tingxian:pavilion('听仙亭',544.5,888.16,.166,3.42,3.42,6.265,'临护城河的六角小亭，木栏沿亭柱转折。',g=>{
  pointed(g,{r:2.961,base:.332,y:3.529,height:6.265,lift:.392,wood:oxblood,open:[0,3],rail:'screen',overhang:.952,crown:.518})
 }),
 yuanyang:{...pavilion('鸳鸯亭',-662.05,-530.42,-.41,8.19,20.93,7.27,'湖西岸两座相接的方亭，南侧连着一段狭长的游廊。',twin,[577161538]),
  regions:[[-4.88,-11.96,8.26,-4.1],[-4.2,-4.2,.49,20.93]]},
 huibo:pavilion('汇波楼',519.45,-842.61,-.304,14.1,8.89,13.6,'北水门上的两层城楼，七间朱柱回廊，上覆绿瓦，檐角下悬着风铃。',huibo,[577934774]),
 mingchang:pavilion('明昌钟亭',488.67,-796.24,.052,8.219,8.415,12.01904,'晏公台上的重檐十字歇山亭，正中悬有金代明昌铁钟。',drum,[577934772]),
 shuixiang:pavilion('水香亭',444.36,-503.16,.046,5.06,3.96,5.33,'临水的卷棚亭，檐下四面通风。',g=>{
  gardenHall(g,7.588,5.516,.411,3.776,5.33,dark,3,{rounded:true,lift:.384})
 }),
 huishan:pavilion('灰山亭',562.16,-328.28,.144,3.657,3.657,8.653,'明湖南岸，灰白色双檐方亭的上檐高高挑起。',g=>{
  pointed(g,{n:4,r:3.512,base:.453,y:3.844,height:8.653,lift:.748,wood:limestone,open:[0,1,2,3],tier:true,crown:.817,finish:limestone,overhang:1.094})
 }),
 youran:pavilion('悠然亭',497.93,-318.2,.061,5.61,5.61,6.643,'青瓦屋顶上，两道相交的屋脊向四面伸出。',g=>{
  gardenHall(g,8.184,8.184,.617,4.116,6.643,limestone,3,{cross:true,sideBays:3,entry:[0,1,2,3],lift:.53})
 }),
 haoran:pavilion('浩然亭',-184.86,-319.28,.264,3.01,3.01,6.262,'遐园假山上的六角小亭，朱柱下承石座。',g=>{
  pointed(g,{r:2.521,base:.971,y:4.158,height:6.262,lift:.356,wood:oxblood,open:[0,2,4],overhang:.782,crown:.412})
  g.stairs(0,2.139,0,1.596,.971,1.486,6)
 }),
 jiulong:pavilion('九龙牌坊',-932.83,658,-.024,6.437,1.356,9.26,'五龙潭南门前的四柱三间石坊，盘龙柱之间是青绿彩枋和红底金字。',jiulong),
 yuhan:pavilion('玉涵亭',-486.86,-323.16,.134,6.037,3.93,5.631,'稼轩祠西的长亭，青瓦下设通透的彩绘梁架。',g=>{
  gardenHall(g,9.48,5.439,.329,3.891,5.631,dark,3,{rounded:true,lift:.259,entry:[0,1,2,3]})
 })
}
