import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateDemo } from './fixtures.ts'
import { routeFor, adjacency, analyseText, courses } from '../src/data/career.ts'
import { parseCohort } from '../src/data/cohort.ts'
import { parseCsv } from '../src/data/csv.ts'
import { imagePdf } from '../src/report.ts'

test('four recognised skills cannot silently cover ten separate requirements', () => {
  const a = analyseText(
    'Python, SQL, JavaScript, Data Analytics, bread making, glass blowing, pottery, baking, polishing, calligraphy',
    ['Python', 'SQL', 'JavaScript', 'Data Analytics'],
  )
  assert.equal(a.unknown, 6)
  assert.equal(a.detected.length, 4)
})
test('route respects prerequisites, prior learning and overlapping branches', () => {
  assert.deepEqual(routeFor(['Data Engineering', 'LLM Applications'], ['SQL']), [
    'Python',
    'Data Engineering',
    'Data Analytics',
    'Machine Learning',
    'LLM Applications',
  ])
})
test('adjacency uses union denominator and excludes unrelated skills', () => {
  const a = { name: 'SQL', roles: ['a', 'b'] }
  const b = { name: 'Python', roles: ['a', 'c'] }
  const c = { name: 'Other', roles: ['d'] }
  const result = adjacency(a, [a, b, c])
  assert.equal(result.length, 1)
  assert(Math.abs(result[0].score - 100 / 3) < 1e-9)
})
test('cohort imports reject individuals and small cells', () => {
  assert.equal(parseCohort('skill,count\nSQL,10').get('SQL'), 10)
  for (const s of [
    'skill,count\nSQL,1',
    'name,skill,count\nExample,SQL,10',
    'skill,count\nSQL,10\nSQL,12',
  ])
    assert.throws(() => parseCohort(s))
})
test('valid imports can exceed 50,000 rows', () => {
  const csv = [
    'month,region,industry,occupation,skill,demand,supply',
    ...Array.from({ length: 51000 }, (_, i) => '2026-01,R' + i + ',Technology,Developer,SQL,10,12'),
  ].join('\n')
  assert.equal(parseCsv(csv).length, 51000)
})
test('report has a valid cross-reference offset', async () => {
  const pdf = await imagePdf(Uint8Array.of(255, 216, 255, 217), 1, 1).arrayBuffer()
  const s = Buffer.from(pdf).toString('latin1')
  assert(s.startsWith('%PDF-1.4'))
  assert.equal(s.indexOf('xref'), Number(s.match(/startxref\n(\d+)/)[1]))
})
test('all demo skills and prerequisites have a practice task and a learning link', () => {
  const names = routeFor([...new Set(generateDemo().map((r) => r.skill))], [])
  for (const name of names) {
    assert(Object.hasOwn(courses, name), name)
    const [title, url, en, hi] = courses[name]
    assert(title && en && hi && new URL(url).protocol === 'https:')
  }
})
import { catalog, byName } from '../src/data/catalog.ts'
test('taxonomy covers all families, unambiguous aliases and acyclic prerequisites', () => {
  assert.equal(byName.size, 120)
  for (const s of catalog) {
    assert(s.family && s.aliases.length && s.task && s.url.startsWith('https://'), s.name)
    for (const a of s.aliases) assert(analyseText(a, [s.name]).detected.includes(s.name), a)
    const check = (n, stack) => {
      assert(!stack.includes(n), n)
      assert(byName.has(n), n)
      byName.get(n).requires.forEach((k) => check(k, [...stack, n]))
    }
    check(s.name, [])
  }
})
import { ask } from '../src/data/intent.ts'
import { evaluate, chooseModel, series } from '../src/data/market.ts'
import { jobs, openings, plfs, wdi } from '../src/data/adapters/index.ts'
import { semantic } from '../src/data/meaning.ts'
import { remap } from '../src/data/mapping.ts'
import { warnings } from '../src/brief.ts'
test('adapters preserve units and provenance', () => {
  for (const a of [jobs, wdi, plfs, openings])
    assert(a.kind === 'Real' && a.date && a.licence && a.links.every((k) => k.startsWith('https://')))
  assert.equal(plfs.rows.mh, 3.3)
  assert(wdi.rows.every((r) => r.IND > 0 && r.IND < 100))
  assert(jobs.rows['15-1252.00'].abilities.length)
})
test('selection and public horizon evaluation use rolling origins', () => {
  const data = openings.rows.map((v) => ({ ...v, supply: 0 }))
  for (let k of [3, 6, 12]) {
    const result = evaluate(data, k)
    assert.equal(result.n, 24)
    assert(
      [result.mape, result.naive, result.smape, result.baselineSym].every(
        (v) => v > 0 && Number.isFinite(v),
      ),
    )
  }
  assert.equal(chooseModel(series(generateDemo())), 'Holt-Winters')
  assert.equal(evaluate(data.slice(0, 12), 12), null)
})
test('query recognises location, sector and intent without retaining text', () => {
  const a = ask(
    'PrivateTestOne Which skills are growing fastest in Karnataka for manufacturing?',
    generateDemo(),
  )
  assert.deepEqual(a.filters, ['Karnataka', 'Manufacturing'])
  assert(a.list.length && a.list.every((s) => s.trend > 0))
  assert(!JSON.stringify(a).includes('PrivateTestOne'))
})
test('sentence vectors return only ranked labels', () => {
  const result = semantic('PrivateTestOne. Machine learning and predictive models', [
    'SQL',
    'Machine Learning',
  ])
  assert.equal(result.skills[0].name, 'Machine Learning')
  assert(!JSON.stringify(result).includes('PrivateTestOne'))
})
test('mapped CSV must still pass row and header validation', () => {
  const csv = 'period,state,sector,job,topic,needed,trained\n2025-01,R,I,O,S,10,4'
  const fields = 'month,region,industry,occupation,skill,demand,supply'.split(',')
  assert.equal(parseCsv(remap(csv, fields))[0].demand, 10)
  assert.throws(() => parseCsv(remap(csv, [...fields.slice(0, 6), 'demand'])))
  assert.throws(() => remap(csv + ',extra', fields))
})
test('warnings need three uninterrupted increases above supply', () => {
  const history = [1, 2, 3, 4].map((i) => ({ month: '2026-0' + i, demand: 10 * i, supply: i }))
  assert.equal(warnings([{ history }]).length, 1)
  history[3].month = '2026-06'
  assert.equal(warnings([{ history }]).length, 0)
})
import { rollingOrigins } from '../src/data/market.ts'
test('seasonal comparison uses the target month last year and predictions ignore future values', () => {
  const h = openings.rows.map((r) => ({ ...r, supply: 0 }))
  for (const k of [3, 6, 12]) {
    const row = rollingOrigins(h, k).at(-1)
    assert.equal(row.seasonal, h.at(-13).demand)
    const altered = h.map((r, i) => (i >= h.length - k ? { ...r, demand: r.demand + 100000 } : r))
    const next = rollingOrigins(altered, k).at(-1)
    for (const key of ['prediction', 'method', 'last', 'seasonal', 'blend'])
      assert.equal(next[key], row[key])
  }
})

