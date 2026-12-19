"""Check nearby tours against the real station picker, map and URL history."""
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlsplit,parse_qs,urlencode
from playwright.sync_api import sync_playwright
import json
entry=Path('dist/offline.html').resolve()
result=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),errors=[])
def params():
 return parse_qs(urlsplit(p.url).fragment.lstrip('?'))
def load(url):
 p.goto(url)
 p.locator('#loading').wait_for(state='detached',timeout=30000)
def title():
 return p.inner_text('#name')
def find(name):
 press('#explore')
 p.fill('#query',name)
 p.press('#query','Enter')
def capture(label):
 p.wait_for_timeout(250)
 p.screenshot(path='audit/'+label+'.jpg',quality=92)
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 for touch in [False,True]:
  p=b.new_page(viewport=dict(width=375,height=812) if touch else dict(width=1280,height=800),
               is_mobile=touch,has_touch=touch,reduced_motion='reduce')
  p.context.set_offline(True)
  p.set_default_timeout(20000)
  p.on('pageerror',lambda e:result['errors'].append(str(e)))
  press=p.tap if touch else p.click
  load(entry.as_uri()+'?park=water')
  start=title()
  find('西城根街44号门楼')
  assert p.inner_text('#tourName')=='附近漫游'
  assert p.is_hidden('#stopThumb') and p.is_visible('#nearSymbol')
  press('#stops')
  names=p.locator('#rail span').all_inner_texts()
  assert names[0]==title()=='西城根街44号门楼' and len(set(names))==9
  assert result.setdefault('names',names)==names
  assert p.evaluate("""()=>{
   const r=document.querySelector('#rail')
   return r.scrollWidth<=r.clientWidth+1&&[...r.children].every(b=>b.offsetHeight>=44&&b.scrollWidth<=b.offsetWidth+1)
  }""")
  capture('nearby-phone' if touch else 'nearby-picker')
  press('#rail button:nth-child(2)')
  assert title()==names[1] and params()['near']==['606']
  press('#stops');press('#stopsMap')
  assert p.inner_text('#chartName')==names[1]
  press('#chartNext');press('#chartGo')
  assert title()==names[2] and p.inner_text('#routeProgress')=='3 / 9'
  result['map']=True
  press('#previousStop')
  assert title()==names[1]
  press('#play')
  assert title()==names[2] and p.get_attribute('#play','aria-pressed')=='true'
  press('#play')
  result['autoplay']=True
  press('#nextStop')
  assert title()==names[3]
  p.go_back()
  assert title()==names[2],(title(),p.url)
  p.go_forward()
  assert title()==names[3]
  result['history']=True
  saved=params()
  p.reload()
  p.locator('#loading').wait_for(state='detached',timeout=30000)
  assert saved==params() and title()==names[3]
  assert p.locator('#rail span').all_inner_texts()==names
  press('#parks');press('#walkBanner')
  press('#walkExit')
  assert title()==names[3] and params()==saved,(params(),saved)
  result['walk']=True
  press('#returnTour')
  # A jump via the station map preserves the prior camera separately.
  assert title()==names[1] and p.inner_text('#routeProgress')=='2 / 9'
  press('#returnTour')
  assert title()==start and p.inner_text('#tourName')=='水岸光影'
  find('海岱文枢')
  assert title()=='屏门' and p.inner_text('#routeProgress')=='10 / 20'
  assert params()['park']==['wenmiao'] and 'near' not in params()
  assert p.is_visible('#stopThumb') and p.is_hidden('#nearSymbol')
  result['campus']=p.locator('#rail span').all_inner_texts()
  capture('wenmiao-phone' if touch else 'wenmiao-screen')
  find('大成门')
  assert title()=='戟门'
  press('#basis')
  assert p.locator('#citations a:last-child').get_attribute('href').endswith('/wenmiao-park.md')
  press('#evidence [data-close]')
  if touch:
   result['touch']=True
   p.set_viewport_size(dict(width=812,height=375))
   press('#explore');press('#filtersToggle')
   p.evaluate("document.querySelector('#guidebook').scrollTop=200")
   assert p.evaluate("""()=>{
    const r=s=>document.querySelector(s).getBoundingClientRect()
    return r('#guidebook .dialogTitle').bottom<=r('#placeScroll').top+.5
   }""")
   p.keyboard.press('Escape')
  load(entry.as_uri()+'?'+urlencode(dict(place='鞭指巷35号门楼',near=606)))
  assert title()=='鞭指巷35号门楼' and p.inner_text('#routeProgress')=='1 / 9'
  press('#previousStop');assert p.inner_text('#routeProgress')=='9 / 9'
  press('#nextStop');assert title()=='鞭指巷35号门楼'
  p.close()
 b.close()
assert not result['errors'],result
Path('audit/nearby-review.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(result)
