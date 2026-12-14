import { Openings } from './Openings'
import { Actions, Heat } from './Actions'
import { Ask } from './Insights'
import { India, Register, Cards } from './Evidence'
import { Tour } from './Tour'
import { Modal } from './ui'
import { Institutions } from './Institutions'
import { FileDown, Download, Share2 } from 'lucide-react'
import { Personal, Planner } from './Personal'
import { World } from './World'
import { tr, t } from './language'
import { defaults, monthLabel, selectRows, series, unique } from './data/market'
import { download } from './data/csv'
import { Empty, Select } from './ui'
import { Overview } from './Overview'
import { Explorer, Projections, Regions } from './Analysis'
import { Recommendations } from './Recommendations'
import { Guide, Methodology, UploadDialog } from './Data'
import { useWorkspace } from './useWorkspace'
import { Sidebar, Header, FilterBar } from './Layout'

export function App() {
  const workspace = useWorkspace()
  const {
    page,
    modal,
    setModal,
    drawer,
    country,
    chooseCountry,
    isDemo,
    countries,
    data,
    mode,
    setMode,
    langs,
    language,
    setLanguage,
    copied,
    filters,
    setFilters,
    query,
    setQuery,
    skill,
    setSkill,
    setSelection,
    rows,
    personalRows,
    skills,
    regions,
    selection,
    capacity,
    matches,
    visible,
    history,
    published,
    publicView,
    share,
    close,
    update,
    apply,
    showHelp,
    latest,
    provenance,
    quality,
    scope,
    report,
    demo,
  } = workspace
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
        <Header workspace={workspace} />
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