import { readFileSync } from 'node:fs'
import { training, postings, rank, years, studySkills } from '../src/data/publicMarket.ts'
const csvFile = (key) => readFileSync(new URL('../public/data/' + key + '.csv', import.meta.url), 'utf8')
test('PMKVY keeps missing states and the published 120-trainee discrepancy visible', () => {
  const state = training(csvFile('pmkvy_by_state'), 'state')
  const sector = training(csvFile('pmkvy_by_sector'), 'sector')
  assert.equal(state.length, 140)
  assert.equal(sector.length, 144)
  assert(!state.some((s) => s.name === 'Lakshadweep'))
  for (const [i, y] of years.entries()) {
    const sum = (a, k) => a.filter((s) => s.year === y).reduce((n, r) => n + r[k], 0)
    assert.equal(sum(sector, 'trained'), [539992, 2038319, 153388, 85754][i])
    assert.equal(sum(sector, 'trained') - sum(state, 'trained'), i === 1 ? 120 : 0)
    assert.equal(sum(sector, 'certified'), [278115, 1330778, 304680, 30247][i])
    assert.equal(sum(sector, 'certified'), sum(state, 'certified'))
  }
})
test('Jobspiq comparisons answer national questions and decline unsupported local gaps', () => {
  const jobs = postings(csvFile('jobspiq-2026-11-01'), csvFile('jobspiq-2026-12-01'))
  assert.equal(jobs.length, 76)
  assert.equal(rank(jobs, 'Top 10 skills in India').length, 10)
  assert.equal(rank(jobs, 'Demand for Python in India')[0].demand, 23931)
  assert.equal(rank(jobs, 'Python demand')[0].demand, 23931)
  assert.equal(rank(jobs, 'Python demand')[0].before, 41714)
  assert.equal(rank(jobs, 'SQL in Pune'), null)
  assert.equal(rank(jobs, 'Top 5 skill gaps'), null)
  assert(rank(jobs, 'Fastest growing skills').length > 0)
  assert(studySkills(jobs, 'Data Engineer', null).length > 0)
  assert.equal(studySkills(jobs, '', ['Welding'])[0].demand, null)
})
