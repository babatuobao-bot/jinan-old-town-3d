# 济南古城三维漫游

[在线漫游](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/)　·　[下载离线网页](https://github.com/babatuobao-bot/jinan-old-town-3d/releases/latest/download/jinan-old-town-3d.html)　·　[完整项目与校验值](https://github.com/babatuobao-bot/jinan-old-town-3d/releases/latest)　·　[建模与审核记录](审核记录.md)　·　[数据许可](NOTICE.md)

## v3.11.0 · 手机浏览

[手机三维 · 西城根街44号门楼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=西城根街44号门楼&quality=mobile&v=3.11.0)　·　[轻量图览 · 无需 WebGL](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/guide.html?place=西城根街44号门楼&v=3.11.0)

手机打开旧链接会自动使用较小的纹理和局部精细模型，远处的建筑细节与植被有所简化。首屏加载时或从右上角「···」点「轻量图览」，可以用静态渲染图继续浏览同一地点。图览覆盖 621 条地点记录，可搜索、切换路线，并按站前后浏览。需要旋转视角或步行时点「进入三维」。单独下载的离线网页需联网才能切到图览，完整工程可直接打开 [dist/guide.html](dist/guide.html)。

如果三维启动中断，再次打开同一个链接时可能直接显示图览。禁用网页存储时手机也优先显示图览。需要再次尝试时可在图览中点「进入三维」。[手机测试与限制](audit/performance.md)

## 百花洲东岸与查找地点

[雨荷居](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=雨荷居&v=3.11.0)　·　[一声度琴馆](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=一声度琴馆&v=3.11.0)　·　[传统工艺工作站](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=济南百花洲传统工艺工作站&v=3.11.0)　·　[22 处取景与依据](audit/baihua.md)

搜索「百花洲」，选择「百花洲东岸院落」查看临院的 22 处近景。在雨荷居的「详情」里也可以回到这份列表。部分馆名沿用旧地图，院落朝向、开间与展品有推定。

![临池的雨荷居模型](audit/yuhe-full0.jpg)

搜索「水岸光影」「古城全景」可直达路线或视角。「蜜雪冰城」或 `mxbc` 可到芙蓉街的步行位置。同名的街区视角与步行入口分别列出，店铺名称不代表目前仍在营业。回到「搜索」可继续上次查找。古城巡游的 36 站在「详情」中提供观赏提示，展开「建模依据与资料」可查来源。

## v3.10 · 府学文庙与附近漫游

[从文庙南口看起](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wenmiao&stop=2&v=3.11.0)　·　[直达海岱文枢](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wenmiao&stop=10&v=3.11.0)　·　[模型前后对照与资料](audit/wenmiao-park.md)

从影壁入文庙，过泮桥、屏门和戟门，沿两庑到大成殿，再去明伦堂和尊经阁。全线 20 站，新增 14 组独立模型。点「详情」查看每处的依据和推定部分。

![府学文庙的屏门](audit/wenmiao-screen.jpg)

在 [西城根街44号门楼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=西城根街44号门楼&v=3.11.0) 点「下一站」，就能沿着街区继续逛。525 个未纳入固定路线的地点各自配有附近 8 站。点「附近漫游」看站序和距起点的直线距离，点「地图」查看分布。顺序按镜头间距离调整，不能用作步行导航。分享链接会带上起点，最近浏览保存在本次页面中。

[桌面站点表](audit/nearby-picker.jpg) · [手机站点表](audit/nearby-phone.jpg) · [路线与切站检查](audit/nearby.json) · [交互测试](audit/nearby-review.json)

## 游览图与明府城院落

[西城根街44号门楼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=西城根街44号门楼&v=3.11.0)　·　[鞭指巷35号门楼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=鞭指巷35号门楼&v=3.11.0)　·　[院落改造前后与建模依据](audit/courtyards.md)

从「导览」打开「游览图」，选中地名后点「前往」。在搜索结果或站点表点「地图」，就能只看筛选结果或当前路线。蓝点标示画面中心，扇面标示镜头朝向。可以拖动、双指或滚轮缩放。地图随网页离线提供。

![浏览器里的古城游览图](audit/visitor-map.jpg)

[手机全图](audit/visitor-map-mobile.jpg) · [附近地点分布](audit/visitor-nearby.jpg) · [西城根街门楼](audit/gate-44-mobile.jpg) · [鞭指巷门楼](audit/gate-35-mobile.jpg)

## 从导览出发

[看古城全景](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?s=5&v=3.11.0)　·　[去灰池泉](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=灰池泉&v=3.11.0)　·　[沿西城根看明城墙](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?place=明代城墙遗址&v=3.11.0)

![默认视角，超然楼与大明湖](audit/online-desktop.jpg)

- **先选一条路线。** 点「导览」，从精选、泉湖古迹或街巷商圈进入。下方只保留当前路线和巡游控制，点路线名展开站点表。点「返回」可以回到换线前的视角。
- **从附近找起。** 「搜索」先列出画面中心附近的八处地点，距离按模型坐标直线计算。最近浏览仅保留本页本次打开的视角。选择「全部地点」可分批查看 621 条记录，也可直接搜索或筛选。
- **看水岸与老宅。** 灰池泉旁增加木栈道、四角亭和岸边绿化。两片老街现有 271 个普通民居轮廓采用街区样式，其中 159 个使用双坡屋顶，37 个带有推定的临街木门。见[水岸取景](audit/explore.md)和[院落复核](audit/courtyards.md)。

[手机导览](audit/explore-routes.jpg) · [站点表](audit/explore-stations.jpg) · [附近地点](audit/explore-nearby.jpg) · [横屏筛选](audit/explore-landscape.jpg)

## 泉巷寻踪

[从青萝泉出发](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wells&v=3.11.0)　·　[步月泉莲花井栏](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wells&stop=5&v=3.11.0)　·　[永安泉游鱼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wells&stop=7&v=3.11.0)　·　[泺苑日月井](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wells&stop=16&v=3.11.0)

从百花洲到泺苑，16 处泉井各有院景和俯看视角。点放大镜看井沿、木盖和水面，点「详情」读泉名的来历。搜索旧名「鉴泉」也能找到步月泉。部分泉位于民居内，导览不表示对外开放。

![十六处泉井的三维院景](audit/wells-court.jpg)

[逐站来源与推定范围](audit/wells-park.md) · [井口特写](audit/wells-detail.jpg) · [手机预览](audit/wells-mobile.jpg) · [步月泉资料卡](audit/wells-story.jpg)

## 分享你所在的街角

打开「导览」后点底部的[古城全景](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?s=5&v=3.11.0)。在右上角「···」中选「复制链接」就能分享路线、视角、光照和雨后状态。走进芙蓉街后，点上方链接图标可以分享[具体门面](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&front=42&v=3.11.0)或当前步行位置。退出步行会回到进入前的路线。直接用步行链接打开时，退出后转到附近的芙蓉街取景点。

[首屏与步行性能实测](audit/performance.md) · [手机首屏](audit/online-mobile.jpg) · [竖屏实拍对照](audit/online-compare-mobile.jpg)

## 街巷近景与材质

[雨后徒步芙蓉街](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&d=42&wet=1&m=1&v=3.11.0)　·　[宽厚里灯市](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=kuanhou&stop=5&m=2&wet=1&v=3.11.0)　·　[贵和南门橱窗](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=quancheng&stop=6&v=3.11.0)　·　[百花书院](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=baihua&stop=4&v=3.11.0)

![浏览器截屏，芙蓉街、恒隆西翼、曲水亭街、宽厚里、贵和南门与百花书院](audit/street-materials.jpg)

沿街可近看门环、瓦口、匾框与陈列柜。点光照菜单中的「雨后街面」，或在徒步时点水滴按钮，观察路面从干燥到积水的变化。可在链接中加 `&wet=1` 直接开启，默认路面干燥。[手机徒步](audit/street-walk.jpg) · [同机位改造前后](audit/street-comparison.jpg) · [材质来源与实景依据](audit/street-materials.md)

## 水岸光影

[湖畔夏荷](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=water&v=3.11.0)　·　[趵突泉三股水](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=water&stop=6&v=3.11.0)　·　[曲水亭街暮色](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=water&stop=4&m=1&v=3.11.0)　·　[画舫夜色](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=water&stop=2&m=2&v=3.11.0)

![网页里的涌泉、荷塘、柳岸和夜间画舫](audit/water-light.jpg)

从「导览」进入十站的「水岸光影」。第一站在大明湖贴近荷叶，第七站靠近五龙潭曲桥。另八站串起原有视角。沿着水边看，可以分别观察泉眼的涌动、柳丝在风中的摆幅和画舫窗灯在湖面的倒影。

点右上角的太阳、落日或月亮，在同一机位切换时段和风力。静风时泉水仍会流动，关闭「水流与风动」可停住画面。系统开启减少动态效果时默认暂停。链接中可加 `&wind=0`、`&wind=1` 或 `&wind=2` 指定静风、微风或和风，加 `&still=1` 暂停。[手机操作](audit/water-phone.jpg) · [同机位前后对比](audit/water-comparison.jpg) · [参考影像和模拟范围](audit/water-park.md)

## 徒步芙蓉街

[从南口牌楼出发](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&v=3.11.0)　·　[灯笼下的夜街](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&d=5&m=2&v=3.11.0)　·　[125 号](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&front=41&v=3.11.0)　·　[会仙楼](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&front=72&v=3.11.0)　·　[关帝庙](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&front=145&v=3.11.0)

![网页运行画面，南口、内街夜景、菠萝饭摊、原教育图书社、89 号和关帝庙](audit/furong-walk.jpg)

从「导览」进入「步行芙蓉街」，点脚印即可自动走到关帝庙。南口牌楼下记作 0 米，庙门在北面约 345 米，连同两端过渡，全程约 356 米。步行范围限于主街，可在街面上前后左右移动、转身看店。两侧院内、店铺室内及支巷深处未开放步行。

- **手动走。** 用 W A S D 移动，按住 Shift 快走，拖动画面环视，空格切换自动步行，Esc 退出。手机用左侧摇杆，另一只手可同时拖动视角。[手机画面](audit/furong-phone.jpg)
- **找一家店。** 点底栏地名从 20 处停靠点跳转，或拖动进度条。打开「沿街门面」，输入「113 号」「冰城」或「西侧」定位。上方光照按钮依次切换日间、黄昏和夜景。[沿街门面索引](audit/furong-index.md)也可逐项打开对应机位。
- **看复原依据。** 「实拍对照」可选 7 组现场照片与模型构图，含全城图集中的南口照片和 6 张街区专用历史照片。可对照[菠萝饭摊](audit/furong-pair-3.jpg)、[芙蓉泉旧泉标](audit/furong-pair-4.jpg)和[山门](audit/furong-pair-5.jpg)。[拍摄年代与出处](audit/furong-ref.md)

145 个条目按门面和开间列出，含侧窗、院门与通道。其中 57 项有照片、地图、门牌或历史名录等线索，54 项仅作业态示意，34 项按街段推定。资料跨越多个年代，部分商户只确认了旧店名和地址，招牌与位置仍为估计。详见[逐段依据](audit/furong-shops.md)和[验收范围](审核记录.md)。

## 古城漫游

从大明湖穿过明府城的街巷，沿护城河游览泉群，再到泉城路与泉城广场。网页提供 **36 个古城巡游视角、43 个沿街近景、30 个园内近景、18 个文庙视角、2 个贴水近景、16 个泉巷近景、20 组全城实拍对照、324 组独立模型**。可在 621 条地点记录中搜索泉池、街巷、园林、古迹、桥梁和商业建筑。

在线版默认超然楼入口在本地 HTTP 冷启动测试中约需 2.90 MB。实拍对照按需加载，手机使用随场景加载的小贴图。近地视角、分区与徒步直达链接会多下载一些资源。

下载离线网页后，用支持 WebGL 2 的 Chrome 或 Safari 直接打开即可。完整工程内请打开 [dist/offline.html](dist/offline.html)。离线版约 33.7 MB，自带引擎、模型、贴图和照片，使用系统中文字体。建议开启浏览器硬件加速。

场景采用米制坐标，游览范围约 3.50 平方公里。公开资料只能支撑部分位置和尺寸的核对。楼高、内院、店招、树木与材质包含估算，市区地面简化为平面。这个版本适合游览展示，无法证明全区逐栋一比一实景精度，不能用于工程量算。

## 五条街区路线

![网页实机画面，世茂连桥、宽厚里、芙蓉街、会仙楼、曲水亭街与百花洲](audit/five-walks.jpg)

在「导览」中切换到「街巷商圈」即可选线。五条路线共 48 站，含 5 个原有视角。点击「详情」查看[当前画面的资料和估算说明](audit/street-evidence.jpg)。外部链接需要联网。可搜索「沪上阿姨」「玉谦旗袍」「阡陌书店」等店名，历史铺面会在说明中标明。

| 入口 | 站数 | 沿街看点 | 资料与估算 |
| --- | ---: | --- | --- |
| [泉城路商圈](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=quancheng&v=3.11.0) | 11 | 恒隆的弧形幕墙、贵和南北入口、世茂连桥与店招 | [建模记录](audit/quancheng-walk.md) |
| [宽厚里](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=kuanhou&v=3.11.0) | 11 | 东坊、灯市、金家大院、浙闽会馆、舜帝庙和戏台 | [建模记录](audit/kuanhou-walk.md) |
| [芙蓉街](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=furong&v=3.11.0) | 12 | 南口牌楼、教育图书社、会仙楼、芙蓉泉与巷口 | [建模记录](audit/furong-walk.md) |
| [曲水亭街](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=qushui&v=3.11.0) | 7 | 柳岸茶座、花藤壁画、沿河小铺和十五号院门 | [建模记录](audit/waterfront-walk.md) |
| [百花洲](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=baihua&v=3.11.0) | 7 | 茶舫、扎染铺、东岸木屋、书院与茶铺花窗 | [建模记录](audit/waterfront-walk.md) |

想先看夜景，可直接打开[世茂连桥](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=quancheng&stop=8&m=2&v=3.11.0)或[黄昏的宽厚所街](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=kuanhou&stop=5&m=1&v=3.11.0)。[43 个近景的参考清单](audit/street-sources.json)逐项标明取自实拍、地图或推定的细节。资料拍摄年份不同，不能据此判断商户当前是否营业。

## 泉湖古迹

![网页运行画面，左上为趵突泉，右上为大明湖，左下为五龙潭，右下为黑虎泉](audit/four-parks.jpg)

从首页选择[分区导览](audit/parks-menu.jpg)，或直接打开下表中的路线。底栏只显示当前路线，按播放键可循环巡游。五条游线共 64 站，含 16 个古城巡游中的原有视角。可在链接中添加 `&stop=2` 进入第二站。

| 入口 | 站数 | 园内近景 | 资料与估算 |
| --- | ---: | --- | --- |
| [趵突泉](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=baotu&v=3.11.0) | 9 | [观澜亭和三股泉](audit/park-baotu.jpg)、来鹤桥、泺源堂、李清照纪念堂、万竹园 | [趵突泉公园](audit/baotu-park.md) |
| [大明湖](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=lake&v=3.11.0) | 11 | [湖心画舫](audit/park-lake.jpg)、历下亭岛南门、名士轩、码头、超然楼前场 | [大明湖景区](audit/lake-park.md) |
| [五龙潭](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wulong&v=3.11.0) | 10 | 五龙壁、[潭西精舍](audit/park-wulong.jpg)、曲桥观鱼、月牙飞瀑、秦琼祠 | [五龙潭公园](audit/wulong-park.md) |
| [府学文庙](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=wenmiao&v=3.11.0) | 20 | 影壁、文庙大门、双泮池、屏门、两庑、大成殿与北院 | [府学文庙](audit/wenmiao-park.md) |
| [护城河](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?park=moat&v=3.11.0) | 14 | [黑虎泉和虎泉阁](audit/park-moat.jpg)、九女泉、玛瑙泉、琵琶泉、清音阁、五莲轩 | [环城公园](audit/moat-park.md) |

可直接搜索「漱玉堂」「名士轩」等新增镜头，搜索结果标为「园内视角」。回到分区导览后选择「返回古城巡游」即可切换到全城路线。[导览清单](audit/itineraries.json)按播放顺序列出每一站。

## 全城索引

全城保留 621 条索引。街区近景、同一地点的不同构图、楼下的商铺和街具不另计地点。宽厚里的五处专门重建和芙蓉街的两处专门重建仍按原建筑轮廓分类。这里按地点的主要建模方式计数，每条只计一次。各处的模型精度不同。

| 建模方式 | 条目 | 场景内容 |
| --- | ---: | --- |
| 独立模型 | 324 | 单独制作的地标、院落、泉井、桥梁、商场和灯组等 |
| 轮廓建模 | 71 | 按建筑或院落底面增加屋顶、门窗、檐口等细节 |
| 街巷建模 | 131 | 分段铺装、沿街立面及广场边界等 |
| 水岸园林 | 39 | 水域、驳岸、园地、岛屿或河内涌泡 |
| 共用场景 | 55 | 同一建筑群、共池的泉眼、片区和单体共用模型 |
| 地图定位 | 1 | 凤肃泉的名称与井位待核，只显示附近环境 |

[逐项核对表](audit/coverage.csv)列出地点、原图元、建模方式、锚点调整、限制和参考资料。247 条附实拍参考，共 182 个不同链接。其中包含历史照片、局部、同院或邻近环境，不能据此认定已逐栋、逐店或逐株实拍匹配。外部参考页面需要联网。

| [宽厚里内街](audit/site26.jpg) | [夜间灯市](audit/market-night.jpg) |
| --- | --- |
| ![内街](audit/site26.jpg) | ![内街夜景](audit/market-night.jpg) |
| [陈冕状元府](audit/site27.jpg) | [白石桥](audit/site29.jpg) |
| ![陈冕状元府主院](audit/site27.jpg) | ![白石桥](audit/site29.jpg) |
| [爱荷亭与石桥](audit/site33.jpg) | [北岸灯组](audit/yuhe-night.jpg) |
| ![爱荷亭与石桥](audit/site33.jpg) | ![湖畔雨荷夜景](audit/yuhe-night.jpg) |

| [趵突泉](audit/match8.jpg) | [泉城路商圈](audit/site14.jpg) |
| --- | --- |
| ![趵突泉](audit/site8.jpg) | ![恒隆广场](audit/site14.jpg) |
| [宽厚里](audit/match13.jpg) | [曲水亭街](audit/match24.jpg) |
| ![宽厚里入口](audit/site13.jpg) | ![曲水亭街](audit/site24.jpg) |

[夜景](audit/night.jpg) · [全景](audit/all.jpg) · [手机预览](audit/mobile.jpg) · [景点索引](audit/catalogue.jpg) · [起凤桥](audit/site12.jpg) · [黑虎泉](audit/match10.jpg) · [白石泉](audit/match11.jpg) · [五龙潭](audit/match22.jpg) · [泉标](audit/match17.jpg) · [楼高来源](audit/sources.jpg)

## 使用

- 点击「搜索」或按 / 键进入搜索。回车优先进入同名步行门面或匹配地点，也可以按类别浏览。输入「起风桥」或 `qfq` 可查到起凤桥，`btq` 和 `baotuquan` 可查到趵突泉。选择「地标」可以集中浏览专门建模的地点。
- 点「筛选」后按建模方式筛选，或勾选「有实拍资料」。选中地点后点击「详情」查看[参考资料与限制](audit/evidence.jpg)。也可在网址末尾加 `?place=陈冕状元府` 直达。详见[地点坐标表](data/places.geojson)与[分类统计](audit/places.json)。
- 点底部路线名打开站点表，左右箭头切换站点。播放键自动巡游，手动拖动中断。
- 直接拖动旋转、右键或 Shift 拖动平移、滚轮缩放、双击地面飞往该处。触屏可单指旋转，双指平移或缩放。右侧指南针恢复正北朝上。右上角「···」中可俯视、复位、测距，也可开启方位图。
- 点选建筑看高度和来源。实景对照可在参考视角与当前视角之间切换。对照照片保留各自拍摄状态，拍摄年代、天气、光照和机位与模拟画面有差异。
- 在「···」的图层区可开关地标、植被、普通建筑和泉眼名称。打开「楼高来源」可以按资料来源查看普通建筑，点击左上方图例恢复。日间、黄昏、夜景均为艺术模拟。浏览器不允许原生全屏时，页面会隐藏界面进入沉浸模式，按 Esc 或右上角退出。
- 数据说明中可下载本地米制场景 JSON 和 [WGS84 游览范围 GeoJSON](data/old-town.geojson)。边界来源与实景数据核查见[范围和测绘资料说明](audit/survey.md)。模型使用米制尺度，存在估算高度、替代纹理和简化地形，适用于游览展示，不能当作逐栋实测或工程量算资料。

## 本地重建

[线上入口](dist/index.html)依赖同级 `assets/`，部署时应保留整个 `dist/` 的目录结构。只有 `offline.html` 可以单独分发。源码重建使用 Node.js 22，依赖版本见锁文件。

```sh
npm ci
npm run build
```

构建从本地文件打包，使用 sharp 生成缩略图、天空、图标和贴图。若通过 HTTP 预览，可运行 npm run dev，仅监听 127.0.0.1 的 8137 端口。若修改了镜头或模型，可用 npm run thumbnails 重拍缩略图并重新打包。该步骤和浏览器测试需 Python 3、playwright 与本机 Chrome。手机恢复测试还需 Playwright WebKit。

更新模型、机位或地点次序后，先重拍轻量图览再打包。单独复测手机恢复可运行 `python3 scripts/mobile_review.py`。

```sh
node scripts/build.js --preview
python3 scripts/guide_frames.py
python3 scripts/guide_views.py
npm run build
```

## 数据处理与复测

仓库已含裁剪后的输入。以下步骤供复核，不影响直接浏览。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy pillow "shapely>=2.1" pyproj scipy requests playwright
.venv/bin/python scripts/scene.py
.venv/bin/python scripts/skyline.py
node scripts/validate.js
node scripts/validate-water.js
.venv/bin/python scripts/validate.py
.venv/bin/python scripts/facade.py
npm run build
.venv/bin/python scripts/online_review.py
.venv/bin/python scripts/mobile_review.py
.venv/bin/python scripts/mobile_tour.py
.venv/bin/python scripts/find_review.py
.venv/bin/python scripts/baihua_review.py
.venv/bin/python scripts/walk_culling.py
.venv/bin/python scripts/verify.py
.venv/bin/python scripts/explore_review.py
.venv/bin/python scripts/chart_review.py
.venv/bin/python scripts/nearby_review.py
.venv/bin/python scripts/well_review.py
.venv/bin/python scripts/water_review.py
.venv/bin/python scripts/street_review.py
.venv/bin/python scripts/park_review.py
.venv/bin/python scripts/furong_review.py
.venv/bin/python scripts/furong_pass.py
.venv/bin/python scripts/furong_fronts.py
.venv/bin/python scripts/review.py /tmp/jinan-frames
.venv/bin/python -m playwright install webkit
.venv/bin/python scripts/webkit_test.py
.venv/bin/python scripts/package.py
```

- scripts/online_review.py 用本地 HTTP 服务检查首次加载、分享、历史、检索、图片按需加载和断线重试。scripts/walk_culling.py 对固定步行画面统计实际 WebGL 提交量。这两项测试可以附带一个旧版单文件 HTML 的路径，同时测量基准。
- scripts/well_review.py 对照泉巷 16 站的院景和俯视，核验资料卡、别名、分享视角恢复与模拟触控。
- scripts/street_review.py 在离线网页上核对五条路线的 43 个沿街近景。复用已打包的九组纹理即可构建，重新生成这些纹理的方法见[材质记录](audit/street-materials.md)。
- scripts/furong_review.py 检查停靠点、目录取景、直达链接、照片及操控。scripts/furong_pass.py 按网页实际步速走到终点。scripts/furong_fronts.py 重生成沿街索引及门面截图。修改源文件或缩略图后，请先完成最终构建再复测，打包时会核对两份步行报告中的网页摘要。

- scripts/scene.py 读取 scripts/heritage.py 中的历史街区取样范围，调用 scripts/perimeter.py 生成 data/old-town.geojson，并将米制边界写入 data/scene.json 的 navigationRing。以东经 117.0188°、北纬 36.6700° 为原点建立 WGS84 方位等距投影。x 向东，z 向南，y 表示相对于简化地面的高度。1 单位等于 1 米。
- buildings 每项依次为多边形、主体高度、样式编号、轮廓来源、高度来源、名称及街区样式。高度来源 type 表示按类型推定，district 表示按街区风貌估算，estate 表示按住宅区楼层范围估算，sheet 表示按保护图则鸟瞰图估算，reported 表示报道中的高度，cmab 表示模型估算，osm 表示 OSM 高度或层数属性。每个环用交替的 x 和 z 数值编码，首环为外环，其余为孔洞。样式编号 0 至 3 对应普通低层、传统、普通多层及玻璃立面。树木按 x、z、树冠估计高度存储。landmarks 储存地标的 x、z 和绕 y 轴的旋转弧度。
- scripts/extract.py 供重新提取本地 CMAB GeoPackage 和可选 Overture Parquet，需 pyarrow。现有裁剪结果随项目提供。scripts/osm_extract.py 使用 osmium 从 Geofabrik 提取山东地物。scripts/imagery.py 与 imagery_canopy.py 需 rasterio。scripts/horizon.py 提取背景地形。原始数据来源和许可详见审核记录。
- scripts/parkland.py 用四园轮廓裁剪步道，扣除水域、地标、建筑和已铺装院落。在园路旁布置的花木为示意。src/park-routes.js 记录路线与取景。
- scripts/places.py 生成地点、来源编号和可搜索的别名，并对街区屋顶作三角剖分。src/sites.js 由网页和数据构建脚本共同使用，修改地标占地后应重跑数据流程。
- scripts/districts.py 补充地面、立面、灌木和取景信息。scripts/cameras.py 比较不同机位的遮挡。scripts/ledger.py 对照原索引 data/registry.json，写入逐项表及分类统计。场景中的 features 与 places 同序。kind 表示建模方式，photos 和 sources 分别是实拍与其他资料，view 描述机位。
- scripts/review.py 打开每个索引入口，将截图按 80 张一页拼成[八张联系表](审核记录.md)。CSV 中「截图序号」从 1 起，「原索引」对应上一版数据，由 0 起。
