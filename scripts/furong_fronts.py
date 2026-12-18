"""Capture the public frontage directory in order and print annotated sheets."""
from pathlib import Path
from tempfile import TemporaryDirectory
from html import escape
from hashlib import sha256
import json
from playwright.sync_api import sync_playwright

entry=Path('dist/offline.html').resolve()
digest=sha256(entry.read_bytes()).hexdigest()
directory=json.loads(Path('audit/furong-directory.json').read_text())['entries']
errors=[]
columns,rows=4,5
capacity=columns*rows
with sync_playwright() as pw, TemporaryDirectory() as folder:
 root=Path(folder)
 b=pw.chromium.launch(channel='chrome',headless=True,args=['--enable-unsafe-swiftshader'])
 p=b.new_page(viewport=dict(width=1152,height=720),reduced_motion='reduce')
 p.context.set_offline(True)
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text[:200]) if m.type=='error' else None)
 p.goto(entry.as_uri()+'?walk=furong')
 p.locator('#loading').wait_for(state='detached',timeout=35000)
 # Hide the overlay only. Use the same camera, shaders and screen aspect as the viewer.
 p.add_style_tag(content='#walkUI{opacity:0}')
 out=b.new_page()
 for first in range(0,len(directory),capacity):
  batch=directory[first:first+capacity]
  sheet="""<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;display:grid;grid-template-columns:repeat(4,384px);
    background:#132325;color:#fcf5dc;font:16px system-ui}section{height:272px}
  img{display:block;width:384px;height:216px}
  header,footer{padding:2px 10px;line-height:23px;white-space:nowrap}
  b{float:right;color:#ffcf94}footer{font-size:14px;color:#c8dcd8;padding-top:0}
  </style>"""
  for i,r in enumerate(batch,first):
   p.evaluate("""async i=>{
    document.querySelector('#walkShop').click()
    document.querySelector('#walkRows').children[i].click()
    await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))
   }""",i)
   assert p.inner_text('#walkEntry strong')==r['name']
   assert p.get_attribute('#walkEntry a','href')==r['url']
   assert not errors,errors
   p.screenshot(path=root/f'{i}.jpg',quality=96,clip={'x':0,'y':36,'width':1152,'height':648})
   side='西' if r['side']<0 else '东'
   loc='南口' if r['d']<0 else f"{r['d']:g} m"
   sheet+=f"""<section><img src="{i}.jpg">
    <header><b>{side} · {loc}</b>{i+1:03}　{escape(r['name'])}</header>
    <footer>{escape(r['evidence'])}</footer></section>"""
  (root/'index.html').write_text(sheet)
  out.set_viewport_size({'width':384*columns,'height':272*((len(batch)+columns-1)//columns)})
  out.goto((root/'index.html').as_uri())
  assert out.evaluate('()=>[...document.images].every(im=>im.naturalWidth===1152)')
  name=f'audit/furong-fronts-{first//capacity+1}.jpg'
  out.screenshot(path=name,quality=93)
  print(name,len(batch),flush=True)
 out.close();p.close()
assert digest==sha256(entry.read_bytes()).hexdigest() and not errors

version=json.loads(Path('package.json').read_text())['version']
summary=['# 芙蓉街沿街门面索引','',
 '从南向北排序。点击名称打开对应的第一人称取景，点击编号查看同一段的网页截图，点击依据查看出处或说明。网页取景需要联网，离线可用「沿街门面」搜索名称或门牌。双侧同里程先西后东。门面序号只适用于本版，不能当作实际门牌。','',
 '里程以牌楼为零点，按三维模型沿街轴的投影给出，供在同一版里定位。店铺位置、宽度和营业年代有差异。有门牌记录的店也可能缺少外观实拍。详情见[街道资料](furong-shops.md)、[历史实拍](furong-ref.md)和[数据表](furong-directory.json)。','',
 ' | 图号 | 面向 | 约距牌楼 | 网页取景 | 依据及限制 |',' | ---: | --- | ---: | --- | --- |']
for i,r in enumerate(directory,1):
 side='西' if r['side']<0 else '东'
 loc='南口' if r['d']<0 else f"{r['d']:.1f} m"
 url=f'https://babatuobao-bot.github.io/jinan-old-town-3d/dist/?walk=furong&front={i}&v={version}'
 ref=r['url'].removeprefix('https://github.com/babatuobao-bot/jinan-old-town-3d/blob/main/audit/')
 summary.append(f" | [{i:03}](furong-fronts-{1+(i-1)//capacity}.jpg) | {side} | {loc} | [{r['name']}]({url}) | [{r['evidence']}]({ref}) |")
Path('audit/furong-index.md').write_text('\n'.join(summary)+'\n')
