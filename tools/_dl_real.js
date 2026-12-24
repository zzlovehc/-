  /* ============ 页面：下载中心（任务中心 · 真实文件导出） ============ */

  var DL_KEY = 'rz_downloads_v1';
  var DL_MAX_CHARS = 700000; /* 文件副本总字符上限，超出时旧任务按需重新生成 */
  var DOWNLOADS = [];
  (function loadDownloads() {
    try {
      var raw = localStorage.getItem(DL_KEY);
      if (raw) DOWNLOADS = JSON.parse(raw) || [];
    } catch (e) { }
    if (!Array.isArray(DOWNLOADS)) DOWNLOADS = [];
  })();

  function dlByteLen(s) {
    try { if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s).length; } catch (e) { }
    try { return unescape(encodeURIComponent(s)).length; } catch (e2) { }
    return s.length * 2;
  }
  function dlFmtBytes(n) {
    if (n == null || isNaN(n)) return '—';
    return n >= 1024 * 1024 ? (n / 1024 / 1024).toFixed(2) + ' MB' : (n / 1024).toFixed(1) + ' KB';
  }
  function saveDownloads() {
    var list = DOWNLOADS.slice(0, 60), total = 0, i, j;
    for (i = 0; i < list.length; i++) if (list[i].content) total += list[i].content.length;
    for (i = list.length - 1; i >= 0 && total > DL_MAX_CHARS; i--) {
      if (list[i].content) { total -= list[i].content.length; list[i].content = ''; list[i].archived = true; }
    }
    for (var k = 0; k < 61; k++) {
      try { localStorage.setItem(DL_KEY, JSON.stringify(list)); DOWNLOADS = list; return; }
      catch (e) {
        var idx = -1;
        for (j = list.length - 1; j >= 0; j--) if (list[j].content) { idx = j; break; }
        if (idx < 0) break;
        list[idx].content = ''; list[idx].archived = true;
      }
    }
    DOWNLOADS = list;
  }

  var EXPORT_LABEL = {
    dashboard: '数据看板报表', orders: '订单管理数据', aftersales: '售后订单数据',
    products: '平台商品数据', stores: '门店信息列表', analytics: '门店经营指标分析',
    comp: '商圈竞品分析报告', auth: '店铺授权与绑定列表', logs: '平台接口日志记录',
    integration: '平台对接信息清单'
  };

  /* ---- CSV 基础工具（统一转义，保证 Excel / WPS 可直接打开） ---- */
  function dlCell(v) {
    var s = String(v == null ? '' : v);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function dlText(rows) {
    return rows.map(function (r) { return r.map(dlCell).join(','); }).join('\r\n');
  }
  /* 真实浏览器下载：Blob + ObjectURL；无 Blob 支持时降级 data URI */
  function downloadCsv(text, filename) {
    try {
      var payload = '\ufeff' + (text || '');
      var a = document.createElement('a');
      var url = null;
      if (typeof Blob !== 'undefined' && typeof URL !== 'undefined' && URL.createObjectURL) {
        url = URL.createObjectURL(new Blob([payload], { type: 'text/csv;charset=utf-8' }));
        a.href = url;
      } else {
        a.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(payload);
      }
      a.download = filename;
      a.style.display = 'none';
      (document.body || document.documentElement).appendChild(a);
      a.click();
      setTimeout(function () {
        if (url) { try { URL.revokeObjectURL(url); } catch (e) { } }
        if (a.parentNode) a.parentNode.removeChild(a);
      }, 3000);
      window.__RZ_LAST_DOWNLOAD__ = { name: filename, bytes: dlByteLen(payload), preview: payload.slice(0, 400) };
      return true;
    } catch (e) { toast('下载失败：' + e.message, true); return false; }
  }

  /* ---- 各模块「真实完整明细」CSV 生成：返回 { text, lines, scope } ---- */
  function buildExportCsv(type, opts) {
    opts = opts || {};
    var rows = [], head, list;
    var scope = scopeText();
    var meta = function (title) {
      rows.push(['润泽心选 · ' + title]);
      rows.push(['生成时间', new Date().toLocaleString('zh-CN')]);
      rows.push(['数据范围', scope]);
      rows.push(['操作账号', CUR ? CUR.name : '—']);
      rows.push([]);
    };
    var p2 = function (n) { return (n < 10 ? '0' : '') + n; };

    if (type === 'orders') {
      head = ['所属平台', '日期', '订单编号', '下单时间', '店铺名称', '店铺ID', '店铺所在城市', '订单状态',
        '订单配送状态', '订单总金额', '商品名称', '商品销售数量', '订单完成时间'];
      rows.push(head);
      list = opts.all ? ORDERS.slice() : orderQuery();
      var dateRange = DB.orderSource ? DB.orderSource.dateRange : '';
      list.forEach(function (o) {
        o.items.forEach(function (it) {
          rows.push([o.platform, dateRange, o.no, o.time, o.store, o.storeId, o.city,
            o.status, o.ship, o.amount.toFixed(2), it.name, it.qty, o.finish]);
        });
      });
    } else if (type === 'products') {
      head = ['所属平台', '门店ID', '门店名称', '省份/城市', '商品名称', '店内码/货号', 'sku_id', '首次上线时间',
        '规格名称', '商品类目名称', '商品类目ID', '店内分类', '所处店内分类数量', '价格', '折扣价', '库存',
        '售卖状态', '月售', '商品图片', '发货模式', '可售时间', '力荐', '生产日期', '到期日期', '是否过期', '是否临期'];
      rows.push(head);
      productQuery().forEach(function (p) {
        rows.push([p.platform, p.storeId, p.store, p.city, p.name, p.code === '—' ? '' : p.code, p.sku, p.listed,
          p.spec === '—' ? '' : p.spec, p.category, p.catId, p.storeCat, p.subCatCount, p.price,
          p.discount != null ? p.discount : '无', p.stock, p.status, p.sales30, p.img, p.shipMode, p.sellTime,
          p.recommend ? '是' : '否', p.prodDate || '', p.expDate || '', p.expired || '', p.nearExp || '']);
      });
    } else if (type === 'stores') {
      head = ['所属平台', '门店名称', '门店ID', '内部编码', '营业状态', '休息/下线原因', '所在城市',
        '门店联系人', '联系电话', '门店地址', '统一社会信用代码', '签约主体名称', '营业时间', '配送方式',
        '是否接受预定单', '可接受预订单天数'];
      rows.push(head);
      storeQuery().forEach(function (s) {
        rows.push([s.platform, s.name, s.storeId, s.innerCode, s.status, s.reason, s.city,
          s.contact, s.phone, s.address, s.credit, s.entity, s.hours, s.delivery, s.prepay, s.prepayDays]);
      });
    } else if (type === 'aftersales') {
      var af = state.as;
      list = DB.aftersales.filter(function (a) {
        if (!asInTab(a, af.status)) return false;
        if (af.q && (a.no + a.orderNo + a.customer + a.store).toLowerCase().indexOf(af.q.toLowerCase()) < 0) return false;
        return true;
      });
      head = ['售后单号', '关联订单号', '门店', '客户', '售后类型', '原因', '退款金额(元)', '状态',
        '申请时间', '渠道', 'SLA', '申请说明'];
      rows.push(head);
      list.forEach(function (a) {
        rows.push([a.no, a.orderNo, a.store, a.customer, a.type, a.reason, a.amount, a.status,
          a.applyTime, a.channel, a.sla, a.desc]);
      });
    } else if (type === 'auth') {
      var uf = state.auth;
      list = DB.auths.filter(function (a) {
        if (uf.status !== '全部' && a.status !== uf.status) return false;
        if (uf.platform !== '全部' && a.platform !== uf.platform) return false;
        if (uf.q && (a.store + a.shopId).toLowerCase().indexOf(uf.q.toLowerCase()) < 0) return false;
        return true;
      });
      head = ['授权ID', '门店名称', '门店ID', '所属平台', '店铺ID', '授权状态', '授权范围',
        '到期时间', '最近同步', '负责人'];
      rows.push(head);
      list.forEach(function (a) {
        rows.push([a.id, a.store, a.storeId, a.platform, a.shopId, a.status,
          (a.scope || []).join(' / '), a.expire, a.lastSync, a.owner]);
      });
    } else if (type === 'logs') {
      var lf = state.logs;
      list = visibleLogs().filter(function (l) {
        if (lf.status === '2xx' && l.status >= 300) return false;
        if (lf.status === '4xx' && (l.status < 400 || l.status >= 500)) return false;
        if (lf.status === '5xx' && l.status < 500) return false;
        if (lf.method !== '全部' && l.method !== lf.method) return false;
        if (lf.platform !== '全部' && l.platform !== lf.platform) return false;
        if (lf.api !== '全部' && l.apiName !== lf.api) return false;
        if (lf.q && (l.trace + l.path + l.store + l.platform + l.apiName).toLowerCase().indexOf(lf.q.toLowerCase()) < 0) return false;
        return true;
      });
      head = ['日志ID', '调用时间', '所属平台', '接口类型', '接口路径', '请求方法', '响应码',
        '耗时(ms)', '门店', 'TraceID', '客户端IP', '数据来源'];
      rows.push(head);
      list.forEach(function (l) {
        rows.push([l.id, l.time, l.platform, l.apiName, l.path, l.method, l.status,
          l.latency, l.store, l.trace, l.ip, l.demo ? '对接演示记录' : '真实推送样本']);
      });
    } else if (type === 'integration') {
      meta('平台对接信息清单');
      rows.push(['【平台对接配置】']);
      rows.push(['平台', '合作模式', '连通状态', 'AppKey(脱敏)', 'API 网关', '接口版本', '签名方式',
        '已授权门店', '自动接单', '价格同步', '订单回调', '库存回调', '售后回调',
        '订单轮询', '库存同步频率', '日志样本量', '成功率(%)', '平均耗时(ms)', '最近连通检测']);
      var ints = visibleIntegrations();
      ints.forEach(function (c) {
        var st = intStats(c.name);
        rows.push([c.name, c.mode, c.status, maskKey(c.appKey), c.gateway, c.apiVersion, c.sign,
          c.shopCount, c.autoAccept ? '开启' : '关闭', c.priceSync ? '开启' : '关闭',
          c.cbOrder, c.cbStock, c.cbAfter, c.orderInterval, c.stockInterval,
          st.calls, st.rate, st.avg, c.lastCheck]);
      });
      rows.push([]);
      rows.push(['【接口能力清单】']);
      rows.push(['平台', '接口名称', '接口编码', '请求方法', '调用频率']);
      ints.forEach(function (c) {
        API_DEFS.forEach(function (d) { rows.push([c.name, d.name, d.code, d.method, d.freq]); });
      });
      rows.push([]);
      rows.push(['口径说明', 'AppKey / AppSecret / 网关 / 回调为演示配置，保存在当前浏览器；日志为真实推送样本 + 对接演示记录。']);
    } else if (type === 'dashboard' || type === 'analytics') {
      var isAn = type === 'analytics';
      var m = ORDER_META, as = AS_META;
      meta(isAn ? '门店经营指标分析报表' : '数据看板日报');
      rows.push(['【核心指标】']);
      rows.push(['指标', '数值', '口径']);
      [
        ['订单 GMV(元)', m.gmv.toFixed(2), '订单管理数据汇总'],
        ['订单量(单)', m.total, '同单多商品明细合并为 1 单'],
        ['客单价(元)', m.aov.toFixed(2), 'GMV / 订单量'],
        ['商品销量(件)', m.qty, '商品明细数量合计'],
        ['订单完成率(%)', m.doneRate, '已完成订单 / 订单量'],
        ['订单取消率(%)', m.cancelRate, '已取消订单 / 订单量'],
        ['覆盖门店数', m.storeCount, '按店铺ID去重'],
        ['覆盖城市数', m.cityCount, '按城市去重'],
        ['售后单数', as.total, '售后订单数据'],
        ['退款金额(元)', as.amount.toFixed(2), '不含已拒绝'],
        ['退款率(%)', as.refundRate.toFixed(2), '退款金额 / 全渠道 GMV'],
        ['在售商品数', PRODUCTS.length, '平台商品数据']
      ].forEach(function (r) { rows.push(r); });
      rows.push([]);
      rows.push(['【平台分布】']);
      rows.push(['平台', 'GMV(元)', '订单量', 'GMV占比(%)']);
      DASH.plats.forEach(function (p) { rows.push([p.name, p.gmv, p.orders, p.pct]); });
      rows.push([]);
      rows.push([isAn ? '【门店经营明细 · 全量】' : '【门店经营明细 · GMV TOP 10】']);
      rows.push(['门店', '城市', 'GMV(元)', '订单量', '销量(件)', '客单价(元)', 'GMV占比(%)']);
      var stList = isAn ? DASH.stores : DASH.stores.slice(0, 10);
      var stTotal = DASH.stores.reduce(function (a, b) { return a + b.gmv; }, 0) || 1;
      stList.forEach(function (s) {
        rows.push([s.name, s.city, Math.round(s.gmv * 100) / 100, s.orders, s.qty,
          s.orders ? Math.round(s.gmv / s.orders * 100) / 100 : 0,
          Math.round(s.gmv / stTotal * 1000) / 10]);
      });
      rows.push([]);
      rows.push(['【品类分布】']);
      rows.push(['品类', 'GMV(元)', '销量(件)', '占比(%)']);
      DASH.cats.forEach(function (c) { rows.push([c.name, c.gmv, c.qty, c.pct]); });
      rows.push([]);
      rows.push(['【分时订单 · 24 小时】']);
      rows.push(['小时', 'GMV(元)', '订单量']);
      DASH.hours.forEach(function (h) {
        rows.push([p2(h.h) + ':00', Math.round(h.gmv * 100) / 100, h.orders]);
      });
      rows.push([]);
      rows.push(['【售后原因分布】']);
      rows.push(['原因', '单量', '占比(%)']);
      as.reasons.forEach(function (r) { rows.push([r.name, r.count, r.pct]); });
      rows.push([]);
      rows.push(['【数据口径】']);
      rows.push(['订单数据源', '订单管理数据.xlsx · ' + m.dateRange]);
      rows.push(['商品数据源', '平台商品数据.xlsx']);
      rows.push(['门店数据源', '门店信息列表.xlsx']);
      rows.push(['售后数据源', '售后订单数据']);
      rows.push(['说明', '多商品订单金额按商品数均摊估算品类 GMV；退款率按全渠道 GMV 计算。']);
      if (isAn) {
        rows.push(['当前分析筛选门店', (state.analytics && state.analytics.store) || '全部']);
      }
    } else if (type === 'comp') {
      var cs = state.comp;
      var cStore = STORES.filter(function (x) { return x.id === cs.storeId; })[0] ||
        (DASH.stores.length ? STORES.filter(function (x) { return x.name === DASH.stores[0].name; })[0] : null) ||
        STORES[0];
      var bc = cStore ? buildBizCircle(cStore, cs.radius) : null;
      var mys = myProductMetrics();
      meta('门店商圈竞品分析报告');
      rows.push(['【商圈概况】']);
      rows.push(['指标', '数值']);
      [
        ['圆心门店', cStore ? cStore.name : '—'],
        ['圆心地址', cStore ? (cStore.address || cStore.city || '—') : '—'],
        ['商圈半径(km)', cs.radius],
        ['监测竞品门店(家)', bc ? bc.comps.length : 0],
        ['半径内竞品门店(家)', bc ? bc.inRange.length : 0],
        ['竞品在售SKU(个)', bc ? bc.skuCount : 0],
        ['竞品均价指数(我方=100)', bc ? bc.priceIndex : 0],
        ['竞品月销量合计(件·估)', bc ? bc.compSales : 0],
        ['在促活动(个)', bc ? bc.actCount : 0],
        ['品牌筛选', cs.brand]
      ].forEach(function (r) { rows.push(r); });
      rows.push([]);
      rows.push(['【商圈竞品门店明细】']);
      rows.push(['竞品门店', '平台', '距离(km)', '评分', '配送时长(分钟)', 'SKU数', '月销量(件·估)', '促销活动']);
      if (bc) bc.inRange.forEach(function (c) {
        rows.push([c.name, c.platform, c.distance.toFixed(1), c.rating, c.delivery, c.sku,
          c.monthly, (c.acts || []).join(' / ')]);
      });
      rows.push([]);
      rows.push(['【竞品商品维度对比】']);
      rows.push(['商品名称', '规格', '包装', '品牌', '竞品门店', '平台', '促销价(元)', '原价(元)',
        '我方价(元)', '价差(%)', '活动', '月销量(件·估)', '距离(km)']);
      if (bc) bc.items.forEach(function (it) {
        if (cs.brand !== '全部' && it.brand !== cs.brand) return;
        var myPrice = null, best = 1e9;
        for (var i = 0; i < mys.length; i++) {
          if (mys[i].brand !== it.brand || mys[i].pack !== it.pack) continue;
          var dl = Math.abs((mys[i].totalL || 0) - it.sizeL);
          if (dl < best) { best = dl; myPrice = mys[i].price; }
        }
        var diff = myPrice ? Math.round((it.promo - myPrice) / myPrice * 100) : '';
        rows.push([it.name, it.spec, it.pack, it.brand, it.store, it.platform,
          it.promo.toFixed(1), it.orig.toFixed(1), myPrice ? myPrice.toFixed(1) : '—',
          diff, it.act || '—', it.sales, it.distance.toFixed(1)]);
      });
      rows.push([]);
      rows.push(['【价格带对比 · 元/升】']);
      rows.push(['包装', '我方元/升', '竞品元/升', '价差(%)']);
      if (bc) Object.keys(bc.packCompPerL).forEach(function (p) {
        var comp = bc.packCompPerL[p].comp / (bc.packCompPerL[p].n || 1);
        var mine = bc.myPerLPack[p] || 0;
        rows.push([p, mine ? mine.toFixed(2) : '—', comp.toFixed(2),
          mine ? Math.round((comp - mine) / mine * 100) : '—']);
      });
      rows.push([]);
      rows.push(['【竞品品牌销量占比】']);
      rows.push(['品牌', '月销量(件·估)']);
      if (bc) Object.keys(bc.brands).sort(function (a, b) { return bc.brands[b] - bc.brands[a]; })
        .forEach(function (b) { rows.push([b, bc.brands[b]]); });
      rows.push([]);
      rows.push(['口径说明', '圆心门店、我方商品价格与销量来自真实数据；竞品门店与商品为基于商圈的模拟估算，可在采集到平台竞品数据后导入替换。']);
    } else {
      meta(EXPORT_LABEL[type] || '数据导出');
      rows.push(['说明', '该模块暂无独立明细导出，请到对应菜单查看数据']);
    }
    return { text: dlText(rows), lines: rows.length, scope: scope };
  }

  /* 兼容旧调用：返回纯 CSV 文本 */
  function dlGenerateCsv(type) { return buildExportCsv(type).text; }
  function fmtBytesL(n) { return n; }

  function dlNowStr() {
    var d = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
  }

  function addDownloadTask(type, opts) {
    var r;
    try { r = buildExportCsv(type, opts || {}); }
    catch (e) { toast('导出内容生成失败：' + e.message, true); return null; }
    var ts = dlNowStr();
    var bytes = dlByteLen('\ufeff' + r.text);
    var t = {
      id: 'DL' + Date.now() + Math.floor(Math.random() * 1000),
      type: type,
      name: (EXPORT_LABEL[type] || '数据导出') + '_' + ts.replace(/[\s:]/g, '').slice(0, 8) + '_' + (Date.now() % 10000) + '.csv',
      time: ts,
      status: '已完成',
      size: dlFmtBytes(bytes),
      bytes: bytes,
      lines: r.lines,
      scope: r.scope,
      content: r.text,
      by: CUR ? CUR.name : '—'
    };
    DOWNLOADS.unshift(t);
    saveDownloads();
    return t;
  }

  function pageDownloads() {
    var total = DOWNLOADS.length;
    var done = DOWNLOADS.filter(function (t) { return t.status === '已完成'; }).length;
    var today = DOWNLOADS.filter(function (t) { return t.time.indexOf(dlNowStr().slice(0, 10)) === 0; }).length;

    var html = '<div class="page-head"><div><h1>下载中心 <span class="tag-live"><i></i>任务中心</span></h1>' +
      '<p>各模块点击「导出」会立即下载 CSV 文件，并在此保留文件副本 · 可重复下载 / 按当前数据重新生成 · 任务保留最近 60 条</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="dl-clear">清空已完成</button></div></div>';

    html += '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
      smallStat('任务总数', nf(total), '含所有模块导出任务', '') +
      smallStat('已完成', nf(done), '可点击「下载」获取文件', 'green') +
      smallStat('生成中', nf(total - done), '大文件异步生成', 'gold') +
      smallStat('今日新增', nf(today), '本日创建的任务', 'blue') +
      '</div>';

    html += '<section class="card"><div class="card-head"><div><h3>下载任务列表</h3><div class="sub">按创建时间倒序 · 导出内容遵循当前角色数据范围 · CSV 带 BOM，可直接用 Excel / WPS 打开</div></div></div>';
    if (!DOWNLOADS.length) {
      html += emptyState('暂无下载任务', '在订单 / 商品 / 门店 / 竞品分析等页面点击「导出」，会立即下载文件并在此生成任务');
    } else {
      html += '<div class="table-wrap"><table class="tbl-user"><thead><tr><th>文件名</th><th>来源模块</th><th>生成时间</th><th>大小 / 行数</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      DOWNLOADS.forEach(function (t) {
        var label = EXPORT_LABEL[t.type] || '数据导出';
        html += '<tr><td><span class="cell-main mono" title="' + esc(t.name) + '">📄 ' + esc(t.name) + '</span>' +
          '<span class="cell-sub">' + (t.content ? '文件副本已保存 · 可重复下载' : '按需按当前数据生成') +
          (t.scope ? ' · 范围 ' + esc(t.scope) : '') + '</span></td>' +
          '<td>' + esc(label) + '</td>' +
          '<td class="mono">' + esc(t.time) + '</td>' +
          '<td class="num">' + esc(t.size || '—') + (t.lines ? '<span class="cell-sub">' + nf(t.lines) + ' 行数据</span>' : '') + '</td>' +
          '<td>' + statusPill(t.status === '已完成' ? '已完成' : '生成中') + '</td>' +
          '<td><div class="row-actions">' +
          (t.status === '已完成' ? '<button class="link-btn" data-act="dl-get" data-id="' + t.id + '">下载</button>' : '') +
          '<button class="link-btn" data-act="dl-regen" data-id="' + t.id + '">重新生成</button>' +
          '<button class="link-btn muted" data-act="dl-del" data-id="' + t.id + '">删除</button>' +
          '</div></td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section>';
    return html;
  }

  function dlDownload(id) {
    var t = DOWNLOADS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    var regenerated = false;
    if (!t.content) {
      var r;
      try { r = buildExportCsv(t.type); }
      catch (e) { toast('文件内容生成失败：' + e.message, true); return; }
      t.content = r.text; t.lines = r.lines; t.scope = r.scope;
      t.bytes = dlByteLen('\ufeff' + r.text); t.size = dlFmtBytes(t.bytes);
      t.archived = false;
      saveDownloads();
      regenerated = true;
    }
    var ok = downloadCsv(t.content, t.name);
    if (ok) toast((regenerated ? '已按当前数据重新生成并下载' : '已开始下载') + '「' + t.name + '」（' + t.size + '）');
  }

  function dlRegen(id) {
    var t = DOWNLOADS.filter(function (x) { return x.id === id; })[0];
    if (!t) return;
    try {
      var r = buildExportCsv(t.type);
      t.content = r.text; t.lines = r.lines; t.scope = r.scope;
      t.bytes = dlByteLen('\ufeff' + r.text); t.size = dlFmtBytes(t.bytes);
      t.time = dlNowStr(); t.archived = false;
      saveDownloads();
      toast('已按当前数据重新生成「' + (EXPORT_LABEL[t.type] || '数据导出') + '」');
    } catch (e) { toast('重新生成失败：' + e.message, true); }
  }

