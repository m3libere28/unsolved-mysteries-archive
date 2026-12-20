"""Import public official case-page metadata, never case narratives or images.
Requires Python 3 and requests. Run from project root: python scripts/import_catalog.py
"""
import concurrent.futures, datetime, html, json, re, time
from pathlib import Path
import xml.etree.ElementTree as ET
import requests
ROOT=Path(__file__).resolve().parents[1]
BASE='https://unsolved.com/'
DATE=datetime.datetime.now(datetime.timezone.utc).isoformat()
MAP={'Missing':'Missing persons','UFO':'UFOs','Ghosts':'Paranormal','Psychic':'Paranormal','Murder':'Murders','Wanted':'Wanted','Lost Loves':'Lost loves','Unexplained Death':'Unexplained','Legends':'Legends','Science':'Science','Treasure':'Treasure','Solved':'Solved cases','Missing / Homicide':'Missing persons'}
def get(url):
    for attempt in range(3):
        try:
            r=requests.get(url,timeout=35,headers={'User-Agent':'IndependentCaseCatalog/1.0 (public metadata index)'})
            r.raise_for_status()
            return r.content.decode('utf-8-sig')
        except requests.RequestException:
            if attempt==2: raise
            time.sleep(2+attempt)
def clean(s):
    return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',s))).strip()
def match(pattern,text):
    m=re.search(pattern,text,re.S|re.I)
    return clean(m.group(1)) if m else ''
def page(url):
    t=get(url)
    title=match(r'<h1[^>]*>(.*?)</h1>',t)
    category=match(r'<span class="um-mono">Case Type</span>\s*<span[^>]*>(.*?)</span>',t)
    status=match(r'<span class="um-mono">Status</span>\s*<span[^>]*>(.*?)</span>',t)
    summary=match(r'<span class="wanted_subtitle">(.*?)</span>',t)
    if not summary:
        m=re.search(r'<meta property="og:description" content="([^"]*)"',t)
        summary=html.unescape(m.group(1)) if m else ''
    if summary.startswith('Curious if ') or 'Find Out Answer' in summary:
        summary='Read the official series record for this case and its available updates.'
    # Keep only brief factual metadata; never import narrative or public comments.
    words=summary.split()
    if len(words)>24: summary=' '.join(words[:24])+'…'
    image=re.search(r'<div class="um-phero__media"[^>]*>\s*<img src="([^"]+)"',t)
    if not title: raise ValueError('No case heading: '+url)
    return {'id':url.rstrip('/').split('/')[-1],'title':title,'url':url,'category':MAP.get(category,'Other'),'status':status or 'Unknown','summary':summary or 'Explore the official case record for the available account and updates.','location':'','imageUrl':html.unescape(image.group(1)) if image else '', 'sourceCategories':[category] if category else [],'reviewed':DATE[:10], 'statusNote':'Official archive label; not independently verified current investigative status.'}
def main():
    ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
    sitemap_url=BASE+'gallery-sitemap.xml'
    tree=ET.fromstring(get(sitemap_url))
    urls=list(dict.fromkeys(e.text for e in tree.findall('s:url/s:loc',ns) if e.text and '/gallery/' in e.text))
    print('Discovered',len(urls),'public case URLs',flush=True)
    records=[]; failures=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:
        tasks={pool.submit(page,u):u for u in urls}
        for f in concurrent.futures.as_completed(tasks):
            try: records.append(f.result())
            except Exception as e: failures.append({'url':tasks[f],'error':str(e)})
            if (len(records)+len(failures))%50==0: print('Processed',len(records)+len(failures),flush=True)
    records.sort(key=lambda c:c['title'].casefold())
    (ROOT/'catalog.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf8')
    coverage={'generatedAt':DATE,'scope':'Every case URL in the official public gallery sitemap at retrieval time. This is not a complete list of all broadcast segments or podcast episodes.','source':sitemap_url,'discovered':len(urls),'imported':len(records),'failed':failures,'completeSitemapImport':not failures,'limitations':['Official public gallery pages only; broadcast segments absent from this sitemap are not included.','Status is the official page label, which can lag case developments; no independent police-status verification for bulk records.','Location left blank unless separately curated; no inferred map coordinates.','Image URLs retained solely for provenance; no image files downloaded or licensed.','Brief summaries are source metadata, limited to 24 words; full narratives and public comments are excluded.','Source categories can be broad or historical; solved pages may have no specific crime category.','Podcast, news, video and season pages are outside this case-gallery scope.']}
    (ROOT/'coverage.json').write_text(json.dumps(coverage,ensure_ascii=False,indent=2),encoding='utf8')
    print(json.dumps({k:v for k,v in coverage.items() if k in ['discovered','imported','failed']}),flush=True)
if __name__=='__main__': main()
