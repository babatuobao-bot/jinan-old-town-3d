// Coordinates are local metres as described in audit/west.md. The unrotated
// ground plane faces south. Angles refer to Three.js rotations around +Y.
const {PI,sin,cos,abs}=Math
export const west={
  baotu:{
    label:'趵突泉', x:-832.8236846984, z:1046.69711417, angle:.108210413624,
    regions:[[-15,-47,14,17],[-17.4,-11,-14,12],[-9,-73,11,-60]], height:12.35,
    description:'三股泉眼定位取自开放地图。北岸泺源堂三殿、西侧观澜亭和水中石碑、东侧来鹤桥与南廊依地方志与航拍照片重建，屋高、装饰和局部驳岸按照片估算。',
    jets:[{x:-.41,z:-2.62,height:.29,radius:.76},{x:0,z:0,height:.35,radius:.92},{x:-.27,z:2.36,height:.26,radius:.81}],
    water:[[-13.14,-10.88],[-6.9,-12.4],[8.1,-11],[10.3,-10.3],[10.2,4.2],[8.6,5.1],[8.6,8.8],[5.6,8.9],[5.6,7.6],[-3.8,7.5],[-3.8,9.7],[-12.3,9.7],[-13.35,7.2],[-13.9,4.5],[-13.8,-4.9],[-14.7,-8.8]],
    build:baotu
  },
  wulong:{
    label:'五龙喷泉', x:-846.0303321523, z:426.5102661335, angle:PI/2,
    regions:[[-12,-8,12,9]], height:6.12,
    description:'五龙潭公园东门内的五龙迎客雕塑。位置取自开放地图，花岗岩龙首、弧形龙身、池形与喷口位置按照片估算。',
    water:[[-9.02,-.66],[-8.15,-2.6],[-5.84,-3.54],[-3.76,-3.68],[3.53,-3.64],[6.43,-3.26],[8.46,-2.24],[9.68,-.6],[8.95,2.26],[7.24,3.47],[3.77,4.46],[-2.87,4.65],[-6.67,3.68],[-8.34,2.38],[-9.7,.54]],
    build:wulong
  }
}

const WHITE=0xffffff, RED=0xb73821, WOOD=0x6c3424, DARK=0x332522, JADE=0x266661, BLUE=0x304459
const GREY=0x767574, STONE=0xb7afa3, PALE=0xe1dccc, GOLD=0xe5a63f, GREEN=0x778d77
const TILE=1, BLOCK=2, SCREEN=3, BEAM=4, EAVE=5, PAVE=7

export function westAtlas(source,night){
  if(!source)return null
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=source.image.width
  const ctx=canvas.getContext('2d')
  ctx.drawImage(source.image,0,0)
  ctx.scale(canvas.width/2048,canvas.height/2048)
  const signs=['亭瀾觀','堂源濼','趵突泉','第一泉','地福天洞']
  for(let i=0;i<signs.length;i++){
    const vertical=i===2||i===3
    ctx.save()
    ctx.translate((i%4)*512,(Math.floor(i/4)+2)*512)
    ctx.fillStyle=vertical?(night?'#33220d':'#d9d8d1'):(night?'#180b00':'#40251c')
    ctx.fillRect(0,0,512,512)
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    if(vertical) {
      ctx.save()
      ctx.scale(1,.513)
      ctx.fillStyle=night?'#0d0703':'#215c62'
      ctx.font='bold 229px STKaiti, KaiTi, serif'
      for(let j=0;j<3;j++)ctx.fillText(signs[i][j],256,205+298*j)
      ctx.restore()
      // Two narrow strips beside the stele carry the vertical couplets.
      const lines=i===2?['三尺不消平地雪','四時常吼半天雷']:['雲霧潤蒸華不注','波濤聲震大明湖']
      for(let n=0;n<2;n++){
        const x=n?411:0
        ctx.fillStyle=night?'#090500':'#271d17'
        ctx.fillRect(x,0,101,512)
        ctx.fillStyle='#eac471'
        ctx.font='bold 64px STKaiti, KaiTi, serif'
        for(let j=0;j<7;j++)ctx.fillText(lines[n][j],x+50.5,59+j*66)
      }
    }else{
      ctx.scale(1,3.1)
      ctx.lineWidth=4
      ctx.strokeStyle='#af7942'
      ctx.strokeRect(9,8,494,148)
      ctx.font='bold '+(i===4?103:130)+'px STKaiti, KaiTi, serif'
      ctx.fillStyle='#ebc273'
      ctx.fillText(signs[i],256,86)
    }
    ctx.restore()
  }
  const tex=new source.constructor(canvas)
  tex.colorSpace=source.colorSpace
  tex.anisotropy=4
  tex.needsUpdate=true
  return tex
}

