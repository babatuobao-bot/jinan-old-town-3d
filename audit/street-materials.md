# 街道级建模与表面材质

[体验雨后步行](https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&d=42&m=1&wet=1&v=3.8.0) · [网页运行画面](street-materials.jpg) · [五区取景依据](street-sources.json) · [复测记录](street-review.json)

## 四组同机位对照

左列取自 v3.4.0，右列取自 v3.5.0。两版使用同一组日间镜头、1024 × 640 的视口和默认干燥街面。依次可观察贵和南门的珠宝柜台、宽厚里摊架与瓦口、芙蓉街旧旗袍店和百花书院的石墙与窗格。

![四组街景升级前后截屏](street-comparison.jpg)

## 依据与取舍

| 地段 | 实体建模和材质 | 仍有估算的部分 |
| --- | --- | --- |
| [泉城路](quancheng-walk.md) | [橱窗陈设](../src/quancheng-detail.js)和进店门框的锁具、感应器、金属件、灯具、吊杆。恒隆与贵和入口采用不同的橱窗布置，世茂连桥细化底部。 | 陈列数量与外形只说明商铺类别。宣传画、室内背景与树木采用绘制或简化模型。 |
| [宽厚里](kuanhou-walk.md) | [门环、弧窗、瓦口、台阶](../src/kuanhou-detail.js)，[摊车](../src/bazaar.js)的支撑、布边、灯笼骨架和笼屉。 | 服饰图案、展车、食品和摊架位置依据类似场景推定。 |
| [芙蓉街](furong-walk.md) | [门枕、柱脚、压边铜件、窗扇与陈列](../src/furong-joinery.js)。玉谦旗袍店沿用历史店名，分段曲面表现衣身，另做盘扣、滚边与布卷。 | 服装、卷料、灯具均为示意。145 项沿街记录含 54 项业态示意及 34 项街段推定，详见[沿街索引](furong-index.md)。 |
| [曲水亭街和百花洲](waterfront-walk.md) | [十五号院门、茶具、外摆、石岸、扎染铺和书院书架](../src/waterfront-detail.js)，按岸线方向铺装。 | 以不同时期的照片为参考，书架、茶具、栏杆以及石块尺寸和位置未测量。 |
| [车道与街巷](paving.md) | 车道分色，盲道凸条、排水格栅、缘石分缝、普通街巷门扇拉手与窗台。 | 未按道路竣工图逐块复刻，铺地分界、车辙、积水范围与五金制式有估计。 |

