import briefR2 from '../data/2026-12-02-r2.json'
import type { Brief, IndexQuote, WatchStock } from '../types'

export type DataKind = '晨报记录' | '演示数据' | '暂无数据'

export interface MarketMetric {
  name: string
  close: string | null
  changePct: number | null
  kind: DataKind
}

export interface ResearchEvent {
  id: string
  title: string
  publishedAt: string
  sourceName: string
  sourceUrl?: string
  subjects: string[]
  importance: '高' | '中'
  direction: '正' | '负' | '分化'
  summary: string
  kind: '晨报记录'
  role: '客观数据' | '分析意见'
  review: boolean
}

export interface Mention {
  market: 'A股' | '美股'
  symbol: string
  name: string
  changePct: number | null
  changeLabel: string
  theme: string
  why: string
  price: null
  priceKind: '暂无数据'
}

const brief = briefR2 as Brief

export const MARKET_STATUS = {
  session: '非交易时段',
  tradeDate: '2026-12-01',
  asOf: '最近交易日 2026-12-01 收盘',
  updatedAt: '2026-12-02 晨报 r2',
  quality: '部分数据',
  note: '下列点位来自晨报整理的上一交易日收盘，不是实时行情。北证指数、全市场涨跌家数未接入。',
}

const INDEX_ORDER = ['上证指数', '深证成指', '创业板指', '纳斯达克', '标普500', '道琼斯', '费城半导体']

export const CORE_METRICS: MarketMetric[] = [
  ...INDEX_ORDER.map((name) => {
    const item = (brief.indices ?? []).find((quote) => quote.name === name)
    if (!item) return { name, close: null, changePct: null, kind: '暂无数据' as const }
    return { name, close: formatClose(item), changePct: item.changePct, kind: '晨报记录' as const }
  }),
  { name: '北证50', close: null, changePct: null, kind: '暂无数据' },
]

export const BRIEF_POINTS = (brief.sections ?? []).map((section) => ({
  title: section.title,
  text: `${section.body.split('。')[0]}。`,
  source: section.source ?? null,
}))

export const TURNOVER = {
  label: '沪深成交额',
  value: '约 1.90 万亿元',
  kind: '晨报记录' as const,
  note: '创业板成交已计入深市，不能再加一次。',
  sourceUrl: 'https://www.cnfin.com/gs-lb/detail/20261201/4502789_1.html',
}

export const BREADTH = {
  label: '全市场上涨 / 下跌家数',
  value: null as null,
  kind: '暂无数据' as const,
}

export const FORMAL_LIST_NOTE =
  '正式名单 60 只 A 股，六个行业各 10 只。比亚迪只在新能源。消费第 8 只是安井食品 603345.SH。不含厦门钨业，本轮没有北交所公司。未核验的财务、估值和事件显示暂无数据。'

const CNFIN = 'https://www.cnfin.com/gs-lb/detail/20261201/4502789_1.html'
const AP = 'https://apnews.com/article/wall-street-stocks-dow-nasdaq-75aba9fb5759b3e8046092cf4f69f3f3'

export const EVENTS: ResearchEvent[] = [
  {
    id: 're-sector',
    title: '稀土永磁概念上涨 5.03%，涨幅居首',
    publishedAt: '2026-12-01 A股收盘',
    sourceName: '晨报引述收盘报道',
    sourceUrl: CNFIN,
    subjects: ['稀土永磁', '600111.SH', '000831.SZ'],
    importance: '高',
    direction: '正',
    summary: '43 家上涨，主力净流入 20.17 亿元，其中 7 家超过 1 亿元。这是板块事实，不是全市场涨跌家数。',
    kind: '晨报记录',
    role: '客观数据',
    review: false,
  },
  {
    id: 'jiuyang',
    title: '九阳股份跌停，处在重点监控',
    publishedAt: '2026-12-01 A股收盘',
    sourceName: '晨报 r2',
    subjects: ['002242.SZ 九阳股份'],
    importance: '高',
    direction: '负',
    summary: '高位连板兑现压力集中释放。建议即时复核，尚未写入任何正式名单。',
    kind: '晨报记录',
    role: '分析意见',
    review: true,
  },
  {
    id: 'quanzhu',
    title: '全筑股份停牌核查',
    publishedAt: '2026-12-01 开市起',
    sourceName: '晨报 r2',
    subjects: ['全筑股份'],
    importance: '高',
    direction: '负',
    summary: '10 天 8 板之后，自 2026-12-01 开市起停牌核查。代码未在晨报中单列，这里不补代码。',
    kind: '晨报记录',
    role: '分析意见',
    review: true,
  },
  {
    id: 'kelan',
    title: '科蓝软件被实施 ST 风险警示',
    publishedAt: '2026-12-01',
    sourceName: '晨报 r2',
    subjects: ['科蓝软件'],
    importance: '高',
    direction: '负',
    summary: '收到处罚告知后被实施 ST 风险警示。代码未在晨报中单列，这里不补代码。',
    kind: '晨报记录',
    role: '分析意见',
    review: true,
  },
  {
    id: 'us-sox',
    title: '费城半导体上涨 4.71%，算力与存储扩散',
    publishedAt: '2026-12-01 美东收盘',
    sourceName: '晨报 r2',
    sourceUrl: AP,
    subjects: ['AMD', 'MU', '费城半导体'],
    importance: '中',
    direction: '分化',
    summary: 'AMD +8.40%，MU +5.96%。美股只作全球对标，不占 A 股正式观察名额。NVDA +2.70%，政府持股传闻未经证实。',
    kind: '晨报记录',
    role: '客观数据',
    review: false,
  },
]