function baotu(g){
  halls(g)
  pool(g)
}
function wulong(g){
  fountain(g)
}

// A curved gable with half-hipped ends. The four lower surfaces share
// identical corner vertices. The upper gable may also form a barrel ridge.
function roof(g,w,d,y,h,color,round=false){
  const a=w*.5,b=d*.5,r=a-Math.min(a*.34,b*.52),bend=round?.33:.49
  const crest=(t)=>y+h*(round?(.5-.5*cos(PI*t)):(t*.43+t*t*.57))
  const point=(s,t,dy=0)=>{
    const half=r+(a-r)*Math.max(0,1-t/bend)
    return [half*s,crest(t)+Math.min(.63,h*.28)*abs(s)**6*(1-t)**2+dy,b*(1-t)]
  }
  const rows=[0,bend/2,bend,(bend+1)*.5,.9,1]
  const n=w>8?16:10
  for(const dir of [0,PI])g.local(0,0,dir,()=>{
    for(let i=0;i<n;i++){
      const p=(di,t,v)=>point((i+di)*2/n-1,t,v)
      for(let j=0;j<5;j++){
        const s=rows[j],t=rows[j+1]
        g.quad(p(0,s),p(1,s),p(1,t),p(0,t),color,TILE,i/n,s,(i+1)/n,t)
      }
      g.quad(p(0,0,-.17),p(1,0,-.17),p(1,0),p(0,0),color,15,i/n,0,(i+1)/n,1)
      g.quad(p(0,0,-.32),p(1,0,-.32),p(1,0,-.17),p(0,0,-.17),WHITE,EAVE,i/n,0,(i+1)/n,1)
      g.quad(p(1,0,-.32),p(0,0,-.32),p(0,.48,-.56),p(1,.48,-.56),WOOD)
    }
    for(const side of [-1,1]){
      const end=(t,dx,dy)=>{
        const p=point(side,t,dy)
        p[0]+=dx
        return p
      }
      for(let j=0;j<5;j++){
        const u=rows[j],v=rows[j+1]
        g.quad(end(u,-.11,.15),end(u,.11,.15),end(v,.11,.15),end(v,-.11,.15),color)
        g.quad(end(u,side*.11,-.13),end(u,side*.11,.15),end(v,side*.11,.15),end(v,side*.11,-.13),color)
        if(j>=2){
          const center=[r*side,crest(bend)-.12,0]
          g.triangle(end(u,0,-.015),end(v,0,-.015),center,WOOD)
        }
      }
      for(let j=0;j<3;j++){
        const [x,Y,z]=end(j*.085,0,.26)
        g.box(x,Y,z,.13,j?.21:.31,.16,color,0,.07,.1)
      }
    }
    for(let i=0;i<8;i++){
      const side=(i,t)=>{const p=point(1,t);p[2]*=i/4-1;return p}
      for(let j=0;j<2;j++)g.quad(side(i,rows[j]),side(i+1,rows[j]),side(i+1,rows[j+1]),side(i,rows[j+1]),color,TILE,i/8,j/2,(i+1)/8,(j+1)/2)
      const p=side(i,0),q=side(i+1,0)
      g.quad([a,p[1]-.24,p[2]],[a,q[1]-.24,q[2]],q,p,color,15,i/8,0,(i+1)/8,1)
      g.quad([a*.78,y-.38,p[2]*.76],[a*.78,y-.38,q[2]*.76],[a,q[1]-.24,q[2]],[a,p[1]-.24,p[2]],WOOD,EAVE,i/8,0,(i+1)/8,1)
    }
    if(!round) {
      const y0=y+h
      g.box(r,y0+.31,0,.46,.57,.4,color,0,.28,.34)
      g.box(r+.12,y0+.62,0,.41,.22,.3,color,0,.21,.24)
      g.box(r+.26,y0+.74,0,.17,.22,.22,color)
    }
  })
  if(!round)g.box(0,y+h+.14,0,2*r+.28,.34,.34,color)
}

