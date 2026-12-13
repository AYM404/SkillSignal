import {
  backtest,
  forecast,
  monthLabel,
  number,
  percent,
  seasonalReady,
  type Period,
  type Summary,
} from './data/market'
import { tr, t } from './language'

// Rasterise the report locally so system fonts also cover Hindi and uploaded place names.
// One JPEG image XObject is placed on a standard A4 PDF page.
export function imagePdf(bytes: Uint8Array, w: number, h: number) {
  const encoder = new TextEncoder()
  const parts: BlobPart[] = []
  let length = 0
  const add = (text: string) => {
    const b = encoder.encode(text)
    parts.push(b)
    length += b.length
  }
  const offsets: number[] = []
  const obj = (s: string) => {
    offsets.push(length)
    add(offsets.length + ' 0 obj\n' + s)
  }
  add('%PDF-1.4\n')
  obj('<< /Type /Catalog /Pages 2 0 R >>\nendobj\n')
  obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n')
  obj(
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /PageImage 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
  )
  obj(
    '<< /Type /XObject /Subtype /Image /Width ' +
      w +
      ' /Height ' +
      h +
      ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' +
      bytes.length +
      ' >>\nstream\n',
  )
  parts.push(bytes.slice())
  length += bytes.length
  add('\nendstream\nendobj\n')
  const draw = 'q 595 0 0 842 0 0 cm /PageImage Do Q\n'
  obj('<< /Length ' + draw.length + ' >>\nstream\n' + draw + 'endstream\nendobj\n')
  const xref = length
  add('xref\n0 6\n0000000000 65535 f \n')
  offsets.forEach((n) => add(String(n).padStart(10, '0') + ' 00000 n \n'))
  add('trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n' + xref + '\n%%EOF')
  return new Blob(parts, { type: 'application/pdf' })
}

export function saveReport(
  title: string,
  filters: string,
  quality: string,
  points: Period[],
  skills: Summary[],
  training: Period[],
  horizon: 6 | 12,
  options: string,
) {
  const canvas = document.createElement('canvas')
  canvas.width = 1488
  canvas.height = 2105
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, 1488, 2105)
  const ink = '#192337',
    blue = '#5347dd',
    teal = '#00896c'
  function label(text: string, x: number, y: number, size = 30, color = ink, width = 1310) {
    ctx.fillStyle = color
    ctx.font = '500 ' + size + 'px system-ui'
    ctx.fillText(text, x, y, width)
  }
  label('SkillSignal     /     ' + title, 85, 111, 55, blue)
  label(filters, 85, 187)
  label(options, 85, 242, 26)
  label(quality, 85, 306, 29, teal)
  const end = points.at(-1)!
  label(
    monthLabel(end.month) +
      '     ' +
      t('Demand') +
      '   ' +
      number(end.demand) +
      '       ' +
      t('Supply') +
      '   ' +
      number(end.supply),
    85,
    423,
    41,
  )
  label(tr('Monthly demand', 'मासिक माँग'), 85, 515, 32, blue)
  label(t('Supply'), 525, 515, 32, teal)
  const max = Math.max(1, ...points.flatMap((p) => [p.supply, p.demand]))
  for (const k of ['demand', 'supply'] as const) {
    ctx.beginPath()
    ctx.strokeStyle = k === 'demand' ? blue : teal
    ctx.lineWidth = 7
    points.forEach((p, i) =>
      ctx.lineTo(90 + (1290 * i) / Math.max(points.length - 1, 1), 950 - (370 * p[k]) / max),
    )
    ctx.stroke()
  }
  label(monthLabel(points[0].month), 88, 1000, 26)
  label('0 – ' + number(max), 630, 1000, 26)
  label(monthLabel(end.month), 1190, 1000, 26)
  label(tr('Leading skills by demand', 'माँग के अनुसार शीर्ष कौशल'), 85, 1105, 36)
  skills.slice(0, 5).forEach((s, i) => {
    label(s.name, 85, 1180 + i * 68, 30, ink, 510)
    ctx.fillStyle = blue
    ctx.fillRect(620, 1156 + i * 68, (540 * s.demand) / Math.max(1, skills[0].demand), 20)
    label(number(s.demand), 1190, 1180 + i * 68, 29, ink, 215)
  })
  const pred = forecast(training, horizon).at(-1),
    score = backtest(training)
  if (pred) {
    label(
      t('Forecast') +
        ' · ' +
        monthLabel(pred.month) +
        '     ' +
        number(pred.demand) +
        '     [' +
        number(pred.low) +
        ' – ' +
        number(pred.high) +
        ']',
      85,
      1595,
      37,
      blue,
    )
    label(
      (seasonalReady(training) ? 'Holt-Winters' : tr('Linear trend', 'रेखीय रुझान')) +
        ' · ' +
        training.length +
        ' ' +
        tr('months', 'महीने') +
        ' · ' +
        tr('Approximate 95% band', 'अनुमानित 95% सीमा'),
      85,
      1662,
    )
    label(
      'MAPE · ' +
        (score
          ? percent(score.model) +
            ' vs ' +
            percent(score.naive) +
            ' · ' +
            score.n +
            ' ' +
            tr('one-month tests vs previous month', 'एक माह के परीक्षण, पिछले माह से तुलना')
          : tr('Insufficient test data', 'परीक्षण के लिए अपर्याप्त डेटा')),
      85,
      1725,
    )
  }
  label(
    tr(
      'Counts represent skill matches. Gap equals demand less supply.',
      'गिनती कौशल मिलान की है। अंतर माँग और आपूर्ति का फ़र्क है।',
    ),
    85,
    1890,
    28,
  )
  label(
    tr(
      'Projections are illustrative. Seasonal bands are uncalibrated. See Data & methodology.',
      'पूर्वानुमान उदाहरण हैं। मौसमी सीमा सत्यापित नहीं है। कार्यविधि देखें।',
    ),
    85,
    1946,
    28,
  )
  const bytes = Uint8Array.from(atob(canvas.toDataURL('image/jpeg', 0.94).split(',')[1]), (c) =>
    c.charCodeAt(0),
  )
  const a = document.createElement('a')
  a.download = 'SkillSignal-report.pdf'
  a.href = URL.createObjectURL(imagePdf(bytes, canvas.width, canvas.height))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
