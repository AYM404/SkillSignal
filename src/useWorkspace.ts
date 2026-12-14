import { viewOptions } from './settings'
import { saveReport } from './report'
import { tr, t } from './language'
import { useEffect, useMemo, useRef, useState } from 'react'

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
import { pages, route } from './routing'

const shared = new URLSearchParams(location.search)
const startCountry = 'India'
const emptyRows: RecordRow[] = []
const initial = { ...defaults }

export function useWorkspace() {
  const [page, setPage] = useState(route)

  const [modal, setModal] = useState<'upload' | 'help' | 'tour' | 'source' | null>(null)
  const drawer = useRef<HTMLDialogElement>(null)
  const [uploaded, setData] = useState<RecordRow[] | null>(null)
  const [country, chooseCountry] = useState(startCountry)
  const usingPublic = !uploaded
  const countries = uploaded
    ? [...new Set(uploaded.map((r) => r.country).filter((v): v is string => !!v))]
    : ['India']
  const data = useMemo(
    () => (uploaded ? uploaded.filter((r) => !r.country || r.country === country) : emptyRows),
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
  const [skill, setSkill] = useState('')
  const [selected, setSelection] = useState<string[] | null>(null)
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
    usingPublic && ['overview', 'regions', 'skills', 'openings', 'forecast'].includes(page)
  async function share() {
    const url = new URL(location.href)
    url.search = ''
    if (mode !== 'Student') url.searchParams.set('mode', mode)
    if (language !== 'en') url.searchParams.set('lang', language)
    if (!publicView) return
    // Only public view controls register these values. Never serialise local table filters.
    for (const key of ['year', 'dimension', 'rank', 'skill', 'horizon', 'compare']) {
      for (const value of viewOptions.getAll(key)) url.searchParams.append(key, value)
    }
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
  const provenance = usingPublic
    ? tr('Public snapshot', 'सार्वजनिक डेटा')
    : tr('Imported data · unverified', 'आयातित डेटा · असत्यापित')
  const quality = [
    usingPublic ? provenance : tr('Local table · unverified', 'स्थानीय तालिका · असत्यापित'),
    latest ? monthLabel(latest) : '',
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
  return {
    page,
    modal,
    setModal,
    drawer,
    country,
    chooseCountry,
    usingPublic,
    countries,
    data,
    dark,
    setDark,
    mode,
    setMode,
    langs,
    language,
    setLanguage,
    hi,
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
    title,
    subtitle,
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
    emptyRows,
  }
}
