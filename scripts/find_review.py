"""Test route selection, map hand-off, keyboard search and narrow screens."""
from hashlib import sha256
import json, sys
from pathlib import Path
from playwright.sync_api import sync_playwright
file=Path('dist/offline.html').resolve()
online=len(sys.argv)>1
entry=sys.argv[1] if online else file.as_uri()
report=dict(file_sha256=sha256(file.read_bytes()).hexdigest(),errors=[],widths=[])
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for width,height in [(320,568),(390,844),(1280,800)]:
  touch=width<600
  p=b.new_page(viewport=dict(width=width,height=height),is_mobile=touch,has_touch=touch,
   user_agent=pw.devices['iPhone 15 Pro']['user_agent'] if touch else None,reduced_motion='reduce')
  p.context.set_offline(not online)
  p.on('pageerror',lambda e:report['errors'].append(str(e)))
  p.set_default_timeout(12000)
  p.goto(entry+'?place=西城根街44号门楼&v='+json.loads(Path('package.json').read_text())['version'],timeout=90000)
  p.locator('#loading').wait_for(state='detached',timeout=75000)
  press=p.tap if touch else p.click
  def search(query):
   if not p.is_visible('#query'):press('#explore')
   p.fill('#query',query)
  def at(name):
   p.wait_for_function("n=>document.getElementById('name').textContent===n",arg=name)
   assert p.locator('#name').evaluate('e=>e.scrollWidth<=e.clientWidth+1'),name
  at('西城根街44号门楼')
  search('btq')
  p.press('#query','Enter')
  at('趵突泉')
  assert p.inner_text('#tourName')=='古城巡游'
  press('#basis')
  assert p.is_visible('#visitStory') and not p.is_visible('#method')
  press('#sourcesPanel summary')
  assert p.is_visible('#method')
  press('#followTrip')
  assert p.inner_text('#tourName')=='趵突泉'
  press('#returnTour')
  at('趵突泉')
  assert p.inner_text('#tourName')=='古城巡游'
  press('#explore')
  press('#resumeFind')
  assert p.input_value('#query')=='btq'
  press('#quick [data-trip=baotu]')
  assert p.inner_text('#tourName')=='趵突泉'
  search('水岸光影')
  p.press('#query','Enter')
  at('湖畔夏荷')
  for query in ['mxbc','蜜雪冰城']:
   search(query)
   assert p.is_visible('#quick [data-door="42"]')
   p.press('#query','Enter')
   p.locator('#walkEntry').wait_for()
   assert p.inner_text('#walkEntry strong')=='蜜雪冰城'
   press('#walkExit')
   at('湖畔夏荷')
  search('西城根街44')
  press('#resultsMap')
  press('#chartGo')
  at('西城根街44号门楼')
  press('#explore')
  press('#resumeFind')
  assert p.input_value('#query')=='西城根街44'
  search('古城全景')
  p.press('#query','Enter')
  at('古城全景')
  press('#basis')
  assert p.is_visible('#visitStory')
  press('#evidence [data-close]')
  search('百花洲')
  press('#quick [data-east]')
  assert p.locator('#places button').count()==22
  press('#places [data-place="雨荷居"]')
  at('雨荷居')
  press('#basis')
  assert '2016' in p.inner_text('#visitStory')
  press('#visitEast')
  assert p.locator('#places button').count()==22
  press('#places [data-place="山东卫视传媒非遗体验基地"]')
  at('山东卫视传媒非遗体验基地')
  search('超然楼')
  p.press('#query','Enter')
  at('超然楼')
  press('#basis')
  press('#seePhoto')
  p.wait_for_function("document.getElementById('reference').naturalWidth>600")
  p.keyboard.press('Escape')
  search('泉城路')
  press('#quick [data-trip=quancheng]')
  at('恒隆北广场')
  for _ in range(7):press('#nextStop')
  p.wait_for_timeout(400)
  if width==390 and not online:p.screenshot(path='audit/phone-shimao.jpg',quality=92)
  assert '世茂' in p.inner_text('#name')
  report['widths'].append(width)
  print(width,p.inner_text('#name'),report['errors'],flush=True)
  p.close()
 b.close()
assert not report['errors'],report
if not online:Path('audit/find-review.json').write_text(json.dumps(report,indent=2)+'\n')
