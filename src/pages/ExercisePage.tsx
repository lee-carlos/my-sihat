import { useEffect, useState } from 'react'
import {
  AlertTriangle, ArrowLeftRight, CalendarDays, Check, ChevronDown, HelpCircle,
  Pause, Play, Plus, RotateCcw, Timer, Trash2, TrendingDown, TrendingUp,
} from 'lucide-react'
import Body3D from '../components/Body3D'
import MovementPlayer from '../components/MovementPlayer'
import WeeklyPlanModal from '../components/WeeklyPlanModal'
import { Legend, Modal, StatusBadge } from '../components/ui'
import { EXERCISES, exerciseById, PATTERNS, type Exercise } from '../data/exercises'
import { MUSCLES } from '../data/muscles'
import { conflicts, muscleInfo, previousSets, proteinRatio, recoveryText, suggest, volumeOf, weightGapWarning } from '../lib/calc'
import { uid } from '../lib/dates'
import { addEvent, updateToday, useStore } from '../lib/store'
import type { MuscleId, SessionItem, SetRow } from '../types'

const REST_SECONDS = 90

const BEGINNER_TOPICS = [
  ['Sets and reps', 'A rep is one full movement; a set is a group of reps before you rest (for example, 3 sets of 10 reps).'],
  ['Progressive overload', 'Gradually making training slightly harder over weeks—by adding 1–2 reps or small weight—only when muscles feel recovered and technique is steady.'],
  ['Rest between sets', 'Resting 60–90 seconds lets your muscles recover enough to keep good form on the next set.'],
  ['Recovery and deloading', 'Muscles adapt while you rest and eat enough protein. A deload uses fewer sets or lighter loads so fatigue does not build up.'],
  ['Normal effort vs pain', 'Muscle warmth or mild effort is normal. Sharp, pinching, joint pain, or dizziness is a signal to stop and seek guidance.'],
]

/** Pick an exercise, either to add one or to replace `swapping`. */
function Picker({ swapping, onClose }: { swapping?: SessionItem; onClose: () => void }) {
  const { state, update, today } = useStore()
  const session = state.sessions.find((s) => s.date === today)!
  const current = swapping && exerciseById(swapping.exerciseId)
  const others = session.items.filter((i) => i.uid !== swapping?.uid).map((i) => exerciseById(i.exerciseId))
  const options = EXERCISES.filter((x) =>
    x.id !== current?.id && (!current || x.muscles.some((m) => current.muscles.includes(m))))

  const pick = (ex: Exercise) => {
    const prev = previousSets(state.sessions, ex.id, today)
    const sets: SetRow[] = prev.length
      ? prev.map((p) => ({ ...p, done: false }))
      : Array.from({ length: 3 }, () => ({ weight: 0, reps: 10, done: false }))
    const item = { uid: uid(), exerciseId: ex.id, sets, note: '' }
    update((s) => addEvent(
      updateToday(s, (x) => ({
        ...x,
        items: swapping ? x.items.map((i) => (i.uid === swapping.uid ? item : i)) : [...x.items, item],
      })),
      swapping ? `Swapped ${current!.name} for ${ex.name}.` : `Added ${ex.name} to today's session.`,
    ))
    onClose()
  }

  return (
    <Modal title={current ? `Swap ${current.name}` : 'Add Exercise'} onClose={onClose}>
      {current && (
        <p className="mb-3 text-xs text-[#68756E]">
          Suggested because they target at least one of the same muscle groups ({current.muscles.map((m) => MUSCLES[m].name).join(', ')}). Equipment and secondary muscles can differ.
        </p>
      )}
      <div className="space-y-2">
        {options.map((ex) => {
          const clash = others.find((o) => o.pattern === ex.pattern)
          const diffPattern = current && ex.pattern !== current.pattern
          return (
            <div key={ex.id} className="flex items-center justify-between gap-3 rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3">
              <div>
                <p className="text-sm font-semibold text-[#17231F]">{ex.name}</p>
                <p className="text-xs text-[#68756E]">
                  {ex.muscles.map((m) => MUSCLES[m].name).join(', ')} · {PATTERNS[ex.pattern].label}
                </p>
                {diffPattern && <p className="mt-0.5 text-xs text-[#68756E]">Changes movement pattern or equipment.</p>}
                {clash && <p className="mt-1 text-xs text-[#7A5212]">Overlaps with {clash.name}: same movement pattern.</p>}
              </div>
              <button className={`btn shrink-0 ${clash ? '' : 'btn-primary'}`} onClick={() => pick(ex)}>
                {clash ? 'Use anyway' : 'Select'}
              </button>
            </div>
          )
        })}
      </div>
    </Modal>
  )
}

