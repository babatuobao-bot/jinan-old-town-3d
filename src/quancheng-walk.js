// Quancheng Road at shop scale. See audit/quancheng-walk.md for the photo
// dates and what was inferred. The atlas contains no source photographs.
import {merchandising,doorFittings,drainage,sleeve,ribbed} from './quancheng-detail.js'
const {PI,cos,sin,hypot,atan2,round,floor}=Math
const W=0xffffff,IRON=0x333437,ALU=0xc4c4c1,BRASS=0xb69d79,PALE=0xefece2
const tau=2*PI
function hash(i){const r=sin(843.243*i+78.55)*7291;return r-floor(r)}
const names=[
  ['J O R D A N','#f8f9fa','#202125'],
  ['Cartier','#b98955','#fff0d6'],
  ['LOUIS VUITTON','#dedddd','#363636'],
  ['贵和购物中心','#222326','#f8f1e2'],
  ['世 纪 缘 珠 宝','#845347','#fffef8'],
  ['B  座','#252322','#efd5b3'],
  ['周大福   CHOW TAI FOOK','#611c24','#fff8f1'],
  ['世 茂 广 场','#b7a276','#44362d']
]
export function quanchengWalkAtlas(source,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=source.image.width
 const c=canvas.getContext('2d')
 c.scale(canvas.width/2048,canvas.width/2048)
 const color=(day,glow='#000')=>night?glow:day
 const rect=(x,y,w,h,fill)=>{c.fillStyle=fill;c.fillRect(x,y,w,h)}
 const gradient=(x,y,u,v,...cols)=>{
   const r=c.createLinearGradient(x,y,u,v)
   cols.forEach((a,i)=>r.addColorStop(i/(cols.length-1),a))
   return r
 }
 const label=(text,x,y,size,width,ink,font='600 @ sans-serif')=>{
   c.font=font.replace('@',size+'px')
   c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle'
   c.fillText(text,x,y,width)
 }
 const cell=(id,tint,fn)=>{
   c.save();c.translate(id%4*512,(id>>2)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   rect(0,0,512,512,tint)
   if(fn)fn()
   c.restore()
 }
 cell(0,color('#fff'))
 cell(12,color('#fffee6','#ffdc98'))
 // The glass is behind the window furniture. Light coves and ceiling
 // vanishing lines are baked here so they continue past the real reveals.
 for(const id of [1,9])cell(id,'#243038',()=>{
   const boutique=id===9
   rect(0,0,512,512,gradient(0,0,0,512,...(boutique?
     [color('#635245','#30201b'),color('#cfb991','#ffdea4'),color('#9f8469','#c78552'),color('#413636','#5e4236')]:
     [color('#1c2c3c','#0f141a'),color('#506473','#a4937f'),color('#323c42','#5b4032'),color('#171d24','#231f22')])))
   if(boutique){
     for(let k=0;k<29;k++){
       const x=k*18
       rect(x,0,18,511,gradient(x,20,x+18,20,'#62402f40','#fff9d937','#4a322b32'))
     }
     for(let i=0;i<4;i++){
       const x=52+i*135
       const light=c.createRadialGradient(x,172,2,x,172,127)
       light.addColorStop(0,'#fff0bc84');light.addColorStop(1,'#fed38e00')
       rect(x-132,12,264,294,light)
     }
   }else{
     for(let j=0;j<4;j++){
       const y=45+98*Math.log(1+j)
       rect(0,y,512,4,color('#343638','#37251b'))
       for(let i=0;i<=4;i++){
         const x=256+(i-2)*(152-j*17)
         rect(x-27,y+7,54-j*6,5-j*.6,color('#efe3bf','#ffe9bf'))
       }
     }
     for(let k=0;k<8;k++){
       const x=64*k
       rect(x,209,61,170,color('#18262e90','#37242174'))
       for(let m=0;m<4;m++){
         rect(x+2,230+36*m,58,2,color('#c4a981','#ffca84'))
         for(let j=0;j<6;j++){
           const t=hash(k*29+m*7+j)
           const h=12+t*14
           rect(x+4+j*9,230+36*m-h,7,h,color(t>.56?'#c6b29669':'#17212899','#33282088'))
         }
       }
       rect(x+3,375,57,22,color('#927456','#a77449'))
     }
     for(let i=0;i<13;i++){
       const x=i*41
       rect(x,88+hash(i)*105,42,178,color('#1624292a','#16192537'))
     }
     rect(0,397,512,115,gradient(0,397,0,512,'#c8a57844','#d39e6621','#22242b77'))
   }
   rect(0,0,512,512,gradient(48,200,447,290,'#1f273342','#ffffff04','#efefef19','#bec5cf05','#7293ac21'))
 })
 cell(2,color(gradient(0,0,0,512,'#9a9b9f','#dfdddc','#b3b4b8'),'#131523'),()=>{
   for(let i=0;i<12;i++)rect(0,i*43,512,2,color('#75757b80','#06070e'))
   // Single white silhouette on the brushed metal, on both sides of the corner.
   c.fillStyle=color('#fff','#fffdee')
   c.translate(256,0);c.scale(.56,1);c.translate(-256,0)
   c.beginPath();c.moveTo(257,217)
   c.bezierCurveTo(232,191,202,218,215,279)
   c.bezierCurveTo(231,336,238,306,255,308)
   c.bezierCurveTo(277,308,279,331,298,282)
   c.bezierCurveTo(284,272,281,239,295,230)
   c.bezierCurveTo(283,198,272,208,257,217)
   c.fill()
   c.beginPath();c.ellipse(263,189,8,19,.6,0,tau);c.fill()
 })
 cell(3,color(gradient(0,0,0,512,'#8b9dad','#b1bbc4','#96a4b3'),'#9b9796'),()=>{
   for(let i=0;i<6;i++)for(let j=0;j<6;j++){
     const x=104*i+24*sin(j*3),y=108*j
     c.save();c.translate(x,y);c.rotate(sin(i*3+j*7)*.84)
     c.fillStyle=color('#e5e6de97','#f9f3d4')
     c.beginPath();c.moveTo(0,-46);c.quadraticCurveTo(25,-12,0,46)
     c.quadraticCurveTo(-25,12,0,-46);c.fill();c.restore()
   }
   for(let i=0;i<11;i++)rect(i*48,0,18,512,color('#cbd1db44','#bacce622'))
 })
 cell(4,color('#e7ddcf','#e4c29f'),()=>{
   rect(0,0,512,210,color('#c9c1b5','#fff6db'))
   for(let i=0;i<8;i++)rect(37+64*i,0,1,201,color('#9f9b96','#bca28b'))
   for(let i=0;i<4;i++){
     const x=i*128
     rect(x,203,126,261,color('#f5eae0','#eac199'))
     if(i%3){
       rect(x+4,246,119,147,color('#fbf8f3','#ffecd2'))
       c.save();c.translate(x+56,334);c.rotate(.42)
       c.fillStyle=gradient(-22,-58,22,42,i===1?'#656466':'#875630','#ddd9cc','#383433')
       c.beginPath();c.roundRect(-22,-60,44,120,9);c.fill();c.restore()
     }else{
       rect(x+65,319,5,119,color('#714429','#4e3b2d'))
       for(let k=0;k<100;k++){
         c.fillStyle=color(k%2?'#38633b':'#658357','#403f1d')
         c.beginPath();c.arc(x+61+32*sin(k)*hash(k),310+53*cos(k)*hash(k),5+hash(k)*7,0,tau);c.fill()
       }
     }
     rect(x+3,392,122,26,color('#efd6c1','#f1c59a'))
     rect(x,0,2,512,'#656666')
   }
   rect(0,0,512,512,gradient(110,168,436,51,'#b4bfc448','#aac2d008','#899caa34','#ebf2fa1c'))
 })
 // Abstract posters occupy the bays of the outdoor frames, without copying ads.
 cell(5,color('#cae0e1','#e2d5be'),()=>{
   for(let i=0;i<4;i++)for(let j=0;j<2;j++){
     const u=i*127+5,v=j*249+8
     const a=['#ae303f','#935826','#123a4c','#3e6370','#142f47','#633749','#524155','#c47853'][i+j*4]
     rect(u,v,121,242,gradient(u,v,u+68,v+242,a,'#cebaa4',a))
     for(let k=0;k<31;k++){
       c.beginPath()
       c.ellipse(u+77,v+114,27+k,83+k*3,i*.6+j+.04*k,0,tau)
       c.strokeStyle=k%2?'#fff4d92a':'#39221e14';c.lineWidth=1.2;c.stroke()
     }
     c.save();c.translate(u+59,v+115);c.rotate(.18*sin(i+3*j))
     c.fillStyle=gradient(-42,-37,47,11,a,'#725447',a)
     const kind=(i+2*j)%4
     if(kind===0){
       c.beginPath();c.arc(0,-45,22,0,tau);c.fill()
       c.beginPath();c.moveTo(-21,-16);c.lineTo(20,-16);c.lineTo(36,62);c.lineTo(-36,62);c.fill()
     }else if(kind===1){
       rect(-26,-45,52,97,a);rect(-18,-64,36,19,'#8c6c42');rect(-21,-22,42,40,'#fbf6ef')
       label('08',0,-1,19,32,a,'500 @ serif')
     }else if(kind===2){
       rect(-13,-83,26,166,a)
       c.beginPath();c.arc(0,0,37,0,tau);c.fill()
       c.strokeStyle='#ceaa7c';c.lineWidth=4;c.stroke()
       c.strokeStyle='#ffefd9';c.lineWidth=1.7
       c.beginPath();c.moveTo(-14,-12);c.lineTo(0,0);c.lineTo(5,-24);c.stroke()
       for(let k=0;k<12;k++){c.rotate(PI/6);rect(-1,-32,2,4,'#eadcca')}
       c.beginPath();c.moveTo(-17,-15);c.lineTo(0,0);c.lineTo(22,-14);c.stroke()
     }else{
       for(let b=0;b<8;b++){
         c.rotate(PI/4);c.beginPath();c.ellipse(0,32,10,31,0,0,tau);c.fill()
       }
     }
     c.strokeStyle='#ebceaa';c.lineWidth=1.8
     for(let k=0;k<3;k++){
       c.beginPath();c.ellipse(0,5,40+k*6,80+k*5,-.25,0,tau);c.stroke()
     }
     c.restore()
     for(let j=0;j<3;j++)rect(u+26+j*6,v+208+j*6,70-j*12,2,'#fbf4e8c5')
   }
 })
 cell(6,'#000',()=>{
   names.forEach(([name,bg,ink],i)=>{
     const y=i*62+8
     rect(0,y,512,62,color(bg,'#15100d'))
     label(name,256,y+33,i===1?53:40,437,color(ink,'#fff1c6'),i===1?'italic @ Georgia':i===0?'900 @ sans-serif':'600 @ sans-serif')
   })
 })
 cell(7,color('#b9b9b8','#332c29'),()=>{
   for(let i=0;i<512;i+=9){
     rect(i,0,4,512,color('#77797c','#151311'))
     rect(i+5,0,2,512,color('#e3dedb','#52463a'))
   }
   for(let i=0;i<=512;i+=128){
     rect(i,0,4,512,color('#535052'))
     rect(0,i,512,3,color('#363539'))
   }
   c.save();c.translate(100,256);c.scale(.73,1.36);c.rotate(.13)
   c.shadowColor='#19171b';c.shadowOffsetY=4;c.shadowBlur=5
   for(let j=0;j<2;j++){
     c.translate(j?71:-37,j?-48:31)
     label('6',0,0,164,104,color('#464344','#fff2dc'),'700 @ serif')
   }
   c.restore();c.save();c.scale(1,2)
   label('恒隆广场',320,111,61,259,color('#232023','#fff2dc'))
   label('P A R C',265,158,30,142,color('#39373a','#fff2dc'))
   c.restore()
 })
 cell(8,color('#171720','#08070b'),()=>{
   for(let i=0;i<7;i++){
     c.strokeStyle=color('#f9f9fb','#fff4de')
     c.lineWidth=19;c.beginPath()
     c.moveTo(0,42+i*47)
     c.bezierCurveTo(108,37+i*47,130,290+i*32,272,256+i*37)
     c.bezierCurveTo(372,237+i*37,431,94+i*45,522,47+i*47)
     c.stroke()
   }
   c.save();c.scale(1,3.6)
   label('S E P H O R A',253,33,27,151,color('#fff','#fffde6'),'400 @ sans-serif')
   c.restore()
 })
 cell(10,color('#122464','#0c183e'),()=>{
   const x=252,y=297
   for(let i=0;i<400;i++){
     const t=i*2.4,d=22+hash(i)*210
     c.strokeStyle=i%4?'#9caadc66':'#ffffffaa'
     c.lineWidth=1.4;c.beginPath()
     c.moveTo(x+cos(t)*d*.56,y+sin(t)*d*.84)
     c.lineTo(x+cos(t)*d*.72,y+sin(t)*d*1.15)
     c.stroke()
   }
   for(let k=0;k<149;k++){
     const u=21+hash(k*3)*484,v=113+hash(k+47)*379
     rect(u,v,1.45,3,'#f8efe4')
   }
   c.save();c.scale(1,2)
   label('CHAUMET',256,30,42,299,color('#fffcf8','#fffde2'),'500 @ Georgia,serif')
   c.restore()
 })
 cell(11,color('#85827c','#080704'),()=>{
   const hues=['#b4b1ad','#aaa8a6','#bcbab7','#a5a4a3','#cccbc7']
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
     const k=(j+floor(i/2))%4===0?4:floor(hash(i+16*j)*4)
     rect(i*32+.6,j*32+.6,30.8,30.8,color(hues[k],'#171510'))
   }
 })
 cell(13,color('#d9d9d9','#262627'),()=>{
   for(let i=0;i<512;i+=21){
     rect(i,0,6,512,color('#575659','#191a1b'))
     rect(i+6,0,4,512,color('#fafafa','#3e3b37'))
   }
   for(let i=0;i<=512;i+=128)rect(0,i,512,2,color('#4a5054'))
 })
 cell(14,color('#733f29','#151311'),()=>{
   for(let i=0;i<8;i++){
     c.save();c.translate(54+i*58,170+sin(i*9)*20);c.scale(.75,2.5);c.rotate(sin(i*7)*.17)
     label('FESTIVAL'[i],0,0,78,72,['#f39182','#edbd6e','#eb7068','#a3bc7a','#91d3d1','#ffe9ac','#84bde2','#f1a2cf'][i])
     c.restore()
   }
   c.save();c.scale(1,2.6)
   label('世 茂 广 场',256,144,52,329,'#fff3cd')
   c.restore()
 })
 cell(15,color('#dde3df','#e5ddcb'),()=>{
   // A single panoramic print across the glazed bridge.
   const bg=gradient(0,0,512,240,'#a12333','#c24538','#cf8347','#35516c','#17364b')
   rect(0,0,512,512,bg)
   for(let i=0;i<22;i++){
     const y=285+6*i
     c.strokeStyle=i%4?'#ffd9aa4a':'#ffe0b0a0';c.lineWidth=3
     c.beginPath();c.moveTo(0,y)
     c.bezierCurveTo(195,185-i,240,530+i*5,525,145+i*14);c.stroke()
   }
   c.fillStyle='#eedabc';c.beginPath();c.ellipse(306,141,30,80,0,0,tau);c.fill()
   for(let i=0;i<9;i++){
     c.strokeStyle='#dfc991';c.lineWidth=2
     c.beginPath();c.ellipse(307,142,35+i*2,92+i*5,0,0,tau);c.stroke()
   }
   c.save();c.scale(1,2.58)
   label('泉  城',108,85,44,157,'#fcf3e2','600 @ serif')
   label('J I N A N',108,125,15,114,'#ebc990','400 @ serif')
   c.restore()
 })
 const t=new source.constructor(canvas)
 t.colorSpace=source.colorSpace;t.anisotropy=4
 return t
}

