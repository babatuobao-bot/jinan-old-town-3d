# 泉城路商业建筑形体复核

三组模型共用项目的米制等距方位投影。下列中心为模型定位点，x 正向东，z 正向南。依据[OpenStreetMap 贡献者](https://www.openstreetmap.org/copyright)的建筑轮廓调整了圆角、连桥、层间退台与屋顶。仅用照片核对可见形体，立面玻璃、广告、格栅、灯带、屋面设备等均为代码绘制，广告与商户分布未按现实复刻。

| 建筑 | x, z（米） | 渲染最高点 | 形体依据 |
| --- | --- | --- | --- |
| 济南恒隆广场 | −92, 729 | 45 米 | [西翼](https://www.openstreetmap.org/way/887024611)、[东翼](https://www.openstreetmap.org/way/887024610)、[连体轮廓](https://www.openstreetmap.org/way/602808017) |
| 贵和购物中心及洲际酒店 | 80, 705 | 60 米 | [商业综合体](https://www.openstreetmap.org/way/443816416) |
| 世茂国际广场 | 516, 603 | 74 米 | [东西座连桥](https://www.openstreetmap.org/way/600736293)、[西座](https://www.openstreetmap.org/way/599669735)、[东座](https://www.openstreetmap.org/relation/16935583)及 617283617、617283618、617283620、617283622、617283624 五个楼座 |

## 高度与外观依据

- 恒隆的弯曲玻璃上层、交叠裙房、光伏板和露台对照[恒隆地产 PARC 66 项目航拍](https://www.hanglung.com/en-us/properties/mainland-properties/jinan/parc-66)及[泉城路沿街实景](https://jinan.dzwww.com/qcxw/lixiaqu/202601/t20260106_17273521.htm)。以[项目资料中的主体高度上限](https://www.dcbbs.com/p-65445.html)作为模型最高点。根据[恒隆东翼正面照片](https://commons.wikimedia.org/wiki/File:Parc_66_(East_Wing)_20260422.jpg)修正上层坡度、南端落地玻璃、前置广告屏和石材铭牌。玻璃倒影为程序绘制，光伏板数量与坡度为近似布置。
- 贵和的浅色裙楼、深色铭牌、青蓝客房幕墙、退台天窗参考[南立面实景](https://finance.sina.com.cn/jjxw/2025-12-23/doc-inhcuyuh0631802.shtml)和[洲际酒店夜景](https://www.ihg.com/intercontinental/hotels/gb/en/jinan/tnach/hoteldetail)。据[公开披露的地上 14 层](https://feng.ifeng.com/c/8x01nKGid3N)与照片比例，估算 5 层商业裙房约 25 米，客房层及屋面约 35 米。
- 世茂的错层双段塔身、浅金竖向遮阳构件与棕色商业裙房参照[同圆设计实景](https://tyjt.cn/project/44/129/)和[世茂集团项目图](https://www.shimaogroup.com/smlist/wap_view.php?aid=238)。依据[现场勘测记录中的 17 层](https://www.zhngroup.com/index.php/info/140.html)和[项目介绍的挑高大堂与标准层高度](https://m.focus.cn/xtopic/TURBd09ERXpOamsx?anchor=xiangqing)，按标准层约 4 米、入口两层合计约 10.9 米及屋顶机房估算约 74 米。D、E 两座位置取南面两个错位平面，公寓高度与影院屋面为估计。

以上高度均未取得竣工测量资料。模型用途为城市浏览，缺少立面正射、逐层档案与现场控制点，不能证明逐栋实测精度。

## 模块检查

复用 Timber 生成单体，检查 Float32 顶点、UV 与三角形面积，分别为 8144、9852、13454 个三角形，未检出非有限值或退化三角形。已在 Chrome 单独检查白天、夜间和恒隆屋顶视图，修正相交光伏板、酒店铭牌局部遮挡及屋顶峰值。区域去重采用多个矩形，仅抑制旧占位，不决定精模轮廓。
