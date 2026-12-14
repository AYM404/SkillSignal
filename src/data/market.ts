export type Period = { month: string; demand: number; supply: number }
export type RecordRow = Period & {
  // Interleaved monthly counts share one set of labels.
  samples?: Uint16Array
  span?: number
  country?: string
  city?: string
  capacity?: number
  region: string
  industry: string
  occupation: string
  skill: string
}
export type Filters = {
  city?: string
  region: string
  industry: string
  occupation: string
  months: number
}
export const defaults: Filters = { city: '', region: '', industry: '', occupation: '', months: 12 }

export const number = (n: number) =>
  n.toLocaleString(typeof document === 'undefined' ? 'en-US' : document.documentElement.dataset.locale, {
    maximumFractionDigits: 1,
  })
export const percent = (n: number | null) =>
  n === null
    ? typeof document !== 'undefined' && document.documentElement.lang === 'hi'
      ? 'उपलब्ध नहीं'
      : 'Not available'
    : n.toLocaleString(
        typeof document === 'undefined' ? 'en-US' : document.documentElement.dataset.locale,
        { minimumFractionDigits: 1, maximumFractionDigits: 1 },
      ) + '%'
export const change = (a: number, b: number) => (a > 0 ? (100 * (b - a)) / a : null)
export const coverage = (p: Period) => (p.demand ? (100 * p.supply) / p.demand : null)
export const gap = (p: Period) => p.demand - p.supply
function monthsOf(row: RecordRow) {
  const length = row.span ?? row.samples!.length / 3
  return Array.from({ length }, (_, i) => shiftMonth(row.month, 1 + i - length))
}
export function* expanded(rows: RecordRow[]): Generator<RecordRow> {
  for (const row of rows) {
    if (!row.samples) {
      yield row
      continue
    }
    const { samples, span, ...labels } = row
    const length = samples.length / 3
    for (let i = length - (span ?? length); i < length; i++) {
      yield {
        ...labels,
        month: shiftMonth(row.month, 1 + i - length),
        demand: samples[i * 3],
        supply: samples[i * 3 + 1],
        capacity: samples[i * 3 + 2],
      }
    }
  }
}
export const unique = (
  rows: RecordRow[],
  key: 'month' | 'region' | 'industry' | 'occupation' | 'skill',
) =>
  key === 'month' && rows[0]?.samples ? monthsOf(rows[0]) : [...new Set(rows.map((r) => r[key]))].sort()
export function dateOf(month: string) {
  return new Date(month + '-01T00:00:00Z')
}
export const monthLabel = (month: string, year = true) =>
  dateOf(month).toLocaleString(
    typeof document === 'undefined' ? 'en-GB' : document.documentElement.dataset.locale,
    {
      month: 'short',
      year: year ? 'numeric' : undefined,
      timeZone: 'UTC',
    },
  )
export function shiftMonth(month: string, n: number) {
  const d = dateOf(month)
  d.setUTCMonth(d.getUTCMonth() + n)
  return d.toISOString().slice(0, 7)
}

export function selectRows(rows: RecordRow[], filters: Filters) {
  if (!rows.length) return []
  const last = unique(rows, 'month').at(-1)!
  const start = shiftMonth(last, 1 - filters.months)
  const matched = rows.filter(
    (row) =>
      row.month >= start &&
      (!filters.city || filters.city === row.city) &&
      (!filters.region || filters.region === row.region) &&
      (!filters.industry || filters.industry === row.industry) &&
      (!filters.occupation || filters.occupation === row.occupation),
  )
  if (!matched[0]?.samples) return matched
  const span = Math.min(filters.months, matched[0].span ?? matched[0].samples.length / 3)
  return matched.map((row) => Object.assign({}, row, { span }))
}

export function series(rows: RecordRow[]) {
  if (rows[0]?.samples) {
    const totals = monthsOf(rows[0]).map((month) => ({ month, demand: 0, supply: 0 }))
    const start = rows[0].samples.length - 3 * totals.length
    for (const { samples } of rows)
      for (let i = 0, j = start; i < totals.length; i++, j += 3) {
        totals[i].demand += samples![j]
        totals[i].supply += samples![j + 1]
      }
    return totals
  }
  const months = new Map<string, Period>()
  for (const { month, demand, supply } of rows) {
    const value = months.get(month) ?? { month, demand: 0, supply: 0 }
    value.demand += demand
    value.supply += supply
    months.set(month, value)
  }
  return [...months.values()].sort((a, b) => a.month.localeCompare(b.month))
}

