import { useState } from 'react'
import { HeartPulse } from 'lucide-react'
import { CARLOS, demoState } from '../data/seed'
import { addEvent, useStore } from '../lib/store'
import { targets } from '../lib/calc'
import { todayKey } from '../lib/dates'
import type { Profile } from '../types'
import { BiometricFields, GoalFields, NutritionFields, validProfile } from '../components/ProfileFields'

export default function Onboarding({ onDone }: { onDone: () => void }) {
  const { state, update } = useStore()
  const rerun = state.foodLog.length > 0 || state.sessions.length > 1
  const [step, setStep] = useState(0)
  const [confirmDemo, setConfirmDemo] = useState(false)
  const [draft, setDraft] = useState<Profile>(
    rerun ? state.profile : { ...CARLOS, name: '', age: 0, height: 0, weight: 0 },
  )
  const set = (patch: Partial<Profile>) => setDraft({ ...draft, ...patch })
  const preview = targets(draft)

  const finish = () => {
    update((s) => addEvent({
      ...s,
      onboarded: true,
      profile: draft,
      overrides: {},
      weights: [...s.weights.filter((w) => rerun && w.date !== todayKey()), { date: todayKey(), kg: draft.weight }],
    }, `Profile calibrated for ${draft.name}.`))
    onDone()
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4">
      <div className="card space-y-4">
        <div className="flex items-center gap-2 border-b border-[#E3E9E4] pb-3">
          <HeartPulse className="text-[#176B52]" />
          <h1 className="text-xl font-bold text-[#17231F]">MySihat</h1>
          {step > 0 && <span className="chip ml-auto">{step < 4 ? `Step ${step} of 3` : 'Preview'}</span>}
        </div>

        {step === 0 && <>
          <p className="text-[#17231F]">
            MySihat is a beginner-friendly educational wellbeing companion. It does <strong>not</strong> diagnose illness or injury, and all targets are rough estimates.
          </p>
          <p className="muted">
            Your diary and workout data stay in this browser’s local storage (clearing browser data or switching devices removes it; there is no cloud sync).
          </p>
        </>}
        {step === 1 && <>
          <h2 className="h2">About you</h2>
          <p className="text-xs text-[#68756E]">
            Age, height, and weight are used only to estimate resting energy and nutrition targets. Sex is not collected, so the formula uses a midpoint constant.
          </p>
          <BiometricFields value={draft} onChange={set} />
        </>}
        {step === 2 && <>
          <h2 className="h2">Goal and activity</h2>
          <p className="text-xs text-[#68756E]">
            Activity level scales your estimated daily energy needs, and your goal adjusts calories and protein slightly.
          </p>
          <GoalFields value={draft} onChange={set} />
        </>}
        {step === 3 && <>
          <h2 className="h2">Nutrition and Sugar Guard</h2>
          <p className="text-xs text-[#68756E]">
            Choose a daily sugar guideline and any dietary preference for meal suggestions. You can edit these anytime in Profile.
          </p>
          <NutritionFields value={draft} onChange={set} />
        </>}
        {step === 4 && <>
          <h2 className="h2">Your estimated daily targets</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {[['Calories', preview.kcal, 'kcal'], ['Protein', preview.protein, 'g'], ['Carbs', preview.carbs, 'g'],
              ['Fat', preview.fat, 'g'], ['Free sugar cap', preview.sugar, 'g']].map(([label, v, unit]) => (
              <div key={label} className="rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3">
                <p className="text-xs text-[#68756E]">{label}</p>
                <p className="text-lg font-bold text-[#17231F] tabular-nums">{v} <span className="text-sm font-normal text-[#68756E]">{unit}</span></p>
              </div>
            ))}
          </div>
          <p className="muted">Educational estimates only, not medical prescriptions. A campus dietitian can give personal advice.</p>
        </>}

        <div className="flex justify-between gap-2 pt-1">
          <button className="btn" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</button>
          {step < 4
            ? <button className="btn btn-primary" disabled={step === 1 && !validProfile(draft)} onClick={() => setStep(step + 1)}>
                {step === 0 ? 'I understand, continue' : 'Next'}
              </button>
            : <button className="btn btn-primary" onClick={finish}>Start MySihat Journey</button>}
        </div>

        {!confirmDemo ? (
          <button
            className="w-full cursor-pointer text-sm text-[#68756E] underline hover:text-[#17231F]"
            onClick={() => {
              if (rerun) { setConfirmDemo(true); return }
              update(demoState)
              onDone()
            }}
          >
            Demo preset: skip and load Carlos sample data
          </button>
        ) : (
          <div className="rounded-xl border border-[#D99A32]/40 bg-[#D99A32]/10 p-3 text-center text-xs text-[#7A5212]">
            <p className="mb-2">Replace your existing browser data with the Carlos demo preset?</p>
            <div className="flex justify-center gap-2">
              <button className="btn !min-h-[34px] !bg-[#176B52] !text-white !border-[#176B52]" onClick={() => { update(demoState); onDone() }}>
                Confirm demo load
              </button>
              <button className="btn !min-h-[34px]" onClick={() => setConfirmDemo(false)}>Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
