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
          'PLFS · age 15+ · usual status · Jul 2023–Jun 2024. NCS · Jan 1–Dec 15, 2024. Separate from training and job postings.',
          'PLFS · 15+ · जुलाई 2023–जून 2024। NCS · 1 जनवरी–15 दिसंबर 2024। प्रशिक्षण और विज्ञापन से अलग।',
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
        {tr('Automation in current work', 'वर्तमान कार्य का स्वचालन')} ·{' '}
        {p.automation == null ? tr('Not available', 'उपलब्ध नहीं') : p.automation + '/5'} ·{' '}
        {tr(
          'Work context, not job-loss probability. BLS uses the parent occupation.',
          'यह काम का संदर्भ है। नौकरी खोने की संभावना नहीं।',
        )}
      </p>
    </section>
  )
}
export function Cards() {
  return (
    <section className="card prose">
      <h2>{tr('Data card', 'डेटा कार्ड')}</h2>
      <p>
        {tr(
          'Public surveys and projections give context. Training totals do not measure available workers. The national posting sample covers technology only. Check dates and definitions before comparing regions.',
          'सार्वजनिक सर्वेक्षण संदर्भ देते हैं। प्रशिक्षण गणना उपलब्ध श्रमिकों का माप नहीं है। तुलना से पहले तारीख और परिभाषा जाँचें।',
        )}
      </p>
      <h2>{tr('Model card', 'मॉडल कार्ड')}</h2>
      <p>
        {tr(
          'For study planning only. Dictionary matches and TF-IDF use a US-centric vocabulary. Optional English Potion vectors suggest similar terms. OCR reads English scans. Both can miss skills or misunderstand negation. Review every suggestion. Never use these results to exclude candidates.',
          'केवल अध्ययन योजना के लिए। शब्दावली अमेरिका केंद्रित है। OCR और Potion अंग्रेज़ी के लिए हैं। मिलान जाँचें। भर्ती में किसी को बाहर करने के लिए इन नतीजों का उपयोग न करें।',
        )}
      </p>
      <p>
        {tr(
          'Forecast tests use earlier months only. Check all horizons and the baseline before acting. Public US openings measure a different market from Indian skill demand.',
          'पिछले महीनों से अनुमान की जाँच करें। अमेरिका की रिक्तियाँ भारतीय कौशल बाज़ार से अलग हैं।',
        )}
      </p>
      <a href="#forecast" className="text-btn">
        {tr('Review benchmark', 'जाँच देखें')}
      </a>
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
