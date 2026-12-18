// Daming Lake. Units in metres in the city frame, with a common local axis
// shared by the Lixia Pavilion, Mingshi Hall and the southern landing.
const {PI,sin,cos,atan2,hypot,abs,round,ceil,min,max}=Math
const tau=PI*2,pair=[-1,1]
const WHITE=0xffffff,STONE=0xb6aa98,SILL=0xd0c8b6,PALE=0xeae2d3,BRICK=0x8c8885
const TIMBER=0x653224,POST=0x9f2821,INK=0x353030,JADE=0x27695c,GOLD=0xc59244
const CLAY=0x777673,END=0x514e4c,WOOD=0x6b3829,OAK=0x4b3126
const hash=k=>{const h=sin(k*694.753+31.18)*47915.43;return h-Math.floor(h)}
const cache=[]
export function lakeParkAtlas(source,night){
  if(!source)return null
  const key=+night
  if(cache[key])return cache[key]
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=source.image.width
  const c=canvas.getContext('2d')
  c.drawImage(source.image,0,0)
  c.scale(canvas.width/2048,canvas.width/2048)
  const font=n=>'bold '+n+'px "Kaiti SC",STKaiti,KaiTi,serif'
  function cell(i,bg,fn){
    c.save();c.translate(i%4*512,(i>>2)*512)
    c.beginPath();c.rect(0,0,512,512);c.clip()
    c.textAlign='center';c.textBaseline='middle'
    c.fillStyle=bg;c.fillRect(0,0,512,512)
    fn();c.restore()
  }
  // Timber reserves these sign cells individually per batch.
  cell(8,night?'#0c0704':'#30221b',()=>{
    ;['軒士名','閣湖臨','廳茗品香藕','亭古右海'].forEach((title,i)=>{
      const y=8+i*124
      c.fillStyle=night?'#1a0b04':i===3?'#842119':'#2e3027'
      c.fillRect(10,y+1,492,120)
      c.strokeStyle=night?'#86521e':'#c6a05e'
      c.lineWidth=3;c.strokeRect(19,y+7,474,110)
      c.lineWidth=1.25;c.strokeRect(24,y+12,464,100)
      c.fillStyle=night?'#e59741':'#e9ce91';c.font=font(i===2?76:81)
      Array.from(title).forEach((t,k)=>c.fillText(t,256+(k-(title.length-1)/2)*(i===2?85:111),y+65))
    })
  })
  cell(9,night?'#080803':'#28584e',()=>{
    const titles=['海右此亭古','濟南名士多','楊柳春風萬方極樂','芙蕖秋月一片大明']
    titles.forEach((title,i)=>{
      const x=8+124*i
      const a=title.length
      c.strokeStyle=night?'#6a4215':'#ceb96c'
      c.lineWidth=4;c.strokeRect(x+14,14,96,484)
      c.fillStyle=night?'#cd8737':'#f0d393';c.font=font(a===5?65:50)
      Array.from(title).forEach((t,k)=>c.fillText(t,x+62,256+(k-(a-1)/2)*437/a))
    })
  })
  cell(10,night?'#110d07':'#c6bca7',()=>{
    for(let i=0;i<19500;i++){
      c.fillStyle=i%2?'#47423413':'#ffeecc21';c.fillRect(hash(i)*512,hash(85+i)*512,2.4,2)
    }
    c.scale(1,2.39)
    c.fillStyle=night?'#251e0b':'#27685e';c.font=font(119)
    Array.from('亭下歷').forEach((t,i)=>c.fillText(t,256+(i-1)*146,112))
  })
  cell(11,night?'#0b0806':'#523629',()=>{
    for(let i=0;i<4;i++){
      const x=i*128
      const gl=c.createLinearGradient(0,15,0,510)
      gl.addColorStop(0,night?'#d99c5d':'#659197')
      gl.addColorStop(.43,night?'#e5b36c':'#37565e')
      gl.addColorStop(1,night?'#754329':'#242d30')
      c.fillStyle=gl;c.fillRect(x+7,8,114,495)
      c.strokeStyle=night?'#1e0f05':'#70412d';c.lineWidth=6
      c.strokeRect(x+16,24,96,464)
      c.strokeRect(x+28,51,72,410)
      for(const y of [82,393])c.strokeRect(x+17,y,93,31)
    }
  })
  // Inset floral paintings on the gate lintel.
  cell(12,night?'#271509':'#dfccb1',()=>{
    for(let i=0;i<3;i++){
      const x=i*164+13
      c.lineWidth=5;c.strokeStyle=night?'#120b07':'#724a36'
      c.strokeRect(x,27,159,458)
      c.save();c.translate(x+16,414);c.scale(1,2.54)
      for(let j=0;j<11;j++){
        c.beginPath();c.moveTo(0,0);c.lineTo(35,-28)
        c.lineTo(54+j*6,-41-j*8);c.lineWidth=j?1.4:3;c.stroke()
        for(let k=0;k<4;k++){
          c.beginPath();c.ellipse(55+j*6+6*sin(k*1.57),-41-j*8+5*cos(k*1.57),6,4,k,0,tau)
          c.fillStyle=night?'#512d15':j%3?'#ac6e58':'#89604a';c.fill()
        }
      }
      c.restore()
    }
  })
  const tex=new source.constructor(canvas)
  tex.colorSpace=source.colorSpace;tex.anisotropy=4
  return cache[key]=tex
}

