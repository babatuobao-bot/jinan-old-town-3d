// Each entry below is located independently. Coordinates and lengths are metres.
// Existing pool polygons stay on the map. Only missing basins supply a water mask.
import {huichi,huichiSurface,huichiInscription} from './huichi.js'
import {karst,foliage} from './wulong-park.js'
const {sin,cos,PI,hypot,atan2}=Math
const cut=0x999688,edge=0xd0caba,stone=0x77746a,moss=0x64694c,light=0xe7e0ca
const signs=[-1,1], slots=[8,9,10,11,15], hues=[0xa7a296,0x96948b,0x858175,0xc3b8a7,0x8e8678]
const plaques=[]
export function fountainAtlas(source,night){
 const c=document.createElement('canvas')
 c.width=c.height=source.image.width
 const ctx=c.getContext('2d')
 ctx.drawImage(source.image,0,0)
 ctx.scale(c.width/2048,c.height/2048)
 huichiSurface(ctx,night)
 plaques.forEach(({label,vertical,red},i)=>{
  const k=slots[i>>4]
  const x=(k%4)*512+(i%4)*128,y=(k>>2)*512+((i%16)>>2)*128
  ctx.save();ctx.translate(x,y)
  if(label==='灰池泉'){huichiInscription(ctx,night);ctx.restore();return}
  ctx.fillStyle=night?'#100e0c':'#b6b4ab'
  ctx.fillRect(0,0,128,128)
  ctx.font='bold 38px KaiTi,STKaiti,serif'
  ctx.textAlign='center';ctx.textBaseline='middle'
  ctx.fillStyle=night?'#171308':red?'#a03925':'#224e4d'
  if(vertical){
   ctx.scale(2.64,.83)
   for(let j=0;j<label.length;j++)ctx.fillText(label[j],24,27+99*j/(label.length-1))
  }else{
   ctx.scale(1,2.56);ctx.fillText(label,64,25,106)
  }
  ctx.restore()
 })
 const tex=new source.constructor(c)
 tex.colorSpace=source.colorSpace;tex.anisotropy=4
 return tex
}
function sign(g,i,x,y,z,w,h,a=0){
 const t=slots[i>>4],l=(i%4)*.25,b=.75-((i%16)>>2)*.25
 g.local(x,z,a,()=>{
  g.box(0,y,0,w+.052,h+.054,.079,stone)
  g.quad([-w/2,y-h/2,.047],[w/2,y-h/2,.047],[w/2,y+h/2,.047],[-w/2,y+h/2,.047],0xffffff,t,l,b,l+.25,b+.25)
 })
}
function ellipse(w,d,n,phase=0){
 return Array.from({length:n},(_,j)=>[w*.5*sin(phase+2*PI*j/n),d*.5*cos(phase+2*PI*j/n)])
}
function edges(p,fn){
 for(let i=0;i<p.length;i++){
  const [x,z]=p[i],[X,Z]=p[(i+1)%p.length]
  fn((x+X)/2,(z+Z)/2,hypot(X-x,Z-z),atan2(z-Z,X-x),i)
 }
}
function ledge(g,p,y,h,w,c){
 edges(p,(x,z,l,a)=>g.local(x,z,a,()=>g.box(0,y+h/2,0,l+w*.53,h,w,c,2)))
}
function postrail(g,w,y,thin=false){
 const n=Math.max(1,Math.round(w/1.534))
 for(let j=0;j<=n;j++){
  const x=w*(j/n-.5)
  g.box(x,y+.391,0,.178,.783,.178,edge)
  g.box(x,y+.826,0,.198,.101,.198,light,0,.141,.141)
  if(j===n)break
  const span=w/n
  for(const v of [.163,.624])g.box(x+span/2,y+v,0,span,.119,.137,light)
  if(!thin){
   g.box(x+span/2,y+.384,0,span-.1,.36,.091,edge)
   g.box(x+span/2,y+.384,0,span-.31,.244,.095,cut)
   g.box(x+span/2,y+.384,0,span-.38,.195,.101,edge)
  }
 }
}
function rock(g,x,z,w,h,d,c,k=1,y=0){
 const ring=(i,j)=>{
  const a=2*PI*i/7,r=[.83,1,.67][j]*(1+.19*sin(i*2+k*11))
  return [x+w*.5*(sin(a)*r+.103*j*sin(k)),y+h*[0,.56,1-.14*(1+cos(a+k))][j],z+d*.5*(cos(a)*r+.068*j*cos(k))]
 }
 for(let i=0;i<7;i++){
  const b=(i+1)%7
  for(let j=0;j<2;j++)g.quad(ring(i,j),ring(b,j),ring(b,j+1),ring(i,j+1),c,0)
  g.triangle(ring(i,2),ring(b,2),[x,y+h,z],c)
 }
}
function fern(g,x,z,y,r){
 for(let i=0;i<19;i++){
  const a=i*2.393,l=r*(.78+sin(11*i)*.23),s=sin(a),c=cos(a)
  g.triangle([x-l*c*.105,y,z+l*s*.105],[x+l*c*.105,y,z-l*s*.105],
   [x+s*l,y+l*(.8+.41*cos(i*12)),z+c*l],i%2?0x659737:0x46682a)
 }
}
function boulders(g,p,rand,r,plants=true){
 edges(p,(x,z,w,a)=>{
  const n=Math.ceil(w/r)
  for(let i=0;i<n;i++){
   const k=w*((i+.5)/n-.5),u=x+k*cos(a),v=z-k*sin(a)
   const h=r*(.368+.494*rand())
   rock(g,u,v,w/n*1.14+r*.35,h,w/n+r*.52,hues[Math.floor(rand()*5)],rand()*16)
   if(plants&&rand()>.69)fern(g,u,v,h*.831,r*(.18+rand()*.374))
  }
 })
}
// Two rows of transparent-looking vertical glints at the curtain edge. The
// water plane itself and moving spring bubbles belong to the scene renderer.
function weir(g,x,z,w,h,rand){
 g.local(x,z,PI,()=>{
  for(let j=0;j<2;j++){
   const y=h-j*(h-.18)*.482
   g.box(0,y/2,.298*j,w,y,.375,stone,2)
   for(let i=0;i<Math.ceil(w*16);i++){
    const a=-w*.5+rand()*w,r=.008+.025*rand()
    g.quad([a,y,.203+.298*j],[a+r,y,.203+.298*j],[a+r*.8,y*.54+.085,.322+.298*j],[a,y*.54+.085,.322+.298*j],i%4?0x99bec0:0xf7f8df)
   }
  }
 })
}
function arch(g,x,z,w,h,d,seed){
 for(let i=0;i<12;i++){
  const a=i*PI/11
  rock(g,x+cos(a)*w,z-.14*sin(a),w*.61,h*(i===0||i===11?.91:.571),d,hues[i%5],seed+i,.047+h*.68*sin(a))
 }
 for(const s of signs)rock(g,x+w*.91*s,z,w*.54,h*.72,d*.99,stone,seed+s)
 g.box(x,h*.395,z+.33*d,w*1.812,h*.79,.282,0x181e1d)
}
function head(g,x,y,z){
 rock(g,x,z,.81,.568,.601,stone,6,y-.188)
 for(const s of signs){
  rock(g,x+s*.353,z,.232,.228,.21,stone,s,y+.153)
  rock(g,x+s*.164,z-.223,.142,.101,.123,0x34312b,s,y+.116)
 }
 g.box(x,y-.026,z-.264,.357,.174,.235,0x252724)
 g.box(x,y+.08,z-.344,.233,.117,.163,cut)
 for(const s of signs)g.box(x+s*.143,y-.002,z-.379,.049,.143,.055,light,0,.086,.063)
}
function springRoof(g,y,r,top,h,green){
 g.roof(y,r,top,h,green?0x599477:0x6d6a62,green?0x415e50:0x454440,4,0,.458)
 if(top<.4)g.cap(y+h,.255,0x696258)
}
function pavilion(g,open){
 const a=open?2.36:2.26
 g.around(4,i=>{
  if(open){
   g.box(0,.343,2.001,5.42,.686,1.464,edge,7)
   if(i!==0)g.rail(0,.686,2.561,5.109,light,true)
  }
  g.pillar(a,a,open?.68:2.19,3.282,.125,0x792d21,.109,10)
  const y=open?3.88:5.374
  g.box(0,y-.12,a,a*2,.305,.215,light,4)
  g.corbel(a,y,a,0x4c7969,0xc5a858,.537)
 })
 springRoof(g,open?4.135:5.659,3.363,open?.896:.086,open?1.392:2.429,open)
}
function feature(g,o,p,rnd){
 const {id,plate}=o
 if(id===45){
  const row=[[-12,6.26],[-8,4.85],[-4,2.53],[0,3.01],[4,5.36],[8,6.7],[12,5.62],[15,4.37]]
  for(let j=0;j<row.length;j++){
   const [x,z]=row[j],h=3.2+rnd()*1.9
   rock(g,x,z+1.67,5.23,h,3.632,hues[j%5],j*7)
   fern(g,x,z+1.709,h*.956,1.693)
  }
  for(const [x,z,w,h] of [[-7,3.28,1.94,2.778],[.6,1.778,2.367,2.78],[9.61,5.17,1.686,2.531]])arch(g,x,z,w,h,1.63,x)
  head(g,.348,.882,2.021)
  rock(g,5.989,1.506,2.104,2.455,1.481,cut,7)
  g.local(8.27,-5.67,-.187,()=>postrail(g,10.969,.293,true))
 }else if(id===42){
  arch(g,.3,1.935,2.459,2.176,1.687,21)
  g.local(0,2.96,0,()=>{
   g.box(0,1.859,0,5.622,.7,5.232,stone,2)
   pavilion(g,false)
   g.around(4,()=>g.rail(0,2.212,2.289,4.601,edge,true))
  })
 }else if(id===44)pavilion(g,true)
 else if(id===46){
  for(let i=0;i<6;i++)rock(g,i*1.192-2.983,-1.836,1.863,1.167+.446*rnd(),1.396,hues[i%5],i*3)
 }else if(id===41||id===47)weir(g,0,id===41?-1.727:-4.027,id===41?3.602:6.81,.695,rnd)
 else if(id===55){
  for(let j=0;j<5;j++)rock(g,j*.947-1.96,1.826,1.206,.418+.241*rnd(),1.338,stone,j)
 }else if(id===84){
  for(let i=0;i<5;i++){
   const a=i*2*PI/5
   rock(g,.75*cos(a),.86*sin(a),1.212,1.973+rnd()*.836,1.337,i%2?0xa57642:0x90613e,i+2)
  }
  rock(g,0,0,1.766,2.877,1.676,0xad814f,7)
  for(let j=0;j<26;j++){
   const a=j*2*PI/26
   rock(g,cos(a)*1.995,sin(a)*1.873,1.19,.52+.12*sin(2*j),1.091,hues[(j+1)%5],j)
  }
  for(let j=0;j<41;j++){
   const a=j*2.4,r=1.15+.53*sin(j*2)
   rock(g,cos(a)*r,sin(a)*r,.66+.33*cos(a),.29+1.2*(1+sin(j*2.51))*.5,.73,hues[j%5],j)
  }
  for(let s=0;s<15;s++){
   const a=2*PI*s/15,rr=.96+rnd()*.19
   for(let j=0;j<5;j++){
    const v=(k,l)=>[rr*cos(a+l)*(.22+k*.287),2.89-.107*k*k,rr*sin(a+l)*(.22+k*.287)]
    g.quad(v(j,.019),v(j,.097),v(j+1,.097),v(j+1,.019),s%3?0xc6dad8:0xf1eee0)
   }
  }
 }else if(id===94){
  g.local(0,-1.186,PI,()=>arch(g,.48,0,1.735,2.868,1.862,4))
  rock(g,1.556,-1.077,1.172,2.402,1.079,cut,7)
  sign(g,plate,1.586,1.332,-.531,.491,1.389)
 }else if([88,117,118].includes(id)){
  const x=id===88?-.714:.638,z=id===88?1.502:-1.402
  g.local(x,z,0,()=>ledge(g,ellipse(1.122,1.122,8),0,.318,.195,stone))
 }else if(id===51){
  g.box(1.046,1.467,0,.343,2.934,4.276,0xd5c8b5)
  g.box(1.005,.358,0,.432,.716,4.354,cut,2)
  sign(g,plate,.833,1.487,-.52,1.091,.517,-PI/2)
 }else if(id===52){
  for(const s of signs){
   rock(g,0,s*1.742,1.079,1.64+s*.324,.843,cut,s)
   g.local(s*1.058,0,PI/2,()=>postrail(g,3.31,.109,true))
  }
 }else if(id===58){
  rock(g,1.806,-.578,1.078,1.85,.889,cut,4)
  sign(g,plate,1.87,1.01,-.126,.422,1.159)
 }else if(id===70){
  g.box(1.936,1.014,-1.982,.821,2.028,.346,cut,2)
  sign(g,plate,1.94,1.091,-1.782,.553,1.41)
 }else if(id===81)rock(g,-2.127,-3.804,1.822,2.855,1.793,cut,6)
 else if(id===97){
  for(let i=0;i<8;i++){
   const x=1.067*rnd()-.54,z=-5.156+1.254*rnd()
   rock(g,x,z,1.126,1.184*rnd()+.49,.864,hues[i%5],i)
   fern(g,x,z,.918,.727)
  }
 }
}
// Low covers and parapets are individually fitted to the well mouths.
function cover(g,r,y,color){
 for(let i=0;i<22;i++){
  const x=-r+(i+.5)*r/11,l=Math.sqrt(r*r-x*x)
  g.box(x,y,l*.5,r/11-.002,.042,l,color)
 }
 g.box(0,y+.02,.028,2.057*r,.056,.042,stone)
 g.box(0,y+.06,.729*r,.127,.035,.026,stone)
}
function grille(g,w,d,y){
 const c=0x484744
 for(const s of signs)g.box(s*w*.5,y,0,.043,.05,d,c)
 for(let i=0;i<=16;i++){
  g.box(0,y,(i/16-.5)*d,w,.021,.021,c)
  g.box((i/16-.5)*w,y+.018,0,.016,.019,d,c)
 }
}
function plant(g,x,z,y,r){
 g.pillar(x,z,y,.95*r,r*.69,0x9a6254,r,10)
 g.pillar(x,z,y+.84*r,.227*r,r*1.103,0x7e4a39,r*1.101,10)
 g.pillar(x,z,y+.89*r,.19*r,r*.89,0x423b2c,r*.89,10)
 fern(g,x,z,y+r,1.89*r)
}
function duibo(g){
 g.local(0,-3.764,0,()=>{
  g.box(0,.286,0,4.943,.572,4.428,cut,2)
  g.box(0,.597,0,4.997,.105,4.493,edge,7)
  g.around(4,i=>{
   g.pillar(1.93,1.93,.649,2.911,.108,0x32544e,.1,10)
   g.box(0,3.437,1.93,4.15,.22,.219,0x315453)
   g.box(0,3.324,1.93,3.64,.061,.232,0xbc9d6f)
   g.corbel(1.93,3.559,1.93,0x34565e,0xc5a858,.479)
   if(i%2)g.rail(0,.649,1.956,3.806,0xbdb9a9,true)
  })
  springRoof(g,3.71,2.788,.058,1.615,true)
 })
 rock(g,2.244,-1.58,.899,1.348,.578,stone,27)
}
function tiger(g,x,z,h,a){
 g.local(x,z,a,()=>{
  const bronze=0x997044
  for(let i=0;i<4;i++)rock(g,0,.134-i*.372,.629,.669,.704,bronze,14+i,h+.41)
  for(const s of signs){
   for(const b of [0,-.92]){
    g.pillar(s*.203,b,h,.671,.067,bronze,.143,8)
    rock(g,s*.209,b+.053,.203,.125,.311,bronze,s,h)
   }
   rock(g,s*.192,.496,.16,.149,.118,bronze,s,h+1.026)
   rock(g,.127*s,.743,.068,.07,.065,0x3f3933,s,h+.833)
  }
  rock(g,0,.469,.604,.561,.645,bronze,7,h+.543)
  rock(g,0,.761,.357,.147,.245,0x947e61,2,h+.658)
  rock(g,0,.844,.115,.079,.107,0x3d352c,2,h+.747)
 })
}
function details(g,o,p,rnd){
 const {id,w,d,plate}=o
 if(id===48){
  for(const s of signs){
   g.box(s*5.11,1.221,0,.291,2.442,5.767,0xe5dbc8)
   g.box(s*5.11,.437,0,.323,.874,5.798,cut,2)
   g.box(s*5.11,2.443,0,.472,.134,5.886,0x656458)
   for(let j=-1;j<=1;j++){
    g.box(s*4.941,1.582,j*1.78,.059,1.238,1.798,stone)
    g.box(s*4.911,1.582,j*1.78,.037,1.149,1.709,cut,2)
   }
  }
  g.box(0,1.198,2.788,10.425,2.396,.29,0xd6cebe)
  g.box(0,.405,2.788,10.428,.81,.347,cut,2)
  g.local(0,-2.65,0,()=>postrail(g,10,.426,true))
  rock(g,3.493,-2.489,.86,1.962,.894,stone,18)
  sign(g,plate,3.51,1.188,-2.902,.411,1.073,PI)
 }else if(id===71){
  // The bridge connects the north and south edges of the western court.
  g.box(0,.483,0,1.922,.203,d+.616,edge,7)
  for(const s of signs){
   g.local(s*.921,0,PI/2,()=>postrail(g,d+.524,.577,true))
   for(let j=-2;j<=2;j++)g.box(.63*s,.222,j*d*.215,.349,.444,.426,cut)
  }
 }else
 if(id===41){
  // Six outlet windows beneath the stone cap.
  for(let j=0;j<6;j++)g.box((j-2.5)*.577,.519,-1.936,.385,.182,.145,0x344d48)
  g.box(0,.743,-1.826,3.764,.093,.426,edge)
 }else if(id===47){
  g.box(0,.236,-3.22,6.826,.472,1.662,stone,2)
  for(let j=0;j<9;j++)g.box((j-4)*.75,.476,-3.232,.745,.081,1.633,cut)
 }else if(id===50){
  rock(g,1.391,-1.568,.864,1.983,.587,cut,3)
  sign(g,plate,1.387,1.062,-1.257,.417,1.182)
  rock(g,1.119,-1.287,.769,.626,.764,stone,4)
  fern(g,1.296,-1.457,.622,.562)
 }else if(id===52){
  for(const s of signs)g.local(0,s*.457,0,()=>ledge(g,ellipse(1.283,1.283,30),.308,.151,.164,cut))
 }else if(id===57){
  rock(g,-.751,-.491,.832,1.498,.687,stone,12)
  rock(g,-.251,-.756,.698,.78,.874,cut,11)
 }else if(id===67){
  for(let i=0;i<6;i++){
   const x=i*.48-1.229
   plant(g,x,-1.386,.006,.159)
   g.pillar(x-.09,-1.27,.395,.081,.063,0xb73035)
  }
 }else if(id===87){
  for(let i=0;i<9;i++){
   const x=i*1.064-4.23,z=-d/2-.181+.495*sin(i)
   rock(g,x,z,1.978,1.544+.465*cos(i),2.632,hues[i%5],i)
   fern(g,x-.116,z+.12,1.226,.709)
  }
  tiger(g,-.98,-d/2,1.081,-.311)
  tiger(g,1.42,-d/2,1.512,.383)
 }else if(id===91){
  g.box(0,.119,0,w,.238,d,cut,2)
  g.local(0,-.6,0,()=>ledge(g,ellipse(1,1,28),.238,.325,.182,stone))
 }else if(id===98)duibo(g)
 else if(id===101){
  g.box(0,.848,-.811,3.975,1.696,.434,cut,2)
  g.box(0,1.707,-.816,4.168,.125,.457,edge)
  g.local(0,-.492,PI,()=>head(g,0,1.105,0))
  for(const s of signs){
   rock(g,.387*s,-.453,.284,.381,.337,0x486e66,4,.982)
   g.pillar(.216*s,-.481,1.327,.274,.073,0x54837e,.007,7)
  }
 }else if(id===105||id===146){
  ledge(g,ellipse(w*.788,w*.788,28),.253,.119,.161,cut)
  if(id===105)cover(g,w*.411,.411,0x917146)
  else for(const x of [-.193,-.133])g.pillar(x,-.19,.151,.188,.025,0xaccac1,.026,12)
 }else if(id===106){
  for(const s of signs)g.local(0,.449*s,0,()=>ledge(g,ellipse(.438,.438,24),0,.261,.104,stone))
 }else if(id===107)ledge(g,ellipse(.689,.689,24),.153,.133,.12,moss)
 else if(id===112){
  for(const [y,r,t] of [[.001,.619,.193],[.18,.714,.215],[.378,.754,.142],[.514,.639,.214],[.712,.691,.095]])
   ledge(g,ellipse(r,r,24),y,t,.143,y===.712?cut:0x575752)
  for(const a of [-.68,0,.717]){
   const x=sin(a)*.659,z=cos(a)*.659
   g.local(x,z,0,()=>{
    ledge(g,ellipse(.345,.345,18),0,.149,.014,0xafb7b9)
    g.pillar(0,0,.084,.032,.17,0x507678,.17,18)
   })
  }
  g.pillar(0,0,.727,.032,.295,0x49827c,.295,24)
 }else if(id===123){
  for(let i=0;i<5;i++){
   const x=.36*sin(i*5.8)+.1,z=.118*cos(i*4)
   g.pillar(x,z,.193+.013*i,.009,.081+.011*i,0x548146,.081+.011*i,12)
  }
 }else if(id===132||id===135)grille(g,w-.145,d-.145,.468)
 else if(id===133){
  plant(g,-.593,-.814,0,.224)
  plant(g,.079,-.712,0,.16)
  for(let i=0;i<8;i++)rock(g,.642,-.524+i*.152,.275,.258+rnd()*.16,.261,i%2?stone:moss,i)
 }else if(id===137)cover(g,.381,.349,0x926a47)
 else if(id===138){
  cover(g,.275,.381,0xbc8e38)
  ledge(g,ellipse(.609,.609,28),.31,.04,.217,cut)
 }else if(id===148){
  for(let i=0;i<11;i++){
   const a=i*2*PI/11
   g.local(.241*sin(a),.241*cos(a),a,()=>g.box(0,.151,0,.134,.159,.095,i%3?0x837468:0x9d6347))
  }
 }else if(id===142){
  // The article reports the clear diameter, not the outside diameter at the rim.
  ledge(g,ellipse(.857,.857,28),.101,.309,.057,moss)
  ledge(g,ellipse(1.008,1.008,28),.288,.191,.203,stone)
  ledge(g,ellipse(1.025,1.025,28),.471,.039,.213,cut)
  for(let i=0;i<33;i++){
   const a=i*PI/16.5
   rock(g,.41*sin(a),.41*cos(a),.058,rnd()*.126+.071,.064,i%2?moss:0x5c723d,i,.21)
  }
  for(let j=0;j<12;j++){
   const a=PI*j/6
   g.local(.783*sin(a),.783*cos(a),a,()=>g.box(0,.031,0,.354,.062,.326,hues[j%4],7,.489,.326))
  }
 }else if(id===145){
  cover(g,.577,.351,0x8a6b4a)
  for(const s of signs)g.box(-1.171,.227,s*.541,.32,.454,.236,cut)
  g.box(-1.171,.476,0,.42,.117,1.566,edge)
 }else if(id===151){
  g.box(0,1.061,-1.727,3.87,2.122,.282,0xd9d0bf)
  g.box(0,2.136,-1.727,4.089,.158,.436,stone)
  ledge(g,ellipse(1.18,1.18,24),0,.328,.191,cut)
 }else if(id===153)g.box(0,.498,-3.019,w+.45,.996,.365,stone,2)
 else if(id===156){
  for(let i=0;i<12;i++){
   const a=i*PI/6
   g.local(.682*sin(a),.682*cos(a),a,()=>rock(g,0,0,.189,.177,.147,0xa49984,i,.11))
  }
 }
}
// Fine stone chips at the waterline, then smaller rocks and leaves in the
// crevices. Preserve the original pool outline and separate bubble positions.
function moatRocks(g,id,p){
 let seed=id*575
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 edges(p,(x,z,w,a,i)=>{
  const sides=Math.ceil(w/.6)
  g.local(x,z,a,()=>{
   for(let k=0;k<sides;k++){
    const along=w*((k+.5)/sides-.5)
    for(const sign of signs){
     const h=.22+r()*.38
     karst(g,along,.086,sign*(.32+.214*r()),.32+.51*r(),h,.39+.42*r(),
       sign<0?0x7c806b:hues[(i+k)%5],r()*17)
     if(r()<.47)foliage(g,along,.065+h,sign*.42,.154+r()*.307,r)
    }
    if(id===97&&i%3!==1||id===46&&i>5&&i<12){
     karst(g,along,.272,0,.681,.499+r()*.443,.674,hues[(k+3)%5],r()*7)
     if(i%2)for(let j=0;j<3;j++)foliage(g,along+.132*cos(j),.731+j*.072,.111*sin(j),.41+r()*.196,r,22)
    }
   }
  })
 })
}
function model(g,o,p){
 let seed=o.id*719
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const {id,style,plate}=o
 if(id===152)return huichi(g,rnd,(...args)=>sign(g,plate,...args))
 if(id===142){
  ledge(g,ellipse(1.011,1.011,28),0,.295,.171,stone)
 }else if(style==='rocks'||style==='shore'){
  const r=id===45?1.336:id===224?1.189:id===68?.973:id===95?1.227:.802
  if(id===601){
   for(let j=1;j<p.length;j++){
    const [a,b]=p[j-1],[u,v]=p[j]
    g.local((a+u)/2,(b+v)/2,atan2(b-v,u-a),()=>{
     const l=hypot(a-u,b-v)
     for(let k=0;k<7;k++){
      const x=((k+.5)/7-.5)*l
      g.box(x,.139,.671,l/7-.006,.278,.937,cut,7)
      rock(g,x,0,l/5,.297+rnd()*.266,.694,hues[k%5],k)
     }
    })
   }
  }else if(id===64){
   // Keep a visible water slot through Xibo's shallow, elongated basin.
   const bank=p.map(([x,z])=>[x*1.038,z*1.119])
   boulders(g,bank,rnd,.461)
   rock(g,-1.84,-.23,.67,.88651,.498,cut,11)
  }else boulders(g,p,rnd,r)
 }else if(style==='grotto'){
  arch(g,0,0,1.1,1.333,1.244,id)
 }else if(style==='channel'){
  const [x,z]=p[0],[X,Z]=p[1]
  g.local((x+X)/2,(z+Z)/2,atan2(z-Z,X-x),()=>{
   const w=hypot(x-X,z-Z)
   g.box(0,.19,0,w,.38,.32,cut,2)
   postrail(g,w,.38,true)
  })
 }else if(style!=='outcrop'){
  const small=['well','brick'].includes(style),h=id===148?.254:id===134?.237:small?.315:id===47||id===41?.72:.426
  ledge(g,p,0,h-.105,small?.211:.342,style==='brick'?0x69584d:stone)
  ledge(g,p,h-.119,.119,small?.236:.386,style==='brick'?cut:edge)
  if(['rails','thin','inside'].includes(style)){
   edges(p,(x,z,w,a,i)=>{
    if(id===55&&i===1||id===41&&z<-1.1||id===47&&i===3||id===101&&i===3)return
    const width=w-.024
    g.local(x,z,a,()=>postrail(g,width,h,style!=='rails'))
   })
  }
 }

 if(id===162){
  for(const x of signs)for(const z of signs)g.box(x*.714,1.46,z*.629,.119,2.92,.119,0x704828)
  for(const z of signs){
   g.box(0,2.823,z*.629,1.92,.141,.164,0x513624)
   g.rail(0,.142,z*.629,1.423,0x805034)
  }
  for(let j=-5;j<=5;j++)g.box(j*.192,2.976,0,.082,.168,2.16,0x805036)
 }
 if(id===121){
  g.box(1.876,1.079,0,.174,2.158,3.936,0xbcb5a6,2)
 }
 if([53,55,59,61,49,66,65,56,54,60,121,172,88,67,96,100,106,151,153].includes(id)&&plate!==undefined){
  const side=[49,65,172].includes(id)?PI:[54,60,121].includes(id)?-PI/2:0
  const w=Math.min(1.42,o.w*.667)
  const z=side===0?-o.d/2+.152:side===PI?o.d/2-.145:0
  sign(g,plate,side===-PI/2?o.w/2-.166:0,.635,z,w,.447,side)
 }
 if(id===54||id===61){
  const length=id===54?1.96:2.734
  for(let j=0;j<25;j++){
   const point=(i,k)=>id===54?[length*(i/25-.5),.205,.023*sin(i*.689)+k]:[.022*sin(i*.706)+k,.206,length*(i/25-.5)]
   g.quad(point(j,0),point(j,.019),point(j+1,.019),point(j+1,0),0xe9bf65,13)
  }
 }
 if(id===97||id===46)moatRocks(g,id,p)
 details(g,o,p,rnd)
 feature(g,o,p,rnd)
}
function create(o){
 let {id,label,x,z,w,d,n=4,angle=0,view,style,polygon,description,evidence,photos,sources}=o
 if(o.mark){
  if(plaques.length>=slots.length*16)throw Error('泉碑图集空间不足')
  o.plate=plaques.length
  plaques.push({label,vertical:o.mark.includes('v'),red:o.mark.includes('r')})
 }
 const p=polygon||(n===4?[[-w/2,-d/2],[-w/2,d/2],[w/2,d/2],[w/2,-d/2]]:ellipse(w,d,n,n<=8?PI/n:0))
 const mask=o.mask!==false
 const result={label,x,z,angle,height:heights[label],description,evidence,sources,photos,remove:[],
  regions:mask?[[-w/2-.32,-d/2-.32,w/2+.32,d/2+.32]]:[],
  build:g=>model(g,o,p),view:view||[x,z,.55,Math.max(3.25,w*1.56,d*1.78),43,13+angle*180/PI]}
 if(o.plants)result.plants=o.plants
 if(o.court)result.court=true
 if(o.add)result.water=p
 if(o.bubbles)result.jets=o.bubbles.map(([x,z,height=.093,radius=.143])=>({x,z,height,radius}))
 return result
}

