import { useState } from 'react'
import { ChevronDown, Copy, HelpCircle, Minus, Plus, Trash2 } from 'lucide-react'
import AddFoodModal from '../components/AddFoodModal'
import { GOALS } from '../components/ProfileFields'
import SihatChat from '../components/SihatChat'
import { Bar } from '../components/ui'
import { dayTotals, targets } from '../lib/calc'
import { uid } from '../lib/dates'
import { useStore } from '../lib/store'
import type { FoodEntry, Meal } from '../types'

export default function FoodPage({ editTargets }: { editTargets: () => void }) {
  const { state, update, today } = useStore()
  const [date, setDate] = useState(today)
  const [adding, setAdding] = useState(false)
  const [explainIndicators, setExplainIndicators] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const goal = targets(state.profile, state.overrides)
  const eaten = dayTotals(state.foodLog, date)
  const sugarColor = eaten.sugar > goal.sugar ? '#C94C4C' : eaten.sugar >= goal.sugar * 0.8 ? '#D99A32' : '#176B52'
  const entries = state.foodLog.filter((f) => f.date === date)

  const change = (id: string, fn: (e: FoodEntry) => FoodEntry[]) =>
    update((s) => ({ ...s, foodLog: s.foodLog.flatMap((e) => (e.id === id ? fn(e) : [e])) }))

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2.5">
        <strong className="text-[#17231F]">{state.profile.name}</strong>
        <span className="chip">{GOALS[state.profile.goal]}</span>
        <button className="cursor-pointer text-sm font-medium text-[#176B52] underline hover:text-[#104B3C]" onClick={editTargets}>
          Edit targets in Profile
        </button>
        <input type="date" className="input !w-auto sm:ml-auto tabular-nums" value={date} max={today}
          onChange={(e) => setDate(e.target.value || today)} aria-label="Diary date" />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="h2">Macronutrients</h2>
            <span className="text-xs text-[#68756E]">Estimated daily targets</span>
          </div>
          <Bar label="Calories" value={eaten.kcal} max={goal.kcal} unit="kcal" />
          <Bar label="Protein" value={eaten.protein} max={goal.protein} unit="g" />
          <Bar label="Carbohydrates" value={eaten.carbs} max={goal.carbs} unit="g" />
          <Bar label="Fat" value={eaten.fat} max={goal.fat} unit="g" />
        </div>
        <div className="card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="h2">Malaysia Sugar Guard</h2>
            <button
              className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-[#176B52] underline"
              onClick={() => setExplainIndicators(!explainIndicators)}
              aria-expanded={explainIndicators}
            >
              <HelpCircle size={13} /> What do these mean?
              <ChevronDown size={13} className={`transition-transform ${explainIndicators ? 'rotate-180' : ''}`} />
            </button>
          </div>
          <Bar
            label={`Sugar (${eaten.sugar > goal.sugar ? 'Above limit' : eaten.sugar >= goal.sugar * 0.8 ? 'Approaching limit' : 'Within limit'})`}
            value={eaten.sugar}
            max={goal.sugar}
            unit="g"
            color={sugarColor}
          />
          {eaten.sugar >= goal.sugar * 0.8 && (
            <p className="text-sm font-medium" style={{ color: sugarColor === '#C94C4C' ? '#8F2828' : '#7A5212' }}>
              {eaten.sugar > goal.sugar
                ? 'Above your daily sugar guideline. Lighter swaps like “kosong” drinks can help balance the rest of the day.'
                : 'Approaching your daily sugar guideline.'}
            </p>
          )}
          <Bar
            label={`Sodium (${eaten.sodium > goal.sodium ? 'Above limit' : 'Within limit'})`}
            value={eaten.sodium}
            max={goal.sodium}
            unit="mg"
            color={eaten.sodium > goal.sodium ? '#C94C4C' : '#68756E'}
          />
          <Bar label="Dietary fiber" value={eaten.fiber} max={goal.fiber} unit="g" />
          <Bar label="Iron" value={eaten.iron} max={goal.iron} unit="mg" />
          {explainIndicators && (
            <div className="space-y-1 rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] p-3 text-xs text-[#68756E]">
              <p><strong>Sugar Guard:</strong> Uses total sugar per logged item as a simple proxy against your daily free-sugar guideline (total sugar includes natural sugars, not only added sugar).</p>
              <p><strong>Sodium, Fiber &amp; Iron:</strong> Educational estimates from the built-in local food dataset, not a commercial lab database.</p>
            </div>
          )}
        </div>
      </div>

      <SihatChat date={date} />

      <div className="flex items-center justify-between pt-1">
        <h2 className="text-lg font-semibold text-[#17231F]">Food diary</h2>
        <button className="btn btn-primary" onClick={() => setAdding(true)}><Plus size={16} /> Add Food</button>
      </div>

      {(['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as Meal[]).map((meal) => (
        <div key={meal} className="card">
          <div className="flex items-center justify-between gap-2">
            <h3 className="h2">{meal}</h3>
            {!entries.some((e) => e.meal === meal) && (
              <button className="cursor-pointer text-xs font-medium text-[#176B52] underline" onClick={() => setAdding(true)}>
                + Add food
              </button>
            )}
          </div>
          {!entries.some((e) => e.meal === meal) && <p className="muted mt-1">Nothing logged for {meal.toLowerCase()} yet.</p>}
          {entries.filter((e) => e.meal === meal).map((e) => (
            <div key={e.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E3E9E4] py-2.5 first:border-0">
              <div>
                <p className="text-sm font-semibold text-[#17231F]">{e.name}</p>
                <div className="mt-1 flex flex-wrap gap-1.5 text-xs text-[#68756E] tabular-nums">
                  <span>{Math.round(e.base.kcal * e.portion)} kcal</span>
                  <span aria-hidden="true">·</span>
                  <span>P {Math.round(e.base.protein * e.portion)}g</span>
                  <span aria-hidden="true">·</span>
                  <span>C {Math.round(e.base.carbs * e.portion)}g</span>
                  <span aria-hidden="true">·</span>
                  <span>F {Math.round(e.base.fat * e.portion)}g</span>
                  <span aria-hidden="true">·</span>
                  <span className={e.base.sugar * e.portion > 15 ? 'font-medium text-[#7A5212]' : ''}>
                    Sugar {Math.round(e.base.sugar * e.portion)}g
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button className="btn !min-h-[40px] !min-w-[40px] !p-2" aria-label={`Smaller portion of ${e.name}`} disabled={e.portion <= 0.25}
                  onClick={() => change(e.id, (x) => [{ ...x, portion: x.portion - 0.25 }])}><Minus size={14} /></button>
                <span className="w-12 text-center text-sm tabular-nums">{Math.round(e.portion * 100) / 100}x</span>
                <button className="btn !min-h-[40px] !min-w-[40px] !p-2" aria-label={`Larger portion of ${e.name}`}
                  onClick={() => change(e.id, (x) => [{ ...x, portion: x.portion + 0.25 }])}><Plus size={14} /></button>
                <button className="btn !min-h-[40px] !min-w-[40px] !p-2" aria-label={`Duplicate ${e.name}`}
                  onClick={() => change(e.id, (x) => [x, { ...x, id: uid() }])}><Copy size={14} /></button>
                {confirmDelete === e.id ? (
                  <div className="flex items-center gap-1">
                    <button
                      className="btn !min-h-[40px] !border-[#C94C4C] !bg-[#C94C4C] !px-2.5 !text-xs !text-white"
                      onClick={() => { change(e.id, () => []); setConfirmDelete(null) }}
                    >
                      Remove
                    </button>
                    <button className="btn !min-h-[40px] !px-2 !text-xs" onClick={() => setConfirmDelete(null)}>
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button className="btn !min-h-[40px] !min-w-[40px] !p-2" aria-label={`Delete ${e.name}`}
                    onClick={() => setConfirmDelete(e.id)}><Trash2 size={14} /></button>
                )}
              </div>
            </div>
          ))}
        </div>
      ))}
      <p className="text-xs text-[#68756E]">
        Nutrition values are rough educational estimates from the built-in local food dataset, not a verified commercial database.
      </p>
      {adding && <AddFoodModal date={date} onClose={() => setAdding(false)} />}
    </div>
  )
}
