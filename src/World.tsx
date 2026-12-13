import { Profiles, Register } from './Evidence'
import { wdi, plfs } from './data/adapters'
import { useState } from 'react'
import ref from '../public/data/reference.json' with { type: 'json' }
import india from '@svg-maps/india'
import { number, percent, type Summary } from './data/market'
import { Select } from './ui'
import { tr } from './language'

export function World({ country }: { country: string }) {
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
type Shape = { name: string; id: string; path: string }
export function Heatmap({ regions }: { regions: Summary[] }) {
  const [focus, setFocus] = useState('')
  const active = regions.find((r) => r.name === focus) ?? regions[0]
  const max = Math.max(1, ...regions.map((r) => r.demand))
  return (
    <section className="card map-pane">
      <svg
        viewBox={india.viewBox}
        aria-label={tr('India demand by state', 'भारत में राज्यवार माँग')}
        role="group"
      >
        {india.locations.map(({ name, path, id }: Shape) => {
          const row = regions.find((r) => r.name === name)
          return (
            <path
              key={id}
              d={path}
              fill={row ? 'var(--primary)' : '#a4aab9'}
              fillOpacity={row?.demand ? 0.2 + (0.8 * row.demand) / max : 0.18}
              stroke={active.name === name ? '#eb9442' : 'white'}
              strokeWidth={active.name === name ? 3 : 1}
              tabIndex={row ? 0 : undefined}
              aria-label={row ? name + ' ' + number(row.demand) : undefined}
              onFocus={() => setFocus(name)}
              onPointerEnter={() => row && setFocus(name)}
              onClick={() => row && setFocus(name)}
            />
          )
        })}
      </svg>
      <div>
        <h2>{tr('Demand by state', 'राज्य के अनुसार माँग')}</h2>
        <div className="ramp">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
        <p>
          0 – {number(max)} · {tr('Grey indicates missing data', 'धूसर रंग अनुपलब्ध डेटा है')}
        </p>
        <h3>{active.name}</h3>
        <p>
          {number(active.demand)} {tr('demand', 'माँग')} · {number(active.supply)} {tr('supply', 'आपूर्ति')}
        </p>
        <p className="footnote">
          {tr(
            'Illustrative boundaries from MapSVG via svg-maps, CC BY 4.0. Colours added. Older boundaries may differ from current administrative units.',
            'MapSVG और svg-maps की उदाहरण सीमाएँ, CC BY 4.0। रंग जोड़े गए हैं। पुरानी सीमाएँ वर्तमान सीमाओं से भिन्न हो सकती हैं।',
          )}
        </p>
      </div>
    </section>
  )
}