function line(g,x,z,dx,dz,fn){
  const d=Math.hypot(dx-x,dz-z)
  g.local((x+dx)/2,(z+dz)/2,Math.atan2(z-dz,dx-x),()=>fn(d))
}

function couplet(g,x,z,y,width,height,id){
  g.box(x,y,z,width,height,.077,DARK)
  const l=x-width/2,r=x+width/2,b=y-height/2,t=y+height/2
  z+=.04
  const u=x>0?.004:.842
  g.quad([l,b,z],[r,b,z],[r,t,z],[l,t,z],WHITE,id,u,.01,u+.154,.99)
}

function balustrade(g,x,z,dx,dz,y,c=PALE){
  line(g,x,z,dx,dz,w=>{
    const n=Math.max(1,Math.ceil(w/1.77))
    g.box(0,y+.09,0,w,.16,.2,c)
    g.box(0,y+.81,0,w,.12,.15,c)
    for(let i=0;i<=n;i++){
      const xx=w*(i/n-.5)
      g.box(xx,y+.49,0,.18,.98,.18,c)
      g.box(xx,y+1.02,0,.215,.13,.215,c,0,.13,.13)
      if(i<n){
        g.box(xx+w/(2*n),y+.57,0,w/n,.21,.11,c)
        g.box(xx+w/(2*n),y+.33,0,.075,.35,.095,c)
      }
    }
  })
}

function pillar(g,x,z,y,h,r=.16){
  g.pillar(x,z,y,h,r,RED,r*.87,10)
  g.pillar(x,z,y,.23,r*1.39,STONE,r*1.27,10)
  g.pillar(x,z,y+.21,.1,r*1.27,PALE,r*1.07,10)
  g.box(x,y+h-.49,z,r*2.85,.17,r*2.85,JADE)
  g.box(x,y+h-.27,z,r*3.26,.19,r*3.26,BLUE)
}

function lintel(g,z,y,w,n,decoration=true){
  g.box(0,y-.33,z,w,.68,.3,WOOD)
  g.box(0,y-.65,z,w+.18,.085,.34,RED)
  for(let i=0;i<n;i++){
    const x=(i+.5-n*.5)*w/n
    g.panel(x,y-.42,z+.154,w/n-.12,.33,WHITE,BEAM)
    if(decoration)g.corbel(x,y,z+.12,JADE,BLUE,.61)
  }
}
function hall(g,width,depth,top,bays=3){
  g.box(0,top*.49,0,width,top*.98,depth,0xd6cbb7,BLOCK)
  g.box(0,.54,0,width+.58,1.08,depth+.5,STONE,BLOCK)
  const up=top>6
  const w=width/bays
  for(const side of [-1,1])g.local(side*width/2,0,side*PI/2,()=>{
    for(const X of [-1,0,1]){
      const x=X*depth*.31
      g.box(x,2.65,.043,depth*.22,2.04,.085,WOOD)
      g.panel(x,2.65,.096,depth*.204,1.94,WHITE,6)
      if(up)g.panel(x,5.49,.096,depth*.206,1.91,WHITE,6)
    }
    g.box(0,1.28,.11,depth,.18,.24,PALE)
    lintel(g,.13,top-.16,depth,3)
  })
  for(const s of [0,PI])g.local(0,0,s,()=>{
    const z=depth/2+.1
    for(let i=0;i<bays;i++){
      const x=(i+.5-bays*.5)*w
      g.panel(x,2.13,z,w-.16,2.65,WHITE,SCREEN)
      if(up)g.panel(x,5.34,z,w-.16,2.16,WHITE,6)
    }
    if(up){
      g.box(0,3.96,z,width+.2,.39,.23,RED)
      g.box(0,4.2,z,width+.3,.12,.46,STONE)
    }
    for(let i=0;i<=bays;i++){
      const x=(i-bays*.5)*w
      pillar(g,x,z,.78,top-.92,.193)
      g.corbel(x,top-.04,z+.11,JADE,BLUE,.88)
    }
    lintel(g,z,top-.14,width,bays)
  })
}

