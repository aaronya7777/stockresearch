import type { DimensionScore, ScoreSnapshot } from './model'

export const SCORE_MAX = 60
export const DIMENSION_MAX = 10
export const DIMENSION_COUNT = 6

export const SCORE_DIMENSIONS = ['财务健康', '行业地位', '成长潜力', '估值合理性', '核心竞争优势', '公司治理与风险'] as const

export function researchGrade(total: number | null) {
  if (total == null) return null
  if (total >= 54) return 'S'
  if (total >= 45) return 'A'
  if (total >= 36) return 'B'
  return 'C'
}

const INSUFFICIENT =
  '已按 PRD 列出六个维度。具体计分阈值与逐股证据待补齐，缺失项不记为 0 分。'

function emptyDimensions(): DimensionScore[] {
  return Array.from({ length: DIMENSION_COUNT }, (_, index) => ({
    index: index + 1,
    max: DIMENSION_MAX,
    score: null,
    reason: '维度暂无数据，不记为 0',
  }))
}

export function scoreFromDimensions(symbol: string | null, dimensions: Array<number | null> | null): ScoreSnapshot {
  const blank: ScoreSnapshot = {
    symbol,
    total: null,
    max: SCORE_MAX,
    dimensions: emptyDimensions(),
    status: '数据不足 / 暂不评分',
    rating: null,
    reason: INSUFFICIENT,
    role: '规则计算',
  }
  if (!dimensions || dimensions.length !== DIMENSION_COUNT) return blank
  const recorded = dimensions.map((score, index) => ({
    index: index + 1,
    max: DIMENSION_MAX as 10,
    score: score == null || Number.isNaN(score) ? null : score,
    reason: score == null || Number.isNaN(score) ? '维度暂无数据，不记为 0' : '已记录',
  }))
  if (recorded.some((item) => item.score == null)) {
    return { ...blank, dimensions: recorded, reason: '六个维度未齐，缺失项不记为 0，合计暂不评分。' }
  }
  if (recorded.some((item) => (item.score as number) < 0 || (item.score as number) > DIMENSION_MAX)) {
    return { ...blank, reason: '维度分超出 0–10，已拒绝计分。' }
  }
  return {
    symbol,
    total: recorded.reduce((sum, item) => sum + (item.score as number), 0),
    max: SCORE_MAX,
    dimensions: recorded,
    status: '已计算',
    rating: null,
    reason: '六个维度均有记录，合计为各维之和。没有 S/A/B/C 档位。',
    role: '规则计算',
  }
}

export function scoreStock() {
  const score = scoreFromDimensions(null, null)
  return {
    total: null as null,
    max: score.max,
    rating: null as null,
    status: score.status,
    reason: score.reason,
    kind: '规则未接入' as const,
  }
}
