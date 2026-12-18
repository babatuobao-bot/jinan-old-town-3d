// Quancheng Square. The steel curves, fountain and east colonnade are separate
// selectable objects. Dimensions, map features and reference photos in audit/plaza.md.
import {CatmullRomCurve3,Vector3} from 'three'
const {sin,cos,PI,abs}=Math
const STONE=0xd7c5b0,BRONZE=0x867366,DARK=0x494843,WHITE=0xf3f1e4
const PAVING=7,LIGHT=13,COOL=14
const tau=2*PI
const point=(a,r,y)=>[r*sin(a),y,r*cos(a)]

// Quad strips around a horizontal arc. Wedge-shaped sections preserve the
// continuity of the gallery's parapets over its full span.
function arc(g,r1,r2,y,h,c,n=96,a=0,b=tau,t=0,top=c){
  for(let i=0;i<n;i++){
    const l=a+(b-a)*i/n,r=a+(b-a)*(i+1)/n
    const u=point(l,r2,y),v=point(r,r2,y),w=point(r,r1,y),q=point(l,r1,y)
    const U=point(l,r2,y+h),V=point(r,r2,y+h),W=point(r,r1,y+h),Q=point(l,r1,y+h)
    g.quad(u,v,V,U,c,t)
    if(r1>0){
      g.quad(w,q,Q,W,c,t)
      g.quad(U,V,W,Q,top,t)
      g.quad(q,w,v,u,c)
    }else g.triangle(U,V,W,top,t)
    if(i===0&&b-a<tau)g.quad(q,u,U,Q,c,t)
    if(i===n-1&&b-a<tau)g.quad(v,w,W,V,c,t)
  }
}
function pearl(g,x,y,z,r,n=36,half=false){
  const rows=half?9:18
  const v=(i,j)=>{
    const a=i*tau/n,e=PI/2-j*PI/18
    return [x+r*cos(e)*sin(a),y+r*sin(e),z+r*cos(e)*cos(a)]
  }
  const sky=[0xabcbde,0xcde3ed,0xe2ecf3,0xf7faff,0xdfeefa,0xbdd6e7,0x7090ac,
    0x63829b,0x435461,0x303840,0x59564e,0x7c7970,0xc2bda9,0xf4ecdd,0xabb0ab,
    0x727676,0x565c5b,0x4f4e4c]
  for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    const a=i*tau/n
    let c=sky[j]
    if(j===8&&cos(a*12)+sin(a*7)<-.5)c=0x333f46
    if(j>5&&j<12&&sin(a*13)>0)c=sky[j-1]
    if(j<7&&abs(a-.51)<.14)c=0xebffff
    if(j>5&&j<11&&abs(a-.51)<.14)c=0x7ebed1
    if(j>6&&j<9&&cos(a*13)<-.8)c=0xd7dcd8
    if(j<=7&&abs(a-2.62)<.15)c=0xffffff
    if(j===0)g.triangle(v(i,j+1),v(i+1,j+1),v(i,j),c)
    else if(j===17)g.triangle(v(i,j+1),v(i+1,j),v(i,j),c)
    else g.quad(v(i,j+1),v(i+1,j+1),v(i+1,j),v(i,j),c)
  }
}

