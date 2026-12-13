import { useState } from 'react'
import { warnings, policy, brief } from './brief'
import { number, gap, type Summary, type RecordRow } from './data/market'
import { tr, t } from './language'
import { Spark } from './charts'
export function Actions({
  skills,
  scope,
  quality,
  capacity,
  mode,
}: {
  skills: Summary[]
  scope: string
  quality: string
  capacity: Map<string, number>
  mode: string
}) {
  const alerts = warnings(skills)
  const [message, set] = useState('')
  const lines = policy(skills, capacity)
  return (
    <section className="card prose">
      <div className="card-head tools">
        <h2>
          {mode === 'College'
            ? tr('Which modules need attention?', 'किन विषयों की समीक्षा करें?')
            : tr('Where should training expand?', 'प्रशिक्षण कहाँ बढ़ाएँ?')}
        </h2>
        {mode === 'College' ? (
          <a className="text-btn" href="#institutions">
            {t('Institutions')}
          </a>
        ) : (
          <button
            className="button primary"
            onClick={() => brief('Policy brief', scope, lines, quality)}
          >
            {tr('Policy brief PDF', 'नीति रिपोर्ट PDF')}
          </button>
        )}
      </div>
      <p>{scope}</p>
      {lines
        .slice(1, 4)
        .filter((v) => !v.startsWith('#'))
        .map((v) => (
          <p key={v}>{v}</p>
        ))}
      <small>{tr('Missing matches / seats beyond current capacity', 'अंतर / अतिरिक्त सीटें')}</small>
      <details>
        <summary>
          {tr('Early warnings', 'शुरुआती चेतावनी')} · {alerts.length}
        </summary>
        <p>
          {tr(
            'Three consecutive monthly demand increases, each exceeding supply change in counts.',
            'तीन महीने तक माँग में वृद्धि आपूर्ति के बदलाव से अधिक।',
          )}
        </p>
        {alerts.length
          ? alerts.map((s) => (
              <div key={s.name} className="skill-row">
                <b>{s.name}</b>
                <Spark values={s.history.slice(-4).map(gap)} />
                {number(gap(s))}
              </div>
            ))
          : tr('No matching trend. Try a longer time range.', 'कोई संकेत नहीं। लंबी अवधि चुनें।')}
      </details>
      <div className="row4">
        <a className="text-btn" href="#recommendations">
          {tr('Simulate training', 'प्रशिक्षण परिदृश्य')}
        </a>
        <button
          className="text-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText([scope, ...lines, quality].join('\n'))
              set(tr('Copied', 'कॉपी हुआ'))
            } catch {
              set(tr('Clipboard unavailable. Use the PDF.', 'PDF का उपयोग करें।'))
            }
          }}
        >
          {tr('Copy summary', 'सारांश कॉपी करें')}
        </button>
        {message}
      </div>
    </section>
  )
}
export function Heat({ rows }: { rows: RecordRow[] }) {
  return (
    <section className="card prose">
      <h2>{tr('Demand concentrations', 'माँग का वितरण')}</h2>
      {(['city', 'industry'] as const).map((key) => {
        const last = rows.reduce((m, r) => (m > r.month ? m : r.month), '')
        const sums = new Map<string, number>()
        for (const r of rows)
          if (r.month === last && r[key]) sums.set(r[key]!, r.demand + (sums.get(r[key]!) ?? 0))
        const list = [...sums].sort((a, b) => b[1] - a[1]).slice(0, 12)
        return (
          <div key={key}>
            <h3>
              {t(key === 'city' ? 'City' : 'Industry')} · {last}
            </h3>
            <div className="heat">
              {list.length
                ? list.map(([k, n]) => (
                    <div
                      key={k}
                      style={{
                        backgroundColor:
                          'rgba(104,96,230,' + (0.05 + (0.23 * n) / Math.max(1, list[0][1])) + ')',
                      }}
                    >
                      {k}
                      <b>{number(n)}</b>
                    </div>
                  ))
                : tr('No city field supplied.', 'शहर उपलब्ध नहीं।')}
            </div>
          </div>
        )
      })}
      <small>
        {tr(
          'Top 12 per group. Deeper colour indicates higher demand within each group.',
          'प्रति समूह शीर्ष 12। गहरा रंग अधिक माँग।',
        )}
      </small>
    </section>
  )
}
