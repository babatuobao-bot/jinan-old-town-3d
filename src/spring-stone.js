// Yard masonry, turned stone and small fittings, in local metres.
const {sin,cos,PI,hypot}=Math
export const tau=2*PI,ash=0x777772,light=0xb6b4a7,ink=0x3c4041,wood=0x74412a
export const shade=i=>[0x9a968a,0x888980,0x9b9b8f,0xa5a399,0x969588][Math.abs(i)%5]
export const rectangle=(w,d)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
export const circle=(r,n=32)=>Array.from({length:n},(_,i)=>[sin(i*tau/n)*r,cos(i*tau/n)*r])
export function lathe(g,x,z,profile,color,n=32,phase=0){
 for(let j=0;j<profile.length-1;j++){
  const [r,h,c=color]=profile[j],[R,H]=profile[j+1]
  const p=(i,d,y)=>[x+sin(phase+tau*i/n)*d,y,z+cos(phase+tau*i/n)*d]
  for(let i=0;i<n;i++){
   const a=p(i,r,h),b=p(i+1,r,h),u=p(i+1,R,H),v=p(i,R,H)
   if(!R)g.triangle(a,b,v,c)
   else if(!r)g.triangle(a,u,v,c)
   else g.quad(a,b,u,v,c)
  }
 }
}
// Tapered rods, pipes and branches. Form an orthonormal cross-section even
// when a segment stands vertical. End caps are separate on open pipes.
export function rod(g,start,end,r,c,t=r,n=7){
 const [a,b,d]=end.map((v,i)=>v-start[i]),L=hypot(a,b,d),h=hypot(a,d)
 const u=h>1e-8?[d/h,0,-a/h]:[1,0,0]
 const v=[-b*u[2]/L,(a*u[2]-d*u[0])/L,b*u[0]/L]
 const rim=(p,y,k)=>p.map((x,j)=>x+y*(cos(k*tau/n)*u[j]+sin(k*tau/n)*v[j]))
 for(let k=0;k<n;k++)g.quad(rim(start,r,k),rim(start,r,k+1),rim(end,t,k+1),rim(end,t,k),c)
}
export function ring(g,r,H,t,c,n=32){
 g.surface('stone',()=>lathe(g,0,0,[[r+t-.016,0],[r+t,.035],[r+t,H-.048],[r+t-.02,H-.01],[r+t-.06,H],[r+.022,H-.004],[r,H-.029,ash],[r,.22,0x44473d],[r-.008,.126]],c,n,PI/n))
}
export function slab(g,w,d,H,t=.17,c=light){
 g.surface('stone',()=>{
  for(const s of [-1,1]){
   g.box(s*(w+t)/2,H/2,0,t,H,d+2*t,ash)
   g.box(0,H/2,s*(d+t)/2,w,H,t,ash)
   for(let k=0;k<2;k++){
    const l=k?d+2*t:w
    const count=Math.ceil(l/1.45)
    for(let j=0;j<count;j++){
     const offset=l*((j+.5)/count-.5)
     g.box(k?s*(w+t)/2:offset,H-.039,k?offset:s*(d+t)/2,k?t+.022:l/count-.003,.088,k?l/count-.003:t,c,0,k?t+.011:l/count-.012,k?l/count-.012:t-.012)
    }
   }
  }
 })
}
export function paving(g,w,d,holeX,holeZ,dx=.61,dz=.36,H=.069){
 g.surface('paving',()=>{
  const N=Math.ceil(w/dx),M=Math.ceil(d/dz)
  for(let j=0;j<M;j++)for(let i=0;i<=N;i++){
   const a=w*((i-(j%2)*.5)/N-.5),b=a+w/N
   const l=Math.max(-w/2,a),r=Math.min(w/2,b),z=d*((j+.5)/M-.5)
   if(r-l<.01)continue
   const y=H+.002*sin(i*5+j*9),near=z-d/(2*M),far=z+d/(2*M)
   const tile=(x0,x1,z0,z1)=>{
    if(x1-x0<.009||z1-z0<.009)return
    g.box((x0+x1)/2,y/2,(z0+z1)/2,x1-x0-.004,y,z1-z0-.005,shade(i+7*j))
   }
   // Trim each staggered paving stone to the curb instead of dropping
   // entire courses. This leaves no dark, rectangular gaps at dusk.
   if(far<=-holeZ||near>=holeZ||r<=-holeX||l>=holeX)tile(l,r,near,far)
   else{
    tile(l,-holeX,near,far)
    tile(holeX,r,near,far)
    const L=Math.max(l,-holeX),R=Math.min(r,holeX)
    tile(L,R,near,-holeZ)
    tile(L,R,holeZ,far)
   }
  }
 })
}
export function wall(g,x,z,a,w,h,brick=false){
 g.local(x,z,a,()=>{
  g.surface(brick?'brick':'plaster',()=>g.box(0,(h-.06)/2,0,w,h-.06,.15,brick?0x8e8272:0xe8dfcb,brick?2:0))
  g.surface('blocks',()=>g.box(0,.22,.023,w,.44,.154,0x72736f,2))
  g.box(0,h-.105,0,w+.06,.055,.272,0x474749)
  for(const s of [-1,1]){
   g.quad([-w/2,h,.0],[w/2,h,.0],[w/2,h-.075,.19*s],[-w/2,h-.075,.19*s],ink,1)
   const count=Math.round(w/.127)
   for(let i=0;i<count;i++){
    const X=w*((i+.5)/count-.5)
    rod(g,[X,h,0],[X,h-.066,s*.19],.041,i%3?0x65686a:0x72716f,.047)
    if(s>0){
     g.local(X,.197,0,()=>g.panel(0,h-.066,.001,.064,.065,0x77746d))
    }
   }
  }
 })
}
export function lattice(g,x,z,w,h,y=1.05){
 g.surface('wood',()=>{
  g.box(x,y,z,w+.14,h+.16,.093,wood)
  for(const s of [-1,1]){
   g.box(x+s*(w+.059)/2,y,z+.081,.062,h+.15,.098,0x683420)
   g.box(x,y+s*(h+.042)/2,z+.084,w,.061,.11,0x5d301e)
  }
 })
 g.surface('paint',()=>g.panel(x,y,z+.053,w,h,0xc3b79d,3))
 for(let i=-3;i<=3;i++)g.box(x+i*w/8,y,z+.072,.024,h,.029,wood)
 for(let i=-1;i<=1;i++)g.box(x,y+i*h*.29,z+.073,w,.023,.03,wood)
 g.box(x,y-h/2-.119,z+.03,w+.26,.083,.293,ash)
}
export function rock(g,x,y,z,r,h,c,k){
 const point=(i,j)=>{
  const a=i*tau/9+.15*sin(j*3+k),s=r*(.8+.17*sin(i*13+j*5+k)+.16*cos(j*16+k))*(j===4?.57:1)
  return [x+sin(a)*s+.13*r*sin(j),y+h*(j*.213+.06*(1+sin(9*i+3*k))*(j?1:0)),z+cos(a)*s*.76]
 }
 for(let i=0;i<9;i++){
  for(let j=0;j<4;j++)g.quad(point(i,j),point((i+1)%9,j),point((i+1)%9,j+1),point(i,j+1),c)
  g.triangle(point(i,4),point((i+1)%9,4),[x,y+h,z],c)
 }
}
export function herb(g,x,y,z,s,n=24){
 for(let i=0;i<n;i++){
  const a=i*2.39996,L=s*(.78+.21*sin(i*13)),w=.041*L
  const p=(t,b)=>[x+sin(a)*L*t*.86+cos(a)*b,y+L*(1.96*t-1.46*t*t+.36*t*sin(i)),z+cos(a)*L*t*.86-sin(a)*b]
  const c=[0x567934,0x42662a,0x759041,0x394e27,0x8b993c][i%5]
  for(let j=0;j<3;j++)g.quad(p(j/4,-w),p(j/4,w),p((j+1)/4,w),p((j+1)/4,-w),c)
  g.triangle(p(.75,-w),p(.75,w),p(1,0),c)
 }
}
export function pot(g,x,z,y,r,c=0x9c5135){
 lathe(g,x,z,[[r*.55,y],[r*.64,y+r*.08],[r*.93,y+r],[r,y+r],[r,y+1.13*r],[.86*r,y+1.13*r],[.86*r,y+.96*r,0x48392b],[0,y+.96*r]],c,18)
 herb(g,x,y+r,z,r*1.83)
}
export function bucket(g,x,z,y,r,c){
 g.surface('metal',()=>{
  lathe(g,x,z,[[.75*r,y],[r,y+r*1.36],[1.04*r,y+r*1.41],[.95*r,y+r*1.44],[.93*r,y+r*1.33],[.7*r,y+.014,0x37413d],[0,y+.014]],c,20)
  const p=j=>[x+cos(j*PI/10)*r,y+r*(1.26+sin(j*PI/10)),z]
  for(let j=0;j<10;j++)rod(g,p(j),p(j+1),.007,ink)
 })
}
export function mesh(g,w,d,y){
 g.surface('metal',()=>{
  for(const side of [true,false]){
   const n=Math.round((side?w:d)/.082)
   for(let i=1;i<n;i++){
    const x=w*(i/n-.5),z=d*(i/n-.5)
    g.box(side?x:0,y,side?0:z,side?.006:w,.005,side?d:.006,0x696963)
   }
  }
 })
}

