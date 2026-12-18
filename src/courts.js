import {hall,roof,tablet,base,stair,lamp,arch} from './gardens.js'
const {PI,sin,cos}=Math,deg=PI/180,sign=[-1,1]
const gold=0xedaa45, red=0xb53323, blue=0x2c506a, creamy=0xe3ddd0, stone=0xc1b8a7, iron=0x3b3835
const model=(label,x,z,a,regions,height,build,view,photos,description,evidence,remove=[])=>({
 label,x,z,angle:a*deg,regions,height,build,view,photos,description,evidence,remove
})
export const courts={
 court313:model('泮池',-125.11,53,0,[[-19,-11,18,13]],3.118178,pan,
  [-125.55,54.76,1.25,39,26,66],
  ['https://commons.wikimedia.org/wiki/File:Jinan_Confucian_Temple_2009-09_02.JPG','https://k.sina.com.cn/article_2115973751_7e1f3277001010c23.html'],
  '济南府学文庙外泮池，北岸为直边，五孔泮桥贯通南北。',
  '桥线及水面采用地图轮廓。核对航拍与侧面照后还原五孔、抬升的桥面和白石栏板。拱矢和桥宽按比例估计。',[600736302]),
 court348:model('明伦堂',-173.05,-102.82,18.63,[[-11.15,-8.12,11.15,8.89]],10.54,minglun,
  [-173.05,-102.82,4.24,27,11,25],
  ['https://sd.sina.cn/news/2015-06-02/detail-icpkqeaz6503549.d.html?from=qudao'],
  '府学文庙学宫的正殿。面阔五间，单檐歇山顶，设彩绘斗拱。',
  '按文献采用面阔 20.3 米、进深 13.4 米、通高 10.54 米。照片确认黄瓦、深蓝梁枋和红柱。檐坡与台基分配为估算。'),
 court373:model('尊经阁',-182.23,-132.91,16.82,[[-9.61,-7.52,9.61,8.28]],18.08,zunjing,
  [-182.23,-132.91,8.64,31,15,14],
  ['https://storage.tmtsp.com/562f0ec827f38e900d00049f/20230703/f07dcb7d3f9f90e5e295a4315ae52018.png?x-oss-process=image%2Fresize%2Cw_640','https://commons.wikimedia.org/wiki/File:Jinan_Confucian_Temple_2009-09_05.JPG'],
  '府学文庙北侧藏书阁，双层黄瓦重檐，二层有朱红围栏。',
  '公开尺寸为面阔 18.4 米、进深 13.2 米、室内地坪至宝顶 16.88 米。参考正面照与修建期间北侧照，台基高度设为 1.2 米。'),
 court331:model('关帝庙',-136.95,251.88,-84.23,[[-4.48,-16.18,4.33,9.31],[-8.74,-2.26,-4.48,9.31],[-9.14,9.31,9.08,16.35]],7.01,guandi,
  [-152.78,249.88,2.65,10.9,10,-89.3],
  ['https://commons.wikimedia.org/wiki/File:Temple_of_Lord_Guan_in_Furong_Street_2010-05.JPG'],
  '芙蓉街中段东侧的关帝庙，坐东朝西，山门正对省府东街。',
  '对照旧照重建单开间庙门、灰瓦、红柱与灯笼。三间正殿和两侧配房依院界、文字说明估计。'),
 court198:model('天主教堂',-618.36,363.46,-.36,[[-8.89,-13.72,8.89,13.73],[11,89.7,18.45,92]],23.5724,catholic,
  [-618.36,367.4,10.22,45,14,29],
  ['https://k.sina.cn/article_1762621662_690f78de00100n5pk.html'],
  '将军庙街天主堂，石砌外墙，青瓦卷棚顶。院南设西式石券门。',
  '按礼拜堂独立轮廓落位，参考正面及院门照片表现彩色圆窗、十字架与券柱。山墙弧度、总高、南门位置和钟塔细部仍有推估。'),
 court268:model('武中奇书法镌刻作品展览馆',-962.14,528.76,-4.73,[[-27,-13.15,27,13.15]],7.564,wuzhongqi,
  [-961.04,538.12,3.48,19.3,9,3],
  ['https://news.e23.cn/jnnews/2025-01-20/2025012000076.html'],
  '五龙潭西侧的武中奇书法篆刻作品展览馆。地图名称中“篆刻”作“镌刻”。',
  '按入口照片表现四根方石柱、白墙、门前宽阶和灰瓦。三列展厅、南北连廊围合两院，屋脊及配房高度按轮廓估算。'),
 court324:model('育竹堂',-756,926,-.87,[[-10,-4.7,9,4.7],[-22.8,-1,-8,2.5],[-22.8,-.5,-19,17],[-22.8,16.5,-13.25,30.4]],7.814,youzhu,
  [-757.2,927.9,3,23,16,-9],
  ['https://k.sina.com.cn/article_2011075080_77de9208020012sv4.html','https://k.sina.cn/article_6588955509_188bb7b7500100dteb.html'],
  '李清照纪念堂西院易安旧居，地图作“育竹堂”，资料记载正厅门额为“有竹堂”。',
  '参考纪念堂组群照片的灰瓦、深色柱、石栏及园池配置，正厅和曲廊按西院轮廓复原。未确认正厅特写，立面与檐高推估。'),
 court436:model('藕香榭',-656.67,-292.38,2.65,[[-6.15,-6.1,6.15,6.1],[-31,-1.75,-6,1.75]],8.064,ouxiang,
  [-656.67,-292.38,3.54,21,13,-33],
  ['https://k.sina.com.cn/article_2115973751_7e1f327700100rx2n.html'],
  '大明湖西南岸的临水建筑，南侧为荷区。',
  '侧面照片可见灰瓦、红柱、栏板与粉墙，主体按地图水上轮廓布置。西向引桥、门窗和荷丛范围为推定。'),
 court518:model('余乐榭',-887.05,610.45,-3.84,[[-7.2,-1.41,6.61,1.41],[-3.32,-2.1,3.32,2.1]],5.574,yule,
  [-887.05,610.45,2.67,13.6,11,-20],
  ['https://gs.ctrip.com/html5/you/sight/jinan128/1697079.html'],
  '回马泉旁的余乐榭，临池围白石栏，两翼接廊。',
  '按回马泉实拍核对深色木柱、彩枋、灰瓦和白石护栏。主榭开间及连廊走向取自底图，出檐、抱厦和标高推定。'),
 court564:model('潜确亭',-949.54,475.83,71,[[-2.42,-2.42,2.42,2.42]],4.02,qianque,
  [-949.54,475.83,1.94,8.35,8,98],
  ['https://upload.wikimedia.org/wikipedia/commons/4/40/SSID-11390018_%E7%B6%A0%E8%89%B2%E6%B3%89%E5%9F%8E%EF%BC%9A%E6%BF%9F%E5%8D%97%E5%9C%92%E6%9E%97%E9%9B%86%E9%8C%A6.pdf#page=39'],
  '五龙潭西北隅的圆形茅亭，仿木柱，下设石桌凳。',
  '地方志记载圆形茅亭与仿木柱。园林画册五龙潭页的圆亭照片未单独题名，按其座凳、檐口、六柱与地台比例推估。')
}

