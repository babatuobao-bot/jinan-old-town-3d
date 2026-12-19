"""Regression tests on the file URL of the exact self-contained deliverable."""
from pathlib import Path
import json,time,re
from playwright.sync_api import sync_playwright
from viewer_ui import expand_places,select_scene
entry=Path('dist/offline.html').resolve().as_uri()
report=dict(views=[],errors=[],network=[])
def snap(page,n):
 page.screenshot(path=f'audit/{n}.jpg',quality=92)
def make(browser,width,height,**args):
 p=browser.new_page(viewport=dict(width=width,height=height),**args)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('console',lambda msg:report['errors'].append(msg.text) if msg.type=='error' else None)
 p.on('request',lambda r:report['network'].append(r.url) if r.url.startswith('http') else None)
 p.context.set_offline(True)
 p.set_default_timeout(8000)
 p.goto(entry)
 p.locator('#loading').wait_for(state='detached',timeout=20000)
 p.wait_for_timeout(350)
 assert p.locator('#city').evaluate('c=>!!c.getContext("webgl2")')
 assert p.locator('#rail img').evaluate_all('imgs=>imgs.length===36&&imgs.every(i=>i.naturalWidth>0)')
 return p
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 report['chrome']=b.version
 p=make(b,1440,900,reduced_motion='reduce')
 click=p.click
 wait=p.wait_for_timeout
 snap(p,'home')
 print('initial',p.inner_text('body')[:135],flush=True)
 p.mouse.click(967,383);wait(100)
 print('inspected',p.inner_text('#details'),flush=True)
 assert '51.7' in p.inner_text('#details')
 assert p.is_visible('#details')
 snap(p,'details')
 p.keyboard.press('Escape')
 assert p.is_hidden('#details')
 for i in range(36):
  select_scene(p,i);wait(300)
  title=p.inner_text('#name')
  print(i,title,flush=True)
  assert title==p.text_content(f'#rail [data-scene="{i}"] span')
  report['views'].append(title)
  if i in (6,7):
   snap(p,'dacheng' if i==6 else 'wangfu')
   p.mouse.click(720,450);wait(140)
   assert p.is_visible('#details') and ('13.86' if i==6 else '11.5') in p.inner_text('#details')
   p.keyboard.press('Escape')
  if i>=26 or i in (8,9,10,11,12,13,14,15,16,17,18,19,23,24,25):snap(p,'site'+str(i))
  if i in (0,1,2,3,4,7,8,9,10,11,13,14,16,17,18,19,21,22,24,25):
   click('#photo')
   p.wait_for_function('()=>document.getElementById("reference").naturalWidth>600&&document.getElementById("render").naturalWidth>600')
   assert len(p.locator('#credit a').all())==2
   snap(p,'match'+str(i))
   click('#compareMode')
   assert '当前视角' in p.inner_text('#render + figcaption')
   click('#compareMode')
   if i==2:snap(p,'comparison')
   p.keyboard.press('Escape')
   assert p.is_hidden('#compare')
  else:
   assert not p.is_visible('#photo')
   if i==5:snap(p,'all')
 click('#explore')
 nearby=p.locator('#places small').all_inner_texts()
 assert len(nearby)==8 and all(s.endswith('米') or s.endswith('公里') for s in nearby),nearby
 assert p.is_hidden('#filterBox') and p.is_hidden('#loadMore')
 snap(p,'catalogue')
 click('#findTabs [data-list="recent"]')
 assert p.locator('#places strong').first.inner_text()==report['views'][-1]
 click('#findTabs [data-list="all"]')
 city=json.loads(Path('data/scene.json').read_text())
 report['catalogue']=expand_places(p,len(city['places']))
 assert sorted(p.locator('#places strong').all_inner_texts())==sorted(r[0] for r in city['places'])
 totals=json.load(open('audit/places.json'))
 click('#filtersToggle')
 p.check('#verified')
 expand_places(p,totals['with_photo_references'])
 p.uncheck('#verified')
 for method,count in totals['methods'].items():
  p.select_option('#work',method)
  expand_places(p,count)
 p.select_option('#work','')
 p.fill('#query','玉带桥')
 p.press('#query','Enter');wait(250)
 assert p.is_hidden('#guidebook') and p.inner_text('#name')=='玉带桥'
 click('#basis')
 assert '玉带桥' in p.inner_text('#spot') and '独立模型' in p.inner_text('#method')
 assert p.locator('#citations a').count()>=1
 snap(p,'evidence')
 p.keyboard.press('Escape')
 click('#explore')
 report['filters_and_references']=True
 click('#filtersToggle')
 p.locator('#categories button',has_text='地标').click()
 expand_places(p,len(city['landmarks']))
 p.locator('#categories button',has_text='商圈').click()
 expand_places(p,totals['categories']['商圈'])
 assert p.locator('[data-place="金家大院"]').count()==1
 p.locator('#categories button',has_text='全部').click()
 assert p.get_attribute('#categories button:first-child','aria-pressed')=='true'
 for query,title in [('起风桥','起凤桥'),('金家大院','金宅外廊'),('浙闽会馆','浙闽会馆南门'),('舜帝庙','舜帝庙南门'),('大戏台','舜庙戏台'),('秋风鱼酒','三坡顶展厅'),('趵突泉','趵突泉'),('恒隆','恒隆广场'),('百花洲','百花洲'),('琵琶泉','琵琶泉')]:
  p.fill('#query',query)
  p.press('#query','Enter');wait(160)
  assert p.inner_text('#name')==title,(title,p.inner_text('#name'))
  if query in ('金家大院','浙闽会馆','舜帝庙','大戏台','秋风鱼酒'):
   assert p.is_visible('#routeProgress') and p.inner_text('#tourName')=='宽厚里'
   assert p.text_content('#rail [aria-current="true"] span')==title
  p.keyboard.press('/')
 p.keyboard.press('Escape')
 # Searching for 琵琶泉 selects its route. Return home to test the city rail.
 assert p.is_visible('#routeProgress')
 click('#home')
 select_scene(p,5);wait(250)
 click('#layers')
 for name in ['green','building','labels','springs']:
  old=p.is_checked('#'+name)
  click('#'+name)
  assert old!=p.is_checked('#'+name)
  wait(150)
  if name=='springs':p.locator('.pin.spring:visible').first.wait_for(state='visible')
  click('#'+name)
 click('#sourceLayer')
 click('#layers');wait(260)
 assert p.is_visible('#sourceKey')
 snap(p,'sources')
 click('#sourceKey')
 assert p.is_hidden('#sourceKey') and not p.is_checked('#sourceLayer')
 report['source_layer']=True
 click('#layers');click('#measure')
 assert p.is_hidden('#choices')
 p.mouse.click(685,414);p.mouse.click(778,414);wait(150)
 t=p.inner_text('#toast')
 print('measure',t,flush=True)
 assert '水平距离' in t
 import math
 focal=450/math.tan(math.radians(21))
 expected=93*4080/(focal-36/math.tan(math.radians(85)))
 value=float(re.search(r'[0-9.]+',t)[0])
 assert abs(value-expected)<.11,(value,expected)
 report['measurement']={'display_m':value,'perspective_check_m':round(expected,4)}
 snap(p,'ruler')
 p.keyboard.press('Escape')
 click('#home');wait(300)
 for mode in [1,2,0]:
  click('#lighting');click('[data-time="'+str(mode)+'"]')
  wait(220)
  if mode:snap(p,['day','dusk','night'][mode])
 assert p.is_hidden('#overview')
 click('#layers');click('#mapToggle');click('#layers')
 assert p.is_visible('#overview')
 click('#plus');wait(240)
 z1=p.inner_text('#coords')
 click('#minus');wait(240)
 z2=p.inner_text('#coords')
 assert z1!=z2
 click('#layers');click('#topdown');wait(100)
 p.mouse.move(600,450)
 p.mouse.down();p.mouse.move(700,555,steps=6);p.mouse.up()
 wait(100)
 assert p.get_attribute('#needle','transform')!='rotate(0 30 30)'
 click('#north');wait(180)
 assert abs(float(p.get_attribute('#needle','transform').split('(')[1].split()[0])%360)<.01
 click('#layers');click('#reset');wait(120)
 click('#mini')
 wait(160)
 assert p.inner_text('#name')=='自由漫游'
 click('#layers');click('#about');assert p.is_visible('#guide')
 with p.expect_download() as dl: click('#download')
 data=json.loads(dl.value.path().read_text())
 assert data==json.loads(Path('data/scene.json').read_text())
 with p.expect_download() as outline: click('#extent')
 assert json.loads(outline.value.path().read_text())==json.loads(Path('data/old-town.geojson').read_text())
 report['outline_download']=True
 p.keyboard.press('Escape')
 click('#layers');click('#full');wait(300)
 report['fullscreen']=p.evaluate('!!document.fullscreenElement')
 assert p.is_visible('#leave') and p.is_hidden('header')
 click('#leave');wait(300)
 assert p.is_visible('header')
 report['focus_mode']=True
 p.emulate_media(reduced_motion='no-preference')
 click('#home');wait(1600)
 click('#play');wait(2800)
 assert p.inner_text('#name')=='大明湖'
 report['frames_in_1s']=p.evaluate('''()=>new Promise(resolve=>{let n=0,start=performance.now();function check(t){if(t-start>1000)resolve(n);else {n++;requestAnimationFrame(check)}}requestAnimationFrame(check)})''')
 print('frames',report['frames_in_1s'],flush=True)
 wait(4600)
 assert p.inner_text('#name')=='历下亭'
 click('#play')
 assert p.get_attribute('#play','aria-pressed')=='false'
 p.close()
 p=make(b,390,844,has_touch=True,is_mobile=True,reduced_motion='reduce')
 snap(p,'mobile')
 p.tap('#explore')
 p.fill('#query','起风桥')
 p.tap('[data-place="起凤桥"]')
 assert p.inner_text('#name')=='起凤桥'
 p.tap('#home');p.wait_for_timeout(200)
 p.tap('#lighting');p.tap('[data-time="2"]')
 p.tap('#photo');p.wait_for_timeout(200);snap(p,'mobile-photo')
 p.tap('#compare [data-close]')
 for i in [4,5,6,7,8,10,12,13,26,32,33,34,35,0]:
  select_scene(p,i,touch=True);p.wait_for_timeout(180)
  assert p.inner_text('#name')==report['views'][i]
  if i==5:snap(p,'mobile-full')
  if i in (6,7,8,10,12,13,26,32,33,34,35):snap(p,'mobile-'+str(i))
 p.tap('#layers');p.tap('#springs');p.tap('#layers')
 session=p.context.new_cdp_session(p)
 def touch(kind,points):
  session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=x,y=y,id=i) for i,(x,y) in enumerate(points)]))
 start=p.get_attribute('#needle','transform')
 touch('touchStart',[(180,220)])
 touch('touchMove',[(251,215)])
 touch('touchEnd',[])
 p.wait_for_timeout(150)
 assert start!=p.get_attribute('#needle','transform')
 start=p.text_content('#coords')
 touch('touchStart',[(120,320),(260,320)])
 touch('touchMove',[(60,320),(320,320)])
 touch('touchEnd',[])
 p.wait_for_timeout(230)
 assert start!=p.text_content('#coords')
 report['touch']=True
 p.close()
print(report)
assert not report['errors'] and not report['network']
Path('audit/browser.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
