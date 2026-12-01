"""Optional maintenance tool (Python fontTools required only to replace font assets).
Run after replacing the four Latin-only WOFF2 files with full-language WOFF2 files.
Verifies one regular face per role; refreshes @font-face declarations and cmap ranges.
"""
from pathlib import Path
import json,re,unicodedata
from fontTools.ttLib import TTFont
root=Path(__file__).resolve().parents[1]
roles={'display':'Playfair Display','body':'Lora','ui':'Be Vietnam Pro','script':'Dancing Script'}
vi='ăâêôơưđắằẳẵặấầẩẫậếềểễệốồổỗộớờởỡợứừửữựáàảãạéèẻẽẹíìỉĩịýỳỷỹỵ'
vi+=vi.upper()
found={}
for file in sorted((root/'public/assets/fonts').glob('*.woff2')):
    font=TTFont(file)
    name=font['name'].getDebugName(1)
    if name not in roles.values(): continue
    if name in found: raise SystemExit(f'Duplicate family: {name}; use one combined regular WOFF2 per family.')
    if font['OS/2'].usWeightClass!=400 or font['head'].macStyle&2: raise SystemExit(f'Expected normal weight 400: {file.name}')
    points=sorted(font.getBestCmap()); ranges=[]
    for n in points:
        if ranges and n==ranges[-1][1]+1: ranges[-1][1]=n
        else: ranges.append([n,n])
    missing=''.join(c for c in vi if ord(c) not in points)
    print(f'{file.name}: {len(points)} mapped characters, missing Vietnamese: {missing or "none"}')
    found[name]={'family':name,'file':file.name,'ranges':ranges}
if set(found)!=set(roles.values()): raise SystemExit('Missing one or more required font families.')
faces={role:found[name] for role,name in roles.items()}
css='\n'.join(f"@font-face {{font-family:'{f['family']}';src:url('../assets/fonts/{f['file']}') format('woff2');font-weight:400;font-style:normal;font-display:swap;}}" for f in faces.values())
p=root/'src/typography.js'; text=p.read_text(encoding='utf-8'); text,n=re.subn(r'^export const fontFaces = .*?;$','export const fontFaces = '+json.dumps(faces,ensure_ascii=False,separators=(',',':'))+';',text,flags=re.M);assert n==1;p.write_text(text,encoding='utf-8')
p=root/'src/styles.css'; text=p.read_text(encoding='utf-8');text,n=re.subn(r'\A(?:@font-face \{[^\n]+\}\n){4}',css+'\n',text);assert n==1;p.write_text(text,encoding='utf-8')
