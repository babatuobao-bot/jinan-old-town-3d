"""Generate local metric geometry. All polygon rings retain their holes."""
import subprocess
import json,math,random,re
from perimeter import boundary
from heritage import lowrise,historic_heights,street_doors
from collections import Counter
from pathlib import Path
import numpy as np
from PIL import Image
from pyproj import Transformer,Geod
import shapely as s
from shapely.geometry import shape,box,Point
from scipy.ndimage import maximum_filter
rng=random.Random(111)
origin=[117.0188,36.670]
project=Transformer.from_crs('EPSG:4326','+proj=aeqd +lon_0=117.0188 +lat_0=36.670 +datum=WGS84 +units=m',always_xy=True)
def xy(lon,lat):
 x,y=project.transform(lon,lat)
 return x,-y
def local(g,shift=(0,0)):
 return s.transform(g,lambda a:np.stack(xy(a[:,0],a[:,1]),axis=1)+shift)
def flat(line):return np.round(np.array(line.coords)[:,:2],2).ravel().tolist()
def poly(g):return [flat(r)[:-2] for r in (g.exterior,*g.interiors)]
def parts(g,kind='Polygon'):
 if g.is_empty:return
 if g.geom_type==kind:yield g
 elif hasattr(g,'geoms'):
  for m in g.geoms:yield from parts(m,kind)
def polygons(g):
 return [poly(p) for p in parts(g) if p.area>0.4]
def number(p,k,default):
 m=re.match(r'[0-9.]+',str(p.get(k,'')))
 return float(m.group()) if m else default
osm=json.load(open('data/osm.geojson'))
bounds=box(*xy(116.999,36.683),*xy(117.034,36.654))
city=dict(bounds=[round(i,3) for i in bounds.bounds],origin=origin,roads=[],parks=[],walls=[],piers=[],paving=[],buildings=[],trees=[],landmarks={},springs=[])
city["navigationRing"]=boundary(osm,local,project)
landmarks=[]
for id,lon,lat,angle,regions in [
 ('chaoran',117.0259082,36.6748106,math.pi/2+.102,[(-36,-25,36,34),(-52,21,50,57)]),
 ('lixia',117.020268,36.674199,.2,[(-6.3,-6.3,6.3,6.3)]),
 ('dacheng',117.0170150964,36.6705837943,.2821,[(-20.5,-9.8,20.5,10),(-13.6,9,13.6,25)]),
 ('wangfu',117.01763,36.66730,math.pi/2+.096,[(-11.5,-2.45,11.5,2.45)]),
 ('jiefang',117.0277307,36.6627432,.076,[(-28,-25.2,19.4,25.2)])]:
 x,z=xy(lon,lat)
 city['landmarks'][id]=[x,z,angle]
 for region in regions:
  landmarks.append(s.affinity.translate(s.affinity.rotate(box(*region),-angle,origin=(0,0),use_radians=True),x,z))
from paths import export_crossings
export_crossings(osm,local)
sites=json.loads(subprocess.check_output(['node','--input-type=module','-e',
 "import {sites} from './src/sites.js';console.log(JSON.stringify(sites))"]))
replace={'way/558231760','way/931219706','way/603453278'}
customBridges={i for site in sites.values() for i in site.get('axis',[])}
ponds=[];inner_wells=[]
for key,site in sites.items():
 x,z,angle=(site[k] for k in ('x','z','angle'))
 city['landmarks'][key]=[x,z,angle]
 def world(g):return s.affinity.translate(s.affinity.rotate(g,-angle,origin=(0,0),use_radians=True),x,z)
 landmarks.extend(world(box(*r)) for r in site['regions'])
 if site.get('court'):inner_wells.append(s.Point(x,z).buffer(2.65,quad_segs=1).envelope)
 if 'water' in site:ponds.append(world(s.Polygon(site['water'])))
 replace.update('way/'+str(i) for i in site.get('remove',[]))