const mix=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t)
const length=(a,b)=>hypot(b[0]-a[0],b[1]-a[1])
function along(g,a,b,fn){
 const [x,z]=mix(a,b,.5)
 g.local(x,z,atan2(a[1]-b[1],b[0]-a[0]),()=>fn(length(a,b)))
}
function sign(g,i,x,y,z,w,h){
 const top=1-(i+.015)/8,bot=1-(i+.985)/8
 g.quad([x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z],W,6,0,bot,1,top)
}
function doors(g,x,z,n,h=3.6){
 const w=n*1.28
 g.box(x,h/2+.13,z,w+.22,h+.1,.34,IRON)
 g.surface('glass',()=>g.panel(x,h/2+.13,z+.182,w,h,W,1))
 doorFittings(g,x,z,n,h)
 for(let k=0;k<=n;k++){
   const u=x-w/2+k*1.28
   g.box(u,h/2+.13,z+.221,.075,h,.08,ALU)
   if(k%2)for(const s of [-1,1]){
     g.box(u+s*.14,1.6,z+.33,.041,1.81,.043,BRASS)
     for(const y of [.83,2.37])g.box(u+s*.14,y,z+.27,.035,.033,.16,BRASS)
   }
 }
 for(const y of [.19,h+.05])g.box(x,y,z+.24,w,.107,.14,ALU)
 g.box(x,.132,z+1.08,w+.6,.056,1.55,0x484443)
 for(let i=0;i<7;i++)g.box(x,.165,z+.37+i*.21,w+.4,.011,.024,0x98938b)
}
function canopy(g,x,y,z,w,d){
 g.box(x,y,z+d/2,w,.29,d,0x726c68)
 g.box(x,y-.16,z+d/2,w-.11,.14,d-.12,0x474545)
 g.panel(x,y,z+d+.012,w,.086,W,12)
 for(let i=0;i<7;i++){
   const u=x+w*(i/7-.4286)
   g.box(u,y-.254,z+d/2,.068,.074,d-.09,ALU)
   if(i%2)g.box(u+.22,y-.245,z+d*.65,.18,.044,.29,W,12)
 }
}
function windowWall(g,x,z,w,h,n,col,t){
 for(let i=0;i<n;i++){
   const u=x+w*((i+.5)/n-.5)
   g.surface('glass',()=>g.panel(u,h/2+.08,z,w/n,h,col,t))
   for(let k=1;k<=3;k++)g.box(u+(k-2)*w/n*.25,h/2+.08,z+.055,.046,h,.106,0x3d3938)
   g.box(u,h*.758,z+.064,w/n,.062,.105,0x86735e)
   g.box(u-w/(2*n),h/2+.08,z+.055,.082,h,.13,0x505359)
 }
 for(const y of [.25,h-.08])g.box(x,y,z+.063,w,.17,.14,0x625d5a)
}
function plant(g,x,y,z,w,d,seed){
 g.box(x,y+.235,z,w,.47,d,0x979185)
 g.box(x,y+.51,z,w+.09,.1,d+.09,0xe7ddcb)
 g.surface('paint',()=>{
   g.box(x,y+.62,z,w-.31,.31,d-.31,0x36462a)
   const n=Math.max(3,round(w/.86))
   for(let i=0;i<n;i++){
     const X=x+w*((i+.5)/n-.5),h=.21+hash(seed+i)*.25
     g.box(X,y+.76,z,w/n+.03,h,d-.42,i%2?0x4d653e:0x3c5733,0,w/n*.91,d-.52)
     for(let k=0;k<20;k++){
       const t=seed+28*i+k,a=X+(hash(t)-.5)*w/n,b=z+(hash(67+t)-.5)*(d-.48)
       const v=y+.69+h*.5,L=.16+.13*hash(91+t)
       g.triangle([a-.162,v,b-.06],[a+.131,v,b+.12],[a+.06,v+L,b+.017],k%3?0x587743:0x759357)
     }
     for(const s of [-1,1]){
       const u=X+.13*s,v=z+s*(d/2-.38)
       g.pillar(u,v,y+.74,h*.61,.13,i%3?0x678447:0x6e824a,.051,5)
       if(i%3===1)g.box(u,y+.74+h*.61,v,.09,.13,.09,s===1?0xd79251:0xca5d66,0,.16,.16)
     }
   }
 })
}
function bollards(g,x,z,n,spacing){
 for(let i=0;i<n;i++){
   const u=x+spacing*(i-(n-1)/2)
   g.pillar(u,z,.09,.51,.275,0x96928c,.259,10)
   g.pillar(u,z,.42,.048,.278,0xe9ce7f,.275,10)
   for(let k=0;k<10;k++){
     const p=q=>[u+.259*sin(q*tau/10),.6,z+.259*cos(q*tau/10)]
     g.triangle([u,.6,z],p(k),p(k+1),0xb4b1aa)
   }
 }
}
// Follow the straight OSM edge and the two rounded returns of the podium.
// Each strip is continuous across the bends, including the logo at the corner.
function wing(g,from,a,b,to,R,east){
 const trim=(p,q)=>mix(p,q,R/length(p,q))
 const l=trim(a,from),m=trim(a,b),n=trim(b,a),r=trim(b,to)
 const pts=[]
 const turn=(x,y,z)=>{
   for(let i=0;i<=4;i++){
     const t=i/4
     pts.push(mix(mix(x,y,t),mix(y,z,t),t))
   }
 }
 pts.push(mix(a,from,.95));turn(l,a,m);turn(n,b,r);pts.push(mix(b,to,.97))
 const cum=[0]
 for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+length(pts[i-1],pts[i]))
 const span=length(m,n),s0=cum[5],s1=s0+span
 // A continuous offset on the curved edge avoids gaps between shop windows.
 function point(i,t,y,d){
   const at=j=>{
     const [x,z]=pts[j],p=pts[Math.max(0,j-1)],q=pts[Math.min(j+1,pts.length-1)]
     const left=j?[(x-p[0])/length(p,pts[j]),(z-p[1])/length(p,pts[j])]:[0,0]
     const right=j+1<pts.length?[(q[0]-x)/length(pts[j],q),(q[1]-z)/length(pts[j],q)]:[0,0]
     const dx=left[0]+right[0],dz=left[1]+right[1],f=d/hypot(dx,dz)
     return [x-dz*f,y,z+dx*f]
   }
   return mix(at(i),at(i+1),t)
 }
 const wrap=(start,end,lo,hi,z,tex,tint=W,count=1,fold=false)=>{
   const step=(end-start)/count
   for(let j=0;j<count;j++){
     const left=start+j*step
     for(let i=0;i<pts.length-1;i++){
       const u=Math.max(left,cum[i]),v=Math.min(left+step,cum[i+1])
       if(v-u<.002)continue
       const P=(s,y)=>{
         const t=(s-cum[i])/(cum[i+1]-cum[i])
         const d=fold?.84*(j%2?1-(s-left)/step:(s-left)/step):0
         return point(i,t,y,z+d)
       }
       const p=P(u,lo),q=P(v,lo),r=P(v,hi),s=P(u,hi)
       const face=()=>g.quad(p,q,r,s,tint,tex,(u-left)/step,0,(v-left)/step,1)
       if(tex===1||tex===3||tex===4)g.surface('glass',face)
       else face()
       if(tex===4&&u>=s1-.001){
         along(g,[p[0],p[2]],[q[0],q[2]],w=>{
           g.box(-w/2,4.47,.063,.072,8.55,.111,ALU)
           g.box(0,8.214,.19,w,.159,.41,0xb0b1b2)
           g.box(0,8.139,.364,w,.068,.102,W,12)
         })
       }
       if(fold){
         g.quad(p,q,point(i,(v-cum[i])/(cum[i+1]-cum[i]),lo,.08),point(i,(u-cum[i])/(cum[i+1]-cum[i]),lo,.08),0x5d6064)
         g.quad(s,r,point(i,(v-cum[i])/(cum[i+1]-cum[i]),hi,.08),point(i,(u-cum[i])/(cum[i+1]-cum[i]),hi,.08),ALU)
         const w=length([p[0],p[2]],[q[0],q[2]])
         along(g,[p[0],p[2]],[q[0],q[2]],()=>{
           g.box(-w/2,(lo+hi)/2,.06,.123,hi-lo,.146,IRON)
           for(let k=0;k<=6;k++)g.box(0,lo+k/6*(hi-lo),.065,w,.081,.14,0x474849)
         })
       }
     }
   }
 }
 const end=cum.at(-1)
 wrap(0,end,.08,8.76,.14,1,W,10)
 wrap(0,end,8.76,9.13,.16,0,IRON)
 wrap(0,end,9.13,9.24,.17,12)
 if(east){
   // Apple faces the road and the passage. The glazing turns onto the lane.
   wrap(s0,s0+16,.14,8.75,.32,1)
   wrap(s0+16,s1-12,.14,8.75,.29,2)
   wrap(s1-12,s1+14,.14,8.75,.38,4,W,2)
   wrap(s1-12,s1+14,.16,.3,.44,0,ALU)
   wrap(s1+14,end,.14,8.75,.35,2)
   wrap(0,end,9.24,25.91,.57,3,W,14,true)
   along(g,m,n,()=>{
     doors(g,-span/2+7,.45,4)
     // The sales tables stand above a stone sill below full-height glass.
     for(let j=0;j<3;j++){
       const x=span/2-9.9+j*3.87
       g.surface('wood',()=>{
         g.box(x,1.008,.773,3.01,.111,.731,0xd29d63)
         for(const s of [-1,1])g.box(x+s*1.301,.605,.773,.098,.745,.66,0xc39562)
       })
       for(let k=-2;k<=2;k++){
         const u=x+k*.486
         g.box(u,1.088,.933,.264,.049,.18,0xb8b5b0)
         g.box(u,1.217,.928,.134,.229,.024,0x303338)
         g.panel(u,1.218,.945,.112,.193,k%2?0x819bac:0x9f746d)
       }
     }
     for(const i of [0,7])g.box(span/2-12+i*1.74,4.49,.57,.376,8.63,.34,0xe4e0d7)
     g.box(span/2-5.969,.19,.898,12.21,.091,1.06,0xbebbbb)
     for(const y of [8.14,8.42])g.box(span/2-6,y,.93,12.24,.067,1.13,0xdbdcd9)
     for(let i=0;i<8;i++)g.box(span/2-11+i*1.51,8.079,.92,1.42,.09,.827,W,12)
     for(let i=0;i<=12;i++)g.box(span/2-12-2.37*i,4.436,.301,.021,8.57,.023,0x858585)
     for(let i=0;i<6;i++)g.box(span/2-26,1.29+i*1.293,.311,27.87,.022,.021,0x8c8c90)
     drainage(g,span/2-9.33,3.91,.103,18.5)
     for(let i=0;i<=7;i++){
       const u=span/2-12+i*1.74
       g.box(u,4.49,1.278,.037,8.63,.064,0x737577)
     }
   })
 }else{
   g.surface('metal',()=>{
     wrap(0,s0+20,.12,8.75,.3,0,0xf4f6f8)
   })
   wrap(s0+20,s0+34,.12,8.75,.4,1)
   wrap(s0+34,end,.12,4.67,.38,8)
   wrap(s0+34,end,4.67,8.75,.36,5,W,3)
   wrap(0,s0+36,9.24,25.94,.56,5,W,3,true)
   wrap(s0+36,s1,9.24,25.94,.61,7)
   wrap(s1,end,9.24,25.94,.62,13)
   wrap(s0+34,end,4.545,4.672,.424,0,IRON)
   wrap(s0+34,end,.17,.255,.447,0,0xd1c8bc)
   wrap(s0+34,end,4.641,4.708,.45,12)
   along(g,m,n,()=>{
     const left=-span/2
     // Vertical rails are independent of the perforated silver panels.
     const ribs=span-36
     for(const [top,bottom] of [[25.87,22.04],[13.09,9.26]])ribbed(g,span/2-ribs/2,.69,ribs,top,bottom,.385,.128,0xa7a4a4)
     for(let j=0;j<=8;j++)g.box(left+34+(span-34)*j/8,6.737,.441,.05,4.055,.12,0x4a4847)
     for(const x of [left+1.5,left+14.1]){
       g.box(x,2.29,.32,7.59,4.45,.38,IRON)
       merchandising(g,x,.52,7.32,4.17,'sports',x<left+6?1:2,.21)
     }
     sign(g,0,left+7.8,6.29,.36,10.4,1.44)
     for(const y of [.185,4.587,8.543])g.box(left+9.9,y,.34,19.92,.066,.131,0xa8a9ab)
     for(let j=0;j<=10;j++)g.box(left-.006+1.985*j,6.537,.319,.029,3.79,.03,0xbebfbc)
     g.box(left+7.8,4.676,.772,8.56,.131,1.1,0x464548)
     g.panel(left+7.8,4.669,1.341,8.49,.037,W,12)
     for(let k=0;k<9;k++)g.box(left+3.9+k*.952,4.591,1.07,.122,.025,.154,W,12)
     drainage(g,left+8.4,3.412,.098,20.16)
     doors(g,left+7.8,.63,4,4.4)
     doors(g,left+27,.61,4,4.43)
     for(let i=0;i<=7;i++)g.box(left+20+i*2,4.42,.45,.106,8.76,.16,0x68625c)
     for(const i of [0,1,2,3,4,5,7]){
       const x=left+4.6+i*7.9
       g.pillar(x,6.12,.09,5.63,.069,0x3b3532,.05)
       sleeve(g,x,6.12)
       for(let k=0;k<12;k++){
         const p=(u,y)=>[x-.074-u*.72,y+.035*cos(5*u+i),6.12+sin(12*u+i+y*.6)*.051]
         g.quad(p(k/12,3.6),p((k+1)/12,3.6),p((k+1)/12,5.294),p(k/12,5.294),0xb62843)
       }
       g.box(x-.42,5.34,6.12,.87,.073,.089,IRON)
       g.box(x,5.85,6.12,.22,.24,.35,IRON)
       g.panel(x,5.86,6.304,.16,.16,W,12)
     }
   })
 }
}
function parc(g){
 wing(g,[-105.4,670],[-111.2,652],[-185.4,664.1],[-185,676.6],8.5,false)
 wing(g,[23.4,632.2],[15.5,628.2],[-61.8,642.1],[-75,676.4],9.5,true)
 // Stone pattern on the north forecourt. The shallow crossing is the gap
 // between the buildings, centred on x=-86 at the head of the plaza.
 g.local(-88,635,.148,()=>{
   for(let i=-10;i<=9;i++)for(let j=-1;j<=1;j++){
     const x=10*i,z=10*j
     g.surface('paving',()=>g.quad([x,.088,z+10],[x+10,.088,z+10],[x+10,.088,z],[x,.088,z],0xd5d6d6,11))
   }
   g.local(0,20,0,()=>tiled(g,30,18,.093))
   g.local(0,-14.71,0,()=>tiled(g,23,4.71,.093))
   for(let j=0;j<10;j++){
     const extent=j<6?96:15
     const v=u=>j*4.46-4.2+1.35*cos(u*.348)+.29*cos(u*.696)
     for(let X=-extent;X<extent;X+=.5){
       const z=v(X),Z=v(X+.5)
       for(const offset of [0,.236]){
         const d=offset?.067:.136
         g.quad([X,.102,z+offset+d],[X+.5,.102,Z+offset+d],[X+.5,.102,Z+offset],[X,.102,z+offset],0x48484a)
       }
     }
   }
   for(let k=-2;k<=2;k++)g.box(0,.107,-6.9+k*.91,34,.022,.166,0x6b6964)
   for(const x of [-60,-30,0,30,60])drainage(g,x,9.83,.101,29.91)
   for(const x of [-13,13]){
     for(const p of [-.26,.26])g.box(x+p,.105,4,.24,.025,20,0x575656)
     for(let j=0;j<12;j++)g.box(x,.104,-5+j*1.63,.34,.023,1.59,0x908d86)
   }
   for(const x of [-59,-29,26,63]){
     plant(g,x,.09,-4.1,15,3.24,x+5)
     // Flat-topped framed light wells within the hedge.
     g.box(x,1.13,-4.12,5.24,.4,2.59,0xe4dfd7,0,4.85,2.25)
     g.box(x,1.365,-4.12,4.66,.094,2.05,0x80989f)
     for(let j=-2;j<=2;j++)g.box(x+1.02*j,1.42,-4.12,.061,.049,2.09,ALU)
   }
 })
}
function tiled(g,w,d,height){
 const n=Math.ceil(w/13),m=Math.ceil(d/10)
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const x=w*(i/n-.5),z=j*d/m,X=x+w/n,Z=z+d/m
   g.surface('paving',()=>g.quad([x,height,Z],[X,height,Z],[X,height,z],[x,height,z],0xdcd8d5,11))
 }
}
// The planters photographed in the pedestrian area have larger
// crowns than the clipped roadside hedge. Keep all leaves in the same draw.
function topiary(g,x,z,y,r,key){
 g.surface('paint',()=>{
   const colour=[0x344b2d,0x506e35,0x698047,0x3e5c34,0x668550]
   for(let k=0;k<13;k++){
     const t=k*2.39996,h=.9-k*.14,q=r*Math.sqrt(1-h*h)*.64
     const a=x+q*sin(t),b=z+q*cos(t),c=y+r*h*.62,R=r*(.37+.18*hash(key+k))
     const small=R*.53
     const P=(j,v,s)=>[a+v*sin(j*tau/6+t),c+s,b+v*cos(j*tau/6+t)]
     for(let j=0;j<6;j++){
       const p=P(j,R,0),p1=P(j+1,R,0)
       g.triangle(p,p1,[a,c+R,b],colour[(j+k)%5])
       g.triangle(p1,p,[a,c-R,b],colour[(j+k)%2])
       const X=p[0],Z=p[2]
       g.triangle([X-small,c,Z],[X+small,c-small,Z],[X,c+small,Z+small],colour[(3*k+j)%5])
       const v=t+tau*j/6,dx=small*sin(v),dz=small*cos(v)
       const tip=[X+dx*.58,c+small*.66,Z+dz*.58]
       g.triangle([X,c,Z],tip,[X+dx*.2-dz*.25,c+small*.6,Z+dz*.2+dx*.25],colour[(k+j*3+2)%5])
       g.triangle([X,c,Z],[X+dx*.2+dz*.25,c+small*.2,Z+dz*.2-dx*.25],tip,colour[(k+j+1)%5])
     }
   }
 })
}
function ornamental(g,x,z,key){
 g.pillar(x,z,.46,2.36,.105,0x685341,.074,7)
 for(const s of [-1,1]){
   const a=x+s*.55
   g.quad([x-.053,1.69,z],[x+.053,1.69,z],[a+.04,2.96,z+.05],[a-.04,2.96,z+.05],0x755b43)
   topiary(g,a,z,3.21,.99,key+s)
 }
 topiary(g,x,z+.22,4.03,.96,key)
}
function streetSeat(g,x,z,a=0){
 g.local(x,z,a,()=>{
   for(const s of [-1,1]){
     g.box(s*1.13,.296,0,.28,.43,.62,0x787475)
     g.box(s*1.13,.556,0,.06,.3,.72,IRON)
     g.box(s*1.13,.717,0,.071,.062,.72,IRON)
   }
   g.surface('wood',()=>{for(let i=-2;i<=2;i++)g.box(0,.542,i*.138,2.72,.084,.121,0x965f40)})
 })
}
function directory(g,x,z,key){
 g.local(x,z,0,()=>{
   g.box(0,.22,0,1.67,.28,.67,0x8f8980)
   g.box(0,1.69,0,1.43,2.83,.29,0x514846)
   g.around(2,()=>{
     g.panel(0,1.76,.157,1.24,2.41,W,5)
     g.box(0,2.81,.18,1.24,.32,.035,0x2e2e2b)
     if(key===0)g.panel(0,2.8,.209,.79,.31,W,7)
     else sign(g,key,0,2.8,.209,1.23,.23)
     g.panel(0,3.01,.179,1.27,.026,W,12)
   })
 })
}
function bicycle(g,x,z,a,tint){
 g.local(x,z,a,()=>{
   const bar=(u,v,U,V,h,c)=>{
     const d=h/hypot(U-u,V-v),dx=(V-v)*d,dy=(u-U)*d
     g.quad([u-dx,v-dy,.03],[u+dx,v+dy,.03],[U+dx,V+dy,.03],[U-dx,V-dy,.03],c)
     g.quad([u,v,-h],[u,v,h],[U,V,h],[U,V,-h],c)
   }
   for(const s of [-1,1]){
     const u=.517*s
     const p=(k,r,d)=>[u+r*cos(k*tau/16),.43+r*sin(k*tau/16),d]
     for(let k=0;k<16;k++){
       g.quad(p(k,.33,.022),p(k+1,.33,.022),p(k+1,.286,.022),p(k,.286,.022),IRON)
       g.quad(p(k,.33,-.022),p(k+1,.33,-.022),p(k+1,.33,.022),p(k,.33,.022),0x262321)
       if(k%2)bar(u,.43,...p(k,.293,0).slice(0,2),.0053,ALU)
     }
   }
   for(const [u,v,U,V] of [[-.517,.43,-.065,.42],[-.517,.43,-.21,.856],[-.06,.42,-.21,.949],[-.06,.42,.343,.81],[.517,.43,.292,1.06]])
     bar(u,v,U,V,.031,tint)
   g.box(-.21,.975,0,.255,.065,.161,IRON)
   g.box(.294,1.07,0,.059,.049,.56,0x373230)
   g.box(.55,.907,0,.34,.211,.31,0x3a3632,0,.38,.39)
 })
}
function courtObjects(g){
 for(const [x,z] of [[-173,652],[-103,640],[-45,629],[6,618],[55,596],[78,593]]){
   g.local(x,z,.164,()=>{
     for(const s of [-1,1])topiary(g,4.68*s,0,1.26,.61,s*x)
     if(x===-45||x===-173)topiary(g,0,0,1.38,.93,x)
     else ornamental(g,0,0,x)
   })
 }
 g.local(-88,635,.148,()=>{
   for(const x of [-59,-29,26,63]){
     ornamental(g,x+5,-4.1,x)
     streetSeat(g,x-2.32,-6.43)
     streetSeat(g,x+1.25,-6.43)
     for(const s of [-1,1])topiary(g,x+s*6.39,-4.08,1.27,.55,x+3*s)
   }
   for(const x of [-17.25,17.25]){
     plant(g,x,.08,5.1,3.72,2.84,x*7)
     ornamental(g,x,5.1,x)
   }
   for(let i=0;i<5;i++)bicycle(g,-54+1.24*i,-9.42,1.02+i*.06,i%2?0xffb826:0x149c9d)
   directory(g,-38.41,3.11,0)
   directory(g,50,1.03,0)
 })
 g.local(76.3,809,.021,()=>{
   for(let i=0;i<6;i++)g.box(0,.089,.79+i*.241,4,.029,.122,0x575356)
   for(const x of [1.81,12.21]){
     g.pillar(x,-1,.12,.52,.33,0x535351,.43)
     topiary(g,x,-1,.87,.53,x+79)
   }
   directory(g,15.2,-.97,3)
 })
 along(g,[118.8,804.52],[116.72,782.25],()=>{
   tiled(g,22.4,9.4,.092)
   bollards(g,-2.8,6.02,6,2.3)
 })
 along(g,[413.5,555],[413.9,580.8],()=>{
   // Continue the paving into the bridge opening, past the low steps.
   g.local(3,15.1,0,()=>tiled(g,46,23,.105))
   g.local(20,3,0,()=>tiled(g,14,12.1,.101))
   for(const x of [-17,-15.5,17,18.5]){
     g.box(x,.11,26.6,.247,.021,23,0x666a6d)
     g.box(x+.251,.114,26.6,.094,.02,23,0x917960)
   }
   drainage(g,1.17,32.5,.114,35.71)
   for(const x of [-8.9,-3.2])topiary(g,x,7.93,1.13,.67,x)
   directory(g,9.59,2.52,6)
   streetSeat(g,-6.24,9.49)
   for(let k=0;k<3;k++)g.box(1.55,.089+k*.034,18-k*1.26,27.4,.077,1.29,0xbfbcb4)
   for(const x of [-10,11]){
     plant(g,x,.06,22.6,3.82,1.97,x)
     topiary(g,x,22.61,1.6,1.21,x*13)
   }
   for(let k=0;k<9;k++)g.box(1.55,.159,22+k*.82,29,.042,.13,0x666b6d)
   bollards(g,1.2,13.14,9,3.12)
 })
 along(g,[521.8,541.08],[487.2,545.45],()=>{
   for(const x of [-11.86,-2])topiary(g,x,8.57,1.56,1.19,x)
   for(const x of [-8.1,-3.2])streetSeat(g,x,10.34)
   directory(g,4.79,7.46,7)
   for(let i=0;i<7;i++)bicycle(g,-13.84+i*.85,14,1.27+i*.042,i%3?0x147ca9:0xf0b43a)
 })
 for(const [x,z] of [[430.6,552.8],[522.9,540.8],[615,529.5]]){
   along(g,[x+54,z-6.858],[x,z],()=>{
     for(const s of [-1,1]){
       for(let j=-1;j<=1;j++)topiary(g,s*16.4+j*4.6,9.49,1.23,.68,x+j)
       streetSeat(g,s*17.32,11.08)
       if(s===-1||x!==522.9)ornamental(g,s*19.17,9.52,37+x)
     }
     bollards(g,0,8.28,7,2.31)
     for(let j=-1;j<=1;j++){
       const u=22.8+j*.89
       bicycle(g,u,12.11,1.55-.21*j,j===0?0x3ba8aa:0xe6ae3f)
     }
     if(x===522.9)directory(g,-6.39,4.03,5)
   })
 }
}