function halls(g){
  // Luoyuan Hall. The front roof is a glazed barrel over an open platform.
  g.local(-1.09,-22.65,-.025,()=>{
    hall(g,11.74,6,8.18)
    roof(g,14.1,9.94,8.18,3.32,GOLD)
    g.box(0,3.37,4.1,11.18,6.58,2.2,0xd6cabb,BLOCK)
    g.box(0,.45,8.14,11.64,.9,8.13,STONE,PAVE)
    g.box(0,.88,8.36,11.9,.22,8.06,PALE)
    for(let j=0;j<3;j++){
      const x=(j-1)*3.58
      g.panel(x,2.96,5.23,3.47,3.91,WHITE,SCREEN)
    }
    for(const x of [-5.32,-1.82,1.82,5.32]){
      for(const z of [5.26,11.66])pillar(g,x,z,.98,4.5,.182)
      g.corbel(x,5.55,11.81,BLUE,JADE,.84)
    }
    lintel(g,11.64,5.57,10.87,3)
    g.plaque(9,11.92,4.77,2.51,.81)
    g.local(0,8.59,0,()=>roof(g,12.38,7.78,5.58,1.58,GREEN,true))
    for(const side of [-1,1]){
      couplet(g,side*1.82,11.852,2.94,.334,2.88,11)
      g.local(side*5.48,8.5,side*PI/2,()=>lintel(g,0,5.54,6.6,3))
      balustrade(g,side*5.74,9.26,side*5.74,12.22,1)
    }
    balustrade(g,-5.74,12.22,5.74,12.22,1)
    // Rescue ring on the outer stone rail.
    for(let j=0;j<20;j++){
      const pt=(k,r)=>[-3.25+r*cos(PI*k/10),1.535+r*sin(PI*k/10),12.395]
      g.quad(pt(j,.29),pt(j,.417),pt(j+1,.417),pt(j+1,.29),j%5?RED:PALE)
    }
    // Small green lozenge set into the southern roof pitch.
    for(let i=-3;i<=3;i++){
      const t=.64-i*.058
      const Y=8.18+3.32*(.43*t+.57*t*t)+.094
      const Z=4.97*(1-t)
      const dY=3.32*(.43+.57*(t*2+.058))*.058
      g.quad([-1.7+.41*abs(i),Y,Z],[1.7-.41*abs(i),Y,Z],[1.7-.41*abs(i),Y+dY,Z-.289],[-1.7+.41*abs(i),Y+dY,Z-.289],GREEN,TILE)
    }
  })
  g.local(-1.1,-39.87,-.041,()=>{
    hall(g,11.48,7.55,7.6)
    roof(g,13.3,10.48,7.64,3.21,0x598778)
    g.stairs(0,4.05,0,4.27,.84,1.35,5)
  })
  g.local(1.48,-66.29,-.055,()=>{
    hall(g,11.84,7.9,5.16)
    roof(g,13.37,9.97,5.2,2.93,GREY)
    g.stairs(0,4.21,0,4.37,.85,1.46,5)
  })
  // White, tile-capped perimeter walls, interrupted at the side entrances.
  for(const sign of [-1,1]){
    const x=-1.1+sign*11.46
    for(const [z,d] of [[-35.8,17.4],[-20.8,7.8]]){
      g.box(x,1.32,z,.32,2.64,d,0xe8e2d6)
      g.box(x,.26,z,.44,.52,d,0x8e908f,BLOCK)
      g.box(x,2.68,z,.67,.28,d,GREY,TILE,.26,d)
      for(let i=0;i<Math.floor(d/3);i++)g.local(x,z+1.8+3*i-d/2,sign*PI/2,()=>{
        g.box(0,1.52,0,1.39,1.07,.4,0x55595a)
        g.panel(0,1.52,.21,1.25,.94,WHITE,6)
      })
    }
    g.box(x,2.51,-25.9,.33,.37,2.53,PALE)
    g.box(x,2.82,-25.9,.98,.39,2.7,GREY,TILE,.49,2.7)
  }
  g.box(-1.15,.08,-28.49,22.04,.16,27.2,0xafa79c,PAVE)
  g.box(0,.05,-53.74,3.95,.1,18.87,STONE,PAVE)
}

