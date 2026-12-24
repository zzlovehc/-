# -*- coding: utf-8 -*-
"""把「门店信息列表.xlsx」导入为前端数据文件 assets/stores.js

用法：
    python tools/import_stores.py [xlsx路径]

说明：
- 源表为「门店 × 平台」明细（同一门店在 3 个平台各占 1 条记录）
- 无第三方依赖：zipfile + ElementTree 直接解析 xlsx
- 输出 window.RZ_STORES = { cols, rows }，cols 为字段顺序，rows 为按序数组
"""
import sys, os, re, json, zipfile, datetime
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
SRC = sys.argv[1] if len(sys.argv) > 1 else 'tmp_src/store_src.xlsx'
OUT = 'assets/stores.js'

# 源表列 -> 前端字段（顺序即输出 rows 的下标）
COLS = [
    ('所属平台', 'platform'),
    ('门店名称', 'name'),
    ('门店ID', 'storeId'),
    ('内部编码', 'innerCode'),
    ('营业状态', 'status'),
    ('休息/下线原因', 'reason'),
    ('所在城市', 'city'),
    ('门店联系人', 'contact'),
    ('联系电话', 'phone'),
    ('门店地址', 'address'),
    ('统一社会信用代码', 'credit'),
    ('签约主体名称', 'entity'),
    ('营业时间', 'hours'),
    ('配送方式', 'delivery'),
    ('是否接受预定单', 'prepay'),
    ('可接受预订单天数', 'prepayDays'),
]


def read_rows(path):
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        root = ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in root.findall(NS + 'si'):
            shared.append(''.join(t.text or '' for t in si.iter(NS + 't')))

    def col_idx(ref):
        m = re.match(r'([A-Z]+)', ref or 'A')
        n = 0
        for ch in m.group(1):
            n = n * 26 + (ord(ch) - 64)
        return n - 1

    rows = []
    with z.open('xl/worksheets/sheet1.xml') as f:
        for _, elem in ET.iterparse(f, events=('end',)):
            if elem.tag != NS + 'row':
                continue
            vals = {}
            for c in elem.findall(NS + 'c'):
                t = c.get('t')
                v = c.find(NS + 'v')
                ise = c.find(NS + 'is')
                if t == 's' and v is not None:
                    val = shared[int(v.text)]
                elif t == 'inlineStr' and ise is not None:
                    val = ''.join(x.text or '' for x in ise.iter(NS + 't'))
                elif v is not None:
                    val = v.text
                else:
                    val = None
                vals[col_idx(c.get('r'))] = val
            if vals:
                rows.append([vals.get(i) for i in range(max(vals) + 1)])
            elem.clear()
    return rows


def clean(v):
    if v is None:
        return ''
    s = str(v).strip()
    if s in ('None', 'null', '-', '—'):
        return ''
    return s


def main():
    raw = read_rows(SRC)
    header = [clean(h) for h in raw[0]]
    idx = {}
    for col, key in COLS:
        if col not in header:
            raise SystemExit('源表缺少列：' + col)
        idx[key] = header.index(col)

    rows = []
    for r in raw[1:]:
        if not any(clean(x) for x in r):
            continue
        row = []
        for _, key in COLS:
            i = idx[key]
            row.append(clean(r[i]) if i < len(r) else '')
        rows.append(row)

    # 联系电话统一为字符串（避免科学计数法/去零）
    phone_i = idx['phone']
    for row in rows:
        v = row[phone_i]
        if re.fullmatch(r'\d+\.0', v):
            row[phone_i] = v[:-2]

    stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    payload = {
        'updated': stamp,
        'source': os.path.basename(SRC),
        'total': len(rows),
        'cols': [k for _, k in COLS],
        'labels': [c for c, _ in COLS],
        'rows': rows,
    }

    os.makedirs('assets', exist_ok=True)
    with open(OUT, 'w', encoding='utf-8', newline='\n') as fp:
        fp.write('/* 门店信息 · 由 tools/import_stores.py 自动生成，请勿手工编辑\n')
        fp.write('   数据源：%s（门店 × 平台明细）· 生成时间 %s */\n' % (payload['source'], stamp))
        fp.write('window.RZ_STORES = ')
        fp.write(json.dumps(payload, ensure_ascii=False, separators=(',', ':')))
        fp.write(';\n')

    print('rows=%d cols=%d -> %s (%.1f KB)' % (
        len(rows), len(COLS), OUT, os.path.getsize(OUT) / 1024.0))
    from collections import Counter
    print('platform:', dict(Counter(r[0] for r in rows)))
    print('status:', dict(Counter(r[4] for r in rows)))
    print('cities:', len({r[6] for r in rows}))


if __name__ == '__main__':
    main()
