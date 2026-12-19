"""Open each catalogue row offline in the built file, capture and score a frame.

Usage: python3 scripts/review.py /tmp/jinan-frames
Full-resolution captures are review inputs. Only the contact sheets and result
summary are distributed. Use --only to update a set of frames after corrections.
"""
from pathlib import Path
import base64,json,argparse
from playwright.sync_api import sync_playwright
from viewer_ui import expand_places
parser=argparse.ArgumentParser()
parser.add_argument('folder',type=Path)
parser.add_argument('--only',type=int,nargs='+')
args=parser.parse_args()
base=args.folder
base.mkdir(exist_ok=True,parents=True)
d=json.loads(Path('data/scene.json').read_text())
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(channel='chrome',headless=True)
 p=b.new_page(viewport={'width':484,'height':300},reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('console',lambda m:errors.append(m.text[:340]) if m.type=='error' else None)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('request',lambda r:errors.append(r.url) if r.url.startswith('http') else None)
 p.goto(Path('dist/offline.html').resolve().as_uri()+'?clean')
 p.locator('#loading').wait_for(state='detached')
 assert not errors,errors[:1]
 p.evaluate('''()=>{document.querySelector('#explore').click()
  document.querySelector('#findTabs [data-list=all]').click()}''')
 expand_places(p,len(d['places']),clean=True)
 p.evaluate('''()=>{window.pick=Array.from(document.querySelectorAll('#places [data-place]'))
  document.getElementById('guidebook').close()}''')
 for i,(n,x,z,c,*_) in enumerate(d['places'],1):
  if args.only and i not in args.only:continue
  actual=p.evaluate('''async ([n,c])=>{
   window.pick.find(b=>b.dataset.place===n&&b.firstChild.textContent===c).click()
   await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   return document.getElementById('name').textContent
  }''',[n,c])
  assert actual and actual!='自由漫游' and not errors,(i,n,errors[:1])
  p.screenshot(path=base/f'{i}.jpg',quality=86)
  if i%25==0:print(i,n,actual,flush=True)
 p.close()
 entries=[(i,t[0]) for i,t in enumerate(d['places'],1)]
 checks=[];size=80
 for j in range(0,len(entries),size):
  batch=entries[j:j+size]
  if args.only and not any(i in args.only for i,_ in batch):continue
  file=base/'index.html'
  def encoded(i):return base64.b64encode((base/f'{i}.jpg').read_bytes()).decode('ascii')
  file.write_text('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#17272b;color:white;display:grid;grid-template-columns:repeat(8,1fr)}img{display:block;width:200px;height:124px}div{height:146px;font:13px/22px sans-serif;width:200px;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}</style>'+''.join(f'<div><img src="data:image/jpeg;base64,{encoded(i)}">　{i:03d}　{n}</div>' for i,n in batch))
  q=b.new_page(viewport={'width':1600,'height':146})
  q.goto(file.resolve().as_uri())
  metrics=q.evaluate('''()=>Array.from(document.images).map(im=>{
   if(!im.naturalWidth)throw Error(im.src)
   const canvas=document.createElement('canvas')
   canvas.width=160;canvas.height=100
   const ctx=canvas.getContext('2d');ctx.drawImage(im,0,0,160,100)
   const data=ctx.getImageData(0,0,160,100).data
   let sum=0,sum2=0
   for(let i=0;i<data.length;i+=4){const v=data[i]*.3+data[i+1]*.6+data[i+2]*.1;sum+=v;sum2+=v*v}
   return +(Math.sqrt(sum2/16000-(sum/16000)**2)).toFixed(2)
  })''')
  checks.extend(zip(batch,metrics))
  q.screenshot(path=f'audit/views-{j//size+1}.jpg',full_page=True,quality=89)
  q.close()
  print('contact sheet',j//size+1,flush=True)
 assert not errors,errors[:1]
 print('lowest luminance deviations',sorted(checks,key=lambda x:x[1])[:10])
 assert all(sd>1 for _,sd in checks)
 if not args.only:Path('audit/render-checks.json').write_text(json.dumps({'webgl_views':len(checks),'errors':errors,'viewport':[484,300],'minimum_luminance_sd':min(sd for _,sd in checks)},indent=2)+'\n')
