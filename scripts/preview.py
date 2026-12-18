from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,time
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 pg=b.new_page(viewport={'width':int(__import__('os').getenv('W',1280)),'height':int(__import__('os').getenv('H',800))},device_scale_factor=1)
 pg.on("console",lambda msg:print(msg.type,msg.text[:1200],flush=True) if msg.type in ('error','warning') else None)
 pg.on("pageerror",lambda e:print("Error:",e))
 for arg in (sys.argv[1:] or ['default=s=0']):
  name,u=arg.split('=',1)
  start=time.time()
  pg.goto(Path('dist/offline.html').resolve().as_uri()+'?'+u)
  pg.wait_for_timeout(600)
  print(name,pg.locator('body').inner_text()[:150],round(time.time()-start,2),flush=True)
  pg.screenshot(path='audit/'+name+'.jpg',quality=91)
 b.close()
