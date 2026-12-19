"""Check phone recovery and WebGL storage requests. Run from the project root.

A desktop WebKit iPhone profile exercises the mobile code path. It does not
reproduce iOS process limits. Byte estimates are cumulative allocation calls
during boot, excluding the compositor, canvas backing stores and driver overhead.
"""
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json, sys
from pathlib import Path
from threading import Thread
from urllib.parse import urlencode
from playwright.sync_api import sync_playwright

class Handler(SimpleHTTPRequestHandler):
 protocol_version='HTTP/1.1'
 def log_message(self,*args):pass
 def handle(self):
  try:super().handle()
  except (ConnectionResetError,BrokenPipeError):pass

server=ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='dist'))
Thread(target=server.serve_forever,daemon=True).start()
local='http://127.0.0.1:%d/'%server.server_port
base=sys.argv[1] if len(sys.argv)>1 else local
gate='西城根街44号门楼'
query='?'+urlencode(dict(place=gate,v='3.9.0'))
digest=lambda file:sha256(Path(file).read_bytes()).hexdigest()
report={'file_sha256':digest('dist/index.html'),'guide_sha256':digest('dist/guide.html'),
        'profile':'WebKit desktop, iPhone 15 Pro emulation','errors':[]}
measure="""(()=>{
 const result=window.requestsGL={texture:0,targets:0,buffers:0}
 const api=WebGL2RenderingContext.prototype
 for(const key of ['texStorage2D','texStorage3D','renderbufferStorage','renderbufferStorageMultisample','bufferData']){
  const original=api[key]
  api[key]=function(...args){
   if(key==='bufferData')result.buffers+=args[1].byteLength??args[1]
   else if(key.startsWith('tex')){
    const [,levels,format,w,h,depth=1]=args
    for(let i=0;i<Math.floor(levels);i++)
     result.texture+=Math.max(1,w>>i)*Math.max(1,h>>i)*depth*(format===this.RGBA16F?8:4)
   }else{
    const [format,w,h]=args.slice(-3)
    result.targets+=w*h*(format===this.RGBA16F?8:4)*(args.length===5?args[1]:1)
   }
   return original.apply(this,args)
  }
 }
})()"""

def phone(script=''):
 p=b.new_page(**pw.devices['iPhone 15 Pro'],locale='zh-CN',reduced_motion='reduce')
 p.set_default_timeout(65000)
 p.on('pageerror',lambda e:report['errors'].append(str(e)))
 p.on('crash',lambda *_:report['errors'].append('Page crashed'))
 p.on('response',lambda r:report['errors'].append([r.status,r.url]) if r.status>=400 else None)
 if script:p.add_init_script(script)
 return p

def city(p,title=gate):
 # A WebKit navigation committed on the network can still lack a body.
 p.wait_for_function("document.body?.dataset.quality==='mobile'&&!document.querySelector('#loading')")
 p.wait_for_function("n=>document.getElementById('name').textContent===n",arg=title)
 assert p.evaluate("""()=>{
  const canvas=document.getElementById('city'),gl=canvas.getContext('webgl2')
  return canvas.width*canvas.height<=570000&&!gl.isContextLost()&&!gl.getError()&&
    !performance.getEntriesByType('resource').some(e=>/-(base|surface)-/.test(e.name))
 }""")

def picture(p,name=gate):
 p.wait_for_function("""n=>document.getElementById('name')?.textContent===n&&
    document.getElementById('picture')?.naturalWidth===800""",arg=name)
 assert 'guide.html' in p.url
 assert p.evaluate("!document.querySelector('canvas')&&!performance.getEntriesByType('resource').some(e=>e.name.includes('/assets/'))")

