import { Openings } from './Openings'
import { Actions, Heat } from './Actions'
import { Ask } from './Insights'
import { India, Register, Cards } from './Evidence'
import { Tour } from './Tour'
import { Modal } from './ui'
import { Institutions } from './Institutions'
import { GraduationCap, FileDown } from 'lucide-react'
import { viewOptions } from './settings'
import { saveReport } from './report'
import { Personal, Planner } from './Personal'
import { World } from './World'
import { tr, t } from './language'
import { Globe2, Languages, Sun, Moon, Share2, ScanText } from 'lucide-react'
import logo from '../public/signal.svg?raw'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  Compass,
  Download,
  LayoutDashboard,
  Lightbulb,
  Map,
  MapPin,
  Menu,
  Play,
  RotateCcw,
  TrendingUp,
  Upload,
  X,
} from 'lucide-react'
import { compactDemo, places } from './data/demo'
import {
  defaults,
  seasonalReady,
  monthLabel,
  selectRows,
  series,
  summaries,
  unique,
  type Filters,
  type RecordRow,
} from './data/market'
import { download } from './data/csv'
import { Empty, Select } from './ui'
import { Overview } from './Overview'
import { Explorer, Projections, Regions } from './Analysis'
import { Recommendations } from './Recommendations'
import { Guide, Methodology, UploadDialog } from './Data'

const shared = new URLSearchParams(location.search)
const startCountry = Object.hasOwn(places, shared.get('country') ?? '')
  ? shared.get('country')!
  : 'India'
const demo = compactDemo(startCountry)
const initial = { ...defaults }
for (const key of ['region', 'city', 'industry', 'occupation'] as const) {
  const value = shared.get(key)
  if (value && demo.some((r) => r[key] === value && (key !== 'city' || r.region === initial.region)))
    initial[key] = value
}
if (['3', '6', '12', '36'].includes(shared.get('months') ?? ''))
  initial.months = Number(shared.get('months'))

const pages = {
  overview: [
    'Overview',
    LayoutDashboard,
    'Market overview',
    'Track skill demand, talent supply, and emerging gaps across India.',
  ],
  personal: [
    'My Skills',
    ScanText,
    'My Skills',
    'Compare skills privately with your selected market or a job description.',
  ],
  skills: [
    'Skill explorer',
    Compass,
    'Skill explorer',
    'Compare monthly skill counts, demand growth, and related roles.',
  ],
  forecast: [
    'Forecast',
    TrendingUp,
    'Demand forecast',
    'Explore illustrative demand projections and their confidence ranges.',
  ],
  regions: [
    'Regions',
    Map,
    'Regional comparison',
    'Compare the latest demand, supply, and skill gaps by region.',
  ],
  recommendations: [
    'Recommendations',
    Lightbulb,
    'Recommendations',
    'Explore learning paths based on the largest skill shortages.',
  ],
  institutions: [
    'Institutions',
    GraduationCap,
    'Institution dashboard',
    'Compare aggregate student skill counts with local demand.',
  ],
  openings: [
    'Job openings',
    BriefcaseBusiness,
    'Job openings forecast',
    'Explore the latest published U.S. job openings and a 6 or 12-month outlook.',
  ],
  world: [
    'Global data',
    Globe2,
    'Global data',
    'Published indicators and occupational references, separate from demo skill counts.',
  ],
  data: [
    'Data & methodology',
    BookOpen,
    'Data & methodology',
    'Understand the sources, calculations, and limits of SkillSignal.',
  ],
} as const
type Page = keyof typeof pages
const keys = Object.keys(pages) as Page[]
const route = () => keys.find((k) => location.hash === '#' + k) ?? 'overview'