function inscribed(g,t,x,z){
  g.local(x,z,PI/2,()=>{
    g.box(0,.28,0,1.26,.56,.82,STONE,BLOCK)
    g.box(0,.59,0,1.37,.095,.88,0x8a8984)
    g.box(0,1.707,0,.96,2.21,.35,0xdad9d0)
    g.box(0,2.907,0,.96,.19,.35,0xdad9d0,0,.72,.32)
    g.box(0,3.034,0,.72,.08,.32,0xdad9d0,0,.34,.30)
    g.quad([-.455,.684,.183],[.455,.684,.183],[.455,2.782,.183],[-.455,2.782,.183],WHITE,t,.213,0,.787,1)
  })
}

function guanlan(g){
  g.local(-10.74,.81,PI/2,()=>{
    g.box(0,.247,0,6.3,.494,6.72,0x868473,BLOCK)
    g.box(0,.497,0,6.02,.224,6.42,0xaaa797)
    g.box(0,.641,0,5.69,.157,6.15,PALE)
    g.box(0,.745,0,5.38,.089,5.92,STONE,PAVE)
    g.around(4,i=>{
      pillar(g,-2.16,2.16,.787,3.62,.157)
      lintel(g,2.16,4.46,4.71,3)
      g.corbel(-2.16,4.37,2.19,JADE,BLUE,.68)
      if(i<3){
        g.box(0,1.31,2.16,4.38,.143,.36,PALE)
        for(let j=-2;j<=2;j++)g.box(j*.834,1.02,2.16,.139,.48,.15,PALE)
      }
    })
    g.roof(4.55,3.43,.06,1.89,GOLD,0xdf8d2a,4,0,.63)
    g.cap(6.43,.33,GOLD)
    g.plaque(8,2.49,3.87,1.97,.61)
    for(const side of [-1,1]){
      g.box(side*2.69,3.84,2.43,.54,.06,.08,WOOD)
      g.box(side*2.74,3.54,2.43,.23,.49,.21,0xefbc78,13)
      for(const y of [3.27,3.81])g.box(side*2.74,y,2.43,.31,.089,.29,WOOD)
      for(const n of [-1,1])g.box(side*2.74+.107*n,3.54,2.55,.027,.49,.033,WOOD)
    }
    for(let i=-3;i<=3;i++){
      for(let j=0;j<9;j++){
        const a=j*.612+i,r=.15+.11*sin(a)**2
        const x=.76*i+sin(a)*.16,y=1.11+.2*cos(a),z=2.62+.07*cos(a)
        const c=[0x617831,0x94a03a,0x577026,0x3e592c][j%4]
        g.triangle([x-r,y,z],[x+r,y,z+.032],[x+.04,y-.41-.18*sin(a),z+.09],c)
        g.triangle([x-r*.66,y-.36,z+.13],[x+r*.71,y-.36,z+.04],[x-.03,y-.73,z+.13],c)
      }
    }
    for(const side of [-1,1])couplet(g,side*2.16,2.34,2.71,.304,1.88,10)
    // Fenced-off back of the pavilion.
    for(let i=-8;i<=8;i++)g.box(i*.215,1.51,-1.92,.086,1.46,.07,WOOD)
    for(const Y of [1.05,1.89])g.box(0,Y,-1.92,3.71,.115,.13,WOOD)
  })
  inscribed(g,10,-6.08,3.88)
  inscribed(g,11,-5.69,-3.81)
}

