import { useState } from 'react'
import { jobs, plfs, roles, sources } from './data/adapters'
import { tr } from './language'
import { Select } from './ui'
import { percent, number } from './data/market'
export function India() {
  const p = plfs.rows
  return (
    <section className="card prose india">
      <div className="card-head tools">
        <h2>{tr('India · Published indicators', 'भारत · प्रकाशित आँकड़े')}</h2>
        <a className="text-btn" href="#world">
          {tr('Explore sources', 'स्रोत देखें')}
        </a>
      </div>
      <div className="facts">
        {[
          [tr('Participation', 'भागीदारी'), percent(p.lfpr)],
          [tr('Unemployment', 'बेरोज़गारी'), percent(p.ur)],
          [tr('Maharashtra unemployment', 'महाराष्ट्र बेरोज़गारी'), percent(p.mh)],
          [tr('NCS vacancies mobilised', 'NCS दर्ज रिक्तियाँ'), number(p.ncs)],
        ].map(([a, b]) => (
          <div key={a}>
            {a}
            <strong>{b}</strong>
          </div>
        ))}
      </div>
      <small>
        {tr(
          'PLFS · age 15+ · usual status · Jul 2023–Jun 2024. NCS · Jan 1–Dec 15, 2024. Separate from the synthetic skill counts below.',
          'PLFS · 15+ · जुलाई 2023–जून 2024। NCS · 1 जनवरी–15 दिसंबर 2024। नीचे कौशल के काल्पनिक आँकड़े हैं।',
        )}
      </small>
    </section>
  )
}
export function Profiles() {
  const [id, pick] = useState('15-1252.00')
  const p = jobs.rows[id]
  return (
    <section className="card prose">
      <div className="card-head tools">
        <h2>O*NET · US</h2>
        <Select
          label="Occupation profile"
          value={id}
          options={Object.keys(roles)
            .filter((k) => jobs.rows[k])
            .map((k) => [k, roles[k].title])}
          onChange={pick}
        />
      </div>
      <p>
        {roles[id].title} · {id} · Job zone {p.zone} · BLS {jobs.date}{' '}
        {tr('employment growth projection', 'रोज़गार वृद्धि अनुमान')} {percent(p.outlook)}
      </p>
      <p>
        {tr('Skills', 'कौशल')} · {p.skills.join(', ')}
      </p>
      <p>
        {tr('Abilities', 'क्षमताएँ')} · {p.abilities.join(', ')}
      </p>
      <p>
        {tr('Automation in current work', 'वर्तमान कार्य का स्वचालन')} · {p.automation ?? '—'}/5 ·{' '}
        {tr(
          'Work context, not job-loss probability. BLS uses the parent occupation.',
          'यह काम का संदर्भ है। नौकरी खोने की संभावना नहीं।',
        )}
      </p>
    </section>
  )
}
export function Register() {
  return (
    <section className="card prose">
      <h2>{tr('Dataset register', 'डेटा सूची')}</h2>
      {sources.map((s) => (
        <p key={s.name}>
          <b>{s.name}</b> · {s.kind} · {s.date} · {s.licence}{' '}
          {s.links.map((v, i) => (
            <a className="text-btn" href={v} key={v} rel="noreferrer" target="_blank">
              {tr('Source', 'स्रोत')} {i + 1}{' '}
            </a>
          ))}
        </p>
      ))}
    </section>
  )
}
