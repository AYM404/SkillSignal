import { byName } from './catalog.ts'
import { summaries, byTrend, gap, type RecordRow } from './market.ts'

const fields = ['country', 'region', 'city', 'industry', 'occupation', 'skill'] as const
type Field = (typeof fields)[number]
const aliases: Record<string, string[]> = {
  'AI Engineer': ['ai engineering'],
  Bengaluru: ['bangalore', 'blr'],
  Mumbai: ['bombay'],
  Kolkata: ['calcutta'],
  Chennai: ['madras'],
  'Uttar Pradesh': ['u p'],
  'Madhya Pradesh': ['mp'],
  'Tamil Nadu': ['tn', 'tamilnadu'],
  'West Bengal': ['wb'],
  'Andhra Pradesh': ['ap'],
  'Jammu and Kashmir': ['j k', 'jammu kashmir', 'jammu', 'kashmir'],
  Odisha: ['orissa'],
  'Dadra and Nagar Haveli and Daman and Diu': ['dadra and nagar haveli', 'daman and diu', 'dnhdd'],
  'Andaman and Nicobar Islands': ['andaman', 'andaman and nicobar', 'nicobar islands'],
  Delhi: ['delhi ncr', 'nct of delhi'],
  Gurugram: ['gurgaon'],
  Puducherry: ['pondicherry'],
  'Financial Services': ['finance', 'banking'],
  Technology: ['tech', 'information technology', 'it sector'],
  'Retail & Logistics': ['retail', 'logistics', 'retail and logistics'],
  Healthcare: ['health care'],
  'Cloud Computing': ['cloud'],
  'Machine Learning': ['ml'],
  'LLM Applications': ['gen ai', 'ai', 'artificial intelligence'],
  'United States': ['usa', 'us'],
  'United Kingdom': ['uk'],
}
const norm = (v: string) =>
  v
    .normalize('NFKC')
    .toLowerCase()
    .replaceAll('&', ' and ')
    .replace(/[^\p{L}\p{M}\p{N}+#]+/gu, ' ')
    .trim()

// The index contains public or imported market labels only. Never index the question.
export function marketIndex(rows: RecordRow[]) {
  const phrases = new Map<string, { key: Field; value: string }>()
  for (const key of fields) {
    const labels = new Set<string>()
    for (const r of rows) if (r[key]) labels.add(r[key]!)
    for (const value of labels) {
      const item = key === 'skill' ? byName.get(value) : undefined
      for (const term of [value, ...(aliases[value] ?? []), ...(item?.aliases ?? []), item?.hi ?? '']) {
        const label = norm(term)
        if (label && !phrases.has(label)) phrases.set(label, { key, value })
      }
    }
  }
  return [...phrases].sort(([a], [b]) => b.length - a.length)
}

export function ask(text: string, rows: RecordRow[], index = marketIndex(rows)) {
  const q = norm(text.replace(/\bUP\b/g, 'U P').replace(/\bIT\b/g, 'technology'))
  let rest = ' ' + q + ' '
  const hits = new Map<Field, Set<string>>()
  for (const [label, { key, value }] of index) {
    const target = ' ' + label + ' '
    if (!rest.includes(target)) continue
    rest = rest.replaceAll(target, ' @ ')
    if (!hits.has(key)) hits.set(key, new Set())
    hits.get(key)!.add(value)
  }
  const filters = fields.flatMap((key) => [...(hits.get(key) ?? [])])
  const intent = /gap|shortage|shortfall|deficit|अंतर|कमी/.test(rest)
    ? 'Gap'
    : /declin|fall|shrink|drop|decreas|down|घट|गिर/.test(rest)
      ? 'Decline'
      : /grow|ris(e|ing)|fast|trend|emerg|increas|gain|बढ़|वृद्धि/.test(rest)
        ? 'Growth'
        : /supply|supplied|available|आपूर्ति/.test(rest) && !/demand/.test(rest)
          ? 'Supply'
          : /demand|top|popular|sought|need|hiring|opportunit|jobs?|skills?|rank|माँग|मांग|कौशल/.test(
                rest,
              ) || filters.length
            ? 'Demand'
            : ''
  const dimension =
    (hits.get('region')?.size ?? 0) > 1 ||
    (/\b(states?|regions?|territories|provinces?)\b|राज्य/.test(rest) && !hits.has('region'))
      ? 'region'
      : (hits.get('city')?.size ?? 0) > 1 || (/\b(cities|city)\b/.test(rest) && !hits.has('city'))
        ? 'city'
        : (hits.get('occupation')?.size ?? 0) > 1 ||
            (/\b(roles?|occupations?|jobs?)\b/.test(rest) && !hits.has('occupation'))
          ? 'occupation'
          : (hits.get('industry')?.size ?? 0) > 1 ||
              (/\b(sectors?|industries|industry)\b/.test(rest) && !hits.has('industry'))
            ? 'industry'
            : 'skill'
  const fail = (error: string) => ({ intent, dimension, filters, list: [], error })
  if (!intent) return fail('Ask about demand, supply, growth, decline or a skill gap.')
  // Reject unsupported constraints instead of quietly returning national results.
  const unknown = rest
    .replace(/^[^@]*?\b(which|what|where|how)\b/, ' ')
    .replace(
      /\b(what|where|who|why|when|how|which|is|has|have|would|does|do|there|are|can|i|you|tell|us|give|show|list|me|please|find|want|see|know|get|current|currently|now|market|labour|job[s]?|openings|growth|grow\w*|ris\w*|increas\w*|declin\w*|fall\w*|decreas\w*|losing|gain\w*|drop\w*|shrink\w*|emerg\w*|trend\w*|fast\w*|demand\w*|supply|supplied|shortages?|gaps?|shortfalls?|deficit|talent|needed|needs?|hiring|popular|sought|after|available|opportunities|skilled|skills?|sets?|industries|industry|sectors?|states?|regions?|provinces?|territories|union|cities|city|occupations?|roles?|highest|larg\w*|biggest|greatest|best|most|more|top(?: *\d+)?|rank\w*|compare|comparison|every|all|across|vs|versus|and|or|of|a|an|the|from|on|by|to|at|with|between|for|in|per|indiawide|data|count[s]?|numbers?|high|rate|up|down)\b/g,
      ' ',
    )
    .replace(/[@\s]/g, '')
  if (/[a-z0-9]/i.test(unknown))
    return fail(
      'Unrecognised term. Use names from the filters or Skill explorer. Change country or time using the filters.',
    )
  const subset = rows.filter((r) => {
    for (const [key, values] of hits) if (!values.has(r[key] ?? '')) return false
    return true
  })
  if (!subset.length)
    return fail('No matching records. Check the country and reset any conflicting filters.')
  const list = summaries(subset, dimension).filter((s) =>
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
  const limit =
    Number(rest.match(/\btop *(\d+)\b/)?.[1]) ||
    (/\b(all|every)\b/.test(rest) ? 100 : Math.max(5, hits.get(dimension)?.size ?? 0))
  return {
    intent,
    filters,
    dimension,
    list: list.slice(0, Math.min(limit, 100)),
    error: list.length ? '' : 'No matching trend or group. Try a longer time range or another measure.',
  }
}
