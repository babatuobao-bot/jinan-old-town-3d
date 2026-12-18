"""Compare dry and wet renders of all 43 street cameras in the offline build."""
from pathlib import Path
from io import BytesIO
from hashlib import sha256
from tempfile import TemporaryDirectory
from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import sync_playwright
import json

entry=Path('dist/offline.html').resolve()
expected=json.loads(Path('audit/street-sources.json').read_text())
report=dict(file_sha256=sha256(entry.read_bytes()).hexdigest(),errors=[],frames={},touch=False)
def viewer(b,query,phone=False):
 w,h=(390,844) if phone else (1152,720)
 p=b.new_page(viewport=dict(width=w,height=h),reduced_motion='reduce',is_mobile=phone,has_touch=phone)
 p.set_default_timeout(45000)
 p.context.set_offline(True)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('console',lambda m:report['errors'].append(m.text[:450]) if m.type=='error' else None)
 p.on('request',lambda r:report['errors'].append(r.url) if r.url.startswith('http') else None)
 p.goto(entry.as_uri()+'?'+query)
 p.locator('#loading').wait_for(state='detached')
 return p

def toggle(p,selector):
 p.locator(selector).evaluate('b=>b.click()')
def capture(p,save=None):
 p.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
 assert p.locator('#city').evaluate('c=>!c.getContext("webgl2").isContextLost()')
 img=Image.open(BytesIO(p.screenshot(path=save))).convert('RGB')
 assert max(ImageStat.Stat(img).stddev)>12
 return img
def delta(a,b):
 return round(sum(ImageStat.Stat(ImageChops.difference(a,b)).mean)/3,4)

with sync_playwright() as pw, TemporaryDirectory() as folder:
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=viewer(b,'clean&street=quancheng')
 root=Path(folder)
 for key in ['quancheng','kuanhou','furong','qushui','baihua']:
  toggle(p,f'[data-street="{key}"]')
  cameras=p.locator('#rail [data-scene]').evaluate_all('els=>els.map(e=>+e.dataset.scene)')
  for n in cameras:
   if n<66:continue
   toggle(p,f'#rail [data-scene="{n}"]')
   name=p.inner_text('#name')
   assert name in expected and name not in report['frames'],name
   assert not p.is_checked('#rain')
   # Re-centre the sun for each fixed view. During travel the shadow
   # camera is otherwise shared by neighbouring stops within 15.3 m.
   toggle(p,'[data-time="0"]')
   a=capture(p,root/f'd{n}.png')
   toggle(p,'#rain')
   wet=capture(p,root/f'w{n}.png')
   item={'scene':n,'wet_delta':delta(a,wet)}
   toggle(p,'#rain')
   item['restore_delta']=delta(a,capture(p))
   assert item['restore_delta']<.16,(name,item)
   toggle(p,'#rain')
   toggle(p,'[data-time="2"]')
   night=capture(p,root/f'n{n}.png')
   item['night_delta']=delta(wet,night)
   toggle(p,'#rain')
   toggle(p,'[data-time="0"]')
   if n in [71,80,87,97,106]:
    item['day_restore_delta']=delta(a,capture(p))
    assert item['day_restore_delta']<.16,(name,item)
   assert item['night_delta']>3,(name,item)
   report['frames'][name]=item
  print(key,len(report['frames']),flush=True)
 assert report['frames'].keys()==expected.keys()
 report['wet_changes']=sum(v['wet_delta']>.05 for v in report['frames'].values())
 assert report['wet_changes']>=35,report['wet_changes']
 p.close()
 # No edits to the captured frames. Keep the full viewport and original aspect.
 hero=['n89','w68','d98','d80','n71','d106']
 (root/'index.html').write_text('<body style="margin:0;background:#12282b;display:grid;grid-template-columns:800px 800px;gap:5px">'+
    ''.join(f'<img src="{item}.png" width="800" height="500">' for item in hero))
 q=b.new_page(viewport=dict(width=1605,height=1510))
 q.goto((root/'index.html').as_uri())
 q.screenshot(path='audit/street-materials.jpg',quality=96)
 q.close()
 p=viewer(b,'walk=furong&d=42&wet=1&m=1',True)
 assert p.get_attribute('#walkRain','aria-pressed')=='true'
 a=capture(p)
 p.screenshot(path='audit/street-walk.jpg',quality=94)
 p.tap('#walkRain')
 assert not p.is_checked('#rain')
 report['walk_delta']=delta(a.crop((0,408,390,643)),capture(p).crop((0,408,390,643)))
 assert report['walk_delta']>1
 for width in [320,360,390,430]:
  p.set_viewport_size(dict(width=width,height=844))
  assert p.evaluate("""()=>{
   let right=0
   for(const btn of document.querySelectorAll('.walkHead button')){
    const r=btn.getBoundingClientRect()
    if(r.left<right||r.width<32||r.right>innerWidth)return false
    right=r.right
   }
   return true
  }"""),width
 p.tap('#walkExit')
 p.tap('#lighting')
 p.tap('#rain')
 assert p.get_attribute('#walkRain','aria-pressed')=='true'
 p.tap('[data-time="2"]')
 p.tap('#enterWalk')
 assert p.is_visible('#walkRain') and p.is_checked('#rain')
 capture(p)
 report['touch']=True
 p.close()
 assert not report['errors'],report['errors']
 Path('audit/street-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
 print('wet changes',report['wet_changes'],'walk delta',report['walk_delta'])
