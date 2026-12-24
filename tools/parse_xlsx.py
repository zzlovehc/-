# -*- coding: utf-8 -*-
"""解析 平台商品数据.xlsx（无第三方依赖：zipfile + ElementTree）"""
import zipfile, re, sys, json
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
PATH = sys.argv[1] if len(sys.argv) > 1 else 'tmp_src/平台商品数据.xlsx'

z = zipfile.ZipFile(PATH)
# shared strings
shared = []
ss_root = ET.fromstring(z.read('xl/sharedStrings.xml'))
for si in ss_root.findall(NS + 'si'):
    texts = [t.text or '' for t in si.iter(NS + 't')]
    shared.append(''.join(texts))

def col_idx(ref):
    m = re.match(r'([A-Z]+)', ref)
    s = m.group(1)
    n = 0
    for ch in s:
        n = n * 26 + (ord(ch) - 64)
    return n - 1

rows = []
with z.open('xl/worksheets/sheet1.xml') as f:
    # 流式逐行解析
    buf = []
    for event, elem in ET.iterparse(f, events=('end',)):
        if elem.tag == NS + 'row':
            vals = {}
            for c in elem.findall(NS + 'c'):
                ref = c.get('r') or ''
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
                vals[col_idx(ref)] = val
            if vals:
                n = max(vals) + 1
                rows.append([vals.get(i) for i in range(n)])
            elem.clear()

header = rows[0]
data = rows[1:]

def clean(v):
    if v is None:
        return ''
    return str(v).strip()

out = []
for r in data:
    r = r + [''] * (len(header) - len(r))
    out.append({header[i]: clean(r[i]) for i in range(len(header))})

# 统计
stats = {
    'rows': len(out),
    'cols': len(header),
    'header': header,
    'unique_name': len({o['商品名称'] for o in out}),
    'unique_store': len({o['门店ID'] for o in out}),
    'unique_sku': len({o['sku_id'] for o in out}),
    'unique_code': len({o['店内码/货号'] for o in out}),
    'unique_storecat': sorted({o['店内分类'] for o in out}),
    'unique_cat': sorted({o['商品类目名称'] for o in out}),
    'platforms': sorted({o['所属平台'] for o in out}),
    'cities': sorted({o['省份/城市'] for o in out}),
    'status': sorted({o['售卖状态'] for o in out}),
    'selltime': sorted({o['可售时间'] for o in out})[:8],
    'recommend': sorted({o['力荐'] for o in out}),
    'sample': out[:2],
}
print(json.dumps(stats, ensure_ascii=False, indent=1)[:4000])
with open('tools/products_raw.json', 'w', encoding='utf-8') as fp:
    json.dump(out, fp, ensure_ascii=False)
print('\nRAW_SAVED', len(out))
