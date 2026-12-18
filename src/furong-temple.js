// Single-bay street gateway as photographed in May 2010. Columns, beam
// ends, clay rolls, lantern ribs and doors are all modelled in relief.
const red=0xa22b21,umber=0x421e19,bronze=0xb88038,gold=0xe3b462,ink=0x231e1a
const gray=0x72746e,warm=0xf9edda
const {sin,cos,PI}=Math
export function couplets(c,night){
 c.save()
 c.translate(1536,1536)
 c.fillStyle=night?'#110900':'#201915';c.fillRect(0,0,512,512)
 c.textAlign='center';c.textBaseline='middle'
 for(const [j,words] of ['廟為關帝頌聖名','街因芙蓉飄香氣','敬香處','關帝廟'].entries()){
  c.fillStyle=night?'#94621e':'#f1c77c'
  c.font='bold 65px STKaiti,KaiTi,serif'
  c.save();c.translate(64+j*128,12)
  c.scale(1.5,7/words.length)
  for(const [i,ch] of [...words].entries())c.fillText(ch,0,36+68*i)
  c.restore()
 }
 c.restore()
}
function silk(g,x,z){
 g.pillar(x,z,3.86,.51,.017,ink)
 const h=3.564,n=24
 for(let j=-5;j<5;j++){
  const r=t=>.186-.074*Math.pow(Math.abs(t/5),5)
  const y=h+j*.075
  for(let i=0;i<n;i++){
   const a=PI*2*i/n,b=PI*2*(i+1)/n
   const p=(t,q)=>[x+sin(q)*r(t),h+t*.075,z+cos(q)*r(t)]
   g.quad(p(j,a),p(j,b),p(j+1,b),p(j+1,a),i%3?0xf44128:0xce1f16,14)
  }
  g.pillar(x,z,y,.007,r(j)+.002,0x882a20,r(j)+.002,24)
 }
 for(const k of [-1,1])g.pillar(x,z,h+k*.39-.021,.053,.101,gold,.094,18)
 for(let j=-4;j<=4;j++)g.pillar(x+j*.014,z,2.95+.013*sin(j*3),.203,.007,gold)
}
function tablet(g,x,y,z,w,h,j){
 g.box(x,y,z,w,h,.075,ink)
 g.quad([x-w*.48,y-h*.49,z+.04],[x+w*.48,y-h*.49,z+.04],[x+w*.48,y+h*.49,z+.04],[x-w*.48,y+h*.49,z+.04],warm,15,.25*j,.005,.25*j+.248,.995)
}
function roll(g,x,z,y,d,r,slope,mat){
 const p=(i,f)=>[x+cos(i*PI/8)*r,y+sin(i*PI/8)*r+f*slope,z-f*d]
 for(let i=0;i<8;i++){
  g.quad(p(i,0),p(i,1),p(i+1,1),p(i+1,0),mat)
  g.triangle([x,y,z],p(i,0),p(i+1,0),mat)
 }
}
export function shrineGate(g){
 g.box(0,4.19,0,5.51,.245,4.46,umber)
 for(const k of [-1,1]){
  const x=k*1.816
  g.box(x,2.125,-.116,1.678,3.79,3.97,0x726c62,2)
  g.box(k*1.423,1.823,1.94,.926,3.186,.32,red)
  g.pillar(2.067*k,2.18,.331,3.905,.117,red,.105,16)
  g.pillar(2.067*k,2.18,.26,.271,.162,0xaaa193,.133,16)
  g.box(1.497*k,2.009,2.149,.711,3.285,.081,umber)
  tablet(g,1.596*k,1.83,2.218,.405,2.89,k<0?0:1)
  g.box(k*1.125,1.714,2.11,.394,2.995,.244,red)
  for(const [y,h] of [[.995,1.07],[1.751,.244],[2.552,1.118]]){
   for(const i of [-1,1]){
    g.box(1.125*k+.13*i,y,2.238,.015,h,.013,gold)
    g.box(1.125*k,y+h*.5*i,2.238,.27,.016,.014,gold)
   }
  }
  // Open leaves sit inside the reveals, leaving the sightline through the court.
  g.box(.959*k,1.686,1.42,.126,2.84,1.43,0x761f19)
  for(let j=0;j<5;j++)g.box(.89*k,1.78,.833+j*.282,.041,2.47,.063,bronze)
  silk(g,1.453*k,2.526)
 }
 g.box(0,3.388,2.016,4.13,.528,.41,red)
 for(let i=-1.5;i<=1.5;i++)g.box(i*.45,3.297,2.25,.124,.115,.102,bronze)
 for(let j=0;j<3;j++){
  const y=3.56+j*.244,z=2.18+j*.109
  g.box(0,y,z,4.37,.213,.175,umber)
  for(const t of [-1,1])g.box(0,y+.091*t,z+.095,4.34,.018,.011,bronze)
  for(let k=-5;k<=5;k++)g.box(k*.407+(j%2?.087:0),y,z+.11,.032,.172,.061,bronze)
 }
 for(const k of [-1,1])g.local(0,0,k<0?PI:0,()=>{
  for(let j=0;j<2;j++)for(let i=-10;i<=10;i++){
   const x=(i+(j?.45:0))*.241
   g.box(x,4.082+j*.156,2.196+j*.16,.133,.136,.665,umber)
   g.box(x,4.082+j*.156,2.541+j*.16,.121,.122,.026,bronze)
   g.box(x,4.082+j*.156,2.562+j*.16,.073,.072,.019,0x44271a)
   for(const t of [-1,1])g.box(x+t*.026,4.081+j*.156,2.577+j*.16,.014,.056,.01,gold)
  }
  for(let i=-12;i<12;i++){
   const a=i*.246,x=(i+.5)*.246
   const p=(s,f)=>[s,4.39+.865*(.49*f+.51*f*f),2.753*(1-f)]
   for(let j=0;j<4;j++){
    const f=j/4
    g.quad(p(a,f),p(a+.246,f),p(a+.246,f+.25),p(a,f+.25),gray,1)
    const [,y,z]=p(x,f)
    roll(g,x,z+.039,y,.703,.068,p(x,f+.25)[1]-y,0x969b96)
   }
   roll(g,x,2.824,4.365,.082,.091,0,0x727e7c)
   g.triangle([x-.1,4.344,2.755],[x+.1,4.344,2.755],[x,4.24,2.76],0x97998f)
  }
  for(const s of [-1,1])g.triangle([s*2.59,4.33,2.73],[s*2.59,4.33,0],[s*2.59,5.252,0],gray,2)
 })
 g.box(0,5.348,0,6,.197,.229,gray)
 for(const k of [-1,1]){
  g.box(k*2.8,5.522,0,.26,.34,.268,gray,0,.44,.375)
  for(let i=0;i<4;i++)g.pillar(k*(2.69+i*.073),0,5.549+.064*i,.134,.117,0x899291,.092,10)
 }
 g.box(.57,.627,.434,.538,.704,.376,0x841e16)
 g.box(.57,1.013,.434,.608,.068,.413,umber)
 tablet(g,.57,.673,.659,.276,.587,2)
}