with sync_playwright() as pw:
 b=pw.webkit.launch(headless=True)
 report['engine']=b.version
 p=phone(measure)
 response=p.goto(base+query,timeout=150000)
 assert sha256(response.body()).hexdigest()==report['file_sha256']
 city(p)
 p.wait_for_timeout(2400)
 amounts=p.evaluate('window.requestsGL')
 report['startup_requests_bytes']={**amounts,'total':sum(amounts.values())}
 assert 20000000<sum(amounts.values())<145000000,amounts
 print(report,flush=True)
 if base==local:p.screenshot(path='audit/phone-3d.jpg',quality=87,scale='css')
 p.tap('#nextStop')
 p.wait_for_function("n=>document.getElementById('name').textContent!==n",arg=gate)
 p.go_back()
 city(p)
 p.reload()
 city(p)
 report['reload_and_back']=True
 p.evaluate("""()=>{
  const gl=document.querySelector('#city').getContext('webgl2')
  const ext=gl.getExtension('WEBGL_lose_context')
  if(!ext)throw Error('Missing loss simulation extension')
  ext.loseContext()
 }""")
 p.wait_for_url('**/guide.html?*')
 picture(p)
 assert p.is_visible('#notice')
 if base==local:p.screenshot(path='audit/phone-guide.jpg',quality=87,scale='css')
 report['context_loss']=True
 p.tap('#next')
 p.wait_for_function("n=>document.getElementById('name').textContent!==n",arg=gate)
 p.go_back()
 picture(p)
 p.fill('#search','btq')
 p.tap('#results button:first-child')
 picture(p,'趵突泉')
 p.go_back()
 picture(p)
 p.tap('#enter3d')
 city(p)
 p.tap('#layers')
 p.tap('#openGuide')
 picture(p)
 p.close()
 report['guide_search_and_return']=True
 # Recreate this origin in a new browser context, keeping only the
 # persistent record. There is no sessionStorage in the new tab.
 p=phone()
 p.goto(base+query)
 city(p)
 saved=p.context.storage_state()
 assert any(s['name']=='jinan-3d-boot-last' for origin in saved['origins'] for s in origin['localStorage'])
 p.close()
 for suffix,crash in [('',True),('&m=2',False)]:
  ctx=b.new_context(**pw.devices['iPhone 15 Pro'],storage_state=saved,reduced_motion='reduce')
  p=ctx.new_page()
  p.set_default_timeout(65000)
  p.on('pageerror',lambda e:report['errors'].append(str(e)))
  try:p.goto(base+query+suffix,wait_until='commit')
  except Exception:
   if 'guide.html' not in p.url:raise
  if crash:
   p.wait_for_url('**/guide.html?*')
   picture(p)
   assert p.evaluate("!localStorage.getItem('jinan-3d-boot-last')")
   p.tap('#enter3d')
  city(p)
  ctx.close()
 report['restarted_browser']=True
 report['unrelated_link']=True
 for reason,script in [
  ('interrupted_boot',"if(!location.pathname.endsWith('guide.html'))sessionStorage.setItem('jinan-3d-boot',Date.now())"),
  ('storage_disabled',"""for(const key of ['localStorage','sessionStorage'])Object.defineProperty(window,key,{get(){throw Error('private')}})"""),
  ('no_decompression','window.DecompressionStream=undefined'),
  ('no_webgl','window.WebGL2RenderingContext=undefined'),
  ('no_context',"""const get=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...rest){return type.startsWith('webgl')?null:get.call(this,type,...rest)}""")]:
  p=phone(script)
  try:p.goto(base+query,wait_until='commit')
  except Exception:
   if 'guide.html' not in p.url:raise
  p.wait_for_url('**/guide.html?*')
  picture(p)
  assert p.is_visible('#notice')
  if reason=='storage_disabled':
   p.tap('#enter3d')
   city(p)
   assert p.evaluate('!!history.state.jinanBoot')
   p.reload()
   city(p)
  p.close()
  report[reason]=True
  print(reason,'ok',flush=True)
 p=phone()
 response=p.goto(base+'guide.html'+query)
 assert sha256(response.body()).hexdigest()==report['guide_sha256']
 picture(p)
 assert p.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('/guide/')).length") == 1
 p.close()
 report['standalone']=True
 b.close()
server.shutdown()
print(report,flush=True)
assert not report['errors']
if base==local:Path('audit/mobile-review.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
