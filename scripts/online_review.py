"""Serve the production site locally. Check cold requests, navigation and recovery.
An optional previous standalone HTML is measured under the same browser settings.
"""
import gzip, hashlib, json, sys
from pathlib import Path
from functools import partial
from threading import Thread
from urllib.parse import urlsplit,parse_qs
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from viewer_ui import select_scene

# Serve bursty image and atlas requests over persistent connections like
# the hosted viewer. Keep failures visible with their originating URL.
class LocalServer(ThreadingHTTPServer):
 request_queue_size=64

class Handler(SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def log_message(self,*args):pass

http=LocalServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=http.serve_forever,daemon=True).start()
url='http://127.0.0.1:%d/'%http.server_port
digest=lambda data:hashlib.sha256(data).hexdigest()
report={'file_sha256':digest(Path('dist/index.html').read_bytes()),'errors':[]}
params=lambda p:{k:v[0] for k,v in parse_qs(urlsplit(p.url).query).items()}
def ready(p):
 p.locator('#loading').wait_for(state='detached',timeout=60000)
 p.wait_for_timeout(850)
def start(b,key,mobile=False,base=url):
 p=b.new_page(viewport=dict(width=375,height=812) if mobile else dict(width=1280,height=800),
     has_touch=mobile,is_mobile=mobile,reduced_motion='reduce',
     user_agent='Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Mobile Safari/537.36' if mobile else None)
 p.set_default_timeout(22000)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('requestfailed',lambda r:print(key,r.failure,r.url[:170],flush=True))
 p.on('console',lambda m:report['errors'].append([key,m.text[:250],m.location.get('url','')[:170]]) if m.type=='error' else None)
 p.on('request',lambda r:report['errors'].append(r.url) if r.url.startswith('http') and not r.url.startswith(url) else None)
 p.on('response',lambda r:report['errors'].append(r.status) if r.status>=400 else None)
 p.add_init_script("""window.longest=0
 new PerformanceObserver(xs=>{for(const t of xs.getEntries())longest=Math.max(longest,t.duration)}).observe({type:'longtask',buffered:true})
 new MutationObserver(()=>{if(document.querySelector('#loading'))window.loading=true
  else if(window.loading&&!window.shown)window.shown=performance.now()
 }).observe(document,{subtree:true,childList:true})""")
 p.goto(base,timeout=60000)
 ready(p)
 assert p.inner_text('#name')=='超然楼'
 result=report[key]=p.evaluate("""()=>{
  const all=[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')]
  return {ready_ms:Math.round(window.shown),longest_task_ms:longest,
   requests:all.length,bytes:all.reduce((n,r)=>n+r.encodedBodySize,0),
   thumbnails:all.filter(r=>r.name.includes('/view-')).length}
 }""")
 c=p.context.new_cdp_session(p)
 c.send('HeapProfiler.collectGarbage')
 heap=c.send('Runtime.getHeapUsage')
 result['heap_bytes']=heap['usedSize']
 result['backing_bytes']=heap['backingStorageSize']
 print(key,result,flush=True)
 if base==url:
  assert result['thumbnails']==1 and 2000000<result['bytes']<3000000
  assert p.evaluate("""performance.getEntriesByType('resource').every(r=>!/(photo-|front-|-(base|surface)-)/.test(r.name))""")
  assert p.locator('#rail [data-scene]').count()==36
  assert p.locator('#stopThumb').evaluate('i=>i.naturalWidth')==240
  assert p.locator('#rail img[data-src]').count()==36 and p.is_hidden('#stations')
  p.screenshot(path='audit/online-'+key+'.jpg',quality=92)
 return p

def checkWalk(p,key):
 p.click('#parks');p.click('#walkBanner')
 assert params(p)['walk']=='furong'
 if key=='mobile':
  assert p.get_attribute('body','data-quality')=='mobile'
  assert p.get_attribute('body','data-textures')=='preview'
 else:p.wait_for_function("document.body.dataset.textures==='ready'")
 requests=p.evaluate("performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/-(base|surface)-/.test(n))")
 assert len(requests)==(0 if key=='mobile' else 18) and all('-mobile-' not in r for r in requests)
 report[key]['detail_bytes']=p.evaluate("performance.getEntriesByType('resource').filter(r=>/-(base|surface)-/.test(r.name)).reduce((n,r)=>n+r.encodedBodySize,0)")
 p.click('#walkNext')
 p.wait_for_function("location.search.includes('d=6&')")
 p.click('#walkAlbum')
 p.wait_for_function("['archiveView','modelView'].every(id=>document.getElementById(id).naturalWidth>400)")
 dims=p.locator('.walkCompare figcaption').evaluate_all('es=>es.map(e=>e.getBoundingClientRect().height)')
 assert len(dims)==2 and all(15<h<42 for h in dims)
 report[key]['captions_px']=dims
 p.screenshot(path='audit/online-compare-'+key+'.jpg',quality=89)
 p.keyboard.press('Escape')
 p.click('#walkShop');p.fill('#walkFind','mxbc');p.press('#walkFind','Enter')
 assert p.inner_text('#walkEntry strong')=='蜜雪冰城'
 p.click('#walkShare')
 p.wait_for_function("location.search.includes('front=')")
 if key=='mobile':
  p.wait_for_selector('#copyDialog input')
  assert 'front=' in p.input_value('#copyDialog input')
  p.keyboard.press('Escape')
 else:
  p.wait_for_selector('#notice')
  link=p.evaluate('navigator.clipboard.readText()')
  assert link.startswith(url) and 'front=' in link and 'v=' in link
 p.reload();ready(p)
 assert p.inner_text('#walkEntry strong')=='蜜雪冰城'
 p.click('#walkExit')
 assert p.is_hidden('#walkUI')
 assert not p.is_checked('#green')
 if key=='desktop':
  assert p.inner_text('#name')=='湖畔夏荷' and params(p)['park']=='water',(p.inner_text('#name'),p.url)
  p.go_back();p.wait_for_selector('#walkEntry')
  p.go_forward();p.wait_for_selector('#walkUI',state='hidden')
  assert p.inner_text('#name')=='湖畔夏荷' and not p.is_checked('#green')

