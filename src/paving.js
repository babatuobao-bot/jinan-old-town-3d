// Quancheng Road centreline and the square's principal axis. All coordinates
// use the projected metres of scene.json. See audit/paving.md for sources.
import {ShapeUtils,Vector2} from 'three'
const {cos,sin,PI,hypot,abs}=Math
const TAU=2*PI
const SILVER=0xa2a49f, METAL=0x544e43, WOOD=0x93623b, CREAM=0xe3ddce
const GLOW=13, PAVE=7
const ROAD=[[-726.62,688.79],[-694.7,684.5],[-432.6,649.5],[-337.2,636.76],[-245.1,623.27],
  [114.93,569.28],[307.53,540.09],[493.82,511.83],[639.33,489.63],[714.24,478.4],[806.9,466.28]]
const CROSS=[-700.8,-337.2,114.93,307.53,493.82,714.24,806.9]
const LANES=[-672,-607,-540,-432.6,-232.2,-192.3,-131,-91.5,3.9,24.3]
const STOPS=[[-648,-1],[-614,1],[-252,-1],[-239,1],[190.6,-1],[194,1],[570.4,1],[620.4,-1]]
const axis=Math.atan2(40.2,325.7)
const local=(x,z,a,u,v)=>[x+cos(a)*u+sin(a)*v,z-sin(a)*u+cos(a)*v]
const plaza=(u,v)=>local(-306.8,983.1,axis,u,v)
function noise(i){
  const n=sin(i*13.689+7.3)*7793.624
  return n-Math.floor(n)
}
function road(x){
  let i=1
  while(i<ROAD.length-1&&x>ROAD[i][0])i++
  const [a,b]=ROAD[i-1],[c,d]=ROAD[i]
  return [x,b+(x-a)*(d-b)/(c-a),Math.atan2(b-d,c-a)]
}
const busy=(x,r=0)=>CROSS.some(v=>abs(x-v)<16+r)||LANES.some(v=>abs(x-v)<5.3+r)
const nearStop=(x,s)=>STOPS.some(([a,d])=>d===s&&abs(x-a)<9.5)
function beds(fn){
  for(const sign of [-1,1])for(let i=0;i<156;i++){
    const x=-713+i*9.7
    if(!busy(x,2)&&!nearStop(x,sign))fn(x,sign,i)
  }
}
// Preserve satellite-derived tree estimates where possible. Explicit new rows
// fill the occluded gaps and are filtered against existing stems and facades.
export function streetTrees(city){
  const points=city.trees
  const grow=(x,z,h)=>{
    if(!points.some(([X,Z])=>abs(x-X)<3.7&&abs(z-Z)<3.7))points.push([x,z,h])
  }
  beds((x,s,i)=>{
    const p=local(...road(x),0,8.81*s)
    grow(...p,6.5+noise(i+s)*2.2)
  })
  for(let s of [-1,1]){
    for(let i=0;i<19;i++){
      const x=67+12*i
      if(abs(x-92)<10)continue
      grow(...plaza(x,s*39+noise(i*3)*4),6.8+noise(x)*2.9)
    }
    for(let i=0;i<8;i++)grow(...plaza(-49-i*11.3,s*35+3),6.9+noise(i)*2)
  }
  for(let i=0;i<32;i++){
    const x=-207+9.6*i
    if(abs(x+82)<16||abs(x-42)<9)continue
    grow(x,839.2-.031*x,6.25+noise(i)*2.8)
  }
}
function tile(g,x,z,w,d,c,y=.03,t=0){
  const l=x-w/2,r=x+w/2,b=z+d/2,f=z-d/2
  g.quad([l,y,b],[r,y,b],[r,y,f],[l,y,f],c,t)
}
// Separate stone slabs with recessed joints and broad contrasting inlays.
function paving(g,x,z,w,d,dx,dz,col,y=.03){
  const m=Math.ceil(w/dx),n=Math.ceil(d/dz),a=w/m,b=d/n
  for(let i=0;i<m;i++)for(let j=0;j<n;j++){
    const u=x+(i-(m-1)/2)*a,v=z+(j-(n-1)/2)*b
    const c=col[Math.floor(noise(u*3+v)*col.length)]
    tile(g,u,v,a-.024,b-.024,c,y,PAVE)
  }
}
function bench(g,x,z,a){
  g.local(x,z,a,()=>{
    for(const sign of [-1,1]){
      g.box(sign*.82,.249,0,.19,.46,.51,0x6d6860)
      g.box(sign*.82,.64,-.26,.091,.58,.09,0x55524d)
    }
    for(let j=-2;j<=2;j++)g.box(0,.485,j*.107,2.31,.067,.097,WOOD)
    for(let j=0;j<3;j++)g.box(0,.637+.115*j,-.244,2.32,.1,.071,WOOD)
  })
}
function planter(g,x,z,w,d,seed,flowers=false){
  g.box(x,.21,z,w,.36,d,0x9e9686)
  g.box(x,.425,z,w+.11,.10,d+.11,0xd7ccb8)
  g.box(x,.54,z,w-.17,.14,d-.21,0x3c5030)
  const n=Math.max(1,Math.floor(w/1.6))
  for(let i=0;i<n;i++){
    const X=x+w*((i+.5)/n-.5),h=.33+noise(seed+i)*.22
    const c=[0x4f7236,0x577535,0x687f40,0x657e3d][Math.floor(noise(seed-i)*4)]
    g.box(X,.59+h*.5,z,w/n-.02,h,d-.22,c,0,w/n-.18,d-.49)
    if(flowers)for(let j=0;j<4;j++){
      const u=X+(noise(i*15+j)-.5)*w/n,v=z+(noise(j+i)-.5)*(d-.25)
      g.box(u,.57+h,v,.28,.18,.29,[0xfeaa3c,0xdf6c50,0xd54b59,0xf2e284][j],0,.18,.17)
    }
  }
}
function streetLamp(g,x,z,a){
  g.local(x,z,a,()=>{
    g.pillar(0,0,.03,.78,.205,METAL,.169)
    g.pillar(0,0,.75,8.36,.105,0x656863,.068,7)
    // Slender steel bow and a lamp projecting over the carriageway.
    const pts=[[0,7.02],[-.45,7.66],[-1.22,8.18],[-2.1,8.46],[-3.1,8.57]]
    for(let i=1;i<pts.length;i++){
      const [v,y]=pts[i-1],[V,Y]=pts[i]
      g.quad([-.045,y,v],[.045,y,v],[.045,Y,V],[-.045,Y,V],METAL)
      g.quad([.045,y+.05,v],[.045,Y+.05,V],[.045,Y-.042,V],[.045,y-.042,v],METAL)
    }
    g.box(0,8.57,-1.57,.086,.082,3.22,METAL)
    g.box(0,8.61,-3.31,.49,.21,1.024,METAL,0,.29,.78)
    g.box(0,8.47,-3.31,.42,.13,.86,CREAM,GLOW)
    g.box(0,3.42,.23,.16,1.85,1.35,0xddd2bb)
    for(const s of [-1,1])g.local(0,.23,s*PI/2,()=>{
      g.panel(0,3.42,.1,1.21,1.72,0x33526a)
      g.panel(0,3.82,.112,1.15,.45,0x978161,4)
      for(let j=0;j<4;j++)g.panel(-.12,3.25-j*.108,.114,.62+j*.07,.034,0xefd796)
    })
  })
}
function plazaLamp(g,x,z,a){
  g.local(x,z,a,()=>{
    g.box(0,.32,0,.68,.57,.62,0x8d8574)
    for(const s of [-1,1]){
      g.pillar(s*.19,0,.51,4.41,.076,0x88817b,.054,6)
      g.box(s*.19,5.67,0,.15,2.37,.2,0xd6d4cf,GLOW)
      g.box(s*.19,6.89,0,.2,.11,.24,0x777675)
    }
    g.box(0,4.41,0,.75,.13,.35,0x67625b)
  })
}
function busStop(g,x,s){
  const p=road(x)
  g.local(...local(...p,0,s*9.55),p[2]+(s===1?0:PI),()=>{
    g.box(0,.11,0,13.5,.19,2.95,0xd2c8b9,PAVE)
    g.box(0,3.47,0,12.46,.23,2.72,0x5e625e)
    g.box(0,3.27,-1.17,11.9,.12,.29,CREAM,GLOW)
    for(let j=-2;j<=2;j++)g.box(2.86*j,1.79,.81,.15,3.31,.16,0x575753)
    for(let j=0;j<4;j++){
      const u=(j-1.5)*2.86
      g.box(u,1.92,.8,2.6,1.98,.13,0x3f4d4f)
      g.box(u,1.92,.796,2.44,1.82,.19,[0x677e88,0xd4d6cb,0xbd8057,0x606b65][j])
    }
    g.box(0,.54,.17,8,.12,.54,0x6b665e)
    for(const v of [-3.44,0,3.44])g.box(v,.34,.15,.12,.38,.34,0x535756)
    g.box(5.14,2,-.82,.12,3.52,.11,METAL)
    g.box(5.14,3.01,-.82,.86,1.19,.12,0x265263)
  })
}
function pavement(g,city){
  const granite=[0xbdc1bf,0xb2b4b2,0xb4bab9,0xb6babb,0xbac1bf,0xb5b7b6]
  const rose=[0xbda79e,0xbca8a3,0xc4b0a6,0xb29d99,0xc1aca7,0xb9a49e]
  const stone=[0xded8ce,0xd2cfc7,0xd4d0c9]
  // Sidewalk and cycle lane offsets follow ways 546352411, 549696400,
  // 546352726 and 549743024. Leave the mouths of the side streets open.
  for(let i=1;i<ROAD.length;i++){
    const [x,z]=ROAD[i-1],[X,Z]=ROAD[i],len=hypot(X-x,Z-z)
    const a=Math.atan2(z-Z,X-x)
    g.local((x+X)/2,(z+Z)/2,a,()=>{
      const n=Math.ceil(len/8)
      for(let j=0;j<n;j++){
        const w=len/n,u=(j+.5)*w-len/2,xx=(x+X)/2+u*cos(a)
        // The renewed eastern section uses a warmer granite palette.
        const color=(xx>=307.53?rose:granite)[(j*13+3)%6]
        g.surface('granite',()=>tile(g,u,0,w,13.46,color,.03,PAVE))
        if(busy(xx))continue
        for(const sign of [-1,1]){
          tile(g,u,sign*8.9,w,4.34,stone[1],.031,PAVE)
          tile(g,u,sign*12.6,w,3.14,0x9e9e98,.031,PAVE)
          tile(g,u,sign*16.43,w,4.52,stone[j%3],.031,PAVE)
          g.box(u,.109,sign*6.85,w,.17,.26,0xc8c1b5)
          g.box(u,.091,sign*10.94,w,.14,.18,0xc3bfb4)
          g.surface('stone',()=>{
            tile(g,u,sign*15.2,w,.34,0xb99562,.056)
            for(let k=-1;k<=1;k++)g.box(u,.062,sign*15.2+k*.087,w-.01,.015,.046,0xd7b16f,0,w-.013,.037)
            for(let k=1;k<8;k++)tile(g,u+w*(k/8-.5),sign*6.85,.016,.259,0x817b71,.196)
          })
          if(j%3===1)g.surface('metal',()=>{
            const v=sign*6.552
            tile(g,u,v,.669,.293,0x403b36,.042)
            for(const s of [-1,1])g.box(u,.051,v+s*.137,.669,.019,.026,0x78736a)
            for(let k=-6;k<=6;k++)g.box(u+k*.053,.052,v,.024,.02,.261,0x6e6861)
          })
          tile(g,u,sign*3.37,3.15,.126,0xe5e3cf,.056)
        }
        tile(g,u,0,w,.14,0xe3cb67,.061)
      }
    })
  }
  for(const x of CROSS){
    const single=x<-685||x>698
    for(const offset of single?[x>800?-14:0]:[-11.3,11.3]){
      g.local(...road(x+offset),()=>{
        for(let j=-9;j<=9;j++)tile(g,0,.69*j,4.23,.352,0xe7e4d5,.061)
        tile(g,Math.sign(offset||1)*3.2,0,.37,13,0xe2dccb,.061)
      })
    }
    for(const sign of [-1,1]){
      const p=road(x+sign*15.5)
      g.local(...local(...p,0,sign*7.82),p[2]+sign*PI/2,()=>{
        g.pillar(0,0,.03,6.23,.125,METAL,.078)
        g.box(2.68,5.92,0,5.59,.13,.12,METAL)
        g.box(5.2,5.86,0,1.7,.6,.3,0x252d31)
        for(let i=0;i<3;i++)g.panel(4.66+.54*i,5.86,.16,.28,.28,[0xea3423,0x4b412f,0x2e4937][i],i===0?14:0)
      })
    }
  }
  for(const [x,s] of STOPS)busStop(g,x,s)
  beds((x,s,i)=>{
    const p=road(x)
    g.local(...local(...p,0,s*8.81),p[2]+(s>0?0:PI),()=>{
      g.box(0,.21,0,8.67,.37,2.42,0x918f86)
      g.box(0,.42,0,8.74,.13,2.47,0xccc8b9)
      g.box(0,.49,0,8.24,.1,1.98,0x544e3d)
      for(const v of [-1,1]){
        const c=[0x47622f,0x526d33,0x748335][(i+(v+1))%3]
        g.box(v*2.36,.8,0,3.45,.63,1.84,c,0,3.12,1.61)
      }
      if(i%3===0)streetLamp(g,3.57,0,0)
      if(i%5===1)bench(g,1.36,6.52,0)
    })
  })
  // Broad forecourts at the two major shopping entrances.
  for(const [x,z,w,d] of [[-100,629.8,220,20],[64,596,48,10],[534,535.4,245,7]]){
    g.local(x,z,.148,()=>paving(g,0,0,w,d,6.4,6.4,stone,.039))
  }
  for(const [x,z] of [[-173,652],[-103,640],[-45,629],[6,618],[55,596],[78,593]]){
    g.local(x,z,.164,()=>{
      planter(g,0,0,12.4,2.94,x,true)
      bench(g,-3,2.3,0)
      bench(g,3,2.3,0)
    })
  }
}

