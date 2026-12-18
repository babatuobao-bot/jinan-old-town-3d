# 济南老城遥感图层复核

三份 PNG 使用 WGS84 经纬度，北朝上。西经度界为 116.999°E，东界为 117.034°E，南界为 36.654°N，北界为 36.683°N。四边与像素外缘重合。按 WGS84 椭球计算，经纬度框中心的东西跨度约 3128.88 米，南北跨度约 3218.17 米。文件不含坐标元数据，采样时使用下列归一化坐标，左上角为原点。

```
u = (longitude - 116.999) / 0.035
v = (36.683 - latitude) / 0.029
```

| 路径 | 宽 × 高 | 采集日期 | 数值和用途 |
| --- | --- | --- | --- |
| `data/imagery-rgb.png` | 313 × 322 | 2026-08-31 | Sentinel-2B L2A 真彩色产品，10 米分辨率，用于地表颜色 |
| `data/imagery-ndvi.png` | 313 × 322 | 2026-08-31 | 8 位灰度，读取整数除以 255 得非负 NDVI，负值截为 0 |
| `data/imagery-canopy.png` | 3129 × 3218 | 2019-08-23 | 8 位灰度值为相对地面的树冠高度估计值，单位为米，地面采样间隔约 1 米 |

## 来源与许可

Contains modified Copernicus Sentinel data 2026.

[Copernicus 使用声明](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice)涵盖复制、分发、修改及与其他数据组合。卫星数据经 [Element 84 Earth Search](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2B_50SMF_20260831_0_L2A) 获取，使用 [AWS 公开 COG](https://registry.opendata.aws/sentinel-2-l2a-cogs/)，访问时间为 2026-12-18。裁剪、重投影后使用双线性重采样。NDVI 使用已校正偏移的 B08 近红外和 B04 红色波段计算，公式为 (B08 − B04) / (B08 + B04)。

Meta and World Resources Institute (WRI), 2026. [Version 2 High Resolution Canopy Height Maps (CHMv2)](https://registry.opendata.aws/dataforgood-fb-forestsv2/). Source imagery for CHM © 2016 [Vantor](https://vantor.com/). Accessed 18 December 2026. Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped, reprojected and resampled from [tile 1321003322](https://dataforgood-fb-data.s3.us-east-1.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/1321003322.tif).

树冠原始影像日期经[同瓦片观测日期元数据](https://dataforgood-fb-data.s3.us-east-1.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/metadata/1321003322.geojson)叠加核对，2019-08-23 覆盖矩形范围的 100%。源影像版权年、实际观测日期与树高模型发布年分别列示。树高为机器学习预测结果，可辅助分布与尺度，不足以验证逐株形态、当前树位或高度。10 米卫星影像只能反映街区色调和植被，无法辨认立面、单扇窗户或还原逐栋纹理。

## 检验结果

- 选定场景全瓦片的云量为 0.005883%。检查目标区及外扩边缘的 20 米 SCL 分类，类别仅有 2、4、5、6。未检出云、卷云、云影、积雪和无效数据。
- 目标区 B04 和 B08 采样值全部大于零。原始 NDVI 中位数为 0.214，第 95 百分位为 0.783。
- 树高数值为 0–32 米。4 米及以上的像元占 20.02%。将树高按约 10 米方格汇总，树冠覆盖 70% 以上的格子中，2026 年非负 NDVI 中位数约为 0.69。树冠覆盖不足 10% 的格子中，中位数约为 0.14。
- 已查看 RGB 与 NDVI 的方向。大明湖水面抽样点 117.018°E、36.6757°N 的 NDVI 为 0，趵突泉公园内 117.011°E、36.6617°N 的 NDVI 为 0.87。

从项目目录执行 `python3 scripts/imagery.py` 与 `python3 -B scripts/imagery_canopy.py` 可重新提取数据。测试环境为 Python 3.12、numpy 2.4.6、requests 2.34.2 及 rasterio 1.5.2。重建需要联网，网页使用本地图层。
