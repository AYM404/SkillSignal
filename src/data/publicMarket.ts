import Papa from 'papaparse'
import { catalog } from './catalog.ts'
import { roles } from './adapters/index.ts'
import { extract } from './matching.ts'
export const years = ['2023-24', '2024-25', '2025-26', '2026-27']
function records(text: string) {
  const parsed = Papa.parse<Record<string, string>>(text, { header: true, skipEmptyLines: true })
  if (parsed.errors.length) throw Error('Invalid public snapshot')
  return parsed.data
}
function count(value: string) {
  if (!/^\d+$/.test(value)) throw Error('Missing or invalid count')
  return Number(value)
}
export function training(text: string, dimension: 'state' | 'sector') {
  const seen = new Set<string>()
  return records(text).map((r) => {
    const name = r[dimension],
      year = r.financial_year
    if (
      !name ||
      !years.includes(year) ||
      seen.has(name + year) ||
      r.as_of !== '2026-06-30' ||
      r.is_partial_year !== String(year === years[3])
    )
      throw Error('Unexpected PMKVY row')
    seen.add(name + year)
    return { name, year, trained: count(r.trained), certified: count(r.certified) }
  })
}
function snapshot(text: string, date: string) {
  const seen = new Set<string>()
  return records(text).map((r) => {
    if (
      !r.skill ||
      seen.has(r.skill) ||
      r.as_of !== date ||
      r.window_days !== '30' ||
      !r.share_of_tech_jobs_pct ||
      !(+r.share_of_tech_jobs_pct >= 0 && +r.share_of_tech_jobs_pct <= 100)
    )
      throw Error('Unexpected Jobspiq row')
    seen.add(r.skill)
    return { name: r.skill, demand: count(r.active_jobs), share: Number(r.share_of_tech_jobs_pct) }
  })
}
export function postings(nov: string, dec: string) {
  const previous = new Map(snapshot(nov, '2026-11-01').map((r) => [r.name, r.demand]))
  return snapshot(dec, '2026-12-01')
    .map((r) => {
      const before = previous.get(r.name)
      return { ...r, before, trend: before ? (100 * (r.demand - before)) / before : null }
    })
    .sort((a, b) => b.demand - a.demand)
}
export type Posting = ReturnType<typeof postings>[number]
export function rank(rows: Posting[], question: string) {
  const text = question
    .trim()
    .toLowerCase()
    .replace(/[?!.]+$/, '')
  const limit = /\btop 10\b/.test(text) ? 10 : 5
  const national = text.replace(/ (in|for) india$/, '')
  const match = rows.find((r) =>
    [
      r.name.toLowerCase(),
      'demand for ' + r.name.toLowerCase(),
      r.name.toLowerCase() + ' demand',
    ].includes(national),
  )
  if (match) return [match]
  const q = text
    .replace(
      /\b(?:what|are|which|the|show|me|in india|for india|india|tech|technology|by|is|top|5|10|most|in|skills?|jobs?|postings?)\b/g,
      ' ',
    )
    .replace(/\s+/g, ' ')
    .trim()
  if (['growth', 'growing fastest', 'fastest growing', 'rising', 'fastest-growing'].includes(q))
    return rows
      .filter((r) => r.trend !== null && r.trend > 0)
      .sort((a, b) => b.trend! - a.trend!)
      .slice(0, limit)
  if (['declining', 'falling'].includes(q))
    return rows
      .filter((r) => r.trend !== null && r.trend < 0)
      .sort((a, b) => a.trend! - b.trend!)
      .slice(0, limit)
  if (['demand', 'highest demand', ''].includes(q) && /skills?|jobs?|postings?|demand/.test(text))
    return rows.slice(0, limit)
  return null
}
const labels = catalog.map((s) => s.name)
export const roleTerms = new Map<string, Set<string>>()
for (const [code, profile] of Object.entries(roles)) {
  const matches = extract(profile.terms.join(', '), labels).detected
  if (matches.length)
    roleTerms.set(code === '15-1243.00' ? 'Data Engineer' : profile.title, new Set(matches))
}
export function studySkills(rows: Posting[], role: string, job: string[] | null) {
  const aliases: Record<string, string> = {
    'Microsoft Azure': 'Azure',
    'Google Cloud (GCP)': 'Google Cloud',
    'RAG (Retrieval-Augmented Generation)': 'RAG',
    NLP: 'Natural Language Processing',
  }
  const ranked = rows
    .map(({ name, demand }) => ({ name: aliases[name] ?? name, demand }))
    .filter((r) => labels.includes(r.name))
  const target = job ?? (role ? Array.from(roleTerms.get(role) ?? []) : ranked.map((r) => r.name))
  return [
    ...ranked.filter((r) => target.includes(r.name)),
    ...target
      .filter((name) => !ranked.some((r) => r.name === name))
      .map((name) => ({ name, demand: null })),
  ]
}
