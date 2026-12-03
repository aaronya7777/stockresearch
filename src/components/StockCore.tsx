import { SCORE_DIMENSIONS, researchGrade } from '../research/scoring'
import { useState } from 'react'
import { scoreFor } from '../research/store'
import { signed } from '../research/catalog'
import data from '../data/stock-market.json'

type Point = { date: string; returnPct: number | null; pe: number | null }
type Quote = {
  date: string; close: number | null; changePct: number | null; return3mPct: number | null
  pe: number | null; pb: number | null; turnoverPct: number | null
  amountYi: number | null; capYi: number | null; high: number | null; low: number | null
  sourceUrl: string | null; history: Point[]
}
const quotes: Record<string, Quote | undefined> = data
export const marketQuote = (symbol: string) => quotes[symbol]
const num = (n: number | null | undefined, unit = '') => n == null ? '暂无数据' : n.toFixed(2) + unit

function Trend({ points, field }: { points: Point[]; field: 'returnPct' | 'pe' }) {
  const label = field === 'pe' ? '市盈率 TTM（倍）' : '近三个月累计涨跌幅（%）'
  const indexed = points.map((point, index) => ({ ...point, index }))
  const valid = indexed.filter((p) => p[field] != null)
  if (valid.length < 2) return <p>{label} · 暂无足够可核验的历史数据</p>
  const values = valid.map((p) => Number(p[field]))
  const low = Math.min(...values), high = Math.max(...values)
  const path = indexed.map((p, index) => {
    const n = p[field]
    if (n == null) return ''
    const x = 12 + p.index * 296 / (points.length - 1)
    const y = 102 - (high === low ? 44 : (n - low) * 88 / (high - low))
    return (index > 0 && indexed[index - 1][field] != null ? 'L' : 'M') + x + ' ' + y
  }).join(' ')
  return <figure style={{margin: '12px 0'}}>
    <figcaption>{label} · {num(low)} 至 {num(high)}</figcaption>
    <svg viewBox="0 0 320 114" width="100%" style={{maxHeight: 220}} role="img" aria-label={label}>
      <path d={path} fill="none" stroke="currentColor" strokeWidth="2" />
    </svg>
    <small>{points[0].date} 至 {points[points.length - 1].date}</small>
  </figure>
}

export function StockCore({symbol}: {symbol: string}) {
  const q = marketQuote(symbol)
  const score = scoreFor(symbol)
  const [field, setField] = useState<'returnPct' | 'pe'>('returnPct')
  const pct = (n: number | null | undefined) => n == null ? '暂无数据' : signed(n)
  const metrics = [
    ['更新前最近收盘价', num(q?.close, ' 元')], ['日涨跌幅', pct(q?.changePct)],
    ['近三个月涨跌幅', pct(q?.return3mPct)], ['市盈率 TTM', num(q?.pe, ' 倍')],
    ['换手率', num(q?.turnoverPct, '%')], ['市净率', num(q?.pb, ' 倍')],
    ['成交额', num(q?.amountYi, ' 亿元')], ['总市值', num(q?.capYi, ' 亿元')],
    ['当日最高', num(q?.high, ' 元')], ['当日最低', num(q?.low, ' 元')],
  ]
  return <>
    <section aria-label="个股评分" className="score-card">
      <h2>六维评分 {score.total != null && <strong>{score.total} / {score.max} 分 · {researchGrade(score.total)} 级</strong>}</h2>
      <ul className="score-chart">{score.dimensions.map((d) => d.score == null ? null : (
        <li key={d.index}><span>{SCORE_DIMENSIONS[d.index - 1]}</span>
          <meter min={0} max={d.max} value={d.score} aria-label={SCORE_DIMENSIONS[d.index - 1]} />
          <strong>{d.score} / {d.max}</strong></li>
      ))}</ul>
      <details><summary>评分依据与来源</summary>
        <p>{score.reason}</p><p>当前分档（满分 60）：S ≥54，A 45–53，B 36–44，C ≤35。</p>
        <ul>{score.dimensions.filter((d) => d.reason).map((d) => <li key={d.index}>{SCORE_DIMENSIONS[d.index - 1]} · {d.reason}</li>)}</ul>
        <a href="https://data.eastmoney.com/bbsj/">财报数据来源</a> · <a href="https://data.eastmoney.com/gzfx/">估值数据来源</a>
      </details>
    </section>
    <section>
      <h2>核心行情</h2>
      <p>交易日 · {q?.date ?? '暂无数据'} {q?.sourceUrl && <a href={q.sourceUrl} target="_blank" rel="noreferrer">查看行情来源</a>}</p>
      <div className="metric-grid">{metrics.filter(([, value]) => value !== '暂无数据').map(([label, value]) =>
        <article className="metric" key={label}><small>{label}</small><strong>{value}</strong></article>
      )}</div>
      <div className="tabs"><button type="button" aria-pressed={field === 'returnPct'} onClick={() => setField('returnPct')}>近三个月涨跌幅</button>
        <button type="button" aria-pressed={field === 'pe'} onClick={() => setField('pe')}>市盈率</button></div>
      <Trend points={q?.history ?? []} field={field} />
    </section>
  </>
}
