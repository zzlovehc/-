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

  function scopeCell(roleId) {
    var r = roleById(roleId);
    if (!r) return '—';
    if (!r.platforms || !r.platforms.length) return '<span class="pill gray">全部平台</span>';
    return r.platforms.map(function (p) { return platChip(p); }).join('');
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
      ' 个角色 · 启用 ' + nf(on) + ' 个 / 停用 ' + nf(off) + ' 个 · 权限按角色统一授予</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="user-new">＋ 新增用户</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>一个账号绑定一个角色，角色决定 <b>可见菜单</b>、<b>按钮权限（查看 / 查询 / 导出 / 操作）</b> 与 <b>平台数据范围</b>。' +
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
        '<th>数据范围</th><th>部门</th><th>手机号</th><th>最近登录</th><th>状态</th><th>操作</th></tr></thead><tbody>';
      list.forEach(function (u) {
        var r = roleById(u.role);
        var initial = String(u.name || u.account).slice(0, 1).toUpperCase();
        html += '<tr>' +
          '<td><div class="cell-flex"><div class="avatar xs">' + esc(initial) + '</div><div class="cell-body">' +
          '<span class="cell-main" style="font-weight:600">' + esc(u.name) + (u.account === (CUR && CUR.account) ? ' <span class="mini-tag">当前</span>' : '') + '</span>' +
          '<span class="cell-sub mono">' + esc(u.account) + ' · ' + esc(u.id) + '</span></div></div></td>' +
          '<td><span class="pill brand">' + esc(r ? r.name : '未分配') + '</span></td>' +
          '<td>' + permBadgesFor(u.role) + '</td>' +
          '<td>' + scopeCell(u.role) + '</td>' +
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
    u = u || { id: '', account: '', name: '', pwd: '', role: 'jd_ops', dept: '', phone: '', status: '启用' };
    openModal('<div class="modal-head"><div><h3>' + (isNew ? '新增用户' : '编辑用户 · ' + esc(u.name)) + '</h3>' +
      '<p>角色决定该账号可见的菜单、按钮权限与平台数据范围</p></div>' + closeIcon() + '</div>' +
      '<div class="modal-body"><div class="form-grid">' +
      '<div class="field"><label>登录账号 <span class="req">*</span></label><input type="text" id="u-account" value="' + esc(u.account) + '"' + (isNew ? '' : ' readonly style="background:#F5F8F7;color:var(--muted)"') + ' placeholder="字母 / 数字，登录用"></div>' +
      '<div class="field"><label>姓名 <span class="req">*</span></label><input type="text" id="u-name" value="' + esc(u.name) + '" placeholder="真实姓名"></div>' +
      '<div class="field"><label>' + (isNew ? '初始密码' : '密码') + (isNew ? ' <span class="req">*</span>' : '') + '</label><input type="text" id="u-pwd" value="' + esc(isNew ? 'rz123456' : '') + '" placeholder="' + (isNew ? '默认 rz123456' : '留空则不修改') + '"></div>' +
      '<div class="field"><label>角色 <span class="req">*</span></label><select id="u-role">' + ROLES.map(function (r) {
        return '<option value="' + r.id + '"' + (u.role === r.id ? ' selected' : '') + '>' + esc(r.name) + '（' + (r.platforms && r.platforms.length ? r.platforms.join('/') : '全部平台') + '）</option>';
      }).join('') + '</select></div>' +
      '<div class="field"><label>部门</label><input type="text" id="u-dept" value="' + esc(u.dept) + '" placeholder="例：平台运营部"></div>' +
      '<div class="field"><label>手机号</label><input type="text" id="u-phone" value="' + esc(u.phone) + '" placeholder="可脱敏填写"></div>' +
      '<div class="field"><label>状态</label><select id="u-status"><option' + (u.status === '启用' ? ' selected' : '') + '>启用</option><option' + (u.status === '停用' ? ' selected' : '') + '>停用</option></select></div>' +
      '</div></div>' +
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
    if (!id) {
      if (pwd.length < 6) { toast('初始密码至少 6 位', true); return; }
      var n = USERS.length + 1;
      USERS.push({ id: 'U' + ('00' + n).slice(-3), account: acc, name: nm, pwd: pwd, role: role, dept: dept, phone: phone, status: status, last: '—' });
      toast('账号「' + acc + '」已创建 · 角色 ' + roleName(role));
    } else {
      var u = USERS.filter(function (x) { return x.id === id; })[0];
      if (!u) return;
      u.name = nm; u.role = role; u.dept = dept; u.phone = phone; u.status = status;
      if (pwd) { if (pwd.length < 6) { toast('密码至少 6 位', true); return; } u.pwd = pwd; }
      if (u.account === (CUR && CUR.account)) { CUR.name = nm; }
      toast('已保存「' + nm + '」的账号配置');
    }
    saveRbac();
    closeModal();
    render();
  }

  /* ============ 页面：角色权限 ============ */
  function ensureDraft(force) {
    var sel = (state.roles && state.roles.sel) || 'jd_ops';
    var r = roleById(sel) || ROLES[0];
    if (!r) return null;
    state.roles.sel = r.id;
    if (force || !ROLE_DRAFT || ROLE_DRAFT.id !== r.id) {
      ROLE_DRAFT = {
        id: r.id, name: r.name, desc: r.desc || '', all: !!r.all, builtin: !!r.builtin,
        perms: clone(r.perms || {}), platforms: (r.platforms || []).slice()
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

    /* 数据范围 */
    html += '<div class="card-body" style="padding-bottom:4px"><div class="section-title" style="margin:2px 0 8px">平台数据范围</div>' +
      '<div class="scope-picker">' +
      '<button class="scope-opt' + (!d.platforms.length ? ' on' : '') + '" data-act="role-plat" data-v="全部">全部平台</button>' +
      PLAT_LIST.map(function (p) {
        return '<button class="scope-opt' + (d.platforms.indexOf(p) >= 0 ? ' on' : '') + '" data-act="role-plat" data-v="' + p + '">' + platChip(p) + '</button>';
      }).join('') + '</div>' +
      '<div class="scope-hint">数据范围作用于「数据看板、订单管理、商品管理、门店管理、经营指标分析、店铺授权」：' +
      '限定后列表、统计、分页与导出<b>只包含所选平台的数据</b>；售后订单数据源不含平台字段，仍为全量。</div></div>';

    /* 权限矩阵 */
    html += '<div class="card-body" style="padding-top:6px"><div class="section-title" style="margin:2px 0 8px">菜单与按钮权限</div>' +
      '<div class="table-wrap"><table class="perm-tbl"><thead><tr><th style="width:34%">菜单</th>' +
      PERM_ACTS.map(function (a) {
        return '<th class="perm-cell" title="' + esc(a.desc) + '">' + a.label + '</th>';
      }).join('') + '<th class="perm-cell">数据范围</th></tr></thead><tbody>';

    var groups = [];
    MENU_DEF.forEach(function (m) { if (groups.indexOf(m.group) < 0) groups.push(m.group); });
    groups.forEach(function (g) {
      html += '<tr class="perm-group"><td colspan="6">' + esc(g) + '</td></tr>';
      MENU_DEF.filter(function (m) { return m.group === g; }).forEach(function (m) {
        var p = d.perms[m.key] || [];
        var on = p.indexOf('view') >= 0;
        html += '<tr' + (on ? '' : ' class="off"') + '><td><span class="perm-menu">' + esc(m.label) +
          '</span><span class="cell-sub mono">' + m.key + '</span></td>';
        PERM_ACTS.forEach(function (a) {
          var checked = p.indexOf(a.k) >= 0;
          html += '<td class="perm-cell"><input type="checkbox" class="perm-ck" data-menu="' + m.key + '" data-perm="' + a.k + '"' +
            (checked ? ' checked' : '') + (locked ? ' disabled' : '') + '></td>';
        });
        html += '<td class="perm-cell">' + (m.scoped
          ? (d.platforms.length ? d.platforms.map(function (x) { return platChip(x); }).join('') : '<span class="pill gray">全部</span>')
          : '<span style="font-size:11.4px;color:var(--muted)">全平台</span>') + '</td></tr>';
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
      ' 个角色 · 权限粒度：菜单 → 按钮（查看 / 查询 / 导出 / 操作）→ 平台数据范围</p></div>' +
      '<div class="head-actions"><button class="btn primary" data-act="role-new">＋ 新增角色</button></div></div>';

    html += '<div class="notice info"><svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/></svg>' +
      '<div>典型用法：为「京东运营」角色只勾选京东秒送平台，则该角色登录后仅能看到京东秒送的订单、商品、门店与看板数据，' +
      '且只能使用被授予的导出 / 操作按钮。保存后立即对该角色下所有账号生效。</div></div>';

    html += '<div class="rbac-grid"><div class="role-side">';
    html += '<section class="card"><div class="card-head"><div><h3>角色列表</h3><div class="sub">点击切换查看 / 编辑</div></div></div>' +
      '<div class="card-body" style="padding-top:8px"><div class="role-list">';
    ROLES.forEach(function (r) {
      var n = usersOfRole(r.id).length;
      var menus = r.all ? MENU_DEF.length : Object.keys(r.perms || {}).filter(function (k) { return (r.perms[k] || []).indexOf('view') >= 0; }).length;
      html += '<button class="role-item' + (r.id === d.id ? ' on' : '') + '" data-act="role-sel" data-id="' + r.id + '">' +
        '<div class="role-top"><strong>' + esc(r.name) + '</strong>' + (r.builtin ? '<span class="mini-tag">内置</span>' : '') + '</div>' +
        '<div class="role-meta"><span>菜单 ' + menus + '</span><span>账号 ' + n + '</span></div>' +
        '<div class="role-scope">' + (r.all || !(r.platforms || []).length ? '全部平台' : r.platforms.join(' / ')) + '</div>' +
        '</button>';
    });
    html += '</div></div></section>';

    html += '<section class="card"><div class="card-head"><div><h3>权限说明</h3></div></div><div class="card-body" style="padding-top:4px">' +
      PERM_ACTS.map(function (a) {
        return '<div class="perm-legend"><span class="k">' + a.label + '</span><span class="d">' + esc(a.desc) + '</span></div>';
      }).join('') +
      '<div class="perm-legend"><span class="k">数据范围</span><span class="d">按所属平台（京东秒送 / 淘宝闪购 / 美团闪购）过滤数据</span></div>' +
      '</div></section></div>';

    html += '<div id="roleEditor">' + roleEditorHTML() + '</div></div>';
    return html;
  }

  function openRoleModal() {
    openModal('<div class="modal-head"><div><h3>新增角色</h3><p>从已有角色复制权限后，再按需调整菜单 / 按钮 / 数据范围</p></div>' + closeIcon() + '</div>' +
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
      perms: src.all ? { dashboard: ['view'], orders: ['view'] } : clone(src.perms || {}),
      platforms: (src.platforms || []).slice()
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
    r.platforms = d.platforms.slice();
    saveRbac();
    var isCurrent = CUR && CUR.roleId === r.id;
    if (isCurrent) { rebuildData(); toast('权限已保存，当前账号按新权限生效'); render(); }
    else { toast('角色「' + r.name + '」权限已保存 · 影响 ' + usersOfRole(r.id).length + ' 个账号'); render(); }
  }
