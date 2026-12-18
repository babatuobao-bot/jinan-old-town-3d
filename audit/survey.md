# 济南古城实景数据核查

## 可交接的地理范围

[游览范围 GeoJSON](../data/old-town.geojson)使用 WGS84 经纬度，坐标顺序为经度、纬度。下载后可直接用于核对数据覆盖范围。使用多边形裁剪，外接矩形仅供检索。

| 项目 | 结果 |
|---|---|
| 西界及东界 | 117.00714352°E 至 117.03172030°E |
| 南界及北界 | 36.65909293°N 至 36.67837499°N |
| 水平投影面积 | 3,501,058.15 平方米 |
| 椭球面积 | 3,501,058.08 平方米 |
| 用途 | 漫游、选取、测距、汇总与资料覆盖核查，不用于法定界线认定 |

依据[济南古城范围介绍](https://www.wochmoc.org.cn/contents/32/3798.html)界定游览区。采用 [OpenStreetMap 护城河水面](https://www.openstreetmap.org/relation/11872584)、[大明湖公园](https://www.openstreetmap.org/relation/5294364)、环城公园和沿河绿地的外沿，并连接东西护城河中心线与明湖北路南侧道路。东北与西北角存在短段直线衔接。此次还并入[趵突泉公园](https://www.openstreetmap.org/way/40190301)、[五龙潭公园](https://www.openstreetmap.org/way/40190302)和[泉城广场](https://www.openstreetmap.org/way/591478174)的轮廓。为容纳岸边步行路径及坐标舍入，模型向外留出约 2 米并按 0.4 米容差简化。这些处理参数只用于浏览。来源为 © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，衍生数据采用 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/)。

[生成脚本](../scripts/perimeter.py)记录原始图元编号和连接顺序。页面与导出数据共用 178 个顶点。[覆盖检查](extent.json)按 14 个完整面核对护城河、大明湖、小东湖、黑虎泉泉池、宽厚里及相关公园和广场。所检面均落在游览区内。地理文件转换回网页的本地米制坐标后，边线最大差约 0.0007 米。该值只检验序列化和投影往返，不能说明真实地物具备毫米级定位精度。

## 数据查验结果

| 来源 | 可以确认的内容 | 仍缺少的材料 |
|---|---|---|
| [济南市自然资源和规划局应用情况](https://nrp.jinan.gov.cn/col43692/art/2025/art_43692_5144840.html)及[测绘数据服务文件第 8 页第 22 项](https://nrp.jinan.gov.cn/cms_files/complat3/48724/attach/20254/f1f9a874e4434706b15510c8b5aec3da.pdf#page=8) | 市级实景三维已用于多项管理工作，文件有面向各部门服务的安排 | 未取得面向本项目的模型文件、服务凭据、使用授权和精度报告 |
| [济南市基础测绘成果目录](https://nrp.jinan.gov.cn/attach/0/bea567b9e11441b9a5593692ecfaa4f7.pdf) | 2024 年 10 月版列出地形图、高程及影像类成果 | 该目录本身未提供可直接渲染明府城建筑外立面的纹理网格 |
| [清华同衡明府城保护管理平台](https://www.thupdi.com/project/view?id=2373)及[明府城实景建档论文](https://chbc.cbpt.cnki.net/portal/journal/portal/client/paper/1ae2b62518a9c927acd8d988a8b709d8) | 存在保护管理平台及部分建筑三维建档研究 | 所见公开页面未附能重建全区的定向相片、控制点和网格 |
| [OpenAerialMap 范围检索](https://api.openaerialmap.org/meta?bbox=116.999,36.654,117.034,36.683)、[OpenTopography 范围检索](https://portal.opentopography.org/API/otCatalog?minx=116.999&miny=36.654&maxx=117.034&maxy=36.683&detail=true&outputFormat=json) | 以较大检索框覆盖整个游览区 | 未检得可用于老城逐栋复原的完整航空照片或密集三维点云 |
| [ArcGIS 公开目录](https://www.arcgis.com/home/search.html?q=Jinan)和[Sketchfab 可下载模型](https://sketchfab.com/search?features=downloadable&q=Jinan&type=models) | 按济南、明府城、大明湖及其英文名称检索，并在 ArcGIS 目录中补做空间筛选 | 未辨认出覆盖整个范围且有可核验精度的实景包。公开检索有时效性，结果不代表全网都不存在 |

## 可供数据提供方确认的内容

[济南市自然资源和规划局机构设置](https://nrp.jinan.gov.cn/col48147/art/2025/art_48147_4773860.html)列出测绘和地理信息管理处，联系电话 0531-51705339，职责包括审核对外提供的基础地理数据成果和公共服务。以下为询问稿，未向外发送，未申请或采购任何材料。

> 您好，我们希望为济南明府城制作网页三维漫游，范围约 3.50 平方公里，具体见所附 WGS84 多边形。请问是否有可提供的公众版实景三维成果，或经授权可用的网页服务？若有，烦请说明覆盖范围、采集日期、空洞和遮挡区域、平面坐标系、高程基准、精度检验资料及模型格式。希望确认是否允许裁剪、网页展示和离线打包。如需办理申请，也请告知适用条件、流程和费用。谢谢。

可用资料可以是带地理配准和纹理的实景模型、具备相应精度和浏览许可的三维服务，或足以独立重建的影像及测量资料。取得后需检查覆盖空缺、位置与高程配准、纹理与采集时间、独立点位和楼高偏差。没有约定绝对误差容限时应报告实测差异，不把渲染单位或地图投影精度视作现场误差。
