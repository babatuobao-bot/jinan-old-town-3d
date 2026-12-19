// Fronts on the courtyard side of the former exhibition buildings.
// Local +z faces the lane. No extra buildings and no new map coordinates.
import {ringArea} from './geometry.js'
const {PI,sin,cos,hypot}=Math
const wood=0x67402b,dark=0x40291f,brass=0xd0a256,white=0xffffff,stone=0xa69f91,ink=0x393734

// Share one pair of small atlases, including all the exhibition fittings.
export function baihuaAtlas(source,night){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=source.image.width
 const c=canvas.getContext('2d')
 c.drawImage(source.image,0,0)
 c.scale(canvas.width/2048,canvas.width/2048)
 function cell(n,bg,fn){
  c.save();c.translate(n%4*512,Math.floor(n/4)*512)
  c.fillStyle=night?'black':bg;c.fillRect(0,0,512,512)
  if(!night||[10,12].includes(n))fn()
  c.restore()
 }
 cell(8,'#c3bbab',()=>{
  for(let j=0;j<16;j++)for(let i=-1;i<6;i++){
   const v=126+Math.floor(10*sin(i*39+j*13.03))
   c.fillStyle='rgb('+v+','+(v+1)+','+(v-1)+')'
   const x=i*86+(j%2)*43+1,y=32*j+1
   c.fillRect(x,y,84,30);c.fillStyle='#565751';c.fillRect(x,y,84,1.8)
  }
 })
 cell(9,'#43261c',()=>{
  c.font='bold 92px "Songti SC",serif';c.textAlign='center'
  for(let j=0;j<4;j++)for(let i=0;i<4;i++){
   c.fillStyle=['#976344','#825333','#b48152'][(i+2*j)%3]
   c.fillRect(11+124*i,11+124*j,117,117)
   c.fillStyle='#38251c';c.fillText('風花雪月春夏秋冬山水日星泉城濟南'[4*j+i],68+124*i,101+124*j)
  }
 })
 cell(10,'',()=>{
  const grad=c.createLinearGradient(0,0,64,512)
  ;(night?['#441d03','#ffb65a','#884419']:['#242829','#73868a','#43494a']).forEach((v,i)=>grad.addColorStop(.5*i,v))
  c.fillStyle=grad;c.fillRect(0,0,512,512)
  c.fillStyle=night?'#55200566':'#151c2055'
  for(let j=0;j<19;j++)c.fillRect(26*j,350-79*cos(j*.32),23,250)
 })
 cell(11,'#1b4071',()=>{
  for(let i=0;i<9;i++)for(let j=0;j<9;j++){
   const x=64*i+32*(j%2),y=64*j
   c.fillStyle='#eee6cf'
   for(let k=0;k<6;k++){
    const a=PI*k/3
    c.beginPath();c.ellipse(x+17*cos(a),y+17*sin(a),10,5,a,0,2*PI);c.fill()
   }
   c.fillRect(x-3,y-3,6,6)
  }
 })
 cell(12,'#81201d',()=>{
  c.fillStyle=night?'#d89245':'#ffda88';c.font='bold 152px "Kaiti SC",KaiTi,serif'
  c.textAlign='center';c.scale(1,2);c.fillText('居荷雨',256,183,451)
 })
 cell(14,'#f2e5c9',()=>{
  c.fillStyle='#201e1e';c.beginPath();c.arc(256,256,224,-PI/2,PI/2)
  c.arc(256,368,112,PI/2,-PI/2);c.arc(256,144,112,PI/2,-PI/2,true);c.fill()
  for(const y of [144,368]){
   c.fillStyle=y===144?'#fcf3d9':'#151415'
   c.beginPath();c.arc(256,y,31,0,2*PI);c.fill()
  }
 })
 cell(15,'#f1e6c9',()=>{
  for(let i=0;i<5;i++)for(let j=0;j<24;j++){
   c.fillStyle=j===0?'#883d28':'#696254'
   c.fillRect(16+98*i,18+j*20,87,j===0?15:5)
  }
 })
 const t=new source.constructor(canvas);t.colorSpace=source.colorSpace;t.anisotropy=4;return t
}

