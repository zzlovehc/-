# -*- coding: utf-8 -*-
"""三平台总部商品库 xlsx -> assets/hqdata.js

源文件（tmp_src/）：
  hq_jd.xlsx  京东秒送总部商品库    sheet 非套餐品（10 条，另有空表 套餐品）
  hq_mt.xlsx  美团闪购总部商品库    sheet 商品下载（第 2 行为字段说明，需跳过，265 条）
  hq_tb.xlsx  淘宝闪购总部商品库    sheet 任务结果（59 条）

自 v2.6.1 起：三平台数据字段统一为京东秒送的 36 列口径。
  美团 / 淘宝导出表的原生字段按映射转换为京东字段，保留各平台自身的数据值；
  原生字段信息仅保留在 sourceCols（字段清单）与 sourceRows（原始行数）中用于溯源。

输出：window.HQ_DATA = { updatedAt, platforms: { 平台: {file,sheet,cols,rows,sourceCols,sourceRows} } }
"""
import zipfile, re, json
import xml.etree.ElementTree as ET

NS = '{http://schemas.openxmlformats.org/spreadsheetml/2006/main}'

PLATFORMS = [
    ('京东秒送', 'tmp_src/hq_jd.xlsx', '非套餐品', 'xl/worksheets/sheet1.xml', []),
    ('美团闪购', 'tmp_src/hq_mt.xlsx', '商品下载', 'xl/worksheets/sheet1.xml', [0]),
    ('淘宝闪购', 'tmp_src/hq_tb.xlsx', '任务结果', 'xl/worksheets/sheet1.xml', []),
]


def col_idx(ref):
    m = re.match(r'([A-Z]+)', ref or '')
    if not m:
        return 0
    n = 0
    for ch in m.group(1):
        n = n * 26 + (ord(ch) - 64)
    return n - 1


def load_rows(path, sheet):
    z = zipfile.ZipFile(path)
    shared = []
    if 'xl/sharedStrings.xml' in z.namelist():
        for si in ET.fromstring(z.read('xl/sharedStrings.xml')).findall(NS + 'si'):
            shared.append(''.join(t.text or '' for t in si.iter(NS + 't')))
    rows = []
    with z.open(sheet) as f:
        for ev, elem in ET.iterparse(f, events=('end',)):
            if elem.tag == NS + 'row':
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
    s = re.sub(r'\s+', ' ', s)
    return s


def brand_of(s):
    m = re.search(r'品牌[:：]\s*([^。；;]+)', s or '')
    return m.group(1).strip() if m else ''


def first(*vals):
    for v in vals:
        s = clean(v)
        if s:
            return s
    return ''


def status_from_shelf(s):
    """美团无独立状态列：按上架占比归一为京东的上架 / 下架。"""
    m = re.search(r'-?\d+(?:\.\d+)?', s or '')
    if not m:
        return ''
    p = float(m.group(0))
    return '上架' if p > 0 else '下架'


def cat_path(*vals):
    return '>'.join([clean(v) for v in vals if clean(v)])


def shop_cat(*vals):
    return '>'.join([clean(v) for v in vals if clean(v)]).replace('；', ';')


