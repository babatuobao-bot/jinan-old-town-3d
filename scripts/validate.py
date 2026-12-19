"""Check serialized model-space layers, rather than only the input GeoJSON."""
import json,numpy as np,shapely as s
from pyproj import Geod,Transformer
from itertools import combinations
from pathlib import Path
from collections import Counter
d=json.load(open('data/scene.json'))
def poly(p):
 return s.Polygon(np.reshape(p[0],(-1,2)),[np.reshape(r,(-1,2)) for r in p[1:]])
buildings=np.array([poly(v[0]) for v in d['buildings']])
waters=np.array([poly(v) for v in d['water']])
trees=s.points(np.array(d['trees'])[:,:2])
roads=[s.LineString(np.reshape(p,(-1,2))) for _,_,_,p,_ in d['roads']]
road_tree=s.STRtree(roads)
screens=[s.LineString(np.reshape(p,(-1,2))) for p in d['yardScreens']]
for wall in screens:
 assert s.distance(trees,wall).min()>1.6
 assert s.distance(waters,wall).min()>.45
 assert max(s.length(s.intersection(buildings,wall)))<.03
 for j in road_tree.query(wall,predicate='dwithin',distance=22):
  assert wall.distance(roads[j])>d['roads'][j][1]/2+.6
h=np.array([v[1] for v in d['buildings']])
check={'scope':'including background'}
for name,group in [('buildings',buildings),('water',waters)]:
 check['invalid_'+name]=int(np.count_nonzero(~s.is_valid(group)))
 assert not check['invalid_'+name] and np.all(s.area(group)>0)
 assert np.all(np.isfinite(s.get_coordinates(group)))
# Check against each original basin, not just the total number of polygons.
import subprocess
sites=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {sites} from './src/sites.js';console.log(JSON.stringify(sites))"]))
water_area=s.union_all(waters)
ratios={}
for key,entry in sites.items():
 if 'water' not in entry:continue
 p=s.affinity.translate(s.affinity.rotate(s.Polygon(entry['water']),-entry['angle'],origin=(0,0),use_radians=True),entry['x'],entry['z'])
 ratios[key]=p.intersection(water_area).area/p.area
 assert ratios[key]>.96,(key,ratios[key])
# Test actual sight lines in the regenerated city. Clear apertures in the
# source footprint count as free space. Also check the independent close-up.
clearances=[]
for key,entry in sites.items():
 if not key.startswith('yard'):continue
 for mode in ('view','detailView'):
  x,z,y,r,pitch,theta=entry[mode]
  arm=r*np.cos(np.radians(pitch))
  dx,dz=arm*np.sin(np.radians(theta)),arm*np.cos(np.radians(theta))
  ray=s.LineString([(x,z),(x+dx,z+dz)])
  gap=float(np.min(s.distance(ray,buildings)))
  assert gap>.12,(key,mode,gap)
  clearances.append(gap)
check['well_sight_lines']=len(clearances)
check['minimum_well_clearance_m']=round(min(clearances),3)
check['custom_basins']=len(ratios)
check['minimum_basin_coverage']=round(min(ratios.values()),6)
paths=np.array([poly(p) for p in d['parkPaths']])
assert len(paths)>0 and all(s.is_valid(paths)) and np.all(s.area(paths)>0)
assert all(np.isfinite(d['verge']).ravel())
check['park_paths']=len(paths)
check['verge_clumps']=len(d['verge'])
check['plants_in_water']=int(sum(s.contains_xy(water_area,*np.array(d['verge'])[:,:2].T)))
assert not check['plants_in_water']
assert not any((570<x<588 and 865<z<874 or 820<x<825 and 862<z<869 or 778<x<789 and 846<z<853)
 for r,h,f in d['walls'] if not f and h>2 for x,z in [s.LineString(np.reshape(r,(-1,2))).centroid.coords[0]])
for point in [(595.54,874.74),(-98.52,298.6)]:assert water_area.contains(s.Point(*point))
def intersects(a,b):return s.STRtree(a).query(b,predicate='intersects')
i,j=intersects(buildings,buildings)
m=i<j
over=s.area(s.intersection(buildings[i[m]],buildings[j[m]]))
check['overlap_max_m2']=round(float(max(over,default=0)),4)
check['overlap_above_1m2']=int(np.sum(over>1))
i,j=intersects(waters,buildings)
check['water_footprint_area_m2']=round(float(s.area(s.intersection(buildings[i],waters[j])).sum()),5)
check['trunks_in_building']=int(intersects(buildings,trees).shape[1])
check['trunks_in_water']=int(intersects(waters,trees).shape[1])
check['min_height']=float(h.min());check['max_height']=float(h.max())
check['sources']=dict(Counter(v[4] for v in d['buildings']))
check['distances_m']={}
refs={'chaoran':(117.0259082,36.6748106),'jiefang':(117.0277307,36.6627432),'lixia':(117.020268,36.674199),
      'wangfu':(117.01763,36.6673),'dacheng':(117.0170150964,36.6705837943)}
geod=Geod(ellps='WGS84')
for a,b in combinations(refs,2):
 arc=geod.inv(*refs[a],*refs[b])[2]
 actual=np.linalg.norm(np.array(d['landmarks'][a][:2])-d['landmarks'][b][:2])
 check['distances_m'][a+'_'+b]=[round(arc,4),round(float(actual),4)]
 assert abs(arc-actual)<.01