# Bespoke ensembles built directly in projected metres, including annexes
# from secondary footprint sources. Exclude their generic massing as well.
# OSM wall lines at these three springs mark low submerged stone
# enclosures. Keep the individual rocks from fountains.js, not a 2.2 m wall.
replace.update({'way/603453273','way/603453275','way/603453279'})
replace.update({'way/667080359','way/667080362'})
landmarks.extend(box(*r) for r in [
 (-729,945,-707,982), # Li Qingzhao Memorial
 (114,-489,144,-477),(105,-463,115,-455),(140,-459,149,-447),(122,-498,132,-490)
])
land=s.union_all(landmarks)
courtyards=s.union_all(inner_wells)
dormitory=None
water=ponds;river=[];streets=[];streetAxes=[];build=[];parks=[]
widths=dict(footway=1.85,path=1.5,steps=2.5,pedestrian=4.2,service=3.6,residential=5.4,living_street=3,cycleway=2.2,unclassified=5,tertiary=10,primary=18,secondary=13,trunk=20,trunk_link=6,primary_link=6,secondary_link=6)
for f in osm['features']:
 p=f['properties'];g=local(shape(f['geometry']))
 if g.is_empty or not bounds.intersects(g):continue
 if f['id'] in replace:continue
 if f['id']=='way/443816415':kuanhou=g
 if f['id']=='way/40190304':furong=g
 if f['id']=='way/591478174':city['paving'].extend(polygons(g))
 if p.get('location')=='underground' or (p.get('building') and str(p.get('layer','')).startswith('-')):continue
 if f.get('id')=='way/571698833':dormitory=g
 if p.get('natural')=='spring' and g.geom_type=='Point' and p.get('name'):
  city['springs'].append([p['name'],round(g.x,2),round(g.y,2)])
 if p.get('building') not in (None,'no','ruins','roof','construction') and g.area>0:
  for b in parts(g):build.append((b,number(p,'height',None) or number(p,'building:levels',0)*3.1,p.get('building'),p.get('name'),'osm'))
  continue
 g=g.intersection(bounds).simplify(.28)
 if p.get('barrier') in ('wall','city_wall','fence'):
  for line in parts(g,'LineString'):
   fence=p.get('barrier')=='fence'
   city['walls'].append([flat(line),number(p,'height',1.1 if fence else 2.2),int(fence)])
 if p.get('man_made')=='pier':
  city['piers'].extend(polygons(g if g.area else g.buffer(1.2)))
 if p.get('natural')=='water' or p.get('waterway')=='riverbank':
  water.extend(parts(g)); continue
 if p.get('waterway') in ['stream','canal','river'] and not p.get('tunnel'):
  river.append(g.buffer(number(p,'width',2.2)/2,quad_segs=2));continue
 if p.get('leisure') in ('park','garden','common') or p.get('landuse') in ('grass','flowerbed','recreation_ground') or p.get('natural')=='wood':
  city['parks'].extend(polygons(g)); parks.append(g)
 road=p.get('highway')
 if road not in widths or p.get('tunnel') or str(p.get('layer','')).startswith('-'):continue
 if g.area>0:city['paving'].extend(polygons(g));continue
 w=min(35,number(p,'width',number(p,'lanes',0)*3.35 or (widths[road]*(.57 if p.get('oneway')=='yes' and widths[road]>10 else 1))))
 if p.get('name')=='金菊巷':w=1.8 # Tourism Commission mean width, audit/districts.md
 typ=0 if road in ('path','footway','steps','cycleway') else 1 if road in ('pedestrian','living_street') else (3 if w>8 else 2)
 for line in parts(g,'LineString'):
  if line.length<0.5:continue
  city['roads'].append([typ,round(w,2),int(p.get('bridge')=='yes' and p['osm_id'] not in customBridges),flat(line),p['osm_id']])
  streets.append(line.buffer(w*.48,quad_segs=2))
  if w>2:streetAxes.append(line.buffer(w*.24,quad_segs=2))
