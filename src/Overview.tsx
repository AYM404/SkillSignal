import { useSetting } from './settings'
import { t, tr } from './language'

import {
  ArrowRight,
  BriefcaseBusiness,
  ChartNoAxesColumn,
  Target,
  UsersRound,
  type LucideIcon,
} from 'lucide-react'
import {
  byTrend,
  change,
  coverage,
  gap,
  monthLabel,
  number,
  percent,
  type Period,
  type Summary,
} from './data/market'
import { Delta, Empty, Select, SkillIcon, Tip } from './ui'
import { Legend, Spark, TrendChart } from './charts'

type Metric = {
  title: string
  icon: LucideIcon
  color: string
  hint: string
  read: (v: Period) => number | null
}
const metrics: Metric[] = [
  {
    title: 'Total demand',
    icon: BriefcaseBusiness,
    color: 'indigo',
    hint: 'Skill requirements in job openings for the latest month.',
    read: (p) => p.demand,
  },
  {
    title: 'Talent supply',
    icon: UsersRound,
    color: 'teal',
    hint: 'Available skill matches in the latest month. A person may have multiple skills.',
    read: (p) => p.supply,
  },
  {
    title: 'Skill gap',
    icon: ChartNoAxesColumn,
    color: 'orange',
    hint: 'Demand minus supply. Negative values indicate a surplus. A smaller shortage is better.',
    read: gap,
  },
  {
    title: 'Supply coverage',
    icon: Target,
    color: 'purple',
    hint: 'Supply as a percentage of demand. Change is in percentage points (pp).',
    read: coverage,
  },
]

function Metrics({ history, quality }: { history: Period[]; quality: string }) {
  const latest = history.at(-1)!
  const prev = history.at(-2)
  return (
    <section className="metrics" aria-label={'Headline metrics for ' + monthLabel(latest.month)}>
      {metrics.map(({ title, color, icon: Icon, hint, read }) => {
        const value = read(latest),
          before = prev && read(prev)
        const diff =
          value == null || before == null
            ? null
            : read === coverage
              ? value - before
              : change(before, value)
        const values = history.map(read)
        return (
          <article className={'card metric ' + color} key={title}>
            <div className="metric-label">
              <span className="metric-icon">
                <Icon size={17} />
              </span>
              {t(title)}
              <Tip text={t(hint) + ' ' + quality} />
            </div>
            <div className="metric-body">
              <strong className={value !== null && Math.abs(value) >= 1e7 ? 'long' : ''}>
                {read === coverage ? percent(value) : number(value!)}
              </strong>
              {values.every((v) => v !== null) && <Spark values={values} color="var(--accent)" fill />}
            </div>
            <div className="comparison">
              {diff === null ? (
                tr('Change unavailable', 'बदलाव उपलब्ध नहीं')
              ) : (
                <>
                  <Delta value={diff} reverse={read === gap} unit={read === coverage ? ' pp' : '%'} />{' '}
                  {tr('vs', 'की तुलना में')} {monthLabel(prev!.month)}
                </>
              )}
            </div>
          </article>
        )
      })}
    </section>
  )
}

export function HistoryCard({ history }: { history: Period[] }) {
  const [interval, setInterval] = useSetting<string>('chart', 'month', ['month', 'quarter'])
  const quarterly = interval === 'quarter'
  const points = quarterly
    ? history.flatMap((p, i) => {
        const quarter = (m: string) => 'Q' + Math.ceil(Number(m.slice(5)) / 3) + ' ’' + m.slice(2, 4)
        if (i < history.length - 1 && quarter(history[i + 1].month) === quarter(p.month)) return []
        return [{ ...p, label: quarter(p.month) }]
      })
    : history
  return (
    <section className="card history">
      <div className="card-head">
        <h2>
          {tr('Demand vs supply', 'माँग और आपूर्ति')}
          <Tip
            text={tr(
              'Total monthly skill counts. Quarterly shows the last available month in each calendar quarter.',
              'मासिक कुल कौशल। तिमाही में उस तिमाही का अंतिम उपलब्ध महीना दिखाया जाता है।',
            )}
          />
        </h2>
        <Select
          className="compact"
          label="Chart interval"
          value={interval}
          options={[
            ['month', 'Monthly'],
            ['quarter', 'Quarterly'],
          ]}
          onChange={setInterval}
        />
      </div>
      <Legend />
      <TrendChart points={points} />
    </section>
  )
}

