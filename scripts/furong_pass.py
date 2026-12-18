"""Walk all the way from Quancheng Road. Run against the built file offline."""
from pathlib import Path
from io import BytesIO
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright
import json, time
from hashlib import sha256
entry=Path('dist/offline.html').resolve()
out=dict(errors=[],samples=[],file_sha256=sha256(entry.read_bytes()).hexdigest())
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport={'width':1024,'height':640},reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:out['errors'].append(str(e)))
 p.on('console',lambda m:out['errors'].append(m.text[:300]) if m.type=='error' else None)
 p.on('request',lambda r:out['errors'].append(r.url) if r.url.startswith('http') else None)
 p.goto(entry.as_uri()+'?walk=furong')
 p.locator('#loading').wait_for(state='detached',timeout=30000)
 assert p.is_visible('#walkUI') and p.input_value('#walkSeek')=='-10'
 p.click('#walkAuto')
 last=-11
 for target in [-10,0,5,12,22,32,40,50,62,71,78,81,90,96,100,110,120,130,140,148,155,163,170,180,191,200,209,217,227,234,242,249,254,264,270,281,290,300,310,322,330,338,342,346]:
  p.wait_for_function("d=>+document.querySelector('#walkSeek').value>=d",arg=target,timeout=40000)
  if target==346:p.wait_for_function("()=>document.querySelector('#walkAuto').getAttribute('aria-pressed')==='false'")
  now=float(p.input_value('#walkSeek'))
  assert now>=target and now>=last and not out['errors'],(now,target,out['errors'])
  im=Image.open(BytesIO(p.screenshot(type='jpeg',quality=86)))
  dev=ImageStat.Stat(im.crop((95,96,917,480)).convert('L')).stddev[0]
  assert dev>4,(target,dev)
  out['samples'].append([now,round(dev,2)])
  print(target,now,round(dev,2),flush=True)
  last=now
 assert p.inner_text('#walkName')=='关帝庙山门'
 assert not p.locator('#city').evaluate("c=>c.getContext('webgl2').isContextLost()")
 p.screenshot(path='audit/furong-arrival.jpg',quality=93)
 assert sha256(entry.read_bytes()).hexdigest()==out['file_sha256']
 p.close();browser.close()
Path('audit/furong-pass.json').write_text(json.dumps(out,indent=2)+'\n')
