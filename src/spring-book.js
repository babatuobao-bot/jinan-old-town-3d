// One record per courtyard. Coordinates are local metres. The old OSM
// position remains in registry.json. These observations span several dates.
const deed='https://www.jinan.gov.cn/col2046/art/2008/art_2046_251097.html'
const deed13='https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html'
const survey='https://paper.dzwww.com/shrb/content/20120719/ArticelA21003MT.htm'
const repair='http://www.lixia.gov.cn/col/col36815/art/2026/art_597076df0a5a4ba0868fd864076fa822.html'
const booklet='https://mp.weixin.qq.com/s?__biz=MzU1OTAwODc4Nw==&mid=2247484782&idx=1&sn=7ac1cc8ad1ebcf0d9134eab5313a80e7'
const museum='https://epaper.qlwb.com.cn/qlwb/content/20180809/ArticelB10003FM.htm'
const waterOffice='https://jnwater.jinan.gov.cn/col/col13112/art/2026/art_fd69341010c3485ca3f1ee3cd888e1c1.html'
const entries=[]
// The index preserves published screenshot numbers. Height is the top
// of the local model including adjacent masonry, not the depth of a well.
function add(frame,key,label,address,period,origin,eye,story,detail,sources,photos=[],alias=''){
 const [x,z,angle]=origin
 const [y,d,pitch,yaw=0,dx=0,dz=0]=eye
 const view=[x+dx,z+dz,y,d,pitch,yaw+angle*180/Math.PI]
 entries.push({frame,key,label,address,period,x,z,angle,view,story,description:detail,sources,photos,alias})
}
add(318,'yardQingluo','青萝泉','百花洲 · 书香胡同','影像复原',[30.16,-109.75,-.58],[.639,2.34,24,5],
 '墙头的瓦像一道波浪。顺着墙面从右往左读，三块石牌合成了「青蘿泉」。',
 '参照院景照片制作曲墙、鱼鳞漏窗、三块石牌、八棱圆孔石井和卵石拼花。泉口与盆石尺寸按照片比例估计。',[museum,'https://news.iqilu.com/shandong/shandonggedi/20180517/3919766.shtml'],['https://www.meipian.cn/1xs5zo2s'])
add(316,'yardRang','让水泉','百花洲 · 问山巷旁','影像复原',[67.17,-98.29,1.61],[.824,2.2,25,3],
 '先看水中的石井，再找白墙上的三枚菱形刻字。两者之间还有一圈顺石缝生长的草。',
 '以百花洲现场照片为据，重建分瓣井圈、池岸叠石、盆松、灰瓦和菱形题额。井圈直径、池形与盆栽位置为估计。',[museum,'https://www.sdxc.gov.cn/waplm/wapxw/202209/t20220921_10841832.htm'],['https://www.meipian.cn/2jxc3qhy'])
add(299,'yardWan','院后泉','万家大院 · 后院','2011 年院景',[152,42,0],[.84,3.81,23,-9],
 '无花果树下，假山石紧挨方井。2011 年整修时，井沿换上青石板，石上也添了红色的泉名。',
 '按方井约一平方米的报道和修缮照建模。旧地图点与万家大院相距约六百米，改在大院后院北侧推定取景。井心未经实测。',['https://www.jnpub.com/article/detail/25-1.html','https://news.sina.com.cn/o/2011-08-04/103122933263.shtml'],['https://paper.dzwww.com/shrb/content/20110918/Articel02003MT.htm'])
add(298,'yardTong','同元井','珍池街 · 老院','调查尺寸',[246.85,23.36,-.22],[.715,2.37,29,4],
 '珍池街的这口井用水泥砌成。2012 年调查时井里装有水泵，调查人没能量到水深。',
 '按征名调查所列 0.60 米估作圆形水泥井，另配泵管。水泵型号、井栏高度与院门位置为推定。',[survey,deed13])
