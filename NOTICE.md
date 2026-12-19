# 署名与复用

仓库的原创程序、建模代码和文档采用 [MIT](LICENSE) 许可。场景数据库、图片、第三方库与外部素材各自适用下列条款。独立网页和截图中也包含这些内容，分发时请保留署名和适用许可。

- 街道、水域、建筑、景点和游览范围采用 [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright)，原始区域提取来自 [Geofabrik](https://download.geofabrik.de/asia/china/shandong.html)。补充建筑来自 [Overture Maps Foundation](https://docs.overturemaps.org/attribution/)。经裁剪、配准、去重、轮廓简化和手工修订，融合后的 [场景数据库](data/scene.json)、[地点索引](data/places.geojson)、[原地点记录](data/registry.json)、[桥梁轴线](data/crossings.json)、[院落参数](data/courtyards.json)与[游览范围](data/old-town.geojson)按 [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/) 共享。
- 府学文庙的复建参考保护要素分布图、明府城图文、齐鲁晚报报道和研究论文。建筑形制、尺度出处与街区楼高校核见[文庙与街区建模记录](audit/wenmiao-park.md)。未打包这些文章、图版和照片。
- 两座门楼及院落参照济南市自然资源和规划局公布的保护规划与征求意见稿。详见[图件、出处和推定范围](audit/courtyards.md)。本项目只提供模型参数和出处链接，未随包分发这些规划原图和图则照片。
- 部分建筑轮廓与高度采用 [CMAB v7](https://doi.org/10.6084/m9.figshare.27992417.v7)，Yecheng Zhang、Huimin Zhao、Ying Long，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)。本项目裁剪、平移、匹配并筛选了原数据。
- Contains modified Copernicus Sentinel data 2026. Meta and WRI, 2026, [CHMv2](https://registry.opendata.aws/dataforgood-fb-forestsv2/), CC BY 4.0. Source imagery for CHM © 2016 Vantor. Accessed 18 December 2026. 影像裁剪、重投影与处理见[遥感记录](audit/imagery.md)。
- 背景高程取自 [Mapzen Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)，含 SRTM，详见 [Tilezen 数据说明](https://github.com/tilezen/joerd/blob/master/docs/attribution.md)。天空取自 Greg Zaal 和 Jarod Guest 的 [Poly Haven](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky) 环境光素材，CC0。离线文件保留 HDR，在线版按相同曝光处理上半球并压缩为 WebP。
- 全城对照图集中的 20 张现场照片取自 Wikimedia Commons，各图的标题、作者、原作链接和许可版本详见[照片清单](data/photos/credits.json)。网页使用分辨率适合浏览的版本。照片各自保留原许可。芙蓉街牌楼的匾额和横梁采用 Vitsuha 的[芙蓉街照片](https://commons.wikimedia.org/wiki/File:濟南芙蓉街.jpg)局部，经透视校正后用于纹理，原图采用 CC0。[核对表](audit/coverage.csv)中的其他实拍资料只附原始链接，未将外部网页照片作为贴图或离线资产分发。
- 芙蓉街步行另含 Wikimedia Commons 上 rheins、Rolfmueller、Reinhold Möller (Ermell) 和猫猫的日记本的 6 张照片。各图按原许可 CC BY 3.0、CC BY-SA 3.0 或 CC BY-SA 4.0 提供。采用等比缩小版本，部分另经 JPEG 压缩。详见[逐张署名、原作及许可链接](audit/furong-ref.md)与[照片元数据](data/furong-ref/credits.json)。实拍对照截图中的照片保留相同署名和许可。
- 木纹、砖墙、灰泥、岩面、金属、地面、沥青、石块和花岗岩使用 [Poly Haven 的 CC0 资源](https://polyhaven.com/license)。本项目缩放、重排贴图通道并在渲染中调色。[作者与作品](audit/street-materials.md)及[九组源文件、校验值](data/materials/credits.json)随仓库提供。
- Three.js、Lucide 许可全文内置在独立网页的数据说明中。工程使用 esbuild 和 sharp 打包。其余建模资料与重建局限见[审核记录](审核记录.md)。
- 检索表由本地地名和店招生成，初始读音来自 [pypinyin 0.55.0](https://github.com/mozillazg/python-pinyin) 并经人工校对。该工具不随网页运行。

### pypinyin

```text
The MIT License (MIT)

Copyright (c) 2016 mozillazg, 闲耘 <hotoo.cn@gmail.com>

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS
FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER
IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN
CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
