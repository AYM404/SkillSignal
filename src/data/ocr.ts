import { gunzipSync } from 'fflate'
import core from 'tesseract.js-core/tesseract-core-lstm.wasm.js?raw'
import language from '@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz?inline'

// No URLs or storage inside the worker. Termination discards the engine's virtual filesystem.
const runner = `
self.onmessage=async({data})=>{
 try{
 const engine=await TesseractCore({TesseractProgress:()=>{}})
 engine.FS.writeFile('./eng.traineddata',data.language)
 engine.FS.writeFile('/input',data.png)
 const api=new engine.TessBaseAPI()
 if(api.Init(null,'eng',1,'')!==0||api.SetImageFile(1,0)===1)throw Error('Image initialization failed')
 api.Recognize(null)
 self.postMessage({text:api.GetUTF8Text()})
 }catch{self.postMessage({error:true})}
}
`
export async function recognise(image: HTMLCanvasElement, signal: AbortSignal) {
  const blob = await new Promise<Blob>((resolve, reject) =>
    image.toBlob((b) => (b ? resolve(b) : reject(Error('Image too large')))),
  )
  const png = new Uint8Array(await blob.arrayBuffer())
  signal.throwIfAborted()
  const bytes = gunzipSync(Uint8Array.from(atob(language.split(',')[1]), (c) => c.charCodeAt(0)))
  const url = URL.createObjectURL(new Blob([core, '\n;', runner], { type: 'text/javascript' }))
  const worker = new Worker(url)
  let cancel: () => void = () => {}
  let timer = 0
  try {
    return await new Promise<string>((resolve, reject) => {
      cancel = () => reject(Error('OCR failed'))
      timer = window.setTimeout(cancel, 60000)
      signal.addEventListener('abort', cancel, { once: true })
      worker.onmessage = (e) => (e.data.error ? cancel() : resolve(e.data.text))
      worker.onerror = cancel
      worker.postMessage({ png, language: bytes }, [png.buffer, bytes.buffer])
    })
  } finally {
    signal.removeEventListener('abort', cancel)
    window.clearTimeout(timer)
    worker.terminate()
    URL.revokeObjectURL(url)
  }
}
