import { chromium } from 'playwright-core'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4178 } })
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const page = await browser.newPage()
  const client = await page.context().newCDPSession(page)
  await page.goto(server.resolvedUrls.local[0])
  for (const id of ['overview', 'regions', 'personal', 'forecast', 'overview']) {
    await page.goto(server.resolvedUrls.local[0] + '#' + id)
    await page.locator('main h1').waitFor()
    await page.waitForTimeout(600)
    await client.send('HeapProfiler.collectGarbage')
    const heap = await client.send('Runtime.getHeapUsage')
    console.log(id, 'retained JS heap (MiB)', (heap.usedSize / 1048576).toFixed(2))
  }
} finally {
  await browser.close()
  server.httpServer.close()
}