add(317,'yardMoon','步月泉','县西巷 · 珍池东','2026 年修缮',[257.1,50.95,.17],[1.524,4.89,11,14],
 '张印千曾把院中泉取名「鉴泉」。因重名，2005 年改用他的号「步月」。如今八角井栏上还能看到莲花浮雕。',
 '按修缮报道与现场照片重建八角基座、上收井栏、莲花饰面、题名景墙与长凳。文字节录重排，井位结合珍池与建筑间距推估。',[repair,'https://news.e23.cn/jnnews/2021-09-20/2021092000037.html'],['https://news.e23.cn/jnnews/2026-11-19/2026B1900070.html','https://news.e23.cn/jnnews/2026-11-21/2026B2100001.html'],'鉴泉')
add(300,'yardBei','院北泉','院后街 · 老院','调查尺寸',[63.31,118.01,-.31],[.65,3.6,28,-18],
 '寻访记录里，院北泉平时盖着板。2012 年的调查表记下了那次测得的水深，只有一米六五。',
 '依命名批复和征名表中的院后街 16 号定位，据表列 0.78 米估作圆井。低台与盖板据寻访记录摘要推定。',[deed13,survey,'https://mp.weixin.qq.com/s?__biz=MjM5OTU5MDIzMg==&mid=2652718691&idx=3&sn=f8eb2aece82df121a07c14d17725d1b8'])
add(304,'yardYongan','永安泉','县西巷 · 泉乐坊','商街水景',[284.52,198.98,.01],[.44,3.75,24,19,0,.312],
 '木板路贴着店铺从水面穿过。池子曾借地表水循环，后来暗渠堵塞，街道又为它接通了排水管道。',
 '按泉乐坊商铺、折角池、斜题名石、木板路和观赏鱼建模。水源与流量不作实测表述，池形、店面及尺度为推估。',['https://www.jinan.gov.cn/col23073/art/2024/art_23073_4989656.html','https://sd.sina.com.cn/news/m/2013-08-02/150535902.html'],['https://sjb.qlwb.com.cn/qlwb/content/20130802/ArticelC09003FM.htm','https://www.meipian.cn/1vx8gefu'])
add(305,'yardCounty','县东泉','县东巷 · 老宅过道','2009 年院景',[481.46,265.07,Math.PI-.33],[.73,2.46,25,10],
 '一整块石头凿成了井口。老街坊从前用绳子吊桶取水，井南墙上的兽纹和「芝竹长青」也被记者记了下来。',
 '依县东巷老宅报道做圆形整石井、绳桶、红砖及青石浮雕墙。桶的悬挂高度、兽纹和墙面残缺为推估，不模拟实测水深。',[waterOffice,'https://paper.dzwww.com/qlwb/data/20090901/html/55/content_1.html'],['https://paper.dzwww.com/qlwb/data/20090803/html/40/content_2.html'])
add(301,'yardClear','清泉','王府池子街 · 老院','形制推定',[-109.17,327.6,.35],[.59,3.13,31,21],
 '王府池子旁还藏着一眼名字极简的泉。2007 年的命名批复把「清泉」两字留给了这座老院。',
 '门牌据市政府批复。按泉井汇编检索摘要试作砖石圆井，井口尺寸、砖缝、汲水器具及庭院均属推定。',[deed,booklet])
add(308,'yardCinnabar','朱砂泉','芙蓉街 · 王府池子西','修缮示意',[-140.67,312.85,-.12],[.67,3.51,32,21],
 '旧志记载池水曾流向王府池子。1994 年朱砂泉被覆盖。2026 年 12 月，历下区水务局宣布朱砂泉和步月泉修缮完工。',
 '旧志记录块石长方池 1.70 × 0.65 米，深 1.30 米。井池按旧平面和修缮说明示意，青石栏与不锈钢网按两泉合并工程说明推定，新尺寸未经实测。',[repair,'https://shandong-chorography.org/database/c11/section/1/article/10/','https://shandong-chorography.org/database/b1/section/4/article/33/','https://sd.dzwww.com/sdnews/201706/t20170621_16066480.htm'])
