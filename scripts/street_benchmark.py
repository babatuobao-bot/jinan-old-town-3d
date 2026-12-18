"""Repeat the same walk locally. A previous offline HTML may be supplied as argv[1]."""
from pathlib import Path
from hashlib import sha256
from statistics import median
from playwright.sync_api import sync_playwright
import json,sys

files={'current':Path('dist/offline.html').resolve()}
if len(sys.argv)>1:files['baseline']=Path(sys.argv[1]).resolve()
results={'viewport':[1280,800],'start_m':42,'warmup_s':1,'measurement_s':4.5,'runs':{}}
errors=[]
with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 results['chrome']=browser.version
 for key,file in files.items():
  p=browser.new_page(viewport=dict(width=1280,height=800),reduced_motion='reduce')
  p.context.set_offline(True)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('console',lambda m:errors.append(m.text[:300]) if m.type=='error' else None)
  p.goto(file.as_uri()+'?walk=furong&d=42',timeout=45000)
  p.locator('#loading').wait_for(state='detached',timeout=45000)
  values={'dry':[]}
  if p.locator('#walkRain').count():values['wet']=[]
  for i in range(4):
   # Warm up both render paths once. Alternate their order in the timed runs.
   for mode in (list(values) if i%2==0 else list(reversed(values))):
    if 'wet' in values and p.is_checked('#rain')!=(mode=='wet'):p.click('#walkRain')
    p.locator('#walkSeek').evaluate("e=>{e.value=42;e.dispatchEvent(new Event('input'))}")
    p.click('#walkAuto')
    p.wait_for_timeout(1000)
    rate,start,end=p.evaluate("""()=>new Promise(resolve=>{
     const distance=()=>+document.querySelector('#walkSeek').value
     requestAnimationFrame(t0=>{
      let n=0,d=distance()
      function tick(t){
       n++
       if(t-t0<4500)requestAnimationFrame(tick)
       else resolve([Math.round(n*10000/(t-t0))/10,d,distance()])
      }
      requestAnimationFrame(tick)
     })
    })""")
    p.click('#walkAuto')
    assert end>start and not errors,(start,end,errors)
    print(key,i,mode,rate,start,end,flush=True)
    if i:values[mode].append(rate)
  results['runs'][key]=dict(file_sha256=sha256(file.read_bytes()).hexdigest(),raf_per_second=values,
      median={k:median(v) for k,v in values.items()})
  p.close()
print(json.dumps(results,indent=2))
Path('audit/street-benchmark.json').write_text(json.dumps(results,indent=2)+'\n')
