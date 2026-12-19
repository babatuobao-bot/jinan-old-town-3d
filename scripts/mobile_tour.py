"""Exercise the mobile renderer in one tab while cycling through the catalogue."""
from pathlib import Path
from hashlib import sha256
import json
from playwright.sync_api import sync_playwright
from viewer_ui import expand_places

entry=Path('dist/offline.html')
places=json.loads(Path('data/scene.json').read_text())['places']
errors=[]
samples={}
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True)
 p=browser.new_page(viewport={'width':375,'height':700},reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('console',lambda m:errors.append(m.text[:340]) if m.type=='error' else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('crash',lambda *_:errors.append('Page crashed'))
 p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 p.goto(entry.resolve().as_uri()+'?clean&quality=mobile')
 p.locator('#loading').wait_for(state='detached')
 assert p.get_attribute('body','data-quality')=='mobile'
 p.evaluate("""()=>{document.querySelector('#explore').click()
  document.querySelector('#findTabs [data-list=all]').click()}""")
 expand_places(p,len(places),clean=True)
 p.evaluate("""()=>{window.pick=Array.from(document.querySelectorAll('#places [data-place]'))
  document.getElementById('guidebook').close()}""")
 cdp=p.context.new_cdp_session(p)
 for i,(name,x,z,category,*_) in enumerate(places,1):
  actual=p.evaluate("""async ([n,c])=>{
   const j=pick.findIndex(b=>b.dataset.place===n&&b.firstChild.textContent===c)
   if(j<0)throw Error(n)
   pick.splice(j,1)[0].click()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   const gl=document.getElementById('city').getContext('webgl2')
   if(gl.isContextLost()||gl.getError())throw Error('WebGL at '+n)
   return document.getElementById('name').textContent
  }""",[name,category])
  assert actual and actual!='自由漫游' and not errors,(i,name,errors[:1])
  if i%25==0 or i==len(places):
   cdp.send('HeapProfiler.collectGarbage')
   samples[i]=cdp.send('Runtime.getHeapUsage')['backingStorageSize']
   print(i,name,samples[i],flush=True)
 assert not p.evaluate('pick.length')
 report=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),errors=errors,visits=len(places),
             chrome=browser.version,viewport=[375,700],backing_bytes_after_gc=samples)
 cdp.detach()
 browser.close()
assert not errors,errors
Path('audit/mobile-tour.json').write_text(json.dumps(report,indent=2)+'\n')
