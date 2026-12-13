import { utils, write, CFB } from '@e965/xlsx'
import { zipSync, strToU8 } from 'fflate'
import assert from 'node:assert/strict'

const records = [
  ['month', 'region', 'industry', 'occupation', 'skill', 'demand', 'supply'],
  ['2026-01', 'Delhi', 'Technology', 'Data Engineer', 'SQL', 55, 36],
]
function sheet(bookType, table) {
  const book = utils.book_new()
  const sheet = utils.aoa_to_sheet(table)
  utils.book_append_sheet(book, sheet, 'Records')
  return Buffer.from(write(book, { type: 'array', bookType }))
}
function word(table) {
  const xml =
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:tbl>' +
    table
      .map(
        (row) =>
          '<w:tr>' +
          row.map((cell) => '<w:tc><w:p><w:r><w:t>' + cell + '</w:t></w:r></w:p></w:tc>').join('') +
          '</w:tr>',
      )
      .join('') +
    '</w:tbl></w:body></w:document>'
  return Buffer.from(zipSync({ 'word/document.xml': strToU8(xml) }))
}
function binary() {
  const text = records.map((r) => r.join('\x07') + '\x07\x07').join('')
  const word = Buffer.alloc(4096),
    table = Buffer.alloc(4096)
  word.writeUInt16LE(0xa5ec, 0)
  word.writeUInt32LE(text.length, 76)
  word.writeUInt32LE(0, 0x1a2)
  word.writeUInt32LE(21, 0x1a6)
  word.write(text, 512, 'utf16le')
  table[0] = 2
  table.writeUInt32LE(16, 1)
  table.writeUInt32LE(text.length, 9)
  table.writeUInt32LE(512, 15)
  const file = CFB.utils.cfb_new()
  CFB.utils.cfb_add(file, 'WordDocument', word)
  CFB.utils.cfb_add(file, '0Table', table)
  return Buffer.from(CFB.write(file, { type: 'array' }))
}
export async function checkTables(page, browser) {
  const doc = await browser.newPage()
  await doc.setContent(
    '<style>td{padding:5px;font:12px Arial}</style><table>' +
      records.map((r) => '<tr>' + r.map((v) => '<td>' + v + '</td>').join('') + '</tr>').join('') +
      '</table>',
  )
  const pdf = await doc.pdf()
  await doc.close()
  const files = {
    xlsx: sheet('xlsx', records),
    xls: sheet('xls', records),
    docx: word(records),
    doc: binary(),
    pdf,
  }
  const input = page.getByLabel('Choose a market data file')
  for (const [ext, buffer] of Object.entries(files)) {
    console.log('Table import', ext)
    await input.setInputFiles({ name: 'market.' + ext, mimeType: 'application/octet-stream', buffer })
    const outcome = page.locator('dialog[open] [role=status],dialog[open] [role=alert]').first()
    await outcome.waitFor({ timeout: 15000 })
    assert.match(await outcome.innerText(), /1 valid record/)
    await page.getByText(/Preview · 2026-01 · Delhi · SQL · 55 \/ 36/).waitFor()
  }
  await input.setInputFiles({
    name: 'broken.xlsx',
    mimeType: 'application/octet-stream',
    buffer: Buffer.from('invalid'),
  })
  await page.locator('dialog[open] [role=alert]').waitFor()
  assert(await page.getByRole('button', { name: 'Apply data' }).isDisabled())
}
export const cohortExcel = () =>
  sheet('xlsx', [
    ['skill', 'count'],
    ['SQL', 26],
    ['Python', 40],
  ])
