export interface FormalSeat {
  key: string
  name: string | null
  symbol: string | null
  industry: string | null
  order: number | null
}

const LOCKED: FormalSeat[] = [
  { key: 'byd', name: '比亚迪', symbol: null, industry: '新能源', order: null },
  { key: 'anjoy', name: '安井食品', symbol: '603345.SH', industry: '消费', order: 8 },
]

const EMPTY_COUNT = 60 - LOCKED.length

export function formalSeats(): FormalSeat[] {
  const empty = Array.from({ length: EMPTY_COUNT }, (_, index) => ({
    key: `seat-${index + 1}`,
    name: null,
    symbol: null,
    industry: null,
    order: null,
  }))
  return [...LOCKED, ...empty]
}

export function findFormalSeat(value: string): FormalSeat | undefined {
  const text = value.trim().toLowerCase()
  if (!text) return undefined
  return formalSeats().find((seat) => seat.symbol?.toLowerCase() === text || seat.name?.toLowerCase() === text || seat.key === text)
}
