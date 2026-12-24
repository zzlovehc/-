# -*- coding: utf-8 -*-
"""从三平台订单导出文件提取订单必要字段（不含个人隐私列）。

按表格子代理给出的列结构抽取，输出 tools/tmp_orders_source.json。
仅保留：订单编号 / 平台 / 下单时间 / 完成时间 / 门店 / 门店ID / 城市 /
订单状态 / 配送状态 / 金额 / 商品名 / 数量。京东源文件中身份证、手机号、
住址、健康码等敏感列一律不读取、不落盘。
"""
import json, re, os, zipfile, collections
import xml.etree.ElementTree as ET
from html.parser import HTMLParser

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', 'Documents',
                   'xwechat_files', 'wxid_wtjqwmrlsy2y22_c8a2', 'msg', 'file', '2026-11')
SRC = os.path.normpath(SRC)
OUT = os.path.join(BASE, 'tools', 'tmp_orders_source.json')
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'


def col_idx(ref):
    m = re.match(r'([A-Z]+)', ref or '')
    if not m:
        return 0
    n = 0
    for ch in m.group(1):
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def read_xlsx(path):
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(NS + 'si'):
            shared.append(''.join(t.text or '' for t in si.iter(NS + 't')))
    rows = []
    for _, e in ET.iterparse(z.open('xl/worksheets/sheet1.xml'), events=('end',)):
        if e.tag == NS + 'row':
            d = {}
            for c in e.findall(NS + 'c'):
                t = c.get('t'); v = c.find(NS + 'v'); ie = c.find(NS + 'is')
                if t == 's' and v is not None:
                    val = shared[int(v.text)]
                elif t == 'inlineStr' and ie is not None:
                    val = ''.join(x.text or '' for x in ie.iter(NS + 't'))
                elif v is not None:
                    val = v.text
                else:
                    val = None
                d[col_idx(c.get('r'))] = val
            if d:
                rows.append([d.get(i) for i in range(max(d) + 1)])
            e.clear()
    return rows


class _Table(HTMLParser):
    def __init__(self):
        super().__init__()
        self.rows = []; self.cur = None; self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == 'tr':
            self.cur = []
        elif tag in ('td', 'th') and self.cur is not None:
            self.cell = []

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

    def handle_endtag(self, tag):
        if tag in ('td', 'th') and self.cell is not None:
            self.cur.append(''.join(self.cell).strip()); self.cell = None
        elif tag == 'tr' and self.cur is not None:
            if any(self.cur):
                self.rows.append(self.cur)
            self.cur = None


def read_xls_html(path):
    h = _Table()
    h.feed(open(path, encoding='utf-8', errors='replace').read())
    return h.rows


def cell(row, i):
    v = row[i] if i < len(row) else None
    return '' if v is None else str(v).replace('\t', '').strip()


def norm_time(s):
    s = str(s or '').replace('\t', '').strip()
    m = re.match(r'(\d{4})年(\d{1,2})月(\d{1,2})日\s+(\d{1,2}:\d{2}:\d{2})', s)
    if m:
        return '%s-%02d-%02d %s' % (m.group(1), int(m.group(2)), int(m.group(3)), m.group(4))
    m = re.match(r'(\d{4}-\d{1,2}-\d{1,2})\s+(\d{1,2}:\d{2})(:\d{2})?', s.replace('T', ' '))
    if m:
        return '%s %s%s' % (m.group(1), m.group(2), m.group(3) or ':00')
    return s


def norm_finish(s, day):
    s = str(s or '').replace('\t', '').strip()
    if not s or s == '--':
        return ''
    m = re.match(r'^(\d{1,2}:\d{2})(:\d{2})?$', s)
    if m and day:
        return day + ' ' + ('0' + m.group(1) if len(m.group(1)) == 4 else m.group(1)) + (m.group(2) or ':00')
    return norm_time(s)


def norm_city(s):
    s = str(s or '').replace('\t', '').strip()
    if '-' in s:
        s = s.split('-')[-1]
    s = re.sub(r'(市|地区|自治州|盟)$', '', s).strip()
    return s or '未知'


def num(s):
    s = str(s or '').replace('\t', '').strip()
    if not s or s == '--':
        return 0.0
    try:
        return float(s)
    except ValueError:
        return 0.0


# ---- 门店 ID -> 城市：京东订单导出无城市列，用「京东秒送门店数据.xls」精确补齐 ----
store_city = {}
jd_store_path = os.path.join(SRC, '京东秒送门店数据.xls')
if os.path.exists(jd_store_path):
    import xlrd
    sh = xlrd.open_workbook(jd_store_path).sheet_by_index(0)
    for r in range(1, sh.nrows):
        sid = str(sh.cell_value(r, 0)).strip()
        city = norm_city(sh.cell_value(r, 6))
        if sid and city and sid not in store_city:
            store_city[sid] = city
else:
    stores_path = os.path.join(BASE, 'assets', 'stores.js')
    if os.path.exists(stores_path):
        txt = open(stores_path, encoding='utf-8').read()
        payload = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
        for r in payload['rows']:
            if len(r) > 6 and r[2]:
                store_city[str(r[2]).strip()] = norm_city(r[6])

