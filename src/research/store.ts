import { scoreFormalStock } from './formalScoring'
import { EVENTS, ashareMentions, usMentions, type Mention } from './catalog'
import type { ListQuery, ListRow, Reading, ScoreSnapshot, StatementSnapshot, ValuationSnapshot, WatchSeat } from './model'
import { getResearchSource } from './source'
import { scoreFromDimensions } from './scoring'

const MISSING = '材料未到，不能把空值当成 0 或已确认数据。'

function blank<T>(reason = MISSING): Reading<T> {
  return {
    value: null,
    reason,
    provenance: {
      sourceName: null,
      sourceUrl: null,
      updatedAt: null,
      asOf: null,
      quality: 'missing',
      role: '暂无数据',
    },
  }
}

export function formalIndustries() {
  const pack = getResearchSource().pack()
  if (pack?.industries?.length) {
    return pack.industries.slice(0, 6).map((item) => ({
      id: item.id,
      index: item.index,
      name: item.confirmed ? item.name : null,
      status: '待确认' as const,
      confirmed: false as const,
      proposedName: item.confirmed ? null : item.name,
    }))
  }
  return Array.from({ length: 6 }, (_, index) => ({
    id: `slot-${index + 1}`,
    index: index + 1,
    name: null as string | null,
    status: '待确认' as const,
    confirmed: false as const,
    proposedName: null as string | null,
  }))
}

export function seatsFor(industryId: string): WatchSeat[] {
  const pack = getResearchSource().pack()
  const supplied = (pack?.seats ?? []).filter((seat) => seat.industryId === industryId)
  if (supplied.length > 0) {
    return supplied
      .filter((seat) => /^(SH|SZ|BJ)$/.test(seat.exchange))
      .map((seat) => ({
        industryId,
        order: seat.order,
        status: seat.confirmed ? '候选' : '待确认',
        confirmed: false,
        symbol: seat.symbol,
        name: seat.name,
        exchange: seat.exchange as 'SH' | 'SZ' | 'BJ',
      }))
  }
  return Array.from({ length: 10 }, (_, index) => ({
    industryId,
    order: index + 1,
    status: '待确认' as const,
    confirmed: false as const,
    symbol: null,
    name: null,
    exchange: null,
  }))
}

export function quoteFor(symbol: string) {
  const pack = getResearchSource().pack()
  const found = pack?.quotes?.find((item) => item.symbol.toLowerCase() === symbol.toLowerCase())
  if (!found || (found.price == null && found.changePct == null)) {
    return { price: blank<number>('没有接入行情，最新价暂无数据。'), changePct: blank<number>('没有接入行情，不使用演示序列填价。') }
  }
  const provenance = {
    sourceName: found.sourceName,
    sourceUrl: found.sourceUrl,
    updatedAt: found.asOf,
    asOf: found.asOf,
    quality: 'recorded' as const,
    role: '客观数据' as const,
  }
  return {
    price: { value: found.price, provenance, reason: found.price == null ? '来源未提供最新价' : null },
    changePct: { value: found.changePct, provenance, reason: found.changePct == null ? '来源未提供涨跌幅' : null },
  }
}

export function financialsFor(symbol: string): StatementSnapshot {
  const pack = getResearchSource().pack()
  const found = pack?.financials?.find((item) => item.symbol.toLowerCase() === symbol.toLowerCase())
  if (!found) {
    return {
      symbol,
      period: null,
      revenue: blank(),
      netIncome: blank(),
      operatingCashflow: blank(),
    }
  }
  const provenance = {
    sourceName: found.sourceName,
    sourceUrl: found.sourceUrl,
    updatedAt: null,
    asOf: found.period,
    quality: 'recorded' as const,
    role: '客观数据' as const,
  }
  const line = (value: number | null, label: string): Reading<number> => ({
    value,
    provenance,
    reason: value == null ? `${label}暂无数据，不记为 0` : null,
  })
  return {
    symbol,
    period: found.period,
    revenue: line(found.revenue, '营收'),
    netIncome: line(found.netIncome, '净利润'),
    operatingCashflow: line(found.operatingCashflow, '经营现金流'),
  }
}

