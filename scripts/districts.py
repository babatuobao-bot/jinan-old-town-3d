"""Sub-metre street, architectural and landscape details in projected metres."""
import re,json,math,random
from collections import defaultdict,Counter
from pathlib import Path
import shapely as s
import numpy as np

# Full conditions of each observation are described in audit/districts.md.
def lane_camera(line,width,building_index,occupied,canopy):
 # Look down a real street segment, checking the extended ray for portrait mode.
 # Roof-level oblique cameras can lose the street entirely in taller blocks.
 length=line.length
 best=None
 for ratio in (.5,.4,.6,.3,.7,.21,.79):
  point=line.interpolate(length*ratio)
  for sign in (-1,1):
   available=length*(ratio if sign<0 else 1-ratio)
   reach=min(available,max(10,min(31,width*3.4)))
   if reach<6:continue
   for distance in (reach,reach*.67):
    if distance<5.3:continue
    back=line.interpolate(length*ratio+distance*sign)
    dx,dz=back.x-point.x,back.y-point.y
    ray=s.LineString([(point.x-.18*dx,point.y-.18*dz),(point.x+1.41*dx,point.y+1.41*dz)])
    gap=min(ray.distance(occupied),ray.distance(building_index.geometries[building_index.nearest(ray)]))
    if gap<.48:continue
    foliage=len(canopy.query(ray,predicate='intersects'))
    theta=math.degrees(math.atan2(dx,dz))
    steep=14 if width>4.5 else 11
    radius=math.hypot(dx,dz)/math.cos(math.radians(steep))
    if radius<5:continue
    score=min(2.8,gap)+.09*radius-abs(ratio-.5)*5.5-2.5*min(foliage,3)
    if best is None or score>best[0]:
     best=(score,[round(point.x,2),round(point.y,2),1.95,round(radius,2),steep,round(theta,2)])
 return best[1] if best is not None else None

def observations():
 credit=json.loads(Path('data/photos/credits.json').read_text())
 d={n:credit[k]['url'] for n,k in zip(
  '大明湖 超然楼 历下亭 百花洲 解放阁 王府池子 趵突泉 五龙喷泉 黑虎泉 宽厚里 芙蓉街 济南恒隆广场 泉城广场 荷花喷泉 曲水亭街 五龙潭 泉城路 白石泉 贵和购物中心 珍珠泉'.split(),
  'daming chaoran lixia baihua jiefang wangfu baotu wulong heihu kuanhou furong parc66 plaza lotus qushui wulonglake quanlu baishi guihe zhenzhu'.split())}
 for n in '东花墙子街 岱宗街 起凤桥街 翔凤巷 后宰门街'.split():d[n]='https://news.e23.cn/jnnews/2024-09-19/2024091900065.html'
 for n in '寿康楼街 寿康楼历史建筑群'.split():d[n]='https://news.e23.cn/jnnews/2024-10-13/2024A1300080.html'
 d['鞭指巷']='https://uci.sdu.edu.cn/info/1218/1996.htm'
 for n,p in {'金菊巷':'jrtt/201911/d20191127_4155187','西更道街':'ztzh/dmlx/jjlx/202004/t20200401_5484625',
  '西公界街':'ztzh/dmlx/lxsp/201911/d20191119_4060242','涌泉胡同':'qcxw/202001/t20200124_4803801',
  '双忠祠街':'jrtt/201912/d20191212_4279036','轱辘把子街':'ztzh/qmzy/zyqx/202002/t20200208_4985662',
  '启明街':'yc/201912/d20191206_4239058'}.items():d[n]='https://jinan.dzwww.com/'+p+'.htm'
 d['浮玑亭']='https://www.sinoss.net/upload/resources/file/2022/03/11/30215.pdf#page=5'
 for n in ('博艺堂','贺胜斋'):d[n]='https://k.sina.cn/article_2115973751_7e1f327700100tm61.html'
 d['秋柳诗社']='https://www.sohu.com/a/435140084_691992'
 for n in '环波亭 天心水面亭 九曲亭 月下亭 小沧浪亭 一竿亭 明昌钟亭 汇波楼 鸳鸯亭 水香亭 灰山亭 悠然亭 浩然亭 玉涵亭 九女亭 听仙亭'.split():
  d[n]='https://www.sinoss.net/upload/resources/file/2022/03/11/30215.pdf#page=7'
 return d

