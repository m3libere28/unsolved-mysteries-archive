"""Build compact runtime JSON without dropping any editorial fields."""
from pathlib import Path
import hashlib,json
FILES=['catalog.json','real-cases.json','coverage.json','current-reviews.json','case-images.json','locations.json','dossiers.json','watch-links.json','case-context-art.json']
def build(root):
 out=root/'assets/data';out.mkdir(parents=True,exist_ok=True)
 manifest={};original=compact=0
 for name in FILES:
  source=(root/name).read_bytes();data=json.loads(source)
  encoded=json.dumps(data,ensure_ascii=False,separators=(',',':')).encode('utf-8')
  assert json.loads(encoded)==data
  (out/name).write_bytes(encoded)
  manifest[name]={'sourceSha256':hashlib.sha256(source).hexdigest(),'bytes':len(encoded)}
  original+=len(source);compact+=len(encoded)
 catalog=json.loads((root/'catalog.json').read_text(encoding='utf-8'))
 rich=json.loads((root/'dossiers.json').read_text(encoding='utf-8'))
 context=json.loads((root/'case-context-art.json').read_text(encoding='utf-8'))
 watch=json.loads((root/'watch-links.json').read_text(encoding='utf-8'))
 records=out/'cases';records.mkdir(exist_ok=True)
 for c in catalog:
  payload={'id':c['id'],'dossier':next((r for r in rich if r['id']==c['id']),None),'watch':next((r for r in watch if r['id']==c['id']),None),'context':next((r for r in context if r['id']==c['id']),None)}
  (records/(c['id']+'.json')).write_text(json.dumps(payload,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
 bootstrap=[catalog,json.loads((root/'real-cases.json').read_text(encoding='utf-8')),json.loads((root/'coverage.json').read_text(encoding='utf-8')),json.loads((root/'current-reviews.json').read_text(encoding='utf-8')),json.loads((root/'case-images.json').read_text(encoding='utf-8')),json.loads((root/'locations.json').read_text(encoding='utf-8')),[{'id':r['id'],'pending':True} for r in rich],[],[{k:r[k] for k in ['id','url','kind'] if k in r} for r in context]]
 (out/'bootstrap.json').write_text(json.dumps(bootstrap,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
 (out/'manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
 return original,compact
if __name__=='__main__':
 before,after=build(Path(__file__).resolve().parents[1]);print(f'Runtime JSON: {before} -> {after} bytes, all fields retained')
