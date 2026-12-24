# -*- coding: utf-8 -*-
"""生成售后订单数据 assets/aftersales.js
源：京东秒送售后订单.xlsx + 美团闪购售后订单.csv
结构参考 hqdata.js：window.AS_DATA = { updatedAt, platforms: { 平台: {cols, rows, meta} } }
零第三方依赖：zipfile + ElementTree 解析 xlsx，csv 标准库解析。
"""
import zipfile, re, json, csv, os
import xml.etree.ElementTree as ET
from datetime import datetime
NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'

JD = r'C:/Users/liuch/Documents/xwechat_files/wxid_wtjqwmrlsy2y22_c8a2/msg/file/2026-11/京东秒送售后订单.xlsx'
MT = r'C:/Users/liuch/Documents/xwechat_files/wxid_wtjqwmrlsy2y22_c8a2/msg/file/2026-11/美团闪购售后订单.csv'
STORE_JS = 'assets/stores.js'
OUT = 'assets/aftersales.js'


def read_xlsx(P):
    z = zipfile.ZipFile(P)
    shared = []
    try:
        root = ET.fromstring(z.read('xl/sharedStrings.xml'))
        for si in root.findall(NS + 'si'):
            shared.append(''.join(t.text or '' for t in si.iter(NS + 't')))
    except KeyError:
        pass

    def ci(ref):
        s = re.match(r'([A-Z]+)', ref).group(1)
        n = 0
        for ch in s:
            n = n * 26 + (ord(ch) - 64)
        return n - 1

    rows = []
    with z.open('xl/worksheets/sheet1.xml') as f:
        for ev, elem in ET.iterparse(f, events=('end',)):
            if elem.tag == NS + 'row':
                vals = {}
                for c in elem.findall(NS + 'c'):
                    ref = c.get('r') or ''
                    t = c.get('t'); v = c.find(NS + 'v'); ie = c.find(NS + 'is')
                    if t == 's' and v is not None:
                        val = shared[int(v.text)]
                    elif t == 'inlineStr' and ie is not None:
                        val = ''.join(x.text or '' for x in ie.iter(NS + 't'))
                    elif v is not None:
                        val = v.text
                    else:
                        val = None
                    vals[ci(ref)] = val
                if vals:
                    n = max(vals) + 1
                    rows.append([vals.get(i) for i in range(n)])
                elem.clear()
    h = [str(x).strip() if x else '' for x in rows[0]]
    out = []
    for r in rows[1:]:
        out.append({h[i]: (str(r[i]).strip() if i < len(r) and r[i] is not None else '') for i in range(len(h))})
    return h, out


def read_csv(P):
    f = open(P, encoding='gbk')
    rows = list(csv.DictReader(f)); f.close()
    out = [{k.strip(): (v or '').strip() for k, v in r.items()} for r in rows]
    return list(rows[0].keys()) if rows else [], out


def load_store_cities():
    """从 stores.js 提取 storeId -> city 映射（直接解析内嵌 JSON）"""
    s = open(STORE_JS, encoding='utf-8').read()
    i = s.find('{')
    j = s.rfind('}')
    obj = json.loads(s[i:j + 1])
    cols = obj['cols']
    ci = cols.index('storeId'); cc = cols.index('city'); cp = cols.index('platform')
    m = {}
    for r in obj['rows']:
        sid = str(r[ci]).strip()
        if sid and sid not in m:
            m[sid] = {'city': r[cc] or '', 'platform': r[cp] or ''}
    return m


def norm_city(c):
    c = (c or '').strip()
    if not c:
        return ''
    for suf in ['市', '地区', '自治州', '盟']:
        if c.endswith(suf):
            return c
    return c


def day_of(s):
    s = (s or '').strip()
    m = re.match(r'(\d{4}-\d{2}-\d{2})', s)
    return m.group(1) if m else ''


