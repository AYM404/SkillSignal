import { useSetting, viewOptions } from './settings'
import { useState, useEffect, lazy, Suspense } from 'react'
import { years, rank, roleTerms, type Posting } from './data/publicMarket'
import { states, sectors, skillsIndia, files } from './data/snapshots'
import { places, territories } from './data/geography'
import { catalog, byName } from './data/catalog'
import { Select, SkillIcon } from './ui'
import { tr } from './language'
import { number, percent } from './data/market'
import { India } from './Evidence'
import { Personal } from './Personal'
import { Institutions } from './Institutions'
import { Cadres } from './Cadres'
import { Scores } from './Insights'
import { brief } from './brief'
import { Course } from './Route'
import type { Page } from './routing'
import './publicMarket.css'
const IndiaMap = lazy(() => import('./IndiaMap'))
const notAvailable = () => tr('Not available', 'उपलब्ध नहीं')
const jobSource = 'Jobspiq · India tech postings · 30 days to 1 Dec 2026 · CC BY 4.0'
const trainingSource = 'PMKVY · MSDE via PIB · 30 Jun 2026'
function Download({ file }: { file: keyof typeof files }) {
  return (
    <a
      className="text-btn"
      download={
        {
          nov: 'jobspiq-2026-11-01',
          dec: 'jobspiq-2026-12-01',
          state: 'pmkvy_by_state',
          sector: 'pmkvy_by_sector',
        }[file] + '.csv'
      }
      href={'data:text/csv;charset=utf-8,' + encodeURIComponent(files[file])}
    >
      {tr('Download CSV', 'CSV डाउनलोड करें')}
    </a>
  )
}
function SkillList({ rows }: { rows: Posting[] }) {
  return (
    <ol className="signal-list">
      {rows.map((s) => (
        <li key={s.name}>
          <SkillIcon name={s.name} />
          <div>
            <strong>{s.name}</strong>
            <div className="signal-track">
              <i style={{ width: (100 * s.demand) / skillsIndia[0].demand + '%' }} />
            </div>
          </div>
          <div>
            <strong>{number(s.demand)}</strong>
            <small>
              {percent(s.share)} {tr('share', 'हिस्सा')}
            </small>
          </div>
          <div>
            {s.trend == null ? notAvailable() : (s.trend > 0 ? '+' : '') + percent(s.trend)}
            <small>{tr('vs 1 Nov', '1 नव. से')}</small>
          </div>
        </li>
      ))}
    </ol>
  )
}
function Demand({ full = false }: { full?: boolean }) {
  const [sort, setSort] = useSetting<string>('rank', 'mentions', ['mentions', 'growth', 'decline'])
  const [search, setSearch] = useState(() =>
    full
      ? (skillsIndia.find((s) => s.name === new URLSearchParams(location.search).get('skill'))?.name ??
        '')
      : '',
  )
  useEffect(() => {
    const exact = skillsIndia.find((s) => s.name.toLowerCase() === search.toLowerCase())
    if (full && exact) viewOptions.set('skill', exact.name)
    return () => {
      viewOptions.delete('skill')
    }
  }, [full, search])
  const filtered = skillsIndia.filter((r) => r.name.toLowerCase().includes(search.trim().toLowerCase()))
  const rows =
    sort === 'mentions'
      ? filtered
      : filtered
          .filter((r) => r.trend !== null)
          .sort((a, b) => (sort === 'growth' ? 1 : -1) * (b.trend! - a.trend!))
  return (
    <section className="card prose signal-card">
      <div className="card-head tools">
        <h2>{tr('Tech skills in India', 'भारत में तकनीकी कौशल')}</h2>
        <Select
          label={tr('Rank by', 'क्रम')}
          value={sort}
          onChange={setSort}
          options={[
            ['mentions', tr('Most postings', 'सबसे अधिक विज्ञापन')],
            ['growth', tr('Highest change', 'सबसे अधिक बदलाव')],
            ['decline', tr('Lowest change', 'सबसे कम बदलाव')],
          ]}
        />
      </div>
      <p>{jobSource}</p>
      {full && (
        <input
          type="search"
          placeholder="Python, SQL…"
          aria-label="Search skills"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}
      {rows.length ? <SkillList rows={full ? rows : rows.slice(0, 5)} /> : <p>{notAvailable()}</p>}
      <p>
        {tr(
          'Counts are postings mentioning a skill. One posting can mention several skills. Changes compare two 30-day samples and may reflect changes in collection.',
          'एक विज्ञापन में कई कौशल हो सकते हैं। बदलाव दो 30-दिन के नमूनों की तुलना है।',
        )}
      </p>
      <div className="actions">
        {!full && (
          <a className="text-btn" href="#skills">
            {tr('Explore all skills →', 'सभी कौशल →')}
          </a>
        )}
        <Download file="dec" />
        <a className="text-btn" href="#data">
          {tr('Sources', 'स्रोत')}
        </a>
      </div>
    </section>
  )
}
function AskPublic() {
  const [text, set] = useState('')
  const [answer, show] = useState<Posting[] | null | undefined>()
  function run(q: string) {
    set(q)
    show(rank(skillsIndia, q))
  }
  return (
    <details className="card prose ask">
      <summary>{tr('Ask the market', 'बाज़ार से पूछें')}</summary>
      <p>
        {tr(
          'Ask about Indian tech postings in English or enter an exact skill name.',
          'भारतीय तकनीकी विज्ञापनों पर अंग्रेज़ी में पूछें या कौशल का नाम लिखें।',
        )}
      </p>
      <form
        className="row4"
        onSubmit={(e) => {
          e.preventDefault()
          run(text)
        }}
      >
        <input
          required
          maxLength={240}
          className="question"
          aria-label="Market question"
          placeholder="Which skills are growing fastest in India?"
          value={text}
          onChange={(e) => {
            set(e.target.value)
            show(undefined)
          }}
        />
        <button className="button primary">{tr('Run query', 'खोजें')}</button>
      </form>
      <div className="row4 examples">
        {['Fastest growing skills', 'Most in demand skills', 'Python demand', 'Declining skills'].map(
          (q) => (
            <button key={q} className="text-btn" onClick={() => run(q)}>
              {q}
            </button>
          ),
        )}
      </div>
      <div role="status" className="answers">
        {answer === null ? (
          <p>
            {notAvailable()} · State, city, other industries, supply and skill gaps need comparable local
            records. Try a suggested question.
          </p>
        ) : (
          answer && (
            <>
              <p>
                {jobSource} · {answer.length} results
              </p>
              {answer.length ? <SkillList rows={answer} /> : <p>No matching changes.</p>}
            </>
          )
        )}
      </div>
    </details>
  )
}
function Training({ regional = false }: { regional?: boolean }) {
  const [year, change] = useSetting<string>('year', '2025-26', years)
  const [group, setGroup] = useSetting<'state' | 'sector'>('dimension', 'state', ['state', 'sector'])
  const [picked, choose] = useState<string[]>(() =>
    regional && group === 'state'
      ? places.India.map(([name]) => name).filter((name) =>
          new URLSearchParams(location.search).getAll('compare').includes(name),
        )
      : [],
  )
  useEffect(() => {
    picked.forEach((name) => viewOptions.append('compare', name))
    return () => {
      viewOptions.delete('compare')
    }
  }, [picked])
  const state = group === 'state'
  const data = (state ? states : sectors).filter((r) => r.year === year)
  const rows = (state ? places.India.map(([name]) => name) : data.map((r) => r.name))
    .map((name) => {
      const obs = data.find((r) => r.name === name)
      return { name, trained: obs?.trained ?? null, certified: obs?.certified ?? null }
    })
    .sort((a, b) => (b.trained ?? -1) - (a.trained ?? -1))
  function toggle(name: string) {
    choose(picked.includes(name) ? picked.filter((p) => p !== name) : [...picked, name])
  }
  const selected = picked.length ? rows.filter((r) => picked.includes(r.name)) : rows
  return (
    <>
      <section className="card prose signal-card">
        <div className="card-head tools">
          <h2>{tr('Training in India', 'भारत में प्रशिक्षण')}</h2>
          <Select
            label={tr('Financial year', 'वित्त वर्ष')}
            options={years.map((y) => [y, y + (y === years[3] ? ' · Partial' : '')])}
            value={year}
            onChange={change}
          />
        </div>
        <p>{trainingSource}</p>
        <div className="segmented">
          {(['state', 'sector'] as const).map((g) => (
            <button
              key={g}
              aria-pressed={g === group}
              onClick={() => {
                setGroup(g)
                choose([])
              }}
            >
              {g === 'state' ? tr('States & UTs', 'राज्य और केंद्र शासित प्रदेश') : tr('Sectors', 'क्षेत्र')}
            </button>
          ))}
        </div>
        {year === years[3] && (
          <p>
            <b>Partial year · April to June 2026 only.</b>
          </p>
        )}
        {year === years[1] && (
          <p>
            The published state rows sum to 120 fewer trainees than the national total. The difference is
            unallocated.
          </p>
        )}
        <p>
          {tr(
            'Training and certification can fall in different years. State and sector tables are separate.',
            'प्रशिक्षण और प्रमाणन अलग वर्षों में हो सकते हैं। राज्य और क्षेत्र की तालिकाएँ अलग हैं।',
          )}
        </p>
        {regional && state && (
          <>
            <div className="actions">
              <button className="text-btn" onClick={() => choose([])}>
                Show all
              </button>
              {[false, true].map((ut) => (
                <button
                  key={String(ut)}
                  className="text-btn"
                  onClick={() =>
                    choose(rows.filter((r) => territories.has(r.name) === ut).map((r) => r.name))
                  }
                >
                  {ut ? '8 union territories' : 'All 28 states'}
                </button>
              ))}
            </div>
            <Suspense fallback={<p role="status">Loading map…</p>}>
              <IndiaMap
                training
                regions={rows.map((r) => ({ name: r.name, demand: r.trained, supply: r.certified }))}
                selected={picked}
                toggle={toggle}
              />
            </Suspense>
            <div className="region-picks">
              {rows.map((r) => (
                <button
                  key={r.name}
                  aria-pressed={picked.includes(r.name)}
                  onClick={() => toggle(r.name)}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </>
        )}
        <div className="train-list">
          <div>
            <b>{state ? tr('State / UT', 'राज्य') : tr('Sector', 'क्षेत्र')}</b>
            <b>{tr('Trained', 'प्रशिक्षित')}</b>
            <b>{tr('Certified', 'प्रमाणित')}</b>
          </div>
          {(regional ? selected : rows.slice(0, 5)).map((r) => (
            <div key={r.name}>
              <strong>{r.name}</strong>
              <span>{r.trained === null ? notAvailable() : number(r.trained)}</span>
              <span>{r.certified === null ? notAvailable() : number(r.certified)}</span>
            </div>
          ))}
        </div>
        <div className="actions">
          {!regional && (
            <a className="text-btn" href="#regions">
              {tr('Compare regions →', 'राज्यों की तुलना →')}
            </a>
          )}
          <Download file={group} />
        </div>
      </section>
    </>
  )
}
export function PublicSources() {
  return (
    <section className="card prose">
      <h2>{tr('Indian data coverage', 'भारतीय डेटा')}</h2>
      <p>
        <a href="https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297203" className="text-btn">
          PMKVY · PIB 2297203 ↗
        </a>{' '}
        · 10 Aug 2026 · Annexures I and II. Training and certification events for one scheme. No
        state-by-sector breakdown. Lakshadweep is absent. State rows for FY 2024–25 sum to 2,038,199
        trained against 2,038,319 published. No imputation. FY 2026–27 ends here on 30 June.
      </p>
      <p>
        <a className="text-btn" href="https://github.com/jobspiq/jobspiq-public">
          Jobspiq · Skills demand India ↗
        </a>{' '}
        ·{' '}
        <a className="text-btn" href="https://creativecommons.org/licenses/by/4.0/">
          CC BY 4.0
        </a>
        . National tech posting samples from 1 November and 1 December 2026. The change is the percentage
        difference in mentions relative to November. Missing skills are not zeros. The samples do not
        measure total vacancies or unique employees.
      </p>
      <p>
        Jobspiq · 1 Nov <Download file="nov" /> · 1 Dec <Download file="dec" />
      </p>
      <p>
        State-level skill demand, comparable supply and training seats · {notAvailable()}. Upload aligned
        monthly data for gap analysis.
      </p>
    </section>
  )
}
export function PublicMarket({ page, mode }: { page: Page; mode: string }) {
  if (page === 'regions') return <Training regional />
  if (page === 'personal')
    return (
      <>
        <p className="card prose">
          {jobSource} ·{' '}
          {tr(
            'Occupation suggestions use US O*NET technology terms. Data Engineer uses Database Architects as a proxy. Posting counts are national across roles.',
            'भूमिका के सुझाव अमेरिकी O*NET से हैं। विज्ञापन पूरे भारत के हैं।',
          )}
        </p>
        <Personal
          names={catalog.map((i) => i.name)}
          roles={[...roleTerms.keys()].sort()}
          initialRole=""
          rows={[]}
          publicSkills={skillsIndia}
        />
      </>
    )
  if (page === 'forecast')
    return (
      <>
        <section className="card prose">
          <h2>
            {tr('India skill forecast', 'भारतीय कौशल पूर्वानुमान')} · {notAvailable()}
          </h2>
          <p>
            Two comparable snapshots cannot support a monthly forecast. Import a longer series or explore
            published observations.
          </p>
          <a className="text-btn" href="#openings">
            US job openings forecast →
          </a>
        </section>
        <Cadres />
        <Scores input={[]} publicOnly />
      </>
    )
  if (page === 'institutions')
    return (
      <>
        <p className="card prose">{jobSource} · Share of overlapping skill mentions only.</p>
        <Institutions skills={skillsIndia} scope="India · Technology" quality={jobSource} />
      </>
    )
  if (page === 'recommendations')
    return (
      <section className="card prose learning">
        <h2>{tr('Learning resources', 'सीखने के संसाधन')}</h2>
        <p>
          {jobSource} · Skill gap and seat scenarios · {notAvailable()}
        </p>
        <a href="#personal" className="text-btn">
          {tr('Build my learning plan →', 'मेरी योजना →')}
        </a>
        {skillsIndia
          .filter((s) => byName.has(s.name))
          .map((s) => (
            <details key={s.name}>
              <summary>
                {s.name} · {number(s.demand)} postings
              </summary>
              <Course name={s.name} />
            </details>
          ))}
      </section>
    )
  if (page === 'skills')
    return (
      <>
        <AskPublic />
        <Demand full />
      </>
    )
  const latest = sectors.filter((r) => r.year === '2025-26')
  const metrics = [
    [tr('Trained', 'प्रशिक्षित'), number(latest.reduce((a, r) => a + r.trained, 0)), 'PMKVY · FY 2025–26'],
    [
      tr('Certified', 'प्रमाणित'),
      number(latest.reduce((a, r) => a + r.certified, 0)),
      'PMKVY · FY 2025–26',
    ],
    [
      tr('Top tech skill', 'शीर्ष तकनीकी कौशल'),
      skillsIndia[0].name,
      number(skillsIndia[0].demand) + ' postings · Jobspiq',
    ],
    [
      tr('State skill gap', 'राज्य कौशल अंतर'),
      notAvailable(),
      tr('No comparable series', 'तुलनीय डेटा नहीं'),
    ],
  ]
  return (
    <>
      <div className="signal-metrics">
        {metrics.map(([label, value, note]) => (
          <section className="card" key={label}>
            <h2>{label}</h2>
            <strong>{value}</strong>
            <span>{note}</span>
          </section>
        ))}
      </div>
      <AskPublic />
      {mode !== 'Student' && (
        <section className="card prose">
          <h2>{mode === 'College' ? 'Which modules need attention?' : 'Training policy'}</h2>
          <a className="text-btn" href={mode === 'College' ? '#institutions' : '#regions'}>
            {mode === 'College' ? 'Compare a cohort' : 'Compare training by state'} →
          </a>{' '}
          <button
            className="button"
            onClick={() =>
              brief(
                'India · Evidence brief',
                trainingSource,
                [
                  ...metrics.map(([k, v, n]) => k + ' · ' + v + ' · ' + n),
                  ...skillsIndia.slice(0, 5).map((s) => s.name + ' · ' + s.demand + ' postings'),
                  'No state skill gap can be inferred.',
                ],
                jobSource,
              )
            }
          >
            Policy brief PDF
          </button>
        </section>
      )}
      <div className="signal-grid">
        <Demand />
        <Training />
      </div>
      <India />
    </>
  )
}
