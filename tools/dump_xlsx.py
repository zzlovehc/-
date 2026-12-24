# -*- coding: utf-8 -*-
"""通用 xlsx 转 JSON（无第三方依赖）"""
import zipfile, re, sys, json
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
PATH = sys.argv[1]
OUT = sys.argv[2] if len(sys.argv) > 2 else 'tools/raw.json'
SHEET = sys.argv[3] if len(sys.argv) > 3 else 'xl/worksheets/sheet1.xml'

z = zipfile.ZipFile(PATH)
shared = []
if 'xl/sharedStrings.xml' in z.namelist():
    for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(NS + 'si'):
        shared.append(''.join(t.text or '' for t in si.iter(NS + 't')))

def col_idx(ref):
    m = re.match(r'([A-Z]+)', ref or '')
    if not m:
        return 0
    n = 0
    for ch in m.group(1):
        n = n * 26 + (ord(ch) - 64)
    return n - 1

rows = []
with z.open(SHEET) as f:
    for event, elem in ET.iterparse(f, events=('end',)):
        if elem.tag == NS + 'row':
            vals = {}
            for c in elem.findall(NS + 'c'):
                t = c.get('t')
                v = c.find(NS + 'v')
                is_el = c.find(NS + 'is')
                if t == 's' and v is not None:
                    val = shared[int(v.text)]
                elif t == 'inlineStr' and is_el is not None:
                    val = ''.join(x.text or '' for x in is_el.iter(NS + 't'))
                elif v is not None:
                    val = v.text
                else:
                    val = None
                vals[col_idx(c.get('r'))] = val
            if vals:
                rows.append([vals.get(i) for i in range(max(vals) + 1)])
            elem.clear()

def clean(v):
    return '' if v is None else str(v).strip()

header = [clean(h) for h in rows[0]]
out = []
for r in rows[1:]:
    r = r + [''] * (len(header) - len(r))
    rec = {header[i]: clean(r[i]) for i in range(len(header)) if header[i]}
    if any(rec.values()):
        out.append(rec)

with open(OUT, 'w', encoding='utf-8') as fp:
    json.dump(out, fp, ensure_ascii=False)

print('HEADER(%d):' % len(header))
for i, h in enumerate(header):
    print('  [%02d] %s' % (i, h))
print('ROWS:', len(out))
print('SAMPLE0:', json.dumps(out[0] if out else {}, ensure_ascii=False))
