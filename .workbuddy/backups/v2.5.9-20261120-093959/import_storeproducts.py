# -*- coding: utf-8 -*-
"""门店商品数据导入：按平台维度重建 assets/products.js

数据源（真实文件）：
  · 京东秒送门店商品.xlsx   —— 京东平台门店商品（50 条，18 原生字段，1 门店）
  · 美团闪购门店商品数据.xlsx —— 美团平台门店商品（18483 条，25 原生字段）

输出保持既有 window.RZ_PRODUCTS 字典编码结构（兼容看板 / 经营指标 / 全局搜索 / 导出），
并新增按平台维度的字段：
  · platforms: ['京东秒送', '美团闪购']（真实平台，去掉了原来均分的假“淘宝闪购”）
  · platformCols: { 平台: [{k,l}, ...] } —— 每个平台的原生列定义（用于详情 / schema 展示）
  · rows 每行末尾追加一个 raw 对象（平台全部原生字段），供详情抽屉展示原生字段。

零第三方依赖：zipfile + ElementTree 解析 xlsx。
"""
import zipfile, re, json, io, os, datetime
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'
BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JD = os.path.join(BASE, '..', '..', 'Documents', 'xwechat_files', 'wxid_wtjqwmrlsy2y22_c8a2', 'msg', 'file', '2026-11', '京东秒送门店商品.xlsx')
MT = os.path.join(BASE, '..', '..', 'Documents', 'xwechat_files', 'wxid_wtjqwmrlsy2y22_c8a2', 'msg', 'file', '2026-11', '美团闪购门店商品数据.xlsx')
STORE_CITY = os.path.join(BASE, 'tools', 'store_city_map.json')
OUT = os.path.join(BASE, 'assets', 'products.js')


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
                    rows.append([vals.get(i) for i in range(max(vals) + 1)])
                elem.clear()
    h = [str(x).strip() if x else '' for x in rows[0]]
    out = []
    for r in rows[1:]:
        if not any(x not in (None, '') for x in r):
            continue
        out.append({h[i]: (str(r[i]).strip() if i < len(r) and r[i] is not None else '') for i in range(len(h))})
    return h, out


def num(v, default=0):
    try:
        return float(v)
    except Exception:
        return default


def fmt_num(f):
    if f is None:
        return None
    return int(f) if float(f).is_integer() else round(f, 2)


def city_of(raw, sid, store_map, fallback=''):
    c = (raw or '').strip()
    if c and c != '全国':
        return c
    return store_map.get(str(sid).strip(), fallback) or fallback


