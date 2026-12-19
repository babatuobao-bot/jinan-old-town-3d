"""Fit local planning references, repair footway conflicts, then insert courtyard wings.
The restored volumes are hypotheses. No planning rasters ship with the viewer.
"""
from collections import Counter
from pathlib import Path
import json, math
import numpy as np
import shapely as s

def register(plate,city):
 # Road vertices in the displayed scene, not independent survey controls.
 matches={(r[-1],x,z) for r in city['roads'] for x,z in zip(r[3][::2],r[3][1::2])}
 for u,v,x,z,ways in plate['controls']:
  assert any((w,x,z) in matches for w in ways),(x,z,ways)
 m=np.array([row[:4] for row in plate['controls']])
 a=np.c_[m[:,:2],np.ones(len(m))]
 fitted=np.linalg.lstsq(a,m[:,2:],rcond=None)[0]
 residual=np.linalg.norm(a@fitted-m[:,2:],axis=1)
 leverage=(a@np.linalg.pinv(a)).diagonal()
 def rms(d):return round(float(np.mean(d**2)**.5),3)
 return dict(points=len(m),affine=fitted.tolist(),fit_m=rms(residual),max_m=round(float(max(residual)),3),
             leave_one_out_m=rms(residual/(1-leverage)))

def hall_steps(site):
 # Same local transform as the entrance in retail.js, including the towers.
 (a,b),(u,v)=site['stepAxis']
 group=s.union_all([s.box(-18.5,-.07,10.5,7.81),s.box(-22.2,-1,14.2,4.96)]).buffer(.18)
 return s.affinity.translate(s.affinity.rotate(group,math.atan2(v-b,u-a),origin=(0,0),use_radians=True),
                             site['x']+(a+u)/2,site['z']+(b+v)/2)