function arcade(g,x,z,rotation,length){
  g.local(x,z,rotation,()=>{
    g.box(0,.344,0,length,.68,3.44,STONE,PAVE)
    const n=Math.ceil(length/3.25)
    for(const s of [-1,1]){
      for(let i=0;i<=n;i++)pillar(g,length*(i/n-.5),s*1.27,.62,2.93,.107)
      g.box(0,3.27,s*1.27,length,.31,.19,WOOD)
      g.box(0,1.13,s*1.27,length,.11,.29,STONE)
      g.quad([-length/2,3.46,s*1.92],[length/2,3.46,s*1.92],[length/2,4.23,0],[-length/2,4.23,0],GREY,TILE)
      g.box(0,3.34,s*1.91,length,.22,.11,GREY)
    }
    g.box(0,4.23,0,length,.19,.29,GREY)
  })
}

function pool(g){
  guanlan(g)
  // East bank. Laihe is a flat slab bridge in the local gazetteer.
  g.local(11.03,-7.06,-.0139,()=>{
    g.box(0,.59,0,2.86,.36,17.56,STONE,BLOCK)
    g.box(0,.795,0,2.9,.11,17.58,PALE,PAVE)
    for(let i=-2;i<=2;i++)g.box(0,.28,3.55*i,2.53,.54,.52,STONE)
    for(const s of [-1,1])balustrade(g,s*1.28,-8.72,s*1.28,8.72,.85)
    g.stairs(0,8.74,0,2.33,.836,1.58,5)
    g.local(0,0,PI,()=>g.stairs(0,8.74,0,2.33,.836,1.58,5))
  })
  g.local(10.93,1.33,0,()=>{
    for(const s of [-1,1]){
      pillar(g,1.52*s,0,.04,5.04,.191)
      g.corbel(1.52*s,4.88,0,BLUE,JADE,.8)
    }
    lintel(g,0,4.92,4.55,4)
    roof(g,5.25,2.5,5.09,.91,GREY)
    g.plaque(12,.208,4.105,2.38,.7)
  })
  arcade(g,-15.28,.46,PI/2,20.56)
  arcade(g,-7.19,11.43,0,18.14)
  arcade(g,8.69,11.38,0,8.3)
  g.local(1.54,11.25,PI,()=>{
    g.box(0,.425,0,9.72,.85,8.03,STONE,PAVE)
    for(const s of [-1,1]){
      for(let i=-1;i<=1;i++)pillar(g,4.01*s,3.57*i,.78,3.77)
      for(const x of [-1.46,1.46])pillar(g,x,3.55*s,.78,3.77)
      lintel(g,s*3.54,4.61,8.2,3)
    }
    roof(g,10.01,9.36,4.58,2.06,GREY)
    balustrade(g,-4.45,3.83,4.45,3.83,.85)
  })
  // Edge of the north viewing deck and southern walkway.
  for(const [x,z,u,v] of [[-13.28,-10.93,-6.81,-12.47],[4.75,-11.54,9.81,-11.02],[-13.57,5.04,-12.28,9.74],[-12.28,9.74,-3.58,9.74],[6.4,8.83,8.6,8.83],[8.6,8.83,8.6,5.08],[8.6,5.08,10.13,4.18]]){
    line(g,x,z,u,v,w=>g.box(0,.34,0,w+.17,.667,.55,STONE,BLOCK))
    balustrade(g,x,z,u,v,.67)
  }
}

// The fountain is carved from pale granite. Stacked octagonal sections let
// the neck curve in profile without rounding away the crisp cut surfaces.
const SAND=0xbda88b, LIGHT=0xd3c3a6, SHADE=0x91806a
function carved(g,sections,c,segments=8){
  const q=(s,i)=>{
    const [x,y,z,rx,rz]=s
    const a=(i+.5)*2*PI/segments
    return [x+rx*sin(a),y,z+rz*cos(a)]
  }
  for(let i=0;i<segments;i++){
    const first=sections[0],last=sections[sections.length-1]
    g.triangle(q(first,i+1),q(first,i),first.slice(0,3),c)
    for(let j=0;j<sections.length-1;j++){
      const a=sections[j],b=sections[j+1]
      g.quad(q(a,i),q(a,i+1),q(b,i+1),q(b,i),c)
    }
    g.triangle(q(last,i),q(last,i+1),last.slice(0,3),c)
  }
}