const entries={
 manao:{"id":41,"label":"玛瑙泉","style":"thin","description":"北岸六孔双级叠瀑、三边临河与浅色石栏。池口按报道取3.7×3.2米。","photos":["https://news.e23.cn/jnnews/2022-09-19/2022091900306.html"],"sources":["https://www.openstreetmap.org/node/473607927","https://shandong-chorography.org/database/b1/section/4/article/22/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"x":821.89,"z":866.08,"w":3.7,"d":3.2,"evidence":"北岸六孔双级叠瀑、三边临河与浅色石栏。池口按报道取3.7×3.2米。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0.18,-0.1,0.076,0.124]],"view":[821.89,866.08,0.51,7.81,23,173]},
 huiboquan:{"id":42,"label":"汇波泉","style":"rocks","description":"山石围潭，伴月亭挑出石崖。山洞与亭高按照片估计。","photos":["https://news.e23.cn/jnnews/2022-11-15/2022B1500379.html"],"sources":["https://www.openstreetmap.org/node/473607929","https://shandong-chorography.org/database/b1/section/4/article/22/"],"polygon":[[0.0,2.165],[1.194,2.216],[2.658,2.139],[3.617,1.41],[3.943,0.469],[3.895,-0.464],[3.112,-1.213],[2.11,-1.698],[1.306,-2.424],[0.0,-3.035],[-1.439,-2.67],[-2.292,-1.844],[-3.052,-1.19],[-3.64,-0.433],[-3.688,0.439],[-3.557,1.387],[-2.839,2.285],[-1.327,2.462]],"add":true,"x":374.22,"z":901.61,"w":7.7,"d":5.2,"evidence":"山石围潭，伴月亭挑出石崖。山洞与亭高按照片估计。平面、位置和高差结合现场照片与地图估计。","view":[374.22,901.61,3.52,17,16,174]},
 yinsi:{"id":43,"label":"胤嗣泉","style":"rocks","description":"金虎泉小桥南端的碎石驳岸，池沿有曲折。","photos":["https://k.sina.cn/article_5328858693_13d9fee4502000gtza.html"],"sources":["https://www.openstreetmap.org/node/473607930","https://shandong-chorography.org/database/b1/section/4/article/22/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"polygon":[[0.0,0.843],[0.352,0.968],[0.744,0.886],[0.914,0.528],[0.939,0.166],[0.936,-0.165],[0.799,-0.462],[0.608,-0.725],[0.378,-1.039],[0.0,-1.157],[-0.332,-0.911],[-0.542,-0.646],[-0.818,-0.472],[-1.03,-0.182],[-1.034,0.182],[-0.933,0.538],[-0.677,0.807],[-0.306,0.84]],"add":true,"x":395.15,"z":886.06,"w":2,"d":2,"evidence":"金虎泉小桥南端的碎石驳岸，池沿有曲折。平面、位置和高差结合现场照片与地图估计。"},
 jinhu:{"id":44,"label":"金虎泉","style":"thin","description":"河中绿瓦四角亭，屋顶正中留天井，白石栏围方池。","photos":["https://news.e23.cn/jnnews/2022-12-02/2022C0200297.html"],"sources":["https://www.openstreetmap.org/node/473607931","https://shandong-chorography.org/database/b1/section/4/article/21/"],"x":391.95,"z":881.7,"w":2.57,"d":2.57,"evidence":"河中绿瓦四角亭，屋顶正中留天井，白石栏围方池。平面、位置和高差结合现场照片与地图估计。","view":[391.95,881.7,2.032,12.8,23,145]},
 yihu:{"id":45,"label":"一虎泉","style":"rocks","description":"临坡曲池，三处石洞依次排开，山石间有虎首。石洞位置按岸形和实拍估算。","photos":["https://news.e23.cn/jnnews/2022-11-13/2022B1300219.html"],"sources":["https://www.openstreetmap.org/node/473607945","https://shandong-chorography.org/database/b1/section/4/article/21/","https://www.openstreetmap.org/way/603453272"],"polygon":[[-17.64,8.69],[-10.83,8.13],[-9.76,3.64],[-4.5,0.41],[2.38,2.69],[7.21,6.25],[15.11,4.04],[14.72,-4.23],[3.8,-6.28],[3.83,-8.31],[-0.99,-7.98],[-1.06,-5.27],[-7.59,-4.71],[-16.29,1.52]],"x":494.43,"z":881.8,"w":35.28,"d":17.38,"evidence":"临坡曲池，三处石洞依次排开，山石间有虎首。石洞位置按岸形和实拍估算。平面按地图水面，岸石分布与高度为估算。","view":[494.43,881.8,1.9,24,26,163]},
 jiunvquan:{"id":46,"label":"九女泉","style":"rocks","description":"椭圆石池紧挨九女亭，向护城河中伸出，浅色湖石围岸。","photos":["https://news.e23.cn/jnyc/2022-06-06/2022060600109.html"],"sources":["https://www.openstreetmap.org/node/473607948","https://shandong-chorography.org/database/b1/section/4/article/20/"],"polygon":[[0.0,2.553],[1.432,2.359],[2.259,1.614],[2.829,0.98],[3.918,0.414],[4.414,-0.467],[3.591,-1.244],[2.447,-1.749],[1.285,-2.117],[0.0,-2.137],[-1.243,-2.048],[-2.768,-1.978],[-3.943,-1.365],[-3.783,-0.4],[-3.287,0.348],[-3.181,1.101],[-2.58,1.844],[-1.39,2.291]],"add":true,"x":783.4970000000001,"z":847.69,"w":7.82,"d":4.69,"evidence":"椭圆石池紧挨九女亭，向护城河中伸出，浅色湖石围岸。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0.18,-0.1,0.076,0.124]]},
 pipa:{"id":47,"label":"琵琶泉","style":"rails","description":"取报道6×5米内池，北侧跌水与石栏置于地图较大的水面内。","photos":["https://news.e23.cn/content/2022-09-20/2022092000266.html"],"sources":["https://www.openstreetmap.org/node/2640730045","https://shandong-chorography.org/database/b1/section/4/article/20/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"x":663.73,"z":876.24,"w":6.0,"d":5.0,"evidence":"取报道6×5米内池，北侧跌水与石栏置于地图较大的水面内。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0.18,-0.1,0.076,0.124]],"view":[663.73,876.24,0.46,12,29,199]},
 furongquan:{"id":48,"label":"芙蓉泉","style":"wall","description":"芙蓉街69号院内长方池，按报道东西10米、南北5.3米复原三面砖墙和北侧石栏，墙上石刻仅示分框。","photos":["https://www.sohu.com/a/163072093_803093"],"sources":["https://www.openstreetmap.org/node/5354250471","https://jinan.iqilu.com/jnms/2021/0124/4762259.shtml","https://shandong-chorography.org/database/b1/section/4/article/32/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"court":true,"mark":"v","view":[-167.506,345.52,1.115,14.369,42,177],"x":-167.506,"z":345.52,"w":10.0,"d":5.3,"evidence":"芙蓉街69号院内长方池，按报道东西10米、南北5.3米复原三面砖墙和北侧石栏，墙上石刻仅示分框。平面、位置和高差结合现场照片与地图估计。"},
 sanshui:{"id":49,"label":"散水泉","style":"thin","description":"小方池四周设石栏，南面有红色泉名。长宽均按地方志取1.6米。","photos":["https://www.meipian.cn/58s3d17m"],"sources":["https://www.openstreetmap.org/node/5354330900","https://shandong-chorography.org/database/b1/section/4/article/32/"],"add":true,"mark":"r","x":104.7,"z":347.24,"w":1.6,"d":1.6,"evidence":"小方池四周设石栏，南面有红色泉名。长宽均按地方志取1.6米。平面、位置和高差结合现场照片与地图估计。","view":[104.7,347.24,0.486,5.432,29,132]},
 tengjiao:{"id":51,"label":"腾蛟泉","style":"well","description":"路旁长方形青石池，泉名刻在东侧墙面，井沿低矮。","photos":["https://news.e23.cn/jnnews/2022-09-28/2022092800488.html","https://news.e23.cn/jnnews/2024-08-09/2024080900151.html"],"sources":["https://www.openstreetmap.org/node/5354424202","https://shandong-chorography.org/database/b1/section/4/article/33/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"mark":"h","x":-45.93,"z":219.96,"w":0.55,"d":1,"evidence":"路旁长方形青石池，泉名刻在东侧墙面，井沿低矮。平面、位置和高差结合现场照片与地图估计。","view":[-45.93,219.96,0.78,4.912,27,-64]},
 yuhuan:{"id":52,"label":"玉环泉","style":"well","description":"两道相扣的圆环，相邻山石夹护井口，主井直径按1.3米。","photos":[],"sources":["https://www.openstreetmap.org/node/5354528374","https://shandong-chorography.org/database/b1/section/4/article/37/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"n":28,"add":true,"polygon":[[-0.46,-0.003],[-0.54,0.096],[-0.601,0.208],[-0.638,0.33],[-0.65,0.457],[-0.638,0.584],[-0.601,0.706],[-0.54,0.818],[-0.46,0.917],[-0.361,0.997],[-0.249,1.058],[-0.127,1.095],[0.0,1.107],[0.127,1.095],[0.249,1.058],[0.361,0.997],[0.46,0.917],[0.54,0.818],[0.601,0.706],[0.638,0.584],[0.65,0.457],[0.638,0.33],[0.601,0.208],[0.54,0.096],[0.46,0.003],[0.54,-0.096],[0.601,-0.208],[0.638,-0.33],[0.65,-0.457],[0.638,-0.584],[0.601,-0.706],[0.54,-0.818],[0.46,-0.917],[0.361,-0.997],[0.249,-1.058],[0.127,-1.095],[-0.0,-1.107],[-0.127,-1.095],[-0.249,-1.058],[-0.361,-0.997],[-0.46,-0.917],[-0.54,-0.818],[-0.601,-0.706],[-0.638,-0.584],[-0.65,-0.457],[-0.638,-0.33],[-0.601,-0.208],[-0.54,-0.096]],"view":[-355.02,503.28,0.551,6.438,44,63],"x":-355.02,"z":503.28,"w":1.3,"d":2.21,"evidence":"两道相扣的圆环，相邻山石夹护井口，主井直径按1.3米。外形依据地方志，具体尺寸除注明外均为估计，现状未核。"},
 woniu:{"id":53,"label":"卧牛泉","style":"thin","description":"卧牛与皇华两泉并列，北壁题字，石栏围合。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5382752841","https://shandong-chorography.org/database/b1/section/4/article/15/","https://www.openstreetmap.org/way/667080408"],"polygon":[[-3.3,2.15],[3.29,2.16],[3.29,-2.16],[-3.3,-2.16]],"mark":"h","x":-749.9,"z":998.65,"w":6.6,"d":4.32,"evidence":"卧牛与皇华两泉并列，北壁题字，石栏围合。平面按地图水面，岸石分布与高度为估算。"},
 jinxian:{"id":54,"label":"金线泉","style":"thin","description":"狭长雕栏小池，池壁嵌题名，水面金线用一条细纹示意。","photos":["https://news.e23.cn/jnnews/2022-07-22/2022072200304.html"],"sources":["https://www.openstreetmap.org/node/5382752842","https://shandong-chorography.org/database/b1/section/4/article/13/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","view":[-730.26,1002.771,0.544,4.881,52,-64],"x":-730.26,"z":1002.771,"w":2.25,"d":1.12,"evidence":"狭长雕栏小池，池壁嵌题名，水面金线用一条细纹示意。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0.18,-0.1,0.076,0.124]]},
 shuyu:{"id":55,"label":"漱玉泉","style":"thin","description":"北壁嵌泉名，南面开口以山石衔接螺丝泉。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5382752843","https://shandong-chorography.org/database/b1/section/4/article/14/","https://www.openstreetmap.org/way/667080395"],"polygon":[[-2.5,-1.77],[-2.38,1.77],[2.5,1.77],[2.39,-1.77]],"mark":"h","x":-709.66,"z":994.62,"w":5.0,"d":3.54,"evidence":"北壁嵌泉名，南面开口以山石衔接螺丝泉。平面按地图水面，岸石分布与高度为估算。","bubbles":[[0.18,-0.1,0.076,0.124]],"view":[-709.66,994.62,0.42,7.55,32,15]},
 dukang:{"id":56,"label":"杜康泉","style":"brick","description":"此处按花墙子街广会杜康泉的南北长方池表现。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5382752847","https://shandong-chorography.org/database/b1/section/4/article/16/"],"add":true,"x":-867.72,"z":1008.91,"w":2.05,"d":4.79,"evidence":"此处按花墙子街广会杜康泉的南北长方池表现。平面、位置和高差结合现场照片与地图估计。"},
 shunjing:{"id":57,"label":"舜井","style":"well","description":"舜井保留地方志所记圆井形，井圈和叠石尺度估计。","photos":[],"sources":["https://www.openstreetmap.org/node/5389197955","https://shandong-chorography.org/database/b1/section/4/article/35/"],"n":24,"add":true,"x":292.71,"z":684.1,"w":1.19,"d":1.19,"evidence":"舜井保留地方志所记圆井形，井圈和叠石尺度估计。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 gujian:{"id":58,"label":"古鉴泉","style":"wall","description":"复原后的圆石井与直立题名石，未复刻旁侧艺术品。","photos":["https://news.e23.cn/jnnews/2025-05-23/2025052300033.html"],"sources":["https://www.openstreetmap.org/node/5492876263","https://shandong-chorography.org/database/b1/section/4/article/36/"],"n":32,"add":true,"mark":"v","x":164.77,"z":885.46,"w":3.61,"d":3.61,"evidence":"复原后的圆石井与直立题名石，未复刻旁侧艺术品。平面、位置和高差结合现场照片与地图估计。"},
 huanghua:{"id":59,"label":"皇华泉","style":"thin","description":"与卧牛泉东西并列，北壁有题名。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945352","https://shandong-chorography.org/database/b1/section/4/article/15/","https://www.openstreetmap.org/way/667080409"],"polygon":[[-3.3,2.15],[3.29,2.15],[3.3,-2.15],[-3.29,-2.17]],"mark":"h","x":-739.78,"z":998.89,"w":6.6,"d":4.34,"evidence":"与卧牛泉东西并列，北壁有题名。平面按地图水面，岸石分布与高度为估算。"},
 liuxu:{"id":60,"label":"柳絮泉","style":"thin","description":"南北长方池，东侧题名，四周浅色雕栏。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945353","https://shandong-chorography.org/database/b1/section/4/article/14/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","view":[-730.27,1005.796,0.521,7.96,49,-67],"x":-730.27,"z":1005.796,"w":2.3,"d":3.5,"evidence":"南北长方池，东侧题名，四周浅色雕栏。平面、位置和高差结合现场照片与地图估计。"},
 laojinxian:{"id":61,"label":"老金线泉","style":"wall","description":"石砌方池，北侧嵌隶书题额，池中细线示意偶见的水纹。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945413","https://shandong-chorography.org/database/b1/section/4/article/13/","https://www.openstreetmap.org/way/667080407"],"polygon":[[-2.29,1.61],[2.24,1.69],[2.3,-1.61],[-2.24,-1.68]],"mark":"h","x":-759.43,"z":988.03,"w":4.6,"d":3.38,"evidence":"石砌方池，北侧嵌隶书题额，池中细线示意偶见的水纹。平面按地图水面，岸石分布与高度为估算。","bubbles":[[0.18,-0.1,0.076,0.124]]},
 jiuquan:{"id":62,"label":"酒泉","style":"rocks","description":"与石湾、湛露同处南门假山一带，连池东段石岸。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945414","https://shandong-chorography.org/database/b1/section/4/article/15/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"polygon":[[0.0,3.513],[1.478,4.062],[2.898,3.454],[3.547,2.048],[3.86,0.681],[3.74,-0.66],[3.078,-1.777],[2.503,-2.983],[1.579,-4.337],[0.0,-4.487],[-1.258,-3.455],[-2.244,-2.674],[-3.381,-1.952],[-4.018,-0.709],[-4.138,0.73],[-3.85,2.223],[-2.639,3.145],[-1.158,3.18]],"add":true,"x":-788.06,"z":1110.96,"w":8,"d":8,"evidence":"与石湾、湛露同处南门假山一带，连池东段石岸。平面、位置和高差结合现场照片与地图估计。"},
 zhanlu:{"id":63,"label":"湛露泉","style":"rocks","description":"取南门连池西段的不规则石岸和岸边小草。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945415","https://shandong-chorography.org/database/b1/section/4/article/15/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"polygon":[[0.0,2.008],[0.801,2.2],[1.393,1.66],[1.595,0.921],[1.808,0.319],[1.893,-0.334],[1.689,-0.975],[1.38,-1.645],[0.784,-2.153],[0.0,-1.992],[-0.567,-1.559],[-1.178,-1.404],[-1.869,-1.079],[-2.131,-0.376],[-2.046,0.361],[-1.775,1.025],[-1.191,1.419],[-0.584,1.605]],"add":true,"x":-820.68,"z":1106.45,"w":4,"d":4,"evidence":"取南门连池西段的不规则石岸和岸边小草。平面、位置和高差结合现场照片与地图估计。"},
 xibo:{"id":64,"label":"洗钵泉","style":"rocks","description":"李清照纪念堂院内，池岸以自然石环绕。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945426","https://shandong-chorography.org/database/b1/section/4/article/15/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"polygon":[[0.0,0.78],[0.768,0.758],[1.201,0.514],[1.425,0.295],[1.829,0.116],[2.013,-0.127],[1.773,-0.367],[1.352,-0.578],[0.699,-0.689],[0.0,-0.62],[-0.566,-0.558],[-1.306,-0.559],[-1.953,-0.405],[-2.012,-0.127],[-1.828,0.116],[-1.605,0.333],[-1.155,0.494],[-0.635,0.626]],"add":true,"x":-725.2,"z":962.73,"w":3.9,"d":1.4,"evidence":"李清照纪念堂院内，池岸以自然石环绕。平面、位置和高差结合现场照片与地图估计。"},
 manjing:{"id":65,"label":"满井泉","style":"thin","description":"灰色花岗岩六角池，设有透空栏板和泉名石刻。","photos":["https://news.e23.cn/content/2022-03-02/2022030200119.html"],"sources":["https://www.openstreetmap.org/node/5493945451","https://shandong-chorography.org/database/b1/section/4/article/17/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"n":6,"add":true,"mark":"h","view":[-844.04,999.26,0.592,4.618,32,-165],"x":-844.04,"z":999.26,"w":1.7,"d":1.7,"evidence":"灰色花岗岩六角池，设有透空栏板和泉名石刻。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0.18,-0.1,0.076,0.124]]},
 dengzhou:{"id":66,"label":"登州泉","style":"wall","description":"恢复后的石砌长方池，长宽按场地估计。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945494","https://shandong-chorography.org/database/b1/section/4/article/16/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"x":-868.41,"z":1034.39,"w":3,"d":2,"evidence":"恢复后的石砌长方池，长宽按场地估计。平面、位置和高差结合现场照片与地图估计。"},
 huaqiangzi:{"id":67,"label":"花墙子泉","style":"thin","description":"吕祖庙以西的长方石池，池壁与压顶分层。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5493945495","https://shandong-chorography.org/database/b1/section/4/article/17/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","x":-864.76,"z":994.94,"w":3,"d":2,"evidence":"吕祖庙以西的长方石池，池壁与压顶分层。平面、位置和高差结合现场照片与地图估计。"},
 mapao:{"id":68,"label":"马跑泉","style":"rocks","description":"参照地方志约12×5米的弯曲水岸，表面散布突起石块。","photos":["https://news.e23.cn/content/2022-02-10/2022021000138.html"],"sources":["https://www.openstreetmap.org/node/5493945520","https://shandong-chorography.org/database/b1/section/4/article/14/"],"polygon":[[0.0,2.476],[2.01,2.38],[4.006,2.057],[5.906,1.469],[6.229,0.473],[5.053,-0.384],[4.502,-1.12],[4.053,-2.081],[2.268,-2.685],[0.0,-2.694],[-2.094,-2.478],[-3.708,-1.904],[-4.486,-1.116],[-5.588,-0.425],[-6.765,0.514],[-5.891,1.465],[-3.66,1.879],[-1.836,2.173]],"add":true,"x":-672.28,"z":958.61,"w":12.0,"d":5.17,"evidence":"参照地方志约12×5米的弯曲水岸，表面散布突起石块。平面、位置和高差结合现场照片与地图估计。"},
 donggao:{"id":70,"label":"东高泉","style":"wall","description":"万竹园方池与清末石碑，刻名立在岸边。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5495029218","https://shandong-chorography.org/database/b1/section/4/article/16/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"v","x":-907.46,"z":1128.92,"w":3.5,"d":3.5,"evidence":"万竹园方池与清末石碑，刻名立在岸边。平面、位置和高差结合现场照片与地图估计。"},
 baiyun:{"id":73,"label":"白云泉","style":"wall","description":"万竹园西花园的规则八角池。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5495029529","https://shandong-chorography.org/database/b1/section/4/article/16/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"n":8,"add":true,"x":-992.22,"z":1119.75,"w":8.83,"d":6.5,"evidence":"万竹园西花园的规则八角池。平面、位置和高差结合现场照片与地图估计。"},
 xianqing:{"id":74,"label":"贤清泉","style":"shore","description":"贤清亭前临水一角，按实拍布置一段石岸。","photos":["https://commons.wikimedia.org/wiki/File:Xianqing_Pavilion_and_Xianqing_Spring_20260422_01.jpg"],"sources":["https://www.openstreetmap.org/node/5495029761"],"polygon":[[-1.918,0.0],[-1.756,0.512],[-1.345,0.948],[-0.685,1.165],[0.0,1.071],[0.649,1.104],[1.468,1.034],[1.792,0.523]],"x":-853.95,"z":366.72,"w":3.59,"d":2.53,"evidence":"贤清亭前临水一角，按实拍布置一段石岸。平面、位置和高差结合现场照片与地图估计。","view":[-853.95,366.72,0.52,7,49,74]},
 lianquan:{"id":75,"label":"濂泉","style":"shore","description":"濂泉亭临水一侧树荫下的石岸，保留原图大池。","photos":["https://news.e23.cn/jnnews/2022-10-15/2022A1500028.html"],"sources":["https://www.openstreetmap.org/node/5495029784","https://shandong-chorography.org/database/b1/section/4/article/28/"],"polygon":[[-2.777,0.0],[-2.302,0.496],[-1.678,0.872],[-0.872,1.094],[0.0,1.143],[1.003,1.258],[2.014,1.047],[2.171,0.467]],"x":-969.52,"z":439.16,"w":4.88,"d":2.54,"evidence":"濂泉亭临水一侧树荫下的石岸，保留原图大池。平面、位置和高差结合现场照片与地图估计。","view":[-969.52,439.16,0.52,8,49,64]},
 yuhong:{"id":76,"label":"裕宏泉","style":"wall","description":"转角呈L形，块石池岸按地图逐段折转。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029785","https://shandong-chorography.org/database/b1/section/4/article/28/","https://www.openstreetmap.org/way/616109137"],"polygon":[[-3.24,0.79],[1.67,2.23],[2.59,-1.81],[0.36,-2.34],[-0.15,-0.6],[-2.61,-1.3]],"x":-964.93,"z":460.11,"w":6.48,"d":4.68,"evidence":"转角呈L形，块石池岸按地图逐段折转。平面按地图水面，岸石分布与高度为估算。"},
 conger:{"id":77,"label":"聪耳泉","style":"wall","description":"低矮椭圆池，长轴沿地图水面方向。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029786","https://shandong-chorography.org/database/b1/section/4/article/28/","https://www.openstreetmap.org/way/616109136"],"polygon":[[-3.7,0.19],[-3.51,0.58],[-2.49,1.17],[0.7,1.8],[2.62,1.59],[3.25,1.19],[3.56,0.07],[3.49,-0.6],[-0.29,-2.01],[-3.11,-1.26]],"x":-969.42,"z":465.86,"w":7.4,"d":4.02,"evidence":"低矮椭圆池，长轴沿地图水面方向。平面按地图水面，岸石分布与高度为估算。"},
 guanjia:{"id":78,"label":"官家池","style":"shore","description":"官家池自然石驳岸，表现不规则水池的一段。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029788","https://shandong-chorography.org/database/b1/section/4/article/28/"],"polygon":[[-2.657,0.0],[-2.472,0.663],[-2.362,1.528],[-1.295,2.023],[0.0,2.001],[1.153,1.801],[1.952,1.263],[2.613,0.7]],"x":-939.05,"z":482.56,"w":6.13,"d":3.97,"evidence":"官家池自然石驳岸，表现不规则水池的一段。外形依据地方志，具体尺寸除注明外均为估计，现状未核。","view":[-939.05,482.56,0.58,9,51,25]},
 qingquan:{"id":80,"label":"青泉","style":"wall","description":"长方形石池，沿用地图上微斜的四边形。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029827","https://shandong-chorography.org/database/b1/section/4/article/28/","https://www.openstreetmap.org/relation/8523183"],"polygon":[[-4.36,2.28],[3.79,3.26],[4.25,-2.4],[-3.78,-3.18]],"x":-962.11,"z":558.02,"w":8.72,"d":6.52,"evidence":"长方形石池，沿用地图上微斜的四边形。平面按地图水面，岸石分布与高度为估算。"},
 guwen:{"id":81,"label":"古温泉","style":"rocks","description":"北岸立有秀石，水池东西伸展。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029845","https://shandong-chorography.org/database/b1/section/4/article/27/","https://www.openstreetmap.org/way/616648561"],"polygon":[[-10.46,3.12],[-4.05,3.47],[-0.36,2.98],[3.56,3.18],[6.99,2.22],[13.26,2.76],[13.49,0.71],[6.84,-0.2],[6.92,-3.03],[-2.16,-3.36],[-1.96,-5.55],[-7.49,-3.6],[-7.46,-1.9],[-8.78,0.52],[-10.07,1.3]],"x":-857.26,"z":612.61,"w":26.98,"d":11.1,"evidence":"北岸立有秀石，水池东西伸展。平面按地图水面，岸石分布与高度为估算。","mask":false},
 yuquan:{"id":82,"label":"玉泉","style":"grotto","description":"玉泉泉口由石块叠成，水从下方石缝流出。","photos":["https://commons.wikimedia.org/wiki/File:%E6%B5%8E%E5%8D%97%E4%BA%94%E9%BE%99%E6%BD%AD%E5%85%AC%E5%9B%AD%E2%80%94%E2%80%94%E7%8E%89%E6%B3%89.jpg"],"sources":["https://www.openstreetmap.org/node/5495029846","https://shandong-chorography.org/database/b1/section/4/article/28/"],"view":[-883.27,589.79,0.62,5.5,28,172],"x":-883.27,"z":589.79,"w":2.12,"d":1.17,"evidence":"玉泉泉口由石块叠成，水从下方石缝流出。平面、位置和高差结合现场照片与地图估计。"},
 dongliu:{"id":83,"label":"东流泉","style":"brick","description":"石砌长方池，井状尺度与方向取自开放地图。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029847","https://shandong-chorography.org/database/b1/section/4/article/28/","https://www.openstreetmap.org/way/616648564"],"polygon":[[-0.76,0.88],[0.55,0.98],[0.75,-0.9],[-0.55,-0.99]],"x":-858.91,"z":620.18,"w":1.52,"d":1.98,"evidence":"石砌长方池，井状尺度与方向取自开放地图。平面按地图水面，岸石分布与高度为估算。"},
 yueya:{"id":84,"label":"月牙泉","style":"outcrop","description":"深色卧石上叠置黄褐色山石，石面跌水示意丰水时的景象。","photos":["https://commons.wikimedia.org/wiki/File:Yueya_Spring_20260109.jpg","https://news.e23.cn/jnnews/2024-07-25/2024072500038.html"],"sources":["https://www.openstreetmap.org/node/5495029859","https://shandong-chorography.org/database/b1/section/4/article/28/"],"x":-823.9,"z":612.17,"w":2.94,"d":2.94,"evidence":"深色卧石上叠置黄褐色山石，石面跌水示意丰水时的景象。平面、位置和高差结合现场照片与地图估计。","view":[-823.9,612.17,1.42,6.99,23,19]},
 qiuxi:{"id":85,"label":"虬溪泉","style":"rocks","description":"月牙泉东北，石岸沿不规则曲折水面延伸。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029860","https://shandong-chorography.org/database/b1/section/4/article/28/","https://www.openstreetmap.org/way/616648576"],"polygon":[[-6.7,-0.44],[-3.75,4.69],[0.81,5.86],[3.2,4.39],[4.86,1.4],[6.74,0.46],[5.28,-4.01],[1.2,-4.32],[-0.4,-6.37],[-3.78,-3.71]],"x":-816.29,"z":594.67,"w":13.48,"d":12.74,"evidence":"月牙泉东北，石岸沿不规则曲折水面延伸。平面按地图水面，岸石分布与高度为估算。","bubbles":[[0.18,-0.1,0.076,0.124]]},
 qishisan:{"id":86,"label":"七十三泉","style":"rocks","description":"自然石驳岸，泉水出自石隙。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029876","https://shandong-chorography.org/database/b1/section/4/article/26/"],"polygon":[[0.0,0.913],[0.37,0.789],[0.772,0.714],[1.241,0.556],[1.366,0.187],[1.129,-0.154],[0.95,-0.425],[0.772,-0.714],[0.424,-0.904],[0.0,-1.009],[-0.477,-1.017],[-0.82,-0.758],[-0.904,-0.405],[-1.073,-0.147],[-1.31,0.179],[-1.195,0.536],[-0.82,0.758],[-0.423,0.902]],"add":true,"x":-954.26,"z":582.98,"w":2.48,"d":1.92,"evidence":"自然石驳岸，泉水出自石隙。外形依据地方志，具体尺寸除注明外均为估计，现状未核。"},
 yinhu:{"id":87,"label":"饮虎池","style":"wall","description":"按当前地图的饮虎池四边形水面布置池沿，旧志中已填的方池未重建。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5495325274","https://shandong-chorography.org/database/b1/section/4/article/17/","https://www.openstreetmap.org/way/606667906"],"polygon":[[-5.56,-2.78],[-4.19,4.21],[5.6,2.42],[4.49,-3.88]],"x":-985.34,"z":1197.93,"w":11.2,"d":8.42,"evidence":"按当前地图的饮虎池四边形水面布置池沿，旧志中已填的方池未重建。平面按地图水面，岸石分布与高度为估算。"},
 houde:{"id":88,"label":"厚德泉","style":"wall","description":"长池内留有低矮八角井口，侧壁有题名。","photos":["https://news.e23.cn/jnnews/2022-02-10/2022021000024.html"],"sources":["https://www.openstreetmap.org/node/5512952631","https://www.openstreetmap.org/way/615801848"],"polygon":[[-2.61,0.94],[-2.22,3.57],[1.78,2.69],[1.63,-4.07],[-1.08,-3.91],[-0.65,0.29]],"mark":"h","x":16.62,"z":-40.51,"w":5.22,"d":8.14,"evidence":"长池内留有低矮八角井口，侧壁有题名。平面按地图水面，岸石分布与高度为估算。"},
 chuquan:{"id":93,"label":"濋泉","style":"well","description":"珍珠泉东的块石小方池，池边长按地方志1.45米。","photos":[],"sources":["https://www.openstreetmap.org/node/5553670217","https://shandong-chorography.org/database/b1/section/4/article/31/"],"add":true,"x":56.89,"z":324.87,"w":1.45,"d":1.45,"evidence":"珍珠泉东的块石小方池，池边长按地方志1.45米。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 xiting:{"id":94,"label":"溪亭泉","style":"thin","description":"假山下的长方泉口，侧面立石有红色题名，石栏围护。","photos":["https://www.meipian.cn/58s3d17m"],"sources":["https://www.openstreetmap.org/node/5553670218","https://shandong-chorography.org/database/b1/section/4/article/32/"],"add":true,"mark":"vr","x":43.68,"z":321.68,"w":3.99,"d":2.23,"evidence":"假山下的长方泉口，侧面立石有红色题名，石栏围护。平面、位置和高差结合现场照片与地图估计。","view":[43.68,321.68,1.04,7.95,18,-9]},
 wuyou:{"id":95,"label":"无忧泉","style":"rocks","description":"浅石横卧于水面，岸线随现有地图水面折转。","photos":["https://news.e23.cn/jnnews/2022-09-22/2022092200040.html"],"sources":["https://www.openstreetmap.org/node/5558702355","https://shandong-chorography.org/database/b1/section/4/article/15/","https://www.openstreetmap.org/way/558231796"],"polygon":[[-9.51,-7.45],[-8.39,12.41],[9.51,11.87],[7.9,-7.91],[4.62,-15.83],[0.23,-13.27],[-3.33,-12.46]],"x":-830.13,"z":1078.53,"w":19.02,"d":31.66,"evidence":"浅石横卧于水面，岸线随现有地图水面折转。平面按地图水面，岸石分布与高度为估算。","view":[-830.13,1078.53,0.47,26,51,-96]},
 renquan:{"id":96,"label":"任泉","style":"thin","description":"护城河北岸下以青石垒岸，池北题名。","photos":["https://k.sina.cn/article_5328858693_13d9fee4502000gtza.html"],"sources":["https://www.openstreetmap.org/node/5558702365","https://shandong-chorography.org/database/b1/section/4/article/22/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","x":580.64,"z":852.31,"w":3.6,"d":3,"evidence":"护城河北岸下以青石垒岸，池北题名。平面、位置和高差结合现场照片与地图估计。"},
 wulian:{"id":97,"label":"五莲泉","style":"rocks","description":"河中的石环与小灌木，池中表现五簇泉泡。","photos":["https://news.e23.cn/jnnews/2022-09-01/2022090100344.html"],"sources":["https://www.openstreetmap.org/node/5558702366","https://shandong-chorography.org/database/b1/section/4/article/21/"],"polygon":[[0.0,4.187],[0.998,3.788],[1.662,2.736],[2.286,1.823],[3.185,0.776],[3.378,-0.823],[2.548,-2.032],[1.693,-2.788],[0.949,-3.6],[0.0,-3.948],[-1.016,-3.857],[-2.123,-3.495],[-2.814,-2.244],[-2.614,-0.637],[-2.422,0.59],[-2.552,2.035],[-2.092,3.444],[-1.066,4.045]],"x":578.98,"z":870.23,"w":5.89,"d":8.13,"evidence":"河中的石环与小灌木，池中表现五簇泉泡。平面、位置和高差结合现场照片与地图估计。","bubbles":[[0,0],[-1.27,0.26],[1.028,0.576],[0.79,-1.44],[-0.48,1.648]]},
 douya:{"id":100,"label":"豆芽泉","style":"thin","description":"护城河南岸的石砌小方池。","photos":["https://k.sina.cn/article_5328858693_13d9fee4502000gtza.html"],"sources":["https://www.openstreetmap.org/node/5674811492","https://shandong-chorography.org/database/b1/section/4/article/22/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","x":610.15,"z":876.54,"w":2,"d":1.41,"evidence":"护城河南岸的石砌小方池。平面、位置和高差结合现场照片与地图估计。"},
 cunxin:{"id":117,"label":"存心泉","style":"rails","description":"旧巡抚院署北侧西池，汉白玉栏内保留古泉井，平面沿用地图折角。","photos":["https://news.e23.cn/jnnews/2021-12-02/2021C0200012.html"],"sources":["https://www.openstreetmap.org/node/5693105359","https://www.openstreetmap.org/way/601653986"],"polygon":[[-6.59,-4.34],[-6.06,-0.46],[-1.41,-1.1],[-0.27,7.29],[4.43,6.66],[2.77,-5.59]],"x":84.63,"z":302.45,"w":13.18,"d":14.58,"evidence":"旧巡抚院署北侧西池，汉白玉栏内保留古泉井，平面沿用地图折角。平面按地图水面，岸石分布与高度为估算。","view":[84.63,302.45,0.542,23,37,12]},
 chengyun:{"id":118,"label":"承运泉","style":"rails","description":"同组东池呈长方形，约12×6米，白石栏围护。","photos":["https://news.e23.cn/jnnews/2021-12-02/2021C0200012.html"],"sources":["https://www.openstreetmap.org/node/5693105360","https://www.openstreetmap.org/way/601653988"],"polygon":[[-3.66,-5.4],[-2.34,6.08],[3.67,5.4],[2.35,-6.07]],"x":99.58,"z":301.19,"w":7.34,"d":12.16,"evidence":"同组东池呈长方形，约12×6米，白石栏围护。平面按地图水面，岸石分布与高度为估算。","view":[99.58,301.19,0.611,23,41,-14]},
 xiaowangfu:{"id":121,"label":"小王府池","style":"brick","description":"石砌小池紧邻院墙。地图水面比报道中约两米的内池大，按地图外缘放置。","photos":["https://news.e23.cn/jnnews/2024-10-04/2024A0400117.html"],"sources":["https://www.openstreetmap.org/node/5693105366","https://shandong-chorography.org/database/b1/section/4/article/33/","https://www.openstreetmap.org/way/600736289"],"polygon":[[-1.92,-1.8],[-1.89,1.89],[-0.05,1.73],[1.88,1.86],[1.95,-1.76]],"x":-58.39,"z":364.23,"w":3.9,"d":3.78,"evidence":"石砌小池紧邻院墙。地图水面比报道中约两米的内池大，按地图外缘放置。平面按地图水面，岸石分布与高度为估算。","view":[-58.39,364.23,0.426,5.98,44,-42]},
 shenting:{"id":122,"label":"神庭泉","style":"brick","description":"王府池子街院内方井，井口尺寸估计。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105367","https://shandong-chorography.org/database/b1/section/4/article/33/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-70.88,"z":375.97,"w":0.6,"d":0.4,"evidence":"王府池子街院内方井，井口尺寸估计。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 nanfurong:{"id":124,"label":"南芙蓉泉","style":"brick","description":"方井形砖壁，按旧志的院内泉井形式表现。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105380","https://shandong-chorography.org/database/b1/section/4/article/33/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-124.98,"z":395.09,"w":0.6,"d":0.5,"evidence":"方井形砖壁，按旧志的院内泉井形式表现。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 xuequan:{"id":132,"label":"雪泉","style":"thin","description":"方池长宽按旧志各取2米，石栏内覆盖金属格网。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105410","https://shandong-chorography.org/database/b1/section/4/article/37/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-508.65,"z":-2.68,"w":2.0,"d":2.0,"evidence":"方池长宽按旧志各取2米，石栏内覆盖金属格网。平面、位置和高差结合现场照片与地图估计。"},
 taijiquan:{"id":136,"label":"太极泉","style":"well","description":"地方志记载修复后为边长1.2米的方池。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105416","https://shandong-chorography.org/database/b1/section/4/article/37/","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-619.87,"z":49.79,"w":1.2,"d":1.2,"evidence":"地方志记载修复后为边长1.2米的方池。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 taiyi:{"id":162,"label":"太乙泉","style":"well","description":"小王府池东侧的圆井，外有木栏和廊架，按两泉相距约一米定位。","photos":["https://news.e23.cn/jnnews/2024-10-04/2024A0400117.html"],"sources":["https://www.openstreetmap.org/node/5711295055","https://shandong-chorography.org/database/b1/section/4/article/33/"],"n":24,"add":true,"x":-55.195,"z":364.714,"w":0.8,"d":0.8,"evidence":"小王府池东侧的圆井，外有木栏和廊架，按两泉相距约一米定位。平面、位置和高差结合现场照片与地图估计。","view":[-55.195,364.714,1.3,5.969,26,-56]},
 shiwan:{"id":163,"label":"石湾泉","style":"rocks","description":"位于湛露、酒泉之间，连池中段以散石驳岸。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5712662917","https://shandong-chorography.org/database/b1/section/4/article/15/","https://www.openstreetmap.org/way/571712185"],"polygon":[[-6.81,-4.51],[-6.33,5.03],[7.1,4.55],[5.9,-5.23]],"x":-801.4,"z":1110.95,"w":14.2,"d":10.46,"evidence":"位于湛露、酒泉之间，连池中段以散石驳岸。平面按地图水面，岸石分布与高度为估算。"},
 tanxi:{"id":171,"label":"潭西泉","style":"rocks","description":"得月亭东侧石岸，旧亭与现有建筑重合，未另建。","photos":["https://news.e23.cn/jnnews/2022-08-26/2022082600210.html"],"sources":["https://www.openstreetmap.org/node/5825268832","https://shandong-chorography.org/database/b1/section/4/article/26/","https://www.openstreetmap.org/way/616109170"],"polygon":[[-8.57,3.39],[-8.15,4.32],[-6.21,4.66],[-0.19,3.07],[4.19,2.86],[7.98,2.98],[7.03,0.63],[4.73,-3.53],[-5.13,-4.12],[-5.22,-3.06],[-6.98,-3.0],[-7.22,-2.16],[-7.02,-1.57],[-4.43,-1.23],[-4.16,-0.63],[-4.32,2.64],[-4.67,3.15],[-5.18,3.27],[-7.88,2.94],[-8.45,3.1]],"x":-933.99,"z":572.04,"w":17.14,"d":9.32,"evidence":"得月亭东侧石岸，旧亭与现有建筑重合，未另建。平面按地图水面，岸石分布与高度为估算。","view":[-933.99,572.04,0.478,13,34,12]},
 huima:{"id":172,"label":"回马泉","style":"channel","description":"余乐池南岸石栏，水下保持与相邻泉池连通。","photos":["https://commons.wikimedia.org/wiki/File:%E6%B5%8E%E5%8D%97%E4%BA%94%E9%BE%99%E6%BD%AD%E5%85%AC%E5%9B%AD%E2%80%94%E2%80%94%E5%9B%9E%E9%A9%AC%E6%B3%89.jpg"],"sources":["https://www.openstreetmap.org/node/5826711463","https://shandong-chorography.org/database/b1/section/4/article/28/"],"polygon":[[-1.865,0.465],[1.865,0.465],[1.865,-0.465],[-1.865,-0.465]],"mark":"h","x":-889.04,"z":614.8,"w":3.73,"d":1.26,"evidence":"余乐池南岸石栏，水下保持与相邻泉池连通。平面、位置和高差结合现场照片与地图估计。"},
 beixibo:{"id":173,"label":"北洗钵泉","style":"rails","description":"古温泉北侧的石砌方池，四面设栏。","photos":[],"sources":["https://www.openstreetmap.org/node/5829768582","https://shandong-chorography.org/database/b1/section/4/article/28/","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"x":-831.89,"z":604.49,"w":1.5,"d":1,"evidence":"古温泉北侧的石砌方池，四面设栏。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 longtan:{"id":224,"label":"五龙潭","style":"rocks","description":"柳荫下的五龙潭，按主水体轮廓配置临水石岸。","photos":["https://news.e23.cn/jnnews/2022-09-10/2022091000103.html"],"sources":["https://www.openstreetmap.org/way/482251967","https://shandong-chorography.org/database/b1/section/4/article/24/","https://www.openstreetmap.org/way/482251967"],"polygon":[[-22.58,-24.1],[-19.38,-23.59],[-21.99,6.7],[-11.1,7.64],[-12.44,23.52],[-16.72,23.23],[-16.95,28.89],[-14.65,33.05],[-13.7,35.4],[-9.09,36.23],[4.1,37.67],[7.81,38.27],[11.79,37.68],[15.14,35.18],[17.8,31.3],[19.14,27.83],[18.88,13.83],[21.88,12.87],[18.5,2.86],[20.51,1.55],[18.28,-5.65],[20.06,-13.4],[21.67,-15.76],[23.77,-16.65],[26.19,-16.06],[29.19,-20.46],[27.01,-22.21],[23.71,-22.74],[16.04,-23.44],[10.53,-25.49],[-10.5,-38.47],[-21.26,-38.2]],"x":-912.31,"z":539.62,"w":58.38,"d":76.94,"evidence":"柳荫下的五龙潭，按主水体轮廓配置临水石岸。平面按地图水面，岸石分布与高度为估算。","view":[-912.31,539.62,1,93,39,-43],"mask":false},
 luosi:{"id":346,"label":"螺丝泉","style":"rocks","description":"漱玉泉南侧自然形水面，石矶错落，北侧与漱玉泉相邻。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/way/571712171","https://shandong-chorography.org/database/b1/section/4/article/14/","https://www.openstreetmap.org/way/571712171"],"polygon":[[-10.38,5.75],[-3.77,10.51],[6.75,9.99],[9.98,4.84],[9.6,-3.27],[2.45,-12.35],[-0.75,-12.35],[-5.37,-9.45],[-7.67,-7.01],[-9.3,-2.75]],"x":-711.29,"z":1008.74,"w":20.76,"d":24.7,"evidence":"漱玉泉南侧自然形水面，石矶错落，北侧与漱玉泉相邻。平面按地图水面，岸石分布与高度为估算。"},
 shuangzhong:{"id":50,"label":"双忠泉","style":"wall","description":"双忠祠旧址附近，两方形水池错叠，东北角立碑。","photos":["https://www.sohu.com/a/163072093_803093"],"sources":["https://www.openstreetmap.org/node/5354330901","https://www.sohu.com/a/163072093_803093"],"add":true,"mark":"vr","polygon":[[-1.735,-0.61],[-1.735,1.525],[0.422,1.525],[0.422,0.55],[1.735,0.55],[1.735,-1.525],[-0.372,-1.525],[-0.372,-0.61]],"view":[-628.18,270.83,0.588,6.852,46,17],"x":-628.18,"z":270.83,"w":3.47,"d":3.05,"evidence":"双忠祠旧址附近，两方形水池错叠，东北角立碑。平面、位置和高差结合现场照片与地图估计。"},
 dongmizhi:{"id":79,"label":"东蜜脂泉","style":"well","description":"回马泉西南小方池，照1983年调查边长取1.5米，保留下方余乐池原有水面。","photos":[],"sources":["https://www.openstreetmap.org/node/5495029821","https://shandong-chorography.org/database/b1/section/4/article/202/"],"x":-909.46,"z":641.12,"w":1.5,"d":1.5,"evidence":"回马泉西南小方池，照1983年调查边长取1.5米，保留下方余乐池原有水面。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 daizong:{"id":89,"label":"岱宗泉","style":"well","description":"岱宗街南首石砌小圆井，旧志直径半米。","photos":[],"sources":["https://www.openstreetmap.org/node/5512952637","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"n":28,"x":107.64,"z":-36.21,"w":0.5,"d":0.5,"evidence":"岱宗街南首石砌小圆井，旧志直径半米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 liushi:{"id":90,"label":"刘氏泉","style":"wall","description":"曲水亭街南首方池，按修复后的形制概略表示。","photos":[],"sources":["https://www.openstreetmap.org/node/5512952657","https://bkso.baidu.com/item/%E5%88%98%E6%B0%8F%E6%B3%89/4577101?fromModule=lemma_inlink"],"add":true,"x":-43.12,"z":143.45,"w":1.8,"d":1.8,"evidence":"曲水亭街南首方池，按修复后的形制概略表示。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 ganying:{"id":91,"label":"感应井泉","style":"thin","description":"北极阁东侧，石栏围护长方干池，北边留圆井。","photos":[],"sources":["https://www.openstreetmap.org/node/5539252879","https://www.jinan.gov.cn/cms_files/jcms1/web1/site/attach/0/dcf346415ea04656a2c56cade11bc786.pdf?fileName=dcf346415ea04656a2c56cade11bc786.pdf#page=200"],"x":311.86,"z":-798.16,"w":3.78,"d":2.7,"evidence":"北极阁东侧，石栏围护长方干池，北边留圆井。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 sijia:{"id":92,"label":"司家井","style":"well","description":"旧宅内的司家井，按报道所载两处泉眼示意，井口外径推定。","photos":[],"sources":["https://www.openstreetmap.org/node/5541823655","https://m.dzplus.dzng.com/share/general/1/DZHN113528SRWPZGUUED"],"add":true,"court":true,"n":28,"bubbles":[[0,-0.203,0.053,0.1],[0,0.203,0.053,0.1]],"x":216.24,"z":-271.66,"w":0.94,"d":0.94,"evidence":"旧宅内的司家井，按报道所载两处泉眼示意，井口外径推定。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 duibo:{"id":98,"label":"对波泉","style":"thin","description":"汇波泉对岸的石砌长方池，临水有青柱绿瓦方亭。","photos":["https://k.sina.cn/article_5328858693_13d9fee4502000gtza.html"],"sources":["https://www.openstreetmap.org/node/5558702367","https://shandong-chorography.org/database/b1/section/4/article/202/"],"view":[384.56,865.83,1.994,16.2,26,19],"x":384.56,"z":865.83,"w":4.0,"d":3.0,"evidence":"汇波泉对岸的石砌长方池，临水有青柱绿瓦方亭。平面、位置和高差结合现场照片与地图估计。"},
 qinglong:{"id":101,"label":"青龙泉","style":"thin","description":"东门桥南取水处，石砌护岸，设青色龙首。","photos":["https://www.sohu.com/a/115869320_351299"],"sources":["https://www.openstreetmap.org/node/5674812257","https://www.sohu.com/a/115869320_351299"],"add":true,"x":1107.06,"z":-419.53,"w":3.57,"d":1.37,"evidence":"东门桥南取水处，石砌护岸，设青色龙首。平面、位置和高差结合现场照片与地图估计。"},
 xinglong:{"id":105,"label":"兴隆泉","style":"well","description":"小兴隆街13号院中，石井圈外呈六边形，里层留圆口与井盖。","photos":["https://www.dzwww.com/news/sdnews/202612/t20261209_18373747.htm","https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105219","https://www.dzwww.com/news/sdnews/202612/t20261209_18373747.htm","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":6,"x":20.06,"z":76.19,"w":1.15,"d":1.15,"evidence":"小兴隆街13号院中，石井圈外呈六边形，里层留圆口与井盖。平面、位置和高差结合现场照片与地图估计。"},
 jiujiao:{"id":106,"label":"九角泉","style":"thin","description":"按九角形池栏和南北两处泉口建模，边长推定。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105220","https://jinan.iqilu.com/news/2021/1015/4975412.shtml"],"add":true,"n":9,"mark":"h","bubbles":[[0,-0.203,0.053,0.1],[0,0.203,0.053,0.1]],"x":-20.87,"z":139.35,"w":2.06,"d":2.06,"evidence":"按九角形池栏和南北两处泉口建模，边长推定。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 zuo:{"id":107,"label":"佐泉","style":"well","description":"曲水亭街15号院内，方井口、圆井身依旧时形制表达。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105338","https://news.iqilu.com/shandong/shandonggedi/20171006/3703772.shtml"],"add":true,"court":true,"x":-68.95,"z":47.91,"w":0.82,"d":0.82,"evidence":"曲水亭街15号院内，方井口、圆井身依旧时形制表达。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 qifengquan:{"id":110,"label":"起凤泉","style":"wall","description":"起凤桥街9号院内长方石池，1997年调查长宽为2.6米和1.9米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105341","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"court":true,"x":-86.49,"z":186.74,"w":2.6,"d":1.9,"evidence":"起凤桥街9号院内长方石池，1997年调查长宽为2.6米和1.9米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 wuku:{"id":112,"label":"武库泉","style":"well","description":"芙蓉街吉舜阁内，缸形井身，井水涌出后从缸沿溢流。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105343","https://www.sohu.com/a/115869268_351299"],"add":true,"court":true,"n":28,"x":-142.51,"z":251.47,"w":0.53,"d":0.53,"evidence":"芙蓉街吉舜阁内，缸形井身，井水涌出后从缸沿溢流。平面、位置和高差结合现场照片与地图估计。"},
 yunlou:{"id":114,"label":"云楼泉","style":"well","description":"西更道街4号的小圆井，1983年调查直径为半米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105345","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"court":true,"n":28,"x":-36.8,"z":245.09,"w":0.5,"d":0.5,"evidence":"西更道街4号的小圆井，1983年调查直径为半米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 zhiyu:{"id":115,"label":"知鱼泉","style":"well","description":"王府池子街6号老宅圆井，1983年记录井径0.7米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105346","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"n":28,"x":-42.64,"z":279.69,"w":0.7,"d":0.7,"evidence":"王府池子街6号老宅圆井，1983年记录井径0.7米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 yuzhen:{"id":120,"label":"玉枕泉","style":"wall","description":"王府池子街39号院内，旧志记载2.6米长、1.4米宽的长方石池。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105365","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"court":true,"x":-70.43,"z":361.38,"w":2.6,"d":1.4,"evidence":"王府池子街39号院内，旧志记载2.6米长、1.4米宽的长方石池。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 pingquan:{"id":123,"label":"平泉","style":"brick","description":"平泉胡同砖石小池，依1997年调查尺寸，池内点缀荷叶。","photos":["https://www.sohu.com/a/163072093_803093"],"sources":["https://www.openstreetmap.org/node/5693105368","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-51.48,"z":406.78,"w":1.2,"d":0.58,"evidence":"平泉胡同砖石小池，依1997年调查尺寸，池内点缀荷叶。平面、位置和高差结合现场照片与地图估计。"},
 fengzhu:{"id":130,"label":"凤翥泉","style":"rails","description":"省政府南门内，按方志记载15×5米的长方石池复原。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105408","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-385.45,"z":122.9,"w":15.0,"d":5.0,"evidence":"省政府南门内，按方志记载15×5米的长方石池复原。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 yuru:{"id":131,"label":"玉乳泉","style":"wall","description":"旧山东省政府西院内的石砌方池，按1983年调查取边长7米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693105409","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":-445.56,"z":43.79,"w":7.0,"d":7.0,"evidence":"旧山东省政府西院内的石砌方池，按1983年调查取边长7米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 fude:{"id":133,"label":"福德泉","style":"well","description":"孟家胡同1号院，方井边有盆栽与苔石。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105413","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"court":true,"x":-514.9,"z":74.16,"w":1.23,"d":1.06,"evidence":"孟家胡同1号院，方井边有盆栽与苔石。平面、位置和高差结合现场照片与地图估计。"},
 mengjia:{"id":134,"label":"孟家井","style":"well","description":"孟家胡同7号院内，青石圆形井口，外缘较低。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105414","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":28,"x":-498.22,"z":63.11,"w":0.75,"d":0.75,"evidence":"孟家胡同7号院内，青石圆形井口，外缘较低。平面、位置和高差结合现场照片与地图估计。"},
 fangsheng:{"id":135,"label":"放生池","style":"rails","description":"西公界街3号院内，块石砌成3米见方的池壁，池面加设铁网。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105415","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"court":true,"x":-532.64,"z":-5.57,"w":3.0,"d":3.0,"evidence":"西公界街3号院内，块石砌成3米见方的池壁，池面加设铁网。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 gongjie:{"id":137,"label":"公界泉","style":"well","description":"西公界街40号院内，圆井设铜色盖板。","photos":["https://www.sohu.com/a/115869268_351299"],"sources":["https://www.openstreetmap.org/node/5693105547","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":28,"x":-511.1,"z":205.66,"w":0.68,"d":0.68,"evidence":"西公界街40号院内，圆井设铜色盖板。平面、位置和高差结合现场照片与地图估计。"},
 taiping:{"id":138,"label":"太平井","style":"well","description":"太平胡同5号院内圆井，报道记载井内径0.4米、壁高0.35米，有黄色井盖。","photos":["https://jinan.dzwww.com/qcxw/lixiaqu/201911/d20191115_4023153.htm"],"sources":["https://www.openstreetmap.org/node/5693105548","https://jinan.dzwww.com/qcxw/lixiaqu/201911/d20191115_4023153.htm","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":28,"x":-475.26,"z":207.12,"w":0.61,"d":0.61,"evidence":"太平胡同5号院内圆井，报道记载井内径0.4米、壁高0.35米，有黄色井盖。平面、位置和高差结合现场照片与地图估计。"},
 bukui:{"id":141,"label":"不匮泉","style":"well","description":"双忠祠街33号圆井，井径据旧志取0.5米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693158614","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"n":20,"x":-587.38,"z":257.67,"w":0.5,"d":0.5,"evidence":"双忠祠街33号圆井，井径据旧志取0.5米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 zhuangyuan:{"id":142,"label":"状元井","style":"well","description":"鞭指巷9号陈冕状元府里，石砌圆井直径0.8米，井壁附有青苔。","photos":[],"sources":["https://www.openstreetmap.org/node/5693158923","https://news.e23.cn/jnnews/2021-12-23/2021C2300016.html"],"add":true,"n":28,"view":[-498.73,330.61,0.231,3.205,41,16],"x":-498.73,"z":330.61,"w":0.8,"d":0.8,"evidence":"鞭指巷9号陈冕状元府里，石砌圆井直径0.8米，井壁附有青苔。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 qixi:{"id":144,"label":"启喜泉","style":"well","description":"启明街87号院内，石砌圆井，井径按报道取0.9米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693158931","https://news.e23.cn/jnnews/2021-01-22/202101221412794.html","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":28,"x":-642.8,"z":427.98,"w":0.9,"d":0.9,"evidence":"启明街87号院内，石砌圆井，井径按报道取0.9米。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 huajia:{"id":145,"label":"华家井","style":"well","description":"启明街路北的新井壁上有折叠井盖，旁边配长凳。","photos":["https://www.sohu.com/a/115869320_351299"],"sources":["https://www.openstreetmap.org/node/5693158943","https://www.sohu.com/a/115869320_351299"],"add":true,"n":28,"x":-668.8,"z":183.23,"w":1.13,"d":1.13,"evidence":"启明街路北的新井壁上有折叠井盖，旁边配长凳。平面、位置和高差结合现场照片与地图估计。"},
 qishou:{"id":146,"label":"启寿泉","style":"well","description":"启明街47号，八角石井圈内留约0.6米圆口，井壁嵌两根管道。","photos":["https://www.sohu.com/a/115869268_351299","https://jinan.dzwww.com/qcxw/lixiaqu/201911/d20191122_4112796.htm"],"sources":["https://www.openstreetmap.org/node/5693158944","https://jinan.dzwww.com/qcxw/lixiaqu/201911/d20191122_4112796.htm","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"court":true,"n":8,"x":-658.48,"z":169.06,"w":0.97,"d":0.97,"evidence":"启明街47号，八角石井圈内留约0.6米圆口，井壁嵌两根管道。平面、位置和高差结合现场照片与地图估计。"},
 shanmian:{"id":149,"label":"扇面泉","style":"wall","description":"奎虚书藏附近，按旧志长6米宽4米的扇面轮廓示意。","photos":[],"sources":["https://www.openstreetmap.org/node/5693158948","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"polygon":[[-3.0,1.0],[-2.925,0.332],[-2.703,-0.302],[-2.345,-0.87],[-1.87,-1.345],[-1.302,-1.703],[-0.668,-1.925],[0.0,-2.0],[0.668,-1.925],[1.302,-1.703],[1.87,-1.345],[2.345,-0.87],[2.703,-0.302],[2.925,0.332],[3.0,1.0],[0.893,2],[-0.893,2]],"x":-280.38,"z":-264.12,"w":6.0,"d":4.0,"evidence":"奎虚书藏附近，按旧志长6米宽4米的扇面轮廓示意。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 banqiao:{"id":151,"label":"板桥泉","style":"thin","description":"依墙而置的小池，石栏围合，池内有圆形井圈。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5693158959","https://www.sohu.com/a/290783261_100280025"],"add":true,"mark":"h","x":-836.26,"z":938.61,"w":2.65,"d":2.65,"evidence":"依墙而置的小池，石栏围合，池内有圆形井圈。平面、位置和高差结合现场照片与地图估计。"},
 huichi:{id:152,label:'灰池泉',mark:'v',x:-592.93,z:947.6,w:4.3,d:4.95,angle:Math.atan(.381),
  view:[-592.58,948.56,1.26,12.65,10,149],bubbles:[[0,0,.028,.165]],
  plants:[[-7.62,-5.18,8.5],[-7.67,3.88,7.86],[-7.74,9.7,6.1],[-7.73,17.63,8.8],[-7.8,23.15,6.2],
   [-7.82,-3,2.4],[-7.91,-1.4,1.98],[-7.78,.12,2.25],[-7.56,1.57,2.65],[-7.77,5.2,2.35],[-7.73,7.12,2.26],
   [-7.84,12,2.84],[-7.74,13.83,2.16],[-7.77,15.65,2.95],[-7.71,19.67,2.46],[-7.74,20.86,2.72]],
  description:'山水沟西岸，景石在泉碑和出水口旁围成十多平方米的泉池。南侧木栈道通往四角亭。',
  evidence:'参照 2026 年 7 月山水沟改造试开放时的实拍，在原出水点保留河面，补绘青绿竖书泉碑、景石、南侧木栈道和四角亭。泉池约十多平方米。石块布局、泉碑朝向、栈道走向及长度、亭高、水位、涌势和植栽位置均为估算。',
  photos:['https://news.e23.cn/jnnews/2026-07-29/2026072900207.html','https://news.e23.cn/jnnews/2026-07-22/2026072200300.html'],
  sources:['https://www.openstreetmap.org/node/5693158976','https://news.e23.cn/jnnews/2026-07-29/2026072900294.html','https://shandong-chorography.org/database/b1/section/4/article/202/']},
 shoukang:{"id":153,"label":"寿康泉","style":"wall","description":"南门桥西南的长方石池，近岸一侧池壁有泉名。","photos":["https://k.sina.cn/article_5328858693_13d9fee4502000gtza.html"],"sources":["https://www.openstreetmap.org/node/5693158979","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"mark":"h","x":-99.33,"z":898.34,"w":8.0,"d":6.0,"evidence":"南门桥西南的长方石池，近岸一侧池壁有泉名。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 zhongyi:{"id":154,"label":"忠义泉","style":"well","description":"一方一圆，泉池中间以狭渠相通。","photos":["https://www.sohu.com/a/163072093_803093"],"sources":["https://www.openstreetmap.org/node/5694970870","https://sd.people.com.cn/n2/2022/0216/c166188-35136002.html"],"add":true,"polygon":[[-1.34,-0.547],[-1.34,0.547],[-0.246,0.547],[-0.246,0.13],[0.267,0.13],[0.299,0.237],[0.364,0.341],[0.451,0.428],[0.555,0.493],[0.67,0.533],[0.792,0.547],[0.914,0.533],[1.029,0.493],[1.133,0.428],[1.22,0.341],[1.285,0.237],[1.325,0.122],[1.339,0.0],[1.325,-0.122],[1.285,-0.237],[1.22,-0.341],[1.133,-0.428],[1.029,-0.493],[0.914,-0.533],[0.792,-0.547],[0.67,-0.533],[0.555,-0.493],[0.451,-0.428],[0.364,-0.341],[0.299,-0.237],[0.267,-0.13],[-0.246,-0.13],[-0.246,-0.547]],"x":-42.14,"z":265.1,"w":2.68,"d":1.09,"evidence":"一方一圆，泉池中间以狭渠相通。平面、位置和高差结合现场照片与地图估计。"},
 wangmiao:{"id":155,"label":"王庙泉","style":"brick","description":"旧志中的王庙池，珍池街中段路旁的长方石池，长1.4米宽0.7米。","photos":[],"sources":["https://www.openstreetmap.org/node/5709148703","https://shandong-chorography.org/database/b1/section/4/article/203/"],"add":true,"x":230.51,"z":69.0,"w":1.4,"d":0.7,"evidence":"旧志中的王庙池，珍池街中段路旁的长方石池，长1.4米宽0.7米。平面尺寸参照1983年或1997年泉池调查记录。高度推定，未核实当前水位。"},
 longfeng:{"id":156,"label":"龙凤泉","style":"well","description":"起凤桥街5号院内有雕饰的井壁，井口轮廓为估计。","photos":[],"sources":["https://www.openstreetmap.org/node/5711295047","https://www.sohu.com/a/163072093_803093"],"add":true,"n":28,"x":-51.08,"z":185.77,"w":1.15,"d":1.15,"evidence":"起凤桥街5号院内有雕饰的井壁，井口轮廓为估计。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 newfurong:{"id":175,"label":"芙蓉泉东侧新泉","style":"well","description":"按施工发现时的0.5×0.4米小泉口示意，现状待核。","photos":[],"sources":["https://www.openstreetmap.org/node/6116153954","https://news.e23.cn/jnnews/2018-11-30/2018B3000013.html","https://sd.sina.cn/news/2018-11-29/detail-ihmutuec4614207.d.html?from=qudao"],"add":true,"x":-153.41,"z":345.73,"w":0.5,"d":0.4,"evidence":"按施工发现时的0.5×0.4米小泉口示意，现状待核。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 wangshui:{"id":71,"label":"望水泉","style":"wall","description":"万竹园西院，长方池与过水桥。方志原长20米，因现有模型两侧翼廊位置，池长暂缩至13米。","photos":["https://www.sohu.com/a/290783261_100280025"],"sources":["https://www.openstreetmap.org/node/5495029219","https://shandong-chorography.org/database/b1/section/4/article/202/"],"add":true,"court":true,"x":-945,"z":1117,"w":13.0,"d":9.8,"evidence":"万竹园西院，长方池与过水桥。方志原长20米，因现有模型两侧翼廊位置，池长暂缩至13米。平面、位置和高差结合现场照片与地图估计。"},
 quiluquan:{"id":147,"label":"启禄泉","style":"well","description":"启明街41号院内水泥井，按济南地名资料取直径0.42米。","photos":[],"sources":["https://www.openstreetmap.org/node/5693158945","https://news.e23.cn/jnnews/2021-01-22/202101221412794.html","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":24,"x":-665.56,"z":148.24,"w":0.42,"d":0.42,"evidence":"启明街41号院内水泥井，按济南地名资料取直径0.42米。参考文字资料与地图点位，局部形制和高度推估，现状待核。"},
 zhuoyingchi:{"id":601,"label":"濯缨池","style":"shore","description":"李清照纪念堂北侧，按地图布置南侧弯岸与报道中的石板步道，沿用原有池面。","photos":[],"sources":["https://www.openstreetmap.org/node/6243597247","https://news.e23.cn/jnnews/2025-10-15/2025A1500202.html","https://www.openstreetmap.org/way/666830273"],"polygon":[[-5.62,0.31],[1.01,0.91],[5.61,-0.7]],"view":[-732.95,910.49,0.44,15.393,35,158],"x":-732.95,"z":910.49,"w":12.0,"d":2.25,"evidence":"李清照纪念堂北侧，按地图布置南侧弯岸与报道中的石板步道，沿用原有池面。外形依据地方志，具体尺寸除注明外均为估计，现状未核。"},
 qifuquan:{"id":148,"label":"启福泉","style":"well","description":"启明街35号院，低井沿内可见凹凸砖石，井径按照片估算。","photos":["https://jinan.dzwww.com/qcxw/lixiaqu/201911/d20191122_4112796.htm"],"sources":["https://www.openstreetmap.org/node/5693158946","https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html"],"add":true,"n":18,"view":[-681.94,134.12,0.132,2.346,56,12],"x":-681.94,"z":134.12,"w":0.58,"d":0.58,"evidence":"启明街35号院，低井沿内可见凹凸砖石，井径按照片估算。平面、位置和高差结合现场照片与地图估计。"}
}
const heights={"玛瑙泉":1.5965,"汇波泉":8.5776,"胤嗣泉":1.03726,"金虎泉":5.707,"一虎泉":6.31717,"九女泉":1.55856,"琵琶泉":1.5965,"芙蓉泉":2.51,"散水泉":1.3025,"腾蛟泉":2.934,"玉环泉":1.964,"卧牛泉":1.3025,"金线泉":1.3025,"漱玉泉":1.3025,"杜康泉":0.315,"舜井":1.498,"古鉴泉":1.85,"皇华泉":1.3025,"柳絮泉":1.3025,"老金线泉":0.8855,"酒泉":0.97066,"湛露泉":1.04832,"洗钵泉":0.88651,"满井泉":1.3025,"登州泉":0.426,"花墙子泉":1.3025,"马跑泉":1.15875,"东高泉":2.028,"白云泉":0.426,"贤清泉":0.94653,"濂泉":0.79223,"裕宏泉":0.426,"聪耳泉":0.426,"官家池":0.96918,"青泉":0.426,"古温泉":2.855,"玉泉":1.70536,"东流泉":0.315,"月牙泉":2.89,"虬溪泉":1.04044,"七十三泉":1.02465,"饮虎池":2.687,"厚德泉":0.8855,"濋泉":0.315,"溪亭泉":3.61502,"无忧泉":1.69124,"任泉":1.3025,"五莲泉":1.8058,"豆芽泉":1.3025,"存心泉":1.3025,"承运泉":1.3025,"小王府池":2.158,"神庭泉":0.315,"南芙蓉泉":0.315,"雪泉":1.3025,"太极泉":0.315,"太乙泉":3.06,"石湾泉":1.03015,"潭西泉":1.03719,"回马泉":1.2565,"北洗钵泉":1.3025,"五龙潭":1.62118,"螺丝泉":1.02816,"双忠泉":1.983,"东蜜脂泉":0.315,"岱宗泉":0.315,"刘氏泉":0.426,"感应井泉":1.3025,"司家井":0.315,"对波泉":5.8146,"青龙泉":1.7695,"兴隆泉":0.4885,"九角泉":1.3025,"佐泉":0.315,"起凤泉":0.426,"武库泉":0.807,"云楼泉":0.315,"知鱼泉":0.315,"玉枕泉":0.426,"平泉":0.315,"凤翥泉":1.3025,"玉乳泉":0.426,"福德泉":0.741,"孟家井":0.237,"放生池":1.3025,"公界泉":0.4265,"太平井":0.4585,"不匮泉":0.315,"状元井":0.51,"启喜泉":0.315,"华家井":0.5345,"启寿泉":0.372,"扇面泉":0.426,"板桥泉":2.215,"灰池泉":5.15,"寿康泉":0.996,"忠义泉":0.315,"王庙泉":0.315,"龙凤泉":0.315,"芙蓉泉东侧新泉":0.315,"望水泉":1.4535,"启禄泉":0.315,"濯缨池":0.55701,"启福泉":0.254}
export const fountains=Object.fromEntries(Object.entries(entries).map(([key,data])=>[key,create(data)]))
