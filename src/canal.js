// Keep the map coordinates in scene metres (x east, z south). This makes the
// bend in each bank and the oblique bridge centre lines directly checkable.
const {PI,sin,cos,atan,atan2,hypot}=Math
const west=[[-31.32,-3.72],[-31.32,3.68],[-30.25,21.15],[-30.45,32.02],[-31.58,42.9],[-37.67,89.92],[-38.35,108.98],[-35.98,108.98],[-35.45,122.55]]
const east=[[-26.65,.57],[-25.08,22.9],[-26.3,49.05],[-29.72,68.97],[-31.58,108.98],[-33.78,108.98],[-33.25,122.68]]
export const canal={
  qushui:{
    label:'曲水亭街',x:-32,z:66,angle:0,height:19.96,
    regions:[[-13,-65,17,-15],[-19,-16,16,47],[11,-105,27,-75]],
    remove:[558250869,1140719129],
    description:'曲水亭河小兴隆街桥一带。河岸与两座桥按开放地图定位，白墙灰裙、青石路、临水树池与远处的后宰门教堂参考历史街景复原。门窗、铺面、树木与高度为估算。',
    build:g=>g.local(32,-66,0,()=>build(g))
  }
}

const chalk=0xf0e9dc, ash=0x635f5c, charcoal=0x34373a, iron=0x343739
const oak=0x523729, brass=0xc2914e, brick=0xb37960, glass=0x3e5355
const floor=1.16, signs=[-1,1]
const cliff=[0xb6aa96,0xb2a38f,0xc1b49e,0x9f9788,0xae9b86,0xc8baa4]
const paving=[0xa9a69f,0xb3afa5,0xb1a99b,0xaaa8a4,0x9f9a94,0xb4b2aa]
export function bank(s,z){
  const line=s<0?west:east
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],[c,d]=line[i]
    if(d>=z&&b!==d)return a+(c-a)*(z-b)/(d-b)
  }
  return line.at(-1)[0]
}
function build(g){
  let seed=438162
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  const pick=list=>list[Math.floor(random()*list.length)]
  for(const s of signs){
    quay(g,s,pick)
    houses(g,s,pick)
  }
  bridge(g,-35.98,65.83,-26.55,66.84,2.28,5.62)
  bridge(g,-39.33,109.73,-31.52,110.89,2.06,4.54)
  // Circular drain visible above the waterline on the east bank.
  g.local(bank(1,33.1)-.115,33.1,-PI/2-.0466,()=>{
    const p=(i,r)=>[r*sin(i*PI/8),.52+r*cos(i*PI/8),.025]
    for(let j=0;j<16;j++){
      g.triangle(p(j,.178),p(j+1,.178),[0,.52,.025],0x211f1d)
      g.quad(p(j,.178),p(j+1,.178),p(j+1,.247),p(j,.247),0x776d62)
    }
  })
  gardens(g)
  church(g)
}