for key,w,l in [('wangfu',23,4.9),('dacheng',37.98,17.53)]:
 x,z,angle=d['landmarks'][key]
 foot=s.affinity.translate(s.affinity.rotate(s.box(-w/2,-l/2,w/2,l/2),-angle,origin=(0,0),use_radians=True),x,z)
 check[key]={'area_m2':round(foot.area,3),'shore_m':round(float(min(s.distance(waters,foot))),3),
  'overlap_m2':round(float(sum(s.area(s.intersection(buildings,foot)))),4)}
 assert check[key]['shore_m']>0 and check[key]['overlap_m2']<.01
 assert not np.any(s.intersects(trees,foot))
# Cross-check the downloaded WGS84 extent against the actual navigation ring.
extent=json.load(open('data/old-town.geojson'))
graphic=s.geometry.shape(extent['features'][0]['geometry'])
assert graphic.is_valid and graphic.exterior.is_ccw and tuple(extent['bbox'])==graphic.bounds
lon,lat=d['origin']
tr=Transformer.from_crs('EPSG:4326',f'+proj=aeqd +lon_0={lon} +lat_0={lat} +datum=WGS84 +units=m',always_xy=True)
def project(geom):
 return s.transform(geom,lambda xy:np.stack(tr.transform(*xy.T),axis=1)*[1,-1])
ring=s.Polygon(np.reshape(d['navigationRing'],(-1,2)))
footway_conflicts=[]
for i,g in enumerate(buildings):
 if d['buildings'][i][3] not in ('overture','cmab') or not ring.contains(g.centroid):continue
 for j in road_tree.query(g,predicate='intersects'):
  _,w,bridge,_,key=d['roads'][j]
  if w<=2 and not bridge and g.buffer(-.12).intersection(roads[j]).length>.1:
   footway_conflicts.append((i,key))
assert not footway_conflicts,footway_conflicts
check['secondary_narrow_path_conflicts']=len(footway_conflicts)
check['screen_length_m']=round(sum(e.length for e in screens),2)
assert ring.is_valid and not ring.interiors
diff=s.hausdorff_distance(ring.boundary,project(graphic).boundary)
assert diff<.001
area,perimeter=geod.geometry_area_perimeter(graphic)
assert abs(area-ring.area)<1 and abs(perimeter-ring.length)<.1
refs={f['id']:f for f in json.load(open('data/osm.geojson'))['features']}
omitted={}
for osm_id in ['way/40190301','way/40190302','way/591478174','way/443816415','relation/11872584','relation/2616968','relation/5294364','relation/6159584','way/602807996','way/537049271','way/571558524','way/571558525','way/571558526','way/571558527']:
 original=project(s.geometry.shape(refs[osm_id]['geometry']))
 omitted[osm_id]=round(original.difference(ring).area,3)
 assert ring.covers(original),osm_id
sample=s.points(np.array([v[1:] for v in d['springs']]))
centers=s.centroid(s.polygons(s.get_exterior_ring(buildings)))
counts={'total':int(s.contains(ring,centers).sum()),'trees':int(s.contains(ring,trees).sum()),'springs':int(s.contains(ring,sample).sum())}
core=json.load(open('audit/core.json'))
assert all(core[k]==v for k,v in counts.items())
report=dict(points=len(d['navigationRing'])//2,area_m2=round(ring.area,3),geodesic_area_m2=round(area,3),
 perimeter_m=round(perimeter,3),roundtrip_max_m=round(float(diff),6),outside_m2=omitted,counts=counts)
Path('audit/extent.json').write_text(json.dumps(report,indent=2)+'\n')
print(report)
print(json.dumps(check,indent=2))
assert len(buildings)>1000 and np.all((h>0)&(h<310)) and len(d['roads'])>100
assert not check['overlap_above_1m2'] and check['water_footprint_area_m2']<.01
assert not check['trunks_in_building'] and not check['trunks_in_water']
Path('audit/geometry.json').write_text(json.dumps(check,indent=2))

# Check the published gazetteer and the independent roof triangulation, not
# just their source polygons. These tolerances concern serialization only.
features=json.load(open('data/places.geojson'))['features']
assert len(features)==len(d['places'])
points=s.points(np.array([item['geometry']['coordinates'] for item in features]))
in_model=project(s.MultiPoint(points))
err=np.linalg.norm(s.get_coordinates(in_model)-np.array([item[1:3] for item in d['places']]),axis=1)
assert np.max(err)<.001
for item,q in zip(features,d['places']):
 assert item['properties']['name']==q[0] and item['properties']['source']==q[4]
 assert q[4] in refs or q[4].split('/')[-1] in d['landmarks']
 assert 5<=q[6]<=450
errors=[]
for k,(pos,idx) in d['roofs'].items():
 p=np.reshape(pos,(-1,3));tri=np.reshape(idx,(-1,3))
 assert np.isfinite(p).all() and np.all((p[:,2]>=0)&(p[:,2]<=1))
 surfaces=s.polygons(p[tri,:2])
 assert np.all(s.area(surfaces)>0)
 errors.append(float(buildings[int(k)].symmetric_difference(s.union_all(surfaces)).area))
assert max(errors)<.05,max(errors)
Path('audit/index-checks.json').write_text(json.dumps({
 'positions':len(features),'max_roundtrip_error_m':round(float(err.max()),7),
 'pitched_roofs':len(errors),'max_roof_outline_difference_m2':round(max(errors),6)
},indent=2)+'\n')
