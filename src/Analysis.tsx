import { Cadres } from './Cadres'
import { Scores } from './Insights'
import { chooseModel } from './data/market'
import { useSetting } from './settings'
import { lazy, Suspense } from 'react'
import { territories, places } from './data/geography'
const IndiaMap = lazy(() => import('./IndiaMap'))
import { seasonalReady } from './data/market'
import { tr, t } from './language'

import { ArrowRight, Check, Search, X } from 'lucide-react'
import { Legend, Spark, TrendChart } from './charts'
import { byTrend, forecast, gap, monthLabel, number, type Period, type Summary } from './data/market'
import { RegionalTable } from './Overview'
import { Delta, Empty, Select, SkillIcon, Tip } from './ui'

type Picker = { value: string; onChange: (v: string) => void }
export function Explorer({
  provenance,
  skills,
  value,
  onChange,
  openForecast,
}: Picker & { provenance: string; skills: Summary[]; openForecast: (name: string) => void }) {
  const [sort, setSort] = useSetting<string>('sort', 'growth', ['growth', 'demand', 'supply', 'gap'])
  const sorted = [...skills].sort((a, b) =>
    sort === 'growth'
      ? byTrend(a, b)
      : sort === 'gap'
        ? gap(b) - gap(a)
        : sort === 'supply'
          ? b.supply - a.supply
          : b.demand - a.demand,
  )
  return (
    <section className="card table-card">
      <div className="card-head tools">
        <span className="badge">{provenance}</span>
        <div className="search">
          <Search size={16} />
          <input
            type="search"
            placeholder={tr('Search skills or roles…', 'कौशल या भूमिका खोजें…')}
            aria-label={tr('Search skills or roles', 'कौशल या भूमिका खोजें')}
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {value && (
            <button
              className="icon-btn"
              aria-label={tr('Clear search', 'खोज हटाएँ')}
              onClick={() => onChange('')}
            >
              <X size={15} />
            </button>
          )}
        </div>
        <Select
          label="Sort skills by"
          value={sort}
          options={[
            ['growth', 'Highest growth'],
            ['demand', 'Highest demand'],
            ['supply', 'Highest supply'],
            ['gap', 'Largest gap'],
          ]}
          onChange={setSort}
        />
      </div>
      {!sorted.length ? (
        <Empty title={tr('No matching skills', 'कोई कौशल नहीं मिला')}>
          {tr('Check the spelling or clear your search.', 'वर्तनी जाँचें या खोज हटाएँ।')}
        </Empty>
      ) : (
        <div className="scroll">
          <table className="skills-table">
            <thead>
              <tr>
                <th>{t('Skill')}</th>
                <th>{t('Demand')}</th>
                <th>{t('Supply')}</th>
                <th>{t('Skill gap')}</th>
                <th>
                  {t('Growth')}{' '}
                  <Tip
                    text={tr(
                      'Change in demand over the available months.',
                      'उपलब्ध महीनों में माँग का बदलाव।',
                    )}
                  />
                </th>
                <th>{t('Related roles')}</th>
                <th>{t('Outlook')}</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((s) => (
                <tr key={s.name}>
                  <td>
                    <div className="skill-name">
                      <SkillIcon name={s.name} />
                      <div>
                        {s.name}
                        <small>{monthLabel(s.month)}</small>
                      </div>
                    </div>
                  </td>
                  <td data-label={t('Demand')}>{number(s.demand)}</td>
                  <td data-label={t('Supply')}>{number(s.supply)}</td>
                  <td data-label={t('Skill gap')}>{number(gap(s))}</td>
                  <td data-label={t('Growth')}>
                    <div className="trend">
                      <Spark
                        color={(s.trend ?? 0) < 0 ? 'var(--red)' : 'var(--green)'}
                        values={s.history.map((p) => p.demand)}
                      />
                      <Delta value={s.trend} />
                    </div>
                  </td>
                  <td data-label={t('Related roles')} className="roles">
                    {s.roles.join(', ')}
                  </td>
                  <td>
                    <button
                      className="text-btn"
                      aria-label={tr('Forecast for ', 'पूर्वानुमान ') + s.name}
                      onClick={() => openForecast(s.name)}
                    >
                      {t('Forecast')} <ArrowRight size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export function Projections({
  publicOnly,
  training,
  skills,
  history,
  value,
  onChange,
}: Picker & { publicOnly: boolean; training: Period[]; skills: Summary[]; history: Period[] }) {
  const [span, setSpan] = useSetting('horizon', '6', ['6', '12'] as const)
  const horizon = span === '6' ? 6 : 12
  const [train, setTrain] = useSetting('train', 'on', ['on', 'off'] as const)
  const auto = train === 'on'
  const input = auto && seasonalReady(training) ? training : history
  const seasonal = seasonalReady(input)
  const method = chooseModel(input)
  const future = forecast(input, horizon)
  const latest = history.at(-1)!
  const end = future.at(-1)
  return (
    <>
      <section className="card feed-link row4">
        <strong>{tr('Forecast with published data', 'प्रकाशित डेटा पर पूर्वानुमान')}</strong>
        <a className="text-btn" href="#openings">
          {tr('U.S. job openings · BLS API', 'अमेरिकी रिक्तियाँ · BLS API')} <ArrowRight size={16} />
        </a>
      </section>
      <section className="card forecast">
        <div className="card-head tools">
          <Select
            label="Skill to forecast"
            value={value}
            onChange={onChange}
            options={[['', 'All skills'], ...skills.map<[string, string]>((s) => [s.name, s.name])]}
          />
          <div className="segmented">
            {([6, 12] as const).map((m) => (
              <button key={m} aria-pressed={horizon === m} onClick={() => setSpan(m === 6 ? '6' : '12')}>
                {m} {tr('months', 'महीने')}
              </button>
            ))}
          </div>
        </div>
        <label className="auto-model">
          <input
            type="checkbox"
            checked={auto}
            onChange={(e) => setTrain(e.target.checked ? 'on' : 'off')}
          />{' '}
          {tr(
            'Use up to 36 months for seasonal training when available',
            'यदि उपलब्ध हो तो 36 महीने तक का मौसमी प्रशिक्षण लें',
          )}
        </label>
        {end ? (
          <>
            <div className="forecast-summary">
              <div>
                {tr('Demand in', 'माँग')} {monthLabel(latest.month)}
                <strong>{number(latest.demand)}</strong>
              </div>
              <div>
                {tr('Forecast for', 'पूर्वानुमान')} {monthLabel(end.month)}
                <strong>{number(end.demand)}</strong>
              </div>
              <div>
                {tr('Approx. 95% range', 'अनुमानित 95% सीमा')}
                <Tip
                  text={tr(
                    'Seasonal models use an illustrative error band. Linear models estimate mean trend uncertainty. See methodology.',
                    'मौसमी सीमा केवल उदाहरण है। रेखीय मॉडल औसत रुझान की अनिश्चितता बताता है। कार्यविधि देखें।',
                  )}
                />
                <strong>
                  {number(end.low)} – {number(end.high)}
                </strong>
              </div>
            </div>
            <div className="method-strip">
              <b>{method}</b> · {input.length} {tr('months · heuristic range', 'महीने · अनुमानित सीमा')}
            </div>
            <Legend future />
            <TrendChart
              points={[...history.map(({ month, demand }) => ({ month, demand })), ...future]}
            />
            <p className="footnote">
              {method === 'Damped trend'
                ? tr('Damped trend', 'मंद प्रवृत्ति')
                : seasonal
                  ? tr('Additive Holt-Winters · 12-month seasonality', 'होल्ट-विंटर्स · 12 महीने का चक्र')
                  : tr(
                      'Linear trend · insufficient seasonal coverage or shorter window',
                      'रेखीय रुझान · मौसमी आँकड़े अपर्याप्त',
                    )}{' '}
              · {input.length}{' '}
              {tr(
                'training months. Illustrative only. Actual outcomes may fall outside this band.',
                'महीने के प्रशिक्षण पर आधारित। वास्तविक परिणाम इस सीमा से बाहर हो सकते हैं।',
              )}
            </p>
          </>
        ) : (
          <Empty title={tr('More history needed', 'और आँकड़े चाहिए')}>
            {tr(
              'Select at least three months with recorded demand for this skill.',
              'इस कौशल की दर्ज माँग के कम से कम तीन महीने चुनें।',
            )}
          </Empty>
        )}
      </section>
      <Cadres />
      <Scores input={input} publicOnly={publicOnly} />
      {end && (
        <section className="card table-card">
          <div className="card-head">
            <h2>{tr('Monthly projections', 'मासिक अनुमान')}</h2>
            <span className="badge">{tr('Illustrative', 'उदाहरण')}</span>
          </div>
          <div className="scroll">
            <table className="projection-table">
              <thead>
                <tr>
                  <th>{t('Month')}</th>
                  <th>{t('Demand forecast')}</th>
                  <th>{t('Lower bound')}</th>
                  <th>{t('Upper bound')}</th>
                </tr>
              </thead>
              <tbody>
                {future.map((p) => (
                  <tr key={p.month}>
                    <td>{monthLabel(p.month)}</td>
                    <td data-label={t('Forecast')}>{number(p.demand)}</td>
                    <td data-label={t('Lower bound')}>{number(p.low)}</td>
                    <td data-label={t('Upper bound')}>{number(p.high)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

export function Regions({
  country,
  regions,
  selected,
  setSelected,
  showAll,
  single,
}: {
  country: string
  regions: Summary[]
  selected: string[]
  setSelected: (v: string[]) => void
  showAll: () => void
  single: boolean
}) {
  const chosen = selected.length ? regions.filter((r) => selected.includes(r.name)) : regions
  const full =
    country === 'India' &&
    regions.length === 36 &&
    places.India.every(([name]) => regions.some((r) => r.name === name))
  const toggle = (name: string) =>
    setSelected(selected.includes(name) ? selected.filter((v) => v !== name) : [...selected, name])
  const group = (ut: boolean) =>
    setSelected(regions.filter((r) => territories.has(r.name) === ut).map((r) => r.name))
  return (
    <>
      {country === 'India' && (
        <Suspense fallback={<p role="status">{tr('Loading map…', 'मानचित्र लोड हो रहा है…')}</p>}>
          <IndiaMap {...{ regions, selected, toggle }} />
        </Suspense>
      )}
      <section className="card pick-card">
        <div className="card-head">
          <h2>{t('Compare regions')}</h2>
          {(selected.length > 0 || single) && (
            <button className="text-btn" onClick={showAll}>
              {t('Show all')}
            </button>
          )}
        </div>
        <div className="row4 region-groups">
          <span role="status">
            {tr('Comparing', 'तुलना')} {chosen.length} / {regions.length}
          </span>
          {full && (
            <>
              <button className="text-btn" onClick={() => group(false)}>
                {tr('All 28 states', 'सभी 28 राज्य')}
              </button>
              <button className="text-btn" onClick={() => group(true)}>
                {tr('8 union territories', '8 केंद्र शासित प्रदेश')}
              </button>
            </>
          )}
        </div>
        {single ? (
          <p>
            {tr(
              'Choose “Show all” to compare this region with others.',
              'अन्य क्षेत्रों से तुलना के लिए “सभी दिखाएँ” चुनें।',
            )}
          </p>
        ) : (
          <div className="picks region-picks">
            {[...regions]
              .sort((a, b) => a.name.localeCompare(b.name))
              .map((r) => {
                const active = selected.includes(r.name)
                return (
                  <button
                    className="button"
                    key={r.name}
                    aria-pressed={active}
                    onClick={() => toggle(r.name)}
                  >
                    {active && <Check size={14} />}
                    {r.name}
                  </button>
                )
              })}
          </div>
        )}
      </section>

      <RegionalTable regions={chosen} />
    </>
  )
}
