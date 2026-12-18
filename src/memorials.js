// Small historic structures, sculpture and landing. Anchor coordinates are
// local scene metres. Placement evidence is recorded below, next to the views.
const {PI,sin,cos,tan,hypot,abs,min,max,round}=Math
const pair=[-1,1],TAU=2*PI,rad=PI/180
const RED=0x8b3724,TEAL=0x326668,WOOD=0x684332,BRASS=0xae8a48,INK=0x3f3731,GOLD=0xd3ac64
const STONE=0xb6ab9b,EDGE=0xd5cfc0,BRICK=0x898783,SHALE=0x686962,WHITE=0xffffff
const TILE=1,BLOCK=2,BEAM=4,RAFTER=5,PAVE=7,GLOW=13
const plaqueNames=['百花亭','問山亭','曲水亭','蒼碧亭','鬧春亭','老東門碼頭','淵默亭','靜觀亭']
const cache=[]
const hash=x=>{const y=sin(x*4.71137+17)*2133.526;return y-Math.floor(y)}

// Only the five free sign cells in Timber are repainted. Decorative lines
// stand in for relief, brushwork and long inscriptions at this viewing scale.
export function memorialsAtlas(source,night){
  if(!source)return null
  const key=+night
  if(cache[key])return cache[key]
  const canvas=document.createElement('canvas')
  const size=source.image.width
  canvas.width=canvas.height=size
  const c=canvas.getContext('2d')
  c.drawImage(source.image,0,0)
  c.scale(size/2048,size/2048)
  function cell(id,day,dusk,draw){
    c.save();c.translate(512*(id%4),512*(id>>2))
    c.beginPath();c.rect(0,0,512,512);c.clip()
    c.fillStyle=night?dusk:day;c.fillRect(0,0,512,512)
    draw()
    c.restore()
  }
  const stroke=(color,width)=>{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  cell(8,'#373737','#0a0704',()=>{
    c.translate(256,256)
    for(let i=0;i<4;i++){
      c.beginPath();c.arc(0,0,242-i*7,0,TAU)
      stroke(night?'#180f06':i%2?'#201f1e':'#83796b',4)
    }
    for(let j=0;j<28;j++){
      c.save();c.rotate(j*TAU/28);c.translate(0,208)
      c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-21,-14,-23,-35,0,-57)
      c.bezierCurveTo(19,-34,17,-9,0,0);c.lineTo(0,-51)
      stroke(night?'#211706':'#918374',3)
      c.restore()
    }
    c.strokeStyle=night?'#211900':'#898276';c.lineWidth=6
    for(let i=0;i<3;i++)c.strokeRect(-74-i*9,-131-i*9,148+i*18,262+i*18)
    c.lineWidth=4
    for(let j=0;j<5;j++)for(let i=0;i<3;i++){
      const x=(i-1)*42,y=(j-2)*47
      c.beginPath();c.moveTo(x-16,y);c.lineTo(x,y-18);c.lineTo(x+16,y)
      c.lineTo(x,y+17);c.closePath();c.stroke()
    }
  })
  cell(9,'#171a1c','#060502',()=>{
    const reflection=c.createLinearGradient(0,0,512,434)
    reflection.addColorStop(0,night?'#0b0804':'#192122')
    reflection.addColorStop(.39,night?'#080605':'#0d1314')
    reflection.addColorStop(.63,night?'#0a0704':'#262b2b')
    reflection.addColorStop(1,night?'#0a0704':'#151a1a')
    c.fillStyle=reflection;c.fillRect(0,0,512,512)
    const gold=night?'#774514':'#d8b568'
    c.scale(1,2.93);c.fillStyle=gold
    c.font='italic bold 24px STKaiti,KaiTi,serif';c.textAlign='center'
    for(let j=0;j<6;j++)c.fillText('采桑子重阳'[j]||'',481,31+j*28,28)
    // Separate tapered brush strokes in the vertical bands. Vary the
    // writing speed and baseline, without reproducing the inscribed poem.
    function brush(x,y,u,v,m,n,w){
      let px=x,py=y
      for(let k=1;k<=8;k++){
        const a=k/8,b=1-a,s=b*b*x+2*a*b*u+a*a*m,t=b*b*y+2*a*b*v+a*a*n
        c.beginPath();c.moveTo(px,py);c.lineTo(s,t)
        stroke(gold,w*(.21+.79*sin(PI*(a+.13)*.88)));px=s;py=t
      }
    }
    c.lineCap='round'
    for(let j=0;j<12;j++){
      const count=[5,4,3,5,4,3,5,4,5,3,4,2][j],h=144/count
      let seed=417+j*281
      const next=()=>hash(seed++)
      for(let i=0;i<count;i++){
        const x=435-j*37+8*next(),y=11+i*h+next()*4
        const w=1.28+next()*1.45+(j===11?1.26:0)
        c.save();c.translate(x,y);c.scale(.86+next()*.35,h/32)
        c.transform(1,-.21+.27*next(),-.12+next()*.07,1,0,0)
        brush(-9+next()*12,9*next(),2,-2,2+next()*11,4,w)
        if(next()>.43)brush(-11,3,-14,11,-6,11,w*.83)
        if(next()>.52)brush(-15,18,14,1,8,11,w*.77)
        if(next()>.46)brush(-7,16,-4,13,3,12,w*.84)
        if(next()>.68)brush(-11,11,-1,24,13,15,w*1.13)
        const u=-5+next()*16,v=5+next()*7
        brush(u,v,-7,16,-9+next()*13,24,w*1.26)
        if(next()>.61)brush(3,16,8,16,13,25,w*.89)
        if(next()>.37)brush(10,11,7,28,-7,29,w)
        if(next()>.49)brush(1,16,16,24,-11,39,w*.62)
        c.restore()
      }
    }
  })
  cell(10,'#995f38','#160d06',()=>{
    // Cast lettering relief is suggested at a smaller scale than an actual
    // readable glyph. No substituted inscription is shown as the original.
    for(let j=0;j<16;j++)for(let i=0;i<42;i++){
      const x=i*11.84+8,y=j*26.2+46
      for(let k=0;k<4;k++){
        const t=hash(i+j*45+k*8)
        c.fillStyle=night?'#2d1c0d':k%2?'#633519':'#bf8556'
        c.fillRect(x+3*t,y+k*5,5+2*cos(t),2.8)
        c.fillRect(x+7*t,y+k*4,1.55,5.7)
      }
    }
    for(const y of [13,472])for(let i=0;i<22;i++){
      c.save();c.translate(23*i,y)
      c.beginPath();c.moveTo(0,0);c.lineTo(0,26);c.lineTo(17,26);c.lineTo(17,6)
      c.lineTo(6,6);c.lineTo(6,19);c.lineTo(12,19);c.lineTo(12,11)
      stroke(night?'#382009':'#ca915f',3)
      c.restore()
    }
  })
  for(const k of [11,12])cell(k,'#372c24','#0c0704',()=>{
    for(let j=0;j<4;j++){
      const y=8+(j+.5)*124,s=plaqueNames[j+4*(k-11)]
      c.strokeStyle=c.fillStyle=night?'#c98234':'#ebcb85'
      c.font='bold 78px STKaiti,KaiTi,serif';c.textAlign='center';c.textBaseline='middle'
      c.lineWidth=2.85;c.strokeRect(18,y-51,476,102);c.strokeRect(24,y-45,464,90)
      c.fillText(s,256,y+2,414)
    }
  })
  const tex=new source.constructor(canvas)
  tex.colorSpace=source.colorSpace;tex.anisotropy=4
  return cache[key]=tex
}

