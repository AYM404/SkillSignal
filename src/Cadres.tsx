import { useState } from 'react'
import { cadres } from './data/ias'
import { Select } from './ui'
import { tr } from './language'
export function Cadres() {
  const [state, set] = useState('Maharashtra')
  const { rows, change, forecast } = cadres.find((c) => c.state === state)!
  return (
    <section className="card prose">
      <div className="card-head tools">
        <h2>{tr('India · Public administration', 'भारत · लोक प्रशासन')}</h2>
        <Select
          label="IAS cadre"
          value={state}
          onChange={set}
          options={cadres.map((c) => [c.state, c.state])}
        />
      </div>
      <p>
        Indian Administrative Service · Ministry of Personnel, Public Grievances &amp; Pensions via PIB
      </p>
      <p>
        {tr(
          'Unfilled posts on 1 January. Authorised strength includes reserves. These figures do not measure open recruitment or skill demand.',
          '1 जनवरी को रिक्त पद। स्वीकृत पदों में आरक्षित पद भी शामिल हैं। ये भर्ती विज्ञापन या कौशल माँग नहीं हैं।',
        )}
      </p>
      {rows.map((r) => (
        <p key={r.year}>
          <a className="text-btn" href={r.url} target="_blank" rel="noreferrer">
            {r.year} · PIB ↗
          </a>{' '}
          {r.authorised} authorised − {r.inPosition} in position = <b>{r.vacant} vacant</b>
        </p>
      ))}
      <p role="status">
        2024 → 2025 · {change > 0 ? '+' : ''}
        {change} {tr('posts', 'पद')}
      </p>
      <p>
        <b>
          {tr('Baseline forecast', 'आधार पूर्वानुमान')} · Jan {forecast.year} · {forecast.vacant}
        </b>
      </p>
      <p>
        {tr(
          'Illustrative only. Repeat the January 2025 vacancy count for two years, assuming no net change. Three snapshots with missing years cannot support seasonal fitting or an accuracy claim.',
          'केवल उदाहरण। जनवरी 2025 की संख्या दो साल आगे दोहराई गई है। मौसमी मॉडल के लिए डेटा अपर्याप्त है।',
        )}
      </p>
    </section>
  )
}