function Sidebar({
  page,
  close,
  help,
  mode,
}: {
  mode: string
  page: Page
  close: () => void
  help: () => void
}) {
  function link(key: Page) {
    const [name, Icon] = pages[key]
    return (
      <a key={key} href={'#' + key} aria-current={key === page ? 'page' : undefined} onClick={close}>
        <Icon size={18} />
        {t(name)}
      </a>
    )
  }
  return (
    <aside>
      <div className="brand">
        <a href="#overview" onClick={close}>
          <img src={'data:image/svg+xml,' + encodeURIComponent(logo)} alt="" />
          SkillSignal
        </a>
        <button className="icon-btn mobile" onClick={close} aria-label={tr('Close menu', 'मेन्यू बंद करें')}>
          <X size={19} />
        </button>
      </div>
      <nav aria-label={tr('Main', 'मुख्य')}>
        <h2>{tr('Analytics', 'विश्लेषण')}</h2>
        {(mode === 'Student'
          ? keys.slice(0, 6)
          : mode === 'College'
            ? ['overview', 'institutions', 'skills', 'recommendations', 'forecast', 'regions']
            : ['overview', 'regions', 'forecast', 'recommendations', 'institutions', 'skills']
        ).map((k) => link(k as Page))}
        <h2>{tr('Resources', 'संसाधन')}</h2>
        {link(mode === 'Student' ? 'institutions' : 'personal')}
        {link('openings')}
        {link('world')}
        {link('data')}
        <button onClick={help}>
          <CircleHelp size={18} />
          {tr('Quick guide', 'त्वरित मार्गदर्शिका')}
        </button>
      </nav>
      <div className="side-bottom">
        <svg className="wave" viewBox="0 0 230 90" aria-hidden="true">
          {Array.from({ length: 12 }, (_, i) => (
            <path
              key={i}
              d={
                'M-10 ' +
                (36 + i * 4) +
                ' C70 ' +
                (5 + i * 6) +
                ', 115 ' +
                (116 - i * 3) +
                ', 248 ' +
                (2 + i * 5)
              }
            />
          ))}
        </svg>
        <strong>SIH 2026</strong>
        <span>{tr('Problem statement', 'समस्या विवरण')} SIH26246</span>
      </div>
    </aside>
  )
}

function FilterBar({
  personal,
  country,
  countries,
  changeCountry,
  data,
  filters,
  update,
}: {
  country: string
  personal: boolean
  countries: string[]
  changeCountry: (v: string) => void
  data: RecordRow[]
  filters: Filters
  update: (next: Filters) => void
}) {
  const values = useMemo(
    () => ({
      region: unique(data, 'region'),
      industry: unique(data, 'industry'),
      occupation: unique(data, 'occupation'),
    }),
    [data],
  )
  return (
    <section aria-label={tr('Market filters', 'बाज़ार फ़िल्टर')} className="filters">
      {countries.length > 0 && (
        <Select
          icon={Globe2}
          label="Country"
          value={country}
          options={countries.map((v) => [v, v])}
          onChange={changeCountry}
        />
      )}
      {filters.region && data.some((r) => r.city) && (
        <Select
          className="city"
          label="City"
          value={filters.city ?? ''}
          options={[
            ['', 'All cities'],
            ...Array.from(
              new Set(data.filter((r) => r.region === filters.region).map((r) => r.city!)),
            ).map<[string, string]>((v) => [v, v]),
          ]}
          onChange={(v) => update({ ...filters, city: v })}
        />
      )}

      {(['region', 'industry', 'occupation'] as const)
        .filter((k) => !personal || k !== 'occupation')
        .map((key, i) => (
          <Select
            key={key}
            label={['Region', 'Industry', 'Occupation'][i]}
            icon={[MapPin, Building2, BriefcaseBusiness][i]}
            value={filters[key]}
            options={[
              ['', ['All regions', 'All industries', 'All occupations'][i]],
              ...values[key].map<[string, string]>((v) => [v, v]),
            ]}
            onChange={(v) => update({ ...filters, [key]: v, ...(key === 'region' ? { city: '' } : {}) })}
          />
        ))}
      <Select
        label="Time range"
        icon={CalendarDays}
        value={String(filters.months)}
        options={['36', '12', '6', '3'].map((v) => [v, 'Last ' + v + ' months'])}
        onChange={(v) => update({ ...filters, months: Number(v) })}
      />
      {JSON.stringify(filters) !== JSON.stringify(defaults) && (
        <button className="text-btn muted" onClick={() => update(defaults)}>
          <RotateCcw size={14} />
          {tr('Reset', 'रीसेट')}
        </button>
      )}
    </section>
  )
}

