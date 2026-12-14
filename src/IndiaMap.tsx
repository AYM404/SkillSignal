import { useState } from 'react'
import india from '../public/data/india.json' with { type: 'json' }
import { number } from './data/market'
import { tr } from './language'
export default function IndiaMap({
  regions,
  training = false,
  selected,
  toggle,
}: {
  training?: boolean
  regions: { name: string; demand: number | null; supply: number | null }[]
  selected: string[]
  toggle: (name: string) => void
}) {
  const [focus, setFocus] = useState('')
  const active =
    regions.find((r) => r.name === focus) ?? regions.find((r) => selected.includes(r.name)) ?? regions[0]
  const max = Math.max(1, ...regions.map((r) => r.demand ?? 0))
  return (
    <section className="card map-pane">
      <svg
        viewBox={india.viewBox}
        role="group"
        aria-label={
          training
            ? tr('PMKVY training by state', 'राज्यवार प्रशिक्षण')
            : tr('India demand by state', 'भारत में राज्यवार माँग')
        }
      >
        {india.locations.map(({ name, path, id }) => {
          const row = regions.find((r) => r.name === name)
          const picked = selected.includes(name)
          return (
            <path
              key={id}
              d={path}
              fillRule="evenodd"
              fill={row?.demand != null ? 'var(--primary)' : '#a4aab9'}
              fillOpacity={row?.demand ? 0.2 + (0.8 * row.demand) / max : 0.18}
              stroke={active.name === name ? '#ef9631' : picked ? 'var(--ink)' : 'white'}
              strokeWidth={active.name === name ? 6 : picked ? 4 : 1.6}
              role={row ? 'button' : undefined}
              tabIndex={row ? 0 : undefined}
              aria-pressed={row ? picked : undefined}
              aria-label={row ? tr('Compare ', 'तुलना ') + name : undefined}
              onFocus={() => row && setFocus(name)}
              onPointerEnter={() => row && setFocus(name)}
              onClick={() => {
                if (row) {
                  setFocus(name)
                  toggle(name)
                }
              }}
              onKeyDown={(e) => {
                if (row && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault()
                  toggle(name)
                }
              }}
            >
              <title>
                {name}
                {row?.demand != null ? ' · ' + number(row.demand) : ' · Not available'}
              </title>
            </path>
          )
        })}
      </svg>
      <div>
        <h2>
          {training
            ? tr('Trained by state', 'राज्यवार प्रशिक्षण')
            : tr('Demand by state', 'राज्य के अनुसार माँग')}
        </h2>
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
          {active.demand == null || active.supply == null ? (
            tr('Not available', 'उपलब्ध नहीं')
          ) : (
            <>
              {number(active.demand)} {training ? tr('trained', 'प्रशिक्षित') : tr('demand', 'माँग')} ·{' '}
              {number(active.supply)} {training ? tr('certified', 'प्रमाणित') : tr('supply', 'आपूर्ति')}
            </>
          )}
        </p>
        <p>
          {tr(
            'Select a region on the map or by name below to change the comparison.',
            'तुलना बदलने के लिए मानचित्र पर या नीचे नाम से क्षेत्र चुनें।',
          )}
        </p>
        <p className="footnote">
          {tr('Illustrative boundaries', 'उदाहरण सीमाएँ')} ·{' '}
          <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
            © OpenStreetMap contributors
          </a>{' '}
          ·{' '}
          <a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noreferrer">
            ODbL
          </a>
        </p>
      </div>
    </section>
  )
}
