// Architectural dimensions and approximations are listed in audit/heritage.md.
// +Z faces the observer. The two sites use the same indexed mesh and draw path
// as the other landmarks, with their own plaque and brickwork on the atlas.
const WHITE=0xffffff,TILE=1,BLOCK=2,WINDOW=3,BEAM=4,RAFTER=5
const RED=0xa53723, TEAL=0x215659, GOLD=0xeeb154, INK=0x252328, STONE=0xc5bcae
const {PI,sin,cos}=Math

export function heritageAtlas(source,night){
 if(!source)return null
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=source.image.width
 const c=canvas.getContext('2d')
 c.drawImage(source.image,0,0)
 c.scale(canvas.width/2048,canvas.height/2048)
 c.translate(0,1024)
 c.fillStyle=night?'#190a00':'#112c54'
 c.fillRect(0,0,512,512)
 c.save()
 c.scale(1,3.1);c.strokeStyle='#e8aa55';c.lineWidth=5;c.strokeRect(9,9,494,146)
 c.fillStyle='#ffdc84';c.textAlign='center';c.textBaseline='middle'
 c.font='bold 114px STKaiti, KaiTi, serif'
 c.fillText('殿成大',256,86);c.restore()
 // Cell 9. Weathered grey brick with offset bond, no night-time glow.
 c.translate(512,0);c.fillStyle=night?'#080403':'#c8c2b7';c.fillRect(0,0,512,512)
 if(!night){
  c.beginPath();c.rect(0,0,512,512);c.clip()
  for(let y=0;y<512;y+=16)for(let x=(y%32?-23:0);x<512;x+=46){
   const t=142+Math.round(16*sin(y*134.5+x*5.32)+10*cos(x*12+y))
   c.fillStyle='rgb('+t+','+(t-5)+','+(t-13)+')';c.fillRect(x,y,45,15)
  }
 }
 const texture=new source.constructor(canvas)
 texture.colorSpace=source.colorSpace
 texture.anisotropy=4
 texture.needsUpdate=true
 return texture
}

// Long single-eaved hipped roof. Four ramps meet at the same hip vertices.
function hip(g){
 const rx=20.1,rz=9.42,ridge=10.8
 const edge=(u,t,side=false)=>{
  const a=rx-(rx-ridge)*t,b=rz*(1-t)
  const y=7.86+4.34*(.54*t+.46*t*t)+.72*Math.abs(u)**6*(1-t)**2
  return side?[b*u,y,a]:[a*u,y,b]
 }
 for(let k=0;k<4;k++)g.local(0,0,k*PI/2,()=>{
  const side=k%2===1,n=side?16:32
  const at=(i,j,dy=0)=>{
   const q=edge(2*i/n-1,j/8,side)
   q[1]+=dy
   return q
  }
  for(let i=0;i<n;i++){
   for(let j=0;j<8;j++){
    const a=at(i,j),b=at(i+1,j),v=at(i+1,j+1),w=at(i,j+1)
    if(side&&j===7){
     g.triangle(a,b,v,GOLD,TILE)
    }else g.quad(a,b,v,w,GOLD,TILE,(i%8)/8,j/8,(i%8+1)/8,(j+1)/8)
   }
   const a=at(i,0,-.36),b=at(i+1,0,-.36)
   g.quad(a,b,at(i+1,0),at(i,0),0xe7ac47,15,0,0,.2,1)
   const back=([x,,z])=>[x*.76,7.1,z*.73]
   g.quad(b,a,back(a),back(b),0x915336,RAFTER,0,0,.2,1)
  }
  if(!side)for(const s of [-1,1]){
   const corner=(j,offset,dy)=>{
    const q=at(s===1?n:0,j,dy);q[0]+=offset;return q
   }
   for(let j=0;j<8;j++){
    g.quad(corner(j,-.18,.22),corner(j,.18,.22),corner(j+1,.18,.22),corner(j+1,-.18,.22),GOLD)
    for(const h of [-1,1])g.quad(corner(j,.18*h,-.1),corner(j,.18*h,.22),corner(j+1,.18*h,.22),corner(j+1,.18*h,-.1),0xcd802c)
   }
   for(let i=0;i<6;i++){
    const [x,y,z]=edge(s,i*.039)
    g.box(x,y+.38,z,.23,.41,.28,GOLD,0,.12,.14)
    g.box(x+s*.06,y+.59,z,.2,.18,.17,0xdc9337)
   }
  }
 })
 g.box(0,12.39,0,ridge*2+.54,.56,.55,0xce7823)
 g.box(0,12.68,0,ridge*2+.68,.13,.66,GOLD)
 for(const s of [-1,1]){
  g.box(s*ridge,12.95,0,.72,1.07,.7,GOLD,0,.48,.35)
  g.box(s*(ridge+.22),13.46,0,.62,.27,.44,0xecad45,0,.32,.31)
  g.box(s*(ridge+.45),13.64,0,.21,.25,.21,GOLD)
 }
 g.pillar(0,0,12.7,.32,.39,GOLD,.26,12)
 g.pillar(0,0,13.02,.44,.23,0xc27726,.34,12)
 g.pillar(0,0,13.46,.4,.33,GOLD,.01,12)
}

