"""Conservative low-rise sampling zones within the two 2018 heritage plans.
Local x,z in metres. These are modelling masks, not legal district boundaries.
See audit/heritage.md for sources, construction and exclusions.
"""
from shapely import Polygon, union_all
# Anchors: Daminghu Rd and the temple, Houzaimen, Qushuiting, the pool,
# Furong St south approach. Leave the outer development fringe untouched.
furong = [
 [(-207,-154),(-172,-154),(-114,48),(-158,110),(-168,40)],
 [(-166,12),(-96,-9),(-90,-44),(-53,-55),(-46,-17),(63,-15),
  (245,-6),(241,22),(149,16),(146,62),(128,62),(124,25),(88,26),
  (83,49),(47,47),(42,34),(-3,34),(-5,62),(-22,62),(-22,104),
  (-31,104),(-31,137),(-120,151),(-132,202),(-205,196),(-207,156),(-158,147)],
 [(-157,124),(-125,120),(-127,168),(-86,166),(-86,215),(-36,216),
  (-34,248),(-71,248),(-74,320),(-109,318),(-111,302),(-136,310),
  (-132,369),(-97,370),(-94,357),(-73,357),(-62,390),(-33,391),
  (-29,472),(-64,472),(-67,411),(-133,413),(-126,483),(-155,485),
  (-166,374),(-175,305),(-176,257),(-162,251)]
]
# Anchors: Qiming St, Xigongjie St, Shuangzhongci St, Bianzhi Alley.
jiangjun = [
 [(-518,-144),(-488,-144),(-487,-108),(-504,-107),(-502,-65),
  (-486,-63),(-486,-46),(-509,-42),(-513,-15),(-544,-18),(-544,-43),
  (-521,-49)],
 [(-594,87),(-560,87),(-556,96),(-513,97),(-511,70),(-463,68),
  (-462,105),(-476,105),(-478,125),(-502,123),(-504,160),(-525,160),
  (-526,119),(-563,119),(-569,172),(-616,172),(-620,114),(-595,114)],
 [(-623,132),(-587,130),(-585,185),(-510,184),(-508,198),(-493,198),
  (-488,232),(-465,233),(-460,250),(-449,250),(-448,338),(-514,337),
  (-518,318),(-569,314),(-571,443),(-617,443)],
 [(-550,288),(-531,288),(-529,381),(-460,375),(-458,432),(-445,432),
  (-444,488),(-468,488),(-474,465),(-507,465),(-509,442),(-548,442)]
]
lowrise = union_all([Polygon(loop) for loop in furong+jiangjun])
assert lowrise.is_valid
# Reported values from individual descriptions, not measured survey points.
historic_heights={'明伦堂':10.54, '题壁堂':10.0}

def street_doors(city,footprints,lake):
 """Infer a single door bay only if it can open onto a mapped street.
 Skip existing storefronts. Keep this separate from recorded entrances.
 """
 from shapely import LineString, STRtree, Point
 from math import hypot
 streets=STRtree([LineString(zip(r[::2],r[1::2])) for _,width,_,r,_ in city['roads'] if width<10])
 blocks=STRtree(footprints)
 existing={i for i,_,_ in city['fronts']}
 for i in city['vernacular']:
  if i in existing:continue
  # Faces the dedicated shop wall across a gap behind Furong Street.
  if footprints[i].contains(Point(-134,345.5)):continue
  # Behind the bookshop the mapped lane is separated by its dedicated facade.
  if footprints[i].contains(Point(-151.64,505.11)):continue
  poly,h,*_=city['buildings'][i]
  if h<4:continue
  r=poly[0]
  best=None
  for j in range(0,len(r),2):
   k=(j+2)%len(r)
   x,z=r[j],r[j+1]
   u,v=r[k]-x,r[k+1]-z
   size=hypot(u,v)
   if size<3.5:continue
   edge=LineString([(x,z),(x+u,z+v)])
   centre=edge.interpolate(.5,normalized=True)
   for n in streets.query(centre,predicate='dwithin',distance=14):
    path=streets.geometries[n]
    point=path.interpolate(path.project(centre))
    ray=LineString([centre,point])
    if ray.length<1.7 or ray.intersects(lake):continue
    if abs(u*(point.x-centre.x)+v*(point.y-centre.y))>size*ray.length*.45:continue
    corridor=LineString([ray.interpolate(.24),point]).buffer(.8,cap_style='flat')
    hits=blocks.query(corridor,predicate='intersects')
    if any(id!=i for id in hits) or footprints[i].intersects(ray.interpolate(.38)):continue
    option=(ray.length-min(size,12)*.25,j)
    if best is None or option<best:best=option
  if best is not None:yield [i,best[1]]
