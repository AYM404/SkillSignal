import { parseCsv } from './csv'
self.onmessage = async ({ data }: { data: File }) => {
  try {
    self.postMessage({ rows: parseCsv(await data.text()) })
  } catch (error) {
    self.postMessage({ error: error instanceof Error ? error.message : 'Invalid file' })
  }
}