def map_to_jd(plat, row, src_cols, jd_cols):
    """把美团 / 淘宝原生行映射为京东 36 列结构的行（保留平台自身数据值）。"""
    r = {src_cols[i]: clean(row[i] if i < len(row) else '') for i in range(len(src_cols))}
    if plat == '美团闪购':
        mapped = {
            'sku编码': first(r.get('app_spu_code'), r.get('店内码/货号')),
            '商品名称': r.get('商品名称', ''),
            '品牌': brand_of(r.get('类目属性', '')),
            '商家sku': r.get('店内码/货号', ''),
            '商家价格': r.get('总部价格', ''),
            '销售城市': '全国',
            '商品状态': status_from_shelf(r.get('上架占比', '')),
            'UPC编码': r.get('条形码(upc/ean等)', ''),
            '店内分类': shop_cat(r.get('店内分类', '')),
            '商品广告词': first(r.get('文字详情'), r.get('商品属性')),
            '重量（kg）': r.get('毛重', ''),
            '限购数量': r.get('起购数', ''),
            '运输属性': r.get('发货模式', ''),
            '创建时间': first(r.get('创建时间')),
            '修改时间': first(r.get('创建时间')),
            '商品编码': r.get('sku_id', ''),
            '销售属性': r.get('规格名称', ''),
            '无理由退货标签': r.get('无理由退货', ''),
            '商品图片': r.get('商品图片', ''),
            '关联门店数(仅门店建品类型商家展示数据)': r.get('商品关联的门店数量', ''),
            '京东APP商品卖点': r.get('商品卖点', ''),
            '商品类目': r.get('商品类目名称', ''),
            '主销品': r.get('力荐', ''),
        }
    else:
        imgs = r.get('图片数量', '')
        mapped = {
            'sku编码': first(r.get('规格自定义ID'), r.get('商品自定义ID')),
            '商品名称': r.get('商品名称', ''),
            '品牌': brand_of(r.get('类目属性', '')),
            '商家sku': r.get('商品自定义ID', ''),
            '商家价格': r.get('售价', ''),
            '销售城市': '全国',
            '商品状态': r.get('商品状态', ''),
            'UPC编码': r.get('商品条形码', ''),
            '店内分类': shop_cat(r.get('（连锁）店铺内一级分类名称'), r.get('（连锁）店铺内二级分类名称')),
            '商品广告词': first(r.get('简介描述'), r.get('商品属性')),
            '重量（kg）': r.get('重量', ''),
            '限购数量': r.get('商品最低起购量', ''),
            '商品编码': r.get('商品条形码', ''),
            '销售属性': r.get('规格', ''),
            '商品图片': '有' if re.search(r'[1-9]', imgs or '') else ('无' if imgs else ''),
            '关联门店数(仅门店建品类型商家展示数据)': r.get('关联门店数', ''),
            '京东APP商品卖点': first(r.get('简介描述'), r.get('商品属性')),
            '商品类目': cat_path(r.get('后台一级类目名称'), r.get('后台二级类目名称'), r.get('后台三级类目名称')),
        }
    return [mapped.get(c, '') for c in jd_cols]


out = {}
jd_cols = []
for name, path, sheet_name, sheet_file, skip in PLATFORMS:
    raw = load_rows(path, sheet_file)
    header = [clean(x) for x in raw[0]]
    body = raw[1:]
    keep = []
    for i, r in enumerate(body):
        if i in skip:
            continue
        r = r + [''] * (len(header) - len(r))
        row = [clean(x) for x in r[:len(header)]]
        if any(row):
            keep.append(row)
    entry = {'file': path.split('/')[-1], 'sheet': sheet_name, 'cols': header, 'rows': keep}
    if name == '京东秒送':
        jd_cols = header
    else:
        entry['rows'] = [map_to_jd(name, r, header, jd_cols) for r in keep]
        entry['sourceCols'] = header
        entry['sourceRows'] = len(keep)
        entry['cols'] = list(jd_cols)
    out[name] = entry
    print('%s: %d 列 / %d 行（原生 %d 列）' % (name, len(entry['cols']), len(entry['rows']), len(header)))

js = '/* 自动生成，请勿手改：tools/import_hq.py（源：tmp_src/hq_*.xlsx；三平台字段统一为京东秒送 36 列） */\n'
js += 'window.HQ_DATA = {\n  updatedAt: "2026-11-20",\n  platforms: '
js += json.dumps(out, ensure_ascii=False, separators=(',', ':'))
js += '\n};\n'
with open('assets/hqdata.js', 'w', encoding='utf-8') as fp:
    fp.write(js)
print('WROTE assets/hqdata.js', len(js), 'chars')
