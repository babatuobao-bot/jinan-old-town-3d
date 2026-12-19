"""Build an offline gazetteer. Preserve OSM ids and distinguish points from meshes."""
import re,json
from pathlib import Path
import shapely as s
import numpy as np
from collections import Counter

def catalogue(osm,local,city,sites,projection):
 ring=s.Polygon(np.reshape(city['navigationRing'],(-1,2)))
 s.prepare(ring)
 seen={}
 commerce='浙闽会馆 金家大院 舜帝庙 大戏台 伏生献书 秋风鱼酒 月夜萧歌 柳绿莲红 天下名州 七桥风月 济南词骚 躬耕历山 诗城济南 名相开国 远水生烟 梨花大鼓 泉水胎记 甲骨卜辞 金戈铁马 鹊华秋色 水涌若轮'.split()
 def add(name,x,z,cat,src,alias='',distance=110,level=1,priority=0):
  x,z=round(x,2),round(z,2)
  if not ring.covers(s.Point(x,z)):return
  key=(name,cat)
  if key in seen and seen[key][-1]>=priority:return
  seen[key]=[name,x,z,cat,src,alias,round(distance),level,priority]
 for f in osm['features']:
  p=f['properties'];n=p.get('name','').strip().split(';')[0]
  if not n or p.get('public_transport') or p.get('bus') or p.get('boundary'):continue
  if re.search('号楼|商店|烤肉|咖啡馆|宾馆|宿舍|商铺|照相馆|餐馆|门诊|小区|停车场|影城|号院$',n) and n!='百花洲壹号院':continue
  if n in ['公共卫生间','雕像','荷花区','樱花林','竹林','大草坪','健身活动场地','展室','展馆','茶社','方亭','防空洞','南门','北门','西门','东门','西南门','东长廊','西长廊']:continue
  g=local(s.geometry.shape(f['geometry']))
  if g.is_empty or not ring.intersects(g):continue
  g=g.intersection(ring)
  pt=g.centroid
  if 'LineString' in g.geom_type:pt=g.interpolate(.5,normalized=True)
  if g.area and not g.covers(pt):pt=g.representative_point()
  if g.is_empty or pt.is_empty:continue
  x,z=pt.x,pt.y
  src=f['id'];alias=p.get('name:en','')
  if n in ('世贸·宽厚里','宽厚里坊'):n='宽厚里'
  if n.endswith('泉泉池'):n=n[:-2]
  n={'沧浪亭':'小沧浪亭','后宰门教堂':'济南市基督教后宰门教堂','历下非遗馆':'历下区非遗馆','解放路（青龙桥）':'青龙桥','南门大街（南门桥）':'南门桥','痒门里4号传统民居':'庠门里4号传统民居'}.get(n,n)
  if n=='崇明寺（督城皇庙）':n='崇明寺'
  if n=='名仕阁':n='名士阁'
  if n.startswith('世贸国际广场'):n=n.replace('世贸','世茂')
  if n=='起凤桥街' and p.get('bridge'):n='起凤桥'
  if p.get('location')=='underground' or n.endswith(('社区','街道','暗渠','商务中心','居委会','小区')):continue
  if n in ['荷花喷泉','五龙喷泉']:cat='园林'
  elif p.get('natural')=='spring' or n.endswith(('泉','泉（南）','泉（北）','泉（中）','井')) or n in ['王府池子','濯缨池','五龙潭','饮虎池','小王府池']:cat='名泉'
  elif n in ('泉城广场','泉标','文化长廊','荷花喷泉','名士林'):cat='园林'
  elif n=='宽厚里' or n in commerce and x>350 and z>650 or re.search('贵和|恒隆|商圈|国际广场|泉乐坊|商厦|购物中心|创意中心|大厦|手造展示|济南中心|银座|商城',n) or p.get('shop')=='mall':cat='商圈'
  elif (p.get('bridge') and '桥' in n) or n.endswith(('桥','桥）','码头','平台')):cat='桥渡'
  elif n in ('曾堤','易安园','清泉石上流','清泉流石','百花园','百花洲','大明湖') or p.get('leisure') in ['park','garden'] or p.get('natural')=='water' or n.endswith(('岛','洲','园','溪','河','池','湖','潭','湾','林','塘','瀑')):cat='园林'
  elif p.get('highway'):
   if not n.endswith(('街','路','巷','胡同','里','广场','旧址')) or g.length<3:continue
   cat='街巷'
  elif re.search('博物|纪念|旧址|遗址|遗迹|文庙|祠|教堂|故居|艺术|会馆|非遗|剧院|展览|工艺|陈列|文化|戏台|工作站|工坊|历史|书藏|庙|刻石|礼堂|民居',n) or p.get('historic'):cat='人文'
  elif n.endswith(('亭','阁','廊','楼','轩','牌坊','堂','寺','观','苑','榭','园','堂','石','坊','斋','殿','宫','池','壁','台','馆','居','庄','院','府','禅林','影壁','诗社','阁岛','飞瀑','茶馆','亭岛','泉池','精舍','古迹','人家','乐园','泉区','世界','牌楼')) or p.get('tourism') in ['attraction','museum','viewpoint','artwork','gallery','theme_park']:cat='胜迹'
  else:continue
  if n.endswith(('办公楼','住宅楼','教学楼','实验楼','病房楼','医院','派出所','政府','指挥部','服务中心','电影院','学院')) or n[0].isdigit():continue
  h=3 if cat in ['人文','胜迹'] else 1
  dist=min(410,max(82 if cat in ['名泉','桥渡'] else 108,4*g.area**.5,190 if cat=='商圈' else 0))
  if n=='泉城路' and src!='way/189023843':continue
  add(n,x,z,cat,src,alias,dist,h,3e5 if p.get('natural')=='spring' else g.area+g.length)
 aliases={'爱荷泉':'泉亭池 爱荷亭','天镜泉':'天净泉','济南韩美林艺术馆':'济南剧院 一馆一院','起凤桥':'起风桥 起鳳橋 起风桥街','黑虎泉':'黑虎啸月 黑虎嘯月','济南恒隆广场':'恒隆广场 恒隆商场 Parc 66','五龙喷泉':'五龙潭公园 五龙迎客','宽厚里':'宽厚里坊 世茂宽厚里 世贸宽厚里 宽厚所街','世茂国际广场':'世贸国际广场 世贸 世茂广场','贵和购物中心':'贵和商厦 鲁能贵和洲际酒店','王府池子':'濯缨泉 濯缨池','大成殿':'济南府学文庙 孔庙','泉标':'泉城广场泉标 泉字雕塑'}
 for key,(x,z,angle) in city['landmarks'].items():
  st=sites.get(key,{})
  n=st.get('label') or dict(chaoran='超然楼',lixia='历下亭',jiefang='解放阁',wangfu='王府池子',dacheng='大成殿')[key]
  n={'lotus':'荷花喷泉','kuanhou':'宽厚里','furong':'芙蓉街','quanbiao':'泉标'}.get(key,n)
  cat=dict(jiefang='胜迹',heihu='名泉',baotu='名泉',baishi='名泉',wangfu='名泉',wulong='胜迹',kuanhou='商圈',furong='街巷',qifeng='桥渡',henglong='商圈',guihe='商圈',shimao='商圈',quanbiao='园林',lotus='园林',gallery='园林').get(key)
  old=max((k for k in seen if k[0]==n),key=lambda k:seen[k][-1],default=None)
  cat=cat or (old[1] if old else st.get('category','胜迹'))
  alias=aliases.get(n,st.get('alias',''))
  for match in list(seen):
   if match[0]==n:alias+=' '+seen.pop(match)[5]
  h=st.get('height',12)
  add(n,x,z,cat,'model/'+key,alias.strip(),max(26,h*4.1),round(h*.42,1),1e7)
 # Prefer the most specific designation. Keep different landmarks of the same
 # name in different districts, e.g. Qiqiao Fengyue at the lake and in Kuanhouli.
 result=[]
 for row in sorted(seen.values(),key=lambda r:-r[-1]):
  if any(k[0]==row[0] and np.hypot(k[1]-row[1],k[2]-row[2])<110 for k in result):continue
  result.append(row[:-1])
 result.sort(key=lambda r:not r[4].startswith('model/'))
 # Keep the existing screenshot and catalogue indices when a point acquires
 # a dedicated mesh. The origin of each model remains in the source registry.
 frames={v['label']:v['frame'] for v in sites.values() if v.get('frame')}
 promoted={row[0]:row for row in result if row[0] in frames}
 result=[row for row in result if row[0] not in frames]
 for name,i in sorted(frames.items(),key=lambda e:e[1]):
  result.insert(i-1,promoted[name])
 city['places']=result
 features=[]
 for n,x,z,cat,oid,alias,dist,h in result:
  lon,lat=projection.transform(x,-z,direction='INVERSE')
  features.append(dict(type='Feature',properties=dict(name=n,category=cat,source=oid,alias=alias),
    geometry=dict(type='Point',coordinates=[round(lon,8),round(lat,8)])))
 Path('data/places.geojson').write_text(json.dumps(dict(type='FeatureCollection',
  attribution='© OpenStreetMap contributors · ODbL 1.0, additional models documented in audit/',features=features),
  ensure_ascii=False,indent=2)+'\n')
 Path('audit/places.json').write_text(json.dumps(dict(total=len(result),categories=Counter(r[3] for r in result),models=sum(r[4].startswith('model/') for r in result)),ensure_ascii=False,indent=2)+'\n')
 print('catalogue',len(result))

def hip_roof(poly):
 # Approximate the medial axis by sampling the boundary. Feed the ridge
 # vertices into a second triangulation. The last component of each vertex
 # is the fraction of roof rise, not an absolute elevation.
 from scipy.spatial import Voronoi,Delaunay
 g=s.Polygon(*[np.reshape(poly[0],(-1,2)),[np.reshape(r,(-1,2)) for r in poly[1:]]])
 edge=s.get_coordinates(g.segmentize(1.75))
 vor=Voronoi(edge)
 v=vor.vertices
 v=v[s.contains_xy(g,*v.T)]
 v=v[s.distance(g.boundary,s.points(v))>.55]
 pts=np.unique(np.vstack((v,edge)).round(4),axis=0)
 tri=Delaunay(pts).simplices
 faces=s.polygons(pts[tri])
 tri=tri[s.covers(g.buffer(.001),faces)&(s.area(faces)>1e-4)]
 height=s.distance(s.points(pts),g.boundary)
 h=np.minimum(1,height/max(.01,height.max()))
 return [np.round(np.column_stack((pts,h)),4).ravel().tolist(),tri.ravel().tolist()]

def roofs(city):
 city['roofs']={i:hip_roof(b[0]) for i,b in enumerate(city['buildings']) if b[6]}
