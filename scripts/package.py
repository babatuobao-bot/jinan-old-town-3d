"""Check local references and the scene in the delivered HTML, then package."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import base64, gzip, hashlib, json, re
from tempfile import TemporaryDirectory
root=Path(__file__).resolve().parents[1]
paths=[Path(p) for p in ['.gitignore','LICENSE','NOTICE.md','README.md','审核记录.md','package.json','package-lock.json']]
for folder in ['audit','scripts','data','src','dist']:
 paths.extend(sorted(f for f in Path(folder).rglob('*') if f.is_file() and f.name!='.DS_Store' and '__pycache__' not in f.parts))
for f in paths:
 assert f.resolve().is_relative_to(root)
 if f.suffix=='.md':
  for href in re.findall(r'\]\(([^)]+)\)',f.read_text()):
   if not href.startswith(('https://','http://','#')):
    target=(f.parent/href).resolve().relative_to(root)
    assert target in paths,(f,href)
html=Path('dist/index.html').read_text()
assets=json.loads(re.search('<script[^>]+id="files"[^>]*>(.*?)</script>', html,re.S).group(1))
assert assets['outline']==json.loads(Path('data/old-town.geojson').read_text())
assert gzip.decompress(base64.b64decode(assets['scene']))==Path('data/scene.json').read_bytes()
assert all(base64.b64decode(photo['source'])==Path('data/photos',key+'.jpg').read_bytes() for key,photo in assets['photos'].items())
assert len(assets['photos'])==len(list(Path('data/photos').glob('*.jpg'))) and len(re.findall('data-scene="',html))==36 and '@thumb' not in html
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
print('HTML SHA256',hashlib.sha256(Path('dist/index.html').read_bytes()).hexdigest())
