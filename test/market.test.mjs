import test from 'node:test'
import assert from 'node:assert/strict'
import { generateDemo, compactDemo, territories } from '../src/data/demo.ts'
import { parseCsv, toCsv } from '../src/data/csv.ts'
import {
  change,
  coverage,
  defaults,
  forecast,
  gap,
  selectRows,
  series,
  summaries,
  unique,
} from '../src/data/market.ts'

const demo = generateDemo()
const header = 'month,region,industry,occupation,skill,demand,supply'
const valid = '2026-11,"Delhi, NCR",Technology,Developer,Python,200,190'

test('demo covers 36 months, all 36 Indian regions, eight industries and 120 skills', () => {
  assert.equal(series(demo).length, 36)
  assert.equal(unique(demo, 'region').length, 36)
  assert.equal(unique(demo, 'industry').length, 8)
  assert.equal(unique(demo, 'skill').length, 120)
  assert.deepEqual(parseCsv(toCsv(demo)), demo)
})

test('all dimensions intersect and summary totals reconcile', () => {
  const filters = { region: 'Karnataka', industry: 'Technology', occupation: 'AI Engineer', months: 3 }
  const rows = selectRows(demo, filters)
  assert.deepEqual(unique(rows, 'month'), ['2026-09', '2026-10', '2026-11'])
  assert.equal(rows.length, 9)
  assert.deepEqual(selectRows(demo, { ...filters, industry: 'Healthcare' }), [])
  const latest = series(rows).at(-1)
  assert.equal(
    summaries(rows, 'skill').reduce((total, s) => total + gap(s), 0),
    gap(latest),
  )
  assert.equal(coverage({ demand: 0, supply: 4 }), null)
  assert.equal(change(0, 100), null)
})

test('calendar windows omit stale rows even if the last few months have gaps', () => {
  const rows = parseCsv([header, valid, valid.replace('2026-11', '2025-08')].join('\n'))
  assert.equal(selectRows(rows, defaults).length, 1)
})

test('CSV accepts quoted fields, UTF-8 BOM and reordered columns', () => {
  const rows = parseCsv('\uFEFF' + header + '\r\n' + valid)
  assert.equal(rows[0].region, 'Delhi, NCR')
  assert.deepEqual(
    parseCsv(
      'MONTH,region,industry,occupation,skill,supply,demand\n' + valid.replace('200,190', '190,200'),
    ),
    rows,
  )
})

test('CSV reports header, missing row, malformed field, count and duplicate errors', () => {
  assert.throws(() => parseCsv('invalid,csv'), /header/)
  assert.throws(() => parseCsv(header), /no data/)
  for (const [line, error] of [
    ['2026-01,wrong', /seven fields/],
    [valid.replace('2026-11', '2026-13'), /YYYY-MM/],
    [valid.replace('Python', ''), /skill/],
    [valid.replace('Python', '=1+1'), /formula/],
    [valid.replace('200', '-2'), /non-negative/],
    [valid.replace('190', '1.5'), /non-negative/],
    [valid + '\n' + valid, /Duplicate/],
    ['"unclosed', /Malformed/],
  ])
    assert.throws(() => parseCsv(header + '\n' + line), error)
})