function sign(g,index,y,z,w,h){
  const v=1-(index%4+1)*.25
  g.box(0,y,z,w+.055,h+.052,.087,INK)
  g.quad([-w/2,y-h/2,z+.047],[w/2,y-h/2,z+.047],[w/2,y+h/2,z+.047],[-w/2,y+h/2,z+.047],
    WHITE,11+(index>>2),0,v+.004,1,v+.246)
}

// Round solids have real caps. Profiles can change colour from ring to ring.
function lathe(g,x,z,rows,c,n=18,texture=0){
  const p=(j,i)=>[x+rows[j][1]*sin(i*TAU/n),rows[j][0],z+rows[j][1]*cos(i*TAU/n)]
  const h=rows.length-1
  for(let j=0;j<h;j++)for(let i=0;i<n;i++){
    g.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),rows[j][2]??c,texture,i/n,j/h,(i+1)/n,(j+1)/h)
  }
  for(let i=0;i<n;i++){
    g.triangle([x,rows[h][0],z],p(h,i),p(h,i+1),rows[h][2]??c)
    g.triangle([x,rows[0][0],z],p(0,i+1),p(0,i),c)
  }
}
function disc(g,x,z,y,h,r,c,n=18,R=r){
  lathe(g,x,z,[[y,r],[y+h,R]],c,n)
}
const length=a=>hypot(...a)
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
const unit=a=>{const d=length(a);return a.map(u=>u/d)}
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
function sweep(g,path,c,n=7,rough=0){
  let v
  const sections=path.map((p,i)=>{
    const d=unit(sub(path[min(i+1,path.length-1)],path[max(i-1,0)]))
    if(!v||length(cross(d,v))<.06)v=abs(d[1])<.76?[0,1,0]:[1,0,0]
    const u=unit(cross(d,v));v=unit(cross(u,d))
    return Array.from({length:n},(_,k)=>{
      const a=k*TAU/n,r=p[3]*(1+rough*(hash(i*31+k*117)-.5))
      return [0,1,2].map(j=>p[j]+r*(cos(a)*u[j]+sin(a)*v[j]))
    })
  })
  for(let j=1;j<sections.length;j++)for(let i=0;i<n;i++){
    const A=sections[j-1],B=sections[j],k=(i+1)%n
    const col=Array.isArray(c)?c[Math.floor(hash(i*137+j*7)*c.length)]:c
    g.quad(A[i],B[i],B[k],A[k],col)
  }
  const cap=Array.isArray(c)?c[0]:c
  for(const j of [0,sections.length-1]){
    const S=sections[j]
    for(let k=0;k<n;k++)g.triangle(path[j],S[k],S[(k+1)%n],cap)
  }
}
function knob(g,x,y,z,w,h,d,c,n=10,rough=0){
  const p=(j,i)=>{
    const a=TAU*(i%n)/n,b=PI*j/6
    const r=sin(b)*(1+rough*(hash(i%n+14*j+11*x)-.5))
    return [x+sin(a)*w*r,y-cos(b)*h,z+cos(a)*d*r]
  }
  for(let i=0;i<n;i++){
    g.triangle([x,y-h,z],p(1,i),p(1,i+1),c)
    for(let j=1;j<5;j++)g.quad(p(j,i),p(j,i+1),p(j+1,i+1),p(j+1,i),c)
    g.triangle([x,y+h,z],p(5,i+1),p(5,i),c)
  }
}
function blockSteps(g,x,z,w,h,n,t=.32){
  for(let j=0;j<n;j++){
    const y=h*(j+1)/n
    g.box(x,y/2,z+(n-j-.5)*t,w,y,t+.012,STONE,BLOCK)
    g.box(x,y-.018,z+(n-j)*t,w+.046,.048,.043,EDGE)
  }
}
function balustrade(g,w,y,z,n=4,stone=false){
  const color=stone?STONE:0x693c31
  for(const [h,r] of [[.17,.094],[.68,.1],[.76,.116]])g.box(0,y+h,z,w,r,r,color)
  for(let i=0;i<=n;i++){
    const x=(i/n-.5)*w
    g.box(x,y+.406,z,.13,.81,.13,color)
    g.box(x,y+.84,z,.18,.099,.18,stone?EDGE:0x694638,0,.099,.099)
    if(i<n){
      const d=w/n
      for(const s of pair){
        g.box(x+d*(.5+.27*s),y+.42,z,.056,.44,.078,color)
        g.box(x+d*.5,y+.42+s*.141,z,d*.51,.048,.071,color)
      }
    }
  }
}
function hedge(g,x,z,w,d,h){
  g.box(x,.09,z,w,.18,d,0x999182)
  g.box(x,.189,z,w-.14,.05,d-.13,0x504437)
  const n=max(1,round(w/.56))
  for(let i=0;i<n;i++){
    const H=h*(.90+.15*hash(i*7+w))
    g.box(x+w*((i+.5)/n-.5),.215+H/2,z,w/n+.034,H,d-.13,[0x47592e,0x566e2b,0x586831][i%3],0,w/n-.04,d-.21)
  }
}
function masonry(g,x,z,w,d,h,rows){
  g.box(x,h/2,z,w-.11,h,d-.11,BRICK)
  for(let j=0;j<4;j++)g.local(x,z,j*PI/2,()=>{
    const W=j%2?d:w,Z=(j%2?w:d)/2
    for(let k=0;k<rows;k++){
      const n=round(W/1.45)+k%2
      for(let i=0;i<n;i++){
        const u=(i+.5)*W/n-W/2
        g.box(u,(k+.5)*h/rows,Z-.065,W/n-.014,h/rows-.011,.13,
          [0xb7ab9a,0xada496,0xa8a295,0xb2aa9d][(k*3+i)%4],BLOCK)
      }
    }
  })
}
function rockClump(g,x,z,w,h,d,seed=0){
  for(let j=0;j<5;j++){
    const a=TAU*j/5,k=.32+.14*hash(j*122+seed*4),H=h*(.25+.14*hash(j+seed))
    knob(g,x+w*(.5-k)*cos(a),H,z+d*(.5-k)*sin(a),k*w,H,k*d,
      [0x887f6e,0x918975,0xa09685,0x9a917f,0xada08c][j],7,.61)
  }
}

