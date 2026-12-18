// Permanent lantern installation at Piano Square. A static, three-dimensional
// fixture built from ring profiles, curved textile panels and sculpted petals.
const {PI,cos,sin,abs,min,max,exp,hypot}=Math
const TAU=2*PI,WHITE=0xffffff,HAIR=0x322934,GOLD=0xe1b453
const cache=[]
export function yuheAtlas(source,night){
  if(!source)return null
  const k=+night
  if(cache[k])return cache[k]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=2048
  const c=canvas.getContext('2d')
  c.fillStyle=night?'black':'white';c.fillRect(0,0,2048,2048)
  function cell(n,fn){
    c.save();c.translate(n%4*512,(n>>2)*512)
    c.beginPath();c.rect(0,0,512,512);c.clip();fn();c.restore()
  }
  const oval=(x,y,r,h,color)=>{
    c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,h,0,0,TAU);c.fill()
  }
  function gradient(colors){
    const l=c.createLinearGradient(0,0,0,512)
    colors.forEach((v,i)=>l.addColorStop(i/(colors.length-1),v))
    c.fillStyle=l;c.fillRect(0,0,512,512)
  }
  const path=(d,color)=>{c.fillStyle=color;c.fill(new Path2D(d))}
  cell(1,()=>{
    gradient(['#bc8170','#ffedd8','#ffefe4','#ffe8d0'])
    for(const s of [-1,1]){
      c.save();c.translate(256,0);c.scale(s,1)
      const blush=(x,y,w,h,color)=>{
        c.save();c.translate(x,y);c.scale(w,h)
        const l=c.createRadialGradient(0,0,0,0,0,1)
        l.addColorStop(0,color);l.addColorStop(1,'#ed7d6900')
        c.fillStyle=l;c.fillRect(-1,-1,2,2);c.restore()
      }
      blush(135,334,89,63,'#ef917f83')
      blush(90,268,85,52,'#cf4b3ca8')
      blush(20,330,20,71,'#cd74534f')
      path('M27 253 Q72 195 157 226 Q99 212 30 258Z','#372530')
      path('M31 289 Q62 240 149 266 Q92 251 31 289','#aa5847')
      path('M36 293 Q70 248 139 276 Q110 310 36 293','#fcf9f5')
      c.save();c.clip(new Path2D('M36 293 Q70 248 139 276 Q110 310 36 293'))
      oval(85,280,23,26,'#341f27');oval(85,284,18,20,'#65423b')
      oval(84,277,14,17,'#1b1722');oval(78,275,5,4,'white')
      oval(93,292,3,3,'#ffd68e');c.restore()
      path('M34 294 Q78 244 151 274 Q132 280 124 289 Q135 280 132 276 Q74 260 34 294','#271c20')
      for(let j=0;j<11;j++){
        const x=91+j*4.4,y=265+j*.76
        c.beginPath();c.moveTo(x,y+3);c.quadraticCurveTo(x+6,y,x+8+j*.39,y-8-j*.17)
        c.lineWidth=1.8;c.strokeStyle='#301f29';c.stroke()
      }
      blush(13,367,21,9,'#8c4d3b9f')
      path('M1 369 Q12 365 22 369 Q18 363 1 369','#ad6557')
      c.restore()
    }
    path('M216 398 Q237 399 246 396 L256 398 L266 396 Q279 400 296 398 Q253 442 216 398','#ca6864')
    path('M216 398 Q242 403 256 401 Q277 402 296 398 Q254 413 216 398','#712e38')
    oval(257,411,13,2,'#f6aa97')
  })
  cell(2,()=>{
    gradient(['#a5d5fd','#d9ebfa','#e7e9ff','#91b9e2'])
    for(const s of [-1,1]){
      c.save();c.translate(256,0);c.scale(s,1)
      for(let i=0;i<19;i++){
        const x=68+165*abs(sin(i)),y=195+i*16
        c.strokeStyle='#ac6f96';c.lineWidth=1.9
        for(let j=0;j<5;j++){
          c.beginPath();c.ellipse(x+8*cos(j*1.257),y+8*sin(j*1.257),9,4,j*1.257,0,TAU);c.stroke()
        }
      }
      c.restore()
    }
    for(const [a,b,d,e]of [[120,88,390,470],[391,111,103,487]]){
      for(const [w,color]of [[53,'#af759a'],[44,'#a7d5f2'],[37,'#d4e6ff']]){
        c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()
      }
    }
  })
  for(const [j,palette]of [[3,['#fffdff','#8fc5ff','#5575c0']],[4,['#f7eaff','#dd8ac3','#70509c']],
    [5,['#fff3a3','#e9a83c']],[6,['#cdefff','#9ac6ff','#5272b0']],[7,['#fff2d7','#e7b5aa']]]){
    cell(j,()=>{
      gradient(palette)
      if(j<5)for(let i=0;i<23;i++){
        c.beginPath();c.moveTo(256,512);c.lineTo(i*23,5);c.strokeStyle='#ffffff60';c.lineWidth=3;c.stroke()
      }
      if(j===5&&night){c.fillStyle='#0006';c.fillRect(0,0,512,512)}
    })
  }
  if(night){c.fillStyle='#0002';c.fillRect(0,0,2048,2048)}
  const tex=new source.constructor(canvas)
  tex.colorSpace=source.colorSpace;tex.anisotropy=4
  return cache[k]=tex
}
const clamp=t=>max(0,min(1,t))
// Project the embroidery and facial paint in the local frame. The shaped
// nose, eye sockets and chin remain visible in profile.
function profile(g,rows,cell,c=WHITE,steps=44){
  const top=rows.length-1
  function point(j,i){
    const [y,r,d,z]=rows[j]
    const a=TAU*i/steps,x=r*sin(a),f=cos(a)
    let Z=z+d*f
    if(cell===1&&f>0){
      const mound=(u,v,w,h)=>exp(-(((abs(x)-u)/w)**2+((y-v)/h)**2))
      Z+=.31*mound(0,5.59,.203,.246)+.185*mound(0,6.02,.193,.62)
        -.103*mound(.75,6.24,.4,.225)+.12*mound(0,5.08,.41,.15)
        +.064*mound(.96,5.88,.426,.34)
    }
    return [x,y,Z]
  }
  for(let i=0;i<steps;i++){
    for(let j=0;j<top;j++){
      const verts=[point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i)]
      const face=cos((i+.5)*TAU/steps)>0
      const slot=face?cell:cell===1?7:6
      g.quad(...verts,c,slot)
      if(!face)continue
      const base=g.uv.length-8
      verts.forEach(([x,y],k)=>{
        const u=.5+x/(cell===1?4.42:9.2),v=cell===1?(y-4.12)/4.72:y/4.37
        g.uv[base+2*k]=(slot+.015+.97*clamp(u))/4
        g.uv[base+2*k+1]=(3.015+.97*clamp(v))/4
      })
    }
    for(const j of [0,top]){
      const row=rows[j]
      g.triangle([0,row[0],row[3]],point(j,i),point(j,i+1),c,cell===1?7:6)
    }
  }
}
function ellipsoid(g,x,y,z,w,h,d,c,tex=0,n=12){
  const point=(j,i)=>{
    const a=TAU*i/n,t=PI*(j+.05)/6.1
    return [x+sin(a)*w*sin(t),y-cos(t)*h,z+cos(a)*d*sin(t)]
  }
  for(let j=0;j<6;j++)for(let i=0;i<n;i++)
    g.quad(point(j,i),point(j,i+1),point(j+1,i+1),point(j+1,i),c,tex,i/n,j/6,(i+1)/n,(j+1)/6)
}
// A flower is built from curved petals spreading around its own inclined axis.
function blossom(g,x,y,z,r,tilt,tex=3,bud=false){
  const st=sin(tilt),ct=cos(tilt)
  for(let layer=0;layer<2;layer++){
    const n=(bud?5:8)-layer
    for(let i=0;i<n;i++){
      const a=(i+layer*.41)*TAU/n+.29*x,ca=cos(a),sa=sin(a)
      const pt=(j,k)=>{
        const t=j/4,s=(k-1.5)/1.5
        const u=s*(.079+.407*sin(PI*t*.92))*(1-layer*.34)
        const v=(.132+t*(bud?.37:.85)-layer*.16*t+.102*sin(t*PI)-.212*s*s*t)
        const h=.061+t*t*(.344+layer*.268+(bud?.62:0))+.113*s*s*t
        const X=u*ca+v*sa,Y=v*ca-u*sa
        return [x+X*r,y+(Y*ct+h*st)*r,z+(h*ct-Y*st)*r]
      }
      for(let j=0;j<4;j++)for(let k=0;k<3;k++){
        const shade=layer?0xa4b1eb:i%3===0?0xefe2ff:WHITE
        g.quad(pt(j,k),pt(j,k+1),pt(j+1,k+1),pt(j+1,k),shade,tex,k/3,j/4,(k+1)/3,(j+1)/4)
      }
    }
  }
  ellipsoid(g,x,y+.224*r*st,z+.224*r*ct,.208*r,.194*r,.189*r,WHITE,5,8)
}
function line(g,points,r,c,t=0){
  for(let i=1;i<points.length;i++){
    const [x,y,z]=points[i-1],[X,Y,Z]=points[i]
    const a=Math.atan2(X-x,Z-z),len=hypot(X-x,Z-z)
    const b=Math.atan2(Y-y,len)
    const section=(v,h,k)=>[h-r*sin(k)*sin(b),v+r*sin(k)*cos(b),r*cos(k)]
    g.local(x,z,-a,()=>{
      function pt(j,k){
        const [u,v,w]=section(j?Y:y,j?len:0,k*TAU/6)
        return [u,v,w]
      }
      for(let k=0;k<6;k++)g.quad(pt(0,k),pt(1,k),pt(1,k+1),pt(0,k+1),c,t)
    })
  }
}
function build(g){
  profile(g,[[.08,4.37,1.91,0],[.88,4.303,1.91,0],[1.65,4.093,1.82,0],[2.25,3.73,1.68,0],
    [2.72,3.18,1.51,0],[3.08,2.37,1.24,0],[3.37,1.73,1.109,0],
    [3.61,1.42,1.026,.04],[3.94,1.264,.961,.09],[4.32,1.093,.966,.105]],2)
  g.pillar(0,0,0,.116,4.28,0x344457,4.28,60)
  ellipsoid(g,0,4.755,.09,.943,1.41,.833,WHITE,7,24)
  // Raised mandarin collar and frog fastener.
  g.pillar(0,.085,4.22,.125,1.11,0xd98aad,1.107,40,6)
  for(const s of [-1,1]){
    const loop=[]
    for(let j=0;j<=14;j++){
      const a=TAU*j/14
      loop.push([s*(.295+.207*cos(a)),3.875+.131*sin(a),1.078-.035*cos(a)])
    }
    line(g,loop,.045,0x86578f,4)
  }
  ellipsoid(g,0,3.88,1.10,.127,.12,.119,WHITE,4,9)
  g.local(0,.19,-.145,()=>{
    const rings=[[4.12,.15,.18,1.46],[4.18,.31,.358,1.314],[4.31,.493,.554,1.167],
      [4.48,.697,.772,1.002],[4.72,.967,1.09,.737],[5.02,1.242,1.375,.498],
      [5.4,1.47,1.564,.334],[5.8,1.629,1.65,.291],[6.18,1.762,1.73,.219],
      [6.6,1.88,1.774,.179],[7.02,1.978,1.796,.142],[7.47,2.014,1.834,.079],
      [7.94,1.942,1.798,.043],[8.46,1.582,1.469,0],[8.84,1.218,1.235,0]]
    // Interpolate the wire armature at a smaller spacing around the eyes.
    const face=[]
    for(let i=1;i<rings.length;i++)for(let k=0;k<4;k++)
      face.push(rings[i-1].map((v,j)=>v+(rings[i][j]-v)*k/4))
    profile(g,[...face,rings.at(-1)],1,WHITE,80)
    ellipsoid(g,0,7.736,-.44,2.47,2.72,2.026,HAIR,0,28)
    ellipsoid(g,0,9.455,-.023,2.014,1.774,1.958,HAIR,0,24)
    for(const s of [-1,1]){
      ellipsoid(g,s*1.819,6.301,.019,.311,.632,.27,WHITE,7)
      ellipsoid(g,s*1.938,7.657,.896,.445,1.195,.548,HAIR)
      line(g,[[s*1.887,7.344,1.151],[s*1.757,6.761,.91],[s*1.771,6.239,.732],[s*1.642,5.893,.66],[s*1.73,5.57,.509]],.045,HAIR)
      // Gilt curls rising between the lotus buds.
      for(let j=0;j<3;j++){
        const pts=[]
        for(let i=0;i<=20;i++){
          const t=i/20,a=TAU*t
          pts.push([s*(.091+j*.508+.274*sin(a)+.25*t),10.437+.444*t+1.196*sin(a/2)-.136*j,1.18])
        }
        line(g,pts,.087,WHITE,5)
      }
      for(let i=0;i<4;i++){
        const x=s*(2.041+i*.245),z=.622+.51*sin(i*1.18)
        const bottom=4.86+.369*cos(i*2.04)
        g.pillar(x,z,bottom,3.32,.028,WHITE,.026,6,5)
        for(let k=0;k<4;k++){
          const y=bottom+.26+k*.444
          ellipsoid(g,x,y,z,.089,.147,.089,WHITE,k%2?5:3,7)
        }
        g.pillar(x,z,bottom-.437,.556,.129,WHITE,.046,10,i===1?3:5)
      }
      for(let i=0;i<3;i++)blossom(g,s*(2.502+i*.119),7.44-.61*i,.738,.382,.08,i===1?3:4)
      for(let i=0;i<3;i++)blossom(g,s*(2.46+.34*cos(i)),8.956-.741*i,-.479,.861,.34,i%2?4:3)
      for(let i=0;i<2;i++)blossom(g,s*(1.021+.986*i),10.541-.343*i,.478,.812,1.35,i%2?3:4,true)
      blossom(g,s*2.28,8.179,1.138,.816,.206,s<0?3:4)
      blossom(g,s*1.759,9.366,1.458,1.067,.186)
      blossom(g,s*1.46,7.698,1.669,.583,-.043)
      blossom(g,s*2.81,9.585,.123,.89,.567)
      // Butterfly ornaments, perched on either side of the crown.
      for(const k of [-1,1]){
        const base=[s*2.043,9.663,1.686]
        const path=[base,[s*(2.194+k*.63),10.41,1.772],[s*(2.206+k*.735),9.963,1.816],[s*(2.119+k*.538),9.741,1.896],[s*(2.128+k*.42),9.318,1.869],base]
        line(g,path,.034,WHITE,5)
        for(let i=1;i<=3;i++)g.triangle(base,path[i],path[i+1],WHITE,6)
      }
    }
    blossom(g,.24,9.633,1.964,1.296,.19)
    blossom(g,-.298,8.214,2.081,.65,.05,4)
    blossom(g,.575,8.168,2.06,.546,.05,4)
    for(const x of [.586,.752]){
      g.pillar(x,2.117,6.797,1.42,.025,WHITE,.028,6,5)
      for(let i=0;i<3;i++)ellipsoid(g,x,6.79+i*.34,2.117,.049,.106,.053,WHITE,5,6)
    }
  })
  for(let i=-5;i<=5;i++){
    const x=1.258*i,z=3.48-.087*x*x,y=.875+.237*cos(i*3)
    const r=.841+.092*sin(i*1.6)
    blossom(g,x,y,z,r,.773,i%3===1?4:3)
    ellipsoid(g,x,.47,z,.754,.316,.731,0x546099,6,8)
  }
  for(const s of [-1,1]){
    blossom(g,s*5.29,1.537,.184,1.138,1.28)
    blossom(g,s*3.552,2.619,.755,.799,1.33)
    g.pillar(s*5.29,.184,.071,1.68,.063,0x455477)
    line(g,[[s*2.15,6.041,-1.281],[s*4.88,.12,-2.94]],.047,0x405476)
  }
  // Portable painted barriers around the display.
  for(let i=-4;i<=4;i++){
    const a=i*.218
    g.local(8.46*sin(a),-3.156+8.46*cos(a),a,()=>{
      g.box(0,.108,0,1.873,.057,.068,GOLD)
      g.box(0,.893,0,1.873,.052,.068,GOLD)
      for(let j=-5;j<=5;j++)g.box(j*.167,.5,0,.026,.773,.028,0x365776)
      g.box(.903,.462,0,.055,.924,.055,0x385074)
      g.box(.903,.028,0,.134,.056,.431,0x344363)
    })
  }
}
export const lotusLight={yuhe:{
  label:'湖畔雨荷',poi:604,osm:'node/13858305511',x:165.37,z:-804.25,angle:.43,
  regions:[[-7.32,-3.52,7.32,4.17],[-4.55,4.17,4.55,5.63]],remove:[],
  view:[165.37,-804.25,5.29,21.8,4,19],height:11.937419,
  description:'大明湖北岸钢琴广场的常设花灯。2025 年 8 月 23 日，第二版在这里首次亮灯。',
  evidence:'按北岸日夜照片构建半身灯架、簪花、流苏、蓝白花丛和活动护栏。沿用首版约 12 米高度估计，背面、朝向和占地据照片推定。灯面为程序绘制，采用静态展示。',
  photos:['https://news.e23.cn/jnnews/2026-01-08/2026010800080.html','https://news.e23.cn/jnnews/2025-08-24/2025082400001.html'],
  sources:['https://jinan.iqilu.com/news/2025/0824/5844225.shtml','https://www.ctnews.com.cn/chanye/content/2026-02/10/content_183924.html'],build
}}