def rebuild(city,blocks,poly,parts,land,water,steps,build):
 source=Path('data/courtyards.json')
 data=json.loads(source.read_text())
 report={'registration':{k:register(data[k],city) for k in 'JFN'}}
 records=city['buildings']
 def match(x,z,area,src):
  hits=[i for i,b in enumerate(blocks) if records[i][3]==src and abs(b.area-area)<1 and b.centroid.distance(s.Point(x,z))<1]
  assert len(hits)==1,(x,z,hits)
  return hits[0]
 # Original unlabelled composite footprints span multiple courts and alleys.
 replace=[match(x,z,a,'overture') for x,z,a in [(-547,313,1312.5),(-562,347,503.1),(-188,182,826.1)]]
 report['old_groups']=[dict(id=i,area_m2=round(blocks[i].area,2),height_m=records[i][1]) for i in replace]
 # Exclude mapped passages in OSM buildings. Only adjust the secondary
 # outlines crossed by open, narrow footways in the navigation boundary.
 roads=[s.LineString(np.reshape(r,(-1,2))) for _,_,_,r,_ in city['roads']]
 index=s.STRtree(roads)
 ring=s.Polygon(np.reshape(city['navigationRing'],(-1,2)))
 paths=[];divisions=[]
 for i,g in enumerate(blocks):
  row=records[i]
  if row[3] not in ('cmab','overture') or not ring.contains(g.centroid):continue
  near=index.query(g,predicate='dwithin',distance=2)
  ways=[j for j in near if city['roads'][j][1]<=2 and not city['roads'][j][2]]
  cuts=[j for j in ways if roads[j].intersection(g.buffer(-.12)).length>.1]
  if not cuts:continue
  assert not row[5] and not row[6] and i not in replace
  clear=s.union_all([roads[j].buffer(city['roads'][j][1]/2+.18,quad_segs=2) for j in ways])
  keep=sorted([p for p in parts(g.difference(clear)) if p.area>=14 and p.buffer(-1.2).area>.3],key=lambda p:-p.area)
  assert keep,i
  paths.append(dict(id=i,source=row[3],ways=[city['roads'][j][-1] for j in cuts],
       length_m=round(sum(roads[j].intersection(g).length for j in cuts),3),retained_m2=[round(p.area,2) for p in keep]))
  blocks[i]=keep[0];row[0]=poly(keep[0])
  for p in keep[1:]:divisions.append((p,[poly(p),*row[1:]]))
 report['walkways']=paths
 for p,r in divisions:blocks.append(p);records.append(r)
 # One background footprint extends over the hall steps, short of the roof.
 overlaps=[]
 for i,g in enumerate(blocks):
  if not g.intersects(steps):continue
  p=max(parts(g.difference(steps)),key=lambda t:t.area)
  assert p.area/g.area>.67 and records[i][3]=='overture'
  overlaps.append(dict(id=i,removed_m2=round(g.area-p.area,2)))
  blocks[i]=p;records[i][0]=poly(p)
 report['steps']=overlaps
 # Church complex annexes and nearby low-rise parcels. Do not change named
 # buildings, explicit floor counts or known mixed-use apartment blocks.
 adjusted=[]
 for x,z,area,src,h in [(-611,308,1392.4,'osm',9),(-611,427,454.1,'osm',8.6),
                         (-590,429,67.7,'osm',7.2),(-556,441,287.2,'overture',6.4),
                         (-636,427,41.6,'cmab',4.8),(-567,451,62.5,'cmab',5.2),
                         (-456,415,138.5,'cmab',7.2)]:
  i=match(x,z,area,src)
  r=records[i]
  assert not r[5] and r[4] in ('type','cmab')
  adjusted.append(dict(id=i,from_m=r[1],to_m=h))
  r[1:3]=[h,1];r[4]='district'
 # Review only these unlabelled secondary outlines. Keep the original
 # height and matching area in the input so that a new extraction fails
 # explicitly instead of reusing a stale correction on a different building.
 report['heights']=adjusted
 review=[]
 for block in json.loads(Path('data/height-review.json').read_text()):
  i=match(block['cx'],block['cz'],block['area'],block['source'])
  r=records[i]
  assert not r[5] and not r[6] and r[4]==block['original_ht'] and r[1]==block['prior_h']
  if 'N07_35' in block:
   assert block['N04_heritage']>=50 and block['N04_modern_or_addition']<=15 and block['N07_35']>=55
   assert block['N04_min_margin']>12 and block['plan2018_min']>30
   h=round(3.36+min(1.89,.254*block['short']),2)
  else:
   assert block['prior_h']==39.95
   h=7.2
  assert block['new_h']==h
  review.append(i)
  r[1:3]=[h,1];r[4]='district'
 report['reviewed']=review
 # Check both footprint sources independently. These two layers often
 # overlap landmark reserves and cannot be used as entire extrusions.
 pair=[s.STRtree([g for g,*_,src in build if src==name]) for name in ('overture','cmab')]
 def covers(tree,g):
  return g.difference(s.union_all(tree.geometries[tree.query(g)])).area<.01
 # Store source classes separately from height provenance for inspection.
 types={'J':'westPlan','F':'eastPlan','JM':'westFit','FM':'eastFit','pair':'dual'}
 free=[i for i in replace]
 placed=[]
 for key,x,z,w,d,a in data['wings']:
  g=s.affinity.translate(s.affinity.rotate(s.box(-w/2,-d/2,w/2,d/2),-a,origin=(0,0)),x,z)
  if key=='pair':assert all(covers(t,g) for t in pair)
  if key.endswith('M'):
   overlap=g.intersection(s.union_all(pair[0].geometries[pair[0].query(g)]))
   assert overlap.area>.7*g.area
  assert not land.intersects(g) and not water.intersects(g)
  assert all(roads[j].distance(g)>city['roads'][j][1]/2+.34 for j in index.query(g,predicate='dwithin',distance=20))
  h=round(3.36+min(1.89,.254*min(w,d)),2)
  r=[poly(g),h,1,types[key],'district','','']
  if free:
   i=free.pop(0);records[i]=r;blocks[i]=g
  else:
   i=len(records);records.append(r);blocks.append(g)
  placed.append(i)
 assert not free
 tree=s.STRtree(blocks)
 for i in placed:
  assert set(tree.query(blocks[i],predicate='dwithin',distance=.5))=={i},i
 report['wings']=dict(groups=Counter(k for k,*_ in data['wings']),ids=placed,
                        area_m2=round(sum(blocks[i].area for i in placed),2))
 # These are inferred short screens joining corners, not cadastral boundaries.
 city['yardScreens']=data['screens']
 report['screens']=len(data['screens'])
 return report,data['trees']