export function RegionalTable({ regions, viewAll }: { regions: Summary[]; viewAll?: () => void }) {
  const max = Math.max(...regions.flatMap((r) => [r.supply, r.demand]), 1)
  return (
    <section className="card table-card">
      <div className="card-head">
        <h2>
          {t(viewAll ? 'Regional overview' : 'Regional breakdown')}{' '}
          <Tip
            text={tr(
              'Latest available monthly counts per region. Growth compares demand in the first and last available months.',
              'हर क्षेत्र का अंतिम उपलब्ध महीना। वृद्धि पहले और अंतिम उपलब्ध महीने की माँग की तुलना है।',
            )}
          />
        </h2>
        {viewAll && (
          <button className="text-btn" onClick={viewAll}>
            {tr('View regions', 'क्षेत्र देखें')} <ArrowRight size={15} />
          </button>
        )}
      </div>
      <div className="scroll">
        <table className="region-table">
          <thead>
            <tr>
              <th>{t('Region')}</th>
              <th>{t('Demand')}</th>
              <th>{t('Supply')}</th>
              <th>{t('Skill gap')}</th>
              <th>{t('Demand growth')}</th>
            </tr>
          </thead>
          <tbody>
            {(viewAll ? regions.slice(0, 5) : regions).map((row) => (
              <tr key={row.name}>
                <td>
                  {row.name}
                  {!viewAll && <small>{monthLabel(row.month)}</small>}
                </td>
                {(['demand', 'supply'] as const).map((key) => (
                  <td key={key} data-label={t(key === 'demand' ? 'Demand' : 'Supply')}>
                    <div className="bar-count">
                      <div className="track">
                        <div className={key} style={{ width: (row[key] / max) * 100 + '%' }} />
                      </div>
                      {number(row[key])}
                    </div>
                  </td>
                ))}
                <td data-label={t('Skill gap')}>{number(gap(row))}</td>
                <td data-label={t('Growth')}>
                  <Delta value={row.trend} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export function Overview({
  provenance,
  quality,
  history,
  skills,
  regions,
  explore,
  compare,
}: {
  provenance: string
  quality: string
  history: Period[]
  skills: Summary[]
  regions: Summary[]
  explore: (name?: string) => void
  compare: () => void
}) {
  const rising = skills
    .filter((s) => (s.trend ?? 0) > 0)
    .sort(byTrend)
    .slice(0, 5)
  return (
    <>
      <Metrics history={history} quality={quality} />
      <div className="overview-grid">
        <HistoryCard history={history} />
        <section className="card rising">
          <div className="card-head">
            <h2>
              {tr('Top rising skills', 'तेज़ी से बढ़ते कौशल')}
              <Tip
                text={tr(
                  'Ranked by demand growth between the first and last available months in the selected period.',
                  'चुनी अवधि के पहले और अंतिम उपलब्ध महीने के बीच माँग की वृद्धि के क्रम में।',
                )}
              />
            </h2>
            <button className="text-btn" onClick={() => explore()}>
              {tr('View all', 'सभी देखें')} <ArrowRight size={15} />
            </button>
          </div>
          {rising.length === 0 ? (
            <Empty title={tr('No rising skills', 'बढ़ते कौशल नहीं मिले')}>
              {tr('Try a longer range or a different market.', 'लंबी अवधि या दूसरा बाज़ार चुनें।')}
            </Empty>
          ) : (
            <div className="rising-list">
              <span className="badge">{provenance}</span>
              {rising.map((s) => (
                <button className="skill-row" key={s.name} onClick={() => explore(s.name)}>
                  <SkillIcon name={s.name} />
                  <strong>{s.name}</strong>
                  <Spark values={s.history.map((p) => p.demand)} />
                  <Delta value={s.trend} />
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
      <RegionalTable regions={regions} viewAll={compare} />
    </>
  )
}
