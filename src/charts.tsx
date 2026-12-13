import { t, tr } from './language'
import { useId, useLayoutEffect, useRef, useState } from 'react'
import { monthLabel, number } from './data/market'

type Point = [number, number]
function path(points: Point[]) {
  // Horizontal tangents at local extrema keep the curve within observed values.
  const slopes = points.map(([, y], i) => {
    if (!i) return (points[1]?.[1] ?? y) - y
    if (i === points.length - 1) return y - points[i - 1][1]
    const a = y - points[i - 1][1],
      b = points[i + 1][1] - y
    return a * b > 0 ? (2 * a * b) / (a + b) : 0
  })
  return points
    .map(([x, y], i) => {
      if (!i) return 'M' + x + ' ' + y
      const [px, py] = points[i - 1]
      const dx = (x - px) / 3
      return ['C', px + dx, py + slopes[i - 1] / 3, x - dx, y - slopes[i] / 3, x, y].join(' ')
    })
    .join(' ')
}

export function Spark({
  values,
  color = 'var(--green)',
  fill = false,
}: {
  values: number[]
  color?: string
  fill?: boolean
}) {
  const id = useId()
  const lo = Math.min(...values),
    hi = Math.max(...values)
  if (values.length < 2) return null
  const d = path(
    values.map((v, i) => [
      2 + (i * 96) / (values.length - 1),
      hi === lo ? 18 : 31 - ((v - lo) / (hi - lo)) * 26,
    ]),
  )
  return (
    <svg aria-hidden="true" className="spark" viewBox="0 0 100 40" preserveAspectRatio="none">
      {fill && (
        <>
          <defs>
            <linearGradient id={id} x2="0" y2="1">
              <stop stopColor={color} stopOpacity=".17" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={d + ' L98 40 H2 Z'} fill={'url(#' + id + ')'} />
        </>
      )}
      <path
        d={d}
        stroke={color}
        strokeWidth={fill ? 1.9 : 1.6}
        vectorEffect="non-scaling-stroke"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Legend({ future = false }: { future?: boolean }) {
  return (
    <div className="legend">
      <span>
        <i />
        {t(future ? 'Historical demand' : 'Demand')}
      </span>
      <span>
        <i className={future ? 'dashed' : 'supply'} />
        {t(future ? 'Forecast' : 'Supply')}
      </span>
      {future && (
        <span>
          <i className="range" />
          {tr('Approx. 95% range', 'अनुमानित 95% सीमा')}
        </span>
      )}
    </div>
  )
}

type ChartPoint = {
  month: string
  demand: number
  supply?: number
  low?: number
  high?: number
  label?: string
}
function ticks(values: number[]) {
  const min = Math.min(...values),
    max = Math.max(...values)
  const raw = Math.max(1, (max - min) / 4, max / 10)
  const base = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].map((v) => Math.ceil(v * base)).find((v) => v >= raw)!
  const bottom = Math.max(0, Math.floor((min - step * 0.22) / step) * step)
  const count = Math.max(3, Math.ceil((max - bottom + step * 0.12) / step))
  return Array.from({ length: count + 1 }, (_, i) => bottom + i * step)
}
const compact = (n: number) =>
  n.toLocaleString('en-US', { notation: 'compact', maximumFractionDigits: 2 })

export function TrendChart({ points }: { points: ChartPoint[] }) {
  const id = useId()
  const root = useRef<HTMLDivElement>(null)
  const [size, setSize] = useState([600, 240])
  const [hover, setHover] = useState<number | null>(null)
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setSize([entry.contentRect.width, entry.contentRect.height]),
    )
    observer.observe(root.current!)
    return () => observer.disconnect()
  }, [])
  const [width, height] = size
  const n = points.length
  const future = points.findIndex((p) => p.high !== undefined)
  const ys = ticks(points.flatMap((p) => [p.demand, p.supply ?? p.low ?? p.demand, p.high ?? p.demand]))
  const l = Math.max(...ys.map((v) => compact(v).length)) * 7 + 12
  const showYear = future > 0 || !!points[0].label
  const r = width - (showYear ? 29 : 15),
    b = height - 29
  const x = (i: number) => (n === 1 ? (l + r) / 2 : l + ((r - l) * i) / (n - 1))
  const y = (v: number) => b - ((v - ys[0]) / (ys.at(-1)! - ys[0])) * (b - 11)
  const line = (key: 'demand' | 'supply', start: number, end: number, color: string, dashed = false) => {
    const d = path(points.slice(start, end).map((p, i) => [x(i + start), y(p[key]!)]))
    return (
      <g>
        {!dashed && (
          <>
            <defs>
              <linearGradient id={id + key} x2="0" y2="1">
                <stop stopColor={color} stopOpacity={key === 'supply' ? 0.07 : 0.1} />
                <stop offset="1" stopColor={color} stopOpacity="0" />
              </linearGradient>
            </defs>
            <path
              d={d + ' L' + x(end - 1) + ' ' + b + ' H' + x(start) + ' Z'}
              fill={'url(#' + id + key + ')'}
            />
          </>
        )}
        <path
          d={d}
          stroke={color}
          strokeWidth="2.65"
          fill="none"
          strokeLinecap="round"
          strokeDasharray={dashed ? '5 6' : undefined}
        />
        <circle
          cx={x(end - 1)}
          cy={y(points[end - 1][key]!)}
          r="4.5"
          stroke="white"
          strokeWidth="2"
          fill={color}
        />
      </g>
    )
  }
  const i = hover === null ? n - 1 : Math.min(n - 1, hover)
  const p = points[i]
  const skip = Math.max(1, Math.ceil(((n - 1) * (showYear ? 58 : 38)) / Math.max(r - l, 1)))
  return (
    <div
      className="chart"
      ref={root}
      role="group"
      tabIndex={0}
      aria-label={tr(
        'Monthly values. Use left and right arrow keys to inspect the chart.',
        'मासिक मान देखने के लिए बाएँ और दाएँ तीर कुंजियों का प्रयोग करें।',
      )}
      onPointerMove={(e) =>
        setHover(
          Math.min(
            n - 1,
            Math.max(
              0,
              Math.round(
                ((e.clientX - e.currentTarget.getBoundingClientRect().left - l) / Math.max(1, r - l)) *
                  (n - 1),
              ),
            ),
          ),
        )
      }
      onPointerLeave={() => setHover(null)}
      onFocus={() => setHover(n - 1)}
      onBlur={() => setHover(null)}
      onKeyDown={(e) => {
        if (['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(e.key)) {
          e.preventDefault()
          setHover(
            e.key === 'Escape'
              ? null
              : e.key === 'Home'
                ? 0
                : e.key === 'End'
                  ? n - 1
                  : Math.max(0, Math.min(n - 1, i + (e.key === 'ArrowRight' ? 1 : -1))),
          )
        }
      }}
    >
      <svg width="100%" height="100%" aria-hidden="true">
        {ys.map((v) => (
          <g key={v}>
            <text x={l - 12} y={y(v) + 4} textAnchor="end">
              {compact(v)}
            </text>
            <path
              d={'M' + l + ' ' + y(v) + ' H' + r}
              stroke="var(--grid)"
              strokeDasharray={v === ys[0] ? undefined : '4 4'}
            />
          </g>
        ))}
        {points.map(
          (pt, j) =>
            (j === n - 1 || (j % skip === 0 && n - 1 - j >= skip * 0.65)) && (
              <text key={pt.month} x={x(j)} y={height - 5} textAnchor="middle">
                {pt.label ?? monthLabel(pt.month, false) + (showYear ? ' ’' + pt.month.slice(2, 4) : '')}
              </text>
            ),
        )}
        {future > 0 && (
          <polygon
            fill="var(--primary)"
            opacity=".12"
            points={[
              [x(future - 1), y(points[future - 1].demand)],
              ...points.slice(future).map((v, j) => [x(j + future), y(v.high!)]),
              ...points
                .slice(future)
                .map((v, j) => [x(j + future), y(v.low!)])
                .reverse(),
            ]
              .map((pair) => pair.join(','))
              .join(' ')}
          />
        )}
        {line('demand', 0, future < 0 ? n : future, 'var(--primary)')}
        {future > 0 && line('demand', future - 1, n, 'var(--primary)', true)}
        {points[0].supply !== undefined && line('supply', 0, n, 'var(--supply)')}
        {hover !== null && (
          <g>
            <path d={'M' + x(i) + ' 10 V' + b} stroke="#999fb1" strokeDasharray="4 3" />
            <circle
              cx={x(i)}
              cy={y(p.demand)}
              r="5"
              stroke="white"
              strokeWidth="2"
              fill="var(--primary)"
            />
            {p.supply !== undefined && (
              <circle
                cx={x(i)}
                cy={y(p.supply)}
                r="5"
                stroke="white"
                strokeWidth="2"
                fill="var(--supply)"
              />
            )}
          </g>
        )}
      </svg>
      <div aria-live="polite">
        {hover !== null && (
          <div
            className="chart-tip"
            style={x(i) > width / 2 ? { right: width - x(i) + 8 } : { left: x(i) + 8 }}
          >
            <strong>{p.label ?? monthLabel(p.month)}</strong>
            <span>
              {t(p.high !== undefined ? 'Forecast' : 'Demand')} <b>{number(p.demand)}</b>
            </span>
            {p.supply !== undefined && (
              <span>
                {t('Supply')} <b>{number(p.supply)}</b>
              </span>
            )}
            {p.high !== undefined && (
              <span>
                95% range{' '}
                <b>
                  {number(p.low!)}–{number(p.high)}
                </b>
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