function SuggestionBanner({ onOpenServices }: { onOpenServices: () => void }) {
  const { state, update, today } = useStore()
  const tip = suggest(state, today)
  const session = state.sessions.find((s) => s.date === today)!

  if (tip.mode === 'steady') return <div className="card muted">{tip.reason}</div>

  const items = session.items.filter((i) => tip.uids.includes(i.uid))
  const names = items.map((i) => exerciseById(i.exerciseId).name).join(', ')
  const applied = tip.mode === 'deload'
    ? items.every((i) => i.sets.length <= 2 && i.sets.every((s) => s.done || s.reps <= 12))
    : tip.mode === 'reduce'
      ? items.every((i) => i.sets.length <= 2 && i.sets.every((s) => s.done || s.reps <= 10))
      : items.every((i) => i.sets.every((s) => s.weight > (previousSets(state.sessions, i.exerciseId, today)[0]?.weight ?? 0)))

  const apply = () => update((s) => addEvent(
    updateToday(s, (x) => ({
      ...x,
      items: x.items.map((i) => {
        if (!tip.uids.includes(i.uid)) return i
        if (tip.mode === 'overload') {
          return { ...i, sets: i.sets.map((set) => (set.done ? set : { ...set, weight: set.weight + 2.5 })) }
        }
        if (tip.mode === 'reduce') {
          const keep = Math.max(2, i.sets.filter((set) => set.done).length)
          return {
            ...i,
            sets: i.sets.slice(0, keep).map((set) => (set.done ? set : { ...set, reps: Math.min(set.reps, 10) })),
          }
        }
        // Deload: two sets of 12. Completed sets are never thrown away.
        const keep = Math.max(2, i.sets.filter((set) => set.done).length)
        return { ...i, sets: i.sets.slice(0, keep).map((set) => (set.done ? set : { ...set, reps: 12 })) }
      }),
    })),
    tip.mode === 'deload'
      ? `Applied deload (2×12) to ${names}.`
      : tip.mode === 'reduce'
        ? `Reduced sets and reps (2×10) on ${names} for recovering muscles.`
        : `Applied +2.5kg progressive overload to ${names}.`,
  ))

  const isReduce = tip.mode === 'reduce'
  const isDeload = tip.mode === 'deload'

  return (
    <div className={isReduce ? 'card !border-[#D99A32]/50 !bg-[#D99A32]/10' : 'card-sage'}>
      <p className="flex items-center gap-2 font-semibold text-[#17231F]">
        {isDeload ? (
          <><TrendingDown size={18} className="text-[#176B52]" /> Educational suggestion: Deload</>
        ) : isReduce ? (
          <><TrendingDown size={18} className="text-[#D99A32]" /> Educational suggestion: Reduce sets or reps</>
        ) : (
          <><TrendingUp size={18} className="text-[#176B52]" /> Educational suggestion: Progressive overload</>
        )}
      </p>
      <p className="my-2 text-sm text-[#17231F]">
        {isDeload ? (
          <>You completed <strong>3 × 15 reps</strong> last time on {names}. To manage fatigue for optimal training, you can try <strong>2 × 12 reps @ {tip.weight}kg</strong> today.</>
        ) : isReduce ? (
          <><strong>{tip.muscles.join(', ')}</strong> still appear to be recovering. Consider reducing <strong>{names}</strong> to <strong>2 × 10 reps</strong> or swapping to a recovered muscle group.</>
        ) : (
          <>Logged recovery and protein are on track. If you feel well and form is steady, you can try <strong>+2.5kg</strong> (or 1–2 more reps) on {names}.</>
        )}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary" disabled={applied} onClick={apply}>
          {applied ? 'Applied' : isDeload ? 'Apply 2×12 Deload' : isReduce ? 'Reduce to 2×10' : 'Apply +2.5kg'}
        </button>
        <button className="cursor-pointer text-xs font-medium text-[#176B52] underline" onClick={onOpenServices}>
          Pain or health concern? View Services
        </button>
      </div>
      <p className="mt-2 text-xs text-[#68756E]">
        Optional educational suggestion, not medical clearance. Stop immediately if an exercise causes pain.
      </p>
    </div>
  )
}

