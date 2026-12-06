import { useState } from 'react'
import { Bot, ChevronDown, Flame } from 'lucide-react'
import Body3D from '../components/Body3D'
import { Bar, Legend, Modal, Ring, StatusBadge } from '../components/ui'
import { MUSCLES } from '../data/muscles'
import {
  currentStreak, dayTotals, lastNDays, muscleInfo, nutritionDays, proteinRatio,
  readiness, recoveryDays, recoveryText, targets, workoutDays,
} from '../lib/calc'
import { fromKey } from '../lib/dates'
import { useStore } from '../lib/store'
import type { MuscleId } from '../types'

const ACTIONS = {
  ready: 'Good to include in your next session.',
  recovering: 'Light movement or stretching today; train it tomorrow.',
  rest: 'Give it rest and choose another muscle group.',
  untrained: 'Add one light exercise for this group when you are ready.',
}

const SERVICES = [
  ['Campus Wellbeing Clinic', 'For pain, injury, dizziness or any health worry.'],
  ['Campus Dietitian', 'For personal nutrition, sugar and meal planning advice.'],
  ['Campus Sports & Gym Facility', 'For technique coaching and a safe training plan.'],
]

function Breakdown({ onClose }: { onClose: () => void }) {
  const { state, today } = useStore()
  const r = readiness(state, today)
  const info = muscleInfo(state.sessions, proteinRatio(state, today), today)
  const goal = targets(state.profile, state.overrides)
  const eaten = dayTotals(state.foodLog, today)
  const pct = (v: number) => Math.round(v * 100)
  return (
    <Modal title="Readiness & Wellbeing Breakdown" onClose={onClose}>
      <p className="muted mb-4 tabular-nums">
        {r.score}% = Recovery {pct(r.recovery)}% × 0.5 + Protein {pct(r.protein)}% × 0.3 + Sugar {pct(r.sugar)}% × 0.2
      </p>
      <h3 className="h2">A. Exercise and recovery</h3>
      <ul className="mb-4 mt-2 space-y-1.5">
        {Object.values(info).map((m) => (
          <li key={m.id} className="flex items-center justify-between gap-2 text-sm">
            <span>{MUSCLES[m.id].name} <span className="text-[#68756E]">· {recoveryText(m)}</span></span>
            <StatusBadge status={m.status} />
          </li>
        ))}
      </ul>
      <h3 className="h2">B. Food and Malaysia Sugar Guard</h3>
      <div className="mb-4 mt-2 space-y-2.5">
        <Bar label="Calories" value={eaten.kcal} max={goal.kcal} unit="kcal" />
        <Bar label="Protein" value={eaten.protein} max={goal.protein} unit="g" />
        <Bar
          label="Sugar"
          value={eaten.sugar}
          max={goal.sugar}
          unit="g"
          color={eaten.sugar > goal.sugar ? '#C94C4C' : '#D99A32'}
        />
      </div>
      <h3 className="h2">C. Community health services</h3>
      <div className="mt-2 space-y-2">
        {SERVICES.map(([name, text]) => (
          <div key={name} className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3">
            <p className="text-sm font-semibold text-[#17231F]">{name}</p>
            <p className="muted">{text}</p>
          </div>
        ))}
        <p className="text-xs text-[#68756E]">
          Check your university's student services page for locations and hours. MySihat does not diagnose. In an emergency in Malaysia, call 999.
        </p>
      </div>
    </Modal>
  )
}

