/* 润泽心选 · 运营后台 应用逻辑 */
(function () {
  'use strict';

  var DB = window.DB;
  /* 爱家数据库 → 商品档案：data.js 载入的原始商品（40 条，来自爱家生产库 rz_ts_core），
     下方会把 DB.products 覆盖为门店商品，故在覆盖前缓存一份供「关联爱家商品」下拉使用 */
  var AJ_ARCHIVE = (DB.products || []).filter(function (p) { return p && p.name; })
    .map(function (p) { return { id: p.id, name: p.name, sku: p.sku, category: p.category, status: p.status }; });

  /* ============ 平台商品数据（平台商品数据.xlsx 导入） ============
     数据文件 assets/products.js 由 tools/import_products.py 生成，采用字典编码压缩体积 */
  var PX = window.RZ_PRODUCTS || null;

  function decodeProducts() {
    if (!PX || !PX.rows) {
      /* 兜底：未导入平台商品数据时沿用基础库商品 */
      return (DB.products || []).map(function (p, i) {
        return {
          id: 'M' + i, name: p.name, sku: p.sku, code: '—', spec: '—',
          platform: '门店POS', platIdx: 3, storeId: '', store: '中心仓', city: '—',
          category: p.category, catId: '', storeCat: '—',
          price: p.price, discount: null, stock: p.stock, selling: p.status === '在售',
          status: p.status === '在售' ? '售卖中' : '已下架', sales30: p.sales30 || 0,
          listed: p.updated || '', sellTime: '营业全时段', recommend: false, nearExp: '', isNotice: false,
          img: '有', shipMode: '正常售卖', subCatCount: 1
        };
      });
    }
    var names = PX.names, stores = PX.stores, cats = PX.cats, scs = PX.storeCats,
      specs = PX.specs, codes = PX.codes, times = PX.sellTimes, plats = PX.platforms;
    var out = new Array(PX.rows.length);
    for (var i = 0; i < PX.rows.length; i++) {
      var r = PX.rows[i];
      var st = stores[r[5]] || ['', '', ''];
      var cat = cats[r[6]] || ['', ''];
      out[i] = {
        id: 'M' + i,
        name: names[r[0]],
        sku: r[1],
        code: codes[r[2]] || '—',
        spec: specs[r[3]] || '—',
        platform: plats[r[4]],
        platIdx: r[4],
        storeId: st[0],
        store: st[1],
        city: st[2],
        category: cat[1],
        catId: cat[0],
        storeCat: scs[r[7]],
        price: r[8],
        discount: r[9],
        stock: r[10],
        selling: r[11] === 1,
        status: r[11] === 1 ? '售卖中' : '已下架',
        sales30: r[12],
        listed: r[13] || '',
        sellTime: times[r[14]],
        recommend: r[15] === 1,
        nearExp: r[16] || '',
        isNotice: cat[1] === '信息公告',
        img: '有', shipMode: '正常售卖', subCatCount: 1
      };
    }
    return out;
  }

  var PRODUCTS = decodeProducts();
  DB.products = PRODUCTS;
  DB.productSource = PX ? { file: PX.source, updated: PX.updated, total: PX.total } : null;

  /* 商品总体画像（加载时统计一次） */
  function platIndex(p) {
    var o = ['京东秒送', '淘宝闪购', '美团闪购'];
    var i = o.indexOf(p);
    return i < 0 ? 9 : i;
  }
  function platSort(list) {
    return list.slice().sort(function (a, b) { return platIndex(a) - platIndex(b); });
  }

  function buildProdMeta(PRODUCTS) {
    var st = {}, sk = {}, ct = {}, selling = 0, off = 0, zero = 0, notice = 0, rec = 0, disc = 0, discN = 0;
    PRODUCTS.forEach(function (p) {
      st[p.storeId] = 1; sk[p.sku] = 1; ct[p.city] = 1;
      if (p.selling) { selling++; if (p.stock === 0) zero++; } else off++;
      if (p.isNotice) notice++;
      if (p.recommend) rec++;
      if (p.discount != null && p.price > 0) { disc += 1 - p.discount / p.price; discN++; }
    });
    var cities = Object.keys(ct).sort();
    var plats = {};
    PRODUCTS.forEach(function (p) { plats[p.platform] = 1; });
    return {
      platforms: platSort(Object.keys(plats)),
      storeCount: Object.keys(st).length,
      skuCount: Object.keys(sk).length,
      cityCount: cities.length,
      cities: cities,
      selling: selling, off: off, zero: zero, notice: notice, rec: rec,
      avgDiscount: discN ? Math.round(disc / discN * 1000) / 10 : 0
    };
  }
  var PROD_META = buildProdMeta(PRODUCTS);

  /* ============ 门店信息（门店信息列表.xlsx 导入） ============
     数据文件 assets/stores.js 由 tools/import_stores.py 生成，1 行 = 门店 × 平台 */
  var SX = window.RZ_STORES || null;

  /* 营业状态按平台归一：京东秒送仅「营业中/休息」（已休息→休息），淘宝闪购仅「营业中/休息」（已下线→休息），美团闪购保留三态 */
  function normStoreStatus(plat, st) {
    if (plat === '京东秒送' && st === '已休息') return '休息';
    if (plat === '淘宝闪购' && st === '已下线') return '休息';
    return st;
  }
  var PLAT_STATES = {
    '京东秒送': ['营业中', '休息'],
    '美团闪购': ['营业中', '休息', '已下线'],
    '淘宝闪购': ['营业中', '休息']
  };
  function storeStatusOptions(plat) {
    if (plat === '全部' || !plat) return ['营业中', '休息', '已下线'];
    return PLAT_STATES[plat] || ['营业中', '休息', '已下线'];
  }
  function decodeStores() {
    if (!SX || !SX.rows) return [];
    var out = new Array(SX.rows.length);
    for (var i = 0; i < SX.rows.length; i++) {
      var r = SX.rows[i];
      out[i] = {
        id: 'S' + i,
        platform: r[0], name: r[1], storeId: r[2], innerCode: r[3],
        status: normStoreStatus(r[0], r[4]), reason: r[5], city: r[6], contact: r[7], phone: r[8],
        address: r[9], credit: r[10], entity: r[11], hours: r[12],
        delivery: r[13], prepay: r[14], prepayDays: r[15]
      };
    }
    return out;
  }

  var STORES = decodeStores();
  DB.storesInfo = STORES;
  DB.storeSource = SX ? { file: SX.source, updated: SX.updated, total: SX.total } : null;

  /* 门店总体画像（加载时统计一次） */
  function buildStoreMeta(STORES) {
    var byStatus = {}, byPlat = {}, cities = {}, byReason = {}, byDelivery = {};
    var credit = {}, noPrepay = 0;
    STORES.forEach(function (s) {
      byStatus[s.status] = (byStatus[s.status] || 0) + 1;
      cities[s.city] = 1;
      credit[s.credit] = 1;
      byDelivery[s.delivery || '未配置'] = (byDelivery[s.delivery || '未配置'] || 0) + 1;
      if (s.prepay === '不接受') noPrepay++;
      if (s.reason) byReason[s.reason] = (byReason[s.reason] || 0) + 1;
      var p = byPlat[s.platform] || (byPlat[s.platform] = { total: 0, open: 0, offline: 0, rest: 0 });
      p.total++;
      if (s.status === '营业中') p.open++;
      else if (s.status === '已下线') p.offline++;
      else if (s.status === '休息') p.rest++;
    });
    var reasons = Object.keys(byReason).map(function (k) { return { name: k, count: byReason[k] }; })
      .sort(function (a, b) { return b.count - a.count; });
    var reasonTotal = reasons.reduce(function (a, b) { return a + b.count; }, 0);
    reasons.forEach(function (r) { r.pct = Math.round(r.count / (reasonTotal || 1) * 1000) / 10; });
    var cityList = Object.keys(cities).sort();
    return {
      total: STORES.length,
      open: byStatus['营业中'] || 0,
      offline: byStatus['已下线'] || 0,
      rest: byStatus['休息'] || 0,
      byPlat: byPlat,
      platforms: platSort(Object.keys(byPlat)),
      cities: cityList,
      cityCount: cityList.length,
      reasons: reasons,
      reasonTotal: reasonTotal,
      delivery: Object.keys(byDelivery).map(function (k) { return { name: k, count: byDelivery[k] }; })
        .sort(function (a, b) { return b.count - a.count; }),
      creditCount: Object.keys(credit).length,
      noPrepay: noPrepay
    };
  }
  var STORE_META = buildStoreMeta(STORES);

  /* ============ 订单数据（订单管理数据.xlsx 导入） ============
     数据文件 assets/orders.js 由 tools/import_orders.py 生成，1 行 = 1 个订单（同单多商品已合并） */
  var OX = window.RZ_ORDERS || null;

  function decodeOrders() {
    if (!OX || !OX.rows) {
      /* 兜底：未导入订单数据时沿用基础库订单 */
      return (DB.orders || []).map(function (o, i) {
        return {
          id: 'O' + i, no: o.no, platform: o.channel, time: o.time, finish: '',
          store: o.store, storeId: '', city: '—', status: o.status, ship: '—',
          amount: o.amount, qty: (o.items || []).reduce(function (a, b) { return a + b.qty; }, 0),
          items: (o.items || []).map(function (it) { return { name: it.name, qty: it.qty }; })
        };
      });
    }
    var names = OX.names, stores = OX.stores, plats = OX.platforms, sts = OX.statuses, shs = OX.ships;
    var out = new Array(OX.rows.length);
    for (var i = 0; i < OX.rows.length; i++) {
      var r = OX.rows[i];
      var st = stores[r[3]] || ['', '', ''];
      var items = r[9].map(function (x) { return { name: names[x[0]], qty: x[1] }; });
      out[i] = {
        id: 'O' + i,
        no: r[0],
        time: r[1],
        finish: r[2] === '--' ? '' : r[2],
        store: st[1],
        storeId: st[0],
        city: st[2],
        platform: plats[r[4]],
        status: sts[r[5]],
        ship: shs[r[6]],
        amount: r[7],
        qty: r[8],
        items: items,
        channel: plats[r[4]]
      };
    }
    return out;
  }

  var ORDERS = decodeOrders();
  DB.orders = ORDERS;
  DB.orderSource = OX ? { file: OX.source, updated: OX.updated, total: OX.total, rawRows: OX.rawRows, dateRange: OX.dateRange } : null;
  DB.channels = OX ? OX.platforms.slice() : (DB.channels || []);

  /* 订单总体画像（加载时统计一次） */
  function buildOrderMeta(ORDERS) {
    var byPlat = {}, byStatus = {}, byShip = {}, cities = {}, stores = {};
    var gmv = 0, qty = 0, multi = 0, done = 0, pending = 0, cancel = 0, itemRows = 0;
    ORDERS.forEach(function (o) {
      gmv += o.amount; qty += o.qty; itemRows += o.items.length;
      cities[o.city] = 1; stores[o.storeId] = 1;
      byStatus[o.status] = (byStatus[o.status] || 0) + 1;
      byShip[o.ship] = (byShip[o.ship] || 0) + 1;
      if (o.items.length > 1) multi++;
      if (o.status === '订单完成') done++;
      else if (o.status === '订单取消') cancel++;
      else pending++;
      var p = byPlat[o.platform] || (byPlat[o.platform] = { total: 0, gmv: 0, cancel: 0, qty: 0 });
      p.total++; p.gmv += o.amount; p.qty += o.qty;
      if (o.status === '订单取消') p.cancel++;
    });
    var total = ORDERS.length || 1;
    return {
      total: ORDERS.length,
      rawRows: itemRows || ORDERS.length,
      gmv: gmv, qty: qty, aov: gmv / total,
      done: done, pending: pending, cancel: cancel, multi: multi,
      doneRate: Math.round(done / total * 1000) / 10,
      cancelRate: Math.round(cancel / total * 1000) / 10,
      byPlat: byPlat,
      platforms: platSort(Object.keys(byPlat)),
      statuses: OX ? OX.statuses : Object.keys(byStatus),
      byStatus: byStatus,
      ships: OX ? OX.ships : Object.keys(byShip),
      byShip: byShip,
      cities: Object.keys(cities).sort(),
      cityCount: Object.keys(cities).length,
      storeCount: Object.keys(stores).length,
      dateRange: OX ? OX.dateRange : '—'
    };
  }
  var ORDER_META = buildOrderMeta(ORDERS);

  /* ============ 售后订单数据（按平台维度，源：京东秒送 / 美团闪购真实售后文件） ============
     数据结构参考总部商品库：window.AS_DATA.platforms[平台] = {cols, rows}
     每个平台字段不同，统一映射出公共字段（no/orderNo/store/storeId/city/platform/type/status/reason/amount/applyTime）
     平台原生字段保留在 r.raw，供详情页按平台 schema 展示 */
  var AS_PLATFORMS = ['京东秒送', '美团闪购'];
  var AS_SCHEMA = {
    '京东秒送': {
      idKey: 'no', nameKey: 'store', statusKey: 'status',
      kwHint: '服务单号 / 订单号 / 门店 / 售后原因',
      searchKeys: ['no', 'orderNo', 'store', 'storeId', 'reason', 'desc'],
      tabs: ['全部', '退款到账', '已取消'],
      cols: [
        { k: 'no', l: '服务单号', t: 'mono' },
        { k: 'orderNo', l: '订单号', t: 'mono' },
        { k: 'store', l: '门店名称', t: 'text', sub: 'storeId' },
        { k: 'type', l: '售后类型', t: 'pill' },
        { k: 'reason', l: '售后原因', t: 'text' },
        { k: 'desc', l: '问题描述', t: 'desc' },
        { k: 'amount', l: '服务单金额', t: 'money' },
        { k: 'applyTime', l: '送达时间', t: 'date' },
        { k: 'status', l: '售后状态', t: 'status' }
      ],
      filters: [
        { k: 'status', l: '售后状态', t: 'sel', get: function (r) { return r.status; } },
        { k: 'type', l: '售后类型', t: 'sel', get: function (r) { return r.type; } },
        { k: 'city', l: '所在城市', t: 'sel', get: function (r) { return r.city; } },
        { k: 'reason', l: '售后原因', t: 'sel', more: true, get: function (r) { return r.reason; } },
        { k: 'store', l: '门店', t: 'sel', more: true, get: function (r) { return r.store; } },
        { k: 'amount', l: '服务单金额', t: 'range', more: true, get: function (r) { return asNum(r.amount); } },
        { k: 'time', l: '送达日期', t: 'date', more: true, get: function (r) { return asDay(r.applyTime); } }
      ]
    },
    '美团闪购': {
      idKey: 'no', nameKey: 'store', statusKey: 'status',
      kwHint: '订单编号 / 店铺 / 退款商品 / 服务问题',
      searchKeys: ['no', 'orderNo', 'store', 'storeId', 'reason', 'desc'],
      tabs: ['全部', '全额退款', '部分退款', '其他'],
      cols: [
        { k: 'no', l: '订单编号', t: 'mono' },
        { k: 'store', l: '店铺名称', t: 'text', sub: 'storeId' },
        { k: 'city', l: '城市', t: 'text' },
        { k: 'type', l: '退款类型', t: 'pill' },
        { k: 'reason', l: '服务问题', t: 'text' },
        { k: 'desc', l: '问题描述', t: 'desc' },
        { k: 'amount', l: '退款金额', t: 'money' },
        { k: 'applyTime', l: '下单时间', t: 'date' },
        { k: 'status', l: '退款状态', t: 'status' }
      ],
      filters: [
        { k: 'status', l: '退款状态', t: 'sel', get: function (r) { return r.status; } },
        { k: 'type', l: '退款类型', t: 'sel', get: function (r) { return r.type; } },
        { k: 'city', l: '城市', t: 'sel', get: function (r) { return r.city; } },
        { k: 'reason', l: '服务问题', t: 'sel', more: true, get: function (r) { return r.reason; } },
        { k: 'store', l: '店铺', t: 'sel', more: true, get: function (r) { return r.store; } },
        { k: 'amount', l: '退款金额', t: 'range', more: true, get: function (r) { return asNum(r.amount); } },
        { k: 'time', l: '下单日期', t: 'date', more: true, get: function (r) { return asDay(r.applyTime); } }
      ]
    }
  };
  function asNum(v) { var n = parseFloat(String(v == null ? '' : v).replace(/[^\d.\-]/g, '')); return isNaN(n) ? 0 : n; }
  function asDay(v) { var m = String(v == null ? '' : v).match(/(\d{4}-\d{2}-\d{2})/); return m ? m[1] : ''; }
  function buildAftersales() {
    var src = (window.AS_DATA && window.AS_DATA.platforms) || {};
    var out = [];
    AS_PLATFORMS.forEach(function (plat) {
      var d = src[plat];
      if (!d) return;
      var cols = d.cols || [];
      (d.rows || []).forEach(function (arr, i) {
        var raw = {};
        cols.forEach(function (c, j) { raw[c.k] = arr[j] == null ? '' : String(arr[j]); });
        var r = {
          _id: plat + '|' + i, platform: plat, channel: plat, raw: raw,
          no: raw.no || '', orderNo: raw.orderNo || '', store: raw.store || '',
          storeId: raw.storeId || '', city: raw.city || '', type: raw.type || '',
          status: raw.status || '', reason: raw.reason || '', applyTime: raw.applyTime || '',
          desc: raw.desc || '', amount: asNum(raw.amount),
          orderAmount: asNum(raw.orderAmount), freight: asNum(raw.freight),
          customer: '匿名', sla: '—', evidence: []
        };
        /* 统一状态：京东用真实「退款到账 / 已取消」；美团无独立状态字段，用退款类型归一为 全额退款/部分退款/其他 */
        if (plat === '美团闪购') {
          var t = r.type || '';
          r.status = t.indexOf('全额') >= 0 ? '全额退款' : (t.indexOf('部分') >= 0 ? '部分退款' : '其他');
        }
        r.no = r.no || (plat + '-AS-' + (i + 1));
        out.push(r);
      });
    });
    return out;
  }
  var AS_ALL = buildAftersales();
  DB.aftersales = AS_ALL;

  /* ============ 售后订单画像（售后订单数据） ============ */
  function buildAsMeta(list, gmvBase) {
    var byStatus = {}, byReason = {}, amount = 0, pending = 0;
    list.forEach(function (a) {
      byStatus[a.status] = (byStatus[a.status] || 0) + 1;
      byReason[a.reason] = (byReason[a.reason] || 0) + 1;
      amount += a.amount || 0;
      if (a.status === '待审核') pending++;
    });
    var reasons = Object.keys(byReason).map(function (k) { return { name: k, count: byReason[k] }; })
      .sort(function (a, b) { return b.count - a.count; });
    var rTotal = reasons.reduce(function (a, b) { return a + b.count; }, 0);
    reasons.forEach(function (r) { r.pct = Math.round(r.count / (rTotal || 1) * 1000) / 10; });
    return {
      total: list.length,
      pending: pending,
      byStatus: byStatus,
      reasons: reasons,
      amount: Math.round(amount * 100) / 100,
      /* 全渠道退款率 = 售后退款金额 / 订单成交额 */
      refundRate: Math.round(amount / ((gmvBase != null ? gmvBase : ORDER_META.gmv) || 1) * 10000) / 100
    };
  }
  var AS_META = buildAsMeta(DB.aftersales, ORDER_META.gmv);

  /* ============ 看板 / 经营分析汇总（数据源：订单管理数据 + 售后订单数据） ============ */
  function buildDash(ORDERS) {
    var hours = [], i;
    for (i = 0; i < 24; i++) hours.push({ h: i, gmv: 0, orders: 0 });
    var byStore = {}, byCatGmv = {}, byCatQty = {}, nameCat = {};
    if (window.RZ_PRODUCTS && window.RZ_PRODUCTS.rows) {
      var pn = window.RZ_PRODUCTS.names, pc = window.RZ_PRODUCTS.cats;
      window.RZ_PRODUCTS.rows.forEach(function (r) {
        var nm = pn[r[0]], cat = pc[r[6]];
        if (nm && cat && !nameCat[nm]) nameCat[nm] = cat[1];
      });
    }
    ORDERS.forEach(function (o) {
      var hh = Number(String(o.time).slice(11, 13)) || 0;
      hours[hh].gmv += o.amount;
      hours[hh].orders++;
      var s = byStore[o.store] || (byStore[o.store] = { name: o.store, city: o.city, gmv: 0, orders: 0, qty: 0 });
      s.gmv += o.amount; s.orders++; s.qty += o.qty;
      var n = o.items.length;
      o.items.forEach(function (it) {
        var cat = nameCat[it.name] || '未分类';
        byCatGmv[cat] = (byCatGmv[cat] || 0) + o.amount / n; /* 多商品订单金额均摊，估算 */
        byCatQty[cat] = (byCatQty[cat] || 0) + it.qty;
      });
    });
    var gmv = ORDER_META.gmv || 1;
    var stores = Object.keys(byStore).map(function (k) { return byStore[k]; })
      .sort(function (a, b) { return b.gmv - a.gmv; });
    var colors = ['#12695A', '#2FAE92', '#C9A227', '#3A6DB3', '#C1463D', '#B0700F', '#5D716B', '#7C8F88'];
    var cats = Object.keys(byCatGmv).map(function (k) {
      return { name: k, gmv: Math.round(byCatGmv[k] * 10) / 10, qty: byCatQty[k], pct: Math.round(byCatGmv[k] / gmv * 1000) / 10 };
    }).sort(function (a, b) { return b.gmv - a.gmv; });
    cats.forEach(function (c, i) { c.color = colors[i % colors.length]; });
    var platColors = { '京东秒送': '#C9453C', '淘宝闪购': '#E2743A', '美团闪购': '#C99A2E' };
    var plats = ORDER_META.platforms.map(function (p) {
      var d = ORDER_META.byPlat[p];
      return { name: p, gmv: Math.round(d.gmv * 10) / 10, orders: d.total, pct: Math.round(d.gmv / gmv * 1000) / 10 };
    }).sort(function (a, b) { return b.gmv - a.gmv; });
    plats.forEach(function (p) { p.color = platColors[p.name] || '#5D716B'; });
    /* 平台 × 小时 订单热力 */
    var heat = ORDER_META.platforms.map(function (p) { return { name: p, cells: [] }; });
    for (i = 0; i < 24; i++) {
      var oh = hours[i].orders;
      heat.forEach(function (row) { row.cells.push({ hour: i, value: 0 }); });
    }
    ORDERS.forEach(function (o) {
      var hh = Number(String(o.time).slice(11, 13)) || 0;
      var row = heat.filter(function (r) { return r.name === o.platform; })[0];
      if (row) row.cells[hh].value++;
    });
    var hMin = 0, hMax = 23;
    for (i = 0; i < 24; i++) if (hours[i].orders) { hMin = i; break; }
    for (i = 23; i >= 0; i--) if (hours[i].orders) { hMax = i; break; }
    return { hours: hours, hMin: hMin, hMax: hMax, stores: stores, cats: cats, plats: plats, heat: heat };
  }
  var DASH = buildDash(ORDERS);

  /* ================================================================
     权限体系（RBAC）：角色 → 菜单 / 按钮动作；账号 → 数据权限（平台 + 城市 + 门店）
     ================================================================ */
  var PLAT_LIST = ['京东秒送', '淘宝闪购', '美团闪购'];

  /* 按钮级动作权限（每个菜单独立授予） */
  var PERM_ACTS = [
    { k: 'view', label: '查看', desc: '可进入菜单查看数据' },
    { k: 'query', label: '查询', desc: '可使用筛选 / 搜索 / 分页' },
    { k: 'export', label: '导出', desc: '可导出 CSV 明细' },
    { k: 'edit', label: '操作', desc: '新增 / 编辑 / 发货 / 审核 / 上下架' }
  ];

  /* 可授权的菜单（含分组，用于权限矩阵展示） */
  var MENU_DEF = [
    { key: 'dashboard', label: '数据看板', group: '概览', scoped: true },
    { key: 'city_board', label: '城市看板', group: '概览', scoped: true },
    { key: 'store_board', label: '门店看板', group: '概览', scoped: true },
    { key: 'channel_board', label: '渠道看板', group: '概览', scoped: true },
    { key: 'competitors', label: '竞品分析', group: '市场洞察' },
    { key: 'downloads', label: '下载中心', group: '任务中心' },
    { key: 'orders', label: '订单管理', group: '交易管理', scoped: true },
    { key: 'aftersales', label: '售后订单', group: '交易管理' },
    { key: 'products', label: '门店商品管理', group: '商品中心', scoped: true },
    { key: 'hq_products', label: '总部商品库', group: '商品中心', scoped: true },
    { key: 'stores', label: '门店管理', group: '门店管理', scoped: true },
    { key: 'analytics', label: '经营指标分析', group: '门店管理', scoped: true },
    { key: 'cloud_store_apply', label: '云店营业/休息申请', group: '运营管理', scoped: true },
    { key: 'cloud_product_apply', label: '云店商品上/下架申请', group: '运营管理', scoped: true },
    /* hidden: 不进入左侧菜单、不进入角色权限矩阵，但页面与路由保留（方便以后恢复） */
    { key: 'auth', label: '店铺授权与绑定', group: '门店管理', scoped: true, hidden: true },
    { key: 'integration', label: '平台对接信息', group: '平台对接', scoped: true, hidden: true },
    { key: 'logs', label: '接口日志', group: '平台对接', scoped: true },
    { key: 'users', label: '用户管理', group: '系统管理' },
    { key: 'roles', label: '角色权限', group: '系统管理' },
    { key: 'subjects', label: '主体管理', group: '系统管理' }
  ];
  var MENU_OF = {};
  MENU_DEF.forEach(function (m) { MENU_OF[m.key] = m; });
  /* 可见菜单：隐藏项（hidden）不出现在侧边栏与权限矩阵，但权限数据与路由保留 */
  function menuHidden(key) { var m = MENU_OF[key]; return !!(m && m.hidden); }
  var MENU_VISIBLE = MENU_DEF.filter(function (m) { return !m.hidden; });

  var ALL4 = ['view', 'query', 'export', 'edit'];

  var DEFAULT_ROLES = [
    {
      id: 'super', name: '超级管理员', builtin: true, all: true, perms: {},
      desc: '全部菜单 · 全部按钮 · 最高权限（内置角色，不可修改）'
    },
    {
      id: 'platform_ops', name: '平台运营',
      desc: '平台日常运营：商品 / 订单 / 门店 / 经营数据的查看、查询、导出与操作（数据范围按账号平台配置）',
      perms: {
        dashboard: ['view', 'query', 'export'], city_board: ['view', 'query', 'export'],
        store_board: ['view', 'query', 'export'], channel_board: ['view', 'query', 'export'],
        competitors: ['view', 'query', 'export'],
        orders: ALL4.slice(), products: ALL4.slice(), hq_products: ['view', 'query', 'export'],
        stores: ['view', 'query', 'export'], analytics: ['view', 'query', 'export'],
        cloud_store_apply: ALL4.slice(), cloud_product_apply: ALL4.slice(),
        aftersales: ['view', 'query'], downloads: ['view', 'query', 'export'],
        integration: ['view', 'query'], logs: ['view', 'query']
      }
    },
    {
      id: 'region_mgr', name: '区域经理',
      desc: '区域经营：按账号配置的城市 / 门店范围查看门店、订单与经营数据',
      perms: {
        dashboard: ['view', 'query', 'export'], city_board: ['view', 'query', 'export'],
        store_board: ['view', 'query', 'export'], channel_board: ['view', 'query', 'export'],
        orders: ['view', 'query', 'export'],
        stores: ['view', 'query', 'export'], analytics: ['view', 'query', 'export'],
        cloud_store_apply: ['view', 'query', 'edit'], cloud_product_apply: ['view', 'query', 'edit'],
        products: ['view', 'query'], hq_products: ['view'], aftersales: ['view', 'query'],
        downloads: ['view', 'query', 'export']
      }
    },
    {
      id: 'finance', name: '财务',
      desc: '金额与结算核对：订单 / 售后退款 / 经营数据查看、查询、导出，不含业务操作',
      perms: {
        dashboard: ['view', 'query', 'export'], city_board: ['view', 'query', 'export'],
        store_board: ['view', 'query', 'export'], channel_board: ['view', 'query', 'export'],
        orders: ['view', 'query', 'export'],
        aftersales: ['view', 'query', 'export'], stores: ['view', 'query', 'export'],
        analytics: ['view', 'query', 'export'], products: ['view'],
        hq_products: ['view', 'query', 'export'], downloads: ['view', 'query', 'export'],
        logs: ['view', 'query']
      }
    },
    {
      id: 'service', name: '售后客服',
      desc: '售后与订单处理：审核退款、发货跟进（数据范围按账号配置）',
      perms: {
        dashboard: ['view'], orders: ['view', 'query', 'edit'],
        aftersales: ALL4.slice(), products: ['view'], hq_products: ['view'],
        downloads: ['view', 'export']
      }
    }
  ];

  /* 演示账号的数据范围（平台 / 城市 / 门店，空数组 = 该维度不限） */
  var DEMO_REGION_CITIES = ['上海市', '杭州市', '温州市', '绍兴市', '嘉兴市', '湖州市', '无锡市'];
  var DEFAULT_USERS = [
    { id: 'U001', account: 'admin', name: 'admin', pwd: 'rz123456', role: 'super', dept: '运营中心', phone: '138****0001', status: '启用', last: '2026-11-13 09:12', scope: { platforms: [], cities: [], stores: [] } },
    { id: 'U002', account: 'jdops', name: '张伟', pwd: 'rz123456', role: 'platform_ops', dept: '平台运营部', phone: '139****2210', status: '启用', last: '2026-11-13 08:40', scope: { platforms: ['京东秒送'], cities: [], stores: [] } },
    { id: 'U003', account: 'mtops', name: '李静', pwd: 'rz123456', role: 'platform_ops', dept: '平台运营部', phone: '137****8865', status: '启用', last: '2026-11-13 08:05', scope: { platforms: ['美团闪购'], cities: [], stores: [] } },
    { id: 'U004', account: 'tbops', name: '王磊', pwd: 'rz123456', role: 'platform_ops', dept: '平台运营部', phone: '136****4471', status: '启用', last: '2026-11-12 21:30', scope: { platforms: ['淘宝闪购'], cities: [], stores: [] } },
    { id: 'U005', account: 'region', name: '孙倩', pwd: 'rz123456', role: 'region_mgr', dept: '华东区域运营部', phone: '138****6620', status: '启用', last: '2026-11-16 08:35', scope: { platforms: [], cities: DEMO_REGION_CITIES.slice(), stores: [] } },
    { id: 'U006', account: 'finance', name: '陈曦', pwd: 'rz123456', role: 'finance', dept: '财务部', phone: '135****9032', status: '启用', last: '2026-11-13 07:48', scope: { platforms: [], cities: [], stores: [] } },
    { id: 'U007', account: 'service', name: '赵敏', pwd: 'rz123456', role: 'service', dept: '客服中心', phone: '133****6618', status: '启用', last: '2026-11-13 09:01', scope: { platforms: [], cities: [], stores: [] } }
  ];

  var RBAC_KEY = 'rz_rbac_v2';
  var ROLES = JSON.parse(JSON.stringify(DEFAULT_ROLES));
  var USERS = JSON.parse(JSON.stringify(DEFAULT_USERS));
  var CUR = null; /* { account, name, roleId } */

  (function loadRbac() {
    try {
      var raw = localStorage.getItem(RBAC_KEY);
      if (!raw) return;
      var o = JSON.parse(raw);
      if (o && o.roles && o.roles.length) ROLES = o.roles;
      if (o && o.users && o.users.length) USERS = o.users;
      if (!ROLES.filter(function (r) { return r.id === 'super'; }).length) ROLES.unshift(JSON.parse(JSON.stringify(DEFAULT_ROLES[0])));
    } catch (e) { }
  })();

  /* 新增菜单上线后，为已保存的内置角色补齐默认权限（自定义角色保持原样，不重置配置） */
  (function backfillRbac() {
    var defMap = {};
    DEFAULT_ROLES.forEach(function (r) { defMap[r.id] = r; });
    ROLES.forEach(function (r) {
      var d = defMap[r.id];
      if (!d || r.all) return;
      r.perms = r.perms || {};
      ['integration', 'logs', 'hq_products', 'city_board', 'store_board', 'channel_board', 'cloud_store_apply', 'cloud_product_apply'].forEach(function (k) {
        if (!r.perms[k] && d.perms && d.perms[k]) r.perms[k] = d.perms[k].slice();
      });
    });
  })();

  function saveRbac() {
    try { localStorage.setItem(RBAC_KEY, JSON.stringify({ roles: ROLES, users: USERS })); } catch (e) { }
  }

  /* 新增内置角色 / 演示账号只播种一次：老配置升级后自动出现，用户后续删除不会被反复加回 */
  var RBAC_SEED_KEY = 'rz_rbac_seed_v1';
  var RBAC_SEED_VER = '2026-11-16-role-set';
  /* 2026-11-16 角色精简：只保留 5 个角色，旧内置角色按下列映射迁移到新角色 */
  var ROLE_REMAP = { jd_ops: 'platform_ops', mt_ops: 'platform_ops', tb_ops: 'platform_ops', analyst: 'finance', sv_lead: 'region_mgr' };
  var ACCOUNT_RENAME = { analyst: 'finance' };

  function freeUserId() {
    var n = USERS.length + 1;
    while (true) {
      var id = 'U' + ('00' + n).slice(-3);
      if (!USERS.filter(function (x) { return x.id === id; }).length) return id;
      n++;
    }
  }

  (function seedRbac() {
    var ver = null;
    try { ver = localStorage.getItem(RBAC_SEED_KEY); } catch (e) { }
    if (ver === RBAC_SEED_VER) return;
    /* 1) 先留存旧角色（含平台 / 城市范围），再下线旧内置角色 */
    var oldRoles = {};
    ROLES.forEach(function (r) { if (ROLE_REMAP.hasOwnProperty(r.id)) oldRoles[r.id] = r; });
    ROLES = ROLES.filter(function (r) { return !ROLE_REMAP.hasOwnProperty(r.id); });
    /* 2) 账号角色重映射 + 旧角色上的平台/城市范围落到账号（无范围时留给 migrateUserScope 处理） */
    USERS.forEach(function (u) {
      var old = oldRoles[u.role];
      if (ROLE_REMAP[u.role]) u.role = ROLE_REMAP[u.role];
      if (!u.scope && old && ((old.platforms || []).length || (old.cities || []).length)) {
        u.scope = { platforms: (old.platforms || []).slice(), cities: (old.cities || []).slice(), stores: [] };
      }
      var to = ACCOUNT_RENAME[u.account];
      if (to && !USERS.filter(function (x) { return x.account === to; }).length) u.account = to;
    });
    /* 3) 内置角色补齐 + 名称 / 描述同步（按钮权限保留，避免覆盖已调过的配置） */
    DEFAULT_ROLES.forEach(function (d) {
      var r = ROLES.filter(function (x) { return x.id === d.id; })[0];
      if (!r) { ROLES.push(clone(d)); return; }
      if (!r.builtin) return;
      r.name = d.name; r.desc = d.desc;
    });
    /* 4) 内置角色按默认顺序排列（自定义角色排在其后） */
    var order = {};
    DEFAULT_ROLES.forEach(function (d, i) { order[d.id] = i; });
    ROLES.sort(function (a, b) {
      var ia = order.hasOwnProperty(a.id) ? order[a.id] : 999;
      var ib = order.hasOwnProperty(b.id) ? order[b.id] : 999;
      return ia - ib;
    });
    /* 5) 补齐缺失的演示账号（id 冲突时自动换号） */
    DEFAULT_USERS.forEach(function (u) {
      if (USERS.filter(function (x) { return x.account === u.account; }).length) return;
      var n = clone(u);
      if (USERS.filter(function (x) { return x.id === n.id; }).length) n.id = freeUserId();
      USERS.push(n);
    });
    try { localStorage.setItem(RBAC_SEED_KEY, RBAC_SEED_VER); } catch (e) { }
    saveRbac();
  })();
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function roleById(id) { return ROLES.filter(function (r) { return r.id === id; })[0] || null; }

  /* ============ 主体管理：平台接入账号（同一渠道可挂多个主体 / 多套 Key） ============ */
  var SUBJECT_KEY = 'rz_subjects_v1';
  var SUBJECT_PLATFORMS = ['京东秒送', '美团闪购', '淘宝闪购', '抖音商城'];
  var SUBJECT_STATUS = ['已授权', '未授权'];
  var DEFAULT_SUBJECTS = [
    { id: 'S001', code: 'xinxuan-jd', platform: '京东秒送', name: '心选--京东秒送', apiKey: 'BA1BBABAD36062C4E9A7F31B2D8C5E70', apiSecret: '54e10d20d6204dcb8a1f6c39e7b25d41', apiUrl: 'http://openapi.jddj.com/djapi/router', status: '已授权', note: '京东心选', synced: '2026-11-16 17:08:31' },
    { id: 'S002', code: 'TB-SUB-001', platform: '淘宝闪购', name: '心选--淘宝闪购', apiKey: 'tb_sub001_key', apiSecret: 'tb_sub001_secret', apiUrl: '', status: '未授权', note: '', synced: '2026-11-16 17:08:31' },
    { id: 'S003', code: 'MT-SUB-001', platform: '美团闪购', name: '心选--美团闪购', apiKey: '155506', apiSecret: '54db0d24d79c79e5d3a1b0f8c2e6a947', apiUrl: '', status: '未授权', note: '', synced: '2026-11-16 17:08:31' },
    { id: 'S004', code: '2123361180729837284', platform: '抖音商城', name: '心选--抖音商城', apiKey: 'ttxd8b0db51b099a2c7f4e1d6b8a3c50', apiSecret: 'dy_sub_20261119_secret', apiUrl: '', status: '未授权', note: '', synced: '2026-11-19 18:22:10' }
  ];
  var SUBJECTS = clone(DEFAULT_SUBJECTS);
  (function loadSubjects() {
    try {
      var raw = localStorage.getItem(SUBJECT_KEY);
      if (!raw) return;
      var arr = JSON.parse(raw);
      if (Object.prototype.toString.call(arr) === '[object Array]') SUBJECTS = arr;
    } catch (e) { }
  })();
  function saveSubjects() {
    try { localStorage.setItem(SUBJECT_KEY, JSON.stringify(SUBJECTS)); } catch (e) { }
  }
  function subjectOptions(plat) {
    return SUBJECTS.filter(function (s) { return s.platform === plat; }).map(function (s) { return s.name; });
  }
  function subjectById(id) { return SUBJECTS.filter(function (s) { return s.id === id; })[0] || null; }

  /* 升级迁移：旧版把平台 / 城市范围配在「角色」上，现改为按「账号」配置。
     只对还没有 scope 字段的账号执行一次；已有账号配置不覆盖。 */
  (function migrateUserScope() {
    var changed = false;
    USERS.forEach(function (u) {
      if (u.scope && typeof u.scope === 'object') {
        ['platforms', 'cities', 'stores'].forEach(function (k) {
          if (!Array.isArray(u.scope[k])) { u.scope[k] = []; changed = true; }
        });
        return;
      }
      var r = roleById(u.role);
      var dft = DEFAULT_USERS.filter(function (x) { return x.account === u.account; })[0];
      var sc = { platforms: [], cities: [], stores: [] };
      if (r && !r.all) {
        sc.platforms = (r.platforms || []).slice();
        sc.cities = (r.cities || []).slice();
      }
      if (!sc.platforms.length && !sc.cities.length && dft) {
        var ds = normScope(dft);
        sc.platforms = ds.platforms; sc.cities = ds.cities;
      }
      u.scope = sc;
      changed = true;
    });
    /* 角色上的数据范围字段已废弃：清掉，避免与「按账号配置」混淆 */
    ROLES.forEach(function (r) {
      if ('platforms' in r) { delete r.platforms; changed = true; }
      if ('cities' in r) { delete r.cities; changed = true; }
    });
    if (changed) saveRbac();
  })();
  function roleName(id) { var r = roleById(id); return r ? r.name : '未分配'; }
  function usersOfRole(id) { return USERS.filter(function (u) { return u.role === id; }); }
  function currentUser() { return CUR; }
  function currentRole() { return CUR ? roleById(CUR.roleId) : null; }

  /* 菜单权限 */
  function canMenu(key) {
    var r = currentRole();
    if (!r) return false;
    if (r.all) return true;
    var p = r.perms[key];
    return !!(p && p.indexOf('view') >= 0);
  }
  /* 按钮 / 动作权限 */
  function can(key, act) {
    var r = currentRole();
    if (!r) return false;
    if (r.all) return true;
    var p = r.perms[key];
    return !!(p && p.indexOf(act) >= 0);
  }
  /* ===== 数据权限：按「账号」配置，维度 = 平台 + 城市 + 门店 =====
     空数组表示该维度不限；三个维度同时生效（取交集）。
     角色只负责菜单与按钮权限，不再承载数据范围。 */
  function currentUserRec() {
    if (!CUR) return null;
    var list = USERS.filter(function (u) { return u.account === CUR.account; });
    return list[0] || null;
  }
  function normScope(u) {
    var s = (u && u.scope) || {};
    return {
      platforms: Array.isArray(s.platforms) ? s.platforms.slice() : [],
      cities: Array.isArray(s.cities) ? s.cities.slice() : [],
      stores: Array.isArray(s.stores) ? s.stores.slice() : []
    };
  }
  function userScope(u) { return normScope(u); }
  function scopeList() { return normScope(currentUserRec()).platforms; }
  function scopeCityList() { return normScope(currentUserRec()).cities; }
  function scopeStoreList() { return normScope(currentUserRec()).stores; }
  function scopeAll() {
    var s = normScope(currentUserRec());
    return !s.platforms.length && !s.cities.length && !s.stores.length;
  }
  function scopeCityAll() { return !scopeCityList().length; }
  function scopeStoreAll() { return !scopeStoreList().length; }
  /* 城市口径归一：门店档案为「杭州市」、订单源表为「杭州」，比较时统一去掉行政级别后缀 */
  function cityKey(c) { return String(c == null ? '' : c).replace(/(市|地区|自治州|盟)$/, '').trim(); }
  function scopeText() {
    var p = scopeList(), c = scopeCityList(), st = scopeStoreList();
    return (p.length ? p.join(' / ') : '全部平台') + ' · ' + (c.length ? c.join(' / ') : '全部城市') +
      (st.length ? ' · ' + st.length + ' 家门店' : '');
  }
  function scopeShort() {
    var p = scopeList(), c = scopeCityList(), st = scopeStoreList();
    var ps = p.length ? p.join('/') : '全平台';
    return ps + (c.length ? ' · ' + c.length + ' 城' : ' · 全部城市') + (st.length ? ' · ' + st.length + ' 店' : '');
  }

  function firstAllowedRoute() {
    for (var i = 0; i < MENU_VISIBLE.length; i++) if (canMenu(MENU_VISIBLE[i].key)) return MENU_VISIBLE[i].key;
    return null;
  }

  /* ============ 按当前账号的数据权限重建数据集与统计 ============ */
  var ALL_DATA = { orders: ORDERS, products: PRODUCTS, stores: STORES, aftersales: AS_ALL };
  function rebuildData() {
    var sc = scopeList(), ct = scopeCityList(), sd = scopeStoreList();
    if (!CUR) {
      ORDERS = []; PRODUCTS = []; STORES = []; DB.aftersales = [];
    } else if (!sc.length && !ct.length && !sd.length) {
      ORDERS = ALL_DATA.orders; PRODUCTS = ALL_DATA.products; STORES = ALL_DATA.stores;
      DB.aftersales = ALL_DATA.aftersales;
    } else {
      /* 平台 + 城市 + 门店三个维度同时生效（任一维为空表示该维不限） */
      var ctKeys = ct.map(cityKey);
      var sdIds = sd.map(String);
      function keep(x) {
        if (sc.length && sc.indexOf(x.platform) < 0) return false;
        if (ctKeys.length && ctKeys.indexOf(cityKey(x.city)) < 0) return false;
        if (sdIds.length && sdIds.indexOf(String(x.storeId)) < 0) return false;
        return true;
      }
      ORDERS = ALL_DATA.orders.filter(keep);
      PRODUCTS = ALL_DATA.products.filter(keep);
      STORES = ALL_DATA.stores.filter(keep);
      DB.aftersales = ALL_DATA.aftersales.filter(keep);
    }
    DB.orders = ORDERS;
    DB.products = PRODUCTS;
    DB.storesInfo = STORES;
    ORDER_META = buildOrderMeta(ORDERS);
    PROD_META = buildProdMeta(PRODUCTS);
    STORE_META = buildStoreMeta(STORES);
    /* 售后已按平台/城市/门店纳入数据权限；退款率分母同步用当前范围的订单 GMV */
    AS_META = buildAsMeta(DB.aftersales, ORDER_META.gmv);
    DASH = buildDash(ORDERS);
    DB.rbacScope = { platforms: sc.slice(), cities: ct.slice(), stores: sd.slice(), all: !sc.length && !ct.length && !sd.length };
  }

  /* ============ 按钮级权限的 DOM 落地 ============ */
  var ACT_PERM = {
    'order-export': ['orders', 'export'], 'order-ship': ['orders', 'edit'], 'do-ship': ['orders', 'edit'],
    'order-detail': ['orders', 'view'], 'order-tab': ['orders', 'query'], 'order-reset': ['orders', 'query'],
    'prod-export': ['products', 'export'], 'prod-new': ['products', 'edit'], 'prod-edit': ['products', 'edit'],
    'prod-save': ['products', 'edit'], 'prod-toggle': ['products', 'edit'], 'prod-detail': ['products', 'view'],
    'prod-stock': ['products', 'edit'], 'prod-stock-save': ['products', 'edit'],
    'prod-stock-batch': ['products', 'edit'], 'prod-stock-batch-save': ['products', 'edit'],
    'prod-price': ['products', 'edit'], 'prod-price-save': ['products', 'edit'],
    'prod-page': ['products', 'query'],
    'store-export': ['stores', 'export'], 'store-save': ['stores', 'edit'], 'store-reset': ['stores', 'query'],
    'store-query-btn': ['stores', 'query'],
    'store-pull': ['stores', 'edit'], 'store-pull-confirm': ['stores', 'edit'], 'store-pull-subjects': ['stores', 'view'],
    'store-detail': ['stores', 'view'], 'store-analytics': ['stores', 'view'],
    'store-status': ['stores', 'edit'], 'store-status-ok': ['stores', 'edit'],
    'ops-hours-query': ['cloud_store_apply', 'query'], 'ops-hours-reset': ['cloud_store_apply', 'query'],
    'ops-hours-detail': ['cloud_store_apply', 'view'], 'ops-hours-pass': ['cloud_store_apply', 'edit'],
    'ops-hours-reject': ['cloud_store_apply', 'edit'], 'ops-hours-page': ['cloud_store_apply', 'query'],
    'ops-prod-query': ['cloud_product_apply', 'query'], 'ops-prod-reset': ['cloud_product_apply', 'query'],
    'ops-prod-detail': ['cloud_product_apply', 'view'], 'ops-prod-pass': ['cloud_product_apply', 'edit'],
    'ops-prod-reject': ['cloud_product_apply', 'edit'], 'ops-prod-page': ['cloud_product_apply', 'query'],
    'as-audit': ['aftersales', 'edit'], 'as-submit': ['aftersales', 'edit'], 'batch-audit': ['aftersales', 'edit'],
    'as-detail': ['aftersales', 'view'], 'as-tab': ['aftersales', 'query'],
    'as-plat': ['aftersales', 'view'], 'as-more': ['aftersales', 'view'],
    'as-filter': ['aftersales', 'query'], 'as-range': ['aftersales', 'query'], 'as-reset': ['aftersales', 'query'],
    'auth-bind': ['auth', 'edit'], 'auth-save': ['auth', 'edit'], 'auth-unbind': ['auth', 'edit'],
    'do-unbind': ['auth', 'edit'], 'auth-reauth': ['auth', 'edit'],
    'log-detail': ['logs', 'view'], 'log-reset': ['logs', 'query'],
    'int-detail': ['integration', 'view'], 'int-edit': ['integration', 'edit'],
    'int-save': ['integration', 'edit'], 'int-test': ['integration', 'edit'],
    'int-logs': ['integration', 'query'], 'int-reset-cfg': ['integration', 'edit'],
    'user-new': ['users', 'edit'], 'user-edit': ['users', 'edit'], 'user-save': ['users', 'edit'],
    'u-plat': ['users', 'edit'], 'u-city': ['users', 'edit'], 'u-store': ['users', 'edit'],
    'user-toggle': ['users', 'edit'], 'user-del': ['users', 'edit'], 'user-pwd': ['users', 'edit'],
    'role-new': ['roles', 'edit'], 'role-save': ['roles', 'edit'],
    'role-create': ['roles', 'edit'], 'role-reset': ['roles', 'edit'], 'user-pwd-save': ['users', 'edit'],
    'dl-get': ['downloads', 'export'], 'dl-regen': ['downloads', 'export'],
    'dl-del': ['downloads', 'edit'], 'dl-clear': ['downloads', 'edit'],
    'role-del': ['roles', 'edit'], 'role-perm': ['roles', 'edit'],
    'hq-plat': ['hq_products', 'view'], 'hq-sort': ['hq_products', 'view'],
    'hq-page': ['hq_products', 'view'], 'hq-more': ['hq_products', 'view'],
    'hq-filter': ['hq_products', 'query'], 'hq-range': ['hq_products', 'query'], 'hq-reset': ['hq_products', 'query'],
    'hq-new': ['hq_products', 'edit'], 'hq-edit': ['hq_products', 'edit'], 'hq-save': ['hq_products', 'edit'],
    'hq-del': ['hq_products', 'edit'], 'hq-del-ok': ['hq_products', 'edit'], 'hq-status': ['hq_products', 'edit'],
    'comp-add': ['competitors', 'edit'], 'comp-add-save': ['competitors', 'edit'],
    'cb-city': ['city_board', 'query'], 'cb-trend': ['city_board', 'query'],
    'cb-prov': ['city_board', 'query'],
    'sb-grade': ['store_board', 'query'], 'sb-page': ['store_board', 'query'],
    'ch-page': ['channel_board', 'query'],
    'copy': ['logs', 'view'],
    'sub-query': ['subjects', 'query'], 'sub-page': ['subjects', 'query'],
    'sub-new': ['subjects', 'edit'], 'sub-edit': ['subjects', 'edit'], 'sub-save': ['subjects', 'edit'],
    'sub-del': ['subjects', 'edit'], 'sub-del-ok': ['subjects', 'edit']
  };
  var EXPORT_PERM = {
    orders: ['orders', 'export'], products: ['products', 'export'], stores: ['stores', 'export'],
    aftersales: ['aftersales', 'export'], analytics: ['analytics', 'export'], dashboard: ['dashboard', 'export'],
    comp: ['competitors', 'export'], auth: ['auth', 'export'], logs: ['logs', 'export'],
    integration: ['integration', 'export'],
    city_board: ['city_board', 'export'], store_board: ['store_board', 'export'], channel_board: ['channel_board', 'export']
  };
  /* 查询类控件：无 query 权限时隐藏 */
  var QUERY_IDS = {
    orders: ['orderSearch', 'orderPlatform', 'orderCity', 'orderShip', 'orderD1', 'orderD2'],
    products: ['prodSearch', 'prodPlatform', 'prodCity', 'prodCat', 'prodStatus', 'prodKind', 'prodSort'],
    stores: ['storeSearch', 'storePlatform', 'storeCity', 'storeStatus', 'storeDelivery', 'storeSort'],
    aftersales: ['asSearch'],
    logs: ['logSearch', 'logStatus', 'logMethod', 'logPlatform', 'logApi'],
    integration: ['intSearch', 'intPlatform'],
    auth: ['authSearch', 'authPlatform', 'authStatus'],
    analytics: ['anStore'],
    users: ['userSearch', 'userRole', 'userStatus'],
    subjects: ['subPlatform'],
    cloud_store_apply: ['opsHoursStatus', 'opsHoursPlatform', 'opsHoursSearch'],
    cloud_product_apply: ['opsProdStatus', 'opsProdPlatform', 'opsProdSearch'],
    hq_products: ['hqKw'],
    city_board: ['bdCityDays', 'bdCityPlat', 'bdCityProv', 'bdCityCity', 'bdCityDate', 'bdCityMetric'],
    store_board: ['bdStoreDays', 'bdStorePlat', 'bdStoreProv', 'bdStoreCity', 'bdStoreStore', 'bdStoreMetric'],
    channel_board: ['bdChDays', 'bdChPlat', 'bdChProv', 'bdChCity', 'bdChStore', 'bdChMetric']
  };

  function applyPermDom() {
    var view = $('#view');
    if (!view) return;
    $$('#view [data-act]').forEach(function (el) {
      var act = el.getAttribute('data-act');
      var need = ACT_PERM[act];
      if (act === 'export') need = EXPORT_PERM[el.getAttribute('data-type') || ''];
      if (need && !can(need[0], need[1])) {
        var box = el.closest('.row-actions');
        el.remove();
        if (box && !box.children.length) { var td = box.closest('td'); if (td) td.innerHTML = '<span style="color:var(--muted);font-size:11.6px">无权限</span>'; }
      }
    });
    Object.keys(QUERY_IDS).forEach(function (k) {
      if (can(k, 'query')) return;
      QUERY_IDS[k].forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;
        var wrap = el.closest('.search-box') || el.closest('.field') || el;
        if (wrap && wrap.parentNode) wrap.parentNode.removeChild(wrap);
      });
    });
  }

  /* 页面顶部的数据范围提示 */
  function scopeBanner() {
    if (!CUR || scopeAll()) return '';
    return '<div class="notice scope"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><rect x="4" y="10" width="16" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>' +
      '<div>当前角色 <b>「' + esc(roleName(CUR.roleId)) + '」</b> · 账号 <b>' + esc(CUR.name || CUR.account) + '</b> 的数据权限：<b>' + esc(scopeText()) + '</b> · ' +
      '列表、统计与导出仅包含所选平台 / 城市 / 门店的数据</div></div>';
  }

  /* 供调试 / 自动化测试读取 */
  window.RZ_SUBJECTS = {
    list: function () { return SUBJECTS.slice(); },
    options: subjectOptions,
    key: SUBJECT_KEY
  };
  window.RZ_RBAC = {
    roles: function () { return ROLES; },
    users: function () { return USERS; },
    cur: function () { return CUR; },
    can: can, canMenu: canMenu, scope: scopeList, scopeCity: scopeCityList, scopeStores: scopeStoreList, rebuild: rebuildData,
    menus: MENU_DEF, acts: PERM_ACTS
  };


  /* ============ 工具 ============ */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function nf(n) { return (Number(n) || 0).toLocaleString('zh-CN'); }
  function yuan(n) {
    var v = Number(n) || 0;
    return '¥' + v.toLocaleString('zh-CN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  }
  function wan(n) { return (n / 10000).toFixed(n >= 1000000 ? 0 : 1) + '万'; }
  function debounce(fn, ms) {
    var t; return function () { var a = arguments, c = this; clearTimeout(t); t = setTimeout(function () { fn.apply(c, a); }, ms); };
  }

  function statusPill(s) {
    var map = {
      '在售': 'green', '下架': 'gray', '缺货': 'red', '售卖中': 'green', '已下架': 'gray',
      '待付款': 'amber', '待发货': 'blue', '已发货': 'gold', '已完成': 'green', '已取消': 'gray', '售后中': 'red',
      '订单完成': 'green', '订单已处理': 'blue', '订单取消': 'gray',
      '用户提交订单': 'amber', '配送员已经接单': 'gold', '配送中': 'blue', '已送达': 'green',
      '待审核': 'amber', '审核通过待寄回': 'blue', '退款中': 'gold', '已拒绝': 'gray',
      '已授权': 'green', '即将过期': 'amber', '待授权': 'gray', '授权失败': 'red',
      '已通过': 'green', '已驳回': 'gray',
      '营业中': 'green', '休息': 'amber', '已下线': 'red', '筹备中': 'blue', '已暂停': 'gray'
    };
    return '<span class="pill ' + (map[s] || 'gray') + '">' + esc(s) + '</span>';
  }

  function codePill(code) {
    var cls = code < 300 ? 'green' : code < 500 ? 'amber' : 'red';
    return '<span class="pill ' + cls + '">' + code + '</span>';
  }

  function deltaHTML(val, suffix, invert) {
    var good = invert ? val <= 0 : val >= 0;
    var cls = Math.abs(val) < 0.05 ? 'neutral' : (good ? 'good' : 'bad');
    var arrow = val > 0 ? '↑' : (val < 0 ? '↓' : '·');
    return '<span class="delta ' + cls + '">' + arrow + ' ' + Math.abs(val) + (suffix || '%') + '</span>';
  }

  function closeIcon() {
    return '<button class="icon-btn x" data-close aria-label="关闭"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  }

  function emptyState(title, desc, icon) {
    return '<div class="empty"><div class="ic">' +
      (icon || '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>') +
      '</div><h4>' + esc(title) + '</h4><p>' + esc(desc || '') + '</p></div>';
  }

  /* ============ 图标 ============ */
  var ICON = {
    dash: '<path d="M4 4h7v7H4zM13 4h7v5h-7zM13 13h7v7h-7zM4 15h7v5H4z"/>',
    order: '<path d="M6 7.5h12l-1 12.5H7L6 7.5z"/><path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/>',
    after: '<path d="M4 12a8 8 0 1 0 3-6.2"/><path d="M4 4v4.5h4.5"/><path d="M12 8.5V12l2.5 1.5"/>',
    box: '<path d="M20.5 8L12 3.5 3.5 8 12 12.5 20.5 8z"/><path d="M3.5 8v8L12 20.5 20.5 16V8"/><path d="M12 12.5V20.5"/>',
    store: '<path d="M4 9.5h16V20H4z"/><path d="M9 20v-5.5h6V20"/><path d="M2.5 9.5L5 3.5h14l2.5 6"/>',
    hq: '<path d="M4 8l8-4 8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16.5l4-5.5 3 3 5-7"/>',
    link: '<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    log: '<path d="M4 5.5h16v13H4z"/><path d="M7.5 9.5l2.5 2.5-2.5 2.5"/><path d="M12.5 14.5h4"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="3.4"/><path d="M12 1.8v3.2M12 19v3.2M1.8 12h3.2M19 12h3.2"/>',
    user: '<circle cx="12" cy="8" r="3.6"/><path d="M4.6 20c.9-4 3.9-6.1 7.4-6.1s6.5 2.1 7.4 6.1"/>',
    shield: '<path d="M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
    download: '<path d="M12 3.5v11"/><path d="M7.5 10.5L12 15l4.5-4.5"/><path d="M4 19.5h16"/>',
    plug: '<path d="M9 3v4M15 3v4"/><path d="M6 7h12v3a6 6 0 0 1-12 0V7z"/><path d="M12 16v5"/>',
    city: '<path d="M3 20.5h18"/><path d="M5 20.5V9l5-4 5 4v11.5"/><path d="M15 20.5V12l4 2.5v6"/>',
    grade: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    channel: '<circle cx="6" cy="12" r="2.4"/><circle cx="18" cy="6" r="2.4"/><circle cx="18" cy="18" r="2.4"/><path d="M8.2 10.8l7.6-3.6M8.2 13.2l7.6 3.6"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.2 2"/>',
    shelf: '<path d="M4 5.5h16v4H4zM4 14.5h16v4H4z"/><path d="M7.5 7.5h2M7.5 16.5h2"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">' + ICON[name] + '</svg>';
  }

  /* ============ 导航 ============ */
  var NAV = [
    { group: '概览', items: [
      { key: 'dashboard', label: '数据看板' },
      { key: 'city_board', label: '城市看板' },
      { key: 'store_board', label: '门店看板' },
      { key: 'channel_board', label: '渠道看板' }
    ] },
    {
      group: '交易管理', items: [
        { key: 'orders', label: '订单管理' },
        { key: 'aftersales', label: '售后订单' }
      ]
    },
    {
      group: '商品中心', items: [
        { key: 'products', label: '门店商品管理' },
        { key: 'hq_products', label: '总部商品库' }
      ]
    },
    {
      group: '门店管理', items: [
        { key: 'stores', label: '门店管理' },
        { key: 'analytics', label: '经营指标分析' },
        { key: 'auth', label: '店铺授权与绑定' }
      ]
    },
    {
      group: '运营管理', items: [
        { key: 'cloud_store_apply', label: '云店营业/休息申请' },
        { key: 'cloud_product_apply', label: '云店商品上/下架申请' }
      ]
    },
    { group: '市场洞察', items: [{ key: 'competitors', label: '竞品分析' }] },
    { group: '任务中心', items: [{ key: 'downloads', label: '下载中心' }] },
    {
      group: '平台对接', items: [
        { key: 'integration', label: '平台对接信息' },
        { key: 'logs', label: '接口日志' }
      ]
    },
    {
      group: '系统管理', items: [
        { key: 'users', label: '用户管理' },
        { key: 'roles', label: '角色权限' },
        { key: 'subjects', label: '主体管理' }
      ]
    }
  ];
  var ICON_OF = {
    dashboard: 'dash', competitors: 'target', orders: 'order', aftersales: 'after', products: 'box',
    city_board: 'city', store_board: 'grade', channel_board: 'channel',
    stores: 'store', analytics: 'chart', auth: 'link', logs: 'log', users: 'user', roles: 'shield', downloads: 'download',
    cloud_store_apply: 'clock', cloud_product_apply: 'shelf',
    integration: 'plug', hq_products: 'hq', subjects: 'plug'
  };
  var TITLES = {
    dashboard: ['数据看板', '经营总览'],
    city_board: ['城市看板', '城市 × 平台 × 时间'],
    store_board: ['门店看板', 'SABC 分级 · 单量 · 经营 · 库存'],
    channel_board: ['渠道看板', '平台 + 渠道 × 店铺订单'],
    competitors: ['竞品分析', '市场洞察'],
    orders: ['订单管理', '全渠道订单'],
    aftersales: ['售后订单管理', '退款 / 退货 / 换货'],
    products: ['门店商品管理', '商品库'],
    hq_products: ['总部商品库', '总部商品主数据 · 规划中'],
    stores: ['门店管理', '门店档案 · 平台明细'],
    cloud_store_apply: ['云店营业/休息申请', '营业状态变更 · 提交与审核'],
    cloud_product_apply: ['云店商品上/下架申请', '商品售卖状态变更 · 提交与审核'],
    analytics: ['门店经营指标分析', '经营分析'],
    auth: ['店铺授权与绑定', '渠道授权'],
    logs: ['平台接口日志', '开放平台调用链路 · 按平台隔离'],
    integration: ['平台对接信息', '自研商家 · 开放平台直连'],
    users: ['用户管理', '账号 · 角色分配'],
    roles: ['角色权限配置', '菜单 / 按钮'],
    subjects: ['主体管理', '平台接入账号 · 同一渠道多主体'],
    downloads: ['下载中心', '导出任务 · 文件下载']
  };

  function pendingCount(key) {
    if (key === 'orders') return ORDER_META.pending;
    if (key === 'aftersales') return DB.aftersales.filter(function (a) { return a.status === '待审核'; }).length;
    if (key === 'auth') return DB.auths.filter(function (a) { return a.status === '即将过期' || a.status === '授权失败'; }).length;
    if (key === 'cloud_store_apply') return opsPending('hours');
    if (key === 'cloud_product_apply') return opsPending('product');
    return 0;
  }

  function renderNav() {
    var html = '';
    NAV.forEach(function (g) {
      var items = g.items.filter(function (it) { return canMenu(it.key) && !menuHidden(it.key); });
      if (!items.length) return;
      html += '<div class="nav-group"><div class="nav-label">' + g.group + '</div>';
      items.forEach(function (it) {
        var n = pendingCount(it.key);
        var cls = it.key === state.route ? ' active' : '';
        html += '<button class="nav-item' + cls + '" data-nav="' + it.key + '">' + icon(ICON_OF[it.key]) +
          '<span>' + it.label + '</span>' +
          (n ? '<span class="nav-badge' + (it.key === 'aftersales' ? '' : ' gold') + '">' + n + '</span>' : '') +
          '</button>';
      });
      html += '</div>';
    });
    $('#nav').innerHTML = html;
  }

  /* ============ 状态 ============ */
  var state = {
    route: 'dashboard',
    tabs: [],
    dashRange: 7,
    cityBoard: { days: 30, platform: '全部', province: '全部', city: '全部', date: '', metric: 'gmv', trend: 'platform' },
    storeBoard: { days: 30, platform: '全部', province: '全部', city: '全部', store: '全部', level: '全部', metric: 'gmv', page: 1 },
    channelBoard: { days: 30, platform: '全部', province: '全部', city: '全部', store: '全部', metric: 'gmv', page: 1 },
    products: { q: '', cat: '全部', status: '全部', platform: '全部', city: '全部', kind: '全部', recommend: '全部', sort: '月售最高', page: 1, selected: {} },
    orders: { status: '全部', ship: '全部', platform: '全部', city: '全部', q: '', d1: '', d2: '', page: 1 },
    as: { plat: '', status: '全部', q: '', f: {}, more: false, page: 1 },
    logs: { status: '全部', method: '全部', platform: '全部', api: '全部', q: '', page: 1 },
    integration: { platform: '全部', q: '' },
    auth: { status: '全部', platform: '全部', q: '' },
    stores: { q: '', platform: '全部', city: '全部', status: '全部', delivery: '全部', sort: '门店名称', page: 1 },
    cloudStoreApply: { status: '全部', platform: '全部', q: '', page: 1, list: null },
    cloudProductApply: { status: '全部', platform: '全部', q: '', page: 1, list: null },
    analytics: { range: 30, store: '全部', page: 1 },
    comp: { storeId: '', radius: 5, brand: '全部', page: 1 },
    users: { q: '', role: '全部', status: '全部' },
    roles: { sel: 'platform_ops' },
    subjects: { platform: '全部', page: 1 }
  };
  var pendingCharts = [];

  /* ============ 图表 ============ */
  function renderLineChart(canvas, labels, values, opt) {
    if (!canvas) return;
    opt = opt || {};
    var parent = canvas.parentNode;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    parent.appendChild(tip);
    var geo = null;
    var hover = -1;

    function draw() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var W = rect.width, H = rect.height;
      var padL = 44, padR = 12, padT = 14, padB = 24;
      var iw = W - padL - padR, ih = H - padT - padB;
      var max = Math.max.apply(null, values), min = Math.min.apply(null, values);
      var span = (max - min) || 1;
      max = max + span * 0.22;
      min = Math.max(0, min - span * 0.45);
      function X(i) { return padL + (labels.length <= 1 ? iw / 2 : i * iw / (labels.length - 1)); }
      function Y(v) { return padT + ih - (v - min) / (max - min) * ih; }

      ctx.clearRect(0, 0, W, H);
      ctx.font = '10.5px "PingFang SC", sans-serif';
      ctx.fillStyle = '#93A6A0';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (var t = 0; t <= 4; t++) {
        var v = min + (max - min) * t / 4;
        var y = Y(v);
        ctx.beginPath();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = '#EDF3F1';
        ctx.lineWidth = 1;
        ctx.moveTo(padL, y);
        ctx.lineTo(W - padR, y);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillText((v / 10000).toFixed(0) + '万', padL - 8, y);
      }

      var grad = ctx.createLinearGradient(0, padT, 0, padT + ih);
      grad.addColorStop(0, 'rgba(27,138,118,.22)');
      grad.addColorStop(1, 'rgba(27,138,118,0)');
      ctx.beginPath();
      ctx.moveTo(X(0), Y(values[0]));
      for (var i = 1; i < values.length; i++) ctx.lineTo(X(i), Y(values[i]));
      ctx.lineTo(X(values.length - 1), padT + ih);
      ctx.lineTo(X(0), padT + ih);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      for (var j = 0; j < values.length; j++) {
        if (j === 0) ctx.moveTo(X(j), Y(values[j]));
        else ctx.lineTo(X(j), Y(values[j]));
      }
      ctx.strokeStyle = '#12695A';
      ctx.lineWidth = 2;
      ctx.lineJoin = 'round';
      ctx.stroke();

      var lastX = X(values.length - 1), lastY = Y(values[values.length - 1]);
      ctx.beginPath();
      ctx.arc(lastX, lastY, 3.4, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#12695A';
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#93A6A0';
      var step = Math.max(1, Math.ceil(labels.length / 7));
      for (var k = 0; k < labels.length; k++) {
        if (k % step === 0 || k === labels.length - 1) ctx.fillText(labels[k], X(k), padT + ih + 8);
      }

      geo = { padL: padL, iw: iw, X: X, Y: Y };

      if (hover >= 0 && hover < values.length) {
        var hx = X(hover), hy = Y(values[hover]);
        ctx.beginPath();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#B7CEC7';
        ctx.lineWidth = 1;
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, padT + ih);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath();
        ctx.arc(hx, hy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#fff';
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = '#12695A';
        ctx.stroke();
      }
    }

    canvas.addEventListener('mousemove', function (e) {
      if (!geo) return;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left - geo.padL;
      var idx = Math.round(x / (geo.iw / Math.max(1, values.length - 1)));
      idx = Math.max(0, Math.min(values.length - 1, idx));
      if (idx !== hover) {
        hover = idx;
        draw();
      }
      tip.innerHTML = '<b>' + esc(labels[idx]) + '</b> · ' + (opt.fmt ? opt.fmt(values[idx]) : nf(values[idx]));
      tip.style.left = geo.X(idx) + 'px';
      tip.style.top = (geo.Y(values[idx]) - 10) + 'px';
      tip.classList.add('show');
    });
    canvas.addEventListener('mouseleave', function () {
      hover = -1; tip.classList.remove('show'); draw();
    });

    if (window.ResizeObserver) {
      var ro = new ResizeObserver(debounce(draw, 90));
      ro.observe(canvas);
    }
    draw();
  }

  /* 多序列折线图（竞品对比用） */
  function renderMultiLineChart(canvas, labels, series, opt) {
    if (!canvas) return;
    opt = opt || {};
    var parent = canvas.parentNode;
    if (getComputedStyle(parent).position === 'static') parent.style.position = 'relative';
    var tip = document.createElement('div');
    tip.className = 'chart-tip';
    tip.style.textAlign = 'left';
    tip.style.lineHeight = '1.7';
    parent.appendChild(tip);
    var geo = null, hover = -1;

    function draw() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var W = rect.width, H = rect.height;
      var padL = 40, padR = 12, padT = 14, padB = 24;
      var iw = W - padL - padR, ih = H - padT - padB;
      var all = [];
      series.forEach(function (s) { all = all.concat(s.values); });
      var max = Math.max.apply(null, all), min = Math.min.apply(null, all);
      var span = (max - min) || 1;
      max = max + span * 0.2; min = Math.max(0, min - span * 0.25);
      function X(i) { return padL + i * iw / (labels.length - 1); }
      function Y(v) { return padT + ih - (v - min) / (max - min) * ih; }

      ctx.clearRect(0, 0, W, H);
      ctx.font = '10.5px "PingFang SC", sans-serif';
      ctx.fillStyle = '#93A6A0';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      for (var t = 0; t <= 4; t++) {
        var v = min + (max - min) * t / 4;
        var y = Y(v);
        ctx.beginPath();
        ctx.setLineDash([3, 4]);
        ctx.strokeStyle = '#EDF3F1';
        ctx.lineWidth = 1;
        ctx.moveTo(padL, y); ctx.lineTo(W - padR, y); ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillText(String(Math.round(v)), padL - 7, y);
      }

      /* 我方序列的浅色面积 */
      var s0 = series[0];
      var g = ctx.createLinearGradient(0, padT, 0, padT + ih);
      g.addColorStop(0, 'rgba(18,105,90,.14)');
      g.addColorStop(1, 'rgba(18,105,90,0)');
      ctx.beginPath();
      ctx.moveTo(X(0), Y(s0.values[0]));
      for (var i = 1; i < s0.values.length; i++) ctx.lineTo(X(i), Y(s0.values[i]));
      ctx.lineTo(X(s0.values.length - 1), padT + ih);
      ctx.lineTo(X(0), padT + ih);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();

      series.forEach(function (s) {
        ctx.beginPath();
        for (var j = 0; j < s.values.length; j++) {
          if (j === 0) ctx.moveTo(X(j), Y(s.values[j]));
          else ctx.lineTo(X(j), Y(s.values[j]));
        }
        ctx.strokeStyle = s.color;
        ctx.lineWidth = j2w(s);
        ctx.lineJoin = 'round';
        ctx.stroke();
      });
      function j2w(s) { return s.name === '润泽心选' ? 2.4 : 1.6; }

      series.forEach(function (s) {
        var lx = X(s.values.length - 1), ly = Y(s.values[s.values.length - 1]);
        ctx.beginPath();
        ctx.arc(lx, ly, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = s.color; ctx.stroke();
      });

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#93A6A0';
      var step = Math.max(1, Math.ceil(labels.length / 8));
      for (var k = 0; k < labels.length; k++) {
        if (k % step === 0 || k === labels.length - 1) ctx.fillText(labels[k], X(k), padT + ih + 8);
      }

      geo = { padL: padL, iw: iw, X: X, Y: Y };

      if (hover >= 0 && hover < labels.length) {
        var hx = X(hover);
        ctx.beginPath();
        ctx.setLineDash([3, 3]);
        ctx.strokeStyle = '#B7CEC7';
        ctx.lineWidth = 1;
        ctx.moveTo(hx, padT); ctx.lineTo(hx, padT + ih); ctx.stroke();
        ctx.setLineDash([]);
        series.forEach(function (s) {
          ctx.beginPath();
          ctx.arc(hx, Y(s.values[hover]), 3.6, 0, Math.PI * 2);
          ctx.fillStyle = '#fff'; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = s.color; ctx.stroke();
        });
      }
    }

    canvas.addEventListener('mousemove', function (e) {
      if (!geo) return;
      var rect = canvas.getBoundingClientRect();
      var x = e.clientX - rect.left - geo.padL;
      var idx = Math.round(x / (geo.iw / Math.max(1, labels.length - 1)));
      idx = Math.max(0, Math.min(labels.length - 1, idx));
      if (idx !== hover) { hover = idx; draw(); }
      var rows = '<b>' + esc(labels[idx]) + '</b>' + series.map(function (s) {
        return '<div style="display:flex;align-items:center;gap:5px;white-space:nowrap">' +
          '<i style="width:7px;height:7px;border-radius:2px;background:' + s.color + ';display:inline-block"></i>' +
          esc(s.name) + ' <span style="font-weight:600">' + s.values[idx] + '</span></div>';
      }).join('');
      tip.innerHTML = rows;
      tip.style.left = Math.min(Math.max(geo.X(idx), 70), rect.width - 80) + 'px';
      tip.style.top = (geo.Y(series[0].values[idx]) - 12) + 'px';
      tip.classList.add('show');
    });
    canvas.addEventListener('mouseleave', function () {
      hover = -1; tip.classList.remove('show'); draw();
    });
    if (window.ResizeObserver) new ResizeObserver(debounce(draw, 90)).observe(canvas);
    draw();
  }

  function renderDonut(canvas, data) {
    if (!canvas) return;
    function draw() {
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      var dpr = window.devicePixelRatio || 1;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      var ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var W = rect.width, H = rect.height;
      var total = data.reduce(function (a, b) { return a + b.value; }, 0);
      var cx = W / 2, cy = H / 2;
      var r = Math.min(W, H) / 2 - 16;
      var start = -Math.PI / 2;
      ctx.clearRect(0, 0, W, H);
      data.forEach(function (d) {
        var ang = d.value / total * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r, start + 0.012, start + ang - 0.012);
        ctx.lineWidth = 17;
        ctx.lineCap = 'butt';
        ctx.strokeStyle = d.color;
        ctx.stroke();
        start += ang;
      });
      ctx.beginPath();
      ctx.arc(cx, cy, r - 12, 0, Math.PI * 2);
      ctx.strokeStyle = '#F2F7F5';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    if (window.ResizeObserver) new ResizeObserver(debounce(draw, 90)).observe(canvas);
    draw();
  }

  function sparkline(vals, color) {
    var w = 88, h = 30;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals);
    var span = (max - min) || 1;
    var pts = vals.map(function (v, i) {
      return [(i / (vals.length - 1)) * w, h - 3 - ((v - min) / span) * (h - 7)];
    });
    var line = pts.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join(' ');
    var area = line + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
    var id = 'sg' + Math.random().toString(36).slice(2, 7);
    return '<svg class="spark" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none">' +
      '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + color + '" stop-opacity=".18"/>' +
      '<stop offset="100%" stop-color="' + color + '" stop-opacity="0"/>' +
      '</linearGradient></defs>' +
      '<path d="' + area + '" fill="url(#' + id + ')"/>' +
      '<path d="' + line + '" fill="none" stroke="' + color + '" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  }

  /* ============ 分页 ============ */
  function pager(total, page, per, act) {
    var pages = Math.max(1, Math.ceil(total / per));
    if (page > pages) page = pages;
    var from = total ? (page - 1) * per + 1 : 0;
    var to = Math.min(total, page * per);
    var start = Math.max(1, page - 2);
    var end = Math.min(pages, start + 4);
    start = Math.max(1, end - 4);
    var btns = '';
    for (var i = start; i <= end; i++) {
      btns += '<button class="' + (i === page ? 'active' : '') + '" data-act="' + act + '" data-page="' + i + '">' + i + '</button>';
    }
    return '<div class="table-foot"><span>共 ' + total + ' 条，当前 ' + from + '-' + to + '</span><span class="spacer"></span>' +
      '<div class="pager"><button data-act="' + act + '" data-page="' + (page - 1) + '"' + (page <= 1 ? ' disabled' : '') + '>上一页</button>' +
      btns + '<button data-act="' + act + '" data-page="' + (page + 1) + '"' + (page >= pages ? ' disabled' : '') + '>下一页</button></div></div>';
  }

  /* ============ 页面：数据看板 ============ */
  function pageDashboard() {
    var m = ORDER_META;
    var as = AS_META;
    var sparkData = DASH.hours.map(function (x) { return x.gmv; });
    var top = DASH.stores.slice(0, 5);
    var maxGmv = top.length ? top[0].gmv : 1;
    var waitShip = m.pending;
    var waitAs = as.pending;
    var lowStock = PROD_META.zero;
    var maxHourG = Math.max.apply(null, DASH.hours.map(function (x) { return x.gmv; }));

    var html = '<div class="page-head"><div><h1>数据看板 <span class="tag-live"><i></i>真实数据</span></h1>' +
      '<p>数据源：订单管理数据.xlsx（' + m.dateRange + ' · ' + nf(m.total) + ' 单）· 售后订单数据（' + nf(as.total) + ' 单）· 全量真实数据同步</p></div>' +
      '<div class="head-actions">' +
      '<button class="btn" data-act="export" data-type="dashboard">导出日报</button>' +
      '<button class="btn primary" data-act="goto" data-to="analytics">深入分析</button></div></div>';

    html += '<div class="kpi-grid">';
    html += kpiCard('成交额 GMV', yuan(m.gmv), '', '数据日期 ' + m.dateRange.slice(5), sparkData.length ? sparkline(sparkData, '#12695A') : '', '');
    html += kpiCard('订单量', nf(m.total) + '<small>单</small>', '', nf(m.rawRows) + ' 行明细 · ' + nf(m.qty) + ' 件', sparkline(DASH.hours.map(function (x) { return x.orders; }), '#3A6DB3'), 'blue');
    html += kpiCard('客单价', yuan(m.aov), '', '多商品订单 ' + nf(m.multi) + ' 单', sparkline(DASH.hours.map(function (x) { return x.orders ? Math.round(x.gmv / x.orders) : 0; }), '#B9892F'), 'gold');
    html += kpiCard('售后退款率', as.refundRate.toFixed(2) + '<small>%</small>', '', '售后 ' + nf(as.total) + ' 单 · ' + yuan(as.amount), sparkline(as.reasons.map(function (r) { return r.count; }), '#C1463D'), 'red');
    html += '</div>';

    html += '<div class="grid-2">';
    html += '<section class="card"><div class="card-head"><div><h3>分时成交趋势</h3>' +
      '<div class="sub">' + m.dateRange + ' · 24 小时成交额分布 · 合计 ' + yuan(m.gmv) + ' / ' + nf(m.total) + ' 单</div></div>' +
      '<div class="right"><span class="chip">' + (DASH.hMin > 9 ? '' : '0') + DASH.hMin + ':00 — ' + DASH.hMax + ':00</span></div></div>' +
      '<div class="card-body" style="padding-top:10px"><div style="height:238px"><canvas id="gmvChart" style="width:100%;height:238px;display:block"></canvas></div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>门店 GMV 排行</h3><div class="sub">' + m.dateRange + ' · 共 ' + nf(DASH.stores.length) + ' 家门店 · TOP 5</div></div>' +
      '<div class="right"><button class="link-btn" data-act="goto" data-to="analytics">全部</button></div></div>' +
      '<div class="card-body"><div class="rank-list">';
    top.forEach(function (s, i) {
      html += '<div class="rank-row"><div class="rank-idx ' + (i === 0 ? 'top' : i === 1 ? 'top2' : '') + '">' + (i + 1) + '</div>' +
        '<div class="rank-body"><div class="rank-name"><span title="' + esc(s.name) + '">' + esc(s.name) + '</span><span class="v">' + yuan(s.gmv) + '</span></div>' +
        '<div class="bar' + (i === 1 ? ' gold' : '') + '"><i style="width:' + Math.round(s.gmv / maxGmv * 100) + '%"></i></div>' +
        '<div class="rank-foot"><span>' + esc(s.city) + '</span><span>' + nf(s.orders) + ' 单 · 客单价 ' + yuan(s.gmv / s.orders) + '</span></div></div></div>';
    });
    html += '</div></div></section></div>';

    html += '<div class="grid-3">';
    html += '<section class="card"><div class="card-head"><div><h3>渠道成交构成</h3><div class="sub">按成交额占比 · ' + m.platforms.length + ' 个平台</div></div></div>' +
      '<div class="card-body"><div class="donut-wrap" style="height:150px"><canvas id="channelDonut" style="width:150px;height:150px"></canvas>' +
      '<div class="donut-center"><div class="v">' + wan(m.gmv) + '</div><div class="l">成交额</div></div></div>' +
      '<div class="legend">' + DASH.plats.map(function (c) {
        return '<span><i style="background:' + c.color + '"></i>' + esc(c.name) + ' ' + c.pct + '%</span>';
      }).join('') + '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>待处理事项</h3><div class="sub">需运营在今日内跟进</div></div>' +
      '<div class="right"><span class="pill amber">3 项</span></div></div><div class="card-body" style="padding-top:6px"><div class="todo-list">';
    var todos = [
      { t: '配送中 / 待配送订单', d: '订单已处理 · 平台侧未完结', n: waitShip, c: '#3A6DB3', bg: '#EBF1FA', to: 'orders', ic: ICON.order },
      { t: '待审核售后', d: '售后订单数据 · 需人工审核', n: waitAs, c: '#B0700F', bg: '#FBF1DE', to: 'aftersales', ic: ICON.after },
      { t: '在售且库存显示 0', d: '平台库存仅 9 个 SKU 有货 · 疑似未同步', n: lowStock, c: '#12695A', bg: '#E7F3EF', to: 'products', ic: ICON.box }
    ];
    todos.forEach(function (x) {
      html += '<div class="todo-item" data-act="goto" data-to="' + x.to + '"><div class="todo-ic" style="background:' + x.bg + ';color:' + x.c + '">' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + x.ic + '</svg></div>' +
        '<div><div class="t">' + x.t + '</div><div class="d">' + x.d + '</div></div>' +
        '<div class="n" style="color:' + x.c + '">' + x.n + '</div>' +
        '<svg class="arrow" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg></div>';
    });
    html += '</div></div></section>';

    var maxReason = as.reasons.length ? as.reasons[0].count : 1;
    html += '<section class="card"><div class="card-head"><div><h3>售后原因分布</h3><div class="sub">售后订单数据 · 共 ' + nf(as.total) + ' 单</div></div></div>' +
      '<div class="card-body"><div class="rank-list" style="gap:11px">';
    as.reasons.forEach(function (r) {
      html += '<div class="rank-row" style="grid-template-columns:1fr"><div class="rank-body"><div class="rank-name"><span>' + esc(r.name) + '</span><span class="v">' + r.pct + '%</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(4, Math.round(r.count / maxReason * 100)) + '%;background:linear-gradient(90deg,#E7B75C,#B0700F)"></i></div>' +
        '<div class="rank-foot"><span>' + nf(r.count) + ' 单</span></div></div></div>';
    });
    html += '</div></div></section>';
    html += '</div>';

    html += '<section class="card"><div class="card-head"><div><h3>最新订单</h3><div class="sub">按下单时间倒序 · 数据源：' +
      esc(DB.orderSource ? DB.orderSource.file : '订单库') + '</div></div>' +
      '<div class="right"><button class="link-btn" data-act="goto" data-to="orders">查看全部</button></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>订单号</th><th>门店</th><th>渠道</th><th>商品</th><th class="num">金额</th><th>状态</th><th>下单时间</th></tr></thead><tbody>';
    ORDERS.slice(0, 6).forEach(function (o) {
      var first = o.items[0] || { name: '—', qty: 0 };
      html += '<tr><td><span class="mono strong">' + o.no + '</span></td><td>' + esc(o.store) + '</td><td>' + platChip(o.platform) + '</td>' +
        '<td><span class="cell-main" style="font-weight:400;max-width:230px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block" title="' + esc(first.name) + '">' +
        esc(first.name) + '</span><span class="cell-sub">× ' + first.qty + (o.items.length > 1 ? ' · 共 ' + o.items.length + ' 种商品' : '') + '</span></td>' +
        '<td class="num strong">' + yuan(o.amount) + '</td><td>' + statusPill(o.status) + '</td><td class="mono">' + o.time + '</td></tr>';
    });
    html += '</tbody></table></div></section>';

    pendingCharts.push(function () {
      renderLineChart($('#gmvChart'), DASH.hours.slice(DASH.hMin, DASH.hMax + 1).map(function (x) { return (x.h < 10 ? '0' : '') + x.h + '时'; }),
        DASH.hours.slice(DASH.hMin, DASH.hMax + 1).map(function (x) { return x.gmv; }), { fmt: yuan });
      renderDonut($('#channelDonut'), DASH.plats.map(function (c) { return { name: c.name, value: c.pct, color: c.color }; }));
    });
    return html;
  }

  function kpiCard(label, value, delta, desc, spark, tone) {
    return '<div class="kpi ' + (tone || '') + '"><div class="kpi-top">' + label + '</div>' +
      '<div class="kpi-val">' + value + '</div>' +
      '<div class="kpi-foot"><span>' + delta + ' <span style="margin-left:2px">' + desc + '</span></span>' + spark + '</div></div>';
  }

  /* ============ 多维看板：城市 / 门店 / 渠道（1.6 / 1.7 / 1.8） ============
     所有指标只读取 rebuildData() 过滤后的 ORDERS / PRODUCTS / STORES，
     因此自动继承当前账号的「平台 + 城市 + 门店」数据权限。 */
  var BD_COLORS = ['#12695A', '#C9453C', '#E2743A', '#3A6DB3', '#C99A2E', '#8E5AA8'];
  var BD_GRADE_COLOR = { S: '#B9892F', A: '#12695A', B: '#3A6DB3', C: '#7C8F88' };
  var BD_PROVINCE = {
    /* 直辖市 */
    '上海': '上海市', '北京': '北京市', '天津': '天津市', '重庆': '重庆市',
    /* 浙江省 */
    '杭州': '浙江省', '温州': '浙江省', '绍兴': '浙江省', '嘉兴': '浙江省', '湖州': '浙江省',
    '宁波': '浙江省', '金华': '浙江省', '台州': '浙江省', '丽水': '浙江省', '衢州': '浙江省', '舟山': '浙江省',
    /* 江苏省 */
    '无锡': '江苏省', '南京': '江苏省', '苏州': '江苏省', '常州': '江苏省', '徐州': '江苏省',
    '南通': '江苏省', '宿迁': '江苏省', '连云港': '江苏省',
    /* 广东省 */
    '广州': '广东省', '深圳': '广东省', '东莞': '广东省', '佛山': '广东省',
    '惠州': '广东省', '潮州': '广东省', '珠海': '广东省',
    /* 山东省 */
    '日照': '山东省', '泰安': '山东省', '济宁': '山东省', '淄博': '山东省', '潍坊': '山东省',
    '烟台': '山东省', '聊城': '山东省', '胶州': '山东省', '青岛': '山东省',
    /* 河南省 */
    '平顶山': '河南省', '开封': '河南省', '新乡': '河南省', '濮阳': '河南省', '郑州': '河南省',
    /* 河北省 */
    '廊坊': '河北省', '衡水': '河北省', '邢台': '河北省',
    /* 湖南省 */
    '常德': '湖南省', '株洲': '湖南省', '永州': '湖南省', '湘潭': '湖南省',
    '益阳': '湖南省', '衡阳': '湖南省', '邵阳': '湖南省', '郴州': '湖南省', '长沙': '湖南省',
    /* 江西省 */
    '上饶': '江西省', '南昌': '江西省', '萍乡': '江西省', '鹰潭': '江西省',
    /* 四川省 */
    '成都': '四川省', '南充': '四川省', '宜宾': '四川省', '达州': '四川省',
    /* 安徽省 */
    '宿州': '安徽省',
    /* 福建省 */
    '厦门': '福建省',
    /* 黑龙江省 */
    '哈尔滨': '黑龙江省',
    /* 山西省 */
    '太原': '山西省', '运城': '山西省',
    /* 湖北省 */
    '武汉': '湖北省', '襄阳': '湖北省',
    /* 辽宁省 */
    '沈阳': '辽宁省', '阜新': '辽宁省',
    /* 其他省份 */
    '长春': '吉林省', '西安': '陕西省', '银川': '宁夏'
  };
  function bdProvince(city) {
    var c = cityKey(city);
    return BD_PROVINCE[c] || (c ? '其他地区' : '未知');
  }
  /* 省级行政中心坐标（GCJ-02），用于地图气泡定位；与 bdProvince 返回值一致 */
  var BD_PROV_CENTER = {
    '北京市': [116.4074, 39.9042], '上海市': [121.4737, 31.2304],
    '天津市': [117.2009, 39.0842], '重庆市': [106.5516, 29.5630],
    '河北省': [114.5149, 38.0428], '山西省': [112.5489, 37.8706],
    '辽宁省': [123.4315, 41.8057], '吉林省': [125.3235, 43.8171],
    '黑龙江省': [126.5349, 45.8038], '江苏省': [118.7969, 32.0603],
    '浙江省': [120.1551, 30.2741], '安徽省': [117.2272, 31.8206],
    '福建省': [119.2965, 26.0745], '江西省': [115.8582, 28.6829],
    '山东省': [117.1201, 36.6512], '河南省': [113.6254, 34.7466],
    '湖北省': [114.3055, 30.5928], '湖南省': [112.9388, 28.2280],
    '广东省': [113.2644, 23.1291], '四川省': [104.0665, 30.5723],
    '陕西省': [108.9398, 34.3416], '甘肃省': [103.8343, 36.0611],
    '青海省': [101.7782, 36.6171], '宁夏': [106.2309, 38.4872],
    '内蒙古': [111.7492, 40.8426], '新疆': [87.6168, 43.8256],
    '西藏': [91.1322, 29.6604], '广西': [108.3669, 22.8170],
    '海南省': [110.3312, 20.0311], '贵州省': [106.6297, 26.6470],
    '云南省': [102.8329, 24.8801]
  };
  /* 省级订单聚合（按当前筛选 + 数据权限过滤后的订单） */
  function bdProvAgg(list) {
    return bdAgg(list, function (o) { return bdProvince(o.city); })
      .filter(function (a) { return a.name && a.name !== '未知'; })
      .sort(function (a, b) { return b.orders - a.orders; });
  }
  /* 腾讯地图 GL JS 按需加载（代理模式，SDK URL 不带 key） */
  var bdMapSdk = 0, bdMapCbs = [], bdMapInst = null;
  function bdEnsureTMap(cb) {
    if (window.TMap && window.TMap.Map) { bdMapSdk = 2; cb(true); return; }
    if (bdMapSdk === 2) { cb(true); return; }
    if (bdMapSdk === 3) { cb(false); return; }
    if (cb) bdMapCbs.push(cb);
    if (bdMapSdk === 1) return;
    /* 非 http(s) 环境（如 file://、部分离线预览）无法加载在线 SDK，直接降级 */
    if (!/^https?:/.test(String(location.protocol))) {
      bdMapSdk = 3;
      var qf = bdMapCbs.slice(); bdMapCbs = [];
      qf.forEach(function (f) { try { f(false); } catch (e) { } });
      return;
    }
    bdMapSdk = 1;
    var s = document.createElement('script');
    s.src = 'https://map.qq.com/api/gljs?v=1.exp';
    s.onload = function () {
      bdMapSdk = (window.TMap && window.TMap.Map) ? 2 : 3;
      var q = bdMapCbs.slice(); bdMapCbs = [];
      q.forEach(function (f) { try { f(bdMapSdk === 2); } catch (e) { } });
    };
    s.onerror = function () {
      bdMapSdk = 3;
      var q = bdMapCbs.slice(); bdMapCbs = [];
      q.forEach(function (f) { try { f(false); } catch (e) { } });
    };
    document.head.appendChild(s);
    setTimeout(function () {
      if (bdMapSdk === 1) {
        bdMapSdk = 3;
        var q = bdMapCbs.slice(); bdMapCbs = [];
        q.forEach(function (f) { try { f(false); } catch (e) { } });
      }
    }, 8000);
  }
  function bdBubble(num, color, r) {
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + (2 * r) + '" height="' + (2 * r) + '">' +
      '<circle cx="' + r + '" cy="' + r + '" r="' + (r - 3) + '" fill="' + color + '" fill-opacity="0.9" stroke="#fff" stroke-width="2"/>' +
      '<text x="' + r + '" y="' + (r + 4) + '" text-anchor="middle" font-size="11" fill="#fff" font-weight="700">' + num + '</text></svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  /* 省份气泡信息面板（InfoWindow）：展示订单数并在面板内下钻 */
  var bdMapInfoWin = null;
  function bdInfoHTML(a) {
    return '<div class="bd-info" style="min-width:196px;padding:2px 4px 3px;font-family:-apple-system,BlinkMacSystemFont,\'Segoe UI\',\'Microsoft YaHei\',sans-serif;">' +
      '<div style="font-size:13px;font-weight:700;color:#12695A;padding:2px 0 7px;margin-bottom:6px;border-bottom:1px solid #E6ECE9;">' + esc(a.name) + '</div>' +
      '<div style="display:flex;justify-content:space-between;gap:16px;font-size:12px;line-height:1.95;color:#5A6B65;"><span>订单量</span><b style="color:#1B2B26;">' + nf(a.orders) + ' 单</b></div>' +
      '<div style="display:flex;justify-content:space-between;gap:16px;font-size:12px;line-height:1.95;color:#5A6B65;"><span>成交额 GMV</span><b style="color:#1B2B26;">' + yuan(a.gmv) + '</b></div>' +
      '<div style="display:flex;justify-content:space-between;gap:16px;font-size:12px;line-height:1.95;color:#5A6B65;"><span>完成单量</span><b style="color:#1B2B26;">' + nf(a.done) + ' 单</b></div>' +
      '<div style="display:flex;justify-content:space-between;gap:16px;font-size:12px;line-height:1.95;color:#5A6B65;"><span>客单价</span><b style="color:#1B2B26;">' + yuan(a.orders ? a.gmv / a.orders : 0) + '</b></div>' +
      '<button type="button" class="bd-info-drill" data-v="' + esc(a.name) + '" style="width:100%;margin-top:8px;padding:6px 0;border:0;border-radius:6px;background:#12695A;color:#fff;font-size:12px;font-weight:600;cursor:pointer;">查看该省明细 →</button>' +
      '</div>';
  }
  function bdOpenInfo(map, a) {
    if (!a || !a.name || !window.TMap || !TMap.InfoWindow) return;
    var pos = new TMap.LatLng(BD_PROV_CENTER[a.name][0], BD_PROV_CENTER[a.name][1]);
    try {
      if (bdMapInfoWin) {
        bdMapInfoWin.setPosition(pos);
        bdMapInfoWin.setContent(bdInfoHTML(a));
      } else {
        bdMapInfoWin = new TMap.InfoWindow({
          map: map, position: pos, content: bdInfoHTML(a),
          offset: { x: 0, y: -26 }, enableCustom: false
        });
      }
      bdMapInfoWin.open();
    } catch (e) { return; }
    /* 绑定面板内「查看该省明细」按钮（InfoWindow 内容为动态插入的 DOM） */
    setTimeout(function () {
      var btns = document.querySelectorAll('.bd-info-drill');
      for (var i = 0; i < btns.length; i++) {
        (function (btn) {
          if (btn.__bdBound) return;
          btn.__bdBound = 1;
          btn.addEventListener('click', function (e) {
            e.preventDefault(); e.stopPropagation();
            if (!can('city_board', 'query')) { toast('当前角色无查询权限', true); return; }
            state.cityBoard.province = btn.getAttribute('data-v');
            state.cityBoard.city = '全部';
            render();
          });
        })(btns[i]);
      }
    }, 0);
  }
  function bdRenderMap(provAgg, selected) {
    var box = $('#cbChinaMap'), hint = $('#cbMapHint');
    if (!box) return;
    var pts = provAgg.filter(function (a) { return BD_PROV_CENTER[a.name]; });
    bdEnsureTMap(function (ok) {
      if (!ok || !window.TMap) {
        box.classList.add('map-off');
        if (hint) hint.style.display = '';
        return;
      }
      try {
        if (bdMapInst) { try { bdMapInst.destroy(); } catch (e) { } bdMapInst = null; }
        bdMapInfoWin = null; /* 底图重建，旧信息窗实例失效 */
        bdMapInst = new TMap.Map(box, {
          center: new TMap.LatLng(35.5, 104), zoom: 4, pitch: 0, showControl: false
        });
        var map = bdMapInst;
        var styles = {}, geos = [];
        var maxN = pts.length ? pts[0].orders : 1;
        pts.forEach(function (a, i) {
          var r = 15 + Math.round((a.orders / maxN) * 11);
          var on = selected === a.name;
          var color = on ? '#B9892F' : (i < 3 ? '#C9453C' : '#12695A');
          var sid = 'bub' + i;
          styles[sid] = new TMap.MarkerStyle({
            width: 2 * r, height: 2 * r, anchor: { x: r, y: r },
            src: bdBubble(a.orders, color, r)
          });
          geos.push({
            id: 'prov:' + a.name, styleId: sid,
            position: new TMap.LatLng(BD_PROV_CENTER[a.name][0], BD_PROV_CENTER[a.name][1])
          });
        });
        var markers = new TMap.MultiMarker({ map: map, styles: styles, geometries: geos });
        markers.on('click', function (evt) {
          var nm = evt && evt.geometry && evt.geometry.id ? String(evt.geometry.id).replace('prov:', '') : '';
          if (!nm) return;
          if (!can('city_board', 'query')) { toast('当前角色无查询权限', true); return; }
          var hit = null;
          pts.forEach(function (a) { if (a.name === nm) hit = a; });
          if (hit) bdOpenInfo(map, hit);
        });
        /* 当前已按省份下钻时，自动展开该省信息面板，保持交互一致 */
        if (selected) {
          var sel = null;
          pts.forEach(function (a) { if (a.name === selected) sel = a; });
          if (sel) bdOpenInfo(map, sel);
        }
        box.classList.remove('map-off');
        if (hint) hint.style.display = 'none';
      } catch (e) {
        box.classList.add('map-off');
        if (hint) hint.style.display = '';
      }
    });
  }
  function bdUniq(list, fn) {
    var seen = {}, out = [];
    list.forEach(function (x) { var v = fn(x); if (v && !seen[v]) { seen[v] = 1; out.push(v); } });
    return out.sort(function (a, b) { return String(a).localeCompare(String(b), 'zh-CN'); });
  }
  function bdDay(o) { return String(o.time || '').slice(0, 10); }
  function bdHour(o) {
    var h = parseInt(String(o.time || '').slice(11, 13), 10);
    return (isNaN(h) || h < 0 || h > 23) ? -1 : h;
  }
  function bdLatestDay() {
    var max = '';
    ORDERS.forEach(function (o) { var d = bdDay(o); if (d > max) max = d; });
    return max;
  }
  function bdIsDaily(days) { return days === 'today' || days === 'yesterday' || days === 'date'; }
  function bdDailyDate(f) {
    var max = bdLatestDay();
    if (f && f.days === 'date') return (f.date || max);
    if (f && f.days === 'yesterday') return bdShiftDay(max, -1);
    return max;
  }
  function bdShiftDay(day, delta) {
    if (!day) return '';
    var t = new Date(day + 'T00:00:00');
    if (isNaN(t.getTime())) return '';
    t.setDate(t.getDate() + delta);
    return t.getFullYear() + '-' + ('0' + (t.getMonth() + 1)).slice(-2) + '-' + ('0' + t.getDate()).slice(-2);
  }
  function bdDays(days, f) {
    if (String(days) === 'all') return null;
    var max = bdLatestDay();
    if (bdIsDaily(days)) {
      var one = days === 'date' ? ((f && f.date) || max) : (days === 'yesterday' ? bdShiftDay(max, -1) : max);
      var set = {};
      if (one) set[one] = 1;
      return Object.keys(set).length ? set : null;
    }
    if (!max) return null;
    var s = {}, t = new Date(max + 'T00:00:00').getTime();
    for (var i = 0; i < Number(days); i++) {
      var d = new Date(t - i * 86400000);
      var k = d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
      s[k] = 1;
    }
    return s;
  }
  function bdRangeText(days, f) {
    var set = bdDays(days, f);
    if (!set) return ORDER_META.dateRange || '全部日期';
    var ks = Object.keys(set).sort();
    if (!ks.length) return '全部日期';
    return ks.length === 1 ? ks[0] + (bdIsDaily(days) ? '（单日）' : '') : ks[0] + ' ~ ' + ks[ks.length - 1];
  }
  function bdFilter(list, f, opt) {
    opt = opt || {};
    var ds = bdDays(f.days, f);
    return list.filter(function (o) {
      if (ds && !ds[bdDay(o)]) return false;
      if (f.platform && f.platform !== '全部' && o.platform !== f.platform) return false;
      if (opt.city !== false && f.city && f.city !== '全部' && cityKey(o.city) !== cityKey(f.city)) return false;
      if (f.province && f.province !== '全部' && bdProvince(o.city) !== f.province) return false;
      if (f.store && f.store !== '全部' && o.store !== f.store) return false;
      return true;
    });
  }
  function bdAgg(list, keyFn) {
    var map = {};
    list.forEach(function (o) {
      var k = keyFn(o) || '未知';
      var a = map[k] || (map[k] = { name: k, gmv: 0, orders: 0, qty: 0, done: 0, cancel: 0, days: {}, gdays: {} });
      var amt = Number(o.amount) || 0;
      a.gmv += amt; a.orders++; a.qty += Number(o.qty) || 0;
      if (o.status === '订单完成') a.done++;
      if (o.status === '订单取消') a.cancel++;
      var d = bdDay(o);
      a.days[d] = (a.days[d] || 0) + 1;
      a.gdays[d] = (a.gdays[d] || 0) + amt;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.gmv - a.gmv; });
  }
  function bdMetric(a, metric) {
    if (metric === 'orders') return a.orders;
    if (metric === 'done') return a.done;
    if (metric === 'aov') return a.orders ? a.gmv / a.orders : 0;
    return a.gmv;
  }
  function bdMetricLabel(m) { return { gmv: '成交额 GMV', orders: '订单量', done: '完成单量', aov: '客单价' }[m] || '成交额 GMV'; }
  function bdMetricText(m, v) { return m === 'orders' || m === 'done' ? nf(v) + ' 单' : yuan(v); }
  function bdStoreStats(list) {
    var map = {};
    list.forEach(function (o) {
      var k = o.storeId || o.store;
      var s = map[k] || (map[k] = { id: o.storeId, name: o.store, city: o.city, plats: {}, gmv: 0, orders: 0, done: 0, cancel: 0, qty: 0 });
      s.gmv += Number(o.amount) || 0; s.orders++; s.qty += Number(o.qty) || 0;
      if (o.status === '订单完成') s.done++;
      if (o.status === '订单取消') s.cancel++;
      s.plats[o.platform] = 1;
    });
    return Object.keys(map).map(function (k) {
      var s = map[k]; s.platforms = Object.keys(s.plats); return s;
    }).sort(function (a, b) { return b.gmv - a.gmv; });
  }
  function bdStockMap() {
    var map = {};
    PRODUCTS.forEach(function (p) {
      var s = map[p.store] || (map[p.store] = { sku: 0, stock: 0, zero: 0, onSale: 0 });
      s.sku++; s.stock += Number(p.stock) || 0;
      if ((Number(p.stock) || 0) <= 0) s.zero++;
      if (p.status === '售卖中' || p.selling === true) s.onSale++;
    });
    return map;
  }
  function bdShipStates(list) {
    var base = (ORDER_META.ships || []).slice();
    bdUniq(list, function (o) { return o.ship || '未知'; }).forEach(function (s) {
      if (base.indexOf(s) < 0) base.push(s);
    });
    return base;
  }
  function bdShipStats(list) {
    var map = {};
    list.forEach(function (o) {
      var c = cityKey(o.city) || '未知';
      var s = map[c] || (map[c] = { name: c, total: 0, ships: {} });
      s.total++;
      var sh = o.ship || '未知';
      s.ships[sh] = (s.ships[sh] || 0) + 1;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return b.total - a.total; });
  }
  function bdGrades(stats) {
    var sorted = stats.slice().sort(function (a, b) { return b.gmv - a.gmv; });
    var n = Math.max(1, sorted.length);
    sorted.forEach(function (s, i) {
      var p = i / n;
      s.grade = p < 0.10 ? 'S' : p < 0.30 ? 'A' : p < 0.60 ? 'B' : 'C';
    });
    return sorted;
  }
  function bdSel(id, label, opts, val, wide) {
    return '<label>' + esc(label) + '</label><select id="' + id + '"' + (wide ? ' style="min-width:188px"' : '') + '>' +
      opts.map(function (x) {
        var v = typeof x === 'string' ? x : x.v, t = typeof x === 'string' ? x : x.t;
        return '<option value="' + esc(v) + '"' + (String(val) === String(v) ? ' selected' : '') + '>' + esc(t) + '</option>';
      }).join('') + '</select>';
  }
  var BD_DAY_OPTS = [{ v: '7', t: '近 7 天' }, { v: '30', t: '近 30 天' }, { v: 'all', t: '全部日期' }];
  var BD_CITY_DAY_OPTS = BD_DAY_OPTS.concat([
    { v: 'today', t: '今日（单日）' }, { v: 'yesterday', t: '昨日（单日）' }, { v: 'date', t: '指定日期' }
  ]);
  var BD_METRIC_OPTS = [
    { v: 'gmv', t: '成交额 GMV' }, { v: 'orders', t: '订单量' },
    { v: 'done', t: '完成单量' }, { v: 'aov', t: '客单价' }
  ];
  function bdFilterBar(kind, f, type) {
    var plats = ['全部'].concat(bdUniq(ORDERS, function (o) { return o.platform; }));
    var cities = ['全部'].concat(bdUniq(ORDERS, function (o) { return cityKey(o.city); }));
    var provs = ['全部'].concat(bdUniq(ORDERS, function (o) { return bdProvince(o.city); }));
    var stores = ['全部'].concat(bdUniq(ORDERS, function (o) { return o.store; }));
    var p = kind === 'city' ? 'bdCity' : kind === 'store' ? 'bdStore' : 'bdCh';
    var html = '<div class="board-filter">';
    html += bdSel(p + 'Days', '时间范围', kind === 'city' ? BD_CITY_DAY_OPTS : BD_DAY_OPTS, f.days);
    html += bdSel(p + 'Plat', '平台', plats, f.platform);
    if (kind !== 'city') {
      html += bdSel(p + 'Prov', '省份', provs, f.province);
      html += bdSel(p + 'City', '城市', cities, f.city);
      html += bdSel(p + 'Store', '店铺', stores, f.store, true);
    } else {
      html += bdSel(p + 'Prov', '省份', provs, f.province);
      var cityOpts = ['全部'].concat(bdUniq(ORDERS.filter(function (o) {
        return f.province === '全部' || !f.province || bdProvince(o.city) === f.province;
      }), function (o) { return cityKey(o.city); }));
      html += bdSel(p + 'City', '城市', cityOpts, f.city);
      if (bdIsDaily(f.days)) {
        html += '<label>具体日期</label><input type="date" id="bdCityDate" class="bd-date" value="' +
          esc(bdDailyDate(f)) + '" title="今日按数据最新日计算；单日趋势按小时展示">';
      }
    }
    html += bdSel(p + 'Metric', '统计口径', BD_METRIC_OPTS, f.metric);
    html += '<span class="spacer" style="flex:1"></span>';
    html += '<button class="btn" data-act="export" data-type="' + type + '">导出看板数据</button>';
    html += '</div>';
    return html;
  }
  function bdTrend(list, groupFn, metric, labels, topN) {
    var groups = bdAgg(list, groupFn).slice(0, topN || 5);
    return {
      labels: labels,
      series: groups.map(function (g, i) {
        return {
          name: g.name, color: BD_COLORS[i % BD_COLORS.length],
          values: labels.map(function (d) {
            if (metric === 'gmv') return Math.round(g.gdays[d] || 0);
            if (metric === 'aov') return g.days[d] ? Math.round((g.gdays[d] || 0) / g.days[d]) : 0;
            return g.days[d] || 0;
          })
        };
      })
    };
  }
  function bdHourLabels() {
    var a = [];
    for (var h = 0; h < 24; h++) a.push(('0' + h).slice(-2) + '时');
    return a;
  }
  function bdHourAgg(list, keyFn) {
    var map = {};
    list.forEach(function (o) {
      var k = keyFn(o) || '未知';
      var a = map[k] || (map[k] = { name: k, hours: {} });
      var h = bdHour(o);
      if (h < 0) return;
      var x = a.hours[h] || (a.hours[h] = { gmv: 0, orders: 0 });
      x.gmv += Number(o.amount) || 0; x.orders++;
    });
    function gmvOf(a) {
      var g = 0;
      Object.keys(a.hours).forEach(function (h) { g += a.hours[h].gmv; });
      return g;
    }
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return gmvOf(b) - gmvOf(a); });
  }
  function bdHourTrend(list, groupFn, metric, topN) {
    var labels = bdHourLabels();
    var groups = bdHourAgg(list, groupFn).slice(0, topN || 5);
    return {
      labels: labels,
      series: groups.map(function (g, i) {
        return {
          name: g.name, color: BD_COLORS[i % BD_COLORS.length],
          values: labels.map(function (_, h) {
            var x = g.hours[h] || { gmv: 0, orders: 0 };
            if (metric === 'gmv') return Math.round(x.gmv);
            if (metric === 'aov') return x.orders ? Math.round(x.gmv / x.orders) : 0;
            return x.orders;
          })
        };
      })
    };
  }
  function bdTrendLegend(series) {
    return '<div class="board-legend">' + series.map(function (s) {
      return '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>';
    }).join('') + '</div>';
  }
  function bdAllDays(days, f) { return Object.keys(bdDays(days, f) || {}).sort(); }

  /* ---------- 1.6 城市看板 ---------- */
  function pageCityBoard() {
    var f = state.cityBoard;
    var list = bdFilter(ORDERS, f);
    var daily = bdIsDaily(f.days);
    var byCity = bdAgg(list, function (o) { return cityKey(o.city); });
    var byPlat = bdAgg(list, function (o) { return o.platform; });
    var totalGmv = byCity.reduce(function (a, b) { return a + b.gmv; }, 0);
    var totalOrders = byCity.reduce(function (a, b) { return a + b.orders; }, 0);
    var days = bdAllDays(f.days, f);
    var groupFn = function (o) { return f.trend === 'city' ? cityKey(o.city) : o.platform; };
    var trend = daily ? bdHourTrend(list, groupFn, f.metric, 5) : bdTrend(list, groupFn, f.metric, days, 5);
    var maxV = byCity.length ? Math.max.apply(null, byCity.map(function (a) { return bdMetric(a, f.metric); })) : 1;
    var cityPlat = bdAgg(list, function (o) { return cityKey(o.city) + '|' + o.platform; }).map(function (a) {
      var p = a.name.split('|'); a.city = p[0]; a.plat = p[1]; return a;
    }).sort(function (a, b) { return bdMetric(b, f.metric) - bdMetric(a, f.metric); });
    var dayGmv = days.map(function (d) {
      return list.reduce(function (s, o) { return s + (bdDay(o) === d ? Number(o.amount) || 0 : 0); }, 0);
    });
    if (daily) {
      dayGmv = bdHourLabels().map(function (_, h) {
        return list.reduce(function (s, o) { return s + (bdHour(o) === h ? Number(o.amount) || 0 : 0); }, 0);
      });
    }
    var sparkGmv = dayGmv;

    var sparkOrders = days.map(function (d) {
      return byCity.reduce(function (s, c) { return s + (c.days[d] || 0); }, 0);
    });
    if (daily) {
      sparkOrders = bdHourLabels().map(function (_, h) {
        return list.reduce(function (s, o) { return s + (bdHour(o) === h ? 1 : 0); }, 0);
      });
    }
    var axisText = daily ? '小时（00时–23时）' : '日期';
    var shipStates = bdShipStates(list);
    var shipStats = bdShipStats(list);

    var html = '<div class="page-head"><div><h1>城市看板 <span class="tag-live"><i></i>真实数据</span></h1>' +
      '<p>城市维度电商订单总览 · 平台订单 · 配送状态统计 · 趋势（城市 / 平台 / 时间）· ' + esc(bdRangeText(f.days, f)) +
      ' · 趋势横轴：' + axisText + (f.days === 'today' ? '（今日以数据最新日为基准）' : '') + '</p></div></div>';
    html += bdFilterBar('city', f, 'city_board');

    html += '<div class="kpi-grid">' +
      kpiCard('覆盖城市', nf(byCity.length) + '<small>个</small>', '', '按城市归一后去重', sparkline(sparkGmv, '#12695A'), '') +
      kpiCard('订单 GMV', yuan(totalGmv), '', bdMetricLabel(f.metric) + ' · ' + esc(bdRangeText(f.days, f)), sparkline(sparkGmv, '#3A6DB3'), 'blue') +
      kpiCard('订单量', nf(totalOrders) + '<small>单</small>', '', '完成 ' + nf(list.filter(function (o) { return o.status === '订单完成'; }).length) + ' 单', sparkline(sparkOrders, '#B9892F'), 'gold') +
      kpiCard('客单价', yuan(totalOrders ? totalGmv / totalOrders : 0), '', '覆盖 ' + byPlat.length + ' 个平台',
        sparkline(sparkGmv.map(function (v, i) { return sparkOrders[i] ? v / sparkOrders[i] : 0; }), '#C1463D'), 'red') +
      '</div>';

    /* 地图始终展示全部省份（忽略省份筛选便于切换），其余筛选与数据权限照常生效 */
    var mapFilter = { days: f.days, date: f.date, platform: f.platform, province: '全部', city: '全部', store: '全部' };
    var provAgg = bdProvAgg(bdFilter(ORDERS, mapFilter));
    var maxProv = provAgg.length ? provAgg[0].orders : 1;
    var provListHTML = provAgg.slice(0, 12).map(function (a, i) {
      return '<div class="prov-row' + (f.province === a.name ? ' on' : '') + '" data-act="cb-prov" data-v="' + esc(a.name) + '" style="cursor:pointer">' +
        '<span class="prov-nm">' + esc(a.name) + (f.province === a.name ? ' ✓' : '') + '</span>' +
        '<span class="prov-bar"><i style="width:' + Math.max(3, Math.round(a.orders / (maxProv || 1) * 100)) + '%"></i></span>' +
        '<span class="prov-val">' + nf(a.orders) + ' 单</span></div>';
    }).join('');

    html += '<section class="card"><div class="card-head"><div><h3>省份订单分布 · 中国地图</h3>' +
      '<div class="sub">气泡数字为该省订单量，点击省份弹出订单信息面板（可在面板内下钻筛选）· 按当前筛选与数据权限统计</div></div>' +
      '<div class="right"><span class="chip">' + provAgg.length + ' 个省份</span></div></div>' +
      '<div class="card-body map-wrap"><div id="cbChinaMap" class="china-map">' +
      '<div id="cbMapHint" class="map-hint">地图加载中，或当前环境不支持在线地图；右侧省份数据可正常查看与点击</div></div>' +
      '<div class="prov-panel"><div class="prov-panel-t">省份订单 TOP12</div>' + (provListHTML || '<div class="city-empty">当前范围内无订单数据</div>') + '</div></div>' +
      '<div class="map-foot">底图为腾讯地图（合规标准地图）；仅展示有订单的省份行政中心气泡，非精确行政区划填充。</div></section>';

    html += '<div class="grid-2">';
    html += '<section class="card"><div class="card-head"><div><h3>城市总览 · ' + esc(bdMetricLabel(f.metric)) + '</h3>' +
      '<div class="sub">按' + esc(bdMetricLabel(f.metric)) + '降序 · 点击城市可下钻筛选</div></div>' +
      '<div class="right"><span class="chip">' + byCity.length + ' 个城市</span></div></div><div class="card-body"><div class="rank-list">';
    byCity.slice(0, 10).forEach(function (a, i) {
      var v = bdMetric(a, f.metric);
      html += '<div class="rank-row" data-act="cb-city" data-v="' + esc(a.name) + '" style="cursor:pointer">' +
        '<div class="rank-idx ' + (i === 0 ? 'top' : i === 1 ? 'top2' : '') + '">' + (i + 1) + '</div>' +
        '<div class="rank-body"><div class="rank-name"><span>' + esc(a.name) + (f.city === a.name ? ' ✓' : '') + '</span><span class="v">' + bdMetricText(f.metric, v) + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(v / (maxV || 1) * 100)) + '%"></i></div>' +
        '<div class="rank-foot"><span>' + esc(bdProvince(a.name)) + '</span><span>' + nf(a.orders) + ' 单 · 客单价 ' + yuan(a.orders ? a.gmv / a.orders : 0) + '</span></div>' +
        '</div></div>';
    });
    if (!byCity.length) html += '<div class="city-empty">当前范围内无订单数据</div>';
    html += '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>趋势分析</h3>' +
      '<div class="sub">按' + (trend.series[0] ? esc(trend.series[0].name) + ' 等 ' + trend.series.length + ' 组' : '城市 / 平台') +
      ' · 横轴为' + axisText + (daily ? ' · 单日数据按小时聚合' : '') + '</div></div>' +
      '<div class="right"><button class="btn sm' + (f.trend === 'platform' ? ' primary' : '') + '" data-act="cb-trend" data-v="platform">按平台</button>' +
      '<button class="btn sm' + (f.trend === 'city' ? ' primary' : '') + '" data-act="cb-trend" data-v="city">按城市</button></div></div>' +
      '<div class="card-body"><div style="height:238px"><canvas id="cbTrendChart" style="width:100%;height:238px;display:block"></canvas></div>' +
      bdTrendLegend(trend.series) + '</div></section></div>';

    html += '<section class="card"><div class="card-head"><div><h3>平台订单 · 城市 × 平台</h3>' +
      '<div class="sub">' + esc(bdRangeText(f.days, f)) + ' · 共 ' + cityPlat.length + ' 组 · 按' + esc(bdMetricLabel(f.metric)) + '降序</div></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>省份 / 地区</th><th>城市</th><th>平台</th><th class="num">订单量</th><th class="num">成交额</th><th class="num">完成单量</th><th class="num">客单价</th></tr></thead><tbody>';
    cityPlat.slice(0, 40).forEach(function (a) {
      html += '<tr><td>' + esc(bdProvince(a.city)) + '</td><td class="strong">' + esc(a.city) + '</td><td>' + platChip(a.plat) + '</td>' +
        '<td class="num">' + nf(a.orders) + '</td><td class="num strong">' + yuan(a.gmv) + '</td>' +
        '<td class="num">' + nf(a.done) + '</td><td class="num">' + yuan(a.orders ? a.gmv / a.orders : 0) + '</td></tr>';
    });
    html += '</tbody></table></div><div class="table-foot"><span>省份按城市归属映射（演示口径），完整明细可导出</span></div></section>';

    /* 城市维度 + 订单配送状态统计 */
    html += '<section class="card"><div class="card-head"><div><h3>城市 × 订单配送状态</h3>' +
      '<div class="sub">按城市统计各配送状态订单量 · 点击城市行可下钻 · 配送状态为物流进度口径（区别于订单处理状态）</div></div>' +
      '<div class="right"><span class="chip">' + shipStats.length + ' 个城市</span></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>省份 / 地区</th><th>城市</th><th class="num">总单量</th>' +
      shipStates.map(function (s) { return '<th class="num">' + esc(s) + '</th>'; }).join('') +
      '<th class="num">送达率</th><th class="num">取消率</th></tr></thead><tbody>';
    shipStats.slice(0, 40).forEach(function (s) {
      var dn = s.ships['已送达'] || 0, cn = s.ships['已取消'] || 0;
      html += '<tr data-act="cb-city" data-v="' + esc(s.name) + '" style="cursor:pointer">' +
        '<td>' + esc(bdProvince(s.name)) + '</td><td class="strong">' + esc(s.name) + (f.city === s.name ? ' ✓' : '') + '</td>' +
        '<td class="num strong">' + nf(s.total) + '</td>' +
        shipStates.map(function (st) { return '<td class="num">' + nf(s.ships[st] || 0) + '</td>'; }).join('') +
        '<td class="num">' + (s.total ? (dn / s.total * 100).toFixed(1) : '0.0') + '%</td>' +
        '<td class="num">' + (s.total ? (cn / s.total * 100).toFixed(1) : '0.0') + '%</td></tr>';
    });
    html += '</tbody></table></div><div class="table-foot"><span>状态取订单配送字段，完整城市 × 状态明细可导出</span></div></section>';

    pendingCharts.push(function () {
      if (trend.labels.length > 1) renderMultiLineChart($('#cbTrendChart'), trend.labels, trend.series, {});
      bdRenderMap(provAgg, f.province === '全部' ? '' : f.province);
    });
    return html;
  }

  /* ---------- 1.7 门店看板 ---------- */
  function pageStoreBoard() {
    var f = state.storeBoard;
    var list = bdFilter(ORDERS, f);
    var stats = bdGrades(bdStoreStats(list));
    var stock = bdStockMap();
    var totalGmv = stats.reduce(function (a, b) { return a + b.gmv; }, 0);
    var totalOrders = stats.reduce(function (a, b) { return a + b.orders; }, 0);
    var zeroSku = 0;
    Object.keys(stock).forEach(function (k) {
      if (f.store === '全部' || f.store === k) zeroSku += stock[k].zero;
    });
    var gradeRows = ['S', 'A', 'B', 'C'].map(function (g) {
      var arr = stats.filter(function (s) { return s.grade === g; });
      return { g: g, n: arr.length, gmv: arr.reduce(function (a, b) { return a + b.gmv; }, 0), orders: arr.reduce(function (a, b) { return a + b.orders; }, 0) };
    });
    var top = stats.filter(function (s) { return f.level === '全部' || s.grade === f.level; }).slice(0, 10);
    var maxV = top.length ? Math.max.apply(null, top.map(function (s) { return bdMetric(s, f.metric); })) : 1;
    var page = Math.max(1, Number(f.page) || 1);
    var allRows = stats.filter(function (s) { return f.level === '全部' || s.grade === f.level; });
    var shown = allRows.slice((page - 1) * 15, page * 15);
    var days = bdAllDays(f.days);
    var trend = bdTrend(list, function (o) { return o.store; }, f.metric, days, 5);

    var html = '<div class="page-head"><div><h1>门店看板 <span class="tag-live"><i></i>真实数据</span></h1>' +
      '<p>门店 SABC 分级 · 总览 · 门店单量 · 经营分析 · 门店商品库存 · ' + esc(bdRangeText(f.days)) + '</p></div></div>';
    html += bdFilterBar('store', f, 'store_board');

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>SABC 为按当前范围内门店成交额排序的分级：前 10% 为 S、10%–30% 为 A、30%–60% 为 B、其余为 C；省份按城市归属映射，库存取门店商品表的实时快照。' +
      '所有指标已应用当前账号的数据权限。</div></div>';

    html += '<div class="kpi-grid">' +
      kpiCard('覆盖门店', nf(stats.length) + '<small>家</small>', '', 'S ' + gradeRows[0].n + ' · A ' + gradeRows[1].n + ' · B ' + gradeRows[2].n + ' · C ' + gradeRows[3].n, '', '') +
      kpiCard('S 级门店 GMV', yuan(gradeRows[0].gmv), '', '占全部 ' + (totalGmv ? (gradeRows[0].gmv / totalGmv * 100).toFixed(1) : '0.0') + '%', sparkline(gradeRows.map(function (g) { return g.gmv; }), '#B9892F'), 'gold') +
      kpiCard('门店订单量', nf(totalOrders) + '<small>单</small>', '', '完成率 ' + (totalOrders ? (stats.reduce(function (a, b) { return a + b.done; }, 0) / totalOrders * 100).toFixed(1) : '0.0') + '%', sparkline(days.map(function (d) { return list.filter(function (o) { return bdDay(o) === d; }).length; }), '#3A6DB3'), 'blue') +
      kpiCard('库存预警 SKU', nf(zeroSku) + '<small>个</small>', '', '在售且库存为 0 · 按店铺', '', 'red') +
      '</div>';

    html += '<div class="grid-2">';
    html += '<section class="card"><div class="card-head"><div><h3>SABC 分级总览</h3><div class="sub">门店数 / 成交额 / 单量占比 · 点击等级下钻</div></div></div>' +
      '<div class="card-body"><div class="grade-tags">' + gradeRows.map(function (g) {
        return '<div class="grade-tag g-' + g.g + (f.level === g.g ? ' on' : '') + '" data-act="sb-grade" data-v="' + g.g + '" style="cursor:pointer;border-color:' + BD_GRADE_COLOR[g.g] + '">' +
          '<b style="color:' + BD_GRADE_COLOR[g.g] + '">' + g.g + ' 级</b><span>' + g.n + ' 家</span><small>' + wan(g.gmv) + ' · ' + nf(g.orders) + ' 单</small></div>';
      }).join('') + '</div><div class="rank-list" style="margin-top:14px;gap:10px">' + gradeRows.map(function (g) {
        return '<div class="rank-row" style="grid-template-columns:1fr"><div class="rank-body"><div class="rank-name"><span>' + g.g + ' 级门店</span><span class="v">' + (totalGmv ? (g.gmv / totalGmv * 100).toFixed(1) : '0.0') + '%</span></div>' +
          '<div class="bar"><i style="width:' + (totalGmv ? Math.round(g.gmv / totalGmv * 100) : 0) + '%;background:' + BD_GRADE_COLOR[g.g] + '"></i></div>' +
          '<div class="rank-foot"><span>' + nf(g.n) + ' 家 · 客单价 ' + yuan(g.orders ? g.gmv / g.orders : 0) + '</span></div></div></div>';
      }).join('') + '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>门店单量排行 · ' + esc(bdMetricLabel(f.metric)) + '</h3>' +
      '<div class="sub">TOP 10 · 按' + esc(bdMetricLabel(f.metric)) + '降序</div></div>' +
      '<div class="right">' + (f.level !== '全部' ? '<span class="pill brand">' + f.level + ' 级</span>' : '<span class="chip">全部门店</span>') + '</div></div>' +
      '<div class="card-body"><div class="rank-list">';
    top.forEach(function (s, i) {
      var v = bdMetric(s, f.metric);
      html += '<div class="rank-row"><div class="rank-idx ' + (i === 0 ? 'top' : i === 1 ? 'top2' : '') + '">' + (i + 1) + '</div>' +
        '<div class="rank-body"><div class="rank-name"><span title="' + esc(s.name) + '"><span class="grade-mini" style="background:' + BD_GRADE_COLOR[s.grade] + '">' + s.grade + '</span>' + esc(s.name) + '</span><span class="v">' + bdMetricText(f.metric, v) + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(v / (maxV || 1) * 100)) + '%"></i></div>' +
        '<div class="rank-foot"><span>' + esc(s.city) + ' · ' + esc(s.platforms.join('/')) + '</span><span>' + nf(s.orders) + ' 单 · ' + nf((stock[s.name] || {}).zero || 0) + ' 个零库存 SKU</span></div></div></div>';
    });
    html += '</div></div></section></div>';

    html += '<div class="grid-2">';
    html += '<section class="card"><div class="card-head"><div><h3>经营分析 · 门店订单趋势</h3>' +
      '<div class="sub">TOP 5 门店 · 按日期 · ' + esc(bdMetricLabel(f.metric)) + '</div></div></div>' +
      '<div class="card-body"><div style="height:220px"><canvas id="sbTrendChart" style="width:100%;height:220px;display:block"></canvas></div>' +
      bdTrendLegend(trend.series) + '</div></section>';
    html += '<section class="card"><div class="card-head"><div><h3>门店商品库存</h3>' +
      '<div class="sub">门店商品表快照 · ' + (f.store === '全部' ? '按当前范围汇总' : esc(f.store)) + '</div></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>门店</th><th class="num">SKU</th><th class="num">在售</th><th class="num">库存合计</th><th class="num">零库存</th></tr></thead><tbody>';
    (top.length ? top : stats.slice(0, 8)).slice(0, 8).forEach(function (s) {
      var k = stock[s.name] || { sku: 0, stock: 0, zero: 0, onSale: 0 };
      html += '<tr><td><span class="strong">' + esc(s.name) + '</span><span class="cell-sub">' + esc(s.city) + '</span></td>' +
        '<td class="num">' + nf(k.sku) + '</td><td class="num">' + nf(k.onSale) + '</td><td class="num">' + nf(k.stock) + '</td>' +
        '<td class="num"' + (k.zero ? ' style="color:var(--red);font-weight:600"' : '') + '>' + nf(k.zero) + '</td></tr>';
    });
    html += '</tbody></table></div></section></div>';

    html += '<section class="card"><div class="card-head"><div><h3>门店明细 · 分级 / 单量 / 经营</h3>' +
      '<div class="sub">' + allRows.length + ' 家门店 · 按成交额降序</div></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>等级</th><th>门店</th><th>省份 / 城市</th><th>平台</th><th class="num">订单量</th><th class="num">成交额</th><th class="num">客单价</th><th class="num">完成率</th><th class="num">零库存 SKU</th></tr></thead><tbody>';
    shown.forEach(function (s) {
      var k = stock[s.name] || { zero: 0 };
      html += '<tr><td><span class="grade-mini" style="background:' + BD_GRADE_COLOR[s.grade] + '">' + s.grade + '</span></td>' +
        '<td><span class="strong">' + esc(s.name) + '</span></td><td>' + esc(bdProvince(s.city)) + ' / ' + esc(cityKey(s.city)) + '</td>' +
        '<td>' + esc(s.platforms.join(' / ')) + '</td><td class="num">' + nf(s.orders) + '</td><td class="num strong">' + yuan(s.gmv) + '</td>' +
        '<td class="num">' + yuan(s.orders ? s.gmv / s.orders : 0) + '</td><td class="num">' + (s.orders ? (s.done / s.orders * 100).toFixed(1) : '0.0') + '%</td>' +
        '<td class="num"' + (k.zero ? ' style="color:var(--red)"' : '') + '>' + nf(k.zero) + '</td></tr>';
    });
    html += '</tbody></table></div>' + pager(allRows.length, page, 15, 'sb-page') + '</section>';

    pendingCharts.push(function () {
      if (days.length > 1) renderMultiLineChart($('#sbTrendChart'), days, trend.series, {});
    });
    return html;
  }

  /* ---------- 1.8 渠道看板 ---------- */
  function pageChannelBoard() {
    var f = state.channelBoard;
    var list = bdFilter(ORDERS, f);
    var byPlat = bdAgg(list, function (o) { return o.platform; });
    var byStore = bdAgg(list, function (o) { return o.store; });
    var byCity = bdAgg(list, function (o) { return cityKey(o.city); });
    var totalGmv = byPlat.reduce(function (a, b) { return a + b.gmv; }, 0);
    var totalOrders = byPlat.reduce(function (a, b) { return a + b.orders; }, 0);
    var days = bdAllDays(f.days);
    var trend = bdTrend(list, function (o) { return o.platform; }, f.metric, days, 5);
    var page = Math.max(1, Number(f.page) || 1);
    var rows = bdAgg(list, function (o) {
      return o.store + '|' + o.platform + '|' + cityKey(o.city);
    }).map(function (a) { var p = a.name.split('|'); a.store = p[0]; a.plat = p[1]; a.city = p[2]; return a; })
      .sort(function (a, b) { return bdMetric(b, f.metric) - bdMetric(a, f.metric); });
    var shown = rows.slice((page - 1) * 15, page * 15);
    var donut = byPlat.map(function (p, i) {
      return { name: p.name, value: totalGmv ? Math.round(p.gmv / totalGmv * 1000) / 10 : 0, color: BD_COLORS[i % BD_COLORS.length] };
    });

    var html = '<div class="page-head"><div><h1>渠道看板 <span class="tag-live"><i></i>真实数据</span></h1>' +
      '<p>平台 + 渠道维度店铺订单数据 · 按店铺 / 时间 / 平台 / 省份 / 城市 / 统计口径分析 · ' + esc(bdRangeText(f.days)) + '</p></div></div>';
    html += bdFilterBar('ch', f, 'channel_board');

    html += '<div class="kpi-grid">' +
      kpiCard('覆盖平台', nf(byPlat.length) + '<small>个</small>', '', '平台 / 渠道同口径', '', '') +
      kpiCard('覆盖店铺', nf(byStore.length) + '<small>家</small>', '', '覆盖 ' + byCity.length + ' 个城市', '', 'blue') +
      kpiCard('订单量', nf(totalOrders) + '<small>单</small>', '', '完成率 ' + (totalOrders ? (list.filter(function (o) { return o.status === '订单完成'; }).length / totalOrders * 100).toFixed(1) : '0.0') + '%', sparkline(days.map(function (d) { return list.filter(function (o) { return bdDay(o) === d; }).length; }), '#3A6DB3'), 'blue') +
      kpiCard('订单 GMV', yuan(totalGmv), '', esc(bdMetricLabel(f.metric)) + ' 口径', sparkline(days.map(function (d) {
        return list.reduce(function (s, o) { return s + (bdDay(o) === d ? Number(o.amount) || 0 : 0); }, 0);
      }), '#B9892F'), 'gold') +
      '</div>';

    html += '<div class="grid-2">';
    html += '<section class="card"><div class="card-head"><div><h3>平台成交构成</h3><div class="sub">按成交额占比 · ' + byPlat.length + ' 个平台</div></div></div>' +
      '<div class="card-body"><div class="donut-wrap" style="height:160px"><canvas id="chDonut" style="width:150px;height:150px"></canvas>' +
      '<div class="donut-center"><div class="v">' + wan(totalGmv) + '</div><div class="l">成交额</div></div></div>' +
      '<div class="legend">' + donut.map(function (d) { return '<span><i style="background:' + d.color + '"></i>' + esc(d.name) + ' ' + d.value + '%</span>'; }).join('') + '</div></div></section>';
    html += '<section class="card"><div class="card-head"><div><h3>店铺订单 TOP 10</h3><div class="sub">按' + esc(bdMetricLabel(f.metric)) + '降序</div></div></div><div class="card-body"><div class="rank-list">';
    var maxStore = byStore.length ? Math.max.apply(null, byStore.map(function (s) { return bdMetric(s, f.metric); })) : 1;
    byStore.slice(0, 10).forEach(function (s, i) {
      var v = bdMetric(s, f.metric);
      html += '<div class="rank-row"><div class="rank-idx ' + (i === 0 ? 'top' : i === 1 ? 'top2' : '') + '">' + (i + 1) + '</div>' +
        '<div class="rank-body"><div class="rank-name"><span>' + esc(s.name) + '</span><span class="v">' + bdMetricText(f.metric, v) + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(v / (maxStore || 1) * 100)) + '%"></i></div>' +
        '<div class="rank-foot"><span>' + nf(s.orders) + ' 单</span><span>客单价 ' + yuan(s.orders ? s.gmv / s.orders : 0) + '</span></div></div></div>';
    });
    html += '</div></div></section></div>';

    html += '<section class="card"><div class="card-head"><div><h3>平台订单趋势</h3><div class="sub">按日期 · ' + esc(bdMetricLabel(f.metric)) + ' · TOP 5 平台</div></div>' +
      '<div class="right"><span class="chip">' + esc(bdRangeText(f.days)) + '</span></div></div>' +
      '<div class="card-body"><div style="height:238px"><canvas id="chTrendChart" style="width:100%;height:238px;display:block"></canvas></div>' +
      bdTrendLegend(trend.series) + '</div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>店铺 × 平台 × 城市 订单明细</h3><div class="sub">' + rows.length + ' 组 · 省份按城市归属映射</div></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>店铺</th><th>平台 / 渠道</th><th>省份 / 城市</th><th class="num">订单量</th><th class="num">成交额</th><th class="num">完成单量</th><th class="num">客单价</th></tr></thead><tbody>';
    shown.forEach(function (a) {
      html += '<tr><td><span class="strong">' + esc(a.store) + '</span></td><td>' + platChip(a.plat) + '</td>' +
        '<td>' + esc(bdProvince(a.city)) + ' / ' + esc(a.city) + '</td><td class="num">' + nf(a.orders) + '</td>' +
        '<td class="num strong">' + yuan(a.gmv) + '</td><td class="num">' + nf(a.done) + '</td>' +
        '<td class="num">' + yuan(a.orders ? a.gmv / a.orders : 0) + '</td></tr>';
    });
    html += '</tbody></table></div>' + pager(rows.length, page, 15, 'ch-page') + '</section>';

    pendingCharts.push(function () {
      if (days.length > 1) renderMultiLineChart($('#chTrendChart'), days, trend.series, {});
      renderDonut($('#chDonut'), donut);
    });
    return html;
  }

  /* ============ 页面：门店商品管理（数据源：平台商品数据.xlsx） ============ */
  var PLAT_STYLE = {
    '京东秒送': ['JD', '#C9453C'],
    '淘宝闪购': ['淘', '#E2743A'],
    '美团闪购': ['美', '#C99A2E'],
    '门店POS': ['店', '#3A6DB3']
  };

  function platChip(name) {
    var s = PLAT_STYLE[name] || ['平', '#5D716B'];
    return '<span class="plat-pill"><i style="background:' + s[1] + '1c;color:' + s[1] + '">' + s[0] + '</i>' + esc(name) + '</span>';
  }

  function prodIcon(cat) {
    if (!cat) return '📦';
    if (/公告/.test(cat)) return '📢';
    if (/水票|桶装水/.test(cat)) return '🪣';
    if (/矿泉水/.test(cat)) return '⛰️';
    if (/饮用水|纯净水/.test(cat)) return '💧';
    if (/水机|厨房电器|压水/.test(cat)) return '🔌';
    if (/饮料|茶|果汁|奶茶|啤酒|咖啡/.test(cat)) return '🥤';
    return '📦';
  }

  function productQuery() {
    var f = state.products, q = (f.q || '').trim().toLowerCase();
    var list = DB.products.filter(function (p) {
      if (f.platform !== '全部' && p.platform !== f.platform) return false;
      if (f.city !== '全部' && p.city !== f.city) return false;
      if (f.cat !== '全部' && p.category !== f.cat) return false;
      if (f.status !== '全部' && p.status !== f.status) return false;
      if (f.kind === '仅商品' && p.isNotice) return false;
      if (f.kind === '仅公告' && !p.isNotice) return false;
      if (f.recommend === '仅力荐' && !p.recommend) return false;
      if (q && (p.name + ' ' + p.sku + ' ' + p.code + ' ' + p.store + ' ' + p.category + ' ' + p.storeCat).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var cmp = {
      '月售最高': function (a, b) { return b.sales30 - a.sales30; },
      '价格从低到高': function (a, b) { return a.price - b.price; },
      '价格从高到低': function (a, b) { return b.price - a.price; },
      '库存从低到高': function (a, b) { return a.stock - b.stock; },
      '上线时间最新': function (a, b) { return (b.listed || '').localeCompare(a.listed || ''); }
    }[f.sort];
    if (cmp) list.sort(cmp);
    return list;
  }

  function pageProducts() {
    var f = state.products;
    var all = DB.products;
    var list = productQuery();
    var per = 15;
    var page = Math.min(f.page, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    var src = DB.productSource;
    var catList = (window.RZ_PRODUCTS ? window.RZ_PRODUCTS.cats : []).map(function (c) { return c[1]; });

    var html = '<div class="page-head"><div><h1>门店商品管理</h1><p>共 ' + nf(all.length) + ' 条平台商品记录 · 覆盖 ' +
      PROD_META.storeCount + ' 家门店 / ' + nf(PROD_META.skuCount) + ' 个平台 SKU · ' + PROD_META.platforms.join(' / ') + '</p></div>' +
      '<div class="head-actions">' +
      (can('products', 'edit') ? '<button class="btn" data-act="prod-stock-batch" id="prodBatchBtn">批量修改库存 <span id="prodSelInfo" style="color:var(--muted)">未选</span></button>' : '') +
      '<button class="btn" data-act="prod-export">导出当前结果</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>数据源：<b>' + (src ? esc(src.file) : '平台商品数据') + '</b>（导入于 ' + (src ? src.updated : '—') + '）· 同一条商品在不同平台各占 1 条记录。' +
      '其中「信息公告」类 <b>' + nf(PROD_META.notice) + '</b> 条为门店公告占位（价格 9999），已单独标记；' +
      '<b>' + nf(PROD_META.zero) + '</b> 条记录「售卖中」但库存为 0，建议补货或先下架。</div></div>';

    html += '<div class="kpi-grid five">' +
      smallStat('商品记录', nf(all.length), PROD_META.platforms.length + ' 个平台 · 平均单平台 ' + nf(Math.round(all.length / (PROD_META.platforms.length || 1))) + ' 条', '') +
      smallStat('售卖中', nf(PROD_META.selling), '占比 ' + Math.round(PROD_META.selling / all.length * 100) + '% · 已下架 ' + nf(PROD_META.off), '') +
      smallStat('覆盖门店', nf(PROD_META.storeCount), '横跨 ' + PROD_META.cityCount + ' 个城市', 'blue') +
      smallStat('库存为 0 在售', nf(PROD_META.zero), '需补货或下架，占比 ' + Math.round(PROD_META.zero / all.length * 100) + '%', 'red') +
      smallStat('平均折扣力度', PROD_META.avgDiscount + '%', '相对原价 · 力荐商品 ' + PROD_META.rec + ' 个', 'gold') +
      '</div>';

    html += '<section class="card"><div class="toolbar wrap">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="prodSearch" placeholder="商品名称 / sku_id / 店内码 / 门店" value="' + esc(f.q) + '"></div>' +
      '<select id="prodPlatform"><option>全部平台</option>' + ['京东秒送', '淘宝闪购', '美团闪购'].map(function (c) {
        return '<option' + (f.platform === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="prodCity"><option>全部城市</option>' + PROD_META.cities.map(function (c) {
        return '<option' + (f.city === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="prodCat"><option>全部类目</option>' + catList.map(function (c) {
        return '<option' + (f.cat === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="prodStatus"><option>全部状态</option>' + ['售卖中', '已下架'].map(function (s) {
        return '<option' + (f.status === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<select id="prodKind"><option>全部类型</option>' + ['仅商品', '仅公告'].map(function (s) {
        return '<option' + (f.kind === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<select id="prodSort">' + ['月售最高', '价格从低到高', '价格从高到低', '库存从低到高', '上线时间最新'].map(function (s) {
        return '<option' + (f.sort === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 ' + nf(list.length) + ' 条</span></div>';

    if (!rows.length) {
      html += emptyState('没有符合条件的商品', '试试调整筛选条件或搜索关键词');
    } else {
      html += '<div class="table-wrap"><table class="tbl-prod"><thead><tr><th class="chk"><input type="checkbox" id="prodSelAll" title="勾选本页全部商品"></th><th>商品</th><th>平台</th><th>门店</th><th>类目</th>' +
        '<th class="num">价格 / 折扣价</th><th class="num">库存</th><th class="num">月售</th><th>状态</th><th>首次上线</th><th>操作</th></tr></thead><tbody>';
      rows.forEach(function (p) {
        html += '<tr><td class="chk"><input type="checkbox" class="prod-row-sel" data-id="' + p.id + '"' + (state.products.selected[p.id] ? ' checked' : '') + '></td>' +
          '<td><div class="cell-flex"><div class="thumb">' + prodIcon(p.category) + '</div><div class="cell-body">' +
          '<span class="cell-main" title="' + esc(p.name) + '">' + esc(p.name) + (p.recommend ? ' <span class="mini-tag">力荐</span>' : '') + '</span>' +
          '<span class="cell-sub mono">' + p.sku + ' · 货号 ' + esc(p.code) + (p.spec !== '—' ? ' · ' + esc(p.spec) : '') + '</span></div></div></td>' +
          '<td>' + platChip(p.platform) + '</td>' +
          '<td><span class="cell-main" style="font-weight:500">' + esc(p.store) + '</span><span class="cell-sub">' + esc(p.city) + ' · ' + p.storeId + '</span></td>' +
          '<td><span class="chip">' + esc(p.category) + '</span><span class="cell-sub">' + esc(p.storeCat) + '</span></td>' +
          '<td class="num"><span class="strong">' + yuan(p.price) + '</span>' +
          (p.discount != null ? '<span class="cell-sub" style="color:var(--red)">折后 ' + yuan(p.discount) + '</span>' : '<span class="cell-sub">无折扣</span>') + '</td>' +
          '<td class="num">' + nf(p.stock) + '</td>' +
          '<td class="num">' + p.sales30 + '</td>' +
          '<td>' + statusPill(p.status) + '</td>' +
          '<td class="mono" style="font-size:11.6px;color:var(--muted)">' + (p.listed || '—') + '</td>' +
          '<td><div class="row-actions"><button class="link-btn" data-act="prod-detail" data-id="' + p.id + '">详情</button>' +
          (can('products', 'edit') ? '<button class="link-btn" data-act="prod-price" data-id="' + p.id + '">修改价格</button>' : '') +
          (can('products', 'edit') ? '<button class="link-btn" data-act="prod-stock" data-id="' + p.id + '">修改库存</button>' : '') +
          '<button class="link-btn ' + (p.selling ? 'muted' : '') + '" data-act="prod-toggle" data-id="' + p.id + '">' + (p.selling ? '下架' : '上架') + '</button></div></td></tr>';
      });
      html += '</tbody></table></div>';
      html += pager(list.length, page, per, 'prod-page');
    }
    html += '</section>';
    return html;
  }

  /* ============ 页面：订单管理（数据源：订单管理数据.xlsx） ============ */
  function orderQuery() {
    var f = state.orders;
    var q = (f.q || '').toLowerCase();
    /* datetime-local 值 2026-11-11T09:22 -> 2026-11-11 09:22，与 o.time 直接按字符串比较 */
    var d1 = (f.d1 || '').replace('T', ' ');
    var d2 = (f.d2 || '').replace('T', ' ');
    if (d2 && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(d2)) d2 += ':59';
    return ORDERS.filter(function (o) {
      if (f.status !== '全部' && o.status !== f.status) return false;
      if (f.ship !== '全部' && o.ship !== f.ship) return false;
      if (f.platform !== '全部' && o.platform !== f.platform) return false;
      if (f.city !== '全部' && o.city !== f.city) return false;
      if (d1 && (o.time || '') < d1) return false;
      if (d2 && (o.time || '') > d2) return false;
      if (q) {
        var hay = (o.no + ' ' + o.store + ' ' + o.storeId + ' ' + o.city).toLowerCase();
        if (hay.indexOf(q) < 0) {
          var hit = false;
          for (var i = 0; i < o.items.length; i++) {
            if (o.items[i].name.toLowerCase().indexOf(q) >= 0) { hit = true; break; }
          }
          if (!hit) return false;
        }
      }
      return true;
    });
  }

  /* 2026-11-11 09:22:10 -> 11-11 09:22 */
  function shortTime(t) {
    if (!t) return '—';
    var m = /^\d{4}-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(t);
    return m ? m[1] + '-' + m[2] + ' ' + m[3] + ':' + m[4] : t;
  }

  /* ============ 页面：总部商品库（三平台统一字段 / 统一查询 / 数据列表 / 新增 / 编辑） ============
     数据源：assets/hqdata.js（tools/import_hq.py 由三份平台导出表生成并统一为京东 36 列）
       · 京东秒送总部商品库.xlsx（非套餐品 10 条）
       · 美团闪购总部商品库.xlsx（商品下载 265 条，源表第 2 行为字段说明已跳过）
       · 淘宝闪购总部商品库.xlsx（任务结果 59 条）
     三平台共用京东字段体系：关键词 / 查询项 / 列表列 / 表单字段完全一致；
     美团 / 淘宝原生字段在导入时映射为京东列，保留各平台自身数据值。
     本地改动（新增 / 编辑 / 删除 / 上下架）写入 localStorage，叠加在导入数据之上。 */
  var HQ_LS = 'rz_hq_products_v1';
  var HQ = { plat: '京东秒送', formPlat: '', formSubject: '', formDraft: {}, q: '', f: {}, sort: { k: '', dir: 1 }, page: 1, more: false };
  var HQ_RECS = {}, HQ_IDX = {}, HQ_STORE = null, HQ_FORM = null;

  function hqNorm(s) { return String(s == null ? '' : s).toLowerCase(); }
  function hqN(v) {
    var n = parseFloat(String(v == null ? '' : v).replace(/[^0-9.\-]/g, ''));
    return isFinite(n) ? n : null;
  }
  function hqDay(v) {
    var m = /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(String(v || ''));
    if (!m) return '';
    return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
  }
  function hqShort(v) {
    var d = hqDay(v);
    if (!d) return '—';
    var t = /(\d{1,2}):(\d{2})/.exec(String(v).slice(10) || '');
    return d.slice(5) + (t ? ' ' + ('0' + t[1]).slice(-2) + ':' + t[2] : '');
  }
  function hqBrandOf(v) {
    var m = /品牌[:：]\s*([^。；;]+)/.exec(String(v || ''));
    return m ? m[1].trim() : '';
  }
  function hqParts(v, sep) {
    return String(v == null ? '' : v).split(sep || '>').map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function hqTags(v) {
    return String(v == null ? '' : v).split(/[;；]/).map(function (x) { return x.replace(/[>＞]/g, ' / ').trim(); }).filter(Boolean);
  }
  function hqNow() {
    var d = new Date(), p = function (n) { return ('0' + n).slice(-2); };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  function hqWho() {
    var u = (CUR && CUR.name) || '总部运营';
    return u;
  }

  /* ---------- 平台字段体系：三平台统一采用京东秒送字段口径 ----------
     美团闪购 / 淘宝闪购的原生导出字段已在 import_hq.py 中映射为京东 36 列，
     因此关键词、查询项、列表列、状态与排序三平台完全一致，仅数据源文件不同。 */
  var HQ_VIEW = {
    idKey: '商品编码', nameKey: '商品名称', priceKey: '商家价格', statusKey: '商品状态', statusOpts: ['上架', '下架'],
    kwHint: '商品名称 / SPU编码 / SKU编码 / UPC',
    searchKeys: ['商品名称', 'sku编码', '商品编码', '京东sku编码', '商家sku', 'UPC编码'],
    cols: [
      { k: '商品名称', l: '商品名称', t: 'name', sub: ['商品编码', 'sku编码'],
        subMap: { '商品编码': 'SPU编码', 'sku编码': 'SKU编码' } },
      { k: '品牌', l: '品牌', t: 'text' },
      { k: '商品类目', l: '商品类目', t: 'path', sep: '>' },
      { k: '店内分类', l: '店内分类', t: 'tags' },
      { k: '商家价格', l: '商家价格', t: 'price' },
      { k: '商品状态', l: '状态', t: 'status' },
      { k: '重量（kg）', l: '重量(kg)', t: 'num' },
      { k: '销售城市', l: '销售城市', t: 'text' },
      { k: '修改时间', l: '更新时间', t: 'date' },
      { k: '_act', l: '操作', t: 'act' }
    ],
    filters: [
      { k: 'status', l: '商品状态', t: 'sel', get: function (r) { return r['商品状态']; }, o: ['上架', '下架'] },
      { k: 'cat', l: '商品类目', t: 'sel', get: function (r) { return hqParts(r['商品类目']).join(' / '); } },
      { k: 'brand', l: '品牌', t: 'sel', get: function (r) { return r['品牌']; } },
      { k: 'shop', l: '店内分类', t: 'sel', more: true, get: function (r) { return hqTags(r['店内分类'])[0] || ''; } },
      { k: 'city', l: '销售城市', t: 'sel', more: true, get: function (r) { return r['销售城市']; } },
      { k: 'way', l: '建品方式', t: 'sel', more: true, get: function (r) { return r['商品建品方式']; } },
      { k: 'img', l: '商品图片', t: 'sel', more: true, get: function (r) { return r['商品图片']; }, o: ['有', '无'] },
      { k: 'price', l: '价格区间', t: 'range', more: true, get: function (r) { return hqN(r['商家价格']); } },
      { k: 'time', l: '更新时间', t: 'date', more: true, get: function (r) { return hqDay(r['修改时间']); } }
    ]
  };
  var HQ_SCHEMA = {
    '京东秒送': Object.assign({}, HQ_VIEW, { file: '京东秒送总部商品库.xlsx', sheet: '非套餐品' }),
    '美团闪购': Object.assign({}, HQ_VIEW, { file: '美团闪购总部商品库.xlsx', sheet: '商品下载' }),
    '淘宝闪购': Object.assign({}, HQ_VIEW, { file: '淘宝闪购总部商品库.xlsx', sheet: '任务结果' })
  };

  /* ---------- 商品创建字段体系（依据《即时零售平台商品创建字段对照表》） ----------
     共用字段：三平台都能使用的字段（商品名称 / 类目 / 图片 / 店内分类 / 条形码，以及基础主数据）。
     平台特有字段：仅在字段标签后标注「××平台使用」，只在对应平台表单中出现；
     JD 36 列之外的平台字段存为本地扩展键 `_x_字段名`，不污染统一数据列。 */
  function hqX(n, plat) {
    var o = { '京东秒送': null, '美团闪购': null, '淘宝闪购': null };
    if (plat) o[plat] = '_x_' + n;
    else Object.keys(o).forEach(function (p) { o[p] = '_x_' + n; });
    return o;
  }
  function hqReq(f, plat) { return !!(f.req || (f.reqOn && f.reqOn.indexOf(plat) >= 0)); }
  var HQ_FORM_GROUPS = [
    {
      g: '共用字段 · 基础信息', fields: [
        { k: 'name', l: '商品名称', t: 'text', req: true, span: 2, hint: '三平台通用；京东 / 美团创建时必填，淘宝清单未列但属基础字段',
          map: { '京东秒送': '商品名称', '美团闪购': '商品名称', '淘宝闪购': '商品名称' } },
        { k: 'code', l: 'SPU编码（商品编码，主键）', t: 'text', req: true, lock: true,
          hint: '商品 SPU 主键（统一为「商品编码」列，示例：10036530760592），创建后不可修改',
          map: { '京东秒送': '商品编码', '美团闪购': '商品编码', '淘宝闪购': '商品编码' } },
        { k: 'barcode', l: '条形码 / UPC', t: 'text', hint: '三平台共用（京东 / 淘宝选填，美团必填）',
          map: { '京东秒送': 'UPC编码', '美团闪购': 'UPC编码', '淘宝闪购': 'UPC编码' } },
        { k: 'brand', l: '品牌（京东秒送 / 美团闪购使用）', t: 'brand', reqOn: ['京东秒送', '美团闪购'],
          hint: '京东「商品品牌」、美团类目属性「品牌」均为必填；淘宝清单未列，可留空',
          map: { '京东秒送': '品牌', '美团闪购': '品牌', '淘宝闪购': '品牌' } },
        { k: 'image', l: '商品图片', t: 'image', req: true, hint: '三平台创建时均必填；点击上传本地图片（最多 10 张，建议 600×600px），保存后自动标记「有」',
          map: { '京东秒送': '商品图片', '美团闪购': '商品图片', '淘宝闪购': '商品图片' } },
        { k: 'status', l: '商品状态', t: 'sel', o: ['上架', '下架'], hint: '美团源表无独立状态列，导入时按上架占比归一',
          map: { '京东秒送': '商品状态', '美团闪购': '商品状态', '淘宝闪购': '商品状态' } },
        { k: 'sku', l: 'SKU编码', t: 'text', hint: '商品 SKU 编码（统一映射到「sku编码」列，示例：10239710124107）',
          map: { '京东秒送': 'sku编码', '美团闪购': 'sku编码', '淘宝闪购': 'sku编码' } },
        { k: 'spec', l: '规格 / 销售属性', t: 'text', hint: '京东「销售属性」、美团「商品规格」、淘宝「规格」',
          map: { '京东秒送': '销售属性', '美团闪购': '销售属性', '淘宝闪购': '销售属性' } }
      ]
    },
    {
      g: '共用字段 · 类目与分类', fields: [
        { k: 'category', l: '商品类目', t: 'cat', req: true, hint: '三级分类，逐级选择；选项来自现有商品数据',
          map: { '京东秒送': '商品类目', '美团闪购': '商品类目', '淘宝闪购': '商品类目' } },
        { k: 'storeCat', l: '店内分类', t: 'storecat', span: 2, req: true, hint: '支持二级分类多选，可点开面板勾选',
          map: { '京东秒送': '店内分类', '美团闪购': '店内分类', '淘宝闪购': '店内分类' } },
        { k: 'catAttr', l: '类目属性（淘宝闪购 / 京东秒送使用）', t: 'area', span: 2,
          hint: '两平台选填；美团已拆为口味 / 保质期 / 营养成分等具体属性项，见下方平台特有字段',
          map: hqX('类目属性') }
      ]
    },
    {
      g: '共用字段 · 价格与规格', fields: [
        { k: 'price', l: '商品价格（元）', t: 'num', req: true, hint: '京东「商品价格」/ 美团「价格」必填，统一为「商家价格」列',
          map: { '京东秒送': '商家价格', '美团闪购': '商家价格', '淘宝闪购': '商家价格' } },
        { k: 'minBuy', l: '起购量 / 每单限购数量', t: 'num', hint: '京东「每单限购数量」/ 美团「起购数」',
          map: { '京东秒送': '限购数量', '美团闪购': '限购数量', '淘宝闪购': '限购数量' } },
        { k: 'weight', l: '商品毛重（kg）（京东秒送 / 美团闪购使用）', t: 'num', reqOn: ['京东秒送', '美团闪购'],
          map: { '京东秒送': '重量（kg）', '美团闪购': '重量（kg）', '淘宝闪购': '重量（kg）' } },
        { k: 'stock', l: '库存（美团闪购 / 淘宝闪购使用）', t: 'num', reqOn: ['美团闪购'],
          hint: '美团创建必填；京东商品创建无需填写总部库存',
          map: { '京东秒送': null, '美团闪购': '_x_库存', '淘宝闪购': '_x_库存' } },
        { k: 'limit', l: '限购规则（美团闪购使用）', t: 'text',
          map: { '京东秒送': null, '美团闪购': '_x_商品限购', '淘宝闪购': null } },
        { k: 'weightUnit', l: '重量单位（美团闪购使用）', t: 'text',
          map: { '京东秒送': null, '美团闪购': '_x_毛重单位', '淘宝闪购': null } },
        { k: 'shipMode', l: '运输属性 / 发货模式（京东秒送 / 美团闪购使用）', t: 'text',
          map: { '京东秒送': '运输属性', '美团闪购': '运输属性', '淘宝闪购': null } },
        { k: 'shelf', l: '货架号 / 位置码（美团闪购 / 淘宝闪购使用）', t: 'text',
          map: { '京东秒送': null, '美团闪购': '_x_货架码/位置码', '淘宝闪购': '_x_货架号' } },
        { k: 'saleTime', l: '可售时间（美团闪购使用）', t: 'text',
          map: { '京东秒送': null, '美团闪购': '_x_可售时间', '淘宝闪购': null } },
        { k: 'city', l: '销售城市', t: 'text',
          map: { '京东秒送': '销售城市', '美团闪购': '销售城市', '淘宝闪购': '销售城市' } }
      ]
    },
    {
      g: '共用字段 · 营销与详情', fields: [
        { k: 'sellingPoint', l: '商品卖点（淘宝闪购 / 美团闪购使用）', t: 'text', span: 2,
          hint: '淘宝列表页展示（≤200 字）/ 美团建议 ≤15 字；京东也有 APP 商品卖点',
          map: { '京东秒送': '京东APP商品卖点', '美团闪购': '京东APP商品卖点', '淘宝闪购': '京东APP商品卖点' } },
        { k: 'detail', l: '图文详情 / 商品广告词', t: 'area', span: 2,
          hint: '淘宝「图文详情」、京东「图文详情」、美团「文字详情 / 图片详情」',
          map: { '京东秒送': '商品广告词', '美团闪购': '商品广告词', '淘宝闪购': '商品广告词' } },
        { k: 'returnPolicy', l: '无理由退货', t: 'sel',
          hint: '按所属平台展示可选枚举值（京东 5 项 / 美团 2 项 / 淘宝 2 项）',
          oBy: {
            '京东秒送': ['支持7天无理由退货', '支持7天无理由退货(定制类不支持)', '支持30天无理由退货', '支持15天无理由退货', '支持7天无理由退货(一次性包装破损不支持)'],
            '美团闪购': ['不支持7天无理由退货', '7天无理由退货(一次性包装破损不支持)', '7天无理由退货'],
            '淘宝闪购': ['不支持七天无理由退换', '七天无理由退换']
          },
          map: { '京东秒送': '无理由退货标签', '美团闪购': '无理由退货标签', '淘宝闪购': '无理由退货标签' } }
      ]
    },
    {
      g: '系统信息（平台回传，只读）', fields: [
        { k: 'createdAt', l: '创建时间', t: 'ro',
          map: { '京东秒送': '创建时间', '美团闪购': '创建时间', '淘宝闪购': '创建时间' } },
        { k: 'updatedAt', l: '修改时间', t: 'ro',
          map: { '京东秒送': '修改时间', '美团闪购': '修改时间', '淘宝闪购': '修改时间' } },
        { k: 'creator', l: '创建人', t: 'ro',
          map: { '京东秒送': '创建人', '美团闪购': '创建人', '淘宝闪购': '创建人' } }
      ]
    },
    {
      g: '平台特有字段 · 京东秒送使用', only: '京东秒送', fields: [
        { k: 'jdShort', l: '商品短标题（京东秒送使用）', t: 'text', map: hqX('商品短标题', '京东秒送') },
        { k: 'jdPack', l: '打包费（京东秒送使用）', t: 'num', map: { '京东秒送': '_x_打包费', '美团闪购': null, '淘宝闪购': null } },
        { k: 'jdSpu', l: '商家 SPU 编码（京东秒送使用）', t: 'text', map: hqX('商家SPU编码', '京东秒送') },
        { k: 'jdVideo', l: '商品视频（京东秒送使用）', t: 'text', map: hqX('商品视频', '京东秒送') },
        { k: 'jdPriceGuard', l: '价保规则（京东秒送使用）', t: 'text', map: hqX('价保规则', '京东秒送') },
        { k: 'jdTemp', l: '温度服务（京东秒送使用）', t: 'text', map: hqX('温度服务', '京东秒送') },
        { k: 'jdFragile', l: '特殊属性-易碎（京东秒送使用）', t: 'sel', o: 'yn', map: { '京东秒送': '是否易碎', '美团闪购': null, '淘宝闪购': null } },
        { k: 'jdLiquid', l: '特殊属性-液体（京东秒送使用）', t: 'sel', o: 'yn', map: { '京东秒送': '是否液体', '美团闪购': null, '淘宝闪购': null } },
        { k: 'jdRx', l: '特殊属性-处方药（京东秒送使用）', t: 'sel', o: 'yn', map: { '京东秒送': '是否是处方药', '美团闪购': null, '淘宝闪购': null } },
        { k: 'jdHigh', l: '特殊属性-高单值（京东秒送使用）', t: 'text', map: hqX('特殊属性-高单值', '京东秒送') },
        { k: 'jdGift', l: '特殊属性-赠品（京东秒送使用）', t: 'text', map: hqX('特殊属性-赠品', '京东秒送') },
        { k: 'jdDoor', l: '特殊属性-上门服务（京东秒送使用）', t: 'text', map: hqX('特殊属性-上门服务', '京东秒送') },
        { k: 'jdProcess', l: '特殊属性-加工服务（京东秒送使用）', t: 'text', map: hqX('特殊属性-加工服务', '京东秒送') }
      ]
    }
  ];
  /* ---------- 京东秒送专属表单：按真实「快速创建商品」页四大区块组织 ----------
     来源：京东秒送商家后台新增商品页截图（基本信息 / 销售信息 / 商品详情 / 更多设置）。
     字段值写入统一 36 列；京东无对应列的项存为 _x_ 本地扩展键。 */
  /* 京东秒送「手动创建商品」字段结构：对齐京东商家后台 SPU管理 → 手动创建 四大区块。
     字段 key 与统一列映射保持不变（兼容既有数据与测试），仅重排区块、补充截图字段与专用控件。 */
  var HQ_JD_GROUPS = [
    {
      g: '基本信息', fields: [
        { k: 'name', l: '商品名称', t: 'text', req: true, span: 2,
          hint: '50 字以内；品名中不要加商家名称、价格、活动赠品、推广信息等非商品信息',
          map: { '京东秒送': '商品名称' } },
        { k: 'code', l: 'SPU编码（商品编码，主键）', t: 'text', req: true, lock: true,
          hint: '平台 SPU 编码，示例：10036530760592；创建后不可修改',
          map: { '京东秒送': '商品编码' } },
        { k: 'image', l: '商品图片', t: 'image', req: true, span: 2,
          hint: '最多 10 张，建议 600×600px；无销售属性时按 SPU 图片在 C 端展示',
          map: { '京东秒送': '商品图片' } },
        { k: 'category', l: '商品类目', t: 'cat', req: true,
          hint: '三级分类逐级选择，例：水饮冲调>饮用水>纯净水',
          map: { '京东秒送': '商品类目' } },
        { k: 'brand', l: '商品品牌', t: 'brand', req: true,
          map: { '京东秒送': '品牌' } },
        { k: 'storeCat', l: '店内分类', t: 'storecat', req: true,
          hint: '支持二级分类多选，最多 10 个',
          map: { '京东秒送': '店内分类' } }
      ]
    },
    {
      g: '销售信息', fields: [
        { k: 'origin', l: '类目属性（国产 / 进口）', t: 'sel', o: ['国产', '进口'],
          map: { '京东秒送': '_x_国产进口' } },
        { k: 'saleAttrs', l: '销售属性（属性名称 + 属性值）', t: 'saleattrs', span: 2,
          map: { '京东秒送': '_x_销售属性配置' },
          hint: '自定义属性名称与属性值，可增删属性组与属性值；SKU 表格将自动生成对应属性列',
          legacy: [{ k: 'spec', col: '销售属性', name: '规格' }] },
        { k: 'skuSetting', l: 'SKU设置', t: 'skutable', span: 2,
          map: { '京东秒送': '_x_SKU设置' },
          hint: 'SKU 表格属性列自动生成（取自上方销售属性名称）；按行填写价格、毛重、打包费、商家SKU编码、条形码(UPC)、商品短标题',
          cols: [
            { k: 'skuSpec', l: '规格', t: 'text', map: { '京东秒送': '_x_SKU规格' } },
            { k: 'skuSize', l: '尺码', t: 'text', map: { '京东秒送': '_x_SKU尺码' } },
            { k: 'price', l: '商品价格（元）', t: 'num', req: true, map: { '京东秒送': '商家价格' } },
            { k: 'weight', l: '商品毛重（kg）/ 重量', t: 'num', req: true, map: { '京东秒送': '重量（kg）' } },
            { k: 'jdPack', l: '商品打包费（元）', t: 'num', map: { '京东秒送': '_x_打包费' } },
            { k: 'sku', l: '商家SKU编码', t: 'text', map: { '京东秒送': 'sku编码' } },
            { k: 'barcode', l: '商品条形码(UPC)', t: 'text', map: { '京东秒送': 'UPC编码' } },
            { k: 'jdShort', l: '商品短标题（京东秒送使用）', t: 'text', map: { '京东秒送': '_x_商品短标题' } }
          ] },
        { k: 'jdSpu', l: '商家SPU编码', t: 'text',
          map: { '京东秒送': '_x_商家SPU编码' } }
      ]
    },
    {
      g: '商品详情', fields: [
        { k: 'jdVideo', l: '商品视频（京东秒送使用）', t: 'video', span: 2,
          hint: '点击上传本地视频（mp4/mov/avi/mpg/mpeg，最多 10 个，单个 100MB 以内）；尺寸建议 1:1 / 16:9',
          map: { '京东秒送': '_x_商品视频' } },
        { k: 'detailShow', l: '图文详情展示', t: 'sel', o: ['对用户展示', '对用户不展示'],
          map: { '京东秒送': '_x_图文详情展示' } },
        { k: 'detail', l: '图文详情（富文本）', t: 'rich', span: 2,
          hint: '富文本编辑框，支持标题 / 加粗 / 列表 / 图片 / 链接；对用户展示或隐藏由上方选项控制',
          map: { '京东秒送': '商品广告词' } },
        { k: 'returnPolicy', l: '无理由标签', t: 'sel',
          hint: '无理由退货标签，按平台枚举',
          oBy: { '京东秒送': ['支持7天无理由退货', '支持7天无理由退货(定制类不支持)', '支持30天无理由退货', '支持15天无理由退货', '支持7天无理由退货(一次性包装破损不支持)'] },
          map: { '京东秒送': '无理由退货标签' } }
      ]
    },
    {
      g: '更多设置', fields: [
        { k: 'status', l: '商品状态', t: 'sel', o: ['上架', '下架'],
          map: { '京东秒送': '商品状态' } },
        { k: 'saleTime', l: '可售时间', t: 'saletime', span: 2,
          hint: '全时段售卖，或自定义时段（勾选周一至周日，设置开始 / 结束时间，可添加多个时段）',
          map: { '京东秒送': '_x_可售时间' } }
      ]
    },
    {
      g: '爱家数据关联', hidden: true, fields: [
        { k: 'ajProduct', l: '关联爱家商品', t: 'ajproduct', span: 2,
          hint: '下拉单选；数据来源于爱家数据库 → 商品档案中启用状态商品',
          map: { '京东秒送': '_x_关联爱家商品' } },
        { k: 'ajQty', l: '关联数量', t: 'num',
          hint: '该商品与所选爱家商品的关联数量',
          map: { '京东秒送': '_x_关联数量' } }
      ]
    },
    {
      g: '系统信息（平台回传，只读）', fields: [
        { k: 'createdAt', l: '创建时间', t: 'ro', map: { '京东秒送': '创建时间' } },
        { k: 'updatedAt', l: '修改时间', t: 'ro', map: { '京东秒送': '修改时间' } },
        { k: 'creator', l: '创建人', t: 'ro', map: { '京东秒送': '创建人' } }
      ]
    }
  ];
  /* ---------- 美团闪送专属表单：参照京东秒送四大区块结构 ---------- */
  var HQ_MT_GROUPS = [
    {
      g: '总部基础信息', fields: [
        { k: 'name', l: '商品名称', t: 'text', req: true, span: 2,
          hint: '商品名称，美团创建必填；建议使用规范品名',
          map: { '美团闪购': '商品名称' } },
        { k: 'code', l: 'SPU编码（商品编码，主键）', t: 'text', req: true, lock: true,
          hint: '商品 SPU 编码（统一列「商品编码」），创建后不可修改',
          map: { '美团闪购': '商品编码' } },
        { k: 'category', l: '商品类目', t: 'cat', req: true,
          hint: '三级分类逐级选择',
          map: { '美团闪购': '商品类目' } },
        { k: 'mtIntroImg', l: '商品介绍图', t: 'image', req: true, span: 2,
          hint: '作为商品主图使用，最多 10 张，建议 600×600px',
          map: { '美团闪购': '商品图片' } },
        { k: 'brand', l: '品牌', t: 'brand', req: true,
          map: { '美团闪购': '品牌' } },
        { k: 'mtCategory', l: '商品类别', t: 'sel', req: true, o: ['纯净水', '蒸馏水', '天然矿泉水', '天然饮用水'],
          map: { '美团闪购': '_x_商品类别' } },
        { k: 'sellingPoint', l: '商品卖点', t: 'text', max: 15, span: 2,
          hint: '15 字以内，突出商品核心卖点',
          map: { '美团闪购': '_x_商品卖点' } },
        { k: 'sellingDisplay', l: '卖点展示', t: 'radio', o: ['全时段展示', '指定时间段展示'], span: 2,
          hint: '选择卖点展示方式',
          map: { '美团闪购': '_x_卖点展示' } },
        { k: 'mtImageDetail', l: '图片详情', t: 'image', max: 60, span: 2,
          hint: '最多上传 60 张详情图片，建议宽度 640px，单张不超过 5MB',
          map: { '美团闪购': '_x_图片详情' } },
        { k: 'mtVideo', l: '视频视频', t: 'video', span: 2,
          hint: '点击上传本地视频（mp4/mov/avi/mpg/mpeg，最多 10 个，单个 100MB 以内）',
          map: { '美团闪购': '_x_商品视频' } },
        { k: 'mtTextDetail', l: '文字详情', t: 'area', max: 200, span: 2,
          hint: '填写商品的详细介绍，200 字以内',
          map: { '美团闪购': '_x_文字详情' } }
      ]
    },
    {
      g: '总部售卖配置', fields: [
        { k: 'storeCat', l: '店内分类', t: 'storecat', req: true,
          hint: '支持二级分类多选，最多 10 个',
          map: { '美团闪购': '店内分类' } },
        { k: 'saleAttrs', l: '销售属性（属性名称 + 属性值）', t: 'saleattrs', span: 2,
          map: { '美团闪购': '_x_销售属性配置' },
          hint: '自定义属性名称与多个属性值；属性值支持上传图片或勾选「使用商品图片」',
          legacy: [{ k: 'spec', col: '销售属性', name: '规格' }] },
        { k: 'skuSetting', l: 'SKU设置', t: 'skutable', span: 2,
          map: { '美团闪购': '_x_SKU设置' },
          hint: 'SKU 表格属性列自动生成（取自上方销售属性名称）；按行填写价格、毛重、库存、店内码/货号、起购数、打包费、商家SKU编码（心选后台）、条形码(UPC)、商品短标题',
          cols: [
            { k: 'skuSpec', l: '规格', t: 'text', map: { '美团闪购': '_x_SKU规格' } },
            { k: 'price', l: '商品价格（元）', t: 'num', req: true, map: { '美团闪购': '商家价格' } },
            { k: 'weight', l: '商品毛重（kg）/ 重量', t: 'num', req: true, map: { '美团闪购': '重量（kg）' } },
            { k: 'stock', l: '库存', t: 'num', req: true, map: { '美团闪购': '_x_SKU库存' } },
            { k: 'itemCode', l: '店内码/货号', t: 'text', req: true, map: { '美团闪购': '_x_店内码/货号' } },
            { k: 'minBuy', l: '起购数', t: 'num', req: true, def: 1, map: { '美团闪购': '_x_起购数' } },
            { k: 'jdPack', l: '商品打包费（元）', t: 'num', map: { '美团闪购': '_x_打包费' } },
            { k: 'sku', l: '商家SKU编码（心选后台）', t: 'text', map: { '美团闪购': 'sku编码' } },
            { k: 'barcode', l: '商品条形码(UPC)', t: 'text', map: { '美团闪购': 'UPC编码' } },
            { k: 'jdShort', l: '商品短标题', t: 'text', map: { '美团闪购': '_x_商品短标题' } }
          ] }
      ]
    },
    {
      g: '售卖规则',
      fields: [
        { k: 'status', l: '上/下架', t: 'radio', o: ['上架', '下架'],
          map: { '美团闪购': '商品状态' } },
        { k: 'saleRule', l: '', t: 'salepolicy', span: 2,
          map: { '美团闪购': '_x_售卖规则' } }
      ]
    },
    {
      g: '售后保障', fields: [
        { k: 'returnPolicy', l: '无理由退货', t: 'sel',
          hint: '无理由退货标签，按美团枚举',
          oBy: { '美团闪购': ['7天无理由退货(一次性包装破损不支持)', '7天无理由退货'] },
          map: { '美团闪购': '无理由退货标签' } }
      ]
    },
    {
      g: '系统信息（平台回传，只读）', fields: [
        { k: 'createdAt', l: '创建时间', t: 'ro', map: { '美团闪购': '创建时间' } },
        { k: 'updatedAt', l: '修改时间', t: 'ro', map: { '美团闪购': '修改时间' } },
        { k: 'creator', l: '创建人', t: 'ro', map: { '美团闪购': '创建人' } }
      ]
    }
  ];
  function hqFormGroups(plat) {
    if (plat === '京东秒送') return HQ_JD_GROUPS;
    if (plat === '美团闪购') return HQ_MT_GROUPS;
    return HQ_FORM_GROUPS;
  }
  /* ---------- 商品数据字典：从数据列表真实取值构建 + 模拟数据补充 ----------
     商品类目 → 三级级联单选；品牌 → 单选；店内分类 → 二级多选。
     真实值取自 window.HQ_DATA 三平台统一列，模拟数据用于让下拉更完整。 */
  var HQ_DICT = null;
  var HQ_DICT_EXTRA = {
    cats: [
      '饮料>饮用水>矿泉水', '饮料>饮用水>苏打水', '饮料>饮用水>弱碱性水',
      '饮料>茶饮料>红茶饮料', '饮料>茶饮料>乌龙茶饮料', '饮料>茶饮料>花茶饮料',
      '饮料>咖啡饮料>浓缩咖啡', '饮料>咖啡饮料>即饮咖啡',
      '饮料>果汁>橙汁', '饮料>果汁>苹果汁', '饮料>果汁>复合果汁',
      '饮料>碳酸饮料>可乐', '饮料>碳酸饮料>雪碧',
      '食品>休闲零食>饼干', '食品>休闲零食>坚果炒货', '食品>休闲零食>肉干',
      '食品>方便食品>方便面', '食品>方便食品>自热食品',
      '食品>冲调饮品>蜂蜜', '食品>冲调饮品>麦片',
      '家居>厨房电器>电饭煲', '家居>厨房电器>微波炉', '家居>厨房电器>电磁炉',
      '家居>厨房用具>锅具', '家居>厨房用具>餐具', '家居>清洁用品>洗衣液',
      '公告>平台公告>信息公告'
    ],
    brands: ['统一', '康师傅', '雀巢', '可口可乐', '百事', '元气森林', '三只松鼠', '良品铺子', '維达', '冰露'],
    storecats: ['热销>瓶装水', '热销>桶装水', '促销>第二件半价', '新品>夏季饮品', '新品>进口饮品', '常用>饮用水']
  };
  function hqDict() {
    if (HQ_DICT) return HQ_DICT;
    var cats = {}, brands = {}, storecats = {};
    function addCat(path) {
      var seg = String(path).split('>').map(function (x) { return x.trim(); }).filter(Boolean);
      if (!seg.length) return;
      var a = seg[0], b = seg[1], c = seg[2];
      if (seg.length === 1) { a = '饮料'; b = /电器|厨具|用品/.test(seg[0]) ? '厨房电器' : (/公告/.test(seg[0]) ? '公告' : '饮用水'); c = seg[0]; }
      else if (seg.length === 2) { c = seg[1]; }
      a = a || '其他'; b = b || '其他'; c = c || a;
      cats[a] = cats[a] || {};
      cats[a][b] = cats[a][b] || [];
      if (cats[a][b].indexOf(c) < 0) cats[a][b].push(c);
    }
    function addBrand(b) { b = String(b).trim(); if (b && b !== '无品牌') brands[b] = 1; }
    function addStore(s) {
      var seg = String(s).split('>').map(function (x) { return x.trim(); }).filter(Boolean);
      if (!seg.length) return;
      var a = seg[0], b = seg[1] || '';
      /* 单级店内分类（美团/淘宝）归入「通用分类」分组，保证均可勾选 */
      if (!b) { a = '通用分类'; b = seg[0]; }
      storecats[a] = storecats[a] || [];
      if (storecats[a].indexOf(b) < 0) storecats[a].push(b);
    }
    var src = window.HQ_DATA && window.HQ_DATA.platforms ? window.HQ_DATA.platforms : {};
    Object.keys(src).forEach(function (plat) {
      var v = src[plat], ci = {};
      (v.cols || []).forEach(function (c, i) { ci[c] = i; });
      (v.rows || []).forEach(function (r) {
        var cat = r[ci['商品类目']]; if (cat) addCat(cat);
        var br = r[ci['品牌']]; if (br) addBrand(br);
        var sc = r[ci['店内分类']]; if (sc) String(sc).split(';').forEach(addStore);
      });
    });
    HQ_DICT_EXTRA.cats.forEach(addCat);
    HQ_DICT_EXTRA.brands.forEach(addBrand);
    HQ_DICT_EXTRA.storecats.forEach(addStore);
    HQ_DICT = { cats: cats, brands: Object.keys(brands).sort(), storecats: storecats };
    return HQ_DICT;
  }
  function hqOptHTML(arr, cur) {
    return '<option value="">请选择</option>' + arr.map(function (o) {
      return '<option' + (o === cur ? ' selected' : '') + '>' + esc(o) + '</option>';
    }).join('');
  }
  /* 爱家数据库 → 商品档案 → 启用状态商品（data.js 原始 DB.products，已在文件头缓存到 AJ_ARCHIVE）
     以商品名称作为值，展示「名称（SKU）」便于区分同名商品；仅取启用/在售商品。 */
  function hqAjProductOptions() {
    return AJ_ARCHIVE.filter(function (p) {
      return p && (p.status === '在售' || p.status === '启用');
    }).map(function (p) {
      return { v: p.name, t: p.name + (p.sku ? '（' + p.sku + '）' : '') };
    });
  }
  /* 三级分类级联单选：三个联动 select + 隐藏值载体（值格式 一级>二级>三级） */
  function hqCatHTML(myIdx, val) {
    var dict = hqDict(), parts = String(val || '').split('>').map(function (x) { return x.trim(); });
    var a = parts[0] || '', b = parts[1] || '', c = parts[2] || '';
    var l1 = Object.keys(dict.cats).sort();
    if (a && l1.indexOf(a) < 0) l1.unshift(a);
    var l2 = a && dict.cats[a] ? Object.keys(dict.cats[a]).sort() : [];
    if (b && l2.indexOf(b) < 0) l2.unshift(b);
    var l3 = (a && b && dict.cats[a] && dict.cats[a][b]) ? dict.cats[a][b].slice().sort() : [];
    if (c && l3.indexOf(c) < 0) l3.unshift(c);
    return '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<div class="hq-cat3" data-hf="hf' + myIdx + '">' +
        '<select class="hq-cat-sel" data-lv="1">' + hqOptHTML(l1, a) + '</select>' +
        '<select class="hq-cat-sel" data-lv="2"' + (a ? '' : ' disabled') + '>' + hqOptHTML(l2, b) + '</select>' +
        '<select class="hq-cat-sel" data-lv="3"' + (b ? '' : ' disabled') + '>' + hqOptHTML(l3, c) + '</select>' +
      '</div>';
  }
  /* 品牌单选下拉 */
  function hqBrandHTML(myIdx, val) {
    var brands = hqDict().brands.slice();
    if (val && brands.indexOf(val) < 0) brands.unshift(val);
    return '<select id="hf' + myIdx + '">' + hqOptHTML(brands, val) + '</select>';
  }
  /* 店内分类二级多选：可展开面板，按一级分组勾选二级项 */
  function hqStorecatHTML(myIdx, val) {
    var dict = hqDict(), sel = {};
    String(val || '').split(';').forEach(function (x) { x = x.trim(); if (x) sel[x] = 1; });
    var chips = Object.keys(sel).map(function (v) {
      return '<span class="hq-sc-chip" data-v="' + esc(v) + '">' + esc(v) + ' <i data-sc-rm="' + esc(v) + '">×</i></span>';
    }).join('');
    var panels = Object.keys(dict.storecats).sort().map(function (l1) {
      var items = dict.storecats[l1].slice().sort().map(function (l2) {
        var v = l1 === '通用分类' ? l2 : (l1 + '>' + l2);
        return '<label class="hq-sc-cb"><input type="checkbox" class="hq-storecat-cb" value="' + esc(v) + '"' + (sel[v] ? ' checked' : '') + '><span>' + esc(l2) + '</span></label>';
      }).join('');
      return '<div class="hq-sc-g"><div class="hq-sc-gt">' + esc(l1) + '</div><div class="hq-sc-gi">' + items + '</div></div>';
    }).join('');
    return '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<div class="hq-sc" data-hf="hf' + myIdx + '">' +
        '<button type="button" class="hq-sc-toggle">选择店内分类 ▾</button>' +
        '<div class="hq-sc-chips">' + chips + '</div>' +
        '<div class="hq-sc-panel">' + panels + '</div>' +
      '</div>';
  }
  function hqScRefresh(wrap) {
    if (!wrap) return;
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    var vals = [];
    [].slice.call(wrap.querySelectorAll('.hq-storecat-cb')).forEach(function (cb) { if (cb.checked) vals.push(cb.value); });
    var joined = vals.join(';') + (vals.length ? ';' : '');
    if (hid) hid.value = joined;
    var box = wrap.querySelector('.hq-sc-chips');
    if (box) box.innerHTML = vals.map(function (v) {
      return '<span class="hq-sc-chip" data-v="' + esc(v) + '">' + esc(v) + ' <i data-sc-rm="' + esc(v) + '">×</i></span>';
    }).join('');
    var tg = wrap.querySelector('.hq-sc-toggle');
    if (tg) tg.textContent = vals.length ? ('已选 ' + vals.length + ' 项 ▾') : '选择店内分类 ▾';
  }
  /* 商品图片上传控件：最多 10 张，选图后自动生成预览并把主列标记为「有」。
     图片本体经等比压缩后以 data URL 存在本地扩展列，避免撑爆统一数据列。 */
  var HQ_IMG_MAX = 10;
  function hqImgMax(iw) {
    var m = parseInt((iw && iw.getAttribute('data-max')) || '', 10);
    return m > 0 ? m : HQ_IMG_MAX;
  }
  function hqImgParse(v) {
    if (!v) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    try { var a = JSON.parse(v); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; }
    catch (e) { return []; }
  }
  function hqImgData(file, cb) {
    if (!file || !window.FileReader) { cb(''); return; }
    var fr = new FileReader();
    fr.onerror = function () { cb(''); };
    fr.onload = function () {
      var raw = String(fr.result || '');
      if (!raw || !window.Image || !document.createElement('canvas').getContext) { cb(raw); return; }
      var img = new Image();
      img.onerror = function () { cb(raw); };
      img.onload = function () {
        try {
          var max = 600, w = img.width || max, h = img.height || max;
          var sc = Math.min(1, max / Math.max(w, h));
          var cv = document.createElement('canvas');
          cv.width = Math.max(1, Math.round(w * sc)); cv.height = Math.max(1, Math.round(h * sc));
          var ctx = cv.getContext('2d');
          if (!ctx) { cb(raw); return; }
          ctx.drawImage(img, 0, 0, cv.width, cv.height);
          cb(cv.toDataURL('image/jpeg', 0.78));
        } catch (err) { cb(raw); }
      };
      img.src = raw;
    };
    fr.readAsDataURL(file);
  }
  function hqImgRefresh(wrap, files) {
    if (!wrap) return;
    var lim = hqImgMax(wrap);
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    var ff = document.getElementById(wrap.getAttribute('data-hf') + '_f');
    var box = wrap.querySelector('.hq-img-thumbs');
    var cnt = wrap.querySelector('.hq-img-count');
    if (ff) ff.value = files.length ? JSON.stringify(files) : '';
    if (hid) hid.value = files.length ? '有' : '';
    if (box) box.innerHTML = files.length ? files.map(function (f, i) {
      return '<div class="hq-img-thumb"><img src="' + esc(f.d || '') + '" alt="' + esc(f.n || '商品图片') + '">' +
        '<i data-img-rm="' + esc(wrap.getAttribute('data-hf')) + '" data-img-i="' + i + '" title="移除">×</i></div>';
    }).join('') : '<div class="hq-img-empty">未上传图片</div>';
    if (cnt) cnt.textContent = '已选 ' + files.length + ' / ' + lim + ' 张';
  }
  function hqImgHTML(myIdx, val, filesVal, max) {
    var files = hqImgParse(filesVal);
    var lim = max > 0 ? max : HQ_IMG_MAX;
    var thumbs = files.length ? files.map(function (f, i) {
      return '<div class="hq-img-thumb"><img src="' + esc(f.d || '') + '" alt="' + esc(f.n || '商品图片') + '">' +
        '<i data-img-rm="hf' + myIdx + '" data-img-i="' + i + '" title="移除">×</i></div>';
    }).join('') : (val === '有' ? '<div class="hq-img-thumb hq-img-legacy"><span>原数据已标记有图</span><i data-img-rm="hf' + myIdx + '" data-img-i="-1" title="清除">×</i></div>' : '<div class="hq-img-empty">未上传图片</div>');
    return '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<input type="hidden" id="hf' + myIdx + '_f" value="' + esc(filesVal || '') + '">' +
      '<div class="hq-img" data-hf="hf' + myIdx + '" data-max="' + lim + '">' +
        '<div class="hq-img-bar"><label class="hq-img-btn"><input type="file" id="hf' + myIdx + '_file" class="hq-img-file" accept="image/*" multiple>' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m4 17 5-5 4 4 3-3 4 4"/></svg>' +
        '<span>点击上传图片</span></label><span class="hq-img-count">已选 ' + files.length + ' / ' + lim + ' 张</span></div>' +
        '<div class="hq-img-thumbs">' + thumbs + '</div>' +
      '</div>';
  }
  /* 单选组：用隐藏 input 承载值，兼容 hqSave / hqFormCollectDraft */
  function hqRadioHTML(myIdx, val, opts) {
    var list = opts || [];
    return '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<div class="hq-radio" data-hf="hf' + myIdx + '">' + list.map(function (o) {
        return '<label class="hq-radio-item"><input type="radio" class="hq-radio-input" name="hf' + myIdx + '_r" value="' + esc(o) + '"' +
          (val === o ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
      }).join('') + '</div>';
  }
  /* ---------- 京东「手动创建」专用控件：SKU设置表格 / 视频上传 / 富文本 / 可售时间 ----------
     这些控件与通用字段一样以隐藏 input（hfN / hfN_f）承载值，兼容 hqSave 的按列写回。 */
  /* SKU设置表格：规格/尺码默认取上方销售属性，价格/毛重等与统一列映射 */
  /* 销售属性：属性名称 + 属性值灵活配置（支持自定义属性、可增删属性组与属性值） */
  function hqSaParse(v) {
    if (!v) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    try { var a = JSON.parse(v); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; } catch (e) { return []; }
  }
  function hqSaNorm(groups) {
    return (groups || []).map(function (g) {
      return {
        name: String(g.name || g.n || '').trim(),
        vals: (g.vals || g.v || []).map(function (x) {
          if (typeof x === 'string') return { v: x, imgs: [], useImg: false };
          return { v: String(x.v || '').trim(), imgs: x.imgs || [], useImg: !!x.useImg };
        })
      };
    });
  }
  function hqSaDefaults(rec, plat) {
    var out = [];
    var legacy = [{ name: '规格', col: '销售属性' }];
    legacy.forEach(function (x) {
      var val = rec && rec[x.col] ? String(rec[x.col]).trim() : '';
      out.push({ name: x.name, vals: [{ v: val, imgs: [], useImg: false }] });
    });
    return out;
  }
  function hqSaleAttrsHTML(myIdx, val, rec, plat) {
    var groups = hqSaNorm(hqSaParse(val));
    if (!groups.length) groups = hqSaDefaults(rec, plat);
    if (!groups.length) groups = [{ name: '规格', vals: [{ v: '', imgs: [], useImg: false }] }];
    var body = groups.map(function (g, gi) {
      var vals = (g.vals.length ? g.vals : [{ v: '', imgs: [], useImg: false }]).map(function (x, vi) {
        return '<div class="hq-sa-val" data-g="' + gi + '" data-v="' + vi + '">' +
          '<div class="hq-sa-valrow"><input class="hq-sa-v" value="' + esc(x.v || '') + '" placeholder="属性值，如：材质 / 15L">' +
          '<button type="button" class="hq-sa-vdel" title="删除属性值">×</button></div></div>';
      }).join('');
      return '<div class="hq-sa-group" data-g="' + gi + '">' +
        '<div class="hq-sa-ghead"><span>属性:</span><input class="hq-sa-gname" value="' + esc(g.name || '') + '" placeholder="属性名称（可自定义）">' +
        '<button type="button" class="hq-sa-gdel" data-g="' + gi + '" title="删除此属性">×</button></div>' +
        '<div class="hq-sa-vals">' + vals + '</div>' +
        '<button type="button" class="hq-sa-vadd" data-g="' + gi + '">＋ 新增属性值</button></div>';
    }).join('');
    return '<div class="hq-sa" data-hf="hf' + myIdx + '">' +
      '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<div class="hq-sa-groups">' + body + '</div>' +
      '<button type="button" class="hq-sa-gadd">＋ 新增属性</button>' +
      '<div class="hq-fhint">属性名称与属性值均可自定义，SKU 表格将自动生成对应属性列。</div></div>';
  }
  function hqSaRead(wrap) {
    if (!wrap) return [];
    var out = [];
    [].slice.call(wrap.querySelectorAll('.hq-sa-group')).forEach(function (gp, gi) {
      var nm = gp.querySelector('.hq-sa-gname');
      var vals = [];
      [].slice.call(gp.querySelectorAll('.hq-sa-val')).forEach(function (vp) {
        var iv = vp.querySelector('.hq-sa-v'), cb = vp.querySelector('.hq-sa-useimg');
        vals.push({ v: iv ? String(iv.value || '').trim() : '', imgs: (function () {
          return [].slice.call(vp.querySelectorAll('.hq-sa-thumb img')).map(function (im) { return { n: im.getAttribute('alt') || '属性图', d: im.getAttribute('src') || '' }; });
        })(), useImg: !!(cb && cb.checked) });
      });
      out.push({ name: nm ? String(nm.value || '').trim() : '', vals: vals });
    });
    return out;
  }
  function hqSaSync(wrap, rebuild) {
    if (!wrap) return;
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    if (hid) hid.value = JSON.stringify(hqSaRead(wrap));
    if (rebuild !== false) hqSkuRebuild(wrap);
  }
  function hqSaRerender(saWrap, groups) {
    if (!saWrap) return;
    var hf = saWrap.getAttribute('data-hf') || '';
    var idx = parseInt(hf.replace('hf', ''), 10) || 0;
    var holder = document.createElement('div');
    holder.innerHTML = hqSaleAttrsHTML(idx, JSON.stringify(groups), {}, '京东秒送');
    var fresh = holder.firstChild;
    if (!fresh || !saWrap.parentNode) return;
    saWrap.parentNode.replaceChild(fresh, saWrap);
    hqSaSync(fresh);
  }
  /* SKU 表格：属性列随销售属性组动态生成 */
  function hqSkuGroups(wrap) {
    if (!wrap || !wrap.getAttribute('data-group-for')) return [];
    var saEl = document.getElementById(wrap.getAttribute('data-group-for'));
    var saWrap = saEl ? (saEl.closest ? saEl.closest('.hq-sa') : saEl.parentElement) : null;
    var grp = saWrap ? hqSaRead(saWrap) : [];
    return grp.map(function (g, i) { return { key: 'a' + i, name: g.name || ('属性' + (i + 1)) }; });
  }
  function hqSkuExtraCols(plat) { return plat === '美团闪购'; }
  function hqSkuTdExtra(plat, r) {
    if (!hqSkuExtraCols(plat)) return '';
    return '<td><input class="hqsku-stock num" type="number" step="1" min="0" value="' + esc(r.stock || '') + '" placeholder="库存"></td>' +
      '<td><input class="hqsku-item" value="' + esc(r.itemCode || '') + '" placeholder="店内码/货号"></td>' +
      '<td><input class="hqsku-minbuy num" type="number" step="1" min="1" value="' + esc(r.minBuy || '1') + '" placeholder="起购数"></td>';
  }
  function hqSkuTableHTML(myIdx, val, saWrapId, grp, plat) {
    var groups = grp && grp.length ? grp : [{ key: 'a0', name: '规格' }, { key: 'a1', name: '自定义' }];
    var rows = [];
    try { var o = JSON.parse(val || ''); if (Object.prototype.toString.call(o) === '[object Array]') rows = o; } catch (e) { }
    if (!rows.length) rows = [{}];
    var extra = hqSkuExtraCols(plat);
    if (extra) rows.forEach(function (r) { if (r.minBuy == null || String(r.minBuy).trim() === '') r.minBuy = '1'; });
    var attrHead = groups.map(function (g, gi) {
      var fallback = gi === 0 ? '规格' : ('属性' + (gi + 1));
      return '<th>' + esc(g.name || fallback) + '</th>';
    }).join('');
    var body = rows.map(function (r, i) {
      var attrs = groups.map(function (g, gi) {
        var v = r[g.key];
        if (v == null && gi === 0) v = r.spec || '';
        if (v == null && gi === 1) v = r.size || '';
        return '<td><input class="hqsku-' + g.key + '" value="' + esc(v || '') + '" placeholder="' + esc(g.name || '属性值') + '"></td>';
      }).join('');
      return '<tr class="hqsku-row" data-i="' + i + '">' + attrs +
        '<td><input class="hqsku-price num" type="number" step="0.01" value="' + esc(r.price || '') + '" placeholder="价格"></td>' +
        '<td><input class="hqsku-weight num" type="number" step="0.01" value="' + esc(r.weight || '') + '" placeholder="毛重"></td>' +
        hqSkuTdExtra(plat, r) +
        '<td><input class="hqsku-pack num" type="number" step="0.01" value="' + esc(r.pack || '') + '" placeholder="打包费"></td>' +
        '<td><input class="hqsku-code" value="' + esc(r.sku || '') + '" placeholder="' + (extra ? '商家SKU编码（心选后台）' : '商家SKU编码') + '"></td>' +
        '<td><input class="hqsku-upc" value="' + esc(r.upc || '') + '" placeholder="UPC"></td>' +
        '<td><input class="hqsku-short" value="' + esc(r.short || '') + '" placeholder="16-30字符"></td>' +
        '<td><button type="button" class="hqsku-del" data-i="' + i + '" title="删除此行">×</button></td></tr>';
    }).join('');
    return '<div class="hqsku" data-hf="hf' + myIdx + '" data-plat="' + esc(plat || '') + '"' + (saWrapId ? ' data-group-for="' + saWrapId + '"' : '') + '>' +
        '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
        '<div class="hqsku-bar"><span>SKU设置（属性列自动生成，可多行）</span>' +
          '<button type="button" class="btn-mini hqsku-add">＋ 新增SKU行</button></div>' +
        '<div class="hqsku-scroll"><table class="hqsku-tbl"><thead><tr>' +
          attrHead + '<th>商品价格(元) *</th><th>商品毛重(kg) *</th>' +
          (extra ? '<th>库存 *</th><th>店内码/货号 *</th><th>起购数 *（默认1）</th>' : '') +
          '<th>商品打包费(元)</th>' +
          '<th>' + (extra ? '商家SKU编码（心选后台）' : '商家SKU编码') + '</th><th>商品条形码(UPC)</th><th>商品短标题</th><th></th>' +
        '</tr></thead><tbody>' + body + '</tbody></table></div>' +
        '<div class="hq-fhint">至少保留一行并填写商品价格与商品毛重' +
          (extra ? '；每行库存、店内码/货号、起购数均为必填（起购数默认 1）' : '') +
          '；保存时以第一行的价格 / 毛重 / SKU编码 / UPC 写入统一列。</div>' +
      '</div>';
  }
  function hqSkuRebuild(saWrap) {
    if (!saWrap) return;
    var skuWrap = document.querySelector('.hqsku[data-group-for="' + saWrap.getAttribute('data-hf') + '"]');
    if (!skuWrap) return;
    var hid = document.getElementById(skuWrap.getAttribute('data-hf'));
    var rows = [];
    try { rows = JSON.parse(hid ? hid.value : '') || []; } catch (e) { }
    var html = hqSkuTableHTML(parseInt((skuWrap.getAttribute('data-hf') || '').replace('hf', ''), 10), hid ? hid.value : '', saWrap.getAttribute('data-hf'), hqSaRead(saWrap).map(function (g, i) { return { key: 'a' + i, name: g.name || ('属性' + (i + 1)) }; }), skuWrap.getAttribute('data-plat'));
    var holder = document.createElement('div');
    holder.innerHTML = html;
    var fresh = holder.firstChild;
    skuWrap.parentNode.replaceChild(fresh, skuWrap);
  }
  function hqStRead(wrap) {
    if (!wrap) return [];
    var grp = hqSkuGroups(wrap);
    var out = [];
    [].slice.call(wrap.querySelectorAll('.hqsku-row')).forEach(function (tr) {
      var v = function (c) { var el = tr.querySelector(c); return el ? String(el.value || '').trim() : ''; };
      var row = { price: v('.hqsku-price'), weight: v('.hqsku-weight'), pack: v('.hqsku-pack'), sku: v('.hqsku-code'), upc: v('.hqsku-upc'), short: v('.hqsku-short') };
      if (hqSkuExtraCols(wrap.getAttribute('data-plat'))) {
        row.stock = v('.hqsku-stock'); row.itemCode = v('.hqsku-item'); row.minBuy = v('.hqsku-minbuy') || '1';
      }
      grp.forEach(function (g, gi) {
        row[g.key] = v('.hqsku-' + g.key);
        if (gi === 0) row.spec = row[g.key];
        if (gi === 1) row.size = row[g.key];
      });
      if (!grp.length) { row.spec = ''; row.size = ''; }
      out.push(row);
    });
    return out;
  }
  function hqStSync(wrap) {
    if (!wrap) return;
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    if (hid) hid.value = JSON.stringify(hqStRead(wrap));
  }
  /* 视频上传：仅记录文件名（不读取视频本体），最多 10 个，写入隐藏列 */
  function hqVidParse(v) {
    if (!v) return [];
    if (Object.prototype.toString.call(v) === '[object Array]') return v;
    try { var a = JSON.parse(v); return Object.prototype.toString.call(a) === '[object Array]' ? a : []; } catch (e) { return []; }
  }
  function hqVideoHTML(myIdx, val) {
    var vids = hqVidParse(val);
    var chips = vids.map(function (x, i) {
      return '<span class="hq-vid-chip">' + esc(x.n || x) + ' <i data-vid-rm="' + myIdx + '" data-vid-i="' + i + '">×</i></span>';
    }).join('');
    return '<div class="hq-vid" data-hf="hf' + myIdx + '">' +
        '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
        '<label class="hq-vid-btn"><input type="file" id="hf' + myIdx + '_file" class="hq-vid-file" accept="video/*" multiple>' +
        '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></svg>' +
        '<span>点击上传视频</span></label><span class="hq-vid-count">' + vids.length + ' / 10 个</span>' +
        '<div class="hq-vid-chips">' + (chips || '<span class="hq-vid-empty">未上传视频</span>') + '</div>' +
      '</div>';
  }
  /* 富文本框：contenteditable + 简易工具栏，HTML 存入隐藏 input */
  function hqRichHTML(myIdx, val) {
    var cmds = [['b', 'B', '加粗'], ['i', 'I', '斜体'], ['u', 'U', '下划线'],
      ['insertUnorderedList', '• 列表', '项目符号'], ['insertOrderedList', '1. 列表', '编号']];
    var bar = cmds.map(function (c) {
      return '<button type="button" class="hq-rich-cmd" data-cmd="' + c[0] + '" data-for="hf' + myIdx + '" title="' + c[2] + '">' + c[1] + '</button>';
    }).join('');
    return '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
      '<div class="hq-rich"><div class="hq-rich-bar">' + bar + '</div>' +
        '<div class="hq-rich-editor" id="hf' + myIdx + '_editor" contenteditable="true" data-for="hf' + myIdx + '">' + (val || '') + '</div></div>';
  }
  /* 可售时间：全时段 / 自定义（周一至周日复选 + 多个时段），JSON 存隐藏 input */
  function hqSaleTimeHTML(myIdx, val) {
    var mode = 'all', days = [1, 2, 3, 4, 5, 6, 7], slots = [{ s: '', e: '' }];
    try {
      var o = JSON.parse(val || '');
      if (o && typeof o === 'object') {
        mode = o.mode === 'custom' ? 'custom' : 'all';
        if (o.days && o.days.length) days = o.days;
        if (o.slots && o.slots.length) slots = o.slots;
      }
    } catch (e) { }
    var dayNames = ['一', '二', '三', '四', '五', '六', '日'];
    var dayBoxes = dayNames.map(function (d, i) {
      var n = i + 1;
      return '<label class="hq-stime-day"><input type="checkbox" class="hq-stime-daycb" value="' + n + '"' + (days.indexOf(n) >= 0 ? ' checked' : '') + '> 周' + d + '</label>';
    }).join('');
    var slotRows = slots.map(function (sl, i) {
      return '<div class="hq-stime-slot"><input type="time" class="hq-stime-s" value="' + esc(sl.s || '') + '"><span>→</span>' +
        '<input type="time" class="hq-stime-e" value="' + esc(sl.e || '') + '">' +
        '<button type="button" class="hq-stime-slot-del" data-i="' + i + '">×</button></div>';
    }).join('');
    return '<div class="hq-stime" data-hf="hf' + myIdx + '">' +
        '<input type="hidden" id="hf' + myIdx + '" value="' + esc(val || '') + '">' +
        '<div class="hq-stime-modes"><label><input type="radio" name="stime' + myIdx + '" class="hq-stime-mode" value="all"' + (mode === 'all' ? ' checked' : '') + '> 全时段售卖</label>' +
        '<label><input type="radio" name="stime' + myIdx + '" class="hq-stime-mode" value="custom"' + (mode === 'custom' ? ' checked' : '') + '> 自定义时段</label></div>' +
        '<div class="hq-stime-custom"' + (mode === 'custom' ? '' : ' style="display:none"') + '>' +
          '<div class="hq-stime-days">' + dayBoxes + '</div>' +
          '<div class="hq-stime-slots">' + slotRows + '</div>' +
          '<button type="button" class="btn-mini hq-stime-add">＋ 添加时段</button>' +
        '</div></div>';
  }
  function hqStimeSync(wrap) {
    if (!wrap) return;
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    if (!hid) return;
    var modeEl = wrap.querySelector('.hq-stime-mode:checked');
    var days = [];
    [].slice.call(wrap.querySelectorAll('.hq-stime-daycb')).forEach(function (cb) { if (cb.checked) days.push(Number(cb.value)); });
    var slots = [];
    [].slice.call(wrap.querySelectorAll('.hq-stime-slot')).forEach(function (row) {
      var s = row.querySelector('.hq-stime-s'), e = row.querySelector('.hq-stime-e');
      slots.push({ s: s ? s.value : '', e: e ? e.value : '' });
    });
    hid.value = JSON.stringify({ mode: modeEl ? modeEl.value : 'all', days: days, slots: slots });
  }
  /* 美团闪购「售卖规则」：发货模式 / 可售时间（营业全时段 / 周期性 / 指定时间），整组 JSON 存隐藏 input */
  function hqRuleDefaults() {
    return {
      delivery: '现货直发', saleMode: '营业全时段可售',
      presale: { start: '', end: '', deliverStart: '', deliverEnd: '', preheat: false },
      cycle: { days: ['每天', '周一', '周二', '周三', '周四', '周五', '周六', '周日'], slots: [{ s: '', e: '' }] },
      specified: { mode: '指定时间点开售', time: '', start: '', end: '', preheat: false }
    };
  }
  function hqRuleParse(val) {
    var d = hqRuleDefaults();
    try {
      var o = JSON.parse(val || '');
      if (o && typeof o === 'object') {
        if (o.delivery) d.delivery = o.delivery;
        if (o.saleMode) d.saleMode = o.saleMode;
        ['presale', 'cycle', 'specified'].forEach(function (k) {
          if (o[k] && typeof o[k] === 'object') Object.keys(o[k]).forEach(function (kk) { d[k][kk] = o[k][kk]; });
        });
      }
    } catch (e) { }
    if (!d.cycle.slots || !d.cycle.slots.length) d.cycle.slots = [{ s: '', e: '' }];
    if (!d.cycle.days || !d.cycle.days.length) d.cycle.days = hqRuleDefaults().cycle.days;
    return d;
  }
  function hqRuleSetPath(o, p, v) {
    var a = String(p).split('.'), t = o;
    for (var i = 0; i < a.length - 1; i++) { if (!t[a[i]] || typeof t[a[i]] !== 'object') t[a[i]] = {}; t = t[a[i]]; }
    t[a[a.length - 1]] = v;
  }
  function hqRuleSlotsHTML(slots) {
    return (slots || []).map(function (sl) {
      return '<div class="hq-rule-slot"><input type="time" class="hq-rule-time hq-rule-s" value="' + esc(sl.s || '') + '">' +
        '<span class="hq-rule-dash">-</span><input type="time" class="hq-rule-time hq-rule-e" value="' + esc(sl.e || '') + '">' +
        '<button type="button" class="hq-rule-slot-del" title="删除时间段">×</button></div>';
    }).join('');
  }
  function hqRuleHTML(myIdx, val) {
    var st = hqRuleParse(val);
    function radio(k, v, cls) {
      cls = cls || 'hq-rule-radio';
      return '<label class="hq-rule-opt"><input type="radio" class="' + cls + '" data-k="' + k + '" name="rule' + myIdx + k + '" value="' + esc(v) + '"' +
        (st[k] === v ? ' checked' : '') + '><span>' + esc(v) + '</span></label>';
    }
    function timeInput(p, v, ph) {
      return '<input type="time" class="hq-rule-time" data-p="' + p + '" value="' + esc(v || '') + '"' + (ph ? ' placeholder="' + esc(ph) + '"' : '') + '>';
    }
    var days = ['每天', '周一', '周二', '周三', '周四', '周五', '周六', '周日'].map(function (d) {
      return '<label class="hq-rule-day"><input type="checkbox" class="hq-rule-daycb" value="' + d + '"' +
        (st.cycle.days.indexOf(d) >= 0 ? ' checked' : '') + '><span>' + d + '</span></label>';
    }).join('');
    var specMode = function (v) {
      return '<label class="hq-rule-opt"><input type="radio" class="hq-rule-spec-radio" data-p="specified.mode" name="rule' + myIdx + 'spec" value="' + esc(v) + '"' +
        (st.specified.mode === v ? ' checked' : '') + '><span>' + esc(v) + '</span></label>';
    };
    var toggle = function (p, on) {
      return '<label class="hq-rule-toggle"><input type="checkbox" class="hq-rule-preheat" data-p="' + p + '"' + (on ? ' checked' : '') + '><span class="hq-rule-switch"></span>开售前预热</label>';
    };
    return '<div class="hq-rule" data-hf="hf' + myIdx + '">' +
      '<input type="hidden" id="hf' + myIdx + '" value="' + esc(JSON.stringify(st)) + '">' +
      '<div class="hq-rule-row"><span class="hq-rule-l">发货模式</span><div class="hq-rule-opts">' + radio('delivery', '现货直发') + radio('delivery', '预售') + '</div>' +
        '<span class="hq-rule-help" title="预售商品需设置预售时间与配送时间">?</span><a href="#" class="hq-rule-link" data-act="hq-rule-demo">顾客端效果</a></div>' +
      '<div class="hq-rule-panel" data-panel="presale"' + (st.delivery === '预售' ? '' : ' style="display:none"') + '>' +
        '<div class="hq-rule-sub"><span class="hq-rule-sl">预售时间 <b>*</b></span>' + timeInput('presale.start', st.presale.start) +
          '<span class="hq-rule-dash">-</span>' + timeInput('presale.end', st.presale.end) +
          '<span class="hq-rule-note">预售期间，商品会在顾客端展示，顾客可下单。</span></div>' +
        '<div class="hq-rule-sub"><span class="hq-rule-sl">配送时间 <b>*</b></span>' + timeInput('presale.deliverStart', st.presale.deliverStart) +
          '<span class="hq-rule-dash">-</span>' + timeInput('presale.deliverEnd', st.presale.deliverEnd) +
          '<span class="hq-rule-note">顾客下单后，可在「配送时间」内收到预售商品。</span></div>' +
        '<div class="hq-rule-sub">' + toggle('presale.preheat', !!st.presale.preheat) + '<a href="#" class="hq-rule-link" data-act="hq-rule-demo">顾客端效果</a></div>' +
      '</div>' +
      '<div class="hq-rule-row"><span class="hq-rule-l">可售时间</span><div class="hq-rule-opts">' +
        radio('saleMode', '营业全时段可售') + radio('saleMode', '周期性可售') + radio('saleMode', '指定时间可售') + '</div>' +
        '<span class="hq-rule-help" title="按营业时段、周期时段或指定时间售卖">?</span></div>' +
      '<div class="hq-rule-panel" data-panel="cycle"' + (st.saleMode === '周期性可售' ? '' : ' style="display:none"') + '>' +
        '<div class="hq-rule-days">' + days + '</div>' +
        '<div class="hq-rule-slots">' + hqRuleSlotsHTML(st.cycle.slots) + '</div>' +
        '<button type="button" class="btn-mini hq-rule-slot-add">＋ 添加</button>' +
      '</div>' +
      '<div class="hq-rule-panel" data-panel="specified"' + (st.saleMode === '指定时间可售' ? '' : ' style="display:none"') + '>' +
        '<div class="hq-rule-sub"><span class="hq-rule-sl">可售方式</span><div class="hq-rule-opts">' + specMode('指定时间点开售') + specMode('指定时间段售卖') + '</div></div>' +
        '<div class="hq-rule-sub" data-spec-panel="point"' + (st.specified.mode === '指定时间点开售' ? '' : ' style="display:none"') + '>' +
          '<span class="hq-rule-sl">可售时间</span>' + timeInput('specified.time', st.specified.time, '请选择时间') + '</div>' +
        '<div class="hq-rule-sub" data-spec-panel="range"' + (st.specified.mode === '指定时间段售卖' ? '' : ' style="display:none"') + '>' +
          '<span class="hq-rule-sl">可售时间</span>' + timeInput('specified.start', st.specified.start) +
          '<span class="hq-rule-dash">-</span>' + timeInput('specified.end', st.specified.end) + '</div>' +
        '<div class="hq-rule-sub">' + toggle('specified.preheat', !!st.specified.preheat) + '<a href="#" class="hq-rule-link" data-act="hq-rule-demo">顾客端效果</a></div>' +
      '</div>' +
      '<div class="hq-rule-error" style="display:none"><b>必填错误</b><span></span></div>' +
    '</div>';
  }
  function hqRuleSync(wrap) {
    if (!wrap) return null;
    var hid = document.getElementById(wrap.getAttribute('data-hf'));
    var st = hqRuleParse(hid ? hid.value : '');
    ['delivery', 'saleMode'].forEach(function (k) {
      var el = wrap.querySelector('.hq-rule-radio[data-k="' + k + '"]:checked');
      if (el) st[k] = el.value;
    });
    [].slice.call(wrap.querySelectorAll('[data-p]')).forEach(function (el) {
      if (el.type === 'radio' && !el.checked) return;
      hqRuleSetPath(st, el.getAttribute('data-p'), el.type === 'checkbox' ? el.checked : el.value);
    });
    st.cycle.days = [].slice.call(wrap.querySelectorAll('.hq-rule-daycb')).map(function (el) { return el.checked ? el.value : ''; }).filter(Boolean);
    st.cycle.slots = [].slice.call(wrap.querySelectorAll('.hq-rule-slot')).map(function (row) {
      var a = row.querySelector('.hq-rule-s'), b = row.querySelector('.hq-rule-e');
      return { s: a ? a.value : '', e: b ? b.value : '' };
    });
    if (hid) hid.value = JSON.stringify(st);
    var ps = wrap.querySelector('[data-panel="presale"]'), cy = wrap.querySelector('[data-panel="cycle"]'), sp = wrap.querySelector('[data-panel="specified"]');
    if (ps) ps.style.display = st.delivery === '预售' ? '' : 'none';
    if (cy) cy.style.display = st.saleMode === '周期性可售' ? '' : 'none';
    if (sp) sp.style.display = st.saleMode === '指定时间可售' ? '' : 'none';
    var pt = wrap.querySelector('[data-spec-panel="point"]'), pr = wrap.querySelector('[data-spec-panel="range"]');
    if (pt) pt.style.display = st.specified.mode === '指定时间点开售' ? '' : 'none';
    if (pr) pr.style.display = st.specified.mode === '指定时间段售卖' ? '' : 'none';
    var errBox = wrap.querySelector('.hq-rule-error');
    if (errBox) errBox.style.display = 'none';
    return st;
  }
  function hqRuleValidate(wrap) {
    var st = hqRuleSync(wrap);
    if (!st) return '';
    var errs = [];
    if (st.delivery === '预售') {
      if (!st.presale.start || !st.presale.end) errs.push('预售时间不能为空');
      if (!st.presale.deliverStart || !st.presale.deliverEnd) errs.push('配送时间不能为空');
    }
    if (st.saleMode === '周期性可售') {
      if (!st.cycle.slots.length || st.cycle.slots.some(function (x) { return !x.s || !x.e; })) errs.push('至少设置一个时间段');
    }
    if (st.saleMode === '指定时间可售') {
      if (st.specified.mode === '指定时间段售卖') {
        if (!st.specified.start || !st.specified.end) errs.push('请选择售卖时间段');
      } else if (!st.specified.time) errs.push('请选择开始售卖时间!');
    }
    var box = wrap.querySelector('.hq-rule-error'), msg = errs.join('，');
    if (box) { box.style.display = msg ? '' : 'none'; var sp = box.querySelector('span'); if (sp) sp.textContent = msg; }
    return msg;
  }
  function hqUniFlat(plat) {
    var out = [];
    hqFormGroups(plat).forEach(function (g) { g.fields.forEach(function (f) { out.push(f); }); });
    return out;
  }

  /* ---------- 本地改动存储 ---------- */
  /* v2.6.0 及以前：美团 / 淘宝的本地改动写的是平台原生列；v2.6.1 起数据统一为京东列。
     这里把旧本地改动补齐为统一列，避免升级后演示改动丢失（不改动原始 localStorage 内容）。 */
  var HQ_LEGACY_MAP = {
    '美团闪购': {
      'sku_id': '商品编码', 'app_spu_code': 'sku编码', '店内码/货号': '商家sku',
      '条形码(upc/ean等)': 'UPC编码', '规格名称': '销售属性', '商品类目名称': '商品类目',
      '总部价格': '商家价格', '起购数': '限购数量', '毛重': '重量（kg）',
      '发货模式': '运输属性', '商品卖点': '京东APP商品卖点', '文字详情': '商品广告词',
      '无理由退货': '无理由退货标签', '商品图片': '商品图片', '上架占比': '上架占比',
      '商品关联的门店数量': '关联门店数(仅门店建品类型商家展示数据)'
    },
    '淘宝闪购': {
      '商品条形码': '商品编码', '规格自定义ID': 'sku编码', '商品自定义ID': '商家sku',
      '规格': '销售属性', '简介描述': '京东APP商品卖点', '商品属性': '商品广告词',
      '售价': '商家价格', '商品最低起购量': '限购数量', '重量': '重量（kg）',
      '关联门店数': '关联门店数(仅门店建品类型商家展示数据)', '图片数量': '图片数量',
      '后台三级类目名称': '商品类目'
    }
  };
  function hqLegacyFix(rec, plat) {
    if (!rec || plat === '京东秒送') return rec;
    var mp = HQ_LEGACY_MAP[plat] || {}, out = {}, k;
    for (k in rec) out[k] = rec[k];
    Object.keys(mp).forEach(function (from) {
      if (out[from] != null && out[mp[from]] == null) out[mp[from]] = out[from];
    });
    if (plat === '美团闪购' && !out['商品状态'] && out['上架占比']) {
      var p = hqN(out['上架占比']);
      if (p != null) out['商品状态'] = p > 0 ? '上架' : '下架';
    }
    return out;
  }
  function hqStoreLoad() {
    if (HQ_STORE) return HQ_STORE;
    HQ_STORE = { add: {}, edit: {}, del: {} };
    try {
      var raw = localStorage.getItem(HQ_LS);
      if (raw) {
        var o = JSON.parse(raw);
        if (o && typeof o === 'object') {
          HQ_STORE.add = o.add || {};
          HQ_STORE.edit = o.edit || {};
          HQ_STORE.del = o.del || {};
        }
      }
    } catch (e) { }
    return HQ_STORE;
  }
  function hqStoreSave() {
    try {
      localStorage.setItem(HQ_LS, JSON.stringify(HQ_STORE));
    } catch (e) {
      toast('本地存储空间不足，改动仅在本次会话内生效', true);
    }
  }

  /* ---------- 数据装配：导入数据 + 本地新增 / 编辑 / 删除 ---------- */
  function hqBuildAll() {
    HQ_RECS = {}; HQ_IDX = {};
    var st = hqStoreLoad();
    var src = (window.HQ_DATA && window.HQ_DATA.platforms) || {};
    Object.keys(HQ_SCHEMA).forEach(function (plat) {
      var sc = HQ_SCHEMA[plat], d = src[plat] || { cols: [], rows: [] }, list = [];
      d.rows.forEach(function (arr) {
        var o = { _plat: plat };
        for (var j = 0; j < d.cols.length; j++) o[d.cols[j]] = arr[j] == null ? '' : String(arr[j]);
        var key = String(o[sc.idKey] || '').trim();
        if (!key) return;
        o._id = plat + '|' + key;
        list.push(o);
      });
      (st.add[plat] || []).forEach(function (o) { list.push(hqLegacyFix(o, plat)); });
      list = list.map(function (o) {
        var e = st.edit[o._id];
        if (!e) return o;
        var m = {}, k;
        for (k in o) m[k] = o[k];
        e = hqLegacyFix(e, plat);
        for (k in e) m[k] = e[k];
        return m;
      });
      list = list.filter(function (o) { return !st.del[o._id]; });
      HQ_RECS[plat] = list;
      list.forEach(function (o) { HQ_IDX[o._id] = o; });
    });
  }

  function hqBase(plat) { return HQ_RECS[plat] || []; }

  /* 角色平台范围：范围为空 = 全部平台，否则只保留范围内的平台页签 */
  function hqPlats() {
    var sc = scopeList();
    var out = Object.keys(HQ_SCHEMA).filter(function (p) { return !sc.length || sc.indexOf(p) >= 0; });
    return out.length ? out : Object.keys(HQ_SCHEMA).slice(0, 1);
  }

  function hqOptions(plat, def) {
    if (def.o === 'yn') return ['是', '否'];
    if (def.o && Object.prototype.toString.call(def.o) === '[object Array]') return def.o.slice();
    var seen = {}, out = [], dep = def.dep;
    hqBase(plat).forEach(function (r) {
      if (dep && HQ.f[dep.k] && String(r[dep.key] || '') !== HQ.f[dep.k]) return;
      var v = def.of ? r[def.of] : (def.get ? def.get(r) : '');
      v = String(v == null ? '' : v).trim();
      if (!v) return;
      if (seen[v]) { seen[v]++; return; }
      seen[v] = 1; out.push(v);
    });
    out.sort(function (a, b) { return seen[b] - seen[a] || String(a).localeCompare(String(b), 'zh'); });
    return out;
  }

  function hqFilteredList() {
    var sc = HQ_SCHEMA[HQ.plat], f = HQ.f, q = hqNorm((HQ.q || '').trim());
    return hqBase(HQ.plat).filter(function (r) {
      if (q) {
        var hay = sc.searchKeys.map(function (k) { return r[k] || ''; }).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      for (var i = 0; i < sc.filters.length; i++) {
        var fd = sc.filters[i], v = f[fd.k];
        if (v == null || v === '') continue;
        if (fd.t === 'sel') {
          if (String(fd.get(r) || '') !== String(v)) return false;
        } else if (fd.t === 'range') {
          var n = fd.get(r);
          if (n == null) return false;
          if ((v.min !== '' && v.min != null && n < Number(v.min)) || (v.max !== '' && v.max != null && n > Number(v.max))) return false;
        } else if (fd.t === 'date') {
          var d = fd.get(r);
          if (!d) return false;
          if ((v.from && d < v.from) || (v.to && d > v.to)) return false;
        }
      }
      return true;
    });
  }

  function hqSortedList(list) {
    var s = HQ.sort;
    if (!s.k) return list;
    var col = null;
    HQ_SCHEMA[HQ.plat].cols.forEach(function (c) { if (c.k === s.k) col = c; });
    if (!col) return list;
    var dim = col.t === 'price' || col.t === 'num' || col.t === 'pct' || col.t === 'mstatus';
    var val = function (r) {
      if (col.t === 'mstatus') return hqN(r['上架占比']);
      if (dim) { var n = hqN(r[col.k]); return n == null ? -Infinity : n; }
      if (col.t === 'date') return hqDay(r[col.k]) || '';
      return String(r[col.k] == null ? '' : r[col.k]);
    };
    return list.slice().sort(function (a, b) {
      var x = val(a), y = val(b);
      if (x === y) return 0;
      if (typeof x === 'number' && typeof y === 'number') return (x - y) * s.dir;
      return String(x).localeCompare(String(y), 'zh') * s.dir;
    });
  }

  /* ---------- 列表单元格 ---------- */
  function hqStatusPill(r) {
    var sc = HQ_SCHEMA[HQ.plat];
    var val = sc.statusKey ? r[sc.statusKey] : '';
    if (sc.statusKey === '' || !val) {
      var p = hqN(r['上架占比']);
      if (p == null) return '<span class="hq-st off">未知</span>';
      if (p >= 99.95) return '<span class="hq-st on">上架</span>';
      if (p <= 0) return '<span class="hq-st off">下架</span>';
      return '<span class="hq-st part">部分上架</span>';
    }
    return '<span class="hq-st ' + (val === '上架' ? 'on' : 'off') + '">' + esc(val) + '</span>';
  }

  function hqCell(col, r) {
    var sc = HQ_SCHEMA[HQ.plat];
    var v = r[col.k];
    if (col.t === 'name') {
      var subs = (col.sub || []).map(function (k) {
        var sv = String(r[k] || '').trim();
        if (!sv) return '';
        return (col.subMap && col.subMap[k] ? col.subMap[k] + '：' : '') + sv;
      }).filter(Boolean);
      return '<div class="hq-name"><span class="cell-main" title="' + esc(r[sc.nameKey]) + '">' + esc(r[sc.nameKey] || '（未命名）') + '</span>' +
        '<span class="cell-sub mono">' + esc(subs.join(' · ') || '—') + '</span></div>' +
        (r['商品类目'] === '信息公告' ? '<span class="hq-tag-notice">信息公告</span>' : '');
    }
    if (col.t === 'path') {
      var ps = hqParts(v, col.sep);
      return ps.length ? '<span class="hq-path">' + ps.map(function (x) { return esc(x); }).join('<i>/</i>') + '</span>' : '—';
    }
    if (col.t === 'tcat') {
      var cs = ['后台一级类目名称', '后台二级类目名称', '后台三级类目名称'].map(function (k) { return String(r[k] || '').trim(); }).filter(Boolean);
      return cs.length ? '<span class="hq-path">' + cs.map(function (x) { return esc(x); }).join('<i>/</i>') + '</span>' : '—';
    }
    if (col.t === 'tags') {
      var ts = hqTags(v);
      if (!ts.length) return '—';
      return '<span class="hq-tags">' + ts.slice(0, 2).map(function (x) { return '<i>' + esc(x) + '</i>'; }).join('') +
        (ts.length > 2 ? '<i class="more">+' + (ts.length - 2) + '</i>' : '') + '</span>';
    }
    if (col.t === 'price') {
      var p = hqN(v);
      return p == null ? '—' : '<span class="hq-price">¥' + p.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + '</span>';
    }
    if (col.t === 'num') {
      var n = hqN(v);
      return n == null ? '—' : nf(n);
    }
    if (col.t === 'pct') return v ? esc(v) : '—';
    if (col.t === 'status' || col.t === 'mstatus') return hqStatusPill(r);
    if (col.t === 'stores') {
      var on = hqN(v), tot = hqN(r[col.pair]);
      if (on == null && tot == null) return '—';
      return nf(on || 0) + '<span class="hq-slash">/</span>' + nf(tot || 0);
    }
    if (col.t === 'date') return v ? '<span class="hq-date">' + esc(hqShort(v)) + '</span>' : '—';
    if (col.t === 'act') {
      var canEdit = can('hq_products', 'edit');
      var st = sc.statusKey ? String(r[sc.statusKey] || '') : '';
      var h = '<span class="hq-acts">';
      if (canEdit) {
        h += '<button class="hq-mini" data-act="hq-edit" data-id="' + esc(r._id) + '">编辑</button>';
        if (sc.statusKey) h += '<button class="hq-mini" data-act="hq-status" data-id="' + esc(r._id) + '">' + (st === '上架' ? '下架' : '上架') + '</button>';
        h += '<button class="hq-mini danger" data-act="hq-del" data-id="' + esc(r._id) + '">删除</button>';
      } else {
        h += '<span class="hq-muted">只读</span>';
      }
      return h + '</span>';
    }
    return v ? esc(v) : '—';
  }

  function hqFilterCtrl(fd) {
    var val = HQ.f[fd.k];
    if (fd.t === 'sel') {
      var opts = hqOptions(HQ.plat, fd);
      return '<label class="hq-f"><span>' + esc(fd.l) + '</span><select data-act="hq-filter" data-k="' + esc(fd.k) + '">' +
        '<option value="">全部</option>' + opts.map(function (o) {
          return '<option' + (String(val) === String(o) ? ' selected' : '') + '>' + esc(o) + '</option>';
        }).join('') + '</select></label>';
    }
    var o = val || {};
    if (fd.t === 'range') {
      return '<div class="hq-f hq-f-range"><span>' + esc(fd.l) + '</span>' +
        '<input type="number" step="any" data-act="hq-range" data-k="' + esc(fd.k) + '" data-p="min" value="' + esc(o.min || '') + '" placeholder="最小">' +
        '<i>~</i><input type="number" step="any" data-act="hq-range" data-k="' + esc(fd.k) + '" data-p="max" value="' + esc(o.max || '') + '" placeholder="最大"></div>';
    }
    return '<div class="hq-f hq-f-range"><span>' + esc(fd.l) + '</span>' +
      '<input type="date" data-act="hq-range" data-k="' + esc(fd.k) + '" data-p="from" value="' + esc(o.from || '') + '">' +
      '<i>~</i><input type="date" data-act="hq-range" data-k="' + esc(fd.k) + '" data-p="to" value="' + esc(o.to || '') + '"></div>';
  }

  function hqTabsHTML() {
    return '<div class="hq-tabs">' + hqPlats().map(function (p) {
      return '<button class="hq-tab' + (HQ.plat === p ? ' on' : '') + '" data-act="hq-plat" data-k="' + esc(p) + '">' +
        '<span>' + esc(p) + '</span><b>' + nf(hqBase(p).length) + '</b></button>';
    }).join('') + '</div>';
  }

  function hqFilterHTML() {
    var sc = HQ_SCHEMA[HQ.plat];
    var quick = sc.filters.filter(function (f) { return !f.more; });
    var more = sc.filters.filter(function (f) { return f.more; });
    var h = '<div class="hq-filter"><div class="hq-frow">' +
      '<label class="hq-f hq-f-kw"><span>关键词</span><input id="hqKw" type="text" autocomplete="off" placeholder="' +
      esc(sc.kwHint) + '" value="' + esc(HQ.q) + '"></label>' +
      quick.map(hqFilterCtrl).join('') +
      '</div>';
    if (more.length) {
      h += '<div class="hq-frow hq-frow-more"' + (HQ.more ? '' : ' style="display:none"') + '>' + more.map(hqFilterCtrl).join('') + '</div>';
      h += '<div class="hq-fbar"><span class="hq-fcount">' + nf(hqFilteredList().length) + ' / ' + nf(hqBase(HQ.plat).length) + ' 条</span>' +
        '<button class="link-btn" data-act="hq-more">' + (HQ.more ? '收起更多筛选' : '更多筛选') + '</button>' +
        '<button class="hq-mini" data-act="hq-reset">重置条件</button></div>';
    }
    return h + '</div>';
  }

  function hqTableHTML() {
    var sc = HQ_SCHEMA[HQ.plat];
    var all = hqFilteredList();
    var list = hqSortedList(all);
    var per = 20;
    var pages = Math.max(1, Math.ceil(list.length / per));
    if (HQ.page > pages) HQ.page = pages;
    var slice = list.slice((HQ.page - 1) * per, HQ.page * per);

    var head = sc.cols.map(function (c) {
      var sortable = c.t === 'price' || c.t === 'num' || c.t === 'pct' || c.t === 'date' || c.t === 'mstatus';
      if (!sortable) return '<th>' + esc(c.l) + '</th>';
      var on = HQ.sort.k === c.k;
      return '<th class="hq-th' + (c.t === 'price' || c.t === 'num' ? ' num' : '') + (on ? ' on' : '') + '" data-act="hq-sort" data-k="' + esc(c.k) + '">' +
        esc(c.l) + '<i class="hq-sarrow">' + (on ? (HQ.sort.dir > 0 ? '↑' : '↓') : '↕') + '</i></th>';
    }).join('');

    var body;
    if (!slice.length) {
      body = '<tr><td colspan="' + sc.cols.length + '"><div class="hq-empty">没有符合条件的数据<br><span>可调整关键词、筛选条件或切换平台</span></div></td></tr>';
    } else {
      body = slice.map(function (r) {
        return '<tr>' + sc.cols.map(function (c) {
          var cls = (c.t === 'price' || c.t === 'num') ? ' class="num"' : '';
          return '<td' + cls + '>' + hqCell(c, r) + '</td>';
        }).join('') + '</tr>';
      }).join('');
    }

    return '<div class="table-wrap"><table class="tbl-hq2"><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table></div>' +
      pager(list.length, HQ.page, per, 'hq-page');
  }

  function pageHqProducts() {
    hqBuildAll();
    var plats = hqPlats();
    if (plats.indexOf(HQ.plat) < 0) HQ.plat = plats[0];
    var sc = HQ_SCHEMA[HQ.plat];
    var total = plats.reduce(function (a, p) { return a + hqBase(p).length; }, 0);

    var html = '<div class="page-head"><div><h1>总部商品库</h1><p>三平台总部商品导出数据（统一为京东秒送字段口径）· 共 ' + nf(total) + ' 条 · ' +
      plats.map(function (p) { return p + ' ' + nf(hqBase(p).length); }).join(' · ') +
      ' · 导入于 ' + ((window.HQ_DATA && window.HQ_DATA.updatedAt) || '—') + '</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="hq-new">＋ 新增商品</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>数据源：<b>' + esc(sc.file) + '</b>（' + esc(sc.sheet) + '）· 三平台商品数据、关键词、查询项与列表列<b>全部统一为京东秒送口径</b>；在京东秒送 / 美团闪购页签新增商品时，表单顶部选择<b>主体</b>（来自「系统管理 → 主体管理」，同一渠道可挂多个账号），不再选择平台；淘宝新增时仍可在表单顶部切换<b>所属平台</b>（保留跨平台草稿切换）。京东秒送新增表单按真实「快速创建商品」页四大区块组织（基本信息 / 销售信息 / 商品详情 / 更多设置），美团闪购新增表单参照京东四大区块重组（含图片上传 / 销售属性 / SKU 表格 / 视频 / 售卖规则 / 售后保障），淘宝为共用字段 + 平台特有字段；「商品类目」为三级级联下拉、「品牌」为单选下拉、「店内分类」为二级多选，选项取自现有商品数据并补充模拟数据；「商品图片」改为图片上传控件（点击选择本地图片、最多 10 张、支持预览与删除，保存后自动标记「有」）；商品编码明确标注为 <b>SPU编码</b>（对应统一列「商品编码」，主键）、sku编码明确标注为 <b>SKU编码</b>，列表商品名称下方按「SPU编码：… · SKU编码：…」展示，搜索关键词同步兼容；「无理由退货」按所属平台展示枚举下拉（京东 5 项 / 美团 2 项 / 淘宝 2 项）。' +
      '美团 / 淘宝原生导出字段已在导入时映射为京东 36 列（保留各平台自身数据值），原生字段清单可在数据中追溯。' +
      '京东字段体系无「库存 / 重量单位 / 货架号 / 可售时间」等原始列，相关平台字段以本地扩展值保存，不写入统一数据列。改动仅写入本地演示数据，不回传平台。</div></div>';

    html += hqTabsHTML() + hqFilterHTML();
    html += '<div class="card hq-listcard"><div id="hqList">' + hqTableHTML() + '</div></div>';
    return html;
  }

  /* ---------- 新增 / 编辑表单 ---------- */
  function hqUniVal(rec, f, plat) {
    var col = f.map && f.map[plat];
    if (!col) return '';
    return rec[col] == null ? '' : String(rec[col]);
  }

  /* 收集当前表单已填内容（按字段 key 保存，切换平台后回填） */
  function hqFormCollectDraft() {
    if (!HQ_FORM || !HQ_FORM.isNew) return;
    var d = {};
    HQ_FORM.list.forEach(function (f, i) {
      if (f.t === 'ro') return;
      var el = document.getElementById('hf' + i);
      if (f.t === 'skutable' && el) {
        var sw = el.closest ? el.closest('.hqsku') : null;
        hqStSync(sw);
        /* 把第一行价格/毛重等映射为通用字段草稿 key，跨平台切换后可回填 */
        var srows = hqStRead(sw), sr0 = srows[0] || {};
        ['price', 'weight', 'sku', 'upc', 'short'].forEach(function (sk) { if (sr0[sk] != null) d[sk] = sr0[sk]; });
      } else if (f.t === 'saletime' && el) {
        var tw = el.closest ? el.closest('.hq-stime') : null;
        hqStimeSync(tw);
      } else if (f.t === 'rich') {
        var re = document.getElementById('hf' + i + '_editor');
        if (re && el) el.value = re.innerHTML;
      }
      if (el) d[f.k] = el.value;
      if (f.t === 'image') {
        var fe = document.getElementById('hf' + i + '_f');
        d[f.k + '__files'] = fe ? fe.value : '';
      }
    });
    HQ.formDraft = d;
  }

  function hqFormModal(id) {
    var rec = id ? HQ_IDX[id] : null;
    var isNew = !rec;
    var plat = isNew ? (HQ.formPlat || HQ.plat) : (rec._plat || HQ.plat);
    var plats = hqPlats();
    if (isNew && plats.indexOf(plat) < 0) { plat = plats[0]; }
    if (isNew) HQ.formPlat = plat;
    var sc = HQ_SCHEMA[plat];
    if (!rec) {
      rec = { _plat: plat };
      hqUniFlat(plat).forEach(function (f) {
        var col = f.map && f.map[plat];
        if (col) rec[col] = '';
      });
      /* 新增时给系统只读字段与状态默认值 */
      var t = hqNow(), w = hqWho();
      hqUniFlat(plat).forEach(function (f) {
        var col = f.map && f.map[plat];
        if (!col) return;
        if (f.k === 'createdAt' || f.k === 'updatedAt') rec[col] = t;
        if (f.k === 'creator') rec[col] = w;
      });
      /* 商品图片改为上传控件：新建时不预置「无」，必须上传后才可提交 */
      if (f0('image') && f0('image').map[plat]) rec[f0('image').map[plat]] = '';
      if (sc.statusKey && sc.statusOpts && sc.statusKey === (f0('status') && f0('status').map[plat])) rec[sc.statusKey] = sc.statusOpts[0];
      /* 切换平台后回填已填内容 */
      hqUniFlat(plat).forEach(function (f) {
        var col = f.map && f.map[plat];
        if (col && HQ.formDraft[f.k] != null && f.t !== 'ro') rec[col] = HQ.formDraft[f.k];
      });
      /* 草稿中的价格/毛重回填到 SKU 表格第一行（京东/美团表单价格由 SKU 表格承载） */
      var skuF = null;
      hqUniFlat(plat).forEach(function (f) { if (f.t === 'skutable' && f.map && f.map[plat]) skuF = f; });
      if (skuF && skuF.map[plat] && (HQ.formDraft.price != null || HQ.formDraft.weight != null)) {
        var sk = skuF.map[plat], srows = [];
        try { srows = JSON.parse(rec[sk] || '[]') || []; } catch (e) { srows = []; }
        if (!srows.length) srows = [{}];
        if (HQ.formDraft.price != null) srows[0].price = HQ.formDraft.price;
        if (HQ.formDraft.weight != null) srows[0].weight = HQ.formDraft.weight;
        rec[sk] = JSON.stringify(srows);
      }
    }

    var flat = [], i = 0;
    var idxMap = {}, preIdx = 0;
    hqFormGroups(plat).filter(function (g) { return !g.hidden && (!g.only || g.only === plat); }).forEach(function (g) {
      g.fields.forEach(function (f) { idxMap[f.k] = preIdx++; });
    });
    function f0(k) {
      var hit = null;
      hqUniFlat(plat).forEach(function (f) { if (f.k === k) hit = f; });
      return hit;
    }
    /* 京东 / 美团：表单顶部选「主体」（来自主体管理，按渠道读取）；淘宝：保留「所属平台」切换 */
    var isSubjectForm = plat === '京东秒送' || plat === '美团闪购';
    var subjOpts = isSubjectForm ? subjectOptions(plat) : [];
    if (isSubjectForm && isNew && subjOpts.indexOf(HQ.formSubject) < 0) HQ.formSubject = subjOpts[0] || '';
    var platHTML;
    if (isSubjectForm) {
      var subVal = isNew ? HQ.formSubject : (rec._x_主体 || subjOpts[0] || '');
      platHTML = '<div class="hq-form-g hq-form-plat-g"><div class="hq-form-gt">主体</div><div class="form-grid">' +
        '<div class="field full"><label>主体' + (isNew ? ' <span class="req">*</span>' : '') + '</label>' +
        (isNew
          ? (subjOpts.length
              ? '<select data-act="hq-form-subject">' + subjOpts.map(function (s) {
                  return '<option' + (s === HQ.formSubject ? ' selected' : '') + '>' + esc(s) + '</option>';
                }).join('') + '</select>'
              : '<div class="hq-ro" style="color:#b42318">暂无' + esc(plat) + '主体，请先到「系统管理 → 主体管理」添加</div>')
          : '<div class="hq-ro">' + esc(subVal || '—') + '</div>') +
        '<div class="hq-fhint">' + (isNew
          ? '已进入' + esc(plat) + '渠道，无需再选平台；同一渠道可接入多个账号主体，请选择本次商品添加到的主体'
          : '主体创建后不可修改') + '</div>' +
        '</div></div></div>';
    } else {
      platHTML = '<div class="hq-form-g hq-form-plat-g"><div class="hq-form-gt">所属平台</div><div class="form-grid">' +
        '<div class="field full"><label>所属平台' + (isNew ? ' <span class="req">*</span>' : '') + '</label>' +
        (isNew
          ? '<select data-act="hq-form-plat">' + plats.map(function (p) {
              return '<option' + (p === plat ? ' selected' : '') + '>' + esc(p) + '</option>';
            }).join('') + '</select>'
          : '<div class="hq-ro">' + esc(plat) + '</div>') +
        '<div class="hq-fhint">' + (isNew
          ? '选择商品归属平台；切换后自动加载该平台专属字段与必填项，已填内容会保留'
          : '商品已归属该平台，创建后不可修改') + '</div>' +
        '</div></div></div>';
    }

    var groupsHTML = hqFormGroups(plat).filter(function (g) { return !g.hidden && (!g.only || g.only === plat); }).map(function (g) {
      return '<div class="hq-form-g"><div class="hq-form-gt">' + esc(g.g) + '</div>' +
        (g.note ? '<div class="hq-form-gnote">' + g.note + '</div>' : '') + '<div class="form-grid">' +
        g.fields.map(function (f) {
          var myIdx = i++;
          flat.push(f);
          var col = f.map && f.map[plat];
          var val = hqUniVal(rec, f, plat);
          var filesVal = '';
          if (f.t === 'image') { var imgCol = col && col.indexOf('_x_') === 0 ? col : (col ? '_x_' + col : ''); filesVal = (isNew ? HQ.formDraft[f.k + '__files'] : (imgCol && rec[imgCol])) || ''; }
          var ro = f.t === 'ro' || (f.lock && !isNew);
          var noField = !col;
          var need = hqReq(f, plat);
          var label = '<label>' + esc(f.l) + (need && !ro && !noField ? ' <span class="req">*</span>' : '') + '</label>';
          var hint = f.hint ? '<div class="hq-fhint">' + esc(f.hint) + '</div>' : '';
          if (noField) {
            return '<div class="field' + (f.span === 2 ? ' full' : '') + '">' + label +
              '<div class="hq-ro hq-no-field">该平台无此字段</div>' +
              (f.hint ? '<div class="hq-fhint">' + esc(f.hint) + '</div>' : '') + '</div>';
          }
          if (ro) {
            var rv = val ? esc(val) : '—';
            return '<div class="field' + (f.span === 2 ? ' full' : '') + '">' + label + '<div class="hq-ro">' + rv + '</div>' + hint + '</div>';
          }
          var ctrl;
          var maxAttr = f.max ? ' maxlength="' + f.max + '" data-maxlen="' + f.max + '"' : '';
          var counter = f.max ? '<div class="hq-counter" data-for="hf' + myIdx + '">' + String(val || '').length + '/' + f.max + '</div>' : '';
          if (f.t === 'salepolicy') {
            ctrl = hqRuleHTML(myIdx, val);
          } else if (f.t === 'image') {
            ctrl = hqImgHTML(myIdx, val, filesVal, f.max);
          } else if (f.t === 'cat') {
            ctrl = hqCatHTML(myIdx, val);
          } else if (f.t === 'brand') {
            ctrl = hqBrandHTML(myIdx, val);
          } else if (f.t === 'storecat') {
            ctrl = hqStorecatHTML(myIdx, val);
          } else if (f.t === 'saleattrs') {
            ctrl = hqSaleAttrsHTML(myIdx, val, rec, plat);
          } else if (f.t === 'skutable') {
            var saF = f0('saleAttrs');
            var saVal = saF ? (hqUniVal(rec, saF, plat) || '') : '';
            var saGroups = hqSaNorm(hqSaParse(saVal));
            if (!saGroups.length) saGroups = hqSaDefaults(rec, plat);
            var skuGrp = saGroups.map(function (g, gi) { return { key: 'a' + gi, name: g.name || ('属性' + (gi + 1)) }; });
            ctrl = hqSkuTableHTML(myIdx, val, idxMap['saleAttrs'] != null ? ('hf' + idxMap['saleAttrs']) : '', skuGrp, plat);
          } else if (f.t === 'video') {
            ctrl = hqVideoHTML(myIdx, val);
          } else if (f.t === 'rich') {
            ctrl = hqRichHTML(myIdx, val);
          } else if (f.t === 'saletime') {
            ctrl = hqSaleTimeHTML(myIdx, val);
          } else if (f.t === 'sel') {
            var opts = f.oBy && f.oBy[plat] ? f.oBy[plat].slice()
              : (f.o && Object.prototype.toString.call(f.o) === '[object Array]' ? f.o.slice() : (f.o === 'yn' ? ['是', '否'] : []));
            /* 历史值不在枚举中时保留为临时选项，避免编辑保存时丢失原值 */
            if (val && opts.indexOf(val) < 0) opts.unshift(val);
            ctrl = '<select id="hf' + myIdx + '"><option value="">请选择</option>' + opts.map(function (o) {
              return '<option' + (val === o ? ' selected' : '') + '>' + esc(o) + '</option>';
            }).join('') + '</select>';
            if (plat === '美团闪购' && f.k === 'returnPolicy') ctrl += '<a href="#" class="hq-rule-link hq-rule-inline-link" data-act="hq-rule-demo">点击了解“无理由退货”服务规范</a>';
          } else if (f.t === 'radio') {
            var rOpts = f.o && Object.prototype.toString.call(f.o) === '[object Array]' ? f.o.slice() : [];
            if (val && rOpts.indexOf(val) < 0) rOpts.unshift(val);
            ctrl = hqRadioHTML(myIdx, val, rOpts);
          } else if (f.t === 'ajproduct') {
            /* 关联爱家商品：爱家数据库商品档案启用商品，下拉单选；值=商品名称，展示「名称（SKU）」 */
            var ajOpts = hqAjProductOptions();
            if (val && !ajOpts.some(function (o) { return o.v === val; })) ajOpts.unshift({ v: val, t: val });
            ctrl = '<select id="hf' + myIdx + '" class="hq-aj-sel"><option value="">请选择</option>' + ajOpts.map(function (o) {
              return '<option value="' + esc(o.v) + '"' + (val === o.v ? ' selected' : '') + '>' + esc(o.t) + '</option>';
            }).join('') + '</select>';
          } else if (f.t === 'area') {
            ctrl = '<textarea id="hf' + myIdx + '" rows="2"' + maxAttr + '>' + esc(val) + '</textarea>';
          } else if (f.t === 'num') {
            ctrl = '<input id="hf' + myIdx + '" type="number" step="0.01" value="' + esc(val) + '">';
          } else {
            ctrl = '<input id="hf' + myIdx + '" type="text" value="' + esc(val) + '"' + maxAttr + '>';
          }
          return '<div class="field' + (f.span === 2 ? ' full' : '') + '">' + label + ctrl + counter + hint + '</div>';
        }).join('') + '</div></div>';
    }).join('');

    HQ_FORM = { isNew: isNew, id: id || '', list: flat, plat: plat };
    var pk = f0('code') && f0('code').map[plat];
    openModal('<div class="modal-head"><div><h3>' + (isNew ? '新增商品' : '编辑商品 · ' + esc(hqUniVal(rec, f0('name'), plat) || '')) + '</h3>' +
      '<p>' + (isSubjectForm
        ? '渠道：<b>' + esc(plat) + '</b> · ' + (isNew ? '主体：<b>' + esc(HQ.formSubject || '—') + '</b>（可在表单顶部切换）' : '主体：<b>' + esc(rec._x_主体 || '—') + '</b>（创建后不可修改）')
        : '所属平台：<b>' + esc(plat) + '</b>' + (isNew ? '（可在表单顶部切换）' : '（创建后不可修改）')) +
      ' · ' + (plat === '京东秒送' ? '字段按京东秒送后台「SPU管理 → 手动创建商品」四大区块（基本信息 / 销售信息 / 商品详情 / 更多设置）组织'
        : (plat === '美团闪购' ? '字段按美团闪购四大区块（总部基础信息 / 总部售卖配置 / 售卖规则 / 售后保障）组织'
          : '依据《即时零售平台商品创建字段对照表》· 共用字段 + 平台特有字段（标签后标注「××平台使用」）')) +
      ' · 主键「' + esc(pk || sc.idKey) + '」' + (isNew ? '待填写' : '=' + esc(rec[pk] || rec[sc.idKey] || '')) +
      ' · 带 * 必填；灰色项为该平台无对应字段</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body hq-form-body">' + platHTML + groupsHTML + '</div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="hq-save" data-id="' + esc(id || '') + '">' + (isNew ? '创建商品' : '保存修改') + '</button></div>', true);
  }

  function hqSave(id) {
    var F = HQ_FORM;
    if (!F) return;
    var plat = F.plat || HQ.plat, sc = HQ_SCHEMA[plat];
    var i, fd, el, col, vals = {};
    /* 主键原生列：多字段映射到同列时，主键值不被其他字段空值覆盖 */
    var pkCol = null;
    F.list.forEach(function (f) { if (f.k === 'code' && f.map) pkCol = f.map[plat]; });
    pkCol = pkCol || sc.idKey;
    /* 先同步动态控件：销售属性变化会重建 SKU 表格，必须在收集前统一处理 */
    (function () {
      var saWrap = document.querySelector('#modal .hq-sa');
      if (saWrap) hqSaSync(saWrap, false);
      var skuWrap = document.querySelector('#modal .hqsku');
      if (skuWrap) hqStSync(skuWrap);
      var ruleWrap = document.querySelector('#modal .hq-rule');
      if (ruleWrap) hqRuleSync(ruleWrap);
    })();
    /* vals 的 key 用「原生列名」，统一字段值写回其映射的平台列 */
    for (i = 0; i < F.list.length; i++) {
      fd = F.list[i];
      col = fd.map && fd.map[plat];
      if (!col || fd.t === 'ro' || (fd.lock && !F.isNew)) continue;
      el = document.getElementById('hf' + i);
      if (!el) continue;
      var cv = String(el.value == null ? '' : el.value).trim();
      if (fd.k !== 'code' && col === pkCol && !cv) continue;
      if (fd.t === 'image') {
        var fe = document.getElementById('hf' + i + '_f');
        var files = hqImgParse(fe ? fe.value : '');
        if (files.length) {
          cv = '有';
          vals[col.indexOf('_x_') === 0 ? col : '_x_' + col] = JSON.stringify(files);
        } else {
          vals[col.indexOf('_x_') === 0 ? col : '_x_' + col] = '';
        }
      } else if (fd.t === 'saleattrs') {
        /* 销售属性 JSON 已在收集前同步到隐藏框 */
        cv = String(el.value || '').trim();
      } else if (fd.t === 'skutable') {
        /* 表格数据已在收集前同步，取第一行写回统一列 */
        var srows = hqStRead(document.querySelector('#modal .hqsku'));
        var r0 = srows[0] || {};
        var smap = { price: '商家价格', weight: '重量（kg）', sku: 'sku编码', upc: 'UPC编码', short: '_x_商品短标题' };
        Object.keys(smap).forEach(function (ck) {
          if (vals[smap[ck]] == null || !String(vals[smap[ck]]).trim()) vals[smap[ck]] = r0[ck] || '';
        });
      } else if (fd.t === 'rich') {
        var re = document.getElementById('hf' + i + '_editor');
        if (re) cv = re.innerHTML;
      } else if (fd.t === 'saletime') {
        var tw = el.closest ? el.closest('.hq-stime') : el.parentElement;
        hqStimeSync(tw);
        cv = el.value;
      }
      vals[col] = cv;
    }
    /* 京东 / 美团主体：新增时把选中的接入账号写入扩展列，用于区分同一渠道不同账号 */
    if (plat === '京东秒送' || plat === '美团闪购') {
      var subEl = document.querySelector('#modal [data-act="hq-form-subject"]');
      var subName = subEl ? subEl.value : (HQ.formSubject || '');
      if (F.isNew) {
        if (!subName) { toast('请选择主体', true); return; }
        vals['_x_主体'] = subName;
      } else {
        var oldRec = HQ_IDX[id];
        if (oldRec && oldRec._x_主体) vals['_x_主体'] = oldRec._x_主体;
        else if (subName) vals['_x_主体'] = subName;
      }
    }
    for (i = 0; i < F.list.length; i++) {
      fd = F.list[i];
      col = fd.map && fd.map[plat];
      if (!col || fd.t === 'ro' || (fd.lock && !F.isNew) || !hqReq(fd, plat)) continue;
      if (!vals[col] || (fd.t === 'image' && F.isNew && vals[col] !== '有')) {
        toast(fd.t === 'image' ? '请上传「' + fd.l + '」' : '请填写「' + fd.l + '」', true);
        el = fd.t === 'image' ? document.getElementById('hf' + i + '_file') : document.getElementById('hf' + i);
        if (el && el.focus) el.focus();
        return;
      }
      if (fd.t === 'num' && hqN(vals[col]) == null) {
        toast('「' + fd.l + '」需为数字', true);
        el = document.getElementById('hf' + i);
        if (el) el.focus();
        return;
      }
    }
    /* SKU设置表格：至少一行，第一行价格/毛重必填；美团每行还需库存、店内码/货号、起购数 */
    for (i = 0; i < F.list.length; i++) {
      fd = F.list[i];
      if (fd.t !== 'skutable') continue;
      var needSkuExtra = !!(fd.cols && fd.cols.some(function (c) { return c.k === 'stock'; }));
      el = document.getElementById('hf' + i);
      var stWrap = el && el.closest ? el.closest('.hqsku') : null;
      var stRows = stWrap ? hqStRead(stWrap) : [];
      if (!stRows.length) { toast('请在「SKU设置」中至少保留一行', true); return; }
      if (!String(stRows[0].price || '').trim()) { toast('请填写 SKU设置 第一行的「商品价格」', true); return; }
      if (!String(stRows[0].weight || '').trim()) { toast('请填写 SKU设置 第一行的「商品毛重」', true); return; }
      if (hqN(stRows[0].price) == null || hqN(stRows[0].weight) == null) { toast('SKU设置 的价格 / 毛重需为数字', true); return; }
      var badSkuRow = 0;
      for (var ri = 0; ri < stRows.length; ri++) {
        var sr = stRows[ri];
        if (needSkuExtra && (!String(sr.stock || '').trim() || !String(sr.itemCode || '').trim() || !String(sr.minBuy || '').trim() ||
            hqN(sr.stock) == null || hqN(sr.minBuy) == null || hqN(sr.minBuy) < 1)) { badSkuRow = ri + 1; break; }
      }
      if (badSkuRow) { toast('请填写 SKU设置 第 ' + badSkuRow + ' 行的「库存 / 店内码/货号 / 起购数」（起购数 ≥ 1）', true); return; }
    }
    /* 美团售卖规则：按模式校验预售 / 周期 / 指定时间 */
    if (plat === '美团闪购') {
      var ruleWrap2 = document.querySelector('#modal .hq-rule');
      if (ruleWrap2) {
        var ruleErr = hqRuleValidate(ruleWrap2);
        if (ruleErr) { toast('请完善「售卖规则」：' + ruleErr, true); return; }
      }
    }

    var nameCol = null;
    F.list.forEach(function (f) { if (f.k === 'name' && f.map) nameCol = f.map[plat]; });
    nameCol = nameCol || sc.nameKey;

    var st = hqStoreLoad(), k, rec = {};
    if (F.isNew) {
      var key = String(vals[pkCol] || '').trim();
      if (!key) { toast('请填写「SPU编码（商品编码，主键）」', true); return; }
      var nid = plat + '|' + key;
      if (HQ_IDX[nid]) { toast('「' + key + '」已存在，请更换主键', true); return; }
      rec = { _plat: plat, _id: nid };
      for (k in vals) rec[k] = vals[k];
      /* 补齐系统字段（仅该平台有对应列时写入） */
      F.list.forEach(function (f) {
        var c = f.map && f.map[plat];
        if (!c) return;
        if (f.k === 'createdAt' || f.k === 'updatedAt') rec[c] = rec[c] || hqNow();
        if (f.k === 'creator') rec[c] = rec[c] || hqWho();
      });
      st.add[plat] = st.add[plat] || [];
      st.add[plat].push(rec);
      if (st.del[nid]) delete st.del[nid];
      toast('已新增「' + (rec[nameCol] || key) + '」');
    } else {
      var old = HQ_IDX[id];
      if (!old) return;
      for (k in old) rec[k] = old[k];
      for (k in vals) rec[k] = vals[k];
      F.list.forEach(function (f) {
        var c = f.map && f.map[plat];
        if (!c) return;
        if (f.k === 'updatedAt') rec[c] = hqNow();
      });
      st.edit[id] = rec;
      toast('已保存「' + (rec[nameCol] || id) + '」');
    }
    hqStoreSave();
    hqBuildAll();
    HQ.plat = plat; HQ.formPlat = plat; HQ.formSubject = ''; HQ.formDraft = {};
    HQ_FORM = null;
    closeModal();
    render();
  }

  function hqDelAsk(id) {
    var sc = HQ_SCHEMA[HQ.plat], r = HQ_IDX[id];
    if (!r) return;
    openModal('<div class="modal-head"><div><h3>删除商品</h3><p>' + esc(HQ.plat) + ' · ' + esc(r[sc.idKey] || '') + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><p class="hq-del-t">确定删除「<b>' + esc(r[sc.nameKey] || '') + '</b>」？<br>' +
      '删除仅作用于本地演示数据，不影响平台导出文件；刷新后可重新导入原始数据恢复。</p></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn danger" data-act="hq-del-ok" data-id="' + esc(id) + '">确认删除</button></div>');
  }

  function hqDelDo(id) {
    var st = hqStoreLoad(), sc = HQ_SCHEMA[HQ.plat], r = HQ_IDX[id];
    if (!r) return;
    st.del[id] = 1;
    var adds = st.add[HQ.plat] || [];
    for (var i = adds.length - 1; i >= 0; i--) if (adds[i]._id === id) adds.splice(i, 1);
    hqStoreSave();
    hqBuildAll();
    closeModal();
    render();
    toast('已删除「' + (r[sc.nameKey] || id) + '」');
  }

  function hqToggleStatus(id) {
    var sc = HQ_SCHEMA[HQ.plat], r = HQ_IDX[id];
    if (!r || !sc.statusKey) return;
    var cur = String(r[sc.statusKey] || '') === '上架' ? '上架' : '下架';
    var next = cur === '上架' ? '下架' : '上架';
    var st = hqStoreLoad(), rec = {}, k;
    for (k in r) rec[k] = r[k];
    rec[sc.statusKey] = next;
    if (rec['修改时间'] != null) rec['修改时间'] = hqNow();
    if (rec['修改人'] != null) rec['修改人'] = hqWho();
    st.edit[id] = rec;
    hqStoreSave();
    hqBuildAll();
    render();
    toast('「' + String(r[sc.nameKey] || '').slice(0, 14) + '」已' + next);
  }

  function hqRenderList() {
    var box = $('#hqList');
    if (box) { box.innerHTML = hqTableHTML(); applyPermDom(); }
    var fc = $('.hq-fcount');
    if (fc) fc.textContent = nf(hqFilteredList().length) + ' / ' + nf(hqBase(HQ.plat).length) + ' 条';
  }
  function pageOrders() {
    var f = state.orders;
    var m = ORDER_META;
    var src = DB.orderSource;
    var list = orderQuery();
    var per = 12;
    var page = Math.min(f.page, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    var sumAmount = list.reduce(function (a, b) { return a + b.amount; }, 0);
    var sumQty = list.reduce(function (a, b) { return a + b.qty; }, 0);
    var pendingRate = Math.round(m.pending / (m.total || 1) * 1000) / 10;
    var tabs = ['全部'].concat(m.statuses || []);

    var html = '<div class="page-head"><div><h1>订单管理</h1><p>共 ' + nf(m.total) + ' 单（' + nf(m.rawRows) +
      ' 行商品明细合并）· 合计 ' + yuan(m.gmv) + ' · 客单价 ' + yuan(m.aov) + ' · 覆盖 ' +
      m.platforms.length + ' 个平台 / ' + m.storeCount + ' 家门店 / ' + m.cityCount + ' 个城市</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="order-export" data-scope="all">导出全部订单</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>数据源：<b>' + (src ? esc(src.file) : '订单管理数据') + '</b>（导入于 ' + (src ? src.updated : '—') + '）· 数据日期 <b>' +
      (src ? esc(src.dateRange) : '—') + '</b> · 同一订单编号的多条商品明细已合并为 1 单（共 ' + nf(m.multi) +
      ' 单为多商品订单）；订单金额取平台回传的订单总金额，客户 / 收货信息数据源未提供。</div></div>';

    /* —— 数据汇总 —— */
    html += '<div class="kpi-grid five">' +
      smallStat('订单总数', nf(m.total), nf(m.rawRows) + ' 行明细 · 多商品单 ' + nf(m.multi) + ' 单', '') +
      smallStat('订单金额', yuan(m.gmv), '客单价 ' + yuan(m.aov) + ' · 共 ' + nf(m.qty) + ' 件', 'gold') +
      smallStat('交易完成', nf(m.done), '完成率 ' + m.doneRate + '% · 订单完成', '') +
      smallStat('配送中 / 待配送', nf(m.pending), '占比 ' + pendingRate + '% · 未完成', 'blue') +
      smallStat('订单取消', nf(m.cancel), '取消率 ' + m.cancelRate + '% · 含已取消配送', 'red') +
      '</div>';

    /* —— 查询条件 + 数据列表 —— */
    html += '<section class="card"><div class="tabs">';
    tabs.forEach(function (s) {
      var n = s === '全部' ? m.total : (m.byStatus[s] || 0);
      html += '<button class="' + (f.status === s ? 'active' : '') + '" data-act="order-tab" data-v="' + s + '">' + s + '<span class="cnt">' + n + '</span></button>';
    });
    html += '</div><div class="toolbar wrap">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="orderSearch" placeholder="订单编号 / 店铺名称 / 店铺ID / 商品名称" value="' + esc(f.q) + '"></div>' +
      '<select id="orderPlatform"><option>全部平台</option>' + m.platforms.map(function (c) {
        return '<option' + (f.platform === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="orderCity"><option>全部城市</option>' + m.cities.map(function (c) {
        return '<option' + (f.city === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="orderShip"><option>全部配送状态</option>' + (m.ships || []).map(function (c) {
        return '<option' + (f.ship === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<span class="dt-label">下单时间</span>' +
      '<input type="datetime-local" id="orderD1" class="dt-input" value="' + esc(f.d1 || '') + '" title="下单时间起">' +
      '<span class="dt-sep">至</span>' +
      '<input type="datetime-local" id="orderD2" class="dt-input" value="' + esc(f.d2 || '') + '" title="下单时间止">' +
      '<button class="btn sm" data-act="order-reset">重置条件</button>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 <b>' + nf(list.length) + '</b> 单 · ' +
      yuan(sumAmount) + ' · ' + nf(sumQty) + ' 件</span>' +
      '<button class="btn sm" data-act="order-export">导出当前结果</button></div>';

    if (!rows.length) {
      html += emptyState('没有符合条件的订单', '试试调整下单时间 / 平台 / 城市 / 状态或搜索关键词');
    } else {
      html += '<div class="table-wrap"><table class="tbl-order"><thead><tr><th>订单编号</th><th>下单时间</th><th>订单完成时间</th>' +
        '<th>所属平台</th><th>店铺名称</th><th>城市</th><th>商品名称</th><th class="num">数量</th><th class="num">订单金额</th>' +
        '<th>订单状态 / 配送状态</th><th>操作</th></tr></thead><tbody>';
      rows.forEach(function (o) {
        var first = o.items[0] || { name: '—', qty: 0 };
        html += '<tr><td><div class="cell-body"><span class="cell-main mono" style="font-weight:600">' + o.no + '</span>' +
          '<span class="cell-sub">' + o.items.length + ' 种商品 · ' + o.qty + ' 件</span></div></td>' +
          '<td class="mono">' + shortTime(o.time) + '</td>' +
          '<td class="mono">' + (o.finish ? shortTime(o.finish) : '<span style="color:var(--muted)">未完成</span>') + '</td>' +
          '<td>' + platChip(o.platform) + '</td>' +
          '<td><div class="cell-body"><span class="cell-main" title="' + esc(o.store) + '">' + esc(o.store) + '</span>' +
          '<span class="cell-sub mono">' + esc(o.storeId) + '</span></div></td>' +
          '<td>' + esc(o.city) + '</td>' +
          '<td><div class="cell-body"><span class="cell-main" style="font-weight:400" title="' + esc(first.name) + '">' + esc(first.name) + '</span>' +
          '<span class="cell-sub">' + (o.items.length > 1 ? '等 ' + o.items.length + ' 种商品' : (o.qty > 1 ? '× ' + o.qty : '单件购买')) + '</span></div></td>' +
          '<td class="num">' + o.qty + '</td>' +
          '<td class="num strong">' + yuan(o.amount) + '</td>' +
          '<td><div class="pill-stack">' + statusPill(o.status) + statusPill(o.ship) + '</div></td>' +
          '<td><div class="row-actions"><button class="link-btn" data-act="order-detail" data-id="' + o.no + '">详情</button>' +
          (o.status === '订单已处理' && o.ship === '用户提交订单' ? '<button class="link-btn" data-act="order-ship" data-id="' + o.no + '">发货</button>' : '') +
          '</div></td></tr>';
      });
      html += '</tbody></table></div>';
      html += pager(list.length, page, per, 'order-page');
    }
    html += '</section>';
    return html;
  }

  /* ============ 渲染 ============ */
  var PAGES = {
    dashboard: pageDashboard,
    products: pageProducts,
    hq_products: pageHqProducts,
    orders: pageOrders
  };

  function routeKey() {
    var k = (location.hash || '#/dashboard').replace(/^#\/?/, '');
    return PAGES[k] || window.RZ_PAGES && window.RZ_PAGES[k] ? k : 'dashboard';
  }

  /* ===== 页签栏：每个菜单页的 DOM 单独缓存，切换只隐藏/显示，不重建数据 ===== */
  var paneCache = {};   // key -> { html, scroll }
  var tabSeq = 0;

  function tabTitle(key) {
    var t = TITLES[key];
    if (t) return t[0];
    var m = MENU_OF[key];
    return m ? m.label : key;
  }
  function renderTabbar() {
    var bar = $('#tabbar');
    if (!bar) return;
    if (!CUR) { bar.innerHTML = ''; return; }
    var tabs = state.tabs;
    var html = '';
    tabs.forEach(function (key) {
      var active = key === state.route ? ' active' : '';
      var n = pendingCount(key);
      html += '<div class="tab' + active + '" data-tab="' + key + '" title="' + esc(tabTitle(key)) + '">' +
        '<span class="tab-ic">' + icon(ICON_OF[key] || 'box') + '</span>' +
        '<span class="tab-label">' + esc(tabTitle(key)) + '</span>' +
        (n ? '<span class="tab-dot">' + n + '</span>' : '') +
        '<button class="tab-close" data-tabclose="' + key + '" title="关闭页签">' +
        '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>' +
        '</div>';
    });
    bar.innerHTML = html;
  }
  function openTab(key) {
    if (state.tabs.indexOf(key) < 0) state.tabs.push(key);
  }
  function closeTab(key) {
    var i = state.tabs.indexOf(key);
    if (i < 0) return;
    state.tabs.splice(i, 1);
    delete paneCache[key];
    var pane = $('#view .pane[data-pane="' + key + '"]');
    if (pane && pane.parentNode) pane.parentNode.removeChild(pane);
    if (state.route === key) {
      var next = state.tabs[i] || state.tabs[i - 1] || state.tabs[0];
      if (next) {
        state.route = next;
        location.hash = '#/' + next;
        activatePane(next);
      } else {
        state.route = '';
        $('#view').innerHTML = '';
        $('#crumb').innerHTML = '<span>运营后台</span>';
        renderNav();
        renderTabbar();
      }
    } else {
      renderTabbar();
    }
  }
  /* 仅切换可见 pane：不重建 DOM，保留筛选、分页、滚动、图表状态 */
  function activatePane(key) {
    $$('#view .pane').forEach(function (p) {
      var on = p.getAttribute('data-pane') === key;
      p.classList.toggle('active', on);
    });
    var t = TITLES[key] || ['数据看板'];
    $('#crumb').innerHTML = '<span>运营后台</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg><strong>' + t[0] + '</strong>';
    document.title = t[0] + ' · 润泽心选运营后台';
    renderNav();
    renderTabbar();
    syncUserChips();
    /* 重新绘制当前 pane 的图表（canvas 尺寸依赖可见状态） */
    var cbs = paneCache[key] && paneCache[key].charts;
    if (cbs && cbs.length) cbs.forEach(function (f) { try { f(); } catch (err) { console.warn(err); } });
  }
  /* 真正渲染一个页签（首次打开或强制刷新）：数据操作触发的 render 会重建当前页 */
  function buildPane(key) {
    var fn = PAGES[key] || window.RZ_PAGES[key];
    pendingCharts = [];
    var scoped = MENU_OF[key] && MENU_OF[key].scoped;
    var html = (scoped ? scopeBanner() : '') + fn();
    var charts = pendingCharts.slice();
    pendingCharts = [];
    paneCache[key] = { html: html, charts: charts };

    var pane = $('#view .pane[data-pane="' + key + '"]');
    if (!pane) {
      pane = document.createElement('div');
      pane.className = 'pane';
      pane.setAttribute('data-pane', key);
      $('#view').appendChild(pane);
    }
    pane.innerHTML = html;
    return pane;
  }

  function render() {
    var key = routeKey();
    if (!CUR) { $('#view').innerHTML = ''; $('#nav').innerHTML = ''; $('#tabbar').innerHTML = ''; paneCache = {}; return; }
    /* 菜单级权限守卫 */
    if (!canMenu(key)) {
      var fb = firstAllowedRoute();
      if (fb && fb !== key) {
        toast('当前角色「' + roleName(CUR.roleId) + '」无权访问该菜单', true);
        location.hash = '#/' + fb;
        return;
      }
      state.route = key;
      $('#view').innerHTML = '<div class="card" style="margin-top:8px"><div class="empty"><div class="ic">' +
        icon('shield') + '</div><strong>无权访问</strong><p>当前角色未开通该菜单权限，请联系超级管理员在「角色权限」中授权</p></div></div>';
      renderNav();
      return;
    }
    state.route = key;
    openTab(key);

    /* render() 被页面内数据操作触发时重建当前页 pane（筛选/分页需实时生效） */
    buildPane(key);

    $$('#view .pane').forEach(function (p) { p.classList.toggle('active', p.getAttribute('data-pane') === key); });
    var t = TITLES[key] || ['数据看板'];
    $('#crumb').innerHTML = '<span>运营后台</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg><strong>' + t[0] + '</strong>';
    document.title = t[0] + ' · 润泽心选运营后台';
    renderNav();
    applyPermDom();
    if (key === 'products') prodRefreshSelUI();
    syncUserChips();
    renderTabbar();
    paneCache[key].charts.forEach(function (f) { try { f(); } catch (err) { console.warn(err); } });
    try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch (e) { }
  }

  /* hashchange：切换页签时优先复用缓存 DOM；数据刷新按钮仍走 render() 强制重建 */
  function onRouteChange() {
    var key = routeKey();
    if (!CUR) { render(); return; }
    if (!canMenu(key)) { render(); return; }
    var cached = paneCache[key];
    if (cached && state.route !== key) {
      state.route = key;
      openTab(key);
      activatePane(key);
    } else {
      render();
    }
  }

  /* 侧边栏 / 顶栏用户信息与数据范围标签 */
  function syncUserChips() {
    var u = currentUser();
    if (!u) return;
    var r = roleById(u.roleId) || { name: '未分配' };
    var initial = String(u.name || u.account || '?').slice(0, 1).toUpperCase();
    $$('.sidebar-user .avatar, .topbar-user .avatar').forEach(function (a) { a.textContent = initial; });
    var sn = $('#sbUserName'); if (sn) sn.textContent = u.name;
    var sr = $('#sbUserRole'); if (sr) sr.textContent = r.name;
    var tn = $('#tbUserName'); if (tn) tn.textContent = u.name;
    var chip = $('#scopeChip');
    if (chip) {
      if (!scopeAll()) { chip.style.display = ''; chip.innerHTML = '<i></i>' + esc(scopeShort()); chip.title = scopeText(); }
      else { chip.style.display = 'none'; }
    }
  }

  /* ============ 弹窗 / 抽屉 / 提示 ============ */
  function openModal(html, wide) {
    $('#modalRoot').innerHTML = '<div class="modal' + (wide ? ' wide' : '') + '" id="modal">' + html + '</div>';
    $('#scrim').classList.add('show');
    requestAnimationFrame(function () { var m = $('#modal'); if (m) m.classList.add('show'); });
    document.body.style.overflow = 'hidden';
  }
  function syncScrim() {
    setTimeout(function () {
      if (!$('#modal') && !$('#drawer')) {
        $('#scrim').classList.remove('show');
        document.body.style.overflow = '';
      }
    }, 220);
  }
  function closeModal() {
    var m = $('#modal');
    if (m) { m.classList.remove('show'); setTimeout(function () { $('#modalRoot').innerHTML = ''; }, 180); }
    syncScrim();
  }
  function openDrawer(html) {
    $('#drawerRoot').innerHTML = '<div class="drawer" id="drawer">' + html + '</div>';
    $('#scrim').classList.add('show');
    requestAnimationFrame(function () { var d = $('#drawer'); if (d) d.classList.add('show'); });
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    var d = $('#drawer');
    if (d) { d.classList.remove('show'); setTimeout(function () { $('#drawerRoot').innerHTML = ''; }, 240); }
    syncScrim();
  }
  var toastTimer;
  function toast(msg, warn) {
    var root = $('#toastRoot');
    var el = document.createElement('div');
    el.className = 'toast' + (warn ? ' warn' : '');
    el.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      (warn ? '<path d="M12 8v5M12 16h.01"/><circle cx="12" cy="12" r="9"/>' : '<path d="M20 6L9 17l-5-5"/>') + '</svg><span>' + esc(msg) + '</span>';
    root.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('show'); });
    clearTimeout(toastTimer);
    setTimeout(function () {
      el.classList.remove('show');
      setTimeout(function () { el.remove(); }, 260);
    }, 2400);
  }

  /* ============ 交互：通用 ============ */
  document.addEventListener('click', function (e) {
    var navBtn = e.target.closest('[data-nav]');
    if (navBtn) {
      var nk = navBtn.getAttribute('data-nav');
      var sameHash = location.hash === '#/' + nk;
      location.hash = '#/' + nk;
      /* 页签被全部关闭后 state.route 为空：hash 可能未变化，手动兜底渲染 */
      if (sameHash && (!state.route || !$('#view .pane[data-pane="' + nk + '"]'))) render();
      $('#sidebar').classList.remove('open');
      return;
    }
    var tabClose = e.target.closest('[data-tabclose]');
    if (tabClose) {
      closeTab(tabClose.getAttribute('data-tabclose'));
      return;
    }
    var tab = e.target.closest('[data-tab]');
    if (tab) {
      var tk = tab.getAttribute('data-tab');
      /* 交给 hashchange → onRouteChange 复用缓存 pane；同 hash 不触发，无需处理 */
      if (tk !== state.route) location.hash = '#/' + tk;
      return;
    }
    if (e.target.closest('[data-close]')) {
      if ($('#modal')) closeModal();
      if ($('#drawer')) closeDrawer();
      return;
    }
    if (e.target.id === 'scrim') { closeModal(); closeDrawer(); return; }

    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');

    switch (act) {
      case 'goto':
        location.hash = '#/' + el.getAttribute('data-to');
        break;
      case 'dash-range':
        state.dashRange = Number(el.getAttribute('data-v'));
        render();
        break;
      case 'export': {
        var dlt = el.getAttribute('data-type') || 'dashboard';
        var dtask = addDownloadTask(dlt);
        if (dtask) dlDownload(dtask.id);
        break;
      }
      case 'prod-new':
        openProductModal(null);
        break;
      case 'prod-edit':
        openProductModal(id);
        break;
      case 'prod-save':
        saveProduct(id);
        break;
      case 'prod-price':
        openProductPriceModal(id);
        break;
      case 'prod-price-save':
        saveProductPrice(id);
        break;
      case 'prod-stock':
        openProductStockModal(id);
        break;
      case 'prod-stock-save':
        saveProductStock(id);
        break;
      case 'prod-stock-batch':
        openProductStockBatchModal();
        break;
      case 'prod-stock-batch-save':
        saveProductStockBatch();
        break;
      case 'prod-toggle':
        toggleProduct(id);
        break;
      case 'prod-detail':
        openProductDrawer(id);
        break;
      case 'prod-export': {
        var pt = addDownloadTask('products');
        if (pt) dlDownload(pt.id);
        break;
      }
      case 'prod-page':
        state.products.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'order-tab':
        state.orders.status = el.getAttribute('data-v');
        state.orders.page = 1;
        render();
        break;
      case 'order-page':
        state.orders.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'order-detail':
        openOrderDrawer(id);
        break;
      case 'order-ship':
        openShipModal(id);
        break;
      case 'order-close':
        closeOrder(id);
        break;
      case 'order-track':
        openTrackModal(id);
        break;
      case 'order-reset':
        state.orders = { status: '全部', ship: '全部', platform: '全部', city: '全部', q: '', d1: '', d2: '', page: 1 };
        render();
        toast('已重置筛选条件');
        break;
      case 'order-export': {
        var ot = addDownloadTask('orders', { all: el.getAttribute('data-scope') === 'all' });
        if (ot) dlDownload(ot.id);
        break;
      }
      case 'batch-ship':
        toast('已选中 0 单，请先勾选需要发货的订单', true);
        break;
      case 'as-tab':
        state.as.status = el.getAttribute('data-v');
        state.as.page = 1;
        render();
        break;
      case 'as-plat':
        state.as.plat = el.getAttribute('data-k');
        state.as.status = '全部'; state.as.f = {}; state.as.page = 1;
        render();
        break;
      case 'as-more':
        state.as.more = !state.as.more;
        render();
        break;
      case 'as-reset':
        state.as.status = '全部'; state.as.q = ''; state.as.f = {}; state.as.page = 1;
        render();
        break;
      case 'as-page':
        state.as.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'as-detail':
        openAsDrawer(id);
        break;
      case 'as-audit':
        openAuditModal(id);
        break;
      case 'as-submit':
        submitAudit(id, el.getAttribute('data-pass') === '1');
        break;
      case 'store-detail':
        openStoreDrawer(id);
        break;
      case 'store-status':
        openStoreStatusModal(id);
        break;
      case 'store-status-ok':
        confirmStoreStatus(id);
        break;
      case 'ops-hours-query': opsQuery('hours'); break;
      case 'ops-hours-reset': opsReset('hours'); break;
      case 'ops-hours-detail': opsOpenDetail('hours', id); break;
      case 'ops-hours-pass': opsDecide('hours', id, true); break;
      case 'ops-hours-reject': opsDecide('hours', id, false); break;
      case 'ops-hours-page': opsState('hours').page = Number(el.getAttribute('data-page')); render(); break;
      case 'ops-prod-query': opsQuery('product'); break;
      case 'ops-prod-reset': opsReset('product'); break;
      case 'ops-prod-detail': opsOpenDetail('product', id); break;
      case 'ops-prod-pass': opsDecide('product', id, true); break;
      case 'ops-prod-reject': opsDecide('product', id, false); break;
      case 'ops-prod-page': opsState('product').page = Number(el.getAttribute('data-page')); render(); break;
      case 'store-export': {
        var stk = addDownloadTask('stores');
        if (stk) dlDownload(stk.id);
        break;
      }
      case 'store-page':
        state.stores.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'store-reset':
        state.stores = { q: '', platform: '全部', city: '全部', status: '全部', delivery: '全部', sort: '门店名称', page: 1 };
        render();
        toast('已重置筛选条件');
        break;
      case 'store-query-btn':
        state.stores.page = 1;
        render();
        break;
      case 'store-pull':
        openStorePullModal();
        break;
      case 'store-pull-confirm':
        submitStorePull();
        break;
      case 'store-new':
        openStoreModal();
        break;
      case 'store-save':
        saveStore();
        break;
      case 'store-analytics':
        state.analytics.store = id;
        location.hash = '#/analytics';
        break;
      case 'an-page':
        state.analytics.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'an-range':
        state.analytics.range = Number(el.getAttribute('data-v'));
        render();
        break;
      case 'auth-bind':
        openBindModal();
        break;
      case 'auth-save':
        saveBind();
        break;
      case 'auth-reauth':
        reauth(id);
        break;
      case 'auth-unbind':
        unbind(id);
        break;
      case 'auth-tab':
        state.auth.status = el.getAttribute('data-v');
        render();
        break;
      case 'log-detail':
        openLogDrawer(id);
        break;
      case 'log-page':
        state.logs.page = Number(el.getAttribute('data-page'));
        render();
        break;
      case 'log-reset':
        state.logs = { status: '全部', method: '全部', platform: '全部', api: '全部', q: '', page: 1 };
        render();
        toast('已重置日志筛选条件');
        break;
      case 'int-detail':
        openIntDrawer(id);
        break;
      case 'int-edit':
        closeDrawer();
        openIntModal(id);
        break;
      case 'int-save':
        saveIntConfig(id);
        break;
      case 'int-test':
        testIntConnect(id);
        break;
      case 'int-logs':
        closeDrawer();
        state.logs.platform = id;
        state.logs.page = 1;
        location.hash = '#/logs';
        break;
      case 'int-reset-cfg':
        resetIntConfig();
        break;
      case 'code-tab':
        switchCodeTab(el);
        break;
      case 'copy':
        copyText(el.getAttribute('data-text'));
        break;
      case 'remark':
        toast('备注已保存到订单流水');
        break;
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeModal(); closeDrawer(); }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      var g = $('#globalSearch');
      if (g) g.focus();
    }
  });

  document.addEventListener('change', function (e) {
    var id = e.target.id;
    if (['prodCat', 'prodStatus', 'prodPlatform', 'prodCity', 'prodKind', 'prodSort'].indexOf(id) >= 0) state.products.selected = {};
    if (id === 'prodSelAll') {
      var boxes = $$('.prod-row-sel');
      boxes.forEach(function (b) {
        b.checked = !!e.target.checked;
        if (b.checked) state.products.selected[b.getAttribute('data-id')] = 1;
        else delete state.products.selected[b.getAttribute('data-id')];
      });
      prodRefreshSelUI();
      return;
    }
    if (e.target.classList && e.target.classList.contains('prod-row-sel')) {
      var sid = e.target.getAttribute('data-id');
      if (e.target.checked) state.products.selected[sid] = 1;
      else delete state.products.selected[sid];
      prodRefreshSelUI();
      return;
    }
    if (id === 'prodCat') { state.products.cat = e.target.value === '全部类目' ? '全部' : e.target.value; state.products.page = 1; render(); }
    if (id === 'prodStatus') { state.products.status = e.target.value === '全部状态' ? '全部' : e.target.value; state.products.page = 1; render(); }
    if (id === 'prodPlatform') { state.products.platform = e.target.value === '全部平台' ? '全部' : e.target.value; state.products.page = 1; render(); }
    if (id === 'prodCity') { state.products.city = e.target.value === '全部城市' ? '全部' : e.target.value; state.products.page = 1; render(); }
    if (id === 'prodKind') { state.products.kind = e.target.value === '全部类型' ? '全部' : e.target.value; state.products.page = 1; render(); }
    if (id === 'prodSort') { state.products.sort = e.target.value; state.products.page = 1; render(); }
    if (id === 'orderPlatform') { state.orders.platform = e.target.value === '全部平台' ? '全部' : e.target.value; state.orders.page = 1; render(); }
    if (id === 'orderCity') { state.orders.city = e.target.value === '全部城市' ? '全部' : e.target.value; state.orders.page = 1; render(); }
    if (id === 'orderShip') { state.orders.ship = e.target.value === '全部配送状态' ? '全部' : e.target.value; state.orders.page = 1; render(); }
    if (id === 'orderD1') { state.orders.d1 = e.target.value; state.orders.page = 1; render(); }
    if (id === 'orderD2') { state.orders.d2 = e.target.value; state.orders.page = 1; render(); }
    if (id === 'asSearch') { state.as.q = e.target.value; state.as.page = 1; render(); }
    if (id === 'logStatus') { state.logs.status = e.target.value; state.logs.page = 1; render(); }
    if (id === 'logMethod') { state.logs.method = e.target.value; state.logs.page = 1; render(); }
    if (id === 'logPlatform') { state.logs.platform = e.target.value === '全部平台' ? '全部' : e.target.value; state.logs.page = 1; render(); }
    if (id === 'logApi') { state.logs.api = e.target.value === '全部接口' ? '全部' : e.target.value; state.logs.page = 1; render(); }
    if (id === 'intPlatform') { state.integration.platform = e.target.value === '全部平台' ? '全部' : e.target.value; render(); }
    if (id === 'authStatus') { state.auth.status = e.target.value; render(); }
    if (id === 'authPlatform') { state.auth.platform = e.target.value === '全部平台' ? '全部' : e.target.value; render(); }
    if (id === 'storePlatform') {
      state.stores.platform = e.target.value === '全部平台' ? '全部' : e.target.value;
      /* 切换平台后，若当前状态不在该平台枚举内则重置为全部，避免出现无效筛选 */
      if (state.stores.status !== '全部' && storeStatusOptions(state.stores.platform).indexOf(state.stores.status) < 0) state.stores.status = '全部';
      state.stores.page = 1;
      render();
    }
    if (id === 'storeCity') { state.stores.city = e.target.value === '全部城市' ? '全部' : e.target.value; state.stores.page = 1; render(); }
    if (id === 'storeStatus') { state.stores.status = e.target.value === '全部状态' ? '全部' : e.target.value; state.stores.page = 1; render(); }
    if (id === 'storeDelivery') { state.stores.delivery = e.target.value === '全部配送' ? '全部' : e.target.value; state.stores.page = 1; render(); }
    if (id === 'storeSort') { state.stores.sort = e.target.value; state.stores.page = 1; render(); }
    if (id === 'pullPlatform') {
      STORE_PULL.platform = e.target.value;
      var subs = subjectOptions(STORE_PULL.platform);
      STORE_PULL.subject = subs[0] || '';
      var sel = document.getElementById('pullSubject');
      if (sel) sel.innerHTML = subs.map(function (s) {
        return '<option' + (STORE_PULL.subject === s ? ' selected' : '') + '>' + esc(s) + '</option>';
      }).join('');
      var hint = sel ? sel.parentElement.querySelector('.hq-fhint') : null;
      if (hint) hint.textContent = subs.length ? '同一平台可接入多个账号主体，选择本次拉取使用的主体' : '该平台暂无已配置主体，请先到「系统管理 → 主体管理」添加';
      return;
    }
    if (id === 'pullSubject') { STORE_PULL.subject = e.target.value; return; }
    if (id === 'anStore') { state.analytics.store = e.target.value === '全部门店' ? '全部' : e.target.value; state.analytics.page = 1; render(); }
    if (id === 'prodSearch') { state.products.q = e.target.value; state.products.page = 1; render(); }
    if (id === 'orderSearch') { state.orders.q = e.target.value; state.orders.page = 1; render(); }
    if (id === 'logSearch') { state.logs.q = e.target.value; state.logs.page = 1; render(); }
    if (id === 'authSearch') { state.auth.q = e.target.value; render(); }
    if (id === 'compStore') { state.comp.storeId = e.target.value; state.comp.page = 1; render(); }
    if (id === 'compBrand') { state.comp.brand = e.target.value === '全部品牌' ? '全部' : e.target.value; state.comp.page = 1; render(); }
    if (id === 'userRole') {
      var rn = e.target.value === '全部角色' ? '全部' : (ROLES.filter(function (r) { return r.name === e.target.value; })[0] || {}).id;
      state.users.role = rn || '全部'; render();
    }
    if (id === 'userStatus') { state.users.status = e.target.value === '全部状态' ? '全部' : e.target.value; render(); }
    if (id === 'subPlatform') { state.subjects.platform = e.target.value === '全部平台' ? '全部' : e.target.value; state.subjects.page = 1; render(); }
    /* 权限矩阵勾选：即时写入草稿 */
    if (e.target.classList && e.target.classList.contains('perm-ck')) {
      var mk = e.target.getAttribute('data-menu'), pk = e.target.getAttribute('data-perm');
      var d = ensureDraft();
      var arr = d.perms[mk] || [];
      if (e.target.checked) {
        if (arr.indexOf('view') < 0) arr.push('view');
        if (arr.indexOf(pk) < 0) arr.push(pk);
      } else {
        arr = arr.filter(function (x) { return x !== pk; });
        if (pk === 'view') arr = [];
      }
      if (arr.length) d.perms[mk] = arr; else delete d.perms[mk];
      var box = document.getElementById('roleEditor');
      if (box) box.innerHTML = roleEditorHTML();
    }
  });

  /* 输入防抖：搜索框 */
  document.addEventListener('input', debounce(function (e) {
    var id = e.target.id;
    if (id === 'prodSearch') { state.products.q = e.target.value; state.products.page = 1; state.products.selected = {}; rerenderKeepFocus('prodSearch'); }
    if (id === 'storeSearch') { state.stores.q = e.target.value; state.stores.page = 1; rerenderKeepFocus('storeSearch'); }
    if (id === 'orderSearch') { state.orders.q = e.target.value; state.orders.page = 1; rerenderKeepFocus('orderSearch'); }
    if (id === 'asSearch') { state.as.q = e.target.value; state.as.page = 1; rerenderKeepFocus('asSearch'); }
    if (id === 'logSearch') { state.logs.q = e.target.value; state.logs.page = 1; rerenderKeepFocus('logSearch'); }
    if (id === 'intSearch') { state.integration.q = e.target.value; rerenderKeepFocus('intSearch'); }
    if (id === 'authSearch') { state.auth.q = e.target.value; rerenderKeepFocus('authSearch'); }
    if (id === 'userSearch') { state.users.q = e.target.value; rerenderKeepFocus('userSearch'); }
  }, 260));

  /* 总部商品库 · 关键词搜索：输入框在重绘容器外，焦点不受影响 */
  document.addEventListener('input', debounce(function (e) {
    if (e.target.id !== 'hqKw') return;
    HQ.q = e.target.value || '';
    HQ.page = 1;
    hqRenderList();
  }, 220));

  /* 总部商品库表单字数计数（商品卖点 / 文字详情等） */
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.id || !el.getAttribute) return;
    var maxLen = parseInt(el.getAttribute('data-maxlen') || '', 10);
    if (!(maxLen > 0)) return;
    var cnt = document.querySelector('#modal .hq-counter[data-for="' + el.id + '"]');
    if (cnt) cnt.textContent = String(el.value || '').length + '/' + maxLen;
  });

  /* 总部商品库 · 下拉筛选 / 区间（变化即查询） */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var act = el.getAttribute('data-act');
    if (act !== 'hq-filter' && act !== 'hq-range') return;
    var k = el.getAttribute('data-k');
    if (!k) return;
    if (act === 'hq-filter') {
      HQ.f[k] = el.value || '';
    } else {
      var p = el.getAttribute('data-p');
      var cur = HQ.f[k] || {};
      cur[p] = el.value || '';
      HQ.f[k] = cur;
    }
    HQ.page = 1;
    render();
  });

  /* 总部商品库 · 新增/编辑表单：三级类目联动、店内分类二级多选、chip 删除、面板展开 */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.classList) return;
    if (el.classList.contains('hq-rule-radio') || el.classList.contains('hq-rule-spec-radio') ||
        el.classList.contains('hq-rule-time') || el.classList.contains('hq-rule-daycb') || el.classList.contains('hq-rule-preheat')) {
      var rwRule = el.closest ? el.closest('.hq-rule') : null;
      if (rwRule) hqRuleSync(rwRule);
      return;
    }
    if (el.classList.contains('hq-cat-sel')) {
      var wrap = el.closest ? el.closest('.hq-cat3') : el.parentElement;
      if (!wrap) return;
      var lv = el.getAttribute('data-lv');
      var s1 = wrap.querySelector('[data-lv="1"]'), s2 = wrap.querySelector('[data-lv="2"]'), s3 = wrap.querySelector('[data-lv="3"]');
      var hid = document.getElementById(wrap.getAttribute('data-hf'));
      if (lv === '1') {
        var l2 = s1.value && hqDict().cats[s1.value] ? Object.keys(hqDict().cats[s1.value]).sort() : [];
        s2.innerHTML = hqOptHTML(l2, ''); s2.disabled = !l2.length;
        s3.innerHTML = hqOptHTML([], ''); s3.disabled = true;
      } else if (lv === '2') {
        var l3 = (s1.value && s2.value && hqDict().cats[s1.value] && hqDict().cats[s1.value][s2.value]) ? hqDict().cats[s1.value][s2.value].slice().sort() : [];
        s3.innerHTML = hqOptHTML(l3, ''); s3.disabled = !l3.length;
      }
      var parts = [s1.value, s2.value, s3.value].filter(Boolean);
      if (hid) hid.value = parts.join('>');
    } else if (el.classList.contains('hq-storecat-cb')) {
      var scw = el.closest ? el.closest('.hq-sc') : el.parentElement;
      hqScRefresh(scw);
    } else if (el.classList.contains('hq-radio-input')) {
      var rw = el.closest ? el.closest('.hq-radio') : el.parentElement;
      var rh = rw ? document.getElementById(rw.getAttribute('data-hf')) : null;
      if (rh) rh.value = el.value;
    } else if (el.classList.contains('hq-img-file')) {
      var iw = el.closest ? el.closest('.hq-img') : el.parentElement;
      if (!iw) return;
      var hfId = iw.getAttribute('data-hf');
      var ffEl = document.getElementById(hfId + '_f');
      var cur = hqImgParse(ffEl ? ffEl.value : '');
      var picked = [].slice.call(el.files || []);
      if (!picked.length) return;
      var imgLimit = hqImgMax(iw);
      var room = imgLimit - cur.length;
      if (room <= 0) { toast('图片最多上传 ' + imgLimit + ' 张', true); el.value = ''; return; }
      picked = picked.slice(0, room);
      var left = picked.length;
      picked.forEach(function (file) {
        hqImgData(file, function (data) {
          if (data) cur.push({ n: file.name || '商品图片', d: data });
          if (--left === 0) {
            hqImgRefresh(iw, cur);
            el.value = '';
          }
        });
      });
    } else if (el.classList.contains('hq-vid-file')) {
      var vw = el.closest ? el.closest('.hq-vid') : el.parentElement;
      if (!vw) return;
      var vhid = vw.getAttribute('data-hf');
      var vHidden = document.getElementById(vhid);
      var vids = hqVidParse(vHidden ? vHidden.value : '');
      var vp = [].slice.call(el.files || []);
      if (!vp.length) return;
      var vroom = 10 - vids.length;
      if (vroom <= 0) { toast('商品视频最多上传 10 个', true); el.value = ''; return; }
      vp.slice(0, vroom).forEach(function (file) { vids.push({ n: file.name || '商品视频' }); });
      if (vHidden) vHidden.value = JSON.stringify(vids);
      var vchips = vw.querySelector('.hq-vid-chips');
      var vcnt = vw.querySelector('.hq-vid-count');
      if (vchips) vchips.innerHTML = vids.map(function (x, i) {
        return '<span class="hq-vid-chip">' + esc(x.n || x) + ' <i data-vid-rm="' + vhid.replace('hf', '') + '" data-vid-i="' + i + '">×</i></span>';
      }).join('');
      if (vcnt) vcnt.textContent = vids.length + ' / 10 个';
      el.value = '';
    } else if (el.classList.contains('hq-stime-mode') || el.classList.contains('hq-stime-daycb') ||
               el.classList.contains('hq-stime-s') || el.classList.contains('hq-stime-e')) {
      var tw2 = el.closest ? el.closest('.hq-stime') : el.parentElement;
      hqStimeSync(tw2);
      if (el.classList.contains('hq-stime-mode')) {
        var custom = el.value === 'custom';
        var cbox = tw2 && tw2.querySelector('.hq-stime-custom');
        if (cbox) cbox.style.display = custom ? '' : 'none';
      }
    } else if (el.classList.contains('hqsku-price') || el.classList.contains('hqsku-weight') ||
               el.classList.contains('hqsku-stock') || el.classList.contains('hqsku-item') ||
               el.classList.contains('hqsku-minbuy') || el.classList.contains('hqsku-pack') ||
               el.classList.contains('hqsku-code') || el.classList.contains('hqsku-upc') ||
               el.classList.contains('hqsku-short') ||
               (el.className && String(el.className).indexOf('hqsku-a') >= 0)) {
      var stw = el.closest ? el.closest('.hqsku') : el.parentElement;
      hqStSync(stw);
    } else if (el.classList.contains('hq-sa-gname') || el.classList.contains('hq-sa-v') || el.classList.contains('hq-sa-useimg')) {
      var saW3 = el.closest ? el.closest('.hq-sa') : el.parentElement;
      hqSaSync(saW3);
    } else if (el.classList.contains('hq-sa-file')) {
      var saW4 = el.closest ? el.closest('.hq-sa') : el.parentElement;
      if (!saW4) return;
      var valHost4 = el.closest ? el.closest('.hq-sa-val') : null;
      var gi4 = valHost4 ? parseInt(valHost4.getAttribute('data-g'), 10) : -1;
      var vi4 = valHost4 ? parseInt(valHost4.getAttribute('data-v'), 10) : -1;
      var picked4 = [].slice.call(el.files || []);
      if (!picked4.length || gi4 < 0 || vi4 < 0) return;
      var data4 = hqSaRead(saW4);
      if (!data4[gi4] || !data4[gi4].vals[vi4]) return;
      var imgs4 = data4[gi4].vals[vi4].imgs || [];
      var room4 = 10 - imgs4.length;
      if (room4 <= 0) { toast('每个属性值最多上传 10 张图片', true); el.value = ''; return; }
      var left4 = Math.min(picked4.length, room4);
      picked4.slice(0, room4).forEach(function (file) {
        hqImgData(file, function (data) {
          if (data) imgs4.push({ n: file.name || '属性图', d: data });
          if (--left4 === 0) {
            data4[gi4].vals[vi4].imgs = imgs4;
            el.value = '';
            hqSaRerender(saW4, data4);
          }
        });
      });
    }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (!el || !el.classList || !el.classList.contains('hq-rule-time')) return;
    var rwRule2 = el.closest ? el.closest('.hq-rule') : null;
    if (rwRule2) hqRuleSync(rwRule2);
  });

  document.addEventListener('click', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    if (el.classList && (el.classList.contains('hq-rule-slot-add') || el.classList.contains('hq-rule-slot-del') || el.classList.contains('hq-rule-link'))) {
      if (el.classList.contains('hq-rule-link')) { toast('演示链接：实际系统中跳转对应配置页'); return; }
      var rwRule3 = el.closest ? el.closest('.hq-rule') : null;
      if (!rwRule3) return;
      var stRule = hqRuleSync(rwRule3);
      if (el.classList.contains('hq-rule-slot-add')) stRule.cycle.slots.push({ s: '', e: '' });
      else {
        var rowRule = el.closest ? el.closest('.hq-rule-slot') : null;
        var riRule = rowRule ? [].slice.call(rwRule3.querySelectorAll('.hq-rule-slot')).indexOf(rowRule) : -1;
        if (riRule >= 0) stRule.cycle.slots.splice(riRule, 1);
        if (!stRule.cycle.slots.length) stRule.cycle.slots.push({ s: '', e: '' });
      }
      var hostRule = rwRule3.querySelector('.hq-rule-slots');
      if (hostRule) hostRule.innerHTML = hqRuleSlotsHTML(stRule.cycle.slots);
      hqRuleSync(rwRule3);
      return;
    }
    var imgRm = el.getAttribute('data-img-rm');
    if (imgRm != null) {
      var iw2 = el.closest ? el.closest('.hq-img') : el.parentElement;
      if (iw2) {
        var files2 = hqImgParse((document.getElementById(imgRm + '_f') || {}).value);
        var idx = parseInt(el.getAttribute('data-img-i'), 10);
        if (idx === -1) files2 = [];
        else if (idx >= 0 && idx < files2.length) files2.splice(idx, 1);
        hqImgRefresh(iw2, files2);
      }
      return;
    }
    var rm = el.getAttribute('data-sc-rm');
    if (rm != null) {
      var wrap = el.closest ? el.closest('.hq-sc') : el.parentElement;
      if (wrap) {
        [].slice.call(wrap.querySelectorAll('.hq-storecat-cb')).forEach(function (cb) { if (cb.value === rm) cb.checked = false; });
        hqScRefresh(wrap);
      }
      return;
    }
    if (el.classList && el.classList.contains('hq-sc-toggle')) {
      var w2 = el.closest ? el.closest('.hq-sc') : el.parentElement;
      if (w2) { var pn = w2.querySelector('.hq-sc-panel'); if (pn) pn.classList.toggle('open'); }
    }
    /* 京东「手动创建」新控件交互 */
    var vidRm = el.getAttribute('data-vid-rm');
    if (vidRm != null) {
      var vw2 = el.closest ? el.closest('.hq-vid') : el.parentElement;
      if (vw2) {
        var vh2 = document.getElementById('hf' + vidRm);
        var vl2 = hqVidParse(vh2 ? vh2.value : '');
        var vi2 = parseInt(el.getAttribute('data-vid-i'), 10);
        if (vi2 >= 0 && vi2 < vl2.length) vl2.splice(vi2, 1);
        if (vh2) vh2.value = vl2.length ? JSON.stringify(vl2) : '';
        var vch2 = vw2.querySelector('.hq-vid-chips'), vct2 = vw2.querySelector('.hq-vid-count');
        if (vch2) vch2.innerHTML = vl2.length ? vl2.map(function (x, i) {
          return '<span class="hq-vid-chip">' + esc(x.n || x) + ' <i data-vid-rm="' + vidRm + '" data-vid-i="' + i + '">×</i></span>';
        }).join('') : '<span class="hq-vid-empty">未上传视频</span>';
        if (vct2) vct2.textContent = vl2.length + ' / 10 个';
      }
      return;
    }
    if (el.classList && el.classList.contains('hq-rich-cmd')) {
      var rid = el.getAttribute('data-for');
      var ed = document.getElementById(rid + '_editor');
      if (ed) { ed.focus(); try { document.execCommand(el.getAttribute('data-cmd'), false, null); } catch (e) { } }
      return;
    }
    /* 销售属性：新增/删除属性组、属性值、删除属性图 */
    if (el.classList && (el.classList.contains('hq-sa-gadd') || el.classList.contains('hq-sa-vadd') ||
        el.classList.contains('hq-sa-gdel') || el.classList.contains('hq-sa-vdel'))) {
      var saW = el.closest ? el.closest('.hq-sa') : el.parentElement;
      if (!saW) return;
      var saData = hqSaRead(saW);
      var gIdx = parseInt(el.getAttribute('data-g'), 10);
      if (el.classList.contains('hq-sa-gadd')) {
        saData.push({ name: '', vals: [{ v: '', imgs: [], useImg: false }] });
      } else if (el.classList.contains('hq-sa-vadd')) {
        if (!saData[gIdx]) saData[gIdx] = { name: '', vals: [] };
        saData[gIdx].vals.push({ v: '', imgs: [], useImg: false });
      } else if (el.classList.contains('hq-sa-gdel')) {
        if (saData.length <= 1) { toast('至少保留一个销售属性', true); return; }
        saData.splice(gIdx, 1);
      } else if (el.classList.contains('hq-sa-vdel')) {
        var valHost = el.closest ? el.closest('.hq-sa-val') : null;
        var vIdx = valHost ? parseInt(valHost.getAttribute('data-v'), 10) : -1;
        if (saData[gIdx] && saData[gIdx].vals.length <= 1) { toast('每个属性至少保留一个属性值', true); return; }
        if (saData[gIdx] && vIdx >= 0) saData[gIdx].vals.splice(vIdx, 1);
      }
      hqSaRerender(saW, saData);
      return;
    }
    var saImgRm = el.getAttribute('data-sa-i');
    if (saImgRm != null) {
      var saW2 = el.closest ? el.closest('.hq-sa') : el.parentElement;
      if (!saW2) return;
      var saData2 = hqSaRead(saW2);
      var sg = parseInt(el.getAttribute('data-sa-g'), 10), sv = parseInt(el.getAttribute('data-sa-v'), 10);
      if (saData2[sg] && saData2[sg].vals[sv]) saData2[sg].vals[sv].imgs.splice(parseInt(saImgRm, 10), 1);
      hqSaRerender(saW2, saData2);
      return;
    }
    if (el.classList && el.classList.contains('hqsku-add')) {
      var stw2 = el.closest ? el.closest('.hqsku') : el.parentElement;
      if (stw2) {
        var tb = stw2.querySelector('.hqsku-tbl tbody');
        if (tb) {
          var tr = document.createElement('tr');
          tr.className = 'hqsku-row';
          var grpAdd = hqSkuGroups(stw2);
          if (!grpAdd.length) grpAdd = [{ key: 'a0', name: '规格' }, { key: 'a1', name: '自定义' }];
          var attrTd = grpAdd.map(function (g) {
            return '<td><input class="hqsku-' + g.key + '" placeholder="' + esc(g.name || '属性值') + '"></td>';
          }).join('');
          var addPlat = stw2.getAttribute('data-plat');
          tr.innerHTML = attrTd +
            '<td><input class="hqsku-price num" type="number" step="0.01" placeholder="价格"></td>' +
            '<td><input class="hqsku-weight num" type="number" step="0.01" placeholder="毛重"></td>' +
            hqSkuTdExtra(addPlat, {}) +
            '<td><input class="hqsku-pack num" type="number" step="0.01" placeholder="打包费"></td>' +
            '<td><input class="hqsku-code" placeholder="' + (hqSkuExtraCols(addPlat) ? '商家SKU编码（心选后台）' : '商家SKU编码') + '"></td>' +
            '<td><input class="hqsku-upc" placeholder="UPC"></td>' +
            '<td><input class="hqsku-short" placeholder="16-30字符"></td>' +
            '<td><button type="button" class="hqsku-del" title="删除此行">×</button></td>';
          tb.appendChild(tr);
          [].slice.call(tb.querySelectorAll('.hqsku-row')).forEach(function (x, i) { x.setAttribute('data-i', i); });
          hqStSync(stw2);
        }
      }
      return;
    }
    var stDel = el.getAttribute('data-hqsku-del');
    if (el.classList && el.classList.contains('hqsku-del')) {
      var stw3 = el.closest ? el.closest('.hqsku') : el.parentElement;
      var tr3 = el.closest ? el.closest('.hqsku-row') : el.parentElement;
      if (stw3 && tr3) {
        var tb3 = stw3.querySelector('.hqsku-tbl tbody');
        if (tb3 && tb3.querySelectorAll('.hqsku-row').length <= 1) { toast('至少保留一行 SKU', true); return; }
        tr3.parentNode.removeChild(tr3);
        [].slice.call(tb3.querySelectorAll('.hqsku-row')).forEach(function (x, i) { x.setAttribute('data-i', i); });
        hqStSync(stw3);
      }
      return;
    }
    if (el.classList && el.classList.contains('hq-stime-add')) {
      var stw4 = el.closest ? el.closest('.hq-stime') : el.parentElement;
      if (stw4) {
        var sl4 = stw4.querySelector('.hq-stime-slots');
        if (sl4) {
          var row4 = document.createElement('div');
          row4.className = 'hq-stime-slot';
          row4.innerHTML = '<input type="time" class="hq-stime-s"><span>→</span><input type="time" class="hq-stime-e">' +
            '<button type="button" class="hq-stime-slot-del">×</button>';
          sl4.appendChild(row4);
          hqStimeSync(stw4);
        }
      }
      return;
    }
    if (el.classList && el.classList.contains('hq-stime-slot-del')) {
      var stw5 = el.closest ? el.closest('.hq-stime') : el.parentElement;
      var row5 = el.closest ? el.closest('.hq-stime-slot') : el.parentElement;
      if (stw5 && row5) {
        var sl5 = stw5.querySelector('.hq-stime-slots');
        if (sl5 && sl5.querySelectorAll('.hq-stime-slot').length <= 1) { toast('至少保留一个时段', true); return; }
        row5.parentNode.removeChild(row5);
        hqStimeSync(stw5);
      }
      return;
    }
  });

  /* 总部商品库 · 新增表单「所属平台」切换：保留已填内容并按目标平台重渲染 */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-act') !== 'hq-form-plat') return;
    if (!HQ_FORM || !HQ_FORM.isNew) return;
    hqFormCollectDraft();
    HQ.formPlat = el.value || HQ.plat;
    hqFormModal(null);
  });

  /* 京东新增表单 · 主体切换（来自主体管理），只记录选择、不重渲染字段 */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute || el.getAttribute('data-act') !== 'hq-form-subject') return;
    HQ.formSubject = el.value || '';
  });

  /* 售后订单 · 平台字段下拉筛选 / 区间（变化即查询） */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.getAttribute) return;
    var act = el.getAttribute('data-act');
    if (act !== 'as-filter' && act !== 'as-range') return;
    var k = el.getAttribute('data-k');
    if (!k) return;
    if (act === 'as-filter') {
      state.as.f[k] = el.value || '';
    } else {
      var p = el.getAttribute('data-p');
      var cur = state.as.f[k] || {};
      cur[p] = el.value || '';
      state.as.f[k] = cur;
    }
    state.as.page = 1;
    render();
  });


  /* 多维看板筛选：统一把 select 值写回对应页面状态 */
  document.addEventListener('change', function (e) {
    var el = e.target;
    if (!el || !el.id || el.id.indexOf('bd') !== 0) return;
    var id = el.id, f = null, menu = '';
    if (id.indexOf('bdCity') === 0) { f = state.cityBoard; menu = 'city_board'; }
    else if (id.indexOf('bdStore') === 0) { f = state.storeBoard; menu = 'store_board'; }
    else if (id.indexOf('bdCh') === 0) { f = state.channelBoard; menu = 'channel_board'; }
    if (!f || !can(menu, 'query')) return;
    var v = el.value;
    if (/Days$/.test(id)) f.days = v;
    else if (/Plat$/.test(id)) f.platform = v;
    else if (/Prov$/.test(id)) {
      f.province = v;
      if (f.city && f.city !== '全部' && v !== '全部' && bdProvince(f.city) !== v) f.city = '全部';
    }
    else if (/City$/.test(id)) f.city = v;
    else if (/Store$/.test(id)) f.store = v;
    else if (/Metric$/.test(id)) f.metric = v;
    else if (id === 'bdCityDate') { f.date = v; f.days = 'date'; }
    f.page = 1;
    render();
  });

  /* 用户数据权限 · 城市 / 门店搜索：直接过滤已渲染标签，保持输入焦点 */
  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id !== 'uCitySearch' && id !== 'uStoreSearch') return;
    var q = (e.target.value || '').trim();
    if (id === 'uCitySearch') USR_CQ = q; else USR_SQ = q;
    var box = id === 'uCitySearch' ? $('#uCityPicker') : $('#uStorePicker');
    if (!box) return;
    var sel = id === 'uCitySearch' ? '.city-opt' : '.store-opt';
    var hit = 0;
    var nodes = box.querySelectorAll(sel);
    for (var i = 0; i < nodes.length; i++) {
      var b = nodes[i];
      var v = b.getAttribute('data-v') || '';
      var text = (b.textContent || '') + ' ' + (b.getAttribute('title') || '');
      var ok = !q || text.indexOf(q) >= 0 || v.indexOf(q) >= 0;
      b.style.display = ok ? '' : 'none';
      if (ok) hit++;
    }
    var empty = box.querySelector('.city-empty');
    if (empty) empty.style.display = hit ? 'none' : '';
  });

  function rerenderKeepFocus(focusId) {
    var val = state[focusId.replace('Search', '')] ? null : null;
    render();
    var el = $('#' + focusId);
    if (el) {
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    }
  }

  /* ============ 商品操作 ============ */
  function findProduct(id) {
    for (var i = 0; i < DB.products.length; i++) if (DB.products[i].id === id) return DB.products[i];
    return null;
  }

  /* ---------- 门店商品：库存快捷修改 / 批量修改 ---------- */
  function prodSelectedIds() {
    return Object.keys(state.products.selected || {}).filter(function (id) { return !!findProduct(id); });
  }
  function prodRefreshSelUI() {
    var ids = prodSelectedIds();
    var info = $('#prodSelInfo');
    if (info) info.textContent = ids.length ? ('已选 ' + ids.length + ' 条') : '未选';
    var all = $('#prodSelAll');
    if (all) {
      var boxes = $$('.prod-row-sel');
      all.checked = boxes.length > 0 && [].every.call(boxes, function (b) { return !!b.checked; });
    }
  }
  function prodAfterStock() {
    PROD_META = buildProdMeta(DB.products);
    state.products.selected = {};
  }
  function openProductPriceModal(id) {
    var p = findProduct(id);
    if (!p) return;
    openModal('<div class="modal-head"><div><h3>修改价格</h3><p>' + esc(p.platform) + ' · ' + esc(p.store) + ' · sku ' + esc(p.sku) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>商品名称</label><div class="hq-ro">' + esc(p.name) + '</div></div>' +
      '<div class="field full"><label>当前价格</label><div class="hq-ro">' + yuan(p.price) + (p.discount != null ? ' · 折后 ' + yuan(p.discount) : ' · 无折扣') + '</div></div>' +
      '<div class="field"><label>新价格（元）<span class="req">*</span></label><input type="number" id="f-price-new" min="0.01" step="0.01" value="' + p.price + '"></div>' +
      '<div class="field"><label>折扣价（元，留空为无折扣）</label><input type="number" id="f-discount-new" min="0.01" step="0.01" value="' + (p.discount != null ? p.discount : '') + '" placeholder="无"></div>' +
      '</div><div class="hq-fhint" style="margin-top:10px">价格为本地演示数据，保存后立即更新列表、价格排序与平均折扣统计；折扣价需大于 0 且低于原价。</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="prod-price-save" data-id="' + esc(p.id) + '">保存价格</button></div>');
  }
  function saveProductPrice(id) {
    var p = findProduct(id);
    if (!p) return;
    var pe = $('#f-price-new');
    var de = $('#f-discount-new');
    var raw = pe ? String(pe.value).trim() : '';
    var price = Number(raw);
    if (raw === '' || !isFinite(price) || price <= 0) { toast('请输入大于 0 的价格', true); return; }
    var dRaw = de ? String(de.value).trim() : '';
    var discount = null;
    if (dRaw !== '') {
      discount = Number(dRaw);
      if (!isFinite(discount) || discount <= 0 || discount >= price) { toast('折扣价需大于 0 且低于原价', true); return; }
      discount = Math.round(discount * 100) / 100;
    }
    price = Math.round(price * 100) / 100;
    p.price = price;
    p.discount = discount;
    toast('「' + p.name.slice(0, 12) + '」价格已更新为 ' + yuan(price) + (discount != null ? '（折后 ' + yuan(discount) + '）' : ''));
    prodAfterStock();
    closeModal();
    render();
  }
  function openProductStockModal(id) {
    var p = findProduct(id);
    if (!p) return;
    openModal('<div class="modal-head"><div><h3>修改库存</h3><p>' + esc(p.platform) + ' · ' + esc(p.store) + ' · sku ' + esc(p.sku) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>商品名称</label><div class="hq-ro">' + esc(p.name) + '</div></div>' +
      '<div class="field"><label>当前库存</label><div class="hq-ro">' + nf(p.stock) + '</div></div>' +
      '<div class="field"><label>新库存 <span class="req">*</span></label><input type="number" id="f-stock-new" min="0" step="1" value="' + p.stock + '"></div>' +
      '</div><div class="hq-fhint" style="margin-top:10px">库存为本地演示数据，保存后立即更新列表与筛选统计；设为 0 不会自动下架商品。</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="prod-stock-save" data-id="' + esc(p.id) + '">保存库存</button></div>');
  }
  function saveProductStock(id) {
    var p = findProduct(id);
    if (!p) return;
    var el = $('#f-stock-new');
    var raw = el ? String(el.value).trim() : '';
    var n = Number(raw);
    if (raw === '' || !isFinite(n) || n < 0 || Math.floor(n) !== n) { toast('请输入不小于 0 的整数库存', true); return; }
    p.stock = n;
    toast('「' + p.name.slice(0, 12) + '」库存已更新为 ' + nf(n));
    prodAfterStock();
    closeModal();
    render();
  }
  function openProductStockBatchModal() {
    var ids = prodSelectedIds();
    if (!ids.length) { toast('请先勾选需要修改库存的商品', true); return; }
    openModal('<div class="modal-head"><div><h3>批量修改库存</h3><p>已勾选 <b>' + ids.length + '</b> 条商品 · 修改仅作用于当前筛选范围内的已选记录</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>修改方式</label><div class="hq-fhint" style="margin-top:0">统一设置：把所选商品库存设为同一数值；增加 / 减少：在各自当前库存上增减。</div>' +
      '<div class="hq-stock-modes">' +
      '<label><input type="radio" name="stockMode" value="set" checked> 统一设置</label>' +
      '<label><input type="radio" name="stockMode" value="add"> 增加</label>' +
      '<label><input type="radio" name="stockMode" value="sub"> 减少</label>' +
      '</div></div>' +
      '<div class="field full"><label>库存数值 <span class="req">*</span></label><input type="number" id="f-stock-batch" min="0" step="1" placeholder="整数，最小 0"></div>' +
      '</div><div class="hq-fhint" style="margin-top:10px">减少后最低为 0，不会出现负库存；库存为 0 不会自动下架商品。</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="prod-stock-batch-save">应用到 ' + ids.length + ' 条商品</button></div>');
  }
  function saveProductStockBatch() {
    var ids = prodSelectedIds();
    if (!ids.length) { toast('没有已选商品', true); return; }
    var modeEl = document.querySelector('input[name="stockMode"]:checked');
    var mode = modeEl ? modeEl.value : 'set';
    var el = $('#f-stock-batch');
    var raw = el ? String(el.value).trim() : '';
    var n = Number(raw);
    if (raw === '' || !isFinite(n) || n < 0 || Math.floor(n) !== n) { toast('请输入不小于 0 的整数库存', true); return; }
    var changed = 0;
    ids.forEach(function (id) {
      var p = findProduct(id);
      if (!p) return;
      p.stock = mode === 'add' ? p.stock + n : (mode === 'sub' ? Math.max(0, p.stock - n) : n);
      changed++;
    });
    var modeText = mode === 'add' ? ('增加 ' + nf(n)) : (mode === 'sub' ? ('减少 ' + nf(n)) : ('设为 ' + nf(n)));
    toast('已对 ' + changed + ' 条商品' + modeText + '库存');
    prodAfterStock();
    closeModal();
    render();
  }

  function openProductModal(id) {
    var p = id ? findProduct(id) : null;
    var PXc = window.RZ_PRODUCTS || {};
    var cats = (PXc.cats || []).map(function (c) { return c[1]; });
    var scs = PXc.storeCats || ['未分类'];
    var stores = (PXc.stores || []).slice(0, 600);
    var plats = PXc.platforms || ['京东秒送', '淘宝闪购', '美团闪购'];

    openModal('<div class="modal-head"><div><h3>' + (p ? '编辑平台商品' : '新增平台商品') + '</h3>' +
      '<p>' + (p ? '修改后将同步至该平台门店，同步时效约 1-3 分钟' : '新增记录需选择所属平台与门店，保存后可在列表中上架') + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>商品名称 <span class="req">*</span></label><input type="text" id="f-name" value="' + (p ? esc(p.name) : '') + '" placeholder="与平台端一致的商品标题"></div>' +

      (p
        ? '<div class="field"><label>所属平台</label><input type="text" value="' + esc(p.platform) + '" readonly></div>' +
        '<div class="field"><label>门店</label><input type="text" value="' + esc(p.store) + '（' + p.storeId + '）" readonly></div>'
        : '<div class="field"><label>所属平台 <span class="req">*</span></label><select id="f-platform">' + plats.map(function (x) {
          return '<option>' + x + '</option>';
        }).join('') + '</select></div>' +
        '<div class="field"><label>门店 <span class="req">*</span></label><select id="f-store">' + stores.map(function (s, i) {
          return '<option value="' + i + '">' + esc(s[1]) + '（' + s[0] + ' · ' + esc(s[2]) + '）</option>';
        }).join('') + '</select></div>') +

      '<div class="field"><label>商品类目</label><select id="f-cat">' + cats.map(function (c) {
        return '<option' + (p && p.category === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>店内分类</label><select id="f-storecat">' + scs.map(function (c) {
        return '<option' + (p && p.storeCat === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>sku_id</label><input type="text" id="f-sku" value="' + (p ? p.sku : '') + '" placeholder="平台商品 ID"' + (p ? ' readonly' : '') + '></div>' +
      '<div class="field"><label>店内码 / 货号</label><input type="text" id="f-code" value="' + (p ? esc(p.code === '—' ? '' : p.code) : '') + '" placeholder="例：NFSQ5L"></div>' +
      '<div class="field"><label>规格名称</label><input type="text" id="f-spec" value="' + (p ? esc(p.spec === '—' ? '' : p.spec) : '') + '" placeholder="例：5L*4 桶"></div>' +
      '<div class="field"><label>售卖状态</label><select id="f-status"><option' + (p && p.selling ? ' selected' : '') + '>售卖中</option><option' + (p && !p.selling ? ' selected' : '') + '>已下架</option></select></div>' +
      '<div class="field"><label>价格（元）<span class="req">*</span></label><input type="number" id="f-price" value="' + (p ? p.price : '') + '" placeholder="0.00"></div>' +
      '<div class="field"><label>折扣价（元，留空为无折扣）</label><input type="number" id="f-discount" value="' + (p && p.discount != null ? p.discount : '') + '" placeholder="无"></div>' +
      '<div class="field"><label>库存</label><input type="number" id="f-stock" value="' + (p ? p.stock : '999') + '"></div>' +
      '<div class="field"><label>力荐</label><select id="f-rec"><option' + (p && p.recommend ? ' selected' : '') + '>是</option><option' + (!p || !p.recommend ? ' selected' : '') + '>否</option></select></div>' +
      '<div class="field full"><label>可售时间</label><select id="f-selltime">' + ((window.RZ_PRODUCTS && window.RZ_PRODUCTS.sellTimes) || ['营业全时段']).map(function (t) {
        return '<option' + (p && p.sellTime === t ? ' selected' : '') + '>' + esc(t) + '</option>';
      }).join('') + '</select></div>' +
      '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn primary" data-act="prod-save" data-id="' + (p ? p.id : '') + '">保存商品</button></div>');
  }

  function saveProduct(id) {
    var name = $('#f-name').value.trim();
    var price = Number($('#f-price').value);
    if (!name) { toast('请填写商品名称', true); return; }
    if (!price || price <= 0) { toast('请填写正确的价格', true); return; }

    var cat = $('#f-cat').value;
    var storeCat = $('#f-storecat').value;
    var code = $('#f-code').value.trim() || '—';
    var spec = $('#f-spec').value.trim() || '—';
    var discRaw = $('#f-discount').value.trim();
    var discount = discRaw === '' ? null : Number(discRaw);
    var stock = Math.max(0, Number($('#f-stock').value) || 0);
    var selling = $('#f-status').value === '售卖中';
    var isNotice = cat === '信息公告';

    if (id) {
      var p = findProduct(id);
      if (!p) return;
      p.name = name; p.category = cat; p.storeCat = storeCat; p.code = code; p.spec = spec;
      p.price = price; p.discount = discount; p.stock = stock; p.selling = selling;
      p.status = selling ? '售卖中' : '已下架';
      p.recommend = $('#f-rec').value === '是';
      p.sellTime = $('#f-selltime').value;
      p.isNotice = isNotice;
      toast('商品「' + name.slice(0, 12) + '」已更新');
    } else {
      var PXc = window.RZ_PRODUCTS || {};
      var storeSel = $('#f-store');
      var st = (PXc.stores || [])[Number(storeSel.value)] || ['', '', ''];
      var NEWP = {
        id: 'N' + Date.now(), name: name, sku: $('#f-sku').value.trim() || String(90000000000 + Math.floor(Math.random() * 999999999)),
        code: code, spec: spec, platform: $('#f-platform').value, platIdx: 0,
        storeId: st[0], store: st[1], city: st[2],
        category: cat, catId: (PXc.cats || []).filter(function (c) { return c[1] === cat; }).map(function (c) { return c[0]; })[0] || '',
        storeCat: storeCat, price: price, discount: discount, stock: stock,
        selling: selling, status: selling ? '售卖中' : '已下架',
        sales30: 0, listed: new Date().toISOString().slice(0, 10),
        sellTime: $('#f-selltime').value, recommend: $('#f-rec').value === '是',
        nearExp: '', isNotice: isNotice, img: '有', shipMode: '正常售卖', subCatCount: 1
      };
      DB.products.unshift(NEWP);
      ALL_DATA.products.unshift(NEWP);
      toast('商品已创建，可在列表中上架');
    }
    closeModal();
    render();
  }

  function toggleProduct(id) {
    var p = findProduct(id);
    if (!p) return;
    if (p.selling) {
      p.selling = false; p.status = '已下架';
      toast('已下架，该平台门店端将不可售');
    } else {
      if (p.stock === 0) { toast('库存为 0，请先补货再上架', true); return; }
      p.selling = true; p.status = '售卖中';
      toast('已上架，正在推送至平台');
    }
    render();
  }

  function openProductDrawer(id) {
    var p = findProduct(id);
    if (!p) return;
    var rows = [
      ['所属平台', p.platform], ['门店ID', p.storeId], ['门店名称', p.store], ['省份/城市', p.city],
      ['商品名称', p.name], ['店内码/货号', p.code], ['sku_id', p.sku], ['首次上线时间', p.listed || '—'],
      ['规格名称', p.spec], ['商品类目名称', p.category], ['商品类目ID', p.catId || '—'],
      ['店内分类', p.storeCat], ['所处店内分类数量', p.subCatCount],
      ['价格', yuan(p.price)], ['折扣价', p.discount != null ? yuan(p.discount) : '无'],
      ['库存', nf(p.stock)], ['售卖状态', p.status],
      ['月售', p.sales30 + ' 件'], ['商品图片', p.img], ['发货模式', p.shipMode],
      ['可售时间', p.sellTime], ['力荐', p.recommend ? '是' : '否'],
      ['生产日期', p.prodDate || '—'], ['到期日期', p.expDate || '—'],
      ['是否过期', p.expired || '—'], ['是否临期', p.nearExp || '—']
    ];
    openDrawer('<div class="drawer-head"><div><h3>' + esc(p.name) + '</h3><p>' + esc(p.platform) + ' · ' + esc(p.store) + ' · sku ' + p.sku + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;gap:8px;margin-bottom:16px">' + statusPill(p.status) + platChip(p.platform) +
      (p.recommend ? '<span class="chip" style="color:var(--gold);border-color:#EBD9A8;background:#FDF8EA">力荐</span>' : '') +
      (p.isNotice ? '<span class="chip">信息公告</span>' : '') + '</div>' +
      '<div class="section-title">价格与库存</div>' +
      '<div style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">' +
      [['价格', yuan(p.price)], ['折扣价', p.discount != null ? yuan(p.discount) : '无'], ['库存', nf(p.stock)], ['月售', p.sales30 + ' 件']]
        .map(function (x) {
          return '<div style="background:#FAFDFC;border:1px solid var(--line);border-radius:10px;padding:10px 12px">' +
            '<div style="font-size:11.5px;color:var(--muted)">' + x[0] + '</div>' +
            '<div style="font-size:15px;font-weight:600;margin-top:2px">' + x[1] + '</div></div>';
        }).join('') + '</div>' +
      '<div class="section-title">平台商品字段（源表 26 列）</div><dl class="dl">' +
      rows.map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join('') +
      '</dl></div>' +
      '<div class="drawer-foot"><button class="btn" data-act="prod-edit" data-id="' + p.id + '">编辑商品</button>' +
      '<button class="btn primary" data-act="prod-toggle" data-id="' + p.id + '">' + (p.selling ? '下架' : '上架') + '</button></div>');
  }

  /* 导出当前筛选结果为 CSV（与源表字段一致；与下载中心共用同一份真实数据生成逻辑） */
  function exportProductsCsv() {
    var r = buildExportCsv('products');
    downloadCsv(r.text, '平台商品数据_' + new Date().toISOString().slice(0, 10) + '.csv');
    toast('已导出 ' + nf(r.lines - 1) + ' 条商品记录');
  }

  function exportStoresCsv() {
    var r = buildExportCsv('stores');
    downloadCsv(r.text, '门店信息列表_' + new Date().toISOString().slice(0, 10) + '.csv');
    toast('已导出 ' + nf(r.lines - 1) + ' 条门店记录');
  }

  /* ============ 订单操作 ============ */
  function findOrder(no) { return DB.orders.filter(function (o) { return o.no === no; })[0]; }

  /* 订单详情（字段口径：订单管理数据.xlsx） */
  function openOrderDrawer(no) {
    var o = findOrder(no);
    if (!o) return;
    var itemsHTML = o.items.map(function (it) {
      return '<div style="display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px dashed var(--line-2)">' +
        '<div style="flex:1;min-width:0"><div style="font-size:12.8px;color:var(--ink);font-weight:500;line-height:1.5">' + esc(it.name) + '</div>' +
        '<div class="cell-sub mono">商品销售数量 ' + it.qty + '</div></div>' +
        '<div style="font-weight:600;font-size:13px;white-space:nowrap">× ' + it.qty + '</div></div>';
    }).join('');

    var st = STORES.filter(function (x) { return x.storeId === o.storeId; })[0];
    var tl = '';
    tl += '<div class="tl-item done"><div class="tl-t">订单创建</div><div class="tl-d mono">' + o.time + ' · ' + o.platform + '</div></div>';
    if (o.status === '订单取消') {
      tl += '<div class="tl-item now"><div class="tl-t">订单取消</div><div class="tl-d">' +
        (o.ship === '已取消' ? '平台侧取消并终止配送' : '订单取消 · 取消前配送状态：' + o.ship) + '</div></div>';
    } else {
      tl += '<div class="tl-item done"><div class="tl-t">平台接单</div><div class="tl-d">订单状态：' + o.status + '</div></div>';
      tl += '<div class="tl-item ' + (o.ship === '已送达' ? 'done' : 'now') + '"><div class="tl-t">配送</div><div class="tl-d">' + o.ship + '</div></div>';
      tl += '<div class="tl-item ' + (o.status === '订单完成' ? 'done' : '') + '"><div class="tl-t">交易完成</div>' +
        '<div class="tl-d mono">' + (o.status === '订单完成' ? o.finish : '待完成') + '</div></div>';
    }

    openDrawer('<div class="drawer-head"><div><h3>订单详情</h3><p class="mono">' + o.no + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;align-items:center;gap:9px;margin-bottom:16px;flex-wrap:wrap">' + statusPill(o.status) + statusPill(o.ship) +
      platChip(o.platform) +
      '<span style="margin-left:auto;font-size:12px;color:var(--muted)">' + shortTime(o.time) + '</span></div>' +
      '<div class="section-title">订单商品 · ' + o.items.length + ' 种 / ' + o.qty + ' 件</div>' + itemsHTML +
      '<div style="display:flex;justify-content:space-between;padding:12px 0;font-size:13px"><span style="color:var(--muted)">订单总金额</span>' +
      '<b style="font-size:18px">' + yuan(o.amount) + '</b></div>' +
      '<div class="section-title">订单信息</div><dl class="dl">' +
      '<dt>订单编号</dt><dd class="mono">' + o.no + '</dd>' +
      '<dt>所属平台</dt><dd>' + platChip(o.platform) + '</dd>' +
      '<dt>店铺名称</dt><dd>' + esc(o.store) + '</dd>' +
      '<dt>店铺ID</dt><dd class="mono">' + esc(o.storeId) + '</dd>' +
      '<dt>店铺所在城市</dt><dd>' + esc(o.city) + '</dd>' +
      '<dt>下单时间</dt><dd class="mono">' + o.time + '</dd>' +
      '<dt>订单完成时间</dt><dd class="mono">' + (o.finish || '—') + '</dd>' +
      '<dt>订单状态</dt><dd>' + statusPill(o.status) + '</dd>' +
      '<dt>订单配送状态</dt><dd>' + statusPill(o.ship) + '</dd>' +
      '<dt>商品销售数量</dt><dd>' + o.qty + ' 件（' + o.items.length + ' 种商品）</dd>' +
      '</dl>' +
      '<div class="section-title">订单流转</div><div class="timeline">' + tl + '</div>' +
      '</div><div class="drawer-foot">' +
      (st ? '<button class="btn" data-act="store-detail" data-id="' + st.id + '">查看门店档案</button>' : '') +
      (o.status === '订单已处理' && o.ship === '用户提交订单' ? '<button class="btn" data-act="order-ship" data-id="' + o.no + '">立即发货</button>' : '') +
      '<button class="btn primary" data-close>关闭</button></div>');
  }

  function openShipModal(no) {
    var o = findOrder(no);
    if (!o) return;
    openModal('<div class="modal-head"><div><h3>订单发货</h3><p class="mono">' + o.no + ' · ' + yuan(o.amount) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="notice info" style="margin-bottom:16px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>该订单在平台侧仍为「用户提交订单」，发货后配送状态同步为「配送员已经接单」，门店：' + esc(o.store) + '。</div></div>' +
      '<div class="form-grid"><div class="field"><label>配送方式</label><select id="f-logi"><option>平台骑手</option><option>门店自配送</option><option>顺丰同城</option><option>门店自提</option></select></div>' +
      '<div class="field"><label>运单号 / 骑手单号 <span class="req">*</span></label><input type="text" id="f-track" placeholder="请输入运单号"></div>' +
      '<div class="field full"><label>发货备注</label><textarea id="f-shipnote" placeholder="选填，可填写包装要求等"></textarea></div></div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn primary" data-act="do-ship" data-id="' + o.no + '">确认发货</button></div>');
  }

  function openTrackModal(no) {
    var o = findOrder(no);
    if (!o) return;
    var track = /^订单取消/.test(o.status) ? '—' : (o.no + '-' + o.storeId);
    openModal('<div class="modal-head"><div><h3>配送状态</h3><p class="mono">' + track + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="timeline">' +
      '<div class="tl-item done"><div class="tl-t">用户提交订单</div><div class="tl-d mono">' + o.time + '</div></div>' +
      '<div class="tl-item ' + (o.ship === '用户提交订单' ? 'now' : 'done') + '"><div class="tl-t">平台派单</div><div class="tl-d">' + (o.ship === '用户提交订单' ? '等待平台派单' : '已派单至 ' + esc(o.store)) + '</div></div>' +
      '<div class="tl-item ' + (o.ship === '配送员已经接单' ? 'now' : (o.ship === '配送中' || o.ship === '已送达' ? 'done' : '')) + '"><div class="tl-t">配送员已经接单</div><div class="tl-d">' + (o.ship === '配送员已经接单' ? '骑手取货中' : (o.ship === '配送中' || o.ship === '已送达' ? '已接单' : '待接单')) + '</div></div>' +
      '<div class="tl-item ' + (o.ship === '配送中' ? 'now' : (o.ship === '已送达' ? 'done' : '')) + '"><div class="tl-t">配送中</div><div class="tl-d">' + (o.ship === '配送中' ? '骑手配送中 · ' + esc(o.city) : (o.ship === '已送达' ? '已送达' : '未开始')) + '</div></div>' +
      '<div class="tl-item ' + (o.ship === '已送达' ? 'done' : '') + '"><div class="tl-t">已送达</div><div class="tl-d mono">' + (o.ship === '已送达' ? (o.finish || '—') : '未送达') + '</div></div>' +
      '</div><div style="font-size:11.8px;color:var(--muted);margin-top:10px">数据源未提供骑手 / 物流单号，轨迹按订单配送状态回放。</div></div>' +
      '<div class="modal-foot"><button class="btn primary" data-close>知道了</button></div>');
  }

  /* 导出订单（按商品明细展开，与源表结构一致；与下载中心共用同一份真实数据生成逻辑） */
  function exportOrdersCsv(all) {
    var r = buildExportCsv('orders', { all: !!all });
    downloadCsv(r.text, '订单管理数据_' + new Date().toISOString().slice(0, 10) + '.csv');
    toast('已导出 ' + nf(r.lines - 1) + ' 行商品明细');
  }

  function closeOrder(no) {
    var o = findOrder(no);
    if (!o) return;
    o.status = '订单取消';
    o.ship = '已取消';
    closeDrawer();
    toast('订单 ' + no + ' 已标记为取消');
    render();
  }

  /* ============ 页面：售后订单（按平台维度，字段源自京东/美团真实售后文件） ============ */
  function asSc() { return AS_SCHEMA[state.as.plat] || AS_SCHEMA[AS_PLATFORMS[0]]; }
  function asPlats() {
    var sc = scopeList();
    return AS_PLATFORMS.filter(function (p) { return !sc.length || sc.indexOf(p) >= 0; });
  }
  function asInTab(a, tab) {
    if (tab === '全部') return true;
    return a.status === tab;
  }
  function asFiltered(plat) {
    var f = state.as, q = (f.q || '').trim().toLowerCase();
    return DB.aftersales.filter(function (a) {
      if (plat && a.platform !== plat) return false;
      if (!asInTab(a, f.status)) return false;
      var sc = AS_SCHEMA[a.platform] || {};
      if (f.q) {
        var keys = sc.searchKeys || ['no', 'orderNo', 'store', 'reason'];
        var hay = keys.map(function (k) { return a[k] || ''; }).join(' ').toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (f.f) {
        var filters = sc.filters || [];
        for (var k in f.f) {
          var val = f.f[k];
          if (val === '' || val == null) continue;
          var fd = null;
          filters.forEach(function (x) { if (x.k === k) fd = x; });
          if (!fd) continue;
          var got = fd.get(a);
          if (fd.t === 'range') {
            if (val.min !== '' && val.min != null && got < Number(val.min)) return false;
            if (val.max !== '' && val.max != null && got > Number(val.max)) return false;
          } else if (fd.t === 'date') {
            if (val.from && got < val.from) return false;
            if (val.to && got > val.to) return false;
          } else if (String(got) !== String(val)) return false;
        }
      }
      return true;
    });
  }
  function asFilterHTML() {
    var sc = asSc(), f = state.as;
    var quick = (sc.filters || []).filter(function (x) { return !x.more; });
    var more = (sc.filters || []).filter(function (x) { return x.more; });
    function ctrl(fd) {
      var val = (f.f || {})[fd.k];
      if (fd.t === 'sel') {
        var opts = [];
        DB.aftersales.forEach(function (a) { if (a.platform === state.as.plat) { var v = fd.get(a); if (v && opts.indexOf(String(v)) < 0) opts.push(String(v)); } });
        opts.sort(function (a, b) { return a.localeCompare(b, 'zh-CN'); });
        return '<label class="hq-f"><span>' + esc(fd.l) + '</span><select data-act="as-filter" data-k="' + esc(fd.k) + '">' +
          '<option value="">全部</option>' + opts.map(function (o) {
            return '<option' + (String(val) === o ? ' selected' : '') + '>' + esc(o) + '</option>';
          }).join('') + '</select></label>';
      }
      var o = val || {};
      if (fd.t === 'range') {
        return '<div class="hq-f hq-f-range"><span>' + esc(fd.l) + '</span>' +
          '<input type="number" step="any" data-act="as-range" data-k="' + esc(fd.k) + '" data-p="min" value="' + esc(o.min || '') + '" placeholder="最小">' +
          '<i>~</i><input type="number" step="any" data-act="as-range" data-k="' + esc(fd.k) + '" data-p="max" value="' + esc(o.max || '') + '" placeholder="最大"></div>';
      }
      return '<div class="hq-f hq-f-range"><span>' + esc(fd.l) + '</span>' +
        '<input type="date" data-act="as-range" data-k="' + esc(fd.k) + '" data-p="from" value="' + esc(o.from || '') + '">' +
        '<i>~</i><input type="date" data-act="as-range" data-k="' + esc(fd.k) + '" data-p="to" value="' + esc(o.to || '') + '"></div>';
    }
    var h = '<div class="hq-filter"><div class="hq-frow">' +
      '<label class="hq-f hq-f-kw"><span>关键词</span><input id="asSearch" type="text" autocomplete="off" placeholder="' +
      esc(sc.kwHint) + '" value="' + esc(f.q || '') + '"></label>' + quick.map(ctrl).join('') + '</div>';
    if (more.length) {
      h += '<div class="hq-frow hq-frow-more"' + (f.more ? '' : ' style="display:none"') + '>' + more.map(ctrl).join('') + '</div>';
      h += '<div class="hq-fbar"><span class="hq-fcount">' + nf(asFiltered(state.as.plat).length) + ' / ' +
        nf(DB.aftersales.filter(function (a) { return a.platform === state.as.plat; }).length) + ' 条</span>' +
        '<button class="link-btn" data-act="as-more">' + (f.more ? '收起更多筛选' : '更多筛选') + '</button>' +
        '<button class="hq-mini" data-act="as-reset">重置条件</button></div>';
    } else {
      h += '<div class="hq-fbar"><span class="hq-fcount">' + nf(asFiltered(state.as.plat).length) + ' 条</span></div>';
    }
    return h + '</div>';
  }

  function pageAftersales() {
    var f = state.as;
    var plats = asPlats();
    if (!plats.length || plats.indexOf(f.plat) < 0) f.plat = plats[0] || AS_PLATFORMS[0];
    var sc = asSc();
    var tabs = sc.tabs || ['全部'];
    if (tabs.indexOf(f.status) < 0) f.status = '全部';
    var base = DB.aftersales.filter(function (a) { return a.platform === f.plat; });
    var list = asFiltered(f.plat);
    var per = 20;
    var page = Math.min(f.page, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    var refundSum = list.reduce(function (x, y) { return x + (y.amount || 0); }, 0);
    var rr = AS_META.refundRate.toFixed(2);

    var html = '<div class="page-head"><div><h1>售后订单管理</h1><p>售后 ' + nf(AS_ALL.length) +
      ' 单（京东 ' + nf((window.AS_DATA && window.AS_DATA.platforms['京东秒送'] || {}).count || 0) +
      ' · 美团 ' + nf((window.AS_DATA && window.AS_DATA.platforms['美团闪购'] || {}).count || 0) +
      '）· 本范围退款 ' + yuan(refundSum) + ' · 退款率 ' + rr + '%</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="export" data-type="aftersales">导出售后单</button></div></div>';

    /* 平台页签（全局维度，参考总部商品库） */
    html += '<div class="hq-tabs">' + plats.map(function (p) {
      var n = DB.aftersales.filter(function (a) { return a.platform === p; }).length;
      return '<button class="hq-tab' + (f.plat === p ? ' on' : '') + '" data-act="as-plat" data-k="' + esc(p) + '">' +
        '<span>' + esc(p) + '</span><b>' + nf(n) + '</b></button>';
    }).join('') + '</div>';

    html += '<div class="grid-2" style="grid-template-columns:1fr 1fr 1fr;gap:14px">' +
      miniStat('当前平台售后单', nf(base.length) + ' 单', esc(f.plat) + ' · 真实售后文件', 'amber') +
      miniStat('本范围退款金额', yuan(refundSum), '按当前筛选条件汇总', 'blue') +
      miniStat('退款率', rr + '%', '退款额 / 范围内订单 GMV', 'green') + '</div>';

    html += '<section class="card"><div class="tabs">';
    tabs.forEach(function (s) {
      var n = s === '全部' ? base.length : base.filter(function (a) { return a.status === s; }).length;
      html += '<button class="' + (f.status === s ? 'active' : '') + '" data-act="as-tab" data-v="' + s + '">' + s + '<span class="cnt">' + n + '</span></button>';
    });
    html += '</div>' + asFilterHTML();

    if (!rows.length) {
      html += emptyState('暂无售后单', '当前筛选条件下没有记录');
    } else {
      var head = sc.cols.map(function (c) { return '<th' + (c.t === 'money' ? ' class="num"' : '') + '>' + esc(c.l) + '</th>'; }).join('');
      head += '<th>操作</th>';
      html += '<div class="table-wrap"><table><thead><tr>' + head + '</tr></thead><tbody>';
      rows.forEach(function (a) {
        html += '<tr>';
        sc.cols.forEach(function (c) {
          var v = a[c.k];
          if (c.t === 'money') html += '<td class="num strong" style="color:var(--red)">' + yuan(v) + '</td>';
          else if (c.t === 'mono') html += '<td><span class="cell-main mono">' + esc(v || '—') + '</span>' + (c.sub && a[c.sub] ? '<span class="cell-sub">' + esc(a[c.sub]) + '</span>' : '') + '</td>';
          else if (c.t === 'pill') html += '<td><span class="pill plain">' + esc(v || '—') + '</span></td>';
          else if (c.t === 'status') html += '<td>' + statusPill(v || '—') + '</td>';
          else if (c.t === 'text') html += '<td>' + esc(v || '—') + (c.sub ? '<span class="cell-sub">' + esc(a[c.sub] || '') + '</span>' : '') + '</td>';
          else if (c.t === 'desc') html += '<td><span class="as-desc" title="' + esc(v || '') + '">' + esc(v || '—') + '</span></td>';
          else html += '<td class="mono">' + esc(v || '—') + '</td>';
        });
        html += '<td><div class="row-actions"><button class="link-btn" data-act="as-detail" data-id="' + esc(a._id) + '">详情</button>' +
          '<button class="link-btn" data-act="as-audit" data-id="' + esc(a._id) + '">复核</button></div></td></tr>';
      });
      html += '</tbody></table></div>' + pager(list.length, page, per, 'as-page');
    }
    html += '</section>';
    return html;
  }

  function miniStat(label, value, desc, tone) {
    return '<div class="card" style="padding:15px 18px"><div style="font-size:12.3px;color:var(--muted)">' + label + '</div>' +
      '<div style="font-size:22px;font-weight:600;margin:4px 0 2px">' + value + '</div>' +
      '<div style="font-size:11.5px;color:var(--muted)">' + desc + '</div></div>';
  }

  function findAs(id) { return DB.aftersales.filter(function (a) { return a._id === id || a.no === id; })[0]; }

  function openAsDrawer(id) {
    var a = findAs(id);
    if (!a) return;
    var sc = AS_SCHEMA[a.platform] || {};
    var d = window.AS_DATA && window.AS_DATA.platforms[a.platform] || { cols: [] };
    /* 按平台原生字段逐项展示（真实文件字段） */
    var fields = (d.cols || []).map(function (c) {
      var v = a.raw[c.k] != null ? a.raw[c.k] : '';
      if (c.t === 'money') v = v ? yuan(v) : '—';
      return '<dt>' + esc(c.l) + '</dt><dd' + (c.t === 'mono' || c.t === 'id' ? ' class="mono"' : '') + '>' + (v ? esc(v) : '—') + '</dd>';
    }).join('');
    openDrawer('<div class="drawer-head"><div><h3>售后详情</h3><p class="mono">' + esc(a.no) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;align-items:center;gap:9px;margin-bottom:16px">' + statusPill(a.status) +
      '<span class="pill plain">' + esc(a.type || '—') + '</span><span class="chip">' + esc(a.platform) + '</span>' +
      '<span style="margin-left:auto;font-size:19px;font-weight:600;color:var(--red)">' + yuan(a.amount) + '</span></div>' +
      '<div class="section-title">平台原始字段 · ' + esc(a.platform) + '</div><dl class="dl">' + fields + '</dl>' +
      '<div class="section-title">数据口径</div><div style="font-size:12.3px;color:var(--muted);line-height:1.75;background:#FAFDFC;border:1px solid var(--line);border-radius:10px;padding:12px">' +
      '字段与数值来自「' + esc((window.AS_DATA && window.AS_DATA.sources[a.platform]) || a.platform) +
      '」原始文件；城市由门店档案按门店ID补齐（如源文件未提供）。审核为运营复核演示操作，不修改原始记录。</div>' +
      '</div><div class="drawer-foot">' +
      '<button class="btn primary" data-act="as-audit" data-id="' + esc(a._id) + '">复核</button>' +
      '<button class="btn" data-close>关闭</button>' +
      '</div>');
  }

  function openAuditModal(no) {
    var a = findAs(no);
    if (!a) return;
    openModal('<div class="modal-head"><div><h3>售后审核</h3><p>' + a.no + ' · ' + a.type + ' · ' + yuan(a.amount) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body">' +
      '<div class="notice' + (a.amount > 300 ? '' : ' info') + '" style="margin-bottom:16px">' +
      '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>' + (a.amount > 300 ? '退款金额超过 300 元，系统将记录审核人并同步财务复核。' : '该单金额较小，审核通过后系统自动发起原路退款。') + '</div></div>' +
      '<div class="form-grid">' +
      '<div class="field"><label>审核结果</label><select id="f-audit"><option value="1">通过</option><option value="0">拒绝</option></select></div>' +
      '<div class="field"><label>退款金额（元）</label><input type="number" id="f-refund" value="' + a.amount + '"></div>' +
      '<div class="field full"><label>审核说明</label><textarea id="f-auditnote" placeholder="填写审核依据，客户将在售后详情中看到">符合七天无理由退货条件，商品未拆封。</textarea></div>' +
      '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="as-submit" data-id="' + a.no + '">提交审核</button></div>');
  }

  function submitAudit(id) {
    var a = findAs(id);
    if (!a) return;
    var pass = $('#f-audit') && $('#f-audit').value === '1';
    /* 运营复核演示：不修改原始售后文件的真实状态与金额 */
    closeModal(); closeDrawer();
    toast(pass ? '复核已通过，已记录处理意见' : '已标记该售后单需跟进', !pass);
  }

  /* ============ 页面：门店管理 ============ */
  /* —— 拉取渠道店铺：二级面板（所属平台 + 平台主体联动） —— */
  var STORE_PULL = { platform: '京东秒送', subject: '' };
  function openStorePullModal() {
    if (STORE_PULL.platform === '京东秒送' && !STORE_PULL.subject) {
      var jd = subjectOptions('京东秒送');
      STORE_PULL.subject = jd[0] || '';
    }
    var subs = subjectOptions(STORE_PULL.platform);
    if (subs.indexOf(STORE_PULL.subject) < 0) STORE_PULL.subject = subs[0] || '';
    openModal('<div class="modal-head"><div><h3>拉取渠道店铺</h3><p>按所属平台与平台主体，从渠道拉取店铺列表到本地门店档案</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>所属平台 <span class="req">*</span></label>' +
      '<select id="pullPlatform">' + SUBJECT_PLATFORMS.map(function (p) {
        return '<option' + (STORE_PULL.platform === p ? ' selected' : '') + '>' + p + '</option>';
      }).join('') + '</select>' +
      '<div class="hq-fhint">选择要拉取店铺的渠道平台</div></div>' +
      '<div class="field full"><label>平台主体 <span class="req">*</span></label>' +
      '<select id="pullSubject">' + (subs.length ? subs.map(function (s) {
        return '<option' + (STORE_PULL.subject === s ? ' selected' : '') + '>' + esc(s) + '</option>';
      }).join('') : '') + '</select>' +
      '<div class="hq-fhint">' + (subs.length ? '同一平台可接入多个账号主体，选择本次拉取使用的主体' : '该平台暂无已配置主体，请先到「系统管理 → 主体管理」添加') + '</div></div>' +
      '</div><div class="hq-fhint" style="margin-top:10px">拉取为演示操作：将按所选平台与主体模拟同步店铺，不会改动当前门店档案数据。</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="store-pull-confirm">开始拉取</button></div>');
  }
  function submitStorePull() {
    var plat = STORE_PULL.platform, sub = STORE_PULL.subject;
    if (!plat || !sub) { toast('请先选择所属平台与平台主体', true); return; }
    toast('已发起拉取：' + plat + ' · ' + sub + '（演示，未新增门店数据）');
    closeModal();
  }
  /* ============ 门店营业状态切换（列表操作按钮 + 二次确认） ============ */
  function storeStatusToggleBtn(s) {
    if (s.status === '已下线') return '<button class="link-btn" disabled title="已下线门店不可修改营业状态">修改营业状态</button>';
    return '<button class="link-btn" data-act="store-status" data-id="' + s.id + '">修改营业状态</button>';
  }
  function openStoreStatusModal(id) {
    var s = STORES.filter(function (x) { return x.id === id; })[0];
    if (!s || s.status === '已下线') return;
    var to = s.status === '营业中' ? '休息' : (s.status === '休息' ? '营业中' : '');
    if (!to) return;
    openModal('<div class="modal-head"><div><h3>修改营业状态</h3><p>' + esc(s.name) + ' · ' + esc(s.platform) + ' · 商家编码 ' + esc(s.storeId) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><p class="hq-del-t">从 <b>' + esc(s.status) + '</b> 状态改为 <b>' + esc(to) + '</b></p>' +
      '<div class="notice info" style="margin-top:12px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>确认后将立即更新该门店在当前平台的营业状态，并同步概览统计。</div></div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="store-status-ok" data-id="' + esc(id) + '">确认</button></div>');
  }
  function confirmStoreStatus(id) {
    var s = STORES.filter(function (x) { return x.id === id; })[0];
    if (!s || s.status === '已下线') { closeModal(); return; }
    var from = s.status;
    var to = from === '营业中' ? '休息' : (from === '休息' ? '营业中' : '');
    if (!to) { closeModal(); return; }
    s.status = to;
    if (to === '营业中') s.reason = '';
    STORE_META = buildStoreMeta(STORES);
    closeModal();
    render();
    toast('营业状态已从' + from + '改为' + to);
  }

  /* ============ 页面：门店管理（数据汇总 + 查询条件 + 数据列表） ============ */
  function storeQuery() {
    var f = state.stores, q = (f.q || '').trim().toLowerCase();
    var list = STORES.filter(function (s) {
      if (f.platform !== '全部' && s.platform !== f.platform) return false;
      if (f.city !== '全部' && s.city !== f.city) return false;
      if (f.status !== '全部' && s.status !== f.status) return false;
      if (f.delivery !== '全部' && (s.delivery || '未配置') !== f.delivery) return false;
      if (q && (s.name + ' ' + s.storeId + ' ' + s.innerCode + ' ' + s.contact + ' ' + s.phone + ' ' + s.address + ' ' + s.city).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var cmp = {
      '门店名称': function (a, b) { return a.name.localeCompare(b.name, 'zh-CN'); },
      '所在城市': function (a, b) { return a.city.localeCompare(b.city, 'zh-CN') || a.name.localeCompare(b.name, 'zh-CN'); },
      '所属平台': function (a, b) { return a.platform.localeCompare(b.platform, 'zh-CN'); },
      '营业状态': function (a, b) {
        var w = { '营业中': 0, '休息': 1, '已下线': 2 };
        return (w[a.status] || 9) - (w[b.status] || 9);
      }
    }[f.sort];
    if (cmp) list.sort(cmp);
    return list;
  }

  function pageStores() {
    var f = state.stores;
    var list = storeQuery();
    var per = 15;
    var page = Math.min(f.page, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    var src = DB.storeSource;
    var m = STORE_META;
    var openPct = Math.round(m.open / (m.total || 1) * 1000) / 10;
    var offlinePct = Math.round(m.offline / (m.total || 1) * 1000) / 10;
    var noReason = m.offline + m.rest - m.reasonTotal;

    var html = '<div class="page-head"><div><h1>门店管理</h1><p>共 ' + nf(m.total) + ' 条门店记录（门店 × 平台）· 覆盖 ' +
      m.cityCount + ' 个城市 / ' + m.platforms.length + ' 个平台 · 营业中 ' + nf(m.open) + ' 家（' + openPct + '%）· 已下线 ' +
      nf(m.offline) + ' 家 · 休息 ' + nf(m.rest) + ' 家</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="store-pull">拉取渠道店铺</button>' +
      '<button class="btn" data-act="store-export">导出当前结果</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>数据源：<b>' + (src ? esc(src.file) : '门店信息列表') + '</b>（导入于 ' + (src ? src.updated : '—') + '）· ' +
      '同一门店在 ' + (STORE_META.platforms.length || 3) + ' 个平台各占 1 条记录，营业状态与「休息/下线原因」以平台侧回传为准；' +
      '当前有 <b>' + nf(noReason) + '</b> 家门店已下线/休息但未回传原因，建议联系门店确认。</div></div>';

    /* —— 数据汇总（已去掉「覆盖城市」总览卡 /「休息·下线原因」/「平台分布」看板）—— */
    html += '<div class="kpi-grid">' +
      smallStat('门店记录', nf(m.total), m.platforms.length + ' 个平台 · 单平台均 ' + nf(Math.round(m.total / (m.platforms.length || 1))) + ' 条', '') +
      smallStat('营业中', nf(m.open), '占比 ' + openPct + '% · 可正常接单', '') +
      smallStat('已下线', nf(m.offline), '占比 ' + offlinePct + '% · 平台侧下架', 'red') +
      smallStat('休息', nf(m.rest), '占比 ' + (Math.round(m.rest / (m.total || 1) * 1000) / 10) + '% · 临时停业', 'gold') +
      '</div>';

    /* —— 查询条件 + 数据列表 —— */
    html += '<section class="card"><div class="toolbar wrap">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="storeSearch" placeholder="门店名称 / 门店ID / 内部编码 / 联系人 / 电话 / 地址" value="' + esc(f.q) + '"></div>' +
      '<select id="storePlatform"><option>全部平台</option>' + m.platforms.map(function (c) {
        return '<option' + (f.platform === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="storeCity"><option>全部城市</option>' + m.cities.map(function (c) {
        return '<option' + (f.city === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="storeStatus"><option>全部状态</option>' + storeStatusOptions(f.platform).map(function (c) {
        return '<option' + (f.status === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<select id="storeDelivery"><option>全部配送</option>' + m.delivery.map(function (c) {
        return '<option' + (f.delivery === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('') + '</select>' +
      '<select id="storeSort">' + ['门店名称', '所在城市', '所属平台', '营业状态'].map(function (c) {
        return '<option' + (f.sort === c ? ' selected' : '') + '>' + c + '</option>';
      }).join('') + '</select>' +
      '<button class="btn primary sm" data-act="store-query-btn">查询</button>' +
      '<button class="btn sm" data-act="store-reset">重置条件</button>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 ' + nf(list.length) + ' 条</span></div>';

    if (!rows.length) {
      html += emptyState('没有符合条件的门店', '试试调整平台 / 城市 / 营业状态或搜索关键词');
    } else {
      html += '<div class="table-wrap"><table class="tbl-store"><thead><tr><th>门店</th><th>所属平台</th><th>城市</th>' +
        '<th>营业状态</th><th>联系人 / 电话</th><th>门店地址</th><th>营业时间</th><th>配送 / 预定</th><th>操作</th></tr></thead><tbody>';
      rows.forEach(function (s) {
        var reasonTxt = s.reason || (s.status === '营业中' ? '' : '未回传原因');
        html += '<tr><td><div class="cell-body">' +
          '<span class="cell-main" title="' + esc(s.name) + '">' + esc(s.name) + '</span>' +
          '<span class="cell-sub mono">商家编码：' + esc(s.storeId) + '</span></div></td>' +
          '<td>' + platChip(s.platform) + '</td>' +
          '<td>' + esc(s.city) + '</td>' +
          '<td>' + statusPill(s.status) +
          (reasonTxt ? '<span class="cell-sub" style="color:' + (s.reason ? 'var(--red)' : 'var(--muted)') + '" title="' + esc(reasonTxt) + '">' + esc(reasonTxt) + '</span>' : '') + '</td>' +
          '<td><span class="cell-main" style="font-weight:500">' + esc(s.contact) + '</span><span class="cell-sub mono">' + esc(s.phone) + '</span></td>' +
          '<td><span class="cell-main" style="font-weight:400" title="' + esc(s.address) + '">' + esc(s.address) + '</span></td>' +
          '<td class="mono" style="font-size:11.8px">' + esc(String(s.hours || '—').replace(/^周一至周日\s*/, '')) + '</td>' +
          '<td><span class="chip">' + esc(s.delivery || '未配置') + '</span>' +
          '<span class="cell-sub">' + (s.prepay === '接受' ? '接受预定' : '不接受预定') + '</span></td>' +
          '<td><div class="row-actions">' + storeStatusToggleBtn(s) + '</div></td></tr>';
      });
      html += '</tbody></table></div>';
      html += pager(list.length, page, per, 'store-page');
    }
    html += '</section>';
    return html;
  }

  function smallStat(label, value, desc, tone) {
    return '<div class="kpi ' + tone + '"><div class="kpi-top">' + label + '</div><div class="kpi-val" style="font-size:23px">' + value + '</div>' +
      '<div class="kpi-foot"><span>' + desc + '</span></div></div>';
  }

  function openStoreDrawer(id) {
    var s = STORES.filter(function (x) { return x.id === id; })[0];
    if (!s) return;
    var peers = STORES.filter(function (x) { return x.name === s.name && x.id !== s.id; });
    var anStore = DB.stores.filter(function (x) { return x.name === s.name; })[0];

    function kv(k, v, mono) {
      return '<dt>' + k + '</dt><dd' + (mono ? ' class="mono"' : '') + '>' + v + '</dd>';
    }

    openDrawer('<div class="drawer-head"><div><h3>' + esc(s.name) + '</h3><p>' + esc(s.platform) + ' · 门店ID ' + esc(s.storeId) + ' · ' + esc(s.city) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;align-items:center;gap:9px;margin-bottom:16px;flex-wrap:wrap">' + statusPill(s.status) +
      '<span class="chip">' + esc(s.city) + '</span><span class="chip">' + esc(s.delivery || '未配置配送') + '</span>' +
      '<span style="margin-left:auto;font-size:11.6px;color:var(--muted)">' + esc(s.platform) + '</span></div>' +
      (s.reason ? '<div class="notice" style="margin-bottom:14px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l9 16H3z"/><path d="M12 9v4M12 16h.01"/></svg><div><b>' + esc(s.status) + '原因：</b>' + esc(s.reason) + '</div></div>' : '') +
      '<div class="section-title">基础信息</div><dl class="dl">' +
      kv('所属平台', platChip(s.platform)) +
      kv('门店名称', esc(s.name)) +
      kv('门店ID', esc(s.storeId), true) +
      kv('内部编码', s.innerCode ? esc(s.innerCode) : '—', true) +
      kv('所在城市', esc(s.city)) +
      kv('营业状态', statusPill(s.status)) +
      kv('休息/下线原因', s.reason ? esc(s.reason) : '—') +
      '</dl>' +
      '<div class="section-title">联系方式</div><dl class="dl">' +
      kv('门店联系人', esc(s.contact)) +
      kv('联系电话', esc(s.phone), true) +
      kv('门店地址', esc(s.address)) +
      '</dl>' +
      '<div class="section-title">营业配置</div><dl class="dl">' +
      kv('营业时间', esc(s.hours || '—')) +
      kv('配送方式', esc(s.delivery || '—')) +
      kv('是否接受预定单', esc(s.prepay || '—')) +
      kv('可接受预订单天数', esc(s.prepayDays || '—')) +
      '</dl>' +
      '<div class="section-title">资质与签约</div><dl class="dl">' +
      kv('统一社会信用代码', esc(s.credit || '—'), true) +
      kv('签约主体名称', esc(s.entity || '—')) +
      '</dl>' +
      (peers.length ? '<div class="section-title">同名门店</div><div style="display:flex;flex-direction:column;gap:8px">' +
        peers.map(function (p) {
          return '<div style="display:flex;align-items:center;gap:9px;font-size:12.6px;padding:9px 11px;border:1px solid var(--line);border-radius:9px">' +
            platChip(p.platform) + '<span class="mono" style="color:var(--muted)">' + esc(p.storeId) + '</span>' +
            '<span style="margin-left:auto">' + statusPill(p.status) + '</span></div>';
        }).join('') + '</div>' : '') +
      '</div><div class="drawer-foot">' +
      (anStore ? '<button class="btn" data-act="store-analytics" data-id="' + esc(anStore.name) + '">查看经营分析</button>' : '') +
      '<button class="btn primary" data-close>关闭</button></div>');
  }

  function openStoreModal() {
    openModal('<div class="modal-head"><div><h3>新增门店</h3><p>创建后需完成渠道授权才可开始营业</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field full"><label>门店名称 <span class="req">*</span></label><input type="text" id="s-name" placeholder="例：润泽心选·宁波天一广场店"></div>' +
      '<div class="field"><label>所在城市</label><input type="text" id="s-city" placeholder="例：宁波"></div>' +
      '<div class="field"><label>所属区域</label><select id="s-region"><option>华东</option><option>华北</option><option>华南</option><option>华中</option><option>西南</option><option>西北</option></select></div>' +
      '<div class="field"><label>门店类型</label><select id="s-level"><option>标准店</option><option>旗舰店</option><option>社区店</option></select></div>' +
      '<div class="field"><label>店长姓名</label><input type="text" id="s-manager" placeholder="请输入店长姓名"></div>' +
      '<div class="field"><label>联系电话</label><input type="text" id="s-phone" placeholder="0571-88888888"></div>' +
      '<div class="field"><label>营业面积（㎡）</label><input type="number" id="s-sqm" value="120"></div>' +
      '<div class="field full"><label>开业日期</label><input type="date" id="s-date" value="2026-12-01"></div>' +
      '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn primary" data-act="store-save">创建门店</button></div>');
  }

  function saveStore() {
    var name = $('#s-name').value.trim();
    if (!name) { toast('请填写门店名称', true); return; }
    var city = $('#s-city').value.trim() || '待定';
    DB.stores.push({
      id: 'S' + ('00' + (DB.stores.length + 1)).slice(-3),
      name: name, city: city, region: $('#s-region').value, level: $('#s-level').value,
      manager: $('#s-manager').value.trim() || '待分配', openDate: $('#s-date').value || '2026-12-01',
      status: '筹备中', sqm: Number($('#s-sqm').value) || 100,
      phone: $('#s-phone').value.trim() || '—',
      gmv: 0, orders: 0, aov: 0, uvs: 0, conversion: 0, repeat: 0, mom: 0,
      target: 200000, staff: 0
    });
    closeModal();
    toast('门店已创建，请前往「店铺授权与绑定」完成渠道授权');
    render();
  }

  /* ============ 页面：经营指标分析（数据源：订单管理数据 + 售后订单数据） ============ */
  function pageAnalytics() {
    var f = state.analytics;
    var m = ORDER_META;
    var as = AS_META;
    var isAll = f.store === '全部';
    var list = isAll ? DASH.stores : DASH.stores.filter(function (s) { return s.name === f.store; });
    var totalGmv = list.reduce(function (a, b) { return a + b.gmv; }, 0);
    var totalOrders = list.reduce(function (a, b) { return a + b.orders; }, 0);
    var totalQty = list.reduce(function (a, b) { return a + b.qty; }, 0);
    var avgAov = totalOrders ? totalGmv / totalOrders : 0;
    var top = isAll ? list.slice(0, 10) : list;
    var maxGmv = top.length ? top[0].gmv : 1;
    var storeCount = DASH.stores.length;
    var asDone = as.byStatus['已完成'] || 0, asFail = as.byStatus['退款失败'] || 0;

    var html = '<div class="page-head"><div><h1>门店经营指标分析</h1><p>数据源：订单管理数据.xlsx（' + m.dateRange + ' · ' + nf(m.total) +
      ' 单）· 售后订单数据（' + nf(as.total) + ' 单 · ' + yuan(as.amount) + '）· 全量真实数据</p></div>' +
      '<div class="head-actions">' +
      '<select id="anStore" style="width:auto;min-width:180px;max-width:240px"><option>全部门店</option>' +
      DASH.stores.map(function (s) { return '<option' + (f.store === s.name ? ' selected' : '') + '>' + esc(s.name) + '</option>'; }).join('') +
      '</select><button class="btn primary" data-act="export" data-type="analytics">导出报表</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>售后概览：共 <b>' + nf(as.total) + '</b> 单（待审核 ' + nf(as.pending) + ' · 已完成 ' + nf(asDone) + ' · 退款失败 ' + nf(asFail) +
      '）· 退款金额 <b>' + yuan(as.amount) + '</b> · 全渠道退款率 <b>' + as.refundRate.toFixed(2) + '%</b>；' +
      '售后订单为独立数据源（与其门店无交集），售后指标为整体口径，未分摊到单店。</div></div>';

    html += '<div class="kpi-grid">' +
      kpiCard((isAll ? '数据日成交额' : '门店成交额'), yuan(totalGmv), '', isAll ? '数据日期 ' + m.dateRange.slice(5) + ' · 全部 ' + nf(storeCount) + ' 家' : esc(f.store) + '（' + m.dateRange.slice(5) + '）', sparkline(DASH.hours.map(function (x) { return x.gmv; }), '#12695A'), '') +
      kpiCard('订单量', nf(totalOrders) + '<small>单</small>', '', isAll ? '占全部订单 ' + Math.round(totalOrders / (m.total || 1) * 1000) / 10 + '%' : '含 ' + nf(totalQty) + ' 件商品', sparkline(DASH.hours.map(function (x) { return x.orders; }), '#3A6DB3'), 'blue') +
      kpiCard('客单价', yuan(avgAov), '', isAll ? '全渠道平均 ' + yuan(m.aov) : '按订单量均摊', sparkline(DASH.hours.map(function (x) { return x.orders ? Math.round(x.gmv / x.orders) : 0; }), '#B9892F'), 'gold') +
      kpiCard('售后退款率', as.refundRate.toFixed(2) + '<small>%</small>', '', '全渠道口径 · ' + yuan(as.amount), sparkline(as.reasons.map(function (r) { return r.count; }), '#C1463D'), 'red') +
      '</div>';

    html += '<div class="grid-2"><section class="card"><div class="card-head"><div><h3>门店 GMV 对比</h3>' +
      '<div class="sub">' + (isAll ? '共 ' + nf(storeCount) + ' 家门店 · TOP 10（按成交额降序）' : esc(f.store)) + '</div></div>' +
      '<div class="right"><span class="chip">' + m.dateRange + '</span></div></div><div class="card-body"><div class="rank-list" style="gap:12px">';
    top.forEach(function (s, i) {
      html += '<div class="rank-row"><div class="rank-idx ' + (i === 0 ? 'top' : i === 1 ? 'top2' : '') + '">' + (i + 1) + '</div>' +
        '<div class="rank-body"><div class="rank-name"><span title="' + esc(s.name) + '">' + esc(s.name) + '</span>' +
        '<span class="v">' + yuan(s.gmv) + '</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(s.gmv / maxGmv * 100)) + '%"></i></div>' +
        '<div class="rank-foot"><span>' + esc(s.city) + '</span><span>' + nf(s.orders) + ' 单 · 客单价 ' + yuan(s.gmv / s.orders) + '</span></div></div></div>';
    });
    if (isAll) html += '<div style="font-size:11.8px;color:var(--muted);text-align:center;padding-top:2px">仅展示 TOP 10 · 完整明细见下方表格</div>';
    html += '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>订单状态与配送状态</h3><div class="sub">全渠道 ' + nf(m.total) + ' 单 · ' + m.dateRange + '</div></div></div>' +
      '<div class="card-body"><div class="section-title" style="margin:0 0 10px">订单状态</div><div class="rank-list" style="gap:10px">';
    var stColors = { '订单完成': '#12695A', '订单已处理': '#3A6DB3', '订单取消': '#9AAC9F' };
    m.statuses.forEach(function (s) {
      var n = m.byStatus[s] || 0;
      html += '<div class="rank-row" style="grid-template-columns:1fr"><div class="rank-body">' +
        '<div class="rank-name"><span>' + s + '</span><span class="v">' + nf(n) + ' 单</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(n / (m.total || 1) * 100)) + '%;background:' + (stColors[s] || '#5D716B') + '"></i></div>' +
        '<div class="rank-foot"><span>占比 ' + Math.round(n / (m.total || 1) * 1000) / 10 + '%</span></div></div></div>';
    });
    html += '</div><div class="section-title" style="margin:16px 0 10px">订单配送状态</div><div class="rank-list" style="gap:10px">';
    var shipColors = { '已送达': '#12695A', '配送中': '#3A6DB3', '配送员已经接单': '#C9A227', '用户提交订单': '#B0700F', '已取消': '#9AAC9F' };
    var ships = m.ships || [];
    ships.forEach(function (s) {
      var n = m.byShip[s] || 0;
      html += '<div class="rank-row" style="grid-template-columns:1fr"><div class="rank-body">' +
        '<div class="rank-name"><span>' + s + '</span><span class="v">' + nf(n) + ' 单</span></div>' +
        '<div class="bar"><i style="width:' + Math.max(3, Math.round(n / (m.total || 1) * 100)) + '%;background:' + (shipColors[s] || '#5D716B') + '"></i></div>' +
        '<div class="rank-foot"><span>占比 ' + Math.round(n / (m.total || 1) * 1000) / 10 + '%</span></div></div></div>';
    });
    html += '</div></div></section></div>';

    html += '<div class="grid-2"><section class="card"><div class="card-head"><div><h3>品类销售占比</h3><div class="sub">按成交额贡献 · ' + nf(m.qty) + ' 件商品</div></div></div>' +
      '<div class="card-body" style="display:flex;gap:20px;align-items:center"><div style="position:relative;width:170px;height:170px;flex:0 0 170px">' +
      '<canvas id="catDonut" style="width:170px;height:170px"></canvas>' +
      '<div class="donut-center" style="left:0;right:0;top:50%;transform:translateY(-50%)"><div class="v">' + wan(totalGmv) + '</div><div class="l">成交额</div></div></div>' +
      '<div style="flex:1;display:flex;flex-direction:column;gap:9px">';
    DASH.cats.forEach(function (c) {
      html += '<div style="display:flex;align-items:center;gap:8px;font-size:12.5px"><i style="width:8px;height:8px;border-radius:3px;background:' + c.color + '"></i>' +
        '<span style="color:var(--ink-2)" title="' + esc(c.name) + '">' + esc(c.name) + '</span><span style="margin-left:auto;font-weight:600">' + c.pct + '%</span>' +
        '<span style="color:var(--muted);width:64px;text-align:right">' + yuan(c.gmv) + '</span>' +
        '<span style="color:var(--muted);width:56px;text-align:right">' + nf(c.qty) + ' 件</span></div>' +
        '<div class="bar" style="height:4px"><i style="width:' + Math.min(100, c.pct * 2.4) + '%;background:' + c.color + '"></i></div>';
    });
    html += '<div style="font-size:11.4px;color:var(--muted);margin-top:2px">口径：单商品订单金额全额归属其品类；多商品订单（' + nf(m.multi) + ' 单）金额均摊到各商品行，属估算值</div>';
    html += '</div></div></section>';

    var heatRows = DASH.heat;
    var hCols = [];
    for (var hi = DASH.hMin; hi <= DASH.hMax; hi++) hCols.push(hi);
    var maxHeat = 1, peakH = DASH.hMin, peakV = 0;
    heatRows.forEach(function (r) {
      r.cells.forEach(function (c) {
        if (c.hour < DASH.hMin || c.hour > DASH.hMax) return;
        if (c.value > maxHeat) maxHeat = c.value;
        if (c.value > peakV) { peakV = c.value; peakH = c.hour; }
      });
    });
    html += '<section class="card"><div class="card-head"><div><h3>分时订单热力（平台 × 小时）</h3><div class="sub">颜色越深表示订单越集中 · ' + m.dateRange + '</div></div>' +
      '<div class="right"><span class="chip">' + (DASH.hMin < 10 ? '0' : '') + DASH.hMin + ':00 — ' + (DASH.hMax < 10 ? '0' : '') + DASH.hMax + ':00</span></div></div><div class="card-body">' +
      '<div class="heat" style="grid-template-columns:74px repeat(' + hCols.length + ',1fr)">';
    html += '<div></div>' + hCols.map(function (h) { return '<div class="hl" style="justify-content:center;padding:0;font-size:10.6px">' + (h < 10 ? '0' : '') + h + '</div>'; }).join('');
    heatRows.forEach(function (r) {
      html += '<div class="hl" style="font-size:11px"><span class="plat-pill" style="transform:scale(.88);transform-origin:left center">' +
        '<i style="background:' + (PLAT_STYLE[r.name] ? PLAT_STYLE[r.name][1] : '#5D716B') + '1c;color:' + (PLAT_STYLE[r.name] ? PLAT_STYLE[r.name][1] : '#5D716B') + '">' + (PLAT_STYLE[r.name] ? PLAT_STYLE[r.name][0] : '平') + '</i>' + esc(r.name) + '</span></div>';
      hCols.forEach(function (h) {
        var v = r.cells[h].value;
        var t = v / maxHeat;
        html += '<div class="cell" title="' + esc(r.name) + ' ' + h + ':00 · ' + v + ' 单" style="background:rgba(18,105,90,' + (0.08 + t * 0.78).toFixed(2) + ')"></div>';
      });
    });
    html += '</div><div class="legend" style="margin-top:12px"><span>低</span><span style="display:flex;gap:3px">' +
      [0.1, 0.3, 0.5, 0.7, 0.9].map(function (o) { return '<i style="width:16px;height:8px;border-radius:2px;background:rgba(18,105,90,' + o + ')"></i>'; }).join('') +
      '</span><span>高</span><span style="margin-left:auto;color:var(--muted)">订单高峰：' + (peakH < 10 ? '0' : '') + peakH + ':00 前后 · 单小时峰值 ' + peakV + ' 单</span></div></div></section></div>';

    /* —— 门店经营明细 —— */
    var per = 12;
    var page = Math.min(f.page || 1, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    html += '<section class="card"><div class="card-head"><div><h3>门店经营明细</h3><div class="sub">' +
      (isAll ? '共 ' + nf(list.length) + ' 家门店 · 按 GMV 降序' : esc(f.store)) + ' · 数据源：订单管理数据.xlsx</div></div>' +
      '<div class="right"><button class="btn sm" data-act="export" data-type="analytics">导出明细</button></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>门店</th><th>城市</th><th class="num">GMV</th><th class="num">订单量</th><th class="num">客单价</th><th class="num">件数</th><th class="num">GMV 占比</th><th>平台覆盖</th></tr></thead><tbody>';
    if (!rows.length) {
      html += '<tr><td colspan="8" style="text-align:center;color:var(--muted);padding:26px 0">该日期内此门店暂无订单</td></tr>';
    }
    rows.forEach(function (s) {
      var platCnt = STORES.filter(function (x) { return x.name === s.name; }).length;
      html += '<tr><td><span class="cell-main" style="font-weight:500" title="' + esc(s.name) + '">' + esc(s.name) + '</span></td>' +
        '<td>' + esc(s.city) + '</td>' +
        '<td class="num strong">' + yuan(s.gmv) + '</td>' +
        '<td class="num">' + nf(s.orders) + '</td>' +
        '<td class="num">' + yuan(s.gmv / s.orders) + '</td>' +
        '<td class="num">' + nf(s.qty) + '</td>' +
        '<td class="num">' + (Math.round(s.gmv / (m.gmv || 1) * 1000) / 10) + '%</td>' +
        '<td><span class="chip">' + (platCnt ? platCnt + ' 个平台' : '未上架') + '</span></td></tr>';
    });
    html += '</tbody></table></div>';
    html += pager(list.length, page, per, 'an-page');
    html += '</section>';

    pendingCharts.push(function () {
      renderDonut($('#catDonut'), DASH.cats.map(function (c) { return { name: c.name, value: c.pct, color: c.color }; }));
    });
    return html;
  }

  /* ============ 页面：店铺授权与绑定 ============ */
  function pageAuth() {
    var f = state.auth;
    var list = DB.auths.filter(function (a) {
      if (f.status !== '全部' && a.status !== f.status) return false;
      if (f.platform !== '全部' && a.platform !== f.platform) return false;
      if (f.q && (a.store + a.shopId).toLowerCase().indexOf(f.q.toLowerCase()) < 0) return false;
      return true;
    });
    var authorized = DB.auths.filter(function (a) { return a.status === '已授权'; }).length;
    var expiring = DB.auths.filter(function (a) { return a.status === '即将过期'; }).length;
    var failed = DB.auths.filter(function (a) { return a.status === '授权失败'; }).length;

    var html = '<div class="page-head"><div><h1>店铺授权与绑定</h1><p>共 ' + DB.auths.length + ' 个渠道绑定关系 · 已授权 ' + authorized +
      ' · 即将过期 ' + expiring + ' · 授权失败 ' + failed + '</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="export" data-type="auth">导出授权清单</button>' +
      '<button class="btn primary" data-act="auth-bind">＋ 绑定店铺</button></div></div>';

    if (expiring || failed) {
      html += '<div class="notice"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l9.5 17H2.5L12 3z"/><path d="M12 9v5M12 17.5h.01"/></svg>' +
        '<div>有 <b>' + (expiring + failed) + '</b> 个渠道授权需要处理：' + expiring + ' 个将在 7 天内到期，' + failed +
        ' 个授权失败（token 校验不通过）。到期前 3 天系统会自动提醒店铺负责人。</div></div>';
    }

    html += '<div class="plat-grid">';
    DB.platforms.forEach(function (p) {
      var all = DB.auths.filter(function (a) { return a.platform === p[0]; });
      var ok = all.filter(function (a) { return a.status === '已授权'; }).length;
      var pct = all.length ? Math.round(ok / all.length * 100) : 0;
      html += '<div class="plat-card"><div class="plat-top">' +
        '<div class="plat-ic" style="background:' + p[1] + '1a;color:' + p[1] + '">' + p[2] + '</div>' +
        '<div><div class="plat-name">' + p[0] + '</div><div class="plat-sub">开放平台 · v2 接口</div></div>' +
        '<span style="margin-left:auto">' + (pct >= 90 ? '<span class="pill green">正常</span>' : pct >= 60 ? '<span class="pill amber">需关注</span>' : '<span class="pill red">异常</span>') + '</span></div>' +
        '<div class="plat-stat"><span class="v">' + ok + '</span><span class="u">/ ' + all.length + ' 家店铺已授权</span></div>' +
        '<div class="plat-line"><i style="width:' + pct + '%;background:' + p[1] + '"></i></div>' +
        '<div class="plat-meta"><span>授权率 ' + pct + '%</span><span>' + (all.length - ok) + ' 家待处理</span></div></div>';
    });
    html += '</div>';

    html += '<section class="card"><div class="toolbar">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="authSearch" placeholder="搜索门店 / 店铺 ID" value="' + esc(f.q) + '"></div>' +
      '<select id="authPlatform"><option>全部平台</option>' + DB.platforms.map(function (p) {
        return '<option' + (f.platform === p[0] ? ' selected' : '') + '>' + p[0] + '</option>';
      }).join('') + '</select>' +
      '<select id="authStatus">' + ['全部', '已授权', '即将过期', '待授权', '授权失败'].map(function (s) {
        return '<option' + (f.status === s ? ' selected' : '') + '>' + (s === '全部' ? '全部状态' : s) + '</option>';
      }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">共 ' + list.length + ' 条绑定记录</span></div>';

    if (!list.length) {
      html += emptyState('没有符合条件的绑定记录', '可调整平台或授权状态筛选');
    } else {
      html += '<div class="table-wrap"><table><thead><tr><th>门店</th><th>平台</th><th>店铺 ID</th><th>授权范围</th><th>状态</th><th>到期时间</th><th>最近同步</th><th>操作</th></tr></thead><tbody>';
      list.forEach(function (a) {
        html += '<tr><td><span class="cell-main">' + esc(a.store) + '</span><span class="cell-sub">负责人 ' + esc(a.owner) + '</span></td>' +
          '<td><div class="cell-flex" style="gap:7px"><span style="width:22px;height:22px;border-radius:6px;background:' + a.color + '1a;color:' + a.color + ';font-size:9.5px;display:flex;align-items:center;justify-content:center;font-weight:600">' + a.abbr + '</span>' + a.platform + '</div></td>' +
          '<td class="mono">' + a.shopId + '</td>' +
          '<td><div style="display:flex;gap:4px;flex-wrap:wrap">' + a.scope.map(function (s) { return '<span class="chip" style="font-size:10.8px">' + s + '</span>'; }).join('') + '</div></td>' +
          '<td>' + statusPill(a.status) + '</td>' +
          '<td class="mono" style="color:' + (a.status === '即将过期' ? 'var(--amber)' : 'inherit') + '">' + a.expire + '</td>' +
          '<td class="mono">' + a.lastSync + '</td>' +
          '<td><div class="row-actions">' +
          (a.status === '待授权' ? '<button class="link-btn" data-act="auth-bind" data-id="' + a.id + '">去授权</button>' :
            '<button class="link-btn" data-act="auth-reauth" data-id="' + a.id + '">重新授权</button>') +
          '<button class="link-btn danger" data-act="auth-unbind" data-id="' + a.id + '">解绑</button></div></td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section>';
    return html;
  }

  function openBindModal(id) {
    var a = id ? DB.auths.filter(function (x) { return x.id === id; })[0] : null;
    openModal('<div class="modal-head"><div><h3>' + (a ? '补充授权' : '绑定新店铺') + '</h3>' +
      '<p>授权后系统将自动同步商品、订单与库存数据</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field"><label>门店 <span class="req">*</span></label><select id="b-store">' +
      DB.stores.map(function (s) {
        return '<option' + (a && a.storeId === s.id ? ' selected' : '') + '>' + s.name + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>授权平台 <span class="req">*</span></label><select id="b-platform">' +
      DB.platforms.map(function (p) {
        return '<option' + (a && a.platform === p[0] ? ' selected' : '') + '>' + p[0] + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>店铺 ID <span class="req">*</span></label><input type="text" id="b-shop" value="' + (a ? a.shopId : '') + '" placeholder="平台后台的店铺唯一标识"></div>' +
      '<div class="field"><label>授权有效期</label><select id="b-expire"><option>180 天</option><option>90 天</option><option>365 天</option></select></div>' +
      '<div class="field full"><label>AppSecret</label><input type="text" id="b-secret" value="••••••••••••••••" placeholder="平台分配的密钥"></div>' +
      '<div class="field full"><label>授权范围</label><div style="display:flex;gap:14px;flex-wrap:wrap;padding-top:4px">' +
      ['商品读写', '订单读取', '库存同步', '售后处理'].map(function (s, i) {
        return '<label style="display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ink-2);font-weight:400"><input type="checkbox" ' + (i < 3 ? 'checked' : '') + ' style="width:14px;height:14px;accent-color:#12695A">' + s + '</label>';
      }).join('') + '</div></div>' +
      '</div><div class="notice info" style="margin-top:16px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>绑定后请在平台后台将回调地址配置为 <b class="mono">https://api.runzexinxuan.com/open/callback</b>，否则订单状态无法实时同步。</div></div>' +
      '</div><div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="auth-save" data-id="' + (a ? a.id : '') + '">确认授权</button></div>');
  }

  function saveBind(id) {
    var storeName = $('#b-store').value;
    var platform = $('#b-platform').value;
    var shopId = $('#b-shop').value.trim();
    if (!shopId) { toast('请填写店铺 ID', true); return; }
    var pf = DB.platforms.filter(function (p) { return p[0] === platform; })[0];
    var store = DB.stores.filter(function (s) { return s.name === storeName; })[0];
    var expire = new Date(2026, 10, 12 + Number($('#b-expire').value.replace(' 天', '')));
    if (id) {
      var a = DB.auths.filter(function (x) { return x.id === id; })[0];
      a.status = '已授权'; a.shopId = shopId; a.expire = expire.toISOString().slice(0, 10);
      a.lastSync = '2026-11-12 13:36';
      toast('授权已更新，token 校验通过');
    } else {
      DB.auths.push({
        id: 'AUTH' + ('00' + (DB.auths.length + 1)).slice(-3),
        storeId: store ? store.id : 'S001', store: storeName,
        platform: platform, color: pf ? pf[1] : '#12695A', abbr: pf ? pf[2] : '—',
        shopId: shopId, status: '已授权', scope: ['商品读写', '订单读取', '库存同步'],
        expire: expire.toISOString().slice(0, 10), lastSync: '2026-11-12 13:36',
        owner: store ? store.manager : '—'
      });
      toast('店铺绑定成功，正在拉取历史订单');
    }
    closeModal();
    render();
  }

  function reauth(id) {
    var a = DB.auths.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    a.status = '已授权';
    a.expire = '2027-05-12';
    a.lastSync = '2026-11-12 13:36';
    toast('「' + a.store + ' · ' + a.platform + '」已重新授权');
    render();
  }

  function unbind(id) {
    var a = DB.auths.filter(function (x) { return x.id === id; })[0];
    if (!a) return;
    openModal('<div class="modal-head"><div><h3>确认解绑店铺</h3><p>' + esc(a.store) + ' · ' + a.platform + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="notice"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 3l9.5 17H2.5L12 3z"/><path d="M12 9v5M12 17.5h.01"/></svg>' +
      '<div>解绑后该店铺将停止订单与库存同步，历史订单仍会保留。若存在未完成的售后单，请先处理完毕。</div></div>' +
      '<div class="field"><label>解绑原因</label><select><option>门店停止合作</option><option>更换授权账号</option><option>平台店铺注销</option><option>其他</option></select></div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button><button class="btn danger" data-act="do-unbind" data-id="' + id + '">确认解绑</button></div>');
  }

  /* ================================================================
     页面：平台对接信息（自研商家 · 开放平台直连）
     - 三平台：淘宝闪购 / 美团闪购即时零售 / 京东秒送
     - 凭证与接口配置为演示配置，可编辑并保存在本地浏览器
     - 接口日志：真实推送日志样本 + 对接视图演示记录（口径在页面标注）
     ================================================================ */
  var INT_KEY = 'rz_integration_v1';
  var INT_SNAPSHOT = '2026-11-14 08:53';
  var INT_DEFAULT = [
    {
      name: '淘宝闪购', full: '淘宝闪购 · 即时零售', abbr: '淘', color: '#E2743A',
      mode: '自研商家 · 开放平台直连', appKey: 'rz_tb_sg_2026', appSecret: 'tbsg_secret_9f3a',
      gateway: 'https://eco.taobao.com/router/rest', apiVersion: 'v2.4', sign: 'HMAC-SHA256',
      cbOrder: 'https://open.runze-xinxuan.cn/callback/taobao/order',
      cbStock: 'https://open.runze-xinxuan.cn/callback/taobao/stock',
      cbAfter: 'https://open.runze-xinxuan.cn/callback/taobao/aftersale',
      scopes: ['订单推送', '库存同步', '商品上下架', '售后通知', '价格同步', '订单查询'],
      shopCount: 128, orderInterval: '30 秒', stockInterval: '5 分钟',
      autoAccept: true, priceSync: true, status: '已连通', lastCheck: '2026-11-14 08:42:11'
    },
    {
      name: '美团闪购', full: '美团闪购即时零售', abbr: '美', color: '#C99A2E',
      mode: '自研商家 · 开放平台直连', appKey: 'rz_mt_sg_2026', appSecret: 'mtsg_secret_7c21',
      gateway: 'https://openapi.waimai.meituan.com', apiVersion: 'v3.1', sign: 'MD5',
      cbOrder: 'https://open.runze-xinxuan.cn/callback/meituan/order',
      cbStock: 'https://open.runze-xinxuan.cn/callback/meituan/stock',
      cbAfter: 'https://open.runze-xinxuan.cn/callback/meituan/aftersale',
      scopes: ['订单推送', '库存同步', '商品上下架', '售后通知', '价格同步', '订单查询'],
      shopCount: 96, orderInterval: '20 秒', stockInterval: '3 分钟',
      autoAccept: true, priceSync: false, status: '已连通', lastCheck: '2026-11-14 08:41:36'
    },
    {
      name: '京东秒送', full: '京东秒送 · 到家', abbr: 'JD', color: '#C9453C',
      mode: '自研商家 · 开放平台直连', appKey: 'rz_jd_ss_2026', appSecret: 'jdss_secret_5b18',
      gateway: 'https://api.jd.com/routerjson', apiVersion: 'v2.0', sign: 'RSA2',
      cbOrder: 'https://open.runze-xinxuan.cn/callback/jd/order',
      cbStock: 'https://open.runze-xinxuan.cn/callback/jd/stock',
      cbAfter: 'https://open.runze-xinxuan.cn/callback/jd/aftersale',
      scopes: ['订单推送', '库存同步', '商品上下架', '售后通知', '价格同步', '订单查询'],
      shopCount: 112, orderInterval: '25 秒', stockInterval: '5 分钟',
      autoAccept: false, priceSync: true, status: '已连通', lastCheck: '2026-11-14 08:42:58'
    }
  ];

  var INT_CONFIG = JSON.parse(JSON.stringify(INT_DEFAULT));
  (function loadInt() {
    try {
      var raw = localStorage.getItem(INT_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || !saved.length) return;
      saved.forEach(function (s) {
        var c = INT_CONFIG.filter(function (x) { return x.name === s.name; })[0];
        if (c) Object.keys(s).forEach(function (k) { if (k !== 'name') c[k] = s[k]; });
      });
    } catch (e) { }
  })();
  function saveInt() {
    try { localStorage.setItem(INT_KEY, JSON.stringify(INT_CONFIG)); } catch (e) { }
  }
  function resetIntConfig() {
    INT_CONFIG = JSON.parse(JSON.stringify(INT_DEFAULT));
    try { localStorage.removeItem(INT_KEY); } catch (e) { }
    render();
    toast('已恢复默认演示配置');
  }
  function findInt(name) { return INT_CONFIG.filter(function (c) { return c.name === name; })[0] || null; }
  function visibleIntegrations() {
    var sc = scopeList();
    return INT_CONFIG.filter(function (c) { return !sc.length || sc.indexOf(c.name) >= 0; });
  }
  function maskKey(s) {
    var t = String(s || '');
    if (t.length <= 7) return '••••••••';
    return t.slice(0, 3) + '••••••••' + t.slice(-4);
  }
  function intLogo(c, size) {
    return '<span class="int-logo" style="width:' + size + 'px;height:' + size + 'px;background:' + c.color + '1a;color:' + c.color + '">' + esc(c.abbr) + '</span>';
  }

  /* ---- 接口日志数据集：60 条真实推送日志 + 三平台对接演示调用记录 ---- */
  var API_DEFS = [
    { name: '订单推送', code: 'order/push', method: 'POST', freq: '实时推送' },
    { name: '订单查询', code: 'order/query', method: 'GET', freq: '30 秒轮询' },
    { name: '库存同步', code: 'stock/sync', method: 'POST', freq: '5 分钟' },
    { name: '商品上下架', code: 'product/shelf', method: 'POST', freq: '变更触发' },
    { name: '价格同步', code: 'price/sync', method: 'POST', freq: '变更触发' },
    { name: '售后通知', code: 'aftersale/notify', method: 'POST', freq: '实时推送' }
  ];
  var API_LOGS = [];
  function intTime(i) {
    var d = new Date(2026, 10, 14, 8, 53, 0);
    d.setMinutes(d.getMinutes() - i * 7);
    function p(n) { return (n < 10 ? '0' : '') + n; }
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' +
      p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }
  (function buildApiLogs() {
    var arr = [];
    (DB.logs || []).forEach(function (l, i) {
      var seed = parseInt(String(l.id || '').replace(/\D/g, ''), 10) || (i + 1);
      arr.push({
        id: l.id, time: l.time, method: l.method, path: l.path, status: l.status,
        latency: l.latency, store: l.store, trace: l.trace, ip: l.ip,
        reqBody: l.reqBody, resBody: l.resBody, demo: false,
        platform: PLAT_LIST[seed % PLAT_LIST.length], apiName: i % 9 === 0 ? '订单查询' : '订单推送'
      });
    });
    var storeNames = (DB.auths || []).map(function (a) { return a.store; }).filter(function (x) { return x; });
    if (!storeNames.length) storeNames = ['润泽心选（温州瑞安店）', '润泽心选（长沙开福店）'];
    for (var pi = 0; pi < PLAT_LIST.length; pi++) {
      for (var ai = 0; ai < API_DEFS.length; ai++) {
        for (var n = 0; n < 8; n++) {
          var seed = (pi + 1) * 131 + (ai + 1) * 37 + n * 17;
          var bad = seed % 23 === 0;
          var status = bad ? (seed % 3 === 0 ? 500 : (seed % 2 ? 401 : 429)) : 200;
          var def = API_DEFS[ai], plat = PLAT_LIST[pi];
          /* 时间交错：让不同平台 / 不同接口的最新日志混排，更贴近真实调用流水 */
          var idx = n * (PLAT_LIST.length * API_DEFS.length) + ai * PLAT_LIST.length + pi;
          var trace = 'trc_' + seed.toString(36) + '_' + pi + ai + n;
          var traceId = 'API' + (91000 + idx);
          var req = JSON.stringify({
            app_key: 'rz_' + plat.slice(0, 2) + '_sg_2026', method: def.code,
            shop_id: 'SH' + (100000 + seed), timestamp: intTime(idx), sign_type: 'HMAC-SHA256'
          }, null, 2);
          var res = status === 200
            ? JSON.stringify({ code: 0, message: 'success', data: { accepted: true, retry_count: 0 }, request_id: trace }, null, 2)
            : JSON.stringify({ code: status, message: status === 500 ? '上游服务异常' : '签名校验失败 / 限流', request_id: trace }, null, 2);
          arr.push({
            id: traceId, time: intTime(idx), method: def.method,
            path: '/openapi/' + def.code, status: status,
            latency: 90 + (seed * 13) % 1150 + (bad ? 380 : 0),
            store: storeNames[seed % storeNames.length], trace: trace,
            ip: '10.' + (10 + pi) + '.' + (seed % 200 + 1) + '.' + (seed % 250 + 1),
            reqBody: req, resBody: res, demo: true,
            platform: plat, apiName: def.name
          });
        }
      }
    }
    arr.sort(function (a, b) { return a.time < b.time ? 1 : a.time > b.time ? -1 : 0; });
    API_LOGS = arr;
  })();
  function visibleLogs() {
    if (!CUR) return [];
    var sc = scopeList();
    return sc.length ? API_LOGS.filter(function (l) { return sc.indexOf(l.platform) >= 0; }) : API_LOGS;
  }
  function intStats(name) {
    var arr = API_LOGS.filter(function (l) { return l.platform === name; });
    var ok = arr.filter(function (l) { return l.status < 400; }).length;
    var avg = arr.length ? Math.round(arr.reduce(function (a, b) { return a + b.latency; }, 0) / arr.length) : 0;
    return { calls: arr.length, rate: arr.length ? (ok / arr.length * 100).toFixed(1) : '0.0', avg: avg, errs: arr.length - ok };
  }

  /* ---- 页面：平台对接信息 ---- */
  function pageIntegration() {
    var f = state.integration;
    var list = visibleIntegrations();
    var totalShops = list.reduce(function (a, c) { return a + Number(c.shopCount || 0); }, 0);
    var scoped = visibleLogs();
    var okAll = scoped.filter(function (l) { return l.status < 400; }).length;
    var rateAll = scoped.length ? (okAll / scoped.length * 100).toFixed(1) : '0.0';
    var capability = list.length * API_DEFS.length;

    var html = '<div class="page-head"><div><h1>平台对接信息 <span class="tag-live"><i></i>已对接</span></h1>' +
      '<p>淘宝闪购 / 美团闪购即时零售 / 京东秒送 · 自研商家开放平台直连 · 数据范围：' + esc(scopeText()) + ' · 快照 ' + INT_SNAPSHOT + '</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="export" data-type="integration">导出对接清单</button>' +
      '<button class="btn" data-act="int-reset-cfg">恢复默认配置</button></div></div>';

    html += '<div class="notice"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5h.01"/></svg>' +
      '<div>本页为平台对接信息登记视图：<b>AppKey / AppSecret / 网关与回调地址</b>为演示配置，可编辑并保存在当前浏览器（localStorage），不会上传服务端；' +
      '接口日志由 ' + (DB.logs || []).length + ' 条真实开放平台推送日志样本 + 三平台对接演示调用记录组成，页面已标注口径。真实生产接入需由后端保管凭证并配置平台白名单。</div></div>';

    html += '<div class="kpi-grid" style="grid-template-columns:repeat(4,1fr)">' +
      smallStat('已对接平台', String(list.length), '淘宝闪购 / 美团闪购 / 京东秒送', '') +
      smallStat('授权门店', nf(totalShops), '三平台合计（演示）', 'blue') +
      smallStat('接口能力', String(capability), '每平台 ' + API_DEFS.length + ' 类接口', 'gold') +
      smallStat('调用成功率', rateAll + '%', '基于 ' + scoped.length + ' 条日志样本', rateAll >= 95 ? '' : 'red') +
      '</div>';

    html += '<div class="int-grid">';
    list.forEach(function (c) {
      var s = intStats(c.name);
      html += '<div class="int-card">' +
        '<div class="int-top">' + intLogo(c, 38) +
        '<div class="int-title"><strong>' + esc(c.full) + '</strong><span>' + esc(c.mode) + '</span></div>' +
        '<span class="pill ' + (c.status === '已连通' ? 'green' : 'red') + '">' + esc(c.status) + '</span></div>' +
        '<div class="int-kv"><div><span>AppKey</span><b class="mono">' + esc(maskKey(c.appKey)) + '</b></div>' +
        '<div><span>接口版本</span><b>' + esc(c.apiVersion) + ' · ' + esc(c.sign) + '</b></div>' +
        '<div class="int-kv-full"><span>API 网关</span><b class="mono ell" title="' + esc(c.gateway) + '">' + esc(c.gateway) + '</b></div>' +
        '<div><span>授权门店</span><b>' + nf(c.shopCount) + ' 家</b></div>' +
        '<div><span>自动接单 / 价格同步</span><b>' + (c.autoAccept ? '开启' : '关闭') + ' / ' + (c.priceSync ? '开启' : '关闭') + '</b></div></div>' +
        '<div class="int-stat"><div><b>' + s.calls + '</b><span>日志条数</span></div>' +
        '<div><b>' + s.rate + '%</b><span>成功率</span></div>' +
        '<div><b>' + s.avg + ' ms</b><span>平均耗时</span></div></div>' +
        '<div class="int-foot"><span>最近连通检测 <i class="mono">' + esc(c.lastCheck) + '</i></span></div>' +
        '<div class="int-actions">' +
        '<button class="link-btn" data-act="int-detail" data-id="' + esc(c.name) + '">查看详情</button>' +
        '<button class="link-btn" data-act="int-edit" data-id="' + esc(c.name) + '">编辑配置</button>' +
        '<button class="link-btn" data-act="int-test" data-id="' + esc(c.name) + '">测试连接</button>' +
        '<button class="link-btn muted" data-act="int-logs" data-id="' + esc(c.name) + '">接口日志</button>' +
        '</div></div>';
    });
    html += '</div>';

    /* 接口能力清单 */
    var rows = [];
    list.forEach(function (c) {
      API_DEFS.forEach(function (d, i) {
        rows.push({ c: c, d: d, seed: (c.shopCount + i * 7) });
      });
    });
    var shown = rows.filter(function (r) {
      if (f.platform !== '全部' && r.c.name !== f.platform) return false;
      if (f.q && (r.c.name + r.d.name + r.d.code + r.d.freq).toLowerCase().indexOf(f.q.toLowerCase()) < 0) return false;
      return true;
    });

    html += '<section class="card"><div class="card-head"><div><h3>接口能力清单</h3>' +
      '<div class="sub">各平台已开通的开放平台接口 · 调用频率 · 运行状态</div></div></div>' +
      '<div class="toolbar">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="intSearch" placeholder="搜索平台 / 接口 / 路径" value="' + esc(f.q) + '"></div>' +
      '<select id="intPlatform"><option>全部平台</option>' + list.map(function (c) {
        return '<option' + (f.platform === c.name ? ' selected' : '') + '>' + esc(c.name) + '</option>';
      }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">共 ' + shown.length + ' 项接口能力</span></div>';
    if (!shown.length) {
      html += emptyState('没有匹配的接口', '可调整平台或搜索关键词');
    } else {
      html += '<div class="table-wrap"><table class="tbl-api"><thead><tr><th>平台</th><th>接口名称</th><th>请求方式</th><th>接口路径</th><th>调用频率</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      shown.forEach(function (r) {
        html += '<tr><td>' + platChip(r.c.name) + '</td>' +
          '<td><span class="cell-main">' + esc(r.d.name) + '</span></td>' +
          '<td><span class="chip mono">' + r.d.method + '</span></td>' +
          '<td class="mono">/openapi/' + r.d.code + '</td>' +
          '<td>' + esc(r.d.freq) + '</td>' +
          '<td><span class="pill green">已开通</span></td>' +
          '<td><button class="link-btn" data-act="int-logs" data-id="' + esc(r.c.name) + '">查看日志</button></td></tr>';
      });
      html += '</tbody></table></div>';
    }
    html += '</section>';
    return html;
  }

  /* ---- 详情抽屉 ---- */
  function openIntDrawer(name) {
    var c = findInt(name);
    if (!c) return;
    var s = intStats(name);
    var recent = API_LOGS.filter(function (l) { return l.platform === name; }).slice(0, 5);
    var html = '<div class="drawer-head"><div><h3>' + esc(c.full) + ' · 对接详情</h3><p>' + esc(c.mode) + ' · 应用凭证与接口配置</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div class="int-drawer-head">' + intLogo(c, 44) + '<div><strong>' + esc(c.name) + '</strong><span>' + esc(c.status) + ' · 最近检测 ' + esc(c.lastCheck) + '</span></div></div>' +
      '<div class="section-title">应用凭证与网关</div><dl class="dl">' +
      '<dt>AppKey</dt><dd class="mono">' + esc(maskKey(c.appKey)) + '</dd>' +
      '<dt>AppSecret</dt><dd class="mono">' + esc(maskKey(c.appSecret)) + ' <span class="pill amber">已脱敏</span></dd>' +
      '<dt>API 网关</dt><dd class="mono" style="word-break:break-all">' + esc(c.gateway) + '</dd>' +
      '<dt>接口版本</dt><dd>' + esc(c.apiVersion) + ' · 签名 ' + esc(c.sign) + '</dd>' +
      '<dt>授权门店</dt><dd>' + nf(c.shopCount) + ' 家</dd>' +
      '</dl>' +
      '<div class="section-title">回调地址（平台 → 商家）</div><dl class="dl">' +
      '<dt>订单推送</dt><dd class="mono" style="word-break:break-all">' + esc(c.cbOrder) + '</dd>' +
      '<dt>库存 / 商品</dt><dd class="mono" style="word-break:break-all">' + esc(c.cbStock) + '</dd>' +
      '<dt>售后通知</dt><dd class="mono" style="word-break:break-all">' + esc(c.cbAfter) + '</dd>' +
      '</dl>' +
      '<div class="section-title">同步策略</div><dl class="dl">' +
      '<dt>订单拉取间隔</dt><dd>' + esc(c.orderInterval) + '</dd>' +
      '<dt>库存推送间隔</dt><dd>' + esc(c.stockInterval) + '</dd>' +
      '<dt>自动接单</dt><dd>' + (c.autoAccept ? '开启' : '关闭') + '</dd>' +
      '<dt>价格同步</dt><dd>' + (c.priceSync ? '开启' : '关闭') + '</dd>' +
      '<dt>已开通能力</dt><dd>' + c.scopes.map(function (x) { return '<span class="chip" style="font-size:10.8px;margin:0 4px 4px 0">' + esc(x) + '</span>'; }).join('') + '</dd>' +
      '</dl>' +
      '<div class="section-title">调用概况（日志样本）</div>' +
      '<div class="int-stat" style="margin-bottom:10px"><div><b>' + s.calls + '</b><span>日志条数</span></div>' +
      '<div><b>' + s.rate + '%</b><span>成功率</span></div><div><b>' + s.avg + ' ms</b><span>平均耗时</span></div></div>' +
      '<div class="section-title">最近调用</div>';
    if (!recent.length) html += '<p style="font-size:12.3px;color:var(--muted)">暂无日志样本</p>';
    recent.forEach(function (l) {
      html += '<div class="int-log-row"><span class="mono">' + esc(l.time) + '</span>' +
        '<span>' + esc(l.apiName) + '</span><span class="mono">' + esc(l.path) + '</span>' +
        codePill(l.status) + '<span class="mono">' + l.latency + ' ms</span></div>';
    });
    html += '</div><div class="drawer-foot"><button class="btn" data-act="int-logs" data-id="' + esc(c.name) + '">查看全部接口日志</button>' +
      '<button class="btn primary" data-act="int-edit" data-id="' + esc(c.name) + '">编辑配置</button></div>';
    openDrawer(html);
  }

  /* ---- 编辑配置弹窗 ---- */
  function intField(id, label, val, type) {
    return '<div class="field"><label>' + label + '</label><input id="' + id + '" type="' + (type || 'text') + '" value="' + esc(val) + '"></div>';
  }
  function openIntModal(name) {
    var c = findInt(name);
    if (!c) return;
    openModal('<div class="modal-head"><div><h3>编辑对接配置 · ' + esc(c.name) + '</h3><p>凭证与回调地址仅保存在当前浏览器，生产环境请由后端保管</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body">' +
      '<div class="form-grid">' +
      intField('intAppKey', 'AppKey', c.appKey) +
      intField('intAppSecret', 'AppSecret', c.appSecret, 'password') +
      intField('intGateway', 'API 网关', c.gateway) +
      intField('intVersion', '接口版本', c.apiVersion) +
      intField('intSign', '签名方式', c.sign) +
      intField('intShops', '授权门店数', c.shopCount, 'number') +
      intField('intCbOrder', '订单回调地址', c.cbOrder) +
      intField('intCbStock', '库存 / 商品回调地址', c.cbStock) +
      intField('intCbAfter', '售后通知回调地址', c.cbAfter) +
      intField('intOrderInt', '订单拉取间隔', c.orderInterval) +
      intField('intStockInt', '库存推送间隔', c.stockInterval) +
      '<div class="field"><label>状态</label><select id="intStatus"><option' + (c.status === '已连通' ? ' selected' : '') + '>已连通</option><option' + (c.status === '异常' ? ' selected' : '') + '>异常</option></select></div>' +
      '</div>' +
      '<div class="form-grid" style="margin-top:8px">' +
      '<label class="check-line"><input type="checkbox" id="intAutoAccept"' + (c.autoAccept ? ' checked' : '') + '> 开启自动接单</label>' +
      '<label class="check-line"><input type="checkbox" id="intPriceSync"' + (c.priceSync ? ' checked' : '') + '> 开启价格同步</label>' +
      '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="int-save" data-id="' + esc(c.name) + '">保存配置</button></div>', true);
  }
  function saveIntConfig(name) {
    var c = findInt(name);
    if (!c) return;
    function g(id) { var el = document.getElementById(id); return el ? el.value : ''; }
    function ck(id) { var el = document.getElementById(id); return el ? el.checked : false; }
    if (g('intAppKey')) c.appKey = g('intAppKey');
    if (g('intAppSecret')) c.appSecret = g('intAppSecret');
    if (g('intGateway')) c.gateway = g('intGateway');
    if (g('intVersion')) c.apiVersion = g('intVersion');
    if (g('intSign')) c.sign = g('intSign');
    if (g('intShops')) c.shopCount = Number(g('intShops')) || c.shopCount;
    if (g('intCbOrder')) c.cbOrder = g('intCbOrder');
    if (g('intCbStock')) c.cbStock = g('intCbStock');
    if (g('intCbAfter')) c.cbAfter = g('intCbAfter');
    if (g('intOrderInt')) c.orderInterval = g('intOrderInt');
    if (g('intStockInt')) c.stockInterval = g('intStockInt');
    c.status = g('intStatus') || c.status;
    c.autoAccept = ck('intAutoAccept');
    c.priceSync = ck('intPriceSync');
    saveInt();
    closeModal();
    render();
    toast('「' + name + '」对接配置已保存');
  }
  function testIntConnect(name) {
    var c = findInt(name);
    if (!c) return;
    toast('正在校验 ' + name + ' 开放平台连接…');
    setTimeout(function () {
      var d = new Date();
      function p(n) { return (n < 10 ? '0' : '') + n; }
      c.lastCheck = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
      c.status = '已连通';
      saveInt();
      render();
      toast(name + ' 连接正常 · 接口响应 128 ms（演示校验）');
    }, 650);
  }


  /* ============ 页面：接口日志 ============ */
  function pageLogs() {
    var f = state.logs;
    var scoped = visibleLogs();
    var allowedPlats = scopeAll() ? PLAT_LIST.slice() : scopeList();
    if (f.platform !== '全部' && allowedPlats.indexOf(f.platform) < 0) f.platform = '全部';
    var list = scoped.filter(function (l) {
      if (f.status === '2xx' && l.status >= 300) return false;
      if (f.status === '4xx' && (l.status < 400 || l.status >= 500)) return false;
      if (f.status === '5xx' && l.status < 500) return false;
      if (f.method !== '全部' && l.method !== f.method) return false;
      if (f.platform !== '全部' && l.platform !== f.platform) return false;
      if (f.api !== '全部' && l.apiName !== f.api) return false;
      if (f.q && (l.trace + l.path + l.store + l.platform + l.apiName).toLowerCase().indexOf(f.q.toLowerCase()) < 0) return false;
      return true;
    });
    var per = 12;
    var page = Math.min(f.page, Math.max(1, Math.ceil(list.length / per)));
    var rows = list.slice((page - 1) * per, page * per);
    var success = scoped.filter(function (l) { return l.status < 400; }).length;
    var rate = scoped.length ? (success / scoped.length * 100).toFixed(1) : '0.0';
    var avg = scoped.length ? Math.round(scoped.reduce(function (a, b) { return a + b.latency; }, 0) / scoped.length) : 0;
    var errs = scoped.length - success;
    var lat = scoped.map(function (l) { return l.latency; }).sort(function (a, b) { return a - b; });
    var p95 = lat.length ? lat[Math.min(lat.length - 1, Math.floor(lat.length * 0.95))] : 0;

    var html = '<div class="page-head"><div><h1>平台接口日志</h1>' +
      '<p>淘宝闪购 / 美团闪购 / 京东秒送开放平台调用链路 · 真实推送日志样本 + 对接演示记录 · 快照 ' + INT_SNAPSHOT + '</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="export" data-type="logs">导出日志</button>' +
      '<button class="btn" data-act="log-reset">重置条件</button></div></div>';

    html += '<div class="kpi-grid">' +
      smallStat('接口调用量', nf(scoped.length), '日志样本 · 保留 30 天', '') +
      smallStat('成功率', rate + '%', '目标 ≥ 95%', 'blue') +
      smallStat('平均耗时', avg + ' ms', 'P95 ' + p95 + ' ms', 'gold') +
      smallStat('异常请求', String(errs), '4xx / 5xx 共 ' + errs + ' 条', 'red') +
      '</div>';

    html += '<section class="card"><div class="toolbar">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="logSearch" placeholder="TraceID / 接口 / 门店 / 平台" value="' + esc(f.q) + '"></div>' +
      '<select id="logPlatform"><option>全部平台</option>' + allowedPlats.map(function (p) {
        return '<option' + (f.platform === p ? ' selected' : '') + '>' + esc(p) + '</option>';
      }).join('') + '</select>' +
      '<select id="logApi"><option>全部接口</option>' + API_DEFS.map(function (d) {
        return '<option' + (f.api === d.name ? ' selected' : '') + '>' + d.name + '</option>';
      }).join('') + '</select>' +
      '<select id="logStatus">' + [['全部', '全部状态'], ['2xx', '2xx 成功'], ['4xx', '4xx 客户端错误'], ['5xx', '5xx 服务端错误']].map(function (s) {
        return '<option value="' + s[0] + '"' + (f.status === s[0] ? ' selected' : '') + '>' + s[1] + '</option>';
      }).join('') + '</select>' +
      '<select id="logMethod">' + ['全部', 'GET', 'POST', 'PUT'].map(function (m) {
        return '<option' + (f.method === m ? ' selected' : '') + '>' + (m === '全部' ? '全部方法' : m) + '</option>';
      }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">命中 ' + list.length + ' 条</span></div>';

    if (!rows.length) {
      html += emptyState('没有匹配的日志记录', '可调整平台 / 接口 / 状态码或搜索关键词');
    } else {
      html += '<div class="table-wrap"><table class="tbl-api"><thead><tr><th>时间</th><th>平台</th><th>接口类型</th><th>接口路径</th><th>方法</th><th>响应码</th><th class="num">耗时</th><th>门店</th><th>操作</th></tr></thead><tbody>';
      rows.forEach(function (l) {
        html += '<tr><td class="mono">' + esc(l.time) + '</td>' +
          '<td>' + platChip(l.platform) + '</td>' +
          '<td><span class="cell-main">' + esc(l.apiName) + '</span>' + (l.demo ? '<span class="cell-sub">演示记录</span>' : '<span class="cell-sub">真实推送样本</span>') + '</td>' +
          '<td class="mono">' + esc(l.path) + '</td>' +
          '<td><span class="chip mono" style="font-weight:600;color:' + (l.method === 'GET' ? '#3A6DB3' : l.method === 'POST' ? '#12695A' : '#B0700F') + '">' + l.method + '</span></td>' +
          '<td>' + codePill(l.status) + '</td>' +
          '<td class="num" style="color:' + (l.latency > 1000 ? 'var(--red)' : 'inherit') + '">' + l.latency + ' ms</td>' +
          '<td>' + esc(l.store) + '</td>' +
          '<td><button class="link-btn" data-act="log-detail" data-id="' + esc(l.id) + '">查看</button></td></tr>';
      });
      html += '</tbody></table></div>' + pager(list.length, page, per, 'log-page');
    }
    html += '</section>';
    return html;
  }

  function openLogDrawer(id) {
    var l = API_LOGS.filter(function (x) { return x.id === id; })[0];
    if (!l) return;
    openDrawer('<div class="drawer-head"><div><h3>调用详情</h3><p class="mono">' + l.id + ' · ' + l.time + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;gap:9px;align-items:center;margin-bottom:14px"><span class="chip mono">' + l.method + '</span>' +
      '<span class="mono" style="font-size:12.6px">' + l.path + '</span><span style="margin-left:auto">' + codePill(l.status) + '</span></div>' +
      '<dl class="dl">' +
      '<dt>TraceID</dt><dd class="mono" style="display:flex;gap:8px;align-items:center"><span style="flex:1;word-break:break-all">' + l.trace + '</span>' +
      '<button class="link-btn" data-act="copy" data-text="' + l.trace + '">复制</button></dd>' +
      '<dt>所属平台</dt><dd>' + platChip(l.platform) + '</dd>' +
      '<dt>接口类型</dt><dd>' + esc(l.apiName) + (l.demo ? ' <span class="chip" style="font-size:10.6px">对接演示记录</span>' : ' <span class="chip" style="font-size:10.6px">真实推送日志</span>') + '</dd>' +
      '<dt>门店</dt><dd>' + esc(l.store) + '</dd>' +
      '<dt>耗时</dt><dd>' + l.latency + ' ms' + (l.latency > 1000 ? ' <span class="pill red" style="margin-left:6px">超阈值</span>' : '') + '</dd>' +
      '<dt>来源 IP</dt><dd class="mono">' + l.ip + '</dd>' +
      '<dt>请求时间</dt><dd class="mono">' + l.time + '</dd>' +
      '</dl>' +
      '<div class="section-title">请求 / 响应报文</div>' +
      '<div class="code-tabs"><button class="active" data-act="code-tab" data-target="req">请求 Body</button>' +
      '<button data-act="code-tab" data-target="res">响应 Body</button>' +
      '<button data-act="code-tab" data-target="header">Header</button></div>' +
      '<pre class="code-block code-pane" data-pane="req">' + esc(l.reqBody) + '</pre>' +
      '<pre class="code-block code-pane" data-pane="res" style="display:none">' + esc(l.resBody) + '</pre>' +
      '<pre class="code-block code-pane" data-pane="header" style="display:none">' + esc(JSON.stringify({
        'Content-Type': 'application/json; charset=utf-8',
        'X-Store-Id': l.store,
        'X-Trace-Id': l.trace,
        'User-Agent': 'Runze-OpenAPI/2.4.1',
        'Authorization': 'Bearer eyJhbGciOi...9f2c'
      }, null, 2)) + '</pre>' +
      '</div><div class="drawer-foot"><button class="btn" data-act="copy" data-text="' + l.trace + '">复制 TraceID</button>' +
      '<button class="btn primary" data-close>关闭</button></div>');
  }

  function switchCodeTab(btn) {
    var wrap = btn.parentNode;
    $$('button', wrap).forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    var target = btn.getAttribute('data-target');
    var body = wrap.parentNode;
    $$('.code-pane', body).forEach(function (p) {
      p.style.display = p.getAttribute('data-pane') === target ? 'block' : 'none';
    });
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('已复制到剪贴板'); }, function () { toast('复制失败，请手动选择', true); });
    } else {
      toast('当前环境不支持自动复制', true);
    }
  }

  /* ============ 页面：下载中心（任务中心 · 真实文件导出） ============ */

  var DL_KEY = 'rz_downloads_v1';
  var DL_MAX_CHARS = 900000; /* localStorage 中所有文件副本的总字符上限 */
  var DL_TASK_MAX = 250000;  /* 单任务副本上限：更大的文件只在当前会话内存保留，刷新后按需重新生成 */
  var DL_MEM = {};           /* 大文件内存副本 id -> CSV 文本 */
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
  /* 把持久化层的文件内容移入内存副本：刷新后按需重新生成，当前会话仍可立即下载 */
  function dlRelease(t) {
    if (!t || !t.content) return 0;
    var n = t.content.length;
    DL_MEM[t.id] = t.content;
    t.content = '';
    t.archived = true;
    return n;
  }
  function saveDownloads() {
    var list = DOWNLOADS.slice(0, 60), total = 0, i, j;
    /* 单个大文件不写入 localStorage，避免撑爆浏览器配额；内存中保留完整副本 */
    list.forEach(function (t) {
      if (t.content && t.content.length > DL_TASK_MAX) dlRelease(t);
      else if (t.content && DL_MEM[t.id]) delete DL_MEM[t.id];
    });
    for (i = 0; i < list.length; i++) if (list[i].content) total += list[i].content.length;
    /* 总量超限时从最旧任务开始释放，始终优先保留最新任务 */
    for (i = list.length - 1; i >= 1 && total > DL_MAX_CHARS; i--) {
      if (list[i].content) total -= dlRelease(list[i]);
    }
    for (var k = 0; k < 61; k++) {
      try { localStorage.setItem(DL_KEY, JSON.stringify(list)); DOWNLOADS = list; return; }
      catch (e) {
        var idx = -1;
        for (j = list.length - 1; j >= 0; j--) if (list[j].content) { idx = j; break; }
        if (idx < 0) break;
        dlRelease(list[idx]);
      }
    }
    DOWNLOADS = list;
  }

  var EXPORT_LABEL = {
    dashboard: '数据看板报表', orders: '订单管理数据', aftersales: '售后订单数据',
    products: '平台商品数据', stores: '门店信息列表', analytics: '门店经营指标分析',
    comp: '商圈竞品分析报告', auth: '店铺授权与绑定列表', logs: '平台接口日志记录',
    integration: '平台对接信息清单',
    city_board: '城市看板报表', store_board: '门店看板报表', channel_board: '渠道看板报表'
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
      /* 大文件（>2MB）浏览器落盘更慢，延迟释放 ObjectURL，避免下载被提前中断 */
      var holdMs = payload.length > 2000000 ? 60000 : 3000;
      setTimeout(function () {
        if (url) { try { URL.revokeObjectURL(url); } catch (e) { } }
        if (a.parentNode) a.parentNode.removeChild(a);
      }, holdMs);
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
      var sc = asSc();
      list = asFiltered(af.plat);
      head = ['所属平台'].concat((sc.cols || []).map(function (c) { return c.l; }));
      rows.push(head);
      list.forEach(function (a) {
        rows.push([a.platform].concat((sc.cols || []).map(function (c) {
          var v = a[c.k];
          return c.t === 'money' ? asNum(v).toFixed(2) : (v == null ? '' : v);
        })));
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
    } else if (type === 'city_board' || type === 'store_board' || type === 'channel_board') {
      var bf = type === 'city_board' ? state.cityBoard : type === 'store_board' ? state.storeBoard : state.channelBoard;
      var bl = bdFilter(ORDERS, bf);
      meta(EXPORT_LABEL[type] + ' · ' + bdRangeText(bf.days, bf));
      rows.push(['筛选条件', '时间=' + bdRangeText(bf.days, bf), '平台=' + bf.platform,
        '省份=' + (bf.province || '全部'), '城市=' + (bf.city || '全部'), '店铺=' + (bf.store || '全部'),
        '统计口径=' + bdMetricLabel(bf.metric) + (bdIsDaily(bf.days) ? ' · 横轴=小时' : ' · 横轴=日期')]);
      rows.push(['数据范围', scopeText()]);
      if (type === 'city_board') {
        rows.push([]);
        rows.push(['【省份订单分布】']);
        rows.push(['省份/地区', '订单量', '成交额(元)', '完成单量', '取消单量', '客单价(元)', '覆盖城市数']);
        bdProvAgg(bl).forEach(function (a) {
          var cs = {};
          bl.forEach(function (o) { if (bdProvince(o.city) === a.name) cs[cityKey(o.city)] = 1; });
          rows.push([a.name, a.orders, a.gmv.toFixed(2), a.done, a.cancel,
            (a.orders ? a.gmv / a.orders : 0).toFixed(2), Object.keys(cs).length]);
        });
        rows.push([]);
        rows.push(['【城市总览 · 平台订单】']);
        rows.push(['省份/地区', '城市', '平台', '订单量', '成交额(元)', '完成单量', '取消单量', '客单价(元)']);
        bdAgg(bl, function (o) { return cityKey(o.city) + '|' + o.platform; }).forEach(function (a) {
          var p = a.name.split('|');
          rows.push([bdProvince(p[0]), p[0], p[1], a.orders, a.gmv.toFixed(2), a.done, a.cancel,
            (a.orders ? a.gmv / a.orders : 0).toFixed(2)]);
        });
        if (bdIsDaily(bf.days)) {
          rows.push(['【城市 × 小时趋势】']);
          rows.push(['城市', '小时', '订单量', '成交额(元)']);
          bdHourAgg(bl, function (o) { return cityKey(o.city); }).forEach(function (a) {
            Object.keys(a.hours).sort(function (x, y) { return x - y; }).forEach(function (h) {
              rows.push([a.name, ('0' + h).slice(-2) + '时', a.hours[h].orders, a.hours[h].gmv.toFixed(2)]);
            });
          });
        } else {
          rows.push([]);
          rows.push(['【城市 × 日期趋势】']);
          rows.push(['城市', '日期', '订单量', '成交额(元)']);
          bdAgg(bl, function (o) { return cityKey(o.city); }).forEach(function (a) {
            Object.keys(a.days).sort().forEach(function (d) {
              rows.push([a.name, d, a.days[d], (a.gdays[d] || 0).toFixed(2)]);
            });
          });
        }
        var bss = bdShipStates(bl), bst2 = bdShipStats(bl);
        rows.push([]);
        rows.push(['【城市 × 订单配送状态】']);
        rows.push(['省份/地区', '城市', '总单量'].concat(bss).concat(['送达率(%)', '取消率(%)']));
        bst2.forEach(function (s) {
          var dn = s.ships['已送达'] || 0, cn = s.ships['已取消'] || 0;
          rows.push([bdProvince(s.name), s.name, s.total].concat(bss.map(function (st) { return s.ships[st] || 0; }))
            .concat([(s.total ? dn / s.total * 100 : 0).toFixed(1), (s.total ? cn / s.total * 100 : 0).toFixed(1)]));
        });
      } else if (type === 'store_board') {
        var bst = bdStockMap();
        rows.push([]);
        rows.push(['【门店 SABC 分级 · 单量 · 经营】']);
        rows.push(['等级', '门店ID', '门店', '省份/城市', '平台', '订单量', '成交额(元)', '完成单量',
          '完成率(%)', '客单价(元)', 'SKU数', '零库存SKU']);
        bdGrades(bdStoreStats(bl)).forEach(function (s) {
          var k = bst[s.name] || { sku: 0, zero: 0 };
          rows.push([s.grade, s.id || '—', s.name, bdProvince(s.city) + '/' + cityKey(s.city),
            s.platforms.join(' / '), s.orders, s.gmv.toFixed(2), s.done,
            (s.orders ? s.done / s.orders * 100 : 0).toFixed(1),
            (s.orders ? s.gmv / s.orders : 0).toFixed(2), k.sku, k.zero]);
        });
        rows.push([]);
        rows.push(['【门店商品库存】']);
        rows.push(['门店', 'SKU数', '在售SKU', '库存合计', '零库存SKU']);
        Object.keys(bst).forEach(function (n) {
          var k = bst[n]; rows.push([n, k.sku, k.onSale, k.stock, k.zero]);
        });
      } else {
        rows.push([]);
        rows.push(['【平台 + 渠道 × 店铺订单明细】']);
        rows.push(['省份/地区', '城市', '平台/渠道', '店铺', '订单量', '成交额(元)', '完成单量', '客单价(元)']);
        bdAgg(bl, function (o) { return o.store + '|' + o.platform + '|' + cityKey(o.city); }).forEach(function (a) {
          var p = a.name.split('|');
          rows.push([bdProvince(p[2]), p[2], p[1], p[0], a.orders, a.gmv.toFixed(2), a.done,
            (a.orders ? a.gmv / a.orders : 0).toFixed(2)]);
        });
      }
      rows.push([]);
      rows.push(['口径说明', '订单口径=订单管理数据；省份按城市归属映射；SABC 按当前范围内门店成交额排序分级；平台与渠道在订单数据中同值。']);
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
      name: (EXPORT_LABEL[type] || '数据导出') + '_' + ts.replace(/[-\s:]/g, '') + '_' + (Date.now() % 10000) + '.csv',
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

    html += '<section class="card"><div class="card-head"><div><h3>下载任务列表</h3><div class="sub">按创建时间倒序 · 导出内容遵循当前账号的数据权限 · CSV 带 BOM，可直接用 Excel / WPS 打开</div></div></div>';
    if (!DOWNLOADS.length) {
      html += emptyState('暂无下载任务', '在订单 / 商品 / 门店 / 竞品分析等页面点击「导出」，会立即下载文件并在此生成任务');
    } else {
      html += '<div class="table-wrap"><table class="tbl-user"><thead><tr><th>文件名</th><th>来源模块</th><th>生成时间</th><th>大小 / 行数</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      DOWNLOADS.forEach(function (t) {
        var label = EXPORT_LABEL[t.type] || '数据导出';
        html += '<tr><td><span class="cell-main mono" title="' + esc(t.name) + '">📄 ' + esc(t.name) + '</span>' +
          '<span class="cell-sub">' + ((t.content || DL_MEM[t.id]) ? '文件副本已就绪 · 可重复下载' : '按需按当前数据生成') +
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
    var content = t.content || DL_MEM[t.id];
    if (!content) {
      var r;
      try { r = buildExportCsv(t.type); }
      catch (e) { toast('文件内容生成失败：' + e.message, true); return; }
      content = r.text;
      t.content = r.text; t.lines = r.lines; t.scope = r.scope;
      t.bytes = dlByteLen('\ufeff' + r.text); t.size = dlFmtBytes(t.bytes);
      t.archived = false;
      saveDownloads();
      regenerated = true;
    }
    var ok = downloadCsv(content, t.name);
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

  /* 供调试 / 自动化测试读取（只读）：任务元数据与当前会话可用的文件内容 */
  window.RZ_DL = {
    tasks: function () { return DOWNLOADS.map(function (t) { return JSON.parse(JSON.stringify(t)); }); },
    content: function (id) {
      var t = DOWNLOADS.filter(function (x) { return x.id === id; })[0];
      return t ? (t.content || DL_MEM[id] || '') : '';
    }
  };

  /* ============ 页面：竞品分析（门店商圈 5km · 快消水饮线上门店） ============ */

  function hashStr(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h >>> 0;
  }
  function mulberry32(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* 商品名称 → {brand, spec, pack, sizeL}（解析我方真实商品名） */
  function parseProduct(name) {
    var brand = '其他';
    var brands = ['农夫山泉', '怡宝', '百岁山', '娃哈哈', '景田', '康师傅', '本地优选', '润泽'];
    for (var i = 0; i < brands.length; i++) { if (name.indexOf(brands[i]) >= 0) { brand = brands[i]; break; } }
    var m = name.match(/(\d+(?:\.\d+)?)\s*(ml|L)(?:\s*[×x*]\s*(\d+))?/i);
    var sizeL = 0, count = 1, spec = '—';
    if (m) {
      var v = parseFloat(m[1]);
      if (m[2].toLowerCase() === 'ml') v = v / 1000;
      sizeL = v;
      count = m[3] ? parseInt(m[3], 10) : 1;
      spec = m[1] + (m[2].toLowerCase() === 'ml' ? 'ml' : 'L') + (m[3] ? '*' + m[3] : '');
    }
    var pack = '瓶装';
    if (/循环桶/.test(name)) pack = '循环桶';
    else if (/一次性桶|免押金/.test(name)) pack = '一次性桶';
    else if (/桶/.test(name)) pack = '桶装水';
    else if (/塑包/.test(name)) pack = '塑包';
    else if (/整箱|\*\d+/.test(name)) pack = '整箱';
    return { brand: brand, spec: spec, pack: pack, sizeL: sizeL, count: count };
  }

  /* 我方商品维度（真实数据：订单管理数据.xlsx 按商品聚合；多商品订单按件数均摊金额） */
  function myProductMetrics() {
    var agg = {};
    ORDERS.forEach(function (o) {
      var tq = 0;
      o.items.forEach(function (it) { tq += it.qty; });
      if (!tq) return;
      o.items.forEach(function (it) {
        var a = agg[it.name] || (agg[it.name] = { name: it.name, qty: 0, rev: 0, orders: 0 });
        a.qty += it.qty;
        a.rev += o.amount * it.qty / tq;
        a.orders += 1;
      });
    });
    var out = Object.keys(agg).map(function (k) {
      var a = agg[k];
      var p = parseProduct(a.name);
      a.brand = p.brand; a.spec = p.spec; a.pack = p.pack; a.sizeL = p.sizeL;
      a.totalL = p.sizeL * (p.count || 1);
      a.price = a.qty ? a.rev / a.qty : 0;
      a.perL = a.totalL ? a.price / a.totalL : 0;
      return a;
    });
    out.sort(function (a, b) { return b.qty - a.qty; });
    return out;
  }

  /* 竞品目录：水饮快消常见规格（价格锚定我方真实元/升价 × 品牌系数） */
  var COMP_CATALOG = [
    ['农夫山泉', '19L/桶', 19, '循环桶'], ['怡宝', '18.9L/桶', 18.9, '循环桶'], ['本地优选', '19L/桶', 19, '循环桶'],
    ['农夫山泉', '12.8L/桶', 12.8, '一次性桶'], ['娃哈哈', '15L/桶', 15, '一次性桶'], ['怡宝', '12.8L/桶', 12.8, '一次性桶'],
    ['娃哈哈', '5.5L*4桶', 22, '塑包'], ['景田', '4.6L*4桶', 18.4, '塑包'], ['农夫山泉', '4L*4桶', 16, '塑包'],
    ['怡宝', '555ml*24瓶', 13.32, '整箱'], ['农夫山泉', '550ml*12瓶', 6.6, '整箱'], ['农夫山泉', '550ml*24瓶', 13.2, '整箱'],
    ['百岁山', '348ml*24瓶', 8.35, '整箱'], ['百岁山', '1.5L*12瓶', 18, '整箱'], ['百岁山', '1L*15瓶', 15, '整箱'],
    ['娃哈哈', '350ml*24瓶', 8.4, '整箱'], ['怡宝', '1.5L*12瓶', 18, '整箱'], ['康师傅', '550ml*24瓶', 13.2, '整箱'],
    ['怡宝', '555ml*12瓶', 6.66, '整箱']
  ];
  var BRAND_FACTOR = { '百岁山': 1.6, '农夫山泉': 1.2, '怡宝': 1.1, '景田': 1.15, '娃哈哈': 0.9, '康师傅': 0.8, '本地优选': 0.7, '其他': 1 };
  var ACT_POOL = ['满39减5', '限时折扣 8.5折', '第二件半价', '新人立减3元', '满2桶减2', '免费配送', '满25减3', '收藏领券'];
  var COMP_SUFFIX = ['优选水站', '便利超市', '生活超市', '送水站', '云超仓', '百货商行', '社区团购点', '水饮专营店'];

  /* 门店商圈：以门店为圆心，半径 km 内确定性生成竞品门店与商品（模拟估算） */
  function buildBizCircle(store, radiusKm) {
    var rnd = mulberry32(hashStr(String(store.id || store.name)));
    var mys = myProductMetrics();
    /* 我方各包装类 元/升 基准 */
    var perL = {}, perLCnt = {};
    mys.forEach(function (p) {
      if (!p.perL || !isFinite(p.perL) || p.perL <= 0 || p.perL > 20) return;
      perL[p.pack] = (perL[p.pack] || 0) + p.perL; perLCnt[p.pack] = (perLCnt[p.pack] || 0) + 1;
    });
    var myPerL = {};
    Object.keys(perL).forEach(function (k) { myPerL[k] = perL[k] / perLCnt[k]; });
    var defPerL = { '循环桶': 1.1, '一次性桶': 1.15, '塑包': 2.2, '整箱': 2.7, '瓶装': 2.7 };

    /* 竞品门店 */
    var n = 6 + Math.floor(rnd() * 4); /* 6-9 家 */
    var areaSeed = (store.address || store.city || '').replace(/[0-9号]/g, '');
    var comps = [];
    for (var i = 0; i < n; i++) {
      var dist = 0.4 + rnd() * 4.4;
      var ang = rnd() * Math.PI * 2;
      var plat = ['美团闪购', '京东秒送', '淘宝闪购'][Math.floor(rnd() * 3)];
      var area = areaSeed.length >= 2 ? areaSeed.slice(0, 2 + Math.floor(rnd() * 3)) : (store.city || '本地');
      var acts = [];
      var actN = 1 + Math.floor(rnd() * 2);
      for (var j = 0; j < actN; j++) {
        var av = ACT_POOL[Math.floor(rnd() * ACT_POOL.length)];
        if (acts.indexOf(av) < 0) acts.push(av);
      }
      comps.push({
        name: area + COMP_SUFFIX[Math.floor(rnd() * COMP_SUFFIX.length)],
        platform: plat, distance: dist, angle: ang,
        rating: (4.2 + rnd() * 0.7).toFixed(1),
        monthly: Math.round(420 + rnd() * 2300),
        sku: 7 + Math.floor(rnd() * 14),
        delivery: Math.round(18 + rnd() * 28),
        acts: acts
      });
    }
    comps.sort(function (a, b) { return a.distance - b.distance; });
    var inRange = comps.filter(function (c) { return c.distance <= radiusKm; });

    /* 竞品商品（每店 6-10 个 SKU，价格锚定我方元/升 × 品牌系数 × 距离扰动） */
    var items = [];
    inRange.forEach(function (c) {
      var cnt = 6 + Math.floor(rnd() * 5);
      var picked = COMP_CATALOG.slice().sort(function () { return rnd() - 0.5; }).slice(0, cnt);
      picked.forEach(function (e) {
        var base = (myPerL[e[3]] || defPerL[e[3]] || 2.5) * (BRAND_FACTOR[e[0]] || 1);
        var jitter = 0.85 + rnd() * 0.3;
        var promo = e[2] * base * jitter;
        promo = promo < 10 ? Math.round(promo * 10) / 10 : Math.round(promo) - 0.1;
        var orig = promo * (1.08 + rnd() * 0.18);
        orig = orig < 10 ? Math.round(orig * 10) / 10 : Math.round(orig) - 0.1;
        var sales = Math.round(60 + rnd() * 850 * (1.15 - c.distance / (radiusKm + 1)));
        items.push({
          store: c.name, platform: c.platform, distance: c.distance,
          name: e[0] + ' ' + e[1], brand: e[0], spec: e[1], pack: e[3], sizeL: e[2],
          promo: promo, orig: orig, act: acts.length && rnd() > 0.35 ? c.acts[Math.floor(rnd() * c.acts.length)] : '',
          sales: sales, perL: promo / e[2]
        });
      });
    });
    items.sort(function (a, b) { return b.sales - a.sales; });

    /* 聚合 */
    var brands = {}, packs = {}, actCount = 0, compSales = 0, perLSum = 0, perLN = 0;
    items.forEach(function (it) {
      brands[it.brand] = (brands[it.brand] || 0) + it.sales;
      if (!packs[it.pack]) packs[it.pack] = { comp: 0, n: 0 };
      packs[it.pack].comp += it.perL; packs[it.pack].n += 1;
      if (it.act) actCount += 1;
      compSales += it.sales;
      perLSum += it.perL; perLN += 1;
    });
    var myPacks = {};
    mys.forEach(function (p) {
      if (!myPacks[p.pack]) myPacks[p.pack] = { sum: 0, n: 0 };
      if (p.perL && isFinite(p.perL) && p.perL > 0 && p.perL <= 20) { myPacks[p.pack].sum += p.perL; myPacks[p.pack].n += 1; }
    });
    var myPerLPack = {};
    Object.keys(myPacks).forEach(function (k) { if (myPacks[k].n) myPerLPack[k] = myPacks[k].sum / myPacks[k].n; });
    var compPerL = perLN ? perLSum / perLN : 0;
    var myAllL = 0, myAllN = 0;
    Object.keys(myPerL).forEach(function (k) { myAllL += myPerL[k]; myAllN += 1; });
    var myAvgL = myAllN ? myAllL / myAllN : 0;
    var priceIndex = myAvgL ? Math.round(compPerL / myAvgL * 100) : 0;
    var skuCount = 0;
    inRange.forEach(function (c) { skuCount += c.sku; });

    return {
      store: store, radius: radiusKm, comps: comps, inRange: inRange, items: items,
      brands: brands, packCompPerL: packs, myPerLPack: myPerLPack,
      actCount: actCount, compSales: compSales, priceIndex: priceIndex, skuCount: skuCount, myAvgL: myAvgL
    };
  }

  function packClassIcon(p) {
    if (p === '循环桶' || p === '一次性桶' || p === '桶装水') return '🪣';
    if (p === '塑包') return '📦';
    return '💧';
  }

  function pageCompetitors() {
    var st = state.comp;
    /* 默认商圈门店：GMV 第一的门店（含数据权限过滤） */
    var topStore = null;
    if (DASH.stores.length) {
      topStore = STORES.filter(function (x) { return x.name === DASH.stores[0].name; })[0] || null;
    }
    if (!topStore && STORES.length) topStore = STORES[0];
    var store = STORES.filter(function (x) { return x.id === st.storeId; })[0] || topStore;
    if (!store || !store.id) {
      return '<div class="page-head"><div><h1>竞品分析</h1><p>门店数据尚未加载</p></div></div>' + emptyState('暂无门店', '请先在「门店管理」导入门店数据');
    }
    var bc = buildBizCircle(store, st.radius);
    var mys = myProductMetrics();

    var storeOpts = STORES.slice().sort(function (a, b) { return a.name < b.name ? -1 : 1; }).map(function (x) {
      return '<option value="' + esc(x.id) + '"' + (x.id === store.id ? ' selected' : '') + '>' + esc(x.name) + '（' + esc(x.platform) + ' · ' + esc(x.city) + '）</option>';
    }).join('');
    var brandOpts = Object.keys(bc.brands).sort().map(function (b) {
      return '<option' + (st.brand === b ? ' selected' : '') + '>' + esc(b) + '</option>';
    }).join('');

    var html = '<div class="page-head"><div><h1>竞品分析 <span class="tag-live"><i></i>商圈 5km</span></h1>' +
      '<p>以门店为圆心的商圈竞品扫描 · 快消水饮类线上门店（美团闪购 / 京东秒送 / 淘宝闪购）· 维度：商品名称 / 规格 / 包装 / 价格 / 活动 / 销量</p></div>' +
      '<div class="head-actions"><button class="btn" data-act="export" data-type="comp">导出商圈竞品报告</button></div></div>';

    /* 查询条件 */
    html += '<section class="card"><div class="toolbar wrap">' +
      '<select id="compStore" style="min-width:270px">' + storeOpts + '</select>' +
      '<div class="seg">' +
      '<button class="' + (st.radius === 3 ? 'on' : '') + '" data-act="comp-radius" data-v="3">3 km</button>' +
      '<button class="' + (st.radius === 5 ? 'on' : '') + '" data-act="comp-radius" data-v="5">5 km</button></div>' +
      '<select id="compBrand"><option>全部品牌</option>' + brandOpts + '</select>' +
      '<span class="spacer"></span>' +
      '<span class="cell-sub" style="text-align:right">圆心：' + esc(store.name) + '<br>' + esc(store.address || store.city) + ' · ' + esc(store.platform) + '</span></div></section>';

    /* 口径说明 */
    html += '<div class="notice scope"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v5"/></svg>' +
      '<span>口径说明：圆心门店、我方商品价格与销量来自真实数据（门店信息列表 + 订单管理数据）；竞品门店与商品为基于商圈的<b>模拟估算</b>（价格锚定我方真实元/升价 × 品牌系数），可在采集到平台竞品数据后导入替换。</span></div>';

    /* KPI */
    html += '<div class="kpi-grid five">' +
      smallStat('商圈内竞品门店', nf(bc.inRange.length) + '<small>家</small>', '半径 ' + st.radius + ' km · 共监测 ' + bc.comps.length + ' 家', '') +
      smallStat('竞品在售 SKU', nf(bc.skuCount) + '<small>个</small>', '水饮为主 · 店均 ' + (bc.inRange.length ? Math.round(bc.skuCount / bc.inRange.length) : 0) + ' 个', 'blue') +
      smallStat('竞品均价指数', String(bc.priceIndex), '我方 = 100（元/升口径）' + (bc.priceIndex > 100 ? ' · 竞品更贵' : bc.priceIndex < 100 ? ' · 竞品更便宜' : ''), bc.priceIndex > 100 ? 'green' : 'red') +
      smallStat('商圈月销量（估）', nf(bc.compSales) + '<small>件</small>', '竞品门店合计 · 估算值', 'gold') +
      smallStat('在促活动', nf(bc.actCount) + '<small>个</small>', '满减 / 折扣 / 第二件半价等', 'red') +
      '</div>';

    /* 商圈示意图 + 品牌占比 */
    var R = 165, C = 190;
    var dotIn = bc.inRange.map(function (c) {
      var x = C + Math.cos(c.angle) * (c.distance / st.radius) * R;
      var y = C + Math.sin(c.angle) * (c.distance / st.radius) * R;
      var col = c.platform === '美团闪购' ? '#FFC300' : c.platform === '京东秒送' ? '#C1463D' : '#3A6DB3';
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7" fill="' + col + '" opacity="0.92"><title>' +
        esc(c.name) + ' · ' + c.platform + ' · 距离 ' + c.distance.toFixed(1) + 'km · 月销约 ' + c.monthly + '件</title></circle>' +
        '<text x="' + x.toFixed(1) + '" y="' + (y - 11).toFixed(1) + '" text-anchor="middle" font-size="9" fill="#5D716B">' + esc(c.name.slice(0, 6)) + '</text>';
    }).join('');
    var dotOut = bc.comps.filter(function (c) { return c.distance > st.radius; }).map(function (c) {
      var x = C + Math.cos(c.angle) * R, y = C + Math.sin(c.angle) * R;
      return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="#A9B8B2" opacity="0.55"><title>' + esc(c.name) + ' · 距离 ' + c.distance.toFixed(1) + 'km（' + st.radius + 'km 半径外）</title></circle>';
    }).join('');
    var brandList = Object.keys(bc.brands).sort(function (a, b) { return bc.brands[b] - bc.brands[a]; });
    var brandMax = Math.max.apply(null, brandList.map(function (b) { return bc.brands[b]; }).concat([1]));
    var brandBars = brandList.map(function (b) {
      var v = bc.brands[b];
      return '<div class="hbar"><span class="hl-label">' + esc(b) + '</span><div class="hl-track"><div class="hl" style="width:' + Math.round(v / brandMax * 100) + '%;background:#12695A"></div></div><span class="hl-val">' + nf(v) + ' 件</span></div>';
    }).join('');

    html += '<div class="grid-2">' +
      '<section class="card"><div class="card-head"><div><h3>商圈竞品分布</h3><div class="sub">以「' + esc(store.name) + '」为圆心 · 半径 ' + st.radius + ' km · 点大小≈月销量</div></div></div>' +
      '<svg viewBox="0 0 380 380" style="width:100%;max-height:430px">' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + R + '" fill="#F1F9F6" stroke="#2FA68C" stroke-dasharray="5 4"/>' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + (R * 0.6).toFixed(0) + '" fill="none" stroke="#9CCDC0" stroke-dasharray="4 4"/>' +
      '<circle cx="' + C + '" cy="' + C + '" r="' + (R / 5).toFixed(0) + '" fill="none" stroke="#C9DFD6"/>' +
      '<text x="' + (C + 4) + '" y="' + (C - R / 5 + 12) + '" font-size="9" fill="#8AA097">1km</text>' +
      '<text x="' + (C + 4) + '" y="' + (C - R * 0.6 + 12) + '" font-size="9" fill="#8AA097">3km</text>' +
      '<text x="' + (C + 4) + '" y="' + (C - R + 12) + '" font-size="9" fill="#8AA097">' + st.radius + 'km</text>' +
      '<circle cx="' + C + '" cy="' + C + '" r="10" fill="#12695A"><title>' + esc(store.name) + '（我方）</title></circle>' +
      '<text x="' + C + '" y="' + (C + 26) + '" text-anchor="middle" font-size="10.5" font-weight="600" fill="#12463C">我方门店</text>' +
      dotIn + dotOut + '</svg>' +
      '<div class="legend" style="justify-content:center;padding-bottom:10px"><span><i style="background:#FFC300"></i>美团闪购</span><span><i style="background:#C1463D"></i>京东秒送</span><span><i style="background:#3A6DB3"></i>淘宝闪购</span><span><i style="background:#A9B8B2"></i>半径外</span></div></section>' +
      '<section class="card"><div class="card-head"><div><h3>竞品品牌销量占比</h3><div class="sub">商圈内竞品商品月销量（估）· 按品牌汇总</div></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;padding:6px 2px 12px">' + (brandBars || emptyState('暂无数据', '')) + '</div>' +
      '<div class="perm-note" style="border-top:1px dashed var(--line);padding-top:10px">品牌系数基于水饮市场公开价格带设定：百岁山 1.6 / 农夫山泉 1.2 / 怡宝 1.1 / 景田 1.15 / 娃哈哈 0.9 / 康师傅 0.8 / 本地品牌 0.7。</div></section>' +
      '</div>';

    /* 价格带对比（元/升，我方 vs 竞品） */
    var packOrder = ['循环桶', '一次性桶', '桶装水', '塑包', '整箱', '瓶装'];
    var packRows = packOrder.filter(function (p) { return bc.packCompPerL[p]; }).map(function (p) {
      var comp = bc.packCompPerL[p].comp / bc.packCompPerL[p].n;
      var mine = bc.myPerLPack[p] || 0;
      var mx = Math.max(comp, mine) || 1;
      var diff = mine ? Math.round((comp - mine) / mine * 100) : 0;
      return '<tr><td><span class="cell-main">' + packClassIcon(p) + ' ' + p + '</span></td>' +
        '<td class="num">' + (mine ? '¥' + mine.toFixed(2) : '—') + '</td>' +
        '<td class="num strong">¥' + comp.toFixed(2) + '</td>' +
        '<td class="num"><span class="pill ' + (diff > 3 ? 'red' : diff < -3 ? 'green' : 'gray') + '">' + (diff > 0 ? '+' : '') + diff + '%</span></td>' +
        '<td><div class="hbar"><div class="hl-track"><div class="hl" style="width:' + Math.round(mine / mx * 100) + '%;background:#12695A"></div></div><div class="hl-track"><div class="hl" style="width:' + Math.round(comp / mx * 100) + '%;background:#B9892F"></div></div></div></td></tr>';
    }).join('');
    html += '<section class="card"><div class="card-head"><div><h3>价格带对比（元 / 升）</h3><div class="sub">按包装规格 · 绿条 = 我方（真实数据） · 黄条 = 竞品均值（估算）</div></div></div>' +
      '<div class="table-wrap"><table><thead><tr><th>包装</th><th class="num">我方 元/升</th><th class="num">竞品 元/升</th><th class="num">价差</th><th style="width:46%">对比</th></tr></thead><tbody>' + packRows + '</tbody></table></div></section>';

    /* 竞品门店卡片 */
    var compCards = bc.inRange.map(function (c) {
      return '<div class="comp-card"><div class="comp-top"><strong>' + esc(c.name) + '</strong>' + platChip(c.platform) + '</div>' +
        '<div class="comp-meta"><span>📍 ' + c.distance.toFixed(1) + ' km</span><span>⭐ ' + c.rating + '</span><span>🛵 ' + c.delivery + ' 分钟</span><span>📦 ' + c.sku + ' SKU</span></div>' +
        '<div class="comp-sales">月销约 <b>' + nf(c.monthly) + '</b> 件</div>' +
        (c.acts.length ? '<div class="mini-tags">' + c.acts.map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('') + '</div>' : '<div class="comp-noact">暂无促销活动</div>') +
        '</div>';
    }).join('');
    html += '<section class="card"><div class="card-head"><div><h3>商圈竞品门店</h3><div class="sub">' + bc.inRange.length + ' 家水饮类线上门店 · 半径 ' + st.radius + ' km 内（按距离排序）</div></div></div>' +
      '<div class="comp-grid">' + compCards + '</div></section>';

    /* 商品维度对比表 */
    var allItems = st.brand === '全部' ? bc.items : bc.items.filter(function (x) { return x.brand === st.brand; });
    var PER = 10;
    var pages = Math.max(1, Math.ceil(allItems.length / PER));
    if (st.page > pages) st.page = pages;
    var rows = allItems.slice((st.page - 1) * PER, st.page * PER).map(function (it) {
      var my = null, best = 1e9;
      for (var i = 0; i < mys.length; i++) {
        if (mys[i].brand !== it.brand || mys[i].pack !== it.pack) continue;
        var dl = Math.abs((mys[i].totalL || 0) - it.sizeL);
        if (dl < best) { best = dl; my = mys[i]; }
      }
      var myPrice = my ? my.price : null;
      var diff = myPrice ? Math.round((it.promo - myPrice) / myPrice * 100) : null;
      return '<tr><td><span class="cell-main" title="' + esc(it.name) + '">' + esc(it.name) + '</span></td>' +
        '<td>' + it.spec + '</td><td>' + packClassIcon(it.pack) + ' ' + it.pack + '</td>' +
        '<td><span class="cell-main" title="' + esc(it.store) + '">' + esc(it.store) + '</span><span class="cell-sub">' + it.distance.toFixed(1) + ' km</span></td>' +
        '<td>' + platChip(it.platform) + '</td>' +
        '<td class="num strong">¥' + it.promo.toFixed(1) + '</td><td class="num" style="color:var(--muted)">¥' + it.orig.toFixed(1) + '</td>' +
        '<td class="num">' + (myPrice ? '¥' + myPrice.toFixed(1) : '—') + '</td>' +
        '<td class="num">' + (diff === null ? '—' : '<span class="pill ' + (diff > 3 ? 'red' : diff < -3 ? 'green' : 'gray') + '">' + (diff > 0 ? '+' : '') + diff + '%</span>') + '</td>' +
        '<td>' + (it.act ? '<span class="chip">' + esc(it.act) + '</span>' : '—') + '</td>' +
        '<td class="num strong">' + nf(it.sales) + '</td></tr>';
    }).join('');
    html += '<section class="card"><div class="card-head"><div><h3>竞品商品维度对比</h3>' +
      '<div class="sub">' + (st.brand === '全部' ? '全部品牌' : esc(st.brand)) + ' · 共 ' + allItems.length + ' 条商品记录 · 按月销量（估）降序 · 价差 = 竞品促销价 vs 我方同类均价</div></div>' +
      '<div class="right"><button class="btn sm" data-act="export" data-type="comp">导出</button></div></div>' +
      '<div class="table-wrap"><table class="tbl-comp"><thead><tr><th>商品名称</th><th>规格</th><th>包装</th><th>竞品门店</th><th>平台</th>' +
      '<th class="num">促销价</th><th class="num">原价</th><th class="num">我方价</th><th class="num">价差</th><th>活动</th><th class="num">月销量（估）</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      pager(allItems.length, st.page, PER, 'comp-page') + '</section>';

    /* 销量 TOP10 */
    var top10 = allItems.slice(0, 10);
    var tmax = top10.length ? top10[0].sales : 1;
    var topRows = top10.map(function (it, i) {
      return '<div class="hbar"><span class="hl-label" style="width:150px">' + (i + 1) + '. ' + esc(it.name) + '</span>' +
        '<div class="hl-track"><div class="hl" style="width:' + Math.round(it.sales / tmax * 100) + '%;background:' + (i < 3 ? '#12695A' : '#7FB8A9') + '"></div></div>' +
        '<span class="hl-val">' + nf(it.sales) + ' 件 · ' + esc(it.store) + '</span></div>';
    }).join('');
    html += '<section class="card"><div class="card-head"><div><h3>竞品商品销量 TOP 10</h3><div class="sub">商圈内竞品月销量（估）· 可作为选品与定价参照</div></div></div>' +
      '<div style="display:flex;flex-direction:column;gap:9px;padding:6px 2px 12px">' + topRows + '</div></section>';

    return html;
  }

  /* ============ 页面：用户管理 ============ */
  var ROLE_DRAFT = null;

  function permBadgesFor(roleId) {
    var r = roleById(roleId);
    if (!r) return '<span class="chip">未分配</span>';
    if (r.all) return '<span class="pill green">全部权限</span>';
    var keys = Object.keys(r.perms || {});
    var acts = {};
    keys.forEach(function (k) { (r.perms[k] || []).forEach(function (a) { acts[a] = 1; }); });
    var out = '';
    PERM_ACTS.forEach(function (p) { if (acts[p.k]) out += '<span class="mini-tag">' + p.label + '</span>'; });
    return '<span class="mini-tags">' + out + '</span>';
  }

  /* ===== 账号数据权限（平台 + 城市 + 门店） ===== */
  var USR_SCOPE = null, USR_CQ = '', USR_SQ = '';

  function scopeTextOf(u) {
    var s = normScope(u);
    if (!s.platforms.length && !s.cities.length && !s.stores.length) return '全部平台 · 全部城市 · 全部门店';
    var names = s.stores.map(function (id) {
      var st = ALL_DATA.stores.filter(function (x) { return String(x.storeId) === String(id); })[0];
      return st ? st.name : id;
    });
    return (s.platforms.length ? s.platforms.join(' / ') : '全部平台') + ' · ' +
      (s.cities.length ? s.cities.join(' / ') : '全部城市') +
      (names.length ? ' · ' + names.slice(0, 3).join(' / ') + (names.length > 3 ? ' 等 ' + names.length + ' 家' : '') : '');
  }

  function scopeCell(u) {
    var s = normScope(u);
    if (!s.platforms.length && !s.cities.length && !s.stores.length) return '<span class="pill gray">全部数据</span>';
    var out = s.platforms.length
      ? s.platforms.map(function (p) { return platChip(p); }).join('')
      : '<span class="mini-tag">全平台</span>';
    if (s.cities.length) out += '<span class="mini-tag">' + s.cities.length + ' 城</span>';
    if (s.stores.length) out += '<span class="mini-tag">' + s.stores.length + ' 店</span>';
    return '<span class="mini-tags" title="' + esc(scopeTextOf(u)) + '">' + out + '</span>';
  }

  /* 城市候选：按已选平台过滤（未选平台 = 全部城市） */
  function cityOptions(platforms) {
    var m = {};
    ALL_DATA.stores.forEach(function (s) {
      if (!s.city) return;
      if (platforms && platforms.length && platforms.indexOf(s.platform) < 0) return;
      m[s.city] = m[s.city] || { n: 0, plats: {} };
      m[s.city].n++;
      m[s.city].plats[s.platform] = 1;
    });
    return Object.keys(m).map(function (c) {
      return { city: c, n: m[c].n, plats: Object.keys(m[c].plats) };
    }).sort(function (a, b) { return b.n - a.n || a.city.localeCompare(b.city, 'zh'); });
  }

  /* 门店候选：按已选平台 + 城市过滤（同一 storeId 只出现一次） */
  function storeOptions(platforms, cities) {
    var ctKeys = (cities || []).map(cityKey);
    var seen = {}, out = [];
    ALL_DATA.stores.forEach(function (s) {
      if (platforms && platforms.length && platforms.indexOf(s.platform) < 0) return;
      if (ctKeys.length && ctKeys.indexOf(cityKey(s.city)) < 0) return;
      var k = String(s.storeId);
      if (seen[k]) return;
      seen[k] = 1;
      out.push(s);
    });
    return out;
  }

  /* 平台 / 城市变化后，清掉已不在候选内的城市与门店 */
  function pruneUserScope() {
    var sc = USR_SCOPE; if (!sc) return;
    var okCity = cityOptions(sc.platforms).map(function (c) { return cityKey(c.city); });
    sc.cities = sc.cities.filter(function (c) { return okCity.indexOf(cityKey(c)) >= 0; });
    var okStore = storeOptions(sc.platforms, sc.cities).map(function (s) { return String(s.storeId); });
    sc.stores = sc.stores.filter(function (id) { return okStore.indexOf(String(id)) >= 0; });
  }

  function scopeEditorHTML() {
    var sc = USR_SCOPE || { platforms: [], cities: [], stores: [] };
    var pickedCity = sc.cities.map(cityKey);
    var pickedStore = sc.stores.map(String);
    var cOpts = cityOptions(sc.platforms).filter(function (c) { return !USR_CQ || c.city.indexOf(USR_CQ) >= 0; });
    var sOpts = storeOptions(sc.platforms, sc.cities).filter(function (s) {
      return !USR_SQ || (s.name + s.city + s.platform).indexOf(USR_SQ) >= 0;
    });
    var sShow = sOpts.slice(0, 120);

    return '<div class="us-scope" id="uScopeBox">' +
      '<div class="section-title" style="margin:0 0 6px">数据权限 <span class="mini-tag">平台 + 城市 + 门店 · 取交集</span></div>' +
      '<div class="scope-picker">' +
      '<button class="scope-opt' + (!sc.platforms.length ? ' on' : '') + '" data-act="u-plat" data-v="全部">全部平台</button>' +
      PLAT_LIST.map(function (p) {
        return '<button class="scope-opt' + (sc.platforms.indexOf(p) >= 0 ? ' on' : '') + '" data-act="u-plat" data-v="' + p + '">' + platChip(p) + '</button>';
      }).join('') + '</div>' +
      '<div class="city-tools"><span class="city-picked">' + (sc.cities.length
        ? '已选 <b>' + sc.cities.length + '</b> 个城市'
        : '城市：<b>不限</b>') + '</span>' +
      '<input type="text" id="uCitySearch" class="dt-input" placeholder="搜索城市，如 杭州" value="' + esc(USR_CQ) + '"></div>' +
      '<div class="scope-picker city-picker" id="uCityPicker">' +
      '<button class="scope-opt' + (!sc.cities.length ? ' on' : '') + '" data-act="u-city" data-v="全部">全部城市</button>' +
      cOpts.map(function (c) {
        return '<button class="scope-opt city-opt' + (pickedCity.indexOf(cityKey(c.city)) >= 0 ? ' on' : '') + '" data-act="u-city" data-v="' +
          esc(c.city) + '" title="' + esc(c.plats.join(' / ')) + ' · ' + c.n + ' 家门店"><span>' + esc(c.city) + '</span><i>' + c.n + '</i></button>';
      }).join('') +
      '<span class="city-empty"' + (cOpts.length ? ' style="display:none"' : '') + '>没有匹配的城市</span>' +
      '</div>' +
      '<div class="city-tools"><span class="city-picked">' + (sc.stores.length
        ? '已选 <b>' + sc.stores.length + '</b> 家门店'
        : '门店：<b>不限</b>') + '</span>' +
      '<input type="text" id="uStoreSearch" class="dt-input" placeholder="搜索门店名称 / 城市" value="' + esc(USR_SQ) + '"></div>' +
      '<div class="store-picker" id="uStorePicker">' +
      (sShow.length ? sShow.map(function (s) {
        return '<button class="scope-opt store-opt' + (pickedStore.indexOf(String(s.storeId)) >= 0 ? ' on' : '') + '" data-act="u-store" data-v="' +
          esc(s.storeId) + '" title="' + esc(s.name + ' · ' + s.city + ' · ' + s.platform) + '"><span>' + esc(s.name) + '</span><i>' + esc(s.city) + '</i></button>';
      }).join('') : '<span class="city-empty">没有匹配的门店</span>') +
      (sOpts.length > 120 ? '<span class="city-empty" style="grid-column:1/-1">共 ' + sOpts.length + ' 家门店，已显示前 120 家，请输入关键词缩小范围</span>' : '') +
      '</div>' +
      '<div class="scope-hint">维度留空表示该维度不限；三个维度同时生效（取交集）。例如「京东秒送 + 杭州市 + 2 家门店」只看到这 2 家门店的订单、商品与经营数据；' +
      '数据范围作用于数据看板、订单管理、门店商品管理、门店管理、售后订单、经营指标分析（售后按平台/城市/门店多维过滤）。</div>' +
      '</div>';
  }

  function refreshUserScope() {
    var b = $('#uScopeBox');
    if (b) b.outerHTML = scopeEditorHTML();
  }

  /* ============ 主体管理：维护各渠道接入账号（同一渠道可挂多个主体 / 多套 Key） ============ */
  function subShort(v, n) {
    var s = String(v == null ? '' : v);
    return s.length > n ? esc(s.slice(0, n)) + '…' : esc(s);
  }

  function pageSubjects() {
    var f = state.subjects;
    var list = SUBJECTS.filter(function (s) {
      return f.platform === '全部' || s.platform === f.platform;
    });
    var per = 10, totalPages = Math.max(1, Math.ceil(list.length / per));
    if (f.page > totalPages) f.page = totalPages;
    var rows = list.slice((f.page - 1) * per, f.page * per);
    var authed = SUBJECTS.filter(function (s) { return s.status === '已授权'; }).length;

    var html = '<div class="page-head"><div><h1>主体管理</h1><p>共 ' + nf(SUBJECTS.length) + ' 个接入主体 · 覆盖 ' +
      SUBJECTS.reduce(function (a, s) { if (a.indexOf(s.platform) < 0) a.push(s.platform); return a; }, []).length +
      ' 个渠道 · 已授权 ' + nf(authed) + ' 个 · 同一渠道可配置多个主体（多套 Key）</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="sub-new">＋ 添加主体</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div><b>主体</b> = 开放平台账号配置（API Key / Secret / 网关地址）。通过<b>渠道</b>区分同名主体，同一渠道可挂多个主体（多套 Key）；' +
      '京东秒送新增商品时在此选择本次创建使用的账号主体。</div></div>';

    html += '<section class="card"><div class="toolbar wrap">' +
      '<select id="subPlatform"><option' + (f.platform === '全部' ? ' selected' : '') + '>全部平台</option>' +
      SUBJECT_PLATFORMS.map(function (p) {
        return '<option' + (f.platform === p ? ' selected' : '') + '>' + esc(p) + '</option>';
      }).join('') + '</select>' +
      '<button class="btn" data-act="sub-query">查询</button>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 ' + nf(list.length) + ' 个主体</span></div>';

    if (!rows.length) {
      html += emptyState('没有符合条件的主体', '试试切换渠道筛选，或点击「添加主体」');
    } else {
      html += '<div class="table-wrap"><table class="tbl-user"><thead><tr>' +
        '<th>主体编码</th><th>渠道</th><th>主体名称</th><th>API Key</th><th>API Secret</th>' +
        '<th>API 地址</th><th>授权状态</th><th>备注</th><th>最后同步</th><th>操作</th></tr></thead><tbody>';
      rows.forEach(function (s) {
        html += '<tr>' +
          '<td class="mono" style="font-size:11.8px" title="' + esc(s.code) + '">' + subShort(s.code, 18) + '</td>' +
          '<td>' + esc(s.platform) + '</td>' +
          '<td style="font-weight:600" title="' + esc(s.name) + '">' + esc(s.name) + '</td>' +
          '<td class="mono" style="font-size:11.6px" title="' + esc(s.apiKey) + '">' + subShort(s.apiKey, 17) + '</td>' +
          '<td class="mono" style="font-size:11.6px" title="' + esc(s.apiSecret) + '">' + subShort(s.apiSecret, 17) + '</td>' +
          '<td class="mono" style="font-size:11.6px" title="' + esc(s.apiUrl) + '">' + (s.apiUrl ? subShort(s.apiUrl, 22) : '<span style="color:var(--muted)">—</span>') + '</td>' +
          '<td>' + (s.status === '已授权' ? '<span class="pill green">已授权</span>' : '<span class="pill gray">未授权</span>') + '</td>' +
          '<td style="font-size:11.8px">' + (s.note ? esc(s.note) : '<span style="color:var(--muted)">—</span>') + '</td>' +
          '<td class="mono" style="font-size:11.6px;color:var(--muted)">' + esc(s.synced || '—') + '</td>' +
          '<td><div class="row-actions">' +
          '<button class="link-btn" data-act="sub-edit" data-id="' + esc(s.id) + '">编辑</button>' +
          '<button class="link-btn danger" data-act="sub-del" data-id="' + esc(s.id) + '">删除</button>' +
          '</div></td></tr>';
      });
      html += '</tbody></table></div>';
      html += '<div class="table-foot"><span>共 ' + nf(list.length) + ' 条</span><span class="spacer"></span>';
      for (var p = 1; p <= totalPages; p++) {
        html += '<button class="btn sm' + (p === f.page ? ' primary' : '') + '" data-act="sub-page" data-p="' + p + '">' + p + '</button> ';
      }
      html += '</div>';
    }
    html += '</section>';
    return html;
  }

  function openSubjectModal(id) {
    var s = id ? subjectById(id) : null;
    var isNew = !s;
    s = s || { id: '', code: '', platform: '京东秒送', name: '', apiKey: '', apiSecret: '', apiUrl: '', status: '未授权', note: '', synced: hqNow() };
    var fld = function (key, label, required, type) {
      return '<div class="field' + (key === 'apiUrl' || key === 'note' ? ' full' : '') + '"><label>' + label + (required ? ' <span class="req">*</span>' : '') + '</label>' +
        '<input type="' + (type || 'text') + '" id="sub-' + key + '" value="' + esc(s[key] || '') + '"' + (key === 'code' && !isNew ? ' readonly' : '') + '></div>';
    };
    openModal('<div class="modal-head"><div><h3>' + (isNew ? '添加主体' : '编辑主体 · ' + esc(s.name)) + '</h3>' +
      '<p>主体 = 开放平台账号配置；同一渠道可配置多个主体（多套 Key）</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      fld('code', '主体编码', true) +
      '<div class="field"><label>渠道 <span class="req">*</span></label><select id="sub-platform">' +
      SUBJECT_PLATFORMS.map(function (p) {
        return '<option' + (s.platform === p ? ' selected' : '') + '>' + esc(p) + '</option>';
      }).join('') + '</select></div>' +
      fld('name', '主体名称', true) +
      '<div class="field"><label>授权状态</label><select id="sub-status">' +
      SUBJECT_STATUS.map(function (x) { return '<option' + (s.status === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') +
      '</select></div>' +
      fld('apiKey', 'API Key', true) +
      fld('apiSecret', 'API Secret', true) +
      fld('apiUrl', 'API 地址（网关地址）', false) +
      fld('note', '备注', false) +
      fld('synced', '最后同步', false) +
      '</div></div><div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="sub-save" data-id="' + esc(s.id) + '">' + (isNew ? '创建主体' : '保存修改') + '</button></div>', true);
  }

  function saveSubject(id) {
    var old = id ? subjectById(id) : null;
    var val = function (k) { return ($('#sub-' + k).value || '').trim(); };
    var code = val('code'), name = val('name'), key = val('apiKey');
    if (!code) { toast('请填写主体编码', true); return; }
    if (!name) { toast('请填写主体名称', true); return; }
    if (!key) { toast('请填写 API Key', true); return; }
    if (SUBJECTS.filter(function (s) { return s.code === code && s.id !== id; }).length) {
      toast('主体编码「' + code + '」已存在', true); return;
    }
    var rec = old ? old : { id: 'S' + ('00' + (SUBJECTS.length + 1)).slice(-3) };
    rec.code = code;
    rec.platform = $('#sub-platform').value;
    rec.name = name;
    rec.apiKey = key;
    rec.apiSecret = val('apiSecret');
    rec.apiUrl = val('apiUrl');
    rec.status = $('#sub-status').value;
    rec.note = val('note');
    rec.synced = val('synced') || hqNow();
    if (!old) SUBJECTS.push(rec);
    saveSubjects(); closeModal();
    toast('已' + (old ? '保存' : '添加') + '主体「' + name + '」');
    render();
  }

  function delSubjectAsk(id) {
    var s = subjectById(id);
    if (!s) return;
    openModal('<div class="modal-head"><div><h3>删除主体 · ' + esc(s.name) + '</h3>' +
      '<p>' + esc(s.platform) + ' · ' + esc(s.code) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><p class="hq-del-t">确定删除主体「<b>' + esc(s.name) + '</b>」？<br>' +
      '删除后该主体不再出现在新增商品的主体下拉中；已创建商品上记录的主体名称保留。</p></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="sub-del-ok" data-id="' + esc(s.id) + '">确定删除</button></div>');
  }

  function delSubject(id) {
    var s = subjectById(id);
    if (!s) return;
    SUBJECTS.splice(SUBJECTS.indexOf(s), 1);
    saveSubjects(); closeModal();
    toast('主体「' + s.name + '」已删除');
    render();
  }

  function pageUsers() {
    var f = state.users;
    var q = (f.q || '').toLowerCase();
    var list = USERS.filter(function (u) {
      if (f.role !== '全部' && u.role !== f.role) return false;
      if (f.status !== '全部' && u.status !== f.status) return false;
      if (q && (u.account + ' ' + u.name + ' ' + u.dept + ' ' + u.phone).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var on = USERS.filter(function (u) { return u.status === '启用'; }).length;
    var off = USERS.length - on;

    var html = '<div class="page-head"><div><h1>用户管理</h1><p>共 ' + nf(USERS.length) + ' 个账号 · ' + ROLES.length +
      ' 个角色 · 启用 ' + nf(on) + ' 个 / 停用 ' + nf(off) + ' 个 · 菜单与按钮按角色授予，数据权限按账号配置</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="user-new">＋ 新增用户</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>一个账号绑定一个角色：角色决定 <b>可见菜单</b> 与 <b>按钮权限（查看 / 查询 / 导出 / 操作）</b>；' +
      '<b>数据权限</b>（平台 + 城市 + 门店，三者取交集）在新增 / 编辑账号时按人配置，同一角色可看不同范围。' +
      '停用账号将立即无法登录；修改角色后该账号下次进入页面即按新权限生效。</div></div>';

    html += '<div class="kpi-grid four">' +
      smallStat('账号总数', nf(USERS.length), '覆盖 ' + Object.keys(USERS.reduce(function (a, u) { a[u.dept] = 1; return a; }, {})).length + ' 个部门', '') +
      smallStat('启用中', nf(on), '可正常登录后台', '') +
      smallStat('已停用', nf(off), '登录时直接拦截', off ? 'red' : '') +
      smallStat('角色数量', nf(ROLES.length), '含内置超级管理员', 'blue') +
      '</div>';

    html += '<section class="card"><div class="toolbar wrap">' +
      '<div class="search-box"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>' +
      '<input type="text" id="userSearch" placeholder="账号 / 姓名 / 部门 / 手机号" value="' + esc(f.q) + '"></div>' +
      '<select id="userRole"><option>全部角色</option>' + ROLES.map(function (r) {
        return '<option' + (f.role === r.id ? ' selected' : '') + '>' + r.name + '</option>';
      }).join('') + '</select>' +
      '<select id="userStatus"><option>全部状态</option>' + ['启用', '停用'].map(function (s) {
        return '<option' + (f.status === s ? ' selected' : '') + '>' + s + '</option>';
      }).join('') + '</select>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 ' + nf(list.length) + ' 个账号</span></div>';

    if (!list.length) {
      html += emptyState('没有符合条件的账号', '试试调整角色 / 状态筛选');
    } else {
      html += '<div class="table-wrap"><table class="tbl-user"><thead><tr><th>用户</th><th>角色</th><th>按钮权限</th>' +
        '<th>数据权限</th><th>部门</th><th>手机号</th><th>最近登录</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      list.forEach(function (u) {
        var r = roleById(u.role);
        var initial = String(u.name || u.account).slice(0, 1).toUpperCase();
        html += '<tr>' +
          '<td><div class="cell-flex"><div class="avatar xs">' + esc(initial) + '</div><div class="cell-body">' +
          '<span class="cell-main" style="font-weight:600">' + esc(u.name) + (u.account === (CUR && CUR.account) ? ' <span class="mini-tag">当前</span>' : '') + '</span>' +
          '<span class="cell-sub mono">' + esc(u.account) + ' · ' + esc(u.id) + '</span></div></div></td>' +
          '<td><span class="pill brand">' + esc(r ? r.name : '未分配') + '</span></td>' +
          '<td>' + permBadgesFor(u.role) + '</td>' +
          '<td>' + scopeCell(u) + '</td>' +
          '<td>' + esc(u.dept) + '</td>' +
          '<td class="mono" style="font-size:11.8px">' + esc(u.phone) + '</td>' +
          '<td class="mono" style="font-size:11.6px;color:var(--muted)">' + esc(u.last || '—') + '</td>' +
          '<td>' + (u.status === '启用' ? '<span class="pill green">启用</span>' : '<span class="pill gray">停用</span>') + '</td>' +
          '<td><div class="row-actions">' +
          '<button class="link-btn" data-act="user-edit" data-id="' + u.id + '">编辑</button>' +
          '<button class="link-btn" data-act="user-pwd" data-id="' + u.id + '">重置密码</button>' +
          '<button class="link-btn muted" data-act="user-toggle" data-id="' + u.id + '">' + (u.status === '启用' ? '停用' : '启用') + '</button>' +
          '<button class="link-btn danger" data-act="user-del" data-id="' + u.id + '">删除</button>' +
          '</div></td></tr>';
      });
      html += '</tbody></table></div>';
      html += '<div class="table-foot"><span>共 ' + list.length + ' 个账号 · 每行代表一个可登录账号</span><span class="spacer"></span>' +
        '<span style="font-size:11.8px;color:var(--muted)">密码规则：≥ 6 位，建议字母 + 数字</span></div>';
    }
    html += '</section>';
    return html;
  }

  function openUserModal(id) {
    var u = id ? USERS.filter(function (x) { return x.id === id; })[0] : null;
    var isNew = !u;
    u = u || { id: '', account: '', name: '', pwd: '', role: 'platform_ops', dept: '', phone: '', status: '启用' };
    USR_SCOPE = normScope(u); USR_CQ = ''; USR_SQ = '';
    openModal('<div class="modal-head"><div><h3>' + (isNew ? '新增用户' : '编辑用户 · ' + esc(u.name)) + '</h3>' +
      '<p>角色决定可见菜单与按钮权限；数据权限（平台 / 城市 / 门店）在此按账号配置</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field"><label>登录账号 <span class="req">*</span></label><input type="text" id="u-account" value="' + esc(u.account) + '"' + (isNew ? '' : ' readonly style="background:#F5F8F7;color:var(--muted)"') + ' placeholder="字母 / 数字，登录用"></div>' +
      '<div class="field"><label>姓名 <span class="req">*</span></label><input type="text" id="u-name" value="' + esc(u.name) + '" placeholder="真实姓名"></div>' +
      '<div class="field"><label>' + (isNew ? '初始密码' : '密码') + (isNew ? ' <span class="req">*</span>' : '') + '</label><input type="text" id="u-pwd" value="' + esc(isNew ? 'rz123456' : '') + '" placeholder="' + (isNew ? '默认 rz123456' : '留空则不修改') + '"></div>' +
      '<div class="field"><label>角色 <span class="req">*</span></label><select id="u-role">' + ROLES.map(function (r) {
        return '<option value="' + r.id + '"' + (u.role === r.id ? ' selected' : '') + '>' + esc(r.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>部门</label><input type="text" id="u-dept" value="' + esc(u.dept) + '" placeholder="例：平台运营部"></div>' +
      '<div class="field"><label>手机号</label><input type="text" id="u-phone" value="' + esc(u.phone) + '" placeholder="可脱敏填写"></div>' +
      '<div class="field"><label>状态</label><select id="u-status"><option' + (u.status === '启用' ? ' selected' : '') + '>启用</option><option' + (u.status === '停用' ? ' selected' : '') + '>停用</option></select></div>' +
      '</div><div style="margin-top:16px">' + scopeEditorHTML() + '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="user-save" data-id="' + esc(u.id) + '">' + (isNew ? '创建账号' : '保存修改') + '</button></div>', true);
  }

  function saveUser(id) {
    var acc = ($('#u-account').value || '').trim();
    var nm = ($('#u-name').value || '').trim();
    var pwd = ($('#u-pwd').value || '').trim();
    var role = $('#u-role').value;
    var dept = ($('#u-dept').value || '').trim() || '未分配';
    var phone = ($('#u-phone').value || '').trim() || '—';
    var status = $('#u-status').value;
    if (!acc) { toast('请填写登录账号', true); return; }
    if (!nm) { toast('请填写姓名', true); return; }
    var dup = USERS.filter(function (u) { return u.account === acc && u.id !== id; })[0];
    if (dup) { toast('账号「' + acc + '」已存在', true); return; }
    var scope = USR_SCOPE
      ? { platforms: USR_SCOPE.platforms.slice(), cities: USR_SCOPE.cities.slice(), stores: USR_SCOPE.stores.slice() }
      : { platforms: [], cities: [], stores: [] };
    var selfChanged = false;
    if (!id) {
      if (pwd.length < 6) { toast('初始密码至少 6 位', true); return; }
      var n = USERS.length + 1;
      USERS.push({ id: 'U' + ('00' + n).slice(-3), account: acc, name: nm, pwd: pwd, role: role, dept: dept, phone: phone, status: status, last: '—', scope: scope });
      toast('账号「' + acc + '」已创建 · 角色 ' + roleName(role) + ' · 数据范围 ' + scopeSummaryText(scope));
    } else {
      var u = USERS.filter(function (x) { return x.id === id; })[0];
      if (!u) return;
      u.name = nm; u.role = role; u.dept = dept; u.phone = phone; u.status = status; u.scope = scope;
      if (pwd) { if (pwd.length < 6) { toast('密码至少 6 位', true); return; } u.pwd = pwd; }
      if (u.account === (CUR && CUR.account)) { CUR.name = nm; selfChanged = true; }
      toast('已保存「' + nm + '」的账号与数据权限');
    }
    saveRbac();
    closeModal();
    if (selfChanged) rebuildData();
    render();
  }

  function scopeSummaryText(sc) {
    sc = sc || { platforms: [], cities: [], stores: [] };
    if (!sc.platforms.length && !sc.cities.length && !sc.stores.length) return '全部数据';
    return (sc.platforms.length ? sc.platforms.join('/') : '全平台') +
      (sc.cities.length ? ' · ' + sc.cities.length + ' 城' : '') +
      (sc.stores.length ? ' · ' + sc.stores.length + ' 店' : '');
  }

  /* ============ 页面：角色权限 ============ */
  function ensureDraft(force) {
    var sel = (state.roles && state.roles.sel) || 'platform_ops';
    var r = roleById(sel) || ROLES[0];
    if (!r) return null;
    state.roles.sel = r.id;
    if (force || !ROLE_DRAFT || ROLE_DRAFT.id !== r.id) {
      ROLE_DRAFT = {
        id: r.id, name: r.name, desc: r.desc || '', all: !!r.all, builtin: !!r.builtin,
        perms: clone(r.perms || {})
      };
    }
    return ROLE_DRAFT;
  }

  function roleEditorHTML() {
    var d = ensureDraft();
    if (!d) return '';
    var locked = d.builtin || d.all;
    var actCount = 0, menuCount = 0;
    Object.keys(d.perms).forEach(function (k) {
      if ((d.perms[k] || []).indexOf('view') >= 0) { menuCount++; actCount += d.perms[k].length; }
    });

    var html = '<section class="card role-editor"><div class="card-head"><div><h3>' + esc(d.name) +
      (d.builtin ? ' <span class="mini-tag">内置</span>' : '') + '</h3>' +
      '<div class="sub">' + esc(d.desc || '—') + ' · 已开通 ' + menuCount + ' 个菜单 / ' + actCount + ' 项按钮权限</div></div>' +
      '<div class="right">' + (locked
        ? '<span class="chip">内置角色 · 权限固定为全部</span>'
        : '<button class="btn" data-act="role-reset">还原</button><button class="btn primary" data-act="role-save">保存权限</button>') +
      '</div></div>';

    /* 数据权限改为按账号配置，角色只保留菜单 + 按钮 */
    html += '<div class="card-body" style="padding-bottom:2px">' +
      '<div class="notice info" style="margin:0 0 6px"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>本角色只配置 <b>菜单可见性</b> 与 <b>按钮权限</b>。数据权限（平台 / 城市 / 门店）在 <b>系统管理 → 用户管理</b> 新增或编辑账号时按人配置，同一角色下的不同账号可查看不同范围。</div></div>' +
      '</div>';

    /* 权限矩阵 */
    html += '<div class="card-body" style="padding-top:6px"><div class="section-title" style="margin:2px 0 8px">菜单与按钮权限</div>' +
      '<div class="table-wrap"><table class="perm-tbl"><thead><tr><th style="width:34%">菜单</th>' +
      PERM_ACTS.map(function (a) {
        return '<th class="perm-cell" title="' + esc(a.desc) + '">' + a.label + '</th>';
      }).join('') + '</tr></thead><tbody>';

    var groups = [];
    MENU_VISIBLE.forEach(function (m) { if (groups.indexOf(m.group) < 0) groups.push(m.group); });
    groups.forEach(function (g) {
      html += '<tr class="perm-group"><td colspan="5">' + esc(g) + '</td></tr>';
      MENU_VISIBLE.filter(function (m) { return m.group === g; }).forEach(function (m) {
        var p = d.perms[m.key] || [];
        var on = p.indexOf('view') >= 0;
        html += '<tr' + (on ? '' : ' class="off"') + '><td><span class="perm-menu">' + esc(m.label) +
          '</span><span class="cell-sub mono">' + m.key + '</span></td>';
        PERM_ACTS.forEach(function (a) {
          var checked = p.indexOf(a.k) >= 0;
          html += '<td class="perm-cell"><input type="checkbox" class="perm-ck" data-menu="' + m.key + '" data-perm="' + a.k + '"' +
            (checked ? ' checked' : '') + (locked ? ' disabled' : '') + '></td>';
        });
        html += '</tr>';
      });
    });
    html += '</tbody></table></div>' +
      '<div class="perm-note">勾选「查看」才会出现在左侧菜单；取消「查看」将同时清空该菜单下的查询 / 导出 / 操作权限。' +
      '按钮级权限控制页面内的导出、新增、编辑、发货、审核等操作入口。</div></div></section>';
    return html;
  }

  function pageRoles() {
    var d = ensureDraft();
    var html = '<div class="page-head"><div><h1>角色权限配置</h1><p>共 ' + ROLES.length +
      ' 个角色 · 权限粒度：菜单 → 按钮（查看 / 查询 / 导出 / 操作）；数据范围按账号配置</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="role-new">＋ 新增角色</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>角色只决定「能进哪些菜单、能点哪些按钮」。<b>能看多少数据由账号决定</b>：在「系统管理 → 用户管理」新增 / 编辑用户时配置数据权限（平台 + 城市 + 门店，三者取交集）。' +
      '保存后立即对该角色下所有账号的菜单与按钮生效，数据范围各自独立。</div></div>';

    html += '<div class="rbac-grid"><div class="role-side">';
    html += '<section class="card"><div class="card-head"><div><h3>角色列表</h3><div class="sub">点击切换查看 / 编辑</div></div></div>' +
      '<div class="card-body" style="padding-top:8px"><div class="role-list">';
    ROLES.forEach(function (r) {
      var n = usersOfRole(r.id).length;
      var menus = r.all ? MENU_VISIBLE.length : MENU_VISIBLE.filter(function (m) { return (r.perms[m.key] || []).indexOf('view') >= 0; }).length;
      html += '<button class="role-item' + (r.id === d.id ? ' on' : '') + '" data-act="role-sel" data-id="' + r.id + '">' +
        '<div class="role-top"><strong>' + esc(r.name) + '</strong>' + (r.builtin ? '<span class="mini-tag">内置</span>' : '') + '</div>' +
        '<div class="role-meta"><span>菜单 ' + menus + '</span><span>账号 ' + n + '</span></div>' +
        '<div class="role-scope">' + (r.all ? '全部菜单 · 全部按钮' : '数据范围按账号配置') + '</div>' +
        '</button>';
    });
    html += '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>权限说明</h3></div></div><div class="card-body" style="padding-top:4px">' +
      PERM_ACTS.map(function (a) {
        return '<div class="perm-legend"><span class="k">' + a.label + '</span><span class="d">' + esc(a.desc) + '</span></div>';
      }).join('') +
      '<div class="perm-legend"><span class="k">数据范围</span><span class="d">不在角色配置：在用户管理中按账号设置平台 / 城市 / 门店，三者取交集</span></div>' +
      '</div></section></div>';

    html += '<div id="roleEditor">' + roleEditorHTML() + '</div></div>';
    return html;
  }

  function openRoleModal() {
    openModal('<div class="modal-head"><div><h3>新增角色</h3><p>从已有角色复制菜单 / 按钮权限后，再按需调整</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field"><label>角色名称 <span class="req">*</span></label><input type="text" id="r-name" placeholder="例：华东区督导"></div>' +
      '<div class="field"><label>复制权限自</label><select id="r-copy">' + ROLES.map(function (r) {
        return '<option value="' + r.id + '">' + esc(r.name) + '</option>';
      }).join('') + '</select></div>' +
      '<div class="field full"><label>角色说明</label><input type="text" id="r-desc" placeholder="例：仅华东区门店与经营数据，可导出"></div>' +
      '</div></div>' +
      '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
      '<button class="btn primary" data-act="role-create">创建角色</button></div>');
  }

  function createRole() {
    var nm = ($('#r-name').value || '').trim();
    if (!nm) { toast('请填写角色名称', true); return; }
    if (ROLES.filter(function (r) { return r.name === nm; }).length) { toast('角色名称已存在', true); return; }
    var src = roleById($('#r-copy').value) || ROLES[0];
    var id = 'r_' + Date.now().toString(36).slice(-5);
    ROLES.push({
      id: id, name: nm, desc: ($('#r-desc').value || '').trim() || '自定义角色',
      perms: src.all ? { dashboard: ['view'], orders: ['view'] } : clone(src.perms || {})
    });
    saveRbac();
    state.roles.sel = id;
    ensureDraft(true);
    closeModal();
    toast('角色「' + nm + '」已创建，请配置权限后保存');
    render();
  }

  function saveRole() {
    var d = ensureDraft();
    var r = roleById(d.id);
    if (!r) return;
    var menus = Object.keys(d.perms).filter(function (k) { return (d.perms[k] || []).indexOf('view') >= 0; });
    if (!menus.length) { toast('至少为一个菜单勾选「查看」权限', true); return; }
    r.perms = clone(d.perms);
    saveRbac();
    var isCurrent = CUR && CUR.roleId === r.id;
    if (isCurrent) { rebuildData(); toast('权限已保存，当前账号按新权限生效'); render(); }
    else { toast('角色「' + r.name + '」权限已保存 · 影响 ' + usersOfRole(r.id).length + ' 个账号'); render(); }
  }

  /* ============ 运营管理：云店申请 ============ */
  var OPS_APPLY = {
    hours: {
      menu: 'cloud_store_apply', stateKey: 'cloudStoreApply', title: '云店营业/休息申请',
      desc: '管理云店营业状态变更申请：营业、休息及恢复营业的提交与审核',
      noPrefix: 'YY', targetLabel: '门店', typeLabel: '营业状态', types: ['申请营业', '申请休息'],
      acts: { query: 'ops-hours-query', reset: 'ops-hours-reset', detail: 'ops-hours-detail', pass: 'ops-hours-pass', reject: 'ops-hours-reject', page: 'ops-hours-page' },
      ids: { status: 'opsHoursStatus', platform: 'opsHoursPlatform', q: 'opsHoursSearch' }
    },
    product: {
      menu: 'cloud_product_apply', stateKey: 'cloudProductApply', title: '云店商品上/下架申请',
      desc: '管理云店商品上架与下架申请：商品售卖状态变更的提交与审核',
      noPrefix: 'SP', targetLabel: '商品', typeLabel: '售卖状态', types: ['申请上架', '申请下架'],
      acts: { query: 'ops-prod-query', reset: 'ops-prod-reset', detail: 'ops-prod-detail', pass: 'ops-prod-pass', reject: 'ops-prod-reject', page: 'ops-prod-page' },
      ids: { status: 'opsProdStatus', platform: 'opsProdPlatform', q: 'opsProdSearch' }
    }
  };
  function opsCfg(kind) { return OPS_APPLY[kind] || OPS_APPLY.hours; }

  function opsBuildList(kind) {
    var c = opsCfg(kind);
    var src = (kind === 'hours' ? STORES : PRODUCTS).slice(0, 10);
    if (!src.length) src = [{ name: '演示云店', platform: '京东秒送', city: '杭州市', storeId: 'DEMO001' }];
    var applicants = ['张伟', '李静', '王磊', '孙倩'];
    var statuses = ['待审核', '已通过', '待审核', '已驳回'];
    return src.map(function (r, i) {
      var isProduct = kind === 'product';
      var target = isProduct ? (r.name || r['商品名称'] || '演示商品') : (r.name || '演示云店');
      return {
        id: c.noPrefix + ('00' + (i + 1)).slice(-3),
        platform: r.platform || '京东秒送',
        target: target,
        spu: isProduct ? (r.code || '—') : '',
        sku: isProduct ? (r.sku || '—') : '',
        store: isProduct ? (r.store || r.storeName || '演示云店') : (r.name || '演示云店'),
        storeId: r.storeId || '',
        city: r.city || '杭州市',
        type: c.types[i % 2],
        applicant: applicants[i % applicants.length],
        reason: kind === 'hours'
          ? (i % 2 ? '门店临时歇业，申请休息' : '营业时段调整，申请恢复营业')
          : (i % 2 ? '库存不足，申请下架' : '新品到货，申请上架'),
        time: '2026-12-0' + (i % 7 + 1) + ' 0' + (i % 8 + 1) + ':20',
        status: statuses[i % statuses.length]
      };
    });
  }

  function opsState(kind) {
    var c = opsCfg(kind);
    var s = state[c.stateKey];
    if (!s) s = state[c.stateKey] = { status: '全部', platform: '全部', q: '', page: 1, list: null };
    if (!s.list) s.list = opsBuildList(kind);
    return s;
  }
  function opsPending(kind) {
    return opsState(kind).list.filter(function (r) { return r.status === '待审核'; }).length;
  }
  function opsFiltered(kind) {
    var f = opsState(kind), q = (f.q || '').trim().toLowerCase();
    return f.list.filter(function (r) {
      if (f.status !== '全部' && r.status !== f.status) return false;
      if (f.platform !== '全部' && r.platform !== f.platform) return false;
      if (!q) return true;
      return [r.id, r.target, r.spu, r.sku, r.store, r.storeId, r.city, r.applicant, r.reason, r.type].join(' ').toLowerCase().indexOf(q) >= 0;
    });
  }
  function opsPlatforms(kind) {
    var list = opsState(kind).list.reduce(function (a, r) { if (a.indexOf(r.platform) < 0) a.push(r.platform); return a; }, []);
    return list.length ? list : ['京东秒送'];
  }
  function opsApplyPage(kind) {
    var c = opsCfg(kind), f = opsState(kind);
    var list = opsFiltered(kind), per = 8;
    var totalPages = Math.max(1, Math.ceil(list.length / per));
    if (f.page > totalPages) f.page = totalPages;
    var rows = list.slice((f.page - 1) * per, f.page * per);
    var pending = f.list.filter(function (r) { return r.status === '待审核'; }).length;
    var passed = f.list.filter(function (r) { return r.status === '已通过'; }).length;
    var rejected = f.list.filter(function (r) { return r.status === '已驳回'; }).length;

    var html = '<div class="page-head"><div><h1>' + c.title + '</h1><p>共 ' + nf(f.list.length) + ' 条申请 · 待审核 ' + nf(pending) +
      ' 条 · 已通过 ' + nf(passed) + ' 条 · 已驳回 ' + nf(rejected) + ' 条</p></div></div>';
    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div><b>' + c.title + '</b>用于云店' + c.typeLabel + '变更流程演示：可按平台 / 状态 / 关键词筛选，审核操作仅更新本地演示数据，不回写渠道。</div></div>';
    html += '<section class="card" style="margin-bottom:14px"><div class="kpi-grid four">' +
      smallStat('待审核', nf(pending), '需运营处理', 'gold') +
      smallStat('已通过', nf(passed), '审核完成', 'blue') +
      smallStat('已驳回', nf(rejected), '已退回申请方', 'red') +
      smallStat('申请总数', nf(f.list.length), '当前数据范围', '') + '</div></section>';

    html += '<section class="card"><div class="toolbar wrap">' +
      '<select id="' + c.ids.status + '"><option' + (f.status === '全部' ? ' selected' : '') + '>全部</option>' +
      ['待审核', '已通过', '已驳回'].map(function (x) { return '<option' + (f.status === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select>' +
      '<select id="' + c.ids.platform + '"><option' + (f.platform === '全部' ? ' selected' : '') + '>全部平台</option>' +
      opsPlatforms(kind).map(function (p) { return '<option' + (f.platform === p ? ' selected' : '') + '>' + esc(p) + '</option>'; }).join('') + '</select>' +
      '<div class="search-box"><input type="text" id="' + c.ids.q + '" placeholder="申请单号 / ' + c.targetLabel + ' / 门店 / 申请人" value="' + esc(f.q) + '"></div>' +
      '<button class="btn" data-act="' + c.acts.query + '">查询</button>' +
      '<button class="btn" data-act="' + c.acts.reset + '">重置</button>' +
      '<span class="spacer"></span><span style="font-size:12.3px;color:var(--muted)">筛选结果 ' + nf(list.length) + ' 条</span></div>';

    if (!rows.length) {
      html += emptyState('没有符合条件的申请', '试试调整状态、平台或关键词');
    } else {
      var heads = kind === 'hours'
        ? ['申请单号', '平台', '门店', '门店编码', '城市', '申请类型', '申请人', '申请原因', '申请时间', '状态', '操作']
        : ['申请单号', '平台', 'SPU编码', 'SKU编码', '商品名称', '门店', '门店编码', '申请类型', '申请人', '申请原因', '申请时间', '状态', '操作'];
      html += '<div class="table-wrap"><table class="tbl-user"><thead><tr>' + heads.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead><tbody>';
      rows.forEach(function (r) {
        var reasonText = r.reason.length > 18 ? r.reason.slice(0, 18) + '…' : r.reason;
        var cells = [
          '<td class="mono" style="font-size:11.6px">' + esc(r.id) + '</td>',
          '<td>' + esc(r.platform) + '</td>'
        ];
        if (kind === 'product') {
          cells.push('<td class="mono" style="font-size:11.6px">' + esc(r.spu) + '</td>');
          cells.push('<td class="mono" style="font-size:11.6px">' + esc(r.sku) + '</td>');
        }
        cells.push('<td style="font-weight:600">' + esc(r.target) + '</td>');
        if (kind === 'product') cells.push('<td>' + esc(r.store) + '</td>');
        cells.push('<td class="mono" style="font-size:11.6px">' + esc(r.storeId) + '</td>');
        if (kind === 'hours') cells.push('<td>' + esc(r.city) + '</td>');
        cells.push('<td>' + esc(r.type) + '</td><td>' + esc(r.applicant) + '</td>');
        cells.push('<td style="font-size:11.8px;max-width:220px" title="' + esc(r.reason) + '">' + esc(reasonText) + '</td>');
        cells.push('<td class="mono" style="font-size:11.4px;color:var(--muted)">' + esc(r.time) + '</td>');
        cells.push('<td>' + statusPill(r.status) + '</td>');
        cells.push('<td><div class="row-actions"><button class="link-btn" data-act="' + c.acts.detail + '" data-id="' + r.id + '">详情</button>' +
          (r.status === '待审核'
            ? '<button class="link-btn" data-act="' + c.acts.pass + '" data-id="' + r.id + '">通过</button><button class="link-btn danger" data-act="' + c.acts.reject + '" data-id="' + r.id + '">驳回</button>'
            : '<span style="color:var(--muted);font-size:11.6px">已处理</span>') +
          '</div></td>');
        html += '<tr>' + cells.join('') + '</tr>';
      });
      html += '</tbody></table></div>';
      html += '<div class="table-foot"><span>共 ' + nf(list.length) + ' 条</span><span class="spacer"></span>' + pager(list.length, f.page, per, c.acts.page) + '</div>';
    }
    html += '</section>';
    return html;
  }

  function opsQuery(kind) {
    var c = opsCfg(kind), f = opsState(kind), plat = $('#' + c.ids.platform).value;
    f.status = $('#' + c.ids.status).value;
    f.platform = plat === '全部平台' ? '全部' : plat;
    f.q = ($('#' + c.ids.q).value || '').trim();
    f.page = 1;
    render(); toast('已查询');
  }
  function opsReset(kind) {
    var c = opsCfg(kind), s = opsState(kind), list = s.list;
    state[c.stateKey] = { status: '全部', platform: '全部', q: '', page: 1, list: list };
    render(); toast('已重置筛选条件');
  }
  function opsOpenDetail(kind, id) {
    var c = opsCfg(kind), r = opsState(kind).list.filter(function (x) { return x.id === id; })[0];
    if (!r) return;
    function kv(k, v) { return '<dt>' + k + '</dt><dd>' + esc(v || '—') + '</dd>'; }
    openDrawer('<div class="drawer-head"><div><h3>' + esc(r.id) + ' · ' + esc(r.type) + '</h3><p>' + esc(r.platform) + ' · ' + esc(r.target) + '</p></div>' + closeIcon() + '</div>' +
      '<div class="drawer-body">' +
      '<div style="display:flex;align-items:center;gap:9px;margin-bottom:16px">' + statusPill(r.status) + '<span class="chip">' + esc(r.store) + '</span></div>' +
      '<div class="section-title">申请信息</div><dl class="dl">' +
      kv('申请单号', r.id) + kv('申请类型', r.type) + kv('所属平台', r.platform) +
      (kind === 'product'
        ? kv('商品名称', r.target) + kv('SPU编码', r.spu) + kv('SKU编码', r.sku) + kv('门店', r.store)
        : kv('门店', r.target)) +
      kv('门店编码', r.storeId) +
      kv('城市', r.city) + kv('申请人', r.applicant) + kv('申请时间', r.time) +
      '</dl><div class="section-title">申请原因</div><p style="font-size:12.6px;color:var(--ink-2)">' + esc(r.reason) + '</p>' +
      '<div class="notice" style="margin-top:14px"><div>审核操作为运营演示，仅更新本地页面状态，不会回写渠道。</div></div>' +
      '</div>');
  }
  function opsDecide(kind, id, pass) {
    var r = opsState(kind).list.filter(function (x) { return x.id === id; })[0];
    if (!r || r.status !== '待审核') { toast('该申请已处理', true); return; }
    r.status = pass ? '已通过' : '已驳回';
    render();
    toast('申请 ' + r.id + ' 已' + (pass ? '通过' : '驳回') + '（演示操作）');
  }
  window.RZ_OPS = { state: opsState, filtered: opsFiltered, pending: opsPending };

  /* ============ 补充交互 ============ */
  PAGES.aftersales = pageAftersales;
  PAGES.competitors = pageCompetitors;
  PAGES.downloads = pageDownloads;
  PAGES.stores = pageStores;
  PAGES.analytics = pageAnalytics;
  PAGES.auth = pageAuth;
  PAGES.logs = pageLogs;
  PAGES.integration = pageIntegration;
  PAGES.city_board = pageCityBoard;
  PAGES.store_board = pageStoreBoard;
  PAGES.channel_board = pageChannelBoard;
  PAGES.users = pageUsers;
  PAGES.roles = pageRoles;
  PAGES.subjects = pageSubjects;
  PAGES.cloud_store_apply = function () { return opsApplyPage('hours'); };
  PAGES.cloud_product_apply = function () { return opsApplyPage('product'); };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var act = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');

    /* 统一按钮级权限守卫（DOM 已隐藏，此处兜底拦截） */
    var need = ACT_PERM[act];
    if (act === 'export') need = EXPORT_PERM[el.getAttribute('data-type') || ''];
    if (need && !can(need[0], need[1])) {
      toast('当前角色「' + roleName(CUR ? CUR.roleId : '') + '」无此操作权限', true);
      return;
    }

    /* ---- 多维看板：城市下钻 / 趋势维度 / 门店等级 / 分页 ---- */
    if (act === 'cb-city') {
      var cv = el.getAttribute('data-v') || '全部';
      state.cityBoard.city = (state.cityBoard.city === cv) ? '全部' : cv;
      if (state.cityBoard.city !== '全部') state.cityBoard.province = bdProvince(state.cityBoard.city);
      render(); return;
    }
    if (act === 'cb-trend') { state.cityBoard.trend = el.getAttribute('data-v') || 'platform'; render(); return; }
    if (act === 'cb-prov') {
      var pv = el.getAttribute('data-v') || '全部';
      state.cityBoard.province = (state.cityBoard.province === pv) ? '全部' : pv;
      state.cityBoard.city = '全部';
      render(); return;
    }
    if (act === 'sb-grade') { state.storeBoard.level = (state.storeBoard.level === el.getAttribute('data-v')) ? '全部' : (el.getAttribute('data-v') || '全部'); state.storeBoard.page = 1; render(); return; }
    if (act === 'sb-page') { state.storeBoard.page = parseInt(el.getAttribute('data-page'), 10) || 1; render(); return; }
    if (act === 'ch-page') { state.channelBoard.page = parseInt(el.getAttribute('data-page'), 10) || 1; render(); return; }

    /* ---- 总部商品库：平台切换 / 排序 / 分页 / 筛选 / 增删改 ---- */
    if (act === 'hq-plat') {
      HQ.plat = el.getAttribute('data-k') || HQ.plat;
      HQ.f = {}; HQ.q = ''; HQ.sort = { k: '', dir: 1 }; HQ.page = 1;
      render();
      return;
    }
    if (act === 'hq-sort') {
      var sk = el.getAttribute('data-k');
      if (HQ.sort.k === sk) HQ.sort.dir = -HQ.sort.dir;
      else { HQ.sort.k = sk; HQ.sort.dir = 1; }
      hqRenderList();
      return;
    }
    if (act === 'hq-page') {
      var pg = parseInt(el.getAttribute('data-page'), 10) || 1;
      HQ.page = pg;
      hqRenderList();
      return;
    }
    if (act === 'hq-more') {
      HQ.more = !HQ.more;
      render();
      return;
    }
    if (act === 'hq-reset') {
      HQ.f = {}; HQ.q = ''; HQ.sort = { k: '', dir: 1 }; HQ.page = 1;
      render();
      return;
    }
    if (act === 'hq-new') { HQ.formPlat = HQ.plat; HQ.formSubject = ''; HQ.formDraft = {}; hqFormModal(null); return; }
    if (act === 'hq-edit') { HQ.formDraft = {}; hqFormModal(id); return; }
    if (act === 'hq-save') { hqSave(id); return; }
    if (act === 'hq-del') { hqDelAsk(id); return; }
    if (act === 'hq-del-ok') { hqDelDo(id); return; }
    if (act === 'hq-status') { hqToggleStatus(id); return; }

    /* ---- 下载中心 ---- */
    if (act === 'dl-get') { dlDownload(id); render(); return; }
    if (act === 'dl-regen') { dlRegen(id); render(); return; }
    if (act === 'dl-del') {
      var dd = DOWNLOADS.filter(function (x) { return x.id === id; })[0];
      if (!dd) return;
      DOWNLOADS.splice(DOWNLOADS.indexOf(dd), 1); saveDownloads();
      toast('任务「' + dd.name + '」已删除'); render();
      return;
    }
    if (act === 'dl-clear') {
      var keep = DOWNLOADS.filter(function (x) { return x.status !== '已完成'; });
      var n = DOWNLOADS.length - keep.length;
      DOWNLOADS = keep; saveDownloads();
      toast('已清空 ' + n + ' 个已完成任务'); render();
      return;
    }

    /* ---- 用户管理 ---- */
    if (act === 'user-new') { openUserModal(null); return; }
    if (act === 'user-edit') { openUserModal(id); return; }
    if (act === 'user-save') { saveUser(id); return; }
    if (act === 'u-plat' || act === 'u-city' || act === 'u-store') {
      if (!USR_SCOPE) return;
      var uv = el.getAttribute('data-v');
      var bucket = act === 'u-plat' ? 'platforms' : (act === 'u-city' ? 'cities' : 'stores');
      var arr = USR_SCOPE[bucket];
      if (uv === '全部') { USR_SCOPE[bucket] = []; }
      else if (bucket === 'cities') {
        var ckU = cityKey(uv);
        var has = arr.filter(function (x) { return cityKey(x) === ckU; }).length > 0;
        arr = arr.filter(function (x) { return cityKey(x) !== ckU; });
        if (!has) arr.push(uv);
        arr.sort(function (x, y) { return x.localeCompare(y, 'zh'); });
        USR_SCOPE[bucket] = arr;
      } else {
        var ui = arr.indexOf(uv);
        if (ui >= 0) arr.splice(ui, 1); else arr.push(uv);
      }
      pruneUserScope();
      refreshUserScope();
      return;
    }
    if (act === 'user-toggle') {
      var ut = USERS.filter(function (x) { return x.id === id; })[0];
      if (!ut) return;
      if (ut.account === (CUR && CUR.account)) { toast('不能停用当前登录账号', true); return; }
      ut.status = ut.status === '启用' ? '停用' : '启用';
      saveRbac(); toast('账号「' + ut.account + '」已' + ut.status); render();
      return;
    }
    if (act === 'user-pwd') {
      var up = USERS.filter(function (x) { return x.id === id; })[0];
      if (!up) return;
      openModal('<div class="modal-head"><div><h3>重置密码 · ' + esc(up.name) + '</h3>' +
        '<p>重置后该账号需使用新密码登录，建议首次登录后自行修改</p></div>' + closeIcon() + '</div>' +
        '<div class="modal-body"><div class="form-grid"><div class="field full"><label>新密码 <span class="req">*</span></label>' +
        '<input type="text" id="p-new" value="rz123456" placeholder="至少 6 位"></div></div></div>' +
        '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
        '<button class="btn primary" data-act="user-pwd-save" data-id="' + up.id + '">确认重置</button></div>');
      return;
    }
    if (act === 'user-pwd-save') {
      var up2 = USERS.filter(function (x) { return x.id === id; })[0];
      var np = ($('#p-new').value || '').trim();
      if (!up2) return;
      if (np.length < 6) { toast('密码至少 6 位', true); return; }
      up2.pwd = np; saveRbac(); closeModal();
      toast('已重置「' + up2.name + '」的密码');
      return;
    }
    if (act === 'user-del') {
      var ud = USERS.filter(function (x) { return x.id === id; })[0];
      if (!ud) return;
      if (ud.account === (CUR && CUR.account)) { toast('不能删除当前登录账号', true); return; }
      if (ud.role === 'super') { toast('超级管理员账号不可删除', true); return; }
      USERS.splice(USERS.indexOf(ud), 1); saveRbac();
      toast('账号「' + ud.account + '」已删除'); render();
      return;
    }

    /* ---- 主体管理 ---- */
    if (act === 'sub-new') { openSubjectModal(null); return; }
    if (act === 'sub-edit') { openSubjectModal(id); return; }
    if (act === 'sub-save') { saveSubject(id); return; }
    if (act === 'sub-query') { render(); return; }
    if (act === 'sub-page') { state.subjects.page = parseInt(el.getAttribute('data-p'), 10) || 1; render(); return; }
    if (act === 'sub-del') { delSubjectAsk(id); return; }
    if (act === 'sub-del-ok') { delSubject(id); return; }

    /* ---- 角色权限 ---- */
    if (act === 'role-sel') { state.roles.sel = id; ensureDraft(true); render(); return; }
    if (act === 'role-new') { openRoleModal(); return; }
    if (act === 'role-create') { createRole(); return; }
    if (act === 'role-save') { saveRole(); return; }
    if (act === 'role-reset') {
      ensureDraft(true);
      var rb = $('#roleEditor'); if (rb) rb.innerHTML = roleEditorHTML();
      toast('已还原为上次保存的权限配置');
      return;
    }

    if (act === 'comp-radius') {
      state.comp.radius = Number(el.getAttribute('data-v'));
      state.comp.page = 1;
      render();
      return;
    }
    if (act === 'comp-page') {
      state.comp.page = Number(el.getAttribute('data-page'));
      render();
      return;
    }
    if (act === 'comp-add') {
      openModal('<div class="modal-head"><div><h3>添加竞品监测</h3><p>输入品牌信息后进入人工审核队列，审核通过后自动纳入周更监测</p></div>' + closeIcon() + '</div>' +
        '<div class="modal-body"><div class="form-grid">' +
        '<div class="field full"><label>品牌名称 <span class="req">*</span></label><input type="text" id="c-name" placeholder="例：东边野兽"></div>' +
        '<div class="field"><label>品牌定位</label><input type="text" id="c-pos" placeholder="例：东方草本 · 护肤系"></div>' +
        '<div class="field"><label>监测级别</label><select id="c-tier"><option>腰部（周更）</option><option>头部（日更）</option><option>新锐（月更）</option></select></div>' +
        '<div class="field"><label>监测渠道</label><select><option>小红书 + 抖音 + 微博</option><option>小红书 + 微博</option><option>抖音 + 微博</option></select></div>' +
        '<div class="field full"><label>监测关注点</label><textarea id="c-note" placeholder="例：重点关注新品上市节奏与双 11 大促策略"></textarea></div>' +
        '</div></div>' +
        '<div class="modal-foot"><button class="btn" data-close>取消</button>' +
        '<button class="btn primary" data-act="comp-add-save">提交监测申请</button></div>');
    }
    if (act === 'comp-add-save') {
      var nm = $('#c-name').value.trim();
      if (!nm) { toast('请填写品牌名称', true); return; }
      closeModal();
      toast('「' + nm + '」已提交监测申请，审核通过后纳入周更');
    }
    if (act === 'do-ship') {
      var o = findOrder(id);
      var track = $('#f-track').value.trim();
      if (!track) { toast('请填写运单号', true); return; }
      o.ship = '配送员已经接单';
      o.logistics = $('#f-logi').value + ' ' + track;
      closeModal(); closeDrawer();
      toast('发货成功，配送状态已同步至' + o.platform);
      render();
    }
    if (act === 'do-unbind') {
      var a = DB.auths.filter(function (x) { return x.id === id; })[0];
      DB.auths.splice(DB.auths.indexOf(a), 1);
      closeModal();
      toast('已解绑「' + a.store + '」的' + a.platform + '授权');
      render();
    }
    if (act === 'batch-audit') {
      var n = DB.aftersales.filter(function (a2) { return a2.status === '待审核'; }).length;
      if (!n) { toast('当前没有待审核的售后单'); return; }
      toast('已选中 ' + n + ' 单，请在列表中逐单确认审核结果', true);
    }
  });

  /* ============ 登录界面（账号 + 密码 → 角色 → 权限） ============ */
  var AUTH_KEY = 'rz_login_user';
  var AUTH_PWD_KEY = 'rz_login_pwd';
  var loginScreen = $('#loginScreen');

  function startApp() { renderNav(); render(); }
  window.addEventListener('hashchange', onRouteChange);

  /* 登录成功：绑定用户 → 角色 → 按平台范围重建数据 */
  function signIn(u) {
    CUR = { account: u.account, name: u.name, roleId: u.role };
    state.tabs = []; paneCache = {};
    var d = new Date();
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    u.last = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()) + ' ' + p2(d.getHours()) + ':' + p2(d.getMinutes());
    rebuildData();
  }

  function loginErr(msg) {
    var el = $('#loginErr');
    el.textContent = msg;
    el.classList.add('show');
    var card = document.querySelector('.login-card');
    card.classList.remove('shake');
    void card.offsetWidth;
    card.classList.add('shake');
  }

  function doLogin() {
    var u = $('#loginUser').value.trim();
    var p = $('#loginPwd').value;
    if (!u) return loginErr('请输入账号');
    if (!p) return loginErr('请输入密码');
    var acc = USERS.filter(function (x) { return x.account === u; })[0];
    if (!acc || acc.pwd !== p) return loginErr('账号或密码不正确，请重新输入');
    if (acc.status !== '启用') return loginErr('该账号已停用，请联系超级管理员');
    try {
      if ($('#loginRemember').checked) {
        /* 记住密码：本机长期保留账号密码（演示环境明文存储） */
        localStorage.setItem(AUTH_KEY, u);
        localStorage.setItem(AUTH_PWD_KEY, p);
        sessionStorage.removeItem(AUTH_KEY);
      } else {
        /* 不记住：仅当前标签页会话内有效 */
        sessionStorage.setItem(AUTH_KEY, u);
        localStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(AUTH_PWD_KEY);
      }
    } catch (e) {}
    signIn(acc);
    saveRbac();
    loginScreen.classList.add('hide');
    setTimeout(function () { loginScreen.style.display = 'none'; }, 300);
    toast('欢迎回来，' + acc.name + ' · ' + roleName(acc.role));
    startApp();
  }

  /* 登录表单事件：无论启动时是否已登录都要绑定，否则「退出登录」后无法再次登录 */
  function bindLoginForm() {
    $('#loginForm').addEventListener('submit', function (e) { e.preventDefault(); doLogin(); });
    $$('.acc-fill').forEach(function (b) {
      b.addEventListener('click', function () {
        $('#loginUser').value = b.getAttribute('data-fill');
        $('#loginPwd').value = 'rz123456';
        $('#loginErr').classList.remove('show');
      });
    });
    $('#loginEye').addEventListener('click', function () {
      var p = $('#loginPwd');
      p.type = p.type === 'password' ? 'text' : 'password';
    });
    [$('#loginUser'), $('#loginPwd')].forEach(function (inp) {
      inp.addEventListener('input', function () { $('#loginErr').classList.remove('show'); });
    });
  }

  var savedUser = null, savedPwd = null;
  try {
    savedUser = localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY);
    savedPwd = localStorage.getItem(AUTH_PWD_KEY);
  } catch (e) {}
  var bootUser = savedUser ? USERS.filter(function (x) { return x.account === savedUser; })[0] : null;
  if (bootUser && bootUser.status === '启用' && (localStorage.getItem(AUTH_KEY) || sessionStorage.getItem(AUTH_KEY))) {
    signIn(bootUser);
    loginScreen.style.display = 'none';
    startApp();
  } else {
    try { localStorage.removeItem(AUTH_KEY); sessionStorage.removeItem(AUTH_KEY); } catch (e) { }
    startApp(); /* 预渲染（未登录时页面为空，登录后立即可见） */
    if (savedUser === null && savedPwd) {
      /* 上次勾选了记住密码：自动填充 */
      $('#loginUser').value = localStorage.getItem(AUTH_KEY) || '';
      $('#loginPwd').value = savedPwd;
      $('#loginRemember').checked = true;
    }
  }
  bindLoginForm();

  $('#logoutBtn').addEventListener('click', function () {
    try {
      localStorage.removeItem(AUTH_KEY);
      localStorage.removeItem(AUTH_PWD_KEY);
      sessionStorage.removeItem(AUTH_KEY);
    } catch (e) {}
    CUR = null;
    rebuildData();
    state.tabs = []; paneCache = {};
    state.roles.sel = 'platform_ops';
    location.hash = '#/dashboard';
    loginScreen.style.display = 'flex';
    loginScreen.classList.remove('hide');
    $('#loginPwd').value = '';
    $('#loginRemember').checked = false;
    $('#loginErr').classList.remove('show');
    closeModal(); closeDrawer();
    $('#loginUser').focus();
  });

  /* ================================================================
     AI 助手上下文桥接：向 assets/ai.js 提供「当前角色可见范围」的真实数据摘要
     ================================================================ */
  function aiRound(v) { return Math.round((Number(v) || 0) * 100) / 100; }
  window.RZ_AI_CTX = function () {
    var m = ORDER_META, pm = PROD_META, sm = STORE_META, am = AS_META;
    var byCity = {};
    ORDERS.forEach(function (o) {
      var c = byCity[o.city] || (byCity[o.city] = { orders: 0, gmv: 0 });
      c.orders++; c.gmv += o.amount;
    });
    var cityRank = Object.keys(byCity).map(function (k) {
      return { city: k, orders: byCity[k].orders, gmv: aiRound(byCity[k].gmv) };
    }).sort(function (a, b) { return b.gmv - a.gmv; }).slice(0, 10);
    var hourPeak = DASH.hours.map(function (h) { return { hour: h.h, orders: h.orders, gmv: aiRound(h.gmv) }; })
      .filter(function (h) { return h.orders > 0; }).sort(function (a, b) { return b.orders - a.orders; }).slice(0, 6);
    var prodTop = PRODUCTS.slice().filter(function (p) { return p.status === '售卖中' && !p.isNotice; })
      .sort(function (a, b) { return (b.sales30 || 0) - (a.sales30 || 0); }).slice(0, 8)
      .map(function (p) { return { name: p.name, spec: p.spec, platform: p.platform, store: p.store, price: p.price, stock: p.stock, sales30: p.sales30 }; });
    var pct = function (n) { return aiRound(n / (m.gmv || 1) * 100); };
    var sc = scopeList();
    var logScoped = visibleLogs();
    return {
      login: !!CUR,
      user: CUR ? {
        account: CUR.account, name: CUR.name, role: roleName(CUR.roleId),
        platforms: sc.length ? sc : ['全平台'],
        cities: scopeCityList().length ? scopeCityList() : ['全部城市'],
        storeCount: scopeStoreList().length,
        scopeText: scopeText()
      } : null,
      page: (TITLES[state.route] || ['数据看板'])[0],
      route: state.route,
      dateRange: m.dateRange,
      order: {
        total: m.total, rawRows: m.rawRows, gmv: aiRound(m.gmv), aov: aiRound(m.aov), qty: m.qty,
        done: m.done, doneRate: m.doneRate, pending: m.pending, cancel: m.cancel, cancelRate: m.cancelRate,
        multi: m.multi, byStatus: m.byStatus, byShip: m.byShip, cityCount: m.cityCount, storeCount: m.storeCount
      },
      platforms: m.platforms.map(function (p) {
        var d = m.byPlat[p] || {};
        return { name: p, orders: d.total || 0, gmv: aiRound(d.gmv || 0), qty: d.qty || 0, cancel: d.cancel || 0, gmvPct: pct(d.gmv || 0) };
      }),
      cityTop10: cityRank,
      storeTop10: DASH.stores.slice(0, 10).map(function (s) {
        return { name: s.name, city: s.city, gmv: aiRound(s.gmv), orders: s.orders, qty: s.qty };
      }),
      categoryTop8: DASH.cats.slice(0, 8).map(function (c) { return { name: c.name, gmv: c.gmv, qty: c.qty, pct: c.pct }; }),
      hourPeak: hourPeak,
      hourAll: DASH.hours.map(function (h) { return { hour: h.h, orders: h.orders, gmv: aiRound(h.gmv) }; }),
      aftersales: { total: am.total, pending: am.pending, amount: am.amount, refundRate: am.refundRate, byStatus: am.byStatus, reasons: am.reasons.slice(0, 6) },
      products: {
        total: PRODUCTS.length, selling: pm.selling, off: pm.off, zeroStockSelling: pm.zero,
        skuCount: pm.skuCount, platforms: pm.platforms, storeCount: pm.storeCount, avgDiscount: pm.avgDiscount, topSales: prodTop
      },
      stores: {
        total: sm.total, open: sm.open, rest: sm.rest, offline: sm.offline, platforms: sm.platforms,
        cityCount: sm.cityCount, byDelivery: sm.delivery.slice(0, 6), noPrepay: sm.noPrepay
      },
      integration: CUR ? visibleIntegrations().map(function (c) {
        var s = intStats(c.name);
        return {
          platform: c.name, mode: c.mode, status: c.status, apiVersion: c.apiVersion,
          appKey: maskKey(c.appKey), shopCount: c.shopCount, capabilities: c.scopes.slice(),
          logSamples: s.calls, successRate: s.rate + '%', avgLatency: s.avg, lastCheck: c.lastCheck
        };
      }) : [],
      subjects: CUR ? SUBJECTS.map(function (s) {
        return { code: s.code, platform: s.platform, name: s.name, status: s.status, note: s.note, synced: s.synced };
      }) : [],
      apiLogs: CUR ? {
        total: logScoped.length, errs: logScoped.filter(function (l) { return l.status >= 400; }).length,
        byPlatform: PLAT_LIST.filter(function (p) { return !sc.length || sc.indexOf(p) >= 0; }).map(function (p) {
          var a = logScoped.filter(function (l) { return l.platform === p; });
          return { platform: p, logs: a.length, errs: a.filter(function (l) { return l.status >= 400; }).length };
        })
      } : { total: 0, errs: 0, byPlatform: [] },
      menus: NAV.map(function (g) {
        return { group: g.group, items: g.items.filter(function (it) { return canMenu(it.key) && !menuHidden(it.key); }).map(function (it) { return it.label; }) };
      }).filter(function (g) { return g.items.length; }),
      downloadTasks: (typeof DOWNLOADS !== 'undefined' && DOWNLOADS) ? DOWNLOADS.length : 0
    };
  };

  /* 明细查询：按订单号 / 店铺 / 城市 / 商品 / 门店关键词返回真实明细（受角色数据范围限制） */
  window.RZ_AI_LOOKUP = function (q) {
    var s = String(q || '').trim();
    if (!s) return { hit: 0 };
    var idm = /(RZ[A-Z0-9]*\d{3,}|\d{9,})/i.exec(s);
    var keys = s.split(/[\s,，、?？。]+/).filter(function (x) { return x.length >= 2 && !/^(查询|订单|帮我|什么|多少|如何|怎么|请|的|是|有哪些|今天)$/.test(x); }).slice(0, 4);
    function match(txt) {
      var t = String(txt || '').toLowerCase();
      return keys.some(function (k) { return t.indexOf(k.toLowerCase()) >= 0; });
    }
    var orders = ORDERS.filter(function (o) {
      if (idm && o.no.toLowerCase().indexOf(idm[0].toLowerCase()) >= 0) return true;
      return match(o.store) || match(o.city) || match(o.storeId) || o.items.some(function (it) { return match(it.name); });
    }).slice(0, 5).map(function (o) {
      return {
        no: o.no, time: o.time, platform: o.platform, store: o.store, storeId: o.storeId, city: o.city,
        status: o.status, ship: o.ship, amount: o.amount, qty: o.qty,
        items: o.items.slice(0, 4).map(function (it) { return it.name + ' ×' + it.qty; }), finish: o.finish || ''
      };
    });
    var prods = PRODUCTS.filter(function (p) { return match(p.name) || match(p.sku) || match(p.spec); })
      .slice(0, 4).map(function (p) {
        return { name: p.name, sku: p.sku, spec: p.spec, platform: p.platform, store: p.store, price: p.price, stock: p.stock, status: p.status, sales30: p.sales30 };
      });
    var stores = STORES.filter(function (st) { return match(st.name) || match(st.storeId) || match(st.city); })
      .slice(0, 4).map(function (st) {
        return { name: st.name, storeId: st.storeId, city: st.city, platform: st.platform, status: st.status, delivery: st.delivery, credit: st.credit };
      });
    return { hit: orders.length + prods.length + stores.length, orders: orders, products: prods, stores: stores };
  };

  /* ============ 启动 ============ */
  $('#menuBtn').addEventListener('click', function () { $('#sidebar').classList.toggle('open'); });
  $('#scrim').addEventListener('click', function () { closeModal(); closeDrawer(); });
  $('#refreshBtn').addEventListener('click', function () { toast('数据已刷新 · 2026-11-12 13:36'); render(); });
  $('#bellBtn').addEventListener('click', function () {
    toast('3 条提醒：2 笔售后待审核，1 个渠道授权即将到期', true);
  });
  var gs = $('#globalSearch');
  if (gs) {
    gs.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var v = gs.value.trim();
      if (!v) return;
      var target;
      if (/^RZ/i.test(v) || /^\d{10,}$/.test(v)) { state.orders.q = v; state.orders.page = 1; target = 'orders'; }
      else if (/^AS/i.test(v)) { state.as.q = v; state.as.page = 1; target = 'aftersales'; }
      else { state.products.q = v; state.products.page = 1; target = 'products'; }
      delete paneCache[target];
      gs.value = '';
      if (state.route === target) render();
      else location.hash = '#/' + target;
    });
  }
})();
