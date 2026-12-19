"""Check the station grid, progressive disclosure and camera history on the built viewer."""
from hashlib import sha256
from pathlib import Path
from urllib.parse import parse_qs,urlsplit
from playwright.sync_api import sync_playwright
import json

entry=Path('dist/offline.html').resolve()
result=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),layouts=[],errors=[])
def params(p):
 return parse_qs(urlsplit(p.url).fragment.lstrip('?'))
def capture(p,name):
 p.wait_for_timeout(240)
 p.screenshot(path='audit/explore-'+name+'.jpg',quality=91)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 for touch in [False,True]:
  p=b.new_page(is_mobile=touch,has_touch=touch,reduced_motion='reduce')
  p.on('pageerror',lambda e:result['errors'].append(str(e)))
  p.context.set_offline(True)
  p.set_default_timeout(15000)
  p.goto(entry.as_uri())
  p.wait_for_selector('#loading',state='detached',timeout=30000)
  press=p.tap if touch else p.click
  for w,h in ([(320,568),(375,812),(812,375),(768,1024)] if touch else [(1280,800)]):
   p.set_viewport_size({'width':w,'height':h})
   press('#home')
   assert p.is_hidden('#rail') and p.is_hidden('#choices') and p.is_hidden('#overview')
   assert p.locator('nav>button:visible').count()==4
   assert p.evaluate("""()=>{
    const boxes=['#home','nav','aside','.caption','.destinations','footer'].map(s=>document.querySelector(s).getBoundingClientRect())
    return boxes.every((a,i)=>a.left>=0&&a.top>=0&&a.right<=innerWidth+.1&&a.bottom<=innerHeight+.1&&
     !boxes.slice(i+1).some(b=>a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom))
   }"""),(w,h)
   press('#stops')
   assert p.locator('#rail button').count()==36
   assert p.evaluate("""()=>{
    const r=document.querySelector('#rail'),tiles=[...r.children].map(b=>b.getBoundingClientRect())
    return r.scrollHeight>r.clientHeight&&r.scrollWidth<=r.clientWidth+1&&
     tiles.every((a,i)=>a.width>65&&a.height>48&&!tiles.slice(i+1).some(b=>
       a.right>b.left&&a.left<b.right&&a.bottom>b.top&&a.top<b.bottom))
   }"""),(w,h)
   if w==375:capture(p,'stations')
   press('#rail [data-scene="4"]')
   assert p.inner_text('#name')=='解放阁'
   press('#parks')
   if w==375:capture(p,'routes')
   press('#toSearch')
   assert p.locator('#places button').count()==8 and p.is_hidden('#filterBox')
   if w==375:capture(p,'nearby')
   press('#filtersToggle')
   if w==812:capture(p,'landscape')
   press('#categories button:text-is("名泉")')
   assert '144' in p.inner_text('#total') and p.locator('#places button').count()==24
   press('#filtersToggle')
   press('#loadMore')
   assert p.locator('#places button').count()==48
   press('#toRoutes')
   press('#panorama')
   assert p.inner_text('#name')=='古城全景'
   press('#nextStop')
   assert p.inner_text('#name')=='超然楼'
   result['layouts'].append([w,h])
   print('Layout',w,h,flush=True)
  if not touch:
   p.emulate_media(reduced_motion='no-preference')
   press('#nextStop');press('#parks')
   assert p.inner_text('#name')=='大明湖'
   press('#waterBanner')
   press('#explore')
   assert p.inner_text('#name')=='湖畔夏荷'
   p.keyboard.press('Escape')
   press('#plus')
   p.wait_for_function("location.hash.includes('view=')")
   saved=params(p)
   p.keyboard.press('/')
   p.fill('#query','灰池泉')
   p.press('#query','Enter')
   assert p.inner_text('#name')=='灰池泉'
   press('#basis')
   assert p.locator('#citations a[href*="news.e23.cn"]').count()>=2
   p.keyboard.press('Escape')
   capture(p,'huichi')
   press('#returnTour')
   assert p.inner_text('#name')=='湖畔夏荷' and params(p)==saved,(params(p),saved)
   press('#explore');press('[data-list="recent"]')
   assert p.locator('#places strong').nth(1).inner_text()=='灰池泉'
   p.keyboard.press('Escape')
   p.go_back()
   assert p.inner_text('#name')=='灰池泉'
   p.go_forward()
   assert params(p)==saved and p.inner_text('#name')=='湖畔夏荷'
   press('#returnTour')
   assert p.inner_text('#name')=='大明湖'
   result.update(restore=True,history=True,inFlight=True)
  p.close()
assert not result['errors'],result
Path('audit/explore-review.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