// A long hipped ridge is shared by the temple screen wall and lakeside halls.
// Eave and hip tubes follow the same curved surface as the tiled panels.
function hipRoof(g,y,w,d,crest,h,lift,clay,ridge,ornaments=false){
  const A=w/2,B=d/2,C=crest/2
  const rows=8
  for(const sign of pair)g.local(0,0,sign>0?0:PI,()=>{
    for(const hip of [false,true]){
      const n=hip?max(8,round(d/.18)):round(w/.185)
      const edge=(i,j,dy=0)=>{
        const u=i*2/n-1,t=j/rows,k=1-t
        const Y=y+h*(.41*t+.59*t*t)+lift*abs(u)**4*k*k+dy
        return hip?[A*k+C*t,Y,-u*(B*k+.019*t)]:[u*(A*k+C*t),Y,B*k]
      }
      for(let i=0;i<n;i++){
        for(let j=0;j<rows;j++)g.quad(edge(i,j),edge(i+1,j),edge(i+1,j+1),edge(i,j+1),
          clay,TILE,i/n,j/rows,(i+1)/n,(j+1)/rows)
        g.quad(edge(i,0,-.123),edge(i+1,0,-.123),edge(i+1,0),edge(i,0),ridge)
        g.quad(edge(i,0,-.126),edge(i+1,0,-.126),edge(i+1,2,-.31),edge(i,2,-.31),WOOD,RAFTER)
        // Rounded tiles at the drip line; each has a separate end cap.
        const tip=edge(i+.5,0,.025)
        const near=edge(i+.5,.63,.029)
        sweep(g,[[...tip,.052],[...near,.045]],ridge,5)
      }
      if(!hip)for(const s of pair){
        const path=[]
        for(let j=0;j<=rows;j++)path.push([...edge(s<0?0:n,j,.07),.085])
        sweep(g,path,ridge,8)
        const [u,v,t]=path[0]
        sweep(g,[[u-s*.19,v-.01,t-.12,.091],[u,v,t,.108],[u+s*.132,v+.152,t+.126,.071],
          [u+s*.171,v+.272,t+.17,.022]],ridge,7)
        if(ornaments)for(let l=1;l<=3;l++){
          const p=edge(s<0?0:n,l*.94,.133)
          knob(g,p[0],p[1],p[2],.064,.116,.074,ridge,6)
        }
      }
    }
  })
  g.box(0,y+h+.064,0,crest+.19,.185,.183,ridge)
  for(const side of pair){
    g.box(side*C,y+h+.197,0,.24,.21,.211,ridge,0,.097,.174)
    if(ornaments)sweep(g,[[side*(C-.23),y+h+.1,0,.103],[side*C,y+h+.236,0,.128],
      [side*(C+.07),y+h+.33,0,.086],[side*(C-.13),y+h+.39,0,.04]],ridge,7)
  }
}
function screenWall(g){
  // Recorded wall body 9.72 m x .94 m. The roof projects above each face.
  masonry(g,0,0,9.92,1.13,1,2)
  g.box(0,2.71,0,9.72,3.42,.94,0x85827b,BLOCK)
  for(const s of pair)g.local(0,0,s===1?0:PI,()=>{
    g.panel(0,2.659,.472,9.14,3.025,0xc92b22)
    // North side, facing the temple. The centre carries a circular brick relief.
    if(s<0){
      const r=1.206
      for(let i=0;i<48;i++){
        const a=TAU*i/48,b=TAU*(i+1)/48
        const p=(t,R,Z)=>[R*sin(t),2.62+R*cos(t),Z]
        g.quad(p(a,r,.529),p(b,r,.529),p(b,r,.474),p(a,r,.474),0x282a2a)
        g.quad(p(a,r+.033,.529),p(b,r+.033,.529),p(b,r,.529),p(a,r,.529),0x635d56)
      }
      // Timber's quad UVs are rectangular. Draw a clipped run of short strips.
      for(let i=0;i<72;i++){
        const f=i/72,F=(i+1)/72,t=(f+F)-1,u=Math.sqrt(1-t*t)
        const x=r*u,y=2.62+r*(f*2-1),Y=2.62+r*(F*2-1)
        g.quad([-x,y,.532],[x,y,.532],[x,Y,.532],[-x,Y,.532],WHITE,8,
          (1-u)/2,f,(1+u)/2,F)
      }
    }
    for(const k of pair)g.box(k*4.713,2.72,.47,.269,3.57,.16,0x777670,BLOCK)
    for(const y of [1.07,4.243])g.box(0,y,.504,9.49,.118,.113,BRICK,BLOCK)
  })
  for(const [y,h,w,d]of[[4.4,.22,9.84,1.13],[4.55,.12,10,1.27],[4.713,.22,10.2,1.39],
    [4.88,.112,10.46,1.59],[4.929,.066,10.59,1.72]])g.box(0,y,0,w,h,d,0x7e766b,BLOCK)
  for(let j=-20;j<=20;j++)for(const s of pair)g.box(j*.246,4.727,.693*s,.14,.165,.115,0x4d514b)
  hipRoof(g,4.9186474,10.98,1.97,9.17,.614,.085,0xe6a347,0xce812e,true)
}
function poetry(g){
  for(const [y,h,w,d,c] of [[.105,.21,10.91,1.33,0x746c5e],[.27,.13,10.61,1.19,0x96907f],
    [.413,.154,10.36,.99,0x756d64],[.55,.12,10.54,1.18,0x8c8576]])g.box(0,y,0,w,h,d,c,BLOCK)
  g.box(0,2.005,0,10.2,2.79,.52,0x222324)
  g.panel(0,2.006,.264,10.16,2.75,WHITE,9)
  for(let i=-4;i<=4;i++)g.panel(i*1.13,2,.268,.006,2.77,0x4f4b41)
  hedge(g,0,1.62,10.9,1.53,.45)
  for(const s of pair)hedge(g,s*5.37,.04,1.15,1.99,.72)
}

function paintedBeam(g,w,y,z,stone){
  const post=stone?0x928575:WOOD
  g.box(0,y,z,w,.267,.317,post)
  g.panel(0,y,z+.163,w-.22,.229,stone?0x8b7f74:WHITE,stone?BLOCK:BEAM)
  g.box(0,y+.18,z,w+.132,.107,.37,stone?EDGE:TEAL)
  g.box(0,y-.176,z,w-.017,.088,.278,stone?BRICK:0x6c3525)
}
function crown(g,y,r,c){
  lathe(g,0,0,[[y,.98*r],[y+.16*r,1.25*r],[y+.37*r,1.05*r],[y+.97*r,.52*r],
    [y+1.2*r,.79*r],[y+1.6*r,.97*r],[y+2*r,.67*r],[y+2.37*r,.26*r],[y+2.56*r,.077*r]],c,12)
}
function seat(g,w,y,z,stone){
  const c=stone?0xb2a697:0x71392d
  for(const s of pair){
    g.box(s*w*.343,y+.213,z,.16,.42,.32,c)
    g.box(s*w*.343,y+.725,z+.137,.104,.522,.12,c)
  }
  g.box(0,y+.408,z,w,.146,.49,c)
  g.box(0,y+.968,z+.153,w,.125,.135,c)
  for(let j=1;j<=7;j++)g.box((j/8-.5)*w,y+.71,z+.155,.063,.465,.061,c)
}
function pavilion(g,options){
  const {n,r,base,eave,outer,pitch,lift,id,stone=false,paint=RED,ridge=0x464945,
    color=0x777773,stonePosts=false,door=[0],table=false,pattern=false}=options
  const t=tan(PI/n),w=r*t*2,p=stone||stonePosts
  const radius=(r+.48)/cos(PI/n)
  g.local(0,0,PI/n,()=>{
    disc(g,0,0,0,base-.114,radius-.071,0x958c7e,n)
    disc(g,0,0,base-.114,.114,radius,0xc5bcae,n)
  })
  for(let i=0;i<n;i++)g.local(0,0,i*TAU/n,()=>{
    const x=-w/2
    g.box(x,base+.094,r,.485,.188,.48,STONE,0,.389,.389)
    lathe(g,x,r,[[base+.152,.217],[base+.262,.225],[base+.304,.199],[base+.329,.151]],STONE,10)
    if(p){
      g.box(x,(base+eave-.14)/2,r,.294,eave-base-.406,.294,stone?0xb2a28d:0x938e82,BLOCK)
      g.box(x,eave-.695,r,.369,.23,.358,STONE)
    }else{
      g.pillar(x,r,base+.309,eave-base-.77,.153,paint,.138,10)
      g.pillar(x,r,eave-.894,.115,.163,0x693121,.163,10)
    }
    g.corbel(x,eave-.317,r,stone?0x998575:TEAL,stone?0xad9c87:0xa17748,.58)
    paintedBeam(g,w,eave-.57,r,stone)
    if(pattern){
      g.box(0,eave-1.2,r,w,.059,.09,WOOD)
      for(let k=-2;k<=2;k++){
        g.box(w*.159*k,eave-.984,r,.039,.45,.081,WOOD)
        g.box(w*.159*k,eave-1.057,r,w*.14,.042,.082,WOOD)
      }
    }
    if(!door.includes(i))seat(g,w-.27,base,r-.061,stone||stonePosts)
    else if(options.steps!==false)blockSteps(g,0,r+.47,w-.17,base,max(1,round(base/.156)),.29)
    if(i===0&&id!==undefined)sign(g,id,eave-.656,r+.218,min(w*.69,1.61),.458)
    for(const j of [-1,1])g.box(j*w*.31,eave-.77,r-.105,.07,.065,.085,0xe9c887,GLOW)
  })
  g.roof(eave,outer,.134,pitch,color,ridge,n,0,lift)
  crown(g,eave+pitch,.219,stone?0xb6a692:ridge)
  if(table){
    g.box(0,base+.348,0,.54,.693,.52,STONE,BLOCK)
    g.box(0,base+.79,0,1.24,.184,1.17,0xa59e8e,BLOCK)
  }
}