// Each blue steel member has a bevelled rectangular section. Its width,
// depth and end mitre vary independently along a continuous three-axis curve.
function steel(g,nodes,mitre,blue){
  const curve=new CatmullRomCurve3(nodes.map(p=>new Vector3(...p)),false,'centripetal')
  const end=(nodes.length-1)*7
  const corners=[[-1,-.75],[-.78,-1],[.78,-1],[1,-.75],[1,.75],[.78,1],[-.78,1],[-1,.75]]
  const path=i=>{
    const t=i/end,p=curve.getPoint(t),tangent=curve.getTangent(t)
    const width=new Vector3(tangent.y,-tangent.x,0).normalize()
    const depth=new Vector3().crossVectors(width,tangent).normalize()
    const idx=Math.min(Math.floor(i/7),nodes.length-2),k=i/7-idx
    const radius=j=>nodes[idx][j]*(1-k)+nodes[idx+1][j]*k
    return corners.map(([u,v])=>{
      const xyz=p.clone().addScaledVector(width,u*radius(3)).addScaledVector(depth,v*radius(4))
      if(i===end)xyz.y=p.y-abs(mitre)*(1-Math.sign(mitre)*u)*.5
      return xyz.toArray()
    })
  }
  let P=path(0)
  for(let i=1;i<=end;i++){
    const Q=path(i)
    for(let j=0;j<8;j++){
      const k=(j+1)%8
      g.quad(P[j],Q[j],Q[k],P[k],j%2===0?0x1495d4:blue,COOL,.38,.38,.62,.62)
    }
    P=Q
  }
  for(let j=1;j<7;j++)g.triangle(P[0],P[j],P[j+1],blue,COOL)
}
function quanbiao(g){
  // View from the west end of the square, looking east towards the colonnade.
  g.local(0,0,-1.448,()=>{
    const paths=[
      // The nearest member turns from its southern foot into the north curl.
      [[2.06,.34,1.65,.86,.72],[2.06,8.2,1.65,.82,.73],[2.02,11.42,1.68,.89,.8],
       [1.67,12.98,1.92,1.01,.86],[.42,14.57,2.15,1.07,1.1],[-2.52,15.99,2.12,1.23,1.12],
       [-4.83,16.84,1.64,1.20,1.13],[-5.85,18.13,.85,1.23,1.12],[-5.88,19.59,.57,1.24,1.13],
       [-4.66,21.05,.61,1.1,1.03],[-1.94,22.58,.81,.85,.93],[-1.34,23.92,.87,.73,.78],
       [-1.27,26.07,.92,.68,.65],[-1.25,35.94,1,.44,.47]],
      // A second curve behind the pearl forms the taller south prong.
      [[-2.52,.34,-.18,.79,.74],[-2.52,8.14,-.18,.78,.7],[-2.53,11.69,-.3,.83,.76],
       [-2.85,13.56,-1.29,.86,.84],[-2.34,14.56,-2.2,.95,.9],[.66,15.57,-2.49,1.03,1.02],
       [3.97,16.07,-1.7,1.14,1.06],[5.75,17.44,-.67,1.25,1.1],[5.94,19.44,-.17,1.12,1.12],
       [4.53,21.28,.32,1.08,1.07],[1.94,22.57,.75,.85,.81],[1.31,24.35,.88,.72,.72],
       [1.26,26.37,.95,.65,.68],[1.25,38.11,.98,.45,.48]],
      // The third member wraps behind the first two. Its edge becomes visible
      // from the north and the south and carries the central sphere.
      [[1.19,.34,-2.0,.81,.74],[1.22,7.03,-2.12,.8,.79],[1.31,10.84,-2.37,.84,.87],
       [1.54,12.79,-3.96,.91,1],[1.29,14.79,-5.55,1,1.05],[-2.68,16.8,-5.31,1.1,.99],
       [-3.96,18.63,-4.43,1.16,1.06],[-3.47,20.56,-3.61,1.08,1.06],
       [-1.49,21.94,-2.27,.82,.88],[-.52,23.77,-1.7,.72,.67],[-.56,26.2,-1.55,.66,.62],
       [-.67,36.81,-1.45,.43,.46]]
    ]
    paths.forEach((path,i)=>steel(g,path,i===1?-.85:.78,[0x047eca,0x0565bb,0x07539d][i]))
    pearl(g,0,19.78,.18,2,52)
    g.pillar(0,.18,21.55,.73,.095,0xa6b1b5,.10,12)
    g.box(0,22.24,.71,1.42,.13,1.13,0x286faa)
    // Raised square fountain plinth, dark metal gratings and two concentric bands.
    g.box(0,.095,0,28,.19,28,0xc9b89f,PAVING)
    g.box(0,.24,0,24.5,.14,24.5,0x706453)
    g.box(0,.325,0,20.8,.09,20.8,0xdaaf7e)
    g.box(0,.38,0,17.9,.06,17.9,0xc7ac82)
    for(let i=0;i<4;i++)g.local(0,0,i*PI/2,()=>{
      g.box(0,.39,11.3,22.75,.17,1.5,0x383734)
      for(let j=-24;j<=24;j++)g.box(.46*j,.483,11.3,.042,.015,1.44,0x9a9081)
      for(let j=-9;j<9;j++){
        const x=(j+.5)*1.23
        g.pillar(x,10.67,.46,.11,.115,0xc1af86,.08)
        g.box(x,.58,10.67,.135,.025,.15,WHITE,LIGHT)
      }
      for(const z of [9.28,9.41,10.26])g.box(0,.382,z,2*z,.041,.057,0x6b553d)
      // Open polished rail along the outside edge.
      for(const h of [.86,1.18])g.box(0,h,12.4,24.85,.066,.066,0xa2a4a3)
      for(let j=-5;j<=5;j++)g.pillar(j*2.46,12.4,.18,1.03,.048,0x90979a,.052,6)
    })
    // Smaller hemispherical steel accent and polished pedestal.
    pearl(g,-5.85,1.12,-6.12,2.25,32,true)
    pearl(g,-5.85,1.07,-6.12,.93,24)
    g.pillar(-5.85,-6.12,1.05,.07,2.24,0x6e818b,2.25,32)
  })
}