// Folded leaves with a midrib. The same stem can climb a corner or drape
// from the eaves. Tangents stay in front of the wall in its local frame.
export function vine(g,x,y,z,len,seed,spread=.41){
 const at=t=>[x+spread*(t-.5)+.056*sin(seed+9*t),y-len*t,z+.044*cos(13*t)]
 const count=Math.ceil(len*17)
 for(let i=0;i<count;i++){
  const t=i/count,[X,Y,Z]=at(t)
  rod(g,[X,Y,Z],at((i+1)/count),.006,0x5e522e,.004,4)
  const w=(.037+.016*sin(seed+4*i))*(1-.34*t),s=i%2?1:-1
  const a=[X,Y,Z],b=[X+w*s,Y-.056,Z+w],d=[X+s*w*2.35,Y-.107,Z+w*.8]
  const c=[b[0]+s*w*.44,Y-.024,Z+w*.75],e=[b[0]-s*w*.44,Y-.079,Z+.69*w]
  const tint=[0x719040,0x4d7028,0x43712f,0x578836,0x719337][i%5]
  g.quad(a,c,d,b,tint)
  g.quad(a,b,d,e,i%2?0x425f28:0x506e39)
 }
}
export function bush(g,x,y,z,r,seed,bloom=false){
 for(let i=0;i<18;i++){
  const a=i*2.4+seed,t=(i+5)/23
  const d=r*t*.78,h=r*(1.49-t*.81+.16*cos(7*a))
  const point=(u,v,b=0)=>[x+sin(a)*d*u+cos(a)*v,y+h*u+b,z+cos(a)*d*u-sin(a)*v]
  rod(g,[x,y,z],point(1,0),r*.013,0x4f5730,r*.007,4)
  for(let j=0;j<5;j++){
   const s=j%2?-1:1,w=r*.184*s,u=.28+j*.14
   const A=point(u,0),B=point(u+.1,w,r*.048),C=point(u+.18,1.86*w,-r*.028)
   g.quad(A,point(u+.16,w*.7,r*.083),C,B,[0x52792d,0x456029,0x779339,0x598547][(i+j)%4])
   g.quad(A,B,C,point(u+.078,w*1.09,-r*.011),0x47632b)
  }
  if(bloom&&i%3===0){
   for(let j=0;j<6;j++){
    const f=k=>point(1+.047*sin(k*PI/3),r*.11*cos(k*PI/3),r*.024)
    g.triangle(point(1,0),f(j),f(j+1),i%2?0xeeb18a:0xfee8bd)
   }
  }
 }
}
// Bake the short-range contact gradient into existing vertex colours.
// No additional render pass or external shadow map is necessary.
export function patina(g,r,back){
 const p=g.vertices,c=g.colors
 for(let i=0;i<p.length;i+=3){
  const x=p[i],y=p[i+1],z=p[i+2]
  const base=Math.max(0,1-y/.44)
  const edge=Math.min(1,Math.max(0,(Math.hypot(x,z)-r)/.42))
  const toe=Math.min(1,Math.abs(z+back)/.41)
  const shade=(1-.21*base)*(1-base*(.5-.5*edge*toe))
  c[i]*=shade;c[i+1]*=shade;c[i+2]*=shade
 }
}
