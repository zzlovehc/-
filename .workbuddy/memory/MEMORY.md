# 润泽心选运营后台 · 项目长期记忆

## 结构
- 纯前端 SPA、零依赖：`index.html` + `assets/{data,products,stores,orders,hqdata,aftersales,app,ai,cloud-config}.js` + `styles.css`。hash 路由 `#/key` → `PAGES[key]`，入口 `render()`；页面状态在 `state.*`，模块缓存（如 `HQ`）在 `rebuildData()` 失效。大数据由 `tools/import_*.py` 生成 `window.RZ_* / window.HQ_DATA`。
- 菜单由 `MENU_DEF` 定义，`NAV/ICON/TITLES/PAGES` 同步；`hidden:true` 可隐藏菜单（侧边栏、权限矩阵、首路由、AI 上下文均过滤），页面与权限数据保留。一级菜单「运营管理」位于「门店管理」之后，含 `cloud_store_apply`（云店营业/休息申请）与 `cloud_product_apply`（云店商品上/下架申请）。

## 权限（2026-11-16 重构）
- 角色 = 菜单 + 按钮：`ROLES[i].perms = { menuKey:['view','query','export','edit'] }`，无 platforms/cities。数据权限 = 账号：`USERS[i].scope = { platforms:[], cities:[], stores:[] }`，空数组=该维不限，三维取交集。
- 读取：`scopeList()/scopeCityList()/scopeStoreList()`（按 `CUR.account` 查 USERS）、`scopeAll()/scopeText()/scopeShort()`。过滤统一在 `rebuildData()` 对 ORDERS/PRODUCTS/STORES/DB.aftersales 按 platform、cityKey(city)、storeId 执行；页面内勿重复过滤。
- 配置：`系统管理→用户管理` 弹窗（`openUserModal/scopeEditorHTML`，动作 `u-plat/u-city/u-store`）。迁移 `migrateUserScope()`，`seedRbac()` 版本 `rz_rbac_seed_v1`。存储键 `rz_rbac_v2 = {roles,users}`。已隐藏菜单：`integration`、`auth`；首页授权待办已移除。新增菜单通过 `backfillRbac()` 列表补默认权限（已含 `cloud_store_apply/cloud_product_apply`）；平台运营为 ALL4、区域经理 view/query/edit、财务与客服默认无。

## 主体管理与总部商品
- 主体：`系统管理→subjects`，键 `rz_subjects_v1`，`DEFAULT_SUBJECTS` 播种京东/淘宝/美团/抖音；字段编码/渠道/名称/API Key/Secret/地址/状态/备注/同步。`subjectOptions(plat)`、`RZ_SUBJECTS`。京东/美团新增表单顶部选主体，保存写 `_x_主体`，编辑只读；淘宝保留「所属平台」用于草稿切换。
- 总部商品库：三平台统一京东 36 列，`HQ_VIEW/HQ_SCHEMA`，原生列由 `tools/import_hq.py` 映射，元信息留 `sourceCols/sourceRows`。主键「商品编码」即 SPU，`sku编码` 即 SKU。
- 表单三路分派 `hqFormGroups(plat)`：京东 `HQ_JD_GROUPS`、美团 `HQ_MT_GROUPS`、淘宝 `HQ_FORM_GROUPS`。京东：基本信息/销售信息/商品详情/更多设置/系统信息，SPU编码紧跟商品名称，销售属性默认仅「规格」且无图片上传，SKU 列为价格/毛重/打包费/商家SKU编码/UPC/短标题。美团：总部基础信息/总部售卖配置/售卖规则/售后保障；商品介绍图作主图写「商品图片」，商品类别下拉（纯净水/蒸馏水/天然矿泉水/天然饮用水），SPU编码紧跟名称；SKU 在毛重后含库存/店内码货号/起购数且必填；「售卖规则」为 `t:'salepolicy'` 复合控件（上/下架、发货模式、可售时间三模式+校验），售后保障无理由退货两项；分组顶部力荐提示行已删除。
- 关键坑：SKU 表格 class 必须 `hqsku-` 前缀（`.hq-st` 被状态占用）；扩展列写 `_x_`，避免双前缀；图片上传压缩存 data URL；`hqDict()` 提供三级类目/品牌/店内分类；`returnPolicy` 用 `oBy[plat]` 枚举。
- 爱家数据关联：`HQ_JD_GROUPS` 中 `{g:'爱家数据关联',hidden:true}` 保留但前端隐藏；`AJ_ARCHIVE` 缓存爱家档案（勿读被覆盖的 `DB.products`），控件 `t:'ajproduct'`。

## 数据与页面约定
- 售后 175 单（京东38/美团137），`AS_DATA` + `AS_PLATFORMS/AS_SCHEMA` + `buildAftersales()`，纳入数据权限；「复核」演示不改原记录。筛选动作 `as-plat/as-filter/as-range/as-more/as-reset`。
- 门店商品 18483 条（三平台模拟均分），统一字段体系；库存改纯数字、单行/批量修改（`prod-stock/prod-stock-batch`，`state.products.selected`），改价 `prod-price`，新增商品按钮已移除（底层函数保留）。v2.5.9 平台维度重构已回退，备份在 `.workbuddy/backups/v2.5.9-20261120-093959/`。
- 运营管理（v2.10.2）：两个申请页共用 `opsApplyPage(kind)`，kind 为 `hours/product`；演示数据存 `state.cloudStoreApply/cloudProductApply.list`（由 STORES/PRODUCTS 生成，审核仅改本地状态）。动作 `ops-hours-* / ops-prod-*`，查询控件 `opsHours*/opsProd*`；`window.RZ_OPS` 暴露 state/filtered/pending 供测试。新增 `clock/shelf` 图标与 `已通过/已驳回` 状态色。营业/休息申请列表在「门店」后加「门店编码」；商品申请列表在「商品名称」前加「SPU编码/SKU编码」、「门店」后加「门店编码」；`opsBuildList` 商品门店取 `r.store`（勿用 `r.name`，那是商品名称），SPU 取 `r.code`、SKU 取 `r.sku`；检索/详情同步。渲染 cells 必须按 kind 分支：hours 只输出 `target(门店) + storeId + city`，product 才输出 `target(商品) + store(门店) + storeId`，否则列错位（曾导致门店编码显示门店名称）。
- 导出统一走 `RZ_DL`，CSV 带 BOM；报表类首部写「数据范围」。

## 测试与发布
- jsdom 脚本在 `/tmp/rztest`（临时目录可能被清理，依赖 jsdom 现装），运行 `node /tmp/rztest/test_x.js`；file:// 下必须用 defineProperty mock localStorage/sessionStorage 并注入 `rz_login_user/rz_login_pwd`。主要用例：`test_scope/hqmenu/hqprod/integration/ai/boards/map/mappopup/aftersales/hqunified/hqupload/subjects/stores/hqmt/hqjdcreate/prodstock/prodprice/ops.js`。`test_ops.js`（17 项）验证运营管理菜单顺序、权限、两个页面、筛选/详情/审核。
- 线上固定链接：https://runze-xinxuan-admin.app.workbuddy.host/?sharecode=DX7UNA635U ，资源必须带 sharecode；覆盖部署用 `workbuddy_sites_deploy`，域名前缀 `runze-xinxuan-admin`。2026-11-27 已发布 v2.9.8；本地 v2.10.2（含运营管理菜单、v2.9.9 改动与申请列表字段调整/列错位修复）未发布。
