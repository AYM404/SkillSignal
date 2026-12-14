import evidence from '../../../public/data/evidence.json' with { type: 'json' }
import reference from '../../../public/data/reference.json' with { type: 'json' }
export interface Source<T> {
  kind: 'Real' | 'User'
  name: string
  date: string
  licence: string
  links: string[]
  rows: T
}
function source<T>(name: string, date: string, licence: string, links: string[], rows: T): Source<T> {
  return { kind: 'Real', name, date, licence, links, rows }
}
const { india, jolts, rates, url, profiles, period, year } = evidence
export const plfs = source(
  'PIB · PLFS / NCS',
  '2023–24 / 2024',
  'PIB reproduction policy',
  url.slice(4, 7),
  india,
)
export const openings = source(
  'US BLS · JOLTS via FRED',
  jolts.at(-1)!.month,
  'Public domain',
  [url[0]],
  jolts,
)
export const wdi = source(
  'World Bank · ILO',
  String(year),
  'CC BY 4.0',
  url.slice(1, 3),
  rates.map((r) => r.data as Record<string, number>),
)
export type Profile = {
  zone: number
  outlook: number | null
  automation: number | null
  skills: string[]
  abilities: string[]
}
export const jobs = source(
  'O*NET 30.3 / BLS',
  period,
  'CC BY 4.0 / Public domain',
  [url[3], url[7]],
  profiles as Record<string, Profile>,
)
export const roles = reference.roles as Record<string, { title: string; terms: string[] }>
export const sources = [
  plfs,
  wdi,
  jobs,
  openings,
  source(
    'PMKVY · MSDE via PIB',
    '30 June 2026',
    'PIB reproduction policy',
    ['https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297203'],
    null,
  ),
  source(
    'Jobspiq · Skills demand India',
    '1 Nov & 1 Dec 2026',
    'CC BY 4.0',
    ['https://github.com/jobspiq/jobspiq-public', 'https://creativecommons.org/licenses/by/4.0/'],
    null,
  ),
]
