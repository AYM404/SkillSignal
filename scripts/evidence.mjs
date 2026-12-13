import { readFile, writeFile } from 'node:fs/promises'
import { unzipSync, strFromU8 } from 'fflate'
import assert from 'node:assert/strict'
export async function collect(year, ids, cached) {
  const url = [
    'https://fred.stlouisfed.org/graph/fredgraph.csv?id=JTSJOL',
    ...['SL.UEM.1524.ZS', 'SL.TLF.CACT.ZS'].map(
      (k) =>
        'https://api.worldbank.org/v2/country/all/indicator/' +
        k +
        '?format=json&date=' +
        year +
        '&per_page=400',
    ),
    'https://www.onetcenter.org/dl_files/database/db_30_3_text.zip',
    'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2196924',
    'https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2057970',
    'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088563',
    'https://www.bls.gov/emp/tables/occupational-projections-and-characteristics.htm',
  ]
  const files = ['raw0', 'raw1', 'raw2', 'source0', 'more0', 'more1', 'source2', 'more2']
  const data = await Promise.all(
    url.map(async (u, i) => {
      if (cached) return readFile('.playwright/' + files[i])
      const res = await fetch(u, { signal: AbortSignal.timeout(150000) })
      if (!res.ok) throw Error(u + ' ' + res.status)
      return Buffer.from(await res.arrayBuffer())
    }),
  )
  const plain = (i) =>
    data[i]
      .toString()
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
  const plfs = plain(4)
  const india = {
    ur: +plfs.match(/As per the latest available Annual PLFS.{1,260}?to ([\d.]+)% in 2023-24/)[1],
    mh: +plfs.match(/in Maharashtra has decreased.{1,90}?to ([\d.]+)% in 2023-24/)[1],
    lfpr: +plain(5).match(
      /Labour Force Participation Rate \(LFPR\).{1,120}?was ([\d.]+)% during July 2023/,
    )[1],
    ncs: Number(
      plain(6)
        .match(/01st January 2024 to 15th December 2024, ([\d,]+) vacancies/)[1]
        .replaceAll(',', ''),
    ),
  }
  assert.deepEqual(india, { ur: 3.2, mh: 3.3, lfpr: 60.1, ncs: 18933219 })
  const employment = plain(7)
  const period = employment
    .match(/Employment change, percent, (\d{4})&ndash;(\d{2})/)
    .slice(1)
    .join('–')
  const growth = new Map(
    [...employment.matchAll(/(\d\d-\d{4}) Line item (?:[\d.,-]+ ){5}(-?[\d.]+)/g)].map((v) => [
      v[1],
      +v[2],
    ]),
  )
  assert(growth.size > 400)
  const jolts = data[0]
    .toString()
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((l) => {
      let [d, n] = l.split(',')
      return { month: d.slice(0, 7), demand: +n }
    })
  assert(jolts.length > 120 && jolts.every((v) => v.demand > 0))
  const rates = [1, 2].map((i) => {
    const [meta, series] = JSON.parse(data[i])
    const entries = series.filter(
      (v) =>
        ids.has(v.countryiso3code) &&
        +v.date === year &&
        Number.isFinite(v.value) &&
        v.value >= 0 &&
        v.value <= 100,
    )
    assert(entries.length > 130)
    return {
      date: meta.lastupdated,
      data: Object.fromEntries(entries.map((v) => [v.countryiso3code, v.value])),
    }
  })
  const z = unzipSync(data[3], {
    filter: (f) =>
      /\/(Abilities|Essential Skills|Transferable Skills|Job Zones|Work Context)\.txt$/.test(f.name),
  })
  const table = (name) =>
    strFromU8(z['db_30_3_text/' + name + '.txt'])
      .trim()
      .split(/\r?\n/)
      .slice(1)
      .map((l) => l.split('\t'))
  const profiles = {}
  for (const [id, zone] of table('Job Zones'))
    profiles[id] = {
      zone: +zone,
      outlook: growth.get(id.slice(0, 7)) ?? null,
      automation: null,
      skills: [],
      abilities: [],
    }
  for (const r of table('Work Context'))
    if (profiles[r[0]] && r[2] === 'Degree of Automation' && r[3] === 'CX' && r[10] === 'N')
      profiles[r[0]].automation = +r[5]
  for (const name of ['Abilities', 'Essential Skills', 'Transferable Skills'])
    for (const r of table(name))
      if (profiles[r[0]] && r[3] === 'IM' && r[9] === 'N')
        profiles[r[0]][name === 'Abilities' ? 'abilities' : 'skills'].push([r[2], +r[4]])
  for (const p of Object.values(profiles))
    for (const k of ['skills', 'abilities'])
      p[k] = p[k]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map((v) => v[0])
  assert(
    Object.values(profiles).filter((p) => p.automation && p.skills.length && p.abilities.length).length >
      500,
  )
  await writeFile(
    'public/data/evidence.json',
    JSON.stringify({
      india,
      year,
      rates,
      jolts,
      profiles,
      period,
      url,
      asOf: new Date().toISOString().slice(0, 10),
    }),
  )
  console.log(india, period, jolts.at(-1), Object.keys(profiles).length)
}
