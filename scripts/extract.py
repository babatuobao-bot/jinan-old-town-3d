"""Read regional research datasets without changing them. Only keep local footprints."""
import sqlite3, json, os
from pathlib import Path
import numpy as np
import shapely as s
import pyarrow.parquet as pq
limit=s.box(116.999,36.654,117.034,36.683)
s.prepare(limit)
def save(name,records):
 print(name,len(records),sum(bool(h) for g,h,c in records),sum(g.area*9.92e9 for g,h,c in records))
 with open('data/'+name+'.json','w') as f:
  json.dump([[s.to_wkt(g,rounding_precision=7),h,c] for g,h,c in records],f,ensure_ascii=False)
db=sqlite3.connect('file:../jinan-buildings/data/jinan-buildings.gpkg?mode=ro',uri=True)
found=[]
for b,h,c in db.execute('select geom, height_m, Function from buildings join rtree_buildings_geom on fid=id where maxx>116.999 and minx<117.034 and maxy>36.654 and miny<36.683'):
 g=s.from_wkb(b[8+[0,32,48,48,64][(b[3]>>1)&7]:])
 if limit.intersects(g):found.append((g,round(h,2) if h else None,c))
save('cmab',found)
file=os.environ.get('OVERTURE_JINAN')
if file:
 found=[]
 for batch in pq.ParquetFile(file).iter_batches(batch_size=90000):
  geo=s.from_wkb(batch.column('wkb').to_numpy(zero_copy_only=False),on_invalid='ignore')
  for i in np.flatnonzero(s.intersects(limit,geo)):
   floors=batch.column('num_floors')[i].as_py()
   found.append((geo[i],batch.column('height')[i].as_py() or (floors*3.1 if floors else None),batch.column('class')[i].as_py()))
 save('overture',found)