function dragon(g){
  g.box(0,.28,-2.78,1.74,.56,1.82,SHADE,BLOCK,1.55,1.68)
  g.box(0,.586,-2.78,1.35,.19,1.49,SAND,0,1.27,1.37)
  const sections=[
    [.65,-2.77,.51,.61],[1.17,-2.51,.421,.51],[1.78,-2.36,.384,.43],
    [2.41,-2.29,.353,.43],[2.89,-2.38,.33,.403],[3.42,-2.56,.331,.42],
    [3.84,-2.75,.349,.49],[4.24,-2.69,.39,.56],[4.65,-2.58,.434,.56],[5.03,-2.48,.56,.57]
  ]
  carved(g,sections.map(([y,z,rx,rz])=>[0,y,z,rx,rz]),SAND)
  // Segmented dark relief running up the breast.
  for(let j=0;j<sections.length-1;j++){
    const [y,z,,r]=sections[j], [Y,Z,,R]=sections[j+1]
    const a=z+r*.927,b=Z+R*.927
    g.quad([-.098,y,a],[.098,y,a],[.098,Y,b],[-.098,Y,b],SHADE)
    for(const side of [-1,1]){
        g.quad([side*.08,y,a+.013],[side*.113,y,a+.013],[side*.113,Y,b+.013],[side*.08,Y,b+.013],LIGHT)
        if(j<5){
          const u=[.286,.24,.214,.207,.137,.007]
          g.quad([0,y,a+.027],[side*u[j],y,a+.013],[side*u[j+1],Y,b+.013],[0,Y,b+.027],0x564a42)
        }
    }
  }
  // Crown and bridge of the nose. The open jaws surround the animated jet.
  carved(g,[[0,4.7,-2.45,.354,.41],[0,5,-2.43,.583,.69],[0,5.49,-2.39,.639,.58],[0,5.78,-2.41,.385,.38]],LIGHT)
  carved(g,[[0,4.831,-1.926,.372,.54],[0,5.035,-1.92,.45,.71],[0,5.363,-1.92,.462,.68],[0,5.59,-2.03,.286,.47]],SAND)
  carved(g,[[0,4.905,-1.49,.452,.35],[0,5.274,-1.435,.53,.345],[0,5.512,-1.48,.45,.286]],LIGHT)
  carved(g,[[0,5.44,-1.83,.27,.28],[0,5.727,-1.93,.338,.31],[0,5.84,-2.01,.23,.193]],SAND)
  carved(g,[[0,4.278,-2.04,.29,.46],[0,4.403,-1.906,.373,.583],[0,4.526,-1.906,.412,.624]],LIGHT)
  g.box(0,4.668,-1.967,.599,.33,.306,0x38322b)
  g.box(0,4.816,-1.793,.648,.08,.74,0x594c43)
  g.box(0,4.539,-1.862,.671,.042,.776,0x695749)
  for(const side of [-1,1]){
    const p=side
    // Facial planes, carved beard, crown-scroll and swept-back horns.
    carved(g,[[.37*p,3.759,-2.924,.058,.08],[.486*p,4.12,-2.737,.149,.264],[.432*p,4.657,-2.557,.264,.382],[.394*p,5.048,-2.458,.248,.448]],SAND)
    carved(g,[[.46*p,4.031,-3.45,.102,.145],[.562*p,4.335,-3.24,.165,.303],[.481*p,5.033,-2.82,.189,.53],[.446*p,5.284,-2.72,.182,.35]],SHADE)
    carved(g,[[.539*p,4.927,-2.815,.1,.19],[.703*p,5.308,-2.919,.158,.232],[.752*p,5.519,-3.056,.063,.186]],LIGHT)
    carved(g,[[.19*p,5.32,-2.59,.165,.224],[.238*p,5.68,-2.764,.136,.198],[.271*p,5.814,-2.856,.157,.212],[.296*p,6.03,-2.951,.128,.171],[.268*p,6.12,-3.003,.091,.119]],SAND)
    g.box(.535*p,5.437,-2.163,.244,.188,.574,LIGHT,0,.232,.374)
    carved(g,[[.479*p,5.071,-2.016,.136,.118],[.49*p,5.251,-2.028,.173,.17],[.476*p,5.352,-2.037,.14,.098]],SHADE)
    g.box(.518*p,5.208,-1.868,.118,.113,.097,0x645647)
    g.box(.548*p,5.206,-1.828,.067,.054,.034,SAND)
    g.local(.588*p,-2.41,p*PI/2,()=>{
      // Layered relief along the cheeks and slant of the brow.
      for(let i=0;i<3;i++){
        const y=4.18+i*.231
        g.quad([-.41,y,.016],[.18,y-.15,.012],[.31,y,.063],[-.38,y+.146,.071],i%2?SAND:LIGHT)
      }
      g.quad([-.59,5.21,.08],[.33,5.4,.128],[.24,5.54,.081],[-.55,5.34,.105],SAND)
      g.box(.026,5.206,.096,.259,.156,.095,SHADE)
      g.box(.026,5.206,.131,.149,.099,.067,LIGHT)
    })
    g.box(.239*p,5.336,-1.121,.116,.071,.045,SHADE)
    g.box(.302*p,4.766,-1.543,.056,.209,.074,PALE,0,.119,.114)
    g.box(.29*p,4.581,-1.827,.073,.124,.083,PALE,0,.045,.043)
    for(let j=0;j<4;j++){
      g.box((.59-.024*j)*p,4.553-j*.118,-2.595-j*.055,.077,.062,.494,LIGHT)
    }
    // Incised curls at the pedestal.
    carved(g,[[.232*p,.679,-3.19,.26,.34],[.29*p,1.019,-3.133,.215,.36],[.359*p,1.37,-3.266,.17,.184],[.42*p,1.55,-3.398,.083,.135]],SAND)
    g.local(.431*p,-3.143,p*PI/2,()=>{
      g.panel(0,1.045,.041,.312,.246,SHADE)
      g.box(0,1.073,.06,.149,.09,.056,LIGHT)
    })
  }
}
function fountain(g){
  const lake=west.wulong.water
  for(let i=-2;i<=2;i++)g.local(i*3.2,-1.4,-i*.102,()=>g.local(0,1.4,0,()=>dragon(g),.81,.87))
  // Irregular stone banks. Individual blocks follow the outer edge of the
  // polygon consumed by the main water shader so there is no second surface.
  let seed=2183
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  lake.forEach(([x,z],i)=>{
    const [a,b]=lake[(i+1)%lake.length]
    line(g,x,z,a,b,w=>{
      const n=Math.ceil(w/.84)
      g.box(0,.156,0,w+.11,.301,.67,0x858172)
      for(let k=0;k<n;k++){
        const X=((k+.5)/n-.5)*w
        const dx=w/n*(.71+.28*rand()),dz=.39+.26*rand(),h=.356+.27*rand()
        const c=[0x9b927d,0xb4a794,0xab9b8b,0xc8bda6][Math.floor(rand()*4)]
        carved(g,[[X,.038,0,dx,dz],[X,.315,0,dx*1.05,dz*1.07],[X-.081,h,.057,dx*.74,dz*.85]],c,6)
      }
    })
  })
  // The 2026 photo shows flagstones at the foreground edge of the basin.
  g.box(0,.065,7.28,18.56,.13,5.18,STONE,PAVE)
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=(8.5+rand()*.91)*side,z=-2.8+i*.88,h=1.21+rand()*.83
      carved(g,[[x,.03,z,.68,.6],[x,.43*h,z,.87,.86],[x,.86*h,z,.67,.71],[x,h,z,.38,.32]],i%2?0x52622b:0x3c5b32)
    }
  }
}