function pan(g){
 // Actual projected boundary, separate from the axis of the bridge.
 const path=[[-145.28,48.88],[-143.25,56.22],[-136.43,61.8],[-125.55,65],[-115.38,60.98],[-108.4,53.48],[-108.35,40.83],[-145.28,48.88]]
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[X,Z]=path[i],n=Math.ceil(Math.hypot(X-x,Z-z)/2.12)
  for(let j=0;j<n;j++){
   const u=x+(X-x)*(j+.5)/n,v=z+(Z-z)*(j+.5)/n
   if(Math.abs(u+126.98-(v-44.38)*.126)<2.53)continue
   g.local(u+125.11,v-53,-Math.atan2(Z-z,X-x),()=>{
    const l=Math.hypot(X-x,Z-z)/n
    g.box(0,.354,0,l+.13,.708,.57,stone,2)
    g.box(0,.67,0,l+.12,.15,.67,creamy)
    g.box(l/2,.97,0,.184,1.03,.184,stone)
    g.box(l/2,1.53,0,.207,.142,.207,creamy,0,.124,.124)
    g.box(0,1.046,0,l,.52,.122,creamy)
    g.box(0,1.352,0,l,.093,.18,stone)
   })
  }
 }
 // Five rising spans, each with an inner vault, voussoirs and solid spandrel.
 g.local(-.48,2.05,7.18*deg,()=>{
  const half=10.76,step=half*2/5,w=1.92
  const deck=z=>.72+1.31*(1-(z/half)**2)
  for(let bay=0;bay<5;bay++){
   const c=(bay-2)*step
   const v=(j,h,s)=>{
    const z=c+(j/12-.5)*step
    const y=.09+(1.42-.188*Math.abs(bay-2))*sin(PI*j/12)
    return [s*w,h===2?deck(z):y+h*.215,z]
   }
   for(let j=0;j<12;j++){
    const point=(k,h,s)=>v(k+j,h,s)
    g.quad(point(0,0,-1),point(0,0,1),point(1,0,1),point(1,0,-1),0x83796a)
    g.quad(point(0,2,-1),point(0,2,1),point(1,2,1),point(1,2,-1),0xc5bdad,7,0,0,.7,.066)
    for(const s of sign){
     g.quad(point(0,0,s),point(0,1,s),point(1,1,s),point(1,0,s),j%2?0xa8a398:0xbcb4a5)
     g.quad(point(0,1,s),point(0,2,s),point(1,2,s),point(1,1,s),stone,7,0,0,.07,.11)
    }
   }
  }
  for(const s of sign){
   for(let i=0;i<=15;i++){
    const z=half*(2*i/15-1),y=deck(z),x=s*(w-.13)
    g.box(x,y+.45,z,.235,1.04,.235,creamy)
    g.box(x,y+1.019,z,.255,.15,.255,stone,0,.121,.118)
    if(i===15)continue
    const p=(k,h,X=x)=>[X,deck(z+k*2*half/15)+h,z+k*2*half/15]
    for(const X of [x-.073,x+.073])g.quad(p(0,.02,X),p(0,.789,X),p(1,.789,X),p(1,.02,X),creamy)
    g.quad(p(0,.789,x-.073),p(0,.789,x+.073),p(1,.789,x+.073),p(1,.789,x-.073),stone)
    g.quad(p(.12,.17,x+s*.079),p(.12,.66,x+s*.079),p(.88,.66,x+s*.079),p(.88,.17,x+s*.079),stone)
   }
   for(let j=0;j<4;j++)g.box(0,.09*(4-j),s*(half+.17+j*.335),w*2,.18*(4-j),.34,stone)
  }
 })
}
const clay=0xe6ac42
function painted(g,y,w,d,n){
 g.around(2,()=>{
  const b=(w-.894)/n
  for(let k=0;k<2*n+1;k++){
   const x=b*(k*.5-n*.5)
   g.corbel(x,y-.02,d/2-.15,blue,0x447773,.55)
   g.box(x,y-.79,d/2-.12,.166,.142,.26,gold)
  }
  g.panel(0,y-.48,d/2-.202,w-.61,.71,0xd3e3f1,4)
  g.box(0,y-.9,d/2-.231,w-.68,.12,.24,blue)
 })
}
function minglun(g){
 base(g,22,15.3,1.09)
 stair(g,0,7.65,5.3,1.09,7)
 hall(g,20.3,13.4,1.09,5.44,5,348,{wall:red,post:red,rise:3.526,tint:clay,porch:1.62})
 painted(g,6.53,20.3,13.4,5)
 for(const k of sign)g.rail(k*7,1.09,7.32,7.5,stone,true)
}
function zunjing(g){
 base(g,19.2,14.1,1.2);stair(g,0,7.05,6,1.2,7)
 hall(g,18.4,13.2,1.2,5.98,5,0,{wall:red,post:red,rise:3.22,tint:clay,porch:1.69})
 painted(g,7.18,18.4,13.2,5)
 g.box(0,8.57,0,13.5,.41,8.97,red,5)
 hall(g,12.67,8.53,8.74,5.03,3,373,{wall:red,post:red,rise:3.46,tint:clay,porch:.63})
 painted(g,13.77,12.67,8.53,3)
 g.around(2,()=>{
  g.rail(0,8.81,4.32,13.26,red)
  g.box(0,9.13,4.31,13.28,.52,.15,red)
  for(let j=-4;j<=4;j++)g.panel(1.45*j,9.128,4.39,1.21,.29,0xd39556,4)
  g.box(0,10.74,4.245,11.76,2.27,.107,red)
  for(let i=-1;i<=1;i++)g.panel(i*4.01,10.84,4.31,3.51,1.78,0xfdb8ad,6)
 })
 g.cap(17.23,.85/1.92,gold)
}
function guandi(g){
 g.local(0,-12.23,0,()=>{
  base(g,8.78,7.85,.56);stair(g,0,3.91,3.57,.56,4)
  hall(g,8.31,7.47,.56,3.93,3,0,{post:red,rise:2.036,tint:0x719080,wall:0x9c452d})
 })
 g.local(-3.63,13.64,0,()=>{
  base(g,5.5,4.92,.265)
  hall(g,5.41,4.75,.265,3.52,1,331,{post:red,rise:1.51,open:true})
  stair(g,0,2.46,3.39,.265,2)
  for(const k of sign){
   g.box(k*1.875,1.77,.13,1.35,3.54,.27,red)
   g.box(k*1.237,1.745,.34,.12,3.49,.48,0x6b2419)
   lamp(g,k*1.8,3.19,2.02)
   const width=k>0?9.62:2.56
   g.local(k*(2.86+width/2),-.21,0,()=>hall(g,width,4.63,.08,3.19,k>0?3:1,0,{simple:true,rise:1.45,wall:0x7b7671}))
  }
 })
 for(const s of sign)g.local(s*3.39,-.23,-s*PI/2,()=>{
  base(g,15.22,1.86,.36)
  hall(g,15.1,1.85,.36,2.85,5,0,{simple:true,rise:1.01,porch:.41,post:0x703829})
 })
}

