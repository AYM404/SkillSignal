import { compactDemo } from './fixtures.ts'
import { toCsv } from '../src/data/csv.ts'
import { checkTables, cohortExcel } from './imports.mjs'
import { pathToFileURL } from 'node:url'
import { zipSync, strToU8 } from 'fflate'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { parseCsv } from '../src/data/csv.ts'

const server = await preview({ preview: { host: '127.0.0.1', port: 4182 } })
let browser
try {
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge', headless: true })
  const page = await (await browser.newContext()).newPage()
  page.setDefaultTimeout(6500)
  page.on('pageerror', (err) => console.error(err.message))
  const errors = []
  page.on('pageerror', (err) => errors.push(err.message))
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      console.log(msg.text().slice(0, 180))
      errors.push(msg.text())
    }
  })
  await page.goto(server.resolvedUrls.local[0])
  const button = (name) => page.getByRole('button', { name, exact: true })
  const link = (name) => ({
    click: async () => {
      const visible = page.getByRole('link', { name, exact: true }).first()
      if (!(await visible.isVisible())) await button('Open menu').click()
      await visible.click()
    },
  })
  const select = (name, value) => page.getByRole('combobox', { name, exact: true }).selectOption(value)
  const capture = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(180)
    await page.screenshot({ path: '.playwright/' + name + '.png', fullPage: true })
    assert.equal(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      true,
      'Page overflow at ' + name,
    )
  }
  await page.getByRole('heading', { name: 'Market overview' }).waitFor()
  const askQuestion = async (text, expected) => {
    const panel = page.locator('.ask')
    if (!(await panel.evaluate((e) => e.open))) await panel.locator('summary').click()
    await page.getByLabel('Market question').fill(text)
    await page.getByLabel('Market question').press('Enter')
    await panel.locator('.answers').getByText(expected).first().waitFor()
    assert(!page.url().includes('Market question'))
  }
  async function fixture(country = 'India') {
    // Exercise the existing monthly analysis through a private test import only.
    const entries = compactDemo(country).map((r) => ({ ...r, span: 12 }))
    await button('Import data').click()
    await page
      .locator('dialog input[type=file]')
      .setInputFiles({ name: 'test.csv', mimeType: 'text/csv', buffer: Buffer.from(toCsv(entries)) })
    await button('Apply data').click({ timeout: 25000 })
    await button('Your data').waitFor()
  }
  await askQuestion('Which skills are growing fastest in Karnataka for manufacturing?', /Not available/)
  assert.equal(await page.locator('.answers li').count(), 0)
  await askQuestion('Python demand', /Jobspiq/)
  assert.equal(await page.locator('.answers li').count(), 1)
  await askQuestion('Fastest growing skills', /Jobspiq/)
  assert((await page.locator('.answers li').count()) > 0)
  assert(!/synthetic|illustrative demo|demo data/i.test(await page.locator('body').innerText()))
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const violations = await page.evaluate(async () =>
    (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(
      (v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)],
    ),
  )
  assert.deepEqual(violations, [])
  await button('Toggle dark mode').click()
  await page.waitForTimeout(250)
  const darkIssues = await page.evaluate(async () =>
    (await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21aa'] })).violations.map(
      (v) => [v.id, v.nodes.slice(0, 3).map((n) => n.target)],
    ),
  )
  assert.deepEqual(darkIssues, [])
  await button('Toggle dark mode').click()
  const pdfCheck = async (name) => {
    const action = page.waitForEvent('download')
    await button(name).click()
    const file = await readFile(await (await action).path())
    assert.equal(file.subarray(0, 4).toString(), '%PDF')
    assert(!file.includes('PrivateTestOne'))
  }
  await page.locator('.ask summary').click()
  await page.setViewportSize({ width: 375, height: 800 })
  await link('Enter my skills').click()
  await page.getByLabel('Private text').fill('PrivateTestOne SQL Python')
  await button('Find skills').click()
  await button('See my results ↓').click()
  await page.locator('#match-results .skill-row').first().waitFor()
  await button('View my learning plan').click()
  await page
    .locator('#next-action:focus')
    .getByText(/Next action/)
    .waitFor()
  await pdfCheck('90-day plan PDF')
  assert(!page.url().includes('PrivateTestOne'))
  await capture('mobile-learning-plan')
  await page.setViewportSize({ width: 1280, height: 720 })
  await link('Overview').click()
  await select('Audience', 'College')
  await page.getByText('Which modules need attention?').waitFor()
  await select('Audience', 'Policymaker')
  await pdfCheck('Policy brief PDF')
  await select('Audience', 'Student')
  await button('Start guided tour').click()
  await button('Skip').waitFor()
  for (let i = 0; i < 5; i++) await button('Next').click()
  await button('Try Career GPS').click()
  await page.getByLabel('Private text').waitFor()
  await select('Target occupation', 'Data Engineer')
  await page.getByLabel('Private text').fill('SQL')
  await button('Find skills').click()
  await button('Start my path').click()
  await pdfCheck('90-day plan PDF')
  await page.goto(server.resolvedUrls.local[0] + '?lang=en')
  await button('Start guided tour').waitFor()
  for (const width of [1440, 1280, 390, 320, 768, 1120, 1366]) {
    await page.setViewportSize({ width, height: 900 })
    await capture(width)
  }
  await page.goto(
    server.resolvedUrls.local[0] +
      '?country=Canada&region=Ontario&city=Toronto&skill=Python&horizon=12#forecast',
  )
  await page.getByRole('heading', { name: 'Demand forecast' }).waitFor()
  await page.getByRole('heading', { name: /India skill forecast.*Not available/ }).waitFor()
  await fixture('Canada')
  await select('Region', 'Ontario')
  await select('City', 'Toronto')
  await link('Forecast').click()
  await select('Skill to forecast', 'Python')
  assert.equal(await page.getByRole('combobox', { name: 'City', exact: true }).inputValue(), 'Toronto')
  assert.equal(await page.getByRole('combobox', { name: 'Skill to forecast' }).inputValue(), 'Python')
  assert.equal(await button('12 months').getAttribute('aria-pressed'), 'true')
  await page.goto(server.resolvedUrls.local[0])
  await fixture()
  await askQuestion(
    'Which skills are growing fastest in Karnataka for manufacturing?',
    /Growth by skill.*Karnataka.*Manufacturing/,
  )
  assert((await page.locator('.answers li').count()) > 0)
  await askQuestion('Compare Python demand in Maharashtra and Karnataka', /Demand by region/)
  assert.equal(await page.locator('.answers li').count(), 2)
  await askQuestion('Top skills in Atlantis', /Unrecognised term/)
  await button('Top 5 skill gaps').click()
  assert.equal(await page.locator('.answers li').count(), 5)
  await page.locator('.ask summary').click()
  await select('Region', 'Karnataka')
  await select('Industry', 'Technology')
  await select('Occupation', 'AI Engineer')
  await select('Time range', '6')
  const saved = page.waitForEvent('download')
  await button('Export CSV').click()
  const csv = await readFile(await (await saved).path(), 'utf8')
  const records = parseCsv(csv)
  assert.equal(records.length, 18)
  assert(
    records.every(
      (r) => r.region === 'Karnataka' && r.occupation === 'AI Engineer' && r.industry === 'Technology',
    ),
  )
  await select('Industry', 'Energy')
  await button('Reset filters').click()
  await select('Chart interval', 'quarter')
  await page.getByRole('group', { name: /Monthly values/ }).focus()
  await page.keyboard.press('ArrowLeft')
  await page.locator('.chart-tip').waitFor()
  await button('View all').click()
  await page.getByRole('searchbox').fill('cloud')
  await button('Forecast for Cloud Computing').click()
  await button('12 months').click()
  const report = page.waitForEvent('download')
  await button('Download PDF report').click()
  const pdfBytes = await readFile(await (await report).path())
  assert.equal(pdfBytes.subarray(0, 4).toString(), '%PDF')
  await select('IAS cadre', 'Maharashtra')
  await page
    .locator('b')
    .filter({ hasText: /Baseline forecast.*Jan 2027.*76/ })
    .waitFor()
  await select('IAS cadre', 'Karnataka')
  await page
    .locator('b')
    .filter({ hasText: /Baseline forecast.*Jan 2027.*76/ })
    .waitFor({ state: 'hidden' })
  await page
    .locator('b')
    .filter({ hasText: /Baseline forecast.*Jan 2027.*41/ })
    .waitFor()
  await capture('forecast')
  assert.equal(await page.locator('.chart path[stroke="var(--supply)"]').count(), 0)
  assert.equal(await page.locator('tbody tr').count(), 12)
  await page.locator('.feed-link a').click()
  await page.locator('.job-feed').waitFor()
  await button('12 months').click()
  await pdfCheck('Forecast PDF')
  await capture('openings')
  await page.route('https://api.bls.gov/**', (route) =>
    route.fulfill({
      json: { status: 'REQUEST_FAILED' },
      headers: { 'access-control-allow-origin': '*' },
    }),
  )
  await button('Refresh from BLS').click()
  await page.getByText(/Could not verify a newer series/).waitFor()
  await page.unroute('https://api.bls.gov/**')
  await link('Regions').click()
  await button('Show all').click()
  await page.locator('.map-pane path').first().waitFor()
  assert.equal(await page.locator('.map-pane path[role=button]').count(), 36)
  assert.equal(await page.locator('tbody tr').count(), 36)
  const names = await page.locator('.region-picks button').allTextContents()
  assert.equal(names.length, 36)
  for (const name of names) {
    await button(name.trim()).click()
    assert.equal(await page.locator('tbody tr').count(), 1)
    assert.equal(await button('Compare ' + name.trim()).getAttribute('aria-pressed'), 'true')
    await button(name.trim()).click()
  }
  await button('All 28 states').click()
  assert.equal(await page.locator('tbody tr').count(), 28)
  await button('8 union territories').click()
  assert.equal(await page.locator('tbody tr').count(), 8)
  await button('Show all').click()
  await button('Compare Ladakh').press('Enter')
  await button('Compare Lakshadweep').press('Space')
  assert.equal(await page.locator('tbody tr').count(), 2)
  await button('Show all').click()
  await page.setViewportSize({ width: 375, height: 800 })
  await capture('mobile-all-regions')
  await page.setViewportSize({ width: 1366, height: 900 })
  await button('Karnataka').click()
  await button('Telangana').click()
  assert.equal(await page.locator('tbody tr').count(), 2)
  await link('Institutions').click()
  await page.getByLabel('Import cohort').setInputFiles({
    name: 'cohort.csv',
    mimeType: 'text/csv',
    buffer: Buffer.from('skill,count\nPython,35\nSQL,45'),
  })
  await page.getByText('Local cohort', { exact: true }).waitFor()
  await page
    .getByLabel('Import cohort')
    .setInputFiles({ name: 'cohort.xlsx', mimeType: 'application/octet-stream', buffer: cohortExcel() })
  await page
    .getByText(/Cohort · 39.4%/)
    .first()
    .waitFor()
  await pdfCheck('Curriculum report PDF')
  await capture('institution')
  await link('Recommendations').click()
  await page.locator('.learning summary').nth(1).click()
  await link('Data & methodology').click()
  await page.getByText('Forecast assumptions').waitFor()
  await button('Import data').click()
  await checkTables(page, browser)
  const file = (text) =>
    page
      .locator('input[type=file]')
      .setInputFiles({ name: 'records.csv', mimeType: 'text/csv', buffer: Buffer.from(text) })
  await file('missing,fields\nwrong,file')
  await page.getByRole('alert').waitFor()
  assert(await button('Apply data').isDisabled())
  await file(
    'period,state,sector,job,topic,needed,available\n2025-01,Karnataka,Technology,Analyst,SQL,45,35',
  )
  await page.locator('.mapping').waitFor()
  for (const [i, k] of [
    'month',
    'region',
    'industry',
    'occupation',
    'skill',
    'demand',
    'supply',
  ].entries())
    await page.locator('.mapping select').nth(i).selectOption(k)
  await button('Validate mapping').click()
  await page.getByText(/Preview · 2025-01/).waitFor()
  await file(csv)
  await button('Apply data').click()
  await button('Your data').waitFor()
  await askQuestion('Python in Karnataka', /Demand by skill/)
  await page
    .locator('.answers')
    .getByText(/Imported data/)
    .waitFor()
  assert.equal(await page.locator('.answers li').count(), 1)
  await page.reload()
  await button('Public snapshot').waitFor()
  await fixture()
  await page.setViewportSize({ width: 375, height: 800 })
  await button('Open menu').click()
  await page.getByRole('dialog').getByText('Skill explorer').click()
  await page.getByRole('searchbox').waitFor()
  await askQuestion('Python in Goa', /Demand by skill/)
  await capture('mobile-explorer')
  await page.locator('.ask summary').click()
  await button('Forecast for LLM Applications').click()
  await capture('mobile-forecast')
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.context().setOffline(true)
  await page.reload()
  await button('Public snapshot').waitFor()
  await link('My Skills').click()
  await capture('personal')
  const privateText = page.getByLabel('Private text')
  const urls = []
  page.on('request', (r) => urls.push(r.url()))
  await privateText.fill('PrivateTestOne Python SQL React AWS')
  await button('Find skills').click()
  await page.getByRole('heading', { name: /Your market match/ }).waitFor()
  assert.equal(await privateText.inputValue(), '')
  assert((await button('Python').getAttribute('aria-pressed')) === 'true')
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
  assert(!page.url().includes('PrivateTestOne'))
  assert.deepEqual(urls, [])
  const friend = await page.context().newPage()
  await friend.goto(page.url())
  await friend.getByLabel('Private text').fill('JavaScript only')
  await friend.getByRole('button', { name: 'Find skills' }).click()
  assert.equal(
    await friend.getByRole('button', { name: 'Python', exact: true }).getAttribute('aria-pressed'),
    'false',
  )
  assert.equal(await button('JavaScript').getAttribute('aria-pressed'), 'false')
  await friend.close()
  await button('Job description').click()
  await privateText.fill('Python and Docker')
  await button('Compare job').click()
  await page.getByRole('heading', { name: /1 matched · 1 to explore/ }).waitFor()
  await privateText.fill(
    'Python, SQL, JavaScript, Data Analytics, bread making, glass blowing, pottery, baking, polishing, calligraphy',
  )
  await button('Compare job').click()
  await page.getByText(/6 text segments without/).waitFor()
  await button('See my results ↓').click()
  assert(await page.locator('#match-results:focus').count())
  await button('Remove job').click()
  await select('Target occupation', 'Data Engineer')
  await page.locator('.step-check').first().click()
  await page.locator('.save-progress summary').click()
  const pass = page.getByLabel('File passphrase')
  await pass.fill('test-only-placeholder')
  const fileSaved = page.waitForEvent('download')
  await button('Save file').click()
  const encrypted = await readFile(await (await fileSaved).path())
  assert(!encrypted.includes('Python'))
  await button('Clear all').click()
  await page.locator('.save-progress summary').click()
  await pass.fill('incorrect-password')
  await page
    .getByLabel('Restore file')
    .setInputFiles({ name: 'test.signal', mimeType: 'application/octet-stream', buffer: encrypted })
  await page.getByText(/Check the file and passphrase/).waitFor()
  assert.equal(await button('Python').getAttribute('aria-pressed'), 'false')
  await pass.fill('test-only-placeholder')
  await page
    .getByLabel('Restore file')
    .setInputFiles({ name: 'test.signal', mimeType: 'application/octet-stream', buffer: encrypted })
  await page.getByText('Progress restored.').waitFor()
  assert.equal(await button('Python').getAttribute('aria-pressed'), 'true')
  await select('Target occupation', '')
  await page.locator('.save-progress summary').click()
  await page.setViewportSize({ width: 375, height: 800 })
  await capture('mobile-match')
  await page.setViewportSize({ width: 1366, height: 900 })
  await capture('match')
  await link('Overview').click()
  await link('My Skills').click()
  assert.equal(await button('Python').getAttribute('aria-pressed'), 'false')
  await link('Overview').click()
  await fixture('Canada')
  await link('My Skills').click()
  await select('Country', 'Canada')
  await select('Region', 'Ontario')
  await select('City', 'Toronto')
  await button('Toggle dark mode').click()
  await button('Switch language').click()
  await capture('hindi')
  await button('Switch language').click()
  await button('Toggle dark mode').click()
  await page.reload()
  await link('Global data').click()
  await select('Economy', 'IND')
  await capture('world')
  await button('Compare all 36 regions').click()
  await button('Compare Goa').waitFor()
  assert.equal((await page.locator('.train-list>div').count()) - 1, 36)
  await button('Compare Lakshadweep').click()
  await page.locator('.train-list').getByText('Not available').first().waitFor()
  await button('Show all').click()
  await button('Sectors').click()
  assert.equal((await page.locator('.train-list>div').count()) - 1, 36)
  await select('Financial year', '2026-27')
  await page.getByText(/Partial year ·/).waitFor()
  const doc = await browser.newPage()
  await doc.setContent('<p>Python and SQL</p>')
  const pdf = await doc.pdf()
  await doc.setContent(
    '<div style="font:55px Arial; padding:55px; width:660px">Python SQL JavaScript</div>',
  )
  const png = await doc.locator('div').screenshot()
  await doc.setContent('<img width="675" src="data:image/png;base64,' + png.toString('base64') + '">')
  const scan = await doc.pdf()
  await doc.close()
  await link('My Skills').click()
  await page
    .getByLabel('Open local document')
    .setInputFiles({ name: 'offline-scan.png', mimeType: 'image/png', buffer: png })
  await page.getByRole('status').filter({ hasText: 'market skills found' }).waitFor({ timeout: 25000 })
  assert.equal(await button('Python').getAttribute('aria-pressed'), 'true')
  for (const file of ['index.html', 'dist/index.html', 'portable/index.html']) {
    const local = await browser.newPage()
    await local.goto(pathToFileURL(file).href + '#personal', { waitUntil: 'commit' })
    await local.getByLabel('Private text').waitFor({ timeout: 6000 })
    await local.close()
  }
  await page.goto(pathToFileURL('SkillSignal.html').href + '#personal')
  await privateText.waitFor()
  await page.setViewportSize({ width: 375, height: 820 })
  for (const [name, buffer] of [
    ['skills.pdf', pdf],
    [
      'skills.docx',
      Buffer.from(
        zipSync({
          'word/document.xml': strToU8(
            '<w:document xmlns:w="urn:w"><w:p><w:t>Python SQL</w:t></w:p></w:document>',
          ),
        }),
      ),
    ],
    ['skills.txt', Buffer.from('SQL Python')],
    ['image.png', png],
    ['scan.pdf', scan],
  ]) {
    console.log('Testing', name)
    await button('Clear all').click()
    await page
      .getByLabel('Open local document')
      .setInputFiles({ name, mimeType: 'application/octet-stream', buffer })
    await page.getByRole('status').filter({ hasText: 'market skills found' }).waitFor({ timeout: 25000 })
    assert.equal(await button('Python').getAttribute('aria-pressed'), 'true')
  }
  await button('Clear all').click()
  await page.setViewportSize({ width: 1366, height: 900 })
  await page.getByLabel(/Suggest related skills/).check()
  await privateText.fill('Machine learning and predictive models')
  await button('Find skills').click()
  await page.getByText(/Last scan · Potion/).waitFor()
  await link('Regions').click()
  await button('Compare Ladakh').waitFor()
  await capture('regions')
  await link('Overview').click()
  await fixture()
  await askQuestion('Demand in Ladakh', /Demand by skill.*Ladakh/)
  await button('Import data').click()
  await checkTables(page, browser)
  await page.keyboard.press('Escape')
  await link('Recommendations').click()
  await capture('training')
  const before = await page.locator('.forecast-summary strong').last().textContent()
  await select('Scenario skill', 'Cloud Computing')
  await page.locator('input[type=range]').focus()
  await page.keyboard.press('PageUp')
  assert.notEqual(await page.locator('.forecast-summary strong').last().textContent(), before)
  await page.context().setOffline(false)
  await page.goto(server.resolvedUrls.local[0])
  await fixture()
  await link('My Skills').click()
  await privateText.fill('PrivateTestOne SQL')
  await button('Find skills').click()
  await select('Target occupation', 'Data Engineer')
  assert.equal(await button('Copy market filters').count(), 0)
  await link('Forecast').click()
  await select('Skill to forecast', 'Python')
  await button('12 months').click()
  const observed = page.waitForEvent('download')
  await button('Export CSV').click()
  const exportText = await readFile(await (await observed).path(), 'utf8')
  assert(!exportText.includes('PrivateTestOne'))
  assert(parseCsv(exportText).every((v) => v.skill === 'Python'))
  assert(!page.url().includes('PrivateTestOne'))
  assert.equal(await page.evaluate(() => localStorage.length + sessionStorage.length), 0)
  assert.equal(await button('Copy market filters').count(), 0)
  await page.goto(server.resolvedUrls.local[0] + '?skill=Python#skills')
  assert.equal(await page.getByRole('searchbox').inputValue(), 'Python')
  // Stub the clipboard so running the test never replaces a person's clipboard.
  await page.evaluate(() =>
    Object.defineProperty(navigator, 'clipboard', {
      value: {
        writeText: async (url) => {
          window.copyResult = url
        },
      },
    }),
  )
  await button('Copy market filters').click()
  await page.getByText('Filters copied').waitFor()
  const copied = new URL(await page.evaluate(() => window.copyResult))
  assert.equal(copied.searchParams.get('skill'), 'Python')
  await link('Job openings').click()
  await button('12 months').click()
  await button('Copy market filters').click()
  const horizonLink = new URL(await page.evaluate(() => window.copyResult))
  assert.equal(horizonLink.searchParams.get('horizon'), '12')
  assert(!horizonLink.searchParams.has('skill'))
  assert(!copied.searchParams.has('occupation'))
  assert(!copied.href.includes('PrivateTestOne'))
  await page.setViewportSize({ width: 320, height: 740 })
  for (const view of [
    'overview',
    'personal',
    'skills',
    'forecast',
    'regions',
    'recommendations',
    'institutions',
    'world',
    'openings',
    'data',
  ]) {
    await page.goto(server.resolvedUrls.local[0] + '?lang=hi#' + view)
    await page.locator('h1').waitFor()
    await page.waitForTimeout(180)
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'hi')
    if (await page.evaluate(() => document.body.scrollWidth > innerWidth))
      console.error(
        view,
        await page.evaluate(() =>
          Array.from(document.querySelectorAll('main *'))
            .filter((el) => el.getBoundingClientRect().right > innerWidth)
            .slice(-5)
            .map((el) => el.outerHTML.slice(0, 92)),
        ),
      )
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      'Hindi overflow on ' + view,
    )
    await button('Switch language').click()
    await page.waitForTimeout(120)
    assert.equal(await page.evaluate(() => document.documentElement.lang), 'en')
    assert(
      await page.evaluate(() => document.body.scrollWidth <= innerWidth),
      'English overflow on ' + view,
    )
    await button('Switch language').click()
  }
  assert.deepEqual(errors, [])
  console.log('Browser checks passed')
} finally {
  await browser?.close()
  await new Promise((resolve) => server.httpServer.close(resolve))
}