export function dacheng(g){
 const half=17.23,deep=6.89,h=1.68
 g.box(0,h/2,0,37.98,h,17.53,STONE,BLOCK)
 g.box(0,1.58,0,38.12,.21,17.68,STONE)
 g.box(0,.74,13,25.4,1.48,8.5,STONE,BLOCK)
 for(let j=0;j<6;j++)for(let i=0;i<14;i++){
  const x=(i-6.5)*1.82,z=8.77+(j+.5)*1.436
  g.quad([x-.91,1.637,z+.718],[x+.91,1.637,z+.718],[x+.91,1.637,z-.718],[x-.91,1.637,z-.718],0xd4cabb,7,0,0,.23,.23)
 }
 g.box(0,1.53,13,25.6,.2,8.65,STONE)
 g.box(0,3.86,0,half*2,4.4,deep*2,0x803023)
 g.box(0,6.49,0,35.5,1.2,14.4,0x40271f)
 g.stairs(0,17.32,0,7,1.65,4.3,10)
 g.quad([-1,0.08,21.7],[1,.08,21.7],[1,1.77,17.23],[-1,1.77,17.23],0xf2ede1,BLOCK)
 const cols=[-half,-13.8,-10,-6.1,-2.15,2.15,6.1,10,13.8,half]
 for(let k=0;k<4;k++)g.local(0,0,k*PI/2,()=>{
  const z=k%2?half:deep,span=k%2?deep:half
  const xs=k%2?[-deep,-3.42,0,3.42,deep]:cols
  for(const [i,x] of xs.entries()){
   if(i<xs.length-1){
    g.pillar(x,z,h,4.58,.273,RED,.235,12)
    g.pillar(x,z,h,.27,.37,STONE,.31,12)
   }
   g.corbel(x,6.91,z+.32,TEAL,0x39648b,.89)
   if(i===0)continue
   const u=(x+xs[i-1])/2,w=x-xs[i-1]
   if(!k){
    const sill=i===1||i===9?2.85:1.83
    g.panel(u,(sill+5.68)/2,z+.04,w-.32,5.68-sill,0xf2b390,WINDOW)
    for(let l=-1;l<=1;l++)g.box(u+l*w*.25,3.84,z+.09,.092,3.92,.12,RED)
    for(const y of [1.96,2.82,3.18,5.36])g.box(u,y,z+.13,w-.26,.11,.14,RED)
   }else{
    g.panel(u,3.88,z+.015,w-.26,4.27,0xd47d61,9)
    g.box(u,2.22,z+.09,w-.26,1.08,.23,STONE,BLOCK)
   }
   g.panel(u,6.12,z+.42,w,.85,WHITE,BEAM)
   g.corbel(u,6.93,z+.32,TEAL,0x39717d,.8)
  }
  g.box(0,5.64,z+.12,span*2,.16,.45,RED)
  g.box(0,7.13,z+.94,span*2+2.9,.31,1.12,TEAL)
 })
 g.plaque(8,8.08,6.64,3.56,1.05)
 hip(g)
 for(const s of [-1,1]){
  g.rail(s*8.1,1.66,17.11,8.8,STONE,true)
  g.local(s*12.56,13,PI/2,()=>g.rail(0,1.66,0,8,STONE,true))
  // Paired stele pavilions flank the terrace.
  g.local(14.9*s,21.1,0,()=>{
   g.box(0,.3,0,5.5,.6,5.5,STONE,BLOCK)
   g.box(0,2.91,0,1.68,4.68,.71,0x928878,BLOCK)
   g.box(0,.84,0,2.02,.51,1.14,STONE)
   g.around(6,i=>{
    const r=2.03,u=r*Math.tan(PI/6)
    g.pillar(u,r,.6,4.41,.166,RED,.144,10)
    g.box(0,4.65,r,u*2,.45,.33,TEAL)
    g.panel(0,4.65,r+.175,u*2-.04,.38,WHITE,BEAM)
    g.corbel(u,5.18,r+.12,TEAL,0x255476,.57)
    if(i)g.rail(0,.62,r,u*2-.18,STONE,true)
   })
   g.roof(5.43,2.92,.13,1.77,GOLD,0xb36c22,6,0,.58)
   g.cap(7.2,.375,GOLD)
  })
 }
}

