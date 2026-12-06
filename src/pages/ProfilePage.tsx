import { useState } from 'react'
import { RotateCcw, UserCog } from 'lucide-react'
import { BiometricFields, GoalFields, NutritionFields, validProfile } from '../components/ProfileFields'
import { demoState } from '../data/seed'
import { bmi, bmr, currentStreak, lastNDays, longestStreak, nutritionDays, targets, workoutDays } from '../lib/calc'
import { fromKey } from '../lib/dates'
import { addEvent, useStore } from '../lib/store'
import type { Profile, Targets } from '../types'

const FIELDS: [keyof Targets, string][] = [
  ['kcal', 'Calories (kcal)'], ['protein', 'Protein (g)'], ['carbs', 'Carbs (g)'], ['fat', 'Fat (g)'], ['sugar', 'Sugar cap (g)'],
]

export default function ProfilePage({ rerun }: { rerun: () => void }) {
  const { state, update, today } = useStore()
  const [draft, setDraft] = useState<Profile>(state.profile)
  const [saved, setSaved] = useState(false)
  const [confirmReset, setConfirmReset] = useState(false)
  const valid = validProfile(draft)
  const preview = targets(valid ? draft : state.profile, state.overrides)
  const shown = valid ? draft : state.profile
  const set = (patch: Partial<Profile>) => { setDraft({ ...draft, ...patch }); setSaved(false) }

  const save = () => {
    update((s) => addEvent({
      ...s,
      profile: draft,
      weights: draft.weight === s.profile.weight ? s.weights
        : [...s.weights.filter((w) => w.date !== today), { date: today, kg: draft.weight }],
    }, 'Profile updated. Targets, readiness and workout advice recalculated.'))
    setSaved(true)
  }

  const override = (key: keyof Targets, value: string) =>
    update((s) => {
      const overrides = { ...s.overrides }
      if (Number(value) > 0) overrides[key] = Number(value)
      else delete overrides[key]
      return { ...s, overrides }
    })

  const food = nutritionDays(state)
  const gym = workoutDays(state)
  const all = new Set([...food, ...gym])
  const week = lastNDays(today)

  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <h2 className="h2">Personal biometrics</h2>
        <BiometricFields value={draft} onChange={set} />
        <div className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3 text-xs text-[#68756E] space-y-1">
          <p className="tabular-nums text-[#17231F] font-medium">
            Estimated BMI {bmi(shown).toFixed(1)} · Resting energy (BMR) ~{Math.round(bmr(shown))} kcal/day
          </p>
          <p>
            BMI is a rough screening measure and does not distinguish muscle from fat. BMR estimates resting energy needs only—not your daily calorie target—and uses a midpoint constant because sex is not collected.
          </p>
        </div>
        <h2 className="h2 pt-1">Goal and nutrition</h2>
        <p className="text-xs text-[#68756E]">
          Activity level scales your resting energy estimate, and your goal adds or subtracts ~300 kcal (no deficit is applied when BMI is under 18.5).
        </p>
        <GoalFields value={draft} onChange={set} />
        <NutritionFields value={draft} onChange={set} />
        <div className="flex items-center gap-3 pt-1">
          <button className="btn btn-primary" disabled={!valid} onClick={save}>Save changes</button>
          {saved && <span className="text-sm font-medium text-[#176B52]">Saved</span>}
        </div>
      </div>

      <div className="card space-y-3">
        <h2 className="h2">Daily targets (estimates)</h2>
        <p className="muted">Calculated automatically from your profile. Type a number to override, or clear it to return to automatic.</p>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {FIELDS.map(([key, label]) => (
            <label key={key}>
              <span className="label">{label}</span>
              <input className="input tabular-nums" type="number" min={0} placeholder={String(preview[key])}
                value={state.overrides[key] ?? ''} onChange={(e) => override(key, e.target.value)} />
            </label>
          ))}
        </div>
        <button className="btn" disabled={!Object.keys(state.overrides).length} onClick={() => update((s) => ({ ...s, overrides: {} }))}>
          Reset to automatic
        </button>
      </div>

      <div className="card space-y-2 text-sm">
        <h2 className="h2">Streak and consistency</h2>
        <p className="tabular-nums">Current streak: <strong>{currentStreak(all, today)} days</strong> · Longest: <strong>{longestStreak(all)} days</strong></p>
        <p className="tabular-nums">This week: nutrition logged <strong>{week.filter((d) => food.has(d)).length}/7</strong> days, workouts <strong>{week.filter((d) => gym.has(d)).length}/7</strong> days</p>
        <h3 className="pt-1 font-semibold">Weight check-ins</h3>
        <p className="text-xs text-[#68756E]">Body weight fluctuates naturally and is only one optional reference—habits, energy, and consistency matter too.</p>
        <ul>
          {[...state.weights].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8).map((w) => (
            <li key={w.date} className="flex justify-between border-t border-[#E3E9E4] py-1.5 tabular-nums">
              <span>{fromKey(w.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
              <span>{w.kg} kg</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="card space-y-3">
        <h2 className="h2">Browser storage &amp; demo controls</h2>
        <p className="text-xs text-[#68756E]">
          Your profile, diary, and workouts are saved locally in this browser only (`localStorage`). Clearing site data or switching browsers/devices will not carry your history over.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn" onClick={rerun}><UserCog size={16} /> Re-run First-Login Onboarding</button>
          {!confirmReset ? (
            <button className="btn" onClick={() => setConfirmReset(true)}>
              <RotateCcw size={16} /> Reset Demo Data (Carlos Preset)
            </button>
          ) : (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#C94C4C]/35 bg-[#C94C4C]/10 px-3 py-2 text-xs text-[#8F2828]">
              <span>Replace all saved browser data with the Carlos demo?</span>
              <button
                className="btn !min-h-[34px] !border-[#C94C4C] !bg-[#C94C4C] !px-2.5 !text-xs !text-white"
                onClick={() => {
                  const fresh = demoState()
                  update(() => fresh)
                  setDraft(fresh.profile)
                  setConfirmReset(false)
                }}
              >
                Confirm reset
              </button>
              <button className="btn !min-h-[34px] !px-2.5 !text-xs" onClick={() => setConfirmReset(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