function flowerPavilion(g){
  pavilion(g,{n:6,r:1.78,base:.366,eave:3.65,outer:2.81,pitch:1.683,lift:.48,id:0,
    paint:0x79362c,door:[0,2,4],pattern:true})
  for(const s of pair){
    g.box(s*2.79,.127,-1.82,1.12,.254,1.11,STONE,BLOCK)
    disc(g,2.79*s,-1.82,.241,.44,.356,0x906149,12,.49)
    disc(g,2.79*s,-1.82,.68,.067,.521,0xa37a5f)
    for(let i=0;i<12;i++){
      const a=i*TAU/12
      knob(g,2.79*s+.34*sin(a),.78,.34*cos(a)-1.82,.135,.127,.142,i%2?0x6c813d:0xaa583d,5,.24)
    }
  }
}
function wenshan(g){
  // North shore of the square basin. The half-open front rests on piles.
  const w=7.3
  for(const x of [-3.37,0,3.37])for(const z of [-1.95,2.13]){
    g.box(x,.307,z,.37,.613,.42,BRICK,BLOCK)
    g.box(x,.54,z,.524,.115,.499,EDGE)
  }
  g.box(0,.684,.04,w,.294,4.94,STONE,PAVE)
  for(let i=-8;i<=8;i++)g.box(0,.842,.28*i,w-.079,.044,.268,0xada598,PAVE)
  for(const s of pair){
    for(const x of [-3.13,0,3.13]){
      g.box(x,.971,1.91*s,.452,.218,.472,STONE)
      g.box(x,2.426,1.91*s,.235,2.9,.235,0x9f998e,BLOCK)
      g.local(x,s*1.91,s>0?0:PI,()=>g.corbel(0,4.06,0,WOOD,TEAL,.58))
    }
    g.local(0,s*1.91,s>0?0:PI,()=>paintedBeam(g,6.81,3.72,0,false))
    g.local(3.13*s,0,s*PI/2,()=>paintedBeam(g,4.12,3.72,0,false))
    g.local(s*3.52,.23,s*PI/2,()=>balustrade(g,4.21,.844,0,5))
    g.local(s*1.74,2.22,0,()=>balustrade(g,3.47,.844,0,5))
  }
  sign(g,1,3.48,2.14,1.72,.48)
  g.local(0,-2.41,PI,()=>blockSteps(g,0,0,3.28,.835,5))
  hipRoof(g,4.24,8.12,5.59,4.92,1.26,.36,0x7c7d76,0x515451)
}
function qushuiPavilion(g){
  pavilion(g,{n:6,r:1.694,base:.47,eave:3.736,outer:2.58,pitch:1.636,lift:.458,id:2,
    paint:0x633527,door:[0,3],pattern:true})
  for(const s of pair){
    g.box(.98*s,2.129,1.867,.208,1.86,.046,0x342824)
    for(let i=0;i<7;i++){
      g.panel(.98*s,2.839-.23*i,1.892,.104,.027,GOLD)
      g.panel(.98*s+.018,2.831-.23*i,1.894,.021,.11,GOLD)
    }
  }
}
function cangbi(g){
  // A high platform, plain square stone supports and a table, as seen from
  // the garden path climbing Chaoshuang Terrace.
  pavilion(g,{n:4,r:1.558,base:1.33,eave:4.387,outer:2.316,pitch:1.28,lift:.36,id:3,
    stonePosts:true,table:true,steps:false,door:[0]})
  masonry(g,0,0,4.19,4.19,1.202,4)
  for(let i=0;i<7;i++){
    const h=.19*(i+1)
    g.box(.173*sin(i),h*.5,4.18-i*.317,1.676+.18*cos(i),h,.42,0xa5a091,BLOCK)
  }
  for(const s of pair){
    rockClump(g,s*1.59,2.47,1.65,1.72,1.83,s)
    rockClump(g,s*2.28,.68,1.61,1.78,2.09,3*s)
  }
}
function naochun(g){
  // Keep the mapped shelter at the path. A nearby footprint just north
  // coincides with its rear eaves. Clear this in the regular replacement mask.
  pavilion(g,{n:4,r:1.83,base:.42,eave:3.64,outer:2.766,pitch:1.571,lift:.49,id:4,
    paint:0x9c3c27,pattern:true,door:[0,2]})
  for(const s of pair){
    rockClump(g,3.03*s,-1.41,1.53,1.216,1.6,s+3)
    hedge(g,3.1*s,.72,1.31,1.17,.59)
  }
}
function yuanmo(g){
  pavilion(g,{n:4,r:1.423,base:1.56,eave:4.814,outer:2.224,pitch:1.461,lift:.379,id:6,
    steps:false,door:[2],paint:0x6f392b})
  for(let j=0;j<14;j++){
    const a=(j/14-.46)*PI*1.69
    const h=1.593+.53*hash(j*2.77)
    rockClump(g,sin(a)*2.04,cos(a)*1.71,1.808,h,1.17,j)
  }
  g.local(0,-1.88,PI,()=>blockSteps(g,0,0,1.61,1.56,9,.318))
}
function jingguan(g){
  pavilion(g,{n:6,r:1.82,base:.294,eave:3.623,outer:2.642,pitch:1.344,lift:.27,id:7,
    stone:true,color:0xb2a28d,ridge:0x9a8774,door:[0,2,4]})
  // Wisteria clusters carried by a twisting woody stem at the side opening.
  for(let s=0;s<3;s++){
    const path=[]
    for(let n=0;n<=15;n++){
      const t=n/15
      path.push([2.23-.31*t+sin(t*8+s)*.12,.081+t*3.20,.57+.36*cos(t*7+s),.071-.045*t])
    }
    sweep(g,path,WOOD,6)
  }
  for(let i=0;i<18;i++){
    const t=i/17,x=2.37-.488*t,z=-1.128+2.986*t,y=3.042+.212*sin(t*19)
    knob(g,x,y,z,.226,.137,.27,i%3===1?0x80914d:0x53692e,6,.48)
    for(let k=0;k<3;k++)knob(g,x+.049*sin(k),y-.15-.109*k,z,.102-.014*k,.123,.087,
      [0x9580af,0xa19abc,0xbab1ca][k],5,.37)
  }
}

