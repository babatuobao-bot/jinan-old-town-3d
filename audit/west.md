# 趵突泉与五龙迎客建模核对

两处景观均以 WGS84 开放地图坐标投影定位。模型采用米制，在本地 X 向东、Z 向南的场景中绕 Y 轴旋转。表中高度是用于渲染的尺寸设定。未取得竣工测量图或可核准的倾斜摄影网格，因此水平锚点、文献尺寸与视觉估算分别说明。

| 项目 | 场景 X、Z（米） | 方向 | 最高点（米） |
|---|---|---|---|
| 趵突泉组群 | −832.824、1046.697 | 南偏东 6.2° | 12.35，估算 |
| 五龙迎客 | −846.030、426.510 | 东 | 6.12，估算 |

## 趵突泉

以 [中泉点位](https://www.openstreetmap.org/node/5712662922)为组群中心。利用[北泉](https://www.openstreetmap.org/node/5712662918)、[南泉](https://www.openstreetmap.org/node/5712662919)点位布置另外两股水流，泉高和水花半径是可视化参数。地表涌水点与地下泉孔不等同。观澜亭、泉碑和来鹤桥分别依据[观澜亭点位](https://www.openstreetmap.org/node/5717519168)、[趵突泉碑旁标记](https://www.openstreetmap.org/node/5712662923)、[第一泉标记](https://www.openstreetmap.org/node/5712662921)及[来鹤桥桥线](https://www.openstreetmap.org/way/558231760)定位。石碑位置在开放地图点位附近微调，桥长约 17.3 米，按桥线估计。北部三殿参考 [571712198](https://www.openstreetmap.org/way/571712198)、[571712196](https://www.openstreetmap.org/way/571712196) 与 [571712195](https://www.openstreetmap.org/way/571712195) 三个建筑轮廓。实景照片显示亭台和抱厦伸到水上，`west.baotu.water` 因此提供池面补充轮廓，须与开放地图水体合并。

按[济南市志风景名胜资料](https://shandong-chorography.org/database/b1/section/5/article/5/)，南殿泺源堂面阔三间，进深取 6 米。主体采用黄瓦歇山，向水面突出部分采用卷棚。中殿表现红柱绿瓦，后殿简化为灰瓦坡顶。观澜亭采用四角攒尖顶与坐栏，来鹤坊采用两柱单楼式。方向与岸边关系另见[文旅部天下第一泉景区介绍](https://sjfw.mct.gov.cn/site/dataservice/culdetails?curId=10&id=34947)。匾额、石碑与[楹联](https://m.fx361.com/news/2021/1111/10821485.html)使用系统字体排印，未复制碑拓或书法。

主要外观参考为[池区垂直航拍](https://news.e23.cn/jnnews/2025-07-22/2025072200028.html)、[主殿和南廊俯视](https://news.e23.cn/jnyc/2025-10-17/2025A1700294.html)、[观澜亭与泺源堂临水处](https://news.e23.cn/jnnews/2022/07/17/2022071700187.html)、[观澜亭近照](https://bbs.zol.com.cn/dcbbs/gallery_d21_2098.html)，以及 Camelliora 的[春节现场照](https://commons.wikimedia.org/wiki/File:Baotu_Spring_during_the_2026_Spring_Festival.jpg)。节庆陈设和绿植会发生变化。屋面纹样、斗拱、挂灯、石驳岸和局部游廊按照片概括，未恢复每一处窗花、碑刻和殿内陈设。

## 五龙迎客

[五龙喷泉节点](https://www.openstreetmap.org/node/5495029759)与[东门节点](https://www.openstreetmap.org/node/4750954093)相距约 17.8 米。按[山东发布景点介绍](https://sdxw.iqilu.com/share/YS0yMS0xNTM4MzA1OA.html)，东门景观为五座喷水龙雕，南门为五龙壁。本模块专门重建东门喷水龙雕。主要外观参照 [Sprt98 的正面实拍](https://commons.wikimedia.org/wiki/File:济南五龙潭公园——五龙迎客.jpg)、[侧面照片](https://sd.ifeng.com/a/20190924/7742314_0.shtml)和[园中游记](https://blog.sina.com.cn/s/blog_15a3474930102zc7x.html)。将龙身、龙首、底座、花岗石切面和深色水痕简化为分段曲面。以公共照片中人物、雕像和池岸相对比例估计整体尺度。五个龙头相邻间距取 3.2 米，喷口高 4.65 米。该处水池单独勾勒，属于估计轮廓，非独立测量成果。

## 检查和许可

使用 Node.js 构建 `Timber` 几何并逐三角形检查。趵突泉组群含 26,538 个三角形，五龙迎客含 11,070 个三角形。两者最低点均为零，最高点与上表设定值的偏差小于 0.00001 米。浮点属性均为有限值，未检出面积小于等于 10⁻⁸ 平方米的三角形。已在 Chrome WebGL 离屏检查高低视角、牌匾字向、石碑和龙雕外形。这些检查说明三维模型按设定正确生成，不足以证明与现状逐细节相同。

平面定位数据来自 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。参考新闻及游记图片只用于形制核对。页面对照图取自 Wikimedia Commons，趵突泉实拍作者 Camelliora，采用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。五龙迎客实拍作者 Sprt98，采用 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)。保留原比例，使用原图或 Commons 生成的等比缩略图。
