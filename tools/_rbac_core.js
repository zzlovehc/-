  /* ================================================================
     权限体系（RBAC）：用户 → 角色 → 菜单 / 按钮动作 / 平台数据范围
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
    { key: 'competitors', label: '竞品分析', group: '市场洞察' },
    { key: 'orders', label: '订单管理', group: '交易管理', scoped: true },
    { key: 'aftersales', label: '售后订单', group: '交易管理' },
    { key: 'products', label: '商品管理', group: '商品管理', scoped: true },
    { key: 'stores', label: '门店管理', group: '门店管理', scoped: true },
    { key: 'analytics', label: '经营指标分析', group: '门店管理', scoped: true },
    { key: 'auth', label: '店铺授权与绑定', group: '门店管理', scoped: true },
    { key: 'logs', label: '接口日志', group: '系统管理' },
    { key: 'users', label: '用户管理', group: '系统管理' },
    { key: 'roles', label: '角色权限', group: '系统管理' }
  ];
  var MENU_OF = {};
  MENU_DEF.forEach(function (m) { MENU_OF[m.key] = m; });

  var ALL4 = ['view', 'query', 'export', 'edit'];

  var DEFAULT_ROLES = [
    {
      id: 'super', name: '超级管理员', builtin: true, all: true, platforms: [], perms: {},
      desc: '全部菜单 · 全部平台 · 最高权限（内置角色，不可修改）'
    },
    {
      id: 'jd_ops', name: '京东运营', platforms: ['京东秒送'],
      desc: '仅京东秒送数据：浏览 / 查询 / 导出 / 操作',
      perms: {
        dashboard: ['view', 'query', 'export'], orders: ALL4.slice(), products: ALL4.slice(),
        stores: ['view', 'query', 'export'], analytics: ['view', 'query', 'export']
      }
    },
    {
      id: 'mt_ops', name: '美团运营', platforms: ['美团闪购'],
      desc: '仅美团闪购数据：浏览 / 查询 / 导出 / 订单操作',
      perms: {
        dashboard: ['view', 'query', 'export'], orders: ALL4.slice(), products: ALL4.slice(),
        stores: ['view', 'query'], analytics: ['view', 'query', 'export']
      }
    },
    {
      id: 'tb_ops', name: '淘宝闪购运营', platforms: ['淘宝闪购'],
      desc: '仅淘宝闪购数据：浏览 / 查询 / 导出 / 订单操作',
      perms: {
        dashboard: ['view', 'query', 'export'], orders: ALL4.slice(), products: ['view', 'query', 'export'],
        stores: ['view', 'query', 'export'], analytics: ['view', 'query', 'export']
      }
    },
    {
      id: 'analyst', name: '数据分析师', platforms: [],
      desc: '全平台只读：浏览 / 查询 / 导出，不含操作权限',
      perms: {
        dashboard: ['view', 'query', 'export'], competitors: ['view', 'query', 'export'],
        orders: ['view', 'query', 'export'], aftersales: ['view', 'query', 'export'],
        products: ['view', 'query', 'export'], stores: ['view', 'query', 'export'],
        analytics: ['view', 'query', 'export'], logs: ['view', 'query']
      }
    },
    {
      id: 'service', name: '售后专员', platforms: [],
      desc: '订单 + 售后处理，可审核退款 / 发货',
      perms: {
        dashboard: ['view'], orders: ['view', 'query', 'edit'],
        aftersales: ['view', 'query', 'export', 'edit'], products: ['view']
      }
    },
    {
      id: 'sv_lead', name: '门店督导', platforms: [],
      desc: '门店档案与经营指标为主，可维护门店与渠道授权',
      perms: {
        dashboard: ['view', 'query'], stores: ['view', 'query', 'export', 'edit'],
        analytics: ['view', 'query', 'export'], auth: ['view', 'query', 'edit'], products: ['view', 'query']
      }
    }
  ];

  var DEFAULT_USERS = [
    { id: 'U001', account: 'admin', name: 'admin', pwd: 'rz123456', role: 'super', dept: '运营中心', phone: '138****0001', status: '启用', last: '2026-11-13 09:12' },
    { id: 'U002', account: 'jdops', name: '张伟', pwd: 'rz123456', role: 'jd_ops', dept: '平台运营部', phone: '139****2210', status: '启用', last: '2026-11-13 08:40' },
    { id: 'U003', account: 'mtops', name: '李静', pwd: 'rz123456', role: 'mt_ops', dept: '平台运营部', phone: '137****8865', status: '启用', last: '2026-11-13 08:05' },
    { id: 'U004', account: 'tbops', name: '王磊', pwd: 'rz123456', role: 'tb_ops', dept: '平台运营部', phone: '136****4471', status: '启用', last: '2026-11-12 21:30' },
    { id: 'U005', account: 'analyst', name: '陈曦', pwd: 'rz123456', role: 'analyst', dept: '数据中台', phone: '135****9032', status: '启用', last: '2026-11-13 07:48' },
    { id: 'U006', account: 'service', name: '赵敏', pwd: 'rz123456', role: 'service', dept: '客服中心', phone: '133****6618', status: '启用', last: '2026-11-13 09:01' },
    { id: 'U007', account: 'svlead', name: '周涛', pwd: 'rz123456', role: 'sv_lead', dept: '门店运营部', phone: '131****3357', status: '停用', last: '2026-11-08 18:22' }
  ];

  var RBAC_KEY = 'rz_rbac_v1';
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

  function saveRbac() {
    try { localStorage.setItem(RBAC_KEY, JSON.stringify({ roles: ROLES, users: USERS })); } catch (e) { }
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function roleById(id) { return ROLES.filter(function (r) { return r.id === id; })[0] || null; }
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
  /* 平台数据范围：空数组 = 全部平台 */
  function scopeList() { var r = currentRole(); return r && r.platforms ? r.platforms.slice() : []; }
  function scopeAll() { return !scopeList().length; }
  function scopeText() { var s = scopeList(); return s.length ? s.join(' / ') : '全部平台'; }

  function firstAllowedRoute() {
    for (var i = 0; i < MENU_DEF.length; i++) if (canMenu(MENU_DEF[i].key)) return MENU_DEF[i].key;
    return null;
  }

  /* ============ 按角色数据范围重建数据集与统计 ============ */
  var ALL_DATA = { orders: ORDERS, products: PRODUCTS, stores: STORES };
  function rebuildData() {
    var sc = scopeList();
    if (!CUR) {
      ORDERS = []; PRODUCTS = []; STORES = [];
    } else if (!sc.length) {
      ORDERS = ALL_DATA.orders; PRODUCTS = ALL_DATA.products; STORES = ALL_DATA.stores;
    } else {
      function keep(x) { return sc.indexOf(x.platform) >= 0; }
      ORDERS = ALL_DATA.orders.filter(keep);
      PRODUCTS = ALL_DATA.products.filter(keep);
      STORES = ALL_DATA.stores.filter(keep);
    }
    DB.orders = ORDERS;
    DB.products = PRODUCTS;
    DB.storesInfo = STORES;
    ORDER_META = buildOrderMeta(ORDERS);
    PROD_META = buildProdMeta(PRODUCTS);
    STORE_META = buildStoreMeta(STORES);
    AS_META = buildAsMeta(DB.aftersales);
    DASH = buildDash(ORDERS);
    DB.rbacScope = { platforms: sc.slice(), all: scopeAll() };
  }

  /* ============ 按钮级权限的 DOM 落地 ============ */
  var ACT_PERM = {
    'order-export': ['orders', 'export'], 'order-ship': ['orders', 'edit'], 'do-ship': ['orders', 'edit'],
    'order-detail': ['orders', 'view'], 'order-tab': ['orders', 'query'], 'order-reset': ['orders', 'query'],
    'prod-export': ['products', 'export'], 'prod-new': ['products', 'edit'], 'prod-edit': ['products', 'edit'],
    'prod-save': ['products', 'edit'], 'prod-toggle': ['products', 'edit'], 'prod-detail': ['products', 'view'],
    'prod-page': ['products', 'query'],
    'store-export': ['stores', 'export'], 'store-save': ['stores', 'edit'], 'store-reset': ['stores', 'query'],
    'store-detail': ['stores', 'view'], 'store-analytics': ['stores', 'view'],
    'as-audit': ['aftersales', 'edit'], 'as-submit': ['aftersales', 'edit'], 'batch-audit': ['aftersales', 'edit'],
    'as-detail': ['aftersales', 'view'], 'as-tab': ['aftersales', 'query'],
    'auth-bind': ['auth', 'edit'], 'auth-save': ['auth', 'edit'], 'auth-unbind': ['auth', 'edit'],
    'do-unbind': ['auth', 'edit'], 'auth-reauth': ['auth', 'edit'],
    'log-detail': ['logs', 'view'],
    'user-new': ['users', 'edit'], 'user-edit': ['users', 'edit'], 'user-save': ['users', 'edit'],
    'user-toggle': ['users', 'edit'], 'user-del': ['users', 'edit'], 'user-pwd': ['users', 'edit'],
    'role-new': ['roles', 'edit'], 'role-save': ['roles', 'edit'], 'role-plat': ['roles', 'edit'],
    'role-del': ['roles', 'edit'], 'role-perm': ['roles', 'edit'],
    'comp-add': ['competitors', 'edit'], 'comp-add-save': ['competitors', 'edit'],
    'copy': ['logs', 'view']
  };
  var EXPORT_PERM = {
    orders: ['orders', 'export'], products: ['products', 'export'], stores: ['stores', 'export'],
    aftersales: ['aftersales', 'export'], analytics: ['analytics', 'export'], dashboard: ['dashboard', 'export'],
    comp: ['competitors', 'export'], auth: ['auth', 'export'], logs: ['logs', 'export']
  };
  /* 查询类控件：无 query 权限时隐藏 */
  var QUERY_IDS = {
    orders: ['orderSearch', 'orderPlatform', 'orderCity', 'orderShip'],
    products: ['prodSearch', 'prodPlatform', 'prodCity', 'prodCat', 'prodStatus', 'prodKind', 'prodSort'],
    stores: ['storeSearch', 'storePlatform', 'storeCity', 'storeStatus', 'storeDelivery', 'storeSort'],
    aftersales: ['asSearch'],
    logs: ['logSearch', 'logStatus', 'logMethod'],
    auth: ['authSearch', 'authPlatform', 'authStatus'],
    analytics: ['anStore'],
    users: ['userSearch', 'userRole', 'userStatus']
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
      '<div>当前角色 <b>「' + esc(roleName(CUR.roleId)) + '」</b> 的数据范围：<b>' + esc(scopeText()) + '</b> · 列表与统计仅含该平台数据（导出同样受限）</div></div>';
  }

  /* 供调试 / 自动化测试读取 */
  window.RZ_RBAC = {
    roles: function () { return ROLES; },
    users: function () { return USERS; },
    cur: function () { return CUR; },
    can: can, canMenu: canMenu, scope: scopeList, rebuild: rebuildData,
    menus: MENU_DEF, acts: PERM_ACTS
  };
