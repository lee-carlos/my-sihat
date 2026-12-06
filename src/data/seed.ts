import type { AppState, Meal, Profile, Session, WeeklyPlanDay, WeeklyPlanItem } from '../types'
import { addDays, fromKey, todayKey, uid } from '../lib/dates'
import { foodById } from './foods'
import { previousSets } from '../lib/calc'

export const CARLOS: Profile = {
  name: 'Carlos', age: 21, height: 168, weight: 55,
  goal: 'muscle', activity: 'moderate', sugarCap: 50, diet: 'none',
}

const rows = (n: number, weight: number, reps: number, done: boolean) =>
  Array.from({ length: n }, () => ({ weight, reps, done }))

const item = (exerciseId: string, n: number, weight: number, reps: number, done = true) =>
  ({ uid: uid(), exerciseId, sets: rows(n, weight, reps, done), note: '' })

/** Today's planned session (nothing ticked yet). */
export const plannedSession = (date = todayKey(), history: Session[] = []): Session => ({
  date,
  title: 'Back & Biceps',
  items: ['lat-pulldown', 'seated-row', 'db-curl', 'hammer-curl'].map((id) => {
    const last = previousSets(history, id, date)
    const planned = item(id, 3, 0, 12, false)
    return last.length ? { ...planned, sets: last.map((s) => ({ ...s, done: false })) } : planned
  }),
})

const planItem = (exerciseId: string, setsCount = 3, reps = 12): WeeklyPlanItem => ({
  uid: uid(),
  exerciseId,
  setsCount,
  mode: 'follow',
  weight: 0,
  reps,
})

export function defaultWeeklyPlan(todaySession?: Session, today = todayKey()): WeeklyPlanDay[] {
  const todayDow = fromKey(today).getDay()
  const templates: { title: string; items: WeeklyPlanItem[] }[] = [
    { title: 'Rest & Recovery', items: [] },
    {
      title: 'Back & Biceps',
      items: [planItem('lat-pulldown'), planItem('seated-row'), planItem('db-curl'), planItem('hammer-curl')],
    },
    {
      title: 'Push (Chest, Shoulders & Triceps)',
      items: [planItem('bench-press', 3, 10), planItem('ohp', 3, 10), planItem('pushdown', 3, 12)],
    },
    { title: 'Rest & Light Mobility', items: [] },
    {
      title: 'Legs & Glutes',
      items: [planItem('squat', 3, 10), planItem('rdl', 3, 10), planItem('hip-thrust', 3, 10)],
    },
    {
      title: 'Upper Body & Core',
      items: [planItem('pull-up', 3, 8), planItem('lat-raise', 3, 12), planItem('plank', 3, 45)],
    },
    { title: 'Forearms & Calves', items: [planItem('wrist-curl', 3, 15), planItem('calf-raise', 3, 15)] },
  ]

  return Array.from({ length: 7 }, (_, day) => {
    if (day === todayDow && todaySession) {
      return {
        day,
        title: todaySession.title,
        items: todaySession.items.map((i) => ({
          uid: i.uid,
          exerciseId: i.exerciseId,
          setsCount: Math.max(1, i.sets.length),
          mode: 'follow',
          weight: i.sets[0]?.weight ?? 0,
          reps: i.sets[0]?.reps ?? 12,
        })),
      }
    }
    const tpl = templates[day]
    return { day, title: tpl.title, items: tpl.items.map((x) => ({ ...x, uid: uid() })) }
  })
}

export function buildSessionFromPlan(dayPlan: WeeklyPlanDay, date: string, history: Session[]): Session {
  return {
    date,
    title: dayPlan.title.trim() || 'Workout',
    items: dayPlan.items.map((p) => {
      const prev = previousSets(history, p.exerciseId, date)
      const count = Math.max(1, Math.min(8, p.setsCount))
      const sets = Array.from({ length: count }, (_, idx) => {
        if (p.mode === 'custom') return { weight: p.weight, reps: p.reps, done: false }
        const ref = prev[idx] ?? prev[0]
        return ref ? { weight: ref.weight, reps: ref.reps, done: false } : { weight: p.weight, reps: p.reps || 12, done: false }
      })
      return { uid: uid(), exerciseId: p.exerciseId, sets, note: '' }
    }),
  }
}

export function emptyState(profile: Profile = CARLOS): AppState {
  return {
    onboarded: false,
    profile,
    overrides: {},
    foodLog: [],
    sessions: [plannedSession()],
    weights: [{ date: todayKey(), kg: profile.weight }],
    events: [],
  }
}

export function demoState(): AppState {
  const today = todayKey()
  const day = (n: number) => addDays(today, -n)

  const eat = (n: number, meal: Meal, id: string, portion = 1) => {
    const f = foodById(id)
    return { id: uid(), date: day(n), meal, name: f.name, portion, base: f }
  }

  const foodLog = [
    // today: breakfast and lunch only, so there is a protein gap to close
    eat(0, 'Breakfast', 'egg', 2), eat(0, 'Breakfast', 'soy-milk', 1.25), eat(0, 'Breakfast', 'roti-canai'),
    eat(0, 'Lunch', 'chicken-rice'), eat(0, 'Lunch', 'teh-o'),
    // last six days
    ...[1, 2, 3, 4, 5, 6].flatMap((n) => [
      eat(n, 'Breakfast', 'egg', 2), eat(n, 'Lunch', 'chicken-rice'),
      eat(n, 'Dinner', 'fish-rice'), eat(n, 'Snacks', 'yogurt'),
    ]),
    // an older 11-day run, for "longest streak"
    ...Array.from({ length: 11 }, (_, i) => eat(10 + i, 'Lunch', 'nasi-lemak')),
  ]

  const past = (n: number, title: string, items: Session['items']): Session => ({ date: day(n), title, items })

  const history = [
    past(6, 'Forearms & Calves', [item('wrist-curl', 3, 10, 15), item('calf-raise', 3, 30, 15)]),
    past(5, 'Calves', [item('calf-raise', 4, 30, 15)]),
    past(4, 'Back & Biceps', [
        item('lat-pulldown', 3, 40, 15), item('seated-row', 3, 35, 12),
        item('db-curl', 3, 8, 12), item('hammer-curl', 3, 8, 12),
      ]),
    past(2, 'Push', [item('bench-press', 3, 40, 10), item('ohp', 3, 12, 10), item('pushdown', 3, 20, 12)]),
    past(1, 'Legs', [item('squat', 3, 50, 10), item('rdl', 3, 45, 10), item('hip-thrust', 3, 60, 10)]),
  ]

  return {
    onboarded: true,
    profile: CARLOS,
    overrides: {},
    foodLog,
    sessions: [...history, plannedSession(today, history)],
    weights: [
      { date: day(28), kg: 53.8 }, { date: day(21), kg: 54.1 },
      { date: day(14), kg: 54.5 }, { date: day(7), kg: 54.8 }, { date: today, kg: 55 },
    ],
    events: [{ id: uid(), time: new Date().toISOString(), text: 'Carlos demo data loaded.' }],
  }
}