# Preserve sub-metre well openings. Applying the lake simplification and
# filtering to these rings used to remove even the entire water surface.
wet=s.union_all(water+river,grid_size=.01)
lake=s.MultiPolygon([p if p.area<40 else p.simplify(.17) for p in parts(wet)])
city['water']=[poly(p) for p in parts(lake) if p.area>.012]
scene_water=lake.buffer(.22,quad_segs=1)
natural=s.union_all(parks)
for shape_ in [lake,scene_water,natural,land]:s.prepare(shape_)
for filename,shift in [('overture',(0,0)),('cmab',(-6,-3))]:
 for wkt,h,c in json.load(open('data/'+filename+'.json')):
  for g in parts(s.make_valid(local(s.from_wkt(wkt),shift))):
   build.append((g,h,c,'',filename))
# The CMAB polygon touches the west wall of the Wangfu house and merges
# buildings in two yards. Replace it with separate approximate ancillary
# volumes from the municipal protection sheet, using the house as a scale.
wx,wz,wa=city['landmarks']['wangfu']
def annex(u,v,w,d):
 rect=box(u-w/2,v-d/2,u+w/2,v+d/2)
 return s.affinity.translate(s.affinity.rotate(rect,-wa,origin=(0,0),use_radians=True),wx,wz)
yard=annex(0,-9,26,16)
build=[row for row in build if not (row[4]=='cmab' and row[0].intersection(yard).area>110)]
for u,v,w,d,h in [(8.4,-11,4.8,14,4.3),(-5.2,-7.6,10.9,6.4,4.5),(-4.2,-13.5,13,2.7,3.8),
                  (-14.0,.35,4.6,5.6,5.5),(15.8,-.75,7.8,5.6,4.2),
                  (14.2,-10,3.6,11.8,4.5),(13.8,12.9,4.1,9,4.7)]:
 build.insert(0,(annex(u,v,w,d),h,'house','','sheet'))
cm=[b for b in build if b[4]=='cmab']
cmTree=s.STRtree([b[0] for b in cm])
axes=s.STRtree(streetAxes)
# The new shop rows follow way 40190304. Leave 3 m either side of the
# centre line plus space behind the counters. The older massing sources
# sometimes protrude as far as the middle of the pedestrian paving.
shop_strip=furong.buffer(4.25,cap_style='flat')
s.prepare(shop_strip)
# Keep a single footprint wherever the sources overlap. Heights stay traceable.
accepted=[];cover={};counts=Counter();skips=Counter()
def keys(g):
 a,b,c,d=[math.floor(x/80) for x in g.bounds]
 return [(i,j) for i in range(a,c+1) for j in range(b,d+1)]
