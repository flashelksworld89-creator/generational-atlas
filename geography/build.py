"""Atlas adaptation, 17 Dec 2026. Historical Basemaps by André Ourednik and contributors.
GPL-3.0, see LICENSE.txt. Run with Python 3.12 and shapely 2.2.0 from this folder.
Downloads the exact GeoJSON blobs from the public repository into source/.
"""
from pathlib import Path
import json, gzip, hashlib,base64,urllib.request
from shapely.geometry import shape
def compact(a):return json.dumps(a,separators=(',',':'),ensure_ascii=False)
frames={};paths=[];ids={}
for y,sha in json.loads(Path('sources.json').read_text()).items():
 p=Path('source')/y;p.parent.mkdir(exist_ok=True)
 if not p.exists():
  url='https://api.github.com/repos/aourednik/historical-basemaps/git/blobs/'+sha
  p.write_bytes(base64.b64decode(json.load(urllib.request.urlopen(url))['content']))
 b=p.read_bytes()
 assert hashlib.sha1(b'blob %d\0'%len(b)+b).hexdigest()==sha,y
 data=[]
 for f in json.loads(b)['features']:
  if not f['geometry'] or f['geometry']['type'] not in ['Polygon','MultiPolygon']:continue
  m=f['properties'];g=shape(f['geometry'])
  if g.is_empty:continue
  parts=list(g.geoms) if g.geom_type=='MultiPolygon' else [g]
  out=''
  for piece in parts:
   if piece.area<.012 and len(parts)>1:continue
   simple=piece.simplify(.14)
   if simple.geom_type!='Polygon' or simple.is_empty:continue
   for ring in [simple.exterior,*simple.interiors]:
    out+='M'+' '.join('%d,%d'%(round(10*(180+x)),round(10*(90-z))) for x,z,*_ in list(ring.coords)[:-1])+'Z'
  if not out:continue
  if out not in ids:ids[out]=len(paths);paths.append(out)
  c=max(parts,key=lambda x:x.area).representative_point()
  name=m.get('NAME') or ''
  data.append([name,m.get('SUBJECTO') or name,ids[out],round(10*(180+c.x)),round(10*(90-c.y)),round(g.area,3),m.get('BORDERPRECISION') or 0])
 frames[y]=sorted(data,key=lambda r:-r[5])
Path('frames.json').write_text(compact([paths,frames]))