def fieldwork(city,osm,local,sites,blocks,lake,land,parts,polygons):
 from places import hip_roof
 rng=random.Random(462)
 ring=s.Polygon(np.reshape(city['navigationRing'],(-1,2)))
 tree=s.STRtree(blocks)
 data={f['id']:f for f in osm['features']}
 geom=lambda k:local(s.geometry.shape(data[k]['geometry']))
 paths=defaultdict(list)
 for i,(kind,w,b,r,k) in enumerate(city['roads']):
  f=data.get('way/'+str(k),{}).get('properties',{})
  if b or f.get('bridge') or not f.get('name'):continue
  p=s.LineString(np.reshape(r,(-1,2))).intersection(ring)
  for line in parts(p,'LineString'):
   if line.length>1:paths[f['name']].append((i,line,w,kind))
 credit=observations()
 aliases={'博艺堂':'超然楼','贺胜斋':'超然楼','秋柳诗社':'秋柳园','浮玑亭':'珍珠泉','第一泉':'趵突泉','三皇殿':'趵突泉',
  '稼轩悠韵':'大明湖','秋柳含烟':'秋柳园','曾堤萦水':'曾堤','竹港清风':'大明湖','鸟啼绿荫':'大明湖','超然致远':'超然楼','七桥风月':'大明湖','曲桥观鱼':'曲桥','龙潭观鱼':'五龙潭','月牙飞瀑':'月牙泉','济南府学文庙':'大成殿','泺源堂':'趵突泉','观澜亭':'趵突泉','来鹤桥':'趵突泉',
  '济南市基督教后宰门教堂':'曲水亭街','曲水亭河':'曲水亭街','崇明寺（督城皇庙）':'崇明寺','人民会堂':'珍珠泉礼堂',
  '鲁能贵和洲际酒店':'贵和购物中心','潭西精舍':'名士阁','濯缨泉':'王府池子',
  '趵突泉（北）':'趵突泉','趵突泉（南）':'趵突泉','趵突泉（中）':'趵突泉','珍珠泉（开放区域）':'珍珠泉',
  '世茂国际广场东座':'世茂国际广场','世茂国际广场西座':'世茂国际广场','东西座连接桥':'世茂国际广场',
  '济南恒隆广场东翼':'济南恒隆广场','济南恒隆广场西翼':'济南恒隆广场','明昌晨钟':'明昌钟亭',
  '题壁堂，吕祖庙，升阳观古建筑群':'题壁堂','泉城广场':'泉标','泉城路商圈':'济南恒隆广场',
  '大明湖公园':'大明湖','趵突泉公园':'趵突泉','五龙潭公园':'五龙喷泉','环城公园':'解放阁',
  '百花洲历史街区':'百花洲','武岳庙历史街区':'寿康楼历史建筑群','历下亭岛':'历下亭','环波亭岛':'环波亭'}
 for n in 'ABCD':aliases['世茂国际广场'+n+'座']='世茂国际广场'
 for n in '银座商圈 趵北路商圈'.split():aliases[n]='泉城路'
 # v2 locations remain usable, including separate businesses and lake viewpoints
 # with the same Chinese name. Do not rely on the current order of the index.
 features=[];streets=[];fronts={};squares=[];beds=[];wet=[];light=[];high=[]
 occupied=s.union_all([land,lake]).buffer(.3)
 s.prepare(occupied)
 canopy=s.STRtree([s.Point(x,z).buffer(h*.24,quad_segs=2) for x,z,h in city["trees"]])
 def clear(pt,r=.56):
  return not occupied.intersects(pt) and not len(tree.query(pt,predicate='dwithin',distance=r))
 def anchor(p):
  return [round(p.x,2),round(p.y,2)]
 def asset(row,typ,text):
  row.update(kind=typ,detail=text)
 # Adjacent long faces of the same building share one wall treatment.
 def front(i,j,style):
  fronts[(i,j)]=style
 def edges(i):
  r=city['buildings'][i][0][0]
  for j in range(0,len(r),2):
   k=(j+2)%len(r);a=(r[j],r[j+1]);b=(r[k],r[k+1])
   if math.dist(a,b)>=2.24:yield j,s.Point(np.mean([a,b],axis=0)),math.dist(a,b)
 def enrich_block(i,style):
  b=city['buildings'][i]
  if style<4 and b[1]<14 and not b[6] and blocks[i].area<1600:
   polygon=s.Polygon(np.reshape(b[0][0],(-1,2)),[np.reshape(r,(-1,2)) for r in b[0][1:]])
   if polygon.is_valid:
    roof=hip_roof(b[0]);points,idx=roof
    surf=s.polygons(np.reshape(points,(-1,3))[np.reshape(idx,(-1,3)),:2])
    if not any(s.area(surf)<=0) and polygon.symmetric_difference(s.union_all(surf)).area<.05:
     b[2]=1;city['roofs'][i]=roof
  for j,p,w in edges(i):
   if not b[6]:front(i,j,style)
 for n,x,z,c,k,*_ in city['places']:
  obj={};features.append(obj)
  if n in credit:obj['photos']=[credit[n]]
  if k.startswith('model/'):
   e=sites.get(k[6:],{})
   if e.get('photos'):obj['photos']=list(dict.fromkeys(e['photos']+obj.get('photos',[])))
   obj['sources']=list(dict.fromkeys(e.get('sources',[])))
   parts_of_note=[s.strip() for text in (e.get('description',''),e.get('evidence','')) for s in re.findall(r'[^。]+。?',text)]
   asset(obj,'独立模型',''.join(dict.fromkeys(parts_of_note)).strip())
   if not obj['detail']:obj['detail']='按公开资料建模，细部和未标尺寸为估算。'
   if e.get('imageNo') is not None:obj['plate']=e['imageNo']
   for code,ref in {
    'chaoran':'https://sd.sdnews.com.cn/jinan/sh/202110/t20211012_2974753.htm',
    'lixia':'https://shandong-chorography.org/database/a/section/70/article/291/',
    'dacheng':'https://www.cactch.org.cn/webfile/upload/2021/02-09/18-09-460991-1017068946.pdf',
    'wangfu':'https://nrp.jinan.gov.cn/attach/upfiles/lsjztz02.pdf',
    'jiefang':'https://shandong-chorography.org/database/a/section/70/article/425/'}.items():
    if k=='model/'+code:obj['sources'].append(ref)
   if n in ['芙蓉街','宽厚里']:obj['photos'].append('https://www.meipian.cn/'+('438621gb' if n=='芙蓉街' else '50j9y3fi'))
   continue
  p=data[k]['properties'];pt=s.Point(x,z);g=geom(k).intersection(ring)
  if n in ('原山东省布政使司旧址（包括原贡院）','原济南府城隍庙及将军庙','百花洲壹号院','济南百花洲传统工艺工作站','泉城六馆','泺苑'):
   outline=g if g.area else pt.buffer(5)
   matches=[int(i) for i in tree.query(outline,predicate='intersects') if (outline.contains(blocks[i].centroid) if g.area else blocks[i].distance(pt)<4)]
   if matches:
    for i in matches:enrich_block(i,3 if city['buildings'][i][1]<12 else 4)
    obj['blocks']=matches
    asset(obj,'轮廓建模','按所在范围的 '+str(len(matches))+' 个现有建筑底面细化门窗和檐口。具体房间用途、历史原貌与地块内部分界待核实。')
    obj['view']=[x,z,3,125 if g.area else 32,39,12]
    continue
  if n in ('天香园','紫薇园'):
   obj['view']=[x,z,1.4,26,31,-27]
   asset(obj,'水岸园林','按地图点位和园内空地布置季节性花木，位置、品种与花期均为示意。' if n=='紫薇园' else '依据园地标记在附近空地试布灌木群，花木品种、园界待核实。')
   continue
  if n in aliases and (n!='七桥风月' or c!='商圈'):
   asset(obj,'共用场景','与「'+aliases[n]+'」共用场景，展示同一建筑、其中一部分或所在片区。')
   obj['related']=aliases[n]
   if n in ['泺源堂','来鹤桥','观澜亭','济南市基督教后宰门教堂','潭西精舍','濯缨泉','明昌晨钟'] or n.startswith('趵突泉（'):
    obj['view']=[x,z,{'泺源堂':5.1,'济南市基督教后宰门教堂':8.2,'潭西精舍':5.1,'明昌晨钟':4.6}.get(n,1.8),{'泺源堂':33,'济南市基督教后宰门教堂':46,'潭西精舍':34,'明昌晨钟':26}.get(n,14),23,{'观澜亭':89,'来鹤桥':-75,'济南市基督教后宰门教堂':-9}.get(n,9)]
   continue
  if n=='泉城路':
   asset(obj,'街巷建模','沿泉城路轴线建立中央绿带、路灯、斑马线、站台与铺地。')
   continue
  if c=='街巷' or p.get('highway'):
   if g.area:
    squares.extend(polygons(g))
    asset(obj,'街巷建模','沿地图广场边界铺设石材地坪与收边，拼缝和色差按街区估算。')
    obj['view']=[x,z,1.5,round(max(36,1.98*g.area**.5)),36,-25]
    continue
   route=paths[n] or [(None,line,2.8,1) for line in parts(g,'LineString') if line.length>.2]
   style=(1 if n in '后宰门街 岱宗街 起凤桥街 轱辘把子街 宽厚所街 金菊巷 东花墙子街 王府池子街 县西巷 百花洲街 按察司街'.split()
    else 2 if n in '涌泉胡同 双忠祠街 寿康楼街 启明街 鞭指巷 葛贝巷'.split() else 0)
   if not route:continue
   for id,line,w,t in route:
    minor=t<2 or w<6.5 and (-720<x<390 and -160<z<605 or t==1)
    if n=='西公界街':w=3.5;minor=True
    if n=='涌泉胡同':w=min(w,1.5)
    if n=='翔凤巷':w=min(w,1.9)
    if n=='曾堤':minor=True
    r=w*.5
    streets.append([int(minor),round(w,2),style,np.round(np.array(line.coords),2).ravel().tolist()])
    for idx in tree.query(line,predicate='dwithin',distance=r+7.1):
     i=int(idx);b=city['buildings'][i]
     if b[6] or b[3]=='sheet':continue
     for j,q,l in edges(i):
      dist=q.distance(line)
      if dist>r+6.5:continue
      # A wall crossing the street at a right angle is a gable, not a shopfront.
      if dist>0 and abs(l)>2.4:
       u=line.interpolate(line.project(q))
       r0=b[0][0];end=(j+2)%len(r0)
       if abs((r0[j]-r0[end])*(u.x-q.x)+(r0[j+1]-r0[end+1])*(u.y-q.y))>dist*l*.66:continue
      if b[1]<12 and minor and b[2]<2:front(i,j,style)
      elif b[1]>=7 and l>5.5:front(i,j,4)
    for u in np.arange(6 if minor else 12,line.length-3,16 if minor else 29):
     a=line.interpolate(u);b=line.interpolate(u+.25)
     angle=-math.atan2(b.y-a.y,b.x-a.x)
     side=1 if rng.random()<.5 else -1
     for sign in [side,-side]:
      R=(r+(.41 if minor else .95))*sign
      at=s.Point(a.x+math.sin(angle)*R,a.y+math.cos(angle)*R)
      if clear(at,.64) and ring.contains(at):
       light.append([*anchor(at),round(angle,4),1 if minor else 0])
       break
   _,line,lane_width,_=max(route,key=lambda row:row[1].length)
   center=line.interpolate(.5,normalized=True);other=line.interpolate(.38,normalized=True)
   theta=math.degrees(math.atan2(other.x-center.x,other.y-center.y))
   obj['view']=[*anchor(center),2.7,round(min(58,max(16,line.length*.32)),1),24 if style else 31,round(theta+13,1)]
   if lane_width<=7 or n in ('院前路','榜棚街','贡院墙根街','县西巷'):
    eye=lane_camera(line,lane_width,tree,occupied,canopy)
    if eye:obj.update(view=eye,alongStreet=True)
   if n=='金菊巷':obj['sources']=['https://www.cnr.cn/sd/sd/20170508/t20170508_523744244.shtml']
   obj['segments']=len(route)
   asset(obj,'街巷建模','按地图分段铺装，计 '+str(len(route))+' 段。'+
    ('按市旅游发展委员会记载取平均宽度 1.8 米。' if n=='金菊巷' else '')+
    ('参照实拍局部的材质和色彩。' if n in credit else '')+'路宽、店铺开间、植物和路灯位置多为推定。')
   continue
  if p.get('building'):
   candidates=tree.query(g,predicate='intersects')
   idx=max(candidates,key=lambda i:blocks[i].intersection(g).area,default=None)
   if idx is not None and blocks[idx].intersection(g).area>.25*g.area:
    i=int(idx);b=city['buildings'][i]
    style=4 if b[1]>14 or b[2]>1 and not re.search('亭|祠|阁|殿|堂|轩|居|榭|斋|庙|坊',n) else 3
    enrich_block(i,style)
    obj['block']=i
    feature={
     '金家大院':'以独立院落替换通用体块，补青砖楼、拱券和木廊。',
     '浙闽会馆':'以独立院落替换通用体块，南面门楼、格窗和蓝底金字匾参考 2025 年重新开馆照片。',
     '舜帝庙':'按照片改为开敞四合院，设南门和门前石狮。',
     '大戏台':'台口向北，增设高台、台口檐瓦和后台。',
     '秋风鱼酒':'保留底图地块名称，模型采用 2022 年蔚来中心三坡屋顶展厅旧景。'
    }.get(n)
    if b[6]=='kuanhou' and feature:
     obj['sources']=['https://github.com/babatuobao-bot/jinan-old-town-3d/blob/main/audit/kuanhou-walk.md']
    else:
     feature='依轮廓分段制作瓦顶、木格窗、柱廊和沿街门面。' if b[6] else '按建筑底面设置立面分格、窗框和底层入口。'
    asset(obj,'轮廓建模',feature+'高度与立面细部仍需现场核对。')
    obj['view']=[x,z,round(b[1]*.41,2),round(max(17,2.26*g.area**.5,b[1]*2.54),1),31,14]
    continue
  if n in ['大明湖','百花洲','五龙潭'] or p.get('natural')=='water' or p.get('waterway') or c=='园林' and g.area:
   # Water lots and islands retain the original rings including inner holes.
   if p.get('natural')=='water' or p.get('waterway'):
    asset(obj,'水岸园林','沿地图岸线建立水面、驳岸和岸石，植被分布由树冠数据及近岸采样估计。')
    water=g if g.area else lake.intersection(g.buffer(4))
    if not water.is_empty:wet.append(water)
   else:
    asset(obj,'水岸园林','沿地图园地或岛岸范围布置绿地、灌木与树冠。树种与种植密度为估计。')
    beds.append(g)
   continue
  if n=='浅井泉':
   obj.update(related='马跑泉',sources=['https://shandong-chorography.org/database/b1/section/4/article/14/'])
   asset(obj,'共用场景','地方志记两泉原有隔墙，后合为一池。沿用马跑泉北侧视角，与原地图标记相距约 17 米。')
   continue
  if n=='南珍珠泉':
   obj['sources']=['https://shandong-chorography.org/database/b1/section/4/article/22/']
   asset(obj,'水岸园林','据地方志在护城河内补涌泡。地图点位于岸上，取景向北移至约 7.5 米外水面。实际泉眼位置与流量待核。')
   continue
  if n=='北溪遗迹':
   obj['sources']=['https://www.cnr.cn/sd/ksd/20230322/t20230322_526191567.shtml']
   asset(obj,'水岸园林','按水文采样记录及地图水线表现北溪入口。条石压顶为推定，地面是否另有遗存待考。')
   continue
  if n=='灰泉':
   obj.update(related='王府池子',sources=['https://m.sohu.com/a/962106049_121218495','https://shandong-chorography.org/database/b1/section/4/article/32/','https://www.jinan.gov.cn/col252/art/2018/art_252_2060278.html'])
   asset(obj,'共用场景','名录和地图点在东北，地方志及寻访记录指向西北。取景用西侧水面涌泡示意，距地图点约 24 米，未确认水下位置。')
   continue
  register='https://www.jinan.gov.cn/col25691/art/2018/art_25691_2304306.html'
  inventory='https://www.jinan.gov.cn/col252/art/2018/art_252_2060278.html'
  evidence={
   '同元井':('命名批复记珍池街 1 号。井口位置紧邻建筑边线，尚未查到可核对的开口形状。',[register]),
   '院北泉':('命名批复记院后街 16 号。院内具体位置与形状尚需确认。',[register]),
   '院后泉':('原地图点与资料指向的万家大院相距约 615 米，保留原索引坐标。',['https://www.jnpub.com/article/detail/25-1.html']),
   '水华泉':('个人记录中的地址与地图位置不一致，同院另有水芝泉。井壁和身份尚不能确认。',['https://blog.sina.com.cn/s/blog_49aa26a50102z0uz.html']),
   '步月泉':('名录又称鉴泉。早期记载已填埋，碑石位置与现状待核。',[inventory,'https://tour.dzwww.com/shandong/ztly/200808/t20080824_3882774.htm']),
   '朱砂泉':('地方志记被水泥覆盖，旧志和名录所列门牌有出入，尚未确认地表遗迹。',[inventory,'https://shandong-chorography.org/database/b1/section/4/article/33/']),
   '日月泉':('不能将平阴云翠山的同名泉资料套用于此处。此处井形待核。',['https://shandong-chorography.org/database/b1/section/4/article/111/'])
  }
  if n in evidence:
   note,obj['sources']=evidence[n]
  elif len(tree.query(pt,predicate='intersects')):note='地图点落在现有建筑轮廓内。院墙、井口与建筑间的相对位置待核。'
  elif land.contains(pt):note='地图点落在已有地标建模范围内，缺乏独立泉口位置和形制证据。'
  else:note='地图已给出位置。当前缺少能把这处泉口与现状外观可靠对应的资料。'
  asset(obj,'地图定位',note)
 for f in osm['features']:
  n=f['properties'].get('name')
  if n in ('荷花区','天香园','紫薇园','竹林','樱花林'):
   p=geom(f['id']).centroid
   if not ring.contains(p):continue
   if n=='荷花区':high.append(p)
   else:beds.append(p.buffer(9))
 # Prevent closely spaced seedlings from filling dry paths or bridges.
 leaves=[];flowers=[];used=set()
 roads=s.STRtree([s.LineString(np.reshape(r,(-1,2))).buffer(w*.51) for _,w,_,r,_ in city['roads']])
 for poly in beds:
  if poly.area>42000:continue
  a,b,c,d=poly.bounds
  for _ in range(min(115,int(poly.area/28)+4)):
   q=s.Point(rng.uniform(a,c),rng.uniform(b,d))
   key=(round(q.x/2.2),round(q.y/2.2))
   if key in used or not poly.contains(q) or not clear(q,1.) or len(roads.query(q,predicate='dwithin',distance=.52)):continue
   used.add(key);flowers.append(anchor(q))
 for area in wet:
  if area.area<170:continue
  for _ in range(min(42,round(area.length/17))):
   point=area.boundary.interpolate(rng.random(),normalized=True)
   high.extend([point])
 for p in high:
  for _ in range(14):
   q=s.Point(p.x+rng.gauss(0,2.45),p.y+rng.gauss(0,2.45))
   if lake.contains(q) and not land.intersects(q) and lake.boundary.distance(q)>.62 and not len(roads.query(q,predicate='dwithin',distance=.7)):
    leaves.append(anchor(q))
 for i in list(city['roofs']):
  if not city['buildings'][i][6] and not any(key[0]==i for key in fronts):del city['roofs'][i]
 city.update(features=features,lanes=streets,courts=squares,fronts=[[i,j,v] for (i,j),v in sorted(fronts.items())],
             fixtures=light,lotusBeds=leaves,shrubs=flowers)
 print('layers',[(k,len(city[k])) for k in ('lanes','courts','fronts','fixtures','lotusBeds','shrubs')])
 print('remaining',','.join(p[0] for p,f in zip(city['places'],features) if f['kind']=='地图定位'))