def main():
    store_map = json.load(io.open(STORE_CITY, encoding='utf-8'))
    jh, jd = read_xlsx(JD)
    mh, md = read_xlsx(MT)

    # 平台原生列定义（顺序与源表一致）
    jd_view_cols = [
        {'k': 'no', 'l': '门店编号'}, {'k': 'store', 'l': '门店名称'}, {'k': 'sku', 'l': 'SKU编码'},
        {'k': 'name', 'l': '商品名称'}, {'k': 'code', 'l': '商家商品编号'}, {'k': 'barcode', 'l': '条码'},
        {'k': 'cityRaw', 'l': '销售城市'}, {'k': 'vipPrice', 'l': '会员价'}, {'k': 'price', 'l': '门店价格'},
        {'k': 'spotStock', 'l': '现货库存'}, {'k': 'availStock', 'l': '可用库存'}, {'k': 'statusRaw', 'l': '商品状态'},
        {'k': 'stockStatus', 'l': '库存状态'}, {'k': 'spu', 'l': 'SPU编码'}, {'k': 'spec', 'l': '销售属性名称'},
        {'k': 'guidePrice', 'l': '指导价'}, {'k': 'jdSku', 'l': '京东SKU编码'}, {'k': 'discount', 'l': '普惠到手价'},
    ]
    mt_view_cols = [
        {'k': 'no', 'l': '门店ID'}, {'k': 'store', 'l': '门店名称'}, {'k': 'cityRaw', 'l': '省份/城市'},
        {'k': 'name', 'l': '商品名称'}, {'k': 'code', 'l': '店内码/货号'}, {'k': 'sku', 'l': 'sku_id'},
        {'k': 'listedFull', 'l': '首次上线时间'}, {'k': 'spec', 'l': '规格名称'}, {'k': 'category', 'l': '商品类目名称'},
        {'k': 'catId', 'l': '商品类目ID'}, {'k': 'storeCat', 'l': '店内分类'}, {'k': 'subCatCount', 'l': '所处店内分类数量'},
        {'k': 'price', 'l': '价格'}, {'k': 'stock', 'l': '库存'}, {'k': 'statusRaw', 'l': '售卖状态'},
        {'k': 'sales30', 'l': '月售'}, {'k': 'img', 'l': '商品图片'}, {'k': 'shipMode', 'l': '发货模式'},
        {'k': 'sellTime', 'l': '可售时间'}, {'k': 'recommendRaw', 'l': '力荐'}, {'k': 'prodDate', 'l': '生产日期'},
        {'k': 'expDate', 'l': '到期日期'}, {'k': 'expired', 'l': '是否过期'}, {'k': 'nearExp', 'l': '是否临期'},
        {'k': 'discount', 'l': '折扣价'},
    ]

    names, stores, cats, store_cats, specs, codes, sell_times = [], [], [], [], [], [''], []
    nidx, sidx, cidx, scidx, spidx, coidx, stidx = {}, {}, {}, {}, {}, {}, {}
    platforms = ['京东秒送', '美团闪购']
    pidx = {p: i for i, p in enumerate(platforms)}

    def intern(dct, arr, key):
        k = key if isinstance(key, str) else '\x1f'.join(str(x) for x in key)
        if k not in dct:
            dct[k] = len(arr)
            arr.append(key)
        return dct[k]

    out_rows = []

    # ===== 京东秒送：统一字段 + 原生 raw =====
    for r in jd:
        nm = (r.get('商品名称') or '').strip()
        if not nm:
            continue
        sid = (r.get('门店编号') or '').strip()
        sname = (r.get('门店名称') or '').strip()
        city = city_of(r.get('销售城市'), sid, store_map)
        cat = '包装饮用水'  # 京东源表无类目字段，统一归入包装饮用水
        cat_id = ''
        sc = '未分类'
        spec = (r.get('销售属性名称') or '').strip()
        code = (r.get('商家商品编号') or '').strip()
        sku = (r.get('SKU编码') or '').strip() or (r.get('京东SKU编码') or '').strip()
        st = '营业全时段'
        price = num(r.get('门店价格'))
        disc_raw = (r.get('普惠到手价') or '').strip()
        disc = num(disc_raw) if disc_raw and disc_raw not in ('无', '0') else None
        stock = int(num(r.get('现货库存')))
        status_raw = (r.get('商品状态') or '').strip()
        status = 1 if status_raw == '上架' else 0
        stock_status = (r.get('库存状态') or '').strip()
        listed = ''
        near_exp = ''

        # raw 按 jd_view_cols 顺序存为数组（去 key 名，压缩体积）
        raw = [
            sid, sname, sku, nm, code,
            (r.get('条码') or '').strip(), (r.get('销售城市') or '').strip(),
            (r.get('会员价') or '').strip(), fmt_num(price),
            (r.get('现货库存') or '').strip(), (r.get('可用库存') or '').strip(),
            status_raw, stock_status, (r.get('SPU编码') or '').strip(),
            spec, (r.get('指导价') or '').strip(),
            (r.get('京东SKU编码') or '').strip(), fmt_num(disc),
        ]
        out_rows.append([
            intern(nidx, names, nm), sku, intern(coidx, codes, code), intern(spidx, specs, spec),
            pidx['京东秒送'], intern(sidx, stores, [sid, sname, city]), intern(cidx, cats, [cat_id, cat]),
            intern(scidx, store_cats, sc), fmt_num(price), fmt_num(disc), stock, status, 0,
            listed, intern(stidx, sell_times, st), 0, near_exp, city, raw,
        ])

    # ===== 美团闪购：与既有 import_products.py 映射保持一致 =====
    for r in md:
        nm = (r.get('商品名称') or '').strip()
        if not nm:
            continue
        sid = (r.get('门店ID') or '').strip()
        sname = (r.get('门店名称') or '').strip()
        city = city_of(r.get('省份/城市'), sid, store_map)
        cat = (r.get('商品类目名称') or '').strip()
        cat_id = (r.get('商品类目ID') or '').strip()
        sc = (r.get('店内分类') or '').strip() or '未分类'
        spec = (r.get('规格名称') or '').strip()
        code = (r.get('店内码/货号') or '').strip()
        sku = (r.get('sku_id') or '').strip()
        st = (r.get('可售时间') or '营业全时段').strip() or '营业全时段'
        price = num(r.get('价格'))
        disc_raw = (r.get('折扣价') or '').strip()
        disc = num(disc_raw) if disc_raw and disc_raw not in ('', '无') else None
        stock = int(num(r.get('库存')))
        status = 1 if (r.get('售卖状态') or '').strip() == '售卖中' else 0
        sales = int(num(r.get('月售')))
        listed = (r.get('首次上线时间') or '').strip()
        listed = listed[:10] if listed[:4].isdigit() else ''
        near_exp = (r.get('是否临期') or '').strip()

        # raw 按 mt_view_cols 顺序存为数组
        raw = [
            sid, sname, (r.get('省份/城市') or '').strip(), nm, code, sku,
            (r.get('首次上线时间') or '').strip(), spec, cat, cat_id, sc,
            (r.get('所处店内分类数量') or '').strip(), fmt_num(price),
            (r.get('库存') or '').strip(), (r.get('售卖状态') or '').strip(),
            (r.get('月售') or '').strip(), (r.get('商品图片') or '').strip(),
            (r.get('发货模式') or '').strip(), st, (r.get('力荐') or '').strip(),
            (r.get('生产日期') or '').strip(), (r.get('到期日期') or '').strip(),
            (r.get('是否过期') or '').strip(), near_exp, fmt_num(disc),
        ]
        out_rows.append([
            intern(nidx, names, nm), sku, intern(coidx, codes, code), intern(spidx, specs, spec),
            pidx['美团闪购'], intern(sidx, stores, [sid, sname, city]), intern(cidx, cats, [cat_id, cat]),
            intern(scidx, store_cats, sc), fmt_num(price), fmt_num(disc), stock, status, sales,
            listed, intern(stidx, sell_times, st), 1 if (r.get('力荐') or '').strip() == '是' else 0,
            near_exp, city, raw,
        ])

    stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
    def js(v):
        return json.dumps(v, ensure_ascii=False, separators=(',', ':'))

    buf = io.StringIO()
    buf.write('/* 门店商品数据 · 由 tools/import_storeproducts.py 自动生成，请勿手工编辑\n')
    buf.write('   数据源：京东秒送门店商品.xlsx + 美团闪购门店商品数据.xlsx · 生成时间 ' + stamp + ' */\n')
    buf.write('window.RZ_PRODUCTS = {\n')
    buf.write('  updated: ' + js(stamp) + ',\n')
    buf.write('  source: ' + js('京东秒送门店商品.xlsx / 美团闪购门店商品数据.xlsx') + ',\n')
    buf.write('  total: ' + str(len(out_rows)) + ',\n')
    buf.write('  platforms: ' + js(platforms) + ',\n')
    buf.write('  platformCols: {\n')
    buf.write('    "京东秒送": ' + js(jd_view_cols) + ',\n')
    buf.write('    "美团闪购": ' + js(mt_view_cols) + '\n')
    buf.write('  },\n')
    buf.write('  /* 列顺序：name, sku, code, spec, platform, store, cat, storeCat, price, discount,\n')
    buf.write('             stock, status(1售卖中 0已下架), monthSales, listed, sellTime, recommend, nearExp, city, raw */\n')
    buf.write('  names: ' + js(names) + ',\n')
    buf.write('  stores: ' + js(stores) + ',\n')
    buf.write('  cats: ' + js(cats) + ',\n')
    buf.write('  storeCats: ' + js(store_cats) + ',\n')
    buf.write('  specs: ' + js(specs) + ',\n')
    buf.write('  codes: ' + js(codes) + ',\n')
    buf.write('  sellTimes: ' + js(sell_times) + ',\n')
    buf.write('  rows: [\n')
    for i, rw in enumerate(out_rows):
        buf.write('   ' + js(rw) + (',' if i < len(out_rows) - 1 else '') + '\n')
    buf.write('  ]\n};\n')

    content = buf.getvalue()
    io.open(OUT, 'w', encoding='utf-8', newline='\n').write(content)

    jd_n = sum(1 for r in out_rows if r[4] == 0)
    mt_n = sum(1 for r in out_rows if r[4] == 1)
    print('WROTE', OUT)
    print('京东', jd_n, '美团', mt_n, '总', len(out_rows))
    print('names', len(names), 'stores', len(stores), 'cats', len(cats))
    print('size %.2f MB' % (len(content.encode('utf-8')) / 1024 / 1024))
    jd_city_set = set()
    for rr in out_rows:
        if rr[4] == 0:
            st = stores[rr[5]]
            if isinstance(st, list):
                jd_city_set.add(st[2])
    print('京东城市', jd_city_set)


if __name__ == '__main__':
    main()