function beam(g,x,y,X,Y,z,w,tint){
 const d=w/(2*hypot(X-x,Y-y)),a=(Y-y)*d,b=(x-X)*d
 g.quad([x+a,y+b,z],[X+a,Y+b,z],[X-a,Y-b,z],[x-a,y-b,z],tint)
}
function hoop(g,x,y,z,r,width,tint,spokes=0){
 const n=24
 for(let i=0;i<n;i++){
  const a=i*2*PI/n,b=(i+1)*2*PI/n
  const p=(t,d)=>[x+d*cos(t),y+d*sin(t),z]
  g.quad(p(a,r-width),p(a,r),p(b,r),p(b,r-width),tint)
  if(spokes&&i%(n/spokes)===0)beam(g,x,y,x+r*cos(a),y+r*sin(a),z-.004,width*.62,tint)
 }
}
function urn(g,x,y,z,r,c,plant=false){
 for(const [h,a,b,dh] of [[0,.6,1,1.1],[1.1,1,.61,.45],[1.55,.61,.72,.15]])
  g.pillar(x,z,y+h*r,dh*r,a*r,c,b*r,12)
 g.box(x,y+1.6*r,z,.81*r,.03,.81*r,ink)
 if(plant)for(let i=0;i<13;i++)g.local(x,z,i*2.4,()=>{
  const h=y+r*(3.1+.6*sin(i*29)),d=(.6+.61*cos(i*7))*r
  g.triangle([-.1*r,y+1.6*r,0],[.15*r,y+1.6*r,0],[0,h,d],i%2?0x38532c:0x607642)
  g.triangle([0,h,d],[.15*r,h-.3*r,d+.1*r],[0,h-.46*r,d+.51*r],0x637944)
  if(i%4===1)g.box(0,h,d,.057,.052,.05,0xb94242)
 })
}
function bench(g,x,y,z,w,d,h){
 g.box(x,y+h-.04,z,w,.08,d,wood)
 for(const s of [-1,1]){
  g.box(x,y+h-.13,z+s*d*.36,w-.08,.09,.045,dark)
  for(const a of [-1,1])g.box(x+a*(w/2-.075),y+h/2,z+s*d*.36,.064,h,.064,dark)
 }
}
function display(g,style,x,floor){
 const z=.68
 if(style==='琴'||style==='雨'){
  const a=style==='雨'?-.55:x,b=style==='雨'?1.47:z,y=floor+.79
  bench(g,a,floor,b,1.65,.51,.74)
  for(const s of [-1,1])g.box(a+s*.48,y-.032,b,.06,.06,.18,ink)
  for(const [p,w,d] of [[-.57,.14,.17],[-.33,.34,.146],[0,.32,.19],[.36,.4,.21],[.61,.1,.25]])
   g.box(a+p,y,b,w,.086,d,0x38211b)
  for(let i=-3;i<=3;i++)g.box(a,y+.047,b+i*.02,1.24,.006,.004,0xdcc89c)
  for(let i=0;i<7;i++)g.box(a+.602,y-.077,b+(i-3)*.027,.024,.09,.017,brass)
  if(style==='雨'){
   hoop(g,1.65,floor+.39,.71,.39,.045,wood,12)
   g.box(1.65,floor+.78,.56,1.14,.11,.52,wood)
   urn(g,1.9,floor+.84,.53,.22,0x945531)
  }
 }else if('陶艺染'.includes(style)){
  for(const s of [-1,1])g.box(x+.67*s,1.24,z,.054,2.36,.06,wood)
  g.box(x,2.36,z,1.55,.056,.06,wood)
  for(let i=0;i<9;i++){
   const a=i/9,b=(i+1)/9,p=t=>x+1.12*(t-.5),v=t=>z+.065+.025*cos(t*9*PI)
   g.quad([p(a),.7,v(a)],[p(b),.7,v(b)],[p(b),2.39,v(b)],[p(a),2.39,v(a)],white,11,a,0,b,1)
  }
  urn(g,x-.28,floor,.94,.25,0x845639)
 }else if('字书报馆声绣车'.includes(style)){
  const n=style==='馆'?6:3,w=style==='馆'?2.15:1.62
  bench(g,x,floor,.55,w,.43,.67)
  if(style==='字')g.panel(x,floor+1.36,z,1.36,1.36,white,9)
  if(style==='车')for(const s of [-1,1]){
   hoop(g,x+.395*s,floor+1.05,z,.38,.046,wood,12)
   g.box(x+.395*s,floor+1.05,z,.087,.09,.13,brass)
  }
  if(style==='声'){
   g.box(x,floor+.98,.55,1.09,.612,.41,wood)
   g.panel(x-.1,floor+1,.77,.73,.46,0xc9ae81)
   for(let i=0;i<12;i++)g.box(x-.1,floor+.8+i*.035,.784,.7,.012,.012,dark)
   for(const a of [.83,1.13])hoop(g,x+.38,floor+a,.79,.09,.068,brass)
  }
  if('报书馆'.includes(style)){
   for(const s of [-1,1])g.box(x+s*w/2,1.38,.45,.055,1.73,.074,dark)
   for(let j=0;j<3;j++){
    const y=floor+.71+j*.44
    g.box(x,y,.51,w,.048,.18,wood)
    for(let i=0;i<n;i++){
     const a=x-w/2+(i+.5)*w/n
     if(style==='书'){
      for(let k=-2;k<=2;k++)g.box(a+k*.084,y+.18,.54,.078,.31+.038*sin(i*k+1),.189,[0x65443c,0x526176,0xb9a077,0x466562,0xb08052][(k+j+2)%5])
     }else g.panel(a,y+.227,.58,w/n-.03,.39,white,15)
    }
   }
  }
 }else if(style==='磨'){
  bench(g,x,floor,.73,1,.9,.52)
  for(let i=0;i<2;i++)g.pillar(x,.73,floor+.53+i*.19,.177,.393,i?stone:0x888477,.393,20)
  g.box(x,floor+.89,.73,.58,.026,.58,stone)
  g.box(x+.36,floor+.98,.73,.79,.07,.062,wood)
  g.pillar(x+.69,.73,floor+.98,.31,.03,wood)
 }else if(style==='曲'){
  bench(g,x,floor,.72,.78,.52,.73)
  for(const s of [-1,1]){
   bench(g,x+s*.68,floor,.72,.38,.36,.43)
   g.pillar(x+.22*s,.75,floor+.73,.11,.04,0xd1c099,.074)
  }
  urn(g,x,floor+.73,.7,.119,0x7f3926)
  hoop(g,x+.12,floor+.85,.71,.085,.02,0x7f3926)
  beam(g,x-.07,floor+.83,x-.21,floor+.93,.71,.047,0x7f3926)
 }else if(style==='学'){
  for(let i=0;i<4;i++)g.pillar(x+.088*i,.52,floor,1.01+sin(i*2)*.22,.04,0xe6d5a6)
 }else if(style==='拳'){
  g.panel(0,1.84,.244,.86,.86,white,14)
  for(const s of [-1,1])bench(g,s*x,floor,.64,1.53,.49,.46)
 }else if(style==='新'){
  bench(g,x,floor,.6,1.34,.43,.73)
  for(const s of [-1,1])hoop(g,x+s*.286,floor+1.01,.66,.274,.027,0x23595b)
 }
 if('绣艺'.includes(style)){
  const a=style==='艺'?-x:x
  for(let i=0;i<3;i++){
   const p=a+(i-1)*.46,y=1.33+.39*(i%2)
   g.box(p,y/2,.55,.045,y,.051,wood)
   hoop(g,p,y,.62,.27,.035,0xc68748)
   g.panel(p,y,.598,.34,.34,white,11)
  }
 }
 if('陶磨绣院'.includes(style))for(let i=0;i<3;i++)urn(g,-x-.42+i*.49,floor,.68,[.16,.29,.21][i],[0x975941,0x536e68,0x6b4c34][i])
}

