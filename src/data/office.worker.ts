import { read, utils, CFB } from '@e965/xlsx'
import { unzipSync } from 'fflate'
import Papa from 'papaparse'

// MS-DOC 97–2003. Only the main story, never macros, links, headers or attachments.
function binaryWord(bytes: Uint8Array) {
  const file = CFB.read(bytes, { type: 'array' })
  function stream(name: string) {
    const content = CFB.find(file, '/' + name)?.content
    if (!content) throw Error('Invalid Word stream')
    return new Uint8Array(content)
  }
  const word = stream('WordDocument')
  const fib = new DataView(word.buffer)
  if (fib.getUint16(0, true) !== 0xa5ec || fib.getUint16(10, true) & 0x8100)
    throw Error('Use an unlocked Word document.')
  const table = stream(fib.getUint16(10, true) & 0x200 ? '1Table' : '0Table')
  const view = new DataView(table.buffer)
  const length = fib.getUint32(76, true)
  if (!length || length > 2000000) throw Error('Document too long or empty.')
  let pos = fib.getUint32(0x1a2, true)
  while (table[pos] === 1) pos += 3 + view.getUint16(pos + 1, true)
  if (table[pos] !== 2) throw Error('Missing piece table')
  const n = (view.getUint32(pos + 1, true) - 4) / 12
  if (!Number.isInteger(n) || n <= 0 || n > 100000) throw Error('Invalid piece count')
  pos += 5
  let text = ''
  for (let i = 0; i < n && text.length < length; i++) {
    const start = view.getUint32(pos + 4 * i, true)
    const end = Math.min(length, view.getUint32(pos + 4 * i + 4, true))
    const field = view.getUint32(pos + 4 * (n + 1) + i * 8 + 2, true)
    const compressed = !!(field & 0x40000000)
    const offset = (field & 0x3fffffff) / (compressed ? 2 : 1)
    const stop = offset + (end - start) * (compressed ? 1 : 2)
    if (start !== text.length || end < start || stop > word.length) throw Error('Invalid Word offsets')
    text += new TextDecoder(compressed ? 'windows-1252' : 'utf-16le').decode(word.subarray(offset, stop))
  }
  if (text.length !== length) throw Error('Incomplete Word file')
  return text
    .replace(/\x07\x07/g, '\n')
    .replace(/\x07/g, '\t')
    .replace(/\r/g, '\n')
}

function workbook(bytes: Uint8Array, xml: boolean) {
  if (xml) {
    if (bytes[0] !== 80 || bytes[1] !== 75) throw Error('Choose a real XLSX file.')
    let size = 0
    unzipSync(bytes, {
      filter: (f) => {
        size += f.originalSize
        if (size > 64000000) throw Error('Workbook expands beyond 64 MB. Export a smaller sheet to CSV.')
        return false
      },
    })
  } else if (bytes[0] !== 208 || bytes[1] !== 207)
    throw Error('Choose a binary Excel file or save as XLSX.')
  const book = read(bytes, {
    type: 'array',
    sheets: 0,
    cellDates: true,
    cellFormula: true,
    cellHTML: false,
    cellText: false,
    UTC: true,
  })
  const sheet = book.Sheets[book.SheetNames[0]]
  if (!sheet?.['!ref'] || book.Workbook?.Sheets?.[0]?.Hidden)
    throw Error('The first worksheet must be visible and contain a table.')
  const { s, e } = utils.decode_range(sheet['!ref'])
  if (e.r - s.r > 250000 || e.c - s.c >= 10 || sheet['!merges']?.length)
    throw Error('Use a flat table up to 10 columns and 250,000 records. Remove merged cells.')
  const rows: string[][] = []
  for (let i = s.r; i <= e.r; i++) {
    const row = []
    for (let j = s.c; j <= e.c; j++) {
      const cell = sheet[utils.encode_cell({ r: i, c: j })]
      if (cell?.f || cell?.t === 'e')
        throw Error('Replace formulas and errors with values before importing.')
      const v = cell?.v
      row.push(v instanceof Date ? v.toISOString().slice(0, 7) : String(v ?? '').trim())
    }
    if (row.some(Boolean)) rows.push(row)
  }
  return Papa.unparse(rows)
}
self.onmessage = ({ data }: { data: { bytes: Uint8Array; ext: string } }) => {
  try {
    const text = data.ext === 'doc' ? binaryWord(data.bytes) : workbook(data.bytes, data.ext === 'xlsx')
    self.postMessage({ text })
  } catch (e) {
    self.postMessage({
      error:
        data.ext === 'doc'
          ? 'Cannot read this DOC. Save it as DOCX or CSV and try again.'
          : e instanceof Error
            ? e.message
            : 'Invalid Excel workbook.',
    })
  }
}