def main():
    store_map = load_store_cities()
    jh, jd = read_xlsx(JD)
    mh, md = read_csv(MT)

    # ===== 京东秒送 =====
    # 列定义（平台原生字段，按业务顺序）
    jd_cols = [
        {'k': 'no', 'l': '服务单号', 'orig': '服务单号', 't': 'id'},
        {'k': 'orderNo', 'l': '订单号', 'orig': '订单号', 't': 'text'},
        {'k': 'applyTime', 'l': '预计送达时间', 'orig': '预计送达开始时间', 't': 'date'},
        {'k': 'store', 'l': '门店名称', 'orig': '门店名称', 't': 'text'},
        {'k': 'storeId', 'l': '门店ID', 'orig': '门店id', 't': 'text'},
        {'k': 'city', 'l': '所在城市', 't': 'text'},
        {'k': 'type', 'l': '售后单类型', 'orig': '售后单类型', 't': 'tag'},
        {'k': 'status', 'l': '售后单状态', 'orig': '售后单状态', 't': 'status'},
        {'k': 'reason', 'l': '售后原因', 'orig': '售后原因', 't': 'text'},
        {'k': 'amount', 'l': '服务单金额', 'orig': '服务单金额', 't': 'money'},
        {'k': 'freight', 'l': '售后运费', 'orig': '售后运费', 't': 'money'},
        {'k': 'desc', 'l': '问题描述', 'orig': '问题描述', 't': 'text'},
        {'k': 'operator', 'l': '操作人', 'orig': '操作人', 't': 'text'},
        {'k': 'auditor', 'l': '审核人', 'orig': '审核人', 't': 'text'},
        {'k': 'carrier', 'l': '承运商', 'orig': '承运商', 't': 'text'},
        {'k': 'waybill', 'l': '运单号', 'orig': '运单号', 't': 'text'},
        {'k': 'source', 'l': '售后来源', 'orig': '售后来源', 't': 'text'},
        {'k': 'newOrderNo', 'l': '新订单号', 'orig': '新订单号', 't': 'text'},
    ]
    jd_rows = []
    for r in jd:
        sid = (r.get('门店id') or '').strip()
        sm = store_map.get(sid, {})
        city = norm_city(sm.get('city', ''))
        rec = [
            r.get('服务单号', ''), r.get('订单号', ''), r.get('预计送达开始时间', ''),
            r.get('门店名称', ''), sid, city, r.get('售后单类型', ''), r.get('售后单状态', ''),
            r.get('售后原因', ''), r.get('服务单金额', ''), r.get('售后运费', ''),
            r.get('问题描述', ''), r.get('操作人', ''), r.get('审核人', ''),
            r.get('承运商', ''), r.get('运单号', ''), r.get('售后来源', ''), r.get('新订单号', ''),
        ]
        jd_rows.append(rec)

    # ===== 美团闪购 =====
    mt_cols = [
        {'k': 'no', 'l': '订单编号', 'orig': '订单编号', 't': 'id'},
        {'k': 'applyTime', 'l': '下单时间', 'orig': '下单时间', 't': 'date'},
        {'k': 'store', 'l': '店铺名称', 'orig': '店铺名称', 't': 'text'},
        {'k': 'storeId', 'l': '店铺ID', 'orig': '店铺ID', 't': 'text'},
        {'k': 'city', 'l': '店铺所在城市', 'orig': '店铺所在城市', 't': 'text'},
        {'k': 'orderAmount', 'l': '订单总金额', 'orig': '订单总金额（元）', 't': 'money'},
        {'k': 'amount', 'l': '退款金额', 'orig': '退款金额（元）', 't': 'money'},
        {'k': 'desc', 'l': '退款商品', 'orig': '退款商品', 't': 'text'},
        {'k': 'reason', 'l': '商家服务问题', 'orig': '商家服务问题', 't': 'text'},
        {'k': 'type', 'l': '退款类型', 'orig': '退款类型', 't': 'tag'},
        {'k': 'involved', 'l': '平台介入退款', 'orig': '是否平台介入退款', 't': 'tag'},
        {'k': 'shortage', 'l': '缺货退款', 'orig': '是否缺货退款', 't': 'tag'},
    ]
    mt_rows = []
    for r in md:
        city = norm_city(r.get('店铺所在城市', ''))
        rec = [
            r.get('订单编号', ''), r.get('下单时间', ''), r.get('店铺名称', ''),
            r.get('店铺ID', ''), city, r.get('订单总金额（元）', ''), r.get('退款金额（元）', ''),
            r.get('退款商品', ''), r.get('商家服务问题', ''), r.get('退款类型', ''),
            r.get('是否平台介入退款', ''), r.get('是否缺货退款', ''),
        ]
        mt_rows.append(rec)

    data = {
        'updatedAt': datetime.now().strftime('%Y-%m-%d'),
        'sources': {
            '京东秒送': '京东秒送售后订单.xlsx',
            '美团闪购': '美团闪购售后订单.csv',
        },
        'platforms': {
            '京东秒送': {'cols': jd_cols, 'rows': jd_rows, 'count': len(jd_rows)},
            '美团闪购': {'cols': mt_cols, 'rows': mt_rows, 'count': len(mt_rows)},
        },
    }
    with open(OUT, 'w', encoding='utf-8') as fp:
        fp.write('/* 自动生成，请勿手改：tools/import_aftersales.py（源：京东秒送售后订单.xlsx + 美团闪购售后订单.csv） */\n')
        fp.write('window.AS_DATA = ')
        fp.write(json.dumps(data, ensure_ascii=False, separators=(',', ':')))
        fp.write(';\n')
    print('WROTE', OUT)
    print('京东', len(jd_rows), '美团', len(mt_rows), '总', len(jd_rows) + len(mt_rows))
    jd_city = sum(1 for r in jd_rows if r[5])
    print('京东城市补齐', jd_city, '/', len(jd_rows))
    print('京东城市去重', sorted(set(r[5] for r in jd_rows if r[5])))


if __name__ == '__main__':
    main()
