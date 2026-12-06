import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { STATUS } from '../data/muscles'
import type { MuscleStatus } from '../types'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#17231F]/40 backdrop-blur-[2px] sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#E3E9E4] bg-white p-5 shadow-xl sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#E3E9E4] pb-3">
          <h2 className="text-lg font-semibold text-[#17231F]">{title}</h2>
          <button
            className="btn !min-h-[40px] !min-w-[40px] !p-2"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Bar({
  label,
  value,
  max,
  unit,
  color = '#176B52',
}: {
  label: string
  value: number
  max: number
  unit: string
  color?: string
}) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-[#17231F]">{label}</span>
        <span className="tabular-nums text-[#68756E]">
          {Math.round(value)} / {max} {unit}
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-[#E7F0E9]/70">
        <div
          className="h-full rounded-full transition-all duration-200"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  )
}

export function Ring({ score, size = 152 }: { score: number; size?: number }) {
  const r = 52
  const len = 2 * Math.PI * r
  const color = score >= 75 ? '#176B52' : score >= 50 ? '#D99A32' : '#C94C4C'
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Wellbeing balance ${score} percent`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#E7F0E9" strokeWidth="10" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - score / 100)}
        transform="rotate(-90 60 60)"
      />
      <text x="60" y="68" textAnchor="middle" fontSize="25" fontWeight="700" fill="#17231F" className="tabular-nums">
        {score}%
      </text>
    </svg>
  )
}

export function StatusBadge({ status }: { status: MuscleStatus }) {
  const { label, color } = STATUS[status]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg px-2 py-0.5 text-xs font-medium text-[#17231F] whitespace-nowrap"
      style={{ background: `${color}1A` }}
    >
      <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
      {label}
    </span>
  )
}

export function Legend() {
  return (
    <div className="flex flex-wrap gap-2">
      {(Object.keys(STATUS) as MuscleStatus[]).map((s) => (
        <StatusBadge key={s} status={s} />
      ))}
    </div>
  )
}