export function App() {
  const [page, setPage] = useState(route)

  const [modal, setModal] = useState<'upload' | 'help' | 'tour' | 'source' | null>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const [uploaded, setData] = useState<RecordRow[] | null>(null)
  const [country, chooseCountry] = useState(startCountry)
  const isDemo = !uploaded
  const countries = uploaded
    ? [...new Set(uploaded.map((r) => r.country).filter((v): v is string => !!v))]
    : Object.keys(places)
  const data = useMemo(
    () =>
      uploaded
        ? uploaded.filter((r) => !r.country || r.country === country)
        : country === startCountry
          ? demo
          : compactDemo(country),
    [uploaded, country],
  )
  const [dark, setDark] = useState(false)
  const [mode, setMode] = useState(
    ['College', 'Policymaker'].includes(shared.get('mode') ?? '') ? shared.get('mode')! : 'Student',
  )
  const langs = ['en', 'hi', 'ta', 'te', 'mr', 'bn']
  const [language, setLanguage] = useState(
    langs.includes(shared.get('lang') ?? '') ? shared.get('lang')! : 'en',
  )
  const hi = language === 'hi'
  const [copied, setCopied] = useState('')
  document.documentElement.lang = language
  document.documentElement.dataset.locale =
    page === 'openings' && !hi
      ? 'en-US'
      : hi
        ? 'hi-IN'
        : ((
            {
              India: 'en-IN',
              Germany: 'de-DE',
              Brazil: 'pt-BR',
              Canada: 'en-CA',
              'United Kingdom': 'en-GB',
              Japan: 'ja-JP',
              Kenya: 'en-KE',
              Australia: 'en-AU',
            } as Record<string, string>
          )[country] ?? 'en-US')
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'

  const [filters, setFilters] = useState(initial)
  const [query, setQuery] = useState(shared.get('search')?.slice(0, 100) ?? '')
  const [skill, setSkill] = useState(() =>
    shared.has('skill') && selectRows(demo, initial).some((r) => r.skill === shared.get('skill'))
      ? shared.get('skill')!
      : '',
  )
  const [selected, setSelection] = useState<string[] | null>(
    shared.has('compare')
      ? shared.getAll('compare').filter((name) => demo.some((r) => r.region === name))
      : null,
  )
  const rows = useMemo(() => selectRows(data, filters), [data, filters])
  const personalRows = useMemo(
    () =>
      page === 'personal' && filters.occupation
        ? selectRows(data, { ...filters, occupation: '' })
        : rows,
    [data, filters, page, rows],
  )
  const skills = useMemo(() => summaries(rows, 'skill'), [rows])
  const regions = useMemo(() => summaries(rows, 'region'), [rows])
  const selection =
    selected?.filter((name) => regions.some((r) => r.name === name)) ??
    regions.slice(0, 3).map((r) => r.name)
  const capacity = new globalThis.Map<string, number>()
  if (page === 'recommendations' || page === 'overview') {
    const latest = new globalThis.Map(skills.map((s) => [s.name, s.month] as const))
    for (const r of rows)
      if (r.capacity !== undefined && latest.get(r.skill) === r.month)
        capacity.set(r.skill, (capacity.get(r.skill) ?? 0) + r.capacity)
  }
  const search = query.trim().toLowerCase()
  const matches = skills.filter((s) =>
    [s.name, ...s.roles].some((v) => v.toLowerCase().includes(search)),
  )
  const matchedNames = new Set(matches.map((s) => s.name))
  const visible =
    page === 'data'
      ? data
      : page === 'skills'
        ? rows.filter((r) => matchedNames.has(r.skill))
        : page === 'forecast' && skill
          ? rows.filter((r) => r.skill === skill)
          : page === 'regions' && selection.length
            ? rows.filter((r) => selection.includes(r.region))
            : rows
  const history = series(visible)
  const [name, , title, subtitle] = pages[page]
  const published = page === 'world' || page === 'openings'
  const publicView =
    isDemo && page !== 'personal' && !published && page !== 'data' && page !== 'institutions'
  async function share() {
    const url = new URL(location.href)
    url.search = ''
    if (mode !== 'Student') url.searchParams.set('mode', mode)
    if (language !== 'en') url.searchParams.set('lang', language)
    for (const [key, v] of Object.entries({ country, ...filters }))
      if (v) url.searchParams.set(key, String(v))
    if (page === 'forecast' && skill) url.searchParams.set('skill', skill)
    if (page === 'regions') {
      if (!selection.length) url.searchParams.set('compare', '')
      selection.forEach((v) => url.searchParams.append('compare', v))
    }
    if (page === 'skills' && query && skills.some((s) => [s.name, ...s.roles].includes(query)))
      url.searchParams.set('search', query)
    viewOptions.forEach((v, k) => url.searchParams.set(k, v))
    try {
      await navigator.clipboard.writeText(url.href)
      setCopied(tr('Filters copied', 'फ़िल्टर कॉपी हुए'))
      setTimeout(() => setCopied(''), 2500)
    } catch {
      window.prompt(tr('Copy these market filters', 'ये फ़िल्टर कॉपी करें'), url.href)
    }
  }
  useEffect(() => {
    const erase = () => {
      setData(null)
      setQuery('')
      setSkill('')
      setSelection(null)
      setFilters(defaults)
      chooseCountry('India')
    }
    window.addEventListener('pagehide', erase)
    return () => window.removeEventListener('pagehide', erase)
  }, [])

  const close = () => setModal(null)

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        e.ctrlKey ||
        e.altKey ||
        e.metaKey ||
        document.querySelector('dialog[open]') ||
        (e.target as HTMLElement).closest('input,textarea,select,[contenteditable]')
      )
        return
      if (e.key === '?') setModal('help')
      if (e.key === '/' && page === 'skills') {
        e.preventDefault()
        document.querySelector<HTMLInputElement>('input[type=search]')?.focus()
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [page])
  useEffect(() => {
    const onRoute = () => {
      setPage(route())
      window.scrollTo(0, 0)
      document.getElementById('content')?.focus({ preventScroll: true })
    }
    window.addEventListener('hashchange', onRoute)
    return () => window.removeEventListener('hashchange', onRoute)
  }, [])
  useEffect(() => {
    document.title = name + ' · SkillSignal'
  }, [name])
  function update(next: Filters) {
    setFilters(next)
    setSelection(null)
    if (next === defaults) setQuery('')
    if (skill && (next === defaults || !selectRows(data, next).some((r) => r.skill === skill)))
      setSkill('')
  }
  function apply(records: RecordRow[] | null) {
    setData(records)
    chooseCountry(records?.[0].country ?? (records ? '' : 'India'))
    update(defaults)
    close()
    location.hash = 'overview'
  }
  const showHelp = () => {
    drawer.current?.close()
    setModal('help')
  }
  const latest = history.at(-1)?.month ?? unique(data, 'month').at(-1)!
  const provenance = isDemo
    ? tr('Illustrative demo', 'उदाहरण डेटा')
    : tr('Imported data · unverified', 'आयातित डेटा · असत्यापित')
  const quality = [
    isDemo ? provenance : tr('Local table · unverified', 'स्थानीय तालिका · असत्यापित'),
    monthLabel(latest),
    history.length + '/' + filters.months + tr(' months', ' महीने'),
    tr('Confidence unverified', 'विश्वसनीयता असत्यापित'),
  ].join(' · ')
  const scope = [
    country,
    filters.region,
    filters.city,
    filters.industry,
    filters.occupation,
    filters.months + ' ' + tr('months', 'महीने'),
  ]
    .filter(Boolean)
    .join(' · ')
  function report() {
    const scope = [
      country,
      filters.region || t('All regions'),
      filters.city,
      filters.industry || t('All industries'),
      filters.occupation || t('All occupations'),
      filters.months + tr(' months', ' महीने'),
    ]
      .filter(Boolean)
      .join(' · ')
    const settings = [
      page === 'skills' && skills.some((s) => [s.name, ...s.roles].includes(query)) ? query : '',
      page === 'forecast' ? skill : '',
      page === 'regions' ? selection.join(', ') : '',
      ...viewOptions.values(),
    ]
      .filter(Boolean)
      .join(' · ')
    const input =
      page === 'forecast' && viewOptions.get('train') !== 'off'
        ? series(selectRows(data, { ...filters, months: 36 }).filter((r) => !skill || r.skill === skill))
        : history
    saveReport(
      t(title),
      scope,
      quality,
      history,
      summaries(visible, 'skill'),
      seasonalReady(input) ? input : history,
      viewOptions.get('horizon') === '12' ? 12 : 6,
      settings,
    )
  }
  return (
    <div className="app flow">
      <a
        href="#content"
        className="skip"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('content')?.focus()
        }}
      >
        Skip to content
      </a>

      <dialog
        className="drawer"
        aria-label={tr('Navigation', 'नेविगेशन')}
        ref={drawer}
        onClick={(e) => {
          if (e.currentTarget === e.target) drawer.current?.close()
        }}
      >
        <Sidebar mode={mode} page={page} close={() => drawer.current?.close()} help={showHelp} />
      </dialog>
      <div className="workspace">
        <div className={'mast ' + (page === 'overview' ? 'home' : 'compact-mast')}>
          <header>
            <a className="wordmark" href="#overview">
              <img src={'data:image/svg+xml,' + encodeURIComponent(logo)} alt="" />
              SkillSignal
            </a>
            <nav className="topnav" aria-label={tr('Main navigation', 'मुख्य मेन्यू')}>
              {(mode === 'Student'
                ? ['overview', 'personal', 'skills', 'forecast', 'regions']
                : mode === 'College'
                  ? ['overview', 'institutions', 'skills', 'forecast', 'regions']
                  : ['overview', 'regions', 'forecast', 'recommendations', 'institutions']
              ).map((k) => (
                <a href={'#' + k} key={k} aria-current={k === page ? 'page' : undefined}>
                  {t(pages[k as Page][0])}
                </a>
              ))}
            </nav>
            <button
              className="all-pages"
              aria-label={tr('Open menu', 'मेन्यू खोलें')}
              onClick={() => drawer.current?.showModal()}
            >
              <span>{tr('More', 'अन्य')}</span>
              <Menu size={17} />
            </button>
            <div className="actions top-actions">
              <button
                aria-label="Switch language"
                title="हिन्दी / English"
                className="icon-btn"
                onClick={() => setLanguage(hi ? 'en' : 'hi')}
              >
                <Languages size={17} />
              </button>
              <button
                aria-label={tr('Toggle dark mode', 'डार्क मोड बदलें')}
                className="icon-btn"
                onClick={() => setDark(!dark)}
              >
                {dark ? <Sun size={17} /> : <Moon size={17} />}
              </button>
              {page !== 'personal' && !published && (
                <>
                  <span className="divider" />
                  <button
                    className="button"
                    aria-label={tr('Import data', 'डेटा आयात')}
                    title={tr('Import data', 'डेटा आयात')}
                    onClick={() => setModal('upload')}
                  >
                    <Upload size={15} />
                    <span>{tr('Import data', 'डेटा आयात')}</span>
                  </button>
                </>
              )}
            </div>
          </header>
          <div className="page-heading">
            <div>
              <h1 id="view-title">{t(title)}</h1>
              <p>
                {tr(
                  page === 'overview'
                    ? 'Explore skill demand, talent supply and emerging gaps' +
                        (country ? ' in ' + country : '') +
                        '.'
                    : subtitle,
                  {
                    overview: 'चुने हुए बाज़ार में कौशल की माँग और आपूर्ति देखें।',
                    personal: 'स्थानीय बाज़ार या नौकरी से अपने कौशल की निजी तुलना करें।',
                    skills: 'कौशल, माँग और संबंधित भूमिकाएँ खोजें।',
                    forecast: 'आने वाले महीनों की अनुमानित माँग देखें।',
                    regions: 'क्षेत्रीय माँग और आपूर्ति की तुलना करें।',
                    recommendations: 'कौशल अंतर के अनुसार सीखने के रास्ते देखें।',
                    institutions: 'सामूहिक कौशल गिनती की तुलना क्षेत्रीय माँग से करें।',
                    openings: 'अमेरिका की रिक्तियाँ और आगामी 6 या 12 महीनों का पूर्वानुमान।',
                    world: 'प्रकाशित वैश्विक आँकड़े देखें।',
                    data: 'स्रोत, गणना और सीमाएँ समझें।',
                  }[page],
                )}
              </p>
            </div>

            <div className="hero-ctas">
              {page === 'overview' && isDemo && mode === 'Student' && (
                <button className="tour-trigger" onClick={() => setModal('tour')}>
                  <Play size={15} fill="currentColor" />
                  {tr('Start 60-second demo', '60 सेकंड का डेमो')}
                </button>
              )}{' '}
              {page === 'overview' && (
                <a
                  className="path-link"
                  href={
                    mode === 'Student'
                      ? '#personal'
                      : mode === 'College'
                        ? '#institutions'
                        : '#recommendations'
                  }
                >
                  {mode === 'Student'
                    ? tr('Plan my next step', 'अगला कदम')
                    : mode === 'College'
                      ? t('Institutions')
                      : t('Recommendations')}
                  <ChevronRight size={16} />
                </a>
              )}
            </div>
          </div>
        </div>
        <main aria-labelledby="view-title" id="content" tabIndex={-1}>
          <div className="row4 modes">
            <Select
              label="Audience"
              value={mode}
              options={['Student', 'College', 'Policymaker'].map((m) => [m, t(m)])}
              onChange={setMode}
            />
            <Select
              label="Language"
              value={language}
              options={langs.map((l, i) => [
                l,
                ['English', 'हिन्दी', 'தமிழ்', 'తెలుగు', 'मराठी', 'বাংলা'][i],
              ])}
              onChange={setLanguage}
            />

            <button
              className={'badge source-chip' + (published ? ' public' : '')}
              onClick={() => setModal('source')}
            >
              <i />
              {published
                ? tr('Public snapshot', 'सार्वजनिक डेटा')
                : isDemo
                  ? t('Demo data')
                  : tr('Your data', 'आपका डेटा')}
            </button>

            {!published && (
              <span className="updated">
                {publicView && location.protocol !== 'file:' && (
                  <button
                    className="icon-btn"
                    aria-label={tr('Copy market filters', 'फ़िल्टर कॉपी करें')}
                    title={tr('Copy demo filters and exact skill or role', 'डेमो फ़िल्टर और खोज कॉपी करें')}
                    onClick={share}
                  >
                    <Share2 size={15} />
                  </button>
                )}
                {page !== 'personal' && page !== 'institutions' && page !== 'data' && (
                  <button
                    className="icon-btn"
                    aria-label={tr('Download PDF report', 'PDF रिपोर्ट डाउनलोड करें')}
                    title={tr('Download PDF report', 'PDF रिपोर्ट डाउनलोड करें')}
                    disabled={!history.length}
                    onClick={report}
                  >
                    <FileDown size={16} />
                  </button>
                )}
                {copied && <span role="status">{copied}</span>}
                <span className="quality-tip">{monthLabel(latest)}</span>
              </span>
            )}

            {page !== 'personal' && !published && (
              <>
                {' '}
                <button
                  className="button primary"
                  aria-label={tr(t('Export CSV'), 'CSV निर्यात')}
                  title={tr('Export matching monthly records', 'चयनित मासिक रिकॉर्ड डाउनलोड करें')}
                  disabled={!visible.length}
                  onClick={() => download(visible, isDemo ? 'skillsignal-demo' : 'skillsignal-filtered')}
                >
                  <Download size={15} />
                  <span>{tr('Export CSV', 'CSV निर्यात')}</span>
                </button>
              </>
            )}
          </div>
          {(page === 'skills' || page === 'overview') && (
            <Ask
              provenance={provenance}
              key={country + JSON.stringify(filters) + isDemo}
              rows={rows}
              data={data}
              scope={scope}
            />
          )}
          {page === 'openings' ? (
            <Openings />
          ) : page === 'world' ? (
            <World
              country={country}
              compareIndia={
                isDemo
                  ? () => {
                      chooseCountry('India')
                      update(defaults)
                      setSelection([])
                      location.hash = 'regions'
                    }
                  : undefined
              }
            />
          ) : page === 'data' ? (
            <>
              <Cards />
              <Register />
              <Methodology data={data} demo={isDemo ? data : demo} reset={() => apply(null)} />
            </>
          ) : (
            <>
              <FilterBar
                personal={page === 'personal'}
                country={country}
                countries={countries}
                changeCountry={(v) => {
                  chooseCountry(v)
                  setFilters(defaults)
                  setSkill('')
                  setQuery('')
                  setSelection(null)
                }}
                data={data}
                filters={filters}
                update={update}
              />
              {page === 'personal' ? (
                <Personal
                  key={isDemo ? 'demo' : 'local'}
                  names={unique(data, 'skill')}
                  roles={unique(data, 'occupation')}
                  initialRole={filters.occupation}
                  rows={personalRows}
                />
              ) : !rows.length ? (
                <div className="card">
                  <Empty
                    title={tr('No records match these filters', 'इन फ़िल्टर पर कोई रिकॉर्ड नहीं मिला')}
                    reset={() => update(defaults)}
                  >
                    {tr(
                      'Try a different combination of industry, occupation, region or time range.',
                      'उद्योग, पेशा, क्षेत्र या समय अवधि बदलें।',
                    )}
                  </Empty>
                </div>
              ) : page === 'institutions' ? (
                <Institutions scope={scope} quality={quality} key={country} skills={skills} />
              ) : page === 'overview' ? (
                <>
                  {mode !== 'Student' && <Actions {...{ skills, scope, quality, capacity, mode }} />}
                  <Overview
                    provenance={provenance}
                    quality={quality}
                    history={history}
                    skills={skills}
                    regions={regions}
                    explore={(v) => {
                      setQuery(v ?? '')
                      location.hash = 'skills'
                    }}
                    compare={() => {
                      setSelection(null)
                      location.hash = 'regions'
                    }}
                  />
                  {isDemo && country === 'India' && <India />}
                  {mode === 'Student' && <Actions {...{ skills, scope, quality, capacity, mode }} />}
                </>
              ) : page === 'skills' ? (
                <Explorer
                  provenance={provenance}
                  skills={matches}
                  value={query}
                  onChange={setQuery}
                  openForecast={(v) => {
                    setSkill(v)
                    location.hash = 'forecast'
                  }}
                />
              ) : page === 'forecast' ? (
                <Projections
                  demo={isDemo}
                  history={history}
                  training={series(
                    selectRows(data, { ...filters, months: 36 }).filter(
                      (r) => !skill || r.skill === skill,
                    ),
                  )}
                  skills={skills}
                  value={skill}
                  onChange={setSkill}
                />
              ) : page === 'regions' ? (
                <>
                  <Regions
                    country={country}
                    regions={regions}
                    selected={selection}
                    setSelected={setSelection}
                    single={!!filters.region || !!filters.city}
                    showAll={() => {
                      update({ ...filters, region: '', city: '' })
                      setSelection([])
                    }}
                  />
                  <Heat rows={rows} />
                </>
              ) : (
                <>
                  <Planner capacity={capacity} skills={skills} />
                  <Recommendations skills={skills} />
                </>
              )}
            </>
          )}
        </main>
      </div>
      {modal === 'upload' && <UploadDialog close={close} demo={demo} apply={apply} uploaded={!isDemo} />}
      {modal === 'tour' && (
        <Tour
          close={() => {
            close()
          }}
          finish={() => {
            close()

            chooseCountry('India')
            update({ ...defaults, region: 'Maharashtra', city: 'Pune', occupation: 'Data Engineer' })
            location.hash = 'personal'
          }}
        />
      )}
      {modal === 'source' && (
        <Modal title={tr('About these figures', 'डेटा का स्रोत')} close={close}>
          <p>
            {published
              ? tr(
                  'Published historical snapshots. Each series has its own date.',
                  'ऐतिहासिक आँकड़े। हर शृंखला की अपनी तारीख है।',
                )
              : quality}
          </p>
          <p>
            {!published &&
              (isDemo
                ? tr(
                    'Generated examples for practice. These counts do not represent surveyed jobs.',
                    'अभ्यास के लिए काल्पनिक आँकड़े।',
                  )
                : tr(
                    'Local upload. The date is the last observation, not a verification date.',
                    'स्थानीय डेटा। तारीख अंतिम रिकॉर्ड की है।',
                  ))}
          </p>
          <a className="text-btn" href="#data" onClick={close}>
            {t('Data & methodology')}
          </a>
        </Modal>
      )}
      {modal === 'help' && <Guide close={close} />}
    </div>
  )
}
