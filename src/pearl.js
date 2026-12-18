// The four local sides align with the surveyed pool outline of the OSM
// water polygon. Inferred rails keep the west outlet and south pavilion open.
export const pearl={
 zhenzhu:{label:'珍珠泉',height:7.4,x:3.01272,z:321.7506,angle:.105,
  regions:[[2,8.2,14,16]],remove:[599669783],
  description:'泉池四周设白石栏，南岸浮玑亭伸向水面。亭子按地图轮廓定位，高度与岸边装饰按照片估算。',build:pearlSpring}
}
function pearlSpring(g){
 const wall=0xa69f90,stone=0xe3decf,tile=0x545859,timber=0x85412b
 function bank(x,z,a,w){
  g.local(x,z,a,()=>{
   g.box(0,.28,0,w,.56,.77,wall,2)
   g.box(0,.61,0,w,.13,.91,stone)
   const n=Math.ceil(w/1.88)
   g.rail(0,.64,0,w,stone,true)
   g.box(0,1.11,0,w,.45,.085,0xc0baab,2)
   for(let i=0;i<n;i++)for(const side of [0,Math.PI])g.local(w*((i+.5)/n-.5),0,side,()=>{
    g.box(0,1.1,.065,w/n*.66,.28,.065,stone)
    g.box(0,1.1,.115,w/n*.57,.21,.05,0xd0c6b5,7)
   })
  })
 }
 bank(7,-14.6,0,37.8);bank(-4.5,14.3,0,10.2);bank(19.6,14.3,0,12.4)
 bank(25.9,-.2,Math.PI/2,29);bank(-12.57,.02,Math.PI/2+.005,28.5)
 // Water-facing porch and eaves over the southern edge.
 g.local(7.79,12.2,Math.PI,()=>{
  g.box(0,.375,0,10.54,.75,6.04,wall,2)
  g.box(0,.84,0,10.85,.19,6.18,stone,7)
  for(const z of [-2.28,2.28])for(let i=-1.5;i<=1.5;i++){
   const x=i*2.95
   g.pillar(x,z,.94,.24,.28,stone)
   g.pillar(x,z,1.18,3.08,.159,timber,.132,12)
   g.local(0,z,z>0?0:Math.PI,()=>g.corbel(x,4.32,0,0x386358,0xc68b40,.57))
  }
  for(const a of [0,Math.PI])g.local(0,0,a,()=>{
   g.box(0,3.95,2.32,9.3,.4,.25,0xeff1eb,4)
   g.box(0,4.23,2.63,10.63,.23,1.29,0xf7ecd3,5)
   for(const s of [-1,1]){
    g.box(s*3,1.51,2.3,2.8,.165,.47,timber)
    g.rail(s*3,.98,2.51,2.86,timber)
    g.local(s*4.45,0,s*Math.PI/2,()=>g.rail(0,.96,0,4.42,timber))
   }
   const point=(t,v)=>[t*(5.78-1.32*v),4.32+2.64*v**1.55+.47*t**6*(1-v),3.41*(1-v)]
   for(let j=0;j<30;j++){
    const a=j/15-1,b=(j+1)/15-1
    for(let k=0;k<7;k++)g.quad(point(a,k/7),point(b,k/7),point(b,(k+1)/7),point(a,(k+1)/7),tile,1,j/30,k/7,(j+1)/30,(k+1)/7)
    const [x,y,z]=point(a,0)
    g.box(x,y-.11,z-.11,.39,.2,.29,0x4c4341)
   }
   g.triangle([4.46,6.96,0],[5.74,4.68,3.41],[5.74,4.68,-3.41],tile,1)
  })
  g.box(0,7.04,0,9.3,.23,.24,tile)
  for(const s of [-1,1])g.box(s*4.56,7.2,0,.23,.4,.22,tile)
 })
 // North bank stele and three-character name stone.
 g.box(8,1.07,-15.4,1.81,2.14,.43,wall,2)
 g.box(8,2.34,-15.4,2.1,.41,.63,0xafa184,2,1.75,.42)
 g.box(7,.68,-13.99,.76,1.36,.4,stone)
 g.box(7,2.03,-13.99,.54,1.4,.36,0xc0b9a7)
 g.panel(7,2.03,-13.802,.5,1.34,0xffffff,12)
}