function plaque(g,id,x,z,y,w,h){
  g.box(x,y,z,w+.096,h+.088,.129,WOOD)
  g.quad([x-w/2,y-h/2,z+.068],[x+w/2,y-h/2,z+.068],
    [x+w/2,y+h/2,z+.068],[x-w/2,y+h/2,z+.068],WHITE,8,0,.75-id*.25,1,1-id*.25)
}
function verse(g,id,x,y,z,w,h){
  g.box(x,y,z,w+.023,h+.045,.041,WOOD)
  g.quad([x-w/2,y-h/2,z+.026],[x+w/2,y-h/2,z+.026],
    [x+w/2,y+h/2,z+.026],[x-w/2,y+h/2,z+.026],WHITE,9,id/4,0,(id+1)/4,1)
}
// Narrow solid beam between two points. Use a second frame to avoid
// singularities for upright members and retain a consistent end section.
function rod(g,p,q,w,c,tex=0){
  const [x,y,z]=p,dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,L=hypot(dx,dy,dz)
  if(L<.001)return
  const a=atan2(dx,dz),sa=sin(a),ca=cos(a),r=w/2,t=hypot(dx,dz)/L
  const face=(P,i)=>{
    const u=i<2?r:-r,v=i===0||i===3?r:-r
    return [P[0]+ca*u-sa*dy/L*v,P[1]+t*v,P[2]-sa*u-ca*dy/L*v]
  }
  for(let i=0;i<4;i++){
    const j=(i+1)%4
    g.quad(face(p,i),face(q,i),face(q,j),face(p,j),c,tex)
  }
}
function path(g,pts,w,c,tex=0){
  for(let i=1;i<pts.length;i++)rod(g,pts[i-1],pts[i],w,c,tex)
}
function between(g,x,z,X,Z,fn){
  const d=hypot(X-x,Z-z)
  g.local((x+X)/2,(z+Z)/2,atan2(z-Z,X-x),()=>fn(d))
}
function steps(g,x,z,w,y,n,d=.315){
  for(let i=0;i<n;i++){
    const h=y*(n-i)/n
    g.box(x,h/2,z+d*(i+.5),w,h,d-.006,STONE)
    g.box(x,h-.029,z+d*(i+.5),w+.063,.061,d+.009,SILL)
  }
}
function lantern(g,x,y,z,s=.25,gold=false){
  const c=gold?0xe4a749:0xc53117,t=gold?13:14
  g.pillar(x,z,y+1.22*s,s*.92,.021,INK)
  g.pillar(x,z,y+s, .36*s,.6*s,GOLD,.43*s)
  g.pillar(x,z,y+.73*s,.36*s,s,c,.59*s,10,t)
  g.pillar(x,z,y-.76*s,1.5*s,s,c,s,10,t)
  g.pillar(x,z,y-1.06*s,.31*s,.58*s,c,s,10,t)
  g.pillar(x,z,y-1.31*s,.25*s,.56*s,GOLD)
  g.pillar(x,z,y-1.99*s,.68*s,.175*s,GOLD,.085*s)
}
function post(g,x,z,y,H,r=.143){
  g.pillar(x,z,y,.124,r*1.27,BRICK,r*1.38,10)
  g.pillar(x,z,y+.124,.098,r*1.38,SILL,r*1.044,10)
  g.pillar(x,z,y+.222,H-y-.22,r,POST,r*.944,12)
  g.pillar(x,z,H-.34,.068,r*1.116,GOLD)
  g.pillar(x,z,H-.276,.241,r*1.156,JADE)
}
function beam(g,x,z,y,w,small=false){
  const h=small?.276:.486
  g.box(x,y,z,w,h,.226,TIMBER)
  g.panel(x,y,z+.116,w-.078,h-.092,WHITE,4)
  for(const s of pair)g.box(x,y+s*h/2,z,w+.011,.047,.245,s<0?POST:JADE)
  for(const s of pair){
    g.box(x+s*(w/2-.201),y-h/2-.124,z,.318,.215,.143,JADE,0,.664,.152)
    g.box(x+s*(w/2-.305),y-h/2-.046,z,.686,.075,.177,0x378878)
  }
}
// Bent roof pitches and gable fillets, with a lower lifted strip of pan tiles.
function gable(g,y,w,d,h,lift=.09,rolled=false){
  const W=w/2,D=d/2,M=max(5,round(w/1.12)),N=7
  for(const s of pair)g.local(0,0,s===1?0:PI,()=>{
    const point=(t,u,dy=0)=>{
      const pitch=rolled?t*t*(2.25-1.25*t):t*(.386+.614*t)
      return [u*W,y+dy+pitch*h+lift*abs(u)**5*(1-t)**2,D*(1-t)]
    }
    for(let i=0;i<M;i++){
      const a=2*i/M-1,b=2*(i+1)/M-1
      for(let j=0;j<N;j++){
        const t=j/N,k=(j+1)/N
        g.quad(point(t,a),point(t,b),point(k,b),point(k,a),CLAY,1,(i%4)/4,t,(1+i%4)/4,k)
      }
      g.quad(point(0,a,-.155),point(0,b,-.155),point(0,b),point(0,a),WHITE,15,i%4/4,0,(1+i%4)/4,1)
      g.quad(point(0,a,-.385),point(0,b,-.385),point(0,b,-.157),point(0,a,-.157),WHITE,5,i%3/3,0,(1+i%3)/3,1)
      g.quad(point(0,b,-.39),point(0,a,-.39),point(.7,a,-h*.57-.34),point(.7,b,-h*.57-.34),OAK)
    }
    for(let i=0;i<N;i++){
      const t=i/N,k=(i+1)/N,p=point(t,1),q=point(k,1)
      g.quad([W,y-.404,p[2]],[W,y-.404,q[2]],q,p,BRICK,2)
      rod(g,point(t,1,.061),point(k,1,.061),.148,END)
      g.quad([W,y-.401,-p[2]],[W,p[1],-p[2]],[W,q[1],-q[2]],[W,y-.401,-q[2]],BRICK,2)
      const a=point(t,.999,.042),b=point(k,.999,.042)
      rod(g,[W,a[1],-a[2]],[W,b[1],-b[2]],.149,END)
    }
    if(!rolled){
      const p=[W,y+h+.25,0]
      path(g,[[W-.38,y+h+.079,0],p,[W+.064,y+h+.544,0],[W-.06,y+h+.645,0]],.164,END)
      for(let i=0;i<3;i++){
        const [x,Y,z]=point(.081+i*.123,1,.106)
        g.box(x,Y+.109,z,.113,.211,.196,END,0,.095,.129)
        g.box(x,Y+.21,z+.053,.136,.085,.134,END)
      }
    }
  })
  if(!rolled){
    g.box(0,y+h+.087,0,w+.038,.231,.227,END)
    g.box(0,y+h+.19,0,w,.049,.277,0x77746e)
  }
  g.box(0,y-.467,0,w-.32,.178,d-.67,OAK)
}
// Red balustrade, seats and angled backrests in a sheltered bay.
function seat(g,x,z,y,w){
  g.box(x,y+.429,z,w,.104,.477,TIMBER)
  g.box(x,y+.902,z+.27,w,.09,.081,TIMBER)
  g.box(x,y+.541,z+.158,w,.068,.075,TIMBER)
  const n=ceil(w/.195)
  for(let i=0;i<n;i++){
    const a=x-w/2+(i+.5)*w/n
    rod(g,[a,y+.5,z+.155],[a,y+.886,z+.27],.035,TIMBER)
    if(i%5===0)g.box(a,y+.194,z,.122,.389,.31,WOOD)
  }
}
function screen(g,x,z,y,w,h,door=false){
  const base=door?.081:.726
  g.box(x,y+base/2,z,w,base,.186,door?WOOD:BRICK,door?0:2)
  const hi=h-base-.139
  g.panel(x,y+base+hi/2,z+.028,w-.081,hi,WHITE,door?3:6)
  g.box(x,y+base,z,w+.025,.081,.183,TIMBER)
  g.box(x,y+h-.085,z,w,.213,.231,WOOD)
  for(let j=0;j<=4;j++)g.box(x-w/2+j*w/4,y+base+hi/2,z+.062,.061,hi,.107,TIMBER)
  g.box(x,y+h-.72,z+.088,w,.072,.132,TIMBER)
  if(door)for(const s of pair){
    g.pillar(x+s*.087,z+.164,y+1.238,.141,.034,GOLD)
    g.box(x+s*.087,y+1.305,z+.146,.097,.151,.029,0x573621)
  }
}
function mingshi(g){
  // Five principal bays, two lower end rooms and a reverse-facing annex.
  const y=.524,w=21.74,d=8.72,p=w/5
  g.box(0,.22,0,30.15,.44,9.507,BRICK,2)
  g.box(0,.483,0,30.281,.082,9.62,SILL,7)
  steps(g,0,4.81,5.17,y,3)
  g.box(0,2.569,-1.049,w,4.09,6.21,TIMBER)
  g.box(0,2.573,-4.198,w,4.1,.146,BRICK,2)
  for(let i=-2;i<=2;i++){
    const X=p*i
    screen(g,X,2.119,y,p-.022,4.122,i===0)
    beam(g,X,4.032,4.309,p)
    g.corbel(X,4.857,4.013,JADE,TIMBER,.46)
    if(i!==0){
      g.local(X,-4.312,PI,()=>screen(g,0,0,y,p-.15,3.589))
      g.box(X,.916,2.364,3.387,.13,.173,STONE)
    }
  }
  for(let i=0;i<6;i++){
    const x=p*(i-2.5)
    post(g,x,4.014,y,4.708,.174)
    g.corbel(x,4.816,4.023,JADE,TIMBER,.59)
    g.box(x,2.569,2.23,.217,4.093,.21,TIMBER)
    if(i===2||i===3)verse(g,i===3?2:3,x,2.473,4.197,.307,2.701)
  }
  plaque(g,0,0,4.373,4.107,2.767,.833)
  gable(g,5.308,w+.667,d+1.008,2.538,.168)
  for(const s of pair){
    g.local(s*12.929,0,.0,()=>{
      g.box(0,2.237,-.589,4.061,3.431,7.4,BRICK,2)
      screen(g,0,3.188,y,3.735,3.412)
      for(const k of pair)post(g,1.699*k,3.728,y,3.769,.142)
      beam(g,0,3.717,3.629,3.44,true)
      gable(g,4.38,4.207,9,1.728,.111)
    })
    g.box(s*w/2,2.541,-.033,.188,4.036,d,BRICK,2)
    g.box(s*10.925,.864,1.237,.324,.66,d*.622,PALE,2)
  }
  g.local(0,-11.62,PI,()=>{
    g.box(0,.184,0,11.6,.368,8.084,STONE,2)
    g.box(0,2.036,-.129,11.19,3.335,7.15,BRICK,2)
    for(let i=-1;i<=1;i++)screen(g,3.58*i,3.517,.368,3.49,3.301,!i)
    // Two rectangular skylights are clearly visible on the flat rear roof.
    g.box(0,3.757,0,11.594,.216,7.725,BRICK,2)
    for(const k of pair){
      g.box(0,3.985,k*3.73,11.924,.344,.802,END,1,10.758,.565)
      g.box(k*5.605,3.985,0,.702,.344,7.81,END,1,.472,6.737)
      g.box(k*2.878,3.927,0,2.815,.148,3.264,SILL)
      g.box(k*2.878,4.019,0,2.448,.064,2.781,0x7f9a9f)
      g.box(k*2.878,4.071,0,.073,.061,2.826,SILL)
    }
    steps(g,0,4.04,2.84,.369,2)
  })
}
function sideHall(g,w,d,bays,western){
  const y=.516,H=4.427
  g.box(0,.201,0,w,.402,d,BRICK,2)
  g.box(0,.459,0,w+.143,.114,d+.153,SILL,7)
  for(let face=0;face<4;face++){
    const W=face%2?d:w,D=face%2?w:d,door=!(face%2)
    const count=face%2?3:bays
    g.local(0,0,face*PI/2,()=>{
      const panel=(W-3.58)/count
      const front=D/2-.409
      for(let i=0;i<count;i++){
        const x=(i-(count-1)/2)*panel
        screen(g,x,D/2-1.794,y,panel-.02,3.63,door&&i===(count-1)/2)
        if(western){
          const a=x-panel/2
          g.box(a,2.39,D/2-1.793,.209,3.737,.209,TIMBER)
        }
      }
      const posts=western?5:count,span=(W-.818)/posts
      for(let i=0;i<posts;i++){
        const x=(i-(posts-1)/2)*span
        post(g,x-span/2,front,y,H,.156)
        beam(g,x,front,H-.244,span,true)
        g.corbel(x-span/2,H+.152,front,JADE,WOOD,.529)
        if(!door||i!==(posts-1)/2)seat(g,x,front-.139,y,span-.18)
        if(i===0||i===posts-1)lantern(g,x,3.487,front,.227,true)
      }
      if(door)steps(g,0,D/2+.08,3.08,y,3)
    })
  }
  g.box(0,H,0,w-1,.515,d-1,OAK)
  if(western){
    // The opposite slopes continue down to separate, turned-up end eaves.
    g.local(0,0,0,()=>g.roof(4.928,6.485,4.728,.677,CLAY,END,4,0,.584),(w+1.42)/12.97,(d+1.42)/12.97)
    gable(g,5.646,w*.835,d*.805,1.913,.099)
  }else{
    g.local(0,0,0,()=>g.roof(4.928,5.807,3.68,.835,CLAY,END,4,0,.613),(w+1.088)/11.614,(d+1.088)/11.614)
    gable(g,5.835,w*.709,d*.714,1.525,.067)
    g.local(-1.353,-2.784,PI/2,()=>gable(g,5.265,5.68,6.87,1.785,.188))
  }
  plaque(g,western?2:1,0,d/2-.206,3.958,western?2.772:2.473,.625)
}
function gateway(g){
  const y=.36
  g.box(0,.18,0,5.221,.36,3.779,STONE,2)
  steps(g,0,1.889,4.177,y,2)
  g.local(0,-1.889,PI,()=>steps(g,0,0,4.177,y,2))
  for(let i=0;i<=1;i++)g.local(0,0,i*PI,()=>{
    for(const s of pair){
      g.box(2.018*s,2.28,.79,.959,3.839,1.597,PALE,2)
      g.box(2.018*s,.804,.825,1.012,.887,1.629,BRICK,2)
      post(g,s*2.067,1.723,y,4.323,.168)
      g.box(s*1.548,2.16,1.683,.577,3.598,.244,0x64261d)
      verse(g,s>0?0:1,1.553*s,2.734,1.818,.334,1.472)
      for(const Y of [.519,1.604]){
        const h=Y<1?.957:.304
        g.box(s*1.552,Y+h/2,1.816,.344,h,.024,GOLD)
        g.box(s*1.552,Y+h/2,1.836,.305,h-.045,.028,0x4c261d)
      }
      g.corbel(s*1.764,4.686,1.707,JADE,WOOD,.671)
      g.box(1.378*s,2.041,1.22,.109,3.34,.498,TIMBER)
    }
    g.box(0,3.851,1.632,3.408,.562,.325,TIMBER)
    g.panel(0,3.889,1.799,3.334,.38,WHITE,12)
    for(const x of [-1.023,-.341,.341,1.023]){
      g.box(x,3.628,1.864,.157,.156,.245,GOLD)
      g.box(x,3.626,1.995,.122,.119,.026,TIMBER)
    }
    beam(g,0,1.69,4.363,4.465)
    if(!i)plaque(g,3,0,1.957,4.367,1.805,.432)
  })
  gable(g,4.992,5.941,4.721,1.531,.204)
  // The west arm is longer. Nine covered bays terminate at the side halls.
  for(const s of pair){
    const n=s<0?7:2,W=s<0?20.19:2.901
    g.local(s*(2.56+W/2),0,0,()=>{
      g.box(0,.129,0,W,.258,3.508,STONE,2)
      g.box(0,.299,0,W,.082,3.538,SILL,7)
      for(const k of pair)g.local(0,0,k>0?0:PI,()=>{
        for(let i=0;i<n;i++){
          const w=W/n,x=(i+.5)*w-W/2
          if(i>0||s<0)post(g,x-w/2,1.439,.34,3.959,.137)
          if(i===n-1&&s<0)post(g,x+w/2,1.439,.34,3.959,.137)
          beam(g,x,1.44,3.758,w)
          g.corbel(x-w/2,4.077,1.455,JADE,WOOD,.414)
          const westPass=s<0&&(k<0?i===1:i===5)
          if(!westPass&&!(k<0&&i===n-1))seat(g,x,1.34,.34,w-.138)
        }
      })
      gable(g,4.463,W+.137,4.064,.804,.039,true)
    })
  }
}
// A distinct stone tablet stands under a four-post canopy west of the gate.
function stele(g){
  g.box(0,.223,0,3.151,.446,2.784,STONE,2)
  g.box(0,.661,0,1.493,.431,.793,BRICK,2)
  g.box(0,1.887,0,1.178,2.02,.415,0x635e58)
  g.box(0,3.002,0,1.245,.225,.532,0x78736b,0,1.02,.415)
  for(let i=0;i<11;i++){
    const x=(i-5)*.079
    for(let k=0;k<18;k++)if(hash(k+17*i)>.14)
      g.panel(x,1.09+.09*k,.21,.036,.057,0x9b9487)
  }
  for(const s of pair){
    for(const k of pair)post(g,s*1.308,k*1.061,.446,3.571,.111)
    g.local(0,0,s>0?0:PI,()=>beam(g,0,1.061,3.506,2.754,true))
  }
  g.roof(4.154,1.872,.059,1.398,CLAY,END,4,0,.354)
  g.cap(5.552,.23,END)
}
function planter(g,x,z,r=1.046){
  g.pillar(x,z,.043,.22,r,0x886458,r*1.036,18)
  g.pillar(x,z,.263,.087,r*1.071,STONE,r*1.072,18)
  for(let i=0;i<16;i++){
    const a=i*tau/16
    g.triangle([x,.338,z],[x+r*cos(a),.337,z+r*sin(a)],[x+r*cos(a+tau/16),.337,z+r*sin(a+tau/16)],0x504331)
  }
  for(let i=0;i<36;i++){
    const a=i*2.4,b=hash(9.7*i)*.877*r,X=x+b*cos(a),Z=z+b*sin(a)
    const t=.511+hash(i)*.276
    for(const s of pair){
      g.triangle([X,.334,Z],[X+s*.183,t,Z-.13],[X-s*.116,t-.112,Z+.093],i%3?0x54663a:0x75983e)
    }
    if(i%3)g.box(X,t+.025,Z,.115,.11,.124,i%2?0xd79e30:0xb53d35,0,.155,.153)
  }
}
// Outline taken from two overhead views. The north-west corner has a
// distinct pink field of diagonally laid squares with a clipped inside edge.
function islandSurface(g){
  const ground=0xb2aaa2
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const x=-36.965+i*7.696+.04*j,z=-31.964+7.764*j-.23*i
    g.box(x,.009,z,7.714,.018,7.79,ground,7)
  }
  const pink=0xbd8a86,plain=0xd9cebf
  const point=(u,v,y)=>[-40.562+u,y,-35.03+v]
  const verts=[[0,0],[16,0],[16,3.8],[3.8,16],[0,16]]
  for(let j=1;j<4;j++)g.triangle(point(...verts[0],.029),point(...verts[j],.029),point(...verts[j+1],.029),plain)
  // Clip edge tiles against the five boundary lines in the paving plane.
  function trim(points,field){
    const out=[]
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length],f=field(...a),h=field(...b)
      if(f>0)out.push(a)
      if((f>0)!==(h>0))out.push(a.map((x,k)=>x+(b[k]-x)*f/(f-h)))
    }
    return out
  }
  for(let j=0;j<12;j++)for(let i=0;i<7;i++){
    const u=.866+j%2*1.411+i*2.822,v=.863+j*1.411
    let ring=[[u-1.174,v],[u,v-1.174],[u+1.174,v],[u,v+1.174]]
    for(const plane of [(a,b)=>a-.317,(a,b)=>b-.317,(a,b)=>15.68-a,(a,b)=>15.68-b,(a,b)=>19.417-a-b])
      ring=trim(ring,plane)
    for(let k=1;k<ring.length-1;k++)g.triangle(point(...ring[0],.034),point(...ring[k],.034),point(...ring[k+1],.034),pink)
  }
  // Pale bands and the two warm stripes leading through the gateway.
  for(const s of pair){
    g.box(1.354*s,.061,11.097,.488,.018,12.219,0xb28c75)
    g.box(1.768*s,.063,11.097,.123,.018,12.209,SILL)
  }
  g.box(0,.041,21.478,9.379,.03,4.992,SILL,7)
  g.box(0,.046,-10.194,9.429,.048,2.649,0xafa899,7)
  // Lozenge patches edged with smooth cut stone on the courtyard axis.
  for(const k of pair){
    for(let i=0;i<10;i++){
      const x=1.473*k,z=6.041+i*1.027
      g.quad([x-.122,.074,z],[x,.074,z+.305],[x+.122,.074,z],[x,.074,z-.305],0xd1aa89)
    }
  }
  // Crescent projection of the south embankment.
  const arc=t=>{
    const a=PI*t
    return [-12.947+6.078*cos(a),25.338+4.799*sin(a)]
  }
  for(let i=0;i<24;i++){
    const [x,z]=arc(i/24),[u,v]=arc((i+1)/24)
    g.triangle([x,.521,z],[u,.521,v],[-12.947,.521,25.34],SILL)
    g.quad([x,.023,z],[u,.023,v],[u,.52,v],[x,.52,z],BRICK,2)
    rod(g,[x,.535,z],[u,.535,v],.133,STONE)
    if(i%3===0)g.box(x,.955,z,.13,.861,.13,STONE)
    for(const y of [.83,1.28])rod(g,[x,y,z],[u,y,v],.081,SILL)
  }
  // Rectangular raised planting beds visible around the outer walks.
  for(const [x,z,w,d] of [[-17.53,-16.156,3.287,8.581],[-26.54,-7.997,5.19,2.738],
    [-33.588,18.703,2.783,7.599],[17.346,-20.65,3.457,18.292],[-9.46,-29.612,5.899,6.781],
    [11.734,-30.977,7.5,4.7],[-37.417,.33,3.228,29.465],[-17,22.382,5.947,1.773]]){
    g.box(x,.216,z,w,.432,d,BRICK,2)
    g.box(x,.472,z,w+.144,.094,d+.139,STONE)
    g.box(x,.553,z,w-.189,.091,d-.146,0x575836)
    for(let i=0;i<ceil(w*d*.582);i++){
      const X=x+(hash(i*2)-.5)*(w-.895),Z=z+(hash(i*3+7)-.5)*(d-.825)
      const h=.264+.403*hash(i+71),r=.451+.16*hash(i+17)
      const col=[0x456038,0x566e33,0x708443,0x68723a][i%4]
      g.pillar(X,Z,.554,h*.64,r*.792,col,r,6)
      g.pillar(X,Z,.554+h*.64,h*.36,r,col,.043,6)
    }
  }
  for(const [x,z,a]of[[-31.197,-1.291,PI/2],[-32.18,9.442,PI/2],[14.392,-5.767,-PI/2],[-13.27,10.21,0]]){
    g.local(x,z,a,()=>seat(g,0,0,.048,2.726))
  }
}
function island(g){
  g.local(1.013,-16.504,.012,()=>mingshi(g))
  g.local(-22.82,2.317,PI/2+.017,()=>sideHall(g,11.834,12.574,3,true))
  g.local(10.443,14.248,-PI/2+.03,()=>sideHall(g,13.952,9.214,5,false))
  g.local(0,18.421,0,()=>gateway(g))
  g.local(-5.84,21.099,.021,()=>stele(g))
  g.local(-25.59,18.41,.012,()=>{
    g.box(0,.169,0,6.148,.338,4.561,STONE,2)
    for(const s of pair)g.local(0,0,s===1?0:PI,()=>{
      for(let j=-1;j<=1;j++){
        post(g,2.722*j,1.959,.338,3.711,.139)
        if(j<1){
          beam(g,(j+.5)*2.722,1.959,3.573,2.718,true)
          seat(g,(j+.5)*2.722,1.858,.338,2.647)
        }
      }
    })
    gable(g,4.267,7.287,5.282,1.109,.297,true)
  })
  g.box(4.309,.282,21.097,2.721,.514,.541,STONE,2)
  for(const s of pair)g.box(4.309+s*.89,.196,21.097,.422,.382,.867,BRICK)
  g.box(4.309,.931,21.097,2.819,1.082,.48,SILL)
  g.panel(4.309,.934,21.344,2.778,1.047,WHITE,10)
  islandSurface(g)
  // Irregularly staggered stone joints around the octagonal pavilion.
  for(let j=-8;j<14;j++)for(let i=-5;i<6;i++){
    const x=i*1.816+(j%2)*.44,z=j*1.167
    if(x>5.24&&z>5.9)continue
    const c=[0xc4b49f,0xcbbca6,0xbdb3a7,0xc8b9a9][Math.floor(4*hash(i*147+j))]
    g.quad([x-.901,.048,z+.577],[x+.901,.048,z+.577],[x+.901,.048,z-.577],[x-.901,.048,z-.577],c)
  }
  for(const s of pair){
    for(const X of [5.652,6.131])g.box(X*s,.057,-.647,.21,.022,10.633,0x988775)
    planter(g,s*5.949,5.883,.773)
    planter(g,s*7.28,-7.855,.949)
    // Lower carved lines on the entrance pillars of the existing pavilion.
    for(let i=0;i<13;i++)for(let j=0;j<3;j++){
      const x=1.807*s+.017*cos(i*5+j),y=2.863-i*.168-j*.034
      g.panel(x,y,4.538,.049+.05*hash(i+j),.013,0xc69643)
    }
  }
  for(const s of pair){
    g.local(s*11.235,25.275,0,()=>g.rail(0,.081,0,14.509,STONE,true))
    g.local(s*3.88,24.916,PI/2,()=>g.rail(0,.099,0,2.316,STONE,true))
  }
  // Brass posts and loose mooring rings on the landing.
  for(const s of pair){
    g.pillar(s*3.485,29.268,.575,.254,.129,INK)
    g.pillar(s*3.485,29.268,.829,.045,.186,INK)
    const X=3.485*s
    path(g,[[X,.773,29.251],[X+.878,.646,29.823],[1.871+5.302*s,1.037,32.129]],.043,0xb99467)
    for(let i=0;i<9;i++)g.box(s*3.833,.376,24.398+i*.563,.212,.387,.514,BRICK)
  }
  g.box(0,.251,26.737,7.633,.502,5.683,STONE,2)
  g.box(0,.538,26.737,7.695,.071,5.717,SILL,7)
  steps(g,0,29.594,6.942,.578,3,.446)
  g.local(0,23.892,PI,()=>steps(g,0,0,6.087,.576,3,.405))
  // The outer walks follow the measured shoreline with a small inset.
  for(const [x,z,a,b] of [[-38.71,27.277,-4.197,26.047],[18.95,25.147,22.944,25.047],
    [22.99,25.08,20.35,-37.998],[20.34,-37.966,-41.72,-35.618],[-41.7,-35.65,-38.75,27.264]]){
    between(g,x,z,a,b,d=>{
      const n=ceil(d/2.4)
      for(let i=0;i<=n;i++){
        const X=(i/n-.5)*d
        g.box(X,.473,0,.193,.944,.193,SILL)
        g.box(X,.918,0,.216,.124,.216,STONE,0,.154,.159)
        if(i<n)for(const y of [.234,.627])g.box(X+d/n/2,y,0,d/n,.104,.095,STONE)
      }
    })
  }
}

