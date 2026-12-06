import { useEffect, useState } from 'react'
import { Dumbbell, Flame, HeartPulse, LayoutDashboard, UserRound, Utensils } from 'lucide-react'
import Onboarding from './pages/Onboarding'
import Overview from './pages/Overview'
import FoodPage from './pages/FoodPage'
import ExercisePage from './pages/ExercisePage'
import ProfilePage from './pages/ProfilePage'
import { currentStreak, nutritionDays, workoutDays } from './lib/calc'
import { addEvent, useStore } from './lib/store'

const PAGES = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'food', label: 'Food', icon: Utensils },
  { id: 'exercise', label: 'Exercise', icon: Dumbbell },
  { id: 'profile', label: 'Profile', icon: UserRound },
] as const
type PageId = (typeof PAGES)[number]['id']

// The page lives in the URL hash, so refresh and the back button work on GitHub Pages.
const readHash = (): PageId => PAGES.find((p) => `#${p.id}` === location.hash)?.id ?? 'overview'

export default function App() {
  const { state, update, today } = useStore()
  const [page, setPage] = useState<PageId>(readHash)
  const [setup, setSetup] = useState(false)

  useEffect(() => {
    const onHash = () => setPage(readHash())
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = (id: PageId) => { location.hash = id; setPage(id); window.scrollTo(0, 0) }

  if (!state.onboarded || setup) {
    return <Onboarding onDone={() => { setSetup(false); update((s) => addEvent(s, 'Welcome to MySihat.')); go('overview') }} />
  }

  const streak = currentStreak(new Set([...nutritionDays(state), ...workoutDays(state)]), today)

  const nav = (mobile: boolean) => PAGES.map(({ id, label, icon: Icon }) => (
    <button
      key={id}
      onClick={() => go(id)}
      aria-current={page === id ? 'page' : undefined}
      className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B52]
        ${mobile ? 'flex-1 flex-col !gap-0.5 !px-1 !py-1.5 !text-[11px] min-h-[44px]' : 'min-h-[40px]'}
        ${page === id ? 'bg-[#E7F0E9] text-[#104B3C]' : 'text-[#68756E] hover:text-[#17231F] hover:bg-[#F7F8F4]'}`}
    >
      <Icon size={mobile ? 20 : 17} />
      <span>{label}</span>
    </button>
  ))

  return (
    <div className="min-h-screen pb-20 md:pb-8">
      <header className="sticky top-0 z-40 border-b border-[#E3E9E4] bg-white/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <a
            href="#overview"
            onClick={(e) => { e.preventDefault(); go('overview') }}
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-[#17231F] whitespace-nowrap shrink-0"
          >
            <HeartPulse className="text-[#176B52]" size={22} />
            <span>MySihat</span>
          </a>

          <nav className="hidden items-center gap-1.5 md:flex" aria-label="Primary navigation">
            {nav(false)}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => go('overview')}
              className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] px-2.5 py-1.5 text-sm font-semibold text-[#17231F] tabular-nums transition-colors hover:bg-[#E7F0E9]"
              aria-label={`${streak}-day streak, view overview`}
              title={`${streak}-day streak`}
            >
              <Flame size={17} className="text-[#D99A32]" />
              <span>{streak}</span>
            </button>
            <button
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-[#176B52] font-bold text-white transition-colors hover:bg-[#104B3C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#176B52]"
              onClick={() => go('profile')}
              aria-label="Open profile"
            >
              {state.profile.name.charAt(0).toUpperCase()}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-5 sm:px-6">
        {page === 'overview' && <Overview />}
        {page === 'food' && <FoodPage editTargets={() => go('profile')} />}
        {page === 'exercise' && <ExercisePage />}
        {page === 'profile' && <ProfilePage rerun={() => setSetup(true)} />}
        <p className="mt-8 text-center text-xs text-[#68756E]">
          MySihat is non-diagnostic. All recovery, readiness and nutrition figures are educational wellbeing estimates.
        </p>
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex border-t border-[#E3E9E4] bg-white/95 px-2 py-1 backdrop-blur-md md:hidden"
        aria-label="Mobile navigation"
      >
        {nav(true)}
      </nav>
    </div>
  )
}
