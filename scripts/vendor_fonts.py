"""Vendor the site's existing Latin font faces, retaining original SIL OFL notices."""
from pathlib import Path
import urllib.request,re,hashlib,json,concurrent.futures,os
root=Path(__file__).resolve().parents[1]
out=root/'assets/fonts';out.mkdir(parents=True,exist_ok=True)
css_url='https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700;800&family=DM+Sans:wght@400;500;600;700&family=Libre+Caslon+Display&family=Caveat:wght@400;500;600&display=swap'
request=urllib.request.Request(css_url,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'})
css=urllib.request.urlopen(request).read().decode('utf-8')
blocks=re.findall(r'/\* (latin(?:-ext)?) \*/\s*(@font-face\s*\{.*?\})',css,re.S)
assert blocks
sources={};faces=[]
for subset,block in blocks:
 family=re.search(r"font-family: '([^']+)'",block).group(1)
 url=re.search(r'url\((https:[^)]+)\)',block).group(1)
 name=re.sub(r'[^a-z0-9]+','-',family.lower()).strip('-')+'-'+hashlib.sha256(url.encode()).hexdigest()[:10]+'.woff2'
 sources[url]=name
 faces.append('/* '+subset+' */\n'+block.replace(url,'assets/fonts/'+name))
def fetch(item):
 url,name=item
 request=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0'})
 (out/name).write_bytes(urllib.request.urlopen(request).read())
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:list(pool.map(fetch,sources.items()))
for slug in ['dmsans','barlowcondensed','librecaslondisplay','caveat']:
 url='https://raw.githubusercontent.com/google/fonts/main/ofl/'+slug+'/OFL.txt'
 (out/(slug+'-OFL.txt')).write_bytes(urllib.request.urlopen(url).read())
(root/'fonts.css').write_text('/* Same typography, locally hosted. Licenses: assets/fonts/*-OFL.txt */\n'+'\n'.join(faces)+'\n',encoding='utf-8')
(out/'sources.json').write_text(json.dumps({'license':'SIL Open Font License 1.1; original notices alongside each family','files':sources},indent=2),encoding='utf-8')
print('Vendored',len(sources),'font files;',sum((out/n).stat().st_size for n in sources.values()),'bytes on disk. Browser loads only needed faces.')
