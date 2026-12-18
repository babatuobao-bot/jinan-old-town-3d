"""Project the OSM bridge axes without simplifying fitted bends."""
from pathlib import Path
import json,numpy as np
from shapely.geometry import shape

def export_crossings(osm,local):
 records={}
 for f in osm['features']:
  p=f['properties']
  if p.get('bridge')!='yes' or not p.get('name') or '桥' not in p['name']:continue
  if f['geometry']['type']!='LineString':continue
  key=p['name'].replace('解放路（青龙桥）','青龙桥').replace('南门大街（南门桥）','南门桥')
  if key in ('来鹤桥','起凤桥街'):continue # integral parts of other scenes
  line=local(shape(f['geometry']))
  records.setdefault(key,[]).append([p['osm_id'],np.round(np.array(line.coords),3).tolist()])
 Path('data/crossings.json').write_text(json.dumps(records,ensure_ascii=False,separators=(',',':'))+'\n')