function ExerciseCard({ item, onRest, onSwap, onPlay }:
  { item: SessionItem; onRest: () => void; onSwap: () => void; onPlay: () => void }) {
  const { state, update, today } = useStore()
  const [savedIndex, setSavedIndex] = useState<number | null>(null)
  const ex = exerciseById(item.exerciseId)
  const prev = previousSets(state.sessions, ex.id, today)

  const edit = (change: (i: SessionItem) => SessionItem) =>
    update((s) => updateToday(s, (x) => ({ ...x, items: x.items.map((i) => (i.uid === item.uid ? change(i) : i)) })))
  const editSet = (n: number, patch: Partial<SetRow>) =>
    edit((i) => ({ ...i, sets: i.sets.map((s, k) => (k === n ? { ...s, ...patch } : s)) }))

  const tick = (n: number) => {
    const done = !item.sets[n].done
    editSet(n, { done })
    if (!done) { setSavedIndex(null); return }
    setSavedIndex(n)
    onRest()
    update((s) => addEvent(s, `${ex.name} set ${n + 1} done. ${ex.muscles.map((m) => MUSCLES[m].name).join(', ')} now recovering.`))
  }

  return (
    <div className="card">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="h2">{ex.name}</h3>
          <p className="text-xs text-[#68756E]">{ex.muscles.map((m) => MUSCLES[m].name).join(', ')} · {PATTERNS[ex.pattern].label}</p>
        </div>
        <div className="flex gap-1.5">
          <button className="btn !min-h-[40px] !py-1" onClick={onPlay}><Play size={14} /> Guide</button>
          <button className="btn !min-h-[40px] !py-1" onClick={onSwap}><ArrowLeftRight size={14} /> Swap</button>
          <button className="btn !min-h-[40px] !min-w-[40px] !p-2" aria-label={`Remove ${ex.name}`}
            onClick={() => update((s) => updateToday(s, (x) => ({ ...x, items: x.items.filter((i) => i.uid !== item.uid) })))}>
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {item.sets.map((set, n) => {
          const p = prev[n]
          const refWeight = p?.weight ?? prev[0]?.weight ?? 0
          const gapWarn = weightGapWarning(set.weight, refWeight)
          return (
            <div key={n} className="space-y-1.5">
              <div className={`flex flex-wrap items-center gap-2 rounded-xl border p-2.5 ${gapWarn ? 'border-[#C94C4C]/50 bg-[#C94C4C]/5' : set.done ? 'border-[#176B52]/30 bg-[#E7F0E9]/60' : 'border-[#E3E9E4] bg-[#F7F8F4]/50'}`}>
                <span className="w-11 text-sm font-medium text-[#17231F] tabular-nums">Set {n + 1}</span>
                <input className="input !min-h-[44px] !w-20 !px-2.5 tabular-nums" type="number" min={0} step={0.5} aria-label={`Set ${n + 1} weight in kg`}
                  value={set.weight} onChange={(e) => editSet(n, { weight: Math.max(0, Number(e.target.value)) })} />
                <span className="text-xs text-[#68756E]">kg ×</span>
                <input className="input !min-h-[44px] !w-20 !px-2.5 tabular-nums" type="number" min={0} aria-label={`Set ${n + 1} reps`}
                  value={set.reps} onChange={(e) => editSet(n, { reps: Math.max(0, Math.round(Number(e.target.value))) })} />
                <span className="text-xs text-[#68756E] tabular-nums">{p ? `Previous: ${p.weight}kg × ${p.reps}` : 'No history'}</span>
                {savedIndex === n && set.done && (
                  <span className="text-xs font-medium text-[#176B52]">Saved</span>
                )}
                <button className={`btn ml-auto !min-h-[44px] !min-w-[44px] !p-2 ${set.done ? 'btn-primary' : ''}`} aria-pressed={set.done}
                  aria-label={`Mark set ${n + 1} complete`} onClick={() => tick(n)}><Check size={16} /></button>
              </div>
              {gapWarn && (
                <div role="alert" className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#C94C4C]/40 bg-[#C94C4C]/8 px-3 py-2 text-xs text-[#17231F]">
                  <div className="flex items-start gap-2">
                    <AlertTriangle size={15} className="mt-0.5 shrink-0 text-[#C94C4C]" />
                    <span><strong>Injury risk:</strong> {gapWarn.message}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button type="button" className="btn !min-h-[34px] !px-2.5 !py-1 !text-xs"
                      onClick={() => editSet(n, { weight: gapWarn.safeWeight })}>
                      Use safer {gapWarn.safeWeight} kg
                    </button>
                    {refWeight > 0 && refWeight !== gapWarn.safeWeight && (
                      <button type="button" className="btn !min-h-[34px] !px-2.5 !py-1 !text-xs"
                        onClick={() => editSet(n, { weight: refWeight })}>
                        Follow {refWeight} kg
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex gap-2">
        <button className="btn !min-h-[38px] !py-1 !text-xs" onClick={() => edit((i) => ({
          ...i, sets: [...i.sets, { ...(i.sets.at(-1) ?? { weight: 0, reps: 10 }), done: false }],
        }))}><Plus size={12} /> Add Set</button>
        <button className="btn !min-h-[38px] !py-1 !text-xs" disabled={item.sets.length <= 1}
          onClick={() => edit((i) => ({ ...i, sets: i.sets.slice(0, -1) }))}>Remove Set</button>
      </div>
      <input className="input mt-2.5" placeholder="Set / rep notes" value={item.note}
        onChange={(e) => edit((i) => ({ ...i, note: e.target.value }))} />
    </div>
  )
}

function BeginnerGuide() {
  const [open, setOpen] = useState(false)
  return (
    <div className="card">
      <button
        className="flex w-full cursor-pointer items-center gap-2 text-sm font-semibold text-[#17231F]"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        <HelpCircle size={17} className="shrink-0 text-[#176B52]" />
        <span>Why? Beginner training guide</span>
        <ChevronDown size={16} className={`ml-auto shrink-0 text-[#68756E] transition-transform duration-150 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <dl className="mt-3 space-y-2.5 border-t border-[#E3E9E4] pt-3 text-sm">
          {BEGINNER_TOPICS.map(([term, desc]) => (
            <div key={term}>
              <dt className="font-semibold text-[#17231F]">{term}</dt>
              <dd className="text-xs text-[#68756E]">{desc}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  )
}

export default function ExercisePage({ onOpenServices }: { onOpenServices: () => void }) {
  const { state, today } = useStore()
  const session = state.sessions.find((s) => s.date === today)!
  const info = muscleInfo(state.sessions, proteinRatio(state, today), today)
  const targetsToday = [...new Set(session.items.flatMap((i) => exerciseById(i.exerciseId).muscles))]
  const [selected, setSelected] = useState<MuscleId>()
  const [picker, setPicker] = useState<{ swapping?: SessionItem }>()
  const [playing, setPlaying] = useState<Exercise>()
  const [weeklyOpen, setWeeklyOpen] = useState(false)

  // Non-blocking rest timer with pause/resume/reset backed by timestamps
  const [restEnd, setRestEnd] = useState(0)
  const [pausedLeft, setPausedLeft] = useState(0)
  const [now, setNow] = useState(Date.now())

  useEffect(() => {
    if (!restEnd) return
    const t = setInterval(() => {
      const n = Date.now()
      setNow(n)
      if (n >= restEnd) setRestEnd(0)
    }, 250)
    return () => clearInterval(t)
  }, [restEnd])

  const startRest = () => {
    setPausedLeft(0)
    setNow(Date.now())
    setRestEnd(Date.now() + REST_SECONDS * 1000)
  }
  const pauseRest = () => {
    if (!restEnd) return
    setPausedLeft(Math.max(0, Math.ceil((restEnd - Date.now()) / 1000)))
    setRestEnd(0)
  }
  const resumeRest = () => {
    if (!pausedLeft) return
    setNow(Date.now())
    setRestEnd(Date.now() + pausedLeft * 1000)
    setPausedLeft(0)
  }
  const resetRest = () => {
    setRestEnd(0)
    setPausedLeft(0)
  }

  const remaining = restEnd ? Math.max(0, Math.ceil((restEnd - now) / 1000)) : pausedLeft
  const completed = session.items.filter((i) => i.sets.length && i.sets.every((s) => s.done)).length
  const totalSets = session.items.reduce((a, i) => a + i.sets.length, 0)
  const doneSets = session.items.reduce((a, i) => a + i.sets.filter((s) => s.done).length, 0)
  const volume = session.items.reduce((a, i) => a + volumeOf(i.sets), 0)
  const shown = selected ? [selected] : targetsToday

  return (
    <div className="space-y-4">
      <div className="card">
        <h2 className="h2 mb-3">Today: {session.title}</h2>
        <Body3D info={info} selected={selected} onSelect={setSelected} defaultView="back" height={340} />
        <div className="my-3 border-t border-[#E3E9E4] pt-3"><Legend /></div>
        <ul className="space-y-1.5">
          {shown.map((m) => (
            <li key={m} className="flex items-center justify-between gap-2 text-sm">
              <span><strong>{MUSCLES[m].name}:</strong> {recoveryText(info[m])}</span>
              <StatusBadge status={info[m].status} />
            </li>
          ))}
        </ul>
      </div>

      <div className="card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="h2">Workout Tracking List</h2>
          <p className="muted tabular-nums">
            {completed} of {session.items.length} exercises · {doneSets} of {totalSets} sets · {volume.toLocaleString()} kg volume
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {remaining > 0 ? (
            <>
              <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#176B52]/30 bg-[#E7F0E9] px-3 text-sm font-semibold text-[#104B3C] tabular-nums">
                <Timer size={15} /> Rest {remaining}s
              </span>
              {restEnd ? (
                <button className="btn" onClick={pauseRest} aria-label="Pause rest timer">
                  <Pause size={14} /> Pause
                </button>
              ) : (
                <button className="btn btn-primary" onClick={resumeRest} aria-label="Resume rest timer">
                  <Play size={14} /> Resume
                </button>
              )}
              <button className="btn" onClick={resetRest} aria-label="Reset rest timer">
                <RotateCcw size={14} /> Reset
              </button>
            </>
          ) : (
            <button className="btn" onClick={startRest}>
              <Timer size={16} /> Start 90s rest
            </button>
          )}
          <button className="btn" onClick={() => setWeeklyOpen(true)}><CalendarDays size={16} /> Edit Weekly Plan</button>
          <button className="btn btn-primary" onClick={() => setPicker({})}><Plus size={16} /> Add Exercise</button>
        </div>
      </div>

      <SuggestionBanner onOpenServices={onOpenServices} />

      {conflicts(session).map((c) => (
        <div key={c.pattern} className="card flex gap-2.5 !border-[#D99A32]/50 !bg-[#D99A32]/10 text-sm text-[#17231F]">
          <AlertTriangle size={18} className="shrink-0 text-[#D99A32]" />
          <p><strong>Volume overlap:</strong> {c.names.join(' + ')} share the same movement pattern ({PATTERNS[c.pattern].label.toLowerCase()}). Consider swapping one.</p>
        </div>
      ))}

      {session.items.map((item) => (
        <ExerciseCard key={item.uid} item={item}
          onRest={startRest}
          onSwap={() => setPicker({ swapping: item })}
          onPlay={() => setPlaying(exerciseById(item.exerciseId))} />
      ))}
      {!session.items.length && <p className="muted text-center">No exercises yet. Add one to start.</p>}

      <BeginnerGuide />

      {weeklyOpen && <WeeklyPlanModal onClose={() => setWeeklyOpen(false)} />}
      {picker && <Picker swapping={picker.swapping} onClose={() => setPicker(undefined)} />}
      {playing && <MovementPlayer exercise={playing} onClose={() => setPlaying(undefined)} />}
    </div>
  )
}
