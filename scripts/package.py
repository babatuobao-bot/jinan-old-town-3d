"""Check local references and the scene in the delivered HTML, then package."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import base64, gzip, hashlib, json, re
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[1]
paths=[Path(p) for p in ['.gitattributes','.gitignore','LICENSE','NOTICE.md','README.md','审核记录.md','package.json','package-lock.json']]
for folder in ['audit','scripts','data','src','dist']:
 paths.extend(sorted(f for f in Path(folder).rglob('*') if f.is_file() and f.name!='.DS_Store' and '__pycache__' not in f.parts))
for f in paths:
 assert f.resolve().is_relative_to(root)
 if f.suffix=='.md':
  for href in re.findall(r'\]\(([^)]+)\)',f.read_text()):
   if not href.startswith(('https://','http://','#')):
    target=(f.parent/href.partition('#')[0]).resolve().relative_to(root)
    assert target in paths,(f,href)
html=Path('dist/offline.html').read_text()
assets=json.loads(re.search('<script[^>]+id="files"[^>]*>(.*?)</script>', html,re.S).group(1))
assert assets['outline']==json.loads(Path('data/old-town.geojson').read_text())
assert gzip.decompress(base64.b64decode(assets['scene']))==Path('data/scene.json').read_bytes()
assert all(base64.b64decode(photo['source'])==Path('data/photos',key+'.jpg').read_bytes() for key,photo in assets['photos'].items())
assert len(assets['photos'])==len(list(Path('data/photos').glob('*.jpg'))) and len(re.findall('data-scene="',html))==36 and '@thumb' not in html
references=json.loads(Path('data/furong-ref/credits.json').read_text())
assert len(assets['furongRefs'])==len(references)==6
for item,src in zip(assets['furongRefs'],references):
 assert base64.b64decode(item.pop('source'))==Path('data/furong-ref',src['file']).read_bytes()
 assert item==src and src['author'] and src['licenseUrl'].startswith('https://creativecommons.org/')
digest=hashlib.sha256(Path('dist/offline.html').read_bytes()).hexdigest()
# Check that the hosted app is self-contained on the same origin and the
# online and offline builds ship the same data, program and photographs.
web=Path('dist/index.html').read_text()
manifest=json.loads(re.search('<script[^>]+id="files"[^>]*>(.*?)</script>', web,re.S).group(1))
onlineDigest=hashlib.sha256(web.encode()).hexdigest()
assert manifest['version']==assets['version']==json.loads(Path('package.json').read_text())['version']
assert manifest['outline']==assets['outline']
assert not any(k in web for k in ['@thumb','@preview','@apple','@icon','base64,'])
urls=set(re.findall(r'assets/[a-zA-Z0-9_-]+-[0-9a-f]{16}\.[a-z0-9]+',web))
assert urls=={str(f.relative_to('dist')) for f in paths if f.parent==Path('dist/assets')}
def local(key):return Path('dist',key).read_bytes()
for url in urls:
 assert hashlib.sha256(local(url)).hexdigest()[:16]==Path(url).stem[-16:],url
 if url.endswith('.js'):assert local(url).decode() in html
for name,item in manifest['core'].items():
 data=local(item['path'])
 assert len(data)==item['size']
 if name in ('scene','hill','rgb'):
  assert (gzip.decompress(data) if name=='hill' else data)==base64.b64decode(assets[name])
for key,photo in manifest['photos'].items():
 assert local(photo['source'])==base64.b64decode(assets['photos'][key]['source'])
for photo in manifest['furongRefs']:
 assert local(photo['source'])==Path('data/furong-ref',photo['file']).read_bytes()
for layer in manifest['street']['layers']:
 for kind in ('base','surface'):
  assert local(layer[kind])==Path('data/materials',layer['role']+'-'+kind+'.webp').read_bytes()
# The independent guide must still work with no renderer and no scene data.
guide=Path('dist/guide.html').read_bytes()
book=json.loads(re.search(r'id="guide">(.*?)</script>',guide.decode(),re.S).group(1))
assert book['version']==manifest['version']
frames=json.loads(Path('data/guide-frames.json').read_text())
extras=json.loads(Path('data/guide-views.json').read_text())
places=json.loads(Path('data/scene.json').read_text())['places']
assert len(frames)==len(places)
assert [row['name'] for row in book['rows'][:len(frames)]]==[p[0] for p in places]
assert [row['frame'] for row in book['rows'][:len(frames)]]==frames
images=set(frames)|set(extras.values())
assert images=={r['frame'] for r in book['rows']}=={f.name for f in Path('dist/guide').glob('*.jpg')}
for image in images:
 data=local('guide/'+image)
 assert hashlib.sha256(data).hexdigest()[:16]+'.jpg'==image and data.startswith(bytes.fromhex('ffd8')),image
tour=json.loads(Path('audit/mobile-tour.json').read_text())
assert tour['file_sha256']==digest and not tour['errors'] and tour['visits']==len(places)
mobile=json.loads(Path('audit/mobile-review.json').read_text())
assert mobile['file_sha256']==onlineDigest and mobile['guide_sha256']==hashlib.sha256(guide).hexdigest()
assert not mobile['errors'] and mobile['startup_requests_bytes']['total']<145000000
assert all(mobile[key] for key in ('context_loss','no_webgl','no_context','no_decompression','interrupted_boot','storage_disabled','restarted_browser','unrelated_link','reload_and_back','standalone','guide_search_and_return'))
print('Mobile recovery and guide verified',len(images),'images')
online=json.loads(Path('audit/online-review.json').read_text())
walk=json.loads(Path('audit/walk-culling.json').read_text())
assert online['file_sha256']==onlineDigest and not online['errors']
assert online['mobile']['detail_bytes']==0
assert all(online[k]['bytes']<3000000 for k in ['desktop','mobile'])
assert walk['current']['file_sha256']==digest and not walk['errors']
print('Online build verified',len(urls),'assets',onlineDigest)
library=json.loads(Path('data/materials/credits.json').read_text())
assert assets['materials']['size']==library['resolution']
assert len(assets['materials']['layers'])==len(library['specs'])==9
for layer,spec in zip(assets['materials']['layers'],library['specs']):
 assert layer['role']==spec['role'] and layer['metres']==spec['metres']
 for kind in ('base','surface'):
  assert base64.b64decode(layer[kind])==Path('data/materials',spec['role']+'-'+kind+'.webp').read_bytes()
assert online['desktop']['thumbnails']==online['mobile']['thumbnails']==1
roof=json.loads(Path('audit/roof-heights.json').read_text())
assert roof['degenerate']==0 and 0<roof['facades']['gables']<=roof['vernacular']
for report in ('baihua-review','find-review','chart-review','nearby-review','explore-review','well-review','street-review','water-review','furong-pass','furong-review'):
 result=json.loads(Path('audit',report+'.json').read_text())
 assert result['file_sha256']==digest and not result['errors'],report
 if report=='find-review':
  assert result['widths']==[320,390,1280]
 if report=='baihua-review':
  scene=json.loads(Path('data/scene.json').read_text())
  names={p[0] for p,r in zip(scene['places'],scene['features']) if r.get('eastBank')}
  assert len(names)==22 and set(result['frames'])=={'full0','mobile0','mobile2'}
  assert all(len(run)==22 and set(run)==names for run in result['frames'].values())
 if report=='nearby-review':
  assert result['touch'] and result['history'] and result['map'] and result['walk'] and result['autoplay']
  assert len(result['names'])==9 and len(result['campus'])==20
 if report=='chart-review':
  assert len(result['layouts'])==5 and result['pinch'] and result['keyboard']
  assert len(result['gates'])==4
 if report=='explore-review':
  assert result['restore'] and result['history'] and result['inFlight']
  assert {(320,568),(375,812),(812,375),(1280,800)}.issubset(map(tuple,result['layouts']))
 if report=='well-review':
  wells=json.loads(Path('audit/itineraries.json').read_text())['routes']['wells']
  assert result['touch'] and result['restored'] and result['aliases']
  assert list(result['stations'])==wells
  assert all(s['references']>=1 and s['detail_change']>2 for s in result['stations'].values())
 if report=='street-review':
  assert result['touch'] and result['wet_changes']>=42
  assert set(result['frames'])==set(json.loads(Path('audit/street-sources.json').read_text()))
  assert all(v['restore_delta']<.16 and v['wet_delta']>.01 for v in result['frames'].values())
entries=json.loads(Path('audit/furong-directory.json').read_text())['entries']
assert result['directory_frames']==len(entries) and result['photo_pairs']==len(references)+1
assert Path('audit/furong-index.md').read_text().count('?walk=furong&front=')==len(entries)
counts=json.loads(Path('audit/core.json').read_text())
geometry=json.loads(Path('audit/geometry.json').read_text())
assert sum(counts['height'].values())==sum(counts['footprint'].values())==counts['total']
assert all(geometry['sources'][key]>=val for key,val in counts['height'].items())
assert sum(geometry['sources'].values())==json.loads(Path('audit/roof-heights.json').read_text())['buildings']
assert len(assets['parkThumbs'])==len(list(Path('data').glob('thumb*.jpg')))-36
for i,img in enumerate(assets['parkThumbs'],36):
 assert base64.b64decode(img)==Path('data',f'thumb{i}.jpg').read_bytes()
assert len(set(assets['parkThumbs']))==len(assets['parkThumbs'])
out=Path('济南古城三维漫游-完整项目.zip')
with TemporaryDirectory(dir=root) as folder:
 tmp=Path(folder)/out.name
 with ZipFile(tmp,'w',compression=ZIP_DEFLATED,compresslevel=7) as z:
  for f in paths:z.write(f,'jinan-old-town/'+str(f))
 with ZipFile(tmp) as z:
  assert z.testzip() is None
  for f in paths:assert z.read('jinan-old-town/'+str(f))==f.read_bytes()
 tmp.replace(out)
print('ZIP verified',len(paths),'files',out.stat().st_size,'bytes')
print('HTML SHA256',hashlib.sha256(Path('dist/offline.html').read_bytes()).hexdigest())
