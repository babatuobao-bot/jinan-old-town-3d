"""Render all thumbnails from the viewer with the interface disabled."""
from pathlib import Path
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 page=b.new_page(viewport=dict(width=384,height=232),device_scale_factor=1)
 import re
 for i in re.findall(r'data-scene="(\d+)"',Path('src/index.html').read_text()):
  page.goto(Path('dist/index.html').resolve().as_uri()+f'?s={i}&clean')
  page.locator('#loading').wait_for(state='detached')
  page.wait_for_timeout(260)
  page.screenshot(path=f'data/thumb{i}.jpg',quality=92)
 b.close()