function ding(g){
  // Two rising stone terraces beneath the vessel. Model height of the vessel
  // is 2.30 m from the base of the feet to the tops of the rectangular ears.
  const copper=0x8c512e,patina=0x764129,shine=0xbc7947
  g.box(0,.135,0,15.6,.27,14.9,0xaaa18c,PAVE)
  g.box(0,.422,0,11.83,.31,10.64,0xb2a68e,PAVE)
  for(let j=0;j<4;j++)g.local(0,0,j*PI/2,()=>{
    const z=j%2?5.91:5.32
    for(const s of pair)g.local(3.7*s,0,0,()=>balustrade(g,j%2?3.04:4.07,.575,z-.09,4,true))
    blockSteps(g,0,z,3.51,.578,4,.323)
  })
  disc(g,0,0,.577,.148,.947,patina,48)
  for(let i=0;i<66;i++){
    const a=TAU*i/66
    g.local(.943*sin(a),.943*cos(a),a,()=>g.box(0,.647,0,.052,.104,.017,shine))
  }
  const y=.725
  // Three feet, two visible on the near side and a third behind.
  for(let i=0;i<3;i++)g.local(0,0,(i+.5)*TAU/3,()=>{
    const path=[[0,y+.563,.508,.125],[0,y+.43,.517,.089],[0,y+.273,.496,.067],
      [0,y+.116,.487,.063],[0,y+.054,.511,.062],[0,y+.052,.555,.052]]
    sweep(g,path,patina,12)
    for(let j=0;j<6;j++){
      const Y=y+.139+j*.047
      g.pillar(0,.488+j*.004,Y,.015,.071+j*.003,shine,.074+j*.003,10)
    }
    // Stylised animal mask at the junction of each foot with the bowl.
    knob(g,0,y+.583,.593,.121,.115,.068,copper,10)
    for(const s of pair){
      knob(g,s*.063,y+.607,.656,.037,.027,.018,shine,7)
      knob(g,s*.065,y+.607,.676,.014,.014,.009,INK,6)
      sweep(g,[[s*.068,y+.592,.674,.015],[s*.134,y+.617,.624,.018],
        [s*.189,y+.686,.608,.01],[s*.234,y+.657,.579,.008]],shine,5)
    }
  })
  lathe(g,0,0,[[y+.482,.327],[y+.524,.531],[y+.643,.677],[y+.759,.735]],copper,48)
  lathe(g,0,0,[[y+.756,.735],[y+.968,.75],[y+1.483,.712],[y+1.724,.696]],WHITE,56,10)
  lathe(g,0,0,[[y+1.716,.696],[y+1.729,.746],[y+1.825,.749],
    [y+1.836,.686,0x44261d],[y+1.679,.664]],patina,48)
  disc(g,0,0,y+1.67,.016,.662,0x44271e,42)
  for(const h of [.769,.861,1.645,1.718]){
    const r=h<1?.752:.706
    g.pillar(0,0,y+h,.017,r,shine,r,56)
  }
  for(const s of pair)g.local(.569*s,0,-PI/2,()=>{
    const u=s*.071
    const path=[[-.22,y+1.819,0,.059],[-.22,y+2.16,-u,.059],[-.193,y+2.215,-u,.059],
      [-.137,y+2.241,-u,.059],[.137,y+2.241,-u,.059],[.193,y+2.215,-u,.059],
      [.22,y+2.16,-u,.059],[.22,y+1.819,0,.059]]
    sweep(g,path,copper,8)
  })
}

function peaceDragon(g){
  const shell=0x647675,detail=0x84958b,light=0xc1b9ad
  // Stone funnel and basin at the centre of the pool.
  lathe(g,0,0,[[0,.466,0x6e736b],[.17,.459],[.45,.581],[.77,.968],[.993,1.13],
    [1.283,1.183],[1.314,1.221],[1.391,1.216],[1.393,1.084],[1.255,1.027]],0x9b988f,40)
  disc(g,0,0,1.28,.017,1.045,0x567877,36)
  for(let i=0;i<24;i++){
    const a=TAU*i/24
    sweep(g,[[.534*sin(a),.397,.534*cos(a),.013],[.983*sin(a),.774,.983*cos(a),.016],
      [1.126*sin(a),.986,1.126*cos(a),.018]],0x86857c,5)
  }
  lathe(g,0,0,[[1.26,.423],[1.419,.419],[1.658,.309],[1.828,.387],[1.945,.553],[2.099,.522],[2.168,.327]],light,24)
  // Cupped lotus petals with a central ridge.
  for(let j=0;j<15;j++)g.local(0,0,j*TAU/15,()=>{
    const pt=(i,u)=>{
      const t=i/7,r=sin(PI*t)**.72
      return [u*(.02+.103*r),1.784+.376*t,.369+.243*r+.053*t-.046*u*u*r]
    }
    for(let i=0;i<7;i++)for(const u of [-1,0])
      g.quad(pt(i,u),pt(i,u+1),pt(i+1,u+1),pt(i+1,u),u<0?0xbdb6ae:0xe0d4c9)
  })
  // Upright scaled body and two fins.
  lathe(g,0,0,[[2.121,.297],[2.48,.287],[2.91,.268],[3.08,.211]],shell,20)
  for(let j=0;j<9;j++)for(let i=0;i<12;i++){
    const a=TAU*(i+.5*(j%2))/12
    g.local(0,0,a,()=>{
      const r=.292-j*.0039,y=2.237+j*.09
      g.triangle([-.076,y+.045,r],[.076,y+.045,r],[0,y-.041,r+.034],i%2?detail:0x788984)
      g.triangle([-.076,y+.045,r],[0,y-.041,r+.034],[0,y-.057,r-.01],0x52635e)
      g.triangle([.076,y+.045,r],[0,y-.057,r-.01],[0,y-.041,r+.034],0x536660)
    })
  }
  for(const s of pair){
    for(let i=0;i<4;i++)sweep(g,[[.16*s,2.744,.216,.043],
      [.27*s,2.652,.248-.052*i,.053],[s*(.273+.037*i),2.512,.22-.054*i,.017]],shell,6)
    sweep(g,[[s*.109,3.14,-.042,.067],[s*.192,3.319,-.137,.053],
      [s*.279,3.347,-.257,.033],[s*.338,3.41,-.309,.012]],detail)
    sweep(g,[[s*.117,3.14,.147,.034],[s*.233,3.198,.147,.042],
      [s*.315,3.176,-.053,.035],[s*.37,3.238,-.148,.016]],shell)
    sweep(g,[[s*.125,3.074,.381,.024],[s*.312,3.005,.363,.021],
      [s*.407,3.048,.237,.017],[s*.416,3.135,.192,.009]],detail,6)
  }
  knob(g,0,3.104,.034,.276,.216,.268,shell,14)
  knob(g,0,3.102,.288,.227,.098,.184,detail,12)
  knob(g,0,3.016,.28,.174,.052,.168,INK,10)
  knob(g,0,2.975,.235,.199,.068,.173,shell,11)
  for(const s of pair){
    knob(g,.188*s,3.167,.214,.062,.059,.041,detail,7)
    knob(g,.195*s,3.162,.248,.038,.031,.022,0x3b4b48,6)
    knob(g,.114*s,3.128,.449,.043,.028,.025,shell,7)
  }
}

