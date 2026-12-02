export const SCORE_MAX = 60
export const DIMENSION_MAX = 10
export const DIMENSION_COUNT = 6

export interface ScoreResult {
  total: null
  max: 60
  rating: null
  status: '数据不足 / 暂不评分'
  reason: string
  kind: '规则未接入'
}

export function scoreStock(): ScoreResult {
  return {
    total: null,
    max: SCORE_MAX,
    rating: null,
    status: '数据不足 / 暂不评分',
    reason:
      '本仓库没有已确认的六维计分口径，也没有接入财务报表。缺失项不记为 0 分，不生成 S/A/B/C。',
    kind: '规则未接入',
  }
}
