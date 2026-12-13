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
  await frame(
    'Explore illustrative monthly skill counts or import an aggregate Excel, CSV, Word or PDF table.',
    '.metrics',
  )
  await pick('Region', 'Maharashtra')
  await pick('City', 'Pune')
  await frame('Select a country, state and city. The counts and rankings now describe Pune.', '.filters')
  await pick('Occupation', 'Data Engineer')
  await frame(
    'Choose an occupation to see its skill mix. Each opening can require several skills.',
    '.rising',
    310,
  )
  await open('My Skills')
  await frame(
    'Open My Skills. Remove identifiers first, then paste skills or choose a document or English scan.',
    '.personal-grid section',
  )
  const area = p.getByLabel('Private text')
  await area.fill('Python, SQL, Git and PostgreSQL. Built reporting dashboards in Power BI.')
  await frame('This example uses invented résumé text. The browser processes it locally.', 'textarea')
  await button('Find skills').click()
  await frame(
    'Review detected skills. Select or remove labels to correct the match.',
    '.personal-grid section:nth-child(2)',
  )
  await button('Job description').click()
  await area.fill('Seeking Python, SQL, Data Engineering and Cloud Computing experience.')
  await frame(
    'Paste a job description to narrow the comparison to skills mentioned in that role.',
    'textarea',
  )
  await button('Compare job').click()
  await frame(
    'Compare the matching skills with those still worth exploring. A mention cannot prove proficiency.',
    '#match-results',
    620,
  )
  await frame(
    'Career GPS orders prerequisites and connects projects with free course material.',
    '.roadmap',
    1600,
  )
  await button('Clear all').click()
  await frame(
    'Clear all removes results. Leaving this view also discards your personal inputs.',
    '.personal-grid',
  )
  await button('Reset').click()
  await open('Skill explorer')
  await p.getByRole('searchbox').fill('cloud')
  await frame(
    'Search the market by skill or role. Only aggregate data goes into the CSV export.',
    '.tools',
  )
  await button('Forecast for Cloud Computing').click()
  await frame(
    'Forecasts use seasonal training when there are at least two complete years of observations.',
    '.auto-model',
  )
  await button('12 months').click()
  await frame(
    'Compare 6 and 12 months. The shaded range is illustrative. Real outcomes can differ.',
    '.forecast-summary',
  )
  await open('Job openings')
  await frame(
    'Forecast U.S. openings from public BLS data. Refresh on the website or use the saved series offline.',
    '.job-feed',
    190,
  )
  await open('Regions')
  await frame(
    'Three high-demand regions start selected. The India map shows relative demand where data exist.',
    '.map-pane',
  )
  await open('Recommendations')
  await frame(
    'Model an increase in available talent with fixed demand. Compare additional matches with training seats.',
    '.slider',
  )
  await p.locator('input[type=range]').focus()
  await p.keyboard.press('PageUp')
  await frame(
    'Adjust the slider to see the gap change. Explore transitions through shared roles.',
    '.forecast-summary',
  )
  await open('Global data')
  await pick('Economy', 'CAN')
  await frame(
    'Published unemployment estimates are separate from demo skill counts. Choose an economy to explore.',
    'main section',
  )
  await open('Institutions')
  await frame(
    'Compare programme and market shares using aggregate counts. Leave individual student records out.',
    '.cohort-list',
  )
  await open('Overview')
  await button('Toggle dark mode').click()
  await frame('Open the standalone HTML offline. Each person starts with a fresh private session.')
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
