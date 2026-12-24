# -*- coding: utf-8 -*-
"""订单管理数据.xlsx -> assets/orders.js

字段：所属平台 / 日期 / 订单编号 / 下单时间 / 店铺名称 / 店铺ID / 店铺所在城市 /
     订单状态 / 订单配送状态 / 订单总金额 / 商品名称 / 商品销售数量 / 订单完成时间
处理：同一订单编号的多行（多商品）合并为 1 个订单，商品明细汇总为 items。
输出：字典编码，压缩体积。
"""
import json, re, sys, datetime, collections
import zipfile
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
PATH = sys.argv[1] if len(sys.argv) > 1 else 'tmp_src/orders.xlsx'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'assets/orders.js'

z = zipfile.ZipFile(PATH)
shared = []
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
with z.open('xl/worksheets/sheet1.xml') as f:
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

header = [str(h or '').strip() for h in rows[0]]
COL = {h: i for i, h in enumerate(header) if h}


def cell(r, name):
    i = COL[name]
    v = r[i] if i < len(r) else None
    return '' if v is None else str(v).strip()


# ---- 合并同订单号 ----
orders = collections.OrderedDict()
for r in rows[1:]:
    no = cell(r, '订单编号')
    if not no:
        continue
    rec = orders.get(no)
    item = (cell(r, '商品名称'), int(float(cell(r, '商品销售数量') or 0)))
    if rec is None:
        orders[no] = {
            'no': no,
            'platform': cell(r, '所属平台'),
            'date': cell(r, '日期'),
            'time': cell(r, '下单时间'),
            'store': cell(r, '店铺名称'),
            'storeId': cell(r, '店铺ID'),
            'city': cell(r, '店铺所在城市'),
            'status': cell(r, '订单状态'),
            'ship': cell(r, '订单配送状态'),
            'amount': float(cell(r, '订单总金额') or 0),
            'finish': cell(r, '订单完成时间'),
            'items': [item],
        }
    else:
        rec['items'].append(item)

olist = list(orders.values())

# ---- 字典 ----
names = sorted({it[0] for o in olist for it in o['items']})
name_idx = {n: i for i, n in enumerate(names)}

store_key = collections.OrderedDict()
for o in olist:
    store_key[o['storeId']] = [o['storeId'], o['store'], o['city']]
stores = list(store_key.values())
store_idx = {s[0]: i for i, s in enumerate(stores)}

platforms = sorted({o['platform'] for o in olist})
statuses = ['订单已处理', '订单完成', '订单取消']
statuses = [s for s in statuses if any(o['status'] == s for o in olist)] + \
           [s for s in sorted({o['status'] for o in olist}) if s not in statuses]
ships = ['用户提交订单', '配送员已经接单', '配送中', '已送达', '已取消']
ships = [s for s in ships if any(o['ship'] == s for o in olist)] + \
        [s for s in sorted({o['ship'] for o in olist}) if s not in ships]
cities = sorted({o['city'] for o in olist})

# 排序：按下单时间倒序
olist.sort(key=lambda o: o['time'], reverse=True)

out_rows = []
for o in olist:
    out_rows.append([
        o['no'], o['time'], o['finish'],
        store_idx[o['storeId']], platforms.index(o['platform']),
        statuses.index(o['status']), ships.index(o['ship']),
        round(o['amount'], 2),
        sum(it[1] for it in o['items']),
        [[name_idx[n], q] for n, q in o['items']],
    ])

date = olist[0]['date'] if olist else ''
m = re.match(r'(\d{4})(\d{2})(\d{2})-(\d{4})(\d{2})(\d{2})', date)
date_range = ('%s-%s-%s' % (m.group(1), m.group(2), m.group(3))) if m else date

payload = {
    'source': '订单管理数据.xlsx',
    'updated': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'),
    'dateRange': date_range,
    'rawRows': len(rows) - 1,
    'total': len(out_rows),
    'platforms': platforms,
    'statuses': statuses,
    'ships': ships,
    'cities': cities,
    'names': names,
    'stores': stores,
    'rows': out_rows,
}

js = '/* 订单数据（%s 导入，%d 行明细 → %d 单） */\nwindow.RZ_ORDERS = %s;\n' % (
    payload['source'], payload['rawRows'], payload['total'],
    json.dumps(payload, ensure_ascii=False, separators=(',', ':')))
with open(OUT, 'w', encoding='utf-8') as fp:
    fp.write(js)

gmv = sum(o['amount'] for o in olist)
print('orders:', len(out_rows), 'rawRows:', payload['rawRows'])
print('platforms:', platforms)
print('statuses:', statuses, collections.Counter(o['status'] for o in olist))
print('ships:', ships)
print('cities:', len(cities), 'stores:', len(stores), 'names:', len(names))
print('gmv:', round(gmv, 2), 'aov:', round(gmv / len(olist), 2), 'qty:', sum(o[8] for o in out_rows))
print('date:', date_range, 'bytes:', len(js.encode('utf-8')))