for g,h,c,name,src in build:
 if not bounds.contains(g.centroid) or g.area<10:continue
 # The 17 m estimated block on the west end of the Five Dragon Wall
 # conflicts with the photographed hedge and the wall itself.
 if src=='cmab' and g.contains(Point(-940.24,626.16)):continue
 g=g.simplify(.58)
 if g.area<10:continue
 if land.intersects(g) and land.intersection(g).area>g.area*.1:skips['landmark']+=1;continue
 cut=[]
 if land.intersects(g):cut.append(land)
 if scene_water.intersects(g):cut.append(scene_water)
 if courtyards.intersects(g):cut.append(courtyards)
 if shop_strip.intersects(g):cut.append(shop_strip)
 if src!='osm':
  for i in axes.query(g,predicate='intersects'):cut.append(streetAxes[i])
 overlaps={i for k in keys(g) for i in cover.get(k,[])}
 if any(g.intersection(accepted[i]).area>min(g.area,accepted[i].area)*.2 for i in overlaps if g.intersects(accepted[i])):
  skips['duplicate']+=1; continue
 cut.extend(accepted[i] for i in overlaps if g.intersects(accepted[i]))
 if cut:
  clipped=max(parts(g.difference(s.union_all(cut))),key=lambda p:p.area,default=None)
  if clipped is None or clipped.area<max(g.area*.67,10):skips['clipped']+=1;continue
  g=clipped
 center=g.centroid
 ht=src if h else None
 if not h:
  # Reject height transfer from a different-sized building (e.g. a large
  # block spanning several traditional courtyard buildings).
  scores=[]
  for i in cmTree.query(g,predicate='intersects'):
   area=cm[i][0].intersection(g).area
   if area>=.42*g.area:
    scores.append((area/(g.area+cm[i][0].area-area),cm[i][1]))
  if scores and max(scores)[0]>.28:h=max(scores)[1];ht='cmab'
 x,z=center.coords[0]
 old=(-435<x<240 and -205<z<495) or (-150<x<690 and 490<z<815)
 trad=natural.contains(center) or (old and g.area<450 and c not in ('apartments','commercial','hotel')) or bool(name and re.search('亭$|寺$|文庙|祠$|殿$|阁$|汇波楼',name))
 if ht=='cmab' and trad and (g.area<110 and h>11 or g.area<270 and h>18):
  h=None;skips['small height outlier']+=1
 if not h:
  h=(6 if g.area>100 else 4.8) if trad else (17 if c=='apartments' else 7 if g.area<210 else 12 if g.area<720 else 21)
  ht='type'
 if ht=='type' and src=='osm' and g.contains(Point(-124,543)):
  # This unlabelled footprint behind the shops had inherited the 21 m default.
  h=8.6;ht='district';trad=True
 if src=='sheet':trad=True
 if (ht in ('type','cmab') and c=='apartments' and dormitory is not None
     and dormitory.contains(center)):
  # Mixed 5-6 storey blocks in this residential complex. No per-entrance
  # survey. A single 5.5-storey estimate avoids assigning a listing to a block.
  h=16.5;ht='estate';name='贡院墙根街宿舍'
 if name in historic_heights:
  h=historic_heights[name];ht='reported';trad=True
 elif (ht in ('type','cmab') and lowrise.contains(center) and g.area<475 and
       c not in ('apartments','commercial','hotel','church','office','retail') and
       not (name and re.search('宿舍|大厦|酒店|公寓|教堂',name))):
  # Only replace large estimates on small buildings inside a low-rise core.
  # Retain OSM attributes and all explicit individual descriptions.
  if h>9:
   h=(4.8 if g.area<110 else 7.2);ht='district'
  trad=True
 # An Overture outline joins multiple courts behind the canal. At 21 m
 # this default extrusion obscures the historic church in the 2011 view.
 if src=='overture' and ht=='type' and g.contains(Point(-12,32)):
  h=5.8;ht='district';trad=True
 if name=='汇波楼':h=16;ht='type'
 if c=='apartments' or h>25 or g.area>2000:trad=False
 style=1 if trad else 3 if h>70 or c in ('commercial','hotel','Business','retail','office') else 2 if h>11 else 0
 district=''
 if kuanhou.contains(center) and src=='osm' and (name or g.area<2200):
  style=1;district='kuanhou'
  if ht!='osm':
   h={'浙闽会馆':9.4,'大戏台':10.5,'舜帝庙':7.2,'金家大院':6.2}.get(name,11.8 if g.area>1000 else 9.2)
   ht='district'
 elif g.distance(furong)<5 and g.area<1000 and z<597:
  style=1;district='furong'
  if ht in ('type','cmab','district'):h=8.6 if g.area>140 else 5.4;ht='district'
 # Approximate the open courts, preserving the recorded outer perimeter.
 if district=='kuanhou' and name in ('金家大院','浙闽会馆'):
  court=g.buffer(-min(8,5.1 if name=='金家大院' else 8),join_style=2)
  if court.area>30:g=g.difference(court)
 if h<2:h=3;ht='type'
 for k in keys(g):cover.setdefault(k,[]).append(len(accepted))
 accepted.append(g)
 city['buildings'].append([poly(g),round(h,2),style,src,ht,name or '',district])
 counts[src+' polygons']+=1;counts[ht+' heights']+=1
