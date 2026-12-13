import { useState } from 'react'
import {
  chooseModel,
  evaluate,
  number,
  percent,
  gap,
  type Period,
  type RecordRow,
  type Summary,
} from './data/market'
import { ask } from './data/intent'
import { openings, jobs, roles } from './data/adapters'
import { extract } from './data/matching'
import { tr, t } from './language'
const series = openings.rows.map((p) => ({ ...p, supply: 0 }))
export function Scores({ input }: { input: Period[] }) {
  return (
    <section className="card prose">
      <h2>{tr('Rolling forecast checks', 'पूर्वानुमान जाँच')}</h2>
      <p>
        {tr(
          'Lower is better. Each pair compares the model with repeating the last value. Zero actuals excluded.',
          'कम त्रुटि बेहतर। हर जोड़ी में मॉडल और पिछला मान हैं। शून्य हटाए गए।',
        )}
      </p>
      {[series, input].map((h, i) => (
        <div key={i}>
          <h3>
            {i
              ? tr('Selected market · current filters', 'चयनित बाज़ार')
              : openings.name + ' · ' + openings.date}
          </h3>
          {([3, 6, 12] as const).map((k) => {
            const s = evaluate(h, k)
            return (
              <p key={k}>
                <b>
                  {k} {tr('months', 'महीने')}
                </b>{' '}
                ·{' '}
                {s
                  ? 'MAPE ' +
                    percent(s.mape) +
                    ' / ' +
                    percent(s.naive) +
                    ' · sMAPE ' +
                    percent(s.smape) +
                    ' / ' +
                    percent(s.baselineSym) +
                    ' · n=' +
                    s.n
                  : tr('More history needed', 'और डेटा चाहिए')}
              </p>
            )
          })}
        </div>
      ))}
      <details>
        <summary>{tr('Explain this forecast', 'पूर्वानुमान समझें')}</summary>
        <p>
          {chooseModel(input)} ·{' '}
          {input.length >= 2 ? number(input.at(-1)!.demand - input.at(-2)!.demand) : '—'}{' '}
          {tr(
            'change since last observation. With two complete years we compare an annual seasonal pattern against a fading trend using earlier one-step errors. Otherwise we fit a line. Intervals are approximate. US openings cannot validate a local forecast.',
            'पिछले रिकॉर्ड से बदलाव। दो साल के डेटा पर मौसमी और मंद प्रवृत्ति की त्रुटि की तुलना होती है। अन्यथा रेखीय अनुमान। सीमा अनुमानित है।',
          )}
        </p>
      </details>
      <div className="row4">
        <a className="text-btn" href="#recommendations">
          {t('Recommendations')}
        </a>
        <a className="text-btn" href="#institutions">
          {t('Institutions')}
        </a>
      </div>
    </section>
  )
}
export function Ask({ rows }: { rows: RecordRow[] }) {
  const [result, set] = useState<ReturnType<typeof ask>>()
  return (
    <details className="card prose ask">
      <summary>{tr('Ask the market', 'बाज़ार से पूछें')}</summary>
      <form
        className="row4"
        onSubmit={(e) => {
          e.preventDefault()
          set(ask(String(new FormData(e.currentTarget).get('ask')), rows))
        }}
      >
        <input
          className="question"
          required
          name="ask"
          aria-label="Market question"
          autoComplete="off"
          placeholder="Fastest growing skills in Karnataka for Manufacturing?"
          maxLength={240}
        />
        <button className="button">{tr('Run query', 'खोजें')}</button>
      </form>
      <p>
        {tr(
          'Local English rules · current filters plus recognised names only. Check the applied filters.',
          'अंग्रेज़ी नियम · वर्तमान फ़िल्टर और पहचाने नाम। फ़िल्टर जाँचें।',
        )}
      </p>
      {result && (
        <>
          <b>{[result.intent, ...result.filters].join(' · ')}</b>
          {result.list.map((s) => (
            <p key={s.name}>
              {s.name} ·{' '}
              {result.intent === 'Gap'
                ? number(gap(s))
                : result.intent === 'Supply'
                  ? number(s.supply)
                  : result.intent === 'Demand'
                    ? number(s.demand)
                    : percent(s.trend)}
            </p>
          ))}
          {!result.list.length && (
            <p>{tr('Try demand, supply, growth, decline or gap.', 'माँग, आपूर्ति या अंतर अंग्रेज़ी में लिखें।')}</p>
          )}
        </>
      )}
    </details>
  )
}
export function Context({ skill }: { skill: Summary }) {
  const term = extract(skill.name, [skill.name]).terms
  const candidates = Object.keys(roles)
    .filter((k) => jobs.rows[k]?.automation && roles[k].terms.some((v) => term.includes(v)))
    .sort((a, b) => roles[a].title.localeCompare(roles[b].title))
  return (
    <details>
      <summary>{tr('Demand watch and automation context', 'माँग और स्वचालन')}</summary>
      <p>
        {skill.name} · {percent(skill.trend)} ·{' '}
        {Number(skill.trend) < 0
          ? tr('Review falling demand', 'घटती माँग जाँचें')
          : tr('No decline observed', 'गिरावट नहीं दिखी')}
      </p>
      {candidates.length
        ? candidates.slice(0, 4).map((k) => (
            <p key={k}>
              {roles[k].title} · {jobs.rows[k].automation}/5
            </p>
          ))
        : tr('No direct O*NET technology link', 'O*NET लिंक नहीं मिला')}
      <p>
        {tr(
          'First four US roles alphabetically with a matching technology. O*NET measures automation already present. Neither this rating nor a decline means job loss.',
          'अमेरिकी भूमिकाओं में वर्तमान स्वचालन। नौकरी जाने का अनुमान नहीं।',
        )}
      </p>
    </details>
  )
}
