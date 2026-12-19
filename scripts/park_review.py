"""Exercise the built, offline tour controls and capture the park and street routes."""
import json, tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright

entry=Path('dist/offline.html').resolve().as_uri()
spec=json.loads(Path('audit/itineraries.json').read_text())
routes=spec['routes']
walks=['quancheng','kuanhou','furong','qushui','baihua']
def basis(key):
 if key in walks:return ('waterfront' if key in ['qushui','baihua'] else key)+'-walk.md'
 return key+'-park.md'
problems=[]
summary=dict(errors=problems,viewports=[],links=[],loop_checks=[])
def capture(p,name):
 p.evaluate('()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))')
 p.screenshot(path=f'audit/{name}.jpg',quality=93)
def loaded(p,query):
 p.goto(entry+query)
 p.locator('#loading').wait_for(state='detached',timeout=20000)
 p.wait_for_timeout(190)
 assert not problems,problems
def make(browser,w,h,mobile=False):
 p=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1,has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:problems.append(str(e)))
 p.on('request',lambda r:problems.append(r.url) if r.url.startswith('http') else None)
 p.on('console',lambda m:problems.append(m.text[:380]) if m.type=='error' else None)
 p.set_default_timeout(11000)
 return p

with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 for w,h in [(1320,824),(390,844)]:
  mobile=w<550
  p=make(b,w,h,mobile)
  loaded(p,'')
  press=p.tap if mobile else p.click
  count=0
  for key,stops in routes.items():
   press('#parks')
   group='streets' if key in walks else 'featured' if key in ('water','wells') else 'parks'
   if group!='featured':press(f'#routeTabs [data-group="{group}"]')
   assert p.get_attribute('#routeTabs [aria-pressed="true"]','data-group')==group
   assert p.locator('#routeList button:visible').count()==(4 if group=='featured' else 5)
   if key=='baotu':capture(p,'parks-mobile' if mobile else 'parks-menu')
   label=p.inner_text(f'[data-park="{key}"] strong')
   press(f'[data-park="{key}"]')
   assert p.is_hidden('#routes') and p.inner_text('#tourName')==label
   for i,name in enumerate(stops):
    press('#stops')
    if not i:
     assert p.locator('#rail span').all_inner_texts()==stops
     p.wait_for_function("Array.from(document.querySelectorAll('#rail img')).every(i=>i.complete&&i.naturalWidth>0)")
    btn=p.locator('#rail button').nth(i)
    if mobile:btn.tap()
    else:btn.click()
    assert p.is_hidden('#stations') and btn.get_attribute('aria-current')=='true'
    assert p.inner_text('#name')==name
    assert p.inner_text('#routeProgress')==f'{i+1} / {len(stops)}'
    assert p.is_visible('#basis'),(key,name)
    assert p.evaluate("""() => {
      const inFrame=e=>{const b=e.getBoundingClientRect()
       return b.left>=-0.5&&b.right<=innerWidth+.5&&b.top>=0&&b.bottom<=innerHeight+.5}
      return ['#name','#basis','#play','#parks','nav'].every(s=>inFrame(document.querySelector(s)))
     }"""),(key,name,w)
    if key in walks and int(btn.get_attribute('data-scene'))>=66:
     press('#basis')
     assert p.inner_text('#spot')==name
     assert p.locator('#citations a').first.inner_text().startswith('本视角参考资料')
     assert p.locator('#citations a').last.get_attribute('href').endswith(basis(key))
     if not mobile and name=='教育图书社旧址':capture(p,'street-evidence')
     press('#evidence [data-close]')
    if not mobile and i==0:capture(p,'route-'+key)
    if mobile and (key in walks and i==1 or name in ('名士轩','龙潭观鱼','泺源堂','黑虎泉')):capture(p,'route-phone-'+key)
    count+=1
   press('#play')
   assert p.inner_text('#name')==stops[0] and p.get_attribute('#play','aria-pressed')=='true'
   press('#play')
   assert p.get_attribute('#play','aria-pressed')=='false'
   press('#previousStop')
   assert p.inner_text('#name')==stops[-1]
   press('#nextStop')
   assert p.inner_text('#name')==stops[0]
   summary['loop_checks'].append([key,w])
   press('#basis')
   assert p.locator('#citations a').last.get_attribute('href').endswith(basis(key))
   press('#evidence [data-close]')
  press('#parks');press('#townTour')
  assert p.locator('#rail button').count()==36 and p.inner_text('#routeProgress')=='1 / 36'
  assert p.inner_text('#tourName')=='古城巡游'
  for query in ['名士轩','李清照纪念堂','月牙飞瀑','黑虎泉兽首','贵和北门','金宅内院','会仙楼饭庄','薄荷绿檐','茶铺花窗']:
   press('#explore')
   p.fill('#query',query)
   if query=='会仙楼饭庄':
    # A matching door and a tour camera are independent destinations.
    assert p.is_visible('#quick [data-door="72"]')
    p.press('#query','Enter')
    assert p.inner_text('#walkEntry strong')==query
    press('#walkExit')
    press('#explore');p.fill('#query',query)
    press('#places [data-place="会仙楼饭庄"]')
   else:p.press('#query','Enter')
   assert p.inner_text('#name')==query and p.is_visible('#routeProgress'),(query,p.inner_text('#name'))
   press('#home')
   assert p.inner_text('#name')=='超然楼' and p.locator('#rail button').count()==36
  for query,title in [('阡陌书店','百花书院'),('玉谦旗袍','泉畔旗袍店'),('沪上阿姨','南口茶铺'),('SEPHORA','丝芙兰转角')]:
   press('#explore')
   p.fill('#query',query)
   if query=='沪上阿姨':
    assert p.is_visible('#quick [data-door="1"]')
    p.press('#query','Enter')
    assert p.inner_text('#walkEntry strong')==query
    press('#walkExit')
    press('#explore');p.fill('#query',query)
    press('#places [data-place="南口茶铺"]')
   else:p.press('#query','Enter')
   assert p.inner_text('#name')==title,(query,p.inner_text('#name'))
  summary['viewports'].append(dict(width=w,height=h,stops=count))
  print(w,h,count,flush=True)
  p.close()
 p=make(b,1440,900)
 for key,names in routes.items():
  q=('?street=' if key in walks else '?park=')+key+'&stop=2'
  loaded(p,q)
  assert p.inner_text('#name')==names[1]
  summary['links'].append(q)
 # The four panels come directly from the running 3D viewer.
 with tempfile.TemporaryDirectory() as tmp:
  items=[]
  for key,stop,mode in [('baotu',1,0),('lake',2,1),('wulong',6,0),('moat',1,0)]:
   loaded(p,f'?park={key}&stop={stop}&clean&m={mode}')
   assert p.text_content('#name')==routes[key][stop-1]
   capture(p,'park-'+key)
   items.append(Path('audit/park-'+key+'.jpg').resolve().as_uri())
  q=b.new_page(viewport=dict(width=1608,height=1008))
  html=Path(tmp,'parks.html')
  html.write_text('<body style="margin:0;background:#172b30;display:grid;gap:8px;grid-template-columns:800px 800px">'+''.join(f'<img width="800" height="500" src="{img}">' for img in items))
  q.goto(html.as_uri())
  capture(q,'four-parks')
  q.close()
 # Unretouched frames from the same viewer in three lighting modes.
 with tempfile.TemporaryDirectory() as tmp:
  items=[]
  for key,stop,mode in [('quancheng',8,2),('kuanhou',5,1),('furong',1,0),('furong',6,1),('qushui',1,0),('baihua',1,1)]:
   loaded(p,f'?street={key}&stop={stop}&clean&m={mode}')
   assert p.text_content('#name')==routes[key][stop-1]
   name=f'walk-{key}-{stop}'
   capture(p,name)
   items.append(Path('audit/'+name+'.jpg').resolve().as_uri())
  q=b.new_page(viewport=dict(width=1608,height=1516))
  html=Path(tmp,'streets.html')
  html.write_text('<body style="margin:0;background:#172b30;display:grid;gap:8px;grid-template-columns:800px 800px">'+''.join(f'<img width="800" height="500" src="{img}">' for img in items))
  q.goto(html.as_uri())
  capture(q,'five-walks')
  q.close()
 p.close()
assert not problems,problems
Path('audit/park-review.json').write_text(json.dumps(summary,indent=2,ensure_ascii=False)+'\n')