from courtyards import rebuild,hall_steps
yards,large_trees=rebuild(city,accepted,poly,parts,land,scene_water,hall_steps(sites['pearlhall']),build)
counts=Counter(v[3]+' polygons' for v in city['buildings'])
counts.update(v[4]+' heights' for v in city['buildings'])
print(counts,skips,flush=True)
# Tree positions from canopy maxima, masked against open lanes, buildings, and water.
chm=np.asarray(Image.open('data/imagery-canopy.png')).astype(float)
ndvi=np.asarray(Image.open('data/imagery-ndvi.png').resize((chm.shape[1],chm.shape[0]),Image.Resampling.BILINEAR))/255.
field=chm+np.random.default_rng(5).random(chm.shape)*2
iy,ix=np.where((chm>=4)&(ndvi>.205)&(maximum_filter(field,5)==field))
tx,tz=xy(116.999+(ix+.5)/chm.shape[1]*.035,36.683-(iy+.5)/chm.shape[0]*.029)
points=s.points(tx,tz)
valid=~s.contains_xy(land.buffer(1.7),tx,tz)&~s.contains_xy(scene_water,tx,tz)
for group,dist in [(accepted,.88),(streets,.12)]:
 tr=s.STRtree(group);a,b=tr.query(points,predicate='dwithin',distance=dist); valid[a]=False
# No tree trunks through the new counters, including unobserved infills.
valid &= ~s.contains_xy(furong.buffer(6.25,cap_style='flat'),tx,tz)
used=set()
for i in np.argsort(-field[iy,ix]):
 if not valid[i]:continue
 x,z=tx[i],tz[i]
 # Keep the entrance and the central path into Lixia Pavilion open.
 if (120<x<121.4 and -438.4<z<-435.8) or (123<x<125.4 and -446.2<z<-443.8):continue
 k=(int(x//5),int(z//5))
 if k in used:continue
 used.add(k)
 city['trees'].append([round(x,1),round(z,1),int(chm[iy[i],ix[i]])])
blocks_index=s.STRtree(accepted)
for _,x,z,h in large_trees:
 assert not blocks_index.query(Point(x,z),predicate='dwithin',distance=.88).size
 assert min(math.hypot(x-X,z-Z) for X,Z,_ in city['trees'])>4.5
 city['trees'].append([x,z,h])
yards['trees']=len(large_trees)
Path('audit/courtyards.json').write_text(json.dumps(yards,indent=2)+'\n')
print('trees',len(city['trees']))
report=dict(counts=counts,omissions=skips,area_water_m2=round(lake.area),trees=len(city['trees']),roads=len(city['roads']),osm_date=osm['timestamp'])
from places import catalogue,roofs
roofs(city)
catalogue(osm,local,city,sites,project)
from districts import fieldwork
fieldwork(city,osm,local,sites,accepted,lake,land,parts,polygons)
# Broad vernacular cues only. Never replace named, traced or street-specific roofs.
city['vernacular']=[i for i,g in enumerate(accepted)
                    for _,h,style,src,_,name,district in [city['buildings'][i]]
                    if i not in city['roofs'] and style==1 and h<=9 and g.area<475 and src!='sheet' and
                    not (name or district) and (lowrise.contains(g.centroid) or i in yards['reviewed'])]
city['doorways']=list(street_doors(city,accepted,lake))
from parkland import gardens
gardens(city,osm,local,lake,accepted,land,parts,polygons)
from cameras import frame
frame(city,accepted,sites)
from baihua import east_bank
east_bank(city)
from ledger import report as write_report
write_report(city)
Path('data/scene.json').write_text(json.dumps(city,ensure_ascii=False,separators=(',',':')))
Path('audit/data.json').write_text(json.dumps(report,indent=2))
print(report)
