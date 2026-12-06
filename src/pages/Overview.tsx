import { useState } from 'react'
import { ArrowRight, ChevronDown, Clock, Flame, List, Sparkles } from 'lucide-react'
import Body3D from '../components/Body3D'
import { GOALS } from '../components/ProfileFields'
import { Bar, Legend, Modal, Ring, StatusBadge } from '../components/ui'
import { MUSCLES, MUSCLE_IDS } from '../data/muscles'
import {
  currentStreak, dayTotals, lastNDays, muscleInfo, nutritionDays, proteinRatio,
  readiness, recoveryDays, recoveryText, targets, workoutDays,
} from '../lib/calc'
import { fromKey } from '../lib/dates'
import { useStore } from '../lib/store'
import type { DailyCheckIn, MuscleId } from '../types'

type Destination = 'overview' | 'exercise' | 'food' | 'services' | 'profile'

const ACTIONS = {
  ready: 'Available for light or regular training if you feel well.',
  recovering: 'Light movement or stretching today; likely ready tomorrow.',
  rest: 'Prioritise rest and choose another muscle group.',
  untrained: 'No recent load logged; start light when ready.',
}

const SERVICES = [
  ['Campus Wellbeing Clinic', 'For pain, injury, dizziness or any health worry.'],
  ['Campus Dietitian', 'For personal nutrition, sugar and meal planning advice.'],
  ['Campus Sports & Gym Facility', 'For technique coaching and a safe training plan.'],
]

