"""Render every tour, using the offline viewer and the production route selectors."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
folder=Path(os.environ.get('FRAMES','data'))
folder.mkdir(parents=True,exist_ok=True)
w=int(os.environ.get('WIDTH',384))
h=int(os.environ.get('HEIGHT',232))
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 page=browser.new_page(viewport=dict(width=w,height=h),device_scale_factor=1,reduced_motion='reduce')
 page.context.set_offline(True)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('dist/offline.html').resolve().as_uri()+'?clean&m='+os.environ.get('MODE','0'))
 page.locator('#loading').wait_for(state='detached',timeout=15000)
 done=set()
 for key in ['',*page.locator('[data-park]').evaluate_all('els=>els.map(e=>e.dataset.park)')]:
  if key:page.locator(f'[data-park="{key}"]').evaluate('b=>b.click()')
  for i in page.locator('#rail button').evaluate_all('els=>els.map(e=>+e.dataset.scene)'):
   if i in done:continue
   page.locator(f'#rail [data-scene="{i}"]').evaluate('''async b=>{
    b.click()
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    if(b.textContent!==document.querySelector('#name').textContent)throw Error(b.textContent)
   }''')
   page.screenshot(path=folder/f'thumb{i}.jpg',quality=92)
   done.add(i)
  print(key or 'city',len(done),flush=True)
 assert done==set(range(max(done)+1)) and not errors,errors
 browser.close()
