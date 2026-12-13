import { useState } from 'react'
import { RefreshCw, FileDown, ExternalLink } from 'lucide-react'
import { openings } from './data/adapters'
import snapshot from '../public/data/openings.json' with { type: 'json' }
import { endpoint, fetchOpenings } from './data/openings'
import { number, percent, monthLabel, evaluate, chooseModel, forecast } from './data/market'
import { Legend, TrendChart } from './charts'
import { brief } from './brief'
import { tr } from './language'
import { useSetting } from './settings'

export function Openings() {
  const [feed, show] = useState(snapshot)
  const [status, setStatus] = useState<'initial' | 'busy' | 'updated' | 'error'>('initial')
  const [span, setSpan] = useSetting('horizon', '6', ['6', '12'] as const)
  const history = [
    ...openings.rows
      .filter((p) => p.month < feed.rows[0].month)
      .map((p) => ({ ...p, demand: p.demand * 1000 })),
    ...feed.rows,
  ].map((p) => ({ ...p, supply: 0 }))
  const last = feed.rows.at(-1)!
  const input = history.slice(-36)
  const model = chooseModel(input)
  const future = forecast(input, span === '6' ? 6 : 12)
  const end = future.at(-1)!
  const web = location.protocol !== 'file:'
  const label = tr('U.S. job openings', 'अमेरिका में रिक्तियाँ')
  async function update() {
    setStatus('busy')
    try {
      show(await fetchOpenings(last.month))
      setStatus('updated')
    } catch {
      setStatus('error')
    }
  }
  return (
    <>
      <section className="card forecast job-feed">
        <div className="card-head tools">
          <h2>{label} · JOLTS</h2>
          <div className="segmented">
            {(['6', '12'] as const).map((v) => (
              <button key={v} aria-pressed={span === v} onClick={() => setSpan(v)}>
                {v} {tr('months', 'महीने')}
              </button>
            ))}
          </div>
        </div>
        <p>
          {tr(
            'Total nonfarm openings, seasonally adjusted. This national series is independent of your market filters.',
            'मौसमी समायोजन सहित राष्ट्रीय गैर-कृषि रिक्तियाँ। बाज़ार फ़िल्टर यहाँ लागू नहीं होते।',
          )}
        </p>
        <div className="forecast-summary">
          <div>
            {monthLabel(last.month)}
            {last.preliminary ? ' · ' + tr('preliminary', 'प्रारंभिक') : ''}
            <strong>{number(last.demand)}</strong>
          </div>
          <div>
            {tr('Forecast for', 'पूर्वानुमान')} {monthLabel(end.month)}
            <strong>{number(end.demand)}</strong>
          </div>
          <div>
            {tr('Illustrative range', 'अनुमानित सीमा')}
            <strong>
              {number(end.low)} – {number(end.high)}
            </strong>
          </div>
        </div>
        <div className="method-strip">
          {model} · {input.length} {tr('months · heuristic uncertainty', 'महीने · अनुमानित अनिश्चितता')}
        </div>
        <Legend future />
        <TrendChart
          points={[...history.slice(-12).map(({ month, demand }) => ({ month, demand })), ...future]}
        />
        <div className="row4">
          {web && (
            <button className="button primary" disabled={status === 'busy'} onClick={update}>
              <RefreshCw size={15} />
              {status === 'busy'
                ? tr('Checking…', 'जाँच जारी…')
                : tr('Refresh from BLS', 'BLS से अपडेट करें')}
            </button>
          )}
          <button
            className="button"
            onClick={() =>
              brief(
                label,
                'BLS JOLTS · ' + model + ' · ' + last.month + ' · ' + number(last.demand),
                future.map(
                  (p) =>
                    monthLabel(p.month) +
                    '    ' +
                    number(p.demand) +
                    '    (' +
                    number(p.low) +
                    ' – ' +
                    number(p.high) +
                    ')',
                ),
                'Source: US BLS JTS000000000000000JOL · illustrative forecast with heuristic ranges',
              )
            }
          >
            <FileDown size={15} />
            {tr('Forecast PDF', 'पूर्वानुमान PDF')}
          </button>
          <a href={endpoint} className="text-btn" target="_blank" rel="noreferrer">
            BLS API <ExternalLink size={14} />
          </a>
        </div>
        <p role="status">
          {status === 'error'
            ? tr(
                'Could not verify a newer series. Keeping the last successful data.',
                'नए आँकड़े उपलब्ध नहीं हैं। पिछले आँकड़े दिखा रहे हैं।',
              )
            : status === 'updated'
              ? tr('Latest available release checked.', 'नवीनतम प्रकाशन जाँचा गया।')
              : tr('Saved snapshot', 'सहेजे गए आँकड़े')}{' '}
          · {feed.checked}
        </p>
        <p className="footnote">
          {web
            ? tr(
                'Refresh contacts the U.S. Bureau of Labor Statistics for one public series. No files, filters or personal inputs are sent.',
                'रिफ्रेश केवल सार्वजनिक आँकड़े मँगाता है। फ़ाइल या निजी डेटा नहीं भेजा जाता।',
              )
            : tr(
                'Open the hosted version to refresh. The offline file uses a saved release.',
                'अपडेट के लिए वेबसाइट खोलें।',
              )}{' '}
          {tr('Monthly releases can lag and be revised.', 'मासिक आँकड़े बाद में संशोधित हो सकते हैं।')}
        </p>
      </section>
      <section className="card prose">
        <h2>{tr('Forecast accuracy', 'पूर्वानुमान सटीकता')}</h2>
        <p>
          {tr(
            'Rolling backtests against repeating the last observation. Lower error is better.',
            'पिछले मान के मुकाबले बैकटेस्ट। कम त्रुटि बेहतर है।',
          )}
        </p>
        {([3, 6, 12] as const).map((k) => {
          const score = evaluate(history, k)
          return (
            score && (
              <p key={k}>
                <b>
                  {k} {tr('months', 'महीने')}
                </b>{' '}
                · MAPE {percent(score.mape)} / {percent(score.naive)} · sMAPE {percent(score.smape)} /{' '}
                {percent(score.baselineSym)} · n={score.n}
              </p>
            )
          )
        })}
        <p>
          U.S. BLS · JTS000000000000000JOL ·{' '}
          {tr(
            'Earlier observations via FRED. Estimates are illustrative and cannot forecast individual employment.',
            'पुराने आँकड़े FRED से हैं। यह व्यक्तिगत रोजगार की भविष्यवाणी नहीं है।',
          )}
        </p>
        <a className="text-btn" href="#forecast">
          {tr('View skill forecasts', 'कौशल पूर्वानुमान देखें')}
        </a>
      </section>
    </>
  )
}
