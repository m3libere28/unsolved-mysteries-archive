from pathlib import Path
import json,datetime
root=Path(__file__).resolve().parents[1]
load=lambda name:json.loads((root/name).read_text(encoding='utf8'))
catalog=load('catalog.json');ids={x['id'] for x in catalog}
assert len(ids)==len(catalog)==411
reviews=load('current-reviews.json');assert len({r['id'] for r in reviews})==len(reviews)
for r in reviews:
 assert r['id'] in ids and r['sources']
 datetime.date.fromisoformat(r['checked']);datetime.date.fromisoformat(r['statusAsOf'])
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
coverage={'catalogPages':len(catalog),'independentlyReviewed':len(reviews),'awaitingReview':len(catalog)-len(reviews),'inDepthDossiers':len(rich),'awaitingInDepthDossier':len(catalog)-len(rich),'mappedCityReferences':len(locations),'withoutCoordinates':len(catalog)-len(locations),'filesWithSourcedImagery':len(visual_ids),'indexArtworkFallback':len(catalog)-len(visual_ids),'scope':'Official public-gallery records, not a verified list of every broadcast segment.'}
(root/'editorial-coverage.json').write_text(json.dumps(coverage,indent=2),encoding='utf8')
rich_ids={d['id'] for d in rich}
(root/'editorial-queue.json').write_text(json.dumps([{'id':c['id'],'title':c['title'],'readingState':'in-depth' if c['id'] in rich_ids else 'awaiting-enrichment','reviewed':c['id'] in {r['id'] for r in reviews},'hasSourcedImage':c['id'] in visual_ids,'mapped':c['id'] in {l['id'] for l in locations}} for c in catalog],indent=2),encoding='utf8')
print('PASS '+json.dumps(coverage))