function windowBay(g,x,w,style,timber){
 const arched=style==='民',base=.83,top=arched?2.28:2.63,h=top-base,y=base+h/2
 g.surface('glass',()=>g.panel(x,y,.075,w,h,white,10))
 g.box(x,base,.153,w+.15,.118,.3,stone)
 g.box(x,top,.121,w+.11,.103,.17,timber)
 const n=Math.max(3,Math.ceil(w/('报轩清'.includes(style)?.225:.358)))
 for(let i=0;i<=n;i++){
  const a=x+w*(i/n-.5),r=i===0||i===n?.095:.038
  g.box(a,y,.125,r,h,.086,timber)
 }
 for(const v of [.23,.79])g.box(x,base+h*v,.15,w,.046,.07,timber)
 if('清堂曲阁绣院'.includes(style)){
  const dy=h*.23
  for(let i=0;i<n;i++){
   const p=x+w*(i/n-.5)
   for(const a of [base,top-dy])for(const s of [-1,1])
    beam(g,p,a+(s>0?0:dy),p+w/n,a+(s>0?dy:0),.16,.024,timber)
  }
 }
 if(arched){
  for(const s of [-1,1])g.box(x+s*(w/2+.094),y,.13,.17,h,.175,0xaca99d,8)
  for(let i=0;i<17;i++){
   const p=(j,r)=>[x+(w/2+r)*cos(PI*j/17),top+(.42+r)*sin(PI*j/17),.132]
   const a=p(i,0),b=p(i+1,0)
   g.triangle([x,top,.12],a,b,0x495054)
   g.quad(a,p(i,.158),p(i+1,.158),b,i%2?0x89877d:stone)
  }
 }
}
function lantern(g,x,y,z,r){
 g.pillar(x,z,y+.11,.41,.015,dark)
 for(const [a,h,b,d,c] of [[-.94,.41,.52,.94,0xbd2015],[-.53,1.07,.94,.94,0xd4231a],[.54,.38,.94,.54,0xc32114],[-1.06,.12,.54,.54,brass],[.92,.12,.54,.54,brass],[-1.73,.66,.14,.068,0xcb3019]])
  g.pillar(x,z,y+a*r,h*r,b*r,c,d*r,12,13)
}
// Low stone strips stay between opposing thresholds. The two waterside
// entrances need a jetty or an existing quay rather than a paved path.
function path(g,style){
 if('琴雨学曲艺'.includes(style))return
 const count='阁声轩报馆民新清'.includes(style)?4:7
 const width='字书磨染'.includes(style)?2.45:1.95
 g.surface('paving',()=>{
  for(let i=0;i<count;i++){
   const z=1.12+(i+.5)*.465
   const joint=width*(.39+.19*(i%2))
   for(const [x,w] of [[0,joint],[joint,width-joint]])
    g.box(x+(w-width)/2,.012,z,w-.009,.046,.458,i%3===0?0xb6ad9a:0x9a9488)
   for(const s of [-1,1])g.box(s*(width/2+.072),.014,z,.13,.065,.451,0x756f64)
  }
 })
}
function bamboo(g,x,z){
 g.box(x,.21,z,.67,.346,.57,0x817969,2,.799,.69)
 g.box(x,.392,z,.73,.037,.617,dark)
 for(let i=0;i<7;i++)g.local(x+.051*(i-3),z+.15*sin(i*24),i*.672,()=>{
  const h=1.16+.63*cos(i*9)
  g.pillar(0,0,.4,h,.024,0x667045,.015,5)
  for(let j=0;j<5;j++){
   const y=.4+h*(1-j*.105),s=j%2?1:-1
   g.triangle([0,y,0],[.15*s,y+.13,.078],[.42*s,y+.16,.133],j%2?0x3b5726:0x6e843c)
   g.triangle([.12*s,y+.09,.078],[.31*s,y+.093,.14],[.38*s,y-.06,.26],0x4e6027)
  }
 })
}
function facade(g,w,eave,style){
 const rain=style==='雨',narrow=w<3.6,base=rain?.32:.04
 const door=narrow?1.5:rain?2.08:'清堂拳'.includes(style)?2.33:'书字车染绣'.includes(style)?1.58:1.86
 path(g,style)
 const colour=style==='新'?0x365e4c:'书字车陶'.includes(style)?0x483728:'报馆民声'.includes(style)?0x674736:'院堂轩曲'.includes(style)?0x7a3826:wood
 const at=narrow?-.99:Math.min(2.12,w*.31)
 const plaster='新绣染艺陶曲'.includes(style)
 const e=Math.min(eave-.05,3.66)
 g.surface('stone',()=>{
  g.box(0,base/2,.56,w-.06,base,1.119,0xb4aca0,7)
  if(rain){
   g.box(0,base/2,1.799,w-.06,base,1.36,0xb8b1a5,7)
   for(let i=-4;i<=4;i++)g.box(i*.799,base-.086,2.424,.79,.191,.282,0xaba497,2)
  }
  g.box(0,base+.065,.57,door+.34,.13,.93,stone,2)
  g.box(0,base+.17,.293,door+.22,.1,.57,stone,2)
  g.box(0,.33,.087,w-.06,.52,.17,stone,8)
  g.box(0,.63,.11,w-.05,.081,.21,0xc3baac)
 })
 g.surface(plaster?'plaster':'brick',()=>{
  const n=Math.ceil(w/2.55)
  for(let i=0;i<n;i++)g.panel(w*((i+.5)/n-.5),(.5+eave)/2,.049,(w-.011)/n,eave-.5,plaster?0xd9d2be:white,plaster?0:8)
 })
 g.surface('wood',()=>{
  for(const s of [-1,1]){
   const x=s*(door/2+.12),leaf=s*door/4
   g.box(x,(e+base)/2,.18,.21,e-base,.34,rain?0x726961:colour)
   g.box(x,base+.2,.213,.286,.42,.401,stone,2)
   g.box(leaf,1.49+base/2,.099,door/2-.014,2.54-base,.085,rain?0x331e16:dark)
   if('院阁轩堂清'.includes(style)){
    for(let j=0;j<3;j++){
     const y=.72+j*.787
     g.box(leaf,y,.156,door/2-.14,.685,.061,colour)
     g.panel(leaf,y,.189,door/2-.26,.571,j===1?0x76442d:0x593928)
     if(j!==1)for(let k=-1;k<=1;k++)g.box(leaf+k*.126,y,.198,.021,.52,.021,wood)
    }
   }else if(!rain){
    g.box(leaf,.895,.148,door/2-.18,.76,.023,colour)
    g.panel(leaf,2.08,.146,door/2-.173,1.023,white,10)
    if('字染书绣陶'.includes(style))g.panel(leaf,.89,.166,door/2-.27,.638,white,style==='字'?9:style==='书'?15:11)
    for(let i=-2;i<=2;i++)g.box(leaf+i*(door/2-.12)/6,2.08,.169,.031,1.05,.039,colour)
    for(const h of [1.64,2.44])g.box(leaf,h,.168,door/2-.14,.042,.044,colour)
   }else{
    g.panel(x,1.75,.361,.186,1.86,0x8e2520)
    for(const a of [-1,1])g.panel(x+a*.071,1.75,.364,.005,1.765,brass)
   }
   g.surface('metal',()=>{
    hoop(g,.136*s,1.387+base,.221,.068,.014,brass)
    g.box(.136*s,1.466+base,.183,.072,.077,.094,brass)
    for(let j=0;j<5;j++)g.box(leaf+(j-2)*door*.077,.408+base,.151,.037,.037,.022,brass)
   })
   const clear=(w-door)/2-.74
   const bays=Math.max(1,Math.round(clear/2.47))
   if(clear>.7)for(let i=0;i<bays;i++){
    const a=s*(door/2+.49+(i+.5)*clear/bays)
    windowBay(g,a,clear/bays-.25,style,colour)
   }
   if(!narrow){
    g.box(s*(w*.5-.152),e/2,.149,.174,e,.272,colour)
    if(rain||'轩清堂曲'.includes(style))lantern(g,s*(door*.39),rain?2.742:2.801,.531,rain?.207:.165)
   }
  }
  g.box(0,2.833,.192,door+.62,.177,.346,colour)
  g.box(0,e-.099,.238,w-.027,.19,.47,dark)
  if(rain)g.panel(0,3.135,.38,door,.436,white,12)
  else{
   g.panel(0,3.095,.128,door,.315,white,10)
   for(let i=-4;i<=4;i++)g.box(i*door/9,3.11,.157,.041,.385,.061,colour)
  }
  const n=Math.ceil(w/.28)
  for(let i=0;i<n;i++)g.box((i+.5)*w/n-w/2,e-.071,.431,.078,.099,.527,0x855745)
 })
 g.box(0,e+.031,.376,w-.016,.112,.694,ink,1)
 if(rain||'院阁轩清堂'.includes(style)){
  // Tile caps on a deeper canopy, with simple brackets.
  const cap=door+.93
  g.box(0,e-.2,.545,cap,.146,.894,ink,1)
  for(const s of [-1,1])for(let j=0;j<3;j++)g.box(s*(door/2+.107),e-.53+.111*j,.44+.1*j,.143+j*.049,.115,.397+.22*j,colour)
  for(let i=0;i<16;i++)hoop(g,cap*((i+.5)/16-.5),e-.174,1.005,.084,.057,0x55514a)
 }
 display(g,style,at,base)
 if('阁轩清堂字报染声'.includes(style))bamboo(g,-at,.693)
 else if(!narrow&&!'拳艺陶磨绣院'.includes(style))urn(g,-at,base,.654,.297,0x705042,true)
}
export function baihuaWalk(g,city){
 for(const [i,j,style] of city.eastBank){
  const [[r],height]=city.buildings[i],k=(j+2)%r.length
  const x=(r[j]+r[k])/2,z=(r[j+1]+r[k+1])/2,dx=r[k]-r[j],dz=r[k+1]-r[j+1]
  if(g.outside?.(x,z,14))continue
  const angle=-Math.atan2(dz,dx)+(ringArea(r)>0?PI:0)
  const eave=city.roofs[i]?height-Math.min(height*.25,2.2):Math.min(height-.42,height*.834)
  g.local(x,z,angle,()=>facade(g,hypot(dx,dz),eave,style))
 }
}
