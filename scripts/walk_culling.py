"""Count WebGL submissions in ordinary walking frames at fixed positions.
Optional first argument: a previous offline HTML to measure with the same setup.
"""
import json,sys
from hashlib import sha256
from io import BytesIO
from pathlib import Path
from statistics import median
from PIL import Image,ImageChops,ImageStat
from playwright.sync_api import sync_playwright

# Count across *all* render passes. Three's default renderer.info resets after
# each pass, including the full-screen quad which ends the colour pipeline.
instrument="""
const proto=WebGL2RenderingContext.prototype
window.tally=null
for(const [key,n,k] of [['drawArrays',2],['drawElements',1],
     ['drawArraysInstanced',2,3],['drawElementsInstanced',1,4]]){
 const native=proto[key]
 proto[key]=function(...args){
  if(window.tally){
   tally.calls++
   if(args[0]===this.TRIANGLES)tally.triangles+=args[n]*(k?args[k]:1)/3
  }
  return native.apply(this,args)
 }
}
"""
# A long jump refreshes glass and shadows. Take the next short step before
# counting the ordinary frame. Wet pavement includes the mirror pass.
measure="""async distance=>{
 const seek=document.getElementById('walkSeek')
 async function move(d){
  seek.value=d
  seek.dispatchEvent(new Event('input'))
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
 }
 await move(distance-.1)
 window.tally={calls:0,triangles:0}
 await move(distance)
 const value=window.tally
 window.tally=null
 return {...value,station:+seek.value}
}"""

stations=[0,42,81,148,202,250,310,345]
viewport=dict(width=960,height=600)
report={'viewport':viewport,'errors':[]}
images={}
def run(b,path,key):
 p=b.new_page(viewport=viewport,reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('console',lambda m:report['errors'].append(m.text[:360]) if m.type=='error' else None)
 p.on('request',lambda r:report['errors'].append(r.url) if r.url.startswith('http') else None)
 p.add_init_script(instrument)
 p.goto(path.resolve().as_uri()+'?walk=furong&d=0&clean&still=1',timeout=60000)
 p.locator('#loading').wait_for(state='detached',timeout=60000)
 result=report[key]={'file_sha256':sha256(path.read_bytes()).hexdigest()}
 for mode in ('dry','wet'):
  if mode=='wet':p.locator('#walkRain').evaluate('b=>b.click()')
  frames=[]
  for d in stations:
   frame=p.evaluate(measure,d)
   assert frame['station']==d and frame['triangles']>1000 and frame['calls']>1,frame
   shot=Image.open(BytesIO(p.screenshot())).convert('RGB')
   assert max(ImageStat.Stat(shot).stddev)>9,(mode,d)
   if key=='baseline':images[mode,d]=shot
   elif (mode,d) in images:
    diff=ImageChops.difference(images[mode,d],shot)
    frame['rgb_delta']=round(sum(ImageStat.Stat(diff).mean)/3,4)
   frames.append(frame)
  result[mode]={'frames':frames,'median':{k:median(v[k] for v in frames) for k in ['triangles','calls']}}
  print(key,mode,result[mode]['median'],flush=True)
  if key=='current':assert result[mode]['median']['triangles'] < (1000000 if mode=='dry' else 2100000)
 p.locator('#walkExit').evaluate('b=>b.click()')
 p.locator('#home').evaluate('b=>b.click()')
 for _ in range(2):
  p.locator('#sourceLayer').evaluate('b=>b.click()')
  p.evaluate('()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))')
 assert not p.is_checked('#sourceLayer') and p.locator('#walkUI').evaluate('el=>el.hidden')
 assert p.locator('#city').evaluate('c=>!c.getContext("webgl2").isContextLost()')
 assert not report['errors'],report['errors']
 p.close()

with sync_playwright() as pw:
 browser=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 report['chrome']=browser.version
 if len(sys.argv)>1:run(browser,Path(sys.argv[1]),'baseline')
 run(browser,Path('dist/offline.html'),'current')
Path('audit/walk-culling.json').write_text(json.dumps(report,indent=2,ensure_ascii=False)+'\n')
