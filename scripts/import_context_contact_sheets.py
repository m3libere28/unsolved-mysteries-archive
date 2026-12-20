"""Import original labeled context panels; never call generated art authentic evidence."""
import json,sys,re
from pathlib import Path
from PIL import Image

root=Path(__file__).resolve().parents[1]
manifest=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
catalog={c['id']:c for c in json.loads((root/'catalog.json').read_text(encoding='utf8'))}
records={c['id']:c for c in json.loads((root/'case-context-art.json').read_text(encoding='utf8'))}
out=root/'assets/case-context';out.mkdir(exist_ok=True)
for sheet in manifest:
    image=Image.open(sheet['file']).convert('RGB')
    cols=sheet['columns'];rows=sheet['rows']
    assert len(sheet['items'])<=cols*rows
    for n,item in enumerate(sheet['items']):
        case_id=item['id'];assert case_id in catalog,case_id
        if item.get('skip'):continue
        row,col=divmod(n,cols)
        panel=image.crop((round(col*image.width/cols),round(row*image.height/rows),round((col+1)*image.width/cols),round((row+1)*image.height/rows)))
        # Normalize original art to a photographic print; never crop authentic source photographs.
        target=1.5
        if panel.width/panel.height>target:
            width=round(panel.height*target);left=(panel.width-width)//2
            panel=panel.crop((left,0,left+width,panel.height))
        elif panel.width/panel.height<target:
            height=round(panel.width/target);top=(panel.height-height)//2
            panel=panel.crop((0,top,panel.width,top+height))
        filename=re.sub(r'[^a-zA-Z0-9._-]+','-',case_id)+'.webp'
        panel.save(out/filename,quality=88)
        title=catalog[case_id]['title']
        context=item.get('context',item.get('visualBrief','Original symbolic documentary atmosphere; no exact location is asserted.'))
        records[case_id]={
            'id':case_id,'url':'assets/case-context/'+filename,
            'alt':title+' — original imagined context illustration, not an authentic case photograph',
            'kind':'Original context illustration',
            'caption':'Original imagined editorial context for '+title+'. Not a photograph of the case, an exact location, evidence, or an event reconstruction.',
            'sourceUrl':catalog[case_id]['url'],
            'credit':'Original archive illustration generated with OpenAI imagegen, 2026-12-20',
            'rights':'AI-generated original illustration; no third-party source image copied',
            'contextFact':context,'contextSourceUrl':catalog[case_id]['url'],
            'generated':'2026-12-20','contactSheetPanel':{'row':row+1,'column':col+1},
            'generationSheet':sheet.get('batch','initial24'),
        }
(root/'case-context-art.json').write_text(json.dumps(list(records.values()),ensure_ascii=False,indent=2),encoding='utf8')
print('Context manifest now',len(records),'individual panels')
