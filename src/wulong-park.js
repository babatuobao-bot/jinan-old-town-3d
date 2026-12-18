// WGS84-derived park detail pass. +x is east, +z is south, water is at 0.18 m.
// Independent from the landmark meshes so there is one extra draw call.
const {PI,cos,sin,sqrt,hypot,atan2}=Math
const tau=2*PI, stone=0x9b998c, pale=0xd8d3c1, ink=0x363939, jade=0x306764
const bronze=0x654c39, vermilion=0x953e25, sides=[-1,1]
const d2r=PI/180, white=0xffffff
function generator(seed){
 return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
}
// Ceramic relief, drawn here from curves. No photographs are sampled.
function ceramic(c){
 const rand=generator(173)
 const gradient=c.createLinearGradient(0,0,0,320)
 gradient.addColorStop(0,'#175673');gradient.addColorStop(.42,'#307e95');gradient.addColorStop(1,'#247083')
 c.fillStyle=gradient;c.fillRect(0,0,2048,320)
 c.lineCap='round';c.lineJoin='round'
 function relief(path,weight=3){
  for(const [dy,col] of [[3,'#0d4058'],[-2,'#70b7bf'],[0,'#348ea6']]){
   c.save();c.translate(0,dy);c.strokeStyle=col;c.lineWidth=weight;c.stroke(path);c.restore()
  }
 }
 for(let j=0;j<35;j++){
  const x=j*62,y=48+rand()*193,r=21+rand()*24
  c.save();c.translate(x,y)
  for(let i=0;i<4;i++){
   const p=new Path2D()
   p.moveTo(-r*.36,i*6)
   p.bezierCurveTo(-r*2.1,-r+i*6,r*.6,-r*1.5+i*6,r*.8,0)
   p.bezierCurveTo(r,1.23*r,-r*.76,r*.89-i*3,-r*.24,r*.28-i*4)
   relief(p,2.5)
  }
  c.restore()
 }
 for(let row=0;row<7;row++){
  const p=new Path2D()
  for(let j=-5;j<415;j++){
   const x=j*5,y=257+row*8+sin(j*.26)*14+cos(j*.14)*7
   if(j===-5)p.moveTo(x,y)
   else p.lineTo(x,y)
  }
  relief(p,3.1)
 }
 function dragon(x,y,dir,tilt,bend){
  c.save();c.translate(x,y);c.scale(dir,1);c.rotate(tilt)
  function profile(t){
   return [-155+305*t,59*sin(t*7+bend)+18*cos(t*9.2+bend)+19*t]
  }
  const line=new Path2D()
  for(let i=0;i<=60;i++){
   const [x,y]=profile(i/60)
   if(!i)line.moveTo(x,y)
   else line.lineTo(x,y)
  }
  relief(line,43)
  for(let j=0;j<50;j++){
   const [a,b]=profile(.012+j*.019),[u,v]=profile(.017+j*.019)
   c.save();c.translate(a,b);c.rotate(atan2(v-b,u-a));c.scale(.578+j*.009,.52+j*.01)
   const arc=new Path2D('M-6 -24 Q5 -28 12 -21 L0 -15 Q-10 -8 0 -4 Q-11 3 -2 8 Q-12 14 -4 19')
   relief(arc,3.4);c.restore()
  }
  for(const t of [.29,.73]){
   c.save();c.translate(...profile(t))
   const down=t>.5?-1:1;c.scale(1,down)
   relief(new Path2D('M0 2 Q19 -27 38 -23 L60 -55'),15)
   for(const s of [-1,0,1])relief(new Path2D('M59 -54 q'+(6+18*s)+' -22 '+(14+15*s)+' -23'),4)
   c.restore()
  }
  c.translate(...profile(1));c.rotate(-.24)
  for(let j=0;j<9;j++){
   const q=new Path2D()
   q.moveTo(-7,-12+j*4);q.quadraticCurveTo(-39,17-j*7,-54,1-j*7)
   relief(q,4.6)
  }
  relief(new Path2D('M-6 -12 L-43 -47 L-77 -50 M-43 -47 l-17 -23 M8 -16 L-21 -56 L-18 -72 M-21 -56 L-38 -64'),7)
  const head=new Path2D('M-20 -15 Q0 -38 22 -18 L39 -21 Q61 -14 49 -5 L15 1 Q15 17 42 13 Q27 38 7 24 L-23 11 Z')
  c.fillStyle='#3991a8';c.fill(head);relief(head,5)
  relief(new Path2D('M22 -17 Q38 -29 16 -34 Q-11 -36 -26 -18 M2 1 q10 42 -38 42 q-18 -8 -6 -15 M42 -11 Q76 -13 67 -41 Q55 -54 46 -47'),3.4)
  for(const [u,v,r] of [[9,-15,8],[37,-13,4]]){
   c.beginPath();c.arc(u,v,r,0,tau);c.fillStyle='#9ac3b6';c.fill()
   c.beginPath();c.arc(u+1,v,r*.61,0,tau);c.fillStyle='#153b4b';c.fill()
  }
  c.restore()
 }
 dragon(218,144,-1,.053,1.8);dragon(634,149,1,-.09,1.41)
 dragon(1010,168,1,-.31,-1.01);dragon(1416,136,-1,.087,.34);dragon(1808,151,1,-.155,1.57)
 for(let j=0;j<16000;j++){
  c.fillStyle=j%2?'#10405325':'#e3f4ff25';c.fillRect(rand()*2048,rand()*320,1+rand(),1)
 }
 for(let i=0;i<16;i++){c.fillStyle='#12394935';c.fillRect(i*128,0,1.7,320)}
}
const texts=[
 ['魚觀潭龍','#d7d4ca','#2a2c2e'],['臺樓水近','#c5c5b8','#126c64'],
 ['秋千義忠','#30221a','#f3cd73'],['祠瓊秦','#251b13','#f4ce77'],
 ['五龍潭','#b8ad92','#245d4e'],['潭西泉','#aba79c','#285f55'],
 ['黃驃銅鐧隋唐業','#251c14','#e8c372'],['大義精忠海岱魂','#251c14','#e8c372'],
 ['千載神龍潛潭底','#e6e3dc','#29343c'],['一城山色映湖心','#e6e3dc','#29343c']
]
export function wulongParkAtlas(source,night){
 const out=document.createElement('canvas')
 out.width=out.height=source.image.width
 const c=out.getContext('2d')
 c.drawImage(source.image,0,0)
 c.scale(out.width/2048,out.height/2048)
 c.fillStyle=night?'#000':'#2d6a77';c.fillRect(0,1024,2048,512)
 if(!night){
  const plate=document.createElement('canvas');plate.width=2048;plate.height=320
  ceramic(plate.getContext('2d'))
  for(let i=0;i<4;i++)c.drawImage(plate,512*i,0,512,320,512*i+7,1031,498,498)
 }
 texts.forEach(([label,bg,fg],i)=>{
  const vertical=i>3,k=vertical?i-4:i
  c.save()
  c.translate(vertical?1536+(512/6)*k:0,vertical?1536:1536+k*128)
  const w=vertical?512/6:512,h=vertical?512:128
  c.fillStyle=night?'#080909':bg;c.fillRect(0,0,w,h)
  if(i>=2&&i!==4&&i!==5&&i<8){
   c.strokeStyle=night?'#120e07':'#ae8f48';c.lineWidth=3
   for(let d=11;d<20;d+=5)c.strokeRect(d,d,w-d*2,h-d*2)
  }
  c.textAlign='center';c.textBaseline='middle'
  c.fillStyle=night?(i===3||i===2?'#72511d':'#080809'):fg
  c.font='bold '+(vertical?(label.length>4?53:65):80)+'px "Kaiti SC",KaiTi,STKaiti,serif'
  Array.from(label).forEach((letter,j)=>{
   const t=(j+.5)/label.length
   c.fillText(letter,vertical?512/12:35+442*t,vertical?24+469*t:67)
  })
  c.restore()
 })
 const texture=new source.constructor(out)
 texture.colorSpace=source.colorSpace;texture.anisotropy=4;texture.needsUpdate=true
 return texture
}
function panel(g,n,x,y,z,w,h,angle=0){
 const v=n>3,k=v?n-4:n
 g.local(x,z,angle,()=>{
  const b=v?.013:.751-k*.252
  g.quad([-w/2,y-h/2,0],[w/2,y-h/2,0],[w/2,y+h/2,0],[-w/2,y+h/2,0],white,v?15:12,
   v?(k*512/6-4)/496:.01,b,v?((k+1)*512/6-11)/496:.99,b+(v?.976:.24))
 })
}
// Rings of irregular points describe ledges and shadowed fractures.
export function karst(g,x,y,z,w,h,d,c,k=0){
 function point(row,i){
  const a=i*tau/8+.11*sin(row*2+k),scale=[.78,1,.97,.68][row]*(1+.12*sin(3.5*i+k*9))
  return [x+w*.5*(scale*sin(a)+.05*row*sin(k)),y+h*([0,.32,.73,.93][row]+.047*sin(i+row*2+k)),z+d*.5*scale*cos(a)]
 }
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  for(let l=0;l<3;l++)g.quad(point(l,i),point(l,j),point(l+1,j),point(l+1,i),c)
  g.triangle(point(3,i),point(3,j),[x,y+h,z],c)
  if(y>.1)g.triangle(point(0,j),point(0,i),[x,y,z],c)
 }
}
export function foliage(g,x,y,z,size,r,leaves=14){
 for(let i=0;i<leaves;i++){
  const a=tau*r(),l=(.37+.6*r())*size,h=(.38+r()*.6)*size
  const u=x+l*sin(a),v=z+l*cos(a),b=.095*size
  const p=[(x+u)/2+b*cos(a),y+h*.77,(z+v)/2-b*sin(a)]
  const q=[(x+u)/2-b*cos(a),y+h*.77,(z+v)/2+b*sin(a)]
  const col=i%2?0x557d34:0x749449
  g.triangle([x,y,z],p,q,col);g.triangle(p,[u,y+h*.63,v],q,col)
 }
}
function edge(g,line,fn){
 for(let i=1;i<line.length;i++){
  const [x,z]=line[i-1],[u,v]=line[i]
  g.local((x+u)/2,(z+v)/2,atan2(z-v,u-x),()=>fn(hypot(u-x,v-z),i))
 }
}
function lifeRing(g,x,y,z,r){
 const p=(i,j)=>{
  const a=tau*i/32,b=tau*j/5,t=r*(1+.195*cos(b))
  return [x+sin(a)*t,y+cos(a)*t,z+r*.195*sin(b)]
 }
 for(let i=0;i<32;i++)for(let j=0;j<5;j++)g.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),i%8<2?pale:0xdc4817)
}
function wall(g){
 // The existing scene has an 8 m screen. Keep it as the core inside the wider survey envelope.
 g.local(-930.91,624.19,-2.46*d2r,()=>{
  const w=11.8
  for(const [y,h,d,s,c] of [[.136,.27,1.693,0,stone],[.311,.102,1.594,.087,pale],[.562,.414,1.48,.25,0x949188],[.839,.135,1.651,.14,pale],[.971,.147,1.473,.28,0xb9b4a7],[2.119,2.16,1.126,.574,0xa4a69e],[3.246,.204,1.289,.334,stone]]){
   g.box(0,y,0,w-s,h,d,c,2)
  }
  for(const s of sides){
   g.local(0,0,s===1?0:PI,()=>{
    g.box(0,2.046,.699,10.388,1.767,.088,0x1d3438)
    for(let i=0;i<4;i++){
     const x=(i-2)*2.53
     g.quad([x,1.26,.752],[x+2.53,1.26,.752],[x+2.53,2.84,.752],[x,2.84,.752],white,8+i)
    }
    for(const a of sides){
     g.box(0,2.05+a*.863,.74,10.436,.066,.068,0x324245)
     g.box(a*5.184,2.048,.74,.078,1.776,.076,0x37474a)
    }
    for(let i=0;i<46;i++){
     const x=(i-22.5)*.255
     g.box(x,3.369,.62,.106,.147,.44,ink)
     g.box(x,3.469,.762,.217,.111,.149,jade)
     g.local(x,.854,0,()=>g.pillar(0,0,3.385,.094,.061,0x3f756b,.042,7))
    }
    g.quad([-6.03,3.486,.886],[6.03,3.486,.886],[5.695,3.915,0],[-5.695,3.915,0],0x23817c,1)
    if(s===1)g.box(0,3.713,0,11.56,.411,.853,0x285953,0,11.39,.141)
    if(s===1)g.box(0,3.972,0,11.42,.151,.176,0x2d645d)
    g.pillar(5.54,0,3.889,.307,.183,jade,.115,6)
   })
  }
  g.box(0,.047,2.187,13.224,.094,3.296,0xa39e8f,7)
 })
}
// A carp is kept just within the water surface. The half cross sections follow a
// curved spine, with a separate forked tail, pectoral fins and markings.
export function fish(g,x,z,a,len,k){
 if(g.school)g=g.school
 const start=g.vertices.length/3
 const pigment=[0x243331,0xaa4a28,0x71301b,0x1b312e,0xc3892d,0xa8a290,0x31403a,0xcc5123,0xc1bba1][k%9]
 const rim=k%3===0?0x263937:0x6c6451
 g.local(x,z,a,()=>{
  const point=(i,s)=>{
   const w=[.028,.111,.114,.092,.035,.018][i]*len
   const t=i/5
   return [len*(-.414+t*.72),.188+w*.47*(1-Math.abs(s)),w*s+.081*len*sin(t*4.7+k)]
  }
  for(let i=0;i<5;i++)for(const s of sides){
   const tint=(k%9===8||k%9===7)&&i===2?0xc05329:pigment
   g.quad(point(i,s),point(i+1,s),point(i+1,0),point(i,0),tint)
  }
  for(const s of sides){
   const tip=[len*.515,.191,point(5,0)[2]+len*.115*s]
   g.triangle(point(4,s),tip,[len*.412,.194,point(5,0)[2]],pigment)
   g.triangle(point(1,s),point(3,s),[.012*len,.186,point(1,s)[2]+s*.091*len],rim)
  }
 })
 if(g.motion){
  for(let i=start;i<g.vertices.length/3;i++)g.motion.push(x,z,a,len)
 }
}
function fishPools(g){
 const r=generator(641)
 fishSchool(g,-920.72,553.03,3.545,4.005,63,r)
 fishSchool(g,-913.471,575.111,6.313,1.302,31,r)
 fishSchool(g,-935.13,572.496,1.812,1.18,18,r)
}
function bench(g,width,y){
 g.box(0,y+.396,0,width,.109,.485,0xb3afa0)
 const num=Math.ceil(width/1.69)
 for(let i=0;i<num;i++)g.box(width*((i+.5)/num-.5),y+.184,0,.172,.368,.336,stone)
}
function bank(g,line){
 edge(g,line,(l)=>{
  const n=Math.ceil(l/1.15)
  for(let j=0;j<n;j++){
   const x=l*((j+.5)/n-.5)
   g.box(x,.28,.075,l/n-.004,.56,.669,0x817d73,2)
   g.box(x,.564,.078,l/n-.009,.145,.72,0xc5c3b7)
  }
  if(l>2)bench(g,l-.28,.636)
 })
}
function pavilionBank(g){
 g.local(-932.67,553.76,86.53*d2r,()=>{
  for(const s of sides){
   g.local(s*5.86,-.213,s*PI/2,()=>{
    for(let j=-1;j<=1;j++){
     g.box(j*3.631,2.371,0,3.212,2.174,.073,0x493f38)
     g.panel(j*3.631,2.371,.045,3.095,2.013,white,6)
     g.box(j*3.631,6.44,0,3.212,2.241,.073,0x493f38)
     g.panel(j*3.631,6.44,.045,3.095,2.094,white,6)
    }
    g.box(0,4.461,.076,12.419,.234,.168,0x36575e)
    g.box(0,4.462,.165,12.281,.177,.027,white,4)
   })
  }
  g.box(0,3.77,6.614,3.35,.942,.102,0x343638)
  panel(g,0,0,3.77,6.679,3.24,.839)
  g.box(0,8.828,6.285,1.211,.518,.141,0x7d2d27)
  g.box(0,4.337,6.864,12.431,.304,.467,0x213656)
  g.box(0,4.071,6.847,12.273,.124,.534,0x343f50)
  for(let i=-3;i<=3;i++)g.panel(i*1.735,4.354,7.105,1.723,.232,white,4)
  g.box(0,4.456,7.121,12.47,.065,.097,0x2e6c78)
  for(const s of sides){
   g.box(1.83*s,2.056,6.393,.312,2.33,.143,0xe6e3dc)
   panel(g,s===1?8:9,1.83*s,2.056,6.475,.281,2.301)
   for(const j of [0,1,2]){
    const x=s*(1.39+2.03*j)
    g.pillar(x,6.574,2.879,.143,.08,0xbb8942,.073,8)
    g.pillar(x,6.574,3.018,.161,.095,vermilion,.24,10)
    g.pillar(x,6.574,3.179,.133,.24,0xae2f28,.198,10)
    g.pillar(x,6.574,3.312,.074,.198,vermilion,.084,10)
    g.pillar(x,6.574,3.386,.247,.015,ink,.012,5)
   }
   g.box(5.628*s,2.09,6.075,.087,1.272,.122,bronze)
   g.box(0,4.44+s*.159,6.609,12.253,.067,.219,0x33547b)
   g.box(5.72*s,6.581,0,.174,.211,12.395,0x485c55)
  }
  for(let i=-3;i<=3;i++){
   g.box(i*1.765,4.394,6.546,1.765,.294,.115,white,4)
   for(const s of sides){
    const x=i*1.593,z=6.893
    const h=5.127
    g.quad([x,h+.256,z],[x+.017,h+.282,z],[x+.281*s,h+.017,z],[x+.264*s,h,z],jade)
    g.quad([x,h-.256,z],[x+.017,h-.282,z],[x+.281*s,h-.017,z],[x+.264*s,h,z],jade)
   }
  }
  g.box(0,5.547,6.752,11.3,.087,.089,0x444c4c)
  g.box(0,4.666,6.745,11.47,.054,.148,0x24455a)
  for(let i=0;i<59;i++)g.box(.19*(i-29),5.099,6.756,.027,.863,.033,0x325b60)
  lifeRing(g,-5.399,2.334,6.361,.316)
  g.box(0,.303,8.37,14.32,.606,.679,stone,2)
  for(let i=0;i<13;i++)g.box((i-6)*1.103,.644,8.366,1.099,.102,.714,pale)
  g.box(0,.803,8.62,13.991,.068,.059,ink)
  for(let j=0;j<=11;j++)g.box(13.8*(j/11-.5),.741,8.614,.092,.202,.092,stone)
 })
 // The low stone seats and the four-character panel continue around the bank.
 bank(g,[[-931.65,516.39],[-934.13,546.02],[-923.58,547.05]])
 bank(g,[[-925.02,562.89],[-929.45,562.68],[-929.64,568.01],[-939.56,567.42]])
 bank(g,[[-925.71,575.52],[-904.59,578.15]])
 g.local(-934.075,567.968,-.063,()=>{
  g.box(0,.397,0,4.62,.786,.484,0xaaa69a)
  panel(g,1,0,.474,.251,4.42,.577)
 })
 g.local(-930.432,569.07,1.539,()=>lifeRing(g,0,1.19,0,.361))
 g.local(-937.26,575.677,PI-.267,()=>{
  karst(g,0,0,0,1.627,.73,.956,stone,1)
  g.box(0,.647,.152,.357,.876,.173,0xada38b)
  panel(g,5,0,.657,.246,.294,.754)
 })
 // A straight landing by the rock edge fills the short gap to Deyue Pavilion.
 g.box(-939.62,.337,572.78,1.994,.674,3.965,stone,2)
 g.box(-939.62,.703,572.78,2.068,.092,4.016,pale,7)
 fishPools(g)
}
function reeds(g,x,z,h,r){
 for(let j=0;j<11;j++){
  const a=tau*r(),l=(.31+r()*.76)*h,b=l*.084
  const u=x+cos(a)*.32*l,v=z+sin(a)*.32*l
  const p=[x+cos(a)*.11,.13,z+sin(a)*.11]
  g.triangle(p,[u+sin(a)*b,.58*l+.17,v-cos(a)*b],[u,.16+l,v],j%2?0x7b9b3f:0x60812e)
 }
}
function rockBank(g,line,r,scale=1){
 const col=[0x89867f,0xaca997,0x8f9086,0xbcb6a2,0x918e7f]
 edge(g,line,l=>{
  const n=Math.max(1,Math.round(l/(1.36*scale)))
  for(let i=0;i<n;i++){
   const x=l*((i+.5)/n-.5),z=(r()-.5)*.37,h=(.442+.463*r())*scale
   karst(g,x,.02,z,l/n*1.392,h,scale*(1.006+.625*r()),col[Math.floor(r()*5)],r()*7)
   if(r()>.6)foliage(g,x,h*.864,z,.531,r)
  }
 })
}
function eastStone(g){
 const r=generator(331)
 // Photo reference is the green inscription on the pale rock opposite Mingshi.
 g.local(-891.82,547.98,-1.848,()=>{
  for(let i=-3;i<=3;i++){
   const z=.621*r()
   karst(g,i*1.22,0,z,2.18,.737+r()*.444,1.811,stone,i)
   if(i!==0)foliage(g,i*1.22,.766,z-.236,.724,r)
  }
  karst(g,0,.471,0,1.384,2.971,1.061,0xb7ac8e,5)
  karst(g,.129,2.967,0,1.033,.57,.992,0xb6ab91,8)
  g.box(-.04,1.996,.508,.493,2.158,.199,0xb9ae96)
  panel(g,4,-.04,2.01,.615,.404,1.949)
  karst(g,-.578,.496,.372,.989,.691,.813,0xaa9984,31)
 })
}
function smallBridge(g,line){
 edge(g,line,(width)=>{
  g.box(0,.763,0,width+.02,.078,1.88,stone,7)
  const count=Math.ceil(width/1.736)
  for(const s of sides){
   const z=s*.873
   g.box(0,1.447,z,width,.118,.179,0xbfbbae)
   g.box(0,.872,z,width,.167,.153,0xaaa89b)
   for(let j=0;j<count;j++){
    const x=width*((j+.5)/count-.5)
    g.box(x,1.17,z,width/count-.124,.411,.109,0xb4b4a8)
    g.box(x,1.17,z+s*.059,width/count-.264,.269,.032,stone)
    g.box(x,1.17,z+s*.078,width/count-.349,.191,.012,0xaaa99c)
   }
   for(let j=0;j<=count;j++){
    const x=width*(j/count-.5)
    g.box(x,1.216,z,.22,.877,.232,0xc4c1b4)
    g.box(x,1.676,z,.246,.098,.252,pale,0,.172,.186)
   }
  }
 })
}
function lianSpring(g){
 const r=generator(297)
 rockBank(g,[[-979.25,444.27],[-972.2,442.82],[-969.48,439.336],[-963.46,435.277],[-961.018,434.79]],r,.86)
 rockBank(g,[[-978.12,435.81],[-971.026,435.104],[-968.855,433.02],[-968.952,431.805],[-971.705,428.124]],r,.74)
 for(let j=0;j<5;j++){
  reeds(g,-975+j*.86,441.994-j*.27,.581,r)
  fish(g,-973.24+j*.74,438.306,3.021,.332,j+1)
 }
 smallBridge(g,[[-957.77,430.95],[-960.86,435.49]])
}
function apron(g,r){
 const contour=[[-828.32,612.74],[-827.66,610.65],[-824.46,609.59],[-819.54,611.35],[-820.01,613.16],[-822.04,614.38],[-827.72,614.79],[-828.32,612.74]]
 edge(g,contour,(l,i)=>{
  const n=Math.ceil(l/.875)
  for(let j=0;j<=n;j++){
   const x=l*(j/n-.5),z=-.168-r()*.191
   const c=[0x4d5146,0x575849,0x676456,0x4f504b,0x706c62][Math.floor(r()*5)]
   const h=.599+r()*.329
   karst(g,x,.043,z,1.986,h,1.5+r()*.531,c,9*i+j)
   karst(g,x+.131,.318,z-.674,1.062,.336*r()+.136,.893,0x595c47,i+j)
   if(r()>.51)foliage(g,x+.17,h*.786,z,.261+r()*.228,r)
   if(r()>.5)reeds(g,x,z-.877,.509,r)
  }
 })
 // Dark ledges on the outer face, under the runoff.
 for(let i=0;i<35;i++){
  const a=2.399*i,t=r()
  const rad=1.451+t*.343
  karst(g,-823.9+rad*sin(a),.573+1.654*r(),612.17+rad*cos(a),.416+.396*t,.315+.962*r(),.763,r()>.5?0x464438:0x636155,i)
 }
 for(let j=0;j<34;j++){
  const x=-828.249-r()*.822,z=611.126+1.947*r(),h=.219+r()*.267
  karst(g,x,.127,z,.457,h,.334,j%3===0?0xa4bcb5:0x62645b,j)
 }
}
function fineSpray(g,r){
 for(let j=0;j<84;j++){
  const a=4.851+r()*.357-.192,x0=.61*(r()-.5)
  const z0=1.192+r()*.243,reach=1.248+r()*.183
  const white=j%4===1?0xf6f7f0:j%3===0?0xa7bbb6:0xe2e9e4
  const w=.004+r()*.021
  const p=(k,l)=>{
   const t=k/9,z=z0+reach*(1-(1-t)**3)
   const x=x0+.094*sin(t*6.15+j)+w*l
   return [x*cos(a)+z*sin(a),3.055-.213*t-2.029*t*t,z*cos(a)-x*sin(a)]
  }
  for(let k=0;k<9;k++)if(k>3||r()>.336)g.quad(p(k,0),p(k,1),p(k+1,1),p(k+1,0),white)
  for(let i=0;i<3;i++){
   const x=-2.262-.612*r(),y=.701+.377*r(),z=.344+(r()-.5)*1.315
   g.triangle([x,y,z],[x-.047,y-.033,z],[x-.029,y+.027,z+.093],white)
  }
 }
}
function screenGreen(g,x,z,n,r){
 for(let k=0;k<n;k++){
  const y=.545+.292*r()
  karst(g,x+.618*k,.053,z,1.246,y,.903,k%2?0x3a5e2d:0x496b2d,k)
  for(let i=0;i<3;i++)foliage(g,x+.618*k+.267*(i-1),y*.645,z+.209,.382,r,9)
 }
}
function ginkgo(g,r){
 g.local(-939.13,622.31,0,()=>{
  const bark=0x564534
  g.pillar(0,0,.01,.95,.428,bark,.276,10)
  g.pillar(0,0,.91,9.48,.284,bark,.058,10)
  for(let j=0;j<16;j++){
   const h=2.953+j*.441,l=2.987-j*.095,dy=1.865+.712*r()
   g.local(0,0,j*2.399,()=>{
    const radius=.088+.029*r()
    for(let k=0;k<6;k++){
     const p=(i,b)=>[radius*cos(i*tau/6)*(1-.55*b),h+dy*b,l*b+radius*sin(i*tau/6)*(1-.55*b)]
     g.quad(p(k,0),p(k+1,0),p(k+1,1),p(k,1),bark)
    }
    for(let i=0;i<3;i++){
     const x=r()-.5,y=h+dy-.579+r(),z=l*(.499+i*.239)
     const c=[0x65763a,0x94a543,0xabb846,0x819240][(i+j)%4]
     karst(g,x,y,z,1.644,1.923,1.822,c,i+j)
     for(let m=0;m<36;m++){
      const a=tau*r(),x0=x+.863*sin(a),z0=z+.929*cos(a),y0=y+r()*1.826
      const w=.131+.205*r()
      g.triangle([x0-w,y0,z0],[x0+w,y0+.098,z0+.178],[x0+w*.138,y0+.314,z0+w*.783],m%5===0?0xaab54e:c)
     }
    }
   })
  }
 })
}
function extraShore(g,r){
 ginkgo(g,generator(669))
 screenGreen(g,-941.929,623.922,8,r)
 screenGreen(g,-924.6,624.06,6,r)
 screenGreen(g,-979.603,430.052,9,r)
 g.local(-973.56,434.038,-.101,()=>bench(g,3.628,.094))
 g.local(-964.592,431.06,-.238,()=>bench(g,2.914,.066))
 for(let k=0;k<6;k++)reeds(g,-968+k*.503,437.782-k*.198,.498+r()*.318,r)
 for(let k=0;k<3;k++){
  g.local(-972.27+k*2.3,443.54+k*.167,0,()=>{
   const p=(r,k)=>[r*sin(k*tau/8),.252,r*cos(k*tau/8)]
   g.pillar(0,0,.034,.22,.482,stone,.544)
   for(let i=0;i<8;i++)g.triangle(p(.544,i),p(.544,i+1),[0,.253,0],pale)
  })
 }
}
function moonSpring(g){
 const r=generator(432)
 apron(g,r)
 extraShore(g,r)
 rockBank(g,[[-837.22,621.941],[-830.45,622.536],[-828.979,620.884],[-821.654,621.581],[-815.5,613.546],[-814.39,609.894]],r)
 rockBank(g,[[-815.774,606.569],[-822.112,605.863],[-828.864,606.586],[-835.66,610.62],[-837.456,621.64]],r)
 smallBridge(g,[[-813.09,604.97],[-812.63,609.53]])
 g.local(-823.9,612.17,0,()=>{
  fineSpray(g,r)
  // The spring emerges from a broad, overhanging cap of dark wet limestone.
  // The contiguous apron follows the island hole in OSM relation 8528921.
  const palette=[0x504942,0x665d4d,0x54534a,0x484944,0x777567]
  for(let i=0;i<16;i++){
   const a=i*tau/16,x=3.407*sin(a),z=1.984*cos(a)
   const h=.371+r()*.189
   karst(g,x,.031,z,1.982,h,1.654,palette[i%5],i)
   if(i%3===0)reeds(g,x,z,.427,r)
  }
  karst(g,0,0,.021,6.08,.403,3.71,0x77786b,4)
  for(let i=0;i<11;i++){
   const a=tau*i/11,x=1.188*sin(a),z=1.198*cos(a)
   karst(g,x,.224,z,1.201,1.723+r()*.796,1.09,palette[i%5],i+2)
   if(i%2===1)karst(g,x*1.183,.353,z*1.193,.571,.664,.57,0x57633c,2*i)
   karst(g,x*1.204,1.73+r()*.266,z*1.199,1.567,.835+r()*.448,1.311,palette[(i+1)%5],i*5)
  }
  karst(g,.078,2.341,-.081,3.253,.785,3.073,0x827e70,9)
  karst(g,-.012,2.847,-.043,1.68,.387,1.534,0x65645f,5)
  for(const a of [.218,1.817,3.462,4.855]){
   g.local(0,0,a,()=>{
    for(let i=0;i<44;i++){
     const x=(r()-.5)*.794,w=.009+r()*.029,z=.014+r()*.167
     const color=i%7<2?0xf6faf6:i%7===4?0x9ab2b0:0xcdded9
     const point=(j,u)=>{
      const q=j/7
      return [x+u+.037*sin(7*q+i),3.057-2.353*q*q,.746+q*(2.502+z)-.487*q*q]
     }
     for(let j=0;j<7;j++)if(j===0||r()>.038)g.quad(point(j,0),point(j,w),point(j+1,w),point(j+1,0),color)
     const m=r()*.61+.25
     g.triangle([x,.352,2.93+z],[x+w,.321,2.93+z],[x+.037,.311+r()*.382,2.94+z+m*.239],color)
    }
   })
  }
 })
}
// Three animal-mask feet, ornament bands, ring handles and open mouth of the
// courtyard ding. The bronze body is a turned section, not an image plane.
function ding(g){
 const shell=[[1.534,.591],[1.548,.727],[1.687,.73],[1.735,.779],[1.806,.766],[1.832,.811],[1.926,.821],[1.934,.712],[1.813,.693],[1.703,.682],[1.551,.746],[1.388,.811],[1.119,.788],[.987,.66],[.876,.427],[.845,.163]]
 for(let j=1;j<shell.length;j++){
  const [y,a]=shell[j-1],[Y,b]=shell[j]
  const col=j===7||j===5?0x886b47:j>7?0x574a39:0x302e27
  g.pillar(0,0,y,Y-y,a,col,b,36)
 }
 for(let i=0;i<36;i++){
  const p=j=>[.596*sin(j*tau/36),1.534,.596*cos(j*tau/36)]
  g.triangle(p(i),p(i+1),[0,1.534,0],0x171817)
 }
 for(let i=0;i<32;i++)g.local(0,0,tau*i/32,()=>{
  g.box(0,1.847,.791,.123,.106,.059,0x584b37)
  g.box(0,1.847,.822,.087,.053,.014,0x938067)
  g.box(0,1.513,.752,.091,.084,.046,0x8a795e)
 })
 for(let i=0;i<3;i++)g.local(0,0,tau*i/3,()=>{
  g.pillar(0,.535,.342,.649,.117,0x4c4234,.175,10)
  g.pillar(0,.574,.287,.106,.172,bronze,.131,10)
  for(let j=-1;j<=1;j++)g.pillar(.086*j,.746,.292,.102,.052,0x574e42,.046,8)
  karst(g,0,.755,.601,.439,.409,.323,0x745b41,5)
  for(const s of sides){
   karst(g,.071*s,.918,.73,.087,.072,.101,0x2f3028,3)
   g.box(.073*s,1.01,.731,.133,.045,.051,0x927355)
  }
  g.box(0,.894,.754,.087,.079,.085,bronze)
  g.box(0,1.243,.805,.168,.297,.062,0x6e5c44)
  for(let j=-2;j<=2;j++)g.box(0,1.231+j*.051,.838,.119,.014,.013,0x9e8264)
 })
 for(const s of sides){
  for(const k of sides)g.box(s*.722,2.092,k*.154,.114,.38,.097,0x65523f)
  g.box(s*.722,2.275,0,.127,.103,.406,0x695949)
 }
 g.box(0,.065,0,2.522,.13,2.52,0x807e79)
 g.box(0,.211,0,1.897,.169,1.898,0x463a32)
}
function temple(g){
 const r=generator(710)
 g.local(-910.65,324.75,-3.67*d2r,()=>{
  g.local(0,.32,0,()=>ding(g))
  // Flagstone seams visible between clipped plantings.
  g.box(0,.045,.114,18.879,.09,28.117,0x635f4b,7)
  for(let j=-7;j<=11;j++){
   for(let i=-2;i<=2;i++){
    const tone=[0xbaafa2,0xaaa596,0xb9b5a8,0xb3afa3][Math.floor(4*r())]
    g.box(i*1.154,.104,j*1.095+3.267,1.131,.055,1.074,tone)
   }
  }
  for(const s of sides){
   for(let i=0;i<10;i++){
    const x=(4.96+r()*.663)*s,z=12.014-i*2.216
    karst(g,x,.057,z,2.747,1.054+.334*r(),2.438,0x4e682e,i)
    for(let j=0;j<7;j++)foliage(g,x-1.328*s,.102,z+.365*j-.844,.652,r)
    if(i%3===1){
     g.pillar(x,z,0,2.578,.123,0x55452d,.084,7)
     for(let j=0;j<7;j++){
      const a=tau*j/7
      karst(g,x+.581*sin(a),1.234+r()*.879,z+.556*cos(a),1.695,1.657,1.661,j%2?0x2b5537:0x3d6538,i+j)
     }
    }
   }
   // The rear shrine sits at local z=-14.86. Existing Timber columns define the spacing.
   const x=s*(18.46-.894)/10
   g.box(x,2.61,-9.663,.396,2.679,.138,bronze)
   panel(g,s===1?6:7,x,2.61,-9.588,.343,2.595)
   for(const y of [1.22,4.027])g.pillar(x,-9.936,y,.157,.227,0x9d7747,.224,12)
   const gatePost=2.383*s
   for(const y of [.619,3.743])g.pillar(gatePost,18.82,y,.203,.237,0x997444,.244,12)
   for(let j=0;j<10;j++){
    const a=j*1.256
    foliage(g,s*(6.901+.633*sin(a)),.064,19.917+r()*.917,.935,r)
   }
  }
  g.box(0,4.061,-9.406,3.338,.983,.169,0x37251d)
  panel(g,2,0,4.061,-9.312,3.315,.973)
  // Overlay the gate sign with its gold double border.
  g.box(0,3.6,19.295,3.772,1.207,.216,0x221915)
  panel(g,3,0,3.6,19.414,3.731,1.161)
 })
}
// Arched boughs and hanging leaf sprays at the shaded water's edge.
function willow(g,x,z,r,h,lean){
 g.local(x,z,lean,()=>{
  function tube(a,b,r0,r1){
   const p=(v,i,r)=>[v[0]+r*cos(i*tau/6),v[1],v[2]+r*sin(i*tau/6)]
   for(let i=0;i<6;i++)g.quad(p(a,i,r0),p(a,i+1,r0),p(b,i+1,r1),p(b,i,r1),i%2?0x5e5341:0x473e33)
  }
  tube([0,0,0],[.12,h*.31,.52],.291,.186)
  tube([.12,h*.31,.52],[0,h*.53,1.22],.186,.141)
  for(let j=0;j<9;j++){
   const angle=tau*(j+r()*.5)/9
   const cx=cos(angle),cz=sin(angle),d=h*(.23+.23*r()),y=h*(.743+.226*r())
   const a=[0,h*.53,1.22],b=[cx*d*.51,y*.965,1.22+cz*d*.51],c=[cx*d,y,1.22+cz*d]
   tube(a,b,.099,.063);tube(b,c,.063,.031)
   // Secondary foliage reads as leaves from a distance; individual strands at eye level.
   for(let k=0;k<4;k++){
    const f=k*.32+.2
    const px=b[0]+(c[0]-b[0])*f+cz*(k%2?-.26:.267)
    const pz=b[2]+(c[2]-b[2])*f+cx*(k%2?.26:-.267)
    const col=[0x396639,0x557d37,0x729343,0x6e8f37][(k+j)%4]
    for(let q=0;q<5;q++){
     const dx=(r()-.5)*.89,dz=(r()-.5)*.823,len=h*(.182+.582*r())
     const point=(s,t)=>{
      const u=s/5
      const w=.096*(1-u*.89)
      return [px+dx*(.43+u)+.19*cx*sin(4*u)+t*w*cz,y+.066*dx-len*u,pz+dz*(.43+u)+.19*cz*sin(4*u)-t*cx*w]
     }
     for(let s=0;s<5;s++){
      const p=point(s,-1),v=point(s,1)
      g.quad(p,v,point(s+1,1),point(s+1,-1),q%2===0?col:0x558032)
      const side=(q+s)%2===0?1:-1
      g.triangle(p,v,[v[0]+side*.143,v[1]-.44,v[2]+.193],s%2===0?0x80a43b:col)
     }
    }
   }
   for(let n=0;n<16;n++){
    const l=n/15
    const xx=b[0]+(c[0]-b[0])*l,zz=b[2]+(c[2]-b[2])*l
    const f=(r()-.5)*1.93
    g.triangle([xx-.39,y-.16,zz+.127],[xx+.298,y+.146,zz-.142],[xx+f,y-r()*.719,zz+.83*cx],n%2?0x628935:0x4f7333)
   }
  }
 })
}
function flower(g,x,z,r){
 const h=.402+r()*.206
 g.pillar(x,z,.135,h-.103,.013,0x638531,.009,4)
 for(let i=0;i<9;i++){
  const a=i*2.399,r=.091+i*.003
  const p=[x+.035*sin(a),h-.024,z+.035*cos(a)]
  const u=[x+r*sin(a-.5),h+.04,z+r*cos(a-.5)]
  const v=[x+r*sin(a+.5),h+.052,z+r*cos(a+.5)]
  const top=[x+r*1.069*sin(a),h+.193-.011*i,z+r*1.069*cos(a)]
  g.triangle(p,u,v,0xf1c5cb);g.triangle(u,v,top,i%2?0xdc8295:0xe490ac)
 }
}
function lotus(g,x,z,k,r){
 for(let i=0;i<k;i++){
  const a=i*2.398,u=x+sqrt(i)*.309*cos(a),v=z+sqrt(i)*.309*sin(a),radius=.128+.196*r(),y=.197+r()*.121
  const p=(j,scale)=>[u+radius*scale*sin(j*.59+a),y+.064*scale*scale+.013*sin(j),v+radius*scale*cos(j*.59+a)]
  for(let j=0;j<10;j++)g.triangle([u,y-.012,v],p(j,1),p(j+1,1),i%2?0x4e803f:0x78973f)
  if(i%11===1)flower(g,u+.195,v+.123,r)
 }
}
function lotusPond(g){
 const r=generator(431)
 for(const [x,z,count] of [[-870.14,530.99,54],[-855.89,541.74,40],[-858.75,548.86,25],[-864.67,551.97,23],[-873.39,538.61,25]])lotus(g,x,z,count,r)
 rockBank(g,[[-878.05,530.05],[-879.71,525.98],[-884.822,524.02]],r,.87)
 rockBank(g,[[-851.899,539.568],[-852.321,547.517],[-854.55,551.113],[-859.661,555.627]],r,.63)
 fishSchool(g,-864.224,542.06,3.87,1.57,61,r)
 fishSchool(g,-865.782,547.867,2.79,2.47,34,r)
}
function fishSchool(g,x,z,rx,rz,count,r){
 const placed=[]
 for(let j=0;j<count;j++){
  const a=r()*tau,l=sqrt(r())
  const u=x+rx*cos(a)*l,v=z+rz*sin(a)*l
  if(placed.some(([b,c])=>hypot(u-b,v-c)<.165))continue
  placed.push([u,v])
  const f=.214+r()*.391
  fish(g,u,v,atan2(v-z,u-x)+r()*2.63-1.178,f,j)
 }
}
// Ankle-deep overflow crosses the flagstones between Cong'er and Lianquan.
// Widths follow the narrow parts of pedestrian area 616109138. The masonry is
// coloured as wet stone to leave the mapped open-water surface unchanged.
function shallowWalk(g){
 const r=generator(146)
 const path=[[-970.14,464.326,2.381],[-970.6,462.535,3.213],[-971.671,460.24,4.572],[-972.49,458.36,5.924],
  [-971.346,456.219,6.531],[-970.39,454.13,7.741],[-969.812,451.57,6.616],[-968.01,449.26,5.867],
  [-966.631,447.28,4.182],[-963.007,445.08,1.977],[-962.231,442.983,1.705],[-962.245,440.698,1.344],[-962.374,438.315,.728],[-962.594,435.29,.347]]
 const tints=[0x687e75,0x778985,0x78887b,0x6c8176,0x809494]
 for(let i=1;i<path.length;i++){
  const [a,b,w]=path[i-1],[u,v,W]=path[i]
  const n=13,m=4
  const p=(x,z,y)=>[a+(u-a)*z+(w+(W-w)*z)*x,y,b+(v-b)*z]
  g.quad(p(-1,0,.079),p(1,0,.079),p(1,1,.079),p(-1,1,.079),0x365354)
  for(let j=0;j<n;j++)for(let k=0;k<m;k++){
   const l=j*2/n-1+.002,h=l+2/n-.004,q=k/m+.004,f=q+1/m-.008
   g.quad(p(l,q,.089),p(h,q,.089),p(h,f,.089),p(l,f,.089),tints[Math.floor(5*r())],7)
   if(r()>.61){
    const c=(l+h)/2,s=(f+q)/2,t=.009*r()
    g.triangle(p(c-.047,s,.093),p(c+.053,s,.095),p(c+t,s+.022,.095),0xa9c1b2)
   }
  }
  for(const s of sides)if(i<10){
   const count=Math.ceil(hypot((u+W*s)-(a+w*s),b-v)/1.475)
   for(let j=0;j<count;j++){
    const [x,,z]=p(s,(j+.5)/count,0)
    karst(g,x,.043,z,1.41,.297+.372*r(),1.48,j%2?0x858475:0x737366,j)
    if(j%2===0)foliage(g,x,.401,z,.61,r)
   }
  }
 }
 // Flat separated causeway slabs, slightly proud of the sheen.
 for(let i=0;i<17;i++){
  g.local(-977.562+.878*i,453.348+.417*sin(i*.65),.066*sin(i*.522),()=>{
   const h=.155+.035*r()
   g.box(0,h,0,.836,.168,1.224,0xa29486,0,.81,1.21)
  })
 }
 for(let s of sides)g.local(-977.53+2.35*s,460.935,-.194,()=>bench(g,4.2,.098))
}
function xianming(g){
 const r=generator(884)
 rockBank(g,[[-919.27,497.34],[-915.16,500.02],[-915.01,494.82],[-919.27,497.34]],r,.72)
 for(let j=0;j<6;j++)reeds(g,-915.435,496.62+j*.254,.366,r)
}

