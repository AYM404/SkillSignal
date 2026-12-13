import { parseCsv } from './csv'
import { remap } from './mapping'
self.onmessage = async ({ data }: { data: { file: File; mapping?: string[] } }) => {
  try {
    let text = await data.file.text()
    self.postMessage({ rows: parseCsv(data.mapping ? remap(text, data.mapping) : text) })
  } catch (e) {
    self.postMessage({ error: e instanceof Error ? e.message : 'Invalid file' })
  }
}
