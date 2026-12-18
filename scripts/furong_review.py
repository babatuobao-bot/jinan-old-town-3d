"""Exercise street-level controls in the offline HTML. Save unretouched frames."""
from pathlib import Path
from hashlib import sha256
from io import BytesIO
import json, tempfile
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

entry=Path('dist/index.html').resolve()
directory=json.loads(Path('audit/furong-directory.json').read_text())['entries']
results=dict(errors=[],walk_stops={},directory_frames=0,photo_pairs=0,touch=False,keyboard=False,
             file_sha256=sha256(entry.read_bytes()).hexdigest())
def open_viewer(browser,w,h,mobile=False):
 p=browser.new_page(viewport=dict(width=w,height=h),has_touch=mobile,is_mobile=mobile,reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:results['errors'].append(str(e)))
 p.on('console',lambda msg:results['errors'].append(msg.text[:290]) if msg.type=='error' else None)
 p.on('request',lambda r:results['errors'].append(r.url) if r.url.startswith('http') else None)
 p.set_default_timeout(20000)
 p.goto(entry.as_uri()+('?walk=furong' if mobile else '?street=furong'))
 p.locator('#loading').wait_for(state='detached',timeout=35000)
 return p
def capture(p,name):
 p.wait_for_timeout(160)
 p.screenshot(path='audit/furong-'+name+'.jpg',quality=93)
