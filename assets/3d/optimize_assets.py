import json,struct,gzip
from pathlib import Path
from PIL import Image
root=Path('assets/3d');d=json.loads((root/'folder-cover-geometry.json').read_text());unique={};vertices=[];indices=[]
for i in range(len(d['positions'])//3):
 key=tuple(d['positions'][i*3:i*3+3]+d['normals'][i*3:i*3+3]+d['uvs'][i*2:i*2+2])
 if key not in unique:unique[key]=len(vertices);vertices.append(key)
 indices.append(unique[key])
# Reorder complete triangles by material; 996 original edge groups become two draws.
by={}
for g in d['groups']:by.setdefault(g['materialIndex'],[]).extend(indices[g['start']:g['start']+g['count']])
indices=[];groups=[]
for material,part in sorted(by.items()):groups.append({'start':len(indices),'count':len(part),'materialIndex':min(1,material)});indices.extend(part)
scale=[max(abs(v[j]) for v in vertices) for j in range(3)];buf=bytearray()
for v in vertices:buf.extend(struct.pack('<hhh',*[round(v[j]/scale[j]*32767) for j in range(3)]))
normalOffset=len(buf)
for v in vertices:buf.extend(struct.pack('<hhh',*[max(-32767,min(32767,round(v[3+j]*32767))) for j in range(3)]))
uvOffset=len(buf)
for v in vertices:buf.extend(struct.pack('<HH',*[max(0,min(65535,round(v[6+j]*65535))) for j in range(2)]))
indexOffset=len(buf);indexType='H' if len(vertices)<65536 else 'I'
for index in indices:buf.extend(struct.pack('<'+indexType,index))
(root/'folder-cover.bin').write_bytes(buf);(root/'folder-cover.mesh').write_bytes(gzip.compress(buf,compresslevel=9,mtime=0))
meta={'width':d['width'],'height':d['height'],'vertexCount':len(vertices),'indexCount':len(indices),'positionScale':scale,'normalOffset':normalOffset,'uvOffset':uvOffset,'indexOffset':indexOffset,'indexType':indexType,'groups':groups,'binary':'folder-cover.mesh','fallbackBinary':'folder-cover.bin','encoding':'gzip-int16-normalized','source':d['source']}
(root/'folder-cover-runtime.json').write_text(json.dumps(meta,separators=(',',':')))
for name,quality in [('folder-master-front',88),('folder-cover-front',88),('folder-stock-albedo',88),('folder-stock-height',78)]:
 im=Image.open(root/(name+'.png'))
 if name.endswith('height'):im=im.convert('L').resize((640,855),Image.Resampling.LANCZOS)
 im.save(root/(name+'.webp'),format='WEBP',quality=quality,method=6)
print('RUNTIME',len(vertices),'vertices',len(indices)//3,'triangles',len(groups),'draw groups',len(buf),'plain bytes',(root/'folder-cover.mesh').stat().st_size,'gzip bytes')
for f in root.glob('*.webp'):print(f.name,f.stat().st_size)

im=Image.open(root/'folder-cover-front.png');mask=im.getchannel('A').point(lambda a:255 if a>16 else 0);im.crop(mask.getbbox()).save(root/'folder-cover-surface.webp',format='WEBP',quality=90,method=6)
base=Image.open(root/'folder-cover-surface.webp')
for suffix,transpose in [('x',Image.Transpose.FLIP_LEFT_RIGHT),('y',Image.Transpose.FLIP_TOP_BOTTOM)]:base.transpose(transpose).save(root/('folder-cover-surface-'+suffix+'.webp'),format='WEBP',quality=90,method=6)
base.transpose(Image.Transpose.FLIP_LEFT_RIGHT).transpose(Image.Transpose.FLIP_TOP_BOTTOM).save(root/'folder-cover-surface-xy.webp',format='WEBP',quality=90,method=6)