export const REVIEWS = [
  { id: 'monthly', title: '月度常规复核', state: '未排期', detail: '没有待你确认的月度名单变更。' },
  { id: 'quarterly', title: '季度深度复核', state: '未排期', detail: '没有待你确认的季度名单变更。' },
  {
    id: 'immediate',
    title: '重大事件即时复核',
    state: '建议，未生效',
    detail: '九阳股份、真视通、全筑股份、科蓝软件进入复核建议。未确认前不改变正式名单。',
  },
]

const extraMentions: Mention[] = [
  mention('A股', '000831.SZ', '中国稀土',  null, '涨停，净流入 2.88 亿元', '稀土永磁', '板块内涨停且净流入超过 1 亿元。'),
  mention('A股', '600392.SH', '盛和资源', null, '涨停，净流入 1.36 亿元', '稀土永磁', '板块内涨停且净流入超过 1 亿元。'),
  mention('A股', '600259.SH', '中稀有色', null, '涨停', '稀土永磁', '晨报记录涨停，未单列净流入金额。'),
  mention('A股', '600980.SH', '北矿科技', null, '涨停', '稀土永磁', '晨报记录涨停，未单列净流入金额。'),
  mention('A股', '600549.SH', '厦门钨业', null, '净流入 2.91 亿元', '稀土永磁', '净流入居前，晨报未给出涨跌幅。'),
  mention('A股', '301141.SZ', '中科磁业', null, '20cm 涨停', '稀土永磁', '弹性品种。'),
  mention('A股', '836961.BJ', '西磁科技', 27.13, '+27.13%', '稀土永磁', '北交所弹性品种。'),
  mention('A股', '836807.BJ', '奔朗新材', 19.43, '+19.43%', '稀土永磁', '北交所弹性品种。'),
  mention('A股', '300127.SZ', '银河磁体', 19.26, '+19.26%', '稀土永磁', '磁材弹性品种。'),
  mention('美股', 'MRVL', '迈威尔', 6.03, '+6.03%', 'AI算力芯片', '美股对标，不占 A 股名额。'),
  mention('美股', 'INTC', '英特尔', 5.64, '+5.64%', 'AI算力芯片', '美股对标，不占 A 股名额。'),
  mention('美股', 'NVDA', '英伟达', 2.7, '+2.70%', 'AI算力芯片', '涨幅落后；政府持股传闻未经证实。'),
  mention('美股', 'STX', '希捷', null, '涨幅超过 5%', '存储芯片', '晨报给了区间，没有精确到小数。'),
  mention('美股', 'WDC', '西部数据', null, '涨幅超过 4%', '存储芯片', '与 SanDisk 同向，SanDisk 未单列代码。'),
  mention('美股', 'GOOGL', 'Alphabet', 1.63, '+1.63%', '美股巨头', '全球对标。'),
  mention('美股', 'AMZN', '亚马逊', null, '涨幅超过 1%', '美股巨头', '晨报给了区间。'),
  mention('美股', 'MSFT', '微软', null, '下跌超过 2%', '美股巨头', '晨报给了区间。'),
  mention('美股', 'AAPL', '苹果', -0.79, '-0.79%', '美股巨头', '全球对标。'),
  mention('美股', 'QCOM', '高通', -0.04, '-0.04%', '美股巨头', '全球对标。'),
]

function mention(
  market: 'A股' | '美股',
  symbol: string,
  name: string,
  changePct: number | null,
  changeLabel: string,
  theme: string,
  why: string,
): Mention {
  return { market, symbol, name, changePct, changeLabel, theme, why, price: null, priceKind: '暂无数据' }
}

export function watchMentions(): Mention[] {
  return (brief.watchlistStocks ?? []).map((stock) => ({
    market: stock.market,
    symbol: stock.symbol,
    name: stock.name,
    changePct: stock.changePct,
    changeLabel: signed(stock.changePct) + (stock.limit ? ` (${stock.limit})` : ''),
    theme: stock.theme,
    why: [stock.tag, stock.note].filter(Boolean).join(' '),
    price: null,
    priceKind: '暂无数据' as const,
  }))
}

export function ashareMentions(): Mention[] {
  const seen = new Set<string>()
  const rows = [...watchMentions().filter((item) => item.market === 'A股'), ...extraMentions.filter((item) => item.market === 'A股')]
  return rows.filter((item) => (seen.has(item.symbol) ? false : (seen.add(item.symbol), true)))
}

export function usMentions(): Mention[] {
  const seen = new Set<string>()
  const rows = [...watchMentions().filter((item) => item.market === '美股'), ...extraMentions.filter((item) => item.market === '美股')]
  return rows.filter((item) => (seen.has(item.symbol) ? false : (seen.add(item.symbol), true)))
}

export function findMention(symbol: string): Mention | undefined {
  return [...watchMentions(), ...extraMentions].find((item) => item.symbol.toLowerCase() === symbol.toLowerCase())
}

export function briefStock(symbol: string): WatchStock | undefined {
  return brief.watchlistStocks?.find((item) => item.symbol.toLowerCase() === symbol.toLowerCase())
}

export function signed(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

function formatClose(item: IndexQuote): string | null {
  if (item.close == null) return null
  return item.close.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

export const SUMMARY = {
  kind: '晨报整理' as const,
  text: '2026-12-01 A 股创业板指收于 2469.09，跌 2.88%，比上证指数的 -0.58% 多 2.30 个百分点。同日稀土永磁概念涨 5.03% 居首。美东收盘费城半导体涨 4.71%，AMD 与存储强于纳指的 +1.31%。两地不是同一交易时段。',
}