// Walls are coursed to the curve of the canal. The masonry foot is darker
// than the dry stone above. The ground slopes back to street level at each end.
function quay(g,s,pick){
  const path=s<0?west:east
  const at=(z,r,y)=>[bank(s,z)+s*r,y,z]
  const slope=z=>Math.min(1,(z-.5)/10,(119-z)/7)
  const h=z=>.18+(floor-.18)*slope(z)
  const strip=(a,b,r,t,c,off=0,tex=7)=>{
    g.quad(at(a,r,h(a)+off),at(b,r,h(b)+off),at(b,t,h(b)+off),at(a,t,h(a)+off),
      c,tex,0,0,Math.min(1,(b-a)/7.45),Math.min(1,(t-r)/5.1))
  }
  const edge=s<0?6.8:3.46
  const vertices=[...new Set([1,10.5,108.98,112,118.8,...path.map(p=>p[1]).filter(z=>z>1&&z<118.8)])].sort((a,b)=>a-b)
  for(let k=1;k<vertices.length;k++){
    let lo=vertices[k-1],hi=vertices[k]
    if(lo===108.98)lo+=.001
    const n=Math.ceil((hi-lo)/6.8)
    for(let i=0;i<n;i++){
      const a=lo+(hi-lo)*i/n,b=lo+(hi-lo)*(i+1)/n
      g.quad(at(a,-.04,.01),at(b,-.04,.01),at(b,-.04,h(b)),at(a,-.04,h(a)),0x5a5047)
      g.quad(at(a,edge,.01),at(b,edge,.01),at(b,edge,h(b)),at(a,edge,h(a)),0x81796e,2)
      strip(a,b,-.04,.5,ash)
      strip(a,b,.5,1.38,0xb5b3af)
      if(s<0){
        strip(a,b,1.38,1.56,0x96938b)
        strip(a,b,1.56,5.54,0x989791)
        strip(a,b,5.54,edge,0xb3ad9f)
      }else strip(a,b,1.38,edge,0xbab4a9)
    }
    const rows=[0,.21,.43,.65,.83,1]
    for(let r=0;r<5;r++){
      const count=Math.ceil((hi-lo)/(r===4?1.02:.82))
      const point=(z,v,d)=>at(z,-.04-d,.13+(h(z)-.13)*v)
      const d=[.016,.022,.018,.026,.067][r]
      for(let i=0;i<count+(r%2);i++){
        const a=lo+(hi-lo)*Math.max(0,i-(r%2)*.5)/count,b=lo+(hi-lo)*Math.min(count,i+1-(r%2)*.5)/count
        const u=a+.009,v=b-.009,y=rows[r]+.007,Y=rows[r+1]-.007
        const col=r===0?0x625e4e:r===1?0x948875:r===4?pick(paving):pick(cliff)
        const top=z=>r===4?at(z,-.04-d,h(z)+.016):point(z,Y,d)
        g.quad(point(u,y,d),point(v,y,d),top(v),top(u),col,7,.027,.174,.078,.216)
        if(r===4){
          g.quad(top(u),top(v),at(v,.465,h(v)+.016),at(u,.465,h(u)+.016),col,7,.006,.165,.073,.23)
          g.quad(at(u,.465,h(u)+.016),at(v,.465,h(v)+.016),at(v,.49,h(v)),at(u,.49,h(u)),0x999387)
        }
      }
    }
  }
  // The watercourse steps in at the southern bridge.
  const gap=bank(s,108.981)-bank(s,108.98)
  const x=bank(s,108.98)
  g.box(x+gap*.5,floor/2,110.07,Math.abs(gap)+.16,floor,2.2,0x9b9487,2)
  // Short ramps join the raised banks to the adjoining alleys.
  const z=s===1?66.85:109.62,w=s===1?3.6:2.08,x0=bank(s,z)+s*(edge-.45)
  const slopeZ=s===1?-.048:-.084
  const p=(f,k,y)=>[x0+s*7*f,y,z+w*k/2+slopeZ*7*f]
  g.quad(p(0,-1,floor),p(1,-1,.04),p(1,1,.04),p(0,1,floor),0xb2afa6,7)
  for(const k of signs)g.quad(p(0,k,.01),p(1,k,.01),p(1,k,.04),p(0,k,floor),0x938e80,2)
}

function bridge(g,x,z,X,Z,d,span){
  const len=hypot(X-x,Z-z)
  g.local((X+x)*.5,(Z+z)*.5,-atan2(Z-z,X-x),()=>{
    g.box(0,floor-.124,0,len,.323,d,0x9d968b,7)
    for(const s of signs){
      g.box(0,floor+.054,s*(d/2-.05),span+.42,.19,.21,0xc0b9aa)
      for(const h of [.33,.83])g.box(0,floor+h,s*(d/2-.05),span,.098,.105,0x978e80)
      for(let i=0;i<=4;i++){
        const u=span*(.25*i-.5)
        g.box(u,floor+.515,s*(d/2-.05),.17,1.03,.17,0xbdb7aa)
        g.box(u,floor+1.055,s*(d/2-.05),.23,.12,.23,0xaaa192,0,.135,.135)
        if(i<4)g.box(u+span/8,floor+.556,s*(d/2-.05),.075,.45,.083,0x827865)
      }
      g.box(s*(span/2-.18),.52,0,.38,1.04,d+.1,0x716756,2)
    }
  })
}

// +Z faces the water in the local frame of each frontage.
const eastHomes=[
    [8,14.1,3.14,'shop'],[14.1,21.2,3.33,'home'],[21.2,27.3,3.18,'home'],
    [27.3,34.1,3.05,'green'],[34.1,40.5,3.25,'home'],[40.5,45.7,3.51,'gate'],
    [45.7,50.4,2.92,'green'],[50.4,55.7,3.14,'home'],[55.7,64.67,3.19,'green'],
    [69.35,75.7,3.38,'shop'],[75.7,84,3.12,'green'],[84,89,3.76,'gate'],
    [89,95.4,3.17,'shop'],[95.4,101,3.46,'home'],[101,107.6,3.06,'green']]