// The greens around the square are mapped inside a single OSM pedestrian
// polygon. Re-instate those lawn polygons over the broad paved base.
function lawns(g,city){
  for(const loops of city.parks){
    const [r,...holes]=loops
    const a=[],b=[]
    for(let i=0;i<r.length;i+=2){a.push(r[i]);b.push(r[i+1])}
    if(Math.min(...a)<-565||Math.max(...a)>110||Math.min(...b)<882||Math.max(...b)>1135)continue
    const points=r=>{
      const p=[]
      for(let i=0;i<r.length;i+=2)p.push(new Vector2(r[i],r[i+1]))
      return p
    }
    const border=points(r),cutouts=holes.map(points)
    const faces=ShapeUtils.triangulateShape(border,cutouts)
    const vertices=[border,...cutouts].flat().map(p=>[p.x,.051,p.y])
    for(const [i,j,k] of faces)g.triangle(vertices[i],vertices[k],vertices[j],0x7a904c)
    // Kerbstone edges and clipped hedges around the sculpture.
    const bed=Math.min(...a)>-355&&Math.max(...a)<-268&&Math.min(...b)>935&&Math.max(...b)<1022
    for(let j=0;j<border.length;j++){
      const p=border[j],q=border[(j+1)%border.length]
      const w=p.distanceTo(q)
      if(w<.2)continue
      g.local((p.x+q.x)/2,(p.y+q.y)/2,Math.atan2(p.y-q.y,q.x-p.x),()=>{
        g.box(0,.131,0,w,.23,.26,0xbdb8af)
        if(!bed)return
        const col=[0x536829,0x556b34,0x5a742f][j%3]
        g.box(0,.51,0,w+.086,.56,.78,col,0,w,.61)
      })
    }
  }
}
function around(g,r,y,a,b,n,w,c,tex=0){
  const p=(i,R)=>[sin(a+i*(b-a)/n)*R,y,cos(a+i*(b-a)/n)*R]
  for(let i=0;i<n;i++)g.quad(p(i,r+w),p(i+1,r+w),p(i+1,r),p(i,r),c,tex)
}
function roundel(g,R,start,end,n,rings){
  // Contrasting spokes and concentric stone inlays; no decals on water.
  for(let i=0;i<n;i++){
    const a=i*TAU/n,b=(i+1)*TAU/n
    for(let j=0;j<rings;j++){
      const v=(R-start)/rings
      const c=[0xe9dec9,0xe1d6bd,0xd8d1bd,0xe2d7c3][Math.floor(noise(n*i+j)*4)]
      around(g,start+j*v,.03,a,b,1,v,c,PAVE)
    }
    if(i%4===0)around(g,start,.046,a-.003,a+.003,1,end-start,0x8b8172)
  }
  for(const r of [start+.3,start+1.25,(start+end)*.5,end-1.62,end-1])
    around(g,r,.045,0,TAU,n,.46,0x98806a)
}
function flowerWall(g,r,a,delta,n){
  for(let i=0;i<n;i++){
    const u=a+delta*(i+.5)/n
    const w=r*delta/n
    g.local(sin(u)*r,cos(u)*r,u,()=>{
      g.box(0,.37,0,w+.062,.68,1.6,0xaf9b83)
      g.box(0,.74,0,w+.062,.1,1.8,CREAM)
      g.box(0,1.05,0,w+.069,.54,1.52,0x637938,0,w-.08,1.28)
      g.panel(0,.57,-.819,w-.08,.11,CREAM,GLOW)
      for(let j=0;j<6;j++){
        const X=w*(noise(i*45+j)-.5)
        g.box(X,1.34,.83*(noise(j*7+i)-.5),.29,.24,.29,[0xf19934,0xb63a2e,0xf4d576][j%3],0,.16,.19)
      }
    })
  }
}
function hardscape(g,city){
  const neutral=[0xd5d1c6,0xded7c9,0xdad7ce,0xe4e1d6]
  const pale=[0xc9c4b8,0xd3c4b4,0xb6b7b6,0xd7cab9]
  lawns(g,city)
  g.local(-306.8,983.1,axis,()=>{
    // Rectangular bands connecting the four quarters around the spring mark.
    paving(g,0,0,40,41,5.1,5.3,neutral,.039)
    roundel(g,49.1,19.3,49.1,96,4)
    for(let i=0;i<4;i++)g.local(0,0,i*PI/2,()=>{
      tile(g,0,18,36,.58,0x927654,.071)
      tile(g,0,19,38,.17,0x786558,.072)
      tile(g,0,16.3,32.6,.18,0x876958,.073)
      for(const sign of [-1,1]){
        g.box(sign*11,.36,14.5,.38,.62,.38,0xb4a796)
        g.pillar(sign*11,14.5,.67,.29,.35,SILVER,.55,10)
        g.pillar(sign*11,14.5,.96,.39,.55,0xc4c6c4,.32,10)
        g.box(sign*11,1.355,14.5,.44,.085,.44,CREAM,GLOW)
        for(const v of [22.5,32,43]){
          plazaLamp(g,sign*8.02,v,PI/2)
          if(v!==43)bench(g,sign*7.1,v,sign*PI/2)
        }
      }
    })
    paving(g,-103,0,121,43,6.35,6.35,pale,.037)
    for(const side of [-1,1]){
      tile(g,-103,side*12,121,.61,0x978979,.063)
      for(let i=0;i<8;i++){
        const x=-53-i*13.5
        planter(g,x,side*18.8,9.6,3.35,i)
        bench(g,x,side*16.17,side>0?PI:0)
        if(i%2===0)plazaLamp(g,x-5.97,side*14.8,0)
      }
    }
    // Low stepped sill at the west entrance to the central platform.
    for(let i=0;i<4;i++)g.box(-39.8+i*1.02,.076+i*.058,0,1.037,.151+.116*i,14.89,0xb8afa1)
    for(const v of [-7,7]){
      g.box(-37.94,1.03,v,3.86,.09,.11,SILVER)
      for(const x of [-39.76,-38,-36.1])g.pillar(x,v,.13,.89,.055,SILVER,.055,6)
    }
    tile(g,-97,0,126,.78,0xac9c86,.065)
    paving(g,168,0,242,56,5.9,5.9,neutral,.037)
    for(const sign of [-1,1]){
      for(const v of [7.75,13.3,25.8])tile(g,168,sign*v,242,.53,0xa59782,.06)
      for(let i=0;i<9;i++){
        const u=129.2+i*18.47
        planter(g,u,sign*19.8,14.46,4.76,i+23,i%2===0)
        bench(g,u-3,sign*16.38,sign>0?PI:0)
        bench(g,u+3,sign*16.38,sign>0?PI:0)
        plazaLamp(g,u-7.9,sign*13.3,sign*PI/2)
        plazaLamp(g,u+6.58,sign*25.2,sign*PI/2)
      }
      for(let j=0;j<7;j++){
        const u=61+j*9
        planter(g,u,sign*23,7.24,3.12,j*42)
        if(j%2===0)plazaLamp(g,u-3,sign*18.8,0)
      }
    }
    // Sunken shopping entrance site. Keep the lower paving above the base
    // mesh; a raised perimeter and stairs imply a change of level.
    g.local(87.8,-2.1,0,()=>{
      paving(g,0,0,59,29,5.7,4.5,pale,.077)
      for(const sign of [-1,1]){
        for(let i=0;i<5;i++){
          const h=.16+i*.146
          g.box(sign*(27.5+i*.92),h/2,0,.92,h,34.8,0xc2b7a7)
        }
        g.box(0,.65,sign*16.88,55.7,1.2,.86,0x8c8379)
        g.box(0,1.27,sign*16.88,55.8,.13,1.13,0xcac1b2)
        for(let i=0;i<8;i++){
          const x=-24.3+i*6.94
          g.box(x,1.25,sign*16.81,6.71,2.35,.19,0x56594f)
          g.panel(x,1.52,sign*16.67,6.5,1.17,i%3===1?0x7a755e:0x46616b)
          g.box(x,2.51,sign*16.32,6.87,.28,2.15,0xb4b3ae)
          g.box(x,2.31,sign*15.42,6.8,.16,.14,CREAM,GLOW)
        }
      }
    })
  })
  for(const [x,z] of [[-146.5,962.3],[-128.2,960.9],[-110.7,958.4]]){
    g.local(x,z,axis,()=>{
      g.box(0,.19,0,9.46,.35,9.55,0x9e978a)
      tile(g,0,0,8.83,8.91,0x547779,.378)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        g.pillar(i*2,j*2,.39,.31,.17,SILVER,.126,6)
        g.box(i*2,.73,j*2,.16,.13,.16,CREAM,GLOW)
      }
    })
  }
  // The outer promenade is open towards the three connecting fountain pools.
  g.local(18.9,942.9,0,()=>{
    roundel(g,54.6,24.92,54.6,96,5)
    for(const [start,span] of [[.13,.92],[1.95,.91],[3.67,.64],[5.01,.82]])
      flowerWall(g,39,start,span,10)
    for(let j=0;j<24;j++){
      const a=j*TAU/24+.065
      if(a>4.25&&a<4.99)continue
      if(j%2===1)plazaLamp(g,34*sin(a),34*cos(a),a)
      bench(g,36.73*sin(a),36.73*cos(a),a+PI)
      g.pillar(sin(a)*26.7,cos(a)*26.7,.04,.76,.089,0x534f46,.069,6)
      g.box(sin(a)*26.7,.88,cos(a)*26.7,.14,.15,.14,CREAM,GLOW)
    }
    for(let j=0;j<4;j++){
      const r=41.48+j*.76
      around(g,r,.16+.111*j,.48,2.69,54,.75,0xd5c7b3)
      around(g,r,.175+.111*j,.48,2.69,54,.088,0xa79987)
      const point=(i,y)=>[r*sin(.48+i*2.21/54),y,r*cos(.48+i*2.21/54)]
      const top=.16+.111*j
      for(let k=0;k<54;k++)
        g.quad(point(k+1,top-.121),point(k,top-.121),point(k,top),point(k+1,top),0x9d907f)
    }
  })
}

export function streetscape(g,city){
  hardscape(g,city)
  pavement(g,city)
}
