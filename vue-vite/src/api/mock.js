/**
 * 本地 mock 数据 + axios adapter。
 * 真实项目里这个文件会被删掉，http.js 走网关即可。
 */

export const overview = {
  totalAsset: 1286504.32,
  todayProfit: 3268.15,
  holdingFunds: 6,
  annualReturn: 8.42,
  trend: {
    dates: ['06-03', '06-10', '06-17', '06-24', '07-01', '07-08', '07-15', '07-22', '07-29', '08-05', '08-12', '08-19'],
    values: [1120000, 1132600, 1148300, 1139100, 1162400, 1180300, 1171200, 1204600, 1221800, 1215300, 1256400, 1286504]
  },
  allocation: [
    { name: '指数型', value: 486000 },
    { name: '混合型', value: 352000 },
    { name: '债券型', value: 268000 },
    { name: '货币型', value: 180504 }
  ]
}

export const funds = [
  { code: '012345', name: '稳健增利混合 A', type: '混合型', risk: 'R3', nav: 1.8421, dayChange: 0.62, monthChange: 4.82, scale: 128.6, manager: '李明远' },
  { code: '023456', name: '沪深 300 指数增强', type: '指数型', risk: 'R4', nav: 2.3178, dayChange: 1.26, monthChange: 6.35, scale: 96.4, manager: '周海' },
  { code: '034567', name: '中短债债券 C', type: '债券型', risk: 'R2', nav: 1.1265, dayChange: 0.04, monthChange: 0.86, scale: 254.9, manager: '陈静' },
  { code: '045678', name: '科技创新混合', type: '混合型', risk: 'R4', nav: 3.0924, dayChange: -0.85, monthChange: 8.12, scale: 68.2, manager: '赵一鸣' },
  { code: '056789', name: '消费升级股票 A', type: '股票型', risk: 'R4', nav: 2.6603, dayChange: -1.42, monthChange: -2.34, scale: 42.7, manager: '孙晓' },
  { code: '067890', name: '货币宝 A', type: '货币型', risk: 'R1', nav: 1.0002, dayChange: 0.01, monthChange: 0.18, scale: 512.3, manager: '王倩' },
  { code: '078901', name: '港股通精选', type: '指数型', risk: 'R5', nav: 0.8742, dayChange: 2.08, monthChange: 9.46, scale: 35.1, manager: '林川' },
  { code: '089012', name: '纯债一年定开', type: '债券型', risk: 'R2', nav: 1.0731, dayChange: 0.02, monthChange: 0.54, scale: 187.5, manager: '何雨' }
]

export const activities = [
  {
    id: 'act-1001',
    title: '新客理财礼 · 首投加息 2%',
    tag: '新手专享',
    status: '进行中',
    start: '2026-12-01',
    end: '2026-12-31',
    reward: '88 元现金',
    joinCount: 12840,
    summary: '首次完成任意基金申购，持有满 7 天即可获得加息券与现金红包。'
  },
  {
    id: 'act-1002',
    title: '定投挑战赛 · 连续 4 周不停投',
    tag: '定投',
    status: '进行中',
    start: '2026-12-08',
    end: '2027-01-05',
    reward: '最高 200 元',
    joinCount: 6432,
    summary: '每周完成一次定投即算达标，连续 4 周额外抽奖，中途补投不计数。'
  },
  {
    id: 'act-1003',
    title: '年末收益冲榜 · 晒持仓赢好礼',
    tag: '社区',
    status: '未开始',
    start: '2026-12-25',
    end: '2027-01-10',
    reward: '京东卡 / 会员年卡',
    joinCount: 921,
    summary: '在社区发布持仓截图并带上活动话题，按点赞数排名发放奖励。'
  },
  {
    id: 'act-1004',
    title: '债券基金 0 申购费',
    tag: '费率优惠',
    status: '进行中',
    start: '2026-11-15',
    end: '2026-12-31',
    reward: '申购费全免',
    joinCount: 30217,
    summary: '活动期间申购任意债券型基金，申购费率降至 0。'
  },
  {
    id: 'act-1005',
    title: '邀请好友 · 双方各得 30 元',
    tag: '邀请',
    status: '进行中',
    start: '2026-10-01',
    end: '2026-12-31',
    reward: '30 元 / 人',
    joinCount: 8546,
    summary: '好友通过你的专属链接注册并完成首次申购，双方各得 30 元现金。'
  },
  {
    id: 'act-1006',
    title: '双十一理财节 · 全场费率 1 折',
    tag: '限时',
    status: '已结束',
    start: '2026-11-01',
    end: '2026-11-12',
    reward: '费率 1 折',
    joinCount: 51230,
    summary: '活动已结束，奖励已发放至账户余额。'
  }
]

