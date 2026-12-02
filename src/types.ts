export interface BriefSection {
  title: string
  body: string
  source?: string
}

export interface MarketOverview {
  aShare: string
  usStock: string
}

export interface IndexQuote {
  name: string
  close: number | null
  changePct: number
}

export interface InflowBar {
  name: string
  value: number
}

export interface WatchStock {
  market: 'A股' | '美股'
  theme: string
  symbol: string
  name: string
  changePct: number
  limit?: '涨停' | '跌停'
  netInflowYi?: number
  tag?: string
  note: string
}

export interface Brief {
  id: string
  date: string
  revision: number
  title: string
  marketOverview?: MarketOverview
  indices?: IndexQuote[]
  rareEarthInflowYi?: InflowBar[]
  watchlistStocks?: WatchStock[]
  sections?: BriefSection[]
}
