import { collect } from './evidence.mjs'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import assert from 'node:assert/strict'
const cached = process.argv.includes('--cached')
let year = Number(process.env.INDICATOR_YEAR || new Date().getUTCFullYear() - 1)
const base = 'https://api.worldbank.org/v2/country/all'
const onet = 'https://www.onetcenter.org/dl_files/database/db_30_3_text/'
async function load(name, url) {
  if (cached) return readFile('.playwright/' + name, 'utf8')
  const r = await fetch(url, { signal: AbortSignal.timeout(90000) })
  if (!r.ok) throw Error(url + ' returned ' + r.status)
  return r.text()
}
const [countries, stats, titles, software] = await Promise.all([
  load('x3', base + '?format=json&per_page=400'),
  load('x0', base + '/indicator/SL.UEM.TOTL.ZS?format=json&date=' + year + '&per_page=400'),
  load('x1', onet + 'Occupation%20Data.txt'),
  load('onet', onet + 'Software%20Skills.txt'),
])
let [meta, values] = JSON.parse(stats)
if (
  !cached &&
  !process.env.INDICATOR_YEAR &&
  (!values || values.filter((v) => Number.isFinite(v.value)).length < 150)
) {
  year--
  ;[meta, values] = JSON.parse(
    await load('', base + '/indicator/SL.UEM.TOTL.ZS?format=json&date=' + year + '&per_page=400'),
  )
}
const ids = new Set(
  JSON.parse(countries)[1]
    .filter((c) => c.region.value !== 'Aggregates')
    .map((c) => c.id),
)
const economies = values
  .filter((r) => ids.has(r.countryiso3code) && Number.isFinite(r.value) && Number(r.date) === year)
  .map((r) => ({ name: r.country.value, code: r.countryiso3code, rate: r.value }))
  .sort((a, b) => a.name.localeCompare(b.name))
assert(economies.length > 130 && economies.every((e) => e.rate >= 0 && e.rate <= 100))
const lines = (s) =>
  s
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => l.split('\t'))
const labels = new Map(lines(titles).map(([id, title]) => [id, title]))
const roles = {}
for (const [id, technology, , , hot, inDemand] of lines(software)) {
  if (!labels.has(id) || inDemand !== 'Y' || hot !== 'Y' || technology.length < 2) continue
  const role = (roles[id] ??= { title: labels.get(id), terms: [] })
  if (!role.terms.includes(technology)) role.terms.push(technology)
}
assert(Object.keys(roles).length > 100 && roles['15-1252.00'])
await mkdir('public/data', { recursive: true })
await collect(year, ids, cached)
await writeFile(
  'public/data/reference.json',
  JSON.stringify({ year, updated: meta.lastupdated, economies, roles }),
)
console.log(
  economies.length,
  'economies,',
  Object.keys(roles).length,
  'O*NET profiles',
  roles['15-1252.00'],
)
