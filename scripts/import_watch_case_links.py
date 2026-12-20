"""Import only episode links explicitly placed in official case watch paragraphs.
No media retrieval; robots respected; two workers, globally paced starts; metadata cache.
Run from anywhere: python scripts/import_watch_case_links.py
"""
import concurrent.futures,datetime,html,json,re,threading,time,urllib.parse,urllib.robotparser
from pathlib import Path
import requests
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'research'; OUT.mkdir(exist_ok=True)
UA='IndependentCaseWatchIndex/1.0 (public case-to-episode link metadata; no media)'
HEAD={'User-Agent':UA}; DATE=datetime.datetime.now(datetime.timezone.utc).isoformat()
lock=threading.Lock(); last=0.; stopped=threading.Event()
def fetch(url):
 global last
 with lock:
  delay=max(0,.35-(time.monotonic()-last))
  if delay: time.sleep(delay)
  last=time.monotonic()
 if stopped.is_set(): raise RuntimeError('Stopped after access denial')
 res=requests.get(url,headers=HEAD,timeout=30)
 if res.status_code in (403,429): stopped.set()
 res.raise_for_status(); res.encoding='utf-8'; return res.text
robots=fetch('https://unsolved.com/robots.txt'); rp=urllib.robotparser.RobotFileParser();rp.parse(robots.splitlines())
terms=fetch('https://unsolved.com/terms-of-use/')
# Terms inspected manually: intellectual-property restrictions; retain only links and short labels.
rows=json.loads((ROOT/'catalog.json').read_text(encoding='utf-8-sig'))
old={}
cache=OUT/'watch-import-coverage.json'
if cache.exists(): old={x['id']:x for x in json.loads(cache.read_text(encoding='utf-8')) .get('records',[])}
def one(case):
 id,url=case['id'],case['url']
 if id in old and old[id].get('result') in ('linked','unmatched'): return old[id]
 base={'id':id,'sourceUrl':url,'checked':DATE}
 if not rp.can_fetch(UA,url):return dict(base,result='robots-disallowed',links=[])
 try:
  body=fetch(url)
  # Paragraph scope, explicit case-watch phrase, precedes comments/footer.
  cutoff=re.search(r'(?:id=["\']comments["\']|<footer\b|class=["\'][^"\']*um-side)',body,re.I)
  if cutoff: body=body[:cutoff.start()]
  links=[]
  for paragraph in re.findall(r'<p\b[^>]*>.*?</p>',body,re.S|re.I):
   text=html.unescape(re.sub('<[^>]+>',' ',paragraph));text=re.sub(r'\s+',' ',text).strip()
   if not re.search(r'Watch this case',text,re.I) or not re.search(r'YouTube',text,re.I):continue
   for href,label in re.findall(r'<a\b[^>]*href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',paragraph,re.S|re.I):
    href=html.unescape(href); u=urllib.parse.urlparse(href);host=u.hostname or '';query=urllib.parse.parse_qs(u.query)
    video=query.get('v',[''])[0] if host in ('www.youtube.com','youtube.com','m.youtube.com') and u.path=='/watch' else u.path.strip('/') if host=='youtu.be' else ''
    if not re.fullmatch(r'[A-Za-z0-9_-]{11}',video):continue
    links.append({'videoId':video,'url':'https://www.youtube.com/watch?v='+video,'publisherLinkUrl':href,'label':html.unescape(re.sub('<[^>]+>','',label)).strip(),'verificationType':'official-case-link','sourceUrl':url,'checked':DATE,'playbackVerified':False,'timestampVerified':False})
  return dict(base,result='linked' if links else 'unmatched',links=links)
 except Exception as e:return dict(base,result='blocked' if stopped.is_set() else 'error',error=str(e),links=[])
records=[]
with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
 for n,record in enumerate(pool.map(one,rows),1):
  records.append(record)
  if n%25==0:print(n,'processed',flush=True)
links=[dict(link,id=x['id']) for x in records for link in x['links']]
counts={s:sum(x['result']==s for x in records) for s in sorted({x['result'] for x in records})}
(OUT/'watch-official-links.json').write_text(json.dumps(links,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
cache.write_text(json.dumps({'checked':DATE,'totalCatalog':len(rows),'counts':counts,'robotsUrl':'https://unsolved.com/robots.txt','robotsText':robots,'termsUrl':'https://unsolved.com/terms-of-use/','termsInspected':True,'method':'Two workers, globally paced 350ms request starts; only explicit case-watch paragraphs; no media or YouTube playback retrieval. Metadata cache retained in records.','limitations':['Publisher links establish case association, not current video availability, rights for embedding, episode number or segment timestamp.','No upload metadata or playback independently checked.','403/429 halts further requests; failures recorded, never bypassed.'],'records':records},indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps(counts),flush=True)