function cross(g,x,y,z,s){
 g.box(x,y+s*.52,z,.087*s,s*1.04,.079*s,iron)
 g.box(x,y+s*.68,z,.66*s,.086*s,.08*s,iron)
}
function roundel(g,y,z,r){
 const point=(i,R,d=0)=>[r*R*sin(i*PI/16),y+r*R*cos(i*PI/16),z+d]
 for(let i=0;i<32;i++){
  g.triangle([0,y,z],point(i,.22),point(i+1,.22),0xe3bb5a)
  for(const [a,b,c] of [[.22,.64,0x45849b],[.64,.83,0x89545c],[.83,.91,0xc6b698],[.91,1,0xe6dbc5]]){
   g.quad(point(i,a),point(i,b),point(i+1,b),point(i+1,a),c)
  }
  if(i%4===0){
   g.quad(point(i,.87,.05),point(i-1.5,.46,.05),point(i,.19,.05),point(i+1.5,.46,.05),i%8===0?0x477bb1:0x72aeba)
   g.quad(point(i-.085,.13,.06),point(i+.085,.13,.06),point(i+.085,.81,.06),point(i-.085,.81,.06),creamy)
  }
 }
}
function catholic(g){
 const a=8.73,b=13.61,h=15.58
 g.box(0,h/2,0,a*2,h,b*2,0xd1cabd,2)
 // Local grey-tile roof with rounded ridge rather than a loft spire.
 const y=t=>h+4.5*(1-Math.abs(t)**1.57)
 for(let i=0;i<24;i++){
  const t=i/12-1,T=t+1/12
  const p=(v,k)=>[a*v,y(v),b*k]
  g.quad(p(t,1),p(T,1),p(T,-1),p(t,-1),0x605d58,1,i/24,0,(i+1)/24,1)
  for(const k of sign){
   g.triangle(p(t,k),p(T,k),[0,h-.02,k*b],0xd7d0c1)
   const q=(v,o)=>[a*v,y(v)+o,k*(b+.08)]
   g.quad(q(t,-.13),q(t,.16),q(T,.16),q(T,-.13),iron)
  }
 }
 cross(g,0,y(0)+.06,b-.3,1.52)
 g.box(0,4.84,b+.082,16.24,9.68,.18,0xc4bfae,2)
 g.box(0,9.91,b+.21,17.67,.38,.62,stone)
 g.box(0,9.49,b+.22,17.45,.22,.51,iron)
 for(const k of sign){
  g.box(k*7.95,4.91,b+.22,1.3,9.82,.81,0xbcb3a1,2)
  g.box(k*7.95,9.88,b+.22,1.55,.53,.98,stone)
  g.box(k*3.09,5.71,b+.235,.49,6.02,.12,blue)
  g.local(a*k,0,k*PI/2,()=>{
   for(const z of [-9.54,-3.18,3.18,9.54]){
    arch(g,z,4,.074,1.94,5.29)
    g.panel(z,6.74,.089,1.86,5.29,0x627d88)
    for(const s of [-1,0,1])g.box(z+s*.473,6.71,.14,.071,5.24,.067,iron)
    for(let j=0;j<6;j++)g.box(z,4.21+j*.94,.123,1.87,.058,.069,iron)
   }
   for(const z of [-12.72,-6.36,0,6.36,12.72])g.box(z,5.68,.22,.71,11.36,.6,stone,2,.68,.48)
  })
 }
 arch(g,0,.31,b+.23,3.55,4.82)
 g.panel(0,2.52,b+.28,3.61,4.45,0x873527,3)
 stair(g,0,b+.11,4.24,.31,2)
 roundel(g,12.91,b+.19,1.97)
 // Small courtyard gate at the break in the southern boundary.
 g.local(15.06,90.47,0,()=>{
  g.box(0,2.75,0,7.24,5.5,.75,0xaaa396,2)
  arch(g,0,.04,.414,3.24,3.36)
  g.panel(0,1.76,.47,3.06,3.42,0xac3223,3)
  for(const k of sign){
   for(const x of [1.96,3.26]){
    g.pillar(k*x,.57,.37,4.51,.143,stone)
    g.pillar(k*x,.57,.26,.34,.26,creamy,.18)
    g.box(k*x,4.99,.54,.62,.27,.87,stone)
   }
   g.panel(k*2.61,2.9,.423,.78,3.89,0x304a57,6)
   g.box(k*2.64,4.97,.2,2.14,.21,1.28,stone)
  }
  g.box(0,5.65,.1,4.03,.86,1.01,stone)
  g.box(0,6.08,.1,4.36,.25,1.09,creamy)
  tablet(g,198,5.7,.67,2.31)
  cross(g,0,6.12,.03,1.02)
 })
 g.local(0,-10.74,0,()=>{
  g.box(0,18.87,0,4.24,3.01,4.2,stone,2)
  g.roof(20.44,2.4,.06,1.77,0x615f5f,iron,4,0,.27)
  cross(g,0,22.21,0,1.31)
 })
}

