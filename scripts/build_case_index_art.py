"""Create distinct factual index artwork, never simulated case photographs."""
import json,html,re,textwrap,hashlib
from pathlib import Path
root=Path(__file__).resolve().parents[1]
cases=json.loads((root/'catalog.json').read_text(encoding='utf8'))
loc={x['id']:x for x in json.loads((root/'locations.json').read_text(encoding='utf8'))}
out=root/'assets/case-index';out.mkdir(exist_ok=True)
for i,c in enumerate(cases):
 h=int(hashlib.sha256(c['id'].encode()).hexdigest()[:8],16)
 e=lambda s:html.escape(str(s))
 title=textwrap.wrap(c['title'],width=24)[:4]
 initials=''.join(w[0] for w in re.findall(r'\w+',c['title'])[:2]).upper()
 x=430+h%130
 lines=''.join(f'<path d="M {30+j*31} 420 V {70+(h//(j+1))%250}"/>' for j in range(20))
 title_svg=''.join(f'<text x="48" y="{192+n*49}" font-size="42">{e(t)}</text>' for n,t in enumerate(title))
 place=loc.get(c['id'],{}).get('place','LOCATION NOT YET INDEXED')
 svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="900" height="540" viewBox="0 0 900 540"><defs><linearGradient id="b"><stop stop-color="#152834"/><stop offset="1" stop-color="#070e15"/></linearGradient></defs><rect width="900" height="540" fill="url(#b)"/><g stroke="#8dadae" opacity=".10">{lines}</g><circle cx="{x}" cy="250" r="185" fill="none" stroke="#bca776" stroke-width="1" opacity=".25"/><circle cx="{x}" cy="250" r="138" fill="none" stroke="#bca776" stroke-dasharray="3 12" opacity=".2"/><text x="{x}" y="315" text-anchor="middle" fill="#bca776" opacity=".07" font-family="Georgia" font-size="220">{e(initials)}</text><g font-family="Arial,sans-serif" fill="#dfd6bf"><text x="48" y="57" font-size="15" letter-spacing="4">UNSOLVED MYSTERIES / CASE INDEX</text><path d="M48 82 H850" stroke="#829ca3" opacity=".4"/><text x="48" y="122" font-size="14" letter-spacing="3" fill="#c3906b">{e(c['category'].upper())}</text>{title_svg}<text x="48" y="448" font-size="17" fill="#9eb2ba">{e(place)}</text><path d="M48 472 H850" stroke="#829ca3" opacity=".4"/><text x="48" y="505" font-size="12" letter-spacing="1.6">ILLUSTRATED INDEX · NOT A CASE PHOTOGRAPH</text><text x="850" y="505" text-anchor="end" font-size="12">FILE {i+1:03d}</text></g></svg>'''
 (out/(c['id']+'.svg')).write_text(svg,encoding='utf8')
print('Created',len(cases),'distinct case index artworks')