def checkFrame(p):
 im=Image.open(BytesIO(p.screenshot(type='jpeg',quality=84)))
 w,h=im.size
 dev=ImageStat.Stat(im.crop((w//5,h//4,w*4//5,h*2//3)).convert('L')).stddev[0]
 assert dev>3.5 and not results['errors'],(dev,results['errors'])
 return round(dev,2)
def move(p,m):
 p.evaluate("""m=>{const el=document.getElementById('walkSeek');el.value=m;el.dispatchEvent(new Event('input'))}""",m)
def testStreets(p,width):
 assert p.locator('#walkPlaces button').count()==20
 values=[]
 for i in range(20):
  name=p.evaluate('''async i=>{
   document.getElementById('walkMap').click()
   document.getElementById('walkPlaces').children[i].click()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   return document.getElementById('walkName').innerText
  }''',i)
  values.append([name,checkFrame(p)])
  if width==1280 and i in [3,5,12,19]:capture(p,'point-'+str(i))
 results['walk_stops'][str(width)]=values
 assert values[-1][0]=='关帝庙山门'
def read(p):return float(p.input_value('#walkSeek'))
def verifyPhotos(p):
 p.click('#walkAlbum')
 assert p.is_visible('#walkPhotos')
 buttons=p.locator('#albumLinks button')
 assert buttons.count()==7
 for i in range(7):
  buttons.nth(i).click()
  p.wait_for_function("""i=>{let e=document.querySelector('#albumLinks').children[i]
   return e.getAttribute('aria-current')==='true'&&
   ['archiveView','modelView'].every(id=>document.getElementById(id).naturalWidth>500)
  }""",arg=i)
  p.wait_for_timeout(260)
  assert p.locator('#albumCaption a').count()==2
  assert p.locator('#albumCaption a').last.get_attribute('href').startswith('https://creativecommons.org/')
  results['photo_pairs']+=1
  if i in (3,4,5):capture(p,'pair-'+str(i))
 p.keyboard.press('Escape')
 assert not p.is_visible('#walkPhotos') and p.is_visible('#walkUI')
def montage(browser):
 with tempfile.TemporaryDirectory() as td:
  urls=[Path('audit/furong-'+n+'.jpg').resolve().as_uri() for n in ['begin','street-night','point-3','point-5','point-12','point-19']]
  html=Path(td)/'street.html'
  html.write_text('<body style="margin:0;display:grid;grid-template-columns:720px 720px;gap:6px;background:#0c2023">'+''.join(f'<img style="display:block;width:720px" src="{url}">' for url in urls))
  page=browser.new_page(viewport={'width':1446,'height':1362})
  page.goto(html.as_uri());page.screenshot(path='audit/furong-walk.jpg',quality=94);page.close()

with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=open_viewer(b,1280,800)
 p.click('#enterWalk')
 assert read(p)==-10
 capture(p,'begin')
 p.keyboard.down('w');p.wait_for_timeout(750);p.keyboard.up('w')
 assert read(p)>-10
 p.keyboard.down('d');p.wait_for_timeout(460);p.keyboard.up('d')
 p.keyboard.press('Space')
 p.wait_for_function("()=>document.getElementById('walkAuto').getAttribute('aria-pressed')==='true'")
 p.click('#walkAuto')
 assert p.get_attribute('#walkAuto','aria-pressed')=='false'
 results['keyboard']=True
 move(p,35)
 p.keyboard.press('Escape');assert p.is_hidden('#walkUI')
 p.click('#enterWalk');assert read(p)==35
 p.click('#walkNext');p.click('#walkPrev')
 move(p,3)
 p.click('#walkLight');p.click('#walkLight')
 assert p.get_attribute('#walkLight','data-mode')=='2'
 capture(p,'street-night')
 p.click('#walkLight')
 testStreets(p,1280)
 print('Desktop points OK',flush=True)
 verifyPhotos(p)
 print('Photo pairs OK',flush=True)
 p.click('#walkShop')
 p.fill('#walkFind','冰城');p.press('#walkFind','Enter')
 assert p.is_hidden('#walkLedger') and p.inner_text('#walkEntry strong')=='蜜雪冰城'
 assert abs(read(p)-82.2)<.2
 p.click('#walkShop');capture(p,'ledger')
 assert p.locator('#walkRows button').count()==len(directory)
 p.keyboard.press('Escape')
 lows=[]
 for i,r in enumerate(directory):
  p.evaluate("""async i=>{
   document.getElementById('walkShop').click()
   document.getElementById('walkRows').children[i].click()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
  }""",i)
  assert p.inner_text('#walkEntry strong')==r['name']
  assert p.get_attribute('#walkEntry a','href').startswith('https://')
  lows.append(checkFrame(p))
  results['directory_frames']+=1
  if not i%25:print('Checked row',i,flush=True)
 results['minimum_directory_frame_sd']=min(lows)
 p.click('#walkExit');p.click('#parks');p.click('#walkBanner')
 assert read(p)==-10
 p.close()
 p=open_viewer(b,390,844,True)
 capture(p,'phone')
 session=p.context.new_cdp_session(p)
 pad=p.locator('#walkPad').bounding_box()
 x,y=pad['x']+pad['width']/2,pad['y']+pad['height']/2
 def touch(kind,points):
  session.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=X,y=Y,id=i) for i,(X,Y) in enumerate(points)]))
 touch('touchStart',[(x,y)])
 touch('touchMove',[(x,y-36)])
 p.wait_for_timeout(500)
 touch('touchStart',[(x,y-36),(196,362)])
 touch('touchMove',[(x,y-36),(265,337)])
 touch('touchEnd',[])
 p.wait_for_timeout(180);d=read(p)
 p.wait_for_timeout(290)
 assert d>-10 and d==read(p)
 results['touch']=True
 testStreets(p,390)
 for w,h in [(320,568),(375,530),(390,844),(844,390)]:
  p.set_viewport_size(dict(width=w,height=h))
  assert p.evaluate("""()=>{
   const rect=sel=>document.querySelector(sel).getBoundingClientRect()
   const a=rect('.walkBar'),b=rect('#walkPad')
   return (b.bottom<a.top||b.right<a.left)&&['#walkShop','#walkExit','#walkAlbum','#walkPad','#walkAuto','#walkMap','#walkNext'].every(id=>{
    const r=rect(id);return r.x>=0&&r.y>=0&&r.bottom<=innerHeight+.5&&r.right<=innerWidth+.5
   })
  }"""),(w,h)
 p.tap('#walkExit')
 assert p.is_visible('#enterWalk')
 p.close()
 p=b.new_page(viewport=dict(width=1152,height=720),reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:results['errors'].append(str(e)))
 results['links']=[]
 for i in [1,41,65,72,145,146]:
  p.goto(entry.as_uri()+'?walk=furong&front='+str(i))
  p.locator('#loading').wait_for(state='detached',timeout=35000)
  if i<=len(directory):
   assert p.inner_text('#walkEntry strong')==directory[i-1]['name']
   results['links'].append(p.inner_text('#walkEntry strong'))
   checkFrame(p)
  else:assert p.is_hidden('#walkEntry') and p.is_hidden('#walkLedger') and read(p)==-10
 p.close();montage(b);b.close()
 assert not results['errors'],results
 assert results['file_sha256']==sha256(entry.read_bytes()).hexdigest()
 Path('audit/furong-review.json').write_text(json.dumps(results,ensure_ascii=False,indent=2)+'\n')
 print('Walk checks OK',flush=True)
