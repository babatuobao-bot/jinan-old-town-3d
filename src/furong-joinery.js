// Small fittings are estimates in the existing facade planes. They should
// never narrow the walking channel or be taken as a tenant inventory.
const brass=0xc89c58, bronze=0x785735, oak=0x542c20, black=0x342523
const {cos,sin,PI}=Math

// A tapered dress form. The changing elliptical sections let light wrap
// around the bust, waist and hem; the edging follows the same surface.
function dress(g,x,y,z,col,trim,s){
 const rows=[[-.635,.249,.089],[-.61,.246,.088],[-.22,.193,.084],[-.12,.192,.084],
  [.015,.149,.078],[.18,.192,.107],[.25,.201,.094],[.328,.22,.068],
  [.37,.094,.058],[.438,.091,.056]]
 const p=(i,a,off=0)=>{
  const [v,r,d]=rows[i],fold=i<4?.007*cos(9*a):0
  return [x+s*(r+fold+off)*sin(a),y+s*v,z+s*(d+fold+off)*cos(a)]
 }
 g.surface('paint',()=>{
  for(let j=0;j<24;j++){
   const a=j*PI/12,b=a+PI/12
   for(let i=1;i<rows.length;i++){
    const tone=(j%4===1&&i<5)?col+0x050304:col
    g.quad(p(i-1,a),p(i-1,b),p(i,b),p(i,a),i===1?trim:tone)
   }
   const tip=t=>{const [u,v,w]=p(9,t);return [u,v-.009,w]}
   g.quad(tip(a),tip(b),p(9,b,.003),p(9,a,.003),trim)
  }
  // Curved right-front fastening and matching short sleeves.
  const edge=[.02,.09,.33,.78,1.08,1.16]
  for(let i=1;i<edge.length;i++){
   const j=9-i,a=edge[i],b=edge[i-1]
   g.quad(p(j,a-.03,.004),p(j,a+.03,.004),p(j+1,b+.03,.004),p(j+1,b-.03,.004),trim)
   const [u,v,w]=p(j,a,.012)
   g.box(u,v,w,.056*s,.009*s,.009*s,trim)
   g.pillar(u-.015*s,w+.005,v-.007*s,.014*s,.009*s,brass)
  }
  for(const side of [-1,1]){
   const a=x+side*s*.22
   g.box(a,y+.225*s,z,.142*s,.174*s,.114*s,col, .055*s,.083*s)
   g.box(a,y+.142*s,z,.146*s,.014*s,.116*s,trim)
  }
 })
}
export function tailor(g){
 for(const side of [-1,1]){
  const x=side*2.32,c=side>0?0x16635c:0x972c3b,edge=side>0?0xb3d5bc:0xe7b675
  g.surface('wood',()=>{
   g.box(x,1.346,.24,1.36,1.97,.045,0xbda07c)
   for(const s of [-1,1])g.box(x+s*.664,1.353,.313,.057,2.03,.168,oak)
   for(const v of [.36,2.333])g.box(x,v,.312,1.38,.083,.193,oak)
   g.box(x,.503,.32,.81,.219,.303,black)
  })
  g.surface('metal',()=>{
   g.box(x,.61,.322,.85,.023,.327,brass)
   g.pillar(x,.36,.616,1.509,.019,bronze)
   g.pillar(x,.36,2.061,.063,.046,brass,.033)
  })
  dress(g,x,1.58,.36,c,edge,1.18)
  for(const t of [-1,1]){
   g.pillar(x+t*.29,.37,2.211,.087,.073,bronze,.059)
   g.pillar(x+t*.29,.37,2.2,.013,.065,0xffedc4,.067,14,14)
  }
 }
 // Fabric samples flank the entrance; the centre stays clear.
 g.surface('wood',()=>{
  for(let i=-3;i<=3;i++)g.box(i*.164,1.236,.232,.025,1.825,.051,oak)
  for(const y of [.375,.635,1.89,2.067])g.box(0,y,.266,1.225,.04,.033,0x704532)
  for(const side of [-1,1]){
   for(const y of [.39,.744,1.085])g.box(side*.898,y,.372,.525,.042,.174,oak)
   for(const dx of [-.24,.24])g.box(side*.898+dx,.734,.357,.041,.71,.138,oak)
  }
 })
 const colours=[0x712932,0xe6ba76,0x426565,0x968694,0xd7cec1,0x294c5c,0xa85645]
 g.surface('paint',()=>{
  for(const side of [-1,1])for(let i=-1;i<=1;i++){
   const x=side*.898+i*.132
   for(let j=0;j<2;j++){
    g.pillar(x,.383,.411+j*.35,.296,.06,colours[3+side+i+j],.058,12)
    g.pillar(x,.383,.542+j*.35,.043,.062,0xead5b9,.062,12)
   }
  }
 })
}

