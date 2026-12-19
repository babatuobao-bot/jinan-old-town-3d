"""Check the same 22 camera targets in the full and phone scenes."""
from hashlib import sha256
import json, sys
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright
from viewer_ui import expand_places

root=Path('dist/offline.html').resolve()
review=Path(sys.argv[1] if len(sys.argv)>1 else 'audit')
review.mkdir(exist_ok=True)
city=json.loads(Path('data/scene.json').read_text())
names=[p[0] for p,r in zip(city['places'],city['features']) if r.get('eastBank')]
assert len(names)==22 and len(city['eastBank'])==24
report=dict(file_sha256=sha256(root.read_bytes()).hexdigest(),errors=[],frames={})
with sync_playwright() as pw, TemporaryDirectory() as tmp:
 b=pw.chromium.launch(channel='chrome',args=['--enable-unsafe-swiftshader'])
 for quality,mode,width,height in [('full',0,800,550),('mobile',0,375,720),('mobile',2,375,720)]:
  key=quality+str(mode)
  p=b.new_page(viewport=dict(width=width,height=height),reduced_motion='reduce')
  p.context.set_offline(True)
  p.on('pageerror',lambda e:report['errors'].append(str(e)))
  p.goto(root.as_uri()+f'?clean&quality={quality}&m={mode}')
  p.locator('#loading').wait_for(state='detached',timeout=80000)
  p.evaluate("""()=>{
   document.getElementById('explore').click()
   document.querySelector('#findTabs [data-list=all]').click()
  }""")
  expand_places(p,len(city['places']),clean=True)
  p.evaluate("""()=>{
   window.pick=Array.from(document.querySelectorAll('#places [data-place]'))
   document.getElementById('guidebook').close()
  }""")
  report['frames'][key]=[]
  for n,name in enumerate(names):
   title=p.evaluate("""async name=>{
    pick.find(b=>b.dataset.place===name).click()
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
    const gl=document.getElementById('city').getContext('webgl2')
    if(gl.isContextLost()||gl.getError())throw Error(name)
    return document.getElementById('name').textContent
   }""",name)
   assert title==name and not report['errors'],(title,name,report['errors'])
   output=Path(tmp)/f'{n}.jpg'
   if name=='雨荷居' and mode==0:p.screenshot(path=str(review/('yuhe-'+key+'.jpg')),quality=94)
   shot=p.screenshot(path=str(output),quality=87)
   assert len(shot)>9000
   report['frames'][key].append(name)
  p.close()
  w,h=(292,201) if quality=='full' else (155,298)
  cols=4 if quality=='full' else 8
  html=Path(tmp)/'frames.html'
  html.write_text('<meta charset=utf-8><style>body{display:grid;margin:0;grid-template-columns:repeat('+str(cols)+',1fr);background:#172421;color:#fcf3de;text-align:center;font:13px/23px sans-serif}img{display:block}</style>'+
   ''.join(f'<div><img width={w} height={h} src="{i}.jpg">{s}</div>' for i,s in enumerate(names)))
  p=b.new_page(viewport=dict(width=cols*w,height=600))
  p.goto(html.as_uri())
  p.screenshot(path=str(review/('baihua-'+key+'.jpg')),quality=91,full_page=True)
  p.close()
  print(key,names[-1],len(names),flush=True)
 b.close()
(review/'baihua-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
