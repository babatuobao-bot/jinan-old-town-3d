import {festivalLantern} from './kuanhou-detail.js'
// Shop types and the lantern strings refer to the street photos in
// audit/districts.md. No businesses are assigned to an unverified address.
const wood=0x603726,bronze=0xa67944,iron=0x363431,vermilion=0xb33221
const signs=['油旋','烤鱿鱼','茶点','煎饼','冰糖葫芦','鲜花饼','烤肉','凉茶','酸梅汤','小笼包','烤串','糖画']
export function marketAtlas(source,night){
 const el=document.createElement('canvas')
 el.width=el.height=1024
 const c=el.getContext('2d')
 c.drawImage(source.image,0,0,1024,1024)
 for(const [i,s] of signs.entries()){
  const cell=8+Math.floor(i/3)
  c.save()
  c.translate(cell%4*256+128,Math.floor(cell/4)*256+5+(i%3+.5)*82)
  c.fillStyle=night?'#58240e':['#78251d','#bb3521','#343734','#cda95f','#313735','#0c524f'][i%6]
  c.fillRect(-128,-42,256,84)
  c.strokeStyle=c.fillStyle=night?'#ffe7a3':i%6===3?'#59291b':i%2?'#ffe5ad':'#e9b862'
  c.lineWidth=1.3;c.strokeRect(-119,-36,238,72)
  c.font='bold 53px STKaiti,KaiTi,serif';c.textAlign='center';c.textBaseline='middle'
  c.fillText(s,0,1,209)
  c.restore()
 }
 const tex=new source.constructor(el)
 tex.anisotropy=4;tex.colorSpace=source.colorSpace
 return tex
}
function stall(g,id){
 const z=1.08,v=1-(id%3+1)/3
 g.surface('wood',()=>g.box(0,.55,z,2.96,.97,.76,wood,2))
 g.box(0,1.084,z,3.08,.108,.827,bronze)
 g.surface('wood',()=>{
  for(let j=-8;j<=8;j++)g.box(j*.168,.54,1.48,.131,.79,.065,j%2?0x84472b:0x754327)
  for(const y of [.165,.933])g.box(0,y,1.512,2.972,.064,.049,0x4b2b21)
 })
 for(const side of [-1,1]){
  g.box(1.411*side,1.49,.98,.088,2.74,.104,iron)
  g.box(1.383*side,1.34,1.17,.066,.39,.557,wood)
 }
 const c=id%3===0?vermilion:id%3===1?0xa27c4b:0x245049
 g.surface('metal',()=>{
  for(const s of [-1,1]){
   g.box(1.473*s,.567,1.474,.046,.922,.129,bronze)
   g.box(1.426*s,2.646,1.287,.053,.044,1.011,iron)
   g.box(1.427*s,2.548,1.65,.068,.245,.044,bronze)
   // A triangular support braces the projecting canopy arm.
   const x=s*1.433
   g.quad([x,2.071,.998],[x,2.123,.998],[x,2.662,1.672],[x,2.611,1.672],iron)
  }
  g.box(0,2.638,1.724,3.352,.054,.047,bronze)
  g.box(0,1.063,1.498,3.065,.031,.03,0xc3985e)
 })
 for(let i=0;i<7;i++){
  const a=(i-3)*.485
  g.quad([a-.244,2.67,1.79],[a+.244,2.67,1.79],[a+.244,3.07,.336],[a-.244,3.07,.336],c)
  g.box(a,2.559,1.779,.479,.219,.051,c)
  g.box(a,2.47,1.811,.467,.021,.025,0xf0be82)
  g.quad([a-.244,2.678,1.794],[a-.226,2.678,1.794],[a-.226,3.076,.336],[a-.244,3.076,.336],0xae7543)
  g.panel(a-.228,2.566,1.806,.014,.192,0xb37d46)
 }
 g.box(0,2.156,1.27,2.89,.708,.126,wood)
 g.quad([-1.34,1.864,1.339],[1.34,1.864,1.339],[1.34,2.446,1.339],[-1.34,2.446,1.339],0xffffff,8+Math.floor(id/3),0,v+.007,1,v+.325)
 g.box(0,1.778,1.243,2.3,.038,.067,0xffcc8a,13)
 for(let j=-2;j<=2;j++){
  const x=j*.533
  // Blank price cards avoid attributing current prices to historic shops.
  g.panel(x,1.151,1.523,.188,.112,0x55322a)
  g.panel(x,1.154,1.525,.172,.093,0xffe3ac)
  for(const v of [1.139,1.169])g.panel(x,v,1.528,.106,.012,0x773420)
  if(id%3===0){
   g.pillar(x,1.15,1.14,.211,.21,0xb1753a,.21,10)
   g.pillar(x,1.15,1.355,.079,.198,0xd29b5b,.148,10)
   g.pillar(x,1.15,1.434,.05,.05,wood)
   for(const y of [1.188,1.299])g.pillar(x,1.15,y,.021,.215,0x774221,.215,10)
   for(let k=-2;k<=2;k++)g.box(x+.054*k,1.434,1.15,.043,.018,.196-.021*Math.abs(k),0xb98651)
  }else{
   g.box(x,1.172,1.178,.49,.071,.471,0xf3e1b8)
   for(const d of [-.15,0,.15]){
    const col=[0x9c491d,0xecc486,0xaa2821,0xa17041,0xc3571a][j+2]
    if(id===4||id===10){
     g.pillar(x+d,1.19,1.208,.378,.009,0xffda8b,.009,5)
     for(let i=0;i<3;i++){
      const y=1.264+i*.115
      g.pillar(x+d,1.19,y,.056,.037,id===4?0xb52516:col,.064,6)
      g.pillar(x+d,1.19,y+.055,.056,.064,id===4?0xd9471f:col,.035,6)
     }
    }else{
     g.pillar(x+d,1.18,1.208,.228,.059,col,.07,6)
     g.pillar(x+d,1.18,1.411,.029,.076,0xf3d299,.076,6)
     g.pillar(x+d,1.18,1.44,.037,.076,0xc39e76,.011,6)
    }
   }
  }
 }
}
export function nightMarket(g){
 // Wall endpoints and the irregular spacing between them follow the courts.
 for(const [x,z,end,Z,s,seed] of [
  [602.7,738.37,637.3,738.55,1,3],[561,737.88,595.5,738.03,1,0],
  [642.35,739.94,678.41,740,1,7],[602.65,748.26,649.7,748.83,-1,9],
  [654.5,748.69,672.06,748.87,-1,2]
 ]){
  const n=Math.floor(Math.hypot(end-x,Z-z)/4.25)
  for(let i=0;i<n;i++){
   if(i%5===2)continue
   const t=(i+.5)/n
   g.local(x+(end-x)*t,z+(Z-z)*t,-Math.atan2(Z-z,end-x)+(s<0?Math.PI:0),()=>stall(g,(seed+i)%signs.length))
  }
 }
 for(let i=0;i<15;i++){
  const x=605+i*5.62
  if(x>637&&x<642||x>649&&x<654)continue
  const a=x<641?738.5:740,b=748.3+(x-602)*.009
  const height=t=>6.13-1.12*4*t*(1-t)
  for(let j=0;j<8;j++){
   const z=a+(b-a)*j/8,Z=a+(b-a)*(j+1)/8,y=height(j/8),Y=height((j+1)/8)
   g.quad([x-.013,y,z],[x-.013,Y,Z],[x+.013,Y,Z],[x+.013,y,z],iron)
   if(j%2===0)continue
   const color=(i+j)%4===0?0xe4913f:0xd33a20
   festivalLantern(g,x,y-.403,z,.241,color)
  }
 }
}