export function summaries(
  rows: RecordRow[],
  key: 'skill' | 'region' | 'industry' | 'occupation' | 'city',
) {
  const groups = new Map<string, RecordRow[]>()
  rows.forEach((row) => {
    if (!row[key]) return
    const group = groups.get(row[key]!) ?? []
    group.push(row)
    groups.set(row[key]!, group)
  })
  return [...groups]
    .map(([name, group]) => {
      const history = series(group)
      const latest = history.at(-1)!
      const trend = history.length < 2 ? null : change(history[0].demand, latest.demand)
      return { name, history, ...latest, trend, roles: unique(group, 'occupation') }
    })
    .sort((a, b) => b.demand - a.demand)
}

export type Summary = ReturnType<typeof summaries>[number]
export const byTrend = (a: Summary, b: Summary) => (b.trend ?? -Infinity) - (a.trend ?? -Infinity)

export function monthDistance(start: string, end: string) {
  const a = dateOf(start),
    b = dateOf(end)
  return (b.getUTCFullYear() - a.getUTCFullYear()) * 12 + b.getUTCMonth() - a.getUTCMonth()
}

// Ordinary least squares with an approximate pointwise 95% confidence
// interval for mean demand. Student t critical values for 1–10 df.
const critical = [0, 12.706, 4.303, 3.182, 2.776, 2.571, 2.447, 2.365, 2.306, 2.262, 2.228]
export function forecast(history: Period[], horizon: 6 | 12) {
  const n = history.length
  if (n < 3) return []
  if (seasonalReady(history))
    return chooseModel(history) === 'Damped trend' ? damped(history, horizon) : winters(history, horizon)
  const x = history.map((p) => monthDistance(history[0].month, p.month))
  const meanX = x.reduce((s, v) => s + v, 0) / n
  const meanY = history.reduce((s, p) => s + p.demand, 0) / n
  const ss = x.reduce((s, v) => s + (v - meanX) ** 2, 0)
  const slope = history.reduce((s, p, i) => s + (x[i] - meanX) * (p.demand - meanY), 0) / ss
  const fit = (v: number) => meanY + (v - meanX) * slope
  const error = Math.sqrt(history.reduce((s, p, i) => s + (p.demand - fit(x[i])) ** 2, 0) / (n - 2))
  const count = (v: number) => Math.max(0, Math.round(v))
  return Array.from({ length: horizon }, (_, i) => {
    const v = x[n - 1] + i + 1
    const y = fit(v)
    const width = (critical[n - 2] ?? 2.228) * error * Math.sqrt(1 / n + (v - meanX) ** 2 / ss)
    return {
      month: shiftMonth(history[n - 1].month, i + 1),
      demand: count(y),
      low: count(y - width),
      high: count(y + width),
    }
  })
}
export function seasonalReady(h: Period[]) {
  return h.length >= 24 && monthDistance(h[0].month, h.at(-1)!.month) === h.length - 1
}
// Additive Holt-Winters, initial seasonal effects centred on the first year's trend.
function winters(h: Period[], horizon: number) {
  const v = h.map((p) => p.demand)
  const mean = (a: number[]) => a.reduce((sum, n) => sum + n, 0) / a.length
  const first = mean(v.slice(0, 12))
  let trend = (mean(v.slice(12, 24)) - first) / 12,
    level = first + 5.5 * trend
  const effects = v.slice(0, 12).map((val, i) => val - first - (i - 5.5) * trend)
  const residuals: number[] = []
  for (let i = 12; i < v.length; i++) {
    const old = level,
      j = i % 12
    residuals.push(v[i] - level - trend - effects[j])
    level = 0.35 * (v[i] - effects[j]) + 0.65 * (old + trend)
    trend = 0.12 * (level - old) + 0.88 * trend
    effects[j] = 0.25 * (v[i] - level) + 0.75 * effects[j]
  }
  const rms = Math.sqrt(mean(residuals.map((x) => x * x)))
  return Array.from({ length: horizon }, (_, i) => {
    const y = level + (i + 1) * trend + effects[(v.length + i) % 12]
    const w = 1.96 * rms * Math.sqrt(1 + i * 0.35)
    const count = (a: number) => Math.max(0, Math.round(a))
    return {
      month: shiftMonth(h.at(-1)!.month, i + 1),
      demand: count(y),
      low: count(y - w),
      high: count(y + w),
    }
  })
}
export function backtest(h: Period[]) {
  const scores: number[][] = []
  for (let i = Math.max(h.length - 12, seasonalReady(h) ? 24 : 3); i < h.length; i++) {
    const actual = h[i].demand
    if (!actual || monthDistance(h[i - 1].month, h[i].month) !== 1) continue
    const guess = forecast(h.slice(0, i), 6)[0].demand
    scores.push([guess, h[i - 1].demand].map((y) => (100 * Math.abs(y - actual)) / actual))
  }
  const avg = (i: number) => scores.reduce((sum, r) => sum + r[i], 0) / scores.length
  return scores.length ? { n: scores.length, model: avg(0), naive: avg(1) } : null
}
function damped(h: Period[], k: number) {
  let level = h[0].demand,
    slope = 0,
    sse = 0
  for (const p of h.slice(1)) {
    const y = level + 0.9 * slope,
      err = p.demand - y
    sse += err ** 2
    level = y + 0.45 * err
    slope = 0.9 * slope + 0.12 * err
  }
  return Array.from({ length: k }, (_, i) => {
    const d = level + 9 * (1 - 0.9 ** (i + 1)) * slope,
      w = 1.96 * Math.sqrt((sse / (h.length - 1)) * (1 + 0.35 * i)),
      c = (v: number) => Math.max(0, Math.round(v))
    return { month: shiftMonth(h.at(-1)!.month, i + 1), demand: c(d), low: c(d - w), high: c(d + w) }
  })
}
export function chooseModel(h: Period[]) {
  if (!seasonalReady(h)) return 'Linear fallback'
  let a = 0,
    b = 0
  for (let i = Math.max(24, h.length - 12); i < h.length; i++) {
    const prefix = h.slice(0, i)
    a += Math.abs(winters(prefix, 6)[0].demand - h[i].demand)
    b += Math.abs(damped(prefix, 1)[0].demand - h[i].demand)
  }
  return b < a ? 'Damped trend' : 'Holt-Winters'
}
export function rollingOrigins(h: Period[], k: 3 | 6 | 12) {
  const results = []
  for (let i = h.length - k; i >= 24 && results.length < 24; i--) {
    const input = h.slice(Math.max(0, i - 36), i)
    const last = input.at(-1)!
    const target = h[i + k - 1]
    if (!seasonalReady(input) || !target.demand || monthDistance(last.month, target.month) !== k)
      continue
    const seasonal = input[input.length + k - 12 - 1]
    const prediction = forecast(input, 12)[k - 1].demand
    results.push({
      origin: last.month,
      target: target.month,
      actual: target.demand,
      method: chooseModel(input),
      prediction,
      last: last.demand,
      seasonal: seasonal.demand,
      blend: (prediction + last.demand) / 2,
    })
  }
  return results.reverse()
}
export function evaluate(h: Period[], k: 3 | 6 | 12) {
  const rows = rollingOrigins(h, k)
  if (!rows.length) return null
  const mean = (key: 'prediction' | 'last' | 'seasonal' | 'blend', sym = false) =>
    rows.reduce(
      (sum, r) => sum + (sym ? 200 / (r.actual + r[key]) : 100 / r.actual) * Math.abs(r.actual - r[key]),
      0,
    ) / rows.length
  return {
    n: rows.length,
    mape: mean('prediction'),
    smape: mean('prediction', true),
    naive: mean('last'),
    baselineSym: mean('last', true),
    seasonal: mean('seasonal'),
    seasonalSym: mean('seasonal', true),
    blend: mean('blend'),
    blendSym: mean('blend', true),
  }
}
