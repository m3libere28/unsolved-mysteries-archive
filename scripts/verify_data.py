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
for i in ids:assert (root/'assets/case-index'/f'{i}.svg').exists()
print(f'PASS {len(catalog)} catalog / {len(reviews)} source reviews / {len(locations)} mapped / {len(images)} licensed images / 411 distinct index artworks')
