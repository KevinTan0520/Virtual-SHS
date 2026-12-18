"""从 OSM XML 提取校内要素，标准库即可运行。正常构建使用随附的快照。"""
from pathlib import Path
from math import radians, cos, sin
from xml.etree import ElementTree as ET
import json
import sys

ORIGIN = (121.43349, 31.14119)
ROTATION = 16.85
BOUNDARY = 297060234
RELATIONS = [16439316, 16439649, 17604787]


def local(lon, lat):
    east = (lon - ORIGIN[0]) * 95365
    south = (ORIGIN[1] - lat) * 110874
    a = radians(ROTATION)
    return [round(east * cos(a) - south * sin(a), 2),
            round(east * sin(a) + south * cos(a), 2)]


def inside(point, polygon):
    x, y = point
    return sum((z > y) != (w > y) and x < (u - t) * (y - z) / (w - z) + t
               for (t, z), (u, w) in zip(polygon, polygon[1:] + polygon[:1])) % 2 == 1


def extract(src):
    root = ET.parse(src).getroot()
    nodes = {node.get("id"): local(float(node.get("lon")), float(node.get("lat")))
             for node in root.findall("node")}
    ways = {int(way.get("id")): way for way in root.findall("way")}
    relations = {int(r.get("id")): r for r in root.findall("relation")}

    def coords(way):
        pts = [nodes[n.get("ref")] for n in way.findall("nd")]
        if pts[0] == pts[-1] and way.find("tag[@k='highway']") is None:
            pts.pop()
        return pts

    def tags(w):
        return {t.get("k"): t.get("v") for t in w.findall("tag")}

    def midpoint(points):
        return [(max(col) + min(col)) / 2 for col in zip(*points)]

    border = coords(ways[BOUNDARY])
    result = dict(credit="© OpenStreetMap contributors · ODbL 1.0",
                  origin=ORIGIN, rotation=ROTATION, boundaryId=BOUNDARY, boundary=border)
    layers = {k: [] for k in ("buildings", "paths", "lakes", "grounds", "groves", "streets", "blocks")}

    for i, way in sorted(ways.items()):
        t = tags(way)
        if not t:
            continue
        pts = coords(way)
        d = dict(id=i, p=pts)
        x, z = midpoint(pts)
        if t.get("name") in ("百色路", "上中路", "龙川北路", "中环路", "长桥路", "龙临路", "老沪闵路") and "highway" in t:
            if any(-650 < a < 330 and -455 < b < 285 for a, b in pts):
                layers["streets"].append(dict(d, name=t['name'], kind=t['highway']))
            continue
        if not inside([x, z], border):
            if -620 < x < 310 and -450 < z < 270 and t.get("building") not in (None, "no", "carport"):
                layers["blocks"].append(dict(d, levels=t.get("building:levels")))
            continue
        if t.get("name"):
            d["name"] = t["name"]
        if "building" in t:
            if "building:levels" in t:
                d["levels"] = float(t["building:levels"])
            layers["buildings"].append(d)
        elif "highway" in t:
            layers["paths"].append(dict(d, kind=t["highway"]))
        elif t.get("natural") == "water":
            layers["lakes"].append(d)
        elif t.get("natural") == "wood" or t.get("landuse") in ("grass", "forest", "flowerbed"):
            layers["groves"].append(dict(d, kind=t.get("natural", t.get("landuse"))))
        elif any(k in t for k in ("sport", "leisure", "man_made", "place")) or t.get("amenity") == "parking":
            layers["grounds"].append(dict(d, kind=t.get("sport") or t.get("leisure") or t.get("man_made") or t.get("place") or "parking"))

    for i in RELATIONS:
        rel = relations[i]
        t = tags(rel)
        outer = coords(ways[int(rel.find("member[@role='outer']").get("ref"))])
        holes = [coords(ways[int(m.get("ref"))]) for m in rel.findall("member[@role='inner']")]
        d = dict(id=-i, p=outer, holes=holes)
        if "building" in t:
            layers["buildings"].append(dict(d, name=t["name"]))
        else:
            layers["grounds"].append(dict(d, kind=t["sport"]))
    return result, layers


if __name__ == "__main__":
    header, layers = extract(sys.argv[1])
    # 一条要素一行，便于逐栋比对版本差异。
    items = [json.dumps(header, ensure_ascii=False, indent=None)[:-1]]
    for name, rows in layers.items():
        items.append('  "' + name + '": [\n    ' +
                     ',\n    '.join(json.dumps(row, ensure_ascii=False, separators=(',', ':')) for row in rows) +
                     '\n  ]')
        print(name, len(rows))
    Path(sys.argv[2]).write_text(',\n'.join(items) + '\n}\n', encoding="utf8")