// Build the Taihu stone as a single eroded volume. Analytic cavities run
// through it along inclined axes. A tetrahedral grid resolves the open sides
// as well as the visible silhouette without using billboard cutouts.
function taihu(g){
  const union=(a,b,m=.13)=>min(a,b)-max(m-abs(a-b),0)**2/(4*m)
  const rock=(x,y,z)=>{
    const f=(X,Y,Z,w,h,d)=>hypot((x-X)/w,(y-Y)/h,(z-Z)/d)-1
    let solid=union(f(.29,.82,-.02,.46,1.18,.47),f(-.37,1.1,.02,.478,1.27,.56))
    solid=union(solid,f(-.412,2.44,-.05,.446,1.16,.61))
    solid=union(solid,f(-.16,3.22,.07,.42,.819,.44))
    solid=union(solid,f(.42,2.52,.066,.53,1.46,.55))
    solid=union(solid,f(.094,3.65,-.02,.48,.48,.434))
    solid=union(solid,f(.18,1.96,0,.622,.41,.528))
    solid=union(solid,f(-.223,.36,.02,.464,.516,.488))
    solid=union(solid,f(.37,.27,.025,.51,.438,.514))
    // Principal openings, with a pinched neck below the top arch.
    const hole=(X,Y,W,H,a,b)=>hypot((x-X+a*z+.042*sin(7*y))/W,(y-Y+b*z)/H)-1
    let gap=union(hole(.031,2.952,.177,.766,.11,-.1),hole(-.155,1.272,.185,.642,-.27,-.22))
    gap=union(gap,hole(-.406,1.72,.216,.188,.071,.2))
    gap=union(gap,hole(.332,1.077,.198,.284,-.14,.15))
    gap=union(gap,hole(-.508,2.609,.173,.251,.29,-.27))
    gap=union(gap,hole(.618,2.637,.153,.38,-.21,.011))
    gap=union(gap,hole(.189,3.632,.234,.162,-.12,-.114))
    gap=union(gap,hole(.261,2.216,.12,.157,-.22,.11))
    const noise=.105*sin(x*15+y*6+z*3)*cos(x*2+z*13-y*7)+.053*cos(z*44+y*13)*sin(x*21-y*5)
    return max(solid,-gap*.43,-.65-y*4)+noise
  }
  const W=25,H=49,D=18,A=W+1,B=A*(D+1)
  const points=[],tris=[]
  for(let j=0;j<=H;j++)for(let k=0;k<=D;k++)for(let i=0;i<=W;i++){
    const x=-1.171+2.34*i/W,y=-.377+4.745*j/H,z=-.821+1.64*k/D
    points.push([x,y,z,rock(x,y,z)])
  }
  // Deep cavities and coarse sampling can isolate tiny floating chips.
  // Flood the solid from its foot and omit components without a support.
  const pending=[points.findIndex(p=>p[1]>.3&&p[3]<0)]
  const connected=new Uint8Array(points.length)
  const offsets=[1,A,A+1,B,B+1,B+A,B+A+1]
  while(pending.length){
    const i=pending.pop()
    if(connected[i])continue
    connected[i]=1
    for(const stride of offsets)for(const k of [i+stride,i-stride]){
      if(!connected[k]&&points[k]?.[3]<=0)pending.push(k)
    }
  }
  for(let i=0;i<points.length;i++)if(!connected[i]&&points[i][3]<=0)points[i][3]=.024
  const cells=[[0,1,3,7],[0,3,2,7],[0,2,6,7],[0,6,4,7],[0,4,5,7],[0,5,1,7]]
  const cut=(p,q)=>{
    const t=max(.002,min(.998,p[3]/(p[3]-q[3])))
    return [p[0]+t*(q[0]-p[0]),p[1]+t*(q[1]-p[1]),p[2]+t*(q[2]-p[2])]
  }
  for(let j=0;j<H;j++)for(let k=0;k<D;k++)for(let i=0;i<W;i++){
    const l=j*B+k*A+i
    const Q=[points[l],points[l+1],points[l+A],points[l+A+1],
      points[l+B],points[l+B+1],points[l+A+B],points[l+A+B+1]]
    if(Q.every(p=>p[3]>0)||Q.every(p=>p[3]<=0))continue
    for(const cell of cells){
      const a=[],b=[]
      for(const q of cell)(Q[q][3]>0?b:a).push(Q[q])
      if(!a.length||!b.length)continue
      if(a.length===2){
        const p=cut(a[0],b[0]),q=cut(a[1],b[0]),u=cut(a[1],b[1]),v=cut(a[0],b[1])
        tris.push([p,q,u],[p,u,v])
      }else{
        const single=a.length===1?a[0]:b[0]
        const other=a.length===1?b:a
        tris.push(other.map(n=>cut(single,n)))
      }
    }
  }
  let low=Infinity,high=-Infinity
  for(const tri of tris)for(const p of tri){low=min(low,p[1]);high=max(high,p[1])}
  for(const [p,q,u] of tris){
    const a=sub(q,p),b=sub(u,p),n=unit(cross(a,b))
    const norm=v=>[v[0],4*(v[1]-low)/(high-low)+.121,v[2]]
    const direction=rock(...p.map((v,k)=>v+.01*n[k]))>rock(...p.map((v,k)=>v-.01*n[k]))
    const c=abs(p[2])<.29?0x8b8171:p[1]<.51?0x948575:0xc0b6a5
    g.triangle(norm(p),norm(direction?q:u),norm(direction?u:q),c)
  }
}
function turtle(g){
  taihu(g)
  g.box(0,.067,0,5.71,.134,3.54,0x4b4633)
  // Low groundcover and bamboo framing the pierced upright rock.
  for(let i=0;i<85;i++){
    const x=(hash(i*87)-.5)*5.35,z=.62+.94*hash(i*21+3)
    knob(g,x,.213,z,.16,.092+.076*hash(i),.15,i%4===0?0x686231:0x94454a,5,.66)
  }
  for(const s of pair)for(let i=0;i<8;i++){
    const x=s*(1.46+hash(i*27+s)*1.13),Y=2.41+1.23*hash(i*52+s),z=1.38*(hash(i*4+17)-.5)
    g.pillar(x,z,.11,Y,.034,0x746637,.027,6)
    for(let j=0;j<10;j++){
      const a=j*2.73+i,y=.34+Y*(j+1)*.082
      const b=[x+.51*sin(a),y+.19,z+.51*cos(a)]
      sweep(g,[[x,y,z,.016],[...b,.006]],0x627329,4)
      for(let k=-2;k<=2;k++){
        const t=a+k*.57,px=.051*cos(t),pz=-.051*sin(t),h=.298+.145*hash(i*45+j)
        g.quad(b,[b[0]+px+.137*sin(t),b[1]+.053,b[2]+pz+.137*cos(t)],
          [b[0]+h*sin(t),b[1]-.228,b[2]+h*cos(t)],
          [b[0]-px+.109*sin(t),b[1]+.068,b[2]-pz+.109*cos(t)],k%2?0x586d39:0x627846)
      }
    }
  }
}

