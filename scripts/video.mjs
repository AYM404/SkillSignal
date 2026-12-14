import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { mkdir } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import ffmpeg from '@ffmpeg-installer/ffmpeg'

await mkdir('docs', { recursive: true })
await mkdir('.playwright/walkthrough', { recursive: true })
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'msedge' })
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 960 } })
  await p.goto(pathToFileURL('SkillSignal.html').href)
  p.setDefaultTimeout(5500)
  const button = (name) => p.getByRole('button', { name, exact: true })
  const open = async (name) => {
    const link = p.getByRole('link', { name, exact: true }).first()
    if (!(await link.isVisible())) await button('Open menu').click()
    await link.click()
  }
  const pick = (name, value) => p.getByRole('combobox', { name, exact: true }).selectOption(value)
  let i = 0
  async function frame(caption, focus = '', scroll = 0) {
    await p.waitForTimeout(260)
    await p.evaluate(
      ({ caption, i, focus, scroll }) => {
        window.scrollTo(0, scroll)
        document.querySelector('#subtitle')?.remove()
        document.querySelectorAll('[data-glow]').forEach((el) => {
          el.style.outline = ''
          delete el.dataset.glow
        })
        const el = focus && document.querySelector(focus)
        if (el) {
          el.style.outline = '3px solid #037e77'
          el.dataset.glow = '1'
        }
        const bar = document.createElement('div')
        bar.id = 'subtitle'
        bar.style.cssText =
          'position:fixed;bottom:0;left:0;right:0;background:#113637;color:white;padding:0 50px;height:94px;font:500 21px system-ui;display:flex;align-items:center;gap:40px;z-index:100'
        const step = document.createElement('b')
        step.style.cssText = 'color:#b0fff0;white-space:nowrap;font-size:18px'
        step.textContent = 'SkillSignal    /    ' + String(i + 1).padStart(2, '0')
        bar.append(step, caption)
        const line = document.createElement('span')
        line.style.cssText =
          'position:absolute;top:0;left:0;height:4px;background:#71e4cf;width:' + (i + 1) * 5 + '%'
        bar.append(line)
        document.body.append(bar)
      },
      { caption, i, focus, scroll },
    )
    await p.screenshot({ path: '.playwright/walkthrough/' + i++ + '.png' })
  }
  const capture = async (name, width = 1440, height = 960) => {
    await p.evaluate(() => document.querySelector('#subtitle')?.remove())
    await p.evaluate(() =>
      document.querySelectorAll('[data-glow]').forEach((el) => (el.style.outline = '')),
    )
    await p.setViewportSize({ width, height })
    await p.evaluate(() => {
      window.scrollTo(0, 0)
      return document.fonts.ready
    })
    await p.waitForTimeout(350)
    await p.screenshot({ path: 'docs/' + name + '.png' })
    await p.setViewportSize({ width: 1440, height: 960 })
  }
  await p.locator('.signal-metrics').waitFor()
  await capture('overview')
  await frame(
    'Explore published training and hiring indicators. Each metric has its own population.',
    '.signal-metrics',
  )
  await frame(
    'Jobspiq tracks Indian technology postings. PMKVY measures training in one programme.',
    '.signal-grid',
    330,
  )
  await p.locator('.ask summary').click()
  await button('Fastest growing skills').click()
  await frame(
    'Compare two 30-day posting samples. A change can also reflect shifts in coverage.',
    '.ask',
    310,
  )
  await open('Skill explorer')
  await p.getByRole('searchbox').fill('Python')
  await frame('Search for a skill to see posting counts and its share of the sample.', '.signal-list')
  await open('Regions')
  await p.locator('.map-pane').waitFor()
  await capture('regions')
  await frame(
    'In Regions, colours represent PMKVY training counts. Grey means no observation.',
    '.map-pane',
    300,
  )
  await button('Compare Maharashtra').click()
  await frame(
    'Choose Maharashtra on the map. The comparison shows trained and certified counts.',
    '.map-pane',
    360,
  )
  await button('Compare Lakshadweep').click()
  await frame(
    'Lakshadweep has no published row. A missing observation is different from zero.',
    '.train-list',
    740,
  )
  await button('Sectors').click()
  await capture('training')
  await frame(
    'The sector table covers India as a whole. A state-by-sector breakdown is unavailable.',
    '.train-list',
  )
  await pick('Financial year', '2026-27')
  await frame('The latest year covers April through June only. Avoid comparisons with a full year.')
  await open('My Skills')
  await capture('personal')
  await capture('mobile-match', 375, 812)
  await frame(
    'Choose a target and enter your own skills. Your private text stays in the browser.',
    '.gps',
  )
  await pick('Target occupation', 'Data Engineer')
  await frame(
    'Data Engineer uses O*NET Database Architects as a reference. Check the match yourself.',
    '.gps',
  )
  await button('Start my path').click()
  await p.locator('#next-action').waitFor()
  await frame(
    'The learning plan orders practice topics by prerequisites.',
    '#next-action',
    await p.locator('#next-action').evaluate((el) => el.getBoundingClientRect().top + scrollY - 220),
  )
  await open('Institutions')
  await capture('institution')
  await frame('Institutions can import anonymised skill totals. No cohort is assumed.', 'main')
  await open('Forecast')
  await capture('forecast')
  await frame('Two national samples cannot support an Indian skill forecast.')
  await frame(
    'Official IAS staffing gaps describe authorised positions, not job advertisements.',
    '',
    340,
  )
  await open('Job openings')
  await capture('openings')
  await frame(
    'US job openings have a longer monthly history. Forecast ranges are estimates.',
    '.job-feed',
  )
  await button('12 months').click()
  await frame('Compare model errors with last-value and seasonal baselines.', '', 630)
  await open('Global data')
  await frame('Global indicators describe separate populations and survey periods.')
  await open('Data & methodology')
  await frame('Review the data coverage, limitations and links to the source tables.')
  await open('Overview')
  await button('Toggle dark mode').click()
  await frame('The standalone file works offline. No account or tracking is required.')
  if (i !== 20) throw Error('Expected 20 frames')
} finally {
  await browser.close()
}
execFileSync(
  ffmpeg.path,
  [
    '-loglevel',
    'error',
    '-y',
    '-framerate',
    '1/6',
    '-start_number',
    '0',
    '-i',
    '.playwright/walkthrough/%d.png',
    '-vf',
    'fps=24,format=yuv420p',
    '-c:v',
    'libx264',
    '-preset',
    'veryfast',
    '-crf',
    '18',
    '-movflags',
    '+faststart',
    '-t',
    '120',
    'docs/SkillSignal-demo.mp4',
  ],
  { windowsHide: true },
)
