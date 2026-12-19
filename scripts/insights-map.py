"""Gera caminhos SVG simplificados a partir de BR_UF_2025.zip do IBGE."""
from pathlib import Path
from struct import unpack_from, iter_unpack
from zipfile import ZipFile
import sys
import json
import math


def simplify(points):
    x, y = points[0]
    dx, dy = points[-1][0]-x, points[-1][1]-y
    length = math.hypot(dx, dy)
    if length == 0:
        distances = [math.hypot(a-x, b-y) for a, b in points]
    else:
        distances = [abs(dx*(b-y)-dy*(a-x))/length for a, b in points]
    peak = max(distances)
    if peak < .72:
        return [points[0], points[-1]]
    pivot = distances.index(peak)
    return simplify(points[:pivot+1])[:-1] + simplify(points[pivot:])


with ZipFile(sys.argv[1]) as source:
    shp = source.read('BR_UF_2025.shp')
    dbf = source.read('BR_UF_2025.dbf')
header, stride = unpack_from('<HH', dbf, 8)
result = {}
pos = 100
while pos < len(shp):
    n, size = unpack_from('>ii', shp, pos)
    pos += 8
    row = header+(n-1)*stride
    uf = dbf[row+53:row+55].decode()
    assert unpack_from('<i', shp, pos)[0] == 5 and uf.isalpha()
    parts, count = unpack_from('<ii', shp, pos+36)
    starts = (*unpack_from(f'<{parts}i', shp, pos+44), count)
    start = pos+44+parts*4
    paths = []
    for a, b in zip(starts, starts[1:]):
        coords = iter_unpack('<dd', shp[start+16*a:start+16*b])
        points = list(dict.fromkeys((round(15*(x+74.5)), round(15*(6-y))) for x, y in coords))
        if len(points) < 3:
            continue
        ring = simplify(points+[points[0]])
        if len(ring) >= 4:
            paths.append('M'+' '.join(f'{x},{y}' for x,y in ring[:-1])+'Z')
    result[uf] = dict(name=dbf[row+3:row+53].decode().strip(), path=''.join(paths))
    pos += size*2
assert len(result) == 27 and all(v['path'] for v in result.values())
Path('public/uf-ibge.json').write_text(json.dumps(result, ensure_ascii=False, sort_keys=True)+'\n')

