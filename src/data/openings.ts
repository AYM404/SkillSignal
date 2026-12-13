import { shiftMonth } from './market.ts'
export const seriesId = 'JTS000000000000000JOL'
export const endpoint = 'https://api.bls.gov/publicAPI/v1/timeseries/data/' + seriesId
type ResponseData = {
  status: string
  Results?: {
    series: {
      seriesID: string
      data: { year: string; period: string; value: string; footnotes?: { code?: string }[] }[]
    }[]
  }
}
export function observations(payload: ResponseData) {
  const series = payload.Results?.series?.[0]
  if (payload.status !== 'REQUEST_SUCCEEDED' || series?.seriesID !== seriesId)
    throw Error('Unexpected series')
  const rows = series.data
    .filter((r) => r.period !== 'M13')
    .map((r) => {
      const month = r.year + '-' + r.period.slice(1)
      if (
        !/^20\d{2}-(0[1-9]|1[012])$/.test(month) ||
        !/^\d{1,6}$/.test(r.value) ||
        Number(r.value) === 0
      )
        throw Error('Invalid observation')
      return {
        month,
        demand: Number(r.value) * 1000,
        preliminary: !!r.footnotes?.some((n) => n.code === 'P'),
      }
    })
    .sort((a, b) => a.month.localeCompare(b.month))
  if (
    rows.length < 24 ||
    rows.length > 120 ||
    rows.some((r, i) => i && r.month !== shiftMonth(rows[i - 1].month, 1))
  )
    throw Error('Incomplete history')
  return rows
}
export async function fetchOpenings(since = '') {
  const res = await fetch(endpoint, {
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(13000),
  })
  if (!res.ok) throw Error('Unavailable source')
  const rows = observations(await res.json())
  if (rows.at(-1)!.month < since) throw Error('Older data')
  return { checked: new Date().toISOString().slice(0, 10), rows }
}
