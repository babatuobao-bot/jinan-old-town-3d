from pathlib import Path
from playwright.sync_api import sync_playwright
import json
issues=[]
with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True)
 p=b.new_page(viewport={'width':1280,'height':800})
 p.on('pageerror',lambda e:issues.append(str(e)))
 p.on('console',lambda m:issues.append(m.text[:200]) if m.type=='error' else None)
 p.goto(Path('dist/index.html').resolve().as_uri())
 p.locator('#loading').wait_for(state='detached')
 p.wait_for_timeout(430)
 print(p.inner_text('body')[:210],issues,flush=True)
 assert not p.locator('#loading').count()
 p.screenshot(path='audit/webkit.jpg',quality=91)
 p.click('#lighting');p.click('[data-time="1"]')
 p.click('[data-scene="4"]');p.wait_for_timeout(1750)
 p.click('#photo')
 p.wait_for_function("()=>document.querySelector('#reference').naturalWidth>0")
 assert p.inner_text('#name')=='解放阁'
 p.click('#compare [data-close]')
 p.click('#parks');p.click('[data-park="moat"]')
 p.wait_for_timeout(1730)
 assert p.inner_text('#name')=='黑虎泉'
 p.click('#rail [data-scene="58"]')
 p.wait_for_timeout(1570)
 assert p.inner_text('#name')=='五莲轩'
 print('WebKit',b.version,issues)
 assert not issues
 Path('audit/webkit.json').write_text(json.dumps({'engine':b.version,'issues':issues}))
 b.close()
