export type DataRole = '客观数据' | '规则计算' | '分析意见' | '演示数据' | '暂无数据'

export type Quality = 'recorded' | 'partial' | 'missing' | 'demo' | 'unconfirmed'

export interface Provenance {
  sourceName: string | null
  sourceUrl: string | null
  updatedAt: string | null
  asOf: string | null
  quality: Quality
  role: DataRole
}

export interface Reading<T> {
  value: T | null
  provenance: Provenance
  reason: string | null
}

export interface IndustrySlot {
  id: string
  index: number
  name: string | null
  status: '待确认'
  confirmed: false
}

export interface WatchSeat {
  industryId: string
  order: number
  status: '待确认' | '候选'
  confirmed: false
  symbol: string | null
  name: string | null
  exchange: 'SH' | 'SZ' | 'BJ' | null
}

export interface QuotePoint {
  symbol: string
  price: Reading<number>
  changePct: Reading<number>
}

export interface StatementSnapshot {
  symbol: string
  period: string | null
  revenue: Reading<number>
  netIncome: Reading<number>
  operatingCashflow: Reading<number>
}

export interface ValuationSnapshot {
  symbol: string
  pe: Reading<number>
  pb: Reading<number>
  ps: Reading<number>
  note: string
}

export interface DimensionScore {
  index: number
  max: 10
  score: number | null
  reason: string
}

export interface ScoreSnapshot {
  symbol: string | null
  total: number | null
  max: 60
  dimensions: DimensionScore[]
  status: '数据不足 / 暂不评分' | '已计算'
  rating: null
  reason: string
  role: '规则计算'
}

export type MentionUniverse = 'ashare-brief' | 'us-comp' | 'formal'
export type MentionSort = 'as-listed' | 'change' | 'name'

export interface ListQuery {
  universe: MentionUniverse
  text: string
  sort: MentionSort
  descending: boolean
}

export interface ListRow {
  key: string
  order: number
  href: string | null
  name: string
  symbol: string | null
  priceLabel: string
  changePct: number | null
  changeLabel: string
  scoreLabel: string
  dimensionsLabel: string
  ratingLabel: string
  valuationLabel: string
  why: string
  badge: '待确认' | '晨报记录' | '全球对标'
  role: DataRole
}

export interface MaterialPack {
  industries?: Array<{ id: string; index: number; name: string; confirmed?: boolean }>
  seats?: Array<{
    industryId: string
    order: number
    symbol: string
    name: string
    exchange: string
    confirmed?: boolean
  }>
  quotes?: Array<{ symbol: string; price: number | null; changePct: number | null; asOf: string | null; sourceName: string | null; sourceUrl: string | null }>
  financials?: Array<{ symbol: string; period: string | null; revenue: number | null; netIncome: number | null; operatingCashflow: number | null; sourceName: string | null; sourceUrl: string | null }>
  valuations?: Array<{ symbol: string; pe: number | null; pb: number | null; ps: number | null; sourceName: string | null; sourceUrl: string | null }>
  scores?: Array<{ symbol: string; dimensions: Array<number | null>; sourceName: string | null }>
}