function barge(g){
  const hull=0x6e3226,rail=0xa4472a,deck=0xb38453,shade=0xdf9f29
  // The bow and stern curve into a narrower immersed waterline.
  const width=t=>1.44-.704*abs(t)**5
  const pt=(k,s,t)=>{
    const u=k/9
    return [u*(4.79+.38*t),.035+t*(.616+.11*u**6),s*width(u)*(.76+.24*t)]
  }
  for(let i=-9;i<9;i++){
    for(const s of pair){
      for(const [a,b,c]of[[0,.28,0x432b26],[.28,.79,hull],[.79,.87,0xcf7840],[.87,1,hull]])
        g.quad(pt(i,s,a),pt(i+1,s,a),pt(i+1,s,b),pt(i,s,b),c)
    }
    g.quad(pt(i,1,1),pt(i+1,1,1),pt(i+1,-1,1),pt(i,-1,1),deck)
  }
  for(const s of pair){
    g.quad(pt(s*9,-1,0),pt(s*9,1,0),pt(s*9,1,1),pt(s*9,-1,1),hull)
    g.local(0,0,s>0?0:PI,()=>{
      for(let i=-2;i<=2;i++){
        g.box(i*1.64,1.588,1.21,.099,1.95,.105,rail)
        g.box(i*1.64,2.427,1.207,.192,.15,.222,BRASS)
      }
      g.box(0,1.012,1.21,6.64,.657,.089,hull)
      g.box(0,1.322,1.213,6.76,.083,.149,rail)
      for(let i=-2;i<2;i++){
        const x=i*1.64+.82
        g.panel(x,1.021,1.263,1.45,.414,0x913f2d)
        for(const t of pair)g.box(x+t*.593,1.025,1.269,.027,.368,.022,GOLD)
        for(const h of [.845,1.202])g.box(x,h,1.269,1.213,.022,.022,GOLD)
        for(const t of pair){
          g.box(x+.59*t,2.307,1.211,.044,.296,.039,rail)
          g.box(x+.526*t,2.16,1.212,.166,.032,.04,rail)
        }
        g.box(x,2.289,1.215,1.59,.031,.038,rail)
        g.box(x,2.499,1.214,1.59,.09,.134,rail)
      }
      for(let i=-3;i<=3;i++){
        g.box(i*.904,.912,.635,.639,.52,.647,0x6b442d)
        g.box(i*.904,1.178,.635,.641,.069,.669,0xa04e31)
        g.box(i*.904+.345,1.417,.635,.084,.579,.64,0x8a462f)
      }
      g.local(4.49,0,PI/2,()=>balustrade(g,1.83,.711,.12,3))
      // Hanging fenders, a lifebuoy and a coiled rope.
      for(const x of [-3.16,2.99])disc(g,x,1.423,.256,.612,.099,INK,8)
      const ring=[]
      for(let j=0;j<=20;j++)ring.push([-2.52+.264*cos(j*TAU/20),1.397+.264*sin(j*TAU/20),1.334,.051])
      sweep(g,ring,0xe36732,7)
      for(let j=0;j<4;j++)knob(g,-2.52+.264*cos(j*PI/2),1.397+.264*sin(j*PI/2),1.334,.06,.06,.06,WHITE,7)
    })
  }
  // Yellow fabric roof, with a slight sag and a lit fascia.
  for(const s of pair){
    for(let j=0;j<5;j++){
      const p=(k,i)=>[s*k*4.081,2.805-.209*(i/5)**1.47,s*1.657*i/5]
      g.quad(p(-1,j),p(1,j),p(1,j+1),p(-1,j+1),shade)
    }
    g.box(0,2.574,1.63*s,8.24,.186,.103,0xc68823)
    g.box(0,2.527,1.685*s,8.19,.053,.047,0xebd997,GLOW)
    g.box(4.052*s,2.569,0,.093,.186,3.35,shade)
    g.triangle([4.052*s,2.594,-1.651],[4.052*s,2.809,0],[4.052*s,2.594,1.651],shade)
  }
  g.box(0,2.816,0,8.177,.058,.116,0xe2b255)
}
function landing(g){
  // The bank has a 64 degree bearing to the east in local X. +Z is water.
  g.box(0,.237,-.49,13.26,.376,2.95,0x837b6c)
  for(let i=0;i<54;i++)g.box((i-26.5)*.249,.477,-.49,.237,.119,3.018,i%3?0xa87f55:0x97714e)
  for(const s of pair){
    for(const z of [-1.62,.74])for(const X of [1,3.71,6.3]){
      disc(g,s*X,z,0,.676,.159,0x584b3a,8)
      disc(g,s*X,z,.65,.11,.185,0x675c4f,8)
    }
    g.local(s*4.1,-1.74,0,()=>balustrade(g,4.87,.526,0,5))
    g.local(s*6.48,-.49,s*PI/2,()=>balustrade(g,2.64,.526,0,3))
    g.box(s*2.2,1.72,-1.51,.111,2.66,.102,WOOD)
  }
  g.local(0,-2.01,PI,()=>blockSteps(g,0,0,3.49,.522,4,.28))
  g.box(0,3.16,-1.51,5.04,.163,.544,INK)
  sign(g,5,2.739,-1.45,4.57,.738)
  g.local(0,-1.523,PI,()=>sign(g,5,2.739,.03,4.57,.738))
  g.local(-.13,3.027,0,()=>barge(g))
  for(const s of pair)sweep(g,[[s*5.95,.792,.81,.018],[s*5.36,.521,1.483,.018],
    [s*4.39,.741,2.261,.017]],0x594534,5)
}

