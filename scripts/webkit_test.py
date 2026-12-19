from pathlib import Path
from playwright.sync_api import sync_playwright
from viewer_ui import select_scene
import json
issues=[]
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True)
 p=b.new_page(viewport={'width':1280,'height':800})
 p.on('pageerror',lambda e:issues.append(str(e)))
 p.on('console',lambda m:issues.append(m.text[:200]) if m.type=='error' else None)
 p.goto(Path('dist/offline.html').resolve().as_uri())
 p.locator('#loading').wait_for(state='detached')
 p.wait_for_timeout(430)
 print(p.inner_text('body')[:210],issues,flush=True)
 assert not p.locator('#loading').count()
 p.screenshot(path='audit/webkit.jpg',quality=91)
 p.click('#lighting');p.click('[data-time="1"]')
 select_scene(p,4);p.wait_for_timeout(1750)
 p.click('#photo')
 p.wait_for_function("()=>document.querySelector('#reference').naturalWidth>0")
 assert p.inner_text('#name')=='解放阁'
 p.click('#compare [data-close]')
 p.click('#parks');p.click('#routeTabs [data-group="parks"]');p.click('[data-park="moat"]')
 p.wait_for_timeout(1730)
 assert p.inner_text('#name')=='黑虎泉'
 select_scene(p,58)
 p.wait_for_timeout(1570)
 assert p.inner_text('#name')=='五莲轩'
 for route,expected in [('quancheng','恒隆北广场'),('kuanhou','宽厚里东坊'),('furong','芙蓉街'),('qushui','柳下茶座'),('baihua','百花洲茶舫')]:
  p.click('#parks')
  p.click('#routeTabs [data-group="streets"]')
  p.click(f'[data-street="{route}"]')
  p.wait_for_timeout(1600)
  assert p.inner_text('#name')==expected,(route,p.inner_text('#name'))
  assert p.locator('#city').evaluate('c=>!c.getContext("webgl2").isContextLost()')
 p.click('#lighting');p.check('#rain');p.click('[data-time="0"]')
 p.wait_for_timeout(430)
 assert p.is_checked('#rain')
 p.click('#parks');p.click('#waterBanner')
 p.wait_for_timeout(1650)
 assert p.inner_text('#name')=='湖畔夏荷'
 p.click('#lighting');p.click('[data-wind="2"]');p.uncheck('#motion')
 assert p.get_attribute('[data-wind="2"]','aria-pressed')=='true'
 p.click('[data-time="2"]')
 select_scene(p,110);p.wait_for_timeout(1650)
 assert p.inner_text('#name')=='曲桥荷影'
 assert p.locator('#city').evaluate('c=>!c.getContext("webgl2").isContextLost()')
 p.click('#parks');p.click('#walkBanner')
 p.locator('#walkUI').wait_for(state='visible')
 assert p.get_attribute('#walkRain','aria-pressed')=='true'
 p.click('#walkRain')
 assert not p.is_checked('#rain')
 p.click('#walkNext');p.click('#walkShop')
 p.fill('#walkFind','冰城');p.press('#walkFind','Enter')
 assert p.inner_text('#walkEntry strong')=='蜜雪冰城'
 p.click('#walkAlbum')
 p.wait_for_function("()=>['archiveView','modelView'].every(id=>document.getElementById(id).naturalWidth>500)")
 p.keyboard.press('Escape')
 p.click('#walkExit')
 assert not p.is_visible('#walkUI')
 print('WebKit',b.version,issues)
 assert not issues
 Path('audit/webkit.json').write_text(json.dumps({'engine':b.version,'issues':issues,'water':True,'wetRoad':True,'furongWalk':True}))
 b.close()
