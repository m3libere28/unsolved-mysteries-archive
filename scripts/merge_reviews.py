"""Merge independently sourced reviews and track every public-gallery file.
No unknown case is assigned a solved/open current status by inference.
"""
import json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cat=json.loads((root/'catalog.json').read_text(encoding='utf8'))
reviews=[]
for p in sorted((root/'research').glob('reviews-*.json')):
 reviews.extend(json.loads(p.read_text(encoding='utf8')))
index={}
valid={c['id'] for c in cat}
for r in reviews:
 assert r['id'] in valid, r['id']
 assert r['id'] not in index, 'Duplicate review '+r['id']
 assert r['sources'] and r['checked'] and 'statusAsOf' in r,r['id']
 assert all(s['url'].startswith('https://') for s in r['sources'])
 index[r['id']]=r
(root/'current-reviews.json').write_text(json.dumps(reviews,ensure_ascii=False,indent=2),encoding='utf8')
queue=[]
for c in cat:
 r=index.get(c['id'])
 queue.append({'id':c['id'],'title':c['title'],'source':c['url'],'officialArchiveStatus':c['status'],'reviewState':'source-reviewed' if r else 'awaiting-review','checked':r['checked'] if r else None,'finding':r['status'] if r else None,'findingAsOf':r['statusAsOf'] if r else None})
(root/'review-queue.json').write_text(json.dumps(queue,ensure_ascii=False,indent=2),encoding='utf8')
coverage={'catalog':len(cat),'sourceReviewed':len(reviews),'awaitingReview':len(cat)-len(reviews),'independentlyUnconfirmedAfterReview':sum(r['status']=='Not independently verified' for r in reviews),'methodology':['Official gallery labels are kept separate from independent findings.','Each independent finding records source date and date checked. Historical findings do not certify present-day status.','Live undated notices record check date and disclose they are not new announcements.','No update found does not mean unresolved. Unreviewed cases retain no inferred current status.','Research prioritizes source-supported changed statuses, active official notices and later court developments; all remaining catalog entries stay in the review queue.']}
(root/'review-coverage.json').write_text(json.dumps(coverage,indent=2),encoding='utf8')
print(json.dumps(coverage,indent=2))
