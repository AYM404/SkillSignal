import { summaries, byTrend, gap, type RecordRow } from './market.ts'
export function ask(text: string, rows: RecordRow[]) {
  const q = ' ' + text.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ') + ' '
  const filters: string[] = []
  let subset = rows
  for (const key of ['country', 'region', 'city', 'industry', 'occupation', 'skill'] as const) {
    const labels = [...new Set(rows.map((r) => r[key]).filter((v): v is string => !!v))].sort(
      (a, b) => b.length - a.length,
    )
    const match = labels.find((s) =>
      q.includes(' ' + s.toLowerCase().replace(/[^\p{L}\p{N}+#]+/gu, ' ') + ' '),
    )
    if (match) {
      subset = subset.filter((r) => r[key] === match)
      filters.push(match)
    }
  }
  const intent = /gap|shortage/.test(q)
    ? 'Gap'
    : /supply/.test(q)
      ? 'Supply'
      : /declin|fall/.test(q)
        ? 'Decline'
        : /grow|rising|fast/.test(q)
          ? 'Growth'
          : /demand|top/.test(q)
            ? 'Demand'
            : ''
  const list = summaries(subset, 'skill').filter((s) =>
    intent === 'Growth' ? Number(s.trend) > 0 : intent === 'Decline' ? Number(s.trend) < 0 : true,
  )
  list.sort((a, b) =>
    intent === 'Gap'
      ? gap(b) - gap(a)
      : intent === 'Supply'
        ? b.supply - a.supply
        : intent === 'Decline'
          ? byTrend(b, a)
          : intent === 'Growth'
            ? byTrend(a, b)
            : b.demand - a.demand,
  )
  return { intent, filters, list: intent ? list.slice(0, 5) : [] }
}