// Bronze-toned steel petals. The central cup swells out at its mid-height then
// curls back inwards. The two side edges sit behind the bright metal crest.
function blossom(g,x,z,y,scale,large){
  const steps=large?14:5,sides=large?6:2
  const layers=[
    [0x291d17,0x37271f,0x4f3926,0x73533c,0x987654,0xb28f66],
    [0x362720,0x4a3423,0x5d4936,0x7f5c42,0xb68c60,0xd8b788],
    [0x3a281f,0x453221,0x61432f,0x99744b,0xcfa16c,0xf2d2a4]
  ]
  const petal=(count,reach,lift,width,offset,curl)=>{
    for(let i=0;i<count;i++)g.local(x,z,tau*(i+offset)/count,()=>{
      const point=(k,j)=>{
        const t=k/steps,s=j*2/sides-1,m=sin(t*PI)**.75
        const r=.25+reach*(sin(t*PI/2)-curl*t**4)
        const h=lift*(.15*t+.85*t**1.72)
        const w=width*(.027+.973*m)
        return [s*scale*w,y+scale*(h+.21*s*s*m),scale*(r-.43*s*s*m)]
      }
      for(let k=0;k<steps;k++)for(let j=0;j<sides;j++){
        const a=(k+.5)/steps,v=(j+.5)*2/sides-1
        const shade=Math.min(5,Math.floor(a*a*4.1+Math.max(0,1-abs(v+.37)*1.72)*a*2))
        const color=layers[(i+j)%3][shade]
        g.quad(point(k,j),point(k,j+1),point(k+1,j+1),point(k+1,j),color)
        if(large&&(j===0||j===sides-1)){
          const side=j===0?0:sides
          const inner=([X,Y,Z])=>[X,Y+.036,Z-.04]
          const A=point(k,side),B=point(k+1,side)
          g.quad(A,B,inner(B),inner(A),a>.47?0xc3a079:0x8c6643)
        }
      }
    })
  }
  petal(large?6:8,4.91,2.17,1.27,0,.034)
  petal(large?8:6,3.28,2.62,1.14,0,.31)
  if(large)petal(8,2.27,2.71,.94,.5,.35)
  g.pillar(x,z,y,.93*scale,1.26*scale,0x684321,.73*scale,18)
  g.box(x,y+.97*scale,z,1.04*scale,.1*scale,1.04*scale,0x987b42,LIGHT)
}
// The fountain shows one phase of a performance. Parabolas use equal time
// increments, so the strips become shorter near the apex of the water jet.
function jet(g,x,z,rise,dx,dz,start,width,segments){
  const vector=(j,side)=>{
    const t=j/segments
    const a=(x*9.3+z*1.48),w=(1-.37*t)*width
    return [x+t*dx+side*w*cos(a),start+4*rise*t*(1-t),z+t*dz+side*w*sin(a)]
  }
  for(let i=0;i<segments;i++){
    if(i>segments*.68&&i%4===3)continue
    const c=i/segments<.24?0x67989e:i%3===1?0xa3c2cf:0x90b5bc
    g.quad(vector(i,-1),vector(i,1),vector(i+1,1),vector(i+1,-1),c,i%5===3?COOL:0,.43,.43,.57,.57)
  }
}
function lotus(g){
  // The two basins and the 9 smaller flowers are arranged on the same axis.
  arc(g,0,25,0,.4,0x968271,112,0,tau,0,0x3f777c)
  arc(g,24.2,25,.4,.25,0xc6b5a0,112,0,tau,0,STONE)
  arc(g,0,14.55,.4,.57,0x958676,96,0,tau,0,0x366969)
  arc(g,14.02,14.6,.96,.18,0xe0cbb0)
  arc(g,0,5.57,.96,1.57,0x705741,72,0,tau,0,0x896645)
  arc(g,5.32,5.68,2.49,.12,0xba9567,72)
  for(let j=0;j<72;j++){
    const a=j*tau/72
    g.local(0,0,a,()=>{
      g.pillar(0,5.62,.93,1.16+.16*cos(3*a),.057,0xbe9d76,.057,6)
      g.box(0,.674,24.65,.18,.06,.25,0xd9ded8,j%2===0?COOL:LIGHT)
    })
  }
  blossom(g,0,0,2.54,1,true)
  for(let i=0;i<9;i++){
    const a=i*tau/9
    blossom(g,10.7*sin(a),10.7*cos(a),.97,.213,false)
    g.local(10.7*sin(a),10.7*cos(a),0,()=>{
      arc(g,0,1.08,.965,.078,0x7d735f,16)
    })
  }
  // Floating nozzles and a fan of short cross jets on the outer ring.
  for(let i=0;i<48;i++){
    const a=tau*i/48,x=22.8*sin(a),z=22.8*cos(a)
    g.pillar(x,z,.4,.11,.091,BRONZE,.075,6)
    jet(g,x,z,1.13+.31*cos(a*8),-6.5*sin(a+.14),-6.5*cos(a+.14),.51,.033,10)
  }
  for(let i=0;i<24;i++){
    const a=tau*i/24,x=12.8*sin(a),z=12.8*cos(a)
    g.pillar(x,z,.97,.12,.13,BRONZE,.09,6)
    jet(g,x,z,1.67+.58*cos(9*a),-5.8*sin(a),-5.8*cos(a),1.09,.043,16)
  }
  for(let i=0;i<26;i++){
    const a=tau*i/26,x=6.14*sin(a),z=6.14*cos(a)
    g.pillar(x,z,.97,.13,.12,BRONZE,.09,6)
    jet(g,x,z,(sin(a)<-.12?1.1:7.4)*(.72+.28*cos(a*6)),1.6*sin(a-.37),1.6*cos(a-.37),1.1,.057,22)
  }
  // Shallow connecting pools west of the circular fountain.
  g.local(0,0,-1.448,()=>{
    g.box(0,.17,52.9,9.55,.34,55.8,0x958573)
    g.box(0,.356,52.9,8.62,.055,55.5,0x498087)
    for(let i=0;i<14;i++){
      const z=27+3.98*i
      for(const sign of [-1,1]){
        g.pillar(3.88*sign,z,.38,.12,.091,BRONZE,.068,6)
        jet(g,3.88*sign,z,1.5+.64*sin(i*.85),-3.21*sign,.52,.5,.051,10)
      }
    }
  })
}