const westShops=[
    [8,13,3.51,'home'],[13,21.1,3.5,'shop'],[21.1,29,3.2,'shop'],
    [29,34.4,3.73,'gate'],[34.4,42.2,3.12,'shop'],[42.2,48.4,3.55,'home'],
    [48.4,57.2,3.24,'shop'],[57.2,64.2,3.39,'shop'],[64.2,71.4,3.26,'green'],
    [71.4,77.1,3.45,'gate'],[77.1,83.7,3.57,'shop'],[83.7,91,3.2,'shop'],
    [91,99,3.52,'green'],[99,107.3,3.36,'shop']]

// The close-up fronts reuse the same bend, depth, random sequence and windows.
// The north-west entrance of no. 15 is cut through into the actual courtyard.
export function forEachCanalFront(dress){
  for(const s of signs)for(const [a,b,h,style] of s>0?eastHomes:westShops){
    const x1=bank(s,a),x2=bank(s,b)
    const x=(x1+x2)/2+s*(s>0?2.91:6.36)
    dress(s,a,h,style,x,(a+b)/2,-s*PI/2+atan((x2-x1)/(b-a)),hypot(x2-x1,b-a))
  }
}
export function customShop(s,a){
  return s<0?[13,21.1,34.4,42.2,48.4,57.2,77.1,83.7,99].includes(a):[69.35,75.7,89].includes(a)
}
function houses(g,s,pick){
  for(const [a,b,height,style] of s>0?eastHomes:westShops){
    const x1=bank(s,a),x2=bank(s,b),m=(x2-x1)/(b-a)
    const width=hypot(x2-x1,b-a),depth=pick([4.81,5.46,5.16])
    const x=(x1+x2)/2+s*(s>0?2.91:6.36),z=(a+b)/2
    const tone=pick([0xf2eadd,0xded8c9,0xf0eadc,0xf6f0e4,0xe9dfce])
    const eave=floor+height,skirt=pick([.81,.95,1.03]),shop=style==='shop'
    if(customShop(s,a)){
      // Preserve the deterministic sequence used by the other houses.
      pick([0])
      continue
    }
    g.local(x,z,-s*PI/2+atan(m),()=>{
      g.box(0,eave/2,-depth/2-.01,width+.06,eave,depth,style==='gate'?0x96999b:tone,style==='gate'?2:0)
      g.box(0,(floor+skirt)/2,-depth/2,width+.065,floor+skirt,depth+.044,shop?0x77716a:0x777777,2)
      g.box(0,floor+.07,.009,width+.05,.14,.14,0x635f5b)
      g.box(0,eave-.14,.08,width,.18,.23,style==='gate'?ash:0xc2b7a5)
      const tile=pick([0x756c66,0x827672,0x6a6769,0x635e60,0x8d6860])
      const peak=eave+depth*.277
      g.local(0,-depth/2,0,()=>{
        const d=depth/2+.52,q=width/2+.14
        for(const k of signs){
          g.triangle([k*width/2,eave,-d+.5],[k*width/2,eave,d-.5],[k*width/2,peak,0],0xb4afa4)
          for(let i=0;i<3;i++){
            const point=(x,j)=>[x,eave+(peak-eave)*(.58*j/3+.42*(j/3)**2),k*d*(1-j/3)]
            g.quad(point(-q,i),point(q,i),point(q,i+1),point(-q,i+1),tile,1,0,i/3,1,(i+1)/3)
          }
          g.box(0,eave-.036,k*(d-.245),2*q,.105,.49,0x493e37)
          g.panel(0,eave-.048,k*(d+.006),2*q,.138,0xaca298,5)
        }
        g.box(0,peak+.046,0,width+.44,.195,.26,0x4b4440,0,width+.6,.165)
      })
      if(shop){
        const bays=Math.max(2,Math.round(width/2.46))
        g.box(0,floor+.12,.23,width-.1,.24,.52,0xb3a999,7)
        g.box(0,eave-.5,.09,width-.08,.64,.24,oak)
        for(let i=0;i<bays;i++)g.panel(width*((i+.5)/bays-.5),floor+(height-.58)/2,.061,width/bays-.12,height-1.0,0xffffff,i===0?3:6)
        for(let i=0;i<=bays;i++)g.pillar(width*(i/bays-.5),.38,floor+.18,height-.22,.1,0x7c3b24)
        for(const k of signs)lantern(g,k*(width/2-.5),eave-.75,.58)
        g.box(0,eave-.7,.224,width-.25,.043,.035,brass,13)
      }else{
        const gate=style==='gate',green=style==='green'
        const doorX=gate?0:(green?-1:1)*(width/2-1.02)
        const w=gate?1.79:1.12,y=floor+(gate?.33:.19)
        g.box(doorX,y+1.06,.052,w+.24,2.26,.14,gate?0x48372b:0x655143)
        g.panel(doorX,y+1.05,.132,w,2.09,0xffffff,3)
        g.box(doorX,floor+.085,.224,w+.39,.17,.53,0x91897e)
        if(gate){
          g.box(0,floor+.238,.205,w+.25,.155,.37,0xb0a89f)
          g.box(0,y+2.24,.21,w+.99,.18,.59,0x62554b)
          g.quad([-1.57,y+2.32,.74],[1.57,y+2.32,.74],[1.57,y+2.7,-.01],[-1.57,y+2.7,-.01],0x746e68,1,0,0,.62,.42)
          for(const k of signs)g.box(k*1.06,y+1.09,.156,.15,2.24,.16,oak)
        }else{
          const n=width>6?2:1
          const left=green?-width/2+2.07:-width/2+.15
          const w=(width-2.22)/n
          for(let i=0;i<n;i++){
            const x=left+w*(i+.5)
            const r=Math.min(w-.35,1.93),t=green?0x405348:0x674339
            g.box(x,floor+1.56,.043,r+.185,1.43,.114,t)
            g.panel(x,floor+1.55,.103,r,1.25,green?0x6b8181:glass,13)
            for(let j=-1;j<=1;j++)g.box(x+r*j/4,floor+1.56,.122,.049,1.34,.041,t)
            for(const h of [1.46,1.86])g.box(x,floor+h,.122,r,.043,.041,t)
            g.box(x,floor+.865,.109,r+.27,.093,.21,0xa69f92)
            if(green){
              const a=x-r/2-.19,b=x+r/2+.19
              g.quad([a,floor+2.31,.55],[b,floor+2.31,.55],[b,floor+2.52,0],[a,floor+2.52,0],0x657b7c)
              g.box(x,floor+2.268,.535,b-a,.083,.035,0x39484c)
            }
          }
        }
      }
      if(s>0&&[27.3,45.7,75.7,95.4].includes(a)){
        const u=width/2-1.25
        g.box(u,floor+.376,.49,1.61,.069,.36,0x966545)
        for(const k of signs){
          g.box(u+.68*k,floor+.18,.49,.085,.36,.31,oak)
          g.box(u+.68*k,floor+.56,.355,.075,.64,.064,oak)
        }
        for(const h of [.64,.8])g.box(u,floor+h,.34,1.59,.088,.065,0x866044)
      }
      // Rainwater downpipe beside the party wall, with a projecting shoe.
      g.pillar(width/2-.11,.1,floor+.07,height-.1,.043,0x827a71,.043,6)
    })
  }
}
function lantern(g,x,y,z){
  g.pillar(x,z,y+.16,.57,.012,iron)
  g.pillar(x,z,y-.18,.18,.135,0xbf391d,.223,9,14)
  g.pillar(x,z,y,.18,.223,0xe4532a,.135,9,14)
  for(const k of signs)g.pillar(x,z,y+k*.18-.032,.064,.137,brass)
  g.pillar(x,z,y-.39,.21,.029,0xb33919,.018,5)
}

