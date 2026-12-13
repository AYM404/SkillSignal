import { build } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'
import { PNG } from 'pngjs'
import { createHash } from 'node:crypto'
import { readFile, writeFile, readdir, mkdir, copyFile } from 'node:fs/promises'
await build({
  publicDir: false,
  plugins: [viteSingleFile()],
  build: { outDir: 'portable', target: 'es2022' },
})
const html = (await readFile('portable/index.html', 'utf8')).replace(
  /<script id="offline-entry">[\s\S]*?<\/script>/,
  '',
)
if (html.includes('offline-entry')) throw Error('Unexpected redirect in standalone file')
if (/<script[^>]+src=|<link[^>]+stylesheet/.test(html))
  throw Error('External resources in portable build')
const notices = [
  'tesseract.js-core',
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'pdfjs-dist',
  '@fontsource-variable/inter',
  'fflate',
  'papaparse',
]
const licenses = [
  await readFile('LICENSE', 'utf8'),
  ...(await Promise.all(
    notices.map(async (n) => n + '\n' + (await readFile('node_modules/' + n + '/LICENSE', 'utf8'))),
  )),
]
const rights =
  (await readFile('NOTICE', 'utf8')) +
  '\n' +
  'English tessdata from Tesseract OCR · Apache-2.0 https://github.com/tesseract-ocr/tessdata_fast\n' +
  licenses.join('\n\n') +
  '\nMapSVG / Victor Cazanave, India, recoloured. CC BY 4.0 https://mapsvg.com/maps/india\nO*NET 30.3 US Department of Labor / ETA, filtered software examples. https://www.onetcenter.org/database.html CC BY 4.0 https://creativecommons.org/licenses/by/4.0/\nWorld Bank WDI / ILO, SL.UEM.TOTL.ZS. See Global data.'
await writeFile('dist/NOTICE.txt', rights)
const csp =
  "<meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; script-src 'wasm-unsafe-eval' 'unsafe-inline' blob:; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; worker-src blob:; connect-src 'none'; form-action 'none'; base-uri 'none'\">"
await writeFile(
  'SkillSignal.html',
  html.replace('<head>', '<head>' + csp) + '\n<!--' + rights.replaceAll('--', '- -') + '-->',
)
const icons = []
for (const size of [192, 512]) {
  const image = new PNG({ width: size, height: size })
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const a = x / size,
        b = y / size,
        col = Math.floor((a - 0.19) / 0.23)
      const bar = col >= 0 && col < 3 && (a - 0.19) % 0.23 < 0.16 && b > 0.52 - col * 0.145 && b < 0.8
      image.data.set(bar ? [255, 255, 255, 255] : [84, 70, 238, 255], 4 * (y * size + x))
    }
  const src = 'icon-' + size + '.png'
  await writeFile('dist/' + src, PNG.sync.write(image))
  icons.push({ src, sizes: size + 'x' + size, type: 'image/png' })
}
await writeFile(
  'dist/app.webmanifest',
  JSON.stringify({
    name: 'SkillSignal',
    short_name: 'SkillSignal',
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#5446ee',
    background_color: '#ffffff',
    icons,
  }),
)
await mkdir('dist/data', { recursive: true })
await copyFile('public/data/reference.json', 'dist/data/reference.json')
await copyFile('SkillSignal.html', 'portable/index.html')
await copyFile('SkillSignal.html', 'dist/SkillSignal.html')
const entry = (await readFile('dist/index.html', 'utf8')).replace(
  '</head>',
  '<link rel="manifest" href="./app.webmanifest"><link rel="icon" href="./icon-192.png"></head>',
)
await writeFile('dist/index.html', entry)
const assets = [
  'index.html',
  'app.webmanifest',
  ...icons.map((i) => i.src),
  ...(await readdir('dist/assets')).map((f) => 'assets/' + f),
]
const hash = createHash('sha256').update(entry).digest('hex').slice(0, 14)
await writeFile(
  'dist/sw.js',
  `
const prefix='skillsignal-'+self.registration.scope+'-', key=prefix+'${hash}'
const files=${JSON.stringify(assets)}.map(f=>new URL(f,self.registration.scope).href)
self.addEventListener('install',e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)).then(()=>self.skipWaiting())))
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(prefix)&&k!==key).map(k=>caches.delete(k)))).then(()=>self.clients.claim())))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const url=new URL(e.request.url)
 url.search='';url.hash=''
 if(url.href===self.registration.scope)url.pathname+='index.html'
 if(files.includes(url.href))e.respondWith(caches.open(key).then(c=>c.match(url.href)).then(r=>r||fetch(e.request)))
})
`,
)
