import { describe, expect, it } from 'vitest'
import { buildSessionFromPlan, demoState, emptyState, CARLOS } from '../data/seed'
import { conflicts, currentStreak, muscleInfo, proteinRatio, readiness, recommendMeals, suggest, targets, weightGapWarning, workoutDays, lastNDays, nutritionDays } from './calc'
import { parseSpeech } from './voice'
import { todayKey, uid } from './dates'

const today = todayKey()

describe('targets', () => {
  it('gives no calorie deficit to an underweight profile', () => {
    const thin = { ...CARLOS, weight: 48 }
    expect(targets({ ...thin, goal: 'fatloss' }).kcal).toBe(targets({ ...thin, goal: 'maintain' }).kcal)
  })
  it('respects manual overrides', () => {
    expect(targets(CARLOS, { protein: 120 }).protein).toBe(120)
  })
})

describe('demo data', () => {
  const s = demoState()
  const m = muscleInfo(s.sessions, proteinRatio(s, today), today)

  it('shows all four recovery colours', () => {
    expect(m.lats.status).toBe('ready')
    expect(m.biceps.status).toBe('ready')
    expect(m.pectorals.status).toBe('recovering')
    expect(m.quadriceps.status).toBe('rest')
    expect(m.abs.status).toBe('untrained')
  })
  it('has readiness near 78%', () => {
    expect(readiness(s, today).score).toBeGreaterThanOrEqual(75)
    expect(readiness(s, today).score).toBeLessThanOrEqual(81)
  })
  it('has a 7-day streak with 5 workout days', () => {
    expect(currentStreak(nutritionDays(s), today)).toBe(7)
    expect(lastNDays(today).filter((d) => workoutDays(s).has(d)).length).toBe(5)
  })
  it('recommends a deload after a 3x15 peak', () => {
    const tip = suggest(s, today)
    expect(tip.mode).toBe('deload')
    if (tip.mode === 'deload') expect(tip.weight).toBe(40)
  })
  it('recommends reducing sets or reps when target muscles are not ready', () => {
    const session = s.sessions.find((x) => x.date === today)!
    const withBench = {
      ...s,
      sessions: s.sessions.map((x) =>
        x.date === today ? { ...session, items: [{ uid: 'bench-today', exerciseId: 'bench-press', sets: [{ weight: 40, reps: 10, done: false }], note: '' }] } : x),
    }
    const tip = suggest(withBench, today)
    expect(tip.mode).toBe('reduce')
    if (tip.mode === 'reduce') expect(tip.muscles).toContain('Pectorals')
  })
  it('warns when two vertical pulls are in one session', () => {
    const session = s.sessions.find((x) => x.date === today)!
    expect(conflicts(session)).toHaveLength(0)
    const more = { ...session, items: [...session.items, { uid: uid(), exerciseId: 'pull-up', sets: [], note: '' }] }
    expect(conflicts(more)[0].pattern).toBe('vertical-pull')
  })
  it('recommends only vegetarian meals to vegetarians', () => {
    const v = { ...s, profile: { ...s.profile, diet: 'vegetarian' as const } }
    expect(recommendMeals(v, today).every((r) => r.food.vegetarian)).toBe(true)
  })
})

describe('new user', () => {
  it('gets no sugar or protein credit before logging food', () => {
    expect(readiness(emptyState(), today).score).toBe(50)
  })
  it('has no invented weights in the first plan', () => {
    expect(emptyState().sessions[0].items.every((i) => i.sets.every((x) => x.weight === 0))).toBe(true)
  })
  it('starts with every muscle untrained', () => {
    const m = muscleInfo(emptyState().sessions, 0, today)
    expect(Object.values(m).every((x) => x.status === 'untrained')).toBe(true)
  })
})

describe('voice parser', () => {
  const ids = (t: string) => parseSpeech(t).map((r) => [r.food.id, r.portion])
  it('reads English', () => {
    expect(ids('I had two boiled eggs and a glass of teh tarik')).toEqual([['egg', 2], ['teh-tarik', 1]])
  })
  it('reads Bahasa Melayu', () => {
    expect(ids('Saya makan nasi lemak dengan teh o kosong')).toEqual([['nasi-lemak', 1], ['teh-o', 1]])
  })
  it('reads Bahasa Indonesia', () => {
    expect(ids('Aku makan dua butir telur dan setengah porsi mie goreng')).toEqual([['egg', 2], ['mee-goreng', 0.5]])
  })
  it('returns nothing for unknown text', () => {
    expect(ids('hello there')).toEqual([])
  })
})

describe('weekly plan & weight-gap alerts', () => {
  it('allows small progressive overload increments without warning', () => {
    expect(weightGapWarning(42.5, 40)).toBeNull()
  })
  it('warns on large weight jumps and suggests a safer step', () => {
    const warn = weightGapWarning(60, 40)
    expect(warn).not.toBeNull()
    expect(warn?.safeWeight).toBe(42.5)
  })
  it('warns when starting heavy with no prior weight history', () => {
    const warn = weightGapWarning(40, 0)
    expect(warn).not.toBeNull()
    expect(warn?.safeWeight).toBe(10)
  })
  it('builds a session using follow mode from history or custom weight & reps', () => {
    const s = demoState()
    const built = buildSessionFromPlan({
      day: 1,
      title: 'Custom Back & Chest',
      items: [
        { uid: 'a', exerciseId: 'lat-pulldown', setsCount: 4, mode: 'follow', weight: 0, reps: 10 },
        { uid: 'b', exerciseId: 'bench-press', setsCount: 2, mode: 'custom', weight: 42.5, reps: 8 },
      ],
    }, today, s.sessions)
    expect(built.items[0].sets).toHaveLength(4)
    expect(built.items[0].sets[0].weight).toBe(40)
    expect(built.items[1].sets).toEqual([
      { weight: 42.5, reps: 8, done: false },
      { weight: 42.5, reps: 8, done: false },
    ])
  })
})