TB_ST = {'已完结': '订单完成', '已接单': '订单已处理', '已取消': '订单取消', '': '订单已处理'}
TB_SH = {'已完结': '已送达', '已接单': '配送员已经接单', '已取消': '已取消', '': '用户提交订单'}
JD_ST = {'送货完成': '订单完成', '已取消': '订单取消', '配送中': '订单已处理', '等待出库': '订单已处理'}
JD_SH = {'送货完成': '已送达', '已取消': '已取消', '配送中': '配送中', '等待出库': '用户提交订单'}

records = []
stats = {}

# ---- 淘宝闪购 ----
rows = read_xlsx(os.path.join(SRC, '淘宝闪购订单数据导出.xlsx'))
tb_orders = collections.OrderedDict()
for r in rows[1:]:
    no = cell(r, 1)
    if not no or num(r[20]) <= 0:
        continue
    t = norm_time(cell(r, 16))
    st = TB_ST.get(cell(r, 11), '订单已处理')
    rec = tb_orders.get(no)
    if rec is None:
        rec = {'no': no, 'platform': '淘宝闪购', 'time': t,
               'finish': norm_finish(cell(r, 19), t[:10]),
               'store': cell(r, 6), 'storeId': cell(r, 7),
               'city': norm_city(cell(r, 5)), 'status': st,
               'ship': TB_SH.get(cell(r, 11), '配送员已经接单'),
               'amount': num(r[20]), 'items': []}
        tb_orders[no] = rec
    name = cell(r, 27)
    if name:
        rec['items'].append([name, int(num(r[36]))])
records.extend(tb_orders.values())
stats['淘宝闪购'] = {'raw': len(rows) - 1, 'orders': len(tb_orders), 'cityByFile': True}

# ---- 京东秒送（HTML 伪 xls） ----
rows = read_xls_html(os.path.join(SRC, '京东订单管理导出.xls'))
jd_orders = collections.OrderedDict()
jd_miss = set()
for r in rows[1:]:
    no = cell(r, 1)
    if not no or num(r[3]) <= 0:
        continue
    st_raw = cell(r, 29)
    t = norm_time(cell(r, 27))
    sid = cell(r, 9)
    if sid not in store_city:
        jd_miss.add(sid)
    rec = jd_orders.get(no)
    if rec is None:
        rec = {'no': no, 'platform': '京东秒送', 'time': t,
               'finish': norm_time(cell(r, 8)),
               'store': cell(r, 10), 'storeId': sid,
               'city': store_city.get(sid, '未知'),
               'status': JD_ST.get(st_raw, '订单已处理'),
               'ship': JD_SH.get(st_raw, '用户提交订单'),
               'amount': num(r[3]), 'items': []}
        jd_orders[no] = rec
    name = cell(r, 19)
    if name:
        rec['items'].append([name, int(num(r[20]))])
records.extend(jd_orders.values())
stats['京东秒送'] = {'raw': len(rows) - 1, 'orders': len(jd_orders), 'missingCityStores': len(jd_miss)}

# ---- 美团闪购 ----
rows = read_xlsx(os.path.join(SRC, '美团闪购订单.xlsx'))
mt_orders = collections.OrderedDict()
for r in rows[1:]:
    no = cell(r, 1)
    if not no or num(r[10]) <= 0:
        continue
    t = norm_time(cell(r, 2))
    st = cell(r, 7) or '订单已处理'
    if st not in ('订单完成', '订单已处理', '订单取消'):
        st = '订单已处理'
    sh = cell(r, 8) or '用户提交订单'
    if sh not in ('用户提交订单', '配送员已经接单', '配送中', '已送达', '已取消'):
        sh = '用户提交订单'
    rec = mt_orders.get(no)
    if rec is None:
        rec = {'no': no, 'platform': '美团闪购', 'time': t,
               'finish': norm_finish(cell(r, 19), t[:10]),
               'store': cell(r, 3), 'storeId': cell(r, 4),
               'city': norm_city(cell(r, 5)), 'status': st,
               'ship': sh, 'amount': num(r[10]), 'items': []}
        mt_orders[no] = rec
    name = cell(r, 12)
    if name:
        rec['items'].append([name, int(num(r[13]))])
records.extend(mt_orders.values())
stats['美团闪购'] = {'raw': len(rows) - 1, 'orders': len(mt_orders), 'cityByFile': True}

records.sort(key=lambda o: o['time'], reverse=True)
with open(OUT, 'w', encoding='utf-8') as fp:
    json.dump({'source': '三平台订单导出（淘宝闪购 / 京东秒送 / 美团闪购）',
               'stats': stats, 'records': records}, fp, ensure_ascii=False, separators=(',', ':'))
print('output:', OUT)
print('stats:', json.dumps(stats, ensure_ascii=False))
print('total orders:', len(records), 'raw rows:', sum(s['raw'] for s in stats.values()))
print('cities:', sorted({o['city'] for o in records})[:12], '...', len({o['city'] for o in records}))
print('statuses:', collections.Counter(o['status'] for o in records))
print('ships:', collections.Counter(o['ship'] for o in records))
print('date range:', min(o['time'] for o in records), '~', max(o['time'] for o in records))
print('gmv:', round(sum(o['amount'] for o in records), 2))
