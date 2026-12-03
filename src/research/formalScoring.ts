import { findFormalSeat, formalSeats } from './formalList'
import { scoreFromDimensions } from './scoring'
import market from '../data/stock-market.json'
import financials from '../data/score-financials.json'

type Quote = { pe: number | null; capYi: number | null; date: string; history: { returnPct: number | null }[] }
type Facts = { profit: number | null; growth: number | null; roe: number | null; period: string }
const quotes: Record<string, Quote | undefined> = market
const reports: Record<string, Facts | undefined> = financials

export function scoreFormalStock(symbol: string) {
  const seat = findFormalSeat(symbol)
  if (!seat) return null
  const q = quotes[seat.symbol]
  const f = reports[seat.symbol]
  const peers = formalSeats().filter((peer) => peer.industryId === seat.industryId)
    .map((peer) => quotes[peer.symbol]?.capYi).filter((cap): cap is number => cap != null)
  const rank = q?.capYi == null ? null : 1 + peers.filter((cap) => cap > q.capYi!).length
  let peak = 0
  let drawdown = 0
  const series = q?.history.map((point) => point.returnPct).filter((v): v is number => v != null) ?? []
  for (const value of series) {
    const relative = 1 + value / 100
    peak = Math.max(peak, relative)
    drawdown = Math.max(drawdown, (1 - relative / peak) * 100)
  }
  const profit = f?.profit
  const growth = f?.growth
  const roe = f?.roe
  const pe = q?.pe
  const band = (v: number, limits: number[]) => [9, 7, 5, 3, 1][limits.findIndex((x) => v >= x) < 0 ? 4 : limits.findIndex((x) => v >= x)]
  const scores = [
    profit == null ? null : profit > 0 ? 7 : profit === 0 ? 5 : 3,
    rank == null ? null : band(11 - rank, [9, 7, 5, 3]),
    growth == null ? null : band(growth, [20, 5, 0, -10]),
    pe == null ? null : pe <= 0 ? 1 : band(-pe, [-10, -20, -35, -60]),
    roe == null ? null : band(roe, [20, 12, 6, 0]),
    series.length < 2 ? null : band(-drawdown, [-8, -15, -25, -40]),
  ]
  const explanation = [
    profit == null ? '' : `${f?.period} 归母净利润 ${(profit / 1e8).toFixed(2)} 亿元`,
    rank == null ? '' : `${q?.date} 总市值在本行业观察名单中第 ${rank} 位（规模指标）`,
    growth == null ? '' : `${f?.period} 营业总收入同比 ${growth.toFixed(2)}%`,
    pe == null ? '' : `${q?.date} 市盈率 TTM ${pe.toFixed(2)} 倍`,
    roe == null ? '' : `${f?.period} 加权净资产收益率 ${roe.toFixed(2)}%（盈利效率指标）`,
    series.length < 2 ? '' : `截至 ${q?.date}，近三个月前复权最大回撤 ${drawdown.toFixed(2)}%（市场风险指标）`,
  ]
  const result = scoreFromDimensions(seat.symbol, scores)
  return { ...result, dimensions: result.dimensions.map((d, i) => ({...d, reason: explanation[i]})),
    reason: 'V2 数据评分。行业地位用同组市值衡量，竞争优势用盈利效率衡量。风险分取自股价回撤，公司治理尚需专项核对。' }
}
