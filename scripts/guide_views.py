"""Fill the guide's supplemental tour views after scripts/guide_frames.py."""
import hashlib, json, subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright

folder=Path('dist/guide')
def save_frame(page):
 data=page.screenshot(type='jpeg',quality=85)
 assert len(data)>4000
 key=hashlib.sha256(data).hexdigest()[:16]+'.jpg'
 (folder/key).write_bytes(data)
 return key

def save_manifest(path,images):
 Path(path).write_text(json.dumps(images,indent=1)+'\n')
 keep=set()
 for filename in ('data/guide-frames.json','data/guide-views.json'):
  if Path(filename).exists():
   data=json.loads(Path(filename).read_text())
   keep.update(data.values() if isinstance(data,dict) else data)
 for image in folder.glob('*.jpg'):
  if image.name not in keep and len(image.stem)==16:image.unlink()

if __name__=='__main__':
 folder.mkdir(exist_ok=True)
 spec=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""
  import fs from 'node:fs'
  import {views} from './src/navigation.js'
  import {indexPlaces} from './src/catalogue.js'
  import {parkFor} from './src/park-routes.js'
  const presets=views.slice()
  const covered=new Set(indexPlaces(JSON.parse(fs.readFileSync('data/scene.json'))).map(row=>row.id))
  console.log(JSON.stringify(presets.map(([name],id)=>[id,name,id<36?'':parkFor(id)]).filter(([id])=>!covered.has(id))))
 """]))
 frames={}
 errors=[]
 with sync_playwright() as pw:
  browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
  page=browser.new_page(viewport=dict(width=800,height=550),reduced_motion='reduce')
  page.context.set_offline(True)
  page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(Path('dist/offline.html').resolve().as_uri()+'?clean&quality=full')
  page.locator('#loading').wait_for(state='detached',timeout=40000)
  for item in spec:
   page.evaluate("""async ([id,name,key])=>{
    if(key)document.querySelector('[data-park="'+key+'"]').click()
    else document.getElementById('townTour').click()
    document.querySelector('#rail [data-scene="'+id+'"]').click()
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    if(document.getElementById('name').textContent!==name)throw Error(name)
    if(document.getElementById('city').getContext('webgl2').isContextLost())throw Error('Lost context')
   }""",item)
   assert not errors,errors
   frames[item[0]]=save_frame(page)
  page.close()
  assert len(frames)==len(spec) and not errors,errors
  save_manifest('data/guide-views.json',frames)
  print('Supplemental guide views',len(frames),flush=True)
  browser.close()
