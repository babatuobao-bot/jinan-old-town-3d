# 趵突泉公园近景复核

本次在[西部泉群](west.md)、[园林建筑](gardens.md)、[院落](courts.md)和[泉池](fountains.md)上叠加一批几何。水平坐标使用原项目的米制投影，X 向东、Z 向南，地面高程为 0。水面和喷涌效果由城市水体模块提供。建筑外轮廓、方志记载、照片比例分别作为位置、形制和细部依据。图集使用自行绘制的纹样和排印汉字，照片只用于观察。

## 逐处依据

| 地点 | 可核查的证据 | 实作与局限 |
|---|---|---|
| 观澜亭、双碑 | [现场正面照](https://commons.wikimedia.org/wiki/File:Baotu_Spring_during_the_2026_Spring_Festival.jpg)、[花盆与灯笼](https://ak-d.tripcdn.com/images/0103212000l65p69jC65D.jpg)、[西南石岸与碑](https://q5.itc.cn/q_70/images03/20260209/0c989d377982418cb50ab74d4df0cb8a.jpeg) | 复用原亭坐标和檐口曲面，以独立瓦垄、瓦当、滴水、额枋及斜撑补足轮廓。双碑增补弧顶、座脚和水线。红灯笼、盆花按节庆照片布置，实际随季节变化。 |
| 泺源堂 | [三殿和桥坊形制](https://shandong-chorography.org/database/b1/section/5/article/5/)、[三殿及周围航拍](https://news.e23.cn/jnnews/2025-07-22/2025072200028.html)、[抱厦正面](https://wy-static.wenxiaobai.com/aigc-online/delogo_17f16dbf-f8e6-a611-b602-11ac4d2bd3e1.webp?ratioWH=1.333452211127&type=opt) | 叠加卷棚琉璃瓦、交叉棂格、柱脚、石栏板、抱厦灯笼和北岸花木。保留原有三殿和已定位的水中平台。树种与冠幅按画面估计。 |
| 来鹤桥、来鹤坊 | [桥线](https://www.openstreetmap.org/way/558231760)、[西北侧实拍](https://img.pconline.com.cn/images/upload/upc/tx/photoblog/1009/08/c1/5121794_5121794_1283911674109.jpg)、[斜撑与石桥栏板](https://p1-tt.byteimg.com/origin/tos-cn-i-qvj2lq49k0/272b1288e4de4f5fb79da8c8bbde6fcb.jpg) | 保留石板桥，补石栏镂孔、栏头、桥垫石、坊下四道红色斜撑与箍件。南北匾文按方志取洞天福地、蓬山旧迹。梁柱截面、踏步、端墩为估计。 |
| 李清照纪念堂、漱玉堂 | [正厅外框](https://www.openstreetmap.org/way/667080359)、[门廊转折](https://www.openstreetmap.org/way/667080362)、[《李清照志》](https://shandong-chorography.org/database/c1a/section/3/article/43/)、[门前、碑廊及室内](https://jinan.dzwww.com/jnws/201603/t20160305_13942673.htm)、[南门实拍](https://dimg04.c-ctrip.com/images/0100x12000n5njbwv64ED.jpg)、[正厅实拍](https://dynamic-media-cdn.tripadvisor.com/media/photo-o/0a/cb/62/1f/memorial-hall.jpg?h=700&s=1&w=1200)、[室内塑像](https://www.chinadiscovery.com/assets/images/jinan/baotu-spring/liqingzhao-memorial-hall.jpg) | 取北部建筑约 16.99 × 9.44 米轮廓，前接檐廊。南入口对准门道，增门前石阶、双瓶、木屏、左右回廊、诗刻、洗钵泉旁亭和院内花木。正厅可透过开门看到石雕造型和围栏。塑像为简化几何。廊亭分段、门宽和屋面高度为估值。屏风和抱柱文字参考方志所录，诗板以《如梦令》示意。 |
| 漱玉泉、螺丝泉 | [北池轮廓](https://www.openstreetmap.org/way/667080395)、[泉群记载](https://shandong-chorography.org/database/b1/section/4/article/14/)、[北栏及两侧实拍](https://you.ctrip.com/sight/jinan128/4973.html) | 保持既有约 5 × 3.54 米池形及原泉额，补嵌石栏板、救生圈、花床、水口岸石、园路和花木。背景铺路参考底图路径，石块分布及树形并非逐一测绘。 |
| 万竹园 | [入口花窗与石雕](https://32419082.s21i.faiusr.com/2/ABUIABACGAAgmeeDsgYowKXXkgcwzxs4xA8.jpg)、[彩画门额](https://news.e23.cn/jnyc/2023-03-15/2023031500105.html) | 在原入口补青绿色木格、金边门扇、装饰门墩、斗拱、瓦垄和院内丛竹。万竹园及李苦禅纪念馆有不同门洞，此处入口匾按万竹园处理。 |

## 取景建议

下列数组依次为名称、目标 X、目标 Z、目标高、相机斜距、俯角、方位、位置说明和照片标识。可在首页现有观澜亭及趵突泉视角之外选用。

```js
['李清照纪念堂', -718.517, 978.17, 2.71, 13.9, 2, -6, '趵突泉公园 · 柳絮泉北', ''],
['漱玉堂', -718.14, 954.13, 2.94, 15, 2, 1, '趵突泉公园 · 李清照纪念堂', ''],
['泺源堂', -836.37, 1033.97, 4.02, 20.6, 6, 3, '趵突泉公园 · 北岸', ''],
['来鹤桥', -822.5, 1046.4, 2.82, 13.11, 10, -121, '趵突泉公园 · 来鹤坊北面', ''],
['漱玉泉', -709.66, 994.62, .42, 7.55, 32, 15, '趵突泉公园 · 螺丝泉北', ''],
['万竹园', -931, 1098.8, 2.51, 12.4, 8, 1, '趵突泉公园 · 万竹园', '']
```

以 Chrome WebGL 核看 10 个独立画面，再对照集成视图检查匾额、倒影和前景遮挡。已调整入口匾的可见高度、东廊末段和来鹤坊取景。单批新增 85,549 个三角形，最低点 0 米，最高点 8.808 米。检查未发现非有限顶点、越界纹理坐标或面积小于等于 10⁻⁸ 平方米的面。此项为渲染几何检查，无法据此证明实地尺寸完全一致。
