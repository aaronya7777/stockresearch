import type { Brief } from '../types'

const modules = import.meta.glob('./*.json', {
  eager: true,
  import: 'default',
}) as Record<string, Brief>

export const briefs: Brief[] = Object.values(modules).sort(
  (a, b) => b.date.localeCompare(a.date) || b.revision - a.revision,
)

export function briefPath(brief: Brief): string {
  return `${brief.date}/r${brief.revision}`
}

export function findBrief(route: string): Brief | undefined {
  const exact = briefs.find((brief) => briefPath(brief) === route)
  if (exact) return exact
  if (route === '晨报总览' || route === '2026-12-02') {
    return briefs.find((brief) => brief.date === '2026-12-02') ?? briefs[0]
  }
  return undefined
}
