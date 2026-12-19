"""Check the Furong skyline against a single view north through the south gate.

Run from the repository root with Python, scipy, shapely 2, numpy and Pillow.
The reference photo is already in data/photos. No network or image edits.
The approximate gate and bookshop models give 12 geometric landmarks in one
image. A second group of fits constrains the eye height to 1.65 m. Each fit
varies the camera position, orientation and focal length. The gate and shop
are reconstructions; this single-view test can only reveal a contradiction.
"""
import json
import hashlib
from pathlib import Path

from PIL import Image
import numpy as np
import shapely as shp
from scipy.optimize import least_squares
from scipy.spatial.transform import Rotation

PHOTO = Path('data/photos/furong.jpg')
SCENE = Path('data/scene.json')
# For each elevation on the two gate pillars, left and right pixel readings.
# src/streets.js gate(false): two posts 4.36 m apart with 8.2 m tips.
GATE = [
    (0, 256, 1530, 965, 1632),
    (1.51, 280, 1272, 952, 1345),
    (4.37, 314, 805, 928, 782),
    (5.39, 321, 707, 922, 678),
    (8.20, 365, 373, 911, 315),
]
# src/furong-walk.js bookshop(): g.local(-4.93, -80.92, pi/2, ...,
# 12.5/13.8, 8.3/10.4). South frame and ridge points (u, height, d, px, py).
SHOP = [
    [-4.93, 12.03, 80.92-12.5/2, 820, 1033],
    [-4.93-5*8.3/10.4, 13.88, 80.92-7*12.5/13.8, 738, 1008],
]
MARKS = []
for y, left, top, right, down in GATE:
    MARKS.extend([[-2.18, y, 0, left, top], [2.18, y, 0, right, down]])
OBSERVED = np.asarray(MARKS + SHOP, dtype=float)
# Sky visible through the gate above the bookshop, end coordinates exclusive.
PATCH = (705, 853, 782, 946)


def project(points, parameters):
    x, y, d, rx, ry, rz, f = parameters
    orientation = Rotation.from_rotvec([rx, ry, rz]).as_matrix()
    xyz = (np.asarray(points) - [x, y, d]) @ orientation.T
    return np.array([640, 853]) + xyz[:, :2] / xyz[:, 2, None] * [f, -f]


def fit(focal_prior, eye_weight):
    def error(parameters):
        return project(OBSERVED[:, :3], parameters) - OBSERVED[:, 3:]

    def residual(p):
        return np.r_[error(p).ravel(), (p[1]-1.65)*eye_weight,
                     p[-1]-focal_prior if focal_prior else 0]

    answer = least_squares(residual, [-1, 1.65, -8, .24, .13, 0, 1220],
                           bounds=([-5, 1.2, -20, -.7, -.6, -.2, 780],
                                   [6, 2.1, -3, .7, .6, .2, 1750]))
    assert answer.success
    return answer.x, np.mean(error(answer.x)**2)**.5


def find_house():
    houses = json.loads(SCENE.read_text())['buildings']
    hits = []
    for i, (poly, h, *_) in enumerate(houses):
        xz = np.array(poly[0]).reshape(-1, 2)
        shape = shp.Polygon(xz)
        if shape.centroid.distance(shp.Point(-151.638, 505.105)) < .1:
            assert abs(shape.area - 101.38) < .1 and len(poly) == 1
            hits.append((i, xz, h))
    (i, xz, height), = hits
    # Invert src/furong-axis.js frame().
    c, s = np.cos(.065142), np.sin(.065142)
    local = (xz - [-131.75, 594]) @ np.array([[c, -s], [-s, -c]])
    return i, local, height


def sky_blockage(parameters, ring, height):
    # Use the projected faces of the non-convex footprint, never its hull.
    def layer(y):
        return project(np.c_[ring[:, 0], np.full(len(ring), y), ring[:, 1]], parameters)
    a, b = layer(height), layer(0)
    faces = [shp.Polygon([a[i-1], a[i], b[i], b[i-1]]) for i in range(len(ring))]
    silhouette = shp.union_all(faces + [shp.Polygon(a), shp.Polygon(b)])
    patch = shp.box(*PATCH)
    return round(100 * silhouette.intersection(patch).area / patch.area, 2)


if __name__ == '__main__':
    index, ring, current_height = find_house()
    with Image.open(PHOTO) as image:
        assert image.size == (1280, 1707)
        x, y, right, bottom = PATCH
        r, g, b = np.asarray(image)[y:bottom, x:right, :3].reshape(-1, 3).T
    fits = []
    for weight in (50, 10000):
        for f in (None, 920, 1050, 1210, 1370, 1510):
            p, rms = fit(f, weight)
            heights = sorted(set([7.2, 13.88, 20, 25, 39.95, current_height]))
            fits.append(dict(focal_prior_px=f, eye_weight=weight, camera=p.round(5).tolist(),
                             component_rms_px=round(float(rms), 2),
                             coverage_pct={str(h): sky_blockage(p, ring, h) for h in heights}))
    result=dict(building=index, scene_height=current_height, sky_rect=PATCH,
                photo_sha256=hashlib.sha256(PHOTO.read_bytes()).hexdigest(),
                sky_pixels=len(b), blue_pct=round(100*np.mean((b > g) & (g > r) & (b > 150)), 3),
                fits=fits)
    assert result['blue_pct']>99 and current_height==7.2
    for item in fits:
        measured=item['coverage_pct']
        assert measured['39.95']>98 and measured['7.2']==0 and measured['13.88']==0
    Path('audit/skyline.json').write_text(json.dumps(result,indent=2)+'\n')
    print(len(fits),'camera fits',result['sky_pixels'],'sky pixels')