function Breakdown({ onClose, onOpenServices }: { onClose: () => void; onOpenServices: () => void }) {
  const { state, today } = useStore()
  const r = readiness(state, today)
  const info = muscleInfo(state.sessions, proteinRatio(state, today), today)
  const goal = targets(state.profile, state.overrides)
  const eaten = dayTotals(state.foodLog, today)
  const pct = (v: number) => Math.round(v * 100)
  return (
    <Modal title="Daily Wellbeing Breakdown" onClose={onClose}>
      <p className="muted mb-1 tabular-nums">
        {r.score}% = Recovery {pct(r.recovery)}% × 0.5 + Protein {pct(r.protein)}% × 0.3 + Sugar {pct(r.sugar)}% × 0.2
      </p>
      <p className="mb-4 text-xs text-[#68756E]">
        Limited educational indicator based only on logged sets and meals. It does not reflect sleep, illness, stress, or pain unless checked in separately, and is not medical clearance to train.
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
      <div className="flex items-center justify-between gap-2">
        <h3 className="h2">C. Community health services</h3>
        <button className="text-xs font-semibold text-[#176B52] underline cursor-pointer" onClick={() => { onClose(); onOpenServices() }}>
          Open Services page
        </button>
      </div>
      <div className="mt-2 space-y-2">
        {SERVICES.map(([name, text]) => (
          <div key={name} className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3">
            <p className="text-sm font-semibold text-[#17231F]">{name}</p>
            <p className="muted">{text}</p>
          </div>
        ))}
        <p className="text-xs text-[#68756E]">
          Check your university's student services page for verified locations and hours. MySihat does not diagnose. In an emergency in Malaysia, call 999.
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
        <span>{combined}-Day Habit Streak · {week.filter((d) => gym.has(d)).length}/7 Workouts This Week</span>
        <ChevronDown size={16} className={`ml-auto shrink-0 text-[#68756E] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-3 border-t border-[#E3E9E4] pt-3 text-sm">
          <p className="text-xs text-[#68756E]">
            A day counts when you log a meal or complete a set. Rest days are part of healthy recovery—you do not need to train every day.
          </p>
          <p className="tabular-nums">Nutrition log streak: <strong>{currentStreak(food, today)} days</strong></p>
          <p className="tabular-nums">
            Workout &amp; recovery streak: <strong>{currentStreak(recoveryDays(gym, today), today)} days</strong>{' '}
            <span className="text-[#68756E]">(rest days allowed)</span>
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

function DailyCheckInCard({ onOpenServices }: { onOpenServices: () => void }) {
  const { state, update, today } = useStore()
  const existing = state.checkIns?.find((c) => c.date === today)
  const [open, setOpen] = useState(false)
  const [sleep, setSleep] = useState<DailyCheckIn['sleep']>(existing?.sleep ?? 'okay')
  const [energy, setEnergy] = useState<DailyCheckIn['energy']>(existing?.energy ?? 'moderate')
  const [pain, setPain] = useState<DailyCheckIn['pain']>(existing?.pain ?? 'none')

  const save = (patch: Partial<DailyCheckIn>) => {
    const next: DailyCheckIn = { date: today, sleep, energy, pain, skipped: false, ...patch }
    update((s) => ({
      ...s,
      checkIns: [...(s.checkIns ?? []).filter((c) => c.date !== today), next],
    }))
  }

  if (existing?.skipped && !open) {
    return (
      <div className="card flex items-center justify-between gap-2 py-3 text-sm">
        <span className="muted">Daily check-in skipped today.</span>
        <button className="cursor-pointer text-xs font-semibold text-[#176B52] underline" onClick={() => setOpen(true)}>
          Check in
        </button>
      </div>
    )
  }

  return (
    <div className="card space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="h2">Optional daily check-in</h2>
          <p className="text-xs text-[#68756E]">Sleep, energy, and pain are not measured automatically.</p>
        </div>
        {!existing && (
          <button
            className="cursor-pointer text-xs text-[#68756E] underline hover:text-[#17231F]"
            onClick={() => save({ skipped: true })}
          >
            Skip today
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div>
          <span className="label">Sleep</span>
          <div className="grid grid-cols-3 gap-1">
            {(['poor', 'okay', 'good'] as const).map((v) => (
              <button
                key={v}
                onClick={() => { setSleep(v); save({ sleep: v }) }}
                className={`min-h-[36px] cursor-pointer rounded-lg border text-xs font-medium capitalize ${
                  (existing?.sleep ?? sleep) === v && existing && !existing.skipped
                    ? 'border-[#176B52] bg-[#176B52] text-white'
                    : 'border-[#E3E9E4] bg-[#F7F8F4] text-[#17231F] hover:bg-[#E7F0E9]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Energy</span>
          <div className="grid grid-cols-3 gap-1">
            {(['low', 'moderate', 'high'] as const).map((v) => (
              <button
                key={v}
                onClick={() => { setEnergy(v); save({ energy: v }) }}
                className={`min-h-[36px] cursor-pointer rounded-lg border text-xs font-medium capitalize ${
                  (existing?.energy ?? energy) === v && existing && !existing.skipped
                    ? 'border-[#176B52] bg-[#176B52] text-white'
                    : 'border-[#E3E9E4] bg-[#F7F8F4] text-[#17231F] hover:bg-[#E7F0E9]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="label">Pain / discomfort</span>
          <div className="grid grid-cols-3 gap-1">
            {(['none', 'mild', 'noticeable'] as const).map((v) => (
              <button
                key={v}
                onClick={() => { setPain(v); save({ pain: v }) }}
                className={`min-h-[36px] cursor-pointer rounded-lg border text-xs font-medium capitalize ${
                  (existing?.pain ?? pain) === v && existing && !existing.skipped
                    ? v === 'noticeable'
                      ? 'border-[#C94C4C] bg-[#C94C4C] text-white'
                      : 'border-[#176B52] bg-[#176B52] text-white'
                    : 'border-[#E3E9E4] bg-[#F7F8F4] text-[#17231F] hover:bg-[#E7F0E9]'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </div>

      {existing && !existing.skipped && existing.pain !== 'none' && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#D99A32]/40 bg-[#D99A32]/10 p-3 text-xs text-[#7A5212]">
          <span>Never push through sharp or worsening pain. Consider resting or visiting a clinic.</span>
          <button className="font-semibold underline cursor-pointer" onClick={onOpenServices}>
            View Services
          </button>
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
        <Clock size={17} className="shrink-0 text-[#176B52]" />
        <span className="min-w-0 truncate text-left">Recent activity: {state.events[0]?.text ?? 'Nothing yet'}</span>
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

export default function Overview({ onNavigate }: { onNavigate: (dest: Destination) => void }) {
  const { state, today } = useStore()
  const [selected, setSelected] = useState<MuscleId>()
  const [breakdown, setBreakdown] = useState(false)
  const [textView, setTextView] = useState(false)

  const ratio = proteinRatio(state, today)
  const info = muscleInfo(state.sessions, ratio, today)
  const r = readiness(state, today)
  const m = selected && info[selected]
  const goal = targets(state.profile, state.overrides)
  const eaten = dayTotals(state.foodLog, today)
  const session = state.sessions.find((s) => s.date === today)
  const totalSets = session?.items.reduce((a, i) => a + i.sets.length, 0) ?? 0
  const doneSets = session?.items.reduce((a, i) => a + i.sets.filter((x) => x.done).length, 0) ?? 0
  const readyCount = Object.values(info).filter((x) => x.status === 'ready').length
  const checkIn = state.checkIns?.find((c) => c.date === today && !c.skipped)

  // One traceable primary next action based on current state
  const proteinGap = Math.max(0, Math.round(goal.protein - eaten.protein))
  const nextAction = checkIn?.pain === 'noticeable' || checkIn?.energy === 'low'
    ? {
        title: 'Take a lighter recovery day',
        reason: 'Your daily check-in noted low energy or discomfort. Rest and check support services if needed.',
        cta: 'Explore Services',
        onClick: () => onNavigate('services'),
      }
    : proteinGap > 20
      ? {
          title: `Close your ${proteinGap}g protein gap`,
          reason: `You logged ${Math.round(eaten.protein)}g of your estimated ${goal.protein}g protein target today.`,
          cta: 'Open Nutrition',
          onClick: () => onNavigate('food'),
        }
      : totalSets > 0 && doneSets < totalSets
        ? {
            title: `Continue ${session?.title ?? "today's workout"}`,
            reason: `${doneSets} of ${totalSets} planned sets logged today. Adjust sets or rest whenever needed.`,
            cta: 'Open Activity',
            onClick: () => onNavigate('exercise'),
          }
        : {
            title: 'Today’s habits are logged',
            reason: 'Review your wellbeing breakdown or plan tomorrow at your own pace.',
            cta: 'View breakdown',
            onClick: () => setBreakdown(true),
          }

  const dateLabel = fromKey(today).toLocaleDateString('en-MY', {
    weekday: 'long', day: 'numeric', month: 'short', year: 'numeric',
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[#17231F]">Hi, {state.profile.name}</h1>
          <p className="text-sm text-[#68756E]">{dateLabel}</p>
        </div>
        <div className="card grid w-full grid-cols-2 gap-3 !py-2.5 !px-4 text-sm tabular-nums sm:flex sm:w-auto sm:items-center sm:gap-4">
          <div>
            <p className="text-xs text-[#68756E]">Weight</p>
            <p className="font-semibold text-[#17231F]">{state.profile.weight} kg</p>
          </div>
          <div className="hidden h-7 w-px bg-[#E3E9E4] sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#68756E]">Height</p>
            <p className="font-semibold text-[#17231F]">{state.profile.height} cm</p>
          </div>
          <div className="hidden h-7 w-px bg-[#E3E9E4] sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#68756E]">Calories</p>
            <p className="font-semibold text-[#17231F]">{Math.round(eaten.kcal)} / {goal.kcal} kcal</p>
          </div>
          <div className="hidden h-7 w-px bg-[#E3E9E4] sm:block" aria-hidden="true" />
          <div>
            <p className="text-xs text-[#68756E]">Goal</p>
            <p className="font-semibold text-[#176B52]">{GOALS[state.profile.goal]}</p>
          </div>
        </div>
      </div>

      <section className="card-sage flex flex-wrap items-center justify-between gap-3" aria-label="Recommended next step">
        <div className="space-y-0.5">
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#104B3C]">
            <Sparkles size={14} /> Suggested next step
          </p>
          <p className="text-base font-semibold text-[#17231F]">{nextAction.title}</p>
          <p className="text-sm text-[#68756E]">{nextAction.reason}</p>
        </div>
        <button className="btn btn-primary shrink-0" onClick={nextAction.onClick}>
          <span>{nextAction.cta}</span>
          <ArrowRight size={15} />
        </button>
      </section>

      <Streaks />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-4">
          <div className="card">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="h2">Body Recovery Map</h2>
              <button
                className="btn !min-h-[34px] !px-2.5 !py-1 !text-xs"
                onClick={() => setTextView(!textView)}
              >
                <List size={14} /> {textView ? 'Show 3D body' : 'Accessible text list'}
              </button>
            </div>
            {textView ? (
              <ul className="space-y-1.5">
                {MUSCLE_IDS.map((id) => (
                  <li key={id}>
                    <button
                      onClick={() => setSelected(selected === id ? undefined : id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                        selected === id ? 'border-[#176B52] bg-[#E7F0E9]' : 'border-[#E3E9E4] bg-[#F7F8F4] hover:bg-[#E7F0E9]/50'
                      }`}
                    >
                      <span>
                        <strong className="text-[#17231F]">{MUSCLES[id].name}</strong>
                        <span className="ml-2 text-xs text-[#68756E]">{recoveryText(info[id])}</span>
                      </span>
                      <StatusBadge status={info[id].status} />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Body3D info={info} selected={selected} onSelect={setSelected} />
            )}
            <p className="mt-3 text-center text-xs text-[#68756E]">
              Simplified educational visualization, not medical anatomy or a diagnosis.
            </p>
          </div>

          <section className="card" aria-label="Guideline colour">
            <h2 className="h2 mb-2.5">Guideline Colour</h2>
            <Legend />
          </section>
        </div>

        <div className="space-y-4">
          <button
            className="card flex w-full cursor-pointer flex-col items-center text-center transition-colors hover:border-[#176B52] hover:bg-[#E7F0E9]/30"
            onClick={() => setBreakdown(true)}
          >
            <Ring score={r.score} />
            <span className="mt-2 font-semibold text-[#17231F]">Daily Wellbeing Indicator</span>
            <span className="mt-1 text-xs text-[#68756E]">
              Estimate from recovery, protein &amp; sugar · Not medical clearance
            </span>
            <span className="mt-1.5 text-xs font-medium text-[#176B52] underline">Tap for the breakdown</span>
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
                <p className="muted tabular-nums">Recovery window adjusted for protein ({Math.round(ratio * 100)}% of target).</p>
                <p className="text-[#17231F]">{ACTIONS[m.status]}</p>
              </div>
            ) : <p className="muted">Select a muscle to see its recovery status.</p>}
          </section>

          <div className="card grid grid-cols-3 gap-2 text-center tabular-nums">
            <div>
              <p className="text-xs text-[#68756E]">Protein</p>
              <p className="text-sm font-bold text-[#17231F]">{Math.round(eaten.protein)}/{goal.protein}g</p>
            </div>
            <div className="border-x border-[#E3E9E4]">
              <p className="text-xs text-[#68756E]">Sets today</p>
              <p className="text-sm font-bold text-[#17231F]">{doneSets}/{totalSets}</p>
            </div>
            <div>
              <p className="text-xs text-[#68756E]">Ready</p>
              <p className="text-sm font-bold text-[#17231F]">{readyCount}/{MUSCLE_IDS.length}</p>
            </div>
          </div>
        </div>
      </div>

      <DailyCheckInCard onOpenServices={() => onNavigate('services')} />

      <Activity />
      {breakdown && <Breakdown onClose={() => setBreakdown(false)} onOpenServices={() => onNavigate('services')} />}
    </div>
  )
}
