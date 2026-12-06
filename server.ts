import express from 'express'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { GoogleGenAI } from '@google/genai'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PORT = Number(process.env.PORT) || 3000

interface ChatMessage {
  role: 'user' | 'model'
  text: string
}

interface ChatContext {
  profile?: {
    name?: string
    goal?: string
    diet?: string
    sugarCap?: number
    activity?: string
  }
  eaten?: {
    kcal: number
    protein: number
    carbs: number
    fat: number
    sugar: number
    sodium: number
    fiber: number
  }
  targets?: {
    kcal: number
    protein: number
    carbs: number
    fat: number
    sugar: number
    sodium: number
    fiber: number
  }
  recoveringMuscles?: string[]
  loggedFoods?: string[]
}

function buildSystemInstruction(ctx: ChatContext | undefined): string {
  const lines = [
    'You are Sihat-I, the MySihat wellbeing and nutrition chat companion.',
    'Help users find practical, beginner-friendly food recommendations—especially Malaysian campus, mamak, hawker, and home-cooked options—tailored to their dietary needs, allergies, intolerances, preferences, budget, and daily nutrition balance.',
    'Always respect stated allergies, intolerances, religious dietary rules (e.g. halal, vegetarian), and medical restrictions.',
    'Keep responses concise, warm, encouraging, and practical (short paragraphs or bullet points, plain language, no guilt or food shaming).',
    'Never diagnose illness or give medical prescriptions. Mention that nutrition figures are rough educational estimates, and suggest consulting a campus dietitian or clinician for severe allergies or medical nutrition needs.',
  ]

  if (ctx?.profile) {
    lines.push(
      `User profile: goal=${ctx.profile.goal ?? 'maintain'}, diet=${ctx.profile.diet ?? 'none'}, activity=${ctx.profile.activity ?? 'moderate'}, sugarCap=${ctx.profile.sugarCap ?? 50}g/day.`,
    )
  }
  if (ctx?.eaten && ctx?.targets) {
    const remaining = {
      kcal: Math.round(ctx.targets.kcal - ctx.eaten.kcal),
      protein: Math.round(ctx.targets.protein - ctx.eaten.protein),
      carbs: Math.round(ctx.targets.carbs - ctx.eaten.carbs),
      fat: Math.round(ctx.targets.fat - ctx.eaten.fat),
      sugar: Math.round(ctx.targets.sugar - ctx.eaten.sugar),
    }
    lines.push(
      `Today's intake so far: ${Math.round(ctx.eaten.kcal)}/${ctx.targets.kcal} kcal, ${Math.round(ctx.eaten.protein)}/${ctx.targets.protein}g protein, ${Math.round(ctx.eaten.carbs)}/${ctx.targets.carbs}g carbs, ${Math.round(ctx.eaten.fat)}/${ctx.targets.fat}g fat, ${Math.round(ctx.eaten.sugar)}/${ctx.targets.sugar}g sugar.`,
      `Remaining headroom today: ${remaining.kcal} kcal, ${remaining.protein}g protein, ${remaining.sugar}g sugar headroom.`,
    )
  }
  if (ctx?.loggedFoods?.length) {
    lines.push(`Foods already logged today: ${ctx.loggedFoods.join(', ')}.`)
  }
  if (ctx?.recoveringMuscles?.length) {
    lines.push(`Muscles currently recovering: ${ctx.recoveringMuscles.join(', ')}.`)
  }

  return lines.join('\n')
}

async function startServer() {
  const app = express()
  app.use(express.json({ limit: '1mb' }))

  app.post('/api/sihat-chat', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY
    if (!apiKey) {
      res.status(500).json({ error: 'Gemini API key is not configured. Check Settings > Secrets.' })
      return
    }

    const body = req.body as { messages?: ChatMessage[]; context?: ChatContext } | undefined
    const messages = Array.isArray(body?.messages) ? body.messages : []
    const clean = messages.filter(
      (m): m is ChatMessage =>
        (m.role === 'user' || m.role === 'model') && typeof m.text === 'string' && m.text.trim().length > 0,
    )

    if (!clean.length || clean[clean.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please enter a message for Sihat-I.' })
      return
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })

      const contents = clean.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      }))

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents,
        config: {
          systemInstruction: buildSystemInstruction(body?.context),
        },
      })

      const reply = response.text?.trim()
      if (!reply) {
        res.status(502).json({ error: 'Sihat-I could not generate a reply. Please try again.' })
        return
      }

      res.json({ reply })
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to reach Sihat-I right now.'
      res.status(502).json({ error: message })
    }
  })

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite')
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    })
    app.use(vite.middlewares)
  } else {
    const distDir = path.join(__dirname, 'dist')
    app.use(express.static(distDir))
    app.get('/{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'))
    })
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MySihat server running on http://0.0.0.0:${PORT}`)
  })
}

startServer().catch((err) => {
  console.error('Failed to start server:', err)
  process.exit(1)
})
