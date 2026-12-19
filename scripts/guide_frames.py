"""Render the low-memory guide from the full viewer. Run after npm run build."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from viewer_ui import expand_places
from guide_views import save_frame,save_manifest
folder=Path('dist/guide')
folder.mkdir(exist_ok=True)
city=json.loads(Path('data/scene.json').read_text())
images=[]
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=browser.new_page(viewport=dict(width=800,height=550),reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.goto(Path('dist/offline.html').resolve().as_uri()+'?clean&quality=full')
 p.locator('#loading').wait_for(state='detached',timeout=40000)
 p.evaluate("""()=>{
  document.querySelector('#explore').click()
  document.querySelector('#findTabs [data-list=all]').click()
 }""")
 expand_places(p,len(city['places']),clean=True)
 p.evaluate("""()=>{
  window.pick=Array.from(document.querySelectorAll('#places [data-place]'))
  document.getElementById('guidebook').close()
 }""")
 for i,(name,x,z,cat,*_) in enumerate(city['places'],1):
  # Resolve by identity, including names which occur multiple times.
  title=p.evaluate("""async ([n,c])=>{
   const k=pick.findIndex(b=>b.dataset.place===n&&b.firstChild.textContent===c)
   if(k<0)throw Error(n)
   pick.splice(k,1)[0].click()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   const canvas=document.getElementById('city')
   const gl=canvas.getContext('webgl2')
   if(gl.isContextLost())throw Error('Lost context')
   return document.getElementById('name').textContent
  }""",[name,cat])
  assert not errors and title and title!='自由漫游',(i,errors)
  images.append(save_frame(p))
  if i%50==0:print(i,name,flush=True)
 p.close()
 assert len(images)==len(city['places']) and not errors,errors
 save_manifest('data/guide-frames.json',images)
 print('Guide frames',len(images),len(set(images)),flush=True)
 browser.close()