function treeLine(side){
  const trees=side===1?[14,21.5,30,37,43.8,48.8,53.7,70.1,78.4,90,101]:[11.9,19.9,25.4,32.1,39,45.2,51.7,57.3,61.8,75,85,95.7,102.4]
  return trees.map(z=>[bank(side,z)+side*(side>0?1.88:.95),z,.81+.09*cos(z),floor+(side>0?.24:0)])
}
// Further along the same watercourse, willows shade the east and north quays.
export const canalWillows=[
  [10.27,-115.6,.93],[10.48,-107.6,1.02],[10.89,-97,.97],
  [11.03,-86.9,.87],[11.32,-74.47,1.03],[11.41,-67.42,.91],
  [-40,-144.8,1.27],[-35,-144.56,.97],[-28.25,-144.63,1.18],
  [-19.29,-144.7,1.26],[-9.51,-144.48,1.2],[2.67,-144.4,1.1],
  ...signs.flatMap(treeLine)
]
function gardens(g){
  for(const side of signs){
    for(const [x,z] of treeLine(side)){
      const dy=side===1?.244:.025
      g.box(x,floor+dy/2,z,.99,dy,1.29,0x654939)
      for(const k of signs){
        if(side===1){
          g.box(x+k*.533,floor+.15,z,.142,.3,1.41,brick)
          const a=x+k*.61
          g.quad([a,floor,z-.71],[a,floor,z+.71],[a,floor+.3,z+.71],[a,floor+.3,z-.71],brick,2,0,0,.42,.112)
          g.box(x,floor+.15,z+k*.656,1.066,.3,.135,brick)
          const b=z+k*.73
          g.quad([x-.547,floor,b],[x+.547,floor,b],[x+.547,floor+.3,b],[x-.547,floor+.3,b],brick,2,0,0,.33,.112)
        }else{
          for(let j=0;j<6;j++)g.quad([x-.41,floor+.031,z+k*(.36+j*.053)],[x+.41,floor+.031,z+k*(.36+j*.053)],[x+.41,floor+.031,z+k*(.38+j*.053)],[x-.41,floor+.031,z+k*(.38+j*.053)],iron)
          g.box(x+k*.455,floor+.022,z,.117,.048,1.34,0x807e72)
        }
      }
    }
    if(side<0)for(const z of [18,41.1,58.5,82.2,98.4]){
      const x=bank(side,z)-1.24
      g.pillar(x,z,floor,.78,.13,iron,.089)
      g.pillar(x,z,floor+.78,3.16,.071,iron,.056)
      g.box(x,floor+3.95,z,.34,.08,.34,iron)
      g.box(x,floor+4.18,z,.25,.39,.25,0xf0dfb3,13,.34,.34)
      g.box(x,floor+4.44,z,.53,.15,.53,iron,0,.09,.09)
    }
  }
}