const brown=0x52362d,grey=0x7e7975,claret=0x853528
function passage(g,x,z,w,d=2.64,y=.51,rot=0,deck=true){
 g.local(x,z,rot,()=>{
  if(deck)base(g,w,d,y)
  hall(g,w,d,y,2.92,Math.max(2,Math.round(w/3.35)),0,{post:brown,open:true,rise:.91,simple:true})
 })
}
function wuzhongqi(g){
 for(const [x,w,d,side] of [[-19.37,12.8,21.84,1],[1.95,11.87,21.46,-1],[21.98,9.7,21.37,-1]]){
  g.local(x,-1.72,side*PI/2,()=>{
   base(g,d,w,.58)
   hall(g,d-.17,w-.29,.58,4.12,5,0,{post:brown,simple:true,rise:2.38,porch:1.08})
  })
 }
 for(const x of [-8.48,12.21]){
  passage(g,x,11.27,9.22,3.62,.57)
  passage(g,x,-10.43,9.34,4.37,.57)
 }
 g.local(1.95,8.87,0,()=>{
  base(g,11.87,5.49,.64)
  stair(g,0,2.74,9.62,.64,4)
  for(const x of [-4.64,-1.57,1.57,4.64]){
   g.box(x,2.46,2.28,.45,3.64,.46,stone,2)
   g.box(x,4.11,2.28,.82,.4,.73,stone,0,1.1,.92)
  }
  g.box(0,4.57,2.27,11.72,.64,.55,creamy)
  tablet(g,268,4.26,2.96,5.18)
  g.box(0,2.55,.369,2.91,1.42,.126,iron)
  for(let i=0;i<15;i++)for(let j=0;j<5;j++){
   if((i===0||i===14)&&j%2)continue
   g.box(i*.175-1.225,2.13+j*.211,.435,.058,.096,.022,stone)
  }
  for(const x of [-1,1])g.box(4.99*x,.78,3.38,.44,.74,1.57,stone,2)
  for(const k of sign){
   g.box(k*3.06,2.29,.31,2.98,3.32,.18,iron)
   g.panel(k*3.06,2.28,.407,2.61,3.06,0xb5b1a0,6)
  }
  roof(g,13.02,5.6,4.93,1.02,grey,.12,.15)
 })
}
function youzhu(g){
 base(g,17.6,9.12,.73)
 stair(g,0,4.56,4.16,.73,5)
 hall(g,17.22,8.77,.73,4.12,5,324,{post:brown,rise:2.48,porch:1.47})
 for(const k of sign){
  g.rail(k*5.29,.73,4.41,6.24,stone,true)
  g.box(k*1.69,2.55,4.17,.284,2.86,.169,iron)
 }
 passage(g,-20.87,9.3,14.65,3.34,.51,PI/2)
 passage(g,-15.41,1.12,13.97,3.25,.51)
 g.local(-18.11,23.65,PI/2,()=>{
  base(g,13.49,9.46,.49)
  hall(g,13.13,9.03,.49,3.48,3,0,{post:brown,rise:1.74})
  stair(g,0,4.72,3.64,.49,3)
 })
 // Stone footbridge spans the mapped pool at the return of the gallery.
 g.local(-14.08,6.61,0,()=>{
  g.box(0,.495,0,2.29,.24,7.93,stone,7)
  for(const k of sign)g.local(k,0,PI/2,()=>g.rail(0,.611,0,7.62,stone,true))
 })
}
function yule(g){
 for(const k of sign){
  passage(g,k*4.83,-.28,3.85,2.11,.66)
  g.rail(k*4.83,.66,.69,3.76,creamy,true)
 }
 g.box(0,.55,0,6.43,.28,3.91,stone,7)
 for(const k of sign)for(const x of [-2.85,0,2.85])g.box(x,.27,k*1.58,.42,.54,.44,stone,2)
 hall(g,6.38,3.56,.69,3.11,2,0,{post:brown,open:true,rise:1.29})
 g.around(2,()=>{
  g.rail(0,.69,1.84,6.21,creamy,true)
  g.box(0,3.43,1.61,4.12,.48,.29,claret)
  g.panel(0,3.45,1.77,3.98,.29,0xffffff,4)
  roof(g,4.49,2.55,3.87,.91,grey,.11,.23)
 })
}

