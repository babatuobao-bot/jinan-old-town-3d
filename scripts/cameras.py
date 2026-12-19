"""Compare candidate views using the projected building and canopy silhouettes."""
import math
import shapely as s
import numpy as np

def frame(city,blocks,sites):
 shapes=list(blocks);tops=[b[1] for b in city['buildings']]
 ids=['#'+str(i) for i in range(len(blocks))]
 for name,v in sites.items():
  for rect in v['regions']:
   shape=s.affinity.rotate(s.box(*rect),-v['angle'],origin=(0,0),use_radians=True)
   shapes.append(s.affinity.translate(shape,v['x'],v['z']))
   ids.append(name);tops.append(v['height'])
 shrubs=len(tops)
 for x,z,h in city['trees']:
  shapes.append(s.Point(x,z).buffer(h*.405,quad_segs=2));tops.append(h*.995);ids.append('')
 index=s.STRtree(shapes)
 ids=np.array(ids);tops=np.array(tops)
 ring=s.Polygon(np.reshape(city['navigationRing'],(-1,2)))
 poses={'济南市基督教后宰门教堂':[-12.94,-18,8,36,13,22],'秋柳诗社':[281.2,-454.6,4.3,23,14,13],
  '博艺堂':[673.06,-574.41,6,33,13,21],'贺胜斋':[675.19,-494.71,4.3,25,13,171],'浮玑亭':[12.04,333.07,3.2,16,10,169],
  '玛瑙泉':[821.89,866.08,.81,8.5,36,4],'武库泉':[-142.51,251.47,.33,5,86,1],
  '南芙蓉泉':[-124.98,395.09,.4,5,85,0],'白云泉':[-992.22,1119.75,.55,15,60,-14],
  '汇波泉':[374.22,901.61,1.53,12,23,171],'玉泉':[-883.27,589.79,.59,5.46,33,178],
  '毓秀坊':[-146.3,37.21,3.27,11.61,2.0,220.0],
  '明代城墙遗址':[-692.94,276.7,2.72,13.1,23,-37],
  '金山寺遗址':[832.24,840.71,1.14,5,14,-11],
  '碧玉泉':[-41.73,185.29,.22,5,57,146],'苏家井':[-162.98,356.37,.59,5,43,-53],
  '水芸泉':[-172.59,414.33,.24,5.8,17,4],
  '北溪遗迹':[8.13,-136.36,.4,14,34,-122],'南珍珠泉':[595.54,874.74,.22,7.3,24,-182],
  '浅井泉':[-674.2,957.74,.6,15,42,92],'灰泉':[-98.52,298.6,.45,13,22,73],
  '湖畔雨荷':[165.37,-804.25,5.29,21.8,6,19],
  '广福泉':[-510.15,291.5,.43,5,64,10],'中央泉':[301.34,278.88,.49,5,59,-35],
  '佑泉':[-54.91,47.44,.82,5,27,14],'天镜泉':[-526.27,273.68,.24,5,62,-163],
  '关帝庙泉':[-139.47,251.98,.36,5,61,-84],'水芝泉':[-178.8,166.68,.33,5.2,72,62],
  '太乙泉':[-55.2,364.71,1.23,8.38,55,56],'岱宗泉':[107.64,-36.21,.68,5,69,-150],
  '双桥':[-273.87,-749.6,1.08,13.62,16,17],
  '爱荷泉':[-942.7,1071.29,3.2,11,9,-96],'芙蓉泉':[-167.506,345.52,1.03,11.2,43,179],
  '济南韩美林艺术馆':sites['meilin']['view'],'观澜亭':[-843.42,1048.66,3.85,12.8,9,83],
  '清音阁':sites['qingyin']['view'],'东西座连接桥':[398.07,591.91,12.4,95,17,29],
  '卫巷':[-92.9,731,2.4,21,9,178],'紫薇园':[-846.47,486.09,1.55,9.3,9,-13],
  '龟石':[-687.54,1005.2,1.82,8,17,-84],'育竹堂':[-756,926,2.93,14.5,13,-32],
  '武中奇书法镌刻作品展览馆':[-961,535.6,3.28,15,15,-8],
  '洗钵泉':[-725.2,962.73,.42,5.63,48,58],'静治堂':[-717.51,925.61,3.14,17,20,25],
  '得月亭':[-941.81,572.9,2.32,10.5,17,92],'武中奇故居':[-898.68,629.61,2.94,19,34,14],
  '鸳鸯亭':[-662.05,-530.42,3.4,14,17,-105],
  '清泉石上流':[-819.05,926.08,.7,13,32,114],
  '碑廊':[-968.6,570.6,2.3,16,14,143],
  '陈冕状元府':[-471.7,319.6,1.97,8.15,12,4],'题壁堂':[-543.2,138.83,3.9,7.26,12,1],
  '寿康楼历史建筑群':[-639,116,3.5,34,31,13],'张家大院':[-82,265.6,2.14,13.4,12,0],
  }
 for (name,x,z,category,k,_,r,y),f in zip(city['places'],city['features']):
  if poses.get(name):
   f['view']=poses[name]
   continue
  if f.get('alongStreet'):continue
  key=k[6:] if k.startswith('model/') else '#'+str(f.get('block',''))
  e=sites.get(key,{})
  a=f.get('view') or e.get('view')
  if not a and f.get('kind')=='地图定位':
   # Keep the marker in context when it falls under a roof or inside a parcel.
   f['view']=[x,z,y,101,72,-17]
   continue
  if not a:continue
  X,Z,Y,r,pitch,angle=a
  if not ring.covers(s.Point(X,Z)):X,Z=x,z
  r=max(5,r)
  if key.startswith('court') and key[5:].isdigit() and int(key[5:])<22 and key!='court3':pitch=max(pitch,52)
  opts=[(abs(da)*.029+max(0,p-pitch)*.17+abs((m-1)*9),a1,p,m*r)
   for da in (0,19,-19,37,-37,62,-62,93,-93,142,-142,180)
   for a1 in [angle+da] for p in (pitch,max(31,pitch+11),max(44,pitch+17),min(82,max(59,pitch+23)),79) if p<=84
   for m in ([1,.79] if r>13 else [1])]
  opts=np.array(opts)
  weights,angles,pitches,d=opts.T
  a=np.radians(angles);p=np.radians(pitches)
  dx=np.sin(a);dz=np.cos(a)
  px=X+dx*d*np.cos(p);pz=Z+dz*d*np.cos(p)
  py=Y+d*np.sin(p)
  penalty=np.zeros(len(d))
  for off in [0,.23,-.23,.43,-.43]:
   width=min(r*.75,31)*off
   tx=X+dz*width;tz=Z-dx*width
   rays=s.linestrings(np.array([[px,pz],[tx,tz]]).transpose(2,0,1))
   i,j=index.query(rays,predicate='intersects')
   if not len(i):continue
   # For convex and complex outlines alike use the first intersection,
   # ignoring the subject parcel itself. This also catches a camera indoors.
   start=s.points(px[i],pz[i])
   hit=s.intersection(index.geometries[j],rays[i])
   travel=s.distance(start,hit)/(s.length(rays[i])+1.e-6)
   clearance=py[i]*(1-travel)+max(.32,Y*.67)*travel
   home=(ids[j]==key) | (travel>.87)
   if 'block' in f:home|=j==f['block']
   blocked=(tops[j]+np.minimum(5,d[i]*.173)*(1-travel)>clearance)&~home
   seen=np.zeros(len(d))
   np.maximum.at(seen,i,np.where(blocked,np.where(j>=shrubs,8.5,12),0))
   penalty+=seen*(1.7 if off==0 else .48 if abs(off)>.33 else 1)
   if off==0 and penalty[0]==0 and e and not key.startswith(('span','court')) and not f.get('block'):break
  i=np.argmin(weights+penalty)
  f['view']=[round(v,3) for v in (X,Z,Y,d[i],pitches[i],angles[i])]
