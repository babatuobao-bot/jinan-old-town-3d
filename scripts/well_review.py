"""Tour all spring courtyards in the release file and verify close-ups."""
import json
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image,ImageChops,ImageStat
from playwright.sync_api import sync_playwright

entry=Path('dist/offline.html').resolve()
stops=json.loads(Path('audit/itineraries.json').read_text())['routes']['wells']
report=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),stations={},errors=[],touch=False,aliases=False,restored=False)
def viewer(browser,query,mobile=False):
 p=browser.new_page(viewport=dict(width=375,height=812) if mobile else dict(width=896,height=568),
    is_mobile=mobile,has_touch=mobile,reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('request',lambda r:report['errors'].append(r.url) if r.url.startswith('http') else None)
 p.on('console',lambda m:report['errors'].append(m.text[:320]) if m.type=='error' else None)
 p.set_default_timeout(45000)
 p.goto(entry.as_uri()+'?'+query)
 p.locator('#loading').wait_for(state='detached')
 return p

def shot(p,path):
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 raw=p.screenshot(path=path,quality=94,type='jpeg')
 frame=Image.open(BytesIO(raw))
 assert max(ImageStat.Stat(frame).stddev)>9,path
 return frame

def sheet(browser,folder,mode):
 f=folder/'index.html'
 f.write_text('<meta charset="utf-8"><style>body{display:grid;margin:0;background:#142628;color:#eadac0;grid-template-columns:repeat(4,1fr)}div{font:17px/36px serif}img{display:block;width:390px}</style>'+
  ''.join(f'<div><img src="{mode}{j}.jpg">　{j:02d}　{n}</div>' for j,n in enumerate(stops,1)))
 p=browser.new_page(viewport=dict(width=1560,height=320))
 p.goto(f.as_uri())
 p.screenshot(path=f'audit/wells-{mode}.jpg',full_page=True,quality=93)
 p.close()

with sync_playwright() as pw, TemporaryDirectory() as tmp:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 report['chrome']=b.version
 folder=Path(tmp)
 p=viewer(b,'park=wells&clean')
 for j,name in enumerate(stops,1):
  p.locator('#rail button').nth(j-1).evaluate('btn=>btn.click()')
  assert p.text_content('#name')==name
  wide=shot(p,folder/f'court{j}.jpg')
  p.locator('#wellLook').evaluate('btn=>btn.click()')
  close=shot(p,folder/f'detail{j}.jpg')
  delta=round(sum(ImageStat.Stat(ImageChops.difference(wide,close)).mean)/3,3)
  assert delta>2,(name,delta)
  p.locator('#basis').evaluate('btn=>btn.click()')
  assert p.inner_text('#spot')==name and len(p.inner_text('#wellStory'))>18
  links=p.locator('#citations a').evaluate_all('a=>a.map(e=>e.href)')
  assert links[-1].endswith('/wells-park.md') and len(links)>=3
  report['stations'][name]=dict(references=len(links)-2,detail_change=delta)
  p.keyboard.press('Escape')
  p.locator('#wellLook').evaluate('btn=>btn.click()')
  assert p.get_attribute('#wellLook','aria-pressed')=='false'
  print(j,name,delta,flush=True)
 p.close()
 for mode in ('court','detail'):sheet(b,folder,mode)
 p=viewer(b,'place=鉴泉',True)
 assert p.inner_text('#name')=='步月泉' and p.inner_text('#routeProgress')=='5 / 16'
 shot(p,'audit/wells-mobile.jpg')
 p.tap('#basis')
 shot(p,'audit/wells-story.jpg')
 p.tap('#evidence [data-close]')
 p.tap('#wellLook')
 p.wait_for_function("location.hash.includes('view=')&&location.hash.includes('park=wells')")
 p.reload()
 p.locator('#loading').wait_for(state='detached')
 assert p.get_attribute('#wellLook','aria-pressed')=='true'
 p.tap('#wellLook')
 assert 'view=' not in p.url and p.inner_text('#name')=='步月泉'
 report['restored']=True
 for j,name in enumerate(stops):
  p.tap('#stops')
  btn=p.locator('#rail button').nth(j)
  btn.tap()
  assert p.is_hidden('#stations') and p.inner_text('#name')==name
  button=p.locator('#wellLook')
  button.wait_for(state='visible')
  # A just-released button is still animating back from its pressed scale.
  # Measure the settled touch target, including any inherited transform.
  p.wait_for_function("document.querySelector('#wellLook').getBoundingClientRect().height >= 44",timeout=3000)
  rect=button.bounding_box()
  assert rect['height']>=44 and rect['x']>0 and rect['x']+rect['width']<=375,(j,name,rect)
  p.tap('#wellLook')
  assert p.get_attribute('#wellLook','aria-pressed')=='true'
  p.tap('#wellLook')
 report['touch']=True
 for q,name in [('日月井','日月泉'),('升仙泉','昇仙泉'),('鉴泉','步月泉'),('古鉴泉','古鉴泉'),('riYueJing','日月泉')]:
  p.tap('#explore');p.fill('#query',q);p.press('#query','Enter')
  assert p.inner_text('#name')==name,(q,p.inner_text('#name'))
 report['aliases']=True
 p.tap('#home')
 assert p.is_hidden('#wellLook')
 p.tap('#explore');p.fill('#query','凤肃泉');p.press('#query','Enter')
 assert p.inner_text('#name')=='凤肃泉' and p.is_hidden('#wellLook')
 p.tap('#basis')
 assert p.is_hidden('#wellStory') and '地图定位' in p.inner_text('#method')
 p.close()
 for j in (1,2,5,7,16):
  p=viewer(b,f'park=wells&stop={j}&clean&m=2')
  assert p.text_content('#name')==stops[j-1]
  shot(p,folder/f'night{j}.jpg')
  p.close()
 b.close()
assert not report['errors'],report['errors']
Path('audit/well-review.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
