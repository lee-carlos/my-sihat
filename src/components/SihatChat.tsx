import { useState, type FormEvent } from 'react'
import { Bot, RotateCcw, Send } from 'lucide-react'
import { MUSCLES } from '../data/muscles'
import { dayTotals, muscleInfo, proteinRatio, targets } from '../lib/calc'
import { useStore } from '../lib/store'

interface Message {
  role: 'user' | 'model'
  text: string
}

const PROMPTS = [
  'High-protein meal under my sugar cap',
  'Nut-free & dairy-free local lunch',
  'Vegetarian dinner ideas',
  'Low-sugar drink swap at mamak',
]

export default function SihatChat({ date }: { date: string }) {
  const { state, today } = useStore()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const send = async (textToSend: string) => {
    const trimmed = textToSend.trim()
    if (!trimmed || loading) return

    const nextMessages: Message[] = [...messages, { role: 'user', text: trimmed }]
    setMessages(nextMessages)
    setInput('')
    setError('')
    setLoading(true)

    const goal = targets(state.profile, state.overrides)
    const eaten = dayTotals(state.foodLog, date)
    const loggedFoods = state.foodLog.filter((f) => f.date === date).map((f) => `${f.portion}x ${f.name}`)
    const recoveringMuscles = Object.values(muscleInfo(state.sessions, proteinRatio(state, today), today))
      .filter((m) => m.status === 'rest' || m.status === 'recovering')
      .map((m) => MUSCLES[m.id].name)

    try {
      const res = await fetch('/api/sihat-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          context: {
            profile: {
              name: state.profile.name,
              goal: state.profile.goal,
              diet: state.profile.diet,
              sugarCap: state.profile.sugarCap,
              activity: state.profile.activity,
            },
            eaten,
            targets: goal,
            loggedFoods,
            recoveringMuscles,
          },
        }),
      })
      const data = (await res.json()) as { reply?: string; error?: string }
      if (!res.ok || !data.reply) {
        setError(data.error ?? 'Unable to reach Sihat-I right now.')
        return
      }
      setMessages([...nextMessages, { role: 'model', text: data.reply }])
    } catch {
      setError('Network error while contacting Sihat-I. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  return (
    <section className="card space-y-3" aria-label="Chat with Sihat-I">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E7F0E9] text-[#176B52]">
            <Bot size={18} />
          </div>
          <div>
            <h2 className="h2">Chat with Sihat-I</h2>
            <p className="text-xs text-[#68756E]">MySihat AI chatbot for food recommendations by diet, allergies & targets</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            type="button"
            className="btn !min-h-[36px] !px-2.5 !py-1 !text-xs"
            onClick={() => { setMessages([]); setError('') }}
          >
            <RotateCcw size={13} /> Clear
          </button>
        )}
      </div>

      {!messages.length && (
        <div className="flex flex-wrap gap-1.5">
          {PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => void send(p)}
              disabled={loading}
              className="cursor-pointer rounded-xl border border-[#E3E9E4] bg-[#F7F8F4] px-3 py-1.5 text-xs font-medium text-[#17231F] transition-colors hover:border-[#176B52] hover:bg-[#E7F0E9]"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      {messages.length > 0 && (
        <div className="max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-[#E3E9E4] bg-[#F7F8F4]/60 p-3">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-[#176B52] text-white'
                    : 'border border-[#E3E9E4] bg-white text-[#17231F]'
                }`}
              >
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl border border-[#E3E9E4] bg-white px-3.5 py-2 text-sm text-[#68756E]">
                Sihat-I is thinking…
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <p className="rounded-xl border border-[#C94C4C]/30 bg-[#C94C4C]/10 px-3 py-2 text-sm text-[#8F2828]">
          {error}
        </p>
      )}

      <form onSubmit={onSubmit} className="flex gap-2">
        <input
          className="input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about allergies, halal, vegetarian, budget or local meals..."
          aria-label="Message Sihat-I"
          disabled={loading}
        />
        <button type="submit" className="btn btn-primary shrink-0" disabled={loading || !input.trim()}>
          <Send size={15} />
          <span>Send</span>
        </button>
      </form>
      <p className="text-[11px] text-[#68756E]">
        Educational AI meal ideas only, not medical nutrition advice. Always double-check ingredients for food allergies.
      </p>
    </section>
  )
}
