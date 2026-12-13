import { Profiles, Register } from './Evidence'
import { wdi, plfs } from './data/adapters'
import { useState } from 'react'
import ref from '../public/data/reference.json' with { type: 'json' }
import { number, percent } from './data/market'
import { Select } from './ui'
import { tr } from './language'

export function World({ country, compareIndia }: { country: string; compareIndia?: () => void }) {
  const [code, choose] = useState(ref.economies.find((c) => c.name === country)?.code ?? 'IND')
  const current = ref.economies.find((e) => e.code === code)!
  return (
    <>
      <section className="card prose">
        <div className="card-head tools">
          <h2>
            {tr('Unemployment rate', 'बेरोज़गारी दर')} · {ref.year}
          </h2>
          <Select
            label="Economy"
            value={code}
            onChange={choose}
            options={ref.economies.map((e) => [e.code, e.name])}
          />
        </div>
        <div className="forecast-summary">
          <div>
            {current.name}
            <strong>{percent(current.rate)}</strong>
          </div>
          <div>
            {tr('Economies with data', 'आँकड़ों वाले देश और क्षेत्र')}
            <strong>{ref.economies.length}</strong>
          </div>
          <div>
            {tr('Source update', 'स्रोत की तारीख')}
            <strong>{ref.updated}</strong>
          </div>
        </div>
        <p>
          {tr('Youth unemployment (15–24)', 'युवा बेरोज़गारी')} · {percent(wdi.rows[0][code] ?? null)} ·{' '}
          {tr('Participation (15+)', 'भागीदारी')} · {percent(wdi.rows[1][code] ?? null)} · {wdi.date}
        </p>
        <p>
          {tr(
            'Share of the labour force available for and seeking work but unemployed. Annual ILO estimates from the World Bank are separate from skill counts.',
            'श्रम बल में काम की तलाश कर रहे और उपलब्ध बेरोज़गार लोगों का प्रतिशत। विश्व बैंक के वार्षिक ILO अनुमान कौशल गिनती से अलग हैं।',
          )}
        </p>
        <a
          href="https://data.worldbank.org/indicator/SL.UEM.TOTL.ZS"
          className="text-btn"
          rel="noreferrer"
          target="_blank"
        >
          World Bank · SL.UEM.TOTL.ZS ↗
        </a>
      </section>
      {code === 'IND' && compareIndia && (
        <section className="card prose">
          <h2>{tr('India · Regional comparison', 'भारत · क्षेत्रीय तुलना')}</h2>
          <p>
            {tr(
              'Explore illustrative skill demand in all 28 states and 8 union territories. These counts are separate from published unemployment rates.',
              '28 राज्यों और 8 केंद्र शासित प्रदेशों में कौशल माँग के उदाहरण देखें। ये प्रकाशित बेरोज़गारी आँकड़ों से अलग हैं।',
            )}
          </p>
          <button className="button" onClick={compareIndia}>
            {tr('Compare all 36 regions', 'सभी 36 क्षेत्रों की तुलना करें')}
          </button>
        </section>
      )}
      <Profiles />
      <Register />
      {code === 'IND' && (
        <section className="card prose">
          <h2>{tr('India · Published snapshots', 'भारत · प्रकाशित आँकड़े')}</h2>
          <p>
            <a
              className="text-btn"
              href="https://www.pib.gov.in/Pressreleaseshare.aspx?PRID=2057970"
              target="_blank"
              rel="noreferrer"
            >
              PLFS ↗
            </a>{' '}
            ·{' '}
            {tr(
              'July 2023 – June 2024 · Usual status unemployment, age 15+',
              'जुलाई 2023 – जून 2024 · सामान्य स्थिति बेरोज़गारी, आयु 15+',
            )}{' '}
            · {percent(plfs.rows.ur)}
          </p>
          <p>
            <a
              className="text-btn"
              href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2088563"
              target="_blank"
              rel="noreferrer"
            >
              National Career Service ↗
            </a>{' '}
            · {tr('1 January – 15 December 2024', '1 जनवरी – 15 दिसंबर 2024')} · {number(plfs.rows.ncs)}{' '}
            {tr(
              'vacancies mobilised over this period. Current openings differ.',
              'इस अवधि के दौरान दर्ज रिक्तियाँ। वर्तमान रिक्तियाँ अलग हैं।',
            )}
          </p>
          <p>
            {tr(
              'Manually sourced. Definitions and periods differ.',
              'मैन्युअल स्रोत। परिभाषाएँ और अवधि अलग हैं।',
            )}
          </p>
        </section>
      )}
      <section className="card prose">
        <h2>{tr('Occupational profiles', 'व्यावसायिक विवरण')}</h2>
        <p>
          {tr(
            'My Skills uses US occupational profiles from O*NET 30.3. Popular, in-demand technology patterns can differ by country.',
            'मेरे कौशल में O*NET 30.3 के अमेरिकी व्यवसायों की जानकारी है। प्रचलित तकनीकी कौशल की माँग देश के अनुसार बदल सकती है।',
          )}{' '}
          · {Object.keys(ref.roles).length}
        </p>
        <a
          className="text-btn"
          href="https://www.onetcenter.org/database.html"
          target="_blank"
          rel="noreferrer"
        >
          Adapted from O*NET 30.3 · US Department of Labor, ETA · CC BY 4.0 ↗
        </a>
      </section>
    </>
  )
}