const activityDetail = {
  'act-1001': {
    rules: `## 活动规则

1. 活动对象：注册未满 30 天且未完成过申购的新用户；
2. 参与方式：活动期间完成任意基金申购，单笔金额不低于 **100 元**；
3. 奖励发放：持有满 7 天后，加息券自动到账，现金红包 3 个工作日内发放；
4. 每人限参与一次，同一身份证下的账户视为同一用户。

| 奖励档位 | 申购金额 | 奖励 |
| --- | --- | --- |
| 一档 | 100 ~ 999 元 | 18 元现金 |
| 二档 | 1000 ~ 4999 元 | 48 元现金 |
| 三档 | 5000 元及以上 | 88 元现金 + 2% 加息券 |

> 风险提示：基金有风险，投资需谨慎。本活动不构成投资建议。`,
    progress: 62,
    joined: 12840,
    target: 20000,
    steps: [
      { title: '报名活动', time: '2026-12-01 00:00', done: true },
      { title: '完成首次申购', time: '2026-12-12 10:24', done: true },
      { title: '持有满 7 天', time: '待完成', done: false },
      { title: '奖励自动发放', time: '待完成', done: false }
    ]
  },
  'act-1002': {
    rules: `## 定投挑战赛规则

- 报名后在活动页设置定投计划，周期可选择每周或每两周；
- 连续 **4 周** 按时扣款视为完赛，扣款失败可补投，但补投不计入连续周数；
- 完赛后按累计定投金额排名，前 100 名额外获得奖励。

\`\`\`text
完赛奖励 = 基础奖励 50 元 + 排名奖励（0 ~ 150 元）
\`\`\`

奖励在活动结束后 7 个工作日内发放。`,
    progress: 35,
    joined: 6432,
    target: 10000,
    steps: [
      { title: '报名活动', time: '2026-12-08 09:12', done: true },
      { title: '设置定投计划', time: '2026-12-08 09:15', done: true },
      { title: '累计完成 4 次扣款', time: '进行中（1/4）', done: false },
      { title: '排名与发奖', time: '待完成', done: false }
    ]
  }
}

function findActivityDetail(id) {
  return activityDetail[id] || activityDetail['act-1001']
}

function chatReply(question) {
  if (/活动|奖励|参与/.test(question)) {
    return `目前有 **5 个进行中** 的活动，推荐先看这两个：

1. 新客理财礼 · 首投加息 2%（12-31 截止）
2. 定投挑战赛 · 连续 4 周不停投（01-05 截止）

活动入口在左侧「活动列表」，点进详情可以看到完整规则和 PDF 协议。`
  }
  if (/风险|R[1-5]/.test(question)) {
    return `风险等级从 R1 到 R5 递增：

| 等级 | 类型 | 适合人群 |
| --- | --- | --- |
| R1 | 货币型 | 追求本金安全 |
| R2 | 债券型 | 能接受小幅波动 |
| R3 | 混合型 | 有一定风险承受力 |
| R4 | 股票型 | 能承受较大回撤 |
| R5 | 杠杆/衍生品 | 专业投资者 |

你当前持仓集中在 R3 ~ R4，建议留出 10% ~ 20% 的货币基金做缓冲。`
  }
  if (/定投|加仓|买入/.test(question)) {
    return `定投的建议是「宽基指数 + 固定周期 + 不预测点位」：

- 周期：每周或每两周，避开工资日集中扣款；
- 金额：月结余的 20% ~ 30%，不影响日常现金流；
- 止盈：年化收益超过 **15%** 时可以先落袋一半。

小提示：本页所有数据都来自 axios + mock adapter，接真实接口只需要删掉 adapter 那一行。`
  }
  return `收到，你的问题是：「${question}」。

我可以帮你做这几类事：

1. 解读基金持仓与收益走势；
2. 对比不同风险等级的产品；
3. 梳理活动规则和奖励发放时间。

换个更具体的问法试试，比如「R4 的基金适合定投吗」。`
}

function resolveMock(url, method, config) {
  const path = url.split('?')[0]

  if (method === 'get' && path === '/overview') return overview
  if (method === 'get' && path === '/funds') {
    const type = config.params?.type
    return type && type !== '全部' ? funds.filter((item) => item.type === type) : funds
  }
  if (method === 'get' && path === '/activities') {
    const { keyword = '', status = '全部' } = config.params || {}
    return activities.filter((item) => {
      const matchStatus = status === '全部' || item.status === status
      const matchKeyword = !keyword || item.title.includes(keyword) || item.summary.includes(keyword)
      return matchStatus && matchKeyword
    })
  }
  const detailMatch = path.match(/^\/activities\/([\w-]+)$/)
  if (method === 'get' && detailMatch) {
    const id = detailMatch[1]
    const base = activities.find((item) => item.id === id) || activities[0]
    return { ...base, ...findActivityDetail(id) }
  }
  if (method === 'post' && path === '/chat') {
    const question = config.data ? JSON.parse(config.data).question : ''
    return { answer: chatReply(question) }
  }

  throw new Error(`mock 未匹配到接口：${method.toUpperCase()} ${path}`)
}

/** axios 自定义 adapter：返回值结构与真实响应一致，拦截器照常生效 */
export function mockAdapter(config) {
  const method = (config.method || 'get').toLowerCase()
  const delay = 120 + Math.round(Math.random() * 180)

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const data = resolveMock(config.url || '', method, config)
        resolve({ data, status: 200, statusText: 'OK', headers: {}, config })
      } catch (error) {
        reject(new Error(error.message))
      }
    }, delay)
  })
}
