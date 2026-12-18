"""Extract 1 m canopy-height estimates, using the same target bounds as imagery.py."""
from imagery import fetch, write_byte_raster
import numpy as np

TILE = "https://dataforgood-fb-data.s3.us-east-1.amazonaws.com/forests/v2/global/dinov3_global_chm_v2_ml3/chm/1321003322.tif"

if __name__ == "__main__":
    canopy = fetch(TILE, (3218, 3129))
    if not np.isfinite(canopy).all() or canopy.max() > 100:
        raise ValueError("Check canopy height and no-data interpretation")
    write_byte_raster("canopy", canopy)
    print("Area ratio at heights >= 4 m", np.mean(canopy.round() >= 4))