function Streaks() {
  const { state, today } = useStore()
  const [open, setOpen] = useState(false)
  const food = nutritionDays(state)
  const gym = workoutDays(state)
  const combined = currentStreak(new Set([...food, ...gym]), today)
  const week = lastNDays(today)
  return (
    <div className="card">
      <button
        className="flex w-full cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#17231F] tabular-nums"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Flame size={18} className="shrink-0 text-[#D99A32]" />
        <span>{combined}-Day Streak · {week.filter((d) => gym.has(d)).length}/7 Active This Week</span>
        <ChevronDown size={16} className={`ml-auto shrink-0 text-[#68756E] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-3 border-t border-[#E3E9E4] pt-3 text-sm">
          <p className="tabular-nums">Nutrition log streak: <strong>{currentStreak(food, today)} days</strong></p>
          <p className="tabular-nums">
            Workout / recovery streak: <strong>{currentStreak(recoveryDays(gym, today), today)} days</strong>{' '}
            <span className="text-[#68756E]">(one rest day is allowed)</span>
          </p>
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {week.map((d) => (
              <div key={d} className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-1.5">
                <p className="text-xs text-[#68756E]">{fromKey(d).toLocaleDateString('en-GB', { weekday: 'short' })}</p>
                <p title="Food logged">{food.has(d) ? '🍽️' : '·'}</p>
                <p title="Workout done">{gym.has(d) ? '💪' : '·'}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Activity() {
  const { state } = useStore()
  const [open, setOpen] = useState(false)
  return (
    <div className="card">
      <button
        className="flex w-full cursor-pointer items-center gap-2.5 text-sm font-semibold text-[#17231F]"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <Bot size={18} className="shrink-0 text-[#176B52]" />
        <span className="min-w-0 truncate text-left">Agent activity: {state.events[0]?.text ?? 'Nothing yet'}</span>
        <ChevronDown size={16} className={`ml-auto shrink-0 text-[#68756E] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <ul className="mt-3 max-h-48 space-y-1.5 overflow-y-auto border-t border-[#E3E9E4] pt-3 text-sm">
          {state.events.map((e) => (
            <li key={e.id}>
              <span className="mr-2 tabular-nums text-[#68756E]">
                {new Date(e.time).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
              </span>
              {e.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default function Overview() {
  const { state, today } = useStore()
  const [selected, setSelected] = useState<MuscleId>()
  const [breakdown, setBreakdown] = useState(false)
  const ratio = proteinRatio(state, today)
  const info = muscleInfo(state.sessions, ratio, today)
  const r = readiness(state, today)
  const m = selected && info[selected]

  return (
    <div className="space-y-4">
      <Streaks />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-4">
          <div className="card">
            <Body3D info={info} selected={selected} onSelect={setSelected} />
          </div>

          <section className="card" aria-label="Guideline colour">
            <h2 className="h2 mb-2.5">Guideline Colour</h2>
            <Legend />
          </section>
        </div>

        <div className="space-y-4">
          <button
            className="card flex w-full cursor-pointer flex-col items-center transition-colors hover:border-[#176B52] hover:bg-[#E7F0E9]/30"
            onClick={() => setBreakdown(true)}
          >
            <Ring score={r.score} />
            <span className="mt-2 font-semibold text-[#17231F]">Daily Readiness & Balance</span>
            <span className="muted">Tap for the breakdown</span>
          </button>

          <section className="card" aria-live="polite" aria-label="Muscle information">
            <h2 className="h2 mb-2 border-b border-[#E3E9E4] pb-2">Muscle Information</h2>
            {m ? (
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-semibold text-[#17231F]">{MUSCLES[m.id].name}</h3>
                  <StatusBadge status={m.status} />
                </div>
                <p className="font-medium text-[#17231F]">{recoveryText(m)}</p>
                <p className="muted tabular-nums">
                  {m.lastDate
                    ? `Last trained ${fromKey(m.lastDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} · ${Math.round(m.volume).toLocaleString()} kg volume`
                    : 'No sessions recorded.'}
                </p>
                <p className="muted tabular-nums">Recovery estimate adjusted for protein ({Math.round(ratio * 100)}% of target).</p>
                <p className="text-[#17231F]">{ACTIONS[m.status]}</p>
              </div>
            ) : <p className="muted">Select a muscle to see its recovery status.</p>}
          </section>
        </div>
      </div>

      <Activity />
      {breakdown && <Breakdown onClose={() => setBreakdown(false)} />}
    </div>
  )
}
