/* ============================================================
 * 润泽心选 · 运营后台 真实数据（由 tools/sync_data.js 自动生成）
 * 数据来源：爱家生产库 rz_ts_core + 心选生产库 rzstar_ts_core
 * 同步时间：2026-11-12 15:19
 * 口径说明：
 *   - 商品/订单/售后/门店/趋势/热力/渠道/品类/售后原因/授权/推送日志：真实库数据
 *   - 敏感信息已脱敏（姓名、手机号、地址）
 *   - 竞品分析（voiceShare/voiceTrend/compMoves/bench）与漏斗前三层：
 *     无库表来源，为策略估算值，字段已标注 est/估算
 * ============================================================ */
(function () {
  'use strict';
  window.DB = {
  "now": "2026-11-12T07:19:53.640Z",
  "syncAt": "2026-11-12 15:19",
  "channels": [
    "门店点单",
    "爱家中台",
    "门店POS",
    "微信小程序"
  ],
  "stores": [
    {
      "id": "S001",
      "dbId": "be862fd644f742339f9c8eac5046c5c7",
      "name": "水达达订水平台",
      "city": "上海市",
      "region": "杨浦区",
      "level": "旗舰门店",
      "manager": "小**",
      "openDate": "2025-01-24",
      "status": "营业中",
      "sqm": 77,
      "phone": "156****1135",
      "gmv": 2656043,
      "orders": 920,
      "aov": 2887,
      "uvs": 19320,
      "conversion": 22.5,
      "repeat": 23,
      "mom": -32.1,
      "target": 2855960,
      "staff": 5,
      "address": "上海市杨浦区 上海市杨浦区长海路街道市光路51号",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S002",
      "dbId": "d94b67fbfd9d4454a3496b0fc5c7b732",
      "name": "水儿国补货",
      "city": "上海市",
      "region": "嘉定区",
      "level": "旗舰门店",
      "manager": "秦**",
      "openDate": "2026-08-01",
      "status": "营业中",
      "sqm": 113,
      "phone": "155****6878",
      "gmv": 559836,
      "orders": 221,
      "aov": 2533,
      "uvs": 5967,
      "conversion": 52,
      "repeat": 32,
      "mom": -18.6,
      "target": 486814,
      "staff": 14,
      "address": "上海市嘉定区  政府",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S003",
      "dbId": "ef3ff109f1c0464c9a618f3161f0feea",
      "name": "旺店通订单默认接单门店（勿动）",
      "city": "长沙市",
      "region": "长沙县",
      "level": "标准门店",
      "manager": "店长",
      "openDate": "2025-05-30",
      "status": "营业中",
      "sqm": 124,
      "phone": "—",
      "gmv": 305335,
      "orders": 5390,
      "aov": 57,
      "uvs": 123970,
      "conversion": 37.7,
      "repeat": 24,
      "mom": -67.9,
      "target": 260970,
      "staff": 6,
      "address": "长沙市长沙县 人民政府",
      "refund30": 0,
      "openTime": " ",
      "closeTime": "21:00"
    },
    {
      "id": "S004",
      "dbId": "a87f860fcc9b40d38af2bbf711a4e31a",
      "name": "玫瑰淼达（百花村站）",
      "city": "西安市",
      "region": "未央区",
      "level": "社区门店",
      "manager": "陈**",
      "openDate": "2025-08-04",
      "status": "营业中",
      "sqm": 78,
      "phone": "192****3281",
      "gmv": 35637,
      "orders": 934,
      "aov": 38,
      "uvs": 30822,
      "conversion": 54.1,
      "repeat": 23,
      "mom": -0.1,
      "target": 40042,
      "staff": 5,
      "address": "西安市未央区 西安市未央区太华路百花园小区4号楼底",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S005",
      "dbId": "6aacf4af08834cf8b7d9ef6adc91ac6b",
      "name": "广渠路店",
      "city": "北京市",
      "region": "朝阳区",
      "level": "社区门店",
      "manager": " **",
      "openDate": "2026-06-15",
      "status": "营业中",
      "sqm": 207,
      "phone": "133****5079",
      "gmv": 22849,
      "orders": 628,
      "aov": 36,
      "uvs": 18212,
      "conversion": 22.9,
      "repeat": 23,
      "mom": -57.3,
      "target": 20772,
      "staff": 5,
      "address": "北京市朝阳区 北京市朝阳区广渠路21号8号楼1层8",
      "refund30": 31.9,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S006",
      "dbId": "d6f092e03b9a4c90b0c1446dee44f6d3",
      "name": "银川荒漠甘泉门店",
      "city": "银川市",
      "region": "兴庆区",
      "level": "社区门店",
      "manager": "夏**",
      "openDate": "2025-08-25",
      "status": "营业中",
      "sqm": 140,
      "phone": "188****9721",
      "gmv": 19721,
      "orders": 495,
      "aov": 40,
      "uvs": 12375,
      "conversion": 22.5,
      "repeat": 23,
      "mom": -5.5,
      "target": 19526,
      "staff": 5,
      "address": "银川市兴庆区 凤凰北街街道新民巷19号",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S007",
      "dbId": "876d945685fe4235b014431eea739c38",
      "name": "杨润峰（天峰水站）",
      "city": "苏州市",
      "region": "昆山市",
      "level": "社区门店",
      "manager": "润**",
      "openDate": "2025-02-15",
      "status": "营业中",
      "sqm": 95,
      "phone": "150****1725",
      "gmv": 18354,
      "orders": 492,
      "aov": 37,
      "uvs": 8856,
      "conversion": 38.3,
      "repeat": 27,
      "mom": -10.1,
      "target": 18922,
      "staff": 9,
      "address": "苏州市昆山市 江苏省苏州市昆山市玉山镇月盛花园萧林",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S008",
      "dbId": "766ff4597007472eb909c8d21832b340",
      "name": "三林城供水站",
      "city": "上海市",
      "region": "浦东新区",
      "level": "社区门店",
      "manager": "袁**",
      "openDate": "2025-01-24",
      "status": "营业中",
      "sqm": 105,
      "phone": "176****8322",
      "gmv": 14218,
      "orders": 414,
      "aov": 34,
      "uvs": 12834,
      "conversion": 33,
      "repeat": 22,
      "mom": 3.7,
      "target": 16533,
      "staff": 4,
      "address": "上海市浦东新区 上海市浦东新区尚博路189",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S009",
      "dbId": "90511e49e03445e1b56d7165752e4b2b",
      "name": "南昌桌康食品有限公司",
      "city": "南昌市",
      "region": "南昌县",
      "level": "社区门店",
      "manager": "李**",
      "openDate": "2025-02-15",
      "status": "营业中",
      "sqm": 69,
      "phone": "180****1598",
      "gmv": 13796,
      "orders": 357,
      "aov": 39,
      "uvs": 11424,
      "conversion": 37.1,
      "repeat": 30,
      "mom": -72.8,
      "target": 12429,
      "staff": 12,
      "address": "南昌市南昌县 江西省南昌市南昌县东新乡象湖五路大洲",
      "refund30": 20.9,
      "openTime": " ~~~~~",
      "closeTime": "21:00"
    },
    {
      "id": "S010",
      "dbId": "b68148b1ef1e4bde8923047b25f43389",
      "name": "金开物业润泽心选旗舰店",
      "city": "杭州市",
      "region": "萧山区",
      "level": "社区门店",
      "manager": "王**",
      "openDate": "2026-03-20",
      "status": "营业中",
      "sqm": 133,
      "phone": "155****6719",
      "gmv": 11698,
      "orders": 293,
      "aov": 40,
      "uvs": 8204,
      "conversion": 37.2,
      "repeat": 33,
      "mom": 7.2,
      "target": 10539,
      "staff": 15,
      "address": "杭州市萧山区 浙江省杭州市萧山区宁围街道钱潮二路 ",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S011",
      "dbId": "40b104d3eea14f498138202e72c82f68",
      "name": "太原市小店区多喝水食品饮料经营部",
      "city": "太原市",
      "region": "小店区",
      "level": "社区门店",
      "manager": "郑**",
      "openDate": "2025-10-20",
      "status": "营业中",
      "sqm": 92,
      "phone": "158****8687",
      "gmv": 10649,
      "orders": 262,
      "aov": 41,
      "uvs": 5502,
      "conversion": 37.3,
      "repeat": 23,
      "mom": -7.9,
      "target": 9260,
      "staff": 5,
      "address": "太原市小店区 山西省太原市小店区学府街道大马新村1",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    },
    {
      "id": "S012",
      "dbId": "7b052983e8074f11b685637a13f61c54",
      "name": "樱花街店 ",
      "city": "长春市",
      "region": "南关区",
      "level": "社区门店",
      "manager": "王**",
      "openDate": "2026-09-20",
      "status": "营业中",
      "sqm": 199,
      "phone": "139****8839",
      "gmv": 10053,
      "orders": 205,
      "aov": 49,
      "uvs": 7585,
      "conversion": 50.8,
      "repeat": 28,
      "mom": 3.7,
      "target": 9057,
      "staff": 10,
      "address": "长春市南关区 净月开发区净月分团67号地樱花街号宏",
      "refund30": 0,
      "openTime": "09:00",
      "closeTime": "21:00"
    }
  ],
  "products": [
    {
      "id": "P1001",
      "dbId": "9cd11f97060c4b6ca91ac5b1c5639474",
      "name": "百岁山饮用天然矿泉水570ml*24瓶",
      "category": "水站补货专用商品",
      "price": 45,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000742",
      "stock": 800,
      "stockTracked": false,
      "safety": 160,
      "sales30": 3213,
      "status": "在售",
      "stores": 10,
      "updated": "2026-08-19 15:00",
      "gmv30": 3209787
    },
    {
      "id": "P1002",
      "dbId": "477908fa77354f5a9d1fc4183a3db903",
      "name": "景田矿泉水15L*1桶（一次性桶）",
      "category": "水站补货专用商品",
      "price": 14,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000749",
      "stock": 816,
      "stockTracked": false,
      "safety": 163,
      "sales30": 2659,
      "status": "在售",
      "stores": 3,
      "updated": "2026-08-19 15:25",
      "gmv30": 2656341
    },
    {
      "id": "P1003",
      "dbId": "3d0030cdde0f4dca84ea32d3eb8e8849",
      "name": "百岁山饮用天然矿泉水348ml*24瓶",
      "category": "水站补货专用商品",
      "price": 30,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000720",
      "stock": 264,
      "stockTracked": false,
      "safety": 53,
      "sales30": 2271,
      "status": "在售",
      "stores": 5,
      "updated": "2026-08-19 14:34",
      "gmv30": 2268729
    },
    {
      "id": "P1004",
      "dbId": "c640ef9dc439469b81daa9aaa1c969f2",
      "name": "娃哈哈纯净水(塑膜）5.5*4桶",
      "category": "水站补货专用商品",
      "price": 32,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000716",
      "stock": 642,
      "stockTracked": false,
      "safety": 128,
      "sales30": 1860,
      "status": "在售",
      "stores": 6,
      "updated": "2026-08-19 14:27",
      "gmv30": 1858140
    },
    {
      "id": "P1005",
      "dbId": "2303bc27ea4c4f84a7649e24bdb6f0ac",
      "name": "百岁山矿泉水箱装1.5L*12瓶",
      "category": "水站补货专用商品",
      "price": 45,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000745",
      "stock": 499,
      "stockTracked": false,
      "safety": 100,
      "sales30": 1479,
      "status": "在售",
      "stores": 9,
      "updated": "2026-08-19 15:01",
      "gmv30": 1477521
    },
    {
      "id": "P1006",
      "dbId": "98f3a0a272554254926bb02d747d7ba5",
      "name": "农夫山泉天然水19L*1桶（一次性）",
      "category": "水站补货专用商品",
      "price": 25,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000719",
      "stock": 318,
      "stockTracked": false,
      "safety": 64,
      "sales30": 1346,
      "status": "在售",
      "stores": 10,
      "updated": "2026-08-19 14:32",
      "gmv30": 1344654
    },
    {
      "id": "P1007",
      "dbId": "28c3d5c84da44fc483c672461d8406e5",
      "name": "娃哈哈饮用纯净水596ml*24瓶",
      "category": "水站补货专用商品",
      "price": 28,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000731",
      "stock": 754,
      "stockTracked": false,
      "safety": 151,
      "sales30": 1290,
      "status": "在售",
      "stores": 12,
      "updated": "2026-08-19 14:47",
      "gmv30": 1288710
    },
    {
      "id": "P1008",
      "dbId": "7a5d7e1302ad4bb7a3643caa520b4389",
      "name": "娃哈哈5.5L*4桶（纸箱）",
      "category": "水站补货专用商品",
      "price": 28,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000752",
      "stock": 422,
      "stockTracked": false,
      "safety": 84,
      "sales30": 110,
      "status": "在售",
      "stores": 8,
      "updated": "2026-10-08 14:49",
      "gmv30": 1099890
    },
    {
      "id": "P1009",
      "dbId": "c2f0fd0e44a143439d3700e0ab67c58d",
      "name": "千岛灵品桶装水17升",
      "category": "水站补货专用商品",
      "price": 12,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000750",
      "stock": 362,
      "stockTracked": false,
      "safety": 72,
      "sales30": 1035,
      "status": "在售",
      "stores": 8,
      "updated": "2026-08-21 10:51",
      "gmv30": 1033965
    },
    {
      "id": "P1010",
      "dbId": "7fd18c7b30974ba2b929e920eb88e050",
      "name": "娃哈哈饮用纯净水15L*1桶 ",
      "category": "水站补货专用商品",
      "price": 22,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000727",
      "stock": 543,
      "stockTracked": false,
      "safety": 109,
      "sales30": 1006,
      "status": "在售",
      "stores": 3,
      "updated": "2026-08-19 14:43",
      "gmv30": 1004994
    },
    {
      "id": "P1011",
      "dbId": "4fbc3ec053f54721af5633993d738de4",
      "name": "百岁山天然矿泉水4.5L*2桶",
      "category": "水站补货专用商品",
      "price": 38,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000747",
      "stock": 181,
      "stockTracked": false,
      "safety": 36,
      "sales30": 896,
      "status": "在售",
      "stores": 5,
      "updated": "2026-08-20 17:30",
      "gmv30": 895104
    },
    {
      "id": "P1012",
      "dbId": "36539f40809c4e1baf1503a3ece90982",
      "name": "百岁山570ml*24瓶",
      "category": "水达达商品",
      "price": 45,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000786",
      "stock": 729,
      "stockTracked": false,
      "safety": 146,
      "sales30": 17462,
      "status": "在售",
      "stores": 3,
      "updated": "2026-08-25 20:20",
      "gmv30": 785790
    },
    {
      "id": "P1013",
      "dbId": "09b747ebfe094c5b8d1c0be5047af6be",
      "name": "农夫山泉天然水塑包5L*4桶",
      "category": "水站补货专用商品",
      "price": 32,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000724",
      "stock": 603,
      "stockTracked": false,
      "safety": 121,
      "sales30": 684,
      "status": "在售",
      "stores": 7,
      "updated": "2026-08-19 14:37",
      "gmv30": 683316
    },
    {
      "id": "P1014",
      "dbId": "1105ec84f06a46948351c09e87d515e2",
      "name": "景田纯净水16.8L*1桶（循环桶）",
      "category": "水站补货专用商品",
      "price": 28,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000746",
      "stock": 852,
      "stockTracked": false,
      "safety": 170,
      "sales30": 672,
      "status": "在售",
      "stores": 4,
      "updated": "2026-08-20 17:31",
      "gmv30": 671328
    },
    {
      "id": "P1015",
      "dbId": "8107fde2169f4177b2458695a35979a4",
      "name": "景田饮用天然泉水4.6L*4桶",
      "category": "水站补货专用商品",
      "price": 40,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000824",
      "stock": 476,
      "stockTracked": false,
      "safety": 95,
      "sales30": 556,
      "status": "在售",
      "stores": 4,
      "updated": "2026-09-20 10:25",
      "gmv30": 555444
    },
    {
      "id": "P1016",
      "dbId": "0d2515f6ccf24cb99381ec317a733f9d",
      "name": "娃哈哈饮用纯净水5.5L*4桶 整箱桶装水",
      "category": "品牌分类",
      "price": 34.9,
      "cost": 0,
      "icon": "",
      "sku": "SP000018",
      "stock": 662,
      "stockTracked": false,
      "safety": 132,
      "sales30": 10982,
      "status": "在售",
      "stores": 4,
      "updated": "2026-07-04 14:04",
      "gmv30": 515055.8
    },
    {
      "id": "P1017",
      "dbId": "1e7138e67d77410d80f721780848773e",
      "name": "百岁山348ml*24瓶",
      "category": "水达达商品",
      "price": 30,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000785",
      "stock": 449,
      "stockTracked": false,
      "safety": 90,
      "sales30": 16561,
      "status": "在售",
      "stores": 1,
      "updated": "2026-08-25 20:20",
      "gmv30": 496830
    },
    {
      "id": "P1018",
      "dbId": "a4e6664ecc1e45499691a17634687146",
      "name": "娃哈哈纯净水19L 循环桶 ",
      "category": "水站补货专用商品",
      "price": 15,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000732",
      "stock": 163,
      "stockTracked": false,
      "safety": 33,
      "sales30": 475,
      "status": "在售",
      "stores": 12,
      "updated": "2026-08-19 14:48",
      "gmv30": 474525
    },
    {
      "id": "P1019",
      "dbId": "e0c313c593ba40a38caed2df818bd81e",
      "name": " 百岁山1.5L*12瓶箱装",
      "category": "水达达商品",
      "price": 47,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000802",
      "stock": 152,
      "stockTracked": false,
      "safety": 30,
      "sales30": 9820,
      "status": "在售",
      "stores": 2,
      "updated": "2026-08-25 20:15",
      "gmv30": 461540
    },
    {
      "id": "P1020",
      "dbId": "3aae6e5c57a64450963d6348b32b2fac",
      "name": "景田饮用纯净水 1.5L*12瓶 整箱装",
      "category": "水站补货专用商品",
      "price": 33.9,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000721",
      "stock": 165,
      "stockTracked": false,
      "safety": 33,
      "sales30": 456,
      "status": "在售",
      "stores": 3,
      "updated": "2026-08-19 14:36",
      "gmv30": 455544
    },
    {
      "id": "P1021",
      "dbId": "22b500e804f04244a6f7cbac6e30438b",
      "name": "百岁山天然矿泉水1L*15瓶 整箱饮用水大瓶",
      "category": "水站补货专用商品",
      "price": 51,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000714",
      "stock": 253,
      "stockTracked": false,
      "safety": 51,
      "sales30": 450,
      "status": "在售",
      "stores": 6,
      "updated": "2026-08-20 09:55",
      "gmv30": 449550
    },
    {
      "id": "P1022",
      "dbId": "1b2b870437c741d4b342b146d5419c84",
      "name": "农夫山泉饮用水饮用天然水12.9L*1桶",
      "category": "水站补货专用商品",
      "price": 22,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000730",
      "stock": 687,
      "stockTracked": false,
      "safety": 137,
      "sales30": 440,
      "status": "在售",
      "stores": 11,
      "updated": "2026-08-19 14:46",
      "gmv30": 439560
    },
    {
      "id": "P1023",
      "dbId": "2fceb1d9ae884fd2b17ba664ab5d320f",
      "name": "农夫山泉天然饮用水19L*1桶循环桶（无空桶需付押金）",
      "category": "水站补货专用商品",
      "price": 22,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000717",
      "stock": 357,
      "stockTracked": false,
      "safety": 71,
      "sales30": 424,
      "status": "在售",
      "stores": 4,
      "updated": "2026-08-19 14:31",
      "gmv30": 423576
    },
    {
      "id": "P1024",
      "dbId": "0b297bc30b854a6fa8affae1c95e6c0b",
      "name": "景田饮用纯净水560ml*24瓶",
      "category": "水站补货专用商品",
      "price": 26,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000744",
      "stock": 697,
      "stockTracked": false,
      "safety": 139,
      "sales30": 410,
      "status": "在售",
      "stores": 4,
      "updated": "2026-08-19 15:01",
      "gmv30": 409590
    },
    {
      "id": "P1025",
      "dbId": "7744638db81e4e29a8cbee95b8b5aa61",
      "name": "景田15L*1桶",
      "category": "水达达商品",
      "price": 22,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000796",
      "stock": 333,
      "stockTracked": false,
      "safety": 67,
      "sales30": 17299,
      "status": "在售",
      "stores": 5,
      "updated": "2026-08-25 20:18",
      "gmv30": 380578
    },
    {
      "id": "P1026",
      "dbId": "a638c332af88449eb5447d27bc526fa1",
      "name": "娃哈哈纯净水箱装1.5L*12瓶",
      "category": "水站补货专用商品",
      "price": 30,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000715",
      "stock": 694,
      "stockTracked": false,
      "safety": 139,
      "sales30": 350,
      "status": "在售",
      "stores": 5,
      "updated": "2026-08-19 14:21",
      "gmv30": 349650
    },
    {
      "id": "P1027",
      "dbId": "d9c7c3aea8dd45fb95386b3fb4c4c0a6",
      "name": "娃哈哈纯净水箱装350ml*24瓶",
      "category": "水站补货专用商品",
      "price": 28,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000741",
      "stock": 283,
      "stockTracked": false,
      "safety": 57,
      "sales30": 348,
      "status": "在售",
      "stores": 8,
      "updated": "2026-08-19 15:00",
      "gmv30": 347652
    },
    {
      "id": "P1028",
      "dbId": "b814498912fd4cf696601b9b913b3360",
      "name": "怡宝纯净水1.55L*12瓶",
      "category": "水站补货专用商品",
      "price": 32,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000740",
      "stock": 248,
      "stockTracked": false,
      "safety": 50,
      "sales30": 313,
      "status": "在售",
      "stores": 5,
      "updated": "2026-08-19 14:59",
      "gmv30": 312687
    },
    {
      "id": "P1029",
      "dbId": "6d8a513f36ac4ff4bb654026fd106f96",
      "name": "怡宝纯净水6L*3桶",
      "category": "水站补货专用商品",
      "price": 32,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000737",
      "stock": 299,
      "stockTracked": false,
      "safety": 60,
      "sales30": 310,
      "status": "在售",
      "stores": 10,
      "updated": "2026-08-19 14:57",
      "gmv30": 309690
    },
    {
      "id": "P1030",
      "dbId": "a1bfff4524944171a6aa36015b6520cb",
      "name": "爱家默认商品",
      "category": "一级分类",
      "price": 20,
      "cost": 0,
      "icon": "",
      "sku": "AJMRO00000001",
      "stock": 823,
      "stockTracked": false,
      "safety": 165,
      "sales30": 7091,
      "status": "下架",
      "stores": 5,
      "updated": "2025-05-30 21:35",
      "gmv30": 306134.2
    },
    {
      "id": "P1031",
      "dbId": "27a319d1b61846c7aabba630f02b0a4a",
      "name": "娃哈哈5.5*4桶(塑膜）",
      "category": "水达达商品",
      "price": 32,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000790",
      "stock": 181,
      "stockTracked": false,
      "safety": 36,
      "sales30": 8643,
      "status": "在售",
      "stores": 7,
      "updated": "2026-08-25 20:19",
      "gmv30": 276576
    },
    {
      "id": "P1032",
      "dbId": "39ab0b6dda1e42b389f74ed9621809c3",
      "name": "百岁山4.5L*2桶",
      "category": "水达达商品",
      "price": 38,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000789",
      "stock": 387,
      "stockTracked": false,
      "safety": 77,
      "sales30": 6705,
      "status": "在售",
      "stores": 3,
      "updated": "2026-08-25 20:20",
      "gmv30": 254790
    },
    {
      "id": "P1033",
      "dbId": "6a48938df7b04e2f97daa5b4309646c5",
      "name": "农夫山泉天然水箱装1.5L*12瓶",
      "category": "水站补货专用商品",
      "price": 39,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000734",
      "stock": 299,
      "stockTracked": false,
      "safety": 60,
      "sales30": 254,
      "status": "在售",
      "stores": 10,
      "updated": "2026-08-19 14:50",
      "gmv30": 253746
    },
    {
      "id": "P1034",
      "dbId": "0a6fcdc0dbf24564b9d16b7ecb147777",
      "name": "农夫山泉天然水380ml*24瓶",
      "category": "水站补货专用商品",
      "price": 30,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000728",
      "stock": 867,
      "stockTracked": false,
      "safety": 173,
      "sales30": 247,
      "status": "在售",
      "stores": 12,
      "updated": "2026-08-19 16:13",
      "gmv30": 246753
    },
    {
      "id": "P1035",
      "dbId": "ce40883b9a93453ea22c8b3a895ef3b8",
      "name": "怡宝纯净水555ml*24瓶",
      "category": "水站补货专用商品",
      "price": 34,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000735",
      "stock": 763,
      "stockTracked": false,
      "safety": 153,
      "sales30": 238,
      "status": "在售",
      "stores": 2,
      "updated": "2026-08-19 14:54",
      "gmv30": 237762
    },
    {
      "id": "P1036",
      "dbId": "805ffd5db283458290569004c9a51f4d",
      "name": "怡宝纯净水350ml*24瓶",
      "category": "水站补货专用商品",
      "price": 30,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000736",
      "stock": 620,
      "stockTracked": false,
      "safety": 124,
      "sales30": 186,
      "status": "在售",
      "stores": 4,
      "updated": "2026-08-19 14:56",
      "gmv30": 185814
    },
    {
      "id": "P1037",
      "dbId": "0396fd465203447280e8ba2be1b38bca",
      "name": "怡宝纯净水1.55L*12瓶",
      "category": "通用商品分类",
      "price": 35,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000360",
      "stock": 487,
      "stockTracked": false,
      "safety": 97,
      "sales30": 0,
      "status": "在售",
      "stores": 4,
      "updated": "2026-05-02 13:04",
      "gmv30": 0
    },
    {
      "id": "P1038",
      "dbId": "0598f4882ab34e6c9d6ab9158859f6a0",
      "name": "品牌桶装水循环桶16.8L*1桶（测试katie）",
      "category": "本地水",
      "price": 13,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000241",
      "stock": 635,
      "stockTracked": false,
      "safety": 127,
      "sales30": 0,
      "status": "下架",
      "stores": 4,
      "updated": "2025-12-01 15:17",
      "gmv30": 0
    },
    {
      "id": "P1039",
      "dbId": "08af498624a34744b032480dbe25b930",
      "name": "【3月】纯甄巴氏杀菌热处理草莓口味风味酸牛乳利乐钻200g×10包",
      "category": "重物",
      "price": 39.9,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000327",
      "stock": 403,
      "stockTracked": false,
      "safety": 81,
      "sales30": 0,
      "status": "下架",
      "stores": 12,
      "updated": "2026-04-14 17:45",
      "gmv30": 0
    },
    {
      "id": "P1040",
      "dbId": "09d689226b724c8d965f5b46e45a53a9",
      "name": "【电子水票10张】雀巢优活饮用纯净水 19L",
      "category": "水达达商品",
      "price": 240,
      "cost": 0,
      "icon": "",
      "sku": "RZSP000296",
      "stock": 255,
      "stockTracked": false,
      "safety": 51,
      "sales30": 0,
      "status": "在售",
      "stores": 10,
      "updated": "2026-03-05 16:48",
      "gmv30": 0
    }
  ],
  "orders": [
    {
      "no": "9BF0010898660609",
      "dbId": "adeb34f79e0449728567bdd66df4402c",
      "time": "2026-11-12 15:19",
      "storeId": "",
      "store": "吴淞",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 54.8,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶*2箱（箱装/塑包随机） 非矿泉水 官方正品 口感怡人 ",
          "icon": "",
          "sku": "SP000099",
          "qty": 1,
          "price": 86
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市宝山区上海市宝山区友谊路1500号市场内15幢102",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0010896410608",
      "dbId": "77f6f871810f4a2bb47b58b78462ea0d",
      "time": "2026-11-12 15:18",
      "storeId": "",
      "store": "吴淞",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 67.8,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 2,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市宝山区上海市宝山区友谊路1500号市场内15幢102",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0038082431680",
      "dbId": "2f6884a899c941fdaf229e30218df984",
      "time": "2026-11-12 15:17",
      "storeId": "S005",
      "store": "广渠路店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 30.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "北京市北京市朝阳区北京市朝阳区广渠路21号8号楼1层8-01号02室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH00654812166",
      "dbId": "d3d72deb65d449eb9bdda929074ead66",
      "time": "2026-11-12 15:15",
      "storeId": "S008",
      "store": "三林城供水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市浦东新区上海市浦东新区尚博路189",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HD0004332530073",
      "dbId": "a7a345be15894ef68c974dae43f16b6b",
      "time": "2026-11-12 15:15",
      "storeId": "",
      "store": "民丰店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 57.8,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 2,
          "price": 36
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江苏省无锡市梁溪区民丰公寓10-11号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0038086041679",
      "dbId": "bf5246d1467b46e7bfe9fc62bd952a60",
      "time": "2026-11-12 15:14",
      "storeId": "S005",
      "store": "广渠路店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 29.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "北京市北京市朝阳区北京市朝阳区广渠路21号8号楼1层8-01号02室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0038107250080",
      "dbId": "6f53a33b770d44878cd728f1f2e4cfe1",
      "time": "2026-11-12 15:14",
      "storeId": "",
      "store": "润家水店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 94.5,
      "items": [
        {
          "name": "【免爬楼费】娃哈哈纯净水循环桶19L/18.9L/16.8L（不同地区规格不同）*1桶 空桶押金30元（重庆40元）/个",
          "icon": "",
          "sku": "RZSP00082101",
          "qty": 5,
          "price": 35
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山东省烟台市福山区中建悦海和园17号楼115号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0018823470299",
      "dbId": "8adaeb7fef0d492ba2fc357febb90e28",
      "time": "2026-11-12 15:12",
      "storeId": "",
      "store": "杭州萧山绿润食品店",
      "channel": "微信小程序",
      "customer": "匿名",
      "phone": "—",
      "amount": 21.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水一次性桶15L/14.8L/12L（不同地区不同规格 随机发）*1桶",
          "icon": "",
          "sku": "RZSP00082001",
          "qty": 1,
          "price": 35
        }
      ],
      "status": "待发货",
      "payStatus": "未支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省杭州市萧山区新塘街道西许村圩",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0013067020701",
      "dbId": "6d86abfdcdfd4ceaae4e7961efbe7477",
      "time": "2026-11-12 15:10",
      "storeId": "",
      "store": " 杭州燎缘商贸",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省杭州市滨江区西兴街道楚天路299号2幢5楼508室",
      "logistics": "—",
      "remark": "送到门口就行",
      "refundAmount": 0
    },
    {
      "no": "9BF0044333690348",
      "dbId": "f5c6531ab1b94176af76c9bd1b35db71",
      "time": "2026-11-12 15:09",
      "storeId": "S012",
      "store": "樱花街店 ",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "吉林省长春市南关区净月开发区净月分团67号地樱花街号宏达小区111室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9JSSZ00218704870",
      "dbId": "4ffea25bb6f24338a13c5de266f8e27b",
      "time": "2026-11-12 15:08",
      "storeId": "S007",
      "store": "杨润峰（天峰水站）",
      "channel": "微信小程序",
      "customer": "匿名",
      "phone": "—",
      "amount": 29.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "待发货",
      "payStatus": "未支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江苏省苏州市昆山市江苏省苏州市昆山市玉山镇月盛花园萧林新村",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9GDHZ00017771512",
      "dbId": "8d2663098c074f8b86a93bb4cab08e2a",
      "time": "2026-11-12 15:06",
      "storeId": "",
      "store": "岭南缘水超市（惠城江北）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "广东省惠州市惠城区广东省惠州市惠城区江北街道四组97号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0022998510413",
      "dbId": "4df0a2fc5fc94ef3a35cdfcc19d85f58",
      "time": "2026-11-12 15:04",
      "storeId": "",
      "store": "润泽心选 廿三里店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省金华市义乌市廿三里街道通宝北区一幢4号1楼",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0041250080502",
      "dbId": "d7bda00dfc3740de9ea3fd3e47690cab",
      "time": "2026-11-12 15:01",
      "storeId": "S002",
      "store": "水儿国补货",
      "channel": "门店点单",
      "customer": "水**",
      "phone": "192****1693",
      "amount": 255,
      "items": [
        {
          "name": "农夫山泉天然水19L*1桶（一次性）",
          "icon": "",
          "sku": "RZSP00071901",
          "qty": 15,
          "price": 999
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "购物卡支付",
      "receiver": "水**",
      "address": "上海市上海市嘉定区 政府",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9JSSZ00213154869",
      "dbId": "8ef0633d9d4a4def862eb579f8371f68",
      "time": "2026-11-12 14:58",
      "storeId": "S007",
      "store": "杨润峰（天峰水站）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 66,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶*2件（塑膜） 泡茶冲奶粉 官方正品",
          "icon": "",
          "sku": "SP000106",
          "qty": 1,
          "price": 89.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江苏省苏州市昆山市江苏省苏州市昆山市玉山镇月盛花园萧林新村",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HX0004292071906",
      "dbId": "709f363827af4bfe9e4f36b1ef08c485",
      "time": "2026-11-12 14:57",
      "storeId": "",
      "store": "仪凤街店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 33.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "四川省南充市顺庆区仪凤街249号门市",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HN0007743230663",
      "dbId": "eb642efb39284f6cbca511642e180b7f",
      "time": "2026-11-12 14:54",
      "storeId": "",
      "store": "水之珠-总店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "湖南省长沙市长沙县湖南省长沙市长沙县特立东路松雅小区西区",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0014935120651",
      "dbId": "d9bd6a303f45407aa5e4e8de26c6c9c5",
      "time": "2026-11-12 14:54",
      "storeId": "",
      "store": "泥城配送站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 23.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水一次性桶15L/14.8L/12L（不同地区不同规格 随机发）*1桶",
          "icon": "",
          "sku": "RZSP00082001",
          "qty": 1,
          "price": 35
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市浦东新区彩云路50弄",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0041988080091",
      "dbId": "140343ba116746de89f1753ed29f4394",
      "time": "2026-11-12 14:53",
      "storeId": "",
      "store": "幸福社区店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 54.8,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶*2箱（箱装/塑包随机） 非矿泉水 官方正品 口感怡人 ",
          "icon": "",
          "sku": "SP000099",
          "qty": 1,
          "price": 86
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "四川省成都市都江堰市四川省成都市都江堰市幸福镇翔凤2巷34号12栋1层8号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0037161710554",
      "dbId": "6d3d647132164c5b9e0db68fd6fb63e8",
      "time": "2026-11-12 14:51",
      "storeId": "",
      "store": "望岳店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 13.6,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水（循环桶）16.8L*1桶  空桶需押金30元（重庆40元）/个 ",
          "icon": "",
          "sku": "RZSP00030601",
          "qty": 1,
          "price": 21
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "湖南省长沙市岳麓区长沙市岳麓区望岳街道府后路社区道坡安置小区A13栋4单元102",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0009494511087",
      "dbId": "b6a50b5f1d5140cb9edf4444bf0e1a26",
      "time": "2026-11-12 14:49",
      "storeId": "",
      "store": "润泽心选超级水站（淄博市店）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山东省淄博市张店区山东省淄博市淄博经济开发区傅家镇华福大道 中国邮政傅家邮电支局",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0044249340314",
      "dbId": "81fb6b8111794be58f9935f97093bf20",
      "time": "2026-11-12 14:48",
      "storeId": "",
      "store": "润泽心选兴港店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 13.6,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水（循环桶）16.8L*1桶  空桶需押金30元（重庆40元）/个 ",
          "icon": "",
          "sku": "RZSP00030601",
          "qty": 1,
          "price": 21
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省金华市义乌市义乌市福田街道兴港小区105幢1单元一楼",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0042827930136",
      "dbId": "9bea9f374f1d466990de681fe8c7ed93",
      "time": "2026-11-12 14:47",
      "storeId": "",
      "store": "龙溪店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  特惠福利】娃哈哈饮用纯净水5.5L*4桶（塑膜）  非矿泉水（限购1单） 抖音团购 送货上门 免爬楼费",
          "icon": "",
          "sku": "RZSP00029801",
          "qty": 1,
          "price": 38.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "重庆市重庆市渝北区重庆市渝北区龙溪街道红锦大道500号旭日凤凰城1幢1-6",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HD0007770360136",
      "dbId": "c0b6eea5b0ef41a5bd095ccc51a93321",
      "time": "2026-11-12 14:46",
      "storeId": "",
      "store": "永康东城店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 102.7,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 3,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省金华市永康市园溪路157号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9rzxx0001346224240",
      "dbId": "f9454dfb70144b97ae5edf73f440edeb",
      "time": "2026-11-12 14:43",
      "storeId": "S003",
      "store": "旺店通订单默认接单门店（勿动）",
      "channel": "门店POS",
      "customer": "匿名",
      "phone": "—",
      "amount": 738,
      "items": [
        {
          "name": "爱家默认商品",
          "icon": "",
          "sku": "AJMRO00000001",
          "qty": 10,
          "price": 83.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "现金支付",
      "receiver": "顾客",
      "address": "湖南省长沙市长沙县人民政府",
      "logistics": "吉时达物流 MJ0600035524885",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0021200690425",
      "dbId": "fc287ded283b4c3a979023df7dcbf293",
      "time": "2026-11-12 14:43",
      "storeId": "",
      "store": "百应达（茶园店）",
      "channel": "微信小程序",
      "customer": "匿名",
      "phone": "—",
      "amount": 100,
      "items": [
        {
          "name": "【水票 】农夫山泉天然水19L（一次性桶）*1桶*4张   可预约配送  预约几桶送几桶",
          "icon": "",
          "sku": "RZSP00080401",
          "qty": 4,
          "price": 36
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "重庆市重庆市南岸区重庆市南岸区长生桥镇创智路315号负1-3",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0042856650289",
      "dbId": "302b0bd7442c40128cc0041e3cdd6ef6",
      "time": "2026-11-12 14:40",
      "storeId": "",
      "store": "稠城街道店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 18.8,
      "items": [
        {
          "name": "【送水上门  免爬楼费】景田饮用天然泉水 循环桶16.8L*1桶   无空桶  需付桶押金30元/个",
          "icon": "",
          "sku": "RZSP00034901",
          "qty": 1,
          "price": 36.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省金华市义乌市浙江省金华市义乌市稠城街道赋城小区12幢202室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0043582520020",
      "dbId": "13f4309e75c94261a9f8f72e1c5151ff",
      "time": "2026-11-12 14:38",
      "storeId": "",
      "store": "站前西路店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 64,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶*2件（塑膜） 泡茶冲奶粉 官方正品",
          "icon": "",
          "sku": "SP000106",
          "qty": 1,
          "price": 89.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江西省南昌市西湖区站前西路小区32栋一楼车库",
      "logistics": "—",
      "remark": "站前西路古玩城滕黄楼2086",
      "refundAmount": 0
    },
    {
      "no": "9SH01088076137",
      "dbId": "1b3567862b784ebfb4e8e068af171911",
      "time": "2026-11-12 14:37",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "景**",
      "phone": "133****3660",
      "amount": 600,
      "items": [
        {
          "name": "百岁山4.5L*2桶",
          "icon": "",
          "sku": "RZSP00078901",
          "qty": 30,
          "price": 38
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "现金支付/纸质水票（货到付款）",
      "receiver": "景**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HD0004333170072",
      "dbId": "dd09e5380bf1496da87d57fa56f7b37d",
      "time": "2026-11-12 14:35",
      "storeId": "",
      "store": "民丰店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江苏省无锡市梁溪区民丰公寓10-11号",
      "logistics": "—",
      "remark": "24楼202室",
      "refundAmount": 0
    },
    {
      "no": "9BF0014555170187",
      "dbId": "3ba98aaa36e341eb81f5182088db05fa",
      "time": "2026-11-12 14:32",
      "storeId": "",
      "store": "景田大华站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 29.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "已发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市宝山区上海宝山区新沪路1168号E楼115室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0042282990342",
      "dbId": "335c2a105efe4871a3d127ab5f9f1f50",
      "time": "2026-11-12 14:31",
      "storeId": "",
      "store": "七星岗店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "重庆市重庆市渝中区重庆市渝中区七星岗街道火药局5号01-02",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9GDHZ00018251511",
      "dbId": "3299503dca5e4b8ea414c25dacd4b6e9",
      "time": "2026-11-12 14:25",
      "storeId": "",
      "store": "岭南缘水超市（惠城江北）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 27.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "广东省惠州市惠城区广东省惠州市惠城区江北街道四组97号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9GDHZ00017981510",
      "dbId": "e60ba3b1bfe341d386cd2565d92f339f",
      "time": "2026-11-12 14:24",
      "storeId": "",
      "store": "岭南缘水超市（惠城江北）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 27.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "广东省惠州市惠城区广东省惠州市惠城区江北街道四组97号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0042139060086",
      "dbId": "731fc0491b9e4552bc9436fb0350a4b6",
      "time": "2026-11-12 14:21",
      "storeId": "",
      "store": "永安街店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 30.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "河南省郑州市二七区河南省郑州市二七区永安街22号临街商铺附1号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HX00052254610298",
      "dbId": "4890b1c646974f42bfae467aeab22ef1",
      "time": "2026-11-12 14:19",
      "storeId": "S004",
      "store": "玫瑰淼达（百花村站）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "陕西省西安市未央区西安市未央区太华路百花园小区4号楼底商",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0009869772300",
      "dbId": "15ccd3f0f31341119896a790606d8377",
      "time": "2026-11-12 14:18",
      "storeId": "S011",
      "store": "太原市小店区多喝水食品饮料经营部",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山西省太原市小店区山西省太原市小店区学府街道大马新村16号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0039619690299",
      "dbId": "7f1ac7d480cf4b5db12a4941f7770858",
      "time": "2026-11-12 14:17",
      "storeId": "",
      "store": "赤岭路店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 13.6,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水（循环桶）16.8L*1桶  空桶需押金30元（重庆40元）/个 ",
          "icon": "",
          "sku": "RZSP00030601",
          "qty": 1,
          "price": 21
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "湖南省长沙市天心区赤岭路街道猴子石社区银杏家园14栋101",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0010318760998",
      "dbId": "f3f15927e58c4023a6171d6d92745c18",
      "time": "2026-11-12 14:16",
      "storeId": "",
      "store": "泉速达生活配送",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 54.8,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶*2箱（箱装/塑包随机） 非矿泉水 官方正品 口感怡人 ",
          "icon": "",
          "sku": "SP000099",
          "qty": 1,
          "price": 86
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山东省烟台市莱山区莱山区黄海路街道万光小区",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HX0005137000265",
      "dbId": "cb8af5fb92794f2f8994a52718ddcbbf",
      "time": "2026-11-12 14:15",
      "storeId": "",
      "store": "高坪店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "四川省南充市高坪区孙家堰路",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0014639230211",
      "dbId": "84a327c554be485393b04533d0680aa6",
      "time": "2026-11-12 14:14",
      "storeId": "",
      "store": "景田华新镇水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 21.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水一次性桶15L/14.8L/12L（不同地区不同规格 随机发）*1桶",
          "icon": "",
          "sku": "RZSP00082001",
          "qty": 1,
          "price": 35
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市青浦区华志555号B7-102室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0015888060568",
      "dbId": "784c7916aa9249aca888a8aff3218168",
      "time": "2026-11-12 14:14",
      "storeId": "",
      "store": "杭州市拱墅区宇宙送水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省杭州市拱墅区余杭塘路171号-1",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH01086056136",
      "dbId": "c33c3e2405f447f7a6b7c93581e42b90",
      "time": "2026-11-12 14:13",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "景**",
      "phone": "133****3660",
      "amount": 200,
      "items": [
        {
          "name": "百岁山4.5L*2桶",
          "icon": "",
          "sku": "RZSP00078901",
          "qty": 10,
          "price": 38
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "现金支付/纸质水票（货到付款）",
      "receiver": "景**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH00493060694",
      "dbId": "f77eec88691f4ccab24091698bfbd966",
      "time": "2026-11-12 14:12",
      "storeId": "",
      "store": "景田娃哈哈中谊路水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市闵行区上海市闵行区七宝镇中宜路470",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0037868110005",
      "dbId": "e64d687a80ba40d1956ce317e4c93669",
      "time": "2026-11-12 14:11",
      "storeId": "",
      "store": "华夏世贸店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "安徽省宿州市埇桥区三八街道胡家中心路18号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0043588430019",
      "dbId": "48877a910fb1412eb4e66af3d8634df6",
      "time": "2026-11-12 14:09",
      "storeId": "",
      "store": "站前西路店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江西省南昌市西湖区站前西路小区32栋一楼车库",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0009865212299",
      "dbId": "e67d74f1ea5a412fb2f39f1397020c92",
      "time": "2026-11-12 14:08",
      "storeId": "S011",
      "store": "太原市小店区多喝水食品饮料经营部",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山西省太原市小店区山西省太原市小店区学府街道大马新村16号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HNZZ00035760134",
      "dbId": "43b0e723296a429bbb2fc9d2df323e51",
      "time": "2026-11-12 14:08",
      "storeId": "",
      "store": "圣菲城店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "河南省郑州市金水区河南省郑州市金水区北林路街道圣菲城三期圣菲城四期",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9GDHZ00011811509",
      "dbId": "70930c565029479b8883f18babc226d0",
      "time": "2026-11-12 14:07",
      "storeId": "",
      "store": "岭南缘水超市（惠城江北）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "广东省惠州市惠城区广东省惠州市惠城区江北街道四组97号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH01083976135",
      "dbId": "8d4f95d151184a4d832b10b90f2b4872",
      "time": "2026-11-12 14:06",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "景**",
      "phone": "133****3660",
      "amount": 2775,
      "items": [
        {
          "name": "景田16.8L*1桶（循环桶）",
          "icon": "",
          "sku": "RZSP00078301",
          "qty": 100,
          "price": 22
        },
        {
          "name": "百岁山348ml*24瓶",
          "icon": "",
          "sku": "RZSP00078501",
          "qty": 20,
          "price": 30
        },
        {
          "name": " 百岁山1.5L*12瓶箱装",
          "icon": "",
          "sku": "RZSP00080201",
          "qty": 10,
          "price": 47
        },
        {
          "name": "娃哈哈1.5L*12瓶",
          "icon": "",
          "sku": "RZSP00079501",
          "qty": 10,
          "price": 30
        },
        {
          "name": "景田15L*1桶",
          "icon": "",
          "sku": "RZSP00079601",
          "qty": 60,
          "price": 22
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "现金支付/纸质水票（货到付款）",
      "receiver": "景**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0019707080474",
      "dbId": "808b9ca3098f4a6eb250b85c8255253e",
      "time": "2026-11-12 14:05",
      "storeId": "",
      "store": "润泽心选超级水站（四方坪店）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 13.6,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水（循环桶）16.8L*1桶  空桶需押金30元（重庆40元）/个 ",
          "icon": "",
          "sku": "RZSP00030601",
          "qty": 1,
          "price": 21
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "湖南省长沙市开福区四方坪街道左岸社区先福安置B区17栋6单元101号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH0003454340598",
      "dbId": "4d063e5c8ec14fcda3ecc39d36d9f512",
      "time": "2026-11-12 14:04",
      "storeId": "",
      "store": "东陆路水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 27.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市浦东新区东陆路1541",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0021202220424",
      "dbId": "5c389aecd072454da8deb71d99cce674",
      "time": "2026-11-12 14:04",
      "storeId": "",
      "store": "百应达（茶园店）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "重庆市重庆市南岸区重庆市南岸区长生桥镇创智路315号负1-3",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0009369150113",
      "dbId": "6242ed1f4b8741f2bdba29089fc71fa6",
      "time": "2026-11-12 14:04",
      "storeId": "",
      "store": "润泽心选超级水站（济宁003店）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 27.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山东省济宁市任城区南苑街道忠心闸小区13号楼北侧营业房",
      "logistics": "—",
      "remark": "放门口 不敲门",
      "refundAmount": 0
    },
    {
      "no": "9BF0019546840243",
      "dbId": "478071d1628e4ad9bb7e7ddfd621d90b",
      "time": "2026-11-12 14:04",
      "storeId": "",
      "store": "上海恒之源贸易",
      "channel": "微信小程序",
      "customer": "匿名",
      "phone": "—",
      "amount": 179,
      "items": [
        {
          "name": "【水票 】娃哈哈纯净水循环桶19L/18.9L/16.8L（以当地规格为准）*10桶  空桶押金30元/个(重庆40元)",
          "icon": "",
          "sku": "RZSP00068001",
          "qty": 10,
          "price": 26
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市嘉定区真南路4268号2幢JT14715室",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0042996050224",
      "dbId": "aa290962c51449bcb99326b036be1326",
      "time": "2026-11-12 14:02",
      "storeId": "",
      "store": "金色港湾店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "已完成",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "河南省郑州市管城回族区河南省郑州市管城回族区港湾路1号院金色港湾37号楼1层车库",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0045380960131",
      "dbId": "48da6ac2603f4c52a8eba1d881901cd4",
      "time": "2026-11-12 14:02",
      "storeId": "",
      "store": "朝阳双桥健源水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 64,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶*2件（塑膜） 泡茶冲奶粉 官方正品",
          "icon": "",
          "sku": "SP000106",
          "qty": 1,
          "price": 89.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "北京市北京市朝阳区 北京市朝阳区双桥火车站广场东侧商业楼一层103",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0019512060057",
      "dbId": "a557594db12443d3910d3a27f18b0015",
      "time": "2026-11-12 14:01",
      "storeId": "",
      "store": "上城区柳荣水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "浙江省杭州市钱塘区下沙街道学源街1319号-8",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0043456300023",
      "dbId": "dc4cdecc8a0d49fc8e7e4d4f8efd9d3c",
      "time": "2026-11-12 13:50",
      "storeId": "",
      "store": "广阳小区店",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "待发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "江西省南昌市青山湖区南昌市南昌高新技术产业开发区艾溪湖管理处广阳住宅小区A区4栋",
      "logistics": "—",
      "remark": "南塘嘉园二栋二单元402",
      "refundAmount": 0
    },
    {
      "no": "9BF0009865412297",
      "dbId": "392dc64caab94c748f48c9e79aabdd78",
      "time": "2026-11-12 13:49",
      "storeId": "S011",
      "store": "太原市小店区多喝水食品饮料经营部",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 31.9,
      "items": [
        {
          "name": "【新客专享  送水到家  免爬楼费】农夫山泉天然饮用水5L*4瓶（塑包）  富含天然矿物元素 做饭泡茶皆适用  ",
          "icon": "",
          "sku": "SP000025",
          "qty": 1,
          "price": 48.9
        }
      ],
      "status": "已发货",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "山西省太原市小店区山西省太原市小店区学府街道大马新村16号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH00720380867",
      "dbId": "ff0915beeec1449eba6439acf0700ca5",
      "time": "2026-11-12 12:38",
      "storeId": "",
      "store": "美兰湖水站",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "售后中",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "上海市上海市宝山区上海市宝山区罗店镇联杨路4568弄4号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HX00052227010289",
      "dbId": "42945583d51b4b01a02ff016b73daac2",
      "time": "2026-11-12 09:50",
      "storeId": "S004",
      "store": "玫瑰淼达（百花村站）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 32.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "售后中",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "陕西省西安市未央区西安市未央区太华路百花园小区4号楼底商",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HX00052209710259",
      "dbId": "95637eab78124acc83a0570b4f95d7fa",
      "time": "2026-11-11 12:02",
      "storeId": "S004",
      "store": "玫瑰淼达（百花村站）",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 29.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水596ml*24瓶   整件团购（箱装/塑包随机）   非矿泉水  官方正品",
          "icon": "",
          "sku": "SP000098",
          "qty": 1,
          "price": 36
        }
      ],
      "status": "售后中",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "陕西省西安市未央区西安市未央区太华路百花园小区4号楼底商",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9HN0006440550221",
      "dbId": "0b9e0485d76c4431ae94c07927aed101",
      "time": "2026-11-11 11:48",
      "storeId": "",
      "store": "九江西樵-壹帆饮用水-关总",
      "channel": "爱家中台",
      "customer": "匿名",
      "phone": "—",
      "amount": 33.9,
      "items": [
        {
          "name": "【送水上门 免爬楼费】娃哈哈纯净水5.5L*4桶 （塑膜） 非矿泉水 泡茶冲奶粉  官方正品",
          "icon": "",
          "sku": "SP000018",
          "qty": 1,
          "price": 46.9
        }
      ],
      "status": "售后中",
      "payStatus": "已支付",
      "payMethod": "抖音小程序支付",
      "receiver": "顾客",
      "address": "广东省佛山市南海区九江镇沙头青平南路12号（壹帆饮用水）",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0041253130485",
      "dbId": "8cae0324f219407f80e468290acb1ceb",
      "time": "2026-11-11 09:26",
      "storeId": "S002",
      "store": "水儿国补货",
      "channel": "门店点单",
      "customer": "水**",
      "phone": "178****1296",
      "amount": 2175,
      "items": [
        {
          "name": "娃哈哈纯净水(塑膜）5.5*4桶",
          "icon": "",
          "sku": "RZSP00071601",
          "qty": 15,
          "price": 999
        },
        {
          "name": "景田纯净水16.8L*1桶（循环桶）",
          "icon": "",
          "sku": "RZSP00074601",
          "qty": 5,
          "price": 999
        },
        {
          "name": "景田饮用纯净水560ml*24瓶",
          "icon": "",
          "sku": "RZSP00074401",
          "qty": 10,
          "price": 999
        },
        {
          "name": "娃哈哈饮用纯净水15L*1桶 ",
          "icon": "",
          "sku": "RZSP00072701",
          "qty": 25,
          "price": 999
        },
        {
          "name": "农夫山泉饮用水饮用天然水12.9L*1桶",
          "icon": "",
          "sku": "RZSP00073001",
          "qty": 20,
          "price": 999
        },
        {
          "name": "农夫山泉天然水19L*1桶（一次性）",
          "icon": "",
          "sku": "RZSP00071901",
          "qty": 20,
          "price": 999
        },
        {
          "name": "景田矿泉水15L*1桶（一次性桶）",
          "icon": "",
          "sku": "RZSP00074901",
          "qty": 25,
          "price": 999
        },
        {
          "name": "娃哈哈饮用纯净水596ml*24瓶",
          "icon": "",
          "sku": "RZSP00073101",
          "qty": 15,
          "price": 999
        }
      ],
      "status": "待付款",
      "payStatus": "未支付",
      "payMethod": "线上支付",
      "receiver": "水**",
      "address": "上海市上海市嘉定区 政府",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH01083866087",
      "dbId": "c0bc96d749dc4ffabd5e6a54ad807426",
      "time": "2026-11-11 06:40",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "腾**",
      "phone": "134****8288",
      "amount": 560,
      "items": [
        {
          "name": "景田4.6L*2桶（纸箱）",
          "icon": "",
          "sku": "RZSP00078001",
          "qty": 30,
          "price": 18
        },
        {
          "name": "百岁山4.5L*2桶",
          "icon": "",
          "sku": "RZSP00078901",
          "qty": 10,
          "price": 38
        }
      ],
      "status": "待付款",
      "payStatus": "未支付",
      "payMethod": "线上支付",
      "receiver": "腾**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9rzxx0001106224234",
      "dbId": "e34880dba33f4f9b92ed6dfcf6d56352",
      "time": "2026-11-10 20:40",
      "storeId": "S003",
      "store": "旺店通订单默认接单门店（勿动）",
      "channel": "门店POS",
      "customer": "匿名",
      "phone": "—",
      "amount": 86.9,
      "items": [
        {
          "name": "爱家默认商品",
          "icon": "",
          "sku": "AJMRO00000001",
          "qty": 1,
          "price": 102.9
        }
      ],
      "status": "售后中",
      "payStatus": "已支付",
      "payMethod": "现金支付",
      "receiver": "顾客",
      "address": "湖南省长沙市长沙县人民政府",
      "logistics": "吉时达物流 MJ0600034574885",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH01089446038",
      "dbId": "aa185742ef4147d7835106eb3b4340bf",
      "time": "2026-11-09 15:32",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "新**",
      "phone": "189****6589",
      "amount": 3030,
      "items": [
        {
          "name": "百岁山348ml*24瓶",
          "icon": "",
          "sku": "RZSP00078501",
          "qty": 10,
          "price": 30
        },
        {
          "name": "怡宝1.55L*12瓶",
          "icon": "",
          "sku": "RZSP00079701",
          "qty": 10,
          "price": 32
        },
        {
          "name": "怡宝4.5L*4桶",
          "icon": "",
          "sku": "RZSP00077901",
          "qty": 20,
          "price": 34
        },
        {
          "name": "怡宝纯净水6L*3桶",
          "icon": "",
          "sku": "RZSP00079301",
          "qty": 10,
          "price": 32
        },
        {
          "name": "娃哈哈5.5*4桶(塑膜）",
          "icon": "",
          "sku": "RZSP00079001",
          "qty": 80,
          "price": 32
        }
      ],
      "status": "待付款",
      "payStatus": "未支付",
      "payMethod": "线上支付",
      "receiver": "新**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9SH01083706006",
      "dbId": "2790505259864e43a72ad81b1e66a1bf",
      "time": "2026-11-08 10:38",
      "storeId": "S001",
      "store": "水达达订水平台",
      "channel": "门店点单",
      "customer": "江**",
      "phone": "182****6690",
      "amount": 4310,
      "items": [
        {
          "name": "娃哈哈5.5*4桶(塑膜）",
          "icon": "",
          "sku": "RZSP00079001",
          "qty": 30,
          "price": 32
        },
        {
          "name": "景田4.6升*4桶",
          "icon": "",
          "sku": "SC0020100303",
          "qty": 20,
          "price": 30
        },
        {
          "name": "娃哈哈350ml*24瓶",
          "icon": "",
          "sku": "RZSP00079201",
          "qty": 5,
          "price": 28
        },
        {
          "name": "景田15L*1桶",
          "icon": "",
          "sku": "RZSP00079601",
          "qty": 60,
          "price": 22
        },
        {
          "name": " 百岁山1.5L*12瓶箱装",
          "icon": "",
          "sku": "RZSP00080201",
          "qty": 20,
          "price": 47
        },
        {
          "name": "娃哈哈15L*1桶 ",
          "icon": "",
          "sku": "RZSP00078101",
          "qty": 10,
          "price": 22
        },
        {
          "name": "百岁山348ml*24瓶",
          "icon": "",
          "sku": "RZSP00078501",
          "qty": 40,
          "price": 30
        },
        {
          "name": "景田16.8L*1桶（循环桶）",
          "icon": "",
          "sku": "RZSP00078301",
          "qty": 10,
          "price": 22
        },
        {
          "name": "娃哈哈596ml*24瓶",
          "icon": "",
          "sku": "RZSP00080101",
          "qty": 20,
          "price": 28.8
        }
      ],
      "status": "待付款",
      "payStatus": "未支付",
      "payMethod": "线上支付",
      "receiver": "江**",
      "address": "上海市上海市杨浦区上海市杨浦区长海路街道市光路51号",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    },
    {
      "no": "9BF0041253120451",
      "dbId": "7cc217299859464ab758345fb6ed5508",
      "time": "2026-11-06 16:45",
      "storeId": "S002",
      "store": "水儿国补货",
      "channel": "门店点单",
      "customer": "水**",
      "phone": "135****9000",
      "amount": 4307.5,
      "items": [
        {
          "name": "景田矿泉水15L*1桶（一次性桶）",
          "icon": "",
          "sku": "RZSP00074901",
          "qty": 30,
          "price": 999
        },
        {
          "name": "娃哈哈饮用纯净水596ml*24瓶",
          "icon": "",
          "sku": "RZSP00073101",
          "qty": 15,
          "price": 999
        },
        {
          "name": "怡宝纯净水6L*3桶",
          "icon": "",
          "sku": "RZSP00073701",
          "qty": 10,
          "price": 999
        },
        {
          "name": "娃哈哈纯净水(塑膜）5.5*4桶",
          "icon": "",
          "sku": "RZSP00071601",
          "qty": 20,
          "price": 999
        },
        {
          "name": "农夫山泉天然水塑包1.5L*12瓶",
          "icon": "",
          "sku": "RZSP00084301",
          "qty": 15,
          "price": 999
        },
        {
          "name": "农夫山泉天然饮用水19L*1桶循环桶（无空桶需付押金）",
          "icon": "",
          "sku": "RZSP00071701",
          "qty": 5,
          "price": 999
        },
        {
          "name": "百岁山天然矿泉水1L*15瓶 整箱饮用水大瓶",
          "icon": "",
          "sku": "RZSP00071401",
          "qty": 5,
          "price": 999
        },
        {
          "name": "百岁山天然矿泉水4.5L*2桶",
          "icon": "",
          "sku": "RZSP00074701",
          "qty": 10,
          "price": 999
        },
        {
          "name": "娃哈哈纯净水19L 循环桶 ",
          "icon": "",
          "sku": "RZSP00073201",
          "qty": 5,
          "price": 999
        },
        {
          "name": "景田饮用天然泉水4.6L*4桶",
          "icon": "",
          "sku": "RZSP00082401",
          "qty": 10,
          "price": 999
        },
        {
          "name": "百岁山饮用天然矿泉水570ml*24瓶",
          "icon": "",
          "sku": "RZSP00074201",
          "qty": 25,
          "price": 999
        },
        {
          "name": "景田纯净水16.8L*1桶（循环桶）",
          "icon": "",
          "sku": "RZSP00074601",
          "qty": 10,
          "price": 999
        },
        {
          "name": "百岁山饮用天然矿泉水348ml*24瓶",
          "icon": "",
          "sku": "RZSP00072001",
          "qty": 20,
          "price": 999
        },
        {
          "name": "百岁山矿泉水箱装1.5L*12瓶",
          "icon": "",
          "sku": "RZSP00074501",
          "qty": 10,
          "price": 999
        }
      ],
      "status": "待付款",
      "payStatus": "未支付",
      "payMethod": "线上支付",
      "receiver": "水**",
      "address": "上海市上海市嘉定区 政府",
      "logistics": "—",
      "remark": "",
      "refundAmount": 0
    }
  ],
  "aftersales": [
    {
      "no": "DRBF0022990033",
      "orderNo": "9BF0022990280282",
      "store": "润泽心选 廿三里店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "联系不上商家",
      "amount": 17.9,
      "status": "已完成",
      "applyTime": "2026-11-12 14:55",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：联系不上商家",
      "evidence": []
    },
    {
      "no": "DRBF0022990032",
      "orderNo": "9BF0022990280282",
      "store": "润泽心选 廿三里店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "联系不上商家",
      "amount": 17.9,
      "status": "已完成",
      "applyTime": "2026-11-12 14:55",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：联系不上商家",
      "evidence": []
    },
    {
      "no": "DRBF0044240022",
      "orderNo": "9BF0044244790312",
      "store": "润泽心选兴港店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 18.9,
      "status": "已完成",
      "applyTime": "2026-11-12 14:45",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036590001",
      "orderNo": "9BF0036591160010",
      "store": "郑州市金水区凤台路水站",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 18.9,
      "status": "已完成",
      "applyTime": "2026-11-12 13:01",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRSH00720072",
      "orderNo": "9SH00720380867",
      "store": "美兰湖水站",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "计划有变，暂时不需要了",
      "amount": 32.9,
      "status": "待审核",
      "applyTime": "2026-11-12 12:56",
      "channel": "爱家中台",
      "sla": "70 小时",
      "desc": "客户申请：计划有变，暂时不需要了",
      "evidence": []
    },
    {
      "no": "DRBF0029830010",
      "orderNo": "9BF0029839770345",
      "store": "润泽心选超级水站（青园店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 13.6,
      "status": "已完成",
      "applyTime": "2026-11-12 12:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036370006",
      "orderNo": "9BF0036376190056",
      "store": "郑州市惠济区长兴路水站",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 21.5,
      "status": "已完成",
      "applyTime": "2026-11-12 11:08",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0018830049",
      "orderNo": "9BF0018831250566",
      "store": "杭州萧山依恒桶装水经营部",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "计划有变，暂时不需要了",
      "amount": 27.9,
      "status": "退款失败",
      "applyTime": "2026-11-12 11:07",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：计划有变，暂时不需要了",
      "evidence": []
    },
    {
      "no": "DRHN0004310003",
      "orderNo": "9HN0004313610039",
      "store": "石山店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "其他",
      "amount": 30.9,
      "status": "待审核",
      "applyTime": "2026-11-12 10:16",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：没收到货",
      "evidence": []
    },
    {
      "no": "DRHX0005220463",
      "orderNo": "9HX00052227010289",
      "store": "玫瑰淼达（百花村站）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 32.9,
      "status": "待审核",
      "applyTime": "2026-11-12 09:55",
      "channel": "爱家中台",
      "sla": "67 小时",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0042500041",
      "orderNo": "9BF0042504630355",
      "store": "大黄路店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 31.9,
      "status": "已完成",
      "applyTime": "2026-11-12 09:42",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0035560009",
      "orderNo": "9BF0035565890504",
      "store": "衡阳市珠晖区清泉水店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "计划有变，暂时不需要了",
      "amount": 32.9,
      "status": "已完成",
      "applyTime": "2026-11-12 09:28",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：计划有变，暂时不需要了",
      "evidence": []
    },
    {
      "no": "DRBF0009360011",
      "orderNo": "9BF0009364310062",
      "store": "润泽心选超级水站（济宁003店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家停业/装修/转让",
      "amount": 23.9,
      "status": "已完成",
      "applyTime": "2026-11-12 09:14",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：商家停业/装修/转让",
      "evidence": []
    },
    {
      "no": "DRBF0009360010",
      "orderNo": "9BF0009364310062",
      "store": "润泽心选超级水站（济宁003店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家停业/装修/转让",
      "amount": 23.9,
      "status": "已完成",
      "applyTime": "2026-11-12 09:14",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：商家停业/装修/转让",
      "evidence": []
    },
    {
      "no": "DRHX0005220462",
      "orderNo": "9HX00052209710259",
      "store": "玫瑰淼达（百花村站）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 29.9,
      "status": "待审核",
      "applyTime": "2026-11-12 09:09",
      "channel": "爱家中台",
      "sla": "66 小时",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRHN0006080053",
      "orderNo": "9HN0006084180693",
      "store": "娄底市娄星区百纯桶装水配送总店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 21.9,
      "status": "待审核",
      "applyTime": "2026-11-12 09:08",
      "channel": "—",
      "sla": "66 小时",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0019530010",
      "orderNo": "9BF0019536600102",
      "store": "强马壮食品经营部",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 30.9,
      "status": "已完成",
      "applyTime": "2026-11-12 08:33",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRBF0044190003",
      "orderNo": "9BF0044197030160",
      "store": "望梅饮用水店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "其他",
      "amount": 30.9,
      "status": "已完成",
      "applyTime": "2026-11-12 05:54",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：其他",
      "evidence": []
    },
    {
      "no": "DRBF0009880004",
      "orderNo": "9BF0009883730090",
      "store": "湘潭岳塘路店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "计划有变，暂时不需要了",
      "amount": 9.9,
      "status": "已完成",
      "applyTime": "2026-11-12 00:25",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：计划有变，暂时不需要了",
      "evidence": []
    },
    {
      "no": "DRBF0033450008",
      "orderNo": "9BF0033454260364",
      "store": "茸联苑店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 32.9,
      "status": "已完成",
      "applyTime": "2026-11-12 00:19",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRSH00490036",
      "orderNo": "9SH00497400691",
      "store": "景田娃哈哈中谊路水站",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 34.9,
      "status": "已完成",
      "applyTime": "2026-11-11 22:55",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRHN0006440009",
      "orderNo": "9HN0006440550221",
      "store": "九江西樵-壹帆饮用水-关总",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 33.9,
      "status": "待审核",
      "applyTime": "2026-11-11 21:42",
      "channel": "爱家中台",
      "sla": "54 小时",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRBF0041350007",
      "orderNo": "9BF0041359040120",
      "store": "陈庄店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 32.9,
      "status": "已完成",
      "applyTime": "2026-11-11 21:24",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0017660064",
      "orderNo": "9BF0017661310975",
      "store": "雀巢嘉定希望路水站",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "其他",
      "amount": 30.9,
      "status": "待审核",
      "applyTime": "2026-11-11 21:19",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未送货上门",
      "evidence": []
    },
    {
      "no": "DRBF0007200077",
      "orderNo": "9BF0007205661067",
      "store": "侠客送水总店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 13.6,
      "status": "已完成",
      "applyTime": "2026-11-11 20:42",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRJSSZ00210311",
      "orderNo": "9JSSZ00214424852",
      "store": "杨润峰（天峰水站）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "未填写",
      "amount": 32.9,
      "status": "已完成",
      "applyTime": "2026-11-11 20:34",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：未填写",
      "evidence": []
    },
    {
      "no": "DRCQ00100014",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家营业但不接待",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:11",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRCQ00100013",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家营业但不接待",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:11",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRCQ00100012",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家营业但不接待",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:11",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRCQ00100011",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家营业但不接待",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:10",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRCQ00100010",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "商家营业但不接待",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:10",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRCQ00100009",
      "orderNo": "9CQ00109720056",
      "store": "百应达（礼嘉店）",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "其他",
      "amount": 21.8,
      "status": "已完成",
      "applyTime": "2026-11-11 20:09",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：相同位置无法配送",
      "evidence": []
    },
    {
      "no": "DRBF0009890011",
      "orderNo": "9BF0009898400167",
      "store": "湘潭杨家湾店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 21.9,
      "status": "已完成",
      "applyTime": "2026-11-11 20:04",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510021",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.34,
      "status": "已完成",
      "applyTime": "2026-11-11 19:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510020",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.34,
      "status": "已完成",
      "applyTime": "2026-11-11 19:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510019",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.34,
      "status": "已完成",
      "applyTime": "2026-11-11 19:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510018",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.34,
      "status": "已完成",
      "applyTime": "2026-11-11 19:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510017",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.34,
      "status": "已完成",
      "applyTime": "2026-11-11 19:43",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510016",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.35,
      "status": "已完成",
      "applyTime": "2026-11-11 19:42",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    },
    {
      "no": "DRBF0036510015",
      "orderNo": "9BF0036512680070",
      "store": "高新万达店",
      "customer": "匿名",
      "type": "退货退款",
      "reason": "买多了/买错了",
      "amount": 15.35,
      "status": "已完成",
      "applyTime": "2026-11-11 19:41",
      "channel": "—",
      "sla": "—",
      "desc": "客户申请：买多了/买错了",
      "evidence": []
    }
  ],
  "logs": [
    {
      "id": "LOG90001",
      "time": "2026-11-12 15:13:45",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 319,
      "store": "北方大区默认接单门店",
      "trace": "trc_hg4",
      "ip": "10.11.35.49",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.41,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794467618000,\"delivery\":{\"backupRecipientPhone\":\"181****8361\",\"cityName\":\"长沙市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市开福区芙蓉北路街道湘江世纪城咏江苑7栋二单元1403\",\"recipientName\":\"喻\",\"recipientPhone\":\"15674999403,111\",\"regionName\":\"开福区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.9791,\"ypoint\":28.257844},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90002",
      "time": "2026-11-12 15:13:22",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 318,
      "store": "北方大区默认接单门店",
      "trace": "trc_hg3",
      "ip": "10.10.2.16",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.79,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794467591000,\"delivery\":{\"backupRecipientPhone\":\"159****3540\",\"cityName\":\"郑州市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市管城回族区紫荆山南路街道鑫苑城六号院10栋一单元1103\",\"recipientName\":\"彭**\",\"recipientPhone\":\"17854151534,033\",\"regionName\":\"管城回族区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.678115,\"ypoint\":34.702645},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"dis",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90003",
      "time": "2026-11-12 14:58:02",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 317,
      "store": "北方大区默认接单门店",
      "trace": "trc_hg2",
      "ip": "10.9.225.237",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794466656000,\"delivery\":{\"backupRecipientPhone\":\"138****8089\",\"cityName\":\"杭州市\",\"deliveryTime\":1794556800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省杭州市临平区南苑街道高璟云庭11幢1单元1601 世界首富会议室门口\",\"recipientName\":\"张******\",\"recipientPhone\":\"18506829643,501\",\"regionName\":\"临平区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":120.313616,\"ypoint\":30.37458},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90004",
      "time": "2026-11-12 14:54:59",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 293,
      "store": "北方大区默认接单门店",
      "trace": "trc_hg1",
      "ip": "10.46.201.207",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794466486000,\"delivery\":{\"backupRecipientPhone\":\"151****3335\",\"cityName\":\"唐山市\",\"deliveryTime\":1794556800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区光明街道德源里202号楼8-402\",\"recipientName\":\"王\",\"recipientPhone\":\"18433956049,441\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":118.141052,\"ypoint\":39.637465},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"a",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90005",
      "time": "2026-11-12 14:50:24",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 292,
      "store": "北方大区默认接单门店",
      "trace": "trc_hg0",
      "ip": "10.45.168.174",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794466216000,\"delivery\":{\"backupRecipientPhone\":\"183****9218\",\"cityName\":\"郑州市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中牟县白沙镇汉德如意府1号楼一号楼二单元603 放我门口垫子旁边就行密码#7777#\",\"recipientName\":\"林**\",\"recipientPhone\":\"17854185948,336\",\"regionName\":\"中牟县\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.858247,\"ypoint\":34.770922},\"deliveryExpressType\":0,\"deliveryType\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90006",
      "time": "2026-11-12 14:37:55",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 291,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfz",
      "ip": "10.44.135.141",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794465431000,\"delivery\":{\"backupRecipientPhone\":\"131****0580\",\"cityName\":\"郑州市\",\"deliveryTime\":1794628800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区淮河路街道康桥金域上郡2号院7栋7栋605\",\"recipientName\":\"李**\",\"recipientPhone\":\"17854138721,758\",\"regionName\":\"二七区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.641709,\"ypoint\":34.730761},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90007",
      "time": "2026-11-12 14:24:57",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 290,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfy",
      "ip": "10.43.102.108",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.36,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794464688000,\"delivery\":{\"backupRecipientPhone\":\"180****0629\",\"cityName\":\"郑州市\",\"deliveryTime\":1794556800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区京广路街道健达世纪园8号楼8号楼4单元2楼西\",\"recipientName\":\"袁\",\"recipientPhone\":\"18416716747,341\",\"regionName\":\"二七区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.659887,\"ypoint\":34.714493},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90008",
      "time": "2026-11-12 14:02:57",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 289,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfx",
      "ip": "10.42.69.75",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.42,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794463369000,\"delivery\":{\"backupRecipientPhone\":\"186****6786\",\"cityName\":\"郑州市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市管城回族区陇海马路街道郑新里烟厂宿舍3号楼156号，三号楼一单元三楼\",\"recipientName\":\"许****\",\"recipientPhone\":\"18664670798,826\",\"regionName\":\"管城回族区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.677397,\"ypoint\":34.734589},\"deliveryExpressType\":0,\"deliveryType\":\"sh",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90009",
      "time": "2026-11-12 13:36:31",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 288,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfw",
      "ip": "10.41.36.42",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.42,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794461785000,\"delivery\":{\"backupRecipientPhone\":\"156****8190\",\"cityName\":\"郑州市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中原区中原西路街道朱屯·人和佳苑1号院一栋一单元603\",\"recipientName\":\"吴**\",\"recipientPhone\":\"18433934533,771\",\"regionName\":\"中原区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.621884,\"ypoint\":34.772991},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90010",
      "time": "2026-11-12 13:35:29",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 287,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfv",
      "ip": "10.40.3.9",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.36,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794461715000,\"delivery\":{\"backupRecipientPhone\":\"188****0860\",\"cityName\":\"嘉兴市\",\"deliveryTime\":1794556800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省嘉兴市海宁市长安镇揽悦锦园四幢504\",\"recipientName\":\"苏*\",\"recipientPhone\":\"15786042875,110\",\"regionName\":\"海宁市\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":120.385323,\"ypoint\":30.34137},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90011",
      "time": "2026-11-12 13:13:44",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 286,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfu",
      "ip": "10.39.226.230",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.72,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794460413000,\"delivery\":{\"backupRecipientPhone\":\"139****0001\",\"cityName\":\"唐山市\",\"deliveryTime\":1794549600000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区文化路街道恒丰大厦(北门)18层\",\"recipientName\":\"宋*****\",\"recipientPhone\":\"17897511275,092\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~14:00\",\"xpoint\":118.172439,\"ypoint\":39.626646},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90012",
      "time": "2026-11-12 13:03:00",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 285,
      "store": "北方大区默认接单门店",
      "trace": "trc_hft",
      "ip": "10.38.193.197",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794459773000,\"delivery\":{\"backupRecipientPhone\":\"158****7889\",\"cityName\":\"郑州市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市金水区北林路街道黄家庵家属院3号楼3号楼 3单元  7楼东户\",\"recipientName\":\"万****\",\"recipientPhone\":\"17854151534,175\",\"regionName\":\"金水区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.689516,\"ypoint\":34.803834},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"d",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90013",
      "time": "2026-11-12 12:41:28",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 284,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfs",
      "ip": "10.37.160.164",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.41,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794458481000,\"delivery\":{\"backupRecipientPhone\":\"186****8119\",\"cityName\":\"太原市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"山西省\",\"recipientAddress\":\"山西省太原市万柏林区长风西街街道华润悦府11号楼11号楼1单元901\",\"recipientName\":\"刘\",\"recipientPhone\":\"15510446462,200\",\"regionName\":\"万柏林区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.527823,\"ypoint\":37.806178},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90014",
      "time": "2026-11-12 12:28:08",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 373,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfr",
      "ip": "10.47.177.233",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.47,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794457680000,\"delivery\":{\"backupRecipientPhone\":\"182****4385\",\"cityName\":\"成都市\",\"deliveryTime\":1794477600000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"四川省\",\"recipientAddress\":\"四川省成都市金牛区营门口街道华宇·锦城名都A区1栋1单元1201，\",\"recipientName\":\"罗**\",\"recipientPhone\":\"13062342756,495\",\"regionName\":\"金牛区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"14:00~18:00\",\"xpoint\":104.040733,\"ypoint\":30.701386},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90015",
      "time": "2026-11-12 12:26:53",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 372,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfq",
      "ip": "10.46.144.200",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794457605000,\"delivery\":{\"backupRecipientPhone\":\"193****5711\",\"cityName\":\"长沙市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市长沙县星沙街道凤凰城紫云府17栋1601\",\"recipientName\":\"罗\",\"recipientPhone\":\"18688402638,110\",\"regionName\":\"长沙县\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.093863,\"ypoint\":28.248923},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"ac",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90016",
      "time": "2026-11-12 12:25:38",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 371,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfp",
      "ip": "10.45.111.167",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.7,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794457534000,\"delivery\":{\"backupRecipientPhone\":\"158****0689\",\"cityName\":\"郑州市\",\"deliveryTime\":1794556800000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中原区航海西路街道和昌澜景10栋10号楼2单元601\",\"recipientName\":\"王**\",\"recipientPhone\":\"18665629704,214\",\"regionName\":\"中原区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.589159,\"ypoint\":34.730669},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discount",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90017",
      "time": "2026-11-12 12:21:03",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 370,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfo",
      "ip": "10.44.78.134",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794457248000,\"delivery\":{\"backupRecipientPhone\":\"187****5379\",\"cityName\":\"长沙市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市岳麓区岳麓街道中南大学(南校区)升华学生公寓31栋升华公寓31栋\",\"recipientName\":\"罗**\",\"recipientPhone\":\"18620645147,402\",\"regionName\":\"岳麓区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.934798,\"ypoint\":28.160416},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"di",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90018",
      "time": "2026-11-12 12:12:30",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 369,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfn",
      "ip": "10.43.45.101",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.36,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794456742000,\"delivery\":{\"backupRecipientPhone\":\"152****2259\",\"cityName\":\"唐山市\",\"deliveryTime\":1794477600000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区果园镇泓瑞园106号楼一单元1403\",\"recipientName\":\"奥**\",\"recipientPhone\":\"17897511275,897\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"14:00~18:00\",\"xpoint\":118.102024,\"ypoint\":39.618582},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90019",
      "time": "2026-11-12 12:01:57",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 368,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfm",
      "ip": "10.42.12.68",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794456104000,\"delivery\":{\"backupRecipientPhone\":\"188****5789\",\"cityName\":\"唐山市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区翔云道街道唐城·壹零壹105栋105-1-2001\",\"recipientName\":\"李**\",\"recipientPhone\":\"18500371494,713\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":118.149543,\"ypoint\":39.648092},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"disco",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90020",
      "time": "2026-11-12 11:28:49",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 367,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfl",
      "ip": "10.41.235.35",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.37,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794454078000,\"delivery\":{\"backupRecipientPhone\":\"150****0795\",\"cityName\":\"郑州\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南\",\"recipientAddress\":\"河南郑州金水区郑州颐和医院住院部A座7楼神经外科二病区1,36床\",\"recipientName\":\"张******\",\"recipientPhone\":\"18416709537,904\",\"regionName\":\"金水区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.747265,\"ypoint\":34.775733},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"disco",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90021",
      "time": "2026-11-12 11:02:30",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 366,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfk",
      "ip": "10.40.202.2",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794452537000,\"delivery\":{\"backupRecipientPhone\":\"176****7431\",\"cityName\":\"长沙市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市天心区新开铺街道莲花山小区27栋27栋一单元201\",\"recipientName\":\"陈****\",\"recipientPhone\":\"16626413157,929\",\"regionName\":\"天心区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.982818,\"ypoint\":28.139899},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90022",
      "time": "2026-11-12 10:50:43",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 365,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfj",
      "ip": "10.39.169.223",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794451836000,\"delivery\":{\"backupRecipientPhone\":\"175****4342\",\"cityName\":\"长沙市\",\"deliveryTime\":1794470381000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市岳麓区麓谷街道金侨风华府7栋7栋302\",\"recipientName\":\"刘****\",\"recipientPhone\":\"18689444602,936\",\"regionName\":\"岳麓区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":112.866337,\"ypoint\":28.241661},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90023",
      "time": "2026-11-12 10:16:23",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 364,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfi",
      "ip": "10.38.136.190",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794449774000,\"delivery\":{\"backupRecipientPhone\":\"176****7208\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470360000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市管城回族区金岱街道郎庄新区1号院10号楼15楼1505\",\"recipientName\":\"李\",\"recipientPhone\":\"17854171406,918\",\"regionName\":\"管城回族区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":113.745966,\"ypoint\":34.684837},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90024",
      "time": "2026-11-12 10:09:22",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 340,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfh",
      "ip": "10.14.112.160",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.37,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794449356000,\"delivery\":{\"backupRecipientPhone\":\"135****0042\",\"cityName\":\"杭州市\",\"deliveryTime\":1794470359000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省杭州市临平区星桥街道星星智创园5楼\",\"recipientName\":\"徐\",\"recipientPhone\":\"18667147040,358\",\"regionName\":\"临平区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":120.258263,\"ypoint\":30.404085},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\":\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90025",
      "time": "2026-11-12 09:43:17",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 339,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfg",
      "ip": "10.13.79.127",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.72,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794447780000,\"delivery\":{\"backupRecipientPhone\":\"152****5787\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470415000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市金水区金光路街道尚景华园10栋一单元1302\",\"recipientName\":\"黄*\",\"recipientPhone\":\"17854174660,965\",\"regionName\":\"金水区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.841875,\"ypoint\":34.771047},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90026",
      "time": "2026-11-12 09:42:55",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 338,
      "store": "北方大区默认接单门店",
      "trace": "trc_hff",
      "ip": "10.12.46.94",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794447752000,\"delivery\":{\"backupRecipientPhone\":\"134****7946\",\"cityName\":\"杭州\",\"deliveryTime\":1794470392000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江\",\"recipientAddress\":\"浙江杭州拱墅区浙江省杭州市拱墅区余杭塘路515号杭州矩阵国际2号楼11楼\",\"recipientName\":\"尤*****\",\"recipientPhone\":\"15658049610,113\",\"regionName\":\"拱墅区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":120.10862,\"ypoint\":30.292699},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"disc",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90027",
      "time": "2026-11-12 09:31:18",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 337,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfe",
      "ip": "10.11.13.61",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794447071000,\"delivery\":{\"backupRecipientPhone\":\"176****1947\",\"cityName\":\"青岛市\",\"deliveryTime\":1794470355000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"山东省\",\"recipientAddress\":\"山东省青岛市李沧区浮山路街道百通花园52号楼1单元402\",\"recipientName\":\"李\",\"recipientPhone\":\"15705420244,666\",\"regionName\":\"李沧区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":120.418843,\"ypoint\":36.147258},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90028",
      "time": "2026-11-12 09:25:03",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 336,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfd",
      "ip": "10.10.236.28",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794446653000,\"delivery\":{\"backupRecipientPhone\":\"151****4650\",\"cityName\":\"成都市\",\"deliveryTime\":1794470401000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"四川省\",\"recipientAddress\":\"四川省成都市龙泉驿区龙泉街道恩德·恒鼎世纪1号楼13楼-青宸道养\",\"recipientName\":\"潘\",\"recipientPhone\":\"13164448991,002\",\"regionName\":\"龙泉驿区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":104.234184,\"ypoint\":30.567526},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discount",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90029",
      "time": "2026-11-12 09:23:57",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 335,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfc",
      "ip": "10.9.203.249",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.36,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794446624000,\"delivery\":{\"backupRecipientPhone\":\"131****7696\",\"cityName\":\"唐山市\",\"deliveryTime\":1794470395000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区果园镇骏兴园骏兴园二区204栋1单元601\",\"recipientName\":\"赵*\",\"recipientPhone\":\"17897511289,808\",\"regionName\":\"路北区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":118.108947,\"ypoint\":39.647478},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90030",
      "time": "2026-11-12 09:23:21",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 334,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfb",
      "ip": "10.8.170.216",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794446594000,\"delivery\":{\"backupRecipientPhone\":\"150****5868\",\"cityName\":\"唐山市\",\"deliveryTime\":1794470357000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路南区梁家屯路街道和利水岸名都103-1-802 放门口就行\",\"recipientName\":\"赵****\",\"recipientPhone\":\"17897511273,476\",\"regionName\":\"路南区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":118.132324,\"ypoint\":39.584103},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"d",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90031",
      "time": "2026-11-12 09:21:22",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 333,
      "store": "北方大区默认接单门店",
      "trace": "trc_hfa",
      "ip": "10.7.137.183",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794446476000,\"delivery\":{\"backupRecipientPhone\":\"177****0008\",\"cityName\":\"长沙市\",\"deliveryTime\":1794470359000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市开福区浏阳河街道珠江·好世界B1栋11楼11032\",\"recipientName\":\"彭*\",\"recipientPhone\":\"13027493482,585\",\"regionName\":\"开福区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":112.992586,\"ypoint\":28.252365},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90032",
      "time": "2026-11-12 09:09:41",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 332,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf9",
      "ip": "10.6.104.150",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794445774000,\"delivery\":{\"backupRecipientPhone\":\"150****5813\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470378000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区德化街街道郑州市二七区人民医院(延陵街)斜对面，延陵街13号院 三单元 6楼 左手边\",\"recipientName\":\"闫\",\"recipientPhone\":\"18416716689,365\",\"regionName\":\"二七区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":113.668319,\"ypoint\":34.750843},\"deliveryExpressType\":0,\"deliveryType\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90033",
      "time": "2026-11-12 08:59:05",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 331,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf8",
      "ip": "10.5.71.117",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.72,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794445139000,\"delivery\":{\"backupRecipientPhone\":\"156****9762\",\"cityName\":\"郑州\",\"deliveryTime\":1794470403000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南\",\"recipientAddress\":\"河南郑州中原区郑州高新企业加速器产业园D区D9号楼D9负一地库入口\",\"recipientName\":\"1**\",\"recipientPhone\":\"18416724106,167\",\"regionName\":\"中原区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.545237,\"ypoint\":34.798295},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discount",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90034",
      "time": "2026-11-12 08:40:15",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 307,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf7",
      "ip": "10.42.47.87",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794443992000,\"delivery\":{\"backupRecipientPhone\":\"185****0188\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470413000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区大学路街道郑州市二七区外国语小学(南门)\",\"recipientName\":\"杨*****\",\"recipientPhone\":\"18416716700,267\",\"regionName\":\"二七区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.639646,\"ypoint\":34.74779},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90035",
      "time": "2026-11-12 08:31:37",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 306,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf6",
      "ip": "10.41.14.54",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.76,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794443487000,\"delivery\":{\"backupRecipientPhone\":\"134****1896\",\"cityName\":\"石家庄\",\"deliveryTime\":1794470375000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北\",\"recipientAddress\":\"河北石家庄新华区河北省人民医院一号楼一号楼东区十楼肿瘤四科护士值班室\",\"recipientName\":\"王\",\"recipientPhone\":\"17822637881,049\",\"regionName\":\"新华区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":114.466038,\"ypoint\":38.057764},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discount",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90036",
      "time": "2026-11-12 07:49:58",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 305,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf5",
      "ip": "10.40.237.21",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.76,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794440990000,\"delivery\":{\"backupRecipientPhone\":\"159****4488\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470395000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市金水区兴达路街道姚店堤社区9号楼1单元801室\",\"recipientName\":\"米*****\",\"recipientPhone\":\"17854174660,718\",\"regionName\":\"金水区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"11:59~15:59\",\"xpoint\":113.783674,\"ypoint\":34.836644},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discoun",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90037",
      "time": "2026-11-12 06:53:34",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 304,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf4",
      "ip": "10.39.204.242",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794437601000,\"delivery\":{\"backupRecipientPhone\":\"136****0868\",\"cityName\":\"郑州市\",\"deliveryTime\":1794455972000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区建中街街道交通路167号院四单元16楼东户\",\"recipientName\":\"高*****\",\"recipientPhone\":\"18416716741,948\",\"regionName\":\"二七区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"07:59~11:59\",\"xpoint\":113.647587,\"ypoint\":34.728641},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90038",
      "time": "2026-11-12 06:49:07",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 303,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf3",
      "ip": "10.38.171.209",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794437322000,\"delivery\":{\"backupRecipientPhone\":\"176****1004\",\"cityName\":\"唐山市\",\"deliveryTime\":1794456004000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区果园镇凤珍商店东一街15排11号\",\"recipientName\":\"尹****\",\"recipientPhone\":\"17897511297,854\",\"regionName\":\"路北区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":118.10422,\"ypoint\":39.638149},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90039",
      "time": "2026-11-12 06:07:05",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 302,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf2",
      "ip": "10.37.138.176",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794434813000,\"delivery\":{\"backupRecipientPhone\":\"188****1381\",\"cityName\":\"郑州市\",\"deliveryTime\":1794456002000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区一马路街道铁道中央花园2号楼2单元1804\",\"recipientName\":\"樊**\",\"recipientPhone\":\"18472310526,315\",\"regionName\":\"二七区\",\"sendImmediately\":\"1\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.666005,\"ypoint\":34.738274},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90040",
      "time": "2026-11-12 05:32:25",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 301,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf1",
      "ip": "10.36.105.143",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.43,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794432738000,\"delivery\":{\"backupRecipientPhone\":\"138****5398\",\"cityName\":\"唐山市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路北区高新技术开发区街道世纪瑞庭3期北区210号楼三单元6楼601\",\"recipientName\":\"李**\",\"recipientPhone\":\"17897511297,834\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":118.1731,\"ypoint\":39.688347},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"di",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90041",
      "time": "2026-11-11 23:58:37",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 300,
      "store": "北方大区默认接单门店",
      "trace": "trc_hf0",
      "ip": "10.35.72.110",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.47,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794412684000,\"delivery\":{\"backupRecipientPhone\":\"198****5004\",\"cityName\":\"成都市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"四川省\",\"recipientAddress\":\"四川省成都市双流区华阳街道保利·锦江里1栋2503\",\"recipientName\":\"y***\",\"recipientPhone\":\"13140319739,978\",\"regionName\":\"双流区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":104.062902,\"ypoint\":30.533732},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90042",
      "time": "2026-11-11 23:11:42",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 299,
      "store": "北方大区默认接单门店",
      "trace": "trc_hez",
      "ip": "10.34.39.77",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.49,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794409895000,\"delivery\":{\"backupRecipientPhone\":\"166****4547\",\"cityName\":\"杭州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省杭州市拱墅区石桥街道泰地·北上新城4幢818\",\"recipientName\":\"黄\",\"recipientPhone\":\"15669490504,735\",\"regionName\":\"拱墅区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":120.202193,\"ypoint\":30.344508},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"ac",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90043",
      "time": "2026-11-11 22:59:14",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 298,
      "store": "北方大区默认接单门店",
      "trace": "trc_hey",
      "ip": "10.33.6.44",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.36,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794409139000,\"delivery\":{\"backupRecipientPhone\":\"173****6651\",\"cityName\":\"郑州\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南\",\"recipientAddress\":\"河南郑州金水区物理所家属院7号楼(西门)四单元六楼西户\",\"recipientName\":\"陈**\",\"recipientPhone\":\"18416716743,948\",\"regionName\":\"金水区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.68492,\"ypoint\":34.781688},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"a",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90044",
      "time": "2026-11-11 22:51:20",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 274,
      "store": "北方大区默认接单门店",
      "trace": "trc_hex",
      "ip": "10.9.238.14",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.55,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794408561000,\"delivery\":{\"backupRecipientPhone\":\"166****5246\",\"cityName\":\"成都市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"四川省\",\"recipientAddress\":\"四川省成都市双流区西航港街道花样年·家天下北区15栋1单元1005\",\"recipientName\":\"王**\",\"recipientPhone\":\"13164476553,787\",\"regionName\":\"双流区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":104.017602,\"ypoint\":30.527868},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90045",
      "time": "2026-11-11 22:47:16",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 273,
      "store": "北方大区默认接单门店",
      "trace": "trc_hew",
      "ip": "10.8.205.235",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794408415000,\"delivery\":{\"backupRecipientPhone\":\"191****8426\",\"cityName\":\"成都\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"四川\",\"recipientAddress\":\"四川成都锦江区嘉佰道(3号门)嘉佰道3号门小厨酱酒\",\"recipientName\":\"胡******\",\"recipientPhone\":\"13140365953,932\",\"regionName\":\"锦江区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":104.096134,\"ypoint\":30.634808},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90046",
      "time": "2026-11-11 22:45:04",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 272,
      "store": "北方大区默认接单门店",
      "trace": "trc_hev",
      "ip": "10.7.172.202",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.7,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794408293000,\"delivery\":{\"backupRecipientPhone\":\"156****2713\",\"cityName\":\"唐山\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北\",\"recipientAddress\":\"河北唐山开平区东越河家园106楼3单元501\",\"recipientName\":\"吴\",\"recipientPhone\":\"17897508514,136\",\"regionName\":\"开平区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":118.23821,\"ypoint\":39.614823},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\":\"\",",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90047",
      "time": "2026-11-11 22:40:19",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 271,
      "store": "北方大区默认接单门店",
      "trace": "trc_heu",
      "ip": "10.6.139.169",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794408006000,\"delivery\":{\"backupRecipientPhone\":\"155****5908\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中原区双桥街道榆林润泽苑1号院23幢一单元203\",\"recipientName\":\"赵\",\"recipientPhone\":\"17854158540,219\",\"regionName\":\"中原区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.547517,\"ypoint\":34.84263},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90048",
      "time": "2026-11-11 22:38:24",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 270,
      "store": "北方大区默认接单门店",
      "trace": "trc_het",
      "ip": "10.5.106.136",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794407869000,\"delivery\":{\"backupRecipientPhone\":\"155****5908\",\"cityName\":\"郑州市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中原区双桥街道榆林润泽苑1号院23幢一单元203\",\"recipientName\":\"赵\",\"recipientPhone\":\"18416716698,621\",\"regionName\":\"中原区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":113.547517,\"ypoint\":34.84263},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90049",
      "time": "2026-11-11 22:28:31",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 269,
      "store": "北方大区默认接单门店",
      "trace": "trc_hes",
      "ip": "10.4.73.103",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794407304000,\"delivery\":{\"backupRecipientPhone\":\"151****4421\",\"cityName\":\"郑州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市二七区金水源街道远洋臻园5号楼五号楼一单元2702\",\"recipientName\":\"陈**\",\"recipientPhone\":\"17854139401,314\",\"regionName\":\"二七区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.6343,\"ypoint\":34.660205},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90050",
      "time": "2026-11-11 22:01:39",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 268,
      "store": "北方大区默认接单门店",
      "trace": "trc_her",
      "ip": "10.3.40.70",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.78,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794405685000,\"delivery\":{\"backupRecipientPhone\":\"191****5837\",\"cityName\":\"杭州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省杭州市萧山区北干街道棉悦华庭7幢1801\",\"recipientName\":\"鱼*\",\"recipientPhone\":\"13073634297,567\",\"regionName\":\"萧山区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":120.255344,\"ypoint\":30.174416},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acI",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90051",
      "time": "2026-11-11 21:50:47",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 267,
      "store": "北方大区默认接单门店",
      "trace": "trc_heq",
      "ip": "10.2.7.37",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794405031000,\"delivery\":{\"backupRecipientPhone\":\"151****4473\",\"cityName\":\"唐山市\",\"deliveryTime\":1794542400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省唐山市路南区梁家屯路街道仁泰里七区705-1-502\",\"recipientName\":\"孙*\",\"recipientPhone\":\"18433956037,188\",\"regionName\":\"路南区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":118.137971,\"ypoint\":39.596027},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90052",
      "time": "2026-11-11 21:49:26",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 266,
      "store": "北方大区默认接单门店",
      "trace": "trc_hep",
      "ip": "10.1.230.4",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.37,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794404957000,\"delivery\":{\"backupRecipientPhone\":\"183****0872\",\"cityName\":\"郑州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市金水区丰产路街道橄榄花园1807（放门口，右边电梯不用刷）\",\"recipientName\":\"a\",\"recipientPhone\":\"17854151489,809\",\"regionName\":\"金水区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.705818,\"ypoint\":34.788459},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90053",
      "time": "2026-11-11 21:47:21",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 265,
      "store": "北方大区默认接单门店",
      "trace": "trc_heo",
      "ip": "10.0.197.225",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.24,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794404802000,\"delivery\":{\"backupRecipientPhone\":\"187****8532\",\"cityName\":\"杭州市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省杭州市上城区紫阳街道袁井食品店食品店边上起落杆进去，中河南路74-6裁缝店收\",\"recipientName\":\"小*****\",\"recipientPhone\":\"15658194249,010\",\"regionName\":\"上城区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":120.171961,\"ypoint\":30.235653},\"deliveryExpressType\":0,\"deliveryType\":\"sh",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90054",
      "time": "2026-11-11 21:33:35",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 241,
      "store": "北方大区默认接单门店",
      "trace": "trc_hen",
      "ip": "10.37.173.195",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794404007000,\"delivery\":{\"backupRecipientPhone\":\"156****7797\",\"cityName\":\"石家庄市\",\"deliveryTime\":1794470400000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北省\",\"recipientAddress\":\"河北省石家庄市裕华区建华南街道东南智汇城6号院13-1单元-2203\",\"recipientName\":\"李\",\"recipientPhone\":\"18518321425,348\",\"regionName\":\"裕华区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"12:00~16:00\",\"xpoint\":114.535161,\"ypoint\":37.993672},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90055",
      "time": "2026-11-11 20:57:11",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 240,
      "store": "北方大区默认接单门店",
      "trace": "trc_hem",
      "ip": "10.36.140.162",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.46,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794401814000,\"delivery\":{\"backupRecipientPhone\":\"135****3321\",\"cityName\":\"温州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"浙江省\",\"recipientAddress\":\"浙江省温州市鹿城区大南街道银河大厦A座801\",\"recipientName\":\"钱\",\"recipientPhone\":\"18413514337,595\",\"regionName\":\"鹿城区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":120.666417,\"ypoint\":28.011278},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90056",
      "time": "2026-11-11 20:49:10",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 239,
      "store": "北方大区默认接单门店",
      "trace": "trc_hel",
      "ip": "10.35.107.129",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794401343000,\"delivery\":{\"backupRecipientPhone\":\"176****4829\",\"cityName\":\"长沙市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南省\",\"recipientAddress\":\"湖南省长沙市岳麓区天顶街道尖山安置小区33栋33栋3单元6楼605\",\"recipientName\":\"唐**\",\"recipientPhone\":\"13007414493,133\",\"regionName\":\"岳麓区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.885235,\"ypoint\":28.251302},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discou",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90057",
      "time": "2026-11-11 20:37:19",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 238,
      "store": "北方大区默认接单门店",
      "trace": "trc_hek",
      "ip": "10.34.74.96",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.4,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794400624000,\"delivery\":{\"backupRecipientPhone\":\"185****8543\",\"cityName\":\"郑州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市管城回族区南关街道银基广场3c216\",\"recipientName\":\"李*****\",\"recipientPhone\":\"18416716732,863\",\"regionName\":\"管城回族区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.665328,\"ypoint\":34.742993},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90058",
      "time": "2026-11-11 20:09:05",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 237,
      "store": "北方大区默认接单门店",
      "trace": "trc_hej",
      "ip": "10.33.41.63",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794398938000,\"delivery\":{\"backupRecipientPhone\":\"131****3710\",\"cityName\":\"唐山\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河北\",\"recipientAddress\":\"河北唐山路北区新华1号1号楼四单元1102\",\"recipientName\":\"岳\",\"recipientPhone\":\"18433956027,287\",\"regionName\":\"路北区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":118.154813,\"ypoint\":39.625928},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\":\"\"",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90059",
      "time": "2026-11-11 19:50:07",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 236,
      "store": "北方大区默认接单门店",
      "trace": "trc_hei",
      "ip": "10.32.8.30",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.39,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794397799000,\"delivery\":{\"backupRecipientPhone\":\"183****8480\",\"cityName\":\"长沙\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"湖南\",\"recipientAddress\":\"湖南长沙开福区湖南省妇幼保健院严谨楼三层普儿科\",\"recipientName\":\"索\",\"recipientPhone\":\"13017393774,902\",\"regionName\":\"开福区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":112.983253,\"ypoint\":28.208125},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discounts\":[{\"acId\":",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    },
    {
      "id": "LOG90060",
      "time": "2026-11-11 19:39:13",
      "method": "POST",
      "path": "/openapi/order/push",
      "status": 200,
      "latency": 235,
      "store": "北方大区默认接单门店",
      "trace": "trc_heh",
      "ip": "10.31.231.251",
      "reqBody": "{\"autoDelivery\":false,\"billDay\":0,\"commission\":0.38,\"companyId\":\"3c28d6c4d8d04972815a8e2e0f2f1340\",\"createDate\":1794397143000,\"delivery\":{\"backupRecipientPhone\":\"135****9149\",\"cityName\":\"郑州市\",\"deliveryTime\":1794456000000,\"dinnersNumber\":0,\"dockShippingFee\":0,\"isSelfShipping\":false,\"provinceName\":\"河南省\",\"recipientAddress\":\"河南省郑州市中原区棉纺路街道盛润锦绣城东苑三号楼一单元1701\",\"recipientName\":\"李**\",\"recipientPhone\":\"18620752451,001\",\"regionName\":\"中原区\",\"sendImmediately\":\"2\",\"shipperPhone\":\"\",\"takeTimeQuantums\":\"08:00~12:00\",\"xpoint\":113.622371,\"ypoint\":34.761735},\"deliveryExpressType\":0,\"deliveryType\":\"shsm\",\"discount",
      "resBody": "{\n  \"code\": 0,\n  \"message\": \"success\",\n  \"finish\": 1,\n  \"retry_count\": 1\n}"
    }
  ],
  "auths": [
    {
      "id": "AUTH001",
      "storeId": "",
      "store": "润泽（温州瑞安店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423734",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH002",
      "storeId": "",
      "store": "润泽（金华义乌店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423326",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH003",
      "storeId": "",
      "store": "润泽（湖州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423083",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH004",
      "storeId": "",
      "store": "润泽（宁波店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424177",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH005",
      "storeId": "",
      "store": "润泽（武汉店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423699",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH006",
      "storeId": "",
      "store": "润泽（温州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423631",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH007",
      "storeId": "",
      "store": "润泽（娄底店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423568",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH008",
      "storeId": "",
      "store": "润泽（郑州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424152",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH009",
      "storeId": "",
      "store": "润泽（威海店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424039",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH010",
      "storeId": "",
      "store": "润泽（杭州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423972",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH011",
      "storeId": "",
      "store": "润泽（胶州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243422249",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH012",
      "storeId": "",
      "store": "润泽（上海店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243329152",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH013",
      "storeId": "",
      "store": "润泽（怀化店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243421703",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH014",
      "storeId": "",
      "store": "润泽（重庆店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243421857",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH015",
      "storeId": "",
      "store": "润泽（寿光店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243422506",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH016",
      "storeId": "",
      "store": "润泽（衡阳店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243423060",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH017",
      "storeId": "",
      "store": "润泽（泰州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425522",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH018",
      "storeId": "",
      "store": "润泽（银川店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424286",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH019",
      "storeId": "",
      "store": "润泽（九江店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425356",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH020",
      "storeId": "",
      "store": "润泽（长春店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424895",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH021",
      "storeId": "",
      "store": "润泽（洛阳店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425228",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH022",
      "storeId": "",
      "store": "润泽（南昌店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425161",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH023",
      "storeId": "",
      "store": "润泽（嘉兴店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424984",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH024",
      "storeId": "",
      "store": "润泽（绍兴店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424502",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH025",
      "storeId": "",
      "store": "润泽（石家庄）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425604",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH026",
      "storeId": "",
      "store": "润泽（常州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425652",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH027",
      "storeId": "",
      "store": "润泽（廊坊三河店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425467",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH028",
      "storeId": "",
      "store": "润泽（商丘店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424641",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH029",
      "storeId": "",
      "store": "润泽（阜新店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424445",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH030",
      "storeId": "",
      "store": "润泽（嘉兴桐乡店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425700",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH031",
      "storeId": "",
      "store": "润泽（沈阳店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424688",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH032",
      "storeId": "",
      "store": "润泽（漯河店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424287",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH033",
      "storeId": "",
      "store": "润泽（驻马店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424885",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH034",
      "storeId": "",
      "store": "润泽（金华店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243424720",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH035",
      "storeId": "",
      "store": "润泽（镇江店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426065",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH036",
      "storeId": "",
      "store": "润泽（秦皇岛）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426075",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH037",
      "storeId": "",
      "store": "润泽（无锡店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426384",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH038",
      "storeId": "",
      "store": "润泽（三亚店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426696",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH039",
      "storeId": "",
      "store": "润泽（宿迁店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426812",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH040",
      "storeId": "",
      "store": "润泽（天津仓）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426961",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH041",
      "storeId": "",
      "store": "润泽（南充店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243427116",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH042",
      "storeId": "",
      "store": "润泽（惠州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426800",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH043",
      "storeId": "",
      "store": "润泽（唐山店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426369",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH044",
      "storeId": "",
      "store": "润泽（哈尔滨）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426636",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH045",
      "storeId": "",
      "store": "润泽（扬州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426683",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH046",
      "storeId": "",
      "store": "润泽（保定店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425928",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH047",
      "storeId": "",
      "store": "润泽（南京店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426214",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH048",
      "storeId": "",
      "store": "润泽（沛县店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425857",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH049",
      "storeId": "",
      "store": "润泽（邢台店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425745",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH050",
      "storeId": "",
      "store": "润泽（拉萨店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243425953",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH051",
      "storeId": "",
      "store": "润泽（沧州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243426169",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH052",
      "storeId": "",
      "store": "润泽（南通店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243428994",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH053",
      "storeId": "",
      "store": "润泽（苏州店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243428892",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH054",
      "storeId": "",
      "store": "润泽（成都都江堰店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243427284",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH055",
      "storeId": "",
      "store": "润泽（太原店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243427780",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH056",
      "storeId": "",
      "store": "润泽（佛山店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243428741",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH057",
      "storeId": "",
      "store": "润泽（广安店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243427390",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH058",
      "storeId": "",
      "store": "润泽（西安店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243427528",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH059",
      "storeId": "",
      "store": "润泽（东营店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243428382",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH060",
      "storeId": "",
      "store": "润泽（济南店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "243428604",
      "status": "已授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "心选品牌"
    },
    {
      "id": "AUTH061",
      "storeId": "",
      "store": "上海仓",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "261553615",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH062",
      "storeId": "",
      "store": "DF长沙站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259066575",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH063",
      "storeId": "",
      "store": "DF四川成都站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259079153",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH064",
      "storeId": "",
      "store": "DF广东广州站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259079568",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH065",
      "storeId": "",
      "store": "DF江苏常州站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259083361",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH066",
      "storeId": "",
      "store": "DF四川眉山站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259083616",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH067",
      "storeId": "",
      "store": "DF贵州站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259076485",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH068",
      "storeId": "",
      "store": "DF广西南宁站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259087406",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH069",
      "storeId": "",
      "store": "DF江苏苏州昆山站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259078479",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH070",
      "storeId": "",
      "store": "DF江苏苏州张家港站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259085778",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH071",
      "storeId": "",
      "store": "DF江苏苏州太仓站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259084635",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH072",
      "storeId": "",
      "store": "DF四川乐山站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259084043",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH073",
      "storeId": "",
      "store": "DF江西南昌站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259083034",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH074",
      "storeId": "",
      "store": "DF上海站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259086545",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH075",
      "storeId": "",
      "store": "DF浙江嘉兴站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259086186",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH076",
      "storeId": "",
      "store": "DF重庆站点-送水到府",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "259084300",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH077",
      "storeId": "",
      "store": "润泽（昆明店）",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "260110998",
      "status": "待授权",
      "scope": [
        "自动抓单",
        "商家编码匹配"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH078",
      "storeId": "",
      "store": "CS广东广州站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229985479",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH079",
      "storeId": "",
      "store": "CS重庆站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "231994685",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH080",
      "storeId": "",
      "store": "CS江苏常州站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "231992983",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH081",
      "storeId": "",
      "store": "CS江西南昌站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229986399",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH082",
      "storeId": "",
      "store": "CS四川成都站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229984640",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH083",
      "storeId": "",
      "store": "湖南长沙",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229637643",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH084",
      "storeId": "",
      "store": "CS四川乐山市站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "231994180",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH085",
      "storeId": "",
      "store": "CS贵州站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229979271",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH086",
      "storeId": "",
      "store": "江苏站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "229983223",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH087",
      "storeId": "",
      "store": "CS四川眉山市站点",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "231993868",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH088",
      "storeId": "",
      "store": "江苏无锡站点-鸿蒙雪高端矿泉水",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "238074008",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH089",
      "storeId": "",
      "store": "上海站点-鸿蒙雪高端矿泉水",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "235340407",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    },
    {
      "id": "AUTH090",
      "storeId": "",
      "store": "江苏常州站点-鸿蒙雪高端矿泉水",
      "platform": "抖店即时零售",
      "color": "#111827",
      "abbr": "抖店",
      "shopId": "238073817",
      "status": "待授权",
      "scope": [
        "自动抓单"
      ],
      "expire": "—",
      "lastSync": "—",
      "owner": "爱家中台"
    }
  ],
  "platforms": [
    [
      "抖店即时零售",
      "#111827",
      "DY"
    ],
    [
      "美团外卖",
      "#F2B01E",
      "MT"
    ],
    [
      "饿了么",
      "#2FAE92",
      "EL"
    ],
    [
      "京东到家",
      "#C1463D",
      "JD"
    ],
    [
      "微信小程序",
      "#12695A",
      "WX"
    ]
  ],
  "trend": [
    {
      "date": "2026-10-14",
      "label": "10/14",
      "gmv": 168736,
      "orders": 1159,
      "refund": 31
    },
    {
      "date": "2026-10-15",
      "label": "10/15",
      "gmv": 197007,
      "orders": 991,
      "refund": 0
    },
    {
      "date": "2026-10-16",
      "label": "10/16",
      "gmv": 150500,
      "orders": 1292,
      "refund": 53
    },
    {
      "date": "2026-10-17",
      "label": "10/17",
      "gmv": 231984,
      "orders": 1204,
      "refund": 32
    },
    {
      "date": "2026-10-18",
      "label": "10/18",
      "gmv": 223438,
      "orders": 975,
      "refund": 22
    },
    {
      "date": "2026-10-19",
      "label": "10/19",
      "gmv": 178625,
      "orders": 923,
      "refund": 28
    },
    {
      "date": "2026-10-20",
      "label": "10/20",
      "gmv": 326721,
      "orders": 1223,
      "refund": 0
    },
    {
      "date": "2026-10-21",
      "label": "10/21",
      "gmv": 178139,
      "orders": 1199,
      "refund": 0
    },
    {
      "date": "2026-10-22",
      "label": "10/22",
      "gmv": 139376,
      "orders": 1161,
      "refund": 28
    },
    {
      "date": "2026-10-23",
      "label": "10/23",
      "gmv": 114241,
      "orders": 1255,
      "refund": 0
    },
    {
      "date": "2026-10-24",
      "label": "10/24",
      "gmv": 137635,
      "orders": 1356,
      "refund": 0
    },
    {
      "date": "2026-10-25",
      "label": "10/25",
      "gmv": 106904,
      "orders": 1011,
      "refund": 0
    },
    {
      "date": "2026-10-26",
      "label": "10/26",
      "gmv": 143177,
      "orders": 1062,
      "refund": 0
    },
    {
      "date": "2026-10-27",
      "label": "10/27",
      "gmv": 118656,
      "orders": 950,
      "refund": 0
    },
    {
      "date": "2026-10-28",
      "label": "10/28",
      "gmv": 127416,
      "orders": 975,
      "refund": 0
    },
    {
      "date": "2026-10-29",
      "label": "10/29",
      "gmv": 115371,
      "orders": 893,
      "refund": 33
    },
    {
      "date": "2026-10-30",
      "label": "10/30",
      "gmv": 119475,
      "orders": 1146,
      "refund": 0
    },
    {
      "date": "2026-10-31",
      "label": "10/31",
      "gmv": 143382,
      "orders": 1100,
      "refund": 31
    },
    {
      "date": "2026-11-01",
      "label": "11/1",
      "gmv": 142111,
      "orders": 952,
      "refund": 14
    },
    {
      "date": "2026-11-02",
      "label": "11/2",
      "gmv": 175755,
      "orders": 842,
      "refund": 0
    },
    {
      "date": "2026-11-03",
      "label": "11/3",
      "gmv": 116517,
      "orders": 773,
      "refund": 0
    },
    {
      "date": "2026-11-04",
      "label": "11/4",
      "gmv": 115498,
      "orders": 854,
      "refund": 33
    },
    {
      "date": "2026-11-05",
      "label": "11/5",
      "gmv": 94274,
      "orders": 795,
      "refund": 19
    },
    {
      "date": "2026-11-06",
      "label": "11/6",
      "gmv": 116945,
      "orders": 988,
      "refund": 0
    },
    {
      "date": "2026-11-07",
      "label": "11/7",
      "gmv": 119394,
      "orders": 896,
      "refund": 0
    },
    {
      "date": "2026-11-08",
      "label": "11/8",
      "gmv": 113542,
      "orders": 729,
      "refund": 0
    },
    {
      "date": "2026-11-09",
      "label": "11/9",
      "gmv": 96169,
      "orders": 683,
      "refund": 33
    },
    {
      "date": "2026-11-10",
      "label": "11/10",
      "gmv": 125821,
      "orders": 823,
      "refund": 0
    },
    {
      "date": "2026-11-11",
      "label": "11/11",
      "gmv": 91482,
      "orders": 774,
      "refund": 0
    },
    {
      "date": "2026-11-12",
      "label": "11/12",
      "gmv": 75916,
      "orders": 458,
      "refund": 0
    }
  ],
  "channelShare": [
    {
      "name": "门店点单",
      "value": 73.7,
      "color": "#12695A"
    },
    {
      "name": "爱家中台",
      "value": 16.5,
      "color": "#2FAE92"
    },
    {
      "name": "门店POS",
      "value": 7.2,
      "color": "#C9A227"
    },
    {
      "name": "微信小程序",
      "value": 2.5,
      "color": "#3A6DB3"
    }
  ],
  "categoryShare": [
    {
      "name": "水站补货专用商品",
      "value": 83.2,
      "color": "#12695A"
    },
    {
      "name": "水达达商品",
      "value": 11.7,
      "color": "#2FAE92"
    },
    {
      "name": "品牌分类",
      "value": 3.8,
      "color": "#C9A227"
    },
    {
      "name": "一级分类",
      "value": 1,
      "color": "#3A6DB3"
    },
    {
      "name": "本地水",
      "value": 0.3,
      "color": "#C1463D"
    },
    {
      "name": "通用商品分类",
      "value": 0,
      "color": "#7C8F88"
    }
  ],
  "funnel": [
    {
      "name": "进店访问",
      "value": 129139,
      "rate": "100%",
      "est": true
    },
    {
      "name": "商品浏览",
      "value": 81358,
      "rate": "63%",
      "est": true
    },
    {
      "name": "加购",
      "value": 40117,
      "rate": "49.3%",
      "est": true
    },
    {
      "name": "提交订单",
      "value": 29716,
      "rate": "74.1%"
    },
    {
      "name": "支付成功",
      "value": 29702,
      "rate": "100%"
    },
    {
      "name": "复购",
      "value": 5304,
      "rate": "28%",
      "note": "30 天内下单 ≥2 次的会员数"
    }
  ],
  "heatmap": [
    {
      "day": "周一",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 313
        },
        {
          "hour": "11",
          "value": 282
        },
        {
          "hour": "12",
          "value": 298
        },
        {
          "hour": "13",
          "value": 263
        },
        {
          "hour": "14",
          "value": 280
        },
        {
          "hour": "15",
          "value": 278
        },
        {
          "hour": "16",
          "value": 246
        },
        {
          "hour": "17",
          "value": 239
        },
        {
          "hour": "18",
          "value": 202
        },
        {
          "hour": "19",
          "value": 228
        },
        {
          "hour": "20",
          "value": 234
        },
        {
          "hour": "21",
          "value": 210
        }
      ]
    },
    {
      "day": "周二",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 243
        },
        {
          "hour": "11",
          "value": 282
        },
        {
          "hour": "12",
          "value": 284
        },
        {
          "hour": "13",
          "value": 259
        },
        {
          "hour": "14",
          "value": 216
        },
        {
          "hour": "15",
          "value": 265
        },
        {
          "hour": "16",
          "value": 253
        },
        {
          "hour": "17",
          "value": 228
        },
        {
          "hour": "18",
          "value": 212
        },
        {
          "hour": "19",
          "value": 189
        },
        {
          "hour": "20",
          "value": 224
        },
        {
          "hour": "21",
          "value": 198
        }
      ]
    },
    {
      "day": "周三",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 238
        },
        {
          "hour": "11",
          "value": 262
        },
        {
          "hour": "12",
          "value": 261
        },
        {
          "hour": "13",
          "value": 242
        },
        {
          "hour": "14",
          "value": 215
        },
        {
          "hour": "15",
          "value": 305
        },
        {
          "hour": "16",
          "value": 281
        },
        {
          "hour": "17",
          "value": 268
        },
        {
          "hour": "18",
          "value": 317
        },
        {
          "hour": "19",
          "value": 285
        },
        {
          "hour": "20",
          "value": 310
        },
        {
          "hour": "21",
          "value": 337
        }
      ]
    },
    {
      "day": "周四",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 391
        },
        {
          "hour": "11",
          "value": 425
        },
        {
          "hour": "12",
          "value": 370
        },
        {
          "hour": "13",
          "value": 318
        },
        {
          "hour": "14",
          "value": 311
        },
        {
          "hour": "15",
          "value": 299
        },
        {
          "hour": "16",
          "value": 281
        },
        {
          "hour": "17",
          "value": 317
        },
        {
          "hour": "18",
          "value": 288
        },
        {
          "hour": "19",
          "value": 278
        },
        {
          "hour": "20",
          "value": 283
        },
        {
          "hour": "21",
          "value": 304
        }
      ]
    },
    {
      "day": "周五",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 304
        },
        {
          "hour": "11",
          "value": 381
        },
        {
          "hour": "12",
          "value": 352
        },
        {
          "hour": "13",
          "value": 329
        },
        {
          "hour": "14",
          "value": 294
        },
        {
          "hour": "15",
          "value": 278
        },
        {
          "hour": "16",
          "value": 249
        },
        {
          "hour": "17",
          "value": 214
        },
        {
          "hour": "18",
          "value": 233
        },
        {
          "hour": "19",
          "value": 251
        },
        {
          "hour": "20",
          "value": 237
        },
        {
          "hour": "21",
          "value": 232
        }
      ]
    },
    {
      "day": "周六",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 379
        },
        {
          "hour": "11",
          "value": 380
        },
        {
          "hour": "12",
          "value": 344
        },
        {
          "hour": "13",
          "value": 347
        },
        {
          "hour": "14",
          "value": 293
        },
        {
          "hour": "15",
          "value": 277
        },
        {
          "hour": "16",
          "value": 270
        },
        {
          "hour": "17",
          "value": 281
        },
        {
          "hour": "18",
          "value": 283
        },
        {
          "hour": "19",
          "value": 303
        },
        {
          "hour": "20",
          "value": 295
        },
        {
          "hour": "21",
          "value": 279
        }
      ]
    },
    {
      "day": "周日",
      "cells": [
        {
          "hour": "09",
          "value": 0
        },
        {
          "hour": "10",
          "value": 0
        },
        {
          "hour": "11",
          "value": 0
        },
        {
          "hour": "12",
          "value": 0
        },
        {
          "hour": "13",
          "value": 0
        },
        {
          "hour": "14",
          "value": 0
        },
        {
          "hour": "15",
          "value": 0
        },
        {
          "hour": "16",
          "value": 0
        },
        {
          "hour": "17",
          "value": 0
        },
        {
          "hour": "18",
          "value": 0
        },
        {
          "hour": "19",
          "value": 0
        },
        {
          "hour": "20",
          "value": 0
        },
        {
          "hour": "21",
          "value": 0
        }
      ]
    }
  ],
  "afterSaleReasons": [
    {
      "name": "买多了/买错了",
      "value": 29,
      "count": 485
    },
    {
      "name": "计划有变，暂时不需要了",
      "value": 23,
      "count": 394
    },
    {
      "name": "未填写",
      "value": 15,
      "count": 248
    },
    {
      "name": "快递/物流一直未送到",
      "value": 15,
      "count": 247
    },
    {
      "name": "拍错/多拍/不喜欢",
      "value": 11,
      "count": 189
    },
    {
      "name": "其他",
      "value": 8,
      "count": 131
    }
  ],
  "competitors": [
    {
      "short": "润泽心选",
      "name": "润泽心选",
      "pos": "东方美学 · 心选生活方式",
      "color": "#12695A",
      "tier": "我方",
      "stores": 60,
      "fans": "128w",
      "voice": 27.5,
      "rating": 4.7,
      "newSku": 4.6,
      "discount": 6.8
    },
    {
      "short": "野兽派",
      "name": "野兽派 THE BEAST",
      "pos": "生活方式美学 · 家居香氛",
      "color": "#3A6DB3",
      "tier": "头部",
      "stores": 38,
      "fans": "326w",
      "voice": 24.2,
      "rating": 4.6,
      "newSku": 5.8,
      "discount": 12.4
    },
    {
      "short": "观夏",
      "name": "观夏 To Summer",
      "pos": "东方植物 · 香氛系",
      "color": "#B9892F",
      "tier": "头部",
      "stores": 22,
      "fans": "182w",
      "voice": 18.6,
      "rating": 4.8,
      "newSku": 3.2,
      "discount": 8.5
    },
    {
      "short": "闻献",
      "name": "闻献 DOCUMENTS",
      "pos": "高端浓香 · 香氛系",
      "color": "#C1463D",
      "tier": "腰部",
      "stores": 9,
      "fans": "96w",
      "voice": 11.8,
      "rating": 4.7,
      "newSku": 1.8,
      "discount": 5.2
    },
    {
      "short": "超级植物",
      "name": "超级植物公司",
      "pos": "创意绿植 · 周边生态",
      "color": "#7C8F88",
      "tier": "新锐",
      "stores": 6,
      "fans": "58w",
      "voice": 6.4,
      "rating": 4.5,
      "newSku": 4.1,
      "discount": 9.8
    }
  ],
  "voiceShare": [
    {
      "name": "润泽心选",
      "value": 27.5,
      "color": "#12695A"
    },
    {
      "name": "野兽派",
      "value": 24.2,
      "color": "#3A6DB3"
    },
    {
      "name": "观夏",
      "value": 18.6,
      "color": "#B9892F"
    },
    {
      "name": "闻献",
      "value": 11.8,
      "color": "#C1463D"
    },
    {
      "name": "超级植物",
      "value": 6.4,
      "color": "#7C8F88"
    },
    {
      "name": "其他品牌",
      "value": 11.5,
      "color": "#D8E5E0"
    }
  ],
  "voiceTrend": {
    "labels": [
      "8/18",
      "8/25",
      "9/1",
      "9/8",
      "9/15",
      "9/22",
      "9/29",
      "10/6",
      "10/13",
      "10/20",
      "10/27",
      "11/3",
      "11/10"
    ],
    "series": [
      {
        "name": "润泽心选",
        "color": "#12695A",
        "values": [
          117,
          121,
          124,
          135,
          138,
          142,
          146,
          149,
          153,
          156,
          160,
          164,
          167
        ]
      },
      {
        "name": "野兽派",
        "color": "#3A6DB3",
        "values": [
          175,
          176,
          176,
          184,
          184,
          185,
          185,
          186,
          186,
          187,
          187,
          188,
          188
        ]
      },
      {
        "name": "观夏",
        "color": "#B9892F",
        "values": [
          141,
          142,
          143,
          143,
          144,
          159,
          160,
          161,
          162,
          163,
          164,
          165,
          166
        ]
      },
      {
        "name": "闻献",
        "color": "#C1463D",
        "values": [
          79,
          79,
          79,
          82,
          82,
          82,
          81,
          81,
          81,
          81,
          81,
          81,
          81
        ]
      },
      {
        "name": "超级植物",
        "color": "#7C8F88",
        "values": [
          64,
          64,
          64,
          64,
          64,
          64,
          64,
          64,
          65,
          65,
          65,
          65,
          78
        ]
      }
    ]
  },
  "priceBands": [
    {
      "cat": "水站补货专用商品",
      "note": "真实均价（近30天心选订单）",
      "rows": {
        "润泽心选": 1046,
        "野兽派": 1485,
        "观夏": 1684,
        "闻献": 2720,
        "超级植物": 858
      }
    },
    {
      "cat": "水达达商品",
      "note": "我方真实均价 · 竞品为市场估算",
      "rows": {
        "润泽心选": 33,
        "野兽派": 47,
        "观夏": 53,
        "闻献": 86,
        "超级植物": 27
      }
    },
    {
      "cat": "品牌分类",
      "note": "我方真实均价 · 竞品为市场估算",
      "rows": {
        "润泽心选": 51,
        "野兽派": 72,
        "观夏": 82,
        "闻献": 133,
        "超级植物": 42
      }
    },
    {
      "cat": "一级分类",
      "note": "我方真实均价 · 竞品为市场估算",
      "rows": {
        "润泽心选": 45,
        "野兽派": 64,
        "观夏": 72,
        "闻献": 117,
        "超级植物": 37
      }
    },
    {
      "cat": "本地水",
      "note": "我方真实均价 · 竞品为市场估算",
      "rows": {
        "润泽心选": 31,
        "野兽派": 44,
        "观夏": 50,
        "闻献": 81,
        "超级植物": 25
      }
    }
  ],
  "benchProducts": [
    {
      "cat": "水站补货专用商品",
      "mine": "百岁山饮用天然矿泉水570ml*24瓶",
      "myPrice": 45,
      "comp": "野兽派 THE BEAST",
      "bench": "同类对标 SKU（市场估算）",
      "price": 61,
      "note": "我方均价低于对标竞品约 26%，建议保持性价比心智"
    },
    {
      "cat": "水站补货专用商品",
      "mine": "景田矿泉水15L*1桶（一次性桶）",
      "myPrice": 14,
      "comp": "野兽派 THE BEAST",
      "bench": "同类对标 SKU（市场估算）",
      "price": 19,
      "note": "我方均价低于对标竞品约 26%，建议保持性价比心智"
    },
    {
      "cat": "水站补货专用商品",
      "mine": "百岁山饮用天然矿泉水348ml*24瓶",
      "myPrice": 30,
      "comp": "野兽派 THE BEAST",
      "bench": "同类对标 SKU（市场估算）",
      "price": 41,
      "note": "我方均价低于对标竞品约 26%，建议保持性价比心智"
    },
    {
      "cat": "水站补货专用商品",
      "mine": "娃哈哈纯净水(塑膜）5.5*4桶",
      "myPrice": 32,
      "comp": "野兽派 THE BEAST",
      "bench": "同类对标 SKU（市场估算）",
      "price": 43,
      "note": "我方均价低于对标竞品约 26%，建议保持性价比心智"
    }
  ],
  "compMoves": [],
  "swot": {
    "s": [
      "全渠道授权统一运营，商品 / 订单 / 库存实时同步",
      "会员复购率 28%（近 30 天真实口径）",
      "自有中台承接 16.5% 的交易额"
    ],
    "w": [
      "高端价格带（竞品均价 2 倍以上）存在空缺",
      "内容种草与联名营销投入低于头部竞品",
      "门店集中度高，Top 3 门店贡献过半 GMV"
    ],
    "o": [
      "头部竞品折扣率上升，中端客群对性价比敏感度提高",
      "即时零售渠道增长快，抖店授权门店持续扩张",
      "复购会员占比 28%，会员精细化运营空间大"
    ],
    "t": [
      "头部竞品加速华东开店",
      "即时零售渠道价格战拉低毛利",
      "竞品联名营销频繁，稀释品牌心智"
    ]
  },
  "today": {
    "gmv": 75916,
    "orders": 458,
    "aov": 166,
    "refundRate": 0,
    "gmvDelta": -17,
    "ordersDelta": -40.8,
    "aovDelta": 0,
    "refundDelta": 0,
    "refundSum30": 357,
    "gmvSum30": 4304207,
    "refundRate30": 0.01,
    "repeatRate": 28,
    "members": 18724,
    "repeat": 5304
  }
};
})();