with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader','--enable-precise-memory-info'])
 report['chrome']=b.version
 if len(sys.argv)>1:
  old=Path(sys.argv[1]).resolve()
  start(b,'baseline',base=old.as_uri()).close()
  report['baseline'].update(gzip_bytes=len(gzip.compress(old.read_bytes(),compresslevel=9)),file_sha256=digest(old.read_bytes()))
 p=start(b,'desktop')
 p.context.grant_permissions(['clipboard-read','clipboard-write'])
 p.click('#stops')
 p.wait_for_function("document.querySelector('#rail img').naturalWidth===240")
 last=p.locator('#rail img').last
 assert last.get_attribute('src') is None
 last.scroll_into_view_if_needed()
 p.wait_for_function("document.querySelector('#rail button:last-child img').naturalWidth===240")
 p.click('#stations [data-close]')
 p.click('#photo')
 p.wait_for_function("document.getElementById('reference').naturalWidth>600")
 assert p.get_attribute('#reference','src').startswith('assets/photo-')
 p.keyboard.press('Escape')
 p.click('#explore')
 cases={'btq':'趵突泉','DMH':'大明湖','qstj':'曲水亭街','khl':'宽厚里','wlt':'五龙潭','qfq':'起凤桥','起风桥':'起凤桥','鉴泉':'步月泉','古鉴泉':'古鉴泉','日月井':'日月泉','升仙泉':'昇仙泉','buyuequan':'步月泉','baotuquan':'趵突泉'}
 p.fill('#query','byq')
 assert {'白云泉','碧玉泉','步月泉'}.issubset(set(p.locator('#places strong').all_inner_texts()))
 for q,expected in cases.items():
  p.fill('#query',q)
  assert p.locator('#places strong').first.inner_text()==expected,q
 report['queries']=cases
 p.press('#query','Enter')
 assert params(p)['s']=='8'
 p.go_back();p.wait_for_function("document.getElementById('name').textContent==='超然楼'")
 p.go_forward();p.wait_for_function("document.getElementById('name').textContent==='趵突泉'")
 p.click('#lighting');p.click('[data-time="2"]')
 p.click('#lighting');p.click('[data-wind="2"]');p.click('#rain')
 p.click('#layers');p.click('#springs');p.click('#green');p.click('#share')
 p.wait_for_selector('#notice')
 assert all(params(p)[k]==v for k,v in dict(m='2',wet='1',wind='2',green='0',springs='1').items())
 assert 's=8' in p.evaluate('navigator.clipboard.readText()')
 p.click('#plus');p.wait_for_function("location.search.includes('view=')")
 p.reload();ready(p)
 assert p.is_checked('#rain') and not p.is_checked('#green') and p.is_checked('#springs')
 assert p.get_attribute('[data-time="2"]','aria-checked')=='true'
 assert p.get_attribute('[data-wind="2"]','aria-pressed')=='true'
 p.click('#parks');p.click('#waterBanner')
 assert p.inner_text('#name')=='湖畔夏荷' and params(p)['park']=='water'
 p.keyboard.press('ArrowRight')
 p.wait_for_function("location.search.includes('view=')")
 assert 'NaN' not in p.url and p.inner_text('#name')=='湖畔夏荷',p.url
 before=p.url
 p.click('#parks');p.click('#townTour');p.go_back()
 p.wait_for_function("document.getElementById('tourName').textContent==='水岸光影'")
 assert p.url==before
 checkWalk(p,'desktop')
 p.close()
 p=start(b,'mobile',True)
 assert p.is_visible('#touchHint')
 def touch_targets(names):
  for name in names:
   box=p.locator('#'+name).bounding_box()
   assert box and box['width']>=43.9 and box['height']>=43.9,(name,box)
 touch_targets(['parks','explore','lighting','layers','basis','plus','minus','stops','previousStop','play','nextStop'])
 p.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined})")
 p.tap('#layers')
 touch_targets(['full','share','about','measure','topdown','reset'])
 p.tap('#green');p.tap('#layers')
 checkWalk(p,'mobile')
 assert p.is_hidden('#touchHint')
 p.close()
 # Fail a required scene request once. Retry must work without a new tab.
 p=b.new_page(reduced_motion='reduce')
 p.route('**/scene-*.bin',lambda r:r.abort(),times=1)
 p.goto(url);p.wait_for_selector('#retry');p.click('#retry');ready(p)
 assert p.inner_text('#name')=='超然楼'
 p.close()
 report['retry']=True
 p=b.new_page(reduced_motion='reduce')
 p.context.set_offline(True)
 p.goto(Path('dist/index.html').resolve().as_uri()+'?s=1')
 p.wait_for_url('**/offline.html?s=1')
 ready(p)
 assert p.inner_text('#name')=='大明湖'
 select_scene(p,5)
 assert '#?s=5' in p.url
 p.go_back();p.wait_for_function("document.getElementById('name').textContent==='大明湖'")
 report['offline_history']=True
 p.close()
 assert not report['errors'],report['errors']
http.shutdown()
Path('audit/online-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
