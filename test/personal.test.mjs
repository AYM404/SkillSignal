import test from 'node:test'
import assert from 'node:assert/strict'
import { extract, nearest } from '../src/data/matching.ts'
import { backtest, series, seasonalReady, selectRows, defaults } from '../src/data/market.ts'
import { generateDemo } from '../src/data/demo.ts'
import { parseCsv, toCsv } from '../src/data/csv.ts'

test('recognise aliases without leaking text or matching partial words', () => {
  const vocabulary = ['SQL', 'Machine Learning', 'JavaScript', 'Cloud Computing', 'Python']
  const a = extract('ConfidentialExample, PYTHON, AWS, sql and React', vocabulary)
  const b = extract('JavaScript, NoSQL and Pythonic syntax', vocabulary)
  assert.deepEqual(a.detected, ['SQL', 'Cloud Computing', 'Python'])
  assert.deepEqual(b.detected, ['JavaScript'])
  assert.deepEqual(extract('मशीन लर्निंग', vocabulary).detected, ['Machine Learning'])
  assert(!JSON.stringify(a).includes('ConfidentialExample'))
  assert(nearest(a.terms).every((r) => r.matched.length >= 2))
  assert(nearest(a.terms).length > 0)
  assert.deepEqual(nearest([]), [])
})
test('seasonal evaluation scores twelve unseen months and handles missing values', () => {
  const months = series(generateDemo())
  assert(seasonalReady(months))
  assert(!seasonalReady(months.filter((_, i) => i !== 4)))
  const metrics = backtest(months)
  assert.equal(metrics.n, 12)
  assert(metrics.model < metrics.naive)
  assert.equal(backtest(months.map((p) => ({ ...p, demand: 0 }))), null)
})
test('cities reconcile to state and extended CSV survives round trip', () => {
  const state = selectRows(generateDemo(), { ...defaults, region: 'Maharashtra' })
  const rows = parseCsv(toCsv(state))
  assert.deepEqual(rows, state)
  assert.equal(new Set(rows.map((r) => r.city)).size, 2)
  const a = selectRows(rows, { ...defaults, city: 'Pune' })
  const b = selectRows(rows, { ...defaults, city: 'Mumbai' })
  assert.equal(series(a).at(-1).demand + series(b).at(-1).demand, series(rows).at(-1).demand)
})
