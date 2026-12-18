"""Build one geographic area of interest for navigation and data matching."""
from pathlib import Path
import json
import numpy as np
import shapely as s
from shapely.geometry.polygon import orient

# Signs orient each OSM segment to form a continuous walk, west to east
# via the southern moat, then back along the south side of Minghu North Rd.
MOAT = [-580886007,-1135328917,-1135328918,-31781499,-193052945,580886008]
NORTH = [-1135328929,-683692541,-217853195,-566266159,-566266149,
         -658496145,-658496142,-582958327,-217853196]
AREAS = ['way/40190301','way/40190302','way/591478174','relation/11872584','relation/5294364','way/537049271',
         'way/571558524','way/571558525','way/571558526','way/571558527']

def boundary(osm,local,projection):
 keys = set(AREAS) | {f'way/{abs(i)}' for i in MOAT+NORTH+[194568390]}
 features = {f['id']:local(s.geometry.shape(f['geometry']))
             for f in osm['features'] if f['id'] in keys}
 if keys != features.keys():
  raise ValueError('OSM boundary ways changed, recheck: '+str(keys-features.keys()))
 def chain(ids):
  out=[]
  for i in ids:
   vertices=list(features[f'way/{abs(i)}'].coords)[::1 if i>0 else -1]
   if out:
    assert np.linalg.norm(np.subtract(out[-1],vertices[0]))<.02,i
   out.extend(vertices[1:] if out else vertices)
  return out
 # Connect short gaps at the NE and NW corners, using Qisheng St at NW.
 base=s.Polygon(chain(MOAT)+chain(NORTH)+list(features['way/194568390'].coords))
 assert base.is_valid
 # Include both banks, the city-wall parks and Daming Lake's islands.
 extent=s.union_all([base]+[features[k] for k in AREAS])
 assert extent.geom_type=='Polygon'
 # Small margin for the walking path beside the edge and coordinate rounding.
 perimeter=s.Polygon(extent.exterior).buffer(2,quad_segs=2).simplify(.4)
 ring=np.round(np.array(perimeter.exterior.coords)[:-1],2)
 outline=s.Polygon(ring)
 assert outline.is_valid and outline.contains(extent)
 lon,lat=projection.transform(ring[:,0],-ring[:,1],direction='INVERSE')
 geographic=orient(s.Polygon(np.round(np.column_stack([lon,lat]),8)),sign=1)
 assert geographic.is_valid
 feature=dict(type='Feature',geometry=s.geometry.mapping(geographic),
   properties=dict(name='济南明府城、护城河、趵突泉、五龙潭及泉城广场游览范围',purpose='导航与覆盖核查，非法定界线',
    area_m2=round(outline.area,2),perimeter_m=round(outline.length,2),
    source='© OpenStreetMap contributors',license='https://opendatacommons.org/licenses/odbl/1-0/',
    osm_timestamp=osm['timestamp']))
 Path('data/old-town.geojson').write_text(json.dumps(
   dict(type='FeatureCollection',bbox=list(geographic.bounds),features=[feature]),
   ensure_ascii=False,indent=2)+'\n')
 return ring.ravel().tolist()
