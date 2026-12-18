# 济南古城三维漫游

**直接打开 [dist/index.html](dist/index.html)**。单个 HTML 内置几何数据、引擎、地形、贴图、字体以外的所有视觉资产和六张现场照片。使用系统中文字体。无需登录、联网、安装运行时或配置密钥。推荐开启硬件加速并使用支持 WebGL 2 的新版 Chrome 或 Safari。未上传到公网。

[日间预览](audit/home.jpg) · [夜景预览](audit/night.jpg) · [全景](audit/all.jpg) · [手机预览](audit/mobile.jpg) · [王府池子对照](audit/match7.jpg) · [大成殿](audit/dacheng.jpg) · [楼高来源](audit/sources.jpg) · [审核记录](审核记录.md)

## 使用

- 下方八个缩略图分别定位超然楼、大明湖、历下亭、百花洲、大成殿、王府池子、解放阁和古城全景。播放键可自动巡游。手动拖动可中断巡游。
- 直接拖动旋转、右键或 Shift 拖动平移、滚轮缩放、双击地面飞往该处。触屏可单指旋转，双指平移或缩放。右侧按钮可朝北、俯视、复位和测量地面投影距离。
- 点选建筑看高度和来源。实景对照可在参考视角与当前视角之间切换。对照照片保留各自拍摄状态，拍摄年代、天气、光照和机位与模拟画面有差异。
- 图层可开关地标、树木、普通建筑和泉眼名称。打开「楼高来源」可以按资料来源查看普通建筑，点击左上方图例恢复。日间、黄昏、夜景均为艺术模拟。浏览器不允许原生全屏时，页面会隐藏界面进入沉浸模式，按 Esc 或右上角退出。
- 数据说明中可下载本地米制场景 JSON 和 [WGS84 游览范围 GeoJSON](data/old-town.geojson)。边界来源与实景数据核查见[范围和测绘资料说明](audit/survey.md)。模型使用米制尺度，存在估算高度、替代纹理和简化地形，适用于游览展示，不能当作逐栋实测或工程量算资料。

## 本地重建

交付网页可脱离项目目录使用。源码重建使用 Node.js 22，依赖版本见锁文件。

```sh
npm ci
npm run build
```

构建只读取 src、data 和依赖目录。若通过 HTTP 预览，可运行 npm run dev，仅监听 127.0.0.1 的 8137 端口。若修改了镜头或模型，可用 npm run thumbnails 重拍缩略图并重新打包。该步骤和浏览器测试需 Python 3、playwright 与本机 Chrome。

## 数据处理与复测

仓库已含裁剪后的输入。以下步骤供复核，不影响直接浏览。

```sh
python3 -m venv .venv
.venv/bin/python -m pip install numpy pillow shapely pyproj scipy requests playwright
.venv/bin/python scripts/scene.py
node scripts/validate.js
.venv/bin/python scripts/validate.py
.venv/bin/python scripts/facade.py
npm run build
.venv/bin/python scripts/verify.py
.venv/bin/python -m playwright install webkit
.venv/bin/python scripts/webkit_test.py
```

- scripts/scene.py 读取 scripts/heritage.py 中的历史街区取样范围，调用 scripts/perimeter.py 生成 data/old-town.geojson，并将米制边界写入 data/scene.json 的 navigationRing。以东经 117.0188°、北纬 36.6700° 为原点建立 WGS84 方位等距投影。x 向东，z 向南，y 表示相对于简化地面的高度。1 单位等于 1 米。
- buildings 每项依次为多边形、主体高度、样式编号、轮廓来源、高度来源及名称。高度来源 type 表示按类型推定，district 表示按街区风貌估算，estate 表示按住宅区楼层范围估算，sheet 表示按保护图则鸟瞰图估算，reported 表示报道中的高度，cmab 表示模型估算，osm 表示 OSM 高度或层数属性。每个环用交替的 x 和 z 数值编码，首环为外环，其余为孔洞。样式编号 0 至 3 对应普通低层、传统、普通多层及玻璃立面。树木按 x、z、树冠估计高度存储。landmarks 储存地标的 x、z 和绕 y 轴的旋转弧度。
- scripts/extract.py 供重新提取本地 CMAB GeoPackage 和可选 Overture Parquet，需 pyarrow。现有裁剪结果随项目提供。scripts/osm_extract.py 使用 osmium 从 Geofabrik 提取山东地物。scripts/imagery.py 与 imagery_canopy.py 需 rasterio。scripts/horizon.py 提取背景地形。原始数据来源和许可详见审核记录。