export function valuationFor(symbol: string): ValuationSnapshot {
  const pack = getResearchSource().pack()
  const found = pack?.valuations?.find((item) => item.symbol.toLowerCase() === symbol.toLowerCase())
  if (!found) {
    return {
      symbol,
      pe: blank('估值暂无数据。没有 PE/PB/PS，就不写贵或便宜。'),
      pb: blank(),
      ps: blank(),
      note: '估值暂无数据。没有 PE/PB/PS，就不写贵或便宜。',
    }
  }
  const provenance = {
    sourceName: found.sourceName,
    sourceUrl: found.sourceUrl,
    updatedAt: null,
    asOf: null,
    quality: 'recorded' as const,
    role: '客观数据' as const,
  }
  const line = (value: number | null): Reading<number> => ({
    value,
    provenance,
    reason: value == null ? '该项暂无数据，不记为 0' : null,
  })
  return { symbol, pe: line(found.pe), pb: line(found.pb), ps: line(found.ps), note: '规则比较尚未接入。' }
}

export function scoreFor(symbol: string | null): ScoreSnapshot {
  const pack = getResearchSource().pack()
  const found = symbol ? pack?.scores?.find((item) => item.symbol.toLowerCase() === symbol.toLowerCase()) : undefined
  if (!found && symbol) {
    const formalScore = scoreFormalStock(symbol)
    if (formalScore) return formalScore
  }
  return scoreFromDimensions(symbol, found?.dimensions ?? null)
}

function rowFromMention(item: Mention, badge: ListRow['badge'], order: number): ListRow {
  const score = scoreFor(item.symbol)
  return {
    key: item.symbol,
    order,
    href: `股票/${item.symbol}`,
    name: item.name,
    symbol: item.symbol,
    priceLabel: '暂无数据',
    changePct: item.changePct,
    changeLabel: item.changeLabel,
    scoreLabel: score.status === '已计算' && score.total != null ? `${score.total} / 60` : score.status,
    dimensionsLabel: '暂无数据',
    ratingLabel: '待核实',
    valuationLabel: '暂无数据',
    why: item.why,
    badge,
    role: '客观数据',
  }
}

function rowFromSeat(seat: WatchSeat): ListRow {
  const score = scoreFor(seat.symbol)
  return {
    key: `${seat.industryId}-${seat.order}`,
    order: seat.order,
    href: seat.symbol ? `股票/${seat.symbol}` : null,
    name: seat.name ?? '待确认',
    symbol: seat.symbol,
    priceLabel: '暂无数据',
    changePct: null,
    changeLabel: '暂无数据',
    scoreLabel: score.status,
    dimensionsLabel: '暂无数据',
    ratingLabel: '待核实',
    valuationLabel: '暂无数据',
    why: '正式名额尚未确认，材料未到，没有填入股票。',
    badge: '待确认',
    role: '暂无数据',
  }
}

function matches(row: ListRow, text: string): boolean {
  if (!text) return true
  const hay = `${row.name}${row.symbol ?? ''}${row.why}`.toLowerCase()
  return hay.includes(text.toLowerCase())
}

export function queryRows(query: ListQuery): ListRow[] {
  const text = query.text.trim()
  let rows: ListRow[] = []
  if (query.universe === 'formal') {
    rows = formalIndustries().flatMap((industry) => seatsFor(industry.id).map(rowFromSeat))
  } else if (query.universe === 'us-comp') {
    rows = usMentions().map((item, index) => rowFromMention(item, '全球对标', index + 1))
  } else {
    rows = ashareMentions().map((item, index) => rowFromMention(item, '晨报记录', index + 1))
  }
  rows = rows.filter((row) => matches(row, text))
  const direction = query.descending ? -1 : 1
  if (query.sort === 'name') {
    rows = [...rows].sort((a, b) => a.name.localeCompare(b.name, 'zh') * direction)
  } else if (query.sort === 'change') {
    rows = [...rows].sort((a, b) => {
      if (a.changePct == null && b.changePct == null) return 0
      if (a.changePct == null) return 1
      if (b.changePct == null) return -1
      return (a.changePct - b.changePct) * direction
    })
  } else if (query.descending) {
    rows = [...rows].reverse()
  }
  return rows
}

export function queryEvents(importance: string, text: string) {
  const needle = text.trim()
  return EVENTS.filter((event) => (importance === '全部' ? true : event.importance === importance)).filter((event) =>
    `${event.title}${event.summary}${event.subjects.join('')}`.includes(needle),
  )
}

export function eventsForMention(symbol: string, name: string, theme: string) {
  return EVENTS.filter((event) =>
    event.subjects.some((subject) => subject.includes(symbol) || subject.includes(name) || subject.includes(theme.slice(0, 2))),
  )
}

export function querySeats(industryId: string, text: string, descending: boolean): ListRow[] {
  let rows = seatsFor(industryId).map(rowFromSeat)
  const needle = text.trim().toLowerCase()
  if (needle) rows = rows.filter((row) => matches(row, needle))
  if (descending) rows = [...rows].reverse()
  return rows
}
