# 济南老城五处地标建模记录

`src/landmarks.js` 与 `src/heritage.js` 采用米制局部坐标，原点在各模型地面，Y 轴向上。水平位置来自公开矢量资料，模型总高按下列出处设定。檐口标高、局部宽度、门窗、斗拱、台阶、瓦垄、匾额和夜景灯光按图像估算或简化。现场匾额的题字用系统字体排印。贴图均由程序生成，建模参考图未用作贴图，独立对照照片的署名见 data/photos/credits.json。没有控制点、竣工图或完整点云可用于逐构件核验。

## 超然楼

[鲁网报道](https://sd.sdnews.com.cn/jinan/sh/202110/t20211012_2974753.htm)与[天下第一泉介绍](https://www.sohu.com/a/198544701_691992)记载楼高 51.7 米，共七层。外观参照[正面航拍](https://k.sina.cn/article_2115973751_7e1f327700100tm61.html)、[斜侧外观](https://www.sohu.com/a/483911462_121119345)和[近距离檐顶照片](https://k.sina.cn/article_2115973751_7e1f327700100z2wz.html)，表现铜色瓦顶、十字形挑檐、栏杆、宽台基和重叠楼阁。铜件颜色随观察光线变化，未量测材质反射率。内部楼层及陈列未建模。

按 [OpenStreetMap 超然楼轮廓](https://www.openstreetmap.org/way/578321008)中心放置，[博艺堂](https://www.openstreetmap.org/way/578321007)和[贺胜斋](https://www.openstreetmap.org/way/578321009)的相对位置与跨度按相应轮廓估算。参考[东侧广场入口说明](https://k.sina.cn/article_5328858693_13d9fee4502001mgul.html)与平面轮廓，正面朝东偏北约 5.8°。地图 POI 落在广场附近，未用作主楼中心。

## 解放阁

[山东地情档案《解放阁》](https://shandong-chorography.org/database/a/section/70/article/425/)与[济南报业修缮报道](https://news.e23.cn/jnnews/2025-10-13/2025A1300159.html)均给出通高 30 米。本模型采用这一口径，并按地方志采用 10 米高台基、108 米环廊中心线、双层楼阁及重檐四角攒尖顶。另有[中国天气网资料](https://www.weather.com.cn/shandong/jinan/jnlyjdjs/07/5034.shtml)记载通高 34.1 米，两者差异未获测量资料解释，不能将本模型总高认定为现状实测值。

使用 [OpenStreetMap 解放阁轮廓](https://www.openstreetmap.org/way/31781501)确定平台中心和轴线，按[侧面照片](https://i.ifeng.com/c/85CPWBJxPkQ)和[全景](https://thirdpage.thepaper.cn/h5/jrtt/30593075)表现西侧石阶、题字、四面环廊和黄瓦屋面。根据[济南市文化和旅游局照片](https://jnwl.jinan.gov.cn/picture/0/515e351a6bf74776b563450b0c4b5228.jpg)补充阁顶红星和西侧台阶。台基碑文面板仅保留轮廓，未重制文字、馆内展陈及浮雕细节。改造后的局部变化未经现场复测。

## 历下亭

依据[山东地情档案《历下亭》](https://shandong-chorography.org/database/a/section/70/article/291/)设通高 9 米，正八角基座边长 4 米，内外各八根柱。结合[古建照片](https://k.sina.cn/article_7055636087_p1a48c767700101a2rw.html?from=history)和[近景](https://k.sina.com.cn/article_7044280437_p1a3df307500100gtgg.html)表现重檐、青瓦、朱柱、南向匾额及石桌坐墩。以 [OpenStreetMap 历下亭点位](https://www.openstreetmap.org/node/5492876236)附近的 Overture 小型建筑轮廓中心定位，依据岛上建筑群大致方向定向。实际柱网尺寸和匾额须以测绘记录为准。

## 大成殿与王府池子西岸老楼

[历史街区复核](heritage.md)列出保护图则、论文尺寸、不同时间的报道、现场照片及估算过程。两栋建筑均以独立模型替代原普通体块。

## 几何与渲染检查

在 Node.js 22 中遍历 Three.js 生成的五个模型，核对顶点、法线、颜色、UV、索引范围及三角形面积。各模型最低点均为地面，最高点与设定值误差小于 0.00001 米。三角形总数 115,146，未检出非有限属性、无效索引或面积小于等于 10⁻⁸ 平方米的三角形。另在 Chrome WebGL 中分别查看正面、侧面、仰俯视和模拟夜间照明。上述检查验证的是数字模型的几何与显示，不能推出实景同等精度。

平面数据署名为 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，ODbL。其余建筑底图来源见项目数据说明。
