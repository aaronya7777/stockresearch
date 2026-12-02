/** 旧演示分类，不是已确认的六个行业。 */
export const INDUSTRIES = ['科技与AI', '医药与医疗', '新能源', '金融', '消费', '能源与资源', '高端制造与军工']

export const PULSE_NAMES = [
  '上证指数',
  '深证成指',
  '创业板指',
  '沪深300',
  '科创50',
  '中证1000',
  '纳斯达克指数',
  '标普500',
  '恒生指数',
  '日经225',
  '布伦特原油',
  'WTI原油',
  '黄金',
  '美元兑人民币',
  '美国10年期国债收益率',
]

const PULSE_BASE = [3360, 10410, 2130, 3860, 930, 5960, 17000, 5350, 18800, 38500, 76, 73, 2340, 7.2, 4.2]

export const NEWS = [
  ['经济', '利率变化如何传导至企业融资成本', '跟踪债券收益率与企业新增借款成本，结合财报观察利息支出。'],
  ['科技', '从订单到收入，观察算力设备的交付周期', '订单并非确认收入。比较合同负债、交付进度与应收账款的变化。'],
  ['政治与政策', '产业政策发布后应关注哪些细节', '核对实施日期、覆盖行业与适用条件，再评估潜在影响。'],
  ['军事与地缘政治', '航线变化对供应链的影响路径', '运输时间、保费与库存周转是可分别验证的观察点。'],
] as const

export const NAV = ['晨报总览', '市场行情', '行业研究', '全球新闻', '历史简报'] as const

export const CLUES = [
  '比较宽基指数的表现分化',
  '观察行业订单与现金流',
  '复核估值指标的适用条件',
  '辨别利率变化的传导路径',
  '核对公司分红与披露日期',
]

export function sampleSeries(index: number): number[] {
  return Array.from({ length: 90 }, (_, day) =>
    +(
      PULSE_BASE[index] *
      (0.97 + day / 3000 + Math.sin(day * 1.23 + index) * 0.004 + Math.sin(day * 0.31 + index) * 0.009)
    ).toFixed(index > 12 ? 3 : 2),
  )
}

export function hashHref(route: string): string {
  return `#${encodeURIComponent(route)}`
}
