import { useMemo, useState } from 'react'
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
import { ask, marketIndex } from './data/intent'
import { openings, jobs, roles } from './data/adapters'
import { extract } from './data/matching'
import { tr, t } from './language'
const series = openings.rows.map((p) => ({ ...p, demand: p.demand * 1000, supply: 0 }))
export function Errors({ history }: { history: Period[] }) {
  return (
    <>
      <p>
        {tr(
          'Model / last value / same month last year / equal blend of model and last value. Lower errors are better.',
          'मॉडल / अंतिम मान / पिछले वर्ष का महीना / मॉडल और अंतिम मान का औसत। कम त्रुटि बेहतर है।',
        )}
      </p>
      {([3, 6, 12] as const).map((k) => {
        const s = evaluate(history, k)
        return (
          <p key={k}>
            <b>
              {k} {tr('months', 'महीने')}
            </b>{' '}
            ·{' '}
            {s ? (
              <>
                {'MAPE ' + [s.mape, s.naive, s.seasonal, s.blend].map(percent).join(' / ')}
                <br />
                {'sMAPE ' +
                  [s.smape, s.baselineSym, s.seasonalSym, s.blendSym].map(percent).join(' / ')}{' '}
                · n={s.n}
              </>
            ) : (
              tr('More history needed', 'और डेटा चाहिए')
            )}
          </p>
        )
      })}
    </>
  )
}
export function Scores({ input, publicOnly }: { input: Period[]; publicOnly: boolean }) {
  return (
    <section className="card prose">
      <h2>{tr('Rolling forecast checks', 'पूर्वानुमान जाँच')}</h2>
      <h3>
        {openings.name} · {openings.date}
      </h3>
      <Errors history={series} />
      {!publicOnly && (
        <>
          <h3>{tr('Imported series · unverified', 'आयातित डेटा')}</h3>
          <Errors history={input} />
        </>
      )}
      {!publicOnly && (
        <details>
          <summary>{tr('Explain this forecast', 'पूर्वानुमान समझें')}</summary>
          <p>
            {chooseModel(input)} ·{' '}
            {input.length >= 2
              ? number(input.at(-1)!.demand - input.at(-2)!.demand)
              : tr('Not available', 'उपलब्ध नहीं')}{' '}
            {tr(
              'change since last observation. With two complete years we compare an annual seasonal pattern against a fading trend using earlier one-step errors. Otherwise we fit a line. Intervals are approximate. US openings cannot validate a local forecast.',
              'पिछले रिकॉर्ड से बदलाव। दो साल के डेटा पर मौसमी और मंद प्रवृत्ति की त्रुटि की तुलना होती है। अन्यथा रेखीय अनुमान। सीमा अनुमानित है।',
            )}
          </p>
        </details>
      )}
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
export function Ask({
  rows,
  data,
  scope,
  provenance,
}: {
  provenance: string
  rows: RecordRow[]
  data: RecordRow[]
  scope: string
}) {
  const [result, set] = useState<ReturnType<typeof ask>>()
  const [question, setQuestion] = useState('')
  const getIndex = useMemo(() => {
    let index: ReturnType<typeof marketIndex> | undefined
    return () => (index ??= marketIndex(data))
  }, [data])
  function run(value: string) {
    setQuestion(value)
    set(ask(value, rows, getIndex()))
  }
  return (
    <details className="card prose ask">
      <summary>{tr('Ask the market', 'बाज़ार से पूछें')}</summary>
      <p>
        {tr(
          'Search the current market in English. Try a question below.',
          'अंग्रेज़ी में खोजें या नीचे एक उदाहरण चुनें।',
        )}{' '}
        · {scope}
      </p>
      <form
        className="row4"
        onSubmit={(e) => {
          e.preventDefault()
          run(question)
        }}
      >
        <input
          className="question"
          required
          name="ask"
          value={question}
          onChange={(e) => {
            setQuestion(e.target.value)
            set(undefined)
          }}
          aria-label="Market question"
          autoComplete="off"
          placeholder="Which skills are growing fastest?"
          maxLength={240}
        />
        <button className="button primary" type="submit">
          {tr('Run query', 'खोजें')}
        </button>
      </form>
      <div className="row4 examples">
        {[
          'Fastest growing skills',
          'Top 5 skill gaps',
          'Most in demand skills',
          ...(rows.some((r) => r.region === 'Karnataka' && r.industry === 'Manufacturing')
            ? ['Top skills in Karnataka for manufacturing']
            : []),
        ].map((example) => (
          <button className="text-btn" key={example} onClick={() => run(example)}>
            {example}
          </button>
        ))}
      </div>
      <div role="status" className="answers">
        {result && (
          <>
            {result.error ? (
              <p>{result.error}</p>
            ) : (
              <>
                <p>
                  <b>
                    {result.intent} by {result.dimension} · {provenance}
                  </b>{' '}
                  · {[scope, ...result.filters].join(' · ')}
                </p>
                <ol>
                  {result.list.map((s) => (
                    <li key={s.name}>
                      <strong>{s.name}</strong>
                      <span>Demand {number(s.demand)}</span>
                      <span>Supply {number(s.supply)}</span>
                      <span>Gap {number(gap(s))}</span>
                      <span>Growth {percent(s.trend)}</span>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </>
        )}
      </div>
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
