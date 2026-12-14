import { imagePdf } from './report'
import { gap, number, percent, byTrend, type Summary, monthDistance } from './data/market'
import { byName } from './data/catalog'
import { tr } from './language'
export function brief(title: string, scope: string, lines: string[], note: string) {
  const c = document.createElement('canvas')
  c.width = 1400
  c.height = 1980
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, c.width, c.height)
  const print = (v: string, y: number, size = 32, col = '#172236', bold = false) => {
    ctx.fillStyle = col
    ctx.font = (bold ? '700 ' : '400 ') + size + 'px system-ui'
    ctx.fillText(v, 85, y, 1230)
  }
  print('SkillSignal     /     ' + title, 140, 56, '#4038bb', true)
  print(scope, 225, 30)
  lines.slice(0, 16).forEach((v, i) => {
    const y = 328 + i * 91
    ctx.fillStyle = '#e1e4ee'
    ctx.fillRect(85, y + 31, 1230, 2)
    print(v.replace(/^#/, ''), y, 32, v.startsWith('#') ? '#08755e' : '#172236', v.startsWith('#'))
  })
  print(note, 1840, 27, '#454e61')
  print(
    tr(
      'Planning aid only. Verify coverage, training capacity and local needs before acting.',
      'योजना का संकेत। स्थानीय आवश्यकता और आँकड़े जाँचें।',
    ),
    1900,
    27,
    '#454e61',
  )
  const bytes = Uint8Array.from(atob(c.toDataURL('image/jpeg', 0.93).split(',')[1]), (v) =>
    v.charCodeAt(0),
  )
  const a = document.createElement('a')
  a.href = URL.createObjectURL(imagePdf(bytes, c.width, c.height))
  a.download = 'SkillSignal-' + title + '.pdf'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
export function warnings(skills: Summary[]) {
  return skills
    .filter((s) => {
      const p = s.history.slice(-4)
      return (
        p.length === 4 &&
        p
          .slice(1)
          .every(
            (v, i) =>
              monthDistance(p[i].month, v.month) === 1 && v.demand > p[i].demand && gap(v) > gap(p[i]),
          )
      )
    })
    .sort((a, b) => gap(b) - gap(a))
}
export function policy(skills: Summary[], seats: Map<string, number>) {
  const top = skills
    .filter((s) => gap(s) > 0)
    .sort((a, b) => gap(b) - gap(a))
    .slice(0, 5)
  const ranked = skills.filter((s) => s.trend !== null).sort(byTrend)
  const up = ranked.find((s) => s.trend! > 0),
    down = ranked.filter((s) => s.trend! < 0).at(-1)
  const trend = (s?: Summary) =>
    s ? s.name + ' · ' + percent(s.trend) : tr('Not available', 'उपलब्ध नहीं')
  const shortage = (s: Summary) => Math.max(0, gap(s) - (seats.get(s.name) ?? 0))
  const urgent = top.find((s) => seats.has(s.name) && shortage(s) > 0)
  return [
    tr('#Largest gaps · matches missing / additional seats needed', '#सबसे बड़े अंतर · कमी / अतिरिक्त सीटें'),
    ...top.map(
      (s) =>
        s.name +
        '     ' +
        number(gap(s)) +
        ' / ' +
        (seats.has(s.name) ? number(shortage(s)) : tr('Not available', 'उपलब्ध नहीं')),
    ),
    tr('#Fastest growth · ', '#सबसे तेज़ वृद्धि · ') + trend(up),
    tr('#Steepest decline · ', '#सबसे अधिक गिरावट · ') + trend(down),
    tr('#Recommended actions', '#सुझाए गए कदम'),
    top.length
      ? '1. Validate the ' + top[0].name + ' gap with local employers.'
      : '1. Check for unreported demand before expanding.',
    urgent
      ? '2. Review funding for ' + number(shortage(urgent)) + ' extra ' + urgent.name + ' seats.'
      : '2. Verify current utilisation and missing capacity records.',
    down
      ? '3. Review ' + down.name + ' modules before increasing intake.'
      : '3. Recheck trends next quarter.',
    'One seat assumed per extra match. Missing capacity is marked Not available.',
  ]
}
export function planPdf(plan: string[]) {
  // Only catalogued curriculum names. No uploaded labels, completed steps, identity or role.
  const modules = plan.filter((k) => byName.has(k)).slice(0, 13)
  if (!modules.length) return
  brief(
    tr('90-day learning plan', '90 दिन की योजना'),
    tr('Weekly practice · days 85–90 for the final review', 'साप्ताहिक अभ्यास · अंतिम छह दिन समीक्षा'),
    Array.from({ length: 13 }, (_, i) => {
      const item = byName.get(modules[Math.floor((i * modules.length) / 13)])!
      const step =
        i === 12
          ? tr('Review your portfolio with a mentor', 'मार्गदर्शक के साथ समीक्षा करें')
          : i % 3 === 0
            ? tr('Study', 'सीखें') + ' · ' + new URL(item.url).hostname
            : i % 3 === 1
              ? tr(item.task, item.hi)
              : tr('Build a sample and ask for feedback', 'नमूना बनाकर प्रतिक्रिया लें')
      return i + 1 + '   ' + item.name + ' · ' + step
    }),
    tr(
      'SkillSignal curriculum · first 13 catalogued modules · illustrative schedule',
      'उदाहरण समय सारणी · पहले 13 मॉड्यूल',
    ),
  )
}
