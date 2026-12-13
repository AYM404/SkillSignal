import { Course } from './Route'
import { tr } from './language'
import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import { gap, monthLabel, number, type Summary } from './data/market'
import { Empty, SkillIcon } from './ui'

import { routeFor } from './data/career'

export function Recommendations({
  skills,
  personal = false,
}: {
  skills: Summary[]
  personal?: boolean
}) {
  const [all, setAll] = useState(false)
  const gaps = [...skills].filter((s) => personal || gap(s) > 0).sort((a, b) => gap(b) - gap(a))
  if (!gaps.length)
    return (
      <div className="card">
        <Empty title={tr('No positive skill gaps', 'कौशल की कोई कमी नहीं')}>
          {tr(
            'Supply meets or exceeds recorded demand for these skills. Try another filter.',
            'उपलब्धता माँग के बराबर या अधिक है। दूसरा फ़िल्टर लगाएँ।',
          )}
        </Empty>
      </div>
    )
  return (
    <section className="card learning">
      <div className="card-head">
        <h2>{tr('Suggested learning paths', 'सीखने के सुझाव')}</h2>
        <span className="badge">{tr('Largest gaps first', 'सबसे बड़ा अंतर पहले')}</span>
      </div>
      {gaps.slice(0, all ? undefined : 6).map((s, i) => (
        <details key={s.name} open={i === 0}>
          <summary>
            <SkillIcon name={s.name} />
            <strong>{s.name}</strong>
            <span>
              {number(gap(s))} {tr('gap', 'अंतर')}
            </span>
            <ChevronDown size={17} />
          </summary>
          <div>
            <p>
              {monthLabel(s.month)} · {number(s.demand)} {tr('requirements', 'माँग')} · {number(s.supply)}{' '}
              {tr('available matches', 'उपलब्ध')} · {s.roles.join(', ')}
            </p>
            <strong>{tr('Learning order', 'सीखने का क्रम')}</strong>
            <p>{routeFor([s.name], []).join(' → ')}</p>
            <Course name={s.name} />
          </div>
        </details>
      ))}
      {gaps.length > 6 && (
        <button className="text-btn" onClick={() => setAll(!all)}>
          {all
            ? tr('Show fewer paths', 'कम देखें')
            : tr('Show all ' + gaps.length + ' paths', 'सभी ' + gaps.length + ' रास्ते देखें')}
        </button>
      )}
      <p className="footnote">
        {tr(
          'These routes are illustrative. Check prerequisites and provider terms. No course guarantees employment.',
          'ये रास्ते केवल उदाहरण हैं। शर्तें जाँचें। कोई भी पाठ्यक्रम नौकरी की गारंटी नहीं देता।',
        )}
      </p>
    </section>
  )
}
