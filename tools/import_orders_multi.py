# -*- coding: utf-8 -*-
"""tools/tmp_orders_source.json -> assets/orders.js

保持 window.RZ_ORDERS 既有数据契约不变，使订单管理、数据看板、
城市/门店/渠道看板、经营分析、下载导出、AI 助手自动同步。
"""
import json, os, datetime, collections

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(BASE, 'tools', 'tmp_orders_source.json')
OUT = os.path.join(BASE, 'assets', 'orders.js')

data = json.load(open(SRC, encoding='utf-8'))
records = data['records']

# 平台顺序固定，兼容 app.js 的 platIndex / 颜色 / 权限映射
PLATS = ['京东秒送', '淘宝闪购', '美团闪购']
STATUSES = ['订单已处理', '订单完成', '订单取消']
SHIPS = ['用户提交订单', '配送员已经接单', '配送中', '已送达', '已取消']

for r in records:
    r['platform'] = r['platform'] if r['platform'] in PLATS else '京东秒送'
    if r['status'] not in STATUSES:
        STATUSES.append(r['status'])
    if r['ship'] not in SHIPS:
        SHIPS.append(r['ship'])

names = sorted({it[0] for o in records for it in o['items']})
name_idx = {n: i for i, n in enumerate(names)}

store_map = collections.OrderedDict()
for o in records:
    key = o['storeId'] or o['store']
    if key not in store_map:
        store_map[key] = [key, o['store'], o['city']]
stores = list(store_map.values())
store_idx = {s[0]: i for i, s in enumerate(stores)}

records.sort(key=lambda o: o['time'], reverse=True)
rows = []
for o in records:
    items = []
    for name, qty in o['items']:
        if name in name_idx:
            items.append([name_idx[name], int(qty or 0)])
    rows.append([
        o['no'], o['time'], o['finish'] or '--',
        store_idx[o['storeId'] or o['store']], PLATS.index(o['platform']),
        STATUSES.index(o['status']), SHIPS.index(o['ship']),
        round(float(o['amount']), 2), sum(int(q or 0) for _, q in o['items']), items
    ])

days = sorted(o['time'][:10] for o in records if o['time'])
date_range = days[0] if days and days[0] == days[-1] else (days[0] + ' ~ ' + days[-1] if days else '')
payload = {
    'source': '京东秒送/淘宝闪购/美团闪购订单导出',
    'updated': datetime.datetime.now().strftime('%Y-%m-%d %H:%M'),
    'dateRange': date_range,
    'rawRows': sum(s['raw'] for s in data['stats'].values()),
    'total': len(rows),
    'platforms': PLATS,
    'statuses': STATUSES,
    'ships': SHIPS,
    'cities': sorted({o['city'] for o in records}),
    'names': names,
    'stores': stores,
    'rows': rows,
}
js = '/* 订单数据（三平台订单导出导入，%d 行明细 → %d 单） */\nwindow.RZ_ORDERS = %s;\n' % (
    payload['rawRows'], payload['total'],
    json.dumps(payload, ensure_ascii=False, separators=(',', ':')))
with open(OUT, 'w', encoding='utf-8') as fp:
    fp.write(js)

print('orders:', len(rows), 'rawRows:', payload['rawRows'])
print('platforms:', PLATS, collections.Counter(o['platform'] for o in records))
print('statuses:', STATUSES, collections.Counter(o['status'] for o in records))
print('ships:', SHIPS)
print('cities:', len(payload['cities']), 'stores:', len(stores), 'names:', len(names))
print('gmv:', round(sum(float(o['amount']) for o in records), 2))
print('date:', date_range, 'bytes:', len(js.encode('utf-8')))
