"""Extract the Jinan old-town OSM layers with whole rings and relations.

python3 -m pip install osmium==4.4.0 'shapely>=2.1'
curl -fL https://download.geofabrik.de/asia/china/shandong-latest.osm.pbf -o /tmp/shandong.osm.pbf
python3 scripts/osm_extract.py /tmp/shandong.osm.pbf

OSM-derived data © OpenStreetMap contributors, licensed under ODbL 1.0.
"""
import argparse
import hashlib
import json
from collections import Counter
from pathlib import Path

import osmium as osm
import shapely as sh

EXTENT = (116.999, 36.654, 117.034, 36.683)
HERE = Path(__file__).resolve().parents[1]


def area_way(tags):
    """Distinguish area ways from closed roads, streams, barriers and tracks."""
    if "area" in tags:
        return tags["area"] == "yes"
    if any(k in tags for k in ("building", "building:part", "landuse", "leisure", "amenity", "area:highway")):
        return True
    if tags.get("waterway") in {"riverbank", "dock", "boatyard"}:
        return True
    if "natural" in tags:
        return tags["natural"] not in {"coastline", "cliff", "tree_row", "ridge"}
    return not any(k in tags for k in ("highway", "railway", "waterway", "barrier", "route", "power"))


def save_feature(obj, geom, result):
    kind = "node" if obj.is_node() else "way"
    oid = obj.id
    if obj.is_area():
        oid = obj.orig_id()
        if not obj.from_way():
            kind = "relation"
    key = f"{kind}/{oid}"
    if geom.geom_type == "MultiPolygon" and len(geom.geoms) == 1:
        geom = geom.geoms[0]
    if not geom.is_valid:
        raise ValueError(f"Invalid geometry: {key}, {sh.is_valid_reason(geom)}")
    if geom.geom_type in {"Polygon", "MultiPolygon"}:
        geom = sh.orient_polygons(geom)
    tags = {k:v for k,v in obj.tags if not k.startswith(("addr:", "contact:", "phone", "email", "website", "fax", "operator:phone"))}
    result[key] = dict(type="Feature", id=key, properties={**tags, "osm_type": kind, "osm_id": oid},
                       geometry=json.loads(sh.to_geojson(geom)))


def extract(path, output):
    roi = sh.box(*EXTENT)
    sh.prepare(roi)
    factory = osm.geom.WKBFactory()
    features = {}
    proc = osm.FileProcessor(path).with_locations().with_areas().with_filter(osm.filter.EmptyTagFilter())
    for obj in proc:
        if obj.is_relation() or "boundary" in obj.tags and obj.tags["boundary"] == "administrative":
            continue
        if obj.is_node():
            if EXTENT[0] <= obj.lon <= EXTENT[2] and EXTENT[1] <= obj.lat <= EXTENT[3]:
                save_feature(obj, sh.Point(obj.lon, obj.lat), features)
            continue
        if obj.is_area() and obj.from_way() and not area_way(obj.tags):
            continue
        try:
            raw = factory.create_multipolygon(obj) if obj.is_area() else factory.create_linestring(obj)
        except (RuntimeError, osm.InvalidLocationError):
            continue
        geom = sh.from_wkb(bytes.fromhex(raw))
        if sh.intersects(roi, geom):
            # The area handler emits closed ways after linear ways.
            save_feature(obj, geom, features)
    data = dict(type="FeatureCollection", source="https://download.geofabrik.de/asia/china/shandong.html",
                timestamp=proc.header.get("osmosis_replication_timestamp"),
                pbf_sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
                attribution="© OpenStreetMap contributors",
                copyright="https://www.openstreetmap.org/copyright",
                license="https://opendatacommons.org/licenses/odbl/1-0/",
                query_extent=EXTENT, features=list(features.values()))
    output.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    print(data["timestamp"], len(features), Counter(f["geometry"]["type"] for f in features.values()))


if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("pbf", type=Path)
    p.add_argument("--output", type=Path, default=HERE / "data/osm.geojson")
    args = p.parse_args()
    extract(args.pbf, args.output)
