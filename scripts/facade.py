"""Approximate the east facade of JN-02-001 using the included CC photo.

A single planar fit cannot establish independent field accuracy. All ordinates
in metres refer to the top of the stone ledge, not to a vertical datum.
"""
import json
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation
photo=Path("data/photos/wangfu.jpg")
assert Image.open(photo).size==(1280,852)
# Manual pixels: eaves, belt, plinth (south and north) and north door sill.
marks=np.array([[103,53],[728,245],[92,304],[728,377],[90,487],[728,470],[728,499]])
def fit(focal,distortion):
 def residual(v):
  h,m,b=v[6:]
  plane=np.array([[0,-h,0],[23,-h,0],[0,-m,0],[23,-m,0],[0,-b,0],[23,-b,0],[23,0,0]])
  cam=Rotation.from_rotvec(v[:3]).apply(plane)+v[3:6]
  uv=cam[:,:2]/cam[:,2:]
  return (uv*(1+distortion*np.sum(uv**2,axis=1,keepdims=True))*1280*focal/22.2+[640,426]-marks).ravel()
 solution=least_squares(residual,[0,-.81,0,-8,2,22,8,4,1])
 assert solution.success
 h,m,b=solution.x[6:]
 return dict(focal_mm=focal,radial_k1=distortion,eave_m=round(h,3),belt_m=round(m,3),
             plinth_m=round(b,3),component_rms_px=round(float(np.mean(solution.fun**2)**.5),3))
samples=[fit(mm,k) for mm in [19,21,23] for k in [-.1,0,.1]]
assert abs(samples[4]['eave_m']-8.4)<.15
out=dict(source=photo.name,width_from_sheet_m=23,clicks_px=marks.tolist(),trials=samples)
Path('audit/facade.json').write_text(json.dumps(out,indent=2)+'\n')
print(samples[4],min(a['eave_m'] for a in samples),max(a['eave_m'] for a in samples))
