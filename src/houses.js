// Estate bounds are in scene metres, from named heritage plots in osm.geojson.
// A wing is positioned separately from the enclosing plot. A small court can
// thus remain open to a well instead of extruding the whole protected parcel.
const {PI,cos,sin}=Math
const ash=0x868581,ink=0x434548,oak=0x59372a,lime=0xe5ded0,hewn=0xc5b9a7,red=0x923c29
const e23='https://news.e23.cn/jnnews/'
const temple=e23+'2024-10-15/2024A1500130.html'
const scholars='https://uci.sdu.edu.cn/info/1218/1996.htm'
const profiles=[
 // name, position, north rotation, inner plot rectangles, court modules
 // [x,z,width,depth,layout] followed by photo and interpretation.
 ['陈冕状元府',-478.56,329.08,.83,[[-24,-17,24,17]],[[7,-7,18,19,1],[7,10,18,14,2],[-10,-7,14,19,2],[-10,10,14,14,1],[20,0,7,33,3],[-20.7,-10,7,12,3],[-20.7,11,7,10,3]],['https://k.sina.com.cn/article_5328858693_13d9fee4502001d9sl.html',scholars],'修缮照可见朱漆木格、灰瓦硬山、院内十字石径与分块草地。西侧为状元井留下开口。'],
 ['寿康楼历史建筑群',-640.1,124.35,1.85,[[-15,-20,17,23]],[[1,-9,30,21,5],[1,12,30,20,1]],[e23+'2024-10-13/2024A1300080.html',scholars],'沿用街景中的红砖山墙、白色券廊、毛石基座和灰砖院门。西式楼与中式院落的分界为推测。'],
 ['题壁堂',-543.11,142.73,1.94,[[-10,-11,10,11]],[[0,0,20,22,4]],[temple,scholars],'据修缮后内院照片处理两层回廊、朱柱、彩枋、白墙和木格窗。'],
 ['升阳观正殿',-567.81,140.19,1.4,[[-6.3,-7.6,6.3,7.6]],[[0,0,12.6,15,6]],[],'依正殿底图取硬山、前廊和台明。'],
 ['张家大院',-76,271,-4,[[-18,-16,7,10],[-6,-25,6,-15],[5,0,16,24]],[[-6,-3,24,24,7],[0,-20,11,10,2],[11,12,10,23,1]],['https://sd.sdnews.com.cn/jinan/sh/202001/t20200102_2660354.htm'],'北屋与两侧厢房围合。参照院内照片处理青色花格、红柱、花窗和挂灯。'],
 ['原双忠祠',-598.52,252.99,2.38,[[-12,-14,22,12],[0,12,22,20],[-22,-21,-9,-6]],[[5,-1,33,25,2],[-17,-14,9,14,3],[11,16,21,7,3]],[],'双忠祠街旧址，留出不匮泉一带的院心。'],
 ['岱宗街28,30,32号传统民居',130.87,-82.47,-2.93,[[-21,-11,20,4],[-2,4,21,16]],[[-14,-3,14,14,1],[0,-3,13,14,2],[14,-3,13,14,1],[10,10,21,11,3]],[],'依门牌与地块排列三组窄院，斜街一面取木格门窗。'],
 ['孙府',-528.78,254.9,5.73,[[-10,-22,10,21]],[[0,-12,19,20,2],[0,10,19,22,1]],[],'南北向两进院，南院留天镜泉井口。'],
 ['路大荒故居',-5.68,28.46,-1.73,[[-15,-14,13,2],[-15,2,2,20]],[[-1,-6,27,15,2],[-7,11,16,17,1]],[],'按不规则保护地块分别建正院与偏院。'],
 ['后宰门街同元楼饭店及后宅传统民居',193.19,6.89,-3.96,[[-15,-14,17,13]],[[1,-4,31,19,1],[1,9,31,7,8]],[],'沿街楼面与后宅分开建模。'],
 ['八旗会馆建筑群',-510.23,-135.48,2.26,[[-16,-15,16,2],[1,2,16,15]],[[0,-6,31,16,2],[9,9,14,12,1]],[],'主厅和东侧院落沿保护范围转折。'],
 ['万家大院',156.88,32.26,4.16,[[-14,-16,14,6],[6,6,14,17]],[[0,-5,27,21,1],[10,11,7,11,3]],[],'依保护范围的折角布置主院和偏房。'],
 ['吴家公馆',-468.42,256.78,3.14,[[-9,-19,9,17]],[[0,-9,18,19,2],[0,9,18,15,1]],[],'按纵长地块分前后院。'],
 ['轱辘把子街一号民居',-54.64,-15.92,10.67,[[-9,-14,9,10],[-5,10,9,15]],[[0,-3,17,22,1],[2,12,13,6,3]],[],'沿街设前屋，北侧保留院心。'],
 ['鞠思敏故居',478,347.75,-1.5,[[-13,-11,13,11]],[[0,0,25,21,2]],[],'按地块保留正屋和两侧厢房。'],
 ['芙蓉巷17，19，21号传统民居',-26.53,495.16,3.53,[[-7,-16,7,16]],[[0,-11,13,10,2],[0,0,13,11,1],[0,11,13,10,2]],[],'按门牌与南北向地块布置三组小院。'],
 ['田家公馆',85.98,42.93,0,[[-5,-16,5,16]],[[0,-7,10,17,1],[0,9,10,13,2]],[],'狭长地块内两进院，地块轮廓来自地图。'],
 ['芙蓉街89号传统民居',-163.09,393.67,2.46,[[-13,-5,13,5]],[[0,0,25,10,2]],[],'按横向宅基地安排长排正房和厢房。'],
 ['西公界街1号传统民居',-498.06,-50.66,.64,[[-7,.8,7,9],[-1.8,-9,7,1]],[[0,5,14,8,2],[3,-4,8,9,3]],[],'地块在西侧退台，灰砖勒脚、白墙和灰瓦取自街区风貌。'],
 ['庠门里4号传统民居',-109.56,-34.84,15.28,[[-6.8,-6.8,6.8,6.8]],[[0,0,13.4,13.4,1]],[],'按近方形宅地围合小院。'],
 ['司家院',221.37,-266.47,6.38,[[-10.6,-13.6,10.6,13.6]],[[0,0,21,27,2]],[],'北屋和厢房围合内院，为司家井保留空间。'],
 ['崇明寺',669.34,53.6,-2.94,[[-23,-23,23,23]],[[0,-11,42,22,1],[0,12,42,22,2]],[],'按地图外围轮廓分两进，院内殿堂形制为推定。'],
 ['江西会馆',207.78,-178.98,4.28,[[-7.6,-5,7.6,5]],[[0,0,15,10,6]],[],'按会馆屋基建立硬山厅堂和石阶。'],
 ['武中奇故居',-898.68,629.61,-3.95,[[-5.3,-5.8,5.3,5.8]],[[0,0,10.6,11.6,6]],[],'以现有屋基为准，传统房屋细节为估算。'],
 ['鞭指巷泰运昌辰旧址',-428.77,541.88,.65,[[-5.7,-3.8,5.7,3.8]],[[0,0,11.4,7.6,8]],[],'临巷建筑保留地图外轮廓。二层窗格和楼高为推定。'],
 ['玉斌府',667.32,-350.72,6.48,[[-8.2,-18,8.2,18]],[[0,-9,16,17,2],[0,9,16,17,1]],[],'沿南北轴分两进围合院落。']
]
const unit=(g,w,d,h,kind,tint)=>{
 const opera=kind===4,foreign=kind===5,fancy=kind===7
 const wall=foreign?0xc6805d:tint,wood=opera||fancy||kind===1?red:oak
 const floors=h>5?2:1,R=d*.5,W=w*.5
 const n=Math.max(1,Math.round(w/3.34)),bay=w/n
 const depth=Math.min(.8,R*.39)
 g.box(0,.16,0,w,.32,d,hewn,2)
 g.box(0,.6,0,w-.13,.57,d-.15,ash,2)
 g.box(0,(h+.88)*.5,-depth*.45,w-.18,h-.88,d-depth-.16,wall,2)
 for(let stage=0;stage<floors;stage++){
  const base=.32+stage*(h-.32)/floors,top=.32+(stage+1)*(h-.32)/floors
  const span=top-base
  g.box(0,top-.2,R-.17,w,.37,.32,foreign?lime:wood,opera||fancy?4:0)
  if(stage){
   g.box(0,base-.02,R-.25,w,.19,depth+.39,wood)
   if(opera||foreign)g.rail(0,base+.09,R+.02,w,foreign?lime:wood,foreign)
  }
  for(let i=0;i<=n;i++){
   const x=-W+i*bay
   g.box(x,base+.11,R-.16,.27,.22,.27,hewn)
   g.box(x,base+span*.5,R-.16,.17,span,.17,foreign?lime:wood)
   if(i===n)continue
   const mid=x+bay*.5,door=!stage&&i===Math.floor(n/2),sill=base+(door?0:.56)
   g.panel(mid,(top+sill-.39)*.5,R-depth+.013,bay-.32,top-sill-.39,0xfdf2db,door?3:6)
   g.box(mid,sill,R-depth+.081,bay-.23,.12,.21,door?hewn:wood)
   if(foreign){
    const radius=(bay-.15)/2
    for(let k=0;k<10;k++){
     const arc=(u,b)=>[mid+cos(u*PI/10)*b,top-1+sin(u*PI/10)*b*.57,R-.07]
     g.quad(arc(k,radius),arc(k+1,radius),arc(k+1,radius-.21),arc(k,radius-.21),lime)
    }
   }
   if(fancy&&stage===0){
    g.pillar(mid,R+.23,top-.94,.66,.29,red,.29,10)
    for(const dy of [-1,-.32])g.pillar(mid,R+.23,top+dy,.07,.156,0xe9c166)
   }
  }
 }
 const rise=Math.min(2.8,.29*d+.17),tip=h+rise
 for(const s of [-1,1]){
  // Front and rear tile pans in three continuous courses with a shallow sag.
  const at=(x,f)=>[x,h+rise*(1-f)-.144*sin(f*PI),s*(R+.47)*f]
  for(let i=0;i<3;i++){
   const a=i/3,b=(i+1)/3
   g.quad(at(-W,a),at(W,a),at(W,b),at(-W,b),0x77777a,1,0,a,1,b)
  }
  g.box(0,h-.057,s*(R+.24),w+.24,.143,.45,0x565353)
  const x=(W-.058)*s
  g.triangle([x,h-.01,-R],[x,h-.01,R],[x,tip,0],wall,2)
  for(const j of [-1,1]){
   const a=[x,h-.1,j*(R+.32)],b=[x,tip,0]
   g.quad(a,b,[x,tip+.17,0],[x,h+.07,a[2]],ash)
  }
 }
 g.box(0,tip+.085,0,w+.25,.21,.27,ink)
 g.box(0,tip+.217,0,w+.42,.054,.34,ash)
 return tip+.244
}
function ensemble(g,plot,index,plants){
 const [x,z,w,d,kind]=plot
 let height=0
 g.local(x,z,0,()=>{
  const place=(u,v,a,b,e,h,t)=>g.local(u,v,a,()=>{
   height=Math.max(height,unit(g,b,e,h,t,index%3===0?0xa69e91:0xd5cfbf))
  })
  const mainH=[0,3.76,3.92,3.52,7.643,7.26,4.56,4.11,6.68][kind]
  const full=[3,6,8].includes(kind)
  if(full){
   if(kind===3&&d>w)place(0,0,-PI/2,d-.78,w-.52,mainH,kind)
   else place(0,0,0,w-.38,d-.76,mainH,kind)
   return
  }
  const base=Math.min(6.7,d*.31,w*.59)
  const sides=Math.min(5.3,w*.213,d*.26)
  const courtW=w-2*sides-1,courtD=d-base-1
  const square=kind===4
  const wingL=courtD-(square?base:0)
  const mid=base*.5-(square?base*.5:0)
  g.box(0,.049,0,w,.098,d,0xb3aa9b,7)
  place(0,(base-d)*.5+.31,0,w-.44,base,mainH,kind)
  for(const s of [-1,1]){
   place(s*(w-sides-.78)*.5,mid,-s*PI*.5,wingL-.78,sides,square?mainH:3.23,kind)
   if(!square&&courtW>5&&courtD>5&&index!==5&&index!==7&&index!==20){
    for(const t of [-1,1]){
     const a=s*courtW*.249,b=mid+t*courtD*.241
     g.box(a,.116,b,courtW*.5-.98,.046,courtD*.48-1,0x778749)
     if(courtW>7){
      plants?.push([x+a,z+b,2.83+(index%3)*.32])
     }
    }
   }
  }
  if(square)place(0,(d-base)*.5-.31,PI,w-.44,base,mainH,kind)
  else{
   const b=d*.5-.24
   for(const s of [-1,1])g.box(s*(w+2.5)*.25,1.29,b,(w-2.5)*.5,2.48,.28,ash,2)
   g.box(0,2.67,b,3.66,.34,.82,oak)
   g.box(0,3.11,b,3.97,.63,1.58,0x67686a,1,3.97,.22)
   for(const s of [-1,1])g.box(s*1.28,1.32,b,.24,2.64,.46,red)
  }
 })
 return height
}
export const houses={}
for(const [index,[label,x,z,deg,regions,plan,photos,description]] of profiles.entries()){
 const plants=[]
 const build=(g,trees)=>Math.max(...plan.map(t=>ensemble(g,t,index,trees)))
 // Dry run of the same placements avoids a second list of roof heights.
 const height=build(new Proxy({local:(x,z,a,draw)=>draw()},{get:(t,k)=>t[k]||(()=>{})}),plants)
 const size=Math.max(...regions.flat().map(Math.abs))
 houses['court'+index]={label,x,z,angle:deg*PI/180,regions,height,build,photos,plants,
  description,evidence:'依据保护范围或建筑轮廓推定。各进院落、尺寸、门窗、植物和内部分隔没有实测。',
  view:[x,z,height*.41,size*2.93,plan.length>1?43:31,deg+15]}
}