function gallery(g){
  // Arc fitted to OSM way 188632942. End portals project past the soffit.
  const north=PI/2+1.15,south=PI/2-1.004
  const n=66
  g.local(-51.1,-1.1,0,()=>{
    const run=(r,R,y,h,c,t=0,top=c)=>arc(g,r,R,y,h,c,n,south,north,t,top)
    const pillar=0xb58d75,cap=0x8b6452
    for(let i=0;i<5;i++)run(55.2+i*.94,69.7,i*.18,.18,0xa99b87,0,0xddd2bd)
    run(59.9,69.9,.90,.24,0x9e8d7d,PAVING)
    run(61.6,69.9,6.67,.44,0xa08e7d,0,STONE)
    run(60.8,69.9,11.31,.66,0x8e7d6b,0,STONE)
    run(60.0,70.0,11.95,2.58,pillar,0,STONE)
    run(59.78,70.25,14.53,.26,cap)
    run(59.69,70.33,14.79,.24,STONE)
    run(60,70,15.03,.59,pillar)
    run(59.58,70.44,15.62,.38,cap)
    // The upper level has a narrow railing with a light handrail.
    for(const r of [61.6,69.7]){
      for(const y of [7.2,8.05,8.21])run(r-.08,r+.08,y,.083,DARK)
      for(let i=0;i<=144;i++){
        const a=north+(south-north)*i/144
        g.pillar(r*sin(a),r*cos(a),7.11,1.13,.044,0x514a43,.044,5)
      }
    }
    const face=(i,fn)=>{
      const a=north+(south-north)*i/13
      g.local(64.9*sin(a),64.9*cos(a),a+PI,fn)
    }
    for(let i=0;i<=13;i++)face(i,()=>{
      const portal=i===0||i===13
      const w=portal?2.14:2.7
      const pier=(x,z)=>{
        g.box(x,6.34,z,w,10.64,1.94,pillar)
        g.box(x,1.59,z,w+.24,1.05,2.14,0x9e9381)
        g.box(x,11.3,z,w+.55,.39,2.43,STONE)
        for(const h of [3.5,5.36,7.24,9.13,10.98])g.box(x,h,z,w+.02,.071,1.97,cap)
      }
      if(portal){
        // Through-portal framed by two rows of masonry and an end medallion.
        for(const side of [-1,1])for(const z of [-3.94,3.94])pier(side*3.29,z)
        g.box(0,.551,0,8.79,1.102,9.74,pillar)
        g.box(0,12.46,0,8.79,6.61,9.74,pillar)
        const sign=i===0?-1:1
        g.local(sign*4.42,0,sign*PI/2,()=>{
          g.panel(0,12.27,.07,7.8,6.17,STONE,PAVING)
          for(let j=0;j<36;j++){
            const a=j*tau/36
            g.box(2.45*sin(a),12.47+2.45*cos(a),.18,.31,.32,.15,0xad9a81)
            g.box(1.59*sin(2*a),12.47+1.82*cos(3*a),.21,.26,.27,.22,0xf1e0c5)
          }
        })
      }else{
        pier(0,4.07);pier(0,-4.07)
        g.box(0,6.11,5.07,1.24,7.76,.14,STONE)
        g.panel(0,6.18,5.15,.93,7.33,0xb9a88f,PAVING)
        // Abstract relief and bronze silhouettes indicate their positions.
        for(let j=0;j<17;j++)g.box(.28*sin(i+j),3.28+.36*j,5.19,.28,.26,.1,0xcfc1aa)
        g.box(-3.7,1.76,.44,2.12,1.27,2.04,0xb7a891)
        g.box(-3.7,2.48,.44,2.22,.22,2.18,0x807260)
        g.box(-3.7,3.42,.44,1.23,1.67,.95,0x4c4539,0,.87,.71)
        g.box(-3.7,4.58,.44,.96,.73,.78,0x625749,0,1.25,.88)
        g.pillar(-3.7,.44,4.95,.51,.26,0x625849,.3,9)
        g.box(-3.7,5.52,.44,.65,.17,.68,0x443e35)
      }
      for(const z of [-4.46,4.46])g.box(0,11.18,z,3.58,.17,1.62,WHITE,LIGHT)
    })
    for(let i=0;i<66;i++){
      const a=north+(south-north)*(i+.5)/66
      g.local(60.27*sin(a),60.27*cos(a),a+PI,()=>{
        g.box(0,14.68,.58,.29,.26,.28,WHITE,LIGHT)
      })
    }
  })
}

export const plaza={
  quanbiao:{
    label:'泉标',x:-306.8,z:983.1,angle:0,height:38.11,
    regions:[[-15.8,-15.8,15.8,15.8]],
    description:'三股蓝色钢柱盘旋向上，中央托起直径约 4 米的钢球。造型取自篆书“泉”字。',
    build:quanbiao
  },
  lotus:{
    label:'荷花音乐喷泉',x:18.9,z:942.9,angle:0,height:8.5,
    regions:[[-25.1,-25.1,25.1,25.1],[-81,-2,-22,15]],
    description:'直径 50 米的喷泉水池内，九朵小荷花环绕中央的不锈钢荷花。水柱展示一种喷放形态。',
    build:lotus
  },
  gallery:{
    label:'文化长廊',x:70,z:944,angle:0,height:16,
    regions:[[-30,-66,-4,-42],[-10,-52,16,-21],[3,-30,23,33],[-6,29,17,46],[-22,41,0,64]],
    remove:[188632942],
    description:'泉城广场东端的三层弧形长廊。十二根方柱与两端门额上的浮雕按位置简化表现。',
    build:gallery
  }
}
