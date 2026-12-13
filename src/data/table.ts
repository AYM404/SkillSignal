import Papa from 'papaparse'
export const acceptTables = '.csv,.xlsx,.xls,.docx,.doc,.pdf'

export function tableCsv(rows: string[][]) {
  const filtered = rows.map((row) => row.map((v) => v.trim())).filter((row) => row.some(Boolean))
  const header = filtered[0]
  if (!header || header.length < 2 || filtered.length < 2)
    throw Error('No table found. Include column names and at least one row.')
  if (filtered.some((r) => r.length !== header.length))
    throw Error('Inconsistent table width. Use one line per row or export as CSV.')
  return Papa.unparse(filtered.filter((r, i) => !i || !r.every((cell, j) => header[j] === cell)))
}

export function textTable(text: string) {
  const lines = text
    .trim()
    .split(/\r?\n/)
    .map((s) => s.trim())
    .filter(Boolean)
  const sep = [',', '\t', '|', ';'].find((c) => lines[0]?.includes(c))
  if (!sep) return tableCsv(lines.map((line) => line.split(/\s{2,}/)))
  const parsed = Papa.parse<string[]>(lines.join('\n'), { delimiter: sep, skipEmptyLines: 'greedy' })
  if (parsed.errors.length) throw Error('Check quotes and column separators in this document.')
  return tableCsv(parsed.data)
}

type Piece = { x: number; y: number; text: string }
export function pdfTable(items: Piece[]) {
  const lines: Piece[][] = []
  for (const item of items.filter((i) => i.text.trim()).sort((a, b) => b.y - a.y)) {
    const last = lines.at(-1)
    if (!last || Math.abs(item.y - last[0].y) > 2) lines.push([item])
    else last.push(item)
  }
  if (!lines.length)
    throw Error('No readable table. For scanned reports, export the table to Excel or CSV first.')
  for (const line of lines) line.sort((a, b) => a.x - b.x)
  const header = lines[0]
  if (header.some((c) => /[,;|\t]/.test(c.text)) || header.length === 1)
    return textTable(lines.map((row) => row.map((c) => c.text).join(' ')).join('\n'))
  const rows = lines.map((line) => {
    if (line.length === header.length) return line.map((c) => c.text)
    const row = header.map(() => '')
    for (const c of line) {
      let i = 0
      while (i < header.length - 1 && c.x >= header[i + 1].x - 3) i++
      row[i] += ' ' + c.text
    }
    return row
  })
  return tableCsv(rows)
}
export async function tableFile(file: File): Promise<File> {
  if (!/\.(csv|xlsx?|docx?|pdf)$/i.test(file.name))
    throw Error('Choose a CSV, XLSX, XLS, DOCX, DOC or PDF file.')
  if (/\.csv$/i.test(file.name)) return file
  if (file.size > 5 * 1024 * 1024) throw Error('Use a file under 5 MB or convert the table to CSV.')
  let csv: string
  if (/\.xlsx?$/i.test(file.name)) csv = await (await import('./office')).officeText(file)
  else if (/\.doc$/i.test(file.name)) csv = textTable(await (await import('./office')).officeText(file))
  else
    csv = await (
      await import('./documents')
    ).readDocument(file, new AbortController().signal, () => {}, true)
  return new File([csv], 'table.csv', { type: 'text/csv' })
}