test('least squares respects elapsed months and requires at least three observations', () => {
  const history = [
    { month: '2026-08', demand: 5 },
    { month: '2026-10', demand: 15 },
    { month: '2026-11', demand: 20 },
  ]
  assert.deepEqual(forecast(history.slice(0, 2), 6), [])
  const result = forecast(history, 6)
  assert.deepEqual(result[0], { month: '2026-12', demand: 25, low: 25, high: 25 })
  assert.equal(result[5].month, '2027-05')
  const year = forecast(series(demo), 12)
  assert.equal(year.length, 12)
  assert(year.every((p) => p.low >= 0 && p.low < p.demand && p.high > p.demand))
  assert(year[11].high - year[11].low > year[0].high - year[0].low)
})
import { ask } from '../src/data/intent.ts'
import { readFileSync } from 'node:fs'
const compact = compactDemo()
test('each Indian region has a unique map path and comparable monthly series', () => {
  const map = JSON.parse(readFileSync('public/data/india.json', 'utf8'))
  assert.deepEqual(map.locations.map((r) => r.name).sort(), unique(compact, 'region'))
  assert.equal(new Set(map.locations.map((r) => r.id)).size, 36)
  assert.equal(map.locations.filter((r) => territories.has(r.name)).length, 8)
  for (const row of map.locations) {
    assert.match(row.path, /^M.+Z$/)
    const result = ask('Demand in ' + row.name, compact)
    assert.deepEqual(result.filters, [row.name])
    assert(result.list.length, row.name)
  }
  assert.deepEqual(series(compact), series(demo))
  for (const months of [3, 6, 12, 36]) {
    const f = { ...defaults, months, region: 'Ladakh' }
    const out = selectRows(compact, f)
    assert.deepEqual(summaries(out, 'skill'), summaries(selectRows(demo, f), 'skill'))
    assert.deepEqual(series(parseCsv(toCsv(out))), series(out))
  }
  assert.deepEqual(selectRows([], defaults), [])
})
test('market questions handle variants, grouping, comparisons, unavailable data and CSV labels', () => {
  const rows = selectRows(compact, defaults)
  const compare = ask('Compare Python demand in Karnataka and Maharashtra', rows)
  assert.equal(compare.dimension, 'region')
  assert.deepEqual(compare.list.map((r) => r.name).sort(), ['Karnataka', 'Maharashtra'])
  assert.equal(ask('top 3 skills in Bangalore', rows).list.length, 3)
  assert.deepEqual(ask('SQL in Tamil Nadu', rows).filters, ['Tamil Nadu', 'SQL'])
  assert.deepEqual(ask('Python demand in Uttar Pradesh', rows).filters, ['Uttar Pradesh', 'Python'])
  assert.equal(ask('Which state has the most demand for Python?', rows).dimension, 'region')
  assert.equal(ask('Top 5 skill gaps', rows).intent, 'Gap')
  assert.equal(ask('fastest growing skills', rows).intent, 'Growth')
  assert.equal(ask('all states by demand', rows).list.length, 28)
  assert.equal(ask('all union territories by demand', rows).list.length, 8)
  assert.equal(ask('compare all regions', rows).list.length, 36)
  assert.equal(
    ask('What skills do I need to become a data scientist in Bangalore?', rows).list.length,
    4,
  )
  assert.equal(ask('What are the most in-demand skills in India right now?', rows).list.length, 5)
  assert.equal(ask('How much demand is there for Python in Tamil Nadu?', rows).list.length, 1)
  assert.equal(ask('What are the top 5 emerging skills in AI?', rows).list.length, 5)
  assert.equal(ask('Top skills in Atlantis', rows).list.length, 0)
  assert.equal(ask('Python', parseCsv([header, valid].join('\n'))).list[0].demand, 200)
  assert(ask('SQL', parseCsv([header, valid].join('\n'))).error)
  assert(
    ask(
      'Top skills in Goa',
      rows.filter((r) => r.region === 'Bihar'),
    ).error,
  )
})
import { observations, seriesId } from '../src/data/openings.ts'
import { textTable, pdfTable } from '../src/data/table.ts'
test('opening feed verifies the series, consecutive months and units', () => {
  const data = Array.from({ length: 24 }, (_, i) => ({
    year: String(2024 + Math.floor(i / 12)),
    period: 'M' + String(1 + (i % 12)).padStart(2, '0'),
    value: String(4000 + i),
  }))
  const payload = { status: 'REQUEST_SUCCEEDED', Results: { series: [{ seriesID: seriesId, data }] } }
  assert.equal(observations(payload)[0].demand, 4000000)
  assert.throws(() => observations({ ...payload, status: 'REQUEST_FAILED' }))
  data[1].period = 'M04'
  assert.throws(() => observations(payload))
})
test('table import validates aligned PDF and delimited rows', () => {
  assert.equal(textTable('skill|count\nPython|6'), 'skill,count\r\nPython,6')
  assert.equal(
    pdfTable([
      { x: 0, y: 8, text: 'skill' },
      { x: 62, y: 8, text: 'count' },
      { x: 0, y: 1, text: 'Python' },
      { x: 62, y: 1, text: '5' },
    ]),
    'skill,count\r\nPython,5',
  )
  assert.throws(() => textTable('My private notes'))
  assert.throws(() => pdfTable([]))
})
import { cadres } from '../src/data/ias.ts'
test('PIB cadres preserve irregular annual snapshots separately from monthly skill counts', () => {
  assert.equal(new Set(cadres.map((c) => c.state)).size, 23)
  const c = cadres.find((c) => c.state === 'Maharashtra')
  assert.deepEqual(
    c.rows.map((r) => r.vacant),
    [77, 89, 76],
  )
  assert.equal(c.change, -13)
  assert.equal(c.forecast.vacant, 76)
})
