import { t, tr } from './language'
import { useEffect, useRef, type ReactNode } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  Blocks,
  BrainCircuit,
  ChartNoAxesCombined,
  ChevronDown,
  Cloud,
  CodeXml,
  Database,
  Info,
  SearchX,
  ShieldCheck,
  Sparkles,
  Sun,
  X,
  type LucideIcon,
} from 'lucide-react'
import { percent } from './data/market'

export function Select({
  label,
  value,
  options,
  onChange,
  icon: Icon,
  className = '',
}: {
  label: string
  value: string
  options: [string, string][]
  onChange: (value: string) => void
  icon?: LucideIcon
  className?: string
}) {
  return (
    <label className={'select ' + className}>
      {Icon && <Icon size={16} />}
      <span>{t(options.find(([v]) => v === value)?.[1] ?? '')}</span>
      <ChevronDown size={14} />
      <select aria-label={t(label)} value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map(([v, name]) => (
          <option key={v} value={v}>
            {t(name)}
          </option>
        ))}
      </select>
    </label>
  )
}

export function Tip({ text }: { text: string }) {
  return (
    <span
      className="tip"
      tabIndex={0}
      aria-label={text}
      role="img"
      onClick={(e) => e.currentTarget.focus()}
    >
      <Info size={14} />
      <span role="tooltip">{text}</span>
    </span>
  )
}

export function Delta({
  value,
  reverse = false,
  unit = '%',
}: {
  value: number | null
  reverse?: boolean
  unit?: string
}) {
  if (value === null)
    return (
      <span className="muted" aria-label={tr('Change unavailable', 'बदलाव उपलब्ध नहीं')}>
        —
      </span>
    )
  if (Math.abs(value) < 0.05) return <span className="muted">0{unit}</span>
  const Arrow = value > 0 ? ArrowUpRight : ArrowDownRight
  return (
    <span className={'delta ' + (value > 0 !== reverse ? 'positive' : 'negative')}>
      <Arrow size={15} strokeWidth={2.25} />
      {value > 0 ? '+' : '−'}
      {percent(Math.abs(value)).slice(0, -1)}
      {unit}
    </span>
  )
}

const marks: Record<string, [LucideIcon, string]> = {
  'LLM Applications': [Sparkles, 'purple'],
  'Cloud Computing': [Cloud, 'blue'],
  Cybersecurity: [ShieldCheck, 'teal'],
  'Data Engineering': [Database, 'orange'],
  'Machine Learning': [BrainCircuit, 'rose'],
  'Solar Installation': [Sun, 'orange'],
  Python: [CodeXml, 'blue'],
  'Data Analytics': [ChartNoAxesCombined, 'purple'],
}
export function SkillIcon({ name }: { name: string }) {
  const [Icon, color] = Object.hasOwn(marks, name) ? marks[name] : ([Blocks, 'indigo'] as const)
  return (
    <span className={'skill-icon ' + color}>
      <Icon size={17} />
    </span>
  )
}

export function Empty({
  title,
  children,
  reset,
}: {
  title: string
  children: ReactNode
  reset?: () => void
}) {
  return (
    <div className="empty">
      <SearchX size={25} />
      <strong>{title}</strong>
      <div>{children}</div>
      {reset && (
        <button className="button" onClick={reset}>
          Reset filters
        </button>
      )}
    </div>
  )
}

export function Modal({
  title,
  close,
  children,
}: {
  title: string
  close: () => void
  children: ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal-body">
        <div className="card-head">
          <h2 id="modal-title">{title}</h2>
          <button className="icon-btn" aria-label={tr('Close dialog', 'संवाद बंद करें')} onClick={close}>
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
