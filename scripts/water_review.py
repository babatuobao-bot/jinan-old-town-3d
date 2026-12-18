"""Offline production viewer. Compare captured pixels at fixed cameras."""
from pathlib import Path
from io import BytesIO
from hashlib import sha256
from tempfile import TemporaryDirectory
import json
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright

entry=Path('dist/offline.html').resolve()
names=json.loads(Path('audit/itineraries.json').read_text())['routes']['water']
report=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),errors=[],frames={},touch=False)
def viewer(browser,query,mobile=False):
 w,h=(390,844) if mobile else (1200,750)
 p=browser.new_page(viewport=dict(width=w,height=h),is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('console',lambda m:report['errors'].append(m.text[:400]) if m.type=='error' else None)
 p.on('request',lambda r:report['errors'].append(r.url) if r.url.startswith('http') else None)
 p.set_default_timeout(25000)
 p.goto(entry.as_uri()+'?park=water&'+query)
 p.locator('#loading').wait_for(state='detached')
 assert p.locator('#rail button').count()==len(names)
 assert not p.is_checked('#motion')
 return p
def frame(p):
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 assert p.locator('#city').evaluate('c=>!c.getContext("webgl2").isContextLost()')
 return Image.open(BytesIO(p.screenshot())).convert('RGB')
def difference(a,b):
 return round(sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3,4)
def scene(p,i):
 p.locator('#rail button').nth(i-1).evaluate('el=>el.click()')
 assert p.inner_text('#name')==names[i-1]
def choose(p,selector):
 p.locator(selector).evaluate('el=>el.click()')
with sync_playwright() as pw, TemporaryDirectory() as tmp:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 report['chrome']=b.version
 p=viewer(b,'clean')
 hero=[(6,0),(1,0),(4,1),(2,2)]
 for mode in range(3):
  choose(p,f'[data-time="{mode}"]')
  for i,name in enumerate(names,1):
   scene(p,i)
   image=frame(p)
   assert min(ImageStat.Stat(image).stddev)>5,(mode,i)
   if mode:
    old=Image.open(Path(tmp,f'{i}.png'))
    delta=difference(old,image)
    assert delta>3,(mode,i,delta)
   image.save(Path(tmp,f'{i}.png'))
   report['frames'].setdefault(name,[]).append(round(ImageStat.Stat(image.convert('L')).mean[0],1))
   if (i,mode) in hero:p.screenshot(path=Path(tmp,f'view{hero.index((i,mode))}.jpg'),quality=96)
  print('lighting',mode,len(names),flush=True)
 p.close()
 q=b.new_page(viewport=dict(width=1606,height=1006))
 html=Path(tmp,'index.html')
 html.write_text('<body style="margin:0;background:#152e2f;display:grid;grid-template-columns:800px 800px;gap:6px">'+
                 ''.join(f'<img width="800" height="500" src="view{n}.jpg">' for n in range(len(hero))))
 q.goto(html.as_uri())
 q.screenshot(path='audit/water-light.jpg',quality=95)
 q.close()
 p=viewer(b,'wind=0&stop=4')
 p.click('#lighting')
 assert p.get_attribute('[data-wind="0"]','aria-pressed')=='true'
 # Keep switched controls outside the frame sample.
 crop=(140,130,905,520)
 def read():return frame(p).crop(crop)
 still=read()
 p.click('[data-wind="2"]')
 report['wind_delta']=difference(still,read())
 assert report['wind_delta']>.1,report['wind_delta']
 p.check('#motion')
 a=read();p.wait_for_timeout(680)
 report['motion_delta']=difference(a,read())
 assert report['motion_delta']>.1
 p.uncheck('#motion')
 a=read();p.wait_for_timeout(530)
 report['paused_delta']=difference(a,read())
 assert report['paused_delta']<.01
 p.click('[data-time="0"]')
 p.click('#layers')
 p.uncheck('#green')
 report['vegetation_delta']=difference(a,read())
 assert report['vegetation_delta']>1
 p.check('#green')
 p.click('#layers')
 scene(p,6)
 before=read()
 p.click('#photo')
 p.wait_for_function("()=>document.querySelector('#render').naturalWidth>500")
 p.click('#compareMode');p.click('#compare [data-close]')
 report['restore_delta']=difference(before,read())
 assert report['restore_delta']<.15,report['restore_delta']
 p.close()
 p=viewer(b,'wind=2&m=1&stop=7',True)
 assert p.inner_text('#name')==names[6]
 p.tap('#lighting')
 assert p.get_attribute('[data-time="1"]','aria-checked')=='true'
 assert p.get_attribute('[data-wind="2"]','aria-pressed')=='true'
 for el in ['#times','#motion','#winds']:
  rect=p.locator(el).bounding_box()
  assert rect['x']>=0 and rect['x']+rect['width']<=390 and rect['y']+rect['height']<=844
 p.tap('[data-wind="1"]')
 p.screenshot(path='audit/water-phone.jpg',quality=92)
 p.tap('[data-time="2"]')
 p.tap('#parks');p.tap('#waterBanner')
 assert p.inner_text('#name')==names[0]
 p.emulate_media(reduced_motion='no-preference')
 p.wait_for_function("()=>document.querySelector('#motion').checked")
 report['touch']=True
 p.close()
 assert not report['errors'],report
 print(report,flush=True)
 Path('audit/water-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