export function wangfu(g){
 const half=11.5,depth=2.45,platform=1.45,eave=9.85
 // The stone courses follow the recorded rectangle. The projected ledge
 // and railing are separate from the building footprint.
 g.box(0,1.15,0,23,2.3,4.9,0x88847a,BLOCK)
 for(let i=0;i<6;i++){
  g.panel((i-2.5)*23/6,1.15,depth+.012,23/6,2.3,0xaca69e,BLOCK)
 }
 g.box(0,6.07,0,23,7.54,4.9,0x837865)
 const arch=(x,base,z,upper,blank=false)=>{
  const wood=upper?0x713f32:0xb0aba0,r=.61,top=base+(upper?1.9:1.83)
  const rise=upper?.59:.23
  const at=(i,dr,front)=>[x+(r+dr)*cos(i*PI/16),top+(rise+dr)*sin(i*PI/16),z+front]
  for(let i=0;i<16;i++){
   g.quad(at(i,0,.04),at(i,.15,.04),at(i+1,.15,.04),at(i+1,0,.04),i%2?0x817867:0x766b5e)
   g.quad(at(i,0,0),at(i,0,.04),at(i+1,0,.04),at(i+1,0,0),0x403b33)
   g.triangle(at(i,0,0),at(i+1,0,0),[x,top+.035,z],upper?0xc9beae:0x918171)
  }
  const mid=(base+top)/2
  g.panel(x,mid,z,1.2,top-base,blank?0xbab0a2:0x242526)
  if(blank)return
  g.panel(x,mid,z+.007,1.09,top-base-.1,0x5d7373)
  g.box(x,base,z+.03,1.41,.09,.23,0x756654)
  for(let i=-2;i<=2;i++)g.box(x+i*.284,mid,z+.04,i%2?.027:.055,top-base,.083,wood)
  for(const y of [base+.07,top-.56,top-.11])g.box(x,y,z+.04,1.19,.065,.086,wood)
  g.panel(x,top-.322,z+.09,.73,.28,0x95a29a)
  for(let i=-1;i<2;i++)if(upper){
   const a=at(8+i*4,-.01,.015)
   g.quad([x-.017,top,z+.02],[x+.017,top,z+.02],[a[0]+.017,a[1],a[2]],[a[0]-.017,a[1],a[2]],wood)
  }
 }
 g.around(2,side=>{
  for(let i=0;i<9;i++){
   const x=(i-4)*23/9
   for(const y of [4.2,7.97])g.panel(x,y,depth+.002,23/9,3.77,0xe3e3e5,9)
   arch(x,platform+5.08,depth+.018,true)
   if(i!==8||side)arch(x,platform+1.06,depth+.018,false,i===6&&!side)
   else{
    g.panel(x,platform+1.05,depth+.021,1.13,2.1,0x4c4945)
    g.panel(x,platform+1.05,depth+.025,1,2,0x786960)
    g.panel(x,platform+1.48,depth+.03,.34,.35,0xae3729)
    g.box(x,platform+2.17,depth+.31,1.83,.11,.71,0x5d6061)
   }
  }
  for(const y of [2.31,5.46,9.65])g.box(0,y,depth+.046,23,.105,.17,0x736957)
  g.quad([-11.57,eave,2.72],[11.57,eave,2.72],[11.57,11.45,0],[-11.57,11.45,0],0x777673,TILE)
  g.box(0,eave-.054,2.64,23.14,.128,.22,INK,15)
  g.local(half,0,PI/2,()=>{
   g.panel(0,6.05,.004,4.9,7.57,0xe0dcd7,9)
   g.quad([-depth,9.83,0],[depth,9.83,0],[.05,11.45,0],[-.05,11.45,0],0xe0dcd7,9)
   for(const s of [-1,1])arch(s*1.14,platform+5.05,.023,true,true)
   for(let i=0;i<6;i++){
    const p=(k,r)=>[r*cos(k*PI/3),9.93+r*sin(k*PI/3),.06]
    g.quad(p(i,.28),p(i,.51),p(i+1,.51),p(i+1,.28),0x675d4f)
   }
   g.panel(0,9.93,.04,.55,.55,0x2e2d2a)
  })
 })
 g.box(0,11.46,0,23.24,.16,.21,0x55544f)
 g.box(7.84,platform/2,3.64,7.29,platform,2.48,0xaaa299,BLOCK)
 g.box(7.84,platform-.04,3.65,7.4,.12,2.6,0xc5baaa)
 for(let i=0;i<14;i++)g.box(4.23+i*.556,platform+.51,4.83,.038,1.04,.038,INK)
 for(const y of [.2,.74,1])g.box(7.84,platform+y,4.83,7.27,.034,.04,INK)
 for(let i=0;i<7;i++)g.box(4.1-i*.3,.1*(7-i),3.56,.32,.2*(7-i),2.13,0xaba39a)
}
