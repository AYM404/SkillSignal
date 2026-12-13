import Papa from 'papaparse'
import { expanded, type RecordRow } from './market.ts'

export const headers = ['month', 'region', 'industry', 'occupation', 'skill', 'demand', 'supply']
export const maxBytes = 25 * 1024 * 1024

export function parseCsv(input: string): RecordRow[] {
  const { data, errors } = Papa.parse<string[]>(input.replace(/^\uFEFF/, ''), {
    delimiter: ',',
    skipEmptyLines: 'greedy',
  })
  if (errors.length)
    throw new Error(
      'Malformed CSV. Check commas and double quotes near record ' + ((errors[0].row ?? 0) + 1) + '.',
    )
  const columns = data.shift()?.map((c) => c.trim().toLowerCase()) ?? []
  const extra = ['country', 'city', 'capacity']
  if (
    new Set(columns).size !== columns.length ||
    columns.some((c) => ![...headers, ...extra].includes(c)) ||
    !headers.every((h) => columns.includes(h))
  )
    throw new Error('Incorrect header. Required columns: ' + headers.join(', ') + '.')
  if (!data.length) throw new Error('There are no data rows. Add at least one monthly record.')
  if (data.length > 250000) throw new Error('Upload up to 250,000 records at a time.')
  const seen = new Set<string>()
  return data.map((line, index) => {
    const fail = (reason: string) => new Error('Record ' + (index + 1) + ' — ' + reason)
    if (line.length !== columns.length)
      throw fail(
        'Expected seven fields plus any optional columns in the header. Put quotes around labels containing commas.',
      )
    const [month, region, industry, occupation, skill, demand, supply] = headers.map((h) =>
      line[columns.indexOf(h)].trim(),
    )
    if (!/^(19|20)\d{2}-(0[1-9]|1[012])$/.test(month))
      throw fail('Use YYYY-MM for month, from 1900-01 to 2099-12.')
    const optional = (key: string) => line[columns.indexOf(key)]?.trim()
    const country = optional('country'),
      city = optional('city'),
      capacity = optional('capacity')
    if (capacity !== undefined && !/^\d{1,9}$/.test(capacity))
      throw fail('Capacity must be a non-negative integer.')
    const labels = [
      region,
      industry,
      occupation,
      skill,
      ...[country, city].filter((v): v is string => v !== undefined),
    ]
    labels.forEach((label, i) => {
      if (!label || label.length > 80 || /^[=+\-@]|[\u0000-\u001f]/.test(label))
        throw fail(
          'Enter a plain text ' +
            (headers[i + 1] && i < 4 ? headers[i + 1] : 'location') +
            ' (1–80 characters, no formula prefixes).',
        )
    })
    if (![demand, supply].every((s) => /^\d{1,9}$/.test(s)))
      throw fail(
        'Demand and supply must be non-negative whole numbers of up to nine digits, without separators.',
      )
    const key = JSON.stringify([month, ...labels])
    if (seen.has(key))
      throw fail('Duplicate month, region, industry, occupation and skill. Combine the counts first.')
    seen.add(key)
    return {
      ...(country ? { country } : {}),
      ...(city ? { city } : {}),
      ...(capacity !== undefined ? { capacity: Number(capacity) } : {}),
      month,
      region,
      industry,
      occupation,
      skill,
      demand: Number(demand),
      supply: Number(supply),
    }
  })
}

function csvChunks(rows: RecordRow[]) {
  const columns = [...headers, ...['country', 'city', 'capacity'].filter((k) => rows[0] && k in rows[0])]
  const parts: string[] = []
  let batch: RecordRow[] = []
  function flush() {
    const chunk = Papa.unparse(batch, { columns, header: !parts.length, escapeFormulae: true })
    if (parts.length) parts.push('\r\n')
    parts.push(chunk)
    batch = []
  }
  for (const row of expanded(rows)) {
    batch.push(row)
    if (batch.length === 4096) flush()
  }
  if (batch.length || !parts.length) flush()
  return parts
}
export function toCsv(rows: RecordRow[]) {
  return csvChunks(rows).join('')
}

export function download(rows: RecordRow[], filename: string) {
  const url = URL.createObjectURL(
    new Blob(['\uFEFF', ...csvChunks(rows)], { type: 'text/csv;charset=utf-8' }),
  )
  const link = document.createElement('a')
  link.href = url
  link.download = filename + '.csv'
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
