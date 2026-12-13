import { pdfTable, tableCsv, textTable } from './table'
async function recognise(canvas: HTMLCanvasElement, signal: AbortSignal) {
  signal.throwIfAborted()
  return (await import('./ocr')).recognise(canvas, signal)
}
import { unzipSync, strFromU8 } from 'fflate'
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist'
import workerText from 'pdfjs-dist/build/pdf.worker.min.mjs?raw'

export async function readDocument(
  file: File,
  signal: AbortSignal,
  notice: (s: string) => void,
  asTable = false,
) {
  if (file.size > 5 * 1024 * 1024) throw Error('Choose a document smaller than 5 MB.')
  if (/\.txt$/i.test(file.name)) return file.text()
  if (/\.(png|jpe?g)$/i.test(file.name)) {
    notice('OCR · English')
    const img = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    const scale = Math.min(1, 2400 / Math.max(img.width, img.height))
    canvas.width = Math.round(img.width * scale)
    canvas.height = Math.round(img.height * scale)
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = 'white'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    img.close()
    return recognise(canvas, signal)
  }
  if (/\.doc$/i.test(file.name)) return (await import('./office')).officeText(file)
  const data = new Uint8Array(await file.arrayBuffer())
  if (/\.docx$/i.test(file.name)) {
    const xml = unzipSync(data, {
      filter: (f) => f.name === 'word/document.xml' && f.originalSize < 5000000,
    })['word/document.xml']
    if (!xml) throw Error('Choose a valid DOCX or paste the text.')
    // Only extract text runs. Never load document links or embedded media.
    const body = strFromU8(xml)
    if (/<!DOCTYPE/i.test(body)) throw Error('Unsupported XML document.')
    const doc = new DOMParser().parseFromString(body, 'application/xml')
    if (asTable) {
      const tables = Array.from(doc.getElementsByTagNameNS('*', 'tbl'))
      if (tables.length > 1) throw Error('Keep a single table in the Word document.')
      if (tables.length)
        return tableCsv(
          Array.from(tables[0].getElementsByTagNameNS('*', 'tr'), (r) =>
            Array.from(r.getElementsByTagNameNS('*', 'tc'), (c) =>
              Array.from(c.getElementsByTagNameNS('*', 't'), (v) => v.textContent ?? '').join(''),
            ),
          ),
        )
      return textTable(
        Array.from(doc.getElementsByTagNameNS('*', 'p'), (p) =>
          Array.from(p.getElementsByTagNameNS('*', '*'))
            .map((c) => (c.localName === 'tab' ? '\t' : c.localName === 't' ? c.textContent : ''))
            .join(''),
        ).join('\n'),
      )
    }
    return Array.from(doc.getElementsByTagName('w:p'), (p) =>
      Array.from(p.getElementsByTagName('w:t'), (t) => t.textContent).join(''),
    ).join('\n')
  }
  if (!/\.pdf$/i.test(file.name)) throw Error('Choose a TXT, PDF or DOCX file.')
  if (!GlobalWorkerOptions.workerSrc.startsWith('blob:'))
    GlobalWorkerOptions.workerSrc = URL.createObjectURL(
      new Blob([workerText], { type: 'text/javascript' }),
    )
  const task = getDocument({
    data,
    isEvalSupported: false,
    useWorkerFetch: false,
    disableFontFace: true,
    verbosity: 0,
  })
  task.onPassword = () => {
    void task.destroy()
  }
  try {
    const doc = await task.promise
    if (doc.numPages > 15) throw Error('Use a shorter document.')
    let content = ''
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i)
      const items = await page.getTextContent()
      signal.throwIfAborted()
      if (asTable) {
        const csv = pdfTable(
          items.items.flatMap((it) =>
            'str' in it ? [{ x: it.transform[4], y: it.transform[5], text: it.str }] : [],
          ),
        )
        if (i > 1 && csv.split('\r\n')[0] !== content.split('\r\n')[0])
          throw Error('Repeat the same header on each page.')
        content += i > 1 ? '\r\n' + csv.split('\r\n').slice(1).join('\r\n') : csv
        continue
      }
      const part = items.items
        .map((item) => ('str' in item ? item.str + (item.hasEOL ? '\n' : '') : ' '))
        .join(' ')
      if (part.trim()) content += part + '\n'
      else {
        notice('OCR · English · ' + i + ' / ' + doc.numPages)
        const size = page.getViewport({ scale: 1 })
        const viewport = page.getViewport({
          scale: Math.min(2.5, 2300 / Math.max(size.width, size.height)),
        })
        const canvas = document.createElement('canvas')
        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        await page.render({ canvas, viewport }).promise
        content += (await recognise(canvas, signal)) + '\n'
      }
      if (content.length > 80000) throw Error('Use a shorter document.')
    }
    return content
  } finally {
    await task.destroy()
  }
}
