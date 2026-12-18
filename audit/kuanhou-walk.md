# 宽厚里街景对照与限制

[宽厚里路线](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?street=kuanhou)从东入口走向舜庙，含 [10 个新机位](../src/kuanhou-views.js)和一处原有俯瞰。场景采用米制坐标。下表中的 X 向东，Z 向南，可在[模型代码](../src/kuanhou-walk.js)中查找。

[街区边界](https://www.openstreetmap.org/way/443816415)内有 26 组带街区标记的建筑轮廓。五处用单独绘制的建筑代替原通用体块，仍保留原索引。其余 21 组按底图方向划分外墙，其中 111 段宽度足以容纳门窗，共分为 597 个开间。这个数字含背街、侧墙和楼下门窗，不能用于统计商户。图文资料跨越多个年份，街景混合了不同阶段的建筑和陈设。

## 入口、院落和戏台

| 地点 | 实景或图纸依据 | 模型中采用的做法及限制 |
| --- | --- | --- |
| [宽厚里东坊](https://www.openstreetmap.org/way/1490270631) | [东坊正面照片](https://5b0988e595225.cdn.sohucs.com/images/20190911/2fb6dfbaee9f42dc93e14b786c103ebe.jpeg)、[立柱及牌匾近照](https://5b0988e595225.cdn.sohucs.com/images/20190911/389fed4433d04bb48ab0c4980f3b517e.jpeg)、[项目说明](https://www.sohu.com/a/340340995_99951954) | 原门架两翼加悬柱、彩梁、额枋、瓦檐，两主柱加抱鼓石、黑底金字柱联。根据照片及[白居易原诗](https://zh.wikisource.org/zh-hans/酬思黯相公晚夏雨後感秋見贈)核对联文。增设两列灯柱、石墩、树池和照壁，地面铜浮雕以铺装分块示意。保留夜市灯笼，照片中不同年份的装饰有差异。 |
| [金家大院](https://www.openstreetmap.org/way/602653366) | [青砖外墙](https://5b0988e595225.cdn.sohucs.com/images/20190911/cd95c1e32f4c44dc89512c395e74a261.jpeg)、[红柱木廊](https://5b0988e595225.cdn.sohucs.com/images/20190911/2a1acdafe1b64e7c8532a09957ec6517.jpeg)、[山墙和拱窗](https://5b0988e595225.cdn.sohucs.com/images/20190911/52a7e75e4e9440878047fc23fc3eebe5.jpeg)、[山东大学调研](https://uci.sdu.edu.cn/info/1218/2059.htm) | 两层主楼采用弧形窗楣、红色竖挺、栏板斜撑、挑廊和硬山屋面，两侧重建低厢房。外墙方向取自底图，偏门位置、廊宽、窗台和天井尺度为估计。木雕概括为线脚和图案。 |
| [浙闽会馆](https://www.openstreetmap.org/way/599669743) | [2019 年国粹茶社门楼](https://5b0988e595225.cdn.sohucs.com/images/20190911/744256b2b80047e1923208fb9b29362b.jpeg)、[舜网旧址说明](https://news.e23.cn/jnnews/2024-05-04/2024050400077.html)、[人民网开馆报道](https://sd.people.com.cn/n2/2025/0928/c364532-41367187.html) | 最终选用[2025 年 9 月重新开馆的正面实拍](https://sd.ifeng.com/c/8n1JQibZiCU)。南门改为四柱、两侧切角格窗、彩绘横枋、蓝匾和开敞门洞，重做台阶和石狮。墙内按原地块推定两侧厢房及厅堂。移除旧茶社牌匾，没有复制庆典临时设施。 |
| [舜帝庙](https://www.openstreetmap.org/way/602653362) | [院落俯拍](https://5b0988e595225.cdn.sohucs.com/images/20190911/ec9c88cef70b4778809349a0a57d3d09.jpeg)、[南门正面和院内照片](https://you.m.autohome.com.cn/details/103039)、[庙门夜景](https://www.culturechina.cn/m/146814.html) | 按南北轴线留出院心，分设南门、两厢、北殿及香炉，南门设置双狮、三联灯、匾额和两侧彩绘门板。彩绘仅保留对称纹样与色彩，石狮采用简化雕塑。 |
| [大戏台](https://www.openstreetmap.org/way/602653361) | [庙门与戏台相对的游记](https://you.m.autohome.com.cn/details/103039)、[世茂关于舜庙戏台重建的说明](https://www.shimaoco.com/news.aspx?NewsID=346&type=3) | 开口取向北侧，建成挑角屋顶、斗栱、栏杆、台板、灯串及后台，幕布按演出状态推定。未能确定不同时期水景和临时舞台的边界，台前铺装为估计。 |
| [秋风鱼酒地块](https://www.openstreetmap.org/way/617207495) | [蔚来中心设计图、外观和室内照片](https://lingganlb.com/index/index/detail.html?code=A7661009953511699610)、[地图点位](https://www.openstreetmap.org/node/9980733603)、[停业报道](https://finance.sina.com.cn/stock/relnews/hk/2026-01-29/doc-inhixqke4369723.shtml) | 按 2022 年设计中的三段坡顶、退台玻璃栏板和沿街展廊重建，展车与钢框为示意。门店已于 2025 年 9 月 26 日关闭，本机位为历史场景。 |

## 门头及街巷

下列九个店名来自[项目内的 OpenStreetMap 数据](../data/osm.geojson)。原始图元是点，模型把它投影到相邻外墙开间。未取得正面实拍的点位依业态设计柜台、灯箱和铺面配色。店名、招牌字形、开间、营业状态的可靠程度不同。

| 区域 | 点位和招牌 | 对照情况 |
| --- | --- | --- |
| 月夜萧歌东侧 | [来了寿司](https://www.openstreetmap.org/node/13659223275)、[耿幸福·铁锅焖面](https://www.openstreetmap.org/node/13659223271)、[正新鸡排](https://www.openstreetmap.org/node/13659223273)、[章鱼小丸子](https://www.openstreetmap.org/node/13659223274) | 按 Z 从约 717 至 739 米排列。[2023 年赢商网街角实拍](https://img3.winshang.com/Upload/member/header/2023/6/14/133311855587197813.jpg)显示白底红字章鱼小丸子、烤肉铁板鱿鱼、五谷渔粉及黄色烤猪蹄字样。相邻两面门头按图中关系布置，转角距离和店宽推定。 |
| 躬耕历山东侧 | [蜜雪冰城](https://www.openstreetmap.org/node/13659223278)、[黑虎巷辣子鸡](https://www.openstreetmap.org/node/13659223279)、[红星闪闪咖啡馆](https://www.openstreetmap.org/node/13659223272) | 按 Z 从约 752 至 769 米排列。以红白饮品柜、双开玻璃门及桌椅区别三个开间。颜色和外摆未逐店核实。 |
| 南段 | [杨国福麻辣烫](https://www.openstreetmap.org/node/13659223280)、[超意兴](https://www.openstreetmap.org/node/13130581711) | 按底图分设于诗城济南北面和甲骨卜辞南面。门面朝向、台面和灯箱为估计。 |

[2019 年设计团队实拍](https://5b0988e595225.cdn.sohucs.com/images/20190911/92c6d98ab10c40aa869b0dbc8e38c3a2.jpeg)与[同一排建筑的游记照片](https://you.m.autohome.com.cn/details/103039)展示日和美時、麺工坊、米线及懒猫咖啡等招牌。模型在西段 X 约 447 米处保留相对顺序，米线店仅取可辨品类。门牌未能逐一确认，无法用此复原查址。

[跨街挂饰、旗幡和门楼照片](https://www.culturechina.cn/m/146814.html)、[小巷灯箱](https://5b0988e595225.cdn.sohucs.com/images/20190911/6447b1449b3d473e876c1f98bbdd7ea2.jpeg)、[照壁及桌椅](https://5b0988e595225.cdn.sohucs.com/images/20190911/2a1fba819f0349f79b08ec5682ad65aa.jpeg)、[沿街树池](https://5b0988e595225.cdn.sohucs.com/images/20190911/8e2071ab90d843439735be5a5bbb9386.jpeg)用于核对挑旗、花池高度、街树与商铺间距。中央[夜市摊位](../src/bazaar.js)沿五条建筑边排列，使用食品名称。路面拼缝、排水格栅、旗幡、树冠、叶片和陈列均为程序生成，树种、具体树位及灯距未经测量。照片只作观察依据。

## 网页检查

[门窗和街具细节](../src/kuanhou-detail.js)集中在 42 个开间，包括 84 组格门与拉环、52 樘弧窗扇格。夜市补齐篷布滚边、食物陈列和灯笼肋条，数量和形状依画面推定。宽厚里街景合为一个网格，含 396,323 个三角形。独立检查顶点、贴图坐标和三角形面积，未见非有限值或退化三角形。另有夜市网格 60,256 个三角形。使用 Chrome 离线查看十个新增机位的桌面日景、夜景和 390 × 844 竖屏日景，调整了招牌重复、东巷前景遮挡与竖屏构图。在隔离构建中复查了西段招牌左右次序。
