import { useState } from 'react'
import { AlertTriangle, Minus, Plus, Trash2 } from 'lucide-react'
import { EXERCISES, exerciseById } from '../data/exercises'
import { MUSCLES } from '../data/muscles'
import { buildSessionFromPlan, defaultWeeklyPlan } from '../data/seed'
import { previousSets, weightGapWarning } from '../lib/calc'
import { fromKey, uid } from '../lib/dates'
import { addEvent, updateToday, useStore } from '../lib/store'
import type { WeeklyPlanDay, WeeklyPlanItem } from '../types'
import { Modal } from './ui'

const DAYS_ORDER = [
  { day: 1, short: 'Mon', full: 'Monday' },
  { day: 2, short: 'Tue', full: 'Tuesday' },
  { day: 3, short: 'Wed', full: 'Wednesday' },
  { day: 4, short: 'Thu', full: 'Thursday' },
  { day: 5, short: 'Fri', full: 'Friday' },
  { day: 6, short: 'Sat', full: 'Saturday' },
  { day: 0, short: 'Sun', full: 'Sunday' },
]

export default function WeeklyPlanModal({ onClose }: { onClose: () => void }) {
  const { state, update, today } = useStore()
  const todaySession = state.sessions.find((s) => s.date === today)
  const todayDow = fromKey(today).getDay()

  const [plan, setPlan] = useState<WeeklyPlanDay[]>(() =>
    (state.weeklyPlan ?? defaultWeeklyPlan(todaySession, today)).map((d) => ({
      ...d,
      items: d.items.map((i) => ({ ...i })),
    })),
  )
  const [activeDay, setActiveDay] = useState<number>(todayDow)
  const [applyToday, setApplyToday] = useState(true)
  const [confirmRiskySave, setConfirmRiskySave] = useState(false)

  const currentDay = plan.find((d) => d.day === activeDay)!

  const referenceFor = (exerciseId: string) => {
    const prev = previousSets(state.sessions, exerciseId, today)
    if (prev.length) return { weight: prev[0].weight, reps: prev[0].reps, hasHistory: true }
    const todayMatch = todaySession?.items.find((i) => i.exerciseId === exerciseId)
    if (todayMatch?.sets.length && todayMatch.sets[0].weight > 0) {
      return { weight: todayMatch.sets[0].weight, reps: todayMatch.sets[0].reps, hasHistory: true }
    }
    return { weight: 0, reps: 12, hasHistory: false }
  }

  const updateDay = (patch: Partial<WeeklyPlanDay>) => {
    setConfirmRiskySave(false)
    setPlan((prev) => prev.map((d) => (d.day === activeDay ? { ...d, ...patch } : d)))
  }

  const updateItem = (uidKey: string, patch: Partial<WeeklyPlanItem>) => {
    setConfirmRiskySave(false)
    updateDay({
      items: currentDay.items.map((i) => (i.uid === uidKey ? { ...i, ...patch } : i)),
    })
  }

  const addMovement = () => {
    const used = new Set(currentDay.items.map((i) => i.exerciseId))
    const nextEx = EXERCISES.find((e) => !used.has(e.id)) ?? EXERCISES[0]
    const ref = referenceFor(nextEx.id)
    updateDay({
      items: [
        ...currentDay.items,
        {
          uid: uid(),
          exerciseId: nextEx.id,
          setsCount: 3,
          mode: 'follow',
          weight: ref.weight,
          reps: ref.reps,
        },
      ],
    })
  }

  const riskyWarnings = plan.flatMap((d) =>
    d.items
      .filter((i) => i.mode === 'custom')
      .map((i) => {
        const ref = referenceFor(i.exerciseId)
        const warn = weightGapWarning(i.weight, ref.weight)
        return warn ? { day: d.day, name: exerciseById(i.exerciseId).name, warn } : null
      })
      .filter((x): x is NonNullable<typeof x> => x !== null),
  )

  const commitSave = () => {
    const todayPlan = plan.find((d) => d.day === todayDow)
    update((s) => {
      let next: typeof s = { ...s, weeklyPlan: plan }
      if (applyToday && todayPlan) {
        const rebuilt = buildSessionFromPlan(todayPlan, today, s.sessions)
        next = updateToday(next, (existing) => {
          // Preserve sets already ticked as done on matching exercises
          const mergedItems = rebuilt.items.map((newItem) => {
            const old = existing.items.find((o) => o.exerciseId === newItem.exerciseId)
            if (!old) return newItem
            const doneSets = old.sets.filter((set) => set.done)
            if (!doneSets.length) return { ...newItem, note: old.note }
            const remainingCount = Math.max(0, newItem.sets.length - doneSets.length)
            return {
              ...newItem,
              sets: [...doneSets, ...newItem.sets.slice(0, remainingCount)],
              note: old.note,
            }
          })
          return { ...existing, title: rebuilt.title, items: mergedItems }
        })
      }
      return addEvent(next, 'Updated weekly exercise plan.')
    })
    onClose()
  }

  const handleSave = () => {
    if (riskyWarnings.length > 0 && !confirmRiskySave) {
      setConfirmRiskySave(true)
      return
    }
    commitSave()
  }

  return (
    <Modal title="Edit Weekly Exercise Plan" onClose={onClose}>
      <div className="space-y-4">
        <div className="grid grid-cols-7 gap-1" role="tablist" aria-label="Days of week">
          {DAYS_ORDER.map(({ day, short }) => {
            const dPlan = plan.find((d) => d.day === day)!
            const active = activeDay === day
            const isToday = day === todayDow
            return (
              <button
                key={day}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveDay(day)}
                className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center rounded-xl border px-1 py-1.5 text-xs transition-colors ${
                  active
                    ? 'border-[#176B52] bg-[#176B52] text-white'
                    : 'border-[#E3E9E4] bg-[#F7F8F4] text-[#17231F] hover:bg-[#E7F0E9]'
                }`}
              >
                <span className="font-semibold">{short}</span>
                <span className={`text-[10px] tabular-nums ${active ? 'text-white/85' : 'text-[#68756E]'}`}>
                  {isToday ? 'Today' : dPlan.items.length ? `${dPlan.items.length} ex` : 'Rest'}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <label className="flex-1">
            <span className="label">
              {DAYS_ORDER.find((d) => d.day === activeDay)?.full} workout focus
            </span>
            <input
              className="input"
              value={currentDay.title}
              maxLength={50}
              onChange={(e) => updateDay({ title: e.target.value })}
              placeholder="e.g. Back & Biceps or Rest Day"
            />
          </label>
          {currentDay.items.length > 0 && (
            <button
              type="button"
              className="btn !text-xs"
              onClick={() => updateDay({ title: 'Rest & Recovery', items: [] })}
            >
              Set Rest Day
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {!currentDay.items.length && (
            <p className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-4 text-center text-sm text-[#68756E]">
              Rest day — no exercises scheduled. Add a movement below if you want to train on this day.
            </p>
          )}

          {currentDay.items.map((item) => {
            const ex = exerciseById(item.exerciseId)
            const ref = referenceFor(item.exerciseId)
            const warn = item.mode === 'custom' ? weightGapWarning(item.weight, ref.weight) : null

            return (
              <div key={item.uid} className="space-y-2.5 rounded-xl border border-[#E3E9E4] bg-[#F7F8F4]/70 p-3">
                <div className="flex items-start gap-2">
                  <div className="flex-1">
                    <label className="label">Movement</label>
                    <select
                      className="input"
                      value={item.exerciseId}
                      onChange={(e) => {
                        const nextId = e.target.value
                        const nextRef = referenceFor(nextId)
                        updateItem(item.uid, {
                          exerciseId: nextId,
                          weight: item.mode === 'follow' ? nextRef.weight : item.weight,
                          reps: item.mode === 'follow' ? nextRef.reps : item.reps,
                        })
                      }}
                    >
                      {EXERCISES.map((opt) => (
                        <option key={opt.id} value={opt.id}>
                          {opt.name} ({opt.muscles.map((m) => MUSCLES[m].name).join(', ')})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="btn mt-5 !min-h-[42px] !min-w-[42px] !p-2"
                    aria-label={`Remove ${ex.name} from day`}
                    onClick={() => updateDay({ items: currentDay.items.filter((i) => i.uid !== item.uid) })}
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-[#68756E]">Sets:</span>
                    <button
                      type="button"
                      className="btn !min-h-[34px] !min-w-[34px] !p-1"
                      disabled={item.setsCount <= 1}
                      onClick={() => updateItem(item.uid, { setsCount: Math.max(1, item.setsCount - 1) })}
                      aria-label="Fewer sets"
                    >
                      <Minus size={13} />
                    </button>
                    <span className="w-6 text-center text-sm font-semibold tabular-nums">{item.setsCount}</span>
                    <button
                      type="button"
                      className="btn !min-h-[34px] !min-w-[34px] !p-1"
                      disabled={item.setsCount >= 8}
                      onClick={() => updateItem(item.uid, { setsCount: Math.min(8, item.setsCount + 1) })}
                      aria-label="More sets"
                    >
                      <Plus size={13} />
                    </button>
                  </div>

                  <div className="inline-flex rounded-xl border border-[#E3E9E4] bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => updateItem(item.uid, { mode: 'follow', weight: ref.weight, reps: ref.reps })}
                      className={`min-h-[32px] cursor-pointer rounded-lg px-2.5 text-xs font-medium transition-colors ${
                        item.mode === 'follow' ? 'bg-[#176B52] text-white' : 'text-[#68756E] hover:text-[#17231F]'
                      }`}
                    >
                      Follow existing
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateItem(item.uid, {
                          mode: 'custom',
                          weight: item.weight || ref.weight,
                          reps: item.reps || ref.reps,
                        })
                      }
                      className={`min-h-[32px] cursor-pointer rounded-lg px-2.5 text-xs font-medium transition-colors ${
                        item.mode === 'custom' ? 'bg-[#176B52] text-white' : 'text-[#68756E] hover:text-[#17231F]'
                      }`}
                    >
                      Custom weight &amp; reps
                    </button>
                  </div>
                </div>

                {item.mode === 'follow' ? (
                  <p className="text-xs text-[#68756E] tabular-nums">
                    {ref.hasHistory
                      ? `Follows your existing load: ${ref.weight} kg × ${ref.reps} reps`
                      : 'No prior log yet — starts at 0 kg × 12 reps until you log your first session.'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <label>
                        <span className="label">Target weight (kg)</span>
                        <input
                          className="input tabular-nums"
                          type="number"
                          min={0}
                          step={0.5}
                          value={item.weight}
                          onChange={(e) => updateItem(item.uid, { weight: Math.max(0, Number(e.target.value)) })}
                        />
                      </label>
                      <label>
                        <span className="label">Target reps</span>
                        <input
                          className="input tabular-nums"
                          type="number"
                          min={1}
                          value={item.reps}
                          onChange={(e) => updateItem(item.uid, { reps: Math.max(1, Math.round(Number(e.target.value))) })}
                        />
                      </label>
                    </div>
                    <p className="text-xs text-[#68756E] tabular-nums">
                      Existing reference: {ref.hasHistory ? `${ref.weight} kg × ${ref.reps} reps` : 'None logged yet'}
                    </p>
                    {warn && (
                      <div className="space-y-2 rounded-xl border border-[#C94C4C]/40 bg-[#C94C4C]/10 p-2.5 text-xs text-[#8F2828]">
                        <p className="flex items-start gap-1.5 font-medium">
                          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
                          <span>{warn.message}</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          <button
                            type="button"
                            className="btn !min-h-[30px] !border-[#176B52] !bg-[#176B52] !px-2.5 !py-1 !text-xs !text-white"
                            onClick={() => updateItem(item.uid, { weight: warn.safeWeight })}
                          >
                            Use safer {warn.safeWeight} kg
                          </button>
                          <button
                            type="button"
                            className="btn !min-h-[30px] !px-2.5 !py-1 !text-xs"
                            onClick={() => updateItem(item.uid, { mode: 'follow', weight: ref.weight, reps: ref.reps })}
                          >
                            Follow existing
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          <button type="button" className="btn w-full" onClick={addMovement}>
            <Plus size={15} /> Add Movement to {DAYS_ORDER.find((d) => d.day === activeDay)?.short}
          </button>
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-xs text-[#17231F]">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[#176B52]"
            checked={applyToday}
            onChange={(e) => setApplyToday(e.target.checked)}
          />
          <span>Update today’s workout list immediately when saving</span>
        </label>

        {confirmRiskySave && riskyWarnings.length > 0 && (
          <div className="space-y-2 rounded-xl border border-[#C94C4C]/45 bg-[#C94C4C]/10 p-3 text-xs text-[#8F2828]">
            <p className="font-semibold">
              Injury risk warning: {riskyWarnings.length} planned movement{riskyWarnings.length > 1 ? 's' : ''} ({riskyWarnings.map((r) => r.name).join(', ')}) have a large weight jump.
            </p>
            <p>Consider using a smaller increase (+2.5 kg) or lighter warm-up sets before saving.</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="btn !min-h-[36px] !border-[#C94C4C] !bg-[#C94C4C] !text-xs !text-white"
                onClick={commitSave}
              >
                Save anyway
              </button>
              <button
                type="button"
                className="btn !min-h-[36px] !text-xs"
                onClick={() => {
                  setActiveDay(riskyWarnings[0].day)
                  setConfirmRiskySave(false)
                }}
              >
                Review weights
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-end gap-2 border-t border-[#E3E9E4] pt-3">
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="button" className="btn btn-primary" onClick={handleSave}>Save Weekly Plan</button>
        </div>
      </div>
    </Modal>
  )
}