function guihe(g){
 along(g,[91.1,606.7],[44.6,617.3],w=>{
   tiled(g,w,13.77,.095)
   directory(g,13.91,3.33,3)
   g.box(0,16.58,.34,w,16.31,1.02,0xd3d0c9)
   g.panel(0,16.58,.86,w,16.26,PALE,13)
   g.box(9.11,16.58,.88,18.8,16.32,.63,0x504b45)
   g.panel(9.11,16.58,1.21,18.76,16.31,0x756d62,13)
   for(let k=0;k<27;k++){
     const x=w*(k/27-.49)
     g.box(x,16.58,.98,.096,16.3,.24,0xaaa8a1)
     g.box(x,30.03,.15,.14,10.47,.31,0x58636b)
   }
   g.box(-11.4,19.78,1.19,15.4,2.21,.13,0x575653)
   sign(g,3,-11.4,19.78,1.27,14.83,2.1)
   for(let k=0;k<17;k++){
     // A stepped rhythm of projecting hotel spandrels.
     const x=(k-8)*2.69
     for(let row=0;row<4;row++){
       const z=.12+((k+row)%2)*.46
       g.box(x,37.47+4.71*row,z,2.65,4.62,.7,0x96a8b6,1)
     }
   }
   windowWall(g,8.5,.23,w-17,8.33,3,W,9)
   canopy(g,3,4.65,.67,10,2.64)
   doors(g,3,.48,6)
   g.box(-12.7,4.25,.23,19.61,8.27,.79,0x18285a)
   g.panel(-12.7,4.25,.66,19.59,8.24,W,10)
   for(const s of [-1,1]){
     const x=-12.7+s*6.43
     g.box(x,3.11,.73,3.46,5.97,.29,BRASS)
     g.panel(x,4.316,.891,3.35,3.421,0x343e70)
     merchandising(g,x,.89,3.35,3.782,'jewel',s+2,.201)
     g.box(x,4.049,.949,3.47,.072,.142,BRASS)
     for(let j=0;j<5;j++)g.box(x+(.67*j-1.34),5.077,.923,.017,1.824,.065,0x888c9d)
   }
   for(let i=-1;i<=1;i++){
     const x=-12.7+i*6.4
     for(const s of [-1,1])g.box(x+3.16*s,3.47,.699,.028,6.55,.054,0xb6b7c2)
     for(const y of [.201,6.746])g.box(x,y,.703,6.272,.031,.061,0xb6b7c2)
   }
   for(let j=0;j<61;j++){
     const a=j*tau/61,r=.383+hash(j)*1.382,R=1.87+hash(j+88)*1.211
     const q=(t,d)=>[-12.7+cos(t)*d,3.499+sin(t)*d,.728]
     g.quad(q(a-.005,r),q(a+.005,r),q(a+.003,R),q(a-.003,R),j%3?0x8a95b1:0xefcc91)
   }
   g.box(-12.7,3.51,.764,.319,.205,.061,0xd7bc7e,0,.271,.056)
   for(let i=0;i<4;i++)g.box(-12.7,3.46+i*.044,.799,.29,.011,.013,0xf6e8c8)
   drainage(g,-9,5.181,.103,25.44)
   bollards(g,4,7,9,2.24)
 })
 along(g,[55.7,803.8],[118.8,802.8],w=>{
   const left=-w/2
   tiled(g,w,10.94,.098)
   g.box(0,4.27,.51,w,8.43,1.06,IRON)
   g.surface('metal',()=>{
     g.box(left+12,4.07,1.17,23.76,8.05,.59,0xb4864d)
     for(let j=0;j<39;j++)g.box(left+.32+j*.609,4.06,1.52,.066,7.93,.11,0xe0b471)
   })
   for(const x of [left+5.2,left+18.7]){
     g.box(x,2.94,1.65,7.15,5.42,.24,BRASS)
     merchandising(g,x,1.78,6.99,5.34,'jewel',x<left+10?1:4,.27)
   }
   sign(g,1,left+12,6.84,1.68,8.06,1.33)
   g.surface('metal',()=>{
     g.box(15.64,4.53,1.09,31.52,8.97,.94,0xe2e3df)
     for(let j=0;j<15;j++)g.box(.6+j*2.15,4.54,1.58,.031,8.91,.034,0xa5a5a6)
     g.box(15.63,5.76,1.59,31.56,.22,.16,0x8e8e8b)
   })
   for(const x of [5.73,25.52]){
     g.box(x,2.67,1.77,9.7,5.19,.24,0xc0c0bd)
     merchandising(g,x,1.92,9.55,4.468,'bags',x<10?0:3,.151)
   }
   for(let i=0;i<12;i++)g.box(15.63,6.04+i*.237,1.603,31.56,.014,.063,0xa9a9a7)
   for(const x of [7.25,24])sign(g,2,x,5.19,1.95,11.4,.97)
   for(const y of [4.72,5.708])g.panel(15.63,y,1.736,31.53,.063,W,12)
   ribbed(g,15.59,1.717,31.45,8.974,5.887,.391,.076,0xc9c8c3)
   for(const x of [-18.73,15.29])drainage(g,x,5.447,.106,24.24)
   for(const x of [0,10.72,20.63,31.28])g.box(x,2.42,1.97,.21,4.55,.24,0xc6c6be)
   sign(g,3,-3.74,5.86,1.12,7.25,1.47)
   doors(g,-3.76,1.32,4,4.36)
   for(let i=0;i<3;i++)g.box(-3.76,.14-i*.027,2.82+i*.42,7.38,.109,.42,0xc9c6bc)
   for(const x of [-22,13,25])plant(g,x,.02,7.75,7.41,1.57,x+17)
   bollards(g,-3.6,9.02,7,2.94)
 })
 // Return glazing of the south-east corner, also visible from Tianditan St.
 along(g,[118.8,804.52],[116.72,782.25],w=>{
   g.surface('metal',()=>{
     g.box(0,4.51,.46,w,8.96,1.16,0xdddbd4)
     for(let k=0;k<10;k++)g.box(w*(k/10-.46),4.51,1.07,.055,8.94,.05,0xb6b5b4)
   })
   merchandising(g,-5.43,1.23,11.1,4.459,'bags',2,.156)
   for(const y of [4.72,5.686,7.151,8.66]){
     g.box(0,y,1.121,w,.083,.139,0xbab8b2)
     if(y<6)g.panel(0,y+.032,1.2,w,.049,W,12)
   }
   drainage(g,-3.62,3.72,.103,14.497)
   sign(g,2,-4.96,5.21,1.27,11.25,.82)
   g.box(4.88,2.4,1.19,3.3,4.43,.37,0x878588)
   g.panel(4.88,2.4,1.39,3.11,4.26,W,5)
   sign(g,2,4.88,5.2,1.16,7.33,.86)
 })
}
function flare(g,x,z){
 // Spreading steel rods supporting the upturned shade beside the planters.
 g.local(x,z,0,()=>{
   const radius=t=>.21+3.56*t*t*t
   g.pillar(0,0,.11,4.78,.164,0x75756d,.118)
   for(let k=0;k<16;k++){
     const a=k*tau/16
     const p=(i,t,r)=>[r*cos(i),.17+t*5.4,r*sin(i)]
     for(let j=0;j<6;j++){
       const t=j/6,u=(j+1)/6,A=radius(t),B=radius(u)
       g.quad(p(a,t,A-.052),p(a,t,A+.052),p(a,u,B+.052),p(a,u,B-.052),ALU)
       const h=.045/A,H=.045/B
       g.quad(p(a-h,t,A),p(a+h,t,A),p(a+H,u,B),p(a-H,u,B),0xe7e7e1)
       if(j===4||j===5)g.quad(p(a,u,B),p(a+tau/16,u,B),p(a+tau/16,u-.021,B),p(a,u-.021,B),ALU)
     }
   }
 })
}
function shimao(g){
 along(g,[378.8,598.7],[418,583.65],w=>{
   g.local(0,0,PI,()=>{
     g.panel(0,16.3,5.266,w,13.61,W,15)
     for(const y of [9.447,23.185]){
       g.box(0,y,5.387,w,.17,.278,0x544338)
       g.panel(0,y,5.533,w,.037,W,12)
     }
     g.surface('metal',()=>{
       for(let k=-5;k<=5;k++)g.box(0,9.071,k*.961,w,.111,.119,0x795f4d)
       for(let k=-7;k<=7;k++)g.box(k*w/15,9.059,0,.181,.134,10.462,0x473e3b)
     })
     for(let k=-7;k<7;k++)for(const z of [-3.3,3.3])g.box((k+.5)*w/15,9.04,z,1.24,.124,.182,W,12)
   })
 })
 // The bridge faces the plaza. The adjoining shop front turns west.
 along(g,[413.5,555],[413.9,580.8],w=>{
   tiled(g,w,15.1,.087)
   g.box(0,3.26,.26,w,6.25,.56,0x383536)
   windowWall(g,0,.65,w,4.76,4,W,9)
   merchandising(g,-5.91,.765,12.82,4.316,'jewel',4)
   merchandising(g,9.82,.765,5.5,4.313,'jewel',5)
   drainage(g,.43,4.86,.097,22.4)
   g.box(0,5.51,.64,w,1.63,.24,0x631b22)
   sign(g,6,-4.35,5.49,.783,13.42,1.53)
   doors(g,3.89,.8,4,4.33)
   canopy(g,2.6,6.82,.67,18.3,3.53)
   g.box(-8.17,21.89,.76,8.44,3.27,.68,0xb39561)
   sign(g,7,-8.17,21.88,1.12,8.43,3.2)
   for(let j=0;j<9;j++)g.box(-11.7+2.86*j,16.37,.75,.17,18.44,.29,0x7f6552)
   plant(g,-6,.04,7.97,8.22,1.66,9)
 })
 along(g,[521.8,541.08],[487.2,545.45],w=>{
   tiled(g,w,17.22,.094)
   g.surface('stone',()=>{
     g.box(0,16.95,.17,w,19.26,.62,0x975e48)
     g.box(0,22.9,.27,w,7.03,.7,0xbb764d)
   })
   for(let j=0;j<14;j++)g.box(w*(j/14-.47),23.08,.66,.35,6.72,.39,0x453732)
   g.box(0,23.3,1.06,8.49,4.96,.48,0x683e2a)
   g.panel(0,23.3,1.36,8.41,4.86,W,14)
   g.box(0,13.37,.97,27.9,12.49,.4,0xc9c1a8)
   g.panel(0,13.37,1.2,27.72,12.33,0xecebe2,5)
   for(const y of [7.08,19.68])g.box(0,y,1.53,28.18,.16,1.22,ALU)
   for(let i=-2;i<=2;i++)g.box(i*6.9,13.39,1.31,.09,12.42,.16,0xa69b85)
   g.surface('stone',()=>{
     g.box(0,3.42,.51,22.87,6.64,1.17,0x955c4b)
     for(let j=-7;j<=7;j++)g.box(j*1.51,3.43,1.12,.037,6.45,.03,0x714737)
   })
   windowWall(g,3.9,1.179,13.38,4.56,2,W,9)
   merchandising(g,-1.1,1.298,3.01,4.217,'jewel',7)
   merchandising(g,8.749,1.298,3.99,4.219,'jewel',8)
   for(let i=-9;i<=9;i++)g.box(i*1.453,13.363,1.318,.042,12.32,.087,0x999892)
   for(let i=-1;i<=1;i++)g.box(0,13.369+3.07*i,1.332,27.74,.062,.111,0x707477)
   for(let i=0;i<19;i++)g.box(-13.198+1.46*i,19.572,1.894,.329,.049,.224,W,12)
   drainage(g,-.39,5.917,.098,32.24)
   sign(g,4,-7.18,3.14,1.16,7.79,1.68)
   sign(g,4,3.48,5.57,1.23,10.84,1.62)
   doors(g,3.48,1.29,4,4.34)
   plant(g,-6.06,.08,8.6,18.75,2.47,97)
   bollards(g,-2.86,15.88,11,2.34)
   flare(g,11.2,9.07)
 })
 for(const [x,z] of [[430.6,552.8],[522.9,540.8],[615,529.5]]){
   along(g,[x+54,z-6.858],[x,z],w=>{
     tiled(g,w,16.97,.098)
     windowWall(g,0,.82,w,6.27,7,W,1)
     for(let k=0;k<=6;k++){
       const X=w*(k/6-.5)
       g.box(X,3.23,1,1.14,6.45,1.66,IRON)
       for(const s of [-1,1])g.box(X+.41*s,3.21,1.86,.051,6.22,.065,BRASS)
     }
     if(x===522.9){
       // A recessed lobby with flush glazing between champagne ribs.
       for(const x of [-8.94,.04,9.11,18.14]){
         g.box(x,3.21,1.915,.863,6.249,.057,0x4b443b)
         for(const s of [-1,1])g.box(x+s*.27,3.186,1.972,.04,6.173,.081,0xa68e6a)
         g.box(x,.432,1.931,1.049,.677,.168,0x443d36)
         g.box(x,5.937,2.011,.34,.086,.081,W,12)
       }
       drainage(g,4.44,6.348,.102,33.49)
       for(let k=0;k<4;k++){
         const u=k*8.75-13.16
         canopy(g,u,5.34,1,7.72,3.97)
         for(const z of [2.01,4.19]){
           g.box(u,5.023,z,7.16,.091,.193,0x8f795a)
           g.box(u,4.965,z,7.06,.031,.098,W,12)
         }
         for(const y of [.79,3.77])g.box(u,y,.969,7.81,.057,.075,0xb3a280)
         g.surface('metal',()=>{
           for(const s of [-1,1]){
             const x=u+s*3.613
             g.box(x,5.061,2.97,.178,.197,4.011,0x505355)
             g.box(x,5.327,5.011,.199,.298,.136,BRASS)
             g.quad([x-.04,5.473,4.716],[x+.04,5.473,4.716],[x+.04,6.882,1.114],[x-.04,6.882,1.114],ALU)
           }
           for(let i=0;i<=7;i++)g.box(u+(i-3.5)*1.038,5.33,4.997,.033,.281,.044,0x6f6c64)
         })
       }
       g.box(4.34,5.9,4.88,3.82,.95,.13,IRON)
       sign(g,5,4.34,5.91,4.96,3.78,.89)
       doors(g,4.34,1.19,4,4.32)
     }else doors(g,4.72,1.22,4,4.32)
     for(const s of [-1,1])plant(g,16.4*s,.03,9.49,13.77,1.82,x+s)
     for(let k=0;k<=22;k++){
       const X=w*(k/22-.5)
       const y=19+floor(hash(k+x)*10)*4.2
       if(k%5===0)continue
       // Small outward-opening sashes interrupt the full-height vertical fins.
       g.quad([X-.72,y,2.01],[X+.72,y,2.01],[X+.72,y+1.7,.91],[X-.72,y+1.7,.91],0x647b87)
       g.box(X,y,2.03,1.51,.073,.14,IRON)
     }
   })
 }
}
export function quanchengWalk(g){
 parc(g)
 guihe(g)
 shimao(g)
 courtObjects(g)
}
