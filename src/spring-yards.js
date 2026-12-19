import {ShapeUtils,Vector2} from 'three'
import {yards} from './spring-book.js'
import {plate} from './spring-atlas.js'
import {ash,light,ink,wood,rectangle,circle,lathe,rod,ring,slab,paving,wall,lattice,rock,herb,pot,bucket,mesh,vine,bush,patina} from './spring-stone.js'
const {cos,sin,PI}=Math
const sides=[-1,1]
function willow(g,x,z,h){
 rod(g,[x,.02,z],[x+.14,h*.71,z],.123,0x564333,.074)
 for(let i=0;i<4;i++){
  const b=[x+cos(i*2)*.76,h-.41,z+sin(i*2)*.73]
  rod(g,[x+.14,h*.71,z],b,.059,0x544430,.027)
  for(let j=0;j<16;j++){
   const t=j*2.4,X=b[0]+cos(t)*.58,Z=b[2]+sin(t)*.58
   rod(g,b,[X,h-.32,Z],.018,0x6d6f3e,.005)
   const length=.74+.75*(.5+.5*sin(j*7+i*4))
   for(let k=0;k<16;k++){
    const y=h-.32-k/16*length,dx=.065*sin(t+k*.28)
    const p=[X+dx,y,Z]
    g.triangle(p,[X+dx+.015,y-.105,Z+.02],[X+dx+.06*cos(k*t),y-.14,Z+.06*sin(k*t)],k%2?0x6b8c3a:0x85983c)
   }
  }
 }
}
function qingluo(g){
 paving(g,3.6,3.4,.25,.25)
 // Stone octagon with a turned lip and circular bore.
 lathe(g,0,0,[[.29,.054],[.396,.079],[.411,.21],[.384,.376],[.34,.411],[.26,.411]],0xa8a297,8,PI/8)
 lathe(g,0,0,[[.315,.403],[.263,.416],[.238,.393,ash],[.238,.133]],light)
 // Contrasting bands of river pebbles inlaid in the paving.
 for(let j=0;j<7;j++)for(let i=0;i<42;i++){
  const x=(i-20.5)*.068,z=(j-3)*.248+.068*sin(i*.23+j)
  if(x*x+z*z<.19)continue
  g.local(x,z,i*.9,()=>g.box(0,.077,0,.048,.023,.061,(i+j)%3?0xb3ac98:0x524f45,0,.029,.048))
 }
 for(const s of sides)g.local(.78*s,-.91,s*-.69,()=>{
  const top=x=>1.41+.18*cos(x*2.9+s*.13)+.055*x*s
  for(let j=0;j<25;j++){
   const x=(j-12)*.104,H=top(x)
   g.box(x,H*.5,0,.105,H,.151,0xdad1b8)
   g.box(x,H,0,.107,.052,.38,0x454644)
   rod(g,[x,H+.09,0],[x,H,.215],.058,0x666669,.05,10)
   g.panel(x,H,.215,.062,.062,0x929087)
  }
  vine(g,-.83,1.192,.128,.864,13,.46)
  vine(g,-.91,1.22,.148,.561,6,-.09)
  vine(g,.901,1.24,.128,.79,3,-.34)
  if(s<0){
   g.panel(0,.87,.09,.69,.602,0x373b38)
   for(let j=0;j<7;j++)for(let k=-2;k<3;k++){
    const X=k*.128+.033*sin(j*PI/2),Y=.61+.079*j
    for(let n=0;n<4;n++){
     const p=a=>[X+.059*cos(a*PI/4),Y+.045*sin(a*PI/4),.115]
     rod(g,p(n),p(n+1),.011,0x77756c)
    }
   }
   for(const d of sides)lathe(g,d*.399,.147,[[.103,.8],[.109,.917],[.063,.93],[.061,.845]],ink,16)
   g.box(0,.207,.297,.78,.272,.43,0x474547)
   for(const side of sides)herb(g,.258*side,.338,.352,.205)
   for(const side of sides)herb(g,.411*side,.903,.147,.112,15)
   rock(g,0,.38,.308,.203,.398,0x854f47,2)
  }else for(let j=0;j<3;j++){
   const X=.12+(1-j)*.443
   g.box(X,.976,.097,.321,.458,.062,ash)
   plate(g,j,X,.976,.13,.319,.452)
  }
 })
 for(const [i,x,z,c] of [[1,-.8,.29,0xd1b68b],[2,1,-.14,0x8b7861],[3,-.12,-.88,0x804031]]){
  g.box(x,.119,z,.44,.067,.32,ash)
  rock(g,x,.15,z,.203,.319,c,i)
  herb(g,x+.112,.134,z+.107,.149,14)
 }
}
function rang(g){
 wall(g,0,-1.08,0,4.42,2.02)
 vine(g,-.951,1.935,-.855,1.132,3,-.55)
 vine(g,-1.111,1.895,-.853,1.379,15,.19)
 bush(g,-.862,.422,-.55,.31,1)
 bush(g,-1.257,.31,-.21,.268,2)
 for(let j=0;j<7;j++)herb(g,-.613+.128*j,.466,-.722,.188+.093*cos(j*6.8),11)
 g.box(0,1.23,-.98,1.173,.47,.065,light)
 plate(g,3,0,1.23,-.944,1.17,.469)
 rod(g,[-2,.53,-.891],[2,.53,-.891],.023,0x4b5855)
 lathe(g,0,0,[[.335,0],[.373,.21],[.344,.26],[.381,.34],[.346,.561],[.305,.591],[.215,.591,ash],[.214,.15]],0x81837b,12)
 for(let i=0;i<18;i++){
  const a=i*PI/9,x=1.273*cos(a),z=.854*sin(a)
  rock(g,x,0,z,.32+.075*cos(i*3),.43-.16*sin(a)+.13*sin(i*9),i%2?0x928475:0x716e61,i)
  if(i%2===1&&z<.44)herb(g,x,.37,z,.357)
 }
 g.box(1,.276,-.12,.76,.552,.99,ash)
 pot(g,1,-.23,.56,.31)
 rod(g,[1,.87,-.23],[.93,1.46,-.25],.043,0x634937,.022)
 for(let i=0;i<10;i++){
  const a=i*2.4,x=.96+.33*cos(a),z=-.23+.23*sin(a),y=1.21+.17*sin(i*7)
  rod(g,[.93,1.17,-.25],[x,y,z],.021,wood,.01)
  bush(g,x,y,z,.207,i)
 }
}
function wan(g){
 paving(g,5.2,4.9,.5,.5,.32,.148)
 slab(g,1,1,.31,.177)
 for(const s of sides){
  g.box(s*.606,.319,0,.216,.133,1.94,0xb6b5a9)
  g.box(s*.606,.308,-.944,.217,.074,.6,light)
 }
 wall(g,0,-2.33,0,5.23,2.77,true)
 lattice(g,.51,-2.208,1.27,1.13,1.47)
 wall(g,2.49,-.04,-PI/2,4.68,2.26)
 rock(g,-1.29,0,-.29,.642,1.88,0x726958,12)
 g.pillar(1.854,-1.814,0,2.762,.105,0x8b3022)
 bush(g,1.835,.068,-1.45,.541,7)
 vine(g,-1.254,2.574,-2.066,1.26,11,.74)
 bush(g,-1.448,.081,.178,.477,5)
 rock(g,-1.55,0,-.12,.261,1.06,ash,5)
 g.box(-1.178,1.04,.119,.259,.902,.073,0x847e6e)
 plate(g,4,-1.178,1.04,.158,.253,.883)
 for(let i=0;i<8;i++)herb(g,-1.223+.36*sin(i*7),.086,.462+i*.11,.461)
 rod(g,[-1.79,.04,-1.44],[-1.74,2.13,-1.46],.104,wood,.072)
 for(let i=0;i<15;i++){
  const x=-1.69+cos(i*8)*1.04,z=-1.54+.7*sin(i*8),h=2.37+.21*cos(i*7)
  rod(g,[-1.74,1.62,-1.46],[x,h,z],.045,wood,.015)
  herb(g,x,h,z,.41)
 }
}
function moon(g){
 paving(g,6,5,.33,.33,.648,.528)
 lathe(g,0,0,[[1,0],[1,.117],[.95,.158],[.764,.158],[.76,.209],[.563,.904],[.542,.92],[.347,.92],[.312,.896],[.312,.13]],0x858885,8,PI/8)
 g.around(4,()=>{
  for(const [x,id] of [[0,7],[1,8]])g.local(0,0,x*PI/4,()=>{
   g.box(0,.203,.705,.527,.037,.031,light)
   plate(g,id,0,.545,.622,.393,.584,.16)
   for(const s of sides)rod(g,[s*.235,.242,.705],[s*.184,.839,.548],.011,light)
  })
 })
 g.box(-.48,1.956,-1.52,3.36,3.912,.318,0xf2eddf)
 g.box(1.312,1.91,-1.53,.326,3.12,.22,0xe4b027)
 for(const s of sides){
  g.box(-.44+s*1.515,1.994,-1.353,.026,3.53,.023,0xc1a137)
  g.box(-.44,1.994+s*1.754,-1.353,3.03,.025,.023,0xc1a137)
 }
 plate(g,6,-1.33,2.003,-1.35,1,2.99)
 plate(g,15,.275,1.842,-1.348,1.37,2.986)
 for(const s of sides)g.box(-2.04+s*.49,.275,-.61,.23,.44,.391,ash)
 g.box(-2.04,.529,-.61,1.53,.078,.45,0xc29746)
 willow(g,2.295,-.425,3.52)
 for(const s of sides)bush(g,s*1.349,.07,-.863,.347,1)
 mesh(g,.6,.6,.73)
}
function yongan(g){
 paving(g,8,7.8,2.07,2.328)
 slab(g,4.14,4.656,.282,.188,0x817d75)
 for(let i=0;i<34;i++)g.box(-1.18,.296,(i-16.5)*.186,1.06,.109,.179,i%3?0x7c6151:wood)
 for(const x of [-1.61,-.78])g.box(x,.129,0,.13,.258,6.31,ink)
 g.local(-.146,-.214,0,()=>{
  rock(g,.697,.04,1.445,.656,1.255,0xd3cbb5,6)
  rock(g,1.17,.08,1.486,.42,.738,0x9f9b94,5)
  for(let j=0;j<34;j++){
   const a=2.4*j
   rock(g,.743+.718*cos(a),.098,1.576+.571*sin(a),.107+.039*sin(j*3),.131+.041*sin(j*8),j%2?0xbcb7a3:light,j)
  }
  for(const s of sides)rock(g,.703+s*.503,.188,1.719,.246,.57,0xafa899,6+s)
  plate(g,5,.685,.721,1.951,.931,.365,.178)
  for(let i=0;i<7;i++)herb(g,.634+.526*cos(i),.23,1.585+.427*sin(i),.301)
 })
 for(const x of [-2.285,2.385])bush(g,x,.204,-2.34,.49,6)
 for(const s of [0,1])g.local(s?3.13:0,s?0:-3.05,s?-PI/2:0,()=>{
  g.box(0,2.125,0,6.25,4.25,.36,0x494541)
  for(let j=-3;j<=3;j++){
   const x=j*.855
   g.surface('glass',()=>g.box(x,1.72,.2,.813,2.62,.046,0x54969d))
   g.box(x-.421,1.752,.267,.06,2.95,.062,0x252c32)
   g.box(x,2.571,.265,.841,.042,.047,ink)
   g.box(x,3.477,.251,.846,.534,.103,0x875332)
   g.box(x,3.224,.249,.855,.046,.126,0xe0b16c)
  }
 })
}
function county(g){
 paving(g,3.11,3.39,.248,.248)
 ring(g,.226,.451,.244,0xbab6a7,36)
 wall(g,0,-.862,0,3.51,2.39,true)
 g.box(0,.874,-.746,1.451,1.511,.124,light)
 plate(g,9,0,.887,-.678,1.32,1.399)
 wall(g,-.893,0,PI/2,1.85,1.955,true)
 g.surface('brick',()=>g.box(-.803,.971,0,.056,1.942,1.71,0xab4a2a,2))
 for(let i=0;i<4;i++)g.box(.771,.291,-.33+i*.39,.137,.581,.068,wood)
 g.box(.77,.608,.17,.151,.072,1.858,wood)
 rod(g,[-.938,2.332,-.03],[.43,2.332,.015],.039,wood)
 rod(g,[.014,.474,0],[.014,2.341,0],.009,0xba985e)
 bucket(g,.014,0,.208,.118,0x746252)
}
function newCourt(g,c=0x67452d){
 wall(g,0,-1.69,0,4.45,2.516)
 lattice(g,-.653,-1.564,1.115,.863,1.496)
 wall(g,-2.078,0,PI/2,3.264,2.225,true)
 g.box(1.011,1.041,-1.589,1.13,2.082,.13,c)
 for(let i=0;i<7;i++)g.box(.56+i*.151,1.026,-1.501,.014,1.921,.025,0x382920)
 for(const x of [.914,1.089])g.pillar(x,-1.457,.887,.167,.03,0xa18142)
 pot(g,-1.462,-1.047,.079,.255)
 vine(g,-1.652,2.418,-1.391,1.419,4,.34)
 vine(g,-1.49,2.418,-1.379,1.071,1,-.33)
 for(let j=0;j<5;j++)herb(g,-1.827,.068,-.873+j*.47,.182+.075*sin(j),12)

}
function tong(g){
 paving(g,2.8,3.27,.308,.308)
 ring(g,.3,.463,.113,0x949287)
 wall(g,0,-1.015,0,2.806,2.55,true)
 plate(g,10,-.625,1.22,-.916,.292,.682)
 vine(g,.738,2.407,-.744,1.314,7,.394)
 vine(g,1.09,2.411,-.778,1.81,6,-.178)
 bush(g,-.89,.234,-.281,.344,12,true)

 g.surface('metal',()=>{
  rod(g,[-.14,.112,-.07],[-.14,1.06,-.07],.039,ash)
  rod(g,[-.14,1.06,-.07],[.462,1.06,-.07],.04,ash)
  rod(g,[.45,1.073,-.07],[.45,.889,-.07],.04,ash)
  for(const x of [-.079,.26,.418])rod(g,[x,1.06,-.07],[x+.044,1.06,-.07],.057,0x43474a)
  g.box(.031,1.154,-.061,.207,.036,.04,0x903622)
 })
 bucket(g,.694,.079,.105,.191,0x587582)
 pot(g,-.922,-.235,.078,.182)
}
function bei(g){
 paving(g,5,4.5,.399,.399,.315,.189)
 newCourt(g)
 ring(g,.39,.328,.129,0x928b7c,22)
 for(let i=-3;i<=3;i++)g.box(0,.36,i*.124,.97,.051,.118,[wood,0x966946,0x9b7753][Math.abs(i)%3])
 for(const x of [-.38,.38])g.box(x,.4,0,.069,.043,.927,wood)
 g.box(.949,.221,.077,.513,.305,.352,0xbcb796)
 g.box(.949,.38,.077,.54,.027,.367,light)
 bucket(g,.918,.078,.394,.165,0x717b7d)
 bush(g,-1.429,.328,-1.055,.339,9,true)
}
function clear(g){
 newCourt(g,0x4f463c)
 paving(g,4.9,4,.285,.285)
 ring(g,.274,.444,.122,light)
 lathe(g,0,0,[[.394,.124],[.394,.274],[.382,.284]],0x7d6252)
 for(let k=0;k<3;k++)pot(g,-1.01,.39+k*.42,.078,.172)
 bucket(g,.78,-.24,.082,.179,0x777e7d)
 bush(g,-1.035,.25,.39,.354,3,true)
 rod(g,[-1.94,1.94,-1.2],[1.86,1.82,-1.22],.008,ink)
 for(let i=0;i<3;i++)g.box(-.781+i*.44,1.472,-1.22,.386,.76,.017,[0x657787,0xc9bca5,0xa7b0a3][i])
}
function cinnabar(g){
 paving(g,4.65,4,.855,.329)
 slab(g,1.7,.65,.342)
 mesh(g,1.7,.65,.283)
 for(const s of sides)for(let i=-1;i<=1;i++){
  g.box(1.017*i,.574,s*.503,.112,.673,.11,light)
  g.box(1.017*i,.931,s*.503,.154,.066,.154,ash,0,.072,.072)
  if(i!==1){
   g.box(i*1.017+.504,.672,s*.503,.948,.072,.081,light)
   for(let k=1;k<6;k++)g.box(i*1.017+k*.169,.493,s*.503,.042,.29,.041,light)
  }
 }
 wall(g,0,-1.66,0,4.58,2.52)
 lattice(g,.035,-1.49,1.96,.893,1.42)
 for(const s of sides){
  pot(g,1.41*s,-.925,.072,.313)
  bush(g,1.41*s,.374,-.925,.42,17,true)
  vine(g,1.668*s,2.344,-1.345,1.502,9,s*.44)
 }
}
function floral(g){
 paving(g,3.75,3.66,.26,.26)
 ring(g,.256,.539,.198,0xb4aa97,32)
 g.around(12,()=>plate(g,14,0,.302,.457,.197,.307))
 for(const y of [.138,.477])lathe(g,0,0,[[.45,y],[.467,y+.012],[.445,y+.027]],light)
 wall(g,0,-1.37,0,3.735,2.61,true)
 lattice(g,.16,-1.216,1.11,.793,1.34)
 for(let i=0;i<5;i++){
  const r=.157+.064*cos(i)
  pot(g,i*.47-1.34,-.784,.074,r)
  bush(g,i*.47-1.34,.07+r,-.784,r*1.69,6+i,true)
 }
 vine(g,-1.149,2.395,-1.081,1.494,4,-.488)
 vine(g,-1.212,2.38,-1.067,1.948,2,.35)
}
function gold(g){
 paving(g,4,4,.293,.293,.44,.23)
 wall(g,0,-1.56,0,4.183,2.336)
 for(const x of [-1,1])lattice(g,x,-1.38,.51,.586,1.74)
 slab(g,.58,.58,.32,.142)
 for(let i=0;i<5;i++)g.box(.029,.371,.153*(i-2),.785,.055,.15,i%2?0x766049:0x7f6d55)
 for(let j=0;j<12;j++){
  const pt=i=>[.092*cos(i*PI/6),.447+.054*sin(i*PI/6),.018]
  rod(g,pt(j),pt(j+1),.013,0xb89551)
 }
 pot(g,-.89,.02,.084,.312)
 bush(g,-.89,.395,.02,.334,8)
 g.box(.57,.345,-.916,1.484,.07,.391,0x96694b)
 for(const s of sides)g.box(.57+s*.58,.167,-.916,.183,.331,.373,ash)
 bucket(g,.88,-.925,.381,.148,0x79644c)
 vine(g,-.364,2.167,-1.186,1.388,17,.36)
}
function source(g){
 paving(g,3.66,3.32,.27,.27)
 ring(g,.265,.532,.139,0x868579)
 for(let j=0;j<3;j++)g.around(14,()=>g.box(0,.123+j*.089,.37,.156,.081,.077,(j===1?0x847462:ash)))
 wall(g,0,-1.324,0,3.76,2.647,true)
 lattice(g,-.548,-1.214,1.36,.906,1.498)
 pot(g,.94,-.318,.077,.277)
 bush(g,.94,.326,-.318,.473,4)
 vine(g,.866,2.511,-1.106,1.688,9,.63)
 vine(g,1.01,2.519,-1.084,1.244,9,-.422)
 g.box(-.821,.146,.233,.277,.155,1.161,ash)
 bucket(g,-.818,.236,.33,.148,0x9f7e61)
}
function silver(g){
 paving(g,4.9,4.86,.231,.231)
 ring(g,.227,.329,.131,light,24)
 lathe(g,0,0,[[.297,.328],[.299,.351],[.267,.366],[.154,.433],[.045,.447],[0,.449]],0xb0ae9c)
 for(const x of [-.056,.056])g.box(x,.476,0,.024,.068,.028,ink)
 g.box(0,.51,0,.144,.027,.037,wood)
 for(const s of sides)wall(g,s*1.54,-1.324,0,1.9,2.74)
 g.box(0,2.444,-1.324,1.437,.61,.167,0xe0dac9)
 g.box(0,2.017,-1.246,1.54,.226,.161,0x332522)
 for(const s of sides){
  g.box(s*.56,1,-1.208,.123,2,.11,0x302322)
  g.box(s*.492,1,-1.148,.013,2,.024,0x963f31)
 }
 g.box(-.249,.97,-1.213,.481,1.892,.054,ink)
 plate(g,13,-.249,.97,-1.18,.481,1.89)
 plate(g,11,.814,1.113,-1.234,.183,.319)
 plate(g,12,-.371,2.029,-1.151,.205,.129)
 g.box(-.139,1.248,-1.163,.046,.062,.057,0x936f44)
 bucket(g,-.913,.079,.076,.19,0x597885)
 pot(g,1.213,-.582,.079,.204)
 bush(g,1.213,.283,-.582,.51,5,true)
 vine(g,-1.213,2.521,-1.097,1.778,11,.661)
 vine(g,-1.044,2.513,-1.076,1.314,7,-.35)

}
function ascent(g){
 paving(g,3.79,3.562,.373,.224,.318,.206)
 wall(g,0,-.517,0,3.87,2.57,true)
 slab(g,.73,.43,.247,.129,0x81796c)
 g.box(0,.521,-.384,.678,.407,.132,light)
 g.box(0,.517,-.312,.575,.317,.032,0x626057)
 for(let i=-1;i<=1;i++)g.box(-.014,.285,.185*i,1.089,.049,.178,i?0x916e48:0x876549)
 bucket(g,.832,.077,.074,.193,0x919692)
 for(let j=0;j<7;j++)herb(g,-.79-.257*sin(j),.072,-.161+j*.111,.264+.114*cos(6.97*j),12)
 vine(g,-.958,2.424,-.289,1.786,23,-.241)
 vine(g,-.799,2.424,-.285,1.371,3,.313)

}
// A single slab with two real holes. The crescent's outer circle and
// concave inner arc meet at their tips. Scale the lip about each opening.
function eclipse(g){
 paving(g,4,3.5,.922,.477)
 const crescent=[]
 for(let i=0;i<=32;i++){
  const a=PI*i/32
  crescent.push([.33+.346*sin(a),-.346*cos(a)])
 }
 for(let i=1;i<32;i++){
  const a=PI*i/32
  crescent.push([.33+.139*sin(a),.346*cos(a)])
 }
 const holes=[circle(.338,56).map(([x,z])=>[x-.367,z]),crescent]
 function lip(i,scale){
  const x=i?.45:-.367
  return holes[i].map(([u,v])=>[x+(u-x)*scale,v*scale])
 }
 const plane=[rectangle(1.85,.96),lip(0,1.22),lip(1,1.22)]
 const [rim,...voids]=plane.map(path=>path.map(([x,z])=>new Vector2(x,z)))
 const points=plane.flat().map(([x,z])=>[x,.334,z])
 g.surface('stone',()=>{
  for(const [a,b,c] of ShapeUtils.triangulateShape(rim,voids))g.triangle(points[a],points[c],points[b],light)
  const cut=(a,b,y,h,color)=>{
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length,p=([x,z],Y)=>[x,Y,z]
    g.quad(p(a[i],y),p(a[j],y),p(b[j],h),p(b[i],h),color)
   }
  }
  cut(plane[0],plane[0],.334,.018,ash)
  for(let i=0;i<2;i++){
   cut(lip(i,1.22),lip(i,1.17),.334,.315,ash)
   cut(lip(i,1.17),lip(i,1.065),.315,.315,0x878984)
   cut(lip(i,1.065),holes[i],.315,.29,light)
   cut(holes[i],holes[i],.29,.117,0x5e5e55)
  }
 })
 willow(g,-1.65,-1.35,2.95)
 for(let j=0;j<6;j++)herb(g,-1.41+j*.56,.06,-1.28+.11*sin(j*2),.24+.09*sin(j*4))
}
const shapes={
 yardQingluo:[qingluo,circle(.24)],yardRang:[rang,rectangle(2.33,1.61)],
 yardWan:[wan,rectangle(1,1)],yardMoon:[moon,circle(.312,8)],
 yardTong:[tong,circle(.3)],yardBei:[bei,circle(.39)],yardCounty:[county,circle(.226)],
 yardYongan:[yongan,rectangle(4.14,4.656)],yardClear:[clear,circle(.274)],
 yardCinnabar:[cinnabar,rectangle(1.7,.65)],yardFloral:[floral,circle(.256)],
 yardSource:[source,circle(.265)],yardGold:[gold,rectangle(.58,.58)],
 yardSilver:[silver,circle(.227)],yardEclipse:[eclipse,rectangle(1.55,.83)],yardAscent:[ascent,rectangle(.73,.43)]
}
const heights={
 yardQingluo:1.729364,yardRang:2.057759,yardWan:2.924698,yardMoon:3.912,
 yardTong:2.587759,yardBei:2.553759,yardCounty:2.427759,yardYongan:4.25,
 yardClear:2.553759,yardCinnabar:2.557759,yardFloral:2.647759,yardSource:2.684759,
 yardGold:2.373759,yardSilver:2.777759,yardEclipse:2.634817,yardAscent:2.607759
}
export const springYards={}
for(const [name,[build,water]] of Object.entries(shapes)){
 const entry=yards[name]
 const curb=Math.max(...water.map(p=>Math.abs(p[0])))+.119
 springYards[name]={...entry,build(g){
  build(g)
  if(name!=='yardYongan'&&name!=='yardRang')patina(g,curb,1.41)
 },water,regions:[],court:name==='yardSilver',height:heights[name]}
}