function church(g){
  const white=0xf3eee3,wall=0xb9b6b4,red=0x9e4136
  // OSM 615801814, south portal and tower shown in the 2011 and 2015 photos.
  g.local(-12.94,-24.04,.178,()=>{
    g.box(0,4.31,0,10.5,8.62,26.87,wall)
    for(const k of signs){
      const x=5.48*k
      g.quad([x,8.6,-13.58],[x,8.6,13.58],[0,11.82,13.58],[0,11.82,-13.58],0x896760,1)
      const z=13.51*k
      g.triangle([-5.3,8.56,z],[5.3,8.56,z],[0,11.82,z],wall)
      g.quad([0,11.7,z],[5.43,8.46,z],[5.43,8.79,z],[0,12.05,z],white)
      g.quad([0,11.7,z],[-5.43,8.46,z],[-5.43,8.79,z],[0,12.05,z],white)
      g.box(0,8.58,z,10.86,.25,.26,white)
      g.local(x*.956,0,k*PI/2,()=>{
        for(let i=-3;i<=3;i++)arch(g,i*3.24,3,.041,1.43,3.72)
      })
      g.box(k*5,8.89,13.29,.54,1.65,.68,white)
      g.box(k*5,10.12,13.29,.71,.88,.74,red,0,.035,.035)
    }
    g.box(0,10.2,10.85,4.14,8.23,4.21,0xe2dcd4)
    g.local(0,10.85,0,()=>g.around(4,()=>{
      for(let i=0;i<16;i++){
        const p=(j,r)=>[sin(j*PI/8)*r,13.02+cos(j*PI/8)*r,2.12]
        g.quad(p(i,.52),p(i+1,.52),p(i+1,.64),p(i,.64),white)
        g.triangle(p(i,.52),p(i+1,.52),[0,13.02,2.12],glass)
      }
    }))
    g.box(0,14.39,10.85,4.64,.36,4.65,0x774236)
    g.box(0,16.47,10.85,4.67,3.85,4.69,red,0,.51,.5)
    g.box(0,19,10.85,.19,1.92,.2,red,14)
    g.box(0,19.32,10.85,1.25,.18,.19,red,14)
    for(const x of [-3.36,0,3.36]){
      arch(g,x,.36,13.46,1.45,2.94)
      arch(g,x,4.57,13.46,1.48,2.17)
    }
    for(const x of [-5,-1.68,1.68,5])g.pillar(x,13.49,0,7.66,.185,0x71554b)
    g.box(0,7.44,13.55,10.67,.25,.34,white)
    arch(g,0,9.26,13.55,1.04,1.41)
    g.box(0,5.09,13.81,.16,2.76,.15,red,14)
    g.box(0,5.63,13.81,1.46,.15,.16,red,14)
  })
}
function arch(g,x,y,z,w,h){
  for(const i of [0,1]){
    const r=w/2-.095*i,t=y+h-.078*i,d=z+.015*i,c=i?glass:chalk
    g.panel(x,(y+t)/2,d,r*2,t-y,c)
    g.triangle([x-r,t,d],[x+r,t,d],[x,t+r*.9,d],c)
  }
  g.panel(x,y+h*.51,z+.025,.064,h,oak)
}
