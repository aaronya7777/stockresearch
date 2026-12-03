import { findFormalSeat } from './formalList'
import { scoreFromDimensions } from './scoring'
import market from '../data/stock-market.json'

const quotes: Record<string, { pe: number | null; date: string } | undefined> = market

export function scoreFormalStock(symbol: string) {
  const seat = findFormalSeat(symbol)
  if (!seat) return null
  const fact = (pattern: RegExp) => seat.pdfUrl ? seat.facts.find((item) => pattern.test(item.label)) : undefined
  const profit = fact(/^(?:归母净利润|归属于(?:本行|上市公司|母公司)股东(?:的)?净利润)$/)
  const revenue = fact(/营业收入/)
  const growthText = revenue?.value.match(/同比\s*([+-]?\d+(?:\.\d+)?)%/)
  const growth = growthText ? Number(growthText[1]) : null
  const profitText = profit?.value.match(/^\s*([+-]?[\d,]+(?:\.\d+)?)/)
  const income = profitText ? Number(profitText[1].replaceAll(',', '')) : null
  const quote = quotes[seat.symbol]
  const pe = quote?.pe ?? null
  const measured = [
    income == null ? null : income > 0 ? 7 : income < 0 ? 3 : 5,
    null,
    growth == null ? null : growth >= 20 ? 9 : growth >= 5 ? 7 : growth >= 0 ? 5 : growth >= -10 ? 3 : 1,
    pe == null || pe <= 0 ? null : pe <= 10 ? 9 : pe <= 20 ? 7 : pe <= 35 ? 5 : pe <= 60 ? 3 : 1,
    null,
    null,
  ]
  const pending = '证据待补，暂按中性基准 5 分'
  const reasons = [
    profit ? `归母净利润：${profit.value}。正值 7 分、零 5 分、负值 3 分。` : pending,
    pending,
    growth == null ? pending : `营收同比 ${growth}%。按 ≥20%、≥5%、≥0%、≥−10% 和更低五档给 9、7、5、3、1 分。`,
    pe == null || pe <= 0 ? pending : `${quote?.date} 市盈率 TTM ${pe} 倍。按 ≤10、≤20、≤35、≤60 和更高五档给 9、7、5、3、1 分。`,
    pending,
    pending,
  ]
  const evidenceCount = measured.filter((value) => value != null).length
  const result = scoreFromDimensions(seat.symbol, measured.map((value) => value ?? 5))
  return {
    ...result,
    dimensions: result.dimensions.map((dimension, index) => ({
      ...dimension,
      reason: measured[index] == null ? pending : reasons[index],
    })),
    reason: `V1 暂估 · ${evidenceCount}/6 项有计分证据 · 其余按 5 分中性基准计入。统一 PE 阈值暂未作行业校准。`,
  }
}