泉城路青龙桥至县西巷段的铺装依据[济南市政府刊载的改造报道](https://www.jinan.gov.cn/col/col1761/2025nzt/xmtsn/xmrl/art/2025/art_ecf702bb89354ce9a7c0dd81209f81ae.html)与[施工期影像](https://news.e23.cn/jnnews/2025-11-07/2025B0700073.html)，东段车道取偏暖的海阳红花岗岩色系。芙蓉街的石板参考[开街报道](https://www.chinanews.com/sh/2019/01-05/8720802.shtml)和[芙蓉泉附近施工照片](https://jinan.dzwww.com/qcxw/201812/t20181223_16755177.htm)。老街石板的边线、缝隙和磨损仍由单块模型与原有底纹决定，使用通用地面样本补充表面微小起伏。这些照片用于观察，未把报道图片直接贴到模型上。

## 贴图与光照

九组通用实物纹理来自 [Poly Haven](https://polyhaven.com/license)，适用 CC0。表中尺寸是本场景采用的单次平铺范围。色调和表面反光按视觉效果校准，未在济南对这些建筑做现场材质扫描。

| 用途 | 样本及出处 | 作者 | 平铺范围（米） |
| --- | --- | --- | --- |
| 木柜与梁柱 | [Wood Cabinet Worn Long](https://polyhaven.com/a/wood_cabinet_worn_long) | Dimitrios Savva, Rico Cilliers | 1 × 0.5 |
| 砖墙 | [Brick Wall 11](https://polyhaven.com/a/brick_wall_11) | Rob Tuytel | 4 × 4 |
| 抹灰 | [White Plaster 02](https://polyhaven.com/a/white_plaster_02) | Rob Tuytel | 1 × 1 |
| 石材 | [Rock Surface](https://polyhaven.com/a/rock_surface) | Amal Kumar | 2 × 2 |
| 金属板 | [Metal Plate 02](https://polyhaven.com/a/metal_plate_02) | Rob Tuytel | 2 × 2 |
| 路面细纹 | [Concrete Floor 03](https://polyhaven.com/a/concrete_floor_03) | Rob Tuytel, Matterfield | 2.5 × 2.5 |
| 沥青 | [Asphalt 02](https://polyhaven.com/a/asphalt_02) | Rob Tuytel | 3 × 3 |
| 块石铺地 | [Stone Pavers](https://polyhaven.com/a/stone_pavers) | Amal Kumar | 2 × 2 |
| 花岗岩 | [Granite Tile 04](https://polyhaven.com/a/granite_tile_04) | Amal Kumar | 2 × 2 |

- [材料清单](../data/materials/credits.json)逐组记录原件、作者分工及 MD5。普通构建直接嵌入 18 张 WebP，不访问外网。若要重做通道打包，在项目根目录运行 `node scripts/pack-materials.js`，需要 curl 及支持 libwebp 的 FFmpeg。也可以把 27 份 1K 原始 JPEG 命名为 `样本ID-Diffuse.jpg`、`样本ID-nor_gl.jpg`、`样本ID-arm.jpg`，将目录路径作为参数传入。
- [材质标记](../src/street-surfaces.js)先识别明确标注的几何，再按各网格的图集格位、表面朝向和颜色推断其余材质。招牌和背光沿用原有贴图坐标。顶点另存米制坐标，绘制时从两组纹理数组读取颜色、环境遮蔽、法线 XY 和粗糙度。桌面采用 768 像素，触屏或窄屏采用 512 像素，近处显示完整细纹，44 至 118 米间逐步淡出。
- [玻璃反射](../src/street-finish.js)来自相机身后 512 × 256 的简化场景，每移动约 2.5 米或转向约 16 度刷新，切换光照与图层时重置。视野外以天空近似，镜头贴近或急转时可能产生错位。透明橱窗主要由立体陈列、背景和反射合成。
- [雨后路面](../src/water.js)按表面凹凸和连续噪声模拟积水。普通地面借用水位附近的平面反射，相机接近曲水亭街步道、百花洲码头与芙蓉泉边时，另按局部铺面高度渲染。不同高度的倒影单独取景，二次反射关闭。坡道和台阶仍有投影误差。开关只控制街面湿润效果，未接入实时天气。
- [表面归类](street-surfaces.json)记录 54 组带索引网格（其中 16 组为泉巷模型）的三角面分布，另有非索引的沥青和石路网格。统计中的 `paint` 表示保留原表面着色。`glass` 表示反射玻璃，二者都不额外占用扫描贴图。
- [浏览器测试](../scripts/street_review.py)记录干湿切换、恢复和昼夜画面的平均每通道绝对差值，像素范围为 0 至 255。本次 43 个机位中，42 个干湿差值超过 0.05。百花洲茶舫画面以船和水为主，岸边铺地在远处，平均差值约 0.049。关闭雨后选项，43 个机位均回到原干燥画面，平均差值为 0。画面差值只用于检测开关和还原状态。几何与画面检查无法证明所有店铺在同一日期已按实景准确重建。

## v3.4 与 v3.5 连续步行抽测

v3.6 的按需加载、裁剪和复测见[首屏与步行性能](performance.md)。

在同一台机器、同一版本的无界面 Chrome 中关闭联网，使用 1280 × 800 视口。从芙蓉街南口向北 42 米开始自动步行。每种模式先完整预热一次，随后每轮起步一秒后记录 4.5 秒的浏览器动画回调，干湿场景交替测试。以下为每秒回调次数，详见[原始结果](street-benchmark-3.5.json)。

| 版本与模式 | 第一次 | 第二次 | 第三次 | 中位数 |
| --- | ---: | ---: | ---: | ---: |
| v3.4.0 干燥 | 44.3 | 23 | 46.6 | 44.3 |
| v3.5.0 干燥 | 39 | 22.6 | 24.5 | 24.5 |
| v3.5.0 雨后 | 27.3 | 32.1 | 23 | 27.3 |

计时包括浏览器调度，不能换算成所有设备的显示帧率。雨后镜面需要额外绘制场景，转动视角或进入复杂场景时可能卡顿。需要降低负载时，可关掉雨后效果和水流与风动。手机竖屏只做了浏览器模拟。

运行 `.venv/bin/python scripts/street_benchmark.py` 可重测当前版本，命令末尾可加旧版独立 HTML 的文件路径进行比较。重新运行会更新本地测试结果。
