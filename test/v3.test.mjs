import { test } from 'node:test'
import assert from 'node:assert/strict'
import { generateDemo } from '../src/data/demo.ts'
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
