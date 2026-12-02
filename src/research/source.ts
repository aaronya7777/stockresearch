import type { MaterialPack } from './model'

export interface ResearchSource {
  id: string
  status: 'waiting' | 'loaded'
  pack(): MaterialPack | null
}

const A_SHARE = /^(SH|SZ|BJ)$/

export class PendingMaterialSource implements ResearchSource {
  readonly id = 'pending-chatgpt-gemini'
  readonly status = 'waiting' as const
  pack(): MaterialPack | null {
    return null
  }
}

export function validateMaterialPack(pack: MaterialPack): string[] {
  const errors: string[] = []
  for (const seat of pack.seats ?? []) {
    if (!A_SHARE.test(seat.exchange)) {
      errors.push(`${seat.symbol} 的交易所不是沪深北，不能进入正式名单`)
    }
    if (!seat.symbol || !seat.name) {
      errors.push(`行业 ${seat.industryId} 名额 ${seat.order} 缺少代码或名称`)
    }
  }
  for (const score of pack.scores ?? []) {
    if (score.dimensions.length !== 6) {
      errors.push(`${score.symbol} 的维度不是 6 项`)
    }
  }
  return errors
}

let active: ResearchSource = new PendingMaterialSource()

export function getResearchSource(): ResearchSource {
  return active
}

export function setResearchSource(source: ResearchSource): void {
  active = source
}

export function loadMaterialPack(pack: MaterialPack): { ok: boolean; errors: string[] } {
  const errors = validateMaterialPack(pack)
  if (errors.length > 0) return { ok: false, errors }
  setResearchSource({
    id: 'supplied-material',
    status: 'loaded',
    pack: () => pack,
  })
  return { ok: true, errors: [] }
}