export function dining(g){
 // Backlit glazed transom and carved lower panels.
 for(let i=-2;i<=2;i++){
  const x=i*.222
  g.panel(x,1.491,.239,.207,1.167,0xad927a,6)
  g.box(x,.617,.248,.206,.541,.06,oak)
  g.panel(x,.617,.281,.151,.423,0x874739)
 }
 for(const y of [.356,.886,2.106])g.box(0,y,.281,1.207,.05,.066,black)
 for(const side of [-1,1]){
  const x=side*2.35
  for(let i=-2;i<=2;i++)g.box(x+i*.253,1.345,.225,.029,2.07,.027,oak)
  for(const y of [.417,.86,2.171])g.box(x,y,.259,1.565,.052,.098,oak)
  for(const v of [1.211,1.801]){
   for(const s of [-1,1]){
    g.box(x+s*.58,v,.278,.041,.482,.035,bronze)
    g.box(x,v+.228*s,.278,1.162,.02,.036,bronze)
   }
  }
 }
}

export function jamb(g,x,k,frame){
 g.surface('stone',()=>{
  g.box(x,.25,.153,.277,.295,.324,0x948779,0,.245,.298)
  g.box(x,.411,.151,.269,.062,.315,0xb7a996)
  g.box(x,.471,.153,.214,.071,.243,0x81796f)
 })
 g.surface('wood',()=>{
  g.box(x,1.486,.196,.136,1.982,.036,frame)
  g.box(x,2.389,.223,.213,.146,.347,frame,0,.311,.424)
  g.box(x,2.498,.216,.304,.072,.493,frame)
 })
 if(k%3!==0)g.surface('metal',()=>{
  const metal=k%2?bronze:0x4f4741
  for(const y of [.553,2.248]){
   g.box(x,y,.199,.188,.059,.063,metal)
   for(const s of [-1,1])g.box(x+s*.061,y,.237,.017,.019,.018,brass)
  }
 })
}
export function moulding(g,w,h,wood,k){
 const v=2.89,metal=k%3===0?0x9b7640:0x70543a
 g.surface('wood',()=>{
  for(const s of [-1,1]){
   g.box(0,v+s*(h/2+.009),.37,w+.082,.035,.074,wood)
   g.box(s*(w/2+.012),v,.368,.032,h,.069,wood)
  }
 })
 g.surface('metal',()=>{
  for(const s of [-1,1])for(const t of [-1,1]){
   const x=s*(w/2+.012),y=v+t*(h/2+.009)
   g.box(x-s*.043,y,.413,.119,.027,.018,metal)
   g.box(x,y-t*.031,.413,.026,.088,.019,metal)
   g.box(x,y,.426,.014,.016,.007,brass)
  }
 })
}

export function hinge(g){
 g.surface('wood',()=>{
  for(const x of [-.204,0,.204])g.box(x,1.549,.167,.024,1.461,.027,oak)
  for(const y of [.807,1.814,2.264])g.box(0,y,.173,.626,.032,.04,oak)
  for(const s of [-1,1])g.box(s*.246,.55,.187,.027,.271,.019,black)
 })
 g.surface('metal',()=>{
  for(const y of [.673,1.963])g.pillar(-.336,.177,y,.166,.014,brass)
  for(const y of [1.117,1.47]){
   g.box(0,y,.179,.083,.1,.031,bronze)
   g.pillar(0,.196,y-.023,.046,.032,brass)
  }
 })
}