// Low flowering crowns beneath the mature canopy near the Ziwei garden pin.
// Flower clusters are a seasonal illustration, not a tree inventory.
function flowerGarden(g){
 const rand=generator(291),bark=0x79553b
 const branch=(x,z,y,u,v,h,a,b)=>{
  const tip=(x,y,z,i,r)=>[x+r*sin(i*tau/6),y,z+r*cos(i*tau/6)]
  for(let i=0;i<6;i++)g.quad(tip(x,y,z,i,a),tip(x,y,z,i+1,a),tip(u,h,v,i+1,b),tip(u,h,v,i,b),bark)
 }
 for(const [x,z] of [[-852.94,481.32],[-844.16,481.56],[-850.41,493.7],[-845.93,487.61],
  [-848.92,488.83],[-842.7,492.69],[-849.02,484.23],[-845.82,485.78],[-850.76,481.25]]){
  const h=.831+rand()*.363
  branch(x,z,0,x+.067,z-.117,h,.079,.047)
  for(let j=0;j<9;j++){
   const a=j*2.4,r=.386+rand()*.611
   const u=x+cos(a)*r,v=z+sin(a)*r,y=h+1.85-.875*r+rand()*.376
   branch(x+.067,z-.117,h,u,v,y,.032,.011)
   for(let k=0;k<4;k++){
    const l=a+k*1.9,f=u+.246*cos(l),t=v+.246*sin(l)
    foliage(g,f,y-.125,t,.471,rand,21)
    for(let m=0;m<9;m++){
     const b=m*2.4,F=f+cos(b)*.114,T=t+sin(b)*.114,Y=y+.08+m*.027
     const color=[0xb8587c,0xf8b5be,0xcd6492,0xf2a1aa][m%4]
     g.triangle([F-.052,Y-.032,T],[F+.051,Y,T],[F,Y+.072,T+.051],color)
     g.triangle([F,Y,T-.044],[F+.021,Y+.011,T+.052],[F-.028,Y+.073,T],color)
    }
   }
  }
 }
}

export function wulongPark(g){
 flowerGarden(g)
 shallowWalk(g)
 lotusPond(g)
 xianming(g)
 const r=generator(94)
 willow(g,-929.746,565.353,r,8.366,1.04)
 willow(g,-832.74,607.41,r,8.126,-.852)
 willow(g,-971.84,443.86,r,7.73,-2.764)

 wall(g)
 pavilionBank(g)
 eastStone(g)
 moonSpring(g)
 lianSpring(g)
 temple(g)
}
