# -*- coding: utf-8 -*-
"""把 平台商品数据.xlsx 转成前端数据文件 assets/products.js（字典编码，体积约为原始 JSON 的 1/8）

用法：
  1) python tools/parse_xlsx.py "<xlsx 路径>"   -> tools/products_raw.json
  2) python tools/import_products.py            -> assets/products.js
"""
import json, io, os, datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(BASE, 'tools', 'products_raw.json')
OUT = os.path.join(BASE, 'assets', 'products.js')

rows = json.load(io.open(RAW, encoding='utf-8'))


def num(v, default=0):
    try:
        return float(v)
    except Exception:
        return default


def fmt_num(f):
    """39.9 -> 39.9 ; 39.0 -> 39"""
    return int(f) if float(f).is_integer() else round(f, 2)


names, stores, cats, store_cats, specs, codes, sell_times = [], [], [], [], [], [''], []
names_idx, stores_idx, cats_idx, store_cats_idx, specs_idx, codes_idx, sell_idx = {}, {}, {}, {}, {}, {}, {}

out_rows = []
for r in rows:
    nm = (r.get('商品名称') or '').strip()
    if not nm:
        continue

    if nm not in names_idx:
        names_idx[nm] = len(names)
        names.append(nm)

    sid = (r.get('门店ID') or '').strip()
    sname = (r.get('门店名称') or '').strip()
    city = (r.get('省份/城市') or '').strip()
    skey = sid + '|' + sname
    if skey not in stores_idx:
        stores_idx[skey] = len(stores)
        stores.append([sid, sname, city])

    cat = (r.get('商品类目名称') or '').strip()
    cat_id = (r.get('商品类目ID') or '').strip()
    if cat not in cats_idx:
        cats_idx[cat] = len(cats)
        cats.append([cat_id, cat])

    sc = (r.get('店内分类') or '').strip() or '未分类'
    if sc not in store_cats_idx:
        store_cats_idx[sc] = len(store_cats)
        store_cats.append(sc)

    spec = (r.get('规格名称') or '').strip()
    if spec not in specs_idx:
        specs_idx[spec] = len(specs)
        specs.append(spec)

    code = (r.get('店内码/货号') or '').strip()
    if code not in codes_idx:
        codes_idx[code] = len(codes)
        codes.append(code)

    st = (r.get('可售时间') or '营业全时段').strip() or '营业全时段'
    if st not in sell_idx:
        sell_idx[st] = len(sell_times)
        sell_times.append(st)

    plat = {'京东秒送': 0, '淘宝闪购': 1, '美团闪购': 2}.get((r.get('所属平台') or '').strip(), 0)

    price = num(r.get('价格'))
    disc_raw = (r.get('折扣价') or '').strip()
    disc = None if disc_raw in ('', '无') else num(disc_raw)
    stock = int(num(r.get('库存')))
    status = 1 if (r.get('售卖状态') or '').strip() == '售卖中' else 0
    sales = int(num(r.get('月售')))

    listed = (r.get('首次上线时间') or '').strip()
    if listed in ('0', '', 'None') or not listed[:4].isdigit():
        listed = ''
    else:
        listed = listed[:10]

    near_exp = (r.get('是否临期') or '').strip()

    out_rows.append([
        names_idx[nm], (r.get('sku_id') or '').strip(), codes_idx[code], specs_idx[spec],
        plat, stores_idx[skey], cats_idx[cat], store_cats_idx[sc],
        fmt_num(price), fmt_num(disc) if disc is not None else None, stock, status, sales,
        listed, sell_idx[st], 1 if (r.get('力荐') or '').strip() == '是' else 0, near_exp,
    ])

stamp = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')

def js(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))

buf = io.StringIO()
buf.write('/* 平台商品数据 · 由 tools/import_products.py 自动生成，请勿手工编辑\n')
buf.write('   数据源：平台商品数据.xlsx（爱家/心选平台商品下载）· 生成时间 ' + stamp + ' */\n')
buf.write('window.RZ_PRODUCTS = {\n')
buf.write('  updated: ' + js(stamp) + ',\n')
buf.write('  source: ' + js('平台商品数据.xlsx') + ',\n')
buf.write('  total: ' + str(len(out_rows)) + ',\n')
buf.write('  /* 列顺序：name, sku, code, spec, platform, store, cat, storeCat, price, discount,\n')
buf.write('             stock, status(1售卖中 0已下架), monthSales, listed, sellTime, recommend, nearExp */\n')
buf.write('  names: ' + js(names) + ',\n')
buf.write('  stores: ' + js(stores) + ',\n')
buf.write('  cats: ' + js(cats) + ',\n')
buf.write('  storeCats: ' + js(store_cats) + ',\n')
buf.write('  specs: ' + js(specs) + ',\n')
buf.write('  codes: ' + js(codes) + ',\n')
buf.write('  sellTimes: ' + js(sell_times) + ',\n')
buf.write('  platforms: ' + js(['京东秒送', '淘宝闪购', '美团闪购']) + ',\n')
buf.write('  rows: [\n')
for i, rw in enumerate(out_rows):
    buf.write('   ' + js(rw) + (',' if i < len(out_rows) - 1 else '') + '\n')
buf.write('  ]\n};\n')

content = buf.getvalue()
io.open(OUT, 'w', encoding='utf-8', newline='\n').write(content)

print('rows', len(out_rows))
print('names', len(names), 'stores', len(stores), 'cats', len(cats), 'storeCats', len(store_cats),
      'specs', len(specs), 'codes', len(codes), 'sellTimes', len(sell_times))
print('size %.2f MB' % (len(content.encode('utf-8')) / 1024 / 1024))
