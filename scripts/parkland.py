"""Cut paths and planted verges to the four OSM park boundaries, in metres."""
from pathlib import Path
import json
from collections import Counter
import numpy as np
import shapely as s

AREAS={'baotu':['way/40190301'],'wulong':['way/40190302'],'lake':['relation/5294364'],
       'moat':['way/'+str(i) for i in range(571558524,571558528)]}

def gardens(city,osm,local,water,buildings,land,parts,polygons):
 ids={i for keys in AREAS.values() for i in keys}
 shapes={f['id']:local(s.geometry.shape(f['geometry'])) for f in osm['features'] if f['id'] in ids}
 # Map lines are centrelines. Merge their junctions before laying a continuous
 # border. Leave the custom terraces, bridges and roof footprints untouched.
 paths=[];streets=[]
 for kind,width,bridge,pts,_ in city['roads']:
  if bridge:continue
  line=s.LineString(np.reshape(pts,(-1,2)))
  if kind>1 or width>6:streets.append(line.buffer(width*.49,quad_segs=2))
  else:paths.append(line.buffer(width*.48,quad_segs=3,cap_style='flat'))
 walk=s.union_all(paths,grid_size=.01)
 curbs=s.union_all(streets,grid_size=.01)
 union=s.union_all(buildings,grid_size=.01)
 courts=s.union_all([s.Polygon(np.reshape(p[0],(-1,2)),[np.reshape(r,(-1,2)) for r in p[1:]]) for p in city['courts']])
 protected=land.union(union).union(courts)
 ring=s.Polygon(np.reshape(city['navigationRing'],(-1,2)))
 report={};city['parkPaths']=[];city['verge']=[]
 for key,names in AREAS.items():
  outline=s.union_all([shapes[n] for n in names]).intersection(ring)
  bed=outline.difference(water).difference(curbs).difference(protected)
  cut=walk.intersection(bed).simplify(.049)
  # Match the storage grid before serialising, including at narrow wedges.
  cut=s.set_precision(cut,.01)
  path=polygons(cut)
  city['parkPaths'].extend(path)
  rng=np.random.default_rng(721+len(path))
  margin=bed.difference(walk).buffer(-.43,quad_segs=2)
  s.prepare(margin)
  count=0
  for shape in parts(cut):
   if shape.area<9:continue
   edge=shape.exterior
   # Short clusters in open soil at the edge of paths, never across a path.
   for at in np.arange(.95,edge.length,6.8):
    if rng.random()>.57:continue
    for step in [0,.58,1.17]:
     a,b=np.array(edge.interpolate(at+step).coords[0]),np.array(edge.interpolate(at+step+.38).coords[0])
     if np.linalg.norm(b-a)<.31:continue
     for direction in (1,-1):
      x,z=a+(b-a)[::-1]*[2.36,-2.36]*direction
      if not s.contains_xy(margin,x,z):continue
      city['verge'].append([round(float(x),2),round(float(z),2),round(float(rng.uniform(.52,1.12)),2)])
      count+=1
      break
  entries=[(p[0],f['kind']) for p,f in zip(city['places'],city['features']) if outline.covers(s.Point(*p[1:3]))]
  report[key]=dict(places_by_anchor=len(entries),methods=Counter(v for _,v in entries),
                   point_only=[n for n,v in entries if v=='地图定位'],outlines=names,path_polygons=len(path),plant_groups=count,
                   mapped_path_area_m2=round(sum(p.area for p in parts(cut) if p.area>.4),1))
 Path('audit/parkland.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