// The hull flares away from the waterline. Windows, framing, seat backs,
// bollards and rubber fenders remain separate from the curved cabin roof.
function launch(g,kind){
  const shade=[0x609da8,0xc39037,0x507f76][kind],n=kind===1?6:5
  const point=(i,k,t)=>{
    const u=i/9
    return [(6.157+.558*t)*u,.085+t*(.756+.12*u**6),k*(1.871-.986*u**6)*(.748+.252*t)]
  }
  for(let i=-9;i<9;i++){
    for(const k of pair)for(const [a,b,c]of[[0,.42,0x51322d],[.42,.79,0x7e3e2b],[.79,.9,INK],[.9,1,0x804a36]])
      g.quad(point(i,k,a),point(i+1,k,a),point(i+1,k,b),point(i,k,b),c)
    g.quad(point(i,-1,1),point(i+1,-1,1),point(i+1,1,1),point(i,1,1),0x92664b)
  }
  for(const k of pair)g.local(0,0,k<0?PI:0,()=>{
    g.quad(point(9,-1,0),point(9,1,0),point(9,1,1),point(9,-1,1),TIMBER)
    const p=9.539/n
    g.box(0,1.151,1.543,9.541,.616,.121,0x844431)
    g.box(0,1.434,1.568,9.678,.103,.146,WOOD)
    g.box(0,2.821,1.555,9.703,.178,.164,0x743824)
    for(let i=0;i<n;i++){
      const x=(i+.5-n/2)*p
      g.box(x-p/2,1.911,1.561,.121,2.138,.186,TIMBER)
      if(kind!==1||i%2===0)g.panel(x,2.108,1.552,p-.112,1.304,WHITE,11)
      else{
        for(const s of pair)g.box(x+s*(p/2-.146),2.13,1.591,.074,1.217,.041,GOLD)
        g.box(x,2.606,1.573,p-.098,.066,.051,GOLD)
      }
      g.panel(x,1.137,1.606,p-.276,.301,0xb15d36)
      g.panel(x,1.137,1.611,p-.337,.255,0x783824)
      // Divide actual window leaves with small, separate transoms.
      if(kind!==1||i%2===0){
        g.box(x,2.121,1.569,.055,1.295,.069,WOOD)
        g.box(x,2.608,1.574,p-.166,.047,.089,WOOD)
        for(const s of pair)g.box(x+s*p*.237,1.564,1.584,.036,.128,.031,GOLD)
      }
      g.box(x,1.113,.941,1.078,.387,.631,0x794631)
      g.box(x+.419,1.509,.941,.118,.562,.596,0x75412a)
    }
    g.box(4.782,1.917,1.546,.169,2.15,.183,TIMBER)
    for(const i of [-4.56,4.442]){
      const pts=[]
      for(let j=0;j<=12;j++)pts.push([i+.376*cos(j*tau/12),.683+.365*sin(j*tau/12),1.819])
      path(g,pts,.124,0x27292a)
      for(let i=0;i<12;i++){
        const [x,y,z]=pts[i],a=i*tau/12
        rod(g,[x-.048*cos(a),y-.048*sin(a),z+.068],[x+.045*cos(a),y+.045*sin(a),z+.068],.026,0x3c3c3b)
      }
      rod(g,[i,1.255,1.555],[i,1.049,1.849],.057,0x9d8164)
    }
    // Narrow rail at bow and stern. The two safety rings face outwards.
    for(const s of pair){
      const x=s*5.408
      g.box(x,1.31,1.308,1.461,.063,.074,TIMBER)
      g.box(x,1.629,1.308,1.461,.083,.076,POST)
      g.box(x+s*.713,1.302,1.308,.092,.83,.097,WOOD)
      g.pillar(6.142*s,.739,.937,.229,.098,INK)
      g.pillar(6.142*s,.739,1.164,.046,.134,INK)
    }
    g.local(4.796,0,PI/2,()=>{
      for(const s of pair){
        const x=s*.956
        g.box(x,1.919,0,1.101,2.123,.135,WOOD)
        g.panel(x,2.129,.071,.989,1.298,WHITE,11)
        const pts=[]
        for(let i=0;i<=12;i++)pts.push([x+.346*cos(tau*i/12),1.334+.336*sin(tau*i/12),.237])
        path(g,pts,.107,0xe1873a)
      }
      g.box(0,2.768,0,1.101,.286,.153,TIMBER)
      for(const s of pair){
        g.box(s*1.483,1.986,.077,.196,1.889,.052,0xb99b6b)
        for(let i=0;i<7;i++)for(let j=0;j<3;j++)
          g.panel(s*1.483+.02*sin(i+j),1.158+i*.242+j*.044,.105,.117*abs(cos(i*2+j))+.012,.026,0x4a3121)
      }
      for(let j=0;j<9;j++)g.box(0,.959+j*.008,.38+j*.127,.769,.038,.111,0x865646)
    })
    // Main canopy, rolled edges and higher arched section at the ends.
    const roof=(x,t,dy=0)=>[x,3.289-.382*t*t+.096*(x/5.01)**6+dy,t*1.838]
    for(let i=0;i<24;i++){
      const x=(i/24-.5)*10.032,a=x+10.032/24
      for(let j=0;j<4;j++){
        const t=j/4,v=t+.25
        g.quad(roof(x,t),roof(a,t),roof(a,v),roof(x,v),shade)
      }
      rod(g,roof(x,0,.005),roof(x,1,.05),.017,shade)
    }
    g.box(0,2.887,1.824,10.112,.152,.081,shade)
    g.box(0,2.834,1.863,9.758,.032,.044,GOLD,13)
    for(let j=-6;j<6;j++){
      const P=t=>[5.01,3.585-.691*t*t,t*1.816]
      const a=P(j/6),b=P((j+1)/6)
      g.quad(a,b,[4.003,b[1]-.129,b[2]],[4.003,a[1]-.129,a[2]],shade)
      g.quad(a,b,[5.01,2.804,b[2]],[5.01,2.804,a[2]],TIMBER)
      rod(g,a,b,.106,shade)
    }
    // Slender grab rail and low portholes along the rocker panel.
    for(let i=0;i<6;i++){
      const x=(i-2.5)*1.411
      g.box(x,.801,1.787,.058,.069,.29,0x302c28)
      g.box(x,.967,1.792,.057,.319,.043,0x592f25)
    }
    g.box(0,1.091,1.786,7.203,.046,.061,0x753622)
    for(const x of [-4.541,4.541])lantern(g,x,2.413,1.784,.165,true)
  })
}
// Individual leaves use a folded surface, stems rise from the lake plane.
function lotusBed(g,x,z,rx,rz,count){
  for(let i=0;i<count;i++){
    const a=i*2.39996,r=Math.sqrt((i+.7)/count),X=x+rx*r*cos(a),Z=z+rz*r*sin(a)
    const Y=.209+hash(i+70)*.375,R=.272+.317*hash(i+74)
    const green=[0x467d4d,0x7d9a45,0x90a651,0x597f40,0x668e47][i%5]
    if(Y>.356)rod(g,[X+.028,.172,Z+.029],[X,Y,Z],.018,green)
    const p=t=>[X+R*cos(t),Y+.038+.072*sin(2*t+a),Z+R*sin(t)]
    for(let k=0;k<9;k++)g.triangle([X,Y,Z],p(.675*k),p(.675*(k+1)),green)
    if(i%9===0){
      const top=Y+.393
      rod(g,[X,.177,Z],[X+.187,top,Z+.09],.022,0x578345)
      for(let j=0;j<7;j++){
        const q=(t,r,h)=>[X+.187+r*cos(t),top+h,Z+.09+r*sin(t)]
        const b=tau*j/7
        g.quad(q(b,.018,0),q(b-.46,.119,.082),q(b,.167,.211),q(b+.46,.119,.082),j%2?0xe6809a:0xf4c6cb)
      }
      g.pillar(X+.187,Z+.09,top+.023,.111,.031,0xd69338,.063)
    }
  }
}
function wharf(g,w,d,moored,kind){
  const y=.966
  for(let i=0;i<ceil(d/.365);i++){
    const k=ceil(d/.365)
    g.box(0,y,(i+.5-k/2)*d/k,w,.049,d/k-.009,i%3?0x927356:0x99775a)
  }
  for(const s of pair){
    const x=s*(w/2-.18)
    for(let i=0;i<5;i++){
      const z=(i-2)*d/4.5
      g.pillar(x,z,y,.189,.113,INK,.112,10)
      g.pillar(x,z,y+.187,.049,.155,INK,.155,10)
    }
    const primary=s===moored
    if(!primary||d>32){
      for(let i=0;i<ceil(d/2.2);i++){
        if(i%6===0)continue
        const W=d/ceil(d/2.2),z=(i+.5)*W-d/2
        g.box(x,1.458,z,.086,1.001,.081,0x693928)
        for(const Y of [1.295,1.896])g.box(x,Y,z+.015,.092,.077,W+.027,TIMBER)
      }
    }
    if(primary){
      // A short gangway joins the pier and the open end of the cabin.
      const foot=d>32?-17:1.21
      const tip=foot+5.23
      for(let t=0;t<6;t++)g.box((w/2+.457)*s,.989,tip+(t-2.5)*.185,1.497,.032,.169,0x916647)
      const z=d>32?-17:1.21,u=(w/2+2.117)*s
      g.local(u,z,PI/2,()=>launch(g,kind))
      for(const k of pair)rod(g,[u+k*.687,.99,z+6.02*k],[x,1.113,z+k*7.17],.039,0xb89563)
      if(d>32)g.local(-u,z+15.939,-PI/2,()=>launch(g,1))
    }
  }
}
function docks(g){
  // Existing pier tops sit at 0.95 m. The coordinates follow the six
  // measured rings of the base map, with additions on four finger piers.
  g.local(-86.052,-262.974,.051,()=>wharf(g,8.711,62.394,1,0))
  g.local(-490.782,-716.04,.124,()=>wharf(g,3.486,21.947,1,1))
  g.local(-470.872,-717.95,.124,()=>wharf(g,3.451,21.87,-1,0))
  g.local(-453.489,-720.571,.103,()=>wharf(g,3.488,21.83,1,2))
  // A launch arriving beside the south steps, and two on open water.
  g.local(131.2245,-465.9704,.2,()=>{
    g.local(1.871,33.195,0,()=>launch(g,0))
    lotusBed(g,-29.258,32.677,10.712,4.068,175)
    lotusBed(g,-46.343,1.48,4.349,12.519,206)
    lotusBed(g,30.617,-14.717,5.428,11.723,155)
  })
  g.local(131.2245,-465.9704,.2,()=>{
    g.local(-50.137,-18.355,.041,()=>launch(g,0))
    g.local(-48.27,17.824,-.018,()=>launch(g,1))
    g.local(30.712,1.745,.043,()=>launch(g,2))
  })
  g.local(-196.826,-597.171,-.512,()=>launch(g,1))
  g.local(362.9,-636.97,.649,()=>launch(g,2))
  lotusBed(g,-513.927,-711.662,11.67,5.39,185)
  lotusBed(g,-425.359,-713.478,16.729,4.787,196)
  lotusBed(g,-62.631,-242.276,11.067,4.552,165)
}
function gardenLight(g,x,z){
  g.box(x,.177,z,.537,.354,.537,BRICK,2,.469,.469)
  g.pillar(x,z,.341,2.873,.089,0x40332a,.063,8)
  for(const y of [1.957,3.072])g.pillar(x,z,y,.092,.099,GOLD)
  for(const s of pair){
    const X=x+.437*s
    path(g,[[x,2.867,z],[x+.168*s,3.118,z],[X,3.133,z]],.078,OAK)
    g.box(X,3.412,z,.34,.542,.34,0xf6e4bd,13)
    for(const a of pair)for(const b of pair)g.box(X+a*.17,3.412,z+b*.17,.037,.56,.037,OAK)
    g.box(X,3.725,z,.559,.16,.559,OAK,0,.169,.169)
    g.pillar(X,z,3.807,.118,.069,GOLD,.025,6)
  }
}
function pine(g,x,z,h,i){
  g.pillar(x,z,.064,h*.773,.188,WOOD,.079,7)
  for(let j=0;j<5;j++){
    const p=h*(.136+j*.148),r=h*(.223-j*.026)
    for(let k=0;k<11;k++){
      const b=k*tau/11+i+1.38*j
      const pt=a=>[x+r*cos(a),p+.138*cos(6*a),z+r*sin(a)]
      g.triangle(pt(b),pt(b+tau/11),[x,p+h*.289,z],k%2?0x3d5837:0x415f3d)
      g.triangle(pt(b+tau/11),pt(b),[x,p-.023,z],0x354828)
    }
  }
}
function chaoranCourt(g){
  // The east approach is raised three steps between the two side gardens.
  const flag=(i,j,x,z,w,d,y)=>{
    const color=[0xd1bca2,0xd7c6b1,0xc6b7a4,0xddcbb2,0xd7c4aa][Math.floor(hash(i*415+j*31)*5)]
    g.quad([x+.009,y,z+.009],[x+w-.009,y,z+.009],[x+w-.009,y,z+d-.009],[x+.009,y,z+d-.009],color)
  }
  g.box(0,.208,44.203,45.148,.416,24.786,0x857b6e)
  for(let i=0;i<26;i++)for(let j=0;j<21;j++)flag(i,j,-22.56+i*1.735,31.83+j*1.179,1.735,1.179,.422)
  for(const k of pair){
    for(const x of [6.911,19.819])g.box(k*x,.429,44.21,.259,.017,24.792,0x928475)
    g.box(k*17.677,.465,29.159,15.187,.918,8.506,STONE,2)
    g.box(k*17.677,.971,29.159,15.352,.118,8.647,SILL,7)
    g.box(k*17.677,1.063,29.159,14.758,.114,8.111,0x687141)
    for(let i=0;i<6;i++)pine(g,k*(11.943+i*2.124),30.119,3.22+hash(k*85+i)*1.92,i)
    for(let i=0;i<4;i++){
      const z=37.528+i*5.378,x=k*20.987
      g.box(x,.557,z,2.738,.279,3.815,STONE,2)
      g.box(x,.721,z,2.404,.071,3.437,0x655331)
      pine(g,x,z,5.11+hash(6*i)*1.81,i)
      if(i%2===0)gardenLight(g,x-k*1.976,z+.486)
      else planter(g,x-k*2.294,z,.878)
    }
    // Balustrade and two lantern pairs flank the principal stair.
    g.local(k*15.79,25,PI/2,()=>g.rail(0,2.626,0,6.132,SILL,true))
    g.rail(k*12.807,2.618,28.404,6.894,SILL,true)
    for(const x of [10.12,15.322]){
      g.box(k*x,3.33,28.341,.518,1.361,.515,SILL)
      g.box(k*x,4.102,28.341,.664,.211,.654,BRICK)
      g.box(k*x,4.326,28.341,.431,.347,.431,SILL,0,.202,.202)
    }
    for(let i=0;i<7;i++){
      const x=k*(10.082+i*2.36)
      g.box(x,1.057,33.536,1.698,.056,.066,GOLD,13)
    }
  }
  steps(g,0,56.616,45.17,.425,3,.441)
  for(let i=0;i<16;i++)for(let j=0;j<13;j++)flag(i,j,-13.6+i*1.7,57.981+j*1.487,1.701,1.486,.056)
  for(const k of pair)for(let i=0;i<3;i++)gardenLight(g,k*14.093,60.549+7.144*i)
}
export function lakePark(g){
  g.local(131.224524654,-465.970363145,.2,()=>island(g))
  docks(g)
  g.local(635.396991105,-533.863099725,1.672796327,()=>chaoranCourt(g))
}
