"""Download Mapzen terrain for the distant skyline. No vertical exaggeration."""
from pathlib import Path
import requests,io,math,concurrent.futures
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates
z=11
lng,lat=117.0188,36.670
def xyz(lng,lat):
 return (lng+180)/360*2**z,(1-np.arcsinh(np.tan(np.radians(lat)))/np.pi)*2**(z-1)
cx,cy=map(int,xyz(lng,lat))
def load(tile):
 x,y=tile
 fn=Path(f'/tmp/jinan-{z}-{x}-{y}.png')
 if not fn.exists():
  url=f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'
  r=requests.get(url,timeout=40);r.raise_for_status();fn.write_bytes(r.content)
 a=np.asarray(Image.open(fn)).astype(float)
 return a[:,:,0]*256+a[:,:,1]+a[:,:,2]/256-32768
tiles=[(x,y) for y in range(cy-1,cy+2) for x in range(cx-1,cx+2)]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
 grid=np.block(np.asarray(list(pool.map(load,tiles))).reshape(3,3,256,256).transpose(0,2,1,3).reshape(768,768))
x,y=np.meshgrid(np.arange(-12000,12001,60),np.arange(-12000,12001,60))
u,v=xyz(lng+x/89390,lat-y/110980)
surface=map_coordinates(grid,[(v-cy+1)*256-0.5,(u-cx+1)*256-0.5],order=1)
print(surface.shape,surface.min(),surface.max(),surface[190:211:4,190:211:4])
np.rint(surface).astype('<i2').tofile('data/horizon.bin')