export const memorials={
  memorial556:{
    poi:556,label:"影壁",x:-123.7,z:138.3,angle:-2.88*rad,height:5.96,
    regions:[[-5.32,-0.8,5.32,0.8]],remove:[1426333078],view:[-123.7,138.3,2.72,12.8,8,168],
    description:"府学文庙门前的万仞宫墙，北面有圆形砖雕，墙顶覆盖黄色琉璃瓦。",
    evidence:"按建筑资料取墙身长 9.72 米、厚 0.94 米，总高约 5.96 米。照片核对红色墙心、灰砖包边与圆形纹饰，砖雕细纹简化。",
    osm:"way/1426333078",photos:["https://k.sina.com.cn/article_6429303744_17f3763c0001002qne.html"],
    sources:["https://mt.sohu.com/20170220/n481163829.shtml"],build:screenWall
  },
  memorial561:{
    poi:561,label:"百花亭",x:532.79,z:-321.46,angle:5.6*rad,height:5.89364,
    regions:[[-3.33,-3.4,3.33,3.4]],remove:[],view:[532.79,-321.46,2.46,11.67,14,22],
    description:"大明湖东南部、七桥风月南面的休憩点，三条步道在此相会。",
    evidence:"地图可确认位置和遮蔽设施。未查到能与此节点相互印证的独立照片。沿三条来路设置开口，六角屋盖、花盆、色彩与尺度均为推定。",
    osm:"node/2001529125",photos:[],
    sources:["https://mapcarta.com/zh/N2001529125"],build:flowerPavilion
  },
  memorial566:{
    poi:566,label:"问山亭",x:74.53,z:-121.36,angle:0.95*rad,height:5.802,
    regions:[[-3.78,-2.67,3.78,2.58]],remove:[],view:[74.53,-121.36,2.63,12.1,10,15],
    description:"百花洲东侧水院的临水小亭，开敞一面向南，平台伸入池中。",
    evidence:"百花洲组图可见临水灰瓦长亭、石柱和红木栏。位置与矩形水池相符，图中未辨认出亭名。按此对照估计柱距和进深。",
    osm:"node/5512952638",photos:["https://k.sina.com.cn/article_6569830190_18797a72e00100rn9j.html?cre=tianyi&loc=5&mod=pcpager_focus&r=9&rfunc=100&tj=none&tr=9"],
    sources:["https://jinan.dzwww.com/ztzh/jnmfc/zmbhz/201712/t20171227_16308837.htm"],build:wenshan
  },
  memorial568:{
    poi:568,label:"曲水亭",x:-46.49,z:-36.28,angle:76*rad,height:5.93264,
    regions:[[-2.64,-2.64,2.64,2.64]],remove:[],view:[-46.49,-36.28,2.43,11.24,9,65],
    description:"百花洲南端的曲水亭。这里展示 2003 年修建、此后翻修过的六角凉亭式样。",
    evidence:"旧照可辨曲水亭横匾、木格和灰瓦。2024 年报道确认原亭拆除并计划按原样重建，未核实重建后的式样和尺寸。",
    osm:"node/5512952643",photos:["https://www.dzwww.com/xinwen/xinwenzhuanti/jnby/tpbd/200611/t20061119_1876429.htm"],
    sources:["https://www.mj.org.cn/yzsd/201911/t20191126_136921.htm","https://py.hangzhou.com.cn/content/2024-08/13/content_8772974.htm"],build:qushuiPavilion
  },
  memorial569:{
    poi:569,label:"苍碧亭",x:-210.76,z:-232.85,angle:-13*rad,height:6.22764,
    regions:[[-2.86,-2.21,2.86,4.24]],remove:[],view:[-210.76,-232.85,2.61,14.14,12,-32],
    description:"遐园朝爽台上的单檐方亭。木檐下设方柱、石桌和石砌高台。",
    evidence:"实景核对石柱、灰瓦、平台和进亭石阶。台下山石轮廓、柱联与屋面尺寸为估计。",
    osm:"node/5530539276",photos:["https://www.huitu.com/photo/show/20251022/165154454205.html"],
    sources:["https://jinan.dzwww.com/qcxw/201901/t20190124_16793936.htm","https://news.e23.cn/jnnews/2022-07-09/2022070900071.html"],build:cangbi
  },
  memorial570:{
    poi:570,label:"主席诗词影壁",x:-732.63,z:-340.95,angle:-1*rad,height:3.4,
    regions:[[-5.64,-0.95,5.64,2.46]],remove:[],view:[-732.63,-340.95,1.74,12.23,10,10],
    description:"大明湖西南门内的黑色大理石影壁，题刻为《采桑子·重阳》。",
    evidence:"《大明湖风景名胜区总体规划》征求意见稿载高 3.40 米、宽 10.20 米。按照片布置金色竖行与低矮绿篱，字迹用装饰笔画概括，未复刻原手书。",
    osm:"node/5533635695",photos:["https://www.meipian.cn/21gutb32"],
    sources:["https://www.jinan.gov.cn/attach/0/dcf346415ea04656a2c56cade11bc786.pdf#page=197","https://shandong-chorography.org/database/c11/section/5/article/38/"],build:poetry
  },
  memorial572:{
    poi:572,label:"明湖宝鼎",x:74.63,z:-832.86,angle:-0.5*rad,height:3.024805,
    regions:[[-7.8,-7.45,7.8,7.45]],remove:[],view:[74.63,-832.86,1.83,5.81,11,17],
    description:"大明湖北门内的明湖宝鼎，立在石台上。圆腹两侧是方耳，下接兽面纹足。",
    evidence:"近照可辨双耳、鼎腹纹带和三足。按游记估计鼎高约 2.3 米、口径约 1.5 米。铸文作浅浮雕肌理，石台范围参考底图估算。",
    osm:"node/5533635961",photos:["https://www.meipian.cn/5b9v4ahq"],
    sources:["https://t.sdnews.com.cn/tbch/sd10dly/qcjn/txdyq/baotuquan/"],build:ding
  },
  memorial573:{
    poi:573,label:"闹春亭",x:-504.72,z:-293.52,angle:-6*rad,height:5.77164,
    regions:[[-3.41,-3.56,3.41,3.19]],remove:[],view:[-504.72,-293.52,2.57,12.25,13,-19],
    description:"大明湖南岸步道边的休憩亭，北侧靠近花木，南面朝向园路。",
    evidence:"采用地图标注的亭址，未找到可独立核验的实景照片。四柱亭、坐栏、灰瓦和山石皆按邻近园亭推定。",
    osm:"node/5693158947",photos:[],
    sources:[],build:naochun
  },
  memorial586:{
    poi:586,label:"老东门码头",x:1076.91,z:-342.25,angle:64.2*rad,height:3.2415,
    regions:[[-6.83,-3.18,6.83,1.15],[-5.39,1,5.35,4.86]],remove:[],view:[1078.11,-341.71,1.37,15.72,18,96],
    description:"东护城河老东门一带的水上停靠点。低平台与画舫顺河岸展开。",
    evidence:"码头位置和岸线取自地图。护城河照片用于核对黄篷和船身色彩，未确认是本泊位。船数、栏杆、牌匾与平台为推定，未标示营业状态。",
    osm:"node/5724607905",photos:["https://www.uninf.com/html/trip/20250602/4BFO%3D825080.shtml"],
    sources:["https://sd.sina.cn/news/2020-08-21/detail-iivhuipn9901857.d.html"],build:landing
  },
  memorial593:{
    poi:593,label:"渊默亭",x:-887.96,z:514.67,angle:-6.5*rad,height:6.83564,
    regions:[[-2.78,-4.61,2.78,2.52]],remove:[],view:[-887.96,514.67,3.17,12.08,11,12],
    description:"五龙潭北岸假山上的渊默亭，从北侧步道入亭，南面临潭。",
    evidence:"地方志载有临潭假山与小亭。照片只核对假山石色和周围水面，亭身、台阶和檐角为推定。",
    osm:"node/5829768625",photos:["https://www.trip.com/moments/detail/jinan-128-138622276/"],
    sources:["https://shandong-chorography.org/database/b1/section/4/article/24/"],build:yuanmo
  },
  memorial594:{
    poi:594,label:"静观亭",x:-870.71,z:489.47,angle:-14*rad,height:5.52764,
    regions:[[-3.01,-3.05,3.01,3.1]],remove:[],view:[-870.71,489.47,2.35,10.56,9,-25],
    description:"五龙潭东北隅林中的静观亭，由淡咖啡色花岗石构成，设六柱、坐栏和宝顶。",
    evidence:"柱数、材质、挑檐和坐栏依据地方志，紫藤参考游记。照片仅核对园内紫藤与石景，亭身比例、朝向和柱刻推定。",
    osm:"node/5829768632",photos:["https://jinan.dzwww.com/qcxw/202604/t20260418_17647473.htm"],
    sources:["https://shandong-chorography.org/database/b1/section/5/article/8/","https://post.smzdm.com/p/ag87dwo7/"],build:jingguan
  },
  memorial596:{
    poi:596,label:"和平龙",x:-924.87,z:455.03,angle:91*rad,height:3.419215,
    regions:[[-1.59,-1.59,1.59,1.59]],remove:[],view:[-924.87,455.03,1.67,6.72,9,101],
    description:"五龙潭公园池中的和平龙。石质圆盘向下收窄，龙身立于莲瓣座上。",
    evidence:"照片核对喇叭形基座、莲瓣、竖起的鳞身与侧鳍。总高、头部及池中朝向为估计。",
    osm:"node/5883450275",photos:["https://chinatripplaybook.com/jinan/attractions/five-dragon-pool/","https://www.meipian.cn/5hhvtckb"],
    sources:["https://www.sohu.com/a/421359845_120736335"],build:peaceDragon
  },
  memorial603:{
    poi:603,label:"龟石",x:-687.54,z:1005.2,angle:84*rad,height:4.121,
    regions:[[-3.32,-1.99,3.32,2.15]],remove:[],view:[-687.54,1005.2,2.01,8.36,9,79],
    description:"趵突泉东门内的龟石，竹丛中可见贯穿石身的孔洞和曲折石脊。",
    evidence:"按现场说明牌转述取石高约 4 米。照片核对狭长形态、孔洞和竹丛位置，背面与孔道进深用三维曲面推定。",
    osm:"node/6245993900",photos:["https://www.hsdyfzxyh.com/mobi/home/news_xq.asp?RsID=419&TypeId=3"],
    sources:["https://shandong-chorography.org/database/d1/section/4/article/171/"],build:turtle
  },
}
