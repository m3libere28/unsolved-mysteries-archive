"""Import factual broadcast subject groups; never infer unique cases or current status.
Usage: python scripts/import_broadcast_index.py [--source-json cached-mediawiki.json]
Fetches public MediaWiki parse API with descriptive UA; no article prose stored.
"""
import argparse,json,re,html,unicodedata
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
URL='https://en.wikipedia.org/wiki/List_of_Unsolved_Mysteries_episodes'
def norm(s):return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower())
def clean(s):return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',re.sub(r'<sup\b.*?</sup>','',s,flags=re.S)))).strip()
def main():
 p=argparse.ArgumentParser();p.add_argument('--source-json');args=p.parse_args()
 if args.source_json:d=json.loads(Path(args.source_json).read_text(encoding='utf8'))
 else:
  import requests
  res=requests.get('https://en.wikipedia.org/w/api.php',params=dict(action='parse',page='List_of_Unsolved_Mysteries_episodes',prop='text',format='json'),headers={'User-Agent':'MysteryArchiveScopeAudit/1.0 (metadata research; github.com/m3libere28/unsolved-mysteries-archive)'},timeout=40);res.raise_for_status();d=res.json()
 h=d['parse']['text']['*'];catalog=json.loads((ROOT/'catalog.json').read_text(encoding='utf8'));titles={norm(x['title']):x['id'] for x in catalog}
 categories=['No Category','FBI Ten Most Wanted Fugitives List','The Unexplained','Unexplained Death','Unexplained Deaths','Mysterious Legends','Missing Persons','Wanted','Updates','Update','Solved','Lost Loves','Lost Heirs','Lost','Final Appeal','Amnesia','Fraud','Treasure','Special Alert','Special Bulletin','Missing','Murder','Unexplained','Mystery','Legend','Legends','Fugitive Roll Call','Fugitive Hotline','FBI Alert','Sci-Med','Ghosts','UFO','Robbery','Investigators','Escape','Abduction','Arson','Miracles','Miracle','Medical Mystery']
 boundary=re.compile(r'(?<!\w)(?:'+ '|'.join(re.escape(c) for c in sorted(categories,key=len,reverse=True))+r')(?: with Updates?)?\s*:',re.I)
 valid=[];rejected=[];episodes=set();raw=0;unparsed=0
 for row in re.findall(r'<tr\b[^>]*class="[^"]*vevent[^>]*>.*?</tr>',h,re.S):
  cells=re.findall(r'<t[dh]\b[^>]*>(.*?)</t[dh]>',row,re.S)
  if len(cells)<4:continue
  date=re.search(r'\b(?:19|20)\d\d-\d\d-\d\d\b',row)
  if not date or date.group()>='2008-01-01':continue
  ep=clean(cells[0]);text=clean(cells[2]);matches=list(boundary.finditer(text))
  if not matches:unparsed+=1;rejected.append(dict(episode=ep,date=date.group(),raw=text,reason='No recognized category boundary'));continue
  episodes.add(ep)
  for n,m in enumerate(matches):
   raw+=1;subject=text[m.end():matches[n+1].start() if n+1<len(matches) else len(text)]
   subject=subject.strip(' .\"“”‘’');subject=re.sub(r'\s*\(repeat from [^)]+\)','',subject,flags=re.I).strip(' .\"“”')
   reason=None
   if not re.search('[A-Za-z0-9]',subject):reason='Empty or punctuation-only label'
   elif ':' in subject:reason='Residual category or ambiguous colon'
   elif len(subject)>200:reason='Long concatenated or ambiguous group'
   elif '\"' in subject or '“' in subject or '”' in subject:reason='Unbalanced embedded quotation or ambiguous concatenation'
   item=dict(title=subject,episode=ep,date=date.group(),broadcastCategory=m.group().rstrip(': '),source=URL+'#ep'+ep,provenance='Secondary episode-table subject group; joint names preserved, not unique cases',aliasConfidence='normalized-exact-title' if norm(subject) in titles else 'unmatched-title-needs-alias-review',catalogId=titles.get(norm(subject)),status='Unknown; broadcast category is not current status')
   if reason:rejected.append(dict(episode=ep,date=date.group(),raw=subject,reason=reason))
   else:valid.append(item)
 audit=dict(checked='2026-12-20',catalogRecords=len(catalog),officialScope=dict(mysteries='more than 1300',episodes='over230',source='https://unsolved.com/about/',vaultEpisodes=233,vaultSource='https://unsolved.com/'),source=URL,rawCategoryGroups=raw,validatedCandidateOccurrences=len(valid),uniqueNormalizedCandidateLabels=len({norm(x['title']) for x in valid}),episodeRowsWithRecognizedCategories=len(episodes),unparsedEpisodeRows=unparsed,rejectedItems=len(rejected),exactMatchedOccurrences=sum(bool(x['catalogId']) for x in valid),sampleUnmatchedLabels=sorted({x['title'] for x in valid if not x['catalogId']})[:40],limitations=['Candidates are subject groups, not unique cases. Joint names and semicolons are intentionally preserved.','Updates and repeats create duplicate occurrences. Exact-title mismatch does not prove a missing case.','Dated pre2008 rows only; modern Netflix, Farina repackaging and podcasts excluded.','Secondary metadata needs official episode/broadcast verification; no completeness claim.','Quarantine retains ambiguous groups; no automatic gallery merge.'],reproducibleImportStrategy='python scripts/import_broadcast_index.py; optionally --source-json public MediaWiki parse response')
 for name,data in [('broadcast-segments.json',valid),('broadcast-rejected.json',rejected),('broadcast-scope-audit.json',audit)]: (ROOT/'research'/name).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf8')
 print(json.dumps({k:v for k,v in audit.items() if isinstance(v,int)}))
if __name__=='__main__':main()