function ouxiang(g){
 // Narrow approach from the walk along the western bank.
 g.box(-18.27,.694,0,24.88,.33,3.05,stone,7)
 for(const k of sign){
  g.rail(-18.41,.86,k*1.41,24.47,stone,true)
  for(let x=-30;x<=-6;x+=4)g.box(x,.294,k*1.06,.52,.588,.44,stone,2)
 }
 g.local(-30.61,0,-PI/2,()=>stair(g,0,0,3,.86,5))
 g.box(0,.697,0,12.12,.34,12.19,stone,7)
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)g.box(4.96*i,.29,4.97*j,.63,.58,.69,stone,2)
 g.local(0,-1.23,0,()=>hall(g,9.84,7.63,.87,4.32,3,0,{post:claret,rise:2.39,porch:1.06}))
 for(const k of sign){
  g.rail(0,.87,k*5.93,11.82,stone,true)
  g.local(k*5.91,0,PI/2,()=>{
   if(k>0)g.rail(0,.87,0,11.83,stone,true)
   else for(const j of sign)g.rail(j*3.69,.87,0,4.48,stone,true)
  })
 }
 // Return roof faces over the lotus bed.
 g.local(-1.16,3.39,0,()=>{
  g.box(0,2.74,.03,6.31,3.74,2.77,creamy)
  g.box(0,1.33,.03,6.39,.92,2.84,0x958e81,2)
  for(const k of [-1,0,1])g.panel(k*2.01,2.79,1.46,1.96,2,0xf2ded0,k?6:3)
  for(const k of [-3,-1,1,3])g.pillar(k*1.03,1.52,.87,3.82,.157,claret)
  g.box(0,4.61,1.51,6.62,.35,.34,claret)
  g.panel(0,4.61,1.7,6.55,.24,0xffffff,4)
  g.local(0,0,PI/2,()=>roof(g,5.91,7.32,4.91,1.85,grey,.13))
 })
 for(let j=0;j<9;j++)for(let i=0;i<27;i++){
  const x=(i-13)*.685+.43*sin(i*4+j*5),z=6.98+j*.615+.406*cos(i*9-j)
  const h=.33+.127*cos(4*i-3*j),r=.395+.128*sin(i*j-.37*i),c=[0x4a7131,0x5c813b,0x63863e,0x44733d][(i+j)%4]
  const p=k=>[x+r*sin(k*.779),h+.07+.081*cos(k*.779+i),z+r*cos(k*.779)]
  for(let k=0;k<8;k++)g.triangle([x,h,z],p(k),p(k+1),c)
  if((i+j*7)%13===1){
   g.pillar(x,z,.13,.52,.018,0x648342,.014,4)
   g.pillar(x,z,.64,.18,.038,0xee9298,.139,6)
   g.pillar(x,z,.82,.134,.139,0xf6cec2,.028,6)
  }
 }
}
function qianque(g){
 // Reuse the radial sections for the low stone drum seats and the thatch.
 function round(x,z,profile,segments,c,cap=true){
  const p=(k,i)=>[x+profile[i][0]*sin(2*PI*k/segments),profile[i][1],z+profile[i][0]*cos(2*PI*k/segments)]
  const top=profile.length-1
  for(let k=0;k<segments;k++){
   const col=Array.isArray(c)?c[(k*7+k*k+(k%5))%c.length]:c
   for(let i=0;i<top;i++)g.quad(p(k,i),p(k+1,i),p(k+1,i+1),p(k,i+1),col)
   if(cap)g.triangle(p(k,top),p(k+1,top),[x,profile[top][1],z],col)
  }
 }
 round(0,0,[[1.97,0],[1.97,.19],[1.92,.22]],32,stone)
 round(0,0,[[.31,.22],[.235,.74],[.52,.83],[.52,.955]],16,stone)
 for(let i=0;i<4;i++)round(.81*sin(i*PI/2),.81*cos(i*PI/2),[[.16,.22],[.127,.39],[.19,.59],[.17,.668]],10,creamy)
 g.around(6,()=>{
  g.pillar(0,1.49,.22,.072,.168,stone,.118)
  g.pillar(0,1.49,.288,2.51,.104,brown,.092)
  g.local(0,0,PI/6,()=>{
   for(const y of [2.266,2.58,2.78])g.box(0,y,1.295,1.57,.084,.099,brown)
   for(const x of [-.57,-.39,.39,.57])g.box(x,2.43,1.29,.057,.33,.06,brown)
   g.box(0,2.695,1.288,1.5,.157,.064,0x815437)
  })
 })
 g.local(0,0,PI/6,()=>tablet(g,564,2.49,1.425,.985))
 const thatch=[0x805438,0x926144,0x906348,0x805134,0x784933,0x875f3f,0x775238,0x976345,0x8e5c3e]
 round(0,0,[[2.2,2.83],[2.24,2.95],[2.17,3.01],[1.62,3.11],[.38,3.54],[.171,3.67]],89,thatch)
 round(0,0,[[2.2,2.83],[1.28,2.76],[.05,3.35]],38,0x69422e)
 round(0,0,[[.18,3.61],[.147,3.75],[.09,3.79],[.095,3.87],[.01,4.02]],12,brown)
 for(let i=0;i<178;i++){
  const p=k=>[2.219*sin(k*PI/89),2.898,2.219*cos(k*PI/89)]
  g.triangle(p(i),p(i+1),[2.235*sin((i+.5)*PI/89),2.809+.039*cos(i*8),2.235*cos((i+.5)*PI/89)],thatch[i%5])
 }
}
