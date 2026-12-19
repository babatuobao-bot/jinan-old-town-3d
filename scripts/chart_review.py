"""Test the map against the offline artefact, including touch gestures and history."""
from pathlib import Path
from hashlib import sha256
from urllib.parse import parse_qs,urlsplit
import io,json
from PIL import Image,ImageStat
from playwright.sync_api import sync_playwright

entry=Path('dist/offline.html').resolve()
out=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),layouts=[],gates=[],errors=[])
def query(p):return parse_qs(urlsplit(p.url).fragment.lstrip('?'))
def check(p):
 p.wait_for_function("document.getElementById('chartLabels').childElementCount>0")
 p.wait_for_timeout(290)
 assert p.evaluate("""()=>{
  const rect=s=>document.querySelector(s).getBoundingClientRect()
  const buttons=[...document.querySelectorAll('#chartLabels button,#chartTools,#chartCredit')].map(b=>b.getBoundingClientRect())
  const space=rect('#chartFrame')
  return space.width>200&&space.height>120&&buttons.every((a,i)=>
    a.top>=space.top&&a.bottom<=space.bottom&&a.left>=space.left&&a.right<=space.right&&
    !buttons.slice(i+1).some(b=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))
 }""")
def shot(p,key):
 p.wait_for_timeout(240)
 image=p.screenshot(path='audit/'+key+'.jpg',quality=92)
 return Image.open(io.BytesIO(image))
def scale(p):
 return p.locator('#chartBase').evaluate("c=>c.toDataURL().slice(-6000)")
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 for touch in [False,True]:
  p=b.new_page(is_mobile=touch,has_touch=touch,reduced_motion='reduce',viewport=dict(width=375,height=812) if touch else dict(width=1280,height=800))
  p.on('pageerror',lambda e:out['errors'].append(str(e)))
  p.on('console',lambda e:out['errors'].append(e.text[:140]) if e.type=='error' else None)
  p.context.set_offline(True)
  p.on('request',lambda r:out['errors'].append(r.url) if r.url.startswith('http') else None)
  p.set_default_timeout(30000)
  p.goto(entry.as_uri());p.wait_for_selector('#loading',state='detached')
  press=p.tap if touch else p.click
  close=lambda:p.keyboard.press('Escape')
  press('#parks');press('#cityMap')
  sizes=[(320,568),(375,812),(812,375),(768,1024)] if touch else [(1280,800)]
  for w,h in sizes:
   p.set_viewport_size(dict(width=w,height=h));check(p)
   assert '/ 621' in p.inner_text('#chartInfo')
   if w==1280:shot(p,'visitor-map')
   if w==375:shot(p,'visitor-map-mobile')
   out['layouts'].append([w,h])
   print(w,h,'layout OK',flush=True)
  if touch:
   p.set_viewport_size(dict(width=375,height=812));check(p)
   session=p.context.new_cdp_session(p)
   def fingers(kind,pts):
    session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(pts)]))
   before=scale(p)
   fingers('touchStart',[(143,332),(220,351)])
   fingers('touchMove',[(82,251),(279,467)])
   fingers('touchEnd',[])
   check(p)
   assert before!=scale(p) and p.is_enabled('#chartMinus')
   out['pinch']=True
  else:
   before=scale(p);p.locator('#chartBase').focus()
   p.keyboard.press('Equal');p.keyboard.press('ArrowRight');check(p)
   assert before!=scale(p)
   out['keyboard']=True
  press('#chartFit');check(p)
  press('#chartNext');press('#chartHere');check(p)
  press('#chartPlus');check(p)
  press('#chartMinus')
  close()
  assert p.is_visible('#routes') and not p.is_visible('#chart')
  press('#waterBanner');press('#plus');p.wait_for_function("location.hash.includes('view=')")
  press('#stops');press('#stopsMap');check(p)
  assert '/ 10 ' in p.inner_text('#chartInfo')
  press('#chartNext')
  press('#chartGo')
  assert query(p)['park']==['water'] and query(p)['stop']==['2'],p.url
  press('#returnTour')
  assert 'view' in query(p) and query(p)['stop']==['1']
  saved=query(p)
  press('#explore');press('#resultsMap');check(p)
  assert '/ 8 ' in p.inner_text('#chartInfo')
  if touch:shot(p,'visitor-nearby')
  press('#chartLabels button[aria-pressed=false]')
  target=p.inner_text('#chartName')
  press('#chartGo')
  assert query(p)!=saved and not p.locator('dialog[open]').count()
  press('#returnTour');assert query(p)==saved,p.url
  press('#explore');p.fill('#query','n00place')
  assert p.is_disabled('#resultsMap')
  p.fill('#query','七桥风月');press('#resultsMap');check(p)
  assert '/ 2 ' in p.inner_text('#chartInfo')
  press('#chartNext');press('#chartGo')
  assert 'ref' in query(p),p.url
  p.go_back();assert query(p)==saved
  for id,name in [(44,'西城根街44号门楼'),(35,'鞭指巷35号门楼')]:
   press('#explore');p.fill('#query',str(id)+'号门楼');press('#resultsMap');check(p)
   assert p.inner_text('#chartName')==name and p.is_disabled('#chartNext')
   press('#chartGo')
   assert p.inner_text('#name')==name and query(p)['place']==[name]
   image=shot(p,'gate-'+str(id)+('-mobile' if touch else ''))
   # A wall directly in front of a mobile camera can still be non-black.
   # Check contrast on the middle half, away from both header and caption.
   w,h=image.size
   std=ImageStat.Stat(image.crop((w//4,h//4,3*w//4,2*h//3))).stddev
   assert max(std)>19,(name,std)
   press('#basis')
   if not p.locator('#sourcesPanel').evaluate('el=>el.open'):press('#sourcesPanel summary')
   assert p.is_visible('#evidenceText')
   assert '征求意见稿' in p.inner_text('#evidenceText') and p.locator('#citations a[href*="nrp.jinan.gov.cn"]').count()==2
   press('#evidence [data-close]');press('#returnTour');assert query(p)==saved
   out['gates'].append([w,name,round(max(std),1)])
  print('Map jumps and gates OK',touch,flush=True)
  p.close()
 b.close()
assert not out['errors'],out
Path('audit/chart-review.json').write_text(json.dumps(out,indent=2,ensure_ascii=False)+'\n')
