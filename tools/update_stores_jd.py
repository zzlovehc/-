# -*- coding: utf-8 -*-
"""京东秒送门店数据.xls -> 更新 assets/stores.js 中的京东门店记录。

保留淘宝闪购 / 美团闪购原有门店，京东秒送门店用最新导出全量替换。
字段按现有 16 列契约映射，供 app.js 的 decodeStores 直接读取。
"""
import json, os, re, datetime

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(os.path.expanduser('~'), 'Documents', 'xwechat_files',
                   'wxid_wtjqwmrlsy2y22_c8a2', 'msg', 'file', '2026-11',
                   '京东秒送门店数据.xls')
OUT = os.path.join(BASE, 'assets', 'stores.js')


def norm_city(v):
    s = str(v or '').replace('\t', '').strip()
    return s or '未知'


def val(v):
    return str(v if v is not None else '').replace('\t', '').strip()


txt = open(os.path.join(BASE, 'assets', 'stores.js'), encoding='utf-8').read()
payload = json.loads(txt[txt.index('{'):txt.rindex('}') + 1])
keep = [r for r in payload['rows'] if r[0] != '京东秒送']

import xlrd
sh = xlrd.open_workbook(SRC).sheet_by_index(0)
jd = []
for r in range(1, sh.nrows):
    c = [val(sh.cell_value(r, i)) for i in range(sh.ncols)]
    if not c[0] or not c[1]:
        continue
    status = '营业中' if c[16] == '营业' else '已休息'
    jd.append([
        '京东秒送', c[1], c[0], c[3] or c[2],
        status, '', norm_city(c[6]), '', c[10] or c[9], c[11],
        '', c[4], c[8], c[20] or '商家自送', '', ''
    ])

payload['rows'] = keep + jd
payload['total'] = len(payload['rows'])
payload['source'] = '京东秒送门店数据.xls + 门店信息列表_20261112165011.xlsx'
payload['updated'] = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')

js = ('/* 门店信息 · 自动生成，请勿手工编辑\n'
      '   数据源：%s · 生成时间 %s */\nwindow.RZ_STORES = %s;\n' % (
          payload['source'], payload['updated'],
          json.dumps(payload, ensure_ascii=False, separators=(',', ':'))))
with open(OUT, 'w', encoding='utf-8') as fp:
    fp.write(js)

print('stores:', payload['total'], '(京东', len(jd), '保留其它', len(keep), ')')
print('cities:', len(set(r[6] for r in jd)))
print('bytes:', len(js.encode('utf-8')))
