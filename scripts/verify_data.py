from pathlib import Path
import json,datetime
root=Path(__file__).resolve().parents[1]
load=lambda name:json.loads((root/name).read_text(encoding='utf8'))
catalog=load('catalog.json');ids={x['id'] for x in catalog}
assert len(ids)==len(catalog)==411
reviews=load('current-reviews.json');assert len({r['id'] for r in reviews})==len(reviews)
for r in reviews:
 assert r['id'] in ids and r['sources']
 datetime.date.fromisoformat(r['checked'])
 finding=r['statusAsOf'];datetime.date.fromisoformat(finding + ('-01' if len(finding)==7 else '-01-01' if len(finding)==4 else ''))
 for u in r['developments']:
  datetime.date.fromisoformat(u['date'] + ('-01' if len(u['date'])==7 else '-01-01' if len(u['date'])==4 else ''));assert u['url'].startswith('https://')
queue=load('review-queue.json');assert len(queue)==411
assert sum(r['reviewState']=='source-reviewed' for r in queue)==len(reviews)
locations=load('locations.json');assert len({x['id'] for x in locations})==len(locations)
for l in locations: assert l['id'] in ids and -90<=l['lat']<=90 and -180<=l['lng']<=180 and l['sourceUrl'] and l['coordinateSource'] and l['accuracy']
images=load('case-images.json');assert len({x['id'] for x in images})==len(images)
for i in images:assert i['id'] in ids and i['sourceUrl'].startswith('https://') and i['rights'] and i['credit'] and i['kind']
rich=[]
for path in sorted(root.glob('rich-*.json')):
 rich.extend(load(path.name))
assert len({d['id'] for d in rich})==len(rich), 'Duplicate rich dossier'
for d in rich:
 assert d['id'] in ids and d['lede'] and d['overview'] and d['facts'] and d['timeline'] and d['sections'] and d['sources'], d['id']
 for section in d['sections']:
  assert section['title'] and section['paragraphs'] and section['sources'],d['id']
 for source in d['sources']:
  assert source['title'] and source['url'].startswith('https://'),d['id']
 for related in d.get('relatedIds', d.get('related',[])):
  assert (related if isinstance(related,str) else related['id']) in ids, (d['id'],related)
for i in ids:assert (root/'assets/case-index'/f'{i}.svg').exists()
visual_ids={i['id'] for i in images}|{r['id'] for r in reviews if r.get('image')}
watch=load('watch-links.json') if (root/'watch-links.json').exists() else []
assert len({w['id'] for w in watch})==len(watch)
for w in watch:
 assert w['id'] in ids and w['videoUrl'].startswith('https://www.youtube.com/watch?v=') and w['matchEvidence'] and w['sourceUrl'] and w['channel']
 datetime.date.fromisoformat(w['checked'])
 if 'timestampSeconds' in w:assert isinstance(w['timestampSeconds'],(int,float)) and w['timestampSeconds']>=0
coverage={'catalogPages':len(catalog),'independentlyReviewed':len(reviews),'awaitingReview':len(catalog)-len(reviews),'inDepthDossiers':len(rich),'awaitingInDepthDossier':len(catalog)-len(rich),'mappedCityReferences':len(locations),'withoutCoordinates':len(catalog)-len(locations),'filesWithSourcedImagery':len(visual_ids),'indexArtworkFallback':len(catalog)-len(visual_ids),'scope':'Official public-gallery records, not a verified list of every broadcast segment.'}
coverage['verifiedYouTubeMatches']=len(watch)
watch_ids={w['id']:w for w in watch}
(root/'watch-queue.json').write_text(json.dumps([{'id':c['id'],'title':c['title'],'state':'metadata-verified-match' if c['id'] in watch_ids else 'awaiting-match','checked':watch_ids[c['id']]['checked'] if c['id'] in watch_ids else None} for c in catalog],indent=2),encoding='utf8')
coverage['outcomesUnconfirmedAfterReview']=sum(r['status']=='Not independently verified' for r in reviews)
if (root/'research/broadcast-segments.json').exists():
 broadcast=load('research/broadcast-segments.json')
 for b in broadcast:
  assert b['title'].strip() and any(ch.isalnum() for ch in b['title']) and len(b['title'])<=200
  assert b['source'].startswith('https://en.wikipedia.org/wiki/List_of_Unsolved_Mysteries_episodes#')
  assert b['catalogId'] is None or b['catalogId'] in ids
  datetime.date.fromisoformat(b['date'])
 coverage['broadcastCandidateOccurrences']=len(broadcast)
 coverage['broadcastIndexScope']='Secondary subject groups, including repeats and aliases; not independently verified unique case files.'
(root/'editorial-coverage.json').write_text(json.dumps(coverage,indent=2),encoding='utf8')
rich_ids={d['id'] for d in rich}
(root/'editorial-queue.json').write_text(json.dumps([{'id':c['id'],'title':c['title'],'readingState':'in-depth' if c['id'] in rich_ids else 'awaiting-enrichment','reviewed':c['id'] in {r['id'] for r in reviews},'hasSourcedImage':c['id'] in visual_ids,'mapped':c['id'] in {l['id'] for l in locations}} for c in catalog],indent=2),encoding='utf8')
print('PASS '+json.dumps(coverage))
