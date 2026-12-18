"""Reconcile the old register against the rendered scene and its six methods."""
from collections import Counter
from pathlib import Path
import csv,json,math
def report(city):
 base=json.loads(Path('data/registry.json').read_text())
 register={(row[0],row[3]):(i,row) for i,row in enumerate(base)}
 keys=[(p[0],p[3]) for p in city['places']]
 assert Counter(keys)==Counter(register.keys()),set(keys)^register.keys()
 original=json.loads(Path('data/places.geojson').read_text())
 count=Counter();byclass={};photos=Counter();links=set()
 with open('audit/coverage.csv','w',newline='',encoding='utf-8-sig') as out:
  w=csv.writer(out,lineterminator='\n')
  w.writerow(['截图序号','原索引','名称','分类','建模方式','原记录','现记录','东向米','南向米','锚点调整米','说明与限制','图集序号','实拍参考','其他来源'])
  for i,(p,f,point) in enumerate(zip(city['places'],city['features'],original['features']),1):
   n,x,z,c,k,*_=p
   idx,old=register[n,c]
   delta=round(math.hypot(x-old[1],z-old[2]),2)
   a=f.get('photos',[]);b=f.get('sources',[])
   assert all(isinstance(url,str) and url.startswith(('http://','https://')) for url in a+b),(n,a,b)
   links.update(a)
   kind=f['kind'];count[kind]+=1;byclass.setdefault(c,Counter())[kind]+=1
   if a:photos[kind]+=1
   num=f['plate']+1 if 'plate' in f else ''
   point['properties'].update(method=kind,original=old[-1],photoReferences=a,references=b,limitations=f['detail'],frame=i,shiftMetres=delta)
   if num:point['properties']['photoOrdinal']=num
   w.writerow([i,idx,n,c,kind,old[-1],k,x,z,delta,f['detail'],num,' '.join(a),' '.join(b)])
   f['original']=old[-1]
   if delta>=1:f['offset']=delta
 Path('data/places.geojson').write_text(json.dumps(original,ensure_ascii=False,indent=2)+'\n')
 fields=['lanes','courts','fronts','fixtures','shrubs','lotusBeds','roofs']
 summary=dict(total=sum(count.values()),categories=Counter(c for n,c in keys),models=count['独立模型'],
  baseline_models=sum(p[-1].startswith('model/') for p in base),methods=count,with_photo_references=sum(photos.values()),
  photo_references_by_method=photos,unique_photo_links=len(links),categories_by_method=byclass,
  layers={key:len(city[key]) for key in fields})
 assert len(city['landmarks'])==summary['models']
 Path('audit/places.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n')
