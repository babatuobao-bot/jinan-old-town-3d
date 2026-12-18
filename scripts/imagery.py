"""Extract Sentinel-2 L2A ground-colour and vegetation rasters for Jinan.

Python 3.12 with numpy, rasterio, requests. See audit/imagery.md for provenance.
"""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
import rasterio as rio
import requests
from rasterio.enums import Resampling
from rasterio.transform import from_bounds
from rasterio.warp import reproject, transform_bounds
from rasterio.windows import Window

DATA = Path(__file__).resolve().parents[1] / "data"
BBOX = (116.999, 36.654, 117.034, 36.683)
SHAPE = 322, 313
CRS = "EPSG:4326"
ITEM = "https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2B_50SMF_20260831_0_L2A"


def fetch(asset, shape, *, categorical=False):
    height, width = shape
    with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", GDAL_HTTP_TIMEOUT=40,
                 GDAL_HTTP_MAX_RETRY=2), rio.open(asset) as src:
        bounds = transform_bounds(CRS, src.crs, *BBOX)
        window = src.window(*bounds)
        # Read with enough edge context for reprojection interpolation.
        window = Window(int(window.col_off)-3, int(window.row_off)-3,
                        int(window.width)+8, int(window.height)+8)
        if window.intersection(Window(0, 0, src.width, src.height)) != window:
            raise ValueError("Input raster does not cover requested area")
        samples = src.read(window=window)
        if categorical:
            values, counts = np.unique(samples, return_counts=True)
            print("SCL classes in and around the area", dict(zip(values.tolist(), counts.tolist())))
            if not set(values).issubset({2, 4, 5, 6}):
                raise ValueError("Unexpected cloud, shadow, snow or missing pixels")
        dst = np.zeros((src.count, height, width), dtype=np.float32)
        reproject(samples, dst, src_transform=src.window_transform(window),
                  src_crs=src.crs, dst_crs=CRS,
                  dst_transform=from_bounds(*BBOX, width, height),
                  resampling=Resampling.nearest if categorical else Resampling.bilinear)
        return dst


def write_byte_raster(name, raster):
    data = raster.clip(0, 255).round().astype(np.uint8)
    bands, height, width = data.shape
    target = DATA / f"imagery-{name}.png"
    with rio.Env(GDAL_PAM_ENABLED="NO"), rio.open(
        target, "w", driver="PNG", dtype="uint8", width=width, height=height,
        count=bands, transform=from_bounds(*BBOX, width, height), crs=CRS
    ) as out:
        out.write(data)
    print(target.name, width, height, "range", data.min(), data.max())


def main():
    response = requests.get(ITEM, timeout=45)
    response.raise_for_status()
    item = response.json()
    if not item["properties"].get("earthsearch:boa_offset_applied"):
        raise ValueError("This script assumes an offset-corrected L2A product")
    names = ("scl", "visual", "red", "nir")
    def get(name):
        return fetch(item["assets"][name]["href"], SHAPE, categorical=(name == "scl"))
    with ThreadPoolExecutor(max_workers=4) as pool:
        _, rgb, red, nir = pool.map(get, names)
    if np.any(np.minimum(red, nir) <= 0):
        raise ValueError("No-data samples in the target area")
    ndvi = (nir - red) / (nir + red)
    print("NDVI percentiles", np.percentile(ndvi, [0, 5, 25, 50, 75, 95, 100]))
    write_byte_raster("rgb", rgb)
    write_byte_raster("ndvi", ndvi * 255)


if __name__ == "__main__":
    main()
