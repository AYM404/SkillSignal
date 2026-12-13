import OfficeWorker from './office.worker?worker&inline'
export async function officeText(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer())
  const worker = new OfficeWorker()
  let timer: number | undefined
  try {
    return await new Promise<string>((resolve, reject) => {
      timer = window.setTimeout(
        () => reject(Error('File took too long to read. Try a smaller table.')),
        30000,
      )
      worker.onmessage = ({ data }) => (data.error ? reject(Error(data.error)) : resolve(data.text))
      worker.onerror = () => reject(Error('Cannot open this office file. Try an unlocked copy.'))
      worker.postMessage({ bytes, ext: file.name.split('.').at(-1)?.toLowerCase() }, [bytes.buffer])
    })
  } finally {
    clearTimeout(timer)
    worker.terminate()
  }
}