add(303,'yardFloral','水华泉','芙蓉街 · 巷内','寻访推定',[-186.12,330.44,-1.45],[.54,2.45,26,9],
 '芙蓉街有三眼名字相近的泉，叫水芝、水华和水芸。寻访水华泉的孩子们记下了它的雕花井壁。',
 '按批复定位于芙蓉街 61 号。按寻访记录摘要制作圆形雕花井，纹样、井径、周围植物和院墙均属推定。',[deed,'https://mp.weixin.qq.com/s?__biz=MzI5MTc1MzE1MQ==&mid=2247521451&idx=3&sn=f48c5780fa6cf97912014e4ab22cb2e8'])
add(311,'yardGold','金波泉','平泉胡同 · 北段','形制推定',[-34.17,402.73,.02],[.57,2.37,37,11],
 '平泉胡同 6 号院有金波泉，11 号院有银珠泉。这一金一银，在同一份批复里得了名。',
 '门牌与名称见 2007 年批复。没有可靠的井口近照，低石井栏、盖板、黄铜提环与庭院为同街类型示意，不能据此认定实物。',[deed])
add(310,'yardSource','源泉','西更道街 · 老院','形制推定',[-22.57,430.48,-.2],[.57,2.89,31,13],
 '西更道街上，碧玉泉和源泉各在一座院里。源泉只有两个字，却是这口泉的正式名字。',
 '按批复和汇编摘要中西更道街 20 号的同址记录推作砖石圆井，泉名转录有差异，井形待核。未核实修缮现状，井径、砌法与院内器物为示意。',[deed,booklet])
add(309,'yardSilver','银珠泉','平泉胡同 · 南段','2016 年院景',[-49.26,484.01,.03],[.716,2.7,24,-9],
 '这眼泉的盖子很特别。2016 年记者走进院子，看见中间有一口小水井，井口扣着家用锅盖。',
 '报道记有小井和锅盖。实拍仅核对门头，汇编摘要提示石砌圆井。在合并楼块内留出院心，提梁、器物与院形为推定。',[deed,'https://sd.dzwww.com/sdnews/201609/t20160906_14874631.htm',booklet],['https://dzrb.dzng.com/general/0/NEWS3895961NMKOBQMGBIRSX'])
add(306,'yardAscent','昇仙泉','西城根街 · 老院','寻访推定',[-670.47,312.72,.14],[.43,2.48,32,13],
 '在西城根街，寻访者记下的是一口狭长水泥池。旧照里看起来很普通的木板下面，可能就藏着这眼泉。',
 '池口参考寻访记检索摘要取 0.73 × 0.43 米。壁脚嵌石和木盖参考另一篇标为 42 号的老照片，与名录 44 号有异，照片归属待核。',[waterOffice,'https://www.toutiao.com/article/7662301386276635136/'],['https://www.meipian.cn/4lpitrla'],'升仙泉')
add(307,'yardEclipse','日月泉','趵突泉 · 泺苑','日月井推定',[-819.4,907.57,-.15],[.38,2.76,54,2],
 '一块石板上，左边是满圆，右边是弯月。泺苑开街时，街面上设计了日月井和三环井两种水景。',
 '据开街报道和题为「日月同泉」的实拍试作双孔青石板。地图名与日月井的对应待核，未认定为独立天然泉眼，与平阴县同名泉无关。',['https://news.sina.cn/sa/2006-09-29/detail-ikknscsk1005196.d.html'],['https://www.meipian.cn/4ijfx5c2'],'日月井 日月同泉')
export const yards=Object.fromEntries(entries.map(row=>[row.key,row]))
// Look down past the coping. Larger basins need more clearance.
yards.yardMoon.closeUp=[.72,2.32,60]
yards.yardYongan.closeUp=[.39,3.49,44]
yards.yardCinnabar.closeUp=[.41,2.75,68]
yards.yardEclipse.closeUp=[.29,2.34,82]
for(const yard of entries){
 const [x,z,,d,,a]=yard.view
 yard.detailView=[x,z,...(yard.closeUp||[.35,Math.max(1.65,d*.57),59]),a]
}
