import { tr, t } from './language'
import logo from '../public/signal.svg?raw'
import { useMemo } from 'react'
import {
  Globe2,
  Languages,
  Sun,
  Moon,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChevronRight,
  CircleHelp,
  MapPin,
  Menu,
  Play,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import { defaults, unique, type Filters, type RecordRow } from './data/market'
import { Select } from './ui'
import { pages, keys, type Page } from './routing'
import type { useWorkspace } from './useWorkspace'

export function Sidebar({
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

export function FilterBar({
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

export function Header({ workspace }: { workspace: ReturnType<typeof useWorkspace> }) {
  const {
    page,
    setModal,
    drawer,
    country,
    usingPublic,
    dark,
    setDark,
    mode,
    setLanguage,
    hi,
    title,
    subtitle,
    published,
  } = workspace
  return (
    <div className={'mast ' + (page === 'overview' ? 'home' : 'compact-mast')}>
      <header>
        <a className="wordmark" href="#overview">
          <img src={'data:image/svg+xml,' + encodeURIComponent(logo)} alt="" />
          SkillSignal
        </a>
        <nav className="topnav" aria-label={tr('Main navigation', 'मुख्य मेन्यू')}>
          {(['overview', 'personal'] as const).map((k) => (
            <a href={'#' + k} key={k} aria-current={k === page ? 'page' : undefined}>
              {t(pages[k][0])}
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
              page === 'overview' && mode === 'Student'
                ? 'Enter your skills, see the gaps and get a learning plan.'
                : page === 'overview'
                  ? usingPublic
                    ? 'Compare published training and technology hiring indicators for India.'
                    : 'Explore skill demand, talent supply and emerging gaps' +
                      (country ? ' in ' + country : '') +
                      '.'
                  : subtitle,
              {
                overview:
                  mode === 'Student'
                    ? 'अपने कौशल दर्ज करें, कमियाँ देखें और सीखने की योजना पाएँ।'
                    : 'चुने हुए बाज़ार में कौशल की माँग और आपूर्ति देखें।',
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
                ? tr('Enter my skills', 'कौशल दर्ज करें')
                : mode === 'College'
                  ? t('Institutions')
                  : t('Recommendations')}
              <ChevronRight size={16} />
            </a>
          )}
          {page === 'overview' && usingPublic && mode === 'Student' && (
            <button className="tour-trigger" onClick={() => setModal('tour')}>
              <Play size={15} fill="currentColor" />
              {tr('Start guided tour', 'परिचय देखें')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
